/* Roles (02 · pantalla 2): la lista con su buscador (R7.12) y el rol, que se arma entero en su
   pantalla y se guarda todo junto (R7.13). Datos de ../users/people.js. */
(function () {
  "use strict";
  var D = window.PEOPLE_DATA;
  var FB, $, $$;
  var view = null;   // "list" | "edit"
  var E = null;      // el rol abierto: {id, isNew, name, desc, perms:[], holders:[], snap}
  var listQuery = "";
  var rowsList, editList, holdersList;

  var main = document.createElement("main"); main.id = "screen";
  document.body.insertBefore(main, document.body.firstChild);
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  document.body.insertBefore(tpl, document.body.firstChild);

  function viewerIsHolder(r) { return r.id && D.person(D.viewer.id).roles.indexOf(r.id) >= 0; }
  function activeHolders(r) { return D.holders(r).filter(function (p) { return p.status === "active"; }); }
  function offHolders(r) { return D.holders(r).filter(function (p) { return p.status !== "active"; }); }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }
  function readOnly() { return E && E.id === "superadmin" && !D.viewerCan("aiKey"); }

  /* =================== La lista (R7.12) =================== */
  function matchWhy(r, qn) {
    if (!qn) return { ok: true };
    if (D.norm(r.name).indexOf(qn) >= 0 || D.norm(r.desc).indexOf(qn) >= 0) return { ok: true };
    var perm = r.perms.map(function (x) { return D.PERMS[x]; }).filter(function (p) { return D.norm(p.name).indexOf(qn) >= 0; })[0];
    if (perm) return { ok: true, why: "Da «" + perm.name + "»" };
    var who = D.holders(r).filter(function (p) { return D.norm(p.name + " " + p.email).indexOf(qn) >= 0; })[0];
    if (who) return { ok: true, why: "Lo tiene " + FB.esc(D.displayName(who)) + (who.status !== "active" ? " (dada de baja)" : "") };
    return { ok: false };
  }
  function renderList() {
    document.body.dataset.keys = "N,B";
    view = "list";
    setHeader('<button class="btn btn-primary" data-act="new" data-key="N"><i class="icon-s" data-icon="plus"></i>Nuevo rol</button>', null, "Roles");
    var sec = $(".screen");
    sec.innerHTML = '<div class="roles-list fade-in"><div class="roles-top"><label class="search lg" for="ro-q"><i class="icon" data-icon="search"></i><input id="ro-q" data-key="B" placeholder="Buscá por nombre, descripción, permiso o persona" autocomplete="off" spellcheck="false" value="' + FB.esc(listQuery) + '"></label><span class="t-detail" data-total></span></div>' +
      '<div class="card roles-table"><div class="roles-head"><span></span><span>Rol</span><span>Permisos</span><span>Personas</span><span>Quiénes</span><span></span></div><div class="roles-rows"></div></div></div>';
    FB.decorate(sec);
    var input = $("#ro-q");
    rowsList = FB.list($(".roles-rows"), { rows: ".role-row", input: input, onEnter: function (el) { open(el.dataset.id); } });
    paintRows();
    input.addEventListener("input", function () { listQuery = input.value; paintRows(); });
    input.focus();
    var f = $(".role-row"); if (f) FB.mark(f, rowsList);
  }
  function paintRows() {
    var qn = D.norm(listQuery), shown = 0;
    var html = D.ROLES.map(function (r) {
      var m = matchWhy(r, qn); if (!m.ok) return "";
      shown++;
      var act = activeHolders(r);
      return '<div class="role-row" data-row data-id="' + r.id + '">' +
        '<span class="tile lg">' + FB.icon(r.icon, "icon") + "</span>" +
        '<div style="min-width:0"><div class="nm">' + FB.esc(r.name) + (r.id === "superadmin" ? '<span class="pill sm">' + FB.icon("lock", "icon-s") + "No se borra</span>" : r.id === "admin" ? '<span class="pill sm">No se borra</span>' : "") + "</div>" +
        (r.desc ? '<div class="ds">' + FB.esc(r.desc) + "</div>" : '<div class="ds none">Sin descripción</div>') + (m.why ? '<div class="why">' + m.why + "</div>" : "") + "</div>" +
        '<div class="n num">' + r.perms.length + "<small>de " + D.ALL.length + " permisos</small></div>" +
        '<div class="n num">' + act.length + "<small>" + (act.length === 1 ? "persona" : "personas") + (offHolders(r).length ? " · " + offHolders(r).length + " de baja" : "") + "</small></div>" +
        '<div class="avatars">' + (act.length ? act.slice(0, 4).map(function (p) { return '<span class="avatar xs pine" title="' + FB.esc(D.displayName(p)) + '">' + D.initials(p) + "</span>"; }).join("") + (act.length > 4 ? '<span class="avatar xs">+' + (act.length - 4) + "</span>" : "") : '<span class="t-detail">Nadie</span>') + "</div>" +
        '<span class="chev">' + FB.icon("chevron-right", "icon") + "</span></div>";
    }).join("");
    var box = $(".roles-rows");
    box.innerHTML = shown ? html : '<div class="roles-empty"><div class="badge" style="width:56px;height:56px;border-radius:16px;background:var(--sunken);display:grid;place-items:center">' + FB.icon("search", "icon-l") + '</div><div class="t-section" style="color:var(--ink)">Ningún rol coincide con «' + FB.esc(listQuery) + '»</div><p style="margin:0">Se busca en el nombre y la descripción de cada rol, en sus permisos y en quiénes lo tienen.</p><button class="btn btn-dark" data-act="new-named" data-key="C">' + FB.icon("plus", "icon-s") + "Crear el rol «" + FB.esc(listQuery.trim()) + "»</button></div>";
    $("[data-total]").textContent = shown === D.ROLES.length ? plural(D.ROLES.length, "rol", "roles") : shown + " de " + D.ROLES.length + " roles";
    FB.decorate(box);
    var f = $(".role-row"); if (f) FB.mark(f, rowsList);
  }

  /* =================== El rol (R7.13) =================== */
  function snapOf(e) { return JSON.stringify({ n: e.name, d: e.desc, s: e.short || "", p: e.perms.slice().sort(), h: e.holders.slice().sort() }); }
  function dirty() { return E && snapOf(E) !== E.snap; }
  function startEdit(r, opts) {
    opts = opts || {};
    E = { id: r ? r.id : null, isNew: !r || !!opts.copy, name: opts.name != null ? opts.name : r ? r.name : "", desc: r ? r.desc : "", short: r ? r.short || "" : "", icon: r ? r.icon : "user-round",
      perms: r ? r.perms.slice() : [], holders: r && !opts.copy ? activeHolders(r).map(function (p) { return p.id; }) : [], openGroups: {} };
    if (opts.copy) { E.id = null; E.name = "Copia de " + r.name; E.perms = E.perms.filter(function (x) { return D.SUPER_PERMS.indexOf(x) < 0 || D.viewerCan(x); }); }
    E.from = r;
    E.snap = opts.copy || !r ? snapOf({ name: "", desc: "", short: "", perms: [], holders: [] }) : snapOf(E);
    if (opts.copy) E.snap = "copy"; // una copia se guarda recién con «Crear el rol» (E38)
    // Al abrir, se despliegan los grupos con algún permiso tildado; un rol nuevo, el primero
    E.perms.forEach(function (x) { if (D.PERMS[x]) E.openGroups[D.PERMS[x].group] = true; });
    if (!E.perms.length) E.openGroups.users = true;
  }
  function renderEdit(focusName) {
    view = "edit";
    // 00 · R2.8: las letras fijas del rol (la lista tiene las suyas): Guardar, los campos, «Dar el rol a» y volver
    document.body.dataset.keys = "G,N,D,V,A,R";
    var r = E.isNew ? null : D.role(E.id);
    var acts = "";
    // 02 · R7.13: «Duplicar» y «Borrar», en «Otras cosas» del rol (el «…», Alt + .); a la vista, solo «Guardar rol»
    if (!E.isNew) acts += '<button hidden data-dots-item data-act="duplicate">Duplicar</button>';
    if (!E.isNew && E.id !== "superadmin" && E.id !== "admin") acts += '<button hidden data-dots-item data-act="delete">Borrar</button>';
    acts += '<button class="btn btn-primary" data-act="save" data-key="G"><i class="icon-s" data-icon="check"></i>' + (E.isNew ? "Crear el rol" : "Guardar rol") + "</button>";
    setHeader(acts, true, E.isNew ? (E.name ? E.name : "Rol nuevo") : r.name);
    var sec = $(".screen");
    var lock = readOnly();
    sec.innerHTML = '<div class="role-edit fade-in"><div class="re-main">' +
      '<div class="notice error save-errors" hidden></div>' +
      (lock ? '<div class="notice info">' + FB.icon("lock", "icon") + '<span class="grow">Solo lectura: da permisos que vos no tenés</span><button class="help-q" data-help="Este rol da «Cambiar la clave de la IA» y «Cargar el certificado de ARCA». Lo arma y lo da quien los tiene." data-help-title="Solo lectura" aria-label="Por qué">?</button></div>' : "") +
      '<section class="card step"><div class="step-head"><span class="num">1</span><h2 class="t-section" style="margin:0">Información del rol</h2></div><div class="step-body">' +
      '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:16px;align-items:start">' +
      '<div class="field"><label for="re-name">Nombre</label><input id="re-name" class="input" data-key="N" maxlength="40" value="' + FB.esc(E.name) + '" placeholder="Por ejemplo: Encargado"' + (lock ? " readonly" : "") + '><div class="error-text" data-err="name" hidden></div></div>' +
      '<div class="field"><label for="re-desc">Descripción <button class="help-q" data-help="Para quién es. Se ve en la lista de roles y al elegir los roles de una persona." data-help-title="Descripción" aria-label="Qué es">?</button><span class="counter" data-counter></span></label><textarea id="re-desc" class="textarea" data-key="D" maxlength="200" style="min-height:72px" placeholder="Por ejemplo: Atiende el mostrador y cobra; no ve costos"' + (lock ? " readonly" : "") + ">" + FB.esc(E.desc) + '</textarea></div>' +
      // 02 · R7.3: la versión corta, obligatoria y de hasta 40 letras, es la que se ve en el celular
      '<div></div><div class="field"><label for="re-short">Versión corta <button class="help-q" data-help="Hasta 40 letras. Es la que se ve en el celular." data-help-title="Versión corta" aria-label="Qué es">?</button><span class="counter" data-short-counter></span></label><input id="re-short" class="input" data-key="V" maxlength="40" value="' + FB.esc(E.short || "") + '" placeholder="Por ejemplo: Mostrador y cobro"' + (lock ? " readonly" : "") + '></div>' +
      "</div></div></section>" +
      '<section class="card step"><div class="step-head"><span class="num">2</span><h2 class="t-section" style="margin:0">Asignar permisos</h2><span class="t-detail" data-perm-count></span></div><div class="step-body" style="gap:0"><div class="groups"></div></div></section>' +
      '<section class="card step"><div class="step-head"><span class="num">3</span><h2 class="t-section" style="margin:0">Quiénes lo tienen</h2><span class="t-detail" data-holder-count></span></div><div class="step-body"><div class="holders" style="display:grid;gap:2px"></div><div class="add-holder"></div><div class="off-holders"></div></div></section>' +
      '</div><aside class="card raised re-aside"></aside></div>';
    FB.decorate(sec);
    paintGroups(); paintHolders(); paintAside(); paintCounter();
    editList = FB.list($(".groups"), { rows: ".group-head, .group.is-open .perm-row", onEnter: function (el) {
      if (el.classList.contains("group-head")) { toggleGroup(el.closest(".group").dataset.g, true); return; }
      var i = FB.$("input", el); if (!i.disabled) { i.checked = !i.checked; i.dispatchEvent(new Event("change", { bubbles: true })); }
    } });
    holdersList = FB.list($(".holders"), { rows: ".holder", when: function () { return false; }, onEnter: function (el) { var b = FB.$("button", el); if (b) b.click(); } });
    var name = $("#re-name");
    name.addEventListener("input", function () { E.name = name.value; $(".header h1").textContent = E.name || (E.isNew ? "Rol nuevo" : D.role(E.id).name); clearErr(); paintAside(); });
    $("#re-desc").addEventListener("input", function () { E.desc = this.value; paintCounter(); paintAside(); });
    $("#re-short").addEventListener("input", function () { E.short = this.value; paintCounter(); paintAside(); });
    if (focusName) { name.focus(); name.select(); } else { var g = $(".group-head"); if (g) FB.mark(g, editList); }
  }
  function paintCounter() { var c = $("[data-counter]"), n = E.desc.length; c.textContent = n + "/200"; c.classList.toggle("near", n > 180); var k = $("[data-short-counter]"); if (k) k.textContent = (E.short || "").length + "/40"; }

  /* Las casillas: lo incluido se tilda solo y no se destilda mientras esté lo que lo incluye (R7.1) */
  function lockOf(pid) {
    var P = D.PERMS[pid], on = E.perms.indexOf(pid) >= 0;
    if (readOnly()) return { locked: true, why: null };
    if (E.id === "superadmin" && P.super) return { locked: true, why: "Siempre lo tiene el Superadministrador" };
    if (P.super && !D.viewerCan(pid)) return { locked: true, why: "Lo da solo quien lo tiene", icon: "lock" };
    var by = on ? D.includedBy(pid, E.perms) : [];
    if (by.length) return { locked: true, why: "Lo incluye " + by.map(function (b) { return "«" + D.PERMS[b].name + "»"; }).join(" y "), icon: "link" };
    return { locked: false };
  }
  function permRow(P) {
    var on = E.perms.indexOf(P.id) >= 0, l = lockOf(P.id);
    var warn = P.id === "aiChat" && on && E.perms.indexOf("loadLists") < 0 ? '<span class="why warn">' + FB.icon("triangle-alert", "icon-s") + "Sin «Cargar listas» no le sirve: tildalo también</span>" : "";
    return '<label class="perm-row' + (on ? " is-on" : " is-off") + (l.locked ? " is-locked" : "") + '" data-row data-perm="' + P.id + '">' +
      '<input type="checkbox" ' + (on ? "checked " : "") + (l.locked ? "disabled " : "") + 'value="' + P.id + '">' +
      '<span class="tile sm' + (on ? "" : " muted") + '">' + FB.icon(P.icon, "icon-s") + "</span>" +
      '<span style="min-width:0"><span class="nm" style="display:block">' + P.name + '</span><span class="ds" style="display:block">' + P.desc + "</span>" +
      (l.why ? '<span class="why">' + FB.icon(l.icon || "lock", "icon-s") + l.why + "</span>" : "") + warn + "</span></label>";
  }
  function groupCount(g) { return g.perms.filter(function (p) { return E.perms.indexOf(p.id) >= 0; }).length; }
  function paintGroups() {
    var marked = FB.marked(), markedKey = marked ? (marked.dataset.perm || (marked.classList.contains("group-head") ? "g:" + marked.closest(".group").dataset.g : "")) : "";
    $(".groups").innerHTML = D.GROUPS.map(function (g) {
      var n = groupCount(g);
      return '<div class="group' + (E.openGroups[g.id] ? " is-open" : "") + '" data-g="' + g.id + '">' +
        '<button class="group-head" data-row aria-expanded="' + !!E.openGroups[g.id] + '"><span class="tile">' + FB.icon(g.icon, "icon") + '</span><span style="min-width:0"><span class="nm" style="display:block">' + g.name + '</span><span class="ds" style="display:block">' + g.detail + "</span></span>" +
        '<span class="pill ' + (n === g.perms.length ? "pine" : n ? "outline" : "") + '">' + n + " de " + g.perms.length + '</span><span class="chev">' + FB.icon("chevron-down", "icon-s") + "</span></button>" +
        '<div class="group-body">' + g.perms.map(permRow).join("") + "</div></div>";
    }).join("");
    $("[data-perm-count]").textContent = "Da " + E.perms.length + " de " + D.ALL.length;
    // Con el teclado, la marca vuelve a donde estaba; con el mouse, la pantalla no salta
    if (markedKey && !document.body.classList.contains("mouse-mode")) { var back = markedKey.indexOf("g:") === 0 ? $('.group[data-g="' + markedKey.slice(2) + '"] .group-head') : $('.perm-row[data-perm="' + markedKey + '"]'); if (back) FB.mark(back, editList); }
    else if (markedKey) FB.clearMark();
  }
  function toggleGroup(gid, keepMark) {
    E.openGroups[gid] = !E.openGroups[gid];
    paintGroups();
    if (keepMark) FB.mark($('.group[data-g="' + gid + '"] .group-head'), editList);
  }
  function setPerm(pid, on) {
    if (on) D.closure([pid]).forEach(function (x) { if (E.perms.indexOf(x) < 0) E.perms.push(x); });
    else E.perms = E.perms.filter(function (x) { return x !== pid; });
    paintGroups(); paintAside(); clearErr();
    var row = $('.perm-row[data-perm="' + pid + '"]'); if (row && on) row.classList.add("just-on");
    // lo que se tildó solo, en otro grupo, se despliega para que se vea
    if (on) D.closure([pid]).forEach(function (x) { var g = D.PERMS[x].group; if (!E.openGroups[g] && x !== pid) { E.openGroups[g] = true; paintGroups(); } });
  }

  /* Quiénes lo tienen: personas activas; las dadas de baja lo conservan sin contar (R4.3) */
  function paintHolders() {
    var r = E.isNew ? null : D.role(E.id), had = r ? activeHolders(r).map(function (p) { return p.id; }) : [];
    var lockAssign = readOnly() || (E.perms.some(function (x) { return D.SUPER_PERMS.indexOf(x) >= 0 && !D.viewerCan(x); }));
    var rows = had.concat(E.holders.filter(function (id) { return had.indexOf(id) < 0; }));
    $(".holders").innerHTML = rows.length ? rows.map(function (id) {
      var p = D.person(id), removed = E.holders.indexOf(id) < 0, added = had.indexOf(id) < 0;
      var isMeSuper = E.id === "superadmin" && id === D.viewer.id;
      var btn = lockAssign || isMeSuper ? (isMeSuper ? '<span class="t-detail">' + FB.icon("lock", "icon-s") + " Te lo saca otra persona que lo tenga</span>" : "") :
        removed ? '<button class="btn sm btn-soft" data-act="regive" tabindex="-1">Volver a dárselo</button>' : '<button class="btn sm btn-soft" data-act="take" tabindex="-1">Sacárselo</button>';
      return '<div class="holder' + (removed ? " is-removed" : "") + '" data-row data-pid="' + id + '"><span class="avatar pine">' + D.initials(p) + '</span><div style="min-width:0"><div class="nm">' + FB.esc(D.displayName(p)) + (p.id === D.viewer.id ? '<span class="pill outline sm">Vos</span>' : "") +
        (added ? '<span class="pill success sm">Se lo das al guardar</span>' : removed ? '<span class="pill error sm">Se lo sacás al guardar</span>' : "") + '</div><div class="dt">' + FB.esc(p.email) + " · " + p.roles.map(function (x) { return D.role(x).name; }).join(", ") + "</div></div>" + btn + "</div>";
    }).join("") : '<div class="t-detail" style="padding:4px 2px">Nadie lo tiene todavía.</div>';
    var others = D.PEOPLE.filter(function (p) { return p.status === "active" && rows.indexOf(p.id) < 0; });
    $(".add-holder").innerHTML = lockAssign ? (readOnly() ? "" : '<div class="t-detail">' + FB.icon("lock", "icon-s") + " Da permisos que vos no tenés: no lo podés dar.</div>") :
      '<select class="select" id="re-add" data-key="A" aria-label="Dar el rol a"><option value="">Dárselo a…</option>' + others.map(function (p) { return '<option value="' + p.id + '">' + FB.esc(D.displayName(p)) + "</option>"; }).join("") + "</select>" +
      '<button class="help-q" data-help="Solo personas activas. Una persona puede tener varios roles." data-help-title="Dar el rol" aria-label="Quiénes">?</button>';
    var off = r ? offHolders(r) : [];
    $(".off-holders").innerHTML = off.length ? '<div class="notice">' + FB.icon("user-x", "icon") + '<span class="grow">Dadas de baja que lo conservan, sin contar: <b>' + off.map(function (p) { return FB.esc(D.displayName(p)); }).join(", ") + "</b>. Si vuelven, vuelven con él.</span></div>" : "";
    $("[data-holder-count]").textContent = plural(E.holders.length, "persona", "personas");
    var add = $("#re-add");
    if (add) add.addEventListener("change", function () { if (!add.value) return; E.holders.push(add.value); paintHolders(); paintAside(); clearErr(); var n = $('.holder[data-pid="' + add.value + '"]'); if (n) n.classList.add("enter-row"); });
    FB.decorate($(".add-holder"));
  }

  /* La vista previa: cómo se ve al elegirlo, qué da de cada grupo, quiénes y lo que falta guardar */
  function changes() {
    var out = [], r = E.isNew ? null : D.role(E.id);
    if (!r) { if (E.name) out.push(["chg", "pencil", "Rol nuevo: «" + FB.esc(E.name) + "»"]); }
    else {
      if (E.name !== r.name) out.push(["chg", "pencil", "Nombre: «" + FB.esc(E.name) + "»"]);
      if (E.desc !== r.desc) out.push(["chg", "pencil", "Descripción"]);
      if ((E.short || "") !== (r.short || "")) out.push(["chg", "pencil", "Versión corta"]);
    }
    var before = r ? r.perms : [], had = r ? activeHolders(r).map(function (p) { return p.id; }) : [];
    E.perms.filter(function (x) { return before.indexOf(x) < 0; }).forEach(function (x) { out.push(["add", "plus", D.PERMS[x].name]); });
    before.filter(function (x) { return E.perms.indexOf(x) < 0; }).forEach(function (x) { out.push(["rem", "minus", D.PERMS[x].name]); });
    E.holders.filter(function (x) { return had.indexOf(x) < 0; }).forEach(function (x) { out.push(["add", "user-plus", "Se lo das a " + FB.esc(D.displayName(D.person(x)))]); });
    had.filter(function (x) { return E.holders.indexOf(x) < 0; }).forEach(function (x) { out.push(["rem", "user-x", "Se lo sacás a " + FB.esc(D.displayName(D.person(x)))]); });
    return out;
  }
  function paintAside() {
    var ch = changes();
    $(".re-aside").innerHTML =
      '<div class="t-label">Así se ve al elegir los roles de alguien</div>' +
      '<div class="role-opt is-on preview-opt" style="grid-template-columns:36px minmax(0,1fr);align-items:start"><span class="tile">' + FB.icon(E.icon, "icon") + '</span><span style="min-width:0"><span class="nm" style="display:block">' + (FB.esc(E.name) || '<span class="t-muted">Sin nombre</span>') + "</span>" + (E.desc ? '<span class="ds" style="display:block">' + FB.esc(E.desc) + "</span>" : "") + '<span class="ct" style="display:block;text-align:left;margin-top:4px">' + plural(E.perms.length, "permiso", "permisos") + " · " + plural(E.holders.length, "persona", "personas") + "</span></span></div>" +
      '<div class="t-label" style="margin-top:4px">Qué da de cada parte</div><div class="mini">' + D.GROUPS.map(function (g) {
        var n = groupCount(g);
        return '<div class="mini-row' + (n ? "" : " zero") + '">' + FB.icon(g.icon, "icon-s") + "<span>" + g.name + '</span><span class="v">' + n + " de " + g.perms.length + '</span><span class="bar"><b style="transform:scaleX(' + (n / g.perms.length) + ')"></b></span></div>';
      }).join("") + "</div>" +
      '<div class="divider"></div>' +
      '<div class="t-label">' + (ch.length ? "Sin guardar · " + ch.length : "Sin cambios") + "</div>" +
      (ch.length ? '<ul class="changes">' + ch.slice(0, 9).map(function (c) { return '<li class="' + c[0] + '">' + FB.icon(c[1], "icon-s") + "<span>" + c[2] + "</span></li>"; }).join("") + (ch.length > 9 ? '<li class="chg"><span>y ' + (ch.length - 9) + " más</span></li>" : "") + "</ul>" +
        '<div class="quieter">Salir sin guardar lo descarta.</div>' : "");
    var save = $('[data-act="save"]'); if (save) save.disabled = readOnly() || (!E.isNew && !dirty()) || (E.isNew && !E.name && !E.perms.length && !E.holders.length && E.snap !== "copy");
  }
  function clearErr() { var b = $(".save-errors"); if (b) b.hidden = true; var e = $('[data-err="name"]'); if (e) { e.hidden = true; $("#re-name").classList.remove("is-invalid"); } }

  /* Guardar todo junto: si algo no se puede, no se guarda nada (R7.13, E65) */
  function save() {
    var errs = [], r = E.isNew ? null : D.role(E.id), name = E.name.trim();
    var nameErr = !name ? "El rol necesita un nombre." : D.ROLES.some(function (x) { return x !== r && D.norm(x.name) === D.norm(name); }) ? "Ya hay un rol que se llama «" + FB.esc(D.ROLES.filter(function (x) { return x !== r && D.norm(x.name) === D.norm(name); })[0].name) + "»: elegí otro nombre." : "";
    if (nameErr) errs.push(nameErr);
    if (!E.desc.trim()) errs.push("Falta la descripción: decí para quién es, así se elige bien al dar el rol.");   // 02 · R7.3
    if (!(E.short || "").trim()) errs.push("Falta la versión corta: es la que se ve en el celular.");   // 02 · R7.3
    if (!E.perms.length) errs.push("Tiene que dar al menos un permiso.");
    var had = r ? activeHolders(r).map(function (p) { return p.id; }) : [];
    had.filter(function (id) { return E.holders.indexOf(id) < 0; }).forEach(function (id) {
      var p = D.person(id); if (p.roles.length === 1) errs.push(FB.esc(D.displayName(p)) + " se quedaría sin ningún rol: cada persona activa tiene al menos uno. Para que no pueda nada, dala de baja.");
    });
    // Quien administra no se saca a sí mismo «Administrar roles» ni «Administrar personas» (R1.3, E56)
    var me = D.person(D.viewer.id);
    ["manageRoles", "managePeople"].forEach(function (k) {
      var keeps = me.roles.some(function (rid) {
        if (r && rid === r.id) return E.holders.indexOf(me.id) >= 0 && E.perms.indexOf(k) >= 0;
        return D.role(rid).perms.indexOf(k) >= 0;
      });
      if (D.viewerCan(k) && !keeps) errs.push("No te podés sacar «" + D.PERMS[k].name + "»: lo tiene que hacer otra persona.");
    });
    if (r && r.id === "superadmin" && !E.holders.some(function (id) { var p = D.person(id); return p.last; })) errs.push("Siempre tiene que quedar alguien activo, que ya entró, con el rol Superadministrador.");
    if (errs.length) {
      var b = $(".save-errors");
      b.innerHTML = FB.icon("circle-alert", "icon") + '<div class="grow"><b>No se guardó nada.</b>' + (errs.length === 1 ? " " + errs[0] : "<ul>" + errs.map(function (e) { return "<li>" + e + "</li>"; }).join("") + "</ul>") + "</div>";
      b.hidden = false; b.classList.remove("fade-in"); void b.offsetWidth; b.classList.add("fade-in");
      $(".re-main").scrollTop = 0;
      if (nameErr) { var ne = $('[data-err="name"]'); ne.innerHTML = FB.icon("circle-alert", "icon-s") + nameErr; ne.hidden = false; $("#re-name").classList.add("is-invalid"); $("#re-name").focus(); }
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
      startEdit(target); history.replaceState({ role: target.id }, "", url(target.id)); renderEdit();
      FB.toast((wasNew ? "Creaste el rol «" : "Guardaste «") + FB.esc(name) + "». Vale desde el próximo pedido de quienes lo tienen", { ok: true });
    };
    if (gives) D.reauth(E.isNew ? "crear el rol" : "guardar el rol", commit); else commit();
  }

  /* Salir con cambios pregunta antes (R7.13, E64) */
  function guard(go) {
    if (!dirty() || view !== "edit") { go(); return; }
    var d = FB.dialog({ size: "", icon: "triangle-alert", tone: "urgent", title: "¿Descartar los cambios del rol?", subtitle: FB.esc(E.name || "Rol nuevo"),
      body: '<p class="t-body" style="margin:0">Tenés ' + plural(changes().length, "cambio", "cambios") + " sin guardar. Si descartás, el rol queda como estaba.</p>",
      foot: '<span class="spacer"></span><button class="btn btn-danger" data-a="discard" data-key="D">Descartar</button><button class="btn btn-primary" data-close data-key="S">Seguir editando</button>' });
    FB.$('[data-a="discard"]', d.el).addEventListener("click", function () { E.snap = snapOf(E); d.close(); go(); });
    setTimeout(function () { FB.$("[data-close].btn-primary", d.el).focus(); }, 40);
  }
  function del() {
    var r = D.role(E.id), who = D.holders(r);
    if (who.length) {
      FB.dialog({ size: "sm", icon: "triangle-alert", tone: "urgent", title: "No se puede borrar «" + FB.esc(r.name) + "»",
        body: '<p class="t-body" style="margin:0">Un rol se borra solo si nadie lo tiene. Primero sacáselo a ' + who.map(function (p) { return "<b>" + FB.esc(D.displayName(p)) + "</b>" + (p.status !== "active" ? " (dada de baja: lo conserva por si vuelve)" : ""); }).join(", ").replace(/, ([^,]*)$/, " y $1") + ".</p>",
        foot: '<span class="spacer"></span><button class="btn btn-primary" data-close data-key="E">Entendido</button>' });
      return;
    }
    var i = D.ROLES.indexOf(r); D.ROLES.splice(i, 1); E = null;
    history.pushState({}, "", url(null)); renderList();
    FB.toast("Borraste el rol «" + FB.esc(r.name) + "»", { ok: true, undo: function () { D.ROLES.splice(i, 0, r); renderList(); } });
  }

  /* =================== Cabecera, dirección y teclado =================== */
  function setHeader(actions, crumb, title) {
    var a = $(".header .actions"); a.innerHTML = actions; FB.decorate(a);
    var t = $(".header .titles");
    t.innerHTML = (crumb ? '<div class="crumb"><a href="#" data-act="back" data-key="R">Roles</a>' + FB.icon("chevron-right", "icon-s") + "</div>" : "") + '<h1 class="t-title" style="margin:0">' + FB.esc(title) + "</h1>";
    FB.decorate(t);
  }
  function url(id) { var u = new URL(location.href); if (id) u.searchParams.set("role", id); else u.searchParams.delete("role"); return u.toString(); }
  function open(id, push) {
    if (id === "new") startEdit(null); else startEdit(D.role(id));
    if (push !== false) history.pushState({ role: id }, "", url(id));
    renderEdit(id === "new");
  }
  function back() { guard(function () { E = null; history.pushState({}, "", url(null)); renderList(); }); }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    D.quietDialogs();
    if (!FB.can("users")) return;
    if (!D.viewerCan("manageRoles")) { FB.noPermission($(".screen"), { screen: "Roles", permission: "Administrar roles", purpose: "abrir la pestaña Roles, armar los roles y darlos o sacarlos" }); $(".header .actions").innerHTML = ""; return; }
    var rid = new URLSearchParams(location.search).get("role");
    if (rid && (rid === "new" || D.role(rid))) open(rid, false); else renderList();

    // Lo que saca de la pantalla pasa primero por la pregunta (menú, pestañas, Más)
    window.addEventListener("click", function (e) {
      if (view !== "edit" || !dirty()) return;
      var t = e.target.closest && e.target.closest("[data-go], .nav-part:not([data-part-id='more'])");
      if (!t || t.closest(".dialog")) return;
      e.preventDefault(); e.stopPropagation();
      guard(function () { if (t.dataset.go) FB.go(t.dataset.go); else t.click(); });
    }, true);
    window.addEventListener("popstate", function () {
      var id = new URLSearchParams(location.search).get("role");
      if (view === "edit" && dirty()) { history.pushState({ role: E.id }, "", url(E.id || "new")); guard(function () { E = null; history.pushState({}, "", url(null)); renderList(); }); return; }
      if (id && (id === "new" || D.role(id))) open(id, false); else { E = null; renderList(); }
    });
    window.addEventListener("beforeunload", function (e) { if (view === "edit" && dirty()) { e.preventDefault(); e.returnValue = ""; } });

    document.addEventListener("change", function (e) {
      var i = e.target; if (!i.closest || !i.closest(".perm-row")) return;
      setPerm(i.value, i.checked);
    });
    document.addEventListener("click", function (e) {
      var gh = e.target.closest(".group-head"); if (gh && !gh.closest(".dialog")) { toggleGroup(gh.closest(".group").dataset.g); return; }
      var row = e.target.closest(".role-row"); if (row) { open(row.dataset.id); return; }
      var b = e.target.closest("[data-act]"); if (!b || b.closest(".dialog,.popover")) return;
      switch (b.dataset.act) {
        case "new": open("new"); break;
        case "new-named": startEdit(null, { name: listQuery.trim() }); history.pushState({ role: "new" }, "", url("new")); renderEdit(); paintAside(); break;
        case "back": e.preventDefault(); back(); break;
        case "save": save(); break;
        case "delete": del(); break;
        case "duplicate": guard(function () { var r = D.role(E.id); startEdit(r, { copy: true }); history.pushState({ role: "new" }, "", url("new")); renderEdit(true); FB.toast("Es una copia de «" + FB.esc(r.name) + "»: cambiale el nombre y lo que haga falta", { icon: "copy" }); }); break;
        case "take": E.holders = E.holders.filter(function (x) { return x !== b.closest(".holder").dataset.pid; }); paintHolders(); paintAside(); break;
        case "regive": E.holders.push(b.closest(".holder").dataset.pid); paintHolders(); paintAside(); break;
      }
    });
    FB.onKey = function (e) {
      if (FB.top() || view !== "edit") return false;
      var m = FB.marked();
      if (e.key === "Escape" && !m && document.activeElement && /re-name|re-desc|re-short/.test(document.activeElement.id)) { document.activeElement.blur(); var g = $(".group-head"); if (g) FB.mark(g, editList); return true; }
      if (m && m.classList.contains("group-head") && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        var gid = m.closest(".group").dataset.g; if ((e.key === "ArrowRight") !== !!E.openGroups[gid]) toggleGroup(gid, true); return true;
      }
      return false;
    };
    FB.addState({ id: "as", label: "Quién arma el rol", value: D.asState === "super" ? "super" : "all", options: [["all", "Lucía · Administrador: sin los dos del Superadministrador"], ["super", "Héctor · Superadministrador: todo"], ["no-roles", "Alguien sin «Administrar roles»"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.set("as", v); location.href = u.toString(); } });
    FB.addState({ id: "fresh", label: "Entró con Google", value: D.fresh ? "yes" : "no", options: [["no", "Hace más de 5 minutos: pide Google"], ["yes", "Hace menos de 5 minutos"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.set("fresh", v); location.href = u.toString(); } });
  });
})();
