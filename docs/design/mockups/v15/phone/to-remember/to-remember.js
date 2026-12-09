/* Para recordar en el celular (13 · pantalla 6, R9.3 y R9.4): los clientes atrasados, del que más días lleva al
   que menos. «Recordar» abre WhatsApp con el mensaje armado y el resumen; «Cobrar» abre la hoja de Cobrar del
   piloto, en su forma de cuenta; tocar la tarjeta abre la ficha. Los mismos datos que desktop/to-remember.
   Estados: ?remember=list|empty */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("remember") || "list";
  var FB, C, $, $$;
  var sent = {};

  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div data-sum></div><div class="asof net-note tr-asof"><i class="icon-s" data-icon="wifi-off"></i>Lo último que se supo, de las 12:40</div><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);

  function list() { return MODE === "empty" ? [] : C.all.filter(function (c) { return c.late && !c.inactive; }).sort(function (a, b) { return b.late - a.late; }); }
  function render() {
    var l = list(), off = FB.offline(), remind = FB.can("collectAccounts") || FB.can("manageCustomers");
    var late = l.reduce(function (a, c) { return a + c.lateAmount; }, 0), debt = l.reduce(function (a, c) { return a + c.debt; }, 0);
    $("[data-sum]").innerHTML = l.length ? '<div class="sc-stats" style="--n:2"><div class="stat error"><span class="label">Atrasado · ' + l.length + ' clientes</span><span class="value num">' + FB.money(late) + '</span></div><div class="stat"><span class="label">Deben en total</span><span class="value num">' + FB.money(debt) + "</span></div></div>" : "";
    var box = $("[data-list]");
    if (!l.length) {
      box.innerHTML = window.SC.empty("circle-check", '<span style="display:inline-flex;gap:8px;align-items:center">No hay nadie atrasado <button class="help-q" data-help="Ningún cliente tiene una venta impaga de hace más de ' + C.lateDays + ' días." aria-label="Por qué está vacía">?</button></span>', "", '<button class="btn" data-go="customers" data-how="pop">' + FB.icon("users", "icon-s") + "Ver los clientes</button>");
      FB.decorate(box); return;
    }
    box.innerHTML = '<div class="sc-count" style="display:flex;align-items:center;gap:6px">Del que más días lleva <button class="help-q" data-help="Un cliente está atrasado cuando tiene una venta impaga de hace más de ' + C.lateDays + ' días. Los días se cambian en Administración." data-help-title="Atrasado">?</button></div><div class="tr-cards">' + l.map(function (c) {
      var r = !remind ? "" : !c.phone ? '<button class="btn tr-nophone" data-nophone>' + FB.icon("phone", "icon-s") + "Falta el teléfono</button>" :
        '<button class="btn btn-soft" data-remind data-net>' + FB.icon("message-circle", "icon-s") + (sent[c.id] ? "De nuevo" : "Recordar") + "</button>";
      var k = FB.can("collectAccounts") ? '<button class="btn btn-plain" data-collect>' + FB.icon("banknote", "icon-s") + "Cobrar</button>" : "";
      return '<div class="card tr-card' + (c.inactive ? " is-muted" : "") + '" data-id="' + c.id + '"><button class="tr-head" data-open aria-label="Abrir la ficha de ' + FB.esc(c.name) + '"><span class="avatar error">' + C.initials(c.name) + '</span><span class="grow"><span class="t-row">' + FB.esc(c.name) + '</span><span class="t-detail">' + (c.phone || "Sin teléfono") + "</span></span>" + FB.icon("chevron-right", "icon") + "</button>" +
        '<div class="tr-nums"><div><span class="t-detail">Debe</span><b class="num">' + FB.money(c.debt) + '</b></div><div><span class="t-detail">Atrasado</span><b class="num" style="color:var(--error-text)">' + FB.money(c.lateAmount) + '</b></div><div><span class="t-detail">Lo más viejo</span><span class="pill error">' + FB.icon("clock", "icon-s") + c.late + " días</span></div></div>" +
        (c.inactive || sent[c.id] ? '<div class="pills">' + (c.inactive ? '<span class="pill outline">Dado de baja</span>' : "") + (sent[c.id] ? '<span class="pill success">' + FB.icon("check", "icon-s") + "Le recordaste hoy a las " + sent[c.id] + "</span>" : "") + "</div>" : "") +
        (r || k ? '<div class="pf">' + r + k + "</div>" : "") + "</div>";
    }).join("") + "</div>";
    FB.decorate(box);
    $$(".tr-card", box).forEach(function (card) {
      var c = C.get(card.dataset.id);
      $("[data-open]", card).addEventListener("click", function () { C.open(c.id); });
      var w = $("[data-remind]", card); if (w) w.addEventListener("click", function () { if (FB.offline()) { FB.toast("Recordar necesita conexión", { icon: "wifi-off" }); return; } remind1(c); });
      var np = $("[data-nophone]", card); if (np) np.addEventListener("click", function () { FB.toast(c.name + " no tiene teléfono: cargalo en su ficha, en Datos", { icon: "phone", action: { label: "Abrir la ficha", fn: function () { C.open(c.id); } } }); });
      var k2 = $("[data-collect]", card); if (k2) k2.addEventListener("click", function () { C.collect(c, render); });
    });
  }
  function remind1(c) {
    FB.openWhatsApp({ title: "Recordar", subtitle: "Por WhatsApp, con el mensaje armado y el resumen", icon: "bell", phone: c.phone, who: c.name, what: "Recordatorio · debe " + FB.money(c.debt), whatSub: FB.money(c.lateAmount) + " atrasado · lo más viejo, de hace " + c.late + " días",
      message: "¡Hola " + c.name.split(" ")[0] + "! Te escribimos de Ferretería El Tornillo. Tu cuenta tiene un saldo de " + FB.money(c.debt) + ". Acá está el resumen: https://f.ferrebress.ar/c/K2wP9aRt . Cuando puedas pasar, avisanos. ¡Gracias!", pdf: "resumen_" + c.id + ".pdf", pdfLabel: "Bajar el resumen",
      onSent: function () { sent[c.id] = "12:52"; render(); } });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; C = window.CUSTOMERS; $ = FB.$; $$ = FB.$$;
    FB.addState({ id: "remember", label: "Para recordar", value: MODE, options: [["list", "Con atrasados"], ["empty", "Nadie atrasado"]], onChange: function (v) { FB.reloadWith("remember", v); } });
    FB.on(function () { render(); });
    render();
  });
})();
