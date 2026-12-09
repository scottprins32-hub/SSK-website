/* The Glove Customizer page: what the customiser offers and the way in.
   Every fact here is copied from the customiser's own catalogue (repo scottprins32-hub/ssk-glove-demo,
   glove_builder/customiser/glove-catalog.js, assets/glove-data.json and commerce-pricing.js, 9 Dec 2026): sizes, webs and the
   sizes each web is made in, positions and their advised sizes, the leather colours, the wrist logos, the flags.
   When the catalogue changes, change it here too. The pictures in assets/customizer/page/ are drawn by the customiser. */
(function () {
  const S = window.SSK, U = window.UI, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer: fine)').matches;
  const esc = U.esc, DIR = S.ROOT + 'assets/customizer/page/';
  const arrow = '<svg class="ui" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  window.SSK_DEFER = false;
  U.mount({ header: U.header(), footer: U.footer2() });

  const PRICE = 374.95, PARTS = 20, VIEWS = 4, FONTS = 12;
  const SIZES = ['11.5"', '11.75"', '12"', '12.25"', '12.5"', '12.75"'];
  const WEBS = [["Spiral I","spiral-i",["11.5\"","11.75\""]],["Standard I","standard-i",["11.5\"","11.75\""]],["SMS","sms",["11.75\""]],["SMK","smk",["11.75\""]],["H","h",["11.75\"","12\"","12.25\"","12.5\"","12.75\""]],["SMLEE","smlee",["11.75\""]],["Modified Trapeze","modified-trapeze",["12\""]],["Basket","basket",["12\"","12.25\""]],["Em Rocket","em-rocket",["12\""]],["Sasaki 1","sasaki-1",["12\""]],["Sasaki 2","sasaki-2",["12\"","12.25\""]],["Closed Diamond Net","closed-diamond-net",["12.25\""]],["Trapeze","trapeze",["12.75\""]]];   // name, picture, the sizes it is made in
  const LEATHER = [["White","#F2F0EA"],["Camel","#D9B97A"],["Cardinal","#A31E31"],["Pink","#B65B84"],["Red","#C8102E"],["Red Orange","#E03C31"],["Orange","#F05A28"],["Pumpkin","#F2A900"],["Chocolate","#6E5248"],["Orange Tan","#E8A33D"],["Cork Tan","#D78F3C"],["Tan","#C98C3F"],["Yellow Tan","#E8B84C"],["Brown","#6B3B25"],["Maroon","#7B2A2F"],["Salmon","#D6967C"],["Kelly Green","#279B48"],["Forest Green","#1C4E2C"],["Mint","#76B49A"],["Turquoise","#16C0DE"],["Royal","#2145D6"],["Columbia","#78A4B8"],["Navy","#2A304A"],["Dark Navy","#131C3E"],["Electric Blue","#0AB5C8"],["Purple","#7F3C88"],["Black","#303132"],["Grey","#7E8288"]];   // name, colour
  const LACE = 29, STITCH = 14;   // how many lace and stitching colours
  const LOGOS = [["Edge Gold","logo-edge-gold.webp"],["Edge Silver","logo-edge-silver.webp"],["Edge Gun Metal","logo-edge-gun-metal.webp"],["Red/Green","logo-red-green.webp"],["Rainbow","logo-rainbow.webp"],["Black/Gold","logo-black-gold.webp"],["Black/Pink","logo-black-pink.webp"],["Black/Purple","logo-black-purple.webp"],["Black/Silver","logo-black-silver.webp"],["Green/Gold","logo-green-gold.webp"],["Winered/Gold","logo-winered-gold.webp"],["Blue/Gold","logo-blue-gold.webp"],["Navy/Gold","logo-navy-gold.webp"],["Silicone Gold","logo-silicone-gold.webp"],["Silicone Silver","logo-silicone-silver.webp"]];
  const FLAGS = [["Nederland","flag-netherlands.svg"],["België","flag-belgium.svg"],["Duitsland","flag-germany.svg"],["Italië","flag-italy.svg"],["Verenigde Staten","flag-usa.svg"],["Japan","flag-japan.svg"],["Curaçao","flag-curacao.svg"],["Aruba","flag-aruba.svg"],["Sint Maarten","flag-sint-maarten.svg"]];
  // Position -> advised sizes (advice only: every size can be ordered), and the example build in its picture.
  const POSITIONS = [
    { id: 'infield', name: 'Binnenveld', sub: '2B / SS', sizes: ['11.5"', '11.75"'], build: 'Spiral I-Web · 11.5" · Navy / Columbia' },
    { id: 'third', name: 'Derde honk / pitcher', sub: '3B / P', sizes: ['11.75"', '12"'], build: 'Modified Trapeze-Web · 12" · Zwart / Goud' },
    { id: 'outfield', name: 'Buitenveld', sub: 'LF / CF / RF', sizes: ['12.5"', '12.75"'], build: 'Trapeze-Web · 12.75" · Cardinal / Wit' },
    { id: 'utility', name: 'Utility', sub: 'Weet ik nog niet', sizes: ['12"', '12.25"'], build: 'H-Web · 12" · Zalm / Mint' }
  ];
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
  $('#ch-count').textContent = 'Vanaf ' + S.eur(PRICE);
  $('#ch-facts').textContent = `${PARTS} onderdelen in kleur · ${WEBS.length} webs · ${SIZES.length} maten · ${VIEWS} kanten`;
  $$('[data-start]').forEach(a => { a.href = START; });
  $('#crumb-home').href = S.ROOT;
  $('#stock-link').href = U.nav('Handschoenen').url;
  $('#ch-vis').innerHTML = ['cardinal', 'zwart-goud', 'nederland'].map((k, i) => `<img src="${S.ROOT}assets/customizer/glove-${k}.webp" alt="" class="f${i}" width="929" height="1100" ${i ? '' : 'fetchpriority="high"'} onerror="this.remove()">`).join('');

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
      `<div class="czp-art czp-webgrid">${WEBS.map(w => `<figure><img data-src="${DIR}web-${w[1]}.webp" alt="" width="300" height="400"><figcaption><b>${esc(w[0])}</b><small class="mono">${w[2].map(esc).join(' · ')}</small></figcaption></figure>`).join('')}</div>`),
    tile(4, 'colours', 'Kleuren', `${PARTS} onderdelen, elk in een eigen kleur: ${LEATHER.length} leerkleuren, ${LACE} veterkleuren en ${STITCH} stikselkleuren. De achterkant kan ook in crocodile pattern.`,
      `<div class="czp-art czp-swatches">${LEATHER.map(c => `<span style="background:${c[1]}" title="${esc(c[0])}"><i class="sr">${esc(c[0])}</i></span>`).join('')}</div>`),
    tile(5, 'logos', 'Logo\'s', `${LOGOS.length} logo's voor op de pols, van Edge Gold tot Rainbow.`,
      `<div class="czp-art czp-logos">${LOGOS.map(l => `<img data-src="${DIR}${l[1]}" alt="${esc(l[0])}" title="${esc(l[0])}" width="200" height="115">`).join('')}</div>`),
    tile(6, 'name', 'Naam op de handschoen', `Je naam op de duim in ${FONTS} letterstijlen, een nummer, en een vlag van ${FLAGS.length} landen op de wijsvinger.`,
      `<div class="czp-art czp-flags">${FLAGS.map(f => `<img data-src="${DIR}${f[1]}" alt="${esc(f[0])}" title="${esc(f[0])}" width="48" height="32">`).join('')}</div>`),
    tile(7, 'review', 'Controleren', 'Je handschoen van vier kanten en al je keuzes op een rij. Je ontwerp wordt in je browser bewaard en je deelt het als link of als ontwerpcode.', '')
  ].join('');

  /* ---------- start from a glove ---------- */
  $('#czp-row').innerHTML = S.COLOURWAYS.map((c, i) => `<a class="rv" style="--i:${i % 5}" href="${c.url.replace('#', '?step=2&lang=nl#')}" aria-label="Open de customizer met het ontwerp ${esc(c.name)}"><img data-src="${c.img.replace('.webp', '-s.webp')}" alt="" width="321" height="380"><span>${esc(c.name)}</span></a>`).join('')
    + `<a class="rv czp-blank" style="--i:4" href="${START}"><span class="czp-plus" aria-hidden="true">+</span><span>Blanco beginnen</span></a>`;
  $('#others').innerHTML = U.rounds();

  U.lazy();   // pictures written with data-src load as they come near, after the page's load event (src/ui.js)

  /* ---------- motion (same as a category page) ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));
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
