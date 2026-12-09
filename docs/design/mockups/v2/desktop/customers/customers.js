/* Versión 2 · Negocio → Clientes en la computadora (13 · pantalla 1). Arriba, lo que deben todos, el saldo a favor de
   todos (filtran al tocarlos) y el acceso a «Para recordar»; abajo, el buscador, los filtros y la lista en orden
   alfabético. Letras fijas: B busca · C le cobra al elegido · N da de alta. Enter abre la ficha. En el «…» de la
   pantalla, dar de alta, «Para recordar» y los filtros. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, q = C === "nothing" ? "Zapata" : "", filt = C === "late" ? "late" : "", goneAll = false, list = C === "empty" ? [] : DE.CUSTOMERS.slice();
  var sel = null;
  var FILTERS = [["debt", "Con deuda"], ["late", "Atrasados"], ["credit", "Con saldo a favor"], ["gone", "Dados de baja"]];

  FB2.screen({
    id: "customers", part: "business", tab: "customers", title: "Clientes", icon: "people",
    sub: "Las cuentas corrientes, los saldos a favor y los datos de cada cliente. Un cliente se guarda al venderle o desde acá.",
    cases: [["late", "Filtro «Atrasados»"], ["nothing", "Una búsqueda sin nada"], ["empty", "Sin clientes"]],
    dots: function () {
      return [{ head: "Clientes" }, { label: "Dar de alta un cliente", icon: "person-add", key: "N", perm: "Administrar clientes", net: true, act: add },
        { label: "Para recordar", icon: "alert", key: "P", act: function () { FB2.go("to-remember"); } }, { head: "Filtros" }]
        .concat(FILTERS.map(function (x) { return { label: x[1], icon: filt === x[0] ? "checkmark" : "filter", act: function () { filt = filt === x[0] ? "" : x[0]; draw(); } }; }))
        .concat(filt === "gone" ? [{ label: "Solo con deuda o saldo", icon: goneAll ? "checkmark" : "filter", act: function () { goneAll = !goneAll; draw(); } }] : []);
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function add() { FB2.newCustomer({ onSaved: function (c) { FB2.toast("Se guardó " + esc(c.name) + ".", { action: ["Abrir su ficha", function () { FB2.go("customer", { c: "js" }); }] }); } }); }
  function build() {
    F.page.classList.add("noscroll");
    if (FB2.can("Administrar clientes")) { var nb = FB2.h('<button class="btn" data-key="N" data-net>' + icon("person-add") + "Cliente nuevo</button>"); F.actions.insertBefore(nb, F.actions.firstChild); nb.onclick = add; }
    var off = FB2.offline();
    F.aside.innerHTML = off ? '<span class="hint">' + icon("clock", "ic-16") + (S.ow ? " Saldos de las 12:38, guardados en este dispositivo" : " Lo último que se vio, de las 12:38") + "</span>" : "";
    F.page.innerHTML = (off && !S.ow ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow"><b>Sin conexión.</b> Se ve lo último, de las 12:38. Este dispositivo no trabaja sin conexión.</span><button class="btn subtle" data-a="retry">Reintentar</button></div>' : off ? '<div class="msgbar info">' + icon("wifi-off") + '<span class="grow"><b>Sin conexión.</b> La lista y los saldos son los guardados en este dispositivo, de las 12:38. Se puede cobrar.</span></div>' : "") +
      '<div class="kpis cu-kpis" style="--n:3"></div>' +
      '<section class="card rc-list cu-card' + (off && !S.ow ? " net-gray" : "") + '"><div class="rc-top"><div class="input lg" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá por nombre, teléfono o CUIT" autocomplete="off" value="' + esc(q) + '"><span class="kbd">↑ ↓</span></div></div><div class="fchips inset"></div><div class="rc-sum"></div><div class="rc-rows scroll-thin"></div></section>';
    FB2.iconize(F.page);
    var rt = F.page.querySelector("[data-a=retry]"); if (rt) rt.onclick = function () { FB2.toast("Sigue sin conexión.", { kind: "warn" }); };
    var qi = FB2.$("#q"); qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; draw(); }, 100); };
    draw(); setTimeout(function () { qi.focus(); }, 40);
  }
  function draw() { drawKpis(); drawChips(); drawList(); }
  function drawKpis() {
    var act = list.filter(function (c) { return !c.gone; }), debt = act.reduce(function (a, c) { return a + c.debt; }, 0), cred = act.reduce(function (a, c) { return a + c.credit; }, 0);
    var late = act.filter(function (c) { return c.late; }), box = FB2.$(".cu-kpis");
    box.innerHTML = '<button class="kpi" data-k="debt" aria-pressed="' + (filt === "debt") + '"><span class="kpi-l">' + icon("receipt-money", "ic-16") + 'Deben todos</span><span class="v money">' + money(debt) + '</span><span class="kpi-s">' + act.filter(function (c) { return c.debt; }).length + " clientes con deuda · tocá para verlos</span>" + (filt === "debt" ? '<span class="check">' + icon("checkmark-circle-f") + "</span>" : "") + "</button>" +
      '<button class="kpi ok" data-k="credit" aria-pressed="' + (filt === "credit") + '"><span class="kpi-l">' + icon("savings", "ic-16") + 'Saldo a favor</span><span class="v money">' + money(cred) + '</span><span class="kpi-s">' + act.filter(function (c) { return c.credit; }).length + " clientes · se usa al comprar</span>" + (filt === "credit" ? '<span class="check">' + icon("checkmark-circle-f") + "</span>" : "") + "</button>" +
      '<button class="kpi ' + (late.length ? "bad" : "") + '" data-go="to-remember"><span class="kpi-l">' + icon("alert", "ic-16") + 'Para recordar</span><span class="kpi-v">' + late.length + (late.length === 1 ? " atrasado" : " atrasados") + '</span><span class="kpi-s">Más de ' + D.LATE_DAYS + " días sin pagar · " + money(late.reduce(function (a, c) { return a + c.lateAmount; }, 0)) + " atrasado " + icon("chevron-right", "ic-16") + "</span></button>";
    FB2.iconize(box); FB2.wireGo(box);
    FB2.$$("[data-k]", box).forEach(function (b) { b.onclick = function () { filt = filt === b.dataset.k ? "" : b.dataset.k; draw(); }; });
  }
  function drawChips() {
    var box = FB2.$(".fchips");
    box.innerHTML = '<button class="fchip" data-f="" aria-pressed="' + !filt + '">Todos</button>' + FILTERS.map(function (x) { return '<button class="fchip" data-f="' + x[0] + '" aria-pressed="' + (filt === x[0]) + '">' + x[1] + ' <span class="n">' + count(x[0]) + "</span></button>"; }).join("") +
      (filt === "gone" ? '<label class="cu-sub"><input type="checkbox" id="g-all"' + (goneAll ? " checked" : "") + "> con deuda o saldo</label>" : "");
    FB2.$$("[data-f]", box).forEach(function (b) { b.onclick = function () { filt = b.dataset.f; draw(); }; });
    var g = box.querySelector("#g-all"); if (g) g.onchange = function () { goneAll = g.checked; draw(); };
  }
  function match(c, f) { return f === "debt" ? !c.gone && c.debt > 0 : f === "late" ? !c.gone && c.late > 0 : f === "credit" ? !c.gone && c.credit > 0 : f === "gone" ? !!c.gone && (!goneAll || c.debt || c.credit) : !c.gone; }
  function count(f) { return list.filter(function (c) { return match(c, f); }).length; }
  function listed() {
    var v = D.norm(q.trim());
    return list.filter(function (c) { return match(c, filt) && (!v || D.norm(c.name + " " + c.phone + " " + (c.doc || "") + " " + (c.razon || "")).replace(/[-\s]/g, "").indexOf(v.replace(/[-\s]/g, "")) >= 0); }).sort(function (a, b) { return a.name.localeCompare(b.name, "es"); });
  }
  function drawList() {
    var ls = listed(), rows = FB2.$(".rc-rows"), sum = FB2.$(".rc-sum");
    if (!ls.some(function (c) { return c.id === sel; })) sel = ls.length ? ls[0].id : null;
    var fname = (FILTERS.filter(function (x) { return x[0] === filt; })[0] || [0, ""])[1];
    sum.innerHTML = '<span class="grow"><b>' + ls.length + "</b> " + (ls.length === 1 ? "cliente" : "clientes") + (fname ? " · " + fname.toLowerCase() : "") + ", en orden alfabético</span><span class=\"hint\">Enter abre la ficha · Alt + C le cobra</span>";
    if (!ls.length) {
      rows.innerHTML = !list.length ? '<div class="empty"><div class="art">' + icon("people") + '</div><h3>Todavía no hay clientes</h3><p>Un cliente se guarda al venderle: en Cobrar, «Elegir cliente» → <b>Cliente nuevo</b>' + (FB2.can("Administrar clientes") ? ", o desde acá con <b>Cliente nuevo</b> (Alt + N)." : ".") + "</p>" + (FB2.can("Administrar clientes") ? '<button class="btn primary" data-a="add">' + icon("person-add") + "Dar de alta un cliente</button>" : "") + "</div>"
        : '<div class="empty"><div class="art">' + icon("search") + "</div><h3>" + (q ? "Nadie con «" + esc(q) + "»" : "Nadie") + (fname ? " en «" + fname + "»" : "") + "</h3><p>" + (fname ? "El filtro «" + fname + "» está puesto." : "Probá con el teléfono o el CUIT.") + "</p>" + (fname ? '<button class="btn" data-a="nofilt">Sacar el filtro</button>' : "") + (q && FB2.can("Administrar clientes") ? '<button class="btn" data-a="add">' + icon("person-add") + "Dar de alta a «" + esc(q) + "»</button>" : "") + "</div>";
      FB2.iconize(rows);
      var a = rows.querySelector("[data-a=add]"); if (a) a.onclick = add;
      var nf = rows.querySelector("[data-a=nofilt]"); if (nf) nf.onclick = function () { filt = ""; draw(); };
      return;
    }
    var canPay = FB2.can("Cobrar cuentas corrientes");
    rows.innerHTML = '<div class="grid-h rc-gh cu-grid"><span>Cliente</span><span>Teléfono</span><span>Cuenta corriente</span><span class="r">Saldo</span><span></span></div>' + ls.map(function (c) {
      var bal = DE.balance(c);
      return '<div class="row rc-row cu-grid' + (c.id === sel ? " sel" : "") + (c.gone ? " dim" : "") + '" data-row data-c="' + c.id + '"><div class="cu-n"><span class="avatar">' + DE.initials(c.name) + '</span><div class="t"><b>' + esc(c.name) + '</b><span class="cu-tags">' + (c.late ? '<span class="tag bad">' + icon("clock") + "Atrasado · " + c.late + " días</span>" : "") + (c.gone ? '<span class="tag">' + icon("dismiss-circle") + "Dado de baja el " + c.gone + "</span>" : "") + (c.razon ? '<span class="hint">' + esc(c.razon) + "</span>" : "") + "</span></div></div>" +
        "<span>" + (c.phone ? esc(c.phone) : '<span class="hint">Sin teléfono</span>') + "</span><span>" + (c.account ? (c.limit ? "Límite " + money(c.limit) : "Sin límite") : '<span class="hint">No habilitada</span>') + '</span><span class="r bal ' + bal.kind + '">' + (bal.kind === "zero" ? "—" : bal.label) + "</span>" +
        '<span class="r">' + (canPay && c.debt && !c.gone ? '<button class="btn sm cu-pay" data-pay="' + c.id + '" data-net="work" tabindex="-1">' + icon("money") + "Cobrar</button>" : "") + "</span></div>";
    }).join("");
    FB2.iconize(rows);
    FB2.$$(".rc-row", rows).forEach(function (r) { r.onclick = function (e) { if (e.target.closest("[data-pay]")) return; if (sel === r.dataset.c) openIt(); else choose(r.dataset.c); }; r.ondblclick = openIt; });
    FB2.$$("[data-pay]", rows).forEach(function (b) { b.onclick = function () { pay(DE.customer(b.dataset.pay)); }; });
    keyOn();
  }
  function choose(id) { sel = id; FB2.$$(".rc-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.c === id); }); keyOn(); }
  /* La letra C va en el «Cobrar» del renglón elegido: así Alt muestra dónde cae */
  function keyOn() { FB2.$$("[data-pay]").forEach(function (b) { if (b.dataset.pay === sel) b.setAttribute("data-key", "C"); else b.removeAttribute("data-key"); }); }
  function openIt() { if (sel) FB2.go("customer", { c: sel }); }
  function pay(c) {
    if (!c.debt) { FB2.toast(esc(c.name) + " no debe nada.", { kind: "info" }); return; }
    FB2.openCharge({ mode: "account", customer: c, onDone: function (r) { var paid = Math.min(c.debt, r.total || c.debt); c.debt -= paid; if (!c.debt) { c.late = 0; c.lateAmount = 0; } draw(); FB2.toast("Cobrado " + money(paid) + " a " + esc(c.name) + ". Se le mandó el recibo.", {}); } });
  }
  function onKey(e) {
    var qi = FB2.$("#q");
    if (e.key === "Escape" && document.activeElement === qi && qi.value) { qi.value = q = ""; draw(); return true; }
    if (e.key === "Enter" && (document.activeElement === qi || document.activeElement === document.body)) { openIt(); return true; }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && (document.activeElement === qi || !/INPUT/.test(document.activeElement.tagName))) {
      var rows = FB2.$$(".rc-row"); if (!rows.length) return false;
      var i = rows.findIndex(function (r) { return r.dataset.c === sel; });
      i = i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      choose(rows[i].dataset.c); rows[i].scrollIntoView({ block: "nearest" }); return true;
    }
    return false;
  }
})();
