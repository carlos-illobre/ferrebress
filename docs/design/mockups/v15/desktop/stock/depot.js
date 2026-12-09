/* Depósito (09 Stock, 11 Compras, 16 Conteos): los datos de la maqueta y las piezas que comparten sus
   pantallas. Lo cargan todas las del bloque, después de ../../common/icons.js y antes de su propio JS:
     DEPOT.products, DEPOT.suppliers, DEPOT.sectors…   los datos, inventados y creíbles
     DEPOT.openStock(pid, {host})                       la parte de stock de la ficha (09 · pantalla 2): en Stock, al costado
                                                        de la lista (host); en las demás, hoja lateral
     DEPOT.openAdjust(pid, "set"|"take")                «Hay N» y «Sacar N» (09 · pantalla 3), diálogo
     DEPOT.openHistory(pid)                             la historia del stock (09 · pantalla 4), hoja
     DEPOT.pickSector({…})                              elegir un sector (16 · R3)
     DEPOT.can(permiso)                                 FB.can, más los permisos que la maqueta saca con ?sin=
   Los permisos de la maqueta: costs (Ver costos), adjustStock, countStock, editProducts, orderPurchases,
   receiveGoods, voidPurchases, supplierPayments, supplierDebt, manageSuppliers. */
(function () {
  "use strict";
  var PH = "../../common/photos/";
  var q = new URLSearchParams(location.search);
  var without = (q.get("sin") || "").split(",").filter(Boolean);

  /* ---------------- Las personas (las de la maqueta, más dos del depósito) ---------------- */
  var PEOPLE = {
    lf: { name: "Lucía Ferreyra", short: "Lucía", initials: "LF" },
    tr: { name: "Tomás Rivas", short: "Tomás", initials: "TR" },
    ag: { name: "Ana Gómez", short: "Ana", initials: "AG" },
    mp: { name: "Marcos Paz", short: "Marcos", initials: "MP" }
  };

  /* ---------------- Los proveedores (08) ---------------- */
  /* Los proveedores: los mismos del catálogo (../products/catalog-data.js) y del celular (common/phone-data.js).
     Este bloque los nombra con sus ids de siempre: hid es Sanitarios del Parque y r3, Distribuidora Norte. */
  var SUPPLIERS = [
    { id: "bul", name: "Bulonera Centro", phone: "11 5555-0121", term: 30, contact: "Rubén Acosta", email: "ventas@bulonera.example" },
    { id: "hid", name: "Sanitarios del Parque", phone: "11 5555-0145", term: 0, contact: "" },
    { id: "ele", name: "Eléctrica Moreno", phone: "11 5555-0156", term: 30, contact: "Verónica Paz", email: "ventas@electricamoreno.example" },
    { id: "pin", name: "Pinturas Ribera", phone: "11 5555-0187", term: 30, contact: "Sofía Lagos" },
    { id: "her", name: "Herrajes Oeste", phone: "11 5555-0178", term: 60, contact: "Nicolás Bravo" },
    { id: "r3", name: "Distribuidora Norte", phone: "11 5555-0193", term: 60, contact: "Gustavo Ibarra" }
  ];

  /* ---------------- Los sectores (16), en el orden en que se recorre el local ---------------- */
  var SECTORS = [
    { id: "mos", name: "Mostrador", count: 46, last: { date: "12/11", by: "lf" } },
    { id: "fij", name: "Pasillo 1 · Fijaciones", count: 212, last: { date: "21/10", by: "ag" } },
    { id: "gra", name: "Pasillo 1 · Granel", count: 38, last: { date: "03/09", by: "lf" } },
    { id: "her", name: "Pasillo 2 · Herramientas", count: 154, last: { date: "28/11", by: "lf" } },
    { id: "med", name: "Pasillo 2 · Medición", count: 27, last: null },
    { id: "pin", name: "Pinturería", count: 88, last: { date: "14/08", by: "lf" }, open: { by: "mp", since: "27/11 16:40", days: 11, done: 52, of: 88 } },
    { id: "san", name: "Sanitarios", count: 26, last: { date: "02/10", by: "ag" }, open: { by: "ag", since: "hoy 9:10", days: 0, done: 18, of: 26 } },
    { id: "ele", name: "Electricidad", count: 96, last: { date: "19/11", by: "lf" } },
    { id: "dep", name: "Depósito del fondo", count: 63, last: null }
  ];
  (window.FB_SECTORS || []).forEach(function (c) { SECTORS.forEach(function (s) { if (s.id === c.id) s.name = c.name; }); });
  var NO_SECTOR = 41;

  /* ---------------- Los productos ----------------
     stock: lo que hay (null = «sin contar»); entered/since: lo que entró estando «sin contar» (09 · R2.4);
     reserved: apartados (10); min: el mínimo (09 · R8); box: «viene de a N» (11 · R4.3); cost: el de la
     lista del proveedor en uso (solo con «Ver costos»); alt: otros proveedores que lo venden. */
  var P = [
    ["glue", "Adhesivo de contacto 250 ml", "Pegafort", "PF-C250", "un.", 3, { reserved: 3, min: 4, sector: "mos", sup: "bul", cost: 4800, abc: "B", order: "rq" }],
    ["thinner", "Aguarrás mineral 1 L", "Solvex", "SV-AG1", "L", 12, { min: 6, sector: "pin", sup: "pin", cost: 3900, abc: "C" }],
    ["washers", "Arandelas planas 1/4\" zincadas", "Fixser", "FX-AR14", "kg", 0.8, { min: 2, sector: "gra", sup: "bul", cost: 5200, abc: "C" }],
    ["bolts", "Bulones 1/4\" × 2\" zincados", "Fixser", "FX-B142", "kg", 4.35, { min: 3, sector: "gra", sup: "bul", cost: 6100, abc: "B" }],
    ["cable", "Cable unipolar 2,5 mm² celeste", "Cablex", "CX-25C", "m", 85.5, { min: 100, sector: "ele", sup: "ele", cost: 690, abc: "A", box: 100, boxName: "rollo" }],
    ["faucet", "Canilla monocomando cocina", "FV", "FV-411", "un.", 4, { reserved: 1, min: 3, sector: "san", sup: "hid", cost: 13200, abc: "A", alt: [["r3", 13900]] }],
    ["tape", "Cinta métrica 5 m", "Stanley", "ST-5M", "un.", null, { entered: 24, since: "03/11", sector: "med", sup: "her", cost: 6800, abc: "B", photo: "measuring-tape" }],
    ["insul", "Cinta aisladora 20 m negra", "Tecnolux", "TL-CA20", "un.", 4, { min: 10, sector: "ele", sup: "ele", cost: 950, abc: "B", box: 10 }],
    ["teflon", "Cinta de teflón 3/4\" × 10 m", "Sellador", "SE-T34", "un.", 50, { min: 20, sector: "san", sup: "hid", cost: 800, abc: "C" }],
    ["nails", "Clavos punta París 2\"", "Acindar", "CL-PP2", "kg", 12.5, { min: 5, sector: "gra", sup: "bul", cost: 2300, abc: "B", photo: "nails" }],
    ["pva", "Cola vinílica 1 kg", "Pegafort", "PF-CV1", "un.", 2, { min: 4, sector: "pin", sup: "pin", cost: 3600, abc: "C" }],
    ["disc", "Disco de corte 115 mm para metal", "Tyrolit", "TY-D115", "un.", 6, { min: 10, sector: "her", sup: "her", cost: 1450, abc: "B", alt: [["r3", 1520]] }],
    ["flex", "Flexible mallado 1/2\" × 40 cm", "Hidro 3", "H3-F40", "un.", 10, { min: 12, sector: "san", sup: "hid", cost: 2900, abc: "B" }],
    ["gloves", "Guantes de trabajo moteados talle 9", "Segurtec", "SG-GM9", "un.", 1, { min: 4, sector: "mos", sup: "her", cost: 2200, abc: "C" }],
    ["lamp", "Lámpara LED 12 W luz fría", "Macroled", "ML-12F", "un.", 60, { min: 24, sector: "ele", sup: "ele", cost: 1700, abc: "A", box: 10, photo: "lamp" }],
    ["sandpaper", "Lija al agua grano 120", "Abrasil", "AB-L120", "un.", null, { sector: null, sup: "her", cost: 450, abc: "C" }],
    ["wrench", "Llave combinada 13 mm", "Bremen", "BR-LC13", "un.", 14, { sector: "her", sup: "her", cost: 4100, abc: "B", photo: "combination-wrench" }],
    ["valve", "Llave de paso 1/2\" esférica", "Hidro 3", "H3-LP12", "un.", 0, { min: 4, sector: "san", sup: "hid", cost: 6900, abc: "A", anomaly: 2 }],
    ["hammer", "Martillo carpintero 27 mm mango de fibra", "Bahco", "BAH-428", "un.", 8, { min: 4, sector: "her", sup: "her", cost: 15000, abc: "A", photo: "hammer", alt: [["r3", 15600]] }],
    ["oldhammer", "Martillo carpintero 27 mm cabo de madera", "Bremen", "BR-M27", "un.", 3, { sector: "her", sup: "r3", cost: 11800, abc: "C", gone: true }],
    ["bit8", "Mecha acero rápido HSS 8 mm", "Ezeta", "EZ-HSS8", "un.", 34, { min: 20, sector: "mos", sup: "her", cost: 3400, abc: "A", photo: "drill-bit" }],
    ["brush", "Pincel virola 1 1/2\"", "Roma", "RO-P15", "un.", 18, { sector: null, sup: "pin", cost: 1900, abc: "C" }],
    ["pliers", "Pinza universal 8\"", "Bahco", "BAH-2678", "un.", 6, { min: 3, sector: "her", sup: "her", cost: 11800, abc: "B", photo: "pliers" }],
    ["ties", "Precintos plásticos 200 mm × 100", "Fixser", "FX-P200", "un.", 2, { min: 5, sector: "fij", sup: "bul", cost: 2100, abc: "C" }],
    ["extension", "Prolongador 3 tomas 5 m", "Tecnolux", "TL-P35", "un.", null, { entered: 6, since: "05/12", sector: null, sup: "ele", cost: 7400, abc: "C", gone: true }],
    ["bits", "Puntas Phillips PH2 × 10", "Tramontina", "TR-PH2", "un.", 22, { min: 10, sector: "mos", sup: "her", cost: 2900, abc: "B", photo: "screwdriver-bits" }],
    ["roller", "Rodillo lana 22 cm", "Roma", "RO-R22", "un.", 7, { sector: "pin", sup: "pin", cost: 5100, abc: "C" }],
    ["silicone", "Sellador de silicona transparente 280 ml", "Fixa", "FX-S280", "un.", 9, { min: 6, sector: "san", sup: "hid", cost: 3300, abc: "B" }],
    ["holesaw", "Sierra copa bimetálica 32 mm", "Ezeta", "EZ-SC32", "un.", 2, { sector: "her", sup: "her", cost: 5200, abc: "C", gone: true }],
    ["switch", "Interruptor de embutir 10 A blanco", "Tecnolux", "TL-IE10", "un.", null, { sector: "ele", sup: "ele", cost: 1250, abc: "C", order: "oo" }],
    ["plugs", "Tarugos nylon S8 con tope × 100", "Fischer", "FI-S8T", "un.", 3, { min: 10, sector: "fij", sup: "bul", cost: 3500, abc: "A", box: 10, photo: "wall-plugs" }],
    ["paint", "Látex interior blanco mate 4 L", "Alba", "AL-LI4", "un.", 5, { reserved: 2, min: 6, sector: "pin", sup: "pin", cost: 24500, abc: "A", box: 4, photo: "paint", order: "lh" }],
    ["screws", "Tornillos autoperforantes 8 × 1\" × 100", "Fixser", "FX-AP81", "un.", 40, { min: 15, sector: "fij", sup: "bul", cost: 4600, abc: "A", box: 10, photo: "screws" }]
  ];
  var PRODUCTS = P.map(function (r) {
    var o = r[6] || {};
    return Object.assign({ id: r[0], desc: r[1], brand: r[2], code: r[3], unit: r[4], stock: r[5], reserved: 0 }, o, { photo: o.photo || null });
  });
  PRODUCTS.sort(function (a, b) { return a.desc.localeCompare(b.desc, "es"); });
  var PRODUCTS_ALL = {};

  var CUSTOMERS = { rq: "Ramón Quiroga", oo: "Obras del Oeste SRL", gb: "Graciela Benítez", lh: "Taller Los Hornos", js: "Julián Sosa" };

  function prod(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }
  function sup(id) { return SUPPLIERS.filter(function (s) { return s.id === id; })[0]; }
  function sector(id) { return SECTORS.filter(function (s) { return s.id === id; })[0]; }
  function person(id) { return PEOPLE[id] || { name: id, short: id, initials: "?" }; }
  function free(p) { return p.stock == null ? null : Math.max(0, p.stock - (p.reserved || 0)); }
  function isLow(p) { return !p.gone && p.stock != null && p.min != null && free(p) < p.min; }
  function norm(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function matches(p, text) {
    var t = norm(text).trim(); if (!t) return true;
    var hay = norm(p.desc + " " + p.brand + " " + p.code);
    return t.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
  }
  function dec(unit) { return unit === "kg" ? 2 : (unit === "m" || unit === "L") ? 1 : 0; }

  /* Una cantidad escrita: con los decimales de la unidad (09 · R3.1, R5.3) */
  function parseQty(str, unit, o) {
    o = o || {};
    var s = String(str).trim().replace(/\./g, "").replace(",", ".");
    if (!s) return { error: "Escribí la cantidad" };
    if (!/^-?\d+(\.\d+)?$/.test(s)) return { error: "«" + str + "» no es una cantidad. Va un número, por ejemplo " + (unit === "kg" ? "2,5" : "12") + "." };
    var n = parseFloat(s);
    if (n < 0) return { error: "No va una cantidad negativa." };
    if (o.positive && n === 0) return { error: "Va una cantidad mayor que 0." };
    var d = (s.split(".")[1] || "").length;
    if (d > dec(unit)) return { error: dec(unit) === 0 ? "Va una cantidad entera: este producto se vende por unidad." : "En " + unit + " van hasta " + dec(unit) + (dec(unit) === 1 ? " decimal" : " decimales") + ", por ejemplo " + (unit === "kg" ? "2,55" : "4,5") + "." };
    return { value: n };
  }

  /* ---------------- Permisos de la maqueta ---------------- */
  function can(perm) { if (without.indexOf(perm) >= 0) return false; return window.FB ? window.FB.can(perm) : true; }
  function setParam(name, value) {
    var u = new URL(location.href);
    if (value == null || value === "") u.searchParams.delete(name); else u.searchParams.set(name, value);
    location.href = u.toString();
  }
  /* Un estado de la maqueta que reescribe un parámetro de la dirección (como Vender) */
  function urlState(id, label, param, options, def) {
    window.FB.addState({ id: id, label: label, value: q.get(param) || def || options[0][0], options: options, onChange: function (v) { setParam(param, v === (def || options[0][0]) ? "" : v); } });
  }
  function permState(options) { urlState("dp-perm", "Permisos de quien entró", "sin", [["", "Todos (Administrador)"]].concat(options)); }
  function goWith(id, query) {
    var ready = window.FB_READY || [];
    if (ready.indexOf(id) < 0) { window.FB.go(id); return; }
    location.href = "../" + id + "/index.html" + (query ? "?" + query : "");
  }

  /* ---------------- Cómo se ve el stock (09 · R3) ---------------- */
  function thumb(p, cls) {
    return '<span class="thumb ' + (cls || "") + '">' + (p.photo ? '<img src="' + PH + p.photo + '.webp" alt="">' : window.FB.icon("package", "icon")) + "</span>";
  }
  function qtyHtml(p) {
    var FB = window.FB;
    if (p.stock == null) {
      return '<span class="dp-uncounted"><span class="pill outline">sin contar</span>' + (p.entered ? "<small>entraron " + FB.qty(p.entered, p.unit) + " desde el " + p.since + "</small>" : "") + "</span>";
    }
    return '<span class="dp-qty num">' + FB.qty(p.stock, p.unit) + "</span>";
  }
  function marksHtml(p, o) {
    o = o || {};
    var out = [];
    if (p.reserved) out.push('<span class="pill pine">' + window.FB.icon("user-check", "icon-s") + p.reserved + (p.reserved === 1 ? " apartado" : " apartados") + "</span>");
    if (isLow(p)) out.push('<span class="pill urgent">' + window.FB.icon("triangle-alert", "icon-s") + "stock bajo</span>");
    if (p.gone && o.gone !== false) out.push('<span class="pill">Dado de baja</span>');
    return out.join("");
  }
  function prodCell(p, o) {
    o = o || {};
    var sec = sector(p.sector);
    return '<div class="dp-prod">' + thumb(p) + '<div class="txt"><div class="name">' + window.FB.esc(p.desc) + '</div><div class="meta">' + window.FB.esc(p.brand + " · " + p.code + (o.sector && sec ? " · " + sec.name : "")) + "</div></div></div>";
  }

  /* ---------------- La historia del stock (09 · pantalla 4) ---------------- */
  function historyOf(p) {
    if (p.stock == null && !p.entered) return [];
    var u = p.unit, s = p.stock, out = [];
    if (p.id === "hammer") {
      out = [
        { kind: "out", what: "Venta", ref: "0003-00012457", link: "today-sales", from: 9, to: 8, who: "tr", when: "hoy 11:32" },
        { kind: "adj", what: "Ajuste · «Hay N»", from: 12, to: 9, who: "lf", when: "ayer 18:05", motive: "Conté y hay otra cantidad", note: "Tres estaban en la vidriera" },
        { kind: "in", what: "Compra", ref: "Factura A 0004-00018833", link: "purchase", from: 4, to: 12, who: "ag", when: "05/12 10:20" },
        { kind: "out", what: "Venta", ref: "0003-00012398", link: "today-sales", from: 5, to: 4, who: "tr", when: "04/12 17:41" },
        { kind: "bad", what: "Fallado · «Sacar N»", from: 6, to: 5, who: "lf", when: "02/12 9:15", motive: "Fallado", note: "Mango rajado: va a Fallados" },
        { kind: "adj", what: "Conteo de Pasillo 2 · Herramientas", link: "count-history", from: 7, to: 6, who: "lf", when: "28/11 18:20" },
        { kind: "in", what: "Devolución", ref: "Venta 0003-00012301", link: "today-sales", from: 6, to: 7, who: "tr", when: "26/11 12:02" }
      ];
      return out;
    }
    if (s == null) return [
      { kind: "in", what: "Compra", ref: "Remito 0001-00004512", link: "purchase", entered: p.entered, who: "ag", when: p.since + " 9:40" }
    ];
    return [
      { kind: "out", what: "Venta", ref: "0003-00012451", link: "today-sales", from: s + 2, to: s, who: "tr", when: "hoy 10:12" },
      { kind: "in", what: "Compra", ref: "Factura A 0004-00018833", link: "purchase", from: Math.max(0, s - 10) + 2, to: s + 2, who: "ag", when: "05/12 10:20" },
      { kind: "adj", what: "Conteo de " + (sector(p.sector) ? sector(p.sector).name : "Mostrador"), link: "count-history", from: Math.max(0, s - 10) + 3, to: Math.max(0, s - 10) + 2, who: "lf", when: "12/11 19:02" }
    ];
  }
  function openHistory(pid) {
    var FB = window.FB, p = prod(pid), items = historyOf(p);
    var icons = { out: "shopping-cart", in: "truck", adj: "list-checks", bad: "shield-alert" };
    var body;
    if (!items.length) {
      body = '<div class="empty" style="padding:32px 8px"><div class="badge">' + FB.icon("history", "icon-xl") + '</div><div class="t-section">Todavía no se movió</div>' +
        (p.stock == null ? "<p>Su primer número sale de contarlo o de un «Hay N».</p>" : "") + "</div>";
    } else {
      body = '<div class="hist">' + items.map(function (it) {
        var who = person(it.who);
        if (it.link === "count-history" && !window.FB.ext.installed("counts")) it = Object.assign({}, it, { link: null });   // sin «Conteos», sin ir al conteo (00 · R12.2)
        var ref = it.ref ? (FB.can("sell") || it.link !== "today-sales" ? ' <a class="link" href="#" data-go="' + it.link + '">' + it.ref + "</a>" : " " + it.ref) : (it.link ? ' <a class="link" href="#" data-go="' + it.link + '">Ver el conteo</a>' : "");
        var right = it.entered != null ? '<span class="num">+ ' + FB.qty(it.entered, p.unit) + "</span><small>sigue «sin contar»</small>" :
          '<span class="num">' + FB.qty(it.to, p.unit) + "</span><small>había " + FB.qty(it.from, p.unit) + " · " + (it.to >= it.from ? "+ " : "− ") + FB.qty(Math.abs(it.to - it.from), p.unit) + "</small>";
        return '<div class="hist-item"><span class="ico ' + it.kind + '">' + FB.icon(icons[it.kind], "icon-s") + '</span><div><div class="what">' + it.what + ref + "</div></div>" +
          '<div class="from">' + right + "</div>" +
          '<div class="who">' + who.name + " · " + it.when + (it.motive ? " · Motivo: " + it.motive : "") + "</div>" +
          (it.note ? '<div class="note">' + FB.esc(it.note) + "</div>" : "") + "</div>";
      }).join("") + '</div><div class="load-more" data-more><span class="spinner" style="width:14px;height:14px;border-width:2px"></span></div>';
    }
    var d = FB.drawer({ title: "Historia del stock", subtitle: FB.esc(p.desc), body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cerrar <span class="hint">Esc</span></button>' });
    var more = FB.$("[data-more]", d.el);
    if (more) setTimeout(function () { if (document.contains(more)) more.innerHTML = "Son todos"; }, 1400);
    if (FB.offline()) d.body.innerHTML = '<div class="notice">' + FB.icon("wifi-off", "icon") + '<div class="grow">Sin conexión: la historia se ve cuando vuelva.</div></div>';
    return d;
  }

  /* ---------------- «Hay N» y «Sacar N» (09 · pantalla 3) ---------------- */
  var MOTIVES = [
    { id: "count", name: "Conté y hay otra cantidad", set: true, take: false },
    { id: "broken", name: "Rotura", set: true, take: true },
    { id: "theft", name: "Robo o pérdida", set: true, take: true },
    { id: "use", name: "Uso del local", set: true, take: true },
    { id: "gift", name: "Regalo", set: true, take: true },
    { id: "faulty", name: "Fallado", set: false, take: true },
    { id: "return", name: "Devolución al proveedor", set: false, take: true },
    { id: "other", name: "Otro", set: true, take: true }
  ];
  var adjustMode = q.get("adjust") || "ok"; // ok | race | fail
  function bigChange(before, after) { var d = Math.abs(after - before); return d > 10 && (before === 0 || d / before > 0.5); }

  /* El diálogo es el del kit (common/stock-adjust.js): acá, solo los datos y qué cambia al guardar */
  function openAdjust(pid, mode, o) {
    o = o || {};
    var FB = window.FB, p = prod(pid), prev = null;
    return FB.openStockAdjust({ desc: p.desc, brand: p.brand, code: p.code, sectorName: sector(p.sector) ? sector(p.sector).name : "", unit: p.unit,
      stock: p.stock, entered: p.entered, since: p.since, reserved: p.reserved, reservedFor: CUSTOMERS[p.order || "rq"], supplierName: sup(p.sup) ? sup(p.sup).name : "", anomaly: p.anomaly }, mode, {
      value: o.value, race: adjustMode === "race" ? 11 : null, fail: adjustMode === "fail",
      onRace: function (n) { p.stock = n; if (o.onChange) o.onChange(p); },
      onSave: function (r) {
        prev = { stock: p.stock, entered: p.entered, anomaly: p.anomaly };
        if (r.mode === "set") { p.stock = r.n; p.entered = null; p.anomaly = 0; } else if (p.stock != null) p.stock = r.after;
        if (o.onChange) o.onChange(p);
      },
      onUndo: function () { if (!prev) return; p.stock = prev.stock; p.entered = prev.entered; p.anomaly = prev.anomaly; if (o.onChange) o.onChange(p); }
    });
  }

  /* ---------------- Elegir un sector (16 · R3) ---------------- */
  function pickSector(o) {
    var FB = window.FB, $ = FB.$, $$ = FB.$$;
    var rows = SECTORS.map(function (s, i) { return { id: s.id, name: s.name, n: i + 1 }; });
    if (o.allowNone !== false) rows.push({ id: "", name: "Sin sector", n: 0 });
    var body = FB.h('<div style="display:grid;gap:12px">' + (o.intro ? '<p class="t-body" style="margin:0">' + o.intro + "</p>" : "") +
      '<label class="search"><i class="icon" data-icon="search"></i><input id="ps-q" placeholder="Buscá el sector" autocomplete="off"><span class="hint">↑ ↓</span></label>' +
      '<div class="menu-list" data-list style="max-height:330px;overflow:auto">' + rows.map(function (r) {
        return '<button class="menu-item" data-row data-sec="' + r.id + '"' + (r.id === (o.current || "") ? ' style="font-weight:800"' : "") + ">" + FB.icon(r.id ? "layout-grid" : "ban", "icon") + '<span class="grow">' + r.name + "</span>" + (r.id === (o.current || "") && o.current !== undefined ? '<span class="pill pine">El de ahora</span>' : "") + "</button>";
      }).join("") + "</div></div>");
    var d = FB.dialog({ size: "sm", icon: "layout-grid", title: o.title || "Elegí el sector", subtitle: o.subtitle || "", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button>', focus: "#ps-q" });
    var input = $("#ps-q", d.el);
    function pick(el) { var id = el.dataset.sec; d.close("ok"); if (o.onPick) o.onPick(id ? sector(id) : null); }
    FB.list($("[data-list]", d.el), { rows: "[data-row]", input: input, onEnter: pick });
    $$("[data-sec]", d.el).forEach(function (b) { b.addEventListener("click", function () { pick(b); }); });
    input.addEventListener("input", function () { $$("[data-sec]", d.el).forEach(function (b) { b.hidden = !!input.value.trim() && norm(b.textContent).indexOf(norm(input.value)) < 0; }); var first = $$("[data-sec]", d.el).filter(function (b) { return !b.hidden; })[0]; if (first) FB.mark(first, null); });
    setTimeout(function () { var first = $("[data-sec]", d.el); if (first) { var l = { container: $("[data-list]", d.el), rows: "[data-row]", input: input, onEnter: pick }; FB.mark(first, l); } }, 60);
    return d;
  }

  /* ---------------- La parte de stock de la ficha (09 · pantalla 2) ---------------- */
  function openStock(pid, o) {
    o = o || {};
    var FB = window.FB, $ = FB.$, $$ = FB.$$, p = prod(pid);
    var d;
    function render() {
      var sec = sector(p.sector), s = sup(p.sup), off = FB.offline();
      var canAdj = can("adjustStock"), canMin = can("editProducts"), canSec = can("countStock");
      // 1.5: arriba, la foto y cuánto hay, grande; lo demás, chico o en un desplegable
      var html = '<div class="st-hero">' + thumb(p) + '<div class="st-hero-n"><div class="t-label">Hay</div><div class="st-n num" data-big>' + (p.stock == null ? '<span class="st-none">sin contar</span>' : "<span>" + FB.qty(p.stock, p.unit) + "</span>") + "</div>" +
        (p.stock == null ? '<div class="quiet">' + (p.entered ? "Entraron " + FB.qty(p.entered, p.unit) + " desde el " + p.since : "Nadie dijo cuánto hay") + ' <button class="help-q" data-help="Su primer número sale de contarlo, en Conteos, o de un «Hay N». Mientras tanto no entra en «stock bajo»." data-help-title="Sin contar">?</button></div>' : "") +
        '</div></div><div class="dp-marks">' + marksHtml(p) + "</div>";
      if (p.reserved) html += '<div class="notice info">' + FB.icon("user-check", "icon") + '<div class="grow"><b>' + p.reserved + (p.reserved === 1 ? " apartado" : " apartados") + "</b> para " + CUSTOMERS[p.order || "rq"] + " · libres " + FB.qty(free(p), p.unit) + '</div><a class="link" href="#" data-go="customer-orders">Ver el pedido</a></div>';
      if (p.gone) html += '<div class="notice urgent">' + FB.icon("ban", "icon") + '<div class="grow"><b>Dado de baja.</b> ' + (p.stock == null ? "Se vende mientras tenga lo que entró." : "Se vende mientras tenga stock.") + "</div></div>";
      if (p.anomaly) html += '<div class="notice error">' + FB.icon("circle-alert", "icon") + '<div class="grow"><b>' + FB.qty(p.anomaly, p.unit) + " vendidas sin stock</b></div>" + '<button class="help-q" data-help="Tiene abierta la anomalía «no inventariado». Se cierra sola con un «Hay N» o al contarlo." data-help-title="No inventariado">?</button></div>';
      if (canAdj) html += '<div class="st-actions' + (off ? " is-offline-dim" : "") + '"><button class="btn btn-primary" data-act="set" data-key="Y">' + FB.icon("list-checks", "icon-s") + 'Hay N</button><button class="btn" data-act="take" data-key="S">' + FB.icon("minus", "icon-s") + "Sacar N</button></div>";
      if (off) html += '<div class="notice">' + FB.icon("wifi-off", "icon") + '<div class="grow">Sin conexión · de las 11:32</div><button class="help-q" data-help="«Hay N», «Sacar N», el mínimo y el sector necesitan conexión. Lo que ves es lo último que llegó." data-help-title="Sin conexión">?</button></div>';
      html += '<details class="disclosure st-more" data-disc="st"' + (window.__stOpen ? " open" : "") + '><summary>Sector y mínimo<span class="sum-val">' + (sec ? sec.name : "Sin sector") + " · " + (p.min != null ? "mín. " + FB.qty(p.min, p.unit) : "sin mínimo") + '</span></summary><div class="disclosure-body"><div class="card"><div class="card-body" style="padding-top:6px;padding-bottom:6px">' +
        '<div class="st-row"><span class="lab">Sector</span><span class="val">' + (sec ? sec.name : '<span class="pill outline">Sin sector</span>') + "</span>" + (canSec ? '<button class="btn sm btn-soft' + (off ? " is-disabled" : "") + '" data-act="sector" data-key="C">' + FB.icon("pencil", "icon-s") + "Cambiar</button>" : "") + "</div>" +
        '<div class="st-row"><span class="lab">Mínimo</span><span class="val">' + (canMin && !off ?
          '<div class="input-group"><input class="input num" id="st-min" data-key="M" inputmode="decimal" placeholder="Sin mínimo" value="' + (p.min != null ? String(p.min).replace(".", ",") : "") + '"><span class="affix end">' + p.unit + "</span></div>" :
          (p.min != null ? FB.qty(p.min, p.unit) : '<span class="t-muted">Sin mínimo</span>')) + '<div class="error-text" data-minerr hidden style="margin-top:4px"></div></span><button class="help-q" data-help="Con lo libre (lo que hay menos lo apartado) por debajo del mínimo, queda en «stock bajo» y va a Para comprar." data-help-title="Mínimo">?</button></div>' +
        (p.box ? '<div class="st-row"><span class="lab">Viene de a</span><span class="val">' + FB.qty(p.box, p.unit) + (p.boxName ? " (" + p.boxName + ")" : "") + "</span></div>" : "") +
        "</div></div></div></details>" +
        '<button class="btn btn-plain block st-hist" data-act="history" data-key="T">' + FB.icon("history", "icon-s") + '<span class="grow">Historia del stock</span>' + FB.icon("chevron-right", "icon-s") + "</button>";
      d.body.innerHTML = html;
      var dd = $(".st-more", d.body); if (dd) dd.addEventListener("toggle", function () { window.__stOpen = dd.open; });
      FB.decorate(d.body);
      var b;
      if ((b = $('[data-act="set"]', d.body))) b.addEventListener("click", function () { openAdjust(p.id, "set", { onChange: changed }); });
      if ((b = $('[data-act="take"]', d.body))) b.addEventListener("click", function () { openAdjust(p.id, "take", { onChange: changed }); });
      if ((b = $('[data-act="sector"]', d.body))) b.addEventListener("click", function () {
        pickSector({ title: "El sector de este producto", subtitle: p.desc, current: p.sector || "", onPick: function (s2) {
          var prev = p.sector; p.sector = s2 ? s2.id : null; changed(p);
          FB.toast(s2 ? "Ahora está en " + s2.name : "Quedó «Sin sector»", { ok: true, undo: function () { p.sector = prev; changed(p); } });
        } });
      });
      $('[data-act="history"]', d.body).addEventListener("click", function () { openHistory(p.id); });
      var mi = $("#st-min", d.body);
      if (mi) {
        var save = function () {
          var err = $("[data-minerr]", d.body); err.hidden = true; mi.parentNode.classList.remove("is-invalid");
          if (!mi.value.trim()) { if (p.min == null) return; var pr = p.min; p.min = null; changed(p, true); FB.toast("Le sacaste el mínimo", { ok: true, undo: function () { p.min = pr; changed(p); } }); return; }
          var r = parseQty(mi.value, p.unit, { positive: true });
          if (r.error) { mi.parentNode.classList.add("is-invalid"); err.innerHTML = FB.icon("circle-alert", "icon-s") + (r.error.indexOf("mayor que 0") >= 0 ? "El mínimo va mayor que 0. Para no tener mínimo, dejalo vacío." : r.error); err.hidden = false; return; }
          if (r.value === p.min) return;
          var prev = p.min; p.min = r.value; changed(p, true);
          FB.toast("Mínimo: " + FB.qty(r.value, p.unit) + (prev != null ? " (era " + FB.qty(prev, p.unit) + ")" : ""), { ok: true, undo: function () { p.min = prev; changed(p); } });
        };
        mi.addEventListener("change", save);
        mi.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); mi.blur(); } });
      }
    }
    function changed(p2, keepFocus) { if (o.onChange) o.onChange(p); if (!d.closed) render(); }
    // 09 · pantalla 2: en Stock, la ficha va al costado de la lista, que sigue a la vista (como en Productos)
    if (o.host) {
      o.host.innerHTML = '<div class="st-pane-head"><h2 class="t-section">' + FB.esc(p.desc) + '</h2><p class="quiet">' + FB.esc(p.brand + " · " + p.code) + (sup(p.sup) ? ' · <span class="quieter">' + sup(p.sup).name + "</span>" : "") + "</p></div>" +
        '<div class="st-pane-body"></div><div class="st-pane-foot"><a class="btn btn-plain" href="#" data-go="products">' + FB.icon("external-link", "icon-s") + "Ficha completa</a></div>";
      o.host.classList.remove("pane-in"); void o.host.offsetWidth; o.host.classList.add("pane-in");
      d = { el: o.host, body: $(".st-pane-body", o.host), closed: false, close: function () {} };
      render(); FB.decorate(o.host);
      return d;
    }
    d = FB.drawer({ title: FB.esc(p.desc), subtitle: FB.esc(p.brand + " · " + p.code) + (sup(p.sup) ? ' · <span class="quieter">' + sup(p.sup).name + "</span>" : ""),
      foot: '<a class="btn btn-plain" href="#" data-go="products">' + FB.icon("external-link", "icon-s") + 'Ficha completa</a><span class="spacer"></span><button class="btn btn-plain" data-close>Cerrar <span class="hint">Esc</span></button>' });
    render();
    return d;
  }

  /* ---------------- Compras (11): pedidos, compras recibidas, facturas ----------------
     Un renglón de pedido: [producto, código del proveedor, cantidad, llegó, cliente]. */
  var STATUS = {
    draft: { name: "Borrador", pill: "outline", icon: "pencil" },
    sent: { name: "Enviado", pill: "pine", icon: "send" },
    partial: { name: "Recibido en parte", pill: "urgent", icon: "package" },
    received: { name: "Recibido", pill: "success", icon: "circle-check" },
    cancelled: { name: "Cancelado", pill: "", icon: "ban" },
    closed: { name: "Cerrado incompleto", pill: "", icon: "file-x" }
  };
  function L(pid, code, qty, got, client, extra) { return Object.assign({ pid: pid, code: code, qty: qty, got: got || 0, client: client || null }, extra || {}); }
  var ORDERS = [
    { id: "0142", sup: "bul", status: "draft", date: "08/12", made: ["lf", "hoy 10:05"], lines: [L("screws", "BC-1081", 30, 0, "oo"), L("nails", "BC-2210", 10), L("bolts", "BC-2241", 5)] },
    { id: "0141", sup: "hid", status: "sent", date: "02/12", made: ["lf", "01/12 18:20"], sent: ["lf", "02/12 9:02"], days: 6, lines: [L("flex", "SP-F40", 12), L("teflon", "SP-T34", 20), L("silicone", "SP-S280", 12), L("faucet", "SP-411", 2, 0, "lh")] },
    { id: "0139", sup: "ele", status: "partial", date: "24/11", made: ["lf", "23/11 17:40"], sent: ["lf", "24/11 8:50"], days: 14, late: true, purchases: ["0467"], lines: [L("lamp", "EM-12F", 40, 40), L("extension", "EM-P35", 6, 6), L("socket", "EM-PL27", 20, 20), L("outlet", "EM-TD10", 12, 0, "oo"), L("plug", "EM-FM10", 24, 0)] },
    { id: "0138", sup: "her", status: "sent", date: "27/11", made: ["mp", "27/11 10:15"], sent: ["mp", "27/11 10:16"], days: 11, late: true, lines: [L("hammer", "HP-428", 6), L("bits", "HP-PH2", 10)] },
    { id: "0137", sup: "pin", status: "received", date: "18/11", made: ["lf", "17/11 19:00"], sent: ["lf", "18/11 8:30"], purchases: ["0463"], lines: [L("paint", "PM-LI4", 8, 8), L("thinner", "PM-AG1", 12, 12), L("roller", "PM-R22", 6, 6), L("brush", "PM-P15", 12, 12), L("pva", "PM-CV1", 6, 6), L("paint20", "PM-LI20", 2, 2)] },
    { id: "0135", sup: "r3", status: "cancelled", date: "12/11", made: ["mp", "12/11 9:40"], sent: ["mp", "12/11 9:41"], end: ["lf", "15/11 11:20", "Ya no reparten en la zona"], lines: [L("disc", "R3-115", 25), L("hammer", "R3-M27", 4)] },
    { id: "0133", sup: "bul", status: "closed", date: "04/11", made: ["lf", "04/11 18:10"], sent: ["lf", "04/11 18:12"], end: ["lf", "20/11 10:02", "Las arandelas de 3/8\" no las van a traer"], purchases: ["0459"], lines: [L("plugs", "BC-S8T", 20, 20), L("screws", "BC-1081", 40, 40), L("ties", "BC-P200", 10, 10), L("washers38", "BC-AR38", 3, 0), L("nails", "BC-2210", 15, 15), L("bolts", "BC-2241", 5, 5), L("glue", "BC-C250", 6, 6), L("t2", "BC-T2", 5, 5)] },
    { id: "0131", sup: "hid", status: "received", date: "29/10", made: ["ag", "29/10 9:10"], sent: ["ag", "29/10 9:12"], purchases: ["0462"], lines: [L("faucet", "SP-411", 4, 4), L("valve", "SP-LP12", 6, 6), L("teflon", "SP-T34", 30, 30)] }
  ];
  /* Productos que aparecen en compras y no en la lista de Stock de la maqueta */
  var MORE = {
    socket: ["Portalámparas E27 de baquelita", "Tecnolux", "TL-PE27", "un.", 950],
    outlet: ["Tomacorriente doble 10 A", "Tecnolux", "TL-TD10", "un.", 1600],
    plug: ["Ficha macho 10 A", "Tecnolux", "TL-FM10", "un.", 700],
    paint20: ["Látex interior blanco mate 20 L", "Alba", "AL-LI20", "un.", 98000],
    washers38: ["Arandelas planas 3/8\" zincadas", "Fixser", "FX-AR38", "kg", 5600],
    t2: ["Tornillos para chapa T2 × 100", "Fixser", "FX-T2", "un.", 4200]
  };
  Object.keys(MORE).forEach(function (k) { var m = MORE[k]; PRODUCTS_ALL[k] = { id: k, desc: m[0], brand: m[1], code: m[2], unit: m[3], cost: m[4], stock: 10, reserved: 0, photo: null, extra: true }; });
  function anyProd(id) { return prod(id) || PRODUCTS_ALL[id]; }
  function order(id) { return ORDERS.filter(function (o) { return o.id === id; })[0]; }

  /* Las compras recibidas (11 · R5.14), de la más nueva a la más vieja */
  var PURCHASES = [
    { id: "0468", sup: "bul", doc: "remito", number: "0001-00004530", date: "hoy 8:55", by: "lf", offlineOnly: true, units: 18 },
    { id: "0467", sup: "ele", doc: "factura", type: "A", number: "0004-00018833", date: "05/12", by: "ag", order: "0139", term: 30, due: "04/01", units: 166, net: 200400, vat21: 42084, other: 6012, total: 248496, paid: 0,
      lines: [L("lamp", "EM-12F", 40, 40, null, { price: 1700 }), L("extension", "EM-P35", 6, 6, null, { price: 7400 }), L("socket", "EM-PL27", 20, 20, null, { price: 950 }), L("cable", "EM-25C", 100, 100, null, { price: 690, notOrdered: true })] },
    { id: "0466", sup: "bul", doc: "remito", number: "0001-00004512", date: "02/12", by: "ag", noInvoice: true, units: 37,
      lines: [L("plugs", "BC-S8T", 10, 10, null, { broken: 2 }), L("screws", "BC-1081", 20, 20), L("washers", "BC-AR14", 2, 2), L(null, "BC-TD8", 5, 5, null, { noProduct: "Tarugo para durlock 8 mm × 50" }), L("nails", "BC-2210", 5, 5, null, { notOrdered: true })] },
    { id: "0465", sup: "bul", doc: "factura", type: "A", number: "0001-00004509", date: "28/11", by: "lf", term: 30, due: "28/12", units: 24, total: 64900, paid: 0 },
    { id: "0464", sup: "her", doc: "factura", type: "A", number: "0012-00003310", date: "26/11", by: "mp", term: 60, due: "25/01", units: 31, total: 156000, paid: 0 },
    { id: "0463", sup: "pin", doc: "factura", type: "A", number: "0007-00002291", date: "20/11", by: "lf", order: "0137", term: 30, due: "20/12", units: 46, total: 412300, paid: 412300, corrected: ["lf", "21/11 10:15"] },
    { id: "0462", sup: "hid", doc: "factura", type: "A", number: "0002-00010577", date: "18/11", by: "ag", order: "0131", term: 0, due: "18/11", units: 40, total: 41800, paid: 0 },
    { id: "0461", sup: "bul", doc: "factura", type: "A", number: "0001-00004501", date: "17/11", by: "ag", term: 30, due: "17/12", units: 52, total: 98200, paid: 0 },
    { id: "0460", sup: "r3", doc: "none", date: "15/11", by: "lf", units: 8, voided: ["lf", "16/11 9:30", "Era de otro proveedor"] },
    { id: "0459", sup: "bul", doc: "factura", type: "A", number: "0001-00004488", date: "03/11", by: "lf", order: "0133", term: 30, due: "03/12", units: 106, total: 126500, paid: 54400 }
  ];
  function purchase(id) { return PURCHASES.filter(function (p) { return p.id === id; })[0]; }
  function docLabel(pu) { return pu.doc === "factura" ? "Factura " + pu.type + " " + pu.number : pu.doc === "remito" ? "Remito " + pu.number : "Sin comprobante"; }
  function termLabel(t) { return t === 0 ? "Contado" : t + " días"; }


  /* ---------------- Conteos (16) ----------------
     Lo vencido de cada sector, por letra (R7.2 a R7.5), y los productos de Sanitarios, el conteo abierto de la maqueta.
     Un producto del conteo: [id, descripción, marca, código, unidad, letra, último conteo, esperado, contado, quién, cuándo, pendiente]. */
  var DUE = { fij: [38, 9, 14, 15], pin: [31, 6, 10, 15], dep: [63, 8, 21, 34], med: [27, 4, 9, 14], gra: [19, 3, 7, 9], san: [11, 4, 3, 4], ele: [9, 3, 2, 4], her: [6, 2, 2, 2], mos: [0, 0, 0, 0] };
  var NO_SECTOR_DUE = 17;
  var SAN = [
    ["faucet", "Canilla monocomando cocina", "FV", "FV-411", "un.", "A", "02/10", 4, 3, "ag", "9:22"],
    ["c1", "Canilla de servicio 1/2\" bronce", "FV", "FV-436", "un.", "B", "02/10", 6, 6, "ag", "9:24"],
    ["teflon", "Cinta de teflón 3/4\" × 10 m", "Sellador", "SE-T34", "un.", "C", "02/10", 50, 50, "ag", "9:26"],
    ["c2", "Codo PP 1/2\" a 90°", "Acqua", "AQ-C12", "un.", "C", "02/10", 80, 34, "ag", "9:31"],
    ["c3", "Cupla PP 1/2\"", "Acqua", "AQ-U12", "un.", "C", "02/10", 45, 45, "mp", "9:40"],
    ["c4", "Flexible de agua 1/2\" × 30 cm", "Hidro 3", "H3-F30", "un.", "B", "02/10", 14, 15, "mp", "9:42"],
    ["flex", "Flexible mallado 1/2\" × 40 cm", "Hidro 3", "H3-F40", "un.", "B", "02/10", 10, 10, "mp", "9:43"],
    ["c5", "Grifería de ducha con transferencia", "FV", "FV-103", "un.", "A", "02/10", 2, 2, "ag", "9:50"],
    ["valve", "Llave de paso 1/2\" esférica", "Hidro 3", "H3-LP12", "un.", "A", "02/10", 0, 2, "ag", "9:52"],
    ["c6", "Llave de paso 3/4\" esférica", "Hidro 3", "H3-LP34", "un.", "B", "02/10", 5, 5, "ag", "9:55"],
    ["c7", "Pegamento para PVC 125 cm³", "Tigre", "TG-P125", "un.", "C", "02/10", 9, 9, "ag", "10:02"],
    ["c8", "Rejilla de piso 10 × 10 cm acero", "Aluar", "AL-R10", "un.", "C", null, null, 7, "ag", "10:05"],
    ["silicone", "Sellador de silicona transparente 280 ml", "Fixa", "FX-S280", "un.", "B", "02/10", 9, 9, "mp", "10:11"],
    ["c9", "Sifón simple de PVC 40 mm", "Duke", "DK-S40", "un.", "C", "02/10", 12, 12, "mp", "10:15"],
    ["c10", "Tapa de inodoro blanca", "Ferrum", "FE-TI", "un.", "B", "02/10", 3, 3, "ag", "10:20"],
    ["c11", "Tee PP 1/2\"", "Acqua", "AQ-T12", "un.", "C", "02/10", 60, 60, "ag", "10:22"],
    ["c12", "Tubo PP 1/2\" × 4 m", "Acqua", "AQ-T4", "un.", "A", "02/10", 24, 16, "ag", "10:30", true],
    ["c13", "Válvula de descarga para mochila", "Ideal", "ID-VD", "un.", "C", "02/10", 4, 4, "ag", "10:31", true],
    ["c14", "Aireador para canilla", "FV", "FV-AI", "un.", "C", "02/10", 18, null],
    ["c15", "Bidet monocomando", "FV", "FV-295", "un.", "A", "02/10", 1, null],
    ["c16", "Cinta para cañería de agua 2\"", "Sellador", "SE-C2", "m", "C", "02/10", 22.5, null],
    ["c17", "Desagüe para pileta de cocina", "Duke", "DK-DP", "un.", "B", "02/10", 7, null],
    ["c18", "Kit de fijación para inodoro", "Fischer", "FI-KI", "un.", "C", "02/10", 11, null],
    ["c19", "Manguera de jardín 1/2\" × 15 m", "Tramontina", "TR-M15", "un.", "B", "02/10", 3, null],
    ["c20", "Sopapa de goma", "Sanit", "SN-SG", "un.", "C", "02/10", 6, null],
    ["c21", "Tapón PP 1/2\" macho", "Acqua", "AQ-TM12", "un.", "C", "02/10", 40, null]
  ].map(function (r) { var real = prod(r[0]); return { id: r[0], desc: r[1], brand: r[2], code: r[3], unit: r[4], abc: r[5], last: r[6], expected: r[7], counted: r[8], who: r[9] || null, when: r[10] || null, pending: !!r[11], cost: real ? real.cost : 1800 + (r[3].length * 370) % 4000, photo: real ? real.photo : null }; });
  var CLOSED_COUNTS = [
    { id: "k12", sector: "mos", closed: "12/11 18:40", by: "lf", who: ["lf", "tr"], counted: 46, diffs: 5, money: -18400 },
    { id: "k11", sector: "her", closed: "28/11 19:05", by: "lf", who: ["lf", "mp"], counted: 150, diffs: 12, money: -61300 },
    { id: "k10", sector: "ele", closed: "19/11 17:20", by: "lf", who: ["ag"], counted: 94, diffs: 8, money: 9400 },
    { id: "k9", sector: "fij", closed: "21/10 12:10", by: "lf", who: ["ag", "mp"], counted: 208, diffs: 17, money: -44750 },
    { id: "k8", sector: "san", closed: "02/10 11:45", by: "lf", who: ["ag"], counted: 25, diffs: 3, money: -6900 },
    { id: "k7", sector: "gra", closed: "03/09 17:30", by: "lf", who: ["lf"], counted: 36, diffs: 6, money: -12600 },
    { id: "k6", sector: "pin", closed: "14/08 18:00", by: "lf", who: ["mp"], counted: 85, diffs: 4, money: 7200 }
  ];

  window.DEPOT = {
    status: STATUS, orders: ORDERS, order: order, purchases: PURCHASES, purchase: purchase, docLabel: docLabel, termLabel: termLabel, anyProd: anyProd,
    people: PEOPLE, person: person, suppliers: SUPPLIERS, sup: sup, sectors: SECTORS, sector: sector, noSector: NO_SECTOR,
    products: PRODUCTS, prod: prod, customers: CUSTOMERS, free: free, isLow: isLow, matches: matches, norm: norm, dec: dec,
    parseQty: parseQty, bigChange: bigChange, can: can, urlState: urlState, permState: permState, setParam: setParam, goWith: goWith, q: q,
    thumb: thumb, qtyHtml: qtyHtml, marksHtml: marksHtml, prodCell: prodCell,
    openStock: openStock, openAdjust: openAdjust, openHistory: openHistory, pickSector: pickSector, motives: MOTIVES,
    due: DUE, noSectorDue: NO_SECTOR_DUE, san: SAN, closedCounts: CLOSED_COUNTS
  };
})();
