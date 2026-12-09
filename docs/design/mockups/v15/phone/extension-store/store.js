/* Más → Extensiones en el celular (18 · pantallas 1 a 5): la lista en tarjetas, con los pedidos sin contestar
   arriba; tocar una abre su ficha en una página. Lo que hace cada botón está en ../../common/extension-store.js. */
(function () {
  "use strict";
  var FB, $, XS, pg = null, opened = false;
  function paint() {
    var root = $(".xs");
    root.innerHTML = '<div class="xs-top">' + XS.summaryLine() + "</div>" + XS.catalogNotice() + XS.reqsHtml() +
      '<div class="xs-list" aria-label="Extensiones">' + XS.listHtml().replace(/ is-open/g, "") + "</div>";
    FB.decorate(root);
    paintCard();
  }
  function cardInner() {
    var e = XS.C.BY[XS.S.sel], f = XS.footHtml(e);
    return '<div class="xs-page">' + XS.cardHtml(e) + (f ? '<div class="xs-foot">' + f + "</div>" : "") + "</div>";
  }
  function paintCard() {
    if (!pg || pg.closed) return;
    pg.body.innerHTML = cardInner();
    FB.decorate(pg.body);
  }
  function select(id) {
    XS.S.sel = id;
    if (pg && !pg.closed) { paintCard(); pg.body.scrollTop = 0; return; }
    pg = FB.page({ title: "Extensión", back: "Atrás", body: cardInner(), onClose: function () { pg = null; } });
    FB.decorate(pg.body);
    pg.el.addEventListener("click", function (ev) { XS.onClick(ev); });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; XS = window.XS;
    XS.start({ paint: paint, paintCard: paintCard, select: select });
    paint();
    $(".xs").addEventListener("click", function (ev) {
      if (XS.onClick(ev)) return;
      var r = ev.target.closest(".xs-row"); if (r) select(r.dataset.x);
    });
    if (/[?&]sel=/.test(location.search) && !opened) { opened = true; select(XS.S.sel); }
    FB.on(function () { paint(); });
  });
})();
