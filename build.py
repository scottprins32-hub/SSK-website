"""Build the standalone pages from src/.

src/v2-homepage.html (+ home.css, home.js)          -> index.html (the chosen version 2, served by GitHub Pages)
src/category.html (+ cat.css, cat.js, catalog/*.json) -> <slug>/index.html, one page per category
src/customizer.html (+ cz.css, cz.js)                -> customizer/index.html (what the Glove Customizer offers, and the way in)
src/0*.html                                         -> concepts/ (the five earlier versions)
"""
import base64, glob, html as H, json, os, re, sys, unicodedata
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
rd = lambda f: open(os.path.join(src, f), encoding='utf-8').read()
sys.path.insert(0, os.path.join(here, 'scripts'))
from fetch_thumbs import hero_pick  # which three products a category shows in its hero
try:  # smaller pages when the minifiers are installed (pip install rjsmin rcssmin); the site builds the same without
    import rcssmin, rjsmin
    mincss, minjs = rcssmin.cssmin, rjsmin.jsmin
except ImportError:
    mincss = minjs = lambda t: t
_rd = rd
rd = lambda f: mincss(_rd(f)) if f.endswith('.css') else minjs(_rd(f)) if f.endswith('.js') else _rd(f)
css, js, head = rd('base.css'), rd('data.js') + ';\n' + rd('ui.js'), rd('head.html')
home_css, home_js = rd('home.css'), rd('home.js')
cat_css, cat_js, cat_tpl = rd('cat.css'), rd('cat.js'), rd('category.html')
theme_css = rd('theme.css')  # light and dark themes, last so they win over every page style
catimg = {}  # slug -> the first locally stored product photo of that category, for the round category photos
for f in sorted(glob.glob(os.path.join(src, 'catalog', '*.json'))):
    c = json.load(open(f, encoding='utf-8'))
    catimg[c['slug']] = next((p['t'] for p in c['products'] if p.get('t')), '')
js = 'window.SSK_CATIMG=' + json.dumps(catimg, separators=(',', ':')) + ';\n' + js
perf_css, motion_js = rd('perf.css'), rd('motion.js')  # the Performance mix: homepage and category pages only


def page(text, assets, extra=None, perf=False):
    title, body = text.split('\n', 1)
    body = body.replace('/*DATA*/', js.replace('/*ASSETS*/', assets)).replace('/*HOME_CSS*/', home_css).replace('/*HOME_JS*/', home_js)
    for k, v in (extra or {}).items():
        body = body.replace(k, v)
    body = body.replace('/*MOTION_JS*/', motion_js)
    # What a page marks <!--EARLY--> ... <!--/EARLY--> (its first photos, the product file) goes to the top of <head>, before the
    # fonts: requests leave in that order, so the photo and the data are not kept waiting behind seven font files.
    early = ''
    if '<!--EARLY-->' in body:
        a, b = body.index('<!--EARLY-->'), body.index('<!--/EARLY-->')
        early, body = body[a + 12:b].strip() + '\n', body[:a] + body[b + 13:].lstrip('\n')
    out = head.replace('{{EARLY}}', early).replace('{{TITLE}}', H.escape(title.strip(), quote=False)).replace('{{HEADFONT}}', 'archivo-wide-900' if perf else 'barlow-condensed-800').replace('{{ASSETS}}', assets).replace('/*CSS*/', css) + body
    # Theme styles go last in <head>, after the page's own styles, so they win and apply before the first paint.
    return out.replace('</head>', '<style>\n' + (perf_css + '\n' if perf else '') + theme_css + '\n</style>\n</head>', 1)


