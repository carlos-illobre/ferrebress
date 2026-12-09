/* Versión 2 · Más → Usuarios → Roles, en la computadora (02 · pantalla 2). Dos vistas en la misma pestaña: la lista de
   roles, con el buscador y «Nuevo rol», y el rol en armado, en su propia pantalla: «1 Información del rol»,
   «2 Asignar permisos» y «3 Quiénes lo tienen», con la vista previa a la derecha y «Guardar rol» arriba, sin
   «Cancelar» (R7.13). Letras fijas: N nuevo rol · B buscar · G guardar. Duplicar y Borrar, en el «…». */
(function () {
  "use strict";
  var A = window.FB2A, R = window.FB2R, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var F, q = "", d = null, open = {};

  FB2.screen({
    id: "roles", part: "more", tab: "roles", title: "Roles", icon: "lock-closed", perm: "Administrar roles", permWhat: "armar los roles",
    crumb: "Más › Usuarios", tabs: A.usersTabs(),
    sub: "Cada rol junta permisos. A cada persona se le dan uno o más roles, y puede lo que permita cualquiera de ellos.",
    cases: [["seller-role", "Armando el rol Vendedor"], ["new", "Un rol nuevo"], ["super", "El Superadministrador"], ["nomatch", "Búsqueda sin resultados"]],
    render: function (f) { F = f; start(); }, onKey: onKey
  });
  FB2A_wireAvisar();

  function start() {
    F.page.classList.add("noscroll");
    if (FB2.offline()) F.page.classList.add("net-gray");
    F.head.querySelector("h1").insertAdjacentHTML("beforebegin", "");
    if (S["case"] === "seller-role") edit(R.draft(A.ROLE.seller)); else if (S["case"] === "new") edit(R.draft(null)); else if (S["case"] === "super") edit(R.draft(A.ROLE.super));
    else { if (S["case"] === "nomatch") q = "facturar"; list(); }
    /* Salir con cambios sin guardar pregunta antes (R7.13): pestañas, menú, «‹ Roles» */
    document.addEventListener("click", function (e) {
      if (!d || !R.dirty(d)) return;
      var t = e.target.closest(".tabbar .tab, .nav-it[data-part], [data-go], [data-a=back]"); if (!t || t.dataset.ok) return;
      e.preventDefault(); e.stopPropagation();
      FB2.confirm({ title: "¿Descartar los cambios del rol?", icon: "warning", text: "Lo que cambiaste en «" + esc(d.name || "Rol nuevo") + "» todavía no se guardó.", ok: "Descartar", cancel: "Seguir editando", danger: true })
        .then(function (ok) { if (!ok) return; d.start = JSON.stringify([d.name, d.desc, Object.keys(d.perms).sort(), Object.keys(d.people).sort()]); t.dataset.ok = "1"; t.click(); delete t.dataset.ok; });
    }, true);
  }
  function head(title, sub, icn) { F.head.querySelector("h1").textContent = title; F.head.querySelector(".ph-sub").textContent = sub; F.head.querySelector(".ph-icon").innerHTML = icon(icn); }

  /* ---------------- La lista de roles (R7.12) ---------------- */
  function list() {
    d = null;
    head("Roles", "Cada rol junta permisos. A cada persona se le dan uno o más roles, y puede lo que permita cualquiera de ellos.", "lock-closed");
    F.actions.innerHTML = '<button class="btn primary" data-key="N" data-a="new" data-net>' + icon("add") + "Nuevo rol</button>"; FB2.iconize(F.actions);
    F.actions.querySelector("[data-a=new]").onclick = function () { var x = R.draft(null); x.name = ""; edit(x); };
    F.page.innerHTML = '<div class="rl"><section class="card rl-main"><div class="rl-top"><div class="input lg" style="flex:1" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá por nombre, descripción, un permiso o una persona" value="' + esc(q) + '" autocomplete="off"></div></div><div class="rl-grid scroll-thin"></div></section>' +
      '<aside class="rl-side"><div class="coach">' + icon("lightbulb") + "<b>¿Para qué sirven los roles?</b><p>En vez de darle permiso por permiso a cada persona, armás un rol una vez («Vendedor», «Depósito») y se lo das a quien corresponda. Si cambiás el rol, cambia para todos los que lo tienen, enseguida.</p></div>" +
      '<div class="coach">' + icon("shield-keyhole") + "<b>Los dos roles de siempre</b><p><b>Superadministrador</b> tiene todo, también la clave de la IA y el certificado de ARCA, y siempre lo tiene alguien. <b>Administrador</b> tiene todo menos esos dos. Ninguno de los dos se borra.</p></div>" +
      '<div class="coach">' + icon("search") + "<b>Buscá como quieras</b><p>Por el nombre del rol, por un permiso («costos») o por una persona («Marcos»): aparecen los roles que lo tienen.</p></div></aside></div>";
    FB2.iconize(F.page);
    var qi = FB2.$("#q"); qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; grid(); }, 150); };
    grid(); setTimeout(function () { qi.focus(); }, 40);
  }
  function grid() {
    var rs = R.search(q), box = FB2.$(".rl-grid");
    if (!rs.length) { box.innerHTML = '<div class="empty" style="grid-column:1/-1"><div class="art">' + icon("search") + "</div><h3>Ningún rol coincide con «" + esc(q) + "»</h3><p>Buscamos en los nombres, las descripciones, los permisos y las personas.</p><button class=\"btn primary\" data-a=\"create\">" + icon("add") + "Crear el rol «" + esc(q) + "»</button></div>"; FB2.iconize(box);
      box.querySelector("[data-a=create]").onclick = function () { var x = R.draft(null); x.name = q; edit(x); }; return; }
    box.innerHTML = rs.map(function (r) {
      var hs = A.holders(r.id), w = R.why(r, q);
      return '<button class="rl-card" data-row data-r="' + r.id + '"><span class="rl-ic' + (r.id === "super" ? " super" : "") + '">' + icon(r.icon, "ic-24") + '</span><span class="rl-t"><b>' + esc(r.name) + "</b><span>" + esc(r.desc) + "</span>" + (w ? '<span class="rl-why">' + icon("search", "ic-16") + esc(w) + "</span>" : "") + "</span>" +
        '<span class="rl-nums"><span><b>' + r.perms.length + "</b> permisos</span><span><b>" + hs.length + "</b> " + (hs.length === 1 ? "persona" : "personas") + '</span></span><span class="rl-av">' + (hs.length ? hs.slice(0, 4).map(function (p) { return A.avatar(p, "sm"); }).join("") + (hs.length > 4 ? '<span class="avatar sm t7">+' + (hs.length - 4) + "</span>" : "") : '<span class="hint">Nadie lo tiene</span>') + "</span></button>";
    }).join("");
    FB2.iconize(box);
    FB2.$$("[data-r]", box).forEach(function (b) { b.onclick = function () { edit(R.draft(A.ROLE[b.dataset.r])); }; });
  }

  /* ---------------- El rol en armado (R7.13) ---------------- */
  function edit(x) {
    d = x; var isNew = !d.id;
    if (isNew) { var gs = A.GROUPS.filter(function (g) { return R.groupCount(d, g); }); open = {}; open[(gs[0] || A.GROUPS[0]).id] = true; }
    else { open = {}; A.GROUPS.forEach(function (g) { if (R.groupCount(d, g)) open[g.id] = true; }); }
    head(isNew ? "Rol nuevo" : d.orig.name, isNew ? "Ponele nombre, tildá sus permisos y elegí quiénes lo tienen. Nada se guarda hasta «Crear el rol»." : "Cambiá lo que haga falta: nada se guarda hasta «Guardar rol», que guarda todo junto.", d.icon || "lock-closed");
    F.actions.innerHTML = '<button class="btn subtle" data-a="back">' + icon("arrow-left") + 'Roles</button><button class="dots-btn boxed" data-dots="page" aria-label="Más acciones del rol" title="Más (Alt + .)">' + icon("more-horizontal") + '</button><button class="btn primary" data-key="G" data-a="save" data-net disabled>' + icon("checkmark") + (isNew ? "Crear el rol" : "Guardar rol") + "</button>";
    FB2.iconize(F.actions);
    F.actions.querySelector("[data-a=back]").onclick = function () { list(); };
    F.actions.querySelector("[data-dots]").onclick = function (e) { roleDots(e.currentTarget); };
    F.actions.querySelector("[data-a=save]").onclick = save;
    F.page.innerHTML = '<div class="re"><div class="re-main scroll-thin"><div class="msgbar bad" data-prob hidden>' + icon("error-circle") + '<span class="grow"></span></div>' +
      '<section class="card nstep" id="step-1"><header><span class="nstep-n">1</span><h2>Información del rol</h2></header><div class="re-info"><div class="field"><label for="rn">Nombre</label><div class="input lg">' + icon("lock-closed") + '<input id="rn" maxlength="40" placeholder="Por ejemplo: Cajero"></div></div>' +
      '<div class="field"><label for="rd">Descripción <span class="faint" style="font-weight:400">· para quién es</span></label><div class="input" style="height:auto;padding:8px 10px"><textarea id="rd" rows="2" maxlength="200" style="border:0;outline:0;width:100%;resize:none;background:transparent" placeholder="Por ejemplo: Atiende el mostrador y cobra; no ve costos"></textarea></div><span class="hint re-cnt"></span></div></div></section>' +
      '<section class="card nstep" id="step-2"><header><span class="nstep-n">2</span><h2>Asignar permisos</h2><span class="hint re-total"></span></header><div class="re-groups"></div></section>' +
      '<section class="card nstep" id="step-3"><header><span class="nstep-n">3</span><h2>Quiénes lo tienen</h2><span class="hint re-ptotal"></span></header><div class="re-people"></div></section></div>' +
      '<aside class="card re-prev scroll-thin"></aside></div>';
    FB2.iconize(F.page);
    var rn = FB2.$("#rn"), rd = FB2.$("#rd"); rn.value = d.name; rd.value = d.desc;
    rn.oninput = function () { d.name = rn.value; changed(); }; rd.oninput = function () { d.desc = rd.value; changed(); };
    drawGroups(); drawPeople(); changed();
    if (isNew) setTimeout(function () { rn.focus(); }, 40);
  }
  function changed() {
    FB2.$(".re-cnt").textContent = d.desc.length + "/200";
    FB2.$(".re-total").textContent = Object.keys(d.perms).length + " de " + A.ALL.length;
    FB2.$(".re-ptotal").textContent = Object.keys(d.people).length + (Object.keys(d.people).length === 1 ? " persona" : " personas");
    var sb = FB2.$("[data-a=save]"); if (sb) sb.disabled = !R.dirty(d) && !!d.id;
    FB2.$("[data-prob]").hidden = true;
    preview();
  }
  function drawGroups() {
    var box = FB2.$(".re-groups");
    box.innerHTML = A.GROUPS.map(function (g) {
      var n = R.groupCount(d, g);
      return '<div class="re-g' + (open[g.id] ? " open" : "") + '" data-g="' + g.id + '"><button class="re-gh" data-row aria-expanded="' + !!open[g.id] + '"><span class="re-gi">' + icon(g.icon) + '</span><span class="re-gt"><b>' + g.name + "</b><span>" + esc(g.desc) + '</span></span><span class="re-gc' + (n ? " on" : "") + '">' + n + " de " + g.perms.length + "</span>" + icon("chevron-down", "ic-16 re-chev") + "</button>" +
        '<div class="re-gb">' + g.perms.map(function (p) {
          var on = !!d.perms[p[0]], lk = R.locked(d, p[0]);
          return '<label class="re-p' + (lk ? " locked" : "") + '"><input type="checkbox" data-p="' + esc(p[0]) + '"' + (on ? " checked" : "") + (lk ? " disabled" : "") + '><span class="re-pi">' + icon(p[2]) + '</span><span class="re-pt"><b>' + esc(p[0]) + "</b><span>" + esc(p[1]) + "</span>" + (lk ? '<span class="re-lock">' + icon("lock-closed", "ic-16") + esc(lk) + "</span>" : "") + "</span></label>";
        }).join("") + '<div class="re-gf"><button class="link" data-all="1">Tildar todos</button><button class="link" data-all="0">Ninguno</button></div></div></div>';
    }).join("");
    FB2.iconize(box);
    FB2.$$(".re-gh", box).forEach(function (b) { b.onclick = function () { var g = b.parentNode.dataset.g; open[g] = !open[g]; b.parentNode.classList.toggle("open", !!open[g]); b.setAttribute("aria-expanded", !!open[g]); }; });
    FB2.$$("[data-p]", box).forEach(function (c) { c.onchange = function () { R.toggle(d, c.dataset.p); drawGroups(); changed(); }; });
    FB2.$$("[data-all]", box).forEach(function (b) { b.onclick = function () { R.setGroup(d, A.GROUPS.filter(function (g) { return g.id === b.closest(".re-g").dataset.g; })[0], b.dataset.all === "1"); drawGroups(); changed(); }; });
  }
  function drawPeople() {
    var box = FB2.$(".re-people");
    box.innerHTML = '<p class="hint" style="margin-bottom:8px">Darle el rol a alguien le suma sus permisos desde su próximo pedido. Las dadas de baja no figuran: conservan sus roles.</p><div class="re-pl">' + A.PEOPLE.filter(function (p) { return !p.inactive; }).map(function (p) {
      var on = !!d.people[p.id], lk = R.personLock(d, p);
      return '<label class="re-person' + (on ? " on" : "") + (lk ? " locked" : "") + '">' + A.avatar(p, "sm") + '<span class="grow"><b>' + esc(p.name) + (p.me ? " (vos)" : "") + '</b><span class="hint">' + (lk ? esc(lk) : p.roles.map(function (r) { return A.ROLE[r] ? A.ROLE[r].name : ""; }).join(", ")) + '</span></span><span class="switch"><input type="checkbox" data-person="' + p.id + '"' + (on ? " checked" : "") + (lk ? " disabled" : "") + "></span></label>";
    }).join("") + "</div>";
    FB2.$$("[data-person]", box).forEach(function (c) { c.onchange = function () { if (c.checked) d.people[c.dataset.person] = true; else delete d.people[c.dataset.person]; drawPeople(); changed(); }; });
  }
  function preview() {
    var box = FB2.$(".re-prev"), n = Object.keys(d.perms).length, ps = Object.keys(d.people).map(function (id) { return A.BY[id]; });
    box.innerHTML = '<div class="hint" style="font-weight:700;text-transform:uppercase;letter-spacing:.05em">Así se ve el rol</div><div class="re-pc"><span class="rl-ic">' + icon(d.icon || "lock-closed", "ic-24") + '</span><div><b>' + esc(d.name || "Sin nombre") + "</b><span>" + esc(d.desc || "Sin descripción") + "</span></div></div>" +
      '<div class="re-pn"><div><b>' + n + '</b><span>permisos</span></div><div><b>' + ps.length + "</b><span>" + (ps.length === 1 ? "persona" : "personas") + "</span></div></div>" +
      '<div class="hint" style="font-weight:700;margin-top:4px">Lo que da, por parte</div>' + A.GROUPS.map(function (g) {
        var c = R.groupCount(d, g); return '<div class="re-bar' + (c ? "" : " zero") + '"><span>' + icon(g.icon, "ic-16") + g.name + '</span><i><b style="transform:scaleX(' + (c / g.perms.length) + ')"></b></i><span class="num">' + c + "/" + g.perms.length + "</span></div>"; }).join("") +
      (ps.length ? '<div class="re-av">' + ps.map(function (p) { return A.avatar(p, "sm"); }).join("") + "</div>" : "");
    FB2.iconize(box);
  }
  function save() {
    var pr = R.problem(d);
    if (pr) { var m = FB2.$("[data-prob]"); m.hidden = false; m.querySelector(".grow").innerHTML = "<b>No se guardó nada.</b> " + esc(pr[1]); FB2.$(".re-main").scrollTop = 0; if (pr[0] === "name") FB2.$("#rn").focus(); return; }
    (R.givesAccess(d) ? A.reauth : function (f) { f(); })(function () {
      var b = FB2.$("[data-a=save]"), isNew = !d.orig || !d.orig.name || !A.ROLE[d.id];
      FB2.busy(b, { ms: 700 }).then(function () { var r = R.save(d); FB2.toast((isNew ? "Rol «" : "Guardado el rol «") + esc(r.name) + (isNew ? "» creado." : "»."), {}); edit(R.draft(r)); });
    });
  }
  function roleDots(anchor) {
    var r = d.id ? A.ROLE[d.id] : null, cd = r ? R.canDelete(r) : "Todavía no se creó";
    FB2.menu(anchor, [
      { label: "Duplicar", icon: "copy", key: "D", disabled: !r, why: r ? null : "Primero crealo", net: true, act: function () { edit(R.duplicate(r)); FB2.toast("Copia de «" + esc(r.name) + "»: cambiale lo que haga falta y creala.", { kind: "info" }); } },
      { label: "Ir a «Información del rol»", icon: "edit", key: "I", act: function () { FB2.$("#step-1").scrollIntoView({ behavior: "smooth" }); FB2.$("#rn").focus(); } },
      { label: "Ir a «Quiénes lo tienen»", icon: "people", key: "Q", act: function () { FB2.$("#step-3").scrollIntoView({ behavior: "smooth" }); } },
      { sep: true },
      { label: "Borrar el rol", icon: "delete", key: "B", danger: true, disabled: !!cd, why: cd, net: true, act: function () { var i = R.remove(r); d = null; list(); FB2.toast("Borraste el rol «" + esc(r.name) + "».", { undo: function () { R.restore(r, i); grid(); } }); } }
    ]);
  }
  function onKey(e) {
    if (e.key === "Escape" && d) { var bb = F.actions.querySelector("[data-a=back]"); if (bb) bb.click(); return true; }
    if (e.key === "/" && !d && document.activeElement.id !== "q") { FB2.$("#q").focus(); return true; }
    return false;
  }
})();
