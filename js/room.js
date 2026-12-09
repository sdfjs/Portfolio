/* =========================================================
   room.js — only for index.html
   Intro: dark room with the moon → PC turns on → camera zooms
   into the monitor → boot text → the start page.
   The intro plays once per visit (sessionStorage remembers it).
   ========================================================= */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const body = document.body;
  const cam = $('cam'), scene = $('scene'), screen = $('screen'), inner = $('inner');

  /* ---------- 1. Place the 1600x900 room so it covers the window ---------- */
  const SCR = {x:1090, y:405, w:210, h:130};          // the monitor screen in the picture
  const FOCUS = {moon: 445, pc: SCR.x + SCR.w / 2};   // what the camera looks at (x in picture)
  let focus = 'pc';

  // x position of the room so that a focus point is in the middle (never showing empty space)
  function leftFor(f, W){
    const left = innerWidth / 2 - FOCUS[f] / 1600 * W;
    return Math.min(0, Math.max(innerWidth - W, left));
  }
  function layout(){
    const vw = innerWidth, vh = innerHeight;
    const W = Math.max(vw, vh * 16 / 9), H = W * 9 / 16;   // like background-size: cover
    const left = leftFor('pc', W);
    Object.assign(scene.style, {width: W + 'px', height: H + 'px', left: left + 'px', top: (vh - H) / 2 + 'px'});
    // looking at the moon = the room moved sideways with transform (smooth, no layout jump)
    scene.style.transform = focus === 'moon' ? `translateX(${leftFor('moon', W) - left}px)` : '';
    const k = W / 1600;
    Object.assign(screen.style, {left: SCR.x * k + 'px', top: SCR.y * k + 'px', width: SCR.w * k + 'px', height: SCR.h * k + 'px'});
    // draw the page at window width and shrink it onto the monitor
    const s = SCR.w * k / vw;
    Object.assign(inner.style, {width: vw + 'px', height: SCR.h * k / s + 'px', transform: `scale(${s})`});
  }
  const narrow = () => Math.max(innerWidth, innerHeight * 16 / 9) > innerWidth * 1.4;

  /* ---------- 2. Camera: zoom into / out of the monitor ---------- */
  function zoomTransform(){
    const r = screen.getBoundingClientRect();
    const s = Math.max(innerWidth / r.width, innerHeight / r.height);
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    return `translate(${innerWidth / 2 - cx * s}px, ${innerHeight / 2 - cy * s}px) scale(${s})`;
  }
  async function zoomIn(){
    setRoomMode(false);
    if (!reduce){
      cam.classList.add('moving');
      cam.style.transform = zoomTransform();
      await sleep(1750);
    }
    body.classList.add('fs');
    cam.classList.remove('moving');
    cam.style.transform = '';
  }
  async function zoomOut(){
    body.classList.remove('fs');
    layout();
    if (!reduce){
      cam.style.transform = zoomTransform();
      void cam.offsetWidth;                       // apply the start position before animating
      cam.classList.add('moving');
      cam.style.transform = '';
      await sleep(1750);
      cam.classList.remove('moving');
    }
    setRoomMode(true);
  }
  // in room mode the monitor works like a button
  function setRoomMode(on){
    body.classList.toggle('room', on);
    if (on){
      screen.setAttribute('role', 'button');
      screen.setAttribute('tabindex', '0');
      screen.setAttribute('aria-label', 'Zoom into the screen');
      screen.focus();
    } else {
      ['role', 'tabindex', 'aria-label'].forEach(a => screen.removeAttribute(a));
    }
  }

  /* ---------- 3. Boot text (visual only) ---------- */
  const lines = [
    'Initializing secure shell...',
    'Loading kernel modules...',
    'Establishing encrypted connection...',
    'Bypassing firewall...',
    'Decrypting portfolio data...',
    'Verifying identity: ANDRII_POPOV'
  ];
  const out = $('bootLines');
  let skipped = false, finished = false;

  async function typeLine(text){
    const row = document.createElement('div'); row.className = 'row';
    const l = document.createElement('span'), r = document.createElement('span');
    row.append(l, r); out.appendChild(row);
    for (let i = 1; i <= text.length; i++){ if (skipped) return; l.textContent = text.slice(0, i); await sleep(9); }
    if (text.startsWith('Bypassing')){ r.className = 'wait'; r.textContent = '[ WAIT ]'; await sleep(450); }
    r.className = 'ok'; r.textContent = '[ OK ]';
    await sleep(70);
  }
  async function progress(){
    const bar = document.createElement('div'); bar.className = 'bar'; out.appendChild(bar);
    for (let p = 0; p <= 100; p += 5){
      if (skipped) return;
      const n = Math.round(p / 100 * 24);
      bar.textContent = '[' + '█'.repeat(n) + '░'.repeat(24 - n) + '] ' + p + '%';
      await sleep(25);
    }
  }

  /* ---------- 4. The intro, step by step ---------- */
  async function intro(){
    $('boot').classList.add('run');                    // hide the page behind a black screen
    $('boot').style.opacity = '0';
    await sleep(1600); if (skipped) return;            // dark room with the moon
    if (focus === 'moon'){                             // phones: pan from the moon to the PC
      focus = 'pc';
      scene.style.transition = 'transform 1.8s cubic-bezier(.65,0,.35,1)';
      layout(); await sleep(1850); scene.style.transition = '';
      if (skipped) return;
    }
    body.classList.add('on');                          // PC turns on
    $('crt').classList.add('go');
    await sleep(650); if (skipped) return;
    $('crt').classList.add('done');
    $('boot').style.opacity = '';
    $('idle').classList.add('show');
    await sleep(700); if (skipped) return;
    await zoomIn(); if (skipped) return;               // camera to the monitor
    $('idle').classList.remove('show');
    for (const t of lines){ if (skipped) return; await typeLine(t); }
    await progress(); if (skipped) return;
    await sleep(120);
    $('granted').classList.add('show'); $('boot').classList.add('g');
    await sleep(850);
    if (!skipped) openSite();
  }

  function openSite(){
    if (finished) return;
    finished = true;
    focus = 'pc'; scene.style.transition = ''; layout();
    body.classList.add('on', 'fs', 'site-open');
    cam.classList.remove('moving'); cam.style.transform = '';
    $('crt').classList.add('done'); $('idle').classList.remove('show');
    const boot = $('boot');
    boot.style.opacity = '';
    boot.classList.add('hide');
    setTimeout(() => boot.remove(), 500);
    $('skip').hidden = true;
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
    document.dispatchEvent(new Event('site:open'));    // main.js starts the typewriter
  }
  function skip(){ if (!finished){ skipped = true; openSite(); } }

  /* ---------- 5. Controls ---------- */
  $('skip').addEventListener('click', skip);
  addEventListener('keydown', e => {
    if (e.key === 'Enter' && !finished) skip();
    if (e.key === 'Escape' && finished && body.classList.contains('fs')) zoomOut();
  });
  $('roomBtn').addEventListener('click', zoomOut);
  screen.addEventListener('click', () => { if (body.classList.contains('room')) zoomIn(); });
  screen.addEventListener('keydown', e => {
    if (body.classList.contains('room') && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); zoomIn(); }
  });
  addEventListener('resize', layout);

  // click the cat: it blinks and flicks its tail
  const cat = document.querySelector('.cat');
  if (cat){
    cat.addEventListener('click', () => {
      cat.classList.remove('poke');
      void cat.getBoundingClientRect();      // restart the animation
      cat.classList.add('poke');
    });
    cat.addEventListener('animationend', e => { if (e.animationName === 'tailflick') cat.classList.remove('poke'); });
  }

  /* ---------- 6. Start ---------- */
  let seen = false;
  try { seen = sessionStorage.getItem('introSeen') === '1'; } catch (e) {}
  if (narrow() && !reduce && !seen) focus = 'moon';
  layout();
  body.classList.add('ready');
  if (reduce || seen) openSite();     // intro already watched (or less motion wanted): go straight to the page
  else intro();
})();
