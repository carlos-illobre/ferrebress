/* Quién hizo qué (05), en el celular: una copia de ../../desktop/audit-log/audit-data.js, para que las dos
   versiones muestren lo mismo. Las acciones de la maqueta, de hoy y de los seis días anteriores.
   Las usan la lista (audit-log.js) y la cinta (../audit-tape/audit-tape.js). Datos de mentira,
   con los textos que escribe cada capítulo (05 · R2.1) y un ícono por tipo de acción (R4.10). */
(function () {
  "use strict";

  /* Hoy es martes 8 de diciembre; la hora del negocio, 11:47. */
  var TODAY = { y: 2026, m: 12, d: 8, dow: 2 };
  var NOW = 11 * 60 + 47;
  var DOW = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function dayInfo(off) {
    var date = new Date(TODAY.y, TODAY.m - 1, TODAY.d + off);
    return { off: off, d: date.getDate(), m: date.getMonth() + 1, dow: date.getDay(),
      short: DOW[date.getDay()].slice(0, 3).replace("mié", "mié").replace(/^./, function (c) { return c.toUpperCase(); }),
      long: DOW[date.getDay()] + " " + date.getDate() + " de " + MONTHS[date.getMonth()],
      label: off === 0 ? "Hoy" : off === -1 ? "Ayer" : DOW[date.getDay()].replace(/^./, function (c) { return c.toUpperCase(); }) + " " + date.getDate() };
  }

  /* Las personas (02): con el nombre de hoy; las de baja y la borrada siguen en los filtros (R4.5). */
  var PEOPLE = {
    lucia: { name: "Lucía Ferreyra", role: "Administrador", email: "lucia.f@ejemplo.com" },
    tomas: { name: "Tomás Rivas", role: "Vendedor", email: "tomas.r@ejemplo.com" },
    marcos: { name: "Marcos Paz", role: "Encargado", email: "marcos.p@ejemplo.com", was: "Marcos" },
    martin: { name: "Martín Ledesma", role: "Depósito", email: "martin.l@ejemplo.com" },
    carla: { name: "Carla Gómez", role: "Vendedor", email: "carla.g@ejemplo.com", off: true },
    sofia: { name: "Sofía Ibarra", role: "Vendedor", deleted: true },
    system: { name: "El sistema", system: true },
    anon: { name: "Alguien sin entrar", anon: true }
  };

  /* Los tipos de acción: grupo (05 · R2.1), ícono propio (R4.10) y color (R4.4). */
  var TYPES = {
    "sign-in": { name: "Entró", group: "Entrar", icon: "log-in" },
    "sign-in-fp": { name: "Entró con la huella", group: "Entrar", icon: "fingerprint" },
    "session-expired": { name: "Venció una sesión", group: "Entrar", icon: "hourglass" },
    "reject-email": { name: "Correo no autorizado", group: "Rechazos", icon: "shield-x", tone: "amber" },
    "reject-perm": { name: "Pedido sin permiso", group: "Rechazos", icon: "ban", tone: "amber" },
    "reject-code": { name: "Código vencido", group: "Rechazos", icon: "timer", tone: "amber" },
    "open-audit": { name: "Abrió Quién hizo qué", group: "Usuarios", icon: "eye" },
    "authorize": { name: "Autorizó a una persona", group: "Usuarios", icon: "user-plus" },
    "rename": { name: "Cambió un nombre", group: "Usuarios", icon: "pen-line" },
    "deactivate": { name: "Dio de baja a una persona", group: "Usuarios", icon: "user-x", tone: "red" },
    "close-sessions": { name: "Cerró las sesiones de otro", group: "Usuarios", icon: "door-open", tone: "red" },
    "cut-phone": { name: "Cortó un celular perdido", group: "Usuarios", icon: "smartphone", tone: "red" },
    "give-role": { name: "Dio un rol", group: "Roles", icon: "user-check" },
    "role-perms": { name: "Cambió los permisos de un rol", group: "Roles", icon: "user-cog" },
    "delete-role": { name: "Borró un rol", group: "Roles", icon: "trash-2", tone: "red" },
    "offline-sign-in": { name: "Entrada sin conexión sin confirmar", group: "Sin conexión", icon: "cloud-off", tone: "amber" },
    "setting": { name: "Cambió un ajuste", group: "Administración", icon: "sliders-horizontal" },
    "anomaly-reviewed": { name: "Revisó una anomalía", group: "Administración", icon: "badge-check" },
    "list-apply": { name: "Aplicó una lista", group: "Catálogo", icon: "file-spreadsheet" },
    "price-change": { name: "Cambió un precio", group: "Catálogo", icon: "tags" },
    "merge-products": { name: "Unió dos productos", group: "Catálogo", icon: "git-merge" },
    "sale": { name: "Cobró una venta", group: "Vender", icon: "shopping-cart" },
    "sale-void": { name: "Anuló una venta", group: "Vender", icon: "file-x", tone: "red" },
    "quote": { name: "Guardó un presupuesto", group: "Vender", icon: "file-text" },
    "stock-adjust": { name: "Ajustó el stock", group: "Depósito", icon: "package-check" },
    "receive": { name: "Recibió mercadería", group: "Compras", icon: "truck" },
    "customer-edit": { name: "Cambió los datos de un cliente", group: "Clientes", icon: "user-round" },
    "cash-out": { name: "Retiró de la caja", group: "Caja", icon: "banknote" },
    "ticket": { name: "Mandó un aviso", group: "Mejoras y errores", icon: "message-circle" },
    "process-publish": { name: "Publicó un proceso", group: "Procesos", icon: "workflow" },
    "ai-query": { name: "Consultó", group: "Negocio", icon: "search" }
  };
  var GROUPS = ["Entrar", "Usuarios", "Roles", "Sin conexión", "Rechazos", "Administración", "Catálogo", "Vender", "Depósito", "Compras", "Clientes", "Caja", "Negocio", "Mejoras y errores", "Procesos"];

  var PC = { kind: "Computadora", name: "PC del mostrador", browser: "Chrome 131 en Windows", ip: "181.47.12.90" };
  var PHONE = { kind: "Celular", name: "Moto G54 del mostrador", browser: "Chrome 131 en Android", ip: "181.47.12.90" };
  var PHONE2 = { kind: "Celular", name: "Samsung A15 de Martín", browser: "Chrome 131 en Android", ip: "190.18.204.33" };
  var OFFICE = { kind: "Computadora", name: "Notebook de la oficina", browser: "Edge 131 en Windows", ip: "181.47.12.90" };
  var UNKNOWN = { kind: "Computadora", name: "", browser: "Firefox 133 en Linux", ip: "45.162.77.18" };

  function T(hm) { var p = hm.split(":"); return +p[0] * 60 + +p[1]; }

  /* Hoy, a mano: 50 acciones (tres vía IA, 05 · R7.3), de la más vieja a la más nueva. */
  var today = [
    ["8:02", "sign-in", "lucia", null, "Entró con Google", PC],
    ["8:05", "open-audit", "lucia", null, "Abrió Quién hizo qué", PC],
    ["8:11", "sign-in-fp", "tomas", null, "Entró con la huella", PHONE],
    ["8:14", "sign-in", "tomas", null, "Entró con Google", PC],
    ["8:20", "list-apply", "marcos", null, "Aplicó la lista de Bulonera Centro del 05/12: 1.214 costos cambiaron, 12 productos nuevos", OFFICE, { obj: "Lista de Bulonera Centro", changes: [["Productos que cambiaron", "—", "1.214"], ["Productos nuevos", "—", "12"], ["Dados de baja", "—", "3"]] }],
    ["8:26", "sale", "tomas", null, "Cobró una venta de $ 27.000 en efectivo", PC, { obj: "Venta 0003-00012449" }],
    ["8:31", "reject-email", "anon", null, "Intento de entrar con un correo que no está autorizado", UNKNOWN, { email: "ventas.ferreteria@ejemplo.net", why: "El correo no está autorizado" }],
    ["8:33", "reject-email", "anon", null, "Intento de entrar con un correo que no está autorizado", UNKNOWN, { email: "ventas.ferreteria@ejemplo.net", why: "El correo no está autorizado" }],
    ["8:40", "sale", "tomas", null, "Cobró una venta de $ 6.000 con Débito", PC, { obj: "Venta 0003-00012450" }],
    ["8:47", "authorize", "lucia", "martin", "Autorizó a Martín Ledesma a entrar", PC, { changes: [["Correo", "—", "martin.l@ejemplo.com"], ["Roles", "—", "Depósito"]] }],
    ["8:49", "give-role", "lucia", "martin", "Le dio el rol Depósito a Martín Ledesma", PC, { obj: "Rol Depósito", changes: [["Roles", "—", "Depósito"]] }],
    ["8:55", "sign-in-fp", "martin", null, "Entró con la huella", PHONE2],
    ["9:02", "stock-adjust", "martin", null, "Ajustó el stock de «Tarugos nylon S8 con tope × 100»: Hay 3", PHONE2, { obj: "Tarugos nylon S8 con tope × 100", changes: [["Stock", "9 un.", "3 un."], ["Motivo", "—", "Conteo del pasillo 1"]] }],
    ["9:12", "sale", "tomas", null, "Cobró una venta de $ 101.000 con Transferencia", PC, { obj: "Venta 0003-00012451" }],
    ["9:20", "reject-perm", "tomas", null, "Quiso hacer un descuento del 15 % sin «Hacer descuentos sobre el tope»", PC, { why: "Le falta «Hacer descuentos sobre el tope»" }],
    ["9:24", "sale", "tomas", null, "Cobró una venta de $ 18.000 en efectivo", PC, { obj: "Venta 0003-00012452" }],
    ["9:31", "role-perms", "lucia", null, "Cambió los permisos del rol Encargado", PC, { obj: "Rol Encargado", changes: [["Permisos agregados", "—", "Ajustar stock · Recibir mercadería"], ["Permisos sacados", "Anular ventas", "—"]] }],
    ["9:38", "customer-edit", "tomas", null, "Cambió los datos de un cliente: Ramón Quiroga", PC, { obj: "Cliente Ramón Quiroga", personal: ["Teléfono", "Domicilio"] }],
    ["9:44", "receive", "martin", null, "Recibió mercadería de Bulonera Centro: 14 renglones", PHONE2, { obj: "Remito 0001-00045821", changes: [["Renglones", "—", "14"], ["Total del comprobante", "—", "$ 412.530,40"]] }],
    ["9:51", "sale", "tomas", null, "Cobró una venta de $ 9.000 con QR", PC, { obj: "Venta 0003-00012453" }],
    ["9:58", "close-sessions", "lucia", "carla", "Cerró las sesiones de Carla Gómez", PC, { changes: [["Sesiones abiertas", "2", "0"]] }],
    ["9:59", "deactivate", "lucia", "carla", "Dio de baja a Carla Gómez", PC, { changes: [["Estado", "Activa", "Dada de baja"]] }],
    ["10:04", "sale", "tomas", null, "Cobró una venta de $ 42.000 con Crédito en 3 cuotas", PC, { obj: "Venta 0003-00012454" }],
    ["10:15", "sale", "martin", null, "Cobró una venta de $ 11.000 en efectivo", PHONE2, { obj: "Venta 0007-00000218", offline: { done: "10:15", arrived: "11:40" } }],
    ["10:18", "price-change", "marcos", null, "Cambió el margen de «Martillo carpintero 27 mm»: 50 % → 60 %", OFFICE, { obj: "Martillo carpintero 27 mm mango de fibra", changes: [["Margen", "50 %", "60 %"], ["Precio", "$ 23.000", "$ 24.000"]] }],
    ["10:22", "cut-phone", "lucia", "carla", "Cortó el celular perdido de Carla Gómez", PC, { obj: "Celular Redmi 12 de Carla", changes: [["Vínculo", "Activo", "Cortado"]] }],
    ["10:26", "give-role", "marcos", "martin", "Le dio el rol Vendedor a Martín Ledesma", OFFICE, { obj: "Rol Vendedor", changes: [["Roles", "Depósito", "Depósito · Vendedor"]] }],
    ["10:31", "sale", "tomas", null, "Cobró una venta de $ 7.000 en efectivo", PC, { obj: "Venta 0003-00012455" }],
    ["10:36", "merge-products", "marcos", null, "Unió «Cinta métrica 5 m» con «Cinta metrica 5mts Stanley»", OFFICE, { obj: "Cinta métrica 5 m", changes: [["Productos", "2", "1"], ["Stock", "3 un. + 2 un.", "5 un."]] }],
    ["10:44", "offline-sign-in", "martin", null, "Entró sin conexión y el servidor no pudo confirmarlo", PHONE2, { why: "La huella del celular no figura en la última copia de permisos", offline: { done: "10:12", arrived: "11:40" } }],
    ["10:41", "ai-query", "lucia", null, "Consultó las ventas de la semana, por medio de pago", OFFICE, { obj: "Ventas del 1 al 7 de diciembre", ai: "Claude" }],
    ["10:46", "quote", "lucia", null, "Guardó un presupuesto de $ 96.000 para Taller Los Hornos", OFFICE, { obj: "Presupuesto 411", ai: "Claude" }],
    ["10:49", "quote", "tomas", null, "Guardó un presupuesto de $ 238.000 para Obras del Oeste SRL", PC, { obj: "Presupuesto 412" }],
    ["10:55", "sale-void", "lucia", null, "Anuló la venta de las 9:24 ($ 18.000)", PC, { obj: "Venta 0003-00012452", changes: [["Estado", "Cobrada", "Anulada"], ["Motivo", "—", "Se cobró dos veces"]] }],
    ["10:58", "cash-out", "lucia", null, "Retiró $ 20.000 de la caja: pago del flete", PC, { obj: "Caja del mostrador", changes: [["Efectivo en la caja", "$ 154.000", "$ 134.000"]] }],
    ["11:02", "setting", "lucia", null, "Cambió los días del vínculo: 30 → 15", PC, { obj: "Administración · Días del vínculo", changes: [["Días del vínculo", "30 días", "15 días"]] }],
    ["11:05", "sale", "tomas", null, "Cobró una venta de $ 24.000 con Débito", PC, { obj: "Venta 0003-00012456" }],
    ["11:09", "reject-code", "anon", null, "Intento de vincular un celular con un código vencido", UNKNOWN, { why: "El código venció hace 4 minutos" }],
    ["11:12", "rename", "lucia", "marcos", "Le cambió el nombre a Marcos: Marcos → Marcos Paz", PC, { changes: [["Nombre", "Marcos", "Marcos Paz"]] }],
    ["11:15", "anomaly-reviewed", "lucia", null, "Marcó revisada la anomalía «Filas salteadas» de Bulonera Centro", PC, { obj: "Anomalía 88", changes: [["Estado", "Abierta", "Revisada"], ["Nota", "—", "Son los renglones de título de cada marca"]] }],
    ["11:19", "sale", "tomas", null, "Cobró una venta de $ 3.000 en efectivo", PC, { obj: "Venta 0003-00012457" }],
    ["11:24", "ticket", "tomas", null, "Mandó el aviso N.º 127: «Algo anda mal»", PC, { obj: "Aviso 127" }],
    ["11:28", "session-expired", "system", "tomas", "Venció la sesión de Tomás Rivas por 60 minutos sin uso", PHONE, { obj: "Sesión del Moto G54" }],
    ["11:31", "process-publish", "lucia", null, "Publicó el proceso «Cerrar la caja»", PC, { obj: "Proceso «Cerrar la caja»", changes: [["Pasos", "9", "11"]] }],
    ["11:34", "sale", "tomas", null, "Cobró una venta de $ 56.000 con Transferencia", PC, { obj: "Venta 0003-00012458" }],
    ["11:36", "reject-perm", "tomas", null, "Quiso consultar los costos de Bulonera Centro sin «Ver costos»", PC, { why: "Le falta «Ver costos»", ai: "Claude" }],
    ["11:38", "reject-perm", "martin", null, "Quiso ver los costos de una lista sin «Ver costos»", PHONE2, { why: "Le falta «Ver costos»" }],
    ["11:40", "sale", "martin", null, "Cobró una venta de $ 4.000 en efectivo", PHONE2, { obj: "Venta 0007-00000219", offline: { done: "10:31", arrived: "11:40", unconfirmed: true } }],
    ["11:43", "sale", "tomas", null, "Cobró una venta de $ 15.000 con Débito", PC, { obj: "Venta 0003-00012459" }],
    ["11:45", "open-audit", "lucia", null, "Abrió Quién hizo qué", PC]
  ];

  /* Las que entran solas con «Actualizar solo» (R4.6): de a una, cada tanto. */
  var incoming = [
    ["11:48", "sale", "tomas", null, "Cobró una venta de $ 12.000 en efectivo", PC, { obj: "Venta 0003-00012460" }],
    ["11:49", "stock-adjust", "martin", null, "Ajustó el stock de «Lámpara LED 12 W luz fría»: Hay 58", PHONE2, { obj: "Lámpara LED 12 W luz fría", changes: [["Stock", "60 un.", "58 un."]] }],
    ["11:51", "reject-perm", "tomas", null, "Quiso abrir la caja sin «Ver los números del negocio»", PC, { why: "Le falta «Ver los números del negocio»" }],
    ["11:52", "sale", "tomas", null, "Cobró una venta de $ 31.000 con QR", PC, { obj: "Venta 0003-00012461" }],
    ["11:54", "quote", "tomas", null, "Guardó un presupuesto de $ 64.000 para Taller Los Hornos", PC, { obj: "Presupuesto 413" }]
  ];

  var seq = 0;
  function make(row, off) {
    var x = row[6] || {};
    var a = { id: "a" + (++seq), off: off, t: T(row[0]), hm: row[0], type: row[1], by: row[2], to: row[3], text: row[4], dev: row[5],
      obj: x.obj || null, changes: x.changes || null, personal: x.personal || null, email: x.email || null, why: x.why || null, offline: x.offline || null, ai: x.ai || null };
    a.tone = TYPES[a.type].tone || null;
    return a;
  }

  /* Los días anteriores: armados con una semilla, para que siempre den lo mismo. */
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var FILL = [
    ["sale", "tomas", null, function () { return "Cobró una venta de " + FB_money(1000 * (3 + Math.floor(rnd() * 60))) + " en efectivo"; }, PC],
    ["sale", "carla", null, function () { return "Cobró una venta de " + FB_money(1000 * (3 + Math.floor(rnd() * 40))) + " con Débito"; }, PC],
    ["sale", "tomas", null, function () { return "Cobró una venta de " + FB_money(1000 * (5 + Math.floor(rnd() * 90))) + " con Transferencia"; }, PC],
    ["sign-in", "lucia", null, function () { return "Entró con Google"; }, PC],
    ["sign-in-fp", "tomas", null, function () { return "Entró con la huella"; }, PHONE],
    ["stock-adjust", "marcos", null, function () { return "Ajustó el stock de «Mecha acero rápido HSS 8 mm»: Hay " + (20 + Math.floor(rnd() * 20)); }, OFFICE],
    ["price-change", "marcos", null, function () { return "Cambió el margen de «Pinza universal 8\"»: 55 % → 60 %"; }, OFFICE],
    ["receive", "marcos", null, function () { return "Recibió mercadería de Pinturería Sur: " + (3 + Math.floor(rnd() * 10)) + " renglones"; }, OFFICE],
    ["reject-perm", "carla", null, function () { return "Quiso anular una venta sin «Anular ventas»"; }, PC],
    ["give-role", "lucia", "carla", function () { return "Le dio el rol Vendedor a Carla Gómez"; }, PC],
    ["rename", "lucia", "sofia", function () { return "Le cambió el nombre a Sofía: Sofi → Sofía Ibarra"; }, PC],
    ["cash-out", "lucia", null, function () { return "Retiró $ 30.000 de la caja: cambio para el lunes"; }, PC],
    ["setting", "lucia", null, function () { return "Cambió el tope de descuento: 10 % → 12 %"; }, PC],
    ["delete-role", "lucia", null, function () { return "Borró el rol «Temporada»"; }, PC],
    ["reject-email", "anon", null, function () { return "Intento de entrar con un correo que no está autorizado"; }, UNKNOWN],
    ["session-expired", "system", "tomas", function () { return "Venció la sesión de Tomás Rivas por 8 horas desde que entró"; }, PHONE],
    ["sale", "sofia", null, function () { return "Cobró una venta de " + FB_money(1000 * (4 + Math.floor(rnd() * 30))) + " en efectivo"; }, PC]
  ];
  function FB_money(n) { return "$ " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  var COUNTS = { "-1": 63, "-2": 58, "-3": 21, "-4": 0, "-5": 71, "-6": 66 };
  var all = [];
  [-6, -5, -4, -3, -2, -1].forEach(function (off) {
    var n = COUNTS[off], list = [];
    for (var i = 0; i < n; i++) {
      var f = FILL[Math.floor(rnd() * FILL.length)];
      if (off >= -2 && f[1] === "sofia") f = FILL[0];             // Sofía se borró hace tres días
      var mins = 8 * 60 + Math.floor(rnd() * (11 * 60));
      var hm = Math.floor(mins / 60) + ":" + ("0" + mins % 60).slice(-2);
      var ex = {};
      if (f[0] === "reject-email") ex = { email: "compras.ferre@ejemplo.org", why: "El correo no está autorizado" };
      if (f[0] === "reject-perm") ex = { why: "Le falta «Anular ventas»" };
      if (f[0] === "setting") ex = { obj: "Administración · Tope de descuento", changes: [["Tope de descuento", "10 %", "12 %"]] };
      list.push([hm, f[0], f[1], f[2], f[3](), f[4], ex]);
    }
    list.sort(function (a, b) { return T(a[0]) - T(b[0]); });
    list.forEach(function (r) { var a = make(r, off); if (off <= -2 && a.by === "marcos") a.byWas = "Marcos"; if (a.to === "marcos" && off <= -2) a.toWas = "Marcos"; all.push(a); });
  });
  today.forEach(function (r) { all.push(make(r, 0)); });
  /* Antes de las 11:12, Marcos todavía se llamaba «Marcos» (E07). */
  all.forEach(function (a) {
    if (a.off < 0 || a.t < T("11:12")) { if (a.by === "marcos") a.byWas = "Marcos"; if (a.to === "marcos") a.toWas = "Marcos"; }
  });

  window.AUDIT = {
    TODAY: TODAY, NOW: NOW, PEOPLE: PEOPLE, TYPES: TYPES, GROUPS: GROUPS, all: all, dayInfo: dayInfo,
    nextIncoming: function () { var r = incoming.shift(); return r ? make(r, 0) : null; },
    hm: function (t) { return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2); },
    /* El nombre de entonces, con «(hoy: …)» si cambió (05 · R2.3). */
    nameOf: function (id, was) {
      var p = PEOPLE[id]; if (!p) return id;
      var base = was && was !== p.name ? was + " (hoy: " + p.name + ")" : p.name;
      return base;
    }
  };
})();
