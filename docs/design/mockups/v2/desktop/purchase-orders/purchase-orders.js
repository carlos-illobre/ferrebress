/* Versión 2 · Depósito → Pedidos a proveedores en la computadora (11 · pantalla 2). Arriba, cuántos esperan mercadería y
   cuántos están atrasados (filtran al tocarlos); la lista, del más nuevo al más viejo, con su estado, sus días, sus
   renglones y cuánto llegó. Letras fijas: Alt + P arma un pedido · Alt + B busca. Los filtros, en el «…». */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, q = "", fst = "", fsup = "", onlyWait = false, onlyLate = S["case"] === "late", all = S["case"] === "empty" ? [] : DEP.ORDERS;

  FB2.screen({
    id: "purchase-orders", part: "deposit", tab: "purchase-orders", title: "Pedidos a proveedores", icon: "clipboard-text-ltr", perm: "Encargar compras", permWhat: "ver los pedidos a proveedores",
    sub: "Lo que se le pidió a cada proveedor y en qué quedó. Abrí uno para mandarlo, recibirlo o cerrarlo.",
    cases: [["late", "Solo los atrasados"], ["empty", "Sin pedidos"]],
    dots: function () { return [{ head: "Filtros" }, { label: onlyWait ? "Sacar «Esperan mercadería»" : "Esperan mercadería", icon: "vehicle-truck", key: "E", act: function () { onlyWait = !onlyWait; draw(); } },
      { label: onlyLate ? "Sacar «Atrasados»" : "Atrasados", icon: "clock", key: "T", act: function () { onlyLate = !onlyLate; draw(); } },
      { label: "Por estado…", icon: "filter", key: "S", act: function () { FB2.$("#fst").focus(); } }, { label: "Por proveedor…", icon: "building-retail", key: "R", act: function () { FB2.$("#fsup").focus(); } }]; },
    onKey: onKey,
    render: function (fr) { F = fr; build(); }
  });
  function build() {
    var nb = FB2.h('<button class="btn primary" data-key="P" data-net>' + icon("add") + "Armar pedido</button>"); F.actions.insertBefore(nb, F.actions.firstChild); nb.onclick = function () { FB2.go("purchase-order", { "case": "new" }); };
    F.aside.innerHTML = '<a href="#" class="dp-link" data-go="to-buy">' + icon("shopping-bag") + "Ver lo que hay para comprar</a>";
    F.page.classList.add("noscroll");
    var sups = []; DEP.ORDERS.forEach(function (o) { if (sups.indexOf(o.sid) < 0) sups.push(o.sid); });
    F.page.innerHTML = '<div class="dp"><div class="dp-main"><div class="dp-kpis" style="--n:3"></div><section class="card dp-list"><div class="dp-top"><div class="input lg dp-q" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá por proveedor o producto" autocomplete="off"></div>' +
      '<label class="dp-chip">' + icon("filter") + '<select id="fst"><option value="">Todos los estados</option>' + Object.keys(DEP.STATES).map(function (k) { return '<option value="' + k + '">' + DEP.STATES[k][0] + "</option>"; }).join("") + "</select></label>" +
      '<label class="dp-chip">' + icon("building-retail") + '<select id="fsup"><option value="">Todos los proveedores</option>' + sups.map(function (s) { return '<option value="' + s + '">' + esc(DEP.sup(s).name) + "</option>"; }).join("") + "</select></label></div>" +
      '<div class="dp-rows scroll-thin" data-list></div></section></div><aside class="dp-side scroll-thin"></aside></div>';
    FB2.iconize(F.page);
    FB2.$("#q").oninput = function () { q = this.value; draw(); };
    FB2.$("#fst").onchange = function () { fst = this.value; draw(); };
    FB2.$("#fsup").onchange = function () { fsup = this.value; draw(); };
    draw(); side();
    setTimeout(function () { FB2.$("#q").focus(); }, 40);
  }
  function draw() {
    var wait = all.filter(DEP.waiting), late = all.filter(DEP.late);
    var k = FB2.$(".dp-kpis", F.page);
    k.innerHTML = '<button class="card dp-kpi" data-k="wait" aria-pressed="' + onlyWait + '"><span class="lbl">' + icon("vehicle-truck") + "Esperan mercadería</span><b>" + wait.length + '</b><span class="hint">enviados o recibidos en parte</span></button>' +
      '<button class="card dp-kpi bad" data-k="late" aria-pressed="' + onlyLate + '"><span class="lbl">' + icon("clock") + "Atrasados</span><b>" + late.length + '</b><span class="hint">más de ' + DEP.LATE_DAYS + " días sin llegar</span></button>" +
      '<div class="card dp-kpi"><span class="lbl">' + icon("edit") + "Borradores</span><b>" + all.filter(function (o) { return o.state === "draft"; }).length + '</b><span class="hint">armados y sin mandar</span></div>';
    FB2.iconize(k);
    FB2.$$("[data-k]", k).forEach(function (b) { b.onclick = function () { if (b.dataset.k === "wait") onlyWait = !onlyWait; else onlyLate = !onlyLate; draw(); }; });
    var xs = all.filter(function (o) {
      if (onlyWait && !DEP.waiting(o)) return false; if (onlyLate && !DEP.late(o)) return false; if (fst && o.state !== fst) return false; if (fsup && o.sid !== fsup) return false;
      if (q) { var hay = DEP.sup(o.sid).name + " " + o.id + " " + o.lines.map(function (l) { return D.product(l.pid).desc; }).join(" "); if (D.norm(hay).indexOf(D.norm(q)) < 0) return false; }
      return true; });
    var box = FB2.$("[data-list]", F.page), cols = "96px minmax(0,1fr) 170px 120px 130px 24px";
    if (!xs.length) { box.innerHTML = !all.length ? '<div class="empty"><div class="art">' + icon("clipboard-text-ltr") + "</div><h3>Todavía no hay pedidos</h3><p>Armá uno de cero o empezá por lo que hay para comprar: ahí ya está agrupado por proveedor, con las cantidades sugeridas.</p><div style=\"display:flex;gap:8px\"><button class=\"btn primary\" data-go=\"purchase-order\">Armar pedido</button><button class=\"btn\" data-go=\"to-buy\">Ir a Para comprar</button></div></div>" : '<div class="empty"><h3>Ningún pedido con eso</h3><p>Probá con otra palabra o sacá los filtros.</p></div>'; FB2.iconize(box); FB2.wireGo(box); return; }
    box.innerHTML = '<div class="grid-h" style="grid-template-columns:' + cols + '"><span>Pedido</span><span>Proveedor</span><span>Estado</span><span>Fecha</span><span class="r">Llegó</span><span></span></div>' +
      xs.map(function (o) { var n = o.lines.length, got = o.lines.filter(function (l) { return l.got != null && l.got >= l.qty; }).length;
        return '<div class="row dp-row" data-row data-o="' + o.id + '" style="grid-template-columns:' + cols + '"><b class="num">' + o.id + '</b><span class="dp-d"><b>' + esc(DEP.sup(o.sid).name) + '</b><span class="hint">' + n + " renglones · " + o.lines.slice(0, 2).map(function (l) { return esc(D.product(l.pid).desc.split(" ").slice(0, 3).join(" ")); }).join(", ") + (n > 2 ? "…" : "") + "</span></span>" +
          '<span class="dp-tags">' + DEP.stateTag(o.state) + (DEP.late(o) ? '<span class="tag bad">' + icon("clock") + "Atrasado</span>" : "") + "</span>" +
          '<span class="dp-d"><span>' + o.date + '</span><span class="hint">' + (DEP.waiting(o) ? "hace " + o.days + " días" : o.state === "draft" ? "sin mandar" : "") + "</span></span>" +
          '<span class="dp-n">' + (o.state === "draft" ? '<span class="hint">—</span>' : "<b>" + got + " de " + n + '</b><span class="progress" style="width:80px"><i style="--p:' + (got / n) + '"></i></span>') + "</span>" + icon("chevron-right", "ic-16") + "</div>"; }).join("");
    FB2.iconize(box);
    FB2.$$(".dp-row", box).forEach(function (r) { r.onclick = function () { open(r.dataset.o); }; });
  }
  function open(id) { FB2.go("purchase-order", { o: id }); }
  function side() {
    var s = FB2.$(".dp-side", F.page);
    s.innerHTML = '<div class="coach">' + icon("lightbulb") + "<b>Cómo sigue un pedido</b><div class=\"dp-steps\" style=\"margin-top:8px\">" +
      [["edit", "Borrador", "Se arma desde Para comprar o de cero. Se guarda solo."], ["send", "Enviado", "Por WhatsApp o en PDF. Ya no se edita: se vuelve a mandar."], ["box-checkmark", "Recibido en parte", "Lo que falta sigue esperando."], ["checkmark-circle", "Recibido", "Llegó todo."]]
        .map(function (x) { return '<div class="dp-step"><span class="bul">' + icon(x[0]) + "</span><span><b>" + x[1] + '</b><span class="t2">' + x[2] + "</span></span></div>"; }).join("") +
      "</div><p>Un enviado se puede <b>cancelar</b>; uno recibido en parte, <b>cerrar como incompleto</b> si lo que falta ya no va a llegar.</p></div>" +
      '<div class="coach">' + icon("clock") + "<b>«Atrasado»</b><p>Un pedido enviado que lleva más de " + DEP.LATE_DAYS + " días sin llegar (lo fija Administración). No llegan avisos solos: se ve acá y en el número de Depósito.</p></div>";
    FB2.iconize(s);
  }
  function onKey(e) {
    var inQ = document.activeElement && document.activeElement.id === "q";
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { var rs = FB2.$$(".dp-row", F.page), m = FB2.marked(), i = rs.indexOf(m), dir = e.key === "ArrowDown" ? 1 : -1; if (!rs.length) return false; FB2.setMark(rs[i < 0 ? 0 : Math.max(0, Math.min(rs.length - 1, i + dir))]); if (!inQ) FB2.$("#q").focus(); return true; }
    if (e.key === "Enter") { var mk = FB2.marked(); if (mk && mk.dataset.o) { open(mk.dataset.o); return true; } }
    return false;
  }
})();
