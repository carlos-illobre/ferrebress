/* Bloque A · Lo que comparten las pantallas de la trastienda: personas (02), el vínculo (03), Configuración (04),
   Quién hizo qué (05), Mejoras y errores (12) y lo de sin conexión (15).
   Se carga después de kit.js. Expone window.V3A con los datos de ejemplo (tomados de la versión 2: personas,
   sesiones, celulares con huella, roles y permisos, acciones del día, avisos y errores) y las piezas propias del
   bloque:

     A.shelf(kind, id)        la repisa con los objetos de una parte de Más (lo que antes eran pestañas): Usuarios
                              (el tarjetero, el tablero de llaveros, el libro) y Mejoras y errores (el buzón, la
                              mesa de clasificación, el frasco de tornillos rotos). El objeto del lugar donde estás,
                              con la luz prendida.
     A.gafete(persona, tam)   el gafete de una persona, con la cinta de su color
     A.confirm(o)             una hoja que pregunta (devuelve una promesa)
     A.reauth(seguir)         «Confirmá que sos vos» (02 · R3.8)
     A.receipt(...)           el recibo rojo de lo que se cortó (02 · R5.7, 04 · R8)
     A.t("14:30")             la hora con el formato que eligió la persona en Configuración (04 · R3)
 */
(function () {
  "use strict";
  var V3 = window.V3, S = V3.S, esc = V3.esc, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$;
  var DEV = V3.device, D = DEV === "desktop";


  /* Los íconos del bloque (a-…) están en el kit: common/art.js */

  /* ---------------- La hora (04 · R3): 24 horas o a. m./p. m., la que eligió la persona en este dispositivo ---------------- */
  function hour12() { try { return localStorage.getItem("v3a-hour") === "12"; } catch (e) { return false; } }
  function t(hm) {
    if (!hour12() || !/^\d{1,2}:\d{2}$/.test(hm)) return hm;
    var p = hm.split(":"), H = +p[0], ap = H >= 12 ? "p. m." : "a. m."; H = H % 12 || 12; return H + ":" + p[1] + " " + ap;
  }
  function tx(s) { return String(s).replace(/\b(\d{1,2}:\d{2})\b/g, function (m) { return t(m); }); }

  /* ---------------- Los permisos, por grupo (02 · R7.1), con lo que deja hacer y su ícono ---------------- */
  var GROUPS = [
    { id: "users", name: "Usuarios", icon: "people", desc: "Las personas, sus sesiones y los roles", perms: [
      ["Ver las personas", "Ver la lista y la tarjeta de cada persona, con sus sesiones y sus celulares", "people"],
      ["Administrar personas", "Cambiar el nombre y el correo, borrar, dar de baja y de alta; autorizar, junto con «Administrar roles»", "a-useradd"],
      ["Cortar sesiones y huellas", "Cerrar sesiones, quitar celulares con huella y «Se perdió un celular»", "a-phonex"],
      ["Administrar roles", "Armar los roles y darlos o sacarlos", "key"],
      ["Ver quién hizo qué", "Ver todo lo que hizo cada persona, sin huecos", "a-history"]] },
    { id: "sell", name: "Vender", icon: "a-cart", desc: "El mostrador, las ventas y las devoluciones", perms: [
      ["Vender", "Armar una venta y cobrarla", "a-cart"], ["Poner precio a mano", "Cambiar el precio de un renglón al vender", "pencil"],
      ["Hacer descuentos sobre el tope", "Pasar el descuento que fija Administración", "percent"], ["Vender en cuenta corriente", "Cobrar a la cuenta de un cliente", "book"],
      ["Vender sobre el límite", "Pasarse del límite de la cuenta de un cliente", "warning"], ["Ver las ventas del día", "Ver lo vendido hoy por todos", "voucher"],
      ["Ver ventas de otros días", "Buscar ventas pasadas", "calendar"], ["Anular ventas del día", "Anular una venta de hoy", "x"],
      ["Anular ventas de cualquier día", "Anular una venta pasada", "trash"], ["Registrar devoluciones", "Cambiar o devolver lo vendido", "undo"],
      ["Aceptar cambios sin la venta", "Hacer un cambio sin encontrar la venta", "flip"], ["Ver lo que no se vendió", "Ver lo que no se pudo vender por falta", "chart"]] },
    { id: "catalog", name: "Catálogo", icon: "tag", desc: "Productos, listas de precios y proveedores", perms: [
      ["Ver costos", "Ver costos, márgenes y proveedores", "eye"], ["Administrar proveedores", "Cargar y cambiar proveedores", "truck"],
      ["Cargar listas", "Subir y aplicar listas de precios", "list"], ["Cambiar márgenes", "Poner el margen de un producto", "percent"],
      ["Cambiar los datos de un producto", "Unidad, IVA, código, foto, mínimo", "box"], ["Unir productos", "Unir y separar duplicados", "a-staple"],
      ["Chatear con la IA", "Preguntarle a la IA por una lista", "chat"]] },
    { id: "deposit", name: "Depósito", icon: "box", desc: "El stock y los conteos", perms: [
      ["Ajustar stock", "«Hay N» y «Sacar N»", "box"], ["Contar stock", "Contar un sector y poner sectores", "a-hash"]] },
    { id: "buy", name: "Compras", icon: "truck", desc: "Pedidos, mercadería y pagos a proveedores", perms: [
      ["Encargar compras", "Armar pedidos a proveedores", "note"], ["Recibir mercadería", "Recibir lo que llega", "truck"],
      ["Anular compras", "Anular una compra cargada", "x"], ["Registrar pagos a proveedores", "Anotar lo que se le paga a un proveedor", "money"],
      ["Ver la deuda con proveedores", "Ver cuánto se le debe a cada proveedor", "book"]] },
    { id: "customers", name: "Clientes", icon: "people", desc: "Las cuentas de los clientes", perms: [
      ["Ver clientes", "Ver la lista y la ficha de los clientes", "people"], ["Administrar clientes", "Dar de alta y cambiar clientes", "a-useradd"],
      ["Cobrar cuentas corrientes", "Cobrar lo que debe un cliente", "coins"], ["Devolver saldo a favor", "Devolver plata a un cliente", "undo"]] },
    { id: "cash", name: "Caja", icon: "drawer", desc: "La caja y sus cierres", perms: [
      ["Cerrar la caja", "Contar y cerrar la caja", "key"], ["Mover dinero de la caja", "Retiros, gastos e ingresos", "mail"],
      ["Ver los cierres de caja", "Ver los cierres pasados", "clock"], ["Ajustar la caja", "Anotar un ajuste de caja", "scale"]] },
    { id: "business", name: "Negocio", icon: "chart", desc: "Cómo va el negocio", perms: [
      ["Ver cómo va el negocio", "Ver ventas, compras e inventario", "chart"], ["Ver la ganancia", "Ver la ganancia en todas partes", "coins"],
      ["Cargar gastos", "Anotar los gastos del negocio", "spike"]] },
    { id: "tickets", name: "Mejoras y errores", icon: "mailbox", desc: "Los avisos de todos", perms: [
      ["Atender mejoras y errores", "Ver todos los avisos, contestarlos y cambiarles el estado", "mailbox"]] },
    { id: "processes", name: "Procesos", icon: "hammer", desc: "Los pasos guardados", perms: [
      ["Ver procesos", "Ver y seguir los procesos", "hammer"], ["Dibujar procesos", "Armar y cambiar procesos", "pencil"]] },
    { id: "offline", name: "Sin conexión", icon: "a-cloudoff", desc: "Seguir atendiendo sin internet", perms: [
      ["Trabajar sin conexión", "Vender, cobrar y contar sin internet", "a-cloudoff"]] },
    { id: "admin", name: "Administración", icon: "wrench", desc: "Los ajustes para todos", perms: [
      ["Cambiar los ajustes", "Los ajustes de Administración", "gear"], ["Revisar las anomalías", "Aceptar o rechazar lo que no pasó", "warning"],
      ["Cambiar la clave de la IA", "La clave de la IA. Solo el Superadministrador", "key"], ["Cargar el certificado de ARCA", "El CUIT y el certificado para facturar. Solo el Superadministrador", "a-shield"]] }
  ];
  var ALL = []; GROUPS.forEach(function (g) { g.perms.forEach(function (p) { ALL.push(p[0]); }); });
  var SUPER_ONLY = ["Cambiar la clave de la IA", "Cargar el certificado de ARCA"];
  var INCLUDES = {
    "Administrar personas": ["Ver las personas"], "Cortar sesiones y huellas": ["Ver las personas"], "Administrar roles": ["Ver las personas"],
    "Ver quién hizo qué": ["Ver las personas", "Ver costos"], "Ver la ganancia": ["Ver cómo va el negocio", "Ver costos", "Ver la deuda con proveedores"],
    "Ajustar la caja": ["Ver los cierres de caja"], "Vender sobre el límite": ["Vender en cuenta corriente"], "Registrar pagos a proveedores": ["Ver la deuda con proveedores"],
    "Administrar clientes": ["Ver clientes"], "Dibujar procesos": ["Ver procesos"],
    "Anular ventas de cualquier día": ["Vender", "Ver las ventas del día", "Ver ventas de otros días", "Anular ventas del día"]
  };
  function permInfo(name) { var r = null; GROUPS.forEach(function (g) { g.perms.forEach(function (p) { if (p[0] === name) r = { name: p[0], desc: p[1], icon: p[2], group: g }; }); }); return r; }

  /* ---------------- Las personas (02 · R3) ---------------- */
  var ME = S.who === "admin" ? "lf" : "mp";
  var TONES = { 1: "#1d4f91", 2: "#8d6a1f", 3: "#3f9a4f", 4: "#b4602d", 5: "#7b4bb0", 6: "#1b8a8a", 7: "#8e7c69" };
  var PEOPLE = [
    { id: "lf", name: "Lucía Ferreyra", initials: "LF", email: "lucia.ferreyra@ejemplo.com", roles: ["admin"], last: "Hoy 8:12", tone: 1 },
    { id: "hb", name: "Héctor Bustos", initials: "HB", email: "hector.bustos@ejemplo.com", roles: ["super"], last: "Ayer 19:40", tone: 2 },
    { id: "an", name: "Ana Núñez", initials: "AN", email: "ana.nunez@ejemplo.com", roles: ["seller", "deposit"], last: "Hace 3 días", tone: 3 },
    { id: "cs", name: "Carla Sosa", initials: "CS", email: "carlasosa.ferre@ejemplo.com", roles: ["seller"], last: null, tone: 4 },
    { id: "mp", name: "Marcos Paz", initials: "MP", email: "marcos.paz@ejemplo.com", roles: ["seller"], last: "Hoy 8:05", tone: 5 },
    { id: "tr", name: "Tomás Rivas", initials: "TR", email: "tomas.rivas@ejemplo.com", roles: ["deposit"], last: "Hoy 7:58", tone: 6 },
    { id: "jg", name: "Julián Gómez", initials: "JG", email: "julian.gomez@ejemplo.com", roles: ["seller"], last: "Hace 2 meses", tone: 7, inactive: true }
  ];
  var BY = {}; PEOPLE.forEach(function (p) { BY[p.id] = p; });
  BY[ME].me = true;
  var THIS_DEVICE = D ? "Compu del mostrador" : (ME === "lf" ? "Moto G54 del mostrador" : "Samsung A15 de Marcos");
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
    lf: [{ id: "f1", device: "Moto G54 del mostrador", browser: "Chrome en Android", linked: "12/10/2026", used: "Hace 2 minutos" }],
    hb: [{ id: "f2", device: "Pixel 7 de Héctor", browser: "Chrome en Android", linked: "3/9/2026", used: "Ayer 20:15" }],
    an: [{ id: "f3", device: "Moto E13 de Ana", browser: "Chrome en Android", linked: "20/11/2026", used: "Hace 3 días" }],
    mp: [{ id: "f4", device: "Samsung A15 de Marcos", browser: "Chrome en Android", linked: "2/10/2026", used: "Hace 1 minuto" }],
    tr: [{ id: "f5", device: "Redmi 12 de Tomás", browser: "Chrome en Android", linked: "15/10/2026", used: "Hace 12 minutos" }],
    cs: [], jg: []
  };
  function how(s) { return { "Google": "con Google", "Huella": "con la huella", "Código QR": "con el código del celular", "Sin conexión": "sin conexión" }[s] || s; }
  function lc(s) { return tx(s).replace(/^(Hoy|Ayer|Hace|Lunes)/, function (m) { return m.toLowerCase(); }); }

  /* ---------------- Los roles (02 · R7.3, R7.4): cada uno es un llavero ---------------- */
  var SELLER = ["Vender", "Vender en cuenta corriente", "Registrar devoluciones", "Cobrar cuentas corrientes", "Cerrar la caja", "Mover dinero de la caja", "Contar stock", "Recibir mercadería", "Ver procesos"];
  var ROLES = [
    { id: "super", name: "Superadministrador", color: "#c9a14a", desc: "El dueño: todo, también la clave de la IA y el certificado de ARCA.", short: "Todo", perms: ALL.slice(), fixed: true },
    { id: "admin", name: "Administrador", color: "#1d4f91", desc: "Maneja el negocio entero, salvo la clave de la IA y el certificado de ARCA.", short: "Todo, menos IA y ARCA", perms: ALL.filter(function (p) { return SUPER_ONLY.indexOf(p) < 0; }), keep: true },
    { id: "seller", name: "Vendedor", color: "#3f9a4f", desc: "Atiende el mostrador y cobra; no ve costos.", short: "Mostrador y caja", perms: SELLER.slice() },
    { id: "deposit", name: "Depósito", color: "#b4602d", desc: "Recibe la mercadería, cuenta y acomoda el stock.", short: "Mercadería y stock", perms: ["Ajustar stock", "Contar stock", "Recibir mercadería", "Encargar compras", "Ver procesos", "Trabajar sin conexión"] },
    { id: "manager", name: "Encargado de turno", color: "#7b4bb0", desc: "Abre y cierra el local; ve las ventas y la caja del día.", short: "Ventas y caja del día", perms: ["Vender", "Poner precio a mano", "Hacer descuentos sobre el tope", "Ver las ventas del día", "Anular ventas del día", "Registrar devoluciones", "Cerrar la caja", "Mover dinero de la caja", "Ver los cierres de caja", "Ver clientes"] }
  ];
  var ROLE = {}; ROLES.forEach(function (r) { ROLE[r.id] = r; });
  function holders(roleId, withInactive) { return PEOPLE.filter(function (p) { return p.roles.indexOf(roleId) >= 0 && (withInactive || !p.inactive); }); }
  function permsOfRoles(ids) { var s = {}; ids.forEach(function (r) { (ROLE[r] ? ROLE[r].perms : []).forEach(function (p) { s[p] = true; }); }); return s; }
  function permsOf(person) { return Object.keys(permsOfRoles(person.roles)); }
  /* Nadie actúa sobre quien tiene más permisos (R7.11) */
  function hasMore(person) { var mine = permsOfRoles(BY[ME].roles); return permsOf(person).some(function (p) { return !mine[p]; }); }
  function onlySuper(person) { return person.roles.indexOf("super") >= 0 && holders("super").length === 1; }

  /* ---------------- Quién hizo qué (05): los tipos, cada uno con su ícono y su color (R4.4, R4.10) ---------------- */
  var TYPES = {
    signin: { g: "Entrar", icon: "a-signin", t: "Entró con Google" }, signfp: { g: "Entrar", icon: "a-finger", t: "Entró con la huella" },
    signqr: { g: "Entrar", icon: "qr", t: "Entró con el código del celular" }, signout: { g: "Entrar", icon: "a-signout", t: "Salió" },
    sale: { g: "Vender", icon: "a-cart", t: "Vendió" }, "void": { g: "Vender", icon: "x", t: "Anuló una venta", tone: "bad" },
    price: { g: "Catálogo", icon: "percent", t: "Cambió el margen" }, list: { g: "Catálogo", icon: "list", t: "Aplicó una lista" },
    stock: { g: "Depósito", icon: "box", t: "Ajustó el stock" }, count: { g: "Depósito", icon: "a-hash", t: "Contó" },
    cash: { g: "Caja", icon: "mail", t: "Retiró de la caja" }, close: { g: "Caja", icon: "drawer", t: "Cerró la caja" },
    role: { g: "Roles", icon: "key", t: "Le dio un rol" }, rolechg: { g: "Roles", icon: "lock", t: "Cambió los permisos de un rol" },
    auth: { g: "Usuarios", icon: "a-useradd", t: "Autorizó a alguien" }, off: { g: "Usuarios", icon: "a-userx", t: "Dio de baja", tone: "bad" },
    sclose: { g: "Usuarios", icon: "a-phonex", t: "Le cerró una sesión", tone: "bad" }, lost: { g: "Usuarios", icon: "a-shieldx", t: "Cortó un celular perdido", tone: "bad" },
    denied: { g: "Rechazos", icon: "a-shield", t: "Intentó sin permiso", tone: "warn" }, offline: { g: "Sin conexión", icon: "a-cloudoff", t: "Entró sin conexión" },
    offlinebad: { g: "Sin conexión", icon: "warning", t: "Entrada sin conexión sin confirmar", tone: "warn" },
    ticket: { g: "Mejoras y errores", icon: "mailbox", t: "Mandó un aviso" }, settings: { g: "Administración", icon: "gear", t: "Cambió un ajuste" },
    opened: { g: "Usuarios", icon: "a-history", t: "Abrió Quién hizo qué" }, devname: { g: "Usuarios", icon: "a-rename", t: "Le puso nombre al dispositivo" }
  };
  var GROUP_ORDER = ["Entrar", "Usuarios", "Roles", "Sin conexión", "Rechazos", "Administración", "Catálogo", "Vender", "Depósito", "Caja", "Mejoras y errores"];
  var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  function nm(id) { return id === "sys" ? "El sistema" : id === "anon" ? "Alguien sin entrar" : BY[id].name; }
  function build() {
    var acts = [], fixed = [
      ["8:05", "mp", "signfp", null, "phone", "Samsung A15 de Marcos"], ["8:10", "lf", "signfp", null, "phone", "Moto G54 del mostrador"], ["8:12", "lf", "signin", null, "desktop", "Compu del mostrador"],
      ["8:20", "mp", "signqr", null, "desktop", "Compu del mostrador"], ["7:58", "tr", "offline", null, "phone", "Redmi 12 de Tomás"],
      ["9:02", "lf", "role", "cs", "desktop", "Compu del mostrador", "Le dio el rol Vendedor a Carla Sosa", ["Roles", "—", "Vendedor"]],
      ["9:03", "lf", "auth", "cs", "desktop", "Compu del mostrador", "Autorizó a Carla Sosa (carlasosa.ferre@ejemplo.com)"],
      ["9:41", "mp", "denied", null, "desktop", "Compu del mostrador", "Intentó abrir Negocio → Resumen sin «Ver cómo va el negocio»"],
      ["10:15", "lf", "rolechg", null, "desktop", "Compu del mostrador", "Le sacó «Ver costos» al rol Vendedor", ["Permisos del rol Vendedor", "10 permisos, con «Ver costos»", "9 permisos"]],
      ["10:52", "lf", "sclose", "an", "desktop", "Compu del mostrador", "Le cerró la sesión de Notebook del depósito a Ana Núñez"],
      ["11:20", "lf", "off", "jg", "desktop", "Compu del mostrador", "Dio de baja a Julián Gómez"],
      ["11:31", "anon", "denied", null, "desktop", "Chrome en Windows", "Intentó entrar con pedro.ferre@ejemplo.com, que no está autorizado"],
      ["11:44", "mp", "void", null, "desktop", "Compu del mostrador", "Anuló la venta 0004-00012841 de $ 18.500"],
      ["11:58", "mp", "ticket", null, "desktop", "Compu del mostrador", "Mandó el aviso 58: «Al cobrar con débito no me deja poner las cuotas»"],
      ["12:10", "lf", "opened", null, "desktop", "Compu del mostrador", "Abrió Quién hizo qué"]
    ];
    fixed.forEach(function (f) { acts.push({ time: f[0], who: f[1], type: f[2], to: f[3], dev: f[4], devName: f[5], text: f[6] || null, change: f[7] || null }); });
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
      if (!a.text) {
        if (a.type === "sale") a.text = "Vendió " + V3.money(Math.round(2 + rnd() * 60) * 1000) + " en efectivo";
        else if (a.type === "price") { a.text = "Cambió el margen de Tarugos nylon S8 de 40 % a 50 %"; a.change = ["Margen", "40 %", "50 %"]; }
        else if (a.type === "stock") { a.text = "«Hay 12» en Lámpara LED 9 W"; a.change = ["Stock", "9 un.", "12 un."]; }
        else if (a.type === "count") a.text = "Contó Pasillo 2 · Herramientas: 1 renglón";
        else if (a.type === "cash") a.text = "Retiró $ 50.000 de la caja para el banco";
        else if (a.type === "list") a.text = "Aplicó la lista de Bulonera Centro";
        else a.text = T.t;
      }
      a.ip = a.dev === "phone" ? "190.18.44." + (10 + Math.floor(rnd() * 80)) : "181.30.12.7";
      a.browser = a.dev === "phone" ? "Chrome en Android" : "Chrome en Windows";
      if (a.who === "tr" && a.type === "count" && a.min < 9 * 60 + 10) { a.offline = true; a.arrived = "9:12"; }
    });
    acts.sort(function (a, b) { return b.min - a.min; });
    acts.forEach(function (a, i) { a.id = "a" + i; });
    return acts;
  }
  var ACTIONS = build();
  var WEEK = [["Lun 7", 162, 4, 1], ["Mar 8", ACTIONS.length, 2, 4], ["Mié 9", 0, 0, 0], ["Jue 10", 0, 0, 0], ["Vie 11", 0, 0, 0], ["Sáb 12", 0, 0, 0], ["Dom 13", 0, 0, 0]];
  var LASTWEEK = [["Lun 30", 162, 4, 1], ["Mar 1", 188, 3, 2], ["Mié 2", 171, 6, 0], ["Jue 3", 204, 2, 3], ["Vie 4", 236, 5, 1], ["Sáb 5", 129, 1, 0], ["Dom 6", 0, 0, 0]];

  /* ---------------- Mejoras y errores (12) ---------------- */
  var STATES = {
    "new": { n: "Nuevo", c: "#1d4f91" }, seen: { n: "Visto", c: "#5f4f40" }, plan: { n: "En el plan", c: "#8d6a1f" },
    done: { n: "Resuelto", c: "#2a6d36" }, no: { n: "No se hace", c: "#8f2615" }, unsent: { n: "Sin mandar", c: "#6d757c" }
  };
  var TICKETS = [
    { n: 58, kind: "bad", by: "mp", state: "new", when: "Hoy 11:58", text: "Al cobrar con débito no me deja poner las cuotas: el campo queda gris aunque el cliente pide 3.", blocks: true, screen: "Vender → Cobrar", version: "2.14.0", device: "Compu del mostrador · Chrome en Windows", shot: true, photos: 1, steps: true },
    { n: 57, kind: "idea", by: "lf", state: "plan", when: "Ayer 17:20", text: "Que en Ventas del día se pueda filtrar por medio de pago para cuadrar el posnet al cerrar.", screen: "Vender → Ventas del día", version: "2.14.0", device: "Compu del mostrador · Chrome en Windows", shot: true, unread: true, msgs: 2 },
    { n: 56, kind: "bad", by: "an", state: "seen", when: "Ayer 10:05", text: "En el conteo, al escanear rápido dos iguales se suma uno solo.", blocks: true, screen: "Depósito → Conteos", version: "2.14.0", device: "Moto E13 de Ana · Chrome en Android", shot: true, steps: true, merged: 1 },
    { n: 55, kind: "bad", by: "tr", state: "new", when: "Ayer 9:40", text: "Escaneo dos iguales seguido y cuenta uno.", screen: "Depósito → Conteos", version: "2.14.0", device: "Redmi 12 de Tomás", same: 56 },
    { n: 52, kind: "idea", by: "lf", state: "done", vdone: "2.14.0", when: "28/11", text: "Mostrar el vuelto más grande en Cobrar: desde el mostrador no se ve.", screen: "Vender → Cobrar", version: "2.13.2", device: "Compu del mostrador", unread: true },
    { n: 49, kind: "idea", by: "mp", state: "no", reason: "Ya está: Alt + L elige el cliente sin el mouse.", when: "21/11", text: "Poder elegir el cliente con el teclado.", screen: "Vender", version: "2.13.0", device: "Compu del mostrador", unread: true },
    { n: 47, kind: "bad", by: "an", state: "plan", when: "18/11", text: "La lista de Bulonera Centro no lee bien los precios con coma.", screen: "Catálogo → Listas", version: "2.13.0", device: "Notebook del depósito", oldMedia: true },
    { n: 44, kind: "idea", by: "hb", state: "done", vdone: "2.12.0", when: "2/11", text: "Que el resumen del negocio compare contra el año pasado.", screen: "Negocio → Resumen", version: "2.11.4", device: "Chrome en macOS", oldMedia: true }
  ];
  var UNSENT = [{ n: null, kind: "bad", by: ME, state: "unsent", when: "Hoy 12:02", text: "La impresora de tickets no saca el segundo comprobante de la Factura A.", screen: "Vender", device: THIS_DEVICE }];
  var ERRORS = [
    { code: "E-7F3A-21", screen: "Vender → Cobrar", version: "2.14.0", times: 14, first: "Ayer 16:02", last: "Hoy 11:58" },
    { code: "E-1C09-04", screen: "Catálogo → Listas → Ver qué cambia", version: "2.14.0", times: 6, first: "5/12 10:14", last: "Hoy 9:12" },
    { code: "E-0B77-12", screen: "La entrada", version: "2.14.0", times: 3, first: "Ayer 7:51", last: "Hoy 7:55", signin: true },
    { code: "E-44D2-09", screen: "Depósito → Recibir", version: "2.13.2", times: 2, first: "28/11 15:30", last: "1/12 11:02" },
    { code: "E-9A10-33", screen: "Negocio → Resumen", version: "2.14.0", times: 1, first: "Hoy 10:40", last: "Hoy 10:40" }
  ];
  function kindLabel(k, short) { return k === "bad" ? (short ? "Error" : "Algo anda mal") : (short ? "Mejora" : "Quiero una mejora"); }

  /* ================================================================ Las piezas del bloque */

  /* El gafete de una persona: la cinta de su color, la foto con las iniciales */
  function gafete(p, size, extra) { return V3.gafete(p, size, extra); }   // del kit
  /* El llaverito de un rol: una chapita de su color colgada de una argolla */
  function roleTag(id, off) { return V3.roleTag(ROLE[id], off); }   // del kit


  /* Los objetos de la repisa: un dibujo chico por lugar */
  var OBJ = {
    users: '<svg viewBox="0 0 80 52"><rect x="10" y="4" width="60" height="46" rx="3" fill="#8b949b" stroke="#2a2119" stroke-width="1.5"/>' +
      [0, 1, 2, 3].map(function (i) { return '<rect x="16" y="' + (8 + i * 10) + '" width="48" height="7" fill="#5f6b73"/><rect x="' + (22 + i * 6) + '" y="' + (3 + i * 10) + '" width="16" height="10" fill="' + ["#fffbf2", "#f3e3a0", "#fffbf2", "#d9e6f6"][i] + '" stroke="#2a2119" stroke-width=".8"/>'; }).join("") + "</svg>",
    roles: '<svg viewBox="0 0 80 52"><circle cx="40" cy="12" r="9" fill="none" stroke="#8b949b" stroke-width="3.5"/><path d="M33 18l-9 20M38 21l-2 24M44 21l6 22M47 18l12 16" stroke="#2a2119" stroke-width="1"/>' +
      '<path d="M20 36h8v10h-3v-3h-2v3h-3z" fill="#c9a14a" stroke="#2a2119"/><path d="M33 43h6v8h-6z" fill="#a9b0b6" stroke="#2a2119"/><path d="M47 40h7v9h-7z" fill="#c9a14a" stroke="#2a2119"/><rect x="55" y="30" width="16" height="10" rx="2" fill="#fffbf2" stroke="#2a2119" transform="rotate(20 63 35)"/></svg>',
    "audit-log": '<svg viewBox="0 0 80 52"><path d="M8 10c10-4 22-4 32 2 10-6 22-6 32-2v36c-10-4-22-4-32 2-10-6-22-6-32-2z" fill="#fffbf2" stroke="#2a2119" stroke-width="1.5"/><path d="M40 12v36" stroke="#2a2119"/>' +
      [0, 1, 2, 3, 4].map(function (i) { return '<path d="M13 ' + (18 + i * 5) + 'h22M45 ' + (18 + i * 5) + 'h22" stroke="' + (i === 2 ? "#c23b22" : "#8e7c69") + '" stroke-width="1.2"/>'; }).join("") + '<rect x="60" y="4" width="6" height="16" fill="#c23b22"/></svg>',
    tickets: '<svg viewBox="0 0 80 52"><rect x="37" y="30" width="6" height="22" fill="#5e3a1c"/><path d="M20 22a14 14 0 0 1 28 0v14H20z" fill="#c23b22" stroke="#2a2119" stroke-width="1.5"/><path d="M48 22h12v14H48" fill="#a32e18" stroke="#2a2119" stroke-width="1.5"/><rect x="26" y="25" width="16" height="3" rx="1" fill="#2a2119"/><path d="M54 6v16M54 6h8v6h-8" fill="#ffd84a" stroke="#2a2119"/></svg>',
    "all-tickets": '<svg viewBox="0 0 80 52"><rect x="8" y="6" width="64" height="42" fill="#9a6334" stroke="#2a2119" stroke-width="1.5"/>' +
      [0, 1, 2].map(function (r) { return [0, 1, 2, 3].map(function (c) { return '<rect x="' + (12 + c * 15) + '" y="' + (10 + r * 12.5) + '" width="13" height="10" fill="#5e3a1c"/>' + ((r + c) % 2 ? '<rect x="' + (13 + c * 15) + '" y="' + (13 + r * 12.5) + '" width="11" height="7" fill="#fffbf2"/>' : ""); }).join(""); }).join("") + "</svg>",
    "unreported-errors": '<svg viewBox="0 0 80 52"><path d="M24 10h32v6c4 2 6 6 6 10v18a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V26c0-4 2-8 6-10z" fill="#dbe7ea" fill-opacity=".85" stroke="#2a2119" stroke-width="1.5"/><rect x="22" y="4" width="36" height="7" rx="2" fill="#8b949b" stroke="#2a2119"/>' +
      '<path d="M28 34l10-4M33 41l12 2M46 33l8 6M30 44l6-8" stroke="#6d757c" stroke-width="3" stroke-linecap="round"/><path d="M40 36l3-2" stroke="#c23b22" stroke-width="2"/></svg>'
  };
  var SHELVES = {
    users: [["users", "Usuarios", "Ver las personas", "El tarjetero"], ["roles", "Roles", "Administrar roles", "Los llaveros"], ["audit-log", "Quién hizo qué", "Ver quién hizo qué", "El libro"]],
    tickets: [["tickets", "Mis avisos", null, "Tu buzón"], ["all-tickets", "Todos", "Atender mejoras y errores", "La mesa"], ["unreported-errors", "Errores sin aviso", "Atender mejoras y errores", "El frasco"]]
  };
  var COUNTS = { tickets: [2, "own"], "all-tickets": [3, "bad"], "unreported-errors": [1, "bad"] };
  /* La repisa: lo que antes eran las pestañas de Usuarios y de Mejoras y errores. El objeto del lugar en el que estás,
     con la luz prendida; tocar otro es ir a él. Lo que no se puede usar no aparece (02 · R7.7). */
  function shelf(kind, here) {
    var items = SHELVES[kind].filter(function (s) { return !s[2] || V3.can(s[2]); });
    if (items.length < 2) return h('<div class="a-shelf single"></div>');
    var el = h('<nav class="a-shelf" aria-label="' + (kind === "users" ? "Usuarios" : "Mejoras y errores") + '">' + items.map(function (s) {
      var c = COUNTS[s[0]];
      return '<button class="a-obj' + (s[0] === here ? " is-here" : "") + '" ' + (s[0] === here ? 'aria-current="page"' : 'data-go="' + s[0] + '"') + ' title="' + esc(s[1]) + '">' +
        '<span class="a-obj-art">' + OBJ[s[0]] + '<span class="glow"></span></span><span class="a-obj-name">' + esc(s[1]) + "</span>" +
        (c ? '<span class="badge ' + (c[1] === "own" ? "own" : "") + '">' + c[0] + "</span>" : "") + "</button>";
    }).join("") + '<span class="a-shelf-board"></span></nav>');
    return el;
  }

  /* Una hoja que pregunta: devuelve una promesa con true o false */
  function confirm(o) { return V3.confirm(o); }   // del kit


  /* «Confirmá que sos vos» (02 · R3.8): lo que da acceso pide Google o la huella de los últimos 5 minutos */
  var fresh = S["case"] !== "reauth";
  function reauth(then) {
    if (fresh) { then(); return; }
    var s = V3.sheet({ title: "Confirmá que sos vos", width: 460, body: '<div class="a-confirm"><span class="a-big-ico">' + icon(D ? "lock" : "a-finger") + "</span><p>" +
      (D ? "Esto da acceso y entraste hace más de 5 minutos en esta computadora. Así una sesión que quedó abierta en el mostrador no le sirve a cualquiera. Después sigue solo con lo que estabas haciendo." : "Da acceso: confirmá que sos vos.") + "</p></div>",
      foot: '<button class="btn" data-n>Cancelar</button><button class="btn main" data-y>' + icon(D ? "a-signin" : "a-finger") + (D ? "Continuar con Google" : "Poner la huella") + "</button>" });
    $("[data-n]", s.el).onclick = function () { s.close(); };
    var y = $("[data-y]", s.el);
    y.onclick = function () { V3.busy(y, 900, "Confirmando…").then(function () { fresh = true; s.close(); then(); }); };
  }

  /* Lo que corta «Se perdió un celular» de una persona (02 · R5.7) */
  function cutList(pid, phoneName) {
    var out = [];
    (SESSIONS[pid] || []).forEach(function (s) { if (s.device === phoneName && !s.via) out.push(["a-signout", "La sesión de " + phoneName]); if (s.via === phoneName) out.push(["computer", "La sesión de " + s.device + ", que entró con su código"]); });
    (PHONES[pid] || []).forEach(function (f) { if (f.device === phoneName) out.push(["a-finger", "La huella de " + phoneName]); });
    return out;
  }
  function doCut(pid, phoneName) {
    SESSIONS[pid] = (SESSIONS[pid] || []).filter(function (s) { return s.device !== phoneName && s.via !== phoneName; });
    PHONES[pid] = (PHONES[pid] || []).filter(function (f) { return f.device !== phoneName; });
  }
  /* El recibo rojo de lo que se cortó: queda impreso, con la hora */
  function receipt(whose, phoneName, cut) {
    return '<div class="a-receipt ticket"><div class="a-rc-head">' + icon("a-scissors") + "<b>CORTADO · " + t("12:14") + "</b></div><p><b>" + esc(phoneName) + "</b>" + (whose === "Vos" ? ", tuyo" : ", de " + esc(whose)) + ":</p><ul>" +
      cut.map(function (c) { return "<li>" + icon(c[0]) + esc(c[1]) + "</li>"; }).join("") + '</ul><p class="small">Si aparece, se vuelve a vincular la huella desde ese celular.</p></div>';
  }

  window.V3A = {
    D: D, ME: ME, t: t, tx: tx, lc: lc, hour12: hour12, how: how, nm: nm, rnd: rnd, TONES: TONES,
    GROUPS: GROUPS, ALL: ALL, SUPER_ONLY: SUPER_ONLY, INCLUDES: INCLUDES, permInfo: permInfo,
    PEOPLE: PEOPLE, BY: BY, SESSIONS: SESSIONS, PHONES: PHONES, THIS_DEVICE: THIS_DEVICE,
    ROLES: ROLES, ROLE: ROLE, holders: holders, permsOfRoles: permsOfRoles, permsOf: permsOf, hasMore: hasMore, onlySuper: onlySuper,
    TYPES: TYPES, GROUP_ORDER: GROUP_ORDER, ACTIONS: ACTIONS, WEEK: WEEK, LASTWEEK: LASTWEEK,
    STATES: STATES, TICKETS: TICKETS, UNSENT: UNSENT, ERRORS: ERRORS, kindLabel: kindLabel,
    gafete: gafete, roleTag: roleTag, shelf: shelf, OBJ: OBJ, confirm: confirm,
    photoRequest: V3.photoRequest, linkQR: V3.linkQR, readCode: V3.readCode, newTicket: V3.openNewTicket, reauth: reauth, cutList: cutList, doCut: doCut, receipt: receipt
  };
})();
