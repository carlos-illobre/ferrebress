/* Negocio → Caja: la caja abierta (14 · pantalla 1), con Retiro, Gasto e Ingreso (pantalla 2), anular
   (R3.7) y el Ajuste de caja (pantalla 6). Con «Ver los cierres de caja», todos los movimientos, lo que
   debería haber y los medios electrónicos (R8.4); sin él, solo retiros, gastos e ingresos (R1.3). */
(function () {
  "use strict";
  var C = window.CASH;
  var fType = "", fWho = "";

  function visibleMovs() {
    var all = C.can("view") ? C.MOVS : C.MOVS.filter(function (x) { return x.type === "withdrawal" || x.type === "expense" || x.type === "income"; });
    return all.filter(function (x) { return (!fType || x.type === fType) && (!fWho || x.who === fWho); });
  }
  function rowHtml(x) {
    var t = C.TYPES[x.type], dir = t.dir === "adj" ? "adj" : x.amount >= 0 ? "in" : "out";
    var title = x.type === "withdrawal" || x.type === "expense" || x.type === "income" || x.type === "adjust" ? t.name + (x.reason ? " · " + FB.esc(x.reason) : "") : t.name;
    var sub = x.type === "expense" ? (x.note ? "«" + FB.esc(x.note) + "»" : "Sin nota") : x.type === "withdrawal" && x.note ? "«" + FB.esc(x.note) + "»" : x.type === "adjust" ? x.ref : x.type === "income" ? "Suma a lo esperado" : x.type === "withdrawal" ? "Resta de lo esperado" : x.detail || "";
    var marks = (x.unsent ? '<span class="pill">' + FB.icon("cloud-upload", "icon-s") + "Sin mandar</span>" : "") +
      (x.voided ? '<span class="pill error" title="Anuló ' + x.voided.who + ": " + FB.esc(x.voided.why) + '">' + FB.icon("ban", "icon-s") + "Anulado</span>" : "");
    return '<tr data-row data-mov="' + x.id + '" class="' + (x.voided ? "is-voided" : "") + (x.enter ? " enter-row" : "") + '">' +
      '<td class="num t-detail" style="display:table-cell">' + x.time + "</td>" +
      '<td><div class="mov-what"><span class="mov-ico ' + dir + '">' + FB.icon(t.icon, "icon-s") + '</span><div class="tx"><b>' + title + '</b><span class="t-detail">' + sub + (x.voided ? " · anuló " + x.voided.who + ": «" + FB.esc(x.voided.why) + "»" : "") + "</span></div></div></td>" +
      '<td class="t-detail" style="display:table-cell;white-space:nowrap">' + x.who + "</td>" +
      '<td><div class="mov-marks">' + marks + "</div></td>" +
      '<td class="r"><span class="amt ' + (x.amount >= 0 ? "in" : "out") + '">' + (x.amount >= 0 ? "+ " : "− ") + FB.money(Math.abs(x.amount)) + "</span></td>" +
      '<td style="width:44px"><button class="btn btn-plain btn-icon sm" data-menu aria-label="Más acciones">' + FB.icon("ellipsis", "icon") + "</button></td></tr>";
  }
  function listBody() {
    var rows = visibleMovs(), html = "", day = null;
    if (!C.MOVS.length) {
      return '<div class="empty"><div class="badge">' + FB.icon("banknote", "icon-xl") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">Todavía no pasó nada desde el último cierre <button class="help-q" data-help="Las ventas en efectivo y los cobros aparecen solos." aria-label="Por qué está vacía">?</button></span></div><p>Podés anotar un retiro, un gasto o un ingreso.</p></div>';
    }
    if (!rows.length) return '<div class="empty" style="padding:32px"><p>No hay movimientos con esos filtros.</p><button class="btn sm" data-clear>Sacar los filtros</button></div>';
    var multi = rows.some(function (x) { return x.day !== rows[0].day; });
    html += '<table class="table movs"><colgroup><col class="c-time"><col><col class="c-who"><col class="c-marks"><col class="c-amt"><col class="c-menu"></colgroup><thead><tr><th>Hora</th><th>Qué es</th><th>Quién</th><th></th><th class="r">Importe</th><th></th></tr></thead><tbody>';
    rows.forEach(function (x) {
      if (multi && x.day !== day) { day = x.day; html += '<tr class="day"><td colspan="6">' + C.cap(C.dayLabel(x.day)) + "</td></tr>"; }
      html += rowHtml(x); delete x.enter;
    });
    return html + "</tbody></table>";
  }
  function mediaOpen() { try { return sessionStorage.getItem("fb-v15-cash-media") === "1"; } catch (e) { return false; } }
  document.addEventListener("toggle", function (e) { if (e.target.closest && e.target.closest(".media-card")) { try { sessionStorage.setItem("fb-v15-cash-media", e.target.open ? "1" : "0"); } catch (x) { /* nada */ } } }, true);
  function sideHtml() {
    var html = "", off = FB.offline();
    if (C.can("view")) {
      var f = C.flow();
      html += '<div class="card expected"><div class="t-label">Debería haber en efectivo</div><div class="t-total num"><span class="explain" data-act="explain">' + FB.moneyHtml(C.expected()) + "</span></div>" +
        '<div class="flow"><div><span>Fondo</span><b class="num">' + FB.money(f.fund) + '</b></div><div><span>Entró</span><b class="num" style="color:var(--success-text)">+ ' + FB.money(f.ins) + '</b></div><div><span>Salió</span><b class="num">− ' + FB.money(f.outs) + "</b></div></div></div>" +
        "@@ACTS@@" + '<div class="card media-card"><details class="disclosure"' + (mediaOpen() ? " open" : "") + '><summary>Medios electrónicos</summary><div class="disclosure-body"><div class="figs media-list">' +
        (!C.MOVS.length ? '<p class="quiet" style="margin:6px 0 4px">Todavía no hay.</p>' : "") +
        (C.MOVS.length ? C.ELEC : []).map(function (e) { return '<div class="fig"><span><span class="medium-dot" style="background:var(--' + e.color + ')"></span>' + e.name + "<small>" + e.ops + ' op.</small></span><span class="v num">' + FB.money(e.sales + e.collects) + "</span></div>"; }).join("") +
        (C.MOVS.length ? C.OTHER : []).map(function (e) { return '<div class="fig"><span><span class="medium-dot" style="background:var(--' + e.color + ')"></span>' + e.name + '</span><span class="v num" style="color:var(--text-2)">' + FB.money(e.total) + "</span></div>"; }).join("") + "</div></div></details></div>";
    } else {
      html += '<div class="notice info">' + FB.icon("eye-off", "icon") + '<span class="grow">El cajón está tapado</span><button class="help-q" data-help="Ves los retiros, los gastos y los ingresos, para anotarlos y corregirlos. Las ventas, los cobros y lo que debería haber los ve quien tiene «Ver los cierres de caja»." data-help-title="El cajón tapado">?</button></div>';
    }
    var acts = "";
    if (C.can("move")) acts += '<div class="trio"><button class="btn" data-mv="withdrawal" data-key="R">' + FB.icon("log-out", "icon-s") + 'Retiro</button><button class="btn" data-mv="expense" data-key="G">' + FB.icon("wallet", "icon-s") + 'Gasto</button><button class="btn" data-mv="income" data-key="I">' + FB.icon("log-in", "icon-s") + "Ingreso</button></div>";
    if (C.can("close")) acts += '<button class="btn btn-primary lg block" data-act="close" data-key="C">' + FB.icon("lock", "icon") + "Cerrar la caja</button>" +
      '<div class="why">' + (off ? "Sin conexión se cierra igual" : "Se cuenta a ciegas") + ' <button class="help-q" data-help="' + (off ? "Sin conexión se cierra igual: lo esperado y la diferencia se ven al volver." : "Se tipea lo que hay en el cajón sin ver lo esperado; la diferencia aparece después.") + '" data-help-title="Cerrar la caja">?</button></div>';
    if (C.can("adjust")) acts += '<button class="btn btn-plain sm block" data-act="adjust" data-key="J"' + (off ? " disabled" : "") + ">" + FB.icon("scale", "icon-s") + "Ajuste de caja</button>" + (off ? '<div class="why">El ajuste necesita conexión</div>' : "");
    acts = acts ? '<div class="card cash-actions">' + acts + "</div>" : "";
    return html.indexOf("@@ACTS@@") >= 0 ? html.replace("@@ACTS@@", acts) : html + acts;
  }
  function render() {
    var section = FB.$(".screen");
    var since = C.since === "old"
      ? ""
      : C.since === "unsent"
      ? '<span class="since">' + FB.icon("clock", "icon-s") + "Abierta desde el cierre de <b>" + C.dayLabel(C.START.day) + ", " + C.START.time + '</b> · <span class="pill urgent sm">' + FB.icon("cloud-off", "icon-s") + "Sin mandar</span></span>"
      : '<span class="since">' + FB.icon("clock", "icon-s") + "Abierta desde <b>" + C.dayLabel(C.START.day) + ", " + C.START.time + '</b> <span class="quieter">· cerró ' + C.START.who + "</span></span>";
    var people = C.MOVS.map(function (x) { return x.who; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var types = Object.keys(C.TYPES).filter(function (t) { return (C.can("view") || C.TYPES[t].own && t !== "adjust") && C.MOVS.some(function (x) { return x.type === t; }); });
    var offNote = FB.offline() && FB.state.conn !== "nowork" ? '<div class="offline-banner amber" style="margin:0 0 12px">' + FB.icon("wifi-off", "icon") + '<span class="grow">Sin conexión · lo que anotes queda «Sin mandar». Lo demás, como a las 11:32.</span><button class="help-q" data-help="Lo que anotes sale solo al volver la conexión. Cerrar la caja se puede; anular y el ajuste necesitan conexión." aria-label="Qué anda sin conexión">?</button></div>' : "";
    section.innerHTML = C.topHtml("open", since + '<span class="spacer"></span>') + offNote +
      (C.since === "old" ? '<div class="notice urgent" style="margin-bottom:12px">' + FB.icon("triangle-alert", "icon") + '<span class="grow"><b>La caja no se cerró desde el jueves 3</b></span><button class="help-q" data-help="El último cierre fue el jueves 3 a las 20:10 (Marcos Paz). Se cierra todo junto, en un solo cierre. Ya quedó en Anomalías." data-help-title="Sin cerrar">?</button></div>' : "") +
      // Un cierre hecho sin conexión: mientras no llega, la caja no figura como «no se cerró» (14 · R4.10, R7.5)
      (C.since === "unsent" ? '<div class="notice" style="margin-bottom:12px">' + FB.icon("cloud-off", "icon") + '<span class="grow"><b>El cierre de ' + C.dayLabel(C.START.day) + ", " + C.START.time + " (" + C.START.who + ") está «Sin mandar»</b></span>" + '<button class="help-q" data-help="Se hizo sin conexión y sale solo cuando vuelva. Lo esperado y la diferencia se ven al llegar." data-help-title="Sin mandar">?</button></div>' : "") +
      '<div class="cash' + (C.since === "old" || C.since === "unsent" || offNote ? " with-notice" : "") + '"><div class="cash-list"><div class="cash-list-head"><h3>' + (C.can("view") ? "Los movimientos" : "Retiros, gastos e ingresos") + "</h3>" +
      '<select class="select" id="f-type" data-key="T" aria-label="Tipo"><option value="">Todos los tipos</option>' + types.map(function (t) { return '<option value="' + t + '"' + (t === fType ? " selected" : "") + ">" + C.TYPES[t].plural + "</option>"; }).join("") + "</select>" +
      '<select class="select" id="f-who" data-key="P" aria-label="Persona"><option value="">Todas las personas</option>' + people.map(function (p) { return "<option" + (p === fWho ? " selected" : "") + ">" + p + "</option>"; }).join("") + "</select></div>" +
      '<div class="cash-list-body">' + listBody() + "</div></div>" +
      '<div class="cash-side">' + sideHtml() + "</div></div>";
    FB.decorate(section);
    wire(section);
  }
  function refreshList() {
    var body = FB.$(".cash-list-body"); body.innerHTML = listBody(); FB.decorate(body); wireRows(body);
    var side = FB.$(".cash-side"); var before = C._lastExpected; side.innerHTML = sideHtml(); FB.decorate(side); wireSide(side);
    var now = C.expected(); if (before != null && now !== before) { var t = FB.$(".expected .t-total > span", side); if (t) t.classList.add(now > before ? "roll-up" : "roll-down"); }
    C._lastExpected = now;
  }
  function wire(root) {
    var ft = FB.$("#f-type", root), fw = FB.$("#f-who", root);
    ft.addEventListener("change", function () { fType = ft.value; refreshList(); });
    fw.addEventListener("change", function () { fWho = fw.value; refreshList(); });
    wireRows(root); wireSide(root);
    C._lastExpected = C.expected();
  }
  function wireRows(root) {
    var c = FB.$("[data-clear]", root); if (c) c.addEventListener("click", function () { fType = fWho = ""; render(); });
    FB.$$("[data-menu]", root).forEach(function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); rowMenu(b.closest("tr")); }); });
    FB.$$("tr[data-mov]", root).forEach(function (tr) { tr.addEventListener("click", function () { rowMenu(tr); }); });
  }
  function wireSide(root) {
    FB.$$("[data-mv]", root).forEach(function (b) { b.addEventListener("click", function () { C.openMovement(b.dataset.mv, added); }); });
    var cl = FB.$('[data-act="close"]', root); if (cl) cl.addEventListener("click", function () { FB.go("close-register"); });
    var aj = FB.$('[data-act="adjust"]', root); if (aj) aj.addEventListener("click", function () { C.openAdjust({ onSaved: added }); });
    var ex = FB.$('[data-act="explain"]', root); if (ex) ex.addEventListener("click", function () { FB.explain(ex, C.explainExpected()); });
  }
  function added(o, closing) {
    var x = Object.assign({ id: Date.now(), day: "2026-12-08", time: "11:32", enter: true, unsent: FB.offline() }, o);
    C.MOVS.unshift(x);
    if (closing) closing.adjusted = (closing.adjusted || []).concat([{ when: "hoy " + x.time, who: x.who, amount: x.amount, why: x.reason }]);
    fType = ""; fWho = "";
    if (FB.$(".empty .badge")) render(); else refreshList();
    var t = C.TYPES[x.type];
    FB.toast((x.unsent ? "Quedó guardado sin mandar: " : "Anotaste ") + (x.type === "adjust" ? "un ajuste de " : t.name.toLowerCase() + " de ") + FB.money(Math.abs(x.amount)), { ok: !x.unsent, icon: x.unsent ? "cloud-upload" : null, undo: function () { C.MOVS.splice(C.MOVS.indexOf(x), 1); refreshList(); } });
  }
  function rowMenu(tr) {
    var x = C.MOVS.filter(function (m) { return String(m.id) === tr.dataset.mov; })[0], t = C.TYPES[x.type];
    var anchor = FB.$("[data-menu]", tr), off = FB.offline();
    var canVoid = !x.voided && ((t.own && x.type !== "adjust" && C.can("move")) || (x.type === "adjust" && !x.refPay && C.can("adjust")));
    var html = '<div class="menu-list" style="width:300px">';
    if (x.go) html += '<button class="menu-item" data-a="go" data-menu-key="V">' + FB.icon("external-link", "icon") + '<span class="grow">' + ({ sale: "Ver la venta", refund: "Ver la venta", collect: "Ver el pago del cliente", credit: "Ver el cliente", supplier: "Ver el pago al proveedor" }[x.type] || "Ver dónde se hizo") + '<span class="t-detail" style="display:block">Se corrige ahí, no en la caja</span></span></button>';
    if (x.type === "adjust" && x.refId && C.can("view")) html += '<button class="menu-item" data-a="closing" data-menu-key="C">' + FB.icon("history", "icon") + '<span class="grow">Ver el cierre que corrige</span></button>';
    if (canVoid) html += '<button class="menu-item danger' + (off ? " is-disabled" : "") + '" data-a="void" data-menu-key="A">' + FB.icon("ban", "icon") + '<span class="grow">Anular<span class="t-detail" style="display:block">' + (off ? "Necesita conexión" : "Con un motivo. Deja de contar.") + "</span></span></button>";
    if (x.voided) html += '<div class="pad t-detail">Anulado a las ' + (x.voided.time || "—") + " por " + x.voided.who + ": «" + FB.esc(x.voided.why) + "». Ya no cuenta.</div>";
    else if (!x.go && !canVoid) html += '<div class="pad t-detail">' + (t.own ? "Anularlo pide «" + (x.type === "adjust" ? "Ajustar la caja" : "Mover dinero de la caja") + "»." : "Se corrige donde se hizo.") + "</div>";
    html += "</div>";
    var p = FB.popover(anchor, html, { alignRight: true, menuKeys: true });
    var a = function (k, fn) { var b = FB.$('[data-a="' + k + '"]', p.el); if (b && !b.classList.contains("is-disabled")) b.addEventListener("click", function () { p.close(); fn(); }); };
    a("go", function () { FB.go(x.go); });
    a("closing", function () { FB.go("register-closings"); });
    a("void", function () {
      C.openVoid(x, function (why) {
        x.voided = { who: FB.person().name, why: why, time: "ahora" };
        refreshList();
        var r = FB.$('tr[data-mov="' + x.id + '"]'); if (r) r.classList.add("flash-ok");
        FB.toast("Anulaste " + (x.type === "adjust" ? "el ajuste" : "el " + t.name.toLowerCase()) + ": ya no cuenta", { ok: true });
      });
    });
  }

  document.addEventListener("fb:ready", function () {
    C.addPermState();
    FB.addState({ id: "cash-since", label: "Desde cuándo está abierta", value: C.since, options: [["yesterday", "Desde ayer a la noche"], ["unsent", "Se cerró sin conexión: «Sin mandar»"], ["old", "No se cerró desde el jueves 3"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("since", v); location.href = u.toString(); } });
    FB.addState({ id: "cash-mov", label: "Los movimientos", value: C.mov, options: [["full", "Con movimientos"], ["empty", "Vacía: recién cerrada"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("mov", v); location.href = u.toString(); } });
    if (FB.person().perms !== "*") { FB.noPermission(FB.$(".screen"), { screen: "la caja", permission: "Mover dinero de la caja», «Cerrar la caja», «Ver los cierres de caja» o «Ajustar la caja" }); return; }
    if (C.blocked()) { FB.noPermission(FB.$(".screen"), { screen: "la caja", permission: "Mover dinero de la caja», «Cerrar la caja», «Ver los cierres de caja» o «Ajustar la caja" }); return; }
    render();
    FB.list(FB.$(".screen"), { rows: "tr[data-mov]", onEnter: function (el) { rowMenu(el); } });
    C.arrowSwitch("open");
    FB.on(function () { render(); });
  });
})();
