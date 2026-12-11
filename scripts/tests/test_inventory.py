import datetime as dt
import hashlib
import hmac
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from sync_ccv_inventory import catalogue, get_response, make_shards, product_stock, write_shards


def product(**extra):
    return {
        'id': 42, 'is_active': True, 'show_order_button': 'Y', 'can_be_ordered': True,
        'deeplink': 'https://sskeurope.ccvshop.nl/Test-Product', 'stockenabled': True,
        'stocktype': 'Attribute', 'stock': None, 'ordering_without_stock': 'disallow',
        'attributecombinations': {'collection': [
            {'active': True, 'stock': 3, 'ordering_without_stock': 'global_setting', 'combination': choices('M')},
            {'active': True, 'stock': 0, 'ordering_without_stock': 'global_setting', 'combination': choices('L')},
            {'active': True, 'stock': 0, 'ordering_without_stock': 'allow', 'combination': choices('XL')},
            {'active': False, 'stock': 4, 'ordering_without_stock': 'allow', 'combination': choices('XXL')},
        ]}, **extra,
    }


def choices(size):
    return [
        {'attribute': {'name': 'Maat'}, 'attribute_value': {'name': size}},
        {'attribute': {'name': 'Kleur'}, 'attribute_value': {'name': 'Zwart'}},
    ]


class InventoryTest(unittest.TestCase):
    def test_variant_stock_and_backorders(self):
        item = product_stock(product())
        self.assertEqual({'M': 'in_stock', 'L': 'out_of_stock', 'XL': 'backorder'}, {
            dict(v['choices'])['Maat']: v['state'] for v in item['variants']
        })
        self.assertEqual(product_stock(product(show_order_button='N'))['state'], 'not_orderable')
        self.assertEqual(product_stock(product(is_active=False))['state'], 'not_orderable')
        self.assertEqual(product_stock(product(stockenabled=False))['variants'][0]['state'], 'unknown')
        self.assertTrue(all(v['state'] == 'in_stock' for v in product_stock(product(stocktype='Product', stock=2))['variants']))

    def test_missing_or_incomplete_attributes_never_published(self):
        for attribute_data in ({'href': '/products/42/attributecombinations'}, {'collection': [1], 'next': 'next'}):
            with self.assertRaises(ValueError):
                product_stock(product(attributecombinations=attribute_data))
        self.assertEqual({'state': 'unknown', 'variants': []}, product_stock(product(attributecombinations={'collection': []}, stock=3)))
        with self.assertRaisesRegex(ValueError, 'activity flag'):
            product_stock(product(is_active=None))

    def test_reads_authoritative_variant_rows_when_product_expansion_is_empty(self):
        rows = product()['attributecombinations']['collection']
        responses = [dict(items=[product(attributecombinations={'collection': []})]),
                     dict(items=rows[:2], next='/api/rest/v1/products/42/attributecombinations/?start=2'),
                     dict(items=rows[2:])]
        with patch('sync_ccv_inventory.get_response', side_effect=responses) as send:
            result = list(catalogue('key', 'secret'))[0]
        self.assertEqual(send.call_args_list[1].args[1], '/api/rest/v1/products/42/attributecombinations/?size=100')
        self.assertEqual(result['attributecombinations']['collection'], rows)

    def test_pagination_requires_same_api_and_unique_complete_products(self):
        responses = [dict(items=[product()], next='/api/rest/v1/products/?start=1', total=2),
                     dict(items=[product(id=43)], total=2)]
        with patch('sync_ccv_inventory.get_response', side_effect=responses) as send:
            self.assertEqual([42, 43], [p['id'] for p in catalogue('key', 'secret')])
            self.assertIn('expand=attributecombinations', send.call_args_list[0].args[1])
            self.assertEqual('/api/rest/v1/products/?start=1', send.call_args_list[1].args[1])
        with patch('sync_ccv_inventory.get_response', return_value=dict(items=[product()], next='https://other.invalid/api/rest/v1/products/')):
            with self.assertRaisesRegex(RuntimeError, 'continuation'):
                list(catalogue('key', 'secret'))

    def test_signature_covers_the_exact_query(self):
        class Opener:
            def open(self, request, timeout):
                self.request = request
                return io.BytesIO(b'{"items": []}')

        opener = Opener()
        path = '/api/rest/v1/products/?start=1&size=100'
        self.assertEqual({'items': []}, get_response(opener, path, 'test-key', 'fixture-secret'))
        header = opener.request.get_header('X-date')
        dt.datetime.fromisoformat(header)
        signature = hmac.new(b'fixture-secret', f'test-key|GET|{path}||{header}'.encode(), hashlib.sha512).hexdigest()
        self.assertEqual(signature, opener.request.get_header('X-hash'))

    def test_snapshot_contains_no_internal_data(self):
        stamp = '2026-12-11T12:00:00+00:00'
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory)
            write_shards(make_shards([product(stocklocation='Private', supplier={'name': 'Private'})], stamp), target)
            snapshots = [json.loads(p.read_text()) for p in target.glob('*.json')]
            self.assertEqual(len(snapshots), 16)
            self.assertEqual(sum(len(s['products']) for s in snapshots), 1)
            self.assertNotIn('Private', json.dumps(snapshots))
            self.assertTrue(all(s['at'] == stamp for s in snapshots))


if __name__ == '__main__':
    unittest.main()
