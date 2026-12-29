import { DOCK_ICONS } from "./dock-icons.js";
import { createLiquidGlass } from "./liquid-glass.js";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const REDUCED_TRANSPARENCY = "(prefers-reduced-transparency: reduce)";

// Magnification geometry. Pointer reach is extra space around the dock.
const MAGNIFY = {
  peak: 0.36,
  sigma: 1.25,
  sideReach: 28,
  topReach: 36,
  bottomReach: 22,
  zThreshold: 1.02,
};

const GLASS = {
  borderRadius: 30,
  scale: -80,
  aberration: [0, 7, 14],
  border: 0.08,
  blur: 10,
  saturation: 1.6,
  fallbackFilter: "blur(18px) saturate(1.8)",
};

function injectIcons(dock, items) {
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

  const ready =
    items.length > 0 &&
    items.every((item) => item.querySelector(".dock-glyph"));
  if (ready) dock.classList.add("has-icons");
}

function resetDockMotion(dock, nodes) {
  dock.style.paddingLeft = "";
  dock.style.paddingRight = "";
  for (const node of nodes) {
    node.style.transform = "";
    node.style.zIndex = "";
    node.querySelector(".dock-glyph")?.style.removeProperty("--dock-scale");
  }
}

// Measure at rest. Scaled glyphs must not leak their boxes into the next frame,
// so reset every transform first, then force one layout.
function measureDock(dock, nodes, firstGlyph) {
  dock.classList.add("is-magnifying");
  resetDockMotion(dock, nodes);
  void dock.offsetWidth;

  const baseRect = dock.getBoundingClientRect();
  const geometry = nodes.map((node) => {
    const rect = node.getBoundingClientRect();
    return { node, center: rect.left + rect.width / 2, width: rect.width };
  });
  const iconWidth = firstGlyph?.getBoundingClientRect().width || 56;
  return { baseRect, geometry, iconWidth };
}

function isNearDock(baseRect, pointerX, pointerY, spreadPx, iconWidth) {
  if (!baseRect) return false;
  const above = MAGNIFY.topReach + iconWidth * MAGNIFY.peak;
  return (
    pointerX >= baseRect.left - spreadPx - MAGNIFY.sideReach &&
    pointerX <= baseRect.right + spreadPx + MAGNIFY.sideReach &&
    pointerY >= baseRect.top - above &&
    pointerY <= baseRect.bottom + MAGNIFY.bottomReach
  );
}

function layoutMagnification(geometry, pointerX, iconWidth) {
  let totalExtra = 0;
  const metrics = geometry.map(({ node, center, width }) => {
    if (!node.classList.contains("dock-item")) {
      return { node, scale: 1, extra: 0 };
    }

    const distance = pointerX - center;
    const sigma = width * MAGNIFY.sigma;
    const falloff = Math.exp(-(distance * distance) / (sigma * sigma));
    const scale = 1 + MAGNIFY.peak * falloff;
    const extra = iconWidth * (scale - 1);
    totalExtra += extra;
    return { node, scale, extra };
  });
  return { metrics, spread: totalExtra / 2 };
}

function paintMagnification(dock, metrics, spread) {
  dock.style.paddingLeft = `calc(var(--dock-pad-x) + ${spread.toFixed(2)}px)`;
  dock.style.paddingRight = `calc(var(--dock-pad-x) + ${spread.toFixed(2)}px)`;

  let consumed = 0;
  for (const { node, scale, extra } of metrics) {
    const shift = -spread + consumed + extra / 2;
    consumed += extra;
    node.style.transform = `translateX(${shift.toFixed(2)}px)`;
    node.style.zIndex =
      scale > MAGNIFY.zThreshold ? String(Math.round(scale * 100)) : "";
    node
      .querySelector(".dock-glyph")
      ?.style.setProperty("--dock-scale", scale.toFixed(3));
  }
}

function initMagnification(dock, items, finePointer, reducedMotion) {
  if (!finePointer.matches || reducedMotion.matches) return;

  // The separator slides with the icons, so it takes part in the spacing.
  const nodes = [...dock.children].filter(
    (node) =>
      node.classList.contains("dock-item") ||
      node.classList.contains("dock-sep")
  );
  const firstGlyph = items[0]?.querySelector(".dock-glyph");

  let geometry = [];
  let baseRect = null;
  let iconWidth = 56;
  let spreadPx = 0;
  let pointerX = 0;
  let pointerY = 0;
  let tracking = false;
  let raf = 0;

  const remeasure = () => {
    const measured = measureDock(dock, nodes, firstGlyph);
    baseRect = measured.baseRect;
    geometry = measured.geometry;
    iconWidth = measured.iconWidth;
  };

  const applyMagnification = () => {
    if (!baseRect) remeasure();
    const { metrics, spread } = layoutMagnification(
      geometry,
      pointerX,
      iconWidth
    );
    spreadPx = spread;
    paintMagnification(dock, metrics, spread);
  };

  const stopTracking = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    tracking = false;
    baseRect = null;
    geometry = [];
    spreadPx = 0;
    dock.classList.remove("is-magnifying");
    resetDockMotion(dock, nodes);
  };

  const scheduleApply = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (tracking) applyMagnification();
    });
  };

  // canStart is true for pointerenter. After a BFCache restore pointerenter
  // does not fire again, so a fresh pointermove over the dock can restart us.
  const handlePointer = (event, canStart = false) => {
    dock.classList.remove("is-restored");
    if (!tracking) {
      if (!canStart && !dock.matches(":hover")) return;
      tracking = true;
      remeasure();
    }

    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!isNearDock(baseRect, pointerX, pointerY, spreadPx, iconWidth)) {
      stopTracking();
      return;
    }
    scheduleApply();
  };

  const onResize = () => {
    if (!tracking) return;
    remeasure();
    applyMagnification();
  };

  dock.addEventListener("pointerenter", (event) => handlePointer(event, true));
  window.addEventListener("pointermove", handlePointer, { passive: true });
  window.addEventListener("pointercancel", stopTracking);
  window.addEventListener("blur", stopTracking);
  window.addEventListener("resize", onResize);
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    stopTracking();
    dock.classList.add("is-restored");
  });
  document.documentElement.addEventListener("pointerleave", stopTracking);
}

function initGlass(dock, finePointer, reducedMotion, reducedTransparency) {
  const shouldRefract =
    finePointer.matches &&
    !reducedMotion.matches &&
    !reducedTransparency.matches;

  if (!shouldRefract) {
    document.documentElement.dataset.dockGlass = "fallback";
    return;
  }

  try {
    const glass = createLiquidGlass(dock, GLASS);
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

const dock = document.querySelector(".site-nav.dock-glass");

if (dock) {
  const items = [...dock.querySelectorAll(".dock-item")];
  injectIcons(dock, items);

  const finePointer = window.matchMedia(FINE_POINTER);
  const reducedMotion = window.matchMedia(REDUCED_MOTION);
  const reducedTransparency = window.matchMedia(REDUCED_TRANSPARENCY);

  initMagnification(dock, items, finePointer, reducedMotion);
  initGlass(dock, finePointer, reducedMotion, reducedTransparency);
}
