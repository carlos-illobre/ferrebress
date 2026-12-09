/* Catálogo → Listas (08 · pantalla 1, con lo que suman las etapas b y c, pantalla 9). «Subir una lista»
   (pantalla 2) es upload.js; el chat (pantalla 6) es ../price-list-review/reader-chat.js.
   Estados: ?sup=none (sin proveedores). */
(function () {
  "use strict";
  var CAT = window.CAT;
  var Q = new URLSearchParams(location.search);
  var FB, $, $$;
  var S = { q: "", filter: "", inactive: false };
  if (Q.get("sup") === "none") { CAT.SUPPLIERS.splice(0, CAT.SUPPLIERS.length); }

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML =
    '<button class="btn sm btn-plain" data-act="new" data-key="N" data-need="manageSuppliers"><i class="icon-s" data-icon="user-plus"></i>Proveedor nuevo</button>' +
    '<button class="btn sm btn-primary" data-act="upload" data-key="S" data-need="loadLists"><i class="icon-s" data-icon="upload"></i>Subir una lista</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML =
    '<div class="pl">' +
    '  <div class="pl-top"><label class="search lg" for="pl-q"><i class="icon" data-icon="search"></i><input id="pl-q" placeholder="Buscá un proveedor" autocomplete="off" spellcheck="false"><span class="hint">/</span></label>' +
    '  <button class="help-q" data-help="#help-pl" data-help-title="Listas" aria-label="Cómo funciona">?</button>' +
    '  <span class="spacer"></span><div class="stats"></div><button class="chip" data-act="inactive" data-key="J">Dados de baja <span class="n"></span></button></div>' +
    '  <div class="pl-count quiet"></div>' +
    '  <div class="table-wrap pl-table"><table class="table"><thead></thead><tbody></tbody></table></div>' +
    '  <template id="help-pl"><p>Busca sin distinguir acentos ni mayúsculas.</p><p><b>↑ ↓</b> eligen sin salir de la búsqueda y <b>Enter</b> abre.</p><p class="drop-tip"></p><p>«En espera», «No se pudo leer» y «Con una pregunta» filtran la lista; otro toque saca el filtro.</p></template>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function active() { return CAT.SUPPLIERS.filter(function (s) { return !s.inactive; }); }
  function pend(s) { return CAT.pendingOf(s.id); }
  function count(st) { return active().filter(function (s) { var p = pend(s); return p && p.status === st; }).length; }
  function visible() {
    var w = CAT.norm(S.q.trim());
    return CAT.SUPPLIERS.filter(function (s) {
      if (S.inactive ? !s.inactive : s.inactive) return false;
      if (w && CAT.norm(s.name).indexOf(w) < 0) return false;
      if (S.filter) { var p = pend(s); if (!p || p.status !== S.filter) return false; }
      return true;
    }).sort(function (a, b) { return a.own ? -1 : b.own ? 1 : a.name.localeCompare(b.name); });
  }

  function renderStats() {
    var costs = FB.can("costs");
    var n = active().filter(function (s) { return !s.own; }).length;
    $(".pl-count").innerHTML = "<b>" + n + "</b> proveedores y la lista propia";
    var h = "";
    if (costs) h +=
      stat("waiting", "En espera", count("waiting"), "hourglass", "urgent", "1") +
      stat("unreadable", "No se pudo leer", count("unreadable"), "file-x", "error", "2") +
      stat("question", "Con una pregunta", count("question"), "message-circle", "", "3");
    $(".stats").innerHTML = h; FB.decorate($(".stats"));

    var ni = CAT.SUPPLIERS.filter(function (s) { return s.inactive; }).length;
    $('[data-act="inactive"] .n').textContent = ni;
    $('[data-act="inactive"]').classList.toggle("is-selected", S.inactive);
    $('[data-act="inactive"]').hidden = !ni && !S.inactive;
  }
  function stat(st, label, n, ic, tone, key) {
    if (!n && S.filter !== st) return "";
    return '<button class="pl-stat ' + (n ? tone : "") + (S.filter === st ? " is-selected" : "") + '" data-filter="' + st + '" data-key="' + key + '">' + FB.icon(ic, "icon-s") + '<span class="label">' + label + '</span><b class="value">' + n + "</b></button>";
  }
  function contact(s) {
    if (s.own) return '<div class="pl-contact">Productos propios y servicios</div>';
    var bits = [];
    if (s.seller) bits.push(FB.esc(s.seller));
    if (s.phone) bits.push((s.whatsapp ? FB.icon("message-circle", "icon-s") + " " : "") + FB.esc(s.phone));
    // 1.5: una línea; el correo y la nota, más apagados (los ve cualquiera, R1.3)
    return '<div class="pl-contact">' + (bits.length ? bits.join('<span class="sep">·</span>') : "Sin datos de contacto") + "</div>" +
      (s.email || s.note ? '<div class="pl-contact quieter">' + (s.email ? FB.esc(s.email) : "") + (s.note ? (s.email ? '<span class="sep">·</span>' : "") + '<span class="note" title="' + FB.esc(s.note) + '">' + FB.esc(s.note) + "</span>" : "") + "</div>" : "");
  }
  function lastCell(s) {
    if (s.inactive) return '<div class="pl-last">Dado de baja<span class="t-detail" style="display:block">el ' + CAT.long(s.inactiveSince) + "</span></div>";
    var l = CAT.lastApplied(s.id);
    if (!l) return '<span class="t-detail">Sin listas todavía</span>';
    var n = CAT.daysAgo(l.date);
    return '<div class="pl-last' + (n > CAT.OLD_DAYS ? " is-old" : "") + '">' + CAT.long(l.date) + '<span class="t-detail" style="display:block">' + CAT.ago(l.date) + (n > CAT.OLD_DAYS ? ' <button class="help-q" data-help="Tiene más de ' + CAT.OLD_DAYS + ' días: ya no cuenta para elegir el proveedor más barato." data-help-title="Lista vieja" aria-label="Por qué está en naranja">?</button>' : "") + "</span></div>";
  }
  function pendCell(s) {
    var p = pend(s); if (!p || s.inactive) return "";
    if (p.status === "waiting") return '<div class="pl-pend"><span class="pill urgent">En espera · lista del ' + CAT.short(p.date) + '</span><a class="link" href="../price-list-review/index.html?list=' + p.id + '">Ver qué cambia</a></div>';
    if (p.status === "unreadable") return '<div class="pl-pend"><span class="pill error">No se pudo leer</span><span class="why" title="' + FB.esc(p.reason) + '">' + FB.esc(p.reason) + ".</span>" + (p.noAi && FB.can("loadLists") ? '<button class="link" data-a="retry" data-l="' + p.id + '">Probar de nuevo con la IA</button>' : "") + "</div>";
    if (p.status === "question") return '<div class="pl-pend"><span class="pill pine">Con una pregunta</span><button class="link" data-a="chat" data-l="' + p.id + '">' + (FB.can("chatAi") ? "Contestarle a la IA" : "Ver la pregunta") + "</button></div>";
    if (p.status === "reading") return '<div class="pl-pend"><span class="pill pine"><span class="spinner" style="width:12px;height:12px;border-width:2px"></span>Leyendo con la IA</span></div>';
    return "";
  }
  var list;
  function renderTable() {
    var costs = FB.can("costs"), up = FB.can("loadLists");
    var rows = visible();
    $(".pl-table thead").innerHTML = "<tr><th>Proveedor</th><th>Contacto</th>" + (costs ? "<th>Última lista aplicada</th><th>Pendiente</th>" : "") + "<th></th></tr>";
    var tb = $(".pl-table tbody");
    if (!CAT.SUPPLIERS.length) {
      tb.innerHTML = '<tr><td colspan="5"><div class="empty"><div class="badge">' + FB.icon("file-spreadsheet", "icon-xl") + '</div><div class="t-section">Todavía no hay proveedores</div><p>' +
        (up ? "El primer paso es subir la primera lista: el proveedor se da de alta al subirla." : FB.can("manageSuppliers") ? "El primer paso es dar de alta un proveedor." : "Los da de alta quien carga las listas.") + "</p>" +
        (up ? '<button class="btn btn-primary" data-act="upload">' + FB.icon("upload", "icon-s") + "Subir la primera lista</button>" : FB.can("manageSuppliers") ? '<button class="btn btn-primary" data-act="new">Proveedor nuevo</button>' : "") + "</div></td></tr>";
      FB.decorate(tb); return;
    }
    if (!rows.length) {
      tb.innerHTML = '<tr><td colspan="5"><div class="empty" style="padding:40px"><div class="t-section">' + (S.q ? "No hay un proveedor «" + FB.esc(S.q) + "»" : "No hay proveedores así") + "</div>" +
        (S.q && FB.can("manageSuppliers") ? '<button class="btn" data-act="new">' + FB.icon("user-plus", "icon-s") + "Dar de alta «" + FB.esc(S.q) + "»</button>" : '<button class="btn" data-act="clear">Sacar el filtro</button>') + "</div></td></tr>";
      FB.decorate(tb); return;
    }
    tb.innerHTML = rows.map(function (s) {
      return '<tr data-sid="' + s.id + '"' + (s.own ? ' class="is-own"' : "") + "><td><div class=\"pl-name\">" + (s.own ? FB.icon("store", "icon-s") : "") + FB.esc(s.name) + (costs && s.currency === "USD" ? '<span class="pill pine" style="height:20px;font-size:12px">En dólares</span>' : "") + (s.isNew ? '<span class="pill success" style="height:20px;font-size:12px">Nuevo</span>' : "") + "</div></td>" +
        "<td>" + contact(s) + "</td>" + (costs ? "<td>" + lastCell(s) + "</td><td>" + pendCell(s) + "</td>" : "") +
        '<td class="col-act">' + (s.inactive ? (FB.can("manageSuppliers") ? '<button class="btn sm is-on" data-a="react">' + FB.icon("rotate-ccw", "icon-s") + "Reactivar</button>" : "") : up ? '<button class="btn sm" data-a="up">' + FB.icon("upload", "icon-s") + "Subir lista</button>" : "") + "</td></tr>";
    }).join("");
    FB.decorate(tb);
  }
  function render() { renderStats(); renderTable(); }
  function go(s) { location.href = s.own ? "../own-list/index.html" : "../supplier/index.html?s=" + s.id; }

  /* Soltar el archivo sobre la pantalla (pantalla 1) */
  function dropVeil() {
    var v = FB.h('<div class="drop-veil" aria-hidden="true"><div class="box">' + FB.icon("upload", "icon-xl") + "Soltá la lista para subirla</div></div>");
    document.body.appendChild(v);
    var depth = 0;
    document.addEventListener("dragenter", function (e) { if (!FB.can("loadLists") || FB.top() || !e.dataTransfer || [].indexOf.call(e.dataTransfer.types, "Files") < 0) return; depth++; v.classList.add("is-in"); });
    document.addEventListener("dragleave", function () { depth = Math.max(0, depth - 1); if (!depth) v.classList.remove("is-in"); });
    document.addEventListener("dragover", function (e) { if (v.classList.contains("is-in")) e.preventDefault(); });
    document.addEventListener("drop", function (e) { if (!v.classList.contains("is-in")) return; e.preventDefault(); depth = 0; v.classList.remove("is-in"); var f = e.dataTransfer.files[0]; if (f) FB.dropUpload(f); });
  }

  document.addEventListener("fb:ready", function () {
    // 1.5: con la letra ya cargada, la píldora de la pestaña elegida se vuelve a medir
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { var t = document.querySelector(".tabs .tab.is-active"), k = document.querySelector(".tabs .tab-ink"); if (t && k) { k.style.width = t.offsetWidth + "px"; k.style.transform = "translateX(" + t.offsetLeft + "px)"; } });
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $$("[data-need]").forEach(function (b) { if (!FB.can(b.dataset.need)) b.remove(); });
    if (FB.can("loadLists")) $("#help-pl").content.querySelector(".drop-tip").textContent = "Para subir una lista, también se puede soltar el archivo sobre la pantalla.";
    var q = $("#pl-q");
    list = FB.list($(".pl-table tbody"), { rows: "tr[data-sid]", input: q, onEnter: function (el) { go(CAT.SUP[el.dataset.sid]); } });
    q.addEventListener("input", function () { S.q = q.value; renderTable(); var f = $("tr[data-sid]"); if (f && S.q) FB.mark(f, list); });
    render(); dropVeil();
    document.addEventListener("cat:lists", render);

    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-a]");
      var tr = e.target.closest("tr[data-sid]");
      if (a && tr) {
        var s = CAT.SUP[tr.dataset.sid];
        e.stopPropagation();
        if (a.dataset.a === "up") FB.openUpload({ sid: s.id });
        if (a.dataset.a === "react") { s.inactive = false; render(); FB.toast(s.name + " está activo de nuevo. Sus productos vuelven cuando se aplique su próxima lista.", { ok: true, undo: function () { s.inactive = true; render(); } }); }
        if (a.dataset.a === "chat") { var l = CAT.list(a.dataset.l); FB.openReaderChat({ file: l.file, sid: l.sid, mode: "question", onAnswered: function () { l.status = "waiting"; l.generated = true; l.newReader = true; render(); FB.toast("La IA terminó el lector: la lista de " + s.name + " quedó en espera", { ok: true, action: { label: "Ver qué cambia", fn: function () { location.href = "../price-list-review/index.html?list=" + l.id; } } }); } }); }
        if (a.dataset.a === "retry") { var r = CAT.list(a.dataset.l); r.status = "reading"; render(); setTimeout(function () { r.status = "waiting"; r.generated = true; r.newReader = true; r.rows = 2140; render(); FB.toast("Se leyó la lista de " + s.name + " con la IA: quedó en espera", { ok: true }); }, 2600); }
        return;
      }
      if (e.target.closest("a")) return;
      if (tr) { go(CAT.SUP[tr.dataset.sid]); return; }
      var f = e.target.closest("[data-filter]"); if (f) { S.filter = S.filter === f.dataset.filter ? "" : f.dataset.filter; S.inactive = false; render(); return; }
      var b = e.target.closest("[data-act]"); if (!b) return;
      switch (b.dataset.act) {
        case "upload": FB.openUpload(); break;
        case "new": FB.newSupplier({ name: S.q.trim(), onDone: function (sid) { S.q = ""; q.value = ""; render(); var r = $('tr[data-sid="' + sid + '"]'); if (r) FB.mark(r, list); } }); break;
        case "inactive": S.inactive = !S.inactive; S.filter = ""; render(); break;
        case "clear": S.filter = ""; S.q = ""; q.value = ""; S.inactive = false; render(); break;
      }
    });
    FB.onKey = function (e) {
      if (e.key === "/" && document.activeElement !== q && !FB.top()) { q.focus(); q.select(); return true; }
      if (e.key === "Escape" && document.activeElement === q && q.value) { q.value = ""; S.q = ""; renderTable(); return true; }
    };
    FB.addState({ id: "sup", label: "Los proveedores", value: Q.get("sup") || "some", options: [["some", "Hay 10"], ["none", "Ninguno todavía"]], onChange: function (v) { var u = new URL(location.href); if (v === "none") u.searchParams.set("sup", "none"); else u.searchParams.delete("sup"); location.href = u.toString(); } });
    FB.on(render);
    setTimeout(function () { if (!document.body.classList.contains("mouse-mode")) q.focus(); }, 50);
  });
})();
