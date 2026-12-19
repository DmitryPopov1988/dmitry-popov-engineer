# dmitry.popov.engineer

Personal site of Dmitry Popov, Senior Software Engineer.

A static, no-build, terminal-themed multi-page site. Each page is a fake shell
session with an interactive prompt that doubles as the navigation.

## Structure

```
.
├── index.html          # > whoami (home / hero)
├── experience.html     # > experience (career timeline)
├── projects.html       # > projects (selected work)
├── contact.html        # > contact (email, linkedin, cv)
├── 404.html            # terminal-style "command not found"
├── assets/
│   ├── styles.css            # shared stylesheet (dark + light palettes)
│   ├── theme-boot.js         # picks light/dark from the visitor's clock
│   ├── terminal.js           # typing engine + interactive prompt
│   ├── desktop.js            # macOS menu bar and inactive-window state
│   ├── dock.js               # dock lens + liquid-glass setup (module)
│   ├── liquid-glass.js       # vendored rizroze/liquid-glass (MIT)
│   ├── liquid-glass.LICENSE  # license for the vendored library
│   ├── favicon.svg           # soft-slate `>_` prompt favicon
│   ├── apple-touch-icon.png  # iOS home-screen icon (full-bleed, 180×180)
│   ├── manifest.webmanifest  # PWA metadata
│   ├── noise.png             # subtle wallpaper grain (light/dark)
│   ├── fonts/                # self-hosted JetBrains Mono (woff2)
│   ├── og.svg                # default share image source (1200×630, used by index/404)
│   ├── og.png                # rendered default share image
│   ├── og-experience.svg     # share image source for experience.html
│   ├── og-experience.png     # rendered share image for experience.html
│   ├── og-projects.svg       # share image source for projects.html
│   ├── og-projects.png       # rendered share image for projects.html
│   ├── og-contact.svg        # share image source for contact.html
│   ├── og-contact.png        # rendered share image for contact.html
│   ├── cv.html               # CV source (terminal-dark theme, print-optimized)
│   └── cv.pdf                # CV rendered to PDF (served by the `cv` command)
├── CNAME               # custom domain for GitHub Pages
├── AGENTS.md           # notes/conventions for agents
├── githooks/pre-commit # secret guard + sitemap lastmod sync
├── robots.txt
├── sitemap.xml
└── README.md
```

## Available terminal commands

Once a page finishes typing, an interactive prompt appears. Click the screen or
press Esc to skip the animation and jump straight to the prompt.

- `whoami` / `home` — go to the home page
- `experience` / `career` — career timeline
- `projects` / `work` — selected work
- `contact` / `contacts` — get in touch
- `cv` / `resume` — download CV
- `ls` — list sections (`ls -l` for the long form)
- `cat <section>` — open a section (unix flavour of `cd`)
- `neofetch` — who is this guy?
- `history` — the commands typed in this session
- `help`, `?` — show help
- `clear`, `Ctrl/Cmd+L` — clear the screen
- `cd <section>` — same as the section name
- `↑` / `↓` — navigate command history
- hidden: `rm`, `uname`, `vim`, `sudo`, `pwd`, `date`, `echo`, `exit` — try them

## Without JavaScript

The terminal is rendered by JavaScript, so every page ships a `<noscript>`
fallback: a static, semantic version of the same content (`article`, `section`,
`h1`–`h3`, `dl`, `ul` list items, `time`, `address`).

`<html class="no-js">` is in the markup; an inline script removes the class
before first paint, and with scripting disabled the `.no-js` rules hide the
terminal and show the document instead.

## Colour theme

The palette follows the visitor's local clock: **10:00–22:00 light, 22:00–10:00
dark**. `assets/theme-boot.js` resolves it before the first paint and re-checks at
each minute boundary, so a tab left open across the boundary switches by
itself. There is no manual switch.

## Window controls

Each traffic light does what its colour suggests:

- **red** — ends the session: prints `logout`, then leaves a blinking cursor and
  `press any key to reconnect`; any key or a click restarts the session. The
  window keeps its current size and full-screen state.
- **yellow** — pauses the terminal and shows the same content as the static page
  (the `<noscript>` document); click again to go back
- **green** — expands the window to the screen, keeping the menu bar and the
  dock visible; `Esc` or a second click restores it

## Desktop

The page sits on a macOS-style desktop: a wallpaper gradient with a subtle
grain and two soft color glows (follows the clock theme), a menu bar (Apple
logo, Terminal, File/View/Help and a live clock), and a glass capsule dock with
text links, a sliding active lens and a separated CV action.
`assets/desktop.js` injects the menu bar and activates the dock; `assets/dock.js`
animates the lens and, on Chromium, adds SVG refraction via
[rizroze/liquid-glass](https://github.com/rizroze/liquid-glass) (MIT, license in
`assets/liquid-glass.LICENSE`). Safari and Firefox fall back to a blurred
glass panel. Without JavaScript the nav stays as a plain row of chips and the
menu bar is simply absent. Clicking the wallpaper marks the window inactive (the
traffic lights grey out). The desktop itself does not scroll: the terminal
fills the space between the menu bar and the dock, and only its own screen
scrolls inside.

