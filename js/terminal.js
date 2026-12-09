/* =========================================================
   terminal.js — the interactive terminal on index.html
   Type a command, press Enter, the site answers.
   ========================================================= */
(() => {
  const out = document.getElementById('shellOut');
  const form = document.getElementById('shellForm');
  const input = document.getElementById('shellIn');
  if (!out || !form) return;
  const t = (en, nn, ru) => (window.site ? window.site.t(en, nn, ru) : en);
  const history = [];
  let hIndex = 0;

  // pages you can "cd" into
  const pages = {
    about: 'about.html', projects: 'projects.html', design: 'design.html', security: 'security.html',
    skills: 'skills.html', cv: 'cv.html', contact: 'contact.html', home: 'index.html', '~': 'index.html'
  };

  // every command returns HTML text (or null to print nothing)
  const commands = {
    help: () => t(
`Commands:
  <b>whoami</b>          who am I
  <b>ls</b>              list the pages
  <b>cd</b> &lt;page&gt;       open a page, e.g. <b>cd projects</b>
  <b>cat about.txt</b>   short info about me
  <b>skills</b>          my top skills
  <b>contact</b>         how to reach me
  <b>lang</b> en|nn|ru   change language
  <b>date</b>            today's date
  <b>clear</b>           clear the screen`,
`Kommandoar:
  <b>whoami</b>          kven er eg
  <b>ls</b>              vis sidene
  <b>cd</b> &lt;side&gt;       opne ei side, t.d. <b>cd projects</b>
  <b>cat about.txt</b>   kort om meg
  <b>skills</b>          dei viktigaste ferdigheitene mine
  <b>contact</b>         korleis du når meg
  <b>lang</b> en|nn|ru   byt språk
  <b>date</b>            dagens dato
  <b>clear</b>           tøm skjermen`,
`Команды:
  <b>whoami</b>          кто я
  <b>ls</b>              список страниц
  <b>cd</b> &lt;страница&gt;   открыть страницу, напр. <b>cd projects</b>
  <b>cat about.txt</b>   коротко обо мне
  <b>skills</b>          мои главные навыки
  <b>contact</b>         как со мной связаться
  <b>lang</b> en|nn|ru   сменить язык
  <b>date</b>            сегодняшняя дата
  <b>clear</b>           очистить экран`),
    whoami: () => t('andrii: IMA student in Bømlo, future IT security specialist.',
                    'andrii: IMA-elev på Bømlo, framtidig IT-tryggleiksspesialist.',
                    'andrii: ученик IMA в Бёмло, будущий специалист по IT-безопасности.'),
    ls: () => '<span class="dim">drwxr-xr-x</span>  about/   projects/   design/   security/   skills/   cv/   contact/',
    'cat': arg => arg === 'about.txt'
      ? t('I like taking things apart to see how they work. Goal: a career in IT security.\nLooking for an apprenticeship (læreplass) in IT.',
          'Eg likar å ta ting frå kvarandre for å sjå korleis dei verkar. Mål: ein karriere innan IT-tryggleik.\nEg ser etter læreplass innan IT.',
          'Люблю разбирать вещи, чтобы понять, как они работают. Цель: карьера в IT-безопасности.\nИщу место ученика (læreplass) в IT.')
      : err(t(`cat: ${esc(arg || '')}: No such file. Try <b>cat about.txt</b>`, `cat: ${esc(arg || '')}: Fila finst ikkje. Prøv <b>cat about.txt</b>`, `cat: ${esc(arg || '')}: файл не найден. Попробуй <b>cat about.txt</b>`)),
    skills: () => 'JavaScript  [████████░░]\nHTML/CSS    [████████░░]\nNetworking  [██████░░░░]\nLinux       [████░░░░░░]',
    contact: () => t('Open <a href="contact.html">contact</a> or type <b>cd contact</b>.', 'Opne <a href="contact.html">kontakt</a> eller skriv <b>cd contact</b>.', 'Открой <a href="contact.html">контакты</a> или набери <b>cd contact</b>.'),
    date: () => new Date().toLocaleDateString(t('en-GB', 'nn-NO', 'ru-RU'), {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'}),
    clear: () => { out.innerHTML = ''; return null; },
    lang: arg => {
      if (!['en', 'nn', 'ru'].includes(arg)) return err(t('Usage: lang en | nn | ru', 'Bruk: lang en | nn | ru', 'Использование: lang en | nn | ru'));
      if (window.site) window.site.setLang(arg);
      return {en: 'Language: English', nn: 'Språk: nynorsk', ru: 'Язык: русский'}[arg];
    },
    cd: arg => {
      const target = pages[(arg || '').replace(/\/$/, '')];
      if (!target) return err(t(`cd: ${esc(arg || '')}: No such directory. Type <b>ls</b>.`, `cd: ${esc(arg || '')}: Mappa finst ikkje. Skriv <b>ls</b>.`, `cd: ${esc(arg || '')}: папка не найдена. Набери <b>ls</b>.`));
      setTimeout(() => location.href = target, 400);
      return t(`Opening ${target}...`, `Opnar ${target}...`, `Открываю ${target}...`);
    },
    sudo: () => err(t('Permission denied. Nice try. (Real hackers know a cheat code...)',
                      'Tilgang nekta. Godt forsøk. (Ekte hackarar kjenner ein juksekode...)',
                      'Доступ запрещён. Хорошая попытка. (Настоящие хакеры знают один чит-код...)')),
    exit: () => t('There is no exit. Only more projects.', 'Det finst ingen utgang. Berre fleire prosjekt.', 'Выхода нет. Только новые проекты.')
  };

  function esc(s){ return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function err(s){ return `<span class="err">${s}</span>`; }
  function print(html){
    const line = document.createElement('div');
    line.innerHTML = html;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  }

  function run(raw){
    const text = raw.trim();
    print(`<span class="in">andrii@portfolio:~$ ${esc(text)}</span>`);
    if (!text) return;
    const [name, ...rest] = text.split(/\s+/);
    const cmd = commands[name.toLowerCase()];
    const result = cmd ? cmd(rest.join(' ')) : err(t(`${esc(name)}: command not found. Type <b>help</b>.`, `${esc(name)}: fann ikkje kommandoen. Skriv <b>help</b>.`, `${esc(name)}: команда не найдена. Набери <b>help</b>.`));
    if (result !== null) print(result);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (input.value.trim()){ history.push(input.value); hIndex = history.length; }
    run(input.value);
    input.value = '';
  });
  // arrow up / down = previous commands, like a real terminal
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && hIndex > 0){ hIndex--; input.value = history[hIndex]; e.preventDefault(); }
    if (e.key === 'ArrowDown'){ hIndex = Math.min(history.length, hIndex + 1); input.value = history[hIndex] || ''; e.preventDefault(); }
  });
  // stop Enter in the terminal from also skipping the intro / other shortcuts
  input.addEventListener('keydown', e => e.stopPropagation());

  print(`<span class="dim">${t('Welcome. Type <b>help</b> to see the commands.', 'Velkomen. Skriv <b>help</b> for å sjå kommandoane.', 'Добро пожаловать. Набери <b>help</b>, чтобы увидеть команды.')}</span>`);
})();
