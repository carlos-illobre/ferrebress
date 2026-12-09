/* Versión 2 · Negocio → Para el contador en la computadora (14 · pantalla 12). Con «Ver la ganancia» (R16). En
   vez del período, el mes: se abre en el anterior, que es el que se manda (R16.1). Arriba la cuenta aproximada
   (R16.4) y lo que queda afuera (R16.2); abajo las dos tablas, con el IVA por tasa y, en compras, «Otros
   impuestos y percepciones» en su columna; y las dos planillas (R16.5).
   Teclado: Alt + P el mes; ↑ ↓ recorren; V y C bajan la planilla de ventas y la de compras. */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, bz = FB2.bz, A = FB2.acc;
  var month = A.start, added = false;
  var cnt = function (n) { return n.toLocaleString("es-AR"); };

  var T = FB2.bizTab({
    id: "accountant", title: "Para el contador", icon: "calculator", period: "month",
    sub: "Las ventas y las compras del mes con su IVA, para mandarle al contador.",
    allowed: function () { return bz.can("Ver la ganancia"); }, needs: "Ver la ganancia", permWhat: "ver los números para el contador",
    cases: [["empty", "Un mes sin facturas"], ["noprofit", "Sin «Ver la ganancia»"]],
    dots: function () { return [{ sep: true }, { label: "Bajar la planilla de ventas", icon: "arrow-download", key: "V", act: function () { A.download("sales", month); } }, { label: "Bajar la planilla de compras", icon: "arrow-download", key: "C", act: function () { A.download("buys", month); } }]; },
    render: render, after: after
  });

  function render(F) {
    var X = A.data(month), m = A.name(month);
    if (X.empty) return '<div class="card"><div class="empty"><div class="art">' + icon("document-text") + "</div><h3>" + esc(m) + " no tiene facturas</h3><p>No hay facturas emitidas en ARCA ni facturas de proveedores con fecha en ese mes. Elegí otro mes arriba.</p></div></div>";
    var pay = X.diff >= 0;
    var h = (X.partial ? '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>Diciembre todavía no terminó.</b> Estos números son hasta hoy; al contador se le manda el mes cerrado.</span><button class="btn" data-m="2026-11">Ver noviembre</button></div>' : "") +
      '<div class="ac-top"><div class="card ac-acc"><span class="bz-kt">Cuenta aproximada del IVA de ' + esc(m.toLowerCase()) + '</span><div class="ac-eq"><span><span class="faint">IVA de las ventas</span><b class="num">' + money(X.st.vat) + '</b></span><span class="ac-op">−</span><span><span class="faint">IVA de las compras</span><b class="num">' + money(X.bt.vat) + '</b></span><span class="ac-op">=</span><span class="ac-res ' + (pay ? "pay" : "fav") + '"><span>' + (pay ? "A pagar" : "A favor") + '</span><b class="num">' + money(Math.abs(X.diff)) + "</b></span></div>" +
      '<p class="ac-note">' + icon("info", "ic-16") + "Es aproximada: no cuenta «Otros impuestos y percepciones» (" + money(X.bt.other) + ") ni los saldos de otros meses. La liquidación la hace el contador.</p></div>" +
      '<div class="card ac-out"><span class="bz-kt">' + icon("warning", "ic-16") + "Quedan afuera</span>" +
      '<button class="ac-o" data-go="today-sales"><b class="num">' + X.pending.n + "</b><span>" + (X.pending.n === 1 ? "factura pendiente" : "facturas pendientes") + "<em>" + money(X.pending.amt) + "</em></span>" + icon("chevron-right", "ic-16") + "</button>" +
      '<button class="ac-o bad" data-go="today-sales"><b class="num">' + X.rejected.n + "</b><span>" + (X.rejected.n === 1 ? "factura rechazada" : "facturas rechazadas") + "<em>" + money(X.rejected.amt) + "</em></span>" + icon("chevron-right", "ic-16") + "</button>" +
      '<span class="bz-kf">No las aceptó ARCA todavía: no cuentan hasta que se emitan.</span></div>' +
      '<div class="coach">' + icon("lightbulb") + "<b>Qué mandarle</b><p>Bajá las dos planillas, la de ventas y la de compras, y mandáselas. Tienen una fila por comprobante, con el CUIT de cada cliente y proveedor; la de compras es la misma de Compras.</p></div></div>";
    h += table("Ventas", "sales", X.sales, X.st, false, "Facturas y notas de crédito emitidas en ARCA con fecha en " + m.toLowerCase());
    h += table("Compras", "buys", X.buys, X.bt, true, "Facturas de proveedores y sus notas de crédito. Los remitos y lo recibido sin factura no cuentan");
    return h;
  }
  function table(title, kind, rows, t, buy, sub) {
    var cls = buy ? "ac-r buy" : "ac-r";
    var head = '<div class="bz-tr h ' + cls + '"><span>Comprobante</span><span class="r">Cant.</span><span class="r">Neto</span><span class="r">IVA 21 %</span><span class="r">IVA 10,5 %</span><span class="r">IVA 27 %</span>' + (buy ? '<span class="r">Otros impuestos y percepciones</span>' : "") + '<span class="r">Total</span></div>';
    function v(n) { return n ? money(n) : '<span class="faint">—</span>'; }
    function line(r, tot) { return '<div class="bz-tr ' + cls + (tot ? " tot" : "") + (r.net < 0 ? " neg" : "") + '"' + (tot ? "" : " data-row") + '><span class="nm">' + esc(r.name) + (r.noVat ? ' <span class="tag" title="En las facturas B y C el IVA no se separa: va en el neto">IVA incluido</span>' : "") + '</span><span class="r num">' + cnt(r.n) + '</span><span class="r num">' + money(r.net) + '</span><span class="r num">' + v(r.v21) + '</span><span class="r num">' + v(r.v10) + '</span><span class="r num">' + v(r.v27) + "</span>" + (buy ? '<span class="r num">' + v(r.other) + "</span>" : "") + '<span class="r num"><b>' + money(r.total) + "</b></span></div>"; }
    var body = '<div class="bz-t">' + head + rows.map(function (r) { return line(r); }).join("") + line(t, true) + "</div>" + '<div class="bz-foot">' + icon("info", "ic-16") + esc(sub) + ". Las notas de crédito restan.</div>";
    var tools = '<button class="btn" data-dl="' + kind + '" data-key="' + (kind === "sales" ? "V" : "C") + '">' + icon("arrow-download") + "Bajar planilla de " + title.toLowerCase() + ' <span class="kbd">' + (kind === "sales" ? "V" : "C") + "</span></button>";
    return bz.card({ title: title, id: kind, sub: esc(A.name(month)), tools: tools, body: body, csv: title });
  }
  function after(F) {
    if (!added && bz.can("Ver la ganancia")) {
      added = true;
      var b = FB2.h('<button class="btn ac-month" data-key="P" title="Elegir el mes (Alt + P)">' + icon("calendar") + '<span></span>' + icon("chevron-down", "ic-16") + "</button>");
      F.actions.insertBefore(b, F.actions.firstChild);
      b.onclick = function () { FB2.menu(b, A.MONTHS.map(function (x) { return { label: x[1] + (x[2] ? " (" + x[2] + ")" : ""), icon: x[0] === month ? "checkmark" : "calendar", act: function () { month = x[0]; T.redraw(); } }; })); };
    }
    var mb = F.actions.querySelector(".ac-month span"); if (mb) mb.textContent = A.name(month) + (month === A.MONTHS[0][0] ? " · en curso" : "");
    FB2.$$("[data-dl]", F.page).forEach(function (b) { b.onclick = function () { A.download(b.dataset.dl, month); }; });
    FB2.$$("[data-m]", F.page).forEach(function (b) { b.onclick = function () { month = b.dataset.m; T.redraw(); }; });
  }
})();