def preloads(cat):
    """Preload the hero photos and the first row of products, so the browser fetches them while it reads
    the page instead of after the script has drawn it."""
    ps = cat['products']
    hero, free = hero_pick(cat)
    made = [p for p in ps if p.get('c')]
    if not free and len(made) == 3:  # free-standing copies from scripts/hero_cutouts.py
        hero = [dict(p, t=p['c']) for p in made]
    urls, wide = [], set()  # wide: only needed where four products fit in a row, so a phone skips them
    first = [dict(p, t=p['x']) if p.get('x') else p for p in ps[:4]]  # the cards show the free-standing photo
    for k, p in enumerate(hero[:1] + first[:2] + hero[1:] + first[2:4]):
        u = '../' + p['t'] if p.get('t') else p.get('i')
        if u and u not in urls:
            urls.append(u)
            if k >= 5:
                wide.add(u)
    return '\n'.join('<link rel="preload" as="image" href="%s"%s%s>' % (H.escape(u), ' fetchpriority="high"', ' media="(min-width:700px)"' if u in wide else '') for i, u in enumerate(urls))


def write(dest, text):
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, 'w', encoding='utf-8').write(text)
    print('built', os.path.relpath(dest, here))


count = lambda slug: json.load(open(os.path.join(src, 'catalog', slug + '.json'), encoding='utf-8'))
# Positions on the field -> (category page, subcategory, word in the product name). The same filters work on the category page.
POS = {'pitcher': ('handschoenen', 'Veld Handschoenen', 'pitcher'), 'catcher': ('handschoenen', 'Catcher Handschoenen', ''),
       'first': ('handschoenen', 'Eerste Honk Handschoenen', ''), 'infield': ('handschoenen', 'Veld Handschoenen', 'infield'),
       'outfield': ('handschoenen', 'Veld Handschoenen', 'outfield'), 'batter': ('knuppels', '', '')}
slugify = lambda t: re.sub(r'[^a-z0-9]+', '-', ''.join(c for c in unicodedata.normalize('NFD', t.lower()) if not unicodedata.combining(c))).strip('-')


def positions():
    """For every position: how many products match, a photo of one of them, and the link to the filtered category page.
    A cut-out photo is preferred ("a": 1): it stands free on the dark card instead of in a white box."""
    out, used = {}, set()
    for key, (cat, sub, word) in POS.items():
        c = count(cat)
        ps = c['products']
        if sub:
            i = [s['name'] for s in c['subs']].index(sub)
            ps = [p for p in ps if i in (p.get('s') or [])]
        if word:
            ps = [p for p in ps if word in p['n'].lower()]
        img = lambda p: p.get('t') or p.get('i') or ''
        free = [p for p in ps if img(p) and img(p) not in used]
        pick = next((p for p in free if p.get('a') and p.get('t')), None) or next((p for p in free if p.get('a')), None) or next((p for p in free if p.get('t')), None)
        t = img(pick) if pick else ''
        used.add(t)
        q = '&'.join(x for x in ['sub=' + slugify(sub) if sub else '', 'q=' + word if word else ''] if x)
        out[key] = {'n': len(ps), 't': t, 'a': 1 if pick and pick.get('a') else 0, 'u': cat + '/' + ('?' + q if q else '')}
    return out


def deals():
    """The outlet band: the highest discount in the outlet and four products with the biggest discounts, spread over its subcategories."""
    c = count('outlet')
    off = lambda p: round((1 - p['p'] / p['w']) * 100)
    ps = sorted([p for p in c['products'] if p.get('w') and p.get('t')], key=lambda p: -off(p))
    pick, subs, fams = [], set(), set()
    for spread in (True, False):
        for p in ps:
            fam, sub = ' '.join(p['n'].split()[:3]), (p.get('s') or [None])[0]
            if p in pick or fam in fams or (spread and sub in subs) or len(pick) == 4:
                continue
            pick.append(p); fams.add(fam); subs.add(sub)
    return {'max': max(off(p) for p in c['products'] if p.get('w')), 'n': c['count'],
            'items': [{'n': p['n'], 'u': p['u'], 'p': p['p'], 'w': p['w'], 'b': p.get('b', ''), 't': p.get('x') or p['t'], 'a': 1 if p.get('x') else p.get('a', 0), 'off': off(p)} for p in pick]}


