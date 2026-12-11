"""Publish public, read-only CCV stock snapshots for the SSK storefront."""

import argparse
import datetime as dt
import hashlib
import hmac
import json
import os
from pathlib import Path
import time
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urlencode, urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

from fetch_products import pid

SHOP = 'https://sskeurope.ccvshop.nl'
PUBLIC_DOMAINS = {'sskeurope.ccvshop.nl', 'shop.sskeurope.com'}
COLLECTION = '/api/rest/v1/products/'
SHARDS = '0123456789abcdef'
ROOT = Path(__file__).resolve().parents[1]


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def stock_label(stock, rule):
    if not isinstance(stock, (int, float)) or isinstance(stock, bool):
        return 'unknown'
    if stock > 0:
        return 'in_stock'
    return {'allow': 'backorder', 'disallow': 'out_of_stock'}.get(rule, 'check_delivery')


def product_stock(product):
    active = product.get('is_active')
    if not isinstance(active, bool):
        raise ValueError('CCV did not return the product activity flag')
    if not active or product.get('show_order_button') in {'N', 'QUOTATION'}:
        return {'state': 'not_orderable', 'variants': []}
    enabled = product.get('stockenabled') is True
    rule = product.get('ordering_without_stock')
    shared_stock = product.get('stock') if enabled else None
    combinations = product.get('attributecombinations') or {}
    if not isinstance(combinations, dict) or not isinstance(combinations.get('collection', []), list):
        raise ValueError('CCV returned an unrecognized attribute collection')
    if combinations.get('href') and 'collection' not in combinations:
        raise ValueError('CCV did not expand the attribute combinations')
    if combinations.get('next'):
        raise ValueError('CCV returned only part of an expanded attribute collection')
    variants = []
    for variant in combinations.get('collection', []):
        if variant.get('active') is not True:
            continue
        choices = [
            [item['attribute']['name'].strip(), item['attribute_value']['name'].strip()]
            for item in variant.get('combination', [])
        ]
        if not choices or any(not label or not value for label, value in choices):
            raise ValueError('CCV returned a variant without usable attribute names')
        if len({label for label, _ in choices}) != len(choices):
            raise ValueError('CCV returned duplicate attribute names in one combination')
        variant_rule = variant.get('ordering_without_stock')
        if variant_rule == 'global_setting':
            variant_rule = rule
        amount = variant.get('stock') if product.get('stocktype') == 'Attribute' and enabled else shared_stock
        variants.append({'choices': sorted(choices), 'state': stock_label(amount, variant_rule)})
    state = 'unknown' if product.get('stocktype') == 'Attribute' else stock_label(shared_stock, rule)
    if product.get('can_be_ordered') is False and not variants:
        state = 'not_orderable'
    return {'state': state, 'variants': sorted(variants, key=lambda variant: variant['choices'])}


def get_response(opener, path, key, secret):
    for attempt in range(4):
        stamp = dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
        signature = hmac.new(secret.encode(), f'{key}|GET|{path}||{stamp}'.encode(), hashlib.sha512).hexdigest()
        req = Request(SHOP + path, headers={
            'x-public': key, 'x-date': stamp, 'x-hash': signature,
            'Accept': 'application/json', 'Accept-Language': 'nl',
        })
        try:
            with opener.open(req, timeout=30) as response:
                return json.load(response)
        except HTTPError as error:
            if error.code not in {429, 500, 502, 503, 504} or attempt == 3:
                raise RuntimeError(f'CCV catalogue returned HTTP {error.code}') from None
            retry = error.headers.get('Retry-After', '')
            time.sleep(min(int(retry), 60) if retry.isdecimal() else 2 ** (attempt + 1))
        except URLError:
            if attempt == 3:
                raise RuntimeError('CCV catalogue could not be reached') from None
            time.sleep(2 ** (attempt + 1))


def collection_path(next_link, previous_path, expected_path):
    next_url = urlsplit(urljoin(SHOP + previous_path, next_link))
    if next_url.scheme != 'https' or next_url.netloc != urlsplit(SHOP).netloc or next_url.path != expected_path:
        raise RuntimeError('CCV catalogue returned an unexpected continuation URL')
    return next_url.path + ('?' + next_url.query if next_url.query else '')


