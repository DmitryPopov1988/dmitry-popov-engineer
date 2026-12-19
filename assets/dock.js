import { createLiquidGlass } from "./liquid-glass.js";

const dock = document.querySelector(".site-nav.dock-glass");

if (dock) {
  const lens = dock.querySelector(".dock-lens");
  const links = [...dock.querySelectorAll(".dock-link")];
  const active = dock.querySelector('.dock-link[aria-current="page"]') || links[0];
  let lensTarget = active;

  function placeLens(el) {
    if (!el || !lens) return;
    lens.style.setProperty("--dock-lens-x", el.offsetLeft + "px");
    lens.style.setProperty("--dock-lens-w", el.offsetWidth + "px");
  }

  function follow(el) {
    if (!el) return;
    lensTarget = el;
    placeLens(el);
  }

  links.forEach((link) => {
    link.addEventListener("pointerenter", () => follow(link));
    link.addEventListener("focus", () => follow(link));
  });
  dock.addEventListener("pointerleave", () => follow(active));
  dock.addEventListener("focusout", (event) => {
    if (!dock.contains(event.relatedTarget)) follow(active);
  });

  const relayout = () => placeLens(lensTarget);
  window.addEventListener("resize", relayout);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(relayout);
    observer.observe(dock);
    links.forEach((link) => observer.observe(link));
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => placeLens(lensTarget));
  }
  requestAnimationFrame(() => {
    placeLens(active);
    requestAnimationFrame(() => dock.classList.add("is-ready"));
  });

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
