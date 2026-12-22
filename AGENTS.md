# Project notes for agents

Static, no-build, terminal-themed personal site: plain HTML, CSS and JavaScript.
No package manager, no bundler, no test runner. Deployed to GitHub Pages from
`main` (custom domain `dmitry.popov.engineer`). Verification uses local
headless-Chrome scripts kept outside the repository.

## Run locally

```bash
python3 -m http.server 5173 --bind 127.0.0.1
# → http://127.0.0.1:5173
```

`http.server` is Python's standard library — nothing to install. Any static
server works. A server is required for a faithful preview: routes in
`assets/terminal.js`, the home nav and the 404 `<base>` are root-absolute, so
`file://` breaks navigation. Stop with `Ctrl+C`.

## Conventions worth knowing

- **Colours** are tokens in `assets/styles.css`; light/dark is chosen from the
  visitor's local clock in `assets/theme-boot.js` (10:00–22:00 light, otherwise
  dark). There is no manual theme switch and nothing is persisted.
- **Traffic lights**: red ends the session (blinking cursor + "press any key")
  and keeps the current window size, including full screen; yellow pauses to the
  static page; green expands the window to the screen while keeping 8px gaps and
  the menu bar and dock visible. All are real buttons with
  `aria-label`/`aria-pressed`.
- **Desktop pack**: `assets/desktop.js` adds `body.dock`, injects the menu bar
  (File/View/Help + live clock) and tracks the inactive window. The dock CSS
  lives under `body.dock`, so without JS the nav stays a plain row of text
  chips. The menu bar is `position: fixed`; the terminal's reserved space comes
  from the `--menubar-h`, `--menubar-gap`, `--dock-*` and `--zoom-gap` custom
  properties in `styles.css` (`--dock-height` is the item height,
  `--dock-icon-size` the icon size).
  The dock is a glass capsule of five app-style icon links (`.site-nav.dock-glass` /
  `.dock-item`) with hover tooltips, a page dot and a separated CV action.
  `assets/dock.js` injects icons from `assets/dock-icons.js`, runs pointer-only
  gaussian magnification (transform only), and initializes `createLiquidGlass`
  from the vendored MIT `assets/liquid-glass.js`; refraction is enabled only
  when `CSS.supports()`
  accepts an SVG filter in `backdrop-filter` and a Blink guard is present
  (WebKit/Gecko parse the syntax but do not render it), otherwise the blur
  fallback is used. Refraction is also skipped for coarse/no-hover pointers and
  when reduced-motion or reduced-transparency is requested. The menu bar keeps
  its CSS glass layer and the wallpaper uses the `assets/noise.png` grain tile
  plus two soft glow gradients.
- **Icons**: the favicon is the terminal prompt (`>_`) on a soft-slate squircle;
  `apple-touch-icon.png` is the full-bleed square version for iOS, which applies
  its own mask. The favicon uses the dark-theme soft-slate palette.
- **No-JS**: every page ships a `<noscript>` document with the same content;
  `assets/terminal.js` reuses that markup for pause mode — keep it as the single
  source when editing content.
- **Content lives in each page's inline `bootTerminal({ lines: [...] })`** config,
  mirrored in that page's `<noscript>`. Change both.
- **Shared literals live once**: host/CV name in `assets/terminal.js` constants,
  the light/dark hours in `assets/theme-boot.js` (published as `data-light-from`
  / `data-light-until` on `<html>`), and the terminal size is the
  `.title-size` span in the title markup (the `80×24` there is the no-JS value).
- **`sitemap.xml`**: bump `lastmod` for changed pages. `githooks/pre-commit`
  does it automatically once enabled with `git config core.hooksPath githooks`;
  the hook also scans staged lines for secrets and runs
  `githooks/check-content.py` for role/years/stack drift.
- **`assets/cv.pdf`** is rendered from `assets/cv.html` with
  `scripts/build-cv.sh`; `scripts/build-og.sh` renders the share images.
