"""Make a sharp copy of the product photos that are too small in the shop: assets/sharp/<photo id>.webp.

Some photos were put in the shop at 250-650 px. On a product page (620 px wide, twice that on a phone) they
look blocky. This script finds them in one category, enlarges them four times with Real-ESRGAN (a model that
redraws edges and print instead of blurring them) and saves the result at 1200 px at most. The site then uses
that copy wherever the photo shows: scripts/fetch_thumbs.py makes the card photo from it and build.py marks
the photo in the product file ("hq"), which the product page reads.

Run it by hand, not in the weekly workflow: it needs PyTorch and takes about half a minute per photo on a CPU.

    pip install pillow numpy torch spandrel
    curl -L -o RealESRGAN_x4plus.pth https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth
    python scripts/upscale.py ballen --model RealESRGAN_x4plus.pth
    python scripts/fetch_thumbs.py && python build.py

Look at every new photo before committing it: the model can smooth fine texture and, rarely, redraw small
print wrong. A better original in the shop always beats this; once the shop has one, delete the copy here.
"""
import glob, io, json, os, sys, urllib.request

here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(here, 'assets', 'sharp')
PHOTOS = 'https://sskeurope.ccvshop.nl/Files/2/81000/81585/ProductPhotos/'
SMALL, SIZE, QUALITY = 700, 1200, 84   # originals under 700 px are enlarged; the copy is 1200 px at most


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (SSK photos)'}), timeout=60).read()


def sharp_path(f):
    """Where the sharp copy of shop photo f ('123.jpg') lives."""
    return os.path.join(OUT, os.path.splitext(os.path.basename(f))[0] + '.webp')


def enlarge(im, model):
    """The photo four times as large. A transparent background stays transparent."""
    import numpy as np, torch
    from PIL import Image

    def up(rgb):
        x = torch.from_numpy(np.asarray(rgb, dtype=np.float32) / 255).permute(2, 0, 1).unsqueeze(0)
        with torch.no_grad():
            y = model(x).clamp(0, 1)
        return Image.fromarray((y[0].permute(1, 2, 0).numpy() * 255 + .5).astype(np.uint8))
    alpha = im.convert('RGBA').getchannel('A') if im.mode in ('RGBA', 'LA', 'P') else None
    if alpha is None or alpha.getextrema()[0] == 255:
        return up(im.convert('RGB'))
    base = Image.new('RGB', im.size, (255, 255, 255))   # enlarge on white so the edge colours stay clean,
    base.paste(im.convert('RGBA'), mask=alpha)          # then put the (smoothly enlarged) transparency back
    big = up(base).convert('RGBA')
    big.putalpha(alpha.resize(big.size, Image.LANCZOS))
    return big


def save(big, f):
    from PIL import Image
    os.makedirs(OUT, exist_ok=True)
    big = big.copy()
    big.thumbnail((SIZE, SIZE), Image.LANCZOS)
    big.save(sharp_path(f), 'WEBP', quality=QUALITY, method=6)
    return big.size


def main():
    from PIL import Image
    from fetch_products import key_of, pid
    args, model_file = sys.argv[1:], 'RealESRGAN_x4plus.pth'
    if '--model' in args[:-1]:
        k = args.index('--model'); model_file = args[k + 1]; del args[k:k + 2]
    if len(args) != 1 or not os.path.exists(os.path.join(here, 'src', 'catalog', args[0] + '.json')):
        sys.exit('usage: python scripts/upscale.py <category slug> [--model RealESRGAN_x4plus.pth]\ncategories: '
                 + ', '.join(sorted(os.path.basename(f)[:-5] for f in glob.glob(os.path.join(here, 'src', 'catalog', '*.json')))))
    cat = json.load(open(os.path.join(here, 'src', 'catalog', args[0] + '.json'), encoding='utf-8'))
    photos = []
    for p in cat['products']:
        try:
            d = json.load(open(os.path.join(here, 'product', 'd', pid(key_of(p['u'])) + '.json'), encoding='utf-8'))
        except Exception:
            continue
        photos += [(f, p['n']) for f in d.get('imgs', [])[:10] if (f, p['n']) not in photos]
    todo = []
    for f, name in photos:
        if os.path.exists(sharp_path(f)):
            continue
        try:   # this size is never enlarged by the shop, so a small photo comes back at its own size
            w, h = Image.open(io.BytesIO(get(PHOTOS + '1200x1800/' + f + '.webp'))).size
        except Exception as e:
            print('  FAILED', f, e); continue
        if max(w, h) < SMALL:
            todo.append((f, name, w, h))
    print('%s: %d photos, %d already sharp here, %d too small in the shop' % (cat['name'], len(photos), sum(os.path.exists(sharp_path(f)) for f, _ in photos), len(todo)))
    if not todo:
        return
    if not os.path.exists(model_file):
        sys.exit('model file not found: %s (see the top of this script)' % model_file)
    import torch
    from spandrel import ModelLoader
    model = ModelLoader().load_from_file(model_file).eval()
    torch.set_num_threads(os.cpu_count() or 4)
    for f, name, w, h in todo:
        try:
            im = Image.open(io.BytesIO(get(PHOTOS + 'Source/' + f)))
            print('  %-16s %4d x %-4d -> %d x %d  %s' % ((f, w, h) + save(enlarge(im, model), f) + (name,)), flush=True)
        except Exception as e:
            print('  FAILED', f, e)


if __name__ == '__main__':
    main()
