"""Gera public/texturas/fuligem.webp: o fundo escuro do site.

Papel velho escurecido pela fumaça: manchas grandes, fibras na horizontal,
marcas de dedo/água e grão fino. Todo o ruído é periódico (FFT), então o
ladrilho repete sem emenda. Rodar com: python3 scripts/gerar-fuligem.py
"""

from pathlib import Path

import numpy as np
from PIL import Image

N = 1024
rng = np.random.default_rng(1919)
f = np.fft.fftfreq(N)
FX, FY = np.meshgrid(f, f)


def ruido(sx, sy=None):
    """Ruído periódico suave; sx/sy = tamanho aproximado do grão em px."""
    sy = sx if sy is None else sy
    filtro = np.exp(-2 * np.pi**2 * ((FX * sx) ** 2 + (FY * sy) ** 2))
    r = np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * filtro))
    return (r - r.mean()) / r.std()


manchas = ruido(90) * 0.6 + ruido(40) * 0.4
nuvens = ruido(18)
fibras = ruido(22, 1.1) * 0.6 + ruido(7, 0.8) * 0.4  # curtas, deitadas
grao = ruido(0.9)

# marcas circulares de água (anéis), periódicas pelo módulo da distância
y, x = np.mgrid[0:N, 0:N].astype(float)
aneis = np.zeros((N, N))
for _ in range(5):
    cx, cy, r0 = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(50, 140)
    dx = (x - cx + N / 2) % N - N / 2
    dy = (y - cy + N / 2) % N - N / 2
    d = np.hypot(dx, dy) + nuvens * 4
    aneis += (np.exp(-(((d - r0) / 3.0) ** 2)) + 0.25 * (d < r0)) * rng.uniform(0.5, 1)

# pintas do papel (impurezas) e poeira clara
pintas = np.clip(ruido(1.3) - 2.6, 0, None) * 0.9
poeira = np.clip(ruido(1.1) - 2.9, 0, None) * 0.8

luz = (
    1
    + 0.16 * manchas
    + 0.06 * nuvens
    + 0.045 * fibras
    + 0.09 * grao
    - 0.16 * aneis
    - pintas
    + poeira
)
# fuligem: algumas regiões bem mais escuras
fuligem = np.clip(ruido(55) - 1.1, 0, None)
luz *= 1 - 0.35 * fuligem

base = np.array([25, 17, 11], float)  # .fundo-noite
quente = np.array([44, 28, 16], float)
mistura = np.clip(0.5 + 0.35 * manchas, 0, 1)[..., None]
cor = (base * (1 - mistura) + quente * mistura) * luz[..., None]

img = np.clip(cor, 0, 255).astype(np.uint8)
saida = Path(__file__).resolve().parent.parent / "public" / "texturas" / "fuligem.webp"
Image.fromarray(img, "RGB").save(saida, "WEBP", quality=88, method=6)
print(saida, saida.stat().st_size // 1024, "KB", img.reshape(-1, 3).mean(0).round(1))
