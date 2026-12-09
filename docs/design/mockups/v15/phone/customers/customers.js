/* Negocio → Clientes en el celular (13 · pantalla 1) y Dar de alta un cliente (13 · pantalla 3, el alta completa).
   Arriba lo que deben todos y lo que tienen a favor (filtran al tocarlos; la «i» explica la cuenta); «Para
   recordar»; los filtros; la lista en orden alfabético con un único saldo y la marca «Atrasado». Quien vende ve
   nombre, teléfono y saldo (R1.3). Abajo, a mano del pulgar, el buscador y «Dar de alta».
   Los mismos datos que desktop/customers. Estados: ?customers=list|empty · ?open=new */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("customers") || "list";
  var FB, C, $, $$;
  var S = { top: null, chip: null, withBalance: false, query: "" };

  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="bar-row"><label class="search" for="cu-q"><i class="icon" data-icon="search"></i><input id="cu-q" autocomplete="off" spellcheck="false" enterkeyhint="search"><button class="clear" data-act="clear" hidden aria-label="Borrar"><i class="icon-s" data-icon="x"></i></button></label>' +
    '<button class="btn btn-dark btn-icon" data-act="new" data-net aria-label="Dar de alta un cliente"><i class="icon-l" data-icon="user-plus"></i></button></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div data-copy></div><div class="sc-stats" style="--n:2" data-stats></div><div data-remember></div><div class="asof net-note cu-asof" data-asof>' + '<i class="icon-s" data-icon="wifi-off"></i>Saldos de las 12:40, lo último que se supo</div>' +
    '<div class="sc-chips" data-chips></div><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);


  /* 15 · R6.6: una copia vieja avisa de cuándo es y ofrece «Ponerla al día con datos», con cuánto va a bajar;
     se sigue trabajando con la que hay. Estado de la maqueta: ?copy=old */
  function copyNotice() {
    if (new URLSearchParams(location.search).get("copy") !== "old") return "";
    return '<div class="notice urgent" data-copy-old style="margin-bottom:12px;align-items:center;flex-wrap:wrap">' + FB.icon("database", "icon") + '<span class="grow">Copia del jueves 3</span>' +
      '<button class="help-q" data-help="Pasaron más de 3 días sin ponerse al día por Wi-Fi. Podés seguir trabajando con la que hay." data-help-title="La copia" aria-label="Por qué avisa">?</button>' +
      '<button class="btn sm' + (FB.offline() ? " is-offline-dim" : "") + '" data-copy-update style="flex-basis:100%"' + (FB.offline() ? ' title="Necesita conexión"' : "") + '>Ponerla al día con datos · 1,2 MB</button></div>';
  }
  function wireCopy(root) {
    var b = root.querySelector("[data-copy-update]"); if (!b) return;
    b.addEventListener("click", function () { FB.busy(b, 900, null, function () { var n = root.querySelector("[data-copy-old]"); if (n) n.remove(); FB.toast("La copia quedó al día", { ok: true }); }); });
  }
  function copyState() {
    FB.addState({ id: "copy", label: "La copia del dispositivo", value: new URLSearchParams(location.search).get("copy") || "fresh", options: [["fresh", "Al día"], ["old", "Vieja: de hace 5 días (15 · R6.6)"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.set("copy", v); location.href = u.toString(); } });
  }
  function all() { return MODE === "empty" ? [] : C.all; }
  function canCollect() { return FB.can("collectAccounts"); }
  function canSeeDocs() { return FB.can("viewCustomers") || FB.can("manageCustomers"); }
  function visible() {
    var q = C.norm(S.query.trim()).split(/\s+/).filter(Boolean);
    return all().filter(function (c) {
      if (S.chip === "inactive") { if (!c.inactive) return false; if (S.withBalance && !c.debt && !c.credit) return false; }
      else if (c.inactive) return false;
      if (S.top === "debt" || S.chip === "debt") { if (!c.debt) return false; }
      if (S.top === "credit" || S.chip === "credit") { if (!c.credit) return false; }
      if (S.chip === "late" && !c.late) return false;
      if (!q.length) return true;
      var hay = C.norm(c.name + " " + (c.business || "") + " " + c.phone + " " + c.phone.replace(/\D/g, "") + (canSeeDocs() ? " " + c.doc + " " + c.doc.replace(/\D/g, "") : ""));
      return q.every(function (w) { return hay.indexOf(w.replace(/-/g, "")) >= 0 || hay.indexOf(w) >= 0; });
    }).sort(function (a, b) { return a.name.localeCompare(b.name, "es"); });
  }
  function balance(c) {
    if (c.debt) return '<span class="t-detail">Debe</span><b class="num" style="color:var(--error-text)">' + FB.money(c.debt) + "</b>";
    if (c.credit) return '<span class="t-detail">A favor</span><b class="num" style="color:var(--success-text)">' + FB.money(c.credit) + "</b>";
    return '<span class="t-detail" style="padding-top:2px">Al día</span>';
  }
  function render() {
    var list = all(), act = list.filter(function (c) { return !c.inactive || c.debt || c.credit; });
    var debt = act.reduce(function (a, c) { return a + c.debt; }, 0), credit = act.reduce(function (a, c) { return a + c.credit; }, 0);
    var nDebt = act.filter(function (c) { return c.debt; }).length, nCredit = act.filter(function (c) { return c.credit; }).length;
    var late = list.filter(function (c) { return c.late; });
    $("[data-stats]").innerHTML = '<button class="stat error' + (S.top === "debt" ? " is-selected" : "") + '" data-top="debt" aria-pressed="' + (S.top === "debt") + '"><span class="label">Deben todos · ' + nDebt + '</span><span class="value num">' + FB.money(debt) + '</span><span class="info" data-x="debt" role="button" aria-label="Cómo se calcula">' + FB.icon("info", "icon-s") + "</span></button>" +
      '<button class="stat success' + (S.top === "credit" ? " is-selected" : "") + '" data-top="credit" aria-pressed="' + (S.top === "credit") + '"><span class="label">A favor · ' + nCredit + '</span><span class="value num">' + FB.money(credit) + '</span><span class="info" data-x="credit" role="button" aria-label="Cómo se calcula">' + FB.icon("info", "icon-s") + "</span></button>";
    // 00 · R3.7: el número que filtra y vale cero no se ve, salvo que sea el filtro puesto
    if (!debt && S.top !== "debt") $('[data-top="debt"]').hidden = true;
    if (!credit && S.top !== "credit") $('[data-top="credit"]').hidden = true;
    $$("[data-top]").forEach(function (b) { b.addEventListener("click", function (e) {
      if (e.target.closest("[data-x]")) { explainTop(b.dataset.top, e.target.closest("[data-x]")); return; }
      S.top = S.top === b.dataset.top ? null : b.dataset.top; S.chip = null; S.withBalance = false; render(); }); });
    var rm = $("[data-remember]");
    rm.innerHTML = late.length ? '<button class="card cu-remember" data-go="to-remember"><span class="ic">' + FB.icon("bell", "icon") + '</span><span class="grow"><b>Para recordar</b><span class="t-detail">' + late.length + (late.length === 1 ? " cliente atrasado" : " clientes atrasados") + "</span></span>" + FB.icon("chevron-right", "icon") + "</button>" : "";
    var chips = [["debt", "Con deuda"], ["late", "Atrasados"], ["credit", "Con saldo a favor"], ["inactive", "Dados de baja"]];
    $("[data-chips]").innerHTML = chips.map(function (x) { return '<button class="chip' + (S.chip === x[0] ? " is-selected" : "") + '" data-chip="' + x[0] + '">' + x[1] + "</button>"; }).join("");
    $$("[data-chip]").forEach(function (b) { b.addEventListener("click", function () { S.chip = S.chip === b.dataset.chip ? null : b.dataset.chip; S.top = null; if (S.chip !== "inactive") S.withBalance = false; render(); }); });
    FB.decorate(main);

    var rows = visible(), box = $("[data-list]");
    var wbHtml = S.chip === "inactive" ? '<label class="check cu-wb"><input type="checkbox" data-wb' + (S.withBalance ? " checked" : "") + "> con deuda o saldo</label>" : "";
    if (!rows.length) {
      var filt = [S.top === "debt" ? "que deban" : S.top === "credit" ? "con saldo a favor" : null, S.chip ? { debt: "con deuda", late: "atrasados", credit: "con saldo a favor", inactive: S.withBalance ? "dados de baja con deuda o saldo" : "dados de baja" }[S.chip] : null].filter(Boolean);
      box.innerHTML = wbHtml + '<div style="margin-top:10px">' + (MODE === "empty" ?
        window.SC.empty("users", '<span style="display:inline-flex;gap:8px;align-items:center">Todavía no hay clientes <button class="help-q" data-help="Un cliente se guarda al venderle, con «Cliente nuevo» en Vender' + (FB.can("manageCustomers") ? ", o acá con «Dar de alta»." : ".") + '" aria-label="Cómo se llena">?</button></span>', "", FB.can("manageCustomers") ? '<button class="btn" data-a="new">' + FB.icon("user-plus", "icon-s") + "Dar de alta un cliente</button>" : "") :
        window.SC.empty("search-x", "No hay clientes " + (filt.length ? filt.join(" y ") : "así") + (S.query ? " con «" + FB.esc(S.query) + "»" : ""), "", '<button class="btn" data-clear>Sacar el filtro</button>')) + "</div>";
    } else {
      box.innerHTML = wbHtml + '<div class="sc-count">' + rows.length + (rows.length === 1 ? " cliente" : " clientes") + '</div><div class="list">' + rows.map(function (c) {
        return '<div class="item sc-row has-avatar cu-row' + (c.inactive ? " is-muted" : "") + '" data-id="' + c.id + '" role="button" tabindex="0"><span class="avatar' + (c.inactive ? "" : c.late ? " error" : " pine") + '">' + C.initials(c.name) + '</span><div class="main"><div class="t-row">' + FB.esc(c.name) + '</div><div class="t-detail">' + (c.phone || "Sin teléfono") + "</div>" +
          '<div class="pills">' + (c.inactive ? '<span class="pill outline">Dado de baja</span>' : "") + (c.late ? '<span class="pill error">' + FB.icon("clock", "icon-s") + "Atrasado " + c.late + " días</span>" : "") + "</div></div>" +
          '<div class="end">' + balance(c) + (canCollect() && c.debt ? '<button class="btn sm btn-soft" data-collect>' + FB.icon("banknote", "icon-s") + "Cobrar</button>" : "") + "</div></div>";
      }).join("") + "</div>";
    }
    FB.decorate(box);
    var wb = $("[data-wb]", box); if (wb) wb.addEventListener("change", function () { S.withBalance = wb.checked; render(); });
    var cl = $("[data-clear]", box); if (cl) cl.addEventListener("click", function () { S.top = S.chip = null; S.withBalance = false; S.query = ""; $("#cu-q").value = ""; $('[data-act="clear"]').hidden = true; render(); });
    var nw = $('[data-a="new"]', box); if (nw) nw.addEventListener("click", newCustomer);
    $$(".cu-row", box).forEach(function (r) {
      r.addEventListener("click", function (e) { if (e.target.closest("[data-collect]")) return; C.open(r.dataset.id); });
      r.addEventListener("keydown", function (e) { if (e.key === "Enter") C.open(r.dataset.id); });
      var b = $("[data-collect]", r); if (b) b.addEventListener("click", function () { C.collect(C.get(r.dataset.id), render); });
    });
  }
  function explainTop(which, anchor) {
    var list = all().filter(function (c) { return which === "debt" ? c.debt : c.credit; }).sort(function (a, b) { return (which === "debt" ? b.debt - a.debt : b.credit - a.credit); });
    FB.explain(anchor, { title: which === "debt" ? "Lo que deben, cliente por cliente" : "El saldo a favor, cliente por cliente", lines: list.slice(0, 6).map(function (c) { return [c.name + (c.inactive ? " (de baja)" : ""), FB.money(which === "debt" ? c.debt : c.credit)]; }).concat(list.length > 6 ? [["y " + (list.length - 6) + " más", ""]] : []),
      total: ["Total", FB.money(list.reduce(function (a, c) { return a + (which === "debt" ? c.debt : c.credit); }, 0))], note: which === "debt" ? "Ventas en cuenta corriente y «Deuda anterior», menos lo pagado. Incluye a los dados de baja que deben." : "Pagos de más, devoluciones y señas de pedidos cancelados, menos lo usado." });
  }

  /* ---------- Dar de alta un cliente (13 · pantalla 3, alta completa) ---------- */
  function cuitOk(d) {
    if (!/^\d{11}$/.test(d)) return false;
    var w = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2], s = 0;
    for (var i = 0; i < 10; i++) s += +d[i] * w[i];
    var v = 11 - (s % 11); v = v === 11 ? 0 : v === 10 ? 9 : v;
    return v === +d[10];
  }
  function newCustomer() {
    if (FB.offline()) { FB.toast("Dar de alta con todos los datos necesita conexión. En Vender, el alta rápida anda sin conexión.", { icon: "wifi-off" }); return; }
    var opt = ' <span class="optional">opcional</span>';
    var body = FB.h('<div class="sc-stack">' +
      '<div class="field"><label for="nc-name">Nombre</label><input id="nc-name" class="input" placeholder="Como lo conocen en el mostrador" autocomplete="off" autocapitalize="words"><div class="error-text" hidden></div><div data-dup-name></div></div>' +
      '<div class="field"><label for="nc-phone">Teléfono' + opt + '</label><input id="nc-phone" class="input" inputmode="tel" placeholder="11 5555-0000"><div class="error-text" hidden></div><div data-dup-phone></div></div>' +
      '<div class="field"><label for="nc-doc">DNI o CUIT' + opt + '</label><input id="nc-doc" class="input num" inputmode="numeric" placeholder="Solo números"><div class="help" data-doc-help>El CUIT se comprueba mientras lo tipeás.</div><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="nc-iva">Condición frente al IVA' + opt + '</label><select id="nc-iva" class="select"><option value="">Sin elegir</option><option>Consumidor final</option><option>Monotributista</option><option>Responsable inscripto</option><option>Exento</option></select></div>' +
      '<div class="field"><label for="nc-biz">Razón social' + opt + '</label><input id="nc-biz" class="input" autocomplete="off"></div>' +
      '<div class="field"><label for="nc-addr">Domicilio' + opt + '</label><input id="nc-addr" class="input" autocomplete="off"></div>' +
      '<div class="field"><label for="nc-mail">Correo' + opt + '</label><input id="nc-mail" class="input" inputmode="email" autocomplete="off" autocapitalize="off"><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="nc-note">Nota' + opt + '</label><input id="nc-note" class="input" placeholder="Lo que conviene saber al atenderlo" autocomplete="off"></div>' +
      '<div class="notice inline">' + FB.icon("info", "icon") + '<span class="grow">Nace sin cuenta corriente: se habilita en su ficha, con el límite y el descuento.</span></div></div>');
    var d = FB.sheet({ icon: "user-plus", title: "Dar de alta un cliente", subtitle: "Solo el nombre es obligatorio", size: "full", body: body, footClass: "stack-foot",
      foot: '<button class="btn btn-primary lg" data-a="ok">Dar de alta</button><button class="btn btn-plain" data-close>Cancelar</button>' });
    var q = function (s) { return $(s, d.el); };
    function err(inp, t) { window.SC.err(inp, t); }
    function dup(box, c, what) {
      box.innerHTML = c ? '<div class="notice urgent inline" style="margin-top:6px">' + FB.icon("users", "icon") + '<span class="grow">Ya hay un cliente con ' + what + ": <b>" + FB.esc(c.name) + "</b>" + (c.phone ? " · " + c.phone : "") + (c.inactive ? " (dado de baja)" : "") + '. Si es otro, seguí: se pueden llamar igual.<br><button class="btn sm btn-plain" data-see="' + c.id + '" style="margin:4px 0 0 -10px">Ver su ficha</button></span></div>' : "";
      FB.decorate(box);
      var s = $("[data-see]", box); if (s) s.addEventListener("click", function () { d.close("go"); C.open(s.dataset.see); });
    }
    var tidy = function (s) { return C.norm(s).replace(/\s+/g, ""); };
    q("#nc-name").addEventListener("input", function () { err(this, ""); var v = tidy(this.value); dup(q("[data-dup-name]"), v.length > 3 ? C.all.filter(function (c) { return tidy(c.name) === v; })[0] : null, "ese nombre"); });
    q("#nc-phone").addEventListener("input", function () { err(this, ""); var v = this.value.replace(/\D/g, ""); dup(q("[data-dup-phone]"), v.length >= 8 ? C.all.filter(function (c) { return c.phone.replace(/\D/g, "") === v; })[0] : null, "ese teléfono"); });
    q("#nc-doc").addEventListener("input", function () { checkDoc(false); });
    function checkDoc(final) {
      var inp = q("#nc-doc"), v = inp.value.replace(/[\s.-]/g, ""), help = q("[data-doc-help]");
      err(inp, ""); help.hidden = false; help.textContent = "El CUIT se comprueba mientras lo tipeás.";
      if (!v) return true;
      if (/\D/.test(v)) { err(inp, "Solo números: un DNI no lleva letras, y el CUIT son 11 números."); help.hidden = true; return false; }
      if (v.length === 11) {
        if (!cuitOk(v)) { err(inp, "Ese CUIT no existe: el último número no corresponde a los otros diez. Revisalo en la constancia."); help.hidden = true; return false; }
        var other = C.all.filter(function (c) { return c.doc.replace(/\D/g, "") === v; })[0];
        if (other) { err(inp, "Ese CUIT ya es de " + FB.esc(other.name) + (other.inactive ? " (dado de baja)" : "") + ": no se puede repetir."); help.hidden = true; return false; }
        help.innerHTML = FB.icon("circle-check", "icon-s") + " CUIT válido"; FB.decorate(help); return true;
      }
      if (v.length > 8 || (final && v.length < 7)) { err(inp, v.length > 8 ? "Tiene " + v.length + " números: un DNI tiene 7 u 8 y un CUIT, 11." : "Un DNI tiene 7 u 8 números."); help.hidden = true; return false; }
      help.textContent = v.length >= 7 ? "DNI" : "El CUIT se comprueba mientras lo tipeás."; return true;
    }
    function save() {
      var bad = false, name = q("#nc-name"), mail = q("#nc-mail"), ph = q("#nc-phone");
      if (!name.value.trim()) { err(name, "Falta el nombre: es lo único obligatorio."); bad = true; }
      var pd = ph.value.replace(/\D/g, ""); if (pd && pd.length < 8) { err(ph, "No parece un teléfono: va con el código de área, por ejemplo 11 5555-0142."); bad = true; }
      if (!checkDoc(true)) bad = true;
      if (mail.value.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value.trim())) { err(mail, "Ese correo no está completo: falta algo como nombre@dominio.com."); bad = true; } else err(mail, "");
      if (bad) { var f = $(".is-invalid", d.el); if (f) f.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
      var ok = q('[data-a="ok"]');
      FB.busy(ok, 400, null, function () {
        var dv = q("#nc-doc").value.trim();
        var c = { id: "nuevo", name: name.value.trim(), phone: ph.value.trim(), doc: dv ? (dv.replace(/\D/g, "").length === 11 ? "CUIT " : "DNI ") + dv : "", account: false, unpaid: [], debt: 0, credit: 0, late: 0, aging: [0, 0, 0] };
        C.all.push(c); d.close("ok"); render();
        FB.toast("Diste de alta a " + c.name, { ok: true, action: { label: "Abrir la ficha", fn: function () { C.open("rq"); } } });
      });
    }
    q('[data-a="ok"]').addEventListener("click", save);
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; C = window.CUSTOMERS; $ = FB.$; $$ = FB.$$;
    var q = $("#cu-q"), clr = $('[data-act="clear"]');
    q.placeholder = canSeeDocs() ? "Nombre, teléfono o CUIT" : "Nombre o teléfono";
    q.addEventListener("input", function () { S.query = q.value; clr.hidden = !q.value; render(); });
    clr.addEventListener("click", function () { q.value = ""; S.query = ""; clr.hidden = true; render(); });
    var nb = $('[data-act="new"]');
    if (!FB.can("manageCustomers")) nb.remove(); else nb.addEventListener("click", newCustomer);
    copyState(); var cp = $("[data-copy]"); cp.innerHTML = copyNotice(); FB.decorate(cp); wireCopy(cp);
    FB.addState({ id: "customers", label: "Clientes", value: MODE, options: [["list", "Con clientes"], ["empty", "Todavía no hay clientes"]], onChange: function (v) { FB.reloadWith("customers", v); } });
    FB.addState({ id: "open", label: "Abrir", value: Q.get("open") || "", options: [["", "La lista"], ["new", "Dar de alta un cliente"]], onChange: function (v) { FB.reloadWith("open", v); } });
    FB.on(function () { render(); });
    render();
    if (Q.get("open") === "new") setTimeout(newCustomer, 300);
  });
})();
