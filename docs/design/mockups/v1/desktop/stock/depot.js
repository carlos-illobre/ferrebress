/* Depósito (09 Stock, 11 Compras, 16 Conteos): los datos de la maqueta y las piezas que comparten sus
   pantallas. Lo cargan todas las del bloque, después de ../../common/icons.js y antes de su propio JS:
     DEPOT.products, DEPOT.suppliers, DEPOT.sectors…   los datos, inventados y creíbles
     DEPOT.openStock(pid)                               la parte de stock de la ficha (09 · pantalla 2), hoja lateral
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
  var SUPPLIERS = [
    { id: "bul", name: "Bulonera Centro", phone: "11 5555-0211", term: 30, contact: "Mostrador de ventas", email: "ventas@buloneracentro.example" },
    { id: "hid", name: "Hidráulica Oeste", phone: "221 555-0236", term: 0, contact: "Gustavo, el viajante" },
    { id: "ele", name: "Eléctrica Moreno", phone: "11 5555-0248", term: 30, contact: "Pedidos" },
    { id: "pin", name: "Pinturas Mayorista Norte", phone: "11 5555-0257", term: 30, contact: "Atención a comercios" },
    { id: "her", name: "Herramientas del Plata", phone: "11 5555-0263", term: 60, contact: "Viajante zona sur" },
    { id: "r3", name: "Distribuidora Ruta 3", phone: "11 5555-0270", term: 60, contact: "" }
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
    ["tape", "Cinta métrica 5 m", "Stanley", "ST-5M", "un.", null, { entered: 24, since: "3/11", sector: "med", sup: "her", cost: 6800, abc: "B", photo: "measuring-tape" }],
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
    ["extension", "Prolongador 3 tomas 5 m", "Tecnolux", "TL-P35", "un.", null, { entered: 6, since: "5/12", sector: null, sup: "ele", cost: 7400, abc: "C", gone: true }],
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
      body = '<div class="empty" style="padding:32px 8px"><div class="badge">' + FB.icon("history", "icon-xl") + '</div><div class="t-section">Todavía no se movió</div><p>' +
        (p.stock == null ? "Está «sin contar»: su primer número sale de contarlo, en Conteos, o de un «Hay N»." : "Cuando se venda, entre una compra o se ajuste, cada cambio aparece acá.") + "</p></div>";
    } else {
      body = '<div class="hist">' + items.map(function (it) {
        var who = person(it.who);
        var ref = it.ref ? (FB.can("sell") || it.link !== "today-sales" ? ' <a class="link" href="#" data-go="' + it.link + '">' + it.ref + "</a>" : " " + it.ref) : (it.link ? ' <a class="link" href="#" data-go="' + it.link + '">Ver el conteo</a>' : "");
        var right = it.entered != null ? '<span class="num">+ ' + FB.qty(it.entered, p.unit) + "</span><small>sigue «sin contar»</small>" :
          '<span class="num">' + FB.qty(it.to, p.unit) + "</span><small>había " + FB.qty(it.from, p.unit) + " · " + (it.to >= it.from ? "+ " : "− ") + FB.qty(Math.abs(it.to - it.from), p.unit) + "</small>";
        return '<div class="hist-item"><span class="ico ' + it.kind + '">' + FB.icon(icons[it.kind], "icon-s") + '</span><div><div class="what">' + it.what + ref + "</div></div>" +
          '<div class="from">' + right + "</div>" +
          '<div class="who">' + who.name + " · " + it.when + (it.motive ? " · Motivo: " + it.motive : "") + "</div>" +
          (it.note ? '<div class="note">' + FB.esc(it.note) + "</div>" : "") + "</div>";
      }).join("") + '</div><div class="load-more" data-more><span class="spinner" style="width:14px;height:14px;border-width:2px"></span>Bajando los cambios anteriores…</div>';
    }
    var d = FB.drawer({ title: "Historia del stock", subtitle: FB.esc(p.desc) + " · del más nuevo al más viejo", body: body,
      foot: '<span class="t-detail">La ve cualquiera con sesión. Los costos no se muestran.</span><span class="spacer"></span><button class="btn btn-plain" data-close>Cerrar <span class="hint">Esc</span></button>' });
    var more = FB.$("[data-more]", d.el);
    if (more) setTimeout(function () { if (document.contains(more)) more.innerHTML = FB.icon("circle-check", "icon-s") + "Esos son todos los cambios desde que se cargó el producto"; }, 1400);
    if (FB.offline()) d.body.innerHTML = '<div class="notice">' + FB.icon("wifi-off", "icon") + '<div class="grow">La historia del stock necesita conexión. Se ve cuando vuelva internet.</div></div>';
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

  function openAdjust(pid, mode, o) {
    o = o || {};
    var FB = window.FB, $ = FB.$, $$ = FB.$$, p = prod(pid);
    var S = { mode: mode || "set", motive: mode === "take" ? null : "count", raceSeen: false };
    var unitLabel = p.unit;
    var body = FB.h('<div style="display:grid;gap:16px">' +
      '<div class="segmented block" role="tablist"><button data-m="set" data-key="Y">' + FB.icon("list-checks", "icon-s") + 'Hay N <span class="t-muted" style="font-weight:600">· digo cuántas hay</span></button><button data-m="take" data-key="S">' + FB.icon("minus", "icon-s") + 'Sacar N <span class="t-muted" style="font-weight:600">· saco algunas</span></button></div>' +
      '<div class="adj-qty"><div class="field"><label for="adj-n" data-lab></label><div class="input-group lg"><input id="adj-n" class="input num" inputmode="decimal" autocomplete="off"><span class="affix end">' + unitLabel + '</span></div><div class="error-text" data-err hidden></div></div>' +
      '<div style="padding-top:2px;text-align:right" data-now><div class="t-label" style="margin-bottom:10px">Figura</div>' + qtyHtml(p) + "</div></div>" +
      '<div class="adj-calc" data-calc></div>' +
      '<div class="field"><div class="label">Motivo <span class="optional">↑ ↓ o su número</span></div><div class="motives" data-motives></div><div class="error-text" data-merr hidden></div></div>' +
      '<div class="field"><label for="adj-note">Nota <span class="optional" data-optional>opcional</span></label><input id="adj-note" class="input" placeholder="Por ejemplo: se cayó del estante al reponer" autocomplete="off"><div class="error-text" data-nerr hidden></div></div>' +
      '<div data-warns style="display:grid;gap:8px"></div>' +
      "</div>");
    var foot = FB.h('<div style="display:contents"><span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok"><span data-oklab>Guardar</span><span class="hint">Enter</span></button></div>');
    var d = FB.dialog({ size: "", icon: "list-checks", title: FB.esc(p.desc), subtitle: p.brand + " · " + p.code + (sector(p.sector) ? " · " + sector(p.sector).name : ""), body: body, foot: foot, focus: "#adj-n" });
    var inp = $("#adj-n", d.el), note = $("#adj-note", d.el);

    function motivesFor() { return MOTIVES.filter(function (m) { return S.mode === "set" ? m.set : m.take; }); }
    function paintMode() {
      $$("[data-m]", d.el).forEach(function (b) { b.classList.toggle("is-selected", b.dataset.m === S.mode); });
      $("[data-lab]", d.el).textContent = S.mode === "set" ? "¿Cuántas hay?" : "¿Cuántas sacás?";
      var list = motivesFor();
      if (S.motive && !list.some(function (m) { return m.id === S.motive; })) S.motive = null;
      if (S.mode === "set" && !S.motive) S.motive = "count";
      $("[data-motives]", d.el).innerHTML = list.map(function (m, i) {
        return '<button class="motive' + (m.id === S.motive ? " is-selected" : "") + '" data-row data-mo="' + m.id + '" data-key="' + (i + 1) + '"><span class="n">' + (i + 1) + "</span>" + m.name + "</button>";
      }).join("");
      FB.decorate($("[data-motives]", d.el));
      $$("[data-mo]", d.el).forEach(function (b) { b.addEventListener("click", function () { S.motive = b.dataset.mo; $("[data-merr]", d.el).hidden = true; paintMode(); inp.focus(); }); });
      calc();
    }
    function warn(cls, icon, html) { return '<div class="notice ' + cls + ' fade-in">' + FB.icon(icon, "icon") + '<div class="grow">' + html + "</div></div>"; }
    function calc() {
      var r = inp.value.trim() ? parseQty(inp.value, p.unit, { positive: S.mode === "take" }) : null;
      var c = $("[data-calc]", d.el), w = $("[data-warns]", d.el), err = $("[data-err]", d.el);
      var ok = $('[data-act="ok"]', d.el), lab = $("[data-oklab]", d.el);
      inp.parentNode.classList.remove("is-invalid"); err.hidden = true; w.innerHTML = "";
      var warns = [];
      if (!r) { c.innerHTML = '<span class="t-detail">' + (S.mode === "set" ? "Escribí cuántas hay y se ve la cuenta." : "Escribí cuántas sacás y se ve cuántas quedan.") + "</span>"; lab.textContent = S.mode === "set" ? "Guardar" : "Sacar"; return null; }
      if (r.error) { showErr(r.error); c.innerHTML = '<span class="t-detail">—</span>'; return null; }
      var n = r.value, before = p.stock, after;
      if (S.mode === "set") {
        after = n;
        if (before == null) c.innerHTML = FB.icon("circle-check", "icon-s") + "<span>Estaba sin contar: pasa a tener <span class=num>" + FB.qty(n, p.unit) + "</span></span>";
        else if (n === before) c.innerHTML = FB.icon("circle-check", "icon-s") + "<span>Hay <span class=num>" + FB.qty(n, p.unit) + "</span>, como figura: queda anotado que se revisó</span>";
        else c.innerHTML = FB.icon("calculator", "icon-s") + "<span>Había <span class=num>" + FB.qty(before, p.unit) + "</span>, hay <span class=num>" + FB.qty(n, p.unit) + "</span>: se " + (n < before ? "restan" : "suman") + " <span class=num>" + FB.qty(Math.abs(n - before), p.unit) + "</span></span>";
        lab.textContent = "Guardar: hay " + FB.qty(n, p.unit);
      } else {
        if (before != null && n > before) {
          showErr("No podés sacar " + FB.qty(n, p.unit) + ": figuran " + FB.qty(before, p.unit) + " Si en el estante hay otra cantidad, decilo con «Hay N».", true);
          c.innerHTML = '<span class="t-detail">—</span>'; return null;
        }
        after = before == null ? null : before - n;
        c.innerHTML = before == null ? FB.icon("info", "icon-s") + "<span>Está sin contar: se anota que sacaste <span class=num>" + FB.qty(n, p.unit) + "</span> y sigue sin contar</span>"
          : FB.icon("calculator", "icon-s") + "<span>Hay <span class=num>" + FB.qty(before, p.unit) + "</span>, quedan <span class=num>" + FB.qty(after, p.unit) + "</span></span>";
        lab.textContent = "Sacar " + FB.qty(n, p.unit);
      }
      if (before != null && after != null && bigChange(before, after)) warns.push(warn("urgent", "triangle-alert", "<b>Es un cambio grande:</b> queda anotado para revisar, en Anomalías. Se guarda igual."));
      if (p.reserved && after != null && after < p.reserved) warns.push(warn("urgent", "user-check", "Hay <b>" + p.reserved + " apartados</b> para el pedido de " + CUSTOMERS[p.order || "rq"] + ". Con " + FB.qty(after, p.unit) + " no alcanzan: el pedido vuelve a «Pendiente»."));
      if (S.mode === "take" && S.motive === "faulty") warns.push(warn("info", "shield-alert", "Lo que sacás va a <b>Fallados</b>, con " + sup(p.sup).name + ", para reclamárselo."));
      if (S.mode === "take" && S.motive === "return") warns.push(warn("info", "truck", "Sale del stock y no va a Fallados. Si " + sup(p.sup).name + " te lo acredita, cargá su nota de crédito en Negocio → Proveedores."));
      if (p.anomaly && S.mode === "set") warns.push(warn("info", "circle-check", "Se vendieron " + FB.qty(p.anomaly, p.unit) + " sin stock: con este «Hay N» se cierra la anomalía «no inventariado»."));
      w.innerHTML = warns.join("");
      return { n: n, before: before, after: after };
    }
    function showErr(text, offerSet) {
      var err = $("[data-err]", d.el);
      inp.parentNode.classList.add("is-invalid");
      err.innerHTML = FB.icon("circle-alert", "icon-s") + "<span>" + text + (offerSet ? ' <button class="link" data-act="to-set" style="font:inherit">Hacer «Hay N»</button>' : "") + "</span>";
      err.hidden = false;
      var b = $('[data-act="to-set"]', err); if (b) b.addEventListener("click", function () { S.mode = "set"; inp.value = ""; paintMode(); inp.focus(); });
    }
    function confirm() {
      var res = calc();
      if (!inp.value.trim()) { showErr(S.mode === "set" ? "Escribí cuántas hay. Vale 0." : "Escribí cuántas sacás: va una cantidad mayor que 0."); inp.focus(); return; }
      if (!res) { inp.focus(); return; }
      if (!S.motive) { var me = $("[data-merr]", d.el); me.innerHTML = FB.icon("circle-alert", "icon-s") + "Elegí el motivo: por ejemplo «Rotura» o «Uso del local»."; me.hidden = false; return; }
      if (S.motive === "other" && !note.value.trim()) { var ne = $("[data-nerr]", d.el); ne.innerHTML = FB.icon("circle-alert", "icon-s") + "Con «Otro», contá en la nota qué pasó: sin nota no se guarda."; ne.hidden = false; note.classList.add("is-invalid"); note.focus(); return; }
      var ok = $('[data-act="ok"]', d.el);
      if (FB.offline()) return;
      if (adjustMode === "race" && S.mode === "set" && !S.raceSeen) {
        S.raceSeen = true;
        FB.busy(ok, 500, null, function () {
          p.stock = 11;
          calc(); $("[data-warns]", d.el).insertAdjacentHTML("afterbegin", warn("error", "users", "<b>Lo cambió otra persona recién: ahora hay " + FB.qty(11, p.unit) + "</b> Tu ajuste no se guardó. Mirá la cuenta y decidí de nuevo."));
          var now = FB.$("[data-now]", d.el); if (now) now.innerHTML = '<div class="t-label" style="margin-bottom:10px">Figura</div>' + qtyHtml(p);
          if (o.onChange) o.onChange(p);
        });
        return;
      }
      if (adjustMode === "fail") {
        FB.busy(ok, 1200, "Guardando…", function () {
          $("[data-warns]", d.el).insertAdjacentHTML("afterbegin", '<div class="notice error fade-in">' + FB.icon("circle-x", "icon") + '<div class="grow"><b>No se pudo guardar:</b> el servidor no contestó a tiempo. Lo que escribiste sigue acá.<div class="actions"><button class="btn sm" data-act="retry">' + FB.icon("refresh-cw", "icon-s") + "Reintentar</button></div></div></div>");
          var rb = $('[data-act="retry"]', d.el); rb.addEventListener("click", function () { adjustMode = "ok"; rb.closest(".notice").remove(); confirm(); });
        });
        return;
      }
      FB.busy(ok, 350, null, function () {
        var prev = { stock: p.stock, entered: p.entered, anomaly: p.anomaly };
        if (S.mode === "set") { p.stock = res.n; p.entered = null; p.anomaly = 0; }
        else if (p.stock != null) p.stock = res.after;
        d.close("ok");
        var mo = MOTIVES.filter(function (m) { return m.id === S.motive; })[0].name;
        var text = S.mode === "set" ? (prev.stock == null ? "Ahora hay " + FB.qty(res.n, p.unit) + ": dejó de estar sin contar" : res.n === prev.stock ? "Quedó revisado: hay " + FB.qty(res.n, p.unit) : "Ajustaste a " + FB.qty(res.n, p.unit) + " (había " + FB.qty(prev.stock, p.unit) + ")")
          : "Sacaste " + FB.qty(res.n, p.unit) + " · " + mo + (S.motive === "faulty" ? " · va a Fallados" : "");
        FB.toast(text, { ok: true, undo: function () { p.stock = prev.stock; p.entered = prev.entered; p.anomaly = prev.anomaly; FB.toast("Deshiciste el ajuste: volvió a " + (p.stock == null ? "sin contar" : FB.qty(p.stock, p.unit))); if (o.onChange) o.onChange(p); } });
        if (o.onChange) o.onChange(p);
      });
    }
    $$("[data-m]", d.el).forEach(function (b) { b.addEventListener("click", function () { S.mode = b.dataset.m; paintMode(); inp.focus(); inp.select(); }); });
    inp.addEventListener("input", calc);
    note.addEventListener("input", function () { note.classList.remove("is-invalid"); $("[data-nerr]", d.el).hidden = true; });
    $('[data-act="ok"]', d.el).addEventListener("click", confirm);
    d.el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.altKey) { e.preventDefault(); e.stopPropagation(); confirm(); }
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !e.altKey) {
        e.preventDefault(); e.stopPropagation();
        var list = motivesFor(), i = list.map(function (m) { return m.id; }).indexOf(S.motive);
        i = i < 0 ? 0 : Math.max(0, Math.min(list.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
        S.motive = list[i].id; paintMode();
      }
    }, true);
    if (FB.offline()) {
      body.classList.add("is-offline-dim"); $('[data-act="ok"]', d.el).disabled = true;
      body.insertAdjacentElement("beforebegin", FB.h('<div class="offline-banner" style="margin:0 0 12px">' + FB.icon("wifi-off", "icon") + '<span class="grow">Ajustar el stock necesita conexión.</span></div>'));
    }
    paintMode();
    if (o.value != null) { inp.value = String(o.value).replace(".", ","); calc(); }
    return d;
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
      var html = '<div class="st-head">' + thumb(p) + '<div style="min-width:0"><div class="t-detail">' + FB.esc(p.brand + " · " + p.code) + "</div>" +
        '<div class="t-detail">Proveedor en uso: ' + s.name + "</div></div></div>" +
        '<div class="st-big"><div><div class="t-label">Hay</div><div class="t-number num" data-big>' + (p.stock == null ? "sin contar" : "<span>" + FB.qty(p.stock, p.unit) + "</span>") + "</div>" +
        (p.stock == null ? '<div class="t-detail">' + (p.entered ? "Entraron " + FB.qty(p.entered, p.unit) + " desde el " + p.since + ". Su primer número sale de contarlo o de un «Hay N»." : "Nadie dijo todavía cuánto hay. Su primer número sale de contarlo o de un «Hay N».") + "</div>" : "") +
        "</div>" + '<div class="dp-marks" style="justify-content:flex-end">' + marksHtml(p) + "</div></div>";
      if (p.reserved) html += '<div class="notice info">' + FB.icon("user-check", "icon") + '<div class="grow"><b>' + p.reserved + (p.reserved === 1 ? " apartado" : " apartados") + "</b> para el pedido de " + CUSTOMERS[p.order || "rq"] + " · libres: " + FB.qty(free(p), p.unit) + ' · <a class="link" href="#" data-go="customer-orders">Ver el pedido</a></div></div>';
      if (p.gone) html += '<div class="notice urgent">' + FB.icon("ban", "icon") + '<div class="grow"><b>Está dado de baja.</b> ' + (p.stock == null ? "Se sigue vendiendo mientras tenga lo que entró por compras." : "Se sigue vendiendo, con su último precio, mientras tenga stock.") + "</div></div>";
      if (p.anomaly) html += '<div class="notice error">' + FB.icon("circle-alert", "icon") + '<div class="grow">Se vendieron <b>' + FB.qty(p.anomaly, p.unit) + " sin stock</b>: tiene abierta la anomalía «no inventariado». Un «Hay N» o contarlo la cierra.</div></div>";
      if (canAdj) html += '<div class="st-actions' + (off ? " is-offline-dim" : "") + '"><button class="btn" data-act="set" data-key="Y">' + FB.icon("list-checks", "icon-s") + 'Hay N</button><button class="btn" data-act="take" data-key="S">' + FB.icon("minus", "icon-s") + "Sacar N</button></div>";
      if (off) html += '<div class="notice">' + FB.icon("wifi-off", "icon") + '<div class="grow">Sin conexión: «Hay N», «Sacar N», el mínimo y el sector necesitan conexión. Lo que ves es de las 11:32.</div></div>';
      html += '<div class="card"><div class="card-body" style="padding-top:6px;padding-bottom:6px">' +
        '<div class="st-row"><span class="lab">Sector</span><span class="val">' + (sec ? sec.name : '<span class="pill outline">Sin sector</span>') + "</span>" + (canSec ? '<button class="btn sm btn-soft' + (off ? " is-disabled" : "") + '" data-act="sector" data-key="C">' + FB.icon("pencil", "icon-s") + "Cambiar</button>" : "") + "</div>" +
        '<div class="st-row"><span class="lab">Mínimo</span><span class="val">' + (canMin && !off ?
          '<div class="input-group"><input class="input num" id="st-min" data-key="M" inputmode="decimal" placeholder="Sin mínimo" value="' + (p.min != null ? String(p.min).replace(".", ",") : "") + '"><span class="affix end">' + p.unit + "</span></div>" :
          (p.min != null ? FB.qty(p.min, p.unit) : '<span class="t-muted">Sin mínimo</span>')) + '<div class="error-text" data-minerr hidden style="margin-top:4px"></div></span></div>' +
        (p.box ? '<div class="st-row"><span class="lab">Viene de a</span><span class="val">' + FB.qty(p.box, p.unit) + (p.boxName ? " (" + p.boxName + ")" : "") + "</span></div>" : "") +
        "</div></div>" +
        '<button class="btn btn-soft block" data-act="history" data-key="T" style="justify-content:flex-start">' + FB.icon("history", "icon-s") + '<span class="grow">Historia del stock</span>' + FB.icon("chevron-right", "icon-s") + "</button>";
      d.body.innerHTML = html;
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
    d = FB.drawer({ title: FB.esc(p.desc), subtitle: "La ficha, en la parte de stock",
      foot: '<a class="btn btn-plain" href="#" data-go="products">' + FB.icon("external-link", "icon-s") + 'Ver la ficha completa</a><span class="spacer"></span><button class="btn btn-plain" data-close>Cerrar <span class="hint">Esc</span></button>' });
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
    { id: "0141", sup: "hid", status: "sent", date: "02/12", made: ["lf", "01/12 18:20"], sent: ["lf", "02/12 9:02"], days: 6, lines: [L("flex", "HO-F40", 12), L("teflon", "HO-T34", 20), L("silicone", "HO-S280", 12), L("faucet", "HO-411", 2, 0, "lh")] },
    { id: "0139", sup: "ele", status: "partial", date: "24/11", made: ["lf", "23/11 17:40"], sent: ["lf", "24/11 8:50"], days: 14, late: true, purchases: ["0467"], lines: [L("lamp", "EM-12F", 40, 40), L("extension", "EM-P35", 6, 6), L("socket", "EM-PL27", 20, 20), L("outlet", "EM-TD10", 12, 0, "oo"), L("plug", "EM-FM10", 24, 0)] },
    { id: "0138", sup: "her", status: "sent", date: "27/11", made: ["mp", "27/11 10:15"], sent: ["mp", "27/11 10:16"], days: 11, late: true, lines: [L("hammer", "HP-428", 6), L("bits", "HP-PH2", 10)] },
    { id: "0137", sup: "pin", status: "received", date: "18/11", made: ["lf", "17/11 19:00"], sent: ["lf", "18/11 8:30"], purchases: ["0463"], lines: [L("paint", "PM-LI4", 8, 8), L("thinner", "PM-AG1", 12, 12), L("roller", "PM-R22", 6, 6), L("brush", "PM-P15", 12, 12), L("pva", "PM-CV1", 6, 6), L("paint20", "PM-LI20", 2, 2)] },
    { id: "0135", sup: "r3", status: "cancelled", date: "12/11", made: ["mp", "12/11 9:40"], sent: ["mp", "12/11 9:41"], end: ["lf", "15/11 11:20", "Ya no reparten en la zona"], lines: [L("disc", "R3-115", 25), L("hammer", "R3-M27", 4)] },
    { id: "0133", sup: "bul", status: "closed", date: "04/11", made: ["lf", "04/11 18:10"], sent: ["lf", "04/11 18:12"], end: ["lf", "20/11 10:02", "Las arandelas de 3/8\" no las van a traer"], purchases: ["0459"], lines: [L("plugs", "BC-S8T", 20, 20), L("screws", "BC-1081", 40, 40), L("ties", "BC-P200", 10, 10), L("washers38", "BC-AR38", 3, 0), L("nails", "BC-2210", 15, 15), L("bolts", "BC-2241", 5, 5), L("glue", "BC-C250", 6, 6), L("t2", "BC-T2", 5, 5)] },
    { id: "0131", sup: "hid", status: "received", date: "29/10", made: ["ag", "29/10 9:10"], sent: ["ag", "29/10 9:12"], purchases: ["0462"], lines: [L("faucet", "HO-411", 4, 4), L("valve", "HO-LP12", 6, 6), L("teflon", "HO-T34", 30, 30)] }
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
