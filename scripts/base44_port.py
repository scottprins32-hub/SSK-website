"""Port the product page and the icon set to the copy of this site that runs on Base44 ("SSK Europe website").

Usage: download the app's current public/index.html, public/ssk-site-manifest.json and public/pages/*.json into a
folder W (base44 sandbox read), run  python3 build.py  here, then  python3 scripts/base44_port.py W OUT  and write
OUT back into the app's public/ folder (base44 sandbox write), save a checkpoint and publish from Base44.

Reads the app's current page snapshots (W), writes patched snapshots, manifest and shell to OUT.
- every page: the new icon set, and product links that open the product page on this site;
- photos that are too small in the shop: the sharp copies and their card photos are read from the GitHub site;
- a new /product/ page: the product template from the GitHub site, on top of this app's own shared code
  (its links, menu and footer), reading the product files from the GitHub site.

The app is also changed on Base44 itself (its own editor, other tools). So read W fresh from the sandbox every time,
never from an older copy on disk. Whatever was made there inside a part this port writes (the icons, the product page,
the shell's screens) is lost unless this script carries it; "Made on Base44 itself" below marks what it carries now.
The port stops when the app's pages are not the ones the last port wrote. Look at what changed (git log in the
sandbox), carry it here, then run again with --accept.
"""
import glob, hashlib, html as H, json, os, re, shutil, sys, urllib.parse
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

# ---- made on Base44 itself ----
# Back from a product page, the previous page fades in instead of wiping in (made in the Base44 editor, 4 Dec 2026; the
# styles are the app's own public/back-transition.css). One line in the product page, three places in the shell.
SOFT_BACK = "try{sessionStorage.setItem('ssk-soft-back','1')}catch(_){}"
assert P_JS.count('e.preventDefault();history.back();') == 1
P_JS = P_JS.replace('e.preventDefault();history.back();', 'e.preventDefault();' + SOFT_BACK + 'history.back();')
SOFT_HEAD = r"""/* Coming back from a product page: the previous page fades in quietly instead of wiping in. */
try {
  var cameFromProduct = false;
  if (sessionStorage.getItem('ssk-soft-back') === '1') { sessionStorage.removeItem('ssk-soft-back'); cameFromProduct = true; }
  if (!cameFromProduct && document.referrer) {
    var navEntry = performance.getEntriesByType('navigation')[0];
    cameFromProduct = !!navEntry && navEntry.type === 'back_forward' && /^\/product\/?$/.test(new URL(document.referrer).pathname);
  }
  if (cameFromProduct) document.documentElement.classList.add('soft-back');
} catch (e) {}
"""
SOFT_LINK = '<link rel="stylesheet" href="back-transition.css">\n'
SOFT_SWAP = """    // Kept across the swap so a running back-transition is not cancelled mid-fade.
    const softBackCss = document.createElement('link'); softBackCss.rel = 'stylesheet'; softBackCss.href = 'back-transition.css';
    document.head.replaceChildren(base, ...page.head.childNodes, softBackCss);
"""
# The twelve categories have their own pictograms (PNG masks in the app's public/assets/category-icons, added with
# another tool, 4 Dec 2026). They sit inside icon(), which this port replaces, so patch() takes them along.
PICT_MAP = r'  const CATEGORY_PICTOGRAMS = \{\n.*?\n  \};\n'
PICT_IF = r'    if \(Object\.hasOwn\(CATEGORY_PICTOGRAMS, name\)\) \{\n.*?\n    \}\n'

# Cut-out photos stand free; the category page returns to the same place after Back (see README, "Product photos").
cat_js = rd(REPO + '/src/cat.js')
HERO_JS = cat_js[cat_js.index('  // Three products float in the hero:'):cat_js.index("  const hero = $('#ch-vis')")] + r"""  $('#ch-vis').classList.toggle('cut', free);
  $('#ch-vis').innerHTML = showcase.map((p, i) => `<img src="${src(p)}" alt="" class="f${i}" width="400" height="400" ${i ? '' : 'fetchpriority="high"'} onerror="this.remove()">`).join('');
"""
BACK_JS = cat_js[cat_js.index('  // Coming back from a product (Back button)'):cat_js.index("  /* ---------- motion ---------- */")]
assert "addEventListener('pagehide'" in BACK_JS and BACK_JS.count('render(true);') == 1
CUT_CSS = '\n'.join(l for f in ('theme.css', 'perf.css') for l in rd(REPO + '/src/' + f).split('\n') if '.cut' in l)
assert CUT_CSS.count('\n') > 12
CUT = set()                # shop paths of the products whose main photo is a cut-out
for f in glob.glob(REPO + '/src/catalog/*.json'):
    CUT.update(urllib.parse.unquote(q['u'].split('://', 1)[-1].split('/', 1)[-1]) for q in json.load(open(f, encoding='utf-8'))['products'] if q.get('a'))
