/* Versión 2 · Caja → Caja en la computadora (14 · pantalla 1). A la izquierda, los movimientos de la caja abierta,
   del más nuevo al más viejo, con su filtro por tipo y por persona; a la derecha, cuánto debería haber con su cuenta
   (R2.4, R8.4), los medios electrónicos hasta ahora y cómo funciona la caja. Sin «Ver los cierres de caja» se ven
   solo los retiros, los gastos y los ingresos, sin ningún total (R1.3).
   Letras fijas: R retiro · G gasto · I ingreso · C cerrar la caja. ← → las pestañas; ↑ ↓ los movimientos; Enter
   abre el marcado; en su «…», anularlo. En el «…» de la pantalla, «Ajuste de caja» y los filtros. */
(function () {
  "use strict";
  var C = FB2.cash, K = C.KIND, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var sees = C.can("Ver los cierres de caja"), mover = C.can("Mover dinero de la caja"), closer = C.can("Cerrar la caja"), adjuster = C.can("Ajustar la caja");
  var any = sees || mover || closer || adjuster;
  var F, fType = "all", fWho = "all";
  var TYPES = [["all", "Todos los tipos"], ["sale", "Ventas en efectivo"], ["collect", "Cobros de cuenta corriente"], ["withdraw", "Retiros"], ["expense", "Gastos"], ["income", "Ingresos"],
    ["supplier", "Pagos a proveedores"], ["refund", "Reintegros"], ["creditBack", "Saldo a favor devuelto"], ["adjust", "Ajustes de caja"]];
  if (!sees) TYPES = TYPES.filter(function (t) { return ["all", "withdraw", "expense", "income"].indexOf(t[0]) >= 0; });
  var WHO = [["all", "Todas las personas"], ["Lucía Ferreyra", "Lucía Ferreyra"], ["Marcos Paz", "Marcos Paz"], ["Ana Núñez", "Ana Núñez"]];

  FB2.screen({
    id: "cash-register", part: "cash", tab: "cash-register", title: "Caja", icon: "money",
    sub: sees ? "Lo que entró y salió del cajón desde el último cierre. Acá se anota lo que no es una venta." : "Los retiros, gastos e ingresos de la caja abierta. Acá se anota lo que no es una venta.",
    cases: [["unclosed", "No se cerró desde el viernes"], ["empty", "Sin movimientos"], ["mover", "Sin «Ver los cierres de caja»"], ["manycat", "Más de 8 categorías"], ["noperm", "Sin ningún permiso de la caja"]],
    dots: function () { return (adjuster ? [
      { label: "Ajuste de caja", icon: "arrow-swap", key: "A", net: true, act: function () { FB2.cashAdjust({ onSave: draw }); } },
      { sep: true }] : []).concat([{ head: "Filtrar" },
      { label: "Por tipo: " + TYPES.filter(function (t) { return t[0] === fType; })[0][1].toLowerCase(), icon: "filter", key: "T", act: function () { pickFilter("type"); } },
      { label: "Por persona: " + WHO.filter(function (t) { return t[0] === fWho; })[0][1].toLowerCase(), icon: "people", key: "P", act: function () { pickFilter("who"); } },
      { label: "Ver todo", icon: "dismiss", key: "V", disabled: fType === "all" && fWho === "all", act: function () { fType = fWho = "all"; draw(); } }]); },
    render: function (f) { F = f; build(); }
  });

  function build() {
    if (!any) { FB2.noPermission(F.page, { perm: "Mover dinero de la caja", what: "ver la caja" }); F.page.classList.add("noscroll"); return; }
    var acts = "";
    if (mover) acts += '<button class="btn" data-key="R" data-a="withdraw" data-net="work">' + icon("money-hand") + "Retiro</button>" +
      '<button class="btn" data-key="G" data-a="expense" data-net="work">' + icon("wallet") + "Gasto</button>" +
      '<button class="btn" data-key="I" data-a="income" data-net="work">' + icon("add-circle") + "Ingreso</button>";
    if (closer) acts += '<button class="btn primary" data-key="C" data-a="close" data-net="work">' + icon("drawer") + "Cerrar la caja</button>";
    F.actions.insertBefore(FB2.h('<span class="cr-acts">' + acts + "</span>"), F.actions.firstChild);
    FB2.$$("[data-a]", F.actions).forEach(function (b) { b.onclick = function () { if (b.dataset.a === "close") closeIt(); else FB2.cashMove(b.dataset.a, { onSave: draw }); }; });
    F.aside.innerHTML = '<span class="cr-since">' + icon("clock", "ic-16") + "Abierta desde el <b>" + esc(C.open.since) + "</b></span>";
    F.page.classList.add("noscroll");
    F.page.innerHTML = '<div class="cr-top"></div><div class="cr"><section class="card cr-list"><div class="cr-h"><h2>Movimientos</h2><span class="count quiet" data-n></span>' +
      '<span class="cr-filters"><label class="cr-sel">' + icon("filter", "ic-16") + '<select data-f="type">' + TYPES.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + "</option>"; }).join("") + "</select></label>" +
      '<label class="cr-sel">' + icon("people", "ic-16") + '<select data-f="who">' + WHO.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + "</option>"; }).join("") + "</select></label></span></div>" +
      '<div class="grid-h cr-g"><span>Hora</span><span></span><span>Qué es</span><span>Quién</span><span class="r">Importe</span><span></span></div><div class="cr-rows scroll-thin" data-rows></div></section>' +
      '<aside class="cr-side scroll-thin"></aside></div>';
    FB2.iconize(F.page);
    FB2.$$("[data-f]", F.page).forEach(function (s) { s.onchange = function () { if (s.dataset.f === "type") fType = s.value; else fWho = s.value; draw(); }; });
    draw();
  }
  function closeIt() { FB2.go("close-register"); }
  function pickFilter(which) {
    var list = which === "type" ? TYPES : WHO;
    FB2.menu(F.actions.querySelector("[data-dots=page]"), list.map(function (t) { return { label: t[1], icon: (which === "type" ? fType : fWho) === t[0] ? "checkmark" : "circle", act: function () { if (which === "type") fType = t[0]; else fWho = t[0]; draw(); } }; }));
  }

  function draw() {
    var top = F.page.querySelector(".cr-top"), html = "";
    if (S["case"] === "unclosed") html += '<div class="msgbar warn cr-unclosed">' + icon("warning") + '<span class="grow"><b>La caja no se cerró desde el ' + esc(C.open.unclosed) + ".</b> Pasaron " + C.open.days + " días: ya está en Administración → Anomalías. Se cierra todo junto, en un solo cierre." + "</span>" + (closer ? '<button class="btn" data-a="close2">Cerrar la caja</button>' : "") + "</div>";
    if (FB2.offline()) html += '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow">' + (S.ow ? "<b>Sin conexión: seguís anotando.</b> Lo nuevo queda «Sin mandar». Lo de los demás se ve como estaba a las 12:31. Anular y el ajuste esperan a la conexión." : "<b>Sin conexión.</b> Esto es lo que se veía a las 12:31. Para anotar o cerrar sin conexión, este dispositivo tiene que tener «Trabajar sin conexión».") + "</span></div>";
    top.innerHTML = html; top.hidden = !html; FB2.iconize(top);
    var c2 = top.querySelector("[data-a=close2]"); if (c2) c2.onclick = closeIt;
    FB2.$("[data-f=type]", F.page).value = fType; FB2.$("[data-f=who]", F.page).value = fWho;
    var all = C.moves().filter(function (m) { return sees || K[m.k].own; });
    var list = all.filter(function (m) { return (fType === "all" || m.k === fType) && (fWho === "all" || m.by === fWho); });
    F.page.querySelector("[data-n]").textContent = list.length;
    var box = F.page.querySelector("[data-rows]");
    if (!all.length) box.innerHTML = '<div class="empty"><div class="art">' + icon("drawer") + "</div><h3>Todavía no pasó nada desde el último cierre</h3><p>Acá van a aparecer las ventas en efectivo, los cobros y lo que se anote. Si sacás plata del cajón o pagás algo con ella, anotalo con «Retiro» o «Gasto»; si entra plata que no es una venta, con «Ingreso».</p></div>";
    else if (!list.length) box.innerHTML = '<div class="empty"><h3>Ningún movimiento con ese filtro</h3><p><button class="link" data-a="clear">Ver todos</button></p></div>';
    else box.innerHTML = list.map(row).join("") + (sees ? "" : '<div class="cr-foot">' + icon("lock-closed", "ic-16") + "Las ventas y los cobros no se muestran: los ve quien tiene «Ver los cierres de caja».</div>");
    FB2.iconize(box);
    var cl = box.querySelector("[data-a=clear]"); if (cl) cl.onclick = function () { fType = fWho = "all"; draw(); };
    FB2.$$("[data-row]", box).forEach(function (r) {
      var m = C.moves().filter(function (x) { return x.id === r.dataset.id; })[0];
      r.onclick = function (e) { if (e.target.closest("[data-dots]")) return; open(m); };
      var d = r.querySelector("[data-dots]"); if (d) d.onclick = function () { rowMenu(d, m); };
    });
    side();
  }
  function row(m) {
    var k = K[m.k], s = C.signed(m), inflow = s > 0;
    var tags = (m.pending ? '<span class="tag warn">' + icon("cloud-off") + "Sin mandar</span>" : "") + (m.voided ? '<span class="tag">' + icon("dismiss-circle") + "Anulado</span>" : "");
    return '<div class="row cr-g cr-row' + (m.voided ? " cx-void" : "") + (m.fresh ? " cx-fresh" : "") + '" data-row data-id="' + m.id + '"><span class="num faint">' + m.t + "</span>" +
      '<span class="cx-ico ' + (m.voided ? "void" : inflow ? "in" : "out") + '">' + icon(k.icon) + "</span>" +
      '<span class="cr-what"><b>' + esc(k.name) + (m.k === "adjust" ? (m.minus ? " · resta" : " · suma") : "") + " " + tags + '</b><span class="faint">' + esc(m.what) + (m.note ? " · «" + esc(m.note) + "»" : "") +
      (m.voided ? ' · <span class="cr-voidwhy">anulado por ' + esc(m.voided.by) + " a las " + m.voided.t + ": «" + esc(m.voided.why) + "»</span>" : "") + "</span></span>" +
      '<span class="cr-by">' + esc(m.by) + "</span>" +
      '<span class="r cx-amt ' + (inflow ? "in" : "") + '">' + (inflow ? "+ " : "− ") + money(m.amt) + "</span>" +
      (m.go ? '<span class="cr-go">' + icon("chevron-right", "ic-16") + "</span>" : '<button class="dots-btn" data-dots="row" aria-label="Más del movimiento">' + icon("more-horizontal") + "</button>") + "</div>";
  }
  var GO = { sale: "Ver la venta", collect: "Ver el pago del cliente", supplier: "Ver el pago al proveedor", refund: "Ver la venta", creditBack: "Ver el cliente" };
  function open(m) {
    if (m.go) { FB2.go(m.go); return; }
    var k = K[m.k];
    var sh = FB2.sheet({ title: k.name, body: '<div class="cx-form"><div class="cx-cv-big" style="justify-items:start"><span class="hint">' + (C.signed(m) > 0 ? "Entró al cajón" : "Salió del cajón") + '</span><b class="money">' + money(m.amt) + "</b></div>" +
      '<dl class="kv cx-kv"><dt>Hora</dt><dd>Hoy ' + m.t + "</dd><dt>" + (m.k === "expense" ? "Categoría" : "Motivo") + "</dt><dd>" + esc(m.what) + "</dd>" + (m.note ? "<dt>Nota</dt><dd>" + esc(m.note) + "</dd>" : "") + "<dt>Anotó</dt><dd>" + esc(m.by) + "</dd>" +
      (m.voided ? "<dt>Anuló</dt><dd>" + esc(m.voided.by) + " · " + m.voided.t + "</dd><dt>Por qué</dt><dd>" + esc(m.voided.why) + "</dd>" : "") + "</dl>" +
      (m.pending ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow">Sin mandar: sale solo cuando vuelva la conexión.</span></div>' : "") +
      '<div class="coach">' + icon("lightbulb") + "<b>Si está mal</b><p>" + (m.voided ? "Ya está anulado: no cuenta en lo que debería haber." : "Hasta el cierre se puede anular, con un motivo. Después del cierre ya no se toca: se corrige con un «Ajuste de caja».") + "</p></div></div>",
      foot: m.voided ? '<button class="btn" data-close>Cerrar</button>' : '<button class="btn" data-close>Cerrar</button><button class="btn danger" data-a="void" data-net>' + icon("dismiss-circle") + "Anular…</button>" });
    var v = sh.el.querySelector("[data-a=void]"); if (v) v.onclick = function () { sh.close(); tryVoid(m); };
  }
  function tryVoid(m) {
    if (FB2.offline()) { FB2.toast("Anular necesita conexión.", { kind: "warn" }); return; }
    if (m.k === "adjust" ? !adjuster : !mover) { FB2.toast("Hace falta «" + (m.k === "adjust" ? "Ajustar la caja" : "Mover dinero de la caja") + "» para anularlo.", { kind: "warn" }); return; }
    FB2.cashVoid(m, draw);
  }
  function rowMenu(anchor, m) {
    FB2.menu(anchor, [
      { label: "Ver el detalle", icon: "eye", key: "V", act: function () { open(m); } },
      { label: "Anular…", icon: "dismiss-circle", key: "A", danger: true, net: true, disabled: !!m.voided || (m.k === "adjust" ? !adjuster : !mover), why: m.voided ? "Ya está anulado" : (m.k === "adjust" ? !adjuster : !mover) ? "Hace falta el permiso" : null, act: function () { tryVoid(m); } }]);
  }

  function side() {
    var box = F.page.querySelector(".cr-side"), html = "";
    if (sees) {
      var e = C.expected();
      html += '<section class="card cr-exp' + (FB2.offline() ? " net-gray" : "") + '"><div class="cr-exp-h"><span class="hint">Debería haber en el cajón</span><b class="money">' + money(e.total) + "</b>" +
        '<span class="cr-exp-s">' + icon("info", "ic-16") + "Efectivo, a las 12:40. Así se calcula:</span></div>" + C.accountHtml(e) + "</section>";
      html += '<section class="card cr-elec"><div class="card-h"><h3>Medios electrónicos</h3><span class="faint" style="margin-left:auto;font-size:12px">no entran en el efectivo</span></div><div class="card-b">' +
        C.ELEC.map(function (x) { return '<div class="cx-line">' + '<span class="cr-m">' + icon(x.icon, "ic-16") + esc(x.name) + ' <span class="faint">· ' + x.n + "</span></span>" + '<b class="money">' + money(x.amt) + "</b></div>"; }).join("") +
        C.APART.map(function (x) { return '<div class="cx-line soft"><span class="cr-m">' + icon(x.icon, "ic-16") + esc(x.name) + '</span><b class="money">' + money(x.amt) + "</b></div>"; }).join("") + "</div></section>";
    } else {
      html += '<div class="coach">' + icon("lock-closed") + "<b>Por qué no ves las ventas ni los totales</b><p>Quien después cuenta la plata no tiene que saber cuánto debería haber: así la cuenta no se acomoda al número. Las ventas, los cobros y lo esperado los ve quien tiene «Ver los cierres de caja».</p></div>";
    }
    html += '<div class="coach">' + icon("lightbulb") + "<b>Cómo funciona la caja</b><ul><li>No se abre: la caja es todo lo que pasa entre un cierre y el siguiente.</li><li>Anotá con <b>Retiro</b>, <b>Gasto</b> o <b>Ingreso</b> la plata que sale o entra sin ser una venta. Un error se deshace en el momento; después, se anula con un motivo.</li>" +
      "<li><b>Cerrar la caja</b> no frena las ventas: se cuenta a ciegas y lo esperado aparece recién después.</li></ul></div>";
    box.innerHTML = html; FB2.iconize(box);
  }
})();
