/* Desktop pack: injects the menu bar, turns the nav into a dock, adds the live
   clock and the inactive-window state. */
(function () {
  "use strict";

  const APPLE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>';

  const ICONS = {
    whoami:
      '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>',
    experience:
      '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>',
    projects:
      '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    contact:
      '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    cv: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 14h6M9 17h6"/>',
  };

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
    if (ICONS[key]) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "1.8");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = ICONS[key];
      link.appendChild(svg);
    }
    const span = document.createElement("span");
    span.className = "dock-label";
    span.textContent = label;
    link.appendChild(span);
    link.classList.add("dock-" + key);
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
