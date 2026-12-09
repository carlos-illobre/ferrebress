/* roles · Más → Usuarios → Roles (02 · pantalla 2)
   El tablero de llaveros: cada rol es un llavero colgado de un gancho, con su chapita (el nombre) y sus dos
   números (cuántas llaves y cuántas personas lo tienen). Al abrir uno, se arma sobre la mesa:
   1 · la chapita (nombre, descripción y su versión corta),
   2 · las llaves: una por permiso, en su riel por parte de la aplicación; tocar una llave la cuelga del llavero
       (o la saca). La que otra incluye queda atada con su cadena; la del Superadministrador, con candado.
   3 · quiénes lo tienen: los gafetes que se enganchan al llavero.
   A la derecha (computadora), el llavero armado: cómo queda y cuántas llaves de cada parte.
   «Guardar rol» es la chapa azul, apagada hasta el primer cambio; salir con cambios pregunta antes. */
(function () {
  "use strict";
  var V3 = window.V3, A = window.V3A, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, D = A.D;
  var C = V3.S["case"];
  var main, cur = null, open = {}, q = "";
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  var mine = function () { return A.permsOfRoles(A.BY[A.ME].roles); };
  if (C === "super") A.BY[A.ME].roles = ["super"];

  V3.screen({
    id: "roles", drawer: "users", title: "Roles", perm: "Administrar roles", needsNet: true,
    cases: [["new", "Un rol nuevo"], ["dirty", "Con cambios sin guardar"], ["super", "Entró el Superadministrador"], ["superrole", "El rol Superadministrador abierto"], ["search", "Buscando «costos»"], ["phone-list", "Celular: la lista"]],
    render: function (m) {
      main = m; m.classList.add("a-roles");
      var head = h('<div class="ar-head"></div>'); head.appendChild(A.shelf("users", "roles"));
      head.appendChild(h('<div class="ar-acts"></div>'));
      m.appendChild(head);
      m.appendChild(h('<div class="ar-body"><section class="ar-board"><label class="field">' + icon("search") + '<input placeholder="Buscar rol, permiso o persona" data-q></label><div class="ar-hooks" id="hooks"></div></section>' +
        '<section class="ar-desk" id="desk"></section>' + (D ? '<aside class="ar-preview" id="preview"></aside>' : "") + "</div>"));
      if (!D) { var fl = $(".ar-board > .field", m), row = h('<div class="ar-findrow"></div>'); fl.parentNode.insertBefore(row, fl); row.appendChild(fl); var nb = h('<button class="btn" data-newp>' + icon("plus") + "Nuevo rol</button>"); row.appendChild(nb); nb.onclick = function () { pick(null); }; }
      var inp = $("[data-q]", m); inp.oninput = function () { q = inp.value; drawHooks(); };
      if (C === "search") { inp.value = q = "costos"; }
      var start = C === "superrole" ? A.ROLE.super : C === "new" ? null : A.ROLE.seller;
      if (!D && C !== "new" && C !== "dirty" && C !== "superrole") { drawHooks(); m.classList.add("ph-list"); drawActs(); }
      else { pick(start, true); }
      if (C === "dirty" && cur) { cur.desc = cur.desc + " También cierra la caja."; toggle(cur, "Ver las ventas del día"); drawDesk(); refreshSave(); }
      if (D) V3.markList($("#hooks", m), ".ar-ring", { onEnter: function (el) { el.click(); } });
      var here = $(".a-obj.is-here", m); if (here && !D) here.onclick = function () { if (!m.classList.contains("ph-list")) history.back(); };
      if (!D) window.addEventListener("popstate", function () { if (!m.classList.contains("ph-list")) leave(function () { m.classList.add("ph-list"); drawActs(); drawHooks(); }); });
    }
  });

  /* ---------------- El borrador de un rol (R7.3, R7.12 a R7.15) ---------------- */
  function draft(role) {
    var r = role || { id: null, name: "", desc: "", short: "", perms: [], color: "#8e7c69" };
    var d = { id: r.id, orig: r, name: r.name, desc: r.desc, short: r.short || "", color: r.color, perms: {}, people: {} };
    r.perms.forEach(function (p) { d.perms[p] = true; });
    if (r.id) A.holders(r.id).forEach(function (p) { d.people[p.id] = true; });
    d.start = sig(d); return d;
  }
  function sig(d) { return JSON.stringify([d.name, d.desc, d.short, Object.keys(d.perms).sort(), Object.keys(d.people).sort()]); }
  function dirty(d) { return d && sig(d) !== d.start; }
  function includedBy(d, perm) { var by = null; Object.keys(d.perms).forEach(function (p) { if ((A.INCLUDES[p] || []).indexOf(perm) >= 0) by = by || p; }); return by; }
  function locked(d, perm) {
    if (A.SUPER_ONLY.indexOf(perm) >= 0) {
      if (d.id === "super") return "El Superadministrador conserva siempre sus dos permisos";
      if (!mine()[perm]) return "Lo da solo quien lo tiene";
    }
    var by = includedBy(d, perm); if (by) return "Lo incluye «" + by + "»";
    return null;
  }
  function toggle(d, perm) {
    if (locked(d, perm)) return false;
    if (d.perms[perm]) delete d.perms[perm]; else { d.perms[perm] = true; (A.INCLUDES[perm] || []).forEach(function (x) { d.perms[x] = true; }); }
    return true;
  }
  function personLock(d, p) {
    var hasSuper = A.SUPER_ONLY.some(function (x) { return d.perms[x]; });
    if (hasSuper && !A.SUPER_ONLY.every(function (x) { return mine()[x]; })) return "Este rol lo da solo quien tiene sus dos permisos propios";
    if (d.id === "super" && d.people[p.id] && Object.keys(d.people).length === 1) return "Siempre lo tiene alguien: primero dáselo a otra persona";
    if (p.me && d.people[p.id] && (d.perms["Administrar roles"] || d.perms["Administrar personas"])) return "No te sacás a vos misma un rol que te deja administrar";
    return null;
  }
  function problem(d) {
    if (!d.name.trim()) return ["name", "Ponele un nombre."];
    if (A.ROLES.some(function (r) { return r.id !== d.id && norm(r.name) === norm(d.name.trim()); })) return ["name", "Ya hay un rol que se llama «" + d.name.trim() + "»."];
    if (d.desc.length > 200) return ["desc", "La descripción va hasta 200 letras."];
    if (!Object.keys(d.perms).length) return ["perms", "Colgale al menos una llave."];
    var orphan = A.PEOPLE.filter(function (p) { return !p.inactive && p.roles.length === 1 && p.roles[0] === d.id && !d.people[p.id]; })[0];
    if (orphan) return ["people", orphan.name + " quedaría sin ningún rol: dale otro antes, o dala de baja."];
    return null;
  }
  function givesAccess(d) {
    if (!d.id) return true;
    return Object.keys(d.perms).some(function (p) { return d.orig.perms.indexOf(p) < 0; }) || Object.keys(d.people).some(function (id) { return A.BY[id].roles.indexOf(d.id) < 0; });
  }
  function save(d) {
    var r = d.id ? A.ROLE[d.id] : { id: "r" + Date.now(), color: "#1b8a8a" };
    r.name = d.name.trim(); r.desc = d.desc.trim(); r.short = d.short.trim(); r.perms = A.ALL.filter(function (p) { return d.perms[p]; });
    if (!d.id) { A.ROLES.push(r); A.ROLE[r.id] = r; d.id = r.id; }
    A.PEOPLE.forEach(function (p) { var has = p.roles.indexOf(r.id) >= 0; if (d.people[p.id] && !has) p.roles.push(r.id); if (!d.people[p.id] && has && !p.inactive) p.roles.splice(p.roles.indexOf(r.id), 1); });
    d.orig = r; d.start = sig(d); return r;
  }
  function canDelete(r) { if (r.id === "super" || r.id === "admin") return "El " + r.name + " no se borra"; var n = A.holders(r.id, true).length; return n ? "Lo tienen " + n + (n === 1 ? " persona" : " personas") + ": primero sacáselo" : null; }

  /* ---------------- El tablero de llaveros (la lista, R7.12) ---------------- */
  function why(r) {
    var k = norm(q.trim()); if (!k || norm(r.name + " " + r.desc).indexOf(k) >= 0) return "";
    var p = r.perms.filter(function (x) { return norm(x).indexOf(k) >= 0; })[0]; if (p) return "Da «" + p + "»";
    var hh = A.holders(r.id).filter(function (x) { return norm(x.name + " " + x.email).indexOf(k) >= 0; })[0]; return hh ? "Lo tiene " + hh.name : "";
  }
  function found() {
    var k = norm(q.trim()); if (!k) return A.ROLES.slice();
    return A.ROLES.filter(function (r) {
      return norm(r.name + " " + r.desc).indexOf(k) >= 0 || r.perms.some(function (p) { return norm(p).indexOf(k) >= 0; }) || A.holders(r.id).some(function (p) { return norm(p.name + " " + p.email).indexOf(k) >= 0; });
    });
  }
  function drawHooks() {
    var L = found(), box = $("#hooks", main);
    box.innerHTML = L.map(function (r, i) {
      var hs = A.holders(r.id), w = why(r);
      return '<button class="ar-ring' + (cur && cur.id === r.id ? " is-open" : "") + '" data-role="' + r.id + '" style="--rc:' + r.color + ";--d:" + i * 40 + 'ms"><span class="ar-hook"></span><span class="ar-loop"></span>' +
        '<span class="ar-chapa"><b>' + esc(r.name) + "</b><small>" + esc(D ? r.desc : r.short) + "</small>" + (w ? '<em class="ar-why">' + icon("search") + esc(w) + "</em>" : "") +
        '<span class="ar-nums"><span><b>' + r.perms.length + "</b>llaves</span><span><b>" + hs.length + "</b>" + (hs.length === 1 ? "persona" : "personas") + "</span></span>" +
        '<span class="ar-faces">' + hs.slice(0, 5).map(function (p) { return '<i style="--t:' + A.TONES[p.tone] + '">' + esc(p.initials) + "</i>"; }).join("") + "</span></span></button>";
    }).join("") + (L.length ? "" : '<div class="empty-hint"><span class="hand">Ningún llavero</span><span>Ningún rol tiene «' + esc(q) + '» en el nombre, la descripción, un permiso o una persona.</span></div>') +
      '<button class="ar-ring ar-new" data-new data-key="U"><span class="ar-hook"></span><span class="ar-loop"></span><span class="ar-chapa"><b>' + icon("plus") + 'Nuevo rol</b><small>Un llavero vacío</small></span></button>';
    $$("[data-role]", box).forEach(function (b) { b.onclick = function () { var r = A.ROLE[b.getAttribute("data-role")]; if (cur && cur.id === r.id && !main.classList.contains("ph-list")) return; leave(function () { pick(r); }); }; });
    $("[data-new]", box).onclick = function () { leave(function () { pick(null); }); };
  }
  /* Salir de un rol con cambios pregunta antes (R7.13) */
  function leave(then) {
    if (!dirty(cur)) { then(); return; }
    A.confirm({ title: "¿Descartar los cambios?", text: "Cambiaste «" + esc(cur.name || "el rol nuevo") + "» y no lo guardaste. Si seguís, los cambios se pierden.", ok: "Descartar", no: "Seguir con el rol", danger: true, okIcon: "trash" })
      .then(function (ok) { if (ok) { cur.start = sig(cur); then(); } });
  }
  function pick(r, first) {
    cur = draft(r); open = {};
    A.GROUPS.forEach(function (g, i) { if (g.perms.some(function (p) { return cur.perms[p[0]]; })) open[g.id] = true; });
    if (!r) open[A.GROUPS[0].id] = true;
    if (!D) { main.classList.remove("ph-list"); if (!first) history.pushState({ role: 1 }, ""); }
    drawHooks(); drawActs(); drawDesk();
    if (!r && D) setTimeout(function () { var n = $("[data-f=name]", main); if (n) n.focus(); }, 50);
  }

  /* ---------------- Las acciones: «Guardar rol» y el cajón de abajo ---------------- */
  function drawActs() {
    var box = $(".ar-acts", main); box.innerHTML = "";
    if (!D && main.classList.contains("ph-list")) return;
    if (!cur) return;
    var cj = V3.cajon([{ title: "Este rol", items: [
      { label: "Duplicar", icon: "a-copy", sub: "Otro llavero con las mismas llaves", letter: "D", onClick: duplicate },
      { label: "Borrar", icon: "trash", sub: cur.id ? (canDelete(cur.orig) || "Se borra el llavero") : "Todavía no se guardó", letter: "B", onClick: remove }] }]);
    box.appendChild(cj);
    var sv = h('<button class="btn main lg" data-save data-key="G"' + (dirty(cur) ? "" : " disabled") + ">" + icon("check") + "Guardar rol</button>");
    sv.onclick = doSave; box.appendChild(sv);
  }
  function refreshSave() { var b = $("[data-save]", main); if (b) b.disabled = !dirty(cur); }
  function doSave() {
    var pr = problem(cur);
    if (pr) {
      var f = $('[data-err="' + pr[0] + '"]', main); $$("[data-err]", main).forEach(function (x) { x.hidden = true; });
      if (f) { f.hidden = false; f.innerHTML = icon("warning") + esc(pr[1]); f.scrollIntoView({ block: "nearest" }); } else V3.note(pr[1]);
      return;
    }
    var go = function () { var wasNew = !cur.id; var r = save(cur); drawHooks(); drawActs(); drawDesk(); hang(); V3.done((wasNew ? "Colgaste el llavero «" : "Guardaste «") + esc(r.name) + "».", null); };
    if (givesAccess(cur)) A.reauth(go); else go();
  }
  function hang() { var rr = $('.ar-ring[data-role="' + cur.id + '"]', main); if (rr) { rr.classList.remove("anim-pop"); void rr.offsetWidth; rr.classList.add("anim-pop"); } }
  function duplicate() {
    var src = cur; leave(function () {
      var d = draft(src.id ? A.ROLE[src.id] : null); if (!src.id) { d.perms = JSON.parse(JSON.stringify(src.perms)); }
      d.id = null; d.orig = { perms: [] }; d.name = (src.name || "Rol") + " (copia)"; d.people = {}; d.start = ""; cur = d;
      if (!D) { main.classList.remove("ph-list"); }
      drawHooks(); drawActs(); drawDesk(); V3.note("Una copia con las mismas llaves, sin personas. Cambiale el nombre y guardala.");
    });
  }
  function remove() {
    if (!cur.id) { cur.start = sig(cur); pick(A.ROLES[2]); return; }
    var why = canDelete(cur.orig); if (why) { V3.note(why + "."); return; }
    var r = cur.orig;
    A.confirm({ title: "¿Borrar «" + esc(r.name) + "»?", text: "Nadie lo tiene. El llavero se descuelga y no se puede volver a dar.", ok: "Borrar", danger: true, okIcon: "trash" }).then(function (ok) {
      if (!ok) return; var i = A.ROLES.indexOf(r);
      var el = $('.ar-ring[data-role="' + r.id + '"]', main); if (el) el.classList.add("anim-crumple");
      setTimeout(function () { A.ROLES.splice(i, 1); delete A.ROLE[r.id]; pick(A.ROLES[0]); V3.done("Borraste el rol «" + esc(r.name) + "».", function () { A.ROLES.splice(i, 0, r); A.ROLE[r.id] = r; pick(r); }); }, 450);
    });
  }

  /* ---------------- La mesa: 1 la chapita, 2 las llaves, 3 quiénes lo tienen ---------------- */
  function drawDesk() {
    var d = cur, desk = $("#desk", main);
    var isSuper = d.id === "super";
    var html = '<div class="ar-step"><div class="ar-step-h"><span class="ar-n">1</span>Información del rol' + (!D ? '<span class="ar-sum">' + Object.keys(d.perms).length + " llaves · " + Object.keys(d.people).length + " personas</span>" : "") + "</div>" +
      '<div class="ar-chapa-edit" style="--rc:' + d.color + '"><span class="ar-hole"></span>' +
      '<label class="ar-lbl">Nombre<input class="ar-in hand" data-f="name" maxlength="40" value="' + esc(d.name) + '" placeholder="Por ejemplo: Cajero"' + (isSuper ? " readonly" : "") + "></label>" +
      '<p class="err-note" data-err="name" hidden></p>' +
      '<label class="ar-lbl">Descripción <span class="ar-count" data-count>' + d.desc.length + "/200</span><textarea class=\"ar-in\" data-f=\"desc\" rows=\"2\" placeholder=\"Qué hace quien tiene este rol\">" + esc(d.desc) + "</textarea></label>" +
      '<p class="err-note" data-err="desc" hidden></p>' +
      '<label class="ar-lbl">La corta, la que se ve en el celular<input class="ar-in" data-f="short" maxlength="40" value="' + esc(d.short) + '" placeholder="Por ejemplo: Caja"></label></div></div>' +
      '<div class="ar-step"><div class="ar-step-h"><span class="ar-n">2</span>Las llaves (permisos)<span class="ar-sum">' + Object.keys(d.perms).length + " de " + A.ALL.length + '</span></div><p class="err-note" data-err="perms" hidden></p>' +
      A.GROUPS.map(function (g) {
        var n = g.perms.filter(function (p) { return d.perms[p[0]]; }).length;
        return '<div class="ar-rail' + (open[g.id] ? " open" : "") + '" data-g="' + g.id + '"><button class="ar-rail-h" data-tg="' + g.id + '" aria-expanded="' + !!open[g.id] + '"><span class="ar-rail-ico">' + icon(g.icon) + "</span><span><b>" + g.name + "</b><small>" + g.desc + '</small></span><span class="ar-of' + (n ? " some" : "") + '">' + n + " de " + g.perms.length + "</span>" + icon("chevD", "ar-chev") + "</button>" +
          '<div class="ar-keys">' + g.perms.map(function (p) {
            var on = !!d.perms[p[0]], lk = locked(d, p[0]);
            return '<button class="ar-key' + (on ? " on" : "") + (lk ? " lk" : "") + '" data-perm="' + esc(p[0]) + '" role="checkbox" aria-checked="' + on + '"' + (lk ? ' title="' + esc(lk) + '"' : "") + ">" +
              '<span class="ar-bow">' + icon(p[2]) + '</span><span class="ar-blade"></span><span class="ar-kt"><b>' + esc(p[0]) + "</b><small>" + esc(lk || p[1]) + "</small></span>" +
              (lk ? '<span class="ar-lock">' + icon(lk.indexOf("incluye") >= 0 ? "link" : "lock") + "</span>" : "") + "</button>";
          }).join("") + "</div></div>";
      }).join("") + "</div>" +
      '<div class="ar-step"><div class="ar-step-h"><span class="ar-n">3</span>Quiénes lo tienen<span class="ar-sum">' + Object.keys(d.people).length + '</span></div><p class="err-note" data-err="people" hidden></p><div class="ar-people">' +
      A.PEOPLE.filter(function (p) { return !p.inactive; }).map(function (p) {
        var on = !!d.people[p.id], lk = personLock(d, p) && on ? personLock(d, p) : (personLock(d, p) && !on && A.SUPER_ONLY.some(function (x) { return d.perms[x]; }) ? personLock(d, p) : null);
        return '<button class="ar-pp' + (on ? " on" : "") + (lk ? " lk" : "") + '" data-pp="' + p.id + '" role="checkbox" aria-checked="' + on + '"' + (lk ? ' title="' + esc(lk) + '"' : "") + ">" + '<span class="ar-clip"></span>' + A.gafete(p, "") + "<b>" + esc(p.name.split(" ")[0]) + (p.me ? " (vos)" : "") + "</b>" + (lk ? "<small>" + icon("lock") + esc(lk) + "</small>" : "") + "</button>";
      }).join("") + "</div></div>";
    desk.innerHTML = html;
    $$("[data-f]", desk).forEach(function (inp) { inp.oninput = function () { d[inp.getAttribute("data-f")] = inp.value; if (inp.getAttribute("data-f") === "desc") { var c = $("[data-count]", desk); c.textContent = inp.value.length + "/200"; c.classList.toggle("over", inp.value.length > 200); } refreshSave(); drawPreview(); }; });
    $$("[data-tg]", desk).forEach(function (bt) { bt.onclick = function () { var g = bt.getAttribute("data-tg"); open[g] = !open[g]; bt.parentNode.classList.toggle("open", !!open[g]); bt.setAttribute("aria-expanded", !!open[g]); }; });
    $$("[data-perm]", desk).forEach(function (k) { k.onclick = function () {
      var p = k.getAttribute("data-perm"), lk = locked(d, p);
      if (lk) { k.classList.remove("anim-shake"); void k.offsetWidth; k.classList.add("anim-shake"); V3.note(lk + "."); return; }
      toggle(d, p); var y = desk.scrollTop; drawDesk(); $("#desk", main).scrollTop = y; refreshSave();
      var nk = $('[data-perm="' + p.replace(/"/g, '\\"') + '"]', main); if (nk) nk.classList.add(d.perms[p] ? "anim-hang" : "anim-drop-off");
    }; });
    $$("[data-pp]", desk).forEach(function (pb) { pb.onclick = function () {
      var p = A.BY[pb.getAttribute("data-pp")], lk = personLock(d, p);
      if (lk && (d.people[p.id] || A.SUPER_ONLY.some(function (x) { return d.perms[x]; }))) { V3.note(lk + "."); return; }
      if (d.people[p.id]) delete d.people[p.id]; else d.people[p.id] = true; var y = desk.scrollTop; drawDesk(); $("#desk", main).scrollTop = y; refreshSave();
    }; });
    drawPreview();
  }

  /* ---------------- El llavero armado (la vista previa, en la computadora) ---------------- */
  function drawPreview() {
    var pv = $("#preview", main); if (!pv) return; var d = cur;
    var n = Object.keys(d.perms).length;
    pv.innerHTML = '<div class="ar-pv-title">Así queda</div><div class="ar-pv-ring" style="--rc:' + d.color + '"><span class="ar-pv-loop"></span>' +
      '<span class="ar-pv-tag"><b>' + esc(d.name || "Sin nombre") + "</b><small>" + esc(d.short || d.desc || "Sin descripción") + "</small></span>" +
      '<span class="ar-pv-keys">' + Array.apply(null, Array(Math.min(n, 14))).map(function (_, i) { return '<i style="--k:' + (i - Math.min(n, 14) / 2) * 7 + 'deg"></i>'; }).join("") + "</span></div>" +
      '<div class="ar-pv-n"><b>' + n + "</b> llaves · <b>" + Object.keys(d.people).length + "</b> personas</div>" +
      '<div class="ar-pv-list">' + A.GROUPS.map(function (g) { var c = g.perms.filter(function (p) { return d.perms[p[0]]; }).length; return c ? '<div>' + icon(g.icon) + "<span>" + g.name + "</span><b>" + c + "/" + g.perms.length + "</b></div>" : ""; }).join("") + "</div>";
  }
})();
