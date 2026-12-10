/* Negocio → Para el contador en el celular (14 · pantalla 12), con «Ver la ganancia» (R16). En vez del
   período se elige el mes. Las ventas, de las facturas y notas de crédito emitidas en ARCA, en A y B,
   con lo que queda afuera (pendientes y rechazadas); las compras, con «Otros impuestos y
   percepciones» aparte; y la cuenta aproximada del IVA. Las tablas no entran a lo ancho (R16.6): cada
   tipo de comprobante es un bloque con su neto, su IVA y su total; el IVA por tasa y cada comprobante, en la planilla. */
(function () {
  "use strict";
  var B = window.BIZ;
  var month = "2026-11";
  var RATES = [["21", 0.21], ["105", 0.105], ["27", 0.27]];
  var SALES = [
    { label: "Facturas A", n21: 2480000, n105: 310000, n27: 0, docs: 64 },
    { label: "Facturas B", n21: 18650000, n105: 1240000, n27: 0, docs: 1291 },
    { label: "Notas de crédito A", n21: -45000, n105: 0, n27: 0, docs: 2 },
    { label: "Notas de crédito B", n21: -186000, n105: -12000, n27: 0, docs: 9 }
  ];
  var BUYS = [
    { label: "Facturas A", n21: 9820000, n105: 1150000, n27: 64000, other: 312400, docs: 38 },
    { label: "Facturas B", n0: 236500, n21: 0, n105: 0, n27: 0, other: 0, docs: 3, noVat: true },   // R16.3: B y C, su total como neto, «IVA incluido»
    { label: "Facturas C", n0: 420000, n21: 0, n105: 0, n27: 0, other: 0, docs: 6, noVat: true },
    { label: "Notas de crédito A", n21: -96000, n105: 0, n27: 0, other: -2900, docs: 2 }
  ];
  function factor(m) {
    if (m === "2026-12") return 0.27;
    var y = +m.slice(0, 4), mm = +m.slice(5);
    var f = [0.82, 0.78, 0.86, 0.84, 0.88, 0.83, 0.9, 0.87, 0.91, 0.93, 1, 1.12][mm - 1];
    return y === 2025 ? f * 0.62 : f;
  }
  function c2(n) { return Math.round(n * 100) / 100; }
  function rowCalc(r, f) {
    var o = { label: r.label, docs: Math.max(1, Math.round(r.docs * f)), noVat: r.noVat };
    o.n0 = c2((r.n0 || 0) * f);
    RATES.forEach(function (x) { o["n" + x[0]] = c2(r["n" + x[0]] * f); o["v" + x[0]] = c2(o["n" + x[0]] * x[1]); });
    o.net = c2(o.n0 + o.n21 + o.n105 + o.n27); o.vat = c2(o.v21 + o.v105 + o.v27);
    o.other = c2((r.other || 0) * f);
    o.total = c2(o.net + o.vat + o.other);
    return o;
  }
  function sumRows(rows) { var t = { label: "Total", docs: 0 }; ["n0", "n21", "n105", "n27", "v21", "v105", "v27", "net", "vat", "other", "total"].forEach(function (k) { t[k] = c2(rows.reduce(function (a, r) { return a + (r[k] || 0); }, 0)); }); t.docs = rows.reduce(function (a, r) { return a + r.docs; }, 0); return t; }
  function monthName(m) { return B.MONTHS[+m.slice(5) - 1] + " de " + m.slice(0, 4); }
  function calc() {
    var f = factor(month);
    var sr = SALES.map(function (r) { return rowCalc(r, f); }), br = BUYS.map(function (r) { return rowCalc(r, f); });
    var st = sumRows(sr), bt = sumRows(br);
    return { sr: sr, br: br, st: st, bt: bt, diff: c2(st.vat - bt.vat), f: f };
  }
  var M = function (v) { return v ? B.money2(v) : "—"; };
  function docs(rows, tot, withOther) {
    var one = function (r, isTotal) {
      return '<div class="bz-doc' + (isTotal ? " total" : "") + '"><div class="hd"><b>' + r.label + "</b><small>" + FB.thousands(r.docs) + " comprobantes" + (r.noVat ? ' · <span class="pill sm outline">IVA incluido</span>' : "") + "</small></div><dl>" +
        "<dt>Neto</dt><dd>" + M(r.net) + "</dd>" +
        "<dt>IVA</dt><dd>" + (r.noVat ? "—" : M(r.vat)) + "</dd>" + // 14 · R16.6: el IVA por tasa, en la planilla
        (withOther ? '<dt>Otros impuestos y percepciones</dt><dd class="other">' + M(r.other) + "</dd>" : "") +
        '<dt class="tot">Total</dt><dd class="tot">' + B.money2(r.total) + "</dd></dl></div>";
    };
    return rows.map(function (r) { return one(r); }).join("") + one(tot, true);
  }

  B.explainer("vat-account", function () {
    var A = calc();
    return { title: "La cuenta aproximada", lines: [["IVA de las ventas", B.cents(A.st.vat)], ["IVA de las compras", "− " + B.cents(A.bt.vat)]], total: [A.diff >= 0 ? "A pagar, aprox." : "A favor, aprox.", B.cents(Math.abs(A.diff))], note: "No cuenta «Otros impuestos y percepciones» (" + B.cents(A.bt.other) + ")." };
  });

  function monthPicker() {
    return '<div class="bz-month"><button class="chip" data-act="month">' + FB.icon("calendar", "icon-s") + '<span style="flex:1;text-align:left">' + B.cap(monthName(month)) + (month === "2026-12" ? " · hasta hoy" : "") + "</span>" + FB.icon("chevron-down", "icon-s") + "</button></div>" +
      '<div class="period-against"><button class="help-q" data-help="Las facturas y las notas de crédito con fecha en ese mes." data-help-title="El mes">?</button></div>';
  }
  function pickMonth() {
    var items = [];
    for (var y = 2026; y >= 2025; y--) for (var m = 12; m >= 1; m--) {
      (function (k) { items.push({ label: B.cap(monthName(k)) + (k === "2026-12" ? " · hasta hoy" : ""), end: k === month ? FB.icon("check", "icon-s") : "", onClick: function () { month = k; B.recalc(); } }); })(y + "-" + String(m).padStart(2, "0"));
    }
    FB.menu({ title: "El mes", items: items });
  }

  B.mount(function (body) {
    var A = calc(), name = monthName(month);
    if (B.data === "empty") { body.innerHTML = B.empty("file-text", "No hay facturas de " + name, "Ni ventas emitidas en ARCA ni facturas de proveedores con fecha en ese mes. Elegí otro mes arriba."); return; }
    var html = '<div class="kpis">' +
      B.kpi({ wide: true, label: 'La cuenta aproximada <button class="help-q" data-help="Esta cuenta no incluye «Otros impuestos y percepciones» (' + B.money2(A.bt.other) + ') ni las compras con factura B o C. La liquidación la hace el contador." data-help-title="La cuenta aproximada" aria-label="Qué no cuenta">?</button>', icon: "scale", value: "≈ " + B.money2(Math.abs(A.diff)), small: A.diff >= 0 ? "a pagar" : "a favor", explain: "vat-account", tone: A.diff >= 0 ? "urgent" : "success", sub: "IVA de las ventas menos el de las compras" }) +
      B.kpi({ label: "IVA de las ventas", icon: "receipt", value: B.money2(A.st.vat), sub: FB.thousands(A.st.docs) + " comprobantes" }) +
      B.kpi({ label: "IVA de las compras", icon: "truck", value: B.money2(A.bt.vat), sub: A.bt.docs + " comprobantes" }) + "</div>" +
      B.tcard({ id: "acc-sales", title: "Ventas de " + name, sub: "Emitidas en ARCA, en A y B · el IVA por tasa y cada comprobante, en la planilla", dlLabel: "Planilla", body: docs(A.sr, A.st, false) }) +
      '<div class="notice urgent">' + FB.icon("clock", "icon") + '<div class="grow">Quedan afuera <b>2 pendientes y 1 rechazada</b>, por ' + FB.money(Math.round(62500 * (month === "2026-11" ? 1 : A.f) / 100) * 100) + '.<div class="actions"><button class="btn sm" data-goto="today-sales">Verlas</button></div></div></div>' +
      B.tcard({ id: "acc-buys", title: "Compras de " + name, sub: "La misma planilla de Compras, con el CUIT de cada proveedor", dlLabel: "Planilla", body: docs(A.br, A.bt, true) }) +
      '<p class="bz-note">Lo recibido con remito y sin factura no cuenta. Las planillas llevan una fila por comprobante, con centavos.</p>';
    body.innerHTML = html;
  }, {
    what: "las facturas del mes", month: monthPicker, periodName: function () { return monthName(month); },
    wireBar: function (root) { var b = FB.$('[data-act="month"]', root); if (b) b.addEventListener("click", pickMonth); }
  });
})();
