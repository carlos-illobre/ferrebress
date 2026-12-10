/* Usuarios en el celular (02 · pantalla 1), con «Autorizar a alguien», «Los roles de una persona»
   (pantalla 3: «¿Qué puede hacer…?»), «Se perdió un celular» y la tarjeta de cada persona, que entra
   desde la derecha. El buscador y los filtros de la computadora van en la hoja «Buscar usuario».
   Datos: people.js (los mismos que la computadora). Estados: ?as=no-roles|no-cut|view-only|super,
   ?fresh=yes, ?race=yes, ?lost=yes, ?p=<id> (abre la tarjeta). */
(function () {
  "use strict";
  var D = window.PEOPLE_DATA;
  var FB, $, $$;
  var q0 = new URLSearchParams(location.search);
  var S = { filter: "all", role: "", q: "", race: q0.get("race") === "yes", card: null, cardId: null };

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="find" aria-label="Buscar usuario"><i class="icon" data-icon="search"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div data-counts></div><div data-lost></div><div data-active></div><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Quién puede qué (R7.11; R3.3) ---------------- */
  // 02 · R7.11 (Zócalo): el aviso nombra solo los permisos propios del Superadministrador que hay según lo instalado:
  // la clave de la IA, con la extensión «IA»; el certificado de ARCA, siempre (es del núcleo de Ferrebress, 02 · R7.4).
  // Sin ninguno, el aviso no aparece (la protección sigue igual).
  function soleWhy() {
    var own = [];
    if (FB.ext.installed("ai")) own.push("la clave de la IA");
    own.push("el certificado de ARCA");
    return own.length ? "Es el único que puede cargar " + own.join(" y ") : "";
  }
  function soleSuper(p) { return p.roles.indexOf("superadmin") >= 0 && p.status !== "off" && D.PEOPLE.filter(function (x) { return x.status !== "off" && x.roles.indexOf("superadmin") >= 0; }).length === 1; }
  function mayCut(p) { return D.viewerCan("cutSessions") && !D.hasMoreThanViewer(p) && !soleSuper(p); }
  function mayManage(p) { return D.viewerCan("managePeople") && !D.hasMoreThanViewer(p); }
  function mayAuthorize() { return D.viewerCan("managePeople") && D.viewerCan("manageRoles"); }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }
  function name(p) { return FB.esc(D.displayName(p)); }

  /* ---------------- La lista (R3.1) ---------------- */
  function ordered() {
    var me = D.PEOPLE.filter(function (p) { return p.id === D.viewer.id; });
    var on = D.PEOPLE.filter(function (p) { return p.id !== D.viewer.id && p.status === "active"; });
    var off = D.PEOPLE.filter(function (p) { return p.id !== D.viewer.id && p.status !== "active"; });
    function by(a, b) { return D.norm(D.displayName(a)).localeCompare(D.norm(D.displayName(b))); }
    return me.concat(on.sort(by), off.sort(by));
  }
  function visible() {
    var qn = D.norm(S.q.trim());
    return ordered().filter(function (p) {
      if (S.filter === "active" && p.status !== "active") return false;
      if (S.filter === "off" && p.status === "active") return false;
      if (S.role && p.roles.indexOf(S.role) < 0) return false;
      if (qn && D.norm(p.name + " " + p.email).indexOf(qn) < 0) return false;
      return true;
    });
  }
  function rowHtml(p) {
    var never = !p.last, off = p.status !== "active", me = p.id === D.viewer.id;
    var counts = (p.sessions.length ? '<span class="ic">' + FB.icon("monitor", "icon-s") + p.sessions.length + "</span>" : "") + (p.phones.length ? '<span class="ic">' + FB.icon("fingerprint", "icon-s") + p.phones.length + "</span>" : "");
    return '<button class="item p-row' + (off ? " is-off" : "") + '" data-p="' + p.id + '">' +
      '<span class="avatar ' + (off ? "off" : "pine") + '">' + D.initials(p) + "</span>" +
      '<div class="main"><div class="p-name"><span class="tx">' + name(p) + "</span>" + (me ? '<span class="pill outline sm">Vos</span>' : "") + "</div>" +
      (p.name ? '<div class="p-mail">' + FB.esc(p.email) + "</div>" : '<div class="p-mail">Sin nombre: se ve el correo</div>') +
      '<div class="p-meta">' + (off ? "<span>De baja desde el " + p.offSince + "</span>" : never ? '<span class="never">Todavía no entró</span>' : "<span>" + p.last + "</span>") + counts + "</div>" +
      '<div class="pills">' + p.roles.map(function (r) { return '<span class="pill pine sm">' + D.role(r).name + "</span>"; }).join("") + (off ? '<span class="pill sm off">' + FB.icon("user-x", "icon-s") + "De baja</span>" : "") + "</div></div>" +
      FB.icon("chevron-right", "icon chev") + "</button>";
  }
  function renderCounts() {
    var all = D.PEOPLE.length, on = D.PEOPLE.filter(function (p) { return p.status === "active"; }).length;
    $("[data-counts]").innerHTML = '<div class="us-counts" role="radiogroup" aria-label="Mostrar">' +
      [["all", "Todas", all], ["active", "Activas", on], ["off", "De baja", all - on]].map(function (c) {
        return '<button class="stat' + (S.filter === c[0] ? " is-selected" : "") + '" role="radio" aria-checked="' + (S.filter === c[0]) + '" data-filter="' + c[0] + '"><span class="label">' + c[1] + '</span><span class="value num">' + c[2] + "</span></button>";
      }).join("") + "</div>";
    $("[data-lost]").innerHTML = D.viewerCan("cutSessions") ? '<button class="us-lost" data-act="lost"><span class="tile">' + FB.icon("smartphone", "icon") + '</span><span><b>Se perdió un celular</b></span>' + FB.icon("chevron-right", "icon chev") + "</button>" : "";
    var act = [];
    if (S.q.trim()) act.push('<button class="chip is-selected" data-clear="q">«' + FB.esc(S.q.trim()) + '»' + FB.icon("x", "icon-s") + "</button>");
    if (S.role) act.push('<button class="chip is-selected" data-clear="role">' + D.role(S.role).name + FB.icon("x", "icon-s") + "</button>");
    $("[data-active]").innerHTML = act.length ? '<div class="us-active-filters">' + act.join("") + "</div>" : "";
    FB.decorate($(".screen"));
  }
  function renderList() {
    renderCounts();
    var list = visible(), box = $("[data-list]");
    if (!list.length) {
      box.innerHTML = '<div class="card" style="margin-top:12px"><div class="empty"><div class="badge">' + FB.icon("search-x", "icon-xl") + '</div><div class="t-section">Nadie coincide</div><button class="btn" data-act="clear-all">' + FB.icon("filter-x", "icon-s") + "Sacar los filtros</button></div></div>";
      FB.decorate(box); return;
    }
    var me = list.filter(function (p) { return p.id === D.viewer.id; });
    var on = list.filter(function (p) { return p.id !== D.viewer.id && p.status === "active"; });
    var off = list.filter(function (p) { return p.status !== "active"; });
    var html = "";
    if (me.length) html += '<div class="list" style="margin-top:12px">' + me.map(rowHtml).join("") + "</div>";
    if (on.length) html += '<div class="section-title">Activas <span class="t-detail">' + on.length + '</span></div><div class="list">' + on.map(rowHtml).join("") + "</div>";
    if (off.length) html += '<div class="section-title">Dadas de baja <span class="t-detail">' + off.length + '</span></div><div class="list">' + off.map(rowHtml).join("") + "</div>";
    box.innerHTML = html;
    FB.decorate(box);
  }
  function renderBar() {
    var b = $(".ph-actionbar");
    b.innerHTML = mayAuthorize() ? '<button class="btn btn-primary lg block" data-act="authorize">' + FB.icon("user-plus", "icon") + "Autorizar a alguien</button>" : "";
    FB.decorate(b);
  }

  /* ---------------- Buscar usuario: el buscador y los filtros de la computadora, en una hoja ---------------- */
  function find() {
    var body = FB.h('<div class="find">' +
      '<label class="search" for="us-q">' + FB.icon("search", "icon") + '<input id="us-q" placeholder="Nombre o correo" autocomplete="off" spellcheck="false" enterkeyhint="search" value="' + FB.esc(S.q) + '"><button class="clear" data-a="clear-q" aria-label="Borrar"' + (S.q ? "" : " hidden") + ">" + FB.icon("x", "icon-s") + "</button></label>" +
      '<div><div class="section-title" style="margin-top:0">Mostrar</div><div class="segmented block" data-seg>' +
      [["all", "Todas"], ["active", "Activas"], ["off", "De baja"]].map(function (c) { return '<button data-f="' + c[0] + '"' + (S.filter === c[0] ? ' class="is-selected"' : "") + ">" + c[1] + "</button>"; }).join("") + "</div></div>" +
      '<div' + (D.core ? ' style="display:none"' : "") + '><div class="section-title" style="margin-top:0">Rol</div><div class="chips" data-roles>' +
      '<button class="chip' + (!S.role ? " is-selected" : "") + '" data-r="">Todos los roles</button>' +
      D.ROLES.map(function (r) { var n = D.PEOPLE.filter(function (p) { return p.roles.indexOf(r.id) >= 0; }).length; return '<button class="chip' + (S.role === r.id ? " is-selected" : "") + '" data-r="' + r.id + '">' + r.name + ' <span class="n">' + n + "</span></button>"; }).join("") + "</div></div>" +
      '<div class="t-detail" data-n></div></div>');
    var s = FB.sheet({ title: "Buscar usuario", icon: "search", size: "tall", body: body,
      foot: '<button class="btn btn-plain" data-a="clear">Sacar los filtros</button><button class="btn btn-primary" data-close>Ver</button>' });
    var inp = FB.$("#us-q", s.el);
    function upd() { FB.$("[data-n]", s.el).textContent = plural(visible().length, "persona", "personas"); FB.$('[data-a="clear-q"]', s.el).hidden = !inp.value; renderList(); }
    inp.addEventListener("input", function () { S.q = inp.value; upd(); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.blur(); s.close("ok"); } });
    FB.$('[data-a="clear-q"]', s.el).addEventListener("click", function () { inp.value = ""; S.q = ""; upd(); });
    FB.$$("[data-f]", s.el).forEach(function (b) { b.addEventListener("click", function () { S.filter = b.dataset.f; FB.$$("[data-f]", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); upd(); }); });
    FB.$$("[data-r]", s.el).forEach(function (b) { b.addEventListener("click", function () { S.role = b.dataset.r; FB.$$("[data-r]", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); upd(); }); });
    FB.$('[data-a="clear"]', s.el).addEventListener("click", function () { S.q = ""; S.role = ""; S.filter = "all"; s.close("ok"); renderList(); });
    upd();
  }

  /* ---------------- La tarjeta (R3 a R5): una página que entra desde la derecha ---------------- */
  function phoneOf(p, s) { return s.phone ? p.phones.filter(function (x) { return x.id === s.phone; })[0] : null; }
  function howIcon(h) { return h === "huella" ? "fingerprint" : h === "código QR" ? "qr-code" : h === "sin conexión" ? "wifi-off" : "log-in"; }
  function howText(p, s) {
    var by = s.by ? p.phones.filter(function (x) { return x.id === s.by; })[0] : null;
    return s.how === "sin conexión" ? "Huella, sin conexión" : s.how === "huella" ? "Huella" : s.how === "código QR" ? "Código QR" + (by ? " de " + FB.esc(by.device) : "") : "Google";
  }
  function sessionRow(p, s) {
    return '<div class="item dev-row" data-sid="' + s.id + '"><span class="tile sm muted">' + FB.icon(/Android|iPhone/.test(s.browser) ? "smartphone" : "monitor", "icon-s") + "</span>" +
      '<div class="main"><div class="t-row">' + FB.esc(s.device) + '</div><div class="t-detail">' + s.browser + '</div><div class="t-detail"><span class="how">' + FB.icon(howIcon(s.how), "icon-s") + howText(p, s) + "</span> · " + s.since + " · usada " + s.used + "</div></div>" +
      (mayCut(p) ? '<button class="btn sm btn-soft" data-act="close-session" data-net>Cerrar</button>' : "") + "</div>";
  }
  function phoneRow(p, ph) {
    return '<div class="item dev-row" data-pid="' + ph.id + '"><span class="tile sm muted">' + FB.icon("fingerprint", "icon-s") + "</span>" +
      '<div class="main"><div class="t-row">' + FB.esc(ph.device) + '</div><div class="t-detail">' + ph.browser + '</div><div class="t-detail">Vinculado el ' + ph.linked + " · usado " + ph.used + "</div></div>" +
      (mayCut(p) ? '<button class="btn sm btn-soft" data-act="remove-phone">Quitar</button>' : "") + "</div>";
  }
  function cardHtml(p) {
    var never = !p.last, off = p.status !== "active", more = D.hasMoreThanViewer(p), me = p.id === D.viewer.id;
    var notes = [];
    function hq(t, txt) { return '<button class="help-q" data-help="' + FB.esc(txt) + '" data-help-title="' + t + '" aria-label="Por qué">?</button>'; }
    if (more) notes.push('<div class="notice info">' + FB.icon("shield-check", "icon") + '<span class="grow">Tiene permisos que vos no tenés</span>' + hq("Permisos", "No le cambiás el nombre, el correo ni las sesiones.") + "</div>");
    if (soleSuper(p) && !more && soleWhy()) notes.push('<div class="notice info">' + FB.icon("shield-check", "icon") + '<span class="grow">Único Superadministrador: no se corta ni se da de baja</span>' + hq("El único Superadministrador", soleWhy() + ". Para cortarle las sesiones, quitarle el celular o darlo de baja, primero dale el rol a otra persona.") + "</div>");
    if (off) notes.push('<div class="notice">' + FB.icon("user-x", "icon") + '<span class="grow">De baja desde el ' + p.offSince + "</span>" + hq("De baja", "Conserva sus roles; sus celulares con huella, no.") + "</div>");
    if (never && !off) notes.push('<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow">Todavía no entró · avisale vos</span>' + hq("Todavía no entró", "No le llega ningún correo. Mientras tanto se le puede cambiar el correo o borrarla.") + "</div>");
    var roles = p.roles.map(function (r) { var R = D.role(r); return '<div class="item role-line"><span class="tile sm">' + FB.icon(R.icon, "icon-s") + '</span><div class="main"><div class="t-row">' + R.name + "</div>" + (R.short || R.desc ? D.descFold(R, "t-detail") : "") + "</div></div>"; }).join("");
    var bottom = [];
    if (mayManage(p) && !off && !me && !soleSuper(p)) bottom.push('<button class="btn btn-danger block" data-act="deactivate" data-net>' + FB.icon("user-x", "icon-s") + "Dar de baja</button>");
    if (mayManage(p) && off) bottom.push('<button class="btn btn-dark block" data-act="reactivate" data-net>' + FB.icon("user-check", "icon-s") + "Dar de alta</button>");
    if (mayManage(p) && never) bottom.push('<button class="btn block" data-act="delete">' + FB.icon("trash-2", "icon-s") + "Borrar</button>");
    return '<div class="pc fade-in">' +
      '<div class="pc-head"><span class="avatar ' + (off ? "off" : "pine") + '">' + D.initials(p) + "</span>" +
      "<h2>" + name(p) + '</h2><div class="pills">' + (me ? '<span class="pill outline">Vos</span>' : "") + (off ? '<span class="pill">' + FB.icon("user-x", "icon-s") + "De baja</span>" : '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Activa</span>") + "</div>" +
      '<div class="meta"><span>' + FB.icon("mail", "icon-s") + FB.esc(p.email) + "</span><span>" + FB.icon("log-in", "icon-s") + (p.last || "Todavía no entró") + "</span></div></div>" +
      notes.join("") +
      '<div class="pc-sec"><div class="section-title">Roles <span class="n">' + p.roles.length + "</span>" + (D.viewerCan("manageRoles") && !more && !off ? '<button class="btn sm btn-soft" data-act="roles" data-net>' + FB.icon("shield-check", "icon-s") + "Cambiar</button>" : "") + '</div><div class="list">' + roles + "</div></div>" +
      (D.core && !me ? "" : me ? // 02 · R5.1: lo propio, en Configuración; sin «Usuarios completo», sin sesiones (R8.4)
        '<button class="me-link" data-go="device-settings">' + FB.icon("settings", "icon") + '<span class="grow"><b>Tus sesiones y celulares</b><span class="quiet">En Configuración</span></span>' + FB.icon("chevron-right", "icon-s") + "</button>" :
      '<div class="pc-sec"><div class="section-title">Sesiones abiertas <span class="n">' + p.sessions.length + "</span>" + (mayCut(p) && p.sessions.length > 1 ? '<button class="btn sm btn-soft" data-act="close-all">' + FB.icon("log-out", "icon-s") + "Cerrar todas</button>" : "") + "</div>" +
      '<div class="list">' + (p.sessions.length ? p.sessions.map(function (s) { return sessionRow(p, s); }).join("") : '<div class="dev-empty">' + (off ? "Se cerraron al darla de baja." : "Ninguna abierta.") + "</div>") + "</div>" +
      "</div>" +
      '<div class="pc-sec"><div class="section-title">Celulares con huella <span class="n">' + p.phones.length + "</span>" + (mayCut(p) && p.phones.length ? hq("Quitar un celular", "Cierra su sesión y las de las computadoras que hizo entrar, y le apaga «Trabajar sin conexión».") : "") + "</div>" +
      '<div class="list">' + (p.phones.length ? p.phones.map(function (ph) { return phoneRow(p, ph); }).join("") : '<div class="dev-empty">' + (off ? "Se quitaron al darla de baja." : "Ninguno: entra con Google.") + "</div>") + "</div>" +
      "</div>") +
      (bottom.length ? '<div class="stack">' + bottom.join("") + "</div>" : "") +
      (me && D.viewerCan("managePeople") ? '<div class="quieter" style="text-align:center">A vos mismo te da de baja otra persona.</div>' : "") +
      "</div>";
  }
  function openCard(id) {
    var p = D.person(id); if (!p) return;
    S.cardId = id;
    var hasMenu = D.viewerCan("managePeople") && !D.hasMoreThanViewer(p);
    S.card = FB.page({ title: "", back: "Usuarios", body: cardHtml(p),
      right: hasMenu ? '<button class="btn btn-icon sm btn-soft" data-act="card-more" aria-label="Más acciones de la persona">' + FB.icon("ellipsis", "icon") + "</button>" : "",
      onClose: function () { S.card = null; S.cardId = null; } });
    S.card.el.addEventListener("click", onCardClick);
  }
  function refreshCard() {
    if (!S.card) return;
    var p = D.person(S.cardId);
    if (!p) { S.card.close("back"); return; }
    S.card.body.innerHTML = cardHtml(p); FB.decorate(S.card.body);
  }
  function refresh() { renderList(); refreshCard(); }
  function onCardClick(e) {
    var b = e.target.closest("[data-act]"); if (!b) return;
    var p = D.person(S.cardId); if (!p) return;
    switch (b.dataset.act) {
      case "card-more": cardMenu(p); break;
      case "roles": personRoles(p); break;
      case "close-session": closeSession(p, b.closest("[data-sid]").dataset.sid); break;
      case "close-all": closeAll(p); break;
      case "remove-phone": removePhone(p, b.closest("[data-pid]").dataset.pid); break;
      case "deactivate": deactivate(p); break;
      case "reactivate": reactivate(p); break;
      case "delete": del(p); break;
    }
  }
  function cardMenu(p) {
    var never = !p.last, off = p.status !== "active", me = p.id === D.viewer.id;
    FB.menu({ title: D.displayName(p), subtitle: p.email, items: [
      { icon: "pencil", label: "Cambiar el nombre", onClick: function () { rename(p); } },
      never ? { icon: "mail", label: "Cambiar el correo", onClick: function () { changeEmail(p); } } : { icon: "mail", label: "Cambiar el correo", disabled: true, why: "Ya entró: su cuenta queda atada" },
      D.viewerCan("manageRoles") && !off ? { icon: "shield-check", label: "Cambiar los roles", onClick: function () { personRoles(p); } } : null,
      "sep",
      never ? { icon: "trash-2", label: "Borrar", sub: "Nunca entró: desaparece del todo", onClick: function () { del(p); } } : null,
      off ? { icon: "user-check", label: "Dar de alta", onClick: function () { reactivate(p); } } :
        me ? { icon: "user-x", label: "Dar de baja", disabled: true, why: "A vos te da de baja otra persona" } :
        soleSuper(p) ? { icon: "user-x", label: "Dar de baja", disabled: true, why: "Es el único Superadministrador" } :
        { icon: "user-x", label: "Dar de baja", danger: true, onClick: function () { deactivate(p); } }
    ] });
  }

  /* Otra persona la cambió antes (E30): no se guarda sobre un dato viejo */
  function raced(p) {
    if (!S.race || p.id === D.viewer.id) return false;
    S.race = false;
    FB.sheet({ icon: "triangle-alert", tone: "urgent", title: "No se guardó", subtitle: name(p) + " ya no está activa",
      body: '<p class="t-body" style="margin:0">La dio de baja Marcos Paz hace un momento. No se cambió nada: ahora ves cómo quedó.</p>',
      foot: '<button class="btn btn-primary" data-close>Entendido</button>' });
    p.status = "off"; p.offSince = "08/12/2026"; p.sessions = []; p.phones = [];
    refresh();
    return true;
  }

  /* ---------------- Los roles: «¿Qué puede hacer…?» (02 · pantalla 3), al autorizar y en la tarjeta ----------------
     Un interruptor por rol, «Igual que alguien» copia los roles de otra persona, y abajo lo que puede, por parte. */
  function superLocked(r) { return r.perms.some(function (x) { return D.SUPER_PERMS.indexOf(x) >= 0; }) && !D.viewerCan("aiKey"); }
  function rolesPicker(o) {
    // o: {had: [], me: bool, except: personId, onChange}
    var picked = o.had.slice(), hadPerms = {};
    o.had.forEach(function (r) { D.role(r).perms.forEach(function (x) { hadPerms[x] = true; }); });
    var el = FB.h('<div class="pr">' +
      '<div><div class="section-title" style="margin-top:0">Igual que alguien</div><div class="pr-like" data-like></div></div>' +
      '<div><div class="section-title" style="margin-top:0">Roles <span class="t-detail" data-rn></span></div><div class="list" data-roles></div><div class="error-text" data-err="roles" hidden style="margin-top:8px"></div></div>' +
      '<div class="pr-can"><div class="section-title" style="margin:0 4px">Lo que puede <span class="t-detail" data-pn></span></div><div data-delta></div><div class="list" data-groups></div></div></div>');
    var others = D.PEOPLE.filter(function (p) { return p.status === "active" && p.id !== o.except && p.last; });
    FB.$("[data-like]", el).innerHTML = others.map(function (p) { return '<button class="chip" data-like-p="' + p.id + '"><span class="avatar pine">' + D.initials(p) + "</span>" + FB.esc(p.name.split(" ")[0]) + "</button>"; }).join("");
    function lockOf(r) {
      if (superLocked(r)) return "Lo da y lo saca solo quien lo tiene";
      if (o.me && r.id === "superadmin" && o.had.indexOf("superadmin") >= 0) return "Te lo saca otra persona que lo tenga";
      return "";
    }
    function paintRoles() {
      FB.$("[data-roles]", el).innerHTML = D.ROLES.map(function (r) {
        var on = picked.indexOf(r.id) >= 0, lock = lockOf(r);
        return '<div class="role-sw' + (on ? " is-on" : "") + (lock ? " is-locked" : "") + '" data-rid="' + r.id + '"><span class="tile sm">' + FB.icon(r.icon, "icon-s") + '</span><div class="main"><div class="t-row">' + r.name + "</div>" +
          D.descFold(r, "ds") + '<div class="ds">' + plural(r.perms.length, "permiso", "permisos") + "</div>" +
          (lock ? '<div class="lock">' + FB.icon("lock", "icon-s") + lock + "</div>" : "") + "</div>" +
          '<button class="switch' + (on ? " is-on" : "") + '" role="switch" aria-checked="' + on + '" aria-label="' + r.name + '"' + (lock ? " disabled" : "") + "></button></div>";
      }).join("");
      FB.$("[data-rn]", el).textContent = picked.length ? picked.length + " elegido" + (picked.length > 1 ? "s" : "") : "ninguno";
      FB.decorate(FB.$("[data-roles]", el));
    }
    function nowPerms() { var out = {}; picked.forEach(function (r) { D.role(r).perms.forEach(function (x) { out[x] = true; }); }); return out; }
    function paintCan() {
      var now = nowPerms(), n = Object.keys(now).length;
      var gain = Object.keys(now).filter(function (x) { return !hadPerms[x]; }), lose = Object.keys(hadPerms).filter(function (x) { return !now[x]; });
      FB.$("[data-pn]", el).textContent = plural(n, "permiso", "permisos");
      var changed = picked.length !== o.had.length || picked.some(function (r) { return o.had.indexOf(r) < 0; });
      function pills(ids, tone) { return ids.slice(0, 6).map(function (x) { return '<span class="pill ' + tone + '">' + D.PERMS[x].name + "</span>"; }).join("") + (ids.length > 6 ? '<span class="pill">y ' + (ids.length - 6) + " más</span>" : ""); }
      FB.$("[data-delta]", el).innerHTML = o.had.length && changed ? '<div class="stack">' + (gain.length ? '<div><div class="t-label" style="color:var(--success-text);margin:0 4px 6px">Suma ' + gain.length + '</div><div class="delta">' + pills(gain, "success") + "</div></div>" : "") +
        (lose.length ? '<div><div class="t-label" style="color:var(--error-text);margin:0 4px 6px">Pierde ' + lose.length + '</div><div class="delta">' + pills(lose, "error") + "</div></div>" : "") + "</div>" : "";
      FB.$("[data-groups]", el).innerHTML = n ? D.GROUPS.map(function (g) {
        var k = g.perms.filter(function (p) { return now[p.id]; }).length;
        return '<div class="pr-group' + (k ? "" : " zero") + '">' + FB.icon(g.icon, "icon") + '<span class="nm">' + g.name + '</span><span class="v">' + k + " de " + g.perms.length + '</span><span class="bar"><b style="transform:scaleX(' + (k / g.perms.length) + ')"></b></span></div>';
      }).join("") : '<div class="dev-empty">Elegí al menos un rol: así nadie entra con más de lo que necesita.</div>';
      FB.decorate(FB.$("[data-groups]", el));
      if (o.onChange) o.onChange(changed, picked.slice(), gain, lose);
    }
    el.addEventListener("click", function (e) {
      if (e.target.closest(".ds-fold")) return; // abrir la descripción larga no prende ni apaga el rol
      var sw = e.target.closest(".role-sw");
      if (sw && !sw.classList.contains("is-locked")) {
        var id = sw.dataset.rid, i = picked.indexOf(id);
        if (i >= 0) picked.splice(i, 1); else picked.push(id);
        var b = FB.$(".switch", sw), on = i < 0;
        sw.classList.toggle("is-on", on); b.classList.toggle("is-on", on); b.setAttribute("aria-checked", on);
        FB.$("[data-rn]", el).textContent = picked.length ? picked.length + " elegido" + (picked.length > 1 ? "s" : "") : "ninguno";
        FB.$$("[data-like-p]", el).forEach(function (c) { c.classList.remove("is-selected"); });
        FB.$('[data-err="roles"]', el).hidden = true;
        FB.vibrate(8); paintCan(); return;
      }
      var lk = e.target.closest("[data-like-p]");
      if (lk) {
        var p = D.person(lk.dataset.likeP);
        picked = p.roles.filter(function (r) { return !lockOf(D.role(r)); });
        if (o.me) o.had.forEach(function (r) { if (lockOf(D.role(r)) && picked.indexOf(r) < 0) picked.push(r); });
        FB.$$("[data-like-p]", el).forEach(function (c) { c.classList.toggle("is-selected", c === lk); });
        FB.$('[data-err="roles"]', el).hidden = true;
        paintRoles(); paintCan();
        if (p.roles.some(function (r) { return lockOf(D.role(r)); })) FB.toast("«Superadministrador» no se copia: lo da solo quien lo tiene", { icon: "lock" });
      }
    });
    paintRoles(); paintCan();
    return { el: el, picked: function () { return picked.slice(); }, error: function (t) { var e = FB.$('[data-err="roles"]', el); e.innerHTML = FB.icon("circle-alert", "icon-s") + t; e.hidden = false; e.scrollIntoView({ block: "center", behavior: "smooth" }); } };
  }
  function personRoles(p) {
    var had = p.roles.slice(), result = { changed: false }, s = null;
    var picker = rolesPicker({ had: had, me: p.id === D.viewer.id, except: p.id, onChange: function (changed, now, gain, lose) { result = { changed: changed, now: now, gain: gain, lose: lose }; if (!s) return; var b = FB.$('[data-a="ok"]', s.el); if (b) b.disabled = !changed; } });
    s = FB.sheet({ icon: "shield-check", title: "¿Qué puede hacer " + FB.esc(D.displayName(p).split(" ")[0]) + "?", subtitle: "Vale desde su próximo pedido", size: "full", body: picker.el,
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok" data-net disabled>Guardar los roles</button>' });
    FB.$('[data-a="ok"]', s.el).addEventListener("click", function () {
      if (!result.changed) return;
      if (!result.now.length) { picker.error("Tiene que quedar con al menos un rol. Para que no pueda nada, dala de baja."); return; }
      if (p.id === D.viewer.id && (result.lose.indexOf("manageRoles") >= 0 || result.lose.indexOf("managePeople") >= 0)) { picker.error("No te podés sacar «" + (result.lose.indexOf("manageRoles") >= 0 ? "Administrar roles" : "Administrar personas") + "»: lo hace otra persona."); return; }
      if (raced(p)) { s.close("ok"); return; }
      var gives = result.now.some(function (x) { return had.indexOf(x) < 0; });
      var save = function () { p.roles = result.now; s.close("ok"); refresh(); FB.toast("Cambiaste los roles de " + name(p), { ok: true }); };
      if (gives) { s.close("ok"); setTimeout(function () { D.reauth("darle un rol", function () { p.roles = result.now; refresh(); FB.toast("Cambiaste los roles de " + name(p), { ok: true }); }); }, 200); } else save();
    });
  }

  /* ---------------- Autorizar a alguien (R3.3, R3.8): primero el correo, el nombre opcional, los roles ---------------- */
  function emailError(v, self) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Eso no es un correo: va como nombre@gmail.com";
    var dup = D.PEOPLE.filter(function (p) { return p !== self && D.norm(p.email) === D.norm(v); })[0];
    if (dup) return "Ya está cargado: es de " + name(dup) + (dup.status === "off" ? ", de baja. Si vuelve, dala de alta." : ".");
    return "";
  }
  function authorize() {
    var picker = rolesPicker({ had: [], except: null });
    var body = FB.h('<div class="stack-lg">' +
      '<div class="field"><label for="au-mail">Correo de Google</label><input id="au-mail" class="input" type="email" inputmode="email" placeholder="nombre@gmail.com" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="help">De cualquier cuenta de Google.</div><div class="error-text" data-err="mail" hidden></div></div>' +
      '<div class="field"><label for="au-name">Nombre <span class="optional">opcional</span></label><input id="au-name" class="input" placeholder="Como lo llaman en el local" autocomplete="off"><div class="help">Vacío: el de Google cuando entre.</div></div>' +
      "</div>");
    body.appendChild(picker.el);
    body.insertAdjacentHTML("beforeend", '<div class="notice">' + FB.icon("mail", "icon") + '<span class="grow">No le llega ningún correo: avisale vos.</span></div>');
    var s = FB.sheet({ icon: "user-plus", title: "Autorizar a alguien", subtitle: "Entra con Google y puede lo que den sus roles", size: "full", body: body,
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok" data-net>' + FB.icon("user-plus", "icon-s") + "Autorizar</button>" });
    var mail = FB.$("#au-mail", s.el);
    mail.addEventListener("input", function () { mail.classList.remove("is-invalid"); FB.$('[data-err="mail"]', s.el).hidden = true; });
    FB.$('[data-a="ok"]', s.el).addEventListener("click", function () {
      var v = mail.value.trim(), err = emailError(v), e = FB.$('[data-err="mail"]', s.el), bad = false;
      if (err) { e.innerHTML = FB.icon("circle-alert", "icon-s") + err; e.hidden = false; mail.classList.add("is-invalid"); bad = true; }
      var picked = picker.picked();
      if (!picked.length) { if (!bad) picker.error("Elegí al menos un rol: así nadie entra con más de lo que necesita."); else { var er = FB.$('[data-err="roles"]', s.el); er.innerHTML = FB.icon("circle-alert", "icon-s") + "Elegí al menos un rol."; er.hidden = false; } bad = true; }
      if (bad) { if (err) mail.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
      var nm = FB.$("#au-name", s.el).value.trim();
      s.close("ok");
      setTimeout(function () {
        D.reauth("autorizar a alguien", function () {
          var p = { id: "n" + Date.now(), name: nm, email: v, roles: picked, status: "active", last: null, sessions: [], phones: [] };
          D.PEOPLE.push(p); S.filter = "all"; S.role = ""; S.q = ""; renderList();
          var row = $('.p-row[data-p="' + p.id + '"]'); if (row) { row.classList.add("enter-row", "flash-ok"); row.scrollIntoView({ block: "center", behavior: "smooth" }); }
          FB.toast("Autorizaste a " + FB.esc(nm || v) + ". Avisale que ya puede entrar", { ok: true });
        });
      }, 200);
    });
  }

  /* ---------------- Cambiar el nombre (R3.4, R3.5) y el correo (R3.6) ---------------- */
  function rename(p) {
    var body = FB.h('<div class="field"><label for="pc-name">Nombre</label><input id="pc-name" class="input" maxlength="60" value="' + FB.esc(p.name) + '" placeholder="' + (p.last ? "Vacío: el de Google" : "Vacío: se ve el correo") + '" autocomplete="off"><div class="help">Se ve en toda la aplicación. Google nunca lo pisa.</div></div>');
    var s = FB.sheet({ icon: "pencil", title: "Cambiar el nombre", subtitle: FB.esc(p.email), body: body, foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok" data-net>Guardar</button>' });
    function ok() {
      var v = FB.$("#pc-name", s.el).value.trim();
      if (raced(p)) { s.close("ok"); return; }
      if (!p.googleName && p.last) p.googleName = p.name;
      p.name = v || (p.last ? p.googleName : "");
      s.close("ok"); refresh();
      FB.toast(v ? "Ahora se llama «" + FB.esc(v) + "»" : "Volvió al nombre " + (p.last ? "de Google" : "del correo"), { ok: true });
    }
    FB.$('[data-a="ok"]', s.el).addEventListener("click", ok);
    FB.$("#pc-name", s.el).addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  }
  function changeEmail(p) {
    var body = FB.h('<div class="field"><label for="em-mail">Correo de Google</label><input id="em-mail" class="input" type="email" inputmode="email" autocapitalize="off" value="' + FB.esc(p.email) + '" spellcheck="false"><div class="help">Mientras no haya entrado nunca.</div><div class="error-text" hidden></div></div>');
    var s = FB.sheet({ icon: "mail", title: "Cambiar el correo", subtitle: name(p), body: body, foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok" data-net>Guardar</button>' });
    var inp = FB.$("#em-mail", s.el);
    inp.addEventListener("input", function () { inp.classList.remove("is-invalid"); FB.$(".error-text", s.el).hidden = true; });
    FB.$('[data-a="ok"]', s.el).addEventListener("click", function () {
      var v = inp.value.trim(), err = v === p.email ? "" : emailError(v, p), e = FB.$(".error-text", s.el);
      if (err) { e.innerHTML = FB.icon("circle-alert", "icon-s") + err; e.hidden = false; inp.classList.add("is-invalid"); return; }
      s.close("ok"); if (v === p.email) return;
      setTimeout(function () { D.reauth("cambiar el correo", function () { p.email = v; refresh(); FB.toast("Ahora entra con " + FB.esc(v), { ok: true }); }); }, 200);
    });
  }

  /* ---------------- Borrar, dar de baja y de alta (R3.7, R4) ---------------- */
  function del(p) {
    var i = D.PEOPLE.indexOf(p);
    if (S.card) S.card.close("back");
    setTimeout(function () {
      var row = $('.p-row[data-p="' + p.id + '"]'); if (row) row.classList.add("leave-row");
      setTimeout(function () {
        D.PEOPLE.splice(i, 1); renderList();
        FB.toast("Borraste el alta de " + FB.esc(p.email), { ok: true, undo: function () { D.PEOPLE.splice(i, 0, p); renderList(); FB.toast("Volvió el alta de " + FB.esc(p.email), { ok: true }); } });
      }, 200);
    }, S.card ? 300 : 0);
  }
  function deactivate(p) {
    var s = FB.sheet({ icon: "user-x", tone: "error", title: "¿Dar de baja a " + name(p) + "?", subtitle: "La saca de todo",
      body: '<ul class="cut-list">' +
        (p.sessions.length ? "<li>" + FB.icon("log-out", "icon-s") + "<span>Se cierran sus " + plural(p.sessions.length, "sesión", "sesiones") + ".</span></li>" : "") +
        (p.phones.length ? "<li>" + FB.icon("fingerprint", "icon-s") + "<span>Se le quita la huella de " + plural(p.phones.length, "celular", "celulares") + ", y con eso «Trabajar sin conexión».</span></li>" : "") +
        "<li>" + FB.icon("ban", "icon-s") + "<span>Ya no entra.</span></li>" +
        "<li>" + FB.icon("users", "icon-s") + "<span>Sigue en la lista, con sus roles: si vuelve, vuelve con ellos.</span></li></ul>",
      foot: '<button class="btn btn-plain" data-close>No, dejarla</button><button class="btn btn-danger" data-a="ok" data-net>' + FB.icon("user-x", "icon-s") + "Dar de baja</button>" });
    FB.$('[data-a="ok"]', s.el).addEventListener("click", function () {
      s.close("ok"); if (raced(p)) return;
      p.status = "off"; p.offSince = "08/12/2026"; p.sessions = []; p.phones = []; refresh();
      FB.toast("Diste de baja a " + name(p), { ok: true });
    });
  }
  function reactivate(p) {
    D.reauth("dar de alta", function () {
      p.status = "active"; refresh();
      FB.toast("Diste de alta a " + name(p) + ": vuelve con sus roles", { ok: true });
    });
  }

  /* ---------------- Sesiones y celulares (R5.3 a R5.6) ---------------- */
  function closeSession(p, sid) {
    var s = p.sessions.filter(function (x) { return x.id === sid; })[0];
    var row = S.card && FB.$('.dev-row[data-sid="' + sid + '"]', S.card.el); if (row) row.classList.add("leave-row");
    setTimeout(function () { p.sessions = p.sessions.filter(function (x) { return x !== s; }); refresh(); }, 200);
    FB.toast("Cerraste la sesión de " + FB.esc(s.device), { ok: true });
  }
  function closeAll(p) {
    var n = p.sessions.length;
    var d = FB.sheet({ icon: "log-out", tone: "urgent", title: "¿Cerrar las " + n + " sesiones?", subtitle: name(p),
      body: '<p class="t-body" style="margin:0">Cada dispositivo vuelve a la entrada. Sirve si no sabés cuál es la del celular robado.' + (p.id === D.viewer.id ? " La de este celular sigue abierta." : "") + "</p>",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-a="ok">Cerrar las ' + n + "</button>" });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); if (raced(p)) return; p.sessions = []; refresh(); FB.toast("Cerraste las " + n + " sesiones de " + name(p), { ok: true }); });
  }
  function cutPhone(p, phoneId) {
    var ph = p.phones.filter(function (x) { return x.id === phoneId; })[0];
    var cut = p.sessions.filter(function (s) { return s.phone === phoneId || s.by === phoneId; });
    p.phones = p.phones.filter(function (x) { return x !== ph; });
    p.sessions = p.sessions.filter(function (s) { return cut.indexOf(s) < 0; });
    return { phone: ph, sessions: cut };
  }
  function removePhone(p, pid) {
    var row = S.card && FB.$('.dev-row[data-pid="' + pid + '"]', S.card.el); if (row) row.classList.add("leave-row");
    var r = cutPhone(p, pid);
    setTimeout(refresh, 200);
    FB.toast("Quitaste la huella de " + FB.esc(r.phone.device) + (r.sessions.length ? " y " + plural(r.sessions.length, "sesión", "sesiones") : ""), { ok: true });
  }

  /* ---------------- Se perdió un celular (R5.7): de quién, cuál, y «Cortar» de un toque ---------------- */
  function phonesToCut(p) {
    var out = p.phones.map(function (ph) {
      return { id: ph.id, device: ph.device, browser: ph.browser, print: true, session: p.sessions.filter(function (s) { return s.phone === ph.id; })[0], qr: p.sessions.filter(function (s) { return s.by === ph.id; }) };
    });
    p.sessions.forEach(function (s) { if (!s.phone && !s.by && /Android|iPhone/.test(s.browser)) out.push({ id: "s:" + s.id, device: s.device, browser: s.browser, print: false, session: s, qr: [] }); });
    // El propio que se está usando no figura (R5.7)
    if (p.id === D.viewer.id) out = out.filter(function (x) { return x.id !== "p1"; });
    return out;
  }
  function lostPhone() {
    var people = D.PEOPLE.filter(function (p) { return p.status === "active" && !D.hasMoreThanViewer(p) && phonesToCut(p).length; });
    var pickedP = S.cardId && people.filter(function (p) { return p.id === S.cardId; })[0] ? S.cardId : null, pickedPh = null;
    var body = FB.h('<div class="stack-lg"><div><div class="section-title" style="margin-top:0">¿De quién es?</div><div data-who></div></div><div data-which-wrap hidden><div class="section-title" style="margin-top:0">¿Cuál?</div><div data-which></div></div><div data-what></div></div>');
    var d = FB.sheet({ icon: "smartphone", tone: "error", title: "Se perdió un celular", subtitle: "Corta sus sesiones y su huella", size: "full", body: body,
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-a="cut" data-net disabled>' + FB.icon("scissors", "icon-s") + "Cortar</button>" });
    function render() {
      FB.$("[data-who]", d.el).innerHTML = people.map(function (p) { var n = phonesToCut(p).length; return '<button class="pick' + (p.id === pickedP ? " is-selected" : "") + '" data-p="' + p.id + '"><span class="avatar pine">' + D.initials(p) + '</span><span class="main"><span class="t-row">' + name(p) + (p.id === D.viewer.id ? " (vos)" : "") + '</span><span class="t-detail">' + plural(n, "celular", "celulares") + '</span></span><span class="radio"></span></button>'; }).join("");
      var p = pickedP ? D.person(pickedP) : null, phs = p ? phonesToCut(p) : [];
      if (p && phs.length === 1) pickedPh = phs[0].id;
      FB.$("[data-which-wrap]", d.el).hidden = !p;
      FB.$("[data-which]", d.el).innerHTML = phs.map(function (ph) {
        var bits = []; if (ph.session) bits.push("sesión abierta"); if (ph.print) bits.push("con huella"); if (ph.qr.length) bits.push("hizo entrar " + plural(ph.qr.length, "computadora", "computadoras"));
        return '<button class="pick' + (ph.id === pickedPh ? " is-selected" : "") + '" data-ph="' + ph.id + '"><span class="tile sm muted">' + FB.icon("smartphone", "icon-s") + '</span><span class="main"><span class="t-row">' + FB.esc(ph.device) + '</span><span class="t-detail">' + bits.join(" · ") + '</span></span><span class="radio"></span></button>';
      }).join("");
      var ph = phs.filter(function (x) { return x.id === pickedPh; })[0];
      FB.$("[data-what]", d.el).innerHTML = ph ? '<div class="card" style="padding:14px 16px"><div class="t-label" style="margin-bottom:10px">Se corta, sin confirmación</div><ul class="cut-list">' +
        (ph.session ? "<li>" + FB.icon("log-out", "icon-s") + "<span>La sesión de " + FB.esc(ph.device) + ".</span></li>" : "") +
        ph.qr.map(function (s) { return "<li>" + FB.icon("monitor", "icon-s") + "<span>La sesión de " + FB.esc(s.device) + ", que entró con su código.</span></li>"; }).join("") +
        (ph.print ? "<li>" + FB.icon("fingerprint", "icon-s") + "<span>Su huella y «Trabajar sin conexión».</span></li>" : "") + "</ul></div>" : "";
      FB.$('[data-a="cut"]', d.el).disabled = !ph;
      FB.decorate(d.body);
    }
    d.body.addEventListener("click", function (e) {
      var a = e.target.closest("[data-p]"); if (a) { pickedP = a.dataset.p; pickedPh = null; render(); var w = FB.$("[data-which-wrap]", d.el); setTimeout(function () { w.scrollIntoView({ block: "start", behavior: "smooth" }); }, 60); return; }
      var b = e.target.closest("[data-ph]"); if (b) { pickedPh = b.dataset.ph; render(); }
    });
    render();
    FB.$('[data-a="cut"]', d.el).addEventListener("click", function () {
      var p = D.person(pickedP), ph = phonesToCut(p).filter(function (x) { return x.id === pickedPh; })[0];
      var lines = [];
      if (ph.print) cutPhone(p, ph.id); else p.sessions = p.sessions.filter(function (s) { return s !== ph.session; });
      if (ph.session) lines.push("Se cerró la sesión de " + FB.esc(ph.device) + ".");
      ph.qr.forEach(function (s) { lines.push("Se cerró " + FB.esc(s.device) + ", que entró con su código."); });
      if (ph.print) lines.push("Se le quitó la huella y «Trabajar sin conexión».");
      d.body.innerHTML = '<div class="receipt fade-in"><div class="t-section">' + FB.icon("circle-check", "icon-l") + "Cortaste " + FB.esc(ph.device) + '</div><div class="t-detail" style="color:inherit">De ' + name(p) + '</div><ul class="cut-list">' + lines.map(function (l) { return "<li>" + FB.icon("check", "icon-s") + "<span>" + l + "</span></li>"; }).join("") + '</ul><div class="t-detail" style="color:inherit">Queda en Quién hizo qué. Si aparece, se vincula de nuevo.</div></div>';
      d.foot.innerHTML = '<button class="btn btn-primary" data-a="done">Listo</button>';
      FB.$('[data-a="done"]', d.el).addEventListener("click", function () { d.close("ok"); });
      FB.decorate(d.el); FB.vibrate([10, 40, 10]);
      refresh();
    });
  }

  /* ---------------- «Ya no tenés permiso» (R7.8, E48) ---------------- */
  function lostPermission() {
    var sec = $(".screen"), n = 5;
    $(".ph-actionbar").innerHTML = ""; $$(".ph-actions, .ph-tabs").forEach(function (el) { el.style.visibility = "hidden"; });
    sec.innerHTML = '<div class="card no-permission fade-in"><div class="door">' + FB.icon("lock", "icon-xl") + '</div><h2 class="t-section" style="margin:0">Ya no tenés permiso para Usuarios</h2>' +
      '<p class="t-body" style="margin:0">Marcos Paz te sacó «Administrador» hace un momento.</p>' +
      '<dl class="who"><div><dt>Tenías</dt><dd style="margin:0">Administrador, Vendedor</dd></div><div><dt>Ahora tenés</dt><dd style="margin:0">Vendedor</dd></div></dl>' +
      '<button class="btn btn-primary block" data-go="sale">Ir a Vender</button><div class="t-detail" style="text-align:center">Vas sola en <b class="num" data-cd>5</b> s</div></div>';
    FB.decorate(sec);
    var t = setInterval(function () { n--; var c = $("[data-cd]"); if (c) c.textContent = n; if (n <= 0) { clearInterval(t); FB.go("sale"); } }, 1000);
  }

  /* ---------------- Conectar ---------------- */
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    if (!FB.ext.installed("users-full")) D.applyCore();   // 02 · R8: la versión del núcleo
    renderBar(); renderList();
    document.addEventListener("click", function (e) {
      if (e.target.closest(".layer-root, .mock-states")) return;
      var f = e.target.closest("[data-filter]"); if (f) { S.filter = f.dataset.filter; renderList(); return; }
      var c = e.target.closest("[data-clear]"); if (c) { if (c.dataset.clear === "q") S.q = ""; else S.role = ""; renderList(); return; }
      var r = e.target.closest(".p-row"); if (r) { openCard(r.dataset.p); return; }
      var b = e.target.closest("[data-act]"); if (!b) return;
      switch (b.dataset.act) {
        case "find": find(); break;
        case "lost": lostPhone(); break;
        case "authorize": authorize(); break;
        case "clear-all": S.q = ""; S.role = ""; S.filter = "all"; renderList(); break;
      }
    });
    FB.addState({ id: "as", label: "Quién mira", value: D.asState, options: [["all", "Lucía · Administrador"], ["super", "Héctor · Superadministrador"], ["no-roles", "Sin «Administrar roles»"], ["no-cut", "Sin «Cortar sesiones y huellas»"], ["view-only", "Solo «Ver las personas»"]], onChange: function (v) { FB.reloadWith("as", v); } });
    FB.addState({ id: "fresh", label: "Huella o Google", value: D.fresh ? "yes" : "no", options: [["no", "Hace más de 5 minutos: la pide"], ["yes", "Hace menos de 5 minutos"]], onChange: function (v) { FB.reloadWith("fresh", v); } });
    FB.addState({ id: "race", label: "Al guardar", value: S.race ? "yes" : "no", options: [["no", "Se guarda"], ["yes", "Otro la dio de baja antes"]], onChange: function (v) { FB.reloadWith("race", v); } });
    FB.addState({ id: "lostperm", label: "Mientras mira", value: q0.get("lost") === "yes" ? "yes" : "no", options: [["no", "Sigue con su permiso"], ["yes", "Le sacan el permiso"]], onChange: function (v) { FB.reloadWith("lost", v); } });
    FB.addState({ id: "card", label: "Abrir la tarjeta de", value: q0.get("p") || "", options: [["", "Nadie: la lista"]].concat(D.PEOPLE.map(function (p) { return [p.id, D.displayName(p)]; })), onChange: function (v) { FB.reloadWith("p", v); } });
    if (q0.get("lost") === "yes") { setTimeout(lostPermission, 900); return; }
    if (q0.get("p")) openCard(q0.get("p"));
  });
})();
