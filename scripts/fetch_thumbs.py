"""Copy the first photo of every product into assets/thumbs/, small and same-origin.

The shop's server takes about half a second per photo; this site's host answers in a tenth of that.
So every photo a category page, the homepage, the search or the first screen of a product page shows
is a 400 px copy from here, and those pages are complete within a second on a phone. Only the large
photos on a product page still come from the shop, over the small one that is already there.
Run after scripts/fetch_catalog.py; it marks each copied product with "t" in src/catalog/<slug>.json
and removes thumbnails no product uses any more. A thumbnail that exists is not fetched again.

The copy is named after the product, not the photo: assets/thumbs/<product id>.webp, the same id as its
product file (pid in scripts/fetch_products.py). The product page works that name out from its own
address and asks for the photo at once, without waiting for the product file (src/product.html).

A photo that is too small in the shop can have a sharp copy in assets/sharp/ (scripts/upscale.py).
Its thumbnail is made from that copy.
"""
import glob, io, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_products import key_of, pid
OUT = os.path.join(here, 'assets', 'thumbs')
SHARP = os.path.join(here, 'assets', 'sharp')
SIZE, QUALITY = 400, 72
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


def thumb(url, name):
    """Photo `url` of the product with id `name`, small, as assets/thumbs/<name>.webp."""
    m = re.search(r'/(\d+)\.(?:png|jpe?g)(?:\.webp)?$', url)
    if not m:
        return None
    rel = 'assets/thumbs/%s.webp' % name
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
        jobs = [p for p in ps if p.get('i')]
        with ThreadPoolExecutor(12) as ex:
            for p, rel in zip(jobs, ex.map(lambda p: thumb(p['i'], pid(key_of(p['u']))), jobs)):
                if rel:
                    p['t'] = rel; used.add(rel)
        for p in ps:
            if not p.get('i'):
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