is_cut = lambda u: urllib.parse.unquote(u.split('://', 1)[-1].split('/', 1)[-1]) in CUT
# Loading: the thin line while the next page is on its way (every page), and in the app's shell a loading screen
# and a "page not found" screen in the same look (see README, "Loading and 404").
base_css = rd(REPO + '/src/base.css')
LOAD_CSS = base_css[base_css.index('/* ---------- loading: one look for every SSK screen'):]
NAV_JS = ui_js[ui_js.index('  // A slow connection: after a click on a link'):ui_js.index('  function mount(map) {')]
assert NAV_JS.count('(function () {') == 1 and NAV_JS.rstrip().endswith('})();')
# Phone (see README, "Speed" and "Phone"): a touch fetches the next page's file and the product's file; every small photo
# this site has comes from here; nothing you tap is small; the hover photo is for a mouse only.
WARM_JS = ui_js[ui_js.index('  // A touch or a hover says where the visitor is going'):ui_js.index('  // A slow connection: after a click on a link')]
assert WARM_JS.count('(function () {') == 1 and WARM_JS.rstrip().endswith('})();') and 'SSK_PAGES' in WARM_JS and 'SSK_PDATA' in WARM_JS
TOUCH_CSS = perf_css[perf_css.index('/* touch screens: nothing you tap is smaller'):]
assert TOUCH_CSS.count('@media (pointer:coarse)') == 1
sys.path.insert(0, REPO + '/scripts')
from fetch_products import key_of, pid
from fetch_thumbs import hero_pick
THUMBS = {os.path.basename(f)[:-5] for f in glob.glob(REPO + '/assets/thumbs/*.webp')}   # small photos on the GitHub site, named after the product
svg = lambda f: re.sub(r'^<svg ', '<svg class="ssk-boot-logo %s" role="img" aria-label="SSK" ' % f, rd(REPO + '/assets/brand/ssk-full-%s.svg' % f).strip())
BOOT_LOGO = svg('light') + svg('dark')   # the official file twice: all white on dark, the original pair on light; CSS shows one
SHELL_CSS = LOAD_CSS + r"""
/* The loading screen of this app's shell: it waits a moment before showing itself, so a page that comes at once shows nothing. */
body:has(.ssk-boot),body:has(.ssk-404){background:#0A0A0A}
.ssk-boot{position:fixed;inset:0;display:grid;place-content:center;justify-items:center;gap:22px;background:#0A0A0A;color:#fff;opacity:0;animation:ssk-in .3s ease .35s forwards}
@keyframes ssk-in{to{opacity:1}}
.ssk-boot-logo{width:132px;height:auto;display:block}
.ssk-boot-logo.dark,.ssk-404 .ssk-boot-logo.dark{display:none}
.ssk-line{position:relative;width:132px;height:2px;background:rgba(255,255,255,.16);overflow:hidden}
.ssk-line::after{content:"";position:absolute;inset:0;background:var(--red-600);transform:translateX(-101%);animation:ssk-line 1.25s cubic-bezier(.65,0,.35,1) infinite}
.ssk-boot-txt{font:600 11px/1 var(--mono);letter-spacing:.18em;text-transform:uppercase;color:var(--g400)}
.ssk-404{min-height:100vh;display:grid;place-content:center;justify-items:start;gap:18px;padding:32px 24px;background:#0A0A0A;color:#fff}
.ssk-404 .ssk-boot-logo{width:112px;margin-bottom:26px}
.ssk-404-code{font:600 12px/1 var(--mono);letter-spacing:.18em;text-transform:uppercase;color:var(--red-600)}
.ssk-404 h1{font:900 clamp(34px,9vw,84px)/.95 'Archivo Wide','Arial Black',sans-serif;letter-spacing:-.02em;text-transform:uppercase;color:#fff;max-width:12em}
.ssk-404 h1::after{content:".";color:var(--red-600)}
.ssk-404 p{max-width:44ch;color:var(--g300);font-size:17px;line-height:1.5}
.ssk-404-go{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
.ssk-404-go .btn-line{background:none;color:#fff;border-color:rgba(255,255,255,.35)}.ssk-404-go .btn-line:hover{border-color:#fff}
html[data-theme=licht] body:has(.ssk-boot),html[data-theme=licht] body:has(.ssk-404),html[data-theme=licht] .ssk-boot,html[data-theme=licht] .ssk-404{background:#F5F5F5;color:#0A0A0A}
html[data-theme=licht] .ssk-boot-logo.light{display:none}html[data-theme=licht] .ssk-boot-logo.dark{display:block}
html[data-theme=licht] .ssk-line{background:rgba(0,0,0,.12)}
html[data-theme=licht] .ssk-404 h1{color:#0A0A0A}html[data-theme=licht] .ssk-404 p{color:var(--g600)}
html[data-theme=licht] .ssk-404-go .btn-line{color:#0A0A0A;border-color:var(--g300)}
@media (prefers-reduced-motion:reduce){.ssk-line::after{transform:none;animation:ssk-pulse 1.6s ease-in-out infinite}}
"""
SHELL_BOOT = '<main aria-live="polite"><div class="ssk-boot" role="status">' + BOOT_LOGO + '<div class="ssk-line" aria-hidden="true"></div><span class="ssk-boot-txt">Laden</span></div></main>'
SHELL_MESSAGE = r"""function message(title, text, code) {
    const main = document.querySelector('main');
    document.title = (code ? 'Pagina niet gevonden' : title) + ' · SSK Europe';
    const el = (tag, cls, txt) => { const x = document.createElement(tag); if (cls) x.className = cls; if (txt) x.textContent = txt; return x; };
    const box = el('div', 'ssk-404');
    const logo = el('a'); logo.href = '/'; logo.setAttribute('aria-label', 'SSK Europe, naar de homepage'); logo.innerHTML = BOOT_LOGO;
    const go = el('div', 'ssk-404-go');
    const home = el('a', 'btn btn-red', 'Naar de homepage'); home.href = '/';
    const shop = el('a', 'btn btn-line', 'Bekijk de webshop'); shop.href = 'https://sskeurope.ccvshop.nl/';
    go.append(home, shop);
    box.append(logo, el('span', 'ssk-404-code', code || 'Er ging iets mis'), el('h1', '', title), el('p', '', text), go);
    main.replaceChildren(box);
  }
  """
