// Dutch in, one of four languages out. Used by the server (page titles) and by the browser (everything on screen).
// D: Dutch text with every figure written as # -> the translation, with its # in the same order.
export function translator(D, lang) {
  const W = {
    en: { to: 'to', all: 'All', van: 'Clothing from', open: ['Open now · until', 'Closed · opens', 'at', 'Showroom closed on', 'and'], day: ['today', 'tomorrow'], week: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      P: { brand: 'Everything from $1 in the webshop', find: 'Search “$1” in the whole webshop', design: 'Open the customizer with the design $1', glove: 'Start with a glove for $1', photo: 'In the photo: $1', cat: '$1 at SSK Europe. Browse the range online or visit the showroom in Kwintsheul, the Netherlands.' } },
    de: { to: 'bis', all: 'Alle:', van: 'Kleidung von', open: ['Jetzt geöffnet · bis', 'Geschlossen · öffnet', 'um', 'Showroom geschlossen am', 'und'], day: ['heute', 'morgen'], week: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'],
      P: { brand: 'Alles von $1 im Webshop', find: '„$1“ im ganzen Webshop suchen', design: 'Customizer mit dem Design $1 öffnen', glove: 'Mit einem Handschuh starten: $1', photo: 'Auf dem Foto: $1', cat: '$1 bei SSK Europe. Sieh dir das Sortiment online an oder besuche den Showroom in Kwintsheul, Niederlande.' } },
    it: { to: 'a', all: 'Tutto:', van: 'Abbigliamento di', open: ['Aperto ora · fino alle', 'Chiuso · apre', 'alle', 'Showroom chiuso il', 'e'], day: ['oggi', 'domani'], week: ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'],
      P: { brand: 'Tutto di $1 nel webshop', find: 'Cerca “$1” in tutto il webshop', design: 'Apri il customizer con il design $1', glove: 'Inizia con un guanto: $1', photo: 'Nella foto: $1', cat: '$1 da SSK Europe. Guarda l’assortimento online o visita lo showroom di Kwintsheul, Paesi Bassi.' } },
    es: { to: 'a', all: 'Todo:', van: 'Ropa de', open: ['Abierto ahora · hasta las', 'Cerrado · abre', 'a las', 'Showroom cerrado el', 'y'], day: ['hoy', 'mañana'], week: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
      P: { brand: 'Todo de $1 en la tienda online', find: 'Buscar “$1” en toda la tienda', design: 'Abrir el customizer con el diseño $1', glove: 'Empezar con un guante: $1', photo: 'En la foto: $1', cat: '$1 en SSK Europe. Mira el surtido online o visita el showroom de Kwintsheul, Países Bajos.' } },
  }[lang];
  if (!W) return () => null;
  const NUM = /\d+(?:[.,/]\d+)*/g, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null;
  const WEEK = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'], MONTHS = ['jan', 'feb', 'maa', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const month = (name, style) => { const m = MONTHS.indexOf(name.toLowerCase().replace('mrt', 'maa').slice(0, 3)); return m < 0 ? null : new Intl.DateTimeFormat(lang, { month: style, timeZone: 'UTC' }).format(new Date(Date.UTC(2026, m, 5))); };
  const upper = s => s.charAt(0).toUpperCase() + s.slice(1);
  const PATTERNS = [
    [/^Alles van (.+) in de webshop$/, 'brand'], [/^Zoek “(.+)” in de hele webshop$/, 'find'], [/^Open de customizer met het ontwerp (.+)$/, 'design'],
    [/^Start met een handschoen voor (.+)$/, 'glove'], [/^Op de foto: (.+)$/, 'photo'], [/^(.+) bij SSK Europe\. Bekijk het assortiment online of bezoek de showroom in Kwintsheul\.$/, 'cat'],
  ];
  function exact(s) {
    const figures = s.match(NUM) || [], hit = own(D, s.replace(NUM, '#'));
    let i = 0; return hit == null ? null : hit.replace(/#/g, () => figures[i++] ?? '');
  }
  function dates(s) {
    let m = /^Nu open · tot (\d+:\d+)$/.exec(s); if (m) return W.open[0] + ' ' + m[1];
    m = /^Gesloten · opent (\S+) om (\d+:\d+)$/.exec(s); if (m) return [W.open[1], m[1] === 'vandaag' ? W.day[0] : m[1] === 'morgen' ? W.day[1] : W.week[WEEK.indexOf(m[1])], W.open[2], m[2]].join(' ');
    m = /^(Showroom gesloten op )?(\d[\d, ]*(?:en \d+ )?)([a-z]+)(?: en (\d[\d, ]*(?:en \d+ )?)([a-z]+))?(\.?)$/.exec(s);
    if (m && month(m[3], 'long')) { const run = (d, n) => d.trim().replace(/ en /g, ' ' + W.open[4] + ' ') + ' ' + month(n, 'long'); return (m[1] ? W.open[3] + ' ' : '') + run(m[2], m[3]) + (m[4] && month(m[5], 'long') ? ' ' + W.open[4] + ' ' + run(m[4], m[5]) : '') + m[6]; }
    m = /^(\d+) ([a-z]+)\.? (\d{4})$/.exec(s); if (m && month(m[2], 'long')) return m[1] + ' ' + month(m[2], 'long') + ' ' + m[3];
    m = /^([A-Za-z]+)(?: (\d+) ([a-z]{3})\.?)?$/.exec(s); if (m && WEEK.includes(m[1].toLowerCase())) return upper(W.week[WEEK.indexOf(m[1].toLowerCase())]) + (m[2] ? ' ' + m[2] + ' ' + month(m[3], 'short') : '');
    return null;
  }
  function find(s, depth = 0) {
    let hit = exact(s) ?? dates(s); if (hit != null || depth > 3) return hit;
    const next = x => find(x, depth + 1), keep = x => next(x) ?? x; let m;
    for (const [re, name] of PATTERNS) if ((m = re.exec(s))) return W.P[name].replace('$1', () => keep(m[1]));
    if ((m = /^(.+?)( \(\d[\d.]*\)| \( € [\d.,]+ \))$/.exec(s))) { hit = next(m[1]); return hit == null ? null : hit + m[2]; }
    if ((m = /^(.+?): (.+)$/.exec(s))) { hit = next(m[1]); if (hit != null) return hit + ': ' + keep(m[2]); }
    if ((m = /^(.+) t\/m (.+)$/.exec(s)) && s.length < 90) return keep(m[1]) + ' ' + W.to + ' ' + keep(m[2]);
    for (const sep of [' · ', ' / ', ' | ']) if (s.includes(sep)) { const parts = s.split(sep), done = parts.map(next); if (done.some(x => x != null)) return parts.map((p, i) => done[i] ?? p).join(sep); }
    if (s.includes(', ') && s.length < 200) {
      // "Nee, Ja, Achter ( € 4,00 )": try two pieces together first.
      const parts = s.split(', '), out = []; let known = 0;
      for (let i = 0; i < parts.length; i++) { const two = i + 1 < parts.length ? next(parts[i] + ', ' + parts[i + 1]) : null; if (two != null && !next(parts[i + 1])) { out.push(two); known++; i++; continue; } const one = next(parts[i]); if (one != null) known++; else if (/[a-z]{3}/.test(parts[i])) return null; out.push(one ?? parts[i]); }
      return known ? out.join(', ') : null;
    }
    if ((m = /^Alle (.+)$/.exec(s))) { hit = next(upper(m[1])); return hit == null ? null : W.all + ' ' + (lang === 'de' ? hit : hit.toLowerCase()); }
    if ((m = /^Kleding van (.+)$/.exec(s))) return W.van + ' ' + m[1];
    if (/^[a-z]/.test(s) && s.length < 40) { hit = exact(upper(s)); if (hit != null) return lang === 'de' ? hit : hit.toLowerCase(); }
    return null;
  }
  const cache = new Map();
  return text => {
    if (!text || text.length > 900) return null;
    const core = text.replace(/\s+/g, ' ').trim(); if (!/[A-Za-zÀ-ÿ]{2}/.test(core)) return null;
    if (!cache.has(core)) { if (cache.size > 6000) cache.clear(); cache.set(core, find(core)); }
    const hit = cache.get(core); if (hit == null || hit === core) return null;
    return (/^\s/.test(text) ? ' ' : '') + hit + (/\s$/.test(text) ? ' ' : '');
  };
}
