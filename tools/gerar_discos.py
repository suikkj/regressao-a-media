#!/usr/bin/env python3
"""
Gera os áudios do setor 01:

  still_life.mp3 / .wav        — faixa ambiente com "TÃO ME SEGUINDO" no espectro
  floral_frequencies.mp3/.wav  — faixa ambiente com "ELE TA COM UMA CAMERA NA MAO"
  amazing_grace_horror.mp3     — música de caixinha desafinada, uma vez, 45%

O texto no espectro é sintetizado de verdade (máscara de letras → senoides por
linha de frequência), a mesma técnica de canal_09.wav. As faixas são originais:
não são as gravações de Kane Parson nem de Echo Flora; são camas ambientes
inspiradas nos títulos, para o ARG não depender de áudio de terceiros.

As imagens do espectro NÃO são publicadas: vão para _gabarito/espectros/ só
para conferência do autor. O site entrega apenas o áudio; o jogador gera o
espectrograma (Audacity, Sonic Visualiser etc.).

Rodar:  python3.12 tools/gerar_discos.py
"""

import math
import os
import subprocess
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "arquivos")
SPEC_OUT = os.path.join(ROOT, "_gabarito", "espectros")
os.makedirs(OUT, exist_ok=True)
os.makedirs(SPEC_OUT, exist_ok=True)
FS = 22050
FONT_BOLD = r"C:\Windows\Fonts\ariblk.ttf"
FONT_REG = r"C:\Windows\Fonts\arial.ttf"


def font(size, bold=True):
    try:
        return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size)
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


def to_mp3(wav_path, mp3_path, bitrate="160k"):
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_path, "-b:a", bitrate, mp3_path],
        check=True,
    )
    print(f"  {os.path.basename(mp3_path)}  {os.path.getsize(mp3_path)/1024:.0f} KB")


# ───────────────────────── texto no espectro ─────────────────────────

