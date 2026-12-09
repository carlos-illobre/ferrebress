/* Versión 2 · Bloque C (07 · etapa c y 08): los datos y las cuentas que comparten Duplicados, Listas, Ver qué cambia,
   el proveedor, la lista propia, unir, separar y la historia, en los dos dispositivos. Lee window.CAT (data.js) y no
   lo cambia: lo que falta (las filas de una lista leída, las ofertas por marca, la historia) se arma acá.
     window.PL   los permisos del bloque, los proveedores, la cola de duplicados, lo que cambia una lista, las
                 ofertas, los productos de un proveedor y la historia de un producto.
   Se carga después de kit.js. También deja abrir las pantallas del bloque C aunque todavía no estén en ready.js. */
(function () {
  "use strict";
  var C = window.CAT, FB = window.FB2, S = FB.S, esc = FB.esc;

  /* Las pantallas del bloque C se abren entre ellas aunque ready.js todavía no las tenga. */
  ["duplicates", "price-lists", "price-list-review", "supplier", "own-list"].forEach(function (id) { if (window.FB2_READY && window.FB2_READY.indexOf(id) < 0) window.FB2_READY.push(id); });

  /* Los íconos que le faltan al kit (Fluent UI System Icons, MIT, 20 px) */
  var I = window.I2;
  I["mail"] = I["mail"] || '<path d="M15.5 4A2.5 2.5 0 0 1 18 6.5v7a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 2 13.5v-7A2.5 2.5 0 0 1 4.5 4h11ZM17 7.96l-6.75 3.97a.5.5 0 0 1-.42.04l-.08-.04L3 7.96v5.54c0 .83.67 1.5 1.5 1.5h11c.83 0 1.5-.67 1.5-1.5V7.96ZM15.5 5h-11C3.67 5 3 5.67 3 6.5v.3l7 4.12 7-4.12v-.3c0-.83-.67-1.5-1.5-1.5Z"/>';
  I["document-table"] = I["document-table"] || '<path d="M6 2a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V7.41a1.5 1.5 0 0 0-.44-1.06l-3.91-3.91A1.5 1.5 0 0 0 10.59 2H6ZM5 4a1 1 0 0 1 1-1h4v3.5c0 .83.67 1.5 1.5 1.5H15v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4Zm9.8 3h-3.3a.5.5 0 0 1-.5-.5V3.2L14.8 7ZM7 10.5c0-.28.22-.5.5-.5h5c.28 0 .5.22.5.5v4a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5v-4Zm1 .5v1h1.5v-1H8Zm2.5 0v1H12v-1h-1.5ZM12 13h-1.5v1H12v-1Zm-2.5 1v-1H8v1h1.5Z"/>';
  I["arrow-merge"] = I["arrow-merge"] || '<path d="M5.15 2.15a.5.5 0 0 1 .7 0L10 6.29l4.15-4.14a.5.5 0 0 1 .7.7L10.5 7.21v3.08c0 .53.21 1.04.59 1.41l3.06 3.06 1-1a.5.5 0 0 1 .85.35v3.39a.5.5 0 0 1-.5.5h-3.39a.5.5 0 0 1-.35-.85l1.03-1.04-3.07-3.06A3 3 0 0 1 10 12.17a3 3 0 0 1-.79.92l-3.06 3.06 1.03 1.04a.5.5 0 0 1-.35.85H3.5a.5.5 0 0 1-.5-.5v-3.39a.5.5 0 0 1 .85-.35l1 1 3.06-3.06c.38-.37.59-.88.59-1.41V7.21L5.15 2.85a.5.5 0 0 1 0-.7Z"/>';
  I["arrow-split"] = I["arrow-split"] || '<path d="M3 3.5c0-.28.22-.5.5-.5h4.25a.5.5 0 0 1 .35.85L6.81 5.15 10 8.29l3.19-3.14-1.29-1.3a.5.5 0 0 1 .35-.85h4.25c.28 0 .5.22.5.5v4.25a.5.5 0 0 1-.85.35l-1.3-1.29-3.35 3.3V17.5a.5.5 0 0 1-1 0V10.21l-3.35-3.3-1.3 1.29A.5.5 0 0 1 3 7.85V3.5Z"/>';

  /* ======================= Los permisos del bloque (08 · R1.2, 07 · R16.1, 08 · R10.14) =======================
     «Administrar proveedores», «Cargar listas» y «Unir productos» incluyen «Ver costos»; «Chatear con la IA» pide
     además «Cargar listas». El kit no los tiene a todos en lo que le falta al Vendedor: acá se cuentan juntos. */
  var costs = FB.can("Ver costos");
  var P = {
    costs: costs,
    admin: FB.can("Administrar proveedores") && costs,
    load: FB.can("Cargar listas") && costs,
    merge: FB.can("Unir productos") && costs,
    chat: FB.can("Chatear con la IA") && FB.can("Cargar listas") && costs && S["case"] !== "nochat"
  };

  /* ======================= Fechas y números ======================= */
  function cents(n, cur) { return C.money2(n, cur); }
  function pctTxt(n, sign) { var s = String(Math.round(n * 10) / 10).replace(".", ","); return (sign && n > 0 ? "+ " : n < 0 ? "− " : "") + s.replace("-", "") + " %"; }
  function thousands(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function photo(cp) { var p = cp.photo || cp.phonePhoto; return p ? C.PH + p + ".webp" : null; }
  function thumb(cp, cls) { var src = photo(cp); return '<span class="thumb ' + (cls || "") + '">' + (src ? '<img src="' + src + '" alt="">' : FB.icon(cp.kind === "service" ? "wrench" : "box")) + "</span>"; }

  /* ======================= Los proveedores (08 · R1, R2) ======================= */
  var COUNT = { own: 4, bul: 2167, ace: 1840, dis: 960, ele: 1210, her: 486, imp: 312, pin: 540, san: 0, fsu: 0 };
  var GONE = { bul: 38, ace: 12, dis: 4, ele: 9, her: 0, imp: 2, pin: 6, own: 0, san: 0, fsu: 214 };
  var STATUS = {
    waiting: { label: "En espera", tone: "info", icon: "clock" },
    unreadable: { label: "No se pudo leer", tone: "bad", icon: "error-circle" },
    question: { label: "Con una pregunta", tone: "warn", icon: "chat" },
    reading: { label: "Leyendo", tone: "", icon: "arrow-sync" },
    applying: { label: "Aplicándose", tone: "info", icon: "arrow-sync" },
    applied: { label: "Aplicada", tone: "ok", icon: "checkmark-circle" },
    discarded: { label: "Descartada", tone: "", icon: "dismiss-circle" }
  };
  function statusTag(st) { var s = STATUS[st]; return '<span class="tag ' + s.tone + '">' + FB.icon(s.icon) + s.label + "</span>"; }
  function sup(id) {
    var s = C.SUP[id]; if (!s) return null;
    var last = C.lastApplied(id), pend = C.pendingOf(id);
    return { id: id, s: s, name: s.name, own: !!s.own, inactive: !!s.inactive, last: last, pending: pend, products: COUNT[id] || 0, gone: GONE[id] || 0,
      days: last ? C.daysAgo(last.date) : null, usd: s.currency === "USD" };
  }
  function suppliers() {
    var all = C.SUPPLIERS.map(function (s) { return sup(s.id); });
    if (S["case"] === "empty") all = all.filter(function (x) { return x.own; });
    var act = all.filter(function (x) { return !x.inactive; }).sort(function (a, b) { return a.own ? -1 : b.own ? 1 : a.name.localeCompare(b.name); });
    return { active: act, inactive: all.filter(function (x) { return x.inactive; }) };
  }
  function initials(n) { return n.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ ]/g, "").split(" ").filter(Boolean).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase(); }
  var HUES = ["#DCE9F8:#0F548C", "#E3F1DF:#2E6B1F", "#FBE7D9:#8A3707", "#EDE3F6:#5C2E91", "#E1F2F2:#0B6A6A", "#F8E1E8:#9B1D48", "#F1ECD9:#6B5A0E"];
  function badge(name, own) {
    if (own) return '<span class="pl-badge own">' + FB.icon("home") + "</span>";
    var h = 0; for (var i = 0; i < name.length; i++) h = (h + name.charCodeAt(i)) % HUES.length;
    var c = HUES[h].split(":"); return '<span class="pl-badge" style="background:' + c[0] + ";color:" + c[1] + '">' + initials(name) + "</span>";
  }

  /* ======================= Lo que cambia una lista (08 · R6) ======================= */
  /* Los artículos de ejemplo de cada proveedor, para llenar el detalle: [código, descripción, marca, precio anterior, nuevo] */
  var POOL = {
    bul: [["FI-S8T", "Tarugos nylon S8 con tope × 100", "Fischer", 5600, 5900], ["CL-PP2", "Clavos punta París 2\" (kg)", "Acindar", 3000, 3150], ["FX-AP81", "Tornillos autoperforantes 8 × 1\" × 100", "Fixser", 8400, 8800],
      ["VA-1210", "Varilla roscada 1/2\" × 1 m", "Bulonfer", 3100, 31000], ["GA-38", "Grampa omega 3/8\"", "Bulonfer", 180, 410],
      ["BU-1040", "Bulón cabeza hexagonal 1/4 × 1\"", "Fixser", 420, 446], ["BU-1041", "Bulón cabeza hexagonal 1/4 × 2\"", "Fixser", 560, 594], ["AR-0516", "Arandela plana 5/16\" × 100", "Bulonfer", 2100, 2240],
      ["TU-0380", "Tuerca hexagonal 3/8\" × 100", "Bulonfer", 3900, 4150], ["TA-F10", "Tarugo Fischer S10 × 50", "Fischer", 5200, 5480], ["TO-T6", "Tornillo madera 6 × 1 1/2\" × 100", "Fixser", 4700, 4990],
      ["PE-0614", "Perno de anclaje 3/8 × 3\"", "Fischer", 1450, 1530], ["CL-PP3", "Clavos punta París 3\" (kg)", "Acindar", 3200, 3370], ["RE-0410", "Remache pop 4 × 10 × 100", "Aluminio Sur", 2800, 2960],
      ["TI-0820", "Tirafondo 8 × 2\" × 50", "Fixser", 4300, 4560], ["CA-0012", "Cáncamo cerrado 12 mm", "Bulonfer", 640, 680], ["GR-0050", "Grampa sujetacable 5 mm × 100", "Tacsa", 1300, 1380],
      ["TO-AG6", "Tornillo autoperf. punta aguja 8 × 1/2\" × 100", "Fixser", 3600, 3810], ["BU-0525", "Bulón carrocero 5/16 × 2 1/2\"", "Bulonfer", 610, 645], ["TU-M8", "Tuerca autofrenante M8 × 50", "Bulonfer", 2450, 2600]],
    pin: [["AL-LI4", "Látex interior blanco mate 4 L", "Alba", 43500, 43500], ["AL-LE10", "Látex exterior blanco 10 L", "Alba", 98000, 98000], ["EG-R22", "Rodillo lana 22 cm con mango", "El Galgo", 7600, 7600],
      ["EG-P20", "Pincel cerda virgen N.º 20", "El Galgo", 3800, 3990], ["TH-1", "Thinner standard (L)", "Ribera", 4100, 4100], ["AL-SA4", "Sintético brillante blanco 4 L", "Alba", 52300, 54900]],
    imp: [["DP-TP750", "Taladro percutor 13 mm 750 W", "Dowen Pagio", 52, 54], ["DP-AA850", "Amoladora angular 115 mm 850 W", "Dowen Pagio", 41, 41], ["TY-1151", "Disco de corte 115 × 1 mm para metal", "Tyrolit", 0.95, 0.99],
      ["DP-ATB12", "Atornillador a batería 12 V", "Dowen Pagio", 38, 39.5], ["DP-SC650", "Sierra caladora 650 W", "Dowen Pagio", 44, 44]]
  };
  var NEWS = { bul: [["TA-F12", "Tarugo Fischer S12 × 25", "Fischer", 4900], ["BU-1050", "Bulón cabeza hexagonal 1/4 × 3\"", "Fixser", 720], ["RE-0412", "Remache pop 4 × 12 × 100", "Aluminio Sur", 3050], ["TO-AG8", "Tornillo autoperf. punta aguja 8 × 3/4\" × 100", "Fixser", 3950]],
    pin: [["AL-LI10", "Látex interior blanco mate 10 L", "Alba", 96400]], imp: [["DP-RT200", "Rotomartillo SDS 800 W", "Dowen Pagio", 89]] };
  var GONES = { bul: [["ES-0625", "Espárrago 6 × 25 zincado", "Bulonfer", 95, "Queda dado de baja: ningún otro proveedor lo trae"], ["TU-0516M", "Tuerca mariposa 5/16\"", "Bulonfer", 210, "Pierde este costo: lo sigue trayendo Herrajes Oeste"]] };
  var SKIPPED = { bul: [[418, "BU-1210 · Bulón 1/2 × 4\" · (vacío)", "No tiene precio"], [802, "IM-0034 · Tornillo inox M6 · € 1,20", "El precio está en euros: se leen pesos y dólares"], [1033, "FX-AP81 · Tornillos autoperforantes 8 × 1\" · 8.800", "El código está repetido en la planilla: se tomó la fila 214"]],
    pin: [[22, "—— OFERTAS DE DICIEMBRE ——", "Es un título"]], imp: [] };

  function costFor(sid, lp, cur, offer) {
    var s = C.SUP[sid], v = lp, lines = [["Precio de lista de una unidad", cents(lp, cur)]];
    if (s.vatIncluded) { v = v / 1.21; lines.push(["Sin el IVA de 21 % que incluía", "= " + cents(v, cur)]); }
    s.discounts.forEach(function (d) { v = v * (1 - d.pct / 100); lines.push(["− " + C.pct(d.pct) + " % " + d.name, "= " + cents(v, cur)]); });
    if (offer) { v = v * (1 - offer / 100); lines.push(["− " + C.pct(offer) + " % Oferta hasta el 31/12", "= " + cents(v, cur)]); }
    var usd = cur === "USD", peso = null;
    if (usd) { var rate = noRate() ? null : (C.RATE ? C.RATE.value : 1180); if (rate) { peso = v * rate; lines.push(["× cotización " + cents(rate) + " (del 2/12)", "= " + cents(peso)]); } else lines.push(["× cotización", "falta cargarla"]); }
    return { value: v, peso: usd ? peso : v, lines: lines, cur: cur };
  }
  function noRate() { return S["case"] === "norate" || !C.RATE; }

  var REVIEW_LISTS = {
    "bul-1205": { id: "bul-1205", sid: "bul", date: "2026-12-05", file: "Bulonera Centro - Lista 05-12-2026.xlsx", kind: "full", by: "Lucía Ferreyra", at: "Hoy 9:12", reader: "Bulonera · planilla 2025", rows: 1240, same: 1198, kept: true },
    "bul-1020": { id: "bul-1020", sid: "bul", date: "2026-10-20", file: "BC lista 20-10.xlsx", kind: "full", by: "Marcos Paz", at: "Hoy 8:40", reader: "Bulonera · planilla 2025", rows: 1236, same: 1190, kept: true, older: true },
    "pin-1206": { id: "pin-1206", sid: "pin", date: "2026-12-06", file: "Ribera ofertas diciembre.xlsx", kind: "changes", by: "Lucía Ferreyra", at: "6/12 12:30", reader: "Ribera ofertas · generado por IA", rows: 38, same: 31, kept: true, generated: true, newReader: true, offers: { n: 5, pct: 10, until: "31/12" } },
    "imp-1207": { id: "imp-1207", sid: "imp", date: "2026-12-07", file: "Delta USD 07-12.pdf", kind: "full", by: "Lucía Ferreyra", at: "Ayer 18:20", reader: "Importadora Delta · PDF", rows: 318, same: 307, kept: false }
  };
  function review(listId) {
    var L = REVIEW_LISTS[listId] || REVIEW_LISTS["bul-1205"], sid = L.sid, cur = C.SUP[sid].currency === "USD" ? "USD" : "ARS";
    var ch = [], rev = [];
    (POOL[sid] || []).forEach(function (r) {
      if (r[3] === r[4]) return;
      var a = costFor(sid, r[3], cur), b = costFor(sid, r[4], cur), delta = (b.value / a.value - 1) * 100;
      var row = { code: r[0], desc: r[1], brand: r[2], before: a, after: b, delta: delta, kind: "changed" };
      (Math.abs(delta) > C.REVIEW_PCT ? rev : ch).push(row);
    });
    ch.sort(function (x, y) { return Math.abs(y.delta) - Math.abs(x.delta); });
    var news = (NEWS[sid] || []).map(function (r) { return { code: r[0], desc: r[1], brand: r[2], before: null, after: costFor(sid, r[3], cur), kind: "new" }; });
    var gone = (GONES[sid] || []).map(function (r) { return { code: r[0], desc: r[1], brand: r[2], before: costFor(sid, r[3], cur), after: null, kind: "gone", note: r[4] }; });
    if (L.kind === "changes") gone = [];
    var same = (POOL[sid] || []).filter(function (r) { return r[3] === r[4]; }).map(function (r) { return { code: r[0], desc: r[1], brand: r[2], before: costFor(sid, r[3], cur), after: costFor(sid, r[3], cur), delta: 0, kind: "same" }; });
    var nChanged = sid === "bul" ? 31 : ch.length + rev.length, avg = ch.length ? ch.reduce(function (a, r) { return a + r.delta; }, 0) / ch.length : 0;
    var manyGone = S["case"] === "many-gone" && sid === "bul";
    var counts = { "new": news.length, changed: nChanged, same: L.same, gone: manyGone ? 812 : gone.length, skipped: (SKIPPED[sid] || []).length, review: rev.length };
    if (L.offers) {   // R13.9: los productos que vienen en oferta
      ["AL-LI4", "AL-LE10", "EG-R22", "TH-1", "EG-P20"].forEach(function (code) { var r = (POOL.pin.filter(function (x) { return x[0] === code; })[0]); if (!r) return; var a = costFor("pin", r[3], cur), b = costFor("pin", r[4], cur, 10); ch.push({ code: r[0], desc: r[1], brand: r[2], before: a, after: b, delta: (b.value / a.value - 1) * 100, kind: "changed", offer: L.offers }); });
      counts.changed = ch.length + rev.length;
    }
    return { L: L, sup: sup(sid), cur: cur, counts: counts, avg: avg, changed: ch, review: rev, news: news, gone: gone, same: same,
      skipped: (SKIPPED[sid] || []).map(function (r) { return { row: r[0], text: r[1], why: r[2] }; }), manyGone: manyGone, total: COUNT[sid] };
  }

  /* ======================= Las ofertas de un proveedor (08 · R13) ======================= */
  var OFFERS = {
    pin: { live: [{ id: "o1", to: "product", what: "Látex interior blanco mate 4 L", code: "AL-LI4", pct: 10, until: "31/12/2026", from: "list", by: "Lista del 1/11/2026", n: 1 },
      { id: "o2", to: "product", what: "Rodillo lana 22 cm con mango", code: "EG-R22", pct: 15, until: "20/12/2026", from: "manual", by: "Lucía Ferreyra", n: 1 },
      { id: "o3", to: "brand", what: "El Galgo", pct: 8, until: "15/1/2027", from: "manual", by: "Lucía Ferreyra", n: 37 }],
      ended: [{ to: "brand", what: "Alba", pct: 12, until: "30/11/2026", from: "list", by: "Lista del 1/11/2026", n: 64, how: "Terminó el 30/11" },
        { to: "product", what: "Pincel cerda virgen N.º 20", code: "EG-P20", pct: 20, until: "10/11/2026", from: "manual", by: "Marcos Paz", n: 1, how: "Anulada por Lucía Ferreyra el 2/11" }] },
    bul: { live: [{ id: "o4", to: "brand", what: "Fischer", pct: 12, until: "31/12/2026", from: "manual", by: "Lucía Ferreyra", n: 46 }], ended: [] }
  };
  function offers(sid) { var o = OFFERS[sid] || { live: [], ended: [] }; return S["case"] === "no-offers" ? { live: [], ended: [] } : o; }
  function brands(sid) {
    var bs = {}; (POOL[sid] || []).forEach(function (r) { bs[r[2]] = (bs[r[2]] || 0) + 1; });
    C.PRODUCTS.forEach(function (p) { (p.s || []).forEach(function (e) { if (e.sid === sid && p.brand && !p.kind) bs[p.brand] = (bs[p.brand] || 0) + 1; }); });
    var N = { Fischer: 46, Fixser: 312, Bulonfer: 588, Acindar: 74, "Aluminio Sur": 52, Tacsa: 21, Alba: 64, "El Galgo": 37, Ribera: 18 };
    return Object.keys(bs).sort().map(function (b) { return { name: b, n: N[b] || bs[b] * 7 }; });
  }

  /* ======================= Los productos de un proveedor (08 · R8) ======================= */
  function products(sid) {
    var out = [], seen = {};
    C.PRODUCTS.forEach(function (p) {
      (p.s || []).forEach(function (e) {
        if (e.sid !== sid) return;
        var c = C.costOf(p, e); seen[e.code] = 1;
        out.push({ code: e.code, desc: p.desc, brand: p.kind === "service" ? "Servicio" : p.brand, cost: c, offer: C.offerActive(e.offer) ? e.offer : null, service: p.kind === "service", price: p.kind === "service" ? p.salePrice : null, pid: p.id });
      });
    });
    (POOL[sid] || []).forEach(function (r) { if (seen[r[0]]) return; out.push({ code: r[0], desc: r[1].replace(/ \((kg|L)\)$/, ""), brand: r[2], cost: costFor(sid, r[3], C.SUP[sid].currency === "USD" ? "USD" : "ARS"), offer: null }); });
    out.sort(function (a, b) { return a.desc.localeCompare(b.desc); });
    var gone = [];
    C.PRODUCTS.forEach(function (p) { if (p.discontinued && p.discontinued.from && p.discontinued.from.indexOf(sid + "-") === 0) gone.push({ code: "—", desc: p.desc, brand: p.brand, since: C.long(C.list(p.discontinued.from).date) }); });
    if (sid === "bul") gone.push({ code: "ES-0618", desc: "Espárrago 6 × 18 zincado", brand: "Bulonfer", since: "2/10/2026" }, { code: "TO-T4", desc: "Tornillo madera 4 × 1\" × 100", brand: "Fixser", since: "4/11/2026" });
    if (S["case"] === "empty" || sid === "san") return { list: [], gone: [] };
    return { list: out, gone: gone };
  }

  /* ======================= Duplicados (07 · R11) ======================= */
  var MOTIVES = [["barcode", "Mismo código de barras", "barcode-scanner"], ["desc", "Misma descripción", "text-bullet-list-square"], ["ai-same", "Claude: es el mismo", "sparkle"], ["ai-maybe", "Claude: puede ser", "sparkle"]];
  var SUGGESTIONS = [
    { id: "s1", a: "disc", b: "disc2", motive: "barcode" },
    { id: "s2", a: "tapeel", b: "tapeel2", motive: "desc" },
    { id: "s3", a: "screws", b: "screws2", motive: "ai-same", why: "Misma marca (Fixser), misma medida 8 × 1\" y caja de 100: «punta mecha» es como Herrajes Oeste llama al autoperforante." },
    { id: "s4", a: "nails", b: "nails2", motive: "ai-same", why: "Los dos son clavos punta París de 2\" de Acindar; uno se vende por kilo y el otro en bolsa de 1 kg." },
    { id: "s5", a: "lamp", b: "lamp12b", motive: "ai-maybe", why: "Las dos son lámparas LED de 12 W, rosca E27 y luz fría (6500K), pero de marcas distintas: Macroled e Interelec." },
    { id: "s6", a: "wrench", b: "wrench2", motive: "ai-maybe", why: "Misma marca y medida; una dice «cromo vanadio» y la otra no: puede ser la misma llave descripta distinto." }
  ];
  function motive(id) { return MOTIVES.filter(function (m) { return m[0] === id; })[0]; }

  /* Un producto del catálogo, con todo lo que se compara al unir (07 · R11.7, R12.4) */
  function full(id) {
    var p = C.PROD[id], u = C.inUse(p), pr = C.price(p), e = u ? u.e : (p.s || [])[0], s = e ? C.SUP[e.sid] : null;
    var stock = p.uncounted ? null : (p.stock || 0);
    return { id: id, p: p, desc: p.desc, brand: p.brand, barcode: p.barcode || "", unit: p.unit, vat: p.vat, margin: p.margin, min: p.min || null, pack: p.boxOf || null,
      sector: p.sector || null, photo: photo(p), stock: stock, entered: p.uncounted ? p.uncounted.entered : null, uncounted: !!p.uncounted, reserved: p.reserved || 0,
      sups: (p.s || []).map(function (x) { var c = C.costOf(p, x); return { sid: x.sid, name: C.SUP[x.sid].name, code: x.code, cost: c.value, usd: c.usd, cur: c.cur, list: c.list, old: c.old, inUse: !!(u && u.e === x), manual: !!(u && u.e === x && u.manual) }; }),
      sup: s ? s.name : "—", code: e ? e.code : "", cost: u ? u.c.value : null, listDate: u && u.c.list ? C.long(u.c.list.date) : null, old: u ? u.c.old : false, price: pr.value,
      gone: !!p.discontinued };
  }
  function stockTxt(f) { return f.uncounted ? "Sin contar" + (f.entered ? " (había " + FB.qty(f.entered, f.unit) + ")" : "") : FB.qty(f.stock, f.unit); }

  /* Lo que va a pasar al unir (07 · R12.2 a R12.9, R12.3) */
  function mergePlan(mainId, otherId) {
    var A = full(mainId), B = full(otherId);
    var shared = A.sups.filter(function (x) { return B.sups.some(function (y) { return y.sid === x.sid; }); })[0];
    var block = null;
    if (A.p.kind || B.p.kind) block = { kind: "kind", text: "Un combo o un servicio no se une con otro producto." };
    else if (shared) block = { kind: "shared", text: "Los dos son de " + shared.name + ": los duplicados son entre proveedores." };
    else if (A.unit !== B.unit) block = { kind: "unit", text: "Tienen distinta unidad (" + A.unit + " y " + B.unit + "): igualala y volvé a unir." };
    else if (S["case"] === "applying") block = { kind: "applying", text: "Se está aplicando una lista de " + B.sup + ": probá en un momento." };
    var sups = A.sups.concat(B.sups).map(function (x) { return Object.assign({}, x, { inUse: false, manual: false }); });
    var fresh = sups.filter(function (x) { return x.cost != null && !x.old; }), pool = fresh.length ? fresh : sups.filter(function (x) { return x.cost != null; });
    pool.sort(function (a, b) { return a.cost - b.cost; });
    var use = pool[0] || null; if (use) use.inUse = true;
    var m = A.margin, price = use && m != null ? Math.ceil(use.cost * (1 + m / 100) * (1 + A.vat / 100) / C.STEP) * C.STEP : null;
    var unc = A.uncounted || B.uncounted, stock = (A.stock || 0) + (B.stock || 0);
    var warns = [];
    if (A.sector && B.sector && A.sector !== B.sector) warns.push({ icon: "location", text: "Estaban en " + A.sector + " y en " + B.sector + ": queda en " + A.sector + "." });
    if (A.vat !== B.vat) warns.push({ icon: "receipt", text: "Uno tenía " + C.pct(A.vat) + " % y el otro " + C.pct(B.vat) + " %: queda " + C.pct(A.vat) + " %." });
    if (unc) warns.push({ icon: "number-symbol", text: "Queda «sin contar» y va primero en «Para contar»." });
    if (price != null && A.price != null && price !== A.price) warns.push({ icon: "tag", text: "El precio de venta pasa de " + FB.money(A.price) + " a " + FB.money(price) + ": el costo sale ahora de " + use.name + "." });
    return { A: A, B: B, block: block, sups: sups, use: use, price: price, stock: stock, uncounted: unc, entered: unc ? (A.entered || 0) + (B.entered || 0) + (A.uncounted ? 0 : A.stock) + (B.uncounted ? 0 : B.stock) : null,
      sector: A.sector || B.sector, warns: warns,
      keeps: [["Descripción", A.desc, B.desc], ["Marca", A.brand, B.brand], ["Código de barras", A.barcode || "Sin código", B.barcode || "Sin código"], ["Foto", A.photo ? "Con foto" : "Sin foto", B.photo ? "Con foto" : "Sin foto"],
        ["Margen", A.margin != null ? A.margin + " %" : "Sin margen", B.margin != null ? B.margin + " %" : "Sin margen"], ["Unidad", A.unit, B.unit], ["IVA", C.pct(A.vat) + " %", C.pct(B.vat) + " %"],
        ["Mínimo", A.min ? FB.qty(A.min, A.unit) : "—", B.min ? FB.qty(B.min, B.unit) : "—"], ["Viene de a", A.pack ? A.pack + " un." : "—", B.pack ? B.pack + " un." : "—"]] };
  }

  /* ======================= La historia de un producto (07 · R14) ======================= */
  function history(id) {
    var p = C.PROD[id] || C.PROD.plugs;
    if (S["case"] === "history-empty") return { points: [], rows: [], since: "la lista de Bulonera Centro del 4/11/2026" };
    var pts = [["9/2025", 4000], ["12/2025", 5000], ["3/2026", 5000], ["5/2026", 6000], ["7/2026", 6000], ["9/2026", 7000], ["11/2026", 7000], ["Hoy", 8000]];
    var rows = [
      { at: "8/12/2026 9:12", f: "price", what: "Margen", before: "40 %", after: "50 %", cause: "Puesto a mano", who: "Lucía Ferreyra", cost: true },
      { at: "8/12/2026 9:12", f: "price", what: "Precio de venta", before: "$ 7.000", after: "$ 8.000", cause: "Cambió el margen", who: "Lucía Ferreyra", pt: 7 },
      { at: "6/12/2026 17:40", f: "stock", what: "Stock", before: "5 un.", after: "3 un.", cause: "Venta B 0003-00012381", who: "Marcos Paz" },
      { at: "21/11/2026 9:33", f: "price", what: "Costo de Aceros Litoral", before: "$ 4.010,20", after: "$ 4.231,40", cause: "Lista de Aceros Litoral del 20/11/2026", list: "ace-1120", who: "Lucía Ferreyra", cost: true },
      { at: "21/11/2026 9:33", f: "price", what: "Precio de venta", before: "$ 7.000", after: "$ 7.000", cause: "Una lista", who: "Lucía Ferreyra", seller: "Cambió el costo: el precio quedó igual", hideForSeller: true },
      { at: "14/11/2026 11:02", f: "stock", what: "Stock", before: "Sin contar (había 9 un.)", after: "8 un.", cause: "Conteo de Pasillo 1 · Fijaciones", who: "Ana Núñez" },
      { at: "4/11/2026 10:24", f: "price", what: "Costo de Bulonera Centro", before: "$ 3.776,25", after: "$ 3.990,00", cause: "Lista de Bulonera Centro del 4/11/2026", list: "bul-1104", who: "Lucía Ferreyra", cost: true },
      { at: "2/10/2026 16:05", f: "price", what: "Proveedor en uso", before: "Bulonera Centro (el más barato)", after: "Aceros Litoral (elegido a mano)", cause: "Puesto a mano", who: "Marcos Paz", cost: true },
      { at: "12/9/2026 10:15", f: "data", what: "Unión", before: "Tarugo nylon S8 c/tope x100 (Aceros Litoral)", after: "Unido en este", cause: "Duplicados: mismo código de barras", who: "Lucía Ferreyra" },
      { at: "12/9/2026 10:15", f: "stock", what: "Stock", before: "4 un.", after: "9 un.", cause: "Se sumaron las 5 un. del unido", who: "Lucía Ferreyra" },
      { at: "3/9/2026 15:20", f: "stock", what: "Stock", before: "12 un.", after: "5 un.", cause: "Venta B 0003-00011876", who: "Marcos Paz", from: "Tarugo nylon S8 c/tope x100" },
      { at: "28/8/2026 12:00", f: "data", what: "Foto", before: "Sin foto", after: "Con foto", cause: "Puesta desde el celular", who: "Marcos Paz" },
      { at: "1/8/2026 0:00", f: "price", what: "Precio de venta", before: "$ 6.000", after: "$ 6.000", cause: "Terminó la oferta del 10 %", who: "El sistema", seller: "Terminó una oferta" },
      { at: "15/7/2026 9:00", f: "data", what: "Código de barras", before: "Sin código", after: "7790001000031", cause: "Lista de Bulonera Centro del 15/7/2026", who: "Lucía Ferreyra" },
      { at: "15/7/2026 9:00", f: "data", what: "IVA", before: "10,5 %", after: "21 %", cause: "Puesto a mano", who: "Lucía Ferreyra" }
    ];
    return { p: p, points: pts, rows: rows, since: "la lista de Bulonera Centro del 3/2/2025" };
  }

  window.PL = { P: P, C: C, cents: cents, pctTxt: pctTxt, thousands: thousands, photo: photo, thumb: thumb, STATUS: STATUS, statusTag: statusTag, sup: sup, suppliers: suppliers,
    badge: badge, initials: initials, review: review, REVIEW_LISTS: REVIEW_LISTS, costFor: costFor, noRate: noRate, offers: offers, brands: brands, products: products,
    MOTIVES: MOTIVES, SUGGESTIONS: SUGGESTIONS, motive: motive, full: full, stockTxt: stockTxt, mergePlan: mergePlan, history: history };
})();
