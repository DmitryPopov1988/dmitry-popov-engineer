import { createLiquidGlass } from "./liquid-glass.js";

const dock = document.querySelector(".site-nav.dock-glass");

if (dock) {
  const lens = dock.querySelector(".dock-lens");
  const links = [...dock.querySelectorAll(".dock-link")];
  const active = dock.querySelector('.dock-link[aria-current="page"]') || links[0];
  const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reducedTransparency = window.matchMedia(
    "(prefers-reduced-transparency: reduce)"
  );
  const LENS_KEY = "dpp:dock-lens";
  let lensTarget = active;
  let started = false;

  function placeLens(el) {
    if (!el || !lens) return;
    lens.style.setProperty("--dock-lens-x", el.offsetLeft + "px");
    lens.style.setProperty("--dock-lens-w", el.offsetWidth + "px");
  }

  function follow(el) {
    if (!el) return;
    lensTarget = el;
    started = true;
    placeLens(el);
  }

  links.forEach((link) => {
    link.addEventListener("focus", () => follow(link));
    if (fineHover.matches) {
      link.addEventListener("pointerenter", () => follow(link));
    }
  });
  if (fineHover.matches) {
    dock.addEventListener("pointerleave", () => follow(active));
  }
  dock.addEventListener("focusout", (event) => {
    if (!dock.contains(event.relatedTarget)) follow(active);
  });

  const relayout = () => {
    if (started) placeLens(lensTarget);
  };
  window.addEventListener("resize", relayout);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(relayout);
    observer.observe(dock);
    links.forEach((link) => observer.observe(link));
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(relayout);
  }

  let storedLens = null;
  if (fineHover.matches) {
    try {
      storedLens = JSON.parse(sessionStorage.getItem(LENS_KEY) || "null");
    } catch {
      storedLens = null;
    }
  }
  const hasStoredLens =
    storedLens &&
    Number.isFinite(storedLens.x) &&
    Number.isFinite(storedLens.w);
  if (hasStoredLens && lens) {
    lens.style.setProperty("--dock-lens-x", storedLens.x + "px");
    lens.style.setProperty("--dock-lens-w", storedLens.w + "px");
  }

  requestAnimationFrame(() => {
    if (hasStoredLens) {
      dock.classList.add("is-ready");
      requestAnimationFrame(() => {
        started = true;
        placeLens(active);
      });
    } else {
      started = true;
      placeLens(active);
      requestAnimationFrame(() => dock.classList.add("is-ready"));
    }
  });

  window.addEventListener("pagehide", () => {
    if (!active) return;
    try {
      sessionStorage.setItem(
        LENS_KEY,
        JSON.stringify({ x: active.offsetLeft, w: active.offsetWidth })
      );
    } catch {
      /* sessionStorage can be unavailable; the lens simply starts at active */
    }
  });

  const shouldRefract =
    fineHover.matches &&
    !reducedMotion.matches &&
    !reducedTransparency.matches;

  if (!shouldRefract) {
    document.documentElement.dataset.dockGlass = "fallback";
  } else {
    try {
      const glass = createLiquidGlass(dock, {
        borderRadius: 28,
        scale: -70,
        aberration: [0, 6, 12],
        border: 0.08,
        blur: 10,
        saturation: 1.6,
        fallbackFilter: "blur(16px) saturate(1.7)",
      });
      document.documentElement.dataset.dockGlass = glass.isActive
        ? "refraction"
        : "fallback";
    } catch (error) {
      document.documentElement.dataset.dockGlass = "fallback";
      dock.style.removeProperty("backdrop-filter");
      dock.style.removeProperty("-webkit-backdrop-filter");
      console.error("Liquid glass setup failed", error);
    }
  }
}