def homepage_products():
    outlet = {p['u'] for p in count('outlet')['products']}
    excluded = {p['u'] for slug in ('outlet', 'new-arrivals') for p in count(slug)['products']}
    groups = {
        'kleding': ('shirt', ('Ace Pinstripe Jersey White/Navy', 'BP10B -', 'JA-COM -', 'Short Sleeve Warm-Up Jacket Black')),
        'clubkleding': ('shirt', ('ABF Jersey', 'Adegeest Windbreaker', 'Alcmaria Victrix Jersey', 'All In Jersey')),
        'knuppels': ('bat', ('The Goods 26 BBCOR', 'Ghost OG 2027 -8', 'MF150 Professional Edge')),
        'ballen': ('ball', ('GDN100', 'GDN200', 'A9117', 'Spinner Training Ball')),
        'slaghandschoenen': ('bglove', ()),
        'helmen': ('helmet', ()),
    }

    def card(p, icon):
        return dict(url=p['u'], name=p['n'], brand=p.get('b', ''), price=p['p'], was=p.get('w', 0),
                    photo=p.get('x') or p.get('t', ''), remote=p.get('i', ''), cut=1 if p.get('x') else p.get('a', 0), icon=icon)

    out = {}
    for slug, (icon, picks) in groups.items():
        pool = [p for p in count(slug)['products'] if p['u'] not in excluded and p.get('t')]
        chosen = []
        for term in picks:
            match = next((p for p in pool if term.lower() in p['n'].lower() and p not in chosen), None)
            if match:
                chosen.append(match)
        chosen.extend(p for p in pool if p not in chosen)
        out[slug] = [card(p, icon) for p in chosen[:4]]
    arrivals = count('new-arrivals')['products']
    arrival_categories = [('kleding', 'shirt'), ('knuppels', 'bat'), ('handschoenen', 'glove'),
                          ('tassen', 'bag'), ('ballen', 'ball'), ('schoenen', 'shoe'),
                          ('helmen', 'helmet'), ('slaghandschoenen', 'bglove')]
    by_category = [(icon, {p['u'] for p in count(slug)['products']}) for slug, icon in arrival_categories]
    used, cards = set(), []
    for icon, urls in by_category:
        p = next((p for p in arrivals if p['u'] in urls and p['u'] not in outlet and p['u'] not in used and p.get('t')), None)
        if p:
            cards.append(card(p, icon))
            used.add(p['u'])
    out['nieuw'] = cards
    return out


def stock():
    """The showroom block: how many articles each category has, and all distinct articles together (sale pages left out)."""
    promo = ('outlet', 'new-arrivals', 'zomer-korting')
    cats = [json.load(open(f, encoding='utf-8')) for f in sorted(glob.glob(os.path.join(src, 'catalog', '*.json')))]
    every = {p['u'] for c in cats if c['slug'] not in promo for p in c['products']}
    shown = ('kleding', 'clubkleding', 'handschoenen', 'knuppels', 'schoenen', 'catcher', 'tassen', 'helmen')
    by = {c['slug']: len(c['products']) for c in cats}
    return {'all': len(every), 'cats': [[s, by[s]] for s in shown if by.get(s)]}


