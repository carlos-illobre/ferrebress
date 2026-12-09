/* Vender → Caja en el celular (00 · R1.1: en el celular, Caja y Cierres son pestañas de Vender) (14 · pantalla 1): la caja abierta. Arriba, desde cuándo está abierta y,
   con «Ver los cierres de caja», lo que debería haber y los medios electrónicos hasta ahora (R8.4);
   después los movimientos, del más nuevo al más viejo. Sin ese permiso, solo retiros, gastos e
   ingresos, sin ningún total (R1.3). Abajo, a mano: Retiro, Gasto, Ingreso (pantalla 2) y «Cerrar la
   caja». En el «…» de la pantalla, el «Ajuste de caja» (pantalla 6). Anular, en el «…» del renglón.
   Estados: ?caja=all|close|move|view|adjust · ?since=yesterday|unsent|old · ?mov=full|empty */
(function () {
  "use strict";
  var C = window.CASH, FB, $, $$;
  var fType = "", fWho = "", fresh = null;

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="more" aria-label="Más acciones de la caja"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="cr-bar" data-bar></div>';
  var main = document.createElement("main"); main.id = "screen";
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function visible() {
    var all = C.can("view") ? C.MOVS : C.MOVS.filter(function (x) { return x.type === "withdrawal" || x.type === "expense" || x.type === "income"; });
    return all.filter(function (x) { return (!fType || x.type === fType) && (!fWho || x.who === fWho); });
  }
  function rowHtml(x) {
    var t = C.TYPES[x.type], dir = x.type === "adjust" ? "adj" : x.amount >= 0 ? "in" : "out";
    var title = t.name + (t.own || x.type === "adjust" ? (x.reason && x.type !== "adjust" ? " · " + FB.esc(x.reason) : "") : "");
    var sub = x.type === "adjust" ? "«" + FB.esc(x.reason) + "» · " + x.ref.replace("Corrige el cierre ", "corrige ") : x.type === "expense" ? (x.note ? "«" + FB.esc(x.note) + "»" : "Sin nota") : x.type === "withdrawal" ? (x.note ? "«" + FB.esc(x.note) + "»" : "") : x.type === "income" ? "" : FB.esc(x.detail || "");
    sub = C.first(x.who) + (sub ? " · " + sub : "");
    var marks = (x.unsent ? '<span class="pill urgent sm">' + FB.icon("cloud-upload", "icon-s") + "Sin mandar</span>" : "") +
      (x.voided ? '<span class="pill error sm">' + FB.icon("ban", "icon-s") + "Anulado</span>" : "");
    return '<div class="item mv' + (x.voided ? " is-voided" : "") + (fresh === x.id ? " is-new" : "") + '" data-mov="' + x.id + '"><button class="cr-tap" data-open="' + x.id + '">' +
      '<span class="tile ' + dir + '">' + FB.icon(t.icon, "icon-s") + '</span><div class="main"><div class="t-row">' + title + '</div><div class="t-detail clamp-2">' + sub + "</div>" +
      (x.voided ? '<div class="t-detail">Anuló ' + C.first(x.voided.who) + ": «" + FB.esc(x.voided.why) + "»</div>" : "") + (marks ? '<div class="pills">' + marks + "</div>" : "") + "</div>" +
      '<div class="end"><span class="amt num ' + (x.amount >= 0 ? "in" : "") + '">' + C.signed(x.amount) + '</span><span class="time num">' + FB.time(x.time) + "</span></div></button>" +
      '<button class="go" data-open="' + x.id + '" aria-label="Más acciones">' + FB.icon("ellipsis", "icon") + "</button></div>";
  }
  function listHtml() {
    if (!C.MOVS.length) return '<div class="card"><div class="empty"><div class="badge">' + FB.icon("banknote", "icon-xl") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">Todavía no pasó nada desde el último cierre <button class="help-q" data-help="Las ventas en efectivo y los cobros aparecen solos." aria-label="Por qué está vacía">?</button></span></div><p>Podés anotar un retiro, un gasto o un ingreso.</p></div></div>';
    var rows = visible();
    if (!rows.length) return '<div class="card"><div class="empty"><p>Nada con esos filtros.</p><button class="btn sm" data-clear>Sacar los filtros</button></div></div>';
    var multi = rows.some(function (x) { return x.day !== rows[0].day; }), day = null, html = '<div class="list">';
    rows.forEach(function (x) {
      if (multi && x.day !== day) { day = x.day; html += '<div class="cr-day">' + C.cap(C.dayLabel(x.day)) + "</div>"; }
      html += rowHtml(x);
    });
    return html + "</div>";
  }
  function heroHtml() {
    function mediaOpen() { try { return sessionStorage.getItem("fb-v15-cash-media") === "1"; } catch (e) { return false; } }
    if (!C.can("view")) return '<div class="notice info" style="margin-bottom:4px">' + FB.icon("eye-off", "icon") + '<div class="grow">El cajón está tapado</div><button class="help-q" data-help="Ves los retiros, los gastos y los ingresos, para anotarlos y corregirlos. Las ventas, los cobros y lo que debería haber los ve quien tiene «Ver los cierres de caja»." data-help-title="El cajón tapado">?</button></div>';
    var f = C.flow(), cards = C.ELEC.slice(0, 3), tr = C.ELEC[3];
    var cardsTotal = cards.reduce(function (a, e) { return a + e.sales; }, 0), cardsOps = cards.reduce(function (a, e) { return a + e.ops; }, 0);
    var media = C.MOVS.length ? '<div class="cr-media">' +
      '<button class="stat" data-act="cards"><span class="label">' + C.dot("card") + 'Tarjetas</span><span class="value num">' + FB.money(cardsTotal) + "</span><small>" + cardsOps + " op. · débito y crédito</small></button>" +
      '<button class="stat" data-act="transfer"><span class="label">' + C.dot("transfer") + 'Transf. o QR</span><span class="value num">' + FB.money(tr.sales + tr.collects) + "</span><small>" + tr.ops + " op.</small></button>" +
      C.OTHER.map(function (e) { return '<div class="stat apart"><span class="label">' + C.dot(e.color) + e.name + '</span><span class="value num">' + FB.money(e.total) + "</span><small>No entra en la caja</small></div>"; }).join("") + "</div>"
      : '<p class="quiet" style="margin:8px 4px 0">Todavía no hay.</p>';
    return '<div class="card cr-hero"><span class="lbl">Debería haber en efectivo</span><button class="big" data-act="explain"><span class="t-total num explain" data-expected>' + FB.money(C.expected()) + "</span></button>" +
      '<div class="flow"><div><span>Fondo</span><b class="num">' + FB.money(f.fund) + '</b></div><div><span>Entró</span><b class="num in">+ ' + FB.money(f.ins) + '</b></div><div><span>Salió</span><b class="num">− ' + FB.money(f.outs) + "</b></div></div></div>" +
      '<details class="disclosure cr-more"' + (mediaOpen() ? " open" : "") + '><summary>Medios electrónicos</summary><div class="disclosure-body">' + media + "</div></details>";
  }
  function chipsHtml() {
    if (!C.MOVS.length) return "";
    var tName = fType ? C.TYPES[fType].plural : "Tipo", wName = fWho ? C.first(fWho) : "Persona";
    return '<div class="cr-filters"><button class="chip' + (fType ? " is-selected" : "") + '" data-f="type">' + FB.icon("filter", "icon-s") + tName + FB.icon("chevron-down", "icon-s") + "</button>" +
      '<button class="chip' + (fWho ? " is-selected" : "") + '" data-f="who">' + FB.icon("user", "icon-s") + wName + FB.icon("chevron-down", "icon-s") + "</button>" +
      (fType || fWho ? '<button class="chip" data-clear>' + FB.icon("x", "icon-s") + "Sacar</button>" : "") + "</div>";
  }
  function render() {
    var section = $(".screen"), off = FB.offline() && FB.state.conn !== "nowork";
    var since = C.since === "old" ? '<div class="notice urgent" style="margin-bottom:12px">' + FB.icon("triangle-alert", "icon") + '<div class="grow"><b>La caja no se cerró desde el 03/12</b></div><button class="help-q" data-help="El último cierre fue el 03/12 a las 20:10 (Marcos Paz). Se cierra todo junto, en un solo cierre. Ya está en Anomalías." data-help-title="Sin cerrar">?</button></div>'
      : C.since === "unsent" ? '<div class="notice" style="margin-bottom:12px">' + FB.icon("cloud-off", "icon") + '<div class="grow"><b>El cierre de ayer 20:12 está «Sin mandar»</b></div><button class="help-q" data-help="Se hizo sin conexión y sale solo cuando vuelva. Lo esperado y la diferencia se ven al llegar." data-help-title="Sin mandar">?</button></div>'
      : '<div class="cr-since">' + FB.icon("clock", "icon-s") + "<span>Abierta desde <b>ayer 20:12</b> · cerró " + C.first(C.START.who) + "</span>" + closingsLink() + "</div>";
    var offNote = off ? '<div class="offline-banner amber" style="margin-bottom:12px">' + FB.icon("wifi-off", "icon") + '<span class="grow">Sin conexión · lo que anotes queda «Sin mandar». Lo demás, como a las 11:32.</span><button class="help-q" data-help="Lo que anotes sale solo al volver la conexión. Cerrar la caja se puede; anular y el ajuste necesitan conexión." aria-label="Qué anda sin conexión">?</button></div>' : "";
    var n = visible().length;
    section.innerHTML = offNote + since + heroHtml() +
      '<div class="section-title">' + (C.can("view") ? "Movimientos" : "Retiros, gastos e ingresos") + (C.MOVS.length ? ' <span class="t-muted" style="font-weight:700">' + n + "</span>" : "") + "</div>" +
      chipsHtml() + '<div data-list>' + listHtml() + "</div>";
    FB.decorate(section);
    wire(section);
    renderBar();
    var more = $('[data-act="more"]'); if (more) more.hidden = !C.can("adjust");
  }
  function renderBar() {
    var el = $("[data-bar]"); if (!el) return;
    var html = "";
    if (C.can("move")) html += '<div class="cr-trio"><button class="btn lg btn-soft" data-mv="withdrawal">' + FB.icon("log-out", "icon") + 'Retiro</button><button class="btn lg btn-soft" data-mv="expense">' + FB.icon("wallet", "icon") + 'Gasto</button><button class="btn lg btn-soft" data-mv="income">' + FB.icon("log-in", "icon") + "Ingreso</button></div>";
    if (C.can("close")) html += '<button class="btn lg btn-primary block" data-act="close">' + FB.icon("lock", "icon") + "Cerrar la caja</button>";
    el.innerHTML = html;
    el.parentNode.hidden = !html;
    FB.decorate(el);
    $$("[data-mv]", el).forEach(function (b) { b.addEventListener("click", function () { C.openMovement(b.dataset.mv, added); }); });
    var cl = $('[data-act="close"]', el); if (cl) cl.addEventListener("click", function () { FB.go("close-register", "push"); });
  }
  function wire(root) {
    $$("[data-open]", root).forEach(function (b) { b.addEventListener("click", function () { rowMenu(+b.dataset.open); }); });
    $$("[data-clear]", root).forEach(function (b) { b.addEventListener("click", function () { fType = fWho = ""; render(); }); });
    $$("[data-f]", root).forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.f === "type") pickType(); else pickWho(); }); });
    var ex = $('[data-act="explain"]', root); if (ex) ex.addEventListener("click", function () { FB.explain(null, C.explainExpected()); });
    var ca = $('[data-act="cards"]', root); if (ca) ca.addEventListener("click", function () {
      var rows = C.ELEC.slice(0, 3);
      FB.explain(null, { title: "Tarjetas, hasta ahora", lines: rows.map(function (e) { return [e.name + " (" + e.ops + " op.)", FB.money(e.sales)]; }), total: ["Tarjetas", FB.money(rows.reduce(function (a, e) { return a + e.sales; }, 0))], note: "No es efectivo: no entra en lo que debería haber." });
    });
    var tr = $('[data-act="transfer"]', root); if (tr) tr.addEventListener("click", function () {
      var e = C.ELEC[3];
      FB.explain(null, { title: "Transferencia o QR", lines: [["Ventas", FB.money(e.sales)], ["Cobros de cuentas", FB.money(e.collects)]], total: ["Transferencia o QR", FB.money(e.sales + e.collects)], note: e.ops + " operaciones. No es efectivo." });
    });
    fresh = null;
  }
  function pickType() {
    var types = Object.keys(C.TYPES).filter(function (t) { return (C.can("view") || C.TYPES[t].own) && C.MOVS.some(function (x) { return x.type === t; }); });
    FB.menu({ title: "Filtrar por tipo", items: [{ icon: "list", label: "Todos los tipos", onClick: function () { fType = ""; render(); } }, "sep"].concat(types.map(function (t) {
      var n = C.MOVS.filter(function (x) { return x.type === t; }).length;
      return { icon: C.TYPES[t].icon, label: C.TYPES[t].plural, end: '<span class="t-detail">' + n + "</span>" + (fType === t ? FB.icon("check", "icon-s") : ""), onClick: function () { fType = t; render(); } };
    })) });
  }
  function pickWho() {
    var src = C.can("view") ? C.MOVS : C.MOVS.filter(function (x) { return C.TYPES[x.type].own; });
    var people = src.map(function (x) { return x.who; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    FB.menu({ title: "Filtrar por persona", items: [{ icon: "users", label: "Todas las personas", onClick: function () { fWho = ""; render(); } }, "sep"].concat(people.map(function (p) {
      return { icon: "user", label: p, end: fWho === p ? FB.icon("check", "icon-s") : "", onClick: function () { fWho = p; render(); } };
    })) });
  }
  function added(o, closing) {
    var x = Object.assign({ id: Date.now(), day: "2026-12-08", time: C.NOW, unsent: FB.offline() }, o);
    C.MOVS.unshift(x); fresh = x.id; fType = ""; fWho = "";
    if (closing) closing.adjusted = (closing.adjusted || []).concat([{ when: "hoy " + x.time, who: x.who, amount: x.amount, why: x.reason }]);
    var before = C.expected() - x.amount;
    render();
    var big = $("[data-expected]"); if (big) big.classList.add(C.expected() > before ? "roll-up" : "roll-down");
    var t = C.TYPES[x.type];
    FB.toast((x.unsent ? "Guardado sin mandar: " : "Anotaste ") + (x.type === "adjust" ? "un ajuste de " : (x.type === "income" ? "un " : "un ") + t.name.toLowerCase() + " de ") + FB.money(Math.abs(x.amount)),
      { ok: !x.unsent, icon: x.unsent ? "cloud-upload" : null, undo: function () { C.MOVS.splice(C.MOVS.indexOf(x), 1); render(); } });
  }
  function rowMenu(mid) {
    var x = C.MOVS.filter(function (m) { return m.id === mid; })[0], t = C.TYPES[x.type], off = FB.offline();
    var canVoid = !x.voided && ((t.own && C.can("move")) || (x.type === "adjust" && C.can("adjust")));
    var items = [];
    if (x.go) items.push({ icon: "external-link", label: t.go, sub: "Se corrige ahí, no en la caja", onClick: function () { FB.go(x.go, "push"); } });
    if (x.type === "adjust" && x.refId && C.can("view")) items.push({ icon: "history", label: "Ver el cierre que corrige", onClick: function () { FB.go("register-closings", "fade", "open=" + x.refId); } });
    if (canVoid) items.push({ icon: "ban", label: "Anular", danger: true, disabled: off, why: off ? "Necesita conexión" : "Con un motivo. Deja de contar.", onClick: function () { doVoid(x); } });
    if (x.voided) items.push({ icon: "ban", label: "Anulado " + (x.voided.time ? "a las " + x.voided.time + " " : "") + "por " + C.first(x.voided.who), sub: "«" + FB.esc(x.voided.why) + "». Ya no cuenta.", disabled: true });
    else if (!x.go && !canVoid) items.push({ icon: "lock", label: "No lo podés anular", sub: "Pide «" + (x.type === "adjust" ? "Ajustar la caja" : "Mover dinero de la caja") + "».", disabled: true });
    FB.menu({ title: t.name + (x.reason && x.type !== "adjust" ? " · " + FB.esc(x.reason) : ""), subtitle: C.signed(x.amount) + " · " + FB.time(x.time) + " · " + x.who, items: items });
  }
  function doVoid(x) {
    C.openVoid(x, function (why) {
      x.voided = { who: FB.person().name, why: why, time: C.NOW };
      fresh = x.id; render();
      FB.toast("Anulaste " + (x.type === "adjust" ? "el ajuste" : "el " + C.TYPES[x.type].name.toLowerCase()) + ": ya no cuenta", { ok: true });
    });
  }
  // 00 · R1.1: en el celular, Cierres está dentro de Caja (no es una pestaña de Vender)
  function closingsLink() { return C.can("view") ? '<button class="btn btn-plain sm cr-closings" data-go="register-closings" data-how="push">Cierres' + FB.icon("chevron-right", "icon-s") + "</button>" : ""; }
  function more() {
    var off = FB.offline();
    FB.menu({ title: "Caja", items: [
      C.can("view") ? { icon: "history", label: "Cierres", sub: "Los cierres guardados", onClick: function () { FB.go("register-closings", "push"); } } : null,
      C.can("adjust") ? { icon: "scale", label: "Ajuste de caja", disabled: off, why: off ? "Necesita conexión" : "Corrige un cierre guardado", onClick: function () { C.openAdjust({ onSaved: added }); } } : null
    ] });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    C.addPermState();
    FB.addState({ id: "cash-since", label: "Desde cuándo está abierta", value: C.since, options: [["yesterday", "Desde ayer 20:12"], ["unsent", "El último cierre, «Sin mandar»"], ["old", "No se cerró desde el 03/12"]], onChange: function (v) { FB.reloadWith("since", v); } });
    FB.addState({ id: "cash-mov", label: "Los movimientos", value: C.mov, options: [["full", "Con movimientos"], ["empty", "Vacía: recién cerrada"]], onChange: function (v) { FB.reloadWith("mov", v); } });
    C.fixTabs();
    if (C.blocked()) { $(".ph-actionbar").innerHTML = ""; FB.noPermission($(".screen"), { screen: "la caja", permission: "Mover dinero de la caja» o «Cerrar la caja" }); return; }
    render();
    $('[data-act="more"]').addEventListener("click", more);
    FB.on(function () { render(); });
  });
})();
