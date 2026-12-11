"""Publish the same CCV catalogue to the Base44 storefront and its search."""

import html
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

from fetch_products import key_of, pid

ROOT = Path(__file__).resolve().parents[1]
SHOP = 'https://sskeurope.ccvshop.nl'
SIZE_LABEL = re.compile(r'^(?:maat|maten|sizes?|japanse maat)\b', re.I)


def export_catalogue(root):
    result = {}
    products = {}
    for file in sorted((root / 'src' / 'catalog').glob('*.json')):
        category = json.loads(file.read_text(encoding='utf-8'))
        for product in category['products']:
            record = root / 'product' / 'd' / f"{pid(key_of(product['u']))}.json"
            if record.is_file():
                detail = json.loads(record.read_text(encoding='utf-8'))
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
        records.append([html.unescape(p['n']), brand, url[len(SHOP):], p['p'], p.get('w', 0), '', photo, tag_id])
    result['search.json'] = {'v': 1, 'shop': SHOP, 'img': SHOP + image_prefix, 'thumb': '',
                             'br': list(brands), 'kw': list(keywords), 'd': records}
    target = root / 'catalog'
    target.mkdir(exist_ok=True)
    for name, value in result.items():
        dest = target / name
        temp = dest.with_suffix('.tmp')
        temp.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        temp.replace(dest)
    return len(products), len(result) - 1


if __name__ == '__main__':
    products, categories = export_catalogue(ROOT)
    print(f'Published {products} products in {categories} categories and the search index.')
