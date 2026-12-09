/* Negocio → Gastos en el celular (14 · pantalla 11).
   - Arriba, con «Cargar gastos»: «Para confirmar este mes», los de «todos los meses» que faltan (R14.6).
   - Con «Ver la ganancia»: el total del período con sus comparaciones, el resultado, los retiros del
     dueño aparte y el total por categoría (R12.3, R12.4).
   - La lista: los cargados acá y los de la caja (R14.4). Quien tiene solo «Cargar gastos» ve los
     cargados acá y el total de lo suyo en el mes, sin los demás totales (R14.7).
   - «Nuevo gasto», abajo a mano; cambiar y anular, en el «…» de cada gasto, con «Deshacer» (R14.3, R14.5). */
(function () {
  "use strict";
  var B = window.BIZ;
  var catFilter = "", shown = 15, freshId = null;
  var MEDIA = ["Transferencia", "Débito", "Crédito", "Cheque", "Otro"];
  var PROPOSED = [
    { id: "p1", cat: "Alquiler", note: "Local", last: 180000, medium: "Transferencia" },
    { id: "p2", cat: "Servicios", note: "Luz", last: 46800, medium: "Débito" },
    { id: "p3", cat: "Servicios", note: "Internet y teléfono", last: 32000, medium: "Débito" },
    { id: "p4", cat: "Impuestos", note: "Tasa municipal", last: 21000, medium: "Transferencia" }
  ];
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<button class="btn lg btn-primary block" data-act="new-expense"><i class="icon" data-icon="plus"></i>Nuevo gasto</button>';
  document.body.insertBefore(bar, document.body.firstChild);

  B.explainer("exp-total", function (D) {
    var caja = B.expensesIn(D.P.from, D.P.to).filter(function (e) { return e.cash && !e.voided; }).reduce(function (a, e) { return a + e.amount; }, 0);
    return { title: "Gastos del período", lines: [["Cargados en Gastos", FB.money(D.expenses - caja)], ["De la caja", FB.money(caja)], ["Anulados", "no cuentan"]], total: ["Gastos", FB.money(D.expenses)] };
  });
  B.explainer("result", function (D) { return { title: "Resultado", lines: [["Ganancia bruta", B.cents(D.profit.gross)], ["Gastos", "− " + B.cents(D.expenses)]], total: ["Resultado", B.cents(D.result)], note: "Los retiros del dueño no restan." }; });
  B.explainer("owner", function (D) { return { title: "Retiros del dueño", lines: [["Retiros de la caja con ese motivo", FB.money(D.ownerWithdrawals)]], total: ["Retiros del dueño", FB.money(D.ownerWithdrawals)], note: "No restan del resultado. Lo que se saca al cerrar no es un retiro." }; });

  function visibleList(D) {
    var onlyHere = !B.can("profit");
    return B.expensesIn(D.P.from, D.P.to).filter(function (e) { return (!onlyHere || !e.cash) && (!catFilter || e.cat === catFilter); })
      .sort(function (a, b) { return b.date < a.date ? -1 : b.date > a.date ? 1 : b.id - a.id; });
  }
  // 14 · R14.6, en el celular: no van arriba de todo; una franja dice cuántos hay y al tocarla se abren
  var propOpen = false;
  function proposedHtml() {
    var open = PROPOSED.filter(function (p) { return !p.done; });
    if (!open.length && !PROPOSED.some(function (p) { return p.done; })) return "";
    var strip = '<button class="card bz-propstrip' + (propOpen ? " is-open" : "") + '" data-act="prop-toggle" aria-expanded="' + propOpen + '"><span class="tile">' + FB.icon("calendar", "icon-s") + '</span><span class="grow"><b>' +
      (open.length ? open.length + (open.length === 1 ? " gasto para confirmar" : " gastos para confirmar") : "Lo de todos los meses, listo") + "</b><small>" + (open.length ? "De todos los meses · nada se carga solo" : "Ya está todo lo de diciembre") + "</small></span>" + FB.icon("chevron-down", "icon-s chev") + "</button>";
    if (!propOpen) return strip;
    return strip + B.tcard({ id: "proposed", noDownload: true, title: "Para confirmar este mes", sub: open.length ? open.length + " de todos los meses · nada se carga solo" : "Ya está todo lo de diciembre", body:
      PROPOSED.map(function (p) {
        if (p.done) return '<div class="bz-prop is-done fade-in"><div class="r1"><span class="tile" style="background:var(--success-soft);color:var(--success-text)">' + FB.icon(p.done === "skip" ? "ban" : "circle-check", "icon-s") + '</span><div class="grow"><b>' + p.cat + " · " + p.note + '</b><div class="t-detail">' + (p.done === "skip" ? "Este mes no." : "Cargado por " + FB.money(p.amount) + ".") + "</div></div></div></div>";
        return '<div class="bz-prop" data-prop="' + p.id + '"><div class="r1"><span class="tile">' + FB.icon("calendar", "icon-s") + '</span><div class="grow"><b>' + p.cat + " · " + p.note + '</b><div class="t-detail">Mes pasado: ' + FB.money(p.last) + " · " + p.medium.toLowerCase() + '</div></div><button class="btn btn-plain sm" data-skip>Este mes no</button></div>' +
          '<div class="r2"><div class="input-group"><span class="affix">$</span><input class="input num" inputmode="numeric" value="' + FB.thousands(p.last) + '" aria-label="Importe de ' + p.note + '"></div><button class="btn btn-dark" data-confirm>' + FB.icon("check", "icon-s") + "Confirmar</button></div></div>";
      }).join("") });
  }
  function listHtml(D) {
    var profit = B.can("profit"), all = visibleList(D), rows = all.slice(0, shown);
    var cats = B.CATEGORIES.filter(function (c) { return B.expensesIn(D.P.from, D.P.to).some(function (e) { return e.cat === c && (profit || !e.cash); }); });
    var chips = '<div class="bz-chiprow"><button class="chip' + (catFilter ? "" : " is-selected") + '" data-cat="">Todas</button>' + cats.map(function (c) { return '<button class="chip' + (catFilter === c ? " is-selected" : "") + '" data-cat="' + c + '">' + c + "</button>"; }).join("") + "</div>";
    var body = rows.length ? B.rows(rows.map(function (e) {
      var marks = (e.rec ? '<span class="pill pine sm">' + FB.icon("refresh-cw", "icon-s") + "Todos los meses</span>" : "") + (e.voided ? '<span class="pill error sm">' + FB.icon("ban", "icon-s") + "Anulado</span>" : "");
      return { cls: "bz-exp" + (e.voided ? " is-voided" : "") + (freshId === e.id ? " is-new" : ""), attr: ' data-exp="' + e.id + '"', go: null,
        lead: '<span class="tile ' + (e.cash ? "" : "muted") + '">' + FB.icon(e.cash ? "banknote" : "wallet", "icon-s") + "</span>",
        label: e.cat, sub: FB.esc(e.note || "Sin nota") + "<br>" + B.fmtDate(e.date) + " · " + (e.cash ? "Efectivo de la caja" : e.medium) + " · " + e.who.split(" ")[0] + (marks ? '<div class="pills">' + marks + "</div>" : ""),
        value: FB.money(e.amount) };
    })) : '<div class="empty" style="padding:24px 16px"><div class="badge">' + FB.icon("wallet", "icon-xl") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">No hay gastos' + (catFilter ? " de «" + catFilter + "»" : "") + ' en el período <button class="help-q" data-help="Acá van los gastos que no salen de la caja: el alquiler, los sueldos, los servicios. Los de la caja aparecen solos." aria-label="Por qué está vacía">?</button></span></div>' +
      (B.can("expenses") ? '<button class="btn" data-act="new-expense-empty">' + FB.icon("plus", "icon-s") + "Cargar un gasto</button>" : "") + "</div>";
    return B.tcard({ id: "list", title: profit ? "Los gastos" : "Los cargados acá", sub: profit ? "Los de acá y los de la caja, del más nuevo al más viejo" : "Los de la caja se corrigen en la caja", tools: chips, body: body,
      more: all.length > shown ? '<button class="btn btn-plain sm" data-more>' + FB.icon("chevron-down", "icon-s") + "Ver más · hay " + all.length + "</button>" : "" });
  }
  function byCategoryHtml(D) {
    var list = B.expensesIn(D.P.from, D.P.to).filter(function (e) { return !e.voided; }), tot = {};
    list.forEach(function (e) { tot[e.cat] = (tot[e.cat] || 0) + e.amount; });
    var rows = Object.keys(tot).map(function (k) { return { name: k, v: tot[k] }; }).sort(function (a, b) { return b.v - a.v; });
    return B.tcard({ id: "by-category", title: "Por categoría", sub: "Tocá una para filtrar la lista", body: B.rows(rows.map(function (r) { return { label: r.name, value: FB.money(r.v), value2: B.pct(r.v / D.expenses), attr: ' data-cat-row="' + r.name + '"', cls: "tap" }; }), { total: ["Total", FB.money(D.expenses), "100 %"] }) });
  }

  B.mount(function (body, D) {
    var profit = B.can("profit"), canLoad = B.can("expenses"), html = "";
    if (B.data === "empty") { emptyMode(); D = B.compute.last = B.compute(); }
    var prop = canLoad && PROPOSED.length ? proposedHtml() : "";
    if (profit) {
      html += '<div class="kpis">' +
        B.kpi({ wide: true, label: "Gastos del período", icon: "wallet", value: FB.money(D.expenses), explain: "exp-total", cmp: B.cmp(D.expenses, D.expensesPrev, D.expensesYear, { goodUp: false }) }) +
        B.kpi({ label: "Resultado", icon: "scale", value: B.money2(D.result), explain: "result", tone: D.result >= 0 ? "success" : "error", sub: "Ganancia bruta menos gastos" }) +
        B.kpi({ label: "Retiros del dueño", icon: "hand-coins", value: FB.money(D.ownerWithdrawals), explain: "owner", apart: true, sub: "Aparte: no restan" }) + "</div>";
      html += prop + listHtml(D) + byCategoryHtml(D);
    } else {
      var me = FB.person().name, mine = B.expensesIn("2026-12-01", "2026-12-08").filter(function (e) { return !e.voided && !e.cash && e.who === me; });
      html += '<div class="kpis">' + B.kpi({ wide: true, label: "Lo que cargaste en diciembre", icon: "wallet", value: FB.money(mine.reduce(function (a, e) { return a + e.amount; }, 0)), sub: mine.length + (mine.length === 1 ? " gasto" : " gastos") + ", sin los anulados" }) + "</div>" +
        '<div class="notice info">' + FB.icon("info", "icon") + '<div class="grow">Ves los gastos cargados acá. Los totales y los de la caja, con «Ver la ganancia».</div></div>' + prop + listHtml(D);
    }
    body.innerHTML = html;
    wire(body);
    freshId = null;
  }, { what: "los gastos", after: function () {
    var nb = FB.$('[data-act="new-expense"]');
    if (!B.can("expenses")) { var ab = FB.$(".ph-actionbar"); if (ab) ab.innerHTML = ""; return; }
    if (nb) nb.addEventListener("click", function () { openExpense(); });
  } });

  var emptied = false;
  function emptyMode() { if (emptied) return; emptied = true; for (var i = B.EXP.length - 1; i >= 0; i--) if (B.EXP[i].date >= "2026-12-01") B.EXP.splice(i, 1); PROPOSED.length = 0; }

  function wire(body) {
    var pt = FB.$('[data-act="prop-toggle"]', body); if (pt) pt.addEventListener("click", function () { propOpen = !propOpen; B.repaint(); });
    FB.$$("[data-cat]", body).forEach(function (c) { c.addEventListener("click", function () { catFilter = c.dataset.cat; shown = 15; B.repaint(); }); });
    FB.$$("[data-cat-row]", body).forEach(function (r) { r.addEventListener("click", function () { catFilter = r.dataset.catRow; shown = 15; B.repaint(); var l = FB.$('[data-table="list"]'); if (l) l.scrollIntoView({ behavior: "smooth", block: "start" }); }); });
    var m = FB.$("[data-more]", body); if (m) m.addEventListener("click", function () { shown += 15; B.repaint(); });
    var ne = FB.$('[data-act="new-expense-empty"]', body); if (ne) ne.addEventListener("click", function () { openExpense(); });
    FB.$$("[data-exp]", body).forEach(function (r) { r.setAttribute("role", "button"); r.setAttribute("tabindex", "0"); r.addEventListener("click", function () { rowMenu(r.dataset.exp); }); });
    FB.$$("[data-prop]", body).forEach(function (row) {
      var p = PROPOSED.filter(function (x) { return x.id === row.dataset.prop; })[0], inp = FB.$("input", row);
      inp.addEventListener("input", function () { var v = inp.value.replace(/\D/g, ""); inp.value = v ? FB.thousands(+v) : ""; inp.parentNode.classList.remove("is-invalid"); });
      FB.$("[data-confirm]", row).addEventListener("click", function () {
        var v = parseInt(inp.value.replace(/\D/g, ""), 10);
        if (!v) { inp.parentNode.classList.add("is-invalid"); FB.toast("Falta el importe", { tone: "error", icon: "circle-alert" }); return; }
        p.done = "ok"; p.amount = v;
        var e = { id: B.nextExpenseId() + Math.random(), date: "2026-12-08", cat: p.cat, amount: v, medium: p.medium, note: p.note, who: FB.person().name, rec: true };
        B.EXP.push(e); freshId = e.id; B.repaint();
        FB.toast("Cargaste " + p.note.toLowerCase() + " por " + FB.money(v), { ok: true, undo: function () { B.EXP.splice(B.EXP.indexOf(e), 1); delete p.done; B.repaint(); } });
      });
      FB.$("[data-skip]", row).addEventListener("click", function () {
        p.done = "skip"; B.repaint();
        FB.toast("Este mes no: «" + p.note + "»", { undo: function () { delete p.done; B.repaint(); } });
      });
    });
  }

  function rowMenu(id) {
    var e = B.EXP.filter(function (x) { return String(x.id) === String(id); })[0], can = B.can("expenses"), items = [];
    if (e.voided) items.push({ icon: "ban", label: "Anulado por " + e.voided.who.split(" ")[0], sub: e.voided.why ? "«" + e.voided.why + "». Ya no cuenta." : "Ya no cuenta.", disabled: true });
    else if (e.cash) items.push({ icon: "wallet", label: "Ir a la caja", sub: "Los gastos de la caja se corrigen ahí", onClick: function () { FB.go("cash-register", "push"); } });
    else if (can) { items.push({ icon: "pencil", label: "Cambiar", onClick: function () { openExpense(e); } }); items.push({ icon: "ban", label: "Anular", danger: true, sub: "Deja de contar; queda a la vista", onClick: function () { voidExpense(e); } }); }
    else items.push({ icon: "lock", label: "No lo podés cambiar", sub: "Pide «Cargar gastos».", disabled: true });
    FB.menu({ title: e.cat + " · " + FB.money(e.amount), subtitle: B.fmtDateLong(e.date) + " · " + (e.cash ? "Efectivo de la caja" : e.medium), items: items });
  }
  function voidExpense(e) {
    var s = FB.sheet({ icon: "ban", tone: "danger", title: "Anular el gasto", subtitle: e.cat + " · " + FB.money(e.amount) + " · " + B.fmtDate(e.date),
      body: '<p class="t-body" style="margin:0">Deja de contar en los gastos y en el resultado, y queda a la vista como anulado.</p>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-a="ok">' + FB.icon("ban", "icon-s") + "Anular el gasto</button>" });
    FB.$('[data-a="ok"]', s.el).addEventListener("click", function () {
      s.close("ok"); e.voided = { who: FB.person().name }; freshId = e.id; B.repaint();
      FB.toast("Anulaste el gasto de " + FB.money(e.amount), { undo: function () { delete e.voided; B.repaint(); } });
    });
  }

  /* Nuevo gasto y Cambiar (R14.3, R14.5) */
  function openExpense(e) {
    var editing = !!e;
    e = e || { date: "2026-12-08", cat: "", amount: "", medium: "Transferencia", note: "", rec: false };
    var cat = e.cat, medium = e.medium;
    var body = FB.h('<div class="stack-lg">' +
      '<div class="field"><label for="ex-amount">Importe</label><div class="input-group lg"><span class="affix">$</span><input id="ex-amount" class="input num" inputmode="numeric" placeholder="0" autocomplete="off" value="' + (e.amount ? FB.thousands(e.amount) : "") + '"></div><div class="error-text" hidden></div></div>' +
      '<div class="field"><div class="label">Categoría</div>' + (B.CATEGORIES.length > 8 ? FB.chooseButton({ label: cat || '<span class="t-muted">Elegila</span>', attrs: " data-cats data-catpick" }) :
        '<div class="chips" data-cats>' + B.CATEGORIES.map(function (c) { return '<button type="button" class="chip' + (c === cat ? " is-selected" : "") + '" data-c="' + c + '">' + c + "</button>"; }).join("") + "</div>") + '<div class="error-text" hidden></div></div>' +
      '<div class="field"><div class="label">Con qué se pagó</div><div class="chips" data-media>' + MEDIA.map(function (m) { return '<button type="button" class="chip' + (m === medium ? " is-selected" : "") + '" data-m="' + m + '">' + m + "</button>"; }).join("") + '</div><div class="help">No mueve la caja. Si salió del cajón, va como gasto en la caja.</div></div>' +
      '<div class="field"><label for="ex-date">Fecha</label><input id="ex-date" class="input" inputmode="numeric" placeholder="dd/mm/aaaa" value="' + B.toDMY(e.date) + '"><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="ex-note">Nota <span class="optional">opcional</span></label><input id="ex-note" class="input" placeholder="Ej.: alquiler del local" value="' + FB.esc(e.note || "") + '"></div>' +
      '<label class="ex-rec"><span class="grow"><b>Todos los meses</b><small>Cada mes se propone arriba para confirmar. Nada se carga solo.</small></span><input type="checkbox" id="ex-rec" class="sr-only"' + (e.rec ? " checked" : "") + '><span class="switch' + (e.rec ? " is-on" : "") + '" aria-hidden="true"></span></label></div>');
    var s = FB.sheet({ title: editing ? "Cambiar el gasto" : "Nuevo gasto", subtitle: editing ? "Queda el antes y el después" : "Uno que no sale de la caja", icon: "wallet", body: body, size: "full",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="save">' + FB.icon("check", "icon-s") + (editing ? "Guardar el cambio" : "Guardar el gasto") + "</button>" });
    var amount = FB.$("#ex-amount", s.el), date = FB.$("#ex-date", s.el), rec = FB.$("#ex-rec", s.el);
    amount.addEventListener("input", function () { var v = amount.value.replace(/\D/g, ""); amount.value = v ? FB.thousands(+v) : ""; clear(); });
    date.addEventListener("input", clear);
    var cp = FB.$("[data-catpick]", s.el);
    if (cp) cp.addEventListener("click", function () {
      FB.pickFrom({ title: "Categoría", icon: "tags", search: "Buscá la categoría", current: cat, currentLabel: "La elegida", items: B.CATEGORIES.map(function (c) { return { value: c, label: c, icon: "tag" }; }),
        onPick: function (it) { cat = it.value; FB.$(".grow", cp).textContent = cat; clear(); } });
    });
    FB.$$("[data-c]", s.el).forEach(function (b) { b.addEventListener("click", function () { cat = b.dataset.c; FB.$$("[data-c]", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); clear(); }); });
    FB.$$("[data-m]", s.el).forEach(function (b) { b.addEventListener("click", function () { medium = b.dataset.m; FB.$$("[data-m]", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); }); });
    rec.addEventListener("change", function () { FB.$(".ex-rec .switch", s.el).classList.toggle("is-on", rec.checked); });
    function err(el, text) { var f = el.closest(".field"), t = FB.$(".error-text", f); (el.closest(".input-group") || el).classList.add("is-invalid"); t.innerHTML = FB.icon("circle-alert", "icon-s") + text; t.hidden = false; }
    function clear() { FB.$$(".is-invalid", s.el).forEach(function (x) { x.classList.remove("is-invalid"); }); FB.$$(".error-text", s.el).forEach(function (x) { x.hidden = true; }); }
    FB.$('[data-a="save"]', s.el).addEventListener("click", function () {
      clear();
      var v = parseInt(amount.value.replace(/\D/g, ""), 10), bad = false, dv = B.fromDMY(date.value);
      if (!v) { err(amount, "Falta el importe, mayor que cero."); bad = true; }
      if (!cat) { err(FB.$("[data-cats]", s.el), "Elegí la categoría."); bad = true; }
      if (!dv) { err(date, "Va día, mes y año: 08/12/2026."); bad = true; }
      else if (dv > "2026-12-08") { err(date, "No puede ser después de hoy."); bad = true; }
      if (bad) { FB.vibrate([20, 40, 20]); return; }
      var data = { date: dv, cat: cat, amount: v, medium: medium, note: FB.$("#ex-note", s.el).value.trim(), rec: rec.checked };
      FB.busy(this, 450, null, function () {
        s.close("ok");
        if (editing) {
          var before = Object.assign({}, e); Object.assign(e, data); freshId = e.id; B.repaint();
          FB.toast("Cambiaste el gasto: " + FB.money(before.amount) + " → " + FB.money(e.amount), { ok: true, undo: function () { Object.assign(e, before); B.repaint(); } });
        } else {
          var ne = Object.assign({ id: B.nextExpenseId() + Math.random(), who: FB.person().name }, data);
          B.EXP.push(ne); freshId = ne.id; catFilter = ""; B.repaint();
          FB.toast("Cargaste " + data.cat.toLowerCase() + " por " + FB.money(v), { ok: true, undo: function () { B.EXP.splice(B.EXP.indexOf(ne), 1); B.repaint(); } });
        }
      });
    });
  }
})();
