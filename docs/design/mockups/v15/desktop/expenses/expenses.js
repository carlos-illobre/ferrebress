/* Negocio → Gastos (14 · pantalla 11).
   - Arriba, con «Cargar gastos»: «Para confirmar este mes», los de «todos los meses» que faltan (R14.6).
   - Con «Ver la ganancia»: el total del período con sus comparaciones, por categoría, el resultado y
     los retiros del dueño aparte (R12.3, R12.4).
   - La lista: los cargados acá y los de la caja (R14.4). Quien tiene solo «Cargar gastos» ve los
     cargados acá, sin totales (R14.7). «Nuevo gasto», cambiar y anular, con «Deshacer» (R14.3, R14.5). */
(function () {
  "use strict";
  var B = window.BIZ;
  var catFilter = "", shown = 25;
  var MEDIA = ["Transferencia", "Débito", "Crédito", "Cheque", "Otro"];
  var PROPOSED = [
    { id: "p1", cat: "Alquiler", note: "Local", last: 180000, medium: "Transferencia" },
    { id: "p2", cat: "Servicios", note: "Luz", last: 46800, medium: "Débito" },
    { id: "p3", cat: "Servicios", note: "Internet y teléfono", last: 32000, medium: "Débito" },
    { id: "p4", cat: "Impuestos", note: "Tasa municipal", last: 21000, medium: "Transferencia" }
  ];
  var tpl = document.getElementById("header-actions");
  tpl.innerHTML += '<button class="btn btn-primary" data-act="new-expense" data-key="N"><i class="icon-s" data-icon="plus"></i>Nuevo gasto</button>';

  B.explainer("exp-total", function (D) {
    var list = B.expensesIn(D.P.from, D.P.to).filter(function (e) { return !e.voided; });
    var caja = list.filter(function (e) { return e.cash; }).reduce(function (a, e) { return a + e.amount; }, 0);
    return { title: "Gastos del período", lines: [["Cargados en Gastos", FB.money(D.expenses - caja)], ["De la caja", FB.money(caja)], ["Anulados", "no cuentan"]], total: ["Gastos", FB.money(D.expenses)] };
  });
  B.explainer("result", function (D) { return { title: "Resultado", lines: [["Ganancia bruta", B.cents(D.profit.gross)], ["Gastos del período", "− " + B.cents(D.expenses)]], total: ["Resultado", B.cents(D.result)], note: "Los retiros del dueño no restan: van aparte." }; });
  B.explainer("owner", function (D) { return { title: "Retiros del dueño", lines: [["Retiros de la caja con el motivo «Retiro del dueño»", FB.money(D.ownerWithdrawals)]], total: ["Retiros del dueño", FB.money(D.ownerWithdrawals)], note: "No restan del resultado. Lo que se saca al cerrar la caja no es un retiro." }; });

  function visibleList(D) {
    var onlyHere = !B.can("profit");
    return B.expensesIn(D.P.from, D.P.to).filter(function (e) { return (!onlyHere || !e.cash) && (!catFilter || e.cat === catFilter); })
      .sort(function (a, b) { return b.date < a.date ? -1 : b.date > a.date ? 1 : b.id - a.id; });
  }
  function proposedHtml() {
    var open = PROPOSED.filter(function (p) { return !p.done; });
    return B.tcard({ id: "proposed", noDownload: true, title: "Para confirmar este mes", sub: "Los de «todos los meses» que todavía no se cargaron en diciembre. Nada se carga solo.", body:
      '<div class="proposed">' + PROPOSED.map(function (p) {
        if (p.done) return '<div class="prop is-done fade-in"><span class="ico" style="background: var(--surface);color:var(--success-text)">' + FB.icon(p.done === "skip" ? "ban" : "circle-check", "icon-s") + '</span><div><b>' + p.cat + " · " + p.note + '</b><div class="t-detail">' + (p.done === "skip" ? "Este mes no: no se carga ni se vuelve a proponer en diciembre." : "Cargado hoy por " + FB.money(p.amount) + ".") + "</div></div><span></span><span></span></div>";
        return '<div class="prop" data-prop="' + p.id + '"><span class="ico">' + FB.icon("calendar", "icon-s") + '</span><div><b>' + p.cat + " · " + p.note + '</b><div class="t-detail">El mes pasado, ' + FB.money(p.last) + " por " + p.medium.toLowerCase() + '</div></div><div class="input-group"><span class="affix">$</span><input class="input num" inputmode="numeric" value="' + FB.thousands(p.last) + '" aria-label="Importe de ' + p.note + '"></div>' +
          '<div class="acts"><button class="btn sm" data-confirm>' + FB.icon("check", "icon-s") + 'Confirmar</button><button class="btn btn-plain sm" data-skip>Este mes no</button></div></div>';
      }).join("") + (open.length ? "" : '<div class="t-detail" style="padding:4px 2px">Ya está todo lo de diciembre.</div>') + "</div>" });
  }
  function listHtml(D) {
    var profit = B.can("profit"), all = visibleList(D), rows = all.slice(0, shown);
    var cats = B.CATEGORIES.filter(function (c) { return B.expensesIn(D.P.from, D.P.to).some(function (e) { return e.cat === c && (profit || !e.cash); }); });
    var chips = '<div class="rank-filters"><div class="chips">' + '<button class="chip' + (catFilter ? "" : " is-selected") + '" data-cat="">Todas</button>' +
      cats.map(function (c) { return '<button class="chip' + (catFilter === c ? " is-selected" : "") + '" data-cat="' + c + '">' + c + "</button>"; }).join("") + "</div></div>";
    var body = chips + (rows.length ? '<table class="table exp-table"><thead><tr><th style="width:110px">Fecha</th><th>Categoría y nota</th><th>Medio</th><th>Cargó</th><th class="r">Importe</th><th style="width:44px"></th></tr></thead><tbody>' +
      rows.map(function (e) {
        var marks = (e.rec ? '<span class="pill pine">' + FB.icon("refresh-cw", "icon-s") + "Todos los meses</span>" : "") + (e.voided ? '<span class="pill error">' + FB.icon("ban", "icon-s") + "Anulado</span>" : "") + (e.fresh ? '<span class="pill">' + FB.icon("cloud-upload", "icon-s") + "Recién cargado</span>" : "");
        return '<tr data-row data-exp="' + e.id + '" class="' + (e.voided ? "row-voided" : "") + (e.enter ? " enter-row" : "") + '"><td class="num">' + B.fmtDate(e.date) + '</td><td><b style="font-weight:700">' + e.cat + "</b>" + (marks ? ' <span class="exp-marks">' + marks + "</span>" : "") + '<span class="t-detail">' + FB.esc(e.note || "Sin nota") + (e.voided ? " · anuló " + e.voided.who + (e.voided.why ? ": «" + e.voided.why + "»" : "") : "") + "</span></td>" +
          "<td style=\"white-space:nowrap\">" + (e.cash ? B.mediumDot("cash") + "Efectivo de la caja" : e.medium) + '</td><td class="t-detail" style="display:table-cell;white-space:nowrap">' + e.who + '</td><td class="r"><span class="amount num" style="font-weight:800">' + FB.money(e.amount) + "</span></td>" +
          '<td><button class="btn btn-plain btn-icon sm" data-menu aria-label="Más acciones">' + FB.icon("ellipsis", "icon") + "</button></td></tr>";
      }).join("") + "</tbody></table>"
      : '<div class="empty" style="padding:32px 24px"><div class="badge">' + FB.icon("wallet", "icon-xl") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">No hay gastos ' + (catFilter ? "de «" + catFilter + "» " : "") + "en " + D.P.label + ' <button class="help-q" data-help="Acá van los gastos que no salen de la caja: el alquiler, los sueldos, los servicios. Los de la caja aparecen solos." aria-label="Por qué está vacía">?</button></span></div>' +
        (B.can("expenses") ? '<button class="btn" data-act="new-expense-empty">' + FB.icon("plus", "icon-s") + "Cargar un gasto</button>" : "") + "</div>");
    rows.forEach(function (e) { delete e.enter; });
    return B.tcard({ id: "list", title: profit ? "Los gastos" : "Los gastos cargados acá", sub: profit ? "Los cargados acá y los de la caja, del más nuevo al más viejo" : "Los de la caja los corrige quien mueve la caja", body: body,
      more: all.length > shown ? '<button class="btn btn-plain sm" data-more>' + FB.icon("chevron-down", "icon-s") + "Ver " + Math.min(25, all.length - shown) + " más · hay " + all.length + "</button>" : "" });
  }
  function byCategoryHtml(D) {
    var list = B.expensesIn(D.P.from, D.P.to).filter(function (e) { return !e.voided; }), tot = {};
    list.forEach(function (e) { tot[e.cat] = (tot[e.cat] || 0) + e.amount; });
    var rows = Object.keys(tot).map(function (k) { return { name: k, v: tot[k] }; }).sort(function (a, b) { return b.v - a.v; });
    return B.tcard({ id: "by-category", title: "Por categoría", sub: B.cap(D.P.label), body: '<table class="table"><thead><tr><th>Categoría</th><th class="r">Gastos</th><th class="r">Del total</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr data-row data-cat-row="' + r.name + '"><td>' + r.name + '</td><td class="r num">' + FB.money(r.v) + '</td><td class="r num muted">' + B.pct(r.v / D.expenses) + "</td></tr>"; }).join("") +
      '</tbody><tfoot><tr><td>Total</td><td class="r num">' + FB.money(D.expenses) + '</td><td class="r num">100 %</td></tr></tfoot></table>' });
  }

  B.mount(function (body, D) {
    var profit = B.can("profit"), canLoad = B.can("expenses"), html = "";
    if (B.data === "empty") { EMPTYMODE(); D = B.compute.last = B.compute(); }
    if (canLoad && PROPOSED.length) html += proposedHtml();
    if (profit) {
      html += '<div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
        B.kpi({ label: "Gastos del período", icon: "wallet", value: FB.money(D.expenses), explain: "exp-total", cmp: B.cmp(D.expenses, D.expensesPrev, D.expensesYear, { goodUp: false, fmt: FB.money }) }) +
        B.kpi({ label: "Resultado", icon: "scale", value: B.money2(D.result), explain: "result", tone: D.result >= 0 ? "success" : "error", sub: "Ganancia bruta " + B.money2(D.profit.gross) + " menos los gastos" }) +
        B.kpi({ label: "Retiros del dueño, aparte", icon: "hand-coins", value: FB.money(D.ownerWithdrawals), explain: "owner", apart: true, sub: "No restan del resultado" }) + "</div>";
      html += '<div class="grid-main exp-grid"><div class="col">' + listHtml(D) + '</div><div class="col">' + byCategoryHtml(D) + "</div></div>";
    } else {
      // 14 · R14.7: quien solo carga gastos ve el total de lo que cargó él en el mes, sin los demás totales
      var me = FB.person().name, mine = B.expensesIn("2026-12-01", "2026-12-08").filter(function (e) { return !e.voided && !e.cash && e.who === me; });
      html += '<div class="kpis" style="grid-template-columns:minmax(0,320px)">' + B.kpi({ label: "Lo que cargaste en diciembre", icon: "wallet", value: FB.money(mine.reduce(function (a, e) { return a + e.amount; }, 0)), sub: mine.length + (mine.length === 1 ? " gasto" : " gastos") + ", sin los anulados" }) + "</div>" +
        '<div class="notice info">' + FB.icon("info", "icon") + '<span class="grow">Ves los gastos que se cargan acá, para cargarlos y corregirlos, y el total de lo tuyo. Los demás totales, los gastos de la caja y el resultado los ve quien tiene «Ver la ganancia».</span></div>' + listHtml(D);
    }
    body.innerHTML = html;
    wire(body);
  }, { what: "los gastos", after: function () {
    var nb = FB.$('[data-act="new-expense"]');
    if (!B.can("expenses")) { if (nb) nb.remove(); return; }
    nb.addEventListener("click", function () { openExpense(); });
  } });

  var emptied = false;
  function EMPTYMODE() { if (emptied) return; emptied = true; for (var i = B.EXP.length - 1; i >= 0; i--) if (B.EXP[i].date >= "2026-12-01") B.EXP.splice(i, 1); PROPOSED.length = 0; }

  function wire(body) {
    FB.$$("[data-cat]", body).forEach(function (c) { c.addEventListener("click", function () { catFilter = c.dataset.cat; shown = 25; B.repaint(); }); });
    FB.$$("[data-cat-row]", body).forEach(function (r) { r.addEventListener("click", function () { catFilter = r.dataset.catRow; B.repaint(); }); });
    var m = FB.$("[data-more]", body); if (m) m.addEventListener("click", function () { shown += 25; B.repaint(); });
    var ne = FB.$('[data-act="new-expense-empty"]', body); if (ne) ne.addEventListener("click", function () { openExpense(); });
    FB.$$("[data-menu]", body).forEach(function (b) { b.addEventListener("click", function (ev) { ev.stopPropagation(); rowMenu(b); }); });
    FB.$$("tr[data-exp]", body).forEach(function (tr) { tr.addEventListener("click", function () { rowMenu(FB.$("[data-menu]", tr)); }); });
    FB.$$("[data-prop]", body).forEach(function (row) {
      var p = PROPOSED.filter(function (x) { return x.id === row.dataset.prop; })[0], inp = FB.$("input", row);
      FB.$("[data-confirm]", row).addEventListener("click", function () {
        var v = parseInt(inp.value.replace(/\D/g, ""), 10);
        if (!v) { inp.parentNode.classList.add("is-invalid"); inp.focus(); FB.toast("Va un importe mayor que cero, por ejemplo 180.000", { tone: "error" }); return; }
        p.done = "ok"; p.amount = v;
        var e = { id: B.nextExpenseId() + Math.random(), date: "2026-12-08", cat: p.cat, amount: v, medium: p.medium, note: p.note, who: FB.person().name, rec: true, enter: true };
        B.EXP.push(e); B.repaint();
        FB.toast("Cargaste " + p.cat.toLowerCase() + " · " + p.note.toLowerCase() + " por " + FB.money(v), { ok: true, undo: function () { B.EXP.splice(B.EXP.indexOf(e), 1); delete p.done; B.repaint(); } });
      });
      FB.$("[data-skip]", row).addEventListener("click", function () {
        p.done = "skip"; B.repaint();
        FB.toast("Este mes no se carga «" + p.note + "»", { undo: function () { delete p.done; B.repaint(); } });
      });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); FB.$("[data-confirm]", row).click(); } });
      inp.addEventListener("input", function () { inp.parentNode.classList.remove("is-invalid"); });
    });
  }

  function rowMenu(anchor) {
    var tr = anchor.closest("tr"), e = B.EXP.filter(function (x) { return String(x.id) === tr.dataset.exp; })[0];
    var can = B.can("expenses");
    var html = '<div class="menu-list" style="width:280px">';
    if (e.voided) html += '<div class="pad t-detail">Anulado por ' + e.voided.who + (e.voided.why ? ": «" + e.voided.why + "»" : "") + ". Ya no cuenta.</div>";
    else if (e.cash) html += '<button class="menu-item" data-a="cash" data-menu-key="C">' + FB.icon("wallet", "icon") + '<span class="grow">Ir a la caja<span class="t-detail" style="display:block">Los gastos de la caja se corrigen ahí</span></span></button>';
    else if (can) html += '<button class="menu-item" data-a="edit" data-menu-key="C">' + FB.icon("pencil", "icon") + '<span class="grow">Cambiar</span></button><button class="menu-item danger" data-a="void" data-menu-key="A">' + FB.icon("ban", "icon") + '<span class="grow">Anular</span></button>';
    else html += '<div class="pad t-detail">Cambiarlo o anularlo pide «Cargar gastos».</div>';
    html += "</div>";
    var p = FB.popover(anchor, html, { alignRight: true, menuKeys: true });
    var a = function (k, fn) { var b = FB.$('[data-a="' + k + '"]', p.el); if (b) b.addEventListener("click", function () { p.close(); fn(); }); };
    a("cash", function () { FB.go("cash-register"); });
    a("edit", function () { openExpense(e); });
    a("void", function () { voidExpense(e); });
  }

  function voidExpense(e) {
    var d = FB.dialog({ size: "sm", icon: "ban", tone: "error", title: "Anular el gasto", subtitle: e.cat + " · " + FB.money(e.amount) + " · " + B.fmtDateLong(e.date),
      body: '<p class="t-body" style="margin:0">Deja de contar en los gastos y en el resultado, y queda a la vista como anulado. Queda anotado en Quién hizo qué.</p>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-danger" data-a="ok" data-key="A">' + FB.icon("ban", "icon-s") + "Anular el gasto</button>" });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () {
      d.close(); e.voided = { who: FB.person().name }; B.repaint();
      FB.toast("Anulaste el gasto de " + FB.money(e.amount), { undo: function () { delete e.voided; B.repaint(); } });
    });
  }

  /* Nuevo gasto y Cambiar (R14.3, R14.5, E98) */
  function openExpense(e) {
    var editing = !!e;
    e = e || { date: "2026-12-08", cat: "", amount: "", medium: "Transferencia", note: "", rec: false };
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      '<div class="field"><label for="ex-amount">Importe</label><div class="input-group lg"><span class="affix">$</span><input id="ex-amount" class="input num" inputmode="numeric" placeholder="0" value="' + (e.amount ? FB.thousands(e.amount) : "") + '"></div><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="ex-date">Fecha</label><input id="ex-date" class="input" inputmode="numeric" placeholder="dd/mm/aaaa" value="' + B.toDMY(e.date) + '" style="height:52px"><div class="error-text" hidden></div></div></div>' +
      '<div class="field"><label for="ex-cat">Categoría</label><select id="ex-cat" class="select"><option value="">Elegí una</option>' + B.CATEGORIES.map(function (c) { return "<option" + (c === e.cat ? " selected" : "") + ">" + c + "</option>"; }).join("") + '</select><div class="error-text" hidden></div></div>' +
      '<div class="field"><div class="label">Con qué se pagó</div><div class="segmented block" id="ex-medium">' + MEDIA.map(function (m) { return '<button type="button" class="' + (m === e.medium ? "is-selected" : "") + '">' + m + "</button>"; }).join("") + "</div><div class=\"help\">No mueve la caja. Si salió del cajón, anotalo como gasto en la caja.</div></div>" +
      '<div class="field"><label for="ex-note">Nota <span class="optional">si querés</span></label><input id="ex-note" class="input" placeholder="Por ejemplo: alquiler del local" value="' + FB.esc(e.note || "") + '"></div>' +
      '<div><label class="check"><input type="checkbox" id="ex-rec"' + (e.rec ? " checked" : "") + '> Todos los meses</label><div class="help" style="margin:4px 0 0 30px;font-size:14px;color:var(--text-2)">Cada mes se propone arriba, con este importe, para confirmarlo. Nada se carga solo.</div></div></div>');
    var d = FB.dialog({ title: editing ? "Cambiar el gasto" : "Nuevo gasto", subtitle: editing ? "Queda el antes y el después en Quién hizo qué" : "Un gasto que no sale de la caja", icon: "wallet", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="save">' + FB.icon("check", "icon-s") + (editing ? "Guardar el cambio" : "Guardar el gasto") + ' <span class="hint">Enter</span></button>', focus: "#ex-amount" });
    FB.$$("#ex-medium button", d.el).forEach(function (b) { b.addEventListener("click", function () { FB.$$("#ex-medium button", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); }); });
    var amount = FB.$("#ex-amount", d.el), date = FB.$("#ex-date", d.el), cat = FB.$("#ex-cat", d.el);
    amount.addEventListener("input", function () { var v = amount.value.replace(/\D/g, ""); amount.value = v ? FB.thousands(+v) : amount.value.replace(/\d/g, ""); });
    function err(input, text) { var f = input.closest(".field"), t = FB.$(".error-text", f); (input.closest(".input-group") || input).classList.add("is-invalid"); t.innerHTML = FB.icon("circle-alert", "icon-s") + text; t.hidden = false; }
    function clear() { FB.$$(".is-invalid", d.el).forEach(function (x) { x.classList.remove("is-invalid"); }); FB.$$(".error-text", d.el).forEach(function (x) { x.hidden = true; }); }
    [amount, date, cat].forEach(function (i) { i.addEventListener("input", clear); i.addEventListener("change", clear); });
    function save() {
      clear();
      var v = parseInt(amount.value.replace(/\D/g, ""), 10), bad = false, first = null;
      if (!v || /[^\d.\s]/.test(amount.value)) { err(amount, "Va un importe mayor que cero, por ejemplo 180.000."); first = first || amount; bad = true; }
      var dv = B.fromDMY(date.value);
      if (!dv) { err(date, "Va día, mes y año: por ejemplo 08/12/2026."); first = first || date; bad = true; }
      else if (dv > "2026-12-08") { err(date, "No puede ser después de hoy: un gasto se carga cuando se pagó."); first = first || date; bad = true; }
      if (!cat.value) { err(cat, "Elegí la categoría."); first = first || cat; bad = true; }
      if (bad) { first.focus(); return; }
      var data = { date: dv, cat: cat.value, amount: v, medium: FB.$("#ex-medium .is-selected", d.el).textContent, note: FB.$("#ex-note", d.el).value.trim(), rec: FB.$("#ex-rec", d.el).checked };
      var btn = FB.$('[data-a="save"]', d.el);
      FB.busy(btn, 450, null, function () {
        d.close();
        if (editing) {
          var before = Object.assign({}, e); Object.assign(e, data); e.enter = true; B.repaint();
          FB.toast("Cambiaste el gasto: " + FB.money(before.amount) + " → " + FB.money(e.amount), { ok: true, undo: function () { Object.assign(e, before); B.repaint(); } });
        } else {
          var ne = Object.assign({ id: B.nextExpenseId() + Math.random(), who: FB.person().name, enter: true }, data);
          B.EXP.push(ne); B.repaint();
          FB.toast("Cargaste " + data.cat.toLowerCase() + " por " + FB.money(v) + ". La caja no cambia", { ok: true, undo: function () { B.EXP.splice(B.EXP.indexOf(ne), 1); B.repaint(); } });
        }
      });
    }
    FB.$('[data-a="save"]', d.el).addEventListener("click", save);
    d.el.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && ev.target.tagName !== "BUTTON") { ev.preventDefault(); save(); } });
  }
})();
