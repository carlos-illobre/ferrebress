/* Más → Administración en el celular (06 · pantalla 1): las puertas a Anomalías, IA, Archivos de
   listas y Lectores; debajo, los grupos de ajustes. Tocar un grupo abre su página (entra desde la
   derecha) con sus ajustes, que se guardan al cambiarlos, con «Deshacer» (R2.1). Un número fuera de
   su rango no se guarda y lo dice en el lugar (R2.2). El redondeo y el dólar se confirman con
   «Cambiar N precios» (R3.4, R14.2). Los mismos ajustes, rangos y valores que la computadora.
   Estados: ?admin=fresh (falta cargar), ?super=1 (Superadministrador), ?race=1, ?g=<grupo>. */
(function () {
  "use strict";
  var FB, $, $$;
  var q0 = new URLSearchParams(location.search);
  var fresh = q0.get("admin") === "fresh";
  var isSuper = q0.get("super") === "1";
  var race = q0.get("race") === "1";
  var canEdit = true;

  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div data-top></div><div class="section-title">Los ajustes<span class="spacer"></span><span class="t-detail">Valen para todos</span></div><div class="list" data-groups></div><p class="t-detail" style="margin:14px 4px 0;text-align:center">Zona horaria del negocio: Buenos Aires · <span class="num clock">11:47</span></p>';
  document.body.insertBefore(main, document.body.firstChild);

  /* ---------- Los ajustes: los de la computadora, con los textos resumidos (00 · R3.2) ---------- */
  function N(id, name, what, min, max, value, unit, o) { return Object.assign({ kind: "number", id: id, name: name, what: what, min: min, max: max, value: value, unit: unit }, o || {}); }
  function C(id, name, what, options, value, o) { return Object.assign({ kind: "choice", id: id, name: name, what: what, options: options, value: value }, o || {}); }
  var STEPS = [["0.01", "Sin redondeo"], ["0.05", "$ 0,05"], ["0.1", "$ 0,10"], ["0.5", "$ 0,50"], ["1", "$ 1"], ["5", "$ 5"], ["10", "$ 10"], ["50", "$ 50"], ["100", "$ 100"], ["500", "$ 500"], ["1000", "$ 1.000"], ["5000", "$ 5.000"], ["10000", "$ 10.000"]];
  var GROUPS = [
    { id: "prices", name: "Precios", icon: "tags", panels: [
      { items: [
        C("rounding", "Redondeo", "A qué múltiplo se lleva el precio calculado, siempre para arriba. Cambiarlo recalcula todos los precios.", STEPS, "1000", { pick: true }),
        { kind: "margins", id: "margins", name: "Márgenes rápidos", what: "Los cinco atajos para elegir el margen. No tocan ningún producto." },
        N("old-cost", "Días de un costo viejo", "Desde cuántos días un costo no cuenta para elegir el proveedor más barato.", 7, 730, 90, "días")
      ] },
      { title: "Las fotos de los productos", items: [
        N("photo-mb", "Tamaño máximo de una foto", "Vale desde la próxima foto.", 1, 30, 20, "MB")
      ] }
    ] },
    { id: "lists", name: "Listas de precios", icon: "file-spreadsheet", panels: [
      { items: [
        { kind: "dollar", id: "dollar", name: "Cotización del dólar", what: "Para los costos en dólares. Una sola para todo el negocio." },
        N("dollar-days", "Días sin cambiar la cotización", "Desde cuántos días queda la anomalía «Cotización sin actualizar».", 1, 90, 7, "días"),
        N("review-pct", "Cuánto cambia un costo para revisarlo", "Desde qué cambio un costo queda «para revisar».", 1, 1000, 50, "%"),
        N("drop-pct", "Bajas que avisan antes de aplicar", "Qué parte de los productos de un proveedor da de baja una lista.", 1, 100, 20, "%")
      ] },
      { title: "Los archivos de las listas", items: [
        N("list-mb", "Tamaño máximo del archivo", "De una planilla o un PDF.", 1, 100, 30, "MB"),
        N("rows-warn", "Desde cuántas filas se avisa", "Pregunta antes de leer. No es un tope.", 1000, 10000000, 200000, "filas", { wide: true }),
        N("files-mb", "Cuánto ocupan entre todos", "Al pasarlo se borran los más viejos.", 10, 100000, 100, "MB"),
        N("unapplied-days", "Días de una lista que no se aplicó", "A los cuántos días se borra su archivo.", 1, 3650, 30, "días")
      ] }
    ] },
    { id: "ai", name: "IA", icon: "bot", panels: [{ kind: "ai-card" }] },
    { id: "sell", name: "Vender", icon: "shopping-cart", panels: [
      { items: [
        N("disc-cap", "Tope de descuento", "Hasta cuánto descuenta cualquiera. Con 0, todo descuento pide el permiso.", 0, 100, 10, "%"),
        N("holds", "Ventas en espera", "Cuántas a la vez por dispositivo.", 1, 20, 5, ""),
        { kind: "surcharges", id: "surcharges", name: "Recargo o descuento por medio de pago", what: "Negativo es descuento. De −50 % a 100 %." },
        { kind: "installments", id: "installments", name: "Cuotas de Crédito", what: "Cada cantidad con su recargo. De 1 a 12 renglones." },
        N("quote-days", "Vigencia de los presupuestos", "También el precio de un pedido de cliente.", 1, 90, 7, "días"),
        N("pickup-days", "Días para retirar un pedido", "Desde el aviso hasta «Sin retirar».", 1, 365, 30, "días"),
        N("return-days", "Plazo de cambios y devoluciones", "Desde la venta.", 1, 365, 15, "días"),
        N("warranty", "Garantía de lo fallado", "", 1, 60, 6, "meses"),
        N("offline-diff", "Diferencia de precio sin conexión", "Desde qué diferencia va a las anomalías.", 1, 100, 10, "%")
      ] }
    ] },
    { id: "invoice", name: "La factura", icon: "receipt", panels: [
      { items: [
        N("dni-amount", "Monto para identificar al comprador", "Desde qué total se pide el DNI a consumidor final.", 1, 1000000000, fresh ? null : 10000000, "$", { wide: true }),
        N("pending-days", "Plazo de una factura pendiente", "Los días que se reintenta sola.", 1, 10, 5, "días"),
        N("pdf-days", "Días del enlace a la factura", "Cuándo vence el enlace al PDF.", 1, 365, 30, "días")
      ] },
      { title: "El CUIT y el certificado de ARCA", kind: "arca" }
    ] },
    { id: "warehouse", name: "Depósito", icon: "warehouse", panels: [
      { items: [{ kind: "pair", id: "big-adjust", name: "Ajuste grande", what: "Va a las anomalías si se pasa de las dos cosas a la vez. También es el tope de un conteo." }] },
      { title: "Los conteos", items: [
        N("count-days", "Días de ventas que se miran", "Para ordenar por lo que se mueve.", 30, 365, 90, "días"),
        N("count-a", "Cuánto son los A", "Los A y los B, juntos, hasta 100 %.", 50, 95, 80, "%"),
        N("count-b", "Cuánto son los B", "Los A y los B, juntos, hasta 100 %.", 1, 49, 15, "%"),
        N("count-ma", "Cada cuánto se cuentan los A", "", 1, 12, 1, "meses"),
        N("count-mb", "Cada cuánto se cuentan los B", "", 1, 24, 3, "meses"),
        N("count-mc", "Cada cuánto se cuentan los C", "", 1, 36, 6, "meses"),
        N("count-open", "Conteo abierto hace mucho", "A los cuántos días va a las anomalías.", 1, 90, 7, "días")
      ] }
    ] },
    { id: "purchases", name: "Compras", icon: "truck", panels: [
      { items: [
        N("late-days", "Pedido «Atrasado»", "A los cuántos días de enviado.", 1, 90, 7, "días"),
        N("total-diff", "Diferencia en el total de un comprobante", "Desde cuánto va a las anomalías. Con 0, cualquiera.", 0, 1000000, 1000, "$"),
        N("receipt-photos", "Fotos por comprobante", "", 1, 30, 10, "fotos"),
        N("receipt-mb", "Tamaño máximo del PDF", "De un comprobante.", 1, 50, 10, "MB")
      ] }
    ] },
    { id: "customers", name: "Clientes", icon: "users", panels: [
      { items: [N("debt-days", "Deuda «Atrasada»", "Con 30, atrasada desde el día 31.", 1, 365, 30, "días")] }
    ] },
    { id: "cash", name: "Caja y negocio", icon: "calculator", panels: [
      { items: [
        N("cash-diff", "Diferencia de caja", "Hasta cuánto un cierre no va a las anomalías.", 0, 1000000, 1000, "$"),
        N("float", "Fondo para el cambio", "Lo que se propone dejar en el cajón.", 0, 10000000, 30000, "$"),
        N("unclosed-days", "Días sin cerrar la caja", "Cuándo queda «La caja no se cerró».", 1, 30, 2, "días"),
        N("no-rotate", "Días para «no rota»", "Sin ventas desde entonces, no rota.", 30, 730, 90, "días")
      ] },
      { title: "Las categorías de gastos", kind: "categories" }
    ] },
    { id: "business", name: "El negocio", icon: "store", panels: [{ kind: "business" }] },
    { id: "access", name: "Acceso", icon: "lock", panels: [
      { items: [
        C("idle", "Tiempo sin uso", "Cuándo se cierra una sesión. Vale en el momento.", [["15", "15 min"], ["30", "30 min"], ["60", "60 min"], ["120", "120 min"]], "60"),
        C("cap", "Tope desde que se entró", "Cuánto dura una sesión como mucho.", [["4", "4 h"], ["8", "8 h"], ["12", "12 h"], ["24", "24 h"]], "8"),
        N("link-days", "Días del vínculo", "Entre celular y computadora, desde la última vez en espejo.", 1, 365, 30, "días")
      ] },
      { title: "La entrada", items: [
        C("offline-hours", "Horas para entrar y trabajar sin conexión", "Más horas: más tiempo en que un celular perdido se abre.", [["4", "4"], ["8", "8"], ["12", "12"], ["24", "24"], ["48", "48"], ["72", "72"]], "24", { suffix: " horas", pick: true }),
        N("google-min", "Intentos por minuto con Google", "Por dispositivo.", 3, 60, 10, "por min"),
        N("fp-min", "Intentos por minuto con la huella", "Por dispositivo.", 3, 60, 20, "por min"),
        N("failed-hour", "Intentos fallidos por hora", "Por cuenta.", 5, 100, 20, "por hora")
      ] }
    ] },
    { id: "offline", name: "Sin conexión", icon: "wifi-off", panels: [
      { items: [
        { kind: "info", id: "offline-same", name: "Horas para trabajar sin conexión", what: "Son las mismas que para entrar.", link: ["access", "En Acceso: 24 horas"] },
        N("stale-days", "Copia vieja", "A los cuántos días avisa.", 1, 30, 3, "días"),
        N("red-hours", "Luz en rojo", "A las cuántas horas de algo sin mandar.", 1, 24, 4, "horas")
      ] }
    ] },
    { id: "tickets", name: "Mejoras y procesos", icon: "bug", panels: [
      { title: "Mejoras y errores", items: [
        N("ticket-photos", "Fotos por aviso", "Además de la captura.", 0, 10, 3, "fotos"),
        N("ticket-days", "Días para borrar capturas y fotos", "Desde «Resuelto» o «No se hace». El texto queda.", 1, 365, 90, "días")
      ] },
      { title: "Procesos", items: [
        N("process-max", "Cuántos procesos puede haber", "", 1, 500, 50, "procesos"),
        N("step-max", "Pasos y decisiones por dibujo", "", 10, 300, 60, "pasos")
      ] }
    ] }
  ];
  var V = {};
  var margins = [300, 200, 100, 50, 25];
  var surcharges = [["cash", "Efectivo", 0], ["card", "Débito", 0], ["transfer", "Transferencia o QR", 0], ["account", "Cuenta corriente", 0]];
  var installments = [[1, 0], [3, 0], [6, 0]];
  var categories = [["Sueldos", 4, true], ["Alquiler", 2, true], ["Servicios", 6, true], ["Impuestos", 3, true], ["Flete", 5, true], ["Mantenimiento", 0, true], ["Otros", 1, true]];
  var bigAdjust = [50, 10];
  var dollar = fresh ? null : 1045.5;
  var biz = { name: "Ferretería Del Barrio SRL", address: "Av. Siempreviva 1234, Lanús", iva: "Responsable inscripto", pos: "3", phone: "11 5555-0100" };
  if (fresh) biz = { name: "", address: "", iva: "", pos: "", phone: "" };
  var openPage = null, openGroup = null;

  function esc(s) { return FB.esc(s == null ? "" : String(s)); }
  function fmt(n) { if (n === null || n === undefined) return ""; return String(n).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function parse(str) { var t = String(str).trim().replace(/\./g, "").replace(",", ".").replace("−", "-"); if (t === "" || !/^-?\d+(\.\d+)?$/.test(t)) return NaN; return +t; }
  function rangeText(s) { if (s.unit === "$") return "De $ " + FB.thousands(s.min) + " a $ " + FB.thousands(s.max); return "De " + fmt(s.min) + " a " + fmt(s.max) + (s.unit ? (s.unit === "%" ? " %" : " " + s.unit) : ""); }
  function withUnit(v, s) { if (v === null) return "sin cargar"; return s.unit === "$" ? "$ " + FB.thousands(v) : fmt(v) + (s.unit ? (s.unit === "%" ? " %" : " " + s.unit) : ""); }
  function money2(x) { return x === null ? "sin cargar" : "$ " + FB.thousands(Math.floor(x)) + "," + ("0" + Math.round((x % 1) * 100)).slice(-2); }
  function ro() { return canEdit ? "" : " readonly"; }
  function findSetting(id) { var f = null; GROUPS.forEach(function (g) { g.panels.forEach(function (p) { (p.items || []).forEach(function (s) { if (s.id === id) f = s; }); }); }); return f; }
  function optLabel(s, v) { var o = s.options.filter(function (x) { return x[0] === v; })[0]; return o ? o[1] + (s.suffix || "") : ""; }

  /* ---------- Lo que falta cargar (R1.5) ---------- */
  function missingIn(g) {
    var m = [];
    if (g.id === "lists" && dollar === null) m.push("la cotización del dólar");
    if (g.id === "invoice" && V["dni-amount"] === null) m.push("el monto para identificar");
    if (g.id === "business" && !biz.name) m.push("los datos del negocio");
    return m;
  }
  function summary(g) {
    var bits = {
      prices: ["Redondeo " + optLabel(findSetting("rounding"), V.rounding), "márgenes " + margins.join(", ") + " %"],
      lists: ["Dólar " + money2(dollar), "revisar desde " + V["review-pct"] + " %"],
      ai: ["Prendida", "US$ 6,40 de US$ 20"],
      sell: ["Tope de descuento " + V["disc-cap"] + " %", installments.length + " cuotas"],
      invoice: ["DNI desde " + withUnit(V["dni-amount"], { unit: "$" }), "certificado hasta 14/08/2027"],
      warehouse: ["Ajuste grande " + bigAdjust[0] + " % y " + bigAdjust[1], "conteos"],
      purchases: ["Atrasado a los " + V["late-days"] + " días"],
      customers: ["Deuda atrasada desde " + V["debt-days"] + " días"],
      cash: ["Diferencia " + withUnit(V["cash-diff"], { unit: "$" }), categories.filter(function (c) { return c[2]; }).length + " categorías de gastos"],
      business: [biz.name || "Falta cargarlo", "Buenos Aires"],
      access: ["Sin uso " + V.idle + " min", "sin conexión " + V["offline-hours"] + " h"],
      offline: ["Copia vieja a los " + V["stale-days"] + " días"],
      tickets: [V["ticket-photos"] + " fotos por aviso", V["process-max"] + " procesos"]
    }[g.id] || [];
    return bits.join(" · ");
  }

  /* ---------- La pantalla ---------- */
  function renderTop() {
    var doors = [
      FB.can("anomalies") ? ["anomalies", "triangle-alert", "Anomalías", "Para mirar", '<span class="count strong">' + (FB.count("administration") || 9) + "</span>", "amber"] : null,
      FB.ext.installed("ai") ? ["ai-settings", "bot", "IA", "US$ 6,40 de 20", "", ""] : null,
      FB.ext.installed("connect-ai") && FB.can("connectAi,settings") ? ["ai-connections", "plug", "IA conectadas", "3 conexiones", "", ""] : null,
      FB.can("viewCosts") && FB.ext.installed("admin-full") ? ["list-files", "hard-drive", "Archivos", "80 de 100 MB", "", ""] : null,
      ["readers", "scan-text", "Lectores", "Por proveedor", "", ""]
    ].filter(Boolean);
    var note = canEdit ? "" : '<div class="notice urgent" style="margin-bottom:12px">' + FB.icon("lock", "icon") + '<span class="grow">Solo para ver: cambiarlos pide «Cambiar los ajustes»</span><button class="help-q" data-help="Lo que se fija acá vale para todos. El permiso lo tiene el rol Administrador (Lucía Ferreyra)." data-help-title="Sin permiso para cambiar" aria-label="Quién lo tiene">?</button></div>';
    var miss = [];
    GROUPS.forEach(function (g) { miss = miss.concat(missingIn(g)); });
    var missNote = miss.length ? '<div class="notice urgent" style="margin-bottom:12px">' + FB.icon("circle-alert", "icon") + '<span class="grow">Falta cargar ' + miss.join(", ") + ".</span></div>" : "";
    $("[data-top]").innerHTML = note + missNote + '<div class="ad-doors">' + doors.map(function (d) {
      return '<button class="ad-door" data-go="' + d[0] + '"><span class="tile ' + d[5] + '">' + FB.icon(d[1], "icon-s") + "</span><b>" + d[2] + "</b><small>" + d[3] + "</small>" + d[4] + "</button>";
    }).join("") + "</div>";
  }
  function renderGroups() {
    $("[data-groups]").innerHTML = GROUPS.map(function (g) {
      var m = missingIn(g);
      return '<button class="item ad-group" data-group="' + g.id + '"><span class="tile">' + FB.icon(g.icon, "icon-s") + '</span><span class="main"><span class="t-row">' + g.name + '</span><span class="t-detail">' + esc(summary(g)) + "</span></span>" +
        (m.length ? '<span class="pill urgent">Falta cargar</span>' : "") + FB.icon("chevron-right", "icon chev") + "</button>";
    }).join("");
  }
  function refreshList() { renderTop(); renderGroups(); FB.decorate(main); }

  /* ---------- Un grupo ---------- */
  function shell(s, ctl, extra) {
    // 1.5 (06 · R1.9): en el celular, cada ajuste con solo su rango; lo que explica, en «?». Lo que falta cargar queda a la vista.
    var what = String(s.what || ""), keep = (what.match(/<span class="missing">[\s\S]*?<\/span><\/span>|<span class="missing">[\s\S]*?<\/span>/) || [""])[0];
    var plain = what.replace(keep, "").replace(/<[^>]+>/g, "").trim();
    return '<div class="set' + (canEdit ? "" : " is-readonly") + '" data-setting="' + s.id + '"><div class="nm">' + esc(s.name) + (plain ? ' <button class="help-q" data-help="' + esc(plain) + '" data-help-title="' + esc(s.name) + '" aria-label="Qué cambia">?</button>' : "") + "</div>" + (keep ? '<div class="wh">' + keep + "</div>" : "") + (ctl ? '<div class="ctl">' + ctl + "</div>" : "") + (extra || "") + '<div class="msg"></div></div>';
  }
  function numberCtl(s) {
    var v = V[s.id];
    return '<div class="input-group' + (s.wide || s.unit === "$" ? " wide" : "") + '">' + (s.unit === "$" ? '<span class="affix">$</span>' : "") +
      '<input class="input" data-num="' + s.id + '" value="' + (v === null ? "" : (s.unit === "$" ? FB.thousands(v) : fmt(v))) + '" placeholder="' + (v === null ? "Falta" : "") + '" inputmode="numeric" enterkeyhint="done" aria-label="' + esc(s.name) + '"' + ro() + ">" +
      (s.unit && s.unit !== "$" ? '<span class="affix end">' + s.unit + "</span>" : "") + '</div><span class="rng">' + rangeText(s) + "</span>";
  }
  function choiceCtl(s) {
    var v = V[s.id];
    if (s.pick) return FB.chooseButton({ cls: "grow", label: optLabel(s, v), attrs: ' data-pick="' + s.id + '"', disabled: !canEdit });
    return '<div class="segmented" data-choice="' + s.id + '" role="radiogroup" aria-label="' + esc(s.name) + '">' + s.options.map(function (o) { return '<button role="radio" data-v="' + o[0] + '" class="' + (o[0] === v ? "is-selected" : "") + '"' + (canEdit ? "" : " disabled") + ">" + o[1] + "</button>"; }).join("") + "</div>";
  }
  function itemHtml(s) {
    if (s.kind === "number") return shell(s, numberCtl(s));
    if (s.kind === "choice") return shell(s, choiceCtl(s));
    if (s.kind === "info") return shell(s, '<button class="btn btn-soft sm" data-goto="' + s.link[0] + '">' + FB.icon("arrow-right", "icon-s") + s.link[1] + "</button>");
    if (s.kind === "margins") return shell(s, "", '<div class="margins">' + margins.map(function (m, i) { return '<div class="input-group"><input class="input" data-margin="' + i + '" value="' + fmt(m) + '" inputmode="numeric" enterkeyhint="done" aria-label="Margen rápido ' + (i + 1) + '"' + ro() + '><span class="affix end">%</span></div>'; }).join("") + '</div><span class="rng">De 1 a 10.000 %, sin repetir</span>');
    if (s.kind === "dollar") {
      var what = s.what + (dollar === null ? ' <span class="missing">' + FB.icon("circle-alert", "icon-s") + "Falta cargarla: lo que viene en dólares dice «sin precio».</span>" : " Desde el 02/12/2026.");
      return shell(Object.assign({}, s, { what: what }), '<div class="input-group wide"><span class="affix">$</span><input class="input" data-dollar value="' + (dollar === null ? "" : money2(dollar).replace("$ ", "")) + '" placeholder="Falta" inputmode="decimal" enterkeyhint="done" aria-label="Cotización del dólar"' + ro() + '></div><span class="rng">Hasta $ 1.000.000</span>');
    }
    if (s.kind === "surcharges") return shell(s, "", '<div class="rows">' + surcharges.map(function (p, i) {
      return '<div class="r"><span class="pay-dot" style="background:var(--' + p[0] + ')"></span><span class="grow">' + p[1] + '</span><div class="input-group"><input class="input" data-surcharge="' + i + '" value="' + fmt(p[2]) + '" inputmode="decimal" enterkeyhint="done" aria-label="Recargo con ' + p[1] + '"' + ro() + '><span class="affix end">%</span></div></div>';
    }).join("") + "</div>");
    if (s.kind === "installments") return shell(s, "", instHtml());
    if (s.kind === "pair") return shell(s, "", '<div class="rows"><div class="r"><span class="grow">Porcentaje</span><div class="input-group"><input class="input" data-pair="0" value="' + bigAdjust[0] + '" inputmode="numeric" enterkeyhint="done" aria-label="Porcentaje del ajuste grande"' + ro() + '><span class="affix end">%</span></div></div><div class="r"><span class="grow">Cantidad, en su unidad</span><div class="input-group"><input class="input" data-pair="1" value="' + fmt(bigAdjust[1]) + '" inputmode="numeric" enterkeyhint="done" aria-label="Cantidad del ajuste grande"' + ro() + '></div></div></div><span class="rng">De 1 a 1.000 % y de 1 a 10.000</span>');
    return "";
  }
  function instHtml() {
    return '<div class="rows" data-inst-rows>' + installments.map(function (r, i) {
      return '<div class="r"><span class="grow"><b class="num">' + r[0] + "</b> " + (r[0] === 1 ? "cuota" : "cuotas") + '</span><div class="input-group"><input class="input" data-inst="' + i + '" value="' + fmt(r[1]) + '" inputmode="decimal" enterkeyhint="done" aria-label="Recargo en ' + r[0] + ' cuotas"' + ro() + '><span class="affix end">%</span></div>' +
        (canEdit ? '<button class="btn btn-plain btn-icon sm" data-del-inst="' + i + '" aria-label="Quitar ' + r[0] + ' cuotas">' + FB.icon("x", "icon-s") + "</button>" : "") + "</div>";
    }).join("") + "</div>" + (canEdit ? '<button class="btn btn-soft sm" data-add-inst style="justify-self:start;margin-top:4px">' + FB.icon("plus", "icon-s") + "Agregar cuotas</button>" : "");
  }
  function panelHtml(p) {
    if (p.kind === "ai-card") {
      return '<div class="card"><div class="set"><div class="nm" style="display:flex;gap:8px;align-items:center">Usar la IA <span class="pill success">Prendida</span></div><div class="wh">Este mes, US$ 6,40 de US$ 20 de tope. Las cinco funcionalidades prendidas. La clave termina en <b class="num">a9F2</b>. Sin IA, la aplicación anda entera.</div><div class="ctl"><button class="btn btn-soft" data-go="ai-settings">' + FB.icon("settings", "icon-s") + "Abrir IA</button></div></div></div>";
    }
    if (p.kind === "arca") {
      var canArca = isSuper || FB.can("arcaCert");
      return '<div class="card"><div class="card-title">' + p.title + '</div><div class="set"><div class="nm">CUIT <span class="num">30-11111111-8</span></div><div class="wh"><span class="pill success">' + FB.icon("circle-check", "icon-s") + 'Certificado cargado · vale hasta el 14/08/2027</span></div><div class="wh">El certificado no se vuelve a mostrar.</div>' +
        (canArca ? '<div class="ctl"><button class="btn btn-soft sm" data-arca="test" data-net>' + FB.icon("plug-zap", "icon-s") + 'Probar</button><button class="btn btn-soft sm" data-arca="change" data-net>' + FB.icon("pen-line", "icon-s") + "Cambiar</button></div>" : '<div class="wh">Lo carga quien tiene «Cargar el certificado de ARCA» (Superadministrador).</div>') +
        '<div class="msg arca-msg"></div></div></div>';
    }
    if (p.kind === "categories") {
      return '<div class="card"><div class="card-title">' + p.title + '</div><div class="set" data-setting="categories"><div class="wh">Las mismas para la caja y para los gastos que no salen de ella.</div><div data-cats></div>' +
        (canEdit ? '<div class="ctl"><div class="input-group" style="flex:1;width:auto"><input class="input" id="cat-new" placeholder="Nueva, por ejemplo Publicidad" maxlength="40" enterkeyhint="done" aria-label="Categoría nueva" style="text-align:left;font-weight:600"></div><button class="btn btn-soft" data-cat-add>' + FB.icon("plus", "icon-s") + "Agregar</button></div>" : "") + '<div class="msg cat-msg"></div></div></div>';
    }
    if (p.kind === "business") {
      function bf(id, label, ph, mode) { return '<div class="field"><label for="bz-' + id + '">' + label + '</label><input class="input" id="bz-' + id + '" data-biz="' + id + '" value="' + esc(biz[id]) + '" placeholder="' + esc(ph) + '"' + (mode ? ' inputmode="' + mode + '"' : "") + ' enterkeyhint="done"' + ro() + "></div>"; }
      return '<div class="card"><div class="set"><div class="nm">Zona horaria del negocio</div><div class="wh">Buenos Aires · son las <span class="num clock">11:47</span>. Se fijó al instalar y no se cambia desde acá: correría el día de las ventas y el cierre de la caja.</div></div></div>' +
        '<div class="card"><div class="card-title">Los datos del negocio' + (biz.name ? "" : ' <span class="pill urgent" style="text-transform:none;letter-spacing:0">Falta cargarlo</span>') + '</div><div class="biz"><p class="t-detail" style="margin:0">Van en la factura y en su PDF.</p>' +
        bf("name", "Razón social", "Como figura en ARCA") + bf("address", "Domicilio", "Calle, número y localidad") +
        '<div class="field"><span class="label">Condición frente al IVA</span><button class="pick-btn" data-iva' + (canEdit ? "" : " disabled") + '><span class="grow" style="text-align:left">' + (biz.iva || '<span class="t-muted">Elegila</span>') + "</span>" + (canEdit ? FB.icon("chevron-down", "icon-s") : "") + "</button></div>" +
        bf("pos", "Punto de venta", "De 1 a 99.999", "numeric") + bf("phone", "Teléfono", "11 5555-0100", "tel") +
        '<div class="field"><span class="label">Logo</span><div class="row-flex" style="gap:12px"><span class="logo-box">' + (biz.name ? '<img src="../../common/brand/isotype.svg" alt="">' : FB.icon("image", "icon")) + "</span>" + (canEdit ? '<button class="btn btn-soft sm" data-logo>' + FB.icon("image", "icon-s") + (biz.name ? "Cambiar" : "Elegir el logo") + "</button>" : "") + "</div></div></div></div>";
    }
    return '<div class="card">' + (p.title ? '<div class="card-title">' + p.title + "</div>" : "") + p.items.map(itemHtml).join("") + "</div>";
  }
  function renderCategories(root) {
    var box = $("[data-cats]", root); if (!box) return;
    box.innerHTML = '<div class="rows">' + categories.map(function (c, i) {
      var used = c[1] > 0;
      return '<div class="r' + (c[2] ? "" : " is-off") + '" style="padding-right:6px"><span class="grow">' + esc(c[0]) + ' <span class="t-detail">' + (c[2] ? "" : "dada de baja · ") + (used ? c[1] + (c[1] === 1 ? " gasto" : " gastos") : "sin gastos") + "</span></span>" +
        (canEdit && c[2] ? '<button class="btn btn-plain sm" data-cat-off="' + i + '">' + (used ? "Dar de baja" : "Borrar") + "</button>" : "") + "</div>";
    }).join("") + "</div>";
  }

  function openGroupPage(id, focusId) {
    var g = GROUPS.filter(function (x) { return x.id === id; })[0]; if (!g) return;
    if (openPage) openPage.close();
    var body = '<div class="stack-lg" style="padding-bottom:16px"><div class="grp-head"><span class="tile">' + FB.icon(g.icon, "icon-s") + '</span><h2>' + g.name + '</h2></div>' + g.panels.map(panelHtml).join("") + "</div>";
    openGroup = g.id;
    openPage = FB.page({ title: "", back: "Administración", body: body, onClose: function () { openPage = null; openGroup = null; refreshList(); } });
    renderCategories(openPage.el);
    wire(openPage.el);
    if (focusId) setTimeout(function () { var s = $('[data-setting="' + focusId + '"]', openPage.el); if (s) { s.scrollIntoView({ block: "start" }); s.classList.add("saved"); } }, 320);
  }

  /* ---------- Guardar (R2) ---------- */
  function msg(el, html, cls) { var m = el.closest(".set").querySelector(".msg"); m.innerHTML = html ? '<div class="error-text' + (cls ? " " + cls : "") + '">' + FB.icon(cls === "race" ? "users" : "circle-alert", "icon-s") + "<span>" + html + "</span></div>" : ""; }
  function flash(el) { var s = el.closest(".set"); if (!s) return; s.classList.remove("saved"); void s.offsetWidth; s.classList.add("saved"); }
  function saved(name, before, after, undo, el) { flash(el); FB.toast(esc(name) + ": " + esc(before) + " → <b>" + esc(after) + "</b>", { ok: true, undo: undo || null }); }
  function bad(input, on) { input.closest(".input-group").classList.toggle("is-invalid", on); }
  var raced = false;
  function saveNumber(input) {
    var s = findSetting(input.dataset.num), v = parse(input.value), before = V[s.id];
    if (input.value.trim() === "" && before === null) return;
    var wrong = isNaN(v) || v < s.min || v > s.max || Math.floor(v) !== v;
    bad(input, wrong);
    if (wrong) { msg(input, "No se guardó: va un número entero. " + rangeText(s) + "."); return; }
    if ((s.id === "count-b" && v + V["count-a"] > 100) || (s.id === "count-a" && v + V["count-b"] > 100)) { bad(input, true); msg(input, "No se guardó: los A y los B juntos pasarían de 100 %."); return; }
    msg(input, "");
    if (v === before) { input.value = s.unit === "$" ? FB.thousands(v) : fmt(v); return; }
    if (race && s.id === "link-days" && !raced) { raced = true; V[s.id] = 15; input.value = "15"; msg(input, "No se guardó: Marcos Paz lo cambió recién y ahora vale <b>15 días</b>. Si querés otro, escribilo de nuevo.", "race"); return; }
    V[s.id] = v; input.value = s.unit === "$" ? FB.thousands(v) : fmt(v);
    saved(s.name, withUnit(before, s), withUnit(v, s), function () { V[s.id] = before; input.value = before === null ? "" : (s.unit === "$" ? FB.thousands(before) : fmt(before)); flash(input); }, input);
  }
  function chooseOption(id, v, el) {
    var s = findSetting(id), before = V[id];
    if (v === before) return;
    if (id === "rounding") { confirmRounding(v, el); return; }
    V[id] = v; paintChoice(id);
    saved(s.name, optLabel(s, before), optLabel(s, v), function () { V[id] = before; paintChoice(id); flash(el); }, el);
  }
  function paintChoice(id) {
    var root = openPage ? openPage.el : document, s = findSetting(id);
    var pb = $('[data-pick="' + id + '"] .grow', root); if (pb) pb.textContent = optLabel(s, V[id]);
    var seg = $('[data-choice="' + id + '"]', root); if (seg) $$("button", seg).forEach(function (b) { b.classList.toggle("is-selected", b.dataset.v === V[id]); });
  }
  function pickOption(id, btn) {
    var s = findSetting(id);
    FB.choose({ title: s.name, subtitle: id === "rounding" ? "Siempre para arriba" : "Vale en el momento para todas", current: V[id],
      options: s.options.map(function (o) { return { value: o[0], label: o[1] + (s.suffix || "") }; }), onPick: function (v) { chooseOption(id, v, btn); } });
  }
  function confirmRounding(v, el) {
    var stepLabel = optLabel(findSetting("rounding"), v);
    var n = { "500": 2184, "100": 3297, "5000": 3412, "10000": 3488, "1": 3501, "0.01": 3509 }[v] || 3412;
    var costs = FB.can("viewCosts");
    var ex = costs ? [["Martillo carpintero 27 mm", 23615.4], ["Tarugos nylon S8 con tope × 100", 5980], ["Látex interior blanco mate 4 L", 37152.75]] : [["Producto de ejemplo A", 15001], ["Producto de ejemplo B", 3630], ["Producto de ejemplo C", 1201.2]];
    var step = +v;
    function up(x, st) { return Math.ceil(Math.round(x * 100) / Math.round(st * 100)) * st; }
    function show(x, st) { var dec = st >= 1 ? 0 : st >= 0.1 ? 1 : 2; var p = x.toFixed(dec).split("."); return "$ " + FB.thousands(p[0]) + (dec ? "," + p[1] : ""); }
    var body = '<div class="stack"><p class="t-body" style="margin:0">Se recalculan <b>ahora</b> todos los precios guardados. El puesto a mano y el de un servicio no cambian.</p><div class="ex-rows">' +
      ex.map(function (e) { return '<div class="r"><span class="nm">' + e[0] + '</span><span class="now">' + show(up(e[1], step), step) + '</span><span class="was">Hoy ' + show(up(e[1], 1000), 1000) + (costs ? " · calculado " + show(e[1], 0.01) : "") + "</span></div>"; }).join("") +
      '</div><div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow">Cambian <b class="num">' + FB.thousands(n) + '</b> precios. Sin «Deshacer»: para volver, se elige el paso anterior.</span></div></div>';
    var done = false;
    var d = FB.sheet({ icon: "tags", title: "Redondeo a " + stepLabel, subtitle: "Hoy es $ 1.000", size: "tall", body: body,
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-ok data-net>Cambiar ' + FB.thousands(n) + " precios</button>",
      onClose: function () { if (!done) paintChoice("rounding"); } });
    $("[data-ok]", d.el).addEventListener("click", function () {
      FB.busy(this, 1600, "Recalculando " + FB.thousands(n) + " precios…", function () {
        var before = V.rounding; V.rounding = v; done = true; d.close("ok"); paintChoice("rounding"); flash(el);
        FB.toast("Redondeo: " + optLabel(findSetting("rounding"), before) + " → <b>" + stepLabel + "</b> · cambiaron " + FB.thousands(n) + " precios", { ok: true });
      });
    });
  }
  function saveDollar(input) {
    var v = parse(input.value);
    if (input.value.trim() === "" && dollar === null) return;
    var wrong = isNaN(v) || v <= 0 || v > 1000000 || Math.round(v * 100) !== v * 100;
    bad(input, wrong);
    if (wrong) { msg(input, "No se guardó: va un importe mayor que $ 0 y hasta $ 1.000.000, con hasta dos decimales."); return; }
    msg(input, "");
    if (v === dollar) return;
    var n = 1284, done = false;
    var d = FB.sheet({ icon: "circle-dollar-sign", title: "Dólar a " + money2(v), subtitle: "Hoy: " + money2(dollar),
      body: '<div class="stack"><p class="t-body" style="margin:0">Se recalculan ahora los precios con costo en dólares. Todo o nada, sin «Deshacer»: para volver, se carga la anterior.</p><div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow">Cambian <b class="num">' + FB.thousands(n) + "</b> precios.</span></div></div>",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-ok data-net>Cambiar ' + FB.thousands(n) + " precios</button>",
      onClose: function () { if (!done) input.value = dollar === null ? "" : money2(dollar).replace("$ ", ""); } });
    $("[data-ok]", d.el).addEventListener("click", function () {
      FB.busy(this, 1200, "Recalculando…", function () { var before = dollar; dollar = v; done = true; d.close("ok"); input.value = money2(v).replace("$ ", ""); flash(input); FB.toast("Dólar: " + money2(before) + " → <b>" + money2(v) + "</b> · cambiaron " + FB.thousands(n) + " precios", { ok: true }); });
    });
  }
  function saveMargin(input, root) {
    var i = +input.dataset.margin, v = parse(input.value), before = margins.slice();
    var wrong = isNaN(v) || v < 1 || v > 10000 || Math.floor(v) !== v;
    var dup = !wrong && margins.some(function (m, k) { return k !== i && m === v; });
    bad(input, wrong || dup);
    if (wrong) { msg(input, "No se guardó: va un entero de 1 a 10.000 %."); return; }
    if (dup) { msg(input, "No se guardó: ya hay un margen de " + fmt(v) + " %."); return; }
    msg(input, ""); if (v === margins[i]) return;
    margins[i] = v; margins.sort(function (a, b) { return b - a; }); repaint();
    function repaint() { $$("[data-margin]", root).forEach(function (inp, k) { inp.value = fmt(margins[k]); bad(inp, false); }); }
    saved("Márgenes rápidos", before.join(", ") + " %", margins.join(", ") + " %", function () { margins = before; repaint(); }, input);
  }
  function onCommit(inp, fn) {
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.dataset.committed = "1"; fn(); inp.blur(); } });
    inp.addEventListener("blur", function () { if (inp.dataset.committed) { delete inp.dataset.committed; return; } fn(); });
  }
  function wireInstallments(root) {
    var set = $('[data-setting="installments"]', root); if (!set) return;
    function redraw() { var old = $("[data-inst-rows]", set); var add = $("[data-add-inst]", set); if (add) add.remove(); old.insertAdjacentHTML("afterend", instHtml()); old.remove(); FB.decorate(set); wireInstallments(root); }
    $$("[data-inst]", set).forEach(function (inp) { onCommit(inp, function () {
      var i = +inp.dataset.inst, v = parse(inp.value);
      if (isNaN(v) || v < 0 || v > 200) { bad(inp, true); msg(inp, "No se guardó: el recargo va de 0 a 200 %."); return; }
      bad(inp, false); msg(inp, ""); if (v === installments[i][1]) return;
      var before = installments[i][1]; installments[i][1] = v;
      saved("Recargo en " + installments[i][0] + " cuotas", fmt(before) + " %", fmt(v) + " %", function () { installments[i][1] = before; redraw(); }, inp);
    }); });
    $$("[data-del-inst]", set).forEach(function (b) { b.addEventListener("click", function () {
      if (installments.length === 1) { msg(b, "No se puede: tiene que quedar al menos un renglón."); return; }
      var before = installments.map(function (r) { return r.slice(); }); var r = installments.splice(+b.dataset.delInst, 1)[0];
      redraw(); FB.toast("Cuotas de Crédito: se quitó " + r[0] + " cuotas", { undo: function () { installments = before; redraw(); } });
    }); });
    var add = $("[data-add-inst]", set);
    if (add) add.addEventListener("click", function () {
      if (installments.length >= 12) { msg(add, "No se puede: hay 12 renglones, el máximo."); return; }
      var d = FB.sheet({ icon: "credit-card", title: "Agregar cuotas", body: '<div class="stack"><div class="row-flex" style="gap:12px;align-items:flex-start"><div class="field" style="flex:1"><label for="in-n">Cuotas</label><input class="input" id="in-n" placeholder="De 1 a 24" inputmode="numeric"></div><div class="field" style="flex:1"><label for="in-r">Recargo</label><div class="input-group"><input class="input" id="in-r" value="0" inputmode="decimal"><span class="affix end">%</span></div></div></div><div class="error-text" hidden></div></div>',
        foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-ok>Agregar</button>' });
      $("[data-ok]", d.el).addEventListener("click", function () {
        var n = parse($("#in-n", d.el).value), r = parse($("#in-r", d.el).value), err = $(".error-text", d.el);
        var why = isNaN(n) || n < 1 || n > 24 || Math.floor(n) !== n ? "La cantidad va de 1 a 24 cuotas." : installments.some(function (x) { return x[0] === n; }) ? "Ya hay un renglón de " + n + " cuotas." : isNaN(r) || r < 0 || r > 200 ? "El recargo va de 0 a 200 %." : "";
        if (why) { err.hidden = false; err.innerHTML = FB.icon("circle-alert", "icon-s") + why; return; }
        d.close("ok"); installments.push([n, r]); installments.sort(function (a, b) { return a[0] - b[0]; }); redraw();
        FB.toast("Se agregó " + n + " cuotas con " + fmt(r) + " %", { ok: true, undo: function () { installments = installments.filter(function (x) { return x[0] !== n; }); redraw(); } });
      });
    });
  }
  function wire(root) {
    FB.decorate(root);
    if (!canEdit) { $$("[data-goto]", root).forEach(goto); return; }
    $$("[data-num]", root).forEach(function (i) { onCommit(i, function () { saveNumber(i); }); });
    $$("[data-margin]", root).forEach(function (i) { onCommit(i, function () { saveMargin(i, root); }); });
    $$("[data-surcharge]", root).forEach(function (i) { onCommit(i, function () {
      var k = +i.dataset.surcharge, v = parse(i.value), p = surcharges[k];
      var dec = String(i.value).split(",")[1];
      var wrong = isNaN(v) || v < -50 || v > 100 || (dec && dec.length > 2);
      bad(i, !!wrong); if (wrong) { msg(i, "No se guardó: de −50 % (descuento) a 100 % (recargo), con hasta dos decimales."); return; }
      msg(i, ""); if (v === p[2]) return;
      var before = p[2]; p[2] = v; i.value = fmt(v);
      saved("Recargo con " + p[1], fmt(before) + " %", fmt(v) + " %", function () { p[2] = before; i.value = fmt(before); }, i);
    }); });
    var dl = $("[data-dollar]", root); if (dl) onCommit(dl, function () { saveDollar(dl); });
    $$("[data-pair]", root).forEach(function (i) { onCommit(i, function () {
      var k = +i.dataset.pair, v = parse(i.value), max = k ? 10000 : 1000;
      if (isNaN(v) || v < 1 || v > max || Math.floor(v) !== v) { bad(i, true); msg(i, "No se guardó: el porcentaje va de 1 a 1.000 % y la cantidad, de 1 a 10.000."); return; }
      bad(i, false); msg(i, ""); if (v === bigAdjust[k]) return;
      var before = bigAdjust[k]; bigAdjust[k] = v; i.value = fmt(v);
      saved("Ajuste grande · " + (k ? "cantidad" : "porcentaje"), fmt(before) + (k ? "" : " %"), fmt(v) + (k ? "" : " %"), function () { bigAdjust[k] = before; i.value = fmt(before); }, i);
    }); });
    $$("[data-pick]", root).forEach(function (b) { b.addEventListener("click", function () { pickOption(b.dataset.pick, b); }); });
    $$(".segmented[data-choice] button", root).forEach(function (b) { b.addEventListener("click", function () { chooseOption(b.parentNode.dataset.choice, b.dataset.v, b); }); });
    wireInstallments(root);
    $$("[data-goto]", root).forEach(goto);
    // El negocio
    $$("[data-biz]", root).forEach(function (i) { onCommit(i, function () {
      var id = i.dataset.biz, before = biz[id], v = i.value.trim();
      if (v === before) return;
      if (id === "pos" && v && (isNaN(parse(v)) || parse(v) < 1 || parse(v) > 99999)) { i.classList.add("is-invalid"); i.insertAdjacentHTML("afterend", '<div class="error-text" data-err>' + FB.icon("circle-alert", "icon-s") + "No se guardó: va de 1 a 99.999.</div>"); return; }
      i.classList.remove("is-invalid"); var e = i.parentNode.querySelector("[data-err]"); if (e) e.remove();
      biz[id] = v; FB.toast($('label[for="' + i.id + '"]', root).textContent + ": guardado", { ok: true, undo: function () { biz[id] = before; i.value = before; } });
    }); });
    var iva = $("[data-iva]", root); if (iva) iva.addEventListener("click", function () {
      FB.menu({ title: "Condición frente al IVA", items: ["Responsable inscripto", "Monotributista", "Exento"].map(function (o) { return { label: o, end: o === biz.iva ? '<span class="pill pine">Ahora</span>' : "", onClick: function () { var before = biz.iva; biz.iva = o; $(".grow", iva).textContent = o; FB.toast("Condición frente al IVA: <b>" + o + "</b>", { ok: true, undo: function () { biz.iva = before; $(".grow", iva).innerHTML = before || '<span class="t-muted">Elegila</span>'; } }); } }; }) });
    });
    var lg = $("[data-logo]", root); if (lg) lg.addEventListener("click", function () {
      FB.menu({ title: "El logo", subtitle: "PNG o JPG, se ve en la factura", items: [{ icon: "image", label: "Elegir de la galería", onClick: function () { FB.toast("En la maqueta, se abre la galería del celular", { icon: "info" }); } }, { icon: "folder-open", label: "Elegir un archivo", onClick: function () { FB.toast("En la maqueta, se abren los archivos del celular", { icon: "info" }); } }] });
    });
    // ARCA (R16.3)
    var at = $('[data-arca="test"]', root); if (at) at.addEventListener("click", function () { FB.busy(at, 1300, "Probando con ARCA…", function () { $(".arca-msg", root).innerHTML = '<div class="notice success">' + FB.icon("circle-check", "icon") + '<span class="grow">ARCA aceptó el certificado: anda.</span></div>'; }); });
    var ac = $('[data-arca="change"]', root); if (ac) ac.addEventListener("click", function () {
      var d = FB.sheet({ icon: "shield-check", title: "Cambiar el CUIT y el certificado", subtitle: "Solo el Superadministrador", body: '<div class="stack"><div class="field"><label for="arca-cuit">CUIT del negocio</label><input class="input num" id="arca-cuit" value="30-11111111-8" inputmode="numeric"></div><div class="field"><span class="label">Certificado</span><button class="btn btn-soft">' + FB.icon("file-check", "icon-s") + 'Elegir el archivo .crt</button><span class="help">Queda guardado cifrado y no se vuelve a mostrar.</span></div></div>',
        foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-ok data-net>Guardar y probar</button>' });
      $("[data-ok]", d.el).addEventListener("click", function () { FB.busy(this, 1300, "Probando con ARCA…", function () { d.close("ok"); FB.toast("Certificado guardado: ARCA lo aceptó", { ok: true }); }); });
    });
    // Categorías (R20.2, R20.3)
    var cadd = $("[data-cat-add]", root);
    if (cadd) { cadd.addEventListener("click", function () { addCategory(root); }); $("#cat-new", root).addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); addCategory(root); } }); }
    var cats = $("[data-cats]", root);
    if (cats) cats.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat-off]"); if (!b) return;
      var i = +b.dataset.catOff, c = categories[i], m = $(".cat-msg", root);
      if (categories.filter(function (x) { return x[2]; }).length === 1) { m.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "No se puede: siempre queda al menos una categoría.</div>"; return; }
      m.innerHTML = "";
      if (c[1] > 0) { c[2] = false; renderCategories(root); FB.toast("«" + esc(c[0]) + "» dada de baja: sus gastos la conservan", { undo: function () { c[2] = true; renderCategories(root); } }); }
      else { categories.splice(i, 1); renderCategories(root); FB.toast("Borraste «" + esc(c[0]) + "»", { undo: function () { categories.splice(i, 0, c); renderCategories(root); } }); }
    });
  }
  function goto(b) { b.addEventListener("click", function () { openGroupPage(b.dataset.goto, "offline-hours"); }); }
  function addCategory(root) {
    var inp = $("#cat-new", root), v = inp.value.trim(), m = $(".cat-msg", root);
    function norm(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
    if (!v) { m.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "Escribí el nombre de la categoría.</div>"; return; }
    if (categories.some(function (c) { return norm(c[0]) === norm(v); })) { m.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "Ya existe «" + esc(v) + "»: el nombre no se repite.</div>"; return; }
    m.innerHTML = ""; categories.push([v, 0, true]); inp.value = ""; renderCategories(root);
    var rows = $$("[data-cats] .r", root); if (rows.length) rows[rows.length - 1].classList.add("enter-row");
    FB.toast("Agregaste «" + esc(v) + "»", { ok: true, undo: function () { categories = categories.filter(function (c) { return c[0] !== v; }); renderCategories(root); } });
  }

  /* ---------- El núcleo y las extensiones (06 · R23) ----------
     Sin «Administración completa» quedan los del núcleo (R23.1): el redondeo, los márgenes rápidos, la zona
     horaria, los datos del negocio, el CUIT y el certificado, el monto para pedir el DNI y las categorías de
     gastos; los demás valen con su valor de arranque sin verse (R23.2). Con ella, los de cada extensión se
     ven solo con esa extensión instalada (R23.4); la tarjeta de la IA llega con «IA» (R13.20). Lo instalado
     sale del panel «Estados» («Extensiones instaladas») o de la tienda. */
  var CORE_ITEMS = ["rounding", "margins", "dni-amount"], CORE_KINDS = ["arca", "categories", "business"];
  var ITEM_EXT = { dollar: "dollar-products", "dollar-days": "dollar-products", "offline-diff": "offline", "offline-hours": "offline", "link-days": "mirror" };
  var PANEL_EXT = { "Los conteos": "counts", "Mejoras y errores": "tickets", "Procesos": "processes" };
  var GROUP_EXT = { ai: "ai", offline: "offline", "connect-ai": "connect-ai" };
  function pruneGroups() {
    var inst = FB.ext.installed, full = inst("admin-full");
    // 06 · R23.8: los números de «Conectar una IA», con la extensión y con «Administración completa»
    var at = GROUPS.map(function (g) { return g.id; }).indexOf("ai") + 1;
    GROUPS.splice(at, 0, { id: "connect-ai", name: "IA conectadas", icon: "plug", key: "K", panels: [{ items: [
      N("ai-confirm", "Minutos para confirmar lo que pide una IA", "Si no se confirma en ese tiempo, vence sin hacerse.", 1, 60, 10, "min"),
      N("ai-rate", "Pedidos por minuto de cada conexión", "Pasado el tope, la IA recibe que espere.", 1, 300, 30, "por min"),
      N("ai-rows", "Renglones por respuesta", "Una respuesta más larga se trae de a partes.", 10, 1000, 100, "renglones"),
      N("ai-days", "Días que dura una conexión", "Vencida, la IA lleva a autorizar de nuevo.", 1, 365, 30, "días")
    ] }] });
    GROUPS = GROUPS.filter(function (g) { return !GROUP_EXT[g.id] || inst(GROUP_EXT[g.id]); });
    GROUPS.forEach(function (g) {
      g.panels = g.panels.filter(function (p) {
        if (p.title && PANEL_EXT[p.title] && !inst(PANEL_EXT[p.title])) return false;
        if (p.kind) return p.kind === "ai-card" || CORE_KINDS.indexOf(p.kind) >= 0 || full;
        p.items = p.items.filter(function (s) { return (!ITEM_EXT[s.id] || inst(ITEM_EXT[s.id])) && (full || CORE_ITEMS.indexOf(s.id) >= 0); });
        return p.items.length > 0;
      });
    });
    GROUPS = GROUPS.filter(function (g) { return g.panels.length > 0; });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; main = $(".screen") || main; $$ = FB.$$;
    pruneGroups();
    canEdit = FB.can("settings");
    GROUPS.forEach(function (g) { g.panels.forEach(function (p) { (p.items || []).forEach(function (s) { if (s.kind === "number" || s.kind === "choice") V[s.id] = s.value; }); }); });
    refreshList();
    main.addEventListener("click", function (e) { var b = e.target.closest("[data-group]"); if (b) openGroupPage(b.dataset.group); });
    if (q0.get("g")) openGroupPage(q0.get("g"));
    FB.addState({ id: "admin", label: "Administración", value: fresh ? "fresh" : "used", options: [["used", "En uso"], ["fresh", "Instalación nueva: falta cargar"]], onChange: function (v) { FB.reloadWith("admin", v); } });
    FB.addState({ id: "super", label: "Superadministrador", value: isSuper ? "1" : "0", options: [["0", "No: Administrador"], ["1", "Sí: CUIT y certificado"]], onChange: function (v) { FB.reloadWith("super", v); } });
    FB.addState({ id: "race", label: "Dos a la vez", value: race ? "1" : "0", options: [["0", "Nadie más cambia nada"], ["1", "Marcos cambia los días del vínculo antes"]], onChange: function (v) { FB.reloadWith("race", v); } });
    FB.addState({ id: "g", label: "Grupo abierto", value: q0.get("g") || "", options: [["", "Ninguno"]].concat(GROUPS.map(function (g) { return [g.id, g.name]; })), onChange: function (v) { FB.reloadWith("g", v); } });
  });
})();
