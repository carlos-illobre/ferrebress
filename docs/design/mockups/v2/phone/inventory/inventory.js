/* Versión 2 · Negocio → Inventario en el celular (14 · pantalla 10). Números de hoy (sin período). Con «Ver la
   ganancia», el invertido con su reparto por proveedor o por marca y los «sin contar»; «Lo que no rota» para
   todos, con lo que vale lo parado solo con «Ver la ganancia» (R13). */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, bz = FB2.bz, S = FB2.S, D = window.D2;
  var by = "sup";
  var cnt = function (n) { return n.toLocaleString("es-AR"); };

  var T = FB2.bizTab({
    id: "inventory", title: "Inventario", icon: "box", period: "today", kitPerm: "Ver cómo va el negocio", permWhat: "ver cómo va el negocio",
    cases: [["noprofit", "Sin «Ver la ganancia»"], ["empty", "Sin stock contado"]],
    render: render, after: after
  });

  function render(F, X) {
    var pOk = bz.can("Ver la ganancia"), h = "";
    if (S["case"] === "empty") return '<div class="empty"><div class="art">' + icon("box") + "</div><h3>Sin stock contado</h3><p>El dinero invertido aparece cuando se cuentan los productos.</p><button class=\"btn primary\" data-go=\"count\">Empezar a contar</button></div>";
    if (pOk) {
      var rows = by === "sup" ? X.invSup.map(function (s) { return [s[0], s[1], cnt(s[2]) + " productos"]; }) : X.invBrand.map(function (s) { return [s[0], s[1], ""]; });
      var tot = X.invSup.reduce(function (a, s) { return a + s[1]; }, 0);
      h += '<div class="bz-ks"><div class="bz-k wide"><span class="bz-kt">Invertido en mercadería</span><b class="num">' + money(X.invested) + '</b><span class="bz-kf">Lo que cuesta reponerlo hoy, sin IVA</span></div></div>' +
        '<button class="msgbar warn" data-go="stock" style="font:inherit;text-align:left;width:100%">' + icon("warning") + '<span class="grow"><b>' + X.notCounted + " sin contar</b> quedan afuera</span>" + icon("chevron-right", "ic-16") + "</button>" +
        '<div class="bz-chips hidden-scroll" role="radiogroup"><button role="radio" data-by="sup" aria-checked="' + (by === "sup") + '">Por proveedor</button><button role="radio" data-by="brand" aria-checked="' + (by === "brand") + '">Por marca</button></div>' +
        '<div class="bz-list">' + rows.map(function (r) { return '<div class="bz-li"><span class="grow"><span class="t1">' + esc(r[0]) + "</span>" + (r[2] ? '<span class="t2">' + r[2] + "</span>" : "") + '</span><span class="r"><b class="num">' + money(r[1]) + "</b><span>" + bz.pct1(r[1] / tot * 100) + " %</span></span></div>"; }).join("") + "</div>";
    }
    h += '<div class="bz-sec">Lo que no rota<span class="grow"></span><span class="faint" style="font-size:13px;font-weight:400">' + X.stillDays + " días sin vender</span></div>" +
      '<div class="bz-list">' + X.still.map(function (r) {
        return '<button class="bz-li" data-open="' + r.id + '">' + D.thumb(r.p) + '<span class="grow"><span class="t1">' + esc(r.desc) + '</span><span class="t2">' + r.qty + " " + esc(r.unit) + " · última venta " + r.last.replace(/\/2026$/, "") + "</span></span>" + (pOk ? '<span class="r"><b class="num">' + money(r.value) + "</b><span>parado</span></span>" : icon("chevron-right", "ic-16")) + "</button>";
      }).join("") + "</div>";
    return h;
  }
  function after(F) {
    FB2.$$("[data-by]", F.page).forEach(function (b) { b.onclick = function () { by = b.dataset.by; T.redraw(); }; });
    FB2.$$("[data-open]", F.page).forEach(function (b) { b.onclick = function () { FB2.go("products", { "case": "selected", p: b.dataset.open }); }; });
  }
})();
