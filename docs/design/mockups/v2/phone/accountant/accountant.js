/* Versión 2 · Negocio → Para el contador en el celular (14 · pantalla 12). El mes arriba (se abre en el
   anterior); la cuenta aproximada; y un bloque por comprobante, con su neto, su IVA y su total (y en compras
   «Otros impuestos y percepciones») en vez de las tablas: el IVA por tasa va en la planilla (R16.6). */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, bz = FB2.bz, A = FB2.acc;
  var month = A.start;

  var T = FB2.bizTab({
    id: "accountant", title: "Para el contador", icon: "calculator", period: "month",
    allowed: function () { return bz.can("Ver la ganancia"); }, needs: "Ver la ganancia", permWhat: "ver los números para el contador",
    cases: [["empty", "Un mes sin facturas"], ["noprofit", "Sin «Ver la ganancia»"]],
    render: render, after: after
  });

  function render() {
    var X = A.data(month), m = A.name(month);
    var h = '<button class="input touch ac-pick" data-a="month">' + icon("calendar") + '<span class="grow">' + esc(m) + (X.partial ? ' <span class="faint">· en curso</span>' : "") + "</span>" + icon("chevron-down", "ic-16") + "</button>";
    if (X.empty) return h + '<div class="empty"><div class="art">' + icon("document-text") + "</div><h3>Sin facturas</h3><p>" + esc(m) + " no tiene facturas de ventas ni de compras.</p></div>";
    var pay = X.diff >= 0;
    h += '<div class="ac-acc"><span class="t2">IVA ventas ' + money(X.st.vat) + " − IVA compras " + money(X.bt.vat) + '</span><b class="num">' + money(Math.abs(X.diff)) + '</b><span class="tag ' + (pay ? "warn" : "ok") + '">' + (pay ? "A pagar" : "A favor") + ", aproximado</span>" +
      '<span class="t3">Sin «Otros impuestos y percepciones». La liquidación la hace el contador.</span></div>';
    if (X.pending.n || X.rejected.n) h += '<button class="msgbar warn" data-go="today-sales" style="font:inherit;text-align:left;width:100%">' + icon("warning") + '<span class="grow">Afuera: ' + X.pending.n + " pendiente" + (X.pending.n === 1 ? "" : "s") + " y " + X.rejected.n + " rechazada" + (X.rejected.n === 1 ? "" : "s") + "</span>" + icon("chevron-right", "ic-16") + "</button>";
    h += block("Ventas", "sales", X.sales, X.st, false) + block("Compras", "buys", X.buys, X.bt, true);
    return h;
  }
  function block(title, kind, rows, t, buy) {
    return '<div class="bz-sec">' + title + '<span class="grow"></span><button class="btn subtle" data-dl="' + kind + '">' + icon("arrow-download", "ic-16") + "Planilla</button></div>" +
      '<div class="ac-blocks">' + rows.concat([t]).map(function (r) {
        var tot = r === t;
        return '<div class="ac-b' + (tot ? " tot" : "") + (r.net < 0 ? " neg" : "") + '"><div class="ac-bh"><b>' + esc(r.name) + '</b><span class="faint">' + r.n.toLocaleString("es-AR") + "</span></div>" +
          '<div class="ac-kv"><span>Neto</span><b class="num">' + money(r.net) + "</b><span>IVA</span><b class=\"num\">" + (r.noVat ? '<span class="faint">incluido</span>' : money(r.vat)) + "</b>" + (buy ? "<span>Otros imp.</span><b class=\"num\">" + money(r.other) + "</b>" : "") + '<span>Total</span><b class="num big">' + money(r.total) + "</b></div></div>";
      }).join("") + "</div>";
  }
  function after(F) {
    F.page.querySelector("[data-a=month]").onclick = function (e) { FB2.menu(e.currentTarget, A.MONTHS.map(function (x) { return { label: x[1] + (x[2] ? " (" + x[2] + ")" : ""), icon: x[0] === month ? "checkmark" : "calendar", act: function () { month = x[0]; T.redraw(); } }; })); };
    FB2.$$("[data-dl]", F.page).forEach(function (b) { b.onclick = function () { A.download(b.dataset.dl, month); }; });
  }
})();
