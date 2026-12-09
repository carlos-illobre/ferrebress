/* Depósito → Conteos en el celular: «Para contar» (16 · pantalla 1, R7). Arriba los conteos abiertos; después los
   sectores con productos de conteo vencido, de más a menos; aparte, los vencidos sin sector. Abajo, los sectores y
   el historial. Estados: ?counts=list|uptodate|nosectors. */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var scenario = D.q.get("counts") || "list";
  var TOPE = 7;

  PD.scaffold({ head: PD.MORE_BTN, bar: '<div class="dp-ab-acts"><button class="btn" data-act="sectors">' + '<i class="icon-s" data-icon="layers"></i>Los sectores</button><button class="btn" data-act="history"><i class="icon-s" data-icon="history"></i>Historial</button></div>', main: '<div class="ct" data-body></div>' });

  var FB, $, $$;
  function render() {
    var b = $("[data-body]"), html = "";
    if (scenario === "nosectors") {
      b.innerHTML = PD.empty("layers", "Todavía no hay sectores", "El primer paso es crear uno por cada lugar del local (un pasillo, una estantería, el depósito) y ponerle sus productos. Después se cuenta de a un sector por vez.", '<button class="btn btn-dark" data-act="first">' + FB.icon("plus", "icon-s") + "Crear el primer sector</button>");
      FB.decorate(b); $('[data-act="first"]', b).addEventListener("click", function () { PD.go("sectors", "new=1"); }); return;
    }
    var open = scenario === "uptodate" ? [] : D.sectors.filter(function (s) { return s.open; });
    if (open.length) html += '<div class="po-lh"><span class="t-section">Conteos abiertos</span><button class="help-q" data-help="Un conteo abierto se retoma desde cualquier celular o computadora, donde quedó." data-help-title="Conteos abiertos">?</button></div>' + open.map(function (s) {
      var o = s.open, late = o.days > TOPE;
      return '<button class="card ct-open' + (late ? " is-late" : "") + '" data-count="' + s.id + '"' + (D.can("countStock") ? "" : " disabled") + '><span class="ct-oh"><span class="t-section">' + s.name + "</span>" + (late ? '<span class="pill sm error">' + FB.icon("clock", "icon-s") + "Hace " + o.days + " días</span>" : '<span class="pill sm pine">' + FB.icon("play", "icon-s") + "Abierto</span>") + "</span>" +
        '<span class="meter"><b style="transform:scaleX(' + (o.done / o.of).toFixed(3) + ')"></b></span>' +
        '<span class="ct-of"><span class="t-detail"><b class="num">' + o.done + " de " + o.of + "</b> · lo empezó " + D.person(o.by).name.split(" ")[0] + " " + o.since + "</span>" + (D.can("countStock") ? '<span class="ct-go">Retomar' + FB.icon("chevron-right", "icon-s") + "</span>" : "") + "</span>" +
        (late ? '<span class="t-detail ct-late">Más de ' + TOPE + " días · en anomalías</span>" : "") + "</button>";
    }).join("");
    var due = scenario === "uptodate" ? [] : D.sectors.filter(function (s) { return D.due[s.id] && D.due[s.id][0] > 0; }).sort(function (a, c) { return D.due[c.id][0] - D.due[a.id][0]; });
    if (due.length) {
      html += '<div class="po-lh"><span class="t-section">Para contar</span><button class="help-q" data-help="#help-abc" data-help-title="Para contar">?</button></div><template id="help-abc"><p>Primero, los sectores con más productos de conteo vencido.</p><p>Los <b>A</b> se cuentan cada mes; los <b>B</b>, cada 3; los <b>C</b>, cada 6.</p></template>' +
        '<div class="list">' + due.map(function (s) {
          var d = D.due[s.id];
          return '<button class="item ct-row" data-sec="' + s.id + '"><span class="ct-n"><b class="num">' + d[0] + '</b><small>vencidos</small></span><span class="main"><span class="t-row">' + s.name + '</span><span class="abc-split"><span class="abc a">A</span><b class="num">' + d[1] + '</b><span class="abc b">B</span><b class="num">' + d[2] + '</b><span class="abc">C</span><b class="num">' + d[3] + "</b></span>" +
            '<span class="t-detail">' + s.count + " productos · " + (s.last ? "último " + s.last.date + " · " + D.person(s.last.by).short : "nunca se contó") + "</span></span>" +
            (s.open ? '<span class="pill sm pine">Abierto</span>' : "") + FB.icon("chevron-right", "icon chev") + "</button>";
        }).join("") + "</div>";
    } else html += '<div class="card">' + PD.empty("circle-check", "Está todo al día", "Ningún producto tiene el conteo vencido. Lo próximo vence el 12/12: 4 productos A de Mostrador.") + "</div>";
    if (scenario !== "uptodate") html += '<div class="notice ct-nosector">' + FB.icon("pin", "icon") + '<div class="grow"><b>' + D.noSectorDue + " vencidos no tienen sector.</b> Para contarlos, ponelos en uno.<div class=\"actions\"><button class=\"btn sm\" data-act=\"nosec\">Ver los «Sin sector»</button></div></div></div>";
    b.innerHTML = html; FB.decorate(b);
    $$("[data-count]", b).forEach(function (x) { x.addEventListener("click", function () { if (D.can("countStock")) goCount(x.dataset.count); }); });
    $$("[data-sec]", b).forEach(function (x) { x.addEventListener("click", function () { openSec(x.dataset.sec); }); });
    var nb = $('[data-act="nosec"]', b); if (nb) nb.addEventListener("click", function () { PD.go("stock", "sector=none"); });
  }
  function goCount(id) { PD.go("count", id === "san" ? "" : "sector=" + id); }
  function openSec(id) {
    var s = D.sector(id);
    if (!D.can("countStock")) { PD.go("sectors", "open=" + id); return; }
    if (s.open) { goCount(id); return; }
    var d = D.due[id];
    var sh = FB.sheet({ icon: "list-checks", title: "Contar " + s.name, subtitle: s.count + " productos · " + d[0] + " vencidos",
      body: '<p class="t-body" style="margin:0">Empieza el conteo de sus ' + s.count + " productos. Mientras se cuenta no se ve el stock: se cuenta lo que hay en el estante.</p>",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary lg" data-a="ok" data-net>' + FB.icon("play", "icon-s") + "Empezar el conteo</button>" });
    FB.decorate(sh.el);
    $('[data-a="ok"]', sh.el).addEventListener("click", function () { sh.close("ok"); PD.go("count", "sector=empty"); });
  }
  function screenMenu() {
    FB.menu({ title: "Conteos", items: [
      { icon: "layers", label: "Los sectores", sub: "Crearlos y ponerles productos", onClick: function () { PD.go("sectors"); } },
      { icon: "history", label: "Historial de conteos", onClick: function () { PD.go("count-history"); } },
      { icon: "pin", label: "Ver los «Sin sector»", onClick: function () { PD.go("stock", "sector=none"); } }
    ] });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    $('[data-act="sectors"]').addEventListener("click", function () { PD.go("sectors"); });
    $('[data-act="history"]').addEventListener("click", function () { PD.go("count-history"); });
    render();
    PD.state("counts", "Para contar", "counts", [["list", "Con abiertos y vencidos"], ["uptodate", "Está todo al día"], ["nosectors", "Sin sectores todavía"]]);
    D.permState([["countStock", "Sin «Contar stock»: solo mira"]]);
  });
})();
