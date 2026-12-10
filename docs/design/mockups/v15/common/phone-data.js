/* Los datos de ejemplo del celular, una sola fuente para todas sus pantallas. Los mismos que la computadora
   (desktop/products/catalog-data.js): proveedores, listas y productos, con las cuentas de verdad del costo
   (08 · R3.3) y del precio (07 · R2.2). Expone dos vistas de lo mismo:
     window.CAT    el catálogo completo, como en la computadora (Duplicados, Listas, Ver qué cambia, El proveedor,
                   Lista propia y Depósito, que toma de acá los proveedores);
     window.PDATA  lo mismo en la forma corta de las pantallas del celular (Vender, Cobrar, Productos, Conteos):
                   cada producto con su precio, su costo, su margen, su sector y sus proveedores ya calculados.
   Productos conoce así todos los productos de Duplicados y de Listas: «Ver la ficha» abre ../products/?p=<id>.
   Se carga antes de phone-frame.js. Datos inventados: teléfonos 11 5555-01xx, CUIT que no existen. */
(function () {
  "use strict";

  /* Íconos que faltan en el kit (Lucide 0.460, ISC). Van acá porque el kit no se toca: conviene
     pasarlos a common/icons.js. */
  var EXTRA = {
    "upload": "<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <polyline points=\"17 8 12 3 7 8\" /> <line x1=\"12\" x2=\"12\" y1=\"3\" y2=\"15\" />",
    "file-spreadsheet": "<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\" /> <path d=\"M14 2v4a2 2 0 0 0 2 2h4\" /> <path d=\"M8 13h2\" /> <path d=\"M14 13h2\" /> <path d=\"M8 17h2\" /> <path d=\"M14 17h2\" />",
    "merge": "<path d=\"m8 6 4-4 4 4\" /> <path d=\"M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22\" /> <path d=\"m20 22-5-5\" />",
    "bot": "<path d=\"M12 8V4H8\" /> <rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\" /> <path d=\"M2 14h2\" /> <path d=\"M20 14h2\" /> <path d=\"M15 13v2\" /> <path d=\"M9 13v2\" />",
    "mail": "<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\" /> <path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\" />",
    "trending-down": "<polyline points=\"22 17 13.5 8.5 8.5 13.5 2 7\" /> <polyline points=\"16 17 22 17 22 11\" />",
    "dollar-sign": "<line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"22\" /> <path d=\"M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6\" />",
    "arrow-up": "<path d=\"m5 12 7-7 7 7\" /> <path d=\"M12 19V5\" />",
    "arrow-down": "<path d=\"M12 5v14\" /> <path d=\"m19 12-7 7-7-7\" />",
    "maximize-2": "<polyline points=\"15 3 21 3 21 9\" /> <polyline points=\"9 21 3 21 3 15\" /> <line x1=\"21\" x2=\"14\" y1=\"3\" y2=\"10\" /> <line x1=\"3\" x2=\"10\" y1=\"21\" y2=\"14\" />",
    "equal-not": "<line x1=\"5\" x2=\"19\" y1=\"9\" y2=\"9\" /> <line x1=\"5\" x2=\"19\" y1=\"15\" y2=\"15\" /> <line x1=\"19\" x2=\"5\" y1=\"5\" y2=\"19\" />",
    "equal": "<line x1=\"5\" x2=\"19\" y1=\"9\" y2=\"9\" /> <line x1=\"5\" x2=\"19\" y1=\"15\" y2=\"15\" />",
    "map-pin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />",
    "file-question": "<path d=\"M12 17h.01\" /> <path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z\" /> <path d=\"M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3\" />"
  };
  Object.keys(EXTRA).forEach(function (k) { if (!window.ICONS[k]) window.ICONS[k] = EXTRA[k]; });

  var Q = new URLSearchParams(location.search);
  var STEP = 1000;                         // el paso del redondeo de Administración (06 · R3)
  var QUICK = [300, 200, 100, 50, 25];      // los márgenes rápidos (06 · R4.1), la tecla 1 el más alto
  var OLD_DAYS = 90;                        // un costo viejo no cuenta para el más barato (07 · R10.3)
  var REVIEW_PCT = 50;                      // «Para revisar» (06 · R8.1)
  var TODAY = new Date(2026, 11, 8);
  var RATE = Q.get("rate") === "none" ? null : { value: 1180, since: "2026-12-02" }; // la cotización (08 · R15.3)

  function d(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysAgo(s) { return Math.round((TODAY - d(s)) / 86400000); }
  function short(s) { var x = d(s); return String(x.getDate()).padStart(2, "0") + "/" + String(x.getMonth() + 1).padStart(2, "0"); }
  function long(s) { var x = d(s); return String(x.getDate()).padStart(2, "0") + "/" + String(x.getMonth() + 1).padStart(2, "0") + "/" + x.getFullYear(); }
  function ago(s) { var n = daysAgo(s); return n === 0 ? "hoy" : n === 1 ? "ayer" : "hace " + n + " días"; }
  function pct(n) { return String(Math.round(n * 100) / 100).replace(".", ","); }

  /* ---------------- Los proveedores (08 · R2, R3) ---------------- */
  var SUPPLIERS = [
    { id: "own", name: "Lista propia", own: true, vatIncluded: false, discounts: [], defaultVat: 21, currency: "ARS", onChange: "recalc" },
    { id: "bul", name: "Bulonera Centro", cuit: "30-11111111-8", seller: "Rubén Acosta", phone: "11 5555-0121", whatsapp: true, email: "ventas@bulonera.example", note: "Pasa los martes. Pedidos hasta las 12.", terms: 30,
      vatIncluded: false, discounts: [{ name: "General", pct: 25, brand: null }, { name: "Contado", pct: 5, brand: null }], defaultVat: 21, currency: "ARS", onChange: "recalc", reader: "Bulonera · planilla 2025" },
    { id: "ace", name: "Aceros Litoral", cuit: "30-22222222-7", seller: "Mariela Funes", phone: "341 555-0164", whatsapp: true, email: "pedidos@aceroslitoral.example", note: "", terms: 15,
      vatIncluded: true, discounts: [{ name: "General", pct: 20, brand: null }, { name: "Bahco", pct: 10, brand: "Bahco" }], defaultVat: 21, currency: "ARS", onChange: "recalc", reader: "Aceros Litoral · Excel" },
    { id: "dis", name: "Distribuidora Norte", cuit: "", seller: "Gustavo Ibarra", phone: "11 5555-0193", whatsapp: false, email: "", note: "Manda la lista en PDF.", terms: 60,
      vatIncluded: false, discounts: [{ name: "General", pct: 18, brand: null }], defaultVat: 21, currency: "ARS", onChange: "recalc" },
    { id: "ele", name: "Eléctrica Moreno", cuit: "30-33333333-6", seller: "Verónica Paz", phone: "11 5555-0156", whatsapp: true, email: "ventas@electricamoreno.example", note: "", terms: 30,
      vatIncluded: false, discounts: [], defaultVat: 21, currency: "ARS", onChange: "next", reader: "Eléctrica Moreno · CSV" },
    { id: "her", name: "Herrajes Oeste", cuit: "", seller: "Nicolás Bravo", phone: "11 5555-0178", whatsapp: true, email: "", note: "", terms: 60,
      vatIncluded: false, discounts: [{ name: "General", pct: 15, brand: null }], defaultVat: 21, currency: "ARS", onChange: "recalc" },
    { id: "imp", name: "Importadora Delta", cuit: "30-44444444-5", seller: "Carla Montes", phone: "11 5555-0110", whatsapp: false, email: "comercial@importadoradelta.example", note: "Lista en dólares, al oficial del día.", terms: 7,
      vatIncluded: false, discounts: [{ name: "General", pct: 10, brand: null }], defaultVat: 21, currency: "USD", onChange: "recalc", reader: "Importadora Delta · PDF" },
    { id: "pin", name: "Pinturas Ribera", cuit: "30-55555555-4", seller: "Sofía Lagos", phone: "11 5555-0187", whatsapp: true, email: "", note: "", terms: 30,
      vatIncluded: false, discounts: [{ name: "General", pct: 30, brand: null }], defaultVat: 21, currency: "ARS", onChange: "recalc", reader: "Pinturas Ribera · Excel" },
    { id: "san", name: "Sanitarios del Parque", cuit: "", seller: "", phone: "11 5555-0145", whatsapp: true, email: "", note: "Recién dado de alta: falta su primera lista.", terms: 0,
      vatIncluded: false, discounts: [], defaultVat: 21, currency: "ARS", onChange: "recalc" },
    { id: "fsu", name: "Ferretera Sur", inactive: true, inactiveSince: "2026-08-14", cuit: "30-66666666-3", seller: "Hugo Ferrari", phone: "11 5555-0133", whatsapp: false, email: "", note: "Cerró en agosto.", terms: 0,
      vatIncluded: false, discounts: [], defaultVat: 21, currency: "ARS", onChange: "recalc" }
  ];
  var SUP = {}; SUPPLIERS.forEach(function (s) { SUP[s.id] = s; });

  /* ---------------- Las listas de cada proveedor (08 · R6.7) ---------------- */
  // status: applied | waiting | unreadable | question | reading | discarded | applying
  var LISTS = [
    { id: "bul-1205", sid: "bul", date: "2026-12-05", status: "waiting", file: "Bulonera Centro - Lista 05-12-2026.xlsx", kind: "full", by: "Lucía Ferreyra", at: "Hoy 9:12", reader: "Bulonera · planilla 2025", rows: 1240 },
    { id: "bul-1104", sid: "bul", date: "2026-11-04", status: "applied", file: "Bulonera Centro - Lista 04-11-2026.xlsx", kind: "full", by: "Lucía Ferreyra", at: "04/11 10:20", appliedBy: "Lucía Ferreyra", appliedAt: "04/11 10:24", kept: true },
    { id: "bul-1002", sid: "bul", date: "2026-10-02", status: "applied", file: "Bulonera Centro - Lista 02-10-2026.xlsx", kind: "full", by: "Marcos Paz", at: "02/10 16:02", appliedBy: "Marcos Paz", appliedAt: "02/10 16:05", kept: false },
    { id: "bul-0918", sid: "bul", date: "2026-09-18", status: "discarded", file: "BC precios sept.xlsx", kind: "changes", by: "Marcos Paz", at: "18/09 11:40", discardedBy: "Lucía Ferreyra", discardedAt: "18/09 12:01", kept: false },
    { id: "ace-1120", sid: "ace", date: "2026-11-20", status: "applied", file: "LISTA ACEROS LITORAL NOV.xlsx", kind: "full", by: "Lucía Ferreyra", at: "21/11 9:30", appliedBy: "Lucía Ferreyra", appliedAt: "21/11 9:33", kept: true },
    { id: "ace-0805", sid: "ace", date: "2026-08-05", status: "applied", file: "LISTA ACEROS LITORAL AGO.xlsx", kind: "full", by: "Marcos Paz", at: "06/08 8:50", appliedBy: "Marcos Paz", appliedAt: "06/08 8:52", kept: false },
    { id: "dis-1201", sid: "dis", date: "2026-12-01", status: "unreadable", file: "norte_dic.pdf", kind: "full", by: "Lucía Ferreyra", at: "01/12 15:10", reason: "Es un PDF con dos columnas de precio y la IA alcanzó el tope de este mes", kept: true, noAi: true },
    { id: "dis-0710", sid: "dis", date: "2026-07-10", status: "applied", file: "Norte julio.xlsx", kind: "full", by: "Marcos Paz", at: "10/07 9:00", appliedBy: "Marcos Paz", appliedAt: "10/07 9:04", kept: true },
    { id: "ele-1128", sid: "ele", date: "2026-11-28", status: "applied", file: "moreno_precios.csv", kind: "full", by: "Tomás Rivas", at: "28/11 18:05", appliedBy: "Lucía Ferreyra", appliedAt: "29/11 8:40", kept: true },
    { id: "her-1207", sid: "her", date: "2026-12-07", status: "question", file: "Herrajes Oeste dic 26.xlsx", kind: "full", by: "Lucía Ferreyra", at: "Ayer 17:48", kept: true, rows: 486 },
    { id: "her-1030", sid: "her", date: "2026-10-30", status: "applied", file: "Herrajes Oeste oct.xlsx", kind: "full", by: "Lucía Ferreyra", at: "30/10 11:15", appliedBy: "Lucía Ferreyra", appliedAt: "30/10 11:20", kept: true, generated: true },
    { id: "imp-1202", sid: "imp", date: "2026-12-02", status: "applied", file: "Delta USD 02-12.pdf", kind: "full", by: "Lucía Ferreyra", at: "02/12 10:00", appliedBy: "Lucía Ferreyra", appliedAt: "02/12 10:03", kept: true },
    { id: "pin-1101", sid: "pin", date: "2026-11-01", status: "applied", file: "Ribera noviembre.xlsx", kind: "full", by: "Marcos Paz", at: "01/11 9:15", appliedBy: "Marcos Paz", appliedAt: "01/11 9:17", kept: true },
    { id: "pin-1206", sid: "pin", date: "2026-12-06", status: "waiting", file: "Ribera ofertas diciembre.xlsx", kind: "changes", by: "Lucía Ferreyra", at: "06/12 12:30", kept: true, rows: 38, generated: true, newReader: true },
    { id: "own-1015", sid: "own", date: "2026-10-15", status: "applied", file: "Lista propia.xlsx", kind: "full", by: "Lucía Ferreyra", at: "15/10 19:02", appliedBy: "Lucía Ferreyra", appliedAt: "15/10 19:03", kept: true },
    { id: "fsu-0702", sid: "fsu", date: "2026-07-02", status: "applied", file: "sur julio.xlsx", kind: "full", by: "Marcos Paz", at: "02/07 9:00", appliedBy: "Marcos Paz", appliedAt: "02/07 9:01", kept: false }
  ];
  function listsOf(sid) { return LISTS.filter(function (l) { return l.sid === sid; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }); }
  function lastApplied(sid) { return listsOf(sid).filter(function (l) { return l.status === "applied"; })[0] || null; }
  function pendingOf(sid) { return listsOf(sid).filter(function (l) { return ["waiting", "unreadable", "question", "reading", "applying"].indexOf(l.status) >= 0; })[0] || null; }
  function list(id) { return LISTS.filter(function (l) { return l.id === id; })[0]; }

  /* ---------------- Los productos (07) ----------------
     s: sus proveedores, cada uno con su código, su precio de lista (lp, en la moneda de la lista), la
     lista de la que sale y su oferta. manual: el proveedor elegido a mano (R10.4). */
  var PRODUCTS = [
    { id: "hammer", desc: "Martillo carpintero 27 mm mango de fibra", brand: "Bahco", unit: "un.", vat: 21, margin: 25, barcode: "7790001000017", photo: "hammer",
      s: [{ sid: "ace", code: "BAH-428", lp: 26500, list: "ace-1120" }], stock: 8, min: 3, sector: "Pasillo 2 · Herramientas" },
    { id: "pliers", desc: "Pinza universal 8\" aislada", brand: "Bahco", unit: "un.", vat: 21, margin: 25, barcode: "7790001000079", photo: "pliers",
      s: [{ sid: "ace", code: "BAH-2678", lp: 23200, list: "ace-1120" }], stock: 6, min: 2, sector: "Pasillo 2 · Herramientas" },
    { id: "wrench", desc: "Llave combinada 13 mm", brand: "Bremen", unit: "un.", vat: 21, margin: 50, barcode: "7790001000086", photo: "combination-wrench",
      s: [{ sid: "ace", code: "BR-LC13", lp: 7900, list: "ace-1120" }], stock: 14, sector: "Pasillo 2 · Herramientas" },
    { id: "tape", desc: "Cinta métrica 5 m × 19 mm", brand: "Stanley", unit: "un.", vat: 21, margin: 50, barcode: "7790001000062", photo: "measuring-tape",
      s: [{ sid: "ace", code: "ST-5M", lp: 12400, list: "ace-1120" }], uncounted: { entered: 24, since: "2026-12-03" }, sector: "Mostrador" },
    { id: "bit8", desc: "Mecha acero rápido HSS 8 mm", brand: "Ezeta", unit: "un.", vat: 21, margin: 100, barcode: "7790001000024", photo: "drill-bit",
      s: [{ sid: "ace", code: "EZ-HSS8", lp: 4400, list: "ace-1120" }], stock: 34, min: 10, boxOf: 10, sector: "Mostrador" },
    { id: "bits", desc: "Puntas Phillips PH2 × 10 unidades", brand: "Tramontina", unit: "un.", vat: 21, margin: 100, barcode: "7790001000093", photo: "screwdriver-bits",
      s: [{ sid: "ace", code: "TR-PH2", lp: 3700, list: "ace-1120" }], stock: 22, sector: "Mostrador" },
    { id: "holesaw", desc: "Sierra copa bimetálica 32 mm", brand: "Ezeta", unit: "un.", vat: 21, margin: 50, barcode: "7790001000123", photo: null,
      s: [], discontinued: { from: "fsu-0702", how: "list" }, stock: 2, sector: "Pasillo 2 · Herramientas" },
    { id: "holesaw25", desc: "Sierra copa bimetálica 25 mm", brand: "Ezeta", unit: "un.", vat: 21, margin: 50, barcode: "7790001000147", photo: null,
      s: [], discontinued: { from: "bul-1002", how: "list" }, stock: 0, sector: "Pasillo 2 · Herramientas" },
    { id: "plugs", desc: "Tarugos nylon S8 con tope × 100", brand: "Fischer", unit: "un.", vat: 21, margin: 50, barcode: "7790001000031", photo: "wall-plugs",
      s: [{ sid: "bul", code: "FI-S8T", lp: 5600, list: "bul-1104" }, { sid: "ace", code: "TAR-S8", lp: 6400, list: "ace-1120" }, { sid: "dis", code: "N-0451", lp: 4100, list: "dis-0710" }],
      manual: "ace", stock: 3, low: true, min: 10, boxOf: 12, sector: "Pasillo 1 · Fijaciones", merged: true },
    { id: "nails", desc: "Clavos punta París 2\"", brand: "Acindar", unit: "kg", vat: 21, margin: 50, barcode: "", photo: "nails",
      s: [{ sid: "bul", code: "CL-PP2", lp: 3000, list: "bul-1104" }], stock: 12.5, min: 5, sector: "Pasillo 1 · Granel" },
    { id: "screws", desc: "Tornillos autoperforantes 8 × 1\" × 100", brand: "Fixser", unit: "un.", vat: 21, margin: 50, barcode: "7798123400017", barcodeManual: true, photo: null, phonePhoto: "screws",
      s: [{ sid: "bul", code: "FX-AP81", lp: 8400, list: "bul-1104" }], stock: 40, min: 12, boxOf: 12, sector: "Pasillo 1 · Fijaciones" },
    { id: "paint", desc: "Látex interior blanco mate 4 L", brand: "Alba", unit: "un.", vat: 21, margin: 50, barcode: "7790001000055", photo: "paint",
      s: [{ sid: "pin", code: "AL-LI4", lp: 43500, list: "pin-1101", offer: { pct: 10, until: "2026-12-31", from: "list" } }], stock: 5, reserved: 2, sector: "Pinturería" },
    { id: "paintx", desc: "Látex exterior blanco 10 L", brand: "Alba", unit: "un.", vat: 21, margin: null, barcode: "7790001000208", photo: null,
      s: [{ sid: "pin", code: "AL-LE10", lp: 98000, list: "pin-1101" }], uncounted: null, stock: 0, sector: "Pinturería" },
    { id: "lamp", desc: "Lámpara LED 12 W luz fría E27", brand: "Macroled", unit: "un.", vat: 21, margin: 100, barcode: "7790001000116", photo: "lamp",
      s: [{ sid: "ele", code: "ML-12F", lp: 1350, list: "ele-1128" }], stock: 60, sector: "Electricidad" },
    { id: "lamp9", desc: "Lámpara LED 9 W luz cálida E27", brand: "Macroled", unit: "un.", vat: 21, margin: null, barcode: "7790001000215", photo: null,
      s: [{ sid: "ele", code: "ML-9C", lp: 1120, list: "ele-1128" }], stock: 24, sector: "Electricidad" },
    { id: "tapeel", desc: "Cinta aisladora 20 m negra", brand: "Tacsa", unit: "un.", vat: 21, margin: 100, barcode: "7790001000222", photo: null,
      s: [{ sid: "ele", code: "TA-20N", lp: 950, list: "ele-1128" }], stock: 45, sector: "Electricidad" },
    { id: "teflon", desc: "Cinta de teflón 3/4\" × 10 m", brand: "Sellador", unit: "un.", vat: 21, margin: null, barcode: "7790001000130", photo: null,
      s: [{ sid: "her", code: "SE-T34", lp: 940, list: "her-1030" }], stock: 50, sector: "Sanitarios" },
    { id: "hinge", desc: "Bisagra munición 3\" bronce platil", brand: "Currao", unit: "un.", vat: 21, margin: 100, barcode: "", photo: null,
      s: [{ sid: "her", code: "BM-3BP", lp: 2300, list: "her-1030" }], stock: 36, sector: "Pasillo 2 · Herramientas", boxOf: 6 },
    { id: "lock", desc: "Cerradura de embutir 503 para puerta placa", brand: "Prive", unit: "un.", vat: 21, margin: 50, barcode: "7790001000239", photo: null,
      s: [{ sid: "her", code: "PR-503", lp: 15800, list: "her-1030" }], stock: 4, sector: "Pasillo 2 · Herramientas" },
    { id: "wrench2", desc: "Llave combinada 13 mm cromo vanadio", brand: "Bremen", unit: "un.", vat: 21, margin: null, barcode: "", photo: null,
      s: [{ sid: "her", code: "LCV-13", lp: 8200, list: "her-1030" }], uncounted: null, stock: 0, sector: null },
    { id: "screws2", desc: "Tornillo autoperf. 8x1 punta mecha caja 100", brand: "Fixser", unit: "un.", vat: 21, margin: null, barcode: "", photo: null,
      s: [{ sid: "her", code: "TAP-81", lp: 7900, list: "her-1030" }], uncounted: { entered: 0, since: null }, sector: null },
    { id: "drill", desc: "Taladro percutor 13 mm 750 W", brand: "Dowen Pagio", unit: "un.", vat: 21, margin: 50, barcode: "7790001000246", photo: null,
      s: [{ sid: "imp", code: "DP-TP750", lp: 52, list: "imp-1202", usd: true }], stock: 3, sector: "Pasillo 2 · Herramientas" },
    { id: "grinder", desc: "Amoladora angular 115 mm 850 W", brand: "Dowen Pagio", unit: "un.", vat: 21, margin: 50, barcode: "7790001000253", photo: null,
      s: [{ sid: "imp", code: "DP-AA850", lp: 41, list: "imp-1202", usd: true }], stock: 2, low: true, min: 3, sector: "Pasillo 2 · Herramientas" },
    { id: "disc", desc: "Disco de corte 115 × 1 mm para metal", brand: "Tyrolit", unit: "un.", vat: 21, margin: 100, barcode: "9003231004117", photo: null,
      s: [{ sid: "imp", code: "TY-1151", lp: 0.95, list: "imp-1202", usd: true }], stock: 120, sector: "Pasillo 2 · Herramientas" },
    { id: "disc2", desc: "Disco corte metal 115x1,0 inox", brand: "Tyrolit", unit: "un.", vat: 21, margin: 100, barcode: "9003231004117", photo: null,
      s: [{ sid: "ace", code: "TYR-115", lp: 1500, list: "ace-1120" }], stock: 30, sector: "Pasillo 2 · Herramientas" },
    { id: "tapeel2", desc: "CINTA AISLADORA 20M NEGRA", brand: "Tacsa", unit: "un.", vat: 21, margin: null, barcode: "", photo: null,
      s: [{ sid: "dis", code: "N-0920", lp: 780, list: "dis-0710" }], stock: 0, uncounted: null, sector: "Electricidad" },
    { id: "lamp12b", desc: "Lámpara LED 12W 6500K E27", brand: "Interelec", unit: "un.", vat: 21, margin: 100, barcode: "", photo: null,
      s: [{ sid: "dis", code: "N-1212", lp: 1180, list: "dis-0710" }], stock: 18, sector: "Electricidad" },
    { id: "nails2", desc: "Clavo punta parís 2 pulgadas × 1 kg", brand: "Acindar", unit: "un.", vat: 10.5, vatManual: true, margin: 50, barcode: "", photo: null,
      s: [{ sid: "dis", code: "N-0033", lp: 2900, list: "dis-0710" }], stock: 7, sector: "Pasillo 1 · Granel" },
    { id: "mix", desc: "Mezcla de cemento fraccionada × 5 kg", brand: "Ferrebress", unit: "un.", vat: 21, margin: 100, barcode: "", photo: null,
      s: [{ sid: "own", code: "P-001", lp: 1800, list: "own-1015" }], stock: 15, sector: "Depósito del fondo" },
    { id: "key", desc: "Copia de llave común", brand: "Servicio", kind: "service", unit: "un.", vat: 21, salePrice: 3500, barcode: "", photo: null,
      s: [{ sid: "own", code: "SV-001", lp: 3500, list: "own-1015" }] },
    { id: "keyy", desc: "Copia de llave doble paleta", brand: "Servicio", kind: "service", unit: "un.", vat: 21, salePrice: 6500, barcode: "", photo: null,
      s: [{ sid: "own", code: "SV-002", lp: 6500, list: "own-1015" }] },
    { id: "cut", desc: "Corte de caño a medida", brand: "Servicio", kind: "service", unit: "un.", vat: 21, salePrice: 1500, barcode: "", photo: null,
      s: [{ sid: "own", code: "SV-003", lp: 1500, list: "own-1015" }] },
    { id: "kit", desc: "Kit canilla monocomando + 2 flexibles", brand: "Combo", kind: "combo", code: "CB-0012", unit: "un.", vat: 21, barcode: "", photo: null,
      comps: [{ pid: "faucet", qty: 1 }, { pid: "flex", qty: 2 }], disc: 10 },
    { id: "faucet", desc: "Canilla monocomando cocina", brand: "FV", unit: "un.", vat: 21, margin: 50, barcode: "7790001000260", photo: null,
      s: [{ sid: "her", code: "FV-411", lp: 15500, list: "her-1030" }], stock: 4, sector: "Sanitarios" },
    { id: "flex", desc: "Flexible mallado 1/2\" × 40 cm", brand: "Hidro 3", unit: "un.", vat: 21, margin: 100, barcode: "7790001000277", photo: null,
      s: [{ sid: "her", code: "H3-1240", lp: 2600, list: "her-1030" }], stock: 10, sector: "Sanitarios" },
    { id: "brush", desc: "Pincel cerda virgen N.º 20", brand: "El Galgo", unit: "un.", vat: 21, margin: 100, barcode: "7790001000284", photo: null,
      s: [{ sid: "pin", code: "EG-P20", lp: 3800, list: "pin-1101" }], stock: 12, sector: "Pinturería" },
    { id: "roller", desc: "Rodillo lana 22 cm con mango", brand: "El Galgo", unit: "un.", vat: 21, margin: 100, barcode: "7790001000291", photo: null,
      s: [{ sid: "pin", code: "EG-R22", lp: 7600, list: "pin-1101", offer: { pct: 15, until: "2026-12-20", from: "manual", by: "Lucía Ferreyra" } }], stock: 9, reserved: 1, sector: "Pinturería" },
    { id: "cable", desc: "Cable unipolar 2,5 mm² celeste", brand: "Pirelli", unit: "m", vat: 21, margin: 100, barcode: "", photo: null,
      s: [{ sid: "ele", code: "CU-25C", lp: 690, list: "ele-1128" }], stock: 182.5, min: 100, sector: "Electricidad" },
    { id: "thinner", desc: "Thinner standard", brand: "Ribera", unit: "L", vat: 21, margin: 100, barcode: "", photo: null,
      s: [{ sid: "pin", code: "TH-1", lp: 4100, list: "pin-1101" }], stock: 23.5, sector: "Pinturería" }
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
  // Sin la extensión, sus datos se guardan pero no se ven (18 · R4.4)
  if (!extOn("own-products")) {   // la lista propia, los servicios y los combos
    SUPPLIERS = SUPPLIERS.filter(function (s) { return !s.own; });
    LISTS = LISTS.filter(function (l) { return l.sid !== "own"; });
    PRODUCTS = PRODUCTS.filter(function (p) { return p.kind !== "service" && p.kind !== "combo"; });
  }
  if (!extOn("dollar-products")) {   // el proveedor que lista en dólares y sus productos
    var usdSup = SUPPLIERS.filter(function (s) { return s.currency === "USD"; }).map(function (s) { return s.id; });
    SUPPLIERS = SUPPLIERS.filter(function (s) { return usdSup.indexOf(s.id) < 0; });
    LISTS = LISTS.filter(function (l) { return usdSup.indexOf(l.sid) < 0; });
    PRODUCTS = PRODUCTS.filter(function (p) { return !(p.s || []).length || (p.s || []).some(function (e) { return !e.usd && usdSup.indexOf(e.sid) < 0; }); });
    PRODUCTS.forEach(function (p) { if (p.s) p.s = p.s.filter(function (e) { return !e.usd && usdSup.indexOf(e.sid) < 0; }); });
  }
  if (!extOn("formats-offers")) PRODUCTS.forEach(function (p) { (p.s || []).forEach(function (e) { delete e.offer; }); });   // las ofertas
  if (!extOn("ai-readers")) LISTS.forEach(function (l) {   // lo que la IA pregunta o escribe
    if (l.status === "question" || l.status === "reading") { l.status = "unreadable"; l.reason = "Ningún lector la reconoce: espera el de una versión nueva"; }
    l.noAi = false; l.generated = false; l.newReader = false;
  });
  var PROD = {}; PRODUCTS.forEach(function (p) { PROD[p.id] = p; });

  /* ---------------- Las cuentas ---------------- */
  function money2(n, cur) { var s = (cur === "USD" ? "US$ " : "$ ") + window.FBnum2(n); return s; }
  window.FBnum2 = function (n) { var neg = n < 0; n = Math.abs(n); var f = n.toFixed(2).split("."); return (neg ? "− " : "") + f[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + f[1]; };
  function offerActive(o) { return o && daysAgo(o.until) <= 0; }
  /* El costo de un proveedor (08 · R3.3, R13.4, R15.2): la cuenta paso a paso */
  function costOf(p, e) {
    var s = SUP[e.sid], L = list(e.list);
    var usd = !!e.usd || s.currency === "USD";
    var cur = usd ? "USD" : "ARS";
    var v = e.lp, lines = [["Precio de lista de una unidad", money2(v, cur)]];
    if (s.vatIncluded) { v = v / (1 + p.vat / 100); lines.push(["Sin el IVA de " + pct(p.vat) + " % que incluía", "= " + money2(v, cur)]); }
    s.discounts.forEach(function (dd) {
      if (dd.brand && dd.brand.toLowerCase() !== (p.brand || "").toLowerCase()) return;
      v = v * (1 - dd.pct / 100); lines.push(["− " + pct(dd.pct) + " % " + dd.name, "= " + money2(v, cur)]);
    });
    if (offerActive(e.offer)) { v = v * (1 - e.offer.pct / 100); lines.push(["− " + pct(e.offer.pct) + " % Oferta hasta el " + short(e.offer.until), "= " + money2(v, cur)]); }
    var usdValue = null;
    if (usd) {
      usdValue = v;
      if (RATE) { v = v * RATE.value; lines.push(["× cotización " + money2(RATE.value) + " (del " + short(RATE.since) + ")", "= " + money2(v)]); }
      else { v = null; lines.push(["× cotización", "falta cargarla"]); }
    }
    return { value: v, usd: usdValue, lines: lines, list: L, old: L ? daysAgo(L.date) > OLD_DAYS : false, cur: cur };
  }
  /* El proveedor en uso (07 · R10.2 a R10.4) */
  function cheapest(p) {
    var all = (p.s || []).map(function (e) { return { e: e, c: costOf(p, e) }; }).filter(function (x) { return x.c.value != null; });
    var fresh = all.filter(function (x) { return !x.c.old; });
    var pool = fresh.length ? fresh : all;
    pool.sort(function (a, b) { return a.c.value - b.c.value || (a.c.list.date < b.c.list.date ? 1 : -1); });
    return pool[0] || null;
  }
  function inUse(p) {
    if (!p.s || !p.s.length) return null;
    if (p.manual) { var m = p.s.filter(function (e) { return e.sid === p.manual; })[0]; if (m) { var c = costOf(p, m); if (c.value != null) return { e: m, c: c, manual: true }; } }
    var ch = cheapest(p); return ch ? { e: ch.e, c: ch.c, manual: false } : null;
  }
  /* El precio de venta (07 · R2.2, R2.4; combo 10 · R7.3; servicio 08 · R14.5) */
  function price(p) {
    if (p.kind === "service") return { value: p.salePrice, exact: true };
    if (p.kind === "combo") {
      var sum = 0, missing = false;
      p.comps.forEach(function (c) { var pr = price(PROD[c.pid]); if (pr.value == null) missing = true; else sum += pr.value * c.qty; });
      if (missing) return { value: null, state: "noprice" };
      var raw = sum * (1 - p.disc / 100);
      return { value: Math.ceil(raw / STEP) * STEP, raw: raw, sum: sum };
    }
    var u = inUse(p);
    if (!u) { if ((p.s || []).some(function (e) { return e.usd; }) && !RATE) return { value: null, state: "noprice", why: "usd" }; return { value: null, state: "nocost" }; }
    if (p.margin == null) return { value: null, state: "noprice", cost: u.c.value };
    var raw2 = u.c.value * (1 + p.margin / 100) * (1 + p.vat / 100);
    return { value: Math.ceil(raw2 / STEP) * STEP, raw: raw2, cost: u.c.value, use: u };
  }
  function priceWith(p, m) { var u = inUse(p); if (!u) return null; return Math.ceil(u.c.value * (1 + m / 100) * (1 + p.vat / 100) / STEP) * STEP; }
  function offerOf(p) { var u = inUse(p); if (u && offerActive(u.e.offer)) return u.e.offer; return null; }
  function codeOf(p) { if (p.kind === "combo") return p.code; var u = inUse(p) || { e: (p.s || [])[0] }; return u.e ? u.e.code : ""; }
  function mainSupplier(p) { return p.s && p.s[0] ? SUP[p.s[0].sid] : null; }
  function stockLabel(p) {
    if (p.kind === "service" || p.kind === "combo") return null;
    if (p.uncounted) return "sin contar";
    return window.FB ? window.FB.qty(p.stock || 0, p.unit) : String(p.stock);
  }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function bare(s) { return norm(s).replace(/[^a-z0-9]/g, ""); }

  window.CAT = {
    STEP: STEP, QUICK: QUICK, OLD_DAYS: OLD_DAYS, REVIEW_PCT: REVIEW_PCT, RATE: RATE, TODAY: TODAY, PH: "../../common/photos/",
    SUPPLIERS: SUPPLIERS, SUP: SUP, LISTS: LISTS, PRODUCTS: PRODUCTS, PROD: PROD,
    listsOf: listsOf, lastApplied: lastApplied, pendingOf: pendingOf, list: list,
    costOf: costOf, inUse: inUse, cheapest: cheapest, price: price, priceWith: priceWith, offerOf: offerOf, offerActive: offerActive,
    codeOf: codeOf, mainSupplier: mainSupplier, stockLabel: stockLabel,
    money2: money2, pct: pct, d: d, daysAgo: daysAgo, short: short, long: long, ago: ago, norm: norm, bare: bare,
    can: function (p) { return window.FB ? window.FB.can(p) : true; }
  };
})();

/* ---------------- PDATA: la vista corta del mismo catálogo ---------------- */
(function () {
  "use strict";
  var C = window.CAT, STEP = C.STEP;
  /* Los sectores del local: la misma lista que common/stock-adjust.js */
  var SECTORS = window.FB_SECTORS || [
    { id: "mos", name: "Mostrador" }, { id: "fij", name: "Pasillo 1 · Fijaciones" }, { id: "gra", name: "Pasillo 1 · Granel" },
    { id: "her", name: "Pasillo 2 · Herramientas" }, { id: "med", name: "Pasillo 2 · Medición" }, { id: "pin", name: "Pinturería" },
    { id: "san", name: "Sanitarios" }, { id: "ele", name: "Electricidad" }, { id: "dep", name: "Depósito del fondo" }
  ];
  function sectorId(name) { var s = SECTORS.filter(function (x) { return x.name === name; })[0]; return s ? s.id : null; }
  function pct(n) { return String(n).replace(".", ","); }
  /* Los proveedores: los de CAT, con la fecha de su última lista y cómo cobran, en una línea */
  var SUPPLIERS = {};
  C.SUPPLIERS.forEach(function (s) {
    var L = C.lastApplied(s.id), days = L ? C.daysAgo(L.date) : null;
    var how = s.own ? "Precio de costo cargado a mano." : (s.vatIncluded ? "Lista con IVA: se le saca el IVA." : "Lista sin IVA.") +
      (s.discounts.length ? " Descuento " + s.discounts.map(function (d) { return (d.brand ? d.brand : d.name.toLowerCase()) + " " + pct(d.pct) + " %"; }).join(" y ") + "." : " Sin descuentos.") +
      (s.currency === "USD" ? " En dólares, al oficial del día." : "");
    SUPPLIERS[s.id] = { id: s.id, name: s.name, list: L ? C.long(L.date) : "sin lista", days: days, how: how, phone: s.phone, terms: s.terms, seller: s.seller, inactive: !!s.inactive };
  });
  /* Lo que la vista corta suma para mostrar (no son datos del catálogo: a quién está apartado) */
  var SHOW = { paint: { reservedFor: "Graciela Benítez" }, faucet: { reserved: 1 } };
  function toShort(cp) {
    var pr = C.price(cp), u = C.inUse(cp), x = SHOW[cp.id] || {};
    var s = (cp.s || []).map(function (e) {
      var c = C.costOf(cp, e);
      return { sid: e.sid, code: e.code, cost: c.value, lines: c.lines, lp: C.money2(e.lp, c.cur), offer: C.offerActive(e.offer) ? e.offer : null, old: c.old, inUse: !!(u && u.e === e), manual: !!(u && u.e === e && u.manual) };
    });
    s.sort(function (a, b) { return (b.inUse ? 1 : 0) - (a.inUse ? 1 : 0); });
    var stock = cp.kind ? null : cp.uncounted ? null : (cp.stock == null ? 0 : cp.stock);
    var p = { id: cp.id, desc: cp.desc, brand: cp.kind === "service" ? "Servicio · lista propia" : cp.kind === "combo" ? "Combo · " + cp.disc + " % menos" : cp.brand,
      code: C.codeOf(cp), barcode: cp.barcode || "", barcodeManual: !!cp.barcodeManual, unit: cp.unit, vat: cp.vat, vatManual: !!cp.vatManual,
      p: pr.value, raw: pr.raw || null, c: u ? u.c.value : null, m: cp.kind ? null : cp.margin,
      noPrice: pr.value == null && pr.state === "noprice", noCost: pr.state === "nocost",
      stock: stock, entered: cp.uncounted ? cp.uncounted.entered : null, min: cp.min || null,
      low: !cp.kind && stock != null && !!cp.min && stock < cp.min, reserved: x.reserved || cp.reserved || 0, reservedFor: x.reservedFor || null,
      pack: cp.boxOf || null, sector: cp.sector ? sectorId(cp.sector) : null, photo: cp.photo || cp.phonePhoto || null,
      s: s, discontinued: cp.discontinued ? (function () { var L = C.list(cp.discontinued.from), sup = L && C.SUP[L.sid];   // 07 · pantalla 2: por qué se dio de baja
        return { gone: !!(sup && sup.inactive), since: L ? C.long(L.date) : "" }; })() : false, offer: C.offerOf(cp), kind: cp.kind || null };
    if (cp.kind === "combo") p.components = cp.comps.map(function (c) { var q = C.PROD[c.pid]; return { pid: c.pid, desc: q.desc, brand: q.brand, qty: c.qty, price: C.price(q).value }; });
    return p;
  }
  var PRODUCTS = C.PRODUCTS.map(toShort);
  var CLIENTS = [
    { id: "rq", name: "Ramón Quiroga", phone: "11 5555-0142", debt: 85000, account: true, limit: 150000, late: 47, doc: "DNI en la ficha", note: "Debe desde hace 47 días" },
    { id: "oo", name: "Obras del Oeste SRL", phone: "221 555-0188", credit: 7000, discount: 5, account: true, limit: 300000, doc: "CUIT 30-11111111-8", note: "5 % de descuento" },
    { id: "gb", name: "Graciela Benítez", phone: "11 5555-0177", note: "Tiene un pedido apartado" },
    { id: "lh", name: "Taller Los Hornos", phone: "221 555-0131", debt: 12000, account: true, limit: 50000 },
    { id: "js", name: "Julián Sosa", phone: "11 5555-0109" }
  ];
  var BARCODES = {}; PRODUCTS.forEach(function (p) { if (p.barcode && !p.discontinued && !BARCODES[p.barcode]) BARCODES[p.barcode] = p; });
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
    var m = margin == null ? p.m : margin, vat = p.vat == null ? 21 : p.vat;
    if (p.c == null || m == null) return null;
    var withM = p.c * (1 + m / 100), withVat = withM * (1 + vat / 100), price = Math.ceil(withVat / STEP) * STEP;
    return { cost: p.c, margin: m, vat: vat, withM: withM, withVat: withVat, price: price, rounding: price - withVat };
  }
  function cents(n) { var f = n.toFixed(2).split("."); return "$ " + f[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + f[1]; }
  window.PDATA = { STEP: STEP, SECTORS: SECTORS, SUPPLIERS: SUPPLIERS, PRODUCTS: PRODUCTS, CLIENTS: CLIENTS, BARCODES: BARCODES, QUICK: C.QUICK,
    product: product, sector: sector, norm: norm, search: search, thumb: thumb, photoSrc: photoSrc, calc: calc, cents: cents, toShort: toShort };
})();
