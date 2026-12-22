import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const file = path => new URL('../../' + path, import.meta.url);
const module = { exports: {} };
vm.runInThisContext(`(function (module) {${readFileSync(file('scripts/base44/site-search.js'), 'utf8')}\n})`)(module);
const search = module.exports;
const { connectSearch } = await import('../base44/site-search-pages.js');

const row = (name, brand, path, code, kw = 0) => [name, brand, path, 10, 0, '', '', kw, code];
const names = { v: 1, at: 'x', shop: 'https://shop', img: '', thumb: '', br: ['SSK', 'Champro', ''], kw: ['Tassen', 'Handschoenen'], d: [
  row('SSK ProEdge Ball Bag Black/White', 0, '/Bag-Black', 'EBH2012-9010'),
  row('SSK ProEdge Ball Bag Navy/White', 0, '/Bag-Navy', 'EBH2012-7010'),
  row("NB183 - Champro Screen", 1, '/NB183', 'NB183'),
  row('SSK Advanced 12.5" Outfield Glove', 0, '/Glove', 'ANT125-9047', 1),
  row('Champro Deluxe Bag', 1, '/Deluxe', 'E7'),
] };
const text = { v: 1, at: 'x', w: { waterdichte: '4', leer: '0*1,1', eerste: '2' } };  // rows 4 / 0,1,3 / 2
const found = q => search.find(q).map(p => p.url.slice(12));

test('a code is found whole, in part, and however its dashes and spaces are typed', () => {
  search.use(names); search.useText(text);
  for (const q of ['EBH2012-9010', 'ebh2012 9010', 'EBH20129010', 'ebh2012-90']) assert.deepEqual(found(q), ['/Bag-Black'], q);
  assert.deepEqual(found('EBH2012'), ['/Bag-Black', '/Bag-Navy']);
  assert.deepEqual(found('ssk 9010'), ['/Bag-Black']);
  assert.deepEqual(found('nb 183'), ['/NB183']);
  assert.equal(search.find('EBH2012')[0].hit, 'code');
  assert.equal(search.find('NB183')[0].hit, '');   // its name already shows the code
});

test('names still come first and a size is not taken for a code', () => {
  assert.equal(found('12.5')[0], '/Glove');
  assert.equal(search.find('12.5')[0].hit, undefined);
  assert.deepEqual(found('ball bag'), ['/Bag-Black', '/Bag-Navy']);
  assert.deepEqual(found('handschoenen'), ['/Glove']);
});

test('descriptions are searched from the start of a word and marked as such', () => {
  assert.deepEqual(search.find('waterdicht').map(p => [p.url.slice(12), p.hit]), [['/Deluxe', 'text']]);
  assert.deepEqual(found('leer').sort(), ['/Bag-Black', '/Bag-Navy', '/Glove']);
  assert.deepEqual(found('glove leer'), ['/Glove']);
});

test('descriptions that belong to another catalogue are ignored', () => {
  search.use(names); search.useText({ ...text, at: 'y' });
  assert.deepEqual(found('waterdicht'), []);
  search.useText(text);
});

test('the category filter matches names and codes, and descriptions only when those give nothing', () => {
  const products = names.d.map(r => ({ u: names.shop + r[2], key: r[0].toLowerCase() }));
  const kept = q => products.filter(p => search.within(q, p, products)).map(p => p.u.slice(12));
  assert.deepEqual(kept('ebh2012'), ['/Bag-Black', '/Bag-Navy']);
  assert.deepEqual(kept('bag'), ['/Bag-Black', '/Bag-Navy', '/Deluxe']);
  assert.deepEqual(kept('waterdicht'), ['/Deluxe']);
  assert.deepEqual(kept('zzzz'), []);
});

test('the published index holds a code for every product and rows that exist', () => {
  const c = JSON.parse(readFileSync(file('catalog/search.json'))), t = JSON.parse(readFileSync(file('catalog/search-text.json')));
  assert.equal(c.at, t.at);
  assert.ok(c.d.filter(r => r[8]).length > c.d.length * .95);
  const first = c.d.find(r => /\d{4}/.test(r[8]));
  search.use(c); search.useText(t);
  assert.equal(search.find(first[8])[0].url, c.shop + first[2]);
});

test('a page whose search code changed stops the build', () => {
  assert.throws(() => connectSearch('<head></head> function loadCatalogue() {', '/x/'), /Search on \/x\//);
  assert.equal(connectSearch('<p>no search</p>', '/x/'), '<p>no search</p>');
});
