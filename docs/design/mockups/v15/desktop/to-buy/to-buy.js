/* Depósito → Para comprar (11 · pantalla 1, sección 3). Lo que hay que pedir, agrupado por proveedor,
   con la cantidad sugerida; tildar y «Armar pedido» lleva al pedido en borrador (purchase-order).
   Estados: ?tobuy=list|empty, ?sin=costs. */
(function () {
  "use strict";
  var D = window.DEPOT;
  var scenario = D.q.get("tobuy") || "list";
  /* Productos que están acá y no en la lista de Stock de la maqueta */
  var EXTRA = {
    t2: { id: "t2", desc: "Tornillos para chapa T2 × 100", brand: "Fixser", code: "FX-T2", unit: "un.", stock: 0, reserved: 0, cost: 4200, sup: "bul" },
    trap: { id: "trap", desc: "Sifón doble PVC 40 mm", brand: "Hidro 3", code: "H3-SD40", unit: "un.", stock: 0, reserved: 0, cost: 5400, sup: "hid", alt: [["r3", 5650]] },
    widia: { id: "widia", desc: "Mecha widia 6 mm", brand: "Ezeta", code: "EZ-W6", unit: "un.", stock: 0, reserved: 0, cost: 1900, sup: "her" },
    pin3: { id: "pin3", desc: "Pasador de bronce 3\"", brand: "Sin marca", code: "PB-3", unit: "un.", stock: 0, reserved: 0, cost: null, sup: null }
  };
  function P(id) { return EXTRA[id] || D.prod(id); }
  /* why: [tipo, texto]; low = stock bajo, order = pedido de un cliente, nosale = «No llevó» */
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
  ROWS.forEach(function (r, i) {
    var p = P(r.pid); r.i = i; r.sup = p.sup; r.qty = boxUp(p, r.sug); r.checked = r.qty > 0;
  });
  var DRAFTS = { bul: "0142" };
  var FILTERS = [{ id: "low", name: "Stock bajo", key: "1" }, { id: "order", name: "Pedidos de clientes", key: "2" }, { id: "nosale", name: "No llevó", key: "3" }];
  var S = { text: "", filters: {}, calc: "hoy 11:20", active: null };

  function boxUp(p, n) { if (!p.box || !n) return n; return Math.ceil(n / p.box) * p.box; }
  function costOf(r) { var p = P(r.pid); if (r.sup === p.sup) return p.cost; var a = (p.alt || []).filter(function (x) { return x[0] === r.sup; })[0]; return a ? a[1] : null; }

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn sm" data-act="refresh" data-key="A"><i class="icon-s" data-icon="refresh-cw"></i>Actualizar</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML =
    '<div class="dp-list">' +
    '  <div class="tb-summary" data-summary></div>' +
    '  <div class="dp-bar">' +
    '    <label class="search" for="tb-q"><i class="icon" data-icon="search"></i><input id="tb-q" data-key="B" placeholder="Buscá un producto o proveedor" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label>' +
    '    <div class="chips" data-chips></div>' +
    "  </div>" +
    '  <div class="tb-scroll" data-wrap></div>' +
    '  <template id="help-tobuy"><p>Lo que hay que pedir, por proveedor: lo que bajó de su mínimo, lo que pidió un cliente y lo que se pasó desde «No llevó».</p><p>La cantidad sugerida ya descuenta lo que está pedido y se redondea a cajas enteras si el producto «viene de a N».</p><p>Vienen tildados los que tienen cantidad. «Armar pedido» lleva al borrador del proveedor.</p><p class="key-only"><b>↑ ↓</b> recorren, <b>Espacio</b> tilda, <b>Enter</b> va a la cantidad.</p></template>' +
    '  <div data-bar></div>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$, listCtx;
  function costs() { return D.can("costs"); }
  function visibleRows() {
    var on = Object.keys(S.filters).filter(function (k) { return S.filters[k]; });
    return ROWS.filter(function (r) {
      if (r.gone) return false;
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
  function groupCost(g) { return g.rows.reduce(function (a, r) { var c = costOf(r); return a + (c ? c * (r.qty || 0) : 0); }, 0); }
  function whyHtml(r) {
    return r.why.map(function (w) {
      var cls = w[0] === "low" ? "urgent" : w[0] === "order" ? "pine" : "";
      var ic = w[0] === "low" ? "triangle-alert" : w[0] === "order" ? "user-check" : "ban";
      return '<span class="pill ' + cls + '">' + FB.icon(ic, "icon-s") + w[1] + "</span>";
    }).join("");
  }
  function hayHtml(p) {
    if (p.stock == null) return '<span class="pill outline">sin contar</span>' + (p.entered ? '<small class="t-detail" style="display:block">entraron ' + FB.qty(p.entered, p.unit) + "</small>" : "");
    return '<span class="num" style="font-weight:700">' + FB.qty(p.stock, p.unit) + "</span>" + (p.reserved ? '<small class="quiet" style="display:block">' + p.reserved + (p.reserved === 1 ? " apartado" : " apartados") + "</small>" : "");
  }
  function qtyCell(r) {
    var p = P(r.pid), str = r.qtyStr != null ? r.qtyStr : (r.qty ? String(r.qty).replace(".", ",") : "");
    return '<div class="qty' + (r.err ? " is-invalid" : "") + '" data-stop><input data-qty="' + r.i + '" inputmode="decimal" value="' + str + '" placeholder="0" aria-label="Cantidad a pedir"><span class="unit">' + p.unit + "</span></div>" +
      (r.err ? '<div class="qty-error">' + r.err + "</div>" : r.rounded && r.rounded === r.qty ? '<div class="qty-warn">' + FB.icon("package", "icon-s") + "Viene de a " + p.box + ": quedan " + FB.thousands(r.qty) + "</div>" : p.box && r.qty ? '<div class="t-detail tb-box">' + (r.qty / p.box) + (r.qty / p.box === 1 ? " " + (p.boxName || "caja") : " " + (p.boxName ? p.boxName + "s" : "cajas")) + " de " + p.box + "</div>" : !r.qty && r.ordered ? '<div class="t-detail tb-box">ya está pedido</div>' : "");
  }
  function render() {
    var wrap = $("[data-wrap]"), rows = visibleRows(), gs = groups(rows);
    var all = groups(ROWS.filter(function (r) { return !r.gone; }));
    var nSup = all.filter(function (g) { return g.sup; }).length, nNone = all.length - nSup;
    $("[data-summary]").innerHTML = ROWS.filter(function (r) { return !r.gone; }).length ?
      '<span class="dp-hero-n sm">' + ROWS.filter(function (r) { return !r.gone; }).length + '</span><span class="t-section">para comprar</span><span class="quiet">' + nSup + " proveedores" + (nNone ? " y " + nNone + " sin proveedor" : "") + " · calculado " + S.calc + '</span><button class="help-q" data-help="#help-tobuy" data-help-title="Para comprar" aria-label="Cómo funciona">?</button>' : "";
    $("[data-chips]").innerHTML = FILTERS.map(function (f) {
      var n = ROWS.filter(function (r) { return !r.gone && r.why.some(function (w) { return w[0] === f.id; }); }).length;
      return '<button class="chip' + (S.filters[f.id] ? " is-selected" : "") + '" data-f="' + f.id + '" data-key="' + f.key + '">' + f.name + ' <span class="n">' + n + "</span></button>";
    }).join("");
    $$("[data-f]").forEach(function (b) { b.addEventListener("click", function () { S.filters[b.dataset.f] = !S.filters[b.dataset.f]; render(); }); });
    if (!ROWS.filter(function (r) { return !r.gone; }).length) {
      wrap.innerHTML = '<div class="card"><div class="empty"><div class="badge">' + FB.icon("shopping-bag", "icon-xl") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">No hay nada para comprar <button class="help-q" data-help="Aparece lo que baja de su mínimo, lo que pide un cliente y lo que se pasa desde «No llevó»." aria-label="Por qué">?</button></div><button class="btn" data-go="purchase-orders">' + FB.icon("clipboard-list", "icon-s") + "Ver los pedidos a proveedores</button></div></div>";
      $("[data-bar]").innerHTML = ""; return;
    }
    if (!rows.length) {
      wrap.innerHTML = '<div class="card"><div class="empty"><div class="badge">' + FB.icon("search", "icon-xl") + '</div><div class="t-section">Nada con lo que buscaste</div><button class="btn" data-act="clear">Sacar la búsqueda y los filtros</button></div></div>';
      $('[data-act="clear"]').addEventListener("click", function () { S.text = ""; S.filters = {}; $("#tb-q").value = ""; render(); });
      return;
    }
    var marked = FB.marked(), mi = marked && marked.dataset ? marked.dataset.i : null;
    wrap.innerHTML = gs.map(function (g) {
      var checked = g.rows.filter(function (r) { return r.checked; }).length, cost = groupCost(g);
      return '<section class="dp-group" data-group="' + g.id + '"><div class="dp-group-head">' +
        '<label class="check" title="Tildar todos"><input type="checkbox" data-gall="' + g.id + '"' + (checked === g.rows.length ? " checked" : "") + (g.sup ? "" : " disabled") + "></label>" +
        '<div class="grow"><div class="t-section">' + (g.sup ? g.sup.name : "Sin proveedor") + '</div><div class="quieter">' + (g.sup ? checked + " de " + g.rows.length + (checked === 1 ? " tildado" : " tildados") + (DRAFTS[g.id] ? ' · borrador <a class="link" href="../purchase-order/index.html?po=' + DRAFTS[g.id] + '">N.º ' + DRAFTS[g.id] + "</a>" : "") : g.rows.length + (g.rows.length === 1 ? " renglón" : " renglones") + ' · no se puede pedir <button class="help-q" data-help="Ningún proveedor activo lo trae en su lista: se puede pedir cuando vuelva en una." data-help-title="Sin proveedor">?</button>') + "</div></div>" +
        (costs() && g.sup ? '<div class="tb-cost"><span class="t-label">Costo estimado</span><span class="explain num" data-explain="' + g.id + '">' + FB.money(cost, { decimals: 2 }) + "</span></div>" : "") +
        (g.sup ? '<button class="btn sm btn-soft" data-build="' + g.id + '"' + (checked ? "" : " disabled") + ">" + FB.icon("clipboard-list", "icon-s") + "Armar pedido</button>" : "") + "</div>" +
        '<div class="table-wrap"><table class="table dense tb-table"><thead><tr><th class="chk"></th><th>Producto</th><th class="r">Hay</th><th>Por qué está</th><th>A pedir</th>' + (costs() ? '<th class="r">Costo</th>' : "") + "<th></th></tr></thead><tbody>" +
        g.rows.map(function (r) {
          var p = P(r.pid), c = costOf(r);
          return '<tr data-row data-i="' + r.i + '" class="' + (String(r.i) === mi ? "is-marked" : "") + (r.fresh ? " enter-row flash-ok" : "") + '">' +
            '<td class="chk"><label class="check" data-stop><input type="checkbox" data-chk="' + r.i + '"' + (r.checked ? " checked" : "") + (g.sup ? "" : " disabled") + ' aria-label="Tildar"></label></td>' +
            '<td><div class="dp-prod">' + D.thumb(p) + '<div class="txt"><div class="name">' + FB.esc(p.desc) + '</div><div class="meta">' + FB.esc(p.brand + " · " + p.code) + "</div></div></div></td>" +
            '<td class="r">' + hayHtml(p) + '<small class="quieter" style="display:block">' + (p.min != null ? "mín. " + FB.qty(p.min, p.unit) : "sin mínimo") + "</small>" + (r.ordered ? '<small class="quieter" style="display:block">ya pedido <a class="link num" href="../purchase-order/index.html?po=' + r.orderedIn + '">' + FB.qty(r.ordered, p.unit) + "</a></small>" : "") + "</td>" +
            '<td><div class="dp-marks">' + whyHtml(r) + "</div></td>" +
            '<td class="tb-qty">' + qtyCell(r) + "</td>" +
            (costs() ? '<td class="r">' + (c ? '<span class="num">' + FB.money(c * (r.qty || 0), { decimals: 2 }) + '</span><small class="quieter" style="display:block">' + FB.money(c, { decimals: 2 }) + " c/u</small>" : '<span class="t-muted">—</span>') + "</td>" : "") +
            '<td class="r"><button class="btn btn-plain btn-icon sm" data-menu="' + r.i + '" aria-label="Más">' + FB.icon("ellipsis", "icon") + "</button></td></tr>";
        }).join("") + "</tbody></table></div></section>";
    }).join("");
    ROWS.forEach(function (r) { delete r.fresh; });
    wire();
    paintBar();
  }
  function wire() {
    $$("tr[data-i]").forEach(function (tr) {
      tr.addEventListener("click", function (e) { if (e.target.closest("[data-stop],button,a,input")) return; FB.mark(tr, listCtx); paintBar(); });
    });
    $$("[data-chk]").forEach(function (cb) { cb.addEventListener("change", function () { setChecked(ROWS[+cb.dataset.chk], cb.checked); }); });
    $$("[data-gall]").forEach(function (cb) { cb.addEventListener("change", function () { ROWS.forEach(function (r) { if ((r.sup || "none") === cb.dataset.gall && !r.gone) { if (cb.checked && !r.qty) return; r.checked = cb.checked; } }); render(); }); });
    $$("[data-qty]").forEach(function (inp) {
      inp.addEventListener("focus", function () { FB.mark(inp.closest("tr"), listCtx); inp.select(); });
      inp.addEventListener("change", function () { setQty(ROWS[+inp.dataset.qty], inp.value); });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); setQty(ROWS[+inp.dataset.qty], inp.value); var tr = $('tr[data-i="' + inp.dataset.qty + '"]'); if (tr) FB.mark(tr, listCtx); $("#tb-q").focus(); }
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); $("#tb-q").focus(); }
      });
    });
    $$("[data-build]").forEach(function (b) { b.addEventListener("click", function () { build(b.dataset.build); }); });
    $$("[data-menu]").forEach(function (b) { b.addEventListener("click", function () { rowMenu(ROWS[+b.dataset.menu], b); }); });
    $$("[data-explain]").forEach(function (x) {
      x.addEventListener("click", function () {
        var g = groups(ROWS.filter(function (r) { return !r.gone; })).filter(function (gg) { return gg.id === x.dataset.explain; })[0];
        FB.explain(x, { title: "Costo estimado de " + g.sup.name, lines: g.rows.filter(function (r) { return r.qty && costOf(r); }).map(function (r) { var p = P(r.pid); return [FB.qty(r.qty, p.unit) + " × " + FB.money(costOf(r), { decimals: 2 }) + " · " + p.desc.split(" ").slice(0, 3).join(" "), FB.money(r.qty * costOf(r), { decimals: 2 })]; }), total: ["Costo estimado", FB.money(groupCost(g), { decimals: 2 })], note: "Con el costo de la lista de " + g.sup.name + ", sin IVA.", alignRight: true });
      });
    });
  }
  function setChecked(r, on) {
    if (on && !r.qty) { r.err = "Escribí cuánto pedir: ya está pedido " + FB.qty(r.ordered, P(r.pid).unit); r.checked = false; render(); var i = $('[data-qty="' + r.i + '"]'); if (i) i.focus(); return; }
    r.checked = on; r.err = null; render();
  }
  function setQty(r, val) {
    var p = P(r.pid);
    if (!String(val).trim()) { r.qty = 0; r.qtyStr = ""; r.checked = false; r.err = null; render(); return; }
    var res = D.parseQty(val, p.unit, { positive: true });
    if (res.error) { r.err = res.error.replace(/^.*mayor que 0.*$/, "Va una cantidad mayor que 0, o dejalo vacío para no pedirlo"); r.qtyStr = val; render(); var i = $('[data-qty="' + r.i + '"]'); if (i) i.focus(); return; }
    r.qty = boxUp(p, res.value); r.rounded = r.qty !== res.value ? r.qty : null; r.qtyStr = null; r.err = null; r.checked = true; render();   // 11 · R4.3
  }
  function rowMenu(r, anchor) {
    var p = P(r.pid), isNoSale = r.why.some(function (w) { return w[0] === "nosale"; });
    var alts = [p.sup].concat((p.alt || []).map(function (a) { return a[0]; })).filter(Boolean);
    var html = '<div class="menu-list">' +
      '<button class="menu-item' + (alts.length > 1 ? "" : " is-disabled") + '" data-m="move" data-menu-key="O">' + FB.icon("truck", "icon") + '<span class="grow">Pasarlo a otro proveedor' + (alts.length > 1 ? "" : '<span class="t-detail" style="display:block">Lo vende un solo proveedor</span>') + "</span></button>" +
      (isNoSale ? '<button class="menu-item" data-m="drop" data-menu-key="Q">' + FB.icon("trash-2", "icon") + '<span class="grow">Quitarlo de la lista<span class="t-detail" style="display:block">Vino de «No llevó»</span></span></button>' : "") +
      (EXTRA[r.pid] ? "" : '<button class="menu-item" data-m="open" data-menu-key="F">' + FB.icon("package", "icon") + '<span class="grow">Abrir la ficha</span></button>') + "</div>";
    var pop = FB.popover(anchor, html, { alignRight: true, menuKeys: true, width: 280 });
    var b;
    if ((b = $('[data-m="move"]', pop.el)) && alts.length > 1) b.addEventListener("click", function () { pop.close(); moveRow(r); });
    if ((b = $('[data-m="drop"]', pop.el))) b.addEventListener("click", function () { pop.close(); dropRow(r); });
    if ((b = $('[data-m="open"]', pop.el))) b.addEventListener("click", function () { pop.close(); D.openStock(r.pid); });
  }
  function moveRow(r) {
    var p = P(r.pid), opts = [[p.sup, p.cost]].concat(p.alt || []);
    var body = FB.h('<div style="display:grid;gap:12px"><p class="t-body" style="margin:0">' + FB.esc(p.desc) + ": elegí a quién se lo pedís esta vez. No cambia el proveedor en uso del producto.</p>" +
      '<div style="display:grid;gap:6px">' + opts.map(function (o) {
        var s = D.sup(o[0]);
        return '<label class="check" style="padding:12px 14px;border:1px solid var(--border);border-radius:12px"><input type="radio" name="mv" value="' + s.id + '"' + (s.id === r.sup ? " checked" : "") + '><span style="flex:1"><span class="t-row">' + s.name + '</span><span class="t-detail" style="display:block">' + (s.id === p.sup ? "Proveedor en uso" : "También lo vende") + "</span></span>" + (costs() ? '<span class="num t-row">' + FB.money(o[1], { decimals: 2 }) + "</span>" : "") + "</label>";
      }).join("") + "</div></div>");
    var d = FB.dialog({ size: "sm", icon: "truck", title: "Pasarlo a otro proveedor", subtitle: "Para este pedido", body: body, foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok">Pasarlo</button>' });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var v = $("input[name=mv]:checked", d.el).value; d.close("ok"); if (v === r.sup) return;
      var prev = r.sup; r.sup = v; r.fresh = true; render();
      FB.toast(p.desc.split(" ").slice(0, 3).join(" ") + " pasó a " + D.sup(v).name, { ok: true, undo: function () { r.sup = prev; render(); } });
    });
  }
  function dropRow(r) {
    var tr = $('tr[data-i="' + r.i + '"]'); if (tr) tr.classList.add("leave-row");
    setTimeout(function () { r.gone = true; render(); }, 200);
    FB.toast("Quitaste " + P(r.pid).desc + " de «Para comprar»", { ok: true, undo: function () { r.gone = false; r.fresh = true; render(); } });
  }
  function build(gid) {
    var rows = ROWS.filter(function (r) { return r.sup === gid && r.checked && !r.gone && r.qty; });
    if (!rows.length) return;
    var b = $('[data-build="' + gid + '"]');
    var to = DRAFTS[gid] ? "po=" + DRAFTS[gid] + "&added=" + rows.length : "po=new&sup=" + gid + "&from=tobuy&n=" + rows.length;
    FB.busy(b, 500, "Armando el pedido…", function () { D.goWith("purchase-order", to); });
  }
  /* La barra de abajo: el grupo de la fila marcada y su «Armar pedido» con tecla (11 · pantalla 1, «Teclado») */
  function paintBar() {
    var bar = $("[data-bar]"), m = FB.marked(), r = m && m.dataset && m.dataset.i != null ? ROWS[+m.dataset.i] : null;
    var gid = r ? r.sup : (ROWS.filter(function (x) { return !x.gone && x.sup; })[0] || {}).sup;
    if (!gid) { bar.innerHTML = ""; return; }
    var g = groups(ROWS.filter(function (x) { return !x.gone; })).filter(function (x) { return x.id === gid; })[0];
    if (!g) { bar.innerHTML = ""; return; }
    var checked = g.rows.filter(function (x) { return x.checked; });
    bar.innerHTML = '<div class="dp-selbar">' + FB.icon("clipboard-list", "icon") + '<span class="grow">' + g.sup.name + " · " + checked.length + (checked.length === 1 ? " renglón tildado" : " renglones tildados") +
      (costs() ? " · costo estimado " + FB.money(checked.reduce(function (a, x) { return a + (costOf(x) || 0) * x.qty; }, 0), { decimals: 2 }) : "") + "</span>" +
      '<button class="btn sm btn-primary" data-act="build" data-key="P"' + (checked.length ? "" : " disabled") + ">" + FB.icon("clipboard-list", "icon-s") + (DRAFTS[gid] ? "Sumar al borrador N.º " + DRAFTS[gid] : "Armar pedido") + "</button></div>";
    FB.decorate(bar);
    $('[data-act="build"]', bar).addEventListener("click", function () { build(gid); });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var input = $("#tb-q");
    listCtx = FB.list($("[data-wrap]"), { rows: "tr[data-i]", input: input, onEnter: function (tr) { var i = $("[data-qty]", tr); if (i) i.focus(); } });
    FB.onMark = (function (prev) { return function (el, ctx) { if (prev) prev(el, ctx); if (el && el.dataset && el.dataset.i != null) paintBar(); }; })(FB.onMark);
    FB.onKey = function (e) {
      if (e.key !== " " || FB.top()) return false;
      var m = FB.marked(); if (!m || !m.dataset || m.dataset.i == null) return false;
      if (document.activeElement === input && input.value) return false;
      if (document.activeElement && document.activeElement.dataset.qty != null) return false;
      var r = ROWS[+m.dataset.i]; if (!r.sup) return true;
      setChecked(r, !r.checked); var tr = $('tr[data-i="' + r.i + '"]'); if (tr) FB.mark(tr, listCtx); return true;
    };
    input.addEventListener("input", function () { S.text = input.value; render(); var f = $("tr[data-i]"); if (f && S.text) FB.mark(f, listCtx); });
    $('[data-act="refresh"]').addEventListener("click", function () {
      var b = this; FB.busy(b, 1300, "Calculando…", function () { S.calc = "hoy 11:34"; render(); FB.toast("Se calculó de nuevo con el stock y los pedidos de ahora", { ok: true }); });
    });
    render();
    var first = $("tr[data-i]"); if (first) FB.mark(first, listCtx);
    paintBar();
    D.urlState("tobuy", "La lista", "tobuy", [["list", "Con productos para comprar"], ["empty", "Sin nada para comprar"]]);
    D.permState([["costs", "Sin «Ver costos»"]]);
    input.focus();
  });
})();
