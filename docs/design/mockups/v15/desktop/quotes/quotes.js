/* Vender → Presupuestos (10 · pantalla 6, R17). La lista con el presupuesto abierto al lado: convertirlo en
   venta, editarlo si está vigente, borrarlo si no está convertido, mandarlo por WhatsApp o bajar su PDF. */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("quotes") || "list"; // list | empty
  var FB;
  function L(desc, qty, price, today, extra) { return Object.assign({ desc: desc, qty: qty, price: price, today: today == null ? price : today, unit: "un." }, extra || {}); }
  var QUOTES = [
    { n: "0148", date: "08/12", until: "15/12", state: "vigente", who: "Lucía Ferreyra", client: { name: "Ramón Quiroga", phone: "11 5555-0142", saved: true },
      lines: [L("Látex interior blanco mate 4 L", 4, 38000), L("Pinza universal 8\"", 1, 19000), L("Cinta métrica 5 m", 1, 11000)], adj: [] },
    { n: "0147", date: "07/12", until: "14/12", state: "vigente", who: "Tomás Rivas", client: { name: "Marcelo", phone: "11 5555-0161", saved: false },
      lines: [L("Tornillos autoperforantes 8 × 1\" × 100", 4, 8000), L("Tarugos nylon S8 con tope × 100", 2, 6000), L("Mecha acero rápido HSS 8 mm", 2, 6000, null, { disc: 10 })], adj: [["Redondeo", 200]] },
    { n: "0146", date: "05/12", until: "19/12", state: "vigente", who: "Lucía Ferreyra", client: { name: "Obras del Oeste SRL", phone: "221 555-0188", saved: true }, note: "Vigencia de 14 días",
      lines: [L("Látex interior blanco mate 4 L", 10, 36100, null, { note: "con el 5 % del cliente" }), L("Llave combinada 13 mm", 6, 6650), L("Llave combinada 17 mm", 6, 8550)], adj: [["Descuento 3 %", -13566], ["Redondeo", 366]] },
    { n: "0145", date: "03/12", until: "10/12", state: "convertido", sale: "08/12 · 08:55", who: "Lucía Ferreyra", client: { name: "Construcciones Medina", phone: "221 555-0150", saved: true },
      lines: [L("Tornillos autoperforantes 8 × 1\" × 100", 3, 8000), L("Tarugos nylon S8 con tope × 100", 2, 6000)], adj: [] },
    { n: "0144", date: "30/11", until: "06/12", state: "vencido", who: "Lucía Ferreyra", client: { name: "Graciela Benítez", phone: "11 5555-0177", saved: true },
      lines: [L("Pinza universal 8\"", 1, 18000, 19000), L("Cinta métrica 5 m", 1, 10000, 11000), L("Puntas Phillips PH2 × 10", 2, 5000)], adj: [] },
    { n: "0143", date: "28/11", until: "05/12", state: "vencido", who: "Tomás Rivas", client: null,
      lines: [L("Lámpara LED 12 W luz fría", 3, 3000)], adj: [] },
    { n: "0142", date: "25/11", until: "02/12", state: "convertido", sale: "27/11 · 10:12", who: "Tomás Rivas", client: { name: "Taller Los Hornos", phone: "221 555-0131", saved: true },
      lines: [L("Llave combinada 13 mm", 8, 7000), L("Pinza universal 8\"", 2, 19000)], adj: [["Redondeo", 0]] },
    { n: "0141", date: "20/11", until: "27/11", state: "vencido", who: "Lucía Ferreyra", client: { name: "Ana Etchegaray", phone: "11 5555-0123", saved: true },
      lines: [L("Martillo carpintero 27 mm mango de fibra", 1, 22000, 24000), L("Sierra copa bimetálica 32 mm", 2, 9000, 9000, { gone: true }), L("Clavos punta París 2\"", 2.5, 4000, 4000, { unit: "kg" })], adj: [] }
  ];
  QUOTES.forEach(function (q) {
    q.sum = q.lines.reduce(function (a, l) { return a + net(l, l.price); }, 0);
    q.total = q.sum + q.adj.reduce(function (a, x) { return a + x[1]; }, 0);
  });
  function net(l, p) { var g = Math.round(l.qty * p); return l.disc ? g - Math.round(g * l.disc / 100) : g; }
  var S = { filter: "open", query: "", open: null };
  var STATE = { vigente: ["Vigente", "success", "circle-check"], vencido: ["Vencido", "urgent", "clock"], convertido: ["Convertido", "pine", "receipt"] };

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn sm btn-dark" data-go="sale" data-key="N"><i class="icon-s" data-icon="plus"></i>Presupuesto nuevo</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="page">' +
    '<div class="toolbar"><label class="search" for="qt-q"><i class="icon" data-icon="search"></i><input id="qt-q" data-key="B" placeholder="Cliente, producto o número" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label>' +
    '<select class="select qt-state" id="qt-state" aria-label="Estado" data-key="F" style="width:auto;min-width:190px" data-chips></select></div>' +
    '<div class="split"><div class="list-col"><div class="table-wrap"><table class="table" id="qt-table"><thead><tr><th>N.º</th><th>Cliente</th><th class="r">Total</th><th>Vale hasta</th><th>Estado</th></tr></thead><tbody></tbody></table></div><div class="list-foot"></div></div>' +
    '<aside class="card raised detail" aria-live="polite"></aside></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function visible() {
    if (MODE === "empty") return [];
    var q = window.CUSTOMERS.norm(S.query.trim());
    return QUOTES.filter(function (x) {
      if (x.deleted) return false;
      if (S.filter === "open" && x.state === "convertido") return false;
      if (S.filter !== "open" && S.filter !== "all" && x.state !== S.filter) return false;
      if (!q) return true;
      var hay = window.CUSTOMERS.norm(x.n + " " + (x.client ? x.client.name + " " + x.client.phone : "") + " " + x.lines.map(function (l) { return l.desc; }).join(" "));
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
    });
  }
  function renderChips() {
    var all = MODE === "empty" ? [] : QUOTES.filter(function (x) { return !x.deleted; });
    var c = function (st) { return all.filter(function (x) { return x.state === st; }).length; };
    var chips = [["open", "Sin convertir", all.length - c("convertido")], ["vigente", "Vigente", c("vigente")], ["vencido", "Vencido", c("vencido")], ["convertido", "Convertido", c("convertido")], ["all", "Todos", all.length]];
    // 10 · R17.7: un solo selector de estado, a la vista, que arranca en «Sin convertir»; se repite en «Otras cosas»
    var sel = FB.$("[data-chips]");
    sel.innerHTML = chips.map(function (x) { return '<option value="' + x[0] + '"' + (S.filter === x[0] ? " selected" : "") + ">" + x[1] + " · " + x[2] + "</option>"; }).join("");
    if (!sel._wired) { sel._wired = true; sel.addEventListener("change", function () { S.filter = sel.value; S.open = null; render(); }); }
  }
  function pill(st) { var s = STATE[st]; return '<span class="pill ' + s[1] + '">' + FB.icon(s[2], "icon-s") + s[0] + "</span>"; }
  function render() {
    renderChips();
    var list = visible(), tb = FB.$("#qt-table tbody");
    if (!list.length) {
      var q = S.query.trim();
      tb.innerHTML = '<tr><td colspan="5" style="padding:0"><div class="empty">' + (MODE === "empty" ?
        '<span class="badge">' + FB.icon("file-text", "icon-l") + '</span><div class="t-section" style="display:flex;gap:8px;align-items:center">Todavía no hay presupuestos <button class="help-q" data-help="Se arma en Vender y se guarda con «Guardar como presupuesto»." data-help-title="Presupuestos" aria-label="Cómo se hace uno">?</button></div><button class="btn" data-go="sale">' + FB.icon("shopping-cart", "icon-s") + "Ir a Vender</button>" :
        '<span class="badge">' + FB.icon("search", "icon-l") + '</span><div class="t-section" style="display:flex;gap:8px;align-items:center">' + (q ? "No hay presupuestos con «" + FB.esc(q) + "»" : "No hay presupuestos así") + ' <button class="help-q" data-help="Probá con el nombre del cliente, un producto o el número." aria-label="Cómo se busca">?</button></div><button class="btn" data-clear>Ver todos</button>') + "</div></td></tr>";
      var cl = FB.$("[data-clear]", tb); if (cl) cl.addEventListener("click", function () { S.filter = "all"; S.query = ""; FB.$("#qt-q").value = ""; render(); });
      FB.$(".list-foot").textContent = ""; detail(null); return;
    }
    tb.innerHTML = list.map(function (x) {
      return '<tr data-row data-n="' + x.n + '" class="' + (S.open === x.n ? "is-open" : "") + '"><td class="nowrap"><b class="num">' + x.n + '</b><span class="t-detail">' + x.date + "</span></td>" +
        "<td><b>" + (x.client ? FB.esc(x.client.name) : '<span style="color:var(--text-3);font-weight:600">Sin cliente</span>') + '</b><span class="t-detail">' + x.lines.length + (x.lines.length === 1 ? " renglón" : " renglones") + " · " + x.who.split(" ")[0] + "</span></td>" +
        '<td class="r strong num nowrap">' + FB.money(x.total) + '</td><td class="nowrap">' + x.until + "</td><td>" + pill(x.state) + "</td></tr>";
    }).join("");
    FB.$(".list-foot").innerHTML = "<span>" + list.length + (list.length === 1 ? " presupuesto" : " presupuestos") + "</span>";
    FB.$$("tr[data-row]", tb).forEach(function (tr) { tr.addEventListener("click", function () { open(tr.dataset.n); }); });
    if (!S.open || !list.some(function (x) { return x.n === S.open; })) open(list[0].n);
  }
  function find(n) { return QUOTES.filter(function (x) { return x.n === n; })[0]; }
  function open(n) { S.open = n; FB.$$("#qt-table tr[data-row]").forEach(function (tr) { tr.classList.toggle("is-open", tr.dataset.n === n); }); detail(find(n)); }

  function detail(x) {
    var box = FB.$(".detail");
    if (!x) { box.innerHTML = '<div class="detail-empty"><div>' + FB.icon("file-text", "icon-xl") + '<p class="t-body">Elegí un presupuesto para verlo.</p></div></div>'; return; }
    var expired = x.state === "vencido", conv = x.state === "convertido";
    var changed = expired ? x.lines.filter(function (l) { return l.today !== l.price; }) : [];
    var todayTotal = expired ? x.lines.reduce(function (a, l) { return a + net(l, l.today); }, 0) : x.total;
    var notices = [];
    if (conv) notices.push('<div class="notice info">' + FB.icon("receipt", "icon") + '<div class="grow"><b>Convertido</b> en la venta del ' + x.sale + '. <button class="help-q" data-help="Un presupuesto convertido no se edita ni se borra." data-help-title="Convertido">?</button><div class="actions"><button class="btn sm" data-go="today-sales" data-key="V">' + FB.icon("external-link", "icon-s") + "Ver la venta</button></div></div></div>");
    if (expired) notices.push('<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow"><b>Venció el ' + x.until + ".</b> Vale el precio de hoy" + (changed.length ? ": " + changed.length + (changed.length === 1 ? " renglón cambió." : " renglones cambiaron.") : ".") + '</span><button class="help-q" data-help="Al convertirlo vale el precio de hoy. La venta muestra la diferencia antes de cobrar." data-help-title="Vencido">?</button></div>');
    var gone = x.lines.filter(function (l) { return l.gone; });
    if (gone.length && !conv) notices.push('<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow">«' + gone[0].desc + "» está dado de baja y sin stock." + '</span><button class="help-q" data-help="Al convertirlo se puede quitar o vender igual, con su último precio." data-help-title="Dado de baja">?</button></div>');
    var lines = x.lines.map(function (l) {
      var diff = expired && l.today !== l.price;
      return '<div class="mini-line"><span class="nm">' + FB.esc(l.desc) + '</span><span class="am num">' + FB.money(net(l, l.price)) + "</span>" +
        '<span class="sub"><span>' + FB.qty(l.qty, l.unit) + " × " + FB.money(l.price) + "</span>" + (l.disc ? '<span class="pill action">− ' + l.disc + " %</span>" : "") + (l.note ? "<span>" + l.note + "</span>" : "") +
        (diff ? '<span class="pill urgent">Hoy ' + FB.money(l.today) + " · + " + FB.money((l.today - l.price) * l.qty).slice(2) + "</span>" : "") + (l.gone ? '<span class="pill error">Dado de baja</span>' : "") + "</span></div>";
    }).join("");
    var acc = '<div class="kv"><div class="ln"><span>Suma de ' + x.lines.length + ' renglones</span><span class="v num">' + FB.money(x.sum) + "</span></div>" +
      x.adj.filter(function (a) { return a[1]; }).map(function (a) { return '<div class="ln"><span>' + a[0] + '</span><span class="v num">' + (a[1] < 0 ? "− " + FB.money(-a[1]).slice(2) : FB.money(a[1])) + "</span></div>"; }).join("") +
      '<div class="ln tot"><span>Total del presupuesto</span><span class="v num">' + FB.money(x.total) + "</span></div>" +
      (expired && todayTotal !== x.sum ? '<div class="ln"><span>Con los precios de hoy, sin redondear</span><span class="v num explain" data-a="today">' + FB.money(todayTotal) + "</span></div>" : "") + "</div>";
    var acts = [];
    if (!conv) acts.push('<button class="btn btn-primary qt-charge" data-a="convert" data-key="V">' + FB.icon("banknote", "icon-s") + "Cobrar</button>");
    if (!conv) acts.push('<button class="btn sm btn-soft" data-a="to-sale">' + FB.icon("shopping-cart", "icon-s") + "Llevar a Vender</button>");
    acts.push('<button class="btn sm btn-soft" data-a="send" data-key="W">' + FB.icon("message-circle", "icon-s") + "Mandar</button>");
    acts.push('<button class="btn sm btn-plain" data-a="pdf" data-key="D">' + FB.icon("download", "icon-s") + "Bajar el PDF</button>");
    if (x.state === "vigente") acts.push('<button class="btn sm btn-plain" data-a="edit" data-key="E">' + FB.icon("pencil", "icon-s") + "Editar</button>");
    if (!conv) acts.push('<button class="btn sm btn-plain" data-a="del" data-key="X">' + FB.icon("trash-2", "icon-s") + "Borrar</button>");
    box.innerHTML = '<div class="detail-head enter"><div class="top"><div class="grow"><h2 class="t-section" style="margin:0">Presupuesto N.º ' + x.n + '</h2><div class="t-detail">' + x.date + " · lo hizo " + x.who + " · vale hasta el " + x.until + (x.note ? " (" + x.note + ")" : "") + "</div></div>" + pill(x.state) + "</div>" +
      '<div style="display:flex;align-items:center;gap:8px">' + FB.icon(x.client ? "user-round" : "user-x", "icon-s") + "<span><b>" + (x.client ? FB.esc(x.client.name) : "Sin cliente") + "</b>" + (x.client ? ' <span class="t-detail" style="display:inline">· ' + x.client.phone + (x.client.saved ? "" : " · no es un cliente guardado") + "</span>" : "") + "</span></div></div>" +
      '<div class="detail-body enter">' + notices.join("") + '<div><div class="sec-title">Renglones</div><div class="mini-lines">' + lines + "</div></div>" + acc +
      '<div class="quiet" style="display:flex;gap:6px;align-items:center">No reserva stock <button class="help-q" data-help="Si al convertirlo no alcanza, la venta lo avisa sin frenar." data-help-title="El stock">?</button></div></div>' +
      '<div class="detail-foot">' + acts.join("") + "</div>";
    FB.decorate(box);
    FB.$$("[data-a]", box).forEach(function (b) { b.addEventListener("click", function () { act(b.dataset.a, x, b); }); });
  }
  function act(a, x, b) {
    // 10 · R17.8: se cobra ahí mismo, con Cobrar encima de la lista; «Llevar a Vender» para cambiarle algo antes
    function toSale() { FB.toast("El presupuesto " + x.n + " pasó a Vender" + (x.state === "vencido" ? " con los precios de hoy" : " con sus precios") + ": quitá o cambiá lo que no lleve y cobrá", { ok: true, ms: 2500 }); setTimeout(function () { FB.go("sale"); }, 1200); }
    if (a === "to-sale") toSale();
    if (a === "convert") {
      var expired = x.state === "vencido", tot = expired ? Math.round(x.lines.reduce(function (s, l) { return s + net(l, l.today); }, 0) / 100) * 100 : x.total;
      var disc = x.adj.filter(function (q) { return q[1] < 0; }).reduce(function (s, q) { return s - q[1]; }, 0);
      FB.openCharge({ mode: "sale", total: tot, totals: { count: x.lines.length, sum: expired ? tot : x.sum, td: expired ? 0 : disc, rounding: expired ? 0 : x.total - x.sum + disc }, totalDisc: (function () { var q = x.adj.filter(function (q) { return q[1] < 0; })[0]; return q ? (q[0].match(/[\d,]+/) || ["0"])[0] : 0; })(),
        client: x.client && x.client.saved ? { name: x.client.name } : null, title: "Cobrar el presupuesto N.º " + x.n + (expired ? ", con los precios de hoy" : ""),
        backLabel: "Volver a los presupuestos", extra: { label: "Llevar a Vender", key: "L", icon: "shopping-cart", fn: toSale },
        onCharged: function () { x.state = "convertido"; x.sale = "08/12 · " + new Date().toTimeString().slice(0, 5); render(); open(x.n); FB.toast("Cobraste el presupuesto N.º " + x.n + ": quedó «Convertido»", { ok: true }); } });
    }
    if (a === "edit") { FB.toast("Se abre en Vender y se guarda con el mismo número, N.º " + x.n, { icon: "pencil" }); setTimeout(function () { FB.go("sale"); }, 1200); }
    if (a === "pdf") FB.toast("Bajaste presupuesto_" + x.n + ".pdf · dice «No válido como factura»", { ok: true });
    if (a === "send") FB.openWhatsApp({ title: "Mandar el presupuesto", subtitle: "Por WhatsApp, con el enlace al PDF", icon: "file-text", phone: x.client ? x.client.phone : "", who: x.client ? x.client.name : "",
      what: "Presupuesto N.º " + x.n + " · " + FB.money(x.total), whatSub: "Vale hasta el " + x.until + " · el PDF dice «No válido como factura»",
      message: "¡Hola" + (x.client ? " " + x.client.name.split(" ")[0] : "") + "! Ferretería El Tornillo te manda el presupuesto N.º " + x.n + " por " + FB.money(x.total) + ", que vale hasta el " + x.until + ": https://f.ferrebress.ar/p/" + x.n + "Zk7Qw . El enlace vale 30 días.", pdf: "presupuesto_" + x.n + ".pdf" });
    if (a === "del") {
      var tr = FB.$('tr[data-n="' + x.n + '"]'); if (tr) tr.classList.add("leave-row");
      setTimeout(function () { x.deleted = true; S.open = null; render(); }, 200);
      FB.toast("Borraste el presupuesto N.º " + x.n + ": su enlace al PDF deja de andar", { undo: function () { x.deleted = false; S.open = x.n; render(); } });
    }
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB;
    var q = FB.$("#qt-q");
    q.addEventListener("input", function () { S.query = q.value; S.open = null; if (q.value && S.filter === "open") S.filter = "all"; render(); });
    FB.list(FB.$("#qt-table"), { rows: "tr[data-row]", input: q, onEnter: function (tr) { open(tr.dataset.n); } });
    FB.addState({ id: "quotes", label: "Presupuestos", value: MODE, options: [["list", "Con presupuestos"], ["empty", "Todavía no hay"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("quotes", v); location.href = u.toString(); } });
    render();
    setTimeout(function () { q.focus(); }, 60);
  });
})();
