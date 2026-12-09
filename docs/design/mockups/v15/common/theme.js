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
  // Si un fundido corta a otro (el modo y la paleta a la vez, «Volver a como viene»), el primero se salta sin error
  function quiet(t) { if (t) { [t.ready, t.finished, t.updateCallbackDone].forEach(function (p) { if (p && p.catch) p.catch(function () {}); }); } return t; }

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
    if (document.startViewTransition && !still) quiet(document.startViewTransition(function () { paint(v); }));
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

(function () {
  "use strict";
  function quiet(t) { if (t) { [t.ready, t.finished, t.updateCallbackDone].forEach(function (p) { if (p && p.catch) p.catch(function () {}); }); } return t; }
  /* ---------------- La paleta en prueba ----------------
     Tres paletas nuevas, para que Carlos elija (../design-notes.md, «Las paletas»).
     ?palette=lavender|clay|steel|forest la elige y la recuerda en localStorage «v15-palette»;
     sin elección, Lavanda («lavender», que no carga archivo: es la de palette.css). «current», el
     nombre viejo de Lavanda, vale igual en la dirección y en lo guardado. Pone html[data-palette] y carga common/palettes/<id>.css, que
     pisa solo los colores. La misma lógica en theme.js, frame.js y phone-frame.js. */
  if (!window.FBPalette) (function () {
    var KEY = "v15-palette", IDS = ["clay", "steel", "forest"];
    var NAMES = [["lavender", "Lavanda"], ["clay", "Arcilla"], ["steel", "Acero"], ["forest", "Bosque"]];
    var src = document.currentScript && document.currentScript.src, base = src ? src.replace(/[^\/]*$/, "") : "";
    function valid(v) { return IDS.indexOf(v) >= 0 ? v : null; }
    function stored() { try { return valid(localStorage.getItem(KEY)); } catch (e) { return null; } }
    function store(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { /* sin almacenamiento: vale para esta vista */ } }
    var asked = null; try { asked = new URLSearchParams(location.search).get("palette"); } catch (e) { asked = null; }
    function lav(v) { return v === "lavender" || v === "current"; }
    var chosen = lav(asked) ? null : valid(asked) || stored();
    if (lav(asked) || valid(asked)) store(chosen);
    // Devuelve una promesa que se cumple cuando el archivo de la paleta ya cargó (para el fundido)
    function paint(v) {
      var root = document.documentElement, link = document.getElementById("fb-palette"), ready = null;
      if (!v) { root.removeAttribute("data-palette"); if (link) link.remove(); }
      else {
        var href = base + "palettes/" + v + ".css";
        if (!link) { link = document.createElement("link"); link.id = "fb-palette"; link.rel = "stylesheet"; (document.head || root).appendChild(link); }
        if (link.getAttribute("href") !== href) { var l = link; ready = new Promise(function (ok) { l.onload = l.onerror = function () { ok(); }; setTimeout(ok, 800); }); }
        link.href = href; root.dataset.palette = v;
      }
      document.dispatchEvent(new CustomEvent("palettechange", { detail: v || "lavender" }));
      return ready;
    }
    // Al elegirla (Configuración, el panel «Estados»): el mismo fundido que el modo; sin animaciones, en el acto
    var reducedP = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    function swapP(v) {
      var still = reducedP.matches || (document.body && document.body.classList.contains("motion-off"));
      if (document.startViewTransition && !still) quiet(document.startViewTransition(function () { return paint(v); }));
      else paint(v);
    }
    window.FBPalette = {
      list: NAMES,
      get: function () { return chosen || "lavender"; },
      name: function (id) { var n = NAMES.filter(function (x) { return x[0] === (id || chosen || "lavender"); })[0]; return n ? n[1] : "Lavanda"; },
      set: function (v) { var next = valid(v); if (next === chosen) return; chosen = next; store(chosen); swapP(chosen); }
    };
    paint(chosen);
  })();
})();
