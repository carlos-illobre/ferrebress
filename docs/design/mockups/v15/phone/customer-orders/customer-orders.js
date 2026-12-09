/* Vender → Pedidos de clientes en el celular (10 · pantalla 7, R18). Arriba, pendientes, llegaron y sin retirar,
   que filtran al tocarlos; la lista del más viejo al más nuevo; al tocar uno, ocupa la pantalla. Retirar es
   cobrarlo ahí mismo, con la hoja de Cobrar del piloto y la seña ya descontada, o «Llevar a Vender» (R18.8).
   Tomar un pedido es una hoja, con la seña que se cobra en el momento. Los mismos datos que desktop/customer-orders.
   Estados: ?orders=list|empty · ?open=<n.º>|new */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("orders") || "list";
  var FB, $, $$;
  function R(desc, qty, got, taken, extra) { return Object.assign({ desc: desc, qty: qty, got: got || 0, taken: taken || 0, unit: "un." }, extra || {}); }
  var ORDERS = [
    { n: "0092", date: "07/12", who: "Tomás Rivas", name: "Taller Los Hornos", cid: "lh", phone: "221 555-0131", saved: true, promised: "12/12", deposit: 15000, state: "pendiente",
      lines: [R("Disco de corte 115 × 1 mm", 10, 0), R("Amoladora angular 115 mm 820 W", 1, 0)] },
    { n: "0091", date: "02/12", who: "Lucía Ferreyra", name: "Ramón Quiroga", cid: "rq", phone: "11 5555-0142", saved: true, promised: "09/12", deposit: 20000, state: "llego", arrived: "Hoy 10:20",
      lines: [R("Látex exterior blanco 20 L", 2, 2)] },
    { n: "0090", date: "30/11", who: "Tomás Rivas", name: "Marcelo", phone: "11 5555-0161", saved: false, promised: "05/12", deposit: 0, state: "parte", arrived: "07/12", notified: "07/12 16:02",
      lines: [R("Canilla monocomando cocina", 1, 0), R("Flexible mallado 1/2\" × 40 cm", 2, 2)] },
    { n: "0089", date: "28/11", who: "Lucía Ferreyra", name: "Graciela Benítez", cid: "gb", phone: "11 5555-0177", saved: true, promised: "04/12", deposit: 5000, state: "pendiente",
      lines: [R("Bisagra cazoleta 35 mm codo 0", 8, 0)] },
    { n: "0088", date: "25/11", who: "Tomás Rivas", name: "Héctor Molina", cid: "hm", phone: "11 5555-0104", saved: true, promised: "", deposit: 0, state: "pendiente",
      lines: [R("Cartucho cerámico para canilla Peirano vieja", 1, 0, 0, { free: true })] },
    { n: "0085", date: "01/11", who: "Lucía Ferreyra", name: "Electricidad Lanús", cid: "el", phone: "11 5555-0191", saved: true, promised: "08/11", deposit: 30000, state: "sinretirar", arrived: "04/11", notified: "05/11 09:14",
      lines: [R("Cable unipolar 2,5 mm × 100 m", 3, 3)] },
    { n: "0086", date: "18/11", who: "Tomás Rivas", name: "Ana Etchegaray", cid: "ae", phone: "11 5555-0123", saved: true, promised: "", deposit: 0, state: "retirado", arrived: "24/11",
      lines: [R("Esmalte sintético negro 4 L", 1, 1, 1)] },
    { n: "0084", date: "10/11", who: "Tomás Rivas", name: "Julián Sosa", cid: "js", phone: "11 5555-0109", saved: true, promised: "20/11", deposit: 8000, state: "cancelado", cancelled: "21/11 · «Lo consiguió en otro lado»",
      lines: [R("Llave francesa 12\"", 1, 0)] }
  ];
  var STATE = { pendiente: ["Pendiente", "", "hourglass"], parte: ["Llegó en parte", "urgent", "package"], llego: ["Llegó", "success", "package"], sinretirar: ["Sin retirar", "error", "clock"], retirado: ["Retirado", "pine", "check"], cancelado: ["Cancelado", "outline", "x"] };
  var PRICES = { "Látex exterior blanco 20 L": 95000, "Disco de corte 115 × 1 mm": 1800, "Amoladora angular 115 mm 820 W": 89000, "Flexible mallado 1/2\" × 40 cm": 5000, "Cable unipolar 2,5 mm × 100 m": 82000 };
  function priceOf(l) { return PRICES[l.desc] || 12000; }
  var DAYNUM = function (dm) { var p = dm.split("/"); return +p[1] * 100 + +p[0]; }, TODAYN = 1208;
  var S = { stat: null, view: "open", query: "", page: null };
  var CAT = ["Disco de corte 115 × 1 mm", "Amoladora angular 115 mm 820 W", "Látex exterior blanco 20 L", "Canilla monocomando cocina", "Bisagra cazoleta 35 mm codo 0", "Cable unipolar 2,5 mm × 100 m", "Llave francesa 12\"", "Esmalte sintético negro 4 L", "Flexible mallado 1/2\" × 40 cm"];

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Filtros de Pedidos de clientes"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="bar-row"><label class="search" for="co-q"><i class="icon" data-icon="search"></i><input id="co-q" placeholder="Nombre, teléfono o producto" autocomplete="off" spellcheck="false" enterkeyhint="search"><button class="clear" data-act="clear" hidden aria-label="Borrar"><i class="icon-s" data-icon="x"></i></button></label>' +
    '<button class="btn btn-dark btn-icon" data-act="new" aria-label="Tomar un pedido"><i class="icon-l" data-icon="clipboard-plus"></i></button></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="sc-stats three" style="--n:3" data-stats></div><div class="sc-chips" data-view></div><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function overdue(o) { return o.promised && (o.state === "pendiente" || o.state === "parte") && DAYNUM(o.promised) < TODAYN; }
  function all() { return MODE === "empty" ? [] : ORDERS; }
  function visible() {
    var N = window.CUSTOMERS.norm, q = N(S.query.trim());
    return all().filter(function (o) {
      if (S.stat === "pending" && o.state !== "pendiente") return false;
      if (S.stat === "arrived" && o.state !== "llego" && o.state !== "parte") return false;
      if (S.stat === "unclaimed" && o.state !== "sinretirar") return false;
      if (!S.stat) {
        if (S.view === "open" && (o.state === "retirado" || o.state === "cancelado")) return false;
        if (S.view !== "open" && S.view !== "all" && o.state !== S.view) return false;
      }
      if (!q) return true;
      var hay = N(o.n + " " + o.name + " " + o.phone + " " + o.phone.replace(/\D/g, "") + " " + o.lines.map(function (l) { return l.desc; }).join(" "));
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
    }).sort(function (a, b) { // 10 · R18.11: agrupados por estado, en el orden de R18.3, y en cada uno del más viejo al más nuevo
      var o = ["pendiente", "parte", "llego", "sinretirar", "retirado", "cancelado"], d = o.indexOf(a.state) - o.indexOf(b.state);
      return d || (a.n < b.n ? -1 : 1);
    });
  }
  function pill(st, short) { var s = STATE[st]; return '<span class="pill ' + s[1] + '">' + FB.icon(s[2], "icon-s") + (short && st === "parte" ? "En parte" : s[0]) + "</span>"; }
  function render() {
    var c = function (f) { return all().filter(f).length; };
    var st = [["pending", "Pendientes", c(function (o) { return o.state === "pendiente"; }), "hourglass", ""], ["arrived", "Llegaron", c(function (o) { return o.state === "llego" || o.state === "parte"; }), "package", "success"], ["unclaimed", "Sin retirar", c(function (o) { return o.state === "sinretirar"; }), "clock", "urgent"]];
    $("[data-stats]").innerHTML = st.map(function (x) { return '<button class="stat ' + x[4] + (S.stat === x[0] ? " is-selected" : "") + '" data-stat="' + x[0] + '" aria-pressed="' + (S.stat === x[0]) + '"><span class="label">' + x[1] + '</span><span class="value num">' + x[2] + "</span></button>"; }).join("");
    $$("[data-stat]").forEach(function (b) { b.addEventListener("click", function () { S.stat = S.stat === b.dataset.stat ? null : b.dataset.stat; render(); }); });
    var views = [["open", "Abiertos"], ["retirado", "Retirados"], ["cancelado", "Cancelados"], ["all", "Todos"]];
    $("[data-view]").innerHTML = views.map(function (v) { return '<button class="chip' + (!S.stat && S.view === v[0] ? " is-selected" : "") + '" data-v="' + v[0] + '">' + v[1] + "</button>"; }).join("");
    $$("[data-v]").forEach(function (b) { b.addEventListener("click", function () { S.view = b.dataset.v; S.stat = null; render(); }); });
    var list = visible(), box = $("[data-list]");
    if (!list.length) {
      box.innerHTML = MODE === "empty" ? window.SC.empty("clipboard-list", "No hay pedidos de clientes <button class=\"help-q\" data-help=\"Cuando alguien encarga algo que no hay, tomalo con «Tomar un pedido».\" aria-label=\"Cómo se toma uno\">?</button>", "", '<button class="btn" data-a="new">' + FB.icon("clipboard-plus", "icon-s") + "Tomar un pedido</button>")
        : window.SC.empty("search-x", "No hay pedidos así <button class=\"help-q\" data-help=\"Probá con otro dato o sacá el filtro.\" aria-label=\"Cómo se busca\">?</button>", "", '<button class="btn" data-clear>Ver todos</button>');
      FB.decorate(box);
      var cl = $("[data-clear]", box); if (cl) cl.addEventListener("click", function () { S.stat = null; S.view = "all"; S.query = ""; $("#co-q").value = ""; render(); });
      var nw = $('[data-a="new"]', box); if (nw) nw.addEventListener("click", take);
      return;
    }
    box.innerHTML = '<div class="sc-count">' + list.length + (list.length === 1 ? " pedido" : " pedidos") + "" + '</div><div class="list">' + list.map(function (o) {
      var first = o.lines[0], closed = o.state === "retirado" || o.state === "cancelado";
      return '<button class="item sc-row has-lead' + (closed ? " is-muted" : "") + (o.fresh ? " is-new" : "") + '" data-n="' + o.n + '"><div class="lead"><b class="num">' + o.n + "</b><span>" + o.date + '</span></div><div class="main"><div class="t-row">' + FB.esc(o.name) + '</div><div class="t-detail clamp-2">' + FB.qty(first.qty, first.unit) + " " + FB.esc(first.desc) + (o.lines.length > 1 ? " y " + (o.lines.length - 1) + " más" : "") + "</div>" +
        '<div class="pills">' + pill(o.state, true) + (o.promised ? (overdue(o) ? '<span class="pill error">' + FB.icon("triangle-alert", "icon-s") + "Prometido " + o.promised + "</span>" : '<span class="pill outline">Para el ' + o.promised + "</span>") : "") + "</div></div>" +
        '<div class="end">' + (o.deposit ? '<span class="t-detail">Seña</span><b class="num" style="font-size:15px">' + FB.money(o.deposit) + "</b>" : "") + "</div></button>";
    }).join("") + "</div>";
    FB.decorate(box);
    $$("[data-n]", box).forEach(function (b) { b.addEventListener("click", function () { open(find(b.dataset.n)); }); });
    ORDERS.forEach(function (o) { o.fresh = false; });
  }
  function find(n) { return ORDERS.filter(function (o) { return o.n === n; })[0]; }

  /* ---------------- El pedido abierto ---------------- */
  function open(o) {
    var pg = window.SC.page({ title: "", back: "Pedidos", body: '<div class="sc-stack" data-o></div>', foot: '<div data-foot></div>', more: function () { return moreItems(o); }, moreTitle: "Pedido N.º " + o.n, moreSub: o.name, onClose: function () { S.page = null; } });
    pg.order = o; S.page = pg; paint(pg, o);
  }
  function paint(pg, o) {
    var closed = o.state === "retirado" || o.state === "cancelado", hasArrived = o.lines.some(function (l) { return l.got > l.taken; });
    var notices = [];
    if (overdue(o)) notices.push('<div class="notice error">' + FB.icon("triangle-alert", "icon") + '<span class="grow">Prometido para el <b>' + o.promised + "</b> y todavía " + (o.state === "parte" ? "falta una parte" : "no llegó") + ".</span></div>");
    if (o.state === "llego" || o.state === "parte") notices.push('<div class="notice success">' + FB.icon("package", "icon") + '<span class="grow">' + (o.state === "llego" ? "Llegó todo" : "Llegó una parte") + " (" + o.arrived + ")" + (o.notified ? " · avisado" : " · sin avisar") + "</span>" + '<button class="help-q" data-help="Está apartado para este pedido. ' + (o.notified ? "Se le avisó el " + o.notified + "." : "Todavía no se le avisó.") + '" data-help-title="Llegó">?</button></div>');
    if (o.state === "sinretirar") notices.push('<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow"><b>Sin retirar</b> desde el ' + o.notified.split(" ")[0] + '</span><button class="help-q" data-help="Se le avisó el ' + o.notified + ' y pasaron 30 días. Lo apartado se liberó; si todavía hay, se puede retirar. La seña sigue en el pedido." data-help-title="Sin retirar">?</button></div>');
    if (o.state === "cancelado") notices.push('<div class="notice">' + FB.icon("x", "icon") + '<span class="grow"><b>Cancelado</b> el ' + o.cancelled + "." + (o.deposit ? " La seña quedó a favor de " + FB.esc(o.name) + "." : "") + "</span></div>");
    var lines = o.lines.map(function (l) {
      var miss = l.qty - l.got;
      return '<div class="mini-line"><span class="nm">' + FB.esc(l.desc) + '</span><span class="am">' + FB.qty(l.qty, l.unit) + "</span>" +
        '<span class="sub">' + (l.free ? '<span class="pill outline">Descripción libre</span>' : "") + (l.got ? '<span class="pill success">Llegó ' + FB.qty(l.got, l.unit) + "</span>" : "") + (miss > 0 ? '<span class="pill">Falta ' + FB.qty(miss, l.unit) + "</span>" : "") + (l.taken ? '<span class="pill pine">Retiró ' + FB.qty(l.taken, l.unit) + "</span>" : "") + "</span>" +
        '<span class="sub"><span class="meter" style="flex:1"><b style="transform:scaleX(' + (l.got / l.qty).toFixed(3) + ')"></b></span></span></div>';
    }).join("");
    $("[data-o]", pg.el).innerHTML = '<div class="dh"><div class="kicker">Pedido N.º ' + o.n + '</div><div class="top"><div class="grow"><div class="dh-who"><span class="t-row">' + FB.esc(o.name) + '</span><span class="t-detail">' + o.phone + (o.saved ? "" : " · no es un cliente guardado") + "</span></div></div>" + pill(o.state) + '</div><div class="t-detail">Lo tomó ' + o.who + " el " + o.date + "</div></div>" + notices.join("") +
      '<div class="card sc-box"><div class="sec">Renglones</div><div class="mini-lines">' + lines + "</div></div>" +
      '<div class="card sc-box">' + window.SC.kv([["Día prometido", o.promised || "Sin día"], ["Seña", o.deposit ? FB.money(o.deposit) : "Sin seña"], ["Precio al retirar", DAYNUM(o.date) + 7 >= TODAYN ? "el del día del pedido" : "el de hoy"]]) +
      (o.deposit && hasArrived ? '<p class="quiet" style="margin:0;display:flex;gap:6px;align-items:center">La seña se descuenta <button class="help-q" data-help="Al cobrarlo, la seña aparece ya pagada y baja lo que falta." data-help-title="La seña">?</button></p>' : "") + "</div>";
    var acts = [];
    var notify = o.state === "llego" || o.state === "parte" || o.state === "sinretirar";
    if (notify) acts.push('<button class="btn" data-a="notify">' + FB.icon("message-circle", "icon-s") + (o.notified ? "Avisar de nuevo" : hasArrived && o.state !== "cancelado" ? "Avisar" : "Avisar por WhatsApp") + "</button>");
    if (hasArrived && o.state !== "cancelado") {
      acts.push('<button class="btn" data-a="to-sale">' + FB.icon("shopping-cart", "icon-s") + "Llevar a Vender</button>");
      acts.push('<button class="btn btn-primary" data-a="convert">' + FB.icon("banknote", "icon-s") + "Cobrar " + FB.money(rest(o).rest) + "</button>");
    }
    var foot = "";
    if (acts.length === 3) foot = '<div class="pf">' + acts[2] + '</div><div class="pf">' + acts[1] + acts[0] + "</div>";
    else if (acts.length) foot = '<div class="pf">' + acts.join("") + "</div>";
    $("[data-foot]", pg.el).innerHTML = foot;
    $("[data-foot]", pg.el).parentNode.hidden = !acts.length;
    FB.decorate(pg.el);
    $$("[data-foot] [data-a]", pg.el).forEach(function (b) { b.addEventListener("click", function () { act(b.dataset.a, o); }); });
  }
  function rest(o) {
    var got = o.lines.filter(function (l) { return l.got > l.taken; });
    var sum = got.reduce(function (t, l) { return t + (l.got - l.taken) * priceOf(l); }, 0);
    return { got: got, sum: sum, rest: Math.max(0, sum - (o.deposit || 0)) };
  }
  function moreItems(o) {
    var it = [], closed = o.state === "retirado" || o.state === "cancelado";
    if (o.state === "llego" || o.state === "parte" || o.state === "sinretirar") it.push({ icon: "message-circle", label: o.notified ? "Avisar de nuevo" : "Avisar por WhatsApp", sub: "Qué llegó, con el mensaje armado", onClick: function () { act("notify", o); } });
    if (!closed) { if (it.length) it.push("sep"); it.push({ icon: "x", label: "Cancelar el pedido", danger: true, sub: o.deposit ? "La seña queda a favor" : "No dejó seña", onClick: function () { cancel(o); } }); }
    return it;
  }
  function act(a, o) {
    function toSale() { FB.toast("El pedido N.º " + o.n + " pasó a Vender" + (o.deposit ? " con la seña descontada" : ""), { ok: true, ms: 2000 }); setTimeout(function () { FB.go("sale", "fade", o.cid ? "client=" + o.cid : ""); }, 1100); }
    if (a === "to-sale") toSale();
    if (a === "convert") {
      var r = rest(o);
      window.SC.charge({ title: "Cobrar el pedido N.º " + o.n, total: r.rest, count: r.got.length, client: o.cid ? window.CUSTOMERS.get(o.cid) : null,
        note: o.deposit ? "La seña de " + FB.money(o.deposit) + " ya está pagada: se descontó de " + FB.money(r.sum) + "." : null, noteIcon: "wallet",
        toSale: toSale, toSaleText: "¿Lleva algo más además del pedido?",
        onCharged: function () {
          r.got.forEach(function (l) { l.taken = l.got; });
          var done = o.lines.every(function (l) { return l.taken >= l.qty; });
          if (done) o.state = "retirado";
          render(); if (S.page) paint(S.page, o);
          FB.toast(done ? "El pedido N.º " + o.n + " quedó «Retirado»" : "El pedido sigue abierto con lo que falta", { icon: "clipboard-list" });
        } });
    }
    if (a === "notify") {
      var got = o.lines.filter(function (l) { return l.got > l.taken; }).map(function (l) { return FB.qty(l.got - l.taken, l.unit) + " " + l.desc; }).join(", ");
      var miss = o.lines.filter(function (l) { return l.qty > l.got; }).map(function (l) { return l.desc; }).join(", ");
      FB.openWhatsApp({ title: "Avisar que llegó", icon: "package", phone: o.phone, who: o.name, what: "Pedido N.º " + o.n + " · " + STATE[o.state][0], whatSub: got,
        message: "¡Hola " + o.name.split(" ")[0] + "! Te escribimos de Ferretería El Tornillo: llegó " + got + (miss ? ". Todavía falta: " + miss : "") + ". Lo tenemos apartado; pasá cuando quieras." + (o.deposit ? " Ya tenés " + FB.money(o.deposit) + " de seña." : ""),
        onSent: function () { o.notified = "Hoy 12:50"; if (S.page) paint(S.page, o); } });
    }
  }
  function cancel(o) {
    var body = '<div class="sc-stack">' + window.SC.history([["package", "Lo apartado se libera y lo que faltaba sale de «Para comprar»."],
      o.deposit ? ["wallet", "<b>La seña de " + FB.money(o.deposit) + " queda a favor de " + FB.esc(o.name) + "</b>" + (o.saved ? "" : ", que se da de alta como cliente") + ". No se devuelve dinero.", "", "success"] : ["wallet", "No dejó seña: no se mueve dinero."]]) +
      '<div class="field"><label for="cx-why">Motivo <span class="optional">opcional</span></label><input id="cx-why" class="input" placeholder="Por ejemplo: lo consiguió en otro lado"></div></div>';
    var d = FB.sheet({ icon: "x", tone: "error", title: "Cancelar el pedido N.º " + o.n, subtitle: o.name, body: body, footClass: "stack-foot",
      foot: '<button class="btn btn-danger lg" data-a="ok">' + (o.deposit ? "Cancelar y dejar " + FB.money(o.deposit) + " a favor" : "Cancelar el pedido") + '</button><button class="btn btn-plain" data-close>Volver</button>' });
    $('[data-a="ok"]', d.el).addEventListener("click", function () {
      var why = $("#cx-why", d.el).value.trim();
      d.close("ok"); o.state = "cancelado"; o.cancelled = "08/12" + (why ? " · «" + why + "»" : ""); render(); if (S.page) paint(S.page, o);
      FB.toast("Cancelaste el pedido N.º " + o.n + (o.deposit ? ": " + FB.money(o.deposit) + " quedaron a favor" : ""), { ok: true });
    });
  }

  /* ---------------- Tomar un pedido (R18.2, R18.4) ---------------- */
  function take() {
    if (FB.offline()) { FB.toast("Tomar un pedido necesita conexión", { icon: "wifi-off" }); return; }
    var rows = [{ desc: "", qty: 1, free: false }], cust = null;
    var body = FB.h('<div class="sc-stack co-take"><div><div class="sec" style="margin-bottom:8px">Qué pide</div><div class="list" data-rows></div><button class="btn btn-plain" data-a="add-row" style="margin-top:6px">' + FB.icon("plus", "icon-s") + "Otro renglón</button><div class=\"error-text\" data-rows-err hidden></div></div>" +
      '<div class="field"><label for="tk-name">Nombre</label><input id="tk-name" class="input" placeholder="Nombre, o buscá un cliente guardado" autocomplete="off"><div class="list sc-results" data-cust></div><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="tk-phone">Teléfono</label><input id="tk-phone" class="input" inputmode="tel" placeholder="11 5555-0000"><div class="help">Para avisarle cuando llegue.</div><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="tk-day">Día prometido <span class="optional">opcional</span></label><div class="row-flex"><input id="tk-day" class="input" value="15/12" placeholder="Por ejemplo 15/12" inputmode="numeric" autocomplete="off" style="flex:1"><button class="btn btn-plain" data-a="no-day">Sin día</button></div><div class="help">A una semana. Sin día, no vence nunca.</div><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="tk-dep">Seña <span class="optional">opcional</span></label><div class="input-group"><span class="affix">$</span><input id="tk-dep" class="input num" inputmode="numeric" placeholder="0"></div><div class="help">Se cobra ahora y se factura como adelanto.</div></div></div>');
    var d = FB.sheet({ icon: "clipboard-list", title: "Tomar un pedido", subtitle: "Lo que encarga porque no hay", size: "full", body: body, footClass: "stack-foot",
      foot: '<button class="btn btn-dark lg" data-a="ok">Tomar el pedido</button><button class="btn btn-plain" data-close>Cancelar</button>' });
    var N = window.CUSTOMERS.norm;
    function drawRows() {
      $("[data-rows]", d.el).innerHTML = rows.map(function (r, i) {
        var sugg = !r.free && r.desc.trim().length >= 2 && !r.picked ? CAT.filter(function (c) { var h = N(c); return N(r.desc).split(/\s+/).every(function (w) { return h.indexOf(w) >= 0; }); }).slice(0, 3) : [];
        return '<div class="co-row"><div class="row-flex"><input class="input" data-desc="' + i + '" value="' + FB.esc(r.desc) + '" placeholder="' + (r.free ? "Describí lo que pide" : "Buscá el producto") + '" autocomplete="off" style="flex:1">' + (rows.length > 1 ? '<button class="btn btn-plain btn-icon" data-rm="' + i + '" aria-label="Quitar el renglón">' + FB.icon("x", "icon-s") + "</button>" : "") + "</div>" +
          (sugg.length ? '<div class="co-sugg">' + sugg.map(function (s) { return '<button class="chip" data-pick="' + i + '" data-v="' + FB.esc(s) + '">' + FB.esc(s) + "</button>"; }).join("") + "</div>" : "") +
          '<div class="row-flex" style="justify-content:space-between;margin-top:8px"><label class="check" style="font-size:14px"><input type="checkbox" data-free="' + i + '"' + (r.free ? " checked" : "") + '> No está en el catálogo</label><div class="qty"><button data-q="-" data-i="' + i + '" aria-label="Uno menos">' + FB.icon("minus", "icon-s") + '</button><input class="num" value="' + r.qty + '" data-qi="' + i + '" inputmode="numeric" aria-label="Cantidad"><button data-q="+" data-i="' + i + '" aria-label="Uno más">' + FB.icon("plus", "icon-s") + "</button></div></div></div>";
      }).join("");
      FB.decorate(d.el);
      $$("[data-desc]", d.el).forEach(function (inp) { inp.addEventListener("input", function () { var r = rows[+inp.dataset.desc]; r.desc = inp.value; r.picked = false; var pos = inp.selectionStart; drawRows(); var again = $('[data-desc="' + inp.dataset.desc + '"]', d.el); again.focus(); again.setSelectionRange(pos, pos); }); });
      $$("[data-pick]", d.el).forEach(function (b) { b.addEventListener("click", function () { var r = rows[+b.dataset.pick]; r.desc = b.dataset.v; r.picked = true; drawRows(); }); });
      $$("[data-q]", d.el).forEach(function (b) { b.addEventListener("click", function () { var r = rows[+b.dataset.i]; r.qty = Math.max(1, r.qty + (b.dataset.q === "+" ? 1 : -1)); drawRows(); }); });
      $$("[data-qi]", d.el).forEach(function (inp) { inp.addEventListener("change", function () { rows[+inp.dataset.qi].qty = Math.max(1, parseInt(inp.value, 10) || 1); drawRows(); }); });
      $$("[data-free]", d.el).forEach(function (c) { c.addEventListener("change", function () { rows[+c.dataset.free].free = c.checked; drawRows(); }); });
      $$("[data-rm]", d.el).forEach(function (b) { b.addEventListener("click", function () { rows.splice(+b.dataset.rm, 1); drawRows(); }); });
    }
    drawRows();
    var name = $("#tk-name", d.el), phone = $("#tk-phone", d.el), dep = $("#tk-dep", d.el), day = $("#tk-day", d.el), ok = $('[data-a="ok"]', d.el), cbox = $("[data-cust]", d.el);
    name.addEventListener("input", function () {
      cust = null; window.SC.err(name, "");
      var hits = name.value.trim().length >= 2 ? window.CUSTOMERS.search(name.value.trim(), window.CUSTOMERS.all.filter(function (c) { return !c.inactive; })).slice(0, 3) : [];
      cbox.innerHTML = hits.map(function (c) { return '<button class="item" data-c="' + c.id + '"><span class="avatar pine">' + window.CUSTOMERS.initials(c.name) + '</span><div class="main"><div class="t-row" style="font-size:15px">' + FB.esc(c.name) + '</div><div class="t-detail">' + (c.phone || "Sin teléfono") + "</div></div></button>"; }).join("");
      $$("[data-c]", cbox).forEach(function (b) { b.addEventListener("click", function () { cust = window.CUSTOMERS.get(b.dataset.c); name.value = cust.name; phone.value = cust.phone; cbox.innerHTML = ""; window.SC.err(phone, ""); }); });
    });
    phone.addEventListener("input", function () { window.SC.err(phone, ""); });
    $('[data-a="no-day"]', d.el).addEventListener("click", function () { day.value = ""; window.SC.err(day, ""); });
    dep.addEventListener("input", function () { var v = parseInt(dep.value.replace(/\D/g, ""), 10) || 0; ok.textContent = v ? "Tomar y cobrar la seña de " + FB.money(v) : "Tomar el pedido"; ok.classList.toggle("btn-primary", !!v); ok.classList.toggle("btn-dark", !v); });
    $('[data-a="add-row"]', d.el).addEventListener("click", function () { rows.push({ desc: "", qty: 1, free: false }); drawRows(); });
    ok.addEventListener("click", function () {
      var bad = false, empty = rows.filter(function (r) { return !r.desc.trim(); });
      var re = $("[data-rows-err]", d.el); re.hidden = !empty.length; re.innerHTML = empty.length ? FB.icon("circle-alert", "icon-s") + "Cada renglón lleva el producto o, si no está, su descripción." : ""; FB.decorate(re);
      if (empty.length) bad = true;
      if (!name.value.trim()) { window.SC.err(name, "Falta el nombre de quien lo pide."); bad = true; }
      var dg = phone.value.replace(/\D/g, "");
      if (!dg) { window.SC.err(phone, "Falta el teléfono: es para avisarle."); bad = true; } else if (dg.length < 8) { window.SC.err(phone, "No parece un teléfono: va con el código de área."); bad = true; }
      var dm = day.value.trim().match(/^(\d{1,2})\/(\d{1,2})$/), dayVal = "";
      if (day.value.trim() && !dm) { window.SC.err(day, "Escribilo como día/mes, por ejemplo 15/12."); bad = true; }
      else if (dm) { dayVal = ("0" + dm[1]).slice(-2) + "/" + ("0" + dm[2]).slice(-2); if (+dm[2] === 12 && +dm[2] * 100 + +dm[1] < TODAYN) { window.SC.err(day, "Ese día ya pasó: elegí uno desde hoy."); bad = true; } else window.SC.err(day, ""); }
      if (bad) { var f = $(".is-invalid", d.el); if (f) f.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
      var v = parseInt(dep.value.replace(/\D/g, ""), 10) || 0;
      d.close("ok");
      function done() {
        ORDERS.push({ n: "0093", date: "08/12", who: FB.person().name, name: name.value.trim(), cid: cust ? cust.id : null, phone: phone.value.trim(), saved: !!cust, promised: dayVal, deposit: v, state: "pendiente", fresh: true, lines: rows.map(function (r) { return R(r.desc.trim(), r.qty, 0, 0, { free: r.free }); }) });
        S.stat = null; S.view = "open"; render();
        FB.toast("Tomaste el pedido N.º 0093" + (v ? " con " + FB.money(v) + " de seña" : "") + ": ya está en «Para comprar»", { ok: true });
      }
      if (v) setTimeout(function () { window.SC.charge({ title: "Cobrar la seña", total: v, count: rows.length, client: cust, noAccount: true, note: "Se factura como adelanto. No va en cuenta corriente.", onCharged: done }); }, 260); else done();
    });
    return d;
  }
  function screenMenu() {
    var views = [["open", "Abiertos", "Sin los retirados ni los cancelados"], ["retirado", "Retirados", ""], ["cancelado", "Cancelados", ""], ["all", "Todos", ""]];
    FB.menu({ title: "Ver los pedidos", items: views.map(function (v) { return { icon: "filter", label: v[1], sub: v[2], end: !S.stat && S.view === v[0] ? FB.icon("check", "icon-s") : "", onClick: function () { S.view = v[0]; S.stat = null; render(); } }; }).concat(["sep", { icon: "plus", label: "Tomar un pedido", onClick: take }]) });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var q = $("#co-q"), clr = $('[data-act="clear"]');
    q.addEventListener("input", function () { S.query = q.value; clr.hidden = !q.value; render(); });
    clr.addEventListener("click", function () { q.value = ""; S.query = ""; clr.hidden = true; render(); });
    $('[data-act="new"]').addEventListener("click", take);
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    FB.addState({ id: "orders", label: "Pedidos de clientes", value: MODE, options: [["list", "Con pedidos"], ["empty", "No hay pedidos"]], onChange: function (v) { FB.reloadWith("orders", v); } });
    FB.addState({ id: "open", label: "Abrir", value: Q.get("open") || "", options: [["", "La lista"], ["0091", "N.º 0091 · llegó, con seña"], ["0090", "N.º 0090 · llegó en parte"], ["0089", "N.º 0089 · prometido vencido"], ["0085", "N.º 0085 · sin retirar"], ["new", "Tomar un pedido"]], onChange: function (v) { FB.reloadWith("open", v); } });
    render();
    var o = Q.get("open");
    if (o === "new") setTimeout(take, 300); else if (o && find(o)) setTimeout(function () { open(find(o)); }, 300);
  });
})();
