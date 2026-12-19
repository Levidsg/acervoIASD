"""Gera public/texturas/papel-queimado.webp: moldura de papel com bordas queimadas.

A imagem é usada como `border-image` (9 fatias). As bordas do meio repetem sem
emenda porque o recorte da queima e as manchas são periódicos com período
P = S - 2B. Rodar com: python3 scripts/gerar-papel-queimado.py
"""

from pathlib import Path

import numpy as np
from PIL import Image

S = 640  # lado da imagem
B = 128  # largura da fatia de borda (usada no CSS: border-image-slice)
P = S - 2 * B  # período das bordas repetidas
rng = np.random.default_rng(1952)

PAPEL = np.array([196, 170, 122], float)  # mesmo tom de --color-papel-queimado no CSS


def onda_periodica(n=40):
    """Função 1D periódica (período P) em [0, 1], para o contorno queimado."""
    u = np.arange(S) - B
    soma = np.zeros(S)
    for k in range(1, n + 1):
        soma += k ** -1.5 * np.sin(2 * np.pi * k * u / P + rng.uniform(0, 2 * np.pi))
    return (soma - soma.min()) / (soma.max() - soma.min())


def ruido_periodico(escala):
    """Ruído 2D suave e periódico (período P nos dois eixos), em [0, 1]."""
    branco = rng.standard_normal((P, P))
    f = np.fft.fftfreq(P)
    fx, fy = np.meshgrid(f, f)
    filtro = np.exp(-(fx**2 + fy**2) * (escala**2) * 2 * np.pi**2)
    suave = np.real(np.fft.ifft2(np.fft.fft2(branco) * filtro))
    suave = (suave - suave.min()) / (suave.max() - suave.min())
    idx = (np.arange(S) - B) % P
    return suave[np.ix_(idx, idx)]


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


y, x = np.mgrid[0:S, 0:S].astype(float)
topo, base, esq, dir_ = (onda_periodica() for _ in range(4))
profundidade = lambda f: 14 + 50 * f  # quanto o fogo comeu, em px da imagem

e = np.minimum.reduce(
    [
        y - profundidade(topo)[x.astype(int)],
        (S - 1 - y) - profundidade(base)[x.astype(int)],
        x - profundidade(esq)[y.astype(int)],
        (S - 1 - x) - profundidade(dir_)[y.astype(int)],
    ]
)
# cantos mais consumidos pelo fogo
for cx, cy in [(0, 0), (S, 0), (0, S), (S, S)]:
    d = np.hypot(x - cx, y - cy)
    e -= 34 * np.exp(-((d / 95) ** 2))

manchas = ruido_periodico(18)
grao = ruido_periodico(1.2)
# deforma o contorno em 2D para não formar listras perpendiculares à borda
e += (ruido_periodico(5) - 0.5) * 22 + (ruido_periodico(2) - 0.5) * 6
largura = 26 + 34 * manchas  # faixa tostada varia ao longo da borda

carvao = np.array([20, 11, 6], float)
brasa = np.array([120, 48, 16], float)
tostado = np.array([82, 46, 18], float)
queimado = np.array([150, 104, 56], float)

cor = np.empty((S, S, 3))
t1 = suave(1.5, 9, e)[..., None]  # carvão -> tostado escuro
t2 = suave(6, largura * 0.6, e)[..., None]  # -> queimado
t3 = suave(largura * 0.35, largura, e)[..., None]  # -> papel
cor = carvao * (1 - t1) + tostado * t1
cor = cor * (1 - t2) + queimado * t2
cor = cor * (1 - t3) + PAPEL * t3
# brilho de brasa logo atrás da linha de carvão, só em alguns trechos
brilho = np.exp(-(((e - 5) / 2.5) ** 2)) * suave(0.55, 0.85, manchas)
cor = cor * (1 - brilho[..., None] * 0.55) + brasa * (brilho[..., None] * 0.55)
# grão do papel
cor *= (0.93 + 0.14 * grao)[..., None]

alfa = np.clip(e + 1, 0, 1) * 255
img = np.dstack([np.clip(cor, 0, 255), alfa]).astype(np.uint8)
saida = Path(__file__).resolve().parent.parent / "public" / "texturas" / "papel-queimado.webp"
saida.parent.mkdir(parents=True, exist_ok=True)
Image.fromarray(img, "RGBA").save(saida, "WEBP", quality=82, method=6)
print(saida, saida.stat().st_size // 1024, "KB")
