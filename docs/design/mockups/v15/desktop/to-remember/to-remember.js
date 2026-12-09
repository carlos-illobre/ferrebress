/* Para recordar (13 · pantalla 6, R9.3 y R9.4): los clientes atrasados, del que más días lleva al que menos.
   «Recordar» abre WhatsApp con el mensaje armado y el resumen; «Cobrar» abre Cobrar una cuenta. */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("remember") || "list"; // list | empty
  var FB, C;
  var sent = {};

  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="page"><div class="toolbar"><div class="t-body" data-sum style="font-weight:650"></div><span class="spacer"></span><span class="asof" data-asof></span></div>' +
    '<div class="list-col" style="flex:1;min-height:0"><div class="table-wrap"><table class="table" id="tr-table"><thead><tr><th>Cliente</th><th>Teléfono</th><th class="num">Debe</th><th class="num">Atrasado</th><th>Lo más viejo</th><th></th></tr></thead><tbody></tbody></table></div><div class="list-foot"></div></div></div>';
  document.body.insertBefore(main, document.body.firstChild);

  function list() { return MODE === "empty" ? [] : C.all.filter(function (c) { return c.late && !c.inactive; }).sort(function (a, b) { return b.late - a.late; }); }
  function render() {
    var l = list(), tb = FB.$("#tr-table tbody"), off = FB.offline(), remind = FB.can("collectAccounts") || FB.can("manageCustomers");
    var late = l.reduce(function (a, c) { return a + c.lateAmount; }, 0);
    FB.$("[data-sum]").innerHTML = l.length ? l.length + " clientes atrasados · deben " + FB.money(l.reduce(function (a, c) { return a + c.debt; }, 0)) + ", de eso <b style=\"color:var(--error-text)\">" + FB.money(late) + " atrasado</b>" : "";
    FB.$("[data-asof]").innerHTML = (off ? "Sin conexión · lo último, de las 12:40 " : "") + '<button class="help-q" data-help="Un cliente está atrasado cuando tiene una venta impaga de hace más de ' + C.lateDays + ' días. Los días se cambian en Administración." data-help-title="Atrasado" aria-label="Cuándo está atrasado">?</button>';
    if (!l.length) {
      tb.innerHTML = '<tr><td colspan="6" style="padding:0"><div class="empty"><span class="badge">' + FB.icon("circle-check", "icon-l") + '</span><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">No hay nadie atrasado <button class="help-q" data-help="Ningún cliente tiene una venta impaga de hace más de ' + C.lateDays + ' días." aria-label="Por qué está vacía">?</button></span></div><a class="btn" href="../customers/index.html">' + FB.icon("users", "icon-s") + "Ver los clientes</a></div></td></tr>";
      FB.$(".list-foot").textContent = ""; return;
    }
    tb.innerHTML = l.map(function (c) {
      var r = !remind ? "" : !c.phone ? '<button class="btn sm" aria-disabled="true" data-nophone title="Se carga en su ficha, en Datos">' + FB.icon("phone", "icon-s") + "Falta el teléfono</button>" :
        '<button class="btn sm btn-soft' + (off ? " is-offline-dim" : "") + '" data-remind' + (off ? ' aria-disabled="true" title="Necesita conexión"' : "") + ">" + FB.icon("message-circle", "icon-s") + (sent[c.id] ? "Recordar de nuevo" : "Recordar") + "</button>";
      var k = FB.can("collectAccounts") ? '<button class="btn sm btn-plain" data-collect>' + FB.icon("banknote", "icon-s") + "Cobrar</button>" : "";
      return '<tr data-row data-id="' + c.id + '"' + (c.inactive ? ' class="muted"' : "") + "><td><b>" + FB.esc(c.name) + "</b>" + (c.inactive ? ' <span class="pill outline">Dado de baja</span>' : "") + (sent[c.id] ? '<span class="t-detail">Le recordaste hoy a las ' + sent[c.id] + "</span>" : "") + "</td>" +
        '<td class="nowrap">' + (c.phone || '<span style="color:var(--text-3)">Sin teléfono</span>') + '</td><td class="num nowrap"><b>' + FB.money(c.debt) + '</b></td><td class="num nowrap" style="color:var(--error-text);font-weight:750">' + FB.money(c.lateAmount) + "</td>" +
        '<td class="nowrap"><span class="pill error">' + FB.icon("clock", "icon-s") + c.late + " días</span> <span class=\"t-detail\" style=\"display:inline\">del " + c.unpaid[0].date + "</span></td>" +
        '<td class="nowrap" style="text-align:right;width:1%"><span class="row-acts" style="display:inline-flex;gap:6px">' + r + k + "</span></td></tr>";
    }).join("");
    FB.$(".list-foot").innerHTML = "<span>Del que más días lleva al que menos</span>";
    FB.$$("tr[data-row]", tb).forEach(function (tr) {
      var c = C.get(tr.dataset.id);
      tr.addEventListener("click", function (e) { if (e.target.closest("button")) return; C.open(c.id); });
      var w = FB.$("[data-remind]", tr); if (w) w.addEventListener("click", function () { if (FB.offline()) { FB.toast("Recordar necesita conexión", { icon: "wifi-off" }); return; } remind1(c); });
      var np = FB.$("[data-nophone]", tr); if (np) np.addEventListener("click", function () { FB.toast(c.name + " no tiene teléfono: cargalo en su ficha, en Datos", { icon: "phone", action: { label: "Abrir la ficha", key: "F", fn: function () { C.open(c.id); } } }); });
      var k2 = FB.$("[data-collect]", tr); if (k2) k2.addEventListener("click", function () { C.collect(c, render); });
    });
    keys();
  }
  function keys() {
    var m = FB.marked() || FB.$("#tr-table tr[data-row]");
    FB.$$("#tr-table [data-remind], #tr-table [data-collect]").forEach(function (b) { var on = m && m.contains(b); if (on) b.setAttribute("data-key", b.hasAttribute("data-remind") ? "W" : "C"); else b.removeAttribute("data-key"); });
    FB.decorate(FB.$("#tr-table"));
  }
  function remind1(c) {
    FB.openWhatsApp({ title: "Recordar", subtitle: "Por WhatsApp, con el mensaje armado y el resumen", icon: "bell", phone: c.phone, who: c.name, what: "Recordatorio · debe " + FB.money(c.debt), whatSub: FB.money(c.lateAmount) + " atrasado · lo más viejo, de hace " + c.late + " días",
      message: "¡Hola " + c.name.split(" ")[0] + "! Te escribimos de Ferretería El Tornillo. Tu cuenta tiene un saldo de " + FB.money(c.debt) + ". Acá está el resumen: https://f.ferrebress.ar/c/K2wP9aRt . Cuando puedas pasar, avisanos. ¡Gracias!", pdf: "resumen_" + c.id + ".pdf", pdfLabel: "Bajar el resumen",
      onSent: function () { sent[c.id] = "12:52"; render(); } });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; C = window.CUSTOMERS;
    FB.list(FB.$("#tr-table"), { rows: "tr[data-row]", onEnter: function (tr) { C.open(tr.dataset.id); } });
    var prev = FB.onMark; FB.onMark = function (el, ctx) { if (prev) prev(el, ctx); keys(); };
    FB.addState({ id: "remember", label: "Para recordar", value: MODE, options: [["list", "Con atrasados"], ["empty", "Nadie atrasado"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("remember", v); location.href = u.toString(); } });
    FB.on(function () { location.reload(); });
    render();
  });
})();
