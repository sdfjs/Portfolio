/* =========================================================
   ctf.js — only for secret.html (mini CTF)
   The flags are NOT written here. Only their SHA-256 hashes are,
   so reading this file does not give away the answers.
   ========================================================= */
(() => {
  const t = (en, nn, ru) => (window.site ? window.site.t(en, nn, ru) : en);
  const HASHES = [
    'c5c8705bc1be2d75c0e25081c9a52ab81f90b50ad8ee73e38467740f9a844fc9',   // flag 1: HTML comment in secret.html
    'ebba5f56cd41fc4720e13650574cbaaaffa84af9a78ff33b1adfbcf09cd36c81',   // flag 2: robots.txt
    'fb2b2a15e8203876d0c2f8e960751a3970aa9835a250daf0c22a30cf6c693c91'    // flag 3: base64 string
  ];
  const LESSONS = [
    ['Correct! HTML comments are public: anyone can press Ctrl+U and read them. Never put passwords or keys there.',
     'Rett! HTML-kommentarar er offentlege: alle kan trykkje Ctrl+U og lese dei. Legg aldri passord eller nøklar der.',
     'Верно! HTML-комментарии видны всем: любой может нажать Ctrl+U и прочитать их. Никогда не храни там пароли или ключи.'],
    ['Correct! robots.txt is a public file. It tells search engines what to skip, and it tells attackers where to look.',
     'Rett! robots.txt er ei offentleg fil. Ho fortel søkjemotorar kva dei skal hoppe over, og ho fortel angriparar kvar dei skal leite.',
     'Верно! robots.txt — открытый файл. Он говорит поисковикам, что пропускать, а атакующим — где искать.'],
    ['Correct! Base64 is encoding, not encryption. Anyone can decode it without a key.',
     'Rett! Base64 er koding, ikkje kryptering. Alle kan dekode det utan nøkkel.',
     'Верно! Base64 — это кодирование, а не шифрование. Любой может раскодировать его без ключа.']
  ];
  const solved = new Set();

  async function sha256(text){
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function updateScore(){
    document.getElementById('score').textContent =
      t(`Flags found: ${solved.size} / 3`, `Flagg funne: ${solved.size} / 3`, `Найдено флагов: ${solved.size} / 3`);
    document.getElementById('win').classList.toggle('show', solved.size === 3);
  }

  document.querySelectorAll('.flag-form').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const i = +form.dataset.index;
      const input = form.querySelector('input');
      const result = form.querySelector('.result');
      if (!window.crypto || !crypto.subtle){
        result.textContent = t('Open the site over https to check flags.', 'Opne sida over https for å sjekke flagg.', 'Открой сайт по https, чтобы проверять флаги.');
        return;
      }
      const ok = (await sha256(input.value.trim())) === HASHES[i];
      result.className = 'result ' + (ok ? 'good' : 'bad');
      result.textContent = ok ? t(...LESSONS[i]) : t('Not the right flag. Look again.', 'Ikkje rett flagg. Leit litt til.', 'Это не тот флаг. Поищи ещё.');
      if (ok){
        solved.add(i);
        form.closest('.challenge').classList.add('solved');
        input.setAttribute('aria-invalid', 'false');
      } else {
        input.setAttribute('aria-invalid', 'true');
      }
      updateScore();
    });
  });
  document.addEventListener('lang:change', updateScore);
  updateScore();
})();
