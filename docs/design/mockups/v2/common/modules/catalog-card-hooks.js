/* Versión 2 · Bloque C: lo que suma a Productos (los dos dispositivos), después de products.js.
   - En el celular, al lado de la búsqueda, el botón de buscar con una foto (07 · pantalla 7, photo-search.js).
   - ?open=history|unmerge|merge|photo|look abre eso sobre el producto elegido al cargar (las pantallas de demostración
     product-history, unmerge-product y photo-search). «Unir con…», «Historia», «Separar…», «Hay N» y «Sacar N» ya los
     llama la ficha de products.js con los módulos (merge-products, product-history, unmerge-product, stock-adjust). */
(function () {
  "use strict";
  var C = window.CAT;
  function current() {
    var t = document.querySelector(".pp-card .pp-t") || document.querySelector(".pr-h h2"), name = t ? t.textContent.trim() : "";
    var p = C.PRODUCTS.filter(function (x) { return x.desc === name; })[0];
    return p ? p.id : null;
  }
  function phoneSearch() {
    if (FB2.device !== "phone" || !FB2.photoButton) return;
    var q = document.querySelector(".pp-find #q"); if (!q || document.querySelector(".ps-cam")) return;
    var scan = document.querySelector(".pp-find [data-a=scan]"); scan.parentNode.insertBefore(FB2.photoButton(q), scan);
  }
  setTimeout(function () {
    phoneSearch();
    var Q = new URLSearchParams(location.search), what = Q.get("open"), pid = current() || "plugs";
    if (what === "history") FB2.openHistory({ pid: pid });
    if (what === "unmerge") FB2.openUnmerge({ pid: pid, sid: Q.get("sid") || "ace" });
    if (what === "merge" && FB2.openMerge) FB2.openMerge({ a: pid });
    if (what === "photo" && FB2.photoSearch) FB2.photoSearch(document.querySelector(".pp-find #q"));
    if (what === "look" && FB2.photoLook) FB2.photoLook(document.querySelector(".pp-find #q"));
  }, 60);
})();
