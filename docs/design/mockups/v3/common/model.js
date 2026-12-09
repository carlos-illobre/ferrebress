/* Ferrebress · Versión 3 · El modelo de la maqueta
   Lo que no es dibujo: quién entró y sus permisos (02 · R7.1), el menú con sus partes y opciones (00 · R1.1, R1.2),
   los números al lado de cada opción (R1.9), el estado de la conexión y del vínculo, y los formatos (00 · R8).
   El estado sale de la dirección (?who=seller&net=off&link=direct&case=…) y lo cambia el panel «Estados». */
(function () {
  "use strict";
  var V3 = window.V3 = window.V3 || {};
  var Q = new URLSearchParams(location.search);

  /* ---------------- El estado de la maqueta ---------------- */
  var S = V3.S = {
    who: Q.get("who") === "seller" ? "seller" : "admin",
    net: ["on", "sending", "off", "late"].indexOf(Q.get("net")) >= 0 ? Q.get("net") : "on",
    link: ["none", "direct", "server", "off", "waiting", "nonet"].indexOf(Q.get("link")) >= 0 ? Q.get("link") : "direct",
    notice: Q.get("notice") || "",
    ow: Q.get("ow") === "1",                    // el dispositivo tiene «Trabajar sin conexión» (15)
    "case": Q.get("case") || "",
    folded: Q.get("folded") === "1",            // el plano plegado (solo para mostrarlo; al abrir arranca abierto, R1.6)
    env: Q.get("env") === "test" ? "test" : "",  // el ambiente de pruebas: la cinta de obra (00 · R10)
    copy: Q.get("copy") === "old" ? "old" : ""    // la copia del catálogo para trabajar sin conexión, vieja (15 · R6.2)
  };
  /* Las categorías de gastos: una sola lista, la misma en la caja, en Gastos y en Configuración. */
  V3.EXPENSE_CATS = ["Sueldos", "Alquiler", "Servicios", "Impuestos", "Flete", "Mantenimiento", "Limpieza", "Librería", "Comida", "Otros"];
  /* Lo que viaja de una pantalla a otra al navegar (quién entró, la conexión, el vínculo, el ambiente y el período; los casos no) */
  V3.carry = function () {
    var p = new URLSearchParams();
    if (S.who !== "admin") p.set("who", S.who);
    if (S.net !== "on") p.set("net", S.net);
    if (S.link !== "direct") p.set("link", S.link);
    if (S.ow) p.set("ow", "1");
    if (S.copy) p.set("copy", S.copy);
    if (S.env) p.set("env", S.env);
    if (S.per && S.per !== "month") p.set("per", S.per);   // el período de Negocio (14 · R10.1)
    var s = p.toString(); return s ? "?" + s : "";
  };

  /* ---------------- Las personas ---------------- */
  V3.PEOPLE = { admin: { name: "Lucía Ferreyra", initials: "LF", roles: "Administrador" }, seller: { name: "Marcos Paz", initials: "MP", roles: "Vendedor" } };
  V3.me = function () { return V3.PEOPLE[S.who]; };

  /* ---------------- Los permisos (02 · R7.1), los mismos de la versión 2 ---------------- */
  var ALL = ["Ver las personas", "Administrar personas", "Cortar sesiones y huellas", "Administrar roles", "Ver quién hizo qué",
    "Vender", "Poner precio a mano", "Hacer descuentos sobre el tope", "Vender en cuenta corriente", "Vender sobre el límite", "Ver las ventas del día",
    "Ver ventas de otros días", "Anular ventas del día", "Anular ventas de cualquier día", "Registrar devoluciones", "Aceptar cambios sin la venta", "Ver lo que no se vendió",
    "Ver costos", "Administrar proveedores", "Cargar listas", "Cambiar márgenes", "Cambiar los datos de un producto", "Unir productos", "Chatear con la IA",
    "Ajustar stock", "Contar stock", "Encargar compras", "Recibir mercadería", "Anular compras", "Registrar pagos a proveedores", "Ver la deuda con proveedores",
    "Ver clientes", "Administrar clientes", "Cobrar cuentas corrientes", "Devolver saldo a favor",
    "Cerrar la caja", "Mover dinero de la caja", "Ver los cierres de caja", "Ajustar la caja",
    "Ver cómo va el negocio", "Ver la ganancia", "Cargar gastos", "Atender mejoras y errores", "Ver procesos", "Dibujar procesos", "Trabajar sin conexión",
    "Cambiar los ajustes", "Revisar las anomalías", "Cambiar la clave de la IA", "Cargar el certificado de ARCA"];
  var SUPER_ONLY = ["Cambiar la clave de la IA", "Cargar el certificado de ARCA"];
  var ROLE = {
    admin: ALL.filter(function (p) { return SUPER_ONLY.indexOf(p) < 0; }),
    seller: ["Vender", "Vender en cuenta corriente", "Registrar devoluciones", "Cobrar cuentas corrientes", "Cerrar la caja",
      "Mover dinero de la caja", "Contar stock", "Recibir mercadería", "Ver procesos"]
  };
  var warned = {};
  V3.can = function (perm) {
    if (!perm) return true;
    if (Array.isArray(perm)) return perm.some(V3.can);
    if (ALL.indexOf(perm) < 0) { if (!warned[perm]) { warned[perm] = true; console.warn("V3.can: «" + perm + "» no es un permiso de 02 · R7.1"); } return S.who === "admin"; }
    if (SUPER_ONLY.indexOf(perm) >= 0) return S["case"] === "super";
    return ROLE[S.who].indexOf(perm) >= 0;
  };
  V3.holders = function (perm) {
    var list = Array.isArray(perm) ? perm : [perm];
    var seller = list.some(function (p) { return ROLE.seller.indexOf(p) >= 0; });
    return "Lucía Ferreyra (Administrador), Héctor Bustos (Superadministrador)" + (seller ? " y quien tiene el rol Vendedor" : "");
  };
  V3.PERMS_ALL = ALL;

  /* ---------------- El menú: los lugares del local y sus cajones (00 · R1.1, R1.2) ----------------
     Cada lugar (parte) es un cuarto del plano; cada opción (pestaña), un cajón de la cajonera de ese cuarto.
     [id, nombre, permiso, número, tono del número] */
  var CASH_ANY = ["Mover dinero de la caja", "Ver los cierres de caja", "Cerrar la caja"];
  V3.ROOMS = [
    { id: "sell", name: "Vender", place: "El mostrador", key: "V", drawers: [
      ["sale", "Vender", "Vender"], ["today-sales", "Ventas del día", "Vender"], ["quotes", "Presupuestos", "Vender"], ["customer-orders", "Pedidos de clientes", "Vender"]] },
    { id: "cash", name: "Caja", place: "La caja", key: "J", desktopOnly: true, drawers: [
      ["cash-register", "Caja", CASH_ANY], ["register-closings", "Cierres", ["Ver los cierres de caja", "Ajustar la caja"]]] },
    { id: "catalog", name: "Catálogo", place: "La cajonera", key: "C", drawers: [
      ["products", "Productos"], ["price-lists", "Listas"], ["duplicates", "Duplicados", "Unir productos", 6], ["free-items", "Ítems libres", "Cargar listas"]] },
    { id: "deposit", name: "Depósito", place: "El depósito", key: "D", drawers: [
      ["stock", "Stock", null, 4], ["faulty", "Fallados"], ["to-buy", "Para comprar", "Encargar compras"], ["purchase-orders", "Pedidos a proveedores", "Encargar compras"],
      ["receive", "Recibir", ["Recibir mercadería", "Anular compras"]], ["counts", "Conteos", ["Contar stock", "Ajustar stock"]]] },
    { id: "business", name: "Negocio", place: "La oficina", key: "N", drawers: [
      ["overview", "Resumen", "Ver cómo va el negocio"], ["business-sales", "Ventas", "Ver cómo va el negocio"], ["business-purchases", "Compras", "Ver la deuda con proveedores"],
      ["inventory", "Inventario", ["Ver cómo va el negocio", "Ver la ganancia"]], ["expenses", "Gastos", ["Ver la ganancia", "Cargar gastos"]], ["accountant", "Para el contador", "Ver la ganancia"],
      ["customers", "Clientes"], ["suppliers-debt", "Proveedores", null, 2], ["not-sold", "Lo que no se vendió", "Ver lo que no se vendió"]] },
    { id: "more", name: "Más", place: "La trastienda", key: "M", drawers: [
      ["processes", "Procesos", "Ver procesos", null, null, "hammer", "Los pasos guardados para las tareas de todos los días"],
      ["tickets", "Mejoras y errores", null, 2, "own", "mailbox", "Avisar algo que anda mal o pedir una mejora, y seguir tus avisos"],
      ["users", "Usuarios", ["Ver las personas", "Administrar roles", "Ver quién hizo qué"], null, null, "key", "Quién entra, con qué llaves, y quién hizo qué"],
      ["device-settings", "Configuración", null, null, null, "gear", "Lo de este dispositivo: la hora, sin conexión y tus dispositivos"],
      ["administration", "Administración", null, 3, "bad", "wrench", "Los ajustes para todos, las anomalías y la IA"],
      ["manual", "Manual", null, null, null, "book", "Cómo se usa cada pantalla, paso a paso", "soon"]] }
  ];
  function drawerObj(t) { return { id: t[0], name: t[1], perm: t[2], count: t[3] || null, tone: t[4] || "bad", icon: t[5], desc: t[6], soon: t[7] === "soon" }; }
  V3.drawersOf = function (roomId, device) {
    var r = V3.ROOMS.filter(function (x) { return x.id === roomId; })[0]; if (!r) return [];
    var list = r.drawers.map(drawerObj);
    // En el celular, Caja es un cajón fijo de Vender, al lado de Vender: nunca va a «Más» (00 · R1.1, R1.11)
    if (device === "phone" && roomId === "sell") { var cash = drawerObj(V3.ROOMS[1].drawers[0]); cash.fixed = true; list.splice(1, 0, cash); }
    return list.filter(function (d) { return V3.can(d.perm); });
  };
  V3.roomsFor = function (device) {
    return V3.ROOMS.filter(function (r) { return !(device === "phone" && r.desktopOnly) && (r.id === "more" || V3.drawersOf(r.id, device).length); });
  };
  /* El número de un lugar: la suma de sus cajones; el de Más, solo lo que pide hacer algo (R1.9) */
  V3.roomCount = function (roomId, device) {
    var n = 0; V3.drawersOf(roomId, device).forEach(function (d) { if (d.count && d.tone !== "own") n += d.count; });
    return n || null;
  };
  V3.roomOf = function (screenId) {
    for (var i = 0; i < V3.ROOMS.length; i++) for (var j = 0; j < V3.ROOMS[i].drawers.length; j++) if (V3.ROOMS[i].drawers[j][0] === screenId) return V3.ROOMS[i].id;
    return null;
  };

  /* ---------------- Los formatos (00 · R8) ---------------- */
  V3.money = function (n) { if (n == null) return "—"; var neg = n < 0; n = Math.round(Math.abs(n)); return (neg ? "− " : "") + "$ " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  V3.num = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  V3.qty = function (n, unit) { var s = (Math.round(n * 100) / 100).toString().replace(".", ","); return s + " " + (unit || "un."); };
  V3.short = function (n) { if (Math.abs(n) >= 1e6) return "$ " + (Math.round(n / 1e5) / 10).toString().replace(".", ",") + " M"; if (Math.abs(n) >= 1e3) return "$ " + Math.round(n / 1e3) + " mil"; return V3.money(n); };
  V3.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
})();
