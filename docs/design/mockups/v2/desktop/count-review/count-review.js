/* Versión 2 · Revisar y cerrar un conteo, en la computadora (16 · pantalla 5). Lo contado contra lo esperado: las
   diferencias de la más grande a la más chica (las que pasan el tope, «Recontar»), los que coinciden plegados, los
   primeros números, lo no contado con su elección y lo encontrado sin producto. Solo con «Ajustar stock».
   Letras fijas: Alt + C cierra. ↑ ↓ recorren; Enter en una diferencia vuelve a contarla; ← → eligen en un no contado.
   Lo mismo para todos los no contados, en el «…» de la pantalla. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, money = FB2.money, C = S["case"] || "";
  var R = DEP.REVIEW, costs = FB2.can("Ver costos"), sec = D.sector(R.sec), F, open = false, failed = false, done = C === "done";
  var diffs = R.diffs.map(function (d) { return { pid: d.pid, counted: d.counted, expected: d.expected, by: d.by, at: d.at, diff: d.counted - d.expected }; }).sort(function (a, b) { return Math.abs(b.diff) - Math.abs(a.diff); });
  var missing = R.missing.map(function (id) { return { pid: id, none: false }; });
  var total = R.diffs.length + R.same.length + R.first.length;

  FB2.screen({
    id: "count-review", part: "deposit", tab: "counts", icon: "clipboard-task", title: "Revisar y cerrar", back: "count",
    crumb: "Depósito › Conteos › " + sec.name + " › Revisar", perm: "Ajustar stock", permWhat: "cerrar un conteo",
    sub: esc(sec.name) + " · contaron " + R.people.join(" y ") + " · " + total + " productos contados",
    cases: [["fail", "Falla al cerrar"], ["done", "Cerrado"]],
    dots: function () { return [{ head: "Lo no contado, todos juntos" }, { label: "Todos «No se contó»", icon: "subtract-circle", key: "N", act: function () { all(false); } }, { label: "Todos «No hay ninguno»", icon: "dismiss-circle", key: "H", act: function () { all(true); } }]; },
    onKey: onKey,
    render: function (fr) { F = fr; F.page.classList.add("noscroll"); F.page.innerHTML = '<div class="dp"><div class="dp-main scroll-thin" style="overflow:auto"></div><aside class="dp-side scroll-thin"></aside></div>'; draw(); }
  });
  function all(v) { missing.forEach(function (m) { m.none = v; }); draw(); }
  function cost(pid, n) { var p = DEP.P(pid); return p.c ? Math.round(p.c * n) : 0; }
  function draw() {
    var m = FB2.$(".dp-main", F.page), dc = "minmax(0,1fr) 80px 80px 90px " + (costs ? "110px " : "") + "120px";
    var totalMoney = diffs.reduce(function (a, d) { return a + cost(d.pid, d.diff); }, 0);
    if (done) { m.innerHTML = result(); side(); FB2.iconize(m); FB2.wireGo(m); return; }
    m.innerHTML = (failed ? '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>No se pudo cerrar: se cortó la conexión.</b> No se cambió ningún stock y el conteo sigue abierto.</span><button class="btn" data-a="retry">' + icon("arrow-clockwise") + "Reintentar</button></div>" : "") +
      '<section class="card"><div class="card-h">' + icon("arrow-swap") + '<h3>Diferencias</h3><span class="count quiet">' + diffs.length + '</span><span class="hint" style="margin-left:8px">De la más grande a la más chica</span></div>' +
      '<div class="grid-h" style="grid-template-columns:' + dc + '"><span>Producto</span><span class="r">Contado</span><span class="r">Esperado</span><span class="r">Diferencia</span>' + (costs ? '<span class="r">En pesos</span>' : "") + "<span></span></div>" +
      diffs.map(function (d, i) { var p = DEP.P(d.pid), big = DEP.big(d.expected, d.counted);
        return '<div class="row dp-row rg-line" data-row data-d="' + i + '" style="grid-template-columns:' + dc + '"><span class="dp-d"><b>' + esc(p.desc) + '</b><span class="hint">Contó ' + esc(d.by) + " · " + d.at + "</span>" + (big ? '<span class="dp-tags"><span class="tag bad">' + icon("warning") + "Recontar: diferencia grande</span></span>" : "") + "</span>" +
          '<b class="r num">' + d.counted + '</b><span class="r num">' + d.expected + '</span><b class="r num" style="color:' + (d.diff < 0 ? "var(--bad-fg)" : "var(--ok-fg, #0E700E)") + '">' + (d.diff > 0 ? "+" : "") + d.diff + "</b>" + (costs ? '<span class="r num">' + (DEP.P(d.pid).c ? money(cost(d.pid, d.diff)) : "—") + "</span>" : "") +
          '<button class="btn' + (big ? "" : " subtle") + '" data-a="recount">' + icon("arrow-counterclockwise") + "Recontar</button></div>"; }).join("") +
      (costs ? '<div class="row" style="grid-template-columns:minmax(0,1fr) 110px 120px"><b>Total de las diferencias</b><b class="r num" style="color:var(--bad-fg)">' + money(totalMoney) + "</b><span></span></div>" : "") + "</section>" +
      '<section class="card"><button class="card-h cr-fold" data-a="fold" aria-expanded="' + open + '">' + icon(open ? "chevron-down" : "chevron-right") + '<h3>Coinciden</h3><span class="count quiet">' + R.same.length + '</span><span class="hint" style="margin-left:8px">Contado igual a lo esperado: no cambian</span></button>' +
      (open ? R.same.map(function (s) { return '<div class="row" style="grid-template-columns:minmax(0,1fr) 80px 200px"><span>' + esc(DEP.P(s.pid).desc) + '</span><b class="r num">' + s.counted + '</b><span class="hint">' + esc(s.by) + " · " + s.at + "</span></div>"; }).join("") : "") + "</section>" +
      '<section class="card"><div class="card-h">' + icon("sparkle") + '<h3>Su primer número</h3><span class="count quiet">' + R.first.length + '</span><span class="hint" style="margin-left:8px">Estaban «sin contar»</span></div>' +
      R.first.map(function (s) { return '<div class="row" style="grid-template-columns:minmax(0,1fr) 80px 260px"><span>' + esc(DEP.P(s.pid).desc) + '</span><b class="r num">' + s.counted + '</b><span class="hint">Desde que se cargó entraron ' + s.entered + " · " + esc(s.by) + "</span></div>"; }).join("") + "</section>" +
      '<section class="card"><div class="card-h">' + icon("question-circle") + '<h3>No se contaron</h3><span class="count quiet">' + missing.length + '</span><span class="hint" style="margin-left:8px">«No se contó» los deja como están; «No hay ninguno» los pasa a 0</span></div>' +
      missing.map(function (x, i) { var p = DEP.P(x.pid); return '<div class="row dp-row" data-row data-m="' + i + '" style="grid-template-columns:minmax(0,1fr) 120px auto"><span class="dp-d"><b>' + esc(p.desc) + '</b><span class="hint">Hay ' + DEP.stockText(p) + "</span></span><span>" + (x.none && p.stock ? '<span class="tag bad">Pasa de ' + p.stock + " a 0</span>" : "") + '</span><div class="dp-seg" role="radiogroup"><button role="radio" data-v="0" aria-checked="' + !x.none + '">No se contó</button><button role="radio" data-v="1" aria-checked="' + x.none + '">No hay ninguno</button></div></div>'; }).join("") + "</section>" +
      '<section class="card"><div class="card-h">' + icon("box") + '<h3>Encontrado sin producto</h3><span class="count quiet">' + R.found.length + "</span></div>" +
      R.found.map(function (f) { return '<div class="row" style="grid-template-columns:minmax(0,1fr) 80px 200px"><span class="dp-d"><b>' + esc(f.desc) + '</b><span class="hint">Va a las anomalías para darlo de alta o descartarlo</span></span><b class="r num">' + f.qty + '</b><span class="hint">' + esc(f.by) + "</span></div>"; }).join("") + "</section>";
    FB2.iconize(m);
    FB2.$$("[data-a=recount]", m).forEach(function (b) { b.onclick = function () { FB2.go("count"); }; });
    FB2.$("[data-a=fold]", m).onclick = function () { open = !open; draw(); };
    FB2.$$("[data-m]", m).forEach(function (r) { FB2.$$("[data-v]", r).forEach(function (b) { b.onclick = function () { missing[+r.dataset.m].none = b.dataset.v === "1"; draw(); FB2.setMark(FB2.$$("[data-m]")[+r.dataset.m]); }; }); });
    var rt = FB2.$("[data-a=retry]", m); if (rt) rt.onclick = function () { close(FB2.$(".cr-go")); };
    side();
  }
  function zeros() { return missing.filter(function (x) { return x.none && DEP.P(x.pid).stock; }).length; }
  function side() {
    var s = FB2.$(".dp-side", F.page), z = zeros(), n = diffs.length + z;
    if (done) { s.innerHTML = '<div class="coach">' + icon("lightbulb") + "<b>Ya está</b><p>El conteo quedó en el historial. No se anula ni se vuelve a abrir: si algo quedó mal, se corrige con «Hay N» en Stock.</p></div>"; FB2.iconize(s); return; }
    var bigs = diffs.filter(function (d) { return DEP.big(d.expected, d.counted); }).length;
    s.innerHTML = '<section class="card"><div class="card-h">' + icon("clipboard-task") + '<h3>Al cerrar</h3></div><div class="dp-card-b"><dl class="dp-kv"><dt>Cambian de stock</dt><dd>' + (n + R.first.length) + "</dd><dt>Diferencias</dt><dd>" + diffs.length + "</dd><dt>Pasan a 0</dt><dd>" + z + "</dd><dt>Primer número</dt><dd>" + R.first.length + "</dd><dt>Van a las anomalías</dt><dd>" + (bigs + R.found.length) + "</dd></dl>" +
      (bigs ? '<p class="hint">' + bigs + " diferencias grandes: conviene recontarlas antes. Si se cierra igual, van a las anomalías.</p>" : "") +
      '<button class="btn primary lg rg-go cr-go" data-key="C" data-net>' + icon("checkmark-circle") + "Cerrar: " + diffs.length + " diferencias" + (z ? ", " + z + " pasa" + (z > 1 ? "n" : "") + " a 0" : "") + "</button></div></section>" +
      '<div class="coach">' + icon("keyboard") + "<b>Con el teclado</b><p>↑ ↓ recorren · Enter en una diferencia la vuelve a contar · ← → eligen en un no contado · Alt + C cierra.</p></div>";
    FB2.iconize(s); FB2.$(".cr-go", s).onclick = function (e) { close(e.currentTarget); };
  }
  function close(btn) {
    FB2.busy(btn, { label: "Cerrando el conteo: aplicando " + (diffs.length + zeros()) + " cambios de stock…", ms: 1800, steps: true }).then(function () {
      if (C === "fail" && !failed) { failed = true; draw(); return; }
      done = true; draw();
    });
  }
  function result() {
    return '<div class="dp-band">' + icon("checkmark-circle", "ic-24") + '<b class="big">Conteo cerrado</b><span class="t2">' + esc(sec.name) + " · " + (diffs.length + zeros() + R.first.length) + " stocks cambiaron · " + (diffs.filter(function (d) { return DEP.big(d.expected, d.counted); }).length + R.found.length) + " anomalías se sumaron</span></div>" +
      '<div style="display:flex;gap:8px"><button class="btn primary" data-go="counts">' + icon("number-symbol") + 'Volver a «Para contar»</button><button class="btn" data-go="count-history">' + icon("history") + "Ver en el historial</button></div>";
  }
  function onKey(e) {
    var rs = FB2.$$(".dp-row", F.page), m = FB2.marked(), i = rs.indexOf(m);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (!rs.length) return false; var n = rs[i < 0 ? 0 : Math.max(0, Math.min(rs.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]; FB2.setMark(n); n.scrollIntoView({ block: "nearest" }); return true; }
    if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && m && m.dataset.m != null) { var k = +m.dataset.m; missing[k].none = e.key === "ArrowRight"; draw(); FB2.setMark(FB2.$$("[data-m]")[k]); return true; }
    if (e.key === "Enter" && m && m.dataset.d != null) { FB2.go("count"); return true; }
    return false;
  }
})();
