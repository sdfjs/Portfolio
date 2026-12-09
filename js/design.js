/* =========================================================
   design.js — only for design.html
   1. Filter by category (Print / Branding / Poster / Photo)
   2. Sort (newest, oldest, A–Z, by program)
   3. Lightbox: click a picture to see it large, with ← → for works with many pages
   ========================================================= */
(() => {
  const t = (en, nn, ru) => (window.site ? window.site.t(en, nn, ru) : en);
  const list = document.getElementById('designList');
  if (!list) return;
  const cards = [...list.children];
  const buttons = document.querySelectorAll('[data-cat]');
  const select = document.getElementById('sortSelect');
  const count = document.getElementById('designCount');
  let category = 'all';

  /* ---------- 1 + 2. Filter and sort ---------- */
  function update(){
    // filter: a card can have several categories, e.g. data-cats="print photo"
    cards.forEach(li => li.hidden = !(category === 'all' || li.dataset.cats.split(' ').includes(category)));

    // sort: compare two cards, then put them back in the new order
    const order = {
      newest: (a, b) => b.dataset.date.localeCompare(a.dataset.date),
      oldest: (a, b) => a.dataset.date.localeCompare(b.dataset.date),
      az:     (a, b) => a.dataset.title.localeCompare(b.dataset.title, 'nn'),
      tool:   (a, b) => a.dataset.tool.localeCompare(b.dataset.tool) || a.dataset.title.localeCompare(b.dataset.title, 'nn')
    }[select.value];
    cards.slice().sort(order).forEach(li => list.appendChild(li));

    const shown = cards.filter(li => !li.hidden).length;
    count.textContent = t(`Showing ${shown} of ${cards.length} works`, `Viser ${shown} av ${cards.length} arbeid`, `Показано ${shown} из ${cards.length} работ`);
  }
  buttons.forEach(btn => btn.addEventListener('click', () => {
    category = btn.dataset.cat;
    buttons.forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
    update();
  }));
  select.addEventListener('change', update);
  document.addEventListener('lang:change', update);
  update();

  /* ---------- 3. Lightbox ---------- */
  const box = document.getElementById('lightbox');
  const img = document.getElementById('lbImg');
  const title = document.getElementById('lbTitle');
  const pos = document.getElementById('lbPos');
  const prev = document.getElementById('lbPrev');
  const next = document.getElementById('lbNext');
  let images = [], index = 0, alt = '';

  function show(){
    img.src = images[index];
    img.alt = images.length > 1 ? `${alt} (${index + 1}/${images.length})` : alt;
    pos.textContent = images.length > 1 ? `${index + 1} / ${images.length}` : '';
    prev.disabled = index === 0;
    next.disabled = index === images.length - 1;
  }
  document.querySelectorAll('.open').forEach(btn => btn.addEventListener('click', () => {
    images = btn.dataset.images.split(',');
    index = 0;
    alt = btn.querySelector('img').alt;
    title.textContent = btn.closest('.work').querySelector('h2').textContent;
    show();
    box.showModal();
  }));
  prev.addEventListener('click', () => { if (index > 0){ index--; show(); } });
  next.addEventListener('click', () => { if (index < images.length - 1){ index++; show(); } });
  document.getElementById('lbClose').addEventListener('click', () => box.close());
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') prev.click();
    if (e.key === 'ArrowRight') next.click();
  });
  // click on the dark background closes it
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
})();
