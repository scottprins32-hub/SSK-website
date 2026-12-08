"""Fetch the details of every product from the live shop into product/d/<id>.json.

The catalogue (src/catalog/*.json, from fetch_catalog.py) lists the products; this reads each product's own
page in the shop for what the product page on this site shows: every photo, the article number, the
description, the options (sizes, hand) and the sibling colours. build.py then adds the price, the category
and related products from the catalogue.

A product's id is a hash of its shop path, the same one src/ui.js computes, so a link needs no lookup table.

Run: python3 scripts/fetch_products.py              missing products, changed prices, and the 400 oldest
     python3 scripts/fetch_products.py --all        everything again
     python3 scripts/fetch_products.py --missing-sizes  refresh variant details where size options are absent
     python3 scripts/fetch_products.py --limit 20   stop after 20 (for a quick test)
"""
import glob, gzip, html, io, json, os, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://sskeurope.ccvshop.nl'
OUT = os.path.join(here, 'product', 'd')
UA = {'User-Agent': 'Mozilla/5.0 (SSK catalogue sync)', 'Accept-Encoding': 'gzip'}
PHOTO = re.compile(r'ProductPhotos/[A-Za-z0-9]+/(\d+)\.(png|jpe?g|webp|gif)', re.I)


def key_of(url):
    """The shop path of a product, decoded: what a product link on this site carries in ?p=."""
    return urllib.parse.unquote(url.split('://', 1)[-1].split('/', 1)[-1])


def pid(key):
    """cyrb53 of the key in base 36; src/ui.js has the same function (S.pid)."""
    h1, h2 = 0xdeadbeef, 0x41c6ce57
    imul = lambda a, b: (a * b) & 0xffffffff
    for ch in key:
        c = ord(ch)
        for u in ([c] if c < 0x10000 else [0xd800 + ((c - 0x10000) >> 10), 0xdc00 + ((c - 0x10000) & 0x3ff)]):  # UTF-16 units, as JavaScript sees them
            h1 = imul(h1 ^ u, 2654435761)
            h2 = imul(h2 ^ u, 1597334677)
    h1 = imul(h1 ^ (h1 >> 16), 2246822507) ^ imul(h2 ^ (h2 >> 13), 3266489909)
    h2 = imul(h2 ^ (h2 >> 16), 2246822507) ^ imul(h1 ^ (h1 >> 13), 3266489909)
    n = 4294967296 * (h2 & 0x1fffff) + (h1 & 0xffffffff)
    s = ''
    while True:
        n, r = divmod(n, 36)
        s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
        if not n:
            return s


def get(url, tries=3):
    url = urllib.parse.quote(url, safe=':/%+,@=')  # a product path is all path: & ; and # are encoded too (a few paths really contain the text &amp;#039;)
    for k in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60)
            b = r.read()
            if r.headers.get('Content-Encoding') == 'gzip':
                b = gzip.decompress(b)
            return b.decode('utf-8', 'ignore')
        except Exception as e:
            if k == tries - 1:
                print('  FAILED', url, e); return ''
            time.sleep(2 * (k + 1))


CUT = {}


def cut_out(f):
    """1 when the photo has a transparent background (a cut-out), 0 when it sits on its own white background.
    The site lets cut-outs stand free and gives the others a light tile. Only PNG sources can be cut-outs."""
    if not f.lower().endswith('.png'):
        return 0
    if f not in CUT:
        CUT[f] = _cut_out(f)
    return CUT[f]


