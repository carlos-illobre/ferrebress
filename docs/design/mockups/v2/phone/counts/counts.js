/* Versión 2 · Depósito → Conteos: «Para contar», en el celular (16 · pantalla 1). Los abiertos arriba, los sectores con
   vencidos de más a menos y los vencidos sin sector. Un toque empieza o retoma. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"] || "";
  var stats = DEP.SECTOR_STATS, empty = C === "none" || C === "uptodate";
  var open = empty ? [] : Object.keys(stats).filter(function (k) { return stats[k].open; });
  var late = empty ? [] : Object.keys(stats).map(function (k) { var s = stats[k]; return { id: k, s: s, n: s.late[0] + s.late[1] + s.late[2] }; }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; });
  FB2.screen({
    id: "counts", part: "deposit", tab: "counts", icon: "number-symbol", title: "Para contar",
    cases: [["uptodate", "Todo al día"], ["none", "Sin sectores"]],
    dots: function () { return [{ label: "Los sectores", icon: "location", act: function () { FB2.go("sectors"); } }, { label: "El historial", icon: "history", act: function () { FB2.go("count-history"); } }]; },
    render: function (F) {
      var html;
      if (C === "none") html = '<div class="empty"><div class="art">' + icon("location") + "</div><h3>Primero, creá un sector</h3><p>Un lugar del local que se cuenta de una vez.</p><button class=\"btn touch primary\" data-go=\"sectors\">Crear un sector</button></div>";
      else {
        html = (open.length ? '<div class="p-section">Abiertos</div><div class="p-list">' + open.map(function (k) { var o = stats[k].open; return '<button class="p-row dp-prow" data-go="count"><span class="grow"><span class="t1">' + esc(D.sector(k).name) + '</span><span class="t2">' + o.done + " de " + o.of + " · " + esc(o.by.split(" ")[0]) + "</span></span>" + (o.days > DEP.OPEN_TOO_LONG ? '<span class="tag bad">' + o.days + " días</span>" : "") + icon("chevron-right", "dp-chev") + "</button>"; }).join("") + "</div>" : "") +
          (late.length ? '<div class="p-section">Con conteo vencido</div><div class="p-list">' + late.map(function (x) { return '<button class="p-row dp-prow" data-go="count"><span class="grow"><span class="t1">' + esc(D.sector(x.id).name) + '</span><span class="t2">A ' + x.s.late[0] + " · B " + x.s.late[1] + " · C " + x.s.late[2] + " · " + (x.s.last ? "contado " + x.s.last : "nunca") + '</span></span><b class="num">' + x.n + "</b>" + icon("chevron-right", "dp-chev") + "</button>"; }).join("") + "</div>"
            : '<div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>Está todo al día</h3><p>Lo próximo vence el 15/12.</p></div>") +
          (C !== "uptodate" ? '<div class="p-list" style="margin-top:12px"><button class="p-row dp-prow" data-go="stock" data-go-params=\'{"sec":"none"}\'>' + icon("location") + '<span class="grow"><span class="t1">' + DEP.NO_SECTOR.late + ' vencidos sin sector</span><span class="t2">Ponerles un sector</span></span>' + icon("chevron-right", "dp-chev") + "</button></div>" : "");
      }
      F.page.innerHTML = html; FB2.iconize(F.page); FB2.wireGo(F.page);
    }
  });
})();
