/* Más → Administración → Lectores (08 · pantalla 5, R5.8, R10.10): los lectores de cada proveedor,
   de dónde salió cada uno, desde cuándo, qué lista leyó por última vez y si está activo. Se busca
   por proveedor. Con «Cambiar los ajustes» se desactiva y se vuelve a activar, con «Deshacer». De un
   lector generado por IA, lo conversado, con «Ver costos». */
(function () {
  "use strict";
  var FB, $, $$, esc;
  var q0 = new URLSearchParams(location.search);
  var ORIGIN = {
    dev: ["De un programador", "code", ""],
    auto: ["Automático", "zap", "pine"],
    ai: ["Generado por IA", "sparkles", "urgent"]
  };
  var R = q0.get("readers") === "empty" ? [] : [
    { id: "r1", sup: "Bulonera Centro", name: "Planilla «BC» con hoja por rubro", origin: "dev", since: "12/03/2026", last: "Lista del 05/12", on: true },
    { id: "r2", sup: "Eléctrica Norte", name: "Excel con columnas Código, Detalle y Precio", origin: "auto", since: "02/09/2026", last: "Lista 2025-11 · 10/11", on: true },
    { id: "r3", sup: "Ferretera Mayorista", name: "CSV con precio con y sin IVA", origin: "ai", since: "14/10/2026", last: "Lista del 07/12", on: true, chat: true, cost: 0.42, tries: 2 },
    { id: "r4", sup: "Ferretera Mayorista", name: "CSV de una sola columna de precio", origin: "ai", since: "03/06/2026", last: "Lista de septiembre · 09/09", on: false, replacedBy: "r3", chat: true, cost: 0.18, tries: 1 },
    { id: "r5", sup: "Herramientas Delta", name: "PDF con tabla por marca", origin: "ai", since: "25/11/2026", last: "Lista diciembre · 25/11 (se descartó)", on: true, chat: false, cost: 0.31, tries: 3, firstPending: true },
    { id: "r6", sup: "Pinturería Sur", name: "Excel con precio por litro y por lata", origin: "dev", since: "12/03/2026", last: "Lista noviembre · 03/11", on: true },
    { id: "r7", sup: "Pinturería Sur", name: "Excel de colores a pedido", origin: "auto", since: "21/07/2026", last: "Lista de colores · 21/07", on: false },
    { id: "r8", sup: "Sanitarios Oeste", name: "Planilla con precio en dólares", origin: "auto", since: "18/08/2026", last: "Ninguna: la última no la reconoció", on: true },
    { id: "r9", sup: null, name: "Planilla con códigos de barra y bultos", origin: "dev", since: "01/12/2026", last: "Todavía ninguna", on: true }
  ];
  var CHAT = [
    ["ai", "La IA", "En la planilla hay dos columnas de precio: «P. LISTA» y «P. FINAL». ¿Cuál es el costo de la ferretería?"],
    ["me", "Marcos Paz", "P. LISTA es sin IVA. P. FINAL ya trae el IVA, no lo uses."],
    ["ai", "La IA", "Entendido. Las filas que empiezan con «***» parecen títulos de rubro, no productos. ¿Las salteo?"],
    ["me", "Marcos Paz", "Sí, son títulos."],
    ["event", "", "Intento 1 de 3: no pasó la comprobación (14 filas con el precio en la columna equivocada)"],
    ["event", "", "Intento 2 de 3: pasó la comprobación · 1.312 filas leídas"]
  ];
  var S = { q: "", cur: null };

  function supName(r) { return r.sup || "Sin proveedor todavía"; }
  function rows() {
    var q = S.q.trim().toLowerCase();
    var list = R.filter(function (r) { return !q || supName(r).toLowerCase().indexOf(q) >= 0; });
    var groups = {};
    list.forEach(function (r) { (groups[supName(r)] = groups[supName(r)] || []).push(r); });
    return Object.keys(groups).sort(function (a, b) { if (a === "Sin proveedor todavía") return 1; if (b === "Sin proveedor todavía") return -1; return a.localeCompare(b, "es"); }).map(function (k) { return [k, groups[k]]; });
  }
  function render() {
    var g = rows(), wrap = $(".rd-wrap"), canEdit = FB.can("changeSettings");
    if (!R.length) { wrap.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("scan-text", "icon-l") + '</div><div class="t-section">Todavía no hay lectores <button class="help-q" data-help="Se suman solos al subir listas: el automático, los que escribe la IA y los que trae una versión nueva." aria-label="Por qué está vacía">?</button></div></div>'; renderPane(); return; }
    if (!g.length) { wrap.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("search", "icon-l") + '</div><div class="t-section">Ningún proveedor con «' + esc(S.q) + '»</div><button class="btn btn-soft" data-act="clear">Sacar la búsqueda</button></div>'; renderPane(); return; }
    wrap.innerHTML = '<table class="table"><thead><tr><th>Lector</th><th style="width:166px">De dónde salió</th><th style="width:102px">Desde</th><th style="width:150px">Última lista que leyó</th><th style="width:72px">Activo</th></tr></thead><tbody>' +
      g.map(function (grp) {
        var on = grp[1].filter(function (r) { return r.on; }).length;
        return '<tr class="group"><td colspan="5">' + (grp[0] === "Sin proveedor todavía" ? FB.icon("circle-help", "icon-s") + " " : "") + esc(grp[0]) + '<span class="t-detail" style="display:inline">' + grp[1].length + (grp[1].length === 1 ? " lector" : " lectores") + " · " + on + (on === 1 ? " activo" : " activos") + (grp[0] === "Sin proveedor todavía" ? " · queda asociado al aplicar la primera lista que reconozca" : "") + "</span></td></tr>" +
          grp[1].map(function (r) {
            var o = ORIGIN[r.origin];
            return '<tr data-row data-id="' + r.id + '" class="' + (r.on ? "" : "is-off") + '"><td><span class="t-row">' + esc(r.name) + '</span>' + (r.replacedBy ? '<span class="t-detail">Lo reemplazó el corregido del 14/10</span>' : r.firstPending ? '<span class="t-detail">Su primera lista se descartó: la próxima también espera revisión</span>' : "") + "</td>" +
              '<td><span class="pill ' + o[2] + ' origin">' + FB.icon(o[1], "icon-s") + o[0] + "</span></td>" +
              '<td class="t-detail">' + r.since + "</td>" +
              '<td class="t-detail">' + esc(r.last) + "</td>" +
              '<td><span class="switch-cell"><button class="switch' + (r.on ? " is-on" : "") + '" role="switch" aria-checked="' + r.on + '" aria-label="' + (r.on ? "Desactivar" : "Activar") + " " + esc(r.name) + '" data-act="toggle" data-id="' + r.id + '"' + (canEdit ? "" : " disabled") + "></button></span></td></tr>";
          }).join("");
      }).join("") + "</tbody></table>";
    ctx = FB.list(wrap, { rows: "tr[data-row]" });
    if (S.cur) { var tr = $('tr[data-id="' + S.cur + '"]'); if (tr) FB.mark(tr, ctx); }
    renderPane();
  }
  var ctx;
  function renderPane(anim) {
    var pane = $(".detail-pane"), r = R.filter(function (x) { return x.id === S.cur; })[0];
    if (!r) { pane.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("scan-text", "icon-l") + '</div><div class="t-section">Elegí un lector</div></div>'; return; }
    var o = ORIGIN[r.origin], canEdit = FB.can("changeSettings"), cost = FB.can("seeCosts");
    // 08 · R5.1, R5.8: el de un programador que todavía no tiene proveedor: «Elegir el proveedor», en «Otras cosas» del lector
    var pick = !r.sup && canEdit ? ' <button class="btn sm btn-plain" data-act="pick-sup" data-id="' + r.id + '" data-dots-item>Elegir el proveedor</button>' : "";
    var body = '<div class="dp-section"><div class="t-label">Proveedor</div><div class="t-body">' + esc(supName(r)) + pick + "</div></div>" +
      '<div class="dp-section"><div class="t-label">Estado</div><div class="t-body">' + (r.on ? '<span class="pill success">Activo</span>' : '<span class="pill">Desactivado</span>') + ' <button class="help-q" data-help="' + (r.on ? "Se prueba con cada planilla de este proveedor." : "No se usa desde la planilla siguiente.") + ' Un lector no se edita: un formato nuevo es un lector nuevo." data-help-title="Estado" aria-label="Qué es">?</button></div></div>' +
      '<div class="dp-section"><div class="t-label">Última lista que leyó</div><div class="t-body">' + esc(r.last) + "</div></div>";
    if (r.origin === "ai" && FB.ext.installed("ai-readers")) {
      if (!cost) body += '<div class="dp-section"><div class="t-label">Lo conversado con la IA</div><div class="t-detail">' + FB.icon("lock", "icon-s") + " Se ve con «Ver costos».</div></div>";
      else if (!r.chat) body += '<div class="dp-section"><div class="t-label">Lo conversado con la IA</div><div class="t-detail">La IA lo escribió sin preguntar nada, en ' + r.tries + " intentos · costó US$ " + r.cost.toFixed(2).replace(".", ",") + ".</div></div>";
      else body += '<details class="disclosure dp-chat"><summary>Lo conversado con la IA<span class="sum-val">' + r.tries + " de 3 intentos · US$ " + r.cost.toFixed(2).replace(".", ",") + '</span></summary><div class="disclosure-body"><div class="quieter" style="margin-bottom:8px">Por qué lee como lee</div><div class="thread">' + CHAT.map(function (m) {
        if (m[0] === "event") return '<div class="event">' + FB.icon("info", "icon-s") + esc(m[2]) + "</div>";
        return '<div class="msg' + (m[0] === "me" ? " mine" : "") + '"><div class="who">' + (m[0] === "ai" ? FB.icon("sparkles", "icon-s") + " " : "") + esc(m[1]) + '</div><div class="bubble">' + esc(m[2]) + "</div></div>";
      }).join("") + "</div></div></details>";
    }
    pane.innerHTML = '<div class="dp-head' + (anim ? " dp-swap" : "") + '"><span class="type-ico lg ' + (r.origin === "ai" ? "amber" : r.origin === "auto" ? "pine" : "") + '">' + FB.icon(o[1], "icon") + '</span><div style="flex:1;min-width:0"><div class="t-row">' + esc(r.name) + '</div><div class="t-detail">' + o[0] + " · desde el " + r.since + "</div></div></div>" +
      '<div class="dp-body' + (anim ? " dp-swap" : "") + '">' + body + "</div>" +
      (canEdit ? '<div class="dp-foot"><button class="btn ' + (r.on ? "btn-soft" : "btn-primary") + '" data-act="toggle" data-id="' + r.id + '" data-key="D">' + FB.icon(r.on ? "circle-pause" : "circle-play", "icon-s") + (r.on ? "Desactivar" : "Activar") + '</button><span class="quieter">Vale desde la planilla siguiente</span></div>'
        : '<div class="dp-foot"><span class="t-detail">' + FB.icon("lock", "icon-s") + " Pide «Cambiar los ajustes»</span></div>");
  }
  function toggle(id, quiet) {
    var r = R.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    r.on = !r.on; S.cur = id; render();
    if (!quiet) FB.toast((r.on ? "Activaste" : "Desactivaste") + " «" + esc(r.name) + "», de " + esc(supName(r)) + ". Vale desde la planilla siguiente", { undo: function () { toggle(id, true); } });
  }
  var SUPS = ["Bulonera Centro", "Eléctrica Norte", "Ferretera Mayorista", "Herramientas Delta", "Pinturería Sur", "Sanitarios Oeste"];
  function pickSup(id, anchor) {
    var r = R.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    FB.dots(anchor, SUPS.map(function (name) { return { label: name, fn: function () {
      r.sup = name; S.cur = id; render();
      FB.toast("«" + esc(r.name) + "» queda de " + esc(name), { undo: function () { r.sup = null; render(); } });
    } }; }), { title: "El proveedor del lector" });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc;
    $(".readers").innerHTML = '<div class="split"><div class="list-col"><div class="rd-search"><label class="search"><i class="icon" data-icon="search"></i><input id="rd-q" data-key="B" placeholder="Buscá por proveedor" autocomplete="off" spellcheck="false"></label>' +
      '<span class="t-detail">' + R.length + " lectores · " + R.filter(function (r) { return r.on; }).length + " activos</span></div>" +
      '<div class="table-wrap rd-wrap"></div></div><aside class="detail-pane" aria-live="polite"></aside></div>';
    FB.decorate && FB.decorate($(".readers"));
    S.cur = q0.get("reader") || (R[2] ? R[2].id : null);
    render();
    $("#rd-q").addEventListener("input", function (e) { S.q = e.target.value; var vis = R.filter(function (r) { return supName(r).toLowerCase().indexOf(S.q.trim().toLowerCase()) >= 0; }); if (vis.length && !vis.some(function (r) { return r.id === S.cur; })) S.cur = vis[0].id; render(); });
    $("#rd-q").addEventListener("keydown", function (e) { if (e.key === "ArrowDown") { e.preventDefault(); var f = $("tr[data-row]"); if (f) { FB.mark(f, ctx); f.focus && f.focus(); } } });
    $(".readers").addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      if (b && b.dataset.act === "toggle") { e.stopPropagation(); toggle(b.dataset.id); return; }
      if (b && b.dataset.act === "pick-sup") { e.stopPropagation(); pickSup(b.dataset.id, b); return; }
      if (b && b.dataset.act === "clear") { S.q = ""; $("#rd-q").value = ""; render(); return; }
      var tr = e.target.closest("tr[data-row]"); if (tr && tr.dataset.id !== S.cur) { S.cur = tr.dataset.id; renderPane(true); }
    });
    var prev = FB.onMark;
    FB.onMark = function (el) { if (prev) prev.apply(this, arguments); if (el && el.matches && el.matches(".rd-wrap tr[data-row]") && el.dataset.id !== S.cur) { S.cur = el.dataset.id; renderPane(true); } };
    FB.addState({ id: "readers", label: "Lectores", value: q0.get("readers") || "some", options: [["some", "Nueve, de seis proveedores"], ["empty", "Ninguno todavía"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("readers", v); location.href = u.toString(); } });
  });
})();
