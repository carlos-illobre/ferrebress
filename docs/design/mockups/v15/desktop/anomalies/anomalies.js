/* Más → Administración → Anomalías (06 · pantalla 2), con «Hecho sin conexión» (15 · pantalla 10).
   La lista de lo que el sistema encontró, con su detalle al lado; marcar «Revisada» con una nota,
   volver a abrir, y lo que resuelve cada una (R9.10). «Hecho sin conexión» se decide: se acepta o se
   rechaza cada cosa o el envío entero, nunca lo propio (R9.9; 15 · R11). */
(function () {
  "use strict";
  var FB, $, $$;
  var q0 = new URLSearchParams(location.search);
  var mode = q0.get("anom") || "normal";
  var ME = "Lucía Ferreyra";

  var TYPES = {
    "offline": { name: "Hecho sin conexión", icon: "cloud-off", chapter: "Sin conexión", tone: "amber" },
    "impossible-time": { name: "Hora imposible", icon: "clock-alert", chapter: "Sin conexión" },
    "not-counted": { name: "No inventariado", icon: "package", chapter: "Stock" },
    "big-adjust": { name: "Ajuste grande", icon: "package-check", chapter: "Stock" },
    "skipped-rows": { name: "Filas salteadas", icon: "rows-3", chapter: "Listas de precios" },
    "unreadable": { name: "No se pudo leer la lista", icon: "file-x", chapter: "Listas de precios" },
    "ai-80": { name: "La IA llegó al 80 % del tope", icon: "bot", chapter: "Listas de precios" },
    "stale-dollar": { name: "Cotización sin actualizar", icon: "circle-dollar-sign", chapter: "Listas de precios" },
    "unissued": { name: "Factura sin emitir", icon: "receipt", chapter: "Vender" },
    "below-cost": { name: "Precio a mano por debajo del costo", icon: "tags", chapter: "Vender" },
    "cash-diff": { name: "Diferencia de caja", icon: "calculator", chapter: "Números del negocio" },
    "dup-customer": { name: "Posible cliente duplicado", icon: "users", chapter: "Clientes" },
    "count-diff": { name: "Diferencia grande en un conteo", icon: "clipboard-list", chapter: "Conteos" },
    "total-off": { name: "El total no da", icon: "receipt-text", chapter: "Compras" }
  };
  var CHAPTERS = ["Listas de precios", "Stock", "Vender", "Compras", "Clientes", "Números del negocio", "Sin conexión", "Conteos"];
  var ALL_TYPES_BY_CHAPTER = {
    "Listas de precios": ["No se pudo leer la lista", "Filas salteadas", "La IA llegó al 80 % del tope", "Se alcanzó el tope de la IA", "La clave de la IA no anda", "Oferta grande", "Cotización sin actualizar"],
    "Stock": ["No inventariado", "Ajuste grande"],
    "Vender": ["Precio a mano por debajo del costo", "Factura sin emitir", "Datos de factura sin verificar", "Cambio sin la venta", "Combo sin precio", "Precio distinto sin conexión"],
    "Compras": ["Precio distinto al de la lista", "Recibido sin producto", "El total no da", "La anulación dejó el stock en 0"],
    "Clientes": ["Se pasó del límite de cuenta corriente", "Venta sin conexión sobre el límite", "Posible cliente duplicado"],
    "Números del negocio": ["Diferencia de caja", "Diferencia con el posnet o el banco", "Ventas que llegaron después del cierre", "La caja no se cerró"],
    "Sin conexión": ["Hecho sin conexión", "Hora imposible"],
    "Conteos": ["Diferencia grande en un conteo", "Conteo abierto hace mucho", "Encontrado sin producto"]
  };

  /* Los envíos de «Hecho sin conexión» (15 · R11.1, R11.2) */
  function sale(time, total, lines) { return { kind: "Venta", time: time, total: total, lines: lines }; }
  var BATCHES = {
    b1: { device: "Celular · Redmi 12 de Carla", person: "Carla Gómez", personNote: "dada de baja hoy a las 9:59", done: "ayer, de 18:12 a 18:52", arrived: "hoy 10:21",
      items: [
        { id: "i1", what: sale("18:12", 27000, [["Martillo carpintero 27 mm", "1 un.", 24000], ["Copia de llave común", "1 un.", 3500]]), why: "La hizo una persona que está dada de baja." },
        { id: "i2", what: sale("18:40", 32000, [["Látex interior blanco mate 4 L", "1 un.", 38000]]), why: "La hizo una persona que está dada de baja.", note: "Con 15 % de descuento a mano" },
        { id: "i3", what: sale("18:52", 6000, [["Mecha acero rápido HSS 8 mm", "1 un.", 6000]]), why: "La hizo una persona que está dada de baja." }
      ] },
    b2: { device: "Celular · Samsung A15 de Martín", person: "Martín Ledesma", done: "hoy, de 10:05 a 10:31", arrived: "hoy 11:40", unconfirmed: true,
      items: [
        { id: "i4", what: { kind: "Corrección de una venta", time: "10:05", total: 9000, lines: [["Sierra copa bimetálica 32 mm", "1 un. → 0", -9000]] }, why: "Chocó con otro dispositivo: la PC del mostrador anuló esa venta a las 9:58, antes de que llegara esta corrección.",
          sides: [["En este celular (Martín Ledesma, 10:05)", "Sacó la sierra copa de la venta 0003-00012447: el total pasa de $ 18.000 a $ 9.000."], ["En la PC del mostrador (Lucía Ferreyra, 9:58)", "Anuló la venta 0003-00012447 entera, por $ 18.000: «El cliente se arrepintió»."]], failAccept: true },
        { id: "i5", what: { kind: "Pago de cuenta corriente", time: "10:31", total: 15000, lines: [["Taller Los Hornos", "Efectivo", 15000]] }, why: "Martín ya no tenía «Cobrar cuentas» cuando llegó: se lo sacaron a las 10:12, mientras el celular estaba sin conexión." }
      ] },
    b3: { device: "Computadora · PC del mostrador", person: ME, done: "ayer 19:05", arrived: "hoy 8:02",
      items: [
        { id: "i6", what: { kind: "Retiro de la caja", time: "19:05", total: 20000, lines: [["Caja del mostrador", "Retiro: pago del flete", 20000]] }, why: "Llegó después de que otra persona cerró esa caja, y la caja de ese día ya estaba controlada.", mine: true }
      ] },
    // 15 · R8.2: los dos motivos nuevos, a la vista
    b4: { device: "Celular · Moto G32 de Tomás", person: "Tomás Rivas", done: "ayer 17:30", arrived: "hoy 9:15",
      items: [
        { id: "i7", what: sale("17:30", 14000, [["Llave combinada 13 mm", "2 un.", 14000]]), reason: "Sesión cortada", why: "A Tomás le cortaron las sesiones con «Cortar sesiones y huellas» a las 17:10, mientras el celular estaba sin conexión: no se sabe si la hizo él o quien tenía el celular." }
      ] },
    b5: { device: "Celular · Moto E13 de Marcos", person: "Marcos Paz", done: "hoy 7:50", arrived: "hoy 10:02",
      items: [
        { id: "i8", what: sale("7:50", 19000, [["Pinza universal 8\"", "1 un.", 19000]]), reason: "Pasado el tope de horas", why: "Se hizo 26 horas después del último contacto del celular con el servidor, y el tope es de 24 horas." }
      ] },
    // 15 · R11.3: el cierre que chocó con otro no tiene «Aceptar»: «Rechazar» y «Visto»
    b6: { device: "Computadora · PC del fondo", person: "Tomás Rivas", done: "ayer 20:10", arrived: "hoy 8:40",
      items: [
        { id: "i9", what: { kind: "Cierre de caja", time: "20:10", total: 85000, lines: [["Caja del mostrador", "Contado en el cajón", 85000]] }, closing: true,
          why: "Chocó con otro cierre: Lucía Ferreyra ya había cerrado esta caja a las 20:02. Aceptarlo dejaría dos cierres de la misma caja. «Visto» lo deja como recuento del cierre de las 20:02, y la diferencia aparece en el cierre siguiente." }
      ] }
  };

  var LIST = [
    { id: "n15", type: "offline", state: "open", when: "Hoy 10:02", about: "Una venta de Marcos Paz: pasado el tope de horas", cause: ["Moto E13 de Marcos", null], batch: "b5" },
    { id: "n14", type: "offline", state: "open", when: "Hoy 9:15", about: "Una venta de Tomás Rivas: sesión cortada", cause: ["Moto G32 de Tomás", null], batch: "b4" },
    { id: "n13", type: "offline", state: "open", when: "Hoy 8:40", about: "Un cierre de caja de Tomás Rivas que chocó con otro", cause: ["PC del fondo", null], batch: "b6" },
    { id: "n12", type: "offline", state: "open", when: "Hoy 11:40", about: "2 cosas del celular de Martín Ledesma, con hora no confirmada", cause: ["Samsung A15 de Martín", null], batch: "b2" },
    { id: "n11", type: "offline", state: "open", when: "Hoy 10:21", about: "3 ventas de Carla Gómez, dada de baja", cause: ["Redmi 12 de Carla", null], batch: "b1" },
    { id: "n10", type: "not-counted", state: "open", when: "Hoy 9:24", about: "«Tarugos nylon S8 con tope × 100» quedó en 0 con una venta de 5 un.", cause: ["El producto", "products"], product: "Tarugos nylon S8 con tope × 100" },
    { id: "n9", type: "impossible-time", state: "open", when: "Hoy 8:02", about: "Un retiro de la caja con hora anterior al último contacto de la PC del mostrador", cause: ["El movimiento de caja", "cash-register"] },
    { id: "n8", type: "offline", state: "open", when: "Hoy 8:02", about: "Un retiro de la caja tuyo, de ayer 19:05", cause: ["PC del mostrador", null], batch: "b3" },
    { id: "n7", type: "skipped-rows", state: "open", when: "Ayer 17:10", about: "La lista de Bulonera Centro salteó 14 filas", cause: ["La lista", "price-list-review"] },
    { id: "n6", type: "unissued", state: "open", when: "Ayer 12:30", about: "Venta 0003-00012381 de $ 54.000: ARCA ya no acepta su fecha", cause: ["La venta", "today-sales"] },
    { id: "n5", type: "dup-customer", state: "open", when: "Sáb 5 16:48", about: "«Julián Sosa» y «Julian Sosa» tienen el mismo teléfono", cause: ["Los clientes", "customers"] },
    { id: "n4", type: "ai-80", state: "open", when: "Vie 4 10:02", about: "Se gastó US$ 16,10 de US$ 20 este mes", cause: ["IA", "ai-settings"] },
    { id: "n3", type: "cash-diff", state: "reviewed", when: "03/12 20:15", about: "El cierre del jueves dio $ 3.500 de menos", cause: ["El cierre", "register-closings"], note: "Era un vuelto mal dado: lo habló Lucía con Tomás.", by: "Lucía Ferreyra, el 03/12 a las 20:40" },
    { id: "n2", type: "below-cost", state: "reviewed", when: "02/12 11:20", about: "«Pinza universal 8\"» vendida a $ 11.000, debajo del costo de $ 11.800", cause: ["La venta", "today-sales"], note: "", by: "Marcos Paz, el miércoles 2 a las 12:05" },
    { id: "n1b", type: "stale-dollar", state: "closed", when: "30/11", about: "La cotización no cambiaba desde el 20/11", cause: ["Administración", "administration"], closed: "Se cerró sola el 02/12/2026, al cargar una cotización nueva." },
    { id: "n1c", type: "count-diff", state: "closed", when: "Sáb 28/11", about: "El pasillo 2 dio 12 un. de menos en llaves combinadas", cause: ["El conteo", "count-history"], closed: "Se cerró sola al cerrar el conteo." },
    { id: "n1d", type: "unreadable", state: "closed", when: "27/11", about: "No se pudo leer la lista de Pinturería Sur: dos columnas de precio", cause: ["La lista", "price-lists"], closed: "Se cerró sola: un lector generado por IA la leyó el 28/11." }
  ];
  if (mode === "empty") LIST = LIST.filter(function (a) { return a.state !== "open"; });

  var S = { state: "open", type: "", selected: null };
  function esc(s) { return FB.esc(s == null ? "" : s); }
  function visible() { return LIST.filter(function (a) { return a.state === S.state && (!S.type || (S.type.indexOf("c:") === 0 ? TYPES[a.type].chapter === S.type.slice(2) : TYPES[a.type].name === S.type)); }); }
  function count(st) { return LIST.filter(function (a) { return a.state === st; }).length; }

  function render() {
    var list = visible();
    $$(".st-chip").forEach(function (c) { c.classList.toggle("is-selected", c.dataset.st === S.state); $(".n", c).textContent = count(c.dataset.st); });
    if (FB.setCount) FB.setCount("administration", count("open"));
    var wrap = $(".an-wrap");
    if (!list.length) {
      var empty = S.state === "open" && !S.type ? ['circle-check', "No hay nada para revisar", "Cuando el sistema encuentre algo que alguien tiene que mirar, va a aparecer acá."] : ["list-filter", "No hay anomalías " + { open: "abiertas", reviewed: "revisadas", closed: "cerradas" }[S.state] + (S.type ? " de ese tipo" : ""), "Probá con otro estado o con otro tipo."];
      wrap.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon(empty[0], "icon-l") + '</div><div class="t-section">' + empty[1] + "</div></div>";
      S.selected = null; renderDetail(); return;
    }
    wrap.innerHTML = '<table class="table"><thead><tr><th class="min"></th><th>Qué pasó</th><th class="min">Cuándo</th><th class="min">Lo que la causó</th></tr></thead><tbody>' + list.map(function (a) {
      var t = TYPES[a.type];
      return '<tr data-row data-id="' + a.id + '"' + (a.id === S.selected ? ' class="is-open"' : "") + '><td class="min"><span class="type-ico ' + (t.tone || "") + '">' + FB.icon(t.icon, "icon-s") + "</span></td>" +
        '<td><span class="t-row">' + esc(t.name) + '</span><span class="t-detail">' + esc(a.about) + "</span></td>" +
        '<td class="min t-detail">' + esc(a.when) + "</td>" +
        '<td class="min">' + (a.cause[1] ? '<a class="link" href="#" data-go="' + a.cause[1] + '">' + esc(a.cause[0]) + "</a>" : '<span class="t-detail">' + esc(a.cause[0]) + "</span>") + "</td></tr>";
    }).join("") + "</tbody></table>";
    if (!list.some(function (a) { return a.id === S.selected; })) S.selected = list[0].id;
    $$("tr[data-id]", wrap).forEach(function (r) { r.classList.toggle("is-open", r.dataset.id === S.selected); });
    renderDetail(true);
  }

  function batchSummary(b) {
    return '<dl class="facts"><dt>Dispositivo</dt><dd>' + esc(b.device) + "</dd><dt>Persona</dt><dd>" + esc(b.person) + (b.personNote ? ' <span class="pill">' + esc(b.personNote) + "</span>" : "") + "</dd><dt>Se hizo</dt><dd>" + esc(b.done) + (b.unconfirmed ? ' <span class="pill urgent">' + FB.icon("clock-alert", "icon-s") + "hora no confirmada</span>" : "") + "</dd><dt>Llegó</dt><dd>" + esc(b.arrived) + "</dd></dl>";
  }
  function renderDetail(anim) {
    var pane = $(".detail-pane");
    var a = LIST.filter(function (x) { return x.id === S.selected; })[0];
    if (!a) { pane.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("mouse-pointer-click", "icon-l") + "</div><p>Elegí una anomalía</p></div>"; return; }
    var t = TYPES[a.type], body = "", foot = "";
    var stateLine = a.state === "open" ? '<span class="pill urgent">Abierta</span>' : a.state === "reviewed" ? '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Revisada</span>" : '<span class="pill">Cerrada</span>';
    body += '<div class="t-body" style="font-weight:650;font-size:16px;line-height:23px">' + esc(a.about) + "</div>";
    body += '<dl class="facts"><dt>Cuándo</dt><dd>' + esc(a.when) + '</dd><dt>Tipo</dt><dd>' + esc(t.name) + ' <span class="t-detail">· ' + esc(t.chapter) + "</span></dd><dt>Lo causó</dt><dd>" + (a.cause[1] ? '<a class="link" href="#" data-go="' + a.cause[1] + '">' + esc(a.cause[0]) + "</a>" : esc(a.cause[0])) + "</dd></dl>";
    if (a.type === "offline") {
      var b = BATCHES[a.batch];
      var open = b.items.filter(function (i) { return !i.decided; }).length;
      body += '<div class="dp-section"><div class="t-label">El envío</div>' + batchSummary(b) + '</div><div class="dp-section"><div class="t-label">' + b.items.length + (b.items.length === 1 ? " cosa" : " cosas") + ", " + open + " sin decidir</div>" +
        b.items.map(function (i) { return '<div class="mini-row"><span class="grow"><b>' + i.what.kind + " " + i.what.time + "</b> · " + FB.money(i.what.total) + '</span>' + (i.decided ? '<span class="pill ' + (i.decided === "no" ? "error" : "success") + '">' + ({ ok: "Aceptada", seen: "Visto", no: "Rechazada" })[i.decided] + "</span>" : i.mine ? '<span class="pill">Tuya</span>' : '<span class="pill urgent">Sin decidir</span>') + "</div>"; }).join("") + "</div>" +
        '<div class="quieter" style="display:flex;align-items:center;gap:6px">Se cierra sola al decidir todo <button class="help-q" data-help="«Hecho sin conexión» no se marca revisada: cada cosa se acepta o se rechaza, y la anomalía se cierra sola cuando todo quedó decidido." data-help-title="Hecho sin conexión" aria-label="Cómo se cierra">?</button></div>';
      if (a.state === "open") foot = '<button class="btn btn-primary" data-act="open-batch" data-key="E">' + FB.icon("list-checks", "icon-s") + 'Abrir el envío <span class="hint">Enter</span></button>';
    } else if (a.type === "not-counted") {
      body += '<div class="notice">' + FB.icon("package", "icon") + '<span class="grow">El sistema decía <b>3 un.</b> y se vendieron 5: quedó en 0 y no se sabe cuántas hay. Contalas y cargá cuántas hay.</span></div>';
      if (a.state === "open" && FB.can("adjustStock")) foot = '<button class="btn" data-act="hay-n" data-key="H">' + FB.icon("package-check", "icon-s") + "Hay N…</button>";
    } else if (a.type === "skipped-rows") {
      var cost = FB.can("seeCosts");
      body += '<div class="dp-section"><div class="t-label">14 filas salteadas, por qué</div><div class="mini-list"><div class="mini-row"><span class="grow">Sin precio</span><b class="num">9</b></div><div class="mini-row"><span class="grow">Código repetido en la misma lista</span><b class="num">3</b></div><div class="mini-row"><span class="grow">En una moneda que no es pesos ni dólares</span><b class="num">2</b></div></div></div>' +
        '<div class="dp-section"><div class="t-label">Cada fila, con lo que traía</div><div class="table-wrap" style="box-shadow:none"><table class="table compact" style="font-size:13px"><thead><tr><th>Fila</th><th>Código</th><th>Descripción</th>' + (cost ? '<th class="r">Precio</th>' : "") + "</tr></thead><tbody>" +
        [["212", "BC-1180", "Bulón cabeza hexagonal 3/8 × 2\"", ""], ["213", "BC-1181", "Bulón cabeza hexagonal 3/8 × 2 1/2\"", ""], ["480", "BC-2210", "Arandela plana 1/2\"", "1.250,00"], ["481", "BC-2210", "Arandela plana 1/2\" zincada", "1.310,00"], ["902", "BC-7001", "Varilla roscada 1/4 × 1 m", "€ 3,20"]].map(function (r) { return "<tr><td class=\"num\">" + r[0] + '</td><td class="num">' + r[1] + "</td><td>" + esc(r[2]) + "</td>" + (cost ? '<td class="r num">' + (r[3] || "—") + "</td>" : "") + "</tr>"; }).join("") +
        "</tbody></table></div>" + (cost ? "" : '<div class="quieter">Los precios, con «Ver costos».</div>') + "</div>";
    } else if (a.type === "unissued") {
      body += '<div class="notice urgent">' + FB.icon("receipt", "icon") + '<span class="grow">Una venta hecha con conexión: se reintentó 5 días y ARCA ya no acepta facturas con la fecha de la venta (02/12/2026). Se puede emitir con la fecha de hoy.</span><button class="help-q" data-help="La de una venta hecha sin conexión no llega acá: si ARCA ya no acepta su fecha, sale sola con la del día." data-help-title="Con la fecha de hoy" aria-label="Y las hechas sin conexión">?</button></div>';
      if (a.state === "open" && FB.can("voidSales")) foot = '<button class="btn" data-act="issue-today" data-key="F">' + FB.icon("file-check", "icon-s") + "Emitir con la fecha de hoy</button>";
    } else if (a.type === "dup-customer") {
      body += '<div class="mini-list"><div class="mini-row"><span class="grow"><b>Julián Sosa</b> · 3 ventas · al día</span></div><div class="mini-row"><span class="grow"><b>Julian Sosa</b> · alta rápida en el celular · 1 venta</span></div></div>';
      if (a.state === "open") foot = '<button class="btn" data-go="customer" data-key="U">' + FB.icon("git-merge", "icon-s") + "Unir los dos clientes</button>";
    } else if (a.type === "impossible-time") {
      body += '<div class="notice">' + FB.icon("clock-alert", "icon") + '<span class="grow">El reloj de la PC decía ayer 19:05, antes de su último contacto con el servidor (ayer 19:30). Se anotó con la hora de llegada, hoy 8:02, y la marca «hora no confirmada».</span></div>';
    } else if (a.type === "ai-80") {
      body += '<div class="usage"><div class="usage-line"><b class="t-number num">US$ 16,10</b><span class="t-detail">de US$ 20 de tope</span></div><div class="meter warn"><b style="width:80.5%"></b></div><div class="t-detail">Lectores de listas US$ 11,30 · Chat con la IA US$ 2,90 · Duplicados US$ 1,40 · Comprobantes de compra US$ 0,50. Se cierra sola el mes que viene o al subir el tope.</div></div>';
    }
    if (a.state === "reviewed") body += '<div class="dp-section"><div class="t-label">La revisó</div><div class="t-body">' + esc(a.by) + "</div>" + (a.note ? '<div class="msg"><div class="bubble">' + esc(a.note) + "</div></div>" : '<div class="t-detail">Sin nota.</div>') + "</div>";
    if (a.state === "closed") body += '<div class="notice success">' + FB.icon("circle-check", "icon") + '<span class="grow">' + esc(a.closed) + "</span></div>";
    if (a.state === "open" && a.type !== "offline") foot += '<span class="spacer" style="flex:1"></span><button class="btn btn-dark" data-act="review" data-key="M">' + FB.icon("circle-check", "icon-s") + "Marcar revisada</button>";
    if (a.state === "reviewed") foot = '<span class="spacer" style="flex:1"></span><button class="btn" data-act="reopen" data-key="V">' + FB.icon("rotate-ccw", "icon-s") + "Volver a abrir</button>";
    pane.innerHTML = '<div class="dp-head' + (anim ? " dp-swap" : "") + '"><span class="type-ico lg ' + (t.tone || "") + '">' + FB.icon(t.icon, "icon") + '</span><div style="flex:1;min-width:0"><div class="t-row">' + esc(t.name) + '</div><div class="t-detail">' + esc(t.chapter) + "</div></div>" + stateLine + "</div>" +
      '<div class="dp-body' + (anim ? " dp-swap" : "") + '">' + body + "</div>" + (foot ? '<div class="dp-foot">' + foot + "</div>" : "");
    wireDetail(a);
  }

  /* 06 · R9.11: «Marcar revisada» abre una hoja corta con la nota (opcional) y «Listo». Cerrarla sin «Listo» no marca nada. */
  function reviewSheet(a) {
    var d = FB.dialog({ size: "sm", icon: "circle-check", title: "Marcar revisada", subtitle: esc(TYPES[a.type].name) + " · " + esc(a.when),
      body: '<div class="field"><label for="an-note">Nota <span class="optional">si querés</span></label><textarea class="textarea" id="an-note" rows="3" placeholder="Por ejemplo: lo hablé con quien vendió"></textarea></div>',
      focus: "#an-note",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok">Listo <span class="hint">Ctrl Enter</span></button>' });
    function done() {
      var note = FB.$("#an-note", d.el).value || "";
      var row = $('tr[data-id="' + a.id + '"]');
      d.close("ok");
      a.state = "reviewed"; a.note = note.trim(); a.by = ME + ", hoy a las 11:47";
      if (row) row.classList.add("leave-row");
      setTimeout(function () { render(); }, 200);
      FB.toast("Marcaste revisada «" + esc(TYPES[a.type].name) + "»" + (a.note ? ", con la nota" : ""), { ok: true, undo: function () { a.state = "open"; render(); } });
    }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", done);
    FB.$("#an-note", d.el).addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); done(); } });
  }
  function wireDetail(a) {
    var pane = $(".detail-pane");
    var rv = $('[data-act="review"]', pane);
    if (rv) rv.addEventListener("click", function () { reviewSheet(a); });
    var ro = $('[data-act="reopen"]', pane);

    if (ro) ro.addEventListener("click", function () { a.state = "open"; S.state = "open"; S.selected = a.id; render(); FB.toast("Volviste a abrir «" + esc(TYPES[a.type].name) + "»", { icon: "rotate-ccw" }); });
    var ob = $('[data-act="open-batch"]', pane); if (ob) ob.addEventListener("click", function () { openBatch(a); });
    var hn = $('[data-act="hay-n"]', pane); if (hn) hn.addEventListener("click", function () { hayN(a); });
    var it = $('[data-act="issue-today"]', pane); if (it) it.addEventListener("click", function () {
      var d = FB.dialog({ size: "sm", icon: "receipt", title: "Emitir con la fecha de hoy", subtitle: "Venta 0003-00012381 · $ 54.000",
        body: '<p class="t-body" style="margin:0">La factura sale con fecha <b>08/12/2026</b>, no con la de la venta (02/12/2026), porque ARCA ya no acepta esa. La venta no cambia.</p>',
        foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok">Emitir la factura</button>' });
      $('[data-act="ok"]', d.el).addEventListener("click", function () { FB.busy(this, 1400, "Pidiendo la factura a ARCA…", function () { d.close("ok"); a.state = "closed"; a.closed = "Se cerró sola: la factura B 0003-00012502 se emitió hoy con la fecha del día."; render(); FB.toast("ARCA emitió la factura B 0003-00012502", { ok: true }); }); });
    });
  }

  /* «Hay N»: el diálogo del kit (common/stock-adjust.js), el mismo de Depósito y de la ficha */
  function hayN(a) {
    FB.openStockAdjust({ desc: a.product, sectorName: "Pasillo 1 · Fijaciones", unit: "un.", stock: 0, anomaly: 2 }, "set", { only: "set",
      onSave: function (r) { a.state = "closed"; a.closed = "Se cerró sola: se ajustó el stock a " + r.n + " un."; render(); },
      onUndo: function () { a.state = "open"; a.closed = null; render(); } });
  }

  /* ---------- «Hecho sin conexión»: el envío (15 · pantalla 10) ---------- */
  function itemHtml(i) {
    var w = i.what;
    var status = i.decided === "seen" ? '<span class="pill success">' + FB.icon("eye", "icon-s") + "Visto · recuento del cierre que valió</span>" : i.decided === "ok" ? '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Aceptada · se aplicó</span>" : i.decided === "no" ? '<span class="pill error">' + FB.icon("circle-x", "icon-s") + "Rechazada</span>" : "";
    var actions = i.decided ? status : i.mine ? '<span class="t-detail" style="max-width:240px;text-align:right">Lo hiciste vos: lo decide otra persona con «Revisar las anomalías»</span>'
      : '<button class="btn sm" data-act="reject" data-i="' + i.id + '">' + FB.icon("x", "icon-s") + 'Rechazar</button>' + (i.closing ? '<button class="btn sm btn-dark" data-act="seen" data-i="' + i.id + '">' + FB.icon("eye", "icon-s") + "Visto</button>" : '<button class="btn sm btn-dark" data-act="accept" data-i="' + i.id + '">' + FB.icon("check", "icon-s") + "Aceptar</button>");
    return '<div class="ob-item' + (i.decided ? " is-decided" : "") + '" data-row data-item="' + i.id + '"><div class="ob-main"><div class="ob-title"><b>' + w.kind + '</b><span class="num t-detail">' + w.time + '</span><b class="num" style="margin-left:auto">' + FB.money(w.total) + "</b></div>" +
      '<div class="ob-lines">' + w.lines.map(function (l) { return "<span>" + esc(l[0]) + ' <span class="t-detail">· ' + esc(l[1]) + "</span></span>"; }).join("") + (i.note ? '<span class="t-detail">' + esc(i.note) + "</span>" : "") + "</div>" +
      '<div class="ob-why">' + FB.icon("circle-alert", "icon-s") + '<span><b>Por qué no pasó:</b> ' + (i.reason ? "«" + esc(i.reason) + "». " : "") + esc(i.why) + "</span></div>" +
      (i.sides ? '<div class="ob-sides">' + i.sides.map(function (s, k) { return '<div class="side' + (k ? " other" : "") + '"><div class="t-label">' + esc(s[0]) + '</div><div class="t-body">' + esc(s[1]) + "</div></div>"; }).join("") + "</div>" : "") +
      (i.failMsg ? '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + esc(i.failMsg) + "</div>" : "") +
      '</div><div class="ob-act">' + actions + "</div></div>";
  }
  function openBatch(a) {
    var b = BATCHES[a.batch];
    var body = FB.h('<div class="ob"><div class="ob-head">' + batchSummary(b) + '<div class="quieter" style="align-self:start;display:flex;gap:6px;align-items:center">Una decisión no se deshace <button class="help-q" data-help="Aceptar la aplica con la hora en que se hizo. Rechazar la deja sin efecto en los números, pero lo que pasó en el mostrador queda: la mercadería salió y el dinero entró." data-help-title="Aceptar o rechazar" aria-label="Qué hace cada uno">?</button></div></div><div class="ob-list"></div></div>');
    var undecided = function () { return b.items.filter(function (i) { return !i.decided && !i.mine; }); };
    var d = FB.dialog({ size: "xl", icon: "cloud-off", tone: "urgent", title: "Hecho sin conexión", subtitle: b.items.length + (b.items.length === 1 ? " cosa" : " cosas") + " de " + b.person + " que el servidor no aplicó", body: body,
      foot: '<span class="t-detail ob-left"></span><span class="spacer"></span><button class="btn" data-act="reject-all" data-key="X"></button><button class="btn btn-primary" data-act="accept-all" data-key="T"></button>' });
    function paint() {
      $(".ob-list", d.el).innerHTML = b.items.map(itemHtml).join("");
      var n = undecided().length;
      var ra = $('[data-act="reject-all"]', d.el), aa = $('[data-act="accept-all"]', d.el);
      ra.innerHTML = FB.icon("x", "icon-s") + "Rechazar " + (n === 1 ? "la que queda" : "las " + n); aa.innerHTML = FB.icon("check", "icon-s") + "Aceptar " + (n === 1 ? "la que queda" : "las " + n);
      delete ra.dataset.keyPlaced; delete aa.dataset.keyPlaced; FB.decorate(d.el);
      ra.disabled = aa.disabled = !n || b.items.some(function (i) { return i.mine && !i.decided; }) && n === 0;
      ra.hidden = aa.hidden = n < 2;
      $(".ob-left", d.el).innerHTML = '<button class="help-q key-only" data-help="↑ ↓ recorren las cosas del envío. Alt + A acepta y Alt + R rechaza la marcada; un cierre que chocó se marca visto con Alt + V. Rechazar pide confirmación." data-help-title="Con el teclado" aria-label="Con el teclado">?</button>';
      FB.decorate($(".ob-list", d.el));
      if (typeof keysOnMarked === "function") keysOnMarked();
      var mine = b.items.some(function (i) { return i.mine && !i.decided; });
      if (!undecided().length && !mine) {
        a.state = "closed"; a.closed = "Se cerró sola: todo el envío quedó decidido (" + b.items.filter(function (i) { return i.decided === "ok"; }).length + " aceptadas, " + b.items.filter(function (i) { return i.decided === "no"; }).length + " rechazadas" + (b.items.some(function (i) { return i.decided === "seen"; }) ? ", 1 vista" : "") + ").";
        setTimeout(function () { d.close("done"); render(); FB.toast("«Hecho sin conexión» de " + esc(b.person) + " quedó decidido y se cerró solo", { ok: true }); }, 700);
      }
    }
    function decide(ids, how) {
      ids.forEach(function (id) {
        var i = b.items.filter(function (x) { return x.id === id; })[0];
        if (how === "ok" && i.failAccept) { i.failMsg = "No se pudo aplicar: la venta que corregía se anuló mientras tanto. Sigue abierta: rechazala o volvé a cargar lo que haga falta."; return; }
        i.decided = how; i.failMsg = null;
      });
      paint(); render();
      var row = ids.length === 1 && $('[data-item="' + ids[0] + '"]', d.el); if (row) row.classList.add("flash-ok");
    }
    function confirmReject(ids) {
      var items = b.items.filter(function (i) { return ids.indexOf(i.id) >= 0; });
      var total = items.reduce(function (s, i) { return s + i.what.total; }, 0);
      var one = items.length === 1;
      var c = FB.dialog({ size: "sm", icon: "circle-x", tone: "error", title: one ? "Rechazar " + items[0].what.kind.toLowerCase() + " de las " + items[0].what.time : "Rechazar las " + items.length,
        body: '<p class="t-body" style="margin:0">' + (one ? "Queda" : "Quedan") + " sin efecto en los números, por " + FB.money(total) + ". " + (items.some(function (i) { return i.closing; }) ? "No cuenta como cierre, y lo que se sacó del cajón queda como diferencia de caja. " : "La mercadería que salió se descuenta del stock y el dinero que entró queda como diferencia de caja. ") + esc(b.person) + " lo va a ver la próxima vez que abra la aplicación.</p><div class=\"notice urgent\">" + FB.icon("triangle-alert", "icon") + '<span class="grow">No se deshace: lo rechazado se vuelve a cargar a mano.</span></div>',
        foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-danger" data-act="ok">' + (one ? "Rechazar" : "Rechazar las " + items.length) + "</button>" });
      $('[data-act="ok"]', c.el).addEventListener("click", function () { c.close("ok"); decide(ids, "no"); });
    }
    d.el.addEventListener("click", function (e) {
      var ac = e.target.closest('[data-act="accept"]'), rj = e.target.closest('[data-act="reject"]'), sn = e.target.closest('[data-act="seen"]');
      if (sn) decide([sn.dataset.i], "seen");
      if (ac) decide([ac.dataset.i], "ok");
      if (rj) confirmReject([rj.dataset.i]);
    });
    $('[data-act="accept-all"]', d.el).addEventListener("click", function () { decide(undecided().filter(function (i) { return !i.closing; }).map(function (i) { return i.id; }), "ok"); });
    $('[data-act="reject-all"]', d.el).addEventListener("click", function () { confirmReject(undecided().map(function (i) { return i.id; })); });
    paint();
    FB.list($(".ob-list", d.el), { rows: ".ob-item" });
    var first = $(".ob-item:not(.is-decided)", d.el); if (first) FB.mark(first, null);
    // 06 · pantalla 2: Alt + A acepta y Alt + R rechaza la cosa marcada. Las dos letras van solo en los
    // botones del renglón marcado: Alt las muestra ahí y el marco las toca (00 · R2.9, R2.10)
    function keysOnMarked() {
      FB.$$(".ob-item [data-act=accept], .ob-item [data-act=reject], .ob-item [data-act=seen]", d.el).forEach(function (b) {
        b.removeAttribute("data-key"); delete b.dataset.keyPlaced;
        FB.$$(".key", b).forEach(function (k) { k.parentNode.removeChild(k); });
      });
      var m = FB.marked(); if (!m || !d.el.contains(m)) return;
      var ac = $('[data-act="accept"]', m), rj = $('[data-act="reject"]', m), sn = $('[data-act="seen"]', m);
      if (ac) ac.dataset.key = "A";
      if (sn) sn.dataset.key = "V";
      if (rj) rj.dataset.key = "R";
      FB.decorate(m);
    }
    var prevMark = FB.onMark;
    FB.onMark = function () { if (prevMark) prevMark.apply(this, arguments); if (FB.top() === d) keysOnMarked(); };
    keysOnMarked();
    var oc = d.close; d.close = function (r) { FB.onMark = prevMark; oc(r); };
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    // 06 · pantalla 2: primero el capítulo y después su tipo, porque son más de 30 (R9.8)
    var chOpts = CHAPTERS.map(function (c) { return '<option value="' + c + '">' + c + "</option>"; }).join("");
    $(".anomalies").innerHTML = '<div class="split"><div class="list-col"><div class="an-filters">' +
      '<div class="chips" role="radiogroup" aria-label="Estado"><button class="chip st-chip" data-st="open" data-key="1">Abiertas <span class="n">0</span></button><button class="chip st-chip" data-st="reviewed" data-key="2">Revisadas <span class="n">0</span></button><button class="chip st-chip" data-st="closed" data-key="3">Cerradas <span class="n">0</span></button></div>' +
      '<div class="field" style="margin-left:auto;flex-direction:row;display:flex;align-items:center;gap:8px"><select class="select" id="an-chapter" data-key="T" aria-label="Capítulo" style="width:150px;height:36px;font-size:14px"><option value="">Capítulo</option>' + chOpts + '</select><select class="select" id="an-type" aria-label="Tipo" style="width:130px;height:36px;font-size:14px" disabled><option value="">Tipo</option></select></div></div>' +
      '<div class="table-wrap an-wrap"></div></div><aside class="detail-pane" aria-live="polite"></aside></div>';
    $$(".st-chip").forEach(function (c) { c.addEventListener("click", function () { S.state = c.dataset.st; S.selected = null; render(); }); });
    $("#an-chapter").addEventListener("change", function () {
      var c = this.value, t = $("#an-type");
      t.disabled = !c;
      t.innerHTML = c ? '<option value="c:' + c + '">Todos los de «' + c + "»</option>" + ALL_TYPES_BY_CHAPTER[c].map(function (n) { return '<option value="' + n + '">' + n + "</option>"; }).join("") : '<option value="">Tipo</option>';
      S.type = c ? "c:" + c : ""; S.selected = null; render();
    });
    $("#an-type").addEventListener("change", function () { S.type = this.value; S.selected = null; render(); });
    $(".an-wrap").addEventListener("click", function (e) { if (e.target.closest("a")) return; var tr = e.target.closest("tr[data-id]"); if (!tr) return; S.selected = tr.dataset.id; $$(".an-wrap tr").forEach(function (r) { r.classList.toggle("is-open", r === tr); }); renderDetail(true); FB.mark(tr, ctx); document.body.classList.add("mouse-mode"); });
    var ctx = FB.list($(".an-wrap"), { rows: "tr[data-row]", onEnter: function (el) { var a = LIST.filter(function (x) { return x.id === el.dataset.id; })[0]; if (a && a.type === "offline" && a.state === "open") openBatch(a); else if (a && a.state === "open") reviewSheet(a); } });
    var prevMark = FB.onMark;
    FB.onMark = function (el, c) { if (prevMark) prevMark(el, c); if (el && el.matches && el.matches(".an-wrap tr[data-id]") && S.selected !== el.dataset.id) { S.selected = el.dataset.id; $$(".an-wrap tr").forEach(function (r) { r.classList.toggle("is-open", r === el); }); renderDetail(true); } };
    // 06 · R23.3: sin «Administración completa», solo las abiertas, sin filtros ni revisadas ni cerradas
    if (!FB.ext.installed("admin-full")) $(".an-filters").style.display = "none";
    render();
    if (q0.get("batch")) { var a = LIST.filter(function (x) { return x.batch === q0.get("batch"); })[0]; if (a) { S.selected = a.id; render(); setTimeout(function () { openBatch(a); }, 300); } }
    FB.addState({ id: "anom", label: "Anomalías", value: q0.get("batch") ? "batch-" + q0.get("batch") : mode, options: [["normal", "Con anomalías abiertas"], ["empty", "Nada para revisar"], ["batch-b1", "«Hecho sin conexión»: ventas de una baja"], ["batch-b2", "«Hecho sin conexión»: un choque entre dispositivos"], ["batch-b4", "«Hecho sin conexión»: sesión cortada"], ["batch-b5", "«Hecho sin conexión»: pasado el tope de horas"], ["batch-b6", "«Hecho sin conexión»: un cierre de caja que chocó"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.delete("batch"); u.searchParams.delete("anom"); if (v.indexOf("batch-") === 0) u.searchParams.set("batch", v.slice(6)); else u.searchParams.set("anom", v); location.href = u.toString(); } });
  });
})();
