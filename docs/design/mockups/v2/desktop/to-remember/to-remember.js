/* Versión 2 · Para recordar en la computadora (13 · pantalla 6, R9.3 y R9.4). Los clientes atrasados, del que más días
   lleva al que menos; al lado, el mensaje que se le manda al elegido. Letras fijas: R recuerda · C cobra. ↑ ↓ recorren y
   Enter abre la ficha. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, sent = {}, list = C === "empty" ? [] : DE.CUSTOMERS.filter(function (c) { return c.late && !c.gone; }).sort(function (a, b) { return b.late - a.late; });
  var sel = list.length ? (C === "nophone" ? "fv" : list[0].id) : null;

  FB2.screen({
    id: "to-remember", part: "business", tab: "customers", title: "Para recordar", icon: "alert",
    sub: "Los clientes con algo sin pagar de hace más de " + D.LATE_DAYS + " días. «Recordar» abre WhatsApp con el mensaje y el resumen; lo mandás vos.",
    cases: [["nophone", "Uno sin teléfono"], ["empty", "Nadie atrasado"]],
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });
  function cust(id) { return list.filter(function (c) { return c.id === id; })[0]; }
  function build() {
    F.page.classList.add("noscroll");
    F.aside.innerHTML = '<button class="link" data-go="customers">' + icon("arrow-left", "ic-16") + " Volver a Clientes</button>";
    var tot = list.reduce(function (a, c) { return a + c.lateAmount; }, 0);
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow"><b>Sin conexión.</b> «Recordar» necesita conexión; se puede cobrar.</span></div>' : "") +
      (list.length ? '<div class="rc-kpis" style="--n:3;margin-bottom:16px;flex:none"><div class="rc-kpi bad"><span class="k">' + icon("alert", "ic-16") + 'Atrasados</span><span class="v">' + list.length + '</span><span class="s">clientes</span></div><div class="rc-kpi"><span class="k">' + icon("clock", "ic-16") + 'Atrasado</span><span class="v money">' + money(tot) + '</span><span class="s">de más de ' + D.LATE_DAYS + ' días</span></div><div class="rc-kpi"><span class="k">' + icon("receipt-money", "ic-16") + 'Deben en total</span><span class="v money">' + money(list.reduce(function (a, c) { return a + c.debt; }, 0)) + '</span><span class="s">con lo que todavía no está atrasado</span></div></div>' : "") +
      '<div class="rc-split wide-list"><section class="card rc-list"><div class="rc-sum"></div><div class="rc-rows scroll-thin"></div></section><section class="card rc-detail scroll-thin"></section></div>';
    FB2.iconize(F.page); FB2.wireGo(F.app);
    drawList(); drawDetail();
  }
  function drawList() {
    var rows = FB2.$(".rc-rows");
    FB2.$(".rc-sum").innerHTML = '<span class="grow"><b>' + list.length + "</b> " + (list.length === 1 ? "cliente" : "clientes") + ", del que más días lleva al que menos</span>";
    if (!list.length) { rows.innerHTML = '<div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>No hay nadie atrasado</h3><p>Nadie tiene algo sin pagar de hace más de " + D.LATE_DAYS + " días. Los días se ajustan en Administración.</p></div>"; FB2.iconize(rows); return; }
    rows.innerHTML = '<div class="grid-h rc-gh tr-grid"><span>Cliente</span><span class="r">Días</span><span class="r">Atrasado</span><span class="r">Debe</span></div>' + list.map(function (c) {
      return '<div class="row rc-row tr-grid' + (c.id === sel ? " sel" : "") + '" data-row data-c="' + c.id + '"><div class="cu-n"><span class="avatar">' + DE.initials(c.name) + '</span><div class="t"><b>' + esc(c.name) + '</b><span class="hint">' + (c.phone ? esc(c.phone) : '<span style="color:var(--warn-fg)">' + icon("warning", "ic-16") + " Falta el teléfono</span>") + (sent[c.id] ? " · " + icon("checkmark", "ic-16") + " recordado hoy" : "") + "</span></div></div>" +
        '<span class="r"><span class="tag bad">' + c.late + '</span></span><b class="r money cf-bad">' + money(c.lateAmount) + '</b><b class="r money">' + money(c.debt) + "</b></div>";
    }).join("");
    FB2.iconize(rows);
    FB2.$$(".rc-row", rows).forEach(function (r) { r.onclick = function () { choose(r.dataset.c); }; r.ondblclick = function () { FB2.go("customer", { c: r.dataset.c }); }; });
  }
  function choose(id) { sel = id; FB2.$$(".rc-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.c === id); }); drawDetail(); }
  function drawDetail() {
    var box = FB2.$(".rc-detail"), c = sel ? cust(sel) : null;
    if (!c) { box.innerHTML = '<div class="coach">' + icon("lightbulb") + "<b>Cómo se recuerda</b><ul><li>«Recordar» abre WhatsApp con el mensaje armado y el enlace al resumen de cuenta.</li><li>El mensaje no sale solo: lo mandás vos desde WhatsApp.</li><li>Al cobrar, el cliente sale de esta lista.</li></ul></div>"; FB2.iconize(box); return; }
    var canPay = FB2.can("Cobrar cuentas corrientes"), canRem = canPay || FB2.can("Administrar clientes");
    var msg = "Hola " + esc(c.name.split(" ")[0]) + ", ¿cómo estás? Te escribimos de " + D.BUSINESS.name + ". Te queda un saldo de " + money(c.debt) + ", lo más viejo de hace " + c.late + " días.<br>El resumen, acá: ferrebress.example/r/7Fq2<br>Cualquier cosa, avisanos. ¡Gracias!";
    box.innerHTML = '<header class="rc-dh"><span class="avatar xl">' + DE.initials(c.name) + '</span><div class="grow"><h2>' + esc(c.name) + '</h2><span class="hint">' + esc(c.phone || "Sin teléfono") + '</span></div><button class="btn subtle" data-go="customer" data-go-params=\'{"c":"' + c.id + '"}\'>Abrir la ficha ' + icon("chevron-right", "ic-16") + "</button></header>" +
      '<div class="rc-acts">' + (canRem ? '<button class="btn primary" data-key="R" data-a="rem" data-net' + (c.phone ? "" : " disabled") + ">" + icon("chat") + "Recordar por WhatsApp</button>" : "") + (canPay ? '<button class="btn" data-key="C" data-a="pay" data-net="work">' + icon("money") + "Cobrar</button>" : "") + "</div>" +
      (c.phone ? (canRem ? '<div class="rc-sec"><h3>El mensaje</h3><div class="re-wa"><div class="re-wa-to">' + icon("chat") + esc(c.phone) + '</div><div class="re-wa-msg">' + msg + "</div></div></div>" : "")
        : '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>Le falta el teléfono.</b> Cargalo en su ficha para mandarle el recordatorio.</span><button class="btn" data-go="customer" data-go-params=\'{"c":"' + c.id + '","case":"data"}\'>Cargar el teléfono</button></div>') +
      '<div class="rc-sec"><h3>Lo que debe</h3><div class="cf-tab ph">' + c.unpaid.map(function (u) { return '<div><span class="d"><b>' + esc(u.inv) + '</b><span class="hint">' + u.date + " · " + u.days + " días</span></span><b class=\"money" + (u.days > D.LATE_DAYS ? " cf-bad" : "") + '">' + money(u.left) + "</b></div>"; }).join("") + '<div class="tot"><span class="d"><b>Debe</b></span><b class="money">' + money(c.debt) + "</b></div></div></div>";
    FB2.iconize(box); FB2.wireGo(box);
    var b;
    if ((b = box.querySelector("[data-a=rem]"))) b.onclick = function () { DE.whatsapp(c.phone, msg.replace(/<br>/g, "\n"), function () { sent[c.id] = true; drawList(); }); };
    if ((b = box.querySelector("[data-a=pay]"))) b.onclick = function () { FB2.openCharge({ mode: "account", customer: c, onDone: function (r) { var paid = Math.min(c.debt, r.total || c.debt); c.debt -= paid; var i = list.indexOf(c); if (!c.debt || paid >= c.lateAmount) { list.splice(i, 1); sel = list[i] ? list[i].id : list.length ? list[0].id : null; } build(); FB2.toast("Cobrado " + money(paid) + " a " + esc(c.name) + ".", {}); } }); };
  }
  function onKey(e) {
    if (e.key === "Enter" && sel && !/INPUT|BUTTON/.test(document.activeElement.tagName)) { FB2.go("customer", { c: sel }); return true; }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !/INPUT/.test(document.activeElement.tagName)) {
      var rows = FB2.$$(".rc-row"); if (!rows.length) return false;
      var i = rows.findIndex(function (r) { return r.dataset.c === sel; });
      i = i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      choose(rows[i].dataset.c); rows[i].scrollIntoView({ block: "nearest" }); return true;
    }
    return false;
  }
})();
