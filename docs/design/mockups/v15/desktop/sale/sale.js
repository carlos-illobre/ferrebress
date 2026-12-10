/* Vender (10 · pantalla 1), con sus diálogos. Datos de mentira; las cuentas, como dicen las reglas
   (R3.1 a R3.8): el importe exacto, el redondeo una vez al paso de $ 1.000, sin redondear lo puesto a mano,
   el ítem libre ni el servicio. Lo usan también ../charge/ y ../send-invoice/, que abren encima. */
(function () {
  "use strict";
  var PH = "../../common/photos/";
  var STEP = 1000;

  /* ---------------- El catálogo de la maqueta ---------------- */
  var PRODUCTS = [
    { id: "hammer", code: "BAH-428", barcode: "7790001000017", desc: "Martillo carpintero 27 mm mango de fibra", brand: "Bahco", price: 24000, cost: 15000, unit: "un.", stock: 8, sector: "Pasillo 2 · Herramientas", photo: "hammer" },
    { id: "bit8", code: "EZ-HSS8", barcode: "7790001000024", desc: "Mecha acero rápido HSS 8 mm", brand: "Ezeta", price: 6000, cost: 3400, unit: "un.", stock: 34, sector: "Mostrador", photo: "drill-bit" },
    { id: "plugs", code: "FI-S8T", barcode: "7790001000031", desc: "Tarugos nylon S8 con tope × 100", brand: "Fischer", price: 6000, cost: 3500, unit: "un.", stock: 3, low: true, sector: "Pasillo 1 · Fijaciones", photo: "wall-plugs" },
    { id: "nails", code: "CL-PP2", barcode: "7790001000048", desc: "Clavos punta París 2\"", brand: "Acindar", price: 4000, cost: 2300, unit: "kg", stock: 12.5, sector: "Pasillo 1 · Granel", photo: "nails" },
    { id: "paint", code: "AL-LI4", barcode: "7790001000055", desc: "Látex interior blanco mate 4 L", brand: "Alba", price: 38000, cost: 24500, unit: "un.", stock: 5, reserved: 2, sector: "Pinturería", photo: "paint" },
    { id: "tape", code: "ST-5M", barcode: "7790001000062", desc: "Cinta métrica 5 m", brand: "Stanley", price: 11000, cost: 6800, unit: "un.", uncounted: true, sector: "Mostrador", photo: "measuring-tape" },
    { id: "pliers", code: "BAH-2678", barcode: "7790001000079", desc: "Pinza universal 8\"", brand: "Bahco", price: 19000, cost: 11800, unit: "un.", stock: 6, sector: "Pasillo 2 · Herramientas", photo: "pliers" },
    { id: "wrench", code: "BR-LC13", barcode: "7790001000086", desc: "Llave combinada 13 mm", brand: "Bremen", price: 7000, cost: 4100, unit: "un.", stock: 14, sector: "Pasillo 2 · Herramientas", photo: "combination-wrench" },
    { id: "bits", code: "TR-PH2", barcode: "7790001000093", desc: "Puntas Phillips PH2 × 10", brand: "Tramontina", price: 5000, cost: 2900, unit: "un.", stock: 22, sector: "Mostrador", photo: "screwdriver-bits" },
    { id: "screws", code: "FX-AP81", barcode: "7790001000109", desc: "Tornillos autoperforantes 8 × 1\" × 100", brand: "Fixser", price: 8000, cost: 4600, unit: "un.", stock: 40, sector: "Pasillo 1 · Fijaciones", photo: "screws" },
    { id: "lamp", code: "ML-12F", barcode: "7790001000116", desc: "Lámpara LED 12 W luz fría", brand: "Macroled", price: 3000, cost: 1700, unit: "un.", stock: 60, sector: "Electricidad", photo: "lamp" },
    { id: "kit", kind: "combo", code: "CB-0012", barcode: "", desc: "Kit canilla monocomando + 2 flexibles", brand: "Combo · 10 % menos", price: 27000, cost: 17600, unit: "un.", sector: "Sanitarios",
      components: [{ desc: "Canilla monocomando cocina", brand: "FV", qty: 1, price: 20000, stock: 4 }, { desc: "Flexible mallado 1/2\" × 40 cm", brand: "Hidro 3", qty: 2, price: 5000, stock: 10 }] },
    { id: "key", kind: "service", code: "SV-001", barcode: "", desc: "Copia de llave común", brand: "Servicio · lista propia", price: 3500, unit: "un." },
    { id: "holesaw", code: "EZ-SC32", barcode: "7790001000123", desc: "Sierra copa bimetálica 32 mm", brand: "Ezeta", price: 9000, cost: 5200, unit: "un.", stock: 2, discontinued: true, sector: "Pasillo 2 · Herramientas" },
    { id: "teflon", code: "SE-T34", barcode: "7790001000130", desc: "Cinta de teflón 3/4\" × 10 m", brand: "Sellador", price: null, cost: 800, unit: "un.", stock: 50, noPrice: true, sector: "Sanitarios" }
  ];
  var CLIENTS = [
    { id: "rq", name: "Ramón Quiroga", phone: "11 5555-0142", debt: 85000, account: true, limit: 150000, late: 47, doc: "DNI en la ficha" },
    { id: "oo", name: "Obras del Oeste SRL", phone: "221 555-0188", credit: 7000, discount: 5, account: true, limit: 300000, doc: "CUIT 30-11111111-8" },
    { id: "gb", name: "Graciela Benítez", phone: "11 5555-0177" },
    { id: "lh", name: "Taller Los Hornos", phone: "221 555-0131", debt: 12000, account: true, limit: 50000 },
    { id: "js", name: "Julián Sosa", phone: "11 5555-0109" }
  ];
  /* 00 · R12.2: lo que da una extensión no se ve si no está instalada. Lo instalado lo guarda el marco
     (estado «Extensiones instaladas»); acá se lee igual, porque estos datos se arman antes del marco. */
  function extOn(id) {
    var v = new URLSearchParams(location.search).get("ext"), L = null;
    try { L = JSON.parse(sessionStorage.getItem("fb-v15-ext")); } catch (e) { L = null; }
    if (v === "all") return true;
    if (v === "core") return false;
    if (v === "noai") return id !== "ai" && id !== "ai-readers";
    if (v && v.charAt(0) === "-") return v.slice(1).split(",").map(function (x) { return x.replace(/^-/, ""); }).indexOf(id) < 0;
    if (v) return v.split(",").indexOf(id) >= 0;
    return L ? L.indexOf(id) >= 0 : id !== "ai-readers";
  }
  if (!extOn("own-products")) PRODUCTS = PRODUCTS.filter(function (p) { return p.kind !== "service" && p.kind !== "combo"; });
  function prod(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }
  function norm(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

  /* ---------------- El estado de la venta ---------------- */
  var SCENARIOS = {
    built: function () { return [{ pid: "hammer", qty: 1 }, { pid: "plugs", qty: 5 }, { pid: "nails", qty: 0.35 }, { pid: "bit8", qty: 2, disc: 10 }, { pid: "key", qty: 2 }, { pid: "kit", qty: 1 }]; },
    empty: function () { return []; },
    charged: function () { return []; },
    noprice: function () { return [{ pid: "hammer", qty: 1 }, { pid: "teflon", qty: 2 }]; },
    resumed: function () { return [{ pid: "pliers", qty: 1, was: 17000 }, { pid: "screws", qty: 2 }, { free: { desc: "Arandela de goma suelta", price: 500, vat: "21 %" }, qty: 4 }, { pid: "wrench", qty: 1, manual: 6500 }]; }
  };
  var q0 = new URLSearchParams(location.search);
  var scenario = q0.get("sale") || (document.body.dataset.screen === "send-invoice" ? "charged" : "built");
  var S = {
    lines: (SCENARIOS[scenario] ? SCENARIOS[scenario]() : SCENARIOS.built()).filter(function (l) { return l.free || prod(l.pid); }),
    client: q0.get("client") ? CLIENTS.filter(function (c) { return c.id === q0.get("client"); })[0] || null : null,
    totalDisc: 0,
    holds: [
      { time: "10:42", who: "Lucía Ferreyra", client: null, lines: [{ pid: "lamp", qty: 4 }, { pid: "bits", qty: 1 }, { pid: "wrench", qty: 1 }], total: 24000 },
      { time: "11:05", who: "Tomás Rivas", passed: "Moto G54", client: CLIENTS[0], lines: [{ pid: "paint", qty: 1 }, { pid: "tape", qty: 1 }], total: 49000 }
    ],
    last: scenario === "charged" ? { time: "11:32", total: 27000, change: 3000, invoice: { type: "B", number: "0003-00012457", status: "emitida" }, client: null } : null,
    overLimitHours: q0.get("hours") === "over"
  };
  var undoStack = null;

  /* ---------------- Las cuentas (R3) ---------------- */
  function isFixed(l) { if (l.free || l.manual != null) return true; var p = prod(l.pid); return p.kind === "service"; }
  function listPrice(l) { if (l.free) return l.free.price; return prod(l.pid).price; }
  function unitPrice(l) {
    if (l.free) return l.free.price;
    var p = prod(l.pid);
    if (l.manual != null) return l.manual;
    if (p.noPrice) return null;
    var base = p.price;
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
    var rounding = rounded - rAfter;
    return { sum: sum, td: td, roundable: rAfter, fixed: fAfter, rounding: rounding, total: rounded + fAfter, missing: missing, count: S.lines.length };
  }
  FB_SALE_API();
  function FB_SALE_API() { window.SALE = { totals: totals, state: S, clients: CLIENTS, products: PRODUCTS, lineLabel: lineLabel, render: function () { renderAll(); }, charge: function () { charge(); } }; }

  /* ---------------- El marcado: cabecera y pantalla ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML =
    '<button class="btn sm btn-soft" data-act="holds" data-key="1"><i class="icon-s" data-icon="circle-pause"></i>En espera <span class="count" data-holds-count>2</span></button>' +
    '<button class="btn sm" data-act="resume-next" data-key="R" hidden><i class="icon-s" data-icon="undo-2"></i>Retomar la siguiente</button>' +
    '<button class="btn sm btn-dark" data-act="scan" data-key="E"><i class="icon-s" data-icon="scan-barcode"></i>Escanear</button>';
  var main = document.createElement("main"); main.id = "screen";
  /* 1.5: la tarea es la lista de lo que lleva el cliente y «Cobrar». El buscador arriba, grande; lo que
     se usa poco (ítem libre, descuento, pedido) en lila y chico; la explicación de cada cosa, detrás de un «?». */
  main.innerHTML =
    '<div class="sale">' +
    '<div class="sale-left">' +
    '  <div class="sale-search">' +
    '    <label class="search lg" for="sale-q"><i class="icon" data-icon="search"></i><input id="sale-q" data-key="B" placeholder="Buscá o escaneá un producto" autocomplete="off" spellcheck="false"><span class="copy-note" hidden></span><span class="hint">Enter</span><span data-photo-slot="#sale-q" data-photo-words="martillo carpintero"></span></label>' +   // 10 · R2.16: la foto la saca el celular vinculado
    '    <div class="results" role="listbox" aria-label="Resultados"></div>' +
    "  </div>" +
    '  <div class="sale-toolbar">' +
    '    <button class="btn sm btn-plain" data-act="free" data-key="I"><i class="icon-s" data-icon="pencil"></i>Ítem libre</button>' +
    '    <button class="btn sm btn-plain" data-act="discount" data-key="D"><i class="icon-s" data-icon="percent"></i>Descuento</button>' +
    '    <button class="btn sm btn-plain" data-act="order" data-key="T" data-online><i class="icon-s" data-icon="clipboard-list"></i>Tomar un pedido</button>' +
    '    <button class="help-q" data-help="#help-search" data-help-title="Buscar y agregar" aria-label="Cómo se busca">?</button>' +
    '    <span class="spacer"></span><span class="quiet" data-count-label></span>' +
    "  </div>" +
    '  <div class="last-wrap"></div>' +
    '  <div class="card lines"><div class="lines-head"><span>Lo que lleva</span><span>Cantidad</span><span class="r">Precio</span><span class="r">Importe</span><span class="costs-slot"></span></div><div class="lines-body"></div></div>' +
    "</div>" +
    '<aside class="card raised sale-right">' +
    '  <div class="client-block"></div>' +
    '  <div class="total-zone">' +
    '    <div class="account"></div>' +
    '    <div class="total-box"><div class="t-label">Total <button class="help-q" data-help="#help-total" data-help-title="El total" aria-label="Cómo se arma el total">?</button></div><div class="t-total" data-total></div></div>' +
    '  </div>' +
    '  <div class="charge-zone">' +
    '    <button class="btn btn-primary lg block charge-btn" data-act="charge" data-key="C"><span class="grow">Cobrar</span><span class="hint">Enter</span></button>' +
    '    <div class="why" role="status"></div>' +
    '    <div class="secondary">' +
    '      <button class="btn sm btn-plain" data-act="hold" data-key="S"><i class="icon-s" data-icon="circle-pause"></i>En espera</button>' +
    '      <button class="btn sm btn-plain" data-act="notsold" data-key="N"><i class="icon-s" data-icon="ban"></i>No llevó</button>' +
    '      <button class="btn sm btn-plain" data-act="quote" data-key="G" data-online><i class="icon-s" data-icon="file-text"></i>Presupuesto</button>' +
    '      <button class="btn sm btn-plain" data-act="clear" data-key="V"><i class="icon-s" data-icon="trash-2"></i>Vaciar</button>' +
    "    </div>" +
    "  </div>" +
    "</aside>" +
    "</div>" +
    '<template id="help-search"><p>Escribí parte del nombre, la marca o el código, o pasá el lector. <span class="key-only"><b>↑ ↓</b> eligen y <b>Enter</b> agrega.</span><span class="mouse-only">Tocá uno para agregarlo.</span></p><p class="key-only">Con el buscador vacío, <b>↑ ↓</b> recorren lo que lleva y <b>Enter</b> cobra.</p><p><b>Ítem libre:</b> algo sin código, con su precio y su IVA; no mueve stock.</p></template>' +
    '<template id="help-total"><p>La suma de los renglones, menos el descuento sobre el total, más el redondeo al paso de $ 1.000.</p><p>El recargo o el descuento por medio de pago se ve al cobrar. Tocá cada número para ver su cuenta.</p></template>' +
    '<template id="help-charge"><p>Sin elegir nada más, se cobra <b>en efectivo</b> por todo el total.</p><p>Para otro medio, para repartir entre varios o para la factura A, se elige al cobrar.</p></template>' +
    '<template id="help-costs"><p>El costo y el margen de cada renglón. Los ve quien tiene «Ver costos»; quedan guardados hasta que los muestres.</p></template>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Dibujar ---------------- */
  var $, $$, FB;
  function lineLabel(l) { return l.free ? l.free.desc : prod(l.pid).desc; }
  var showCosts = true;   // 10 · R2.3: el costo y el margen se ven u ocultan con el ojo de arriba, el de toda la aplicación (sin ojo propio)
  function canCosts() { return FB.can("costs") && showCosts; }
  function flagsOf(l) {
    var out = [];
    if (l.free) { out.push('<span class="pill">Ítem libre</span>'); return out.join(""); }
    var p = prod(l.pid);
    if (p.kind === "service") out.push('<span class="pill pine">Servicio</span>');
    if (p.kind === "combo") out.push('<button class="pill pine" data-act="combo">' + FB.icon(l.open ? "chevron-up" : "chevron-down", "icon-s") + (l.open ? "Ocultar componentes" : "Ver componentes") + "</button>");
    if (p.discontinued) out.push('<span class="pill urgent">Dado de baja: último precio</span>');
    if (p.kind === "combo") { p.components.forEach(function (c) { if (c.qty * l.qty > c.stock) out.push('<span class="pill urgent">De ' + c.desc.split(" ")[0].toLowerCase() + " hay " + c.stock + "</span>"); }); }
    else if (p.kind !== "service" && !p.uncounted) {
      var avail = (p.stock || 0) - (p.reserved || 0);
      if (l.qty > p.stock) out.push('<span class="pill urgent">' + FB.icon("triangle-alert", "icon-s") + "Hay " + FB.qty(p.stock, p.unit) + "</span>");
      else if (p.reserved && l.qty > avail) out.push('<span class="pill urgent">' + p.reserved + " están apartadas para un pedido</span>");
    }
    if (l.manual != null) {
      out.push('<span class="pill action">Precio a mano</span>');
      if (p.cost && l.manual < p.cost) out.push('<span class="pill error">Por debajo del costo</span>');
    }
    if (l.was && l.manual == null) out.push('<span class="pill urgent">El precio cambió desde que se dejó en espera</span>');
    return out.join("");
  }
  function renderLines() {
    var body = $(".lines-body");
    var marked = FB.marked(); var markedIdx = marked && marked.classList.contains("line") ? +marked.dataset.i : -1;
    if (!S.lines.length) {
      body.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("scan-barcode", "icon-xl") + '</div><div class="t-section">Buscá o escaneá un producto</div><p>El buscador ya está listo.</p></div>';
    } else {
      body.innerHTML = S.lines.map(function (l, i) {
        var p = l.free ? null : prod(l.pid);
        var u = unitPrice(l), lp = listPrice(l);
        var thumb = l.free ? '<span class="thumb">' + FB.icon("pencil", "icon") + "</span>" : p.photo ? '<span class="thumb"><img src="' + PH + p.photo + '.webp" alt=""></span>' : '<span class="thumb">' + FB.icon(p.kind === "service" ? "key" in window.ICONS ? "key" : "hand" : p.kind === "combo" ? "boxes" : "package", "icon") + "</span>";
        var meta = l.free ? "Sin código · no mueve stock" : p.brand + " · " + p.code + (p.sector ? " · " + p.sector : "");
        var priceHtml;
        if (u == null) {
          priceHtml = '<div class="nopr">' + (FB.can("manualPrice") || FB.can("margins") ? '<button class="btn sm" data-act="price">Poner precio</button>' : '<span class="pill error">Sin precio</span>') + "</div>";
        } else {
          var sub = "";
          if (l.manual != null) sub = '<small>Calculado ' + FB.money(lp) + "</small>";
          else if (l.was) sub = '<small class="strike">' + FB.money(l.was) + "</small>";
          else if (S.client && S.client.discount && p && p.kind !== "service") sub = '<small><span class="strike">' + FB.money(lp) + "</span> · cliente − " + S.client.discount + " %</small>";
          else if (canCosts() && p && p.cost && p.kind !== "service") sub = '<small class="cost fade-in">Costo ' + FB.money(p.cost) + " · " + Math.round((lp / p.cost - 1) * 100) + " %</small>";
          priceHtml = '<span class="p num">' + FB.money(u) + "</span>" + sub;
        }
        var qtyStep = (p && p.unit === "kg") ? "0.01" : (p && (p.unit === "m" || p.unit === "L")) ? "0.1" : "1";
        var unit = l.free ? "un." : p.unit;
        var qtyStr = String(l.qty).replace(".", ",");
        var components = (p && p.kind === "combo" && l.open) ? '<div class="components fade-in">' + p.components.map(function (c) { return "<div><span>" + c.qty * l.qty + " × " + c.desc + " · " + c.brand + '</span><span class="num">Hay ' + c.stock + " un.</span></div>"; }).join("") + "</div>" : "";
        var discRow = l.disc ? '<div class="sub"><span>Descuento ' + String(l.disc).replace(".", ",") + ' %</span><span class="num">− ' + FB.money(lineDisc(l)).replace("$ ", "$ ") + '<button data-act="drop-disc" aria-label="Quitar el descuento">' + FB.icon("x", "icon-s") + "</button></span></div>" : "";
        var vat = l.free ? '<select class="select vat" data-act="vat" aria-label="IVA"><option' + (l.free.vat === "21 %" ? " selected" : "") + ">21 %</option><option" + (l.free.vat === "10,5 %" ? " selected" : "") + ">10,5 %</option><option" + (l.free.vat === "27 %" ? " selected" : "") + ">27 %</option></select>" : "";
        return '<div class="line' + (i === markedIdx ? " is-marked" : "") + (l.fresh ? " enter-row flash-ok" : "") + '" data-row data-i="' + i + '">' +
          '<div class="line-main">' +
          '<div class="prod">' + thumb + '<div class="txt"><div class="name"><span class="tx">' + FB.esc(lineLabel(l)) + "</span>" + vat + '</div><div class="meta">' + FB.esc(meta) + '</div><div class="flags">' + flagsOf(l) + "</div></div></div>" +
          '<div class="qty-col"><div class="qty' + (l.qtyError ? " is-invalid" : "") + '"><button data-act="minus" tabindex="-1" aria-label="Uno menos">' + FB.icon("minus", "icon-s") + '</button><input data-act="qty" inputmode="decimal" value="' + qtyStr + '" data-step="' + qtyStep + '" aria-label="Cantidad"><span class="unit">' + unit + '</span><button data-act="plus" tabindex="-1" aria-label="Uno más">' + FB.icon("plus", "icon-s") + "</button></div>" + (l.qtyError ? '<div class="qty-error">' + l.qtyError + "</div>" : "") + "</div>" +
          '<div class="price">' + priceHtml + "</div>" +
          '<div class="amount">' + (u == null ? '<span class="t-muted">—</span>' : '<span class="explain num" data-act="explain-line">' + FB.money(net(l)) + "</span>") + "</div>" +
          '<button class="btn btn-plain btn-icon sm" data-act="line-menu" aria-label="Más acciones del renglón">' + FB.icon("ellipsis", "icon") + "</button>" +
          "</div>" + discRow + components + "</div>";
      }).join("");
      S.lines.forEach(function (l) { delete l.fresh; });
    }
    var t = totals();
    $("[data-count-label]").innerHTML = S.lines.length ? S.lines.length + " renglón" + (S.lines.length === 1 ? "" : "es") : "";
    var slot = $(".costs-slot");
    if (slot) slot.innerHTML = false ? '<button class="cost-eye' + (showCosts ? " is-on" : "") + '" data-act="costs" aria-pressed="' + showCosts + '" data-tip="' + (showCosts ? "Ocultar" : "Ver") + ' costos" aria-label="' + (showCosts ? "Ocultar" : "Ver") + ' el costo y el margen">' + FB.icon(showCosts ? "eye-off" : "eye", "icon-s") + "</button>" : "";
  }
  function renderAccount() {
    var t = totals();
    var rows = [];
    rows.push('<div class="acc-line"><span>Suma</span><span class="v num explain" data-act="explain-sum">' + FB.money(t.sum) + "</span></div>");
    if (t.td) rows.push('<div class="acc-line discount"><span>Descuento ' + String(S.totalDisc).replace(".", ",") + ' % <button class="link" data-act="drop-total-disc" style="font-size:13px">Quitar</button></span><span class="v num">− ' + FB.money(t.td).slice(2) + "</span></div>");
    if (t.rounding) rows.push('<div class="acc-line"><span>Redondeo</span><span class="v num explain" data-act="explain-round">' + FB.money(t.rounding) + "</span></div>");
    if (!t.count) rows = [];
    $(".account").innerHTML = rows.join("");
    var tot = $("[data-total]"), prev = +(tot.dataset.v || 0);
    tot.innerHTML = '<span class="' + (t.total > prev ? "roll-up" : t.total < prev ? "roll-down" : "") + '">' + FB.moneyHtml(t.total) + "</span>";
    tot.dataset.v = t.total;
    tot.classList.toggle("explain", t.count > 0);
    // Cobrar: no se puede vacía, en $ 0 ni con un renglón sin precio (R2.7, R2.14)
    var btn = $('[data-act="charge"]'), why = $(".why");
    var reason = "";
    if (!t.count) reason = "Agregá algo a la venta para cobrar";
    else if (t.missing) reason = t.missing === 1 ? "Un renglón no tiene precio: ponéselo o quitalo" : t.missing + " renglones no tienen precio";
    else if (t.total <= 0) reason = "Una venta en $ 0 no se cobra: para regalar o sacar mercadería se ajusta el stock";
    else if (S.overLimitHours) reason = "Pasaron 24 horas sin conexión: para cobrar hace falta internet";
    btn.disabled = !!reason;
    $(".grow", btn).textContent = "Cobrar";
    why.innerHTML = reason ? FB.icon("circle-alert", "icon-s") + "<span>" + reason + "</span>" : '<span class="quiet">En efectivo, de una</span> <button class="help-q" data-help="#help-charge" data-help-title="Cobrar" aria-label="Cómo se cobra">?</button>';
    why.classList.toggle("is-reason", !!reason);
    var empty = !t.count;
    ["hold", "notsold", "quote", "clear", "discount"].forEach(function (a) { var b = $('[data-act="' + a + '"]'); if (b) b.disabled = empty || (b.hasAttribute("data-online") && FB.offline()); });
    $$("[data-online]").forEach(function (b) { if (FB.offline()) { b.disabled = true; b.title = "Necesita conexión"; } });
  }
  function renderClient() {
    var c = S.client, box = $(".client-block");
    if (!c) {
      box.innerHTML = '<div class="client-row"><button class="client-pick" data-act="client" data-key="L">' + FB.icon("user-plus", "icon-s") + '<span class="grow">Elegir un cliente</span></button><button class="help-q" data-help="Es opcional. Hace falta para la cuenta corriente, para su descuento o para una factura A." data-help-title="El cliente" aria-label="Para qué el cliente">?</button></div>';
      return;
    }
    var pills = [];
    // 13 · R5.6: atrasado, una sola marca con la deuda y lo más viejo
    if (c.debt && c.late) pills.push('<span class="pill error">Atrasado: debe ' + FB.money(c.debt) + ", lo más viejo es de hace " + c.late + " días</span>");
    else if (c.debt) pills.push('<span class="pill urgent">Debe ' + FB.money(c.debt) + "</span>");
    if (c.credit) pills.push('<span class="pill success">A favor ' + FB.money(c.credit) + "</span>");
    if (!c.debt && !c.credit) pills.push('<span class="pill">Al día</span>');
    if (c.account && c.limit) pills.push('<span class="pill">Le quedan ' + FB.money(c.limit - (c.debt || 0)) + " hasta el límite</span>");
    if (c.discount) pills.push('<span class="pill pine">Su descuento: ' + c.discount + " %</span>");
    box.innerHTML = '<div class="client-card fade-in"><div class="top"><span class="avatar pine">' + c.name.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join("") + '</span><div class="grow"><div class="t-row">' + FB.esc(c.name) + '</div><div class="t-detail">' + c.phone + "</div></div>" +
      '<button class="btn btn-plain btn-icon sm" data-act="client" data-key="L" aria-label="Cambiar el cliente">' + FB.icon("pencil", "icon-s") + '</button><button class="btn btn-plain btn-icon sm" data-act="drop-client" data-key="2" aria-label="Sacar el cliente">' + FB.icon("x", "icon-s") + "</button></div>" +
      '<div class="pills">' + pills.join("") + "</div>" +
      (c.debt && FB.can("collectAccounts") ? '<div class="acts"><button class="btn sm" data-act="collect" data-key="U">' + FB.icon("hand-coins", "icon-s") + "Cobrar cuenta</button></div>" : "") + "</div>";
  }
  function renderLast() {
    var w = $(".last-wrap"); var L = S.last;
    if (!L) { w.innerHTML = ""; return; }
    var inv = L.invoice;
    var st = inv.status === "emitida" ? '<span class="pill success">Factura ' + inv.type + " " + inv.number + " · emitida</span>" : inv.status === "pendiente" ? '<span class="pill urgent"><span class="spinner" style="width:10px;height:10px;border-width:2px"></span>Factura ' + inv.type + " · pendiente</span>" : '<span class="pill error">Factura rechazada</span>';
    var slim = S.lines.length > 0;
    w.innerHTML = '<div class="card last-sale' + (slim ? " slim" : " fade-in") + '"><span class="ok"><svg class="' + (slim ? "icon-s" : "icon") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>' +
      '<div class="grow">' + (slim ? '<span class="t-detail"><b style="color:var(--ink)">Última venta</b> · ' + L.time + " · " + FB.money(L.total) + "</span> " + st :
        '<div class="t-row">Venta cobrada · ' + L.time + (L.client ? " · " + FB.esc(L.client.name) : "") + '</div><div style="display:flex;gap:8px;align-items:center;margin-top:4px;flex-wrap:wrap"><span class="t-detail">Total <b class="num" style="color:var(--ink)">' + FB.money(L.total) + "</b>" + (L.change ? " · Vuelto <b class='num' style='color:var(--ink)'>" + FB.money(L.change) + "</b>" : "") + "</span>" + st + "</div>") + "</div>" +
      '<button class="btn sm" data-act="send-invoice" data-key="F" data-online>' + FB.icon("send", "icon-s") + "Mandar la factura</button></div>";
    if (FB.offline()) { var b = $('[data-act="send-invoice"]', w); b.disabled = true; b.title = "Necesita conexión"; }
  }
  function renderAll() { renderLines(); renderAccount(); renderClient(); renderLast(); $("[data-holds-count]").textContent = S.holds.length; $('[data-act="resume-next"]').disabled = !S.holds.length; }

  /* ---------------- Buscar y agregar (R2.1, R2.2) ---------------- */
  var searchTimer = null, resultsList = null;
  function search(q) {
    q = norm(q.trim());
    if (!q) return [];
    var words = q.split(/\s+/);
    return PRODUCTS.filter(function (p) {
      if (p.barcode && p.barcode === q) return true;
      var hay = norm(p.desc + " " + p.brand + " " + p.code);
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    }).slice(0, 6);
  }
  function renderResults() {
    var box = $(".results"), input = $("#sale-q"), q = input.value;
    var found = search(q);
    if (!q.trim()) { box.classList.remove("is-open"); return; }
    if (/^\d{8,}$/.test(q.trim()) && !found.length) { box.classList.remove("is-open"); return; }
    box.innerHTML = (found.length ? found.map(function (p) {
      var marks = [];
      if (p.kind === "service") marks.push('<span class="pill pine">Servicio</span>');
      else if (p.kind === "combo") marks.push('<span class="pill pine">Combo</span>');
      else if (p.uncounted) marks.push('<span class="pill">Sin contar</span>');
      else {
        marks.push('<span class="pill ' + (p.low ? "urgent" : "success") + '">' + FB.qty(p.stock, p.unit) + "</span>");
        if (p.reserved) marks.push('<span class="pill">' + p.reserved + " apartados</span>");
        if (p.low) marks.push('<span class="pill urgent">Stock bajo</span>');
      }
      if (p.discontinued) marks.push('<span class="pill urgent">Dado de baja</span>');
      return '<div class="result" data-row data-pid="' + p.id + '" role="option">' +
        (p.photo ? '<span class="thumb"><img src="' + PH + p.photo + '.webp" alt=""></span>' : '<span class="thumb">' + FB.icon(p.kind === "combo" ? "boxes" : p.kind === "service" ? "hand" : "package", "icon") + "</span>") +
        '<div style="min-width:0"><div class="name">' + FB.esc(p.desc) + '</div><div class="meta">' + p.brand + " · " + p.code + (p.sector ? " · " + p.sector : "") + "</div></div>" +
        '<div class="marks">' + marks.join("") + '</div><div class="price">' + (p.noPrice ? '<span class="pill error">Sin precio</span>' : FB.money(p.price)) + (p.unit === "kg" ? '<div class="t-detail" style="font-weight:600">el kg</div>' : "") + "</div></div>";
    }).join("") : '<div class="results-empty">' + FB.icon("search", "icon") + "<span>No hay productos con «" + FB.esc(q) + "». Probá con otra palabra, o vendelo como <button class='link' data-act='free'>ítem libre</button>.</span></div>") +
      '<div class="results-foot key-only"><span><span class="hint">↑ ↓</span> elegir</span><span><span class="hint">Enter</span> agregar</span><span><span class="hint">Alt T</span> tomar un pedido del elegido</span><span><span class="hint">Esc</span> cerrar</span></div>';
    box.classList.add("is-open");
    var first = $(".result", box);
    if (first) FB.mark(first, resultsList);
  }
  function closeResults() { $(".results").classList.remove("is-open"); if (FB.marked() && FB.marked().classList.contains("result")) FB.clearMark(); }
  function addProduct(pid, qty) {
    if (S.overLimitHours) { FB.toast("Pasaron 24 horas sin conexión: se puede mirar, no cambiar la venta", { icon: "wifi-off" }); return; }
    var existing = S.lines.filter(function (l) { return l.pid === pid; })[0];
    if (existing) { existing.qty = Math.round((existing.qty + (qty || 1)) * 100) / 100; existing.fresh = true; S.lines.splice(S.lines.indexOf(existing), 1); S.lines.push(existing); }
    else S.lines.push({ pid: pid, qty: qty || 1, fresh: true });
    var input = $("#sale-q"); input.value = ""; closeResults(); input.focus();
    renderAll();
    var body = $(".lines-body"); body.scrollTop = body.scrollHeight;
  }
  function unknownCode(code) {
    var body = '<p class="t-body" style="margin:0">Leíste <b class="num">' + code + "</b>. La venta sigue como estaba; elegí qué hacer o cerrá y seguí leyendo.</p>" +
      '<div style="display:grid;gap:8px"><button class="btn" data-a="free" data-key="I" style="justify-content:flex-start">' + FB.icon("pencil", "icon") + '<span class="grow">Vender como ítem libre<span class="t-detail" style="display:block;font-weight:500">Con una descripción y un precio. No mueve stock.</span></span></button>' +
      (FB.can("editProducts") ? '<button class="btn" data-a="assign" data-key="P" style="justify-content:flex-start" data-online>' + FB.icon("link", "icon") + '<span class="grow">Cargárselo a un producto<span class="t-detail" style="display:block;font-weight:500">Lo buscás, le queda guardado el código y se agrega a la venta.</span></span></button>' : "") + "</div>";
    var d = FB.dialog({ size: "sm", icon: "scan-barcode", tone: "urgent", title: "Ese código no es de ningún producto", body: body, foot: '<span class="spacer"></span><button class="btn" data-close>Cerrar <span class="hint">Esc</span></button>' });
    FB.$('[data-a="free"]', d.el).addEventListener("click", function () { d.close(); freeItem(); });
    var as = FB.$('[data-a="assign"]', d.el);
    if (as) as.addEventListener("click", function () {
      d.body.innerHTML = '<div class="field"><label for="as-q">¿De qué producto es?</label><label class="search"><i class="icon" data-icon="search"></i><input id="as-q" placeholder="Buscalo como en el catálogo" autocomplete="off"></label></div><div class="as-res" style="display:grid;gap:2px"></div>';
      FB.decorate(d.body);
      var inp = FB.$("#as-q", d.el); inp.focus();
      var list = FB.list(FB.$(".as-res", d.el), { rows: ".pick-row", input: inp, onEnter: function (el) { el.click(); } });
      inp.addEventListener("input", function () {
        var res = search(inp.value);
        FB.$(".as-res", d.el).innerHTML = res.map(function (p) { return '<div class="pick-row" data-pid="' + p.id + '"><span class="t-row">' + FB.esc(p.desc) + '</span><span class="num">' + (p.price ? FB.money(p.price) : "") + '</span><span class="t-detail">' + p.brand + " · " + p.code + "</span></div>"; }).join("");
        FB.$$(".pick-row", d.el).forEach(function (r) { r.addEventListener("click", function () { var p = prod(r.dataset.pid); p.barcode = code; d.close(); addProduct(p.id); FB.toast("Le cargaste el código a «" + p.desc + "»", { ok: true }); }); });
        var f = FB.$(".pick-row", d.el); if (f) FB.mark(f, list);
      });
    });
  }

  /* ---------------- Diálogos de la venta ---------------- */
  function targetLine() {
    var m = FB.marked();
    if (m && m.classList.contains("line")) return +m.dataset.i;
    return S.lines.length ? S.lines.length - 1 : -1;
  }
  function freeItem() {
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<div class="field"><label for="fi-desc">Descripción</label><input id="fi-desc" class="input" placeholder="Por ejemplo: Arandela de goma suelta"><div class="error-text" data-err="desc" hidden></div></div>' +
      '<div style="display:grid;grid-template-columns:1fr 120px;gap:12px"><div class="field"><label for="fi-price">Precio de una unidad</label><div class="input-group"><span class="affix">$</span><input id="fi-price" class="input num" inputmode="numeric" placeholder="0"></div><div class="error-text" data-err="price" hidden></div></div>' +
      '<div class="field"><label for="fi-qty">Cantidad</label><div class="input-group"><input id="fi-qty" class="input num" value="1" inputmode="numeric"><span class="affix end">un.</span></div></div></div>' +
      '<div class="field"><div class="label">IVA</div><div class="segmented" data-vat><button class="is-selected">21 %</button><button>10,5 %</button><button>27 %</button></div></div>' +
      '<div class="notice info">' + FB.icon("info", "icon") + '<span class="grow">No mueve stock y su precio no se redondea. Queda en Catálogo → Ítems libres para que alguien vea qué falta en las listas.</span></div></div>');
    var d = FB.dialog({ size: "sm", icon: "pencil", title: "Ítem libre", subtitle: "Lo que no está en el catálogo", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Agregar a la venta <span class="hint">Enter</span></button>' });
    FB.$$("[data-vat] button", d.el).forEach(function (b) { b.addEventListener("click", function () { FB.$$("[data-vat] button", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); }); });
    function ok() {
      var desc = FB.$("#fi-desc", d.el), price = FB.$("#fi-price", d.el), q = FB.$("#fi-qty", d.el);
      var pv = parseInt(price.value.replace(/\D/g, ""), 10), bad = false;
      FB.$$(".error-text", d.el).forEach(function (e) { e.hidden = true; }); [desc, price.parentNode].forEach(function (x) { x.classList.remove("is-invalid"); });
      if (!desc.value.trim()) { show("desc", "Falta la descripción"); desc.classList.add("is-invalid"); bad = true; }
      if (!pv) { show("price", "Falta el precio"); price.parentNode.classList.add("is-invalid"); bad = true; }
      if (bad) return;
      S.lines.push({ free: { desc: desc.value.trim(), price: pv, vat: FB.$("[data-vat] .is-selected", d.el).textContent }, qty: Math.max(1, parseInt(q.value, 10) || 1), fresh: true });
      d.close(); renderAll(); $("#sale-q").focus();
    }
    function show(k, msg) { var e = FB.$('[data-err="' + k + '"]', d.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + msg; e.hidden = false; }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  }
  function discountDialog() {
    if (!S.lines.length) return;
    var i = targetLine(), l = S.lines[i];
    var tope = 10, canOver = FB.can("discountOverCap");
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<div class="field"><div class="label">Sobre qué</div><div class="segmented block" data-target><button data-t="line" class="is-selected">El renglón</button><button data-t="total">Todo el total</button></div><div class="help" data-target-help></div></div>' +
      '<div class="field"><label for="dc-pct">Porcentaje</label><div class="input-group" style="width:160px"><input id="dc-pct" class="input num" inputmode="decimal" placeholder="10"><span class="affix end">%</span></div><div class="error-text" hidden></div><div class="help">Hasta ' + tope + " % lo hace cualquiera que vende" + (canOver ? "; más, lo podés hacer vos y queda anotado." : ". Para más hace falta «Hacer descuentos sobre el tope».") + "</div></div>" +
      '<div class="notice" data-preview hidden></div></div>');
    var d = FB.dialog({ size: "sm", icon: "percent", title: "Descuento", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Aplicar <span class="hint">Enter</span></button>' });
    var target = "line";
    function help() { FB.$("[data-target-help]", d.el).textContent = target === "line" ? "«" + lineLabel(l) + "», " + FB.money(gross(l)) : "La suma de los " + S.lines.length + " renglones, " + FB.money(totals().sum); }
    help();
    FB.$$("[data-target] button", d.el).forEach(function (b) { b.addEventListener("click", function () { target = b.dataset.t; FB.$$("[data-target] button", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); help(); preview(); FB.$("#dc-pct", d.el).focus(); }); });
    var inp = FB.$("#dc-pct", d.el);
    function parse() { var v = inp.value.replace(",", ".").trim(); return v === "" ? NaN : Number(v); }
    function validate() {
      var v = parse(), err = "";
      if (isNaN(v) || v <= 0 || v >= 100 || !/^\d+([.,]\d{1,2})?$/.test(inp.value.trim())) err = "Va un porcentaje mayor que 0 y menor que 100, con hasta dos decimales.";
      else if (v > tope && !canOver) err = "El tope es " + tope + " %. Para más hace falta «Hacer descuentos sobre el tope».";
      return err;
    }
    function preview() {
      var v = parse(), p = FB.$("[data-preview]", d.el);
      if (isNaN(v) || validate()) { p.hidden = true; return; }
      var base = target === "line" ? gross(l) : totals().sum;
      p.hidden = false; p.className = "notice " + (v > tope ? "urgent" : "info");
      p.innerHTML = FB.icon(v > tope ? "triangle-alert" : "info", "icon") + '<span class="grow">Descuento ' + inp.value + " %: <b>− " + FB.money(Math.round(base * v / 100)).slice(2) + "</b>" + (v > tope ? ". Está sobre el tope: queda anotado en Quién hizo qué." : "") + "</span>";
    }
    inp.addEventListener("input", function () { FB.$(".error-text", d.el).hidden = true; inp.parentNode.classList.remove("is-invalid"); preview(); });
    function ok() {
      var err = validate();
      if (err) { var e = FB.$(".error-text", d.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + err; e.hidden = false; inp.parentNode.classList.add("is-invalid"); return; }
      if (target === "line") l.disc = parse(); else S.totalDisc = parse();
      d.close(); renderAll();
    }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  }
  function manualPrice(i) {
    var l = S.lines[i]; if (!l || l.free) return;
    var p = prod(l.pid);
    if (p.kind === "service") { FB.toast("El precio de un servicio sale de la lista propia", { icon: "info" }); return; }
    if (!FB.can("manualPrice")) { if (FB.can("margins") && p.cost) return marginDialog(i); FB.toast("Hace falta «Poner precio a mano» para cambiar el precio", { icon: "lock" }); return; }
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<dl class="facts"><dt>Producto</dt><dd>' + FB.esc(p.desc) + "</dd><dt>Precio calculado</dt><dd class='num'>" + (p.price ? FB.money(p.price) : "Sin precio") + "</dd>" + (FB.can("costs") ? "<dt>Costo</dt><dd class='num'>" + FB.money(p.cost) + "</dd>" : "") + "</dl>" +
      '<div class="field"><label for="mp-price">Precio para esta venta</label><div class="input-group lg" style="width:220px"><span class="affix">$</span><input id="mp-price" class="input num" inputmode="numeric" value="' + (l.manual != null ? l.manual : "") + '"></div><div class="help">Solo para esta venta: el precio del producto no cambia. No se redondea.</div></div>' +
      '<div class="notice error" data-below hidden>' + FB.icon("triangle-alert", "icon") + '<span class="grow">Por debajo del costo. Se cobra igual y queda para que lo revise un Administrador.</span></div>' +
      (FB.can("margins") && p.cost ? '<button class="link" data-a="margin" style="justify-self:start">Mejor cambiarle el margen al producto</button>' : "") + "</div>");
    var d = FB.dialog({ size: "sm", icon: "badge-dollar-sign", title: "Poner precio a mano", body: body,
      foot: (l.manual != null ? '<button class="btn btn-plain" data-a="back" data-key="O">Volver al calculado</button>' : "") + '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Poner este precio <span class="hint">Enter</span></button>', focus: "#mp-price" });
    var inp = FB.$("#mp-price", d.el);
    function chk() { var v = parseInt(inp.value.replace(/\D/g, ""), 10); FB.$("[data-below]", d.el).hidden = !(v && v < p.cost); }
    inp.addEventListener("input", chk); chk();
    function ok() { var v = parseInt(inp.value.replace(/\D/g, ""), 10); if (isNaN(v)) { inp.parentNode.classList.add("is-invalid"); return; } l.manual = v; d.close(); renderAll(); }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
    var bk = FB.$('[data-a="back"]', d.el); if (bk) bk.addEventListener("click", function () { delete l.manual; d.close(); renderAll(); });
    var mg = FB.$('[data-a="margin"]', d.el); if (mg) mg.addEventListener("click", function () { d.close(); marginDialog(i); });
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  }
  function marginDialog(i) {
    var l = S.lines[i]; if (!l || l.free) return;
    var p = prod(l.pid);
    if (!FB.can("margins")) { FB.toast("Hace falta «Cambiar márgenes»", { icon: "lock" }); return; }
    if (FB.offline()) { FB.toast("Cambiar un margen necesita conexión", { icon: "wifi-off" }); return; }
    if (p.kind === "service" || p.kind === "combo") { FB.toast("Un " + (p.kind === "service" ? "servicio" : "combo") + " no tiene margen propio", { icon: "info" }); return; }
    var current = p.price ? Math.round((p.price / p.cost - 1) * 100) : null;
    var Q = [300, 200, 100, 50, 25];
    function priceFor(m) { return Math.ceil(p.cost * (1 + m / 100) / STEP) * STEP; }
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<dl class="facts"><dt>Producto</dt><dd>' + FB.esc(p.desc) + "</dd><dt>Costo</dt><dd class='num'>" + FB.money(p.cost, { decimals: 2 }) + "</dd><dt>Margen de hoy</dt><dd>" + (current != null ? current + " % · " + FB.money(p.price) : "Sin margen") + "</dd></dl>" +
      '<div class="field"><div class="label">Márgenes rápidos <span class="optional">teclas 1 a 5</span></div><div class="quick-margins">' + Q.map(function (m, k) { return '<button data-m="' + m + '">' + m + " %<small>" + (k + 1) + " · " + FB.money(priceFor(m)) + "</small></button>"; }).join("") + "</div></div>" +
      '<div class="field"><label for="mg-pct">U otro</label><div class="input-group" style="width:160px"><input id="mg-pct" class="input num" inputmode="numeric" placeholder="' + (current || "") + '"><span class="affix end">%</span></div></div>' +
      '<div class="notice info" data-prev hidden></div><div class="t-detail">Queda guardado en el producto, como si lo cambiaras en su ficha, y el renglón toma el precio nuevo.</div></div>');
    var d = FB.dialog({ size: "", icon: "sliders-horizontal", title: "Cambiar el margen", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Guardar el margen <span class="hint">Enter</span></button>', focus: "#mg-pct" });
    var chosen = null, inp = FB.$("#mg-pct", d.el);
    function pick(m) { chosen = m; FB.$$(".quick-margins button", d.el).forEach(function (b) { b.classList.toggle("is-selected", +b.dataset.m === m); }); var pr = FB.$("[data-prev]", d.el); pr.hidden = false; pr.innerHTML = FB.icon("info", "icon") + '<span class="grow">Con ' + m + " %, el precio queda en <b>" + FB.money(priceFor(m)) + "</b>.</span>"; }
    FB.$$(".quick-margins button", d.el).forEach(function (b) { b.addEventListener("click", function () { inp.value = ""; pick(+b.dataset.m); }); });
    inp.addEventListener("input", function () { var v = parseInt(inp.value, 10); if (v >= 1 && v <= 10000) pick(v); });
    d.el.addEventListener("keydown", function (e) {
      if (/^[1-5]$/.test(e.key) && document.activeElement !== inp) { e.preventDefault(); pick(Q[+e.key - 1]); }
      if (e.key === "Enter") { e.preventDefault(); ok(); }
    });
    function ok() { if (!chosen) return; var btn = FB.$('[data-a="ok"]', d.el); FB.busy(btn, 500, null, function () { p.price = priceFor(chosen); delete p.noPrice; delete l.manual; d.close(); renderAll(); FB.toast("El margen de «" + p.desc + "» quedó en " + chosen + " %", { ok: true, undo: function () { } }); }); }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
  }
  function clientDialog() {
    var body = FB.h('<div style="display:grid;gap:12px"><label class="search"><i class="icon" data-icon="search"></i><input id="cl-q" placeholder="Nombre, teléfono o CUIT" autocomplete="off"></label><div class="cl-res" style="display:grid;gap:2px;min-height:220px"></div></div>');
    var d = FB.dialog({ size: "", icon: "user-round", title: "Elegir un cliente", subtitle: "De cada uno ves su teléfono y su saldo", body: body,
      foot: '<button class="btn" data-a="new" data-key="N">' + FB.icon("user-plus", "icon-s") + 'Cliente nuevo</button><span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button>', focus: "#cl-q" });
    var inp = FB.$("#cl-q", d.el), res = FB.$(".cl-res", d.el);
    var list = FB.list(res, { rows: ".pick-row", input: inp, onEnter: function (el) { el.click(); } });
    function draw() {
      var q = norm(inp.value.trim());
      var found = CLIENTS.filter(function (c) { return !q || norm(c.name + " " + c.phone + " " + (c.doc || "")).indexOf(q) >= 0 || c.phone.replace(/\D/g, "").indexOf(q.replace(/\D/g, "") || "§") >= 0; });
      res.innerHTML = found.length ? found.map(function (c) {
        var bal = c.debt ? '<span class="pill urgent">Debe ' + FB.money(c.debt) + "</span>" : c.credit ? '<span class="pill success">A favor ' + FB.money(c.credit) + "</span>" : '<span class="pill">Al día</span>';
        return '<div class="pick-row" data-id="' + c.id + '"><span class="t-row">' + FB.esc(c.name) + "</span>" + bal + '<span class="t-detail">' + c.phone + "</span><span></span></div>";
      }).join("") : '<div class="empty" style="padding:24px"><p>No hay ningún cliente con «' + FB.esc(inp.value) + '». Si es nuevo, dalo de alta con nombre y teléfono.</p></div>';
      FB.$$(".pick-row", res).forEach(function (r) { r.addEventListener("click", function () { S.client = CLIENTS.filter(function (c) { return c.id === r.dataset.id; })[0]; d.close(); renderAll(); FB.toast("Elegiste a " + S.client.name + (S.client.discount ? ": los precios bajan " + S.client.discount + " %" : ""), { ok: true }); }); });
      var f = FB.$(".pick-row", res); if (f && inp.value) FB.mark(f, list);
    }
    var t; inp.addEventListener("input", function () { clearTimeout(t); t = setTimeout(draw, 150); });
    draw();
    FB.$('[data-a="new"]', d.el).addEventListener("click", function () { d.close(); quickClient(inp.value); });
  }
  function quickClient(seed) {
    var body = FB.h('<div style="display:grid;gap:14px"><div class="field"><label for="qc-name">Nombre</label><input id="qc-name" class="input" value="' + FB.esc(/\d/.test(seed || "") ? "" : seed || "") + '"></div>' +
      '<div class="field"><label for="qc-phone">Teléfono</label><input id="qc-phone" class="input" inputmode="tel" placeholder="11 5555-0000" value="' + FB.esc(/\d/.test(seed || "") ? seed : "") + '"><div class="error-text" hidden></div></div><div data-dup></div>' +
      '<div class="t-detail">Los demás datos se cargan después en Negocio → Clientes.</div></div>');
    var d = FB.dialog({ size: "sm", icon: "user-plus", title: "Cliente nuevo", subtitle: "Queda guardado y elegido en la venta", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Guardar <span class="hint">Enter</span></button>', focus: "#qc-name" });
    var dupShown = false;
    function ok(force) {
      var n = FB.$("#qc-name", d.el), ph = FB.$("#qc-phone", d.el);
      if (!n.value.trim()) { n.classList.add("is-invalid"); n.focus(); return; }
      if (ph.value.trim() && ph.value.replace(/\D/g, "").length < 8) { ph.classList.add("is-invalid"); var e = FB.$(".error-text", d.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + "No parece un teléfono"; e.hidden = false; return; }
      var dup = CLIENTS.filter(function (c) { return (ph.value.replace(/\D/g, "") && c.phone.replace(/\D/g, "") === ph.value.replace(/\D/g, "")) || norm(c.name).replace(/\s+/g, "") === norm(n.value).replace(/\s+/g, ""); })[0];
      if (dup && !force && !dupShown) {
        dupShown = true;
        var box = FB.$("[data-dup]", d.el);
        box.innerHTML = '<div class="notice urgent fade-in">' + FB.icon("users", "icon") + '<div class="grow">Ya hay un cliente con ese ' + (norm(dup.name) === norm(n.value) ? "nombre" : "teléfono") + ": <b>" + FB.esc(dup.name) + "</b> · " + dup.phone + '<div class="actions"><button class="btn sm" data-a="use" data-key="U">Usar este</button><button class="btn sm btn-plain" data-a="other" data-key="O">Es otro</button></div></div></div>';
        FB.$('[data-a="use"]', d.el).addEventListener("click", function () { S.client = dup; d.close(); renderAll(); });
        FB.$('[data-a="other"]', d.el).addEventListener("click", function () { ok(true); });
        return;
      }
      var c = { id: "new", name: n.value.trim(), phone: ph.value.trim() || "sin teléfono" }; CLIENTS.push(c); S.client = c; d.close(); renderAll(); FB.toast("Diste de alta a " + c.name, { ok: true });
    }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { ok(false); });
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(false); } });
  }
  function holdsPopover(anchor) {
    var html = '<div style="width:400px"><div class="pad" style="padding-bottom:4px"><div class="t-row">Ventas en espera</div><div class="t-detail">Hasta 5 por dispositivo; las pasadas a la caja no cuentan.</div></div><div class="menu-list">' +
      (S.holds.length ? S.holds.map(function (hd, k) {
        return '<div class="hold-item"><div><div class="t-row num">' + FB.money(hd.total) + " · " + hd.lines.length + " renglones</div><div class=\"t-detail\">" + hd.time + " · " + (hd.passed ? "Pasada a la caja por " + hd.who + " desde " + hd.passed : "La dejó " + hd.who) + (hd.client ? " · " + FB.esc(hd.client.name) : "") + '</div></div><button class="btn sm" data-k="' + k + '">Retomar</button></div>';
      }).join("") : '<div class="pad t-detail">No hay ventas en espera.</div>') + "</div></div>";
    var p = FB.popover(anchor, html, { alignRight: true });
    FB.$$("[data-k]", p.el).forEach(function (b) { b.addEventListener("click", function () { p.close(); resume(+b.dataset.k); }); });
  }
  function hold() {
    if (!S.lines.length) return;
    var own = S.holds.filter(function (x) { return !x.passed; }).length;
    if (own >= 5) { FB.toast("Ya hay 5 ventas en espera: cobrá o vaciá alguna para dejar otra", { tone: "error", icon: "circle-alert" }); return; }
    S.holds.push({ time: "11:41", who: FB.person().name, client: S.client, lines: S.lines, totalDisc: S.totalDisc, total: totals().total });
    S.lines = []; S.client = null; S.totalDisc = 0; renderAll(); $("#sale-q").focus();
    FB.toast("Dejaste la venta en espera", { icon: "circle-pause", action: { label: "Retomarla", key: "R", fn: function () { resume(S.holds.length - 1); } } });
  }
  function resume(k) {
    var hd = S.holds.splice(k, 1)[0]; if (!hd) return;
    if (S.lines.length) S.holds.push({ time: "11:41", who: FB.person().name, client: S.client, lines: S.lines, totalDisc: S.totalDisc, total: totals().total });
    S.lines = hd.lines.map(function (l) { return Object.assign({}, l, { fresh: true }); }); S.client = hd.client; S.totalDisc = hd.totalDisc || 0;
    renderAll(); FB.toast("Retomaste la venta de las " + hd.time, { ok: true });
  }
  function clearSale() {
    if (!S.lines.length) return;
    var snap = { lines: S.lines, client: S.client, totalDisc: S.totalDisc };
    S.lines = []; S.client = null; S.totalDisc = 0; renderAll();
    FB.toast("Vaciaste la venta", { undo: function () { S.lines = snap.lines; S.client = snap.client; S.totalDisc = snap.totalDisc; renderAll(); } });
  }
  function removeLine(i) {
    var l = S.lines[i]; if (!l) return;
    var el = $('.line[data-i="' + i + '"]');
    if (el) el.classList.add("leave-row");
    setTimeout(function () {
      S.lines.splice(i, 1); FB.clearMark(); renderAll();
      FB.toast("Quitaste «" + lineLabel(l) + "»", { undo: function () { S.lines.splice(i, 0, l); renderAll(); } });
    }, 180);
  }
  /* «No llevó» (R19.1, R19.2): un toque anota y vacía; el motivo, después y opcional */
  function notSold() {
    if (!S.lines.length) return;
    var n = S.lines.length; S.lines = []; S.client = null; S.totalDisc = 0; renderAll();
    var stack = document.querySelector(".toast-stack");
    var el = FB.h('<div class="motive-toast" role="status"><div style="display:flex;align-items:center;gap:10px"><span class="avatar pine" style="width:28px;height:28px">' + FB.icon("check", "icon-s") + '</span><b style="flex:1">Anotaste ' + n + " renglones en «No llevó»</b><span class=\"t-detail\">¿Por qué? Si querés</span></div>" +
      '<div class="chips">' + ["No había", "Precio", "No lo trabajamos", "Lo va a pensar"].map(function (m, k) { return '<button class="chip" data-m="' + m + '">' + m + ' <span class="hint">' + (k + 1) + "</span></button>"; }).join("") + "</div></div>");
    stack.appendChild(el); requestAnimationFrame(function () { el.classList.add("is-in"); });
    var timer = setTimeout(close, 8000);
    function close() { document.removeEventListener("keydown", keys, true); el.classList.remove("is-in"); el.classList.add("is-out"); setTimeout(function () { el.remove(); }, 260); }
    function choose(m) { FB.$$(".chip", el).forEach(function (c) { c.classList.toggle("is-selected", c.dataset.m === m); }); clearTimeout(timer); setTimeout(close, 700); }
    function keys(e) { if (/^[1-4]$/.test(e.key) && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); e.stopPropagation(); choose(FB.$$(".chip", el)[+e.key - 1].dataset.m); } }
    document.addEventListener("keydown", keys, true);
    FB.$$(".chip", el).forEach(function (c) { c.addEventListener("click", function () { choose(c.dataset.m); }); });
    $("#sale-q").focus();
  }
  function quoteDialog() {
    if (!S.lines.length) return;
    var t = totals();
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<div class="notice info">' + FB.icon("file-text", "icon") + '<span class="grow">' + t.count + " renglones · total <b>" + FB.money(t.total) + "</b>, sin recargos por medio de pago. No reserva stock.</span></div>" +
      '<div class="field"><label for="qt-days">Vale por</label><div style="display:flex;gap:12px;align-items:center"><div class="input-group" style="width:140px"><input id="qt-days" class="input num" value="7" inputmode="numeric"><span class="affix end">días</span></div><span class="t-detail" data-until>Hasta el lunes 15/12/2026</span></div><div class="error-text" hidden></div></div>' +
      (S.client ? '<div class="field"><div class="label">Cliente</div><div class="t-row">' + FB.esc(S.client.name) + ' <span class="t-detail">· ' + S.client.phone + "</span></div></div>" :
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label for="qt-name">Nombre <span class="optional">opcional</span></label><input id="qt-name" class="input"></div><div class="field"><label for="qt-phone">Teléfono <span class="optional">opcional</span></label><input id="qt-phone" class="input" inputmode="tel"></div></div><div class="t-detail" style="margin-top:-6px">Quedan en el presupuesto; no se guardan como cliente.</div>') + "</div>");
    var d = FB.dialog({ size: "", icon: "file-text", title: "Guardar como presupuesto", subtitle: "Lleva un número propio y la venta queda vacía", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Guardar el presupuesto <span class="hint">Enter</span></button>', focus: "#qt-days" });
    var days = FB.$("#qt-days", d.el);
    days.addEventListener("input", function () {
      var v = parseInt(days.value, 10), e = FB.$(".error-text", d.el);
      if (!(v >= 1) || String(v) !== days.value.trim()) { e.innerHTML = FB.icon("circle-alert", "icon-s") + "Va un número entero de días, de 1 en adelante"; e.hidden = false; return; }
      e.hidden = true; var dt = new Date(2026, 11, 8 + v);
      FB.$("[data-until]", d.el).textContent = "Hasta el " + ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][dt.getDay()] + " " + ("0" + dt.getDate()).slice(-2) + "/" + ("0" + (dt.getMonth() + 1)).slice(-2) + "/" + dt.getFullYear();
    });
    function ok() { if (!FB.$(".error-text", d.el).hidden) return; d.close(); S.lines = []; S.client = null; S.totalDisc = 0; renderAll(); FB.toast("Guardaste el presupuesto N.º 0342", { ok: true, action: { label: "Ver presupuestos", fn: function () { FB.go("quotes"); } } }); }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  }
  /* Tomar un pedido de cliente del producto que se está mirando (R18.1, R18.2) */
  function orderDialog() {
    if (FB.offline()) { FB.toast("Tomar un pedido necesita conexión", { icon: "wifi-off" }); return; }
    var m = FB.marked(), p = null;
    if (m && m.classList.contains("result")) p = prod(m.dataset.pid);
    else if (m && m.classList.contains("line")) { var l = S.lines[+m.dataset.i]; if (!l.free) p = prod(l.pid); }
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<div class="field"><div class="label">Qué encarga</div><div class="ord-lines" style="display:grid;gap:8px"></div><button class="link" data-a="add-line" style="justify-self:start;font-size:14px">+ Otro renglón</button></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label for="or-name">Nombre</label><input id="or-name" class="input" value="' + (S.client ? FB.esc(S.client.name) : "") + '"></div><div class="field"><label for="or-phone">Teléfono</label><input id="or-phone" class="input" inputmode="tel" value="' + (S.client ? S.client.phone : "") + '"></div></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label for="or-day">Día prometido <span class="optional">opcional</span></label><input id="or-day" class="input" type="date" value="2026-12-15"></div><div class="field"><label for="or-dep">Seña <span class="optional">opcional</span></label><div class="input-group"><span class="affix">$</span><input id="or-dep" class="input num" inputmode="numeric" placeholder="0"></div></div></div>' +
      '<div class="error-text" data-err hidden></div>' +
      '<div class="t-detail">El precio es el de hoy mientras dure la vigencia de los presupuestos (7 días). La seña se cobra ahora y se descuenta al retirar.</div></div>');
    var d = FB.dialog({ size: "", icon: "clipboard-list", title: "Tomar un pedido de cliente", subtitle: "Lo que encarga porque hoy no hay", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Tomar el pedido <span class="hint">Enter</span></button>' });
    function addLine(desc, q) {
      var row = FB.h('<div class="order-line"><input class="input" placeholder="Producto o descripción libre" value="' + FB.esc(desc || "") + '"><div class="input-group"><input class="input num" value="' + (q || 1) + '"><span class="affix end">un.</span></div><button class="btn btn-plain btn-icon sm" aria-label="Quitar">' + FB.icon("x", "icon-s") + "</button></div>");
      FB.$(".ord-lines", d.el).appendChild(row);
      FB.$("button", row).addEventListener("click", function () { row.remove(); });
    }
    addLine(p ? p.desc : "", 1);
    FB.$('[data-a="add-line"]', d.el).addEventListener("click", function () { addLine("", 1); FB.$$(".ord-lines .input", d.el).slice(-2)[0].focus(); });
    setTimeout(function () { (p ? FB.$("#or-name", d.el) : FB.$(".ord-lines .input", d.el)).focus(); }, 40);
    function ok() {
      var name = FB.$("#or-name", d.el).value.trim(), phone = FB.$("#or-phone", d.el).value.trim(), e = FB.$("[data-err]", d.el);
      var lines = FB.$$(".order-line", d.el).filter(function (r) { return FB.$("input", r).value.trim(); });
      var miss = []; if (!lines.length) miss.push("qué encarga"); if (!name) miss.push("el nombre"); if (!phone) miss.push("el teléfono");
      if (miss.length) { e.innerHTML = FB.icon("circle-alert", "icon-s") + "Falta " + miss.join(", ").replace(/, ([^,]*)$/, " y $1"); e.hidden = false; return; }
      var dep = parseInt(FB.$("#or-dep", d.el).value.replace(/\D/g, ""), 10);
      d.close();
      if (dep && window.FB.openCharge) window.FB.openCharge({ mode: "deposit", total: dep, client: S.client, title: "Cobrar la seña", onCharged: function () { FB.toast("Tomaste el pedido N.º 0087 con " + FB.money(dep) + " de seña", { ok: true }); } });
      else FB.toast("Tomaste el pedido N.º 0087", { ok: true, action: { label: "Ver pedidos", fn: function () { FB.go("customer-orders"); } } });
    }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.type !== "date") { e.preventDefault(); ok(); } });
  }
  function lineMenu(anchor, i) {
    var l = S.lines[i]; var p = l.free ? null : prod(l.pid);
    var items = [];
    if (p && p.kind !== "service" && FB.can("manualPrice")) items.push(["price", "badge-dollar-sign", l.manual != null ? "Cambiar el precio a mano" : "Poner precio a mano", "P"]);
    if (p && !p.kind && FB.can("margins") && p.cost) items.push(["margin", "sliders-horizontal", "Cambiar márgenes", "M", FB.offline()]);
    items.push(["discount", "percent", l.disc ? "Cambiar el descuento" : "Descuento en el renglón", "D"]);
    if (p) items.push(["order", "clipboard-list", "Tomar un pedido de este producto", "T", FB.offline()]);
    items.push(["remove", "trash-2", "Quitar el renglón", "Q"]);
    var html = '<div class="menu-list" style="width:300px">' + items.map(function (it) { return '<button class="menu-item' + (it[0] === "remove" ? " danger" : "") + (it[4] ? " is-disabled" : "") + '" data-a="' + it[0] + '">' + FB.icon(it[1], "icon") + '<span class="grow">' + it[2] + (it[4] ? '<span class="t-detail" style="display:block">Necesita conexión</span>' : "") + '</span><span class="hint">Alt ' + it[3] + "</span></button>"; }).join("") + "</div>";
    FB.mark($('.line[data-i="' + i + '"]'), linesList);
    var pop = FB.popover(anchor, html, { alignRight: true });
    FB.$$("[data-a]", pop.el).forEach(function (b) { b.addEventListener("click", function () { if (b.classList.contains("is-disabled")) return; pop.close(); act(b.dataset.a, i); }); });
  }
  function act(a, i) {
    if (a === "price") manualPrice(i);
    else if (a === "margin") marginDialog(i);
    else if (a === "discount") discountDialog();
    else if (a === "order") orderDialog();
    else if (a === "remove") removeLine(i);
  }
  function explainLine(anchor, i) {
    var l = S.lines[i], u = unitPrice(l);
    var lines = [["Cantidad", FB.qty(l.qty, l.free ? "un." : prod(l.pid).unit)], ["Precio de una unidad", FB.money(u)]];
    if (S.client && S.client.discount && !isFixed(l)) lines.splice(1, 0, ["Precio de siempre", FB.money(listPrice(l))], ["Descuento del cliente", S.client.discount + " %"]);
    if (l.disc) lines.push(["Cantidad × precio", FB.money(gross(l))], ["Descuento " + l.disc + " %", "− " + FB.money(lineDisc(l)).slice(2)]);
    FB.explain(anchor, { lines: lines, total: ["Importe", FB.money(net(l))], note: isFixed(l) ? "Precio a mano, ítem libre o servicio: no se redondea." : "El importe es exacto; el redondeo va una sola vez, en el total.", alignRight: true });
  }

  /* ---------------- Cobrar (pantalla 2) ---------------- */
  function charge() {
    var btn = $('[data-act="charge"]'); if (btn.disabled) { var w = $(".why"); w.classList.remove("fade-in"); void w.offsetWidth; w.classList.add("fade-in"); return; }
    if (!window.FB.openCharge) return;
    var t = totals();
    window.FB.openCharge({ mode: "sale", total: t.total, totals: t, totalDisc: S.totalDisc, client: S.client, lines: S.lines,
      onClientChanged: function (c) { S.client = c; renderAll(); },
      onCharged: function (r) {
        S.last = { time: "11:41", total: r.total, change: r.change, client: S.client, invoice: { type: r.invoiceType || "B", number: "0003-00012458", status: "pendiente" } };
        S.lines = []; S.client = null; S.totalDisc = 0; renderAll();
        FB.toast("Venta cobrada" + (r.change ? " · Vuelto " + FB.money(r.change) : ""), { ok: true });
        $("#sale-q").focus();
        setTimeout(function () { if (S.last && S.last.invoice.status === "pendiente") { S.last.invoice.status = "emitida"; renderLast(); } }, 2600);
      } });
  }
  function sendInvoice() {
    if (!S.last || !window.FB.openSendInvoice) return;
    window.FB.openSendInvoice({ sale: S.last, onStatus: function () { renderLast(); } });
  }

  /* ---------------- Conectar todo ---------------- */
  var linesList;
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var input = $("#sale-q");
    linesList = FB.list($(".lines-body"), { rows: ".line", input: input, when: function () { return !input.value.trim(); } });
    resultsList = FB.list($(".results"), { rows: ".result", input: input, when: function () { return $(".results").classList.contains("is-open"); }, onEnter: function (el) { addProduct(el.dataset.pid); } });
    if (FB.limit()) S.overLimitHours = true;
    renderAll();
    if (S.overLimitHours) showBanner();
    input.focus();
    // 1.5: «Retomar la siguiente» no ocupa lugar arriba: va en «…» de la pantalla (Alt R sigue andando)
    FB.screenDots(function () { return [{ label: "Retomar la siguiente en espera", icon: "undo-2", key: "R", disabled: !S.holds.length, fn: function () { if (S.holds.length) resume(0); } }]; });

    input.addEventListener("input", function () { clearTimeout(searchTimer); searchTimer = setTimeout(renderResults, 150); });
    input.addEventListener("blur", function () { setTimeout(function () { if (!$(".results").contains(document.activeElement)) { /* se deja abierto si se va a un resultado */ } }, 0); });
    $(".results").addEventListener("mousedown", function (e) { var r = e.target.closest(".result"); if (r) { e.preventDefault(); addProduct(r.dataset.pid); } var f = e.target.closest('[data-act="free"]'); if (f) { e.preventDefault(); closeResults(); freeItem(); } });
    document.addEventListener("mousedown", function (e) { if (!e.target.closest(".sale-search")) closeResults(); });

    FB.onKey = function (e) {
      if (FB.top()) return false;
      var ae = document.activeElement;
      if (ae === input && e.key === "Escape" && $(".results").classList.contains("is-open")) { closeResults(); return true; }
      if (ae === input && e.key === "Escape" && input.value) { input.value = ""; closeResults(); return true; }
      if (ae === input && e.key === "Enter") {
        var m = FB.marked();
        if (m && !document.body.classList.contains("mouse-mode")) return false; // lo hace el marco: abre lo marcado
        var v = input.value.trim();
        if (!v) { charge(); return true; }
        var found = search(v);
        if (found.length) { addProduct(found[0].id); return true; }
        if (/^\d{8,}$/.test(v)) { input.value = ""; unknownCode(v); return true; }
        return true;
      }
      return false;
    };
    // Enter sobre un renglón marcado: va a su cantidad; en un combo, abre o cierra sus componentes
    linesList.onEnter = function (el) {
      var l = S.lines[+el.dataset.i];
      if (!l.free && prod(l.pid).kind === "combo") { l.open = !l.open; renderLines(); FB.mark($('.line[data-i="' + el.dataset.i + '"]'), linesList); return; }
      var q = $('[data-act="qty"]', el); q.focus(); q.select();
    };

    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b || b.closest(".dialog,.popover")) return;
      var a = b.dataset.act, lineEl = b.closest(".line"), i = lineEl ? +lineEl.dataset.i : targetLine();
      switch (a) {
        case "charge": charge(); break;
        case "costs": showCosts = !showCosts; try { sessionStorage.setItem("fb-v15-sale-costs", showCosts ? "1" : "0"); } catch (x) { /* nada */ } renderLines(); break;
        case "scan": FB.scanner({ continuous: true, onCode: function (code) { var p = PRODUCTS.filter(function (x) { return x.barcode === code; })[0]; if (p) { addProduct(p.id); return "Agregaste «" + p.desc + "»"; } setTimeout(function () { unknownCode(code); }, 50); return null; } }); break;
        case "holds": holdsPopover(b); break;
        case "resume-next": if (S.holds.length) resume(0); break;
        case "free": freeItem(); break;
        case "discount": discountDialog(); break;
        case "order": orderDialog(); break;
        case "client": clientDialog(); break;
        case "drop-client": S.client = null; renderAll(); FB.toast("Sacaste el cliente: los precios vuelven a los de siempre"); break;
        case "collect": if (window.FB.openCharge) window.FB.openCharge({ mode: "account", total: S.client.debt, client: S.client, title: "Cobrar la cuenta de " + S.client.name, onCharged: function (r) { var paid = r.total; S.client.debt = Math.max(0, S.client.debt - paid); renderAll(); FB.toast("Cobraste " + FB.money(paid) + " de la cuenta", { ok: true, undo: function () { S.client.debt += paid; renderAll(); } }); } }); break;
        case "hold": hold(); break;
        case "notsold": notSold(); break;
        case "quote": quoteDialog(); break;
        case "clear": clearSale(); break;
        case "send-invoice": sendInvoice(); break;
        case "line-menu": lineMenu(b, i); break;
        case "price": manualPrice(i); break;
        case "combo": S.lines[i].open = !S.lines[i].open; renderLines(); break;
        case "drop-disc": delete S.lines[i].disc; renderAll(); break;
        case "drop-total-disc": S.totalDisc = 0; renderAll(); break;
        case "minus": case "plus": stepQty(i, a === "plus" ? 1 : -1); break;
        case "explain-line": explainLine(b, i); break;
        case "explain-sum": var t = totals(); FB.explain(b, { title: "La suma", lines: S.lines.map(function (l) { return [lineLabel(l), FB.money(net(l))]; }), total: ["Suma", FB.money(t.sum)], alignRight: true }); break;
        case "explain-round": var t2 = totals(); FB.explain(b, { title: "El redondeo", lines: [["Lo que se redondea", FB.money(t2.roundable)], ["Redondeado al paso de $ 1.000, para arriba", FB.money(t2.roundable + t2.rounding)], ["Lo que no se redondea (a mano, ítems libres, servicios)", FB.money(t2.fixed)]], total: ["Redondeo", FB.money(t2.rounding)], alignRight: true }); break;
      }
    });
    $("[data-total]").addEventListener("click", function () {
      var t = totals(); if (!t.count) return;
      var lines = [["Suma de los renglones", FB.money(t.sum)]];
      if (t.td) lines.push(["Descuento " + S.totalDisc + " %", "− " + FB.money(t.td).slice(2)]);
      lines.push(["Recargo por medio de pago", "se ve al cobrar"]);
      if (t.rounding) lines.push(["Redondeo", FB.money(t.rounding)]);
      FB.explain(this, { title: "Así se llega al total", lines: lines, total: ["Total", FB.money(t.total)], alignRight: true });
    });
    // La cantidad (R2.4): se valida al salir del campo o con Enter
    document.addEventListener("keydown", function (e) {
      if (e.target.dataset && e.target.dataset.act === "qty" && e.key === "Enter") { e.preventDefault(); e.stopPropagation(); commitQty(e.target); input.focus(); }
    }, true);
    document.addEventListener("focusout", function (e) { if (e.target.dataset && e.target.dataset.act === "qty") commitQty(e.target); });
    document.addEventListener("change", function (e) { if (e.target.dataset && e.target.dataset.act === "vat") { S.lines[+e.target.closest(".line").dataset.i].free.vat = e.target.value; } });

    // Alt A (cantidad), Alt P (precio), Alt M (margen), Alt Q (quitar): botones sin lugar fijo, sobre el renglón marcado
    var ghost = FB.h('<div style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">' +
      '<button data-key="A" data-ghost="qty">Cantidad</button><button data-key="P" data-ghost="price">Precio</button><button data-key="M" data-ghost="margin">Margen</button><button data-key="Q" data-ghost="remove">Quitar</button></div>');
    $(".lines").appendChild(ghost);
    FB.$$("[data-ghost]", ghost).forEach(function (b) {
      b.style.cssText = "width:1px;height:1px;padding:0;border:0";
      b.addEventListener("click", function () {
        var i = targetLine(); if (i < 0) return;
        var g = b.dataset.ghost;
        if (g === "qty") { var q = $('.line[data-i="' + i + '"] [data-act="qty"]'); if (q) { q.focus(); q.select(); } }
        else act(g === "price" ? "price" : g, i);
      });
    });

    FB.addState({ id: "sale", label: "La venta", value: scenario, options: [["built", "Armada: 6 renglones"], ["empty", "Vacía, recién abierta"], ["charged", "Vacía, con la última cobrada"], ["noprice", "Con un renglón sin precio"], ["resumed", "Retomada: un precio cambió, a mano e ítem libre"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.set("sale", v); location.href = u.toString(); } });
    FB.addState({ id: "client", label: "El cliente", value: S.client ? S.client.id : "none", options: [["none", "Sin cliente"], ["rq", "Ramón Quiroga · debe, atrasado"], ["oo", "Obras del Oeste · a favor, 5 % de descuento"], ["gb", "Graciela Benítez · al día"]],
      onChange: function (v) { S.client = v === "none" ? null : CLIENTS.filter(function (c) { return c.id === v; })[0]; renderAll(); } });
    // 10 · R8.5 y 15 · R4.4: pasado el tope de horas es el estado «Pasaron 24 horas sin conexión» del marco, que pone gris la venta y dice el aviso
    FB.addState({ id: "hours", label: "Sin conexión", value: S.overLimitHours ? "over" : "ok", options: [["ok", "Dentro del tope de horas"], ["over", "Pasado el tope de horas (24 h)"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.set("hours", v); u.searchParams.set("conn", v === "over" ? "limit" : "online"); location.href = u.toString(); } });
    FB.on(function () { S.overLimitHours = FB.limit(); renderAll(); showBanner(); });
    showBanner();
    document.dispatchEvent(new CustomEvent("sale:ready"));
  });
  function showBanner() {
    var old = document.querySelector(".offline-banner.sale-owned"); if (old) old.remove();
    var st = FB.state.conn;
    if (!(st === "offline" || st === "red") && !S.overLimitHours) { $(".copy-note").hidden = true; return; }
    var b;
    if (S.overLimitHours) { $(".copy-note").hidden = false; $(".copy-note").textContent = "Copia de hoy 9:15"; return; }   // el aviso lo pone el marco
    b = FB.h('<div class="offline-banner amber sale-owned fade-in">' + FB.icon("wifi-off", "icon") + '<span class="grow">Sin conexión · catálogo de hoy 9:15. Vendés igual.</span><button class="help-q" data-help="Se vende con la copia del catálogo, sin costos. Lo que cobres sale solo cuando vuelva internet." data-help-title="Sin conexión">?</button></div>');
    var sec = document.querySelector(".screen"); sec.parentNode.insertBefore(b, sec);
    var cn = $(".copy-note"); cn.hidden = false; cn.textContent = "Copia de hoy 9:15";
  }
  function stepQty(i, dir) {
    var l = S.lines[i]; var unit = l.free ? "un." : prod(l.pid).unit;
    var step = unit === "kg" ? 0.05 : unit === "un." ? 1 : 0.5;
    var v = Math.round((l.qty + dir * step) * 100) / 100;
    if (v <= 0) { removeLine(i); return; }
    l.qty = v; delete l.qtyError; renderAll(); FB.mark($('.line[data-i="' + i + '"]'), linesList);
  }
  function commitQty(inp) {
    var lineEl = inp.closest(".line"); if (!lineEl) return;
    var i = +lineEl.dataset.i, l = S.lines[i]; if (!l) return;
    var unit = l.free ? "un." : prod(l.pid).unit;
    var raw = inp.value.trim().replace(",", "."), v = Number(raw), err = "";
    if (raw === "" || isNaN(v) || v <= 0) err = unit === "un." ? "Va un número entero mayor que cero" : "Va un número mayor que cero";
    else if (unit === "un." && !/^\d+$/.test(raw)) err = "Por unidad, va un número entero";
    else if (unit === "kg" && !/^\d+(\.\d{1,2})?$/.test(raw)) err = "En kg va con hasta dos decimales";
    else if ((unit === "m" || unit === "L") && !/^\d+(\.\d)?$/.test(raw)) err = "En " + unit + " va con hasta un decimal";
    if (err) { l.qtyError = err; renderLines(); setTimeout(function () { delete l.qtyError; if (document.contains(lineEl)) renderLines(); }, 3500); return; }
    if (v !== l.qty) { l.qty = v; delete l.qtyError; renderAll(); }
  }
})();
