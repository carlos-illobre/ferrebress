/* Versión 2 · Revisar y cerrar, en el celular (16 · pantalla 5). Las diferencias primero, lo que coincide plegado, lo
   no contado con su elección y, abajo, el botón que dice lo que va a pasar. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, money = FB2.money, C = S["case"] || "";
  var R = DEP.REVIEW, costs = FB2.can("Ver costos"), F, failed = false, done = C === "done", open = false;
  var diffs = R.diffs.map(function (d) { return { pid: d.pid, counted: d.counted, expected: d.expected, by: d.by, diff: d.counted - d.expected }; }).sort(function (a, b) { return Math.abs(b.diff) - Math.abs(a.diff); });
  var missing = R.missing.map(function (id) { return { pid: id, none: false }; });
  FB2.screen({
    id: "count-review", part: "deposit", tab: "counts", icon: "clipboard-task", title: "Revisar", back: "count", noTabs: true, dock: true,
    perm: "Ajustar stock", permWhat: "cerrar un conteo",
    cases: [["fail", "Falla al cerrar"], ["done", "Cerrado"]],
    dots: function () { return [{ head: "Los no contados" }, { label: "Todos «No se contó»", icon: "subtract-circle", act: function () { missing.forEach(function (m) { m.none = false; }); draw(); } }, { label: "Todos «No hay ninguno»", icon: "dismiss-circle", act: function () { missing.forEach(function (m) { m.none = true; }); draw(); } }]; },
    render: function (fr) { F = fr; draw(); }
  });
  function zeros() { return missing.filter(function (x) { return x.none && DEP.P(x.pid).stock; }).length; }
  function draw() {
    if (done) { F.page.innerHTML = '<div class="rg-pbig">' + icon("checkmark-circle", "ic-48") + "<b>Conteo cerrado</b><span class=\"hint\">" + (diffs.length + zeros() + R.first.length) + " stocks cambiaron · " + (2 + R.found.length) + " anomalías</span></div>"; F.dock.innerHTML = '<button class="btn touch primary" data-go="counts">Volver a «Para contar»</button>'; FB2.iconize(F.page); FB2.wireGo(F.dock); return; }
    var z = zeros();
    F.page.innerHTML = (failed ? '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow">No se pudo cerrar. Sigue abierto.</span><button class="btn" data-a="retry">Reintentar</button></div>' : "") +
      '<p class="hint" style="margin:0 0 8px">' + esc(D.sector(R.sec).name) + " · " + R.people.map(function (p) { return p.split(" ")[0]; }).join(" y ") + "</p>" +
      '<div class="p-section">Diferencias</div><div class="p-list">' + diffs.map(function (d) { var p = DEP.P(d.pid), big = DEP.big(d.expected, d.counted);
        return '<button class="p-row dp-prow" data-go="count"><span class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2">Contado ' + d.counted + " · esperado " + d.expected + (costs ? " · " + money(Math.round((p.c || 0) * d.diff)) : "") + "</span>" + (big ? '<span class="dp-tags"><span class="tag bad">Recontar</span></span>' : "") + '</span><b class="num" style="color:' + (d.diff < 0 ? "var(--bad-fg)" : "inherit") + '">' + (d.diff > 0 ? "+" : "") + d.diff + "</b></button>"; }).join("") + "</div>" +
      '<div class="p-list" style="margin-top:12px"><button class="p-row dp-prow" data-a="fold"><span class="grow"><span class="t1">Coinciden</span><span class="t2">No cambian</span></span><b>' + R.same.length + "</b>" + icon(open ? "chevron-down" : "chevron-right", "dp-chev") + "</button>" + (open ? R.same.map(function (s) { return '<div class="p-row"><span class="grow">' + esc(DEP.P(s.pid).desc) + "</span><b>" + s.counted + "</b></div>"; }).join("") : "") + "</div>" +
      '<div class="p-section">Primer número</div><div class="p-list">' + R.first.map(function (s) { return '<div class="p-row"><span class="grow"><span class="t1">' + esc(DEP.P(s.pid).desc) + '</span><span class="t2">Estaba sin contar</span></span><b>' + s.counted + "</b></div>"; }).join("") + "</div>" +
      '<div class="p-section">No se contaron</div><div class="p-list">' + missing.map(function (x, i) { var p = DEP.P(x.pid); return '<div class="p-row" style="display:grid;gap:8px"><span class="t1">' + esc(p.desc) + ' <span class="hint">· hay ' + DEP.stockText(p) + '</span></span><div class="dp-seg rg-pseg" style="margin:0" data-m="' + i + '"><button role="radio" data-v="0" aria-checked="' + !x.none + '">No se contó</button><button role="radio" data-v="1" aria-checked="' + x.none + '">No hay ninguno</button></div></div>'; }).join("") + "</div>" +
      '<div class="p-section">Encontrado sin producto</div><div class="p-list">' + R.found.map(function (f) { return '<div class="p-row"><span class="grow"><span class="t1">' + esc(f.desc) + '</span><span class="t2">Va a las anomalías</span></span><b>' + f.qty + "</b></div>"; }).join("") + "</div>";
    FB2.iconize(F.page); FB2.wireGo(F.page);
    FB2.$("[data-a=fold]").onclick = function () { open = !open; draw(); };
    FB2.$$("[data-m]", F.page).forEach(function (g) { FB2.$$("[data-v]", g).forEach(function (b) { b.onclick = function () { missing[+g.dataset.m].none = b.dataset.v === "1"; draw(); }; }); });
    F.dock.innerHTML = '<button class="btn touch primary" data-net>' + icon("checkmark-circle", "ic-24") + "Cerrar: " + diffs.length + " dif." + (z ? ", " + z + " a 0" : "") + "</button>"; FB2.iconize(F.dock);
    var go = F.dock.firstChild; go.onclick = function () { close(go); };
    var rt = FB2.$("[data-a=retry]"); if (rt) rt.onclick = function () { close(go); };
  }
  function close(btn) { FB2.busy(btn, { label: "Cerrando…", ms: 1500, steps: true }).then(function () { if (C === "fail" && !failed) { failed = true; draw(); return; } done = true; draw(); }); }
})();