def _cut_out(f):
    try:
        from PIL import Image
        b = urllib.request.urlopen(urllib.request.Request(BASE + '/Files/2/81000/81585/ProductPhotos/200x200/' + f + '.webp', headers={'User-Agent': UA['User-Agent']}), timeout=40).read()
        im = Image.open(io.BytesIO(b))
        if im.mode not in ('RGBA', 'LA'):
            return 0
        a = im.convert('RGBA').getchannel('A'); w, h = im.size
        edge = [a.getpixel((x, y)) for x in range(0, w, max(1, w // 24)) for y in (0, h - 1)] + [a.getpixel((x, y)) for y in range(0, h, max(1, h // 24)) for x in (0, w - 1)]
        return 1 if sum(1 for v in edge if v < 16) >= len(edge) * .6 else 0
    except Exception:
        return 0


class Clean(HTMLParser):
    """Keep the shop's description as plain structure only: paragraphs, headings, lists, tables, bold and italic.
    Every attribute is dropped, so no script, style, link target or tracking survives; images are left out."""
    KEEP = {'p', 'ul', 'ol', 'li', 'b', 'strong', 'i', 'em', 'br', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'h3', 'h4'}
    MAP = {'h1': 'h3', 'h2': 'h3', 'h5': 'h4', 'h6': 'h4', 'div': 'p'}
    DROP = {'script', 'style', 'iframe', 'object', 'embed', 'svg', 'form', 'noscript', 'template'}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.skip = [], 0

    def handle_starttag(self, tag, attrs):
        if tag in self.DROP:
            self.skip += 1
        tag = self.MAP.get(tag, tag)
        if not self.skip and tag in self.KEEP:
            self.out.append('<%s>' % tag)

    def handle_endtag(self, tag):
        if tag in self.DROP:
            self.skip = max(0, self.skip - 1); return
        tag = self.MAP.get(tag, tag)
        if not self.skip and tag in self.KEEP and tag != 'br':
            self.out.append('</%s>' % tag)

    def handle_data(self, data):
        if not self.skip:
            self.out.append(html.escape(data, quote=False))


def clean(fragment):
    p = Clean(); p.feed(fragment); p.close()
    s = re.sub(r'\s+', ' ', ''.join(p.out))
    for _ in range(4):  # empty and doubled wrappers the shop's editor leaves behind
        s = re.sub(r'<(p|b|strong|i|em|h3|h4|li|ul|ol)>\s*</\1>', '', s)
        s = re.sub(r'<p>\s*<p>', '<p>', s); s = re.sub(r'</p>\s*</p>', '</p>', s)
    s = re.sub(r'<li>\s*<p>(.*?)</p>\s*</li>', r'<li>\1</li>', s)
    return s.strip()[:12000]


def text(t):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t))).strip()


def parse(page, url):
    m = re.search(r'<script type="application/ld\+json">(.*?)</script>', page, re.S)
    try:
        ld = next(x for x in json.loads(m.group(1)) if x.get('@type') == 'Product')
    except Exception:
        return None
    d = {'u': url, 'n': text(ld.get('name', '')), 'b': text((ld.get('brand') or {}).get('name', ''))}
    if ld.get('productID'):
        d['sku'] = text(ld['productID'])[:60]
    if ld.get('color'):
        d['color'] = text(ld['color'])[:40]
    av = str((ld.get('offers') or {}).get('availability', ''))
    d['av'] = 1 if av.endswith('InStock') else 0 if av.endswith('OutOfStock') else -1
    try:
        d['lp'] = float((ld.get('offers') or {}).get('price') or 0)
    except Exception:
        d['lp'] = 0
    imgs = []
    for i, ext in PHOTO.findall(ld.get('image') if isinstance(ld.get('image'), str) else json.dumps(ld.get('image') or '')):
        f = i + '.' + ext.lower()
        if f not in imgs:
            imgs.append(f)
    d['imgs'] = imgs[:10]
    d['ia'] = ''.join(str(cut_out(f)) for f in d['imgs'])   # per photo: 1 = cut-out, 0 = on its own white background
    d['al'] = int(d['ia'][:1] or 0)                           # the main photo
    # description: the accordion block on the product page
    i = page.find('product-detail-content__description')
    if i >= 0:
        blk = page[page.find('>', i) + 1:]
        end = re.search(r'</div>\s*</div>\s*</div>|<div class="page__product__', blk)
        d['desc'] = clean(blk[:end.start() if end else 20000])
    if not d.get('desc') and ld.get('description'):
        d['desc'] = '<p>' + html.escape(text(ld['description'])[:4000], quote=False) + '</p>'
    # CCV has a radio-based product layout and an earlier select-based layout.
    blocks = re.split(r'<div class="(?:product__attribute product__attribute--|attribute__item attribute__item--)[^"]*"[^>]*>', page)[1:]
    opts = []
    for block in blocks:
        block = block[:12000]
        label = re.search(r'<label(?: class="attribute__title")?[^>]*>(.*?)</label>', block, re.S)
        if not label:
            continue
        values = re.findall(r'<label class="button[^"]*" for="radio_\d+_\d+">(.*?)</label>', block, re.S)
        menus = re.findall(r'<select\b[^>]*name="product_attribute\[\d+\]"[^>]*>(.*?)</select>', block, re.S)
        for menu in menus:
            values += re.findall(r'<option value="\d+"[^>]*>(.*?)</option>', menu, re.S)
        values = [v for v in dict.fromkeys(map(text, values)) if v and len(v) < 60]
        if values:
            opts.append([text(label.group(1)).rstrip(' *:'), values[:40]])
    if opts:
        d['opts'] = opts[:6]
    # sibling products (other colours) the shop links from this page
    i = page.find('class="page__product__variation"')
    if i >= 0:
        blk = page[i:i + 20000]
        blk = blk[:blk.find('class="product__attributes"') if 'class="product__attributes"' in blk else len(blk)]
        vs = []
        for href, body in re.findall(r'<a href="(https://sskeurope\.ccvshop\.nl/[^"]+)">\s*<div class="variant__item[^>]*>(.*?)</a>', blk, re.S):
            ph = PHOTO.search(body); nm = re.search(r'alt="([^"]*)"', body)
            vs.append([key_of(html.unescape(href)), text(nm.group(1)) if nm else '', (ph.group(1) + '.' + ph.group(2).lower()) if ph else ''])
        if vs:
            d['vars'] = vs[:16]
    d['ts'] = int(time.time())
    return d if d['n'] else None


