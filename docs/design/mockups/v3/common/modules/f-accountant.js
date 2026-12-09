/* Bloque F · accountant · Negocio → Para el contador (14 · pantalla 12).
   El archivero del contador: una caja con doce sobres de papel madera, uno por mes, con la solapa arriba.
   Se saca un sobre y adentro hay dos hojas (lo que se vendió y lo que se compró) y la tira de la sumadora
   con la cuenta aproximada, sellada «A PAGAR» o «A FAVOR». Lo que se le lleva al contador se baja con el
   botón grande, que tiene dibujado el sobre. */
(function () {
  "use strict";
  var V3 = window.V3, F = window.F3, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = F.C, INK = F.INK;
  var MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  var LONG = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  /* Los últimos 12: de enero a diciembre de 2026; diciembre, en curso */
  var K = [0.78, 0.74, 0.86, 0.9, 0.83, 0.79, 0.85, 0.92, 0.88, 0.97, 1, 0.31];
  var sel = 10;
  var main;

  var BASE = {
    sales: [{ k: "Facturas A", n21: 3900000, n105: 220000 }, { k: "Facturas B", n21: 13100000, n105: 350000 }, { k: "Notas de crédito B", n21: -120000, n105: 0, nc: true }],
    buys: [{ k: "Facturas A", n21: 7500000, n105: 300000, other: 156000 }, { k: "Facturas B y C", inc: 410000 }, { k: "Notas de crédito A", n21: -200000, n105: 0, other: 0, nc: true }]
  };
  function r1000(v) { return Math.round(v / 1000) * 1000; }
  function month(i) {
    var k = K[i], empty = C === "empty" && i === 10;
    function row(b) {
      if (empty) return null;
      if (b.inc != null) { var t = r1000(b.inc * k); return { k: b.k, net: t, i21: 0, i105: 0, other: 0, total: t, inc: true }; }
      var a = r1000(b.n21 * k), c = r1000(b.n105 * k), o = r1000((b.other || 0) * k);
      return { k: b.k, net: a + c, i21: a * 0.21, i105: c * 0.105, other: o, total: a + c + a * 0.21 + c * 0.105 + o, nc: b.nc };
    }
    var s = BASE.sales.map(row).filter(Boolean), b = BASE.buys.map(row).filter(Boolean);
    function sum(L) { var t = { k: "Total", net: 0, i21: 0, i105: 0, other: 0, total: 0, tot: true }; L.forEach(function (r) { ["net", "i21", "i105", "other", "total"].forEach(function (x) { t[x] += r[x]; }); }); return t; }
    var ivaS = s.reduce(function (a, r) { return a + r.i21 + r.i105; }, 0), ivaB = b.reduce(function (a, r) { return a + (r.inc ? 0 : r.i21 + r.i105); }, 0);
    return { i: i, sales: s, buys: b, ts: sum(s), tb: sum(b), ivaS: ivaS, ivaB: ivaB, bal: ivaS - ivaB, out: empty ? 0 : i === 11 ? 2 : i === 10 ? 3 : 0, rej: i === 10 && !empty ? 1 : 0, empty: empty, now: i === 11 };
  }
  function m$(v) { if (!Math.round(v)) return "—"; return (v < 0 ? "− " : "") + money(Math.abs(Math.round(v))); }

  V3.screen({ id: "accountant", title: "Cómo va el negocio", perm: "Ver la ganancia", needsNet: true,
    cases: [["empty", "Un mes sin facturas"], ["current", "Abierto en el mes en curso"]],
    render: function (m) {
      main = m; m.classList.add("ac-screen", "f-office");
      if (C === "current") sel = 11;
      var dl = h('<button class="btn main lg" data-down data-key="B">' + F.svg("0 0 44 34", '<rect x="2" y="6" width="40" height="26" rx="2" fill="#d6b27a" stroke="#7a5a2c" stroke-width="1.5"/><path d="M2 8l20 13 20-13" fill="none" stroke="#7a5a2c" stroke-width="1.5"/><path d="M22 0v14m-5-5 5 5 5-5" stroke="#fff" stroke-width="2.5" fill="none"/>', "nb-art") + "Bajar las planillas</button>");
      F.head(m, { left: '<div class="file-box" data-box></div>', main: dl,
        cajon: [{ title: "Las planillas", items: [{ label: "La de ventas", icon: "download", letter: "V", onClick: function () { F.down("ventas-" + LONG[sel] + "-2026.xlsx"); } }, { label: "La de compras (con CUIT)", icon: "download", letter: "C", onClick: function () { F.down("compras-" + LONG[sel] + "-2026.xlsx"); } }] },
          { title: "Los números", items: [F.refreshItem()] }], onRefresh: draw });
      dl.onclick = function () { downAll(); };
      m.appendChild(h('<div class="ac-body" data-body></div>'));
      drawBox(); draw();
    } });

  function downAll() {
    var d = month(sel);
    if (d.empty) { V3.note("En " + LONG[sel] + " no hay facturas: no hay planillas para bajar."); return; }
    var env = $(".fb-env.is-on", main);
    if (env) { env.classList.remove("send"); void env.offsetWidth; env.classList.add("send"); }
    V3.note("Se bajaron «ventas-" + LONG[sel] + "-2026.xlsx» y «compras-" + LONG[sel] + "-2026.xlsx».");
  }

  /* La caja con los doce sobres: elegir el mes es sacar un sobre */
  function drawBox() {
    var box = $("[data-box]", main);
    var order = []; for (var i = 11; i >= 0; i--) order.push(i);
    box.innerHTML = '<span class="fb-label">Mes</span><div class="fb-envs" role="radiogroup" aria-label="El mes">' + order.map(function (i) {
      return '<button class="fb-env' + (i === sel ? " is-on" : "") + (i === 11 ? " now" : "") + '" role="radio" aria-checked="' + (i === sel) + '" data-m="' + i + '" style="--z:' + (12 - i) + '"><span class="fe-tab">' + MONTHS[i] + "</span>" + (i === 11 ? '<span class="fe-now">en curso</span>' : "") + "</button>"; }).join("") +
      '</div><button class="sr" data-key="M" data-mprev>Mes anterior</button>';
    $$("[data-m]", box).forEach(function (b) { b.onclick = function () { pick(+b.getAttribute("data-m")); }; });
    $("[data-mprev]", box).onclick = function () { pick(sel === 0 ? 11 : sel - 1); };
    box.addEventListener("keydown", function (e) {
      if (!e.target.matches || !e.target.matches("[data-m]")) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); var n = e.key === "ArrowRight" ? Math.max(0, sel - 1) : Math.min(11, sel + 1); pick(n); var nb = $('[data-m="' + n + '"]', box); if (nb) nb.focus(); }
    });
    var on = $(".fb-env.is-on", box); if (on && PH) on.scrollIntoView({ block: "nearest", inline: "center" });
  }
  function pick(i) { sel = i; drawBox(); draw(); }

  function draw() {
    var d = month(sel), B = $("[data-body]", main), ttl = LONG[sel] + " de 2026";
    if (d.empty) {
      B.innerHTML = '<div class="ac-empty"><div class="ac-envopen">' + F.svg("0 0 160 120", '<path d="M10 40h140v74H10z" fill="#d6b27a" stroke="#7a5a2c" stroke-width="2"/><path d="M10 40l70-34 70 34" fill="#e4c590" stroke="#7a5a2c" stroke-width="2"/><path d="M10 40l70 44 70-44" fill="none" stroke="#7a5a2c" stroke-width="2"/>') + '</div><span class="hand">El sobre de ' + esc(ttl) + ' está vacío</span><span>En este mes no se hizo ninguna factura ni se cargó ninguna compra.</span></div>';
      return;
    }
    var sales = sheet("Lo que se vendió", ttl, d.sales, d.ts, false, d), buys = sheet("Lo que se compró", ttl, d.buys, d.tb, true, d);
    B.innerHTML = '<div class="ac-papers">' + sales + buys + "</div>" + tape(d);
    B.classList.remove("anim-pull"); void B.offsetWidth; B.classList.add("anim-pull");
    $$("[data-dl]", B).forEach(function (b) { b.onclick = function () { F.down((b.getAttribute("data-dl") === "s" ? "ventas-" : "compras-") + LONG[sel] + "-2026.xlsx"); }; });
    var o = $("[data-out]", B); if (o) o.onclick = function () { V3.go("today-sales"); };
    var w = $("[data-why]", B); if (w) w.onclick = why;
  }

  function sheet(title, ttl, rows, tot, buys, d) {
    var cols = buys ? ["Neto", "IVA 21 %", "IVA 10,5 %", "Otros impuestos y percepciones", "Total"] : ["Neto", "IVA 21 %", "IVA 10,5 %", "Total"];
    function cells(r) { var v = [r.net, r.i21, r.i105]; if (buys) v.push(r.other); v.push(r.total); return v; }
    var body;
    if (PH) {
      body = rows.concat([tot]).map(function (r) {
        return '<div class="ac-block' + (r.tot ? " tot" : "") + (r.nc ? " nc" : "") + '"><b class="ab-k">' + esc(r.k) + (r.inc ? ' <span class="mark">IVA incluido</span>' : "") + "</b>" +
          '<span class="ab-row"><span>Neto</span><b>' + m$(r.net) + "</b></span>" + (r.inc ? "" : '<span class="ab-row"><span>IVA</span><b>' + m$(r.i21 + r.i105) + "</b></span>") + (buys && r.other ? '<span class="ab-row"><span>Otros imp. y percepciones</span><b>' + m$(r.other) + "</b></span>" : "") +
          '<span class="ab-row big"><span>Total</span><b>' + m$(r.total) + "</b></span></div>"; }).join("");
    } else {
      body = '<table class="ac-t' + (buys ? " buys" : "") + '"><thead><tr><th></th>' + cols.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
        rows.map(function (r) { return '<tr class="' + (r.nc ? "nc" : "") + '"><th>' + esc(r.k) + (r.inc ? '<span class="mark">IVA incluido</span>' : "") + "</th>" + cells(r).map(function (v, j) { return "<td>" + (r.inc && j > 0 && j < cols.length - 1 ? "—" : m$(v)) + "</td>"; }).join("") + "</tr>"; }).join("") +
        '</tbody><tfoot><tr><th>Total</th>' + cells(tot).map(function (v) { return "<td>" + m$(v) + "</td>"; }).join("") + "</tr></tfoot></table>";
    }
    var extra = !buys && d.out ? '<button class="ac-out" data-out><span class="clip"></span>' + icon("warning") + "<span><b>" + d.out + (d.out === 1 ? " factura queda afuera" : " facturas quedan afuera") + "</b><small>" + (d.rej ? (d.out - d.rej) + " pendientes y " + d.rej + " rechazada: no están en estos números" : "Pendientes: no están en estos números") + "</small></span>" + icon("chevR") + "</button>" : "";
    return '<section class="ac-paper' + (buys ? " kraft" : "") + '"><header><b class="hand">' + title + '</b><small>' + esc(ttl) + (d.now ? " · en curso" : "") + '</small><button class="dog-dl" data-dl="' + (buys ? "b" : "s") + '" title="Bajar planilla">' + icon("download") + '<span>Planilla</span></button></header>' + body + extra + "</section>";
  }

  function tape(d) {
    var pay = d.bal >= 0;
    return '<aside class="ac-tape"><div class="adding-tape">' +
      '<div class="at-row"><span>IVA de las ventas</span><b>' + m$(d.ivaS) + "</b></div>" +
      '<div class="at-row"><span>IVA de las compras</span><b>− ' + money(Math.round(d.ivaB)) + "</b></div>" +
      '<div class="at-total"><span>' + (pay ? "A pagar" : "A favor") + "</span><b>" + money(Math.abs(Math.round(d.bal))) + "</b></div></div>" +
      '<span class="ac-stamp ' + (pay ? "pay" : "fav") + '">' + (pay ? "A PAGAR" : "A FAVOR") + "</span>" +
      '<button class="postit ac-postit" data-why><b>Es aproximada</b><span>No cuenta otros impuestos y percepciones ni las compras con factura B o C.</span></button></aside>';
  }
  function why() {
    var d = month(sel);
    F.explain("La cuenta aproximada", [["IVA de las ventas (A, B y notas de crédito)", m$(d.ivaS)], ["IVA de las compras con factura A", "− " + money(Math.round(d.ivaB))], { 0: d.bal >= 0 ? "A pagar" : "A favor", 1: money(Math.abs(Math.round(d.bal))), total: true }],
      "Es para tener una idea. La cuenta de verdad la hace el contador: no entran los otros impuestos y percepciones (" + money(d.tb.other) + ") ni las compras con factura B o C, que traen el IVA adentro.");
  }
})();
