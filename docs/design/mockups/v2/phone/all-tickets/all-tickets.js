/* Versión 2 · Mejoras y errores → Todos, en el celular (12 · pantalla 4). A la vista, los tres números que filtran; los
   filtros (tipo, estado, persona, «Me frena el trabajo») y «Elegir para bajar», en el «…» de la pantalla (R6.2). */
(function () {
  "use strict";
  var A = window.FB2A, T = window.FB2T, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var F, f = { kind: "", state: "open", who: "", blocks: false, top: "" }, picking = false, pick = {}, shown = 8;

  FB2.screen({
    id: "all-tickets", part: "more", tab: "all-tickets", title: "Todos los avisos", phoneTitle: "Todos", icon: "people-team", tabs: A.ticketsTabs(), dock: true,
    perm: "Atender mejoras y errores", permWhat: "los avisos de todos",
    cases: [["filtered", "Con filtros, sin resultados"], ["empty", "Sin avisos"], ["picking", "Eligiendo para bajar"]],
    render: function (fr) { F = fr; build(); }
  });

  function build() {
    if (S["case"] === "filtered") { f.kind = "idea"; f.blocks = true; }
    if (S["case"] === "picking") { picking = true; pick[58] = pick[56] = true; }
    F.actions.innerHTML = '<button class="p-ib" data-a="more" aria-label="Filtros y más">' + icon("more-horizontal") + "</button>"; FB2.iconize(F.actions);
    F.actions.querySelector("[data-a=more]").onclick = function (e) { more(e.currentTarget); };
    draw();
  }
  function base() { return S["case"] === "empty" ? [] : A.TICKETS; }
  function list() {
    return base().filter(function (t) {
      if (f.top === "new" && t.state !== "new") return false; if (f.top === "blocks" && !t.blocks) return false; if (f.top === "msg" && !(t.n === 57 || t.n === 54)) return false;
      if (f.kind && t.kind !== f.kind) return false; if (f.state === "open" && (t.state === "done" || t.state === "no" || t.same)) return false;
      if (f.state && f.state !== "open" && f.state !== "all" && t.state !== f.state) return false; if (f.who && t.by !== f.who) return false; if (f.blocks && !t.blocks) return false; return true;
    }).sort(function (a, b) { var x = a.blocks && a.state !== "done" ? 1 : 0, y = b.blocks && b.state !== "done" ? 1 : 0; return y - x || b.n - a.n; });
  }
  function dirty() { return f.kind || f.state !== "open" || f.who || f.blocks || f.top; }
  function draw() {
    var all = base(), L = list(), off = FB2.offline();
    var nums = [["new", "Nuevos", all.filter(function (t) { return t.state === "new"; }).length], ["blocks", "Frenan", all.filter(function (t) { return t.blocks && t.state !== "done" && t.state !== "no"; }).length], ["msg", "Mensajes", all.length ? 2 : 0]];
    var html = '<div class="pa-nums">' + nums.map(function (x) { return '<button class="pa-num' + (x[0] === "blocks" && x[2] ? " bad" : "") + '" data-top="' + x[0] + '" aria-pressed="' + (f.top === x[0]) + '"><b>' + x[2] + "</b><span>" + x[1] + "</span></button>"; }).join("") + "</div>";
    if (dirty()) html += '<div class="pa-filt"><span>' + L.length + " con filtros</span><button class=\"link\" data-a=\"clear\">Sacar los filtros</button></div>";
    if (!L.length) html += '<div class="empty"><div class="art">' + icon(dirty() ? "filter" : "checkmark-circle") + "</div><h3>" + (dirty() ? "Ningún aviso con estos filtros" : "No hay avisos sin atender") + "</h3></div>";
    else html += '<div class="p-list' + (off ? " net-gray" : "") + '">' + L.slice(0, shown).map(function (t) {
      return '<button class="p-row tp-row' + (pick[t.n] ? " picked" : "") + '" data-n="' + t.n + '">' + (picking ? '<span class="pa-chk">' + icon(pick[t.n] ? "checkbox-checked" : "circle", "ic-24") + "</span>" : "") + '<span class="tp-n">' + t.n + '</span><span class="grow"><span class="t1">' + esc(t.text) + '</span><span class="tp-m">' + T.tag(t) + T.blocks(t) + '<span class="hint">' + esc(A.BY[t.by].name.split(" ")[0]) + " · " + esc(A.tx(t.when)) + "</span></span></span></button>";
    }).join("") + (L.length > shown ? '<button class="p-row" data-a="page" style="justify-content:center;color:var(--brand-80);font-weight:600">Ver más</button>' : "") + "</div>";
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$$("[data-top]", F.page).forEach(function (b) { b.onclick = function () { f.top = f.top === b.dataset.top ? "" : b.dataset.top; if (f.top) f.state = "all"; else f.state = "open"; draw(); }; });
    FB2.$$("[data-a=clear]", F.page).forEach(function (b) { b.onclick = function () { f = { kind: "", state: "open", who: "", blocks: false, top: "" }; draw(); }; });
    FB2.$$("[data-n]", F.page).forEach(function (r) { r.onclick = function () { if (picking) { var n = r.dataset.n; if (pick[n]) delete pick[n]; else pick[n] = true; draw(); return; } FB2.go("ticket", { n: r.dataset.n, from: "all-tickets" }); }; });
    var pg = F.page.querySelector("[data-a=page]"); if (pg) pg.onclick = function () { shown += 8; draw(); };
    var k = Object.keys(pick).length;
    F.dock.hidden = !picking;
    F.dock.innerHTML = picking ? '<div style="display:flex;gap:8px"><button class="btn lg" style="flex:1" data-a="cancel">Cancelar</button><button class="btn primary lg" style="flex:2" data-a="dl"' + (k ? "" : " disabled") + ' data-net>' + icon("arrow-download") + "Bajar " + (k || "") + "</button></div>" : "";
    FB2.iconize(F.dock);
    var c = F.dock.querySelector("[data-a=cancel]"); if (c) c.onclick = function () { picking = false; pick = {}; draw(); };
    var d = F.dock.querySelector("[data-a=dl]"); if (d) d.onclick = function () { T.download(Object.keys(pick).map(function (n) { return T.BYN[n]; }), function () { picking = false; pick = {}; draw(); }); };
  }
  function more(anchor) {
    FB2.menu(anchor, [{ label: "Filtrar", icon: "filter", act: filters }, { label: "Elegir para bajar", icon: "checkbox-checked", act: function () { picking = true; draw(); } }, { label: "Errores sin aviso", icon: "bug", act: function () { FB2.go("unreported-errors"); } }]);
  }
  function filters() {
    var g = JSON.parse(JSON.stringify(f));
    function seg(k, opts) { return '<div class="pa-seg" data-k="' + k + '">' + opts.map(function (o) { return '<button data-v="' + o[0] + '" aria-pressed="' + (g[k] === o[0]) + '">' + o[1] + "</button>"; }).join("") + "</div>"; }
    var l = FB2.sheet({ title: "Filtrar", body: '<div class="pa-fs"><span class="p-section">Tipo</span>' + seg("kind", [["", "Los dos"], ["bad", "Errores"], ["idea", "Mejoras"]]) +
      '<span class="p-section">Estado</span>' + seg("state", [["open", "Sin terminar"], ["new", "Nuevo"], ["plan", "En el plan"], ["all", "Todos"]]) +
      '<span class="p-section">Persona</span><div class="input touch"><select data-who><option value="">Todas</option>' + A.PEOPLE.filter(function (p) { return A.TICKETS.some(function (t) { return t.by === p.id; }); }).map(function (p) { return '<option value="' + p.id + '"' + (g.who === p.id ? " selected" : "") + ">" + esc(p.name) + "</option>"; }).join("") + "</select></div>" +
      '<label class="p-row" style="border-radius:12px;margin-top:6px"><span class="grow">Me frena el trabajo</span><span class="switch"><input type="checkbox" data-bl' + (g.blocks ? " checked" : "") + "></span></label></div>",
      foot: '<button class="btn lg" style="flex:1" data-a="none">Sacar</button><button class="btn primary lg" style="flex:2" data-a="ok">Ver</button>' });
    FB2.$$(".pa-seg", l.el).forEach(function (s) { FB2.$$("button", s).forEach(function (b) { b.onclick = function () { g[s.dataset.k] = b.dataset.v; FB2.$$("button", s).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }; }); });
    l.el.querySelector("[data-a=ok]").onclick = function () { g.who = l.el.querySelector("[data-who]").value; g.blocks = l.el.querySelector("[data-bl]").checked; f = g; l.close(); draw(); };
    l.el.querySelector("[data-a=none]").onclick = function () { f = { kind: "", state: "open", who: "", blocks: false, top: "" }; l.close(); draw(); };
  }
})();
