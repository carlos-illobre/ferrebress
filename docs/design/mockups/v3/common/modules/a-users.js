/* users · Más → Usuarios → Usuarios (02 · pantallas 1 y 3)
   El tarjetero del reloj de fichar: cada persona tiene su tarjeta en una ranura del tarjetero de metal, con la
   cinta de su gafete, sus llaveros (los roles) y el sello de la última vez que fichó (entró). Las dadas de baja
   están en la caja de cartón de abajo. Tocar una tarjeta la saca del tarjetero: se ve grande al lado (en el
   celular, a pantalla completa), con dónde está adentro (sus sesiones y sus celulares con huella). Lo que se usa
   poco (dar de baja, borrar, cambiar el correo) está del otro lado de la tarjeta.
   «Autorizar a alguien» es la chapa azul; «Se perdió un celular», la caja roja de emergencia («Romper el vidrio»).
   Los roles de una persona (pantalla 3) se eligen colgando sus llaveros: se ve qué llaves suma y cuáles pierde. */
(function () {
  "use strict";
  var V3 = window.V3, A = window.V3A, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, D = A.D;
  var C = V3.S["case"];
  var CAN_ADMIN = V3.can("Administrar personas"), CAN_ROLES = V3.can("Administrar roles"), CAN_CUT = V3.can("Cortar sesiones y huellas");
  var st = { sel: null, q: "", role: null };
  var main;

  V3.screen({
    id: "users", drawer: "users", title: "Usuarios", perm: ["Ver las personas", "Administrar roles", "Ver quién hizo qué"], needsNet: true,
    cases: [["authorize", "Autorizando a alguien"], ["roles", "Cambiando los roles de Carla"], ["lost", "«Se perdió un celular»"], ["more", "Una persona con más permisos"], ["reauth", "Pide «Confirmá que sos vos»"], ["back", "La tarjeta dada vuelta"]],
    render: function (m) {
      main = m; m.classList.add("a-users");
      if (!V3.can("Ver las personas")) { V3.go(V3.can("Administrar roles") ? "roles" : "audit-log"); return; }
      st.sel = D ? (C === "more" ? "hb" : C === "roles" ? "cs" : A.PEOPLE[0].id) : null;
      var head = h('<div class="au-head"></div>');
      head.appendChild(A.shelf("users", "users"));
      head.appendChild(h('<div class="au-acts">' +
        (CAN_CUT ? '<button class="au-alarm" data-lost data-key="P" title="Se perdió un celular"><span class="glass"></span><span class="au-alarm-ico">' + icon("a-phonex") + "</span><span><b>Se perdió un celular</b>" + (D ? "<small>Corta sus sesiones y su huella de un toque</small>" : "") + "</span></button>" : "") +
        (CAN_ADMIN && CAN_ROLES && D ? '<button class="btn main lg" data-auth data-key="A">' + icon("a-useradd") + "Autorizar a alguien</button>" : "") + "</div>"));
      m.appendChild(head);
      var body = h('<div class="au-body"><section class="au-rack-col"><div class="au-find">' +
        (D ? '<label class="field">' + icon("search") + '<input placeholder="Buscar por nombre o correo" data-q></label>' : '<button class="btn" data-findp>' + icon("search") + "Buscar usuario</button>") +
        '<div class="au-rolefilter">' + A.ROLES.map(function (r) { return '<button class="au-rf" data-rf="' + r.id + '" aria-pressed="false">' + A.roleTag(r.id) + "</button>"; }).join("") + "</div></div>" +
        '<div class="au-rack" id="rack"></div><div class="au-archive" id="archive"></div></section>' + (D ? '<section class="au-card-col" id="cardcol"></section>' : "") + "</div>");
      m.appendChild(body);
      if (!D) {
        var rf = $(".au-rolefilter", body); rf.parentNode.removeChild(rf);
        if (CAN_ADMIN && CAN_ROLES) m.appendChild(h('<div class="au-phfoot"><button class="btn main lg" data-auth>' + icon("a-useradd") + "Autorizar a alguien</button></div>"));
      }
      var q = $("[data-q]", m); if (q) q.oninput = function () { st.q = q.value; drawRack(); };
      $$("[data-rf]", m).forEach(function (b) { b.onclick = function () { st.role = st.role === b.getAttribute("data-rf") ? null : b.getAttribute("data-rf"); $$("[data-rf]", m).forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-rf") === st.role); }); drawRack(); }; });
      $$("[data-auth]", m).forEach(function (b) { b.onclick = function () { authorize(); }; });
      var lb = $("[data-lost]", m); if (lb) lb.onclick = lost;
      var fp = $("[data-findp]", m); if (fp) fp.onclick = findPhone;
      drawRack(); drawCard();
      if (D) V3.markList($("#rack", m), ".au-tc", { onMark: function (el) { st.sel = el.getAttribute("data-p"); drawCard(); markSel(); }, onEnter: function () { var c = $("#cardcol [data-roles]"); if (c) c.click(); } });
      if (C === "authorize") setTimeout(authorize, 300);
      if (C === "roles") setTimeout(function () { personRoles(A.BY.cs); }, 300);
      if (C === "lost") setTimeout(lost, 300);
      if (C === "back") setTimeout(function () { var f = $(".au-bigcard"); if (f) f.classList.add("is-flipped"); }, 400);
      if (!D && C === "more") setTimeout(function () { openPhoneCard(A.BY.hb); }, 300);
    }
  });

  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function visible() {
    return A.PEOPLE.filter(function (p) {
      if (st.role && p.roles.indexOf(st.role) < 0) return false;
      if (st.q && norm(p.name + " " + p.email).indexOf(norm(st.q)) < 0) return false;
      return true;
    });
  }
  function counts(p) {
    var s = (A.SESSIONS[p.id] || []).length, f = (A.PHONES[p.id] || []).length, out = [];
    if (s) out.push(s + (s === 1 ? " sesión" : " sesiones")); if (f) out.push(f + (f === 1 ? " huella" : " huellas"));
    return out.join(" · ");
  }
  function punched(p) {
    if (!p.last) return '<span class="au-punch never">NUNCA ENTRÓ</span>';
    return '<span class="au-punch">ENTRÓ ' + esc(A.tx(p.last).toUpperCase()) + "</span>";
  }
  function tcard(p, i) {
    return '<button class="au-tc' + (p.inactive ? " off" : "") + (p.id === st.sel ? " is-out" : "") + '" data-p="' + p.id + '" style="--tone:' + A.TONES[p.tone] + ";--d:" + (i * 40) + 'ms">' +
      '<span class="au-tc-band"></span>' + A.gafete(p, "sm") + '<span class="au-tc-who"><b>' + esc(p.name) + (p.me ? ' <span class="au-vos">Vos</span>' : "") + "</b><small>" + esc(p.email) + "</small></span>" +
      '<span class="au-tc-roles">' + p.roles.map(function (r) { return A.roleTag(r, p.inactive); }).join("") + "</span>" +
      '<span class="au-tc-right">' + punched(p) + (counts(p) && !p.inactive ? "<small>" + counts(p) + "</small>" : "") + "</span></button>";
  }
  function drawRack() {
    var L = visible(), act = L.filter(function (p) { return !p.inactive; }), off = L.filter(function (p) { return p.inactive; });
    var rack = $("#rack", main), arc = $("#archive", main);
    rack.innerHTML = act.length ? act.map(tcard).join("") : '<div class="empty-hint"><span class="hand">Nadie con eso</span><span>Probá con otro nombre o sacá el filtro del llavero.</span></div>';
    arc.innerHTML = off.length ? '<div class="au-box-lbl hand">Dadas de baja</div>' + off.map(tcard).join("") : "";
    $$(".au-tc", main).forEach(function (b) {
      b.onclick = function () { var p = A.BY[b.getAttribute("data-p")]; if (D) { st.sel = p.id; drawCard(); markSel(); } else openPhoneCard(p); };
    });
  }
  function markSel() { $$(".au-tc", main).forEach(function (b) { b.classList.toggle("is-out", b.getAttribute("data-p") === st.sel); }); }

  /* ---------------- La tarjeta grande (la de fichar) ---------------- */
  function limits(p) {
    if (A.onlySuper(p)) return "Es el único que puede cargar la clave de la IA y el certificado de ARCA: primero se le da el rol a otra persona.";
    if (!p.me && A.hasMore(p)) return p.name.split(" ")[0] + " tiene permisos que vos no tenés: no le podés cambiar el nombre, el correo, la baja ni cortarle sesiones.";
    return "";
  }
  function cardHTML(p) {
    var lim = limits(p), first = p.name.split(" ")[0];
    var where = "";
    if (p.me) where = '<div class="au-mine">' + icon("gear") + '<span>Tus sesiones y tus celulares se manejan en <b>Configuración</b>.</span><button class="btn sm" data-go="device-settings">' + icon("next") + "Ir a Configuración</button></div>";
    else if (!p.inactive) {
      var ss = A.SESSIONS[p.id] || [], ff = A.PHONES[p.id] || [];
      where = '<div class="au-where"><div class="au-sec">Dónde está adentro' + (ss.length > 1 && CAN_CUT && !lim ? '<button class="btn sm ghost" data-closeall data-needs-net>' + icon("a-signout") + "Cerrar todas</button>" : "") + "</div>" +
        (ss.length || ff.length ? ss.map(function (s, i) {
          return '<div class="a-line au-sess"><span class="a-dev-ico">' + icon(s.kind === "phone" ? "phone" : "computer") + '</span><span class="grow"><b>' + esc(s.device) + "</b><small>Entró " + esc(A.how(s.how)) + ", " + esc(A.lc(s.since)) + " · último uso " + esc(A.lc(s.used)) + (s.via ? " · con el código de " + esc(s.via) : "") + "</small></span>" +
            (CAN_CUT && !lim ? '<button class="btn sm" data-close="' + i + '">' + icon("a-signout") + "Cerrar</button>" : "") + "</div>";
        }).join("") + ff.map(function (f, i) {
          return '<div class="a-line au-sess"><span class="a-dev-ico finger">' + icon("a-finger") + '</span><span class="grow"><b>' + esc(f.device) + "</b><small>Huella vinculada el " + esc(f.linked) + " · último uso " + esc(A.lc(f.used)) + "</small></span>" +
            (CAN_CUT && !lim ? '<button class="btn sm" data-unf="' + i + '">' + icon("a-eraser") + "Quitar</button>" : "") + "</div>";
        }).join("") : '<p class="muted small">No tiene ninguna sesión abierta ni celulares con huella.</p>') + "</div>";
    }
    var front = '<div class="au-big">' +
      '<div class="au-big-top"><span class="au-hang">' + A.gafete(p, "xl") + '</span><div class="au-id"><h2 class="hand">' + esc(p.name) + (p.me ? ' <span class="au-vos">Vos</span>' : "") + "</h2>" +
      '<div class="au-mail">' + icon("mail") + esc(p.email) + "</div>" + punched(p) + (p.inactive ? '<span class="a-seal" style="--sc:#8f2615">Dada de baja</span>' : "") + "</div>" +
      (CAN_ADMIN && !lim && !p.inactive ? '<button class="btn sm icon round au-ren" data-rename title="Cambiar el nombre" data-key="N">' + icon("a-rename") + "</button>" : "") + "</div>" +
      (lim ? '<div class="au-lim">' + V3.art.padlock() + "<span>" + esc(lim) + "</span></div>" : "") +
      '<div class="au-keys"><div class="au-sec">Sus llaveros (roles)</div><div class="au-keyring"><span class="au-hook"></span>' + p.roles.map(function (r) { return A.roleTag(r, p.inactive); }).join("") + "</div>" +
      (CAN_ROLES && !p.inactive && !(lim && !p.me) ? '<button class="btn sm" data-roles data-key="R">' + icon("key") + "Cambiar sus roles</button>" : "") + "</div>" +
      where +
      (p.inactive && CAN_ADMIN ? '<div class="au-revive"><p>Dada de baja: no puede entrar. Conserva sus roles: si vuelve, entra con los mismos.</p><button class="btn" data-revive data-needs-net>' + icon("a-useradd") + "Dar de alta</button></div>" : "") +
      "</div>";
    return front;
  }
  function backActs(p) {
    var lim = limits(p), acts = [];
    if (!CAN_ADMIN || lim) return acts;
    if (!p.last) acts.push({ label: "Cambiar el correo", icon: "mail", onClick: function () { changeMail(p); } });
    if (!p.last) acts.push({ label: "Borrar", icon: "trash", tone: "red", onClick: function () { removeP(p); } });
    if (!p.inactive && !p.me) acts.push({ label: "Dar de baja", icon: "a-userx", tone: "red", onClick: function () { dropP(p); } });
    return acts;
  }
  function drawCard() {
    if (!D) return;
    var col = $("#cardcol", main), p = A.BY[st.sel]; if (!p) { col.innerHTML = ""; return; }
    col.innerHTML = "";
    var f = V3.flipRow(cardHTML(p), backActs(p), { cls: "au-bigcard anim-pull", backTitle: "Lo que se hace poco con " + p.name.split(" ")[0] });
    col.appendChild(f); wireCard(f, p, drawCard);
  }
  function wireCard(root, p, redraw) {
    var first = p.name.split(" ")[0];
    var r = $("[data-roles]", root); if (r) r.onclick = function () { personRoles(p, redraw); };
    var rn = $("[data-rename]", root); if (rn) rn.onclick = function () { rename(p, redraw); };
    var rv = $("[data-revive]", root); if (rv) rv.onclick = function () { A.reauth(function () { p.inactive = false; drawRack(); redraw(); V3.done("Le diste el alta a " + esc(first) + ". Entra de nuevo con Google; la huella la vuelve a vincular.", function () { p.inactive = true; drawRack(); redraw(); }); }); };
    $$("[data-close]", root).forEach(function (b) { b.onclick = function () {
      var s = A.SESSIONS[p.id][+b.getAttribute("data-close")];
      b.closest(".a-line").classList.add("anim-crumple");
      setTimeout(function () { A.SESSIONS[p.id] = A.SESSIONS[p.id].filter(function (x) { return x !== s; }); drawRack(); markSel(); redraw(); V3.note("Cerraste la sesión de " + esc(s.device) + ". " + (D ? "Ese dispositivo vuelve a la entrada con su próximo pedido." : "")); }, 420);
    }; });
    $$("[data-unf]", root).forEach(function (b) { b.onclick = function () {
      var f = A.PHONES[p.id][+b.getAttribute("data-unf")], cut = A.cutList(p.id, f.device);
      b.closest(".a-line").classList.add("anim-crumple");
      setTimeout(function () { A.doCut(p.id, f.device); drawRack(); markSel(); redraw(); V3.note("Quitaste la huella de " + esc(f.device) + ": " + cut.length + (cut.length === 1 ? " cosa cortada." : " cosas cortadas.")); }, 420);
    }; });
    var ca = $("[data-closeall]", root); if (ca) ca.onclick = function () {
      A.confirm({ title: "¿Cerrar todas sus sesiones?", text: "Se cierran las " + A.SESSIONS[p.id].length + " sesiones de " + esc(first) + ". Es para un celular robado del que no se sabe cuál es la sesión.", ok: "Cerrar todas", danger: true, okIcon: "a-signout" })
        .then(function (ok) { if (!ok) return; A.SESSIONS[p.id] = []; drawRack(); markSel(); redraw(); V3.note("Se cerraron todas las sesiones de " + esc(first) + "."); });
    };
  }

  /* ---------------- En el celular: entrar a la tarjeta ---------------- */
  function openPhoneCard(p) {
    var s = V3.sheet({ title: p.name.split(" ")[0], cls: "au-phcard", foot: false, body: "" });
    function fill() {
      s.body.innerHTML = "";
      var f = V3.flipRow(cardHTML(p), backActs(p), { cls: "au-bigcard", backTitle: "Lo que se hace poco" });
      s.body.appendChild(f); wireCard(f, p, fill);
    }
    fill();
  }
  function findPhone() {
    var s = V3.sheet({ title: "Buscar usuario", foot: '<button class="btn main" data-ok>Ver</button>', body: '<label class="field">' + icon("search") + '<input placeholder="Nombre o correo" value="' + esc(st.q) + '"></label><div class="au-sec">Por llavero</div><div class="au-rolefilter">' +
      A.ROLES.map(function (r) { return '<button class="au-rf" data-rf="' + r.id + '" aria-pressed="' + (st.role === r.id) + '">' + A.roleTag(r.id) + "</button>"; }).join("") + "</div>" });
    $$("[data-rf]", s.el).forEach(function (b) { b.onclick = function () { var v = b.getAttribute("data-rf"); st.role = st.role === v ? null : v; $$("[data-rf]", s.el).forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-rf") === st.role); }); }; });
    $("[data-ok]", s.el).onclick = function () { st.q = $("input", s.el).value; s.close(); drawRack(); var fb = $("[data-findp]", main); fb.innerHTML = icon("search") + (st.q || st.role ? "Buscando: " + esc(st.q || A.ROLE[st.role].name) : "Buscar usuario"); };
  }

  /* ---------------- El nombre, el correo, borrar, la baja (R3.5 a R3.7, R4) ---------------- */
  function rename(p, redraw) {
    var s = V3.sheet({ title: "El nombre", width: 460, body: '<label class="field">' + icon("person") + '<input value="' + esc(p.name) + '" data-autofocus></label><p class="muted small">Vacío, vuelve al de su cuenta de Google.</p>',
      foot: '<button class="btn main" data-ok>' + icon("check") + "Guardar el nombre</button>" });
    $("[data-ok]", s.el).onclick = function () { var v = $("input", s.el).value.trim(), old = p.name; p.name = v || p.email.split("@")[0]; s.close(); drawRack(); markSel(); redraw(); V3.done("Ahora se llama «" + esc(p.name) + "».", function () { p.name = old; drawRack(); markSel(); redraw(); }); };
  }
  function changeMail(p) {
    var s = V3.sheet({ title: "El correo", width: 480, body: '<p class="muted">Se puede cambiar mientras nunca entró. Después, su cuenta de Google queda atada a la persona.</p><label class="field">' + icon("mail") + '<input type="email" value="' + esc(p.email) + '" data-autofocus></label>',
      foot: '<button class="btn main" data-ok>' + icon("check") + "Guardar el correo</button>" });
    $("[data-ok]", s.el).onclick = function () { var inp = $("input", s.el), v = inp.value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { if (!$(".err-note", s.el)) inp.parentNode.insertAdjacentHTML("afterend", '<p class="err-note">' + icon("warning") + "No tiene forma de correo: falta algo como «@ejemplo.com».</p>"); return; }
      A.reauth(function () { p.email = v; s.close(); drawRack(); markSel(); drawCard(); V3.note("Correo cambiado. Avisale por fuera: entra con Google con " + esc(v) + "."); }); };
  }
  function removeP(p) {
    A.confirm({ title: "¿Borrar a " + esc(p.name.split(" ")[0]) + "?", text: "Nunca entró: se borra del todo, como si no la hubieras autorizado. Queda anotado en Quién hizo qué.", ok: "Borrar", danger: true, okIcon: "trash" }).then(function (ok) {
      if (!ok) return; var i = A.PEOPLE.indexOf(p); A.PEOPLE.splice(i, 1); st.sel = A.PEOPLE[0].id; drawRack(); drawCard();
      V3.done("Borraste a " + esc(p.name) + ".", function () { A.PEOPLE.splice(i, 0, p); st.sel = p.id; drawRack(); drawCard(); });
    });
  }
  function dropP(p) {
    var cut = (A.SESSIONS[p.id] || []).length, ff = (A.PHONES[p.id] || []).length;
    A.confirm({ title: "¿Dar de baja a " + esc(p.name.split(" ")[0]) + "?", art: '<span class="a-big-ico">' + icon("a-userx") + "</span>",
      text: "Deja de poder entrar. Se cierran sus " + cut + " sesiones y se le quitan " + ff + (ff === 1 ? " celular" : " celulares") + " con huella. Conserva sus roles por si vuelve.", ok: "Dar de baja", danger: true })
      .then(function (ok) { if (!ok) return; var ss = A.SESSIONS[p.id], fs = A.PHONES[p.id]; p.inactive = true; A.SESSIONS[p.id] = []; A.PHONES[p.id] = []; drawRack(); markSel(); drawCard();
        V3.done("Diste de baja a " + esc(p.name) + ".", function () { p.inactive = false; A.SESSIONS[p.id] = ss; A.PHONES[p.id] = fs; drawRack(); markSel(); drawCard(); }); });
  }

  /* ---------------- Se perdió un celular (R5.7): la caja de emergencia ---------------- */
  function lost() {
    var who = A.PEOPLE.filter(function (p) { return !p.inactive && phonesOf(p).length && (p.me || !A.hasMore(p)); });
    var pick = { p: null, f: null };
    var s = V3.sheet({ title: "Se perdió un celular", width: 620, cls: "au-lost-sheet", body: '<div class="au-lost"></div>', foot: '<button class="btn danger lg" data-cut disabled>' + icon("a-scissors") + "Cortar</button>" });
    var box = $(".au-lost", s.el), cutB = $("[data-cut]", s.el);
    function phonesOf(p) {
      var names = {}; (A.PHONES[p.id] || []).forEach(function (f) { names[f.device] = true; });
      (A.SESSIONS[p.id] || []).forEach(function (x) { if (x.kind === "phone") names[x.device] = true; });
      return Object.keys(names).filter(function (n) { return !(p.me && n === A.THIS_DEVICE); });
    }
    function draw() {
      var html = '<div class="au-sec">¿De quién es?</div><div class="au-lost-who">' + who.map(function (p) {
        return '<button class="au-lw' + (pick.p === p ? " on" : "") + '" data-lw="' + p.id + '">' + A.gafete(p, "") + "<b>" + esc(p.name.split(" ")[0]) + "</b></button>"; }).join("") + "</div>";
      if (pick.p) {
        var ph = phonesOf(pick.p);
        html += '<div class="au-sec">¿Cuál?</div><div class="au-lost-ph">' + ph.map(function (n) { return '<button class="au-lp' + (pick.f === n ? " on" : "") + '" data-lp="' + esc(n) + '">' + icon("phone") + esc(n) + "</button>"; }).join("") + "</div>";
        if (pick.f) html += '<div class="au-willcut">' + icon("a-scissors") + "<div><b>Se corta:</b><ul>" + A.cutList(pick.p.id, pick.f).map(function (c) { return "<li>" + icon(c[0]) + esc(c[1]) + "</li>"; }).join("") + "</ul></div></div>";
      }
      box.innerHTML = html; cutB.disabled = !pick.f;
      $$("[data-lw]", box).forEach(function (b) { b.onclick = function () { pick.p = A.BY[b.getAttribute("data-lw")]; var ph = phonesOf(pick.p); pick.f = ph.length === 1 ? ph[0] : null; draw(); }; });
      $$("[data-lp]", box).forEach(function (b) { b.onclick = function () { pick.f = b.getAttribute("data-lp"); draw(); }; });
    }
    draw();
    cutB.onclick = function () {
      var cut = A.cutList(pick.p.id, pick.f); A.doCut(pick.p.id, pick.f);
      box.innerHTML = A.receipt(pick.p.me ? "Vos" : pick.p.name, pick.f, cut);
      cutB.outerHTML = '<button class="btn" data-ok>' + icon("check") + "Listo</button>"; $("[data-ok]", s.el).onclick = function () { s.close(); };
      drawRack(); markSel(); drawCard();
    };
  }

  /* ---------------- Los llaveros de una persona: elegir los roles (pantalla 3) y autorizar (R3.3) ---------------- */
  function roleCards(chosen, lockFn) {
    return '<div class="au-ring-board"><span class="au-bar"></span>' + A.ROLES.map(function (r) {
      var lock = lockFn(r);
      return '<button class="au-ring' + (chosen[r.id] ? " on" : "") + (lock ? " locked" : "") + '" data-r="' + r.id + '" role="checkbox" aria-checked="' + !!chosen[r.id] + '" style="--rc:' + r.color + '">' +
        '<span class="au-ring-hole"></span><b>' + esc(r.name) + "</b><small>" + esc(D ? r.desc : r.short) + '</small><span class="au-ring-n">' + r.perms.length + " llaves</span>" +
        (lock ? '<span class="au-ring-lock">' + icon("lock") + "Lo da solo quien tiene sus dos permisos propios</span>" : "") + "</button>";
    }).join("") + "</div>";
  }
  function superLock(r) { return r.id === "super" && A.BY[A.ME].roles.indexOf("super") < 0; }
  function wireRings(root, chosen, onChange) {
    $$("[data-r]", root).forEach(function (el) {
      el.onclick = function () {
        if (el.classList.contains("locked")) { V3.note("Ese rol lo da solo quien tiene «Cambiar la clave de la IA» y «Cargar el certificado de ARCA»."); return; }
        var id = el.getAttribute("data-r"); if (chosen[id]) delete chosen[id]; else chosen[id] = true;
        el.classList.toggle("on", !!chosen[id]); el.setAttribute("aria-checked", !!chosen[id]); onChange();
      };
    });
  }
  function canList(ids) {
    var s = A.permsOfRoles(ids);
    return A.GROUPS.filter(function (g) { return g.perms.some(function (p) { return s[p[0]]; }); }).map(function (g) {
      var got = g.perms.filter(function (p) { return s[p[0]]; });
      return '<div class="au-can-g">' + icon(g.icon) + "<div><b>" + g.name + "</b><small>" + got.map(function (p) { return p[0]; }).join(" · ") + "</small></div><span>" + got.length + "</span></div>";
    }).join("");
  }
  function personRoles(p, redraw) {
    redraw = redraw || drawCard;
    var chosen = {}; p.roles.forEach(function (r) { chosen[r] = true; });
    var before = A.permsOfRoles(p.roles), first = p.name.split(" ")[0];
    var like = D ? "" : '<div class="au-sec">Igual que alguien</div><div class="au-like">' + A.PEOPLE.filter(function (x) { return x !== p && !x.inactive; }).map(function (x) { return '<button class="au-lw" data-like="' + x.id + '">' + A.gafete(x, "sm") + "<b>" + esc(x.name.split(" ")[0]) + "</b></button>"; }).join("") + "</div>";
    var body = '<div class="au-pr">' + (D ? '<div class="au-pr-who">' + A.gafete(p, "") + "<div><b>" + esc(p.name) + '</b><small>' + esc(p.email) + "</small></div><p>Colgale los llaveros que va a tener. Abajo ves qué llaves suma y cuáles pierde, antes de guardar. Vale desde su próximo pedido.</p></div>" : "") +
      like + roleCards(chosen, superLock) + '<p class="err-note" data-err hidden></p><div data-diff></div>' + (D ? "" : '<div class="au-sec">Lo que puede</div><div class="au-can" data-can></div>') + "</div>";
    var s = V3.sheet({ title: D ? "Los llaveros de " + first : "¿Qué puede hacer " + first + "?", width: 760, cls: "au-pr-sheet", body: body,
      foot: (D ? '<button class="btn" data-x>Cerrar</button>' : "") + '<button class="btn main" data-ok disabled data-key="G">' + icon("check") + "Guardar los roles</button>" });
    var ok = $("[data-ok]", s.el), x = $("[data-x]", s.el); if (x) x.onclick = function () { s.close(); };
    function diff() {
      var now = A.permsOfRoles(Object.keys(chosen)), plus = Object.keys(now).filter(function (k) { return !before[k]; }), minus = Object.keys(before).filter(function (k) { return !now[k]; });
      var same = !plus.length && !minus.length && Object.keys(chosen).sort().join() === p.roles.slice().sort().join();
      ok.disabled = same;
      var max = D ? 7 : 5;
      function keys(list, cls) { return list.slice(0, max).map(function (k) { return '<span class="au-key ' + cls + '">' + icon("key") + esc(k) + "</span>"; }).join("") + (list.length > max ? '<span class="muted small">y ' + (list.length - max) + " más</span>" : ""); }
      $("[data-diff]", s.el).innerHTML = same ? '<p class="muted small">' + icon("info") + " Sin cambios: tiene " + Object.keys(now).length + " llaves.</p>" :
        '<div class="au-diff"><div class="plus"><h4>' + icon("plus") + "Suma " + plus.length + "</h4>" + (plus.length ? keys(plus, "in") : '<span class="muted small">Nada</span>') + '</div><div class="minus"><h4>' + icon("minus") + "Pierde " + minus.length + "</h4>" + (minus.length ? keys(minus, "out") : '<span class="muted small">Nada</span>') + "</div></div>";
      var cb = $("[data-can]", s.el); if (cb) cb.innerHTML = canList(Object.keys(chosen));
      $("[data-err]", s.el).hidden = true;
    }
    wireRings(s.el, chosen, diff); diff();
    $$("[data-like]", s.el).forEach(function (b) { b.onclick = function () { var o = A.BY[b.getAttribute("data-like")]; Object.keys(chosen).forEach(function (k) { delete chosen[k]; }); o.roles.forEach(function (r) { chosen[r] = true; }); $$("[data-r]", s.el).forEach(function (el) { var on = !!chosen[el.getAttribute("data-r")]; el.classList.toggle("on", on); el.setAttribute("aria-checked", on); }); diff(); V3.note("Los mismos llaveros que " + esc(o.name.split(" ")[0]) + "."); }; });
    ok.onclick = function () {
      var ids = Object.keys(chosen), e = $("[data-err]", s.el);
      if (!ids.length) { e.hidden = false; e.innerHTML = icon("warning") + "Tiene que quedar con al menos un rol. Para que no pueda hacer nada, se la da de baja."; return; }
      if (p.me && !A.permsOfRoles(ids)["Administrar roles"]) { e.hidden = false; e.innerHTML = icon("warning") + "No te podés sacar «Administrar roles» a vos misma: lo tiene que hacer otra persona."; return; }
      var adds = ids.some(function (r) { return p.roles.indexOf(r) < 0; });
      (adds ? A.reauth : function (f) { f(); })(function () {
        var old = p.roles; p.roles = ids; s.close(); drawRack(); markSel(); redraw();
        V3.done("Los roles de " + esc(first) + ": " + ids.map(function (r) { return A.ROLE[r].name; }).join(", ") + ".", function () { p.roles = old; drawRack(); markSel(); redraw(); });
      });
    };
  }
  function authorize() {
    var chosen = {};
    var body = '<div class="au-pr">' + (D ? '<p class="muted">Cargá el correo de Google con el que va a entrar. No se le manda nada: avisale vos. Elegí sus llaveros a mano, así nadie entra con más de lo que necesita.</p>' : "") +
      '<div class="au-auth-f"><label class="field">' + icon("mail") + '<input type="email" placeholder="Correo de Google: nombre@ejemplo.com" data-mail ' + (D ? "data-autofocus" : "") + '></label><p class="err-note" data-email hidden></p>' +
      '<label class="field">' + icon("person") + '<input placeholder="Nombre (opcional: si no, el de Google)" data-name></label></div>' +
      '<div class="au-sec">Sus llaveros</div>' + roleCards(chosen, superLock) + '<p class="err-note" data-err hidden>' + icon("warning") + "Elegí al menos un rol.</p>" + (D ? '<div class="au-can" data-can></div>' : "") + "</div>";
    var s = V3.sheet({ title: "Autorizar a alguien", width: 760, cls: "au-pr-sheet", body: body, foot: (D ? '<button class="btn" data-x>Cerrar</button>' : "") + '<button class="btn main" data-ok data-key="A">' + icon("a-useradd") + "Autorizar</button>" });
    var x = $("[data-x]", s.el); if (x) x.onclick = function () { s.close(); };
    function can() { var cb = $("[data-can]", s.el); if (!cb) return; var ids = Object.keys(chosen); cb.innerHTML = ids.length ? '<div class="au-sec">Lo que va a poder hacer</div>' + canList(ids) : '<p class="muted small">' + icon("info") + " Elegí un llavero y acá aparece todo lo que le habilita.</p>"; $("[data-err]", s.el).hidden = true; }
    wireRings(s.el, chosen, can); can();
    var mail = $("[data-mail]", s.el);
    mail.oninput = function () { $("[data-email]", s.el).hidden = true; };
    $("[data-ok]", s.el).onclick = function () {
      var v = mail.value.trim(), e = $("[data-email]", s.el);
      var bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "No tiene forma de correo: falta algo como «@ejemplo.com»." : A.PEOPLE.some(function (p) { return p.email.toLowerCase() === v.toLowerCase(); }) ? "Ese correo ya está cargado." : "";
      if (bad) { e.hidden = false; e.innerHTML = icon("warning") + bad; if (D) mail.focus(); return; }
      if (!Object.keys(chosen).length) { $("[data-err]", s.el).hidden = false; return; }
      A.reauth(function () {
        var name = $("[data-name]", s.el).value.trim();
        var p = { id: "n" + Date.now(), name: name || v, initials: (name || v).split(/[\s.@]/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join(""), email: v, roles: Object.keys(chosen), last: null, tone: 7 };
        A.PEOPLE.splice(A.PEOPLE.length - 1, 0, p); A.BY[p.id] = p; A.SESSIONS[p.id] = []; A.PHONES[p.id] = [];
        s.close(); st.sel = p.id; drawRack(); drawCard();
        V3.done(D ? "Autorizaste a " + esc(p.name) + ". Avisale por fuera: entra con Google con ese correo." : "Autorizada. Avisale.", function () { A.PEOPLE.splice(A.PEOPLE.indexOf(p), 1); st.sel = A.PEOPLE[0].id; drawRack(); drawCard(); });
      });
    };
  }
})();
