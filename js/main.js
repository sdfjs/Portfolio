/* =========================================================
   main.js — JavaScript used on ALL pages
   Each part only runs if its elements exist on the page.
   1. Language switch EN / NN / RU (all pages)
   2. Secret key combo          (all pages)
   3. Typewriter text           (index.html)
   4. Skill bars                (skills.html)
   5. Filter buttons            (projects.html, security.html)
   6. Copy email button         (contact.html)
   7. Contact form check        (contact.html)
   8. CV download in the right language (cv.html)
   ========================================================= */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- 1. Language switch: English / Nynorsk / Russian ----------
     English is written in the HTML. Nynorsk is in data-nn="...", Russian in data-ru="...".
     The first time we switch, we save the English in data-en so we can switch back. */
  const LANGS = ['en', 'nn', 'ru'];
  function startLang(){
    try {
      const saved = localStorage.getItem('lang');
      if (LANGS.includes(saved)) return saved;
    } catch (e) {}
    const nav = (navigator.language || '').toLowerCase();
    if (/^(nn|nb|no)\b/.test(nav)) return 'nn';
    if (/^(ru|uk)\b/.test(nav)) return 'ru';
    return 'en';
  }
  let lang = 'en';
  // t('English', 'Nynorsk', 'Русский') returns the text in the current language
  const t = (en, nn, ru) => (lang === 'nn' ? nn : lang === 'ru' ? (ru || en) : en);

  // swap one kind of text: what = how to read/write it, key = the data-attribute name part
  function swap(selector, enKey, otherKey, get, set){
    document.querySelectorAll(selector).forEach(el => {
      if (el.dataset[enKey] === undefined) el.dataset[enKey] = get(el);
      const other = lang === 'en' ? undefined : el.dataset[lang + otherKey];
      set(el, other !== undefined ? other : el.dataset[enKey]);
    });
  }
  function applyLang(next){
    lang = LANGS.includes(next) ? next : 'en';
    document.documentElement.lang = lang;
    // text inside elements
    document.querySelectorAll('[data-nn],[data-ru]').forEach(el => {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      const other = lang === 'en' ? undefined : el.dataset[lang];
      el.innerHTML = other !== undefined ? other : el.dataset.en;
    });
    swap('[data-nn-content]', 'enContent', 'Content', el => el.content, (el, v) => el.content = v);
    swap('[data-nn-aria]', 'enAria', 'Aria', el => el.getAttribute('aria-label') || '', (el, v) => el.setAttribute('aria-label', v));
    swap('[data-nn-alt]', 'enAlt', 'Alt', el => el.alt, (el, v) => el.alt = v);
    document.querySelectorAll('[data-lang-select]').forEach(sel => sel.value = lang);
    try { localStorage.setItem('lang', lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('lang:change', {detail: lang}));
  }
  document.querySelectorAll('[data-lang-select]').forEach(sel =>
    sel.addEventListener('change', () => applyLang(sel.value)));
  applyLang(startLang());
  // other scripts (terminal.js, design.js, ctf.js) use the same language
  window.site = {lang: () => lang, t, setLang: applyLang};

  /* ---------- 2. Secret: ↑ ↑ ↓ ↓ ← → ← → B A opens the hidden page ---------- */
  const code = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
  let pos = 0;
  addEventListener('keydown', e => {
    const key = e.key.toLowerCase();
    pos = key === code[pos] ? pos + 1 : (key === code[0] ? 1 : 0);
    if (pos === code.length){ pos = 0; location.href = 'secret.html'; }
  });

  /* ---------- 3. Typewriter: <span data-type="English" data-type-nn="Nynorsk"> ---------- */
  const typed = document.querySelectorAll('[data-type]');
  const typeText = el => (lang === 'nn' && el.dataset.typeNn) || (lang === 'ru' && el.dataset.typeRu) || el.dataset.type;
  let typingDone = false;
  async function typeAll(){
    for (const el of typed){
      const text = typeText(el);
      if (reduce){ el.textContent = text; continue; }
      el.textContent = '';
      for (let i = 1; i <= text.length; i++){ el.textContent = text.slice(0, i); await sleep(28); }
    }
    typingDone = true;
  }
  if (typed.length){
    // on the start page we wait until the intro is finished (room.js sends "site:open")
    if (document.body.classList.contains('has-room')) document.addEventListener('site:open', typeAll, {once: true});
    else typeAll();
    document.addEventListener('lang:change', () => { if (typingDone) typed.forEach(el => el.textContent = typeText(el)); });
  }

  /* ---------- 4. Skill bars fill up when they scroll into view ---------- */
  const skills = document.querySelectorAll('.skill');
  function drawSkill(el, level){
    const n = Math.round(level / 100 * 20);
    el.querySelector('.b').textContent = '[' + '█'.repeat(n) + '░'.repeat(20 - n) + ']';
    el.querySelector('.p').textContent = level + '%';
  }
  if (skills.length){
    skills.forEach(s => drawSkill(s, reduce ? +s.dataset.level : 0));
    if (!reduce){
      const io = new IntersectionObserver(entries => entries.forEach(e => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const target = +e.target.dataset.level;
        let v = 0;
        const tick = () => { drawSkill(e.target, Math.min(v, target)); if (v < target) { v += 5; setTimeout(tick, 55); } };
        tick();
      }), {threshold: .6});
      skills.forEach(s => io.observe(s));
    }
  }

  /* ---------- 5. Filter buttons: <button data-filter="kind"> + <ul id="filterList"><li data-kind> ---------- */
  const filterBtns = document.querySelectorAll('[data-filter]');
  const items = document.querySelectorAll('#filterList > li');
  const count = document.getElementById('count');
  const isLog = document.querySelector('.entries') !== null;
  function updateCount(){
    if (!count) return;
    const shown = [...items].filter(li => !li.hidden).length;
    count.textContent = isLog
      ? t(`Showing ${shown} of ${items.length} notes`, `Viser ${shown} av ${items.length} notat`, `Показано ${shown} из ${items.length} заметок`)
      : t(`Showing ${shown} of ${items.length} projects`, `Viser ${shown} av ${items.length} prosjekt`, `Показано ${shown} из ${items.length} проектов`);
  }
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    const kind = btn.dataset.filter;
    filterBtns.forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
    items.forEach(li => li.hidden = !(kind === 'all' || li.dataset.kind === kind));
    updateCount();
  }));
  if (items.length){ updateCount(); document.addEventListener('lang:change', updateCount); }

  /* ---------- 6. Copy email to clipboard ---------- */
  const copyBtn = document.getElementById('copyBtn');
  if (copyBtn){
    copyBtn.addEventListener('click', async () => {
      const msg = document.getElementById('copied');
      try {
        await navigator.clipboard.writeText(document.getElementById('email').textContent);
        msg.textContent = t('Copied to clipboard', 'Kopiert', 'Скопировано');
      } catch {
        msg.textContent = t('Select the address to copy it', 'Merk adressa for å kopiere ho', 'Выдели адрес, чтобы скопировать');
      }
      setTimeout(() => msg.textContent = '', 2500);
    });
  }

  /* ---------- 7. Contact form: check the fields, then open the email app ---------- */
  const form = document.getElementById('contactForm');
  if (form){
    const rules = {
      name:    v => v.trim().length >= 2 || t('Write your name (at least 2 letters).', 'Skriv namnet ditt (minst 2 bokstavar).', 'Напиши своё имя (минимум 2 буквы).'),
      from:    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || t('Write a valid email, like name@example.com.', 'Skriv ei gyldig e-postadresse, til dømes namn@døme.no.', 'Напиши правильную почту, например name@example.com.'),
      message: v => v.trim().length >= 10 || t('Write a message of at least 10 characters.', 'Skriv ei melding på minst 10 teikn.', 'Напиши сообщение минимум из 10 символов.')
    };
    function check(field){
      const result = rules[field.name](field.value);
      const ok = result === true;
      field.parentElement.classList.toggle('invalid', !ok);
      field.setAttribute('aria-invalid', ok ? 'false' : 'true');
      document.getElementById(field.id + '-error').textContent = ok ? '' : result;
      return ok;
    }
    form.querySelectorAll('input, textarea').forEach(f => f.addEventListener('blur', () => check(f)));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const firstBad = [...form.querySelectorAll('input, textarea')].find(f => !check(f));
      const status = document.getElementById('formStatus');
      if (firstBad){ firstBad.focus(); status.textContent = ''; return; }
      const subject = encodeURIComponent(t('Portfolio: message from ', 'Portefølje: melding frå ', 'Портфолио: сообщение от ') + form.name.value.trim());
      const body = encodeURIComponent(form.message.value.trim() + '\n\n' + form.name.value.trim() + '\n' + form.from.value.trim());
      window.location.href = `mailto:${form.dataset.email}?subject=${subject}&body=${body}`;
      status.textContent = t('Your email app opens with the message ready. Press send there.',
                             'E-postprogrammet ditt opnar seg med meldinga klar. Trykk send der.',
                             'Откроется почтовая программа с готовым письмом. Нажми там «Отправить».');
    });
  }

  /* ---------- 8. CV: download the PDF in the language you are reading ---------- */
  const cvBtn = document.getElementById('cvDownload');
  if (cvBtn){
    const setHref = () => cvBtn.href = cvBtn.dataset[lang + 'Href'] || cvBtn.dataset.enHref;
    setHref();
    document.addEventListener('lang:change', setHref);
  }
})();
