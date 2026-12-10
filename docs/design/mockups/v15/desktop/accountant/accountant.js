/* Negocio → Para el contador (14 · pantalla 12), con «Ver la ganancia» (R16). En vez del período se
   elige el mes. Las ventas, de las facturas y notas de crédito emitidas en ARCA, en A y B, con lo que
   queda afuera (pendientes y rechazadas); las compras, de las facturas de proveedores, con «Otros
   impuestos y percepciones» aparte; y la cuenta aproximada del IVA. Todo con centavos (00 · R8.2). */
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
  var M = function (v) { return v ? B.money2(v) : '<span class="t-muted">—</span>'; };

  function table(rows, tot, withOther) {
    var head = "<tr><th>Comprobante</th><th class=\"r\">Neto</th><th class=\"r\">IVA 21 %</th><th class=\"r\">IVA 10,5 %</th><th class=\"r\">IVA 27 %</th>" + (withOther ? '<th class="r">Otros impuestos y percepciones</th>' : "") + '<th class="r">Total</th></tr>';
    var tr = function (r, foot) {
      return (foot ? "<tr>" : "<tr data-row>") + "<td>" + (foot ? "Total" : "<b style=\"font-weight:700\">" + r.label + '</b><span class="t-detail">' + FB.thousands(r.docs) + " comprobantes" + (r.noVat ? ' <span class="pill sm outline">IVA incluido</span>' : "") + "</span>") + "</td>" +
        '<td class="r num">' + M(r.net) + '</td><td class="r num">' + M(r.v21) + '</td><td class="r num">' + M(r.v105) + '</td><td class="r num">' + M(r.v27) + "</td>" +
        (withOther ? '<td class="r num other-col">' + M(r.other) + "</td>" : "") + '<td class="r num"><b>' + B.money2(r.total) + "</b></td></tr>";
    };
    return '<table class="table acc-table"><thead>' + head + "</thead><tbody>" + rows.map(function (r) { return tr(r); }).join("") + "</tbody><tfoot>" + tr(tot, true) + "</tfoot></table>";
  }

  B.explainer("vat-account", function () {
    var A = calc();
    return { title: "La cuenta aproximada", lines: [["IVA de las ventas", B.cents(A.st.vat)], ["IVA de las compras", "− " + B.cents(A.bt.vat)]], total: [A.diff >= 0 ? "A pagar, aproximado" : "A favor, aproximado", B.cents(Math.abs(A.diff))], note: "«Otros impuestos y percepciones» (" + B.cents(A.bt.other) + ") no entra en esta cuenta." };
  });
  function calc() {
    var f = factor(month);
    var sr = SALES.map(function (r) { return rowCalc(r, f); }), br = BUYS.map(function (r) { return rowCalc(r, f); });
    var st = sumRows(sr), bt = sumRows(br);
    return { sr: sr, br: br, st: st, bt: bt, diff: c2(st.vat - bt.vat), f: f };
  }

  function monthPicker() {
    var opts = [];
    for (var y = 2026; y >= 2025; y--) for (var m = (y === 2026 ? 12 : 12); m >= 1; m--) { var k = y + "-" + String(m).padStart(2, "0"); opts.push('<option value="' + k + '"' + (k === month ? " selected" : "") + ">" + B.cap(monthName(k)) + (k === "2026-12" ? " · hasta hoy" : "") + "</option>"); }
    return '<div style="display:flex;align-items:center;gap:10px"><label class="t-label" for="acc-month" style="color:var(--ink)">Mes</label><select id="acc-month" class="select" data-key="E" style="width:250px">' + opts.join("") + "</select></div>" +
      '<span class="against"><button class="help-q" data-help="Las facturas y las notas de crédito con fecha en ese mes." data-help-title="El mes">?</button></span>';
  }

  B.mount(function (body) {
    var A = calc(), name = monthName(month);
    if (B.data === "empty") {
      body.innerHTML = B.empty("file-text", "No hay facturas de " + name, "Ni ventas emitidas en ARCA ni facturas de proveedores con fecha en ese mes. Elegí otro mes arriba.");
      return;
    }
    var html = '<div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
      B.kpi({ label: "IVA de las ventas", icon: "receipt", value: B.money2(A.st.vat), sub: "De " + FB.thousands(A.st.docs) + " comprobantes emitidos" }) +
      B.kpi({ label: "IVA de las compras", icon: "truck", value: B.money2(A.bt.vat), sub: "De " + FB.thousands(A.bt.docs) + " comprobantes · sin otros impuestos" }) +
      B.kpi({ label: 'La cuenta aproximada <button class="help-q" data-help="Esta cuenta no incluye «Otros impuestos y percepciones» (' + B.money2(A.bt.other) + ') ni las compras con factura B o C. La liquidación la hace el contador." data-help-title="La cuenta aproximada" aria-label="Qué no cuenta">?</button>', icon: "scale", value: "≈ " + B.money2(Math.abs(A.diff)), small: A.diff >= 0 ? "a pagar" : "a favor", explain: "vat-account", tone: A.diff >= 0 ? "urgent" : "success", sub: "IVA de las ventas menos el de las compras" }) + "</div>" +
      // 14 · R16.4: a la vista dice «aproximada»; lo que no cuenta y que la liquidación la hace el contador, en su «?»
      B.tcard({ id: "acc-sales", title: "Ventas de " + name, sub: "Las facturas y notas de crédito emitidas en ARCA, en A y B", body: table(A.sr, A.st, false), dlLabel: "Planilla de ventas", dlKey: "V" }) +
      '<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow">Quedan afuera <b>2 facturas pendientes y 1 rechazada, por ' + FB.money(Math.round(62500 * (month === "2026-11" ? 1 : A.f) / 100) * 100) + "</b>: no cuentan hasta que ARCA las emita.</span>" +
      '<button class="btn sm" data-goto="today-sales">Verlas</button></div>' +
      B.tcard({ id: "acc-buys", title: "Compras de " + name, sub: "Las facturas de proveedores y sus notas de crédito, por tipo. Es la misma planilla de Compras, con el CUIT de cada proveedor.", body: table(A.br, A.bt, true), dlLabel: "Planilla de compras", dlKey: "C" }) +
      '<p class="t-detail" style="margin:0">Lo recibido con remito y sin factura no cuenta: hay 3 remitos de ' + B.MONTHS[+month.slice(5) - 1] + " sin factura, en Depósito → Recibir. Las planillas traen una fila por comprobante: fecha, tipo, número, cliente o proveedor con su CUIT, neto, IVA por tasa y total.</p>";
    body.innerHTML = html;
  }, {
    what: "las facturas del mes", month: monthPicker, periodName: function () { return monthName(month); },
    wireBar: function (root) {
      var sel = FB.$("#acc-month", root);
      sel.addEventListener("change", function () { month = sel.value; B.recalc(); });
    }
  });
})();
