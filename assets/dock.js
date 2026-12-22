import { DOCK_ICONS } from "./dock-icons.js";
import { createLiquidGlass } from "./liquid-glass.js";

const dock = document.querySelector(".site-nav.dock-glass");

if (dock) {
  const items = [...dock.querySelectorAll(".dock-item")];

  // Original app-style icons; the accessible name stays on the anchor.
  for (const item of items) {
    const icon = DOCK_ICONS[item.dataset.icon];
    if (!icon || item.querySelector(".dock-glyph")) continue;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "dock-glyph");
    svg.innerHTML = icon;
    item.insertBefore(svg, item.querySelector(".dock-tip"));
  }

  if (items.length && items.every((item) => item.querySelector(".dock-glyph"))) {
    dock.classList.add("has-icons");
  }

  const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reducedTransparency = window.matchMedia(
    "(prefers-reduced-transparency: reduce)"
  );

  // Magnification is a pointer-only effect. Each icon scales from its bottom
  // centre and its neighbours get a gaussian falloff, using transform only.
  if (fineHover.matches && !reducedMotion.matches) {
    let raf = 0;
    let pointerX = 0;

    const applyScales = () => {
      for (const item of items) {
        const rect = item.getBoundingClientRect();
        const distance = pointerX - (rect.left + rect.width / 2);
        const falloff = Math.exp(-Math.pow(distance / (rect.width * 1.25), 2));
        const glyph = item.querySelector(".dock-glyph");
        if (glyph) {
          glyph.style.setProperty("--dock-scale", (1 + 0.36 * falloff).toFixed(3));
        }
      }
    };
    const resetScales = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      for (const item of items) {
        item.querySelector(".dock-glyph")?.style.removeProperty("--dock-scale");
      }
    };

    dock.addEventListener("pointermove", (event) => {
      dock.classList.remove("is-restored");
      pointerX = event.clientX;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          applyScales();
        });
      }
    });
    dock.addEventListener("pointerleave", resetScales);
    window.addEventListener("blur", resetScales);
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      resetScales();
      dock.classList.add("is-restored");
    });
  }

  const shouldRefract =
    fineHover.matches &&
    !reducedMotion.matches &&
    !reducedTransparency.matches;

  if (!shouldRefract) {
    document.documentElement.dataset.dockGlass = "fallback";
  } else {
    try {
      const glass = createLiquidGlass(dock, {
        borderRadius: 30,
        scale: -80,
        aberration: [0, 7, 14],
        border: 0.08,
        blur: 10,
        saturation: 1.6,
        fallbackFilter: "blur(18px) saturate(1.8)",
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
