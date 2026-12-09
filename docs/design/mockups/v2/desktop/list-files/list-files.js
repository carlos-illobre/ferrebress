/* Versión 2 · Administración → Archivos de listas en la computadora (06 · pantalla 3, R10). Arriba, cuánto ocupan
   entre todos contra el tope (R8.6), con la parte de cada proveedor; debajo, cada archivo del más viejo al más nuevo.
   «Bajar» y «Borrar» en el «…» de cada uno (Alt + . sobre el marcado); borrar tiene «Deshacer» y no se puede con la
   lista que se está leyendo o aplicando. A la derecha, qué se guarda y cuándo se borra solo. */
(function () {
  "use strict";
  var A = FB2.adm, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, sel = null;
  var del = function () { return FB2.can("Cambiar los ajustes"); };

  FB2.screen({
    id: "list-files", part: "more", tab: "list-files", tabs: A.tabs(), title: "Archivos de listas", icon: "storage",
    sub: "Los archivos de las listas de precios que se guardan, cuánto ocupan y de qué proveedor son.",
    perm: "Ver costos", permWhat: "ver los archivos de las listas",
    cases: [["near", "Cerca del tope"], ["empty", "No hay archivos guardados"]],
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function total() { return Math.round(A.FILES.reduce(function (a, f) { return a + f.mb; }, 0) * 10) / 10; }
  function mb(n) { return String(n).replace(".", ",") + " MB"; }
  function build() {
    F.page.classList.add("noscroll");
    F.page.innerHTML = '<div class="lf' + (FB2.offline() ? " net-gray" : "") + '"><section class="card lf-main"><div class="lf-use"></div><div class="grid-h lf-row"><span></span><span>Archivo</span><span>Proveedor y lista</span><span>Estado</span><span>Se subió</span><span class="r">Ocupa</span><span></span></div><div class="lf-rows scroll-thin" data-list></div></section>' +
      '<aside class="lf-aside"><div class="coach">' + icon("lightbulb") + "<b>¿Para qué se guardan?</b><p>Para ver después qué trajo cada lista y probar un lector nuevo con listas reales. No hace falta borrarlos a mano: el sistema se ocupa solo.</p></div>" +
      '<div class="card lf-card"><h3>' + icon("arrow-sync", "ic-16") + "Se borran solos</h3><ul><li>Al pasar los <b>" + A.STORE_MAX + " MB</b>, los más viejos. El más nuevo queda siempre.</li><li>El de una lista que <b>nunca se aplicó</b>, a los <b>" + A.setting("never").value + " días</b>.</li></ul>" +
      '<button class="link" data-go="administration">Cambiar los topes en Ajustes → Listas de precios</button></div>' +
      (del() ? "" : '<div class="msgbar warn">' + icon("lock-closed") + '<span class="grow">Para borrar uno hace falta «Cambiar los ajustes».</span></div>') + "</aside></div>";
    FB2.iconize(F.page); FB2.wireGo(F.page);
    draw();
  }
  function draw() {
    var t = total(), pct = t / A.STORE_MAX, use = F.page.querySelector(".lf-use");
    var bySup = {}; A.FILES.forEach(function (f) { bySup[f.sup] = (bySup[f.sup] || 0) + f.mb; });
    var sups = Object.keys(bySup).sort(function (a, b) { return bySup[b] - bySup[a]; });
    var shades = ["#0F6CBD", "#2886DE", "#479EF5", "#77B7F7", "#9CCBF5", "#B4D6FA", "#CFE4FA", "#DCEBFB", "#E6F0FC", "#EEF5FD"];
    use.innerHTML = '<div class="lf-uh"><div><span class="hint">Entre todos los archivos</span><div class="lf-big">' + mb(t) + ' <span>de ' + A.STORE_MAX + " MB</span></div></div>" +
      (pct >= 0.9 ? '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>Cerca del tope.</b> Al pasarlo se borran los más viejos.</span></div>' : '<span class="tag ok">' + icon("checkmark-circle") + Math.round(pct * 100) + " % usado</span>") + "</div>" +
      '<div class="bb-meter lf-meter" title="' + mb(t) + " de " + A.STORE_MAX + ' MB">' + sups.map(function (s, i) { return '<i style="width:' + (bySup[s] / A.STORE_MAX * 100) + "%;background:" + shades[i % shades.length] + '" title="' + esc(s) + ": " + mb(Math.round(bySup[s] * 10) / 10) + '"></i>'; }).join("") + "</div>" +
      '<div class="lf-legend">' + sups.slice(0, 5).map(function (s, i) { return '<span><i style="background:' + shades[i] + '"></i>' + esc(s) + " · " + mb(Math.round(bySup[s] * 10) / 10) + "</span>"; }).join("") + (sups.length > 5 ? '<span class="hint">y ' + (sups.length - 5) + " más</span>" : "") + "</div>";
    var rows = F.page.querySelector(".lf-rows");
    if (!A.FILES.length) { rows.innerHTML = '<div class="empty"><div class="art">' + icon("storage") + "</div><h3>No hay archivos guardados</h3><p>Cada lista que se sube guarda su archivo acá. Se sube desde Catálogo → Listas.</p><button class=\"btn\" data-go=\"price-lists\">Ir a Listas</button></div>"; FB2.iconize(rows); FB2.wireGo(rows); return; }
    rows.innerHTML = A.FILES.map(function (f) {
      var st = A.STATUS[f.status], ext = f.file.split(".").pop().toLowerCase();
      return '<div class="row lf-row' + (f.id === sel ? " sel" : "") + '" data-row data-f="' + f.id + '"><span class="lf-ext ' + ext + '">' + ext.toUpperCase() + '</span><span class="lf-n"><b>' + esc(f.file) + '</b><span class="hint">' + esc(f.by) + "</span></span>" +
        '<span class="lf-n"><b>' + esc(f.sup) + '</b><span class="hint">' + esc(f.list) + '</span></span><span><span class="tag ' + st[1] + '">' + st[0] + "</span></span><span class=\"hint\">" + esc(f.at) + '</span><b class="r num">' + mb(f.mb) + "</b>" +
        '<button class="dots-btn" data-dots="row" aria-label="Más acciones del archivo" title="Bajar y borrar (Alt + .)">' + icon("more-horizontal") + "</button></div>";
    }).join("");
    FB2.iconize(rows);
    FB2.$$(".lf-row[data-f]", rows).forEach(function (r) {
      r.onclick = function (e) { sel = r.dataset.f; FB2.$$(".lf-row", rows).forEach(function (x) { x.classList.toggle("sel", x === r); }); if (e.target.closest("[data-dots]")) rowMenu(r); };
    });
  }
  function rowMenu(r) {
    var f = A.FILES.filter(function (x) { return x.id === r.dataset.f; })[0], busy = f.status === "reading" || f.status === "applying";
    FB2.menu(r.querySelector("[data-dots]"), [
      { label: "Bajar el archivo", icon: "arrow-download", key: "B", net: true, act: function () { FB2.toast("Bajando «" + esc(f.file) + "» (" + mb(f.mb) + ")."); } },
      { label: "Borrar", icon: "delete", key: "R", danger: true, perm: "Cambiar los ajustes", net: true, disabled: busy, why: busy ? "La lista se está " + (f.status === "reading" ? "leyendo" : "aplicando") : null, act: function () { remove(f); } }]);
  }
  function remove(f) {
    var i = A.FILES.indexOf(f); A.FILES.splice(i, 1); sel = null; draw();
    FB2.toast("Se borró «" + esc(f.file) + "»: se liberaron " + mb(f.mb) + ".", { ms: 5000, undo: function () { A.FILES.splice(i, 0, f); draw(); } });
  }
  function onKey(e) {
    if (e.key === "Enter") { var m = FB2.marked(); if (m && m.dataset.f) { rowMenu(m); return true; } }
    return false;
  }
})();
