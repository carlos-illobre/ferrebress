/* El modo claro u oscuro de la entrada (versión 1.5). Se carga en el <head>, antes de pintar, para
   que la página no titile. De entrada, como el dispositivo (prefers-color-scheme); si la persona
   tocó el botón sol/luna, lo que eligió, guardado en localStorage «v15-theme» («light» o «dark»).
   ?theme=dark o ?theme=light lo fuerzan solo para esa vista (las capturas), sin guardarlo. */
(function () {
  "use strict";
  var KEY = "v15-theme";
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var forced = null;
  try { forced = new URLSearchParams(location.search).get("theme"); } catch (e) { forced = null; }
  if (forced !== "dark" && forced !== "light") forced = null;

  function stored() {
    try { var v = localStorage.getItem(KEY); return v === "dark" || v === "light" ? v : null; } catch (e) { return null; }
  }
  function store(v) {
    try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { /* sin almacenamiento: queda para esta vista */ }
  }
  function device() { return media && media.matches ? "dark" : "light"; }
  function current() { return forced || stored() || device(); }
  function paint(v) {
    document.documentElement.dataset.theme = v;
    document.dispatchEvent(new CustomEvent("themechange", { detail: v }));
  }

  // Cambiar de modo es un fundido: la vista vieja se desvanece sobre la nueva (solo opacidad).
  var reduced = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  function swap(v) {
    if (document.documentElement.dataset.theme === v) return;
    if (document.startViewTransition && !reduced.matches) document.startViewTransition(function () { paint(v); });
    else paint(v);
  }

  window.FBTheme = {
    get: current,
    source: function () { return forced ? "forced" : stored() ? "chosen" : "device"; },
    /* El botón sol/luna: pasa al otro modo y lo recuerda. */
    toggle: function () { forced = null; var v = current() === "dark" ? "light" : "dark"; store(v); swap(v); },
    /* El panel «Estados»: «device» vuelve a seguir al dispositivo. */
    set: function (v) { forced = null; store(v === "device" ? null : v); swap(current()); }
  };

  paint(current());
  if (media && media.addEventListener) media.addEventListener("change", function () { if (!forced && !stored()) swap(device()); });
})();
