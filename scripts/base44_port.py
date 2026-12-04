"""Port the product page and the icon set to the copy of this site that runs on Base44 ("SSK Europe website").

Usage: download the app's current public/index.html, public/ssk-site-manifest.json and public/pages/*.json into a
folder W (base44 sandbox read), run  python3 build.py  here, then  python3 scripts/base44_port.py W OUT  and write
OUT back into the app's public/ folder (base44 sandbox write), save a checkpoint and publish from Base44.

Reads the app's current page snapshots (W), writes patched snapshots, manifest and shell to OUT.
- every page: the new icon set, and product links that open the product page on this site;
- a new /product/ page: the product template from the GitHub site, on top of this app's own shared code
  (its links, menu and footer), reading the product files from the GitHub site.
"""
import hashlib, json, os, re, shutil, sys
W, OUT = sys.argv[1], sys.argv[2]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDATA = 'https://scottprins32-hub.github.io/SSK-website/'
rd = lambda p: open(p, encoding='utf-8').read()

# ---- pieces from the GitHub site ----
data_js = rd(REPO + '/src/data.js')
a = data_js.index('  // Category and service icons'); b = data_js.index('  }\n', data_js.index('  function icon(name, cls) {')) + 4
ICONS = data_js[a:b]
ui_js = rd(REPO + '/src/ui.js')
open_now = ui_js[ui_js.index('  function openNow() {'):ui_js.index('  function showroom() {')]
seen_js = ui_js[ui_js.index('  // Recently viewed:'):ui_js.index('  // Round category photos in one row')]
perf_css = rd(REPO + '/src/perf.css')
seen_css = perf_css[perf_css.index('/* ---------- recently viewed ---------- */'):]
prod_css = rd(REPO + '/src/product.css')
built = rd(REPO + '/product/index.html')
bscripts = re.findall(r'<script(?![^>]*speculationrules)[^>]*>(.*?)</script>', built, re.S)
assert len(bscripts) == 5, len(bscripts)          # theme, product loader, data+ui, product.js, motion
P_LOADER, P_JS = bscripts[1], bscripts[3]
assert 'window.PDATA' in P_LOADER and 'window.PDATA.then' in P_JS
P_BODY = re.search(r'<body class="home prodpage">(.*?)<script>', built, re.S).group(1)

LINK_SHIM = r'''
;(function () {
  // Product links open the product page on this site. A product's key is its path in the shop, decoded.
  const S = window.SSK, shops = ['https://sskeurope.ccvshop.nl'];
  try { shops.push(new URL(S.BASE).origin); } catch (e) {}
  const dec = t => t.replace(/(%[0-9A-Fa-f]{2})+/g, m => { try { return decodeURIComponent(m); } catch (e) { return m; } });
  S.pkey = u => { try { return dec(new URL(u, S.BASE).pathname.slice(1)); } catch (e) { return ''; } };
  S.plink = u => {
    try {
      const x = new URL(u, location.href);
      if (shops.indexOf(x.origin) < 0 || x.search) return u;
      const k = dec(x.pathname.slice(1));
      return k && !/^(Webwinkel-(Category|Page)|website\/)/.test(k) ? S.ROOT + 'product/?p=' + encodeURIComponent(k).replace(/%2F/g, '/') : u;
    } catch (e) { return u; }
  };
})();
'''
UI_SHIM = ''';(function () {
  // Helpers the product page uses that this app's shared code does not export.
  const S = window.SSK, U = window.UI, ui = U.ui;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
%s
%s
  Object.assign(U, { esc, openNow, seen, seenPush });
})();
''' % (open_now, seen_js)


