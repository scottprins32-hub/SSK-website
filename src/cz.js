/* The Glove Customizer page: what the customiser offers and the way in.
   Its facts come from one file: the catalogue the customiser publishes (catalog.json, repo scottprins32-hub/ssk-glove-demo).
   build.py puts the copy in src/glove-catalog.json into the page; scripts/fetch_glove_catalog.py refreshes that copy every
   night, and an open page asks for the newest itself (see the end). So nothing about sizes, webs, colours, logos, flags or
   prices is typed here. The pictures in assets/customizer/page/ are drawn by the customiser; a web without one shows its name. */
(function () {
  const S = window.SSK, U = window.UI, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer: fine)').matches;
  const esc = U.esc, DIR = S.ROOT + 'assets/customizer/page/';
  const arrow = '<svg class="ui" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  window.SSK_DEFER = false;
  U.mount({ header: U.header(), footer: U.footer2() });

  const LIVE = 'https://scottprins32-hub.github.io/ssk-glove-demo/catalog.json';
  let CAT = /*GLOVE_CATALOG*/;
  // What the page says about each position, and the example build in its picture; the sizes come from the catalogue.
  const ABOUT = {
    infield: { name: 'Binnenveld', sub: '2B / SS', build: 'Spiral I-Web · 11.5" · Navy / Columbia' },
    third: { name: 'Derde honk / pitcher', sub: '3B / P', build: 'Modified Trapeze-Web · 12" · Zwart / Goud' },
    outfield: { name: 'Buitenveld', sub: 'LF / CF / RF', build: 'Trapeze-Web · 12.75" · Cardinal / Wit' },
    utility: { name: 'Utility', sub: 'Weet ik nog niet', build: 'H-Web · 12" · Zalm / Mint' }
  };
  // The design behind each example, as the customiser's own Share button writes it into its link.
  const STATE = {"infield":{"lang":"nl","part":"web","bullet":14,"view":"back","colors":{"web":"70","back1":"70","back2":"70","back3":"70","back4":"70","back5":"70","back6":"70","back7":"70","back8":"70","back9":"70","palm":"70","belt":"70","lining":"70","binding":"65","welting":"65","laces":"65","thumb_loops":"65","pinky_loops":"65","stitching":"10","ring_emb":"95","pad_color":"70"},"materials":{},"hand":null,"size":"11.5\"","position":"infield","pad":"None","webType":"Spiral I-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":null,"flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"Navy / Columbia","picked":{},"schemaVersion":1},"third":{"lang":"nl","part":"web","bullet":7,"view":"back","colors":{"web":"90","back1":"90","back2":"90","back3":"90","back4":"90","back5":"90","back6":"90","back7":"90","back8":"90","back9":"90","palm":"90","belt":"90","lining":"40","binding":"90","welting":"GF","laces":"90","thumb_loops":"90","pinky_loops":"90","stitching":"90","ring_emb":"39","pad_color":"90"},"materials":{},"hand":null,"size":"12\"","position":"third","pad":"None","webType":"Modified Trapeze-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":null,"flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"pro","picked":{},"schemaVersion":1},"outfield":{"lang":"nl","part":"web","bullet":5,"view":"back","colors":{"web":"20","back1":"20","back2":"20","back3":"20","back4":"20","back5":"20","back6":"20","back7":"20","back8":"20","back9":"20","palm":"20","belt":"20","lining":"20","binding":"20","welting":"10","laces":"10","thumb_loops":"10","pinky_loops":"10","stitching":"10","ring_emb":"10","pad_color":"20"},"materials":{},"hand":null,"size":"12.75\"","position":"outfield","pad":"None","webType":"Trapeze-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":null,"flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"sig2","picked":{},"schemaVersion":1},"utility":{"lang":"nl","part":"web","bullet":10,"view":"back","colors":{"web":"49","back1":"49","back2":"49","back3":"49","back4":"49","back5":"49","back6":"49","back7":"49","back8":"49","back9":"49","palm":"49","belt":"49","lining":"49","binding":"52","welting":"52","laces":"52","thumb_loops":"52","pinky_loops":"52","stitching":"10","ring_emb":"52","pad_color":"49"},"materials":{},"hand":null,"size":"12\"","position":"utility","pad":"None","webType":"H-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":null,"flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"Salmon / Mint","picked":{},"schemaVersion":1}};
  // ?step=2 opens the customiser on its second step: this page has already done the introducing. lang=nl keeps it Dutch.
  const b64 = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const open = (step, state) => S.CUSTOMIZER_URL + '?step=' + step + '&lang=nl' + (state ? '#' + (typeof state === 'string' ? state : b64(state)) : '');
  const START = open(2);

  /* ---------- hero ---------- */
  const title = $('#ch-title'), name = 'Glove Customizer';
  title.innerHTML = name.split(' ').map((w, i) => `<span class="w"><span style="--wi:${i}">${w}</span></span>`).join(' ');
  title.classList.add('wsplit');
  const fit = em => title.style.setProperty('--len', (em + .15).toFixed(2));
  fit(10 * .98);
  if (document.fonts && document.fonts.load) document.fonts.load('900 100px "Archivo Wide"').then(() => {
    const c = document.createElement('canvas').getContext('2d'); c.font = '900 100px "Archivo Wide"';
    const w = c.measureText('CUSTOMIZER').width / 100; if (w > 1) fit(w * .985);
  }).catch(() => {});
  $$('[data-start]').forEach(a => { a.href = START; });
  $('#crumb-home').href = S.ROOT;
  $('#stock-link').href = U.nav('Handschoenen').url;
  $('#ch-vis').innerHTML = ['cardinal', 'zwart-goud', 'nederland'].map((k, i) => `<img src="${S.ROOT}assets/customizer/glove-${k}.webp" alt="" class="f${i}" width="929" height="1100" ${i ? '' : 'fetchpriority="high"'} onerror="this.remove()">`).join('');

  /* ---------- everything that comes from the catalogue ---------- */
  function draw() {
  const PARTS = CAT.parts, SIZES = CAT.sizes, WEBS = CAT.webs.map(w => [w.name, w.slug, w.sizes]), LEATHER = CAT.colours.leather.map(c => [c.name, c.hex]);
  const LACE = CAT.colours.lace.length, STITCH = CAT.colours.stitching.length, FONTS = CAT.fonts.length;
  const LOGOS = CAT.logos.map(l => [l.name, 'logo-' + l.slug + '.webp']), FLAGS = CAT.flags.map(f => [f.nl, 'flag-' + f.slug + '.svg']);
  const POSITIONS = CAT.positions.map(p => ({ id: p.id, sizes: p.sizes, ...(ABOUT[p.id] || { name: p.nl, sub: '', build: '' }) }));
  $('#ch-count').textContent = 'Vanaf ' + S.eur(CAT.price.base);
  $('#ch-facts').textContent = `${PARTS} onderdelen in kleur · ${WEBS.length} webs · ${SIZES.length} maten · ${CAT.views} kanten`;

  /* ---------- positions ---------- */
  const websFor = p => WEBS.filter(w => w[2].some(s => p.sizes.includes(s)));
  $('#czp-pos').innerHTML = POSITIONS.map((p, i) => {
    const webs = websFor(p);
    return `<a class="czp-pos rv" style="--i:${i}" href="${open(2, STATE[p.id])}" aria-label="Start met een handschoen voor ${esc(p.name)}">
      <span class="czp-pos-ph"><img data-src="${DIR}model-${p.id}.webp" alt="" width="640" height="760"></span>
      <span class="czp-pos-tx">
        <small class="mono">${esc(p.sub)}</small>
        <b>${esc(p.name)}</b>
        <span class="czp-lab">Geadviseerde maten</span>
        <span class="czp-sizes">${p.sizes.map(esc).join('<i>·</i>')}</span>
        <span class="czp-lab">${webs.length} webs in deze maten</span>
        <span class="czp-webs">${webs.map(w => esc(w[0])).join(' · ')}</span>
        <span class="czp-ex">Op de foto: ${esc(p.build)}</span>
        <span class="czp-start">Start met dit model ${arrow}</span>
      </span></a>`;
  }).join('');

  /* ---------- what you can choose ---------- */
  const tile = (n, cls, name, text, art) => `<article class="czp-tile czp-t-${cls} rv" style="--i:${(n - 2) % 3}">
      <span class="czp-n mono">0${n} / 07</span>
      <h3><a href="${open(n)}">${name} ${arrow}</a></h3>
      <p>${text}</p>
      ${art}
    </article>`;
  $('#czp-tiles').innerHTML = [
    tile(2, 'fit', 'Hand, maat &amp; vingerbescherming', `Rechts- of linkshandig, ${SIZES.length} maten van ${esc(SIZES[0])} tot ${esc(SIZES[SIZES.length - 1])}, met of zonder vingerpad of vingerkap.`,
      `<div class="czp-art czp-fit"><div><span class="czp-lab">Werphand</span><div class="czp-chips"><span>Rechts</span><span>Links</span></div></div>
        <div><span class="czp-lab">Maat</span><div class="czp-chips">${SIZES.map(s => `<span class="mono">${esc(s)}</span>`).join('')}</div></div>
        <div><span class="czp-lab">Vingerbescherming</span><div class="czp-chips"><span>Geen</span><span>Vingerpad</span><span>Vingerkap</span></div></div></div>`),
    tile(3, 'web', 'Type web', `${WEBS.length} webs. Niet elk web is er in elke maat: onder elk web staan de maten waarin SSK het maakt.`,
      `<div class="czp-art czp-webgrid">${WEBS.map(w => `<figure><img data-src="${DIR}web-${w[1]}.webp" onerror="this.hidden=true" alt="" width="300" height="400"><figcaption><b>${esc(w[0])}</b><small class="mono">${w[2].map(esc).join(' · ')}</small></figcaption></figure>`).join('')}</div>`),
    tile(4, 'colours', 'Kleuren', `${PARTS} onderdelen, elk in een eigen kleur: ${LEATHER.length} leerkleuren, ${LACE} veterkleuren en ${STITCH} stikselkleuren. De achterkant kan ook in crocodile pattern.`,
      `<div class="czp-art czp-swatches">${LEATHER.map(c => `<span style="background:${c[1]}" title="${esc(c[0])}"><i class="sr">${esc(c[0])}</i></span>`).join('')}</div>`),
    tile(5, 'logos', 'Logo\'s', `${LOGOS.length} logo's voor op de pols, van Edge Gold tot Rainbow.`,
      `<div class="czp-art czp-logos">${LOGOS.map(l => `<img data-src="${DIR}${l[1]}" alt="${esc(l[0])}" title="${esc(l[0])}" width="200" height="115">`).join('')}</div>`),
    tile(6, 'name', 'Naam op de handschoen', `Je naam op de duim in ${FONTS} letterstijlen, een nummer, en een vlag van ${FLAGS.length} landen op de wijsvinger.`,
      `<div class="czp-art czp-flags">${FLAGS.map(f => `<img data-src="${DIR}${f[1]}" alt="${esc(f[0])}" title="${esc(f[0])}" width="48" height="32">`).join('')}</div>`),
    tile(7, 'review', 'Controleren', 'Je handschoen van vier kanten en al je keuzes op een rij. Je ontwerp wordt in je browser bewaard en je deelt het als link of als ontwerpcode.', '')
  ].join('');
  }
  draw();

  /* ---------- start from a glove ---------- */
  $('#czp-row').innerHTML = S.COLOURWAYS.map((c, i) => `<a class="rv" style="--i:${i % 5}" href="${c.url.replace('#', '?step=2&lang=nl#')}" aria-label="Open de customizer met het ontwerp ${esc(c.name)}"><img data-src="${c.img.replace('.webp', '-s.webp')}" alt="" width="321" height="380"><span>${esc(c.name)}</span></a>`).join('')
    + `<a class="rv czp-blank" style="--i:4" href="${START}"><span class="czp-plus" aria-hidden="true">+</span><span>Blanco beginnen</span></a>`;
  $('#others').innerHTML = U.rounds();

  U.lazy();   // pictures written with data-src load as they come near, after the page's load event (src/ui.js)

  /* ---------- motion (same as a category page) ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));
  // The page may be older than the catalogue (the copy on Base44 is a snapshot): show the newest when it differs.
  fetch(LIVE, { credentials: 'omit', signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined }).then(r => r.ok ? r.json() : null).then(c => {
    if (!c || c.schema !== CAT.schema || !Array.isArray(c.webs) || !c.webs.length || JSON.stringify(c) === JSON.stringify(CAT)) return;
    const old = CAT; CAT = c;
    try { draw(); } catch (e) { CAT = old; draw(); }
    $$('#czp-pos .rv, #czp-tiles .rv').forEach(el => el.classList.add('in')); U.lazy();
  }).catch(() => {});
  requestAnimationFrame(() => { document.body.classList.add('ready'); title.classList.add('in'); });
  if (fine && !RM) {
    const vis = $('#ch-vis'), ch = $('.ch');
    ch.addEventListener('pointermove', e => { const r = ch.getBoundingClientRect(); vis.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3)); vis.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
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
