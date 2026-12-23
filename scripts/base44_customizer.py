"""Refresh the Glove Customizer page (/customizer/) of the SSK Europe website app on Base44.

The app keeps every page as a snapshot (public/pages/<name>.<hash>.json) and builds its server from them. This script
changes one thing in the current snapshot: the page's own script (src/cz.js with the glove catalogue). Head, menu, footer,
styles, languages and everything else made in the app stay as they are there.

Usage: python3 build.py here; read the app's current files into W (base44 sandbox read), keeping their paths:
  public/ssk-site-manifest.json, src/lib/storefront-shell.html and the /customizer/ snapshot the manifest names;
then  python3 scripts/base44_customizer.py W OUT , write OUT's files back at the same paths, save a checkpoint, publish.
It stops when the app's page no longer looks the way it expects, instead of guessing.
"""
import hashlib, json, os, re, sys
W, OUT = sys.argv[1], sys.argv[2]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDATA = 'https://scottprins32-hub.github.io/SSK-website/'
ROUTE, MANIFEST, SHELL = '/customizer/', 'public/ssk-site-manifest.json', 'src/lib/storefront-shell.html'
SCRIPT = r'<script(?![^>]*(?:speculationrules|\bsrc=))[^>]*>(.*?)</script>'
rd = lambda *p: open(os.path.join(*p), encoding='utf-8').read()


def once(text, old, new):
    assert text.count(old) == 1, (old[:70], text.count(old))
    return text.replace(old, new)


def own_script(html):
    """The page's own script, between the shared code and the motion: exactly one."""
    found = [m for m in re.finditer(SCRIPT, html, re.S) if '#czp-pos' in m.group(1)]
    assert len(found) == 1, len(found)
    return found[0]


js = own_script(rd(REPO, 'customizer', 'index.html')).group(1)
# The app's shared code has no UI.esc, and the page's pictures are read from this site.
esc = "s=>String(s).replace(/&/g,'&amp;').replace(/\"/g,'&quot;').replace(/</g,'&lt;')"
js, n = re.subn(r'esc\s*=\s*U\.esc\s*,', lambda m: 'esc=' + esc + ',', js); assert n == 1
js, n = re.subn(r"DIR\s*=\s*S\.ROOT\s*\+\s*'assets/customizer/page/'", lambda m: 'DIR=' + json.dumps(PDATA + 'assets/customizer/page/'), js); assert n == 1
# A design opens in a new tab on this app. Set at the moment of use, because the page can draw its cards again.
js += """
;(function () {
  const to = window.SSK.CUSTOMIZER_URL;
  const mark = e => { const a = e.target.closest && e.target.closest('main a[href]'); if (a && a.href.indexOf(to) === 0) { a.target = '_blank'; a.rel = 'noopener'; } };
  ['pointerdown', 'focusin', 'click'].forEach(n => document.addEventListener(n, mark, true));
})();
"""

man = json.loads(rd(W, MANIFEST))
old = man['routes'][ROUTE]
page = json.loads(rd(W, 'public' + old))
assert page['path'] == ROUTE
m = own_script(page['html'])
page['html'] = page['html'][:m.start(1)] + js + page['html'][m.end(1):]
body = json.dumps(page, separators=(',', ':'), ensure_ascii=False)
new = '/pages/customizer.%s.json' % hashlib.sha256(body.encode()).hexdigest()[:16]
if new == old:
    print('the app has this version already'); sys.exit()
shell = rd(W, SHELL)
assert shell.count('"%s"' % old) == 2, shell.count('"%s"' % old)   # the early loader and the page loader
for path, text in (('public' + new, body), (MANIFEST, once(rd(W, MANIFEST), '"%s"' % old, '"%s"' % new)), (SHELL, shell.replace('"%s"' % old, '"%s"' % new))):
    os.makedirs(os.path.dirname(os.path.join(OUT, path)), exist_ok=True)
    open(os.path.join(OUT, path), 'w', encoding='utf-8', newline='').write(text)
    print(path)
