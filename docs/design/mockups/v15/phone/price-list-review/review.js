/* Ver qué cambia y aplicar en el celular (08 · pantalla 3, R6, con lo que suman las etapas b y c: oferta,
   dólares, lector generado). Los mismos números y productos que ../../desktop/price-list-review/review.js
   (la misma cuenta, la misma semilla). Arriba de qué lista es; el resumen, que filtra; los avisos; el
   detalle, producto por producto, que se baja de a 50; tocar un costo abre su cuenta. Abajo, «Aplicar: …».
   Qué lista: ?list=bul-1205 | pin-1206 | new&s=<proveedor>&kind=full|changes&file=…
   Casos: ?case=mass|older, ?apply=ok|fail|race, ?rate=none. */
(function () {
  "use strict";
  var CAT = window.CAT;
  var Q = new URLSearchParams(location.search);
  var FB, $, $$;
  var MASS_PCT = 20;
  var applyMode = Q.get("apply") || "ok";
  var kase = Q.get("case") || "";
  var seed = 7;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

  /* ---------------- La lista (igual que la computadora) ---------------- */
  var L = null, lid = Q.get("list");
  if (lid === "new" && CAT.SUP[Q.get("s")]) {
    var sid0 = Q.get("s");
    L = { id: "new", sid: sid0, date: "2026-12-08", status: "waiting", file: Q.get("file") || CAT.SUP[sid0].name + " lista.xlsx", kind: Q.get("kind") || "full", by: "Lucía Ferreyra", at: "Hoy, recién", kept: true,
      reader: CAT.SUP[sid0].reader || null, generated: !CAT.SUP[sid0].reader, newReader: !CAT.SUP[sid0].reader };
    var rep = Q.get("replaces"); if (rep && CAT.list(rep)) CAT.list(rep).status = "discarded";
  } else L = CAT.list(lid || "bul-1205") || null;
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
  function cost(lp, brand, offer) { return CAT.costOf({ vat: SUPx.defaultVat || 21, brand: brand }, { sid: L.sid, lp: lp, list: null, usd: USD, offer: offer || null }); }
  var ROWS = [], SKIPPED = [];
  function build() {
    if (!C) return;
    var real = CAT.PRODUCTS.filter(function (p) { return (p.s || []).some(function (e) { return e.sid === L.sid; }); });
    var pl = pool(L.sid), n = 0;
    function nextDesc() { var b = pl[n % pl.length], k = Math.floor(n / pl.length); n++; return [b[0] + (k ? " · " + ["línea 2", "x2", "reforzado", "pack", "industrial", "liviano"][k % 6] + (k > 6 ? " " + k : "") : ""), b[1]]; }
    function code(i) { return (L.sid.toUpperCase().slice(0, 2)) + "-" + String(1000 + i * 7 % 9000); }
    var offer = C.offers ? { pct: 10, until: "2026-12-31" } : null;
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
      ROWS.push({ k: "change", code: code(++i), desc: dsc[0], brand: dsc[1], before: bef, now: cost(fakeLp(base * f), dsc[1], withOffer), review: isRev, offer: withOffer });
    }
    for (var a = 0; a < C.nw; a++) { var d1 = nextDesc(); ROWS.push({ k: "new", code: code(++i + 300), desc: d1[0], brand: d1[1], before: null, now: cost(fakeLp(USD ? 15 + rnd() * 200 : 900 + rnd() * 40000), d1[1]) }); }
    for (var g = 0; g < C.gone; g++) {
      var d2 = g === 0 && L.sid === "bul" ? ["Sierra copa bimetálica 25 mm", "Ezeta"] : nextDesc();
      ROWS.push({ k: "gone", code: code(++i + 600), desc: d2[0], brand: d2[1], before: cost(fakeLp(USD ? 30 : 4000 + rnd() * 20000), d2[1]), now: null, other: g === 1 ? "Aceros Litoral" : null });
    }
    for (var s = 0; s < C.same; s++) { var d3 = nextDesc(), c3 = cost(fakeLp(USD ? 10 + rnd() * 250 : 800 + rnd() * 50000), d3[1]); ROWS.push({ k: "same", code: code(++i + 900), desc: d3[0], brand: d3[1], before: c3, now: c3 }); }
    ROWS.forEach(function (r) { r.pct = r.before && r.now && r.before.value && r.now.value ? (r.now.value / r.before.value - 1) * 100 : (r.before && r.now && USD ? (r.now.usd / r.before.usd - 1) * 100 : null); });
    var SK = [[214, "SUBTOTAL RUBRO BULONES", "No tiene código: es un título de rubro"], [902, "Tornillo madera 4 × 40 · FX-T440 · (vacío)", "No tiene precio"], [1130, "FX-T440 · Tornillo madera 4 × 40 · 2.180,00", "El código FX-T440 está repetido: se tomó la fila 902"]];
    for (var k = 0; k < C.skip; k++) SKIPPED.push({ row: SK[k % 3][0], brought: SK[k % 3][1], why: SK[k % 3][2] });
  }
  build();
  var S = { filter: "", q: "", shown: 50, phase: L ? (L.status === "applied" ? "applied" : L.status === "discarded" ? "discarded" : "review") : "none", done: 0, raced: false, failed: 0 };

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Más acciones de la lista"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div data-up-dock></div><div data-bar></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div data-rv></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Ayudas ---------------- */
  function money(c) { if (!c) return "—"; if (USD) return CAT.money2(c.usd, "USD"); return CAT.money2(c.value); }
  function counts() {
    function n(f) { return ROWS.filter(f).length; }
    return { nw: n(function (r) { return r.k === "new"; }), ch: n(function (r) { return r.k === "change"; }), same: n(function (r) { return r.k === "same"; }), gone: n(function (r) { return r.k === "gone"; }), skip: SKIPPED.length, offers: n(function (r) { return r.offer; }), review: n(function (r) { return r.review; }) };
  }
  function avg() { var ch = ROWS.filter(function (r) { return r.k === "change" && r.pct != null && !r.review; }); if (!ch.length) return 0; return ch.reduce(function (s, r) { return s + r.pct; }, 0) / ch.length; }
  function sgn(n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + CAT.pct(Math.abs(Math.round(n * 10) / 10)) + " %"; }
  function supCount() { return C.ch + C.same + C.gone; }
  function mass() { var c = counts(); return c.gone && c.gone / supCount() * 100 > MASS_PCT; }
  function blocked() {
    var last = CAT.lastApplied(L.sid);
    if (last && L.date < last.date) return "No se puede aplicar: es del " + CAT.long(L.date) + " y ya se aplicó la del " + CAT.long(last.date) + ". Se puede descartar.";
    if (USD && !CAT.RATE) return "rate";
    return null;
  }
  function applyLabel() {
    var c = counts(), parts = [];
    if (mass()) return "Aplicar y dar de baja " + FB.thousands(c.gone) + " productos";
    if (c.nw) parts.push(FB.thousands(c.nw) + (c.nw === 1 ? " nuevo" : " nuevos"));
    if (c.ch) parts.push(FB.thousands(c.ch) + (c.ch === 1 ? " costo" : " costos"));
    if (c.gone) parts.push(FB.thousands(c.gone) + (c.gone === 1 ? " baja" : " bajas"));
    return parts.length ? "Aplicar: " + parts.join(", ") : "Aplicar: no cambia nada";
  }
  var FNAME = { new: "Nuevos", change: "Cambian de costo", same: "Quedan igual", gone: "Ya no vienen", skip: "Filas salteadas", offers: "En oferta" };

  /* ---------------- Las partes ---------------- */
  function info() {
    return '<div class="card rv-info"><a class="sup" href="#" data-act="to-supplier">' + FB.esc(SUPx.name) + FB.icon("chevron-right", "icon-s") + "</a>" +
      '<div class="meta">Lista del <b>' + CAT.long(L.date) + "</b> · " + (L.kind === "full" ? "completa" : "solo cambios: no da de baja nada") + "</div>" +
      '<div class="quieter rv-file">' + FB.esc(L.file) + " · subió " + FB.esc(L.by) + ", " + FB.esc(L.at.toLowerCase()) + (L.reader && !L.newReader ? " · lector " + FB.esc(L.reader) : "") + "</div>" +
      '<div class="pills">' + (L.newReader ? '<span class="pill urgent lg">' + FB.icon("triangle-alert", "icon-s") + "Lector nuevo: revisala</span>" : "") +
      (USD ? '<span class="pill pine">En dólares · ' + (CAT.RATE ? CAT.money2(CAT.RATE.value) : "sin cotización") + "</span>" : "") + "</div>" +
      (L.generated && FB.can("loadLists") ? '<button class="btn" data-act="chat">' + FB.icon("bot", "icon-s") + "Decile a la IA qué leyó mal</button>" : "") + "</div>";
  }
  function stat(f, label, n, tone, sub) {
    // 1.5: cada número es una pastilla chica que filtra; el detalle de cada uno, en el «?»
    return '<button class="pl-stat' + (n && tone ? " " + tone : "") + (S.filter === f ? " is-selected" : "") + '" data-filter="' + f + '"' + (n ? "" : " disabled") + ' aria-pressed="' + (S.filter === f) + '"><span class="label">' + label + '</span><b class="value">' + FB.thousands(n) + "</b>" + (sub ? '<span class="sub">' + sub + "</span>" : "") + "</button>";
  }
  function stats() {
    var c = counts(), of = C.offers ? ROWS.filter(function (r) { return r.offer; })[0].offer : null;
    return '<div class="stats pl-stats rv-stats">' +
      stat("change", "Cambian", c.ch, "", "") /* 08 · pantalla 3: el promedio va en el «?» */ +
      stat("new", "Nuevos", c.nw, "success", "") +
      stat("gone", "Ya no vienen", c.gone, "urgent", "") +
      stat("same", "Igual", c.same, "", "") +
      stat("skip", "Salteadas", c.skip, "", "") +
      (C.offers ? stat("offers", "En oferta", c.offers, "", of.pct + " %") : "") +
      '<button class="help-q" data-help="#help-prv" data-help-title="Ver qué cambia" aria-label="Qué es cada número">?</button>' +
      '<template id="help-prv"><p><b>Cambian</b>: los costos que cambian' + (c.ch ? "; en promedio, " + sgn(avg()) + ", sin contar los «Para revisar»" : "") + '.</p><p><b>Para revisar</b>: cambian más del ' + CAT.REVIEW_PCT + ' %; puede ser una columna mal leída.</p><p><b>Nuevos</b>: sin precio hasta que se les elija margen.</p><p><b>Ya no vienen</b>: se dan de baja' + (L.kind === "changes" ? "; esta es de solo cambios: ninguno" : "") + '.</p><p><b>Salteadas</b>: filas que no se leyeron, con su motivo.</p>' + (C.offers ? "<p><b>En oferta</b>: " + of.pct + " % hasta el " + CAT.short(of.until) + ".</p>" : "") + "<p>Tocá un número para filtrar.</p></template></div>";
  }
  function notices() {
    var c = counts(), h = "", b = blocked();
    if (b && b !== "rate") h += '<div class="notice error">' + FB.icon("ban", "icon") + '<span class="grow">' + b + "</span></div>";
    if (mass()) h += '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow"><b>Da de baja ' + FB.thousands(c.gone) + " de " + FB.thousands(supCount()) + " productos</b> (" + Math.round(c.gone / supCount() * 100) + " %). ¿No será de solo cambios, o le falta una hoja?</span></div>";
    if (S.raced) h += '<div class="notice">' + FB.icon("info", "icon") + '<span class="grow">Marcos Paz ya la está aplicando: se ve su avance.</span></div>';
    if (S.failed) h += '<div class="notice error">' + FB.icon("circle-x", "icon") + '<span class="grow">No se pudo aplicar: se cortó en el producto ' + FB.thousands(S.failed) + ". No quedó nada a medias: sigue en espera.</span></div>";
    return h;
  }
  function filtered() {
    var words = CAT.norm(S.q.trim()).split(/\s+/).filter(Boolean);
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
  var rowsNow = [];
  function rowHtml(r, i) {
    var chg = r.k === "new" ? '<span class="pill success sm">Nuevo</span>' : r.k === "gone" ? '<span class="pill urgent sm">' + (r.other ? "Lo trae " + r.other : "Se da de baja") + "</span>" : r.k === "same" ? '<span class="t-detail">igual</span>' : '<span class="chg ' + (r.pct > 0 ? "up" : "down") + '">' + sgn(r.pct) + "</span>";
    var end = r.now ? '<button class="cost-btn" data-cost="' + i + '" aria-label="Así se calcula el costo de ' + FB.esc(r.desc) + '"><b class="num">' + money(r.now) + "</b>" + (USD && r.now.value != null ? '<span class="usd">' + CAT.money2(r.now.value) + "</span>" : "") + "</button>" : '<b class="num">—</b>';
    return '<div class="item rv-row' + (r.review ? " is-review" : "") + '"><div class="main"><span class="code">' + FB.esc(r.code) + '</span><div class="t-row clamp-2">' + FB.esc(r.desc) + ' <span class="brd">· ' + FB.esc(r.brand) + "</span></div>" +
      (r.offer ? '<div class="pills"><span class="pill action sm">Oferta ' + r.offer.pct + " % hasta " + CAT.short(r.offer.until) + "</span></div>" : "") + "</div>" +
      '<div class="end">' + end + (r.before && r.k === "change" ? '<span class="was num">' + money(r.before) + "</span>" : r.k === "gone" ? '<span class="was num">' + money(r.before) + "</span>" : "") + chg + "</div></div>";
  }
  function detail() {
    var el = $("[data-detail]"); if (!el) return;
    if (S.filter === "skip") {
      el.innerHTML = '<div class="list">' + SKIPPED.map(function (s) { return '<div class="item rv-row"><div class="main"><span class="code">Fila ' + FB.thousands(s.row) + '</span><div class="t-row">' + FB.esc(s.brought) + '</div><div class="t-detail">' + FB.esc(s.why) + "</div></div></div>"; }).join("") + "</div>";
      return;
    }
    rowsNow = filtered();
    if (!rowsNow.length) { el.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("search-x", "icon-xl") + '</div><div class="t-section">No hay productos con «' + FB.esc(S.q) + '» <button class="help-q" data-help="Se busca por código o por palabras de la descripción." aria-label="Cómo se busca">?</button></div></div>'; FB.decorate(el); return; }
    var h = "", last = null, open = false;
    rowsNow.slice(0, S.shown).forEach(function (r, i) {
      var g = r.review ? "review" : r.k;
      if (g !== last && !S.filter) {
        if (open) h += "</div>";
        h += '<div class="rv-group' + (g === "review" ? " review" : "") + '">' + { review: "Para revisar · más del " + CAT.REVIEW_PCT + " %", change: "Cambian de costo", new: "Nuevos · sin margen", gone: "Ya no vienen", same: "Quedan igual" }[g] + '</div><div class="list">';
        open = true; last = g;
      } else if (!open) { h += '<div class="list">'; open = true; }
      h += rowHtml(r, i);
    });
    if (open) h += "</div>";
    if (rowsNow.length > S.shown) h += '<div class="rv-more">Se ven ' + FB.thousands(S.shown) + " de " + FB.thousands(rowsNow.length) + '<button class="btn" data-act="more">Traer 50 más</button></div>';
    el.innerHTML = h; FB.decorate(el);
  }
  function explainRow(i) {
    var r = rowsNow[i]; if (!r || !r.now) return;
    FB.explain(null, { title: "Así se calcula", lines: r.now.lines, total: ["Costo", r.now.value == null ? "falta la cotización" : CAT.money2(r.now.value)],
      note: FB.esc(r.desc) + ". " + (r.before ? "Antes: " + (r.before.value == null ? CAT.money2(r.before.usd, "USD") : CAT.money2(r.before.value)) + "." : "Nuevo: entra sin margen.") });
  }

  /* ---------------- La barra de abajo ---------------- */
  function renderBar() {
    var el = $("[data-bar]"); if (!el) return;
    var can = FB.can("loadLists"), b = L && S.phase === "review" ? blocked() : null;
    if (!L || S.phase === "none") { el.innerHTML = ""; return; }
    if (S.phase === "applying") {
      el.innerHTML = '<div class="rv-apply"><div class="row"><span class="spinner" style="color:var(--pine)"></span><span class="grow">' + (S.raced ? "Marcos Paz la aplica: " : "Aplicando: ") + '<span data-cnt>0 productos</span></span>' + (S.raced ? "" : '<button class="btn sm" data-act="cancel">Cancelar</button>') + '</div><div class="meter"><b data-m style="transform:scaleX(0)"></b></div><span class="t-detail" style="font-size:13px">Todo o nada: si se corta, no queda nada a medias.</span></div>';
    } else if (S.phase === "applied" || S.phase === "discarded") {
      el.innerHTML = '<div class="bar-stack">' + (S.phase === "applied" && counts().nw ? '<button class="btn btn-dark lg" data-act="to-products">Ponerles precio a los nuevos</button>' : "") + '<button class="btn lg" data-act="to-lists">Volver a Listas</button></div>';
    } else if (!can) {
      el.innerHTML = '<div class="notice inline">' + FB.icon("lock", "icon-s") + '<span class="grow">Aplicarla pide «Cargar listas».</span></div>';
    } else if (b === "rate") {
      el.innerHTML = '<div class="rv-blocked">' + FB.icon("dollar-sign", "icon") + '<span class="grow">Falta cargar la cotización del dólar</span>' + (FB.can("settings") ? '<button class="btn sm" data-go="administration">Cargarla</button>' : "") + "</div>";
    } else if (b) {
      el.innerHTML = '<button class="btn lg block" data-act="discard">' + FB.icon("trash-2", "icon-s") + "Descartar la lista</button>";
    } else {
      el.innerHTML = (S.failed ? '<button class="btn btn-primary lg block" data-act="apply">' + FB.icon("refresh-cw", "icon-s") + "Reintentar</button>" : '<button class="btn btn-primary lg block btn-wrap-ok" data-act="apply">' + FB.icon("check", "icon-s") + FB.esc(applyLabel()) + "</button>");
    }
    FB.decorate(el);
  }

  /* ---------------- Aplicar (R6.5, R6.6), descartar ---------------- */
  var timer = null;
  function apply() {
    if (blocked()) return;
    if (mass() && !S.massOk) {
      var c = counts();
      var d = FB.sheet({ title: "¿Dar de baja " + FB.thousands(c.gone) + " productos?", subtitle: FB.esc(SUPx.name), icon: "triangle-alert", tone: "urgent", body: '<p class="t-body" style="margin:0">Es más del ' + MASS_PCT + " % de lo que trae este proveedor. Si la aplicás, dejan de aparecer al buscar.</p>",
        foot: '<button class="btn btn-plain" data-close>Volver</button><button class="btn btn-danger" data-a="ok">Aplicar y dar de baja</button>' });
      $('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); S.massOk = true; apply(); });
      return;
    }
    S.failed = 0;
    if (applyMode === "race") { S.raced = true; applyMode = "ok"; }
    var c2 = counts(), total = Math.max(1, c2.nw + c2.ch + c2.gone + c2.same);
    S.phase = "applying"; S.done = 0; render();
    timer = setInterval(function () {
      S.done = Math.min(total, S.done + Math.ceil(total / 14));
      if (applyMode === "fail" && S.done > total * 0.6) { clearInterval(timer); S.failed = S.done; S.phase = "review"; applyMode = "ok"; render(); return; }
      if (S.done >= total) { clearInterval(timer); S.phase = "applied"; L.status = "applied"; render(); return; }
      var m = $("[data-m]"); if (m) m.style.transform = "scaleX(" + S.done / total + ")";
      var t = $("[data-cnt]"); if (t) t.textContent = FB.thousands(S.done) + " de " + FB.thousands(total) + " productos";
    }, 300);
  }
  function cancelApply() { clearInterval(timer); S.phase = "review"; S.raced = false; render(); FB.toast("Cancelaste: se deshizo todo y sigue en espera", { icon: "info" }); }
  function discard() {
    var d = FB.sheet({ title: "¿Descartar la lista del " + CAT.long(L.date) + "?", icon: "trash-2", tone: "error",
      body: '<p class="t-body" style="margin:0">No cambia ningún producto ni costo y no se vuelve a ofrecer.' + (L.kept !== false ? " Su archivo queda guardado." : "") + "</p>",
      foot: '<button class="btn btn-plain" data-close>Volver</button><button class="btn btn-danger" data-a="ok">Descartar la lista</button>' });
    $('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); L.status = "discarded"; S.phase = "discarded"; render(); });
  }
  function screenMenu() {
    if (!L || S.phase === "none") return;
    var can = FB.can("loadLists"), review = S.phase === "review";
    FB.menu({ title: "La lista del " + CAT.long(L.date), subtitle: FB.esc(SUPx.name), items: [
      L.kept !== false ? { icon: "download", label: "Bajar el archivo original", sub: FB.esc(L.file), onClick: function () { FB.toast("Bajaste «" + FB.esc(L.file) + "»", { icon: "download" }); } } : { icon: "download", label: "Ya no se guarda el archivo", disabled: true },
      L.generated && can ? { icon: "bot", label: "Decile a la IA qué leyó mal", onClick: chat } : null,
      review && can ? "sep" : null,
      review && can ? { icon: "trash-2", label: "Descartar", danger: true, onClick: discard } : null
    ] });
  }
  function chat() { FB.openReaderChat({ file: L.file, sid: L.sid, mode: "review", onAnswered: function () { FB.toast("La IA corrigió el lector y se volvió a leer", { ok: true }); seed = 11; ROWS = []; SKIPPED = []; build(); render(); } }); }

  /* ---------------- La pantalla ---------------- */
  function render() {
    var root = $("[data-rv]");
    renderBar();
    if (S.phase === "none" || !L) {
      root.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("file-question", "icon-xl") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">Elegí una lista en espera <button class="help-q" data-help="Desde Listas, en el proveedor que dice «En espera»." aria-label="Dónde está">?</button></div><button class="btn btn-dark" data-go="price-lists">Ir a Listas</button></div>';
      FB.decorate(root); return;
    }
    if (S.phase === "applied" || S.phase === "discarded") {
      var c = counts(), ok = S.phase === "applied";
      root.innerHTML = info() + (ok ? '<div class="rv-done fade-in"><div class="badge">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-section">Se aplicó la lista de ' + FB.esc(SUPx.name) + '</div><div class="stats">' +
        [["Nuevos", c.nw, "success"], ["Costos", c.ch, ""], ["Bajas", c.gone, c.gone ? "urgent" : ""]].map(function (f) { return '<div class="stat ' + f[2] + '"><span class="value">' + FB.thousands(f[1]) + '</span><span class="label">' + f[0] + "</span></div>"; }).join("") + "</div>" +
        '<p class="quiet" style="margin:0">Los precios ya cambiaron. Los nuevos, sin precio hasta elegir margen.</p></div>'
        : '<div class="rv-done fade-in"><div class="badge" style="background:var(--sunken);color:var(--text-2)">' + FB.icon("trash-2", "icon-xl") + '</div><div class="t-section">Descartaste la lista del ' + CAT.long(L.date) + '</div><p class="t-detail" style="margin:0">No cambió nada. Queda en las listas de ' + FB.esc(SUPx.name) + " como descartada.</p></div>");
      FB.decorate(root); return;
    }
    root.innerHTML = info() + stats() + '<div class="rv-notices">' + notices() + "</div>" +
      '<label class="search rv-search" for="rv-q">' + FB.icon("search", "icon") + '<input id="rv-q" placeholder="Buscá por código o palabras" autocomplete="off" value="' + FB.esc(S.q) + '"></label>' +
      (S.filter ? '<div class="pl-chips"><button class="chip is-selected" data-act="clear-filter">' + FNAME[S.filter] + FB.icon("x", "icon-s") + "</button></div>" : "") +
      '<div data-detail></div>';
    FB.decorate(root);
    $("#rv-q").addEventListener("input", function (e) { S.q = e.target.value; S.shown = 50; detail(); });
    detail();
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    render();
    document.addEventListener("click", function (e) {
      if (e.target.closest(".mock-states")) return;
      var cb = e.target.closest("[data-cost]"); if (cb) { explainRow(+cb.dataset.cost); return; }
      var f = e.target.closest("[data-filter]"); if (f && !f.disabled) { S.filter = S.filter === f.dataset.filter ? "" : f.dataset.filter; S.shown = 50; render(); return; }
      var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      switch (b.dataset.act) {
        case "screen-more": screenMenu(); break;
        case "apply": apply(); break;
        case "cancel": cancelApply(); break;
        case "discard": discard(); break;
        case "more": S.shown += 50; detail(); break;
        case "clear-filter": S.filter = ""; render(); break;
        case "to-products": FB.go("products", "fade"); break;
        case "to-lists": FB.go("price-lists", "pop"); break;
        case "to-supplier": e.preventDefault(); if (SUPx.own) FB.go("own-list", "push"); else FB.go("supplier", "push", "s=" + SUPx.id + "&part=lists"); break;
        case "chat": chat(); break;
      }
    });
    FB.addState({ id: "list", label: "La lista", value: L ? (L.id === "new" ? "new-" + L.sid : L.id) : "none", options: [["bul-1205", "Bulonera: completa, con «Para revisar»"], ["pin-1206", "Ribera: solo cambios, lector nuevo, ofertas"], ["new-imp", "Delta: en dólares"], ["new-san", "Sanitarios: la primera, todo nuevo"], ["none", "Ninguna elegida"]],
      onChange: function (v) { var u = new URL(location.href); u.search = ""; if (v.indexOf("new-") === 0) { u.searchParams.set("list", "new"); u.searchParams.set("s", v.slice(4)); } else u.searchParams.set("list", v === "none" ? "x" : v); location.href = u.toString(); } });
    FB.addState({ id: "case", label: "Un caso", value: kase || "none", options: [["none", "Ninguno"], ["mass", "Da de baja más del 20 %"], ["older", "Es más vieja que la aplicada"]], onChange: function (v) { var u = new URL(location.href); if (v === "none") u.searchParams.delete("case"); else u.searchParams.set("case", v); location.href = u.toString(); } });
    FB.addState({ id: "apply", label: "Al aplicar", value: applyMode, options: [["ok", "Se aplica"], ["fail", "Falla en el medio"], ["race", "Otra persona ya la aplica"]], onChange: function (v) { applyMode = v; } });
    FB.addState({ id: "rate", label: "La cotización del dólar", value: Q.get("rate") || "ok", options: [["ok", "Cargada"], ["none", "Sin cargar"]], onChange: function (v) { var u = new URL(location.href); if (v === "ok") u.searchParams.delete("rate"); else u.searchParams.set("rate", v); location.href = u.toString(); } });
  });
})();
