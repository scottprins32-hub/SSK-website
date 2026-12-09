"""Free-standing photos for the product cards (dark cards, the product on its own lit stage).

Most shop photos sit on their own white background. For every product thumbnail (assets/thumbs/, made by
scripts/fetch_thumbs.py) this script removes only the white that touches the photo's edge, plus a pale drop
shadow connected to it and loose badges next to the product; white inside the product (laces, stitching, a
white ball's leather) stays because it does not touch the edge. The result is assets/cards/<product id>.webp
and the product is marked with "x" (that path) in src/catalog/<slug>.json.

Where that is not safe (a white product on white, a photo without a white background, a product that runs off
the edge) a background-removal model (rembg, isnet-general-use) cuts the photo instead. Its result is kept only
when enough product is left and it removed little that is clearly not edge-white; otherwise the card shows the
photo on a light panel.
Products whose shop photo is already a cut-out ("a") need nothing. Cut-outs that exist are not made again;
unused ones are removed. Needs numpy and scipy.
"""
import glob, json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(here, 'assets', 'cards')
FAIL = os.path.join(OUT, 'skipped.json')  # photos that cannot be cut, so they are not tried every night
TRIED = os.path.join(OUT, 'model-tried.json')  # photos the model has had a go at
WHITE = 242


def edge_components(mask):
    lab, n = ndimage.label(mask)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    return np.isin(lab, edge[edge > 0])


def cut(src, dest):
    im = Image.open(src).convert('RGBA')
    a = np.asarray(im).astype(np.int16)
    rgb, alpha = a[..., :3], a[..., 3]
    lo, hi = rgb.min(-1), rgb.max(-1)
    bg = edge_components((lo >= WHITE) | (alpha <= 8))
    if bg.mean() < .15:
        return False
    shade = bg | ((lo >= 150) & (hi - lo <= 60))
    lab, _ = ndimage.label(shade)
    white = bg
    bg = np.isin(lab, np.unique(lab[bg]))
    fg = ~bg
    # A white or pale grey product (a white shoe, a grey bag) would go with its shadow: far more "shadow"
    # than product is removed. Leave such a photo on its light panel.
    if (bg & ~white).sum() > .6 * fg.sum():
        return False
    lab, n = ndimage.label(fg)
    if not n:
        return False
    sizes = ndimage.sum(fg, lab, range(1, n + 1))
    fg = np.isin(lab, 1 + np.flatnonzero(sizes >= sizes.max() * .08))
    if fg.mean() < .04:
        return False
    if fg[0].sum() + fg[-1].sum() + fg[:, 0].sum() + fg[:, -1].sum() > 6:
        return False
    mask = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7))
    im.putalpha(Image.fromarray(np.minimum(alpha, np.asarray(mask)).astype(np.uint8)))
    im.save(dest, 'WEBP', quality=80, method=6)
    return True


_SESSION = None


def model_cut(src, dest):
    """Background removal by model, for photos the white-edge cut leaves alone. Keeps the result only when it
    looks right: at least 4% product, and little removed beyond the white that touches the edge."""
    global _SESSION
    from rembg import new_session, remove
    if _SESSION is None:
        _SESSION = new_session('isnet-general-use')
    im = Image.open(src).convert('RGBA')
    a = np.asarray(im).astype(np.int16)
    edge_white = edge_components((a[..., :3].min(-1) >= WHITE) | (a[..., 3] <= 8))
    out = remove(im, session=_SESSION, post_process_mask=True)
    kept = np.asarray(out)[..., 3] > 128
    if kept.mean() < .04 or (~kept & ~edge_white).sum() > .45 * kept.sum():
        return False
    out.save(dest, 'WEBP', quality=80, method=6)
    return True


def job(t):
    rel = 'assets/cards/' + os.path.basename(t)
    try:
        return t, rel if cut(os.path.join(here, t), os.path.join(here, rel)) else None
    except Exception as e:
        print('  FAILED', t, e)
        return t, None


def main():
    os.makedirs(OUT, exist_ok=True)
    skipped = set(json.load(open(FAIL))) if os.path.exists(FAIL) and '--force' not in sys.argv else set()
    cats = {f: json.load(open(f, encoding='utf-8')) for f in sorted(glob.glob(os.path.join(here, 'src', 'catalog', '*.json')))}
    thumbs = {p['t'] for c in cats.values() for p in c['products'] if p.get('t') and not p.get('a')}
    have = {t: 'assets/cards/' + os.path.basename(t) for t in thumbs if os.path.exists(os.path.join(OUT, os.path.basename(t)))}
    todo = sorted(t for t in thumbs if t not in have and t not in skipped)
    with ProcessPoolExecutor() as ex:
        for t, rel in ex.map(job, todo, chunksize=16):
            if rel:
                have[t] = rel
            else:
                skipped.add(t)
    # what the white-edge cut left alone goes to the model (once: what fails there stays in skipped.json)
    tried = set(json.load(open(TRIED))) if os.path.exists(TRIED) and '--force' not in sys.argv else set()
    for k, t in enumerate(sorted(t for t in skipped & thumbs if t not in tried)):
        rel = 'assets/cards/' + os.path.basename(t)
        try:
            if model_cut(os.path.join(here, t), os.path.join(here, rel)):
                have[t] = rel; skipped.discard(t)
        except Exception as e:
            print('  MODEL FAILED', t, e)
        tried.add(t)
        if k % 100 == 99:
            print('  model:', k + 1)
    json.dump(sorted(tried & thumbs), open(TRIED, 'w'), indent=0)
    for f, c in cats.items():
        for p in c['products']:
            p.pop('x', None)
            if p.get('t') in have and not p.get('a'):
                p['x'] = have[p['t']]
        with open(f, 'w', encoding='utf-8') as fh:
            json.dump(c, fh, ensure_ascii=False, separators=(',', ':'))
    used = {os.path.basename(r) for r in have.values()}
    for old in glob.glob(os.path.join(OUT, '*.webp')):
        if os.path.basename(old) not in used:
            os.remove(old)
    json.dump(sorted(skipped & thumbs), open(FAIL, 'w'), indent=0)
    print('%d card cut-outs, %d left on a light panel, %d new' % (len(have), len(skipped & thumbs), len(todo)))


if __name__ == '__main__':
    main()
