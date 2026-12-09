/* Versión 2 · Bloque A · Lo que comparten las pantallas de personas, configuración y avisos (02, 04, 05, 12, 15),
   en la computadora y en el celular: los datos de ejemplo (personas, sesiones, celulares con huella, roles y
   permisos, Quién hizo qué, avisos y errores), las pestañas de Usuarios y de Mejoras y errores, el formato de la
   hora elegido en Configuración y «Confirmá que sos vos» (02 · R3.8). Se carga después de kit.js: window.FB2A. */
(function () {
  "use strict";
  var S = FB2.S, DEV = FB2.device, icon = FB2.icon, esc = FB2.esc;

  /* Las pantallas del bloque A ya se abren entre sí aunque todavía no estén en ready.js */
  var MINE = ["users", "roles", "audit-log", "audit-tape", "device-settings", "tickets", "ticket", "all-tickets", "unreported-errors"].concat(DEV === "phone" ? ["install-prompt"] : []);
  window.FB2_READY = window.FB2_READY || [];
  MINE.forEach(function (id) { if (window.FB2_READY.indexOf(id) < 0) window.FB2_READY.push(id); });

  /* Los permisos que el kit no le saca al Vendedor y que, por las reglas, no tiene (02 · R7.4, 12 · R1.3, 15 · R1.2) */
  var SELLER_ALSO_LACKS = ["Ver quién hizo qué", "Atender mejoras y errores", "Trabajar sin conexión", "Administrar personas", "Cortar sesiones y huellas"];
  function can(p) { if (S.who === "admin") return true; return FB2.can(p) && SELLER_ALSO_LACKS.indexOf(p) < 0; }

  /* ---------------- La hora, como la eligió la persona en Configuración (04 · R3) ---------------- */
  function hour12() { try { return localStorage.getItem("fb2-hour") === "12"; } catch (e) { return false; } }
  function t(hm) {   // "14:30" → "14:30" o "2:30 p. m."
    if (!hour12() || !/^\d{1,2}:\d{2}$/.test(hm)) return hm;
    var p = hm.split(":"), h = +p[0], ap = h >= 12 ? "p. m." : "a. m."; h = h % 12 || 12; return h + ":" + p[1] + " " + ap;
  }
  function tx(s) { return String(s).replace(/\b(\d{1,2}:\d{2})\b/g, function (m) { return t(m); }); }

  /* ---------------- Las personas (02 · R3) ---------------- */
  var ME = S.who === "admin" ? "lf" : "mp";
  var PEOPLE = [
    { id: "lf", name: "Lucía Ferreyra", initials: "LF", email: "lucia.ferreyra@gmail.com", roles: ["admin"], last: "Hoy 8:12", tone: 1 },
    { id: "hb", name: "Héctor Bustos", initials: "HB", email: "hector.bustos@ferrebress.com.ar", roles: ["super"], last: "Ayer 19:40", tone: 2, owner: true },
    { id: "an", name: "Ana Núñez", initials: "AN", email: "ana.nunez@gmail.com", roles: ["seller", "deposit"], last: "Hace 3 días", tone: 3 },
    { id: "cs", name: "Carla Sosa", initials: "CS", email: "carlasosa.ferre@gmail.com", roles: ["seller"], last: null, tone: 4, google: null },
    { id: "mp", name: "Marcos Paz", initials: "MP", email: "marcos.paz@gmail.com", roles: ["seller"], last: "Hoy 8:05", tone: 5 },
    { id: "tr", name: "Tomás Rivas", initials: "TR", email: "tomas.rivas@gmail.com", roles: ["deposit"], last: "Hoy 7:58", tone: 6 },
    { id: "jg", name: "Julián Gómez", initials: "JG", email: "julian.gomez@gmail.com", roles: ["seller"], last: "Hace 2 meses", tone: 7, inactive: true }
  ];
  var BY = {}; PEOPLE.forEach(function (p) { BY[p.id] = p; });
  BY[ME].me = true;
  /* Las sesiones y los celulares con huella de cada una (02 · R5); los del dispositivo en uso no figuran */
  var THIS_DEVICE = DEV === "desktop" ? "Compu del mostrador" : "Moto G54 del mostrador";
  var SESSIONS = {
    lf: [{ id: "s1", device: "Moto G54 del mostrador", kind: "phone", browser: "Chrome en Android", how: "Huella", since: "Hoy 8:10", used: "Hace 2 minutos" },
      { id: "s2", device: "Compu del mostrador", kind: "desktop", browser: "Chrome en Windows", how: "Google", since: "Hoy 8:12", used: "Ahora" },
      { id: "s3", device: "Notebook del depósito", kind: "desktop", browser: "Edge en Windows", how: "Código QR", since: "Hoy 9:30", used: "Hace 40 minutos", via: "Moto G54 del mostrador" },
      { id: "s4", device: "Chrome en Windows", kind: "desktop", browser: "Chrome en Windows", how: "Google", since: "Ayer 21:14", used: "Ayer 22:02" }],
    hb: [{ id: "s5", device: "Pixel 7 de Héctor", kind: "phone", browser: "Chrome en Android", how: "Huella", since: "Ayer 19:40", used: "Ayer 20:15" },
      { id: "s6", device: "Chrome en macOS", kind: "desktop", browser: "Chrome en macOS", how: "Google", since: "Lunes 10:02", used: "Ayer 18:30" }],
    an: [{ id: "s7", device: "Notebook del depósito", kind: "desktop", browser: "Edge en Windows", how: "Google", since: "Hace 3 días", used: "Hace 3 días" }],
    mp: [{ id: "s8", device: "Samsung A15 de Marcos", kind: "phone", browser: "Chrome en Android", how: "Huella", since: "Hoy 8:05", used: "Hace 1 minuto" },
      { id: "s9", device: "Compu del mostrador", kind: "desktop", browser: "Chrome en Windows", how: "Código QR", since: "Hoy 8:20", used: "Hace 6 minutos", via: "Samsung A15 de Marcos" }],
    tr: [{ id: "s10", device: "Redmi 12 de Tomás", kind: "phone", browser: "Chrome en Android", how: "Sin conexión", since: "Hoy 7:58", used: "Hace 12 minutos" }],
    cs: [], jg: []
  };
  var PHONES = {
    lf: [{ id: "f1", device: "Moto G54 del mostrador", browser: "Chrome en Android", linked: "12/10/2026", used: "Hace 2 minutos", ow: true }],
    hb: [{ id: "f2", device: "Pixel 7 de Héctor", browser: "Chrome en Android", linked: "3/9/2026", used: "Ayer 20:15" }],
    an: [{ id: "f3", device: "Moto E13 de Ana", browser: "Chrome en Android", linked: "20/11/2026", used: "Hace 3 días" }],
    mp: [{ id: "f4", device: "Samsung A15 de Marcos", browser: "Chrome en Android", linked: "2/10/2026", used: "Hace 1 minuto", ow: true }],
    tr: [{ id: "f5", device: "Redmi 12 de Tomás", browser: "Chrome en Android", linked: "15/10/2026", used: "Hace 12 minutos", ow: true }],
    cs: [], jg: []
  };

  /* ---------------- Los permisos (02 · R7.1), por grupo, con lo que deja hacer ---------------- */
  var GROUPS = [
    { id: "users", name: "Usuarios", icon: "people-team", desc: "Las personas, sus sesiones y los roles", perms: [
      ["Ver las personas", "Abrir Usuarios: la lista y la tarjeta de cada persona, con sus sesiones y sus celulares", "people"],
      ["Administrar personas", "Cambiar el nombre y el correo, borrar, dar de baja y de alta; autorizar, junto con «Administrar roles»", "person-add"],
      ["Cortar sesiones y huellas", "Cerrar sesiones, quitar celulares con huella y «Se perdió un celular»", "phone-dismiss"],
      ["Administrar roles", "Abrir Roles, armar los roles y darlos o sacarlos", "lock-closed"],
      ["Ver quién hizo qué", "Ver todo lo que hizo cada persona, sin huecos", "history"]] },
    { id: "sell", name: "Vender", icon: "cart", desc: "El mostrador, las ventas y las devoluciones", perms: [
      ["Vender", "Armar una venta y cobrarla", "cart"], ["Poner precio a mano", "Cambiar el precio de un renglón al vender", "edit"],
      ["Hacer descuentos sobre el tope", "Pasar el descuento que fija Administración", "tag"], ["Vender en cuenta corriente", "Cobrar a la cuenta de un cliente", "receipt-money"],
      ["Vender sobre el límite", "Pasarse del límite de la cuenta de un cliente", "warning"], ["Ver las ventas del día", "Ver lo vendido hoy por todos", "receipt"],
      ["Ver ventas de otros días", "Buscar ventas pasadas", "calendar"], ["Anular ventas del día", "Anular una venta de hoy", "dismiss-circle"],
      ["Anular ventas de cualquier día", "Anular una venta pasada", "delete"], ["Registrar devoluciones", "Cambiar o devolver lo vendido", "arrow-undo"],
      ["Aceptar cambios sin la venta", "Hacer un cambio sin encontrar la venta", "arrow-swap"], ["Ver lo que no se vendió", "Ver lo que no se pudo vender por falta", "arrow-trending-down"]] },
    { id: "catalog", name: "Catálogo", icon: "tag-multiple", desc: "Productos, listas de precios y proveedores", perms: [
      ["Ver costos", "Ver costos, márgenes y proveedores", "eye"], ["Administrar proveedores", "Cargar y cambiar proveedores", "building-retail"],
      ["Cargar listas", "Subir y aplicar listas de precios", "text-bullet-list-square"], ["Cambiar márgenes", "Poner el margen de un producto", "calculator"],
      ["Cambiar los datos de un producto", "Unidad, IVA, código, foto, mínimo", "box"], ["Unir productos", "Unir y separar duplicados", "merge"],
      ["Chatear con la IA", "Preguntarle a la IA por una lista", "bot"]] },
    { id: "deposit", name: "Depósito", icon: "box-multiple", desc: "El stock y los conteos", perms: [
      ["Ajustar stock", "«Hay N» y «Sacar N»", "box-checkmark"], ["Contar stock", "Contar un sector y poner sectores", "number-symbol"]] },
    { id: "buy", name: "Compras", icon: "shopping-bag", desc: "Pedidos, mercadería y pagos a proveedores", perms: [
      ["Encargar compras", "Armar pedidos a proveedores", "clipboard-text-ltr"], ["Recibir mercadería", "Recibir lo que llega", "vehicle-truck"],
      ["Anular compras", "Anular una compra cargada", "dismiss-circle"], ["Registrar pagos a proveedores", "Anotar lo que se le paga a un proveedor", "money-hand"],
      ["Ver la deuda con proveedores", "Ver cuánto se le debe a cada proveedor", "wallet"]] },
    { id: "customers", name: "Clientes", icon: "people", desc: "Las cuentas de los clientes", perms: [
      ["Ver clientes", "Ver la lista y la ficha de los clientes", "people"], ["Administrar clientes", "Dar de alta y cambiar clientes", "person-add"],
      ["Cobrar cuentas corrientes", "Cobrar lo que debe un cliente", "receipt-money"], ["Devolver saldo a favor", "Devolver plata a un cliente", "arrow-undo"]] },
    { id: "cash", name: "Caja", icon: "money", desc: "La caja y sus cierres", perms: [
      ["Cerrar la caja", "Contar y cerrar la caja", "drawer"], ["Mover dinero de la caja", "Retiros, gastos e ingresos", "money-hand"],
      ["Ver los cierres de caja", "Ver los cierres pasados", "history"], ["Ajustar la caja", "Anotar un ajuste de caja", "edit"]] },
    { id: "business", name: "Negocio", icon: "data-trending", desc: "Cómo va el negocio", perms: [
      ["Ver cómo va el negocio", "Ver ventas, compras e inventario", "data-trending"], ["Ver la ganancia", "Ver la ganancia en todas partes", "savings"],
      ["Cargar gastos", "Anotar los gastos del negocio", "wallet"]] },
    { id: "tickets", name: "Mejoras y errores", icon: "person-feedback", desc: "Los avisos de todos", perms: [
      ["Atender mejoras y errores", "Ver todos los avisos, contestarlos y cambiarles el estado", "person-feedback"]] },
    { id: "processes", name: "Procesos", icon: "flash", desc: "Los pasos guardados", perms: [
      ["Ver procesos", "Ver y seguir los procesos", "flash"], ["Dibujar procesos", "Armar y cambiar procesos", "edit"]] },
    { id: "offline", name: "Sin conexión", icon: "cloud-off", desc: "Seguir atendiendo sin internet", perms: [
      ["Trabajar sin conexión", "Vender, cobrar y contar sin internet", "cloud-off"]] },
    { id: "admin", name: "Administración", icon: "toolbox", desc: "Los ajustes para todos", perms: [
      ["Cambiar los ajustes", "Los ajustes de Administración", "settings"], ["Revisar las anomalías", "Aceptar o rechazar lo que no pasó", "warning"],
      ["Cambiar la clave de la IA", "La clave de la IA. Solo el Superadministrador", "key"], ["Cargar el certificado de ARCA", "El CUIT y el certificado para facturar. Solo el Superadministrador", "shield-keyhole"]] }
  ];
  var SUPER_ONLY = ["Cambiar la clave de la IA", "Cargar el certificado de ARCA"];
  var INCLUDES = {
    "Administrar personas": ["Ver las personas"], "Cortar sesiones y huellas": ["Ver las personas"], "Administrar roles": ["Ver las personas"],
    "Ver quién hizo qué": ["Ver las personas", "Ver costos"], "Ver la ganancia": ["Ver cómo va el negocio", "Ver costos", "Ver la deuda con proveedores"],
    "Ajustar la caja": ["Ver los cierres de caja"], "Vender sobre el límite": ["Vender en cuenta corriente"], "Registrar pagos a proveedores": ["Ver la deuda con proveedores"]
  };
  var ALL = []; GROUPS.forEach(function (g) { g.perms.forEach(function (p) { ALL.push(p[0]); }); });
  function permIcon(name) { var r = "circle"; GROUPS.forEach(function (g) { g.perms.forEach(function (p) { if (p[0] === name) r = p[2]; }); }); return r; }
  function permDesc(name) { var r = ""; GROUPS.forEach(function (g) { g.perms.forEach(function (p) { if (p[0] === name) r = p[1]; }); }); return r; }

  /* ---------------- Los roles (02 · R7.3, R7.4) ---------------- */
  var ROLES = [
    { id: "super", name: "Superadministrador", icon: "shield-keyhole", desc: "El dueño: todo, también la clave de la IA y el certificado de ARCA.", perms: ALL.slice(), fixed: true },
    { id: "admin", name: "Administrador", icon: "toolbox", desc: "Maneja el negocio entero, salvo la clave de la IA y el certificado de ARCA.", perms: ALL.filter(function (p) { return SUPER_ONLY.indexOf(p) < 0; }), keep: true },
    { id: "seller", name: "Vendedor", icon: "cart", desc: "Atiende el mostrador y cobra; no ve costos.", perms: ["Vender", "Vender en cuenta corriente", "Registrar devoluciones", "Ver clientes", "Cobrar cuentas corrientes", "Cerrar la caja", "Mover dinero de la caja", "Contar stock", "Recibir mercadería", "Ver procesos"] },
    { id: "deposit", name: "Depósito", icon: "box-multiple", desc: "Recibe la mercadería, cuenta y acomoda el stock.", perms: ["Ajustar stock", "Contar stock", "Recibir mercadería", "Encargar compras", "Ver procesos", "Trabajar sin conexión"] },
    { id: "manager", name: "Encargado de turno", icon: "people", desc: "Abre y cierra el local; ve las ventas y la caja del día.", perms: ["Vender", "Poner precio a mano", "Hacer descuentos sobre el tope", "Ver las ventas del día", "Anular ventas del día", "Registrar devoluciones", "Cerrar la caja", "Mover dinero de la caja", "Ver los cierres de caja", "Ver clientes"] }
  ];
  var ROLE = {}; ROLES.forEach(function (r) { ROLE[r.id] = r; });
  function holders(roleId, withInactive) { return PEOPLE.filter(function (p) { return p.roles.indexOf(roleId) >= 0 && (withInactive || !p.inactive); }); }
  function permsOf(person) { var s = {}; person.roles.forEach(function (r) { (ROLE[r] ? ROLE[r].perms : []).forEach(function (p) { s[p] = true; }); }); return Object.keys(s); }
  function permsOfRoles(roleIds) { var s = {}; roleIds.forEach(function (r) { (ROLE[r] ? ROLE[r].perms : []).forEach(function (p) { s[p] = true; }); }); return s; }
  /* Nadie actúa sobre quien tiene más (R7.11): tiene algún permiso que yo no tengo */
  function hasMore(person) { var mine = permsOfRoles(BY[ME].roles); return permsOf(person).some(function (p) { return !mine[p]; }); }
  function onlySuper(person) { return person.roles.indexOf("super") >= 0 && holders("super").length === 1; }

  /* ---------------- Quién hizo qué (05): los tipos, cada uno con su ícono y su color (R4.4, R4.10) ---------------- */
  var TYPES = {
    signin: { g: "Entrar", icon: "arrow-enter-left", t: "Entró con Google" }, signfp: { g: "Entrar", icon: "fingerprint", t: "Entró con la huella" },
    signqr: { g: "Entrar", icon: "qr-code", t: "Entró con el código del celular" }, signout: { g: "Entrar", icon: "sign-out", t: "Salió" },
    sale: { g: "Vender", icon: "cart", t: "Vendió" }, void: { g: "Vender", icon: "dismiss-circle", t: "Anuló una venta", tone: "bad" },
    price: { g: "Catálogo", icon: "calculator", t: "Cambió el margen" }, list: { g: "Catálogo", icon: "text-bullet-list-square", t: "Aplicó una lista" },
    stock: { g: "Depósito", icon: "box-checkmark", t: "Ajustó el stock" }, count: { g: "Depósito", icon: "number-symbol", t: "Contó" },
    cash: { g: "Caja", icon: "money-hand", t: "Retiró de la caja" }, close: { g: "Caja", icon: "drawer", t: "Cerró la caja" },
    role: { g: "Roles", icon: "lock-closed", t: "Le dio un rol" }, rolechg: { g: "Roles", icon: "lock-open", t: "Cambió los permisos de un rol" },
    auth: { g: "Usuarios", icon: "person-add", t: "Autorizó a alguien" }, off: { g: "Usuarios", icon: "person-prohibited", t: "Dio de baja", tone: "bad" },
    sclose: { g: "Usuarios", icon: "phone-dismiss", t: "Le cerró una sesión", tone: "bad" }, lost: { g: "Usuarios", icon: "shield-dismiss", t: "Cortó un celular perdido", tone: "bad" },
    denied: { g: "Rechazos", icon: "shield-error", t: "Intentó sin permiso", tone: "warn" }, offline: { g: "Sin conexión", icon: "cloud-off", t: "Entró sin conexión" },
    offlinebad: { g: "Sin conexión", icon: "cloud-off", t: "Entrada sin conexión sin confirmar", tone: "warn" },
    ticket: { g: "Mejoras y errores", icon: "person-feedback", t: "Mandó un aviso" }, settings: { g: "Administración", icon: "settings", t: "Cambió un ajuste" },
    opened: { g: "Usuarios", icon: "history", t: "Abrió Quién hizo qué" }, devname: { g: "Usuarios", icon: "rename", t: "Le puso nombre al dispositivo" }
  };
  var GROUP_ORDER = ["Entrar", "Usuarios", "Roles", "Sin conexión", "Rechazos", "Administración", "Catálogo", "Vender", "Depósito", "Caja", "Mejoras y errores"];
  /* Las acciones de hoy, con una semilla fija para que la maqueta sea siempre igual */
  var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  var WHO = ["lf", "mp", "an", "tr", "hb", "sys"];
  function nm(id) { return id === "sys" ? "El sistema" : id === "anon" ? "Alguien sin entrar" : BY[id].name; }
  function build() {
    var acts = [], fixed = [
      ["8:05", "mp", "signfp", null, "phone", "Samsung A15 de Marcos"], ["8:10", "lf", "signfp", null, "phone", "Moto G54 del mostrador"], ["8:12", "lf", "signin", null, "desktop", "Compu del mostrador"],
      ["8:20", "mp", "signqr", null, "desktop", "Compu del mostrador"], ["7:58", "tr", "offline", null, "phone", "Redmi 12 de Tomás"], ["9:02", "lf", "role", "cs", "desktop", "Compu del mostrador", "Le dio el rol Vendedor a Carla Sosa"],
      ["9:03", "lf", "auth", "cs", "desktop", "Compu del mostrador", "Autorizó a Carla Sosa (carlasosa.ferre@gmail.com)"], ["9:41", "mp", "denied", null, "desktop", "Compu del mostrador", "Intentó abrir Negocio → Resumen sin «Ver cómo va el negocio»"],
      ["10:15", "lf", "rolechg", "seller", "desktop", "Compu del mostrador", "Le sacó «Ver costos» al rol Vendedor"], ["10:52", "lf", "sclose", "an", "desktop", "Compu del mostrador", "Le cerró la sesión de Notebook del depósito a Ana Núñez"],
      ["11:20", "lf", "off", "jg", "desktop", "Compu del mostrador", "Dio de baja a Julián Gómez"], ["11:31", "anon", "denied", null, "desktop", "Chrome en Windows", "Intentó entrar con pedro.ferre@gmail.com, que no está autorizado"],
      ["11:44", "mp", "void", null, "desktop", "Compu del mostrador", "Anuló la venta 0004-00012841 de $ 18.500"], ["11:58", "mp", "ticket", null, "desktop", "Compu del mostrador", "Mandó el aviso 58: «Al cobrar con débito no me deja poner las cuotas»"],
      ["12:10", "lf", "opened", null, "desktop", "Compu del mostrador", "Abrió Quién hizo qué"]
    ];
    fixed.forEach(function (f) { acts.push({ time: f[0], who: f[1], type: f[2], to: f[3], dev: f[4], devName: f[5], text: f[6] || null }); });
    var pool = ["sale", "sale", "sale", "sale", "price", "stock", "count", "cash", "sale", "count", "list"];
    for (var i = 0; i < 131; i++) {
      var m = 8 * 60 + Math.floor(rnd() * 250), w = ["mp", "mp", "an", "tr", "lf", "mp", "an"][Math.floor(rnd() * 7)], ty = pool[Math.floor(rnd() * pool.length)];
      if (w === "tr" && ty === "sale") ty = "count";
      if (ty === "list") w = "lf";
      acts.push({ time: Math.floor(m / 60) + ":" + ("0" + (m % 60)).slice(-2), who: w, type: ty, to: null, dev: w === "tr" ? "phone" : rnd() > .7 ? "phone" : "desktop", devName: w === "tr" ? "Redmi 12 de Tomás" : "Compu del mostrador" });
    }
    acts.push({ time: "9:00", who: "sys", type: "settings", to: null, dev: "desktop", devName: "Servidor", text: "Bajó la copia del catálogo a 3 celulares" });
    acts.forEach(function (a) {
      var T = TYPES[a.type]; a.icon = T.icon; a.tone = T.tone || ""; a.group = T.g;
      var mins = a.time.split(":"); a.min = +mins[0] * 60 + +mins[1];
      if (!a.text) a.text = a.type === "sale" ? "Vendió $ " + FB2.money(Math.round((2 + rnd() * 60)) * 1000).slice(2) + " en efectivo" : a.type === "price" ? "Cambió el margen de Tarugos nylon S8 de 40 % a 50 %" : a.type === "stock" ? "«Hay 12» en Lámpara LED 9 W" : a.type === "count" ? "Contó Pasillo 2 · Herramientas: 1 renglón" : a.type === "cash" ? "Retiró $ 50.000 de la caja para el banco" : a.type === "list" ? "Aplicó la lista de Bulonera Centro" : T.t;
    });
    acts.sort(function (a, b) { return b.min - a.min; });
    acts.forEach(function (a, i) { a.id = "a" + i; });
    return acts;
  }
  var ACTIONS = build();
  var WEEK = [["Lun 30", 162, 4, 1], ["Mar 1", 188, 3, 2], ["Mié 2", 171, 6, 0], ["Jue 3", 204, 2, 3], ["Vie 4", 236, 5, 1], ["Sáb 5", 129, 1, 0], ["Hoy", ACTIONS.length, 2, 4]];

  /* ---------------- Mejoras y errores (12) ---------------- */
  var STATES = { new: ["Nuevo", "info", "circle"], seen: ["Visto", "", "eye"], plan: ["En el plan", "info", "calendar"], done: ["Resuelto", "ok", "checkmark-circle"], no: ["No se hace", "", "dismiss-circle"], unsent: ["Sin mandar", "warn", "cloud-off"] };
  var TICKETS = [
    { n: 58, kind: "bad", by: "mp", state: "new", when: "Hoy 11:58", text: "Al cobrar con débito no me deja poner las cuotas: el campo queda gris aunque el cliente pide 3.", blocks: true, screen: "Vender → Cobrar", version: "2.14.0", device: "Compu del mostrador · Chrome en Windows", shot: true, photos: 1, steps: true },
    { n: 57, kind: "idea", by: "lf", state: "plan", when: "Ayer 17:20", text: "Que en Ventas del día se pueda filtrar por medio de pago para cuadrar el posnet al cerrar.", screen: "Vender → Ventas del día", version: "2.14.0", device: "Compu del mostrador · Chrome en Windows", shot: true, unread: true, msgs: 2 },
    { n: 56, kind: "bad", by: "an", state: "seen", when: "Ayer 10:05", text: "En el conteo, al escanear rápido dos iguales se suma uno solo.", blocks: true, screen: "Depósito → Conteos", version: "2.14.0", device: "Moto E13 de Ana · Chrome en Android", shot: true, steps: true, merged: 1 },
    { n: 55, kind: "bad", by: "tr", state: "new", when: "Ayer 9:40", text: "Escaneo dos iguales seguido y cuenta uno.", screen: "Depósito → Conteos", version: "2.14.0", device: "Redmi 12 de Tomás", same: 56 },
    { n: 52, kind: "idea", by: "lf", state: "done", version_done: "2.14.0", when: "28/11", text: "Mostrar el vuelto más grande en Cobrar: desde el mostrador no se ve.", screen: "Vender → Cobrar", version: "2.13.2", device: "Compu del mostrador", unread: true },
    { n: 49, kind: "idea", by: "mp", state: "no", reason: "Ya está: Alt + L elige el cliente sin el mouse.", when: "21/11", text: "Poder elegir el cliente con el teclado.", screen: "Vender", version: "2.13.0", device: "Compu del mostrador" },
    { n: 47, kind: "bad", by: "an", state: "plan", when: "18/11", text: "La lista de Bulonera Centro no lee bien los precios con coma.", screen: "Catálogo → Listas", version: "2.13.0", device: "Notebook del depósito", oldMedia: true },
    { n: 44, kind: "idea", by: "hb", state: "done", version_done: "2.12.0", when: "2/11", text: "Que el resumen del negocio compare contra el año pasado.", screen: "Negocio → Resumen", version: "2.11.4", device: "Chrome en macOS", oldMedia: true }
  ];
  var UNSENT = [{ n: null, kind: "bad", by: ME, state: "unsent", when: "Hoy 12:02", text: "La impresora de tickets no saca el segundo comprobante de la Factura A.", screen: "Vender", device: THIS_DEVICE }];
  var ERRORS = [
    { code: "E-7F3A-21", screen: "Vender → Cobrar", version: "2.14.0", times: 14, first: "Ayer 16:02", last: "Hoy 11:58" },
    { code: "E-1C09-04", screen: "Catálogo → Listas → Ver qué cambia", version: "2.14.0", times: 6, first: "5/12 10:14", last: "Hoy 9:12" },
    { code: "E-0B77-12", screen: "La entrada", version: "2.14.0", times: 3, first: "Ayer 7:51", last: "Hoy 7:55", signin: true },
    { code: "E-44D2-09", screen: "Depósito → Recibir", version: "2.13.2", times: 2, first: "28/11 15:30", last: "1/12 11:02" },
    { code: "E-9A10-33", screen: "Negocio → Resumen", version: "2.14.0", times: 1, first: "Hoy 10:40", last: "Hoy 10:40" }
  ];
  function ticketTag(tk) {
    var st = STATES[tk.state];
    return '<span class="tag ' + st[1] + '">' + icon(st[2]) + st[0] + (tk.state === "done" && tk.version_done ? " en " + tk.version_done : "") + "</span>";
  }
  function kindLabel(k, short) { return k === "bad" ? (short ? "Error" : "Algo anda mal") : (short ? "Mejora" : "Quiero una mejora"); }
  function kindIcon(k) { return k === "bad" ? "bug" : "lightbulb"; }

  /* ---------------- Las pestañas de Usuarios (02 · R2.1) y de Mejoras y errores (12) ---------------- */
  function usersTabs() {
    return [{ id: "users", name: "Usuarios", icon: "people-team", ok: can("Ver las personas") }, { id: "roles", name: "Roles", icon: "lock-closed", ok: can("Administrar roles") },
      { id: "audit-log", name: "Quién hizo qué", icon: "history", ok: can("Ver quién hizo qué") }].filter(function (t) { return t.ok; });
  }
  function ticketsTabs() {
    var tabs = [{ id: "tickets", name: "Mis avisos", icon: "person-feedback", count: 2 }];
    if (can("Atender mejoras y errores")) tabs.push({ id: "all-tickets", name: "Todos", icon: "people-team", count: 3 }, { id: "unreported-errors", name: "Errores sin aviso", icon: "bug", count: 1, tone: "bad" });
    return tabs;
  }

  /* ---------------- «Confirmá que sos vos» (02 · R3.8): lo que da acceso pide Google o la huella de los últimos 5 minutos ---------------- */
  var fresh = S["case"] !== "reauth";
  function reauth(then) {
    if (fresh) { then(); return; }
    var d = FB2.dialog({ title: "Confirmá que sos vos", icon: "lock-closed", body:
      "<p>" + (DEV === "desktop" ? "Esto da acceso y entraste hace más de 5 minutos en esta computadora. Así una sesión que quedó abierta en el mostrador no le sirve a cualquiera. Después sigue solo con lo que estabas haciendo." : "Da acceso: confirmá que sos vos.") + "</p>",
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>' + icon(DEV === "desktop" ? "globe" : "fingerprint") + (DEV === "desktop" ? "Continuar con Google" : "Poner la huella") + "</button>" });
    var ok = d.el.querySelector("[data-ok]"); setTimeout(function () { ok.focus(); }, 30);
    ok.onclick = function () { FB2.busy(ok, { ms: 900 }).then(function () { fresh = true; d.close(); then(); }); };
  }

  /* ---------------- Estilos compartidos del bloque (avatares de color, pastillas de rol, dispositivos) ---------------- */
  var css = document.createElement("style");
  css.textContent =
    ".avatar.t1{background:#FFD6A5;color:#6A3A00}.avatar.t2{background:#CFE4FA;color:#0C3B5E}.avatar.t3{background:#D7F2E3;color:#0E5C2F}.avatar.t4{background:#F6D1E0;color:#7A1E45}" +
    ".avatar.t5{background:#E8D7F7;color:#5C2E91}.avatar.t6{background:#D4EEF2;color:#0B5563}.avatar.t7{background:#E6E6E6;color:#616161}" +
    ".rolepill{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px;border-radius:999px;background:var(--brand-160);color:var(--brand-70);font-size:12px;font-weight:600;white-space:nowrap;border:1px solid var(--brand-150)}" +
    ".rolepill .ic{width:14px;height:14px}.rolepill.super{background:#FFF4CE;color:#7A5700;border-color:#F4D58A}.rolepill.off{background:var(--surface-3);color:var(--fg-4);border-color:var(--stroke-2)}" +
    ".me-tag{display:inline-flex;height:18px;align-items:center;padding:0 6px;border-radius:4px;background:var(--brand-80);color:#fff;font-size:11px;font-weight:700}" +
    ".devic{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--surface-3);color:var(--fg-2);flex:none}.devic.phone{background:#EBF3FC;color:var(--brand-80)}" +
    ".p-body>*{flex-shrink:0}" +
    ".a-why{display:flex;gap:8px;align-items:flex-start;font-size:12px;line-height:16px;color:var(--fg-3)}.a-why .ic{width:16px;height:16px;flex:none;color:var(--fg-4)}";
  document.head.appendChild(css);
  function how(s) { return { "Google": "con Google", "Huella": "con la huella", "Código QR": "con el código QR", "Sin conexión": "sin conexión" }[s] || s; }
  function avatar(p, cls) { return '<span class="avatar t' + (p.tone || 5) + " " + (cls || "") + '">' + p.initials + "</span>"; }
  function rolePill(rid, off) { var r = ROLE[rid]; return '<span class="rolepill' + (rid === "super" ? " super" : "") + (off ? " off" : "") + '">' + icon(r.icon) + esc(r.name) + "</span>"; }

  /* «Avisar» del marco abre el aviso nuevo completo (new-ticket.js), si está cargado */
  window.FB2A_wireAvisar = function () {
    var b = document.querySelector(".topbar [data-a=ticket]");
    if (b && FB2.openNewTicket) b.onclick = function () { FB2.openNewTicket({ fromAvisar: true }); };
  };

  window.FB2A = {
    can: can, t: t, tx: tx, hour12: hour12, ME: ME, PEOPLE: PEOPLE, BY: BY, SESSIONS: SESSIONS, PHONES: PHONES, THIS_DEVICE: THIS_DEVICE,
    GROUPS: GROUPS, SUPER_ONLY: SUPER_ONLY, INCLUDES: INCLUDES, ALL: ALL, permIcon: permIcon, permDesc: permDesc,
    ROLES: ROLES, ROLE: ROLE, holders: holders, permsOf: permsOf, permsOfRoles: permsOfRoles, hasMore: hasMore, onlySuper: onlySuper,
    TYPES: TYPES, GROUP_ORDER: GROUP_ORDER, ACTIONS: ACTIONS, WEEK: WEEK, nm: nm,
    STATES: STATES, TICKETS: TICKETS, UNSENT: UNSENT, ERRORS: ERRORS, ticketTag: ticketTag, kindLabel: kindLabel, kindIcon: kindIcon,
    usersTabs: usersTabs, how: how, ticketsTabs: ticketsTabs, reauth: reauth, avatar: avatar, rolePill: rolePill
  };
})();
