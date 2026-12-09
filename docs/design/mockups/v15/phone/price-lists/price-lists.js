/* Catálogo → Listas en el celular (08 · pantalla 1, con lo que suman las etapas b y c, pantalla 9).
   Arriba, cuántos proveedores hay y los que esperan (filtran al tocarlos); la lista, con la lista propia
   primero; abajo, el buscador y «Subir». Subir una lista (pantalla 2) es upload.js; el chat (pantalla 6),
   ../price-list-review/reader-chat.js. Los mismos datos que la computadora. Estado: ?sup=none. */
(function () {
  "use strict";
  var CAT = window.CAT;
  var Q = new URLSearchParams(location.search);
  var FB, $, $$;
  var S = { q: "", filter: "", inactive: false };
  if (Q.get("sup") === "none") CAT.SUPPLIERS.splice(0, CAT.SUPPLIERS.length);

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Más acciones de Listas"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div data-up-dock></div><div class="pb"><label class="search" for="pl-q"><i class="icon" data-icon="search"></i><input id="pl-q" placeholder="Buscá un proveedor" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
    '<button class="clear" data-act="clear-q" hidden aria-label="Borrar"><i class="icon-s" data-icon="x"></i></button></label>' +
    '<button class="btn btn-primary" data-act="upload" data-need="loadLists"><i class="icon" data-icon="upload"></i>Subir</button></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="stats pl-stats" data-stats></div><div class="pl-chips" data-chips></div><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Datos ---------------- */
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
    }).sort(function (a, b) { return a.own ? -1 : b.own ? 1 : a.name.localeCompare(b.name, "es"); });
  }
  var NAMES = { waiting: "En espera", unreadable: "No se pudo leer", question: "Con una pregunta" };

  /* ---------------- Arriba ---------------- */
  function renderStats() {
    var costs = FB.can("viewCosts");
    var n = active().filter(function (s) { return !s.own; }).length;
    // 1.5: una línea chica con cuántos hay y, al lado, solo los pendientes que existen (filtran al tocarlos)
    var h = '<span class="quiet pl-n"><b>' + n + "</b> " + (n === 1 ? "proveedor" : "proveedores") + (CAT.SUPPLIERS.some(function (s) { return s.own; }) ? " y la lista propia" : "") + "</span>";
    if (costs) h += stat("waiting", count("waiting"), "hourglass", "urgent") + stat("unreadable", count("unreadable"), "file-x", "error") + stat("question", count("question"), "message-circle", "");
    $("[data-stats]").innerHTML = CAT.SUPPLIERS.length ? h : "";
    FB.decorate($("[data-stats]"));
    var ni = CAT.SUPPLIERS.filter(function (s) { return s.inactive; }).length;
    var chips = "";
    if (S.filter) chips += '<button class="chip is-selected" data-act="clear-filter">' + NAMES[S.filter] + FB.icon("x", "icon-s") + "</button>";
    if (S.inactive) chips += '<button class="chip' + (S.inactive ? " is-selected" : "") + '" data-act="inactive">' + FB.icon("archive", "icon-s") + 'Dados de baja <span class="n">' + ni + "</span></button>";
    $("[data-chips]").innerHTML = chips; $("[data-chips]").hidden = !chips; FB.decorate($("[data-chips]"));
  }
  function stat(st, n, ic, tone) {
    if (!n && S.filter !== st) return "";
    return '<button class="pl-stat ' + (n ? tone : "") + (S.filter === st ? " is-selected" : "") + '" data-filter="' + st + '" aria-pressed="' + (S.filter === st) + '">' + FB.icon(ic, "icon-s") + '<span class="label">' + NAMES[st] + '</span><b class="value">' + n + "</b></button>";
  }

  /* ---------------- La lista ---------------- */
  function contact(s) {
    if (s.own) return '<div class="line"><span>Productos propios y servicios</span></div>';
    // 1.5: el contacto en una línea; el correo y la nota, en otra más apagada
    var bits = [];
    if (s.seller) bits.push(FB.esc(s.seller));
    if (s.phone) bits.push((s.whatsapp ? FB.icon("message-circle", "icon-s") + " " : "") + FB.esc(s.phone));
    var h = '<div class="line"><span>' + (bits.length ? bits.join(" · ") : "Sin datos de contacto") + "</span></div>";
    var more = [s.email, s.note].filter(Boolean).map(FB.esc);
    if (more.length) h += '<div class="line quieter"><span>' + more.join(" · ") + "</span></div>";
    return h;
  }
  function lastHtml(s) {
    if (s.inactive) return '<div class="last">Dado de baja <small>el ' + CAT.long(s.inactiveSince) + "</small></div>";
    var l = CAT.lastApplied(s.id);
    if (!l) return '<div class="last"><small>Sin listas todavía</small></div>';
    var n = CAT.daysAgo(l.date);
    return '<div class="last' + (n > CAT.OLD_DAYS ? " is-old" : "") + '">Lista del ' + CAT.long(l.date) + " <small>· " + CAT.ago(l.date) + "</small>" + (n > CAT.OLD_DAYS ? ' <button class="help-q" data-help="Tiene más de ' + CAT.OLD_DAYS + ' días: ya no cuenta para elegir el proveedor más barato." data-help-title="Lista vieja" aria-label="Por qué está en naranja">?</button>' : "") + "</div>";
  }
  function pendHtml(s) {
    var p = pend(s); if (!p || s.inactive) return "";
    if (p.status === "waiting") return '<div class="pend"><span class="pill urgent">En espera · ' + CAT.short(p.date) + '</span><button class="link-btn" data-a="review" data-l="' + p.id + '">Ver qué cambia</button></div>';
    if (p.status === "unreadable") return '<div class="pend"><span class="pill error">No se pudo leer</span>' + (p.noAi && FB.can("loadLists") ? '<button class="link-btn" data-a="retry" data-l="' + p.id + '">Probar de nuevo con la IA</button>' : "") + '<span class="why">' + FB.esc(p.reason) + ".</span></div>";
    if (p.status === "question") return '<div class="pend"><span class="pill pine">Con una pregunta</span><button class="link-btn" data-a="chat" data-l="' + p.id + '">' + (FB.can("aiChat") ? "Contestarle a la IA" : "Ver la pregunta") + "</button></div>";
    if (p.status === "reading") return '<div class="pend"><span class="pill pine"><span class="spinner" style="width:12px;height:12px;border-width:2px"></span>Leyendo con la IA</span></div>';
    return "";
  }
  function rowHtml(s) {
    var costs = FB.can("viewCosts");
    return '<div class="item sup-row' + (s.own ? " is-own" : "") + '" data-sid="' + s.id + '" role="button" tabindex="0"><div class="main">' +
      '<div class="name">' + (s.own ? FB.icon("store", "icon-s") : "") + FB.esc(s.name) + (costs && s.currency === "USD" ? '<span class="pill pine sm">En dólares</span>' : "") + (s.isNew ? '<span class="pill success sm">Nuevo</span>' : "") + "</div>" +
      contact(s) + (costs ? lastHtml(s) + pendHtml(s) : "") + "</div>" +
      (rowMenu(s).length ? '<button class="btn btn-icon sm btn-plain more" data-a="row-more" aria-label="Más acciones de ' + FB.esc(s.name) + '">' + FB.icon("ellipsis", "icon") + "</button>" : FB.icon("chevron-right", "icon-s chev")) + "</div>";
  }
  function renderList() {
    var el = $("[data-list]"), rows = visible(), up = FB.can("loadLists");
    if (!CAT.SUPPLIERS.length) {
      el.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("file-spreadsheet", "icon-xl") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">Todavía no hay proveedores <button class="help-q" data-help="' +
        (up ? "El primer paso es subir la primera lista: el proveedor se da de alta al subirla." : FB.can("manageSuppliers") ? "El primer paso es dar de alta un proveedor." : "Los da de alta quien carga las listas.") + '" aria-label="Cómo se empieza">?</button></div>' +
        (up ? '<button class="btn btn-primary" data-act="upload">' + FB.icon("upload", "icon-s") + "Subir la primera lista</button>" : FB.can("manageSuppliers") ? '<button class="btn btn-dark" data-act="new">' + FB.icon("user-plus", "icon-s") + "Proveedor nuevo</button>" : "") + "</div>";
    } else if (!rows.length) {
      el.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("search-x", "icon-xl") + '</div><div class="t-section">' + (S.q ? "No hay un proveedor «" + FB.esc(S.q) + "»" : "No hay proveedores así") + "</div>" +
        (S.q && FB.can("manageSuppliers") ? '<button class="btn" data-act="new">' + FB.icon("user-plus", "icon-s") + "Dar de alta «" + FB.esc(S.q) + "»</button>" : '<button class="btn" data-act="clear">' + FB.icon("filter-x", "icon-s") + "Sacar el filtro</button>") + "</div>";
    } else el.innerHTML = '<div class="list">' + rows.map(rowHtml).join("") + "</div>";
    FB.decorate(el);
  }
  function render() { renderStats(); renderList(); }
  function open(s) { if (s.own) FB.go("own-list", "push"); else FB.go("supplier", "push", "s=" + s.id); }

  /* ---------------- Los «…» ---------------- */
  function rowMenu(s) {
    var items = [];
    if (s.inactive) { if (FB.can("manageSuppliers")) items.push({ icon: "rotate-ccw", label: "Reactivar", onClick: function () { react(s); } }); }
    else if (FB.can("loadLists")) items.push({ icon: "upload", label: "Subir lista de " + FB.esc(s.name), sub: "No se pregunta de quién es", onClick: function () { FB.openUpload({ sid: s.id }); } });
    return items;
  }
  function react(s) {
    s.inactive = false; render();
    FB.toast(FB.esc(s.name) + " está activo de nuevo", { ok: true, undo: function () { s.inactive = true; render(); } });
  }
  function screenMenu() {
    var costs = FB.can("viewCosts");
    FB.menu({ title: "Listas", items: [
      FB.can("manageSuppliers") ? { icon: "user-plus", label: "Proveedor nuevo", onClick: newSup } : null,
      FB.can("manageSuppliers") && costs ? "sep" : null,
      costs ? { icon: "hourglass", label: "En espera", end: S.filter === "waiting" ? FB.icon("check", "icon") : "", onClick: function () { toggle("waiting"); } } : null,
      costs ? { icon: "file-x", label: "No se pudo leer", end: S.filter === "unreadable" ? FB.icon("check", "icon") : "", onClick: function () { toggle("unreadable"); } } : null,
      costs ? { icon: "message-circle", label: "Con una pregunta", end: S.filter === "question" ? FB.icon("check", "icon") : "", onClick: function () { toggle("question"); } } : null,
      { icon: "archive", label: "Dados de baja", end: S.inactive ? FB.icon("check", "icon") : "", onClick: function () { S.inactive = !S.inactive; S.filter = ""; render(); } }
    ] });
  }
  function toggle(f) { S.filter = S.filter === f ? "" : f; S.inactive = false; render(); }
  function newSup() { FB.newSupplier({ name: S.q.trim(), onDone: function () { setQ(""); render(); } }); }
  function setQ(v) { var q = $("#pl-q"); q.value = v; S.q = v; $('[data-act="clear-q"]').hidden = !v; }

  /* ---------------- Arranque ---------------- */
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $$("[data-need]").forEach(function (b) { if (!FB.can(b.dataset.need)) b.remove(); });
    render();
    document.addEventListener("cat:lists", render);
    var q = $("#pl-q");
    q.addEventListener("input", function () { S.q = q.value; $('[data-act="clear-q"]').hidden = !q.value; renderList(); });
    document.addEventListener("click", function (e) {
      if (e.target.closest(".mock-states")) return;
      var a = e.target.closest("[data-a]"), row = e.target.closest("[data-sid]");
      if (a && row && a.closest("[data-list]")) {
        var s = CAT.SUP[row.dataset.sid];
        if (a.dataset.a === "row-more") FB.menu({ title: FB.esc(s.name), items: [{ icon: "chevron-right", label: "Abrir", onClick: function () { open(s); } }].concat(rowMenu(s)) });
        if (a.dataset.a === "review") FB.go("price-list-review", "push", "list=" + a.dataset.l);
        if (a.dataset.a === "chat") { var l = CAT.list(a.dataset.l); FB.openReaderChat({ file: l.file, sid: l.sid, mode: "question", onAnswered: function () { l.status = "waiting"; l.generated = true; l.newReader = true; render(); FB.toast("La IA terminó el lector: la lista quedó en espera", { ok: true, action: { label: "Ver qué cambia", fn: function () { FB.go("price-list-review", "push", "list=" + l.id); } } }); } }); }
        if (a.dataset.a === "retry") { var r = CAT.list(a.dataset.l); r.status = "reading"; render(); setTimeout(function () { r.status = "waiting"; r.generated = true; r.newReader = true; r.rows = 2140; render(); FB.toast("Se leyó con la IA: quedó en espera", { ok: true }); }, 2600); }
        return;
      }
      if (row && row.closest("[data-list]")) { open(CAT.SUP[row.dataset.sid]); return; }
      var f = e.target.closest("[data-filter]"); if (f && !f.disabled) { toggle(f.dataset.filter); return; }
      var b = e.target.closest("[data-act]"); if (!b) return;
      switch (b.dataset.act) {
        case "screen-more": screenMenu(); break;
        case "upload": FB.openUpload(); break;
        case "new": newSup(); break;
        case "inactive": S.inactive = !S.inactive; S.filter = ""; render(); break;
        case "clear-filter": S.filter = ""; render(); break;
        case "clear-q": setQ(""); renderList(); break;
        case "clear": S.filter = ""; S.inactive = false; setQ(""); render(); break;
      }
    });
    FB.addState({ id: "sup", label: "Los proveedores", value: Q.get("sup") || "some", options: [["some", "Hay 10"], ["none", "Ninguno todavía"]], onChange: function (v) { var u = new URL(location.href); if (v === "none") u.searchParams.set("sup", "none"); else u.searchParams.delete("sup"); location.href = u.toString(); } });
  });
})();