def text_mask(text, w=760, h=200, size=180, pad=0.07):
    f = font(size)
    tmp = Image.new("L", (size * (len(text) + 6), size * 3), 0)
    d = ImageDraw.Draw(tmp)
    d.text((size, size), text, fill=255, font=f, stroke_width=max(2, size // 34), stroke_fill=255)
    bbox = tmp.getbbox()
    text_img = tmp.crop(bbox)
    pad_x = int(text_img.width * pad) + 12
    canvas = Image.new("L", (text_img.width + pad_x * 2, text_img.height), 0)
    canvas.paste(text_img, (pad_x, 0))
    canvas = canvas.resize((w, h), Image.LANCZOS)
    mask = np.asarray(canvas).astype(np.float32) / 255.0
    padded = np.pad(mask, ((1, 1), (0, 0)), mode="edge")
    mask = np.max(np.stack([padded[:-2], padded[1:-1], padded[2:]]), axis=0)
    return mask


def sonify(mask, dur=9.0, fmin=520.0, fmax=3500.0, fs=FS, amp=0.55):
    h, w = mask.shape
    n = int(fs * dur)
    col = max(1, n // w)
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
    ramp = int(fs * 0.02)
    out[:ramp] *= np.linspace(0, 1, ramp)
    out[-ramp:] *= np.linspace(1, 0, ramp)
    peak = np.max(np.abs(out)) or 1.0
    return out / peak * 0.85


# ───────────────────────── camas musicais ─────────────────────────

def env(t, attack=0.6, release=1.2):
    a = np.clip(t / attack, 0, 1)
    r = np.clip((t[-1] - t) / release, 0, 1) if t[-1] > release else 1
    return a * r


def tone(freq, dur, fs=FS, amp=0.2, harm=0.25, detune=0.0, vibrato=0.0):
    t = np.arange(int(fs * dur)) / fs
    f = freq * (1 + detune)
    v = 1 + vibrato * np.sin(2 * np.pi * 0.18 * t)
    sig = np.sin(2 * np.pi * f * v * t)
    sig += harm * 0.5 * np.sin(2 * np.pi * 2 * f * v * t)
    sig += harm * 0.22 * np.sin(2 * np.pi * 3 * f * v * t)
    return sig * amp * env(t)


def music_box(freq, dur, fs=FS, amp=0.12, detune=0.0):
    t = np.arange(int(fs * dur)) / fs
    f = freq * (1 + detune)
    sig = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2.01 * f * t) + 0.18 * np.sin(2 * np.pi * 3.02 * f * t)
    return sig * amp * np.exp(-t * 1.4) * env(t, 0.01, 0.3)


def pad(freqs, dur, fs=FS, amp=0.16, detune=0.0):
    out = np.zeros(int(fs * dur))
    for i, f in enumerate(freqs):
        out += tone(f, dur, fs, amp / len(freqs), 0.2, detune + i * 0.0007, 0.003)
    return out


def stft_image(sig, fs, path, w=760, h=240, fmin=500.0, fmax=3600.0, win=1024, hop=None):
    if hop is None:
        hop = max(1, (len(sig) - win) // w)
    frames = max(1, min(w, (len(sig) - win) // hop))
    spec = np.zeros((win // 2, frames))
    hann = np.hanning(win)
    for i in range(frames):
        seg = sig[i * hop : i * hop + win] * hann
        spec[:, i] = np.abs(np.fft.rfft(seg))[: win // 2]
    spec = 20 * np.log10(spec + 1e-9)
    spec -= spec.min()
    spec /= max(spec.max(), 1e-9)
    fmin_i = int(fmin / (fs / win))
    fmax_i = int(fmax / (fs / win))
    band = spec[fmin_i:fmax_i, :]
    # estica o contraste: fundo escuro, letras claras (sem isso o espectro
    # inteiro fica branco e a frase some no ruído)
    lo = np.percentile(band, 60)
    hi = np.percentile(band, 99.5)
    band = np.clip((band - lo) / max(hi - lo, 1e-9), 0, 1)
    img = (band ** 0.8 * 255).astype(np.uint8)[::-1]
    im = Image.fromarray(img).resize((w, h), Image.LANCZOS)
    im.save(path)
    print(f"  {os.path.basename(path)}  {os.path.getsize(path)/1024:.0f} KB")


def make_disco(name, dur, chords, melody, phrase, text_at, text_dur, seed):
    fs = FS
    n = int(fs * dur)
    mix = np.zeros(n)
    # cama de acordes, 8 s por acorde
    t_acorde = 8.0
    for i, chord in enumerate(chords):
        seg = pad(chord, t_acorde, fs, 0.18, detune=(seed % 7) * 0.0005)
        start = int(i * t_acorde * fs)
        end = min(n, start + len(seg))
        mix[start:end] += seg[: end - start]
    # melodia de caixinha
    for k, (nota, at, length) in enumerate(melody):
        seg = music_box(nota, length, fs, 0.12, detune=0.002 * ((seed + k) % 3 - 1))
        start = int(at * fs)
        end = min(n, start + len(seg))
        mix[start:end] += seg[: end - start]
    # drone
    t = np.arange(n) / fs
    mix += 0.05 * np.sin(2 * np.pi * 55 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.05 * t))
    # texto no espectro: a música abaixa durante o recado para o texto existir
    # de verdade na imagem (sem isso, as listras da cama engolem as letras).
    mask = text_mask(phrase)
    text = sonify(mask, dur=text_dur, fs=fs, amp=0.55)
    start = int(text_at * fs)
    end = min(n, start + len(text))
    duck = np.ones(n)
    duck[start:end] = 0.16
    mix *= duck
    mix[start:end] += text[: end - start] * 0.9
    # normaliza
    peak = np.max(np.abs(mix)) or 1.0
    mix = mix / peak * 0.9
    wav = os.path.join(OUT, f"{name}.wav")
    mp3 = os.path.join(OUT, f"{name}.mp3")
    save_wav(wav, mix, fs)
    to_mp3(wav, mp3)
    stft_image(mix, fs, os.path.join(SPEC_OUT, f"{name}_spec.png"))
    # detalhe do trecho do recado: é nele que a frase fica legível
    stft_image(mix[start:end], fs, os.path.join(SPEC_OUT, f"{name}_zoom.png"), w=760, h=240)
    return mix


# ───────────────────────── amazing grace ─────────────────────────

def amazing_grace():
    fs = FS
    dur = 44.0
    n = int(fs * dur)
    out = np.zeros(n)
    # Melodia pública (Amazing Grace), em G, bem lenta.
    G4, A4, B4, C5, D5, E5, G5 = 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99
    # frase 1 e 2, com respiração
    mel = [
        (G4, 0.0, 2.2), (C5, 2.3, 1.1), (E5, 3.5, 2.2), (C5, 5.8, 1.1), (E5, 7.0, 2.2),
        (D5, 9.4, 1.1), (C5, 10.6, 2.2), (A4, 12.9, 1.1), (G4, 14.1, 3.2),
        (G4, 18.0, 2.2), (C5, 20.3, 1.1), (E5, 21.5, 2.2), (C5, 23.8, 1.1), (E5, 25.0, 2.2),
        (D5, 27.4, 1.1), (E5, 28.6, 2.2), (C5, 31.0, 3.2),
    ]
    for f, at, ln in mel:
        # caixinha desafinada + sino
        seg = music_box(f * 0.998, ln + 0.8, fs, 0.16, detune=0.006) 
        start = int(at * fs)
        end = min(n, start + len(seg))
        out[start:end] += seg[: end - start]
        seg2 = music_box(f * 1.004, ln + 0.6, fs, 0.07, detune=-0.004)
        start = int((at + 0.02) * fs)
        end = min(n, start + len(seg2))
        out[start:end] += seg2[: end - start]
    # drone grave e rumor
    t = np.arange(n) / fs
    out += 0.10 * np.sin(2 * np.pi * 49 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t))
    out += 0.03 * np.sin(2 * np.pi * 73.4 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * t))
    rng = np.random.default_rng(13)
    out += 0.006 * rng.standard_normal(n) * np.exp(-((t - 22) ** 2) / 30)
    # reverb barato: convolução com cauda exponencial
    ir_len = int(fs * 2.4)
    ir = np.zeros(ir_len)
    ir[0] = 1
    for k in range(1, ir_len):
        ir[k] = 0.35 * math.exp(-k / (fs * 0.9)) * rng.standard_normal()
    wet = np.convolve(out, ir, mode="full")[:n]
    out = out * 0.72 + wet * 0.22
    # fade
    fade = int(fs * 1.5)
    out[:fade] *= np.linspace(0, 1, fade)
    out[-fade:] *= np.linspace(1, 0, fade)
    peak = np.max(np.abs(out)) or 1.0
    out = out / peak * 0.85
    wav = os.path.join(OUT, "amazing_grace_horror.wav")
    mp3 = os.path.join(OUT, "amazing_grace_horror.mp3")
    save_wav(wav, out, fs)
    to_mp3(wav, mp3)
    print("  amazing_grace_horror.mp3 — caixinha desafinada, 44 s")


if __name__ == "__main__":
    print("[1] Still Life")
    make_disco(
        "still_life",
        32.0,
        [[110.0, 130.81, 164.81], [87.31, 110.0, 130.81], [146.83, 174.61, 220.0], [82.41, 98.0, 123.47]],
        [
            (440.0, 3.0, 1.3), (523.25, 4.4, 1.3), (659.25, 5.8, 1.6),
            (587.33, 9.0, 1.3), (523.25, 10.4, 1.3), (440.0, 11.8, 2.0),
            (392.0, 16.0, 1.3), (523.25, 17.4, 1.3), (659.25, 18.8, 1.8),
            (698.46, 23.0, 1.3), (659.25, 24.4, 1.3), (523.25, 25.8, 2.2),
        ],
        "TAO ME SEGUINDO",
        12.0, 8.0, 3,
    )
    print("[2] Floral Frequencies")
    make_disco(
        "floral_frequencies",
        35.0,
        [[146.83, 185.0, 220.0], [123.47, 146.83, 185.0], [98.0, 123.47, 146.83], [110.0, 138.59, 164.81]],
        [
            (587.33, 3.0, 1.5), (698.46, 4.7, 1.5), (880.0, 6.4, 2.0),
            (783.99, 10.2, 1.5), (698.46, 11.9, 1.5), (587.33, 13.6, 2.2),
            (523.25, 18.0, 1.5), (659.25, 19.7, 1.5), (783.99, 21.4, 2.0),
            (880.0, 26.0, 1.5), (783.99, 27.7, 1.5), (659.25, 29.4, 2.4),
        ],
        "ELE TA COM UMA CAMERA NA MAO",
        16.0, 9.0, 5,
    )
    print("[3] Amazing Grace")
    amazing_grace()
    print("pronto.")
