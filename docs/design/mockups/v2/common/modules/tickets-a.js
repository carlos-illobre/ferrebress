/* Versión 2 · Bloque A · Mejoras y errores (12): lo que comparten las cuatro pantallas en el celular y en la
   computadora. Los mensajes de cada aviso, los avisos propios, y lo que se hace con uno: cambiar el estado («Resuelto»
   pide la versión, «No se hace» el motivo; si otro lo cambió mientras tanto no se guarda, R6.8), reabrir con un
   mensaje (R6.4), «Igual al…» y «Separar» (R6.6, R6.7), bajar en un archivo (R8), cambiar o descartar uno sin mandar
   (R4.2) y «Pasar a aviso» un error (R5.3). Expone window.FB2T. Necesita people.js. */
(function () {
  "use strict";
  var A = window.FB2A, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var D = document.documentElement.dataset.device === "desktop", ME = A.ME, VERSION = "2.14.1";

  /* Más avisos propios, para que «Mis avisos» de cada una tenga de todo */
  A.TICKETS.push(
    { n: 54, kind: "bad", by: "lf", state: "seen", when: "Ayer 8:31", text: "Al imprimir el remito sale cortado del lado derecho: no se ve el total.", blocks: true, screen: "Vender → Remito", version: "2.14.0", device: "Compu del mostrador · Chrome en Windows", shot: true, photos: 2 },
    { n: 50, kind: "bad", by: "lf", state: "plan", when: "19/11", text: "Las listas con coma decimal suben con los precios mal.", screen: "Catálogo → Listas", version: "2.13.0", device: "Compu del mostrador", same: 47 },
    { n: 46, kind: "idea", by: "mp", state: "seen", when: "15/11", text: "Que el buscador de Vender encuentre «tarugo» aunque escriba «taruguito».", screen: "Vender", version: "2.13.0", device: "Samsung A15 de Marcos" }
  );
  A.TICKETS.sort(function (a, b) { return b.n - a.n; });
  var BYN = {}; A.TICKETS.forEach(function (t) { BYN[t.n] = t; });
  BYN[47].merged = 1;

  var MSGS = {
    58: [],
    57: [{ who: "hb", when: "Ayer 17:41", state: "seen" }, { who: "hb", when: "Ayer 18:02", text: "¿Lo querés en la pantalla de Ventas del día o en el cierre de caja?" }, { who: "lf", when: "Ayer 18:10", text: "En Ventas del día: al cerrar miro esa pantalla con el posnet al lado." }, { who: "hb", when: "Hoy 9:14", state: "plan" }, { who: "hb", when: "Hoy 9:15", text: "Va en la próxima versión." }],
    56: [{ who: "lf", when: "Ayer 10:30", state: "seen" }, { who: "lf", when: "Ayer 10:32", text: "Lo pude repetir: pasa si el segundo escaneo llega antes de medio segundo." }, { who: "lf", when: "Ayer 10:40", same: 55 }],
    54: [{ who: "hb", when: "Ayer 9:02", state: "seen" }],
    52: [{ who: "hb", when: "29/11 10:00", state: "plan" }, { who: "hb", when: "5/12 16:20", state: "done", version: "2.14.0" }, { who: "hb", when: "5/12 16:21", text: "Listo: el vuelto ahora se ve en grande y en verde." }],
    50: [{ who: "hb", when: "20/11 9:10", same: 47 }],
    49: [{ who: "lf", when: "22/11 11:00", state: "no", reason: "Ya está: Alt + L elige el cliente sin el mouse." }],
    47: [{ who: "hb", when: "19/11 8:50", state: "plan" }, { who: "hb", when: "20/11 9:10", text: "Se unió el 50, de Lucía: es lo mismo." }],
    46: [{ who: "lf", when: "16/11 9:00", state: "seen" }],
    44: [{ who: "lf", when: "3/11", state: "done", version: "2.12.0" }],
    55: []
  };
  var attend = FB2.can("Atender mejoras y errores");
  function mine() { return A.UNSENT.filter(function (u) { return u.by === ME; }).concat(A.TICKETS.filter(function (t) { return t.by === ME; })); }
  /* Lo que tiene algo sin ver va primero (R7.2) */
  function mineSorted() { var m = mine(); return m.filter(function (t) { return t.state === "unsent"; }).concat(m.filter(function (t) { return t.unread && t.state !== "unsent"; }), m.filter(function (t) { return !t.unread && t.state !== "unsent"; })); }
  function stateOf(t) { return t.same ? BYN[t.same] : t; }
  function tag(t) {
    if (t.state === "unsent") return '<span class="tag warn">' + icon("cloud-off") + "Sin mandar</span>";
    var s = stateOf(t), html = A.ticketTag(s);
    if (s.state === "no" && s.reason && D) html = '<span class="tag" title="' + esc(s.reason) + '">' + icon("dismiss-circle") + "No se hace</span>";
    return html;
  }
  function msgsOf(t) { return MSGS[t.n] || (MSGS[t.n] = []); }
  function nameOf(id) { return id === ME ? "Vos" : A.nm(id); }

  /* Cambiar el estado (R6.3) */
  function setState(t, st, done) {
    if (S["case"] === "conflict" && !t._conflicted) {
      t._conflicted = true; var by = "hb";
      t.state = "done"; t.version_done = "2.14.0"; msgsOf(t).push({ who: by, when: "Hoy " + A.t("12:13"), state: "done", version: "2.14.0" });
      FB2.dialog({ title: "Otro lo cambió mientras tanto", icon: "warning", body: "<p>" + esc(A.nm(by)) + " lo pasó a «Resuelto en 2.14.0» hace un momento. Tu cambio no se guardó" + (D ? ": mirá cómo quedó y decidí de nuevo. Los mensajes de los dos quedan." : ".") + "</p>", foot: '<button class="btn primary" data-close>Ver cómo quedó</button>', onClose: done });
      return;
    }
    function apply(extra) { t.state = st; Object.assign(t, extra || {}); t.unread = false; msgsOf(t).push(Object.assign({ who: ME, when: "Hoy " + A.t("12:14"), state: st }, extra && extra.version_done ? { version: extra.version_done } : {}, extra && extra.reason ? { reason: extra.reason } : {})); FB2.toast("Quedó «" + A.STATES[st][0] + "».", { kind: "info", icon: A.STATES[st][2] }); done && done(); }
    if (st === "done") {
      var l = FB2.dialog({ title: "¿En qué versión se resolvió?", icon: "checkmark-circle", body: '<div class="field"><label for="ver">Versión</label><div class="input lg"><input id="ver" value="' + VERSION + '"></div><span class="hint">' + (D ? "Es la que está en uso. Si se resolvió en otra, escribila." : "La que está en uso.") + "</span></div>", foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Resuelto</button>' });
      var v = l.el.querySelector("#ver"); setTimeout(function () { v.select(); }, 40);
      l.el.querySelector("[data-ok]").onclick = function () { if (!v.value.trim()) { v.parentNode.classList.add("invalid"); return; } l.close(); apply({ version_done: v.value.trim() }); };
    } else if (st === "no") {
      var r = FB2.dialog({ title: "¿Por qué no se hace?", icon: "dismiss-circle", body: '<div class="field"><label for="why">El motivo</label><div class="input" style="height:auto;padding:8px 10px"><textarea id="why" rows="3" style="border:0;outline:0;width:100%;resize:none;font:inherit" placeholder="' + (D ? "Lo va a leer quien lo mandó" : "Lo lee quien lo mandó") + '"></textarea></div><span class="hint bad-txt" hidden>Falta el motivo.</span></div>', foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>No se hace</button>' });
      var w = r.el.querySelector("#why"); setTimeout(function () { w.focus(); }, 40);
      r.el.querySelector("[data-ok]").onclick = function () { if (!w.value.trim()) { r.el.querySelector(".bad-txt").hidden = false; w.parentNode.classList.add("invalid"); return; } r.close(); apply({ reason: w.value.trim() }); };
    } else apply();
  }
  /* Reabrir, con un mensaje obligatorio (R6.4) */
  function reopen(t, done) {
    var l = FB2.dialog({ title: "Reabrir el " + t.n, icon: "arrow-counterclockwise", body: '<p class="muted" style="margin-bottom:10px">' + (D ? "Vuelve a «Visto». Contá por qué: lo que tenía (la versión o el motivo) queda entre los mensajes." : "Vuelve a «Visto». Contá por qué.") + '</p><div class="input" style="height:auto;padding:8px 10px"><textarea id="rm" rows="3" style="border:0;outline:0;width:100%;resize:none;font:inherit" placeholder="Por qué lo reabrís"></textarea></div><span class="hint bad-txt" hidden style="color:var(--bad-fg)">Hace falta el mensaje.</span>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Reabrir</button>' });
    var m = l.el.querySelector("#rm"); setTimeout(function () { m.focus(); }, 40);
    l.el.querySelector("[data-ok]").onclick = function () {
      if (!m.value.trim()) { l.el.querySelector(".bad-txt").hidden = false; return; }
      msgsOf(t).push({ who: ME, when: "Hoy " + A.t("12:14"), text: m.value.trim() }, { who: ME, when: "Hoy " + A.t("12:14"), state: "seen", was: t.state === "done" ? "Resuelto en " + t.version_done : "No se hace: " + t.reason });
      t.state = "seen"; l.close(); FB2.toast("Reabierto.", { kind: "info", icon: "arrow-counterclockwise" }); done && done();
    };
  }
  /* «Igual al…»: por su número o buscándolo por el texto; solo a uno principal (R6.6) */
  function sameAs(t, done) {
    var q = "", pick = null;
    var l = FB2.dialog({ title: "El " + t.n + " es igual a…", icon: "merge", body: '<div class="input lg">' + icon("search") + '<input id="sq" placeholder="El número o una palabra del texto" autocomplete="off"></div><div class="tk-pick" data-list></div>', foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok disabled>Unir</button>' });
    var ok = l.el.querySelector("[data-ok]"), list = l.el.querySelector("[data-list]");
    function draw() {
      var c = A.TICKETS.filter(function (x) { return x !== t && !x.same && (!q || String(x.n) === q || x.text.toLowerCase().indexOf(q.toLowerCase()) >= 0); }).slice(0, 5);
      list.innerHTML = c.length ? c.map(function (x) { return '<button data-n="' + x.n + '" aria-pressed="' + (pick === x.n) + '"><b>' + x.n + "</b><span>" + esc(x.text) + "</span>" + A.ticketTag(x) + "</button>"; }).join("") : '<p class="hint" style="padding:8px">' + (BYN[q] && BYN[q].same ? "El " + q + " ya está unido al " + BYN[q].same + ": unilo a ese." : "Ninguno coincide.") + "</p>";
      FB2.iconize(list);
      FB2.$$("[data-n]", list).forEach(function (b) { b.onclick = function () { pick = +b.dataset.n; ok.disabled = false; draw(); }; });
    }
    var inp = l.el.querySelector("#sq"); inp.oninput = function () { q = inp.value.trim(); pick = null; ok.disabled = true; draw(); }; draw(); setTimeout(function () { inp.focus(); }, 40);
    ok.onclick = function () { t._was = t.state; t.same = pick; BYN[pick].merged = (BYN[pick].merged || 0) + 1; msgsOf(t).push({ who: ME, when: "Hoy " + A.t("12:14"), same: pick }); l.close(); FB2.toast("Unido al " + pick + ": su autor ve cómo sigue ese.", { kind: "info", icon: "merge" }); done && done(); };
  }
  function separate(t, done) { var p = BYN[t.same]; if (p) p.merged = Math.max(0, (p.merged || 1) - 1); msgsOf(t).push({ who: ME, when: "Hoy " + A.t("12:14"), split: t.same }); t.same = null; t.state = t._was || "seen"; FB2.toast("Separado: vuelve a «" + A.STATES[t.state][0] + "».", { kind: "info", icon: "arrow-split" }); done && done(); }
  /* Bajar en un archivo: quedan «En el plan» salvo los terminados (R8.2) */
  function download(ts, done) {
    var moved = 0, old = 0;
    ts.forEach(function (t) { if (t.state !== "done" && t.state !== "no" && !t.same) { if (t.state !== "plan") moved++; t.state = "plan"; } if (t.oldMedia) old++; });
    FB2.toast((ts.length === 1 ? "Bajado el " + ts[0].n : "Bajados " + ts.length + " avisos") + " en avisos-" + ts.map(function (t) { return t.n; }).join("-") + ".zip." + (moved ? " " + (moved === 1 ? "Quedó" : "Quedaron") + " «En el plan»." : "") + (old && D ? " " + old + " ya no tiene la captura: el archivo lo dice." : ""), { kind: "ok", icon: "arrow-download", ms: 5000 });
    done && done();
  }
  /* Uno sin mandar: cambiarlo o descartarlo hasta que sale (R4.2) */
  function editUnsent(u, done) {
    var l = FB2.sheet({ title: "Cambiar el aviso sin mandar", body: '<div class="input" style="height:auto;padding:8px 10px"><textarea id="ut" rows="4" style="border:0;outline:0;width:100%;resize:none;font:inherit">' + esc(u.text) + "</textarea></div>", foot: (D ? '<button class="btn" data-close>Cancelar</button>' : "") + '<button class="btn primary' + (D ? "" : " lg") + '"' + (D ? "" : ' style="flex:1"') + " data-ok>Guardar</button>" });
    l.el.querySelector("[data-ok]").onclick = function () { u.text = l.el.querySelector("#ut").value; l.close(); FB2.toast("Guardado: sale solo al volver la conexión.", { kind: "info", icon: "cloud-off" }); done && done(); };
  }
  function discardUnsent(u, done) {
    var i = A.UNSENT.indexOf(u); A.UNSENT.splice(i, 1); done && done();
    FB2.toast("Aviso sin mandar descartado.", { undo: function () { A.UNSENT.splice(i, 0, u); done && done(); } });
  }
  function sendMsg(t, txt) { msgsOf(t).push({ who: ME, when: "Hoy " + A.t("12:14"), text: txt }); }
  /* Un renglón del historial: mensaje o cambio de estado (R6.5) */
  function event(m, t) {
    var who = esc(nameOf(m.who)), when = esc(A.tx(m.when));
    if (m.text) return '<div class="tk-msg' + (m.who === ME ? " me" : "") + (m.who === t.by && m.who !== ME ? " author" : "") + '">' + (m.who === ME ? "" : A.avatar(A.BY[m.who] || { initials: "?", tone: 7 }, "sm")) + '<div class="tk-bub"><span class="tk-meta">' + who + " · " + when + "</span><p>" + esc(m.text) + "</p></div></div>";
    var txt = m.state ? "pasó a «" + A.STATES[m.state][0] + (m.version ? " en " + esc(m.version) : "") + "»" + (m.reason ? ": " + esc(m.reason) : "") + (m.was ? " · antes: " + esc(m.was) : "") : m.same ? "lo marcó «Igual al " + m.same + "»" : m.split ? "lo separó del " + m.split : "";
    return '<div class="tk-ev">' + icon(m.state ? A.STATES[m.state][2] : m.same ? "merge" : "arrow-split", "ic-16") + "<span><b>" + who + "</b> " + txt + " · " + when + "</span></div>";
  }
  function fromError(e) {
    var n = 59; var t = { n: n, kind: "bad", by: ME, state: "new", when: "Hoy " + A.t("12:14"), text: "Error " + e.code + " en " + e.screen + ": pasó " + e.times + " veces, la última " + A.tx(e.last).toLowerCase() + ".", screen: e.screen, version: e.version, device: "—", code: e.code, times: e.times };
    A.TICKETS.unshift(t); BYN[n] = t; MSGS[n] = []; A.ERRORS.splice(A.ERRORS.indexOf(e), 1);
    return t;
  }

  var css = document.createElement("style");
  css.textContent = ".tk-pick{display:grid;gap:4px;margin-top:10px;max-height:260px;overflow:auto}.tk-pick button{display:grid;grid-template-columns:36px 1fr auto;gap:8px;align-items:center;text-align:left;padding:8px 10px;border-radius:8px;border:1px solid var(--stroke-3);background:#fff}" +
    ".tk-pick button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}.tk-pick button[aria-pressed=true]{border-color:var(--brand-80);background:var(--brand-160)}" +
    ".tk-msg{display:flex;gap:8px;align-items:flex-end}.tk-msg.me{justify-content:flex-end}.tk-bub{max-width:78%;padding:8px 12px;border-radius:12px 12px 12px 4px;background:var(--surface-3)}" +
    ".tk-msg.me .tk-bub{background:var(--brand-160);border-radius:12px 12px 4px 12px}.tk-msg.author .tk-bub{background:#FFF4CE}.tk-meta{display:block;font-size:11px;color:var(--fg-3);margin-bottom:2px}.tk-bub p{margin:0;font-size:14px;line-height:20px}" +
    ".tk-ev{display:flex;gap:6px;align-items:center;justify-content:center;font-size:12px;color:var(--fg-3);padding:2px 0}.tk-ev .ic{flex:none}" +
    ".tk-kind{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:var(--fg-2)}.tk-kind.bad .ic{color:var(--bad)}.tk-kind.idea .ic{color:#C19C00}" +
    ".tk-block{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 6px;border-radius:4px;background:var(--bad-bg);color:var(--bad-fg);font-size:12px;font-weight:600;border:1px solid var(--bad-stroke)}.tk-block .ic{width:14px;height:14px}" +
    ".tk-dot{width:8px;height:8px;border-radius:50%;background:var(--brand-80);flex:none}";
  document.head.appendChild(css);
  function kind(t, short) { return '<span class="tk-kind ' + t.kind + '">' + icon(A.kindIcon(t.kind), "ic-16") + A.kindLabel(t.kind, short) + "</span>"; }
  function blocks(t) { return t.blocks ? '<span class="tk-block">' + icon("hand-right") + (D ? "Me frena el trabajo" : "Frena") + "</span>" : ""; }

  window.FB2T = { BYN: BYN, MSGS: MSGS, attend: attend, mine: mine, mineSorted: mineSorted, stateOf: stateOf, tag: tag, msgsOf: msgsOf, nameOf: nameOf, setState: setState, reopen: reopen, sameAs: sameAs, separate: separate,
    download: download, editUnsent: editUnsent, discardUnsent: discardUnsent, sendMsg: sendMsg, event: event, fromError: fromError, kind: kind, blocks: blocks, VERSION: VERSION };
})();
