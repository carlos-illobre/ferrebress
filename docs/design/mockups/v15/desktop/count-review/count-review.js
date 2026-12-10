/* Revisar y cerrar (16 · pantalla 5, R6). Lo contado contra lo esperado: las diferencias, de la más grande a
   la más chica, con «Recontar» si pasan el tope; los que coinciden, plegados; los que estaban «sin contar»;
   lo no contado, con «No se contó» o «No hay ninguno»; lo encontrado sin producto. Solo con «Ajustar stock».
   Estados: ?sector=san · ?close=ok|fail · ?race=1 (otra persona lo cerró antes). */
(function () {
  "use strict";
  var D = window.DEPOT;
  var sec = D.sector(D.q.get("sector") || "san") || D.sector("san");
  var closeMode = D.q.get("close") || "ok";
  var race = D.q.get("race") === "1";
  var ITEMS = D.san.map(function (p) { return Object.assign({}, p, { choice: "skip" }); });
  var counted = ITEMS.filter(function (p) { return p.counted != null; });
  var first = counted.filter(function (p) { return p.expected == null; });
  var cmp = counted.filter(function (p) { return p.expected != null; });
  var diffs = cmp.filter(function (p) { return p.counted !== p.expected; }).sort(function (a, b) { return Math.abs(b.counted - b.expected) * (b.cost || 1) - Math.abs(a.counted - a.expected) * (a.cost || 1); });
  var same = cmp.filter(function (p) { return p.counted === p.expected; });
  var notCounted = ITEMS.filter(function (p) { return p.counted == null; });
  var FOUND = [{ desc: "Llave de paso 1\" sin marca, sin código", qty: 2, who: "ag" }];

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<a class="btn sm btn-plain" href="../count/index.html?sector=' + sec.id + '" data-key="V"><i class="icon-s" data-icon="arrow-left"></i>Volver a contar</a>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="rv"><div class="rv-main" data-main></div><div class="rg-foot rv-foot" data-foot></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);
  document.body.dataset.title = "Revisar y cerrar · " + sec.name;

  var FB, $, $$, S = { openSame: false, done: false, err: null, seen: {}, warned: false };
  // 16 · R6.5: los no contados que nadie miró (ni eligió qué pasa con ellos)
  function unseen() { return notCounted.filter(function (p) { return !S.seen[p.id]; }); }
  function costs() { return D.can("costs"); }
  function big(p) { return D.bigChange(p.expected, p.counted); }
  function money(n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + FB.money(Math.abs(n)); }
  function diffTotal() { return diffs.reduce(function (a, p) { return a + (p.counted - p.expected) * p.cost; }, 0) + notCounted.filter(function (p) { return p.choice === "zero"; }).reduce(function (a, p) { return a - p.expected * p.cost; }, 0); }
  function zeros() { return notCounted.filter(function (p) { return p.choice === "zero"; }).length; }
  function render() {
    if (S.done) { renderDone(); return; }
    var m = $("[data-main]");
    var who = {}; counted.forEach(function (p) { who[p.who] = 1; });
    var html = '<div class="rv-head"><div><div class="quiet">Contaron ' + Object.keys(who).map(function (k) { return D.person(k).name; }).join(" y ") + " · " + counted.length + " de " + ITEMS.length + ' productos contados</div></div>' + (costs() ? '<span class="spacer"></span><span class="rv-total"><span class="t-label">Diferencia al costo</span><b class="num' + (diffTotal() < 0 ? " neg" : "") + '">' + money(diffTotal()) + "</b></span>" : "") + "</div>";
    html += section("Diferencias", diffs.length, "De la más grande a la más chica. {{Enter en una vuelve a contarla.||Tocá una para volver a contarla.}}",
      '<table class="table dense"><thead><tr><th>Producto</th><th class="r">Contado</th><th class="r">Esperado</th><th class="r">Diferencia</th>' + (costs() ? '<th class="r">En pesos</th>' : "") + '<th></th></tr></thead><tbody data-diffs>' + diffs.map(function (p) {
        var d = p.counted - p.expected;
        return '<tr data-row data-pid="' + p.id + '"><td>' + prod(p) + '</td><td class="r num">' + FB.qty(p.counted, p.unit) + '</td><td class="r num t-detail">' + FB.qty(p.expected, p.unit) + '</td><td class="r"><span class="num rv-d' + (d < 0 ? " neg" : " pos") + '">' + (d > 0 ? "+" : "−") + FB.qty(Math.abs(d), p.unit) + "</span></td>" +
          (costs() ? '<td class="r num">' + money(d * p.cost) + "</td>" : "") + '<td class="r">' + (big(p) ? '<span class="pill urgent">' + FB.icon("rotate-ccw", "icon-s") + "Recontar</span>" : "") + (p.id === "valve" ? '<span class="pill outline" title="Contarlo cierra su anomalía">cierra «no inventariado»</span>' : "") + "</td></tr>";
      }).join("") + "</tbody></table>");
    html += '<div class="rv-sec"><button class="rv-fold" data-fold aria-expanded="' + S.openSame + '">' + FB.icon(S.openSame ? "chevron-down" : "chevron-right", "icon-s") + '<span class="t-section">Coinciden</span><span class="count pine">' + same.length + '</span><span class="quieter">no cambia nada</span></button>' +
      (S.openSame ? '<div class="table-wrap"><table class="table dense"><tbody>' + same.map(function (p) { return "<tr><td>" + prod(p) + '</td><td class="r num">' + FB.qty(p.counted, p.unit) + '</td><td class="r t-detail">' + D.person(p.who).short + " · " + p.when + "</td></tr>"; }).join("") + "</tbody></table></div>" : "") + "</div>";
    if (first.length) html += section("Su primer número", first.length, "Estaban «sin contar»: lo contado pasa a ser su stock, sin diferencia.", '<table class="table dense"><tbody>' + first.map(function (p) { return "<tr><td>" + prod(p) + '</td><td class="r num">' + FB.qty(p.counted, p.unit) + "</td></tr>"; }).join("") + "</tbody></table>");
    html += section("No se contaron", notCounted.length, "Elegí qué pasa con cada uno. ← → cambian el marcado.",
      '<div class="rv-all"><span class="quieter">A todos:</span><button class="btn sm" data-all="skip">No se contó</button><button class="btn sm" data-all="zero">No hay ninguno</button></div><table class="table dense"><tbody data-nc>' + notCounted.map(function (p) {
        return '<tr data-row data-nc="' + p.id + '"><td>' + prod(p) + '</td><td class="r t-detail num">' + (p.expected != null ? "esperado " + FB.qty(p.expected, p.unit) : "sin contar") + '</td><td class="r"><div class="segmented"><button data-ch="skip" class="' + (p.choice === "skip" ? "is-selected" : "") + '">No se contó</button><button data-ch="zero" class="' + (p.choice === "zero" ? "is-selected" : "") + '">No hay ninguno</button></div></td></tr>';
      }).join("") + "</tbody></table>");
    html += section("Encontrado sin producto", FOUND.length, "Va a las anomalías al cerrar.", '<table class="table dense"><tbody>' + FOUND.map(function (f) { return '<tr><td><div class="dp-prod"><span class="thumb">' + FB.icon("circle-help", "icon") + '</span><div class="txt"><div class="name">' + FB.esc(f.desc) + '</div></div></div></td><td class="r num">' + FB.qty(f.qty, "un.") + '</td><td class="r t-detail">' + D.person(f.who).name + "</td></tr>"; }).join("") + "</tbody></table>");
    m.innerHTML = html; FB.decorate(m);
    $("[data-fold]", m).addEventListener("click", function () { S.openSame = !S.openSame; render(); });
    $$("[data-all]", m).forEach(function (b) { b.addEventListener("click", function () { notCounted.forEach(function (p) { p.choice = b.dataset.all; S.seen[p.id] = 1; }); render(); }); });
    $$("tr[data-nc]", m).forEach(function (tr) { $$("[data-ch]", tr).forEach(function (b) { b.addEventListener("click", function () { choose(tr.dataset.nc, b.dataset.ch); }); }); });
    $$("tr[data-pid]", m).forEach(function (tr) { tr.addEventListener("click", function () { recount(tr); }); });
    renderFoot();
  }
  function choose(id, ch) { var p = notCounted.filter(function (x) { return x.id === id; })[0]; p.choice = ch; S.seen[id] = 1; render(); var tr = $('tr[data-nc="' + id + '"]'); if (tr) FB.mark(tr); }
  function section(title, n, hint, inner) { return '<div class="rv-sec"><div class="rv-sec-head"><span class="t-section">' + title + '</span><span class="count">' + n + '</span><button class="help-q" data-help="' + hint + '" data-help-title="' + title + '">?</button></div><div class="table-wrap">' + inner + "</div></div>"; }
  function prod(p) { return '<div class="dp-prod">' + D.thumb(p) + '<div class="txt"><div class="name">' + FB.esc(p.desc) + '</div><div class="meta">' + FB.esc(p.code) + (p.who ? " · " + D.person(p.who).short + " " + p.when : "") + "</div></div></div>"; }
  function recount(tr) { D.goWith("count", "sector=" + sec.id + "&recount=" + tr.dataset.pid); }
  function renderFoot() {
    var f = $("[data-foot]"), z = zeros(), n = diffs.length + z;
    f.innerHTML = '<div class="card"><div class="card-body">' +
      (S.err ? '<div class="notice error">' + FB.icon("circle-x", "icon") + '<div class="grow">No se pudo cerrar: <b>no cambió ningún stock</b> y el conteo sigue abierto.</div><button class="btn sm" data-act="retry">Reintentar</button></div>' : "") +
      '<ul class="rg-sum"><li>' + FB.icon("arrow-up-down", "icon-s") + '<span class="t-row">' + diffs.length + " diferencias</span></li>" + (diffs.filter(big).length ? "<li>" + FB.icon("rotate-ccw", "icon-s") + '<span class="t-row">' + diffs.filter(big).length + " para recontar</span></li>" : "") + "<li>" + FB.icon("circle-help", "icon-s") + '<span class="t-row">' + (notCounted.length - z) + " quedan como estaban</span></li></ul>" +
      '<span class="spacer"></span><button class="btn btn-primary" data-act="close" data-key="C">' + FB.icon("check", "icon-s") + "Cerrar: " + n + (n === 1 ? " diferencia" : " diferencias") + (z ? ", " + z + (z === 1 ? " pasa" : " pasan") + " a 0" : "") + "</button></div></div>";
    FB.decorate(f);
    $('[data-act="close"]', f).addEventListener("click", close);
    var r = $('[data-act="retry"]', f); if (r) r.addEventListener("click", function () { closeMode = "ok"; S.err = null; close(); });
  }
  function close() {
    var b = $('[data-act="close"]');
    var u = unseen();
    if (u.length && !S.warned) {
      var d = FB.dialog({ size: "sm", icon: "circle-help", title: "Quedan " + u.length + " sin contar que no miraste", body: '<p class="t-body" style="margin:0">Van como «No se contó»: quedan como estaban. Si alguno no está, elegí «No hay ninguno» y pasa a 0.</p>',
        foot: '<span class="spacer"></span><button class="btn" data-a="see">Verlos</button><button class="btn btn-primary" data-a="go">Cerrar igual <span class="hint">Enter</span></button>' });
      FB.$('[data-a="see"]', d.el).addEventListener("click", function () { d.close(); seeUnseen(); });
      FB.$('[data-a="go"]', d.el).addEventListener("click", function () { d.close(); S.warned = true; close(); });
      return;
    }
    if (race) { FB.dialog({ size: "sm", icon: "info", title: "Ya se cerró", body: '<p class="t-body" style="margin:0">Marcos Paz cerró este conteo hace un momento. Se aplicó una sola vez: no hace falta hacer nada.</p>', foot: '<span class="spacer"></span><a class="btn btn-primary" href="../count-history/index.html?k=k13">Ver el conteo cerrado</a>' }); return; }
    var steps = ["Aplicando 1 de " + (diffs.length + zeros()) + "…", "Aplicando " + Math.ceil((diffs.length + zeros()) / 2) + " de " + (diffs.length + zeros()) + "…", "Anotando las anomalías…"], i = 0;
    b.disabled = true;
    var t = setInterval(function () {
      if (i < steps.length) { b.innerHTML = FB.icon("loader-circle", "icon-s") + steps[i++]; return; }
      clearInterval(t);
      if (closeMode === "fail") { S.err = true; renderFoot(); return; }
      S.done = true; render();
    }, 420);
  }
  function seeUnseen() {
    var u = unseen()[0]; if (!u) return;
    var tr = $('tr[data-nc="' + u.id + '"]'); if (!tr) return;
    tr.scrollIntoView({ block: "center", behavior: "smooth" }); FB.mark(tr);
    unseen().forEach(function (p) { var r = $('tr[data-nc="' + p.id + '"]'); if (r) r.classList.add("is-unseen"); });
  }
  function renderDone() {
    var z = zeros(), changed = diffs.length + z + first.length, anomalies = diffs.filter(big).length + FOUND.length;
    $("[data-foot]").innerHTML = "";
    $("[data-main]").innerHTML = '<div class="card"><div class="card-body rg-done"><div class="badge ok">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-title">Cerraste el conteo de ' + sec.name + '</div><p class="t-body">Cambiaron <b>' + changed + " stocks</b>, cada uno como un ajuste «Conteo de " + sec.name + "». Se sumaron <b>" + anomalies + " anomalías</b>: " + diffs.filter(big).length + " diferencias grandes y " + FOUND.length + " encontrado sin producto.</p>" +
      '<div class="rg-done-actions"><a class="btn" href="../count-history/index.html?k=k13">' + FB.icon("history", "icon-s") + 'Ver el conteo cerrado</a><a class="btn btn-primary" href="../counts/index.html">' + FB.icon("arrow-left", "icon-s") + "Volver a Conteos</a></div></div></div>";
    FB.decorate($("[data-main]"));
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    FB.list($("[data-main]"), { rows: "tr[data-row]", onEnter: function (tr) { if (tr.dataset.pid) recount(tr); } });
    render();
    window.addEventListener("keydown", function (e) {
      if (FB.top() || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      var m = FB.marked(); if (!m || !m.dataset.nc) return;
      S.seen[m.dataset.nc] = 1;
      e.preventDefault(); choose(m.dataset.nc, e.key === "ArrowRight" ? "zero" : "skip");
    }, true);
    D.urlState("rv-close", "Al cerrar", "close", [["ok", "Sale bien"], ["fail", "Falla: no cambia nada"]]);
    D.urlState("rv-race", "Otra persona", "race", [["", "Nadie más"], ["1", "Otra persona lo cerró antes"]], "");
    D.permState([["costs", "Sin «Ver costos»"]]);
  });
})();
