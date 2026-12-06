#!/usr/bin/env python3
"""Schneidet die mit Higgsfield erzeugten Bildbögen in einzelne Spielgrafiken.
Aufruf: python3 tools/slice_assets.py <ordner-mit-rohbildern> <projektordner>"""
import sys, json, os
from PIL import Image
import numpy as np

RAW, OUT = sys.argv[1], sys.argv[2]
A = os.path.join(OUT, 'assets')
meta = {}

def segments(proj, n, thr=2):
    on = proj > thr
    segs, start = [], None
    for i, v in enumerate(on):
        if v and start is None: start = i
        if not v and start is not None: segs.append([start, i]); start = None
    if start is not None: segs.append([start, len(on)])
    segs = [s for s in segs if s[1] - s[0] > 3]
    while len(segs) > n:  # kleinste Lücke zusammenführen
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]
        i = gaps.index(min(gaps)); segs[i][1] = segs[i + 1][1]; del segs[i + 1]
    while len(segs) < n:  # Posen berühren sich: breitestes Stück an der dünnsten Stelle teilen
        i = max(range(len(segs)), key=lambda j: segs[j][1] - segs[j][0]); s0, s1 = segs[i]
        lo, hi = s0 + int((s1 - s0) * .25), s0 + int((s1 - s0) * .75)
        cut = lo + int(np.argmin(proj[lo:hi])); segs[i:i + 1] = [[s0, cut], [cut, s1]]
        print('  geteilt bei', cut)
    assert len(segs) == n, (len(segs), n)
    return segs

def slice_sheet(name, cols, rows, keys, outdir, scale=0.5, same_canvas=False):
    print(name)
    im = Image.open(os.path.join(RAW, name + '.png')).convert('RGBA')
    a = (np.array(im.getchannel('A')) > 40)
    os.makedirs(os.path.join(A, outdir), exist_ok=True)
    k = 0; crops = []
    for (y0, y1) in segments(a.sum(axis=1), rows):
        band = a[y0:y1]
        for (x0, x1) in segments(band.sum(axis=0), cols, thr=1):
            sub = a[y0:y1, x0:x1]; ys = np.where(sub.any(axis=1))[0]
            crops.append(im.crop((x0, y0 + ys[0], x1, y0 + ys[-1] + 1)))
    if same_canvas:
        h = min(c.height for c in crops); w = min(c.width for c in crops)
        crops = [c.crop(((c.width - w) // 2, 0, (c.width - w) // 2 + w, h)) for c in crops]
    for key, c in zip(keys, crops):
        c = c.resize((max(1, round(c.width * scale)), max(1, round(c.height * scale))), Image.LANCZOS)
        c.save(os.path.join(A, outdir, key + '.webp'), quality=88, method=4)
        meta[outdir + '/' + key] = [c.width, c.height]

POSES = ['stand', 'sit', 'down', 'run', 'fetch', 'paw', 'bark', 'sleep']
DOGS = ['kangal', 'mops', 'golden', 'schaeferhund', 'dackel', 'labrador', 'collie']
CATS = ['hauskatze', 'mainecoon', 'bkh', 'perser']
for b in DOGS + CATS: slice_sheet(b, 4, 2, POSES, 'pets/' + b)
for b in DOGS: slice_sheet('w_' + b, 4, 1, ['0', '1', '2', '3'], 'puppies/' + b)
slice_sheet('hero', 3, 2, ['wave', 'talk', 'cheer', 'think', 'point', 'thumb'], 'hero')
slice_sheet('herowalk', 3, 2, ['walk1', 'walk2', 'throw', 'front', 'back', 'idle'], 'hero')
slice_sheet('herotalk', 3, 1, ['mouth0', 'mouth1', 'mouth2'], 'hero', same_canvas=True)
slice_sheet('betreuerin', 2, 1, ['erklaert', 'kniet'], 'people')
slice_sheet('items', 4, 3, ['ball', 'food', 'water', 'treat', 'brush', 'bed', 'rope', 'mouse', 'bag', 'leash', 'duck', 'post'], 'items', scale=0.4)
slice_sheet('natur', 4, 2, ['oak', 'apple', 'pine', 'bush', 'flowers', 'bench', 'doghouse', 'lamp'], 'props')
for b in ['haus', 'laden', 'tierheim', 'tierarzt']: slice_sheet('f_' + b, 1, 1, [b], 'buildings', scale=0.42)

os.makedirs(os.path.join(A, 'bg'), exist_ok=True)
for b in ['zuhause', 'garten', 'laden', 'tierheim', 'weg', 'training', 'tierarzt']:
    im = Image.open(os.path.join(RAW, 'bg_' + b + '.png')).convert('RGB'); im.thumbnail((1280, 1280), Image.LANCZOS)
    im.save(os.path.join(A, 'bg', b + '.webp'), quality=80, method=4)
ic = Image.open(os.path.join(RAW, 'icon.png')).convert('RGB')
for s in (192, 512): ic.resize((s, s), Image.LANCZOS).save(os.path.join(A, f'icon-{s}.png'))
Image.open(os.path.join(RAW, 'hero_comic.png')).convert('RGB').resize((660, 876), Image.LANCZOS).save(os.path.join(A, 'hero', 'poster.webp'), quality=82)
with open(os.path.join(OUT, 'js', 'sprites.js'), 'w') as f:
    f.write('// Automatisch erzeugt von tools/slice_assets.py: Größe jeder Grafik in Pixeln\nexport const SPRITES = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
files = sorted(os.path.relpath(os.path.join(d, f), OUT).replace(os.sep, '/') for d, _, fs in os.walk(A) for f in fs)
with open(os.path.join(OUT, 'asset-list.js'), 'w') as f:
    f.write('// Automatisch erzeugt: alle Grafiken, damit die App auch ohne Internet läuft\nself.ASSETS = ' + json.dumps(files) + ';\n')
print(len(meta), 'sprites', len(files), 'dateien')
