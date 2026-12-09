/* Negocio → Caja → Cierres (14 · pantalla 4), con «Ver los cierres de caja» (R8.2). Enter abre el
   cierre en una hoja (pantalla 5, register-closing); desde ahí, con «Ajustar la caja», el «Ajuste de
   caja» (pantalla 6, register-adjustment). Nada del cierre se cambia (R7.1). */
(function () {
  "use strict";
  var C = window.CASH;
  var q = new URLSearchParams(location.search);
  var F = { who: "", from: "", to: "", diff: false };
  var shown = 10;
  var LIST = q.get("closings") === "empty" ? [] : C.CLOSINGS;

  function fromDMY(s) { var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec((s || "").trim()); if (!m) return null; var d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getMonth() === +m[2] - 1 ? m[3] + "-" + String(m[2]).padStart(2, "0") + "-" + String(m[1]).padStart(2, "0") : null; }
  function filtered() {
    var f = fromDMY(F.from), t = fromDMY(F.to);
    return LIST.filter(function (c) {
      return (!F.who || c.who === F.who) && (!F.diff || c.diff !== 0) && (!f || c.date >= f) && (!t || c.date <= t);
    });
  }
  function marks(c) {
    return (c.late ? '<span class="pill urgent">' + FB.icon("clock", "icon-s") + "Con ventas que llegaron después</span>" : "") +
      (c.adjusted ? '<span class="pill pine">' + FB.icon("scale", "icon-s") + "Con ajuste</span>" : "");
  }
  function rows() {
    var list = filtered();
    if (!LIST.length) return '<div class="empty"><div class="badge">' + FB.icon("history", "icon-xl") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">Todavía no se cerró ninguna caja <button class="help-q" data-help="Cada cierre aparece acá con lo contado, lo esperado y la diferencia." aria-label="Por qué está vacía">?</button></span></div><button class="btn" data-go="cash-register">Ir a la caja abierta</button></div>';
    if (!list.length) return '<div class="empty" style="padding:32px"><p>No hay cierres con esos filtros.</p><button class="btn sm" data-clear>Sacar los filtros</button></div>';
    var html = '<table class="table movs closings-table"><colgroup><col style="width:220px"><col style="width:76px"><col style="width:150px"><col style="width:120px"><col style="width:120px"><col style="width:160px"><col></colgroup><thead><tr><th>Fecha</th><th>Hora</th><th>Cerró</th><th class="r">Contado</th><th class="r">Esperado</th><th>Diferencia</th><th></th></tr></thead><tbody>';
    list.slice(0, shown).forEach(function (c) {
      html += '<tr data-row data-closing="' + c.id + '"><td style="white-space:nowrap"><b style="font-weight:700">' + C.cap(C.dayLabel(c.date)) + '</b></td><td class="num">' + c.time + "</td><td>" + c.who + '</td><td class="r num">' + FB.money(c.counted) + '</td><td class="r num">' + FB.money(c.expected) + "</td><td>" + C.diffPill(c.diff, true) + (Math.abs(c.diff) > C.TOPE ? ' <span class="t-detail" style="display:inline" title="Pasa el tope: quedó en Anomalías">' + FB.icon("triangle-alert", "icon-s") + "</span>" : "") + '</td><td><div class="mov-marks" style="justify-content:flex-start">' + marks(c) + "</div></td></tr>";
    });
    html += "</tbody></table>";
    if (list.length > shown) html += '<div style="padding:12px;text-align:center"><button class="btn sm" data-more>Ver más cierres · quedan ' + (list.length - shown) + "</button></div>";
    return html;
  }
  function render() {
    var section = FB.$(".screen");
    var people = LIST.map(function (c) { return c.who; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    section.innerHTML = C.topHtml("closings", '<span class="spacer"></span>') +
      '<div class="closings"><div class="cash-list"><div class="cash-list-head filters"><h3>Los cierres</h3>' +
      '<select class="select" id="f-who" data-key="P" aria-label="Persona"><option value="">Todas las personas</option>' + people.map(function (p) { return "<option" + (p === F.who ? " selected" : "") + ">" + p + "</option>"; }).join("") + "</select>" +
      '<label class="t-label" for="f-from">Desde</label><input class="input num" id="f-from" data-key="D" placeholder="dd/mm/aaaa" value="' + F.from + '">' +
      '<label class="t-label" for="f-to">Hasta</label><input class="input num" id="f-to" data-key="H" placeholder="dd/mm/aaaa" value="' + F.to + '">' +
      '<label class="check" style="font-size:14px"><input type="checkbox" id="f-diff" data-key="F"' + (F.diff ? " checked" : "") + "> Con diferencia</label></div>" +
      '<div class="date-error" hidden></div><div class="cash-list-body">' + rows() + "</div></div></div>";
    FB.decorate(section);
    wire(section);
  }
  function refresh() { var b = FB.$(".cash-list-body"); b.innerHTML = rows(); FB.decorate(b); wireRows(b); }
  function wire(root) {
    var w = FB.$("#f-who", root), fr = FB.$("#f-from", root), to = FB.$("#f-to", root), df = FB.$("#f-diff", root);
    w.addEventListener("change", function () { F.who = w.value; shown = 10; refresh(); });
    df.addEventListener("change", function () { F.diff = df.checked; shown = 10; refresh(); });
    [fr, to].forEach(function (inp) {
      inp.addEventListener("change", function () {
        var v = inp.value.trim(), bad = v && !fromDMY(v), e = FB.$(".date-error");
        inp.classList.toggle("is-invalid", !!bad);
        if (bad) { e.innerHTML = '<div class="notice error" style="margin:8px 14px 0">' + FB.icon("circle-alert", "icon") + '<span class="grow">«' + FB.esc(v) + "» no es una fecha: va como dd/mm/aaaa, por ejemplo 01/12/2026.</span></div>"; e.hidden = false; return; }
        e.hidden = true;
        if (inp === fr) F.from = v; else F.to = v;
        var f = fromDMY(F.from), t = fromDMY(F.to);
        if (f && t && f > t) { e.innerHTML = '<div class="notice error" style="margin:8px 14px 0">' + FB.icon("circle-alert", "icon") + '<span class="grow">«Desde» es después de «Hasta»: cambiá una de las dos.</span></div>'; e.hidden = false; return; }
        shown = 10; refresh();
      });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.dispatchEvent(new Event("change")); } });
    });
    wireRows(root);
  }
  function wireRows(root) {
    var c = FB.$("[data-clear]", root); if (c) c.addEventListener("click", function () { F = { who: "", from: "", to: "", diff: false }; render(); });
    var m = FB.$("[data-more]", root); if (m) m.addEventListener("click", function () { shown += 10; refresh(); });
    FB.$$("tr[data-closing]", root).forEach(function (tr) { tr.addEventListener("click", function () { open(C.closing(tr.dataset.closing)); }); });
  }

  /* ---------- El cierre (pantalla 5): la hoja ---------- */
  function open(c) {
    var tr = FB.$('tr[data-closing="' + c.id + '"]');
    FB.$$("tr.is-open").forEach(function (x) { x.classList.remove("is-open"); }); if (tr) tr.classList.add("is-open");
    var canAdjust = C.can("adjust"), off = FB.offline();
    var d = FB.drawer({ title: "Cierre " + C.ofDay(c.date) + ", " + c.time, subtitle: "Cerró " + c.who + " · cubre desde el " + c.from, icon: "history",
      onClose: function () { FB.$$("tr.is-open").forEach(function (x) { x.classList.remove("is-open"); }); },
      body: C.closingHtml(c, { canTick: true }),
      foot: '<button class="btn" data-a="send" data-key="W">' + FB.icon("message-circle", "icon-s") + "Enviar por WhatsApp</button>" + '<span class="spacer"></span>' +
        (canAdjust ? '<button class="btn btn-dark" data-a="adjust" data-key="J"' + (off ? " disabled" : "") + ">" + FB.icon("scale", "icon-s") + "Ajuste de caja</button>" : "") });
    d.el.classList.add("wide");
    if (off && canAdjust) FB.$('[data-a="adjust"]', d.el).insertAdjacentHTML("beforebegin", '<span class="t-detail">El ajuste necesita conexión</span>');
    FB.$('[data-a="send"]', d.el).addEventListener("click", function () { C.sendSummary(c); });
    var ex = FB.$('[data-act="explain-closing"]', d.el); if (ex) ex.addEventListener("click", function () { C.explainClosing(ex, c); });
    C.wireCompare(d.el, c);
    FB.$$("[data-tick]", d.el).forEach(function (t) { t.addEventListener("change", function () { if (t.checked) FB.toast("Marcaste el reintegro como hecho", { ok: true, undo: function () { t.checked = false; } }); }); });
    var aj = FB.$('[data-a="adjust"]', d.el);
    if (aj) aj.addEventListener("click", function () {
      C.openAdjust({ closingId: c.id, onSaved: function (o) {
        c.adjusted = (c.adjusted || []).concat([{ when: "hoy 11:32", who: FB.person().name, amount: o.amount, why: o.reason }]);
        d.close(); refresh();
        var r = FB.$('tr[data-closing="' + c.id + '"]'); if (r) r.classList.add("flash-ok");
        FB.toast("Anotaste un ajuste de " + FB.money(Math.abs(o.amount)) + " en la caja abierta", { ok: true, undo: function () { c.adjusted.pop(); if (!c.adjusted.length) c.adjusted = null; refresh(); } });
      } });
    });
  }

  document.addEventListener("fb:ready", function () {
    C.addPermState();
    FB.addState({ id: "closings-data", label: "Los cierres", value: LIST.length ? "full" : "empty", options: [["full", "Con cierres"], ["empty", "Vacía: nunca se cerró"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("closings", v); location.href = u.toString(); } });
    if (FB.person().perms !== "*") { FB.noPermission(FB.$(".screen"), { screen: "los cierres de caja", permission: "Ver los cierres de caja" }); return; }
    if (!C.can("view")) { FB.noPermission(FB.$(".screen"), { screen: "los cierres de caja", permission: "Ver los cierres de caja" }); return; }
    render();
    FB.list(FB.$(".screen"), { rows: "tr[data-closing]", onEnter: function (el) { open(C.closing(el.dataset.closing)); } });
    C.arrowSwitch("closings");
    if (q.get("open")) { var c = C.closing(q.get("open")); if (c) open(c); }
  });
})();
