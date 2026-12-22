// The page /team/. Its own small document: players open it from WhatsApp on a phone, so it loads nothing it does not need.

export const teamPage = (version, words) => `<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Teambestelling · SSK Europe</title><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#0b0b0c">
<meta property="og:title" content="Teambestelling · SSK Europe"><meta property="og:description" content="Vul je maat, naam en nummer in voor de bestelling van je team."><meta property="og:image" content="https://sskeurope.com/assets/customizer/og.jpg">
<link rel="icon" type="image/svg+xml" href="/assets/brand/favicon.svg"><link rel="stylesheet" href="/team.css?v=${version}"><script defer src="/team.js?v=${version}" data-words="${words}"></script></head>
<body><header><a href="/" aria-label="SSK Europe"><img src="/assets/brand/ssk-full-light.svg" alt="SSK Europe" width="121" height="26"></a><label class="lang"><span class="sr">Taal</span><select id="lang"><option value="nl">NL</option><option value="en">EN</option><option value="de">DE</option><option value="it">IT</option><option value="es">ES</option></select></label></header>
<main id="main" aria-live="polite"><p class="load">…</p></main><noscript><p class="load">Voor deze pagina is JavaScript nodig.</p></noscript></body></html>`;
