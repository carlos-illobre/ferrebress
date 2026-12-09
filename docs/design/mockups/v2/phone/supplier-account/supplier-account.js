/* Versión 2 · El proveedor en el celular (11 · pantalla 8). Lo que se le debe, sus facturas y sus pagos; abajo,
   «Anotar un pago». La nota de crédito, el plazo y anular, en los «…». */
(function () {
  "use strict";
  var DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, money = FB2.money;
  var Q = new URLSearchParams(location.search), C = S["case"] || "";
  var sid = Q.get("s") || (C === "credit" ? "pin" : C === "favor" ? "her" : "bul");
  var sup = DEP.sup(sid), cat = window.CAT.SUPPLIERS.filter(function (x) { return x.id === sid; })[0] || {};
  var pay = DEP.perm("Registrar pagos a proveedores");
  var d0 = DEP.DEBT.filter(function (d) { return d.sid === sid; })[0] || { debt: 0, late: 0, credit: 0 };
  var st = { debt: d0.debt, late: d0.late, credit: d0.credit };
  var invs = DEP.INVOICES.filter(function (i) { return i.sid === sid; }), remitos = DEP.PURCHASES.filter(function (c) { return c.sid === sid && c.kind === "remito" && !c.cancelled; });
  var pays = JSON.parse(JSON.stringify(DEP.PAYMENTS.filter(function (p) { return p.sid === sid; }))), tab = "inv", F;
  FB2.screen({
    id: "supplier-account", part: "business", tab: "suppliers-debt", icon: "building-retail", title: sup.name, back: "suppliers-debt", noTabs: true, dock: pay,
    perm: "Ver la deuda con proveedores", permWhat: "ver la deuda",
    cases: [["credit", "Nota de crédito por fallados"], ["favor", "Con saldo a favor"]],
    dots: function () { return [{ label: "Nota de crédito", icon: "receipt-money", net: true, perm: "Ver la deuda con proveedores", disabled: !pay, act: credit }, { label: "Cambiar el plazo", icon: "calendar", net: true, disabled: !DEP.perm("Administrar proveedores"), why: "Pide «Administrar proveedores»", act: function () { FB2.menu(null, ["Contado", "30 días", "60 días"].map(function (t) { return { label: t, icon: "calendar", act: function () { FB2.toast("Plazo: " + t, { undo: function () {} }); } }; })); } }]; },
    render: function (fr) { F = fr; draw(); if (C === "credit") setTimeout(credit, 300); }
  });
  function draw() {
    F.page.innerHTML = '<div class="dp-pband"><span class="t2">' + (st.debt ? "Se le debe" : st.credit ? "Saldo a favor" : "No se le debe nada") + '</span><b class="big">' + money(st.debt || st.credit) + "</b>" + (st.late ? '<span class="t2">Vencido ' + money(st.late) + "</span>" : "") + "</div>" +
      '<div class="p-list"><div class="p-row"><span class="grow"><span class="t1">' + esc(cat.seller || "") + '</span><span class="t2">' + esc(cat.phone || "") + " · " + (cat.terms ? cat.terms + " días" : "contado") + '</span></span><a href="#" class="btn icon" aria-label="WhatsApp">' + icon("chat") + "</a></div></div>" +
      '<div class="dp-seg rg-pseg" role="tablist" style="margin-top:12px"><button role="tab" data-t="inv" aria-selected="' + (tab === "inv") + '">Facturas</button><button role="tab" data-t="pay" aria-selected="' + (tab === "pay") + '">Pagos</button></div>' +
      (tab === "inv" ? '<div class="p-list">' + invs.map(function (i) { var left = i.total - i.paid; return '<button class="p-row dp-prow" data-c="' + i.pur + '"><span class="grow"><span class="t1">' + esc(i.doc) + '</span><span class="t2">Vence ' + i.due + (i.paid ? " · pagado " + money(i.paid) : "") + '</span></span><span class="dp-pq"><b class="num">' + money(left) + "</b>" + (i.late ? '<span class="tag bad">Vencida</span>' : "") + "</span></button>"; }).join("") +
        remitos.map(function (c) { return '<button class="p-row dp-prow" data-c="' + c.id + '"><span class="grow"><span class="t1">' + esc(c.doc) + '</span><span class="t2">' + c.date + '</span></span><span class="tag warn">Falta la factura</span></button>'; }).join("") + "</div>"
        : '<div class="p-list">' + pays.map(function (p, i) { return '<button class="p-row dp-prow" data-p="' + i + '"' + (p["void"] ? ' style="opacity:.7"' : "") + '><span class="grow"><span class="t1">' + esc(p.how) + '</span><span class="t2">' + p.date + " · " + esc(p.by.split(" ")[0]) + (p.discount ? " · desc. " + money(p.discount) : "") + "</span>" + (p["void"] ? '<span class="dp-tags"><span class="tag bad">Anulado: ' + esc(p["void"].why) + "</span></span>" : "") + '</span><b class="num"' + (p["void"] ? ' style="text-decoration:line-through"' : "") + ">" + money(p.amount) + "</b></button>"; }).join("") + "</div>");
    FB2.iconize(F.page);
    FB2.$$("[data-t]", F.page).forEach(function (b) { b.onclick = function () { tab = b.dataset.t; draw(); }; });
    FB2.$$("[data-c]", F.page).forEach(function (b) { b.onclick = function () { FB2.go("purchase", { c: b.dataset.c }); }; });
    FB2.$$("[data-p]", F.page).forEach(function (b) { b.onclick = function () { var p = pays[+b.dataset.p]; if (p["void"] || !pay) return; FB2.menu(null, [{ label: "Anular…", icon: "dismiss-circle", danger: true, net: true, act: function () { voidIt(p); } }]); }; });
    if (F.dock) { F.dock.innerHTML = '<button class="btn touch primary" data-net>' + icon("payment", "ic-24") + "Anotar un pago</button>"; FB2.iconize(F.dock); F.dock.firstChild.onclick = payment; }
  }
  function payment() {
    var L = FB2.sheet({ title: "Anotar un pago", body: '<div style="display:grid;gap:12px"><label class="field"><span class="label">Importe</span><span class="input touch"><input id="a" value="142.300" inputmode="decimal"></span></label>' +
      '<div class="dp-seg rg-pseg" role="radiogroup">' + ["Efectivo", "Transf.", "Cheque", "Otro"].map(function (m, i) { return '<button role="radio" data-m="' + m + '" aria-checked="' + (i === 1) + '">' + m + "</button>"; }).join("") + "</div>" +
      '<label class="field"><span class="label">Descuento pronto pago</span><span class="input touch"><input placeholder="0" inputmode="decimal"></span></label>' +
      '<span class="label">Facturas</span>' + invs.map(function (i) { return '<label class="rg-radio"><input type="checkbox" class="dp-check"><span>' + esc(i.doc) + " · " + money(i.total - i.paid) + "</span></label>"; }).join("") +
      '<div class="msgbar info" id="pv">' + icon("info") + '<span class="grow">Sin tildar: va a la más vieja. A 0002-00085002 queda pagada.</span></div></div>', foot: '<button class="btn touch primary" data-a="ok">Anotar $ 142.300 en transf.</button>' });
    var how = "Transf.";
    FB2.$$("[data-m]", L.el).forEach(function (b) { b.onclick = function () { how = b.dataset.m; FB2.$$("[data-m]", L.el).forEach(function (x) { x.setAttribute("aria-checked", x === b); }); L.el.querySelector("[data-a=ok]").textContent = "Anotar $ 142.300 en " + how.toLowerCase(); L.el.querySelector("#pv .grow").textContent = how === "Efectivo" ? "Sale de la caja. A 0002-00085002 queda pagada." : "Sin tildar: va a la más vieja. A 0002-00085002 queda pagada."; }; });
    L.el.querySelector("[data-a=ok]").onclick = function () { L.close(true); var b = JSON.stringify([st, pays]); st.debt -= 142300; st.late = 0; pays.unshift({ how: how, date: "8/12", amount: 142300, by: FB2.PEOPLE[S.who].name, to: [] }); draw(); FB2.toast("Pago anotado", { kind: "ok", ms: 5000, undo: function () { var x = JSON.parse(b); st = x[0]; pays = x[1]; draw(); } }); };
  }
  function credit() {
    var fl = DEP.FAULTY.filter(function (f) { return f.sid === sid && f.qty - f.closed > 0; });
    var L = FB2.sheet({ title: "Nota de crédito", body: '<div style="display:grid;gap:12px"><button class="btn touch">' + icon("camera", "ic-24") + 'Sacar foto</button><label class="field"><span class="label">Número</span><span class="input touch"><input id="n"></span></label><label class="field"><span class="label">Total</span><span class="input touch"><input value="66.320"></span></label>' +
      (fl.length ? '<span class="label">Fallados que cubre</span>' + fl.map(function (f) { return '<label class="rg-radio"><input type="checkbox" class="dp-check" checked><span class="grow">' + esc(DEP.P(f.pid).desc) + '</span><b>' + (f.qty - f.closed) + "</b></label>"; }).join("") : "") + "</div>", foot: '<button class="btn touch primary" data-a="ok">Cargar $ 66.320</button>' });
    L.el.querySelector("[data-a=ok]").onclick = function () { var n = L.el.querySelector("#n"); if (!n.value.trim()) { n.closest(".input").classList.add("invalid"); return; } L.close(true); pays.unshift({ how: "Nota de crédito " + n.value, date: "8/12", amount: 66320, by: FB2.PEOPLE[S.who].name, to: [] }); st.debt = Math.max(0, st.debt - 66320); tab = "pay"; draw(); FB2.toast("Cargada", { kind: "ok", undo: function () { pays.shift(); st.debt += 66320; draw(); } }); };
  }
  function voidIt(p) {
    var L = FB2.sheet({ title: "¿Anular?", body: '<div style="display:grid;gap:12px"><p>La factura vuelve a deber ' + money(p.amount) + "." + (p.cash ? " Queda un ajuste en la caja." : "") + '</p><div class="input touch"><input id="w" placeholder="Motivo (obligatorio)"></div></div>', foot: '<button class="btn touch primary" data-a="ok" style="background:var(--bad)">Anular</button>' });
    L.el.querySelector("[data-a=ok]").onclick = function () { var w = L.el.querySelector("#w"); if (!w.value.trim()) { w.closest(".input").classList.add("invalid"); return; } L.close(true); p["void"] = { why: w.value }; st.debt += p.amount; draw(); };
  }
})();
