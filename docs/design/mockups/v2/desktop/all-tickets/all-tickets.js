/* Versión 2 · Mejoras y errores → Todos, en la computadora (12 · pantalla 4). Arriba tres números que filtran: los
   «Nuevo», los que frenan el trabajo y los que tienen un mensaje sin abrir. Los filtros se combinan: tipo, estado,
   persona y «Me frena el trabajo»; de arranque no se ven los terminados ni los unidos. Primero los que frenan, después
   del más nuevo al más viejo. ↑ ↓ recorren, Espacio elige para bajar, Enter abre; los filtros y bajar, en el «…». */
(function () {
  "use strict";
  var A = window.FB2A, T = window.FB2T, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var F, f = { kind: "", state: "open", who: "", blocks: false, top: "" }, pick = {}, shown = 8;

  FB2.screen({
    id: "all-tickets", part: "more", tab: "all-tickets", title: "Todos los avisos", icon: "people-team", crumb: "Más › Mejoras y errores › Todos",
    perm: "Atender mejoras y errores", permWhat: "ver los avisos de todos", tabs: A.ticketsTabs(),
    cases: [["filtered", "Con filtros, sin resultados"], ["empty", "Sin avisos sin atender"], ["picked", "Con dos elegidos para bajar"]],
    render: function (fr) { if (!FB2.can("Atender mejoras y errores")) { FB2.noPermission(fr.page, { perm: "Atender mejoras y errores", what: "ver los avisos de todos" }); return; } F = fr; build(); }, onKey: onKey
  });
  FB2A_wireAvisar();

  function build() {
    if (S["case"] === "filtered") { f.kind = "idea"; f.blocks = true; }
    if (S["case"] === "picked") { pick[58] = pick[56] = true; }
    F.actions.innerHTML = '<button class="btn subtle icon" data-dots="page" data-a="more" aria-label="Filtros y bajar (Alt + .)">' + icon("more-horizontal") + '</button><button class="btn primary" data-key="D" data-a="dl" data-net>' + icon("arrow-download") + '<span data-dl>Bajar los elegidos</span></button>';
    FB2.iconize(F.actions);
    F.actions.querySelector("[data-a=dl]").onclick = dl;
    F.actions.querySelector("[data-a=more]").onclick = function (e) { moreMenu(e.currentTarget); };
    draw();
  }
  function base() { return S["case"] === "empty" ? [] : A.TICKETS; }
  function list() {
    return base().filter(function (t) {
      if (f.top === "new" && t.state !== "new") return false;
      if (f.top === "blocks" && !t.blocks) return false;
      if (f.top === "msg" && !(t.n === 57 || t.n === 54)) return false;
      if (f.kind && t.kind !== f.kind) return false;
      if (f.state === "open" && (t.state === "done" || t.state === "no" || t.same)) return false;
      if (f.state && f.state !== "open" && f.state !== "all" && t.state !== f.state) return false;
      if (f.who && t.by !== f.who) return false;
      if (f.blocks && !t.blocks) return false;
      return true;
    }).sort(function (a, b) { var fa = a.blocks && a.state !== "done" && a.state !== "no" ? 1 : 0, fb = b.blocks && b.state !== "done" && b.state !== "no" ? 1 : 0; return fb - fa || b.n - a.n; });
  }
  function draw() {
    var all = base(), L = list(), off = FB2.offline();
    var nums = [["new", "Nuevos", all.filter(function (t) { return t.state === "new"; }).length, "circle"], ["blocks", "Frenan el trabajo", all.filter(function (t) { return t.blocks && t.state !== "done" && t.state !== "no"; }).length, "hand-right"], ["msg", "Con un mensaje sin abrir", all.length ? 2 : 0, "chat"]];
    var html = '<div class="at' + (off ? " net-gray" : "") + '"><div class="at-nums">' + nums.map(function (x) { return '<button class="at-num' + (x[0] === "blocks" && x[2] ? " bad" : "") + '" data-top="' + x[0] + '" aria-pressed="' + (f.top === x[0]) + '">' + icon(x[3], "ic-24") + "<b>" + x[2] + "</b><span>" + x[1] + "</span></button>"; }).join("") + "</div>" +
      '<div class="at-filters"><div class="input"><select data-f="kind"><option value="">Los dos tipos</option><option value="bad">Algo anda mal</option><option value="idea">Quiero una mejora</option></select></div>' +
      '<div class="input"><select data-f="state"><option value="open">Sin terminar</option><option value="all">Todos los estados</option>' + ["new", "seen", "plan", "done", "no"].map(function (s) { return '<option value="' + s + '">' + A.STATES[s][0] + "</option>"; }).join("") + "</select></div>" +
      '<div class="input"><select data-f="who"><option value="">Todas las personas</option>' + A.PEOPLE.filter(function (p) { return A.TICKETS.some(function (t) { return t.by === p.id; }); }).map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + "</option>"; }).join("") + "</select></div>" +
      '<label class="at-chk"><input type="checkbox" data-f="blocks"' + (f.blocks ? " checked" : "") + ">Me frena el trabajo</label>" +
      (dirty() ? '<button class="link" data-a="clear">Sacar los filtros</button>' : "") + '<span class="hint at-count">' + L.length + (L.length === 1 ? " aviso" : " avisos") + (f.state === "open" ? " · sin los terminados ni los unidos" : "") + "</span></div>";
    if (!L.length) html += '<section class="card"><div class="empty"><div class="art">' + icon(dirty() ? "filter" : "checkmark-circle") + "</div><h3>" + (dirty() ? "Ningún aviso con estos filtros" : "No hay avisos sin atender") + "</h3>" + (dirty() ? '<button class="btn" data-a="clear">Sacar los filtros</button>' : "<p>Cuando alguien mande uno, aparece acá con el número en Más.</p>") + "</div></section>";
    else html += '<section class="card at-list"><div class="grid-h at-row"><span></span><span>N.º</span><span>El aviso</span><span>Quién</span><span>Estado</span><span>Mandado</span></div>' + L.slice(0, shown).map(function (t) {
        return '<div class="row at-row' + (pick[t.n] ? " picked" : "") + '" data-row data-n="' + t.n + '"><label class="at-pick" title="Elegir para bajar (Espacio)"><input type="checkbox" data-pick="' + t.n + '"' + (pick[t.n] ? " checked" : "") + '></label><b class="tk-n">' + t.n + '</b><div class="tk-d"><span class="tk-t">' + esc(t.text) + '</span><span class="tk-m">' + T.kind(t) + T.blocks(t) + (t.merged ? '<span class="tag">' + icon("merge") + t.merged + " unido</span>" : "") + (t.same ? '<span class="tag">Igual al ' + t.same + "</span>" : "") + "</span></div>" +
          '<span class="at-who">' + A.avatar(A.BY[t.by], "sm") + esc(A.BY[t.by].name.split(" ")[0]) + "</span><span>" + T.tag(t) + '</span><span class="hint">' + esc(A.tx(t.when)) + "</span></div>";
      }).join("") + (L.length > shown ? '<button class="at-more" data-a="page">Ver ' + Math.min(8, L.length - shown) + " más · quedan " + (L.length - shown) + "</button>" : "") + "</section>";
    html += "</div>";
    F.page.innerHTML = html; FB2.iconize(F.page);
    ["kind", "state", "who"].forEach(function (k) { var s = F.page.querySelector("[data-f=" + k + "]"); s.value = f[k]; s.onchange = function () { f[k] = s.value; draw(); }; });
    F.page.querySelector("[data-f=blocks]").onchange = function (e) { f.blocks = e.target.checked; draw(); };
    FB2.$$("[data-top]", F.page).forEach(function (b) { b.onclick = function () { f.top = f.top === b.dataset.top ? "" : b.dataset.top; if (f.top) f.state = "all"; draw(); }; });
    FB2.$$("[data-a=clear]", F.page).forEach(function (b) { b.onclick = function () { f = { kind: "", state: "open", who: "", blocks: false, top: "" }; draw(); }; });
    FB2.$$("[data-pick]", F.page).forEach(function (c) { c.onclick = function (e) { e.stopPropagation(); pick[c.dataset.pick] = c.checked; if (!c.checked) delete pick[c.dataset.pick]; draw(); }; });
    FB2.$$("[data-row]", F.page).forEach(function (r) { r.onclick = function (e) { if (e.target.closest(".at-pick")) return; FB2.go("ticket", { n: r.dataset.n, from: "all-tickets" }); }; });
    var pg = F.page.querySelector("[data-a=page]"); if (pg) pg.onclick = function () { shown += 8; draw(); };
    var n = Object.keys(pick).length, b = F.actions.querySelector("[data-a=dl]"); b.disabled = !n; F.actions.querySelector("[data-dl]").textContent = n ? "Bajar " + n + (n === 1 ? " elegido" : " elegidos") : "Bajar los elegidos";
  }
  function dirty() { return f.kind || f.state !== "open" || f.who || f.blocks || f.top; }
  function dl() { var ts = Object.keys(pick).map(function (n) { return T.BYN[n]; }); if (!ts.length) return; T.download(ts, function () { pick = {}; draw(); }); }
  function moreMenu(anchor) {
    FB2.menu(anchor, [{ head: "Filtrar" }, { label: "Solo «Algo anda mal»", icon: "bug", key: "M", act: function () { f.kind = "bad"; draw(); } }, { label: "Solo «Quiero una mejora»", icon: "lightbulb", key: "J", act: function () { f.kind = "idea"; draw(); } },
      { label: "Ver también los terminados", icon: "checkmark-circle", key: "T", act: function () { f.state = "all"; draw(); } }, { label: "Solo los que frenan", icon: "hand-right", key: "F", act: function () { f.blocks = true; draw(); } },
      { label: "Sacar los filtros", icon: "dismiss", key: "S", disabled: !dirty(), act: function () { f = { kind: "", state: "open", who: "", blocks: false, top: "" }; draw(); } },
      { sep: true }, { label: "Bajar los elegidos", icon: "arrow-download", key: "B", disabled: !Object.keys(pick).length, why: "Elegí alguno con Espacio", act: dl }]);
  }
  function onKey(e) {
    var m = FB2.marked(); if (!m || m.dataset.row === undefined) return false;
    if (e.key === " ") { var n = m.dataset.n; if (pick[n]) delete pick[n]; else pick[n] = true; draw(); var r = F.page.querySelector('[data-n="' + n + '"]'); if (r) FB2.setMark(r); return true; }
    if (e.key === "Enter") { m.click(); return true; }
    return false;
  }
})();