SHARP = {os.path.basename(f)[:-5] for f in glob.glob(REPO + '/assets/sharp/*.webp')}   # photos with a sharp copy (scripts/upscale.py)
POS = json.loads(re.search(r'window\.SSK_POS=(\{.*?\});\n', rd(REPO + '/index.html')).group(1))   # the homepage's position photos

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
    """Safe to run on a snapshot that was ported before: every step replaces its own earlier result."""
    def sub(pat, rep, n=None, flags=0):
        nonlocal h
        h, k = re.subn(pat, lambda m: rep, h, flags=flags)
        if n is not None and k != n:
            raise SystemExit('%s: expected %s of %r, found %d' % (route, n, pat[:50], k))
        return k

    def once(pat, rep, flags=0):   # exactly one place, or already done
        if rep not in h:
            sub(pat, rep, 1, flags)
    sub(r'(?:  // Category and service icons[^\n]*\n(?:  //[^\n]*\n)*)+(?=  const I = \{)', '')   # the comment an earlier port put above the icons
    pict, pict_if = re.search(PICT_MAP, h, re.S), re.search(PICT_IF, h, re.S)
    icons = ICONS
    if pict and pict_if:
        icons = re.sub(PICT_MAP, '', icons, flags=re.S)
        icons = re.sub(PICT_IF, '', icons, flags=re.S)
    sub(r'  const I = \{\n.*?\n  \};\n  function icon\(name, cls\) \{\n.*?\n  \}\n', icons, 1, re.S)
    if pict and pict_if:                                     # the app's own pictograms: back into the new icon()
        sub(r'  function icon\(name, cls\) \{\n', pict.group(0) + '  function icon(name, cls) {\n' + pict_if.group(0), 1)
    if pict and re.search(r"\bapparel\b", pict.group(0)):
        sub(r"\['Kleding', '(?:shirt|hoodie)'", "['Kleding', 'apparel'")
    else:
        sub(r"\['Kleding', 'shirt'", "['Kleding', 'hoodie'")
    sub(r'\n;\(function \(\) \{\n  // Product links open the product page on this site\..*?\n\}\)\(\);\n', '', flags=re.S)
    sub(r'/\*ssk-nav\*/.*?/\*end ssk-nav\*/\n', '', flags=re.S)
    sub(r'icon, eur, img \};\n\}\)\(\);\n', 'icon, eur, img };\n})();\n' + LINK_SHIM + '/*ssk-nav*/;window.SSK_PDATA = window.SSK_PDATA || ' + json.dumps(PDATA) + ';\n' + WARM_JS.strip() + '\n' + NAV_JS.strip() + '/*end ssk-nav*/\n', 1)
    sub(r'<style id="ssk-load">.*?</style>\n', '', flags=re.S)
    sub(r'</head>', '<style id="ssk-load">\n' + LOAD_CSS + '\n</style>\n</head>', 1)
    sub(r'<link rel="preconnect" href="[^"]*" id="ssk-pre">\n<style id="ssk-touch">.*?</style>\n', '', flags=re.S)
    sub(r'</head>', '<link rel="preconnect" href="' + PDATA.split('/SSK-website')[0] + '" id="ssk-pre">\n<style id="ssk-touch">\n' + TOUCH_CSS + '\n</style>\n</head>', 1)
    once(r'href="\$\{esc\(S\.shopUrl\(p\.url\)\)\}"', 'href="${esc(S.plink(S.shopUrl(p.url)))}"')
    once(r'class="sg-p" href="\$\{esc\(S\.shopUrl\(product\.url\)\)\}"', 'class="sg-p" href="${esc(S.plink(S.shopUrl(product.url)))}"')
    sub(r'href="\$\{esc\(p\.u\)\}"', 'href="${esc(S.plink(p.u))}"')
    sub(r"hp-open'\)\.href = p\.url;", "hp-open').href = S.plink(p.url);")
    sub(r'location\.href = HERO\[cur\]\.p\.url;', 'location.href = S.plink(HERO[cur].p.url);')

    # ---- cut-out photos stand free ----
    sub(r'<style id="ssk-cut">.*?</style>\n', '', flags=re.S)
    sub(r'</head>', '<style id="ssk-cut">\n' + CUT_CSS + '\n</style>\n</head>', 1)
    once(r'<a class="card lift pc" href=', '<a class="card lift pc${p.cut ? \' cut\' : \'\'}" href=')   # shared product card
    m = re.search(r'window\.CAT = (\{.*\});\n</script>', h)
    if m:                                                    # a category page
        cat = json.loads(m.group(1).replace('<\\/', '</'))
        for q in cat['products']:
            q.pop('a', None)
            if is_cut(q['u']):
                q['a'] = 1
            pm = re.search(r'/(\d+)\.(?:png|jpe?g)(?:\.webp)?$', q.get('i', ''))
            name = pid(key_of(q['u']))
            # The small photo from the GitHub site: for a product this app has no copy of (all but the first rows), for one
            # an earlier port already pointed there, and for a photo that is too small in the shop (made from the sharp copy).
            if name in THUMBS and (not q.get('t') or '://' in q['t'] or (pm and pm.group(1) in SHARP)):
                q.pop('t', None)
                q['t'] = PDATA + 'assets/thumbs/' + name + '.webp'
        h = h[:m.start(1)] + json.dumps(cat, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + h[m.end(1):]
        # The photos the page shows first, asked for in its head: the three in the hero and the first row (build.py, preloads).
        # The head still named the photos of an older hero.
        hero, urls = hero_pick(cat)[0], []
        for k, q in enumerate(hero[:1] + cat['products'][:2] + hero[1:] + cat['products'][2:4]):
            u = (q['t'] if '://' in q['t'] else '../' + q['t']) if q.get('t') else q.get('i')
            if u and u not in [x[0] for x in urls]:
                urls.append((u, k >= 5))                     # the last two: only where four products fit in a row
        sub(r'(?:<link rel="preload" as="image"[^>]*>\n)+', ''.join('<link rel="preload" as="image" href="%s" fetchpriority="high"%s>\n' % (H.escape(u), ' media="(min-width:700px)"' if w else '') for u, w in urls), 1)
        sub(r"  // Three products float in the hero:.*?(?=  if \(!showcase\.length\) \$\('\.ch'\))", HERO_JS, 1, re.S)
        once(r"const src = p => p\.t \? '\.\./' \+ p\.t : p\.i;", "const src = p => p.t ? (p.t.indexOf('://') > 0 ? p.t : '../' + p.t) : p.i;")
        once(r'<a class="card pc pk" href=', '<a class="card pc pk${p.a ? \' cut\' : \'\'}" href=')
        once(r'<img class="b" data-src="\$\{p\.j\}"', '<img class="b" data-wait data-src="${p.j}"')            # the hover photo: a mouse only
        once(r"grid\.addEventListener\('pointerover', e => \{ const b = ", "grid.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = ")
        sub(r"history\.replaceState\(null, '', location\.pathname", "history.replaceState(history.state, '', location.pathname")
        sub(r"  (// Coming back from a product \(Back button\).*?|readURL\(\); render\(true\);\n\n)(?=  /\* ---------- motion ---------- \*/)", BACK_JS, 1, re.S)
    m = re.search(r'window\.SSK_POS=(\{.*?\});\n', h)
    if m:                                                    # the homepage: position card and outlet band
        pos = json.loads(m.group(1))
        for k, v in pos.items():
            g = POS.get(k) or {}
            if g.get('a') and g.get('t'):                    # a cut-out photo, read from the GitHub site
                v['t'], v['a'] = (g['t'] if '://' in g['t'] else PDATA + g['t']), 1
        h = h[:m.start(1)] + json.dumps(pos, ensure_ascii=False, separators=(',', ':')) + h[m.end(1):]
        m = re.search(r'window\.SSK_DEALS=(\{.*?\});\n', h)
        deals = json.loads(m.group(1))
        for q in deals['items']:
            q['a'] = 1 if is_cut(q['u']) else 0
        h = h[:m.start(1)] + json.dumps(deals, ensure_ascii=False, separators=(',', ':')) + h[m.end(1):]
        once(r'pcard\.innerHTML = `<div class="pos-ph">', 'pcard.innerHTML = `<div class="pos-ph${d.a ? \' cut\' : \'\'}">')
        once(r'U\.card\(\{ url: p\.u, photo: p\.t, brand: p\.b,', 'U.card({ url: p.u, photo: p.t, cut: p.a, brand: p.b,')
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
new, cat_html, first = {}, None, {}
shell = rd(W + '/index.html')
# Did the app change on Base44 since the last port? A page's file name carries the hash of its content, and the shell
# carries a stamp of the pages the last port wrote.
stamp = lambda routes: hashlib.sha256(json.dumps(sorted(routes.items())).encode()).hexdigest()[:16]
changed = [rel for rel in man['routes'].values() if hashlib.sha256(open(W + rel, 'rb').read()).hexdigest()[:16] != os.path.basename(rel).split('.')[1]]
m = re.search(r'<!-- ssk-port:(\w+) -->', shell)
if m and m.group(1) != stamp(man['routes']):
    changed.append('the set of pages (ssk-site-manifest.json)')
if changed and '--accept' not in sys.argv:
    raise SystemExit('Changed on Base44 since the last port: ' + ', '.join(changed) + '.\nLook at what changed there, carry it into this script, then run again with --accept.')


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
    # the photos this page asks for in its head: the shell asks for them at once (see EARLY_JS)
    first[route] = [[re.sub(r'^(\.\./)+', '', H.unescape(x.group(1))), (re.search(r' media="([^"]*)"', x.group(0)) or [0, ''])[1]]
                    for x in re.finditer(r'<link rel="preload" as="image" href="([^"]*)"[^>]*>', h[:h.index('</head>')])]
put('/product/', 'product', product_page(cat_html))
man['routes'] = dict(sorted(new.items()))
open(OUT + '/ssk-site-manifest.json', 'w', encoding='utf-8').write(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
shell, k = re.subn(r'const pages = \{.*?\};(?: window\.SSK_PAGES = pages;)?', lambda m: 'const pages = ' + json.dumps(man['routes'], separators=(',', ':'), ensure_ascii=False) + '; window.SSK_PAGES = pages;', shell, count=1, flags=re.S)
assert k == 1


def shell_patch(pat, rep, flags=re.S):
    global shell
    shell, k = re.subn(pat, lambda m: rep, shell, count=1, flags=flags)
    assert k == 1, pat[:60]


shell = re.sub(r'<style id="ssk-load">.*?</style>\n', '', shell, flags=re.S)
shell_patch(r'</head>', '<style id="ssk-load">\n' + SHELL_CSS + '\n</style>\n</head>')
shell_patch(r'<main\b[^>]*>.*?</main>', SHELL_BOOT)                                     # the loading screen
shell = re.sub(r'  const BOOT_LOGO = .*?;\n', '', shell, count=1, flags=re.S)
shell_patch(r'  function message\(.*?\n  \}\n  (?=let path = )', '  const BOOT_LOGO = ' + json.dumps(BOOT_LOGO) + ';\n  ' + SHELL_MESSAGE)
shell_patch(r"message\('(?:Pagina niet gevonden|Foutslag|Foutbal)'.*?\);", "message('Foutbal', 'Deze pagina bestaat niet of is verplaatst. Geen punt: je staat zo weer op het veld.', '404 · Pagina niet gevonden');")
shell_patch(r"message\('Pagina kon niet laden'.*?\);", "message('Pagina kon niet laden', 'Probeer deze pagina opnieuw te laden, of ga terug naar de homepage.');")
# First things first (see README, "Phone"): this app reads every page as data, after the shell. The shell now asks for that
# data and the page's first photos at the top of the file, not at the end, and opens the connection to the GitHub site.
# The loader below takes the early answer only when it is for the page file it wants itself, so an old list does no harm.
EARLY_JS = """<script id="ssk-early">
/* Ask for this page's data and its first photos now, before the rest of this file is read. */
(function () {
  var P = %s, F = %s;
  var path = location.pathname.replace(/\\/index\\.html$/, '/'); if (path.slice(-1) !== '/') path += '/';
  if (!P[path]) return;
  window.SSK_EARLY = { url: P[path], data: fetch(P[path], { credentials: 'omit' }) };
  window.SSK_EARLY.data.catch(function () {});
  (F[path] || []).forEach(function (f) {
    if (f[1] && !matchMedia(f[1]).matches) return;
    var l = document.createElement('link'); l.rel = 'preload'; l.as = 'image'; l.href = f[0]; l.setAttribute('fetchpriority', 'high'); document.head.appendChild(l);
  });
})();
</script>
<link rel="preconnect" href="%s" id="ssk-pre0">
""" % (json.dumps(man['routes'], separators=(',', ':'), ensure_ascii=False), json.dumps({r: f for r, f in sorted(first.items()) if f}, separators=(',', ':'), ensure_ascii=False), PDATA.split('/SSK-website')[0])
for f in first.get('/', []):   # the homepage's own first photo: the shell asked for it on every page, now on the homepage only
    shell = shell.replace('<link rel="preload" as="image" href="%s" fetchpriority="high">\n' % f[0], '')
shell = re.sub(r'<script id="ssk-early">.*?</script>\n<link rel="preconnect" href="[^"]*" id="ssk-pre0">\n', '', shell, flags=re.S)
shell_patch(r'(?<=<meta name="viewport" content="width=device-width, initial-scale=1">\n)', EARLY_JS)
if 'early.data' not in shell:
    shell_patch(r"const response = await fetch\(pages\[path\], \{ credentials: 'omit' \}\);",
                "const early = window.SSK_EARLY;\n    const response = await (early && early.url === pages[path] ? early.data : fetch(pages[path], { credentials: 'omit' }));")
# made on Base44 itself: the quiet fade on the way back from a product page (see SOFT_BACK above)
if "classList.add('soft-back')" not in shell:
    a = shell.index('\n', shell.index("try { var t = localStorage.getItem('ssk-theme');")) + 1
    shell = shell[:a] + SOFT_HEAD + shell[a:]
if SOFT_LINK not in shell:
    shell_patch(r'(?=<link rel="preload" href="assets/fonts/barlow-condensed-700\.woff2")', SOFT_LINK)
if 'softBackCss' not in shell:
    shell_patch(r'    document\.head\.replaceChildren\(base, \.\.\.page\.head\.childNodes\);\n', SOFT_SWAP)
if not os.path.exists(W + '/back-transition.css'):
    print('note: W has no back-transition.css; the fade on the way back needs that file in the app')
shell = re.sub(r'\n?<!-- ssk-port:\w+ -->\n?$', '', shell).rstrip('\n') + '\n<!-- ssk-port:' + stamp(man['routes']) + ' -->\n'
open(OUT + '/index.html', 'w', encoding='utf-8').write(shell)
print('pages:', len(new), '| product page bytes:', os.path.getsize(OUT + new['/product/']))
for r, f in new.items():
    print(' ', r, f)
