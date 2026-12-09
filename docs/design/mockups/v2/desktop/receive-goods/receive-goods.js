/* Versión 2 · Recibir mercadería en la computadora (11 · pantalla 5). Los mismos pasos que el celular, en una sola
   pantalla que se baja: la foto, de quién es, el comprobante, los renglones y escanear; el resumen y el botón que dice
   lo que va a pasar quedan siempre a la vista a la derecha. También corrige una compra (?case=correct).
   Letras fijas: Alt + F la foto · Alt + S suma un renglón · Alt + N uno «sin producto» · Alt + E escanea ·
   Alt + C confirma. ↑ ↓ recorren los renglones; Enter pasa de la cantidad al renglón siguiente. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty, money = FB2.money;
  var Q = new URLSearchParams(location.search), C = S["case"] || "";
  var costs = FB2.can("Ver costos"), seeDebt = FB2.can("Ver la deuda con proveedores"), amounts = costs || seeDebt;
  var r = DEP.receipt(FB2.offline() ? "offline" : C, Q.get("o"));
  if (r.correcting) r.lines[1].qty = 10;   // en la maqueta, la corrección ya cambió los pinceles: 12 → 10
  var F, addQ = "", supQ = "", sent = C === "done", failed = false, scanned = {}, reading = C === "reading", error = "";
  var KINDS = [["A", "Factura A"], ["B", "Factura B"], ["C", "Factura C"], ["remito", "Remito"], ["none", "Sin comprobante"]];

  FB2.screen({
    id: "receive-goods", part: "deposit", tab: "receive", icon: r.correcting ? "edit" : "vehicle-truck",
    title: r.correcting ? "Corregir la compra " + r.correcting.id : "Recibir mercadería", perm: "Recibir mercadería", permWhat: "recibir mercadería",
    crumb: "Depósito › Recibir › " + (r.correcting ? "Corregir " + r.correcting.id : "Recibir mercadería"), back: "receive",
    sub: r.correcting ? "Cambiá lo que esté mal y confirmá: antes se ve lo que cambia en el stock y en la deuda." : "Se guarda sola mientras cargás: si te interrumpen, queda a medio cargar en «Recibir».",
    cases: [["new", "De cero, sin foto todavía"], ["reading", "Leyendo la foto"], ["manual", "La IA no se puede usar: a mano"], ["diff", "El total no da"], ["nothing", "Nada para recibir"], ["fail", "Falla al confirmar"], ["done", "Recibida"], ["correct", "Corregir una compra"]],
    dots: function () {
      return [{ label: r.correcting ? "Dejar la compra como estaba" : "Descartarla", icon: "delete", key: "D", danger: true, act: discard }];
    },
    onKey: onKey,
    render: function (fr) { F = fr; build(); }
  });

  function build() {
    F.page.classList.add("noscroll");
    F.page.innerHTML = '<div class="dp"><div class="dp-main scroll-thin rg-main" style="overflow:auto"></div><aside class="dp-side scroll-thin"></aside></div>';
    draw();
  }
  function draw() {
    var m = FB2.$(".dp-main", F.page);
    if (sent) { m.innerHTML = done(); FB2.iconize(m); wireDone(m); side(); return; }
    m.innerHTML = (failed ? '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>No se pudo recibir: el servidor no contestó.</b> No se movió nada y lo cargado sigue acá.</span><button class="btn" data-a="retry">' + icon("arrow-clockwise") + "Reintentar</button></div>" : "") +
      (r.correcting ? '<div class="msgbar info">' + icon("edit") + '<span class="grow"><b>Corrigiendo ' + r.correcting.id + "</b> · recibida por " + esc(r.correcting.by) + " el " + r.correcting.at + ". Lo que había queda guardado.</span></div>" : "") +
      stepPhoto() + stepSupplier() + stepDoc() + stepLines() + stepScan();
    FB2.iconize(m); wire(m); side();
  }
  function head(n, t, ok, extra) { return '<div class="card-h rg-h"><span class="rg-n' + (ok ? " ok" : "") + '">' + (ok ? icon("checkmark") : n) + "</span><h3>" + t + "</h3>" + (extra || "") + "</div>"; }

  /* 1 · La foto (sección 7) */
  function stepPhoto() {
    if (r.correcting) return "";
    var b;
    if (reading) b = '<div class="rg-read"><span class="spin" style="color:var(--brand-80)"></span><div class="grow"><b>Leyendo la foto…</b><div class="progress" style="--p:.6"><i></i></div><span class="hint">Proveedor y número listos · leyendo los renglones (6 de 9)</span></div><button class="btn" data-a="cancel-read">Cancelar y seguir a mano</button></div>';
    else if (r.photo) b = '<div class="rg-photo"><span class="rg-doc" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="rg-doc" aria-hidden="true" style="margin-left:-34px;transform:rotate(4deg)"><i></i><i></i><i></i></span><span class="dp-d"><b>' + esc(r.photo) + '</b><span class="hint">' + r.photos + " fotos del mismo comprobante · leído por la IA: proveedor por el CUIT, número, fecha, importes y " + r.lines.length + ' renglones</span><span class="dp-tags" style="margin-top:4px"><span class="tag ok">' + icon("checkmark-circle") + "Leído</span>" + (r.lines.some(function (l) { return l.review; }) ? '<span class="tag warn">' + icon("eye") + "1 para revisar</span>" : "") + (r.lines.some(function (l) { return l.pick; }) ? '<span class="tag warn">' + icon("question-circle") + "1 sin reconocer</span>" : "") + "</span></span>" +
      '<button class="btn" data-a="more-photo" data-net>' + icon("camera") + "Sumar otra foto</button></div>";
    else b = (r.noPhoto ? '<div class="msgbar warn">' + icon(r.noPhoto === "offline" ? "cloud-off" : "warning") + '<span class="grow">' + (r.noPhoto === "offline" ? "<b>Sin conexión: se carga a mano.</b> La foto la lee la IA y necesita internet. Lo que cargues se guarda en este dispositivo." : "<b>Este mes ya se usó todo lo que se puede gastar en la IA.</b> Se carga a mano; el tope lo cambia un Administrador en Administración.") + "</span></div>" : "") +
      '<div class="rg-pick"><button class="btn" data-key="F" data-a="phone-photo"' + (r.noPhoto ? " disabled" : "") + ">" + icon("phone") + 'Sacar con el celular</button><button class="btn" data-a="file"' + (r.noPhoto ? " disabled" : "") + ">" + icon("arrow-upload") + 'Elegir un archivo (foto o PDF)</button><span class="hint grow">' + (FB2.S.link === "none" ? "Sin celular vinculado, subí la foto como archivo. " : "") + 'La IA lee el proveedor, el número, los importes y los renglones. Se puede seguir sin foto: todo se carga a mano.</span></div>';
    return '<section class="card">' + head(1, "La foto del comprobante", !!r.photo) + '<div class="dp-card-b">' + b + "</div></section>";
  }

  /* 2 · De quién es (R5.1, R7.4) */
  function stepSupplier() {
    var b;
    if (r.sid) {
      var s = DEP.sup(r.sid), o = r.order ? DEP.order(r.order) : null, other = DEP.ORDERS.filter(function (x) { return x.sid === r.sid && DEP.waiting(x) && x.id !== r.order; });
      b = '<div class="rg-sup"><span class="avatar">' + DEP.initials(s.name) + '</span><span class="dp-d"><b>' + esc(s.name) + '</b><span class="hint">' + (r.correcting ? "De la compra" : r.photo ? "Sale de la foto, por su CUIT" : r.order ? "Sale del pedido" : "Elegido de la lista") + " · cobra a " + (s.terms ? s.terms + " días" : "contado") + "</span></span>" + (r.correcting ? "" : '<button class="btn subtle" data-a="sup-change">Cambiar</button>') + "</div>" +
        (o ? '<div class="rg-ord">' + icon("clipboard-text-ltr") + '<span class="dp-d"><b>' + (r.correcting ? "De su pedido " : "Contra el pedido ") + o.id + '</b><span class="hint">Enviado el ' + o.date + " · " + o.lines.length + " renglones" + (r.correcting ? "" : ": lo que falta de cada uno ya está cargado") + "</span></span>" + (r.correcting ? "" : '<button class="btn subtle" data-a="no-order">Recibir sin pedido</button>') + "</div>"
          : other.length ? '<div class="rg-ord warn">' + icon("clipboard-text-ltr") + '<span class="dp-d"><b>' + esc(s.name) + " tiene " + (other.length === 1 ? "un pedido que espera" : other.length + " pedidos que esperan") + ' mercadería</b><span class="hint">Recibir contra uno carga sus renglones</span></span>' + other.map(function (x) { return '<button class="btn" data-a="use-order" data-o="' + x.id + '">Contra ' + x.id + "</button>"; }).join("") + "</div>"
          : '<p class="hint">Sin pedido: los renglones se cargan a mano, buscando o escaneando.</p>');
    } else {
      var list = Object.keys(D.SUPPLIERS).filter(function (k) { return k !== "own" && (!supQ || D.norm(D.SUPPLIERS[k].name).indexOf(D.norm(supQ)) >= 0); });
      var exact = supQ && Object.keys(D.SUPPLIERS).some(function (k) { return D.norm(D.SUPPLIERS[k].name) === D.norm(supQ.trim()); });
      b = '<div class="input lg' + (exact ? "" : "") + '">' + icon("search") + '<input id="sup" placeholder="Buscá el proveedor por su nombre" value="' + esc(supQ) + '" autocomplete="off"></div>' +
        '<div class="po-sups">' + list.slice(0, 6).map(function (k) { var w = DEP.ORDERS.filter(function (x) { return x.sid === k && DEP.waiting(x); }).length; return '<button class="po-sup" data-sid="' + k + '">' + icon("building-retail") + '<span><b>' + esc(D.SUPPLIERS[k].name) + '</b><span class="hint">' + (w ? w + (w === 1 ? " pedido espera" : " pedidos esperan") + " mercadería" : "Sin pedidos que esperen") + "</span></span></button>"; }).join("") + "</div>" +
        (supQ && !exact ? '<button class="btn" data-a="new-sup">' + icon("add") + "Dar de alta «" + esc(supQ.trim()) + "» con solo el nombre</button>" : "") +
        (exact && !list.length ? "" : exact ? '<p class="hint">«' + esc(supQ.trim()) + "» ya existe: elegilo de la lista.</p>" : "");
    }
    return '<section class="card">' + head(2, "De quién es", !!r.sid) + '<div class="dp-card-b">' + b + "</div></section>";
  }

  /* 3 · El comprobante (sección 6) */
  function stepDoc() {
    var s = DEP.sums(r), inv = r.kind && r.kind.length === 1, dup = dupOf();
    var b = '<div class="seg" role="radiogroup" aria-label="Tipo de comprobante">' + KINDS.map(function (k) { return '<button role="radio" aria-checked="' + (r.kind === k[0]) + '" data-kind="' + k[0] + '">' + k[1] + "</button>"; }).join("") + "</div>";
    if (r.kind && r.kind !== "none") {
      b += '<div class="rg-fields"><div class="field"><label for="num">Número</label><div class="input' + (dup ? " invalid" : "") + '">' + icon("number-symbol") + '<input id="num" value="' + esc(r.num) + '" placeholder="0001-00000000"></div>' + (dup ? '<span class="hint" style="color:var(--bad)">Ya está cargado en la compra ' + dup.id + " del " + dup.date + ".</span>" : "") + "</div>" +
        '<div class="field"><label for="dt">Fecha</label><div class="input">' + icon("calendar") + '<input id="dt" value="' + r.date + '"></div></div>' +
        (inv ? '<div class="field"><label>Plazo de pago</label><div class="rg-ro">' + (r.terms || DEP.sup(r.sid).terms || 0) + " días · vence el " + due() + '</div><span class="hint">De la ficha del proveedor</span></div>' : "") + "</div>";
      if (inv && amounts) b += '<div class="rg-amt">' +
        amt("Neto", s.net, "calc") + amt("IVA 21 %", s.vat, "calc") + amt("IVA 10,5 %", 0) + amt("IVA 27 %", 0) + amt("Otros impuestos y percepciones", r.other, "other") + amt("Descuento al pie", r.discount, "disc") +
        '<div class="rg-tot"><span>Total de la factura</span><div class="input">' + icon("money") + '<input id="tot" value="' + (s.read != null ? money(s.read).replace("$ ", "") : "") + '" placeholder="Del papel"></div></div></div>' +
        (s.read != null && Math.abs(s.diff) >= 1 ? '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>El total no da: la factura dice ' + money(s.read) + " y los renglones suman " + money(s.total) + " (diferencia " + money(Math.abs(s.diff)) + ").</b> Revisá los precios o el total. Se puede recibir igual" + (Math.abs(s.diff) > 1000 ? "; pasa el tope de $ 1.000, así que queda en las anomalías." : ".") + "</span></div>" : "");
      else if (r.kind === "remito") b += '<p class="hint">Con remito no suma a la deuda: la compra queda con «Falta la factura» hasta que se le una.</p>';
    } else if (r.kind === "none") b += '<p class="hint">Sin comprobante: no suma a la deuda.</p>';
    return '<section class="card">' + head(3, "El comprobante", !!r.kind && (r.kind === "none" || !!r.num) && !dup) + '<div class="dp-card-b">' + b + "</div></section>";
  }
  function amt(l, v, k) { return '<div class="rg-a"><span>' + l + "</span><b" + (k === "calc" ? ' class="num"' : "") + ">" + (k === "calc" ? money(v) : '<span class="input" style="height:28px"><input data-amt="' + (k || "") + '" value="' + (v ? money(v).replace("$ ", "") : "") + '" placeholder="0"></span>') + "</b></div>"; }
  function due() { var t = r.terms || DEP.sup(r.sid).terms || 0; return t === 60 ? "6/2" : t === 30 ? "4/1" : t === 15 ? "20/12" : "8/12"; }
  function dupOf() { if (!r.num || !r.sid) return null; return DEP.PURCHASES.filter(function (c) { return c.sid === r.sid && !c.cancelled && c !== r.correcting && c.doc.indexOf(r.num) >= 0; })[0]; }

  /* 4 · Los renglones (R5.2 a R5.10, R2.3, R7.4) */
  function stepLines() {
    var cols = "minmax(0,1fr) 64px 150px 64px 118px " + (costs ? "104px " : "") + "32px";
    var b = '<div class="dp-top rg-add" style="position:relative"><div class="input" style="flex:1" data-key="S">' + icon("add") + '<input id="add" placeholder="Sumar un renglón: buscá el producto o escanealo" value="' + esc(addQ) + '" autocomplete="off"></div>' +
      '<button class="btn" data-key="E" data-a="scan">' + icon("barcode-scanner") + 'Escanear</button><button class="btn" data-key="N" data-a="noprod">' + icon("add-circle") + "Sin producto</button>" + drop() + "</div>";
    if (!r.lines.length) b += '<div class="empty" style="padding:24px"><div class="art">' + icon("box") + "</div><h3>Todavía no hay renglones</h3><p>Sacale una foto al comprobante, o sumalos buscando o escaneando.</p></div>";
    else b += '<div class="grid-h" style="grid-template-columns:' + cols + '"><span>Producto</span><span class="r">Falta</span><span>Llegó</span><span>Roto</span><span>Sector</span>' + (costs ? '<span class="r">Precio s/IVA</span>' : "") + "<span></span></div>" +
      r.lines.map(function (l, i) { return line(l, i, cols); }).join("");
    return '<section class="card">' + head(4, "Los renglones", r.lines.length && !r.lines.some(function (l) { return !l.pid && !l.noProduct; }), '<span class="count quiet">' + r.lines.length + "</span>") + b + "</section>";
  }
  function line(l, i, cols) {
    var p = l.pid ? DEP.P(l.pid) : null, tags = "";
    if (l.notOrdered && r.order) tags += '<span class="tag">' + icon("add-circle") + "No pedido</span>";
    if (l.ordered && l.qty > l.ordered) tags += '<span class="tag">' + icon("add-circle") + (l.qty - l.ordered) + " no pedido" + (l.qty - l.ordered > 1 ? "s" : "") + "</span>";
    if (l.review) tags += '<span class="tag warn">' + icon("eye") + "Revisalo</span>";
    if (l.noProduct) tags += '<span class="tag">' + icon("question-circle") + "Sin producto</span>";
    if (l.cust) tags += '<span class="tag info">' + icon("person") + "Para " + esc(l.cust) + "</span>";
    if (l.custDesc) tags += '<span class="tag info">' + icon("person") + "Para " + esc(l.custDesc) + "</span>";
    if (costs && l.list && l.price !== l.list) tags += '<span class="tag warn">' + icon("arrow-trending") + "Lista " + money(l.list) + " · acá " + money(l.price) + "</span>";
    if (costs && r.discount && l.price) tags += '<span class="tag">Con el descuento: ' + money(Math.round(l.price * (1 - r.discount / Math.max(1, DEP.sums(r).net)))) + "</span>";
    if (l.broken) tags += '<span class="tag bad">' + icon("wrench") + l.broken + " a Fallados</span>";
    if (r.correcting && (l.qty !== l.was || l.broken !== l.wasBroken)) tags += '<span class="tag info">' + icon("edit") + "Antes " + l.was + (l.wasBroken ? ", " + l.wasBroken + " roto" + (l.wasBroken > 1 ? "s" : "") : "") + "</span>";
    var d;
    if (!p && !l.noProduct) d = '<span class="dp-d"><b>«' + esc(l.raw) + '»</b><span class="hint">La foto no lo reconoció: elegí cuál es</span><span class="dp-tags"><span class="tag warn">' + icon("question-circle") + "Elegí el producto</span>" + tags + '</span><span class="rg-cands">' + l.pick.map(function (id) { var c = DEP.P(id); return '<button class="btn" data-pick="' + id + '">' + esc(c.desc) + "</button>"; }).join("") + '<button class="btn subtle" data-a="as-noprod">Dejarlo sin producto</button></span></span>';
    else d = '<span class="dp-d"><b>' + esc(p ? p.desc : l.desc) + '</b><span class="hint">' + (p ? esc((p.s.filter(function (e) { return e.sid === r.sid; })[0] || {}).code || p.code || "") + (p.pack ? " · viene de a " + p.pack : "") : "Sin producto: no suma stock") + '</span><span class="dp-tags">' + tags + "</span></span>";
    var box = p && p.pack && l.qty % p.pack === 0 && !l.units, unit = p ? p.unit : "un.";
    var q = '<span class="dp-qty" style="justify-items:start"><span class="stepper"><button data-st="-1" aria-label="Menos">' + icon("subtract") + '</button><input data-q value="' + (box ? l.qty / p.pack : l.qty) + '" inputmode="decimal" aria-label="Llegó"><button data-st="1" aria-label="Más">' + icon("add") + '</button></span><span class="hint">' + (box ? (l.qty / p.pack === 1 ? "caja" : "cajas") + " = " + l.qty + " un. · " + '<a href="#" class="dp-link" data-a="units">a unidades</a>' : esc(unit) + (p && p.pack ? ' · <a href="#" class="dp-link" data-a="boxes">a cajas</a>' : "")) + "</span></span>";
    var sec = p ? (p.sector ? '<span class="hint">' + esc(D.sector(p.sector).name.split(" · ").pop()) + "</span>" : '<button class="btn rg-nosec" data-a="sector">' + icon("location") + "Sin sector</button>") : '<span class="hint">—</span>';
    return '<div class="row dp-row rg-line" data-row data-i="' + i + '" style="grid-template-columns:' + cols + '">' + d +
      '<span class="r num">' + (l.ordered != null ? (p && p.pack && l.ordered % p.pack === 0 ? l.ordered / p.pack + " cj." : qty(l.ordered, unit)) : "—") + "</span>" + q +
      '<span class="input" style="height:32px;width:56px"><input data-b value="' + (l.broken || 0) + '" inputmode="decimal" aria-label="Roto"></span>' + sec +
      (costs ? '<span class="input" style="height:32px"><input data-p value="' + (l.price != null ? money(l.price).replace("$ ", "") : "") + '" placeholder="—" style="text-align:right" aria-label="Precio"></span>' : "") +
      '<button class="dots-btn" data-dots="row" aria-label="Más">' + icon("more-horizontal") + "</button></div>";
  }
  function drop() {
    if (!addQ) return "";
    var bc = D.BARCODES[addQ.trim()], res = bc ? [bc] : D.search(addQ, D.PRODUCTS).slice(0, 5);
    return '<div class="po-drop" style="top:44px">' + (res.length ? res.map(function (p) { return '<button data-addp="' + p.id + '">' + D.thumb(p) + '<span class="dp-d"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand || "") + " · hay " + DEP.stockText(p) + "</span></span>" + icon("add") + "</button>"; }).join("")
      : '<p class="hint" style="padding:8px">Ningún producto con «' + esc(addQ) + '».</p><button data-a="noprod-q">' + icon("add-circle") + '<span class="dp-d"><b>Sumarlo «sin producto»</b><span class="hint">Con esta descripción</span></span></button>') + "</div>";
  }

  /* 5 · Escanear lo que llegó (R5.13) */
  function stepScan() {
    if (r.correcting) return "";
    var withP = r.lines.filter(function (l) { return l.pid; }), n = withP.filter(function (l) { return scanned[l.pid]; }).length;
    return '<section class="card">' + head(5, "Escaneá lo que llegó", withP.length && n === withP.length, '<span class="hint" style="margin-left:8px">' + n + " de " + withP.length + " productos escaneados</span>") +
      '<div class="dp-card-b"><div class="rg-scan">' + icon("barcode-scanner", "ic-32") + '<span class="dp-d"><b>Pasá cada producto por el lector del celular</b><span class="hint">Cada lectura lleva a su renglón y suma 1; si no estaba, lo agrega como «no pedido». Un código que no es de nada ofrece cargarlo «sin producto».</span></span><button class="btn" data-a="scan">Escanear (Alt + E)</button></div></div></section>';
  }

  /* El resumen, siempre a la vista (R5.11, R5.16, R6.4) */
  function side() {
    var s = DEP.sums(r), el = FB2.$(".dp-side", F.page), inv = r.kind && r.kind.length === 1;
    if (sent) { el.innerHTML = '<div class="coach">' + icon("lightbulb") + "<b>Lo que sigue</b><p>Lo que llegó roto ya está en Fallados para reclamárselo al proveedor. Lo que faltó del pedido sigue esperando: se recibe contra el mismo pedido cuando llegue.</p></div>"; FB2.iconize(el); return; }
    var label = r.correcting ? "Guardar la corrección" : inv && seeDebt && s.priced ? "Recibir · suma " + money(s.read != null ? s.read : s.total) + " a la deuda" : "Recibir " + s.items + (s.items === 1 ? " producto" : " productos");
    var changes = r.correcting ? r.lines.filter(function (l) { return l.qty !== l.was || l.broken !== l.wasBroken; }) : [];
    el.innerHTML = '<section class="card rg-sum"><div class="card-h">' + icon("clipboard-task") + "<h3>" + (r.correcting ? "Lo que cambia" : "Al confirmar") + "</h3></div>" + '<div class="dp-card-b">' +
      (r.correcting ? (changes.length ? '<div class="dp-tl">' + changes.map(function (l) { var p = DEP.P(l.pid), d = (l.qty - l.broken) - (l.was - l.wasBroken); return "<div>" + icon(d < 0 ? "arrow-down" : "arrow-up") + "<span><b>" + esc(p.desc) + '</b><span class="hint">Stock ' + (d > 0 ? "+" : "") + d + " (hay " + p.stock + ", queda " + (p.stock + d) + ")" + (seeDebt && l.price ? " · deuda " + (d > 0 ? "+" : "−") + money(Math.abs(d * l.price * 1.21)) : "") + "</span></span></div>"; }).join("") + "</div>" : '<p class="hint">Todavía no cambiaste nada.</p>')
      : '<dl class="kv">' + kv("Se reciben", s.items + (s.items === 1 ? " producto" : " productos") + " · " + s.units + " un.") + (s.broken ? kv("A Fallados", s.broken + " roto" + (s.broken > 1 ? "s" : ""), "bad") : "") + (s.noProduct ? kv("Sin producto", s.noProduct + " renglón") : "") +
        (r.order ? kv("Falta del pedido", s.miss.length ? s.miss.map(function (x) { return x.n + " " + DEP.P(x.pid).desc.split(" ")[0].toLowerCase(); }).join(", ") : "Nada: queda «Recibido»") : "") +
        (r.lines.some(function (l) { return l.cust || l.custDesc; }) ? kv("Para clientes", r.lines.filter(function (l) { return l.cust || l.custDesc; }).map(function (l) { return (l.cust || l.custDesc).split(" ")[0]; }).join(", "), "info") : "") +
        (inv && seeDebt && s.priced ? kv("Suma a la deuda", money(s.read != null ? s.read : s.total), "big") : r.kind === "remito" ? kv("Deuda", "Nada hasta la factura") : "") +
        (s.read != null && Math.abs(s.diff) >= 1 && amounts ? kv("Diferencia del total", money(Math.abs(s.diff)), "warn") : "") + "</dl>" +
        (r.order && s.miss.length ? '<p class="hint">' + r.order + " queda «Recibido en parte»: lo que falta sigue esperando.</p>" : "")) +
      (error ? '<div class="msgbar bad" role="alert">' + icon("error-circle") + '<span class="grow">' + error + "</span></div>" : "") +
      '<button class="btn primary lg rg-go" data-key="C"' + (r.correcting && !changes.length ? " disabled" : "") + ">" + icon(r.correcting ? "checkmark-circle" : "checkmark-circle") + label + "</button>" +
      (FB2.offline() ? '<p class="hint">Sin conexión: queda guardada en este dispositivo y sale sola al volver.</p>' : "") + "</div></section>" +
      '<div class="coach">' + icon("keyboard") + "<b>Con el teclado</b><p>Alt + F la foto · Alt + S suma un renglón · Alt + N uno sin producto · Alt + E escanea · Alt + C confirma. ↑ ↓ recorren los renglones; Enter pasa al siguiente.</p></div>";
    FB2.iconize(el);
    el.querySelector(".rg-go").onclick = function (e) { go(e.currentTarget); };
  }
  function kv(k, v, cls) { return "<dt>" + k + '</dt><dd class="' + (cls || "") + '">' + esc(v) + "</dd>"; }

  function go(btn) {
    var s = DEP.sums(r);
    if (!r.correcting && !s.any) { error = "No hay nada para recibir: cargá cuánto llegó de al menos un producto."; side(); return; }
    if (s.pick) { error = "Falta elegir el producto de " + s.pick + " renglón, o dejarlo «sin producto»."; side(); var pl = FB2.$("[data-pick]"); if (pl) { FB2.setMark(pl.closest(".dp-row")); pl.focus(); } return; }
    if (!r.sid) { error = "Falta elegir de qué proveedor es."; side(); return; }
    error = "";
    FB2.busy(btn, { label: r.correcting ? "Guardando la corrección…" : "Recibiendo…", ms: 1200 }).then(function () {
      if (C === "fail" && !failed) { failed = true; draw(); return; }
      if (FB2.offline()) { FB2.toast("Quedó guardada en este dispositivo: sale sola al volver la conexión.", { kind: "info", icon: "cloud-off" }); FB2.go("receive"); return; }
      if (r.correcting) { FB2.toast("Compra " + r.correcting.id + " corregida. Lo que había quedó guardado.", { kind: "ok" }); FB2.go("purchase", { c: r.correcting.id }); return; }
      sent = true; failed = false; draw();
    });
  }
  /* Recibida: avisar a los clientes (R5.9) */
  function done() {
    var s = DEP.sums(r), who = r.lines.filter(function (l) { return l.cust || l.custDesc; });
    return '<div class="dp-band">' + icon("checkmark-circle", "ic-24") + '<b class="big">Recibida: compra C-0315</b><span class="t2">' + esc(DEP.sup(r.sid).name) + " · " + esc(r.photo || "Sin comprobante") + "</span></div>" +
      '<section class="card"><div class="card-h">' + icon("clipboard-task") + "<h3>Lo que pasó</h3></div><div class=\"dp-card-b\"><div class=\"dp-tl\">" +
      "<div>" + icon("box") + "<span><b>Se sumaron " + s.units + " unidades al stock</b><span class=\"hint\">De " + s.items + " productos. Los «sin contar» siguen sin contar y muestran lo que entró.</span></span></div>" +
      (s.broken ? "<div>" + icon("wrench") + "<span><b>" + s.broken + " flexible fue a Fallados</b><span class=\"hint\">Con Herrajes Oeste, para reclamarlo.</span></span></div>" : "") +
      (s.miss.length ? "<div>" + icon("clipboard-text-ltr") + "<span><b>" + r.order + " quedó «Recibido en parte»</b><span class=\"hint\">Falta " + s.miss.map(function (x) { return x.n + " " + DEP.P(x.pid).desc.toLowerCase(); }).join(", ") + ".</span></span></div>" : "") +
      (seeDebt && s.priced ? "<div>" + icon("money") + "<span><b>Se sumaron " + money(s.read != null ? s.read : s.total) + " a la deuda</b><span class=\"hint\">Vence el " + due() + ".</span></span></div>" : "") + "</div></div></section>" +
      (who.length ? '<section class="card"><div class="card-h">' + icon("person") + "<h3>Avisales a los clientes</h3><span class=\"hint\" style=\"margin-left:8px\">Les llegó algo de su pedido</span></div>" + who.map(function (l) { var n = l.cust || l.custDesc; return '<div class="row dp-row" style="grid-template-columns:minmax(0,1fr) auto"><span class="dp-d"><b>' + esc(n) + '</b><span class="hint">' + (l.pid ? l.qty + " × " + esc(DEP.P(l.pid).desc) + " · apartado" : esc(l.desc) + " · el pedido pasa a «Llegó»") + '</span></span><button class="btn" data-wa="' + esc(n) + '">' + icon("chat") + "Avisar por WhatsApp</button></div>"; }).join("") + "</section>" : "") +
      '<div style="display:flex;gap:8px"><button class="btn primary" data-a="again">' + icon("vehicle-truck") + 'Volver a Recibir</button><button class="btn" data-a="see">Ver la compra</button></div>';
  }
  function wireDone(m) {
    FB2.$$("[data-wa]", m).forEach(function (b) { b.onclick = function () { b.disabled = true; b.innerHTML = FB2.icon("checkmark") + "Avisado"; FB2.iconize(b); FB2.toast("Se abrió WhatsApp con el mensaje para " + b.dataset.wa + ".", { kind: "ok" }); }; });
    FB2.$("[data-a=again]", m).onclick = function () { FB2.go("receive"); };
    FB2.$("[data-a=see]", m).onclick = function () { FB2.go("purchase", { c: "C-0312" }); };
  }

  function wire(m) {
    var a = function (n) { return FB2.$$("[data-a=" + n + "]", m); };
    a("retry").forEach(function (b) { b.onclick = function () { go(FB2.$(".rg-go")); }; });
    a("cancel-read").forEach(function (b) { b.onclick = function () { reading = false; r.noPhoto = null; draw(); FB2.toast("Se canceló la lectura: seguí a mano.", { kind: "info" }); }; });
    a("phone-photo").forEach(function (b) { b.onclick = function () { reading = true; draw(); FB2.toast("Sacala con el celular vinculado: cae acá.", { kind: "info", icon: "phone" }); setTimeout(function () { if (!reading) return; reading = false; var n = DEP.receipt("", null); for (var k in n) r[k] = n[k]; draw(); }, 2200); }; });
    a("file").forEach(function (b) { b.onclick = function () { FB2.toast("Elegí la foto o el PDF del comprobante.", { kind: "info" }); }; });
    a("more-photo").forEach(function (b) { b.onclick = function () { r.photos++; draw(); FB2.toast("Foto sumada: se vuelve a leer con las " + r.photos + ".", { kind: "ok" }); }; });
    a("sup-change").forEach(function (b) { b.onclick = function () { r.sid = null; r.order = null; draw(); var i = FB2.$("#sup"); if (i) i.focus(); }; });
    a("no-order").forEach(function (b) { b.onclick = function () { var was = r.order; r.order = null; r.lines.forEach(function (l) { l.notOrdered = false; }); draw(); FB2.toast("Sin pedido: " + was + " sigue esperando.", { undo: function () { r.order = was; draw(); } }); }; });
    a("use-order").forEach(function (b) { b.onclick = function () { var n = DEP.receipt("", b.dataset.o); r.order = n.order; r.lines = n.lines.concat(r.lines); draw(); }; });
    a("new-sup").forEach(function (b) { b.onclick = function () { r.sid = "new"; D.SUPPLIERS["new"] = { id: "new", name: supQ.trim(), terms: 0 }; draw(); FB2.toast("Proveedor «" + supQ.trim() + "» dado de alta con solo el nombre. Sus datos se completan en Catálogo → Listas.", { kind: "ok" }); }; });
    FB2.$$("[data-sid]", m).forEach(function (b) { b.onclick = function () { r.sid = b.dataset.sid; supQ = ""; draw(); }; });
    var si = FB2.$("#sup", m); if (si) si.oninput = function () { supQ = si.value; draw(); var n = FB2.$("#sup"); n.focus(); n.setSelectionRange(supQ.length, supQ.length); };
    FB2.$$("[data-kind]", m).forEach(function (b) { b.onclick = function () { r.kind = b.dataset.kind; draw(); }; });
    var ni = FB2.$("#num", m); if (ni) ni.onchange = function () { r.num = ni.value.trim(); draw(); };
    var ti = FB2.$("#tot", m); if (ti) ti.onchange = function () { var v = +ti.value.replace(/\./g, "").replace(",", "."); r.read = isNaN(v) ? null : v; draw(); };
    FB2.$$("[data-amt]", m).forEach(function (x) { x.onchange = function () { var v = +x.value.replace(/\./g, "").replace(",", ".") || 0; if (x.dataset.amt === "other") r.other = v; if (x.dataset.amt === "disc") r.discount = v; draw(); }; });
    var ai = FB2.$("#add", m);
    ai.oninput = function () { addQ = ai.value; draw(); var n = FB2.$("#add"); n.focus(); n.setSelectionRange(addQ.length, addQ.length); };
    ai.onkeydown = function (e) { if (e.key === "Enter") { var f = FB2.$("[data-addp]"); if (f) f.click(); } if (e.key === "Escape") { addQ = ""; draw(); } };
    FB2.$$("[data-addp]", m).forEach(function (b) { b.onclick = function () { addProduct(b.dataset.addp); }; });
    a("noprod-q").forEach(function (b) { b.onclick = function () { noProduct(addQ); }; });
    a("noprod").forEach(function (b) { b.onclick = function () { noProduct(""); }; });
    a("scan").forEach(function (b) { b.onclick = scan; });
    FB2.$$(".rg-line", m).forEach(function (row) {
      var i = +row.dataset.i, l = r.lines[i], p = l.pid ? DEP.P(l.pid) : null;
      row.onclick = function () { FB2.setMark(row); };
      var step = p && p.pack && l.qty % p.pack === 0 && !l.units ? p.pack : 1;
      FB2.$$("[data-st]", row).forEach(function (b) { b.onclick = function () { l.qty = Math.max(0, l.qty + (+b.dataset.st) * step); draw(); mark(i); }; });
      var qi = row.querySelector("[data-q]");
      qi.onchange = function () { var v = +qi.value.replace(",", "."); if (isNaN(v) || v < 0 || (unitStep(p) === 1 && v % 1)) { qi.closest(".stepper").classList.add("bad"); FB2.toast(p && p.unit === "kg" ? "En kg, hasta dos decimales" : "Va en " + (step > 1 ? "cajas" : "unidades") + " enteras", { kind: "warn" }); return; } if (v === 0 && l.ordered == null) { FB2.toast("Más que 0: solo un renglón del pedido puede quedar en 0. Para sacarlo, quitalo.", { kind: "warn" }); qi.value = l.qty / step; return; } l.qty = v * step; draw(); mark(i); };
      qi.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); qi.onchange(); var nx = FB2.$$(".rg-line [data-q]")[i + 1]; if (nx) { nx.focus(); nx.select(); FB2.setMark(nx.closest(".rg-line")); } } };
      var bi = row.querySelector("[data-b]"); bi.onchange = function () { var v = +bi.value || 0; if (v > l.qty) { bi.closest(".input").classList.add("invalid"); FB2.toast("Lo roto no puede ser más que lo que llegó (" + l.qty + ").", { kind: "warn" }); return; } l.broken = v; draw(); };
      var pi = row.querySelector("[data-p]"); if (pi) pi.onchange = function () { var v = +pi.value.replace(/\./g, "").replace(",", "."); l.price = isNaN(v) || !pi.value ? null : v; draw(); };
      FB2.$$("[data-pick]", row).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); l.pid = b.dataset.pick; delete l.pick; draw(); FB2.toast("Unido a «" + DEP.P(l.pid).desc + "».", { undo: function () { l.pid = null; l.pick = ["wrench2", "wrench"]; draw(); } }); }; });
      FB2.$$("[data-a=as-noprod]", row).forEach(function (b) { b.onclick = function () { l.noProduct = true; l.desc = l.raw; delete l.pick; draw(); }; });
      FB2.$$("[data-a=sector]", row).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); sectorMenu(b, p); }; });
      FB2.$$("[data-a=units]", row).forEach(function (b) { b.onclick = function (e) { e.preventDefault(); l.units = true; draw(); }; });
      FB2.$$("[data-a=boxes]", row).forEach(function (b) { b.onclick = function (e) { e.preventDefault(); l.units = false; l.qty = Math.max(p.pack, Math.round(l.qty / p.pack) * p.pack); draw(); }; });
      row.querySelector("[data-dots]").onclick = function (e) { e.stopPropagation(); FB2.setMark(row); rowMenu(e.currentTarget, i); };
    });
  }
  function unitStep(p) { return !p || p.unit === "un." ? 1 : 0; }
  function mark(i) { var rw = FB2.$$(".rg-line")[i]; if (rw) FB2.setMark(rw); }
  function rowMenu(anchor, i) {
    var l = r.lines[i], p = l.pid ? DEP.P(l.pid) : null, it = [];
    if (!p && !l.noProduct) l.pick.forEach(function (id) { it.push({ label: "Es «" + DEP.P(id).desc + "»", icon: "link", act: function () { l.pid = id; delete l.pick; draw(); } }); });
    if (!l.noProduct && !p) it.push({ label: "Dejarlo sin producto", icon: "question-circle", key: "S", act: function () { l.noProduct = true; l.desc = l.raw; delete l.pick; draw(); } });
    if (p) it.push({ label: "Cambiar el producto", icon: "arrow-swap", key: "P", act: function () { FB2.$("#add").focus(); FB2.toast("Buscá el producto correcto y quitá este renglón.", { kind: "info" }); } });
    if (l.noProduct) it.push({ label: "Es de un pedido de cliente…", icon: "person", key: "C", act: function () { custMenu(anchor, l); } });
    if (p && !p.sector) it.push({ label: "Elegirle el sector", icon: "location", key: "E", act: function () { sectorMenu(anchor, p); } });
    if (p && p.pack) it.push({ label: l.units || l.qty % p.pack ? "Pasar a cajas" : "Pasar a unidades", icon: "box", key: "U", act: function () { l.units = !(l.units || l.qty % p.pack); if (!l.units) l.qty = Math.max(p.pack, Math.round(l.qty / p.pack) * p.pack); draw(); } });
    it.push({ sep: true }, { label: "Quitar el renglón", icon: "delete", key: "Q", danger: true, act: function () { var x = r.lines.splice(i, 1)[0]; draw(); FB2.toast("Renglón quitado.", { undo: function () { r.lines.splice(i, 0, x); draw(); } }); } });
    FB2.menu(anchor, it);
  }
  function sectorMenu(anchor, p) {
    FB2.menu(anchor, [{ head: "Sector de " + p.desc.split(" ").slice(0, 3).join(" ") }].concat(D.SECTORS.map(function (s) { return { label: s.name, icon: "location", act: function () { p.sector = s.id; draw(); FB2.toast("«" + p.desc + "» va a " + s.name + ".", { undo: function () { p.sector = null; draw(); } }); } }; })));
  }
  function custMenu(anchor, l) {
    FB2.menu(anchor, [{ head: "Pedidos por descripción que esperan" }].concat(DEP.CUST_DESC.map(function (c) { return { label: c.who + ": " + c.what, icon: "person", act: function () { l.custDesc = c.who; draw(); } }; }), [{ label: "No es de ningún pedido", icon: "dismiss", act: function () { l.custDesc = null; draw(); } }]));
  }
  function addProduct(id, fromScan) {
    var have = r.lines.filter(function (l) { return l.pid === id; })[0], p = DEP.P(id);
    if (have) { have.qty += fromScan ? 1 : 0; scanned[id] = true; addQ = ""; draw(); mark(r.lines.indexOf(have)); if (!fromScan) FB2.toast("Ya estaba: te llevé a su renglón.", { kind: "info" }); return; }
    var sup = (p.s || []).filter(function (e) { return e.sid === r.sid; })[0];
    r.lines.push({ pid: id, qty: p.pack && !fromScan ? p.pack : 1, broken: 0, price: sup ? Math.round(sup.cost) : null, notOrdered: !!r.order });
    if (fromScan) scanned[id] = true;
    addQ = ""; draw(); mark(r.lines.length - 1);
    var n = FB2.$$(".rg-line [data-q]"); if (n.length && !fromScan) { n[n.length - 1].focus(); n[n.length - 1].select(); }
  }
  function noProduct(desc) {
    var L = FB2.sheet({ title: "Sumar un renglón sin producto", body: '<div style="display:grid;gap:14px"><p class="hint">Para lo que llegó y no está en ninguna lista. No suma stock y va a las anomalías, salvo que sea de un pedido de cliente por descripción.</p>' +
      '<div class="field"><label for="np-d">Descripción</label><div class="input lg"><input id="np-d" value="' + esc(desc) + '" placeholder="Como viene en el comprobante" autofocus></div></div>' +
      '<div class="rg-fields"><div class="field"><label for="np-c">Código del proveedor</label><div class="input"><input id="np-c" placeholder="Si lo trae"></div></div><div class="field"><label for="np-q">Cantidad</label><div class="input"><input id="np-q" value="1"></div></div>' + (costs ? '<div class="field"><label for="np-p">Precio sin IVA</label><div class="input"><input id="np-p" placeholder="Si lo trae"></div></div>' : "") + "</div>" +
      '<div class="field"><span class="label">¿Es de un pedido de cliente?</span><span class="hint">Los que esperan algo que no está en el catálogo</span>' + DEP.CUST_DESC.map(function (c, i) { return '<label class="rg-radio"><input type="radio" name="np-w" value="' + i + '"><span><b>' + esc(c.who) + "</b> · " + esc(c.what) + ' <span class="hint">desde el ' + c.since + "</span></span></label>"; }).join("") + '<label class="rg-radio"><input type="radio" name="np-w" value="" checked><span>No es de ningún pedido</span></label></div></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Sumar el renglón</button>' });
    L.el.querySelector("[data-a=ok]").onclick = function () {
      var d = L.el.querySelector("#np-d").value.trim(); if (!d) { L.el.querySelector("#np-d").closest(".input").classList.add("invalid"); return; }
      var w = (L.el.querySelector("[name=np-w]:checked") || {}).value, pr = L.el.querySelector("#np-p");
      r.lines.push({ noProduct: true, desc: d, qty: +L.el.querySelector("#np-q").value || 1, broken: 0, price: pr && pr.value ? +pr.value : null, custDesc: w ? DEP.CUST_DESC[+w].who : null, notOrdered: !!r.order });
      addQ = ""; L.close(true); draw(); mark(r.lines.length - 1);
    };
  }
  function scan() {
    FB2.scanner({ purpose: "los renglones", continuous: true, samples: [["7790001000260", "Canilla"], ["7790001000239", "Cerradura"], ["7790001000277", "Flexible"], ["7790001000017", "Martillo (no estaba)"], ["7799999000001", "Un código que no es de nada"]],
      onRead: function (c) { var p = D.BARCODES[c]; if (p) { addProduct(p.id, true); FB2.toast(p.desc + ": +1", { kind: "ok", ms: 1400 }); } else FB2.toast("El código " + c + " no es de ningún producto.", { kind: "warn", action: { label: "Sumarlo sin producto", act: function () { noProduct(""); } } }); } });
  }
  function discard() {
    if (r.correcting) { FB2.go("purchase", { c: r.correcting.id }); return; }
    FB2.confirm({ title: "¿Descartar la recepción?", text: "Se borra lo cargado. No se movió nada del stock ni de la deuda.", ok: "Descartarla", danger: true }).then(function (ok) { if (ok) { FB2.toast("Recepción descartada.", { kind: "info" }); FB2.go("receive"); } });
  }
  function onKey(e) {
    var ae = document.activeElement;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (ae && ae.id === "add") return false;
      var rs = FB2.$$(".rg-line"), m = FB2.marked(), i = rs.indexOf(m && m.closest ? m.closest(".rg-line") : null), d = e.key === "ArrowDown" ? 1 : -1; if (!rs.length) return false;
      var nx = rs[i < 0 ? 0 : Math.max(0, Math.min(rs.length - 1, i + d))]; FB2.setMark(nx); nx.scrollIntoView({ block: "nearest" }); if (ae && ae.dataset && ae.dataset.q != null) { var q = nx.querySelector("[data-q]"); q.focus(); q.select(); } return true;
    }
    if (e.key === "Enter" && !(ae && /INPUT|BUTTON/.test(ae.tagName))) { var mk = FB2.marked(); if (mk && mk.classList.contains("rg-line")) { var q2 = mk.querySelector("[data-q]"); q2.focus(); q2.select(); return true; } }
    return false;
  }
})();