def patch(h, route):
    def sub(pat, rep, n=None, flags=0):
        nonlocal h
        h, k = re.subn(pat, lambda m: rep, h, flags=flags)
        if n is not None and k != n:
            raise SystemExit('%s: expected %s of %r, found %d' % (route, n, pat[:50], k))
        return k
    sub(r'  const I = \{\n.*?\n  \};\n  function icon\(name, cls\) \{\n.*?\n  \}\n', ICONS, 1, re.S)
    sub(r"\['Kleding', 'shirt'", "['Kleding', 'hoodie'")
    sub(r'icon, eur, img \};\n\}\)\(\);\n', 'icon, eur, img };\n})();\n' + LINK_SHIM, 1)
    sub(r'href="\$\{esc\(S\.shopUrl\(p\.url\)\)\}"', 'href="${esc(S.plink(S.shopUrl(p.url)))}"', 1)
    sub(r'class="sg-p" href="\$\{esc\(S\.shopUrl\(product\.url\)\)\}"', 'class="sg-p" href="${esc(S.plink(S.shopUrl(product.url)))}"', 1)
    sub(r'href="\$\{esc\(p\.u\)\}"', 'href="${esc(S.plink(p.u))}"')
    sub(r"hp-open'\)\.href = p\.url;", "hp-open').href = S.plink(p.url);")
    sub(r'location\.href = HERO\[cur\]\.p\.url;', 'location.href = S.plink(HERO[cur].p.url);')
    return h


def product_page(cat_html):
    """The product page: this app's head and shared code from a (patched) category page, the product template on top."""
    head = cat_html[:cat_html.index('</head>')]
    head = re.sub(r'<title>.*?</title>', '<title>Product · SSK Europe</title>', head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Bekijk dit product bij SSK Europe: foto\'s, beschrijving, maten en prijs. Bestel in de webshop of kom passen in de showroom in Kwintsheul.">', head, count=1)
    head = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="SSK Europe">', head, count=1)
    head = re.sub(r'<link rel="preload" as="image"[^>]*>\n?', '', head)
    head = re.sub(r'(<link rel="canonical" href="[^"]*?)/[a-z0-9-]+/"', r'\1/product/"', head)
    head = re.sub(r'(<meta property="og:url" content="[^"]*?)/[a-z0-9-]+/"', r'\1/product/"', head)
    scripts = re.findall(r'<script(?![^>]*speculationrules)[^>]*>(.*?)</script>', cat_html, re.S)
    assert len(scripts) == 4 and 'window.CAT = ' in scripts[1], len(scripts)   # theme, data+ui (+CAT), cat.js, motion
    shared = scripts[1][:scripts[1].index('window.CAT = ')]
    motion = scripts[3]
    head += ('<script>window.SSK_PDATA = %s; /* product files and small photos are read from the GitHub site, refreshed there every week */</script>\n' % json.dumps(PDATA)
             + '<script>' + P_LOADER + '</script>\n<style>\n' + seen_css + '\n' + prod_css + '\n</style>\n')
    return (head + '</head>\n<body class="home prodpage">' + P_BODY
            + '<script>\n' + shared + '\n' + UI_SHIM + '</script>\n<script>' + P_JS + '</script>\n<script>' + motion + '</script>\n</body>\n</html>\n')


if os.path.exists(OUT):
    shutil.rmtree(OUT)
os.makedirs(OUT + '/pages')
man = json.load(open(W + '/ssk-site-manifest.json', encoding='utf-8'))
new, cat_html = {}, None


def put(route, stem, html):
    b = json.dumps({'path': route, 'html': html}, separators=(',', ':'), ensure_ascii=False).encode()
    name = '/pages/%s.%s.json' % (stem, hashlib.sha256(b).hexdigest()[:16])
    open(OUT + name, 'wb').write(b); new[route] = name


for route, rel in man['routes'].items():
    if route == '/product/':
        continue
    d = json.load(open(W + rel, encoding='utf-8'))
    assert d['path'] == route
    h = patch(d['html'], route)
    if route == '/kleding/':
        cat_html = h
    put(route, os.path.basename(rel).split('.')[0], h)
put('/product/', 'product', product_page(cat_html))
man['routes'] = dict(sorted(new.items()))
open(OUT + '/ssk-site-manifest.json', 'w', encoding='utf-8').write(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
shell = rd(W + '/index.html')
shell, k = re.subn(r'const pages = \{.*?\};', lambda m: 'const pages = ' + json.dumps(man['routes'], separators=(',', ':'), ensure_ascii=False) + ';', shell, count=1, flags=re.S)
assert k == 1
open(OUT + '/index.html', 'w', encoding='utf-8').write(shell)
print('pages:', len(new), '| product page bytes:', os.path.getsize(OUT + new['/product/']))
for r, f in new.items():
    print(' ', r, f)
