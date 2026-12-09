/* Más → Extensiones en la computadora (18 · pantallas 1 a 5): la lista a la izquierda, con los pedidos
   sin contestar arriba, y la ficha al costado. Lo que hace cada botón está en ../../common/extension-store.js.
   Teclado: ↑ ↓ recorren la lista y Enter abre la ficha; Alt I instala, Alt D desinstala, Alt P la pide y
   Alt B borra sus datos (en el «…»). */
(function () {
  "use strict";
  var FB, $, $$, XS, list;
  function paint() {
    var root = $(".xs");
    root.innerHTML = '<div class="xs-col"><div class="xs-top">' + XS.summaryLine() + "</div>" + XS.catalogNotice() + XS.reqsHtml() +
      '<div class="xs-list" role="listbox" aria-label="Extensiones">' + XS.listHtml() + "</div></div>" +
      '<section class="card raised xs-card" aria-live="polite"><div class="xs-body"></div><div class="xs-foot"></div></section>';
    FB.decorate(root);
    list = FB.list($(".xs-list"), { rows: ".xs-row", onEnter: function (el) { select(el.dataset.x); } });
    var row = $('.xs-row[data-x="' + XS.S.sel + '"]'); if (row) row.scrollIntoView({ block: "nearest" });
    paintCard();
  }
  function paintCard() {
    var e = XS.C.BY[XS.S.sel], body = $(".xs-body"), foot = $(".xs-foot");
    if (!body) return;
    body.innerHTML = XS.cardHtml(e);
    var f = XS.footHtml(e); foot.innerHTML = f; foot.style.display = f ? "" : "none";
    FB.decorate(body.parentNode); FB.refreshDots();
  }
  function select(id) {
    if (XS.S.sel === id) return;
    XS.S.sel = id;
    $$(".xs-row").forEach(function (r) { r.classList.toggle("is-open", r.dataset.x === id); });
    var body = $(".xs-body"); body.classList.remove("fade-in"); void body.offsetWidth; body.classList.add("fade-in");
    paintCard();
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; XS = window.XS;
    XS.start({ paint: paint, paintCard: paintCard, select: select });
    paint();
    document.addEventListener("click", function (ev) {
      if (XS.onClick(ev)) return;
      var r = ev.target.closest(".xs-row"); if (r) { select(r.dataset.x); FB.mark(r, list); document.body.classList.add("mouse-mode"); }
    });
    var prev = FB.onMark;
    FB.onMark = function (el, c) { if (prev) prev(el, c); if (el && el.matches && el.matches(".xs-row")) select(el.dataset.x); };
    FB.on(function () { paint(); });   // la conexión: lo que la necesita se apaga
  });
})();
