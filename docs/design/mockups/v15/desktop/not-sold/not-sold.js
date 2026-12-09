/* Negocio → Lo que no se vendió (10 · pantalla 8, R19.4 y R19.5). Agrupado por producto o descripción,
   primero lo que más veces se pidió; al abrir un grupo, cada vez. Pasar a «para comprar» pide además
   «Encargar compras» y no va para lo que no está en el catálogo. */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("notsold") || "list"; // list | empty
  var FB;
  var REASONS = { none: "Sin motivo", stock: "No había", price: "Precio", nowork: "No lo trabajamos", think: "Lo va a pensar" };
  var REASON_TONE = { stock: "urgent", price: "action", nowork: "outline", think: "pine", none: "" };
  // cada vez: [día (0 = hoy), hora, quién, cantidad, precio, motivo]
  var GROUPS = [
    { id: "g1", name: "Disco de corte 115 × 1 mm", code: "DC-115-1", unit: "un.", inCat: true, stock: 0, times: [[0, "11:42", "Tomás Rivas", 10, 1450, "stock"], [0, "09:15", "Lucía Ferreyra", 5, 1450, "stock"], [2, "17:30", "Tomás Rivas", 20, 1400, "stock"], [3, "10:02", "Tomás Rivas", 4, 1400, "stock"], [6, "12:20", "Lucía Ferreyra", 10, 1400, "price"], [12, "16:45", "Tomás Rivas", 3, 1350, "stock"], [20, "11:10", "Lucía Ferreyra", 6, 1350, "none"]] },
    { id: "g2", name: "Membrana líquida 20 kg", code: "ML-20", unit: "un.", inCat: true, stock: 2, times: [[1, "10:40", "Tomás Rivas", 1, 98500, "price"], [4, "18:05", "Lucía Ferreyra", 1, 98500, "price"], [5, "09:55", "Tomás Rivas", 2, 96000, "think"], [15, "17:12", "Tomás Rivas", 1, 92000, "price"], [26, "11:30", "Lucía Ferreyra", 1, 92000, "price"]] },
    { id: "g3", name: "tarugo nylon 12 con tope", code: "", unit: "un.", inCat: false, times: [[0, "10:21", "Tomás Rivas", 50, 0, "nowork"], [3, "15:40", "Lucía Ferreyra", 100, 0, "nowork"], [9, "12:02", "Tomás Rivas", 30, 85, "nowork"], [18, "10:44", "Tomás Rivas", 40, 0, "none"]] },
    { id: "g4", name: "Cinta métrica 8 m", code: "CM-8", unit: "un.", inCat: true, stock: 0, toBuy: true, times: [[1, "16:20", "Lucía Ferreyra", 1, 12900, "stock"], [7, "11:05", "Tomás Rivas", 2, 12900, "stock"], [14, "09:35", "Tomás Rivas", 1, 12500, "stock"]] },
    { id: "g5", name: "Pintura para piletas celeste 4 L", code: "PP-4C", unit: "un.", inCat: true, stock: 6, times: [[2, "17:55", "Tomás Rivas", 1, 54000, "think"], [8, "10:18", "Lucía Ferreyra", 2, 54000, "price"]] },
    { id: "g6", name: "Caño PPF 20 mm", code: "PPF-20", unit: "m", inCat: true, stock: 0, times: [[0, "08:50", "Lucía Ferreyra", 12, 2100, "stock"], [27, "13:15", "Tomás Rivas", 6, 2000, "stock"]] },
    { id: "g7", name: "Llave de paso esférica 3/4\"", code: "LP-34", unit: "un.", inCat: true, stock: 4, times: [[10, "11:40", "Tomás Rivas", 1, 8700, "think"]] },
    { id: "g9", name: "tarugo de nylon 12 mm", code: "", unit: "un.", inCat: false, times: [[1, "17:10", "Lucía Ferreyra", 25, 0, "nowork"], [11, "09:48", "Tomás Rivas", 50, 90, "nowork"]] },
    { id: "g8", name: "cable taller 3x1,5 por metro", code: "", unit: "m", inCat: false, times: [[23, "16:01", "Lucía Ferreyra", 15, 1800, "nowork"]] }
  ];
  var PERIODS = [["today", "Hoy", 0], ["week", "Esta semana", 1], ["month", "Este mes", 7], ["range", "Un rango…", 30]];
  var S = { period: "month", reason: "all", open: null, updated: "12:45", range: "10/11 al 08/12" };
  function daysOf(p) { return p === "today" ? 0 : p === "week" ? 1 : p === "month" ? 7 : 28; } // hoy es martes 08/12
  function dayText(d) { if (d === 0) return "Hoy"; if (d === 1) return "Ayer"; var dt = new Date(2026, 11, 8 - d); return ("0" + dt.getDate()).slice(-2) + "/" + ("0" + (dt.getMonth() + 1)).slice(-2); }

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn sm" data-a="refresh" data-key="A"><i class="icon-s" data-icon="refresh-cw"></i><span data-upd>Al 12:45</span></button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="page"><div class="toolbar"><div class="segmented" data-periods>' + PERIODS.map(function (p, i) { return '<button data-p="' + p[0] + '"' + (i === 0 ? ' data-key="P"' : "") + ">" + p[1] + "</button>"; }).join("") + "</div>" +
    '<div class="chips" data-reasons></div></div>' +
    '<div class="split"><div class="list-col"><div class="table-wrap"><table class="table" id="ns-table"><thead><tr><th>Qué pidieron</th><th class="num">Veces</th><th>Motivos</th><th class="num">Último precio</th></tr></thead><tbody></tbody></table></div><div class="list-foot"></div></div>' +
    '<aside class="card raised detail" aria-live="polite"></aside></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function groups() {
    if (MODE === "empty") return [];
    var max = daysOf(S.period);
    return GROUPS.filter(function (g) { return !g.into; }).map(function (g) {
      var t = (g.joined || []).reduce(function (a, j) { return a.concat(j.times); }, g.times.slice()).sort(function (a, b) { return a[0] - b[0]; }).filter(function (x) { return x[0] <= max && (S.reason === "all" || x[5] === S.reason); });
      if (!t.length) return null;
      var reasons = {}; t.forEach(function (x) { reasons[x[5]] = (reasons[x[5]] || 0) + 1; });
      var lastPrice = (t.filter(function (x) { return x[4]; })[0] || [])[4] || 0;
      return { g: g, times: t, count: t.length, units: t.reduce(function (a, x) { return a + x[3]; }, 0), reasons: reasons, lastPrice: lastPrice };
    }).filter(Boolean).sort(function (a, b) { return b.count - a.count || b.units - a.units; });
  }
  function reasonPills(r, max) {
    var k = Object.keys(r).sort(function (a, b) { return r[b] - r[a]; });
    return k.slice(0, max || 9).map(function (x) { return '<span class="pill ' + REASON_TONE[x] + '">' + REASONS[x] + (r[x] > 1 ? " · " + r[x] : "") + "</span>"; }).join(" ") + (max && k.length > max ? ' <span class="t-detail" style="display:inline">+' + (k.length - max) + "</span>" : "");
  }
  function render() {
    FB.$$("[data-p]").forEach(function (b) { b.classList.toggle("is-selected", b.dataset.p === S.period); if (b.dataset.p === "range") b.textContent = S.period === "range" ? "Del " + S.range : "Un rango…"; });
    var rs = [["all", "Todos los motivos"]].concat(Object.keys(REASONS).filter(function (k) { return k !== "none"; }).map(function (k) { return [k, REASONS[k]]; })).concat([["none", "Sin motivo"]]);
    FB.$("[data-reasons]").innerHTML = rs.map(function (r, i) { return '<button class="chip' + (S.reason === r[0] ? " is-selected" : "") + '" data-r="' + r[0] + '"' + (i === 0 ? ' data-key="M"' : i <= 4 ? ' data-key="' + (i + 4) + '"' : "") + ">" + r[1] + "</button>"; }).join("");
    FB.$$("[data-r]").forEach(function (b) { b.addEventListener("click", function () { S.reason = b.dataset.r; S.open = null; render(); }); });
    FB.decorate(FB.$("[data-reasons]"));
    var list = groups(), tb = FB.$("#ns-table tbody");
    if (!list.length) {
      tb.innerHTML = '<tr><td colspan="4" style="padding:0"><div class="empty"><span class="badge">' + FB.icon("clipboard-list", "icon-l") + '</span><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">En este período no se anotó nada <button class="help-q" data-help="Se anota en Vender, con «No llevó»." aria-label="Cómo se anota">?</button></div>' +
        (S.reason !== "all" || S.period !== "month" ? '<button class="btn" data-clear>Ver este mes, con todos los motivos</button>' : "") + "</div></td></tr>";
      var c = FB.$("[data-clear]", tb); if (c) c.addEventListener("click", function () { S.reason = "all"; S.period = "month"; render(); });
      FB.$(".list-foot").textContent = ""; detail(null); return;
    }
    tb.innerHTML = list.map(function (x) {
      var g = x.g;
      return '<tr data-row data-g="' + g.id + '"' + (S.open === g.id ? ' class="is-open"' : "") + '><td style="max-width:250px"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + FB.esc(g.name) + "</b>" +
        '<span class="t-detail">' + (g.inCat ? g.code + (g.toBuy || g.passed ? ' · <span style="color:var(--success-text,#1d7a45);font-weight:700">En para comprar</span>' : "") : "No está en el catálogo") + "</span></td>" +
        '<td class="num nowrap"><b>' + x.count + '</b><span class="t-detail">' + FB.qty(x.units, g.unit) + '</span></td><td style="max-width:190px">' + reasonPills(x.reasons, 1) + '</td><td class="num nowrap">' + (x.lastPrice ? FB.money(x.lastPrice) : "—") + "</td></tr>";
    }).join("");
    var total = list.reduce(function (a, x) { return a + x.count; }, 0);
    FB.$(".list-foot").innerHTML = "<span>" + list.length + " · " + total + " veces</span>" + '<button class="help-q" data-help="Productos o descripciones que se pidieron y no se llevaron, primero lo que más se pidió." data-help-title="La lista" aria-label="Qué es la lista">?</button>';
    FB.$$("tr[data-row]", tb).forEach(function (tr) { tr.addEventListener("click", function () { open(tr.dataset.g); }); });
    if (!S.open || !list.some(function (x) { return x.g.id === S.open; })) open(list[0].g.id);
    else open(S.open);
  }
  function open(id) {
    S.open = id; FB.$$("#ns-table tr[data-row]").forEach(function (tr) { tr.classList.toggle("is-open", tr.dataset.g === id); });
    detail(groups().filter(function (x) { return x.g.id === id; })[0]);
  }
  function detail(x) {
    var box = FB.$(".detail");
    if (!x) { box.innerHTML = '<div class="detail-empty"><div>' + FB.icon("clipboard-list", "icon-xl") + '<p class="t-body">Elegí un producto para ver cada vez que se pidió.</p></div></div>'; return; }
    var g = x.g, inList = g.toBuy || g.passed, canBuy = FB.can("orderPurchases");
    var foot;
    if (!g.inCat) foot = '<div class="notice">' + FB.icon("info", "icon") + '<span class="grow">No está en el catálogo: no se puede pasar a «para comprar» hasta que venga en una lista de un proveedor.</span></div>' +
      '<button class="btn sm" data-a="join">' + FB.icon("merge", "icon-s") + "Juntar con…</button>";
    else if (inList) foot = '<div class="notice success">' + FB.icon("check", "icon") + '<span class="grow"><b>En para comprar</b>' + (g.passed ? ", lo pasaste recién." : " desde el 01/12.") + " Se puede volver a pasar cuando entre en un pedido enviado al proveedor.</span>" + (g.passed ? '<button class="btn sm btn-plain" data-a="undo">Deshacer</button>' : "") + "</div>";
    else if (!canBuy) foot = '<div class="t-detail">Pasarlo a «para comprar» lo hace quien tiene «Encargar compras».</div>';
    else foot = '<button class="btn btn-primary sm" data-a="tobuy" data-key="C">' + FB.icon("shopping-bag", "icon-s") + "Pasar a para comprar</button>";
    box.innerHTML = '<div class="detail-head enter"><div class="top"><div class="grow"><h2 class="t-section" style="margin:0">' + FB.esc(g.name) + '</h2><div class="t-detail">' + (g.inCat ? g.code + " · hay " + FB.qty(g.stock, g.unit) + " en stock" : "Descripción libre: se agrupa sin distinguir acentos ni mayúsculas") + "</div></div></div>" +
      '<div class="stats compact" style="grid-template-columns:repeat(3,1fr)"><div class="stat"><div><div class="label">Veces</div><div class="value num">' + x.count + '</div></div></div><div class="stat"><div><div class="label">Unidades</div><div class="value num">' + x.units + '</div></div></div><div class="stat"><div><div class="label">Último precio</div><div class="value num" style="font-size:18px">' + (x.lastPrice ? FB.money(x.lastPrice) : "—") + "</div></div></div></div>" +
      '<div>' + reasonPills(x.reasons) + "</div>" +
      (g.joined && g.joined.length ? '<div class="notice info">' + FB.icon("merge", "icon") + '<span class="grow">Juntaste ' + g.joined.map(function (j) { return "«" + FB.esc(j.oldName || j.name) + "»"; }).join(" y ") + ": sus veces se suman acá.</span><button class=\"btn sm btn-plain\" data-a=\"split\">Separar</button></div>" : "") + "</div>" +
      '<div class="detail-body enter"><div class="sec-title">Cada vez</div><div class="table-wrap"><table class="table tight"><thead><tr><th>Cuándo</th><th>Atendía</th><th class="num">Cant.</th><th class="num">Precio</th><th>Motivo</th></tr></thead><tbody>' +
      x.times.map(function (t) { return '<tr><td class="nowrap">' + dayText(t[0]) + ' <span class="t-detail" style="display:inline">' + t[1] + "</span></td><td class=\"nowrap\">" + t[2].split(" ")[0] + '</td><td class="num">' + t[3] + '</td><td class="num nowrap">' + (t[4] ? FB.money(t[4]) : '<span style="color:var(--text-3)">Sin precio</span>') + '</td><td>' + REASONS[t[5]] + "</td></tr>"; }).join("") +
      "</tbody></table></div></div>" + '<div class="detail-foot">' + foot + "</div>";
    FB.decorate(box);
    var b = FB.$('[data-a="tobuy"]', box);
    if (b) b.addEventListener("click", function () { toBuy(g, b); });
    var jn = FB.$('[data-a="join"]', box); if (jn) jn.addEventListener("click", function () { join(g); });
    var sp = FB.$('[data-a="split"]', box); if (sp) sp.addEventListener("click", function () { split(g); });
    var u = FB.$('[data-a="undo"]', box);
    if (u) u.addEventListener("click", function () { g.passed = false; render(); });
  }
  /* 10 · R19.4: dos descripciones que son lo mismo se juntan a mano; queda el nombre que se elige y se suman sus veces */
  function join(g) {
    var others = GROUPS.filter(function (o) { return o !== g && !o.inCat && !o.into; });
    if (!others.length) { FB.toast("No hay otra descripción libre para juntar", { icon: "info" }); return; }
    var body = '<div style="display:grid;gap:14px"><div class="field"><div class="label">Con cuál</div><div class="role-opts" style="display:grid;gap:6px">' + others.map(function (o, i) {
      return '<label class="check"><input type="radio" name="jn-with" value="' + o.id + '"' + (i ? "" : " checked") + '>«' + FB.esc(o.name) + '» <span class="t-detail" style="display:inline">· ' + o.times.length + (o.times.length === 1 ? " vez" : " veces") + "</span></label>"; }).join("") + "</div></div>" +
      '<div class="field"><div class="label">Qué nombre queda</div><div class="jn-names" style="display:grid;gap:6px"></div></div></div>';
    var d = FB.dialog({ size: "sm", icon: "merge", title: "Juntar «" + g.name + "»", subtitle: "Son lo mismo escrito distinto: se suman sus veces. Se puede separar después.", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok">Juntar <span class="hint">Enter</span></button>' });
    function names() {
      var w = GROUPS.filter(function (o) { return o.id === FB.$('input[name="jn-with"]:checked', d.el).value; })[0];
      FB.$(".jn-names", d.el).innerHTML = [g, w].map(function (o, i) { return '<label class="check"><input type="radio" name="jn-name" value="' + o.id + '"' + (i ? "" : " checked") + ">«" + FB.esc(o.name) + "»</label>"; }).join("");
    }
    names();
    FB.$$('input[name="jn-with"]', d.el).forEach(function (r) { r.addEventListener("change", names); });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () {
      var w = GROUPS.filter(function (o) { return o.id === FB.$('input[name="jn-with"]:checked', d.el).value; })[0];
      var keep = FB.$('input[name="jn-name"]:checked', d.el).value === g.id ? g : w, gone = keep === g ? w : g;
      keep.joined = (keep.joined || []).concat([gone]); gone.into = keep.id;
      d.close(); S.open = keep.id; render();
      FB.toast("Juntaste «" + gone.name + "» con «" + keep.name + "»", { ok: true, undo: function () { split(keep); } });
    });
  }
  function split(g) {
    (g.joined || []).forEach(function (j) { j.into = null; }); var n = (g.joined || []).length; g.joined = [];
    render(); FB.toast(n === 1 ? "Se separaron: vuelven a ser dos" : "Se separaron", { ok: true });
  }
  function toBuy(g, b) {
    if (FB.offline()) { FB.toast("Pasar a «para comprar» necesita conexión", { icon: "wifi-off" }); return; }
    FB.busy(b, 500, null, function () {
      g.passed = true; render();
      FB.toast("«" + g.name + "» pasó a Para comprar", { ok: true, undo: function () { g.passed = false; render(); } });
    });
  }
  function pickRange(anchor) {
    var p = FB.popover(anchor, '<div style="display:grid;gap:10px;padding:12px;width:280px"><div class="t-label">Del</div><input class="input" id="rg-from" value="10/11"><div class="t-label">Al</div><input class="input" id="rg-to" value="08/12"><div class="error-text" hidden style="color:var(--error-text);font-weight:650;font-size:14px"></div><button class="btn btn-primary" data-ok>Ver ese rango</button></div>', {});
    setTimeout(function () { var f = document.getElementById("rg-from"); if (f) f.focus(); }, 30);
    var ok = document.querySelector("[data-ok]");
    if (ok) ok.addEventListener("click", function () {
      var a = document.getElementById("rg-from").value.trim(), z = document.getElementById("rg-to").value.trim(), e = ok.previousElementSibling;
      var re = /^\d{1,2}\/\d{1,2}$/;
      if (!re.test(a) || !re.test(z)) { e.hidden = false; e.textContent = "Escribí las dos fechas como día/mes."; return; }
      S.range = a + " al " + z; S.period = "range"; S.open = null; if (p && p.close) p.close(); else document.body.click(); render();
    });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB;
    if (!FB.$("#ns-table")) { var rb = FB.$("[data-a=\"refresh\"]"); if (rb) rb.remove(); return; } // sin permiso: el marco muestra «Sin permiso» en lugar de la pantalla
    FB.$$("[data-p]").forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.p === "range") { pickRange(b); return; } S.period = b.dataset.p; S.open = null; render(); }); });
    document.addEventListener("click", function (e) {
      var r = e.target.closest && e.target.closest('[data-a="refresh"]');
      if (r) FB.busy(r, 600, "Calculando", function () { S.updated = "12:50"; FB.$("[data-upd]").textContent = "Al 12:50"; render(); FB.toast("Actualizado a las 12:50", { ok: true, ms: 1500 }); });
    });
    FB.list(FB.$("#ns-table"), { rows: "tr[data-row]", onEnter: function (tr) { open(tr.dataset.g); } });
    FB.addState({ id: "notsold", label: "Lo que no se vendió", value: MODE, options: [["list", "Con lo anotado"], ["empty", "No se anotó nada"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("notsold", v); location.href = u.toString(); } });
    render();
  });
})();
