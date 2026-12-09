/* Versión 2 · Negocio → Gastos en el celular (14 · pantalla 11). Los propuestos no van arriba de todo: van en una
   franja, «3 gastos para confirmar», que se abre al tocarla (R14.6). Con «Ver la ganancia», los totales, el
   resultado y los retiros del dueño aparte; la lista con su filtro por categoría; «Nuevo gasto» abajo, con
   «Cargar gastos». La categoría, con más de 8, se elige de una lista con búsqueda (R14.8, caso «manycat»). */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, bz = FB2.bz, E = FB2.exp;
  var cat = "";
  function pOk() { return bz.can("Ver la ganancia"); }
  function loadOk() { return bz.can("Cargar gastos"); }

  var T = FB2.bizTab({
    id: "expenses", title: "Gastos", period: function () { return FB2.bz.can("Ver la ganancia") ? "period" : "this-month"; }, icon: "wallet", dock: true,
    allowed: function () { return pOk() || loadOk(); }, needs: "Ver la ganancia", permWhat: "ver o cargar los gastos",
    cases: [["loader", "Solo «Cargar gastos»"], ["noprofit", "Sin «Ver la ganancia» ni «Cargar gastos»"], ["manycat", "Más de 8 categorías"], ["empty", "Sin gastos"]],
    render: render, after: after
  });

  function render(F, X, p) {
    var R = X.R, h = "", loader = !pOk(), prop = loadOk() ? E.proposed() : [];
    if (prop.length) h += '<button class="bz-band" data-a="prop">' + icon("arrow-clockwise") + '<span class="grow"><b>' + prop.length + (prop.length === 1 ? " gasto" : " gastos") + " para confirmar</b></span>" + icon("chevron-right", "ic-16") + "</button>";
    if (loader) {
      var mine = E.live(E.list()).filter(function (e) { return !e.cash && e.by === FB2.cash.me; });
      h += '<div class="bz-ks"><div class="bz-k wide"><span class="bz-kt">Lo que cargaste en diciembre</span><b class="num">' + money(E.sum(mine)) + '</b><span class="bz-kf">Ves solo los gastos cargados acá</span></div></div>';
    } else {
      var tot = E.total(p), prev = Math.round(tot * 0.94), yr = Math.round(tot * 0.87), res = R.gross - tot;
      h += '<div class="bz-ks">' + bz.kpi({ wide: true, title: "Gastos", value: money(tot), dPrev: bz.pct(tot, prev), dYear: bz.pct(tot, yr), vsShort: "vs. " + R.prevName.toLowerCase().replace("noviembre", "1–8 nov.") }) +
        '<button class="bz-k" data-go="business-sales"><span class="bz-kt">Resultado</span><b class="num" style="color:var(--' + (res < 0 ? "bad" : "ok") + '-fg)">' + money(res) + '</b><span class="bz-kf">Ganancia menos gastos</span></button>' +
        '<button class="bz-k" data-go="cash-register"><span class="bz-kt">Retiros del dueño</span><b class="num">' + money(X.owner) + '</b><span class="bz-kf">Aparte, no restan</span></button></div>';
    }
    var all = loader ? E.list().filter(function (e) { return !e.cash; }) : E.inPeriod(p);
    if (!all.length) return h + '<div class="empty"><div class="art">' + icon("wallet") + "</div><h3>Sin gastos</h3><p>Acá van los que no salen de la caja. Los de la caja aparecen solos.</p></div>";
    var cats = loader ? FB2.cash.CATS.map(function (c) { return { name: c }; }) : E.byCat(p);
    h += '<div class="bz-chips hidden-scroll" role="radiogroup"><button role="radio" data-cat="" aria-checked="' + !cat + '">Todas</button>' + cats.map(function (c) { return '<button role="radio" data-cat="' + esc(c.name) + '" aria-checked="' + (c.name === cat) + '">' + esc(c.name) + (c.amt ? " · " + money(c.amt).replace("$ ", "$") : "") + "</button>"; }).join("") + "</div>";
    var rows = all.filter(function (e) { return !cat || e.cat === cat; });
    h += '<div class="bz-list">' + (rows.length ? rows.map(function (e) {
      return '<button class="bz-li ex-li' + (e.voided ? " is-void" : "") + '" data-id="' + e.id + '"><span class="grow"><span class="t1">' + esc(e.note || e.cat) + '</span><span class="t2">' + e.date + " · " + esc(e.cat) + " · " + (e.cash ? "Caja" : esc(e.how)) + (e.monthly ? " · " + icon("arrow-clockwise", "ic-16") : "") + '</span></span><span class="r"><b class="num">' + money(e.amt) + "</b>" + (e.voided ? '<span class="tag bad">Anulado</span>' : "<span>" + esc(e.by.split(" ")[0]) + "</span>") + "</span></button>";
    }).join("") : '<div class="bz-li"><span class="grow t2">Ninguno de «' + esc(cat) + '».</span></div>') + "</div>";
    return h;
  }
  function after(F) {
    if (F.dock) {
      F.dock.innerHTML = loadOk() ? '<button class="btn primary big" data-a="new" style="width:100%">' + icon("add") + "Nuevo gasto</button>" : "";
      F.dock.hidden = !loadOk(); FB2.iconize(F.dock);
      var n = F.dock.querySelector("[data-a=new]"); if (n) n.onclick = function () { E.newExpense({ onSave: T.redraw }); };
    }
    var b = F.page.querySelector("[data-a=prop]"); if (b) b.onclick = propSheet;
    FB2.$$("[data-cat]", F.page).forEach(function (x) { x.onclick = function () { cat = x.dataset.cat; T.redraw(); }; });
    FB2.$$("[data-id]", F.page).forEach(function (r) { r.onclick = function () { var e = E.list().filter(function (x) { return x.id === r.dataset.id; })[0]; rowMenu(r, e); }; });
  }
  function rowMenu(r, e) {
    if (e.voided) { FB2.toast("Está anulado: no cuenta en los gastos.", { kind: "info" }); return; }
    if (e.cash) { FB2.menu(r, [{ head: "Gasto de la caja" }, { label: "Ver en la caja", icon: "money", act: function () { FB2.go("cash-register"); } }]); return; }
    if (!loadOk()) return;
    FB2.menu(r, [{ head: e.note || e.cat }, { label: "Cambiar", icon: "edit", act: function () { E.newExpense({ item: e, onSave: T.redraw }); } }, { label: "Anular", icon: "dismiss-circle", danger: true, act: function () { E.voidIt(e, T.redraw); } }]);
  }
  function propSheet() {
    var sh = FB2.sheet({ title: "Para confirmar este mes", body: "" });
    function draw() {
      var P = E.proposed();
      if (!P.length) { sh.close(); T.redraw(); return; }
      sh.body.innerHTML = '<p class="t2" style="margin:0 0 10px">Nada se carga solo.</p><div class="bz-list ex-plist">' + P.map(function (p) {
        return '<div class="ex-pi" data-pid="' + p.id + '"><div class="ex-pt"><span class="grow"><span class="t1">' + esc(p.note) + '</span><span class="t2">' + esc(p.cat) + " · en " + p.last + " " + money(p.amt) + '</span></span></div><div class="ex-pb"><button class="btn" data-a="skip">Este mes no</button><button class="btn" data-a="amt">Otro importe</button><button class="btn primary" data-a="ok">' + icon("checkmark") + money(p.amt) + "</button></div></div>";
      }).join("") + "</div>";
      FB2.iconize(sh.body);
      FB2.$$("[data-pid]", sh.body).forEach(function (row) {
        var p = P.filter(function (x) { return x.id === row.dataset.pid; })[0], cb = function () { draw(); T.redraw(); };
        row.querySelector("[data-a=ok]").onclick = function () { E.confirm(p, p.amt, cb); };
        row.querySelector("[data-a=skip]").onclick = function () { E.skip(p, cb); };
        row.querySelector("[data-a=amt]").onclick = function () { E.amountSheet(p, cb); };
      });
    }
    sh.body = sh.body || sh.el.querySelector(".sheet-b");
    draw();
  }
})();
