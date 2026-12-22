"""Translate product descriptions once and reuse them everywhere.

i18n/products/<lang>.json holds a memory: hash of a piece of text -> that text in <lang>. A piece is what stands
between two block tags, with its bold and italic. The product files themselves are never changed.

  python3 scripts/i18n_products.py missing [dir]   list (or write in batches) what has no translation yet
  python3 scripts/i18n_products.py add <file>...   add checked translations: lines of "hash<TAB>lang<TAB>text"
  python3 scripts/i18n_products.py build           write product/l/<lang>/<id>.json for the website
"""
import collections, html, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
LANGS = ('nl', 'en', 'de', 'it', 'es')
BLOCK = re.compile(r'(</?(?:p|li|ul|ol|h\d|table|tr|td|th|tbody|thead|br)\b[^>]*>)')
NL = re.compile(r"\b(de|het|een|en|van|voor|met|is|je|deze|wordt|zijn|niet|ook|door|aan|op|bij|maat|kleur|geschikt)\b", re.I)
EN = re.compile(r"\b(the|and|of|for|with|your|is|this|to|are|you|in|on|a|an|by|size|color|provides|features)\b", re.I)


def pid(s):
    """The same hash as the website uses for product files."""
    a, b, m = 0xdeadbeef, 0x41c6ce57, 0xffffffff
    units = s.encode('utf-16-le')
    for c in (units[i] | units[i + 1] << 8 for i in range(0, len(units), 2)):
        a = (a ^ c) * 2654435761 & m
        b = (b ^ c) * 1597334677 & m
    a, b = ((a ^ a >> 16) * 2246822507 & m) ^ ((b ^ b >> 13) * 3266489909 & m), b
    b = ((b ^ b >> 16) * 2246822507 & m) ^ ((a ^ a >> 13) * 3266489909 & m)
    n, out = 4294967296 * (2097151 & b) + a, ''
    while n:
        n, r = divmod(n, 36)
        out = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + out
    return out or '0'


def pieces(desc):
    """Alternating markup and text, joined together exactly the description with its spaces tidied."""
    return [p if BLOCK.fullmatch(p) else re.sub(r'\s+', ' ', p) for p in BLOCK.split(desc) if p]


def wanted(piece):
    return not BLOCK.fullmatch(piece) and re.search(r'[A-Za-zÀ-ÿ]{2}', re.sub(r'<[^>]+>|&\w+;', '', piece))


def source(text):
    t = re.sub(r'<[^>]+>', '', text)
    nl, en = len(NL.findall(t)), len(EN.findall(t))
    return 'nl' if nl > en else 'en' if en > nl else None


def shape(text):
    """What a translation must keep: tags and figures (1,5 and 1.5 are the same)."""
    t = html.unescape(re.sub(r'<[^>]+>', ' ', text))
    return collections.Counter(re.findall(r'</?\w+', text)), collections.Counter(re.sub(r'\D', '', n) for n in re.findall(r'\d+(?:[.,]\d+)*', t))


def problem(src, out):
    if not out.strip():
        return 'empty'
    a, b = shape(src), shape(out)
    if a[0] != b[0]:
        return 'tags differ'
    if a[1] != b[1]:
        return 'figures differ'
    if re.search(r'<(?!/?(?:b|i|em|strong)>)', out):
        return 'foreign markup'
    if len(out) > 60 + 2.2 * len(src) or len(out) < .35 * len(src) - 12:
        return 'length differs'
    return None


def products():
    return [(f.stem, json.loads(f.read_text())) for f in sorted((ROOT / 'product/d').glob('*.json'))]


def sources():
    found = {}
    for _, d in products():
        for p in pieces(d.get('desc', '')):
            if wanted(p):
                found.setdefault(pid(p.strip()), (p.strip(), d.get('cat') or ''))
    return found


def memory(lang):
    f = ROOT / f'i18n/products/{lang}.json'
    return json.loads(f.read_text()) if f.exists() else {}


def missing():
    mem = {l: memory(l) for l in LANGS}
    # A Dutch piece needs no Dutch, an English one no English; one that is neither (a name, a code) is offered for all.
    return {h: (s, cat, [l for l in LANGS if h not in mem[l] and l != source(s)]) for h, (s, cat) in sources().items()}


def add(files):
    src, mem, bad = sources(), {l: memory(l) for l in LANGS}, []
    for f in files:
        for n, line in enumerate(pathlib.Path(f).read_text().splitlines(), 1):
            parts = line.split('\t')
            if len(parts) != 3 or parts[1] not in LANGS or parts[0] not in src:
                if line.strip():
                    bad.append((f, n, 'unreadable line', line[:60]))
                continue
            h, lang, out = parts[0], parts[1], parts[2].strip()
            why = problem(src[h][0], out)
            if why:
                bad.append((f, n, why, h + ' ' + lang))
            else:
                mem[lang][h] = out
    return mem, bad


def tidy(desc):
    """Leave out what an editor's tool left behind in the shop's text: certainty marks, a chat introduction, formula code."""
    desc = re.sub(r'\s*\[(?:Certain|Likely)\]', '', desc)
    desc = re.sub(r'^<p>Hier zijn de Nederlandse en Engelse productomschrijvingen.*?</p>\s*', '', desc)
    desc = re.sub(r'(\d) ?0z\b', r'\1 oz', desc)
    return re.sub(r'\$([\d.,]+)\\text\{\s*([^}]*)\}\$', r'\1 \2', desc)


def build():
    mem, live, made = {l: memory(l) for l in LANGS}, set(), 0
    for name, d in products():
        parts = pieces(d.get('desc', ''))
        for lang in LANGS:
            out = ''.join(p if not wanted(p) else re.sub(r'\S.*\S|\S', lambda m: mem[lang].get(pid(p.strip()), p.strip()), p, count=1, flags=re.S) for p in parts)
            out = tidy(re.sub(r'^<p>.*?</p>\s*', '', out, count=1, flags=re.S) if ''.join(parts).startswith('<p>Hier zijn de Nederlandse en Engelse') else out)
            f = ROOT / f'product/l/{lang}/{name}.json'
            if out == ''.join(parts):
                continue
            live.add(f)
            body = json.dumps({'desc': out}, ensure_ascii=False, separators=(',', ':'))
            if not f.exists() or f.read_text() != body:
                f.parent.mkdir(parents=True, exist_ok=True)
                f.write_text(body)
                made += 1
    for f in (ROOT / 'product/l').glob('*/*.json'):
        if f not in live:
            f.unlink()
    left = sum(1 for v in missing().values() if v[2])
    (ROOT / 'product/l/status.json').write_text(json.dumps({'untranslated': left}) + '\n')  # read by the night watch
    print(f'{len(live)} translated product files, {made} changed, {left} pieces without a translation')


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'missing'
    if what == 'build':
        build()
    elif what == 'add':
        mem, bad = add(sys.argv[2:])
        for l in LANGS:
            (ROOT / f'i18n/products/{l}.json').write_text(json.dumps(dict(sorted(mem[l].items())), ensure_ascii=False, indent=0) + '\n')
        for b in bad:
            print('refused', *b)
        print('refused', len(bad), '| memory', {l: len(m) for l, m in mem.items()})
    else:
        todo = {h: v for h, v in missing().items() if v[2]}
        print(len(todo), 'pieces,', sum(len(v[0]) for v in todo.values()), 'characters', collections.Counter(l for v in todo.values() for l in v[2]))
