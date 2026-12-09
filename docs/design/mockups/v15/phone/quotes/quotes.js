/* Vender → Presupuestos en el celular (10 · pantalla 6, R17). La lista con sus filtros por estado; al tocar uno,
   ocupa la pantalla. Se cobra ahí mismo, con la hoja de Cobrar del piloto, o «Llevar a Vender» para cambiarle
   algo antes (R17.8). Mandar por WhatsApp, PDF, editar y borrar. Los mismos datos que desktop/quotes.
   Estados: ?quotes=list|empty · ?open=<n.º> */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("quotes") || "list";
  var FB, $, $$;
  function L(desc, qty, price, today, extra) { return Object.assign({ desc: desc, qty: qty, price: price, today: today == null ? price : today, unit: "un." }, extra || {}); }
  var QUOTES = [
    { n: "0148", date: "08/12", until: "15/12", state: "vigente", who: "Lucía Ferreyra", client: { id: "rq", name: "Ramón Quiroga", phone: "11 5555-0142", saved: true },
      lines: [L("Látex interior blanco mate 4 L", 4, 38000), L("Pinza universal 8\"", 1, 19000), L("Cinta métrica 5 m", 1, 11000)], adj: [] },
    { n: "0147", date: "07/12", until: "14/12", state: "vigente", who: "Tomás Rivas", client: { name: "Marcelo", phone: "11 5555-0161", saved: false },
      lines: [L("Tornillos autoperforantes 8 × 1\" × 100", 4, 8000), L("Tarugos nylon S8 con tope × 100", 2, 6000), L("Mecha acero rápido HSS 8 mm", 2, 6000, null, { disc: 10 })], adj: [["Redondeo", 200]] },
    { n: "0146", date: "05/12", until: "19/12", state: "vigente", who: "Lucía Ferreyra", client: { id: "oo", name: "Obras del Oeste SRL", phone: "221 555-0188", saved: true }, note: "vigencia de 14 días",
      lines: [L("Látex interior blanco mate 4 L", 10, 36100, null, { note: "con el 5 % del cliente" }), L("Llave combinada 13 mm", 6, 6650), L("Llave combinada 17 mm", 6, 8550)], adj: [["Descuento 3 %", -13566], ["Redondeo", 366]] },
    { n: "0145", date: "03/12", until: "10/12", state: "convertido", sale: "08/12 · 08:55", who: "Lucía Ferreyra", client: { id: "cm", name: "Construcciones Medina", phone: "221 555-0150", saved: true },
      lines: [L("Tornillos autoperforantes 8 × 1\" × 100", 3, 8000), L("Tarugos nylon S8 con tope × 100", 2, 6000)], adj: [] },
    { n: "0144", date: "30/11", until: "06/12", state: "vencido", who: "Lucía Ferreyra", client: { id: "gb", name: "Graciela Benítez", phone: "11 5555-0177", saved: true },
      lines: [L("Pinza universal 8\"", 1, 18000, 19000), L("Cinta métrica 5 m", 1, 10000, 11000), L("Puntas Phillips PH2 × 10", 2, 5000)], adj: [] },
    { n: "0143", date: "28/11", until: "05/12", state: "vencido", who: "Tomás Rivas", client: null,
      lines: [L("Lámpara LED 12 W luz fría", 3, 3000)], adj: [] },
    { n: "0142", date: "25/11", until: "02/12", state: "convertido", sale: "27/11 · 10:12", who: "Tomás Rivas", client: { id: "lh", name: "Taller Los Hornos", phone: "221 555-0131", saved: true },
      lines: [L("Llave combinada 13 mm", 8, 7000), L("Pinza universal 8\"", 2, 19000)], adj: [] },
    { n: "0141", date: "20/11", until: "27/11", state: "vencido", who: "Lucía Ferreyra", client: { id: "ae", name: "Ana Etchegaray", phone: "11 5555-0123", saved: true },
      lines: [L("Martillo carpintero 27 mm mango de fibra", 1, 22000, 24000), L("Sierra copa bimetálica 32 mm", 2, 9000, 9000, { gone: true }), L("Clavos punta París 2\"", 2.5, 4000, 4000, { unit: "kg" })], adj: [] }
  ];
  function net(l, p) { var g = Math.round(l.qty * p); return l.disc ? g - Math.round(g * l.disc / 100) : g; }
  QUOTES.forEach(function (q) { q.sum = q.lines.reduce(function (a, l) { return a + net(l, l.price); }, 0); q.total = q.sum + q.adj.reduce(function (a, x) { return a + x[1]; }, 0); });
  var S = { filter: "open", query: "", page: null };
  var STATE = { vigente: ["Vigente", "success", "circle-check"], vencido: ["Vencido", "urgent", "clock"], convertido: ["Convertido", "pine", "receipt"] };

  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="bar-row"><label class="search" for="qt-q"><i class="icon" data-icon="search"></i><input id="qt-q" placeholder="Cliente, producto o número" autocomplete="off" spellcheck="false" enterkeyhint="search"><button class="clear" data-act="clear" hidden aria-label="Borrar"><i class="icon-s" data-icon="x"></i></button></label>' +
    '<button class="btn btn-dark btn-icon" data-act="new" aria-label="Presupuesto nuevo"><i class="icon-l" data-icon="plus"></i></button></div>';
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Más acciones de Presupuestos"><i class="icon" data-icon="ellipsis"></i></button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<select class="select qt-state" data-chips aria-label="Estado" style="width:auto;min-width:190px;margin-bottom:4px"></select><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function all() { return MODE === "empty" ? [] : QUOTES.filter(function (x) { return !x.deleted; }); }
  function visible() {
    var N = window.CUSTOMERS.norm, q = N(S.query.trim());
    return all().filter(function (x) {
      if (S.filter === "open" && x.state === "convertido") return false;
      if (S.filter !== "open" && S.filter !== "all" && x.state !== S.filter) return false;
      if (!q) return true;
      var hay = N(x.n + " " + (x.client ? x.client.name + " " + x.client.phone : "") + " " + x.lines.map(function (l) { return l.desc; }).join(" "));
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
    });
  }
  function CHIPS(a, c) { return [["open", "Sin convertir", a.length - c("convertido")], ["vigente", "Vigente", c("vigente")], ["vencido", "Vencido", c("vencido")], ["convertido", "Convertido", c("convertido")], ["all", "Todos", a.length]]; }
  function screenMenu() {
    var a = all(), c = function (st) { return a.filter(function (x) { return x.state === st; }).length; };
    FB.menu({ title: "Presupuestos", items: CHIPS(a, c).map(function (x) {
      return { icon: "list-filter", label: x[1], end: S.filter === x[0] ? FB.icon("check", "icon") : "", onClick: function () { S.filter = x[0]; render(); } };
    }).concat(["sep", { icon: "plus", label: "Presupuesto nuevo", onClick: function () { $('[data-act="new"]').click(); } }]) });
  }
  function pill(st) { var s = STATE[st]; return '<span class="pill ' + s[1] + '">' + FB.icon(s[2], "icon-s") + s[0] + "</span>"; }
  function render() {
    var a = all(), c = function (st) { return a.filter(function (x) { return x.state === st; }).length; };
    var chips = CHIPS(a, c);
    // 10 · R17.7: un solo selector de estado, a la vista, que arranca en «Sin convertir»; se repite en «Otras cosas»
    var sel = $("[data-chips]");
    sel.innerHTML = chips.map(function (x) { return '<option value="' + x[0] + '"' + (S.filter === x[0] ? " selected" : "") + ">" + x[1] + " · " + x[2] + "</option>"; }).join("");
    if (!sel._wired) { sel._wired = true; sel.addEventListener("change", function () { S.filter = sel.value; render(); }); }
    var list = visible(), box = $("[data-list]");
    if (!list.length) {
      box.innerHTML = MODE === "empty" ? window.SC.empty("file-text", 'Todavía no hay presupuestos <button class="help-q" data-help="Se arma en Vender y se guarda con «Guardar como presupuesto»." data-help-title="Presupuestos" aria-label="Cómo se hace uno">?</button>', "", '<button class="btn" data-go="sale">' + FB.icon("shopping-cart", "icon-s") + "Ir a Vender</button>")
        : window.SC.empty("search-x", (S.query.trim() ? "No hay presupuestos con «" + FB.esc(S.query.trim()) + "»" : "No hay presupuestos así") + ' <button class="help-q" data-help="Probá con el nombre del cliente, un producto o el número." aria-label="Cómo se busca">?</button>', "", '<button class="btn" data-clear>Ver todos</button>');
      FB.decorate(box);
      var cl = $("[data-clear]", box); if (cl) cl.addEventListener("click", function () { S.filter = "all"; S.query = ""; $("#qt-q").value = ""; render(); });
      return;
    }
    box.innerHTML = '<div class="sc-count">' + list.length + (list.length === 1 ? " presupuesto" : " presupuestos") + "</div><div class=\"list\">" + list.map(function (x) {
      return '<button class="item sc-row has-lead" data-n="' + x.n + '"><div class="lead"><b class="num">' + x.n + "</b><span>" + x.date + '</span></div><div class="main"><div class="t-row">' + (x.client ? FB.esc(x.client.name) : '<span class="t-muted">Sin cliente</span>') + '</div><div class="t-detail">' + x.lines.length + (x.lines.length === 1 ? " renglón" : " renglones") + " · hasta " + x.until + '</div></div><div class="end"><b class="num">' + FB.money(x.total) + "</b>" + pill(x.state) + "</div></button>";
    }).join("") + "</div>";
    FB.decorate(box);
    $$("[data-n]", box).forEach(function (b) { b.addEventListener("click", function () { open(find(b.dataset.n)); }); });
  }
  function find(n) { return QUOTES.filter(function (x) { return x.n === n; })[0]; }
  function todayTotal(x) { return x.lines.reduce(function (a, l) { return a + net(l, l.today); }, 0); }

  /* ---------------- El presupuesto abierto ---------------- */
  function open(x) {
    var pg = window.SC.page({ title: "", moreTitle: "Presupuesto N.º " + x.n, back: "Presupuestos", body: '<div class="sc-stack" data-q></div>', foot: '<div data-foot></div>', more: function () { return moreItems(x); }, moreSub: x.client ? x.client.name : "Sin cliente", onClose: function () { S.page = null; } });
    pg.quote = x; S.page = pg; paint(pg, x);
  }
  function paint(pg, x) {
    var expired = x.state === "vencido", conv = x.state === "convertido";
    var changed = expired ? x.lines.filter(function (l) { return l.today !== l.price; }) : [];
    var notices = [];
    if (conv) notices.push('<div class="notice info">' + FB.icon("receipt", "icon") + '<span class="grow"><b>Convertido</b> en la venta del ' + x.sale + ".</span>" + '<button class="help-q" data-help="Un presupuesto convertido no se edita ni se borra." data-help-title="Convertido">?</button></div>');
    if (expired) notices.push('<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow"><b>Venció el ' + x.until + ".</b> Vale el precio de hoy" + (changed.length ? ": " + changed.length + (changed.length === 1 ? " renglón cambió." : " renglones cambiaron.") : "; ningún precio cambió.") + "</span></div>");
    var gone = x.lines.filter(function (l) { return l.gone; });
    if (gone.length && !conv) notices.push('<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow">«' + gone[0].desc + "» está dado de baja y sin stock." + '</span><button class="help-q" data-help="Al cobrarlo se puede quitar o vender igual, con su último precio." data-help-title="Dado de baja">?</button></div>');
    var lines = x.lines.map(function (l) {
      var diff = expired && l.today !== l.price;
      return '<div class="mini-line"><span class="nm">' + FB.esc(l.desc) + '</span><span class="am num">' + FB.money(net(l, l.price)) + "</span>" +
        '<span class="sub"><span>' + FB.qty(l.qty, l.unit) + " × " + FB.money(l.price) + "</span>" + (l.disc ? '<span class="pill action">− ' + l.disc + " %</span>" : "") + (l.note ? "<span>" + l.note + "</span>" : "") +
        (diff ? '<span class="pill urgent">Hoy ' + FB.money(l.today) + " · + " + FB.money((l.today - l.price) * l.qty).slice(2) + "</span>" : "") + (l.gone ? '<span class="pill error">Dado de baja</span>' : "") + "</span></div>";
    }).join("");
    var tt = todayTotal(x);
    var acc = window.SC.kv([["Suma de " + x.lines.length + " renglones", FB.money(x.sum)]].concat(x.adj.filter(function (a) { return a[1]; }).map(function (a) { return [a[0], a[1] < 0 ? "− " + FB.money(-a[1]).slice(2) : FB.money(a[1])]; })), ["Total", FB.money(x.total)]) +
      (expired && tt !== x.sum ? window.SC.kv([["Con los precios de hoy", FB.money(tt), "neg"]]) : "");
    $("[data-q]", pg.el).innerHTML = '<div class="dh"><div class="kicker">Presupuesto N.º ' + x.n + '</div><div class="top"><div class="grow"><div class="dh-who"><span class="t-row">' + (x.client ? FB.esc(x.client.name) : "Sin cliente") + '</span><span class="t-detail">' + (x.client ? x.client.phone + (x.client.saved ? "" : " · no es un cliente guardado") : "") + '</span></div></div><div class="amount num">' + FB.money(x.total) + "</div></div>" +
      '<div class="pills">' + pill(x.state) + '<span class="pill outline">Hasta el ' + x.until + "</span></div>" +
      '<div class="t-detail">El ' + x.date + " · lo hizo " + x.who + (x.note ? " · " + x.note : "") + "</div></div>" + notices.join("") +
      '<div class="card sc-box"><div class="sec">Renglones</div><div class="mini-lines">' + lines + "</div>" + acc + "</div>" +
      '<p class="quiet" style="margin:0 4px;display:flex;gap:6px;align-items:center">No reserva stock <button class="help-q" data-help="Si al cobrarlo no alcanza, la venta lo avisa sin frenar." data-help-title="El stock">?</button></p>';
    var foot = $("[data-foot]", pg.el);
    foot.innerHTML = '<div class="pf"><button class="btn btn-icon" style="flex:0 0 52px" data-a="send" aria-label="Mandar por WhatsApp">' + FB.icon("message-circle", "icon") + "</button>" +
      (conv ? '<button class="btn btn-dark" data-go="today-sales">' + FB.icon("receipt", "icon-s") + "Ver la venta</button>"
        : '<button class="btn" data-a="to-sale">' + FB.icon("shopping-cart", "icon-s") + "Llevar a Vender</button>") + "</div>";
    // Cobrar va arriba y a lo ancho, como en Pedidos de clientes: el importe entero siempre se lee
    if (!conv) foot.innerHTML = '<div class="pf"><button class="btn btn-primary" data-a="convert">' + FB.icon("banknote", "icon-s") + "Cobrar " + FB.money(expired ? Math.ceil(tt / 1000) * 1000 : x.total) + "</button></div>" + foot.innerHTML;
    FB.decorate(pg.el);
    $$("[data-a]", foot).forEach(function (b) { b.addEventListener("click", function () { act(b.dataset.a, x); }); });
  }
  function moreItems(x) {
    var conv = x.state === "convertido", it = [];
    it.push({ icon: "message-circle", label: "Mandar por WhatsApp", sub: x.client ? x.client.phone : "A un número que tipeás", onClick: function () { act("send", x); } });
    it.push({ icon: "download", label: "Bajar el PDF", sub: "Dice «No válido como factura»", onClick: function () { act("pdf", x); } });
    if (!conv) it.push({ icon: "shopping-cart", label: "Llevar a Vender", sub: "Para cambiarle algo antes de cobrar", onClick: function () { act("to-sale", x); } });
    if (x.state === "vigente") it.push({ icon: "pencil", label: "Editar", sub: "En Vender, con el mismo número", onClick: function () { act("edit", x); } });
    if (x.state === "vencido") it.push({ icon: "pencil", label: "Editar", why: "Vencido: se cobra o se hace otro", disabled: true });
    if (!conv) { it.push("sep"); it.push({ icon: "trash-2", label: "Borrar", danger: true, sub: "Con «Deshacer»", onClick: function () { act("del", x); } }); }
    return it;
  }
  function act(a, x) {
    function toSale() { FB.toast("El presupuesto N.º " + x.n + " pasó a Vender" + (x.state === "vencido" ? " con los precios de hoy" : " con sus precios"), { ok: true, ms: 2000 }); setTimeout(function () { FB.go("sale", "fade", x.client && x.client.id ? "client=" + x.client.id : ""); }, 1100); }
    if (a === "to-sale") toSale();
    if (a === "convert") {
      var expired = x.state === "vencido", tt = todayTotal(x), tot = expired ? Math.ceil(tt / 1000) * 1000 : x.total;
      var disc = x.adj.filter(function (q) { return q[1] < 0; }).reduce(function (s, q) { return s - q[1]; }, 0), rnd = expired ? tot - tt : x.adj.filter(function (q) { return /Redondeo/.test(q[0]); }).reduce(function (s, q) { return s + q[1]; }, 0);
      var changed = expired ? x.lines.filter(function (l) { return l.today !== l.price; }) : [];
      window.SC.charge({ title: "Cobrar el N.º " + x.n, total: tot, sum: expired ? tt : x.sum, td: disc, rounding: rnd, totalDisc: disc ? "3" : 0, count: x.lines.length,
        client: x.client && x.client.id ? window.CUSTOMERS.get(x.client.id) : null,
        note: changed.length ? changed.length + (changed.length === 1 ? " renglón cambió" : " renglones cambiaron") + " de precio: + " + FB.money(tt - x.sum).slice(2) + " sobre el presupuesto." : null, noteTone: "urgent", noteIcon: "clock",
        toSale: toSale, toSaleText: "¿Quita algo o cambia cantidades?",
        onCharged: function () { x.state = "convertido"; x.sale = "08/12 · 12:50"; render(); if (S.page) paint(S.page, x); FB.toast("El presupuesto N.º " + x.n + " quedó «Convertido»", { icon: "receipt" }); } });
    }
    if (a === "edit") { FB.toast("Se abre en Vender y se guarda con el mismo número", { icon: "pencil", ms: 2000 }); setTimeout(function () { FB.go("sale", "fade", x.client && x.client.id ? "client=" + x.client.id : ""); }, 1100); }
    if (a === "pdf") FB.toast("Bajaste presupuesto_" + x.n + ".pdf", { ok: true });
    if (a === "send") FB.openWhatsApp({ title: "Mandar el presupuesto", icon: "file-text", phone: x.client ? x.client.phone : "", who: x.client ? x.client.name : "",
      what: "Presupuesto N.º " + x.n + " · " + FB.money(x.total), whatSub: "Vale hasta el " + x.until,
      message: "¡Hola" + (x.client ? " " + x.client.name.split(" ")[0] : "") + "! Ferretería El Tornillo te manda el presupuesto N.º " + x.n + " por " + FB.money(x.total) + ", que vale hasta el " + x.until + ": https://f.ferrebress.ar/p/" + x.n + "Zk7Qw", pdf: "presupuesto_" + x.n + ".pdf" });
    if (a === "del") {
      if (S.page) S.page.close("back");
      setTimeout(function () {
        var row = $('[data-n="' + x.n + '"]'); if (row) row.classList.add("leave-row");
        setTimeout(function () { x.deleted = true; render(); }, 200);
        FB.toast("Borraste el presupuesto N.º " + x.n + ": su enlace deja de andar", { undo: function () { x.deleted = false; render(); } });
      }, 300);
    }
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var q = $("#qt-q"), clr = $('[data-act="clear"]');
    q.addEventListener("input", function () { S.query = q.value; clr.hidden = !q.value; render(); });
    clr.addEventListener("click", function () { q.value = ""; S.query = ""; clr.hidden = true; render(); });
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    $('[data-act="new"]').addEventListener("click", function () { FB.toast("Un presupuesto se arma en Vender, como una venta", { icon: "file-text", ms: 1800 }); setTimeout(function () { FB.go("sale", "fade"); }, 900); });
    FB.addState({ id: "quotes", label: "Presupuestos", value: MODE, options: [["list", "Con presupuestos"], ["empty", "Todavía no hay"]], onChange: function (v) { FB.reloadWith("quotes", v); } });
    FB.addState({ id: "open", label: "Abrir", value: Q.get("open") || "", options: [["", "La lista"], ["0148", "N.º 0148 · vigente"], ["0144", "N.º 0144 · vencido, cambió el precio"], ["0141", "N.º 0141 · con uno dado de baja"], ["0145", "N.º 0145 · convertido"]], onChange: function (v) { FB.reloadWith("open", v); } });
    render();
    if (Q.get("open") && find(Q.get("open"))) setTimeout(function () { open(find(Q.get("open"))); }, 300);
  });
})();
