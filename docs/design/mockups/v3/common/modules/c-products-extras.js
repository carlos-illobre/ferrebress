/* Bloque C · Lo que el bloque C le suma a Productos (07 · pantalla 8), sin tocar su módulo:
   - en la ficha, la tira de los proveedores como talones abrochados (con la tijera para «Separar»), y dos objetos:
     el cuaderno («Historia») y la abrochadora («Unir con…»); del otro lado de la etiqueta, lo mismo;
   - al lado del anotador, la cámara de fotos instantáneas («Buscar con una foto»);
   - ?p=<id> abre la etiqueta de ese producto (lo usan Duplicados, Ítems libres y las hojas de Unir);
   - los casos de todo esto, en una tanda más del panel «Estados» (?cx=). */
(function () {
  "use strict";
  var V3 = window.V3, C3 = V3.C3, CAT = window.CAT, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, PH = V3.device === "phone";
  var COSTS = V3.can("Ver costos"), UNIR = V3.can("Unir productos");
  var cx = C3.extraCases("Lo que suma el bloque C", [["history", "La historia"], ["history-empty", "La historia, vacía"], ["unmerge", "Separar un proveedor"], ["merge", "Unir con…"], ["merge-units", "Unir: distinta unidad"],
    ["photo", "Buscar con una foto"], ["photo-fail", "Foto que no reconoce"], ["photo-cap", "Foto: tope de la IA"], ["photo-aioff", "Foto: IA apagada"]]);

  function selId() {
    var c = $(".fcard.is-sel"); if (c) return c.getAttribute("data-id");
    var t = $("#ficha .bt-id h2"); if (!t) return null;
    var p = D.PRODUCTS.filter(function (x) { return x.desc === t.textContent; })[0]; return p ? p.id : null;
  }
  function supName(sid) { return CAT.SUP[sid] ? CAT.SUP[sid].name : sid; }

  /* ---------------- La ficha ---------------- */
  function decorate() {
    var tag = $("#ficha .big-tag:not(.empty)"); if (!tag || $(".c-fx", tag)) return;
    var id = selId(); if (!id) return; var p = C3.prod(id); if (!p) return;
    var stubs = "";
    if (COSTS && p.s.length > 1) {
      stubs = '<div class="c-fx-sups"><b class="c-fx-ttl">Sus proveedores</b><div class="c-fx-stubs">' + p.s.map(function (e) {
        return '<div class="c-fx-stub' + (e.inUse ? " in-use" : "") + '"><b>' + esc(supName(e.sid)) + '</b><span class="print">' + esc(e.code) + " · " + (e.cost != null ? D.cents(e.cost) : "—") + "</span>" +
          (e.inUse ? '<span class="mark green">' + (e.manual ? "Elegido a mano" : "En uso") + "</span>" : e.old ? '<span class="mark gray">Lista vieja</span>' : "") +
          (UNIR ? '<button class="c-fx-cut" data-cut="' + e.sid + '" data-needs-net title="Separar ' + esc(supName(e.sid)) + '">' + C3.art.scissors() + "<span>Separar</span></button>" : "") + "</div>";
      }).join("") + "</div></div>";
    }
    var objs = '<div class="c-fx-objs"><button class="c-obj" data-hist data-needs-net>' + C3.art.notebook() + "<span><b>Historia</b><small>Todo lo que le pasó</small></span></button>" +
      (UNIR && !p.kind ? '<button class="c-obj" data-join data-needs-net>' + C3.art.stapler() + "<span><b>Unir con…</b><small>Si es el mismo que otro</small></span></button>" : "") + "</div>";
    var box = h('<div class="c-fx">' + stubs + objs + "</div>");
    var sl = $(".stock-line", tag); if (sl) tag.insertBefore(box, sl); else tag.appendChild(box);
    $("[data-hist]", box).onclick = function () { C3.history(id); };
    var j = $("[data-join]", box); if (j) j.onclick = function () { C3.joinWith(id); };
    $$("[data-cut]", box).forEach(function (b) { b.onclick = function () { C3.unmerge(id, b.getAttribute("data-cut")); }; });
    var grid = $("#ficha .back-grid");
    if (grid && !$(".c-fx-back", grid)) {
      var bi = h('<div class="back-item c-fx-back"><b>De la etapa del catálogo</b><div class="seg"><button class="btn sm" data-hist2 data-needs-net>' + icon("book") + "Historia</button>" + (UNIR && !p.kind ? '<button class="btn sm" data-join2 data-needs-net>' + icon("link") + "Unir con…</button>" : "") + "</div></div>");
      grid.appendChild(bi);
      $("[data-hist2]", bi).onclick = function () { C3.history(id); };
      var j2 = $("[data-join2]", bi); if (j2) j2.onclick = function () { C3.joinWith(id); };
    }
  }
  function start() {
    var f = $("#ficha"); if (!f) return;
    new MutationObserver(decorate).observe(f, { childList: true, subtree: true });
    decorate();
    var inp = $("#q"), gun = $(".cat-head .gun-btn");
    if (inp && gun && C3.photoSearch) C3.photoSearch.attach(inp, gun);
    var want = C3.param("p") || ({ history: "plugs", "history-empty": "mix", unmerge: "plugs", merge: "screws" })[cx];
    if (want) setTimeout(function () { var c = $('.fcard[data-id="' + want + '"]'); if (c) c.click(); }, 120);
    setTimeout(function () {
      if (cx === "history" || cx === "history-empty") C3.history(want);
      else if (cx === "unmerge") C3.unmerge("plugs", "ace");
      else if (cx === "merge") C3.joinWith("screws");
      else if (cx === "merge-units") C3.merge("nails", "nails2");
      else if (/^photo/.test(cx) && C3.photoSearch) C3.photoSearch.open($("#q"), $(".c-pcam-btn"));
    }, 450);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
