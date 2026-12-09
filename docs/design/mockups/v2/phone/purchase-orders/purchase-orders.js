/* Versión 2 · Depósito → Pedidos a proveedores en el celular (11 · pantalla 2). Los dos números que filtran, la lista y,
   abajo, «Armar pedido». */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, q = "", onlyWait = false, onlyLate = S["case"] === "late", all = S["case"] === "empty" ? [] : DEP.ORDERS;
  FB2.screen({
    id: "purchase-orders", part: "deposit", tab: "purchase-orders", title: "Pedidos", icon: "clipboard-text-ltr", perm: "Encargar compras", permWhat: "ver los pedidos", dock: true,
    cases: [["late", "Atrasados"], ["empty", "Sin pedidos"]],
    dots: function () { return [{ label: "Por estado", icon: "filter", act: function () { FB2.menu(null, Object.keys(DEP.STATES).map(function (k) { return { label: DEP.STATES[k][0], icon: DEP.STATES[k][2], act: function () { q = DEP.STATES[k][0]; FB2.$("#q").value = q; draw(); } }; })); } },
      { label: "Ir a Para comprar", icon: "shopping-bag", act: function () { FB2.go("to-buy"); } }]; },
    render: function (fr) { F = fr; build(); }
  });
  function build() {
    F.dock.innerHTML = '<button class="btn touch primary" data-net data-a="new">' + icon("add", "ic-24") + "Armar pedido</button>";
    FB2.iconize(F.dock); F.dock.querySelector("[data-a=new]").onclick = function () { FB2.go("purchase-order", { "case": "new" }); };
    F.page.innerHTML = '<div class="dp-pkpis"></div><div class="input touch">' + icon("search") + '<input id="q" placeholder="Proveedor o producto" autocomplete="off"></div><div class="po-plist"></div>';
    FB2.iconize(F.page); FB2.$("#q").oninput = function () { q = this.value; draw(); };
    draw();
  }
  function draw() {
    var k = F.page.querySelector(".dp-pkpis");
    k.innerHTML = '<button class="dp-pkpi" data-k="w" aria-pressed="' + onlyWait + '"><span class="t2">Esperan</span><b>' + all.filter(DEP.waiting).length + '</b></button><button class="dp-pkpi bad" data-k="l" aria-pressed="' + onlyLate + '"><span class="t2">Atrasados</span><b>' + all.filter(DEP.late).length + "</b></button>";
    FB2.$$("[data-k]", k).forEach(function (b) { b.onclick = function () { if (b.dataset.k === "w") onlyWait = !onlyWait; else onlyLate = !onlyLate; draw(); }; });
    var xs = all.filter(function (o) { if (onlyWait && !DEP.waiting(o)) return false; if (onlyLate && !DEP.late(o)) return false;
      if (q) { var hay = DEP.sup(o.sid).name + " " + DEP.STATES[o.state][0] + " " + o.lines.map(function (l) { return D.product(l.pid).desc; }).join(" "); if (D.norm(hay).indexOf(D.norm(q)) < 0) return false; } return true; });
    var box = F.page.querySelector(".po-plist");
    box.innerHTML = !xs.length ? '<div class="empty"><div class="art">' + icon("clipboard-text-ltr") + "</div><h3>" + (all.length ? "Sin resultados" : "Sin pedidos") + "</h3>" + (all.length ? "" : '<button class="btn touch" data-go="to-buy">Ir a Para comprar</button>') + "</div>"
      : '<div class="p-list">' + xs.map(function (o) { var n = o.lines.length, got = o.lines.filter(function (l) { return l.got != null && l.got >= l.qty; }).length;
        return '<button class="p-row dp-prow" data-o="' + o.id + '"><span class="grow"><span class="t1">' + esc(DEP.sup(o.sid).name) + '</span><span class="t2">' + o.id + " · " + o.date + (DEP.waiting(o) ? " · " + o.days + " días" : "") + (o.state !== "draft" ? " · llegó " + got + "/" + n : " · " + n + " renglones") + '</span></span><span class="dp-pq">' + DEP.stateTag(o.state).replace(/Recibido en parte/, "En parte").replace(/Cerrado incompleto/, "Incompleto") + (DEP.late(o) ? '<span class="tag bad">Atrasado</span>' : "") + "</span></button>"; }).join("") + "</div>";
    FB2.iconize(box); FB2.wireGo(box);
    FB2.$$("[data-o]", box).forEach(function (b) { b.onclick = function () { FB2.go("purchase-order", { o: b.dataset.o }); }; });
  }
})();
