#!/usr/bin/env python3
"""
Gera as 18 amostras de voz do ensaio de Sintonia (ENS-01).

Roda uma vez, no build — nunca no navegador. O cliente só agenda buffers curtos:
nenhum modelo de TTS é baixado por quem visita o site.

    python3.12 -m pip install edge-tts
    npm run vozes

Saída: public/voz/{0..9,a..h}.wav  (mono, 24 kHz, ~0,3–0,7 s cada)

Três decisões que parecem detalhe e não são:
  - as letras são sintetizadas pelo NOME em português (á, bê, cê…). Passar "A"
    cru faz o modelo ler o artigo "a"; a voz sai errada e o jogador digita o
    que ouviu — que é o que o enigma cobra.
  - cada clipe é aparado e normalizado. O edge-tts devolve um bloco de duração
    fixa com silêncio nas pontas; sem aparar, cada caractere custa ~1,9 s e a
    leitura fica longa demais para segurar a portadora.
  - o WAV é PCM 16 bits mono a 24 kHz. decodeAudioData abre em qualquer
    navegador e o arquivo fica pequeno (~25 kB por segundo).

Requer ffmpeg no PATH apenas para decodificar o MP3 do edge-tts. Os WAVs são
versionados no repositório: quem não vai regerar a voz não precisa de nada.
"""
from __future__ import annotations

import array
import asyncio
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

try:
    import edge_tts
except ImportError:
    sys.exit("edge-tts ausente: python3.12 -m pip install edge-tts")

VOZ = "pt-BR-FranciscaNeural"
RITMO = "-10%"
TAXA = 24000
DESTINO = Path(__file__).resolve().parent.parent / "public" / "voz"

DIGITOS = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"]
# Nome da letra em pt-BR, não a letra crua.
LETRAS = [("a", "á"), ("b", "bê"), ("c", "cê"), ("d", "dê"),
          ("e", "é"), ("f", "efe"), ("g", "gê"), ("h", "agá")]

LIMITE = 262          # ~ -42 dBFS em 16 bits
PAD = 0.03            # respiro antes/depois de cada sílaba
PICO = 0.85


async def sintetizar(texto: str, mp3: Path) -> None:
    ultimo = None
    for tentativa in range(3):
        try:
            await edge_tts.Communicate(texto, VOZ, rate=RITMO).save(str(mp3))
            if mp3.exists() and mp3.stat().st_size > 0:
                return
        except Exception as erro:  # rede instável não deve matar o lote
            ultimo = erro
        await asyncio.sleep(0.8 * (tentativa + 1))
    raise RuntimeError(f"edge-tts falhou em {texto!r}: {ultimo}")


def decodificar(mp3: Path, wav: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3),
         "-ac", "1", "-ar", str(TAXA), "-c:a", "pcm_s16le", str(wav)],
        check=True,
    )


def aparar_e_normalizar(wav: Path) -> tuple[int, float]:
    with wave.open(str(wav), "rb") as w:
        if w.getsampwidth() != 2 or w.getnchannels() != 1:
            raise RuntimeError(f"{wav.name}: esperava PCM 16 bits mono")
        taxa = w.getframerate()
        dados = array.array("h")
        dados.frombytes(w.readframes(w.getnframes()))

    ini, fim = 0, len(dados) - 1
    while ini < len(dados) and abs(dados[ini]) < LIMITE:
        ini += 1
    while fim > ini and abs(dados[fim]) < LIMITE:
        fim -= 1
    if fim <= ini:
        raise RuntimeError(f"{wav.name}: clipe vazio")

    respiro = int(taxa * PAD)
    ini = max(0, ini - respiro)
    fim = min(len(dados) - 1, fim + respiro)
    trecho = dados[ini:fim + 1]

    pico = max(abs(v) for v in trecho) or 1
    escala = (PICO * 32767) / pico
    saida = array.array("h", (int(max(-32767, min(32767, v * escala))) for v in trecho))

    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(TAXA)
        w.writeframes(saida.tobytes())

    return len(saida), len(saida) / TAXA


async def main() -> None:
    DESTINO.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        itens = [(DIGITOS[n], f"{n}.wav") for n in range(10)]
        itens += [(texto, f"{arq}.wav") for arq, texto in LETRAS]

        for i, (texto, arquivo) in enumerate(itens, 1):
            mp3 = tmp / f"{i}.mp3"
            wav = tmp / f"{i}.wav"
            await sintetizar(texto, mp3)
            decodificar(mp3, wav)
            _, dur = aparar_e_normalizar(wav)
            destino = DESTINO / arquivo
            destino.write_bytes(wav.read_bytes())
            print(f"ok {arquivo:<6} {dur:4.2f}s  {texto}")

    total = sum(p.stat().st_size for p in DESTINO.glob("*.wav"))
    print(f"\n{len(itens)} amostras em {DESTINO} ({total / 1024:.0f} kB)")


if __name__ == "__main__":
    asyncio.run(main())
