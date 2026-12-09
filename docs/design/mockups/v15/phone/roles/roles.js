/* Roles en el celular (02 · pantalla 2): la lista con su buscador (R7.12) y el rol, que se arma entero
   en la misma pantalla y se guarda todo junto (R7.13). Sin vista previa; el título del rol con la luz
   debajo y sin «‹ Roles»: se vuelve con el atrás del celular. Una fila fija al bajar: el buscador y
   «Nuevo rol» en la lista; «Borrar», «Duplicar» y «Guardar» en el rol. Datos de ../users/people.js.
   Estados: ?as=super|no-roles, ?fresh=yes, ?role=<id>|new. */
(function () {
  "use strict";
  var D = window.PEOPLE_DATA;
  var FB, $, $$;
  var view = null;   // "list" | "edit"
  var E = null;      // el rol abierto
  var listQuery = "";

  var main = document.createElement("main"); main.id = "screen";
  document.body.insertBefore(main, document.body.firstChild);

  function activeHolders(r) { return D.holders(r).filter(function (p) { return p.status === "active"; }); }
  function offHolders(r) { return D.holders(r).filter(function (p) { return p.status !== "active"; }); }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }
  function readOnly() { return E && E.id === "superadmin" && !D.viewerCan("aiKey"); }
  function setTitle(t) { $$(".ph-title-row h1, .ph-compact .ttl").forEach(function (h) { h.textContent = t; }); }

  /* =================== La lista (R7.12) =================== */
  function matchWhy(r, qn) {
    if (!qn) return { ok: true };
    if (D.norm(r.name).indexOf(qn) >= 0 || D.norm(r.desc).indexOf(qn) >= 0) return { ok: true };
    var perm = r.perms.map(function (x) { return D.PERMS[x]; }).filter(function (p) { return D.norm(p.name).indexOf(qn) >= 0; })[0];
    if (perm) return { ok: true, why: "Da «" + perm.name + "»" };
    var who = D.holders(r).filter(function (p) { return D.norm(p.name + " " + p.email).indexOf(qn) >= 0; })[0];
    if (who) return { ok: true, why: "Lo tiene " + FB.esc(D.displayName(who)) + (who.status !== "active" ? " (de baja)" : "") };
    return { ok: false };
  }
  function renderList() {
    view = "list"; E = null;
    document.body.classList.remove("ro-edit"); setTitle("Roles");
    var sec = $(".screen");
    sec.innerHTML = '<div class="ro-bar"><label class="search" for="ro-q">' + FB.icon("search", "icon") + '<input id="ro-q" placeholder="Nombre, permiso o persona" autocomplete="off" spellcheck="false" enterkeyhint="search" value="' + FB.esc(listQuery) + '"><button class="clear" data-act="clear-q" aria-label="Borrar"' + (listQuery ? "" : " hidden") + ">" + FB.icon("x", "icon-s") + "</button></label>" +
      '<button class="btn btn-primary" data-act="new" data-net>' + FB.icon("plus", "icon-s") + "Nuevo rol</button></div>" +
      '<div class="ro-total" data-total></div><div data-rows></div>';
    FB.decorate(sec);
    var input = $("#ro-q");
    input.addEventListener("input", function () { listQuery = input.value; $('[data-act="clear-q"]').hidden = !listQuery; paintRows(); });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); input.blur(); } });
    paintRows();
  }
  function paintRows() {
    var qn = D.norm(listQuery.trim()), shown = 0;
    var html = D.ROLES.map(function (r) {
      var m = matchWhy(r, qn); if (!m.ok) return "";
      shown++;
      var act = activeHolders(r), off = offHolders(r).length;
      return '<div class="card ro-card" data-id="' + r.id + '"><div class="top"><span class="tile">' + FB.icon(r.icon, "icon") + '</span><div class="main">' +
        '<button class="nm ro-open" data-id="' + r.id + '">' + FB.esc(r.name) + (r.id === "superadmin" || r.id === "admin" ? '<span class="pill sm">' + FB.icon("lock", "icon-s") + "No se borra</span>" : "") + "</button>" +
        D.descFold(r, "ds") + (m.why ? '<span class="why">' + m.why + "</span>" : "") + "</div>" + FB.icon("chevron-right", "icon chev") + "</div>" +
        '<div class="ro-nums"><div class="ro-num"><b class="num">' + r.perms.length + "</b><span>de " + D.ALL.length + " permisos</span></div>" +
        '<div class="ro-num"><b class="num">' + act.length + "</b><span>" + (act.length === 1 ? "persona" : "personas") + (off ? " · " + off + " de baja" : "") + "</span>" +
        (act.length ? '<span class="avatars">' + act.slice(0, 5).map(function (p) { return '<span class="avatar pine">' + D.initials(p) + "</span>"; }).join("") + (act.length > 5 ? '<span class="avatar">+' + (act.length - 5) + "</span>" : "") + "</span>" : "") + "</div></div></div>";
    }).join("");
    var box = $("[data-rows]");
    box.innerHTML = shown ? html : '<div class="card"><div class="empty"><div class="badge">' + FB.icon("search-x", "icon-xl") + '</div><div class="t-section">Ningún rol coincide con «' + FB.esc(listQuery.trim()) + '»</div><button class="btn btn-dark" data-act="new-named" data-net>' + FB.icon("plus", "icon-s") + "Crear el rol «" + FB.esc(listQuery.trim()) + "»</button></div></div>";
    $("[data-total]").textContent = shown === D.ROLES.length ? plural(D.ROLES.length, "rol", "roles") : shown + " de " + D.ROLES.length + " roles";
    FB.decorate(box);
  }

  /* =================== El rol (R7.13) =================== */
  function snapOf(e) { return JSON.stringify({ n: e.name, d: e.desc, s: e.short || "", p: e.perms.slice().sort(), h: e.holders.slice().sort() }); }
  function dirty() { return E && (E.snap === "copy" || snapOf(E) !== E.snap); }
  function startEdit(r, opts) {
    opts = opts || {};
    E = { id: r ? r.id : null, isNew: !r || !!opts.copy, name: opts.name != null ? opts.name : r ? r.name : "", desc: r ? r.desc : "", short: r ? r.short || "" : "", icon: r ? r.icon : "user-round",
      perms: r ? r.perms.slice() : [], holders: r && !opts.copy ? activeHolders(r).map(function (p) { return p.id; }) : [], openGroups: {} };
    if (opts.copy) { E.id = null; E.name = "Copia de " + r.name; E.perms = E.perms.filter(function (x) { return D.SUPER_PERMS.indexOf(x) < 0 || D.viewerCan(x); }); }
    E.snap = opts.copy ? "copy" : snapOf(r ? E : { name: "", desc: "", short: "", perms: [], holders: [] });
    E.perms.forEach(function (x) { if (D.PERMS[x]) E.openGroups[D.PERMS[x].group] = true; });
    if (!E.perms.length) E.openGroups.users = true;
  }
  function canDelete() { return E && !E.isNew && E.id !== "superadmin" && E.id !== "admin"; }
  function renderEdit() {
    view = "edit";
    document.body.classList.add("ro-edit");
    var lock = readOnly();
    setTitle(E.isNew ? (E.name || "Rol nuevo") : E.name);
    var sec = $(".screen");
    sec.innerHTML = '<div class="ro-bar">' +
      '<button class="btn btn-primary grow" data-act="save" data-net>' + FB.icon("check", "icon-s") + (E.isNew ? "Crear el rol" : "Guardar") + "</button>" +
      // 02 · R7.13: «Duplicar» y «Borrar», en «Otras cosas» del rol, también en el celular
      (!E.isNew ? '<button class="btn btn-soft btn-icon" data-act="more" aria-label="Otras cosas">' + FB.icon("ellipsis", "icon") + "</button>" : "") + "</div>" +
      '<div class="re fade-in">' +
      '<div class="notice error save-errors" hidden></div>' +
      (lock ? '<div class="notice info">' + FB.icon("lock", "icon") + '<span class="grow">Solo lectura</span><button class="help-q" data-help="Da la clave de la IA y el certificado de ARCA, que vos no tenés: lo ves sin poder tocarlo." data-help-title="Solo lectura" aria-label="Por qué">?</button></div>' : "") +
      '<section class="card" data-step="1"><div class="step-head"><span class="n">1</span><h2>Información del rol</h2></div><div class="step-body">' +
      '<div class="field"><label for="re-name">Nombre</label><input id="re-name" class="input" maxlength="40" value="' + FB.esc(E.name) + '" placeholder="Por ejemplo: Encargado" autocomplete="off"' + (lock ? " readonly" : "") + '><div class="error-text" data-err="name" hidden></div></div>' +
      // 02 · R7.3: en el celular se ve la versión corta; la larga se edita igual
      '<div class="field"><label for="re-short">Descripción corta <button class="help-q" data-help="Hasta 40 letras. Es la que se ve en el celular; la larga, en la computadora." data-help-title="Descripción corta" aria-label="Qué es">?</button><span class="counter" data-short-counter></span></label><input id="re-short" class="input" maxlength="40" placeholder="Por ejemplo: Mostrador y cobro" value="' + FB.esc(E.short || "") + '"' + (lock ? " readonly" : "") + "></div>" +
      '<details class="disclosure"><summary>Descripción larga<span class="sum-val" data-counter></span></summary><div class="disclosure-body"><textarea id="re-desc" class="textarea" maxlength="200" aria-label="Descripción larga" placeholder="Por ejemplo: Atiende el mostrador y cobra; no ve costos"' + (lock ? " readonly" : "") + ">" + FB.esc(E.desc) + "</textarea></div></details>" +
      '<div class="re-sum"><button data-goto="2"><b class="num" data-sum-p></b><span>permisos ' + FB.icon("chevron-down", "icon-s") + '</span></button><button data-goto="3"><b class="num" data-sum-h></b><span data-sum-hl>personas</span></button></div>' +
      "</div></section>" +
      '<section class="card" data-step="2"><div class="step-head"><span class="n">2</span><h2>Asignar permisos</h2><span class="t-detail" data-perm-count></span></div><div class="groups"></div></section>' +
      '<section class="card" data-step="3"><div class="step-head"><span class="n">3</span><h2>Quiénes lo tienen</h2><span class="t-detail" data-holder-count></span></div><div class="step-body"><div class="holders"></div><div class="add-holder"></div><div class="off-holders"></div></div></section>' +
      "</div>";
    FB.decorate(sec);
    paintGroups(); paintHolders(); paintCounter(); paintState();
    var name = $("#re-name");
    name.addEventListener("input", function () { E.name = name.value; setTitle(E.name || (E.isNew ? "Rol nuevo" : D.role(E.id).name)); clearErr(); paintState(); });
    $("#re-desc").addEventListener("input", function () { E.desc = this.value; paintCounter(); paintState(); });
    $("#re-short").addEventListener("input", function () { E.short = this.value; paintCounter(); paintState(); });
    $(".ph-scroll").scrollTop = 0;
  }
  function paintCounter() { var c = $("[data-counter]"), n = E.desc.length; c.textContent = n + "/200"; c.classList.toggle("near", n > 180); var k = $("[data-short-counter]"); if (k) k.textContent = (E.short || "").length + "/40"; }

  /* Las casillas: lo incluido se tilda solo y no se destilda mientras esté lo que lo incluye (R7.1) */
  function lockOf(pid) {
    var P = D.PERMS[pid], on = E.perms.indexOf(pid) >= 0;
    if (readOnly()) return { locked: true };
    if (E.id === "superadmin" && P.super) return { locked: true, why: "Siempre lo tiene el Superadministrador" };
    if (P.super && !D.viewerCan(pid)) return { locked: true, why: "Lo da solo quien lo tiene", icon: "lock" };
    var by = on ? D.includedBy(pid, E.perms) : [];
    if (by.length) return { locked: true, why: "Lo incluye " + by.map(function (b) { return "«" + D.PERMS[b].name + "»"; }).join(" y "), icon: "link" };
    return { locked: false };
  }
  function permRow(P) {
    var on = E.perms.indexOf(P.id) >= 0, l = lockOf(P.id);
    var warn = P.id === "aiChat" && on && E.perms.indexOf("loadLists") < 0 ? '<span class="why warn">' + FB.icon("triangle-alert", "icon-s") + "Sin «Cargar listas» no le sirve</span>" : "";
    return '<label class="perm-row' + (on ? " is-on" : " is-off") + (l.locked ? " is-locked" : "") + '" data-perm="' + P.id + '">' +
      '<input type="checkbox" ' + (on ? "checked " : "") + (l.locked ? "disabled " : "") + 'value="' + P.id + '" aria-label="' + P.name + '">' +
      '<span class="tile sm">' + FB.icon(P.icon, "icon-s") + '</span><span class="main"><span class="nm">' + P.name + '</span><span class="ds">' + P.desc + "</span>" +
      (l.why ? '<span class="why">' + FB.icon(l.icon || "lock", "icon-s") + l.why + "</span>" : "") + warn + "</span></label>";
  }
  function groupCount(g) { return g.perms.filter(function (p) { return E.perms.indexOf(p.id) >= 0; }).length; }
  function paintGroups() {
    $(".groups").innerHTML = D.GROUPS.map(function (g) {
      var n = groupCount(g);
      return '<div class="group' + (E.openGroups[g.id] ? " is-open" : "") + '" data-g="' + g.id + '">' +
        '<button class="group-head" aria-expanded="' + !!E.openGroups[g.id] + '"><span class="tile">' + FB.icon(g.icon, "icon") + '</span><span class="main"><span class="nm">' + g.name + '</span><span class="ds">' + g.detail + "</span></span>" +
        '<span class="pill ' + (n === g.perms.length ? "pine" : n ? "outline" : "") + '">' + n + " de " + g.perms.length + "</span>" + FB.icon("chevron-down", "icon-s chev") + "</button>" +
        '<div class="group-body">' + g.perms.map(permRow).join("") + "</div></div>";
    }).join("");
    $("[data-perm-count]").textContent = E.perms.length + " de " + D.ALL.length;
    FB.decorate($(".groups"));
  }
  function setPerm(pid, on) {
    if (on) D.closure([pid]).forEach(function (x) { if (E.perms.indexOf(x) < 0) E.perms.push(x); });
    else E.perms = E.perms.filter(function (x) { return x !== pid; });
    if (on) D.closure([pid]).forEach(function (x) { if (x !== pid) E.openGroups[D.PERMS[x].group] = true; });
    paintGroups(); paintHolders(); paintState(); clearErr();
    var row = $('.perm-row[data-perm="' + pid + '"]'); if (row && on) row.classList.add("just-on");
    FB.vibrate(8);
  }

  /* Quiénes lo tienen: personas activas; las dadas de baja lo conservan sin contar (R4.3) */
  function lockAssign() { return readOnly() || E.perms.some(function (x) { return D.SUPER_PERMS.indexOf(x) >= 0 && !D.viewerCan(x); }); }
  function paintHolders() {
    var r = E.isNew ? null : D.role(E.id), had = r ? activeHolders(r).map(function (p) { return p.id; }) : [];
    var lock = lockAssign();
    var rows = had.concat(E.holders.filter(function (id) { return had.indexOf(id) < 0; }));
    $(".holders").innerHTML = rows.length ? rows.map(function (id) {
      var p = D.person(id), removed = E.holders.indexOf(id) < 0, added = had.indexOf(id) < 0;
      var isMeSuper = E.id === "superadmin" && id === D.viewer.id;
      var btn = lock || isMeSuper ? "" : removed ? '<button class="btn sm btn-soft" data-act="regive">Volver a dárselo</button>' : '<button class="btn sm btn-soft" data-act="take">Sacárselo</button>';
      return '<div class="holder' + (removed ? " is-removed" : "") + (added ? " enter-row" : "") + '" data-pid="' + id + '"><span class="avatar pine">' + D.initials(p) + '</span><div class="main"><div class="nm">' + FB.esc(D.displayName(p)) + (p.id === D.viewer.id ? '<span class="pill outline sm">Vos</span>' : "") + "</div>" +
        '<div class="dt">' + p.roles.map(function (x) { return D.role(x).name; }).join(", ") + "</div>" +
        (added ? '<span class="pill success sm">Se lo das al guardar</span>' : removed ? '<span class="pill error sm">Se lo sacás al guardar</span>' : "") +
        (isMeSuper ? '<span class="muted-why">' + FB.icon("lock", "icon-s") + "Te lo saca otra persona que lo tenga</span>" : "") + "</div>" + btn + "</div>";
    }).join("") : '<div class="t-detail">Nadie lo tiene todavía.</div>';
    $(".add-holder").innerHTML = lock ? (readOnly() ? "" : '<div class="muted-why">' + FB.icon("lock", "icon-s") + "Da permisos que vos no tenés: no lo podés dar.</div>") :
      '<button class="btn block" data-act="add-holder">' + FB.icon("user-plus", "icon-s") + "Dárselo a…</button>";
    var off = r ? offHolders(r) : [];
    $(".off-holders").innerHTML = off.length ? '<div class="notice">' + FB.icon("user-x", "icon") + '<span class="grow">Lo conservan, de baja y sin contar: <b>' + off.map(function (p) { return FB.esc(D.displayName(p)); }).join(", ") + "</b>.</span></div>" : "";
    $("[data-holder-count]").textContent = plural(E.holders.length, "persona", "personas");
    FB.decorate($(".holders").parentNode);
  }
  function pickHolder() {
    var rows = E.holders;
    var others = D.PEOPLE.filter(function (p) { return p.status === "active" && rows.indexOf(p.id) < 0; });
    FB.menu({ title: "Dárselo a…", subtitle: "Solo personas activas. Puede tener varios roles.", items: others.map(function (p) {
      return { label: FB.esc(D.displayName(p)), sub: p.roles.map(function (x) { return D.role(x).name; }).join(", "), end: '<span class="avatar xs pine">' + D.initials(p) + "</span>", onClick: function () { E.holders.push(p.id); paintHolders(); paintState(); clearErr(); } };
    }) });
  }

  /* Lo que falta guardar: «Guardar» apagado sin cambios y el resumen de «Información del rol» */
  function paintState() {
    $("[data-sum-p]").textContent = E.perms.length;
    $("[data-sum-h]").textContent = E.holders.length;
    $("[data-sum-hl]").innerHTML = (E.holders.length === 1 ? "persona" : "personas") + " " + FB.icon("chevron-down", "icon-s");
    var save = $('[data-act="save"]');
    if (save) save.disabled = readOnly() || !dirty();
  }
  function clearErr() { var b = $(".save-errors"); if (b) b.hidden = true; var e = $('[data-err="name"]'); if (e) { e.hidden = true; $("#re-name").classList.remove("is-invalid"); } }

  /* Guardar todo junto: si algo no se puede, no se guarda nada (R7.13, E65) */
  function save() {
    var errs = [], r = E.isNew ? null : D.role(E.id), name = E.name.trim();
    var same = D.ROLES.filter(function (x) { return x !== r && D.norm(x.name) === D.norm(name); })[0];
    var nameErr = !name ? "El rol necesita un nombre." : same ? "Ya hay un rol «" + FB.esc(same.name) + "»: elegí otro nombre." : "";
    if (nameErr) errs.push(nameErr);
    if (!E.desc.trim()) errs.push("Falta la descripción: para quién es.");
    if (!(E.short || "").trim()) errs.push("Falta la descripción corta.");
    if (!E.perms.length) errs.push("Tiene que dar al menos un permiso.");
    var had = r ? activeHolders(r).map(function (p) { return p.id; }) : [];
    had.filter(function (id) { return E.holders.indexOf(id) < 0; }).forEach(function (id) {
      var p = D.person(id); if (p.roles.length === 1) errs.push(FB.esc(D.displayName(p)) + " se quedaría sin roles. Para que no pueda nada, dala de baja.");
    });
    var me = D.person(D.viewer.id);
    ["manageRoles", "managePeople"].forEach(function (k) {
      var keeps = me.roles.some(function (rid) {
        if (r && rid === r.id) return E.holders.indexOf(me.id) >= 0 && E.perms.indexOf(k) >= 0;
        return D.role(rid).perms.indexOf(k) >= 0;
      });
      if (D.viewerCan(k) && !keeps) errs.push("No te podés sacar «" + D.PERMS[k].name + "»: lo hace otra persona.");
    });
    if (r && r.id === "superadmin" && !E.holders.some(function (id) { return D.person(id).last; })) errs.push("Siempre tiene que quedar alguien activo, que ya entró, con este rol.");
    if (errs.length) {
      var b = $(".save-errors");
      b.innerHTML = FB.icon("circle-alert", "icon") + '<div class="grow"><b>No se guardó nada.</b>' + (errs.length === 1 ? " " + errs[0] : "<ul>" + errs.map(function (e) { return "<li>" + e + "</li>"; }).join("") + "</ul>") + "</div>";
      b.hidden = false; b.classList.remove("fade-in"); void b.offsetWidth; b.classList.add("fade-in");
      $(".ph-scroll").scrollTo({ top: 0, behavior: "smooth" });
      if (nameErr) { var ne = $('[data-err="name"]'); ne.innerHTML = FB.icon("circle-alert", "icon-s") + nameErr; ne.hidden = false; $("#re-name").classList.add("is-invalid"); }
      FB.vibrate([20, 60, 20]);
      return;
    }
    var gives = E.perms.some(function (x) { return !r || r.perms.indexOf(x) < 0; }) || E.holders.some(function (x) { return had.indexOf(x) < 0; });
    var commit = function () {
      var target = r;
      if (!target) { target = { id: "r" + Date.now(), icon: E.icon, perms: [] }; D.ROLES.push(target); }
      target.name = name; target.desc = E.desc.trim(); target.short = (E.short || "").trim(); target.perms = E.perms.slice();
      D.PEOPLE.forEach(function (p) {
        var has = p.roles.indexOf(target.id) >= 0, should = E.holders.indexOf(p.id) >= 0;
        if (p.status !== "active") return;
        if (should && !has) p.roles.push(target.id);
        if (!should && has) p.roles = p.roles.filter(function (x) { return x !== target.id; });
      });
      var wasNew = E.isNew;
      startEdit(target); history.replaceState({ fbRole: target.id }, ""); renderEdit();
      FB.toast((wasNew ? "Creaste «" : "Guardaste «") + FB.esc(name) + "»", { ok: true });
    };
    if (gives) D.reauth(E.isNew ? "crear el rol" : "guardar el rol", commit); else commit();
  }

  /* Salir con cambios pregunta antes (R7.13, E64) */
  function guard(go) {
    if (view !== "edit" || !dirty()) { go(); return; }
    var d = FB.sheet({ icon: "triangle-alert", tone: "urgent", title: "¿Descartar los cambios del rol?", subtitle: FB.esc(E.name || "Rol nuevo"),
      body: '<p class="t-body" style="margin:0">Si descartás, el rol queda como estaba.</p>',
      foot: '<button class="btn btn-danger" data-a="discard">Descartar</button><button class="btn btn-primary" data-close>Seguir editando</button>' });
    FB.$('[data-a="discard"]', d.el).addEventListener("click", function () { E.snap = snapOf(E); d.close("ok"); setTimeout(go, 150); });
  }
  function del() {
    var r = D.role(E.id), who = D.holders(r);
    if (who.length) {
      FB.sheet({ icon: "triangle-alert", tone: "urgent", title: "No se puede borrar «" + FB.esc(r.name) + "»",
        body: '<p class="t-body" style="margin:0">Se borra solo si nadie lo tiene. Primero sacáselo a ' + who.map(function (p) { return "<b>" + FB.esc(D.displayName(p)) + "</b>" + (p.status !== "active" ? " (de baja)" : ""); }).join(", ").replace(/, ([^,]*)$/, " y $1") + ".</p>",
        foot: '<button class="btn btn-primary" data-close>Entendido</button>' });
      return;
    }
    var i = D.ROLES.indexOf(r); D.ROLES.splice(i, 1); E = null;
    leaveEdit(true);
    FB.toast("Borraste «" + FB.esc(r.name) + "»", { ok: true, undo: function () { D.ROLES.splice(i, 0, r); renderList(); } });
  }

  /* =================== El atrás del celular: el rol suma un paso al historial =================== */
  function open(id) {
    if (id === "new") startEdit(null); else startEdit(D.role(id));
    history.pushState({ fbRole: id }, "");
    renderEdit();
    var sc = $(".ph-scroll"); sc.classList.remove("nav-push"); void sc.offsetWidth; sc.classList.add("nav-push");
  }
  function leaveEdit(viaCode) {
    if (viaCode && history.state && history.state.fbRole) { ignoreNext = true; history.back(); }
    renderList();
    var sc = $(".ph-scroll"); sc.classList.remove("nav-pop"); void sc.offsetWidth; sc.classList.add("nav-pop");
  }
  var ignoreNext = false;

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    if (!D.viewerCan("manageRoles")) { FB.noPermission($(".screen"), { screen: "armar roles", permission: "Administrar roles" }); return; }
    var rid = new URLSearchParams(location.search).get("role");
    if (rid && (rid === "new" || D.role(rid))) { renderList(); open(rid); } else renderList();

    // La fila se marca al quedar fija
    $(".ph-scroll").addEventListener("scroll", function () { var b = $(".ro-bar"); if (b) b.classList.toggle("is-stuck", this.scrollTop > 60); }, { passive: true });
    window.addEventListener("popstate", function () {
      if (ignoreNext) { ignoreNext = false; return; }
      if (FB.top()) return;
      var st = history.state;
      if (view === "edit" && !(st && (st.fbRole || st.fbLayer))) {
        if (dirty()) { history.pushState({ fbRole: E.id || "new" }, ""); guard(function () { leaveEdit(true); }); return; }
        leaveEdit(false);
      }
    });
    // Lo que saca de la pantalla pasa primero por la pregunta (las partes del menú, Más)
    window.addEventListener("click", function (e) {
      if (view !== "edit" || !dirty()) return;
      var t = e.target.closest && e.target.closest("[data-go], .nav-part");
      if (!t || t.closest(".layer-root, .mock-states")) return;
      e.preventDefault(); e.stopPropagation();
      guard(function () { if (t.dataset.go) FB.go(t.dataset.go); else { E.snap = snapOf(E); t.click(); } });
    }, true);
    document.addEventListener("change", function (e) {
      var i = e.target; if (!i.closest || !i.closest(".perm-row")) return;
      setPerm(i.value, i.checked);
    });
    document.addEventListener("click", function (e) {
      if (e.target.closest(".layer-root, .mock-states")) return;
      var gh = e.target.closest(".group-head"); if (gh) { var g = gh.closest(".group").dataset.g; E.openGroups[g] = !E.openGroups[g]; gh.closest(".group").classList.toggle("is-open", E.openGroups[g]); gh.setAttribute("aria-expanded", !!E.openGroups[g]); return; }
      var card = e.target.closest(".ro-card"); if (card && !e.target.closest(".ds-fold")) { open(card.dataset.id); return; }
      var gt = e.target.closest("[data-goto]"); if (gt) { var st = $('[data-step="' + gt.dataset.goto + '"]'); $(".ph-scroll").scrollTo({ top: st.offsetTop - 70, behavior: "smooth" }); return; }
      var b = e.target.closest("[data-act]"); if (!b) return;
      switch (b.dataset.act) {
        case "new": open("new"); break;
        case "new-named": startEdit(null, { name: listQuery.trim() }); history.pushState({ fbRole: "new" }, ""); renderEdit(); break;
        case "clear-q": listQuery = ""; renderList(); break;
        case "save": save(); break;
        case "more": FB.menu({ title: FB.esc(E.name || "El rol"), items: [
          { icon: "copy", label: "Duplicar", net: true, onClick: function () { var t = document.createElement("button"); t.dataset.act = "duplicate"; t.hidden = true; $(".screen").appendChild(t); t.click(); t.remove(); } },
          canDelete() ? { icon: "trash-2", label: "Borrar", danger: true, net: true, onClick: del } : null
        ] }); break;
        case "delete": del(); break;
        case "duplicate": guard(function () { var r = D.role(E.id); startEdit(r, { copy: true }); history.replaceState({ fbRole: "new" }, ""); renderEdit(); FB.toast("Es una copia de «" + FB.esc(r.name) + "»: cambiale el nombre", { icon: "copy" }); }); break;
        case "take": E.holders = E.holders.filter(function (x) { return x !== b.closest(".holder").dataset.pid; }); paintHolders(); paintState(); break;
        case "regive": E.holders.push(b.closest(".holder").dataset.pid); paintHolders(); paintState(); break;
        case "add-holder": pickHolder(); break;
      }
    });
    FB.addState({ id: "as", label: "Quién arma el rol", value: D.asState === "super" ? "super" : D.asState === "no-roles" ? "no-roles" : "all", options: [["all", "Lucía · Administrador"], ["super", "Héctor · Superadministrador"], ["no-roles", "Sin «Administrar roles»"]], onChange: function (v) { FB.reloadWith("as", v); } });
    FB.addState({ id: "fresh", label: "Huella o Google", value: D.fresh ? "yes" : "no", options: [["no", "Hace más de 5 minutos: la pide"], ["yes", "Hace menos de 5 minutos"]], onChange: function (v) { FB.reloadWith("fresh", v); } });
    FB.addState({ id: "role", label: "Abrir el rol", value: rid || "", options: [["", "Ninguno: la lista"], ["new", "Uno nuevo"]].concat(D.ROLES.map(function (r) { return [r.id, r.name]; })), onChange: function (v) { FB.reloadWith("role", v); } });
  });
})();
