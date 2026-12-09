/* Revisar y cerrar en el celular (16 · pantalla 5, R6). Arriba, quién contó y la diferencia total; después las
   diferencias (de la más grande a la más chica, «Recontar» si pasan el tope), los que coinciden plegados, los que
   estaban «sin contar», lo no contado con «No se contó» o «No hay ninguno» y lo encontrado sin producto. Abajo,
   «Cerrar», que dice lo que va a pasar. Solo con «Ajustar stock».
   Estados: ?close=ok|fail · ?race=1 (otra persona lo cerró antes). */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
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
  document.body.dataset.title = "Revisar y cerrar";

  PD.scaffold({ head: PD.MORE_BTN, bar: '<div data-bar></div>', main: '<div class="rv" data-main></div>' });

  var FB, $, $$, S = { openSame: false, done: false, err: null, seen: {}, warned: false, busy: false };
  function unseen() { return notCounted.filter(function (p) { return !S.seen[p.id]; }); }
  function costs() { return D.can("costs"); }
  function big(p) { return D.bigChange(p.expected, p.counted); }
  function money(n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + FB.money(Math.abs(n)); }
  function diffTotal() { return diffs.reduce(function (a, p) { return a + (p.counted - p.expected) * p.cost; }, 0) + notCounted.filter(function (p) { return p.choice === "zero"; }).reduce(function (a, p) { return a - p.expected * p.cost; }, 0); }
  function zeros() { return notCounted.filter(function (p) { return p.choice === "zero"; }).length; }
  function head(title, n, hint) { return '<div class="rv-h"><span class="t-section">' + title + '</span><span class="count">' + n + "</span>" + (hint ? '<button class="help-q" data-help="' + hint + '" data-help-title="' + title + '">?</button>' : "") + "</div>" + ""; }
  function render() {
    if (S.done) { renderDone(); renderBar(); return; }
    var m = $("[data-main]"), who = {};
    counted.forEach(function (p) { who[p.who] = 1; });
    var html = '<section class="card rv-top"><div class="rv-sec">' + FB.esc(sec.name) + '</div><div class="t-detail">Contaron ' + Object.keys(who).map(function (k) { return D.person(k).name.split(" ")[0]; }).join(" y ") + " · " + counted.length + " de " + ITEMS.length + " contados</div>" +
      '<div class="meter"><b style="transform:scaleX(' + (counted.length / ITEMS.length).toFixed(3) + ')"></b></div>' +
      (costs() ? '<div class="rv-total"><span>Diferencia total al costo</span><b class="num' + (diffTotal() < 0 ? " neg" : "") + '">' + money(diffTotal()) + "</b></div>" : "") + "</section>";
    html += head("Diferencias", diffs.length, "De la más grande a la más chica. Tocá una para volver a contarla.") + '<div class="list">' + diffs.map(function (p) {
      var d = p.counted - p.expected;
      return '<button class="item has-thumb rv-row" data-pid="' + p.id + '">' + D.thumb(p, "thumb") + '<span class="main"><span class="t-row clamp-2">' + FB.esc(p.desc) + '</span><span class="t-detail">Contado ' + FB.qty(p.counted, p.unit) + " · esperado " + FB.qty(p.expected, p.unit) + "</span>" +
        ((big(p) || p.id === "valve") ? '<span class="pills">' + (big(p) ? '<span class="pill sm urgent">' + FB.icon("rotate-ccw", "icon-s") + "Recontar</span>" : "") + (p.id === "valve" ? '<span class="pill sm outline">cierra «no inventariado»</span>' : "") + "</span>" : "") + "</span>" +
        '<span class="end"><span class="num rv-d' + (d < 0 ? " neg" : " pos") + '">' + (d > 0 ? "+" : "−") + FB.qty(Math.abs(d), p.unit) + "</span>" + (costs() ? '<small class="num">' + money(d * p.cost) + "</small>" : "") + "</span></button>";
    }).join("") + "</div>";
    html += '<button class="rv-fold" data-fold aria-expanded="' + S.openSame + '"><span class="t-section">Coinciden</span><span class="count pine">' + same.length + '</span><span class="t-detail grow">No cambia nada</span>' + FB.icon(S.openSame ? "chevron-up" : "chevron-down", "icon") + "</button>" +
      (S.openSame ? '<div class="list rv-same">' + same.map(function (p) { return '<div class="item"><span class="main"><span class="t-row clamp-2">' + FB.esc(p.desc) + '</span><span class="t-detail">' + D.person(p.who).short + " · " + p.when + '</span></span><span class="end"><span class="num">' + FB.qty(p.counted, p.unit) + "</span></span></div>"; }).join("") + "</div>" : "");
    if (first.length) html += head("Su primer número", first.length, "Estaban «sin contar»: lo contado pasa a ser su stock, sin diferencia.") + '<div class="list">' + first.map(function (p) { return '<div class="item"><span class="main"><span class="t-row clamp-2">' + FB.esc(p.desc) + '</span><span class="t-detail">' + p.code + '</span></span><span class="end"><span class="num rv-q">' + FB.qty(p.counted, p.unit) + "</span></span></div>"; }).join("") + "</div>";
    html += head("No se contaron", notCounted.length, "Elegí qué pasa con cada uno.") +
      '<div class="rv-all"><span class="t-detail">A todos:</span><button class="btn sm" data-all="skip">No se contó</button><button class="btn sm" data-all="zero">No hay ninguno</button></div>' +
      '<div class="list">' + notCounted.map(function (p) {
        return '<div class="item rv-nc' + (S.flag && !S.seen[p.id] ? " is-unseen" : "") + '" data-nc="' + p.id + '"><span class="main"><span class="t-row clamp-2">' + FB.esc(p.desc) + '</span><span class="t-detail">' + p.code + " · " + (p.expected != null ? "esperado " + FB.qty(p.expected, p.unit) : "sin contar") + '</span><span class="segmented block rv-ch"><button data-ch="skip" class="' + (p.choice === "skip" ? "is-selected" : "") + '">No se contó</button><button data-ch="zero" class="' + (p.choice === "zero" ? "is-selected" : "") + '">No hay ninguno</button></span></span></div>';
      }).join("") + "</div>";
    html += head("Encontrado sin producto", FOUND.length, "Va a las anomalías al cerrar.") + '<div class="list">' + FOUND.map(function (f) { return '<div class="item"><span class="tile muted">' + FB.icon("circle-help", "icon") + '</span><span class="main"><span class="t-row">' + FB.esc(f.desc) + '</span><span class="t-detail">' + D.person(f.who).name.split(" ")[0] + '</span></span><span class="end"><span class="num rv-q">' + FB.qty(f.qty, "un.") + "</span></span></div>"; }).join("") + "</div>";
    if (S.err) html += '<div class="notice error rv-err">' + FB.icon("circle-x", "icon") + '<div class="grow">No se pudo cerrar: se cortó la conexión. <b>No cambió ningún stock</b> y el conteo sigue abierto.<div class="actions"><button class="btn sm" data-act="retry">Reintentar</button></div></div></div>';
    m.innerHTML = html; FB.decorate(m);
    $("[data-fold]", m).addEventListener("click", function () { S.openSame = !S.openSame; render(); });
    $$("[data-all]", m).forEach(function (b) { b.addEventListener("click", function () { notCounted.forEach(function (p) { p.choice = b.dataset.all; S.seen[p.id] = 1; }); FB.vibrate(8); render(); }); });
    $$("[data-nc]", m).forEach(function (row) { $$("[data-ch]", row).forEach(function (b) { b.addEventListener("click", function () { var p = notCounted.filter(function (x) { return x.id === row.dataset.nc; })[0]; p.choice = b.dataset.ch; S.seen[p.id] = 1; FB.vibrate(6); render(); }); }); });
    $$("[data-pid]", m).forEach(function (b) { b.addEventListener("click", function () { PD.go("count", "recount=" + b.dataset.pid); }); });
    var r = $('[data-act="retry"]', m); if (r) r.addEventListener("click", function () { closeMode = "ok"; S.err = null; render(); close($('[data-act="close"]')); });
    renderBar();
  }
  function renderBar() {
    var bar = $("[data-bar]");
    if (S.done) {
      bar.innerHTML = '<div class="dp-ab-acts"><button class="btn" data-act="hist">' + FB.icon("history", "icon-s") + 'Ver el conteo</button><button class="btn btn-primary" data-act="back" style="flex:1.3">Volver a Conteos</button></div>';
      FB.decorate(bar);
      $('[data-act="hist"]', bar).addEventListener("click", function () { PD.go("count-history", "k=k13"); });
      $('[data-act="back"]', bar).addEventListener("click", function () { PD.go("counts", "", "back"); });
      return;
    }
    var z = zeros(), n = diffs.length + z, rc = diffs.filter(big).length;
    bar.innerHTML = '<div class="rv-bar"><div class="t-detail rv-sum">' + diffs.length + " diferencias" + (rc ? " · " + rc + " para recontar" : "") + " · " + (notCounted.length - z) + " quedan como estaban</div>" +
      '<button class="btn btn-primary lg block" data-act="close" data-net' + (S.busy ? " disabled" : "") + ">" + FB.icon("check", "icon") + "<span>Cerrar: " + n + (n === 1 ? " diferencia" : " diferencias") + (z ? ", " + z + " a 0" : "") + "</span></button></div>";
    FB.decorate(bar);
    $('[data-act="close"]', bar).addEventListener("click", function () { close(this); });
  }
  function close(b) {
    if (FB.offline()) return;
    var u = unseen();
    if (u.length && !S.warned) {
      var sh = FB.sheet({ icon: "circle-help", title: "Quedan " + u.length + " sin contar que no miraste", body: '<p class="t-body" style="margin:0">Van como «No se contó»: quedan como estaban. Si alguno no está, elegí «No hay ninguno» y pasa a 0.</p>',
        foot: '<button class="btn" data-a="see">Verlos</button><button class="btn btn-primary" data-a="go">Cerrar igual</button>' });
      FB.decorate(sh.el);
      $('[data-a="see"]', sh.el).addEventListener("click", function () { sh.close(); S.flag = true; render(); setTimeout(function () { var r = $(".rv-nc.is-unseen"); if (r) r.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, 120); });
      $('[data-a="go"]', sh.el).addEventListener("click", function () { sh.close(); S.warned = true; setTimeout(function () { close($('[data-act="close"]')); }, 280); });
      return;
    }
    if (race) { var r = FB.sheet({ icon: "info", title: "Ya se cerró", body: '<p class="t-body" style="margin:0">Marcos cerró este conteo hace un momento. Se aplicó una sola vez: no hace falta hacer nada.</p>', foot: '<button class="btn btn-primary block" data-a="see">Ver el conteo cerrado</button>' }); FB.decorate(r.el); $('[data-a="see"]', r.el).addEventListener("click", function () { PD.go("count-history", "k=k13"); }); return; }
    var total = diffs.length + zeros(), steps = ["Aplicando 1 de " + total + "…", "Aplicando " + Math.ceil(total / 2) + " de " + total + "…", "Anotando las anomalías…"], i = 0;
    S.busy = true; b.disabled = true;
    var t = setInterval(function () {
      if (i < steps.length) { b.innerHTML = '<span class="spinner"></span><span>' + steps[i++] + "</span>"; return; }
      clearInterval(t); S.busy = false;
      if (closeMode === "fail") { S.err = true; FB.vibrate([10, 40, 10]); render(); return; }
      S.done = true; FB.vibrate([12, 60, 12]); render(); window.scrollTo(0, 0);
    }, 420);
  }
  function renderDone() {
    var z = zeros(), changed = diffs.length + z + first.length, anomalies = diffs.filter(big).length + FOUND.length;
    $("[data-main]").innerHTML = '<section class="card done"><div class="badge pop">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-title">Cerraste el conteo de ' + sec.name + "</div><p>Cambiaron <b>" + changed + " stocks</b>, cada uno como un ajuste «Conteo de " + sec.name + "». Se sumaron <b>" + anomalies + " anomalías</b>: " + diffs.filter(big).length + (diffs.filter(big).length === 1 ? " diferencia grande" : " diferencias grandes") + " y " + FOUND.length + " encontrado sin producto.</p></section>";
    FB.decorate($("[data-main]"));
  }
  function screenMenu() {
    FB.menu({ title: "Conteo de " + sec.name, subtitle: counted.length + " de " + ITEMS.length + " contados", items: [
      { icon: "arrow-left", label: "Volver a contar", onClick: function () { PD.go("count", "", "back"); } },
      { icon: "history", label: "Historial de conteos", onClick: function () { PD.go("count-history"); } }
    ] });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    render();
    PD.state("rv-close", "Al cerrar", "close", [["ok", "Sale bien"], ["fail", "Falla: no cambia nada"]]);
    PD.state("rv-race", "Otra persona", "race", [["", "Nadie más"], ["1", "Otra persona lo cerró antes"]], "");
    D.permState([["costs", "Sin «Ver costos»"]]);
  });
})();
