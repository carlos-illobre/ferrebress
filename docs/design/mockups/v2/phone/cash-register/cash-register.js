/* Versión 2 · Caja en el celular (14 · pantalla 1). Caja es una pestaña de Vender (00 · R1.1). Arriba, en la franja
   azul noche, cuánto debería haber: al tocarla, su cuenta (R2.4); los medios electrónicos en una fila; el filtro por
   tipo en pastillas (por persona, en el «…»); los movimientos; y abajo, al alcance del pulgar, «Retiro», «Gasto»,
   «Ingreso» y «Cerrar la caja». Sin «Ver los cierres de caja», solo retiros, gastos e ingresos y ningún total (R1.3). */
(function () {
  "use strict";
  var C = FB2.cash, K = C.KIND, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var sees = C.can("Ver los cierres de caja"), mover = C.can("Mover dinero de la caja"), closer = C.can("Cerrar la caja"), adjuster = C.can("Ajustar la caja");
  var F, fType = "all", fWho = "all";
  var TYPES = sees ? [["all", "Todo"], ["sale", "Ventas"], ["collect", "Cobros"], ["withdraw", "Retiros"], ["expense", "Gastos"], ["income", "Ingresos"], ["other", "Otros"]] : [["all", "Todo"], ["withdraw", "Retiros"], ["expense", "Gastos"], ["income", "Ingresos"]];
  var WHO = ["Lucía Ferreyra", "Marcos Paz", "Ana Núñez"];

  FB2.screen({
    id: "cash-register", part: "cash", tab: "cash-register", title: "Caja", icon: "money", dock: true,
    cases: [["unclosed", "No se cerró desde el viernes"], ["empty", "Sin movimientos"], ["mover", "Sin «Ver los cierres»"], ["manycat", "Más de 8 categorías"], ["noperm", "Sin permisos de la caja"]],
    dots: function () {
      var it = [];
      if (sees) it.push({ label: "Cierres", icon: "history", act: function () { FB2.go("register-closings"); } });   // Cierres está dentro de Caja (00 · R1.1)
      if (adjuster) it.push({ label: "Ajuste de caja", icon: "arrow-swap", net: true, act: function () { FB2.cashAdjust({ onSave: draw }); } });
      it.push({ head: "Persona" });
      [["all", "Todas"]].concat(WHO.map(function (w) { return [w, w]; })).forEach(function (w) { it.push({ label: w[1], icon: fWho === w[0] ? "checkmark" : "person", act: function () { fWho = w[0]; draw(); } }); });
      return it;
    },
    render: function (f) {
      F = f;
      if (sees) { var cl = FB2.h('<button class="p-ib" data-a="closings" aria-label="Cierres">' + icon("history") + "</button>"); f.actions.insertBefore(cl, f.actions.firstChild); cl.onclick = function () { FB2.go("register-closings"); }; }
      build();
    }
  });

  function build() {
    if (!(sees || mover || closer || adjuster)) { if (F.dock) F.dock.remove(); FB2.noPermission(F.page, { perm: "Mover dinero de la caja", what: "Ver la caja" }); return; }
    var d = "";
    if (mover) d += '<button class="btn" data-a="withdraw" data-net="work">' + icon("money-hand") + "Retiro</button>" + '<button class="btn" data-a="expense" data-net="work">' + icon("wallet") + "Gasto</button>" + '<button class="btn" data-a="income" data-net="work">' + icon("add-circle") + "Ingreso</button>";
    if (closer) d += '<button class="btn primary" data-a="close" data-net="work">' + icon("drawer") + "Cerrar la caja</button>";
    F.dock.innerHTML = '<div class="pr-dock">' + d + "</div>"; FB2.iconize(F.dock);
    FB2.$$("[data-a]", F.dock).forEach(function (b) { b.onclick = function () { if (b.dataset.a === "close") FB2.go("close-register"); else FB2.cashMove(b.dataset.a, { onSave: draw }); }; });
    draw();
  }
  function draw() {
    var html = "";
    if (S["case"] === "unclosed") html += '<div class="msgbar warn pr-warn">' + icon("warning") + '<span class="grow"><b>Sin cerrar desde el ' + esc(C.open.unclosed) + ".</b></span></div>";
    if (FB2.offline()) html += '<div class="msgbar warn pr-warn">' + icon("cloud-off") + '<span class="grow">' + (S.ow ? "Sin conexión: lo nuevo queda «Sin mandar»." : "Sin conexión · de las 12:31") + "</span></div>";
    if (sees) {
      var e = C.expected();
      html += '<button class="pr-head' + (FB2.offline() ? " net-gray" : "") + '" data-a="acc"><span class="pr-l">' + icon("drawer", "ic-16") + 'Debería haber</span><span class="pr-line"><b class="money">' + money(e.total) + "</b>" + icon("chevron-right") + '</span><span class="pr-l">Desde ' + esc(C.open.sinceShort) + "</span></button>";
      html += '<div class="pr-elec hidden-scroll">' + C.ELEC.map(function (x) { return "<span>" + esc(x.name.replace("Transferencia o QR", "Transf. o QR").replace("Crédito en ", "Créd. ")) + '<b class="money">' + money(x.amt) + "</b></span>"; }).join("") + "<span>Cta. cte.<b class=\"money\">" + money(C.APART[0].amt) + "</b></span></div>";
    }
    html += '<div class="pr-filter hidden-scroll" role="radiogroup">' + TYPES.map(function (t) { return '<button role="radio" data-t="' + t[0] + '" aria-checked="' + (t[0] === fType) + '">' + t[1] + "</button>"; }).join("") + "</div>";
    var all = C.moves().filter(function (m) { return sees || K[m.k].own; });
    var list = all.filter(function (m) { var okT = fType === "all" || m.k === fType || (fType === "other" && ["supplier", "refund", "creditBack", "adjust"].indexOf(m.k) >= 0); return okT && (fWho === "all" || m.by === fWho); });
    if (fWho !== "all") html += '<div class="pr-lock">' + icon("person", "ic-16") + esc(fWho) + ' · <button class="link" data-a="allwho">ver todas</button></div>';
    if (!all.length) html += '<div class="empty"><div class="art">' + icon("drawer") + "</div><h3>Nada desde el último cierre</h3><p>Anotá abajo un retiro, un gasto o un ingreso.</p></div>";
    else if (!list.length) html += '<div class="empty"><h3>Nada con ese filtro</h3></div>';
    else html += '<div class="p-list">' + list.map(row).join("") + "</div>";
    if (!sees && all.length) html += '<div class="pr-lock">' + icon("lock-closed", "ic-16") + "Sin ventas ni totales</div>";
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$$("[data-t]", F.page).forEach(function (b) { b.onclick = function () { fType = b.dataset.t; draw(); }; });
    var a = F.page.querySelector("[data-a=acc]"); if (a) a.onclick = account;
    var aw = F.page.querySelector("[data-a=allwho]"); if (aw) aw.onclick = function () { fWho = "all"; draw(); };
    FB2.$$("[data-id]", F.page).forEach(function (r) { r.onclick = function () { open(C.moves().filter(function (m) { return m.id === r.dataset.id; })[0]); }; });
  }
  function row(m) {
    var k = K[m.k], s = C.signed(m), inflow = s > 0;
    return '<button class="p-row pr-row' + (m.voided ? " cx-void" : "") + (m.fresh ? " cx-fresh" : "") + '" data-id="' + m.id + '"><span class="cx-ico ' + (m.voided ? "void" : inflow ? "in" : "out") + '">' + icon(k.icon) + "</span>" +
      '<span class="grow"><span class="t1">' + esc(k.name.replace("Cobro de cuenta corriente", "Cobro de cuenta").replace("Venta en efectivo", "Venta")) + '</span><span class="t2">' + esc(m.what) + "</span></span>" +
      '<span class="pr-amt"><span class="cx-amt ' + (inflow ? "in" : "") + '">' + (inflow ? "+ " : "− ") + money(m.amt) + '</span><span class="t2">' + (m.pending ? '<span class="tag warn">Sin mandar</span>' : m.voided ? '<span class="tag">Anulado</span>' : m.t + " · " + esc(m.by.split(" ")[0])) + "</span></span></button>";
  }
  function account() {
    FB2.sheet({ title: "Debería haber", body: C.accountHtml(C.expected()) });
  }
  function open(m) {
    if (m.go) { FB2.go(m.go); return; }
    var k = K[m.k], canVoid = !m.voided && (m.k === "adjust" ? adjuster : mover);
    var sh = FB2.sheet({ title: k.name, body: '<div class="cx-form"><div class="cx-cv-big"><span class="hint">' + m.t + " · " + esc(m.by) + '</span><b class="money">' + money(m.amt) + "</b></div>" +
      '<dl class="kv kv"><dt>' + (m.k === "expense" ? "Categoría" : "Motivo") + "</dt><dd>" + esc(m.what) + "</dd>" + (m.note ? "<dt>Nota</dt><dd>" + esc(m.note) + "</dd>" : "") +
      (m.voided ? "<dt>Anulado</dt><dd>" + esc(m.voided.by) + " · «" + esc(m.voided.why) + "»</dd>" : "") + "</dl></div>",
      foot: canVoid ? '<button class="btn danger" data-a="void" data-net>' + icon("dismiss-circle") + "Anular</button>" : '<button class="btn" data-close>Cerrar</button>' });
    var v = sh.el.querySelector("[data-a=void]"); if (v) v.onclick = function () { sh.close(); if (FB2.offline()) { FB2.toast("Anular necesita conexión.", { kind: "warn" }); return; } FB2.cashVoid(m, draw); };
  }
})();
