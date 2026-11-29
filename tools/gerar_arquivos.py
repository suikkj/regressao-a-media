#!/usr/bin/env python3
"""
Gera os artefatos dos enigmas do Projeto RAM em public/arquivos/.

Tudo aqui é real: o WAV esconde texto no espectro de verdade, o PNG carrega
bits na LSB de verdade, o JPEG tem EXIF escrito de verdade e o PNG-polyglot
tem um ZIP colado depois do IEND. Se um jogador abrir no Audacity, no exiftool
ou no binwalk, ele encontra a mensagem.

Rodar:  python3.12 tools/gerar_arquivos.py
"""

import io
import os
import math
import wave
import zipfile
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "arquivos")
os.makedirs(OUT, exist_ok=True)

FS = 16000
FONT_BOLD = r"C:\Windows\Fonts\ariblk.ttf"  # Arial Black: traço grosso legível no espectro
FONT_REG = r"C:\Windows\Fonts\arial.ttf"


def font(size, bold=True):
    path = FONT_BOLD if bold else FONT_REG
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()


def save_wav(path, signal, fs=FS):
    data = np.clip(signal, -1.0, 1.0)
    pcm = (data * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(fs)
        w.writeframes(pcm.tobytes())
    print(f"  {os.path.basename(path)}  {os.path.getsize(path)/1024:.0f} KB")


# ─────────────────────────────────────────────────────────────
# 1. Espectrograma: texto desenhado em frequência
# ─────────────────────────────────────────────────────────────

def text_mask(text, w=560, h=176, size=190, pad=0.08):
    """Desenha o texto e devolve uma máscara com margem dos dois lados.

    A margem não é estética: sem ela a primeira letra começa na coluna 0 e é
    comida pela rampa de fade-in do áudio — o espectro sai cortado ("SELIN"
    em vez de "ISELIN").
    """
    f = font(size)
    tmp = Image.new("L", (size * (len(text) + 4), size * 3), 0)
    d = ImageDraw.Draw(tmp)
    # stroke_width engrossa as hastes: no espectro, traço fino desaparece
    d.text((size, size), text, fill=255, font=f, stroke_width=max(2, size // 34), stroke_fill=255)
    bbox = tmp.getbbox()
    text_img = tmp.crop(bbox)

    pad_x = int(text_img.width * pad) + 12
    canvas = Image.new("L", (text_img.width + pad_x * 2, text_img.height), 0)
    canvas.paste(text_img, (pad_x, 0))
    canvas = canvas.resize((w, h), Image.LANCZOS)
    mask = np.asarray(canvas).astype(np.float32) / 255.0
    # dilatação vertical de 3 linhas: garante que nenhuma haste suma na FFT
    padded = np.pad(mask, ((1, 1), (0, 0)), mode="edge")
    mask = np.max(np.stack([padded[:-2], padded[1:-1], padded[2:]]), axis=0)
    return mask


def sonify(mask, dur=9.0, fmin=500.0, fmax=3600.0, fs=FS, amp=0.55):
    h, w = mask.shape
    n = int(fs * dur)
    col = n // w
    out = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(7)
    freqs = fmax - (np.arange(h) / (h - 1)) * (fmax - fmin)
    for x in range(w):
        column = mask[:, x]
        rows = np.where(column > 0.18)[0]
        if rows.size == 0:
            continue
        t = np.arange(col) / fs
        seg = np.zeros(col)
        for y in rows:
            seg += float(column[y]) * np.sin(
                2 * np.pi * freqs[y] * t + rng.uniform(0, 2 * np.pi)
            )
        seg /= np.sqrt(rows.size)
        out[x * col : (x + 1) * col] += seg * amp
    # rampa curta nas pontas para não estalar
    ramp = int(fs * 0.02)
    out[:ramp] *= np.linspace(0, 1, ramp)
    out[-ramp:] *= np.linspace(1, 0, ramp)
    peak = np.max(np.abs(out)) or 1.0
    return out / peak * 0.85


print("[1] canal_09.wav — texto no espectro")
_mask = text_mask("AISHA")
Image.fromarray((_mask * 255).astype(np.uint8)).save(
    os.path.join(ROOT, "_lore", "verificacao", "mascara_aisha.png")
)
save_wav(os.path.join(OUT, "canal_09.wav"), sonify(_mask))

# ─────────────────────────────────────────────────────────────
# 2. Morse
# ─────────────────────────────────────────────────────────────

MORSE = {
    "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".",
    "F": "..-.", "G": "--.", "H": "....", "I": "..", "J": ".---",
    "K": "-.-", "L": ".-..", "M": "--", "N": "-.", "O": "---",
    "P": ".--.", "Q": "--.-", "R": ".-.", "S": "...", "T": "-",
    "U": "..-", "V": "...-", "W": ".--", "X": "-..-", "Y": "-.--",
    "Z": "--..", "0": "-----", "1": ".----", "2": "..---",
    "3": "...--", "4": "....-", "5": ".....", "6": "-....",
    "7": "--...", "8": "---..", "9": "----.",
}


def morse_signal(text, fs=FS, freq=620.0, unit=0.075, amp=0.5):
    parts = []
    gap = lambda d: np.zeros(int(fs * unit * d))
    beep = lambda d: amp * np.sin(2 * np.pi * freq * np.arange(int(fs * unit * d)) / fs)
    for ch in text.upper():
        if ch == " ":
            parts.append(gap(7))
            continue
        code = MORSE.get(ch, "")
        for i, sym in enumerate(code):
            parts.append(beep(1 if sym == "." else 3))
            if i < len(code) - 1:
                parts.append(gap(1))
        parts.append(gap(3))
    sig = np.concatenate(parts) if parts else np.zeros(fs)
    ramp = int(fs * 0.006)
    env = np.ones_like(sig)
    env[:ramp] = np.linspace(0, 1, ramp)
    env[-ramp:] = np.linspace(1, 0, ramp)
    return sig * env


print("[2] pulso_07.wav — morse")
save_wav(os.path.join(OUT, "pulso_07.wav"), morse_signal("OTTO KALI"))

# ─────────────────────────────────────────────────────────────
# 3. DTMF (tons de teclado telefônico)
# ─────────────────────────────────────────────────────────────

DTMF_ROWS = {"1": 697, "2": 697, "3": 697, "4": 770, "5": 770, "6": 770,
             "7": 852, "8": 852, "9": 852, "0": 941}
DTMF_COLS = {"1": 1209, "2": 1336, "3": 1477, "4": 1209, "5": 1336,
             "6": 1477, "7": 1209, "8": 1336, "9": 1477, "0": 1336}


def dtmf(digits, fs=FS, tone=0.13, pause=0.07, amp=0.45):
    parts = []
    for d in digits:
        n = int(fs * tone)
        t = np.arange(n) / fs
        s = np.sin(2 * np.pi * DTMF_ROWS[d] * t) + np.sin(2 * np.pi * DTMF_COLS[d] * t)
        parts.append(s * amp / 2)
        parts.append(np.zeros(int(fs * pause)))
    return np.concatenate(parts)


print("[3] sequencia_13.wav — dtmf")
save_wav(os.path.join(OUT, "sequencia_13.wav"), dtmf("4512"))

# ─────────────────────────────────────────────────────────────
# 4. Portadora: três tons, um intruso
# ─────────────────────────────────────────────────────────────

def tones(freqs, fs=FS, dur=1.4, amp=0.4):
    parts = []
    for f in freqs:
        n = int(fs * dur)
        t = np.arange(n) / fs
        parts.append(np.sin(2 * np.pi * f * t) * amp)
        parts.append(np.zeros(int(fs * 0.12)))
    return np.concatenate(parts)


print("[4] portadora.wav — tons")
save_wav(os.path.join(OUT, "portadora.wav"), tones([1000.0, 1313.0, 1000.0]))

# ─────────────────────────────────────────────────────────────
# 5. Foto com EXIF
# ─────────────────────────────────────────────────────────────

def base_photo(w=900, h=620, seed=3):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w]
    base = (
        0.10
        + 0.22 * (xx / w)
        + 0.10 * np.sin(yy / 40.0)
        + 0.05 * rng.standard_normal((h, w))
    )
    img = np.stack([base * 1.25, base * 1.05, base * 0.72], axis=2)
    # vinheta
    cx, cy = w / 2, h / 2
    r = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / math.hypot(cx, cy)
    img *= np.clip(1.0 - 0.55 * r**2, 0, 1)[..., None]
    return Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))


