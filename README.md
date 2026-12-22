# dmitry.popov.engineer

Personal site of Dmitry Popov, Senior Software Engineer. A static, no-build,
terminal-themed multi-page site: every page is a fake shell session whose
prompt doubles as navigation.

## Structure

```text
.
├── index.html, experience.html, projects.html, contact.html, 404.html
├── assets/
│   ├── styles.css, theme-boot.js
│   ├── terminal.js, desktop.js, dock.js, dock-icons.js, liquid-glass.js
│   ├── og*.svg / og*.png, cv.html / cv.pdf
│   ├── favicon.svg, apple-touch-icon.png, manifest.webmanifest
│   └── fonts/, noise.png
├── scripts/build-cv.sh, scripts/build-og.sh
├── githooks/pre-commit, githooks/check-content.py
├── CNAME, robots.txt, sitemap.xml, AGENTS.md
└── README.md
```

## Terminal commands

After the intro finishes typing, click the screen or press Esc to skip ahead.
The prompt accepts `whoami`/`home`, `experience`/`career`, `projects`/`work`,
`contact`/`contacts`, `cv`/`resume`, `ls`, `ls -l`, `cat <section>`,
`cd <section>`, `neofetch`, `history`, `help`/`?`, `clear`/`Ctrl/Cmd+L`,
`↑`/`↓`, plus hidden `rm`, `uname`, `vim`, `sudo`, `pwd`, `date`, `echo`, `exit`.

## Without JavaScript

Each page ships a `<noscript>` version of the same content. On a JS-enabled
visit an inline script removes the `no-js` class before first paint; the
`.no-js` rules hide the terminal and show that document instead.

## Theme

Light **10:00–22:00**, dark **22:00–10:00**, based on the visitor's local clock.
`assets/theme-boot.js` resolves it before first paint and re-checks at each
minute boundary. There is no manual switch and nothing is persisted.

## Window controls

- **red** — ends the session, shows `press any key to reconnect`; any key or
  click reconnects. The window keeps its size and full-screen state.
- **yellow** — pauses to the static page; click again to resume.
- **green** — expands to the screen, keeping the menu bar and dock visible;
  `Esc` or a second click restores it.

## Desktop

The page is a macOS-style desktop: a theme-aware wallpaper with grain and two
soft glows, a menu bar (Apple, Terminal, File/View/Help, live clock), and a
glass capsule dock of five original app-style icons with hover tooltips, a
page dot and a separate CV action. `assets/desktop.js` injects the menu bar
and activates the dock; `assets/dock.js` injects the icons from
`assets/dock-icons.js`, runs pointer-only gaussian magnification and, on
fine-hover browsers with SVG backdrop-filter support, adds refraction via
[rizroze/liquid-glass](https://github.com/rizroze/liquid-glass) (MIT; notice
embedded in `assets/liquid-glass.js`). Coarse pointers, reduced motion,
reduced transparency and unsupported browsers keep the blur fallback.
Without JavaScript the nav stays a plain row of text chips and the
menu bar is absent. The terminal fills the space between menu bar and dock, so
only the screen itself scrolls.

## Local development

There is no build step and no dependencies. Any static server works; Python's
standard library is enough:

```bash
python3 -m http.server 5173 --bind 127.0.0.1
# → http://127.0.0.1:5173
```

Serve over `http://` — root-absolute routes and the `404.html` `<base>` mean
`file://` breaks navigation.

## Updating content

- Terminal copy lives in the `bootTerminal({ lines })` array near the bottom of
  each page and in that page's `<noscript>` block. Change both.
- CV copy lives in `assets/cv.html`; rebuild with `scripts/build-cv.sh`.
  `assets/cv.html` is marked `noindex` and disallowed in `robots.txt`; the
  public CV is `assets/cv.pdf`.
- `githooks/check-content.py` blocks a commit when the canonical role, years or
  stack facts disappear from the pages, their fallbacks, the CV or the share
  image sources.

## Building share images

`scripts/build-og.sh` renders all four PNGs (`og`, `og-experience`,
`og-projects`, `og-contact`); pass names to rebuild a subset. The default
`og.png` is used by index/404, and each section page has its own variant:

```bash
scripts/build-og.sh
scripts/build-og.sh og-experience
```

## Pre-commit hook

`githooks/pre-commit` blocks staged credential-like strings and personal
identifiers, runs the content-sync check, and updates `sitemap.xml` `<lastmod>`
for changed pages. Enable it once per clone:

```bash
git config core.hooksPath githooks
```

## Deploying

The repo is `DmitryPopov1988/dmitry-popov-engineer`, deployed with GitHub Pages
from `main` (root):

1. Push to `main`.
2. Repository → **Settings → Pages** → **Deploy from a branch** → `main` / root.
3. `CNAME` sets the custom domain to `dmitry.popov.engineer`.
4. In DNS, add `CNAME  dmitry  DmitryPopov1988.github.io.` and enable
   **Enforce HTTPS** once GitHub has issued the certificate.

## Accessibility

- Terminal output is a `role="log"` live region; status announcements use the
  visually hidden `#terminal-status` region.
- `prefers-reduced-motion` skips typing and the blinking cursor; dock
  magnification and transitions are disabled.
- `prefers-reduced-transparency` makes the dock nearly opaque while keeping
  the ordinary blur.
- Focus-visible outlines on links; decorative chrome is `aria-hidden`.

## License

Engine code (HTML/CSS/JS) — MIT. Content (personal info, CV, copy) — © Dmitry
Popov, all rights reserved. The vendored `assets/liquid-glass.js` keeps its
own MIT notice in the file header.
