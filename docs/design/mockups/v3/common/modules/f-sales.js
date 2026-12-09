/* Bloque F · business-sales · Negocio → Ventas (14 · pantalla 8).
   Los informes de la registradora: los totales en los contadores de paletas (los mismos de Resumen); el reparto
   sale impreso como los informes X de una registradora de verdad (por medio de pago, por persona, por día y por
   hora): se elige apretando su tecla y el papel sale de la impresora, con una barrita de puntos en cada renglón.
   Lo que más se vende es el podio de la vidriera: los tres primeros arriba de sus tarimas y el resto en fila. */
(function () {
  "use strict";
  var V3 = window.V3, F = window.F3, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = F.C, PROFIT = V3.can("Ver la ganancia");
  var PAYS = [["cash", "Efectivo", 198, 2140000], ["debit", "Débito", 96, 1020000], ["credit", "Crédito 1 cuota", 31, 610000], ["credit", "Crédito 3 cuotas", 18, 520000], ["credit", "Crédito 6 cuotas", 5, 180000],
    ["transfer", "Transferencia o QR", 52, 744000], ["account", "Cuenta corriente", 11, 205000], ["credit-bal", "Saldo a favor", 1, 15000]];
  var PEOPLE = [["LF", "Lucía Ferreyra", 151, 2310000], ["MP", "Marcos Paz", 168, 1980000], ["AN", "Ana Núñez", 93, 1144000]];
  var DAYS = [["lu", "Lunes", 74, 958000], ["ma", "Martes", 82, 1098000], ["mi", "Miércoles", 56, 731000], ["ju", "Jueves", 64, 845000], ["vi", "Viernes", 52, 698000], ["sá", "Sábado", 84, 1104000], ["do", "Domingo", 0, 0]];
  var HOURS = [["8", "De 8 a 10", 48, 610000], ["10", "De 10 a 12", 121, 1640000], ["12", "De 12 a 14", 55, 720000], ["14", "De 14 a 16", 34, 480000], ["16", "De 16 a 18", 89, 1150000], ["18", "De 18 a 20", 65, 834000]];
  var RANK = [
    ["screws", "Tornillos autoperforantes 8 × 1\" × 100", "screws", 142, 1207000, 402300, "bul", "Fixser", "un."],
    ["plugs", "Tarugos nylon S8 con tope × 100", "wall-plugs", 131, 838400, 279500, "ace", "Fischer", "un."],
    ["lamp", "Lámpara LED 12 W luz fría E27", "lamp", 118, 318600, 159300, "ele", "Macroled", "un."],
    ["disc", "Disco de corte 115 × 1 mm para metal", null, 96, 249600, 124800, "imp", "Tyrolit", "un."],
    ["paint", "Látex interior blanco mate 4 L", "paint", 22, 1430000, 476700, "pin", "Alba", "un."],
    ["tapeel", "Cinta aisladora 20 m negra", null, 72, 136800, 68400, "ele", "Tacsa", "un."],
    ["teflon", "Cinta de teflón 3/4\" × 10 m", null, 55, 104500, 41800, "her", "Sellador", "un."],
    ["nails", "Clavos punta París 2\"", "nails", 38, 171000, 57000, "bul", "Acindar", "kg"],
    ["hammer", "Martillo carpintero 27 mm mango de fibra", "hammer", 9, 298000, 59600, "ace", "Bahco", "un."],
    ["flete", "Flete a domicilio", null, 14, 98000, null, null, null, "un."]
  ];
  var SUPN = { bul: "Bulonera Centro", ace: "Aceros Litoral", ele: "Eléctrica Moreno", imp: "Importadora Delta", pin: "Pinturas Ribera", her: "Herrajes Oeste" };
  var st = { rep: C === "hour" ? "hour" : "pay", sort: "units", sup: null, brand: null };
  var main;
  var REPS = [["pay", "Medio de pago", "1"], ["who", "Persona", "2"], ["day", "Día de la semana", "3"], ["hour", "Hora", "4"]];

  V3.screen({ id: "business-sales", title: "Cómo va el negocio", perm: "Ver cómo va el negocio", needsNet: true,
    cases: [["hour", "El informe por hora"], ["empty", "Un período sin ventas"]],
    render: function (m) {
      main = m; m.classList.add("bs-screen", "f-office");
      if (C === "empty") F.setPer("today");
      F.head(m, { stops: ["today", "week", "month", "year", "range"], onPick: draw, onRefresh: draw,
        cajon: [{ title: "Los números", items: [F.refreshItem()] }, { title: "Bajar planilla", items: [
          { label: "El informe que está impreso", icon: "download", letter: "I", onClick: function () { F.down("ventas-por-" + st.rep + ".xlsx"); } },
          { label: "Lo que más se vende", icon: "download", letter: "L", onClick: function () { F.down("lo-que-mas-se-vende.xlsx"); } }] }] });
      $(".f-refresh", m).insertAdjacentHTML("afterend", '<div class="bs-notes" data-notes></div>');
      m.appendChild(h('<div class="bs-flaps" data-flaps></div>'));
      m.appendChild(h('<div class="bs-low"><section class="xreport" data-rep></section><section class="podium-box" data-rank></section></div>'));
      draw();
    } });

  function k() { return C === "empty" ? 0 : F.cur().k; }
  function draw() {
    var c = F.cur(), f = $("[data-flaps]", main);
    if (C === "empty") {
      f.innerHTML = '<div class="empty-hint wide"><span class="hand">Hoy todavía no hubo ventas</span><span>Elegí otro período con la perilla.</span></div>'; $("[data-notes]", main).innerHTML = "";
      $("[data-rep]", main).innerHTML = ""; $("[data-rank]", main).innerHTML = ""; return;
    }
    var avg = Math.round(c.total / c.n), pavg = Math.round(c.prev / c.pn), lavg = c.ly ? Math.round(c.ly / c.lyn) : null;
    var cards = [["Vendido", money(c.total), c.total, c.prev, c.ly, "m"], ["Ventas", V3.num(c.n), c.n, c.pn, c.lyn, "n"], ["Promedio por venta", money(avg), avg, pavg, lavg, "m"]];
    var ret = Math.round(38500 * c.k / 100) * 100, retN = Math.max(1, Math.round(6 * c.k)), gain = Math.round(c.total * 0.31 / 100) * 100, noCost = Math.round(98000 * c.k / 100) * 100;
    var pctGain = (gain / (c.total / 1.21) * 100).toFixed(1).replace(".", ",");
    f.innerHTML = '<div class="flaps-ttl">' + esc(c.label.charAt(0).toUpperCase() + c.label.slice(1)) + "</div>" + cards.map(function (x, i) {
      return '<button class="flapcard" data-fc="' + i + '"><span class="fc-name">' + x[0] + "</span>" + F.flap(x[1]) + F.cmp(x[2], x[3], c.prevLabel, "prev") + (PH ? "" : F.cmp(x[2], x[4], c.lyLabel || "", "ly")) + "</button>";
    }).join("");
    var nt = $("[data-notes]", main);
    nt.innerHTML = '<button class="paper-note red" data-ret><small>Lo devuelto</small><b>' + money(ret) + "</b><span>" + retN + (retN === 1 ? " devolución" : " devoluciones") + " · no se resta de lo vendido</span></button>" +
      (PROFIT ? '<button class="paper-note green" data-gain><small>Ganancia bruta</small><b>' + money(gain) + "</b><span>" + pctGain + " % de lo vendido sin IVA · sin costo: " + money(noCost) + "</span></button>" : "");
    $$("[data-fc]", f).forEach(function (b) { b.onclick = function () { var x = cards[+b.getAttribute("data-fc")], fm = x[5] === "n" ? V3.num : money;
      F.explain(x[0], [[c.label, fm(x[2])], [c.prevLabel, fm(x[3])], x[4] != null ? [c.lyLabel, fm(x[4])] : { 0: "Con «este año», el anterior y el del año pasado son el mismo.", 1: "", zero: true }],
        x[0] === "Vendido" ? "Lo cobrado por las ventas del período, con recargos, descuentos y redondeo, con IVA. No cuentan las anuladas ni las que están en espera." : x[0] === "Ventas" ? "Cuántas ventas se emitieron. Las que están en espera no cuentan." : "Lo vendido dividido por la cantidad de ventas."); }; });
    $("[data-ret]", nt).onclick = function () { F.explain("Lo devuelto", [["Devoluciones del período", String(retN)], { 0: "Importe devuelto", 1: money(ret), total: true }], "Se muestra aparte: no se resta del total vendido. Cada devolución cuenta el día en que se hace.", '<button class="btn" data-go="today-sales">' + icon("eye") + "Ver las ventas del día</button>"); };
    var g = $("[data-gain]", nt); if (g) g.onclick = function () { F.explain("Ganancia bruta", [["Vendido sin IVA", money(Math.round(c.total / 1.21 / 100) * 100)], ["Costo de lo vendido (el de cada renglón al vender)", "− " + money(Math.round(c.total / 1.21 / 100) * 100 - gain)], { 0: "Ganancia bruta", 1: money(gain), total: true }],
      "Lo vendido sin costo (ítems libres y servicios) va aparte: " + money(noCost) + ". No se le inventa una ganancia."); };
    drawReport(); drawRank();
  }

  /* El informe X: la tecla elegida y el papel impreso */
  function rows() {
    var c = F.cur();
    if (st.rep === "pay") return F.splitN(F.split(PAYS, c.total, 3), c.n, 2).map(function (r) { return { name: r[1], dot: "var(--pay-" + r[0] + ")", n: r[2], amt: r[3] }; });
    if (st.rep === "who") return F.splitN(F.split(PEOPLE, c.total, 3), c.n, 2).map(function (r) { return { name: r[1], n: r[2], amt: r[3], badge: r[0] }; });
    if (st.rep === "day") {
      var src = c.id === "today" ? [["ma", "Martes", 38, 486000]] : c.id === "week" ? [["lu", "Lunes", 74, 958000], ["ma", "Martes", 38, 486000]] : DAYS;
      return F.splitN(F.split(src, c.total, 3), c.n, 2).map(function (r) { return { name: r[1], n: r[2], amt: r[3], closed: !r[3] }; });
    }
    var hs = c.id === "today" ? HOURS.slice(0, 2) : HOURS;
    return F.splitN(F.split(hs, c.total, 3), c.n, 2).map(function (r) { return { name: r[1], n: r[2], amt: r[3] }; });
  }
  function drawReport() {
    var box = $("[data-rep]", main), c = F.cur(), R = rows(), mx = Math.max.apply(null, R.map(function (r) { return r.amt; })) || 1, tot = R.reduce(function (a, r) { return a + r.amt; }, 0);
    var rep = REPS.filter(function (x) { return x[0] === st.rep; })[0];
    box.innerHTML = '<div class="xkeys" role="tablist" aria-label="Qué informe imprimir">' + REPS.map(function (x) {
      return '<button class="xkey' + (x[0] === st.rep ? " is-down" : "") + '" data-rp="' + x[0] + '" data-key="' + x[2] + '" role="tab" aria-selected="' + (x[0] === st.rep) + '"><span class="xk-cap">' + x[2] + "</span><span>Por " + x[1].toLowerCase() + "</span></button>"; }).join("") + '</div><div class="xslot"></div>';
    var front = '<div class="xpaper"><div class="xp-head"><b>INFORME · POR ' + esc(rep[1].toUpperCase()) + "</b><span>" + esc(c.label) + '</span></div><div class="xp-rows">' + R.map(function (r, i) {
      var pc = tot ? Math.round(r.amt / tot * 100) : 0;
      return '<div class="xp-row" style="--d:' + i * 40 + 'ms"><span class="xp-name">' + (r.dot ? '<i class="z-dot" style="background:' + r.dot + '"></i>' : "") + esc(r.name) + "</span>" +
        (r.closed ? '<span class="xp-closed">cerrado</span>' : '<span class="xp-n">' + V3.num(r.n) + (PH ? "" : " op.") + '</span><b class="xp-amt">' + money(r.amt) + '</b><span class="xp-pc">' + pc + " %</span>") +
        '<span class="xp-bar">' + F.bar(r.amt / mx, r.dot || null) + "</span></div>"; }).join("") +
      '</div><div class="xp-tot"><span>TOTAL</span><b>' + money(tot) + "</b></div></div>";
    var card = F.flipCard({ cls: "xcard print-anim", front: front, backTitle: "El informe por " + rep[1].toLowerCase(), file: "ventas-por-" + st.rep + ".xlsx" });
    box.appendChild(card);
    $$("[data-rp]", box).forEach(function (b) { b.onclick = function () { st.rep = b.getAttribute("data-rp"); drawReport(); }; });
    V3.markList($(".xp-rows", box), ".xp-row");
  }

  /* El podio de la vidriera */
  function drawRank() {
    var box = $("[data-rank]", main), c = F.cur(), kk = c.k;
    var L = RANK.filter(function (r) { return (!st.sup || r[6] === st.sup) && (!st.brand || r[7] === st.brand); }).map(function (r) {
      return { id: r[0], name: r[1], ph: r[2], u: Math.max(1, Math.round(r[3] * kk)), p: Math.round(r[4] * kk / 100) * 100, g: r[5] == null ? null : Math.round(r[5] * kk / 100) * 100, unit: r[8], free: !r[6] };
    });
    var key = st.sort === "units" ? "u" : st.sort === "pesos" ? "p" : "g";
    L.sort(function (a, b) { return (b[key] == null ? -1 : b[key]) - (a[key] == null ? -1 : a[key]); });
    function val(r) { return key === "u" ? V3.qty(r.u, r.unit) : key === "p" ? money(r.p) : r.g == null ? "sin costo" : money(r.g); }
    var sorts = [["units", "Unidades"], ["pesos", "Pesos"]].concat(PROFIT ? [["gain", "Ganancia"]] : []);
    var brands = RANK.filter(function (r) { return r[7]; }).map(function (r) { return r[7]; }).filter(function (b, i, a) { return a.indexOf(b) === i; }).sort();
    var top = L.slice(0, 3), rest = L.slice(3);
    var order = [top[1], top[0], top[2]];
    var front = '<div class="pd-head"><b class="hand">Lo que más se vende</b><div class="pd-ctl">' + F.slider("Ordenar por", sorts, st.sort, "O") +
      '<button class="hang-tag" data-sup data-key="F">' + icon("truck") + "<span>" + esc(st.sup ? SUPN[st.sup] : "Proveedor: todos") + "</span></button>" +
      '<button class="hang-tag" data-brand>' + icon("tag") + "<span>" + esc(st.brand ? "Marca: " + st.brand : "Marca: todas") + "</span></button></div></div>" +
      (!L.length ? '<div class="empty-hint"><span class="hand">Nada con ese filtro</span><span>Probá con otro proveedor o marca.</span></div>' :
      '<div class="podium">' + order.map(function (r, i) {
        if (!r) return '<div class="pd-step empty"></div>';
        var place = i === 1 ? 1 : i === 0 ? 2 : 3;
        return '<button class="pd-step p' + place + '" data-prod="' + r.id + '"><span class="pd-item">' + F.photo(r.ph) + '<span class="pd-name">' + esc(r.name) + "</span></span>" +
          '<span class="pd-block"><span class="pd-place">' + place + '</span><b>' + val(r) + "</b></span></button>"; }).join("") + "</div>" +
      '<div class="pd-rest"><div class="pd-row pd-hd"><span></span><span></span><span></span><span class="pd-c' + (key === "u" ? " on" : "") + '">Unidades</span><span class="pd-c' + (key === "p" ? " on" : "") + '">Pesos</span>' + (PROFIT ? '<span class="pd-c' + (key === "g" ? " on" : "") + '">Ganancia</span>' : "") + "</div>" + rest.map(function (r, i) {
        return '<button class="pd-row" data-prod="' + r.id + '"><span class="pd-n">' + (i + 4) + "</span>" + F.photo(r.ph) + '<span class="pd-rn">' + esc(r.name) + (r.free ? ' <small class="mark gray">servicio</small>' : "") + "</span>" +
          '<span class="pd-c' + (key === "u" ? " on" : "") + '">' + V3.qty(r.u, r.unit) + '</span><span class="pd-c' + (key === "p" ? " on" : "") + '">' + money(r.p) + "</span>" + (PROFIT ? '<span class="pd-c' + (key === "g" ? " on" : "") + '">' + (r.g == null ? "sin costo" : money(r.g)) + "</span>" : "") + "</button>"; }).join("") + "</div>");
    box.innerHTML = "";
    var card = F.flipCard({ cls: "podium-card", front: front, backTitle: "Lo que más se vende", file: "lo-que-mas-se-vende.xlsx" });
    box.appendChild(card);
    var sl = $(".f-slide", card); if (sl) F.wireSlider(sl, function (v) { st.sort = v; drawRank(); });
    $("[data-sup]", card).onclick = function () { F.pick("¿De qué proveedor?", [["", "Todos los proveedores"]].concat(Object.keys(SUPN).map(function (k2) { return [k2, SUPN[k2]]; })), st.sup || "", function (v) { st.sup = v || null; drawRank(); }); };
    $("[data-brand]", card).onclick = function () { F.pick("¿De qué marca?", [["", "Todas las marcas"]].concat(brands.map(function (b) { return [b, b]; })), st.brand || "", function (v) { st.brand = v || null; drawRank(); }); };
    $$("[data-prod]", card).forEach(function (b) { b.onclick = function () { if (b.getAttribute("data-prod") === "flete") { V3.note("«Flete a domicilio» es un servicio: no tiene ficha en el catálogo."); return; } V3.go("products"); }; });
    V3.markList($(".pd-rest", card) || card, ".pd-row");
  }
})();