print("[5] registro_07.jpg — EXIF")
photo = base_photo()
d = ImageDraw.Draw(photo)
d.text((36, 560), "PGPM 07  ·  DIVISAO DE CONTENCAO", fill=(190, 170, 120), font=font(20, False))
exif = Image.Exif()
exif[0x010F] = "T.U.R."                    # Make
exif[0x0110] = "PGPM-07"                   # Model
exif[0x0131] = "arquivo central"           # Software
exif[0x013B] = "M. Carballo"               # Artist
exif[0x0132] = "5871:11:08 04:41:00"       # DateTime
exif[0x9286] = "chave de indexacao 5889"   # UserComment
exif[0x010E] = "sujeito 07 / registro fotografico"  # ImageDescription
photo.save(os.path.join(OUT, "registro_07.jpg"), quality=88, exif=exif)
print(f"  registro_07.jpg  {os.path.getsize(os.path.join(OUT,'registro_07.jpg'))/1024:.0f} KB")

# ─────────────────────────────────────────────────────────────
# 6. Duas capturas que diferem só no texto
# ─────────────────────────────────────────────────────────────

print("[6] captura_a/b.png — diferenca")
W, H = 900, 620
rng = np.random.default_rng(11)
yy, xx = np.mgrid[0:H, 0:W]
base = 0.30 + 0.18 * np.sin(xx / 90.0) + 0.12 * np.cos(yy / 70.0)
base += 0.04 * rng.standard_normal((H, W))
base = np.clip(base, 0, 1)
A = np.stack([base * 0.9, base * 0.95, base * 1.0], axis=2)

