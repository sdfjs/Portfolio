# Portfolio – Andrii Popov

Personal portfolio for IMA (Vg1) and apprenticeship applications in IT.
English, Nynorsk and Russian (language list EN / NN / RU in the menu). Live: `https://sdfjs.github.io/`

## Pages
| File | Content |
|------|---------|
| `index.html` | Intro (dark room, cat, PC turns on), start page, interactive terminal |
| `about.html` | About me, career path, facts |
| `projects.html` | Projects with filter (All / Personal / School) |
| `project-*.html` | One page per project: task → what I did → what I learned |
| `design.html` | Design works (book cover, moodboard, poster, business card, photo calendar): filter, sort, lightbox |
| `security.html` | Security log: notes from my Obsidian study log, filter by topic |
| `skills.html` | Skill bars and ethics (white hat) |
| `cv.html` | CV (draft) + PDF download in EN, NN and RU (`cv/`) |
| `contact.html` | Contact info, copy email, contact form |
| `secret.html` | Hidden mini CTF (key code ↑↑↓↓←→←→BA) |
| `404.html` | "ACCESS DENIED" page for wrong addresses |

Every page uses `<header>`, `<nav>`, `<main>` and `<footer>`. No CSS or JS inside the HTML files.

## Folders
```
css/      base.css (shared) + one file per page
js/       main.js (shared), room.js (intro), terminal.js (terminal), design.js (gallery), ctf.js (secret page)
fonts/    JetBrains Mono, Latin + Cyrillic (stored locally, no Google request)
img/      favicon, link preview image (og-image.png), design/ (design works as JPG)
cv/       CV as PDF (EN, NN, RU)
docs/     structure.vsdx (Visio) + structure.png
robots.txt
```

## Publish on GitHub Pages
1. Upload everything to a repository named `sdfjs.github.io` (index.html in the root).
2. Settings → Pages → Deploy from a branch → `main` / `(root)`.
3. Replace `sdfjs` and `andriipopov07@outlook.com` in the HTML files (search and replace in VS Code).
4. Fill in the yellow `[...]` fields in cv.html, then make new PDFs (open cv.html → Ctrl+P → Save as PDF).

## Lighthouse (local test)
Performance 99–100, Accessibility 100, Best practices 100, SEO 100 on all public pages.
(secret.html has lower SEO on purpose: robots.txt tells search engines to skip it.)
