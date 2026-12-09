/* Versión 2 · Lo que se abre encima en Clientes (13), en los dos dispositivos:
     FB2.newCustomer({ quick, onSaved(c) })   Dar de alta un cliente (pantalla 3): el alta completa o la rápida.
     FB2.accountStatement(c)                  El resumen de cuenta (pantalla 5), con el PDF y WhatsApp.
     FB2.mergeCustomers(c, onDone)            Unir dos clientes (pantalla 7).
     FB2.remind(c)                            «Recordar»: WhatsApp con el mensaje armado y el resumen (R9.4).
   Necesita sales-records.js. Teclado (computadora): Enter guarda; Esc cierra sin guardar. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, DEV = FB2.device, money = FB2.money, icon = FB2.icon, esc = FB2.esc, big = DEV === "desktop";
  function norm(s) { return D.norm(String(s || "")).replace(/[^a-z0-9]/g, ""); }
  function field(id, label, o) {
    o = o || {};
    return '<div class="field"' + (o.span ? ' style="grid-column:1/-1"' : "") + '><label for="' + id + '">' + label + (o.req ? ' <span style="color:var(--bad)">*</span>' : "") + "</label>" +
      (o.select ? '<div class="input' + (big ? "" : " touch") + '"><select id="' + id + '">' + o.select.map(function (x) { return "<option>" + x + "</option>"; }).join("") + "</select></div>"
        : '<div class="input' + (big ? "" : " touch") + '"><input id="' + id + '" ' + (o.attrs || "") + ' placeholder="' + esc(o.ph || "") + '" value="' + esc(o.value || "") + '"></div>') +
      (o.hint && big ? '<span class="hint">' + o.hint + "</span>" : "") + '<span class="err" data-err="' + id + '" hidden></span></div>';
  }

  /* ---------------- Dar de alta (13 · pantalla 3) ---------------- */
  function newCustomer(o) {
    o = o || {};
    var quick = !!o.quick, more = false, ignored = {};
    var l = FB2.sheet({ title: quick ? "Cliente nuevo" : "Dar de alta un cliente", full: !big && !quick, back: !big && !quick, body: "", foot: (big ? '<button class="btn" data-close>Cancelar</button>' : "") + '<button class="btn primary" data-a="save">' + icon("person-add") + "Guardar</button>" });
    function render() {
      var html = '<div style="display:grid;gap:14px">' + (big ? '<p class="muted">' + (quick ? "Nombre y teléfono, sin salir de la venta. Lo demás se completa en la ficha." : "Solo el nombre es obligatorio. Lo demás se puede completar después, en su ficha.") + "</p>" : "") +
        '<div class="nc-dup"></div><div style="display:grid;grid-template-columns:' + (big ? "1fr 1fr" : "1fr") + ';gap:12px">' +
        field("nc-name", "Nombre", { req: true, ph: "Como lo conocés en el local", span: big }) + field("nc-phone", "Teléfono", { ph: "11 5555-0000", attrs: 'inputmode="tel"', hint: "Para mandarle la factura, el recibo y los recordatorios" });
      if (!quick) {
        html += field("nc-doc", "DNI o CUIT", { ph: "20-12345678-3", attrs: 'inputmode="numeric"', hint: "Con CUIT se traen los datos del padrón" }) +
          (more || big ? field("nc-iva", "Condición frente al IVA", { select: ["Consumidor final", "Monotributista", "Responsable inscripto", "Exento"] }) + field("nc-razon", "Razón social", { ph: "Si es una empresa" }) +
            field("nc-addr", "Domicilio", { ph: "Calle, número y localidad", span: big }) + field("nc-mail", "Correo", { ph: "nombre@ejemplo.com", attrs: 'type="email"' }) + field("nc-note", "Nota", { ph: "Por ejemplo: paga los viernes" }) : "") ;
      }
      html += "</div>" + (!quick && !big && !more ? '<button class="btn subtle" data-a="more">' + icon("add") + "Más datos</button>" : "") +
        (!FB2.netOk() && !quick ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow">El alta completa necesita conexión.</span></div>' : "") + "</div>";
      l.body.innerHTML = html; FB2.iconize(l.body);
      var m = l.body.querySelector("[data-a=more]"); if (m) m.onclick = function () { more = true; render(); };
      ["#nc-name", "#nc-phone"].forEach(function (s) { var i = l.body.querySelector(s); i.addEventListener("input", dup); i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); save(); } }); });
      var doc = l.body.querySelector("#nc-doc"); if (doc) doc.addEventListener("change", checkDoc);
    }
    /* Ya hay un cliente con ese nombre o ese teléfono (R3.2, R2.2) */
    function dup() {
      var n = norm(l.body.querySelector("#nc-name").value), t = norm(l.body.querySelector("#nc-phone").value), box = l.body.querySelector(".nc-dup");
      var hit = DE.CUSTOMERS.filter(function (c) { return !ignored[c.id] && ((n.length > 4 && norm(c.name) === n) || (t.length >= 8 && norm(c.phone) === t)); })[0];
      if (!hit) { box.innerHTML = ""; return; }
      var bal = DE.balance(hit);
      box.innerHTML = '<div class="msgbar warn">' + icon("people") + '<span class="grow"><b>Ya hay un cliente con ese ' + (t.length >= 8 && norm(hit.phone) === t ? "teléfono" : "nombre") + ":</b> " + esc(hit.name) + " · " + esc(hit.phone || "sin teléfono") + " · " + bal.label + "</span>" +
        '<button class="btn" data-a="use">' + (quick ? "Usar este" : "Abrir su ficha") + '</button><button class="btn subtle" data-a="other">Es otro</button></div>';
      FB2.iconize(box);
      box.querySelector("[data-a=use]").onclick = function () { l.close(true); if (quick) { if (o.onSaved) o.onSaved(hit); } else FB2.go("customer", { c: hit.id }); };
      box.querySelector("[data-a=other]").onclick = function () { ignored[hit.id] = true; box.innerHTML = ""; };
    }
    function checkDoc() {
      var i = l.body.querySelector("#nc-doc"), v = i.value.replace(/\D/g, ""), e = l.body.querySelector('[data-err="nc-doc"]');
      e.hidden = true; i.closest(".input").classList.remove("invalid");
      if (v.length === 11) {
        if (v === "30111111118") { e.hidden = false; e.innerHTML = icon("error-circle") + "Ese CUIT ya es de Obras del Oeste SRL: un CUIT no se repite."; i.closest(".input").classList.add("invalid"); return; }
        if (v.slice(-1) === "0") { e.hidden = false; e.innerHTML = icon("error-circle") + "Ese CUIT no vale: revisá el último número."; i.closest(".input").classList.add("invalid"); return; }
        FB2.toast("Del padrón: Responsable inscripto. Se completó la razón social.", { kind: "info", icon: "info" });
        var r = l.body.querySelector("#nc-razon"); if (r) r.value = "Ferretería Industrial Sur S. R. L."; var iv = l.body.querySelector("#nc-iva"); if (iv) iv.value = "Responsable inscripto";
      }
    }
    function save() {
      var name = l.body.querySelector("#nc-name"), e = l.body.querySelector('[data-err="nc-name"]');
      if (!name.value.trim()) { e.hidden = false; e.innerHTML = icon("error-circle") + "Poné el nombre: es lo único obligatorio."; name.closest(".input").classList.add("invalid"); name.focus(); return; }
      if (!quick && !FB2.netOk()) { FB2.toast("Sin conexión: el alta completa espera a que vuelva.", { kind: "warn" }); return; }
      var c = { id: "new", name: name.value.trim(), phone: l.body.querySelector("#nc-phone").value.trim(), debt: 0, credit: 0, unpaid: [] };
      l.close(true);
      FB2.toast("Cliente guardado: " + esc(c.name) + "." + (FB2.netOk() ? "" : " Sale cuando vuelva la conexión."), {});
      if (o.onSaved) o.onSaved(c);
    }
    l.el.querySelector("[data-a=save]").onclick = save;
    render();
    setTimeout(function () { if (big) l.body.querySelector("#nc-name").focus(); }, 60);
    return l;
  }

  /* ---------------- El resumen de cuenta (13 · pantalla 5, R9) ---------------- */
  function accountStatement(c) {
    var from = c.zeroAt || "01/11", to = "08/12", phone = c.phone || "";
    var l = FB2.sheet({ title: "Resumen de cuenta", wide: true, full: !big, back: !big, body: "", foot: "" });
    var foot = FB2.h('<footer class="sheet-f"></footer>'); l.el.appendChild(foot);
    function render() {
      var unpaid = c.unpaid, pays = c.payments.filter(function (p) { return !p.annulled; });
      var html = '<div style="display:grid;gap:14px">' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' + field("as-from", "Desde", { value: from, attrs: 'inputmode="numeric"', hint: "De arranque, la última vez que la cuenta quedó en cero" }) + field("as-to", "Hasta", { value: to, attrs: 'inputmode="numeric"' }) + "</div>" +
        '<div class="pdf"><div style="display:flex;justify-content:space-between;align-items:center"><h4>' + esc(D.BUSINESS.name) + ' · Resumen de cuenta</h4><span class="hint">' + from + " al " + to + "</span></div>" +
        '<div class="rc-kv"><span>Cliente</span><b>' + esc(c.name) + '</b></div><div class="rc-kv"><span>Saldo al ' + to + "</span><b>" + DE.balance(c).label + "</b></div>" +
        '<b style="margin-top:6px">Ventas impagas</b>' + (unpaid.length ? unpaid.map(function (u) { return '<div class="rc-kv"><span>' + u.date + " · " + esc(u.inv) + '</span><b class="money">' + money(u.left) + "</b></div>"; }).join("") : '<span class="hint">Ninguna</span>') +
        '<b style="margin-top:6px">Pagos del período</b>' + (pays.length ? pays.map(function (p) { return '<div class="rc-kv"><span>' + p.date + " · " + esc(p.methods) + '</span><b class="money">' + money(p.amount) + "</b></div>"; }).join("") : '<span class="hint">Ninguno</span>') +
        '<span class="hint">' + esc(D.BUSINESS.address) + " · " + D.BUSINESS.phone + "</span></div>" +
        field("as-phone", "Mandarlo al", { value: phone, attrs: 'inputmode="tel"', ph: "Teléfono", hint: phone ? "El de su ficha; podés tipear otro" : "No tiene teléfono en su ficha: tipeá uno" }) +
        (!FB2.netOk() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow">El resumen necesita conexión.</span></div>' : "") + "</div>";
      l.body.innerHTML = html; FB2.iconize(l.body);
      foot.innerHTML = '<button class="btn" data-a="pdf" data-net>' + icon("document-pdf") + "Ver el PDF</button>" + '<button class="btn primary" data-a="wa" data-net>' + icon("chat") + "Mandar por WhatsApp</button>";
      FB2.iconize(foot);
      foot.querySelector("[data-a=pdf]").onclick = function () { FB2.toast("Se abre el PDF del resumen en otra pestaña.", { kind: "info", icon: "document-pdf" }); };
      foot.querySelector("[data-a=wa]").onclick = function () {
        var t = l.body.querySelector("#as-phone").value.trim();
        if (t.replace(/\D/g, "").length < 8) { var e = l.body.querySelector('[data-err="as-phone"]'); e.hidden = false; e.innerHTML = icon("error-circle") + "Falta un teléfono para mandarlo."; return; }
        DE.whatsapp(t, "Hola " + esc(c.name.split(" ")[0]) + ", te mandamos el resumen de tu cuenta en " + D.BUSINESS.name + " del " + from + " al " + to + ". Saldo: " + money(c.debt) + ".\nEl detalle, en el PDF: ferrebress.example/r/7Fq2", function () { l.close(true); });
      };
    }
    render();
    return l;
  }

  /* ---------------- «Recordar» (13 · R9.4) ---------------- */
  function remind(c) {
    if (!c.phone) { FB2.toast("Le falta el teléfono: cargalo en su ficha para mandarle el recordatorio.", { kind: "warn", action: ["Abrir la ficha", function () { FB2.go("customer", { c: c.id }); }] }); return; }
    DE.whatsapp(c.phone, "Hola " + esc(c.name.split(" ")[0]) + ", ¿cómo estás? Te escribimos de " + D.BUSINESS.name + ". Te queda un saldo de " + money(c.debt) + (c.late ? ", lo más viejo de hace " + c.late + " días" : "") + ".\nEl resumen, acá: ferrebress.example/r/7Fq2\nCualquier cosa, avisanos. ¡Gracias!");
  }

  /* ---------------- Unir dos clientes (13 · pantalla 7, R10.1, R10.2) ---------------- */
  function mergeCustomers(a, onDone) {
    var b = null, keep = a.id, q = "";
    var l = FB2.sheet({ title: "Unir dos clientes", wide: true, full: !big, back: !big, body: "", foot: "" });
    var foot = FB2.h('<footer class="sheet-f"></footer>'); l.el.appendChild(foot);
    function card(c) {
      var bal = DE.balance(c);
      return '<button class="mg-card" role="radio" data-keep="' + c.id + '" aria-checked="' + (keep === c.id) + '"><div style="display:flex;gap:10px;align-items:center"><span class="avatar">' + DE.initials(c.name) + '</span><div style="flex:1;min-width:0"><b>' + esc(c.name) + '</b><div class="hint">' + esc(c.phone || "Sin teléfono") + "</div></div>" + (keep === c.id ? '<span class="tag brand">Queda</span>' : "") + "</div>" +
        '<div class="rc-kv"><span>DNI o CUIT</span><b>' + esc(c.doc || "—") + '</b></div><div class="rc-kv"><span>Domicilio</span><b>' + esc(c.address || "—") + '</b></div><div class="rc-kv"><span>Cuenta corriente</span><b>' + (c.account ? "Habilitada" : "No") + '</b></div><div class="rc-kv"><span>Saldo</span><b class="bal ' + bal.kind + '">' + bal.label + "</b></div></button>";
    }
    function render() {
      var html = '<div style="display:grid;gap:14px">';
      if (!b) {
        html += (big ? '<p class="muted">Buscá el otro cliente: el que está repetido con <b>' + esc(a.name) + "</b>.</p>" : "") + '<div class="input' + (big ? " lg" : " touch") + '">' + icon("search") + '<input id="mg-q" placeholder="Nombre, teléfono o CUIT" value="' + esc(q) + '" autocomplete="off"></div><div class="re-pick">' +
          DE.CUSTOMERS.filter(function (c) { return c.id !== a.id && !c.gone && (!q || D.norm(c.name + " " + c.phone + " " + c.doc).indexOf(D.norm(q)) >= 0); }).slice(0, 6).map(function (c) { var bal = DE.balance(c); return '<button data-b="' + c.id + '"><span class="avatar sm">' + DE.initials(c.name) + '</span><span class="grow"><b>' + esc(c.name) + '</b><span class="hint">' + esc(c.phone || "Sin teléfono") + '</span></span><span class="bal ' + bal.kind + '">' + bal.label + "</span></button>"; }).join("") + "</div>";
      } else {
        var stay = keep === a.id ? a : b, go = keep === a.id ? b : a, nSales = DE.salesOf(go.id).length + 3;
        var fill = ["doc", "address", "iva", "phone"].filter(function (k) { return !stay[k] && go[k]; });
        var debt = a.debt + b.debt, cred = a.credit + b.credit, net = debt - cred;
        html += (big ? '<p class="muted">Elegí cuál queda. Del otro pasan las ventas, los pagos, la deuda, el saldo, los pedidos y los presupuestos.</p>' : "") + '<div class="mg-two">' + card(a) + card(b) + "</div>" +
          '<div class="rc-sec"><h3>Qué pasa de ' + esc(go.name) + "</h3>" + '<div class="rc-kv"><span>Ventas</span><b>' + nSales + '</b></div><div class="rc-kv"><span>Pagos</span><b>' + go.payments.length + '</b></div><div class="rc-kv"><span>Pedidos y presupuestos</span><b>1</b></div>' +
          '<div class="rc-kv"><span>Datos que se completan</span><b>' + (fill.length ? fill.map(function (k) { return { doc: "DNI o CUIT", address: "Domicilio", iva: "IVA", phone: "Teléfono" }[k]; }).join(", ") : "Ninguno") + "</b></div>" +
          '<div class="rc-kv"><span>Queda con</span><b class="bal ' + (net > 0 ? "debt" : net < 0 ? "credit" : "zero") + '">' + (net > 0 ? "Debe " + money(net) : net < 0 ? "A favor " + money(-net) : "Sin saldo") + "</b></div></div>" +
          '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>La unión no se deshace.</b>' + (big ? " Fijate bien cuál queda antes de unir." : "") + "</span></div>";
      }
      html += "</div>";
      l.body.innerHTML = html; FB2.iconize(l.body);
      var qi = l.body.querySelector("#mg-q"); if (qi) { qi.oninput = function () { q = qi.value; var p = qi.selectionStart; render(); var n = l.body.querySelector("#mg-q"); n.focus(); n.setSelectionRange(p, p); }; }
      FB2.$$("[data-b]", l.body).forEach(function (x) { x.onclick = function () { b = DE.customer(x.dataset.b); render(); }; });
      FB2.$$("[data-keep]", l.body).forEach(function (x) { x.onclick = function () { keep = x.dataset.keep; render(); }; });
      var stayName = b ? (keep === a.id ? a : b).name : "";
      foot.innerHTML = (b ? '<button class="btn" data-a="back">Elegir otro</button>' : big ? '<button class="btn" data-a="x">Cancelar</button>' : "") + '<button class="btn primary" data-a="ok" data-net' + (b ? "" : " disabled") + ">" + (b ? "Unir: queda " + esc(stayName) : "Elegí el otro cliente") + "</button>";
      var bk = foot.querySelector("[data-a=back]"); if (bk) bk.onclick = function () { b = null; keep = a.id; render(); };
      var x = foot.querySelector("[data-a=x]"); if (x) x.onclick = l.close;
      foot.querySelector("[data-a=ok]").onclick = function () { FB2.busy(foot.querySelector("[data-a=ok]"), { label: "Uniendo…", ms: 1200 }).then(function () { l.close(true); FB2.toast("Listo: quedó " + esc(stayName) + " con todo lo del otro.", {}); if (onDone) onDone(); }); };
    }
    render();
    setTimeout(function () { var f = big && l.body.querySelector("#mg-q"); if (f) f.focus(); }, 60);
    return l;
  }

  FB2.newCustomer = newCustomer; FB2.accountStatement = accountStatement; FB2.remind = remind; FB2.mergeCustomers = mergeCustomers;
})();
