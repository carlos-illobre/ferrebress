/* Vender → Pedidos de clientes (10 · pantalla 7, R18). Arriba, cuántos hay pendientes, cuántos llegaron y
   cuántos están sin retirar (filtran al tocarlos); la lista con el pedido abierto al lado; tomar un pedido,
   avisar por WhatsApp, convertir en venta lo que llegó y cancelar. */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("orders") || "list"; // list | empty
  var FB;
  function R(desc, qty, got, taken, extra) { return Object.assign({ desc: desc, qty: qty, got: got || 0, taken: taken || 0, unit: "un." }, extra || {}); }
  var ORDERS = [
    { n: "0092", date: "07/12", who: "Tomás Rivas", name: "Taller Los Hornos", phone: "221 555-0131", saved: true, promised: "12/12", deposit: 15000, state: "pendiente",
      lines: [R("Disco de corte 115 × 1 mm", 10, 0), R("Amoladora angular 115 mm 820 W", 1, 0)] },
    { n: "0091", date: "02/12", who: "Lucía Ferreyra", name: "Ramón Quiroga", phone: "11 5555-0142", saved: true, promised: "09/12", deposit: 20000, state: "llego", arrived: "Hoy 10:20",
      lines: [R("Látex exterior blanco 20 L", 2, 2)] },
    { n: "0090", date: "30/11", who: "Tomás Rivas", name: "Marcelo", phone: "11 5555-0161", saved: false, promised: "05/12", deposit: 0, state: "parte", arrived: "07/12", notified: "07/12 16:02",
      lines: [R("Canilla monocomando cocina", 1, 0), R("Flexible mallado 1/2\" × 40 cm", 2, 2)] },
    { n: "0089", date: "28/11", who: "Lucía Ferreyra", name: "Graciela Benítez", phone: "11 5555-0177", saved: true, promised: "04/12", deposit: 5000, state: "pendiente",
      lines: [R("Bisagra cazoleta 35 mm codo 0", 8, 0)] },
    { n: "0088", date: "25/11", who: "Tomás Rivas", name: "Héctor Molina", phone: "11 5555-0104", saved: true, promised: "", deposit: 0, state: "pendiente",
      lines: [R("Cartucho cerámico para canilla Peirano vieja", 1, 0, 0, { free: true })] },
    { n: "0085", date: "01/11", who: "Lucía Ferreyra", name: "Electricidad Lanús", phone: "11 5555-0191", saved: true, promised: "08/11", deposit: 30000, state: "sinretirar", arrived: "04/11", notified: "05/11 09:14",
      lines: [R("Cable unipolar 2,5 mm × 100 m", 3, 3)] },
    { n: "0086", date: "18/11", who: "Tomás Rivas", name: "Ana Etchegaray", phone: "11 5555-0123", saved: true, promised: "", deposit: 0, state: "retirado", arrived: "24/11",
      lines: [R("Esmalte sintético negro 4 L", 1, 1, 1)] },
    { n: "0084", date: "10/11", who: "Tomás Rivas", name: "Julián Sosa", phone: "11 5555-0109", saved: true, promised: "20/11", deposit: 8000, state: "cancelado", cancelled: "21/11 · «Lo consiguió en otro lado»",
      lines: [R("Llave francesa 12\"", 1, 0)] }
  ];
  var STATE = { pendiente: ["Pendiente", "", "hourglass"], parte: ["Llegó en parte", "urgent", "package"], llego: ["Llegó", "success", "package"], sinretirar: ["Sin retirar", "error", "clock"], retirado: ["Retirado", "pine", "check"], cancelado: ["Cancelado", "outline", "x"] };
  var DAYNUM = function (dm) { var p = dm.split("/"); return +p[1] * 100 + +p[0]; };
  var TODAYN = 1208;
  var S = { stat: null, view: "open", query: "", open: null };

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn sm btn-dark" data-a="new" data-key="T"><i class="icon-s" data-icon="clipboard-list"></i>Tomar un pedido</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="page"><div class="stats compact" data-stats></div>' +
    '<div class="toolbar"><label class="search" for="co-q"><i class="icon" data-icon="search"></i><input id="co-q" data-key="B" placeholder="Nombre, teléfono o producto" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label>' +
    '<div class="segmented" data-view><button data-v="open" class="is-selected">Abiertos</button><button data-v="retirado">Retirados</button><button data-v="cancelado">Cancelados</button><button data-v="all">Todos</button></div></div>' +
    '<div class="split"><div class="list-col"><div class="table-wrap"><table class="table" id="co-table"><thead><tr><th>N.º</th><th>Quién lo pidió</th><th>Qué pidió</th><th>Prometido</th><th>Estado</th></tr></thead><tbody></tbody></table></div><div class="list-foot"></div></div>' +
    '<aside class="card raised detail" aria-live="polite"></aside></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function overdue(o) { return o.promised && (o.state === "pendiente" || o.state === "parte") && DAYNUM(o.promised) < TODAYN; }
  function all() { return MODE === "empty" ? [] : ORDERS; }
  function visible() {
    var q = window.CUSTOMERS.norm(S.query.trim());
    return all().filter(function (o) {
      if (S.stat === "pending" && o.state !== "pendiente") return false;
      if (S.stat === "arrived" && o.state !== "llego" && o.state !== "parte") return false;
      if (S.stat === "unclaimed" && o.state !== "sinretirar") return false;
      if (!S.stat) {
        if (S.view === "open" && (o.state === "retirado" || o.state === "cancelado")) return false;
        if (S.view !== "open" && S.view !== "all" && o.state !== S.view) return false;
      }
      if (!q) return true;
      var hay = window.CUSTOMERS.norm(o.n + " " + o.name + " " + o.phone + " " + o.phone.replace(/\D/g, "") + " " + o.lines.map(function (l) { return l.desc; }).join(" "));
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
    }).sort(function (a, b) { // 10 · R18.11: agrupados por estado, en el orden de R18.3, y en cada uno del más viejo al más nuevo
      var o = ["pendiente", "parte", "llego", "sinretirar", "retirado", "cancelado"], d = o.indexOf(a.state) - o.indexOf(b.state);
      return d || (a.n < b.n ? -1 : 1);
    });
  }
  function renderStats() {
    var c = function (f) { return all().filter(f).length; };
    var st = [["pending", "Pendientes", c(function (o) { return o.state === "pendiente"; }), "hourglass", "", "1"], ["arrived", "Llegaron", c(function (o) { return o.state === "llego" || o.state === "parte"; }), "package", "success", "2"], ["unclaimed", "Sin retirar", c(function (o) { return o.state === "sinretirar"; }), "clock", "urgent", "3"]];
    FB.$("[data-stats]").innerHTML = st.map(function (x) { return '<button class="stat ' + x[4] + (S.stat === x[0] ? " is-selected" : "") + '" data-stat="' + x[0] + '" data-key="' + x[5] + '"><span class="ico">' + FB.icon(x[3], "icon") + '</span><div><div class="label">' + x[1] + '</div><div class="value num">' + x[2] + "</div></div></button>"; }).join("");
    FB.$$("[data-stat]").forEach(function (b) { b.addEventListener("click", function () { S.stat = S.stat === b.dataset.stat ? null : b.dataset.stat; S.open = null; render(); }); });
  }
  function pill(st, short) { var s = STATE[st]; return '<span class="pill ' + s[1] + '">' + FB.icon(s[2], "icon-s") + (short && st === "parte" ? "En parte" : s[0]) + "</span>"; }
  function render() {
    renderStats();
    FB.$$("[data-v]").forEach(function (b) { b.classList.toggle("is-selected", !S.stat && b.dataset.v === S.view); });
    var list = visible(), tb = FB.$("#co-table tbody");
    if (!list.length) {
      tb.innerHTML = '<tr><td colspan="5" style="padding:0"><div class="empty">' + (MODE === "empty" ?
        '<span class="badge">' + FB.icon("clipboard-list", "icon-l") + '</span><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">No hay pedidos de clientes <button class="help-q" data-help="Cuando alguien encarga algo que no hay, tomalo con «Tomar un pedido»." aria-label="Cómo se toma uno">?</button></div><button class="btn" data-a="new">' + FB.icon("clipboard-list", "icon-s") + "Tomar un pedido</button>" :
        '<span class="badge">' + FB.icon("search", "icon-l") + '</span><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">No hay pedidos así <button class="help-q" data-help="Probá con otro dato o sacá el filtro." aria-label="Cómo se busca">?</button></div><button class="btn" data-clear>Ver todos</button>') + "</div></td></tr>";
      var cl = FB.$("[data-clear]", tb); if (cl) cl.addEventListener("click", function () { S.stat = null; S.view = "all"; S.query = ""; FB.$("#co-q").value = ""; render(); });
      FB.$(".list-foot").textContent = ""; detail(null); return;
    }
    tb.innerHTML = list.map(function (o) {
      var first = o.lines[0];
      return '<tr data-row data-n="' + o.n + '" class="' + (S.open === o.n ? "is-open " : "") + (o.state === "cancelado" || o.state === "retirado" ? "muted" : "") + '"><td class="nowrap"><b class="num">' + o.n + '</b><span class="t-detail">' + o.date + "</span></td>" +
        "<td style=\"max-width:170px\"><b style=\"display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis\">" + FB.esc(o.name) + '</b><span class="t-detail nowrap">' + o.phone + "</span></td>" +
        '<td style="font-size:14px;max-width:150px"><span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + FB.qty(first.qty, first.unit) + " " + FB.esc(first.desc) + "</span>" + (o.lines.length > 1 ? '<span class="t-detail">y ' + (o.lines.length - 1) + " más</span>" : "") + "</td>" +
        '<td class="nowrap">' + (o.promised ? (overdue(o) ? '<span class="pill error">' + FB.icon("triangle-alert", "icon-s") + o.promised + "</span>" : o.promised) : '<span style="color:var(--text-3)">—</span>') + "</td>" +
        "<td class=\"nowrap\">" + pill(o.state, true) + "</td></tr>";
    }).join("");
    FB.$(".list-foot").innerHTML = "<span>" + list.length + (list.length === 1 ? " pedido" : " pedidos") + "</span>" + (S.view === "open" && !S.stat ? '<button class="help-q" data-help="Por estado y, en cada estado, del más viejo al más nuevo. Los retirados y los cancelados no se ven: están en sus filtros." data-help-title="Qué se ve" aria-label="Qué se ve">?</button>' : "");
    FB.$$("tr[data-row]", tb).forEach(function (tr) { tr.addEventListener("click", function () { open(tr.dataset.n); }); });
    if (!S.open || !list.some(function (o) { return o.n === S.open; })) open(list[0].n);
  }
  function find(n) { return ORDERS.filter(function (o) { return o.n === n; })[0]; }
  function open(n) { S.open = n; FB.$$("#co-table tr[data-row]").forEach(function (tr) { tr.classList.toggle("is-open", tr.dataset.n === n); }); detail(find(n)); }

  function detail(o) {
    var box = FB.$(".detail");
    if (!o) { box.innerHTML = '<div class="detail-empty"><div>' + FB.icon("clipboard-list", "icon-xl") + '<p class="t-body">Elegí un pedido para verlo.</p></div></div>'; return; }
    var closed = o.state === "retirado" || o.state === "cancelado";
    var hasArrived = o.lines.some(function (l) { return l.got > l.taken; });
    var notices = [];
    if (overdue(o)) notices.push('<div class="notice error">' + FB.icon("triangle-alert", "icon") + '<span class="grow">Se le prometió para el <b>' + o.promised + "</b> y todavía " + (o.state === "parte" ? "falta una parte" : "no llegó") + "." + '</span><button class="help-q" data-help="Está en «Para comprar» con su nombre." data-help-title="Atrasado">?</button></div>');
    if (o.state === "llego" || o.state === "parte") notices.push('<div class="notice success">' + FB.icon("package", "icon") + '<span class="grow">' + (o.state === "llego" ? "Llegó todo" : "Llegó una parte") + " (" + o.arrived + ")" + (o.notified ? " · avisado el " + o.notified : " · sin avisar") + "</span>" + '<button class="help-q" data-help="Lo que llegó está apartado para este pedido." data-help-title="Apartado">?</button></div>');
    if (o.state === "sinretirar") notices.push('<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow"><b>Sin retirar</b> desde el ' + o.notified.split(" ")[0] + '</span><button class="help-q" data-help="Se le avisó el ' + o.notified + ' y pasaron 30 días. Lo apartado se liberó; si todavía hay, se puede retirar. La seña sigue en el pedido." data-help-title="Sin retirar">?</button></div>');
    if (o.state === "cancelado") notices.push('<div class="notice">' + FB.icon("x", "icon") + '<span class="grow"><b>Cancelado</b> el ' + o.cancelled + "." + (o.deposit ? " La seña quedó a favor de " + FB.esc(o.name) + "." : "") + "</span></div>");
    var lines = o.lines.map(function (l) {
      var miss = l.qty - l.got;
      return '<div class="mini-line"><span class="nm">' + FB.esc(l.desc) + '</span><span class="am">' + FB.qty(l.qty, l.unit) + "</span>" +
        '<span class="sub">' + (l.free ? '<span class="pill outline">Descripción libre · se vende como ítem libre</span>' : "") +
        (l.got ? '<span class="pill success">Llegó ' + FB.qty(l.got, l.unit) + "</span>" : "") + (miss > 0 ? '<span class="pill">Falta ' + FB.qty(miss, l.unit) + "</span>" : "") + (l.taken ? '<span class="pill pine">Retiró ' + FB.qty(l.taken, l.unit) + "</span>" : "") +
        '</span><span class="sub" style="grid-column:1/-1"><span class="meter" style="flex:1;max-width:240px"><b style="width:' + Math.round(l.got / l.qty * 100) + '%"></b></span></span></div>';
    }).join("");
    var acts = [];
    if (hasArrived && o.state !== "cancelado") acts.push('<button class="btn btn-primary" data-a="convert" data-key="V">' + FB.icon("shopping-cart", "icon-s") + (o.state === "parte" ? "Cobrar lo que llegó" : "Cobrar") + "</button>");
    if (hasArrived && o.state !== "cancelado") acts.push('<button class="btn sm btn-soft" data-a="to-sale">' + FB.icon("shopping-cart", "icon-s") + "Llevar a Vender</button>");
    if ((o.state === "llego" || o.state === "parte" || o.state === "sinretirar")) acts.push('<button class="btn sm btn-soft" data-a="notify" data-key="A">' + FB.icon("message-circle", "icon-s") + (o.notified ? "Avisar de nuevo" : "Avisar por WhatsApp") + "</button>");
    if (!closed) acts.push('<button class="btn sm btn-plain" data-a="cancel" data-key="X">' + FB.icon("x", "icon-s") + "Cancelar el pedido</button>");
    box.innerHTML = '<div class="detail-head enter"><div class="top"><div class="grow"><h2 class="t-section" style="margin:0">Pedido N.º ' + o.n + '</h2><div class="t-detail">Lo tomó ' + o.who + " el " + o.date + "</div></div>" + pill(o.state) + "</div>" +
      '<div style="display:flex;align-items:center;gap:8px">' + FB.icon("user-round", "icon-s") + "<span><b>" + FB.esc(o.name) + '</b> <span class="t-detail" style="display:inline">· ' + o.phone + (o.saved ? "" : " · no es un cliente guardado") + "</span></span></div></div>" +
      '<div class="detail-body enter">' + notices.join("") +
      '<div><div class="sec-title">Renglones</div><div class="mini-lines">' + lines + "</div></div>" +
      '<div class="kv"><div class="ln"><span>Día prometido</span><span class="v">' + (o.promised || "Sin día") + '</span></div><div class="ln"><span>Seña</span><span class="v num">' + (o.deposit ? FB.money(o.deposit) + " · Factura B adelanto" : "Sin seña") + "</span></div>" +
      '<div class="ln"><span>El precio al retirar</span><span class="v">' + (DAYNUM(o.date) + 7 >= TODAYN ? "el del día del pedido" : "el de hoy, con la diferencia") + "</span></div></div>" +
      (o.deposit && hasArrived ? '<div class="quiet" style="display:flex;gap:6px;align-items:center">La seña se descuenta <button class="help-q" data-help="Al convertirlo, la seña aparece ya pagada y baja lo que falta cobrar." data-help-title="La seña">?</button></div>' : "") + "</div>" +
      (acts.length ? '<div class="detail-foot">' + acts.join("") + "</div>" : "");
    FB.decorate(box);
    FB.$$("[data-a]", box).forEach(function (b) { b.addEventListener("click", function () { act(b.dataset.a, o, b); }); });
  }
  // Precio de cada renglón, para la maqueta (el del día del pedido o el de hoy, R18.5)
  var PRICES = { "Látex exterior blanco 20 L": 95000, "Disco de corte 115 × 1 mm": 1800, "Amoladora angular 115 mm 820 W": 89000 };
  function priceOf(l) { return PRICES[l.desc] || 12000; }
  function act(a, o, b) {
    // 10 · R18.8: retirar es convertirlo en venta, ahí mismo; «Llevar a Vender» para sumarle lo que lleve además
    function toSale() { FB.toast("El pedido " + o.n + " pasó a Vender con lo que llegó" + (o.deposit ? " y la seña de " + FB.money(o.deposit) + " ya descontada" : ""), { ok: true, ms: 2500 }); setTimeout(function () { FB.go("sale"); }, 1200); }
    if (a === "to-sale") toSale();
    if (a === "convert") {
      var got = o.lines.filter(function (l) { return l.got > l.taken; });
      var sum = got.reduce(function (t, l) { return t + (l.got - l.taken) * priceOf(l); }, 0), rest = Math.max(0, sum - (o.deposit || 0));
      FB.openCharge({ mode: "sale", total: rest, totals: { count: got.length, sum: rest, td: 0, rounding: 0 }, client: o.saved ? { name: o.name } : null,
        title: "Cobrar el pedido N.º " + o.n + (o.deposit ? " · la seña de " + FB.money(o.deposit) + " ya está pagada" : ""),
        backLabel: "Volver a los pedidos", extra: { label: "Llevar a Vender", key: "L", icon: "shopping-cart", fn: toSale },
        onCharged: function () {
          got.forEach(function (l) { l.taken = l.got; });
          var all = o.lines.every(function (l) { return l.taken >= l.qty; });
          if (all) o.state = "retirado";
          render(); open(o.n);
          FB.toast(all ? "Cobraste el pedido N.º " + o.n + ": quedó «Retirado»" : "Cobraste lo que llegó: el pedido sigue abierto con lo que falta", { ok: true });
        } });
    }
    if (a === "notify") {
      var got = o.lines.filter(function (l) { return l.got > l.taken; }).map(function (l) { return FB.qty(l.got - l.taken, l.unit) + " " + l.desc; }).join(", ");
      var miss = o.lines.filter(function (l) { return l.qty > l.got; }).map(function (l) { return l.desc; }).join(", ");
      FB.openWhatsApp({ title: "Avisar que llegó", subtitle: "Por WhatsApp, con el mensaje armado", icon: "package", phone: o.phone, who: o.name,
        what: "Pedido N.º " + o.n + " · " + STATE[o.state][0], whatSub: got,
        message: "¡Hola " + o.name.split(" ")[0] + "! Te escribimos de Ferretería El Tornillo: llegó " + got + (miss ? ". Todavía falta: " + miss : "") + ". Lo tenemos apartado; pasá cuando quieras." + (o.deposit ? " Ya tenés " + FB.money(o.deposit) + " de seña." : ""),
        onSent: function () { o.notified = "Hoy 12:50"; detail(o); } });
    }
    if (a === "cancel") cancel(o);
    if (a === "new") take();
  }
  function cancel(o) {
    var body = '<div style="display:grid;gap:14px"><ul class="history">' +
      '<li><span class="ic">' + FB.icon("package", "icon-s") + "</span><span>Lo apartado se libera y lo que faltaba sale de «Para comprar».</span></li>" +
      (o.deposit ? '<li><span class="ic success">' + FB.icon("wallet", "icon-s") + "</span><span><b>La seña de " + FB.money(o.deposit) + " queda como saldo a favor de " + FB.esc(o.name) + "</b>" + (o.saved ? "" : ", que se da de alta como cliente con ese nombre y teléfono") + ". Se emite su nota de crédito. No se devuelve dinero.</span></li>" : '<li><span class="ic">' + FB.icon("wallet", "icon-s") + "</span><span>No dejó seña: no se mueve dinero.</span></li>") +
      '</ul><div class="field"><label for="cx-why">Motivo <span class="optional">(opcional)</span></label><input id="cx-why" class="input" placeholder="Por ejemplo: lo consiguió en otro lado"></div></div>';
    var d = FB.dialog({ icon: "x", tone: "error", title: "Cancelar el pedido N.º " + o.n, subtitle: o.name + " · " + o.lines.length + (o.lines.length === 1 ? " renglón" : " renglones"), body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-a="ok" data-key="C">' + (o.deposit ? "Cancelar y dejar " + FB.money(o.deposit) + " a favor" : "Cancelar el pedido") + "</button>" });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () {
      var why = FB.$("#cx-why", d.el).value.trim();
      d.close("ok"); o.state = "cancelado"; o.cancelled = "08/12" + (why ? " · «" + why + "»" : ""); render();
      FB.toast("Cancelaste el pedido N.º " + o.n + (o.deposit ? ": " + FB.money(o.deposit) + " quedaron a favor de " + o.name : ""), { ok: true });
    });
  }

  /* Tomar un pedido (R18.2, R18.4) */
  var CAT = ["Disco de corte 115 × 1 mm", "Amoladora angular 115 mm 820 W", "Látex exterior blanco 20 L", "Canilla monocomando cocina", "Bisagra cazoleta 35 mm codo 0", "Cable unipolar 2,5 mm × 100 m", "Llave francesa 12\"", "Esmalte sintético negro 4 L"];
  function take() {
    if (FB.offline()) { FB.toast("Tomar un pedido necesita conexión", { icon: "wifi-off" }); return; }
    var rows = [{ desc: "", qty: 1, free: false }];
    var body = FB.h('<div style="display:grid;gap:16px">' +
      '<div><div class="sec-title"><span class="grow">Qué pide</span><button class="btn sm btn-plain" data-a="add-row" data-key="R">' + FB.icon("plus", "icon-s") + "Otro renglón</button></div><div class=\"field\" data-rows style=\"display:grid;gap:8px\"></div></div>" +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label for="tk-name">Nombre</label><input id="tk-name" class="input" data-key="N" list="tk-customers" placeholder="Nombre, o elegí un cliente guardado" autocomplete="off"><datalist id="tk-customers">' + window.CUSTOMERS.all.filter(function (c) { return !c.inactive; }).map(function (c) { return '<option value="' + FB.esc(c.name) + '">' + c.phone + "</option>"; }).join("") + '</datalist><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="tk-phone">Teléfono</label><input id="tk-phone" class="input" inputmode="tel" placeholder="11 5555-0000"><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="tk-day">Día prometido <span class="optional">(opcional)</span></label><input id="tk-day" class="input" value="15/12" placeholder="Por ejemplo 15/12" autocomplete="off"><div class="help">A una semana. Cambialo o borralo: sin día, no vence nunca.</div><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="tk-dep">Seña <span class="optional">(opcional)</span></label><div class="input-group"><span class="affix">$</span><input id="tk-dep" class="input num" inputmode="numeric" placeholder="0"></div><div class="help">Se cobra ahora y se factura como adelanto.</div></div></div></div>');
    var d = FB.dialog({ size: "lg", icon: "clipboard-list", title: "Tomar un pedido", subtitle: "Lo que alguien encarga porque no hay · queda en «Para comprar»", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok"><span class="grow">Tomar el pedido</span><span class="hint">Enter</span></button>', focus: "[data-rows] input" });
    function drawRows() {
      FB.$("[data-rows]", d.el).innerHTML = rows.map(function (r, i) {
        return '<div style="display:grid;grid-template-columns:minmax(0,1fr) 150px auto 34px;gap:8px;align-items:center"><div><input class="input" data-desc="' + i + '" value="' + FB.esc(r.desc) + '" ' + (r.free ? "" : 'list="tk-cat"') + ' placeholder="' + (r.free ? "Describí lo que pide" : "Buscá el producto en el catálogo") + '" autocomplete="off"></div>' +
          '<span class="qty"><button data-q="-" data-i="' + i + '" aria-label="Menos">' + FB.icon("minus", "icon-s") + '</button><input value="' + r.qty + '" data-qi="' + i + '" aria-label="Cantidad"><span class="unit">un.</span><button data-q="+" data-i="' + i + '" aria-label="Más">' + FB.icon("plus", "icon-s") + "</button></span>" +
          '<label class="check" style="font-size:13px;white-space:nowrap"><input type="checkbox" data-free="' + i + '"' + (r.free ? " checked" : "") + "> No está en el catálogo</label>" +
          (rows.length > 1 ? '<button class="btn btn-plain btn-icon sm" data-rm="' + i + '" aria-label="Quitar">' + FB.icon("x", "icon-s") + "</button>" : "<span></span>") + "</div>";
      }).join("") + '<datalist id="tk-cat">' + CAT.map(function (c) { return "<option value=\"" + FB.esc(c) + "\">"; }).join("") + "</datalist>" + '<div class="error-text" data-rows-err hidden></div>';
      FB.$$("[data-desc]", d.el).forEach(function (inp) { inp.addEventListener("input", function () { rows[+inp.dataset.desc].desc = inp.value; }); });
      FB.$$("[data-q]", d.el).forEach(function (b) { b.addEventListener("click", function () { var r = rows[+b.dataset.i]; r.qty = Math.max(1, r.qty + (b.dataset.q === "+" ? 1 : -1)); drawRows(); }); });
      FB.$$("[data-qi]", d.el).forEach(function (inp) { inp.addEventListener("change", function () { rows[+inp.dataset.qi].qty = Math.max(1, parseInt(inp.value, 10) || 1); drawRows(); }); });
      FB.$$("[data-free]", d.el).forEach(function (c) { c.addEventListener("change", function () { rows[+c.dataset.free].free = c.checked; drawRows(); }); });
      FB.$$("[data-rm]", d.el).forEach(function (b) { b.addEventListener("click", function () { rows.splice(+b.dataset.rm, 1); drawRows(); }); });
    }
    drawRows();
    var name = FB.$("#tk-name", d.el), phone = FB.$("#tk-phone", d.el), dep = FB.$("#tk-dep", d.el), ok = FB.$('[data-a="ok"]', d.el);
    name.addEventListener("input", function () { var c = window.CUSTOMERS.all.filter(function (x) { return x.name === name.value; })[0]; if (c && !phone.value) phone.value = c.phone; err(name, ""); });
    phone.addEventListener("input", function () { err(phone, ""); });
    dep.addEventListener("input", function () { var v = parseInt(dep.value.replace(/\D/g, ""), 10) || 0; FB.$(".grow", ok).textContent = v ? "Tomar y cobrar la seña de " + FB.money(v) : "Tomar el pedido"; });
    FB.$('[data-a="add-row"]', d.el).addEventListener("click", function () { rows.push({ desc: "", qty: 1, free: false }); drawRows(); var all = FB.$$("[data-desc]", d.el); all[all.length - 1].focus(); });
    function err(inp, t) { var e = inp.parentNode.querySelector(".error-text"); inp.classList.toggle("is-invalid", !!t); e.hidden = !t; e.innerHTML = t ? FB.icon("circle-alert", "icon-s") + t : ""; }
    function save() {
      var bad = false;
      var empty = rows.filter(function (r) { return !r.desc.trim(); });
      var re = FB.$("[data-rows-err]", d.el); re.hidden = !empty.length; re.innerHTML = empty.length ? FB.icon("circle-alert", "icon-s") + "Cada renglón lleva el producto o, si no está en el catálogo, su descripción." : "";
      if (empty.length) bad = true;
      if (!name.value.trim()) { err(name, "Falta el nombre de quien lo pide."); bad = true; }
      var dg = phone.value.replace(/\D/g, "");
      if (!dg) { err(phone, "Falta el teléfono: es para avisarle cuando llegue."); bad = true; } else if (dg.length < 8) { err(phone, "No parece un teléfono. Va con el código de área, por ejemplo 11 5555-0142."); bad = true; }
      var day = FB.$("#tk-day", d.el), dm = day.value.trim().match(/^(\d{1,2})\/(\d{1,2})$/), dayVal = "";
      if (day.value.trim() && !dm) { err(day, "Escribilo como día/mes, por ejemplo 15/12."); bad = true; }
      else if (dm) { dayVal = ("0" + dm[1]).slice(-2) + "/" + ("0" + dm[2]).slice(-2); if (+dm[2] * 100 + +dm[1] < TODAYN && +dm[2] === 12) { err(day, "Ese día ya pasó: elegí uno desde hoy."); bad = true; } else err(day, ""); }
      if (bad) return;
      var v = parseInt(dep.value.replace(/\D/g, ""), 10) || 0;
      d.close("ok");
      function done() {
        ORDERS.unshift({ n: "0093", date: "08/12", who: FB.person().name, name: name.value.trim(), phone: phone.value.trim(), saved: window.CUSTOMERS.all.some(function (c) { return c.name === name.value; }), promised: dayVal, deposit: v, state: "pendiente", lines: rows.map(function (r) { return R(r.desc.trim(), r.qty, 0, 0, { free: r.free }); }) });
        S.stat = null; S.view = "open"; S.open = "0093"; render();
        FB.toast("Tomaste el pedido N.º 0093" + (v ? " con " + FB.money(v) + " de seña" : "") + ": ya está en «Para comprar»", { ok: true });
      }
      if (v) FB.openCharge({ mode: "deposit", total: v, title: "Cobrar la seña", onCharged: done }); else done();
    }
    ok.addEventListener("click", save);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.altKey && e.target.tagName !== "BUTTON") { e.preventDefault(); save(); } });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB;
    var q = FB.$("#co-q");
    q.addEventListener("input", function () { S.query = q.value; S.open = null; render(); });
    FB.$$("[data-v]").forEach(function (b) { b.addEventListener("click", function () { S.view = b.dataset.v; S.stat = null; S.open = null; render(); }); });
    document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest('[data-a="new"]'); if (b && !b.closest(".detail")) take(); });
    FB.list(FB.$("#co-table"), { rows: "tr[data-row]", input: q, onEnter: function (tr) { open(tr.dataset.n); } });
    FB.addState({ id: "orders", label: "Pedidos de clientes", value: MODE, options: [["list", "Con pedidos"], ["empty", "No hay pedidos"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("orders", v); location.href = u.toString(); } });
    render();
    if (Q.get("open") === "new") setTimeout(take, 300);
    setTimeout(function () { q.focus(); }, 60);
  });
})();
