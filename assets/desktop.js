/* Desktop pack: injects the menu bar, turns the nav into a dock, adds the live
   clock and the inactive-window state. */
(function () {
  "use strict";

  const APPLE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>';

  const SQUIRCLE =
    'M61.50 32.00 L61.49 40.08 L61.46 42.66 L61.42 44.53 L61.35 46.05 L61.27 47.34 L61.17 48.49 L61.05 49.51 L60.91 50.44 L60.76 51.30 L60.58 52.09 L60.38 52.82 L60.17 53.51 L59.93 54.15 L59.68 54.75 L59.40 55.32 L59.10 55.85 L58.78 56.35 L58.44 56.82 L58.07 57.26 L57.68 57.68 L57.26 58.07 L56.82 58.44 L56.35 58.78 L55.85 59.10 L55.32 59.40 L54.75 59.68 L54.15 59.93 L53.51 60.17 L52.82 60.38 L52.09 60.58 L51.30 60.76 L50.44 60.91 L49.51 61.05 L48.49 61.17 L47.34 61.27 L46.05 61.35 L44.53 61.42 L42.66 61.46 L40.08 61.49 L32.00 61.50 L23.92 61.49 L21.34 61.46 L19.47 61.42 L17.95 61.35 L16.66 61.27 L15.51 61.17 L14.49 61.05 L13.56 60.91 L12.70 60.76 L11.91 60.58 L11.18 60.38 L10.49 60.17 L9.85 59.93 L9.25 59.68 L8.68 59.40 L8.15 59.10 L7.65 58.78 L7.18 58.44 L6.74 58.07 L6.32 57.68 L5.93 57.26 L5.56 56.82 L5.22 56.35 L4.90 55.85 L4.60 55.32 L4.32 54.75 L4.07 54.15 L3.83 53.51 L3.62 52.82 L3.42 52.09 L3.24 51.30 L3.09 50.44 L2.95 49.51 L2.83 48.49 L2.73 47.34 L2.65 46.05 L2.58 44.53 L2.54 42.66 L2.51 40.08 L2.50 32.00 L2.51 23.92 L2.54 21.34 L2.58 19.47 L2.65 17.95 L2.73 16.66 L2.83 15.51 L2.95 14.49 L3.09 13.56 L3.24 12.70 L3.42 11.91 L3.62 11.18 L3.83 10.49 L4.07 9.85 L4.32 9.25 L4.60 8.68 L4.90 8.15 L5.22 7.65 L5.56 7.18 L5.93 6.74 L6.32 6.32 L6.74 5.93 L7.18 5.56 L7.65 5.22 L8.15 4.90 L8.68 4.60 L9.25 4.32 L9.85 4.07 L10.49 3.83 L11.18 3.62 L11.91 3.42 L12.70 3.24 L13.56 3.09 L14.49 2.95 L15.51 2.83 L16.66 2.73 L17.95 2.65 L19.47 2.58 L21.34 2.54 L23.92 2.51 L32.00 2.50 L40.08 2.51 L42.66 2.54 L44.53 2.58 L46.05 2.65 L47.34 2.73 L48.49 2.83 L49.51 2.95 L50.44 3.09 L51.30 3.24 L52.09 3.42 L52.82 3.62 L53.51 3.83 L54.15 4.07 L54.75 4.32 L55.32 4.60 L55.85 4.90 L56.35 5.22 L56.82 5.56 L57.26 5.93 L57.68 6.32 L58.07 6.74 L58.44 7.18 L58.78 7.65 L59.10 8.15 L59.40 8.68 L59.68 9.25 L59.93 9.85 L60.17 10.49 L60.38 11.18 L60.58 11.91 L60.76 12.70 L60.91 13.56 L61.05 14.49 L61.17 15.51 L61.27 16.66 L61.35 17.95 L61.42 19.47 L61.46 21.34 L61.49 23.92 Z';

  const ICON_PALETTE = {
    top: "#7c889c",
    mid: "#3e4757",
    bottom: "#1a2029",
  };

  const ICON_STYLES = {
    whoami: {
      glyph:
        '<circle cx="32" cy="24.5" r="8.6"/>' +
        '<path d="M14.8 53.5c0-9.2 7.7-15.2 17.2-15.2s17.2 6 17.2 15.2c0 1.3-1 2.3-2.3 2.3H17.1c-1.3 0-2.3-1-2.3-2.3z"/>',
    },
    experience: {
      glyph:
        '<path d="M25 23.5v-3.7a5.6 5.6 0 0 1 5.6-5.6h2.8a5.6 5.6 0 0 1 5.6 5.6v3.7" fill="none" stroke="{fg}" stroke-width="4" stroke-linecap="round"/>' +
        '<rect x="14" y="22.5" width="36" height="28.5" rx="6"/>' +
        '<rect x="14" y="33.6" width="36" height="1.8" fill="rgba(0,0,0,.16)"/>' +
        '<rect x="27.2" y="31.2" width="9.6" height="6.4" rx="2.6" fill="rgba(255,255,255,.92)"/>',
    },
    projects: {
      glyph:
        '<path d="M12.8 22.8a4.5 4.5 0 0 1 4.5-4.5h12.5l3.9 5.2h13.0a4.5 4.5 0 0 1 4.5 4.5v19.5a4.5 4.5 0 0 1-4.5 4.5H17.3a4.5 4.5 0 0 1-4.5-4.5z" fill="{fg}" opacity=".72"/>' +
        '<path d="M12.8 31.2h38.4v16.8a4.5 4.5 0 0 1-4.5 4.5H17.3a4.5 4.5 0 0 1-4.5-4.5z" fill="{fg}"/>',
    },
    contact: {
      glyph:
        '<rect x="13" y="19" width="38" height="27.5" rx="6"/>' +
        '<path d="M15.5 22.5 32 34.2l16.5-11.7" fill="none" stroke="rgba(0,0,0,.24)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    },
    cv: {
      glyph:
        '<path d="M18.2 11.5h18.5l10.6 10.6v27.4a4.5 4.5 0 0 1-4.5 4.5H18.2a4.5 4.5 0 0 1-4.5-4.5V16a4.5 4.5 0 0 1 4.5-4.5z"/>' +
        '<path d="M36.7 11.5v8.3a2.4 2.4 0 0 0 2.4 2.4h8.2" fill="rgba(0,0,0,.16)"/>' +
        '<rect x="21.5" y="31.5" width="19" height="2.6" rx="1.3" fill="rgba(0,0,0,.34)"/>' +
        '<rect x="21.5" y="37.5" width="15" height="2.6" rx="1.3" fill="rgba(0,0,0,.34)"/>' +
        '<rect x="21.5" y="43.5" width="11" height="2.6" rx="1.3" fill="rgba(0,0,0,.34)"/>',
    },
  };

  function iconMarkup(key) {
    const icon = ICON_STYLES[key];
    if (!icon) return "";
    const glyph = icon.glyph.replace(/\{fg\}/g, "url(#fg-" + key + ")");
    return [
      "<defs>",
      '<linearGradient id="bg-' + key + '" x1=".12" y1="0" x2=".84" y2="1">',
      '<stop offset="0" stop-color="' + ICON_PALETTE.top + '"/>',
      '<stop offset=".56" stop-color="' + ICON_PALETTE.mid + '"/>',
      '<stop offset="1" stop-color="' + ICON_PALETTE.bottom + '"/>',
      "</linearGradient>",
      '<linearGradient id="fg-' + key + '" x1="0" y1="0" x2="0" y2="1">',
      '<stop offset="0" stop-color="#fff"/>',
      '<stop offset="1" stop-color="#dce9ff"/>',
      "</linearGradient>",
      '<radialGradient id="gl-' + key + '" cx=".3" cy=".1" r=".95">',
      '<stop offset="0" stop-color="#fff" stop-opacity=".62"/>',
      '<stop offset=".32" stop-color="#fff" stop-opacity=".14"/>',
      '<stop offset=".7" stop-color="#fff" stop-opacity="0"/>',
      "</radialGradient>",
      '<linearGradient id="sh-' + key + '" x1="0" y1="0" x2="0" y2="1">',
      '<stop offset=".55" stop-color="#000" stop-opacity="0"/>',
      '<stop offset="1" stop-color="#000" stop-opacity=".26"/>',
      "</linearGradient>",
      '<clipPath id="cl-' + key + '"><path d="' + SQUIRCLE + '"/></clipPath>',
      '<filter id="ds-' + key + '" x="-25%" y="-25%" width="150%" height="165%">',
      '<feDropShadow dx="0" dy="1.7" stdDeviation="1.15" flood-color="#000" flood-opacity=".4"/>',
      "</filter>",
      "</defs>",
      '<g clip-path="url(#cl-' + key + ')">',
      '<rect width="64" height="64" fill="url(#bg-' + key + ')"/>',
      '<rect width="64" height="64" fill="url(#gl-' + key + ')"/>',
      '<rect width="64" height="64" fill="url(#sh-' + key + ')"/>',
      '<ellipse cx="32" cy="62" rx="27" ry="10" fill="#000" opacity=".18"/>',
      '<path d="' + SQUIRCLE + '" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.1" opacity=".62"/>',
      '<path d="' + SQUIRCLE + '" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1"/>',
      '<g filter="url(#ds-' + key + ')" fill="url(#fg-' + key + ')">' + glyph + "</g>",
      "</g>",
    ].join("");
  }

  /* ---- menu bar ---- */
  const bar = document.createElement("header");
  bar.className = "menubar";
  const menuButton = (label) =>
    '<button type="button" aria-haspopup="true" aria-expanded="false">' +
    label +
    "</button>";
  bar.innerHTML =
    '<a class="apple" href="/" aria-label="Home">' +
    APPLE +
    "</a>" +
    '<span class="app-name">Terminal</span>' +
    '<div class="menu">' +
    menuButton("File") +
    '<div class="drop">' +
    '<a href="/assets/cv.pdf" download>Download CV</a>' +
    '<button type="button" data-act="close">Close session</button>' +
    "</div></div>" +
    '<div class="menu">' +
    menuButton("View") +
    '<div class="drop">' +
    '<button type="button" data-act="zoom">Full screen</button>' +
    '<button type="button" data-act="pause">Pause</button>' +
    "</div></div>" +
    '<div class="menu">' +
    menuButton("Help") +
    '<div class="drop">' +
    '<button type="button" data-act="help">Show commands</button>' +
    "</div></div>" +
    '<span class="clock" id="mb-clock"></span>';
  document.body.prepend(bar);

  const menus = [...bar.querySelectorAll(".menu")];
  function closeMenus(except) {
    menus.forEach((menu) => {
      if (menu === except) return;
      menu.classList.remove("open");
      const btn = menu.querySelector(":scope > button");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }
  menus.forEach((menu) => {
    const btn = menu.querySelector(":scope > button");
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const willOpen = !menu.classList.contains("open");
      closeMenus(menu);
      menu.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
    });
  });
  document.addEventListener("click", (ev) => {
    if (!ev.target.closest(".menubar .menu")) closeMenus();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && bar.querySelector(".menu.open")) {
      const open = bar.querySelector(".menu.open > button");
      closeMenus();
      if (open) open.focus();
    }
  });

  function runHelp() {
    const bodyEl = document.body;
    if (bodyEl.classList.contains("is-paused")) {
      document.querySelector(".dot.min")?.click();
    }
    if (bodyEl.classList.contains("is-closed")) {
      document.getElementById("screen")?.click();
    }
    const attempt = () => {
      const input = document.querySelector(".cmd-input");
      if (!input) return false;
      input.textContent = "help";
      input.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
      );
      return true;
    };
    if (attempt()) return;
    /* Still typing (or the session just reopened): skip, then run. */
    document.getElementById("screen")?.click();
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (attempt() || tries > 30) clearInterval(timer);
    }, 100);
  }

  bar.addEventListener("click", (ev) => {
    const act = ev.target.closest("[data-act]");
    const inDrop = ev.target.closest(".drop a");
    if (!act && !inDrop) return;
    if (act) {
      const name = act.dataset.act;
      if (name === "close") document.querySelector(".dot.close")?.click();
      if (name === "zoom") document.querySelector(".dot.zoom")?.click();
      if (name === "pause") document.querySelector(".dot.min")?.click();
      if (name === "help") runHelp();
    }
    closeMenus();
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
  });

  /* ---- clock ---- */
  function tick() {
    const el = document.getElementById("mb-clock");
    if (!el) return;
    const d = new Date();
    el.textContent =
      d.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }) +
      "  " +
      d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }
  tick();

  // Re-render exactly at the next minute boundary so the clock never lags.
  function scheduleClock() {
    const now = new Date();
    const delay = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();
    setTimeout(function () {
      tick();
      scheduleClock();
    }, delay > 0 ? delay : 1000);
  }
  scheduleClock();

  // A backgrounded tab throttles timers; refresh when it becomes visible again.
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) tick();
  });

  /* ---- dock ---- */
  document.body.classList.add("dock");
  document.querySelectorAll(".site-nav .nav-link").forEach((link) => {
    const raw = link.textContent.trim();
    const label = raw.replace(/\s*↓$/, "");
    const key = link.dataset.icon || label.split(/\s+/)[0].toLowerCase();
    link.textContent = "";
    const icon = iconMarkup(key);
    if (icon) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 64 64");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("class", "dock-icon");
      svg.innerHTML = icon;
      link.appendChild(svg);
    }
    const span = document.createElement("span");
    span.className = "dock-label";
    span.textContent = label;
    link.appendChild(span);
  });

  /* ---- inactive window ---- */
  const INSIDE = ".terminal, .site-nav, .menubar";
  document.addEventListener(
    "pointerdown",
    (ev) => {
      const inside = !!ev.target.closest(INSIDE);
      document.body.classList.toggle("window-inactive", !inside);
    },
    true
  );
  window.addEventListener("blur", () =>
    document.body.classList.add("window-inactive")
  );
  window.addEventListener("focus", () =>
    document.body.classList.remove("window-inactive")
  );

})();
