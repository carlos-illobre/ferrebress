/* =========================================================================
   Ferrebress · maqueta versión 1.5 · el modo claro u oscuro (00 · R11)
   Lo usan la entrada (en el <head>, antes de pintar) y los dos marcos
   (frame.js y phone-frame.js traen la misma lógica adentro, por si la
   pantalla no carga este archivo). De entrada, como el dispositivo
   (prefers-color-scheme); si se tocó el sol y la luna, lo elegido, guardado
   en localStorage «v15-theme» («light» o «dark»). ?theme=dark o ?theme=light
   lo fuerzan solo para esa vista (las capturas), sin guardarlo.
   ========================================================================= */
(function () {
  "use strict";
  if (window.FBTheme) return;
  var KEY = "v15-theme";
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var reduced = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var forced = null;
  try { forced = new URLSearchParams(location.search).get("theme"); } catch (e) { forced = null; }
  if (forced !== "dark" && forced !== "light") forced = null;
  function stored() { try { var v = localStorage.getItem(KEY); return v === "dark" || v === "light" ? v : null; } catch (e) { return null; } }
  function store(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { /* sin almacenamiento: vale para esta vista (R11.4) */ } }
  function device() { return media && media.matches ? "dark" : "light"; }
  function current() { return forced || stored() || device(); }
  function paint(v) { document.documentElement.dataset.theme = v; document.dispatchEvent(new CustomEvent("themechange", { detail: v })); }
  // Un fundido entre la vista vieja y la nueva (solo opacidad); sin animaciones, en el acto (R11.5)
  function swap(v) {
    if (document.documentElement.dataset.theme === v) return;
    var still = reduced.matches || (document.body && document.body.classList.contains("motion-off"));
    if (document.startViewTransition && !still) document.startViewTransition(function () { paint(v); });
    else paint(v);
  }
  window.FBTheme = {
    get: current,
    source: function () { return forced ? "forced" : stored() ? "chosen" : "device"; },
    toggle: function () { forced = null; var v = current() === "dark" ? "light" : "dark"; store(v); swap(v); },
    set: function (v) { forced = null; store(v === "device" ? null : v); swap(current()); }
  };
  paint(current());
  if (media && media.addEventListener) media.addEventListener("change", function () { if (!forced && !stored()) swap(device()); });
})();
