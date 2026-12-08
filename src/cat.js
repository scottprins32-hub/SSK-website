/* Category page: hero, filters, sorting, grid. Uses window.SSK, window.UI and window.CAT (src/catalog/<slug>.json). */
(function () {
  const S = window.SSK, U = window.UI, C = window.CAT;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const slug = t => norm(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const eur = S.eur, PAGE = 24;
  // Each product's first photo is copied next to the site (assets/thumbs, see scripts/fetch_thumbs.py); the shop's own is the fallback.
  const src = p => p.t ? '../' + p.t : p.i;
  const cardSrc = p => p.x ? '../' + p.x : src(p);  // free-standing card photo (scripts/card_cutouts.py)
  const NAV = S.NAV.find(n => n.slug === C.slug) || { name: C.name, icon: 'ball', sub: '' };

  window.SSK_DEFER = true;
  const EAGER = innerWidth < 700 ? 2 : 4;  // product photos that load with the page: the first row. build.py preloads the same ones.
  U.mount({ header: U.header(), footer: U.footer2() });
  document.documentElement.classList.add('js');

  /* ---------- data ---------- */
  const clubCategory = C.slug === 'clubkleding';
  const gloves = C.slug === 'handschoenen';
  const seriesNames = {
    SSK: ['ProEdge', 'Pro Edge', 'Pro Custom', 'Advanced', 'Z9', 'Z7', 'Z5', 'Win-Dream', "Hero's Story", 'EBC20', 'EBC10'],
    Rawlings: ['Heart of the Hide', 'Pro Preferred', 'Pro Elite', 'Player Preferred', 'Gold Glove Elite', 'Liberty Advanced', 'Liberty Advance', 'NXT', 'REV1X', 'Encore', 'Sandlot', 'R9', 'Shut Out', 'Sure Catch', 'Players Series', 'RSB'],
    Wilson: ['A2K', 'A2000', 'A1000', 'A950', 'A900', 'A700', 'A550', 'A500', 'A450', 'A440', 'A360', 'A200'],
    Easton: ['Professional Collection', 'Tournament Elite', 'Flagship', 'Future Elite', 'Ghost', 'Z-Flex', 'Blackstone', 'Fundamental'],
    'Louisville Slugger': ['LXT', 'Xeno'],
  };
  const seriesByBrand = Object.fromEntries(Object.entries(seriesNames).map(([brand, names]) =>
    [brand, names.map(name => [({ 'Pro Edge': 'ProEdge', 'Liberty Advance': 'Liberty Advanced' }[name] || name), new RegExp('\\b' + name + '\\b', 'i')])]));
  // Glove sizes by number (9″, 9.5″, 10″), everything else alphabetically.
  const facetOrder = (a, b) => (parseFloat(a) - parseFloat(b)) || a.localeCompare(b, 'nl', { numeric: true });
  const P = C.products.map((p, k) => {
    const length = gloves ? p.n.match(/\b(\d{1,2}(?:[.,]\d+)?)\s*(?:["”″]|['’]{2}|inch\b)/i)?.[1] : '';
    const series = gloves ? seriesByBrand[p.b]?.find(([, pattern]) => pattern.test(p.n))?.[0] : '';
    return { ...p, k, s: p.s || [], series: series || '',
      sizes: length ? [String(Number(length.replace(',', '.'))) + '″'] : p.sizes || [],
      key: norm((p.b || '') + ' ' + p.n), off: p.w ? Math.round((1 - p.p / p.w) * 100) : 0 };
  });
  const options = {
    maat: [...new Set(P.flatMap(p => p.sizes))].sort(facetOrder),
    serie: [...new Set(P.map(p => p.series).filter(Boolean))].sort(facetOrder)
  };
  const subs = C.subs.map((s, i) => ({ ...s, i, slug: slug(s.name) }));
  const prices = P.map(p => p.p).filter(Boolean);
  const PMIN = Math.floor(Math.min(...prices, 0)), PMAX = Math.ceil(Math.max(...prices, 1));
  const brandsAll = [...new Set(P.map(p => p.b).filter(Boolean))];

  /* ---------- state, kept in the address so a filtered view can be shared ---------- */
  const st = { sub: -1, maat: '', serie: '', brands: new Set(), min: PMIN, max: PMAX, sale: false, q: '', sort: '', n: PAGE };
  function readURL() {
    const u = new URLSearchParams(location.search);
    const s = subs.find(x => x.slug === u.get('sub')); st.sub = s ? s.i : -1;
    for (const [k, values] of Object.entries(options)) st[k] = values.includes(u.get(k)) ? u.get(k) : '';
    st.brands = new Set((u.get('merk') || '').split(',').filter(b => brandsAll.includes(b)));
    st.min = Math.max(PMIN, +u.get('min') || PMIN); st.max = Math.min(PMAX, +u.get('max') || PMAX);
    st.sale = u.get('sale') === '1'; st.q = u.get('q') || ''; st.sort = u.get('sort') || ''; st.n = PAGE;
  }
  function writeURL() {
    const u = new URLSearchParams();
    if (st.sub >= 0) u.set('sub', subs[st.sub].slug);
    for (const k of Object.keys(options)) if (st[k]) u.set(k, st[k]);
    if (st.brands.size) u.set('merk', [...st.brands].join(','));
    if (st.min > PMIN) u.set('min', st.min);
    if (st.max < PMAX) u.set('max', st.max);
    if (st.sale) u.set('sale', '1');
    if (st.q) u.set('q', st.q);
    if (st.sort) u.set('sort', st.sort);
    const q = u.toString();
    history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash);
  }

  /* ---------- filtering ---------- */
  const match = (p, skip) => (skip === 'sub' || st.sub < 0 || p.s.includes(st.sub))
    && (skip === 'maat' || !st.maat || p.sizes.includes(st.maat))
    && (skip === 'serie' || !st.serie || p.series === st.serie)
    && (skip === 'brand' || !st.brands.size || st.brands.has(p.b))
    && (skip === 'price' || (p.p >= st.min && p.p <= st.max))
    && (skip === 'sale' || !st.sale || p.w)
    && (!st.q || norm(st.q).split(/\s+/).every(w => p.key.includes(w)));
  const SORT = {
    'prijs-op': (a, b) => a.p - b.p, 'prijs-af': (a, b) => b.p - a.p,
    korting: (a, b) => b.off - a.off || a.k - b.k, naam: (a, b) => a.n.localeCompare(b.n, 'nl')
  };

  /* ---------- hero ---------- */
  document.title = C.name + ' · SSK Europe';
  $('#crumb').textContent = C.name;
  const title = $('#ch-title');
  title.innerHTML = C.name.split(' ').map((w, i) => `<span class="w"><span style="--wi:${i}">${esc(w)}</span></span>`).join(' ');
  title.classList.add('wsplit');
  if (!C.name.includes(' ')) title.classList.add('one');
  // The wide title is sized so its longest word fills the column: --len is that word's width in em.
  const longest = C.name.toUpperCase().split(' ').sort((a, b) => b.length - a.length)[0];
  const fit = em => title.style.setProperty('--len', (em + (C.name.includes(' ') ? .15 : .75)).toFixed(2));
  fit(longest.length * .98);
  if (document.fonts && document.fonts.load) document.fonts.load('900 100px "Archivo Wide"').then(() => {
    const c = document.createElement('canvas').getContext('2d'); c.font = '900 100px "Archivo Wide"';
    const w = c.measureText(longest).width / 100; if (w > 1) fit(w * .985);
  }).catch(() => {});
  $('#ch-sub').textContent = NAV.sub || '';
  $('#ch-count').textContent = C.count + (C.count === 1 ? ' product' : ' producten');
  const topBrands = brandsAll.map(b => [b, P.filter(p => p.b === b).length]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
  $('#ch-brands').textContent = topBrands.length ? topBrands.join(' · ') : '';
  if (subs.length > 10) {
    const label = clubCategory ? 'Zoek je clubkleding' : 'Kies je vereniging';
    const allClubs = clubCategory ? 'Alle clubs' : `Alle ${subs.length} verenigingen`;
    const searchHint = clubCategory ? ' data-search-placeholder="Typ je clubnaam…"' : '';
    $('#ch-subs').innerHTML = `<label class="ch-pick"><span>${label}</span><select id="club-pick" aria-label="${label}"${searchHint}><option value="-1">${allClubs}</option>${subs.map(s => `<option value="${s.i}">${esc(s.name)} (${s.n})</option>`).join('')}</select></label>`;
    $('#club-pick').addEventListener('change', e => { st.sub = +e.target.value; render(); });
  } else $('#ch-subs').innerHTML = subs.length ? subs.map(s => `<button type="button" data-sub="${s.i}"><span>${esc(s.name)}</span><small class="mono">${s.n}</small></button>`).join('') : '';
  // Three products float in the hero: the biggest discounts on sale pages, otherwise the first in the catalogue,
  // from three different subcategories where possible. When the category has three cut-out photos they stand
  // free; otherwise the photos sit on a card. scripts/fetch_thumbs.py (hero_pick) follows the same rule.
  const pool = (/korting|outlet/i.test(C.name) ? [...P].sort(SORT.korting) : P).filter(p => p.i);
  const three = list => {
    const seen = new Set(), out = [];
    for (const p of list) { const k = p.s.length ? p.s[0] : p.b + p.k; if (!seen.has(k) && out.length < 3) { seen.add(k); out.push(p); } }
    for (const p of list) { if (out.length === 3) break; if (!out.includes(p)) out.push(p); }
    return out;
  };
  // Otherwise scripts/hero_cutouts.py has made three of them free-standing ("c"), so no white card shows.
  const cut3 = three(pool.filter(p => p.a)), made = pool.filter(p => p.c), free = cut3.length === 3 || made.length === 3,
    showcase = cut3.length === 3 ? cut3 : made.length === 3 ? made : three(pool);
  const hero = $('#ch-vis');
  const clubAliases = {
    blokes: ['the-blokes'], cheetahs: ['cheatahs'], 'domstad-dodgers': ['dodgers'],
    'flying-petrels': ['petrels'], 'h-c-a-w': ['hcaw'], 'hellevoet-athletics': ['athletics', 'hellevoetsluis-athletics'],
    'the-islanders': ['islanders'], 'red-stars-vitesse': ['red-stars'], 'ridderkerk-rowdies': ['rowdies'], 'sittard-condors': ['condors'],
    'uden-red-sox': ['red-sox'], 'terrasvogels-hb': ['terrasvogels'], 'wizards-of-boz': ['wizzards-of-boz'],
  };
  const sharedPrefixes = new Set(subs.map(s => s.slug.split('-')[0])
    .filter((name, i, all) => all.indexOf(name) !== i));
  function brandedForClub(p, club) {
    const prefix = club.slug.split('-')[0];
    const aliases = [club.slug, ...(clubAliases[club.slug] || [])];
    if (prefix.length > 2 && !sharedPrefixes.has(prefix)) aliases.push(prefix);
    const title = slug(p.n);
    return aliases.some(name => title.startsWith(name + '-'));
  }
  const clubKeyItems = [
    ['Jersey', p => /\bjersey\b/i.test(p.n) && !/\b(?:practice|training|bp)\b/i.test(p.n)],
    ['Jas', p => /\b(?:jas|jack|jacket|windbreaker|softshell)\b/i.test(p.n)],
    ['Trainingsshirt', p => /\b(?:dry gear|trainings(?:shirt|jersey)|practice jersey|t-shirt|tee)\b/i.test(p.n), p => /\bbp jersey\b/i.test(p.n)]
  ];
  let drawnClub;
  function showHero() {
    const club = clubCategory && subs[st.sub];
    const current = club?.slug || '';
    if (current === drawnClub) return;
    drawnClub = current;
    const pool = club ? P.filter(p => p.s.includes(club.i) && (p.i || p.t) && brandedForClub(p, club)) : [];
    const items = club ? clubKeyItems.map(([label, matches, alternate]) => [label, pool.find(matches) || (alternate && pool.find(alternate))]).filter(([, p]) => p) : [];
    hero.classList.toggle('cut', !club && free);
    hero.classList.toggle('club-items', !!club);
    hero.setAttribute('aria-hidden', club ? 'false' : 'true');
    hero.innerHTML = club
      ? `<h2>Kleding van ${esc(club.name)}</h2>${items.length ? `<div class="club-picks">${items.map(([label, p]) => `<a href="${esc(S.plink(p.u))}"><img src="${esc(src(p))}" alt="" width="140" height="140"><small>${label}</small><b>${esc(p.n)}</b></a>`).join('')}</div>` : '<p>Bekijk de beschikbare artikelen hieronder.</p>'}`
      : showcase.map((p, i) => `<img src="${esc(p.c && cut3.length < 3 ? '../' + p.c : src(p))}" alt="" class="f${i}" width="400" height="400" ${i ? '' : 'fetchpriority="high"'} onerror="this.remove()">`).join('');
    $('.ch').classList.toggle('novis', !club && !showcase.length);
  }

  /* ---------- toolbar + filter panel ---------- */
  // Subcategories are chosen in the hero and in the filter panel; the toolbar keeps count, sort and view.
  const fSubs = $('#f-subs'), fBrands = $('#f-brands');
  if (clubCategory) {
    $('#f-subs-grp legend').textContent = 'Zoek je clubkleding';
  }
  if (subs.length) {
    if (subs.length > 12) {
      const label = clubCategory ? 'Zoek je clubkleding' : 'Subcategorie';
      const all = clubCategory ? 'Alle clubs' : `Alle ${subs.length} subcategorieën`;
      const searchHint = clubCategory ? ' data-search-placeholder="Typ je clubnaam…"' : '';
      fSubs.innerHTML = `<select id="sub-select" aria-label="${label}"${searchHint}><option value="-1">${all}</option>${subs.map(s => `<option value="${s.i}">${esc(s.name)} (${s.n})</option>`).join('')}</select>`;
    }
  } else $('#f-subs-grp').hidden = true;
  if (brandsAll.length < 2) $('#f-brands-grp').hidden = true;
  if (!P.some(p => p.w)) $('.f-toggle').hidden = true;
  const pmin = $('#pmin'), pmax = $('#pmax');
  [pmin, pmax].forEach(r => { r.min = PMIN; r.max = PMAX; r.step = PMAX - PMIN > 200 ? 5 : 1; });
  if (PMAX - PMIN < 2) $('#range').closest('.f-grp').hidden = true;
  if (NAV.name === 'Handschoenen' || NAV.name === 'Catcher') $('#f-extra').innerHTML = `<a class="f-cz" href="${S.CUSTOMIZER_URL}"><img data-src="${S.COLOURWAYS[0].img.replace('.webp', '-s.webp')}" alt="" width="52" height="52"><span><small>Glove Customizer</small><b>Liever je eigen handschoen?</b></span>${U.ui('arrow')}</a>`;

  const extraFacets = $('#product-facets');
  extraFacets.innerHTML = Object.entries(options).filter(([, values]) => values.length > 1)
    .map(([k]) => `<label class="product-facet"><span>${k === 'maat' ? 'Maat' : 'Serie'}</span><select data-facet="${k}"></select></label>`).join('');
  extraFacets.addEventListener('change', e => {
    st[e.target.dataset.facet] = e.target.value;
    render();
  });

  function facets() {
    $$('[data-facet]', extraFacets).forEach(select => {
      const k = select.dataset.facet;
      const available = P.filter(p => match(p, k));
      const counts = new Map();
      for (const p of available) {
        for (const v of (k === 'maat' ? p.sizes : [p.series])) counts.set(v, (counts.get(v) || 0) + 1);
      }
      select.innerHTML = `<option value="">${k === 'maat' ? 'Alle maten' : 'Alle series'}</option>` + options[k]
        .filter(v => counts.has(v) || v === st[k])
        .map(v => `<option value="${esc(v)}">${esc(v)} (${counts.get(v) || 0})</option>`).join('');
      select.value = st[k];
    });
    // Brand counts follow every other filter, so a number always tells what you will get.
    const base = P.filter(p => match(p, 'brand'));
    const cnt = {}; base.forEach(p => { if (p.b) cnt[p.b] = (cnt[p.b] || 0) + 1; });
    const list = brandsAll.map(b => [b, cnt[b] || 0]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    fBrands.innerHTML = list.map(([b, n]) => `<label class="f-check${n ? '' : ' zero'}"><input type="checkbox" value="${esc(b)}"${st.brands.has(b) ? ' checked' : ''}${n || st.brands.has(b) ? '' : ' disabled'}><span class="box" aria-hidden="true"></span><span class="t">${esc(b)}</span><small class="mono">${n}</small></label>`).join('');
    if (subs.length && subs.length <= 12) {
      const sb = P.filter(p => match(p, 'sub'));
      fSubs.innerHTML = [[-1, 'Alles', sb.length]].concat(subs.map(s => [s.i, s.name, sb.filter(p => p.s.includes(s.i)).length])).map(([i, n, c]) => `<label class="f-radio${c ? '' : ' zero'}"><input type="radio" name="sub" value="${i}"${st.sub === i ? ' checked' : ''}><span class="dot" aria-hidden="true"></span><span class="t">${esc(n)}</span><small class="mono">${c}</small></label>`).join('');
    } else if ($('#sub-select')) $('#sub-select').value = st.sub;
    if ($('#club-pick')) $('#club-pick').value = st.sub;
    $('#sale-n').textContent = '(' + P.filter(p => match(p, 'sale') && p.w).length + ')';
    $$('[data-sub]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.sub === st.sub));
    pmin.value = st.min; pmax.value = st.max; range();
    $('#sale').checked = st.sale; $('#q').value = st.q; $('#sort').value = st.sort;
  }
  function range() {
    const a = (st.min - PMIN) / (PMAX - PMIN || 1) * 100, b = (st.max - PMIN) / (PMAX - PMIN || 1) * 100;
    $('#range-fill').style.left = a + '%'; $('#range-fill').style.right = (100 - b) + '%';
    $('#pmin-v').textContent = eur(st.min).replace(',00', ''); $('#pmax-v').textContent = eur(st.max).replace(',00', '');
  }

  /* ---------- grid ---------- */
  const grid = $('#pgrid');
  function card(p, i) {
    const tag = p.d || (p.w ? 'Sale' : '');
    return `<a class="card pc pk${p.a || p.x ? ' cut' : ''}" href="${esc(S.plink(p.u))}" style="--i:${i % PAGE}">
      <div class="ph">${tag ? `<span class="badge b-sale">${esc(tag)}</span>` : ''}
        ${p.i ? `<img class="a" ${i < EAGER ? `src="${cardSrc(p)}" fetchpriority="high"` : `data-src="${cardSrc(p)}"`} alt="${esc(p.n)}" width="400" height="400" decoding="async" onload="this.parentNode.classList.add('ok')" onerror="if(this.dataset.fb!=='1'&&this.src!=='${p.i}'){this.dataset.fb='1';this.src='${p.i}'}else this.remove()">` : U.ic(NAV.icon)}
        ${p.j ? `<img class="b" data-wait data-src="${p.j}" alt="" aria-hidden="true">` : ''}</div>
      <div class="info"><span class="brand">${esc(p.b || ' ')}</span><span class="name">${esc(p.b && p.n.toLowerCase().startsWith(p.b.toLowerCase() + " ") ? p.n.slice(p.b.length + 1) : p.n)}</span>
      <span class="price${p.w ? ' sale' : ''}"><b>${eur(p.p)}</b>${p.w ? `<s>${eur(p.w)}</s>` : ''}</span></div></a>`;
  }
  let list = [];
  function render(keepN) {
    list = P.filter(p => match(p));
    if (SORT[st.sort]) list.sort(SORT[st.sort]);
    if (!keepN) st.n = PAGE;
    const shown = list.slice(0, st.n);
    grid.innerHTML = shown.map(card).join('');
    $('#empty').hidden = list.length > 0;
    $('#empty-shop').href = S.SHOP.search + encodeURIComponent(st.q || C.name);
    const more = list.length > shown.length;
    $('#more-wrap').hidden = !list.length;
    $('#more').hidden = !more;
    $('#more').textContent = 'Toon nog ' + Math.min(PAGE, list.length - shown.length);
    $('#more-txt').textContent = `${shown.length} van ${list.length}`;
    $('#more-fill').style.transform = `scaleX(${list.length ? shown.length / list.length : 0})`;
    $('#count').textContent = list.length + (list.length === 1 ? ' product' : ' producten');
    $('#apply').textContent = `Toon ${list.length} ${list.length === 1 ? 'product' : 'producten'}`;
    showHero(); pills(); facets(); writeURL();
  }
  function appendMore() {
    const from = st.n; st.n += PAGE;
    grid.insertAdjacentHTML('beforeend', list.slice(from, st.n).map(card).join(''));
    $('#more').hidden = list.length <= st.n;
    $('#more').textContent = 'Toon nog ' + Math.min(PAGE, Math.max(0, list.length - st.n));
    $('#more-txt').textContent = `${Math.min(st.n, list.length)} van ${list.length}`;
    $('#more-fill').style.transform = `scaleX(${Math.min(1, st.n / list.length)})`;
  }
  $('#more').addEventListener('click', appendMore);
  // Photos past the first row wait for the load event and then load as they near the screen (UI.lazy).
  // Second photo on hover: load it only when a mouse gets there (data-wait keeps UI.lazy off it). A finger never asks for it.
  grid.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('.pk')?.querySelector('img.b[data-src]'); if (b) { b.src = b.dataset.src; b.removeAttribute('data-src'); } });

  /* ---------- active filter pills ---------- */
  function pills() {
    const out = [];
    if (st.sub >= 0) out.push(['sub', subs[st.sub].name]);
    st.brands.forEach(b => out.push(['brand:' + b, b]));
    if (st.min > PMIN || st.max < PMAX) out.push(['price', eur(st.min).replace(',00', '') + ' – ' + eur(st.max).replace(',00', '')]);
    if (st.sale) out.push(['sale', 'Aanbiedingen']);
    if (st.maat) out.push(['maat', st.maat]);
    if (st.serie) out.push(['serie', st.serie]);
    if (st.q) out.push(['q', '“' + st.q + '”']);
    $('#pills').innerHTML = out.map(([k, t]) => `<button type="button" data-pill="${esc(k)}">${esc(t)}<span aria-hidden="true">×</span><span class="sr"> verwijderen</span></button>`).join('') + (out.length > 1 ? '<button type="button" class="all" data-pill="all">Wis alles</button>' : '');
    const n = out.length; $('#filter-n').hidden = !n; $('#filter-n').textContent = n;
  }
  function clearAll() { st.sub = -1; st.maat = ''; st.serie = ''; st.brands.clear(); st.min = PMIN; st.max = PMAX; st.sale = false; st.q = ''; render(); }
  $('#pills').addEventListener('click', e => {
    const k = e.target.closest('[data-pill]')?.dataset.pill; if (!k) return;
    if (k === 'all') return clearAll();
    if (k === 'sub') st.sub = -1; else if (k === 'price') { st.min = PMIN; st.max = PMAX; } else if (k === 'sale') st.sale = false;
    else if (['q', 'maat', 'serie'].includes(k)) st[k] = ''; else if (k.startsWith('brand:')) st.brands.delete(k.slice(6));
    render();
  });
  $('#clear').addEventListener('click', clearAll); $('#empty-clear').addEventListener('click', clearAll);

  /* ---------- inputs ---------- */
  const toGrid = () => { const y = $('#tb').getBoundingClientRect().top + scrollY - 80; if (scrollY > y + 40) scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' }); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-sub]'); if (!b) return;
    const i = +b.dataset.sub; st.sub = st.sub === i && b.closest('#ch-subs') ? -1 : i; render();
    if (b.closest('#ch-subs')) $('#tb').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); else toGrid();
  });
  fSubs.addEventListener('change', e => { st.sub = +e.target.value; render(); });
  fBrands.addEventListener('change', e => { const v = e.target.value; e.target.checked ? st.brands.add(v) : st.brands.delete(v); render(); });
  $('#sale').addEventListener('change', e => { st.sale = e.target.checked; render(); });
  $('#sort').addEventListener('change', e => { st.sort = e.target.value; render(); });
  let qt; $('#q').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { st.q = e.target.value.trim(); render(); }, 160); });
  let rt;
  [pmin, pmax].forEach(r => r.addEventListener('input', () => {
    let a = +pmin.value, b = +pmax.value;
    if (a > b) { if (r === pmin) a = b; else b = a; pmin.value = a; pmax.value = b; }
    st.min = a; st.max = b; range();
    clearTimeout(rt); rt = setTimeout(render, 120);
  }));
  // Grid density on large screens, remembered per visitor.
  const cols = n => { grid.classList.toggle('c3', n === 3); $$('[data-cols]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.cols === n)); try { localStorage.setItem('ssk-cols', n); } catch (e) {} };
  $$('[data-cols]').forEach(b => b.addEventListener('click', () => cols(+b.dataset.cols)));
  try { cols(+localStorage.getItem('ssk-cols') || 4); } catch (e) { cols(4); }

  /* ---------- filter drawer on small screens ---------- */
  const fp = $('#filters'), ob = $('#open-filters');
  const drawer = on => { fp.classList.toggle('open', on); document.body.classList.toggle('lock', on); ob.setAttribute('aria-expanded', on); if (on) $('#close-filters').focus(); else ob.focus(); };
  ob.addEventListener('click', () => drawer(true));
  $('#close-filters').addEventListener('click', () => drawer(false));
  $('#apply').addEventListener('click', () => { drawer(false); toGrid(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && fp.classList.contains('open')) drawer(false); });

  /* ---------- other categories, brands ---------- */
  $('#shop-link').href = C.shop;
  $('#others').innerHTML = U.rounds(C.slug);
  U.seen($('#seen'));
  const brRow = hide => S.BRANDS.map(b => `<a href="${S.brandUrl(b)}"${hide ? ' tabindex="-1" aria-hidden="true"' : ` aria-label="Alles van ${b} in de webshop"`}><span>${b}</span><small>Bekijk ${U.ui('arrow')}</small></a><i></i>`).join('');
  $('#brands').innerHTML = `<div>${brRow(false)}</div><div>${brRow(true)}</div>`;
  const fbot = $('.ftr .bot');
  if (fbot) fbot.insertAdjacentHTML('beforebegin', '<div class="ftr-mark rv" aria-hidden="true"><span>' + U.logo() + '</span><span>Europe</span></div>');

  // Coming back from a product (Back button): show as many products as before and return to the same place.
  // The count and the scroll position are kept in this history entry when the page is left.
  readURL();
  const was = history.state && history.state.cat === C.slug ? history.state : null;
  if (was && was.n > PAGE) st.n = was.n;
  render(true);
  if (was && was.y) {
    // The page still shifts while it loads (fonts, photos, footer), so return to the old place again whenever
    // its height changes, for a few seconds or until the visitor scrolls.
    let stop = false, ro = null;
    const end = () => { stop = true; if (ro) ro.disconnect(); };
    const go = () => { if (!stop && Math.abs(scrollY - was.y) > 2) scrollTo({ top: was.y, behavior: 'instant' }); };  // at once, not the page's smooth scroll
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, end, { once: true, passive: true }));
    go(); requestAnimationFrame(go); addEventListener('load', go);
    if (window.ResizeObserver) { ro = new ResizeObserver(go); ro.observe(document.body); }
    setTimeout(end, 5000);
  }
  addEventListener('pagehide', () => { try { history.replaceState({ cat: C.slug, n: st.n, y: Math.round(scrollY) }, '', location.href); } catch (e) {} });

  /* ---------- motion ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));
  requestAnimationFrame(() => { document.body.classList.add('ready'); title.classList.add('in'); });
  if (fine && !RM) {
    document.addEventListener('pointermove', e => {
      const t = e.target.closest('.pc'); if (!t) return;
      const r = t.getBoundingClientRect(); t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
    const vis = $('#ch-vis'), ch = $('.ch');
    ch.addEventListener('pointermove', e => { const r = ch.getBoundingClientRect(); vis.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3)); vis.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
  }
  const bar = $('.sprog i'), hdr = $('.hdr'), top = $('#totop'), tb = $('#tb');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${H > 0 ? y / H : 0})`;
    hdr.classList.toggle('scrolled', y > 40);
    // The toolbar and filter panel stick just under the header, whatever its height.
    const hh = hdr.classList.contains('up') ? 0 : hdr.offsetHeight;  // the header steps aside on the way down
    document.documentElement.style.setProperty('--hdr', hh + 'px');
    top.classList.toggle('show', y > innerHeight * 1.5);
    tb.classList.toggle('stuck', tb.getBoundingClientRect().top <= hh + 1);
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
})();
