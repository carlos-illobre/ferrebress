/* Versión 2 · Bloque C: conecta lo de la etapa c a la ficha de Productos sin rehacer la pantalla piloto.
   Envuelve FB2.menu: en el «…» de la ficha, «Unir con…» abre unir (merge-products), «Historia» abre la historia
   (product-history) y, con más de un proveedor y «Unir productos», suma «Separar…» (unmerge-product). En el celular
   suma, al lado de la búsqueda de Productos, el botón de buscar con una foto (photo-search).
   Lo cargan las pantallas de demostración del bloque C; para que funcione en Productos, products/index.html (de los
   dos dispositivos) tiene que cargar este archivo y los módulos que nombra, después de products.js.
   Parámetro ?open=history|unmerge|merge abre eso sobre el producto elegido al cargar (para las demostraciones). */
(function () {
  "use strict";
  var C = window.CAT, D = window.D2, PL = window.PL;
  function current() {
    var t = document.querySelector(".pp-card .pp-t") || document.querySelector(".pr-h h2"), name = t ? t.textContent.trim() : "";
    var p = C.PRODUCTS.filter(function (x) { return x.desc === name; })[0];
    return p ? p.id : null;
  }
  var menu = FB2.menu;
  FB2.menu = function (anchor, items, o) {
    var pid = current(), has = items.some(function (it) { return it && it.label === "Unir con…"; });
    if (pid && has) {
      var p = D.product(pid), out = [];
      items.forEach(function (it) {
        if (it.label === "Unir con…") { out.push(Object.assign({}, it, { net: true, act: function () { FB2.openMerge && FB2.openMerge({ a: pid }); } }));
          if ((p.s || []).length > 1 && PL.P.merge) out.push({ label: "Separar…", icon: "arrow-split", key: FB2.device === "desktop" ? "X" : undefined, net: true, act: function () { FB2.openUnmerge({ pid: pid }); } });
          return; }
        if (it.label === "Historia") { out.push(Object.assign({}, it, { net: true, act: function () { FB2.openHistory({ pid: pid }); } })); return; }
        out.push(it);
      });
      items = out;
    }
    return menu.call(this, anchor, items, o);
  };
  function phoneSearch() {
    if (FB2.device !== "phone" || !FB2.photoButton) return;
    var q = document.querySelector(".pp-find #q"); if (!q || document.querySelector(".ps-cam")) return;
    var scan = document.querySelector(".pp-find [data-a=scan]"); scan.parentNode.insertBefore(FB2.photoButton(q), scan);
  }
  setTimeout(function () {
    phoneSearch();
    var what = new URLSearchParams(location.search).get("open"), pid = current() || "plugs";
    if (what === "history") FB2.openHistory({ pid: pid });
    if (what === "unmerge") FB2.openUnmerge({ pid: pid, sid: new URLSearchParams(location.search).get("sid") || "ace" });
    if (what === "merge" && FB2.openMerge) FB2.openMerge({ a: pid });
    if (what === "photo" && FB2.photoSearch) FB2.photoSearch(document.querySelector(".pp-find #q"));
    if (what === "look" && FB2.photoLook) FB2.photoLook(document.querySelector(".pp-find #q"));
  }, 60);
})();
