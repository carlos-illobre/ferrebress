/* Negocio → Proveedores en el celular (11 · pantalla 7, sección 8). Arriba lo que se debe, lo vencido (filtra al
   tocarlo) y el saldo a favor; «Proveedores» o «Facturas»; abajo, el buscador. La planilla para el contador va en «…».
   Estados: ?debt=list|empty. Sin «Ver la deuda con proveedores»: solo contactos (R1.3). */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var scenario = D.q.get("debt") || "list";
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

  PD.scaffold({ head: PD.MORE_BTN, bar: PD.searchBar("sd-q", "Buscá un proveedor"), main: '<div class="sd-stats" data-stats></div><div data-views></div><div class="dp-count" data-count></div><div data-list></div>' });

  var FB, $, $$;
  function debtOk() { return D.can("supplierDebt"); }
  function dueText(n) { return n < 0 ? "vencida hace " + -n + (n === -1 ? " día" : " días") : n === 0 ? "vence hoy" : "en " + n + " días"; }
  function render() {
    var total = INVOICES.reduce(function (a, x) { return a + x.owed; }, 0), over = INVOICES.filter(function (x) { return x.dueIn < 0; }).reduce(function (a, x) { return a + x.owed; }, 0), favor = ROWS.reduce(function (a, r) { return a + r.favor; }, 0);
    var st = $("[data-stats]"), vw = $("[data-views]"), el = $("[data-list]"), cnt = $("[data-count]"), t = D.norm(S.text);
    if (!debtOk()) {
      st.hidden = true; vw.innerHTML = ""; cnt.innerHTML = "";
      var rs = ROWS.filter(function (r) { return !t || D.norm(r.s.name).indexOf(t) >= 0; });
      var COVER = '<span class="sd-cover">$ ••••••</span>';
      el.innerHTML = '<div class="dp-count">' + rs.length + ' proveedores <span class="quieter">' + FB.icon("lock", "icon-s") + ' importes tapados</span> <button class="help-q" data-help="Cuánto se les debe lo ve quien tiene «Ver la deuda con proveedores». Las marcas «Vencido» y «A favor» y los vencimientos sí se ven." data-help-title="Importes tapados">?</button></div>' +
        '<div class="list">' + rs.map(function (r) {
          return '<div class="item sd-row"><span class="main"><span class="t-row">' + r.s.name + '</span><span class="quieter">' + (r.next ? "Próx.: " + r.next.pu.due + ' · <span class="' + (r.next.dueIn < 0 ? "sd-late" : "") + '">' + dueText(r.next.dueIn) + "</span>" : "Al día") + "</span>" +
            ((r.overdue || r.favor) ? '<span class="pills">' + (r.overdue ? '<span class="pill sm error">' + FB.icon("clock", "icon-s") + "Vencido</span>" : "") + (r.favor ? '<span class="pill sm success">A favor</span>' : "") + "</span>" : "") + "</span>" +
            '<span class="end">' + (r.owed ? COVER : '<span class="num sd-amt is-zero">—</span>') + '</span><a class="btn btn-soft btn-icon" href="#" data-call="' + r.s.id + '" aria-label="Llamar a ' + r.s.name + '">' + FB.icon("phone", "icon") + "</a></div>";
        }).join("") + "</div>";
      FB.decorate(el);
      $$("[data-call]", el).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); FB.toast("Llamando a " + D.sup(a.dataset.call).name + "…", { icon: "phone" }); }); });
      return;
    }
    st.hidden = false;
    st.innerHTML = '<div class="dp-hero"><div class="t-label">Se debe</div><div class="n num">' + FB.money(total, { decimals: 2 }) + '</div></div>' +
      '<div class="sd-sub"><button class="chip' + (over ? " sd-over" : "") + (S.overdue ? " is-selected" : "") + '" data-over aria-pressed="' + S.overdue + '">' + FB.icon("clock", "icon-s") + "Vencido " + FB.money(over, { decimals: 2 }) + "</button>" +
      (favor ? '<span class="quiet">A favor <b class="num">' + FB.money(favor, { decimals: 2 }) + "</b></span>" : "") + "</div>";
    $("[data-over]", st).addEventListener("click", function () { S.overdue = !S.overdue; render(); });
    if (!total && !favor) {
      vw.innerHTML = ""; cnt.innerHTML = "";
      el.innerHTML = PD.empty("circle-check", "No se le debe nada a nadie", ""); FB.decorate(el); return;
    }
    vw.innerHTML = '<div class="segmented block sd-views"><button data-view="suppliers" class="' + (S.view === "suppliers" ? "is-selected" : "") + '">Proveedores</button><button data-view="invoices" class="' + (S.view === "invoices" ? "is-selected" : "") + '">Facturas</button></div>';
    $$("[data-view]", vw).forEach(function (b) { b.addEventListener("click", function () { S.view = b.dataset.view; $("#sd-q").placeholder = S.view === "invoices" ? "Buscá proveedor o número" : "Buscá un proveedor"; render(); }); });
    if (S.view === "suppliers") {
      var rows = ROWS.filter(function (r) { return (!t || D.norm(r.s.name).indexOf(t) >= 0) && (!S.overdue || r.overdue); });
      cnt.innerHTML = rows.length ? rows.length + " proveedores" : "";
      el.innerHTML = rows.length ? '<div class="list">' + rows.map(function (r) {
        return '<button class="item sd-row" data-sup="' + r.s.id + '"><span class="main"><span class="t-row">' + r.s.name + '</span><span class="t-detail">' + (r.next ? "Próx.: " + r.next.pu.due + ' · <span class="' + (r.next.dueIn < 0 ? "sd-late" : "") + '">' + dueText(r.next.dueIn) + "</span>" : "Al día") + "</span>" +
          ((r.overdue || r.favor || r.noInvoice) ? '<span class="pills">' + (r.overdue ? '<span class="pill sm error">' + FB.icon("clock", "icon-s") + "Vencido " + FB.money(r.overdue, { decimals: 2 }) + "</span>" : "") + (r.favor ? '<span class="pill sm success">A favor ' + FB.money(r.favor, { decimals: 2 }) + "</span>" : "") + (r.noInvoice ? '<span class="pill sm urgent">' + r.noInvoice + " sin factura</span>" : "") + "</span>" : "") + "</span>" +
          '<span class="end"><span class="num sd-amt' + (r.owed ? "" : " is-zero") + '">' + (r.owed ? FB.money(r.owed, { decimals: 2 }) : "—") + "</span></span>" + FB.icon("chevron-right", "icon chev") + "</button>";
      }).join("") + "</div>" : empty();
    } else {
      var inv = INVOICES.filter(function (x) { return (!t || D.norm(D.sup(x.pu.sup).name).indexOf(t) >= 0 || x.pu.number.indexOf(S.text) >= 0) && (!S.overdue || x.dueIn < 0); });
      cnt.innerHTML = inv.length ? inv.length + " facturas que deben algo" : "";
      el.innerHTML = inv.length ? '<div class="list">' + inv.map(function (x) {
        return '<button class="item sd-row" data-pu="' + x.pu.id + '"><span class="main"><span class="t-row">' + D.sup(x.pu.sup).name + '</span><span class="t-detail num">' + D.docLabel(x.pu).replace("Factura ", "Fact. ") + '</span><span class="t-detail">Vence ' + x.pu.due + ' · <span class="' + (x.dueIn < 0 ? "sd-late" : "") + '">' + dueText(x.dueIn) + "</span>" + (x.pu.paid ? " · pagado " + FB.money(x.pu.paid, { decimals: 2 }) : "") + '</span></span><span class="end"><span class="num sd-amt">' + FB.money(x.owed, { decimals: 2 }) + '</span><small class="t-detail">de ' + FB.money(x.pu.total, { decimals: 2 }) + "</small></span>" + FB.icon("chevron-right", "icon chev") + "</button>";
      }).join("") + "</div>" : empty();
    }
    FB.decorate(el);
    $$("[data-sup]", el).forEach(function (b) { b.addEventListener("click", function () { PD.go("supplier-account", "sup=" + b.dataset.sup); }); });
    $$("[data-pu]", el).forEach(function (b) { b.addEventListener("click", function () { PD.go("purchase", "pu=" + b.dataset.pu); }); });
    var c = $('[data-act="clear"]', el); if (c) c.addEventListener("click", function () { S.overdue = false; PD_search.set(""); });
  }
  var PD_search;
  function empty() { return PD.empty("search-x", "Nada con lo que elegiste", "", '<button class="btn" data-act="clear">' + '<i class="icon-s" data-icon="filter-x"></i>Sacar búsqueda y filtro</button>'); }
  function sheet() {
    var per = "nov";
    var s = FB.sheet({ icon: "download", title: "Planilla para el contador", subtitle: "Las compras del período",
      body: '<div class="stack-lg"><div class="opts">' + [["nov", "Noviembre 2026"], ["dic", "Diciembre hasta hoy"], ["otro", "Otro período"]].map(function (o, i) { return '<button class="opt' + (i ? "" : " is-selected") + '" data-p="' + o[0] + '"><span class="radio"></span><span class="grow"><span class="t-row">' + o[1] + "</span></span></button>"; }).join("") + "</div>" +
        '<div class="sd-two" data-other hidden><div class="field"><label for="sh-a">Desde</label><input id="sh-a" class="input num" inputmode="numeric" value="01/10/2026"></div><div class="field"><label for="sh-b">Hasta</label><input id="sh-b" class="input num" inputmode="numeric" value="31/10/2026"></div></div>' +
        '<p class="t-detail" style="margin:0">Cada comprobante del período: proveedor, tipo, número, fecha, neto, IVA por tasa, otros impuestos y total. Sin las anuladas.</p></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok" data-net>' + FB.icon("download", "icon-s") + "Bajar la planilla</button>" });
    FB.decorate(s.el);
    $$("[data-p]", s.el).forEach(function (b) { b.addEventListener("click", function () { per = b.dataset.p; $$("[data-p]", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); $("[data-other]", s.el).hidden = per !== "otro"; }); });
    $('[data-a="ok"]', s.el).addEventListener("click", function () { FB.busy(this, 700, null, function () { s.close("ok"); FB.toast("Bajaste compras_" + (per === "nov" ? "2026-11" : per === "dic" ? "2026-12" : "2026-10") + ".xlsx", { ok: true }); }); });
  }
  function screenMenu() {
    FB.menu({ title: "Proveedores", items: [
      { icon: "download", label: "Planilla para el contador", sub: "Las compras de un período", disabled: !debtOk(), why: debtOk() ? null : "Pide «Ver la deuda con proveedores»", net: true, onClick: sheet },
      { icon: "package", label: "Ir a Recibir", onClick: function () { PD.go("receive"); } }
    ] });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    PD_search = PD.wireSearch("sd-q", function (t) { S.text = t; render(); });
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    render();
    PD.state("debt", "La deuda", "debt", [["list", "Con deuda"], ["empty", "No se le debe nada a nadie"]]);
    D.permState([["supplierDebt", "Sin «Ver la deuda con proveedores»: solo contactos"]]);
  });
})();
