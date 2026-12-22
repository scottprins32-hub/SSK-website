// On the club clothing page: say that one link collects the whole team's sizes.
(() => {
  const put = () => {
    const pick = document.querySelector('#club-pick'); if (!pick || document.querySelector('#team-invite')) return !!pick;
    const box = document.createElement('div'), text = document.createElement('p'), bold = document.createElement('b'), more = document.createElement('span'), go = document.createElement('a');
    box.id = 'team-invite'; box.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;margin:16px 0 0;padding:14px 0 0;border-top:1px solid currentColor'; text.style.cssText = 'margin:0;flex:1 1 260px'; more.style.display = 'block'; go.className = 'btn btn-red';
    bold.textContent = 'Eén link voor je hele team'; more.textContent = 'Iedereen vult zelf maat, naam en nummer in. Jij krijgt één nette lijst.'; go.href = '/team/'; go.textContent = 'Start een teambestelling';
    go.addEventListener('click', () => { const name = window.sskActiveCatalog?.subs?.[Number(pick.value)]?.name; if (pick.value !== '' && name) go.href = '/team/#nieuw=' + name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); });
    text.append(bold, more); box.append(text, go); pick.parentElement.after(box); return true;
  };
  if (!put()) { const seek = new MutationObserver(() => put() && seek.disconnect()); seek.observe(document.body, { subtree: true, childList: true }); setTimeout(() => seek.disconnect(), 20000); }
})();
