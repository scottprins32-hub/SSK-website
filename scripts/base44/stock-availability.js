/* The feed contains public statuses only. CCV validates stock again at checkout. */
(function () {
  const id = window.SSK_PRODUCT_ID;
  if (!id || !/^[a-z0-9]{1,12}$/.test(id)) return;
  const bucket = (parseInt(id.slice(-1), 36) % 16).toString(16);
  const origin = 'https://scottprins32-hub.github.io/SSK-website/';
  const statuses = {
    in_stock: 'Op voorraad',
    out_of_stock: 'Uitverkocht',
    backorder: 'Te bestellen · controleer de levertijd',
    check_delivery: 'Niet op voorraad · controleer de levertijd',
    not_orderable: 'Online bestellen is momenteel niet mogelijk',
    unknown: 'Controleer de actuele voorraad in de webshop',
  };
  const canonical = value => String(value).trim().toLocaleLowerCase('nl');
  const isSize = name => /^(?:maat|maten|sizes?|japanse maat)\b/i.test(name);
  const element = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const stockRequest = fetch(new URL(`inventory/${bucket}.json`, origin), { signal: AbortSignal.timeout(2500) })
    .then(response => response.ok ? response.json() : null)
    .catch(() => null);
  Promise.all([window.PDATA, stockRequest]).then(([product, feed]) => {
    const buttonGroup = document.querySelector('#info .pd-cta');
    if (!product || !buttonGroup) return;
    const time = Date.parse(feed?.at);
    const age = Date.now() - time;
    const item = Number.isFinite(age) && age >= -60000 && age < 3 * 3600000 ? feed.products?.[id] : null;
    if (!item) {
      if (product.opts?.some(([name]) => isSize(name))) {
        const note = document.querySelector('#pd-size-note');
        if (note) note.textContent = statuses.unknown;
      }
      return;
    }

    const options = new Map();
    for (const variant of item.variants) for (const [label, value] of variant.choices) {
      if (!options.has(label)) options.set(label, new Set());
      options.get(label).add(value);
    }
    const availability = element('section', 'pd-opt ssk-availability');
    availability.setAttribute('aria-label', 'Voorraad en uitvoering');
    const previousStock = document.querySelector('#info .pd-stock');
    if (previousStock) previousStock.remove();
    const selected = new Map();
    let previousSize = document.querySelector('#pd-size')?.value;
    if (!previousSize) {
      try { previousSize = sessionStorage.getItem('ssk-product-size:' + window.PKEY); } catch { /* Optional. */ }
    }
    const controls = [];
    for (const [label, choices] of options) {
      const field = element('label', 'pd-opt');
      field.append(element('strong', '', label));
      const select = element('select', 'pd-size');
      select.append(new Option('Maak een keuze', ''));
      for (const value of choices) select.append(new Option(value, value));
      if (isSize(label) && choices.has(previousSize)) select.value = previousSize;
      else if (choices.size === 1) select.value = choices.values().next().value;
      controls.push([label, select]);
      field.append(select);
      availability.append(field);
    }
    // Replace only selectors and option summaries covered by the CCV matrix.
    const covered = new Set([...options.keys()].map(canonical));
    for (const section of document.querySelectorAll('#info .pd-opt')) {
      const label = section.querySelector('h2')?.textContent;
      if (label && covered.has(canonical(label))) section.hidden = true;
    }
    const message = element('p', 'pd-size-note');
    message.setAttribute('aria-live', 'polite');
    availability.append(message);
    buttonGroup.before(availability);
    const primary = document.querySelector('#buy span');
    const mobile = document.querySelector('#buybar a span');

    function updateAvailability() {
      selected.clear();
      for (const [label, select] of controls) if (select.value) selected.set(label, select.value);
      let state = item.state;
      if (controls.length) {
        const matches = item.variants.filter(variant => {
          const combination = new Map(variant.choices);
          return [...selected].every(([label, choice]) => combination.get(label) === choice);
        });
        if (!matches.length) {
          message.textContent = 'Deze combinatie is niet leverbaar. Kies een andere uitvoering.';
          state = 'not_orderable';
        } else if (selected.size < controls.length) {
          message.textContent = 'Kies de uitvoering om de voorraad te bekijken.';
          state = 'unknown';
        } else {
          const states = new Set(matches.map(variant => variant.state));
          state = states.size === 1 ? states.values().next().value : 'unknown';
          message.textContent = statuses[state] || statuses.unknown;
        }
      } else {
        message.textContent = statuses[state] || statuses.unknown;
      }
      const unavailable = state === 'out_of_stock' || state === 'not_orderable';
      if (primary) primary.textContent = unavailable ? 'Bekijk in de webshop' : 'Bestel in de webshop';
      if (mobile) mobile.textContent = unavailable ? 'Bekijk product' : 'Naar webshop';
      if (selected.size && !unavailable) message.append(document.createTextNode(' Je bevestigt je keuze in de webshop.'));
      const size = controls.find(([label]) => isSize(label));
      if (size) {
        try { sessionStorage.setItem('ssk-product-size:' + window.PKEY, size[1].value); } catch { /* Optional. */ }
      }
    }
    for (const [, control] of controls) control.addEventListener('change', updateAvailability);
    updateAvailability();
  }).catch(() => { /* Keep the native product information if the feed is unavailable. */ });
})();
