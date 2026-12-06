#!/usr/bin/env python3
"""
Gera os seis artefatos do lote EO (pós-Setor 04).

Os arquivos são propositalmente opacos: nenhum deles carrega a resposta em
texto, EXIF, comentário PNG ou nome de arquivo. Rode:

    python3.12 tools/gerar-arquivos-eo.py
"""

from __future__ import annotations

import math
import random
import struct
import wave
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public" / "arquivos"
SAIDA.mkdir(parents=True, exist_ok=True)

LARGURA, ALTURA = 1200, 800
PAPEL = (215, 206, 184)
TINTA = (38, 33, 26)
TINTA_FRACA = (96, 84, 66)
VERMELHO = (126, 43, 35)


def fonte(nome: str, tamanho: int) -> ImageFont.FreeTypeFont:
    caminhos = [
        Path("C:/Windows/Fonts") / nome,
        Path("C:/Windows/Fonts") / "georgia.ttf",
        Path("C:/Windows/Fonts") / "consola.ttf",
    ]
    for caminho in caminhos:
        if caminho.exists():
            try:
                return ImageFont.truetype(str(caminho), tamanho)
            except OSError:
                pass
    return ImageFont.load_default()


SERIF = lambda n: fonte("georgia.ttf", n)
SERIF_B = lambda n: fonte("georgiab.ttf", n)
MONO = lambda n: fonte("consola.ttf", n)


