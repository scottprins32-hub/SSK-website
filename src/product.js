/* SSK Europe product page.
   window.PDATA (started in the <head>) resolves to the product's file from product/d/, or null when there is none.
   The file comes from the shop (scripts/fetch_products.py) and from the catalogue (build.py): photos, article number,
   description, options, sibling colours, price, category and related products. Ordering happens in the shop. */
(function () {
  const S = window.SSK, U = window.UI, esc = U.esc, eur = S.eur;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arrow = U.ui('arrow');
  const IMG = ((window.SSK_LINKS && window.SSK_LINKS.mediaOrigin) || S.BASE) + '/Files/2/81000/81585/ProductPhotos/';
  const HOME = window.SSK_PDATA || '../';             // where the small local photos live (this site, unless a copy elsewhere says otherwise)
  const shop = u => S.shopUrl ? S.shopUrl(u) : u;  // a copy of the site may send shop links to another shop address
  const photo = (f, size) => IMG + size + '/' + f + '.webp';

  const key = window.PKEY || '';
  // The canonical custom order route stays distinct from named stock models, even if its display title changes.
  const customGlove = /^SSK-Custom-Glove$/i.test(key);
  const customLeadTime = 'Ongeveer 2 maanden';
  const deliveryBanner = text => {
    const banner = $('.topbar .wrap > span:first-child');
    if (banner) banner.innerHTML = `${U.ui('truck')} ${esc(text)}`;
  };

  window.SSK_DEFER = true;
  U.mount({ header: U.header(), footer: U.footer2() });
  if (customGlove) deliveryBanner(`Levertijd: ${customLeadTime.toLowerCase()}`);
  $('#others').innerHTML = U.rounds();
  const brRow = hide => S.BRANDS.map(b => `<a href="${S.brandUrl(b)}"${hide ? ' tabindex="-1" aria-hidden="true"' : ` aria-label="Alles van ${b} in de webshop"`}><span>${b}</span><small>Bekijk ${arrow}</small></a><i></i>`).join('');
  $('#brands').innerHTML = `<div>${brRow(false)}</div><div>${brRow(true)}</div>`;
  const fbot = $('.ftr .bot');
  if (fbot) fbot.insertAdjacentHTML('beforebegin', '<div class="ftr-mark rv" aria-hidden="true"><span>' + U.logo() + '</span><span>Europe</span></div>');

  // The shop link is rebuilt from the key with every special character encoded: a few product paths contain & ; and #.
  const shopUrl = key ? S.BASE + '/' + key.split('/').map(encodeURIComponent).join('/') : S.BASE;
  const self = new URL(S.plink(S.BASE + '/' + key), location.href).href;

  // Back button: to the page the visitor came from when that was this site (the list, at the same place),
  // otherwise to the product's category.
  const back = $('#back');
  let fromSite = false;
  try { fromSite = history.length > 1 && !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
  back.addEventListener('click', e => { if (fromSite && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); history.back(); } });

  function missing() {
    document.title = 'Product niet gevonden · SSK Europe';
    $('#gal').remove();
    $('.pd-grid').classList.add('none');
    $('#info').innerHTML = `<div class="kick">Niet gevonden</div><h1 class="pd-name" id="pd-name">Dit product staat niet in ons overzicht</h1>
      <p class="pd-lead">Het kan nieuw zijn of net uit het assortiment. In de webshop zie je de actuele stand.</p>
      <div class="pd-cta">${key ? `<a class="btn btn-red" href="${esc(shopUrl)}">Bekijk in de webshop ${arrow}</a>` : ''}<a class="btn btn-line" href="../">Naar de homepage</a></div>`;
    U.seen($('#seen'));
  }

  function draw(d) {
    const brand = d.b || '', name = brand && d.n.toLowerCase().startsWith(brand.toLowerCase() + ' ') ? d.n.slice(brand.length + 1) : d.n;
    const price = d.p || d.lp || 0, was = d.w > price ? d.w : 0, off = was ? Math.round((1 - price / was) * 100) : 0;
    const cat = d.cat ? S.NAV.find(n => n.slug === d.cat) : null;
    document.title = d.n + ' · SSK Europe';
    const md = $('meta[name=description]'); if (md) md.content = `${d.n} bij SSK Europe${price ? ' voor ' + eur(price) : ''}. Bestel in de webshop of kom passen in de showroom in Kwintsheul.`;

    /* ----- back button and breadcrumb ----- */
    if (cat) { back.href = cat.url + (d.subslug ? '?sub=' + encodeURIComponent(d.subslug) : ''); if (!fromSite) $('span', back).textContent = d.sub || cat.name; }
    $('#crumbs').innerHTML = `<a href="../">Home</a>${cat ? `<span aria-hidden="true">/</span><a href="${cat.url}">${esc(cat.name)}</a>` : ''}${cat && d.sub ? `<span aria-hidden="true">/</span><a href="${cat.url}?sub=${esc(d.subslug || '')}">${esc(d.sub)}</a>` : ''}<span aria-hidden="true">/</span><span aria-current="page">${esc(name)}</span>`;

    /* ----- gallery: one sideways row of photos that snaps; thumbs, arrows and keys move it ----- */
    const imgs = (d.imgs || []).slice(0, 10);
    const cut = i => (d.ia || String(d.al || 0)).charAt(i) === '1' ? ' cut' : '';   // a cut-out photo stands free; the others get a light tile
    // A photo that is too small in the shop has a sharp copy on this site ("hq", scripts/upscale.py). Every other photo comes
    // from the shop: 620 px, and the 1200 px version on a screen with twice the pixels, so it is as sharp as the original allows.
    const sharp = i => (d.hq || '').charAt(i) === '1';
    const big = i => sharp(i) ? HOME + 'assets/sharp/' + imgs[i].replace(/\.\w+$/, '') + '.webp' : photo(imgs[i], '1200x1800');
    const src = i => sharp(i) ? `src="${big(i)}"` : `src="${photo(imgs[i], '620x620')}" srcset="${photo(imgs[i], '620x620')} 1x, ${big(i)} 2x"`;
    const first = d.t ? HOME + d.t : imgs.length ? photo(imgs[0], '620x620') : d.pic || '';
    const slides = $('#slides'), thumbs = $('#thumbs'), stage = $('#stage');
    if (!imgs.length) {
      slides.innerHTML = d.pic ? `<div class="pd-slide still"><img class="ok" src="${esc(d.pic)}" alt="${esc(d.n)}" width="620" height="620" onerror="this.remove()"></div>`
        : `<div class="pd-slide none">${S.icon(cat ? cat.icon : 'ball')}<span>Nog geen foto</span></div>`;
      thumbs.remove();
    } else {
      // The first photo shows at once from the small copy the category page already loaded; the sharp one fades over it.
      slides.innerHTML = imgs.map((f, i) => `<button type="button" class="pd-slide${cut(i)}" data-i="${i}" aria-label="Foto ${i + 1} van ${imgs.length} groot bekijken"${i === 0 && first ? ` style="background-image:url('${esc(first)}')"` : ''}>
        <img ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} ${src(i)} alt="${i === 0 ? esc(d.n) : ''}" width="620" height="620" onload="this.classList.add('ok')" onerror="this.remove()"></button>`).join('');
      if (imgs.length > 1) {
        thumbs.innerHTML = imgs.map((f, i) => `<button type="button" class="${cut(i).trim()}" data-i="${i}" aria-label="Foto ${i + 1}" aria-pressed="${i === 0}"><img src="${photo(f, '200x200')}" alt="" width="64" height="64"${i < 6 ? '' : ' loading="lazy"'} onerror="this.parentNode.remove()"></button>`).join('');
        // The small photos come from the shop one by one; show them together once the first row is in (or after a second).
        const row = Array.from(thumbs.querySelectorAll('img')).slice(0, 6); let left = row.length;
        const all = () => thumbs.classList.add('in'), one = () => { if (--left <= 0) all(); };
        row.forEach(im => { if (im.complete) one(); else { im.addEventListener('load', one); im.addEventListener('error', one); } });
        setTimeout(all, 1000);
        stage.insertAdjacentHTML('beforeend', `<button class="rbtn pd-nav prev" type="button" aria-label="Vorige foto" disabled>${arrow}</button><button class="rbtn pd-nav next" type="button" aria-label="Volgende foto">${arrow}</button><span class="pd-count mono" id="pd-count" aria-hidden="true">1 / ${imgs.length}</span>`);
      } else thumbs.remove();
      let cur = 0;
      const go = i => slides.scrollTo({ left: Math.max(0, Math.min(imgs.length - 1, i)) * slides.clientWidth, behavior: RM ? 'auto' : 'smooth' });
      const sync = () => {
        const i = Math.round(slides.scrollLeft / Math.max(1, slides.clientWidth));
        if (i === cur) return; cur = i;
        $$('button', thumbs).forEach((b, j) => b.setAttribute('aria-pressed', j === i));
        const c = $('#pd-count'); if (c) c.textContent = (i + 1) + ' / ' + imgs.length;
        const p = $('.pd-nav.prev'), n = $('.pd-nav.next'); if (p) { p.disabled = i === 0; n.disabled = i === imgs.length - 1; }
      };
      slides.addEventListener('scroll', sync, { passive: true });
      thumbs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
      stage.addEventListener('click', e => {
        const n = e.target.closest('.pd-nav'); if (n) return go(cur + (n.classList.contains('next') ? 1 : -1));
        const s = e.target.closest('.pd-slide'); if (s) zoom(+s.dataset.i);
      });
      slides.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });
      // large view
      const dlg = $('#zoom'), zi = $('#zoom-img');
      function zoom(i) { if (!dlg.showModal) return; zi.src = big(i); zi.alt = d.n; dlg.showModal(); }
      dlg.addEventListener('click', e => { if (e.target !== zi) dlg.close(); });
    }

    /* ----- what it is, what it costs, how to get it ----- */
    const vars = (d.vars || []).filter(v => v[0] && v[2]);
    const glove = customGlove || d.cat === 'handschoenen' || d.cat === 'slaghandschoenen';
    const av = customGlove ? ['made', 'Op bestelling gemaakt', customLeadTime]
      : d.av === 1 ? ['in', 'Op voorraad', 'Binnen 3–5 werkdagen in huis']
        : d.av === 0 ? ['out', 'Nu niet op voorraad', 'Bekijk de levertijd in de webshop'] : ['', '', ''];
    const delivery = customGlove ? `Levertijd: ${av[2].toLowerCase()}`
      : glove && d.av !== 1 ? 'Bekijk de levertijd in de webshop' : 'Op voorraad binnen 3–5 werkdagen in huis';
    if (glove) deliveryBanner(delivery);
    const options = d.opts || [];
    const sizeOption = options.find(([label, values]) => /^(?:maat|maten|sizes?|japanse maat)\b/i.test(label) && values.length);
    const savedSizeKey = 'ssk-product-size:' + key;
    const o = U.openNow();
    $('#info').innerHTML = `
      ${brand ? `<a class="pd-brand" href="${S.brandUrl(brand)}">${esc(brand)}</a>` : ''}
      <h1 class="pd-name" id="pd-name">${esc(name)}</h1>
      <div class="pd-meta mono">${d.sku ? `<span>Art. ${esc(d.sku)}</span>` : ''}${d.color ? `<span>${esc(d.color)}</span>` : ''}</div>
      <div class="pd-price${was ? ' sale' : ''}"><b>${eur(price)}</b>${was ? `<s>${eur(was)}</s><span class="badge b-sale">−${off}%</span>` : ''}<small>incl. btw</small></div>
      ${av[0] ? `<div class="pd-stock ${av[0]}"><i></i><b>${av[1]}</b><span>${av[2]}</span></div>` : ''}
      ${vars.length ? `<div class="pd-opt"><h2>Kleur${d.color ? `: <b>${esc(d.color)}</b>` : ''}</h2><div class="pd-vars">
          ${imgs.length ? `<span class="on${cut(0)}" aria-current="true"><img src="${photo(imgs[0], '200x200')}" alt="${esc(d.n)}" width="56" height="56"></span>` : ''}
          ${vars.map(v => `<a href="${S.plink(S.BASE + '/' + v[0].split('/').map(encodeURIComponent).join('/'))}" title="${esc(v[1])}"${v[3] ? ' class="cut"' : ''}><img src="${photo(v[2], '200x200')}" alt="${esc(v[1])}" width="56" height="56" loading="lazy" onerror="this.parentNode.remove()"></a>`).join('')}</div></div>` : ''}
      ${options.map(([label, values]) => sizeOption?.[0] === label
        ? `<div class="pd-opt"><h2><label for="pd-size">${esc(label)}</label></h2><select class="pd-size" id="pd-size" aria-describedby="pd-size-note"><option value="">Kies je maat</option>${values.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select><p class="pd-size-note" id="pd-size-note" aria-live="polite">Je bevestigt de maat in de webshop.</p></div>`
        : `<div class="pd-opt"><h2>${esc(label)}</h2><ul class="pd-sizes">${values.map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>`).join('')}
      <div class="pd-cta"><a class="btn btn-red" id="buy" href="${esc(shop(shopUrl))}"><span>Bestel in de webshop</span> ${arrow}</a>${customGlove ? `<a class="btn btn-line" href="${S.CUSTOMIZER_URL}">${U.ui('pen')}Ontwerp je eigen handschoen</a>` : ''}</div>
      <ul class="pd-usp">
        <li>${U.ui('truck')}<span><b>${esc(delivery)}</b><a href="${S.PAGE['Levertijden']}">Alle levertijden</a></span></li>
        <li>${U.ui('store')}<span><b>Passen in de showroom in Kwintsheul</b><span class="open-now${o.open ? ' yes' : ''}">${o.text}</span></span></li>
        <li>${U.ui('shield')}<span><b>Retourneren kan</b><a href="${S.PAGE['Retour Zenden']}">Zo werkt retour zenden</a></span></li>
      </ul>`;

    /* ----- description and specs ----- */
    const more = $('#more'); more.hidden = false;
    const desc = $('#desc');
    if (d.desc) {
      desc.innerHTML = d.desc;  // cleaned to plain structure by scripts/fetch_products.py: no attributes, scripts, links or images
      $$('table', desc).forEach(t => { const w = document.createElement('div'); w.className = 'tbl'; t.replaceWith(w); w.appendChild(t); });
      if (desc.scrollHeight > 460) {
        const wrap = $('#desc-wrap'), tg = $('#desc-toggle'); wrap.classList.add('clip'); tg.hidden = false;
        tg.addEventListener('click', () => { const openNow = wrap.classList.toggle('clip'); tg.textContent = openNow ? 'Lees meer' : 'Lees minder'; tg.setAttribute('aria-expanded', !openNow); });
        tg.setAttribute('aria-expanded', 'false');
      }
    } else $('#desc-wrap').remove();
    const rows = [['Merk', brand], ['Artikelnummer', d.sku], ['Kleur', d.color], ['Categorie', cat ? cat.name : ''], ['Soort', d.sub]].filter(r => r[1]);
    (d.opts || []).forEach(([t, vals]) => rows.push([t, vals.length > 6 ? vals[0] + ' t/m ' + vals[vals.length - 1] : vals.join(', ')]));
    $('#specs').innerHTML = rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
    const c = S.CONTACT, tel = c.phone.replace(/\s/g, '');
    $('#help').innerHTML = `<b>Vragen over dit product?</b><p>Bel of mail de showroom, of kom langs om het in handen te hebben.</p>
      <a href="tel:${tel}">${U.ui('phone')}${c.phone}</a><a href="mailto:${c.email}?subject=${encodeURIComponent('Vraag over ' + d.n)}">${U.ui('mail')}${c.email}</a>`;

    /* ----- related ----- */
    const rel = (d.rel || []).filter(r => r && r[0]);
    if (rel.length) {
      $('#rel-sec').hidden = false;
      if (cat) { $('#rel-kick').textContent = cat.name; const a = $('#rel-all'); a.href = cat.url; a.innerHTML = `Alle ${esc(cat.name.toLowerCase())} ${arrow}`; }
      $('#rel').innerHTML = '<div class="rail-pad"></div>' + rel.map(([k, n, b, p, w, t, i, a]) => U.card({
        cut: a,
        url: S.BASE + '/' + k.split('/').map(encodeURIComponent).join('/'), photo: t ? HOME + t : i ? photo(i, '620x620') : '', remote: i ? photo(i, '620x620') : '',
        brand: b || '', name: b && n.toLowerCase().startsWith(b.toLowerCase() + ' ') ? n.slice(b.length + 1) : n, price: p, was: w || 0, tag: w ? '−' + Math.round((1 - p / w) * 100) + '%' : '', icon: cat ? cat.icon : 'ball'
      })).join('') + '<div class="rail-pad"></div>';
      const rail = $('#rel');
      document.addEventListener('click', e => { const b = e.target.closest('[data-rel]'); if (b) rail.scrollBy({ left: +b.dataset.rel * Math.min(rail.clientWidth * .8, 912), behavior: RM ? 'auto' : 'smooth' }); });
    }

    /* ----- recently viewed: this product goes on the list, the row shows the others ----- */
    U.seenPush({ u: self, b: brand, n: name, p: eur(price), i: first ? new URL(first, location.href).href : '', a: cut(0) ? 1 : 0 });
    const seen = $('#seen'); seen.dataset.skip = self; U.seen(seen);

    /* ----- phone: the price and the order button stay in reach once the main button scrolls away ----- */
    const bar = $('#buybar');
    bar.innerHTML = `<span><small>${esc(brand)}</small><b class="mono">${eur(price)}</b></span><a class="btn btn-red" href="${esc(shop(shopUrl))}"><span>Bestel</span> ${arrow}</a>`;
    if (sizeOption) {
      const input = $('#pd-size');
      const note = $('#pd-size-note');
      const restore = () => {
        try {
          const value = sessionStorage.getItem(savedSizeKey);
          if (sizeOption[1].includes(value)) input.value = value;
        } catch { /* The choice still works with storage disabled. */ }
      };
      const update = () => {
        const size = input.value;
        note.textContent = size ? `Gekozen: ${size}. Selecteer deze maat ook in de webshop.` : 'Je bevestigt de maat in de webshop.';
        $('#buy span').textContent = size ? `Naar webshop · ${size}` : 'Bestel in de webshop';
        $('a span', bar).textContent = size ? `Bestel · ${size}` : 'Bestel';
        try { sessionStorage.setItem(savedSizeKey, size); } catch { /* The note and button still reflect the selection. */ }
      };
      restore();
      update();
      input.addEventListener('change', update);
    }
    bar.hidden = false;
    new IntersectionObserver(es => { const e = es[0]; bar.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0); }).observe($('#buy'));
  }

  // A product picked by hand for the homepage may have left the catalogue: show what the site itself knows about it.
  function known() {
    const x = Object.values(S.PRODUCTS).flat().find(x => x.shop && S.pkey(x.shop) === key);
    return x ? { u: x.shop, n: x.brand + ' ' + x.name, b: x.brand, p: x.price, w: x.was || 0, av: -1, imgs: [], pic: x.remote || x.photo || '' } : null;
  }
  window.PDATA.then(d => { d = d && d.n ? d : known(); try { d ? draw(d) : missing(); } catch (e) { console.error(e); missing(); } after(); });

  /* ---------- motion shared with the other pages ---------- */
  function after() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.rv, .rail .pc').forEach(el => io.observe(el));
    requestAnimationFrame(() => document.body.classList.add('ready'));
  }
  const bar = $('.sprog i'), hdr = $('.hdr'), top = $('#totop');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${H > 0 ? y / H : 0})`;
    hdr.classList.toggle('scrolled', y > 40);
    top.classList.toggle('show', y > innerHeight * 1.5);
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
})();
