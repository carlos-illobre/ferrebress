/* Versión 2 · Negocio → Proveedores en la computadora (11 · pantalla 7). La deuda con los proveedores: arriba lo que se
   debe, lo vencido (que filtra) y el saldo a favor; abajo los proveedores, por vencimiento, o todas las facturas que
   deben. Sin «Ver la deuda con proveedores», solo los proveedores con sus datos de contacto.
   Letras fijas: Alt + B busca · Alt + F «Facturas» · Alt + P «Proveedores». ↑ ↓ recorren; Enter abre.
   La planilla para el contador, en el «…» de la pantalla. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, money = FB2.money;
  var C = S["case"] || "", seeDebt = FB2.can("Ver la deuda con proveedores");
  var view = C === "invoices" ? "inv" : "sup", lateOnly = C === "late", q = "", F;
  var debt = C === "empty" ? DEP.DEBT.map(function (d) { return { sid: d.sid, debt: 0, late: 0, next: null, credit: d.credit }; }) : DEP.DEBT;
  var invs = C === "empty" ? [] : DEP.INVOICES;
  var tot = debt.reduce(function (a, d) { return a + d.debt; }, 0), late = debt.reduce(function (a, d) { return a + d.late; }, 0), credit = debt.reduce(function (a, d) { return a + d.credit; }, 0);

  FB2.screen({
    id: "suppliers-debt", part: "business", tab: "suppliers-debt", icon: "building-retail", title: "Proveedores",
    sub: seeDebt ? "Lo que se les debe, por vencimiento. Tocá uno para ver sus facturas y anotar un pago." : "Los proveedores y cómo contactarlos.",
    cases: [["late", "Solo lo vencido"], ["invoices", "Vista «Facturas»"], ["empty", "No se debe nada"]],
    dots: function () { return seeDebt ? [{ label: "Bajar la planilla para el contador…", icon: "table", key: "P", act: sheet }] : []; },
    onKey: onKey,
    render: function (fr) { F = fr; draw(); }
  });
  function draw() {
    F.page.classList.add("noscroll");
    if (!seeDebt) { contacts(); return; }
    F.page.innerHTML = '<div class="kpis" style="--n:3"><div class="card kpi"><span class="kpi-l">' + icon("money") + "Se debe</span><b>" + money(tot) + '</b><span class="hint">A ' + debt.filter(function (d) { return d.debt; }).length + " proveedores</span></div>" +
      '<button class="card kpi bad" aria-pressed="' + lateOnly + '" data-a="late">' + '<span class="kpi-l">' + icon("clock") + "Vencido</span><b>" + money(late) + '</b><span class="hint">' + (lateOnly ? "Mostrando solo lo vencido · tocá para ver todo" : "Tocá para ver solo lo vencido") + "</span></button>" +
      '<div class="card kpi ok"><span class="kpi-l">' + icon("savings") + "Saldo a favor</span><b>" + money(credit) + '</b><span class="hint">' + (credit ? "Con Herrajes Oeste" : "Ninguno") + "</span></div></div>" +
      '<section class="card" style="flex:1;min-height:0;display:flex;flex-direction:column;margin-top:12px"><div class="card-h"><div class="seg" role="tablist"><button role="tab" data-key="P" aria-selected="' + (view === "sup") + '" data-v="sup">' + icon("building-retail") + 'Proveedores</button><button role="tab" data-key="F" aria-selected="' + (view === "inv") + '" data-v="inv">' + icon("receipt") + 'Facturas<span class="count quiet">' + invs.length + "</span></button></div>" +
      '<span style="flex:1"></span><div class="input" style="width:300px" data-key="B">' + icon("search") + '<input id="q" placeholder="' + (view === "sup" ? "Buscá un proveedor" : "Proveedor o número de factura") + '" value="' + esc(q) + '" autocomplete="off"></div></div><div class="sd-list scroll-thin" style="overflow:auto;flex:1"></div></section>';
    FB2.iconize(F.page); list();
    FB2.$("[data-a=late]", F.page).onclick = function () { lateOnly = !lateOnly; draw(); };
    FB2.$$("[data-v]", F.page).forEach(function (b) { b.onclick = function () { view = b.dataset.v; draw(); }; });
    var qi = FB2.$("#q"); qi.oninput = function () { q = qi.value; list(); };
  }
  function list() {
    var box = FB2.$(".sd-list", F.page), html;
    if (!tot && C === "empty") { box.innerHTML = '<div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>No se le debe nada a nadie</h3><p>Cuando se reciba una factura, su deuda aparece acá con su vencimiento.</p></div>"; FB2.iconize(box); return; }
    if (view === "sup") {
      var rows = debt.filter(function (d) { return (!lateOnly || d.late) && (!q || D.norm(DEP.sup(d.sid).name).indexOf(D.norm(q)) >= 0); });
      var cols = "minmax(0,1fr) 130px 160px 140px 120px 24px";
      html = '<div class="grid-h" style="grid-template-columns:' + cols + '"><span>Proveedor</span><span class="r">Se le debe</span><span>Vencido</span><span>Próximo vencimiento</span><span class="r">Saldo a favor</span><span></span></div>' +
        rows.map(function (d) { var s = DEP.sup(d.sid), c = (window.CAT.SUPPLIERS.filter(function (x) { return x.id === d.sid; })[0] || {});
          return '<div class="row dp-row" data-row data-s="' + d.sid + '" style="grid-template-columns:' + cols + '"><span class="dp-d"><b>' + esc(s.name) + '</b><span class="hint">' + esc(c.phone || "") + (c.seller ? " · " + esc(c.seller) : "") + " · " + (c.terms ? c.terms + " días" : "contado") + '</span></span><b class="r num">' + (d.debt ? money(d.debt) : "—") + "</b>" +
            "<span>" + (d.late ? '<span class="tag bad">' + icon("clock") + money(d.late) + "</span>" : "") + "</span><span" + (d.nextLate ? ' style="color:var(--bad-fg);font-weight:600"' : "") + ">" + (d.next ? d.next + (d.nextLate ? " · vencida" : "") : "—") + '</span><span class="r num">' + (d.credit ? '<span class="tag ok">' + money(d.credit) + "</span>" : "—") + "</span>" + icon("chevron-right", "ic-16") + "</div>"; }).join("");
      if (!rows.length) html = '<div class="empty"><div class="art">' + icon("search") + "</div><h3>Ningún proveedor" + (q ? " con «" + esc(q) + "»" : " con deuda vencida") + "</h3></div>";
    } else {
      var is = invs.filter(function (i) { return (!lateOnly || i.late) && (!q || D.norm(DEP.sup(i.sid).name + " " + i.doc).indexOf(D.norm(q)) >= 0); });
      var c2 = "minmax(0,1fr) 190px 70px 120px 120px 120px 130px 24px";
      html = '<div class="grid-h" style="grid-template-columns:' + c2 + '"><span>Proveedor</span><span>Factura</span><span>Fecha</span><span class="r">Total</span><span class="r">Pagado</span><span class="r">Falta</span><span>Vence</span><span></span></div>' +
        is.map(function (i) { return '<div class="row dp-row" data-row data-c="' + i.pur + '" style="grid-template-columns:' + c2 + '"><b>' + esc(DEP.sup(i.sid).name) + "</b><span>" + esc(i.doc) + '</span><span class="hint">' + i.date + '</span><span class="r num">' + money(i.total) + '</span><span class="r num">' + (i.paid ? money(i.paid) : "—") + '</span><b class="r num">' + money(i.total - i.paid) + "</b><span>" + (i.late ? '<span class="tag bad">' + icon("clock") + "Vencida · " + i.due + "</span>" : i.due) + "</span>" + icon("chevron-right", "ic-16") + "</div>"; }).join("");
      if (!is.length) html = '<div class="empty"><div class="art">' + icon("search") + "</div><h3>Ninguna factura</h3></div>";
    }
    box.innerHTML = html; FB2.iconize(box);
    FB2.$$("[data-s]", box).forEach(function (r) { r.onclick = function () { FB2.go("supplier-account", { s: r.dataset.s }); }; });
    FB2.$$("[data-c]", box).forEach(function (r) { r.onclick = function () { FB2.go("purchase", { c: r.dataset.c }); }; });
  }
  /* Sin «Ver la deuda con proveedores» (R1.3): solo los datos de contacto */
  function contacts() {
    var cols = "minmax(0,1fr) 170px 160px 190px 120px";
    F.page.innerHTML = '<section class="card" style="flex:1;min-height:0;display:flex;flex-direction:column"><div class="card-h">' + icon("building-retail") + '<h3>Proveedores</h3><span style="flex:1"></span><div class="input" style="width:300px" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá un proveedor"></div></div>' +
      '<div class="grid-h" style="grid-template-columns:' + cols + '"><span>Proveedor</span><span>Vendedor</span><span>Teléfono</span><span>Correo</span><span class="r">Se le debe</span></div><div class="scroll-thin" style="overflow:auto">' +
      window.CAT.SUPPLIERS.filter(function (s) { return !s.own; }).map(function (s) { return '<div class="row dp-row" data-row style="grid-template-columns:' + cols + '"><span class="dp-d"><b>' + esc(s.name) + '</b><span class="hint">' + esc(s.note || "") + "</span></span><span>" + esc(s.seller || "—") + "</span><span>" + esc(s.phone || "—") + (s.whatsapp ? ' <span class="tag ok">WhatsApp</span>' : "") + '</span><span class="hint">' + esc(s.email || "—") + '</span><span class="r masked" title="Lo ve quien tiene «Ver la deuda con proveedores»">' + icon("lock-closed", "ic-16") + "$ ••••</span></div>"; }).join("") + "</div></section>";
    FB2.iconize(F.page);
  }
  /* La planilla para el contador (R6.7) */
  function sheet() {
    var L = FB2.sheet({ title: "Planilla para el contador", body: '<div style="display:grid;gap:14px"><p class="hint">Una fila por factura o nota de crédito: proveedor y CUIT, tipo, número, fecha, neto, IVA por tasa, «Otros impuestos y percepciones» en su columna y el total. Es la misma de «Para el contador».</p>' +
      '<div class="field"><span class="label">Período</span><div class="seg" role="radiogroup"><button role="radio" aria-checked="false">Este mes</button><button role="radio" aria-checked="true">Noviembre</button><button role="radio" aria-checked="false">Otro…</button></div></div>' +
      '<div class="msgbar info">' + icon("info") + '<span class="grow">Noviembre: 14 facturas y 1 nota de crédito, de 6 proveedores.</span></div></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">' + icon("arrow-download") + "Bajar la planilla</button>" });
    FB2.$$("[role=radio]", L.el).forEach(function (b) { b.onclick = function () { FB2.$$("[role=radio]", L.el).forEach(function (x) { x.setAttribute("aria-checked", x === b); }); }; });
    L.el.querySelector("[data-a=ok]").onclick = function (e) { FB2.busy(e.currentTarget, { ms: 900 }).then(function () { L.close(true); FB2.toast("Planilla de noviembre bajada.", { kind: "ok" }); }); };
  }
  function onKey(e) {
    var ae = document.activeElement;
    if (ae && ae.id === "q" && !/ArrowDown|ArrowUp|Enter/.test(e.key)) return false;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { var rs = FB2.$$(".sd-list .dp-row, .card .dp-row", F.page), m = FB2.marked(), i = rs.indexOf(m), d = e.key === "ArrowDown" ? 1 : -1; if (!rs.length) return false; var n = rs[i < 0 ? 0 : Math.max(0, Math.min(rs.length - 1, i + d))]; FB2.setMark(n); n.scrollIntoView({ block: "nearest" }); return true; }
    if (e.key === "Enter") { var mk = FB2.marked(); if (mk && mk.classList.contains("dp-row")) { mk.click(); return true; } }
    return false;
  }
})();
