/* Versión 2 · Ver qué cambia y aplicar, en la computadora (08 · pantalla 3, R6; con R10.9, R13.9 y R15).
   Arriba, de quién es la lista y cómo se leyó; los cinco números del resumen, que filtran el detalle; a la izquierda
   el detalle producto por producto («Para revisar» primero) y a la derecha la cuenta del costo elegido.
   El botón de aplicar dice lo que va a pasar; mientras aplica se ve el avance y se puede cancelar (R4.11).
   Teclado: Alt + A aplica, Alt + C cancela mientras aplica, Alt + B el buscador; ↑ ↓ recorren el detalle y Enter
   muestra la cuenta. En el «…», «Descartar» y «Bajar el archivo original».
   Parámetro: ?list=bul-1205 (la de siempre), bul-1020 (más vieja que la aplicada), pin-1206 (lector nuevo, con
   ofertas), imp-1207 (en dólares). */
(function () {
  "use strict";
  var PL = window.PL, C = PL.C, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var listId = new URLSearchParams(location.search).get("list") || ({ older: "bul-1020", newreader: "pin-1206", usd: "imp-1207", norate: "imp-1207" }[S["case"]]) || "bul-1205";
  var R = PL.review(listId), L = R.L, sup = R.sup, F, filt = "", q = "", sel = null, shownN = 40, state = { applied: S["case"] === "applied", applying: false, failed: S["case"] === "fail" };
  var NAMES = { "new": "Nuevos", changed: "Cambian de costo", same: "Quedan igual", gone: "Ya no vienen", skipped: "Filas salteadas" };

  FB2.screen({
    id: "price-list-review", part: "catalog", tab: "price-lists", title: "Ver qué cambia", icon: "eye", perm: "Ver costos", permWhat: "ver qué cambia una lista",
    crumb: "Catálogo › Listas › Ver qué cambia",
    sub: '<button class="link" data-go="price-lists">Listas</button> › Lista de ' + esc(sup.name) + " del " + C.short(L.date) + ". Nada cambia hasta que la aplicás.",
    cases: [["older", "Más vieja que la aplicada"], ["newreader", "Lector nuevo, con ofertas"], ["usd", "En dólares"], ["norate", "En dólares, sin cotización"], ["many-gone", "Da de baja más del 50 %"], ["applying", "Aplicando"], ["applied", "Aplicada"], ["fail", "No se pudo aplicar"]],
    dots: function () {
      return [{ label: "Descartar la lista", icon: "delete", key: "D", net: true, disabled: !FB2.can("Cargar listas") || state.applied, why: !FB2.can("Cargar listas") ? "Con «Cargar listas»" : "Ya se aplicó", act: discard },
        { label: L.kept ? "Bajar el archivo original" : "Ya no se guarda el archivo", icon: "arrow-download", key: "O", net: true, disabled: !L.kept, why: "Los archivos se guardan un tiempo (lo fija Administración)", act: function () { FB2.toast("Se bajó «" + esc(L.file) + "».", { icon: "arrow-download" }); } }]
        .concat(L.generated ? [{ sep: true }, { label: "Decile a la IA qué leyó mal", icon: "sparkle", key: "I", net: true, disabled: !FB2.can("Chatear con la IA"), why: "Con «Chatear con la IA»", act: fix }] : []);
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  /* ---------- El botón de aplicar dice lo que va a pasar (R6.6) ---------- */
  function applyLabel() {
    var c = R.counts;
    if (R.manyGone) return "Aplicar y dar de baja " + PL.thousands(c.gone) + " productos";
    var a = []; if (c["new"]) a.push(c["new"] + (c["new"] === 1 ? " nuevo" : " nuevos")); if (c.changed) a.push(c.changed + " costos"); if (c.gone) a.push(c.gone + (c.gone === 1 ? " baja" : " bajas"));
    return "Aplicar: " + (a.join(", ") || "nada cambia");
  }
  function blocked() {
    if (L.older) return "older";
    if (R.cur === "USD" && PL.noRate()) return "norate";
    return "";
  }
  function build() {
    FB2.wireGo(document.querySelector(".page-head"));
    var b = blocked();
    if (FB2.can("Cargar listas") && !state.applied) {
      var ab = FB2.h(b === "norate" ? '<button class="btn primary" data-key="T" data-go="administration">' + icon("money") + "Cargar la cotización del dólar</button>" : '<button class="btn primary" data-key="A" data-net' + (b ? ' disabled title="No se puede aplicar: mirá el aviso de arriba"' : "") + ">" + icon("checkmark") + esc(applyLabel()) + "</button>");
      F.actions.insertBefore(ab, F.actions.firstChild);
      if (b === "norate") { ab.onclick = function () { FB2.go("administration"); }; if (!FB2.can("Cambiar los ajustes")) { ab.disabled = true; ab.title = "La carga quien tiene «Cambiar los ajustes», en Administración"; } }
      else ab.onclick = apply;
    }
    F.page.classList.add("noscroll");
    F.page.innerHTML = '<div class="rv"><div class="rv-head"></div><div class="rv-msgs"></div><div class="rv-tiles"></div>' +
      '<div class="rv-b"><section class="card rv-t"><div class="rv-bar"><div class="input" data-key="B">' + icon("search") + '<input id="rv-q" placeholder="Buscá por código o palabras" autocomplete="off"></div><span class="rv-fl"></span></div><div class="rv-list scroll-thin"></div></section>' +
      '<aside class="card rv-side"></aside></div></div>';
    FB2.iconize(F.page);
    var qi = F.page.querySelector("#rv-q"); qi.oninput = function () { q = qi.value; shownN = 40; drawList(); };
    drawHead(); drawMsgs(); drawTiles(); drawList(); drawSide();
    if (S["case"] === "applying") setTimeout(apply, 200);
  }
  function drawHead() {
    var h = F.page.querySelector(".rv-head");
    h.innerHTML = PL.badge(sup.name, sup.own).replace("pl-badge", "pl-badge lg") + '<div class="rv-who"><b>' + esc(sup.name) + "</b>" + (R.cur === "USD" ? ' <span class="tag info">US$ · en dólares</span>' : "") +
      '<span class="rv-file">' + icon(/\.pdf$/i.test(L.file) ? "document-pdf" : "document-table", "ic-16") + esc(L.file) + "</span></div>" +
      '<dl class="rv-kv"><div><dt>Fecha de la lista</dt><dd>' + C.long(L.date) + "</dd></div><div><dt>Es</dt><dd>" + (L.kind === "full" ? "Lista completa" : "Solo cambios") + '<span class="hint">' + (L.kind === "full" ? "lo que no trae, se da de baja" : "no da de baja nada") + "</span></dd></div>" +
      "<div><dt>La subió</dt><dd>" + esc(L.by) + '<span class="hint">' + esc(L.at) + "</span></dd></div><div><dt>La leyó</dt><dd>" + esc(L.reader) + '<span class="hint">' + PL.thousands(L.rows) + " filas</span></dd></div></dl>";
    FB2.iconize(h);
  }
  function drawMsgs() {
    var m = F.page.querySelector(".rv-msgs"), html = "";
    if (state.applied) html += '<div class="msgbar ok">' + icon("checkmark-circle") + '<span class="grow"><b>Se aplicó.</b> Se crearon ' + R.counts["new"] + " productos, cambiaron " + R.counts.changed + " costos y " + R.counts.gone + " quedaron dados de baja. Los precios de venta ya cambiaron.</span>" + '<button class="btn" data-go="products">Ver los productos</button><button class="btn" data-go="price-lists">Volver a Listas</button></div>';
    if (state.failed) html += '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>No se pudo aplicar:</b> se cortó la conexión con el servidor a mitad de camino. No cambió nada: la lista sigue en espera.</span><button class="btn" data-a="retry" data-key="R">' + icon("arrow-clockwise") + "Reintentar</button></div>";
    if (L.older) html += '<div class="msgbar bad">' + icon("calendar") + '<span class="grow"><b>No se puede aplicar:</b> es del ' + C.short(L.date) + " y la última aplicada de " + esc(sup.name) + " es del " + C.short(sup.last.date) + ". Aplicarla volvería a costos viejos. Si es un error, descartala.</span></div>";
    if (R.cur === "USD" && PL.noRate()) html += '<div class="msgbar warn">' + icon("money") + '<span class="grow"><b>Falta cargar la cotización del dólar.</b> Sin ella no se pueden pasar sus costos a pesos, así que no se aplica.</span></div>';
    if (R.manyGone) html += '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>Da de baja ' + PL.thousands(R.counts.gone) + " de " + PL.thousands(R.total) + " productos (" + Math.round(R.counts.gone / R.total * 100) + " %).</b> Es más que el 50 % del ajuste: puede ser una lista incompleta o de solo cambios subida como completa.</span></div>";
    if (L.newReader) html += '<div class="msgbar warn rv-nr">' + icon("sparkle") + '<span class="grow"><b>Lector nuevo: revisala.</b> Esta lista la leyó un lector que escribió la IA y es la primera que lee. Mirá algunas filas antes de aplicar.</span>' + (FB2.can("Chatear con la IA") ? '<button class="btn" data-a="fix" data-key="I">' + icon("chat") + "Decile a la IA qué leyó mal</button>" : "") + "</div>";
    else if (L.generated && FB2.can("Chatear con la IA")) html += '<div class="msgbar">' + icon("sparkle") + '<span class="grow">La leyó un lector que escribió la IA.</span><button class="btn" data-a="fix">Decile a la IA qué leyó mal</button></div>';
    if (L.offers) html += '<div class="msgbar">' + icon("tag") + '<span class="grow"><b>' + L.offers.n + " productos vienen en oferta</b>, con " + L.offers.pct + " % hasta el " + L.offers.until + ". Al aplicar, el costo de oferta pasa a ser el que vale hasta esa fecha.</span></div>";
    m.innerHTML = html; FB2.iconize(m); FB2.wireGo(m);
    var r = m.querySelector("[data-a=retry]"); if (r) r.onclick = function () { state.failed = false; drawMsgs(); apply(); };
    FB2.$$("[data-a=fix]", m).forEach(function (b) { b.onclick = fix; });
  }
  function drawTiles() {
    var t = F.page.querySelector(".rv-tiles"), c = R.counts;
    t.innerHTML = '<div class="kpis">' + tile("new", "add-circle", c["new"], "Se crean", "ok") + tile("changed", "arrow-trending", c.changed, (R.avg >= 0 ? "En promedio + " : "En promedio ") + PL.pctTxt(R.avg).replace("+ ", "") + (c.review ? " · " + c.review + " para revisar" : ""), c.review ? "warn" : "info") +
      tile("same", "checkmark", c.same, "No cambian", "") + tile("gone", "subtract-circle", c.gone, L.kind === "changes" ? "Solo cambios: no da de baja" : "Pierden este costo", c.gone ? "bad" : "") + tile("skipped", "warning", c.skipped, "No se pudieron leer", c.skipped ? "warn" : "") + "</div>";
    FB2.iconize(t);
    FB2.$$("[data-f]", t).forEach(function (b) { b.onclick = function () { filt = filt === b.dataset.f ? "" : b.dataset.f; shownN = 40; drawTiles(); drawList(); }; });
  }
  function tile(f, ic, n, s, tone) { return '<button class="kpi ' + tone + '" data-f="' + f + '" aria-pressed="' + (filt === f) + '"' + (n ? "" : " disabled") + '><span class="kpi-l">' + icon(ic) + NAMES[f] + '</span><span class="kpi-v">' + PL.thousands(n) + '</span><span class="kpi-s">' + s + "</span></button>"; }

  /* ---------- El detalle ---------- */
  function rows() {
    var all = [];
    if (!filt || filt === "changed") { R.review.forEach(function (r) { all.push(Object.assign({ rev: true }, r)); }); R.changed.forEach(function (r) { all.push(r); }); }
    if (!filt || filt === "new") R.news.forEach(function (r) { all.push(r); });
    if (!filt || filt === "gone") R.gone.forEach(function (r) { all.push(r); });
    if (filt === "same") R.same.forEach(function (r) { all.push(r); });
    var nq = C.norm(q); return all.filter(function (r) { return !nq || C.norm(r.code + " " + r.desc + " " + r.brand).indexOf(nq) >= 0; });
  }
  function money(c) { if (!c) return "—"; if (R.cur === "USD") return '<span class="rv-usd">' + PL.cents(c.value, "USD") + "</span>" + (c.peso ? '<span class="hint">' + PL.cents(c.peso) + "</span>" : '<span class="hint">sin cotización</span>'); return "<span>" + PL.cents(c.value) + "</span>"; }
  function deltaHtml(r) {
    if (r.kind === "new") return '<span class="tag ok">Nuevo</span>';
    if (r.kind === "gone") return '<span class="tag bad">Ya no viene</span>';
    if (r.kind === "same") return '<span class="hint">Igual</span>';
    return '<span class="rv-d ' + (r.delta > 0 ? "up" : "down") + '">' + icon(r.delta > 0 ? "arrow-up" : "arrow-down", "ic-16") + PL.pctTxt(Math.abs(r.delta)) + "</span>" + (r.offer ? '<span class="tag info">' + icon("tag") + "Oferta</span>" : "");
  }
  function drawList() {
    var box = F.page.querySelector(".rv-list"), fl = F.page.querySelector(".rv-fl");
    fl.innerHTML = filt ? '<button class="fchip" aria-pressed="true" data-x>' + icon("filter") + NAMES[filt] + icon("dismiss", "ic-16") + "</button>" : '<span class="hint">Los que cambian primero</span>';
    FB2.iconize(fl); var x = fl.querySelector("[data-x]"); if (x) x.onclick = function () { filt = ""; drawTiles(); drawList(); };
    if (filt === "skipped") {
      box.innerHTML = '<div class="grid-h rv-sg"><span>Fila</span><span>Lo que traía</span><span>Por qué se salteó</span></div>' + R.skipped.map(function (s) { return '<div class="row rv-sg" data-row><span class="num">' + s.row + "</span><span>" + esc(s.text) + '</span><span class="rv-why">' + icon("warning", "ic-16") + esc(s.why) + "</span></div>"; }).join("");
      FB2.iconize(box); return;
    }
    var all = rows(), list = all.slice(0, shownN), html = '<div class="grid-h rv-g"><span>Código</span><span>Descripción</span><span>Marca</span><span class="r">Costo anterior</span><span class="r">Costo nuevo</span><span>Cambia</span></div>', group = null;
    if (!list.length) html += '<div class="empty"><div class="art">' + icon("search") + "</div><h3>Nada con «" + esc(q) + "»</h3></div>";
    list.forEach(function (r, i) {
      var g = r.rev ? "rev" : r.kind;
      if (g !== group) { group = g; html += '<div class="rv-grp ' + g + '">' + ({ rev: icon("warning", "ic-16") + "<b>Para revisar</b> · cambian más del " + C.REVIEW_PCT + " %: puede ser un error de la lista", changed: "Cambian de costo", "new": "Nuevos", gone: "Ya no vienen", same: "Quedan igual" }[g]) + "</div>"; }
      html += '<div class="row rv-g rv-r' + (sel === r ? " sel" : "") + (r.rev ? " rev" : "") + '" data-row data-i="' + i + '"><span class="num rv-c">' + esc(r.code) + '</span><span class="rv-dsc">' + esc(r.desc) + (r.note ? '<span class="hint">' + esc(r.note) + "</span>" : "") + '</span><span class="hint">' + esc(r.brand) + '</span><span class="r num rv-m">' + money(r.before) + '</span><span class="r num rv-m rv-new">' + money(r.after) + "</span><span>" + deltaHtml(r) + "</span></div>";
    });
    if (all.length > shownN) html += '<div class="rv-more"><button class="btn" data-a="more">Ver ' + Math.min(40, all.length - shownN) + " más</button><span class=\"hint\">Se ven " + shownN + " de " + PL.thousands(all.length) + "</span></div>";
    else if (!filt && R.counts.same) html += '<div class="rv-more"><span class="hint">Y ' + PL.thousands(R.counts.same) + ' que quedan igual.</span><button class="link" data-a="same">Verlos</button></div>';
    box.innerHTML = html; FB2.iconize(box);
    FB2.$$(".rv-r", box).forEach(function (el) { el.onclick = function () { sel = list[+el.dataset.i]; FB2.$$(".rv-r.sel", box).forEach(function (o) { o.classList.remove("sel"); }); el.classList.add("sel"); drawSide(); }; });
    var mb = box.querySelector("[data-a=more]"); if (mb) mb.onclick = function () { shownN += 40; drawList(); };
    var sb = box.querySelector("[data-a=same]"); if (sb) sb.onclick = function () { filt = "same"; drawTiles(); drawList(); };
    if (!sel) { sel = list[0] || null; var f0 = box.querySelector(".rv-r"); if (f0) f0.classList.add("sel"); drawSide(); }
  }
  function drawSide() {
    var s = F.page.querySelector(".rv-side"); if (!s) return;
    if (!sel) { s.innerHTML = '<div class="empty">' + icon("calculator") + "<p>Elegí un producto para ver la cuenta de su costo.</p></div>"; FB2.iconize(s); return; }
    function calc(c, t) { if (!c) return ""; return '<div class="rv-calc"><h4>' + t + "</h4>" + c.lines.map(function (l, i) { return '<div class="rv-cl' + (i === c.lines.length - 1 ? " tot" : "") + '"><span>' + esc(l[0]) + '</span><span class="num">' + esc(l[1]) + "</span></div>"; }).join("") + "</div>"; }
    s.innerHTML = '<div class="rv-sh"><span class="hint">' + esc(sel.code) + " · " + esc(sel.brand) + "</span><h3>" + esc(sel.desc) + "</h3>" + deltaHtml(sel) + "</div>" +
      (sel.rev ? '<div class="msgbar warn">' + icon("warning") + '<span class="grow">Cambia ' + PL.pctTxt(Math.abs(sel.delta)) + ": más que el " + C.REVIEW_PCT + " % del ajuste. Si es un error de la lista, avisale al proveedor antes de aplicarla.</span></div>" : "") +
      calc(sel.after, sel.kind === "gone" ? "" : "La cuenta del costo nuevo") + calc(sel.before, sel.kind === "new" ? "" : "La cuenta del costo anterior") +
      (sel.kind === "gone" ? '<p class="rv-note">' + icon("info", "ic-16") + esc(sel.note || "") + "</p>" : "") +
      (sel.kind === "changed" ? '<p class="rv-note">' + icon("info", "ic-16") + "El precio de venta se recalcula con el margen al aplicar.</p>" : "") +
      '<div class="rv-help"><span class="kbd">↑</span><span class="kbd">↓</span> recorren · <span class="kbd">Enter</span> muestra la cuenta</div>';
    FB2.iconize(s);
  }

  /* ---------- Aplicar, cancelar, descartar ---------- */
  function apply() {
    if (state.applying || blocked() || !FB2.can("Cargar listas")) return;
    if (FB2.offline()) { FB2.toast("Aplicar una lista necesita conexión.", { kind: "warn", icon: "wifi-off" }); return; }
    state.applying = true;
    var ab = F.actions.querySelector("[data-key=A]"); if (ab) ab.disabled = true;
    var m = F.page.querySelector(".rv-msgs"), total = R.counts["new"] + R.counts.changed + R.counts.gone, done = 0;
    var card = FB2.h('<div class="card rv-run"><span class="spin" style="color:var(--brand-80)"></span><div class="grow"><b>Aplicando la lista de ' + esc(sup.name) + '…</b><div class="progress"><i></i></div><span class="hint rv-rs">0 de ' + total + ' cambios · podés seguir trabajando en otra pantalla</span></div><button class="btn" data-key="C">' + icon("dismiss") + "Cancelar</button></div>");
    FB2.iconize(card); m.insertBefore(card, m.firstChild);
    var iv = setInterval(function () {
      done = Math.min(total, done + Math.ceil(total / 12)); card.querySelector(".progress").style.setProperty("--p", done / total);
      card.querySelector(".rv-rs").textContent = done + " de " + total + " cambios · podés seguir trabajando en otra pantalla";
      if (S["case"] === "applying" && done > total / 2) { clearInterval(iv); return; }
      if (done >= total) { clearInterval(iv); state.applying = false; card.remove(); if (S["case"] === "fail") { state.failed = true; drawMsgs(); if (ab) ab.disabled = false; return; } state.applied = true; if (ab) ab.remove(); drawMsgs(); FB2.toast("Se aplicó la lista de " + esc(sup.name) + ".", { kind: "ok" }); }
    }, 280);
    card.querySelector("button").onclick = function () { clearInterval(iv); state.applying = false; card.remove(); if (ab) ab.disabled = false; FB2.toast("Se canceló: se deshizo todo lo que se había aplicado y la lista sigue en espera.", { kind: "info" }); };
  }
  function discard() {
    FB2.confirm({ title: "¿Descartar la lista?", icon: "delete", text: "La lista de " + esc(sup.name) + " del " + C.short(L.date) + " no se aplica y queda en el historial como descartada. Nada cambia en el catálogo.", ok: "Descartar", danger: true }).then(function (ok) {
      if (ok) { FB2.toast("Se descartó la lista. Se puede volver a subir el archivo.", { kind: "info" }); setTimeout(function () { FB2.go("price-lists"); }, 900); }
    });
  }
  function fix() { FB2.openReaderChat({ listId: L.id, sid: L.sid, mode: "fix", file: L.file }); }
  function onKey(e) {
    if (e.key === "Enter" && FB2.marked() && FB2.marked().classList.contains("rv-r")) { FB2.marked().click(); return true; }
    return false;
  }
})();
