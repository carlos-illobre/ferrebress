/* Vender → Cierres en el celular (14 · pantalla 4), con «Ver los cierres de caja» (R8.2). Tocar un
   cierre abre su página (pantalla 5, register-closing): se manda por WhatsApp, se tipea la comparación
   con el posnet si no se hizo y, con «Ajustar la caja», el «Ajuste de caja» (pantalla 6). Nada del
   cierre se cambia (R7.1).
   Estados: ?closings=full|empty · ?open=c1 (abre un cierre) */
(function () {
  "use strict";
  var C = window.CASH, FB, $, $$;
  var q = new URLSearchParams(location.search);
  var F = { who: "", from: "", to: "", diff: false };
  var shown = 8, fresh = null;
  var LIST = q.get("closings") === "empty" ? [] : C.CLOSINGS;

  var main = document.createElement("main"); main.id = "screen";
  document.body.insertBefore(main, document.body.firstChild);

  function fromDMY(s) { var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec((s || "").trim()); if (!m) return null; var d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getMonth() === +m[2] - 1 ? m[3] + "-" + String(m[2]).padStart(2, "0") + "-" + String(m[1]).padStart(2, "0") : null; }
  function filtered() {
    var f = fromDMY(F.from), t = fromDMY(F.to);
    return LIST.filter(function (c) { return (!F.who || c.who === F.who) && (!F.diff || c.diff !== 0) && (!f || c.date >= f) && (!t || c.date <= t); });
  }
  function itemHtml(c) {
    var marks = (c.late ? '<span class="pill urgent sm">' + FB.icon("clock", "icon-s") + "Llegaron después</span>" : "") + (c.adjusted ? '<span class="pill pine sm">' + FB.icon("scale", "icon-s") + "Con ajuste</span>" : "");
    return '<button class="item cl-item' + (fresh === c.id ? " is-new" : "") + '" data-closing="' + c.id + '"><div class="main">' +
      '<div class="cl-top"><span class="t-row">' + C.cap(C.dayLabel(c.date)) + " · " + FB.time(c.time) + "</span>" + C.diffPill(c.diff) + "</div>" +
      '<div class="t-detail">' + C.first(c.who) + " · contado " + FB.money(c.counted) + " · esperado " + FB.money(c.expected) + "</div>" +
      (marks || Math.abs(c.diff) > C.TOPE ? '<div class="pills" style="margin-top:3px">' + (Math.abs(c.diff) > C.TOPE ? '<span class="pill outline sm">Para revisar</span>' : "") + marks + "</div>" : "") + "</div>" +
      FB.icon("chevron-right", "icon-s chev") + "</button>";
  }
  function render() {
    var section = $(".screen");
    if (!LIST.length) {
      section.innerHTML = '<div class="card"><div class="empty"><div class="badge">' + FB.icon("history", "icon-xl") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">Todavía no se cerró ninguna caja <button class="help-q" data-help="Cada cierre aparece acá con lo contado, lo esperado y la diferencia." aria-label="Por qué está vacía">?</button></span></div><button class="btn" data-go="cash-register">Ir a la caja</button></div></div>';
      FB.decorate(section); return;
    }
    var list = filtered();
    var dates = F.from || F.to ? (F.from || "…") + " a " + (F.to || "hoy") : "Fechas";
    var chips = '<div class="cr-filters"><button class="chip' + (F.diff ? " is-selected" : "") + '" data-f="diff">' + FB.icon("triangle-alert", "icon-s") + "Con diferencia</button>" +
      '<button class="chip' + (F.who ? " is-selected" : "") + '" data-f="who">' + FB.icon("user", "icon-s") + (F.who ? C.first(F.who) : "Persona") + FB.icon("chevron-down", "icon-s") + "</button>" +
      '<button class="chip' + (F.from || F.to ? " is-selected" : "") + '" data-f="dates">' + FB.icon("calendar", "icon-s") + dates + FB.icon("chevron-down", "icon-s") + "</button>" +
      (F.who || F.diff || F.from || F.to ? '<button class="chip" data-clear>' + FB.icon("x", "icon-s") + "Sacar</button>" : "") + "</div>";
    var body = list.length ? '<div class="list">' + list.slice(0, shown).map(itemHtml).join("") + "</div>" +
      (list.length > shown ? '<button class="btn btn-plain block" data-more style="margin-top:8px">' + FB.icon("chevron-down", "icon-s") + "Ver más · quedan " + (list.length - shown) + "</button>" : "")
      : '<div class="card"><div class="empty"><p>No hay cierres con esos filtros.</p><button class="btn sm" data-clear>Sacar los filtros</button></div></div>';
    section.innerHTML = chips + '<div class="sc-count" style="margin:8px 4px 6px;font-size:12px;color:var(--text-3);font-weight:600"><span>' + list.length + " cierres</span></div>" + body;
    FB.decorate(section);
    $$("[data-closing]", section).forEach(function (b) { b.addEventListener("click", function () { open(C.closing(b.dataset.closing)); }); });
    $$("[data-clear]", section).forEach(function (b) { b.addEventListener("click", function () { F = { who: "", from: "", to: "", diff: false }; shown = 8; render(); }); });
    var m = $("[data-more]", section); if (m) m.addEventListener("click", function () { shown += 8; render(); });
    $$("[data-f]", section).forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.f === "diff") { F.diff = !F.diff; shown = 8; render(); }
        else if (b.dataset.f === "who") pickWho(); else pickDates();
      });
    });
    fresh = null;
  }
  function pickWho() {
    var people = LIST.map(function (c) { return c.who; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    FB.menu({ title: "Quién cerró", items: [{ icon: "users", label: "Todas las personas", onClick: function () { F.who = ""; render(); } }, "sep"].concat(people.map(function (p) {
      return { icon: "user", label: p, end: F.who === p ? FB.icon("check", "icon-s") : "", onClick: function () { F.who = p; shown = 8; render(); } };
    })) });
  }
  function pickDates() {
    var s = FB.sheet({ icon: "calendar", title: "Fechas", subtitle: "Día, mes y año",
      body: '<div class="stack-lg"><div class="field"><label for="f-from">Desde</label><input id="f-from" class="input" inputmode="numeric" placeholder="dd/mm/aaaa" value="' + F.from + '"><div class="error-text" hidden></div></div>' +
        '<div class="field"><label for="f-to">Hasta</label><input id="f-to" class="input" inputmode="numeric" placeholder="dd/mm/aaaa" value="' + F.to + '"><div class="error-text" hidden></div></div></div>',
      foot: '<button class="btn btn-plain" data-a="none">Sin fechas</button><button class="btn btn-dark" data-a="ok">Ver</button>' });
    var fr = $("#f-from", s.el), to = $("#f-to", s.el);
    [fr, to].forEach(function (i) { i.addEventListener("input", function () { C.clearErrs(s.el); }); });
    $('[data-a="none"]', s.el).addEventListener("click", function () { F.from = F.to = ""; s.close("ok"); render(); });
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var a = fr.value.trim(), b = to.value.trim(), bad = false;
      if (a && !fromDMY(a)) { C.fieldErr(fr, "«" + FB.esc(a) + "» no es una fecha: 01/12/2026."); bad = true; }
      if (b && !fromDMY(b)) { C.fieldErr(to, "«" + FB.esc(b) + "» no es una fecha: 08/12/2026."); bad = true; }
      if (!bad && a && b && fromDMY(a) > fromDMY(b)) { C.fieldErr(fr, "«Desde» es después de «Hasta»."); bad = true; }
      if (bad) return;
      F.from = a; F.to = b; shown = 8; s.close("ok"); render();
    });
  }

  /* ---------- El cierre (pantalla 5): una página ---------- */
  function open(c) {
    var canAdjust = C.can("adjust"), off = FB.offline();
    var p = FB.page({ title: C.cap(C.dayLabel(c.date).replace(/^(hoy|ayer), /, "")) + " · " + FB.time(c.time), back: "Cierres",
      right: '<button class="btn btn-icon sm btn-soft" data-a="more" aria-label="Más acciones del cierre">' + FB.icon("ellipsis", "icon") + "</button>",
      body: '<div class="cl-sub">' + FB.icon("user", "icon-s") + "Cerró " + c.who + " · cubre desde el " + c.from + "</div>" + C.closingHtml(c, { canTick: true }),
      foot: '<div class="cr-page-foot">' + (canAdjust ? '<button class="btn lg btn-soft" data-a="adjust"' + (off ? " disabled" : "") + ">" + FB.icon("scale", "icon") + "Ajuste</button>" : "") +
        '<button class="btn lg btn-dark grow" data-a="send">' + FB.icon("message-circle", "icon") + "Enviar por WhatsApp</button></div>" });
    $('[data-a="send"]', p.el).addEventListener("click", function () { C.sendSummary(c); });
    var ex = $('[data-act="explain-closing"]', p.el); if (ex) ex.addEventListener("click", function () { C.explainClosing(c); });
    C.wireCompare(p.el, c); C.wireTicks(p.el);
    $('[data-a="more"]', p.el).addEventListener("click", function () {
      FB.menu({ title: "Cierre " + C.ofDay(c.date), items: [
        { icon: "message-circle", label: "Enviar por WhatsApp", onClick: function () { C.sendSummary(c); } },
        !c.compared && C.can("view") ? { icon: "credit-card", label: "Comparar con el posnet", disabled: off, why: off ? "Necesita conexión" : "", onClick: function () { var b = $('[data-act="compare"]', p.el); if (b) b.click(); } } : null,
        canAdjust ? { icon: "scale", label: "Ajuste de caja", disabled: off, why: off ? "Necesita conexión" : "Corrige este cierre", onClick: adjust } : null
      ] });
    });
    function adjust() {
      C.openAdjust({ closingId: c.id, onSaved: function (o) {
        c.adjusted = (c.adjusted || []).concat([{ when: "hoy " + C.NOW, who: FB.person().name, amount: o.amount, why: o.reason }]);
        p.close("ok"); fresh = c.id; render();
        FB.toast("Ajuste de " + FB.money(Math.abs(o.amount)) + " en la caja abierta", { ok: true, undo: function () { c.adjusted.pop(); if (!c.adjusted.length) c.adjusted = null; render(); } });
      } });
    }
    var aj = $('[data-a="adjust"]', p.el); if (aj) aj.addEventListener("click", adjust);
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    C.addPermState();
    FB.addState({ id: "closings-data", label: "Los cierres", value: LIST.length ? "full" : "empty", options: [["full", "Con cierres"], ["empty", "Vacía: nunca se cerró"]], onChange: function (v) { FB.reloadWith("closings", v); } });
    if (!C.can("view")) { FB.noPermission($(".screen"), { screen: "ver los cierres", permission: "Ver los cierres de caja" }); return; }
    render();
    if (q.get("open")) { var c = C.closing(q.get("open")); if (c) setTimeout(function () { open(c); }, 120); }
  });
})();
