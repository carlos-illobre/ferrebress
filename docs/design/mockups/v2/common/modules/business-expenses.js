/* Versión 2 · Los gastos de Negocio → Gastos (14 · pantalla 11), lo que comparten la computadora y el celular.
     FB2.exp.list               los gastos del mes, del más nuevo al más viejo: los de la caja y los cargados acá (R14.4)
     FB2.exp.proposed           los de «todos los meses» que todavía no se cargaron este mes (R14.6)
     FB2.exp.newExpense(o)      «Nuevo gasto» y «Cambiar»: fecha, categoría, importe, medio, nota y «todos los meses» (R14.3)
     FB2.exp.confirm(p, amt)    confirmar uno propuesto, con el importe cambiado si hace falta; FB2.exp.skip(p) «Este mes no»
     FB2.exp.voidIt(e, cb)      anular un gasto cargado acá; el de la caja se corrige en la caja (R14.5)
   Usa FB2.cash (cash.js) para el importe, las pastillas y la categoría (R14.8). */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, big = FB2.device === "desktop", C = FB2.cash;
  var HOW = ["Transferencia", "Débito", "Crédito", "Cheque", "Otro"];
  var CASH = "Efectivo de la caja";
  var list = [
    { id: "e1", date: "8/12", cat: "Flete", amt: 12000, how: CASH, note: "Envío a Obras del Oeste", by: "Marcos Paz", cash: true },
    { id: "e2", date: "7/12", cat: "Servicios", amt: 46800, how: "Débito", note: "Luz del local", by: "Lucía Ferreyra", monthly: true },
    { id: "e3", date: "5/12", cat: "Sueldos", amt: 300000, how: "Transferencia", note: "Adelanto de Ana Núñez", by: "Lucía Ferreyra" },
    { id: "e4", date: "4/12", cat: "Impuestos", amt: 98400, how: "Transferencia", note: "Ingresos brutos de noviembre", by: "Lucía Ferreyra", monthly: true },
    { id: "e5", date: "3/12", cat: "Mantenimiento", amt: 35000, how: CASH, note: "Plomero, pérdida del baño", by: "Marcos Paz", cash: true },
    { id: "e6", date: "2/12", cat: "Otros", amt: 15000, how: "Otro", note: "Cargado dos veces", by: "Marcos Paz", voided: true },
    { id: "e7", date: "2/12", cat: "Servicios", amt: 21900, how: "Débito", note: "Internet", by: "Marcos Paz", monthly: true },
    { id: "e8", date: "1/12", cat: "Mantenimiento", amt: 18500, how: "Transferencia", note: "Matafuegos: recarga", by: "Lucía Ferreyra" }
  ];
  var proposed = [
    { id: "p1", cat: "Alquiler", amt: 380000, how: "Transferencia", note: "Alquiler del local", last: "noviembre" },
    { id: "p2", cat: "Servicios", amt: 14200, how: "Débito", note: "Agua", last: "noviembre" },
    { id: "p3", cat: "Otros", amt: 95000, how: "Transferencia", note: "Honorarios del contador", last: "noviembre" }
  ];
  if (S["case"] === "empty") { list = []; proposed = []; }

  function day(d) { return +d.split("/")[0]; }
  function inPeriod(p) { return list.filter(function (e) { return p === "today" ? day(e.date) === 8 : p === "week" ? day(e.date) >= 7 : true; }); }
  function live(arr) { return arr.filter(function (e) { return !e.voided; }); }
  function sum(arr) { return arr.reduce(function (a, e) { return a + e.amt; }, 0); }
  function total(p) { var t = sum(live(inPeriod(p))); return p === "year" ? t + 7380000 : t; }
  function byCat(p) {
    var m = {}; live(inPeriod(p)).forEach(function (e) { m[e.cat] = (m[e.cat] || 0) + e.amt; });
    if (p === "year") { var y = { Sueldos: 4150000, Alquiler: 2090000, Servicios: 520000, Impuestos: 410000, Flete: 90000, Mantenimiento: 75000, Otros: 45000 }; Object.keys(y).forEach(function (k) { m[k] = (m[k] || 0) + y[k]; }); }
    return Object.keys(m).map(function (k) { return { name: k, amt: m[k] }; }).sort(function (a, b) { return b.amt - a.amt; });
  }

  /* ---------------- «Nuevo gasto» y «Cambiar» ---------------- */
  function newExpense(o) {
    o = o || {};
    var e = o.item, st = e ? { cat: e.cat, amt: C.fmtInput(e.amt), how: e.how, note: e.note, monthly: !!e.monthly, date: "2026-12-" + ("0" + day(e.date)).slice(-2) } : { cat: null, amt: "", how: "Transferencia", note: "", monthly: false, date: "2026-12-08" };
    var title = e ? "Cambiar el gasto" : "Nuevo gasto";
    var foot = '<button class="btn" data-close>Cancelar' + (big ? ' <span class="kbd">Esc</span>' : "") + '</button><button class="btn primary" data-a="save">' + icon("checkmark") + "Guardar" + (big ? ' <span class="kbd on-brand">Enter</span>' : "") + "</button>";
    var l = big ? FB2.dialog({ title: title, icon: "wallet", body: "", foot: foot }) : FB2.sheet({ title: title, body: "", foot: foot });
    l.el.classList.add("cx-move");
    function body() {
      var inp = big ? "" : "touch";
      var html = (big && !e ? '<p class="cx-help">Para lo que no se pagó con la plata del cajón: alquiler, sueldos, servicios, impuestos. Los gastos en efectivo se anotan en la caja y aparecen acá solos.</p>' : "") +
        C.moneyField("ex-amt", { value: st.amt }) +
        '<div class="field"><span class="label">Categoría</span>' + C.catPicker(st.cat) + '<span class="cx-err" data-err="ex-cat"></span>' + (big ? '<span class="hint">La lista la arma Administración.</span>' : "") + "</div>" +
        '<div class="field"><span class="label">Cómo se pagó</span>' + C.pills("how", HOW, st.how) + "</div>" +
        '<div class="ex-two"><div class="field"><label for="ex-date">Fecha</label><div class="input ' + inp + '"><input id="ex-date" type="date" max="2026-12-08" value="' + st.date + '"></div><span class="cx-err" data-err="ex-date"></span></div>' +
        '<div class="field"><label for="ex-note">Nota <span class="faint">(si querés)</span></label><div class="input ' + inp + '"><input id="ex-note" value="' + esc(st.note || "") + '" placeholder="' + (big ? "Por ejemplo: luz del local" : "Nota") + '"></div></div></div>' +
        '<label class="check ex-monthly"><input type="checkbox" id="ex-monthly"' + (st.monthly ? " checked" : "") + "><span><b>Todos los meses</b>" + (big ? '<span class="hint" style="display:block">Cada mes se propone arriba, con este importe, para confirmarlo. Nada se carga solo.</span>' : "") + "</span></label>";
      l.body.innerHTML = '<div class="cx-form">' + html + "</div>"; FB2.iconize(l.body);
      C.wirePills(l.body, "cat", function (v) { st.cat = v; C.setErr(l.body, "ex-cat"); });
      C.wirePills(l.body, "how", function (v) { st.how = v; });
      var cp = l.body.querySelector("[data-a=catpick]"); if (cp) cp.onclick = function () { keep(); C.catSearch(function (c) { st.cat = c; body(); }); };
      l.body.querySelector("#ex-amt").oninput = function () { C.setErr(l.body, "ex-amt"); };
      if (big) setTimeout(function () { l.body.querySelector("#ex-amt").focus(); }, 40);
    }
    function keep() { st.amt = l.body.querySelector("#ex-amt").value; st.note = l.body.querySelector("#ex-note").value; st.date = l.body.querySelector("#ex-date").value; st.monthly = l.body.querySelector("#ex-monthly").checked; }
    function save() {
      keep();
      var v = C.parse(st.amt), ok = true;
      if (v == null || isNaN(v) || v <= 0) { C.setErr(l.body, "ex-amt", "Va un importe mayor que cero, por ejemplo 46.800"); ok = false; }
      if (!st.cat) { C.setErr(l.body, "ex-cat", "Elegí la categoría"); ok = false; }
      if (!st.date || st.date > "2026-12-08") { C.setErr(l.body, "ex-date", "La fecha no puede ser después de hoy"); ok = false; }
      if (!ok) return;
      var d = st.date.split("-"), date = +d[2] + "/" + +d[1];
      l.close();
      if (e) {
        var old = JSON.parse(JSON.stringify(e));
        e.amt = v; e.cat = st.cat; e.how = st.how; e.note = st.note; e.monthly = st.monthly; e.date = date;
        FB2.toast("Gasto cambiado.", { kind: "ok", undo: function () { Object.keys(old).forEach(function (k) { e[k] = old[k]; }); if (o.onSave) o.onSave(); } });
      } else {
        var n = { id: "n" + Date.now(), date: date, cat: st.cat, amt: v, how: st.how, note: st.note, by: C.me, monthly: st.monthly, fresh: true };
        list.unshift(n);
        FB2.toast("Gasto de " + money(v) + " cargado en " + esc(st.cat) + ".", { kind: "ok", undo: function () { list.splice(list.indexOf(n), 1); if (o.onSave) o.onSave(); } });
      }
      if (o.onSave) o.onSave();
    }
    body();
    l.el.querySelector("[data-a=save]").onclick = save;
    l.el.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && big && ev.target.tagName === "INPUT" && ev.target.type !== "checkbox") { ev.preventDefault(); save(); } });
    return l;
  }

  /* ---------------- Los propuestos (R14.6) ---------------- */
  function confirmIt(p, amt, cb) {
    var i = proposed.indexOf(p); if (i < 0) return;
    proposed.splice(i, 1);
    var n = { id: "n" + Date.now(), date: "8/12", cat: p.cat, amt: amt || p.amt, how: p.how, note: p.note, by: C.me, monthly: true, fresh: true };
    list.unshift(n);
    FB2.toast(esc(p.note) + ": " + money(n.amt) + " cargado.", { kind: "ok", undo: function () { list.splice(list.indexOf(n), 1); proposed.splice(i, 0, p); cb(); } });
    cb();
  }
  function skip(p, cb) {
    var i = proposed.indexOf(p); if (i < 0) return;
    proposed.splice(i, 1);
    FB2.toast("«" + esc(p.note) + "» no se carga este mes. El mes que viene se propone de nuevo.", { undo: function () { proposed.splice(i, 0, p); cb(); } });
    cb();
  }
  /* Con un monto distinto, se escribe en el propuesto antes de confirmar */
  function amountSheet(p, cb) {
    var foot = '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">' + icon("checkmark") + "Confirmar</button>";
    var l = big ? FB2.dialog({ title: "Confirmar «" + p.note + "»", icon: "wallet", body: "", foot: foot }) : FB2.sheet({ title: p.note, body: "", foot: foot });
    l.body.innerHTML = '<div class="cx-form">' + C.moneyField("pr-amt", { value: C.fmtInput(p.amt), hint: "El mes pasado fue " + money(p.amt) + ". Si cambió, escribí el de este mes." }) + "</div>";
    FB2.iconize(l.body);
    function ok() { var v = C.parse(l.body.querySelector("#pr-amt").value); if (v == null || isNaN(v) || v <= 0) { C.setErr(l.body, "pr-amt", "Va un importe mayor que cero"); return; } l.close(); confirmIt(p, v, cb); }
    l.el.querySelector("[data-a=ok]").onclick = ok;
    l.el.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && ev.target.tagName === "INPUT") { ev.preventDefault(); ok(); } });
  }

  /* ---------------- Anular (R14.5) ---------------- */
  function voidIt(e, cb) {
    FB2.confirm({ title: "Anular el gasto", icon: "dismiss-circle", text: "Se anula «" + esc(e.note || e.cat) + "» de " + money(e.amt) + ". Queda en la lista como anulado y deja de contar en los gastos.", ok: "Anular", danger: true })
      .then(function (yes) { if (!yes) return; e.voided = true; FB2.toast("Gasto anulado.", { undo: function () { e.voided = false; cb(); } }); cb(); });
  }

  FB2.exp = { list: function () { return list; }, proposed: function () { return proposed; }, inPeriod: inPeriod, live: live, sum: sum, total: total, byCat: byCat, HOW: HOW, CASH: CASH,
    newExpense: newExpense, confirm: confirmIt, amountSheet: amountSheet, skip: skip, voidIt: voidIt };
})();
