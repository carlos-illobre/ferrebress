/* Versión 2 · Negocio → Inventario en la computadora (14 · pantalla 10). Números de hoy: el período no cambia esta
   pestaña, y lo dice. Con «Ver la ganancia», el dinero invertido en total, por proveedor y por marca, y cuántos
   productos quedan afuera por «sin contar» (R13.1 a R13.3). «Lo que no rota», para todos; los importes, con «Ver
   la ganancia» (R13.4). Teclado: ↑ ↓ recorren; Enter abre el producto. */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, bz = FB2.bz, S = FB2.S, D = window.D2;
  var cnt = function (n) { return n.toLocaleString("es-AR"); };

  FB2.bizTab({
    id: "inventory", title: "Inventario", icon: "box", period: "today",
    sub: "Cuánta plata hay en mercadería hoy y qué productos están parados.",
    kitPerm: "Ver cómo va el negocio", permWhat: "ver cómo va el negocio",
    cases: [["noprofit", "Sin «Ver la ganancia»"], ["empty", "Sin stock contado"]],
    render: render, after: after
  });

  function render(F, X) {
    var pOk = bz.can("Ver la ganancia"), h = "";
    if (S["case"] === "empty") return '<div class="card"><div class="empty"><div class="art">' + icon("box") + "</div><h3>Todavía no hay stock contado</h3><p>El dinero invertido aparece cuando se cuentan los productos: cada producto suma su cantidad por lo que cuesta reponerlo hoy. Mientras está «sin contar», no se suma.</p><button class=\"btn primary\" data-go=\"count\">" + icon("clipboard-task") + "Empezar a contar</button></div></div>";
    if (pOk) {
      var supT = X.invSup.reduce(function (a, s) { return a + s[1]; }, 0);
      h += '<div class="in-top">' +
        '<div class="card bz-k in-big"><span class="bz-kt">Dinero invertido en mercadería <span class="bz-info" title="Cantidad por el costo de la lista vigente, sin IVA: lo que cuesta reponerlo hoy.">' + icon("info", "ic-16") + '</span></span><b class="num">' + money(X.invested) + '</b><span class="bz-kf">Lo que costaría reponer hoy todo el stock, sin IVA. Los fallados no cuentan.</span></div>' +
        '<button class="card bz-k in-warn" data-row data-go="stock"><span class="bz-kt">' + icon("warning", "ic-16") + 'Quedan afuera</span><b class="num">' + X.notCounted + ' productos</b><span class="bz-kf">Están «sin contar»: no se suman hasta contarlos. ' + '<span class="link">Verlos en Stock</span></span></button>' +
        '<div class="coach">' + icon("lightbulb") + "<b>Un número de hoy</b><p>El stock se valúa con el costo de hoy, no con el de cuando se compró. Por eso esta pestaña no tiene período: siempre es lo que hay ahora.</p></div></div>" +
        '<div class="sl-grid">' + share("Por proveedor", "sup", X.invSup.map(function (s) { return { name: s[0], amt: s[1], sub: cnt(s[2]) + " productos" }; }), supT, "building-retail") +
        share("Por marca", "brand", X.invBrand.map(function (s) { return { name: s[0], amt: s[1] }; }), supT, "tag") + "</div>";
    }
    else h += '<div class="msgbar">' + icon("info") + '<span class="grow">Números de hoy: el período no cambia esta pestaña. El dinero invertido y lo que vale lo parado se ven con «Ver la ganancia».</span></div>';
    var cols = pOk ? "in-r" : "in-r np";
    var body = '<div class="bz-t"><div class="bz-tr h ' + cols + '"><span>Producto</span><span class="r">Stock</span><span class="r">Última venta</span><span class="r">Hace</span>' + (pOk ? '<span class="r">Vale parado</span>' : "") + "<span></span></div>" +
      X.still.map(function (r) {
        var days = Math.round((new Date(2026, 11, 8) - parse(r.last)) / 864e5);
        return '<div class="bz-tr ' + cols + '" data-row data-open="' + r.id + '" tabindex="-1"><span class="bz-prod">' + D.thumb(r.p) + "<span><b>" + esc(r.desc) + '</b><span class="faint">' + esc(r.brand) + '</span></span></span><span class="r num">' + r.qty + " " + esc(r.unit) + '</span><span class="r num">' + r.last + '</span><span class="r faint">' + days + " días</span>" + (pOk ? '<span class="r num">' + money(r.value) + "</span>" : "") + '<span class="faint">' + icon("chevron-right", "ic-16") + "</span></div>";
      }).join("") + "</div>" +
      '<div class="bz-foot">' + icon("info", "ic-16") + "Con stock y sin ninguna venta en " + X.stillDays + " días (se cambia en Administración). " + (pOk ? "De lo que más vale parado a lo que menos." : "En orden de lo que vale parado; los importes se ven con «Ver la ganancia».") + "</div>";
    h += bz.card({ title: "Lo que no rota", id: "still", sub: X.still.length + " productos" + (pOk ? " · " + money(X.still.reduce(function (a, r) { return a + r.value; }, 0)) + " parados" : ""), body: body, csv: "Lo que no rota" });
    return h;
  }
  function share(title, id, rows, tot, ic) {
    var body = '<div class="bz-t"><div class="bz-tr h in-c"><span>' + (id === "sup" ? "Proveedor" : "Marca") + '</span><span class="r">Invertido</span><span class="r">Del total</span></div>' +
      rows.map(function (r) { return '<div class="bz-tr in-c" data-row><span class="nm">' + icon(ic, "ic-16") + esc(r.name) + (r.sub ? ' <span class="faint">· ' + r.sub + "</span>" : "") + '</span><span class="r num">' + money(r.amt) + '</span><span class="r">' + bz.share(r.amt / tot) + "</span></div>"; }).join("") + "</div>";
    return bz.card({ title: title, id: id, sub: "de mayor a menor", body: body, csv: "Invertido " + title.toLowerCase() });
  }
  function parse(d) { var p = d.split("/"); return new Date(+p[2], +p[1] - 1, +p[0]); }
  function after(F) { FB2.$$("[data-open]", F.page).forEach(function (r) { r.onclick = function () { FB2.go("products", { "case": "selected", p: r.dataset.open }); }; r.onkeydown = function (e) { if (e.key === "Enter") r.onclick(); }; }); }
})();
