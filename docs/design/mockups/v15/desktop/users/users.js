/* Usuarios (02 · pantalla 1), con «Autorizar a alguien», «Los roles de una persona» (pantalla 3),
   «Se perdió un celular» y la tarjeta de cada persona con sus sesiones y sus celulares con huella.
   Datos de ./people.js. */
(function () {
  "use strict";
  var D = window.PEOPLE_DATA;
  var q0 = new URLSearchParams(location.search);
  var S = { filter: "all", role: "", query: "", open: q0.get("open") || null, editingName: false, race: q0.get("race") === "yes" };
  var FB, $, $$, list, cardList;

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML =
    '<button class="btn sm btn-plain" data-act="lost" data-key="S" data-need="cutSessions"><i class="icon-s" data-icon="smartphone"></i>Se perdió un celular</button>' +
    '<button class="btn btn-primary" data-act="authorize" data-key="A" data-need="managePeople manageRoles"><i class="icon-s" data-icon="user-plus"></i>Autorizar a alguien</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML =
    '<div class="users">' +
    '  <div class="people-col">' +
    '    <label class="search" for="us-q"><i class="icon" data-icon="search"></i><input id="us-q" data-key="B" placeholder="Buscá por nombre o correo" autocomplete="off" spellcheck="false"></label>' +
    '    <div class="people-filters">' +
    '      <div class="chips" role="radiogroup" aria-label="Qué personas">' +
    '        <button class="chip is-selected" data-filter="all">Todas <span class="n" data-n="all"></span></button>' +
    '        <button class="chip" data-filter="active">Activas <span class="n" data-n="active"></span></button>' +
    '        <button class="chip" data-filter="off">De baja <span class="n" data-n="off"></span></button>' +
    "      </div>" +
    '      <select class="select" id="us-role" data-key="R" aria-label="Filtrar por rol"></select>' +
    "    </div>" +
    '    <div class="card people-list" role="listbox" aria-label="Personas"></div>' +
    "  </div>" +
    '  <section class="card raised person-card" aria-live="polite"></section>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- La lista (R3.1) ---------------- */
  function ordered() {
    var me = D.PEOPLE.filter(function (p) { return p.me; });
    var byName = function (a, b) { return D.displayName(a).localeCompare(D.displayName(b), "es"); };
    var act = D.PEOPLE.filter(function (p) { return !p.me && p.status === "active"; }).sort(byName);
    var off = D.PEOPLE.filter(function (p) { return p.status === "off"; }).sort(byName);
    return me.concat(act, off);
  }
  function visible() {
    var qn = D.norm(S.query);
    return ordered().filter(function (p) {
      if (S.filter === "active" && p.status !== "active") return false;
      if (S.filter === "off" && p.status !== "off") return false;
      if (S.role && p.roles.indexOf(S.role) < 0) return false;
      if (qn && D.norm(p.name + " " + p.email).indexOf(qn) < 0) return false;
      return true;
    });
  }
  function rolePills(p, cls) { return p.roles.map(function (r) { return '<span class="pill ' + (cls || "pine") + ' sm">' + D.role(r).name + "</span>"; }).join(""); }
  function counts(p) {
    var out = [];
    if (p.sessions.length) out.push('<span title="Sesiones abiertas">' + FB.icon("monitor", "icon-s") + " " + p.sessions.length + "</span>");
    if (p.phones.length) out.push('<span title="Celulares con huella">' + FB.icon("fingerprint", "icon-s") + " " + p.phones.length + "</span>");
    return out.join("");
  }
  function renderList() {
    var all = D.PEOPLE;
    $('[data-n="all"]').textContent = all.length;
    $('[data-n="active"]').textContent = all.filter(function (p) { return p.status === "active"; }).length;
    $('[data-n="off"]').textContent = all.filter(function (p) { return p.status === "off"; }).length;
    var rows = visible(), box = $(".people-list");
    if (!rows.length) {
      box.innerHTML = '<div class="people-empty">' + FB.icon("search", "icon-l") + '<div class="t-row">Nadie coincide</div><button class="btn sm" data-act="clear-filters">Sacar los filtros</button></div>';
      return;
    }
    var html = "", lastGroup = "";
    rows.forEach(function (p) {
      var g = p.me ? "" : p.status === "off" ? "Dadas de baja" : "Activas";
      if (g !== lastGroup && g) html += '<div class="people-group">' + g + "</div>";
      lastGroup = g;
      html += '<div class="p-row' + (p.status === "off" ? " is-off" : "") + (p.id === S.open ? " is-open" : "") + '" data-row data-id="' + p.id + '" role="option">' +
        '<span class="avatar ' + (p.status === "off" ? "off" : "pine") + '">' + D.initials(p) + "</span>" +
        '<div style="min-width:0"><div class="p-name"><span class="tx">' + FB.esc(D.displayName(p)) + "</span>" + (p.me ? '<span class="pill outline sm">Vos</span>' : "") +
        (p.status === "off" ? '<span class="pill sm">' + FB.icon("user-x", "icon-s") + "De baja</span>" : "") + "</div>" +
        (p.name ? '<div class="p-mail">' + FB.esc(p.email) + "</div>" : '<div class="p-mail">Sin nombre</div>') +
        '<div class="p-roles">' + rolePills(p) + "</div></div>" +
        '<div class="p-side">' + (p.last ? p.last : '<span class="never">Todavía no entró</span>') + '<div class="p-counts">' + counts(p) + "</div></div></div>";
    });
    box.innerHTML = html;
  }

  /* ---------------- La tarjeta (R3 a R5) ---------------- */
  // 02 · R7.11: al único Superadministrador activo nadie le corta sesiones, le quita el celular ni lo da de baja
  function soleSuper(p) { return p.roles.indexOf("superadmin") >= 0 && p.status !== "off" && D.PEOPLE.filter(function (x) { return x.status !== "off" && x.roles.indexOf("superadmin") >= 0; }).length === 1; }
  // 02 · R7.11 (Zócalo): el aviso nombra solo los permisos propios del Superadministrador que hay según lo instalado:
  // la clave de la IA, con la extensión «IA»; el certificado de ARCA, siempre (es del núcleo de Ferrebress, 02 · R7.4).
  // Sin ninguno, el aviso no aparece (la protección sigue igual).
  function soleWhy() {
    var own = [];
    if (FB.ext.installed("ai")) own.push("la clave de la IA");
    own.push("el certificado de ARCA");
    return own.length ? "Es el único que puede cargar " + own.join(" y ") : "";
  }
  function mayCut(p) { return D.viewerCan("cutSessions") && !D.hasMoreThanViewer(p) && !soleSuper(p); }
  function mayManage(p) { return D.viewerCan("managePeople") && !D.hasMoreThanViewer(p); }
  function phoneOf(p, s) { return s.phone ? p.phones.filter(function (x) { return x.id === s.phone; })[0] : null; }
  function howIcon(h) { return h === "huella" ? "fingerprint" : h === "código QR" ? "qr-code" : h === "sin conexión" ? "wifi-off" : "log-in"; }
  function sessionRow(p, s) {
    var by = s.by ? p.phones.filter(function (x) { return x.id === s.by; })[0] : null;
    return '<div class="dev-row" data-row data-kind="session" data-sid="' + s.id + '">' +
      '<span class="tile sm muted">' + FB.icon(/Android|iPhone/.test(s.browser) ? "smartphone" : "monitor", "icon-s") + "</span>" +
      '<div style="min-width:0"><div class="nm">' + FB.esc(s.device) + " <small>· " + s.browser + "</small></div>" +
      '<div class="dt"><span class="how">' + FB.icon(howIcon(s.how), "icon-s") + "Entró con " + (s.how === "sin conexión" ? "la huella, sin conexión" : s.how === "huella" ? "la huella" : s.how === "código QR" ? "el código QR" + (by ? " de " + FB.esc(by.device) : "") : "Google") + "</span> · " + s.since + " · último uso " + s.used + "</div></div>" +
      (mayCut(p) ? '<button class="btn sm btn-soft" data-act="close-session" tabindex="-1">Cerrar</button>' : "<span></span>") + "</div>";
  }
  function phoneRow(p, ph) {
    return '<div class="dev-row" data-row data-kind="phone" data-pid="' + ph.id + '">' +
      '<span class="tile sm muted">' + FB.icon("fingerprint", "icon-s") + "</span>" +
      '<div style="min-width:0"><div class="nm">' + FB.esc(ph.device) + " <small>· " + ph.browser + "</small></div>" +
      '<div class="dt">Vinculado el ' + ph.linked + " · último uso " + ph.used + "</div></div>" +
      (mayCut(p) ? '<button class="btn sm btn-soft" data-act="remove-phone" tabindex="-1">Quitar</button>' : "<span></span>") + "</div>";
  }
  function renderCard() {
    var box = $(".person-card");
    var p = D.person(S.open);
    if (!p) { box.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("user-round", "icon-xl") + '</div><div class="t-section">Elegí a alguien de la lista</div></div>'; return; }
    var never = !p.last, off = p.status === "off", more = D.hasMoreThanViewer(p);
    var acts = [];
    if (D.viewerCan("managePeople") && !more) acts.push('<button class="btn sm btn-soft" data-act="rename" data-key="N">' + FB.icon("pencil", "icon-s") + "Cambiar el nombre</button>");
    if (mayManage(p) && never) acts.push('<button class="btn sm btn-soft" data-act="email" data-key="M">' + FB.icon("mail", "icon-s") + "Cambiar el correo</button>");
    if (mayManage(p) && never) acts.push('<button class="btn sm btn-soft" data-act="delete" data-key="X">' + FB.icon("trash-2", "icon-s") + "Borrar</button>");
    if (mayManage(p) && !off && !p.me && !soleSuper(p)) acts.push('<button class="btn sm btn-danger" data-act="deactivate" data-key="D">' + FB.icon("user-x", "icon-s") + "Dar de baja</button>");
    if (mayManage(p) && off) acts.push('<button class="btn sm btn-dark" data-act="reactivate" data-key="D">' + FB.icon("user-check", "icon-s") + "Dar de alta</button>");

    var notes = [];
    // 1.5: cada aviso, en una línea; el porqué, en «?»
    function hq(t, txt) { return '<button class="help-q" data-help="' + FB.esc(txt) + '" data-help-title="' + t + '" aria-label="Por qué">?</button>'; }
    if (more) notes.push('<div class="notice info">' + FB.icon("shield-check", "icon") + '<span class="grow">Tiene permisos que vos no tenés</span>' + hq("Permisos", "No le podés cambiar el nombre ni el correo, darla de baja ni cortarle sesiones.") + "</div>");
    if (soleSuper(p) && !more && soleWhy()) notes.push('<div class="notice info">' + FB.icon("shield-check", "icon") + '<span class="grow">Único Superadministrador: no se corta ni se da de baja</span>' + hq("El único Superadministrador", soleWhy() + ". Para cortarle las sesiones, quitarle el celular o darlo de baja, primero dale el rol a otra persona.") + "</div>");
    if (off) notes.push('<div class="notice">' + FB.icon("user-x", "icon") + '<span class="grow">De baja desde el ' + p.offSince + "</span>" + hq("Dada de baja", "No entra: ve el mismo mensaje que una cuenta no autorizada. Conserva sus roles y vuelve con ellos si la das de alta; sus celulares con huella, no.") + "</div>");
    if (never && !off) notes.push('<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow">Todavía no entró · avisale por fuera</span>' + hq("Todavía no entró", "No le llega ningún correo: avisale vos. Mientras tanto se le puede cambiar el correo, o borrarla si fue un alta equivocada.") + "</div>");

    var sessions = p.sessions.slice();
    box.innerHTML =
      '<div class="pc-head">' +
      '  <span class="avatar lg ' + (off ? "off" : "pine") + '">' + D.initials(p) + "</span>" +
      '  <div style="min-width:0">' + (S.editingName ? nameEditor(p) : '<h2><span>' + FB.esc(D.displayName(p)) + "</span>" + (p.me ? '<span class="pill outline">Vos</span>' : "") + (off ? '<span class="pill">' + FB.icon("user-x", "icon-s") + "Dada de baja</span>" : '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Activa</span>") + "</h2>") +
      '    <div class="meta"><span>' + FB.icon("mail", "icon-s") + FB.esc(p.email) + "</span><span>" + FB.icon("log-in", "icon-s") + (p.last || "Todavía no entró") + "</span></div>" +
      "  </div>" +
      '  <div class="acts">' + acts.join("") + "</div>" +
      "</div>" +
      '<div class="pc-body">' + notes.join("") +
      '  <div style="display:grid;gap:10px"><h3 class="sec-title"><span class="grow">Roles · ' + p.roles.length + "</span>" +
      (D.viewerCan("manageRoles") ? '<button class="btn sm btn-plain" data-act="roles" data-key="L">' + FB.icon("shield-check", "icon-s") + "Cambiar los roles</button>" : "") + "</h3>" +
      '  <div class="pc-roles">' + p.roles.map(function (r) { var R = D.role(r); return '<div class="role-chip"><span class="tile sm">' + FB.icon(R.icon, "icon-s") + '</span><div style="min-width:0"><div class="nm">' + R.name + "</div>" + (R.desc ? '<div class="ds">' + FB.esc(R.desc) + "</div>" : "") + "</div></div>"; }).join("") + "</div></div>" +
      (D.core && !p.me ? "" : p.me ? // 02 · R5.1; sin «Usuarios completo», sin sesiones ni celulares (R8.4): la tarjeta propia no repite sus sesiones ni sus celulares: lleva a Configuración
        '  <button class="me-link" data-go="device-settings">' + FB.icon("settings", "icon") + '<span class="grow"><b>Tus sesiones y celulares</b><span class="quiet">En Configuración</span></span>' + FB.icon("chevron-right", "icon-s") + "</button>" +
        (D.viewerCan("managePeople") ? '<div class="quieter">' + FB.icon("info", "icon-s") + " A vos mismo te da de baja otra persona.</div>" : "") :
      '  <div style="display:grid;gap:8px"><h3 class="sec-title"><span class="grow">Sesiones abiertas · ' + sessions.length + "</span>" +
      (mayCut(p) && sessions.length > 1 ? '<button class="btn sm btn-plain" data-act="close-all" data-key="T">' + FB.icon("log-out", "icon-s") + "Cerrar todas</button>" : "") + "</h3>" +
      '  <div class="dev-list" data-list="sessions">' + (sessions.length ? sessions.map(function (s) { return sessionRow(p, s); }).join("") : '<div class="dev-empty">' + (off ? "Se cerraron todas al darla de baja." : "Ninguna abierta.") + "</div>") + "</div>" +
      "</div>" +
      '  <div style="display:grid;gap:8px"><h3 class="sec-title"><span class="grow">Celulares con huella · ' + p.phones.length + (mayCut(p) && p.phones.length ? " " + hq("Quitar un celular", "Cierra también su sesión y las de las computadoras que hizo entrar con su código, y le apaga «Trabajar sin conexión».") : "") + "</span></h3>" +
      '  <div class="dev-list" data-list="phones">' + (p.phones.length ? p.phones.map(function (ph) { return phoneRow(p, ph); }).join("") : '<div class="dev-empty">' + (off ? "Se quitaron al darla de baja: al volver, los vincula de nuevo." : "Ninguno: entra con Google" + (never ? " cuando entre por primera vez." : ".")) + "</div>") + "</div>" +
      "</div>") +
      "</div>";
    FB.decorate(box);
    if (S.editingName) { var inp = $("#pc-name"); inp.focus(); inp.select(); }
  }
  function nameEditor(p) {
    return '<div class="name-edit"><input id="pc-name" class="input" maxlength="60" value="' + FB.esc(p.name) + '" placeholder="' + (p.last ? "Vacío: el que trae Google" : "Vacío: se ve el correo") + '" aria-label="Nombre">' +
      '<button class="btn sm btn-primary" data-act="save-name">Guardar <span class="hint">Enter</span></button><button class="btn sm btn-plain" data-act="cancel-name">Cancelar</button></div>' +
      '<div class="quieter" style="margin-top:4px">Se ve en toda la aplicación; Google no lo pisa.</div>';
  }
  function select(id, keepMark) {
    S.open = id; S.editingName = false;
    $$(".p-row").forEach(function (r) { r.classList.toggle("is-open", r.dataset.id === id); });
    renderCard();
    if (!keepMark) { var r = $('.p-row[data-id="' + id + '"]'); if (r) FB.mark(r, list); }
  }
  function refresh() { renderList(); renderCard(); if (S.open) { var r = $('.p-row[data-id="' + S.open + '"]'); if (r) r.classList.add("is-open"); } }

  /* Otra persona la cambió antes (E30): no se guarda sobre un dato viejo */
  function raced(p) {
    if (!S.race || p.me) return false;
    S.race = false;
    FB.dialog({ size: "sm", icon: "triangle-alert", tone: "urgent", title: "No se guardó: " + FB.esc(D.displayName(p)) + " ya no está activa",
      body: '<p class="t-body" style="margin:0">La dio de baja Marcos Paz hace un momento, desde otra computadora. No se cambió nada: ahora ves cómo quedó.</p>',
      foot: '<span class="spacer"></span><button class="btn btn-primary" data-close data-key="E">Entendido</button>' });
    p.status = "off"; p.offSince = "08/12/2026"; p.sessions = []; p.phones = [];
    refresh();
    return true;
  }

  /* ---------------- Autorizar a alguien (R3.3, R3.8; pantalla 3 al autorizar) ---------------- */
  function roleOption(r, checked, locked, lockText) {
    return '<label class="role-opt' + (checked ? " is-on" : "") + (locked ? " is-locked" : "") + '" data-row data-rid="' + r.id + '">' +
      '<input type="checkbox" ' + (checked ? "checked " : "") + (locked ? "disabled " : "") + 'value="' + r.id + '">' +
      '<span class="tile">' + FB.icon(r.icon, "icon") + "</span>" +
      '<span style="min-width:0"><span class="nm" style="display:block">' + r.name + "</span>" + (r.desc ? '<span class="ds" style="display:block">' + FB.esc(r.desc) + "</span>" : "") +
      (locked ? '<span class="ds" style="display:flex;gap:4px;align-items:center;color:var(--text-2);font-weight:650">' + FB.icon("lock", "icon-s") + lockText + "</span>" : "") + "</span>" +
      '<span class="ct">' + r.perms.length + " permiso" + (r.perms.length === 1 ? "" : "s") + "</span></label>";
  }
  function superLocked(r) { return r.perms.some(function (x) { return D.SUPER_PERMS.indexOf(x) >= 0; }) && !D.viewerCan("aiKey"); }
  function wireRoleOpts(root, onChange) {
    FB.$$(".role-opt input", root).forEach(function (i) { i.addEventListener("change", function () { i.closest(".role-opt").classList.toggle("is-on", i.checked); if (onChange) onChange(); }); });
    return FB.list(FB.$(".role-opts", root), { rows: ".role-opt:not(.is-locked)", onEnter: function (el) { var i = FB.$("input", el); i.checked = !i.checked; i.dispatchEvent(new Event("change")); } });
  }
  function emailError(v, self) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Eso no parece un correo: va como nombre@gmail.com o el de la ferretería";
    var dup = D.PEOPLE.filter(function (p) { return p !== self && D.norm(p.email) === D.norm(v); })[0];
    if (dup) return "Ese correo ya está cargado: es de " + FB.esc(D.displayName(dup)) + (dup.status === "off" ? ", dada de baja. Si vuelve, dala de alta." : ".");
    return "";
  }
  function authorize() {
    var body = FB.h('<div style="display:grid;gap:16px">' +
      '<div class="field"><label for="au-mail">Correo de Google</label><input id="au-mail" class="input" type="email" placeholder="nombre@gmail.com" autocomplete="off" spellcheck="false"><div class="help">De cualquier cuenta de Google, también la de la ferretería.</div><div class="error-text" data-err="mail" hidden></div></div>' +
      '<div class="field"><label for="au-name">Nombre <span class="optional">opcional</span></label><input id="au-name" class="input" placeholder="Como lo llaman en el local" autocomplete="off"><div class="help">Si lo dejás vacío, se usa el que trae Google cuando entre; hasta entonces, el correo.</div></div>' +
      '<div class="field"><div class="label">Roles <span class="optional">al menos uno, elegido a mano</span></div><div class="role-opts">' +
      D.ROLES.map(function (r) { return roleOption(r, false, superLocked(r), "Lo da solo quien lo tiene"); }).join("") +
      '</div><div class="error-text" data-err="roles" hidden></div></div>' +
      '<div class="notice">' + FB.icon("mail", "icon") + '<span class="grow">No le mandamos ningún correo: avisale vos que ya puede entrar con esa cuenta.</span></div></div>');
    var d = FB.dialog({ size: "lg", icon: "user-plus", title: "Autorizar a alguien", subtitle: "Entra con su cuenta de Google y puede lo que permitan sus roles", body: body, focus: "#au-mail",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">' + FB.icon("user-plus", "icon-s") + 'Autorizar <span class="hint">Enter</span></button>' });
    wireRoleOpts(d.el, function () { FB.$('[data-err="roles"]', d.el).hidden = true; });
    var mail = FB.$("#au-mail", d.el);
    mail.addEventListener("input", function () { mail.classList.remove("is-invalid"); FB.$('[data-err="mail"]', d.el).hidden = true; });
    function ok() {
      var v = mail.value.trim(), err = emailError(v), e = FB.$('[data-err="mail"]', d.el), bad = false;
      if (err) { e.innerHTML = FB.icon("circle-alert", "icon-s") + err; e.hidden = false; mail.classList.add("is-invalid"); bad = true; }
      var picked = FB.$$(".role-opt input:checked", d.el).map(function (i) { return i.value; });
      if (!picked.length) { var er = FB.$('[data-err="roles"]', d.el); er.innerHTML = FB.icon("circle-alert", "icon-s") + "Elegí al menos un rol: así nadie entra con más de lo que necesita."; er.hidden = false; bad = true; }
      if (bad) { if (err) mail.focus(); return; }
      var name = FB.$("#au-name", d.el).value.trim();
      D.reauth("autorizar a alguien", function () {
        var p = { id: "n" + Date.now(), name: name, email: v, roles: picked, status: "active", last: null, sessions: [], phones: [] };
        D.PEOPLE.push(p); d.close(); S.filter = "all"; S.open = p.id; syncFilters(); refresh(); select(p.id);
        var row = $('.p-row[data-id="' + p.id + '"]'); if (row) row.classList.add("enter-row", "flash-ok");
        FB.toast("Autorizaste a " + FB.esc(name || v) + ". Avisale que ya puede entrar", { ok: true });
      });
    }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox") { e.preventDefault(); ok(); } });
  }

  /* ---------------- Los roles de una persona (02 · pantalla 3) ---------------- */
  function personRoles(p) {
    var had = p.roles.slice(), hadPerms = D.permsOf(p);
    var body = FB.h('<div class="pr-grid" style="display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:20px">' +
      '<div class="role-opts">' + D.ROLES.map(function (r) {
        var lockSuper = superLocked(r);
        var lockSelf = p.me && r.id === "superadmin" && had.indexOf("superadmin") >= 0;
        return roleOption(r, had.indexOf(r.id) >= 0, lockSuper || lockSelf, lockSelf ? "Te lo saca otra persona que lo tenga" : "Lo da y lo saca solo quien lo tiene");
      }).join("") + "</div>" +
      '<aside style="display:grid;gap:12px;align-content:start"><div class="t-label">Con este cambio</div><div class="pr-diff t-detail">Todavía no cambiaste nada.</div></aside></div>');
    var d = FB.dialog({ size: "xl", icon: "shield-check", title: "Los roles de " + FB.esc(D.displayName(p)), subtitle: "Puede todo lo que permite cualquiera de sus roles. Vale desde su próximo pedido, sin volver a entrar.", body: body,
      foot: '<div class="error-text" data-err style="flex:1" hidden></div><span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok" data-key="G" disabled>Guardar los roles</button>' });
    function picked() { return FB.$$(".role-opt input:checked", d.el).map(function (i) { return i.value; }); }
    function diff() {
      var now = picked(), nowPerms = {};
      now.forEach(function (r) { D.role(r).perms.forEach(function (x) { nowPerms[x] = true; }); });
      var gain = Object.keys(nowPerms).filter(function (x) { return hadPerms.indexOf(x) < 0; });
      var lose = hadPerms.filter(function (x) { return !nowPerms[x]; });
      var changed = now.length !== had.length || now.some(function (r) { return had.indexOf(r) < 0; });
      FB.$('[data-a="ok"]', d.el).disabled = !changed;
      FB.$("[data-err]", d.el).hidden = true;
      var box = FB.$(".pr-diff", d.el);
      if (!changed) { box.innerHTML = "Todavía no cambiaste nada."; return { gain: gain, lose: lose, now: now, changed: false }; }
      function listOf(ids, tone) { return ids.length ? '<div style="display:flex;flex-wrap:wrap;gap:4px">' + ids.slice(0, 8).map(function (x) { return '<span class="pill ' + tone + ' sm">' + D.PERMS[x].name + "</span>"; }).join("") + (ids.length > 8 ? '<span class="pill sm">y ' + (ids.length - 8) + " más</span>" : "") + "</div>" : '<span class="t-muted">Nada</span>'; }
      box.innerHTML = '<div style="display:grid;gap:12px"><div><div class="t-label" style="color:var(--success-text);margin-bottom:6px">Suma ' + gain.length + "</div>" + listOf(gain, "success") + "</div>" +
        '<div><div class="t-label" style="color:var(--error-text);margin-bottom:6px">Pierde ' + lose.length + "</div>" + listOf(lose, "error") + "</div>" +
        '<div class="t-detail">Queda con ' + Object.keys(nowPerms).length + " permisos.</div></div>";
      return { gain: gain, lose: lose, now: now, changed: true };
    }
    var rl = wireRoleOpts(d.el, diff);
    setTimeout(function () { var f = FB.$(".role-opt:not(.is-locked)", d.el); if (f) FB.mark(f, rl); }, 40);
    function ok() {
      var r = diff(); if (!r.changed) return;
      var e = FB.$("[data-err]", d.el), err = "";
      if (!r.now.length) err = "Tiene que quedar con al menos un rol. Para que no pueda nada, dala de baja.";
      else if (p.me && (r.lose.indexOf("manageRoles") >= 0 || r.lose.indexOf("managePeople") >= 0)) err = "No te podés sacar «" + (r.lose.indexOf("manageRoles") >= 0 ? "Administrar roles" : "Administrar personas") + "»: lo tiene que hacer otra persona.";
      if (err) { e.innerHTML = FB.icon("circle-alert", "icon-s") + err; e.hidden = false; return; }
      if (raced(p)) { d.close(); return; }
      var gives = r.now.some(function (x) { return had.indexOf(x) < 0; });
      var save = function () { p.roles = r.now; d.close(); refresh(); FB.toast("Cambiaste los roles de " + FB.esc(D.displayName(p)), { ok: true }); };
      if (gives) D.reauth("darle un rol", save); else save();
    }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
  }


  /* ---------------- Cambiar el nombre (R3.4, R3.5) y el correo (R3.6) ---------------- */
  function saveName() {
    var p = D.person(S.open), v = $("#pc-name").value.trim();
    if (!p.googleName && p.last) p.googleName = p.name; // en la maqueta, el de Google es el que tenía
    p.name = v || (p.last ? p.googleName : "");
    S.editingName = false; refresh();
    FB.toast(v ? "Ahora se llama «" + FB.esc(v) + "»" : "Volvió al nombre " + (p.last ? "de Google" : "del correo"), { ok: true });
  }
  function changeEmail(p) {
    var body = FB.h('<div class="field"><label for="em-mail">Correo de Google</label><input id="em-mail" class="input" type="email" value="' + FB.esc(p.email) + '" spellcheck="false"><div class="help">Se puede mientras no haya entrado nunca. Después, su cuenta queda atada.</div><div class="error-text" hidden></div></div>');
    var d = FB.dialog({ size: "sm", icon: "mail", title: "Cambiar el correo", subtitle: FB.esc(D.displayName(p)), body: body, focus: "#em-mail",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Guardar el correo <span class="hint">Enter</span></button>' });
    var inp = FB.$("#em-mail", d.el);
    function ok() {
      var v = inp.value.trim(), err = v === p.email ? "" : emailError(v, p), e = FB.$(".error-text", d.el);
      if (err) { e.innerHTML = FB.icon("circle-alert", "icon-s") + err; e.hidden = false; inp.classList.add("is-invalid"); inp.focus(); return; }
      if (v === p.email) { d.close(); return; }
      D.reauth("cambiar el correo", function () { p.email = v; d.close(); refresh(); FB.toast("Ahora entra con " + FB.esc(v) + "; el correo viejo ya no entra", { ok: true }); });
    }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  }

  /* ---------------- Borrar, dar de baja y de alta (R3.7, R4) ---------------- */
  function del(p) {
    var i = D.PEOPLE.indexOf(p), row = $('.p-row[data-id="' + p.id + '"]');
    if (row) row.classList.add("leave-row");
    setTimeout(function () { D.PEOPLE.splice(i, 1); S.open = ordered()[0].id; refresh(); select(S.open); FB.toast("Borraste el alta de " + FB.esc(p.email) + ": ese correo ya no entra", { ok: true, undo: function () { D.PEOPLE.splice(i, 0, p); S.open = p.id; refresh(); select(p.id); FB.toast("Volvió el alta de " + FB.esc(p.email), { ok: true }); } }); }, 200);   // 02 · R3.7
  }
  function deactivate(p) {
    var d = FB.dialog({ size: "", icon: "user-x", tone: "error", title: "¿Dar de baja a " + FB.esc(D.displayName(p)) + "?", subtitle: "La saca de todo, desde su próximo pedido",
      body: '<ul class="cut-list">' +
        (p.sessions.length ? "<li>" + FB.icon("log-out", "icon-s") + "<span>Se cierran sus " + p.sessions.length + " sesiones: cada dispositivo vuelve a la entrada con «Tu sesión se cerró desde otro dispositivo».</span></li>" : "") +
        (p.phones.length ? "<li>" + FB.icon("fingerprint", "icon-s") + "<span>Se le quita la huella de " + p.phones.length + " celular" + (p.phones.length > 1 ? "es" : "") + ", y con eso «Trabajar sin conexión».</span></li>" : "") +
        "<li>" + FB.icon("ban", "icon-s") + "<span>Ya no entra: ve el mismo mensaje que una cuenta no autorizada.</span></li>" +
        "<li>" + FB.icon("users", "icon-s") + "<span>Sigue en la lista, como dada de baja, con sus roles: si la das de alta, vuelve con ellos.</span></li></ul>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>No, dejarla</button><button class="btn btn-danger strong" data-a="ok" data-key="D">' + FB.icon("user-x", "icon-s") + "Dar de baja</button>" });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () {
      d.close(); if (raced(p)) return;
      p.status = "off"; p.offSince = "08/12/2026"; p.sessions = []; p.phones = []; refresh();
      FB.toast("Diste de baja a " + FB.esc(D.displayName(p)), { ok: true });
    });
  }
  function reactivate(p) {
    D.reauth("dar de alta", function () {
      p.status = "active"; refresh();
      FB.toast("Diste de alta a " + FB.esc(D.displayName(p)) + ": vuelve con " + p.roles.map(function (r) { return "«" + D.role(r).name + "»"; }).join(" y "), { ok: true });
    });
  }

  /* ---------------- Sesiones y celulares (R5.3 a R5.6) ---------------- */
  function closeSession(p, sid) {
    var s = p.sessions.filter(function (x) { return x.id === sid; })[0];
    var row = $('.dev-row[data-sid="' + sid + '"]'); if (row) row.classList.add("leave-row");
    setTimeout(function () { p.sessions = p.sessions.filter(function (x) { return x !== s; }); refresh(); markFirstDev(); }, 200);
    FB.toast("Cerraste la sesión de " + FB.esc(s.device) + ": vuelve a la entrada con su próximo pedido", { ok: true });
  }
  function closeAll(p) {
    var n = p.sessions.length;
    var d = FB.dialog({ size: "sm", icon: "log-out", tone: "urgent", title: "¿Cerrar las " + n + " sesiones?", subtitle: FB.esc(D.displayName(p)),
      body: '<p class="t-body" style="margin:0">Cada dispositivo vuelve a la entrada con su próximo pedido. Sirve para un celular robado del que no sabés cuál es la sesión.' + (p.me ? " La de esta computadora sigue abierta." : "") + "</p>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger strong" data-a="ok" data-key="T">Cerrar las ' + n + "</button>" });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close(); if (raced(p)) return; p.sessions = []; refresh(); FB.toast("Cerraste las " + n + " sesiones de " + FB.esc(D.displayName(p)), { ok: true }); });
  }
  function cutPhone(p, phoneId) {
    var ph = p.phones.filter(function (x) { return x.id === phoneId; })[0];
    var cut = p.sessions.filter(function (s) { return s.phone === phoneId || s.by === phoneId; });
    p.phones = p.phones.filter(function (x) { return x !== ph; });
    p.sessions = p.sessions.filter(function (s) { return cut.indexOf(s) < 0; });
    return { phone: ph, sessions: cut };
  }
  function removePhone(p, pid) {
    var row = $('.dev-row[data-pid="' + pid + '"]'); if (row) row.classList.add("leave-row");
    var r = cutPhone(p, pid);
    setTimeout(function () { refresh(); markFirstDev(); }, 200);
    FB.toast("Quitaste la huella de " + FB.esc(r.phone.device) + (r.sessions.length ? ": también se cerr" + (r.sessions.length > 1 ? "aron " + r.sessions.length + " sesiones" : "ó su sesión") : ""), { ok: true });
  }

  /* ---------------- Se perdió un celular (R5.7) ---------------- */
  function phonesToCut(p) {
    var out = p.phones.map(function (ph) {
      return { id: ph.id, device: ph.device, browser: ph.browser, print: true, session: p.sessions.filter(function (s) { return s.phone === ph.id; })[0], qr: p.sessions.filter(function (s) { return s.by === ph.id; }) };
    });
    p.sessions.forEach(function (s) { if (!s.phone && !s.by && /Android|iPhone/.test(s.browser)) out.push({ id: "s:" + s.id, device: s.device, browser: s.browser, print: false, session: s, qr: [] }); });
    return out;
  }
  function lostPhone() {
    var people = D.PEOPLE.filter(function (p) { return p.status === "active" && !D.hasMoreThanViewer(p) && phonesToCut(p).length; });
    var pickedP = S.open && people.filter(function (p) { return p.id === S.open; })[0] ? S.open : null, pickedPh = null;
    var body = FB.h('<div class="lost"><div class="col"><div class="t-label">¿De quién es?</div><div class="who" style="display:grid;gap:2px"></div><div class="t-detail" style="margin-top:6px">Están solo las personas con algún celular para cortar.</div></div>' +
      '<div class="col"><div class="t-label">¿Cuál?</div><div class="which" style="display:grid;gap:4px"></div><div class="what"></div></div></div>');
    var d = FB.dialog({ size: "lg", icon: "smartphone", tone: "error", title: "Se perdió un celular", subtitle: "Corta todo lo de ese celular de un toque: sus sesiones, las computadoras que hizo entrar y su huella", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger strong" data-a="cut" data-key="C" disabled>' + FB.icon("scissors", "icon-s") + "Cortar</button>" });
    var whoList = FB.list(FB.$(".who", d.el), { rows: ".pick", onEnter: function (el) { el.click(); } });
    function render() {
      FB.$(".who", d.el).innerHTML = people.map(function (p) { var n = phonesToCut(p).length; return '<button class="pick' + (p.id === pickedP ? " is-selected" : "") + '" data-p="' + p.id + '"><span class="avatar pine">' + D.initials(p) + '</span><span style="min-width:0"><span class="nm" style="display:block">' + FB.esc(D.displayName(p)) + (p.me ? " (vos)" : "") + '</span><span class="dt" style="display:block">' + n + " celular" + (n > 1 ? "es" : "") + "</span></span></button>"; }).join("");
      var p = pickedP ? D.person(pickedP) : null, phs = p ? phonesToCut(p) : [];
      if (p && phs.length === 1) pickedPh = phs[0].id;
      FB.$(".which", d.el).innerHTML = !p ? '<div class="t-detail">Elegí primero de quién es.</div>' : phs.map(function (ph) {
        var bits = []; if (ph.session) bits.push("sesión abierta"); if (ph.print) bits.push("con huella"); if (ph.qr.length) bits.push("hizo entrar " + ph.qr.length + " computadora" + (ph.qr.length > 1 ? "s" : ""));
        return '<button class="pick' + (ph.id === pickedPh ? " is-selected" : "") + '" data-ph="' + ph.id + '"><span class="tile sm muted">' + FB.icon("smartphone", "icon-s") + '</span><span style="min-width:0"><span class="nm" style="display:block">' + FB.esc(ph.device) + ' <small class="t-detail">· ' + ph.browser + '</small></span><span class="dt" style="display:block">' + bits.join(" · ") + "</span></span></button>";
      }).join("");
      var ph = phs.filter(function (x) { return x.id === pickedPh; })[0];
      FB.$(".what", d.el).innerHTML = ph ? '<div class="t-label" style="margin:10px 0 8px">Se corta, sin confirmación</div><ul class="cut-list">' +
        (ph.session ? "<li>" + FB.icon("log-out", "icon-s") + "<span>La sesión abierta en " + FB.esc(ph.device) + ": vuelve a la entrada.</span></li>" : "") +
        ph.qr.map(function (s) { return "<li>" + FB.icon("monitor", "icon-s") + "<span>La sesión de " + FB.esc(s.device) + ", que entró con su código.</span></li>"; }).join("") +
        (ph.print ? "<li>" + FB.icon("fingerprint", "icon-s") + "<span>Su huella: deja de entrar con ella, de aprobar computadoras y de trabajar sin conexión.</span></li>" : "") + "</ul>" : "";
      FB.$('[data-a="cut"]', d.el).disabled = !ph;
      FB.$$("[data-p]", d.el).forEach(function (b) { b.addEventListener("click", function () { pickedP = b.dataset.p; pickedPh = null; render(); var f = FB.$("[data-ph]", d.el); if (f) FB.mark(FB.$(".pick.is-selected[data-ph]", d.el) || f, whichList); }); });
      FB.$$("[data-ph]", d.el).forEach(function (b) { b.addEventListener("click", function () { pickedPh = b.dataset.ph; render(); FB.$('[data-a="cut"]', d.el).focus(); }); });
    }
    var whichList = FB.list(FB.$(".which", d.el), { rows: ".pick", onEnter: function (el) { el.click(); } });
    render();
    FB.$('[data-a="cut"]', d.el).addEventListener("click", function () {
      var p = D.person(pickedP), ph = phonesToCut(p).filter(function (x) { return x.id === pickedPh; })[0];
      var lines = [];
      if (ph.print) cutPhone(p, ph.id); else p.sessions = p.sessions.filter(function (s) { return s !== ph.session; });
      if (ph.session) lines.push("Se cerró la sesión de " + FB.esc(ph.device) + ".");
      ph.qr.forEach(function (s) { lines.push("Se cerró la sesión de " + FB.esc(s.device) + ", que entró con su código."); });
      if (ph.print) lines.push("Se le quitó la huella y «Trabajar sin conexión».");
      d.body.innerHTML = '<div class="receipt fade-in"><div class="t-section">' + FB.icon("circle-check", "icon-l") + "Cortaste " + FB.esc(ph.device) + " de " + FB.esc(D.displayName(p)) + '</div><ul class="cut-list">' + lines.map(function (l) { return "<li>" + FB.icon("check", "icon-s") + "<span>" + l + "</span></li>"; }).join("") + '</ul><div class="t-detail">Queda en Quién hizo qué. Si aparece, se vincula de nuevo.</div></div>';
      FB.$(".dialog-foot", d.el).innerHTML = '<span class="spacer"></span><button class="btn btn-primary" data-close data-key="L">Listo <span class="hint">Enter</span></button>';
      FB.$("[data-close]", FB.$(".dialog-foot", d.el)).addEventListener("click", function () { d.close(); });
      FB.decorate(d.el); FB.$("[data-close]", FB.$(".dialog-foot", d.el)).focus();
      refresh();
    });
    setTimeout(function () { var f = FB.$(".pick.is-selected", d.el) || FB.$(".pick", d.el); if (f) FB.mark(f, whoList); }, 40);
  }

  /* ---------------- «Ya no tenés permiso» (R7.8, E48) ---------------- */
  function lostPermission() {
    var sec = $(".screen"); var n = 5;
    sec.innerHTML = '<div class="card no-permission lost-perm fade-in"><div class="door">' + FB.icon("lock", "icon-xl") + '</div><div><h2 class="t-section">Ya no tenés permiso para Usuarios</h2>' +
      '<p class="t-body" style="margin:0">Marcos Paz te sacó el rol «Administrador» hace un momento. Lo que estabas haciendo en otra parte sigue como lo dejaste.</p>' +
      '<dl class="who"><div><dt>Tenías</dt><dd style="margin:0">Administrador, Vendedor</dd></div><div><dt>Ahora tenés</dt><dd style="margin:0">Vendedor</dd></div></dl>' +
      '<div style="display:flex;gap:12px;align-items:center"><button class="btn btn-primary" data-go="sale" data-key="I">Ir a Vender</button><span class="t-detail">Vas sola en <b class="count-down">5</b> segundos.</span></div></div></div>';
    $$('.header .actions, .tabs').forEach(function (el) { el.style.visibility = "hidden"; });
    FB.decorate(sec);
    var t = setInterval(function () { n--; var c = $(".count-down"); if (c) c.textContent = n; if (n <= 0) { clearInterval(t); FB.go("sale"); } }, 1000);
  }

  /* ---------------- Conectar ---------------- */
  function syncFilters() {
    $$("[data-filter]").forEach(function (c) { c.classList.toggle("is-selected", c.dataset.filter === S.filter); });
    $("#us-role").value = S.role;
  }
  function markFirstDev() { if (!cardList) return; var r = FB.$$(".dev-row", $(".person-card"))[0]; if (r && FB.marked() && FB.marked().closest && !document.contains(FB.marked())) FB.mark(r, cardList); }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    D.quietDialogs();
    if (!FB.ext.installed("users-full")) D.applyCore();   // 02 · R8: la versión del núcleo
    if (!FB.can("users")) return; // Sin permiso: lo muestra el marco, sin los botones de la cabecera (R7.7)
    // Lo que no se puede usar no aparece (R7.7)
    $$("[data-need]").forEach(function (b) { if (b.dataset.need.split(" ").some(function (x) { return !D.viewerCan(x); })) b.remove(); });
    if (!D.viewerCan("manageRoles")) $$('.tab[data-go="roles"]').forEach(function (t) { t.remove(); });
    if (D.core) $("#us-role").style.display = "none";   // 02 · R8.1: sin el filtro por rol
    $("#us-role").innerHTML = '<option value="">Todos los roles</option>' + D.ROLES.map(function (r) { return '<option value="' + r.id + '">' + r.name + "</option>"; }).join("");
    var input = $("#us-q");
    list = FB.list($(".people-list"), { rows: ".p-row", input: input, onEnter: function (el) {
      select(el.dataset.id, true);
      var first = $(".person-card .dev-row"); if (first) FB.mark(first, cardList);
    } });
    cardList = FB.list($(".person-card"), { rows: ".dev-row", when: function () { return false; }, onEnter: function (el) { var b = FB.$("button", el); if (b) b.click(); } });
    if (!S.open) S.open = ordered()[0].id; // al abrir, la primera de la lista elegida
    renderList(); renderCard();
    var first = $('.p-row[data-id="' + S.open + '"]'); if (first) FB.mark(first, list);
    input.focus();

    input.addEventListener("input", function () { S.query = input.value; renderList(); var r = $(".p-row"); if (r) FB.mark(r, list); });
    $("#us-role").addEventListener("change", function () { S.role = this.value; renderList(); });
    $$("[data-filter]").forEach(function (c) { c.addEventListener("click", function () { S.filter = c.dataset.filter; syncFilters(); renderList(); }); });
    $(".people-list").addEventListener("click", function (e) { var r = e.target.closest(".p-row"); if (r) select(r.dataset.id, false); });

    FB.onKey = function (e) {
      if (FB.top()) return false;
      var m = FB.marked();
      if (m && m.classList.contains("dev-row") && (e.key === "ArrowLeft" || e.key === "Escape")) { var r = $('.p-row[data-id="' + S.open + '"]'); if (r) { FB.mark(r, list); input.focus(); } return true; }
      if (document.activeElement && document.activeElement.id === "pc-name") {
        if (e.key === "Enter") { saveName(); return true; }
        if (e.key === "Escape") { S.editingName = false; renderCard(); return true; }
      }
      // ↑ ↓ con la marca en la tarjeta: recorren sus sesiones y celulares (R5.8)
      if (m && m.classList.contains("dev-row") && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        var rows = FB.$$(".dev-row", $(".person-card")), i = rows.indexOf(m);
        FB.mark(rows[Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))], cardList); return true;
      }
      return false;
    };

    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b || b.closest(".dialog,.popover")) return;
      var p = D.person(S.open);
      switch (b.dataset.act) {
        case "authorize": authorize(); break;
        case "lost": lostPhone(); break;
        case "clear-filters": S.filter = "all"; S.role = ""; S.query = ""; input.value = ""; syncFilters(); renderList(); break;
        case "rename": S.editingName = true; renderCard(); break;
        case "save-name": saveName(); break;
        case "cancel-name": S.editingName = false; renderCard(); break;
        case "email": changeEmail(p); break;
        case "delete": if (!raced(p)) del(p); break;
        case "deactivate": deactivate(p); break;
        case "reactivate": if (!raced(p)) reactivate(p); break;
        case "roles": personRoles(p); break;
        case "close-session": if (!raced(p)) closeSession(p, b.closest(".dev-row").dataset.sid); break;
        case "close-all": closeAll(p); break;
        case "remove-phone": if (!raced(p)) removePhone(p, b.closest(".dev-row").dataset.pid); break;
      }
    });

    FB.addState({ id: "as", label: "Lo que puede quien mira (Lucía)", value: D.asState, options: [["all", "Administrador: todo menos lo del Superadministrador"], ["no-roles", "Sin «Administrar roles»"], ["no-cut", "Sin «Cortar sesiones y huellas»"], ["view-only", "Solo «Ver las personas»"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.set("as", v); location.href = u.toString(); } });
    FB.addState({ id: "fresh", label: "Entró con Google", value: D.fresh ? "yes" : "no", options: [["no", "Hace más de 5 minutos: pide Google"], ["yes", "Hace menos de 5 minutos"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.set("fresh", v); location.href = u.toString(); } });
    FB.addState({ id: "race", label: "Otra persona", value: S.race ? "yes" : "no", options: [["no", "Nadie más cambia nada"], ["yes", "Dio de baja a la elegida recién (E30)"]],
      onChange: function (v) { S.race = v === "yes"; } });
    FB.addState({ id: "lost", label: "Mientras mira", value: "no", options: [["no", "Sigue con su permiso"], ["yes", "Le sacan el rol (R7.8)"]],
      onChange: function (v) { if (v === "yes") lostPermission(); } });
    if (q0.get("lost") === "yes") lostPermission();
  });
})();