mask = np.zeros((H, W), dtype=np.float32)
mimg = Image.new("L", (W, H), 0)
dm = ImageDraw.Draw(mimg)
dm.text((150, 250), "AISHA", fill=255, font=font(150))
dm.text((150, 420), "2 HABITANTES", fill=255, font=font(56))
mask = np.asarray(mimg).astype(np.float32) / 255.0

B = A.copy()
B[..., 0] += mask * 0.075
B[..., 2] -= mask * 0.075
B = np.clip(B, 0, 1)

Image.fromarray((A * 255).astype(np.uint8)).save(os.path.join(OUT, "captura_a.png"))
Image.fromarray((B * 255).astype(np.uint8)).save(os.path.join(OUT, "captura_b.png"))
for n in ("captura_a.png", "captura_b.png"):
    print(f"  {n}  {os.path.getsize(os.path.join(OUT,n))/1024:.0f} KB")

# ─────────────────────────────────────────────────────────────
# 7. LSB: mensagem nos bits menos significativos
# ─────────────────────────────────────────────────────────────

print("[7] foto_arquivo.png — LSB")
lsb_img = base_photo(seed=9).convert("RGB")
arr = np.array(lsb_img).copy()
payload = b"PROFANIDADE\x00"
bits = np.unpackbits(np.frombuffer(payload, dtype=np.uint8))
flat = arr.reshape(-1)
flat[: bits.size] = (flat[: bits.size] & 0xFE) | bits
arr = flat.reshape(arr.shape)
Image.fromarray(arr).save(os.path.join(OUT, "foto_arquivo.png"))
print(f"  foto_arquivo.png  {os.path.getsize(os.path.join(OUT,'foto_arquivo.png'))/1024:.0f} KB")

# ─────────────────────────────────────────────────────────────
# 8. QR partido em quatro
# ─────────────────────────────────────────────────────────────

print("[8] qr_1..4.png — QR partido")
try:
    import qrcode

    qr = qrcode.QRCode(version=3, box_size=10, border=4,
                       error_correction=qrcode.constants.ERROR_CORRECT_M)
    qr.add_data("TUR://ARQUIVO/7714")
    qr.make(fit=True)
    qimg = qr.make_image(fill_color="black", back_color="white").convert("L")
    qimg = qimg.resize((480, 480), Image.NEAREST)
    qimg.save(os.path.join(ROOT, "_lore", "verificacao", "qr_origem.png"))
    wq, hq = qimg.size
    # Sem rótulo desenhado: qualquer marca sobre o fragmento destrói os finder
    # patterns e o QR nunca mais abre. A ordem é deduzida pelos três quadrados
    # de canto — que é justamente a graça do enigma.
    boxes = [(0, 0), (wq // 2, 0), (0, hq // 2), (wq // 2, hq // 2)]
    for i, box in enumerate(boxes, start=1):
        frag = qimg.crop((box[0], box[1], box[0] + wq // 2, box[1] + hq // 2))
        frag.save(os.path.join(OUT, f"qr_{i}.png"))
    print("  qr_1..4.png  ok (sem rótulo: ordem pelos finder patterns)")
except Exception as e:
    print("  QR falhou:", e)

# ─────────────────────────────────────────────────────────────
# 9. Polyglot: PNG com ZIP colado no fim
# ─────────────────────────────────────────────────────────────

print("[9] lacre.png — PNG + ZIP")
png_buf = io.BytesIO()
base_photo(seed=21, w=700, h=460).save(png_buf, format="PNG")
zip_buf = io.BytesIO()
with zipfile.ZipFile(zip_buf, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr(
        "manuscrito.txt",
        "Aquele que mede a media nao mede o futuro.\n"
        "Mede o que insiste em voltar.\n\n"
        "MARFIM-09\n",
    )
    z.writestr(
        "procedencia.txt",
        "Selo rompido em 28/11/5871.\nOrigem: nao declarada.\n",
    )
with open(os.path.join(OUT, "lacre.png"), "wb") as f:
    f.write(png_buf.getvalue())
    f.write(zip_buf.getvalue())
print(f"  lacre.png  {os.path.getsize(os.path.join(OUT,'lacre.png'))/1024:.0f} KB")

print("\nArquivos gerados em", OUT)
