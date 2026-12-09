/* Versión 2 · El aviso, en la computadora (12 · pantalla 3). A la izquierda lo que mandó la persona (el texto, la
   captura, las fotos y los pasos) y debajo la conversación: mensajes y cambios de estado en orden, con quién y cuándo.
   A la derecha los datos y, para quien atiende, el estado. Letras fijas: E escribir · S estado; Esc vuelve a la lista.
   En el «…»: reabrir, «Igual al…», «Separar» y bajarlo en un archivo. Se abre con ?n=<número>. */
(function () {
  "use strict";
  var A = window.FB2A, T = window.FB2T, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var Q = new URLSearchParams(location.search), F, t, from = Q.get("from") || "tickets";
  var cs = S["case"], n = +Q.get("n") || { merged: 55, "old-media": 47, author: 49 }[cs] || (T.attend ? 58 : T.mine()[0] && T.mine()[0].n) || 58;
  if (cs === "from-error" || Q.get("err")) { var e = A.ERRORS.filter(function (x) { return x.code === Q.get("err"); })[0] || A.ERRORS[0]; t = T.fromError(e); from = "unreported-errors"; }
  t = t || T.BYN[n];
  var mineT = t.by === A.ME;
  if (mineT) t.unread = false;
  /* Quien atiende y lo abre «Nuevo» lo deja «Visto» (R6.3) */
  if (T.attend && !mineT && t.state === "new" && !t.code) { t.state = "seen"; T.msgsOf(t).push({ who: A.ME, when: "Hoy " + A.t("12:14"), state: "seen" }); }

  FB2.screen({
    id: "ticket", part: "more", tab: from === "tickets" ? "tickets" : from, title: "El aviso " + t.n, icon: "person-feedback", crumb: "Más › Mejoras y errores › " + t.n,
    tabs: A.ticketsTabs(),
    cases: [["conflict", "Otro lo cambió mientras tanto"], ["merged", "Unido a otro (el 55)"], ["old-media", "Sin la captura ni las fotos"], ["from-error", "Armado desde un error"], ["author", "Visto por quien lo mandó"]],
    render: function (f) { F = f; build(); }, onKey: onKey
  });
  FB2A_wireAvisar();

  function canWrite() { return mineT || T.attend; }
  function build() {
    var s = T.stateOf(t), closed = s.state === "done" || s.state === "no";
    F.actions.innerHTML = '<button class="btn subtle" data-a="back">' + icon("arrow-left") + (from === "all-tickets" ? "Todos" : from === "unreported-errors" ? "Errores sin aviso" : "Mis avisos") + "</button>" +
      (T.attend || (mineT && closed) ? '<button class="btn subtle icon" data-dots="page" data-a="more" aria-label="Más opciones (Alt + .)">' + icon("more-horizontal") + "</button>" : "") +
      (T.attend && !t.same ? '<button class="btn primary" data-key="S" data-a="state" data-net>' + icon("arrow-swap") + "Cambiar el estado</button>" : mineT && closed && !t.same ? '<button class="btn primary" data-a="reopen" data-net>' + icon("arrow-counterclockwise") + "Reabrir</button>" : "");
    FB2.iconize(F.actions);
    F.actions.querySelector("[data-a=back]").onclick = back;
    var st = F.actions.querySelector("[data-a=state]"); if (st) st.onclick = function () { stateMenu(st); };
    var ro = F.actions.querySelector("[data-a=reopen]"); if (ro) ro.onclick = function () { T.reopen(t, build); };
    var mo = F.actions.querySelector("[data-a=more]"); if (mo) mo.onclick = function () { moreMenu(mo); };
    draw();
  }
  function stateMenu(anchor) {
    FB2.menu(anchor, [{ head: "Ahora: " + A.STATES[t.state][0] }].concat([["seen", "S"], ["plan", "P"], ["done", "R"], ["no", "N"]].map(function (x) {
      return { label: A.STATES[x[0]][0] + (x[0] === "done" ? "…" : x[0] === "no" ? "…" : ""), icon: A.STATES[x[0]][2], key: x[1], disabled: t.state === x[0], why: t.state === x[0] ? "Ya está así" : "", act: function () { T.setState(t, x[0], build); } };
    })));
  }
  function moreMenu(anchor) {
    var s = T.stateOf(t), closed = s.state === "done" || s.state === "no", items = [];
    if (closed && !t.same) items.push({ label: "Reabrir…", icon: "arrow-counterclockwise", key: "A", act: function () { T.reopen(t, build); } });
    if (T.attend) {
      if (t.same) items.push({ label: "Separar del " + t.same, icon: "arrow-split", key: "P", act: function () { T.separate(t, build); } });
      else items.push({ label: "Igual al…", icon: "merge", key: "I", disabled: !!t.merged, why: t.merged ? "Tiene avisos unidos: unilos a otro primero" : "", act: function () { T.sameAs(t, build); } });
      items.push({ sep: true }, { label: "Bajarlo en un archivo", icon: "arrow-download", key: "B", act: function () { T.download([t], build); } });
    }
    FB2.menu(anchor, items);
  }

  function draw() {
    var s = T.stateOf(t), main = t.same ? T.BYN[t.same] : null, off = FB2.offline();
    var steps = ["Vender: agregó «Taladro percutor 13 mm»", "Tocó «Cobrar»", "Eligió «Débito»", "Tocó «Cuotas»: quedó gris", "Tocó «Avisar»"];
    var html = '<div class="tkd' + (off ? " net-gray" : "") + '"><section class="card tkd-main scroll-thin">';
    html += '<header class="tkd-h"><span class="tkd-n">' + t.n + '</span><div class="grow"><div class="tkd-tags">' + T.kind(t) + T.blocks(t) + T.tag(t) + (t.merged ? '<span class="tag">' + icon("merge") + t.merged + " unido · de " + (t.n === 47 ? "Lucía" : "Tomás") + "</span>" : "") + "</div>" +
      '<p class="tkd-txt">' + esc(t.text) + "</p>" + (t.code ? '<p class="hint">Armado desde el error ' + esc(t.code) + " · si vuelve a pasar, se cuenta acá</p>" : "") + "</div></header>";
    if (main) html += '<div class="tkd-same">' + icon("merge", "ic-24") + '<div class="grow"><b>Igual al ' + main.n + "</b><span>" + (mineT ? "Lo tuyo sigue en ese: ves su estado y lo que contesta quien atiende." : "Muestra el estado del " + main.n + ". Lo que dice el otro no se ve acá.") + "</span></div>" + A.ticketTag(main) + (T.attend ? '<button class="btn subtle" data-a="split" data-net>' + icon("arrow-split") + "Separar</button>" : "") + "</div>";
    if (t.oldMedia) html += '<div class="tkd-gone">' + icon("image-off") + "Ya no se guardan la captura ni las fotos: se borran a los 90 días de terminado. El texto y los mensajes quedan.</div>";
    else if (t.shot || t.photos) html += '<div class="tkd-media">' + (t.shot ? '<button class="tkd-shot" data-a="zoom">' + FB2.shotMock(true) + "<span>La captura, ya tapada</span></button>" : "") +
      Array.from({ length: t.photos || 0 }).map(function (_, i) { return '<button class="tkd-ph" data-a="zoom" aria-label="Agrandar la foto ' + (i + 1) + '"><span class="nt-ph" style="width:120px;height:120px"></span><span>Foto ' + (i + 1) + "</span></button>"; }).join("") + "</div>";
    if (t.steps && !t.oldMedia) html += '<details class="tkd-steps"><summary>' + icon("text-bullet-list-square", "ic-16") + "Qué pasos van (" + steps.length + ')</summary><ol class="nt-steps">' + steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></details>";
    html += '<h3 class="tkd-th">La conversación</h3><div class="tkd-thread">' + '<div class="tk-ev">' + icon("send", "ic-16") + "<span><b>" + esc(T.nameOf(t.by)) + "</b> lo mandó · " + esc(A.tx(t.when)) + "</span></div>" + T.msgsOf(main || t).concat(main ? [] : []).map(function (m) { return T.event(m, t); }).join("") + "</div>";
    if (canWrite()) html += '<div class="tkd-comp"><div class="input" data-key="E" style="flex:1;height:auto;min-height:40px;padding:6px 10px"><textarea id="msg" rows="1" placeholder="' + (mineT ? "Escribile a quien lo atiende" : "Escribile a " + esc(A.nm(t.by))) + '" style="border:0;outline:0;width:100%;resize:none;font:inherit"></textarea></div><button class="btn primary" data-a="send" data-net>' + icon("send") + "Mandar</button></div>";
    html += "</section>";
    html += '<aside class="card tkd-side"><div class="card-h"><h3>Datos</h3></div><dl class="tkd-dl">' +
      [["Lo mandó", (A.BY[t.by] ? A.avatar(A.BY[t.by], "sm") + " " : "") + esc(T.nameOf(t.by))], ["Cuándo", esc(A.tx(t.when))], ["Versión", esc(t.version)], ["Dispositivo", esc(t.device)], ["Pantalla", esc(t.screen)], ["Estado", T.tag(t) + (s.state === "no" && s.reason ? '<span class="hint" style="display:block;margin-top:4px">' + esc(s.reason) + "</span>" : "")]].map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("") + "</dl>" +
      (T.attend && !t.same ? '<div class="tkd-states"><span class="hint">Pasarlo a</span>' + ["seen", "plan", "done", "no"].map(function (x) { return '<button class="tkd-st" data-st="' + x + '" aria-pressed="' + (t.state === x) + '" data-net>' + icon(A.STATES[x][2], "ic-16") + A.STATES[x][0] + "</button>"; }).join("") + "</div>" : "") +
      (T.attend ? '<div class="tkd-foot"><button class="btn" data-a="dl" data-net>' + icon("arrow-download") + "Bajarlo en un archivo</button><span class=\"hint\">Para quien programa. Queda «En el plan».</span></div>" : "") + "</aside></div>";
    F.page.innerHTML = html; FB2.iconize(F.page);
    var th = F.page.querySelector(".tkd-main"); th.scrollTop = th.scrollHeight;
    var sd = F.page.querySelector("[data-a=send]"); if (sd) sd.onclick = function () { var v = F.page.querySelector("#msg").value.trim(); if (!v) { F.page.querySelector("#msg").focus(); return; } T.sendMsg(t, v); draw(); FB2.toast("Mensaje mandado.", { kind: "info", icon: "send" }); };
    var ta = F.page.querySelector("#msg"); if (ta) ta.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sd.click(); } };
    FB2.$$("[data-st]", F.page).forEach(function (b) { b.onclick = function () { if (b.dataset.st !== t.state) T.setState(t, b.dataset.st, build); }; });
    var sp = F.page.querySelector("[data-a=split]"); if (sp) sp.onclick = function () { T.separate(t, build); };
    var dl = F.page.querySelector("[data-a=dl]"); if (dl) dl.onclick = function () { T.download([t], build); };
    FB2.$$("[data-a=zoom]", F.page).forEach(function (b) { b.onclick = function () { FB2.dialog({ title: b.querySelector(".shot") ? "La captura" : "La foto", body: b.querySelector(".shot") ? '<div style="width:720px">' + FB2.shotMock(true) + "</div>" : '<span class="nt-ph" style="display:block;width:560px;height:400px"></span>', foot: '<button class="btn primary" data-close>Cerrar</button>' }); }; });
  }
  function back() { FB2.go(from); }
  function onKey(e) { if (e.key === "Escape") { back(); return true; } return false; }
})();
