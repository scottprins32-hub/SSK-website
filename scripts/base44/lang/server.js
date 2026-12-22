import { translator } from './core.js';
// The page in the visitor's language: ?lang= in the address wins (that is what search engines follow), then the earlier choice.
export const LANGS = ['nl', 'en', 'de', 'it', 'es'];
export function languageOf(request) {
  const asked = new URL(request.url).searchParams.get('lang'); if (LANGS.includes(asked)) return { lang: asked, asked: true };
  const kept = /(?:^|;\s*)ssk_lang=([a-z]{2})(?:;|$)/.exec(request.headers.get('cookie') || '')?.[1]; return { lang: LANGS.includes(kept) ? kept : 'nl', asked: false };
}
const plain = s => s.replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"'), safe = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export function localize(html, { lang, asked, url, dictionaries, version, found = true }) {
  const at = code => { const u = new URL(url.pathname, 'https://sskeurope.com'); const p = url.searchParams.get('p'); if (p && url.pathname === '/product/') u.searchParams.set('p', p); if (code !== 'nl') u.searchParams.set('lang', code); return safe(u.href); };
  let out = html, head = `<link rel="stylesheet" href="/ssk-lang.css?v=${version}">`;
  if (found) head += LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${at(l)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${at('nl')}">`;
  if (lang !== 'nl') {
    const tr = translator(dictionaries[lang], lang), say = s => { const t = tr(plain(s)); return t == null ? s : safe(t); };
    out = out.replace('<html lang="nl"', `<html lang="${lang}"`).replace(/<title>([^<]*)<\/title>/, (_, s) => `<title>${say(s)}</title>`)
      .replace(/(<meta (?:name|property)="(?:description|og:title|og:description|twitter:title|twitter:description)" content=")([^"]*)(")/g, (_, a, s, b) => a + say(s) + b)
      .replace(/(<meta property="og:locale" content=")[^"]*/, '$1' + { en: 'en_GB', de: 'de_DE', it: 'it_IT', es: 'es_ES' }[lang]);
    // A page asked for in a language is its own page for search engines.
    if (asked && found) out = out.replace(/(<link rel="canonical" href=")[^"]*/, (_, a) => a + at(lang));
    head += `<script src="/ssk-lang-${lang}.js?v=${version}"></script>`;
  }
  head += `<script src="/ssk-lang.js?v=${version}"></script>`;
  return out.replace(/<meta charset="utf-8">/i, m => m + head);
}