def main():
    os.makedirs(OUT, exist_ok=True)
    cat = {}
    for f in sorted(glob.glob(os.path.join(here, 'src', 'catalog', '*.json'))):
        for p in json.load(open(f, encoding='utf-8'))['products']:
            cat.setdefault(p['u'], p)
    ids = {}
    for u in cat:
        i = pid(key_of(u))
        if i in ids and ids[i] != u:
            sys.exit('id collision: %s / %s' % (u, ids[i]))
        ids[i] = u
    have = {}
    for i, u in ids.items():
        f = os.path.join(OUT, i + '.json')
        if os.path.exists(f):
            try:
                have[i] = json.load(open(f, encoding='utf-8'))
            except Exception:
                pass
    if '--missing-sizes' in sys.argv:
        categories = {'kleding', 'clubkleding', 'schoenen', 'helmen', 'slaghandschoenen', 'handschoenen', 'catcher'}
        todo = [i for i in have if have[i].get('cat') in categories and not any(
            re.match(r'^(?:maat|maten|sizes?|japanse maat)\b', label, re.I) for label, _ in have[i].get('opts', []))]
    elif '--all' in sys.argv:
        todo = list(ids)
    else:
        todo = [i for i in ids if i not in have or not have[i].get('ts')]
        if '--missing-only' not in sys.argv:
            todo += [i for i in ids if i in have and abs(have[i].get('lp', 0) - cat[ids[i]]['p']) > .005 and i not in todo]
            old = sorted((i for i in ids if i in have and i not in todo), key=lambda i: have[i].get('ts', 0))
            todo += old[:400]
    if '--limit' in sys.argv:
        todo = todo[:int(sys.argv[sys.argv.index('--limit') + 1])]
    print('%d products in the catalogue, %d on file, fetching %d' % (len(ids), len(have), len(todo)))

    def one(i):
        u = ids[i]
        d = parse(get(u) or '', u)
        if not d:
            return 0
        json.dump(d, open(os.path.join(OUT, i + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        return 1
    done = 0
    with ThreadPoolExecutor(6) as ex:
        for k, ok in enumerate(ex.map(one, todo), 1):
            done += ok
            if k % 100 == 0:
                print('  %d / %d' % (k, len(todo)), flush=True)
    # products fetched before the cut-out check existed
    def flag(i):
        f = os.path.join(OUT, i + '.json')
        try:
            d = json.load(open(f, encoding='utf-8'))
        except Exception:
            return 0
        if 'ia' in d or not d.get('imgs'):
            return 0
        d['ia'] = ''.join(str(cut_out(x)) for x in d['imgs']); d['al'] = int(d['ia'][0])
        json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        return 1
    with ThreadPoolExecutor(8) as ex:
        n = sum(ex.map(flag, [i for i in ids if i not in todo]))
    if n:
        print('checked the photos of %d products for a transparent background' % n)
    # products that left the catalogue
    gone = [f for f in glob.glob(os.path.join(OUT, '*.json')) if os.path.basename(f)[:-5] not in ids]
    for f in gone:
        os.remove(f)
    print('fetched %d of %d; removed %d that left the catalogue' % (done, len(todo), len(gone)))
    # The category pages need to know which products are cut-outs: mark them "a":1 in the catalogue files.
    cut = set()
    for i, u in ids.items():
        try:
            if json.load(open(os.path.join(OUT, i + '.json'), encoding='utf-8')).get('al'):
                cut.add(u)
        except Exception:
            pass
    for f in sorted(glob.glob(os.path.join(here, 'src', 'catalog', '*.json'))):
        c = json.load(open(f, encoding='utf-8'))
        before = json.dumps(c, ensure_ascii=False, separators=(',', ':'))
        for p in c['products']:
            p.pop('a', None)
            if p['u'] in cut:
                p['a'] = 1
        after = json.dumps(c, ensure_ascii=False, separators=(',', ':'))
        if after != before:
            open(f, 'w', encoding='utf-8').write(after)
    print('%d products have a cut-out photo' % len(cut))


if __name__ == '__main__':
    main()
