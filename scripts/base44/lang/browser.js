// In the browser: translate what the site puts on screen, fetch the product text in the visitor's language, and offer the choice.
(() => {
  const LANGS = { nl: 'Nederlands', en: 'English', de: 'Deutsch', it: 'Italiano', es: 'Español' }, root = document.documentElement, lang = LANGS[root.lang] ? root.lang : 'nl';
  const store = value => { document.cookie = 'ssk_lang=' + value + '; path=/; max-age=31536000; samesite=lax' + (location.protocol === 'https:' ? '; secure' : ''); try { localStorage.setItem('ssk-lang', value); } catch { /* The cookie is enough. */ } };
  const choose = value => { store(value); const u = new URL(location.href); if (value === 'nl') u.searchParams.delete('lang'); else u.searchParams.set('lang', value); if (u.href === location.href) location.reload(); else location.assign(u); };

  // Product texts: the shop's own file plus our translation of its description. Without one, the original stays.
  const get = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const m = /\/product\/d\/([a-z0-9]+)\.json$/.exec(typeof input === 'string' ? input : input?.url || ''); if (!m) return get(input, init);
    const url = typeof input === 'string' ? input : input.url;
    const mine = get(url.replace(/d\/([a-z0-9]+\.json)$/, 'l/' + lang + '/$1'), { signal: AbortSignal.timeout(5000) }).then(r => r.ok ? r.json() : null).catch(() => null);
    return get(input, init).then(async r => { if (!r.ok) return r; const [d, t] = await Promise.all([r.clone().json(), mine]); if (!d || !t || typeof t.desc !== 'string') return r; return new Response(JSON.stringify({ ...d, desc: t.desc }), { status: 200, headers: { 'Content-Type': 'application/json' } }); });
  };

  const tr = lang === 'nl' ? null : window.SSK_TR;
  if (tr) {
    const SKIP = '[translate=no],.name,.prose,.sg-tx b,script,style,noscript,textarea', ATTRS = ['placeholder', 'aria-label', 'title', 'alt'], made = new WeakMap();
    const words = node => {
      if (made.get(node) === node.data) return; const parent = node.parentElement; if (!parent || parent.closest(SKIP)) return;
      const out = tr(node.data); if (out == null) return;
      // An option without a value of its own is sent by its text: keep the shop's own word as the value.
      if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) parent.setAttribute('value', parent.text);
      made.set(node, out); node.data = out;
    };
    const attrs = el => { for (const a of ATTRS) { const v = el.getAttribute(a); if (!v || el.closest('[translate=no]')) continue; const out = tr(v); if (out != null) el.setAttribute(a, out); } };
    const walk = node => {
      if (node.nodeType === 3) return words(node); if (node.nodeType !== 1 || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(node.tagName)) return;
      attrs(node); const it = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT), todo = []; while (it.nextNode()) todo.push(it.currentNode);
      for (const n of todo) n.nodeType === 3 ? words(n) : attrs(n);
    };
    new MutationObserver(list => { for (const m of list) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') words(m.target); else attrs(m.target); })
      .observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    walk(root);
  }

  const SAY = { nl: 'Taal', en: 'Language', de: 'Sprache', it: 'Lingua', es: 'Idioma' }, TIP = { en: ['This shop is also available in English.', 'Continue in English'], de: ['Diesen Shop gibt es auch auf Deutsch.', 'Auf Deutsch weiter'], it: ['Questo negozio è disponibile anche in italiano.', 'Continua in italiano'], es: ['Esta tienda también está en español.', 'Continuar en español'] };
  const place = () => {
    const bar = document.querySelector('.topbar'); if (!bar || bar.querySelector('.ssk-lang')) return !!bar;
    const box = document.createElement('label'), pick = document.createElement('select'), word = document.createElement('span'); box.className = 'ssk-lang s4'; box.setAttribute('translate', 'no'); word.textContent = SAY[lang]; box.append(word, pick);
    for (const [code, name] of Object.entries(LANGS)) { const o = new Option(name, code, code === lang, code === lang); o.lang = code; pick.add(o); }
    pick.setAttribute('aria-label', SAY[lang]); pick.onchange = () => choose(pick.value); bar.append(box); return true;
  };
  const tip = () => {
    let known; try { known = localStorage.getItem('ssk-lang'); } catch { return; }
    const wish = (navigator.languages || [navigator.language || '']).map(l => l.slice(0, 2)); if (known || lang !== 'nl' || wish.includes('nl')) return; const best = wish.find(l => TIP[l]); if (!best) return;
    const box = document.createElement('div'), text = document.createElement('span'), yes = document.createElement('button'), no = document.createElement('button'); box.className = 'ssk-langtip'; box.lang = best; box.setAttribute('role', 'region'); box.setAttribute('aria-label', SAY[best]); box.setAttribute('translate', 'no');
    text.textContent = TIP[best][0]; yes.textContent = TIP[best][1]; no.textContent = '×'; no.setAttribute('aria-label', 'Nederlands'); yes.type = no.type = 'button'; yes.onclick = () => choose(best); no.onclick = () => { store('nl'); box.remove(); }; box.append(text, yes, no); document.body.append(box);
  };
  if (lang !== 'nl') try { localStorage.setItem('ssk-lang', lang); } catch { /* Optional. */ }
  const seek = new MutationObserver(() => { if (place()) seek.disconnect(); }); if (!place()) seek.observe(root, { subtree: true, childList: true }); setTimeout(() => seek.disconnect(), 20000);
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', tip, { once: true }); else tip();
})();
