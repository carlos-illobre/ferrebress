/* Versión 2 · Depósito → Para comprar en el celular (11 · pantalla 1). Por proveedor: cada renglón con su casilla, por
   qué está y la cantidad; al tocarlo, una hoja para cambiar la cantidad (en cajas si «viene de a N») o el proveedor.
   Debajo de cada proveedor, «Armar pedido». */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty, money = FB2.money;
  var costs = FB2.can("Ver costos");
  var F, why = "", rows = S["case"] === "empty" ? [] : DEP.TO_BUY.map(function (r) { var p = D.product(r.pid); return { r: r, p: p, sid: r.sid, n: p.pack ? DEP.boxes(p, r.suggested) * p.pack : r.suggested, on: r.suggested > 0 }; });
  var WHYS = [["low", "Stock bajo"], ["cust", "Clientes"], ["nosale", "No llevó"]];

  FB2.screen({
    id: "to-buy", part: "deposit", tab: "to-buy", title: "Para comprar", icon: "shopping-bag", perm: "Encargar compras", permWhat: "ver lo que hay que comprar",
    cases: [["edit", "Cambiando una cantidad"], ["empty", "Nada para comprar"]],
    dots: function () { return [{ label: "Actualizar", icon: "arrow-sync", net: true, act: function () { FB2.toast("Al día", { kind: "ok" }); } }]; },
    render: function (fr) { F = fr; build(); }
  });
  function has(x, k) { return x.r.why.some(function (w) { return w.k === k; }); }
  function cost(x) { var s = (x.p.s || []).filter(function (e) { return e.sid === x.sid; })[0]; return s ? s.cost : x.p.c; }
  function amount(x) { return x.p.pack ? (x.n / x.p.pack) + (x.n / x.p.pack === 1 ? " caja" : " cajas") : qty(x.n, x.p.unit); }
  function build() { draw(); if (S["case"] === "edit") edit(rows[0]); }
  function draw() {
    var xs = rows.filter(function (x) { return !why || has(x, why); });
    var html = '<div class="dp-pchips hidden-scroll">' + WHYS.map(function (w) { return '<button class="fchip" data-w="' + w[0] + '" aria-pressed="' + (why === w[0]) + '">' + (why === w[0] ? icon("checkmark") : "") + w[1] + '<span class="n">' + rows.filter(function (x) { return has(x, w[0]); }).length + "</span></button>"; }).join("") + "</div>" +
      '<div class="t2">' + rows.length + " productos · calculado 11:40</div>";
    if (!rows.length) html += '<div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>Nada para comprar</h3></div>";
    var by = {}, order = []; xs.forEach(function (x) { var k = x.sid || "none"; if (!by[k]) { by[k] = []; order.push(k); } by[k].push(x); });
    order.sort(function (a, b) { return a === "none" ? 1 : b === "none" ? -1 : 0; });
    var firstBlue = order.filter(function (k) { return k !== "none" && by[k].some(function (x) { return x.on; }); })[0];   // un solo azul por pantalla: el del primero
    html += order.map(function (k) { var g = by[k], on = g.filter(function (x) { return x.on; });
      return '<div class="dp-pgh"><span class="grow"><b>' + (k === "none" ? "Sin proveedor" : esc(DEP.sup(k).name)) + "</b></span>" + (costs && k !== "none" ? '<span class="t2">' + money(on.reduce(function (a, x) { return a + (cost(x) || 0) * x.n; }, 0)) + "</span>" : "") + "</div>" +
        '<div class="p-list">' + g.map(function (x) { var i = rows.indexOf(x);
          return '<div class="p-row tb-prow" data-i="' + i + '"><input type="checkbox" class="dp-check tb-pc" data-on' + (x.on ? " checked" : "") + (k === "none" ? " disabled" : "") + ' aria-label="Tildar">' +
            '<button class="grow tb-pb"><span class="t1">' + esc(x.p.desc) + '</span><span class="t2">' + x.r.why.map(function (w) { return w.k === "low" ? "Stock bajo" : w.k === "cust" ? w.who.split(" ")[0] + ": " + w.n : "No llevó ×" + w.n; }).join(" · ") + " · hay " + DEP.stockText(x.p) + "</span></button>" +
            '<span class="dp-pq"><b class="num">' + amount(x) + "</b>" + (x.p.pack ? '<span class="t2">' + x.n + " un.</span>" : "") + "</span></div>"; }).join("") + "</div>" +
        (k !== "none" ? '<button class="btn touch ' + (on.length && k === firstBlue ? "primary" : "") + '" style="width:100%" data-make="' + k + '" data-net' + (on.length ? "" : " disabled") + ">" + icon("clipboard-text-ltr") + "Armar pedido" + (on.length ? " · " + on.length : "") + "</button>" : "");
    }).join("");
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$$("[data-w]", F.page).forEach(function (b) { b.onclick = function () { why = why === b.dataset.w ? "" : b.dataset.w; draw(); }; });
    FB2.$$(".tb-prow", F.page).forEach(function (r) { var x = rows[r.dataset.i];
      r.querySelector("[data-on]").onchange = function () { if (this.checked && !x.n) { this.checked = false; edit(x); return; } x.on = this.checked; draw(); };
      r.querySelector(".tb-pb").onclick = function () { edit(x); }; });
    FB2.$$("[data-make]", F.page).forEach(function (b) { b.onclick = function () { FB2.go("purchase-order", { "case": "draft" }); }; });
  }
  function edit(x) {
    var p = x.p, v = p.pack ? x.n / p.pack : x.n;
    var L = FB2.sheet({ title: "", body: "", foot: '<button class="btn primary" data-a="ok">Listo</button>' });
    function render() {
      L.setTitle('<span class="st-p">' + D.thumb(p) + '<span class="dp-d"><b style="font-size:15px">' + esc(p.desc) + '</b><span class="t2">' + esc(DEP.sup(x.sid).name) + "</span></span></span>", { html: true }); L.body.innerHTML = '<div class="dp-tags">' + x.r.why.map(DEP.why).join("") + "</div>" +
        '<dl class="kv" style="margin:12px 0"><dt>Hay</dt><dd>' + DEP.stockText(p) + "</dd><dt>Mínimo</dt><dd>" + (p.min ? qty(p.min, p.unit) : "—") + "</dd><dt>Ya pedido</dt><dd>" + (x.r.ordered ? qty(x.r.ordered, p.unit) : "—") + "</dd><dt>Sugerida</dt><dd>" + qty(x.r.suggested, p.unit) + "</dd>" + (costs ? "<dt>Costo</dt><dd>" + money(cost(x)) + " c/u</dd>" : "") + "</dl>" +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><span><b>' + (p.pack ? "Cajas" : "Cantidad") + "</b>" + (p.pack ? '<span class="t2" style="display:block">de ' + p.pack + " · " + v * p.pack + " un.</span>" : "") + '</span><div class="stepper"><button data-st="-1" aria-label="Menos">' + icon("subtract") + '</button><input id="tq" value="' + v + '" inputmode="numeric"><button data-st="1" aria-label="Más">' + icon("add") + "</button></div></div>" +
        ((p.s || []).length > 1 ? '<button class="btn subtle" style="margin-top:12px" data-a="sup">' + icon("arrow-swap") + "Otro proveedor</button>" : "") +
        (has(x, "nosale") ? '<button class="btn subtle danger" style="margin-top:4px" data-a="rm">' + icon("delete") + "Quitar</button>" : "");
      FB2.iconize(L.el);
      FB2.$$("[data-st]", L.body).forEach(function (b) { b.onclick = function () { v = Math.max(0, v + Number(b.dataset.st)); render(); }; });
      L.body.querySelector("#tq").oninput = function () { v = Number(this.value) || 0; };
      var sb = L.body.querySelector("[data-a=sup]"); if (sb) sb.onclick = function () { FB2.menu(null, p.s.map(function (s) { return { label: DEP.sup(s.sid).name + (costs ? " · " + money(s.cost) : ""), icon: s.sid === x.sid ? "checkmark" : "building-retail", act: function () { x.sid = s.sid; L.close(true); draw(); FB2.toast("Pasó a " + DEP.sup(s.sid).name, { undo: function () {} }); } }; })); };
      var rm = L.body.querySelector("[data-a=rm]"); if (rm) rm.onclick = function () { var i = rows.indexOf(x); rows.splice(i, 1); L.close(true); draw(); FB2.toast("Quitado", { undo: function () { rows.splice(i, 0, x); draw(); } }); };
    }
    render();
    L.el.querySelector("[data-a=ok]").onclick = function () { x.n = p.pack ? v * p.pack : v; x.on = x.n > 0; L.close(true); draw(); };
  }
})();
