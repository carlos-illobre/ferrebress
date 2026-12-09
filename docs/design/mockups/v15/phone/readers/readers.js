/* Más → Administración → Lectores en el celular (08 · pantalla 5, R5.8, R10.10): los lectores de cada
   proveedor, agrupados, con de dónde salió cada uno, desde cuándo, qué lista leyó por última vez y su
   interruptor. Se busca por proveedor, abajo. Tocar un lector abre su página (lo conversado con la
   IA, con «Ver costos»). Con «Cambiar los ajustes», activar y desactivar con «Deshacer».
   Los mismos datos que la computadora. Estados: ?readers=some|empty, ?reader=<id>. */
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

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<label class="search" for="rd-q"><i class="icon" data-icon="search"></i><input id="rd-q" placeholder="Buscá por proveedor" autocomplete="off" spellcheck="false" enterkeyhint="search"><button class="clear" data-act="clear-q" hidden aria-label="Borrar"><i class="icon-s" data-icon="x"></i></button></label>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<p class="t-detail rd-count" style="margin:0 4px 10px"></p><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function supName(r) { return r.sup || "Sin proveedor todavía"; }
  function byId(id) { return R.filter(function (x) { return x.id === id; })[0]; }
  function groups() {
    var q = S.q.trim().toLowerCase(), g = {};
    R.filter(function (r) { return !q || supName(r).toLowerCase().indexOf(q) >= 0; }).forEach(function (r) { (g[supName(r)] = g[supName(r)] || []).push(r); });
    return Object.keys(g).sort(function (a, b) { if (a === "Sin proveedor todavía") return 1; if (b === "Sin proveedor todavía") return -1; return a.localeCompare(b, "es"); }).map(function (k) { return [k, g[k]]; });
  }
  function originPill(r) { var o = ORIGIN[r.origin]; return '<span class="pill ' + o[2] + '">' + FB.icon(o[1], "icon-s") + o[0] + "</span>"; }
  function render() {
    var g = groups(), box = $("[data-list]"), canEdit = FB.can("settings");
    $(".rd-count").textContent = R.length ? R.length + " lectores · " + R.filter(function (r) { return r.on; }).length + " activos" : "";
    if (!R.length) { box.innerHTML = '<div class="empty fade-in"><div class="badge">' + FB.icon("scan-text", "icon-xl") + '</div><div class="t-section">Todavía no hay lectores</div><p>Se suman solos al subir listas: el automático, los que escribe la IA y los de una versión nueva.</p></div>'; return; }
    if (!g.length) { box.innerHTML = '<div class="empty fade-in"><div class="badge">' + FB.icon("search", "icon-xl") + '</div><div class="t-section">Ningún proveedor con «' + esc(S.q) + '»</div><p>Se busca por el nombre del proveedor.</p><button class="btn btn-soft" data-act="clear-q">Sacar la búsqueda</button></div>'; FB.decorate(box); return; }
    box.innerHTML = g.map(function (grp) {
      var on = grp[1].filter(function (r) { return r.on; }).length, none = grp[0] === "Sin proveedor todavía";
      return '<div class="section-title">' + esc(grp[0]) + '<span class="spacer"></span><span class="t-detail">' + grp[1].length + (grp[1].length === 1 ? " lector" : " lectores") + " · " + on + (on === 1 ? " activo" : " activos") + "</span></div>" +
        (none ? '<p class="t-detail" style="margin:-4px 4px 8px">Queda asociado al aplicar la primera lista que reconozca.</p>' : "") +
        '<div class="list">' + grp[1].map(function (r) {
          return '<div class="item top rd-item' + (r.on ? "" : " is-off") + '" data-id="' + r.id + '" data-tap><span class="main"><span class="t-row">' + esc(r.name) + "</span>" +
            '<span class="meta">' + originPill(r) + "desde el " + r.since + "</span>" +
            '<span class="t-detail">Leyó: ' + esc(r.last) + "</span>" + (r.replacedBy ? '<span class="t-detail">Lo reemplazó el corregido del 14/10</span>' : r.firstPending ? '<span class="t-detail">Su primera lista se descartó: la próxima espera revisión</span>' : "") + "</span>" +
            '<button class="switch' + (r.on ? " is-on" : "") + '" role="switch" aria-checked="' + r.on + '" aria-label="' + (r.on ? "Desactivar" : "Activar") + " " + esc(r.name) + '" data-act="toggle" data-id="' + r.id + '"' + (canEdit ? "" : " disabled") + "></button></div>";
        }).join("") + "</div>";
    }).join("") + (canEdit ? "" : '<div class="notice" style="margin-top:12px">' + FB.icon("lock", "icon") + '<span class="grow">Activar o desactivar pide «Cambiar los ajustes».</span></div>');
    FB.decorate(box);
  }
  var page = null;
  function detailBody(r) {
    var o = ORIGIN[r.origin], cost = FB.can("viewCosts");
    var b = '<div class="row-flex" style="gap:12px;align-items:flex-start"><span class="type-ico ' + (r.origin === "ai" ? "amber" : r.origin === "auto" ? "pine" : "") + '" style="width:44px;height:44px;border-radius:13px">' + FB.icon(o[1], "icon") + '</span><div style="flex:1;min-width:0"><div class="t-title" style="font-size:20px;line-height:25px;font-weight:800">' + esc(r.name) + '</div><div class="t-detail">' + o[0] + " · desde el " + r.since + "</div></div></div>" +
      '<div class="card card-body"><dl class="facts stacked"><dt>Proveedor</dt><dd>' + esc(supName(r)) + (!r.sup && FB.can("settings") ? ' <button class="btn sm btn-soft" data-act="pick-sup" data-id="' + r.id + '" data-net>Elegir el proveedor</button>' : "") + "</dd><dt>Estado</dt><dd>" + (r.on ? "Activo: se prueba con cada planilla de este proveedor" : "Desactivado: no se usa desde la planilla siguiente") + "</dd><dt>Última lista que leyó</dt><dd>" + esc(r.last) + "</dd></dl></div>";
    if (r.origin === "ai" && FB.ext.installed("ai-readers")) {
      b += '<div class="section-title" style="margin-top:0">Lo conversado con la IA</div>';
      if (!cost) b += '<div class="notice">' + FB.icon("lock", "icon") + '<span class="grow">Se ve con «Ver costos»: muestra precios de la planilla.</span></div>';
      else if (!r.chat) b += '<p class="t-detail" style="margin:0 4px">La IA lo escribió sin preguntar nada, en ' + r.tries + " intentos · costó US$ " + r.cost.toFixed(2).replace(".", ",") + ".</p>";
      else b += '<p class="t-detail" style="margin:-6px 4px 0">Por qué lee como lee · ' + r.tries + " de 3 intentos · costó US$ " + r.cost.toFixed(2).replace(".", ",") + '</p><div class="thread">' + CHAT.map(function (m) {
        if (m[0] === "event") return '<div class="event">' + FB.icon("info", "icon-s") + "<span>" + esc(m[2]) + "</span></div>";
        return '<div class="msg' + (m[0] === "me" ? " mine" : "") + '"><div class="who">' + (m[0] === "ai" ? FB.icon("sparkles", "icon-s") : "") + esc(m[1]) + '</div><div class="bubble">' + esc(m[2]) + "</div></div>";
      }).join("") + "</div>";
    }
    return '<div class="stack-lg" style="padding-bottom:12px">' + b + "</div>";
  }
  function detailFoot(r) {
    if (!FB.can("settings")) return '<p class="t-detail" style="margin:0;text-align:center">Activar o desactivar pide «Cambiar los ajustes».</p>';
    return '<button class="btn ' + (r.on ? "btn-soft" : "btn-primary") + ' btn-block lg" style="width:100%" data-act="toggle" data-id="' + r.id + '" data-net>' + FB.icon(r.on ? "circle-pause" : "circle-play", "icon-s") + (r.on ? "Desactivar" : "Activar") + '</button><p class="t-detail" style="margin:6px 0 0;text-align:center">Vale desde la planilla siguiente</p>';
  }
  function openDetail(id) {
    var r = byId(id); if (!r) return;
    if (page) { page.body.innerHTML = detailBody(r); page.foot.innerHTML = detailFoot(r); FB.decorate(page.el); return; }
    page = FB.page({ title: "", back: "Lectores", body: detailBody(r), foot: detailFoot(r), onClose: function () { page = null; } });
    page.el.addEventListener("click", function (e) {
      var p = e.target.closest('[data-act="pick-sup"]'); if (p) { pickSup(p.dataset.id); return; }
      var b = e.target.closest('[data-act="toggle"]'); if (b) toggle(b.dataset.id);
    });
  }
  // 08 · R5.1, R5.8: el lector de un programador que todavía no tiene proveedor, con «Cambiar los ajustes»
  var SUPS = ["Bulonera Centro", "Eléctrica Norte", "Ferretera Mayorista", "Herramientas Delta", "Pinturería Sur", "Sanitarios Oeste"];
  function pickSup(id) {
    var r = byId(id); if (!r) return;
    FB.menu({ title: "El proveedor del lector", subtitle: esc(r.name), items: SUPS.map(function (name) { return { label: name, onClick: function () {
      r.sup = name; render(); if (page) openDetail(id);
      FB.toast("«" + esc(r.name) + "» queda de " + esc(name), { undo: function () { r.sup = null; render(); if (page) openDetail(id); } });
    } }; }) });
  }
  function toggle(id, quiet) {
    var r = byId(id); if (!r) return;
    r.on = !r.on; render(); if (page) openDetail(id);
    var row = $('.rd-item[data-id="' + id + '"]'); if (row) row.classList.add("flash-ok");
    if (!quiet) FB.toast((r.on ? "Activaste" : "Desactivaste") + " «" + esc(r.name) + "». Vale desde la planilla siguiente", { undo: function () { toggle(id, true); } });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc; main = $(".screen") || main;
    render();
    var q = $("#rd-q"), clr = $('.search [data-act="clear-q"]');
    function setQ(v) { S.q = v; q.value = v; clr.hidden = !v; render(); }
    q.addEventListener("input", function () { setQ(q.value); });
    document.addEventListener("click", function (e) { var c = e.target.closest('[data-act="clear-q"]'); if (c) setQ(""); });
    main.addEventListener("click", function (e) {
      var b = e.target.closest('[data-act="toggle"]'); if (b) { if (!b.disabled) toggle(b.dataset.id); return; }
      var it = e.target.closest(".rd-item"); if (it) openDetail(it.dataset.id);
    });
    if (q0.get("reader")) openDetail(q0.get("reader"));
    if (q0.get("q")) setQ(q0.get("q"));
    FB.addState({ id: "readers", label: "Lectores", value: q0.get("readers") || "some", options: [["some", "Nueve, de seis proveedores"], ["empty", "Ninguno todavía"]], onChange: function (v) { FB.reloadWith("readers", v); } });
  });
})();
