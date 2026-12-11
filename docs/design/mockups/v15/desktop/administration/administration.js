/* Más → Administración (06 · pantalla 1): los ajustes para todos, agrupados por tema (R1.3), con los
   que suma cada capítulo (08, 09, 10, 11, 12, 13, 14, 15, 16, 17). Se guarda al cambiar, con «Deshacer»
   5 segundos (R2.1); el redondeo y la cotización del dólar se confirman antes (R3.4, R14.2); un número
   fuera de su rango no se guarda y dice el rango en el lugar (R2.2). */
(function () {
  "use strict";
  var FB, $, $$;
  var q0 = new URLSearchParams(location.search);
  var fresh = q0.get("admin") === "fresh";
  var isSuper = q0.get("super") === "1";
  var race = q0.get("race") === "1";
  var canEdit = true;

  /* ---------- Los ajustes ---------- */
  function N(id, name, what, min, max, value, unit, o) { return Object.assign({ kind: "number", id: id, name: name, what: what, min: min, max: max, value: value, unit: unit }, o || {}); }
  function C(id, name, what, options, value, o) { return Object.assign({ kind: "choice", id: id, name: name, what: what, options: options, value: value }, o || {}); }
  var STEPS = [["0.01", "Sin redondeo"], ["0.05", "$ 0,05"], ["0.1", "$ 0,10"], ["0.5", "$ 0,50"], ["1", "$ 1"], ["5", "$ 5"], ["10", "$ 10"], ["50", "$ 50"], ["100", "$ 100"], ["500", "$ 500"], ["1000", "$ 1.000"], ["5000", "$ 5.000"], ["10000", "$ 10.000"]];

  var GROUPS = [
    { id: "prices", name: "Precios", icon: "tags", key: "R", panels: [
      { items: [
        C("rounding", "Redondeo", "A qué múltiplo se lleva, siempre para arriba, el precio que calcula el sistema. Cambiarlo recalcula todos los precios.", STEPS, "1000", { select: true, confirm: "rounding" }),
        { kind: "margins", id: "margins", name: "Márgenes rápidos", what: "Los cinco atajos para elegir el margen de un producto, con las teclas 1 a 5. Cambiarlos no toca ningún producto." },
        N("old-cost", "Días de un costo viejo", "Desde cuántos días un costo ya no cuenta para elegir el proveedor más barato.", 7, 730, 90, "días")
      ] },
      { title: "Las fotos de los productos", icon: "camera", items: [
        N("photo-mb", "Tamaño máximo de una foto", "Vale desde la próxima foto que se pone; las guardadas quedan como están.", 1, 30, 20, "MB")
      ] }
    ] },
    { id: "lists", name: "Listas de precios", icon: "file-spreadsheet", key: "L", panels: [
      { items: [
        { kind: "dollar", id: "dollar", name: "Cotización del dólar", what: "Cuántos pesos vale un dólar, para los costos que vienen en dólares. Es una sola para todo el negocio." },
        N("dollar-days", "Días sin cambiar la cotización", "Desde cuántos días sin cambiarla queda la anomalía «Cotización sin actualizar».", 1, 90, 7, "días"),
        N("review-pct", "Cuánto cambia un costo para revisarlo", "Desde qué cambio un costo se marca «para revisar» al ver qué cambia una lista. También lo usa Compras.", 1, 1000, 50, "%"),
        N("drop-pct", "Bajas que avisan antes de aplicar", "Qué parte de los productos de un proveedor tiene que dar de baja una lista para avisarlo antes.", 1, 100, 20, "%")
      ] },
      { title: "Los archivos de las listas", icon: "hard-drive", items: [
        N("list-mb", "Tamaño máximo del archivo", "De una planilla o un PDF que se sube.", 1, 100, 30, "MB"),
        N("rows-warn", "Desde cuántas filas se avisa", "Antes de leer una planilla muy grande se pregunta. No es un tope.", 1000, 10000000, 200000, "filas"),
        N("files-mb", "Cuánto ocupan entre todos", "Al pasarlo se borran los más viejos; el más nuevo queda siempre.", 10, 100000, 100, "MB"),
        N("unapplied-days", "Días del archivo de una lista que no se aplicó", "A los cuántos días se borra solo.", 1, 3650, 30, "días")
      ] }
    ] },
    { id: "ai", name: "IA", icon: "bot", key: "A", panels: [{ kind: "ai-card" }] },
    { id: "sell", name: "Vender", icon: "shopping-cart", key: "V", panels: [
      { items: [
        N("disc-cap", "Tope de descuento", "Hasta qué porcentaje descuenta cualquiera que vende. Con 0, todo descuento pide el permiso.", 0, 100, 10, "%"),
        N("holds", "Ventas en espera", "Cuántas a la vez por dispositivo.", 1, 20, 5, ""),
        { kind: "surcharges", id: "surcharges", name: "Recargo o descuento por medio de pago", what: "Un porcentaje por medio: negativo es descuento. De −50 % a 100 %, con hasta dos decimales." },
        { kind: "installments", id: "installments", name: "Cuotas de Crédito", what: "Las cantidades de cuotas que se ofrecen, cada una con su recargo. De 1 a 12 renglones." },
        N("quote-days", "Vigencia de los presupuestos", "Los días que vale un presupuesto, y el precio de un pedido de cliente.", 1, 90, 7, "días"),
        N("pickup-days", "Días para retirar un pedido", "Desde el aviso al cliente hasta «Sin retirar».", 1, 365, 30, "días"),
        N("return-days", "Plazo de cambios y devoluciones", "Los días desde la venta.", 1, 365, 15, "días"),
        N("warranty", "Garantía de lo fallado", "Los meses en que se acepta algo fallado.", 1, 60, 6, "meses"),
        N("offline-diff", "Diferencia de precio sin conexión", "Desde qué diferencia una venta hecha sin conexión va a las anomalías.", 1, 100, 10, "%")
      ] }
    ] },
    { id: "invoice", name: "La factura", icon: "receipt", key: "F", panels: [
      { items: [
        N("dni-amount", "Monto para identificar al comprador", "Desde qué total una venta a consumidor final pide el DNI.", 1, 1000000000, fresh ? null : 10000000, "$", { money: true }),
        N("pending-days", "Plazo de una factura pendiente", "Los días que se reintenta sola antes de la anomalía «Factura sin emitir».", 1, 10, 5, "días"),
        N("pdf-days", "Días del enlace a la factura", "A los cuántos días vence el enlace al PDF que se manda.", 1, 365, 30, "días")
      ] },
      { title: "El CUIT y el certificado de ARCA", icon: "shield-check", kind: "arca" }
    ] },
    { id: "warehouse", name: "Depósito", icon: "warehouse", key: "D", panels: [
      { items: [
        { kind: "pair", id: "big-adjust", name: "Ajuste grande", what: "Un ajuste de stock va a las anomalías si se pasa de las dos cosas a la vez. Es también el tope de las diferencias de un conteo." }
      ] },
      { title: "Los conteos", icon: "clipboard-list", items: [
        N("count-days", "Días de ventas que se miran", "Para ordenar los productos por lo que se mueven.", 30, 365, 90, "días"),
        N("count-a", "Cuánto de lo que se mueve son los A", "Juntos, los A y los B no pasan de 100 %.", 50, 95, 80, "%"),
        N("count-b", "Cuánto de lo que se mueve son los B", "Juntos, los A y los B no pasan de 100 %.", 1, 49, 15, "%"),
        N("count-ma", "Cada cuántos meses se cuentan los A", "", 1, 12, 1, "meses"),
        N("count-mb", "Cada cuántos meses se cuentan los B", "", 1, 24, 3, "meses"),
        N("count-mc", "Cada cuántos meses se cuentan los C", "", 1, 36, 6, "meses"),
        N("count-open", "Conteo abierto hace mucho", "A los cuántos días un conteo abierto va a las anomalías.", 1, 90, 7, "días")
      ] }
    ] },
    { id: "purchases", name: "Compras", icon: "truck", key: "C", panels: [
      { items: [
        N("late-days", "Pedido «Atrasado»", "A los cuántos días de enviado un pedido a un proveedor.", 1, 90, 7, "días"),
        N("total-diff", "Diferencia en el total de un comprobante", "Desde qué diferencia con la suma de sus renglones va a las anomalías. Con 0, cualquiera.", 0, 1000000, 1000, "$", { money: true }),
        N("receipt-photos", "Fotos por comprobante", "", 1, 30, 10, "fotos"),
        N("receipt-mb", "Tamaño máximo del PDF de un comprobante", "", 1, 50, 10, "MB")
      ] }
    ] },
    { id: "customers", name: "Clientes", icon: "users", key: "T", panels: [
      { items: [N("debt-days", "Deuda «Atrasada»", "Desde cuántos días. Con 30, una deuda está atrasada desde el día 31.", 1, 365, 30, "días")] }
    ] },
    { id: "cash", name: "Caja y negocio", icon: "calculator", key: "J", panels: [
      { items: [
        N("cash-diff", "Diferencia de caja", "Hasta qué diferencia un cierre se guarda sin ir a las anomalías. Vale también contra el posnet y el banco.", 0, 1000000, 1000, "$", { money: true }),
        N("float", "Fondo para el cambio", "Lo que se propone dejar en el cajón al cerrar. Se cargó al instalar.", 0, 10000000, 30000, "$", { money: true }),
        N("unclosed-days", "Días sin cerrar la caja", "A los cuántos días queda la anomalía «La caja no se cerró».", 1, 30, 2, "días"),
        N("no-rotate", "Días para «no rota»", "Sin ninguna venta desde entonces, un producto con stock no rota.", 30, 730, 90, "días")
      ] },
      { title: "Las categorías de gastos", icon: "wallet", kind: "categories" }
    ] },
    { id: "business", name: "El negocio", icon: "store", key: "N", panels: [{ kind: "business" }] },
    { id: "access", name: "Acceso", icon: "lock", key: "S", panels: [
      { items: [
        C("idle", "Tiempo sin uso", "Después de cuánto sin usarla se cierra una sesión. Vale en el momento para todas.", [["15", "15 min"], ["30", "30 min"], ["60", "60 min"], ["120", "120 min"]], "60"),
        C("cap", "Tope desde que se entró", "Cuánto dura una sesión como mucho. Vale en el momento para todas.", [["4", "4 h"], ["8", "8 h"], ["12", "12 h"], ["24", "24 h"]], "8"),
        N("link-days", "Días del vínculo", "Cuánto dura el vínculo entre celular y computadora desde la última vez que estuvieron en espejo.", 1, 365, 30, "días")
      ] },
      { title: "La entrada", icon: "log-in", items: [
        C("offline-hours", "Horas para entrar y trabajar sin conexión", "Desde el último contacto con el servidor. Más horas es más tiempo en que un celular perdido se abre sin que el servidor se entere.", [["4", "4"], ["8", "8"], ["12", "12"], ["24", "24"], ["48", "48"], ["72", "72"]], "24", { suffix: "horas" }),
        N("google-min", "Intentos por minuto con Google", "Por dispositivo.", 3, 60, 10, "por min"),
        N("fp-min", "Intentos por minuto con la huella", "Por dispositivo.", 3, 60, 20, "por min"),
        N("failed-hour", "Intentos fallidos por hora", "Por cuenta.", 5, 100, 20, "por hora")
      ] }
    ] },
    { id: "offline", name: "Sin conexión", icon: "wifi-off", key: "X", panels: [
      { items: [
        { kind: "info", id: "offline-same", name: "Horas para trabajar sin conexión", what: "Son las mismas que para entrar: un solo ajuste para las dos cosas.", link: ["access", "Están en «La entrada»: 24 horas"] },
        N("stale-days", "Copia vieja", "A los cuántos días una copia avisa que está vieja.", 1, 30, 3, "días"),
        N("red-hours", "Luz en rojo", "A las cuántas horas de algo sin mandar.", 1, 24, 4, "horas")
      ] }
    ] },
    { id: "tickets", name: "Mejoras y procesos", icon: "bug", key: "M", panels: [
      { title: "Mejoras y errores", icon: "message-circle", items: [
        N("ticket-photos", "Fotos por aviso", "Además de la captura de la pantalla.", 0, 10, 3, "fotos"),
        N("ticket-days", "Días para borrar capturas y fotos", "Desde que un aviso queda «Resuelto» o «No se hace». El texto y los mensajes quedan.", 1, 365, 90, "días")
      ] },
      { title: "Procesos", icon: "workflow", items: [
        N("process-max", "Cuántos procesos puede haber", "", 1, 500, 50, "procesos"),
        N("step-max", "Pasos y decisiones por dibujo", "", 10, 300, 60, "pasos")
      ] }
    ] }
  ];

  var V = {};          // los valores de ahora
  var margins = [300, 200, 100, 50, 25];
  var surcharges = [["cash", "Efectivo", 0], ["card", "Débito", 0], ["transfer", "Transferencia o QR", 0], ["account", "Cuenta corriente", 0]];
  var installments = [[1, 0], [3, 0], [6, 0]];
  var categories = [["Sueldos", 4, true], ["Alquiler", 2, true], ["Servicios", 6, true], ["Impuestos", 3, true], ["Flete", 5, true], ["Mantenimiento", 0, true], ["Otros", 1, true]];
  var bigAdjust = [50, 10];
  var dollar = fresh ? null : 1045.5;
  var rounding = "1000";

  function esc(s) { return FB.esc(s == null ? "" : s); }
  function fmt(n, s) {
    if (n === null || n === undefined) return "";
    if (s && s.money) return FB.thousands(n);
    return String(n).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function parse(str) {
    var t = String(str).trim().replace(/\./g, "").replace(",", ".");
    if (t === "" || !/^-?\d+(\.\d+)?$/.test(t)) return NaN;
    return +t;
  }
  function rangeText(s) {
    var u = s.unit === "$" ? "" : s.unit ? " " + s.unit : "";
    if (s.unit === "$") return "$ " + FB.thousands(s.min) + " a $ " + FB.thousands(s.max);
    return fmt(s.min) + " a " + fmt(s.max) + u;
  }
  function withUnit(v, s) { return s.unit === "$" ? "$ " + FB.thousands(v) : fmt(v) + (s.unit ? (s.unit === "%" ? " %" : " " + s.unit) : ""); }

  /* ---------- Pintar ---------- */
  function settingShell(s, ctl, extraCls) {
    // 1.5: la línea que explica qué cambia va al «?» al lado del nombre; a la vista quedan el nombre, el rango y el valor
    return '<div class="setting' + (canEdit ? "" : " is-readonly") + (extraCls || "") + '" data-setting="' + s.id + '" tabindex="-1"><div class="s-name">' + esc(s.name) +
      (s.what ? '<button class="help-q" data-help="' + esc(String(s.what).replace(/<[^>]+>/g, "")) + '" data-help-title="' + esc(s.name) + '" aria-label="Qué cambia">?</button>' : "") + "</div>" +
      '<div class="s-what"></div><div class="s-ctl">' + ctl + '</div><div class="s-msg"></div></div>';
  }
  function numberCtl(s) {
    var v = V[s.id];
    var affix = s.unit === "$" ? '<span class="affix">$</span>' : "";
    var end = s.unit && s.unit !== "$" ? '<span class="affix end">' + s.unit + "</span>" : "";
    return '<span class="s-range">' + rangeText(s) + "</span>" +
      '<div class="input-group' + (s.unit === "$" ? " wide" : "") + '">' + affix + '<input class="input num" data-num="' + s.id + '" value="' + (v === null ? "" : fmt(v, s)) + '" placeholder="' + (v === null ? "Falta cargarlo" : "") + '" inputmode="decimal" aria-label="' + esc(s.name) + '"' + (canEdit ? "" : " readonly") + ">" + end + "</div>";
  }
  function choiceCtl(s) {
    var v = V[s.id];
    if (s.select) return '<select class="select" data-choice="' + s.id + '" aria-label="' + esc(s.name) + '"' + (canEdit ? "" : " disabled") + ">" + s.options.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
    return '<div class="segmented" data-choice="' + s.id + '" role="radiogroup" aria-label="' + esc(s.name) + '">' + s.options.map(function (o) { return '<button role="radio" data-v="' + o[0] + '" class="' + (o[0] === v ? "is-selected" : "") + '"' + (canEdit ? "" : " disabled") + ">" + o[1] + "</button>"; }).join("") + "</div>" + (s.suffix ? '<span class="t-detail">' + s.suffix + "</span>" : "");
  }
  function itemHtml(s) {
    if (s.kind === "number") return settingShell(s, numberCtl(s));
    if (s.kind === "choice") return settingShell(s, choiceCtl(s));
    if (s.kind === "info") return settingShell(s, '<button class="link" data-goto-group="' + s.link[0] + '" style="font-weight:700">' + s.link[1] + "</button>");
    // 06 · R1.3: a la vista, el rango corto (como en el celular, R4: enteros de 1 a 10.000 %, sin repetirse)
    if (s.kind === "margins") return settingShell(s, '<span class="s-range">1 a 10.000 %</span><div class="margins">' + margins.map(function (m, i) { return '<label class="m"><div class="input-group"><input class="input num" data-margin="' + i + '" value="' + fmt(m) + '" aria-label="Margen rápido ' + (i + 1) + '"' + (canEdit ? "" : " readonly") + '><span class="affix end">%</span></div><small>Tecla ' + (i + 1) + "</small></label>"; }).join("") + "</div>");
    if (s.kind === "dollar") {
      var ctl = '<span class="s-range">Hasta $ 1.000.000</span><div class="input-group wide"><span class="affix">$</span><input class="input num" data-dollar value="' + (dollar === null ? "" : FB.thousands(Math.floor(dollar)) + "," + ("0" + Math.round((dollar % 1) * 100)).slice(-2)) + '" placeholder="Falta cargarla" aria-label="Cotización del dólar"' + (canEdit ? "" : " readonly") + "></div>";
      return settingShell(Object.assign({}, s, { what: s.what + (dollar === null ? ' <span class="missing">' + FB.icon("circle-alert", "icon-s") + "Falta cargarla: lo que viene en dólares dice «sin precio».</span>" : " Desde el 02/12/2026.") }), ctl);
    }
    if (s.kind === "surcharges") return settingShell(s, "") .replace('<div class="s-msg"></div>', '<div class="s-msg"></div><div class="pay-grid" style="grid-column:1/-1">' + surcharges.map(function (p, i) {
      return '<label class="pay"><span class="pay-dot" style="background:var(--' + p[0] + ')"></span><span class="grow">' + p[1] + '</span><div class="input-group"><input class="input num" data-surcharge="' + i + '" value="' + fmt(p[2]) + '" aria-label="Recargo con ' + p[1] + '"' + (canEdit ? "" : " readonly") + '><span class="affix end">%</span></div></label>';
    }).join("") + "</div>");
    if (s.kind === "installments") return settingShell(s, canEdit ? '<button class="btn sm" data-act="add-inst">' + FB.icon("plus", "icon-s") + "Agregar cuotas</button>" : "").replace('<div class="s-msg"></div>', '<div class="s-msg"></div><div class="mini-list inst-list" style="grid-column:1/-1;grid-template-columns:repeat(3,minmax(0,1fr))">' + installments.map(function (r, i) {
      return '<div class="mini-row"><span class="grow"><b class="num">' + r[0] + "</b> " + (r[0] === 1 ? "cuota" : "cuotas") + '</span><div class="input-group" style="width:110px;height:32px"><input class="input num" data-inst="' + i + '" value="' + fmt(r[1]) + '" aria-label="Recargo en ' + r[0] + ' cuotas"' + (canEdit ? "" : " readonly") + '><span class="affix end">%</span></div>' + (canEdit ? '<button class="btn btn-plain btn-icon sm" data-act="del-inst" data-i="' + i + '" aria-label="Quitar ' + r[0] + ' cuotas" title="Quitar">' + FB.icon("x", "icon-s") + "</button>" : "") + "</div>";
    }).join("") + "</div>");
    if (s.kind === "pair") return settingShell(s, '<span class="s-range">1 a 1.000 % y 1 a 10.000</span><div class="input-group" style="width:110px"><input class="input num" data-pair="0" value="' + bigAdjust[0] + '" aria-label="Porcentaje del ajuste grande"' + (canEdit ? "" : " readonly") + '><span class="affix end">%</span></div><span class="t-detail">y</span><div class="input-group" style="width:150px"><input class="input num" data-pair="1" value="' + bigAdjust[1] + '" aria-label="Cantidad del ajuste grande"' + (canEdit ? "" : " readonly") + '><span class="affix end">en su unidad</span></div>');
    return "";
  }
  function panelHtml(p, g) {
    if (p.kind === "ai-card") {
      return '<div class="panel"><div class="setting"><div class="s-name">' + FB.icon("bot", "icon-s") + 'Usar la IA <span class="pill success">' + FB.icon("circle-check", "icon-s") + 'Prendida</span><button class="help-q" data-help="Las cinco funcionalidades están prendidas. La clave termina en a9F2. La aplicación anda entera sin IA." data-help-title="La IA" aria-label="Qué es">?</button></div><div class="s-what quiet">US$ 6,40 de US$ 20 este mes</div><div class="s-ctl"><button class="btn" data-go="ai-settings" data-key="I">' + FB.icon("settings", "icon-s") + "Abrir IA</button></div></div></div>";
    }
    if (p.kind === "arca") {
      var ctl = isSuper ? '<button class="btn sm" data-act="arca-test">' + FB.icon("plug-zap", "icon-s") + 'Probar</button><button class="btn sm" data-act="arca-change">' + FB.icon("pen-line", "icon-s") + "Cambiar</button>" : '<span class="quieter">Solo el Superadministrador</span>';
      return '<div class="panel"><div class="panel-title">' + FB.icon(p.icon, "icon-s") + p.title + '</div><div class="setting"><div class="s-name">CUIT <span class="num">30-11111111-8</span> · certificado cargado <span class="pill success">' + FB.icon("circle-check", "icon-s") + 'Vale hasta el 14/08/2027</span><button class="help-q" data-help="El certificado no se vuelve a mostrar: se ve si está cargado y hasta cuándo vale. Lo carga solo quien tiene «Cargar el certificado de ARCA»." data-help-title="El certificado de ARCA" aria-label="Qué es">?</button></div><div class="s-what"></div><div class="s-ctl">' + ctl + '</div><div class="s-msg arca-msg"></div></div></div>';
    }
    if (p.kind === "categories") {
      return '<div class="panel"><div class="panel-title">' + FB.icon(p.icon, "icon-s") + p.title + '<button class="help-q" data-help="Las mismas para la caja y para los gastos que no salen de ella." data-help-title="Categorías" aria-label="Qué son">?</button></div><div class="setting" data-setting="categories" tabindex="-1" style="grid-template-columns:1fr"><div class="mini-list cat-list" style="grid-template-columns:repeat(2,minmax(0,1fr))"></div>' +
        (canEdit ? '<div style="display:flex;gap:8px;align-items:flex-start"><div class="field" style="flex:1;max-width:320px"><input class="input" id="cat-new" placeholder="Una categoría nueva, por ejemplo: Publicidad" aria-label="Categoría nueva" maxlength="40"></div><button class="btn" data-act="cat-add">' + FB.icon("plus", "icon-s") + "Agregar</button></div>" : "") + '<div class="s-msg cat-msg"></div></div></div>';
    }
    if (p.kind === "business") {
      var miss = fresh ? '<span class="missing">' + FB.icon("circle-alert", "icon-s") + "Falta cargarlo</span>" : "";
      function bf(id, label, val, ph, w) { return '<div class="field"><label for="bz-' + id + '">' + label + '</label><input class="input" id="bz-' + id + '" data-biz="' + id + '" value="' + (fresh ? "" : esc(val)) + '" placeholder="' + esc(ph) + '"' + (canEdit ? "" : " readonly") + (w ? ' style="max-width:' + w + 'px"' : "") + "></div>"; }
      return '<div class="panel"><div class="setting"><div class="s-name">' + FB.icon("clock", "icon-s") + 'Zona horaria del negocio<button class="help-q" data-help="Se fijó al instalar y no se cambia desde acá: correría el día de las ventas y el cierre de la caja." data-help-title="Zona horaria" aria-label="Por qué">?</button></div><div class="s-what"></div><div class="s-ctl"><span class="static">Buenos Aires · <span class="num biz-clock">11:47</span></span></div></div></div>' +
        '<div class="panel"><div class="panel-title">' + FB.icon("store", "icon-s") + "Los datos del negocio " + miss + '<button class="help-q" data-help="Van en la factura y en su PDF." data-help-title="Los datos del negocio" aria-label="Dónde van">?</button></div><div class="biz-grid" data-setting="biz" tabindex="-1">' +
        bf("name", "Razón social", "Ferretería Del Barrio SRL", "Como figura en ARCA") + bf("address", "Domicilio", "Av. Siempreviva 1234, Lanús", "Calle, número y localidad") +
        '<div class="field"><label for="bz-iva">Condición frente al IVA</label><select class="select" id="bz-iva" data-biz="iva"' + (canEdit ? "" : " disabled") + ">" + (fresh ? '<option value="">Elegila</option>' : "") + "<option" + (fresh ? "" : " selected") + ">Responsable inscripto</option><option>Monotributista</option><option>Exento</option></select></div>" +
        bf("pos", "Punto de venta", "3", "De 1 a 99.999", 160) + bf("phone", "Teléfono", "11 5555-0100", "11 5555-0100", 220) +
        '<div class="field"><span class="label">Logo</span><div style="display:flex;gap:10px;align-items:center"><span class="logo-box">' + (fresh ? FB.icon("image", "icon") : '<img src="../../common/brand/isotype.svg" alt="">') + "</span>" + (canEdit ? '<button class="btn sm" data-act="logo">' + FB.icon("image", "icon-s") + (fresh ? "Elegir el logo" : "Cambiar") + "</button>" : "") + "</div></div>" +
        '<div class="s-msg biz-msg" style="grid-column:1/-1"></div></div></div>';
    }
    return '<div class="panel">' + (p.title ? '<div class="panel-title">' + FB.icon(p.icon, "icon-s") + p.title + "</div>" : "") + p.items.map(itemHtml).join("") + "</div>";
  }
  function renderCategories() {
    var box = $(".cat-list"); if (!box) return;
    box.innerHTML = categories.map(function (c, i) {
      var used = c[1] > 0;
      return '<div class="mini-row' + (c[2] ? "" : " is-off") + '"><span class="grow"><b>' + esc(c[0]) + "</b> " + (c[2] ? "" : '<span class="pill">Dada de baja</span> ') + '<span class="t-detail">' + (used ? c[1] + (c[1] === 1 ? " gasto" : " gastos") : "sin gastos") + "</span></span>" +
        (canEdit && c[2] ? '<button class="btn btn-plain sm" data-act="cat-off" data-i="' + i + '">' + (used ? FB.icon("archive", "icon-s") + "Dar de baja" : FB.icon("trash-2", "icon-s") + "Borrar") + "</button>" : "") + "</div>";
    }).join("");
  }

  function render() {
    // 06 · R1.8: una letra fija (Alt + G) lleva a los grupos; ahí cada grupo va con su letra sola, como el menú
    var nav = '<button class="group-head" data-act="groups" data-key="G" data-dots-label="Ir a los grupos">' + FB.icon("list", "icon-s") + '<span class="grow">Grupos</span></button>' +
      GROUPS.map(function (g, i) { return '<button data-group="' + g.id + '" data-group-key="' + g.key + '"' + (i === 0 ? ' class="is-current"' : "") + ">" + FB.icon(g.icon, "icon-s") + '<span class="grow">' + g.name + '</span><span class="key" data-scope="groups">' + g.key + "</span></button>"; }).join("");
    var doors = [
      FB.can("anomalies") ? ["anomalies", "triangle-alert", "Anomalías", "Para mirar", '<span class="count strong">' + (FB.count("administration") || 9) + '</span>', "amber", "Y"] : null,
      FB.ext.installed("ai") ? ["ai-settings", "bot", "IA", "US$ 6,40 de 20", FB.icon("chevron-right", "icon"), "pine", "I"] : null,
      FB.ext.installed("connect-ai") && FB.can("connectAi,settings") ? ["ai-connections", "plug", "IA conectadas", "3 conexiones", FB.icon("chevron-right", "icon"), "pine", "K"] : null,
      FB.can("seeCosts") && FB.ext.installed("admin-full") ? ["list-files", "hard-drive", "Archivos de listas", "80 de 100 MB", FB.icon("chevron-right", "icon"), "pine", "H"] : null,
      ["readers", "scan-text", "Lectores", "Por proveedor", FB.icon("chevron-right", "icon"), "pine", "E"]
    ].filter(Boolean);
    var top = '<div class="admin-intro">' +
      (canEdit ? '<div class="admin-note quiet">' + FB.icon("users", "icon-s") + '<span>Vale para todos · se guarda al cambiarlo</span><button class="help-q" data-help="Lo que se fija acá vale para todos los dispositivos, desde su próximo pedido al servidor. Cada ajuste se guarda al cambiarlo y se puede deshacer unos segundos." data-help-title="Administración" aria-label="Cómo funciona">?</button></div>'
        : '<div class="notice urgent">' + FB.icon("lock", "icon") + '<span class="grow">Solo para ver: cambiarlos pide «Cambiar los ajustes»</span><button class="help-q" data-help="Lo que se fija acá vale para todos. El permiso lo tiene el rol Administrador (Lucía Ferreyra)." data-help-title="Sin permiso para cambiar" aria-label="Quién lo tiene">?</button></div>') +
      '<div class="door-cards" style="grid-template-columns:repeat(' + doors.length + ',minmax(0,1fr))">' + doors.map(function (d) { return '<button class="door-card" data-go="' + d[0] + '" data-key="' + d[6] + '"><span class="type-ico ' + d[5] + '">' + FB.icon(d[1], "icon-s") + "</span><b>" + d[2] + "</b><small>" + d[3] + "</small>" + d[4] + "</button>"; }).join("") + "</div></div>";
    var body = GROUPS.map(function (g) { return '<section class="settings-group" id="g-' + g.id + '"><h2 class="t-section">' + FB.icon(g.icon, "icon") + g.name + "</h2>" + g.panels.map(function (p) { return panelHtml(p, g); }).join("") + "</section>"; }).join("");
    $(".settings").innerHTML = '<nav class="group-nav" aria-label="Temas">' + nav + '</nav><div class="settings-body">' + top + body + "</div>";
    renderCategories();
    wire();
  }

  /* ---------- Guardar (R2) ---------- */
  function findSetting(id) { var f = null; GROUPS.forEach(function (g) { g.panels.forEach(function (p) { (p.items || []).forEach(function (s) { if (s.id === id) f = s; }); }); }); return f; }
  function msg(el, html, tone) { var m = el.closest(".setting").querySelector(".s-msg") || el.closest(".panel").querySelector(".s-msg"); m.innerHTML = html ? '<div class="error-text' + (tone ? " " + tone : "") + '">' + FB.icon(tone === "race" ? "users" : "circle-alert", "icon-s") + html + "</div>" : ""; }
  function flash(el) { var s = el.closest(".setting"); if (!s) return; s.classList.remove("saved-flash"); void s.offsetWidth; s.classList.add("saved-flash"); }
  var raced = false;
  function saved(name, before, after, undo, el) {
    flash(el);
    FB.toast(esc(name) + ": " + esc(before) + " → <b>" + esc(after) + "</b>", { ok: true, undo: undo || null });
  }
  function saveNumber(input) {
    var s = findSetting(input.dataset.num), v = parse(input.value);
    var before = V[s.id];
    if (input.value.trim() === "" && before === null) return;
    var bad = isNaN(v) || v < s.min || v > s.max || Math.floor(v) !== v;
    input.closest(".input-group").classList.toggle("is-invalid", bad);
    if (bad) { msg(input, "No se guardó: va un número entero. " + rangeText(s) + "."); return; }
    if (s.id === "count-b" && v + V["count-a"] > 100) { input.closest(".input-group").classList.add("is-invalid"); msg(input, "No se guardó: los A y los B juntos pasarían de 100 % (" + V["count-a"] + " % + " + v + " %)."); return; }
    if (s.id === "count-a" && v + V["count-b"] > 100) { input.closest(".input-group").classList.add("is-invalid"); msg(input, "No se guardó: los A y los B juntos pasarían de 100 % (" + v + " % + " + V["count-b"] + " %)."); return; }
    msg(input, "");
    if (v === before) { input.value = fmt(v, s); return; }
    if (race && s.id === "link-days" && !raced) {
      raced = true; V[s.id] = 15; input.value = "15";
      msg(input, "No se guardó: lo cambió Marcos Paz recién y ahora vale <b>15 días</b>. Si igual querés otro valor, escribilo de nuevo.", "race");
      return;
    }
    V[s.id] = v; input.value = fmt(v, s);
    saved(s.name, before === null ? "sin cargar" : withUnit(before, s), withUnit(v, s), function () { V[s.id] = before; input.value = before === null ? "" : fmt(before, s); flash(input); FB.toast(esc(s.name) + ": volvió a " + (before === null ? "sin cargar" : withUnit(before, s)), { icon: "undo-2" }); }, input);
  }
  function chooseOption(id, v, el) {
    var s = findSetting(id), before = V[id];
    if (v === before) return;
    var label = function (x) { return s.options.filter(function (o) { return o[0] === x; })[0][1] + (s.suffix ? " " + s.suffix : ""); };
    if (s.confirm === "rounding") { confirmRounding(v, el); return; }
    V[id] = v; paintChoice(id);
    saved(s.name, label(before), label(v), function () { V[id] = before; paintChoice(id); flash(el); }, el);
  }
  function paintChoice(id) {
    var c = $('[data-choice="' + id + '"]'); if (!c) return;
    if (c.tagName === "SELECT") c.value = V[id];
    else $$("button", c).forEach(function (b) { b.classList.toggle("is-selected", b.dataset.v === V[id]); });
  }
  function confirmRounding(v, el) {
    var stepLabel = STEPS.filter(function (o) { return o[0] === v; })[0][1];
    var n = { "500": 2184, "100": 3297, "5000": 3412, "10000": 3488, "1": 3501, "0.01": 3509 }[v] || 3412;
    var ex = FB.can("seeCosts") ? [["Martillo carpintero 27 mm", 23615.4], ["Tarugos nylon S8 con tope × 100", 5980], ["Látex interior blanco mate 4 L", 37152.75]] : [["Producto de ejemplo A", 15001], ["Producto de ejemplo B", 3630], ["Producto de ejemplo C", 1201.2]];
    var step = +v, cur = 1000;
    function up(x, st) { return Math.ceil(Math.round(x * 100) / Math.round(st * 100)) * st; }
    function show(x, st) { var dec = st >= 1 ? 0 : st >= 0.1 ? 1 : 2; var s = x.toFixed(dec).split("."); return "$ " + FB.thousands(s[0]) + (dec ? "," + s[1] : ""); }
    var body = '<p class="t-body" style="margin:0">Se recalculan <b>ahora</b> todos los precios de venta guardados, con el mismo paso para todos. El precio puesto a mano y el de un servicio no cambian.</p>' +
      '<div class="table-wrap" style="box-shadow:none"><table class="table compact"><thead><tr><th>' + (FB.can("seeCosts") ? "Producto" : "Ejemplo") + '</th><th class="r">Calculado</th><th class="r">Hoy ($ 1.000)</th><th class="r">Con ' + stepLabel + "</th></tr></thead><tbody>" +
      ex.map(function (e) { return "<tr><td>" + e[0] + '</td><td class="r num t-muted">' + show(e[1], 0.01) + '</td><td class="r num">' + show(up(e[1], cur), cur) + '</td><td class="r num" style="font-weight:800">' + show(up(e[1], step), step) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow">Cambian <b class="num">' + FB.thousands(n) + "</b> precios. No tiene «Deshacer»: para volver, se elige el paso anterior.</span></div>";
    var d = FB.dialog({ icon: "tags", title: "Cambiar el redondeo a " + stepLabel, subtitle: "Hoy es $ 1.000, siempre para arriba", size: "lg", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok">Cambiar ' + FB.thousands(n) + " precios</button>",
      onClose: function (r) { if (r !== "ok") paintChoice("rounding"); } });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var b = this;
      FB.busy(b, 1600, "Recalculando " + FB.thousands(n) + " precios…", function () {
        var before = V.rounding; V.rounding = v; d.close("ok"); paintChoice("rounding"); flash(el);
        FB.toast("Redondeo: " + STEPS.filter(function (o) { return o[0] === before; })[0][1] + " → <b>" + stepLabel + "</b> · cambiaron " + FB.thousands(n) + " precios", { ok: true });
      });
    });
  }
  function saveDollar(input) {
    var v = parse(input.value);
    if (input.value.trim() === "" && dollar === null) return;
    var bad = isNaN(v) || v <= 0 || v > 1000000 || Math.round(v * 100) !== v * 100;
    input.closest(".input-group").classList.toggle("is-invalid", bad);
    if (bad) { msg(input, "No se guardó: va un importe mayor que $ 0 y hasta $ 1.000.000, con hasta dos decimales. Por ejemplo 1.045,50."); return; }
    msg(input, "");
    if (v === dollar) return;
    var show = function (x) { return x === null ? "sin cargar" : "$ " + FB.thousands(Math.floor(x)) + "," + ("0" + Math.round((x % 1) * 100)).slice(-2); };
    var n = 1284;
    var d = FB.dialog({ icon: "circle-dollar-sign", title: "Cambiar la cotización a " + show(v), subtitle: "Hoy: " + show(dollar), size: "sm",
      body: '<p class="t-body" style="margin:0">Se recalculan ahora los precios de lo que tiene el costo en dólares. Todo o nada, y sin «Deshacer»: para volver, se carga la anterior.</p><div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow">Cambian <b class="num">' + FB.thousands(n) + "</b> precios.</span></div>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok">Cambiar ' + FB.thousands(n) + " precios</button>",
      onClose: function (r) { if (r !== "ok") { input.value = dollar === null ? "" : show(dollar).replace("$ ", ""); } } });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      FB.busy(this, 1200, "Recalculando…", function () { var before = dollar; dollar = v; d.close("ok"); input.value = show(v).replace("$ ", ""); flash(input); FB.toast("Cotización del dólar: " + show(before) + " → <b>" + show(v) + "</b> · cambiaron " + FB.thousands(n) + " precios", { ok: true }); });
    });
  }
  function saveMargin(input) {
    var i = +input.dataset.margin, v = parse(input.value), before = margins.slice();
    var bad = isNaN(v) || v < 1 || v > 10000 || Math.floor(v) !== v;
    var dup = !bad && margins.some(function (m, k) { return k !== i && m === v; });
    input.closest(".input-group").classList.toggle("is-invalid", bad || dup);
    if (bad) { msg(input, "No se guardó: va un entero entre 1 y 10.000 %."); return; }
    if (dup) { msg(input, "No se guardó: ya hay un margen rápido de " + fmt(v) + " %."); return; }
    msg(input, "");
    if (v === margins[i]) return;
    margins[i] = v; margins.sort(function (a, b) { return b - a; });
    repaintMargins();
    saved("Márgenes rápidos", before.join(", ") + " %", margins.join(", ") + " %", function () { margins = before; repaintMargins(); }, input);
  }
  function repaintMargins() { $$("[data-margin]").forEach(function (inp, k) { inp.value = fmt(margins[k]); inp.closest(".input-group").classList.remove("is-invalid"); }); }
  function saveSurcharge(input) {
    var i = +input.dataset.surcharge, v = parse(input.value), p = surcharges[i];
    var bad = isNaN(v) || v < -50 || v > 100 || Math.round(v * 100) !== Math.round(v * 100 * 1) || String(input.value).split(",")[1] && String(input.value).split(",")[1].length > 2;
    input.closest(".input-group").classList.toggle("is-invalid", !!bad);
    if (bad) { msg(input, "No se guardó: de −50 % (descuento) a 100 % (recargo), con hasta dos decimales."); return; }
    msg(input, ""); if (v === p[2]) return;
    var before = p[2]; p[2] = v; input.value = fmt(v);
    saved("Recargo con " + p[1], fmt(before) + " %", fmt(v) + " %", function () { p[2] = before; input.value = fmt(before); }, input);
  }
  function renderInstallments() {
    var s = $('[data-setting="installments"]'); var host = s.parentNode;
    var tmp = FB.h("<div>" + itemHtml({ kind: "installments", id: "installments", name: "Cuotas de Crédito", what: "Las cantidades de cuotas que se ofrecen, cada una con su recargo. De 1 a 12 renglones." }) + "</div>").firstElementChild;
    host.replaceChild(tmp, s); wireInstallments(tmp);
  }
  function wireInstallments(root) {
    $$("[data-inst]", root).forEach(function (inp) { onCommit(inp, function () {
      var i = +inp.dataset.inst, v = parse(inp.value);
      if (isNaN(v) || v < 0 || v > 200) { inp.closest(".input-group").classList.add("is-invalid"); msg(inp, "No se guardó: el recargo va de 0 a 200 %, con hasta dos decimales."); return; }
      inp.closest(".input-group").classList.remove("is-invalid"); msg(inp, "");
      if (v === installments[i][1]) return;
      var before = installments[i][1]; installments[i][1] = v;
      saved("Recargo en " + installments[i][0] + " cuotas", fmt(before) + " %", fmt(v) + " %", function () { installments[i][1] = before; renderInstallments(); }, inp);
    }); });
    $$('[data-act="del-inst"]', root).forEach(function (b) { b.addEventListener("click", function () {
      if (installments.length === 1) { msg(b, "No se puede: tiene que quedar al menos un renglón."); return; }
      var before = installments.map(function (r) { return r.slice(); }); var r = installments.splice(+b.dataset.i, 1)[0];
      renderInstallments(); FB.toast("Cuotas de Crédito: se quitó " + r[0] + " cuotas", { undo: function () { installments = before; renderInstallments(); } });
    }); });
    var add = $('[data-act="add-inst"]', root);
    if (add) add.addEventListener("click", function () {
      if (installments.length >= 12) { msg(add, "No se puede: hay 12 renglones, el máximo."); return; }
      var d = FB.dialog({ size: "sm", icon: "credit-card", title: "Agregar cuotas", body: '<div style="display:flex;gap:12px"><div class="field" style="flex:1"><label for="in-n">Cantidad de cuotas</label><input class="input num" id="in-n" placeholder="De 1 a 24"></div><div class="field" style="flex:1"><label for="in-r">Recargo</label><div class="input-group"><input class="input num" id="in-r" value="0"><span class="affix end">%</span></div></div></div><div class="error-text" hidden></div>',
        foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok">Agregar <span class="hint">Enter</span></button>' });
      function ok() {
        var n = parse($("#in-n", d.el).value), r = parse($("#in-r", d.el).value), err = $(".error-text", d.el);
        var why = isNaN(n) || n < 1 || n > 24 || Math.floor(n) !== n ? "La cantidad va de 1 a 24 cuotas." : installments.some(function (x) { return x[0] === n; }) ? "Ya hay un renglón de " + n + " cuotas." : isNaN(r) || r < 0 || r > 200 ? "El recargo va de 0 a 200 %." : "";
        if (why) { err.hidden = false; err.innerHTML = FB.icon("circle-alert", "icon-s") + why; return; }
        d.close("ok"); installments.push([n, r]); installments.sort(function (a, b) { return a[0] - b[0]; }); renderInstallments();
        FB.toast("Cuotas de Crédito: se agregó " + n + " cuotas con " + fmt(r) + " %", { ok: true, undo: function () { installments = installments.filter(function (x) { return x[0] !== n; }); renderInstallments(); } });
      }
      $('[data-act="ok"]', d.el).addEventListener("click", ok);
      $$("input", d.el).forEach(function (i) { i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } }); });
    });
  }
  function onCommit(inp, fn) {
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.dataset.committed = "1"; fn(); } if (e.key === "Escape") { inp.blur(); } });
    inp.addEventListener("blur", function () { if (inp.dataset.committed) { delete inp.dataset.committed; return; } fn(); });
  }

  function wire() {
    $$("[data-num]").forEach(function (i) { onCommit(i, function () { if (canEdit) saveNumber(i); }); });
    $$("[data-margin]").forEach(function (i) { onCommit(i, function () { if (canEdit) saveMargin(i); }); });
    $$("[data-surcharge]").forEach(function (i) { onCommit(i, function () { if (canEdit) saveSurcharge(i); }); });
    var dl = $("[data-dollar]"); if (dl) onCommit(dl, function () { if (canEdit) saveDollar(dl); });
    $$("[data-pair]").forEach(function (i) { onCommit(i, function () {
      if (!canEdit) return;
      var k = +i.dataset.pair, v = parse(i.value), max = k ? 10000 : 1000;
      if (isNaN(v) || v < 1 || v > max || Math.floor(v) !== v) { i.closest(".input-group").classList.add("is-invalid"); msg(i, "No se guardó: el porcentaje va de 1 a 1.000 % y la cantidad, de 1 a 10.000."); return; }
      i.closest(".input-group").classList.remove("is-invalid"); msg(i, ""); if (v === bigAdjust[k]) return;
      var before = bigAdjust[k]; bigAdjust[k] = v; saved("Ajuste grande · " + (k ? "cantidad" : "porcentaje"), fmt(before) + (k ? "" : " %"), fmt(v) + (k ? "" : " %"), function () { bigAdjust[k] = before; i.value = fmt(before); }, i);
    }); });
    $$("select[data-choice]").forEach(function (s) { s.addEventListener("change", function () { chooseOption(s.dataset.choice, s.value, s); }); });
    $$(".segmented[data-choice] button").forEach(function (b) { b.addEventListener("click", function () { chooseOption(b.parentNode.dataset.choice, b.dataset.v, b); }); });
    var inst = $('[data-setting="installments"]'); if (inst) wireInstallments(inst);
    $$("[data-biz]").forEach(function (i) {
      var orig = i.value;
      var commit = function () { if (!canEdit || i.value === orig) return; var before = orig; orig = i.value; flash(i); FB.toast(esc($('label[for="' + i.id + '"]').textContent) + ": guardado", { ok: true, undo: function () { i.value = before; orig = before; } }); };
      if (i.tagName === "SELECT") i.addEventListener("change", commit); else onCommit(i, commit);
    });
    var lg = $('[data-act="logo"]'); if (lg) lg.addEventListener("click", function () { FB.toast("En la maqueta, «Elegir el logo» abre los archivos del dispositivo", { icon: "info" }); });
    var at = $('[data-act="arca-test"]'); if (at) at.addEventListener("click", function () { var b = this; FB.busy(b, 1300, "Probando con ARCA…", function () { $(".arca-msg").innerHTML = '<div class="notice success inline">' + FB.icon("circle-check", "icon-s") + "ARCA aceptó el certificado: anda.</div>"; }); });
    var ac = $('[data-act="arca-change"]'); if (ac) ac.addEventListener("click", function () {
      FB.dialog({ icon: "shield-check", title: "Cambiar el CUIT y el certificado", subtitle: "Solo el Superadministrador", body: '<div class="field"><label for="arca-cuit">CUIT del negocio</label><input class="input num" id="arca-cuit" value="30-11111111-8"></div><div class="field"><span class="label">Certificado</span><button class="btn">' + FB.icon("file-check", "icon-s") + "Elegir el archivo .crt</button><div class=\"help\">No se vuelve a mostrar: queda guardado cifrado y se ve hasta cuándo vale.</div></div>",
        foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-close>Guardar y probar</button>' });
    });
    var cadd = $('[data-act="cat-add"]'); if (cadd) { cadd.addEventListener("click", addCategory); $("#cat-new").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); addCategory(); } }); }
    $(".cat-list") && $(".cat-list").addEventListener("click", function (e) {
      var b = e.target.closest('[data-act="cat-off"]'); if (!b) return;
      var i = +b.dataset.i, c = categories[i];
      if (categories.filter(function (x) { return x[2]; }).length === 1) { $(".cat-msg").innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "No se puede: siempre queda al menos una categoría para cargar los gastos.</div>"; return; }
      $(".cat-msg").innerHTML = "";
      if (c[1] > 0) { c[2] = false; renderCategories(); FB.toast("«" + esc(c[0]) + "» dada de baja: deja de ofrecerse y sus gastos la conservan", { undo: function () { c[2] = true; renderCategories(); } }); }
      else { categories.splice(i, 1); renderCategories(); FB.toast("Borraste «" + esc(c[0]) + "»", { undo: function () { categories.splice(i, 0, c); renderCategories(); } }); }
    });
    // los temas: llevan a su grupo y se marcan al pasar
    var bodyEl = $(".settings-body");
    $$(".group-nav button[data-group]").forEach(function (b) { b.addEventListener("click", function () { leaveGroups(); goGroup(b.dataset.group); }); });
    var gh = $('.group-nav [data-act="groups"]'); if (gh) gh.addEventListener("click", enterGroups);
    $$("[data-goto-group]").forEach(function (b) { b.addEventListener("click", function () { goGroup(b.dataset.gotoGroup); }); });
    bodyEl.addEventListener("scroll", function () {
      var y = bodyEl.scrollTop + 40, cur = GROUPS[0].id;
      GROUPS.forEach(function (g) { var s = $("#g-" + g.id); if (s.offsetTop - bodyEl.offsetTop <= y) cur = g.id; });
      $$(".group-nav button").forEach(function (b) { b.classList.toggle("is-current", b.dataset.group === cur); });
      currentGroup = cur;
    }, { passive: true });
    currentGroup = GROUPS[0].id;
    // Un atajo por grupo; ↑ ↓ recorren los ajustes de ese grupo y ← → las opciones del marcado (06 · R1.8)
    function enter(el) { var f = $("input:not([readonly]), select:not([disabled]), .segmented button.is-selected", el); if (f) { f.focus(); if (f.select) f.select(); } }
    groupLists = {};
    GROUPS.forEach(function (g) { groupLists[g.id] = FB.list($("#g-" + g.id), { rows: ".setting", onEnter: enter, when: (function (id) { return function () { return currentGroup === id; }; })(g.id) }); });
  }
  var groupLists = {}, currentGroup = null, inGroups = false;
  function groupButtons() { return $$(".group-nav button[data-group]"); }
  function enterGroups() {
    inGroups = true; document.body.classList.add("show-group-keys");
    var cur = $(".group-nav button.is-current") || groupButtons()[0]; FB.mark(cur, "groups");
  }
  function leaveGroups() { if (!inGroups) return; inGroups = false; document.body.classList.remove("show-group-keys"); }
  function goGroup(id) {
    var s = $("#g-" + id), bodyEl = $(".settings-body");
    currentGroup = id;
    var first = $(".setting", s); if (first) FB.mark(first, groupLists[id] || null);
    bodyEl.scrollTop = s.offsetTop - bodyEl.offsetTop - 4;
    $$(".group-nav button").forEach(function (b) { b.classList.toggle("is-current", b.dataset.group === id); });
  }
  function addCategory() {
    var inp = $("#cat-new"), v = inp.value.trim(), m = $(".cat-msg");
    function norm(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
    if (!v) { m.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "Escribí el nombre de la categoría.</div>"; return; }
    if (categories.some(function (c) { return norm(c[0]) === norm(v); })) { m.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "Ya existe «" + esc(v) + "»: el nombre no se repite.</div>"; return; }
    m.innerHTML = ""; categories.push([v, 0, true]); inp.value = ""; renderCategories();
    var row = $(".cat-list .mini-row:last-child"); if (row) row.classList.add("enter-row");
    FB.toast("Agregaste «" + esc(v) + "»: ya se ofrece al cargar un gasto", { ok: true, undo: function () { categories = categories.filter(function (c) { return c[0] !== v; }); renderCategories(); } });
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
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    pruneGroups();
    canEdit = FB.can("changeSettings");
    GROUPS.forEach(function (g) { g.panels.forEach(function (p) { (p.items || []).forEach(function (s) { if (s.kind === "number" || s.kind === "choice") V[s.id] = s.value; }); }); });
    render();
    // ← → en el ajuste marcado recorren sus opciones (R1.8)
    var prevKey = FB.onKey;
    FB.onKey = function (e) {
      if (prevKey && prevKey(e)) return true;
      if (inGroups && !FB.top() && !e.altKey && !e.ctrlKey && !e.metaKey) {
        var gb = groupButtons(), mk = FB.marked(), gi = gb.indexOf(mk);
        if (gi < 0) { leaveGroups(); return false; }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { FB.mark(gb[Math.max(0, Math.min(gb.length - 1, gi + (e.key === "ArrowDown" ? 1 : -1)))], "groups"); return true; }
        if (e.key === "Enter") { leaveGroups(); goGroup(mk.dataset.group); return true; }
        if (e.key === "Escape") { leaveGroups(); FB.clearMark(); return true; }
        if (/^[a-zA-Z]$/.test(e.key)) { var hit = gb.filter(function (b) { return b.dataset.groupKey === e.key.toUpperCase(); })[0]; if (hit) { leaveGroups(); goGroup(hit.dataset.group); } return true; }
      }
      var m = FB.marked(); if (!m || !m.classList.contains("setting") || FB.top()) return false;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return false;
      if (!canEdit) return true;
      var seg = $(".segmented[data-choice]", m), sel = $("select[data-choice]", m), d = e.key === "ArrowRight" ? 1 : -1;
      if (seg) { var bs = $$("button", seg), i = bs.findIndex(function (b) { return b.classList.contains("is-selected"); }); var n = bs[Math.max(0, Math.min(bs.length - 1, i + d))]; if (n !== bs[i]) n.click(); return true; }
      if (sel) { var k = Math.max(0, Math.min(sel.options.length - 1, sel.selectedIndex + d)); if (k !== sel.selectedIndex) { sel.selectedIndex = k; chooseOption(sel.dataset.choice, sel.value, sel); } return true; }
      return false;
    };
    setInterval(function () { var c = $(".biz-clock"); if (c) c.textContent = c.textContent === "11:47" ? "11:48" : c.textContent; }, 60000);
    FB.addState({ id: "admin", label: "Administración", value: fresh ? "fresh" : "used", options: [["used", "En uso"], ["fresh", "Instalación nueva: falta cargar"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("admin", v); location.href = u.toString(); } });
    FB.addState({ id: "super", label: "Superadministrador", value: isSuper ? "1" : "0", options: [["0", "No: Administrador"], ["1", "Sí: CUIT, certificado y clave de la IA"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("super", v); location.href = u.toString(); } });
    FB.addState({ id: "race", label: "Dos a la vez", value: race ? "1" : "0", options: [["0", "Nadie más cambia nada"], ["1", "Marcos cambia los días del vínculo antes"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("race", v); location.href = u.toString(); } });
  });
})();
