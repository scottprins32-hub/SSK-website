"""Free-standing hero photos on the Base44 copy's category pages (see scripts/hero_cutouts.py).

For each category whose GitHub catalogue marks three products with "c", the Base44 page gets that list of
cut-outs and shows them in its hero instead of three photos on a white card. The files themselves are copied
into the app (public/assets/cut/), so the Base44 page never depends on GitHub's nightly changes.

Usage: W holds the app's current public/index.html, ssk-site-manifest.json and page files;
python3 scripts/base44_cutouts.py W OUT  writes the changed pages, manifest and shell to OUT and the photos to
OUT/assets/cut/. Write them back into public/, save a checkpoint and publish. Pages already done are left alone.
"""
import glob, hashlib, json, os, shutil, sys
W, OUT = sys.argv[1], sys.argv[2]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
man = json.load(open(os.path.join(W, 'ssk-site-manifest.json'), encoding='utf-8'))
old_routes = dict(man['routes'])
os.makedirs(os.path.join(OUT, 'pages'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'assets', 'cut'), exist_ok=True)
OLD = 'const cut3 = three(pool.filter(p => p.a)), free = cut3.length === 3, showcase = free ? cut3 : three(pool);'

for f in sorted(glob.glob(os.path.join(REPO, 'src', 'catalog', '*.json'))):
    cat = json.load(open(f, encoding='utf-8'))
    cuts = [p['c'] for p in cat['products'] if p.get('c')]
    route = '/%s/' % cat['slug']
    if len(cuts) != 3 or route not in man['routes']:
        continue
    d = json.load(open(os.path.join(W, man['routes'][route].lstrip('/')), encoding='utf-8')); h = d['html']
    if 'CUTS = ' in h:
        print(route, 'done already'); continue
    assert h.count(OLD) == 1, route
    h = h.replace(OLD, '// No three cut-outs in the shop: three photos made free-standing (scripts/hero_cutouts.py), so no white card shows.\n'
                  '  const CUTS = %s;\n' % json.dumps(cuts) +
                  '  const cut3 = three(pool.filter(p => p.a)), free = cut3.length === 3 || CUTS.length === 3,\n'
                  '    showcase = cut3.length === 3 ? cut3 : CUTS.length === 3 ? CUTS.map(t => ({ t })) : three(pool);')
    for c in cuts:
        shutil.copy(os.path.join(REPO, c), os.path.join(OUT, c))
    b = json.dumps({'path': d['path'], 'html': h}, separators=(',', ':'), ensure_ascii=False).encode()
    name = '/pages/%s.%s.json' % (route.strip('/'), hashlib.sha256(b).hexdigest()[:16])
    print(route, man['routes'][route], '->', name)
    man['routes'][route] = name
    open(os.path.join(OUT, name.lstrip('/')), 'wb').write(b)

shell = open(os.path.join(W, 'index.html'), encoding='utf-8').read()
for route, rel in old_routes.items():
    if man['routes'][route] != rel:
        assert shell.count('"%s"' % rel) == 2, (route, shell.count('"%s"' % rel))
        shell = shell.replace('"%s"' % rel, '"%s"' % man['routes'][route])
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(shell)
with open(os.path.join(OUT, 'ssk-site-manifest.json'), 'w', encoding='utf-8') as f:
    f.write(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
