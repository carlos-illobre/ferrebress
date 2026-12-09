/* Versión 2 · Más → Usuarios → Usuarios, en la computadora (02 · pantallas 1 y 3). La lista de personas y, al lado,
   la tarjeta de la elegida siempre abierta: sus roles, sus sesiones y sus celulares con huella. Arriba «Autorizar a
   alguien» y «Se perdió un celular». Letras fijas: A autorizar · P se perdió · B buscar · R los roles. Lo demás de
   la persona, en el «…» de la tarjeta (Alt + .). «Cerrar» y «Quitar» se recorren con ↑ ↓ (R5.8). */
(function () {
  "use strict";
  var A = window.FB2A, U = window.FB2U, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var F, sel = { "new": "cs", inactive: "jg", superadmin: "hb", self: A.ME }[S["case"]] || null, q = "", role = "", state = "";

  FB2.screen({
    id: "users", part: "more", tab: "users", title: "Usuarios", icon: "people-team", perm: "Ver las personas", permWhat: "ver Usuarios",
    crumb: "Más › Usuarios", tabs: A.usersTabs(),
    sub: "Quién puede entrar a Ferrebress, con qué roles, y desde qué dispositivos tiene la sesión abierta.",
    cases: [["self", "Tu tarjeta"], ["new", "Alguien que todavía no entró"], ["inactive", "Alguien dado de baja"], ["superadmin", "Alguien con más permisos"], ["reauth", "Pide confirmar que sos vos"], ["lost", "Se perdió un celular"]],
    render: function (f) { F = f; build(); }, onKey: onKey
  });
  FB2A_wireAvisar();

  function build() {
    F.page.classList.add("noscroll");
    F.actions.innerHTML = (FB2.can("Cortar sesiones y huellas") ? '<button class="btn lost" data-key="P" data-a="lost" data-net>' + icon("shield-dismiss") + "Se perdió un celular</button>" : "") +
      (FB2.can("Administrar personas") && FB2.can("Administrar roles") ? '<button class="btn primary" data-key="A" data-a="auth" data-net>' + icon("person-add") + "Autorizar a alguien</button>" : "");
    F.aside.innerHTML = '<span class="hint">' + icon("info", "ic-16") + " Cada pestaña aparece solo para quien tiene su permiso</span>";
    F.page.innerHTML = '<div class="us ' + (FB2.offline() ? "net-gray" : "") + '"><section class="card us-list"><div class="us-top"><div class="input lg" style="flex:1" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá por nombre o correo" autocomplete="off"></div>' +
      '<div class="input lg us-role">' + icon("lock-closed", "ic-16") + '<select id="role"><option value="">Todos los roles</option>' + A.ROLES.map(function (r) { return '<option value="' + r.id + '">' + esc(r.name) + "</option>"; }).join("") + "</select></div></div>" +
      '<div class="us-chips">' + [["", "Todas"], ["on", "Activas"], ["never", "Sin entrar"], ["off", "Dadas de baja"]].map(function (c) { return '<button class="us-chip" data-s="' + c[0] + '" aria-pressed="' + (state === c[0]) + '">' + c[1] + "</button>"; }).join("") + '<span class="us-sum hint"></span></div>' +
      '<div class="us-rows scroll-thin"></div></section><section class="card us-card scroll-thin" data-card></section></div>';
    FB2.iconize(F.page);
    FB2.$$("[data-a=auth]").forEach(function (b) { b.onclick = function () { U.authorize(function (p) { sel = p.id; drawList(); drawCard(); }); }; });
    FB2.$$("[data-a=lost]").forEach(function (b) { b.onclick = function () { U.lostPhone(function () { drawList(); drawCard(); }); }; });
    var qi = FB2.$("#q"); qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; drawList(); }, 150); };
    FB2.$("#role").onchange = function () { role = this.value; drawList(); };
    FB2.$$("[data-s]").forEach(function (b) { b.onclick = function () { state = b.dataset.s; FB2.$$("[data-s]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); drawList(); }; });
    drawList();
    if (!sel) { var first = listed()[0]; sel = first ? first.id : null; }   // al abrir, la primera elegida (pedido de Carlos)
    drawList(); drawCard();
    if (S["case"] === "lost") setTimeout(function () { U.lostPhone(function () { drawList(); drawCard(); }); }, 300);
  }
  function norm(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function listed() {
    var ps = A.PEOPLE.filter(function (p) {
      if (q && norm(p.name + " " + p.email).indexOf(norm(q)) < 0) return false;
      if (role && p.roles.indexOf(role) < 0) return false;
      if (state === "on" && p.inactive) return false; if (state === "off" && !p.inactive) return false; if (state === "never" && p.last) return false;
      return true;
    });
    return ps.sort(function (a, b) { return (b.me ? 1 : 0) - (a.me ? 1 : 0) || (a.inactive ? 1 : 0) - (b.inactive ? 1 : 0) || a.name.localeCompare(b.name); });
  }
  function drawList() {
    var ps = listed(), all = A.PEOPLE, box = FB2.$(".us-rows");
    FB2.$(".us-sum").textContent = all.length + " personas · " + all.filter(function (p) { return !p.inactive; }).length + " activas" + (ps.length !== all.length ? " · se ven " + ps.length : "");
    if (!ps.length) { box.innerHTML = '<div class="empty"><div class="art">' + icon("search") + "</div><h3>Nadie coincide</h3><p>Probá con otra parte del nombre o del correo, o sacá los filtros.</p><button class=\"btn\" data-a=\"clear\">Sacar los filtros</button></div>"; FB2.iconize(box);
      box.querySelector("[data-a=clear]").onclick = function () { q = ""; role = ""; state = ""; build(); }; return; }
    var html = "", group = null;
    ps.forEach(function (p) {
      var g = p.me ? "Vos" : p.inactive ? "Dadas de baja" : "Activas";
      if (g !== group) { group = g; html += '<div class="us-gh">' + g + "</div>"; }
      var ns = (A.SESSIONS[p.id] || []).filter(function (s) { return !(p.me && s.device === A.THIS_DEVICE); }).length, nf = (A.PHONES[p.id] || []).length;
      html += '<div class="row us-row' + (p.id === sel ? " sel" : "") + (p.inactive ? " off" : "") + '" data-row data-p="' + p.id + '">' + A.avatar(p) +
        '<div class="us-d"><b>' + esc(p.name) + (p.me ? ' <span class="me-tag">Vos</span>' : "") + '</b><span class="hint">' + esc(p.email) + '</span><span class="us-pills">' + (p.inactive ? '<span class="tag">' + icon("person-prohibited") + "Dada de baja</span>" : "") + p.roles.map(function (r) { return A.rolePill(r, p.inactive); }).join("") + "</span></div>" +
        '<div class="us-meta"><span class="' + (p.last ? "hint" : "us-never") + '">' + (p.last ? "Entró " + A.tx(p.last).replace(/^Hoy/, "hoy").replace(/^Ayer/, "ayer").replace(/^Hace/, "hace") : "Todavía no entró") + "</span>" +
        '<span class="us-counts">' + (ns ? '<span title="Sesiones abiertas">' + icon("desktop", "ic-16") + ns + "</span>" : "") + (nf ? '<span title="Celulares con huella">' + icon("fingerprint", "ic-16") + nf + "</span>" : "") + "</span></div></div>";
    });
    box.innerHTML = html; FB2.iconize(box);
    FB2.$$(".us-row", box).forEach(function (r) { r.onclick = function () { choose(r.dataset.p); }; });
  }
  function choose(id) { sel = id; FB2.$$(".us-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.p === id); }); drawCard(); }
  function onKey(e) {
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { FB2.$("#q").focus(); return true; }
    var inCard = FB2.marked() && FB2.marked().closest("[data-card]");
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !inCard && !/SELECT/.test(document.activeElement.tagName)) {
      var rows = FB2.$$(".us-row"); if (!rows.length) return false;
      var i = rows.findIndex(function (r) { return r.dataset.p === sel; }); i = i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      choose(rows[i].dataset.p); rows[i].scrollIntoView({ block: "nearest" }); return true;
    }
    if (e.key === "ArrowRight" && !inCard && document.activeElement.tagName !== "INPUT") { var first = FB2.$("[data-card] [data-row]"); if (first) { FB2.setMark(first); return true; } }
    if (e.key === "ArrowLeft" && inCard) { FB2.clearMark(); return true; }
    if (inCard && (e.key === "ArrowDown" || e.key === "ArrowUp")) { var cr = FB2.$$("[data-card] [data-row]"), j = cr.indexOf(FB2.marked()); FB2.setMark(cr[Math.max(0, Math.min(cr.length - 1, j + (e.key === "ArrowDown" ? 1 : -1)))]); return true; }
    if (inCard && e.key === "Enter") { var b = FB2.marked().querySelector("button"); if (b) b.click(); return true; }
    return false;
  }

  /* ---------------- La tarjeta de la persona ---------------- */
  function drawCard() {
    var box = FB2.$("[data-card]"), p = A.BY[sel];
    if (!p || A.PEOPLE.indexOf(p) < 0) { box.innerHTML = '<div class="empty"><div class="art">' + icon("person") + "</div><h3>Elegí a alguien</h3><p>Su tarjeta se ve acá, con sus roles, sus sesiones y sus celulares.</p></div>"; FB2.iconize(box); return; }
    var lim = U.limits(p), cut = FB2.can("Cortar sesiones y huellas") && !lim.no, adm = FB2.can("Administrar personas") && !lim.no, rol = FB2.can("Administrar roles") && !(lim.no && !p.me);
    var ses = (A.SESSIONS[p.id] || []).filter(function (s) { return !(p.me && s.device === A.THIS_DEVICE); }), ph = A.PHONES[p.id] || [];
    var html = '<header class="us-h">' + A.avatar(p, "xl") + '<div class="us-ht"><h2>' + esc(p.name) + (p.me ? ' <span class="me-tag">Vos</span>' : "") + '</h2><span class="hint">' + icon("mail", "ic-16") + " " + esc(p.email) + '</span><span class="us-pills">' + p.roles.map(function (r) { return A.rolePill(r, p.inactive); }).join("") + "</span></div>" +
      '<button class="dots-btn boxed" data-dots="card" aria-label="Más acciones de la persona" title="Más (Alt + .)">' + icon("more-horizontal") + "</button></header>";
    if (p.inactive) html += '<div class="msgbar warn">' + icon("person-prohibited") + '<span class="grow"><b>Dada de baja.</b> No entra. Conserva sus roles: si la das de alta, vuelve con ellos y vincula la huella de nuevo.</span>' + (adm ? '<button class="btn" data-a="on" data-net>' + icon("person-arrow-back") + "Dar de alta</button>" : "") + "</div>";
    else if (!p.last) html += '<div class="msgbar">' + icon("clock") + '<span class="grow"><b>Todavía no entró.</b> Avisale que entre con Google con este correo. Hasta que entre se le puede cambiar el correo o borrar el alta, si fue un error.</span></div>';
    if (lim.no) html += '<div class="a-why">' + icon("lock-closed") + "<span>" + esc(lim.why) + "</span></div>";
    html += '<div class="us-kpis"><div><span class="hint">Última entrada</span><b>' + (p.last ? esc(A.tx(p.last)) : "Todavía no") + '</b></div><div><span class="hint">Sesiones abiertas</span><b>' + ses.length + '</b></div><div><span class="hint">Celulares con huella</span><b>' + ph.length + '</b></div><div><span class="hint">Permisos</span><b>' + A.permsOf(p).length + " de " + A.ALL.length + "</b></div></div>";
    html += '<section class="us-sec"><div class="us-sec-h"><h3>Roles</h3>' + (rol && !p.inactive ? '<button class="btn" data-key="R" data-a="roles" data-net>' + icon("lock-closed") + "Cambiar los roles</button>" : "") + "</div>" +
      p.roles.map(function (r) { var R = A.ROLE[r]; return '<div class="us-item"><span class="devic">' + icon(R.icon) + '</span><div class="grow"><b>' + esc(R.name) + '</b><span class="hint">' + esc(R.desc) + '</span></div><span class="hint">' + R.perms.length + " permisos</span></div>"; }).join("") + "</section>";
    /* La tarjeta propia lleva a Configuración, donde están tus sesiones y tus huellas (no se repiten acá) */
    if (p.me) html += '<section class="us-sec"><div class="us-sec-h"><h3>Tus sesiones y tus celulares</h3></div><div class="msgbar">' + icon("settings") + '<span class="grow">Los ves y los cerrás en <b>Más → Configuración</b>, con «Se me perdió» si te falta un celular.</span><button class="btn" data-go="device-settings">' + icon("arrow-right") + "Ir a Configuración</button></div></section>";
    else {
    html += '<section class="us-sec"><div class="us-sec-h"><h3>Sesiones abiertas</h3>' + (cut && ses.length > 1 ? '<button class="btn subtle danger" data-a="all" data-net>' + icon("sign-out") + "Cerrar todas</button>" : "") + "</div>" +
      (ses.length ? ses.map(function (s, i) { return '<div class="us-item" data-row data-s="' + i + '"><span class="devic ' + s.kind + '">' + icon(s.kind) + '</span><div class="grow"><b>' + esc(s.device) + '</b><span class="hint">' + esc(s.browser) + " · " + A.how(s.how) + ", " + esc(A.tx(s.since)).toLowerCase() + (s.via ? " · el código lo leyó " + esc(s.via) : "") + '</span></div><span class="hint us-used">Usada ' + esc(A.tx(s.used)).toLowerCase() + "</span>" + (cut ? '<button class="btn" data-close-s="' + i + '" data-net>Cerrar</button>' : "") + "</div>"; }).join("")
        : '<p class="hint us-none">' + (p.me ? "Fuera de esta computadora no tenés otras sesiones. La de acá se cierra con «Salir»." : "Ninguna sesión abierta.") + "</p>") + "</section>";
    html += '<section class="us-sec"><div class="us-sec-h"><h3>Celulares con huella</h3></div>' +
      (ph.length ? ph.map(function (f, i) { return '<div class="us-item" data-row data-f="' + i + '"><span class="devic phone">' + icon("fingerprint") + '</span><div class="grow"><b>' + esc(f.device) + '</b><span class="hint">' + esc(f.browser) + " · vinculado el " + f.linked + (f.ow ? " · trabaja sin conexión" : "") + '</span></div><span class="hint us-used">Usado ' + esc(A.tx(f.used)).toLowerCase() + "</span>" + (cut ? '<button class="btn" data-rm-f="' + i + '" data-net>Quitar</button>' : "") + "</div>"; }).join("")
        : '<p class="hint us-none">' + (p.inactive ? "Se le quitaron al darla de baja." : "Ninguno. Se vincula desde el celular, al entrar.") + "</p>") + "</section>";
    }
    html += '<div class="coach">' + icon("lightbulb") + "<b>Cerrar y Quitar no preguntan</b><p>Se arreglan entrando de nuevo o vinculando otra vez la huella. Para un celular perdido, «Se perdió un celular» corta todo de un toque. Con el teclado: → entra a la tarjeta, ↑ ↓ recorren y Enter toca el botón del renglón.</p></div>";
    box.innerHTML = html; FB2.iconize(box);
    function redraw() { drawList(); drawCard(); }
    var on = box.querySelector("[data-a=on]"); if (on) on.onclick = function () { U.activate(p, redraw); };
    var rb = box.querySelector("[data-a=roles]"); if (rb) rb.onclick = function () { U.personRoles(p, redraw); };
    var al = box.querySelector("[data-a=all]"); if (al) al.onclick = function () { U.closeAll(p, redraw); };
    FB2.$$("[data-close-s]", box).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); U.closeSession(p, ses[+b.dataset.closeS], redraw); }; });
    FB2.$$("[data-rm-f]", box).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); U.removePhone(p, ph[+b.dataset.rmF], redraw); }; });
    box.querySelector("[data-dots=card]").onclick = function (e) {
      var never = !p.last;
      FB2.menu(e.currentTarget, [
        { label: "Cambiar el nombre", icon: "rename", key: "N", disabled: lim.no && !p.me || !FB2.can("Administrar personas"), why: lim.no ? "Tiene más permisos que vos" : null, net: true, act: function () { U.rename(p, redraw); } },
        { label: "Cambiar el correo", icon: "mail", key: "C", disabled: !never || !adm, why: never ? null : "Ya entró: se autoriza el correo nuevo y se da de baja este", net: true, act: function () { U.changeEmail(p, redraw); } },
        { label: "Cambiar los roles", icon: "lock-closed", key: "R", disabled: !rol || p.inactive, net: true, act: function () { U.personRoles(p, redraw); } },
        { sep: true },
        { label: "Cerrar todas las sesiones", icon: "sign-out", key: "T", disabled: !cut || !ses.length, net: true, act: function () { U.closeAll(p, redraw); } },
        never ? { label: "Borrar el alta", icon: "delete", key: "B", danger: true, disabled: !adm || p.me, net: true, act: function () { U.remove(p, function () { sel = null; var f = listed()[0]; sel = f && f.id; redraw(); }, function () { sel = p.id; redraw(); }); } }
          : p.inactive ? { label: "Dar de alta", icon: "person-arrow-back", key: "A", disabled: !adm, net: true, act: function () { U.activate(p, redraw); } }
          : { label: "Dar de baja", icon: "person-prohibited", key: "B", danger: true, disabled: !adm || p.me, why: p.me ? "Nadie se da de baja a sí mismo" : lim.no ? "No se puede: mirá por qué en la tarjeta" : null, net: true, act: function () { U.deactivate(p, redraw); } }
      ]);
    };
  }
})();
