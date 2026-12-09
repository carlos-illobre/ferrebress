/* Versión 2 · Ver qué cambia y aplicar, en el celular (08 · pantalla 3). Lo mismo que en la computadora, en una
   columna: de quién es, los avisos, el resumen que filtra, el detalle (tocar un producto muestra la cuenta del costo)
   y abajo el botón que dice lo que va a pasar. Parámetro ?list= como en la computadora. */
(function () {
  "use strict";
  var PL = window.PL, C = PL.C, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var listId = new URLSearchParams(location.search).get("list") || ({ older: "bul-1020", newreader: "pin-1206", usd: "imp-1207", norate: "imp-1207" }[S["case"]]) || "bul-1205";
  var R = PL.review(listId), L = R.L, sup = R.sup, F, filt = "", shownN = 15, applied = S["case"] === "applied", failed = S["case"] === "fail", applying = false;
  var NAMES = { "new": "Nuevos", changed: "Cambian", same: "Igual", gone: "Ya no vienen", skipped: "Salteadas" };

  FB2.screen({
    id: "price-list-review", part: "catalog", tab: "price-lists", title: "Ver qué cambia", icon: "eye", perm: "Ver costos", permWhat: "ver qué cambia una lista", back: function () { FB2.go("price-lists"); }, noTabs: true, dock: true,
    cases: [["older", "Más vieja que la aplicada"], ["newreader", "Lector nuevo, con ofertas"], ["usd", "En dólares"], ["norate", "Sin cotización"], ["many-gone", "Da de baja más del 50 %"], ["applied", "Aplicada"], ["fail", "No se pudo aplicar"]],
    dots: function () {
      return [{ label: "Descartar la lista", icon: "delete", net: true, disabled: !FB2.can("Cargar listas") || applied, why: "Con «Cargar listas»", act: discard },
        { label: L.kept ? "Bajar el archivo original" : "Ya no se guarda el archivo", icon: "arrow-download", disabled: !L.kept, act: function () { FB2.toast("Se bajó el archivo.", { icon: "arrow-download" }); } }]
        .concat(L.generated ? [{ label: "Decile a la IA qué leyó mal", icon: "sparkle", net: true, disabled: !FB2.can("Chatear con la IA"), why: "Con «Chatear con la IA»", act: fix }] : []);
    },
    render: function (f) { F = f; draw(); drawDock(); }
  });
  function label() {
    var c = R.counts; if (R.manyGone) return "Aplicar y dar de baja " + PL.thousands(c.gone);
    var a = []; if (c["new"]) a.push(c["new"] + (c["new"] === 1 ? " nuevo" : " nuevos")); if (c.changed) a.push(c.changed + " costos"); if (c.gone) a.push(c.gone + (c.gone === 1 ? " baja" : " bajas"));
    return "Aplicar: " + a.join(", ");
  }
  function drawDock() {
    var d = F.dock; if (!d) return;
    var norate = R.cur === "USD" && PL.noRate();
    if (!FB2.can("Cargar listas")) d.innerHTML = '<span class="hint" style="text-align:center">La aplica quien tiene «Cargar listas»</span>';
    else if (applied) d.innerHTML = '<button class="btn touch" data-go="price-lists">Volver a Listas</button>';
    else if (norate) d.innerHTML = '<button class="btn touch primary" data-go="administration"' + (FB2.can("Cambiar los ajustes") ? "" : " disabled") + ">" + icon("money") + "Cargar la cotización del dólar</button>";
    else d.innerHTML = '<button class="btn touch primary" data-a="apply" data-net' + (L.older ? " disabled" : "") + ">" + icon("checkmark") + esc(label()) + "</button>";
    FB2.iconize(d); FB2.wireGo(d); var b = d.querySelector("[data-a=apply]"); if (b) b.onclick = apply;
  }
  function money(c) { if (!c) return "—"; return R.cur === "USD" ? PL.cents(c.value, "USD") + (c.peso ? ' <span class="hint">' + PL.cents(c.peso) + "</span>" : "") : PL.cents(c.value); }
  function draw() {
    var c = R.counts, html = '<div class="pr-who">' + PL.badge(sup.name) + '<div class="grow"><b>' + esc(sup.name) + '</b><span class="hint">Del ' + C.short(L.date) + " · " + (L.kind === "full" ? "completa" : "solo cambios") + " · " + PL.thousands(L.rows) + " filas</span>" + '<span class="hint">Subió ' + esc(L.by) + " · " + esc(L.at) + "</span></div></div>";
    if (applied) html += '<div class="msgbar ok">' + icon("checkmark-circle") + '<span class="grow"><b>Se aplicó:</b> ' + c["new"] + " nuevos, " + c.changed + " costos, " + c.gone + " bajas.</span></div>";
    if (failed) html += '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>No se pudo aplicar.</b> Se cortó la conexión; no cambió nada.</span><button class="btn" data-a="retry">Reintentar</button></div>';
    if (L.older) html += '<div class="msgbar bad">' + icon("calendar") + '<span class="grow">No se aplica: es más vieja que la del ' + C.short(sup.last.date) + ".</span></div>";
    if (R.cur === "USD" && PL.noRate()) html += '<div class="msgbar warn">' + icon("money") + '<span class="grow"><b>Falta cargar la cotización del dólar.</b></span></div>';
    if (R.manyGone) html += '<div class="msgbar warn">' + icon("warning") + '<span class="grow">Da de baja <b>' + PL.thousands(c.gone) + " de " + PL.thousands(R.total) + "</b>: ¿es completa de verdad?</span></div>";
    if (L.newReader) html += '<div class="msgbar warn">' + icon("sparkle") + '<span class="grow"><b>Lector nuevo: revisala.</b></span>' + (FB2.can("Chatear con la IA") ? '<button class="btn" data-a="fix">Decile a la IA</button>' : "") + "</div>";
    if (L.offers) html += '<div class="msgbar">' + icon("tag") + '<span class="grow">' + L.offers.n + " en oferta, " + L.offers.pct + " % hasta el " + L.offers.until + ".</span></div>";
    html += '<div class="pr-tiles">' + ["new", "changed", "same", "gone", "skipped"].map(function (k) { return '<button class="pr-tile ' + k + '" data-f="' + k + '" aria-pressed="' + (filt === k) + '"' + (c[k] ? "" : " disabled") + '><span class="k">' + PL.thousands(c[k]) + "</span><span>" + NAMES[k] + "</span></button>"; }).join("") + "</div>";
    if (filt === "skipped") html += '<div class="p-list">' + R.skipped.map(function (s) { return '<div class="p-row"><div class="grow"><div class="t2">Fila ' + s.row + "</div><div>" + esc(s.text) + '</div><div class="pr-why">' + icon("warning", "ic-16") + esc(s.why) + "</div></div></div>"; }).join("") + "</div>";
    else {
      var rows = [];
      if (!filt || filt === "changed") { R.review.forEach(function (r) { rows.push(Object.assign({ rev: true }, r)); }); rows = rows.concat(R.changed); }
      if (!filt || filt === "new") rows = rows.concat(R.news);
      if (!filt || filt === "gone") rows = rows.concat(R.gone);
      if (filt === "same") rows = rows.concat(R.same);
      F._rows = rows;
      if (R.review.length && (!filt || filt === "changed")) html += '<div class="p-section pr-rev">' + icon("warning", "ic-16") + "Para revisar · cambian más del " + C.REVIEW_PCT + " %</div>";
      html += '<div class="p-list">' + rows.slice(0, shownN).map(function (r, i) {
        var d = r.kind === "new" ? '<span class="tag ok">Nuevo</span>' : r.kind === "gone" ? '<span class="tag bad">Ya no viene</span>' : r.kind === "same" ? '<span class="hint">Igual</span>' : '<span class="pr-d ' + (r.delta > 0 ? "up" : "down") + '">' + (r.delta > 0 ? "↑ " : "↓ ") + PL.pctTxt(Math.abs(r.delta)) + "</span>";
        return '<button class="p-row pr-r' + (r.rev ? " rev" : "") + '" data-i="' + i + '"><div class="grow"><div class="t1">' + esc(r.desc) + '</div><div class="t2">' + esc(r.code) + " · " + esc(r.brand) + '</div><div class="pr-m">' + (r.before ? '<span class="was">' + money(r.before) + "</span>" : "") + (r.before && r.after ? " → " : "") + (r.after ? "<b>" + money(r.after) + "</b>" : "") + "</div></div>" + d + "</button>";
      }).join("") + "</div>" + (rows.length > shownN ? '<button class="btn touch" data-a="more">Ver más (' + (rows.length - shownN) + ")</button>" : "");
    }
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$$("[data-f]", F.page).forEach(function (b) { b.onclick = function () { filt = filt === b.dataset.f ? "" : b.dataset.f; shownN = 15; draw(); }; });
    FB2.$$(".pr-r", F.page).forEach(function (b) { b.onclick = function () { calc(F._rows[+b.dataset.i]); }; });
    var m = F.page.querySelector("[data-a=more]"); if (m) m.onclick = function () { shownN += 15; draw(); };
    var fx = F.page.querySelector("[data-a=fix]"); if (fx) fx.onclick = fix;
    var rt = F.page.querySelector("[data-a=retry]"); if (rt) rt.onclick = function () { failed = false; draw(); apply(); };
  }
  function calc(r) {
    function one(c, t) { return c ? '<div class="pr-calc"><h4>' + t + "</h4>" + c.lines.map(function (l, i) { return '<div class="pr-cl' + (i === c.lines.length - 1 ? " tot" : "") + '"><span>' + esc(l[0]) + "</span><span>" + esc(l[1]) + "</span></div>"; }).join("") + "</div>" : ""; }
    FB2.sheet({ title: r.desc, body: '<p class="hint">' + esc(r.code) + " · " + esc(r.brand) + "</p>" + (r.rev ? '<div class="msgbar warn">' + icon("warning") + '<span class="grow">Cambia ' + PL.pctTxt(Math.abs(r.delta)) + ": puede ser un error de la lista.</span></div>" : "") + (r.note ? '<div class="msgbar">' + icon("info") + '<span class="grow">' + esc(r.note) + "</span></div>" : "") + one(r.after, "El costo nuevo") + one(r.before, "El costo anterior") });
  }
  function apply() {
    if (applying) return; if (FB2.offline()) { FB2.toast("Aplicar necesita conexión.", { kind: "warn" }); return; }
    applying = true; var d = F.dock, total = R.counts["new"] + R.counts.changed + R.counts.gone, n = 0;
    d.innerHTML = '<div class="pr-run"><div class="grow"><b>Aplicando… <span class="n">0</span> de ' + total + '</b><div class="progress"><i></i></div></div><button class="btn touch" data-a="cancel">Cancelar</button></div>';
    var iv = setInterval(function () { n = Math.min(total, n + 4); d.querySelector(".n").textContent = n; d.querySelector(".progress").style.setProperty("--p", n / total); if (n >= total) { clearInterval(iv); applying = false; applied = true; draw(); drawDock(); FB2.toast("Se aplicó la lista.", { kind: "ok" }); } }, 260);
    d.querySelector("[data-a=cancel]").onclick = function () { clearInterval(iv); applying = false; drawDock(); FB2.toast("Se canceló: se deshizo todo y la lista sigue en espera.", { kind: "info" }); };
  }
  function discard() { FB2.confirm({ title: "¿Descartar la lista?", text: "No se aplica y queda como descartada.", ok: "Descartar", danger: true }).then(function (ok) { if (ok) { FB2.toast("Se descartó."); setTimeout(function () { FB2.go("price-lists"); }, 800); } }); }
  function fix() { FB2.openReaderChat({ listId: L.id, sid: L.sid, mode: "fix", file: L.file }); }
})();
