/* Las personas, los roles y los permisos de la maqueta (02 · R7.1), en el celular: los mismos datos que
   ../../desktop/users/people.js. Los usan Usuarios (../users/), Roles (../roles/) y Configuración
   (../device-settings/). Datos inventados; nada real. Se carga después de icons.js y antes de phone-frame.js.
   Cambia solo «Confirmá que sos vos»: en el celular se puede con la huella o con Google (02 · R3.8). */
(function () {
  "use strict";

  /* Íconos de Lucide 0.460 que no están en el kit (anotados en ../../design-notes.md). */
  var EXTRA_ICONS = {
    "shield-check": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"m9 12 2 2 4-4\" />",
    "key-round": "<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\" /> <circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />",
    "mail": "<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\" /> <path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\" />",
    "laptop": "<path d=\"M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16\" />",
    "hard-drive": "<line x1=\"22\" x2=\"2\" y1=\"12\" y2=\"12\" /> <path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\" /> <line x1=\"6\" x2=\"6.01\" y1=\"16\" y2=\"16\" /> <line x1=\"10\" x2=\"10.01\" y1=\"16\" y2=\"16\" />",
    "app-window": "<rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" /> <path d=\"M10 4v4\" /> <path d=\"M2 8h20\" /> <path d=\"M6 4v4\" />",
    "scissors": "<circle cx=\"6\" cy=\"6\" r=\"3\" /> <path d=\"M8.12 8.12 12 12\" /> <path d=\"M20 4 8.12 15.88\" /> <circle cx=\"6\" cy=\"18\" r=\"3\" /> <path d=\"M14.8 14.8 20 20\" />"
  };
  Object.keys(EXTRA_ICONS).forEach(function (k) { if (!window.ICONS[k]) window.ICONS[k] = EXTRA_ICONS[k]; });

  /* ---------------- Los permisos, por grupo (02 · R7.1 y los capítulos que los definen) ---------------- */
  var GROUPS = [
    { id: "users", name: "Usuarios", icon: "users", detail: "Quién entra, sus roles, sus sesiones y lo que hizo", perms: [
      { id: "viewPeople", name: "Ver las personas", icon: "eye", desc: "Abrir Usuarios: la lista y la tarjeta de cada persona, con sus sesiones y sus celulares con huella" },
      { id: "managePeople", name: "Administrar personas", icon: "user-check", desc: "Cambiar el nombre y el correo, borrar, dar de baja y de alta; autorizar, junto con «Administrar roles»", inc: ["viewPeople"] },
      { id: "cutSessions", name: "Cortar sesiones y huellas", icon: "fingerprint", desc: "Cerrar una sesión o todas, quitar un celular con huella y «Se perdió un celular» de cualquier persona", inc: ["viewPeople"] },
      { id: "manageRoles", name: "Administrar roles", icon: "shield-check", desc: "Abrir la pestaña Roles, armar los roles y darles o quitarles roles a las personas", inc: ["viewPeople"] },
      { id: "viewAudit", name: "Ver quién hizo qué", icon: "history", desc: "Abrir Quién hizo qué y ver todas las acciones de todos, con su detalle", inc: ["viewPeople", "viewCosts"] }] },
    { id: "sell", name: "Vender", icon: "shopping-cart", detail: "El mostrador, las ventas del día, los cambios y las devoluciones", perms: [
      { id: "sell", name: "Vender", icon: "shopping-cart", desc: "Armar una venta y cobrarla con cualquier medio que no sea cuenta corriente, presupuestos, pedidos de clientes y ver sus propias ventas de hoy, sin totales" },
      { id: "manualPrice", name: "Poner precio a mano", icon: "badge-dollar-sign", desc: "Cambiar el precio de un renglón para esa venta, sin tope" },
      { id: "bigDiscount", name: "Hacer descuentos sobre el tope", icon: "percent", desc: "Hacer un descuento mayor que el tope de Administración" },
      { id: "sellOnAccount", name: "Vender en cuenta corriente", icon: "notebook-pen", desc: "Cobrar con «Cuenta corriente» mientras la deuda del cliente no pase su límite" },
      { id: "overLimit", name: "Vender sobre el límite", icon: "gauge", desc: "Cobrar en cuenta corriente una venta que deja la deuda por encima del límite del cliente", inc: ["sellOnAccount"] },
      { id: "todaySales", name: "Ver las ventas del día", icon: "receipt", desc: "Ver todas las ventas de hoy, de todos, con sus totales" },
      { id: "otherDays", name: "Ver ventas de otros días", icon: "calendar", desc: "Lo mismo, de cualquier día" },
      { id: "voidToday", name: "Anular ventas del día", icon: "circle-x", desc: "Anular, corregir y cambiar una venta de hoy" },
      { id: "voidAny", name: "Anular ventas de cualquier día", icon: "file-x", desc: "Lo mismo, con una venta de cualquier día" },
      { id: "returns", name: "Registrar devoluciones", icon: "rotate-ccw", desc: "Recibir una devolución sin que el cliente se lleve otra cosa, con reintegro o saldo a favor" },
      { id: "exchangeNoSale", name: "Aceptar cambios sin la venta", icon: "arrow-up-down", desc: "Aceptar un cambio o una devolución sin encontrar la venta" },
      { id: "notSold", name: "Ver lo que no se vendió", icon: "ban", desc: "Ver Negocio → Lo que no se vendió" }] },
    { id: "catalog", name: "Catálogo", icon: "tags", detail: "Los productos, los proveedores y sus listas", perms: [
      { id: "viewCosts", name: "Ver costos", icon: "coins", desc: "Ver cómo cobra cada proveedor, sus listas, los costos con su explicación y los productos de cada proveedor" },
      { id: "manageSuppliers", name: "Administrar proveedores", icon: "truck", desc: "Dar de alta, cambiar, dar de baja y reactivar un proveedor, y cambiar cómo cobra" },
      { id: "loadLists", name: "Cargar listas", icon: "file-down", desc: "Subir una lista, aplicarla y descartarla; con «Otros formatos y ofertas», también cargar, cambiar y anular ofertas" },
      { id: "margins", name: "Cambiar márgenes", icon: "sliders-horizontal", desc: "Cambiar los márgenes y elegir el proveedor en uso", inc: ["viewCosts"] },
      { id: "productData", name: "Cambiar los datos de un producto", icon: "pencil", desc: "La unidad, el IVA, el código de barras, la foto, el mínimo, «Viene de a N» y los combos" },
      { id: "mergeProducts", name: "Unir productos", icon: "layers", desc: "Ver Duplicados, buscar duplicados, unir y separar", inc: ["viewCosts"] },
      { id: "aiChat", name: "Chatear con la IA", icon: "message-circle", desc: "Contestarle a la IA y escribirle al leer una lista. Hace falta además «Cargar listas»" }] },
    { id: "warehouse", name: "Depósito", icon: "package", detail: "El stock, los fallados y los conteos", perms: [
      { id: "adjustStock", name: "Ajustar stock", icon: "scale", desc: "Corregir el stock con «Hay N» y «Sacar N», deshacerlo, cerrar un fallado y cerrar un conteo" },
      { id: "countStock", name: "Contar stock", icon: "list-checks", desc: "Armar los sectores, empezar un conteo, contar y descartar un conteo abierto" }] },
    { id: "purchases", name: "Compras", icon: "truck", detail: "Los pedidos a proveedores, lo que llega y lo que se les debe", perms: [
      { id: "orderPurchases", name: "Encargar compras", icon: "clipboard-list", desc: "Ver «Para comprar»; armar, mandar, cancelar y cerrar pedidos" },
      { id: "receiveGoods", name: "Recibir mercadería", icon: "package-plus", desc: "Recibir, con o sin pedido, y corregir una compra; unirle la factura" },
      { id: "voidPurchases", name: "Anular compras", icon: "file-x", desc: "Anular una compra" },
      { id: "supplierPayments", name: "Registrar pagos a proveedores", icon: "hand-coins", desc: "Anotar un pago, cargar una nota de crédito y anularlos", inc: ["supplierDebt"] },
      { id: "supplierDebt", name: "Ver la deuda con proveedores", icon: "landmark", desc: "Ver lo que se debe, las facturas y los pagos" }] },
    { id: "customers", name: "Clientes", icon: "user-round", detail: "Las fichas de los clientes y sus cuentas", perms: [
      { id: "viewCustomers", name: "Ver clientes", icon: "user-round", desc: "Ver el domicilio, el correo, el DNI o CUIT, la nota y las compras de cada cliente" },
      { id: "manageCustomers", name: "Administrar clientes", icon: "users", desc: "Dar de alta, cambiar, habilitar la cuenta corriente, poner el límite y el descuento, unir y dar de baja" },
      { id: "collectAccounts", name: "Cobrar cuentas corrientes", icon: "wallet", desc: "Cobrar un pago de la cuenta de un cliente y anularlo" },
      { id: "refundCredit", name: "Devolver saldo a favor", icon: "piggy-bank", desc: "Devolverle a un cliente su saldo a favor en efectivo" }] },
    { id: "cash", name: "Caja", icon: "banknote", detail: "La caja del día, sus movimientos y sus cierres", perms: [
      { id: "closeRegister", name: "Cerrar la caja", icon: "lock", desc: "Contar el efectivo y guardar el cierre, y ver y mandar su resumen" },
      { id: "moveCash", name: "Mover dinero de la caja", icon: "coins", desc: "Anotar un retiro, un gasto o un ingreso, y anularlo hasta el cierre" },
      { id: "viewClosings", name: "Ver los cierres de caja", icon: "file-text", desc: "Ver los movimientos de la caja abierta, cuánto efectivo debería haber y el historial de cierres" },
      { id: "adjustRegister", name: "Ajustar la caja", icon: "calculator", desc: "Anotar un «Ajuste de caja» que corrige un cierre ya guardado, y anularlo", inc: ["viewClosings"] }] },
    { id: "business", name: "Negocio", icon: "chart-column", detail: "Cómo va el negocio, la ganancia y los gastos", perms: [
      { id: "business", name: "Ver cómo va el negocio", icon: "trending-up", desc: "Ver las ventas, los rankings y lo que no rota, sin importes de costo" },
      { id: "profit", name: "Ver la ganancia", icon: "circle-dollar-sign", desc: "Ver además la ganancia, los gastos y el resultado, el dinero invertido y «Para el contador»", inc: ["business", "viewCosts", "supplierDebt"] },
      { id: "expenses", name: "Cargar gastos", icon: "receipt", desc: "Cargar, cambiar y anular los gastos que no salen de la caja" }] },
    { id: "tickets", name: "Mejoras y errores", icon: "bug", detail: "Los avisos de todos", perms: [
      { id: "tickets", name: "Atender mejoras y errores", icon: "bug", desc: "Ver los avisos de todos, contestar, cambiar estados, unir repetidos y ver «Errores sin aviso»" }] },
    { id: "processes", name: "Procesos", icon: "workflow", detail: "Cómo se hace cada cosa en el local", perms: [
      { id: "viewProcesses", name: "Ver procesos", icon: "workflow", desc: "Ver los procesos vigentes y bajarlos como imagen o PDF" },
      { id: "drawProcesses", name: "Dibujar procesos", icon: "pencil", desc: "Crear un proceso, dibujar su borrador, publicarlo y borrarlo" }] },
    { id: "offline", name: "Sin conexión", icon: "wifi-off", detail: "Seguir trabajando cuando se corta internet", perms: [
      { id: "workOffline", name: "Trabajar sin conexión", icon: "wifi-off", desc: "Prender «Trabajar sin conexión» en Configuración, en el celular y en la computadora" }] },
    { id: "admin", name: "Administración", icon: "sliders-horizontal", detail: "Los ajustes de todos, las anomalías, la IA y ARCA", perms: [
      { id: "settings", name: "Cambiar los ajustes", icon: "settings", desc: "Cambiar cualquier ajuste de Administración, salvo la clave de la IA y el certificado de ARCA" },
      { id: "anomalies", name: "Revisar las anomalías", icon: "shield-alert", desc: "Ver las anomalías y marcarlas, y aceptar o rechazar lo hecho sin conexión" },
      { id: "aiKey", name: "Cambiar la clave de la IA", icon: "key-round", desc: "Cambiar, quitar y probar la clave con la que lee las listas", super: true },
      { id: "arcaCert", name: "Cargar el certificado de ARCA", icon: "file-check", desc: "Cargar el CUIT y el certificado con los que se factura", super: true }] }
  ];
  var PERMS = {}; var ALL = [];
  GROUPS.forEach(function (g) { g.perms.forEach(function (p) { p.group = g.id; PERMS[p.id] = p; ALL.push(p.id); }); });
  var SUPER_PERMS = ["aiKey", "arcaCert"];

  /* Lo que incluye un permiso, también lo que incluye lo incluido */
  function closure(ids) {
    var out = {}; (function add(list) { list.forEach(function (id) { if (out[id]) return; out[id] = true; add(PERMS[id].inc || []); }); })(ids);
    return Object.keys(out);
  }
  /* Quién incluye a un permiso, entre los tildados */
  function includedBy(id, checked) {
    return checked.filter(function (c) { return c !== id && closure([c]).indexOf(id) >= 0; });
  }

  /* ---------------- Los roles ---------------- */
  var ROLES = [
    { id: "superadmin", short: "Todo, también IA y ARCA", name: "Superadministrador", icon: "shield-check", desc: "Todo, también la clave de la IA y el certificado de ARCA", perms: ALL.slice(), fixed: true },
    { id: "admin", short: "Todo, salvo IA y ARCA", name: "Administrador", icon: "store", desc: "Todo, salvo la clave de la IA y el certificado de ARCA", perms: ALL.filter(function (p) { return SUPER_PERMS.indexOf(p) < 0; }), keep: true },
    { id: "manager", short: "Abre y cierra el local", name: "Encargado", icon: "key-round", desc: "Abre y cierra el local", perms: closure(["cutSessions", "sell", "manualPrice", "bigDiscount", "sellOnAccount", "todaySales", "voidToday", "returns", "closeRegister", "moveCash", "viewClosings", "adjustStock", "receiveGoods", "viewCustomers", "collectAccounts", "workOffline"]) },
    { id: "seller", short: "Mostrador y cobro", name: "Vendedor", icon: "shopping-cart", desc: "Atiende el mostrador y cobra; no ve costos", perms: ["sell", "sellOnAccount", "viewCustomers", "collectAccounts", "workOffline"] },
    { id: "cashier", short: "", name: "Cajero", icon: "banknote", desc: "", perms: ["todaySales", "collectAccounts", "closeRegister", "moveCash"] },
    { id: "storage", short: "Recibe, cuenta y ajusta", name: "Depósito", icon: "warehouse", desc: "Recibe mercadería, cuenta y ajusta el stock", perms: ["receiveGoods", "adjustStock", "countStock", "workOffline"] },
    { id: "buyer", short: "Pedidos y listas", name: "Comprador", icon: "truck", desc: "Arma los pedidos a proveedores y carga las listas", perms: closure(["orderPurchases", "loadLists", "manageSuppliers", "viewCosts", "supplierDebt"]) },
    { id: "season", short: "Mostrador, sábados", name: "Temporada", icon: "user-round", desc: "Ayuda en el mostrador los sábados de diciembre", perms: ["sell"] }
  ];
  function role(id) { return ROLES.filter(function (r) { return r.id === id; })[0]; }

  /* ---------------- Las personas ---------------- */
  var PEOPLE = [
    { id: "lf", name: "Lucía Ferreyra", email: "lucia.ferreyra@ejemplo.com", roles: ["admin"], status: "active", last: "Entró hoy, 8:10", me: true,
      sessions: [
        { id: "s1", device: "Celu de Lucía", browser: "Chrome en Android", how: "huella", since: "hoy 8:05", used: "hace 3 min", phone: "p1" },
        { id: "s2", device: "Compu del depósito", browser: "Chrome en Windows", how: "código QR", since: "hoy 9:12", used: "hace 20 min", by: "p1" },
        { id: "s3", device: "Notebook de casa", browser: "Edge en Windows", how: "Google", since: "ayer 21:10", used: "ayer 23:40" }],
      phones: [
        { id: "p1", device: "Celu de Lucía", browser: "Chrome en Android", linked: "03/03/2026", used: "hoy 8:05" },
        { id: "p2", device: "Samsung A14", browser: "Chrome en Android", linked: "12/01/2026", used: "20/11" }] },
    { id: "hm", name: "Héctor Medina", email: "hector.medina@ejemplo.com", roles: ["superadmin"], status: "active", last: "Entró hace 2 días",
      sessions: [{ id: "s4", device: "iPhone de Héctor", browser: "Safari en iPhone", how: "Google", since: "06/12 18:20", used: "ayer 22:05" }], phones: [] },
    { id: "mp", name: "Marcos Paz", email: "marcos.paz@ejemplo.com", roles: ["manager"], status: "active", last: "Entró hoy, 7:58",
      sessions: [
        { id: "s5", device: "Celu de Marcos", browser: "Chrome en Android", how: "huella", since: "hoy 7:58", used: "hace 1 min", phone: "p3" },
        { id: "s6", device: "Compu de la caja", browser: "Chrome en Windows", how: "código QR", since: "hoy 8:02", used: "hace 6 min", by: "p3" }],
      phones: [{ id: "p3", device: "Celu de Marcos", browser: "Chrome en Android", linked: "14/02/2026", used: "hoy 7:58" }] },
    { id: "tr", name: "Tomás Rivas", email: "tomas.rivas@ejemplo.com", roles: ["seller"], status: "active", last: "Entró hoy, 8:31",
      sessions: [{ id: "s7", device: "Celu de Tomás", browser: "Chrome en Android", how: "huella", since: "hoy 8:31", used: "hace 12 min", phone: "p4" }],
      phones: [{ id: "p4", device: "Celu de Tomás", browser: "Chrome en Android", linked: "02/05/2026", used: "hoy 8:31" }] },
    { id: "sh", name: "Sofía Herrera", email: "sofia.herrera@ejemplo.com", roles: ["seller", "cashier"], status: "active", last: "Entró hace 3 días",
      sessions: [{ id: "s8", device: "Compu de la caja", browser: "Chrome en Windows", how: "Google", since: "05/12 8:40", used: "ayer 19:50" }], phones: [] },
    { id: "dl", name: "Diego Luna", email: "diego.luna@ejemplo.com", roles: ["storage"], status: "active", last: "Entró ayer, 8:00",
      sessions: [{ id: "s9", device: "Celu de Diego", browser: "Chrome en Android", how: "sin conexión", since: "ayer 8:00", used: "hace 2 h", phone: "p5" }],
      phones: [{ id: "p5", device: "Celu de Diego", browser: "Chrome en Android", linked: "20/08/2026", used: "ayer 8:00" }] },
    { id: "no", name: "", email: "nahuel.ortiz@ejemplo.com", roles: ["storage"], status: "active", last: null, sessions: [], phones: [] },
    { id: "rs", name: "Ramiro Sánchez", email: "ramiro.sanchez@ejemplo.com", roles: ["seller"], status: "off", last: "Entró hace 2 meses", offSince: "02/10/2026", sessions: [], phones: [] },
    { id: "gi", name: "Gustavo Ibáñez", email: "gustavo.ibanez@ejemplo.com", roles: ["buyer"], status: "off", last: "Entró hace 5 meses", offSince: "18/07/2026", sessions: [], phones: [] }
  ];
  function person(id) { return PEOPLE.filter(function (p) { return p.id === id; })[0]; }
  function displayName(p) { return p.name || p.email; }
  function initials(p) { var n = p.name || p.email; return n.split(/[\s.@]+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join(""); }
  function permsOf(p) { var out = {}; p.roles.forEach(function (r) { role(r).perms.forEach(function (x) { out[x] = true; }); }); return Object.keys(out); }
  function holders(r) { return PEOPLE.filter(function (p) { return p.roles.indexOf(r.id) >= 0; }); }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

  /* Lo que puede la persona que mira (la maqueta lo cambia con «Estados»). Lucía es Administrador:
     no tiene los dos permisos del Superadministrador. */
  var VIEWER = { id: "lf", perms: role("admin").perms.slice() };

  /* 02 · R8: sin la extensión «Usuarios completo», la versión del núcleo. Solo los roles fijos
     (Superadministrador, Administrador y Vendedor, con los permisos de R8.2), sin sesiones ni celulares
     con huella en la tarjeta y sin «Cortar sesiones y huellas». Las personas con un rol armado quedan con
     sus roles fijos (con la extensión instalada no se podría desinstalar: R8.9). Lo llama la pantalla en fb:ready. */
  var FIXED = ["superadmin", "admin", "seller"];
  function applyCore() {
    api.core = true;
    var keep = ROLES.filter(function (r) { return FIXED.indexOf(r.id) >= 0; });
    ROLES.splice.apply(ROLES, [0, ROLES.length].concat(keep));
    role("seller").perms = closure(["sell", "todaySales", "sellOnAccount", "returns", "collectAccounts", "moveCash", "closeRegister"]);
    role("seller").desc = "Atiende, cobra y cierra la caja; no anula, no ve costos ni la ganancia";
    role("seller").short = "Atiende, cobra y cierra la caja";
    PEOPLE.forEach(function (p) { p.roles = p.roles.filter(function (r) { return FIXED.indexOf(r) >= 0; }); if (!p.roles.length) p.roles = ["seller"]; });
    ["superadmin", "admin"].forEach(function (id) { role(id).perms = role(id).perms.filter(function (x) { return x !== "cutSessions"; }); });
    VIEWER.perms = VIEWER.perms.filter(function (x) { return x !== "cutSessions"; });
  }
  var q = new URLSearchParams(location.search);
  var as = q.get("as");
  if (as === "no-roles") VIEWER.perms = VIEWER.perms.filter(function (p) { return p !== "manageRoles"; });
  if (as === "no-cut") VIEWER.perms = VIEWER.perms.filter(function (p) { return p !== "cutSessions"; });
  if (as === "view-only") VIEWER.perms = ["viewPeople"];
  if (as === "super") { VIEWER.id = "hm"; VIEWER.perms = ALL.slice(); }
  function viewerCan(p) { return VIEWER.perms.indexOf(p) >= 0; }
  /* R7.11: alguien con algún permiso que quien mira no tiene */
  function hasMoreThanViewer(p) { return permsOf(p).some(function (x) { return VIEWER.perms.indexOf(x) < 0; }); }

  /* Lo que da acceso pide haber entrado con Google o con la huella hace menos de 5 minutos en este
     celular (02 · R3.8). Una hoja con «Poner la huella» y «Continuar con Google»; al volver, sigue sola. */
  var freshUntil = q.get("fresh") === "yes" ? Infinity : 0;
  function reauth(what, done) {
    var FB = window.FB;
    if (Date.now() < freshUntil) { done(); return; }
    var d = FB.sheet({ icon: "shield-check", title: "Confirmá que sos vos", subtitle: "Antes de " + what,
      body: '<p class="t-body" style="margin:0">Lo que da acceso pide la huella o Google de los últimos 5 minutos en este celular.</p>',
      footClass: "stack-foot",
      foot: '<button class="btn btn-dark lg" data-a="print"><i class="icon" data-icon="fingerprint"></i>Poner la huella</button><button class="btn lg" data-a="google"><span class="g-mark" aria-hidden="true">G</span>Continuar con Google</button><button class="btn btn-plain" data-close>Cancelar</button>' });
    function ok(b, note) { FB.busy(b, 1100, note, function () { freshUntil = Date.now() + 5 * 60 * 1000; d.close("ok"); setTimeout(done, 120); }); }
    FB.$('[data-a="print"]', d.el).addEventListener("click", function () { FB.vibrate([10, 40, 10]); ok(this, "Esperando la huella…"); });
    FB.$('[data-a="google"]', d.el).addEventListener("click", function () { ok(this, "Esperando a Google…"); });
  }
  function quietDialogs() { /* en el celular no hay marca del teclado */ }

  /* 02 · R7.3: en el celular, la descripción corta y, plegada debajo, la larga, que se abre al tocarla */
  function descFold(r, cls) {
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    if (!r.short && !r.desc) return '<div class="' + cls + ' none">Sin descripción</div>';
    if (!r.desc || !r.short || r.desc === r.short) return '<div class="' + cls + '">' + esc(r.short || r.desc) + "</div>";
    return '<details class="ds-fold"><summary class="' + cls + '">' + esc(r.short) + '</summary><div class="ds-long">' + esc(r.desc) + "</div></details>";
  }
  var api = window.PEOPLE_DATA = {
    applyCore: applyCore, core: false,
    reauth: reauth, quietDialogs: quietDialogs,
    GROUPS: GROUPS, PERMS: PERMS, ALL: ALL, SUPER_PERMS: SUPER_PERMS, ROLES: ROLES, PEOPLE: PEOPLE,
    role: role, person: person, descFold: descFold, displayName: displayName, initials: initials, permsOf: permsOf, holders: holders,
    closure: closure, includedBy: includedBy, norm: norm, viewer: VIEWER, viewerCan: viewerCan, hasMoreThanViewer: hasMoreThanViewer,
    asState: as || "all",
    fresh: q.get("fresh") === "yes"
  };
})();
