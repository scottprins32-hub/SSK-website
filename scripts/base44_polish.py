"""Bring the polish of PR #51 to the Base44 copy: pretty text wrapping, tabular numbers, red text selection and
revealed content in print on every page, an anchor (#bezoek) on the footer's showroom block, and on the homepage
the showroom button "Adres en openingstijden" that jumps there instead of a second "Route plannen".

Usage: download the app's current public/index.html, public/ssk-site-manifest.json and the page files it names into W,
run  python3 scripts/base44_polish.py W OUT,  write OUT's files back into public/, save a checkpoint and publish.
Pages that already have the change are left alone.
"""
import hashlib, json, os, re, sys
W, OUT = sys.argv[1], sys.argv[2]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
perf = open(os.path.join(REPO, 'src/perf.css'), encoding='utf-8').read()
CSS = perf[perf.index('/* typographic finish */'):].strip() + '\n#bezoek{scroll-margin-top:150px}'  # Base44 has no scroll-padding for its header

man = json.load(open(os.path.join(W, 'ssk-site-manifest.json'), encoding='utf-8'))
old_routes = dict(man['routes'])
os.makedirs(os.path.join(OUT, 'pages'), exist_ok=True)

for route, rel in old_routes.items():
    d = json.load(open(os.path.join(W, rel.lstrip('/')), encoding='utf-8')); h = d['html']
    if 'id="ssk-polish"' in h:
        print(route, 'polished already'); continue
    def sub(old, new):
        global h
        assert h.count(old) == 1, (route, old, h.count(old))
        h = h.replace(old, new)
    sub('</head>', '<style id="ssk-polish">\n' + CSS + '\n</style>\n</head>')
    sub('<div class="room"><div class="wrap">', '<div class="room" id="bezoek"><div class="wrap">')
    if route == '/':
        sub('<a class="btn btn-red" id="store-route" target="_blank" rel="noopener"><span>Route plannen</span></a>',
            '<a class="btn btn-red" href="#bezoek"><span>Adres en openingstijden</span></a>')
        sub("    $('#store-route').href = S.SHOP.directions;\n", '')
    b = json.dumps({'path': d['path'], 'html': h}, separators=(',', ':'), ensure_ascii=False).encode()
    name = '/pages/%s.%s.json' % (route.strip('/') or 'home', hashlib.sha256(b).hexdigest()[:16])
    print(route, rel, '->', name)
    man['routes'][route] = name
    open(os.path.join(OUT, name.lstrip('/')), 'wb').write(b)

# The shell (index.html) carries two copies of the routes (early loader, page loader); point them at the new files.
shell = open(os.path.join(W, 'index.html'), encoding='utf-8').read()
for route, rel in old_routes.items():
    if man['routes'][route] != rel:
        assert shell.count('"%s"' % rel) == 2, (route, shell.count('"%s"' % rel))
        shell = shell.replace('"%s"' % rel, '"%s"' % man['routes'][route])
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(shell)
with open(os.path.join(OUT, 'ssk-site-manifest.json'), 'w', encoding='utf-8') as f:
    f.write(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
