/**
 * Theme for dmitry.popov.engineer
 *
 * The palette follows the visitor's local clock:
 *   10:00 – 21:59  → light
 *   22:00 – 09:59  → dark
 *
 * Runs synchronously in <head>, before the stylesheet, so the right palette is
 * applied before the first paint. The timer fires at each minute boundary, so
 * a tab left open across it switches by itself; `visibilitychange` catches
 * timers that were throttled while the tab was hidden.
 */
(function () {
  "use strict";

  const LIGHT_FROM_HOUR = 10; // inclusive
  const LIGHT_UNTIL_HOUR = 22; // exclusive
  const THEME_COLORS = { light: "#ffffff", dark: "#0d1117" };

  const root = document.documentElement;

  // Publish the schedule for the terminal's neofetch text (and anything else
  // that describes it) so the hours are written down only once.
  root.dataset.lightFrom = LIGHT_FROM_HOUR;
  root.dataset.lightUntil = LIGHT_UNTIL_HOUR;

  function resolve() {
    const hour = new Date().getHours();
    return hour >= LIGHT_FROM_HOUR && hour < LIGHT_UNTIL_HOUR
      ? "light"
      : "dark";
  }

  function apply(theme) {
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", THEME_COLORS[theme] || THEME_COLORS.dark);
    }
  }

  // Preferences stored by the earlier, toggle-based builds are no longer used.
  try {
    localStorage.removeItem("theme");
    localStorage.removeItem("theme-version");
  } catch (e) {
    /* storage blocked: nothing to clean up */
  }

  apply(resolve());

  function sync() {
    const next = resolve();
    if (next !== root.dataset.theme) apply(next);
  }

  function scheduleSync() {
    const now = new Date();
    const delay = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();
    setTimeout(function () {
      sync();
      scheduleSync();
    }, delay > 0 ? delay : 1000);
  }
  scheduleSync();

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) sync();
  });
})();
