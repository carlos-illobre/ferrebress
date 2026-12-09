/* Bloque F · suppliers-debt · Negocio → Proveedores (11 · pantalla 7).
   El archivo de carpetas colgantes: una carpeta por proveedor, con su nombre en la solapa, ordenadas por lo
   que vence primero. Lo vencido lleva un broche rojo; el saldo a favor, un vale verde abrochado. Arriba, la
   libreta con lo que se debe. La otra vista, «Facturas», es el pinche con todas las facturas que deben algo.
   Quien no tiene «Ver la deuda con proveedores» ve las carpetas, los teléfonos y los importes tapados con cinta. */
(function () {
  "use strict";
  var V3 = window.V3, F = window.F3, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = F.C;
  var SEE = V3.can("Ver la deuda con proveedores");
  var S = [
    { id: "norte", name: "Distribuidora Norte", who: "Rubén", tel: "11 4732-1180", inv: [{ n: "A 0003-00012345", amt: 120000, due: "1/12", late: true }] },
    { id: "moreno", name: "Eléctrica Moreno", who: "Silvia", tel: "11 4651-2093", inv: [{ n: "A 0002-00004471", amt: 65000, due: "5/12", late: true }] },
    { id: "bulonera", name: "Bulonera Centro", who: "Gustavo", tel: "11 4382-7710", inv: [{ n: "A 0001-00098012", amt: 400000, due: "12/12" }, { n: "A 0001-00098460", amt: 420000, due: "31/12" }] },
    { id: "ribera", name: "Pinturas Ribera", who: "Mariela", tel: "11 4209-3355", inv: [{ n: "A 0004-00021007", amt: 240000, due: "14/12" }, { n: "A 0004-00021388", amt: 620000, due: "2/1" }] },
    { id: "aceros", name: "Aceros Litoral", who: "Hernán", tel: "341 455-0921", inv: [{ n: "A 0001-00003390", amt: 255000, due: "16/12" }, { n: "A 0001-00003412", amt: 120000, due: "20/12" }] },
    { id: "herrajes", name: "Herrajes Oeste", who: "Pablo", tel: "11 4488-6012", inv: [{ n: "B 0002-00000871", amt: 70000, due: "19/1" }] },
    { id: "delta", name: "Importadora Delta", who: "Carla", tel: "11 5263-4400", inv: [], favor: 48000 },
    { id: "sanitarios", name: "Sanitarios del Parque", who: "Jorge", tel: "11 4762-9031", inv: [] }
  ];
  if (C === "empty") S.forEach(function (s) { s.inv = []; s.favor = 0; });
  var st = { view: C === "invoices" ? "inv" : "sup", late: C === "late", q: "" };
  var main;
  function owed(s) { return s.inv.reduce(function (a, i) { return a + i.amt; }, 0); }
  function lateAmt(s) { return s.inv.filter(function (i) { return i.late; }).reduce(function (a, i) { return a + i.amt; }, 0); }
  function amt(v, cls) { return SEE ? '<b class="' + (cls || "") + '">' + money(v) + "</b>" : F.hidden(); }

  V3.screen({ id: "suppliers-debt", title: "Cómo va el negocio",
    cases: [["late", "Tocado «Vencido»"], ["invoices", "La vista «Facturas»"], ["empty", "No se le debe nada a nadie"]],
    render: function (m) {
      main = m; m.classList.add("sd-screen", "f-office");
      var tot = S.reduce(function (a, s) { return a + owed(s); }, 0), late = S.reduce(function (a, s) { return a + lateAmt(s); }, 0), fav = S.reduce(function (a, s) { return a + (s.favor || 0); }, 0);
      var left = '<div class="sd-book"><div class="sd-total"><small>Les debés</small>' + amt(tot) + "</div>" +
        '<button class="sd-late' + (st.late ? " is-on" : "") + '" data-late data-key="V" aria-pressed="' + st.late + '"' + (late ? "" : " disabled") + '><span class="hole"></span><small>Vencido</small>' + amt(late) + "</button>" +
        '<div class="sd-fav"><small>A favor</small>' + amt(fav) + "</div></div>";
      var top = F.head(m, { left: left, onRefresh: draw,
        cajon: [{ title: "Para el contador", items: [{ label: "Planilla para el contador", icon: "download", letter: "P", onClick: sheetPeriod }] }, { title: "Los números", items: [F.refreshItem()] }] });
      var bar = h('<div class="sd-bar"><label class="field sd-search" data-key="B">' + icon("search") + '<input data-q placeholder="Buscar un proveedor" aria-label="Buscar un proveedor"></label>' +
        F.slider("Ver", [["sup", "Carpetas"], ["inv", "Facturas"]], st.view, "F") + "</div>");
      if (PH) m.appendChild(bar); else top.insertBefore(bar, top.lastElementChild);
      m.appendChild(h('<section class="sd-cabinet" data-list></section>'));
      var q = $("[data-q]", bar);
      q.addEventListener("input", function () { st.q = q.value.trim().toLowerCase(); draw(); });
      F.wireSlider(bar, function (v) { st.view = v; draw(); });
      var lb = $("[data-late]", m); lb.onclick = function () { st.late = !st.late; lb.classList.toggle("is-on", st.late); lb.setAttribute("aria-pressed", st.late); draw(); };
      draw();
    } });

  function sheetPeriod() {
    F.pick("Planilla para el contador", [["nov", "Noviembre"], ["dic", "Diciembre, hasta hoy"], ["oct", "Octubre"], ["range", "Elegir las fechas"]], "nov", function (v) {
      F.down("compras-" + (v === "range" ? "rango" : v) + "-2026.xlsx");
    });
  }
  function dueOf(s) { var u = s.inv[0]; return u ? u.due : null; }

  function draw() {
    var box = $("[data-list]", main);
    var L = S.filter(function (s) { return (!st.q || s.name.toLowerCase().indexOf(st.q) >= 0) && (!st.late || lateAmt(s) > 0); });
    var none = S.every(function (s) { return !s.inv.length; });
    box.className = "sd-cabinet" + (st.view === "inv" ? " inv" : "");
    if (none && st.view === "inv") { box.innerHTML = emptyHtml(); return; }
    if (st.view === "inv") return drawInvoices(box, L);
    if (!L.length) { box.innerHTML = '<div class="empty-hint"><span class="hand">Ninguna carpeta con «' + esc(st.q) + '»</span><span>Probá con otra parte del nombre.</span></div>'; return; }
    box.innerHTML = (none ? '<div class="sd-allclear hand">No le debés nada a nadie</div>' : "") + '<div class="sd-folders" data-rows></div>';
    var rows = $("[data-rows]", box);
    L.forEach(function (s, i) {
      var o = owed(s), lt = lateAmt(s), next = s.inv.filter(function (x) { return !x.late; })[0];
      var el = h('<button class="sd-folder' + (lt ? " late" : "") + (o ? "" : " clear") + '" style="--i:' + i + '" data-s="' + s.id + '">' +
        '<span class="sf-tab">' + esc(s.name) + "</span>" +
        '<span class="sf-body"><span class="sf-who">' + icon("phone") + esc(s.who) + " · " + esc(s.tel) + "</span>" +
        '<span class="sf-owe">' + (o ? amt(o) : '<span class="sf-none">No le debés nada</span>') + "</span>" +
        (lt ? '<span class="sf-clip">' + (SEE ? "Vencido " + money(lt) : "Vencido") + "</span>" : "") +
        (next ? '<span class="sf-cal"><small>vence</small><b>' + next.due + "</b></span>" : '<span class="sf-cal off"></span>') +
        (s.favor ? '<span class="sf-fav">' + (SEE ? "A favor " + money(s.favor) : "A favor") + "</span>" : "") +
        "</span>" + icon("chevR") + "</button>");
      el.onclick = function () { V3.go("supplier-account"); };
      rows.appendChild(el);
    });
    V3.markList(rows, ".sd-folder");
  }
  function drawInvoices(box, L) {
    var all = [];
    L.forEach(function (s) { s.inv.forEach(function (i) { if (!st.late || i.late) all.push({ s: s, i: i }); }); });
    function key(d) { var p = d.split("/"); return (+p[1] === 1 ? 13 : +p[1]) * 40 + +p[0]; }
    all.sort(function (a, b) { return key(a.i.due) - key(b.i.due); });
    if (!all.length) { box.innerHTML = '<div class="empty-hint"><span class="hand">Ninguna factura</span><span>Con ese nombre no hay facturas que deban algo.</span></div>'; return; }
    box.innerHTML = '<div class="sd-spike"><span class="sl-spike"></span><b class="hand">Facturas que deben algo</b><small class="muted">La que vence primero, arriba</small></div><div class="sd-invs" data-rows></div>';
    var rows = $("[data-rows]", box);
    all.forEach(function (x, n) {
      var el = h('<button class="sd-inv' + (x.i.late ? " late" : "") + '" style="--i:' + n + '"><span class="si-due"><small>' + (x.i.late ? "venció" : "vence") + "</small><b>" + x.i.due + "</b></span>" +
        '<span class="si-what"><b>' + esc(x.s.name) + "</b><small>Factura " + esc(x.i.n) + "</small></span>" + '<span class="si-slot">' + (x.i.late ? '<span class="si-stamp">VENCIDA</span>' : "") + "</span>" +
        '<span class="si-amt">' + amt(x.i.amt) + "</span>" + icon("chevR") + "</button>");
      el.onclick = function () { V3.go("supplier-account"); };
      rows.appendChild(el);
    });
    V3.markList(rows, ".sd-inv");
  }
  function emptyHtml() { return '<div class="empty-hint"><span class="hand">No le debés nada a nadie</span><span>Cuando se cargue una compra a pagar más adelante, aparece acá.</span></div>'; }
})();
