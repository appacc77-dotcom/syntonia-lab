#!/usr/bin/env python3
"""warm-grade: тёплая цветокоррекция тёмных первых экранов.

Берёт исходник из site/media-originals/, поднимает «чёрную точку» в тёплый тон,
уводит синеву из теней и добавляет мягкий свет справа сверху. Левый нижний угол,
где стоит белый текст, правится слабее (keep). Результат пишет в assets/,
после чего нужно пересобрать лёгкие копии:

    python3 scripts/warm-grade.py && node scripts/optimize-media.mjs --only-graded

Исходник всегда читается из media-originals, поэтому повторный запуск не усиливает правку.
Подробно: docs/POLISH.md
"""
from pathlib import Path
import numpy as np
from PIL import Image

SITE = Path(__file__).resolve().parent.parent
SRC = SITE / 'media-originals'
OUT = SITE.parent / 'assets'

# bp — тёплая чёрная точка, amt — её сила, warm — сдвиг теней от синего к тёплому,
# glow — свет справа сверху, keep — насколько беречь зону текста (0…1)
IMAGES = {
    'img-37f681b2e6.webp': dict(bp=(44, 46, 34), amt=.42, warm=.28, glow=.14, keep=.5),   # «Метод»
    'img-009f32b962.webp': dict(bp=(52, 46, 30), amt=.45, warm=.35, glow=.14, keep=.6),   # «Практика»
}


def grade(a, bp, amt, warm, glow, keep):
    h, w, _ = a.shape
    y = np.linspace(0, 1, h)[:, None, None]
    x = np.linspace(0, 1, w)[None, :, None]
    text_zone = np.clip(1 - ((x / .6) ** 2 + ((1 - y) / .65) ** 2), 0, 1)
    k = 1 - keep * text_zone
    black = np.array(bp, dtype=np.float32) / 255 * amt * k
    out = black + a * (1 - black)
    lum = (out * [.2126, .7152, .0722]).sum(axis=2, keepdims=True)
    shadows = np.clip(1 - lum * 2.6, 0, 1) * k
    out = out * (1 + shadows * np.array([warm, warm * .25, -warm * 1.1], dtype=np.float32))
    out = out * np.array([1.03, 1.0, .95], dtype=np.float32)
    d = np.sqrt(((x - .72) / .95) ** 2 + ((y - .02) / .85) ** 2)
    light = np.clip(1 - d, 0, 1) ** 2 * glow * k
    out = out + (np.array([1.0, .9, .66], dtype=np.float32) - out) * light * (.35 + lum)
    return np.clip(out, 0, 1)


for name, params in IMAGES.items():
    a = np.asarray(Image.open(SRC / name).convert('RGB')).astype(np.float32) / 255
    Image.fromarray((grade(a, **params) * 255 + .5).astype(np.uint8)).save(OUT / name, quality=95, method=6)
    print('warm-grade:', name)
