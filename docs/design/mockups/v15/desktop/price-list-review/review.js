/* Ver qué cambia y aplicar (08 · pantalla 3, R6, con lo que suman las etapas b y c: oferta, dólares,
   lector generado). Lleva adentro el chat con la IA (reader-chat.js, pantalla 6).
   Qué lista: ?list=bul-1205 | pin-1206 | new&s=<proveedor>&kind=full|changes&file=… (recién subida).
   Casos: ?case=mass (da de baja más del 20 %), ?case=older (fecha anterior a la última aplicada),
   ?apply=ok|fail|race, ?rate=none (sin cotización, con una lista en dólares: ?list=new&s=imp). */
(function () {
  "use strict";
  var CAT = window.CAT;
  var Q = new URLSearchParams(location.search);
  var FB, $, $$;
  var MASS_PCT = 20;                                 // 06 · R8, de arranque
  var applyMode = Q.get("apply") || "ok";
  var kase = Q.get("case") || "";
  var seed = 7;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

  /* ---------------- La lista ---------------- */
  var L = null;
  var lid = Q.get("list");
  if (lid === "new" && CAT.SUP[Q.get("s")]) {
    var sid0 = Q.get("s");
    L = { id: "new", sid: sid0, date: "2026-12-08", status: "waiting", file: Q.get("file") || CAT.SUP[sid0].name + " lista.xlsx", kind: Q.get("kind") || "full", by: "Lucía Ferreyra", at: "Hoy, recién", kept: true,
      reader: CAT.SUP[sid0].reader || null, generated: !CAT.SUP[sid0].reader, newReader: !CAT.SUP[sid0].reader };
    var rep = Q.get("replaces"); if (rep && CAT.list(rep)) CAT.list(rep).status = "discarded";
  } else L = CAT.list(lid || "bul-1205");
  if (L && kase === "older") L = Object.assign({}, L, { date: "2026-10-20" });

  var SUPx = L ? CAT.SUP[L.sid] : null;
  var USD = SUPx && SUPx.currency === "USD";
  var POOL = {
    bul: [["Arandela plana 1/4\" × 100", "Fixser"], ["Tuerca hexagonal 1/4\" × 100", "Fixser"], ["Bulón cabeza hexagonal 1/4 × 2\"", "Fixser"], ["Tornillo madera 4 × 40 × 100", "Fixser"], ["Varilla roscada 3/8\" × 1 m", "Fixser"], ["Tarugo nylon S6 × 100", "Fischer"], ["Tarugo nylon S10 × 50", "Fischer"], ["Grampa omega 1/2\" × 50", "Fixser"], ["Tornillo drywall 6 × 1\" × 100", "Fixser"], ["Remache pop 4 × 12 × 100", "Fixser"], ["Mecha widia 10 mm", "Ezeta"], ["Clavo sin cabeza 1 1/2\" × 1 kg", "Acindar"]],
    pin: [["Látex interior blanco 20 L", "Alba"], ["Esmalte sintético negro 1 L", "Alba"], ["Fijador sellador 4 L", "Alba"], ["Enduido plástico 4 kg", "Alba"], ["Rodillo antigota 22 cm", "El Galgo"], ["Pincel N.º 10", "El Galgo"], ["Aguarrás 1 L", "Ribera"], ["Lija al agua grano 120", "Norton"], ["Cinta de papel 24 mm × 50 m", "Tacsa"]],
    ele: [["Tomacorriente doble 10 A", "Jeluz"], ["Interruptor de un punto", "Jeluz"], ["Caja de luz 5 × 10", "Tubelectric"], ["Caño corrugado 3/4\" × 25 m", "Tubelectric"], ["Térmica bipolar 2 × 20 A", "Sica"], ["Disyuntor 2 × 40 A", "Sica"], ["Lámpara LED 9 W cálida", "Macroled"], ["Cable taller 2 × 1,5 mm²", "Pirelli"]],
    imp: [["Taladro inalámbrico 12 V", "Dowen Pagio"], ["Sierra circular 185 mm 1400 W", "Dowen Pagio"], ["Disco diamantado 115 mm", "Tyrolit"], ["Hidrolavadora 1600 W", "Dowen Pagio"], ["Juego de mechas HSS × 13", "Dowen Pagio"], ["Pistola de calor 2000 W", "Dowen Pagio"]],
    san: [["Canilla de servicio 1/2\"", "FV"], ["Flexible mallado 1/2\" × 30 cm", "Hidro 3"], ["Codo 90° termofusión 20 mm", "Saladillo"], ["Caño termofusión 20 mm × 4 m", "Saladillo"], ["Llave de paso 3/4\"", "FV"], ["Sifón doble pileta", "Hidro 3"], ["Cinta de teflón 3/4\"", "Sellador"]]
  };
  function pool(sid) { return POOL[sid] || POOL.bul; }
  function plan() {
    if (!L) return null;
    var c;
    if (L.id === "bul-1205") c = { nw: 4, ch: 31, same: 1198, gone: 2, skip: 3, review: 2, offers: 0 };
    else if (L.id === "pin-1206") c = { nw: 0, ch: 26, same: 12, gone: 0, skip: 0, review: 0, offers: 12 };
    else if (L.sid === "san") c = { nw: 347, ch: 0, same: 0, gone: 0, skip: 3, review: 0, offers: 0 };
    else if (L.sid === "imp") c = { nw: 2, ch: 18, same: 190, gone: L.kind === "full" ? 1 : 0, skip: 0, review: 0, offers: 0 };
    else if (L.sid === "ele") c = { nw: 3, ch: 47, same: 806, gone: L.kind === "full" ? 4 : 0, skip: 0, review: 1, offers: 0 };
    else c = { nw: 5, ch: 40, same: 600, gone: L.kind === "full" ? 3 : 0, skip: 2, review: 1, offers: 0 };
    if (kase === "mass" && L.kind === "full") { c.gone = 812; c.same = Math.max(0, c.same - 810); }
    if (L.kind === "changes") c.gone = 0;
    return c;
  }
  var C = plan();
  function fakeLp(base) { return Math.round(base * 100) / 100; }
  function cost(lp, brand, offer) {
    var e = { sid: L.sid, lp: lp, list: null, usd: USD, offer: offer || null };
    return CAT.costOf({ vat: SUPx.defaultVat || 21, brand: brand }, e);
  }
  var ROWS = [], SKIPPED = [];
  function build() {
    if (!C) return;
    var real = CAT.PRODUCTS.filter(function (p) { return (p.s || []).some(function (e) { return e.sid === L.sid; }); });
    var pl = pool(L.sid), n = 0;
    function nextDesc() { var b = pl[n % pl.length], k = Math.floor(n / pl.length); n++; return [b[0] + (k ? " · " + ["línea 2", "x2", "reforzado", "pack", "industrial", "liviano"][k % 6] + (k > 6 ? " " + k : "") : ""), b[1]]; }
    function code(i) { return (L.sid.toUpperCase().slice(0, 2)) + "-" + String(1000 + i * 7 % 9000); }
    var offer = C.offers ? { pct: 10, until: "2026-12-31" } : null;
    // cambian de costo: primero los de verdad
    real.forEach(function (p, i) {
      if (ROWS.length >= C.ch) return;
      var e = p.s.filter(function (x) { return x.sid === L.sid; })[0];
      var before = CAT.costOf(p, e), up = 1 + (0.03 + rnd() * 0.09);
      var lp = fakeLp(e.lp * up), now = CAT.costOf(p, Object.assign({}, e, { lp: lp, list: null, offer: i < C.offers ? offer : null }));
      ROWS.push({ k: "change", code: e.code, desc: p.desc, brand: p.brand, before: before, now: now, pid: p.id, offer: i < C.offers ? offer : null });
    });
    var i = 0;
    while (ROWS.filter(function (r) { return r.k === "change"; }).length < C.ch) {
      var dsc = nextDesc(), base = USD ? 20 + rnd() * 300 : 1500 + rnd() * 60000;
      var bef = cost(fakeLp(base), dsc[1]);
      var isRev = ROWS.filter(function (r) { return r.review; }).length < C.review;
      var f = isRev ? (ROWS.filter(function (r) { return r.review; }).length ? 0.32 : 4.12) : 1 + (rnd() * 0.14 - 0.02);
      var withOffer = ROWS.filter(function (r) { return r.offer; }).length < C.offers ? offer : null;
      var nw = cost(fakeLp(base * f), dsc[1], withOffer);
      ROWS.push({ k: "change", code: code(++i), desc: dsc[0], brand: dsc[1], before: bef, now: nw, review: isRev, offer: withOffer });
    }
    for (var a = 0; a < C.nw; a++) { var d1 = nextDesc(); ROWS.push({ k: "new", code: code(++i + 300), desc: d1[0], brand: d1[1], before: null, now: cost(fakeLp(USD ? 15 + rnd() * 200 : 900 + rnd() * 40000), d1[1]) }); }
    for (var g = 0; g < C.gone; g++) {
      var d2 = g === 0 && L.sid === "bul" ? ["Sierra copa bimetálica 25 mm", "Ezeta"] : nextDesc();
      ROWS.push({ k: "gone", code: code(++i + 600), desc: d2[0], brand: d2[1], before: cost(fakeLp(USD ? 30 : 4000 + rnd() * 20000), d2[1]), now: null, other: g === 1 ? "Aceros Litoral" : null });
    }
    for (var s = 0; s < C.same; s++) { var d3 = nextDesc(), c3 = cost(fakeLp(USD ? 10 + rnd() * 250 : 800 + rnd() * 50000), d3[1]); ROWS.push({ k: "same", code: code(++i + 900), desc: d3[0], brand: d3[1], before: c3, now: c3 }); }
    ROWS.forEach(function (r) { r.pct = r.before && r.now && r.before.value && r.now.value ? (r.now.value / r.before.value - 1) * 100 : (r.before && r.now && USD ? (r.now.usd / r.before.usd - 1) * 100 : null); });
    var SK = [[214, "SUBTOTAL RUBRO BULONES", "No tiene código: es un título de rubro"], [902, "Tornillo madera 4 × 40 · FX-T440 · (vacío)", "No tiene precio"], [1130, "FX-T440 · Tornillo madera 4 × 40 · 2.180,00", "El código FX-T440 está repetido: se tomó la primera fila (902)"]];
    for (var k = 0; k < C.skip; k++) SKIPPED.push({ row: SK[k % 3][0], brought: SK[k % 3][1], why: SK[k % 3][2] });
  }
  build();
  var S = { filter: "", q: "", shown: 50, phase: L ? (L.status === "applied" ? "applied" : L.status === "discarded" ? "discarded" : "review") : "none", done: 0, raced: false };

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="rv"></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function moneyC(c, which) {
    if (!c) return "—";
    if (USD) return '<span>' + CAT.money2(c.usd, "USD") + '</span><span class="usd">' + (c.value == null ? "sin cotización" : CAT.money2(c.value)) + "</span>";
    return CAT.money2(c.value);
  }
  function counts() {
    return { nw: ROWS.filter(function (r) { return r.k === "new"; }).length, ch: ROWS.filter(function (r) { return r.k === "change"; }).length, same: ROWS.filter(function (r) { return r.k === "same"; }).length,
      gone: ROWS.filter(function (r) { return r.k === "gone"; }).length, skip: SKIPPED.length, offers: ROWS.filter(function (r) { return r.offer; }).length, review: ROWS.filter(function (r) { return r.review; }).length };
  }
  function avg() { var ch = ROWS.filter(function (r) { return r.k === "change" && r.pct != null && !r.review; }); /* sin los «Para revisar» (08 · R9): un error de lectura no la infla */ if (!ch.length) return 0; return ch.reduce(function (s, r) { return s + r.pct; }, 0) / ch.length; }
  function sgn(n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + CAT.pct(Math.abs(Math.round(n * 10) / 10)) + " %"; }
  function supCount() { return C.ch + C.same + C.gone; } // los que el proveedor tenía antes de esta lista
  function blocked() {
    if (!L) return ""; // ninguna lista elegida
    var last = CAT.lastApplied(L.sid);
    if (last && L.date < last.date) return "No se puede aplicar: es del " + CAT.long(L.date) + " y ya se aplicó la del " + CAT.long(last.date) + ". Se puede descartar.";
    if (USD && !CAT.RATE) return "rate";
    return null;
  }
  function applyLabel() {
    var c = counts(), parts = [];
    if (c.gone && c.gone / supCount() * 100 > MASS_PCT) return "Aplicar y dar de baja " + FB.thousands(c.gone) + " productos";
    if (c.nw) parts.push(FB.thousands(c.nw) + (c.nw === 1 ? " nuevo" : " nuevos"));
    if (c.ch) parts.push(FB.thousands(c.ch) + (c.ch === 1 ? " costo" : " costos"));
    if (c.gone) parts.push(FB.thousands(c.gone) + (c.gone === 1 ? " baja" : " bajas"));
    return parts.length ? "Aplicar: " + parts.join(", ") : "Aplicar: no cambia nada";
  }

  function header() {
    var a = $(".header .actions"); if (!a) return;
    var can = FB.can("loadLists"), b = blocked();
    if (S.phase !== "review") { a.innerHTML = ""; return; }
    // 1.5: en la cabecera, solo «Aplicar»; «Descartar» y el archivo van al «…» (como dice el teclado de la pantalla 3)
    FB.screenDots(function () {
      if (S.phase !== "review") return [];
      return [{ label: L.kept !== false ? "Bajar el archivo original" : "Ya no se guarda el archivo", icon: "download", key: "B", disabled: L.kept === false, fn: function () { FB.toast("Se bajó «" + L.file + "»", { icon: "download" }); } }]
        .concat(can ? [{ label: "Descartar la lista", icon: "trash-2", key: "D", danger: true, fn: discard }] : []);
    });
    a.innerHTML =
      (can ? (b === "rate" ? '<span class="rv-blocked">' + FB.icon("dollar-sign", "icon-s") + 'Falta cargar la cotización del dólar · <a class="link" href="#" data-go="administration">Cargarla</a></span>'
        : b ? "" : '<button class="btn btn-primary" data-act="apply" data-key="A">' + FB.icon("check", "icon-s") + FB.esc(applyLabel()) + "</button>") : "");
    FB.decorate(a);
  }
  function info() {
    var sup = '<a class="sup link" href="' + (SUPx.own ? "../own-list/index.html" : "../supplier/index.html?s=" + SUPx.id + "&part=lists") + '">' + FB.esc(SUPx.name) + "</a>";
    // 1.5: arriba, de quién y de cuándo; el archivo, quién la subió y el lector, una línea más apagada
    return '<div class="rv-info">' + sup + '<span class="dot"></span><span>Lista del <b>' + CAT.long(L.date) + "</b></span>" + '<span class="pill ' + (L.kind === "full" ? "" : "pine") + '">' + (L.kind === "full" ? "Completa" : "Solo cambios: no da de baja nada") + "</span>" +
      (USD ? '<span class="pill pine">En dólares · ' + (CAT.RATE ? "cotización " + CAT.money2(CAT.RATE.value) : "sin cotización") + "</span>" : "") +
      '<span class="grow"></span>' +
      (L.newReader ? '<span class="pill urgent lg">' + FB.icon("triangle-alert", "icon-s") + "Lector nuevo: revisala</span>" : "") +
      (L.generated && FB.can("loadLists") ? '<button class="btn sm btn-soft" data-act="chat" data-key="L">' + FB.icon("bot", "icon-s") + "Decile a la IA qué leyó mal</button>" : "") + "</div>" +
      '<div class="rv-meta quieter">' + FB.icon("file-spreadsheet", "icon-s") + " " + FB.esc(L.file) + '<span class="sep">·</span>Subió ' + FB.esc(L.by) + ", " + FB.esc(L.at.toLowerCase()) + (L.reader && !L.newReader ? '<span class="sep">·</span>Lector: ' + FB.esc(L.reader) : "") + "</div>";
  }
  function stat(f, label, n, ic, tone, sub, key) {
    return '<button class="stat' + (n && tone ? " " + tone : "") + (S.filter === f ? " is-selected" : "") + '" data-filter="' + f + '"' + (n ? "" : " disabled") + ' data-key="' + key + '"><span class="ico">' + FB.icon(ic, "icon-s") + '</span><span style="min-width:0"><span class="label">' + label + '</span><span class="value" style="display:block">' + FB.thousands(n) + "</span>" + (sub ? '<span class="sub">' + sub + "</span>" : "") + "</span></button>";
  }
  function stats() {
    var c = counts(), last = C.offers ? ROWS.filter(function (r) { return r.offer; })[0].offer : null;
    return '<div class="stats" style="grid-template-columns:repeat(' + (C.offers ? 6 : 5) + ', minmax(0, 1fr))">' +
      stat("new", "Nuevos", c.nw, "package-plus", "success", "", "1") +
      stat("change", "Cambian de costo", c.ch, "trending-up", "", "", "2") /* 08 · pantalla 3: el promedio va en el «?» */ +
      stat("same", "Quedan igual", c.same, "equal", "", "", "3") +
      stat("gone", "Ya no vienen", c.gone, "ban", "urgent", "", "4") +
      stat("skip", "Filas salteadas", c.skip, "file-x", "", "", "5") +
      (C.offers ? stat("offers", "Vienen en oferta", c.offers, "badge-percent", "", last.pct + " % hasta el " + CAT.short(last.until), "6") : "") +
      "</div>";
  }
  function notices() {
    var c = counts(), h = "", b = blocked();
    if (b && b !== "rate") h += '<div class="notice error">' + FB.icon("ban", "icon-s") + '<span class="grow">' + b + "</span></div>";
    if (c.gone && c.gone / supCount() * 100 > MASS_PCT) h += '<div class="notice urgent">' + FB.icon("triangle-alert", "icon-s") + '<span class="grow"><b>Esta lista da de baja ' + FB.thousands(c.gone) + " de " + FB.thousands(supCount()) + " productos de " + FB.esc(SUPx.name) + "</b> (" + Math.round(c.gone / supCount() * 100) + " %, más del " + MASS_PCT + " %). ¿No será una lista de solo cambios, o le falta una hoja? Si la aplicás, dejan de aparecer al buscar.</span></div>";
    if (S.raced) h += '<div class="notice">' + FB.icon("info", "icon-s") + '<span class="grow">Marcos Paz ya la está aplicando: se ve su avance. Se aplica una sola vez.</span></div>';
    if (S.failed) h += '<div class="notice error">' + FB.icon("circle-x", "icon-s") + '<span class="grow">No se pudo aplicar: se cortó la conexión con el servidor en el producto ' + FB.thousands(S.failed) + '. No quedó nada aplicado a medias: la lista sigue en espera.</span><button class="btn sm" data-act="apply" data-key="R">Reintentar</button></div>';
    return h;
  }
  function filtered() {
    var w = CAT.norm(S.q.trim()), words = w.split(/\s+/).filter(Boolean);
    return ROWS.filter(function (r) {
      if (S.filter === "offers" ? !r.offer : S.filter && r.k !== S.filter) return false;
      if (!words.length) return true;
      var hay = CAT.norm(r.code + " " + r.desc + " " + r.brand);
      return words.every(function (x) { return hay.indexOf(x) >= 0; });
    }).sort(function (a, b) {
      var o = { change: 1, new: 2, gone: 3, same: 4 };
      return (b.review ? 1 : 0) - (a.review ? 1 : 0) || o[a.k] - o[b.k] || (a.k === "change" ? Math.abs(b.pct) - Math.abs(a.pct) : 0);
    });
  }
  function rowHtml(r, i) {
    var chg = r.k === "new" ? '<span class="pill success" style="height:22px;font-size:12px">Nuevo</span>' : r.k === "gone" ? '<span class="pill urgent" style="height:22px;font-size:12px">' + (r.other ? "Lo sigue trayendo " + r.other : "Queda dado de baja") + "</span>" : r.k === "same" ? '<span class="t-muted">igual</span>' : '<span class="chg ' + (r.pct > 0 ? "up" : "down") + '">' + sgn(r.pct) + "</span>";
    return '<tr data-i="' + i + '" class="' + (r.review ? "is-review" : "") + (r.k === "same" ? " is-same" : "") + '"><td class="code">' + FB.esc(r.code) + '</td><td><div class="desc">' + FB.esc(r.desc) + ' <span class="brd">· ' + FB.esc(r.brand) + "</span>" + (r.offer ? ' <span class="pill action" style="height:20px;font-size:11px">Oferta ' + r.offer.pct + " % hasta " + CAT.short(r.offer.until) + "</span>" : "") + '</div></td>' +
      '<td class="num">' + moneyC(r.before) + '</td><td class="num">' + (r.now ? '<button class="cost-btn" data-cost="' + i + '">' + moneyC(r.now) + "</button>" : "—") + '</td><td class="num">' + chg + "</td></tr>";
  }
  var list, rowsNow = [];
  function table() {
    var wrap = $(".rv-table");
    if (S.filter === "skip") {
      wrap.innerHTML = '<table class="table"><thead><tr><th>Fila</th><th>Lo que traía</th><th>Por qué se salteó</th></tr></thead><tbody>' + SKIPPED.map(function (s) { return '<tr><td class="code">' + FB.thousands(s.row) + "</td><td>" + FB.esc(s.brought) + '</td><td class="t-detail" style="font-weight:650">' + FB.esc(s.why) + "</td></tr>"; }).join("") + "</tbody></table>";
      return;
    }
    rowsNow = filtered();
    var shown = rowsNow.slice(0, S.shown), h = "", lastGroup = null;
    shown.forEach(function (r, i) {
      var g = r.review ? "review" : r.k;
      if (g !== lastGroup && !S.filter) { h += '<tr class="group' + (g === "review" ? " review" : "") + '"><td colspan="5">' + { review: "Para revisar · cambian más del " + CAT.REVIEW_PCT + " %", change: "Cambian de costo", new: "Nuevos · sin precio hasta elegir su margen", gone: "Ya no vienen", same: "Quedan igual" }[g] + "</td></tr>"; lastGroup = g; }
      h += rowHtml(r, i);
    });
    if (!rowsNow.length) h = '<tr><td colspan="5"><div class="empty" style="padding:32px"><div class="t-section">No hay productos con «' + FB.esc(S.q) + '» <button class="help-q" data-help="Se busca por código o por palabras de la descripción." aria-label="Cómo se busca">?</button></div></div></td></tr>';
    if (rowsNow.length > S.shown) h += '<tr class="more"><td colspan="5"><button class="btn sm" data-act="more" data-key="M">Traer 50 más · se ven ' + FB.thousands(S.shown) + " de " + FB.thousands(rowsNow.length) + "</button></td></tr>";
    wrap.innerHTML = '<table class="table"><thead><tr><th>Código</th><th>Producto</th><th class="r">Costo de antes</th><th class="r">Costo nuevo</th><th class="r">Cambia</th></tr></thead><tbody>' + h + "</tbody></table>";
    FB.decorate(wrap);
    list = FB.list($("tbody", wrap), { rows: "tr[data-i]", input: $("#rv-q"), onEnter: function (el) { explainRow(el); } });
  }
  function explainRow(tr) {
    var r = rowsNow[+tr.dataset.i]; if (!r || !r.now) return;
    var btn = $(".cost-btn", tr) || tr;
    FB.explain(btn, { title: "Así se calcula el costo nuevo · " + r.desc, lines: r.now.lines, total: ["Costo", r.now.value == null ? "falta la cotización" : CAT.money2(r.now.value)], note: r.before ? "Antes: " + (r.before.value == null ? CAT.money2(r.before.usd, "USD") : CAT.money2(r.before.value)) + " (lista del " + CAT.short((CAT.lastApplied(L.sid) || L).date) + ")." : "Producto nuevo: entra sin margen.", alignRight: true });
  }

  /* ---------------- Aplicar (R6.5, R6.6) ---------------- */
  var timer = null;
  function apply() {
    if (blocked()) return;
    S.failed = 0;
    if (applyMode === "race") { S.raced = true; applyMode = "ok"; }
    var total = Math.max(1, counts().nw + counts().ch + counts().gone + counts().same);
    S.phase = "applying"; S.done = 0; render();
    timer = setInterval(function () {
      S.done = Math.min(total, S.done + Math.ceil(total / 14));
      if (applyMode === "fail" && S.done > total * 0.6) { clearInterval(timer); S.failed = S.done; S.phase = "review"; applyMode = "ok"; render(); return; }
      if (S.done >= total) { clearInterval(timer); S.phase = "applied"; L.status = "applied"; render(); return; }
      var m = $(".rv-apply .meter > b"); if (m) m.style.transform = "scaleX(" + S.done / total + ")";
      var t = $(".rv-apply .cnt"); if (t) t.textContent = FB.thousands(S.done) + " de " + FB.thousands(total) + " productos";
    }, 300);
  }
  function cancelApply() {
    clearInterval(timer); S.phase = "review"; S.raced = false; render();
    FB.toast("Se canceló: se deshizo lo que llevaba aplicado y la lista sigue en espera", { icon: "info" });
  }
  function discard() {
    var d = FB.dialog({ size: "sm", icon: "trash-2", tone: "error", title: "¿Descartar la lista del " + CAT.long(L.date) + "?", subtitle: "No cambia ningún producto ni costo y no se vuelve a ofrecer para aplicar." + (L.kept !== false ? " Su archivo queda guardado." : ""), body: "",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-a="ok">Descartar la lista</button>' });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); L.status = "discarded"; S.phase = "discarded"; render(); });
  }

  /* ---------------- Pantalla ---------------- */
  function render() {
    var root = $(".rv");
    header();
    if (S.phase === "none" || !L) {
      root.innerHTML = '<div class="empty" style="flex:1"><div class="badge">' + FB.icon("file-question", "icon-xl") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">Elegí una lista en espera <button class="help-q" data-help="Desde Listas, en el proveedor que dice «En espera»." aria-label="Dónde está">?</button></div><button class="btn btn-primary" data-go="price-lists">Ir a Listas</button></div>';
      FB.decorate(root); return;
    }
    if (S.phase === "applied" || S.phase === "discarded") {
      var c = counts(), ok = S.phase === "applied";
      root.innerHTML = info() + '<div class="rv-done">' + (ok ? '<div class="badge">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-title" style="margin:0">Se aplicó la lista de ' + FB.esc(SUPx.name) + "</div>" +
        '<div class="facts3">' + [["Productos nuevos", c.nw, "package-plus", "success"], ["Costos que cambiaron", c.ch, "trending-up", ""], ["Dados de baja", c.gone, "ban", c.gone ? "urgent" : ""]].map(function (f) { return '<div class="stat ' + f[3] + '"><span class="ico">' + FB.icon(f[2], "icon") + '</span><span><span class="label">' + f[0] + '</span><span class="value" style="display:block">' + FB.thousands(f[1]) + "</span></span></div>"; }).join("") + "</div>" +
        '<p class="quiet" style="max-width:520px;margin:0">Los precios ya cambiaron. Los nuevos, sin precio hasta elegir su margen.</p>' +
        '<div style="display:flex;gap:10px">' + (c.nw ? '<button class="btn btn-primary" data-act="to-products" data-key="P">Ponerles precio a los nuevos</button>' : "") + '<button class="btn" data-go="price-lists" data-key="L">Volver a Listas</button></div>'
        : '<div class="badge" style="background:var(--sunken);color:var(--text-2)">' + FB.icon("trash-2", "icon-xl") + '</div><div class="t-title" style="margin:0">Se descartó la lista del ' + CAT.long(L.date) + '</div><p class="t-detail" style="margin:0">No cambió nada. Queda en las listas de ' + FB.esc(SUPx.name) + ' como descartada.</p><button class="btn" data-go="price-lists" data-key="L">Volver a Listas</button>') + "</div>";
      FB.decorate(root); return;
    }
    var applying = S.phase === "applying";
    root.innerHTML = info() + stats() + '<div class="rv-notices">' + notices() + "</div>" +
      (applying ? '<div class="rv-apply"><div class="row"><span class="spinner"></span><span class="grow">' + (S.raced ? "Marcos Paz la está aplicando: " : "Aplicando: ") + '<span class="cnt">0 productos</span></span>' + (S.raced ? "" : '<button class="btn sm" data-act="cancel" data-key="C">Cancelar</button>') + '</div><div class="meter"><b style="transform:scaleX(0)"></b></div><div class="quieter">Todo o nada: si se cancela, no queda nada a medias</div></div>' : "") +
      '<div class="rv-bar"><label class="search" for="rv-q"><i class="icon" data-icon="search"></i><input id="rv-q" placeholder="Buscá por código o palabras" autocomplete="off" value="' + FB.esc(S.q) + '"><span class="hint">/</span></label>' +
      (S.filter ? '<button class="chip is-selected" data-act="clear-filter" data-key="Z">' + { new: "Nuevos", change: "Cambian de costo", same: "Quedan igual", gone: "Ya no vienen", skip: "Filas salteadas", offers: "En oferta" }[S.filter] + " " + FB.icon("x", "icon-s") + "</button>" : "") +
      '<button class="help-q" data-help="#help-rv" data-help-title="Ver qué cambia" aria-label="Cómo se lee">?</button><span class="spacer"></span></div>' +
      '<template id="help-rv"><p><b>Para revisar</b>: el costo cambia más del ' + CAT.REVIEW_PCT + ' %; puede ser una columna mal leída.</p>' + (counts().ch ? '<p><b>Cambian de costo</b>: en promedio, ' + sgn(avg()) + ', sin contar los «Para revisar».</p>' : "") + '<p><b>Nuevos</b>: entran sin margen y sin precio hasta que se les elija uno.</p><p>Cada número de arriba filtra el detalle. <span class="key-only"><b>↑ ↓</b> recorren y <b>Enter</b> abre la cuenta del costo.</span><span class="mouse-only">Tocá un renglón para ver la cuenta del costo.</span></p>' + (L.kind === "changes" ? "<p>Es de solo cambios: no da de baja nada.</p>" : "") + "</template>" +
      '<div class="table-wrap rv-table"></div>';
    FB.decorate(root);
    var q = $("#rv-q");
    q.addEventListener("input", function () { S.q = q.value; S.shown = 50; table(); });
    table();
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    if (!FB.can("costs")) return;
    render();
    document.addEventListener("click", function (e) {
      var cb = e.target.closest("[data-cost]"); if (cb) { explainRow(cb.closest("tr")); return; }
      var f = e.target.closest("[data-filter]"); if (f) { S.filter = S.filter === f.dataset.filter ? "" : f.dataset.filter; S.shown = 50; render(); return; }
      var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      switch (b.dataset.act) {
        case "apply": apply(); break;
        case "cancel": cancelApply(); break;
        case "discard": discard(); break;
        case "file": FB.toast("Se bajó «" + L.file + "»", { icon: "download" }); break;
        case "more": S.shown += 50; table(); break;
        case "clear-filter": S.filter = ""; render(); break;
        case "to-products": location.href = "../products/index.html"; break;
        case "chat": FB.openReaderChat({ file: L.file, sid: L.sid, mode: "review", onAnswered: function () { FB.toast("La IA corrigió el lector y se volvió a leer la lista", { ok: true }); seed = 11; ROWS = []; SKIPPED = []; build(); render(); } }); break;
      }
    });
    FB.onKey = function (e) {
      var q = $("#rv-q");
      if (e.key === "/" && q && document.activeElement !== q && !FB.top()) { q.focus(); q.select(); return true; }
    };
    FB.addState({ id: "list", label: "La lista", value: L ? (L.id === "new" ? "new-" + L.sid : L.id) : "none", options: [["bul-1205", "Bulonera: completa, con «Para revisar»"], ["pin-1206", "Ribera: solo cambios, lector nuevo, ofertas"], ["new-imp", "Delta: en dólares"], ["new-san", "Sanitarios: la primera, todo nuevo"], ["none", "Ninguna elegida"]],
      onChange: function (v) { var u = new URL(location.href); u.search = ""; if (v.indexOf("new-") === 0) { u.searchParams.set("list", "new"); u.searchParams.set("s", v.slice(4)); } else if (v !== "none") u.searchParams.set("list", v); else u.searchParams.set("list", "x"); location.href = u.toString(); } });
    FB.addState({ id: "case", label: "Un caso", value: kase || "none", options: [["none", "Ninguno"], ["mass", "Da de baja más del 20 %"], ["older", "Es más vieja que la aplicada"]], onChange: function (v) { var u = new URL(location.href); if (v === "none") u.searchParams.delete("case"); else u.searchParams.set("case", v); location.href = u.toString(); } });
    FB.addState({ id: "apply", label: "Al aplicar", value: applyMode, options: [["ok", "Se aplica"], ["fail", "Falla en el medio"], ["race", "Otra persona ya la aplica"]], onChange: function (v) { applyMode = v; } });
    FB.on(render);
  });
})();
