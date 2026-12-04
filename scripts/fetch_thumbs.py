"""Copy the photos a category page shows first into assets/thumbs/, small and same-origin.

The first screen of every category page (the first 32 products in the default order, plus the
three biggest discounts that sale pages show in their hero) then loads from this site instead of
the shop's server, which keeps those pages under half a second. Every other photo still loads
from the shop when it is needed. Run after scripts/fetch_catalog.py; it marks each copied product
with "t" in src/catalog/<slug>.json and removes thumbnails no category uses any more.

A photo that is too small in the shop can have a sharp copy in assets/sharp/ (scripts/upscale.py).
Such a product always gets its thumbnail, made from that copy, wherever it stands in the list.
"""
import glob, io, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(here, 'assets', 'thumbs')
SHARP = os.path.join(here, 'assets', 'sharp')
FIRST, SIZE, QUALITY = 32, 400, 72
FORCE = '--force' in sys.argv  # make every thumbnail again, e.g. after changing SIZE or QUALITY


def hero_pick(cat):
    """The three products in the hero of a category page, and whether they stand free (cut-outs, no card behind them).
    Same rule as src/cat.js: the biggest discounts on sale pages, otherwise catalogue order; three different
    subcategories where possible; three cut-out photos when the category has them, else three photos on a card."""
    ps = [dict(p, k=k) for k, p in enumerate(cat['products']) if p.get('i')]
    if re.search('korting|outlet', cat['name'], re.I):
        ps.sort(key=lambda p: (-(round((1 - p['p'] / p['w']) * 100) if p.get('w') else 0), p['k']))

    def three(pool):
        seen, out = set(), []
        for p in pool:
            key = p['s'][0] if p.get('s') else p.get('b', '') + str(p['k'])
            if key not in seen and len(out) < 3:
                seen.add(key); out.append(p)
        return out + [p for p in pool if p not in out][:3 - len(out)]
    cut = three([p for p in ps if p.get('a')])
    return (cut, True) if len(cut) == 3 else (three(ps), False)


DONE = set()


def has_sharp(url):
    m = re.search(r'/(\d+)\.(?:png|jpe?g)(?:\.webp)?$', url)
    return bool(m) and os.path.exists(os.path.join(SHARP, m.group(1) + '.webp'))


def thumb(url):
    m = re.search(r'/(\d+)\.(?:png|jpe?g)(?:\.webp)?$', url)
    if not m:
        return None
    rel = 'assets/thumbs/%s.webp' % m.group(1)
    dest = os.path.join(here, rel)
    sharp = os.path.join(SHARP, m.group(1) + '.webp')
    try:
        from PIL import Image
        if os.path.exists(sharp):   # always made again from the sharp copy (local, quick), so it replaces one made from the shop's small photo
            if rel in DONE:
                return rel
            im = Image.open(sharp).convert('RGBA')
        elif os.path.exists(dest) and not (FORCE and rel not in DONE):
            return rel
        else:
            raw = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (SSK thumbnails)'}), timeout=40).read()
            im = Image.open(io.BytesIO(raw)).convert('RGBA')
        im.thumbnail((SIZE, SIZE), Image.LANCZOS)
        im.save(dest, 'WEBP', quality=QUALITY, method=6)
        DONE.add(rel)
        return rel
    except Exception as e:
        print('  FAILED', url, e)
        return None


def main():
    os.makedirs(OUT, exist_ok=True)
    used = set()
    for f in sorted(glob.glob(os.path.join(here, 'src', 'catalog', '*.json'))):
        cat = json.load(open(f, encoding='utf-8'))
        ps = cat['products']
        pick = ps[:FIRST] + sorted([p for p in ps if p.get('w')], key=lambda p: p['p'] / p['w'])[:3]
        pick += [ps[p['k']] for p in hero_pick(cat)[0]]   # the three products in the hero
        pick += [p for p in ps if has_sharp(p.get('i', ''))]   # photos that are too small in the shop: always the sharp copy
        jobs = [p for p in pick if p.get('i')]
        with ThreadPoolExecutor(8) as ex:
            for p, rel in zip(jobs, ex.map(lambda p: thumb(p['i']), jobs)):
                if rel:
                    p['t'] = rel; used.add(rel)
        for p in ps:
            if p not in pick:
                p.pop('t', None)
        with open(f, 'w', encoding='utf-8') as fh:
            json.dump(cat, fh, ensure_ascii=False, separators=(',', ':'))
        print('%-34s %d thumbnails' % (cat['name'], sum(1 for p in ps if p.get('t'))))
    for old in glob.glob(os.path.join(OUT, '*.webp')):
        if 'assets/thumbs/' + os.path.basename(old) not in used:
            os.remove(old)
    total = sum(os.path.getsize(x) for x in glob.glob(os.path.join(OUT, '*.webp')))
    print(len(used), 'thumbnails,', total // 1024, 'kB')


if __name__ == '__main__':
    main()
