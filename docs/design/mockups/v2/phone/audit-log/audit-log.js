/* Versión 2 · Más → Usuarios → Quién hizo qué, en el celular (05 · pantalla 1). Los tres números (que filtran) y «Ver el
   día» arriba; la lista de a 10; el detalle al tocar una acción. Los filtros, con el embudo al lado del título;
   «Actualizar solo», en el «…» (apagado al abrir), y lo que gasta se ve solo con él prendido (R4.6, R4.12). */
(function () {
  "use strict";
  var A = window.FB2A, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var PER = 10, F, page = 1, auto = false, flt = { by: "", to: "", date: "today", type: "", flag: "" };

  FB2.screen({
    id: "audit-log", part: "more", tab: "audit-log", title: "Quién hizo qué", phoneTitle: "Quién hizo qué", icon: "history", tabs: A.usersTabs(),
    cases: [["auto", "Actualizar solo prendido"], ["empty", "Nada coincide"], ["detail", "Con el detalle abierto"]],
    dots: function () { return [{ label: auto ? "Actualizar solo · prendido" : "Actualizar solo · apagado", icon: auto ? "arrow-sync-f" : "arrow-sync", act: function () { auto = !auto; draw(); FB2.toast(auto ? "Actualiza solo" : "Ya no actualiza solo", { kind: "info", icon: "arrow-sync" }); } }]; },
    render: function (f) {
      F = f;
      if (!FB2.can("Ver quién hizo qué")) { FB2.noPermission(f.page, { perm: "Ver quién hizo qué", what: "Quién hizo qué" }); return; }
      auto = S["case"] === "auto"; build();
    }
  });

  function build() {
    var fb = FB2.h('<button class="p-ib" aria-label="Filtros">' + icon("filter") + "</button>"); F.actions.insertBefore(fb, F.actions.firstChild); fb.onclick = filters; F.filterBtn = fb;
    if (FB2.offline()) F.page.classList.add("net-gray");
    draw();
    if (S["case"] === "detail") detail(A.ACTIONS[3]);
  }
  function listed() {
    if (S["case"] === "empty") return [];
    return A.ACTIONS.filter(function (a) {
      if (flt.by && a.who !== flt.by) return false; if (flt.to && a.to !== flt.to) return false;
      if (flt.type && a.group !== flt.type) return false;
      if (flt.flag && a.tone !== flt.flag) return false; return true;
    });
  }
  function draw() {
    var ls = listed(), pages = Math.max(1, Math.ceil(ls.length / PER)); page = Math.min(page, pages);
    var nW = A.ACTIONS.filter(function (a) { return a.tone === "warn"; }).length, nB = A.ACTIONS.filter(function (a) { return a.tone === "bad"; }).length;
    var nf = (flt.by ? 1 : 0) + (flt.to ? 1 : 0) + (flt.type ? 1 : 0) + (flt.date !== "today" ? 1 : 0);
    F.filterBtn.innerHTML = icon(nf ? "filter-f" : "filter") + (nf ? '<span class="count">' + nf + "</span>" : "");
    var html = '<div class="pa-sum"><button class="pa-n' + (!flt.flag ? " on" : "") + '" data-flag=""><b>' + A.ACTIONS.length + '</b><span>hoy</span></button><button class="pa-n warn' + (flt.flag === "warn" ? " on" : "") + '" data-flag="warn"><b>' + nW + '</b><span>rechazos</span></button><button class="pa-n bad' + (flt.flag === "bad" ? " on" : "") + '" data-flag="bad"><b>' + nB + "</b><span>sacaron</span></button>" +
      '<button class="pa-day" data-go="audit-tape">' + icon("filmstrip", "ic-24") + "<span>Ver el día</span></button></div>" +
      (auto ? '<div class="pa-kb">' + icon("arrow-sync", "ic-16") + "Actualiza solo · 0,4 KB por minuto</div>" : "");
    if (!ls.length) html += '<div class="empty"><div class="art">' + icon("filter") + '</div><h3>Nada con estos filtros</h3><button class="btn touch" data-a="clear">Sacar los filtros</button></div>';
    else {
      html += '<div class="p-list">' + ls.slice((page - 1) * PER, page * PER).map(function (a) {
        return '<button class="p-row pa-row ' + a.tone + '" data-a="' + a.id + '"><span class="pa-ti ' + a.tone + '">' + icon(a.icon) + '</span><span class="grow"><span class="t1">' + esc(a.text) + '</span><span class="t2">' + A.t(a.time) + " · " + esc(A.nm(a.who)) + (a.to && A.BY[a.to] ? " → " + esc(A.BY[a.to].name) : "") + "</span></span>" + icon(a.dev, "ic-16 pa-dev") + "</button>";
      }).join("") + "</div>" +
        '<div class="pa-pg"><button class="btn touch icon" data-pg="-1" aria-label="Anterior"' + (page === 1 ? " disabled" : "") + ">" + icon("chevron-left") + '</button><span><b>Página ' + page + " de " + pages + '</b><br><span class="t2">' + ls.length + " acciones</span></span><button class=\"btn touch icon\" data-pg=\"1\" aria-label=\"Siguiente\"" + (page === pages ? " disabled" : "") + ">" + icon("chevron-right") + "</button></div>";
    }
    F.page.innerHTML = html; FB2.iconize(F.page); FB2.wireGo(F.page);
    FB2.$$("[data-flag]", F.page).forEach(function (b) { b.onclick = function () { var f = b.dataset.flag; flt.flag = flt.flag === f || !f ? "" : f; page = 1; draw(); }; });
    FB2.$$("[data-a]", F.page).forEach(function (b) { if (b.dataset.a === "clear") b.onclick = function () { flt = { by: "", to: "", date: "today", type: "", flag: "" }; draw(); }; else b.onclick = function () { detail(A.ACTIONS.filter(function (a) { return a.id === b.dataset.a; })[0]); }; });
    FB2.$$("[data-pg]", F.page).forEach(function (b) { b.onclick = function () { page += +b.dataset.pg; draw(); F.page.scrollTop = 0; }; });
  }
  function filters() {
    var l = FB2.sheet({ title: "Filtros", body: '<div style="display:grid;gap:14px">' +
      sel("Hecho por", "by", A.PEOPLE.map(function (p) { return [p.id, p.name]; }).concat([["sys", "El sistema"], ["anon", "Alguien sin entrar"]])) +
      sel("Hecho a", "to", A.PEOPLE.map(function (p) { return [p.id, p.name]; })) +
      '<div class="field"><span class="label">Fecha</span><div class="pa-chips">' + [["today", "Hoy"], ["yesterday", "Ayer"], ["week", "Esta semana"], ["month", "Este mes"]].map(function (c) { return '<button class="pa-chip" data-d="' + c[0] + '" aria-pressed="' + (flt.date === c[0]) + '">' + c[1] + "</button>"; }).join("") + "</div></div>" +
      sel("Tipo", "type", A.GROUP_ORDER.map(function (g) { return [g, g]; })) + "</div>",
      foot: '<button class="btn" data-a="none">Sacar</button><button class="btn primary" data-ok>Ver</button>' });
    FB2.$$("[data-d]", l.el).forEach(function (b) { b.onclick = function () { flt.date = b.dataset.d; FB2.$$("[data-d]", l.el).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }; });
    l.el.querySelector("[data-ok]").onclick = function () { ["by", "to", "type"].forEach(function (k) { flt[k] = l.el.querySelector("#pf-" + k).value; }); page = 1; l.close(); draw(); };
    l.el.querySelector("[data-a=none]").onclick = function () { flt = { by: "", to: "", date: "today", type: "", flag: "" }; l.close(); draw(); };
  }
  function sel(label, k, opts) { return '<div class="field"><label for="pf-' + k + '">' + label + '</label><div class="input touch"><select id="pf-' + k + '"><option value="">Cualquiera</option>' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (flt[k] === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></div></div>"; }
  function detail(a) {
    var T = A.TYPES[a.type];
    FB2.sheet({ title: T.g, body: '<div style="display:grid;gap:14px"><div style="display:flex;gap:12px;align-items:flex-start"><span class="pa-ti big ' + a.tone + '">' + icon(a.icon, "ic-24") + '</span><b style="font-size:17px;line-height:23px">' + esc(a.text) + "</b></div>" +
      '<dl class="kv" style="font-size:14px"><dt>Cuándo</dt><dd>Hoy, ' + A.t(a.time) + "</dd><dt>Quién</dt><dd>" + esc(A.nm(a.who)) + "</dd>" + (a.to ? "<dt>A quién</dt><dd>" + esc(A.BY[a.to] ? A.BY[a.to].name : A.ROLE[a.to] ? "Rol " + A.ROLE[a.to].name : a.to) + "</dd>" : "") +
      "<dt>Desde</dt><dd>" + esc(a.devName) + "</dd><dt>Navegador</dt><dd>" + (a.dev === "phone" ? "Chrome en Android" : "Chrome en Windows") + "</dd><dt>Dirección</dt><dd>190.18.44.21</dd></dl></div>" });
  }
})();
