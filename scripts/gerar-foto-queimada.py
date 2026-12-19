"""Gera public/texturas/foto-queimada.webp: moldura de fotografia queimada.

Diferente do papel, o miolo é transparente: a moldura vai por cima de uma foto
em tela cheia (border-image em 9 fatias, sem `fill`). Por fora da queima fica a
cor do fundo do site; na linha do fogo, carvão e um fio de brasa; para dentro,
a fumaça escurece a foto aos poucos. Rodar com:
python3 scripts/gerar-foto-queimada.py
"""

from pathlib import Path

import numpy as np
from PIL import Image

S = 800
B = 220  # border-image-slice
P = S - 2 * B
rng = np.random.default_rng(1918)

FUNDO = np.array([25, 17, 11], float)  # mesmo tom do .fundo-noite
CARVAO = np.array([10, 6, 3], float)
BRASA = np.array([255, 150, 60], float)
FUMACA = np.array([24, 14, 8], float)


def onda_periodica(n=48):
    u = np.arange(S) - B
    soma = np.zeros(S)
    for k in range(1, n + 1):
        soma += k ** -1.35 * np.sin(2 * np.pi * k * u / P + rng.uniform(0, 2 * np.pi))
    return (soma - soma.min()) / (soma.max() - soma.min())


def ruido_periodico(escala):
    branco = rng.standard_normal((P, P))
    f = np.fft.fftfreq(P)
    fx, fy = np.meshgrid(f, f)
    filtro = np.exp(-(fx**2 + fy**2) * (escala**2) * 2 * np.pi**2)
    s = np.real(np.fft.ifft2(np.fft.fft2(branco) * filtro))
    s = (s - s.min()) / (s.max() - s.min())
    idx = (np.arange(S) - B) % P
    return s[np.ix_(idx, idx)]


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


y, x = np.mgrid[0:S, 0:S].astype(float)
topo, base, esq, dir_ = (onda_periodica() for _ in range(4))
prof = lambda f: 18 + 95 * f ** 1.4  # mordidas fundas e irregulares

e = np.minimum.reduce(
    [
        y - prof(topo)[x.astype(int)],
        (S - 1 - y) - prof(base)[x.astype(int)],
        x - prof(esq)[y.astype(int)],
        (S - 1 - x) - prof(dir_)[y.astype(int)],
    ]
)
for cx, cy in [(0, 0), (S, 0), (0, S), (S, S)]:
    d = np.hypot(x - cx, y - cy)
    e -= 70 * np.exp(-((d / 150) ** 2))
manchas = ruido_periodico(22)
e += (ruido_periodico(6) - 0.5) * 30 + (ruido_periodico(2) - 0.5) * 8

# por fora: fundo opaco; na linha: carvão; para dentro: fumaça que some
fora = 1 - suave(-1, 1, e)
carvao = np.exp(-((np.maximum(e, 0) / 7) ** 2))
fumaca = (1 - suave(4, 70 + 60 * manchas, e)) * 0.85
brasa = np.exp(-(((e - 3.5) / 2.2) ** 2)) * suave(0.45, 0.8, manchas)

cor = FUMACA[None, None] * np.ones((S, S, 1))
alfa = fumaca
cor = cor * (1 - carvao[..., None]) + CARVAO * carvao[..., None]
alfa = np.maximum(alfa, carvao)
cor = cor * (1 - brasa[..., None]) + BRASA * brasa[..., None]
alfa = np.maximum(alfa, brasa * 0.95)
# o lado de fora leva a mesma textura de fuligem do fundo do site
mancha_f = (ruido_periodico(40) - 0.5) * 2
grao_f = (ruido_periodico(0.9) - 0.5) * 2
fibra_f = (ruido_periodico(6) - 0.5) * 2
quente = np.array([44, 28, 16], float)
mix = np.clip(0.5 + 0.35 * mancha_f, 0, 1)[..., None]
fundo_tex = (FUNDO * (1 - mix) + quente * mix) * (1 + 0.16 * mancha_f + 0.05 * fibra_f + 0.12 * grao_f)[..., None]
cor = cor * (1 - fora[..., None]) + fundo_tex * fora[..., None]
alfa = np.maximum(alfa, fora)
# miolo totalmente transparente (não é desenhado, mas fica leve)
miolo = (x > B) & (x < S - B) & (y > B) & (y < S - B)
alfa[miolo] = 0

img = np.dstack([np.clip(cor, 0, 255), np.clip(alfa, 0, 1) * 255]).astype(np.uint8)
saida = Path(__file__).resolve().parent.parent / "public" / "texturas" / "foto-queimada.webp"
Image.fromarray(img, "RGBA").save(saida, "WEBP", quality=84, method=6)
print(saida, saida.stat().st_size // 1024, "KB")
