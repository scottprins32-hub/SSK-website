"""Put the Glove Customizer page (customizer/) into the copy of this site that runs on Base44 ("SSK Europe website").

The Base44 copy keeps its own menu ("Ontwerp op maat" opens its configurators page), its own links and its three
configurators. So this script does not touch the menu. It adds:
- a new page /customizer/: the page of this site (src/customizer.html, cz.css, cz.js) on top of the app's own head and
  shared code, taken from one of its category pages. Its pictures are read from the GitHub site, like the product
  files; its links open the app's own glove configurator, in a new tab as that app does everywhere;
- a link to it in the glove card of the app's configurators page, and under the customiser block of its homepage.

Usage: run  python3 build.py  here; download the app's current public/index.html, public/ssk-site-manifest.json and
the page files it names into W (base44 sandbox read);  python3 scripts/base44_customizer.py W OUT;  write OUT's files
back into public/ (base44 sandbox write), save a checkpoint and publish from Base44.
Safe to run again: the page is written afresh, the two links are added only where they are missing.
"""
import hashlib, json, os, re, sys
W, OUT = sys.argv[1], sys.argv[2]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDATA = 'https://scottprins32-hub.github.io/SSK-website/'
ROUTE = '/customizer/'
rd = lambda p: open(os.path.join(REPO, p), encoding='utf-8').read()
script_re = r'<script(?![^>]*speculationrules)[^>]*>(.*?)</script>'

# ---- the page as this site builds it ----
built = rd('customizer/index.html')
bscripts = re.findall(script_re, built, re.S)
assert len(bscripts) == 4 and 'czp-pos' in bscripts[2], len(bscripts)          # theme, data+ui, cz.js, motion
CZ_JS, CZ_CSS = bscripts[2], rd('src/cz.css')
BODY = re.search(r'<body class="home catpage czp">(.*?)<script>', built, re.S).group(1)
ARROW = '<svg class="ui" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'


def once(text, old, new):
    assert text.count(old) == 1, (old[:70], text.count(old))
    return text.replace(old, new)


# The app's shell gives every page the base "/", so a link to a place on the page itself has to name the page.
BODY = BODY.replace('href="#', 'href="..%s#' % ROUTE)
assert BODY.count('href="..%s#' % ROUTE) == 2                                   # skip link, "Wat kun je kiezen?"
# This app's shared code has no UI.esc, and the page's pictures are not in the app: they are read from the GitHub site.
CZ_JS = once(CZ_JS, 'esc=U.esc,', "esc=s=>String(s).replace(/&/g,'&amp;').replace(/\"/g,'&quot;').replace(/</g,'&lt;'),") if 'esc=U.esc,' in CZ_JS \
    else once(CZ_JS, 'const esc = U.esc,', "const esc = s => String(s).replace(/&/g, '&amp;').replace(/\"/g, '&quot;').replace(/</g, '&lt;'),")
CZ_JS, n = re.subn(r"DIR\s*=\s*S\.ROOT\s*\+\s*'assets/customizer/page/'", lambda m: "DIR=" + json.dumps(PDATA + 'assets/customizer/page/'), CZ_JS)
assert n == 1
# A design opens in a new tab on this app (its configurators page says so); the page's own links stay in this one.
NEW_TAB = """
;(function () {
  const to = window.SSK.CUSTOMIZER_URL;
  // Set at the moment of use: the page draws its cards again when the catalogue is newer than this snapshot.
  const mark = e => { const a = e.target.closest && e.target.closest('main a[href]'); if (a && a.href.indexOf(to) === 0) { a.target = '_blank'; a.rel = 'noopener'; } };
  ['pointerdown', 'focusin', 'click'].forEach(n => document.addEventListener(n, mark, true));
})();
"""

man = json.load(open(os.path.join(W, 'ssk-site-manifest.json'), encoding='utf-8'))
old_routes = dict(man['routes'])
os.makedirs(os.path.join(OUT, 'pages'), exist_ok=True)
load = lambda route: json.load(open(os.path.join(W, man['routes'][route].lstrip('/')), encoding='utf-8'))


def save(route, html):
    b = json.dumps({'path': route, 'html': html}, separators=(',', ':'), ensure_ascii=False).encode()
    name = '/pages/%s.%s.json' % (route.strip('/') or 'home', hashlib.sha256(b).hexdigest()[:16])
    print(route, man['routes'].get(route, '(new)'), '->', name)
    man['routes'][route] = name
    open(os.path.join(OUT, name.lstrip('/')), 'wb').write(b)


