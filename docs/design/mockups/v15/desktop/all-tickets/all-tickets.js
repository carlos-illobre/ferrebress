/* Más → Mejoras y errores → Todos (12 · pantalla 4, R6.2): los avisos de todas las personas,
   primero los que frenan el trabajo y no están terminados, después del más nuevo al más viejo. Arriba
   tres números que filtran; filtros por tipo, estado, persona y «Me frena el trabajo», combinables.
   De arranque no se ven los terminados ni los unidos. Espacio elige para bajar (R8). */
(function () {
  "use strict";
  var FB, $, $$, esc, TK = window.TICKETS;
  var q0 = new URLSearchParams(location.search);
  var DATA = q0.get("all") === "empty" ? TK.all.filter(function (t) { return t.state === "done" || t.state === "wont" || t.mergedInto; }) : TK.all;
  var PAGE = 8;
  var F = { type: "", state: "", who: "", blocks: false, stat: "" };
  var picked = {}, shown = PAGE;

  function base(t) {
    if (F.state) return t.state === F.state && !t.mergedInto || (F.state === "merged" && t.mergedInto);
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
  function stats() {
    var open = DATA.filter(function (t) { return !t.mergedInto && t.state !== "done" && t.state !== "wont"; });
    var s = [["new", "Nuevos", "circle-dot", "urgent", open.filter(function (t) { return t.state === "new"; }).length, "1"],
      ["blocks", "Frenan el trabajo", "hand", "error", open.filter(function (t) { return t.blocks; }).length, "2"],
      ["unread", "Con un mensaje sin abrir", "message-square-text", "", open.filter(function (t) { return t.unread; }).length, "3"]];
    $(".at-stats").innerHTML = s.map(function (x) { return '<button class="tk-stat ' + (x[4] ? x[3] : "") + (F.stat === x[0] ? " is-on" : "") + '" data-stat="' + x[0] + '" data-key="' + x[5] + '" aria-pressed="' + (F.stat === x[0]) + '">' + FB.icon(x[2], "icon-s") + '<span class="label">' + x[1] + '</span><b class="value">' + x[4] + "</b></button>"; }).join("");
  }
  function render() {
    stats();
    var l = list(), wrap = $(".tk-wrap");
    if (!l.length) {
      wrap.innerHTML = anyFilter() ? '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("list-filter", "icon-l") + '</div><div class="t-section">Ningún aviso con estos filtros</div><button class="btn btn-soft" data-act="reset">Sacar los filtros</button></div>'
        : '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("circle-check", "icon-l") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">No hay avisos sin atender <button class="help-q" data-help="Los resueltos, los que no se hacen y los unidos a otro se ven eligiendo su estado." aria-label="Por qué">?</button></div></div>';
      updDl(); return;
    }
    var page = l.slice(0, shown);
    wrap.innerHTML = '<table class="table"><thead><tr><th style="width:44px"></th><th style="width:58px">N.º</th><th>Qué cuenta</th><th style="width:140px">Quién</th><th style="width:146px">Estado</th><th style="width:118px">Cuándo</th><th style="width:76px" class="r">Unidos</th></tr></thead><tbody>' +
      page.map(function (t) {
        var st = t.mergedInto ? ["Igual al " + t.mergedInto, ""] : TK.STATES[t.state];
        return '<tr data-row data-n="' + t.n + '" class="' + (picked[t.n] ? "is-picked" : "") + (t.unread ? " has-news" : "") + '"><td><button class="tk-pick" data-pick="' + t.n + '" aria-pressed="' + !!picked[t.n] + '" aria-label="Elegir el ' + t.n + ' para bajar">' + (picked[t.n] ? FB.icon("check", "icon-s") : "") + "</button></td>" +
          '<td><span class="tk-n">' + t.n + "</span></td>" +
          '<td><span class="tk-text">' + esc(t.text) + '</span><span class="tk-sub"><span class="tk-type ' + t.type + '">' + FB.icon(TK.typeIcon(t.type), "icon-s") + TK.typeName(t.type) + "</span>" + (t.blocks ? '<span class="blocks">· ' + FB.icon("hand", "icon-s") + "Me frena el trabajo</span>" : "") + (t.unread ? '<span class="pill pine"><span class="news-dot"></span>&nbsp;Mensaje sin abrir</span>' : "") + "</span></td>" +
          '<td class="t-detail">' + esc(TK.P[t.by]) + '</td><td><span class="pill ' + st[1] + '">' + st[0] + "</span>" + (t.state === "done" && !t.mergedInto ? '<span class="state-extra">En la ' + t.doneIn + "</span>" : "") + '</td><td class="t-detail">' + t.when + '</td><td class="r num">' + (t.merged || "—") + "</td></tr>";
      }).join("") + "</tbody></table>" + (l.length > shown ? '<div class="more"><button class="btn btn-soft sm" data-act="more">Ver ' + Math.min(PAGE, l.length - shown) + " más · quedan " + (l.length - shown) + "</button></div>" : "");
    ctx = FB.list(wrap, { rows: "tr[data-row]", onEnter: function (tr) { open(tr.dataset.n); } });
    $(".tk-count").textContent = l.length + (l.length === 1 ? " aviso" : " avisos") + (F.state ? "" : " sin terminar");
    updDl();
  }
  var ctx;
  function open(n) { var t = TK.get(n); if (t.state === "new") t.state = "seen"; location.href = "../ticket/index.html?from=all&n=" + n; }
  function updDl() {
    var n = Object.keys(picked).length, b = $('[data-act="download"]');
    if (b) { b.disabled = !n; $(".dl-label", b).textContent = n ? "Bajar los " + n + " elegidos" : "Bajar los elegidos"; if (n === 1) $(".dl-label", b).textContent = "Bajar el elegido"; }
  }
  function pick(n) { if (picked[n]) delete picked[n]; else picked[n] = true; var tr = $('tr[data-n="' + n + '"]'); if (tr) { tr.classList.toggle("is-picked", !!picked[n]); var b = $(".tk-pick", tr); b.innerHTML = picked[n] ? FB.icon("check", "icon-s") : ""; b.setAttribute("aria-pressed", !!picked[n]); } updDl(); }
  function download(btn) {
    var ns = Object.keys(picked).map(Number);
    FB.busy(btn, 1000, "Armando el archivo…", function () {
      var moved = 0;
      ns.forEach(function (n) { var t = TK.get(n); if (t.state !== "done" && t.state !== "wont" && t.state !== "plan") { t.state = "plan"; moved++; } });
      picked = {}; render();
      FB.toast("Bajaste " + ns.length + (ns.length === 1 ? " aviso" : " avisos") + " en avisos-" + ns.join("-") + ".zip" + (moved ? ". " + (moved === 1 ? "Quedó" : "Quedaron") + " «En el plan»" : ""), { icon: "download", ms: 6000 });
    });
  }
  function filtersHtml() {
    var people = {}; DATA.forEach(function (t) { people[t.by] = TK.P[t.by]; });
    return '<div class="filters"><div class="field"><select class="select" id="f-type" data-key="T" aria-label="Tipo"><option value="">Los dos tipos</option><option value="bug">Algo anda mal</option><option value="idea">Quiero una mejora</option></select></div>' +
      '<div class="field"><select class="select" id="f-state" data-key="E" aria-label="Estado"><option value="">Sin terminar</option><option value="new">Nuevo</option><option value="seen">Visto</option><option value="plan">En el plan</option><option value="done">Resuelto</option><option value="wont">No se hace</option><option value="merged">Unidos a otro</option></select></div>' +
      '<div class="field"><select class="select" id="f-who" data-key="P" aria-label="Persona"><option value="">Todas las personas</option>' + Object.keys(people).sort(function (a, b) { return people[a].localeCompare(people[b]); }).map(function (k) { return '<option value="' + k + '">' + esc(people[k]) + "</option>"; }).join("") + "</select></div>" +
      '<label class="check check-filter"><input type="checkbox" id="f-blocks" data-key="F"> Me frena</label>' +
      '<span class="spacer"></span><span class="quiet tk-count"></span><button class="help-q" data-help="#help-at" data-help-title="Todos los avisos" aria-label="Cómo se usa">?</button><button class="btn btn-plain sm filter-reset" data-act="reset" data-key="X">' + FB.icon("x", "icon-s") + "Sacar los filtros</button></div>";
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc;
    if (!FB.can("tickets")) return;
    TK.tabCounts(FB);
    $(".tk").innerHTML = '<div class="stats at-stats"></div>' + filtersHtml() + '<div class="table-wrap tk-wrap"></div><template id="help-at"><p>Primero los que frenan el trabajo. Los números de arriba filtran; otro toque saca el filtro.</p><p class="key-only"><b>↑ ↓</b> recorren, <b>Espacio</b> elige para bajar, <b>Enter</b> abre y <b>1 2 3</b> son los números de arriba.</p></template>';
    FB.decorate($(".tk"));
    render();
    $(".tk").addEventListener("change", function (e) {
      var id = e.target.id;
      if (id === "f-type") F.type = e.target.value;
      if (id === "f-state") F.state = e.target.value;
      if (id === "f-who") F.who = e.target.value;
      if (id === "f-blocks") F.blocks = e.target.checked;
      shown = PAGE; render();
    });
    document.addEventListener("click", function (e) {
      var s = e.target.closest("[data-stat]"); if (s) { F.stat = F.stat === s.dataset.stat ? "" : s.dataset.stat; shown = PAGE; render(); return; }
      var p = e.target.closest("[data-pick]"); if (p) { e.stopPropagation(); pick(+p.dataset.pick); return; }
      var b = e.target.closest("[data-act]");
      if (b && b.dataset.act === "reset") { F = { type: "", state: "", who: "", blocks: false, stat: "" }; $("#f-type").value = ""; $("#f-state").value = ""; $("#f-who").value = ""; $("#f-blocks").checked = false; shown = PAGE; render(); return; }
      if (b && b.dataset.act === "more") { shown += PAGE; render(); return; }
      if (b && b.dataset.act === "download") { download(b); return; }
      var tr = e.target.closest(".tk-wrap tr[data-row]"); if (tr) open(tr.dataset.n);
    });
    document.addEventListener("keydown", function (e) {
      if (FB.top() || e.altKey || e.ctrlKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
      if (/^[123]$/.test(e.key)) { var b = $$(".at-stats .stat")[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } return; }
      if (e.key === " ") { var m = FB.marked(); if (m && m.dataset && m.dataset.n) { e.preventDefault(); pick(+m.dataset.n); } }
    });
    FB.addState({ id: "all", label: "Todos", value: q0.get("all") || "some", options: [["some", "Con avisos sin atender"], ["empty", "Todos atendidos"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("all", v); location.href = u.toString(); } });
  });
})();
