"""Put the showroom block ("Kijk rond in onze winkel", with the 360° walk) into the homepage of the Base44 copy.

The Base44 copy has its own homepage (its own menu, configurators and webshop links), so this script does not
replace that page: it adds the block to it, from the same sources as the GitHub site (src/home.css, src/home.js,
src/v2-homepage.html, src/data.js) and the counts of the last build (index.html, so run  python3 build.py  first).

Usage: download the app's current public/ssk-site-manifest.json and the homepage file it names into a folder W
(base44 sandbox read), run  python3 scripts/base44_store.py W OUT,  write OUT's two files back into public/
(base44 sandbox write), save a checkpoint and publish from Base44. Running it on a page that has the block does nothing.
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
rel = man['routes']['/']
d = json.load(open(os.path.join(W, rel.lstrip('/')), encoding='utf-8'))
h = d['html']
if 'id="winkel"' in h:
    sys.exit('the homepage already has the showroom block; nothing to do')


def sub(old, new, count=1):
    global h
    assert h.count(old) == count, (old, h.count(old))
    h = h.replace(old, new)


def rsub(pattern, new):
    global h
    h, n = re.subn(pattern, lambda m: new, h)
    assert n == 1, (pattern, n)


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

b = json.dumps({'path': d['path'], 'html': h}, separators=(',', ':'), ensure_ascii=False).encode()
name = '/pages/home.%s.json' % hashlib.sha256(b).hexdigest()[:16]
man['routes']['/'] = name
os.makedirs(os.path.join(OUT, 'pages'), exist_ok=True)
open(os.path.join(OUT, name.lstrip('/')), 'wb').write(b)
with open(os.path.join(OUT, 'ssk-site-manifest.json'), 'w', encoding='utf-8') as f:
    f.write(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
print('homepage', rel, '->', name)