js = js.replace('Tot 50% korting', 'Tot %d%% korting' % deals()['max'])  # menu, mega menu and search use the real highest outlet discount
hero_ids = re.findall(r"'(\d{8,12})', '#", _rd('home.js'))  # the hero products, in order (see HERO in src/home.js)
hero_pre = '<link rel="preload" as="image" href="assets/hero/%s.webp" fetchpriority="high">\n' % hero_ids[0]
# The small photos of the hero picker go into the page as data, so the first screen needs six requests fewer.
hero_th = {i: 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(here, 'assets', 'hero', i + '-s.webp'), 'rb').read()).decode() for i in hero_ids}
home = rd('v2-homepage.html').replace('<meta name="theme-color"', '<!--EARLY-->' + hero_pre + '<!--/EARLY-->\n<meta name="theme-color"', 1).replace('/*HOME_JS*/', 'window.SSK_HEROTH=' + json.dumps(hero_th, separators=(',', ':')) + ';\nwindow.SSK_POS=' + json.dumps(positions(), separators=(',', ':')) + ';\nwindow.SSK_DEALS=' + json.dumps(deals(), ensure_ascii=False, separators=(',', ':')) + ';\nwindow.SSK_STOCK=' + json.dumps(stock(), separators=(',', ':')) + ';\nwindow.SSK_FEATURED=' + json.dumps(homepage_products(), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n/*HOME_JS*/', 1).replace('{{N_ALL_NL}}', format(stock()['all'], ',').replace(',', '.')).replace('{{N_ALL}}', str(stock()['all'])).replace('{{N_BATS}}', str(count('knuppels')['count'])).replace('{{N_CLUBS}}', str(len(count('clubkleding')['subs'])))
write(os.path.join(here, 'index.html'), page(home, '', perf=True))

def add_product_sizes(cat):
    from fetch_products import key_of, pid
    for p in cat['products']:
        detail = os.path.join(here, 'product', 'd', pid(key_of(p['u'])) + '.json')
        if os.path.isfile(detail):
            with open(detail, encoding='utf-8') as file:
                sizes = next((values for label, values in json.load(file).get('opts', [])
                              if re.match(r'^(?:maat|maten|sizes?|japanse maat)\b', label, re.I)), [])
            if sizes:
                p['sizes'] = sizes


for f in sorted(glob.glob(os.path.join(src, 'catalog', '*.json'))):
    cat = json.load(open(f, encoding='utf-8'))
    add_product_sizes(cat)
    data = json.dumps(cat, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    text = cat_tpl.replace('{{CAT_NAME}}', H.escape(cat['name'])).replace('{{CAT_COUNT}}', str(cat['count'])).replace('{{PRELOAD}}', preloads(cat))
    write(os.path.join(here, cat['slug'], 'index.html'),
          page(text, '../', {'/*CAT_CSS*/': cat_css, '/*CAT_JS*/': cat_js, '/*CAT_JSON*/': data}, perf=True))

for f in sorted(glob.glob(os.path.join(src, '0*.html'))):
    write(os.path.join(here, 'concepts', os.path.basename(f)), page(open(f, encoding='utf-8').read(), '../'))


# Product pages: one page (product/index.html) that shows the product named in ?p=, from its file in product/d/.
# scripts/fetch_products.py writes those files from the shop; here the catalogue adds what it knows better or fresher:
# the price, the category and subcategory, the small local photo, which photos have a sharp copy, and eight related products.
def products():
    from fetch_products import key_of, pid
    promo = {'outlet', 'new-arrivals', 'zomer-korting', 'hoofdklasse-holland-series-2026'}  # a product's home is its real category
    cats = sorted((json.load(open(f, encoding='utf-8')) for f in sorted(glob.glob(os.path.join(src, 'catalog', '*.json')))), key=lambda c: c['slug'] in promo)
    home, thumb, cut = {}, {}, set()
    for c in cats:
        for k, p in enumerate(c['products']):
            home.setdefault(p['u'], (c, p, k))
            if p.get('t'):
                thumb.setdefault(p['u'], p['t'])
            if p.get('a'):
                cut.add(key_of(p['u']))
    photo = lambda p: re.sub(r'^.*/|\.webp$', '', p['i']) if p.get('i') else ''
    out = os.path.join(here, 'product', 'd')
    os.makedirs(out, exist_ok=True)
    made = changed = 0
    for u, (c, p, k) in home.items():
        f = os.path.join(out, pid(key_of(u)) + '.json')
        try:
            old = open(f, encoding='utf-8').read(); d = json.loads(old)
        except Exception:  # not fetched (yet): the page still shows what the catalogue knows
            old, d = '', {'u': u, 'n': p['n'], 'b': p.get('b', ''), 'av': -1, 'imgs': [photo(p)] if p.get('i') else [], 'min': 1}
            made += 1
        si = p['s'][0] if p.get('s') and c.get('subs') and p['s'][0] < len(c['subs']) else None
        sub = c['subs'][si]['name'] if si is not None else ''
        rank = lambda q: (0 if si is not None and si in (q[1].get('s') or []) else 1, 0 if q[1].get('b') == p.get('b') else 1, abs(q[0] - k))
        rel = [q for _, q in sorted(((j, q) for j, q in enumerate(c['products']) if q['u'] != u), key=rank)[:8]]
        d.update(p=p['p'], w=p.get('w', 0), cat=c['slug'], sub=sub, subslug=slugify(sub) if sub else '', t=thumb.get(u, ''),
                 rel=[[key_of(q['u']), q['n'], q.get('b', ''), q['p'], q.get('w', 0), thumb.get(q['u'], ''), photo(q), q.get('a', 0)] for q in rel])
        hq = ''.join('1' if os.path.exists(os.path.join(here, 'assets', 'sharp', os.path.splitext(x)[0] + '.webp')) else '0' for x in d.get('imgs', []))
        d.pop('hq', None)
        if '1' in hq:  # photos that are too small in the shop and have a sharp copy here (scripts/upscale.py)
            d['hq'] = hq
        if d.get('vars'):  # the other colours: which of their photos are cut-outs
            d['vars'] = [v[:3] + [1 if v[0] in cut else 0] for v in d['vars']]
        new = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
        if new != old:
            open(f, 'w', encoding='utf-8').write(new); changed += 1
    print('product files: %d products, %d updated, %d from the catalogue only' % (len(home), changed, made))


products()
write(os.path.join(here, 'product', 'index.html'), page(rd('product.html'), '../', {'/*PROD_CSS*/': rd('product.css'), '/*PROD_JS*/': rd('product.js')}, perf=True))

# The Glove Customizer page (customizer/): what the customiser offers, per position and per step, and the way in.
# Its facts and pictures come from the customiser itself; see the note at the top of src/cz.js.
glove = json.load(open(os.path.join(src, 'glove-catalog.json'), encoding='utf-8'))  # the customiser's own catalogue (scripts/fetch_glove_catalog.py)
cz_js = _rd('cz.js')
assert cz_js.count('/*GLOVE_CATALOG*/') == 1
cz_js = minjs(cz_js.replace('/*GLOVE_CATALOG*/', json.dumps(glove, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')))
write(os.path.join(here, 'customizer', 'index.html'),
      page(rd('customizer.html'), '../', {'/*CAT_CSS*/': cat_css, '/*CZ_CSS*/': rd('cz.css'), '/*CZ_JS*/': cz_js}, perf=True))

# 404.html: what GitHub Pages shows for an address that does not exist, at any depth. Its links and files therefore
# start at the site's own address instead of "../". On another address (a custom domain), change SITE_ROOT to "/".
SITE_ROOT = '/SSK-website/'
write(os.path.join(here, '404.html'), page(rd('404.html'), SITE_ROOT, {'/*CAT_CSS*/': cat_css}, perf=True))

# Logo reveal options for SSK Europe to choose from (not linked from the site): logo/index.html.
# The parts come straight from the official file, so the shapes and colours can never drift from it.
def logo_parts():
    svg = open(os.path.join(here, 'assets', 'brand', 'ssk-full-dark.svg'), encoding='utf-8').read()
    W, H = 1199.828, 256.8202
    parts = []
    for fill, d in re.findall(r'<path fill="(#[0-9a-f]{6})" fill-rule="evenodd" d="([^"]+)"', svg):
        n = [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', d)]
        xs, ys = n[0::2], n[1::2]
        pad = 1.2  # percent of the box, so antialiased edges are never cut
        box = {'l': round((min(xs) + 1) / W * 100 - pad, 2), 'r': round((max(xs) + 1) / W * 100 + pad, 2),
               't': round((255.82 - max(ys)) / H * 100 - pad * 4, 2), 'b': round((255.82 - min(ys)) / H * 100 + pad * 4, 2)}
        parts.append({'c': 'm' if fill == '#2b2a28' else 't', 'd': d, 'box': box})
    return sorted(parts, key=lambda p: (p['c'] != 'm', p['box']['l']))  # mark first, then the letters left to right


write(os.path.join(here, 'logo', 'index.html'), rd('logo-reveals.html').replace('/*PARTS*/', json.dumps(logo_parts(), separators=(',', ':'))))
