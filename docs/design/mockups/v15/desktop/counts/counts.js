/* Depósito → Conteos: «Para contar» (16 · pantalla 1, R7). Arriba los conteos abiertos; después los sectores
   con productos de conteo vencido, de más a menos; aparte, los vencidos sin sector.
   Estados: ?counts=list|uptodate|nosectors. */
(function () {
  "use strict";
  var D = window.DEPOT;
  var scenario = D.q.get("counts") || "list";
  var TOPE = 7;

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<a class="btn sm btn-plain" href="#" data-go="count-history" data-key="T"><i class="icon-s" data-icon="history"></i>Historial</a><a class="btn sm btn-plain" href="#" data-go="sectors" data-key="S"><i class="icon-s" data-icon="layers"></i>Los sectores</a>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="dp-list ct" data-body></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$;
  function render() {
    var b = $("[data-body]"), html = "";
    if (scenario === "nosectors") {
      b.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("layers", "icon-xl") + '</div><div class="t-section">Todavía no hay sectores <button class="help-q" data-help="El primer paso: crear uno y ponerle productos." aria-label="Por qué está vacía">?</button></div><button class="btn btn-primary" data-go="sectors">' + FB.icon("plus", "icon-s") + "Crear el primer sector</button></div>";
      FB.decorate(b); return;
    }
    var open = D.sectors.filter(function (s) { return s.open; });
    if (open.length && scenario !== "uptodate") html += '<section class="ct-block"><div class="dp-group-head"><span class="t-section">Conteos abiertos</span><button class="help-q" data-help="Se retoman desde cualquier dispositivo. El que lleva más días que el tope, marcado, ya está en las anomalías." data-help-title="Conteos abiertos">?</button></div><div class="ct-open">' + open.map(function (s) {
      var o = s.open, late = o.days > TOPE;
      return '<button class="card ct-opencard' + (late ? " is-late" : "") + '" data-count="' + s.id + '"><div class="ct-open-head"><span class="t-row">' + s.name + "</span>" + (late ? '<span class="pill error">' + FB.icon("clock", "icon-s") + "Abierto hace " + o.days + " días</span>" : '<span class="pill pine">' + FB.icon("play", "icon-s") + "Abierto</span>") + '</div><div class="quieter">' + D.person(o.by).short + " · " + o.since + '</div><div class="ct-prog"><span style="transform:scaleX(' + (o.done / o.of).toFixed(3) + ')"></span></div><div class="ct-open-foot"><span class="t-detail"><b class="num" style="color:var(--ink)">' + o.done + " de " + o.of + '</b> contados</span><span class="spacer"></span>' + (D.can("countStock") ? '<span class="link">Retomar ' + FB.icon("arrow-right", "icon-s") + "</span>" : "") + "</div></button>";
    }).join("") + "</div></section>";
    var due = D.sectors.filter(function (s) { return scenario !== "uptodate" && D.due[s.id] && D.due[s.id][0] > 0; }).sort(function (a, c) { return D.due[c.id][0] - D.due[a.id][0]; });
    if (due.length) {
      html += '<section class="ct-block"><div class="dp-group-head"><span class="t-section">Para contar</span><button class="help-q" data-help="#help-abc" data-help-title="Para contar">?</button></div><template id="help-abc"><p>Primero, los sectores con más productos de conteo vencido.</p><p>Los <b>A</b> se cuentan cada mes; los <b>B</b>, cada 3; los <b>C</b>, cada 6.</p><p class="key-only"><b>↑ ↓</b> recorren y <b>Enter</b> abre el conteo del elegido.</p></template>' +
        '<div class="table-wrap"><table class="table"><thead><tr><th>Sector</th><th class="r">Vencidos</th><th>Por letra</th><th>Último conteo</th><th></th></tr></thead><tbody data-list>' + due.map(function (s) {
          var d = D.due[s.id];
          return '<tr data-row data-sec="' + s.id + '"><td><span class="t-row">' + s.name + '</span><small class="quieter" style="display:block">' + s.count + " productos</small></td>" +
            '<td class="r"><span class="num ct-due">' + d[0] + '</span><small class="quieter" style="display:block">de ' + s.count + "</small></td>" +
            '<td><span class="abc-split"><span class="abc a">A</span><b class="num">' + d[1] + '</b><span class="abc b">B</span><b class="num">' + d[2] + '</b><span class="abc">C</span><b class="num">' + d[3] + "</b></span></td>" +
            "<td>" + (s.last ? '<span class="num">' + s.last.date + '</span> <span class="quieter">· ' + D.person(s.last.by).short + "</span>" : '<span class="pill outline">Nunca se contó</span>') + "</td>" +
            '<td class="r">' + (D.can("countStock") ? '<span class="btn sm' + (s.open ? "" : " btn-soft") + '">' + (s.open ? FB.icon("play", "icon-s") + "Retomar" : FB.icon("list-checks", "icon-s") + "Contar") + "</span>" : "") + "</td></tr>";
        }).join("") + "</tbody></table></div></section>";
    } else {
      html += '<div class="empty"><div class="badge">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-section">Está todo al día <button class="help-q" data-help="Lo próximo vence el 12/12: 4 productos A de Mostrador." aria-label="Por qué está vacía">?</button></div></div>';
    }
    if (scenario !== "uptodate") html += '<div class="notice ct-nosector">' + FB.icon("pin", "icon") + '<div class="grow"><b>' + D.noSectorDue + " vencidos sin sector</b></div><button class=\"help-q\" data-help=\"Productos con el conteo vencido que no están en ningún sector. Para contarlos, ponelos en uno.\">?</button>" + '<button class="btn sm" data-act="nosec">Ver los «Sin sector»</button></div>';
    b.innerHTML = html; FB.decorate(b);
    $$("[data-count]", b).forEach(function (x) { x.addEventListener("click", function () { if (D.can("countStock")) D.goWith("count", "sector=" + x.dataset.count); }); });
    $$("tr[data-sec]", b).forEach(function (tr) { tr.addEventListener("click", function () { open_(tr); }); });
    var nb = $('[data-act="nosec"]', b); if (nb) nb.addEventListener("click", function () { D.goWith("stock", "sector=none"); });
    var list = $("[data-list]", b); if (list) FB.list(list, { rows: "tr[data-sec]", onEnter: open_ });
  }
  function open_(tr) {
    var s = D.sector(tr.dataset.sec);
    if (!D.can("countStock")) { D.goWith("sectors", "open=" + s.id); return; }
    if (s.open) { D.goWith("count", "sector=" + s.id); return; }
    var d = FB.dialog({ size: "sm", icon: "list-checks", title: "Contar " + s.name, body: '<p class="t-body" style="margin:0">Empieza el conteo de sus ' + s.count + ' productos. <button class="help-q" data-help="Mientras se cuenta no se ve el stock: se cuenta lo que hay en el estante.">?</button></p>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok" data-key="E">' + FB.icon("play", "icon-s") + "Empezar el conteo</button>" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () { d.close("ok"); D.goWith("count", "sector=" + s.id + "&new=1"); });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    render();
    D.urlState("counts", "Para contar", "counts", [["list", "Con conteos abiertos y vencidos"], ["uptodate", "Está todo al día"], ["nosectors", "Sin sectores todavía"]]);
  });
})();
