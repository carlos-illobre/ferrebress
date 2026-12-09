/* Versión 2 · Administración → Lectores en la computadora (08 · pantalla 5, R5.8). Cada proveedor con sus lectores:
   de dónde salió cada uno, desde cuándo existe, qué lista leyó por última vez y si está activo. Se busca por
   proveedor (Alt + B) y se filtra por estado. Activar y desactivar, con «Deshacer», con «Cambiar los ajustes»; Enter
   sobre el marcado lo cambia. En el «…» del lector, lo conversado con la IA (con «Ver costos») y, si todavía no tiene
   proveedor, «Elegir el proveedor» (R5.1). */
(function () {
  "use strict";
  var A = FB2.adm, R = A.readerAct, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, q = "", show = "all";
  var edit = function () { return FB2.can("Cambiar los ajustes") && FB2.netOk(false); };

  FB2.screen({
    id: "readers", part: "more", tab: "readers", tabs: A.tabs(), title: "Lectores", icon: "table",
    sub: "Cada lector sabe leer un formato de planilla. Uno nuevo vale desde la planilla siguiente.",
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function count() { var n = { all: 0, on: 0, off: 0, trial: 0 }; A.READERS.forEach(function (g) { g.items.forEach(function (r) { n.all++; n[r.trial ? "trial" : r.on ? "on" : "off"]++; }); }); return n; }
  function build() {
    F.page.classList.add("noscroll");
    var n = count();
    F.page.innerHTML = '<div class="rd' + (FB2.offline() ? " net-gray" : "") + '"><section class="card rd-main"><div class="rd-top"><div class="input rd-q" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá por proveedor" autocomplete="off" value="' + esc(q) + '"></div>' +
      '<div class="seg" role="radiogroup" aria-label="Mostrar">' + [["all", "Todos", n.all], ["on", "Activos", n.on], ["trial", "A prueba", n.trial], ["off", "Desactivados", n.off]].map(function (s) { return '<button role="radio" aria-checked="' + (show === s[0]) + '" data-show="' + s[0] + '">' + s[1] + ' <span class="rd-n">' + s[2] + "</span></button>"; }).join("") + "</div></div>" +
      '<div class="grid-h rd-row"><span>Lector</span><span>De dónde salió</span><span>Existe desde</span><span>Última lista que leyó</span><span>Activo</span><span></span></div><div class="rd-rows scroll-thin" data-list></div></section>' +
      '<aside class="rd-aside scroll-thin">' + A.permNote("Cambiar los ajustes") +
      '<div class="coach">' + icon("lightbulb") + "<b>¿Cuándo desactivar uno?</b><p>Si un lector lee mal (toma mal una columna, se saltea ofertas), desactivalo: desde la planilla siguiente se prueban los otros. Un lector no se edita; un formato nuevo es un lector nuevo, y los viejos quedan por si el proveedor vuelve a usarlos.</p></div>" +
      '<div class="card rd-card"><h3>' + icon("info", "ic-16") + "De dónde sale cada uno</h3>" +
      ["dev", "auto", "ai"].map(function (k) { var o = A.ORIGIN[k]; return '<div class="rd-o"><span class="bb-origin ' + k + '">' + icon(o[2]) + o[1] + "</span><span class=\"hint\">" + ({ dev: "Llega con una versión de la aplicación. Si todavía no sabe de qué proveedor es, se prueba con todas las listas.", auto: "Lo armó el sistema solo, mirando los encabezados de la planilla.", ai: "Lo escribió la IA. Lo conversado queda guardado con él." })[k] + "</span></div>"; }).join("") + "</div>" +
      '<div class="card rd-card"><h3>' + icon("flash", "ic-16") + 'A prueba</h3><p class="hint">La primera lista de un lector nuevo se revisa antes: «Lector nuevo: revisala». Si se aplica, queda activo; si se descarta, se descarta con ella.</p></div></aside></div>';
    FB2.iconize(F.page);
    var inp = F.page.querySelector("#q");
    inp.oninput = function () { q = inp.value; draw(); };
    FB2.$$("[data-show]", F.page).forEach(function (b) { b.onclick = function () { show = b.dataset.show; FB2.$$("[data-show]", F.page).forEach(function (x) { x.setAttribute("aria-checked", x === b); }); draw(); }; });
    draw();
  }
  function match(r) { return show === "all" || (show === "trial" ? r.trial : show === "on" ? r.on && !r.trial : !r.on); }
  function draw(keep) {
    var rows = F.page.querySelector(".rd-rows"), qq = q.trim().toLowerCase(), dis = edit() ? "" : " disabled";
    var groups = A.READERS.filter(function (g) { return !qq || (g.sup || "sin proveedor").toLowerCase().indexOf(qq) >= 0; })
      .map(function (g) { return { g: g, items: g.items.filter(match) }; }).filter(function (x) { return x.items.length; });
    if (!groups.length) { rows.innerHTML = '<div class="empty"><div class="art">' + icon("search") + "</div><h3>No hay lectores con eso</h3><p>Probá con otro proveedor o mostrá todos.</p><button class=\"btn\" data-a=\"clear\">Mostrar todos</button></div>"; FB2.iconize(rows); rows.querySelector("[data-a]").onclick = function () { q = ""; show = "all"; build(); }; return; }
    rows.innerHTML = groups.map(function (x) {
      var g = x.g;
      return '<div class="rd-gh' + (g.sup ? "" : " nosup") + '"><b>' + (g.sup ? esc(g.sup) : "Sin proveedor todavía") + "</b>" + (g.gone ? '<span class="tag">Proveedor borrado</span>' : "") +
        (g.sup ? '<span class="hint">' + g.items.length + (g.items.length === 1 ? " lector" : " lectores") + "</span>" : '<span class="hint">Llegó con la aplicación: se prueba con todas las listas hasta que se aplique una suya o se le elija el proveedor.</span>') +
        (g.note ? '<span class="rd-note">' + icon("warning", "ic-16") + esc(g.note) + "</span>" : "") + "</div>" +
        x.items.map(function (r) {
          var o = A.ORIGIN[r.origin], st = R.status(r);
          return '<div class="row rd-row' + (r.on ? "" : " off") + '" data-row data-r="' + r.id + '"><span class="rd-n"><b>' + esc(r.name) + "</b>" +
            (r.trial ? '<span class="rd-trial">' + icon("flash", "ic-16") + "Lector nuevo: revisá la lista del 6/12</span>" : !r.on ? '<span class="hint">Lo desactivó ' + esc(r.offBy) + (r.offWhy ? ": «" + esc(r.offWhy) + "»" : "") + "</span>" : "") + "</span>" +
            '<span><span class="bb-origin ' + r.origin + '" title="' + o[0] + '">' + icon(o[2]) + o[1] + "</span></span>" +
            '<span class="hint">' + esc(r.since) + '</span><span class="rd-last">' + esc(r.last) + "</span>" +
            (r.trial ? '<span class="tag warn">' + st[0] + "</span>" : '<label class="switch"><input type="checkbox" data-sw="' + r.id + '"' + (r.on ? " checked" : "") + dis + ' aria-label="' + esc(r.name) + ' activo"></label>') +
            '<button class="dots-btn" data-dots="row" aria-label="Más acciones del lector" title="Más (Alt + .)">' + icon("more-horizontal") + "</button></div>";
        }).join("");
    }).join("");
    FB2.iconize(rows);
    FB2.$$("[data-sw]", rows).forEach(function (s) { s.onchange = function () { R.toggle(R.find(s.dataset.sw).r, function () { draw(s.dataset.sw); }); }; });
    FB2.$$(".rd-row", rows).forEach(function (row) { row.querySelector("[data-dots]").onclick = function (e) { e.stopPropagation(); FB2.setMark(row); rowMenu(row); }; });
    if (keep) { var m = rows.querySelector('[data-r="' + keep + '"]'); if (m) FB2.setMark(m); }
  }
  function rowMenu(row) {
    var x = R.find(row.dataset.r), r = x.r, anchor = row.querySelector("[data-dots]");
    var redraw = function (id) { build(); var m = F.page.querySelector('[data-r="' + id + '"]'); if (m) FB2.setMark(m); };
    FB2.menu(anchor, [
      { label: r.on ? "Desactivar" : "Activar", icon: r.on ? "pause-circle" : "checkmark-circle", key: "A", perm: "Cambiar los ajustes", net: true, disabled: !!r.trial, why: r.trial ? "Se activa si se aplica su lista" : null, act: function () { R.toggle(r, function () { draw(r.id); }); } },
      { label: "Lo conversado con la IA", icon: "chat", key: "C", perm: "Ver costos", disabled: r.origin !== "ai", why: r.origin !== "ai" ? "No lo escribió la IA" : null, act: function () { R.chat(r); } },
      { label: "Elegir el proveedor", icon: "vehicle-truck", key: "P", perm: "Cambiar los ajustes", net: true, disabled: !!x.g.sup, why: x.g.sup ? "Ya es de " + x.g.sup : null, act: function () { R.pickSup(r, anchor, redraw); } }]);
  }
  function onKey(e) {
    var m = FB2.marked();
    if (e.key === "Enter" && m && m.dataset.r && document.activeElement.id !== "q") {
      var r = R.find(m.dataset.r).r;
      if (edit()) R.toggle(r, function () { draw(r.id); }); else FB2.toast("Para activar o desactivar hace falta «Cambiar los ajustes».", { kind: "warn" });
      return true;
    }
    return false;
  }
})();
