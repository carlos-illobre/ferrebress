/* Versión 2 · El aviso, en el celular (12 · pantalla 3). Lo que mandó la persona arriba, los datos plegados, y la
   conversación; abajo, a mano, escribir y (para quien atiende) «Estado». En el «…»: reabrir, «Igual al…», «Separar» y
   bajarlo. Se abre con ?n=<número>. */
(function () {
  "use strict";
  var A = window.FB2A, T = window.FB2T, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var Q = new URLSearchParams(location.search), F, t, from = Q.get("from") || "tickets";
  var cs = S["case"], n = +Q.get("n") || { merged: 55, "old-media": 47, author: 49 }[cs] || (T.attend ? 58 : T.mine()[0] && T.mine()[0].n) || 58;
  if (cs === "from-error" || Q.get("err")) { var e = A.ERRORS.filter(function (x) { return x.code === Q.get("err"); })[0] || A.ERRORS[0]; t = T.fromError(e); from = "unreported-errors"; }
  t = t || T.BYN[n];
  var mineT = t.by === A.ME;
  if (mineT) t.unread = false;
  if (T.attend && !mineT && t.state === "new" && !t.code) { t.state = "seen"; T.msgsOf(t).push({ who: A.ME, when: "Hoy " + A.t("12:14"), state: "seen" }); }

  FB2.screen({
    id: "ticket", part: "more", tab: from, title: "El aviso " + t.n, phoneTitle: "El " + t.n, icon: "person-feedback", noTabs: true, dock: true, back: from,
    cases: [["conflict", "Otro lo cambió"], ["merged", "Unido a otro"], ["old-media", "Sin captura"], ["from-error", "Desde un error"], ["author", "Quien lo mandó"]],
    render: function (f) { F = f; build(); }
  });

  function build() {
    var s = T.stateOf(t), closed = s.state === "done" || s.state === "no";
    F.actions.innerHTML = (T.attend || (mineT && closed) ? '<button class="p-ib" data-a="more" aria-label="Más opciones">' + icon("more-horizontal") + "</button>" : "");
    FB2.iconize(F.actions);
    var mo = F.actions.querySelector("[data-a=more]"); if (mo) mo.onclick = function () { moreMenu(mo); };
    var canW = mineT || T.attend;
    F.dock.innerHTML = (canW ? '<div class="pk-comp"><div class="input touch" style="flex:1"><input id="msg" placeholder="Escribí un mensaje" autocomplete="off"></div><button class="btn primary icon lg" data-a="send" aria-label="Mandar" data-net>' + icon("send") + "</button></div>" : "") +
      (T.attend && !t.same ? '<button class="btn lg" data-a="state" data-net>' + icon("arrow-swap") + "Estado: " + A.STATES[t.state][0] + "</button>" : mineT && closed && !t.same ? '<button class="btn lg" data-a="reopen" data-net>' + icon("arrow-counterclockwise") + "Reabrir</button>" : "");
    FB2.iconize(F.dock);
    var sd = F.dock.querySelector("[data-a=send]"); if (sd) sd.onclick = function () { var i = F.dock.querySelector("#msg"); if (!i.value.trim()) { i.focus(); return; } T.sendMsg(t, i.value.trim()); i.value = ""; draw(); };
    var st = F.dock.querySelector("[data-a=state]"); if (st) st.onclick = stateSheet;
    var ro = F.dock.querySelector("[data-a=reopen]"); if (ro) ro.onclick = function () { T.reopen(t, build); };
    draw();
  }
  function stateSheet() {
    var l = FB2.sheet({ title: "Pasarlo a", body: '<div class="pk-states">' + ["seen", "plan", "done", "no"].map(function (x) { return '<button class="p-row" data-st="' + x + '"' + (t.state === x ? " disabled" : "") + ">" + icon(A.STATES[x][2]) + '<span class="grow">' + A.STATES[x][0] + (x === "done" ? " · pide la versión" : x === "no" ? " · pide el motivo" : "") + "</span>" + (t.state === x ? icon("checkmark") : "") + "</button>"; }).join("") + "</div>" });
    FB2.$$("[data-st]", l.el).forEach(function (b) { b.onclick = function () { l.close(); T.setState(t, b.dataset.st, build); }; });
  }
  function moreMenu(anchor) {
    var s = T.stateOf(t), closed = s.state === "done" || s.state === "no", items = [];
    if (closed && !t.same) items.push({ label: "Reabrir", icon: "arrow-counterclockwise", act: function () { T.reopen(t, build); } });
    if (T.attend) {
      if (t.same) items.push({ label: "Separar del " + t.same, icon: "arrow-split", act: function () { T.separate(t, build); } });
      else items.push({ label: "Igual al…", icon: "merge", disabled: !!t.merged, why: t.merged ? "Tiene unidos" : "", act: function () { T.sameAs(t, build); } });
      items.push({ label: "Bajarlo en un archivo", icon: "arrow-download", act: function () { T.download([t], build); } });
    }
    FB2.menu(anchor, items);
  }
  function draw() {
    var s = T.stateOf(t), main = t.same ? T.BYN[t.same] : null, off = FB2.offline();
    var html = '<div class="pk' + (off ? " net-gray" : "") + '"><div class="pk-tags">' + T.kind(t, true) + T.blocks(t) + T.tag(t) + (t.merged ? '<span class="tag">' + icon("merge") + t.merged + " unido</span>" : "") + "</div>" +
      '<p class="pk-txt">' + esc(t.text) + "</p>" + (s.state === "no" && s.reason ? '<p class="hint">No se hace: ' + esc(s.reason) + "</p>" : "") +
      (main ? '<div class="pk-same">' + icon("merge") + '<span class="grow">Igual al ' + main.n + ": sigue en ese</span>" + A.ticketTag(main) + "</div>" : "");
    if (t.oldMedia) html += '<p class="pk-gone">' + icon("image-off", "ic-16") + "Ya no se guardan la captura ni las fotos.</p>";
    else if (t.shot || t.photos) html += '<div class="pk-media">' + (t.shot ? '<button data-a="zoom">' + FB2.shotMock() + "</button>" : "") + Array.from({ length: t.photos || 0 }).map(function () { return '<button data-a="zoom"><span class="nt-ph" style="display:block;width:100px;height:100px"></span></button>'; }).join("") + "</div>";
    if (t.steps && !t.oldMedia) html += '<details class="pk-det"><summary>Qué pasos van</summary><ol class="nt-steps"><li>Agregó «Taladro percutor 13 mm»</li><li>Cobrar → Débito</li><li>Tocó «Cuotas»: gris</li></ol></details>';
    html += '<details class="pk-det"><summary>Datos · ' + esc(T.nameOf(t.by)) + ", " + esc(A.tx(t.when).toLowerCase()) + '</summary><dl class="pk-dl"><dt>Versión</dt><dd>' + esc(t.version) + "</dd><dt>Dispositivo</dt><dd>" + esc(t.device) + "</dd><dt>Pantalla</dt><dd>" + esc(t.screen) + "</dd></dl></details>";
    html += '<div class="pk-thread"><div class="tk-ev">' + icon("send", "ic-16") + "<span><b>" + esc(T.nameOf(t.by)) + "</b> lo mandó · " + esc(A.tx(t.when)) + "</span></div>" + T.msgsOf(main || t).map(function (m) { return T.event(m, t); }).join("") + "</div></div>";
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$$("[data-a=zoom]", F.page).forEach(function (b) { b.onclick = function () { FB2.sheet({ title: b.querySelector(".shot") ? "La captura" : "La foto", full: true, back: true, body: b.querySelector(".shot") ? FB2.shotMock(true) : '<span class="nt-ph" style="display:block;width:100%;height:420px"></span>' }); }; });
  }
})();
