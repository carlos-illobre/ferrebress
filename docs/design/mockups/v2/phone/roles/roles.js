/* Versión 2 · Más → Usuarios → Roles, en el celular (02 · pantalla 2). La lista, con el buscador y «Nuevo rol» en una
   fila, y cada rol con sus dos números en grande. El rol se arma a pantalla completa: el título, la fila fija con
   «Borrar», «Duplicar» y «Guardar» donde iba «Nuevo rol», y los tres pasos; en «Información del rol», un resumen
   con permisos y personas que lleva a su paso. Sin vista previa. Se vuelve con el atrás. */
(function () {
  "use strict";
  var A = window.FB2A, R = window.FB2R, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var F, q = "";

  FB2.screen({
    id: "roles", part: "more", tab: "roles", title: "Roles", icon: "lock-closed", perm: "Administrar roles", permWhat: "Roles",
    tabs: A.usersTabs(),
    cases: [["seller-role", "El rol Vendedor"], ["new", "Rol nuevo"], ["super", "Superadministrador"]],
    render: function (f) { F = f; build(); }
  });

  function build() {
    if (FB2.offline()) F.page.classList.add("net-gray");
    F.page.innerHTML = '<div class="pr-find"><div class="input touch">' + icon("search") + '<input id="q" placeholder="Buscar un rol" autocomplete="off"></div><button class="btn touch primary" data-a="new" data-net>' + icon("add") + "Nuevo rol</button></div><div class=\"pr-list\"></div>";
    FB2.iconize(F.page);
    var qi = FB2.$("#q"); qi.oninput = function () { q = qi.value; draw(); };
    FB2.$("[data-a=new]").onclick = function () { edit(R.draft(null)); };
    draw();
    if (S["case"] === "seller-role") edit(R.draft(A.ROLE.seller)); if (S["case"] === "new") edit(R.draft(null)); if (S["case"] === "super") edit(R.draft(A.ROLE.super));
  }
  function draw() {
    var rs = R.search(q), box = F.page.querySelector(".pr-list");
    if (!rs.length) { box.innerHTML = '<div class="empty"><div class="art">' + icon("search") + "</div><h3>Ningún rol</h3><button class=\"btn touch\" data-a=\"create\">" + icon("add") + "Crear «" + esc(q) + "»</button></div>"; FB2.iconize(box);
      box.querySelector("[data-a=create]").onclick = function () { var d = R.draft(null); d.name = q; edit(d); }; return; }
    box.innerHTML = rs.map(function (r) {
      var hs = A.holders(r.id), w = R.why(r, q);
      return '<button class="pr-card" data-r="' + r.id + '"><span class="pr-h"><span class="pr-ic' + (r.id === "super" ? " super" : "") + '">' + icon(r.icon) + '</span><span class="pr-t"><b>' + esc(r.name) + "</b>" + (w ? '<span class="pr-why">' + esc(w) + "</span>" : "<span>" + esc(r.desc) + "</span>") + "</span>" + icon("chevron-right", "ic-16") + "</span>" +
        '<span class="pr-nums"><span><b>' + r.perms.length + "</b>permisos</span><span><b>" + hs.length + "</b>" + (hs.length === 1 ? "persona" : "personas") + '<span class="pr-av">' + hs.slice(0, 2).map(function (p) { return A.avatar(p, "sm"); }).join("") + "</span></span></span></button>";
    }).join("");
    FB2.iconize(box);
    FB2.$$("[data-r]", box).forEach(function (b) { b.onclick = function () { edit(R.draft(A.ROLE[b.dataset.r])); }; });
  }

  /* ---------------- El rol, a pantalla completa ---------------- */
  function edit(d) {
    var isNew = !d.id, open = {};
    A.GROUPS.forEach(function (g) { if (R.groupCount(d, g)) open[g.id] = true; }); if (isNew && !Object.keys(open).length) open[A.GROUPS[0].id] = true;
    var l = FB2.sheet({ title: isNew ? "Rol nuevo" : d.orig.name, full: true, back: true, body: "" });
    l.el.classList.add("pr-ed");
    var bk = l.el.querySelector("[data-close]"); var bkNew = bk.cloneNode(true); bk.replaceWith(bkNew);
    bkNew.onclick = leave;
    var head = l.el.querySelector(".sheet-h"); head.insertAdjacentHTML("afterend", '<div class="pr-online">' + (FB2.offline() ? '<span class="dot warn"></span>Sin conexión' : '<span class="dot"></span>En línea') + '</div><div class="pr-bar"><button class="btn touch" data-a="del"' + (isNew ? " disabled" : "") + ">" + icon("delete") + 'Borrar</button><button class="btn touch" data-a="dup"' + (isNew ? " disabled" : "") + ">" + icon("copy") + 'Duplicar</button><button class="btn touch primary" data-a="save" data-net disabled>' + icon("checkmark") + (isNew ? "Crear" : "Guardar") + "</button></div>");
    FB2.iconize(l.el);
    function leave() {
      if (!R.dirty(d)) { l.close(); return; }
      FB2.confirm({ title: "¿Descartar los cambios del rol?", icon: "warning", text: "Todavía no se guardaron.", ok: "Descartar", cancel: "Seguir editando", danger: true }).then(function (ok) { if (ok) l.close(); });
    }
    function render() {
      var n = Object.keys(d.perms).length, np = Object.keys(d.people).length;
      var html = '<div class="msgbar bad" data-prob hidden>' + icon("error-circle") + '<span class="grow"></span></div>' +
        '<section class="pr-step" id="ps-1"><h3><span class="re-n">1</span>Información del rol</h3><div class="field"><label for="rn">Nombre</label><div class="input touch"><input id="rn" maxlength="40" placeholder="Nombre"></div></div>' +
        '<div class="field"><label for="rd">Descripción</label><div class="input touch" style="height:auto;padding:10px 14px"><textarea id="rd" rows="2" maxlength="200" style="border:0;outline:0;width:100%;resize:none;background:transparent;font-size:16px" placeholder="Para quién es"></textarea></div><span class="hint" style="text-align:right" data-cnt></span></div>' +
        '<div class="pr-sum"><button data-to="ps-2"><b>' + n + "</b><span>permisos</span></button><button data-to=\"ps-3\"><b>" + np + "</b><span>" + (np === 1 ? "persona" : "personas") + "</span></button></div></section>" +
        '<section class="pr-step" id="ps-2"><h3><span class="re-n">2</span>Asignar permisos</h3>' + A.GROUPS.map(function (g) {
          var c = R.groupCount(d, g);
          return '<div class="pr-g' + (open[g.id] ? " open" : "") + '" data-g="' + g.id + '"><button class="pr-gh">' + icon(g.icon) + '<span class="grow"><b>' + g.name + '</b></span><span class="re-gc' + (c ? " on" : "") + '">' + c + " de " + g.perms.length + "</span>" + icon("chevron-down", "ic-16 re-chev") + "</button><div class=\"pr-gb\">" +
            g.perms.map(function (p) { var on = !!d.perms[p[0]], lk = R.locked(d, p[0]); return '<label class="pr-p' + (lk ? " locked" : "") + '"><span class="pr-pi">' + icon(p[2]) + '</span><span class="grow"><b>' + esc(p[0]) + "</b>" + (lk ? '<span class="re-lock">' + icon("lock-closed", "ic-16") + esc(lk) + "</span>" : "") + '</span><span class="switch"><input type="checkbox" data-p="' + esc(p[0]) + '"' + (on ? " checked" : "") + (lk ? " disabled" : "") + "></span></label>"; }).join("") + "</div></div>";
        }).join("") + "</section>" +
        '<section class="pr-step" id="ps-3"><h3><span class="re-n">3</span>Quiénes lo tienen</h3><div class="p-list">' + A.PEOPLE.filter(function (p) { return !p.inactive; }).map(function (p) {
          var on = !!d.people[p.id], lk = R.personLock(d, p);
          return '<label class="p-row">' + A.avatar(p) + '<span class="grow"><span class="t1">' + esc(p.name) + (p.me ? " (vos)" : "") + '</span>' + (lk ? '<span class="t2" style="color:var(--warn-fg);white-space:normal">' + esc(lk) + "</span>" : "") + '</span><span class="switch"><input type="checkbox" data-person="' + p.id + '"' + (on ? " checked" : "") + (lk ? " disabled" : "") + "></span></label>";
        }).join("") + "</div></section>";
      var st = l.body.scrollTop; l.body.innerHTML = html; FB2.iconize(l.body); l.body.scrollTop = st;
      var rn = l.body.querySelector("#rn"), rd = l.body.querySelector("#rd"); rn.value = d.name; rd.value = d.desc; l.body.querySelector("[data-cnt]").textContent = d.desc.length + "/200";
      rn.oninput = function () { d.name = rn.value; state(); }; rd.oninput = function () { d.desc = rd.value; l.body.querySelector("[data-cnt]").textContent = d.desc.length + "/200"; state(); };
      FB2.$$(".pr-gh", l.body).forEach(function (b) { b.onclick = function () { var g = b.parentNode.dataset.g; open[g] = !open[g]; b.parentNode.classList.toggle("open", !!open[g]); }; });
      FB2.$$("[data-p]", l.body).forEach(function (c) { c.onchange = function () { R.toggle(d, c.dataset.p); render(); state(); }; });
      FB2.$$("[data-person]", l.body).forEach(function (c) { c.onchange = function () { if (c.checked) d.people[c.dataset.person] = true; else delete d.people[c.dataset.person]; render(); state(); }; });
      FB2.$$("[data-to]", l.body).forEach(function (b) { b.onclick = function () { l.body.querySelector("#" + b.dataset.to).scrollIntoView({ behavior: "smooth" }); }; });
    }
    function state() { l.el.querySelector("[data-a=save]").disabled = !R.dirty(d) && !!d.id; }
    render(); state();
    var r = d.id ? A.ROLE[d.id] : null;
    l.el.querySelector("[data-a=del]").onclick = function () { var why = R.canDelete(r); if (why) { FB2.toast(why + ".", { kind: "info", icon: "lock-closed" }); return; } var i = R.remove(r); l.close(); draw(); FB2.toast("Rol borrado.", { undo: function () { R.restore(r, i); draw(); } }); };
    l.el.querySelector("[data-a=dup]").onclick = function () { l.close(); edit(R.duplicate(r)); };
    l.el.querySelector("[data-a=save]").onclick = function () {
      var pr = R.problem(d); if (pr) { var m = l.body.querySelector("[data-prob]"); m.hidden = false; m.querySelector(".grow").textContent = pr[1]; l.body.scrollTop = 0; return; }
      var b = this; (R.givesAccess(d) ? A.reauth : function (f) { f(); })(function () { FB2.busy(b, { ms: 600 }).then(function () { var x = R.save(d); FB2.toast("Guardado «" + esc(x.name) + "»."); l.el.querySelector(".sheet-h h2").textContent = x.name; state(); draw(); }); });
    };
  }
})();
