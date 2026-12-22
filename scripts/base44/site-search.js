// The site's search: product name, brand, category, product code (type number) and description.
// Served as /site-search.js on sskeurope.com. The header search and the "Zoek in deze categorie" filter both use it.
// The index comes from scripts/export_storefront_catalog.py and is only fetched once a visitor searches.
(function () {
  const FEED = 'https://scottprins32-hub.github.io/SSK-website/catalog/';
  const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.]+/g, ' ').trim();
  const positionTerms = /\b(?:midveld|middenveld|linksveld|rechtsveld|left\s*field|right\s*field|cent(?:er|re)\s*field|buitenveld)\b/g;
  const key = t => norm(t).replace(positionTerms, 'outfield');
  // "NB 183", "nb-183" and "NB183" are the same code.
  const tight = t => norm(t).replace(/[^a-z0-9]/g, '');
  const split = t => t.split(' ').filter(Boolean);
  const synonyms = { glove: 'handschoen', gloves: 'handschoen', bat: 'knuppel', bats: 'knuppel', cleats: 'schoenen', broek: 'pants', helm: 'helmet', shirt: 'jersey', rugzak: 'backpack', cap: 'pet' };
  let items = null, at = '', text = null, loading = null, state = 0;

  function index(products) {
    return products.map(p => ({ ...p, nameKey: key(p.name), tightName: tight(p.name),
      primary: key(p.brand + ' ' + p.name + ' ' + decode(new URL(p.url).pathname)),
      keywords: key(p.keywords), codeKey: norm(p.code), tightCode: tight(p.code) }));
  }
  function decode(path) { try { return decodeURIComponent(path); } catch { return path; } }
  function records(c, clean) {
    if (Array.isArray(c)) return c;
    return c.d.map(r => ({ name: clean(r[0]), brand: c.br[r[1]], url: c.shop + r[2], price: r[3], was: r[4] || null,
      thumbnail: r[5] ? c.thumb + r[5] : null, image: r[6] ? c.img + r[6] : null, keywords: c.kw[r[7]], code: r[8] || '' }));
  }
  function use(c, clean) { items = index(records(c, clean || (t => t))); at = c.at || ''; text = null; state++; }
  function useText(c) { if (items && at && c.at === at) { text = c.w; unpacked.clear(); state++; } }

  // The rows a description word belongs to; see packed() in export_storefront_catalog.py.
  const unpacked = new Map();
  function rows(word) {
    if (!unpacked.has(word)) {
      const out = []; let row = -1;
      for (const part of text[word].split(',')) {
        const [gap, run] = part.split('*');
        row += parseInt(gap, 36) + 1; out.push(row);
        for (let k = run ? parseInt(run, 36) : 0; k > 0; k--) out.push(++row);
      }
      unpacked.set(word, out);
    }
    return unpacked.get(word);
  }
  // A description matches from the start of a word: "water" finds "waterdicht", "eer" does not find "leer".
  function described(q) {
    if (!text) return null;
    const all = Object.keys(text);
    return q.map(w => { const hit = new Set(), start = w.replace(/[^a-z0-9]/g, '');
      if (start.length > 2) for (const word of all) if (word.startsWith(start)) for (const row of rows(word)) hit.add(row);
      return hit; });
  }
  const near = (a, b) => {
    if (a.length < 4 || a.length > 28 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    return a.length === b.length ? a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
      : a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  };
  // What counts as typing a code: at least three characters with a digit in them, and not a plain size such as 12.5.
  const asCode = raw => { const c = tight(raw); return c.length > 2 && /\d/.test(c) && !/^\s*\d+[.,]\d+\s*["″”]?\s*$/.test(raw) ? c : ''; };

  // Best matches first: the exact code, the exact name, the start of a code, names, the rest of a code, categories,
  // and last the descriptions. "hit" says why a product is there when its name does not show it.
  function find(raw) {
    const wanted = key(raw), q = split(wanted), code = asCode(raw), mixed = /[a-z]/.test(code) && code.length > 3;
    if (!q.length || !items) return [];
    const groups = [[], [], [], [], [], [], []], words = described(q);
    items.forEach((p, row) => {
      const inName = q.every(w => p.primary.includes(w)), named = !p.tightCode || p.tightName.includes(p.tightCode);
      const byCode = () => ({ ...p, hit: named ? '' : 'code' });
      if (p.tightCode && tight(raw) === p.tightCode) groups[0].push(byCode());
      else if (p.nameKey === wanted) groups[1].push(p);
      else if (code && p.tightCode.startsWith(code)) groups[2].push(byCode());
      else if (inName) groups[3].push(p);
      else if (q.every(w => p.primary.includes(w) || p.codeKey.includes(w)) || (code && p.tightCode.includes(code)) || (mixed && p.tightName.includes(code))) groups[4].push(byCode());
      else if (q.every(w => p.primary.includes(w) || p.codeKey.includes(w) || p.keywords.includes(w))) groups[5].push(p);
      else if (words && q.every((w, k) => words[k].has(row) || p.primary.includes(w) || p.codeKey.includes(w) || p.keywords.includes(w))) groups[6].push({ ...p, hit: 'text' });
    });
    // Among descriptions, a product whose own name or category holds more of the words comes first.
    const own = p => q.filter(w => p.primary.includes(w) || p.keywords.includes(w)).length;
    groups[6].sort((a, b) => own(b) - own(a));
    const found = groups.flat();
    if (found.length || q.length > 6) return found;
    return items.filter(p => { const hay = p.primary + ' ' + p.keywords;
      return q.every(w => hay.includes(w) || (synonyms[w] && hay.includes(synonyms[w])) || hay.split(' ').some(x => near(w, x))); });
  }

  // For the filter on a category page: which of its products match. Names and codes; descriptions only when those give nothing.
  let memo = {};
  function within(raw, product, products) {
    if (memo.raw !== raw || memo.state !== state || memo.products !== products) {
      const q = split(String(raw).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' '));
      const set = new Set(products.filter(p => q.every(w => p.key.includes(w))));
      const hits = new Map(find(raw).map(p => [p.url, p.hit]));
      const add = kind => { for (const p of products) if (hits.has(p.u) && hits.get(p.u) === kind) set.add(p); };
      add('code');
      if (!set.size) { add(''); add(undefined); }
      if (!set.size) add('text');
      memo = { raw, state, products, set };
    }
    return memo.set.has(product);
  }

  function json(url, ms) { return fetch(url, { signal: AbortSignal.timeout(ms) }).then(r => { if (!r.ok) throw new Error(url); return r.json(); }); }
  // ready(changed): fetch the index once, and call changed() when names and codes are there and again when the descriptions are.
  const waiting = [];
  function ready(changed) {
    if (changed) waiting.push(changed);
    const tell = () => waiting.forEach(fn => fn());
    if (loading) { if (items && changed) changed(); return loading; }
    const clean = t => window.SSKCatalog ? window.SSKCatalog.clean(t) : t;
    loading = json(FEED + 'search.json', 2500).catch(() => json('/catalog-search.json', 15000)).then(c => { use(c, clean); tell(); });
    loading.then(() => json(FEED + 'search-text.json', 15000)).then(c => { useText(c); tell(); }).catch(() => {});
    return loading;
  }
  const api = { ready, find, within, use, useText, tight, get items() { return items; } };
  if (typeof window !== 'undefined') window.SSKSearch = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
