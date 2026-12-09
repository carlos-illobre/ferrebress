/* Negocio → Lo que no se vendió en el celular (10 · pantalla 8, R19.4 y R19.5). Agrupado por producto o
   descripción, primero lo que más veces se pidió; al tocar uno, ocupa la pantalla con cada vez. Pasar a
   «para comprar» pide además «Encargar compras» y no va para lo que no está en el catálogo.
   Los mismos datos que desktop/not-sold. Estados: ?notsold=list|empty · ?open=g1|g3 */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("notsold") || "list";
  var FB, $, $$;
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
  var PERIODS = [["today", "Hoy"], ["week", "Semana"], ["month", "Mes"]];
  var S = { period: "month", reason: "all", updated: "12:45", range: "10/11 al 08/12", page: null, pageId: null };
  function daysOf(p) { return p === "today" ? 0 : p === "week" ? 1 : p === "month" ? 7 : 28; } // hoy es martes 08/12
  function dayText(d) { if (d === 0) return "Hoy"; if (d === 1) return "Ayer"; var dt = new Date(2026, 11, 8 - d); return ("0" + dt.getDate()).slice(-2) + "/" + ("0" + (dt.getMonth() + 1)).slice(-2); }

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-a="screen-menu" aria-label="Más acciones"><i class="icon" data-icon="ellipsis"></i></button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="segmented ns-periods" data-periods role="tablist" aria-label="Período">' + PERIODS.map(function (p) { return '<button data-p="' + p[0] + '">' + p[1] + "</button>"; }).join("") + '</div><div class="ns-now" data-now></div><div data-list></div>';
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
    return k.slice(0, max || 9).map(function (x) { return '<span class="pill ' + REASON_TONE[x] + '">' + REASONS[x] + (r[x] > 1 ? " · " + r[x] : "") + "</span>"; }).join("") + (max && k.length > max ? '<span class="t-detail">+' + (k.length - max) + "</span>" : "");
  }
  function render() {
    $$("[data-p]").forEach(function (b) { var on = b.dataset.p === S.period; b.classList.toggle("is-selected", on); b.setAttribute("aria-selected", on); });
    // Lo elegido en el «…» se dice arriba de la lista, con su × para sacarlo
    var now = [];
    if (S.period === "range") now.push('<span class="pill pine">' + FB.icon("calendar", "icon-s") + "Del " + S.range + '<button data-x="period" aria-label="Sacar el rango">' + FB.icon("x", "icon-s") + "</button></span>");
    if (S.reason !== "all") now.push('<span class="pill pine">' + FB.icon("list-filter", "icon-s") + REASONS[S.reason] + '<button data-x="reason" aria-label="Sacar el motivo">' + FB.icon("x", "icon-s") + "</button></span>");
    // 1.5: el filtro por motivo, a la vista (10 · pantalla 8, celular)
    if (S.reason === "all") now.push('<button class="chip" data-pick-reason>' + FB.icon("list-filter", "icon-s") + "Motivo " + FB.icon("chevron-down", "icon-s") + "</button>");
    now.push('<span class="t-detail">Al ' + S.updated + "</span>");
    $("[data-now]").innerHTML = now.join(""); FB.decorate($("[data-now]"));
    $$("[data-x]").forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.x === "period") S.period = "month"; else S.reason = "all"; render(); }); });
    var pr = $("[data-pick-reason]"); if (pr) pr.addEventListener("click", function () { FB.choose({ title: "Motivo", current: S.reason, options: [{ value: "all", label: "Todos los motivos" }].concat(Object.keys(REASONS).filter(function (k) { return k !== "none"; }).map(function (k) { return { value: k, label: REASONS[k] }; })), onPick: function (v) { S.reason = v; render(); } }); });
    var list = groups(), box = $("[data-list]");
    if (!list.length) {
      var other = S.reason !== "all" || S.period !== "month";
      box.innerHTML = '<div style="margin-top:12px">' + window.SC.empty("clipboard-list", "En este período no se anotó nada <button class=\"help-q\" data-help=\"Se anota en Vender, con «No llevó».\" aria-label=\"Cómo se anota\">?</button>", "", other ? '<button class="btn" data-clear>Ver este mes, con todos los motivos</button>' : "") + "</div>";
      FB.decorate(box);
      var c = $("[data-clear]", box); if (c) c.addEventListener("click", function () { S.reason = "all"; S.period = "month"; render(); });
      return;
    }
    var total = list.reduce(function (a, x) { return a + x.count; }, 0);
    box.innerHTML = '<div class="sc-count">' + list.length + " · " + total + ' veces</div><div class="list">' + list.map(function (x) {
      var g = x.g;
      return '<button class="item sc-row" data-g="' + g.id + '"><div class="main"><div class="t-row">' + FB.esc(g.name) + '</div><div class="t-detail">' + (g.inCat ? g.code + (x.lastPrice ? " · " + FB.money(x.lastPrice) : "") : "No está en el catálogo") + "</div>" +
        '<div class="pills">' + reasonPills(x.reasons, 1) + (g.inCat && (g.toBuy || g.passed) ? '<span class="pill success">' + FB.icon("check", "icon-s") + "En para comprar</span>" : "") + "</div></div>" +
        '<div class="end"><b class="num ns-times">' + x.count + '</b><span class="t-detail">' + (x.count === 1 ? "vez" : "veces") + " · " + FB.qty(x.units, g.unit) + "</span></div></button>";
    }).join("") + "</div>";
    FB.decorate(box);
    $$("[data-g]", box).forEach(function (b) { b.addEventListener("click", function () { open(b.dataset.g); }); });
    if (S.page) paint();
  }
  function find(id) { return groups().filter(function (x) { return x.g.id === id; })[0]; }

  /* ---------------- Un producto o una descripción, con cada vez ---------------- */
  function open(id) {
    S.pageId = id;
    S.page = window.SC.page({ title: "", back: "No se vendió", body: '<div class="sc-stack" data-d></div>', foot: "<div data-foot></div>",
      more: function () { var x = find(S.pageId); if (!x || x.g.inCat) return []; var it = [{ icon: "merge", label: "Juntar con…", sub: "Otra descripción que es lo mismo", onClick: function () { join(x.g); } }]; if (x.g.joined && x.g.joined.length) it.push({ icon: "split", label: "Separar", sub: "Vuelven a ser dos", onClick: function () { split(x.g); } }); return it; },
      moreTitle: "Descripción libre", onClose: function () { S.page = null; } });
    paint();
  }
  function paint() {
    var x = find(S.pageId), pg = S.page;
    if (!x) { pg.close(); return; }
    var g = x.g, inList = g.toBuy || g.passed, canBuy = FB.can("orderPurchases");
    $("[data-d]", pg.el).innerHTML = '<div class="dh"><div class="kicker">' + (g.inCat ? "Producto · " + g.code : "Descripción libre") + '</div><h2>' + FB.esc(g.name) + '</h2><div class="t-detail">' + (g.inCat ? "Hay " + FB.qty(g.stock, g.unit) + " en stock" : "Se agrupa sin distinguir acentos ni mayúsculas") + "</div></div>" +
      '<div class="sc-stats three" style="--n:3;margin:0"><div class="stat"><span class="label">Veces</span><span class="value num">' + x.count + '</span></div><div class="stat"><span class="label">Unidades</span><span class="value num">' + x.units + '</span></div><div class="stat"><span class="label">Último precio</span><span class="value num" style="font-size:17px">' + (x.lastPrice ? FB.money(x.lastPrice) : "—") + "</span></div></div>" +
      '<div class="pills">' + reasonPills(x.reasons) + "</div>" +
      (g.joined && g.joined.length ? '<div class="notice info">' + FB.icon("merge", "icon") + '<span class="grow">Juntaste ' + g.joined.map(function (j) { return "«" + FB.esc(j.name) + "»"; }).join(" y ") + ': sus veces se suman acá.</span><button class="btn sm btn-plain" data-a="split">Separar</button></div>' : "") +
      '<div class="card sc-box"><div class="sec">Cada vez<span class="spacer"></span><span class="t-detail">' + x.count + '</span></div><div class="ns-times-list">' + x.times.map(function (t) {
        return '<div class="ns-time"><div class="grow"><b>' + dayText(t[0]) + " " + t[1] + '</b><span class="t-detail">' + t[2].split(" ")[0] + " · " + REASONS[t[5]] + '</span></div><div class="end"><b class="num">' + FB.qty(t[3], g.unit) + '</b><span class="t-detail">' + (t[4] ? FB.money(t[4]) : "Sin precio") + "</span></div></div>";
      }).join("") + "</div></div>";
    var foot;
    if (!g.inCat) foot = '<div class="notice inline">' + FB.icon("info", "icon") + '<span class="grow">No está en el catálogo: no se puede pasar a «para comprar» hasta que venga en una lista de un proveedor.</span></div><div class="pf" style="margin-top:8px"><button class="btn" data-a="join">' + FB.icon("merge", "icon-s") + "Juntar con…</button></div>";
    else if (inList) foot = '<div class="notice success inline">' + FB.icon("check", "icon") + '<span class="grow"><b>En para comprar</b>' + (g.passed ? ", lo pasaste recién." : " desde el 01/12.") + " Se puede volver a pasar cuando entre en un pedido enviado.</span>" + (g.passed ? '<button class="btn sm btn-plain" data-a="undo">Deshacer</button>' : "") + "</div>";
    else if (!canBuy) foot = '<div class="foot-why">Pasarlo a «para comprar» lo hace quien tiene «Encargar compras».</div>';
    else foot = '<div class="pf"><button class="btn btn-primary lg" data-a="tobuy">' + FB.icon("shopping-bag", "icon-s") + "Pasar a para comprar</button></div>";
    $("[data-foot]", pg.el).innerHTML = foot;
    FB.decorate(pg.el);
    var b = $('[data-a="tobuy"]', pg.el); if (b) b.addEventListener("click", function () { toBuy(g, b); });
    var jn = $('[data-a="join"]', pg.el); if (jn) jn.addEventListener("click", function () { join(g); });
    var sp = $('[data-a="split"]', pg.el); if (sp) sp.addEventListener("click", function () { split(g); });
    var u = $('[data-a="undo"]', pg.el); if (u) u.addEventListener("click", function () { g.passed = false; render(); });
  }
  /* 10 · R19.4: dos descripciones que son lo mismo se juntan a mano; queda el nombre que se elige y se suman sus veces */
  function join(g) {
    var others = GROUPS.filter(function (o) { return o !== g && !o.inCat && !o.into; });
    if (!others.length) { FB.toast("No hay otra descripción libre para juntar", { icon: "info" }); return; }
    var body = '<div class="sc-stack"><div class="sec">Con cuál</div><div class="sc-stack" data-with style="gap:8px">' + others.map(function (o, i) {
      return '<label class="choice' + (i ? "" : " is-on") + '"><input type="radio" name="jn-with" value="' + o.id + '"' + (i ? "" : " checked") + '><span class="grow"><b>«' + FB.esc(o.name) + '»</b><span class="t-detail" style="display:block">' + o.times.length + (o.times.length === 1 ? " vez" : " veces") + "</span></span></label>"; }).join("") + "</div>" +
      '<div class="sec">Qué nombre queda</div><div class="sc-stack jn-names" style="gap:8px"></div></div>';
    var d = FB.sheet({ icon: "merge", title: "Juntar «" + g.name + "»", subtitle: "Son lo mismo escrito distinto: se suman sus veces. Se puede separar después.", body: body, footClass: "stack-foot",
      foot: '<button class="btn btn-primary lg" data-a="ok">Juntar</button><button class="btn btn-plain" data-close>Cancelar</button>' });
    function sel(name) { $$('input[name="' + name + '"]', d.el).forEach(function (r) { r.closest(".choice").classList.toggle("is-on", r.checked); }); }
    function names() {
      var w = GROUPS.filter(function (o) { return o.id === $('input[name="jn-with"]:checked', d.el).value; })[0];
      $(".jn-names", d.el).innerHTML = [g, w].map(function (o, i) { return '<label class="choice' + (i ? "" : " is-on") + '"><input type="radio" name="jn-name" value="' + o.id + '"' + (i ? "" : " checked") + '><span class="grow">«' + FB.esc(o.name) + "»</span></label>"; }).join("");
      $$('input[name="jn-name"]', d.el).forEach(function (r) { r.addEventListener("change", function () { sel("jn-name"); }); });
    }
    names();
    $$('input[name="jn-with"]', d.el).forEach(function (r) { r.addEventListener("change", function () { sel("jn-with"); names(); }); });
    $('[data-a="ok"]', d.el).addEventListener("click", function () {
      var w = GROUPS.filter(function (o) { return o.id === $('input[name="jn-with"]:checked', d.el).value; })[0];
      var keep = $('input[name="jn-name"]:checked', d.el).value === g.id ? g : w, gone = keep === g ? w : g;
      keep.joined = (keep.joined || []).concat([gone]); gone.into = keep.id;
      d.close("ok"); S.pageId = keep.id; render();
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
  function pickRange() {
    var d = FB.sheet({ icon: "calendar", title: "Un rango", subtitle: "Lo que se anotó entre dos días", body: '<div class="sc-stack"><div class="row-flex" style="gap:10px"><div class="field" style="flex:1"><label for="rg-from">Del</label><input class="input num" id="rg-from" value="10/11" inputmode="numeric"></div><div class="field" style="flex:1"><label for="rg-to">Al</label><input class="input num" id="rg-to" value="08/12" inputmode="numeric"></div></div><div class="error-text" hidden></div></div>', footClass: "stack-foot",
      foot: '<button class="btn btn-primary lg" data-ok>Ver ese rango</button><button class="btn btn-plain" data-close>Cancelar</button>' });
    $("[data-ok]", d.el).addEventListener("click", function () {
      var a = $("#rg-from", d.el).value.trim(), z = $("#rg-to", d.el).value.trim(), e = $(".error-text", d.el), re = /^\d{1,2}\/\d{1,2}$/;
      if (!re.test(a) || !re.test(z)) { e.hidden = false; e.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí las dos fechas como día/mes."; FB.decorate(e); return; }
      S.range = a + " al " + z; S.period = "range"; d.close("ok"); render();
    });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $$("[data-p]").forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.p === "range") { pickRange(); return; } S.period = b.dataset.p; render(); }); });
    $('[data-a="screen-menu"]').addEventListener("click", function () {
      FB.menu({ title: "Lo que no se vendió", items: [
        { icon: "calendar", label: "Rango de fechas", sub: S.period === "range" ? "Del " + S.range : "Del día al día", onClick: pickRange },
        { icon: "list-filter", label: "Motivo", sub: S.reason === "all" ? "Todos" : REASONS[S.reason], onClick: function () {
          FB.choose({ title: "Motivo", current: S.reason, options: [{ value: "all", label: "Todos los motivos" }].concat(Object.keys(REASONS).filter(function (k) { return k !== "none"; }).map(function (k) { return { value: k, label: REASONS[k] }; })).concat([{ value: "none", label: "Sin motivo" }]),
            onPick: function (v) { S.reason = v; render(); } });
        } },
        { icon: "refresh-cw", label: "Actualizar", sub: "Los números son de las " + S.updated, onClick: function () { FB.toast("Calculando…", { icon: "refresh-cw", ms: 700 }); setTimeout(function () { S.updated = "12:50"; render(); FB.toast("Actualizado a las 12:50", { ok: true, ms: 1500 }); }, 700); } }
      ] });
    });
    FB.addState({ id: "notsold", label: "Lo que no se vendió", value: MODE, options: [["list", "Con lo anotado"], ["empty", "No se anotó nada"]], onChange: function (v) { FB.reloadWith("notsold", v); } });
    FB.addState({ id: "open", label: "Abrir", value: Q.get("open") || "", options: [["", "La lista"], ["g1", "Disco de corte · del catálogo"], ["g3", "tarugo nylon · descripción libre"], ["g4", "Cinta métrica · en para comprar"]], onChange: function (v) { FB.reloadWith("open", v); } });
    render();
    var o = Q.get("open"); if (o && find(o)) setTimeout(function () { open(o); }, 300);
  });
})();