# ---- the new page: this app's head and shared code from a category page, the customizer page on top ----
cat = load('/kleding/')['html']
head = cat[:cat.index('</head>')]
head = re.sub(r'<title>.*?</title>', '<title>Glove Customizer · SSK Europe</title>', head, count=1, flags=re.S)
head, n1 = re.subn(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Ontwerp je eigen SSK Pro Custom honkbalhandschoen: kies je positie, web, leer, veters, logo en naam. Bekijk wat je kunt kiezen en start de customizer.">', head, count=1)
head, n2 = re.subn(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="Glove Customizer · SSK Europe">', head, count=1)
assert n1 == 1 and n2 == 1
head = re.sub(r'<link rel="preload" as="image"[^>]*>\n?', '', head)
head = re.sub(r'(<link rel="canonical" href="[^"]*?)/[a-z0-9-]+/"', r'\1%s"' % ROUTE, head)
head = re.sub(r'(<meta property="og:url" content="[^"]*?)/[a-z0-9-]+/"', r'\1%s"' % ROUTE, head)
head += ('<link rel="preload" as="image" href="../assets/customizer/glove-cardinal.webp" fetchpriority="high">\n'
         '<style id="ssk-cz">\n' + CZ_CSS + '\n</style>\n')
scripts = re.findall(script_re, cat, re.S)
assert len(scripts) == 4 and 'window.CAT = ' in scripts[1], len(scripts)        # theme (in the head), data+ui (+CAT), cat.js, motion
shared = scripts[1][:scripts[1].index('window.CAT = ')]
for need in ('footer2', 'rounds', 'lazy', 'nav', 'COLOURWAYS', 'CUSTOMIZER_URL', 'eur'):
    assert need in shared, need
save(ROUTE, head + '</head>\n<body class="home catpage czp">' + BODY
     + '<script>\n' + shared + '\n</script>\n<script>' + CZ_JS + NEW_TAB + '</script>\n<script>' + scripts[3] + '</script>\n</body>\n</html>\n')

# ---- the configurators page: the glove card says what there is to choose ----
h = load('/configurators/')['html']
if 'custom-more' in h:
    print('/configurators/ has the link already')
else:
    h = once(h, "<span>Vraag naar custom ${title.toLowerCase()}</span>${ui('arrow')}</a>`}</div>",
             "<span>Vraag naar custom ${title.toLowerCase()}</span>${ui('arrow')}</a>`}"
             "${key === 'gloves' ? `<a class=\"custom-more\" href=\"${S.ROOT}customizer/\">Bekijk wat je kunt kiezen ${ui('arrow')}</a>` : ''}</div>")
    h = once(h, '</head>', '<style id="ssk-cz-link">\n.custom-more{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-top:6px;font:700 13px/1 var(--display);letter-spacing:.08em;text-transform:uppercase;color:inherit;opacity:.85}\n'
             '.custom-more:hover{opacity:1;text-decoration:underline;text-underline-offset:4px}\n.custom-more .ui{width:14px;height:14px}\n</style>\n</head>')
    save('/configurators/', h)

# ---- the homepage: the same link as on this site, under the customiser block ----
h = load('/')['html']
if 'id="cz-more"' in h:
    print('/ has the link already')
else:
    home_css, theme_css = rd('src/home.css'), rd('src/theme.css')
    css = '\n'.join(l for l in (home_css + '\n' + theme_css).split('\n') if '.czw-more' in l)
    assert css.count('\n') == 3, css
    h = once(h, '<span>Vanaf <b class="mono">€ 374,95</b></span></div>\n',
             '<span>Vanaf <b class="mono">€ 374,95</b></span></div>\n          <a class="link czw-more" id="cz-more">Bekijk wat je kunt kiezen ' + ARROW + '</a>\n')
    h = once(h, "  $('#cz-end').href = S.CUSTOMIZER_URL;\n", "  $('#cz-end').href = S.CUSTOMIZER_URL;\n  $('#cz-more').href = S.ROOT + 'customizer/';\n")
    h = once(h, '</head>', '<style id="ssk-cz-link">\n' + css + '\n</style>\n</head>')
    save('/', h)

# ---- the shell: its two copies of the routes (early loader, page loader), and the new page's first photo ----
shell = open(os.path.join(W, 'index.html'), encoding='utf-8').read()
man['routes'] = dict(sorted(man['routes'].items()))
routes = json.dumps(man['routes'], separators=(',', ':'), ensure_ascii=False)
shell, n = re.subn(r'const pages = \{.*?\};', lambda m: 'const pages = ' + routes + ';', shell, count=1, flags=re.S)
assert n == 1
m = re.search(r'var P = (\{.*?\}), F = (\{.*?\});\n', shell, re.S)
first = json.loads(m.group(2))
first[ROUTE] = [['assets/customizer/glove-cardinal.webp', '']]
shell = shell[:m.start()] + 'var P = ' + routes + ', F = ' + json.dumps(dict(sorted(first.items())), separators=(',', ':'), ensure_ascii=False) + ';\n' + shell[m.end():]
for route, rel in man['routes'].items():
    assert shell.count('"%s"' % rel) == 2, (route, shell.count('"%s"' % rel))
for route, rel in old_routes.items():
    assert man['routes'][route] == rel or '"%s"' % rel not in shell, route
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(shell)
with open(os.path.join(OUT, 'ssk-site-manifest.json'), 'w', encoding='utf-8') as f:
    f.write(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
print('written to', OUT)
