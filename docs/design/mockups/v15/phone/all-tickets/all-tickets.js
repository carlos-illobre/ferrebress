/* Más → Mejoras y errores → Todos en el celular (12 · pantalla 4, R6.2): arriba tres números que filtran
   (tocar de nuevo saca el filtro); abajo, fichas de filtro (tipo, estado, persona, «Me frena el trabajo»)
   que abren una hoja; la lista, primero lo que frena el trabajo; se baja de a 8. Para bajar varios: «Elegir»
   en la barra de abajo pasa a modo de elección y el botón dice «Bajar los N elegidos» (R8.2). Los mismos
   avisos que ../../desktop/all-tickets/. Estado: ?all=empty. */
(function () {
  "use strict";
  var FB, $, $$, esc, TK = window.TICKETS;
  var q0 = new URLSearchParams(location.search);
  var DATA = q0.get("all") === "empty" ? TK.all.filter(function (t) { return t.state === "done" || t.state === "wont" || t.mergedInto; }) : TK.all;
  var PAGE = 8;
  var F = { type: "", state: "", who: "", blocks: false, stat: "" };
  var picking = false, picked = {}, shown = PAGE;
  var TYPES = [["", "Los dos tipos"], ["bug", "Algo anda mal"], ["idea", "Quiero una mejora"]];
  var STATES = [["", "Sin terminar"], ["new", "Nuevo"], ["seen", "Visto"], ["plan", "En el plan"], ["done", "Resuelto"], ["wont", "No se hace"], ["merged", "Unidos a otro"]];

  // 12 · R6.2, en el celular: los filtros van en el «…» de la pantalla; a la vista, los tres números
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-menu" aria-label="Filtros y más"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="bar-row" data-bar></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="stats pl-stats at-stats"></div><div class="pl-chips at-filters"></div><div class="tk-sum at-count"></div><div class="at-list"></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function base(t) {
    if (F.state) return F.state === "merged" ? !!t.mergedInto : t.state === F.state && !t.mergedInto;
    return t.state !== "done" && t.state !== "wont" && !t.mergedInto;
  }
  function list() {
    return DATA.filter(function (t) {
      if (!base(t)) return false;
      if (F.type && t.type !== F.type) return false;
      if (F.who && t.by !== F.who) return false;
      if (F.blocks && !t.blocks) return false;
      if (F.stat === "new" && t.state !== "new") return false;
      if (F.stat === "blocks" && !t.blocks) return false;
      if (F.stat === "unread" && !t.unread) return false;
      return true;
    }).sort(function (a, b) {
      var fa = a.blocks && a.state !== "done" && a.state !== "wont" ? 1 : 0, fb = b.blocks && b.state !== "done" && b.state !== "wont" ? 1 : 0;
      return fb - fa || b.n - a.n;
    });
  }
  function anyFilter() { return F.type || F.state || F.who || F.blocks || F.stat; }
  function people() { var p = {}; DATA.forEach(function (t) { p[t.by] = TK.P[t.by]; }); return Object.keys(p).sort(function (a, b) { return p[a].localeCompare(p[b]); }).map(function (k) { return [k, p[k]]; }); }
  function label(arr, v) { return arr.filter(function (x) { return x[0] === v; })[0][1]; }
  function render() {
    var open = DATA.filter(function (t) { return !t.mergedInto && t.state !== "done" && t.state !== "wont"; });
    $(".at-stats").innerHTML = [["new", "Nuevos", "urgent", open.filter(function (t) { return t.state === "new"; }).length], ["blocks", "Frenan el trabajo", "error", open.filter(function (t) { return t.blocks; }).length], ["unread", "Con un mensaje sin abrir", "", open.filter(function (t) { return t.unread; }).length]]
      .map(function (x) { return '<button class="pl-stat ' + (x[3] ? x[2] : "") + (F.stat === x[0] ? " is-selected" : "") + '" data-stat="' + x[0] + '" aria-pressed="' + (F.stat === x[0]) + '"><span class="label">' + x[1] + '</span><b class="value">' + x[3] + "</b></button>"; }).join("");
    // Los filtros elegidos en el «…» se dicen arriba de la lista; cada uno con su × para sacarlo
    var on = [];
    if (F.type) on.push(["type", label(TYPES, F.type)]);
    if (F.state) on.push(["state", label(STATES, F.state)]);
    if (F.who) on.push(["who", esc(TK.P[F.who])]);
    if (F.blocks) on.push(["blocks", "Me frena el trabajo"]);
    $(".at-filters").innerHTML = on.map(function (x) { return '<span class="pill pine">' + x[1] + '<button data-unf="' + x[0] + '" aria-label="Sacar el filtro">' + FB.icon("x", "icon-s") + "</button></span>"; }).join("");
    $(".at-filters").hidden = !on.length;
    var l = list(), box = $(".at-list");
    $(".at-count").textContent = l.length ? l.length + (l.length === 1 ? " aviso" : " avisos") + (F.state ? "" : " sin terminar") + (picking ? " · tocá para elegir" : "") : "";
    if (!l.length) {
      box.innerHTML = anyFilter() ? '<div class="empty"><div class="badge">' + FB.icon("list-filter", "icon-xl") + '</div><div class="t-section">Ningún aviso con estos filtros</div><button class="btn" data-act="reset">Sacar los filtros</button></div>'
        : '<div class="empty"><div class="badge">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">No hay avisos sin atender <button class="help-q" data-help="Los resueltos, los que no se hacen y los unidos a otro se ven eligiendo su estado." aria-label="Por qué">?</button></div></div>';
    } else {
      box.innerHTML = '<div class="list">' + l.slice(0, shown).map(function (t) {
        var st = t.mergedInto ? ["Igual al " + t.mergedInto, ""] : TK.STATES[t.state];
        return '<button class="item tk-row' + (picked[t.n] ? " is-picked" : "") + (t.unread ? " has-news" : "") + '" data-n="' + t.n + '">' + (picking ? '<span class="tk-pick' + (picked[t.n] ? " is-on" : "") + '" aria-hidden="true">' + (picked[t.n] ? FB.icon("check", "icon-s") : "") + "</span>" : "") +
          '<div class="main"><div class="top"><span class="tk-n">' + t.n + '</span><span class="pill sm ' + st[1] + '">' + st[0] + "</span>" + (t.merged ? '<span class="pill sm pine">' + FB.icon("git-merge", "icon-s") + t.merged + "</span>" : "") + (t.unread ? '<span class="pill action sm"><span class="news-dot" style="background:currentColor"></span>Sin abrir</span>' : "") + "</div>" +
          '<div class="text">' + esc(t.text) + '</div><div class="sub"><span class="tk-type ' + t.type + '">' + FB.icon(TK.typeIcon(t.type), "icon-s") + TK.typeName(t.type) + "</span>" + (t.blocks ? '<span class="blocks">' + FB.icon("hand", "icon-s") + "Me frena el trabajo</span>" : "") + "<span>· " + esc(TK.P[t.by]) + " · " + t.when + "</span></div></div>" + (picking ? "" : FB.icon("chevron-right", "icon-s")) + "</button>";
      }).join("") + "</div>" + (l.length > shown ? '<div class="at-more"><button class="btn" data-act="more">Ver ' + Math.min(PAGE, l.length - shown) + " más · quedan " + (l.length - shown) + "</button></div>" : "");
    }
    FB.decorate($(".screen"));
    renderBar();
  }
  function renderBar() {
    var n = Object.keys(picked).length, el = $("[data-bar]"); if (!el) return;
    el.innerHTML = picking ? '<button class="btn lg" data-act="pick-off">Cancelar</button><button class="btn btn-primary lg grow" data-act="download"' + (n ? "" : " disabled") + ">" + FB.icon("download", "icon-s") + (n === 1 ? "Bajar el elegido" : n ? "Bajar los " + n + " elegidos" : "Elegí los que bajás") + "</button>"
      : '<button class="btn lg block" data-act="pick-on" style="flex:1">' + FB.icon("list-checks", "icon-s") + "Elegir para bajar</button>";
    FB.decorate(el);
  }
  function filterSheet(k) {
    var opts = k === "type" ? TYPES : k === "state" ? STATES : [["", "Todas las personas"]].concat(people());
    FB.menu({ title: k === "type" ? "Tipo" : k === "state" ? "Estado" : "Persona", items: opts.map(function (o) { return { icon: F[k] === o[0] ? "check" : "", label: esc(o[1]), onClick: function () { F[k] = o[0]; shown = PAGE; render(); } }; }) });
  }
  function screenMenu() {
    FB.menu({ title: "Todos", subtitle: "Los filtros se combinan", items: [
      { icon: "tag", label: "Tipo", sub: label(TYPES, F.type), onClick: function () { filterSheet("type"); } },
      { icon: "circle-dot", label: "Estado", sub: label(STATES, F.state), onClick: function () { filterSheet("state"); } },
      { icon: "user-round", label: "Persona", sub: F.who ? esc(TK.P[F.who]) : "Todas las personas", onClick: function () { filterSheet("who"); } },
      { icon: "hand", label: "Me frena el trabajo", sub: F.blocks ? "Solo esos" : "Todos", end: '<span class="switch' + (F.blocks ? " is-on" : "") + '"></span>', onClick: function () { F.blocks = !F.blocks; shown = PAGE; render(); } },
      anyFilter() ? "sep" : null,
      anyFilter() ? { icon: "x", label: "Sacar los filtros", onClick: function () { F = { type: "", state: "", who: "", blocks: false, stat: "" }; shown = PAGE; render(); } } : null
    ] });
  }
  function open(n) { var t = TK.get(n); if (t.state === "new") t.state = "seen"; FB.go("ticket", "push", "from=all&n=" + n); }
  function download() {
    var ns = Object.keys(picked).map(Number); if (!ns.length) return;
    FB.toast("Armando el archivo…", { icon: "download", ms: 900 });
    setTimeout(function () {
      var moved = 0;
      ns.forEach(function (n) { var t = TK.get(n); if (t.state !== "done" && t.state !== "wont" && t.state !== "plan") { t.state = "plan"; moved++; } });
      picked = {}; picking = false; render();
      FB.toast("Bajaste " + ns.length + (ns.length === 1 ? " aviso" : " avisos") + (moved ? ". " + (moved === 1 ? "Quedó" : "Quedaron") + " «En el plan»" : ""), { icon: "download", ms: 6000 });
    }, 900);
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc;
    if (!FB.can("tickets")) return;
    render();
    document.addEventListener("click", function (e) {
      if (e.target.closest(".mock-states")) return;
      var s = e.target.closest("[data-stat]"); if (s) { F.stat = F.stat === s.dataset.stat ? "" : s.dataset.stat; shown = PAGE; render(); return; }
      var u = e.target.closest("[data-unf]"); if (u) { var k = u.dataset.unf; F[k] = k === "blocks" ? false : ""; shown = PAGE; render(); return; }
      var f = e.target.closest("[data-filter]"); if (f) { if (f.dataset.filter === "blocks") { F.blocks = !F.blocks; shown = PAGE; render(); } else filterSheet(f.dataset.filter); return; }
      var b = e.target.closest("[data-act]");
      if (b && !b.disabled) {
        switch (b.dataset.act) {
          case "screen-menu": screenMenu(); return;
          case "reset": F = { type: "", state: "", who: "", blocks: false, stat: "" }; shown = PAGE; render(); return;
          case "more": shown += PAGE; render(); return;
          case "pick-on": picking = true; render(); return;
          case "pick-off": picking = false; picked = {}; render(); return;
          case "download": download(); return;
        }
      }
      var r = e.target.closest(".at-list [data-n]");
      if (r) { var n = +r.dataset.n; if (picking) { if (picked[n]) delete picked[n]; else picked[n] = true; render(); } else open(n); }
    });
    FB.addState({ id: "all", label: "Todos", value: q0.get("all") || "some", options: [["some", "Con avisos sin atender"], ["empty", "Todos atendidos"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("all", v); location.href = u.toString(); } });
  });
})();
