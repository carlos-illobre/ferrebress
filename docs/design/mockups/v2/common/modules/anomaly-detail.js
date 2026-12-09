/* Versión 2 · El detalle de una anomalía (06 · R9; 15 · R11), igual en la computadora y en el celular.
   FB2.anomaly.html(a)                 el detalle (sin los botones de abajo)
   FB2.anomaly.wire(box, a, o)         lo hace andar: aceptar y rechazar en «Hecho sin conexión», el «…» del envío,
                                       «Marcar revisada» (una hoja corta con la nota y «Listo», R9.11), volver a abrir
                                       y lo que la resuelve (R9.10). o: { redraw(), close() }
   FB2.anomaly.actions(a)              los botones de abajo, según el estado y los permisos */
(function () {
  "use strict";
  var A = FB2.adm, icon = FB2.icon, esc = FB2.esc, S = FB2.S, DEV = FB2.device;
  var me = FB2.PEOPLE[S.who].name;
  var STATE = { open: ["Abierta", "warn", "circle"], reviewed: ["Revisada", "ok", "checkmark-circle"], closed: ["Cerrada sola", "", "dismiss-circle"] };
  var long = DEV === "desktop";

  function stateTag(a) { var s = STATE[a.state]; return '<span class="tag ' + s[1] + '">' + icon(s[2]) + s[0] + "</span>"; }
  function mine(a) { return a.shipment && a.shipment.person === me; }
  function left(a) { return a.shipment ? a.shipment.items.filter(function (i) { return !i.state || i.state === "failed"; }).length : 0; }

  function itemHtml(a, it, sel) {
    var own = mine(a), decided = it.state;
    return '<div class="an-item' + (sel ? " sel" : "") + (decided ? " done" : "") + '" data-item="' + it.id + '"' + (long ? " data-row" : "") + ">" +
      '<div class="an-ih">' + icon(it.icon, "ic-24") + '<div class="grow"><b>' + esc(it.what) + '</b><span class="hint">' + esc(it.detail) + "</span>" +
      '<span class="hint">Hecho ' + esc(it.at.toLowerCase()) + (it.unconfirmed ? ' · <span class="tag warn">' + icon("clock") + "Hora no confirmada</span>" : "") + "</span></div>" +
      (decided ? '<span class="tag ' + (it.state === "accepted" ? "ok" : it.state === "failed" ? "bad" : "") + '">' + icon(it.state === "accepted" ? "checkmark-circle" : it.state === "failed" ? "error-circle" : "dismiss-circle") + { accepted: "Aceptada", rejected: "Rechazada", failed: "No se pudo aplicar" }[it.state] + "</span>" : "") + "</div>" +
      '<div class="an-why">' + icon("info", "ic-16") + "<span><b>Por qué no pasó:</b> " + esc(it.why) + "</span></div>" +
      (it.sides ? '<div class="an-sides">' + it.sides.map(function (s, i) { return '<div class="an-side' + (i === 0 ? " mine" : "") + '"><span class="hint">' + esc(s[0]) + "</span><b>" + esc(s[2]) + '</b><span class="hint">' + esc(s[1]) + "</span></div>"; }).join('<span class="an-vs">contra</span>') + "</div>" : "") +
      (it.state === "failed" ? '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow">' + (long ? "Se aceptó, pero ya no se puede aplicar: la venta que corregía se anuló mientras tanto. Sigue abierta: rechazala o volvé a cargarla a mano." : "Ya no se puede aplicar: la venta se anuló.") + "</span></div>" : "") +
      (!decided || it.state === "failed" ? '<div class="an-ib">' + (own ? '<span class="hint">' + icon("lock-closed", "ic-16") + " Lo hiciste vos: lo decide otra persona con «Revisar las anomalías».</span>"
        : '<button class="btn' + (DEV === "phone" ? " touch" : "") + '" data-acc="' + it.id + '"' + (sel && long ? ' data-key="A"' : "") + (it.state === "failed" ? " disabled" : "") + " data-net>" + icon("checkmark") + 'Aceptar</button><button class="btn subtle danger' + (DEV === "phone" ? " touch" : "") + '" data-rej="' + it.id + '"' + (sel && long ? ' data-key="R"' : "") + " data-net>" + icon("dismiss") + "Rechazar</button>") + "</div>" : "") + "</div>";
  }

  function html(a, selItem) {
    var ch = A.chapterOf(a.type), out = "";
    out += '<header class="an-dh"><span class="an-tile">' + icon(ch[1], "ic-24") + '</span><div class="grow"><span class="hint">' + esc(ch[0]) + " · " + esc(a.when) + "</span><h2>" + esc(a.type) + "</h2></div>" + stateTag(a) + "</header>";
    out += '<p class="an-what">' + esc(a.what) + "</p>";
    if (a.cause && a.cause[1]) out += '<button class="link an-cause" data-go="' + a.cause[1] + '">' + icon("arrow-right", "ic-16") + esc(a.cause[0]) + "</button>";
    if (a.shipment) {
      var sh = a.shipment, n = sh.items.length, l = left(a);
      out += '<div class="an-ship"><dl class="kv an-kv"><dt>Dispositivo</dt><dd>' + esc(sh.device) + "</dd><dt>Persona</dt><dd>" + esc(sh.person) + "</dd><dt>Se hizo</dt><dd>" + esc(sh.made) + "</dd><dt>Llegó</dt><dd>" + esc(sh.arrived) + "</dd></dl>" +
        '<div class="an-shipbar"><span>' + (l ? "<b>Falta decidir " + l + " de " + n + "</b>" : "<b>Todo decidido</b>") + (long ? '<span class="hint">Aceptar la aplica; rechazar la deja sin efecto. Una decisión no se deshace.</span>' : "") + "</span>" +
        (l && !mine(a) && A.can("Revisar las anomalías") ? '<button class="' + (long ? "dots-btn boxed" : "p-ib") + '" data-dots="card" data-ship aria-label="Más acciones del envío" title="El envío entero (Alt + .)">' + icon("more-horizontal") + "</button>" : "") + "</div>" +
        sh.items.map(function (it) { return itemHtml(a, it, it.id === selItem); }).join("") + "</div>";
    }
    if (a.facts) out += '<dl class="kv an-kv">' + a.facts.filter(function (f) { return !(a.costs && /Costo/.test(f[0]) && !FB2.can("Ver costos")); }).map(function (f) { return "<dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd>"; }).join("") + "</dl>";
    if (a.rows) {
      var costs = FB2.can("Ver costos");
      out += '<div class="an-skip"><h3>Las filas salteadas</h3>' + (costs ? '<div class="an-tbl"><div class="an-th"><span>Código</span><span>Lo que traía</span><span>Precio</span><span>Por qué</span></div>' + a.rows.map(function (r) { return "<div><span>" + (esc(r[0]) || "—") + "</span><span>" + esc(r[1]) + "</span><span>" + (esc(r[2]) || "—") + '</span><span class="hint">' + esc(r[3]) + "</span></div>"; }).join("") + '<div class="an-more hint">Y ' + a.rowsMore + " filas más, del mismo tipo</div></div>"
        : '<p class="muted">9 sin precio · 3 con el código repetido · 2 con un precio que no es un número.</p><p class="hint">' + icon("lock-closed", "ic-16") + " Cada fila con lo que traía la ve quien tiene «Ver costos».</p>") + "</div>";
    }
    if (a.note) out += '<div class="an-note">' + icon("note") + "<div><b>Revisada por " + esc(a.note[0]) + '</b><span class="hint">' + esc(a.note[1]) + "</span>" + (a.note[2] ? "<p>«" + esc(a.note[2]) + "»</p>" : "") + "</div></div>";
    if (a.closedWhy) out += '<div class="an-note">' + icon("checkmark-circle") + "<div><b>Se cerró sola</b><p>" + esc(a.closedWhy.replace("Se cerró sola ", "")) + "</p></div></div>";
    if (a.closes && a.state === "open" && long) out += '<p class="hint an-closes">' + icon("info", "ic-16") + " " + esc(a.closes) + "</p>";
    return out;
  }

  function actions(a) {
    var p = DEV === "phone" ? " touch" : "";
    if (!A.can("Revisar las anomalías")) return "";
    if (a.state === "reviewed") return '<button class="btn' + p + '" data-reopen data-key="V" data-net>' + icon("arrow-counterclockwise") + "Volver a abrir</button>";
    if (a.state !== "open" || a.shipment) return "";
    var res = a.resolve && A.can(a.resolve[2]) !== false && FB2.can(a.resolve[2]) ? '<button class="btn' + p + '" data-resolve data-key="H" data-net>' + icon(a.resolve[1]) + esc(a.resolve[0]) + "</button>" : "";
    return res + '<button class="btn primary' + p + '" data-review data-key="M" data-net>' + icon("checkmark") + "Marcar revisada</button>";
  }

  function decide(a, it, acc, o) {
    if (acc) {
      FB2.busy(null, { ms: 500 }).then(function () {
        it.state = S["case"] === "applyfail" && it.id === "i1" ? "failed" : "accepted";
        after(a, o, it.state === "failed" ? null : "Aceptada: " + it.what.toLowerCase() + ".");
      });
      return;
    }
    FB2.confirm({ title: "¿Rechazar " + it.what.toLowerCase() + "?", icon: "warning", text: esc(it.reject) + (long ? " " + esc(a.shipment.person) + " recibe un aviso. No se deshace." : " No se deshace."), ok: "Rechazar", danger: true })
      .then(function (ok) { if (ok) { it.state = "rejected"; after(a, o, "Rechazada: " + it.what.toLowerCase() + "."); } });
  }
  function after(a, o, msg) {
    if (!left(a) && a.shipment.items.every(function (i) { return i.state === "accepted" || i.state === "rejected"; })) { a.state = "closed"; a.closedWhy = "Se cerró sola: todo el envío quedó decidido."; msg = (msg ? msg + " " : "") + "Todo el envío quedó decidido: la anomalía se cerró."; }
    if (msg) FB2.toast(msg, { ms: 3600 });
    o.redraw && o.redraw();
  }
  function reviewSheet(a, o) {
    var l = FB2.sheet({ title: "Marcar revisada", body: '<div style="display:grid;gap:12px"><p class="muted">' + esc(a.type) + ": " + esc(a.what) + '</p><div class="field"><label for="an-note">Nota <span class="hint">(si querés)</span></label><div class="input" style="height:auto;padding:8px 10px"><textarea id="an-note" rows="4" maxlength="500" style="border:0;outline:0;width:100%;resize:none;background:transparent" placeholder="' + (long ? "Por ejemplo: la lista viene así, no hace falta hacer nada" : "Nota") + '"></textarea></div>' +
      (long ? '<span class="hint">Queda en Quién hizo qué, con tu nombre.</span>' : "") + "</div></div>", foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">' + icon("checkmark") + "Listo</button>" });
    var ta = l.el.querySelector("textarea"); setTimeout(function () { if (long) ta.focus(); }, 80);
    l.el.querySelector("[data-a=ok]").onclick = function () {
      var t = ta.value.trim(); a.state = "reviewed"; a.note = [me, "Recién", t]; l.close(true);
      FB2.toast("Revisada: «" + esc(a.type) + "».", { ms: 3600 }); o.redraw && o.redraw();
    };
  }
  function hayN(a, o) {
    var l = FB2.sheet({ title: "Hay N", body: '<div style="display:grid;gap:12px"><p class="muted">Tornillo autoperf. 8x1 punta mecha · ' + (long ? "Cuántos hay en el local, contados ahora: el stock queda en ese número." : "Cuántos hay") + '</p><div class="input xl" style="max-width:220px"><input id="hn" inputmode="numeric" placeholder="0" style="font-size:22px;font-weight:700;text-align:right"><span class="hint">un.</span></div></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Guardar</button>' });
    setTimeout(function () { var i = l.el.querySelector("#hn"); if (long) i.focus(); }, 80);
    l.el.querySelector("[data-a=ok]").onclick = function () { var v = l.el.querySelector("#hn").value.trim(); if (!/^\d+$/.test(v)) { FB2.toast("Escribí cuántos hay: un número entero.", { kind: "warn" }); return; } l.close(true); a.state = "closed"; a.closedWhy = "Se cerró sola: se cargó «Hay " + v + "»."; FB2.toast("Stock del Tornillo autoperf. 8x1: " + v + " un.", { undo: function () { a.state = "open"; delete a.closedWhy; o.redraw && o.redraw(); } }); o.redraw && o.redraw(); };
  }

  function wire(box, a, o) {
    o = o || {};
    FB2.wireGo(box);
    FB2.$$("[data-item]", box).forEach(function (el) { el.addEventListener("click", function (e) { if (e.target.closest("button")) return; o.selectItem && o.selectItem(el.dataset.item); }); });
    FB2.$$("[data-acc]", box).forEach(function (b) { b.onclick = function () { decide(a, a.shipment.items.filter(function (i) { return i.id === b.dataset.acc; })[0], true, o); }; });
    FB2.$$("[data-rej]", box).forEach(function (b) { b.onclick = function () { decide(a, a.shipment.items.filter(function (i) { return i.id === b.dataset.rej; })[0], false, o); }; });
    var sh = box.querySelector("[data-ship]");
    if (sh) sh.onclick = function () {
      var pend = a.shipment.items.filter(function (i) { return !i.state || i.state === "failed"; }), n = pend.length;
      FB2.menu(sh, [{ label: "Aceptar las " + n, icon: "checkmark", key: "A", net: true, act: function () { pend.forEach(function (i) { i.state = "accepted"; }); after(a, o, "Aceptadas las " + n + "."); } },
        { label: "Rechazar las " + n, icon: "dismiss", key: "R", danger: true, net: true, act: function () {
          FB2.confirm({ title: "¿Rechazar las " + n + "?", icon: "warning", text: (long ? pend.map(function (i) { return "<b>" + esc(i.what) + ":</b> " + esc(i.reject); }).join("<br>") : "Quedan sin efecto. ") + " No se deshace.", ok: "Rechazar las " + n, danger: true })
            .then(function (ok) { if (ok) { pend.forEach(function (i) { i.state = "rejected"; }); after(a, o, "Rechazadas las " + n + "."); } });
        } }]);
    };
  }
  function wireActions(bar, a, o) {
    var r = bar.querySelector("[data-review]"); if (r) r.onclick = function () { reviewSheet(a, o); };
    var ro = bar.querySelector("[data-reopen]"); if (ro) ro.onclick = function () { var old = a.note; a.state = "open"; delete a.note; FB2.toast("Volvió a abrirse.", { undo: function () { a.state = "reviewed"; a.note = old; o.redraw && o.redraw(); } }); o.redraw && o.redraw(); };
    var rs = bar.querySelector("[data-resolve]"); if (rs) rs.onclick = function () {
      if (a.type === "No inventariado") hayN(a, o);
      else if (a.type === "Factura sin emitir") FB2.confirm({ title: "¿Emitirla con la fecha de hoy?", icon: "receipt", text: "La factura B 0003-00012390 sale con fecha 8/12/2026, por $ 15.000.", ok: "Emitir" }).then(function (ok) { if (!ok) return; FB2.busy(rs, { label: "Mandando a ARCA…", ms: 1500 }).then(function () { a.state = "closed"; a.closedWhy = "Se cerró sola: la factura se emitió con la fecha de hoy."; FB2.toast("Factura emitida: B 0003-00012431."); o.redraw && o.redraw(); }); });
      else FB2.go("customer");
    };
  }

  FB2.anomaly = { html: html, wire: wire, actions: actions, wireActions: wireActions, stateTag: stateTag, left: left, STATE: STATE };
})();
