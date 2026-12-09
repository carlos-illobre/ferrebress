/* Versión 2 · Negocio → Para el contador (14 · pantalla 12), lo que comparten la computadora y el celular.
     FB2.acc.MONTHS          los meses que se eligen; se abre en el anterior, que es el que se manda (R16.1)
     FB2.acc.data(month)     ventas (facturas A, B y notas de crédito, R16.2) y compras por tipo con «Otros
                             impuestos y percepciones» (R16.3), con el neto y el IVA por tasa; la cuenta
                             aproximada (R16.4); y las facturas pendientes y rechazadas que quedan afuera
     FB2.acc.download(kind)  las dos planillas (R16.5) */
(function () {
  "use strict";
  var S = FB2.S;
  /* Los últimos 12 meses, el actual marcado «en curso» (14 · R16.1) */
  var MONTHS = [["2026-12", "Diciembre 2026", "en curso"], ["2026-11", "Noviembre 2026"], ["2026-10", "Octubre 2026"], ["2026-09", "Septiembre 2026"], ["2026-08", "Agosto 2026"],
    ["2026-07", "Julio 2026"], ["2026-06", "Junio 2026"], ["2026-05", "Mayo 2026"], ["2026-04", "Abril 2026"], ["2026-03", "Marzo 2026"], ["2026-02", "Febrero 2026"], ["2026-01", "Enero 2026"]];
  var F = { "2026-12": 0.27, "2026-11": 1, "2026-10": 0.93, "2026-09": 0.88, "2026-08": 0.91 };
  /* [nombre, cantidad, neto 21, neto 10,5, neto 27, otros] (las notas de crédito, en negativo) */
  var SALES = [["Facturas A", 64, 1125000, 80000, 0], ["Facturas B", 1180, 14050000, 620000, 0], ["Notas de crédito A", 2, -42000, 0, 0], ["Notas de crédito B", 9, -115000, 0, 0]];
  var BUYS = [["Facturas A", 38, 9800000, 420000, 180000, 312400], ["Facturas B", 6, 0, 0, 0, 0, 186000], ["Facturas C", 4, 0, 0, 0, 0, 74500], ["Notas de crédito A", 2, -150000, 0, 0, -4500]];
  function r100(n) { return Math.round(n / 100) * 100; }
  function row(x, f, buy) {
    var n21 = r100(x[2] * f), n10 = r100(x[3] * f), n27 = r100(x[4] * f), plain = buy && x[6] ? r100(x[6] * f) : 0;
    var o = { name: x[0], n: Math.max(1, Math.round(x[1] * f)), net: n21 + n10 + n27 + plain, v21: Math.round(n21 * 0.21), v10: Math.round(n10 * 0.105), v27: Math.round(n27 * 0.27), other: buy ? r100((x[5] || 0) * f) : 0, noVat: !!plain };
    o.vat = o.v21 + o.v10 + o.v27; o.total = o.net + o.vat + o.other; return o;
  }
  function tot(rows) { var t = { name: "Total", n: 0, net: 0, v21: 0, v10: 0, v27: 0, vat: 0, other: 0, total: 0 }; rows.forEach(function (r) { ["n", "net", "v21", "v10", "v27", "vat", "other", "total"].forEach(function (k) { t[k] += r[k]; }); }); return t; }
  function data(m) {
    var f = F[m] || 1;
    if (S["case"] === "empty") return { empty: true, sales: [], buys: [], st: tot([]), bt: tot([]), diff: 0, pending: { n: 0, amt: 0 }, rejected: { n: 0, amt: 0 } };
    var sales = SALES.map(function (x) { return row(x, f); }), buys = BUYS.map(function (x) { return row(x, f, true); });
    var st = tot(sales), bt = tot(buys);
    return { sales: sales, buys: buys, st: st, bt: bt, diff: st.vat - bt.vat, pending: { n: m === "2026-12" ? 2 : 1, amt: m === "2026-12" ? 38400 : 21600 }, rejected: { n: 1, amt: 12100 }, partial: m === "2026-12" };
  }
  function name(m) { return MONTHS.filter(function (x) { return x[0] === m; })[0][1]; }
  function download(kind, m) { FB2.toast("Se bajó «" + (kind === "sales" ? "Ventas" : "Compras") + " " + name(m).toLowerCase() + ".xlsx»: una fila por comprobante, con " + (kind === "sales" ? "el cliente y su CUIT" : "el proveedor y su CUIT, y «Otros impuestos y percepciones»") + ".", { kind: "ok", icon: "arrow-download" }); }
  FB2.acc = { MONTHS: MONTHS, data: data, name: name, download: download, start: "2026-11" };
})();
