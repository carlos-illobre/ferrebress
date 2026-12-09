/* Versión 2 · Recibir mercadería en el celular (11 · pantalla 5). Un paso por vez, con una mano: la foto, de quién es,
   el comprobante, los renglones (uno por vez), escanear y confirmar. Abajo, siempre, cuánto se recibe y el botón para
   seguir. ?step=1…6 abre un paso; ?case=correct corrige la compra C-0312. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty, money = FB2.money;
  var Q = new URLSearchParams(location.search), C = S["case"] || "";
  var costs = FB2.can("Ver costos"), seeDebt = FB2.can("Ver la deuda con proveedores");
  var r = DEP.receipt(FB2.offline() ? "offline" : C, Q.get("o"));
  if (r.correcting) r.lines[1].qty = 10;
  var START = { "new": 1, reading: 1, manual: 1, diff: 3, nothing: 6, fail: 6, correct: 6 };
  var step = +Q.get("step") || START[C] || (Q.get("o") ? 4 : 4), li = Q.get("o") ? 0 : 1, reading = C === "reading", sent = C === "done", failed = false, error = "", supQ = "";
  var STEPS = ["La foto", "De quién es", "El comprobante", "Los renglones", "Escanear", "Confirmar"];
  var F;
  FB2.screen({
    id: "receive-goods", part: "deposit", tab: "receive", icon: "vehicle-truck", title: r.correcting ? "Corregir " + r.correcting.id : "Recibir", back: "receive", noTabs: true, dock: true,
    perm: "Recibir mercadería", permWhat: "recibir mercadería",
    cases: [["new", "De cero"], ["reading", "Leyendo la foto"], ["manual", "Sin IA: a mano"], ["diff", "El total no da"], ["nothing", "Nada para recibir"], ["fail", "Falla al confirmar"], ["done", "Recibida"], ["correct", "Corregir"]],
    dots: function () { return [{ label: r.correcting ? "Dejarla como estaba" : "Descartarla", icon: "delete", danger: true, act: discard }]; },
    render: function (fr) { F = fr; draw(); }
  });
  function draw() {
    if (sent) { F.page.innerHTML = done(); FB2.iconize(F.page); wireDone(); F.dock.innerHTML = '<button class="btn touch primary" data-a="again">' + icon("vehicle-truck", "ic-24") + "Volver a Recibir</button>"; FB2.iconize(F.dock); F.dock.firstChild.onclick = function () { FB2.go("receive"); }; return; }
    if (r.correcting && step < 3) step = 4;
    var s = DEP.sums(r);
    F.page.innerHTML = '<div class="rg-pstep"><div class="rg-pbar">' + STEPS.map(function (x, i) { return '<i class="' + (i + 1 < step ? "on" : i + 1 === step ? "cur" : "") + '"></i>'; }).join("") + '</div><span class="hint">Paso ' + step + " de 6</span><h2>" + STEPS[step - 1] + "</h2></div>" +
      (failed ? '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow">No se pudo. No se movió nada.</span><button class="btn" data-a="retry">Reintentar</button></div>' : "") +
      [p1, p2, p3, p4, p5, p6][step - 1]();
    FB2.iconize(F.page); wire();
    var last = step === 6, inv = r.kind && r.kind.length === 1;
    var label = !last ? "Siguiente" : r.correcting ? "Guardar la corrección" : inv && seeDebt && s.priced ? "Recibir y sumar " + money(s.read != null ? s.read : s.total) : "Recibir " + s.items + (s.items === 1 ? " producto" : " productos");
    F.dock.innerHTML = '<div class="rg-pdock"><span class="hint">' + s.items + " productos · " + s.units + " un." + (s.broken ? " · " + s.broken + " roto" : "") + (inv && seeDebt && s.priced ? " · " + money(s.read != null ? s.read : s.total) : "") + "</span>" +
      '<div class="rg-pdb">' + (step > 1 && !(r.correcting && step === 4) ? '<button class="btn touch" data-a="prev" aria-label="Atrás">' + icon("arrow-left", "ic-24") + "</button>" : "") + '<button class="btn touch' + (step === 1 && !r.photo ? "" : " primary") + '" data-a="next"' + (step === 2 && !r.sid ? " disabled" : "") + ">" + (last ? icon("checkmark-circle", "ic-24") : "") + (step === 1 && !r.photo && !reading ? "Seguir sin foto" : label) + (last ? "" : icon("arrow-right", "ic-24")) + "</button></div></div>";
    FB2.iconize(F.dock);
    var pv = FB2.$("[data-a=prev]", F.dock); if (pv) pv.onclick = function () { step--; if (r.correcting && step === 3) step = 4; draw(); };
    FB2.$("[data-a=next]", F.dock).onclick = function (e) { if (last) confirm(e.currentTarget); else { step = step === 3 && r.correcting ? 4 : step + 1; if (step === 5 && r.correcting) step = 6; draw(); F.page.scrollTop = 0; } };
  }
  function p1() {
    if (reading) return '<div class="rg-pbig"><span class="spin" style="color:var(--brand-80);width:32px;height:32px"></span><b>Leyendo la foto…</b><div class="progress" style="--p:.6;width:100%"><i></i></div><span class="hint">Leyendo los renglones (6 de 9)</span><button class="btn touch" data-a="cancel-read">Cancelar y seguir a mano</button></div>';
    if (r.photo) return '<div class="dp-pcard rg-pphoto"><span class="rg-doc"><i></i><i></i><i></i><i></i><i></i></span><span class="dp-d"><b>' + esc(r.photo) + '</b><span class="hint">' + r.photos + ' fotos · leída</span><span class="dp-tags"><span class="tag ok">' + icon("checkmark-circle") + "Leído</span></span></span></div>" +
      '<button class="btn touch" data-a="more">' + icon("camera", "ic-24") + "Sumar otra foto</button>";
    return (r.noPhoto ? '<div class="msgbar warn">' + icon(r.noPhoto === "offline" ? "cloud-off" : "warning") + '<span class="grow">' + (r.noPhoto === "offline" ? "Sin conexión: se carga a mano." : "Se llegó al tope del mes de la IA: se carga a mano.") + "</span></div>" : "") +
      '<div class="rg-pbig">' + icon("camera", "ic-48") + "<b>Sacale una foto al remito o la factura</b><span class=\"hint\">La IA lee el proveedor, el número y los renglones.</span>" +
      '<button class="btn touch primary" data-a="shoot"' + (r.noPhoto ? " disabled" : "") + ">" + icon("camera", "ic-24") + 'Sacar foto</button><button class="btn touch" data-a="gallery"' + (r.noPhoto ? " disabled" : "") + ">" + icon("image", "ic-24") + "Galería o PDF</button></div>" +
      '<p class="hint" style="text-align:center">O tocá «Siguiente» para seguir sin foto.</p>';
  }
  function p2() {
    if (r.sid) {
      var s = DEP.sup(r.sid), o = r.order ? DEP.order(r.order) : null, other = DEP.ORDERS.filter(function (x) { return x.sid === r.sid && DEP.waiting(x) && x.id !== r.order; });
      return '<div class="p-list"><button class="p-row dp-prow" data-a="sup-change"><span class="avatar">' + DEP.initials(s.name) + '</span><span class="grow"><span class="t1">' + esc(s.name) + '</span><span class="t2">' + (r.photo ? "De la foto" : r.order ? "Del pedido" : "Elegido") + '</span></span><span class="hint">Cambiar</span></button></div>' +
        (o ? '<div class="p-section">Contra el pedido</div><div class="p-list"><div class="p-row dp-prow">' + icon("clipboard-text-ltr") + '<span class="grow"><span class="t1">' + o.id + '</span><span class="t2">' + o.lines.length + ' renglones ya cargados</span></span><button class="btn" data-a="no-order">Sin pedido</button></div></div>'
          : other.length ? '<div class="p-section">Tiene pedidos que esperan</div><div class="p-list">' + other.map(function (x) { return '<button class="p-row dp-prow" data-o="' + x.id + '"><span class="grow"><span class="t1">Contra ' + x.id + '</span><span class="t2">' + x.days + " días</span></span>" + icon("chevron-right", "dp-chev") + "</button>"; }).join("") + "</div>" : "");
    }
    var list = Object.keys(D.SUPPLIERS).filter(function (k) { return k !== "own" && (!supQ || D.norm(D.SUPPLIERS[k].name).indexOf(D.norm(supQ)) >= 0); });
    var exact = supQ && Object.keys(D.SUPPLIERS).some(function (k) { return D.norm(D.SUPPLIERS[k].name) === D.norm(supQ.trim()); });
    return '<div class="input touch">' + icon("search") + '<input id="sup" placeholder="Buscá el proveedor" value="' + esc(supQ) + '"></div>' +
      '<div class="p-list" style="margin-top:12px">' + list.map(function (k) { return '<button class="p-row dp-prow" data-sid="' + k + '"><span class="grow"><span class="t1">' + esc(D.SUPPLIERS[k].name) + "</span></span>" + icon("chevron-right", "dp-chev") + "</button>"; }).join("") + "</div>" +
      (supQ && !exact ? '<button class="btn touch" data-a="new-sup" style="margin-top:12px">' + icon("add", "ic-24") + "Dar de alta «" + esc(supQ.trim()) + "»</button>" : "");
  }
  function p3() {
    var s = DEP.sums(r), inv = r.kind && r.kind.length === 1;
    return '<div class="dp-seg rg-pseg" role="radiogroup">' + [["A", "Fact. A"], ["B", "B"], ["C", "C"], ["remito", "Remito"], ["none", "Nada"]].map(function (k) { return '<button role="radio" aria-checked="' + (r.kind === k[0]) + '" data-kind="' + k[0] + '">' + k[1] + "</button>"; }).join("") + "</div>" +
      (r.kind && r.kind !== "none" ? '<div class="rg-pform"><label class="field"><span class="label">Número</span><span class="input touch"><input id="num" value="' + esc(r.num) + '" inputmode="numeric"></span></label><label class="field"><span class="label">Fecha</span><span class="input touch"><input value="' + r.date + '"></span></label>' +
        (inv ? '<div class="rg-kv"><span>Plazo</span><b>' + (r.terms || DEP.sup(r.sid).terms || 0) + " días</b></div>" : "") + "</div>" : "") +
      (inv && (costs || seeDebt) ? '<div class="p-list rg-pamt">' + [["Neto", s.net], ["IVA 21 %", s.vat], ["Otros imp. y percep.", r.other], ["Descuento al pie", r.discount]].map(function (x) { return '<div class="p-row"><span class="grow">' + x[0] + '</span><b class="num">' + money(x[1]) + "</b></div>"; }).join("") +
        '<div class="p-row"><b class="grow">Total del papel</b><span class="input" style="width:130px"><input id="tot" value="' + (s.read != null ? money(s.read).replace("$ ", "") : "") + '" style="text-align:right;font-weight:700"></span></div></div>' +
        (s.read != null && Math.abs(s.diff) >= 1 ? '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>No da: diferencia ' + money(Math.abs(s.diff)) + ".</b> Se recibe igual.</span></div>" : "") : "") +
      (r.kind === "remito" ? '<p class="hint">No suma a la deuda hasta la factura.</p>' : "");
  }
  function p4() {
    if (!r.lines.length) return '<div class="empty"><div class="art">' + icon("box") + "</div><h3>Sin renglones</h3><p>Sumalos buscando o escaneando.</p></div>" + addBar();
    li = Math.max(0, Math.min(r.lines.length - 1, li));
    var l = r.lines[li], p = l.pid ? DEP.P(l.pid) : null, box = p && p.pack && l.qty % p.pack === 0 && !l.units, stp = box ? p.pack : 1;
    var tags = (l.notOrdered && r.order ? '<span class="tag">No pedido</span>' : "") + (l.review ? '<span class="tag warn">Revisalo</span>' : "") + (l.noProduct ? '<span class="tag">Sin producto</span>' : "") + (l.cust || l.custDesc ? '<span class="tag info">Para ' + esc((l.cust || l.custDesc).split(" ")[0]) + "</span>" : "") + (costs && l.list && l.list !== l.price ? '<span class="tag warn">Lista ' + money(l.list) + "</span>" : "");
    var h = '<div class="rg-pnav"><button class="btn subtle icon" data-a="lprev"' + (li ? "" : " disabled") + ' aria-label="Anterior">' + icon("chevron-left") + '</button><span><b>Renglón ' + (li + 1) + " de " + r.lines.length + '</b></span><button class="btn subtle icon" data-a="lnext"' + (li < r.lines.length - 1 ? "" : " disabled") + ' aria-label="Siguiente">' + icon("chevron-right") + "</button></div>";
    if (!p && !l.noProduct) return h + '<div class="dp-pcard"><b>«' + esc(l.raw) + '»</b><span class="dp-tags"><span class="tag warn">Elegí el producto</span></span><div class="p-list" style="margin-top:8px">' + l.pick.map(function (id) { return '<button class="p-row dp-prow" data-pick="' + id + '"><span class="grow"><span class="t1">' + esc(DEP.P(id).desc) + "</span></span>" + icon("chevron-right", "dp-chev") + "</button>"; }).join("") + '<button class="p-row dp-prow" data-a="as-noprod"><span class="grow"><span class="t1">Dejarlo sin producto</span></span></button></div></div>' + addBar();
    return h + '<div class="dp-pcard rg-pline">' + (p ? D.thumb(p) : "") + '<div class="dp-d"><b>' + esc(p ? p.desc : l.desc) + '</b><span class="dp-tags">' + tags + "</span></div>" +
      (l.ordered != null ? '<div class="rg-kv"><span>Falta del pedido</span><b>' + (box ? l.ordered / p.pack + " cajas" : qty(l.ordered, p ? p.unit : "un.")) + "</b></div>" : "") +
      '<span class="label">Llegó</span><div class="rg-pq"><button class="btn touch icon" data-st="-1" aria-label="Menos">' + icon("subtract", "ic-24") + '</button><input data-q value="' + (box ? l.qty / p.pack : l.qty) + '" inputmode="decimal"><button class="btn touch icon" data-st="1" aria-label="Más">' + icon("add", "ic-24") + "</button></div>" +
      '<span class="hint" style="text-align:center">' + (box ? (l.qty / p.pack === 1 ? "caja" : "cajas") + " = " + l.qty + ' un. · <a href="#" class="dp-link" data-a="units">a unidades</a>' : (p ? esc(p.unit) : "un.") + (p && p.pack ? ' · <a href="#" class="dp-link" data-a="boxes">a cajas</a>' : "")) + "</span>" +
      '<div class="rg-prow2"><label class="field"><span class="label">Roto</span><span class="input touch"><input data-b value="' + (l.broken || 0) + '" inputmode="decimal"></span></label>' + (costs ? '<label class="field"><span class="label">Precio s/IVA</span><span class="input touch"><input data-p value="' + (l.price != null ? money(l.price).replace("$ ", "") : "") + '" inputmode="decimal"></span></label>' : "") + "</div>" +
      (p ? (p.sector ? '<div class="rg-kv"><span>Sector</span><b>' + esc(D.sector(p.sector).name) + "</b></div>" : '<button class="btn touch rg-nosec" data-a="sector">' + icon("location", "ic-24") + "Sin sector: elegirle uno</button>") : "") +
      (l.broken ? '<p class="hint">' + l.broken + " va a Fallados.</p>" : "") + "</div>" + addBar();
  }
  function addBar() { return '<div class="rg-padd"><button class="btn touch" data-a="scan">' + icon("barcode-scanner", "ic-24") + 'Escanear</button><button class="btn touch" data-a="search">' + icon("search", "ic-24") + 'Buscar</button><button class="btn touch icon" data-a="lmore" aria-label="Más">' + icon("more-horizontal", "ic-24") + "</button></div>"; }
  function p5() {
    var withP = r.lines.filter(function (l) { return l.pid; });
    return '<div class="rg-pbig">' + icon("barcode-scanner", "ic-48") + "<b>Escaneá lo que llegó</b><span class=\"hint\">Cada lectura lleva a su renglón y suma 1.</span>" +
      '<button class="btn touch primary" data-a="scan">' + icon("barcode-scanner", "ic-24") + "Escanear</button></div>" +
      '<p class="hint" style="text-align:center">' + withP.length + " productos para confirmar. Se puede saltear.</p>";
  }
  function p6() {
    var s = DEP.sums(r), inv = r.kind && r.kind.length === 1;
    if (r.correcting) { var ch = r.lines.filter(function (l) { return l.qty !== l.was || l.broken !== l.wasBroken; });
      return '<div class="p-list">' + ch.map(function (l) { var d = (l.qty - l.broken) - (l.was - l.wasBroken); return '<div class="p-row"><span class="grow"><span class="t1">' + esc(DEP.P(l.pid).desc) + '</span><span class="t2">Stock ' + (d > 0 ? "+" : "") + d + (seeDebt && l.price ? " · deuda " + (d > 0 ? "+" : "−") + money(Math.abs(d * l.price * 1.21)) : "") + "</span></span></div>"; }).join("") + "</div>" + err(); }
    return (inv && seeDebt && s.priced ? '<div class="dp-pband"><span class="t2">Suma a la deuda con ' + esc(DEP.sup(r.sid).name) + '</span><b class="big">' + money(s.read != null ? s.read : s.total) + "</b></div>" : "") +
      '<div class="p-list">' + row("box", "Se reciben", s.items + " productos · " + s.units + " un.") + (s.broken ? row("wrench", "A Fallados", s.broken) : "") + (s.noProduct ? row("question-circle", "Sin producto", s.noProduct) : "") +
      (r.order ? row("clipboard-text-ltr", "Falta del pedido", s.miss.length ? s.miss.map(function (x) { return x.n + " " + DEP.P(x.pid).desc.split(" ")[0].toLowerCase(); }).join(", ") : "Nada") : "") +
      (r.lines.some(function (l) { return l.cust || l.custDesc; }) ? row("person", "Para clientes", r.lines.filter(function (l) { return l.cust || l.custDesc; }).length) : "") +
      (s.read != null && Math.abs(s.diff) >= 1 ? row("warning", "Diferencia del total", money(Math.abs(s.diff))) : "") + "</div>" + err() +
      (FB2.offline() ? '<p class="hint">Sin conexión: queda en el celular y sale sola al volver.</p>' : "");
  }
  function row(ic, k, v) { return '<div class="p-row">' + icon(ic) + '<span class="grow">' + k + '</span><b class="num">' + esc(String(v)) + "</b></div>"; }
  function err() { return error ? '<div class="msgbar bad" role="alert">' + icon("error-circle") + '<span class="grow">' + error + "</span></div>" : ""; }
  function confirm(btn) {
    var s = DEP.sums(r);
    if (!r.correcting && !s.any) { error = "No hay nada para recibir: cargá cuánto llegó de al menos un producto."; draw(); return; }
    if (s.pick) { error = "Elegí el producto de 1 renglón o dejalo sin producto."; draw(); return; }
    error = "";
    FB2.busy(btn, { label: "Recibiendo…", ms: 1200 }).then(function () {
      if (C === "fail" && !failed) { failed = true; draw(); return; }
      if (FB2.offline()) { FB2.toast("Guardada en el celular: sale sola al volver.", { kind: "info", icon: "cloud-off" }); FB2.go("receive"); return; }
      if (r.correcting) { FB2.toast("Corregida", { kind: "ok" }); FB2.go("purchase", { c: r.correcting.id }); return; }
      sent = true; failed = false; draw();
    });
  }
  function done() {
    var s = DEP.sums(r), who = r.lines.filter(function (l) { return l.cust || l.custDesc; });
    return '<div class="rg-pbig">' + icon("checkmark-circle", "ic-48") + '<b>Recibida: C-0315</b><span class="hint">' + s.units + " un. al stock" + (s.broken ? " · " + s.broken + " a Fallados" : "") + (s.miss.length ? " · " + r.order + " en parte" : "") + "</span></div>" +
      (who.length ? '<div class="p-section">Avisales que llegó</div><div class="p-list">' + who.map(function (l) { var n = l.cust || l.custDesc; return '<div class="p-row"><span class="grow"><span class="t1">' + esc(n) + '</span><span class="t2">' + esc(l.pid ? DEP.P(l.pid).desc : l.desc) + '</span></span><button class="btn" data-wa="' + esc(n) + '">' + icon("chat") + "Avisar</button></div>"; }).join("") + "</div>" : "");
  }
  function wireDone() { FB2.$$("[data-wa]").forEach(function (b) { b.onclick = function () { b.disabled = true; b.textContent = "Avisado"; FB2.toast("WhatsApp abierto", { kind: "ok" }); }; }); }
  function wire() {
    var a = function (n, fn) { FB2.$$("[data-a=" + n + "]", F.page).forEach(function (b) { b.onclick = fn; }); };
    a("retry", function () { confirm(this); });
    a("cancel-read", function () { reading = false; draw(); });
    a("shoot", function () { reading = true; draw(); setTimeout(function () { if (!reading) return; reading = false; var n = DEP.receipt("", null); for (var k in n) r[k] = n[k]; draw(); }, 2000); });
    a("gallery", function () { FB2.toast("Elegí la foto o el PDF", { kind: "info" }); });
    a("more", function () { r.photos++; draw(); FB2.toast("Foto sumada", { kind: "ok" }); });
    a("sup-change", function () { r.sid = null; r.order = null; draw(); });
    a("no-order", function () { var w = r.order; r.order = null; draw(); FB2.toast("Sin pedido", { undo: function () { r.order = w; draw(); } }); });
    a("new-sup", function () { D.SUPPLIERS["new"] = { id: "new", name: supQ.trim(), terms: 0 }; r.sid = "new"; draw(); FB2.toast("Proveedor dado de alta", { kind: "ok" }); });
    FB2.$$("[data-sid]", F.page).forEach(function (b) { b.onclick = function () { r.sid = b.dataset.sid; draw(); }; });
    FB2.$$("[data-o]", F.page).forEach(function (b) { b.onclick = function () { var n = DEP.receipt("", b.dataset.o); r.order = n.order; r.lines = n.lines.concat(r.lines); draw(); }; });
    var si = FB2.$("#sup"); if (si) si.oninput = function () { supQ = si.value; draw(); var n = FB2.$("#sup"); n.focus(); n.setSelectionRange(supQ.length, supQ.length); };
    FB2.$$("[data-kind]", F.page).forEach(function (b) { b.onclick = function () { r.kind = b.dataset.kind; draw(); }; });
    var ni = FB2.$("#num"); if (ni) ni.onchange = function () { r.num = ni.value; };
    var ti = FB2.$("#tot"); if (ti) ti.onchange = function () { var v = +ti.value.replace(/\./g, "").replace(",", "."); r.read = isNaN(v) ? null : v; draw(); };
    a("lprev", function () { li--; draw(); }); a("lnext", function () { li++; draw(); });
    var l = r.lines[li], p = l && l.pid ? DEP.P(l.pid) : null;
    if (l) {
      var stp = p && p.pack && l.qty % p.pack === 0 && !l.units ? p.pack : 1;
      FB2.$$("[data-st]", F.page).forEach(function (b) { b.onclick = function () { l.qty = Math.max(0, l.qty + (+b.dataset.st) * stp); draw(); }; });
      var qi = FB2.$("[data-q]"); if (qi) qi.onchange = function () { var v = +qi.value.replace(",", "."); if (isNaN(v) || v < 0 || (stp > 1 || (p && p.unit === "un.")) && v % 1) { FB2.toast("Enteras", { kind: "warn" }); return; } l.qty = v * stp; draw(); };
      var bi = FB2.$("[data-b]"); if (bi) bi.onchange = function () { var v = +bi.value || 0; if (v > l.qty) { FB2.toast("Más que lo que llegó", { kind: "warn" }); bi.value = l.broken; return; } l.broken = v; draw(); };
      var pi = FB2.$("[data-p]"); if (pi) pi.onchange = function () { l.price = +pi.value.replace(/\./g, "").replace(",", ".") || null; draw(); };
      FB2.$$("[data-pick]", F.page).forEach(function (b) { b.onclick = function () { l.pid = b.dataset.pick; delete l.pick; draw(); }; });
      a("as-noprod", function () { l.noProduct = true; l.desc = l.raw; delete l.pick; draw(); });
      a("units", function (e) { e.preventDefault(); l.units = true; draw(); });
      a("boxes", function (e) { e.preventDefault(); l.units = false; l.qty = Math.max(p.pack, Math.round(l.qty / p.pack) * p.pack); draw(); });
      a("sector", function () { FB2.menu(null, D.SECTORS.map(function (s) { return { label: s.name, icon: "location", act: function () { p.sector = s.id; draw(); FB2.toast("Sector elegido", { undo: function () { p.sector = null; draw(); } }); } }; })); });
      a("lmore", function () {
        FB2.menu(null, [{ label: "Sumar uno sin producto", icon: "add-circle", act: noProduct }].concat(l.noProduct ? [{ label: "Es de un pedido de cliente…", icon: "person", act: function () { FB2.menu(null, DEP.CUST_DESC.map(function (c) { return { label: c.who + ": " + c.what, icon: "person", act: function () { l.custDesc = c.who; draw(); } }; })); } }] : [],
          [{ label: "Quitar este renglón", icon: "delete", danger: true, act: function () { var i = li, x = r.lines.splice(i, 1)[0]; draw(); FB2.toast("Quitado", { undo: function () { r.lines.splice(i, 0, x); li = i; draw(); } }); } }]));
      });
    } else a("lmore", function () { noProduct(); });
    a("scan", scan);
    a("search", function () {
      var L = FB2.sheet({ title: "Sumar un renglón", body: '<div class="input touch">' + icon("search") + '<input id="sq" placeholder="Nombre, marca o código"></div><div class="p-list" id="sr" style="margin-top:12px"></div>' });
      var q = L.el.querySelector("#sq"), out = L.el.querySelector("#sr");
      q.oninput = function () { out.innerHTML = D.search(q.value, D.PRODUCTS).slice(0, 6).map(function (x) { return '<button class="p-row dp-prow" data-id="' + x.id + '"><span class="grow"><span class="t1">' + esc(x.desc) + "</span></span></button>"; }).join(""); FB2.$$("[data-id]", out).forEach(function (b) { b.onclick = function () { L.close(true); add(b.dataset.id); }; }); };
    });
  }
  function add(id, scan) {
    var i = -1; r.lines.forEach(function (l, k) { if (l.pid === id) i = k; });
    if (i >= 0) { if (scan) r.lines[i].qty++; li = i; } else { var p = DEP.P(id), sp = (p.s || []).filter(function (e) { return e.sid === r.sid; })[0]; r.lines.push({ pid: id, qty: 1, broken: 0, price: sp ? Math.round(sp.cost) : null, notOrdered: !!r.order }); li = r.lines.length - 1; }
    if (step !== 4) step = 4; draw();
  }
  function scan() {
    FB2.scanner({ purpose: "los renglones", continuous: true, modes: [["one", "De a uno"], ["run", "De corrido"]], samples: [["7790001000260", "Canilla"], ["7790001000239", "Cerradura"], ["7790001000017", "Martillo (no estaba)"], ["7799999000001", "Un código que no es de nada"]],
      onRead: function (c) { var p = D.BARCODES[c]; if (p) { add(p.id, true); FB2.toast(p.desc.split(" ").slice(0, 3).join(" ") + ": +1", { kind: "ok", ms: 1200 }); } else FB2.toast("No es de ningún producto", { kind: "warn", action: { label: "Sin producto", act: noProduct } }); } });
  }
  function noProduct() {
    var L = FB2.sheet({ title: "Sin producto", body: '<div style="display:grid;gap:12px"><label class="field"><span class="label">Descripción</span><span class="input touch"><input id="d" placeholder="Como viene en el papel"></span></label><label class="field"><span class="label">Cantidad</span><span class="input touch"><input id="q" value="1" inputmode="decimal"></span></label>' +
      '<span class="label">¿De un pedido de cliente?</span>' + DEP.CUST_DESC.map(function (c, i) { return '<label class="rg-radio"><input type="radio" name="w" value="' + i + '"><span><b>' + esc(c.who) + "</b><br>" + esc(c.what) + "</span></label>"; }).join("") + '<label class="rg-radio"><input type="radio" name="w" value="" checked><span>De ninguno</span></label></div>',
      foot: '<button class="btn touch primary" data-a="ok">Sumar</button>' });
    L.el.querySelector("[data-a=ok]").onclick = function () { var d = L.el.querySelector("#d").value.trim(); if (!d) { L.el.querySelector("#d").closest(".input").classList.add("invalid"); return; } var w = L.el.querySelector("[name=w]:checked").value;
      r.lines.push({ noProduct: true, desc: d, qty: +L.el.querySelector("#q").value || 1, broken: 0, price: null, custDesc: w ? DEP.CUST_DESC[+w].who : null }); li = r.lines.length - 1; step = 4; L.close(true); draw(); };
  }
  function discard() { if (r.correcting) { FB2.go("purchase", { c: r.correcting.id }); return; } FB2.confirm({ title: "¿Descartarla?", text: "Se borra lo cargado. No se movió nada.", ok: "Descartar", danger: true }).then(function (ok) { if (ok) FB2.go("receive"); }); }
})();
