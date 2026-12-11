import assert from 'node:assert/strict';
import test from 'node:test';
import { launchRedirect, prepareLaunchDocument } from '../base44/storefront-launch.js';

const site = 'https://sskeurope.com';

test('clean configurator URLs retain input without redirecting teamwear to a draft', () => {
  assert.equal(launchRedirect(new URL(site + '/ontwerp/handschoen/?lang=nl&step=2&shop=ssk'), {}).href,
    'https://ssk-glove-configurator-da8db964.base44.app/?lang=nl&step=2');
  assert.equal(launchRedirect(new URL(site + '/ontwerp/tas'), {}).href,
    'https://ssk-bag-configurator-f065396e.base44.app/');
  assert.equal(launchRedirect(new URL(site + '/ontwerp/teamkleding/'), {}).href, site + '/configurators/#teamkleding');
});

test('shop redirects retain encoded product names and checkout query parameters', () => {
  const legacy = { '/old': 'https://sskeurope.ccvshop.nl/naam%2520%26%2F.html?v=1' };
  assert.equal(launchRedirect(new URL(site + '/old?lng=nl&v=2&extra=a&extra=b'), legacy).href,
    'https://sskeurope.ccvshop.nl/naam%2520%26%2F.html?v=1&lng=nl&extra=a&extra=b');
  assert.equal(launchRedirect(new URL(site + '/website/index.php?Show=WebShopBasket'), {}).href,
    'https://sskeurope.ccvshop.nl/website/index.php?Show=WebShopBasket');
  assert.equal(launchRedirect(new URL(site + '/old'), { '/old': 'https://other.invalid/' }), null);
  assert.equal(launchRedirect(new URL(site + '/website/index.php?Show=Other'), {}), null);
});

test('public destinations remove the draft configurator and keep photos on the media host', () => {
  const config = { ccv: { origin: 'https://sskeurope.ccvshop.nl', mediaOrigin: 'https://sskeurope.ccvshop.nl' },
    configurators: { gloves: { status: 'live' }, bags: { reviewUrl: 'https://app.base44.com/editor' },
      teamwear: { status: 'live', url: 'https://draft.example/' } }, site: {} };
  const body = `<head></head><body><a href="https://sskeurope.ccvshop.nl/test">Product</a><script>window.SSK_INTEGRATIONS=${JSON.stringify(config)};</script><div class="custom-visual"><span></span></div></body>`;
  const result = prepareLaunchDocument(body, '/configurators/');
  const actual = JSON.parse(result.match(/window\.SSK_INTEGRATIONS=(.*?);<\/script>/)[1]);
  assert.equal(actual.ccv.origin, 'https://sskeurope.ccvshop.nl');
  assert.equal(actual.ccv.mediaOrigin, 'https://sskeurope.ccvshop.nl');
  assert.equal(actual.configurators.teamwear.status, 'coming-soon');
  assert.doesNotMatch(result, /draft\.example|app\.base44\.com\/editor/);
  assert.match(result, /Coming Soon/);
  assert.match(result, /href="https:\/\/sskeurope\.ccvshop\.nl\/test"/);
});
