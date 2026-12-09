/* Versión 2 · Bloque A · Lo que se hace con una persona (02 · R3 a R5, R7.5, R7.11), igual en la computadora y en el
   celular: autorizar, cambiar el nombre o el correo, borrar, dar de baja y de alta, los roles de una persona
   (pantalla 3), cerrar sesiones, quitar celulares con huella y «Se perdió un celular». Cada pantalla los dibuja a
   su manera y llama a FB2U.<acción>(persona, alTerminar). Se carga después de people.js. */
(function () {
  "use strict";
  var A = window.FB2A, DEV = FB2.device, D = DEV === "desktop", icon = FB2.icon, esc = FB2.esc;

  var css = document.createElement("style");
  css.textContent =
    ".ua-roles{display:grid;gap:8px}.ua-role{display:grid;grid-template-columns:auto 36px 1fr auto;gap:12px;align-items:center;padding:10px 12px;border:1px solid var(--stroke-2);border-radius:10px;background:#fff;cursor:pointer}" +
    ".ua-role:hover{border-color:var(--brand-100)}.ua-role.on{border-color:var(--brand-80);background:var(--brand-170);box-shadow:inset 3px 0 0 var(--brand-80)}.ua-role.locked{cursor:not-allowed;background:var(--surface-3)}" +
    ".ua-role .ri{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--brand-160);color:var(--brand-80)}.ua-role .rt b{display:block}.ua-role .rt span{font-size:12px;line-height:16px;color:var(--fg-3)}" +
    ".ua-diff{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ua-diff>div{border-radius:10px;padding:10px 12px;border:1px solid var(--stroke-2);background:var(--surface-2);display:grid;gap:4px;align-content:start;font-size:13px}" +
    ".ua-diff .plus{background:var(--ok-bg);border-color:var(--ok-stroke)}.ua-diff .minus{background:var(--bad-bg);border-color:var(--bad-stroke)}.ua-diff h4{font-size:13px;display:flex;gap:6px;align-items:center}" +
    ".ua-pick{display:grid;gap:6px}.ua-pick button{display:flex;gap:12px;align-items:center;text-align:left;padding:10px 12px;border:1px solid var(--stroke-2);border-radius:10px;background:#fff;min-height:" + (D ? "52px" : "60px") + "}" +
    ".ua-pick button[aria-pressed=true]{border-color:var(--bad);background:var(--bad-bg);box-shadow:inset 3px 0 0 var(--bad)}.ua-cut{display:grid;gap:4px;padding:10px 12px;border-radius:10px;background:var(--bad-bg);border:1px dashed var(--bad-stroke);font-size:13px}" +
    ".ua-cut div{display:flex;gap:8px;align-items:center}.ua-cut .ic{color:var(--bad);width:16px;height:16px}" +
    ".ua-receipt{border-radius:12px;background:var(--bad-bg);border:1px solid var(--bad-stroke);padding:14px 16px;display:grid;gap:8px}.ua-receipt h3{display:flex;gap:8px;align-items:center;font-size:15px}" +
    ".ua-receipt li{margin:2px 0}.ua-receipt ul{margin:0;padding-left:20px;font-size:13px}";
  document.head.appendChild(css);

  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function taken(v, except) { v = v.trim().toLowerCase(); return A.PEOPLE.some(function (p) { return p !== except && p.email.toLowerCase() === v; }); }

  /* Qué no se puede hacer con esta persona y por qué (R7.11, R7.15, R1.3) */
  function limits(p) {
    if (A.onlySuper(p)) return { no: true, why: "Es el único que puede cargar la clave de la IA y el certificado de ARCA: primero se le da el rol a otra persona." };
    if (!p.me && A.hasMore(p)) return { no: true, why: p.name.split(" ")[0] + " tiene permisos que vos no tenés: no le podés cambiar el nombre, el correo, la baja ni cortarle sesiones." };
    return { no: false };
  }

  /* ---------------- Autorizar a alguien (R3.3): correo, nombre (opcional) y al menos un rol, ninguno marcado ---------------- */
  function authorize(done) {
    var chosen = {};
    var body = '<div style="display:grid;gap:16px">' + (D ? '<p class="muted">Cargá el correo de Google con el que va a entrar. No se le manda nada: avisale vos. Elegí sus roles a mano, así nadie entra con más de lo que necesita.</p>' : "") +
      '<div class="field"><label for="ua-mail">Correo de Google</label><div class="input ' + (D ? "lg" : "touch") + '">' + icon("mail") + '<input id="ua-mail" type="email" placeholder="nombre@ejemplo.com" autocomplete="off"></div><div class="err" data-e="mail" hidden></div>' + (D ? '<span class="hint">De cualquier dominio, también uno de Google Workspace.</span>' : "") + "</div>" +
      '<div class="field"><label for="ua-name">Nombre <span class="faint" style="font-weight:400">· opcional</span></label><div class="input ' + (D ? "lg" : "touch") + '">' + icon("person") + '<input id="ua-name" placeholder="' + (D ? "Si lo dejás vacío, se usa el de Google" : "El de Google") + '"></div></div>' +
      '<div class="field"><span class="label">Roles</span><div class="ua-roles">' + rolesList(chosen) + '</div><div class="err" data-e="roles" hidden>' + icon("error-circle") + "Elegí al menos un rol.</div></div>" +
      (D ? '<div data-can></div>' : "") + "</div>";
    var l = FB2.sheet({ title: "Autorizar a alguien", wide: D, full: !D, back: !D, body: body, foot: (D ? '<button class="btn" data-close>Cerrar</button>' : "") + '<button class="btn primary" data-ok>' + icon("person-add") + "Autorizar</button>" });
    if (D) setTimeout(function () { l.el.querySelector("#ua-mail").focus(); }, 80);
    wireRoles(l.el, chosen, function () { if (D) l.el.querySelector("[data-can]").innerHTML = canSummary(Object.keys(chosen)); });
    if (D) l.el.querySelector("[data-can]").innerHTML = canSummary([]);
    var mail = l.el.querySelector("#ua-mail");
    mail.oninput = function () { l.el.querySelector("[data-e=mail]").hidden = true; mail.closest(".input").classList.remove("invalid"); };
    l.el.querySelector("[data-ok]").onclick = function () {
      var v = mail.value.trim(), e = l.el.querySelector("[data-e=mail]"), bad = !emailOk(v) ? "No tiene forma de correo: falta algo como «@ejemplo.com»." : taken(v) ? "Ese correo ya está cargado." : "";
      if (bad) { e.hidden = false; e.innerHTML = icon("error-circle") + bad; mail.closest(".input").classList.add("invalid"); mail.focus(); return; }
      if (!Object.keys(chosen).length) { l.el.querySelector("[data-e=roles]").hidden = false; return; }
      A.reauth(function () {
        var name = l.el.querySelector("#ua-name").value.trim();
        var p = { id: "n" + Date.now(), name: name || v, initials: (name || v).split(/[\s.@]/).filter(Boolean).slice(0, 2).map(function (x) { return x[0].toUpperCase(); }).join(""), email: v, roles: Object.keys(chosen), last: null, tone: 4, fresh: true };
        A.PEOPLE.push(p); A.BY[p.id] = p; A.SESSIONS[p.id] = []; A.PHONES[p.id] = [];
        l.close(true); FB2.toast(D ? "Autorizaste a " + esc(p.name) + ". Avisale por fuera: entra con Google con ese correo." : "Autorizada. Avisale.", {});
        if (done) done(p);
      });
    };
  }
  function rolesList(chosen, lockedFn) {
    return A.ROLES.map(function (r) {
      var lock = lockedFn ? lockedFn(r) : (r.id === "super" && A.BY[A.ME].roles.indexOf("super") < 0);
      return '<div class="ua-role' + (chosen[r.id] ? " on" : "") + (lock ? " locked" : "") + '" data-r="' + r.id + '" role="checkbox" tabindex="0" aria-checked="' + !!chosen[r.id] + '"' + (lock ? ' aria-disabled="true"' : "") + ">" +
        '<span class="check"><input type="checkbox" tabindex="-1"' + (chosen[r.id] ? " checked" : "") + (lock ? " disabled" : "") + '></span><span class="ri">' + icon(r.icon) + '</span><span class="rt"><b>' + esc(r.name) + "</b><span>" + esc(r.desc) +
        (lock ? "<br>" + icon("lock-closed", "ic-16") + " Lo da solo quien tiene sus dos permisos propios" : "") + '</span></span><span class="faint" style="font-size:12px;white-space:nowrap">' + r.perms.length + " permisos</span></div>";
    }).join("");
  }
  function wireRoles(root, chosen, onChange) {
    FB2.$$("[data-r]", root).forEach(function (el) {
      function tog() { if (el.classList.contains("locked")) { FB2.toast("Ese rol lo da solo quien tiene «Cambiar la clave de la IA» y «Cargar el certificado de ARCA».", { kind: "info", icon: "lock-closed" }); return; }
        var id = el.dataset.r; if (chosen[id]) delete chosen[id]; else chosen[id] = true;
        el.classList.toggle("on", !!chosen[id]); el.setAttribute("aria-checked", !!chosen[id]); el.querySelector("input").checked = !!chosen[id]; if (onChange) onChange(); }
      el.onclick = function (e) { e.preventDefault(); tog(); };
      el.onkeydown = function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); tog(); } };
    });
  }
  function canSummary(roleIds) {
    var s = A.permsOfRoles(roleIds), n = Object.keys(s).length;
    if (!n) return '<div class="coach">' + icon("lightbulb") + "<b>Lo que va a poder hacer</b><p>Elegí un rol y acá aparece, por parte de la aplicación, todo lo que le habilita.</p></div>";
    return '<div class="coach">' + icon("checkmark-circle") + "<b>Va a poder " + n + " cosas</b><ul>" + A.GROUPS.filter(function (g) { return g.perms.some(function (p) { return s[p[0]]; }); }).map(function (g) {
      var got = g.perms.filter(function (p) { return s[p[0]]; }); return "<li><b>" + g.name + "</b>: " + got.map(function (p) { return p[0].toLowerCase(); }).join(", ") + "</li>"; }).join("") + "</ul></div>";
  }

  /* ---------------- Los roles de una persona (pantalla 3): qué suma y qué pierde ---------------- */
  function personRoles(p, done) {
    var chosen = {}; p.roles.forEach(function (r) { chosen[r] = true; });
    var before = A.permsOfRoles(p.roles);
    var first = p.name.split(" ")[0];
    var like = D ? "" : '<div class="field"><span class="label">Igual que alguien</span><div class="input touch">' + icon("people") + '<select id="ua-like"><option value="">Elegí a alguien</option>' + A.PEOPLE.filter(function (x) { return x !== p && !x.inactive; }).map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + " · " + x.roles.map(function (r) { return A.ROLE[r].name; }).join(", ") + "</option>"; }).join("") + "</select></div></div>";
    var body = '<div style="display:grid;gap:16px">' +
      (D ? '<div style="display:flex;gap:12px;align-items:center">' + A.avatar(p) + "<div><b>" + esc(p.name) + '</b><div class="hint">' + esc(p.email) + "</div></div></div>" + '<p class="muted">Tildá los roles que va a tener. Abajo ves, antes de guardar, qué permisos suma y cuáles pierde. Vale desde su próximo pedido, sin volver a entrar.</p>' : like) +
      '<div class="ua-roles">' + rolesList(chosen) + '</div><div class="err" data-e="roles" hidden>' + icon("error-circle") + "<span></span></div>" +
      '<div data-diff></div>' + (D ? "" : '<div class="p-section">Lo que puede</div><div data-can class="p-list" style="padding:4px 14px"></div>') + "</div>";
    var l = FB2.sheet({ title: D ? "Los roles de " + first : "¿Qué puede hacer " + first + "?", wide: D, full: !D, back: !D, body: body, foot: (D ? '<button class="btn" data-close>Cerrar</button>' : "") + '<button class="btn primary" data-ok disabled' + (D ? ' data-key="G"' : "") + ">" + icon("checkmark") + "Guardar los roles</button>" });
    var ok = l.el.querySelector("[data-ok]");
    function diff() {
      var now = A.permsOfRoles(Object.keys(chosen)), plus = Object.keys(now).filter(function (x) { return !before[x]; }), minus = Object.keys(before).filter(function (x) { return !now[x]; });
      var same = plus.length === 0 && minus.length === 0 && Object.keys(chosen).sort().join() === p.roles.slice().sort().join();
      ok.disabled = same;
      var box = l.el.querySelector("[data-diff]");
      box.innerHTML = same ? (D ? '<p class="hint">' + icon("info", "ic-16") + " Sin cambios: tiene " + Object.keys(now).length + " permisos.</p>" : "") :
        '<div class="ua-diff"><div class="plus"><h4>' + icon("add-circle") + "Suma " + plus.length + "</h4>" + (plus.length ? plus.slice(0, D ? 8 : 5).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + (plus.length > (D ? 8 : 5) ? '<span class="faint">y ' + (plus.length - (D ? 8 : 5)) + " más</span>" : "") : '<span class="faint">Nada</span>') +
        '</div><div class="minus"><h4>' + icon("subtract-circle") + "Pierde " + minus.length + "</h4>" + (minus.length ? minus.slice(0, D ? 8 : 5).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + (minus.length > (D ? 8 : 5) ? '<span class="faint">y ' + (minus.length - (D ? 8 : 5)) + " más</span>" : "") : '<span class="faint">Nada</span>') + "</div></div>";
      FB2.iconize(box);
      var cb = l.el.querySelector("[data-can]"); if (cb) { var ks = Object.keys(now); cb.innerHTML = A.GROUPS.filter(function (g) { return g.perms.some(function (x) { return now[x[0]]; }); }).map(function (g) { return '<div class="p-row" style="min-height:48px;padding:8px 0">' + icon(g.icon) + '<span class="grow"><span class="t1">' + g.name + '</span></span><span class="t2">' + g.perms.filter(function (x) { return now[x[0]]; }).length + " de " + g.perms.length + "</span></div>"; }).join("") || '<div class="p-row"><span class="t2">Nada</span></div>'; FB2.iconize(cb); }
      l.el.querySelector("[data-e=roles]").hidden = true;
    }
    wireRoles(l.el, chosen, diff); diff();
    var lk = l.el.querySelector("#ua-like"); if (lk) lk.onchange = function () { var x = A.BY[lk.value]; if (!x) return; Object.keys(chosen).forEach(function (k) { delete chosen[k]; }); x.roles.forEach(function (r) { chosen[r] = true; }); FB2.$$("[data-r]", l.el).forEach(function (el) { var on = !!chosen[el.dataset.r]; el.classList.toggle("on", on); el.querySelector("input").checked = on; }); diff(); };
    ok.onclick = function () {
      var ids = Object.keys(chosen), e = l.el.querySelector("[data-e=roles]");
      if (!ids.length) { e.hidden = false; e.querySelector("span").textContent = "Tiene que quedar con al menos un rol. Para que no pueda hacer nada, se la da de baja."; return; }
      if (p.me && !A.permsOfRoles(ids)["Administrar roles"]) { e.hidden = false; e.querySelector("span").textContent = "No te podés sacar «Administrar roles» a vos misma: lo tiene que hacer otra persona."; return; }
      var adds = ids.some(function (r) { return p.roles.indexOf(r) < 0; });
      (adds ? A.reauth : function (f) { f(); })(function () { var old = p.roles; p.roles = ids; l.close(true); FB2.toast("Roles de " + esc(first) + ": " + ids.map(function (r) { return A.ROLE[r].name; }).join(", ") + ".", { undo: function () { p.roles = old; if (done) done(); } }); if (done) done(); });
    };
  }

  /* ---------------- El nombre, el correo, borrar, la baja y el alta ---------------- */
  function rename(p, done) {
    var d = FB2.dialog({ title: "Cambiar el nombre", icon: "rename", body: '<div class="field"><label for="ua-n">Nombre</label><div class="input lg"><input id="ua-n" value="' + esc(p.name) + '" maxlength="60"></div><span class="hint">' + (D ? "Si lo borrás, vuelve al de Google" + (p.last ? "" : " (o al correo, porque todavía no entró)") + "." : "Vacío: el de Google.") + "</span></div>",
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Guardar</button>' });
    var i = d.el.querySelector("#ua-n"); setTimeout(function () { if (D) { i.focus(); i.select(); } }, 40);
    d.el.querySelector("[data-ok]").onclick = function () { var old = p.name; p.name = i.value.trim() || (p.last ? p.name : p.email); d.close(); FB2.toast("Ahora se llama " + esc(p.name) + ".", { undo: function () { p.name = old; done && done(); } }); done && done(); };
  }
  function changeEmail(p, done) {
    var d = FB2.dialog({ title: "Cambiar el correo", icon: "mail", body: '<p class="muted" style="margin-bottom:12px">' + (D ? "Se puede solo porque todavía no entró. Cuando entre, su cuenta de Google queda atada a ella." : "Solo mientras no entró.") + '</p><div class="field"><label for="ua-m">Correo de Google</label><div class="input lg"><input id="ua-m" type="email" value="' + esc(p.email) + '"></div><div class="err" hidden></div></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Guardar</button>' });
    var i = d.el.querySelector("#ua-m"); if (D) setTimeout(function () { i.focus(); }, 40);
    d.el.querySelector("[data-ok]").onclick = function () {
      var v = i.value.trim(), e = d.el.querySelector(".err"), bad = !emailOk(v) ? "No tiene forma de correo." : taken(v, p) ? "Ese correo ya está cargado." : "";
      if (bad) { e.hidden = false; e.innerHTML = icon("error-circle") + bad; i.closest(".input").classList.add("invalid"); return; }
      A.reauth(function () { p.email = v; d.close(); FB2.toast("Correo cambiado."); done && done(); });
    };
  }
  function remove(p, done, undone) {
    var i = A.PEOPLE.indexOf(p); A.PEOPLE.splice(i, 1);
    FB2.toast((D ? "Borraste el alta de " : "Borrada: ") + esc(p.name) + ".", { ms: 5000, undo: function () { A.PEOPLE.splice(i, 0, p); undone && undone(p); } });
    done && done();
  }
  function deactivate(p, done) {
    FB2.confirm({ title: "¿Dar de baja a " + p.name + "?", icon: "person-prohibited", danger: true, ok: "Dar de baja",
      text: D ? "Se le cierran todas las sesiones y se le quitan los celulares con huella (con eso, también «Trabajar sin conexión»). Ya no entra. Sigue en la lista y conserva sus roles: si la das de alta, vuelve con ellos." : "Se le cierran las sesiones y se le quitan las huellas. Conserva sus roles." })
      .then(function (ok) { if (!ok) return; p.inactive = true; A.SESSIONS[p.id] = []; A.PHONES[p.id] = []; FB2.toast(esc(p.name) + " quedó dada de baja.", { kind: "info", icon: "person-prohibited" }); done && done(); });
  }
  function activate(p, done) { A.reauth(function () { p.inactive = false; FB2.toast(esc(p.name) + " puede entrar de nuevo, con sus roles. La huella la vincula otra vez.", {}); done && done(); }); }

  /* ---------------- Sesiones y huellas (R5) ---------------- */
  function closeSession(p, s, done) { var a = A.SESSIONS[p.id]; a.splice(a.indexOf(s), 1); FB2.toast((D ? "Sesión cerrada: " + esc(s.device) + " vuelve a la entrada con su próximo pedido." : "Sesión cerrada."), { kind: "info", icon: "sign-out" }); done && done(); }
  function closeAll(p, done) {
    FB2.confirm({ title: "¿Cerrar todas las sesiones?", icon: "sign-out", danger: true, ok: "Cerrar todas", text: (p.me ? "Se cierran las tuyas en otros dispositivos; la de acá sigue." : "Se cierran todas las de " + esc(p.name) + ".") + (D ? " Sirve para un celular robado del que no se sabe cuál es la sesión." : "") })
      .then(function (ok) { if (!ok) return; A.SESSIONS[p.id] = A.SESSIONS[p.id].filter(function (s) { return p.me && s.device === A.THIS_DEVICE; }); FB2.toast("Sesiones cerradas.", { kind: "info", icon: "sign-out" }); done && done(); });
  }
  function removePhone(p, f, done) {
    var a = A.PHONES[p.id]; a.splice(a.indexOf(f), 1);
    var here = p.me && f.device === A.THIS_DEVICE;
    if (!here) A.SESSIONS[p.id] = A.SESSIONS[p.id].filter(function (s) { return s.device !== f.device && s.via !== f.device; });
    FB2.toast(here ? "Este celular ya no entra con tu huella. La sesión sigue." : D ? "Huella quitada: se cerró la sesión de " + esc(f.device) + " y las computadoras que hizo entrar." : "Huella quitada.", { kind: "info", icon: "fingerprint" });
    done && done();
  }
  /* Lo que corta un celular perdido: sus sesiones, las computadoras que hizo entrar con el código y su huella */
  function cutList(pid, device) {
    var out = [];
    (A.SESSIONS[pid] || []).forEach(function (s) { if (s.device === device) out.push(["phone", "La sesión de " + device]); if (s.via === device) out.push(["desktop", "La sesión de " + s.device + " (entró con su código)"]); });
    if ((A.PHONES[pid] || []).some(function (f) { return f.device === device; })) out.push(["fingerprint", "La huella de " + device]);
    return out;
  }
  function doCut(pid, device) {
    A.SESSIONS[pid] = (A.SESSIONS[pid] || []).filter(function (s) { return s.device !== device && s.via !== device; });
    A.PHONES[pid] = (A.PHONES[pid] || []).filter(function (f) { return f.device !== device; });
  }
  function receipt(who, device, cut) {
    return '<div class="ua-receipt" role="status"><h3>' + icon("shield-dismiss") + "Cortado: " + esc(device) + "</h3><p class=\"hint\">" + esc(who) + " · " + A.t("12:14") + " · queda en Quién hizo qué</p><ul>" + cut.map(function (c) { return "<li>" + esc(c[1]) + "</li>"; }).join("") + "</ul></div>";
  }
  function phonesOf(pid, me) {
    var names = {}; (A.PHONES[pid] || []).forEach(function (f) { names[f.device] = true; }); (A.SESSIONS[pid] || []).forEach(function (s) { if (s.kind === "phone") names[s.device] = true; });
    if (me) delete names[A.THIS_DEVICE];
    return Object.keys(names);
  }
  function lostPhone(done) {
    var people = A.PEOPLE.filter(function (p) { return !p.inactive && phonesOf(p.id, p.me).length && !limits(p).no; });
    var who = null, which = null;
    var l = FB2.sheet({ title: "Se perdió un celular", wide: D, full: !D, back: !D, body: "", foot: (D ? '<button class="btn" data-close>Cerrar</button>' : "") + '<button class="btn primary danger" data-ok disabled>' + icon("shield-dismiss") + "Cortar</button>" });
    var ok = l.el.querySelector("[data-ok]"); ok.style.background = "var(--bad)";
    function draw() {
      var html = (D ? '<p class="muted" style="margin-bottom:12px">Para el apuro: cierra las sesiones de ese celular y de las computadoras que hizo entrar con su código, y le quita la huella. De un toque, sin preguntar. Después se vuelve a vincular.</p>' : "") +
        '<div class="p-section" style="padding:0 0 6px">' + (D ? "1. ¿De quién es?" : "¿De quién?") + '</div><div class="ua-pick">' + people.map(function (p) {
          return '<button data-p="' + p.id + '" aria-pressed="' + (who === p.id) + '">' + A.avatar(p) + '<span style="flex:1"><b>' + esc(p.name) + (p.me ? " (vos)" : "") + '</b><br><span class="hint">' + phonesOf(p.id, p.me).join(" · ") + "</span></span>" + (who === p.id ? icon("checkmark-circle-f") : "") + "</button>";
        }).join("") + "</div>";
      if (who) {
        var ph = phonesOf(who, A.BY[who].me); if (ph.length === 1) which = ph[0];
        html += '<div class="p-section" style="padding:14px 0 6px">' + (D ? "2. ¿Cuál celular?" : "¿Cuál?") + '</div><div class="ua-pick">' + ph.map(function (d) { return '<button data-d="' + esc(d) + '" aria-pressed="' + (which === d) + '"><span class="devic phone">' + icon("phone") + '</span><span style="flex:1"><b>' + esc(d) + "</b></span>" + (which === d ? icon("checkmark-circle-f") : "") + "</button>"; }).join("") + "</div>";
        if (which) html += '<div class="p-section" style="padding:14px 0 6px">' + (D ? "Se va a cortar" : "Se corta") + '</div><div class="ua-cut">' + cutList(who, which).map(function (c) { return "<div>" + icon(c[0]) + esc(c[1]) + "</div>"; }).join("") + "</div>";
      }
      l.body.innerHTML = html; FB2.iconize(l.body);
      FB2.$$("[data-p]", l.body).forEach(function (b) { b.onclick = function () { who = b.dataset.p; which = null; draw(); }; });
      FB2.$$("[data-d]", l.body).forEach(function (b) { b.onclick = function () { which = b.dataset.d; draw(); }; });
      ok.disabled = !(who && which);
    }
    draw();
    ok.onclick = function () {
      var cut = cutList(who, which); doCut(who, which);
      l.body.innerHTML = receipt(A.BY[who].name, which, cut); FB2.iconize(l.body);
      ok.outerHTML = '<button class="btn primary" data-close>Listo</button>'; FB2.$$("[data-close]", l.el).forEach(function (x) { x.onclick = function () { l.close(); }; });
      done && done();
    };
  }

  window.FB2U = { authorize: authorize, personRoles: personRoles, rename: rename, changeEmail: changeEmail, remove: remove, deactivate: deactivate, activate: activate,
    closeSession: closeSession, closeAll: closeAll, removePhone: removePhone, lostPhone: lostPhone, limits: limits, cutList: cutList, doCut: doCut, receipt: receipt, phonesOf: phonesOf, emailOk: emailOk };
})();
