/* Versión 2 · Negocio → Clientes en el celular (13 · pantalla 1). Los dos totales (filtran), el acceso a «Para recordar»,
   el buscador, los filtros en pastillas y la lista; al tocar uno se abre su ficha. Dar de alta, en el «…» y en «+». */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, q = "", filt = C === "late" ? "late" : "", list = C === "empty" ? [] : DE.CUSTOMERS.slice();
  var FILTERS = [["debt", "Con deuda"], ["late", "Atrasados"], ["credit", "A favor"], ["gone", "De baja"]];

  FB2.screen({
    id: "customers", part: "business", tab: "customers", title: "Clientes", icon: "people",
    cases: [["late", "Filtro «Atrasados»"], ["empty", "Sin clientes"]],
    dots: function () { return [{ label: "Dar de alta", icon: "person-add", perm: "Administrar clientes", net: true, act: add }, { label: "Para recordar", icon: "alert", act: function () { FB2.go("to-remember"); } }]; },
    render: function (f) { F = f; build(); }
  });
  function add() { FB2.newCustomer({ onSaved: function (c) { FB2.toast("Guardado " + esc(c.name), {}); } }); }
  function build() {
    if (FB2.can("Administrar clientes")) { var nb = FB2.h('<button class="p-ib" aria-label="Dar de alta un cliente" data-net>' + icon("person-add") + "</button>"); F.actions.insertBefore(nb, F.actions.firstChild); nb.onclick = add; }
    var off = FB2.offline();
    F.page.innerHTML = (off ? '<div class="msgbar ' + (S.ow ? "info" : "warn") + '">' + icon("wifi-off") + '<span class="grow">' + (S.ow ? "Saldos de las 12:38 · se puede cobrar" : "Lo último, de las 12:38") + "</span></div>" : "") +
      '<div class="rc-kpis cu-kpis" style="--n:2"></div><button class="cu-rem" data-go="to-remember"></button><div class="rc-find"><div class="input touch">' + icon("search") + '<input id="q" placeholder="Nombre, teléfono o CUIT" autocomplete="off"></div></div><div class="rc-chips hidden-scroll"></div><div class="cu-list' + (off && !S.ow ? " net-gray" : "") + '"></div>';
    FB2.iconize(F.page); FB2.wireGo(F.page);
    var qi = FB2.$("#q"); qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; draw(); }, 120); };
    draw();
  }
  function match(c, f) { return f === "debt" ? !c.gone && c.debt > 0 : f === "late" ? !c.gone && c.late > 0 : f === "credit" ? !c.gone && c.credit > 0 : f === "gone" ? !!c.gone : !c.gone; }
  function draw() {
    var act = list.filter(function (c) { return !c.gone; }), late = act.filter(function (c) { return c.late; });
    var kb = F.page.querySelector(".cu-kpis");
    kb.innerHTML = '<button class="rc-kpi" data-k="debt" aria-pressed="' + (filt === "debt") + '"><span class="k">Deben</span><span class="v money">' + money(act.reduce(function (a, c) { return a + c.debt; }, 0)) + '</span></button><button class="rc-kpi ok" data-k="credit" aria-pressed="' + (filt === "credit") + '"><span class="k">A favor</span><span class="v money">' + money(act.reduce(function (a, c) { return a + c.credit; }, 0)) + "</span></button>";
    FB2.$$("[data-k]", kb).forEach(function (b) { b.onclick = function () { filt = filt === b.dataset.k ? "" : b.dataset.k; draw(); }; });
    var rm = F.page.querySelector(".cu-rem");
    rm.innerHTML = icon("alert") + '<span class="grow"><b>Para recordar</b><span class="t2">' + late.length + " atrasados · " + money(late.reduce(function (a, c) { return a + c.lateAmount; }, 0)) + "</span></span>" + icon("chevron-right");
    rm.style.display = late.length ? "" : "none";
    var ch = F.page.querySelector(".rc-chips");
    ch.innerHTML = '<button class="rc-chip" data-f="" aria-pressed="' + !filt + '">Todos</button>' + FILTERS.map(function (x) { return '<button class="rc-chip" data-f="' + x[0] + '" aria-pressed="' + (filt === x[0]) + '">' + x[1] + "</button>"; }).join("");
    FB2.$$("[data-f]", ch).forEach(function (b) { b.onclick = function () { filt = b.dataset.f; draw(); }; });
    var v = D.norm(q.trim()).replace(/[-\s]/g, "");
    var ls = list.filter(function (c) { return match(c, filt) && (!v || D.norm(c.name + c.phone + (c.doc || "")).replace(/[-\s]/g, "").indexOf(v) >= 0); }).sort(function (a, b) { return a.name.localeCompare(b.name, "es"); });
    var box = F.page.querySelector(".cu-list");
    box.innerHTML = !ls.length ? '<div class="empty"><div class="art">' + icon(list.length ? "search" : "people") + "</div><h3>" + (list.length ? "Nadie con eso" : "Todavía no hay clientes") + "</h3><p>" + (list.length ? (filt ? "Hay un filtro puesto." : "") : "Se guardan al venderles" + (FB2.can("Administrar clientes") ? " o con «+»." : ".")) + "</p>" + (filt ? '<button class="btn touch" data-a="nofilt">Sacar el filtro</button>' : "") + "</div>"
      : '<div class="p-list">' + ls.map(function (c) {
        var bal = DE.balance(c);
        return '<button class="p-row' + (c.gone ? " dim" : "") + '" data-c="' + c.id + '" style="width:100%;border-left:0;border-right:0;border-top:0;text-align:left"><span class="avatar">' + DE.initials(c.name) + '</span><span class="grow"><span class="t1">' + esc(c.name) + '</span><span class="t2">' + esc(c.phone || "Sin teléfono") + "</span>" + (c.late || c.gone ? '<span class="tags">' + (c.late ? '<span class="tag bad">Atrasado ' + c.late + " días</span>" : "") + (c.gone ? '<span class="tag">De baja</span>' : "") + "</span>" : "") + '</span><span class="amt"><b class="bal ' + bal.kind + '">' + (bal.kind === "zero" ? "" : money(bal.n)) + '</b><span class="t2">' + (bal.kind === "debt" ? "debe" : bal.kind === "credit" ? "a favor" : "") + "</span></span></button>";
      }).join("") + "</div>";
    FB2.iconize(box);
    var nf = box.querySelector("[data-a=nofilt]"); if (nf) nf.onclick = function () { filt = ""; draw(); };
    FB2.$$("[data-c]", box).forEach(function (b) { b.onclick = function () { FB2.go("customer", { c: b.dataset.c }); }; });
  }
})();
