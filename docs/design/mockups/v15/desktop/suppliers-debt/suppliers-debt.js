/* Negocio → Proveedores (11 · pantalla 7, sección 8). Arriba lo que se debe, lo vencido y el saldo a favor;
   abajo los proveedores, por el vencimiento más cercano, o la vista «Facturas», de todos.
   Estados: ?debt=list|empty. Sin «Ver la deuda con proveedores» (panel de permisos): solo contactos (R1.3). */
(function () {
  "use strict";
  var D = window.DEPOT;
  var scenario = D.q.get("debt") || "list";
  /* Lo que debe cada factura, con su vencimiento en días desde hoy (negativo: vencida) */
  var DUE_IN = { "0465": 20, "0464": 48, "0462": -20, "0461": 9, "0459": -5, "0467": 27 };
  var FAVOR = { pin: 18000 };
  var INVOICES = D.purchases.filter(function (p) { return p.doc === "factura" && !p.voided && p.total - p.paid > 0; }).map(function (p) { return { pu: p, owed: scenario === "empty" ? 0 : p.total - p.paid, dueIn: DUE_IN[p.id] }; }).filter(function (x) { return x.owed > 0; });
  INVOICES.sort(function (a, b) { return a.dueIn - b.dueIn; });
  function bySup(id) { return INVOICES.filter(function (x) { return x.pu.sup === id; }); }
  var ROWS = D.suppliers.map(function (s) {
    var inv = bySup(s.id);
    return { s: s, owed: inv.reduce(function (a, x) { return a + x.owed; }, 0), overdue: inv.filter(function (x) { return x.dueIn < 0; }).reduce(function (a, x) { return a + x.owed; }, 0), next: inv[0] || null, favor: scenario === "empty" ? 0 : FAVOR[s.id] || 0, noInvoice: D.purchases.filter(function (p) { return p.sup === s.id && p.noInvoice; }).length };
  });
  ROWS.sort(function (a, b) { return (a.next ? a.next.dueIn : 999) - (b.next ? b.next.dueIn : 999); });
  var S = { view: D.q.get("view") === "invoices" ? "invoices" : "suppliers", text: "", overdue: false };

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn sm btn-plain" data-act="sheet" data-key="L"><i class="icon-s" data-icon="download"></i>Planilla para el contador</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="dp-list"><div class="sd-hero" data-stats></div>' +
    '<div class="dp-bar"><div class="segmented" data-views><button data-view="suppliers" data-key="1">Proveedores</button><button data-view="invoices" data-key="F">Facturas</button></div>' +
    '<label class="search" for="sd-q"><i class="icon" data-icon="search"></i><input id="sd-q" data-key="B" placeholder="Buscá un proveedor" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label><span class="spacer"></span><span class="t-detail" data-count></span></div>' +
    '<div class="table-wrap"><table class="table"><thead data-head></thead><tbody data-body></tbody></table></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$, listCtx;
  function debtOk() { return D.can("supplierDebt"); }
  function dueText(n) { return n < 0 ? "vencida hace " + -n + (n === -1 ? " día" : " días") : n === 0 ? "vence hoy" : "en " + n + " días"; }
  function dueDate(x) { return x.pu.due; }
  function render() {
    var total = INVOICES.reduce(function (a, x) { return a + x.owed; }, 0), over = INVOICES.filter(function (x) { return x.dueIn < 0; }).reduce(function (a, x) { return a + x.owed; }, 0), favor = ROWS.reduce(function (a, r) { return a + r.favor; }, 0);
    var st = $("[data-stats]");
    if (!debtOk()) { st.innerHTML = ""; st.hidden = true; $("[data-views]").hidden = true; }
    // 1.5: lo que se debe, grande; lo vencido, un filtro con su importe; el saldo a favor, chico
    else st.innerHTML = '<div><div class="t-label">Se debe</div><div class="dp-hero-n num">' + FB.money(total, { decimals: 2 }) + "</div></div>" +
      '<button class="chip sd-over' + (S.overdue ? " is-selected" : "") + '" data-over data-key="2">' + (S.overdue ? FB.icon("check", "icon-s") : FB.icon("clock", "icon-s")) + "Vencido " + '<span class="num">' + FB.money(over, { decimals: 2 }) + "</span></button>" +
      '<span class="quiet sd-favor">' + FB.icon("piggy-bank", "icon-s") + " A favor <b class=\"num\">" + FB.money(favor, { decimals: 2 }) + "</b></span>";
    var ob = $("[data-over]", st); if (ob) ob.addEventListener("click", function () { S.overdue = !S.overdue; render(); });
    $$("[data-view]").forEach(function (b) { b.classList.toggle("is-selected", b.dataset.view === S.view); });
    $("#sd-q").placeholder = S.view === "invoices" ? "Buscá por proveedor o número" : "Buscá un proveedor";
    var head = $("[data-head]"), body = $("[data-body]"), t = D.norm(S.text);
    if (!debtOk()) {
      // 1.5 · 11 R1.3: sin «Ver la deuda con proveedores», los importes tapados y a la vista «Vencido», «A favor» y las fechas
      head.innerHTML = '<tr><th>Proveedor</th><th class="r">Se le debe</th><th class="r">Vencido</th><th>Próximo vencimiento</th><th class="r">Saldo a favor</th></tr>';
      var rs = ROWS.filter(function (r) { return !t || D.norm(r.s.name).indexOf(t) >= 0; });
      var hid = '<span class="sd-hidden" aria-label="Tapado">$ ••••••</span>';
      body.innerHTML = rs.map(function (r) {
        return '<tr data-row data-sup="' + r.s.id + '"><td><span class="t-row">' + r.s.name + '</span><small class="quieter" style="display:block">' + r.s.phone + (r.s.contact ? " · " + r.s.contact : "") + " · " + D.termLabel(r.s.term) + "</small></td>" +
          '<td class="r">' + (r.owed ? hid : '<span class="t-muted">—</span>') + '</td><td class="r">' + (r.overdue ? '<span class="pill error">' + FB.icon("clock", "icon-s") + "Vencido</span>" : '<span class="t-muted">—</span>') + "</td>" +
          "<td>" + (r.next ? '<span class="num">' + dueDate(r.next) + '</span> <span class="quieter"' + (r.next.dueIn < 0 ? ' style="color:var(--error-text)"' : "") + ">" + dueText(r.next.dueIn) + "</span>" : '<span class="t-muted">Al día</span>') + "</td>" +
          '<td class="r">' + (r.favor ? '<span class="pill success">A favor</span>' : '<span class="t-muted">—</span>') + "</td></tr>";
      }).join("") +
        '<tr><td colspan="5"><div class="quieter" style="display:flex;gap:8px;align-items:center;padding:6px 0">' + FB.icon("lock", "icon-s") + "Los importes, con «Ver la deuda con proveedores»</div></td></tr>";
      $("[data-count]").textContent = ""; wireRows(); return;
    }
    if (!total && !favor) {
      head.innerHTML = ""; body.innerHTML = '<tr><td style="border:0"><div class="empty"><div class="badge">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-section">No se le debe nada a nadie</div></div></td></tr>';
      $("[data-count]").textContent = ""; return;
    }
    if (S.view === "suppliers") {
      head.innerHTML = '<tr><th>Proveedor</th><th class="r">Se le debe</th><th class="r">Vencido</th><th>Próximo vencimiento</th><th class="r">Saldo a favor</th><th class="go"></th></tr>';
      var rows = ROWS.filter(function (r) { return (!t || D.norm(r.s.name).indexOf(t) >= 0) && (!S.overdue || r.overdue); });
      body.innerHTML = rows.length ? rows.map(function (r) {
        return '<tr data-row data-sup="' + r.s.id + '"><td><span class="t-row">' + r.s.name + '</span><small class="quieter" style="display:block">' + r.s.phone + " · " + D.termLabel(r.s.term) + (r.noInvoice ? ' · <span style="color:var(--urgent-text);font-weight:700">' + r.noInvoice + " sin factura</span>" : "") + "</small></td>" +
          '<td class="r"><span class="num" style="font-weight:800">' + (r.owed ? FB.money(r.owed, { decimals: 2 }) : '<span class="t-muted">—</span>') + "</span></td>" +
          '<td class="r">' + (r.overdue ? '<span class="pill error">' + FB.icon("clock", "icon-s") + FB.money(r.overdue, { decimals: 2 }) + "</span>" : '<span class="t-muted">—</span>') + "</td>" +
          "<td>" + (r.next ? '<span class="num">' + dueDate(r.next) + '</span> <span class="t-detail"' + (r.next.dueIn < 0 ? ' style="color:var(--error-text);font-weight:700"' : "") + ">" + dueText(r.next.dueIn) + "</span>" : '<span class="t-muted">Al día</span>') + "</td>" +
          '<td class="r">' + (r.favor ? '<span class="num" style="color:var(--success-text);font-weight:700">' + FB.money(r.favor, { decimals: 2 }) + "</span>" : '<span class="t-muted">—</span>') + '</td><td class="go">' + FB.icon("chevron-right", "icon-s") + "</td></tr>";
      }).join("") : emptySearch(6);
      $("[data-count]").innerHTML = "<b>" + rows.length + '</b> proveedores <button class="help-q" data-help="Ordenados por el vencimiento más cercano. Tocá uno para ver sus facturas y pagos." data-help-title="Proveedores">?</button>';
    } else {
      head.innerHTML = '<tr><th>Vence</th><th>Proveedor</th><th>Factura</th><th class="r">Total</th><th class="r">Pagado</th><th class="r">Falta</th><th class="go"></th></tr>';
      var inv = INVOICES.filter(function (x) { return (!t || D.norm(D.sup(x.pu.sup).name).indexOf(t) >= 0 || x.pu.number.indexOf(S.text) >= 0) && (!S.overdue || x.dueIn < 0); });
      body.innerHTML = inv.length ? inv.map(function (x) {
        return '<tr data-row data-pu="' + x.pu.id + '"><td><span class="num">' + x.pu.due + "</span> " + (x.dueIn < 0 ? '<span class="pill error">Vencida</span>' : '<span class="t-detail">' + dueText(x.dueIn) + "</span>") + "</td><td>" + D.sup(x.pu.sup).name + '</td><td class="num">' + D.docLabel(x.pu).replace("Factura ", "") + '</td><td class="r num">' + FB.money(x.pu.total, { decimals: 2 }) + '</td><td class="r num">' + (x.pu.paid ? FB.money(x.pu.paid, { decimals: 2 }) : '<span class="t-muted">—</span>') + '</td><td class="r"><span class="num" style="font-weight:800">' + FB.money(x.owed, { decimals: 2 }) + '</span></td><td class="go">' + FB.icon("chevron-right", "icon-s") + "</td></tr>";
      }).join("") : emptySearch(7);
      $("[data-count]").innerHTML = "<b>" + inv.length + '</b> facturas <button class="help-q" data-help="Todas las que deben algo, de todos los proveedores, por vencimiento." data-help-title="Facturas">?</button>';
    }
    wireRows();
  }
  function emptySearch(n) { return '<tr><td colspan="' + n + '" style="border:0"><div class="empty"><div class="badge">' + FB.icon("search", "icon-xl") + '</div><div class="t-section">Nada con lo que elegiste</div></div></td></tr>'; }
  function wireRows() { $$("tr[data-row]").forEach(function (tr) { tr.addEventListener("click", function () { open(tr); }); }); }
  function open(tr) { if (tr.dataset.pu) D.goWith("purchase", "pu=" + tr.dataset.pu); else D.goWith("supplier-account", "sup=" + tr.dataset.sup); }
  function sheet() {
    var body = FB.h('<div style="display:grid;gap:14px"><div class="field"><div class="label">Período</div><div class="segmented block" data-per><button class="is-selected" data-p="nov">Noviembre 2026</button><button data-p="dic">Diciembre hasta hoy</button><button data-p="otro">Otro</button></div></div>' +
      '<div class="rg-two" data-other hidden><div class="field"><label for="sh-a">Desde</label><input id="sh-a" class="input num" value="01/10/2026"></div><div class="field"><label for="sh-b">Hasta</label><input id="sh-b" class="input num" value="31/10/2026"></div></div>' +
      '<div class="notice">' + FB.icon("file-text", "icon") + '<div class="grow">Una planilla con cada comprobante del período: proveedor, tipo, número, fecha, neto, IVA por tasa, otros impuestos y total. Sin las compras anuladas.</div></div></div>');
    var d = FB.dialog({ size: "", icon: "download", title: "Planilla para el contador", subtitle: "Las compras del período", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok" data-key="B">' + FB.icon("download", "icon-s") + "Bajar la planilla</button>" });
    var per = "nov";
    $$("[data-p]", d.el).forEach(function (b) { b.addEventListener("click", function () { per = b.dataset.p; $$("[data-p]", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); $("[data-other]", d.el).hidden = per !== "otro"; }); });
    $('[data-act="ok"]', d.el).addEventListener("click", function () { var b = this; FB.busy(b, 700, null, function () { d.close("ok"); FB.toast("Bajaste compras_" + (per === "nov" ? "2026-11" : per === "dic" ? "2026-12" : "2026-10") + ".xlsx", { ok: true }); }); });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var input = $("#sd-q");
    input.addEventListener("input", function () { S.text = input.value.trim(); render(); var f = $("tr[data-row]"); if (f && S.text) FB.mark(f, listCtx); });
    $$("[data-view]").forEach(function (b) { b.addEventListener("click", function () { S.view = b.dataset.view; render(); }); });
    listCtx = FB.list($("[data-body]"), { rows: "tr[data-row]", input: input, onEnter: open });
    var sb = $('[data-act="sheet"]'); if (!debtOk()) sb.remove(); else sb.addEventListener("click", sheet);
    render(); input.focus();
    D.urlState("debt", "La deuda", "debt", [["list", "Con deuda"], ["empty", "No se le debe nada a nadie"]]);
    D.permState([["supplierDebt", "Sin «Ver la deuda con proveedores»: importes tapados"]]);
  });
})();
