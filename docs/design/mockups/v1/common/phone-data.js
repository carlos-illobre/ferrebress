/* Los datos de ejemplo del celular: los mismos productos, precios, clientes, sectores y personas que la
   computadora de la versión 1 (desktop/sale, desktop/products, desktop/stock). Los precios cierran con la
   cuenta de 07 · R2.2: costo × (1 + margen) × (1 + IVA), redondeado hacia arriba al paso de $ 1.000.
   Expone window.PDATA. Se carga antes de phone-frame.js. */
(function () {
  "use strict";
  var STEP = 1000;
  /* Los sectores del local: la misma lista que common/stock-adjust.js */
  var SECTORS = window.FB_SECTORS || [
    { id: "mos", name: "Mostrador" }, { id: "fij", name: "Pasillo 1 · Fijaciones" }, { id: "gra", name: "Pasillo 1 · Granel" },
    { id: "her", name: "Pasillo 2 · Herramientas" }, { id: "med", name: "Pasillo 2 · Medición" }, { id: "pin", name: "Pinturería" },
    { id: "san", name: "Sanitarios" }, { id: "ele", name: "Electricidad" }, { id: "dep", name: "Depósito del fondo" }
  ];
  var SUPPLIERS = {
    ace: { name: "Aceros Litoral", list: "20/11/2026", days: 18, how: "Lista con IVA: se le saca el 21 %. Descuento general 20 % y Bahco 10 %." },
    bul: { name: "Bulonera Centro", list: "04/11/2026", days: 34, how: "Lista sin IVA. Descuento general 25 % y contado 5 %." },
    her: { name: "Herrajes Oeste", list: "30/10/2026", days: 39, how: "Lista sin IVA. Descuento general 15 %." },
    pin: { name: "Pinturas Ribera", list: "01/11/2026", days: 37, how: "Lista sin IVA. Descuento general 30 %." },
    ele: { name: "Eléctrica Moreno", list: "28/11/2026", days: 10, how: "Lista sin IVA, sin descuentos." },
    hid: { name: "Sanitarios del Parque", list: "15/10/2026", days: 54, how: "Lista sin IVA. Descuento general 12 %." },
    own: { name: "Lista propia", list: "15/10/2026", days: 54, how: "Precio de costo cargado a mano." }
  };
  /* p: precio de venta; c: costo (con centavos); m: margen %; s: proveedores [{sid, code, cost}] (el primero, en uso) */
  var PRODUCTS = [
    { id: "grinder", desc: "Amoladora angular 115 mm 850 W", brand: "Dowen Pagio", code: "DP-AA850", barcode: "7790001000253", unit: "un.", p: 80000, c: 43900.4, m: 50, stock: 2, min: 3, low: true, sector: "her", s: [{ sid: "bul", code: "BC-AA850", cost: 43900.4 }] },
    { id: "hinge", desc: "Bisagra munición 3\" bronce platil", brand: "Currao", code: "BM-3BP", barcode: "", unit: "un.", p: 5000, c: 2050.2, m: 100, stock: 36, sector: "fij", s: [{ sid: "her", code: "HO-B3", cost: 2050.2 }] },
    { id: "cable", desc: "Cable unipolar 2,5 mm² celeste", brand: "Pirelli", code: "CU-25C", barcode: "", unit: "m", p: 2000, c: 820.15, m: 100, stock: 182.5, sector: "ele", s: [{ sid: "ele", code: "EM-2.5C", cost: 820.15 }] },
    { id: "faucet", desc: "Canilla monocomando cocina", brand: "FV", code: "FV-411", barcode: "7790001000260", unit: "un.", p: 20000, c: 13200, m: 25, stock: 4, reserved: 1, sector: "san", s: [{ sid: "hid", code: "SP-411", cost: 13200 }] },
    { id: "lock", desc: "Cerradura de embutir 503 para puerta placa", brand: "Prive", code: "PR-503", barcode: "7790001000239", unit: "un.", p: 25000, c: 13700, m: 50, stock: 4, sector: "her", s: [{ sid: "her", code: "HO-503", cost: 13700 }] },
    { id: "tapeel", desc: "Cinta aisladora 20 m negra", brand: "Tacsa", code: "TC-20N", barcode: "7790001000222", unit: "un.", p: 3000, c: 1200, m: 100, stock: 48, sector: "ele", s: [{ sid: "ele", code: "EM-CA20", cost: 1200 }] },
    { id: "teflon", desc: "Cinta de teflón 3/4\" × 10 m", brand: "Sellador", code: "SE-T34", barcode: "7790001000130", unit: "un.", p: null, c: 800, m: null, stock: 50, noPrice: true, sector: "san", s: [{ sid: "hid", code: "SP-T34", cost: 800 }] },
    { id: "tape", desc: "Cinta métrica 5 m × 19 mm", brand: "Stanley", code: "ST-5M", barcode: "7790001000062", unit: "un.", p: 11000, c: 5980, m: 50, stock: null, entered: 6, sector: "med", photo: "measuring-tape", s: [{ sid: "bul", code: "BC-ST5", cost: 5980 }] },
    { id: "nails", desc: "Clavos punta París 2\"", brand: "Acindar", code: "CL-PP2", barcode: "", unit: "kg", p: 4000, c: 2150, m: 50, stock: 12.5, sector: "gra", photo: "nails", s: [{ sid: "bul", code: "BC-CPP2", cost: 2150 }] },
    { id: "kit", kind: "combo", desc: "Kit canilla monocomando + 2 flexibles", brand: "Combo · 10 % menos", code: "CB-0012", barcode: "", unit: "un.", p: 27000, sector: "san",
      components: [{ desc: "Canilla monocomando cocina", brand: "FV", qty: 1, price: 20000 }, { desc: "Flexible mallado 1/2\" × 40 cm", brand: "Hidro 3", qty: 2, price: 5000 }] },
    { id: "key", kind: "service", desc: "Copia de llave común", brand: "Servicio · lista propia", code: "SV-001", barcode: "", unit: "un.", p: 3500 },
    { id: "flex", desc: "Flexible mallado 1/2\" × 40 cm", brand: "Hidro 3", code: "H3-F40", barcode: "7790001000277", unit: "un.", p: 5000, c: 2050, m: 100, stock: 10, min: 12, low: true, sector: "san", s: [{ sid: "hid", code: "SP-F40", cost: 2050 }] },
    { id: "lamp", desc: "Lámpara LED 12 W luz fría E27", brand: "Macroled", code: "ML-12F", barcode: "7790001000116", unit: "un.", p: 3000, c: 1210, m: 100, stock: 60, sector: "ele", photo: "lamp", s: [{ sid: "ele", code: "EM-L12F", cost: 1210 }] },
    { id: "lamp9", desc: "Lámpara LED 9 W luz cálida E27", brand: "Macroled", code: "ML-09C", barcode: "7790001000215", unit: "un.", p: null, c: 990, m: null, stock: 24, noPrice: true, sector: "ele", s: [{ sid: "ele", code: "EM-L9C", cost: 990 }] },
    { id: "paint", desc: "Látex interior blanco mate 4 L", brand: "Alba", code: "AL-LI4", barcode: "7790001000055", unit: "un.", p: 38000, c: 20600, m: 50, stock: 5, reserved: 2, reservedFor: "Graciela Benítez", sector: "pin", photo: "paint", s: [{ sid: "pin", code: "PR-LI4", cost: 20600 }] },
    { id: "wrench", desc: "Llave combinada 13 mm", brand: "Bremen", code: "BR-LC13", barcode: "7790001000086", unit: "un.", p: 7000, c: 3750, m: 50, stock: 14, sector: "her", photo: "combination-wrench", s: [{ sid: "bul", code: "BC-LC13", cost: 3750 }] },
    { id: "hammer", desc: "Martillo carpintero 27 mm mango de fibra", brand: "Bahco", code: "BAH-428", barcode: "7790001000017", unit: "un.", p: 24000, c: 15850.12, m: 25, stock: 8, min: 3, sector: "her", photo: "hammer",
      s: [{ sid: "ace", code: "BAH-428", cost: 15850.12, lp: "26.637,00", lpNote: "con IVA" }, { sid: "bul", code: "BC-M27", cost: 16316.25, lp: "22.900,00", lpNote: "sin IVA" }] },
    { id: "bit8", desc: "Mecha acero rápido HSS 8 mm", brand: "Ezeta", code: "EZ-HSS8", barcode: "7790001000024", unit: "un.", p: 6000, c: 2450, m: 100, stock: 34, sector: "mos", photo: "drill-bit", s: [{ sid: "bul", code: "BC-HSS8", cost: 2450 }] },
    { id: "pliers", desc: "Pinza universal 8\" aislada", brand: "Bahco", code: "BAH-2678", barcode: "7790001000079", unit: "un.", p: 19000, c: 12350, m: 25, stock: 6, sector: "her", photo: "pliers", s: [{ sid: "ace", code: "BAH-2678", cost: 12350 }] },
    { id: "bits", desc: "Puntas Phillips PH2 × 10 unidades", brand: "Tramontina", code: "TR-PH2", barcode: "7790001000093", unit: "un.", p: 5000, c: 2020, m: 100, stock: 22, sector: "mos", photo: "screwdriver-bits", s: [{ sid: "bul", code: "BC-PH2", cost: 2020 }] },
    { id: "holesaw", desc: "Sierra copa bimetálica 32 mm", brand: "Ezeta", code: "EZ-SC32", barcode: "7790001000123", unit: "un.", p: 9000, c: 4900, m: 50, stock: 2, discontinued: true, sector: "her", s: [{ sid: "bul", code: "BC-SC32", cost: 4900 }] },
    { id: "plugs", desc: "Tarugos nylon S8 con tope × 100", brand: "Fischer", code: "FI-S8T", barcode: "7790001000031", unit: "un.", p: 6000, c: 3280, m: 50, stock: 3, min: 10, low: true, sector: "fij", photo: "wall-plugs", s: [{ sid: "bul", code: "BC-S8T", cost: 3280 }] },
    { id: "screws", desc: "Tornillos autoperforantes 8 × 1\" × 100", brand: "Fixser", code: "FX-AP81", barcode: "7798123400017", barcodeManual: true, unit: "un.", p: 8000, c: 4350, m: 50, stock: 40, sector: "fij", photo: "screws", s: [{ sid: "bul", code: "BC-AP81", cost: 4350 }] },
    { id: "paintx", desc: "Látex exterior blanco 10 L", brand: "Alba", code: "AL-LE10", barcode: "7790001000208", unit: "un.", p: null, c: 51200, m: null, stock: 3, noPrice: true, sector: "pin", s: [{ sid: "pin", code: "PR-LE10", cost: 51200 }] }
  ];
  var CLIENTS = [
    { id: "rq", name: "Ramón Quiroga", phone: "11 5555-0142", debt: 85000, account: true, limit: 150000, late: 47, doc: "DNI en la ficha", note: "Debe desde hace 47 días" },
    { id: "oo", name: "Obras del Oeste SRL", phone: "221 555-0188", credit: 7000, discount: 5, account: true, limit: 300000, doc: "CUIT 30-11111111-8", note: "5 % de descuento" },
    { id: "gb", name: "Graciela Benítez", phone: "11 5555-0177", note: "Tiene un pedido apartado" },
    { id: "lh", name: "Taller Los Hornos", phone: "221 555-0131", debt: 12000, account: true, limit: 50000 },
    { id: "js", name: "Julián Sosa", phone: "11 5555-0109" }
  ];
  var BARCODES = {}; PRODUCTS.forEach(function (p) { if (p.barcode) BARCODES[p.barcode] = p; });
  function product(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }
  function sector(id) { return SECTORS.filter(function (s) { return s.id === id; })[0] || null; }
  function norm(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  /* La búsqueda del catálogo (07 · R3): todas las palabras, en la descripción, la marca o el código */
  function search(text, list) {
    var words = norm(text).split(/\s+/).filter(Boolean);
    return (list || PRODUCTS).filter(function (p) {
      var hay = norm(p.desc + " " + p.brand + " " + p.code + " " + (p.barcode || ""));
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
  }
  function photoSrc(p) { return p.photo ? "../../common/photos/" + p.photo + ".webp" : null; }
  function thumb(p, cls) {
    var src = photoSrc(p);
    if (src) return '<span class="thumb ' + (cls || "") + '"><img src="' + src + '" alt=""></span>';
    var ic = p.kind === "service" ? "hand" : p.kind === "combo" ? "boxes" : "package";
    return '<span class="thumb ' + (cls || "") + '"><i class="icon" data-icon="' + ic + '"></i></span>';
  }
  /* «Así se calcula» (07 · R2.6): el costo × (1 + margen) × (1 + IVA), el precio sin redondear y el redondeo */
  function calc(p, margin) {
    var m = margin == null ? p.m : margin;
    if (p.c == null || m == null) return null;
    var withM = p.c * (1 + m / 100), withVat = withM * 1.21, price = Math.ceil(withVat / STEP) * STEP;
    return { cost: p.c, margin: m, withM: withM, withVat: withVat, price: price, rounding: price - withVat };
  }
  function cents(n) { var f = n.toFixed(2).split("."); return "$ " + f[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + f[1]; }
  var QUICK = [300, 200, 100, 50, 25]; // los márgenes rápidos de Administración (06 · R4.1)
  window.PDATA = { STEP: STEP, SECTORS: SECTORS, SUPPLIERS: SUPPLIERS, PRODUCTS: PRODUCTS, CLIENTS: CLIENTS, BARCODES: BARCODES, QUICK: QUICK,
    product: product, sector: sector, norm: norm, search: search, thumb: thumb, photoSrc: photoSrc, calc: calc, cents: cents };
})();
