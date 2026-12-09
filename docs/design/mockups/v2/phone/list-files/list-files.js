/* Versión 2 · Administración → Archivos de listas en el celular (06 · pantalla 3, R10). Cuánto ocupan contra el
   tope y cada archivo, del más viejo al más nuevo; al tocar uno, «Bajar» y «Borrar» (con «Deshacer»). */
(function () {
  "use strict";
  var A = FB2.adm, icon = FB2.icon, esc = FB2.esc;
  var F;

  FB2.screen({
    id: "list-files", part: "more", tab: "list-files", tabs: A.tabs(), title: "Archivos de listas", phoneTitle: "Archivos", icon: "storage",
    perm: "Ver costos", permWhat: "ver los archivos de las listas",
    cases: [["near", "Cerca del tope"], ["empty", "No hay archivos guardados"]],
    render: function (f) { F = f; draw(); }
  });
  function mb(n) { return String(n).replace(".", ",") + " MB"; }
  function draw() {
    var t = Math.round(A.FILES.reduce(function (a, f) { return a + f.mb; }, 0) * 10) / 10, pct = t / A.STORE_MAX;
    var html = '<section class="pf-use' + (FB2.offline() ? " net-gray" : "") + '"><div class="pf-big"><b class="num">' + mb(t) + "</b><span>de " + A.STORE_MAX + ' MB</span></div><div class="bb-meter"><i class="' + (pct >= 0.9 ? "warn" : "") + '" style="width:' + Math.min(100, pct * 100) + '%"></i></div>' +
      (pct >= 0.9 ? '<span class="pf-warn">' + icon("warning", "ic-16") + "Cerca del tope: se borran los más viejos</span>" : "") + "</section>";
    if (!A.FILES.length) html += '<div class="empty"><div class="art">' + icon("storage") + "</div><h3>No hay archivos guardados</h3></div>";
    else html += '<div class="p-list' + (FB2.offline() ? " net-gray" : "") + '">' + A.FILES.map(function (f) {
      var st = A.STATUS[f.status], ext = f.file.split(".").pop().toLowerCase();
      return '<button class="p-row pf-row" data-f="' + f.id + '"><span class="lf-ext ' + ext + '">' + ext.toUpperCase() + '</span><span class="grow"><span class="t1">' + esc(f.sup) + " · " + esc(f.list.replace("Lista del ", "")) + '</span><span class="t2">' + esc(f.file) + '</span><span class="pf-meta"><span class="tag ' + st[1] + '">' + st[0] + "</span><span class=\"t2\">" + esc(f.at) + '</span></span></span><b class="num pf-mb">' + mb(f.mb) + "</b></button>";
    }).join("") + "</div>";
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$$("[data-f]", F.page).forEach(function (b) { b.onclick = function () { rowMenu(A.FILES.filter(function (x) { return x.id === b.dataset.f; })[0]); }; });
  }
  function rowMenu(f) {
    var busy = f.status === "reading" || f.status === "applying";
    FB2.menu(null, [{ head: f.file },
      { label: "Bajar", icon: "arrow-download", net: true, act: function () { FB2.toast("Bajando " + mb(f.mb)); } },
      { label: "Borrar", icon: "delete", danger: true, perm: "Cambiar los ajustes", net: true, disabled: busy, why: busy ? "Se está leyendo" : null, act: function () {
        var i = A.FILES.indexOf(f); A.FILES.splice(i, 1); draw();
        FB2.toast("Borrado: " + mb(f.mb) + " libres", { ms: 5000, undo: function () { A.FILES.splice(i, 0, f); draw(); } });
      } }]);
  }
})();
