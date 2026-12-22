// Build step on Base44 (src/lib/site-search-pages.js, called last in storefront-document.js): connects the header search and
// the category filter of every page to /site-search.js. An anchor that is gone stops the build instead of dropping the search.
export const SEARCH_VERSION = '20261222-1';

export function connectSearch(html, path) {
  const swap = (from, to) => {   // exactly one place
    if (html.split(from).length !== 2) throw new Error(`Search on ${path}: expected one ${from.slice(0, 60)}`);
    html = html.replace(from, () => to);
  };
  const between = (start, end, to) => {
    const a = html.indexOf(start), b = html.indexOf(end, a);
    if (a < 0 || b < 0 || html.indexOf(start, a + 1) >= 0) throw new Error(`Search on ${path}: ${start.trim().slice(0, 60)}`);
    html = html.slice(0, a) + to + html.slice(b);
  };
  if (html.includes('function loadCatalogue() {')) {
    between('    function loadCatalogue() {', '    function productRow(product, highlight) {', `    function loadCatalogue() {
      if (request) return;
      request = SSKSearch.ready(() => {
        items = SSKSearch.items;
        if (!box.hidden && inp.value.trim()) render(opts[act]?.getAttribute('href'));
      }).catch(() => {
        loadFailed = true;
        if (!box.hidden && inp.value.trim()) render(opts[act]?.getAttribute('href'));
      });
    }

`);
    swap('<small>${esc(product.brand)}</small>', "<small>${esc(product.brand)}${product.hit === 'code' ? `<span class=\"sg-code\">${esc(product.code)}</span>` : product.hit === 'text' ? '<span class=\"sg-why\">In de omschrijving</span>' : ''}</small>");
    between('const groups = [[], [], []];', "if (cats.length) html += `<div class=\"sg-h\">Categorieën</div>`", 'const products = SSKSearch.find(raw);\n        ');
    swap('</head>', `<style>.sg-code,.sg-why{margin-left:8px;letter-spacing:.02em;text-transform:none;font-weight:600}.sg-code{font-family:var(--mono);font-size:11px;padding:2px 5px;border-radius:3px;background:rgb(200 16 46/12%);color:inherit}.sg-tx small{line-height:1.5}</style><script defer src="/site-search.js?v=${SEARCH_VERSION}"></script></head>`);
  }
  if (html.includes('window.CAT = ')) {
    swap("(!st.q || norm(st.q).split(/\\s+/).every(w => p.key.includes(w)))", '(!st.q || SSKSearch.within(st.q, p, P))');
    swap("st.q = e.target.value.trim(); render(); }, 160); });", `st.q = e.target.value.trim(); render(); if (st.q) listen(); }, 160); });
  // The product codes and descriptions arrive after the first keystroke; the results then complete themselves.
  let listening = false;
  function listen() { if (listening) return; listening = true; SSKSearch.ready(() => { if (st.q) render(); }).catch(() => {}); }
  if (st.q) listen();`);
  }
  return html.replaceAll('placeholder="Zoek in deze categorie"', 'placeholder="Zoek op naam, code of omschrijving"').replaceAll('placeholder="Zoek product of merk"', 'placeholder="Zoek op naam, merk of productcode"');
}
