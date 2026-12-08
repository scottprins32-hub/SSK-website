"""Put the showroom block ("Kijk rond in onze winkel", with the 360° walk) into the homepage of the Base44 copy,
and take the middle row of subcategory buttons off its category pages (the hero and the filter panel keep them).

The Base44 copy has its own homepage (its own menu, configurators and webshop links), so this script does not
replace that page: it adds the block to it, from the same sources as the GitHub site (src/home.css, src/home.js,
src/v2-homepage.html, src/data.js) and the counts of the last build (index.html, so run  python3 build.py  first).

Usage: download the app's current public/index.html, public/ssk-site-manifest.json and the page files it names into W
(base44 sandbox read), run  python3 scripts/base44_store.py W OUT,  write OUT's files back into public/
(base44 sandbox write), save a checkpoint and publish from Base44. Pages that already have the change are left alone.
"""
import hashlib, json, os, re, sys
W, OUT = sys.argv[1], sys.argv[2]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(os.path.join(REPO, p), encoding='utf-8').read()

css = rd('src/home.css')
CSS = css[css.index('/* ---------- showroom: the store, its stock and the 360° walk ---------- */'):].strip()
page = rd('src/v2-homepage.html')
SECTION = page[page.index('  <!-- SHOWROOM:'):page.index('  <section class="czw" id="customizer"')]
js = rd('src/home.js')
JS = js[js.index('  /* ---------- showroom:'):js.index('  /* ---------- customiser: compact czStep viewer ---------- */')]
TOUR = re.search(r"const STORE_TOUR = ('[^']*');", rd('src/data.js')).group(1)
built = rd('index.html')
STOCK = re.search(r'window\.SSK_STOCK=(\{.*?\});', built).group(1)
STAT = re.search(r'<div><b data-n="\d+">[\d.]+</b><span>Artikelen in winkel en webshop</span></div>', built).group(0)

man = json.load(open(os.path.join(W, 'ssk-site-manifest.json'), encoding='utf-8'))
old_routes = dict(man['routes'])
os.makedirs(os.path.join(OUT, 'pages'), exist_ok=True)


def sub(old, new, count=1):
    global h
    assert h.count(old) == count, (old, h.count(old))
    h = h.replace(old, new)


def rsub(pattern, new):
    global h
    h, n = re.subn(pattern, lambda m: new, h)
    assert n == 1, (pattern, n)



def save(route, d):
    b = json.dumps({'path': d['path'], 'html': h}, separators=(',', ':'), ensure_ascii=False).encode()
    name = '/pages/%s.%s.json' % (route.strip('/') or 'home', hashlib.sha256(b).hexdigest()[:16])
    print(route, man['routes'][route], '->', name)
    man['routes'][route] = name
    open(os.path.join(OUT, name.lstrip('/')), 'wb').write(b)


load = lambda route: json.load(open(os.path.join(W, man['routes'][route].lstrip('/')), encoding='utf-8'))

# ---- homepage: the showroom block ----
d = load('/'); h = d['html']
if 'id="winkel"' in h:
    print('/ has the showroom block already')
else:
    sub('</head>', '<style id="ssk-store">\n' + CSS + '\n</style>\n</head>')
    sub('  <section class="czw" id="customizer"', SECTION + '  <section class="czw" id="customizer"')
    sub('  /* ---------- customiser: compact czStep viewer ---------- */', JS + '  /* ---------- customiser: compact czStep viewer ---------- */')
    sub('window.SSK_FEATURED=', 'window.SSK_STOCK=' + STOCK + ';\nwindow.SSK_FEATURED=')
    sub('CUSTOMIZER_URL, CUSTOMIZER_IMG,', 'CUSTOMIZER_URL, CUSTOMIZER_IMG, STORE_TOUR: ' + TOUR + ',')
    sub('window.UI = { esc,', 'window.UI = { openNow, esc,')
    rsub(r'<div><b data-n="\d+">\d+</b><span>Handschoenen in de webshop</span></div>', STAT)
    # counters in the stats bar with a thousands dot (3.898)
    sub('    const run = el => {', "    const nl = n => n.toLocaleString('nl-NL');  // 3.898, not 3898\n    const run = el => {")
    sub('if (RM) { el.textContent = to; return; }', 'if (RM) { el.textContent = nl(to); return; }')
    sub('el.textContent = Math.round(to * (1 - Math.pow(2, -10 * f)) / (1 - Math.pow(2, -10)));',
        'el.textContent = nl(Math.round(to * (1 - Math.pow(2, -10 * f)) / (1 - Math.pow(2, -10))));')
    save('/', d)

# ---- category pages: no middle row of subcategory buttons; size and series look like the other filter groups ----
src_css = rd('src/cat.css')
FACET_CSS = '\n'.join(l for l in src_css.split('\n') if l.startswith('.product-facet'))
FACET_DARK = '\n'.join(l for l in src_css.split('\n') if l.startswith(('html[data-theme=donker] .product-facet select{', 'html[data-theme=donker] .product-facet{')))
OLD_FACET = """.product-facet{display:grid;gap:7px;margin:0 0 16px}
.product-facet span{font:700 15px/1 var(--display);text-transform:uppercase;letter-spacing:.07em;color:var(--navy-900)}
.product-facet select{width:100%;padding:10px;border:1px solid var(--g300);background:var(--g50);color:var(--navy-900);font:inherit}"""
DARK_AFTER = 'html[data-theme=donker] .product-facet select,html[data-theme=donker] .club-picks a{color:#fff;background:#151515;border-color:#404040}'
for route in man['routes']:
    if route in ('/', '/product/', '/configurators/'):
        continue
    d = load(route); h = d['html']
    if 'id="tb-subs" hidden' in h:
        print(route, 'has no middle row already'); continue
    # The row stays in the page, hidden for good, so the page's own script keeps working unchanged.
    sub('<div class="tb-subs" id="tb-subs" role="group"', '<div class="tb-subs" id="tb-subs" hidden role="group"')
    sub('.tb-right{display:flex;align-items:center;gap:12px;flex:none}', '.tb-right{display:flex;align-items:center;gap:12px;flex:1;min-width:0}\n.tb-count{margin-right:auto}')
    sub('  .tb-subs{display:none}\n  .tb-right{margin-left:auto}\n', '  .tb-count{margin-left:4px}\n')
    sub(OLD_FACET, FACET_CSS)
    sub(DARK_AFTER, DARK_AFTER + '\n' + FACET_DARK)
    save(route, d)

# The shell (index.html) carries two copies of the routes (early loader, page loader); point them at the new files.
shell = open(os.path.join(W, 'index.html'), encoding='utf-8').read()
for route, rel in old_routes.items():
    if man['routes'][route] != rel:
        assert shell.count('"%s"' % rel) == 2, (route, shell.count('"%s"' % rel))  # the early loader and the page loader
        shell = shell.replace('"%s"' % rel, '"%s"' % man['routes'][route])
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(shell)
with open(os.path.join(OUT, 'ssk-site-manifest.json'), 'w', encoding='utf-8') as f:
    f.write(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
