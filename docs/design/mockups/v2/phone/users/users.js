/* Versión 2 · Más → Usuarios → Usuarios, en el celular (02 · pantallas 1 y 3). Arriba «Se perdió un celular», en rojo
   suave y con borde; la lista de personas; al tocar una, su tarjeta ocupa la pantalla («Entrar a la tarjeta»). El
   buscador y los filtros, en «Buscar usuario» al lado del título; «Autorizar» con el +. */
(function () {
  "use strict";
  var A = window.FB2A, U = window.FB2U, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var F, q = "", role = "", state = "";

  FB2.screen({
    id: "users", part: "more", tab: "users", title: "Usuarios", icon: "people-team", perm: "Ver las personas", permWhat: "Usuarios",
    tabs: A.usersTabs(),
    cases: [["self", "Tu tarjeta"], ["new", "Alguien que no entró"], ["inactive", "Dado de baja"], ["reauth", "Pide la huella"], ["lost", "Se perdió un celular"]],
    render: function (f) { F = f; build(); }
  });

  function build() {
    F.actions.innerHTML = '<button class="p-ib" data-a="find" aria-label="Buscar usuario">' + icon("search") + "</button>" +
      (FB2.can("Administrar personas") && FB2.can("Administrar roles") ? '<button class="p-ib" data-a="auth" aria-label="Autorizar a alguien" data-net>' + icon("person-add") + "</button>" : "");
    FB2.iconize(F.actions);
    F.actions.querySelector("[data-a=find]").onclick = find;
    var au = F.actions.querySelector("[data-a=auth]"); if (au) au.onclick = function () { U.authorize(function () { draw(); }); };
    if (FB2.offline()) F.page.classList.add("net-gray");
    draw();
    var open = { "new": "cs", inactive: "jg", self: A.ME }[S["case"]]; if (open) openCard(A.BY[open]);
    if (S["case"] === "lost") U.lostPhone(draw);
  }
  function norm(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function draw() {
    var ps = A.PEOPLE.filter(function (p) {
      if (q && norm(p.name + " " + p.email).indexOf(norm(q)) < 0) return false; if (role && p.roles.indexOf(role) < 0) return false;
      if (state === "on" && p.inactive) return false; if (state === "off" && !p.inactive) return false; if (state === "never" && p.last) return false; return true;
    }).sort(function (a, b) { return (b.me ? 1 : 0) - (a.me ? 1 : 0) || (a.inactive ? 1 : 0) - (b.inactive ? 1 : 0) || a.name.localeCompare(b.name); });
    var filt = q || role || state;
    var html = (FB2.can("Cortar sesiones y huellas") ? '<button class="pu-lost" data-a="lost" data-net>' + icon("shield-dismiss", "ic-24") + '<span class="grow"><b>Se perdió un celular</b><span>Cortalo de un toque</span></span>' + icon("chevron-right", "ic-16") + "</button>" : "") +
      (filt ? '<div class="pu-filt"><span>' + ps.length + " de " + A.PEOPLE.length + '</span><button class="link" data-a="clear">Sacar los filtros</button></div>' : "");
    if (!ps.length) html += '<div class="empty"><div class="art">' + icon("search") + "</div><h3>Nadie coincide</h3></div>";
    else {
      var group = null; html += "";
      ps.forEach(function (p) {
        var g = p.me ? "" : p.inactive ? "De baja" : "Activas";
        if (g !== group) { if (group !== null) html += "</div>"; if (g) html += '<div class="p-section">' + g + "</div>"; html += '<div class="p-list">'; group = g; }
        html += '<button class="p-row pu-row' + (p.inactive ? " off" : "") + '" data-p="' + p.id + '">' + A.avatar(p) + '<span class="grow"><span class="t1">' + esc(p.name) + (p.me ? ' <span class="me-tag">Vos</span>' : "") + "</span>" +
          '<span class="t2">' + (p.inactive ? "De baja · " : "") + p.roles.map(function (r) { return A.ROLE[r].name; }).join(", ") + '</span></span><span class="pu-last' + (p.last ? "" : " never") + '">' + (p.last ? esc(A.tx(p.last)) : "Sin entrar") + "</span></button>";
      });
      html += "</div>";
    }
    F.page.innerHTML = html; FB2.iconize(F.page);
    var lb = F.page.querySelector("[data-a=lost]"); if (lb) lb.onclick = function () { U.lostPhone(draw); };
    var cl = F.page.querySelector("[data-a=clear]"); if (cl) cl.onclick = function () { q = role = state = ""; draw(); };
    FB2.$$("[data-p]", F.page).forEach(function (b) { b.onclick = function () { openCard(A.BY[b.dataset.p]); }; });
  }
  function find() {
    var d = FB2.sheet({ title: "Buscar usuario", body: '<div style="display:grid;gap:14px"><div class="input touch">' + icon("search") + '<input id="pq" placeholder="Nombre o correo" value="' + esc(q) + '"></div>' +
      '<div class="field"><span class="label">Rol</span><div class="pu-chips">' + [["", "Todos"]].concat(A.ROLES.map(function (r) { return [r.id, r.name]; })).map(function (c) { return '<button class="pu-chip" data-r="' + c[0] + '" aria-pressed="' + (role === c[0]) + '">' + esc(c[1]) + "</button>"; }).join("") + "</div></div>" +
      '<div class="field"><span class="label">Estado</span><div class="pu-chips">' + [["", "Todas"], ["on", "Activas"], ["never", "Sin entrar"], ["off", "De baja"]].map(function (c) { return '<button class="pu-chip" data-s="' + c[0] + '" aria-pressed="' + (state === c[0]) + '">' + c[1] + "</button>"; }).join("") + "</div></div></div>",
      foot: '<button class="btn primary" data-ok>Ver</button>' });
    FB2.$$("[data-r]", d.el).forEach(function (b) { b.onclick = function () { role = b.dataset.r; FB2.$$("[data-r]", d.el).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }; });
    FB2.$$("[data-s]", d.el).forEach(function (b) { b.onclick = function () { state = b.dataset.s; FB2.$$("[data-s]", d.el).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }; });
    d.el.querySelector("[data-ok]").onclick = function () { q = d.el.querySelector("#pq").value; d.close(); draw(); };
  }

  /* ---------------- La tarjeta, a pantalla completa ---------------- */
  function openCard(p) {
    var l = FB2.sheet({ title: "", full: true, back: true, headExtra: '<button class="p-ib" data-a="dots" aria-label="Más">' + icon("more-horizontal") + "</button>", body: "", onClose: draw });
    l.el.classList.add("pu-card");
    function render() {
      if (A.PEOPLE.indexOf(p) < 0) { l.close(); return; }
      var lim = U.limits(p), cut = FB2.can("Cortar sesiones y huellas") && !lim.no, adm = FB2.can("Administrar personas") && !lim.no, rol = FB2.can("Administrar roles") && !(lim.no && !p.me);
      var ses = (A.SESSIONS[p.id] || []).filter(function (s) { return !(p.me && s.device === A.THIS_DEVICE); }), ph = A.PHONES[p.id] || [];
      var html = '<div class="pu-hero' + (p.inactive ? " off" : "") + '">' + A.avatar(p, "xl") + "<h2>" + esc(p.name) + "</h2><span>" + esc(p.email) + '</span><div class="pu-pills">' + p.roles.map(function (r) { return A.rolePill(r, p.inactive); }).join("") + "</div></div>" +
        (p.inactive ? '<div class="msgbar warn">' + icon("person-prohibited") + '<span class="grow"><b>De baja.</b> Conserva sus roles.</span>' + (adm ? '<button class="btn" data-a="on" data-net>Dar de alta</button>' : "") + "</div>" : !p.last ? '<div class="msgbar">' + icon("clock") + '<span class="grow"><b>Todavía no entró.</b> Avisale.</span></div>' : "") +
        (lim.no ? '<div class="a-why">' + icon("lock-closed") + "<span>" + esc(lim.why) + "</span></div>" : "") +
        '<div class="pu-stats"><div><b>' + (p.last ? esc(A.tx(p.last)) : "—") + '</b><span>Entró</span></div><div><b>' + ses.length + '</b><span>Sesiones</span></div><div><b>' + ph.length + "</b><span>Huellas</span></div></div>" +
        '<div class="p-section">Roles</div><div class="p-list">' + p.roles.map(function (r) { var R = A.ROLE[r]; return '<div class="p-row"><span class="devic">' + icon(R.icon) + '</span><span class="grow"><span class="t1">' + esc(R.name) + '</span><span class="t2">' + R.perms.length + " permisos</span></span></div>"; }).join("") +
        (rol && !p.inactive ? '<button class="p-row pu-act" data-a="roles" data-net>' + icon("lock-closed") + '<span class="grow t1">Cambiar los roles</span>' + icon("chevron-right", "ic-16") + "</button>" : "") + "</div>" +
        (p.me ? '<div class="p-list"><button class="p-row pu-act" data-go="device-settings">' + icon("settings") + '<span class="grow"><span class="t1">Tus sesiones y huellas</span><span class="t2">En Configuración</span></span>' + icon("chevron-right", "ic-16") + "</button></div>" : (
'<div class="p-section">Sesiones' + (cut && ses.length > 1 ? '<button class="link" data-a="all" style="margin-left:auto;color:var(--bad-fg)" data-net>Cerrar todas</button>' : "") + '</div><div class="p-list">' +
        (ses.length ? ses.map(function (s, i) { return '<div class="p-row"><span class="devic ' + s.kind + '">' + icon(s.kind) + '</span><span class="grow"><span class="t1">' + esc(s.device) + '</span><span class="t2">' + A.how(s.how) + " · " + esc(A.tx(s.used)).toLowerCase() + "</span></span>" + (cut ? '<button class="btn" data-cs="' + i + '" data-net>Cerrar</button>' : "") + "</div>"; }).join("") : '<div class="p-row"><span class="t2">' + (p.me ? "Solo la de este celular" : "Ninguna") + "</span></div>") + "</div>" +
        '<div class="p-section">Celulares con huella</div><div class="p-list">' +
        (ph.length ? ph.map(function (f, i) { return '<div class="p-row"><span class="devic phone">' + icon("fingerprint") + '</span><span class="grow"><span class="t1">' + esc(f.device) + (p.me && f.device === A.THIS_DEVICE ? ' <span class="tag info">Este</span>' : "") + '</span><span class="t2">Desde ' + f.linked + "</span></span>" + (cut ? '<button class="btn" data-rf="' + i + '" data-net>Quitar</button>' : "") + "</div>"; }).join("") : '<div class="p-row"><span class="t2">Ninguno</span></div>') + "</div>"
        ));
      l.body.innerHTML = html; FB2.iconize(l.body); FB2.wireGo(l.body);
      var on = l.body.querySelector("[data-a=on]"); if (on) on.onclick = function () { U.activate(p, render); };
      var rb = l.body.querySelector("[data-a=roles]"); if (rb) rb.onclick = function () { U.personRoles(p, render); };
      var al = l.body.querySelector("[data-a=all]"); if (al) al.onclick = function () { U.closeAll(p, render); };
      FB2.$$("[data-cs]", l.body).forEach(function (b) { b.onclick = function () { U.closeSession(p, ses[+b.dataset.cs], render); }; });
      FB2.$$("[data-rf]", l.body).forEach(function (b) { b.onclick = function () { U.removePhone(p, ph[+b.dataset.rf], render); }; });
      l.el.querySelector("[data-a=dots]").onclick = function (e) {
        var never = !p.last;
        FB2.menu(e.currentTarget, [
          { label: "Cambiar el nombre", icon: "rename", disabled: lim.no && !p.me || !FB2.can("Administrar personas"), net: true, act: function () { U.rename(p, render); } },
          { label: "Cambiar el correo", icon: "mail", disabled: !never || !adm, why: never ? null : "Ya entró", net: true, act: function () { U.changeEmail(p, render); } },
          { label: "Cerrar todas las sesiones", icon: "sign-out", disabled: !cut || !ses.length, net: true, act: function () { U.closeAll(p, render); } },
          never ? { label: "Borrar el alta", icon: "delete", danger: true, disabled: !adm || p.me, net: true, act: function () { U.remove(p, function () { l.close(); }, draw); } }
            : p.inactive ? { label: "Dar de alta", icon: "person-arrow-back", disabled: !adm, net: true, act: function () { U.activate(p, render); } }
            : { label: "Dar de baja", icon: "person-prohibited", danger: true, disabled: !adm || p.me, why: p.me ? "No a vos misma" : null, net: true, act: function () { U.deactivate(p, render); } }
        ]);
      };
    }
    render();
  }
})();