def supplement_combinations(product, opener, key, secret):
    expanded = product.get('attributecombinations') or {}
    if not isinstance(expanded, dict) or product.get('is_active') is not True or product.get('show_order_button') in {'N', 'QUOTATION'}:
        return product
    partial = expanded.get('next') or (expanded.get('href') and 'collection' not in expanded)
    missing_stock = product.get('stockenabled') is True and product.get('stocktype') == 'Attribute' and not expanded.get('collection')
    if not partial and not missing_stock:
        return product
    base = f"{COLLECTION}{product['id']}/attributecombinations/"
    path = base + '?size=100'
    seen = set()
    rows = []
    while path:
        if path in seen or len(seen) >= 500:
            raise RuntimeError('CCV attribute pagination did not terminate')
        seen.add(path)
        page = get_response(opener, path, key, secret)
        items = page.get('items')
        if not isinstance(items, list):
            raise ValueError('CCV did not return an attribute combination list')
        rows.extend(items)
        next_link = page.get('next')
        path = collection_path(next_link, path, base) if next_link else None
    return {**product, 'attributecombinations': {'collection': rows}}


def catalogue(key, secret):
    opener = build_opener(NoRedirect())
    path = COLLECTION + '?' + urlencode({'active': 'true', 'size': 100, 'expand': 'attributecombinations', 'orderby': 'id'})
    visited = set()
    ids = set()
    while path:
        if path in visited or len(visited) >= 500:
            raise RuntimeError('CCV catalogue pagination did not terminate')
        visited.add(path)
        page = get_response(opener, path, key, secret)
        items = page.get('items')
        if not isinstance(items, list):
            raise RuntimeError('CCV catalogue did not return a product list')
        for product in items:
            ident = product.get('id')
            if not isinstance(ident, int) or ident in ids:
                raise RuntimeError('CCV catalogue did not return unique product IDs')
            ids.add(ident)
            yield supplement_combinations(product, opener, key, secret)
        if len(visited) % 10 == 0:
            print(f'CCV: {len(ids)} products read across {len(visited)} pages.', flush=True)
        next_link = page.get('next')
        if not next_link:
            break
        path = collection_path(next_link, path, COLLECTION)
    expected = page.get('total')
    if not ids or (isinstance(expected, int) and expected != len(ids)):
        raise RuntimeError('CCV catalogue appears incomplete')


def make_shards(products, timestamp):
    shards = {name: {'at': timestamp, 'products': {}} for name in SHARDS}
    used = set()
    for product in products:
        url = urlsplit(urljoin(SHOP, product.get('deeplink') or ''))
        if url.scheme != 'https' or url.netloc not in PUBLIC_DOMAINS or url.path == '/':
            raise ValueError('CCV did not return a public product page URL')
        key = pid(unquote(url.path.lstrip('/')))
        if key in used:
            raise ValueError('CCV returned two products for the same storefront URL')
        used.add(key)
        shards[SHARDS[int(key[-1], 36) % len(SHARDS)]]['products'][key] = product_stock(product)
    if not used:
        raise ValueError('No CCV stock records were built')
    return shards


def write_shards(shards, directory):
    directory.mkdir(parents=True, exist_ok=True)
    for name, shard in shards.items():
        destination = directory / f'{name}.json'
        temporary = destination.with_suffix('.tmp')
        temporary.write_text(json.dumps(shard, ensure_ascii=False, sort_keys=True, separators=(',', ':')), encoding='utf-8')
        temporary.replace(destination)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT / 'inventory')
    args = parser.parse_args()
    key, secret = os.environ.get('CCV_CATALOG_API_KEY'), os.environ.get('CCV_CATALOG_API_SECRET')
    if not key or not secret:
        parser.error('Configure the read-only CCV_CATALOG_API_KEY and CCV_CATALOG_API_SECRET secrets first.')
    now = dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
    shards = make_shards(catalogue(key, secret), now)
    write_shards(shards, args.output)
    print(f"CCV stock refreshed for {sum(len(s['products']) for s in shards.values())} products.")


if __name__ == '__main__':
    main()
