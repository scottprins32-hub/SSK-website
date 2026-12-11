// Imported by the Base44 storefront document builder and legacy routes.
export const SITE_ORIGIN = 'https://sskeurope.com';
const LEGACY_SHOP = 'https://sskeurope.ccvshop.nl';
const BRANDED_SHOP = 'https://shop.sskeurope.com';
// Switch after CCV serves the branded domain over HTTPS and checkout is verified there.
export const SHOP_ORIGIN = LEGACY_SHOP;
const PREVIEW_SITE = 'https://ssk-europe-website-f48a1ecd.base44.app';
const FEED = 'https://scottprins32-hub.github.io/SSK-website/';
const PATHS = {
  gloves: '/ontwerp/handschoen/',
  bags: '/ontwerp/tas/',
  teamwear: '/ontwerp/teamkleding/',
};
const DESTINATIONS = {
  [PATHS.gloves]: 'https://ssk-glove-configurator-da8db964.base44.app/',
  [PATHS.bags]: 'https://ssk-bag-configurator-f065396e.base44.app/',
};
const commerceActions = new Set(['WebShopBasket', 'WebShopOneStepCheckout', 'WebShopUserLogin', 'Search']);
const ribbon = '<span class="ssk-coming-soon">Coming Soon</span>';
const ribbonStyles = '<style>.custom-visual:has(.ssk-coming-soon){position:relative;overflow:hidden}.ssk-coming-soon{position:absolute;z-index:2;inset:auto -12% 43%;padding:10px 0;transform:rotate(-13deg);background:#c8102e;color:white;font:800 16px/1.2 Barlow,sans-serif;letter-spacing:.13em;text-align:center;text-transform:uppercase;pointer-events:none}</style>';

export function launchRedirect(incoming, legacy) {
  const path = incoming.pathname.replace(/\/?$/, '/');
  if (path === PATHS.teamwear) return new URL('/configurators/#teamkleding', incoming.origin);
  if (Object.hasOwn(DESTINATIONS, path)) {
    const target = new URL(DESTINATIONS[path]);
    target.search = incoming.search;
    if (path === PATHS.gloves) {
      target.searchParams.delete('shop');
      if (SHOP_ORIGIN === BRANDED_SHOP && ['sskeurope.com','www.sskeurope.com'].includes(incoming.hostname)) {
        target.searchParams.set('shop', 'ssk');
      }
    }
    return target;
  }
  if (incoming.pathname === '/website/index.php' && commerceActions.has(incoming.searchParams.get('Show'))) {
    return new URL(incoming.pathname + incoming.search, SHOP_ORIGIN);
  }
  if (!Object.hasOwn(legacy, incoming.pathname)) return null;
  const previous = new URL(legacy[incoming.pathname]);
  if (previous.origin !== LEGACY_SHOP) return null;
  const target = new URL(SHOP_ORIGIN);
  target.pathname = previous.pathname;
  target.search = previous.search;
  target.hash = previous.hash;
  for (const [name, value] of incoming.searchParams) if (!previous.searchParams.has(name)) target.searchParams.append(name, value);
  return target;
}

export function prepareLaunchDocument(html, path) {
  html = html.replace(/window\.SSK_INTEGRATIONS=(\{[^\n]+\});/, (_, json) => {
    const config = JSON.parse(json);
    config.ccv.origin = SHOP_ORIGIN;
    config.site = { origin: SITE_ORIGIN };
    config.configurators.gloves.url = PATHS.gloves;
    config.configurators.bags = { status: 'live', url: PATHS.bags, orderMode: 'specification' };
    config.configurators.teamwear = { status: 'coming-soon', url: PATHS.teamwear };
    return `window.SSK_INTEGRATIONS=${JSON.stringify(config)};`;
  })
    .replace("return item.status === 'live' ? item.url : root + 'configurators/#' + anchors[key];", "return item.url ? new URL(item.url, location.origin).href : root + 'configurators/#' + anchors[key];")
    .replaceAll(PREVIEW_SITE, SITE_ORIGIN)
    .replace(/((?:href|action)=["'])https:\/\/sskeurope\.ccvshop\.nl(?=\/)/g, `$1${SHOP_ORIGIN}`)
    .replace("fetch(S.ROOT + 'catalog-search.json')", `fetch(${JSON.stringify(FEED + 'catalog/search.json')}, {signal: AbortSignal.timeout(2500)})\n        .then(response => response.ok ? response : fetch(S.ROOT + 'catalog-search.json'), () => fetch(S.ROOT + 'catalog-search.json'))`);

  if (path === '/configurators/') {
    html = html.replace('<div class="custom-visual"><span', `<div class="custom-visual">\${key === 'teamwear' ? '${ribbon}' : ''}<span`)
      .replace("'Offerte op maat' : 'Op aanvraag'", "'Offerte op maat' : key === 'teamwear' ? 'Binnenkort' : 'Op aanvraag'")
      .replace('Stel jullie tenue samen met clublogo, namen en nummers. Vraag daarna een offerte aan bij SSK Europe.', 'Binnenkort stel je hier jullie tenue samen met clublogo, namen en nummers.')
      .replace('Je ontwerp opent in een nieuw tabblad. De webshop blijft geopend.', 'De handschoen- en tasconfigurator openen in een nieuw tabblad.')
      .replace('</head>', ribbonStyles + '</head>');
  }
  if (path === '/clubkleding/' || path === '/kleding/') {
    html = html.replaceAll('Ontwerp jullie teamkleding', 'Teamkledingconfigurator · Coming Soon')
      .replace('Jullie logo, namen en nummers. Stel het tenue samen en vraag een offerte aan.', 'Binnenkort stel je hier jullie eigen tenue samen.');
  }
  const slug = path.slice(1, -1);
  if (/^[a-z-]+$/.test(slug) && html.includes('C = window.CAT;')) {
    const start = '(function () {\n  const S = window.SSK, U = window.UI, C = window.CAT;';
    html = html.replace(start, `(async function () {
  const S = window.SSK, U = window.UI;
  let C = window.CAT;
  try {
    const response = await fetch(${JSON.stringify(FEED + 'catalog/' + slug + '.json')}, {signal: AbortSignal.timeout(1200)});
    if (response.ok) {
      const catalog = await response.json();
      if (catalog.slug === C.slug && Array.isArray(catalog.products) && catalog.products.length && Array.isArray(catalog.subs)) {
        const artwork = new Map(C.products.map(p => [p.u, p]));
        const products = catalog.products.map(p => {
          const previous = artwork.get(p.u);
          if (!previous || previous.i !== p.i) return p;
          return {...p, t: previous.t, c: previous.c, x: previous.x};
        });
        C = {...catalog, products};
      }
    }
  } catch { /* The HTML includes the last catalogue downloaded when the site was built. */ }`);
  }
  if (path === '/product/') {
    html = html.replace('window.PKEY = k;', 'window.PKEY = k; window.SSK_PRODUCT_ID = k ? pid(k) : null;')
      .replace("const av = d.av === 1 ?", "const av = d.opts?.length || !d.ts || Date.now()/1000-d.ts>86400 ? ['', '', ''] : d.av === 1 ?")
      .replace('Op voorraad binnen 3–5 werkdagen in huis</b>', 'Levertijd en voorraad in de webshop</b>')
      .replace('</body>', '<script defer src="/stock-availability.js"></script></body>');
  }
  return html;
}
