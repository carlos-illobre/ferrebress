/* Versión 2 · Depósito → Conteos: «Para contar», en la computadora (16 · pantalla 1). Qué conviene contar hoy: los
   conteos abiertos arriba, los sectores con productos de conteo vencido (de más a menos) y, aparte, los vencidos sin
   sector. ↑ ↓ recorren; Enter abre el conteo del elegido. Los sectores y el historial, en el «…» de la pantalla. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"] || "";
  var count = FB2.can("Contar stock"), F;
  var stats = DEP.SECTOR_STATS, open = C === "none" || C === "uptodate" ? [] : Object.keys(stats).filter(function (k) { return stats[k].open; });
  var late = C === "none" || C === "uptodate" ? [] : Object.keys(stats).map(function (k) { var s = stats[k]; return { id: k, s: s, n: s.late[0] + s.late[1] + s.late[2] }; }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; });

  FB2.screen({
    id: "counts", part: "deposit", tab: "counts", icon: "number-symbol", title: "Para contar",
    sub: "Qué conviene contar hoy: primero los productos que más se venden y hace más que no se cuentan.",
    cases: [["uptodate", "Está todo al día"], ["none", "Sin sectores todavía"]],
    dots: function () { return [{ label: "Ver los sectores", icon: "location", key: "S", act: function () { FB2.go("sectors"); } }, { label: "Ver el historial", icon: "history", key: "H", act: function () { FB2.go("count-history"); } }]; },
    onKey: onKey,
    render: function (fr) { F = fr; draw(); }
  });
  function draw() {
    F.page.classList.add("noscroll");
    if (C === "none") { F.page.innerHTML = '<div class="card"><div class="empty"><div class="art">' + icon("location") + "</div><h3>El primer paso es crear un sector</h3><p>Un sector es un lugar del local que se cuenta de una vez: un pasillo, una góndola, el depósito del fondo. Creá uno y ponele productos.</p>" + (count ? '<button class="btn primary" data-go="sectors">' + icon("add") + "Crear el primer sector</button>" : "") + "</div></div>"; FB2.iconize(F.page); FB2.wireGo(F.page); return; }
    var html = "";
    if (open.length) html += '<section class="card"><div class="card-h">' + icon("timer") + '<h3>Conteos abiertos</h3><span class="count quiet">' + open.length + "</span></div>" + open.map(function (k) { var o = stats[k].open, too = o.days > DEP.OPEN_TOO_LONG;
      return '<div class="row dp-row" data-row data-open="' + k + '" style="grid-template-columns:minmax(0,1fr) 220px 130px 120px"><span class="dp-d"><b>' + esc(D.sector(k).name) + '</b><span class="hint">Lo empezó ' + esc(o.by) + " · " + o.started + '</span></span><span class="dc-prog"><span class="progress" style="--p:' + (o.done / o.of).toFixed(2) + '"><i></i></span><span class="hint">' + o.done + " de " + o.of + " contados</span></span>" +
        "<span>" + DEP.avatars(o.people) + (too ? ' <span class="tag bad">' + icon("clock") + o.days + " días</span>" : "") + "</span>" + (count ? '<button class="btn">' + icon("arrow-right") + "Retomar</button>" : "<span></span>") + "</div>"; }).join("") + "</section>";
    if (late.length) html += '<section class="card"><div class="card-h">' + icon("clock") + '<h3>Sectores con conteo vencido</h3><span class="hint" style="margin-left:8px">De más a menos. A: los que más se venden</span></div>' +
      '<div class="grid-h" style="grid-template-columns:minmax(0,1fr) 64px 140px 150px 110px"><span>Sector</span><span class="r">Vencidos</span><span>A · B · C</span><span>Último conteo</span><span></span></div>' +
      late.map(function (x) { return '<div class="row dp-row" data-row data-sec="' + x.id + '" style="grid-template-columns:minmax(0,1fr) 64px 140px 150px 110px"><span class="dp-d"><b>' + esc(D.sector(x.id).name) + '</b><span class="hint">' + x.s.n + " productos" + (x.s.open ? " · abierto" : "") + '</span></span><b class="r num">' + x.n + '</b><span class="dc-abc"><span class="tag bad">A ' + x.s.late[0] + '</span><span class="tag warn">B ' + x.s.late[1] + '</span><span class="tag">C ' + x.s.late[2] + "</span></span>" +
        '<span class="hint">' + (x.s.last ? x.s.last + " · " + esc(x.s.lastBy) : "Nunca se contó") + "</span>" + (count ? '<button class="btn">' + icon(x.s.open ? "arrow-right" : "number-symbol") + (x.s.open ? "Retomar" : "Contar") + "</button>" : "<span></span>") + "</div>"; }).join("") + "</section>";
    else html += '<div class="card"><div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>Está todo al día</h3><p>Lo próximo vence el 15/12: Pasillo 2 · Medición.</p></div></div>";
    if (C !== "uptodate") html += '<div class="msgbar warn">' + icon("location") + '<span class="grow"><b>' + DEP.NO_SECTOR.late + " productos con el conteo vencido no tienen sector.</b> No entran en ningún conteo hasta que se les pone uno.</span><button class=\"btn\" data-go=\"stock\" data-go-params='{\"sec\":\"none\"}'>Ver los «Sin sector»</button></div>";
    F.page.innerHTML = '<div class="dp"><div class="dp-main scroll-thin" style="overflow:auto">' + html + '</div><aside class="dp-side scroll-thin"><div class="coach">' + icon("lightbulb") + "<b>Cómo se elige qué contar</b><p>Cada producto tiene su letra según cuánto se vende: los A se cuentan más seguido que los B y los C. Un sector entra acá cuando tiene productos que ya pasaron su plazo.</p></div>" +
      '<div class="coach">' + icon("phone") + "<b>Se cuenta con el celular</b><p>Varias personas pueden contar el mismo sector a la vez. Al terminar, quien tiene «Ajustar stock» revisa las diferencias y cierra.</p></div>" +
      '<div style="display:grid;gap:8px"><button class="btn" data-go="sectors">' + icon("location") + 'Los sectores</button><button class="btn" data-go="count-history">' + icon("history") + "El historial</button></div></aside></div>";
    FB2.iconize(F.page); FB2.wireGo(F.page);
    FB2.$$("[data-open],[data-sec]", F.page).forEach(function (r) { r.onclick = function () { if (count) FB2.go("count"); else FB2.toast("Contar pide «Contar stock».", { kind: "warn" }); }; });
  }
  function onKey(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { var rs = FB2.$$(".dp-row", F.page), m = FB2.marked(), i = rs.indexOf(m), d = e.key === "ArrowDown" ? 1 : -1; if (!rs.length) return false; FB2.setMark(rs[i < 0 ? 0 : Math.max(0, Math.min(rs.length - 1, i + d))]); return true; }
    if (e.key === "Enter") { var mk = FB2.marked(); if (mk && mk.classList.contains("dp-row")) { mk.click(); return true; } }
    return false;
  }
})();
