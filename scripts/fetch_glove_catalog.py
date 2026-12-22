"""Copy the customiser's catalogue into src/glove-catalog.json, so build.py uses the same sizes, webs, colours and prices.

Keeps the copy we have when the customiser cannot be reached or answers with something that is not a whole catalogue:
the nightly build must never lose its facts over a hiccup. Names a web that has no picture here yet.
"""
import json, os, urllib.request
URL = 'https://scottprins32-hub.github.io/ssk-glove-demo/catalog.json'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE = os.path.join(ROOT, 'src', 'glove-catalog.json')


def whole(c):
    return (isinstance(c, dict) and c.get('schema') == 1 and c.get('price', {}).get('base', 0) > 0 and len(c.get('positions', [])) == 4
            and all(c.get(k) for k in ('sizes', 'webs', 'logos', 'fonts', 'flags')) and all(c.get('colours', {}).get(k) for k in ('leather', 'lace', 'stitching'))
            and all(w.get('name') and w.get('slug') and w.get('sizes') for w in c['webs']))


def main():
    try:
        with urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'catalogue-refresh'}), timeout=30) as r:
            c = json.load(r)
    except Exception as e:
        print('kept the copy we have:', e)
        return
    if not whole(c):
        print('kept the copy we have: that is not a whole catalogue')
        return
    text = json.dumps(c, ensure_ascii=False, indent=1) + '\n'
    old = open(FILE, encoding='utf-8').read() if os.path.exists(FILE) else ''
    if text != old:
        open(FILE, 'w', encoding='utf-8').write(text)
    print('glove catalogue', 'updated' if text != old else 'unchanged')
    for w in c['webs']:
        if not os.path.exists(os.path.join(ROOT, 'assets', 'customizer', 'page', 'web-%s.webp' % w['slug'])):
            print('::warning::no picture yet for web', w['name'])


if __name__ == '__main__':
    main()
