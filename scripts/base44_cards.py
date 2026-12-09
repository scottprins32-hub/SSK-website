"""Dark product cards with free-standing photos on the Base44 copy (see scripts/card_cutouts.py).

The Base44 copy has its own catalogue snapshot and its own pages, so this script patches them: every product the
GitHub catalogue has a card cut-out for ("x") gets that cut-out, copied into the app (public/assets/cards/), and
the card CSS of the dark theme applies in every theme. Category grids, the homepage rails and tiles (SSK_FEATURED)
and the deals (SSK_DEALS) use it.

Usage: W holds the app's current public/index.html, ssk-site-manifest.json and page files;
python3 scripts/base44_cards.py W OUT  writes changed pages, manifest and shell to OUT and the photos to
OUT/assets/cards/. Write them into public/, save a checkpoint and publish. Pages already done are left alone.
"""
import glob, hashlib, json, os, re, shutil, sys
W, OUT = sys.argv[1], sys.argv[2]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
X = {}
for f in glob.glob(os.path.join(REPO, 'src', 'catalog', '*.json')):
    for p in json.load(open(f, encoding='utf-8'))['products']:
        if p.get('x'):
            X[p['u']] = p['x']
theme = open(os.path.join(REPO, 'src', 'theme.css'), encoding='utf-8').read()
CSS = '\n'.join(l for l in theme.split('\n') if l.startswith('html .pc'))
man = json.load(open(os.path.join(W, 'ssk-site-manifest.json'), encoding='utf-8'))
old_routes = dict(man['routes'])
os.makedirs(os.path.join(OUT, 'pages'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'assets', 'cards'), exist_ok=True)
used = set()


def data(h, marker):
    """(start, end, value) of the JSON literal that follows marker."""
    i = h.index(marker) + len(marker)
    v, n = json.JSONDecoder().raw_decode(h[i:])
    return i, i + n, v


def dump(v):
    return json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


for route, rel in old_routes.items():
    d = json.load(open(os.path.join(W, rel.lstrip('/')), encoding='utf-8')); h = d['html']
    if 'id="ssk-cards"' in h or 'html[data-theme=donker] .pc{' not in h:
        continue
    # the dark card in every theme: the page's own dark card rules, and GitHub's, without the theme condition
    own = '\n'.join('html ' + l[len('html[data-theme=donker] '):] for l in h.split('\n')
                    if l.startswith('html[data-theme=donker] .pc') or l.startswith('html[data-theme=donker] .shop-link-cue'))
    h = h.replace('</head>', '<style id="ssk-cards">\n' + own + '\n' + CSS + '\n</style>\n</head>', 1)
    n = 0
    if 'window.CAT = ' in h:
        a, b, cat = data(h, 'window.CAT = ')
        for p in cat['products']:
            if p['u'] in X and not p.get('a'):
                p['x'] = X[p['u']]; used.add(p['x']); n += 1
        h = h[:a] + dump(cat) + h[b:]
        old = 'return `<a class="card pc pk${p.a ? \' cut\' : \'\'}"'
        assert h.count(old) == 1, route
        h = h.replace(old, 'return `<a class="card pc pk${p.a || p.x ? \' cut\' : \'\'}"')
        old = '${i < EAGER ? `src="${src(p)}" fetchpriority="high"` : `data-src="${src(p)}"`}'
        assert h.count(old) == 1, route
        h = h.replace(old, '${i < EAGER ? `src="${p.x ? \'../\' + p.x : src(p)}" fetchpriority="high"` : `data-src="${p.x ? \'../\' + p.x : src(p)}"`}')
    if 'window.SSK_FEATURED=' in h:
        a, b, feat = data(h, 'window.SSK_FEATURED=')
        for lst in feat.values():
            for p in lst:
                if p.get('url') in X and not p.get('cut'):
                    p['photo'] = '/' + X[p['url']]; p['cut'] = 1; used.add(X[p['url']]); n += 1
        h = h[:a] + dump(feat) + h[b:]
    if 'window.SSK_DEALS=' in h:
        a, b, deals = data(h, 'window.SSK_DEALS=')
        for p in deals.get('items', []):
            if p['u'] in X and not p.get('a'):
                p['t'] = X[p['u']]; p['a'] = 1; used.add(X[p['u']]); n += 1
        h = h[:a] + dump(deals) + h[b:]
    b = json.dumps({'path': d['path'], 'html': h}, separators=(',', ':'), ensure_ascii=False).encode()
    name = '/pages/%s.%s.json' % (route.strip('/') or 'home', hashlib.sha256(b).hexdigest()[:16])
    print(route, n, 'cut-outs', rel, '->', name)
    man['routes'][route] = name
    open(os.path.join(OUT, name.lstrip('/')), 'wb').write(b)

for rel in used:
    shutil.copy(os.path.join(REPO, rel), os.path.join(OUT, rel))
print(len(used), 'photos')
shell = open(os.path.join(W, 'index.html'), encoding='utf-8').read()
for route, rel in old_routes.items():
    if man['routes'][route] != rel:
        assert shell.count('"%s"' % rel) == 2, (route, shell.count('"%s"' % rel))
        shell = shell.replace('"%s"' % rel, '"%s"' % man['routes'][route])
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(shell)
with open(os.path.join(OUT, 'ssk-site-manifest.json'), 'w', encoding='utf-8') as f:
    f.write(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
