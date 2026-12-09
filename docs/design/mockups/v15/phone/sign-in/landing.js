/* Entrar como portada · celular · versión 1.5 (la misma lógica que la computadora; acá se desplaza .scroll). Solo la puesta en escena: los saltos dentro de la
   página, las tarjetas que entran al aparecer, la barra de arriba al desplazar y la muestra viva de
   Vender. La lógica de la entrada (estados, QR, Google, Entrando, teclado, panel) está en sign-in.js.
   Solo transform y opacity; con prefers-reduced-motion, todo quieto y a la vista. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var scroller = $("[data-scroller]");             // en el celular, la página se desplaza adentro del aparato
  var root = scroller || document.scrollingElement;

  // ---------------- Saltos dentro de la página ----------------
  $$("[data-scroll]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var t = $(a.dataset.scroll); if (!t) return;
      e.preventDefault();
      var top = t === $("#hero") ? 0 : t.getBoundingClientRect().top - (scroller ? scroller.getBoundingClientRect().top : 0) + root.scrollTop - (scroller ? 8 : 76);
      root.scrollTo({ top: top, behavior: reduced.matches ? "auto" : "smooth" });
      if (a.hasAttribute("data-focus-entry")) {
        setTimeout(function () { var g = $("#google"); if (g && g.offsetParent) g.focus({ preventScroll: true }); }, reduced.matches ? 0 : 600);
      }
    });
  });

  // ---------------- La barra de arriba: se asienta al desplazar ----------------
  var top = $(".top");
  function paintTop() { if (top) top.classList.toggle("is-stuck", root.scrollTop > 8); }
  (scroller || window).addEventListener("scroll", paintTop, { passive: true });
  paintTop();

  // ---------------- Las tarjetas entran al aparecer ----------------
  var items = $$(".reveal");
  if (reduced.matches || !("IntersectionObserver" in window)) items.forEach(function (el) { el.classList.add("is-in"); });
  else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { root: scroller || null, threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }
  // ?all=1 (las capturas de la página entera): todo a la vista de una
  if (new URLSearchParams(location.search).get("all") === "1") items.forEach(function (el) { el.classList.add("is-in"); });

  // ---------------- La muestra viva de Vender: entra un renglón y el total se actualiza ----------------
  var row = $("#sample-new"), total = $("#sample-total");
  if (row && total && reduced.matches) { row.classList.add("is-on"); total.textContent = "$ 40.250"; } // quieta: los cuatro renglones
  else if (row && total) {
    var on = false;
    setInterval(function () {
      on = !on;
      row.classList.toggle("is-on", on);
      total.textContent = on ? "$ 40.250" : "$ 36.500";
      total.classList.remove("bump"); void total.offsetWidth; total.classList.add("bump");
    }, 3200);
  }
})();
