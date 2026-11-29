#!/usr/bin/env python3
"""
Verifica os artefatos: extrai de volta o que foi escondido.
Se este script falha, o enigma está quebrado.

Rodar: python3.12 tools/verificar_arquivos.py
"""

import os
import zipfile
import wave

import numpy as np
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "public", "arquivos")
TMP = os.path.join(ROOT, "_lore", "verificacao")
os.makedirs(TMP, exist_ok=True)


def read_wav(name):
    with wave.open(os.path.join(A, name), "rb") as w:
        n = w.getnframes()
        fs = w.getframerate()
        raw = w.readframes(n)
    return np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768.0, fs


print("=" * 60)
print("1) ESPECTROGRAMA — canal_09.wav")
sig, fs = read_wav("canal_09.wav")
win, hop = 1024, 128
frames = (len(sig) - win) // hop
spec = np.zeros((win // 2, frames))
hann = np.hanning(win)
for i in range(frames):
    seg = sig[i * hop : i * hop + win] * hann
    spec[:, i] = np.abs(np.fft.rfft(seg))[: win // 2]
spec = 20 * np.log10(spec + 1e-9)
spec -= spec.min()
spec /= spec.max()
# recorta a faixa usada (500–3600 Hz), em escala LINEAR
fmin_i = int(500 / (fs / win))
fmax_i = int(3800 / (fs / win))
band = spec[fmin_i:fmax_i, :]
img = (np.clip(band, 0, 1) ** 0.65 * 255).astype(np.uint8)[::-1]
im = Image.fromarray(img).resize((760, 240), Image.LANCZOS)
im.save(os.path.join(TMP, "espectro_canal09.png"))
print("   salvo:", os.path.join(TMP, "espectro_canal09.png"))

# energia por faixa: confirma que há texto (colunas vazias e ocupadas)
col_energy = band.mean(axis=0)
print(f"   colunas com sinal: {(col_energy > col_energy.max()*0.12).sum()}/{len(col_energy)}")

print()
print("2) EXIF — registro_07.jpg")
im = Image.open(os.path.join(A, "registro_07.jpg"))
ex = im.getexif()
for tag in (0x010F, 0x0110, 0x0131, 0x013B, 0x0132, 0x010E, 0x9286):
    print(f"   0x{tag:04X}: {ex.get(tag)}")

print()
print("3) LSB — foto_arquivo.png")
arr = np.array(Image.open(os.path.join(A, "foto_arquivo.png")).convert("RGB"))
flat = arr.reshape(-1)
bits = flat[: 8 * 16] & 1
raw = np.packbits(bits.astype(np.uint8)).tobytes()
print("   extraído:", raw.split(b"\x00")[0])

print()
print("4) POLYGLOT — lacre.png")
p = os.path.join(A, "lacre.png")
print("   é PNG:", open(p, "rb").read(8) == b"\x89PNG\r\n\x1a\n")
try:
    with zipfile.ZipFile(p) as z:
        print("   ZIP encontrado:", z.namelist())
        txt = z.read("manuscrito.txt").decode()
        print("   conteúdo:", txt.strip().replace("\n", " | ")[:120])
except Exception as e:
    print("   FALHOU:", e)

print()
print("5) TONS — portadora.wav")
sig, fs = read_wav("portadora.wav")
seg = int(fs * 1.0)
for i in range(3):
    chunk = sig[i * int(fs * 1.52) : i * int(fs * 1.52) + seg]
    if chunk.size < 128:
        continue
    sp = np.abs(np.fft.rfft(chunk * np.hanning(chunk.size)))
    f = np.fft.rfftfreq(chunk.size, 1 / fs)[np.argmax(sp)]
    print(f"   tom {i+1}: {f:.0f} Hz")

print()
print("6a) MORSE — pulso_07.wav")
sig, fs = read_wav("pulso_07.wav")
win = int(fs * 0.005)
env = np.convolve(np.abs(sig), np.ones(win) / win, "same")
on = env > env.max() * 0.3
runs = []
cur, n = on[0], 0
for v in on:
    if v == cur:
        n += 1
    else:
        runs.append((bool(cur), n))
        cur, n = v, 1
runs.append((bool(cur), n))
unit = min(n for v, n in runs if v)
CODE = {".-": "A", "-...": "B", "-.-.": "C", "-..": "D", ".": "E", "..-.": "F",
        "--.": "G", "....": "H", "..": "I", ".---": "J", "-.-": "K", ".-..": "L",
        "--": "M", "-.": "N", "---": "O", ".--.": "P", "--.-": "Q", ".-.": "R",
        "...": "S", "-": "T", "..-": "U", "...-": "V", ".--": "W", "-..-": "X",
        "-.--": "Y", "--..": "Z"}
letters, word, words = [], "", []
for v, n in runs:
    if v:
        word += "." if n < unit * 2 else "-"
    elif word:
        # gap curto = ainda dentro da letra; médio fecha a letra; longo fecha a palavra
        if n >= unit * 2:
            letters.append(CODE.get(word, "?"))
            word = ""
            if n >= unit * 4:
                words.append("".join(letters))
                letters = []
if word:
    letters.append(CODE.get(word, "?"))
if letters:
    words.append("".join(letters))
print("   unidade:", round(unit / fs * 1000), "ms | decodificado:", " ".join(words))

print()
print("6) DTMF — sequencia_13.wav")
sig, fs = read_wav("sequencia_13.wav")
win = 2048
for i in range(0, min(len(sig), int(fs * 2.5)), int(fs * 0.2)):
    chunk = sig[i : i + win]
    if chunk.size < win:
        break
    sp = np.abs(np.fft.rfft(chunk * np.hanning(win)))
    fr = np.fft.rfftfreq(win, 1 / fs)
    top = fr[np.argsort(sp)[-2:]]
    if sp.max() > 1.0:
        print(f"   {i/fs:.2f}s: {sorted(round(float(x)) for x in top)}")

print()
print("7) DIFERENÇA — captura_a/b.png")
a = np.array(Image.open(os.path.join(A, "captura_a.png")).convert("RGB")).astype(np.int16)
b = np.array(Image.open(os.path.join(A, "captura_b.png")).convert("RGB")).astype(np.int16)
d = np.abs(a - b).sum(axis=2)
print("   máx diferença:", d.max(), "| pixels alterados:", int((d > 4).sum()))
dn = (np.clip(d / max(d.max(), 1), 0, 1) ** 0.5 * 255).astype(np.uint8)
Image.fromarray(dn).save(os.path.join(TMP, "diferenca.png"))

print()
print("8) QR — remontagem")
try:
    q = [Image.open(os.path.join(A, f"qr_{i}.png")).convert("L") for i in range(1, 5)]
    w, h = q[0].size
    # ordem correta: 1=topo-esq, 2=topo-dir, 3=baixo-esq, 4=baixo-dir
    full = Image.new("L", (w * 2, h * 2))
    full.paste(q[0], (0, 0))
    full.paste(q[1], (w, 0))
    full.paste(q[2], (0, h))
    full.paste(q[3], (w, h))
    full.save(os.path.join(TMP, "qr_remontado.png"))
    print("   remontado salvo")
    origem = Image.open(os.path.join(ROOT, "_lore", "verificacao", "qr_origem.png")).convert("L")
    if origem.size == full.size:
        diff = np.abs(np.array(origem).astype(int) - np.array(full).astype(int))
        print(f"   idêntico ao original: {diff.max() == 0} (diferença máx {diff.max()})")
    else:
        print("   tamanhos diferentes:", origem.size, full.size)
    try:
        import cv2

        data, pts, _ = cv2.QRCodeDetector().detectAndDecode(
            cv2.cvtColor(np.array(full.convert("RGB")), cv2.COLOR_RGB2BGR)
        )
        print("   decodificado:", repr(data))
    except Exception as e:
        print("   sem cv2 para decodificar:", e)
except Exception as e:
    print("   FALHOU:", e)

print()
print("Verificação concluída. Imagens em", TMP)
