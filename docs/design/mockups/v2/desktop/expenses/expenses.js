/* Versión 2 · Negocio → Gastos en la computadora (14 · pantalla 11). Con «Ver la ganancia» o «Cargar gastos».
   Arriba, «Para confirmar este mes» (R14.6); con «Ver la ganancia», los totales, el resultado y los retiros del
   dueño aparte (R12.3, R12.4); la lista con sus marcas (R14.4) y, al lado, el total por categoría. Quien solo
   carga gastos ve los cargados acá y su total del mes (R14.7).
   Teclado: N «Nuevo gasto»; Enter guarda y Esc cierra; ↑ ↓ recorren; Alt + . abre el «…» del gasto (cambiar,
   anular; confirmar o «Este mes no» en un propuesto); el filtro por categoría, en el «…» de la pantalla. */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, bz = FB2.bz, E = FB2.exp, S = FB2.S;
  var cat = "", F2, added = false;
  var CAT_ICON = { Sueldos: "people", Alquiler: "building-retail", Servicios: "lightbulb", Impuestos: "receipt", Flete: "vehicle-truck", Mantenimiento: "wrench", Otros: "tag" };

  function pOk() { return bz.can("Ver la ganancia"); }
  function loadOk() { return bz.can("Cargar gastos"); }
  var T = FB2.bizTab({
    id: "expenses", title: "Gastos", period: function () { return FB2.bz.can("Ver la ganancia") ? "period" : "this-month"; }, icon: "wallet",
    sub: "Lo que se gastó en el negocio y cuánto queda después de los gastos.",
    allowed: function () { return pOk() || loadOk(); }, needs: "Ver la ganancia", permWhat: "ver o cargar los gastos",
    cases: [["loader", "Solo «Cargar gastos»"], ["noprofit", "Sin «Ver la ganancia» ni «Cargar gastos»"], ["manycat", "Más de 8 categorías"], ["empty", "Sin gastos"]],
    dots: function () { return [{ sep: true }, { label: "Filtrar por categoría…", icon: "filter", key: "F", act: catMenu }]; },
    render: render, after: after
  });
  function catMenu() {
    var cats = [""].concat(FB2.cash.CATS);
    FB2.menu(F2.actions.querySelector("[data-dots=page]"), cats.map(function (c) { return { label: c || "Todas las categorías", icon: c === cat ? "checkmark" : "circle", act: function () { cat = c; T.redraw(); } }; }));
  }
  function nuevo() { E.newExpense({ onSave: T.redraw }); }

  function render(F, X, p) {
    F2 = F;
    var R = X.R, h = "", loader = !pOk();
    var prop = loadOk() ? E.proposed() : [];
    if (prop.length) h += propCard(prop);
    if (loader) {
      var mine = E.live(E.list()).filter(function (e) { return !e.cash && e.by === FB2.cash.me; });
      h += '<div class="ex-loader"><div class="card bz-k"><span class="bz-kt">Lo que cargaste en diciembre</span><b class="num">' + money(E.sum(mine)) + '</b><span class="bz-kf">' + mine.length + (mine.length === 1 ? " gasto tuyo" : " gastos tuyos") + ", sin los anulados</span></div>" +
        '<div class="coach">' + icon("lock-closed") + "<b>Qué ves acá</b><p>Los gastos cargados en esta pantalla, para cargarlos y corregirlos. Los totales, los gastos de la caja y el resultado se ven con «Ver la ganancia».</p></div></div>";
    } else {
      var tot = E.total(p), prev = Math.round(tot * 0.94), yr = Math.round(tot * 0.87);
      h += '<div class="bz-row4">' +
        bz.kpi({ title: "Gastos", value: money(tot), dPrev: bz.pct(tot, prev), vs: R.vs, dYear: bz.pct(tot, yr), pv: "antes " + money(prev) + " · año pasado " + money(yr), info: "Los de la caja más los cargados acá, sin los anulados." }) +
        bz.kpi({ title: "Ganancia bruta", value: money(R.gross), foot: "Lo vendido sin IVA menos su costo.", go: "business-sales" }) +
        '<div class="card bz-k ex-res' + (R.gross - tot < 0 ? " neg" : "") + '"><span class="bz-kt">Resultado</span><b class="num">' + money(R.gross - tot) + '</b><span class="bz-kf">Ganancia bruta menos gastos. Las compras y los pagos a proveedores no restan: ya pesan en el costo de lo vendido.</span></div>' +
        bz.kpi({ title: "Retiros del dueño", value: money(X.owner), foot: "Aparte: no restan del resultado.", go: "cash-register", info: "Lo que se llevó el dueño de la caja en el período." }) + "</div>";
    }
    var all = loader ? E.list().filter(function (e) { return !e.cash; }) : E.inPeriod(p);
    var rows = all.filter(function (e) { return !cat || e.cat === cat; });
    var tools = '<label class="bz-sel" title="Categoría">' + icon("filter", "ic-16") + '<select data-f="cat"><option value="">Todas las categorías</option>' + FB2.cash.CATS.map(function (c) { return "<option" + (c === cat ? " selected" : "") + ">" + esc(c) + "</option>"; }).join("") + "</select></label>";
    var body = !all.length ? '<div class="empty" style="padding:32px 24px"><div class="art">' + icon("wallet") + "</div><h3>Todavía no hay gastos " + (p === "today" ? "hoy" : "en este período") + "</h3><p>Acá van los gastos que no salen de la caja: alquiler, sueldos, servicios, impuestos. Los que se pagan con la plata del cajón se anotan en la caja y aparecen acá solos.</p>" + (loadOk() ? '<button class="btn primary" data-a="new">' + icon("add") + "Nuevo gasto</button>" : "") + "</div>"
      : '<div class="bz-t"><div class="bz-tr h ex-r"><span>Fecha</span><span>Gasto</span><span>Medio</span><span>Cargó</span><span class="r">Importe</span><span></span></div>' +
        (rows.length ? rows.map(row).join("") : '<div class="empty" style="padding:24px"><p>Ningún gasto de «' + esc(cat) + '» en el período.</p><button class="btn" data-a="clear">Ver todas las categorías</button></div>') + "</div>" +
        '<div class="bz-foot">' + icon("info", "ic-16") + (loader ? "Solo los cargados acá. Un error se deshace al momento; después, se cambia o se anula desde su «…»." : "Del más nuevo al más viejo. Los de la caja se corrigen en la caja.") + "</div>";
    var listCard = bz.card({ title: loader ? "Gastos cargados acá" : "Los gastos", id: "list", sub: rows.length + (rows.length === 1 ? " gasto" : " gastos"), tools: all.length ? tools : "", body: body, csv: "Gastos" });
    if (loader || !all.length) return h + listCard;
    var cats = E.byCat(p), ct = cats.reduce(function (a, c) { return a + c.amt; }, 0);
    var catBody = '<div class="bz-t">' + cats.map(function (c) { return '<div class="bz-tr ex-c" data-row data-cat="' + esc(c.name) + '"><span class="nm">' + icon(CAT_ICON[c.name] || "tag", "ic-16") + esc(c.name) + '</span><span class="r num">' + money(c.amt) + '</span><span class="r">' + bz.share(c.amt / ct) + "</span></div>"; }).join("") +
      '<div class="bz-tr tot ex-c"><span>Total</span><span class="r num">' + money(ct) + "</span><span></span></div></div>" + '<div class="bz-foot">' + icon("info", "ic-16") + "Tocá una categoría para ver solo sus gastos.</div>";
    return h + '<div class="ex-main">' + listCard + bz.card({ title: "Por categoría", id: "cats", body: catBody, csv: "Gastos por categoría" }) + "</div>";
  }
  function row(e) {
    var marks = (e.monthly ? '<span class="tag">' + icon("arrow-clockwise") + "Todos los meses</span>" : "") + (e.voided ? '<span class="tag bad">Anulado</span>' : "") + (e.fresh ? '<span class="tag ok">Recién</span>' : "");
    var act = e.voided ? "<span></span>" : '<button class="dots-btn" data-dots="row" aria-label="Más del gasto">' + icon("more-horizontal") + "</button>";
    return '<div class="bz-tr ex-r' + (e.voided ? " is-void" : "") + '" data-row data-id="' + e.id + '" tabindex="-1"><span class="num">' + e.date + '</span><span class="ex-d"><span class="ex-i">' + icon(CAT_ICON[e.cat] || "tag", "ic-16") + '</span><span class="ex-g"><span class="ex-n">' + esc(e.note || e.cat) + '</span><span class="ex-m"><span class="faint">' + esc(e.cat) + "</span>" + marks + "</span></span></span>" +
      '<span class="' + (e.cash ? "ex-cash" : "") + '">' + (e.cash ? icon("money", "ic-16") : "") + esc(e.how) + '</span><span class="faint">' + esc(e.by) + '</span><span class="r num ex-amt">' + money(e.amt) + "</span>" + act + "</div>";
  }
  function propCard(prop) {
    var body = '<div class="bz-t">' + prop.map(function (p) {
      return '<div class="bz-tr ex-p" data-row data-pid="' + p.id + '"><span class="nm">' + icon(CAT_ICON[p.cat] || "tag", "ic-16") + "<b>" + esc(p.note) + '</b><span class="faint">· ' + esc(p.cat) + " · " + esc(p.how) + '</span></span><span class="faint">En ' + p.last + " fue " + money(p.amt) + "</span>" +
        '<span class="input ex-pin"><span class="cx-cur">$</span><input inputmode="decimal" aria-label="Importe de este mes" value="' + FB2.cash.fmtInput(p.amt) + '"></span>' +
        '<button class="btn primary" data-a="ok">' + icon("checkmark") + 'Confirmar</button><button class="btn" data-a="skip">Este mes no</button><button class="dots-btn" data-dots="row" aria-label="Más del propuesto">' + icon("more-horizontal") + "</button></div>";
    }).join("") + "</div>";
    return '<section class="card bz-card ex-prop"><div class="card-h"><h2>' + icon("arrow-clockwise") + 'Para confirmar este mes</h2><span class="bz-sub">' + prop.length + " gastos de «todos los meses» que todavía no se cargaron. Nada se carga solo: confirmalos, con el importe de este mes, o tocá «Este mes no».</span></div>" + body + "</section>";
  }
  function after(F) {
    if (!added && loadOk()) {
      added = true;
      var b = FB2.h('<button class="btn primary" data-key="N" title="Nuevo gasto (N)">' + icon("add") + 'Nuevo gasto <span class="kbd on-brand">N</span></button>');
      b.onclick = nuevo; var dots = F.actions.querySelector("[data-dots=page]"); F.actions.insertBefore(b, dots);
    }
    FB2.$$("[data-a=new]", F.page).forEach(function (b) { b.onclick = nuevo; });
    var c = F.page.querySelector("[data-a=clear]"); if (c) c.onclick = function () { cat = ""; T.redraw(); };
    var s = F.page.querySelector("[data-f=cat]"); if (s) s.onchange = function () { cat = s.value; T.redraw(); };
    FB2.$$("[data-cat]", F.page).forEach(function (r) { r.onclick = function () { cat = cat === r.dataset.cat ? "" : r.dataset.cat; T.redraw(); }; });
    FB2.$$("[data-id]", F.page).forEach(function (r) {
      var e = E.list().filter(function (x) { return x.id === r.dataset.id; })[0], d = r.querySelector("[data-dots]");
      if (d) d.onclick = function (ev) { ev.stopPropagation(); rowMenu(d, e); };
      r.onclick = function (ev) { if (ev.target.closest("[data-dots]")) return; if (e.cash) FB2.go("cash-register"); else if (!e.voided && loadOk()) E.newExpense({ item: e, onSave: T.redraw }); };
    });
    FB2.$$("[data-pid]", F.page).forEach(function (r) {
      var p = E.proposed().filter(function (x) { return x.id === r.dataset.pid; })[0], inp = r.querySelector("input");
      function ok() { var v = FB2.cash.parse(inp.value); if (v == null || isNaN(v) || v <= 0) { inp.closest(".input").classList.add("invalid"); FB2.toast("Va un importe mayor que cero.", { kind: "warn" }); return; } E.confirm(p, v, T.redraw); }
      r.querySelector("[data-a=ok]").onclick = ok;
      inp.onkeydown = function (ev) { if (ev.key === "Enter") ok(); };
      r.querySelector("[data-a=skip]").onclick = function () { E.skip(p, T.redraw); };
      r.querySelector("[data-dots]").onclick = function (ev) { FB2.menu(ev.currentTarget, [{ label: "Confirmar con " + money(FB2.cash.parse(inp.value) || p.amt), icon: "checkmark", key: "C", act: ok }, { label: "Este mes no", icon: "dismiss", key: "N", act: function () { E.skip(p, T.redraw); } }]); };
    });
  }
  function rowMenu(btn, e) {
    if (e.cash) { FB2.menu(btn, [{ label: "Ver en la caja", icon: "money", key: "C", act: function () { FB2.go("cash-register"); } }, { label: "Cambiar o anular", icon: "edit", disabled: true, why: "Un gasto de la caja se corrige en la caja" }]); return; }
    if (!loadOk()) { FB2.menu(btn, [{ label: "Cambiar o anular", icon: "edit", disabled: true, why: "Hace falta «Cargar gastos»" }]); return; }
    FB2.menu(btn, [{ label: "Cambiar", icon: "edit", key: "C", act: function () { E.newExpense({ item: e, onSave: T.redraw }); } }, { label: "Anular", icon: "dismiss-circle", key: "A", danger: true, act: function () { E.voidIt(e, T.redraw); } }]);
  }
})();
