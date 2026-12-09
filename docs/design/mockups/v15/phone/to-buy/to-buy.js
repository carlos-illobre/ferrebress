/* Depósito → Para comprar en el celular (11 · pantalla 1, sección 3). Lo que hay que pedir, una tarjeta por
   proveedor con sus renglones tildables, la cantidad con − y +, y «Armar pedido» al pie de cada una. Arriba, cuántos
   y cuándo se calculó, con «Actualizar»; los filtros por motivo; abajo, el buscador.
   Estados: ?tobuy=list|empty · ?sin=costs. */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var scenario = D.q.get("tobuy") || "list";
  var EXTRA = {
    t2: { id: "t2", desc: "Tornillos para chapa T2 × 100", brand: "Fixser", code: "FX-T2", unit: "un.", stock: 0, reserved: 0, cost: 4200, sup: "bul" },
    trap: { id: "trap", desc: "Sifón doble PVC 40 mm", brand: "Hidro 3", code: "H3-SD40", unit: "un.", stock: 0, reserved: 0, cost: 5400, sup: "hid", alt: [["r3", 5650]] },
    widia: { id: "widia", desc: "Mecha widia 6 mm", brand: "Ezeta", code: "EZ-W6", unit: "un.", stock: 0, reserved: 0, cost: 1900, sup: "her" },
    pin3: { id: "pin3", desc: "Pasador de bronce 3\"", brand: "Sin marca", code: "PB-3", unit: "un.", stock: 0, reserved: 0, cost: null, sup: null }
  };
  function P(id) { return EXTRA[id] || D.prod(id); }
  var ROWS = scenario === "empty" ? [] : [
    { pid: "plugs", why: [["low", "Stock bajo"]], ordered: 0, sug: 7 },
    { pid: "washers", why: [["low", "Stock bajo"]], ordered: 0, sug: 1.2 },
    { pid: "ties", why: [["low", "Stock bajo"]], ordered: 0, sug: 3 },
    { pid: "glue", why: [["low", "Stock bajo"]], ordered: 0, sug: 4 },
    { pid: "t2", why: [["nosale", "No llevó: 3 veces"]], ordered: 0, sug: 1 },
    { pid: "valve", why: [["low", "Stock bajo"], ["order", "Pedido de Ramón Quiroga: 2"]], ordered: 0, sug: 6 },
    { pid: "flex", why: [["low", "Stock bajo"]], ordered: 12, sug: 0, orderedIn: "0141" },
    { pid: "trap", why: [["order", "Pedido de Graciela Benítez: 1"]], ordered: 0, sug: 1 },
    { pid: "cable", why: [["low", "Stock bajo"]], ordered: 0, sug: 14.5 },
    { pid: "insul", why: [["low", "Stock bajo"]], ordered: 0, sug: 6 },
    { pid: "switch", why: [["order", "Pedido de Obras del Oeste SRL: 6"]], ordered: 0, sug: 6 },
    { pid: "paint", why: [["low", "Stock bajo"]], ordered: 0, sug: 3 },
    { pid: "pva", why: [["low", "Stock bajo"]], ordered: 0, sug: 2 },
    { pid: "disc", why: [["low", "Stock bajo"]], ordered: 0, sug: 4 },
    { pid: "gloves", why: [["low", "Stock bajo"]], ordered: 0, sug: 3 },
    { pid: "widia", why: [["nosale", "No llevó: 3 veces"]], ordered: 0, sug: 1 },
    { pid: "pin3", why: [["nosale", "No llevó: 2 veces"]], ordered: 0, sug: 1 }
  ];
  function boxUp(p, n) { if (!p.box || !n) return n; return Math.ceil(n / p.box) * p.box; }
  ROWS.forEach(function (r, i) { var p = P(r.pid); r.i = i; r.sup = p.sup; r.qty = boxUp(p, r.sug); r.checked = r.qty > 0; });
  var DRAFTS = { bul: "0142" };
  var FILTERS = [{ id: "low", name: "Stock bajo" }, { id: "order", name: "Pedidos de clientes" }, { id: "nosale", name: "No llevó" }];
  var S = { text: "", filters: {}, calc: "hoy 11:20" };

  PD.scaffold({
    head: PD.MORE_BTN,
    bar: PD.searchBar("tb-q", "Buscá producto o proveedor"),
    main: '<div data-summary></div><div class="dp-chips" data-chips></div><div data-list></div>'
  });

  var FB, $, $$, search;
  function costs() { return D.can("costs"); }
  function live() { return ROWS.filter(function (r) { return !r.gone; }); }
  function costOf(r) { var p = P(r.pid); if (r.sup === p.sup) return p.cost; var a = (p.alt || []).filter(function (x) { return x[0] === r.sup; })[0]; return a ? a[1] : null; }
  function visibleRows() {
    var on = Object.keys(S.filters).filter(function (k) { return S.filters[k]; });
    return live().filter(function (r) {
      var p = P(r.pid), s = r.sup ? D.sup(r.sup).name : "Sin proveedor";
      if (S.text && !D.matches(p, S.text) && D.norm(s).indexOf(D.norm(S.text)) < 0) return false;
      return !on.length || on.some(function (id) { return r.why.some(function (w) { return w[0] === id; }); });
    });
  }
  function groups(rows) {
    var order = [], by = {};
    rows.forEach(function (r) { var k = r.sup || "none"; if (!by[k]) { by[k] = []; order.push(k); } by[k].push(r); });
    order.sort(function (a, b) { return a === "none" ? 1 : b === "none" ? -1 : 0; });
    return order.map(function (k) { return { id: k, sup: k === "none" ? null : D.sup(k), rows: by[k] }; });
  }
  function groupCost(g) { return g.rows.reduce(function (a, r) { var c = costOf(r); return a + (c && r.checked ? c * (r.qty || 0) : 0); }, 0); }
  function whyHtml(r) {
    return r.why.map(function (w) {
      var cls = w[0] === "low" ? "urgent" : w[0] === "order" ? "pine" : "", ic = w[0] === "low" ? "triangle-alert" : w[0] === "order" ? "user-check" : "ban";
      return '<span class="pill ' + cls + '">' + FB.icon(ic, "icon-s") + w[1] + "</span>";
    }).join("");
  }
  function hayText(p) {
    var h = p.stock == null ? "sin contar" + (p.entered ? " (entraron " + FB.qty(p.entered, p.unit) + ")" : "") : "Hay " + FB.qty(p.stock, p.unit) + (p.reserved ? " · " + p.reserved + (p.reserved === 1 ? " apartado" : " apartados") : "");
    return h + (p.min != null ? " · mín. " + FB.qty(p.min, p.unit) : "");
  }
  function qtyNote(r, p) {
    if (r.err) return '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + r.err + "</div>";
    if (r.rounded && r.rounded === r.qty) return '<div class="tb-note warn">' + FB.icon("package", "icon-s") + "Viene de a " + p.box + ": quedan " + FB.thousands(r.qty) + "</div>";
    if (p.box && r.qty) { var c = r.qty / p.box; return '<div class="tb-note">' + c + " " + (p.boxName ? p.boxName + (c === 1 ? "" : "s") : c === 1 ? "caja" : "cajas") + " de " + p.box + "</div>"; }
    if (!r.qty && r.ordered) return '<div class="tb-note">Ya está pedido</div>';
    return "";
  }
  function renderSummary() {
    var n = live().length, all = groups(live()), nSup = all.filter(function (g) { return g.sup; }).length, nNone = all.length - nSup;
    $("[data-summary]").innerHTML = n ? '<div class="dp-hero row-flex"><div class="grow"><div><span class="n num">' + n + '</span> <span class="t-section">para comprar</span></div><div class="quiet">' + nSup + " proveedores · " + S.calc + ' <button class="help-q" data-help="Aparece lo que baja de su mínimo, lo que pidió un cliente y lo pasado desde «No llevó». Tildá lo que vas a pedir y armá el borrador de cada proveedor. Se calcula con el stock y los pedidos del momento: «Actualizar» lo rehace." data-help-title="Para comprar">?</button></div></div><button class="btn sm btn-soft" data-act="refresh" data-net aria-label="Actualizar">' + FB.icon("refresh-cw", "icon-s") + "</button></div>" : "";
    FB.decorate($("[data-summary]"));
    var b = $('[data-act="refresh"]'); if (b) b.addEventListener("click", refresh);
  }
  function renderChips() {
    var c = $("[data-chips]");
    c.hidden = !live().length;
    c.innerHTML = FILTERS.map(function (f) {
      var n = live().filter(function (r) { return r.why.some(function (w) { return w[0] === f.id; }); }).length;
      return '<button class="chip' + (S.filters[f.id] ? " is-selected" : "") + '" data-f="' + f.id + '">' + f.name + ' <span class="n">' + n + "</span></button>";
    }).join("");
    $$("[data-f]", c).forEach(function (b) { b.addEventListener("click", function () { S.filters[b.dataset.f] = !S.filters[b.dataset.f]; render(); }); });
  }
  function renderList() {
    var el = $("[data-list]");
    if (!live().length) {
      el.innerHTML = PD.empty("shopping-bag", "No hay nada para comprar <button class=\"help-q\" data-help=\"Aparece lo que baja de su mínimo, lo que pide un cliente y lo que se pasa desde «No llevó».\" aria-label=\"Por qué\">?</button>", "", '<button class="btn" data-go="purchase-orders">' + FB.icon("clipboard-list", "icon-s") + "Ver los pedidos</button>");
      FB.decorate(el); return;
    }
    var rows = visibleRows();
    if (!rows.length) {
      el.innerHTML = PD.empty("search-x", "Nada con lo que buscaste", "", '<button class="btn" data-act="clear">' + FB.icon("filter-x", "icon-s") + "Sacar búsqueda y filtros</button>");
      FB.decorate(el); $('[data-act="clear"]', el).addEventListener("click", function () { S.filters = {}; search.set(""); render(); }); return;
    }
    el.innerHTML = groups(rows).map(function (g) {
      var checked = g.rows.filter(function (r) { return r.checked; }).length;
      return '<section class="card dp-group" data-group="' + g.id + '"><div class="dp-ghead">' +
        (g.sup ? '<label class="check tb-all" aria-label="Tildar todos"><input type="checkbox" data-gall="' + g.id + '"' + (checked === g.rows.length ? " checked" : "") + "></label>" : '<span class="tile muted">' + FB.icon("circle-help", "icon") + "</span>") +
        '<div class="grow"><div class="t-section">' + (g.sup ? g.sup.name : "Sin proveedor") + '</div><div class="t-detail">' + g.rows.length + (g.rows.length === 1 ? " renglón" : " renglones") + (g.sup ? " · " + checked + (checked === 1 ? " tildado" : " tildados") : "") + "</div></div>" +
        (costs() && g.sup ? '<button class="tb-cost" data-explain="' + g.id + '"><span class="t-label">Costo estimado</span><b class="num">' + PD.cents(groupCost(g)) + "</b></button>" : "") + "</div>" +
        (g.sup ? "" : '<div class="notice inline" style="margin:10px 12px 0">' + FB.icon("info", "icon-s") + '<span class="grow">Ninguna lista activa lo trae: no se puede pedir hasta que vuelva en una.</span></div>') +
        g.rows.map(function (r) { return rowHtml(r, g); }).join("") +
        (g.sup ? '<div class="dp-gfoot">' + (DRAFTS[g.id] ? '<span class="t-detail grow">Ya hay un borrador: <a class="link" href="#" data-po="' + DRAFTS[g.id] + '">ver</a></span>' : '<span class="grow"></span>') +
          '<button class="btn btn-dark" data-build="' + g.id + '" data-net' + (checked ? "" : " disabled") + ">" + FB.icon("clipboard-list", "icon-s") + (DRAFTS[g.id] ? "Sumar al N.º " + DRAFTS[g.id] : "Armar pedido") + (checked ? " (" + checked + ")" : "") + "</button></div>" : "") + "</section>";
    }).join("");
    ROWS.forEach(function (r) { delete r.fresh; });
    FB.decorate(el); wire(el);
  }
  function rowHtml(r, g) {
    var p = P(r.pid), c = costOf(r), str = r.qtyStr != null ? r.qtyStr : (r.qty ? String(r.qty).replace(".", ",") : "");
    return '<div class="tb-row' + (r.fresh ? " enter-row" : "") + (r.checked ? " is-on" : "") + '" data-i="' + r.i + '">' +
      '<label class="check tb-chk"><input type="checkbox" data-chk="' + r.i + '"' + (r.checked ? " checked" : "") + (g.sup ? "" : " disabled") + ' aria-label="Tildar"></label>' +
      '<div class="tb-main"><div class="t-row clamp-2">' + FB.esc(p.desc) + '</div><div class="t-detail">' + FB.esc(p.brand) + " · " + p.code + '</div><div class="t-detail">' + hayText(p) + "</div>" +
      '<div class="pills">' + whyHtml(r) + "</div>" + (r.ordered ? '<div class="t-detail">Ya pedido: <a class="link num" href="#" data-po="' + r.orderedIn + '">' + FB.qty(r.ordered, p.unit) + " (N.º " + r.orderedIn + ")</a></div>" : "") +
      '<div class="tb-qrow"><div class="qty' + (r.err ? " is-invalid" : "") + '"><button data-minus="' + r.i + '" aria-label="Menos">' + FB.icon("minus", "icon-s") + '</button><input class="num" data-qty="' + r.i + '" inputmode="decimal" value="' + str + '" placeholder="0" aria-label="A pedir"><span class="unit">' + p.unit + '</span><button data-plus="' + r.i + '" aria-label="Más">' + FB.icon("plus", "icon-s") + "</button></div>" +
      (costs() ? '<div class="tb-c">' + (c ? '<b class="num">' + PD.cents(c * (r.qty || 0)) + "</b><small>" + PD.cents(c) + " c/u</small>" : '<span class="t-muted">—</span>') + "</div>" : "") + "</div>" + qtyNote(r, p) + "</div>" +
      '<button class="go" data-menu="' + r.i + '" aria-label="Más acciones">' + FB.icon("ellipsis", "icon") + "</button></div>";
  }
  function wire(el) {
    $$("[data-chk]", el).forEach(function (cb) { cb.addEventListener("change", function () { setChecked(ROWS[+cb.dataset.chk], cb.checked); }); });
    $$("[data-gall]", el).forEach(function (cb) { cb.addEventListener("change", function () { live().forEach(function (r) { if ((r.sup || "none") === cb.dataset.gall) { if (cb.checked && !r.qty) return; r.checked = cb.checked; } }); render(); }); });
    $$("[data-qty]", el).forEach(function (inp) {
      inp.addEventListener("focus", function () { inp.select(); });
      inp.addEventListener("change", function () { setQty(ROWS[+inp.dataset.qty], inp.value); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.blur(); } });
    });
    $$("[data-minus]", el).forEach(function (b) { b.addEventListener("click", function () { step(ROWS[+b.dataset.minus], -1); }); });
    $$("[data-plus]", el).forEach(function (b) { b.addEventListener("click", function () { step(ROWS[+b.dataset.plus], 1); }); });
    $$("[data-build]", el).forEach(function (b) { b.addEventListener("click", function () { build(b.dataset.build, b); }); });
    $$("[data-menu]", el).forEach(function (b) { b.addEventListener("click", function () { rowMenu(ROWS[+b.dataset.menu]); }); });
    $$("[data-po]", el).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); PD.go("purchase-order", "po=" + a.dataset.po); }); });
    $$("[data-explain]", el).forEach(function (x) {
      x.addEventListener("click", function () {
        var g = groups(live()).filter(function (gg) { return gg.id === x.dataset.explain; })[0];
        FB.explain(x, { title: "Costo estimado", lines: g.rows.filter(function (r) { return r.checked && r.qty && costOf(r); }).map(function (r) { var p = P(r.pid); return [FB.qty(r.qty, p.unit) + " × " + PD.cents(costOf(r)) + "<small style=\"display:block;color:var(--text-3)\">" + FB.esc(p.desc) + "</small>", PD.cents(r.qty * costOf(r))]; }), total: ["Costo estimado", PD.cents(groupCost(g))], note: "Lo tildado, con el costo de la lista de " + g.sup.name + ", sin IVA." });
      });
    });
  }
  function step(r, dir) {
    var p = P(r.pid), st = p.box || Math.pow(10, -D.dec(p.unit)), n = Math.round(((r.qty || 0) + dir * st) * 100) / 100;
    if (n < 0) n = 0;
    setQty(r, n ? String(n).replace(".", ",") : "");
  }
  function setChecked(r, on) {
    if (on && !r.qty) { r.err = "Ya está pedido " + FB.qty(r.ordered, P(r.pid).unit) + ": escribí cuánto más"; r.checked = false; render(); return; }
    r.checked = on; r.err = null; render();
  }
  function setQty(r, val) {
    var p = P(r.pid);
    if (!String(val).trim()) { r.qty = 0; r.qtyStr = null; r.checked = false; r.err = null; r.rounded = null; render(); return; }
    var res = D.parseQty(val, p.unit, { positive: true });
    if (res.error) { r.err = res.error.indexOf("mayor que 0") >= 0 ? "Va mayor que 0, o vacío para no pedirlo" : res.error; r.qtyStr = val; render(); return; }
    r.qty = boxUp(p, res.value); r.rounded = r.qty !== res.value ? r.qty : null; r.qtyStr = null; r.err = null; r.checked = true; render();   // 11 · R4.3
  }
  function rowMenu(r) {
    var p = P(r.pid), isNoSale = r.why.some(function (w) { return w[0] === "nosale"; });
    var alts = [p.sup].concat((p.alt || []).map(function (a) { return a[0]; })).filter(Boolean);
    FB.menu({ title: p.desc, subtitle: r.sup ? D.sup(r.sup).name : "Sin proveedor", items: [
      { icon: "truck", label: "Pasarlo a otro proveedor", disabled: alts.length < 2, why: alts.length < 2 ? "Lo vende un solo proveedor" : null, onClick: alts.length > 1 ? function () { moveRow(r); } : null },
      isNoSale ? { icon: "trash-2", label: "Quitarlo de la lista", sub: "Vino de «No llevó»", danger: true, onClick: function () { dropRow(r); } } : null,
      EXTRA[r.pid] ? null : { icon: "package", label: "Abrir la ficha", onClick: function () { PD.openStock(r.pid, { back: "Para comprar" }); } }
    ] });
  }
  function moveRow(r) {
    var p = P(r.pid), opts = [[p.sup, p.cost]].concat(p.alt || []);
    PD.pickFrom({ title: "Pasarlo a otro proveedor", subtitle: p.desc, icon: "truck", intro: "Solo para este pedido: no cambia el proveedor en uso.", current: r.sup, currentLabel: "Ahora",
      items: opts.map(function (o) { var s = D.sup(o[0]); return { value: s.id, label: s.name, sub: (s.id === p.sup ? "En uso" : "También lo vende"), icon: "truck", end: costs() ? '<b class="num" style="white-space:nowrap">' + PD.cents(o[1]) + "</b>" : "" }; }),
      onPick: function (it) {
        if (it.value === r.sup) return;
        var prev = r.sup; r.sup = it.value; r.fresh = true; render();
        FB.toast("Pasó a " + it.label, { ok: true, undo: function () { r.sup = prev; render(); } });
      } });
  }
  function dropRow(r) {
    var row = $('[data-i="' + r.i + '"]'); if (row) row.classList.add("leave-row");
    setTimeout(function () { r.gone = true; render(); }, 200);
    FB.toast("Quitaste " + FB.esc(P(r.pid).desc), { ok: true, undo: function () { r.gone = false; r.fresh = true; render(); } });
  }
  function build(gid, b) {
    var rows = live().filter(function (r) { return r.sup === gid && r.checked && r.qty; });
    if (!rows.length || FB.offline()) return;
    var to = DRAFTS[gid] ? "po=" + DRAFTS[gid] + "&added=" + rows.length : "po=new&sup=" + gid + "&from=tobuy&n=" + rows.length;
    FB.busy(b, 500, "Armando el pedido…", function () { PD.go("purchase-order", to); });
  }
  function refresh() {
    var b = $('[data-act="refresh"]'); if (!b || FB.offline()) return;
    FB.busy(b, 1300, "Calculando…", function () { S.calc = "hoy 11:34"; render(); FB.toast("Se calculó con el stock y los pedidos de ahora", { ok: true }); });
  }
  function screenMenu() {
    FB.menu({ title: "Para comprar", items: [
      { icon: "refresh-cw", label: "Actualizar", sub: "Se calculó " + S.calc, net: true, onClick: refresh },
      "sep",
      { icon: "triangle-alert", label: "Stock bajo", end: S.filters.low ? FB.icon("check", "icon-s") : "", onClick: function () { S.filters.low = !S.filters.low; render(); } },
      { icon: "user-check", label: "Pedidos de clientes", end: S.filters.order ? FB.icon("check", "icon-s") : "", onClick: function () { S.filters.order = !S.filters.order; render(); } },
      { icon: "ban", label: "No llevó", end: S.filters.nosale ? FB.icon("check", "icon-s") : "", onClick: function () { S.filters.nosale = !S.filters.nosale; render(); } }
    ] });
  }
  function render() { renderSummary(); renderChips(); renderList(); }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    search = PD.wireSearch("tb-q", function (t) { S.text = t; renderList(); });
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    render();
    PD.state("tobuy", "La lista", "tobuy", [["list", "Con productos para comprar"], ["empty", "Sin nada para comprar"]]);
    D.permState([["costs", "Sin «Ver costos»"]]);
  });
})();
