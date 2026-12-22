"""Publish the same CCV catalogue to the Base44 storefront and its search."""

import collections
import html
import json
from pathlib import Path
import re
import unicodedata
import zlib
from urllib.parse import urlsplit

from fetch_products import key_of, pid

ROOT = Path(__file__).resolve().parents[1]
SHOP = 'https://sskeurope.ccvshop.nl'
SIZE_LABEL = re.compile(r'^(?:maat|maten|sizes?|japanse maat)\b', re.I)


# Words that say nothing about a product, so nobody searches for them. Leaving them out keeps the file small.
STOP = set("""
in de is het en een op of voor van met deze bij door zijn te om als aan je tegen dit dat elke zowel zonder over niet kunt zorgt
ook wordt worden naar uit meer kan kunnen heeft hebben was jouw uw ons onze er dan maar nog al alle door tot tijdens dankzij
biedt bieden wat waar wie hoe onder boven tussen binnen buiten na sinds omdat zodat terwijl echter zeer heel echt net zoals
wanneer zich eigen per via jij hun hem haar hij zij ze geen mogelijk voorzien gemaakt ontworpen vermelde bestel bestellen hier
with for die the to and you your that were are this from our it its at by an or be has have will we all provides features
feature provide while when which their they them these those also more most every each any not no but so than then into out up
made designed maat maten size sizes prijs optioneel meerprijs keuze inclusief details kenmerk kenmerken producttype
artikelnummer merk naam nummer www https http com
""".split())
DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz'


def words(text):
    text = unicodedata.normalize('NFD', html.unescape(text).lower())
    return re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in text if not unicodedata.combining(c))).split()


def base36(number):
    out = ''
    while True:
        number, rest = divmod(number, 36)
        out = DIGITS[rest] + out
        if not number:
            return out


def packed(rows):
    """Ascending row numbers as gaps in base 36; "gap*more" stands for a run of neighbouring rows."""
    out, previous, k = [], -1, 0
    while k < len(rows):
        end = k
        while end + 1 < len(rows) and rows[end + 1] == rows[end] + 1:
            end += 1
        out.append(base36(rows[k] - previous - 1) + ('*' + base36(end - k) if end > k else ''))
        previous, k = rows[end], end + 1
    return ','.join(out)


def export_catalogue(root):
    result = {}
    products = {}
    details = {}
    for file in sorted((root / 'src' / 'catalog').glob('*.json')):
        category = json.loads(file.read_text(encoding='utf-8'))
        for product in category['products']:
            record = root / 'product' / 'd' / f"{pid(key_of(product['u']))}.json"
            if record.is_file():
                detail = details[product['u']] = json.loads(record.read_text(encoding='utf-8'))
                sizes = next((values for label, values in detail.get('opts', []) if SIZE_LABEL.match(label)), [])
                if sizes:
                    product['sizes'] = sizes
            products.setdefault(product['u'], (product, set()))[1].add(category['name'])
            for index in product.get('s', []):
                if 0 <= index < len(category['subs']):
                    products[product['u']][1].add(category['subs'][index]['name'])
            # The current Base44 snapshot has its own local artwork. New products use CCV images.
            for artwork in ('t', 'c', 'x'):
                product.pop(artwork, None)
        result[file.stem + '.json'] = category
    if not result or not products:
        raise ValueError('The catalogue is empty')
    brands, keywords, records = {}, {}, []
    found_in = collections.defaultdict(list)  # word in a description -> the rows of the products it describes
    image_prefix = '/Files/2/81000/81585/ProductPhotos/620x620/'
    for url, (p, tags) in sorted(products.items()):
        parsed = urlsplit(url)
        if parsed.scheme != 'https' or parsed.netloc != urlsplit(SHOP).netloc:
            raise ValueError('Catalogue contains a non-CCV product URL')
        # Preserve CCV's exact URL spelling, including encoded product-name characters.
        brand = brands.setdefault(p.get('b', ''), len(brands))
        tag_id = keywords.setdefault(' '.join(sorted(tags)), len(keywords))
        image = urlsplit(p.get('i', ''))
        photo = image.path.removeprefix(image_prefix) if image.netloc == parsed.netloc and image.path.startswith(image_prefix) else ''
        detail = details.get(url, {})
        code = html.unescape(detail.get('sku', ''))
        for word in set(words(re.sub('<[^>]+>', ' ', detail.get('desc', '')) + ' ' + detail.get('color', ''))) - set(words(p['n'] + ' ' + p.get('b', '') + ' ' + code)):
            if len(word) > 2 and word not in STOP:
                found_in[word].append(len(records))
        records.append([html.unescape(p['n']), brand, url[len(SHOP):], p['p'], p.get('w', 0), '', photo, tag_id, code])
    # The descriptions are a file of their own, fetched after the names and codes. Its row numbers only fit the
    # search.json with the same "at".
    at = '%08x' % zlib.crc32('\n'.join(r[2] for r in records).encode())
    result['search-text.json'] = {'v': 1, 'at': at, 'w': {word: packed(found_in[word]) for word in sorted(found_in)}}
    result['search.json'] = {'v': 1, 'at': at, 'shop': SHOP, 'img': SHOP + image_prefix, 'thumb': '',
                             'br': list(brands), 'kw': list(keywords), 'd': records}
    target = root / 'catalog'
    target.mkdir(exist_ok=True)
    for name, value in result.items():
        dest = target / name
        temp = dest.with_suffix('.tmp')
        temp.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        temp.replace(dest)
    return len(products), len(result) - 2


if __name__ == '__main__':
    products, categories = export_catalogue(ROOT)
    print(f'Published {products} products in {categories} categories and the search index.')