## Local development

There is no build step and no dependencies: plain HTML, CSS and JavaScript.
Any static file server is enough, and Python's standard-library one is the
simplest (nothing to install):

```bash
python3 -m http.server 5173 --bind 127.0.0.1
# → http://127.0.0.1:5173
```

A server is required for a faithful preview: routes in `assets/terminal.js`, the
home nav and the 404 `<base>` are root-absolute, so opening `index.html` from
disk (`file://`) breaks navigation.

Other static servers work too: `npx serve -l 5173`, `php -S 127.0.0.1:5173`,
`ruby -run -e httpd . -p 5173`, or Live Server in VS Code.

Stop it with `Ctrl+C`, or from another shell:
`lsof -ti tcp:5173 | xargs kill`.

## Pre-commit hook

`githooks/pre-commit` blocks a commit when the staged changes look like they
contain credentials, private keys, absolute home paths or personal identifiers.
It scans only the added lines of the staged diff — so existing content never
re-triggers it — and skips the hook directory itself.

Enable it once per clone:

```bash
git config core.hooksPath githooks
```

If a match is a false positive, bypass it deliberately with
`git commit --no-verify`.

## Deploying to dmitry.popov.engineer

This repo is configured for **GitHub Pages** with a custom subdomain.

1. Push to GitHub (e.g. `dmitry-popov/dmitry-popov-engineer`, `main` branch).
2. Repository → **Settings → Pages** → Source: `Deploy from a branch`,
   Branch: `main` / root.
3. Pages will pick up the `CNAME` file and set the custom domain to
   `dmitry.popov.engineer`.
4. In your DNS provider for `popov.engineer`, add a record:

   ```
   Type   Name      Value
   CNAME  dmitry    dmitry-popov.github.io.
   ```

   (Replace `dmitry-popov` with your actual GitHub username if different.)
5. Wait for DNS to propagate, then enable **Enforce HTTPS** in Pages settings.

Alternative hosts (no code change needed):

- **Cloudflare Pages** — connect the repo, leave build command empty,
  output directory `/`. Add `dmitry.popov.engineer` as a custom domain.
- **Netlify** — drag-and-drop the folder or connect the repo, custom domain
  `dmitry.popov.engineer`.

## Regenerating the social share images

The site has a default share image (`assets/og.svg`) plus per-page
variants for `experience.html` and `projects.html`. Most social
platforms (LinkedIn, Twitter/X, Facebook, iMessage) don't support SVG
for `og:image`, so each SVG has a matching pre-rendered PNG that is
referenced from the HTML. If you edit any of the SVGs, regenerate the
matching PNG with headless Chrome — repeat for each `og*.svg` you
changed:

```bash
NAME=og   # one of: og, og-experience, og-projects, og-contact

cat > /tmp/og_wrap.html <<HTML
<!DOCTYPE html><meta charset="UTF-8">
<style>html,body{margin:0;width:1200px;height:630px;background:#0d1117}
img{display:block;width:1200px;height:630px}</style>
<img src="file://$PWD/assets/${NAME}.svg">
HTML

"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1200,630 --force-device-scale-factor=1 \
  --screenshot="$PWD/assets/${NAME}.png" file:///tmp/og_wrap.html
```

## Regenerating the CV PDF

The CV is authored as an HTML document in `assets/cv.html` using the same
terminal-dark theme as the site. `assets/cv.pdf` is rendered from it via
headless Chrome. The HTML stays the source of truth — edit it, then rebuild:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu \
  --no-pdf-header-footer --hide-scrollbars \
  --virtual-time-budget=3000 \
  --print-to-pdf="$PWD/assets/cv.pdf" \
  "file://$PWD/assets/cv.html"
```

Content in `assets/cv.html` should stay in sync with the site. When you
update `experience.html`, `projects.html` or `index.html`, mirror the
change into `cv.html` and regenerate the PDF.

## Updating content

- CV: edit `assets/cv.html`, then regenerate `assets/cv.pdf` (see above).
- Career: edit the `lines` array at the bottom of `experience.html`.
- Projects: edit the `lines` array at the bottom of `projects.html`.
- Stack/role: edit the `lines` array at the bottom of `index.html`.

Each `lines` entry is one of:

- `{ kind: "gap" }` — blank line
- `{ kind: "cmd",  text: "ls" }` — typed prompt + command
- `{ kind: "out",  html: "..." }` — output line (HTML allowed; use the
  `tok-key`, `tok-string`, `tok-accent`, `tok-muted`, `tok-error` classes
  for syntax-style colours)

## Accessibility

- Honors `prefers-reduced-motion`: typing animation is skipped and the
  cursor stops blinking for users who opt out.
- Focus-visible outlines on links.
- All decorative window chrome is `aria-hidden`.

## License

Engine code (HTML/CSS/JS) — MIT. Content (personal info, CV, copy) — © Dmitry Popov, all rights reserved.
