#!/usr/bin/env python3
"""Derive web logo and icon files from the Canva exports in public/brand/ (needs Pillow).

The exports have a solid white background. This trims the margins and, where the
file sits on a tinted or translucent surface, turns the white into transparency.
Run from the repository root after replacing an export: python3 scripts/brand-assets.py
"""
from PIL import Image, ImageChops

BLUE, NAVY = (37, 99, 235), (15, 23, 42)


def inks(img):
    """Return the two brand colours as actually exported."""
    px = img.getcolors(img.width * img.height)
    solid = sorted((c for c in px if min(c[1]) < 200), reverse=True)
    pick = lambda ref: next(c for _, c in solid if sum((a - b) ** 2 for a, b in zip(c, ref)) < 900)
    found = [pick(BLUE)]
    try:
        found.append(pick(NAVY))
    except StopIteration:
        pass
    return found


def cut_out(img):
    """Un-mix white: every pixel is alpha * ink + (1 - alpha) * white."""
    colours, cache, out = inks(img), {}, Image.new('RGBA', img.size)

    def solve(p):
        best = None
        for ink in colours:
            d = [255 - c for c in ink]
            a = max(0.0, min(1.0, sum((255 - v) * w for v, w in zip(p, d)) / sum(w * w for w in d)))
            err = sum((255 - a * w - v) ** 2 for v, w in zip(p, d))
            if best is None or err < best[0]:
                best = (err, ink, round(a * 255))
        return (*best[1], best[2] if best[2] > 3 else 0)

    out.putdata([cache.get(p) or cache.setdefault(p, solve(p)) for p in img.getdata()])
    return out


def trim(img):
    return img.crop(img.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())


def square(mark, size, pad, background=None):
    side = round(max(mark.size) / (1 - 2 * pad))
    canvas = Image.new('RGBA', (side, side), background or (255, 255, 255, 0))
    canvas.alpha_composite(mark, ((side - mark.width) // 2, (side - mark.height) // 2))
    return canvas.resize((size, size), Image.LANCZOS)


def load(name):
    return Image.open(f'public/brand/{name}.png').convert('RGB')


logo = trim(cut_out(load('altiq-logo-horizontal')))
logo.save('public/brand/altiq-logo-horizontal-web.png', optimize=True)

mark = trim(cut_out(load('altiq-icon')))
square(mark, 48, 0.02).save('app/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
square(mark, 192, 0.02).save('app/icon.png', optimize=True)
white = (255, 255, 255, 255)
square(mark, 180, 0.12, white).convert('RGB').save('app/apple-icon.png', optimize=True)
for size in (192, 512):
    square(mark, size, 0.12, white).convert('RGB').save(f'public/brand/icon-{size}.png', optimize=True)

print('logo', logo.size, 'mark', mark.size)
