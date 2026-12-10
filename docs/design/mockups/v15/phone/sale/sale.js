/* Vender en el celular (10 · pantalla 1). Datos de mentira (common/phone-data.js) con las cuentas de
   R3: el importe exacto, un solo redondeo al paso de $ 1.000 al final, sin redondear lo puesto a mano, el
   ítem libre ni el servicio. Abre encima Cobrar (../charge/) y Mandar la factura (../send-invoice/).
   Estados: ?sale=built|empty|charged|noprice|resumed · ?client=rq|oo|gb|lh|js · ?pcs=1|2 · ?ia=on|off */
(function () {
  "use strict";
  var D = window.PDATA, STEP = D.STEP, CAP = 15; // el tope de descuento de Administración (R3.4, R9.5)
  var q0 = new URLSearchParams(location.search);
  var OVER = q0.get("hours") === "over";
  var SCEN = {
    built: function () { return [{ pid: "hammer", qty: 1 }, { pid: "plugs", qty: 5 }, { pid: "nails", qty: 0.35 }, { pid: "bit8", qty: 2, disc: 10 }, { pid: "key", qty: 2 }, { pid: "kit", qty: 1 }]; },
    empty: function () { return []; },
    charged: function () { return []; },
    noprice: function () { return [{ pid: "hammer", qty: 1 }, { pid: "teflon", qty: 2 }]; },
    resumed: function () { return [{ pid: "pliers", qty: 1, was: 17000 }, { pid: "screws", qty: 2 }, { free: { desc: "Arandela de goma suelta", price: 500, vat: "21 %" }, qty: 4 }, { pid: "wrench", qty: 1, manual: 6500 }]; }
  };
  var scenario = q0.get("sale") || (document.body.dataset.screen === "send-invoice" ? "charged" : "built");
  var S = {
    lines: (SCEN[scenario] || SCEN.built)().filter(function (l) { return l.free || D.product(l.pid); }),   // sin «Productos propios y combos», sin servicios ni combos (00 · R12.2)
    client: q0.get("client") ? D.CLIENTS.filter(function (c) { return c.id === q0.get("client"); })[0] || null : null,
    totalDisc: 0,
    holds: [
      { time: "10:42", who: "Lucía Ferreyra", client: null, lines: [{ pid: "lamp", qty: 4 }, { pid: "bits", qty: 1 }, { pid: "wrench", qty: 1 }], total: 32000 },
      { time: "11:05", who: "Tomás Rivas", client: D.CLIENTS[0], lines: [{ pid: "paint", qty: 1 }, { pid: "tape", qty: 1 }], total: 65000 }
    ],
    passed: [],
    last: scenario === "charged" ? { time: "11:32", total: 27000, change: 3000, invoice: { type: "B", number: "0003-00012457", status: "emitida" }, client: null } : null,
    pcs: q0.get("pcs") || "2",
    ai: q0.get("ia") || "on"
  };
  var FB, $, $$;
  function prod(id) { return D.product(id); }
  function label(l) { return l.free ? l.free.desc : prod(l.pid).desc; }

  /* ---------------- Las cuentas (R3) ---------------- */
  function isFixed(l) { if (l.free || l.manual != null) return true; return prod(l.pid).kind === "service"; }
  function unitPrice(l) {
    if (l.free) return l.free.price;
    var p = prod(l.pid);
    if (l.manual != null) return l.manual;
    if (p.noPrice) return null;
    var base = p.p;
    if (S.client && S.client.discount && p.kind !== "service") base = Math.round(base * (1 - S.client.discount / 100));
    return base;
  }
  function gross(l) { var u = unitPrice(l); return u == null ? 0 : Math.round(u * l.qty); }
  function lineDisc(l) { return l.disc ? Math.round(gross(l) * l.disc / 100) : 0; }
  function net(l) { return gross(l) - lineDisc(l); }
  function totals() {
    var roundable = 0, fixed = 0, missing = 0;
    S.lines.forEach(function (l) { if (unitPrice(l) == null) missing++; if (isFixed(l)) fixed += net(l); else roundable += net(l); });
    var sum = roundable + fixed;
    var td = S.totalDisc ? Math.round(sum * S.totalDisc / 100) : 0;
    var rAfter = roundable - (sum ? Math.round(td * roundable / sum) : 0);
    var fAfter = sum - td - rAfter;
    var rounded = Math.ceil(rAfter / STEP) * STEP;
    return { sum: sum, td: td, roundable: rAfter, fixed: fAfter, rounding: rounded - rAfter, total: rounded + fAfter, missing: missing, count: S.lines.length };
  }
  window.SALE = { totals: totals, state: S, clients: D.CLIENTS, render: function () { renderAll(); } };

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft sl-more" data-act="more" aria-label="Más acciones de la venta"><i class="icon" data-icon="ellipsis"></i><span class="count" data-holds-n hidden></span></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="sb">' +
    '<div class="sb-find"><label class="search" for="sl-q"><i class="icon" data-icon="search"></i><input id="sl-q" placeholder="Buscá o escaneá" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
    '<button class="clear" data-act="clear-q" hidden aria-label="Borrar"><i class="icon-s" data-icon="x"></i></button>' +
    '<button class="in-btn" data-act="photo" data-net aria-label="Buscar con una foto"><i class="icon" data-icon="camera"></i></button>' +
    '</label>' +
    '<button class="btn btn-dark scan" data-act="scan" aria-label="Escanear"><i class="icon-l" data-icon="scan-barcode"></i></button></div>' +
    '<div class="sb-pay"><button class="sb-total" data-act="explain"><span class="t-label" data-count></span><span class="big" data-total></span></button>' +
    '<button class="btn btn-primary lg sb-charge" data-act="charge">Cobrar</button></div>' +
    '<div class="sb-why" data-why hidden></div></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div data-copy></div><div data-client></div><div data-last></div><div class="sl-lines" data-lines></div><div data-account></div><div class="sl-acts" data-acts></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Dibujar ---------------- */
  function pillsOf(l) {
    var out = [];
    if (l.free) return '<span class="pill sm">Ítem libre</span>';
    var p = prod(l.pid);
    if (p.kind === "service") out.push('<span class="pill sm pine">Servicio</span>');
    if (p.kind === "combo") out.push('<span class="pill sm pine">Combo</span>');
    if (p.stock != null && p.kind == null && l.qty > p.stock) out.push('<span class="pill sm error">' + FB.icon("triangle-alert", "icon-s") + "Hay " + FB.qty(p.stock, p.unit) + "</span>");
    else if (p.low) out.push('<span class="pill sm urgent">' + FB.icon("triangle-alert", "icon-s") + "Hay " + FB.qty(p.stock, p.unit) + "</span>");
    if (p.reserved) out.push('<span class="pill sm urgent">' + p.reserved + " apartados</span>");
    if (p.stock === null && !p.kind) out.push('<span class="pill sm outline">sin contar</span>');
    if (p.discontinued) out.push('<span class="pill sm urgent">Dado de baja: último precio</span>');   // 10 · R2.6
    if (p.noPrice && l.manual == null) out.push('<span class="pill sm error">Sin precio</span>');
    if (l.manual != null) out.push('<span class="pill sm action">A mano</span>');
    if (l.was) out.push('<span class="pill sm urgent">Era ' + FB.money(l.was) + "</span>");
    if (FB.can("viewCosts") && p.c && unitPrice(l) != null && unitPrice(l) < p.c * 1.21) out.push('<span class="pill sm error">Debajo del costo</span>');
    return out.join("");
  }
  var showCosts = true;   // 10 · R2.3: el costo y el margen, con el ojo de arriba (sin ojo propio)
  function lineHtml(l, i, fresh) {
    var p = l.free ? null : prod(l.pid), u = unitPrice(l);
    var meta = l.free ? "Ítem libre · IVA " + l.free.vat : [p.brand, p.sector ? D.sector(p.sector).name : null].filter(Boolean).join(" · ");
    var cost = p && p.c && FB.can("viewCosts") && showCosts && !p.kind ? "Costo " + FB.money(p.c, { decimals: 2 }) + " · margen " + p.m + "\u00a0%" : "";
    var dec = p && (p.unit === "kg" || p.unit === "m");
    return '<div class="sl-line' + (fresh ? " enter-row flash-ok" : "") + '" data-i="' + i + '">' + (p ? D.thumb(p) : '<span class="thumb"><i class="icon" data-icon="pencil"></i></span>') +
      '<div class="top"><div class="name"><div class="t-row clamp-2">' + FB.esc(label(l)) + '</div><div class="quieter">' + FB.esc(meta) + "</div>" + (cost ? '<div class="quiet sl-cost fade-in">' + cost + "</div>" : "") + "</div>" +
      '<div class="amount num">' + (u == null ? '<span class="t-muted">—</span>' : FB.money(net(l))) + "</div></div>" +
      (pillsOf(l) ? '<div class="pills">' + pillsOf(l) + "</div>" : "") +
      '<div class="bottom"><div class="sl-qty num"><b>' + String(l.qty).replace(".", ",") + " " + (p ? p.unit : "un.") + "</b>" + (u == null ? " · sin precio" : " × " + FB.money(u)) + "</div>" +
      '<button class="more" data-more aria-label="Más acciones del renglón">' + FB.icon("ellipsis", "icon") + "</button></div>" +
      (l.disc ? '<div class="disc">' + FB.icon("percent", "icon-s") + "Descuento " + String(l.disc).replace(".", ",") + ' %<span class="num">− ' + FB.money(lineDisc(l)).slice(2) + "</span></div>" : "") +
      "</div>";
  }
  var freshIndex = -1;
  function renderLines() {
    var box = $("[data-lines]");
    if (!S.lines.length) {
      box.className = "sl-lines";
      box.innerHTML = S.last ? "" : '<div class="empty"><div class="badge">' + FB.icon("scan-barcode", "icon-xl") + '</div><div class="t-section">Buscá o escaneá un producto</div><p>El buscador ya está listo, abajo.</p></div>';
      return;
    }
    box.className = "sl-lines list";
    box.innerHTML = S.lines.map(function (l, i) { return lineHtml(l, i, i === freshIndex); }).join("");
    freshIndex = -1;
    FB.decorate(box);
    $$(".sl-line", box).forEach(function (row) {
      var i = +row.dataset.i, l = S.lines[i];
      $("[data-more]", row).addEventListener("click", function (e) { e.stopPropagation(); lineMenu(i); });
      row.addEventListener("click", function (e) { if (!e.target.closest("button, a, input")) lineMenu(i); });
    });
  }
  function renderAccount() {
    var box = $("[data-account]"), t = totals();
    if (!S.lines.length) { box.innerHTML = ""; return; }
    var rows = [["Suma de " + t.count + (t.count === 1 ? " renglón" : " renglones"), FB.money(t.sum), "sum"]];
    if (t.td) rows.push(["Descuento " + String(S.totalDisc).replace(".", ",") + " %", "− " + FB.money(t.td).slice(2), "disc"]);
    if (t.rounding) rows.push(["Redondeo", FB.money(t.rounding), "round"]);
    box.innerHTML = '<div class="card sl-account">' + rows.map(function (r) { return '<button class="line ' + r[2] + '" data-explain="' + r[2] + '"><span>' + r[0] + '</span><span class="num">' + r[1] + "</span></button>"; }).join("") + "</div>";
    $$("[data-explain]", box).forEach(function (b) { b.addEventListener("click", function () { explainTotal(b.dataset.explain); }); });
  }
  function explainTotal(what) {
    var t = totals();
    if (what === "round") { FB.explain(null, { title: "El redondeo", lines: [["Lo que se redondea", FB.money(t.roundable)], ["Hasta el paso de $ 1.000", FB.money(t.rounding)], ["Lo que no se redondea (servicios, a mano)", FB.money(t.fixed)]], total: ["Total", FB.money(t.total)], note: "Se redondea una sola vez, al final, hacia arriba." }); return; }
    var lines = S.lines.map(function (l) { return [FB.esc(label(l)) + ' <span class="t-detail">· ' + String(l.qty).replace(".", ",") + " × " + (unitPrice(l) == null ? "—" : FB.money(unitPrice(l))) + (l.disc ? " − " + l.disc + " %" : "") + "</span>", FB.money(net(l))]; });
    if (t.td) lines.push(["Descuento " + S.totalDisc + " %", "− " + FB.money(t.td).slice(2)]);
    if (t.rounding) lines.push(["Redondeo", FB.money(t.rounding)]);
    FB.explain(null, { title: "La cuenta del total", lines: lines, total: ["Total", FB.money(t.total)], note: S.client && S.client.discount ? "Con el " + S.client.discount + " % de " + FB.esc(S.client.name) + " en cada precio." : "" });
  }
  function renderActs() {
    var box = $("[data-acts]");
    if (!S.lines.length) { box.innerHTML = ""; return; }
    box.innerHTML = ""; // 10 · screens.md, Celular: «Pasar a la caja» y «Dejar en espera» van en el «…» de la pantalla
  }
  function renderClient() {
    var box = $("[data-client]"), c = S.client;
    if (!c) {
      box.innerHTML = '<div class="sl-client-row"><button class="sl-client" data-act="client">' + FB.icon("user-plus", "icon") + '<span style="flex:1">Elegir un cliente</span></button><button class="help-q" data-help="Es opcional. Hace falta para la cuenta corriente, para su descuento o para una factura A." data-help-title="El cliente" aria-label="Para qué el cliente">?</button></div>';
    } else {
      var pills = [];
      // 13 · R5.6: atrasado, una sola marca con la deuda y lo más viejo
      if (c.debt && c.late) pills.push('<span class="pill sm error" style="white-space:normal;text-align:left">Atrasado: debe ' + FB.money(c.debt) + ", lo más viejo es de hace " + c.late + " días</span>");
      else if (c.debt) pills.push('<span class="pill sm urgent">Debe ' + FB.money(c.debt) + "</span>");
      if (c.credit) pills.push('<span class="pill sm success">A favor ' + FB.money(c.credit) + "</span>");
      if (c.discount) pills.push('<span class="pill sm action">' + c.discount + " % de descuento</span>");
      if (c.id === "gb") pills.push('<span class="pill sm pine">Tiene un pedido</span>');
      box.innerHTML = '<div class="sl-client is-set"><span class="avatar pine">' + c.name.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join("") + '</span><div style="flex:1;min-width:0"><div class="t-row">' + FB.esc(c.name) + '</div><div class="t-detail">' + c.phone + "</div>" + (pills.length ? '<div class="pills" style="margin-top:6px">' + pills.join("") + "</div>" : "") + "</div>" +
        '<button class="btn btn-icon sm btn-plain" data-act="client-menu" aria-label="Más acciones del cliente">' + FB.icon("ellipsis", "icon") + "</button></div>";
    }
    FB.decorate(box);
    var b = $('[data-act="client"]', box); if (b) b.addEventListener("click", pickClient);
    var m = $('[data-act="client-menu"]', box); if (m) m.addEventListener("click", function () {
      FB.menu({ title: c.name, subtitle: c.phone, items: [
        c.debt && FB.can("collectAccounts") ? { icon: "hand-coins", label: "Cobrar cuenta", sub: "Debe " + FB.money(c.debt), onClick: collectAccount } : null,
        { icon: "arrow-left-right", label: "Cambiar de cliente", onClick: pickClient },
        { icon: "user-x", label: "Sacar el cliente", danger: true, onClick: function () { var was = S.client; S.client = null; renderAll(); FB.toast("Sacaste a " + FB.esc(was.name) + " de la venta", { undo: function () { S.client = was; renderAll(); } }); } }
      ] });
    });
  }
  function renderLast() {
    var box = $("[data-last]");
    if (!S.last || S.lines.length) { box.innerHTML = ""; return; }
    var inv = S.last.invoice;
    var pill = inv.status === "emitida" ? '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Factura " + inv.type + " emitida</span>" : '<span class="pill urgent"><span class="spinner" style="width:11px;height:11px;border-width:2px"></span>Factura pendiente</span>';
    box.innerHTML = '<div class="card sl-last fade-in"><div class="done"><span class="ok pop"><svg class="icon check-draw" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span><div style="flex:1"><div class="t-section">Cobrada</div><div class="t-detail">' + S.last.time + (S.last.client ? " · " + FB.esc(S.last.client.name) : "") + "</div></div>" +
      '<div style="text-align:right"><div class="t-number num">' + FB.money(S.last.total) + "</div>" + (S.last.change ? '<div class="t-detail">Vuelto <b class="num" style="color:var(--ink)">' + FB.money(S.last.change) + "</b></div>" : "") + "</div></div>" +
      '<div class="row-flex" style="justify-content:space-between">' + pill + '<span class="t-detail num">' + inv.number + "</span></div>" +
      '<button class="btn block" data-act="send-invoice" data-net>' + FB.icon("send", "icon-s") + "Mandar la factura</button></div>" +
      '<div class="empty" style="padding-top:20px"><p>Para la próxima, buscá abajo o escaneá.</p></div>';
    $('[data-act="send-invoice"]', box).addEventListener("click", function () { FB.openSendInvoice({ sale: S.last, onStatus: renderLast }); });
  }
  function renderCopy() {
    var box = $("[data-copy]");
    // 10 · R8.5: pasado el tope de horas sin conexión, solo se ve
    // (el aviso lo pone el marco, con el estado «Pasaron 24 horas sin conexión»)
    if (OVER || FB.limit() || !FB.offline() || FB.state.conn === "nowork") { box.innerHTML = ""; return; }
    box.innerHTML = '<div class="offline-banner amber" style="margin-bottom:12px">' + FB.icon("wifi-off", "icon") + '<span class="grow">Sin conexión · catálogo de hoy 9:15. Vendés igual.</span><button class="help-q" data-help="Se vende con la copia del catálogo, sin costos. Lo que cobres sale solo cuando vuelva internet." data-help-title="Sin conexión">?</button></div>'; FB.decorate(box);
  }
  function renderBar() {
    var t = totals(), why = $("[data-why]"), btn = $('[data-act="charge"]');
    $("[data-count]").textContent = "Total";
    var tot = $("[data-total]"), prev = tot.dataset.v ? +tot.dataset.v : null;
    tot.innerHTML = FB.moneyHtml(t.total); tot.dataset.v = t.total;
    if (prev != null && prev !== t.total) { tot.firstChild.classList.add(t.total > prev ? "roll-up" : "roll-down"); }
    var reason = !S.lines.length ? "" : (OVER || FB.limit()) ? "Pasaron 24 horas sin conexión: para cobrar hace falta internet" : t.missing ? "Hay un renglón sin precio: ponele precio a mano o quitalo" : t.total <= 0 ? "Con total $ 0 no se cobra" : "";
    btn.disabled = !S.lines.length || !!reason;
    why.hidden = !reason; why.textContent = reason;
    var hn = $("[data-holds-n]"), nh = S.holds.length + S.passed.length; hn.textContent = nh; hn.hidden = !nh;
  }
  function renderAll() { renderCopy(); renderClient(); renderLast(); renderLines(); renderAccount(); renderActs(); renderBar(); }

  /* ---------------- Agregar (R2.1, R2.2): buscando, escaneando o con una foto ---------------- */
  function add(p, n) {
    var ex = S.lines.filter(function (l) { return l.pid === p.id && l.manual == null; })[0];
    S.last = null;
    if (ex) { ex.qty = Math.round((ex.qty + (n || 1)) * 100) / 100; freshIndex = S.lines.indexOf(ex); }
    else { S.lines.push({ pid: p.id, qty: n || 1 }); freshIndex = S.lines.length - 1; }
    renderAll();
    var rows = $$(".sl-line"); if (rows[freshIndex]) rows[freshIndex].scrollIntoView({ block: "nearest", behavior: "smooth" });
    return ex ? ex.qty : 1;
  }
  function results(text) {
    closeResults();
    if (!text.trim()) return;
    var found = D.search(text);
    var panel = FB.h('<div class="sb-results" role="listbox"><div class="head">' + (found.length ? found.length + (found.length === 1 ? " resultado" : " resultados") : "Nada con «" + FB.esc(text) + "»") + "</div></div>");
    if (!found.length) panel.insertAdjacentHTML("beforeend", '<div class="empty" style="padding:16px"><p>Probá con otra palabra, o vendelo como ítem libre.</p><button class="btn sm" data-free>' + FB.icon("pencil", "icon-s") + "Ítem libre</button></div>");
    found.slice(0, 12).forEach(function (p) {
      var stock = p.kind === "service" ? "Servicio" : p.kind === "combo" ? "Combo" : p.stock == null ? "sin contar" : "Hay " + FB.qty(p.stock, p.unit);
      var b = FB.h('<button class="res">' + D.thumb(p, "sm") + '<span class="main"><span class="t-row clamp-2" style="font-size:15px">' + FB.esc(p.desc) + '</span><span class="t-detail" style="display:block">' + FB.esc(p.brand) + (p.sector ? " · " + D.sector(p.sector).name : "") + "</span></span>" +
        '<span class="end"><b class="num">' + (p.p == null ? '<span class="t-muted" style="font-size:14px">sin precio</span>' : FB.money(p.p)) + '</b><span class="pill sm ' + (p.low ? "urgent" : p.stock == null && !p.kind ? "outline" : "") + '">' + stock + "</span>" + (p.discontinued ? '<span class="pill sm error">Dado de baja</span>' : "") + "</span></button>");
      b.addEventListener("click", function () { var inp = $("#sl-q"); inp.value = ""; $('[data-act="clear-q"]').hidden = true; inp.blur(); closeResults(); add(p); });
      panel.appendChild(b);
    });
    FB.decorate(panel);
    var fr = $("[data-free]", panel); if (fr) fr.addEventListener("click", function () { closeResults(); freeItem(text); });
    $(".ph-actionbar").appendChild(panel);
  }
  function closeResults() { var r = $(".sb-results"); if (r) r.remove(); }
  function scan() {
    var unknown = "7791234500009", i = 0, seq = ["7790001000017", "7790001000031", "7790001000031", unknown, "7790001000116"];
    FB.scanner({ continuous: true, title: "Escaneá de corrido", sample: function () { return seq[i++ % seq.length]; }, onCode: function (code) {
      var p = D.BARCODES[code];
      if (!p) return { tone: "error", name: "Ese código no es de ningún producto", sub: code, actions: [
        { label: "Vender como ítem libre", fn: function () { freeItem("", code); } }
      ].concat(FB.can("productData") ? [{ label: "Cargárselo a un producto", fn: function () { loadCode(code); } }] : []) };
      var n = add(p);
      return { name: p.desc, sub: "En la venta: " + FB.qty(n, p.unit), n: "+1", icon: "circle-check" };
    }, onClose: function (why, reads) { if (reads && why !== "action") FB.toast("Leíste " + reads + (reads === 1 ? " código" : " códigos"), { ok: true }); } });
  }
  function loadCode(code) {
    var s = FB.sheet({ title: "¿A qué producto?", subtitle: "Le cargás el código " + code, icon: "scan-barcode", size: "tall", body: '<label class="search" for="lc-q">' + FB.icon("search", "icon") + '<input id="lc-q" placeholder="Buscá por descripción" autocomplete="off"></label><div class="list" style="margin-top:12px" data-l></div>' });
    function draw(t) {
      $("[data-l]", s.el).innerHTML = D.search(t || "").filter(function (p) { return !p.kind; }).slice(0, 8).map(function (p) { return '<button class="item has-thumb" data-p="' + p.id + '">' + D.thumb(p, "sm") + '<span class="main"><span class="t-row" style="font-size:15px">' + FB.esc(p.desc) + '</span><span class="t-detail">' + FB.esc(p.brand) + " · " + (p.barcode ? "ya tiene " + p.barcode : "sin código de barras") + "</span></span></button>"; }).join("");
      FB.decorate(s.el);
      $$("[data-p]", s.el).forEach(function (b) { b.addEventListener("click", function () { var p = prod(b.dataset.p), was = p.barcode; p.barcode = code; D.BARCODES[code] = p; s.close("ok"); add(p); FB.toast("Le cargaste el código a " + FB.esc(p.desc) + " y va en la venta", { undo: function () { p.barcode = was; delete D.BARCODES[code]; } }); }); });
    }
    $("#lc-q", s.el).addEventListener("input", function () { draw(this.value); });
    draw("");
  }
  function photoSearch() {
    if (S.ai === "off") { FB.toast("La IA está apagada: buscá tipeando o escaneá", { icon: "sparkles" }); return; }
    if (FB.offline()) return;
    FB.toast("Se abre la cámara del teléfono: sacale una foto a la pieza", { icon: "camera", ms: 1400 });
    var inp = $("#sl-q");
    setTimeout(function () {
      inp.value = ""; inp.placeholder = "Claude está mirando la foto…";
      var lab = inp.closest(".search"); var sp = FB.h('<span class="spinner" style="width:16px;height:16px;border-width:2px;color:var(--pine)"></span>'); lab.insertBefore(sp, inp);
      var cancel = function () { clearTimeout(t); sp.remove(); inp.placeholder = "Buscá o escaneá"; inp.removeEventListener("input", cancel); };
      inp.addEventListener("input", cancel);
      var t = setTimeout(function () { cancel(); inp.value = "martillo carpintero"; $('[data-act="clear-q"]').hidden = false; results(inp.value); }, 1800);
    }, 1500);
  }

  /* ---------------- El renglón: su «…» (00 · R2.14) ---------------- */
  function lineMenu(i) {
    var l = S.lines[i], p = l.free ? null : prod(l.pid);
    FB.menu({ title: label(l), subtitle: String(l.qty).replace(".", ",") + " " + (p ? p.unit : "un.") + " · " + (unitPrice(l) == null ? "sin precio" : FB.money(net(l))), items: [
      { icon: "hash", label: "Cantidad", sub: "Hoy " + FB.qty(l.qty, p ? p.unit : "un."), onClick: function () { askQty(i); } },
      l.disc ? { icon: "x", label: "Sacar el descuento", sub: String(l.disc).replace(".", ",") + " %", onClick: function () { var was = l.disc; l.disc = 0; renderAll(); FB.toast("Sacaste el descuento del renglón", { undo: function () { l.disc = was; renderAll(); } }); } } : null,
      { icon: "percent", label: l.disc ? "Cambiar el descuento" : "Descuento en este renglón", sub: "Hasta " + CAP + " %" + (FB.can("bigDiscount") ? ", o más con tu permiso" : ""), onClick: function () { discount(i); } },
      FB.can("manualPrice") && !l.free ? { icon: "pencil", label: l.manual != null ? "Cambiar el precio a mano" : "Poner precio a mano", onClick: function () { manualPrice(i); } } : null,
      FB.can("manualPrice") && l.manual != null ? { icon: "rotate-ccw", label: "Volver al precio calculado", sub: p.p ? FB.money(p.p) : "", onClick: function () { var was = l.manual; l.manual = null; renderAll(); FB.toast("Volvió al precio calculado", { undo: function () { l.manual = was; renderAll(); } }); } } : null,
      FB.can("margins") && p && !p.kind && p.c ? { icon: "badge-percent", label: "Cambiar márgenes", sub: "Hoy " + (p.m == null ? "sin margen" : p.m + " %"), onClick: function () { margins(i); } } : null,
      p && p.kind === "combo" ? { icon: "boxes", label: "Ver los componentes", onClick: function () { combo(p); } } : null,
      p && !p.kind ? { icon: "clipboard-list", label: "Tomar un pedido", sub: "Si no hay y el cliente lo encarga", net: true, onClick: function () { FB.toast("Tomar un pedido de " + FB.esc(p.desc) + ": la pantalla de Pedidos de clientes todavía no está en el celular", { icon: "info" }); } } : null,
      "sep",
      { icon: "trash-2", label: "Quitar", danger: true, onClick: function () { removeLine(i); } }
    ] });
  }
  function askQty(i) {
    var l = S.lines[i], p = l.free ? null : prod(l.pid), unit = p ? p.unit : "un.";
    FB.askQty({ title: "Cantidad", subtitle: label(l), icon: "hash", label: "Cuántos lleva", unit: unit, value: l.qty, ok: "Listo",
      help: unitPrice(l) == null ? "" : FB.money(unitPrice(l)) + " cada " + (unit === "un." ? "uno" : unit),
      parse: function (t) { var v = Number(String(t).replace(",", ".")); if (!t || isNaN(v) || v <= 0) return { error: "La cantidad va mayor que 0. Para sacarlo, «Quitar»" }; if (unit === "un." && v % 1) return { error: "Va un número entero" }; return { value: v }; },
      calc: function (r) { return r.error || unitPrice(l) == null ? "" : '<div class="calc-line">' + FB.icon("calculator", "icon-s") + "<span>" + String(r.value).replace(".", ",") + " × " + FB.money(unitPrice(l)) + " = <b>" + FB.money(Math.round(unitPrice(l) * r.value)) + "</b></span></div>"; },
      onOk: function (r, sh) { l.qty = r.value; sh.close("ok"); FB.vibrate(8); renderAll(); } });
  }
  function removeLine(i) {
    var l = S.lines[i], row = $$(".sl-line")[i];
    function go() { S.lines.splice(i, 1); renderAll(); FB.toast("Quitaste " + FB.esc(label(l)), { undo: function () { S.lines.splice(i, 0, l); renderAll(); } }); }
    if (row) { row.classList.add("leave-row"); setTimeout(go, 190); } else go();
  }
  function numSheet(o) {
    var s = FB.sheet({ title: o.title, subtitle: o.subtitle, icon: o.icon, body: '<div class="stack-lg">' + (o.pre || "") + '<div class="field"><label for="ns-v">' + o.label + '</label><div class="input-group lg">' + (o.prefix ? '<span class="affix">' + o.prefix + "</span>" : "") + '<input id="ns-v" class="input num" inputmode="decimal" autocomplete="off" value="' + (o.value || "") + '">' + (o.suffix ? '<span class="affix end">' + o.suffix + "</span>" : "") + '</div><div class="help">' + (o.help || "") + '</div><div class="error-text" hidden></div></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">' + o.ok + "</button>" });
    $$("[data-chip]", s.el).forEach(function (c) { c.addEventListener("click", function () { $("#ns-v", s.el).value = c.dataset.chip; }); });
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var v = parseFloat($("#ns-v", s.el).value.replace(/\./g, "").replace(",", ".")), err = o.check(v);
      var e = $(".error-text", s.el);
      if (err) { e.innerHTML = FB.icon("circle-alert", "icon-s") + err; e.hidden = false; $(".input-group", s.el).classList.add("is-invalid"); FB.decorate(e); return; }
      s.close("ok"); o.done(v);
    });
    return s;
  }
  function discount(i) {
    var l = i == null ? null : S.lines[i];
    numSheet({ title: l ? "Descuento en el renglón" : "Descuento sobre el total", subtitle: l ? label(l) : "Va como un renglón aparte de la cuenta", icon: "percent", label: "Porcentaje", suffix: "%", value: l ? (l.disc || "") : (S.totalDisc || ""), ok: "Aplicar",
      pre: '<div class="chips">' + [5, 10, 15].map(function (n) { return '<button class="chip" data-chip="' + n + '">' + n + " %</button>"; }).join("") + "</div>",
      help: "El tope es " + CAP + " %" + (FB.can("bigDiscount") ? "; vos podés pasarlo." : "."),
      check: function (v) { if (!(v > 0 && v < 100)) return "Va un porcentaje mayor que 0 y menor que 100, por ejemplo 10."; if (v > CAP && !FB.can("bigDiscount")) return "El tope es " + CAP + " %: para más, hace falta «Hacer descuentos sobre el tope»."; return ""; },
      done: function (v) { if (l) l.disc = v; else S.totalDisc = v; renderAll(); FB.toast("Descuento " + String(v).replace(".", ",") + " % aplicado", { ok: true }); } });
  }
  function manualPrice(i) {
    var l = S.lines[i];
    numSheet({ title: "Precio a mano", subtitle: label(l), icon: "pencil", label: "Precio de una unidad", prefix: "$", value: l.manual || "", ok: "Poner este precio", help: "No se redondea. Queda marcado «A mano».",
      check: function (v) { return v > 0 ? "" : "Va un precio mayor que 0, por ejemplo 6500."; }, done: function (v) { l.manual = Math.round(v); renderAll(); } });
  }
  function margins(i) {
    var l = S.lines[i], p = prod(l.pid);
    var body = '<div class="menu-list">' + D.QUICK.map(function (m) { var c = D.calc(p, m); return '<button class="menu-item" data-m="' + m + '"><span class="grow">' + m + ' %</span><b class="num">' + FB.money(c.price) + "</b></button>"; }).join("") + "</div>";
    var s = FB.sheet({ title: "Cambiar márgenes", subtitle: p.desc + " · hoy " + p.m + " %", icon: "badge-percent", body: body });
    $$("[data-m]", s.el).forEach(function (b) { b.addEventListener("click", function () { var was = { m: p.m, p: p.p }; p.m = +b.dataset.m; p.p = D.calc(p).price; s.close("ok"); renderAll(); FB.toast("Margen " + p.m + " %: ahora vale " + FB.money(p.p), { undo: function () { p.m = was.m; p.p = was.p; renderAll(); } }); }); });
  }
  function combo(p) {
    FB.sheet({ title: p.desc, subtitle: p.brand, icon: "boxes", body: '<div class="list">' + p.components.map(function (c) { return '<div class="item"><div class="main"><div class="t-row">' + FB.esc(c.desc) + '</div><div class="t-detail">' + c.brand + " · " + c.qty + ' un.</div></div><div class="end num">' + FB.money(c.price * c.qty) + "</div></div>"; }).join("") + '</div><div class="calc" style="margin-top:12px"><div class="line"><span>Por separado</span><span class="num">' + FB.money(30000) + '</span></div><div class="line"><span>Descuento del combo 10 %</span><span class="num">− 3.000</span></div><div class="line total"><span>El combo</span><span class="num">' + FB.money(p.p) + "</span></div></div>" });
  }

  /* ---------------- El cliente (R4) ---------------- */
  function pickClient() {
    var s = FB.sheet({ title: "Elegir un cliente", icon: "user-round", size: "tall", body: '<label class="search" for="pc-q">' + FB.icon("search", "icon") + '<input id="pc-q" placeholder="Nombre, teléfono o CUIT" autocomplete="off"></label><div class="list" style="margin-top:12px" data-l></div>',
      foot: '<button class="btn" data-a="new">' + FB.icon("user-plus", "icon-s") + "Cliente nuevo</button>" });
    function draw(t) {
      var list = D.CLIENTS.filter(function (c) { return !t || D.norm(c.name + c.phone).indexOf(D.norm(t)) >= 0; });
      $("[data-l]", s.el).innerHTML = list.length ? list.map(function (c) { return '<button class="item" data-c="' + c.id + '"><span class="avatar pine">' + c.name.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join("") + '</span><span class="main"><span class="t-row">' + FB.esc(c.name) + '</span><span class="t-detail">' + c.phone + (c.note ? " · " + c.note : "") + "</span></span>" + (c.debt ? '<span class="pill sm ' + (c.late ? "error" : "urgent") + '">Debe ' + FB.money(c.debt) + "</span>" : "") + "</button>"; }).join("") : '<div class="empty"><p>Nadie con «' + FB.esc(t) + '». Dalo de alta abajo.</p></div>';
      $$("[data-c]", s.el).forEach(function (b) { b.addEventListener("click", function () { S.client = D.CLIENTS.filter(function (c) { return c.id === b.dataset.c; })[0]; s.close("ok"); renderAll(); if (S.client.late) FB.toast("Atrasado: debe " + FB.money(S.client.debt) + ", lo más viejo es de hace " + S.client.late + " días", { icon: "triangle-alert" }); }); });
    }
    $("#pc-q", s.el).addEventListener("input", function () { draw(this.value); });
    $('[data-a="new"]', s.el).addEventListener("click", function () { s.close("pick"); setTimeout(newClient, 200); });
    draw("");
  }
  function newClient() {
    var s = FB.sheet({ title: "Cliente nuevo", subtitle: "Después se completa en Clientes", icon: "user-plus", body: '<div class="stack-lg"><div class="field"><label for="nc-n">Nombre</label><input id="nc-n" class="input" autocomplete="off" placeholder="Por ejemplo: Hugo Medina"><div class="error-text" hidden></div></div><div class="field"><label for="nc-t">Teléfono</label><input id="nc-t" class="input" inputmode="tel" placeholder="11 5555-0000"></div><div data-dup></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">Guardar y elegir</button>' });
    // 13 · R3.2 (R2.2): un posible repetido, por nombre o teléfono, sin acentos, mayúsculas ni espacios
    function key(t) { return D.norm(t).replace(/\s+/g, ""); }
    var dupShown = false;
    function save(force) {
      var n = $("#nc-n", s.el).value.trim(), t = $("#nc-t", s.el).value.trim();
      if (!n) { var e = $(".error-text", s.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + "Falta el nombre."; e.hidden = false; $("#nc-n", s.el).classList.add("is-invalid"); return; }
      var digits = t.replace(/\D/g, "");
      var dup = D.CLIENTS.filter(function (c) { return key(c.name) === key(n) || (digits && c.phone.replace(/\D/g, "") === digits); })[0];
      if (dup && !force && !dupShown) {
        dupShown = true;
        $("[data-dup]", s.el).innerHTML = '<div class="notice urgent fade-in">' + FB.icon("users", "icon") + '<div class="grow">Ya hay un cliente con ese ' + (key(dup.name) === key(n) ? "nombre" : "teléfono") + ": <b>" + FB.esc(dup.name) + "</b> · " + dup.phone +
          '<div class="actions" style="display:flex;gap:8px;margin-top:8px"><button class="btn sm" data-a="use">Usar este</button><button class="btn sm btn-plain" data-a="other">Es otro</button></div></div></div>';
        $('[data-a="use"]', s.el).addEventListener("click", function () { S.client = dup; s.close("ok"); renderAll(); FB.toast("Elegiste a " + FB.esc(dup.name), { ok: true }); });
        $('[data-a="other"]', s.el).addEventListener("click", function () { save(true); });
        return;
      }
      var c = { id: "new", name: n, phone: t || "sin teléfono" }; D.CLIENTS.push(c); S.client = c; s.close("ok"); renderAll(); FB.toast("Diste de alta a " + FB.esc(n) + " y quedó elegido", { ok: true });
    }
    $('[data-a="ok"]', s.el).addEventListener("click", function () { save(false); });
  }
  function collectAccount() {
    var c = S.client;
    FB.openCharge({ mode: "account", client: c, total: c.debt, onCharged: function (r) { c.debt = Math.max(0, c.debt - r.paid); if (!c.debt) c.late = 0; renderAll(); } });
  }

  /* ---------------- La venta: espera, caja, vaciar, «No llevó», presupuesto ---------------- */
  function snapshot() { return { lines: S.lines.slice(), client: S.client, totalDisc: S.totalDisc }; }
  function restore(x) { S.lines = x.lines; S.client = x.client; S.totalDisc = x.totalDisc; renderAll(); }
  function hold() {
    if (S.holds.length >= 5) { FB.toast("Ya hay 5 en espera: es el tope. Retomá o vaciá una", { icon: "circle-alert" }); return; }
    var t = totals(), x = snapshot();
    S.holds.push({ time: "11:41", who: FB.person().name, client: S.client, lines: S.lines.slice(), total: t.total });
    S.lines = []; S.client = null; S.totalDisc = 0; renderAll();
    FB.toast("Quedó en espera: la retomás desde «En espera»", { undo: function () { S.holds.pop(); restore(x); } });
  }
  function holdsSheet() {
    var all = S.holds;
    var body = (all.length ? '<div class="list">' + all.map(function (hd, i) {
      var n = hd.lines.length;
      return '<div class="item"><span class="tile muted">' + FB.icon("circle-pause", "icon") + '</span><div class="main"><div class="t-row">' + (hd.client ? FB.esc(hd.client.name) : "Sin cliente") + '</div><div class="t-detail">' + hd.time + " · " + FB.esc(hd.who) + " · " + n + (n === 1 ? " renglón" : " renglones") + "</div></div>" +
        '<div class="end"><b class="num">' + FB.money(hd.total) + '</b><button class="btn sm" data-r="' + i + '">Retomar</button></div></div>';
    }).join("") + "</div>" : '<div class="empty"><p>No hay ventas en espera en este celular.</p></div>') +
      (S.passed.length ? '<div class="section-title">Pasadas a la caja</div><div class="list">' + S.passed.map(function (hd) { return '<div class="item"><span class="tile">' + FB.icon("monitor-up", "icon") + '</span><div class="main"><div class="t-row">Pasada a la caja</div><div class="t-detail">' + hd.time + " · a " + hd.to + " · " + hd.lines.length + ' renglones</div></div><b class="num">' + FB.money(hd.total) + "</b></div>"; }).join("") + "</div>" : "") +
      '<p class="t-detail" style="margin:12px 4px 0">Son de este celular: hasta 5 a la vez.</p>';
    var s = FB.sheet({ title: "En espera", icon: "circle-pause", body: body });
    $$("[data-r]", s.el).forEach(function (b) { b.addEventListener("click", function () {
      var hd = S.holds.splice(+b.dataset.r, 1)[0];
      if (S.lines.length) S.holds.push({ time: "11:41", who: FB.person().name, client: S.client, lines: S.lines.slice(), total: totals().total });
      S.lines = hd.lines.map(function (l) { return Object.assign({}, l); }); S.client = hd.client; S.totalDisc = 0; S.last = null;
      s.close("ok"); renderAll(); FB.toast("Retomaste la venta de las " + hd.time + (S.holds.length > all.length - 1 ? "; la que tenías quedó en espera" : ""), { ok: true });
    }); });
  }
  function toRegister() {
    if (FB.offline()) return;
    function send(pc) {
      var x = snapshot(), t = totals();
      S.passed.push({ time: "11:41", to: pc, lines: S.lines.slice(), total: t.total });
      S.lines = []; S.client = null; S.totalDisc = 0; renderAll();
      FB.toast("Pasaste la venta a «" + pc + "»: queda en espera ahí", { ok: true, undo: function () { S.passed.pop(); restore(x); } });
    }
    if (S.pcs === "1") { send("Mostrador"); return; }
    FB.menu({ title: "¿A qué computadora?", subtitle: "Las que tienen Vender abierto", icon: "monitor-up", items: [
      { icon: "monitor", label: "Mostrador", sub: "Lucía Ferreyra · hace un momento", onClick: function () { send("Mostrador"); } },
      { icon: "monitor", label: "Depósito", sub: "Marcos Paz · hace 3 min", onClick: function () { send("Depósito"); } }
    ] });
  }
  function clear() {
    var x = snapshot(); S.lines = []; S.client = null; S.totalDisc = 0; renderAll();
    FB.toast("Vaciaste la venta", { undo: function () { restore(x); } });
  }
  function notSold() {
    var x = snapshot(), n = S.lines.length;
    S.lines = []; S.client = null; S.totalDisc = 0; renderAll();
    var s = FB.sheet({ title: "Anotado en «No llevó»", subtitle: n + (n === 1 ? " renglón" : " renglones") + ". ¿Por qué? Es opcional", icon: "ban", tone: "urgent",
      body: '<div class="menu-list">' + ["No había", "Precio", "No lo trabajamos", "Lo va a pensar"].map(function (m) { return '<button class="menu-item" data-m="' + m + '"><span class="grow">' + m + "</span></button>"; }).join("") + "</div>",
      foot: '<button class="btn btn-plain" data-close>Sin motivo</button>' });
    $$("[data-m]", s.el).forEach(function (b) { b.addEventListener("click", function () { s.close("ok"); FB.toast("«No llevó» · " + b.dataset.m, { ok: true, undo: function () { restore(x); } }); }); });
    if (FB.offline()) FB.toast("Sin conexión: queda guardado y sale al volver", { icon: "cloud-upload" });
  }
  function quote() {
    var s = FB.sheet({ title: "Guardar como presupuesto", subtitle: FB.money(totals().total) + " · sin recargos por medio", icon: "file-text",
      body: '<div class="field"><label for="qt-d">Vale por</label><div class="input-group"><input id="qt-d" class="input num" inputmode="numeric" value="7"><span class="affix end">días</span></div><div class="help" data-until>Hasta el 15/12/2026</div><div class="error-text" hidden></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">' + FB.icon("file-text", "icon-s") + "Guardar</button>" });
    var inp = $("#qt-d", s.el);
    inp.addEventListener("input", function () { var d = parseInt(inp.value, 10); $("[data-until]", s.el).textContent = d >= 1 ? "Hasta el " + (8 + d > 31 ? (8 + d - 31) + "/01/2027" : (8 + d) + "/12/2026") : "—"; });
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var d = parseInt(inp.value, 10);
      if (!(d >= 1) || String(d) !== inp.value.trim()) { var e = $(".error-text", s.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + "Va un número entero de días, desde 1."; e.hidden = false; FB.decorate(e); return; }
      var x = snapshot(); s.close("ok"); S.lines = []; S.client = null; S.totalDisc = 0; renderAll();
      FB.toast("Guardaste el presupuesto N.º 214", { ok: true, undo: function () { restore(x); } });
    });
  }
  function freeItem(desc, code) {
    var s = FB.sheet({ title: "Ítem libre", subtitle: code ? "El código " + code + " no es de ningún producto" : "Lo que no está en el catálogo", icon: "pencil",
      body: '<div class="stack-lg"><div class="field"><label for="fi-d">Descripción</label><input id="fi-d" class="input" value="' + FB.esc(desc || "") + '" placeholder="Por ejemplo: arandela de goma"><div class="error-text" data-e1 hidden></div></div>' +
        '<div class="field"><label for="fi-p">Precio</label><div class="input-group"><span class="affix">$</span><input id="fi-p" class="input num" inputmode="numeric" placeholder="0"></div><div class="error-text" data-e2 hidden></div></div>' +
        '<div class="field"><div class="label">IVA</div><div class="segmented block"><button class="is-selected">21 %</button><button>10,5 %</button></div></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">Agregar</button>' });
    $$(".segmented button", s.el).forEach(function (b) { b.addEventListener("click", function () { $$(".segmented button", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); }); });
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var d = $("#fi-d", s.el).value.trim(), p = parseInt($("#fi-p", s.el).value.replace(/\D/g, ""), 10), ok = true;
      $("[data-e1]", s.el).hidden = !!d; if (!d) { $("[data-e1]", s.el).textContent = "Falta la descripción."; ok = false; }
      $("[data-e2]", s.el).hidden = p > 0; if (!(p > 0)) { $("[data-e2]", s.el).textContent = "Va un precio mayor que 0."; ok = false; }
      if (!ok) return;
      S.last = null; S.lines.push({ free: { desc: d, price: p, vat: $(".segmented .is-selected", s.el).textContent }, qty: 1 }); freshIndex = S.lines.length - 1; s.close("ok"); renderAll();
    });
  }
  function moreMenu() {
    var has = S.lines.length > 0;
    var nh = S.holds.length + S.passed.length;
    FB.menu({ title: "La venta", items: [
      { icon: "circle-pause", label: "Dejar en espera", disabled: !has, onClick: hold },
      { icon: "circle-play", label: "Retomar", sub: nh ? nh + (nh === 1 ? " en espera o pasada" : " en espera o pasadas") : "No hay ninguna en espera", disabled: !nh, end: nh ? '<span class="count">' + nh + "</span>" : "", onClick: holdsSheet },
      { icon: "monitor-up", label: "Pasar a la caja", disabled: !has, net: true, onClick: toRegister },
      "sep",
      { icon: "pencil", label: "Ítem libre", onClick: function () { freeItem(""); } },
      { icon: "percent", label: S.totalDisc ? "Cambiar el descuento del total" : "Descuento sobre el total", disabled: !has, onClick: function () { discount(null); } },
      { icon: "file-text", label: "Guardar como presupuesto", disabled: !has || totals().missing > 0, net: true, onClick: quote },
      { icon: "ban", label: "No llevó", disabled: !has, onClick: notSold },
      S.client ? { icon: "user-x", label: "Sacar el cliente", sub: FB.esc(S.client.name), onClick: function () { var was = S.client; S.client = null; renderAll(); FB.toast("Sacaste a " + FB.esc(was.name) + " de la venta", { undo: function () { S.client = was; renderAll(); } }); } } : null,
      FB.can("collectAccounts") ? { icon: "hand-coins", label: "Cobrar cuenta", sub: S.client && S.client.debt ? FB.esc(S.client.name) + " debe " + FB.money(S.client.debt) : "Elegís a quién", onClick: function () { if (S.client && S.client.debt) collectAccount(); else pickClient(); } } : null,
      false ? { icon: showCosts ? "eye-off" : "eye", label: showCosts ? "Ocultar costos" : "Ver costos", onClick: function () { showCosts = !showCosts; try { sessionStorage.setItem("fb-v15-sale-costs", showCosts ? "1" : "0"); } catch (e) { /* nada */ } renderAll(); } } : null,
      "sep",
      { icon: "trash-2", label: "Vaciar", danger: true, disabled: !has, onClick: clear }
    ] });
  }
  function charge() {
    var t = totals();
    if (!S.lines.length || t.missing || t.total <= 0) return;
    FB.openCharge({ mode: "sale", total: t.total, totals: t, client: S.client, totalDisc: S.totalDisc, onCharged: function (r) {
      S.last = { time: "11:42", total: r.final, change: r.change, client: S.client, invoice: { type: r.invoiceA ? "A" : "B", number: "0003-00012458", status: "pendiente" } };
      S.lines = []; S.client = null; S.totalDisc = 0; renderAll();
      setTimeout(function () { if (S.last) { S.last.invoice.status = "emitida"; renderLast(); } }, 2600);
    } });
  }

  /* ---------------- Arranque ---------------- */
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    if (scenario === "noprice" && !S.client) S.lines[1].qty = 2;
    renderAll();
    var inp = $("#sl-q"), clr = $('[data-act="clear-q"]');
    inp.addEventListener("input", function () { clr.hidden = !inp.value; results(inp.value); });
    inp.addEventListener("focus", function () { if (inp.value) results(inp.value); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { var c = D.BARCODES[inp.value.trim()]; if (c) { inp.value = ""; clr.hidden = true; closeResults(); add(c); } } });
    clr.addEventListener("click", function (e) { e.preventDefault(); inp.value = ""; clr.hidden = true; closeResults(); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".sb-results") && !e.target.closest(".sb-find")) closeResults(); });
    $('[data-act="scan"]').addEventListener("click", scan);
    var pb = $('[data-act="photo"]');
    if (!(FB.ext.installed("duplicates-history") && FB.ext.installed("ai"))) pb.parentNode.removeChild(pb);   // 07 · R17.2, R17.3: sin las dos, no está
    else {
      if (S.ai === "off") { pb.classList.add("is-off"); pb.setAttribute("aria-label", "Buscar con una foto: la IA está apagada"); }
      pb.addEventListener("click", function (e) { e.preventDefault(); photoSearch(); });
    }
    $('[data-act="charge"]').addEventListener("click", charge);
    $('[data-act="explain"]').addEventListener("click", function () { if (S.lines.length) explainTotal("total"); });
    $('[data-act="more"]').addEventListener("click", moreMenu);
    FB.on(renderAll);
    FB.addState({ id: "sale", label: "La venta", value: scenario, options: [["built", "Armada · 6 renglones"], ["empty", "Vacía"], ["charged", "Recién cobrada"], ["noprice", "Con un renglón sin precio"], ["resumed", "Retomada (precio que cambió, a mano)"]], onChange: function (v) { FB.reloadWith("sale", v); } });
    FB.addState({ id: "client", label: "El cliente", value: q0.get("client") || "", options: [["", "Sin cliente"], ["rq", "Ramón Quiroga · cuenta atrasada"], ["oo", "Obras del Oeste SRL · CUIT, a favor"], ["gb", "Graciela Benítez"], ["lh", "Taller Los Hornos · cuenta corriente"]], onChange: function (v) { FB.reloadWith("client", v); } });
    FB.addState({ id: "hours", label: "Sin conexión", value: OVER ? "over" : "ok", options: [["ok", "Dentro del tope de horas"], ["over", "Pasado el tope de horas (24 h)"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.set("hours", v); u.searchParams.set("conn", v === "over" ? "limit" : "online"); location.href = u.toString(); } });
    FB.addState({ id: "pcs", label: "Computadoras con Vender abierto", value: S.pcs, options: [["2", "Dos: Mostrador y Depósito"], ["1", "Una: Mostrador"]], onChange: function (v) { S.pcs = v; } });
    FB.addState({ id: "ia", label: "Buscar con una foto (IA)", value: S.ai, options: [["on", "Prendida"], ["off", "Apagada en Administración"]], onChange: function (v) { S.ai = v; renderBar(); } });
    document.dispatchEvent(new CustomEvent("sale:ready"));
  });
})();
