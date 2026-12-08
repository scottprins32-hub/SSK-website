"""Free-standing hero photos for categories whose hero would otherwise show photos on a white card.

Most shop photos sit on their own white background. A category hero shows three products standing free only when
three of them are cut-outs (product "a" in src/catalog/<slug>.json). Where a category has fewer, this script takes
the three hero products (hero_pick) and removes only the white that touches the photo's edge: a flood fill from the
border over near-white pixels, so white inside the product (laces, stitching, logos) stays. The result goes to
assets/cut/<product id>.webp and the product is marked with "c" (that path). Nothing else in a photo changes.
Run after scripts/fetch_thumbs.py; unused cut-outs are removed.
"""
import glob, json, os, sys
from collections import deque
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_thumbs import hero_pick
import re


def hero_order(cat):
    """The products in the order the hero picks from (see hero_pick): by discount on sale pages, else catalogue order."""
    ps = [dict(p, k=k) for k, p in enumerate(cat['products']) if p.get('i')]
    if re.search('korting|outlet', cat['name'], re.I):
        ps.sort(key=lambda p: (-(round((1 - p['p'] / p['w']) * 100) if p.get('w') else 0), p['k']))
    return ps
from PIL import Image, ImageFilter
OUT = os.path.join(here, 'assets', 'cut')
WHITE = 242  # a pixel is background when all three channels are at least this light and it touches the edge


def cut(src, dest):
    im = Image.open(src).convert('RGBA')
    w, h = im.size
    px = im.load()
    bg = bytearray(w * h)
    q = deque((x, y) for x in range(w) for y in (0, h - 1))
    q.extend((x, y) for y in range(h) for x in (0, w - 1))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if bg[i]:
            continue
        r, g, b, a = px[x, y]
        if a > 8 and min(r, g, b) < WHITE:
            continue
        bg[i] = 1
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not bg[ny * w + nx]:
                q.append((nx, ny))
    # a pale grey drop shadow on the white, connected to it, goes too
    q = deque((x, y) for y in range(h) for x in range(w) if bg[y * w + x])
    while q:
        x, y = q.popleft()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not bg[ny * w + nx]:
                r, g, b, a = px[nx, ny]
                if min(r, g, b) >= 150 and max(r, g, b) - min(r, g, b) <= 60:
                    bg[ny * w + nx] = 1; q.append((nx, ny))
    if sum(bg) < w * h * 0.15:  # hardly any white edge: not a photo on white, leave it
        return False
    # keep the product, drop small loose islands (badges and logos the shop put next to it)
    seen, parts = bytearray(w * h), []
    for start in range(w * h):
        if bg[start] or seen[start]:
            continue
        part, q = [], deque([start]); seen[start] = 1
        while q:
            i = q.popleft(); part.append(i); x, y = i % w, i // w
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                j = ny * w + nx
                if 0 <= nx < w and 0 <= ny < h and not bg[j] and not seen[j]:
                    seen[j] = 1; q.append(j)
        parts.append(part)
    big = max(len(p) for p in parts)
    for part in parts:
        if len(part) < big * 0.08:
            for i in part:
                bg[i] = 1
    # a product cut off by the photo's edge would look chopped once it stands free
    edge = sum(1 for x in range(w) for y in (0, h - 1) if not bg[y * w + x]) + sum(1 for y in range(h) for x in (0, w - 1) if not bg[y * w + x])
    if edge > 6:
        return False
    mask = Image.frombytes('L', (w, h), bytes(0 if v else 255 for v in bg)).filter(ImageFilter.GaussianBlur(.7))
    im.putalpha(Image.composite(im.getchannel('A'), Image.new('L', (w, h), 0), mask))
    im.save(dest, 'WEBP', quality=80, method=6)
    return True


def main():
    os.makedirs(OUT, exist_ok=True)
    used = set()
    for f in sorted(glob.glob(os.path.join(here, 'src', 'catalog', '*.json'))):
        cat = json.load(open(f, encoding='utf-8'))
        for p in cat['products']:
            p.pop('c', None)
        hero, free = hero_pick(cat)
        if not free:
            # the hero's three first, then the next products in the same order, until three cut cleanly
            order = hero + [p for p in hero_order(cat) if p['u'] not in {h['u'] for h in hero}]
            made = []
            for p in order[:15]:
                if len(made) == 3:
                    break
                if not p.get('t'):
                    continue
                rel = 'assets/cut/' + os.path.basename(p['t'])
                dest = os.path.join(here, rel)
                if os.path.exists(dest) or cut(os.path.join(here, p['t']), dest):
                    made.append((p['u'], rel))
            if len(made) == 3:  # all three or none, so the hero never mixes cards and cut-outs
                for p in cat['products']:
                    for u, rel in made:
                        if p['u'] == u:
                            p['c'] = rel; used.add(rel)
                print('%-34s 3 hero cut-outs' % cat['name'])
        with open(f, 'w', encoding='utf-8') as fh:
            json.dump(cat, fh, ensure_ascii=False, separators=(',', ':'))
    for old in glob.glob(os.path.join(OUT, '*.webp')):
        if 'assets/cut/' + os.path.basename(old) not in used:
            os.remove(old)


if __name__ == '__main__':
    main()
