# Project notes for agents

Static, no-build, terminal-themed personal site: plain HTML, CSS and JavaScript.
No package manager, no bundler, no test runner. Deployed to GitHub Pages from
`main` (custom domain `dmitry.popov.engineer`). Verification is done with
local, git-ignored headless-Chrome scripts in `.local/` — see `.local/plan.md`.

## Run locally

```bash
python3 -m http.server 5173 --bind 127.0.0.1
# → http://127.0.0.1:5173
```

`http.server` is Python's standard library — nothing to install. Any static
server works (`npx serve -l 5173`, `php -S 127.0.0.1:5173`, Live Server).

A server is required for a faithful preview: routes in `assets/terminal.js`, the
home nav and the 404 `<base>` are root-absolute, so `file://` breaks navigation.
Stop with `Ctrl+C`, or `lsof -ti tcp:5173 | xargs kill`.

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
  (File/View/Help + live clock) and gives dock items icons. The dock CSS lives
  under `body.dock`, so without JS the tabs stay the plain chip nav. The menu
  bar is `position: fixed`; the terminal's reserved space comes from the
  `--menubar-h`, `--menubar-gap`, `--dock-*` and `--zoom-gap` custom
  properties in `styles.css`.
  Dock icons are self-contained squircle SVGs built at runtime from
  `SQUIRCLE` + `ICON_STYLES` in `desktop.js` (no icon package, no CSS tile
  backgrounds). Their gradient colors come from `--dock-icon-top/mid/bottom`
  CSS variables: soft slate in the dark theme, a cooler blue-steel in the light
  theme. Design iterations live in git-ignored `.local/icon-lab/gen.py`.
  The dock uses its original frosted panel (no rim/pointer specular); the menu
  bar has an extra CSS glass layer, and the wallpaper uses the
  `assets/noise.png` grain tile. This is not full WebGL Liquid Glass, which was
  reverted.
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
  Dock icon keys are explicit `data-icon` attributes on the nav links.
- **`sitemap.xml`**: bump `lastmod` for changed pages. `githooks/pre-commit`
  does it automatically once enabled with `git config core.hooksPath githooks`
  (the hook also scans staged lines for secrets).
- **`assets/cv.pdf`** is rendered from `assets/cv.html`; after editing the CV:

  ```bash
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
    --headless=new --print-to-pdf="assets/cv.pdf" --no-pdf-header-footer \
    "file://$PWD/assets/cv.html"
  ```

  In a sandboxed shell add `--no-sandbox --disable-gpu`.
