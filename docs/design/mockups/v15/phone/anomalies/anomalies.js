/* Más → Administración → Anomalías en el celular (06 · pantalla 2), con «Hecho sin conexión»
   (15 · pantalla 10). Los mismos datos que la computadora: la lista con los estados en una fila de
   filtros y el tipo en una hoja (primero el capítulo, después el tipo, R9.8); el detalle es una página
   que entra desde la derecha; el envío, una hoja entera. Estados: ?anom=normal|empty, ?batch=b1|b2. */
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

  var S = { state: "open", chapter: "", type: "", page: null, pageId: null };
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="filters" data-filters></div><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);

  function esc(s) { return FB.esc(s == null ? "" : s); }
  function byId(id) { return LIST.filter(function (x) { return x.id === id; })[0]; }
  function visible() { return LIST.filter(function (a) { var t = TYPES[a.type]; return a.state === S.state && (!S.chapter || t.chapter === S.chapter) && (!S.type || t.name === S.type); }); }
  function count(st) { return LIST.filter(function (a) { return a.state === st; }).length; }
  function stateName(st) { return { open: "abiertas", reviewed: "revisadas", closed: "cerradas" }[st]; }

  /* ---------- La lista ---------- */
  function renderFilters() {
    // 06 · R23.3: sin «Administración completa», solo las abiertas, sin filtros ni revisadas ni cerradas
    if (!FB.ext.installed("admin-full")) { $("[data-filters]").style.display = "none"; return; }
    var typeLabel = S.type || (S.chapter ? "Todo «" + S.chapter + "»" : "Tipo");
    $("[data-filters]").innerHTML = [["open", "Abiertas"], ["reviewed", "Revisadas"], ["closed", "Cerradas"]].map(function (s) {
      return '<button class="chip' + (S.state === s[0] ? " is-selected" : "") + '" data-st="' + s[0] + '">' + s[1] + ' <span class="n">' + count(s[0]) + "</span></button>";
    }).join("") + '<button class="chip' + (S.chapter ? " is-selected" : "") + '" data-type>' + FB.icon("list-filter", "icon-s") + esc(typeLabel) + FB.icon("chevron-down", "icon-s") + "</button>" +
      (S.chapter ? '<button class="chip" data-clear>' + FB.icon("x", "icon-s") + "Sacar el tipo</button>" : "");
  }
  function render() {
    renderFilters();
    if (FB.setCount) FB.setCount("administration", count("open"));
    var list = visible(), box = $("[data-list]");
    if (!list.length) {
      var e = S.state === "open" && !S.chapter ? ["circle-check", "No hay nada para revisar", "Cuando el sistema encuentre algo para mirar, aparece acá."] : ["list-filter", "No hay anomalías " + stateName(S.state) + (S.chapter ? " de ese tipo" : ""), "Probá con otro estado o con otro tipo."];
      box.innerHTML = '<div class="empty fade-in"><div class="badge">' + FB.icon(e[0], "icon-xl") + '</div><div class="t-section">' + e[1] + "</div></div>";
      return;
    }
    box.innerHTML = '<p class="quieter" style="margin:2px 4px 8px">' + list.length + " " + (list.length === 1 ? "anomalía " + stateName(S.state).replace(/s$/, "") : "anomalías " + stateName(S.state)) + "</p>" +
      '<div class="list">' + list.map(function (a) {
        var t = TYPES[a.type];
        return '<button class="item top row-tone ' + (t.tone || "") + '" data-id="' + a.id + '"><span class="type-ico ' + (t.tone || "") + '">' + FB.icon(t.icon, "icon-s") + '</span><span class="main"><span class="t-row">' + esc(t.name) + '</span><span class="t-detail clamp-2">' + esc(a.about) + '</span><span class="meta">' + FB.icon("clock", "icon-s") + esc(a.when) + " · " + esc(a.cause[0]) + "</span></span>" + FB.icon("chevron-right", "icon chev") + "</button>";
      }).join("") + "</div>";
    FB.decorate(box);
  }

  /* El tipo: primero el capítulo, después su tipo (R9.8) */
  function pickType() {
    var s = FB.menu({ title: "Filtrar por tipo", subtitle: "Primero el capítulo", items: [{ label: "Todos los tipos", end: !S.chapter ? '<span class="pill pine">Ahora</span>' : "", onClick: function () { S.chapter = ""; S.type = ""; render(); } }, "sep"].concat(CHAPTERS.map(function (c) {
      return { label: c, sub: ALL_TYPES_BY_CHAPTER[c].length + " tipos", end: (S.chapter === c ? '<span class="pill pine">Ahora</span>' : "") + FB.icon("chevron-right", "icon-s"), onClick: function () { pickChapterType(c); } };
    })) });
  }
  function pickChapterType(c) {
    FB.menu({ title: c, subtitle: "Elegí el tipo", items: [{ label: "Todos los de «" + c + "»", onClick: function () { S.chapter = c; S.type = ""; render(); } }, "sep"].concat(ALL_TYPES_BY_CHAPTER[c].map(function (n) {
      return { label: n, end: S.type === n ? '<span class="pill pine">Ahora</span>' : "", onClick: function () { S.chapter = c; S.type = n; render(); } };
    })) });
  }

  /* ---------- El detalle: una página ---------- */
  function batchFacts(b) {
    return '<dl class="facts"><dt>Dispositivo</dt><dd>' + esc(b.device) + "</dd><dt>Persona</dt><dd>" + esc(b.person) + (b.personNote ? '<br><span class="t-detail">' + esc(b.personNote) + "</span>" : "") + "</dd><dt>Se hizo</dt><dd>" + esc(b.done) + (b.unconfirmed ? '<br><span class="pill urgent">' + FB.icon("clock-alert", "icon-s") + "hora no confirmada</span>" : "") + "</dd><dt>Llegó</dt><dd>" + esc(b.arrived) + "</dd></dl>";
  }
  function detailHtml(a) {
    var t = TYPES[a.type], body = "", foot = "";
    var stateLine = a.state === "open" ? '<span class="pill urgent">Abierta</span>' : a.state === "reviewed" ? '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Revisada</span>" : '<span class="pill">Cerrada</span>';
    body += '<div class="row-flex" style="gap:12px;align-items:flex-start"><span class="type-ico ' + (t.tone || "") + '" style="width:44px;height:44px;border-radius:13px">' + FB.icon(t.icon, "icon") + '</span><div style="flex:1;min-width:0"><div class="t-title" style="font-size:20px;line-height:25px;font-weight:800">' + esc(t.name) + '</div><div class="t-detail">' + esc(t.chapter) + "</div></div>" + stateLine + "</div>";
    body += '<p class="t-body" style="margin:0;font-weight:650;font-size:16.5px;line-height:23px">' + esc(a.about) + "</p>";
    body += '<div class="card card-body"><dl class="facts"><dt>Cuándo</dt><dd>' + esc(a.when) + "</dd><dt>Lo causó</dt><dd>" + (a.cause[1] ? '<button class="link" data-go="' + a.cause[1] + '">' + esc(a.cause[0]) + "</button>" : esc(a.cause[0])) + "</dd></dl></div>";
    if (a.type === "offline") {
      var b = BATCHES[a.batch], open = b.items.filter(function (i) { return !i.decided; }).length;
      body += '<div class="section-title" style="margin-top:0">El envío</div><div class="card card-body">' + batchFacts(b) + "</div>" +
        '<div class="section-title" style="margin-top:0">' + b.items.length + (b.items.length === 1 ? " cosa" : " cosas") + " · " + open + " sin decidir</div>" +
        '<div class="rows" style="margin:0">' + b.items.map(function (i) { return '<div class="r" style="padding-right:12px"><span class="grow">' + i.what.kind + ' <span class="t-detail">' + i.what.time + "</span><br>" + FB.money(i.what.total) + "</span>" + (i.decided ? '<span class="pill ' + (i.decided === "no" ? "error" : "success") + '">' + ({ ok: "Aceptada", seen: "Visto", no: "Rechazada" })[i.decided] + "</span>" : i.mine ? '<span class="pill">Tuya</span>' : '<span class="pill urgent">Sin decidir</span>') + "</div>"; }).join("") + "</div>" +
        '<div class="quieter" style="display:flex;align-items:center;gap:6px">Se cierra sola al decidir todo <button class="help-q" data-help="No se marca revisada: cada cosa se acepta o se rechaza, y se cierra sola cuando todo quedó decidido." data-help-title="Hecho sin conexión" aria-label="Cómo se cierra">?</button></div>';
      if (a.state === "open") foot = '<button class="btn btn-primary btn-block lg" style="width:100%" data-a="open-batch">' + FB.icon("list-checks", "icon-s") + "Abrir el envío</button>";
    } else if (a.type === "not-counted") {
      body += '<div class="notice">' + FB.icon("package", "icon") + '<span class="grow">El sistema decía <b>3 un.</b> y se vendieron 5: quedó en 0 y no se sabe cuántas hay. Contalas y cargá cuántas hay.</span></div>';
      if (a.state === "open" && FB.can("adjustStock")) body += '<button class="btn btn-soft" data-a="hay-n">' + FB.icon("package-check", "icon-s") + "Hay N…</button>";
    } else if (a.type === "skipped-rows") {
      var cost = FB.can("viewCosts");
      body += '<div class="section-title" style="margin-top:0">14 filas salteadas, por qué</div><div class="rows" style="margin:0"><div class="r"><span class="grow">Sin precio</span><b class="num" style="padding-right:10px">9</b></div><div class="r"><span class="grow">Código repetido en la lista</span><b class="num" style="padding-right:10px">3</b></div><div class="r"><span class="grow">En otra moneda</span><b class="num" style="padding-right:10px">2</b></div></div>' +
        '<div class="section-title" style="margin-top:0">Cada fila, con lo que traía</div><div class="kv">' +
        [["212", "BC-1180", "Bulón cabeza hexagonal 3/8 × 2\"", ""], ["213", "BC-1181", "Bulón cabeza hexagonal 3/8 × 2 1/2\"", ""], ["480", "BC-2210", "Arandela plana 1/2\"", "$ 1.250,00"], ["481", "BC-2210", "Arandela plana 1/2\" zincada", "$ 1.310,00"], ["902", "BC-7001", "Varilla roscada 1/4 × 1 m", "€ 3,20"]].map(function (r) {
          return '<div class="r"><span class="k">Fila ' + r[0] + " · " + r[1] + '</span><span class="v">' + esc(r[2]) + (cost ? '<span class="t-detail" style="margin-left:auto">' + (r[3] || "sin precio") + "</span>" : "") + "</span></div>";
        }).join("") + "</div>" + (cost ? "" : '<div class="t-detail">El precio lo ve quien tiene «Ver costos».</div>');
    } else if (a.type === "unissued") {
      body += '<div class="notice urgent">' + FB.icon("receipt", "icon") + '<span class="grow">Venta hecha con conexión: se reintentó 5 días y ARCA ya no acepta su fecha (02/12/2026). Se puede emitir con la de hoy.</span><button class="help-q" data-help="La de una venta hecha sin conexión no llega acá: si ARCA ya no acepta su fecha, sale sola con la del día." data-help-title="Con la fecha de hoy" aria-label="Y las hechas sin conexión">?</button></div>';
      if (a.state === "open" && FB.can("voidSales")) body += '<button class="btn btn-soft" data-a="issue-today" data-net>' + FB.icon("file-check", "icon-s") + "Emitir con la fecha de hoy</button>";
    } else if (a.type === "dup-customer") {
      body += '<div class="rows" style="margin:0"><div class="r"><span class="grow">Julián Sosa <span class="t-detail">· 3 ventas · al día</span></span></div><div class="r"><span class="grow">Julian Sosa <span class="t-detail">· alta rápida en el celular · 1 venta</span></span></div></div>';
      if (a.state === "open") body += '<button class="btn btn-soft" data-go="customer">' + FB.icon("git-merge", "icon-s") + "Unir los dos clientes</button>";
    } else if (a.type === "impossible-time") {
      body += '<div class="notice">' + FB.icon("clock-alert", "icon") + '<span class="grow">El reloj de la PC decía ayer 19:05, antes de su último contacto (ayer 19:30). Se anotó con la hora de llegada, hoy 8:02, y «hora no confirmada».</span></div>';
    } else if (a.type === "ai-80") {
      body += '<div class="card card-body stack"><div class="row-flex" style="gap:8px;align-items:baseline"><b class="t-number num" style="font-size:24px">US$ 16,10</b><span class="t-detail">de US$ 20 de tope</span></div><div class="meter"><b style="transform:scaleX(.805);background:var(--urgent)"></b></div><div class="t-detail">Lectores US$ 11,30 · Chat US$ 2,90 · Duplicados US$ 1,40 · Comprobantes US$ 0,50. Se cierra sola el mes que viene o al subir el tope.</div></div>';
    }
    if (a.state === "reviewed") body += '<div class="section-title" style="margin-top:0">La revisó</div><div class="card card-body stack"><div class="t-body">' + esc(a.by) + "</div>" + (a.note ? '<div class="notice">' + FB.icon("message-square-text", "icon") + '<span class="grow">' + esc(a.note) + "</span></div>" : '<div class="t-detail">Sin nota.</div>') + "</div>";
    if (a.state === "closed") body += '<div class="notice success">' + FB.icon("circle-check", "icon") + '<span class="grow">' + esc(a.closed) + "</span></div>";
    if (a.state === "open" && a.type !== "offline") {
      foot = '<button class="btn btn-dark btn-block lg" style="width:100%" data-a="review">' + FB.icon("circle-check", "icon-s") + "Marcar revisada</button>";
    }
    if (a.state === "reviewed") foot = '<button class="btn btn-soft btn-block lg" style="width:100%" data-a="reopen">' + FB.icon("rotate-ccw", "icon-s") + "Volver a abrir</button>";
    return { body: '<div class="stack-lg" style="padding-bottom:12px">' + body + "</div>", foot: foot };
  }
  function openDetail(id) {
    var a = byId(id); if (!a) return;
    var h = detailHtml(a);
    if (S.page) { S.page.body.innerHTML = h.body; S.page.foot.innerHTML = h.foot; FB.decorate(S.page.el); wireDetail(a); return; }
    S.pageId = id;
    S.page = FB.page({ title: "", back: "Anomalías", body: h.body, foot: h.foot, onClose: function () { S.page = null; S.pageId = null; } });
    wireDetail(a);
  }
  function wireDetail(a) {
    var el = S.page.el;
    // 06 · pantalla 2, en el celular: «Marcar revisada» abre una hoja corta con la nota y «Listo»; así la nota se ve al escribirla
    var rv = $('[data-a="review"]', el); if (rv) rv.addEventListener("click", function () {
      var sh = FB.sheet({ icon: "circle-check", title: "Marcar revisada", subtitle: esc(TYPES[a.type].name),
        body: '<div class="field"><label for="an-note">Nota <span class="optional">si querés</span></label><textarea class="textarea" id="an-note" rows="3" placeholder="Por ejemplo: lo hablé con quien vendió" style="min-height:96px"></textarea></div>',
        foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-ok>' + FB.icon("check", "icon-s") + "Listo</button>" });
      setTimeout(function () { var t = $("#an-note", sh.el); if (t) t.focus(); }, 320);
      $("[data-ok]", sh.el).addEventListener("click", function () {
        var note = $("#an-note", sh.el).value || "";
        a.state = "reviewed"; a.note = note.trim(); a.by = ME + ", hoy a las 11:47";
        sh.close("ok"); if (S.page) S.page.close(); render();
        FB.toast("Revisada: «" + esc(TYPES[a.type].name) + "»" + (a.note ? ", con la nota" : ""), { ok: true, undo: function () { a.state = "open"; render(); } });
      });
    });
    var ro = $('[data-a="reopen"]', el); if (ro) ro.addEventListener("click", function () { a.state = "open"; S.state = "open"; render(); openDetail(a.id); FB.toast("Volviste a abrir «" + esc(TYPES[a.type].name) + "»", { icon: "rotate-ccw" }); });
    var ob = $('[data-a="open-batch"]', el); if (ob) ob.addEventListener("click", function () { openBatch(a); });
    var hn = $('[data-a="hay-n"]', el); if (hn) hn.addEventListener("click", function () {
      FB.openStockAdjust({ desc: a.product, sectorName: "Pasillo 1 · Fijaciones", unit: "un.", stock: 0, anomaly: 2 }, "set", { only: "set",
        onSave: function (r) { a.state = "closed"; a.closed = "Se cerró sola: se ajustó el stock a " + r.n + " un."; render(); if (S.page) openDetail(a.id); },
        onUndo: function () { a.state = "open"; a.closed = null; render(); if (S.page) openDetail(a.id); } });
    });
    var it = $('[data-a="issue-today"]', el); if (it) it.addEventListener("click", function () {
      var d = FB.sheet({ icon: "receipt", title: "Emitir con la fecha de hoy", subtitle: "Venta 0003-00012381 · $ 54.000",
        body: '<p class="t-body" style="margin:0">La factura sale con fecha <b>08/12/2026</b>, no con la de la venta (02/12/2026), porque ARCA ya no acepta esa. La venta no cambia.</p>',
        foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-ok data-net>Emitir la factura</button>' });
      $("[data-ok]", d.el).addEventListener("click", function () { FB.busy(this, 1400, "Pidiendo la factura a ARCA…", function () { d.close("ok"); a.state = "closed"; a.closed = "Se cerró sola: la factura B 0003-00012502 se emitió hoy con la fecha del día."; render(); openDetail(a.id); FB.toast("ARCA emitió la factura B 0003-00012502", { ok: true }); }); });
    });
  }

  /* ---------- «Hecho sin conexión»: el envío (15 · pantalla 10) ---------- */
  function itemHtml(i) {
    var w = i.what;
    var status = i.decided === "seen" ? '<span class="pill success">' + FB.icon("eye", "icon-s") + "Visto · recuento del cierre que valió</span>" : i.decided === "ok" ? '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Aceptada · se aplicó</span>" : i.decided === "no" ? '<span class="pill error">' + FB.icon("circle-x", "icon-s") + "Rechazada</span>" : "";
    var actions = i.decided ? status : i.mine ? '<span class="t-detail">Lo hiciste vos: lo decide otra persona con «Revisar las anomalías».</span>'
      : '<button class="btn btn-soft" data-reject="' + i.id + '">' + FB.icon("x", "icon-s") + 'Rechazar</button>' + (i.closing ? '<button class="btn btn-dark" data-seen="' + i.id + '">' + FB.icon("eye", "icon-s") + "Visto</button>" : '<button class="btn btn-dark" data-accept="' + i.id + '">' + FB.icon("check", "icon-s") + "Aceptar</button>");
    return '<div class="card ob-item' + (i.decided ? " is-decided" : "") + '" data-item="' + i.id + '"><div class="ob-title"><b>' + w.kind + '</b><span class="t-detail num">' + w.time + '</span><b class="num" style="margin-left:auto">' + FB.money(w.total) + "</b></div>" +
      '<div class="ob-lines">' + w.lines.map(function (l) { return "<span>" + esc(l[0]) + ' <span class="t-detail">· ' + esc(l[1]) + "</span></span>"; }).join("") + (i.note ? '<span class="t-detail">' + esc(i.note) + "</span>" : "") + "</div>" +
      '<div class="ob-why">' + FB.icon("circle-alert", "icon-s") + "<span><b>Por qué no pasó:</b> " + (i.reason ? "«" + esc(i.reason) + "». " : "") + esc(i.why) + "</span></div>" +
      (i.sides ? '<div class="ob-sides">' + i.sides.map(function (s, k) { return '<div class="side' + (k ? " other" : "") + '"><div class="t-label">' + esc(s[0]) + '</div><div class="t-body">' + esc(s[1]) + "</div></div>"; }).join("") + "</div>" : "") +
      (i.failMsg ? '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "<span>" + esc(i.failMsg) + "</span></div>" : "") +
      '<div class="ob-act">' + actions + "</div></div>";
  }
  function openBatch(a) {
    var b = BATCHES[a.batch];
    var body = FB.h('<div class="stack"><div class="card card-body">' + batchFacts(b) + '</div><div class="quieter" style="display:flex;align-items:center;gap:6px">No se deshace <button class="help-q" data-help="Aceptar la aplica con la hora en que se hizo. Rechazar la deja sin efecto en los números; la mercadería salió y el dinero entró igual." data-help-title="Aceptar o rechazar" aria-label="Qué hace cada uno">?</button></div><div class="stack ob-list"></div></div>');
    var undecided = function () { return b.items.filter(function (i) { return !i.decided && !i.mine; }); };
    var d = FB.sheet({ size: "full", icon: "cloud-off", tone: "urgent", title: "Hecho sin conexión", subtitle: b.items.length + (b.items.length === 1 ? " cosa" : " cosas") + " de " + esc(b.person), body: body,
      foot: '<button class="btn btn-soft" data-all="no"></button><button class="btn btn-primary" data-all="ok"></button>' });
    function paint() {
      $(".ob-list", d.el).innerHTML = b.items.map(itemHtml).join("");
      FB.decorate(d.el);
      var n = undecided().length, ra = $('[data-all="no"]', d.el), aa = $('[data-all="ok"]', d.el);
      ra.innerHTML = "Rechazar las " + n; aa.innerHTML = FB.icon("check", "icon-s") + "Aceptar las " + n;
      d.foot.hidden = n < 2;
      if (!n && !b.items.some(function (i) { return i.mine && !i.decided; })) {
        a.state = "closed"; a.closed = "Se cerró sola: todo el envío quedó decidido (" + b.items.filter(function (i) { return i.decided === "ok"; }).length + " aceptadas, " + b.items.filter(function (i) { return i.decided === "no"; }).length + " rechazadas" + (b.items.some(function (i) { return i.decided === "seen"; }) ? ", 1 vista" : "") + ").";
        setTimeout(function () { d.close("done"); render(); if (S.page) openDetail(a.id); FB.toast("«Hecho sin conexión» de " + esc(b.person) + " quedó decidido y se cerró", { ok: true }); }, 700);
      }
    }
    function decide(ids, how) {
      ids.forEach(function (id) {
        var i = b.items.filter(function (x) { return x.id === id; })[0];
        if (how === "ok" && i.failAccept) { i.failMsg = "No se pudo aplicar: la venta que corregía se anuló mientras tanto. Rechazala o volvé a cargar lo que haga falta."; return; }
        i.decided = how; i.failMsg = null;
      });
      paint(); render(); if (S.page) openDetail(a.id);
      if (ids.length === 1) { var row = $('[data-item="' + ids[0] + '"]', d.el); if (row) row.classList.add("flash-ok"); }
      FB.vibrate && FB.vibrate(12);
    }
    function confirmReject(ids) {
      var items = b.items.filter(function (i) { return ids.indexOf(i.id) >= 0; });
      var total = items.reduce(function (s, i) { return s + i.what.total; }, 0), one = items.length === 1;
      var c = FB.sheet({ icon: "circle-x", tone: "error", title: one ? "Rechazar " + items[0].what.kind.toLowerCase() + " de las " + items[0].what.time : "Rechazar las " + items.length,
        body: '<div class="stack"><p class="t-body" style="margin:0">' + (one ? "Queda" : "Quedan") + " sin efecto en los números, por " + FB.money(total) + ". " + (items.some(function (i) { return i.closing; }) ? "No cuenta como cierre, y lo que se sacó del cajón queda como diferencia de caja. " : "La mercadería que salió se descuenta del stock y el dinero que entró queda como diferencia de caja. ") + esc(b.person) + ' lo ve la próxima vez que abra la aplicación.</p><div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow">No se deshace: lo rechazado se vuelve a cargar a mano.</span></div></div>',
        foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-ok>' + (one ? "Rechazar" : "Rechazar las " + items.length) + "</button>" });
      $("[data-ok]", c.el).addEventListener("click", function () { c.close("ok"); decide(ids, "no"); });
    }
    d.el.addEventListener("click", function (e) {
      var ac = e.target.closest("[data-accept]"), rj = e.target.closest("[data-reject]"), sn = e.target.closest("[data-seen]");
      if (sn) decide([sn.dataset.seen], "seen");
      if (ac) decide([ac.dataset.accept], "ok");
      if (rj) confirmReject([rj.dataset.reject]);
    });
    $('[data-all="ok"]', d.el).addEventListener("click", function () { decide(undecided().filter(function (i) { return !i.closing; }).map(function (i) { return i.id; }), "ok"); });
    $('[data-all="no"]', d.el).addEventListener("click", function () { confirmReject(undecided().map(function (i) { return i.id; })); });
    paint();
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; main = $(".screen") || main; $$ = FB.$$;
    main.addEventListener("click", function (e) {
      var st = e.target.closest("[data-st]"); if (st) { S.state = st.dataset.st; render(); return; }
      if (e.target.closest("[data-type]")) { pickType(); return; }
      if (e.target.closest("[data-clear]")) { S.chapter = ""; S.type = ""; render(); return; }
      var r = e.target.closest("[data-id]"); if (r) openDetail(r.dataset.id);
    });
    render();
    if (q0.get("batch")) { var a = LIST.filter(function (x) { return x.batch === q0.get("batch"); })[0]; if (a) { openDetail(a.id); setTimeout(function () { openBatch(a); }, 350); } }
    else if (q0.get("an")) openDetail(q0.get("an"));
    FB.addState({ id: "anom", label: "Anomalías", value: q0.get("batch") ? "batch-" + q0.get("batch") : mode, options: [["normal", "Con anomalías abiertas"], ["empty", "Nada para revisar"], ["batch-b1", "«Hecho sin conexión»: ventas de una baja"], ["batch-b2", "«Hecho sin conexión»: un choque"], ["batch-b4", "«Hecho sin conexión»: sesión cortada"], ["batch-b5", "«Hecho sin conexión»: pasado el tope de horas"], ["batch-b6", "«Hecho sin conexión»: un cierre de caja que chocó"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.delete("batch"); u.searchParams.delete("anom"); if (v.indexOf("batch-") === 0) u.searchParams.set("batch", v.slice(6)); else u.searchParams.set("anom", v); location.href = u.toString(); } });
  });
})();
