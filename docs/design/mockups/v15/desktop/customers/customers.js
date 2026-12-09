/* Negocio → Clientes (13 · pantalla 1) y Dar de alta un cliente (13 · pantalla 3, el alta completa).
   Arriba lo que deben todos y lo que tienen a favor (filtran); el buscador; los filtros; la lista en orden
   alfabético con un único saldo y la marca «Atrasado». Quien vende ve nombre, teléfono y saldo (R1.3). */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("customers") || "list"; // list | empty
  var FB, C;
  var S = { top: null, chip: null, withBalance: false, query: "" };

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn sm" data-a="remember" data-key="P"><i class="icon-s" data-icon="bell"></i>Para recordar <span class="count" data-late></span></button>' +
    '<button class="btn sm btn-dark" data-a="new" data-key="A" data-perm-need="manageCustomers"><i class="icon-s" data-icon="user-plus"></i>Dar de alta</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="page"><div data-copy></div><div class="stats compact" data-stats style="grid-template-columns:repeat(2,minmax(0,280px))"></div>' +
    '<div class="toolbar"><label class="search lg" for="cu-q"><i class="icon" data-icon="search"></i><input id="cu-q" data-key="B" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label><div class="chips" data-chips></div><span class="spacer"></span><span class="asof" data-asof hidden></span></div>' +
    '<div class="list-col" style="flex:1;min-height:0"><div class="table-wrap"><table class="table" id="cu-table"><thead><tr><th>Cliente</th><th>Teléfono</th><th class="num">Saldo</th><th></th><th></th></tr></thead><tbody></tbody></table></div><div class="list-foot"></div></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);


  /* 15 · R6.6: una copia vieja avisa de cuándo es y ofrece «Ponerla al día con datos», con cuánto va a bajar;
     se sigue trabajando con la que hay. Estado de la maqueta: ?copy=old */
  function copyNotice() {
    if (new URLSearchParams(location.search).get("copy") !== "old") return "";
    return '<div class="notice urgent" data-copy-old style="margin-bottom:12px;align-items:center">' + FB.icon("database", "icon") + '<span class="grow">Copia del jueves 3</span>' +
      '<button class="help-q" data-help="Pasaron más de 3 días sin ponerse al día por Wi-Fi. Podés seguir trabajando con la que hay." data-help-title="La copia" aria-label="Por qué avisa">?</button>' +
      '<button class="btn sm' + (FB.offline() ? " is-offline-dim" : "") + '" data-copy-update' + (FB.offline() ? ' title="Necesita conexión"' : "") + '>Ponerla al día con datos · 1,2 MB</button></div>';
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
    if (c.debt) return '<b class="num" style="color:var(--error-text)">Debe ' + FB.money(c.debt) + "</b>";
    if (c.credit) return '<b class="num" style="color:var(--success-text,#17693c)">A favor ' + FB.money(c.credit) + "</b>";
    return '<span style="color:var(--text-3)">Al día</span>';
  }
  function render() {
    var list = all(), act = list.filter(function (c) { return !c.inactive || c.debt || c.credit; });
    var debt = act.reduce(function (a, c) { return a + c.debt; }, 0), credit = act.reduce(function (a, c) { return a + c.credit; }, 0);
    var nDebt = act.filter(function (c) { return c.debt; }).length, nCredit = act.filter(function (c) { return c.credit; }).length;
    var late = list.filter(function (c) { return c.late; }).length;
    FB.$("[data-late]").textContent = late; FB.$("[data-late]").hidden = !late;
    FB.$("[data-stats]").innerHTML = '<button class="stat error' + (S.top === "debt" ? " is-selected" : "") + '" data-top="debt" data-key="1"><span class="ico">' + FB.icon("hand-coins", "icon") + '</span><div><div class="label">Deben todos · ' + nDebt + ' clientes</div><div class="value num" data-x="debt">' + FB.money(debt) + "</div></div></button>" +
      '<button class="stat success' + (S.top === "credit" ? " is-selected" : "") + '" data-top="credit" data-key="2"><span class="ico">' + FB.icon("wallet", "icon") + '</span><div><div class="label">A favor de los clientes · ' + nCredit + '</div><div class="value num" data-x="credit">' + FB.money(credit) + "</div></div></button>";
    // 00 · R3.7: el número que filtra y vale cero no se ve, salvo que sea el filtro puesto
    if (!debt && S.top !== "debt") FB.$('[data-top="debt"]').hidden = true;
    if (!credit && S.top !== "credit") FB.$('[data-top="credit"]').hidden = true;
    FB.$$("[data-top]").forEach(function (b) { b.addEventListener("click", function (e) {
      if (e.target.closest("[data-x]")) { explainTop(b.dataset.top, e.target.closest("[data-x]")); return; }
      S.top = S.top === b.dataset.top ? null : b.dataset.top; S.chip = null; S.withBalance = false; render(); }); });
    var chips = [["debt", "Con deuda"], ["late", "Atrasados"], ["credit", "Con saldo a favor"], ["inactive", "Dados de baja"]];
    FB.$("[data-chips]").innerHTML = chips.map(function (x, i) { return '<button class="chip' + (S.chip === x[0] ? " is-selected" : "") + '" data-chip="' + x[0] + '" data-key="' + (i + 3) + '">' + x[1] + "</button>"; }).join("") +
      (S.chip === "inactive" ? '<label class="check" style="font-size:14px;margin-left:4px"><input type="checkbox" data-wb' + (S.withBalance ? " checked" : "") + "> con deuda o saldo</label>" : "");
    FB.$$("[data-chip]").forEach(function (b) { b.addEventListener("click", function () { S.chip = S.chip === b.dataset.chip ? null : b.dataset.chip; S.top = null; if (S.chip !== "inactive") S.withBalance = false; render(); }); });
    var wb = FB.$("[data-wb]"); if (wb) wb.addEventListener("change", function () { S.withBalance = wb.checked; render(); });
    FB.decorate(FB.$(".page"));
    var off = FB.offline();
    // 13 · pantalla 3: el alta completa pide conexión; sin ella, gris (00 · R4.4, 13 · R11.5)
    var nb = FB.$('.header [data-a="new"]'); if (nb) { nb.classList.toggle("is-offline-dim", off); nb.title = off ? "Necesita conexión" : ""; }
    var asof = FB.$("[data-asof]"); asof.hidden = !off; asof.textContent = "Saldos de las 12:40, lo último que se supo";

    var rows = visible(), tb = FB.$("#cu-table tbody");
    if (!rows.length) {
      var filt = [S.top === "debt" ? "deben" : S.top === "credit" ? "con saldo a favor" : null, S.chip ? { debt: "con deuda", late: "atrasados", credit: "con saldo a favor", inactive: S.withBalance ? "dados de baja con deuda o saldo" : "dados de baja" }[S.chip] : null].filter(Boolean);
      tb.innerHTML = '<tr><td colspan="5" style="padding:0"><div class="empty">' + (MODE === "empty" ?
        '<span class="badge">' + FB.icon("users", "icon-l") + '</span><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">Todavía no hay clientes <button class="help-q" data-help="Un cliente se guarda al venderle, con «Cliente nuevo» en Vender' + (FB.can("manageCustomers") ? ", o acá con «Dar de alta»." : ".") + '" aria-label="Cómo se llena">?</button></span></div>' + (FB.can("manageCustomers") ? '<button class="btn" data-a="new">' + FB.icon("user-plus", "icon-s") + "Dar de alta un cliente</button>" : "") :
        '<span class="badge">' + FB.icon("search", "icon-l") + '</span><div class="t-section">No hay clientes ' + (filt.length ? filt.join(" y ") : "así") + (S.query ? " con «" + FB.esc(S.query) + "»" : "") + '</div><button class="btn" data-clear>Sacar el filtro</button>') + "</div></td></tr>";
      var cl = FB.$("[data-clear]", tb); if (cl) cl.addEventListener("click", function () { S.top = S.chip = null; S.withBalance = false; S.query = ""; FB.$("#cu-q").value = ""; render(); });
      FB.$(".list-foot").textContent = ""; return;
    }
    tb.innerHTML = rows.map(function (c) {
      return '<tr data-row data-id="' + c.id + '"' + (c.inactive ? ' class="muted"' : "") + "><td><b>" + FB.esc(c.name) + "</b>" + (c.inactive ? ' <span class="pill outline">Dado de baja</span>' : "") + (canSeeDocs() && c.doc ? '<span class="t-detail">' + c.doc + "</span>" : "") + "</td>" +
        '<td class="nowrap">' + (c.phone || '<span style="color:var(--text-3)">Sin teléfono</span>') + "</td>" +
        '<td class="num nowrap">' + balance(c) + "</td>" +
        '<td class="nowrap">' + (c.late ? '<span class="pill error">' + FB.icon("clock", "icon-s") + "Atrasado " + c.late + " días</span>" : "") + "</td>" +
        '<td class="nowrap" style="text-align:right;width:1%">' + (canCollect() && c.debt ? '<button class="btn sm btn-soft" data-collect>' + FB.icon("banknote", "icon-s") + "Cobrar</button>" : "") + "</td></tr>";
    }).join("");
    var tot = rows.length;
    FB.$(".list-foot").innerHTML = "<span>" + tot + (tot === 1 ? " cliente" : " clientes") + "</span>" + (S.chip === "inactive" ? "" : '<button class="help-q" data-help="De la A a la Z. Los dados de baja no se ven: están en su filtro." data-help-title="Qué se ve" aria-label="Qué se ve">?</button>');
    FB.$$("tr[data-row]", tb).forEach(function (tr) {
      tr.addEventListener("click", function (e) { if (e.target.closest("[data-collect]")) return; C.open(tr.dataset.id); });
      var b = FB.$("[data-collect]", tr); if (b) b.addEventListener("click", function () { C.collect(C.get(tr.dataset.id), render); });
    });
    markKeys();
  }
  // el atajo de «Cobrar» es del renglón elegido con ↑ ↓
  function markKeys() {
    var m = FB.marked();
    FB.$$("#cu-table [data-collect]").forEach(function (b) { var on = m && m.contains(b); if (on) b.setAttribute("data-key", "C"); else b.removeAttribute("data-key"); });
    FB.decorate(FB.$("#cu-table"));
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
    var body = FB.h('<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px 16px">' +
      '<div class="field" style="grid-column:1/-1"><label for="nc-name">Nombre</label><input id="nc-name" class="input" placeholder="Como lo conocen en el mostrador" autocomplete="off"><div class="error-text" hidden></div><div data-dup-name></div></div>' +
      '<div class="field"><label for="nc-phone">Teléfono <span class="optional">(opcional)</span></label><input id="nc-phone" class="input" inputmode="tel" placeholder="11 5555-0000"><div class="error-text" hidden></div><div data-dup-phone></div></div>' +
      '<div class="field"><label for="nc-doc">DNI o CUIT <span class="optional">(opcional)</span></label><input id="nc-doc" class="input num" inputmode="numeric" placeholder="Solo números"><div class="help" data-doc-help>El CUIT se comprueba mientras lo tipeás.</div><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="nc-iva">Condición frente al IVA <span class="optional">(opcional)</span></label><select id="nc-iva" class="select"><option value="">Sin elegir</option><option>Consumidor final</option><option>Monotributista</option><option>Responsable inscripto</option><option>Exento</option></select></div>' +
      '<div class="field"><label for="nc-biz">Razón social <span class="optional">(opcional)</span></label><input id="nc-biz" class="input" autocomplete="off"></div>' +
      '<div class="field"><label for="nc-addr">Domicilio <span class="optional">(opcional)</span></label><input id="nc-addr" class="input" autocomplete="off"></div>' +
      '<div class="field"><label for="nc-mail">Correo <span class="optional">(opcional)</span></label><input id="nc-mail" class="input" inputmode="email" autocomplete="off"><div class="error-text" hidden></div></div>' +
      '<div class="field" style="grid-column:1/-1"><label for="nc-note">Nota <span class="optional">(opcional)</span></label><input id="nc-note" class="input" placeholder="Lo que conviene saber al atenderlo" autocomplete="off"></div>' +
      '<div class="t-detail" style="grid-column:1/-1">Nace sin cuenta corriente: se habilita en su ficha, con el límite y el descuento.</div></div>');
    var d = FB.dialog({ size: "lg", icon: "user-plus", title: "Dar de alta un cliente", subtitle: "Solo el nombre es obligatorio; lo demás se completa cuando quieras", body: body, focus: "#nc-name",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok"><span>Dar de alta</span><span class="hint">Enter</span></button>' });
    var $ = function (s) { return FB.$(s, d.el); };
    function err(inp, t) { var e = inp.parentNode.querySelector(".error-text"); inp.classList.toggle("is-invalid", !!t); e.hidden = !t; e.innerHTML = t ? FB.icon("circle-alert", "icon-s") + t : ""; }
    function dup(box, c, what) {
      box.innerHTML = c ? '<div class="notice urgent" style="margin-top:6px;padding:8px 12px">' + FB.icon("users", "icon-s") + '<span class="grow" style="font-size:14px">Ya hay un cliente con ' + what + ": <b>" + FB.esc(c.name) + "</b>" + (c.phone ? " · " + c.phone : "") + (c.inactive ? " (dado de baja)" : "") + '. Si es otro, seguí: se pueden llamar igual.</span><a href="../customer/index.html?c=' + c.id + '" class="btn sm btn-plain">Ver su ficha</a></div>' : "";
    }
    var tidy = function (s) { return C.norm(s).replace(/\s+/g, ""); };
    $("#nc-name").addEventListener("input", function () { err(this, ""); var v = tidy(this.value); dup($("[data-dup-name]"), v.length > 3 ? C.all.filter(function (c) { return tidy(c.name) === v; })[0] : null, "ese nombre"); });
    $("#nc-phone").addEventListener("input", function () { err(this, ""); var v = this.value.replace(/\D/g, ""); dup($("[data-dup-phone]"), v.length >= 8 ? C.all.filter(function (c) { return c.phone.replace(/\D/g, "") === v; })[0] : null, "ese teléfono"); });
    $("#nc-doc").addEventListener("input", function () { checkDoc(false); });
    function checkDoc(final) {
      var inp = $("#nc-doc"), v = inp.value.replace(/[\s.-]/g, ""), help = $("[data-doc-help]");
      err(inp, ""); help.hidden = false; help.textContent = "El CUIT se comprueba mientras lo tipeás.";
      if (!v) return true;
      if (/\D/.test(v)) { err(inp, "Solo números: un DNI no lleva letras, y el CUIT son 11 números."); help.hidden = true; return false; }
      if (v.length === 11) {
        if (!cuitOk(v)) { err(inp, "Ese CUIT no existe: el último número no corresponde a los otros diez. Revisalo en la constancia."); help.hidden = true; return false; }
        var other = C.all.filter(function (c) { return c.doc.replace(/\D/g, "") === v; })[0];
        if (other) { err(inp, "Ese CUIT ya es de <a href=\"../customer/index.html?c=" + other.id + "\">" + FB.esc(other.name) + "</a>" + (other.inactive ? " (dado de baja)" : "") + ": no se puede repetir."); help.hidden = true; return false; }
        help.innerHTML = FB.icon("circle-check", "icon-s") + " CUIT válido"; return true;
      }
      if (v.length > 8 || (final && v.length < 7)) { err(inp, v.length > 8 ? "Tiene " + v.length + " números: un DNI tiene 7 u 8 y un CUIT, 11." : "Un DNI tiene 7 u 8 números."); help.hidden = true; return false; }
      help.textContent = v.length >= 7 ? "DNI" : "El CUIT se comprueba mientras lo tipeás."; return true;
    }
    function save() {
      var bad = false, name = $("#nc-name"), mail = $("#nc-mail"), ph = $("#nc-phone");
      if (!name.value.trim()) { err(name, "Falta el nombre: es lo único obligatorio."); bad = true; }
      var pd = ph.value.replace(/\D/g, ""); if (pd && pd.length < 8) { err(ph, "No parece un teléfono: va con el código de área, por ejemplo 11 5555-0142."); bad = true; }
      if (!checkDoc(true)) bad = true;
      if (mail.value.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value.trim())) { err(mail, "Ese correo no está completo: falta algo como nombre@dominio.com."); bad = true; } else err(mail, "");
      if (bad) { var f = FB.$(".is-invalid", d.el); if (f) f.focus(); return; }
      var ok = $('[data-a="ok"]');
      FB.busy(ok, 400, null, function () {
        var c = { id: "nuevo", name: name.value.trim(), phone: ph.value.trim(), doc: $("#nc-doc").value.trim() ? ($("#nc-doc").value.replace(/\D/g, "").length === 11 ? "CUIT " : "DNI ") + $("#nc-doc").value.trim() : "", account: false, unpaid: [], debt: 0, credit: 0, late: 0, aging: [0, 0, 0] };
        C.all.push(c); d.close("ok"); render();
        FB.toast("Diste de alta a " + c.name, { ok: true, action: { label: "Abrir la ficha", key: "F", fn: function () { C.open("rq"); } } });
      });
    }
    $('[data-a="ok"]').addEventListener("click", save);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.altKey && e.target.tagName !== "BUTTON" && e.target.tagName !== "A") { e.preventDefault(); save(); } });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; C = window.CUSTOMERS;
    var q = FB.$("#cu-q");
    q.placeholder = canSeeDocs() ? "Nombre, teléfono o CUIT" : "Nombre o teléfono";
    q.addEventListener("input", function () { S.query = q.value; render(); });
    if (!FB.can("manageCustomers")) { var nb = FB.$('[data-a="new"]'); if (nb) nb.remove(); }
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-a]"); if (!b || b.closest(".dialog")) return;
      if (b.dataset.a === "new") newCustomer();
      if (b.dataset.a === "remember") location.href = "../to-remember/index.html";
    });
    FB.list(FB.$("#cu-table"), { rows: "tr[data-row]", input: q, onEnter: function (tr) { C.open(tr.dataset.id); } });
    var prev = FB.onMark; FB.onMark = function (el, ctx) { if (prev) prev(el, ctx); markKeys(); };
    copyState(); var cp = FB.$("[data-copy]"); cp.innerHTML = copyNotice(); FB.decorate(cp); wireCopy(cp);
    FB.addState({ id: "customers", label: "Clientes", value: MODE, options: [["list", "Con clientes"], ["empty", "Todavía no hay clientes"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("customers", v); location.href = u.toString(); } });
    FB.on(function () { location.reload(); });
    render();
    if (Q.get("open") === "new") setTimeout(newCustomer, 300);
    setTimeout(function () { q.focus(); }, 60);
  });
})();