def papel() -> Image.Image:
    rng = random.Random(417)
    base = Image.new("RGB", (LARGURA, ALTURA), PAPEL)
    pixels = base.load()
    for y in range(ALTURA):
        for x in range(0, LARGURA, 2):
            n = rng.randint(-9, 9)
            r, g, b = pixels[x, y]
            pixels[x, y] = (max(0, min(255, r + n)), max(0, min(255, g + n)), max(0, min(255, b + n)))
            if x + 1 < LARGURA:
                pixels[x + 1, y] = pixels[x, y]
    # manchas de umidade
    mancha = Image.new("L", (LARGURA, ALTURA), 0)
    md = ImageDraw.Draw(mancha)
    for _ in range(28):
        x, y = rng.randint(0, LARGURA), rng.randint(0, ALTURA)
        r = rng.randint(20, 130)
        md.ellipse((x - r, y - r, x + r, y + r), fill=rng.randint(12, 34))
    mancha = mancha.filter(ImageFilter.GaussianBlur(26))
    marrom = Image.new("RGB", base.size, (150, 122, 80))
    base = Image.composite(marrom, base, mancha.point(lambda v: min(70, v)))
    # dobra central
    d = ImageDraw.Draw(base)
    d.line((LARGURA // 2, 0, LARGURA // 2, ALTURA), fill=(190, 178, 154), width=2)
    d.line((LARGURA // 2 + 3, 0, LARGURA // 2 + 3, ALTURA), fill=(229, 220, 200), width=1)
    return base


def moldura(d: ImageDraw.ImageDraw) -> None:
    d.rectangle((36, 36, LARGURA - 36, ALTURA - 36), outline=(128, 113, 86), width=2)
    d.rectangle((44, 44, LARGURA - 44, ALTURA - 44), outline=(177, 163, 134), width=1)
    d.line((62, 120, LARGURA - 62, 120), fill=(150, 134, 104), width=1)


def carimbo(im: Image.Image, texto: str, xy: tuple[int, int], angulo: int = -11) -> None:
    camada = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    f = MONO(24)
    cx, cy = xy
    d.rounded_rectangle((cx, cy, cx + 320, cy + 58), radius=5, outline=VERMELHO + (170,), width=3)
    d.text((cx + 16, cy + 15), texto, font=f, fill=VERMELHO + (185,))
    camada = camada.rotate(angulo, center=xy, resample=Image.Resampling.BICUBIC)
    im.paste(camada, (0, 0), camada)


def arq02() -> None:
    im = papel()
    d = ImageDraw.Draw(im)
    moldura(d)
    d.text((72, 74), "SERVIÇO DE ACHADOS E PERDIDOS", font=MONO(22), fill=TINTA_FRACA)
    d.text((72, 160), "TÍQUETE DE ENTRADA", font=SERIF_B(56), fill=TINTA)
    d.text((74, 238), "SÉRIE A-0417  /  VIA DO ARQUIVO", font=MONO(23), fill=TINTA_FRACA)
    d.line((72, 292, 1128, 292), fill=(130, 112, 83), width=2)

    campos = [
        ("DATA", "1976-04-17"),
        ("HORA", "23:40"),
        ("LOCAL", "PORTÃO LESTE / SETOR 04"),
        ("PROCEDÊNCIA", "NÃO DECLARADA"),
    ]
    y = 330
    for rotulo, valor in campos:
        d.text((78, y), rotulo, font=MONO(19), fill=TINTA_FRACA)
        d.text((270, y - 6), valor, font=MONO(25), fill=TINTA)
        d.line((270, y + 34, 940, y + 34), fill=(160, 145, 118), width=1)
        y += 74

    d.text((78, 632), "NOME DO PORTADOR", font=MONO(19), fill=TINTA_FRACA)
    d.rectangle((270, 620, 720, 672), fill=(42, 37, 31))
    # rasgos e tinta por cima da tarja
    rng = random.Random(7)
    for _ in range(90):
        x = rng.randint(270, 720)
        yy = rng.randint(620, 672)
        d.line((x, yy, x + rng.randint(2, 18), yy + rng.randint(-2, 2)), fill=(64, 54, 42), width=1)
    d.text((78, 704), "ASSINATURA", font=MONO(19), fill=TINTA_FRACA)
    d.line((270, 724, 610, 724), fill=TINTA_FRACA, width=2)
    d.arc((290, 706, 400, 740), 200, 340, fill=TINTA, width=2)
    d.arc((390, 704, 520, 742), 190, 350, fill=TINTA, width=2)

    carimbo(im, "ARQUIVO / RECOLHIDO", (730, 650), -9)
    d.text((780, 716), "SEM FOTO", font=MONO(17), fill=TINTA_FRACA)
    im.save(SAIDA / "arq4-02.png", optimize=True)


def arq03() -> None:
    im = papel()
    d = ImageDraw.Draw(im)
    moldura(d)
    d.text((72, 74), "FICHA DE CAMPO / ARQUIVO DE PESSOAS", font=MONO(21), fill=TINTA_FRACA)
    d.text((72, 150), "C-12", font=SERIF_B(70), fill=TINTA)
    d.text((300, 170), "ORIBELA", font=SERIF(48), fill=TINTA)
    d.text((304, 226), "ENTRADA 1987  /  SEM SAÍDA REGISTRADA", font=MONO(19), fill=TINTA_FRACA)

    # retrato vazio
    d.rectangle((74, 292, 360, 636), outline=(100, 86, 64), width=2)
    d.rectangle((88, 306, 346, 622), fill=(184, 174, 152))
    d.ellipse((158, 352, 276, 470), outline=(100, 86, 64), width=3)
    d.arc((140, 470, 300, 620), 180, 360, fill=(100, 86, 64), width=3)
    d.text((112, 646), "RETRATO NÃO RECOLHIDO", font=MONO(17), fill=TINTA_FRACA)

    # painel de elevador
    px, py = 440, 300
    d.rectangle((px, py, px + 250, py + 390), outline=(72, 60, 44), width=3)
    d.rectangle((px + 14, py + 14, px + 236, py + 376), outline=(110, 92, 66), width=1)
    botoes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    for i, n in enumerate(botoes):
        col = i % 3
        lin = i // 3
        bx = px + 44 + col * 66
        by = py + 40 + lin * 72
        d.ellipse((bx, by, bx + 36, by + 36), outline=(82, 68, 49), width=2)
        d.text((bx + 12, by + 7), str(n), font=MONO(16), fill=TINTA_FRACA)
        if n in (8, 11):
            d.line((bx + 4, by + 4, bx + 32, by + 32), fill=(42, 35, 27), width=4)
            d.line((bx + 32, by + 4, bx + 4, by + 32), fill=(42, 35, 27), width=4)
            d.line((bx - 10, by + 30, bx + 46, by + 8), fill=(70, 56, 40), width=1)

    # anotações
    d.text((740, 320), "OBSERVAÇÕES", font=MONO(19), fill=TINTA_FRACA)
    linhas = [
        "A ficha não fecha.",
        "O painel tem dois números",
        "que ninguém usa.",
        "A sala não estava vazia.",
    ]
    y = 360
    for linha in linhas:
        d.text((740, y), linha, font=SERIF(25), fill=TINTA)
        y += 54
    d.line((740, 610, 1100, 610), fill=(150, 132, 100), width=1)
    d.text((740, 626), "C-12 / RESPONSÁVEL ILEGÍVEL", font=MONO(17), fill=TINTA_FRACA)
    carimbo(im, "FICHA INCOMPLETA", (740, 676), -5)
    im.save(SAIDA / "arq4-03.png", optimize=True)


def arq04() -> None:
    im = papel()
    d = ImageDraw.Draw(im)
    moldura(d)
    d.text((72, 74), "PLANTA BAIXA / IMÓVEL 04", font=MONO(21), fill=TINTA_FRACA)
    d.text((72, 142), "PAVIMENTO ÚNICO", font=SERIF_B(48), fill=TINTA)
    d.text((74, 202), "ESCALA NÃO DECLARADA  /  SEM FACHADA", font=MONO(18), fill=TINTA_FRACA)

    x0, y0, x1, y1 = 90, 270, 850, 700
    d.rectangle((x0, y0, x1, y1), outline=(55, 45, 33), width=4)
    # paredes internas
    d.line((x0, 470, 560, 470), fill=(55, 45, 33), width=3)
    d.line((360, 270, 360, 700), fill=(55, 45, 33), width=3)
    d.line((560, 270, 560, 470), fill=(55, 45, 33), width=3)
    d.line((560, 470, 560, 700), fill=(55, 45, 33), width=3)
    d.line((690, 470, 690, 700), fill=(55, 45, 33), width=3)

    def ambiente(cx, cy, nome, sub="", tam=25):
        d.text((cx, cy), nome, font=SERIF_B(tam), fill=TINTA, anchor="mm")
        if sub:
            d.text((cx, cy + 28), sub, font=MONO(15), fill=TINTA_FRACA, anchor="mm")

    ambiente(220, 370, "SALA")
    ambiente(220, 585, "COZINHA")
    ambiente(460, 370, "CORREDOR")
    ambiente(460, 585, "QUARTO")
    ambiente(625, 585, "BANHEIRO", tam=17)
    ambiente(770, 585, "DESPENSA", tam=17)

    # portas: arcos, sem janelas
    def porta(x, y, r=24, inicio=0, fim=90):
        d.arc((x - r, y - r, x + r, y + r), inicio, fim, fill=(55, 45, 33), width=2)
        d.line((x, y, x + r, y), fill=(55, 45, 33), width=1)

    porta(360, 540, 22, 270, 360)
    porta(560, 560, 22, 90, 180)
    porta(690, 540, 22, 270, 360)
    porta(220, 470, 22, 0, 90)
    porta(770, 470, 22, 180, 270)

    # cota
    d.line((90, 736, 850, 736), fill=(120, 100, 74), width=1)
    d.line((90, 728, 90, 744), fill=(120, 100, 74), width=1)
    d.line((850, 728, 850, 744), fill=(120, 100, 74), width=1)
    d.text((470, 744), "SEM ABERTURAS EXTERNAS", font=MONO(16), fill=TINTA_FRACA, anchor="ma")

    # margem de anotações
    d.text((900, 300), "NOTAS DE CAMPO", font=MONO(18), fill=TINTA_FRACA)
    for i, linha in enumerate([
        "Não há janela.",
        "Ninguém entra.",
        "Ninguém sai.",
        "A porta da frente",
        "não está na planta.",
    ]):
        d.text((900, 340 + i * 42), linha, font=SERIF(22), fill=TINTA)
    carimbo(im, "CÓPIA / SEM ORIGEM", (900, 620), 7)
    im.save(SAIDA / "arq4-04.png", optimize=True)


def arq05() -> None:
    im = papel()
    d = ImageDraw.Draw(im)
    moldura(d)
    d.text((72, 74), "MISSAL / FOLHA 77", font=MONO(21), fill=TINTA_FRACA)
    d.text((72, 142), "A PROMESSA", font=SERIF_B(62), fill=TINTA)
    d.text((74, 218), "LEITURA PARA OS QUE FICARAM", font=MONO(18), fill=TINTA_FRACA)
    d.line((72, 260, 1128, 260), fill=(130, 112, 83), width=2)

    corpo = [
        "No princípio havia uma casa,",
        "e a casa não tinha janelas.",
        "No princípio havia um nome,",
        "e o nome não tinha boca.",
        "No princípio havia um acordo,",
        "e o acordo não tinha testemunhas.",
    ]
    y = 310
    for linha in corpo:
        d.text((120, y), linha, font=SERIF(34), fill=TINTA)
        y += 58

    # palavra raspada, ainda legível sob a tinta
    d.text((120, 674), "A", font=SERIF(34), fill=TINTA)
    d.text((190, 674), "PROMESSA", font=SERIF(34), fill=(158, 137, 106))
    d.text((120, 722), "é de quem chegar primeiro.", font=SERIF(34), fill=TINTA)
    # rasura sobre a palavra
    for _ in range(34):
        d.line(
            (210, 678 + random.randint(-8, 10), 470, 690 + random.randint(-10, 8)),
            fill=(120, 102, 76),
            width=random.randint(1, 3),
        )
    d.text((900, 690), "sem assinatura", font=MONO(16), fill=TINTA_FRACA)
    carimbo(im, "PÁGINA ARRANCADA", (850, 740), -8)
    im.save(SAIDA / "arq4-05.png", optimize=True)


def arq06() -> None:
    im = papel()
    d = ImageDraw.Draw(im)
    moldura(d)
    d.text((72, 74), "BLOCO CIFRADO / LOTE 04", font=MONO(21), fill=TINTA_FRACA)
    d.text((72, 148), "TRCHBVUFMA", font=MONO(72), fill=TINTA)
    d.line((72, 250, 1128, 250), fill=(130, 112, 83), width=2)
    d.text((74, 300), "A CHAVE SÃO AS PRIMEIRAS LETRAS", font=MONO(22), fill=TINTA_FRACA)
    d.text((74, 338), "DAS QUATRO CONCLUSÕES.", font=MONO(22), fill=TINTA_FRACA)
    d.text((74, 410), "NÃO HÁ MAIS NADA AQUI.", font=SERIF(32), fill=TINTA)
    d.text((74, 468), "O RESTO ESTÁ COM VOCÊ.", font=SERIF(32), fill=TINTA)
    # blocos vazios
    for i in range(4):
        x = 74 + i * 190
        d.rectangle((x, 590, x + 150, 700), outline=(110, 94, 70), width=2)
        d.text((x + 12, 604), f"BLOCO {i + 1}", font=MONO(15), fill=TINTA_FRACA)
    carimbo(im, "SEM LEITURA", (850, 720), 8)
    im.save(SAIDA / "arq4-06.png", optimize=True)


def arq01() -> None:
    """Morse: 0 = ponto, 1 = traço. Grupos: 0111 0000 0011 0100."""
    taxa = 22050
    grupos = ["0111", "0000", "0011", "0100"]
    amostras = bytearray()

    def tom(duracao: float) -> None:
        n = int(taxa * duracao)
        for i in range(n):
            env = min(1.0, i / 300.0, (n - i) / 300.0)
            valor = int(15000 * env * math.sin(2 * math.pi * 880 * i / taxa))
            amostras.extend(struct.pack("<h", valor))

    def silencio(duracao: float) -> None:
        n = int(taxa * duracao)
        amostras.extend(b"\x00\x00" * n)

    for gi, grupo in enumerate(grupos):
        for bit in grupo:
            tom(0.16 if bit == "0" else 0.46)
            silencio(0.12)
        silencio(0.55 if gi < len(grupos) - 1 else 0.2)
    # cauda
    silencio(0.4)

    with wave.open(str(SAIDA / "arq4-01.wav"), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(taxa)
        wav.writeframes(bytes(amostras))


if __name__ == "__main__":
    arq01()
    arq02()
    arq03()
    arq04()
    arq05()
    arq06()
    print("artefatos EO gerados em", SAIDA)
