#!/usr/bin/env python3
"""Makes the pictures in textures/ from photo scans by Poly Haven and ambientCG. Both give them away under CC0 (public domain).

usage: make-textures.py <folder with the clones of github.com/zuujis-cc0/..., named zuujis-cc0__<repo>> <folder with the old textures> [only these names]

Each scan is brought to the average colour of the texture it replaces, so that an arena keeps the colours its stone is tinted with.
Writes <name>-map, <name>-normalMap and <name>-orm at 1024, and at 2048 in textures/hi/ for the Ultra setting.
orm: red is how open to light a spot is, green how rough, blue how high (or, for metal, how bare).
"""
import io, os, subprocess, sys
import numpy as np
from PIL import Image

SRC, OLD = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'textures')
PH, ACG = 'polyhaven-textures-', 'ambientcg-materials-'
# name: repository, asset, how much of its own colour it keeps, contrast, turned a quarter, 2048 version too
SETS = {
    'flag':   (PH + 'stone-2', 'large_grey_tiles', .9, 1.1, False, True),
    'block':  (PH + 'stone-2', 'medieval_blocks_05', .55, 1.0, False, True),
    'rock':   (PH + 'stone-2', 'marble_cliff_05', .9, 1.1, False, True),
    'marble': (ACG + 'marble', 'Marble012', 1, 1.15, False, True),
    'metal':  (ACG + 'metal', 'Metal024', 1, .8, False, False),
    'wood':   (PH + 'wood', 'dark_wood', .6, 1.0, True, False),
    'bark':   (PH + 'wood', 'bark_brown_02', .7, 1.0, False, False),
    'cloth':  (PH + 'textiles-and-leather-2', 'rough_linen', 0, .8, False, False),
    'turf':   (PH + 'ground-and-terrain-2', 'forrest_ground_01', 1, 1.15, False, True),
    'grit':   (PH + 'ground-and-terrain', 'coast_sand_01', .8, 1.05, False, True),
}
GROUND = {'turf', 'grit'}   # open ground for the wild arenas: as bright as the flagstones, but in its own colours

RELIEF = {'marble': 2.2, 'metal': 1.6, 'wood': 2.6, 'cloth': 1.5}


def load(repo, asset, kind, size='2k'):
    poly = repo.startswith(PH)
    path = f'{asset}/{size}/{asset}_{kind}_{size}.jpg' if poly else None
    folder = os.path.join(SRC, 'zuujis-cc0__' + repo)
    if not poly:
        want = f'{asset}_2K-JPG_{kind}.jpg'
        files = subprocess.run(['git', '-C', folder, 'ls-tree', '-r', '--name-only', 'HEAD'], capture_output=True, text=True).stdout.split('\n')
        path = next((f for f in files if f.endswith('/' + want)), None)
        if not path:
            return None
    raw = subprocess.run(['git', '-C', folder, 'show', 'HEAD:' + path], capture_output=True).stdout
    return np.asarray(Image.open(io.BytesIO(raw)).convert('RGB').resize((2048, 2048), Image.LANCZOS)).astype(np.float32) / 255 if raw else None


lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - .055)


def save(a, name, sizes, quality):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
    for size, folder in sizes:
        os.makedirs(folder, exist_ok=True)
        im.resize((size, size), Image.LANCZOS).save(os.path.join(folder, name + '.avif'), quality=quality, speed=6, subsampling='4:4:4')


for name, (repo, asset, own, contrast, turn, hi) in SETS.items():
    if sys.argv[3:] and name not in sys.argv[3:]:
        continue
    poly = repo.startswith(PH)
    col = load(repo, asset, 'diff' if poly else 'Color')
    nor = load(repo, asset, 'nor_gl' if poly else 'NormalGL')
    rough = load(repo, asset, 'rough' if poly else 'Roughness')
    ao = load(repo, asset, 'ao' if poly else 'AmbientOcclusion')
    disp = load(repo, asset, 'disp' if poly else 'Displacement')
    bare = None if poly else load(repo, asset, 'Metalness')
    maps = [m if m is None else m for m in (col, nor, rough, ao, disp, bare)]
    if turn:
        maps = [m if m is None else np.rot90(m) for m in maps]
        n = maps[1] * 2 - 1
        maps[1] = np.stack([-n[..., 1], n[..., 0], n[..., 2]], -1) * .5 + .5
    # the game reads the first row of a picture as the bottom
    col, nor, rough, ao, disp, bare = [m if m is None else m[::-1] for m in maps]
    was = lin(np.asarray(Image.open(os.path.join(OLD, ('wood' if name == 'bark' else 'flag' if name in GROUND else name) + '-map.avif')).convert('RGB')).astype(np.float32) / 255).reshape(-1, 3).mean(0)
    c = lin(col)
    grey = c @ np.array([.2126, .7152, .0722], np.float32)
    mean = c.reshape(-1, 3).mean(0)
    hue = c / mean * grey.mean()
    c = (grey[..., None] * (1 - own) + hue * own) / grey.mean()
    c = np.clip(c, .02, None) ** contrast
    if name in GROUND:
        c = c / c.mean() * was.mean()
    else:
        c = c / c.reshape(-1, 3).mean(0) * was
    h = disp[..., 0] if disp is not None else np.full((2048, 2048), .5, np.float32)
    h = (h - np.percentile(h, 1)) / max(1e-3, np.percentile(h, 99) - np.percentile(h, 1))
    # the flat ones get their relief from their own detail: dark veins, scratches and grain lie a little deeper
    if name in RELIEF:
        t = srgb(np.clip(c, 0, 1)) @ np.array([.3, .59, .11], np.float32)
        t = .5 * t + .25 * (np.roll(t, 1, 0) + np.roll(t, 1, 1)) + (h * .25 if poly else 0)
        dx, dy = np.roll(t, -1, 1) - np.roll(t, 1, 1), np.roll(t, -1, 0) - np.roll(t, 1, 0)
        n = nor * 2 - 1
        n = np.stack([n[..., 0] - dx * RELIEF[name], n[..., 1] - dy * RELIEF[name], n[..., 2]], -1)
        nor = n / np.linalg.norm(n, axis=-1, keepdims=True) * .5 + .5
    r, a = rough[..., 0], ao[..., 0] if ao is not None else np.ones((2048, 2048), np.float32)
    blue = bare[..., 0] if name == 'metal' and bare is not None else h
    here, more = (1024, OUT), (2048, os.path.join(OUT, 'hi'))
    if name == 'marble':   # out in the weather it has lost its polish, except on the pale parts
        r = np.clip(.62 - .32 * (srgb(np.clip(c, 0, 1))[..., 1] - .55) / .35 + r, .24, .8)
    save(srgb(c), name + '-map', [here, more] if hi else [here], 62)
    save(nor, name + '-normalMap', [here, more] if hi else [here], 72)
    save(np.stack([a, r, blue], -1), name + '-orm', [here], 60)
    print(name, asset, 'rough %.2f' % r.mean(), 'ao %.2f' % a.mean(), 'blue %.2f' % blue.mean(), flush=True)
