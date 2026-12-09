/* Versión 2 · Administración (06) para los dos dispositivos: los permisos del capítulo, las pestañas de
   Más → Administración, los ajustes para todos (R1 a R22), las anomalías (R9), los archivos de las listas (R10),
   la IA (R13; 08 · R11) y los lectores (08 · R5.8). Se carga después de kit.js:
     FB2.adm.can(permiso)      los permisos de este capítulo, que el kit no conoce
     FB2.adm.tabs()            las pestañas de Administración, según los permisos
     FB2.adm.GROUPS            los ajustes, por grupo, con su rango y su valor de arranque
     FB2.adm.ANOMALIES         las anomalías de ejemplo, con su detalle
     FB2.adm.FILES, AI, READERS
   Sin cambiar el kit: suma sus pantallas a la lista de hechas (para que el marco las abra) y los íconos que le
   faltan al kit, como pide icons.js. */
(function () {
  "use strict";
  var S = FB2.S, D = window.D2, CAT = window.CAT, esc = FB2.esc;

  /* Las pantallas del bloque B ya hechas: el marco las abre aunque todavía no estén en ready.js */
  ["administration", "anomalies", "list-files", "ai-settings", "readers", "processes", "process", "process-editor"].forEach(function (id) {
    window.FB2_READY = window.FB2_READY || []; if (window.FB2_READY.indexOf(id) < 0) window.FB2_READY.push(id);
  });

  /* Íconos que no están en el kit (Fluent UI System Icons, MIT, 20 px) */
  var I = window.I2;
  I["key"] = '<path d="M12.5 2a5.5 5.5 0 0 0-5.24 7.17L2.15 14.3a.5.5 0 0 0-.15.35v2.85c0 .28.22.5.5.5h2.5a.5.5 0 0 0 .5-.5V16h1.5a.5.5 0 0 0 .5-.5V14h1.5a.5.5 0 0 0 .35-.15l1.48-1.48A5.5 5.5 0 1 0 12.5 2M8 7.5a4.5 4.5 0 1 1 3.27 4.33.5.5 0 0 0-.5.13L9.3 13.43H7.5a.5.5 0 0 0-.5.5V15H5.5a.5.5 0 0 0-.5.5V17H3v-2.15l5.08-5.08a.5.5 0 0 0 .12-.51A4.5 4.5 0 0 1 8 7.5M14 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2"/>';
  I["key-f"] = I["key"];
  I["zoom-in"] = '<path d="M8.5 5.5a.5.5 0 0 0-1 0V7H6a.5.5 0 0 0 0 1h1.5v1.5a.5.5 0 0 0 1 0V8H10a.5.5 0 0 0 0-1H8.5zM8 2a6 6 0 0 1 4.62 9.83l4.74 4.75a.5.5 0 0 1-.63.76l-.07-.06-4.75-4.74A6 6 0 1 1 8 2m0 1a5 5 0 1 0 0 10A5 5 0 0 0 8 3"/>';
  I["zoom-out"] = '<path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1zM8 2a6 6 0 0 1 4.62 9.83l4.74 4.75a.5.5 0 0 1-.63.76l-.07-.06-4.75-4.74A6 6 0 1 1 8 2m0 1a5 5 0 1 0 0 10A5 5 0 0 0 8 3"/>';
  I["arrow-redo"] = '<path d="M16 3.5a.5.5 0 0 0-1 0v4.79l-3.22-2.82A6.03 6.03 0 0 0 2.9 6.27 6.12 6.12 0 0 0 2.65 13a.5.5 0 0 0 .9-.43 5.12 5.12 0 0 1 .2-5.63 5.03 5.03 0 0 1 7.38-.71L14.3 9H9.5a.5.5 0 0 0 0 1h6a.5.5 0 0 0 .5-.5z"/>';
  I["arrow-redo-f"] = I["arrow-redo"];
  I["flowchart"] = '<path d="M4.5 3A1.5 1.5 0 0 0 3 4.5v3C3 8.33 3.67 9 4.5 9h1v2.5c0 .83.67 1.5 1.5 1.5h4v1.5c0 .83.67 1.5 1.5 1.5h3c.83 0 1.5-.67 1.5-1.5v-3c0-.83-.67-1.5-1.5-1.5h-3c-.83 0-1.5.67-1.5 1.5V12H7a.5.5 0 0 1-.5-.5V9h1C8.33 9 9 8.33 9 7.5v-3C9 3.67 8.33 3 7.5 3zM4 4.5c0-.28.22-.5.5-.5h3c.28 0 .5.22.5.5v3a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5zm8 7c0-.28.22-.5.5-.5h3c.28 0 .5.22.5.5v3a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5z"/>';
  I["flowchart-f"] = I["flowchart"];
  I["globe-clock"] = '<path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16m0 1a7 7 0 1 1 0 14 7 7 0 0 1 0-14m-.5 2.5a.5.5 0 0 1 1 0V10h3a.5.5 0 0 1 0 1H10a.5.5 0 0 1-.5-.5z"/>';
  I["storage"] = '<path d="M4 5c0-1.66 2.69-3 6-3s6 1.34 6 3v10c0 1.66-2.69 3-6 3s-6-1.34-6-3zm1 0c0 .3.24.76 1.02 1.2C6.92 6.7 8.3 7 10 7s3.08-.31 3.98-.8C14.76 5.76 15 5.3 15 5s-.24-.76-1.02-1.2C13.08 3.3 11.7 3 10 3s-3.08.31-3.98.8C5.24 4.24 5 4.7 5 5m10 1.72C13.88 7.52 12.07 8 10 8s-3.88-.48-5-1.28V10c0 .3.24.76 1.02 1.2.9.5 2.28.8 3.98.8s3.08-.31 3.98-.8c.78-.44 1.02-.9 1.02-1.2zm0 5C13.88 12.52 12.07 13 10 13s-3.88-.48-5-1.28V15c0 .3.24.76 1.02 1.2.9.5 2.28.8 3.98.8s3.08-.31 3.98-.8c.78-.44 1.02-.9 1.02-1.2z"/>';
  I["storage-f"] = I["storage"];

  /* ---------------- Los permisos de este capítulo (06 · R1.4, R9.3; 17 · R1.2) ----------------
     El kit no los conoce: el Vendedor no tiene ninguno; el Administrador tiene todos menos los dos del
     Superadministrador (la clave de la IA y el certificado de ARCA), que se ven con el caso «Superadministrador». */
  var SUPER = ["Cambiar la clave de la IA", "Cargar el certificado de ARCA"];
  var SELLER_LACKS = ["Cambiar los ajustes", "Revisar las anomalías", "Dibujar procesos"];
  function can(p) {
    if (SUPER.indexOf(p) >= 0) return S["case"] === "super";
    if (S.who === "seller" && SELLER_LACKS.indexOf(p) >= 0) return false;
    return FB2.can(p);
  }
  var HOLDERS = { "Cambiar los ajustes": "Lucía Ferreyra (Administrador) y Héctor Bustos (Superadministrador)", "Revisar las anomalías": "Lucía Ferreyra (Administrador) y Héctor Bustos (Superadministrador)",
    "Cambiar la clave de la IA": "Héctor Bustos (Superadministrador)", "Cargar el certificado de ARCA": "Héctor Bustos (Superadministrador)", "Dibujar procesos": "Lucía Ferreyra (Administrador) y Héctor Bustos (Superadministrador)" };

  /* ---------------- Las anomalías: cuántas abiertas (R9.5) ---------------- */
  var openCount = function () { return ANOMALIES.filter(function (a) { return a.state === "open"; }).length; };

  /* ---------------- Las pestañas de Más → Administración ---------------- */
  function tabs() {
    var t = [{ id: "administration", name: "Ajustes", icon: "settings" }];
    if (can("Revisar las anomalías")) t.push({ id: "anomalies", name: "Anomalías", icon: "alert", count: openCount() || null, tone: "bad" });
    if (can("Ver costos")) t.push({ id: "list-files", name: "Archivos de listas", icon: "storage" });
    t.push({ id: "ai-settings", name: "IA", icon: "sparkle" }, { id: "readers", name: "Lectores", icon: "table" });
    return t;
  }

  /* ---------------- Los ajustes (R1.3 y R3 a R22) ----------------
     type: choice (de una lista) · number (con min, max, unit, dec) · quick (los cinco márgenes) · pay (recargo por medio)
           plans (las cuotas) · cats (categorías de gastos) · text (datos del negocio) · arca · tz · link · same */
  var STEPS = [["0.01", "Sin redondeo"], ["0.05", "$ 0,05"], ["0.1", "$ 0,10"], ["0.5", "$ 0,50"], ["1", "$ 1"], ["5", "$ 5"], ["10", "$ 10"], ["50", "$ 50"], ["100", "$ 100"], ["500", "$ 500"], ["1000", "$ 1.000"], ["5000", "$ 5.000"], ["10000", "$ 10.000"]];
  var GROUPS = [
    { id: "prices", key: "P", name: "Precios", icon: "tag", sum: "Redondeo, márgenes rápidos, costos viejos y fotos",
      help: "El redondeo y los márgenes rápidos son los que más se notan en el mostrador: el precio que se cobra y las teclas 1 a 5 de la ficha de un producto.",
      items: [
        { id: "step", name: "Redondeo", desc: "El precio que calcula el sistema sube al múltiplo siguiente de este paso. Siempre para arriba.", type: "choice", options: STEPS, value: "1000", def: "1000", confirm: true, wide: true },
        { id: "quick", name: "Márgenes rápidos", desc: "Los cinco atajos de la ficha de un producto, con las teclas 1 a 5. Cambiarlos no toca ningún producto.", type: "quick", value: [300, 200, 100, 50, 25], def: "300, 200, 100, 50 y 25 %", min: 1, max: 10000 },
        { id: "old", name: "Un costo es viejo a los", desc: "Pasados estos días, el costo de una lista no cuenta para elegir el proveedor más barato.", type: "number", value: 90, def: 90, min: 7, max: 730, unit: "días" },
        { id: "photo", name: "Tamaño máximo de una foto", desc: "Vale para las fotos de productos que se pongan desde ahora. En qué tamaño se guarda lo decide el sistema.", type: "number", value: 20, def: 20, min: 1, max: 30, unit: "MB" }] },
    { id: "lists", key: "L", name: "Listas de precios", icon: "text-bullet-list-square", sum: "Para revisar, bajas, archivos y el dólar",
      help: "Valen desde la lista siguiente que se sube; una lista que ya está en espera se vuelve a mirar con los valores nuevos.",
      items: [
        { id: "review", name: "Marcar «para revisar» si un costo cambia más de", desc: "Al ver qué cambia una lista. Compras usa el mismo número para comparar lo pagado con la lista.", type: "number", value: 50, def: 50, min: 1, max: 1000, unit: "%" },
        { id: "drops", name: "Avisar antes de aplicar si da de baja más de", desc: "De los productos de ese proveedor.", type: "number", value: 20, def: 20, min: 1, max: 100, unit: "%" },
        { id: "rate", name: "Cotización del dólar", desc: "Cuántos pesos vale un dólar, para las listas en dólares. Cambiarla recalcula sus precios.", type: "number", value: 1180, def: null, min: 0.01, max: 1000000, unit: "$ por US$", dec: 2, confirm: true, since: "Desde el 2/12" },
        { id: "rateDays", name: "Avisar si la cotización no cambia en", desc: "Queda la anomalía «Cotización sin actualizar», si hay costos en dólares.", type: "number", value: 7, def: 7, min: 1, max: 90, unit: "días" },
        { head: "Los archivos" },
        { id: "maxFile", name: "Tamaño máximo del archivo de una lista", desc: "Uno más grande no se sube.", type: "number", value: 30, def: 30, min: 1, max: 100, unit: "MB" },
        { id: "rows", name: "Preguntar antes de leer una planilla de más de", desc: "No es un tope: es cuándo se pregunta, porque tarda.", type: "number", value: 200000, def: 200000, min: 1000, max: 10000000, unit: "filas" },
        { id: "store", name: "Entre todos los archivos, hasta", desc: "Al pasarlo se borran los más viejos; el más nuevo queda siempre.", type: "number", value: 100, def: 100, min: 10, max: 100000, unit: "MB", go: ["list-files", "Ver los archivos"] },
        { id: "never", name: "Borrar el de una lista que nunca se aplicó a los", desc: "Días desde que se subió.", type: "number", value: 30, def: 30, min: 1, max: 3650, unit: "días" },
        { id: "readers", name: "Lectores", desc: "Los lectores de cada proveedor: de dónde salió cada uno y cuál está activo.", type: "link", go: ["readers", "Ir a Lectores"] }] },
    { id: "ai", key: "I", name: "IA", icon: "sparkle", sum: "Prendida · US$ 12,60 de US$ 20 este mes",
      help: "Todo lo de la IA está en su pestaña: el interruptor general, el de cada uso, el modelo, el tope y la clave.",
      items: [{ id: "ai", name: "La IA", desc: "La aplicación anda entera sin IA. Prendida, ayuda a leer listas, buscar duplicados y cargar comprobantes.", type: "link", go: ["ai-settings", "Ir a IA"], value: "Prendida · US$ 12,60 de US$ 20" }] },
    { id: "sell", key: "V", name: "Vender", icon: "cart", sum: "Descuento 10 %, recargos, cuotas, plazos",
      help: "Valen desde la venta siguiente: una venta ya cobrada no cambia.",
      items: [
        { id: "disc", name: "Tope de descuento", desc: "Hasta acá descuenta cualquiera con «Vender». Con 0, todo descuento pide el permiso.", type: "number", value: 10, def: 10, min: 0, max: 100, unit: "%" },
        { id: "held", name: "Ventas en espera", desc: "Cuántas a la vez en cada dispositivo.", type: "number", value: 5, def: 5, min: 1, max: 20, unit: "ventas" },
        { id: "pay", name: "Recargo o descuento por medio de pago", desc: "Positivo es recargo, negativo es descuento. De −50 % a 100 %.", type: "pay", value: [["Efectivo", 0], ["Débito", 0], ["Transferencia o QR", -5], ["Cuenta corriente", 0]], def: "0 % cada uno", min: -50, max: 100 },
        { id: "plans", name: "Cuotas de Crédito", desc: "Cada cantidad de cuotas con su recargo. De 1 a 12 renglones.", type: "plans", value: [[1, 0], [3, 10], [6, 18], [12, 35]], def: "1, 3 y 6 cuotas con 0 %" },
        { id: "quote", name: "Vigencia de los presupuestos", desc: "También el precio de un pedido de cliente.", type: "number", value: 7, def: 7, min: 1, max: 90, unit: "días" },
        { id: "pickup", name: "Días para retirar un pedido de cliente", desc: "Desde el aviso hasta «Sin retirar».", type: "number", value: 30, def: 30, min: 1, max: 365, unit: "días" },
        { id: "returns", name: "Plazo de cambios y devoluciones", desc: "Los días desde la venta.", type: "number", value: 15, def: 15, min: 1, max: 365, unit: "días" },
        { id: "warranty", name: "Garantía de lo fallado", desc: "Los meses en que se acepta algo fallado.", type: "number", value: 6, def: 6, min: 1, max: 60, unit: "meses" },
        { id: "offdiff", name: "Diferencia de precio sin conexión", desc: "Desde este porcentaje, una venta hecha sin conexión va a las anomalías.", type: "number", value: 10, def: 10, min: 1, max: 100, unit: "%" }] },
    { id: "invoice", key: "F", name: "La factura", icon: "receipt", sum: "DNI desde $ 400.000, plazos y ARCA",
      help: "El CUIT y el certificado de ARCA los carga solo el Superadministrador: el certificado no se vuelve a mostrar.",
      items: [
        { id: "dni", name: "Pedir el DNI desde", desc: "Una venta a consumidor final de este total o más pide el DNI del comprador.", type: "number", value: 400000, def: null, defText: "se carga al instalar", min: 1, max: 1000000000, unit: "$", money: true },
        { id: "pending", name: "Reintentar una factura pendiente durante", desc: "Después queda la anomalía «Factura sin emitir».", type: "number", value: 5, def: 5, min: 1, max: 10, unit: "días" },
        { id: "link", name: "El enlace al PDF vence a los", desc: "El que se manda por WhatsApp.", type: "number", value: 30, def: 30, min: 1, max: 365, unit: "días" },
        { id: "arca", name: "CUIT y certificado de ARCA", desc: "Para emitir las facturas. Lo carga quien tiene «Cargar el certificado de ARCA».", type: "arca" },
        { id: "biz", name: "Los datos del negocio", desc: "Los que llevan la factura y su PDF.", type: "link", go: ["#business", "Ver en «El negocio»"] }] },
    { id: "deposit", key: "D", name: "Depósito", icon: "box-multiple", sum: "Ajuste grande y conteos A, B y C",
      help: "El ajuste grande es también el tope de las diferencias de un conteo. Los de los conteos valen desde la próxima vez que se abre «Para contar».",
      items: [
        { id: "bigPct", name: "Ajuste grande: más de", desc: "Un ajuste que pasa este porcentaje y la cantidad de abajo, las dos, va a las anomalías.", type: "number", value: 50, def: 50, min: 1, max: 1000, unit: "%" },
        { id: "bigQty", name: "Ajuste grande: y más de", desc: "En la unidad de cada producto.", type: "number", value: 10, def: 10, min: 1, max: 10000, unit: "un." },
        { head: "Los conteos" },
        { id: "days", name: "Ventas que se miran para ordenar", desc: "Para saber cuáles son los A, los B y los C.", type: "number", value: 90, def: 90, min: 30, max: 365, unit: "días" },
        { id: "pa", name: "Lo que más se mueve: los A", desc: "Los A y los B juntos no pasan de 100 %.", type: "number", value: 80, def: 80, min: 50, max: 95, unit: "%" },
        { id: "pb", name: "Lo que sigue: los B", desc: "Lo demás son los C.", type: "number", value: 15, def: 15, min: 1, max: 49, unit: "%" },
        { id: "ma", name: "Contar los A cada", desc: "", type: "number", value: 1, def: 1, min: 1, max: 12, unit: "meses" },
        { id: "mb", name: "Contar los B cada", desc: "", type: "number", value: 3, def: 3, min: 1, max: 24, unit: "meses" },
        { id: "mc", name: "Contar los C cada", desc: "", type: "number", value: 6, def: 6, min: 1, max: 36, unit: "meses" },
        { id: "openc", name: "Un conteo abierto va a las anomalías a los", desc: "", type: "number", value: 7, def: 7, min: 1, max: 90, unit: "días" }] },
    { id: "buy", key: "C", name: "Compras", icon: "shopping-bag", sum: "Atrasado a los 7 días, comprobantes",
      help: "El porcentaje «para revisar» con que Compras compara lo pagado con la lista está en Listas de precios.",
      items: [
        { id: "late", name: "Un pedido a un proveedor está «Atrasado» a los", desc: "Desde que se envió.", type: "number", value: 7, def: 7, min: 1, max: 90, unit: "días" },
        { id: "tot", name: "Diferencia en el total de un comprobante", desc: "Desde esta diferencia con la suma de sus renglones va a las anomalías. Con 0, cualquiera.", type: "number", value: 1000, def: 1000, min: 0, max: 1000000, unit: "$", money: true },
        { id: "photos", name: "Fotos por comprobante", desc: "", type: "number", value: 10, def: 10, min: 1, max: 30, unit: "fotos" },
        { id: "pdf", name: "Tamaño máximo del PDF de un comprobante", desc: "", type: "number", value: 10, def: 10, min: 1, max: 50, unit: "MB" }] },
    { id: "cust", key: "T", name: "Clientes", icon: "people", sum: "Deuda atrasada a los 30 días",
      help: "Con 30, una deuda está atrasada desde el día 31.",
      items: [{ id: "lateDebt", name: "Una deuda está «Atrasada» después de", desc: "Los días desde la venta.", type: "number", value: 30, def: 30, min: 1, max: 365, unit: "días" }] },
    { id: "cash", key: "J", name: "Caja y negocio", icon: "money", sum: "Diferencia $ 1.000, fondo, categorías de gastos",
      help: "Las categorías se usan para los gastos de la caja y para los que no salen de ella. Una con gastos se da de baja: sus gastos la conservan.",
      items: [
        { id: "diff", name: "Diferencia de caja que se acepta", desc: "Hasta acá un cierre se guarda sin ir a las anomalías. Vale también contra el posnet y el banco.", type: "number", value: 1000, def: 1000, min: 0, max: 1000000, unit: "$", money: true },
        { id: "fund", name: "Fondo para el cambio", desc: "Lo que se propone dejar en la caja al cerrar.", type: "number", value: 30000, def: null, defText: "se carga al instalar", min: 0, max: 10000000, unit: "$", money: true },
        { id: "notClosed", name: "Avisar si la caja no se cerró en", desc: "Queda la anomalía «La caja no se cerró».", type: "number", value: 2, def: 2, min: 1, max: 30, unit: "días" },
        { id: "noRot", name: "Un producto con stock «no rota» sin ventas en", desc: "", type: "number", value: 90, def: 90, min: 30, max: 730, unit: "días" },
        { id: "cats", name: "Categorías de gastos", desc: "Siempre queda al menos una. El nombre no se repite.", type: "cats", value: [["Sueldos", true, 14], ["Alquiler", true, 11], ["Servicios", true, 32], ["Impuestos", true, 9], ["Flete", true, 6], ["Mantenimiento", true, 3], ["Otros", true, 21], ["Publicidad", false, 2]] }] },
    { id: "business", key: "N", name: "El negocio", icon: "building-retail", sum: "Buenos Aires · datos de la factura",
      help: "La zona horaria se fija al instalar y no se cambia desde la aplicación: cambiarla correría el día de las ventas y el cierre de caja.",
      items: [
        { id: "tz", name: "Zona horaria", desc: "Se fijó al instalar. Es la misma para todos.", type: "tz", value: "Buenos Aires" },
        { head: "Los datos que lleva la factura" },
        { id: "rs", name: "Razón social", desc: "", type: "text", value: "Ferrebress de Hernán Ferreyra" },
        { id: "addr", name: "Domicilio", desc: "", type: "text", value: "Av. 7 N.º 1234, La Plata" },
        { id: "iva", name: "Condición frente al IVA", desc: "", type: "choice", options: [["ri", "Responsable inscripto"], ["mono", "Monotributista"]], value: "ri" },
        { id: "pos", name: "Punto de venta", desc: "El número que da ARCA.", type: "number", value: 3, def: null, defText: "se carga", min: 1, max: 99999, unit: "" },
        { id: "phone", name: "Teléfono", desc: "", type: "text", value: "221 555-0100" },
        { id: "logo", name: "Logo", desc: "Va arriba de la factura y del PDF.", type: "logo" }] },
    { id: "access", key: "A", name: "Acceso", icon: "lock-closed", sum: "Sesión 60 min y 8 h, vínculo 30 días, la entrada",
      help: "Valen en el momento para todas las sesiones y todos los vínculos, también los abiertos. Si una sesión ya pasó el tiempo nuevo, se termina en su próximo pedido y la persona ve la entrada sin perder nada.",
      items: [
        { id: "idle", name: "La sesión se cierra sin uso a los", desc: "Para todos los roles.", type: "choice", options: [["15", "15 min"], ["30", "30 min"], ["60", "60 min"], ["120", "120 min"]], value: "60", def: "60" },
        { id: "max", name: "Y siempre, desde que se entró, a las", desc: "", type: "choice", options: [["4", "4 h"], ["8", "8 h"], ["12", "12 h"], ["24", "24 h"]], value: "8", def: "8" },
        { id: "linkDays", name: "Un vínculo dura", desc: "Desde la última vez que el celular y la computadora estuvieron en espejo.", type: "number", value: 30, def: 30, min: 1, max: 365, unit: "días" },
        { head: "La entrada" },
        { id: "offHours", name: "Entrar sin conexión hasta", desc: "Horas desde el último contacto con el servidor. Son también las horas para trabajar sin conexión. Más horas es más tiempo en que un celular perdido se abre sin que el servidor se entere.", type: "choice", options: [["4", "4 h"], ["8", "8 h"], ["12", "12 h"], ["24", "24 h"], ["48", "48 h"], ["72", "72 h"]], value: "24", def: "24" },
        { id: "gmin", name: "Intentos con Google por minuto", desc: "En cada dispositivo.", type: "number", value: 10, def: 10, min: 3, max: 60, unit: "por minuto" },
        { id: "fmin", name: "Intentos con la huella por minuto", desc: "En cada dispositivo.", type: "number", value: 20, def: 20, min: 3, max: 60, unit: "por minuto" },
        { id: "fail", name: "Intentos fallidos por hora", desc: "En cada cuenta.", type: "number", value: 20, def: 20, min: 5, max: 100, unit: "por hora" }] },
    { id: "offline", key: "S", name: "Sin conexión", icon: "cloud-off", sum: "24 h, copia vieja a los 3 días",
      help: "Cada dispositivo los recibe con su próximo pedido al servidor; uno sin conexión sigue con los que tenía.",
      items: [
        { id: "same", name: "Horas para trabajar sin conexión", desc: "Son las mismas que para entrar sin conexión.", type: "same", value: "24 h", go: ["#access", "Cambiar en «Acceso»"] },
        { id: "copy", name: "La copia avisa que está vieja a los", desc: "", type: "number", value: 3, def: 3, min: 1, max: 30, unit: "días" },
        { id: "red", name: "La luz se pone en rojo con algo sin mandar hace", desc: "", type: "number", value: 4, def: 4, min: 1, max: 24, unit: "horas" }] },
    { id: "more", key: "M", name: "Mejoras y procesos", icon: "flash", sum: "3 fotos por aviso, 50 procesos de 60 pasos",
      help: "Bajar un tope de procesos no borra nada: lo que ya lo pasa queda, y no deja agregar más.",
      items: [
        { id: "tphotos", name: "Fotos por aviso", desc: "En Mejoras y errores.", type: "number", value: 3, def: 3, min: 0, max: 10, unit: "fotos" },
        { id: "tdays", name: "Borrar la captura y las fotos de un aviso terminado a los", desc: "", type: "number", value: 90, def: 90, min: 1, max: 365, unit: "días" },
        { id: "procs", name: "Procesos, como mucho", desc: "", type: "number", value: 50, def: 50, min: 1, max: 500, unit: "procesos" },
        { id: "steps", name: "Pasos y decisiones por dibujo", desc: "", type: "number", value: 60, def: 60, min: 10, max: 300, unit: "pasos" }] }
  ];
  function setting(id) { var r = null; GROUPS.forEach(function (g) { g.items.forEach(function (it) { if (it.id === id) r = it; }); }); return r; }
  function fmtNum(v, it) {
    if (v == null) return "Falta cargarlo";
    if (it && it.money) return FB2.money(v);
    var s = it && it.dec ? (Math.round(v * 100) / 100).toFixed(v % 1 ? 2 : 0) : String(Math.round(v));
    var p = s.split("."); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (p[1] ? "," + p[1] : "");
  }
  function fmtVal(it) {
    if (it.type === "number") return it.value == null ? "Falta cargarlo" : it.money ? FB2.money(it.value) : fmtNum(it.value, it) + (it.unit ? " " + it.unit : "");
    if (it.type === "choice") { var o = it.options.filter(function (x) { return x[0] === it.value; })[0]; return o ? o[1] : ""; }
    if (it.type === "quick") return it.value.join(" · ") + " %";
    if (it.type === "pay") return it.value.filter(function (x) { return x[1]; }).map(function (x) { return x[0] + " " + (x[1] > 0 ? "+" : "") + fmtNum(x[1]) + " %"; }).join(", ") || "Sin recargos";
    if (it.type === "plans") return it.value.map(function (x) { return x[0]; }).join(", ") + " cuotas";
    if (it.type === "cats") return it.value.filter(function (x) { return x[1]; }).length + " categorías";
    if (it.type === "tz") return it.value + " · 11:58";
    if (it.type === "arca") return "Cargado · vale hasta el 14/3/2027";
    if (it.type === "logo") return "Cargado";
    return it.value || "";
  }
  function rangeText(it) {
    if (it.type !== "number") return "";
    var u = it.unit === "$" ? "" : " " + it.unit;
    if (it.money) return "Entre " + FB2.money(it.min) + " y " + FB2.money(it.max);
    return "Entre " + fmtNum(it.min, it) + " y " + fmtNum(it.max, it) + u;
  }
  function defText(it) {
    if (it.defText) return "No tiene valor de arranque: " + it.defText;
    if (it.def === null && it.type === "number") return "No tiene valor de arranque: se carga";
    if (it.def == null) return "";
    if (it.type === "choice") { var o = it.options.filter(function (x) { return x[0] === it.def; })[0]; return "De arranque, " + (o ? o[1] : it.def); }
    if (it.type === "number") return "De arranque, " + (it.money ? FB2.money(it.def) : fmtNum(it.def, it) + (it.unit ? " " + it.unit : ""));
    return "De arranque, " + it.def;
  }
  /* Validar un número (R2.2): devuelve el error con el rango, o null */
  function check(it, raw) {
    var s = String(raw).trim().replace(/\$/g, "").replace(/\s/g, "");
    if (it.dec) s = s.replace(/\./g, "").replace(",", "."); else s = s.replace(/\./g, "");
    if (!/^-?\d+(\.\d+)?$/.test(s)) return { err: "Escribí un número. " + rangeText(it) + "." };
    var v = +s;
    if (!it.dec && v % 1) return { err: "Un número entero. " + rangeText(it) + "." };
    if (it.dec && Math.round(v * 100) !== v * 100) return { err: "Hasta dos decimales." };
    if (v < it.min || v > it.max) return { err: rangeText(it) + "." };
    if (it.id === "pa" || it.id === "pb") { var o = setting(it.id === "pa" ? "pb" : "pa"); if (v + o.value > 100) return { err: "Los A y los B juntos no pasan de 100 % (los " + (it.id === "pa" ? "B" : "A") + " son " + o.value + " %)." }; }
    return { v: v };
  }
  /* Cuántos precios cambia un cambio que se confirma (R3.4, R14.2) */
  function priceImpact(it, v) {
    if (it.id === "step") return v === "1000" ? 0 : { "0.01": 3412, "0.05": 3410, "0.1": 3406, "0.5": 3389, "1": 3371, "5": 3302, "10": 3195, "50": 2740, "100": 2511, "500": 1960, "5000": 3301, "10000": 3388 }[v];
    if (it.id === "rate") return v === it.value ? 0 : 214;
    return 0;
  }

  /* Quién cambió lo último (R2.5, para la ayuda) */
  var LOG = [["Hoy 9:40", "Lucía Ferreyra", "Tope de descuento: de 15 % a 10 %"], ["Ayer 18:02", "Héctor Bustos", "Cotización del dólar: de $ 1.150 a $ 1.180"], ["2/12", "Lucía Ferreyra", "Cuotas de Crédito: sumó 12 cuotas con 35 %"]];

  /* ---------------- Las anomalías (R9; 15 · R11) ---------------- */
  var CHAPTERS = [
    ["Listas de precios", "text-bullet-list-square", ["No se pudo leer la lista", "Filas salteadas", "La IA llegó al 80 % del tope", "Se alcanzó el tope de la IA", "La clave de la IA no anda", "Oferta grande", "Cotización sin actualizar"]],
    ["Stock", "box-checkmark", ["No inventariado", "Ajuste grande"]],
    ["Vender", "cart", ["Precio a mano por debajo del costo", "Factura sin emitir", "Datos de factura sin verificar", "Cambio sin la venta", "Combo sin precio", "Precio distinto sin conexión"]],
    ["Compras", "shopping-bag", ["Precio distinto al de la lista", "Recibido sin producto", "El total no da", "La anulación dejó el stock en 0"]],
    ["Clientes", "people", ["Se pasó del límite de cuenta corriente", "Venta sin conexión sobre el límite", "Posible cliente duplicado"]],
    ["Números del negocio", "data-trending", ["Diferencia de caja", "Diferencia con el posnet o el banco", "Ventas que llegaron después del cierre", "La caja no se cerró"]],
    ["Sin conexión", "cloud-off", ["Hecho sin conexión", "Hora imposible"]],
    ["Conteos", "number-symbol", ["Diferencia grande en un conteo", "Conteo abierto hace mucho", "Encontrado sin producto"]]
  ];
  function chapterOf(type) { var c = null; CHAPTERS.forEach(function (x) { if (x[2].indexOf(type) >= 0) c = x; }); return c; }
  var busyDay = S["case"] === "many";
  var ANOMALIES = [
    { id: "a1", type: "Hecho sin conexión", when: "Hoy 8:15", sort: 100, state: "open", what: "Un envío del celular de Ana Núñez con 3 cosas que no pasaron", cause: ["Celular del mostrador", null],
      shipment: { device: "Moto G54 del mostrador", person: "Ana Núñez", made: "Ayer de 18:40 a 19:12", arrived: "Hoy 8:15", items: [
        { id: "i1", icon: "cart", what: "Venta de $ 24.500", detail: "3 renglones: Taladro percutor 13 mm 750 W, 2 Tarugos nylon S8 × 100, Cinta aisladora", at: "Ayer 18:40", why: "El Taladro percutor estaba dado de baja cuando llegó la venta.", reject: "La mercadería igual salió: el stock baja por lo vendido y los $ 24.500 quedan como diferencia de caja.", state: null },
        { id: "i2", icon: "receipt-money", what: "Cobro de cuenta de Ramón Quiroga, $ 40.000", detail: "Factura B 0003-00011902, en efectivo", at: "Ayer 18:52", unconfirmed: true, why: "Chocó con la computadora: la misma factura se cobró dos veces.", sides: [["Este celular", "Ana Núñez · 18:52", "$ 40.000 en efectivo"], ["Computadora del mostrador", "Lucía Ferreyra · 18:50", "$ 40.000 por transferencia"]], reject: "El cobro del celular queda sin efecto y los $ 40.000 en efectivo quedan como diferencia de caja.", state: null },
        { id: "i3", icon: "vehicle-truck", what: "Ingreso de mercadería de Bulonera Centro", detail: "4 renglones del pedido 0041", at: "Ayer 19:12", why: "El pedido ya estaba recibido desde la computadora.", reject: "El stock no suma estos 4 renglones otra vez.", state: null }] } },
    { id: "a2", type: "No se pudo leer la lista", when: "1/12 15:10", sort: 90, state: "open", what: "Distribuidora Norte · norte_dic.pdf", cause: ["Ver la lista", "price-lists"],
      facts: [["Proveedor", "Distribuidora Norte"], ["Archivo", "norte_dic.pdf · 18,3 MB"], ["Subida por", "Lucía Ferreyra, 1/12 15:10"], ["Motivo", "Es un PDF con dos columnas de precio y la IA alcanzó el tope de este mes"]],
      closes: "Se cierra sola cuando esa lista se lee o el proveedor sube otra que sí se lee." },
    { id: "a3", type: "No inventariado", when: "Hoy 10:31", sort: 101, state: "open", what: "Se vendieron 3 «Tornillo autoperf. 8x1 punta mecha» que nunca se contaron", cause: ["Ver el producto", "products"],
      facts: [["Producto", "Tornillo autoperf. 8x1 punta mecha"], ["Vendidos", "3 un., venta de Ana Núñez a las 10:31"], ["Stock", "Sin contar"]],
      resolve: ["Hay N", "add-circle", "Ajustar stock"], closes: "Se cierra sola cuando el producto tiene stock cargado." },
    { id: "a4", type: "Factura sin emitir", when: "Hoy 7:00", sort: 80, state: "open", many: true, what: "Venta de $ 15.000 a Ramón Quiroga, del 2/12: ARCA ya no acepta su fecha", cause: ["Ver la venta", "today-sales"],
      facts: [["Comprobante", "B 0003-00012390"], ["Fecha de la venta", "2/12/2026"], ["Intentos", "5 días, sin respuesta de ARCA"], ["Lo que pasa", "ARCA no acepta facturas con más de 5 días"]],
      resolve: ["Emitir con la fecha de hoy", "receipt", "Anular ventas"], closes: "Se cierra sola cuando la factura se emite." },
    { id: "a5", type: "Posible cliente duplicado", when: "Ayer 16:20", sort: 70, state: "open", many: true, what: "«Ramon Quiroga» y «Ramón Quiroga» tienen el mismo teléfono", cause: ["Ver los clientes", "customers"],
      facts: [["Cliente 1", "Ramón Quiroga · 11 5555-0142 · debe $ 85.000"], ["Cliente 2", "Ramon Quiroga · 11 5555-0142 · sin deuda"]], resolve: ["Unir los dos clientes", "people", "Administrar clientes"] },
    { id: "a6", type: "Diferencia de caja", when: "Ayer 20:05", sort: 75, state: "open", many: true, what: "El cierre de ayer dio $ 2.300 de menos", cause: ["Ver el cierre", "register-closings"],
      facts: [["Cierre", "Lunes 7/12, Lucía Ferreyra"], ["Contado", "$ 412.700"], ["Esperado", "$ 415.000"], ["Diferencia", "− $ 2.300 (se aceptan $ 1.000)"]] },
    { id: "a7", type: "Precio a mano por debajo del costo", when: "Ayer 11:12", sort: 65, state: "open", many: true, what: "Látex interior 4 L a $ 30.000, con un costo de $ 34.800", cause: ["Ver la venta", "today-sales"],
      facts: [["Venta", "B 0003-00012377, Marcos Paz"], ["Precio puesto a mano", "$ 30.000"], ["Costo", "$ 34.800"]], costs: true },
    { id: "a8", type: "Hora imposible", when: "5/12 9:02", sort: 60, state: "open", many: true, what: "Una venta del celular dice 14/12, una fecha que todavía no llegó", cause: ["Ver la venta", "today-sales"],
      facts: [["Dispositivo", "Moto G54 del mostrador"], ["Hora del celular", "14/12/2026 9:01"], ["Llegó", "5/12/2026 9:02"]] },
    { id: "r1", type: "Filas salteadas", when: "21/11 9:33", sort: 40, state: "reviewed", what: "Aceros Litoral · lista del 20/11: 14 filas salteadas", cause: ["Ver la lista", "price-lists"], note: ["Lucía Ferreyra", "22/11 8:10", "Son los títulos de cada rubro: la lista viene así."],
      rows: [["AL-1022", "Llave combinada 10 mm Bahco", "", "Sin precio"], ["AL-1022", "Llave combinada 10 mm Bahco", "6.420,00", "Código repetido en la lista"], ["AL-2290", "Disco flap 115 grano 60", "consultar", "El precio no es un número"], ["", "BROCAS Y MECHAS", "", "Sin código"], ["AL-3310", "Mecha widia 8 mm", "0", "Precio cero"]], rowsMore: 9 },
    { id: "r2", type: "Ajuste grande", when: "18/11 17:40", sort: 30, state: "reviewed", what: "Tomás Rivas sacó 24 «Tarugos nylon S8 × 100»: 80 % del stock", cause: ["Ver el stock", "stock"], note: ["Lucía Ferreyra", "19/11 9:00", "Se rompió una caja al descargar."] },
    { id: "c1", type: "Cotización sin actualizar", when: "1/12 8:00", sort: 20, state: "closed", what: "La cotización del dólar llevaba 9 días sin cambiar", closedWhy: "Se cerró sola el 2/12, cuando se cargó la cotización nueva." },
    { id: "c2", type: "Conteo abierto hace mucho", when: "20/11 8:00", sort: 10, state: "closed", what: "Pasillo 3 · Pinturas estuvo abierto 8 días", closedWhy: "Se cerró sola el 21/11, al cerrarse el conteo." }
  ].filter(function (a) { return busyDay || !a.many; });
  if (S["case"] === "empty") ANOMALIES = ANOMALIES.filter(function (a) { return a.state !== "open"; });
  if (S["case"] === "own") { var sh = ANOMALIES[0].shipment; sh.person = FB2.PEOPLE[S.who].name; sh.device = "Esta computadora"; }

  /* ---------------- Los archivos de las listas (R10) ---------------- */
  var SIZES = { "bul-1205": 4.2, "bul-1104": 3.9, "ace-1120": 12.6, "dis-1201": 18.3, "dis-0710": 9.1, "ele-1128": 0.8, "her-1207": 2.4, "her-1030": 2.2, "imp-1202": 6.8, "pin-1101": 5.1, "pin-1206": 0.6, "own-1015": 1.1 };
  var ORDER = { "Hoy 9:12": "2026-12-08 09:12", "Ayer 17:48": "2026-12-07 17:48" };
  var STATUS = { applied: ["Aplicada", "ok"], waiting: ["En espera", "info"], unreadable: ["No se pudo leer", "bad"], question: ["Con una pregunta", "warn"], reading: ["Leyendo", "brand"], applying: ["Aplicándose", "brand"], discarded: ["Descartada", ""] };
  function upDate(l) { if (ORDER[l.at]) return ORDER[l.at]; var m = l.at.match(/^(\d+)\/(\d+) (\d+):(\d+)/); return m ? "2026-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2) + " " + ("0" + m[3]).slice(-2) + ":" + m[4] : l.date; }
  var FILES = (CAT ? CAT.LISTS : []).filter(function (l) { return l.kept; }).map(function (l) {
    return { id: l.id, file: l.file, sup: CAT.SUP[l.sid].name, list: "Lista del " + +l.date.slice(8) + "/" + +l.date.slice(5, 7), status: l.status, at: l.at, sort: upDate(l), mb: SIZES[l.id] || 1, by: l.by };
  });
  FILES.push({ id: "san-1208", file: "Sanitarios del Parque - lista dic.xlsx", sup: "Sanitarios del Parque", list: "Lista del 8/12", status: "reading", at: "Hoy 11:50", sort: "2026-12-08 11:50", mb: 3.4, by: "Lucía Ferreyra" });
  FILES.sort(function (a, b) { return a.sort < b.sort ? -1 : 1; });
  if (S["case"] === "empty") FILES = [];
  if (S["case"] === "near") FILES.forEach(function (f) { f.mb = Math.round(f.mb * 1.36 * 10) / 10; });
  var STORE_MAX = 100;

  /* ---------------- La IA (R13; 08 · R11) ---------------- */
  var MODELS = ["Claude Haiku 4.5", "Claude Sonnet 4.5", "Claude Opus 4.5"];
  var AI = {
    on: S["case"] !== "off", key: S["case"] === "nokey" ? null : "sk-…7f3A", keyBy: "Héctor Bustos, 3/9", cap: 20, tries: 3,
    features: [
      { id: "readers", name: "Lectores de listas", icon: "table", what: "Escribe el lector de una planilla o de un PDF que ningún lector reconoce.", off: "Las listas se leen con los lectores que ya hay; la que ninguno lee espera un lector de una versión nueva.", on: true, spent: 6.90, model: "Claude Sonnet 4.5" },
      { id: "chat", name: "Chat con la IA", icon: "chat", what: "Pregunta sus dudas al escribir un lector y recibe lo que se le pide corregir.", off: "No se chatea: la lista «Con una pregunta» espera.", on: true, spent: 2.10, model: "Claude Sonnet 4.5" },
      { id: "dups", name: "Duplicados", icon: "copy", what: "Compara las descripciones parecidas del catálogo.", off: "Los duplicados se sugieren solo con reglas.", on: true, spent: 1.40, model: "Claude Haiku 4.5" },
      { id: "photo", name: "Buscar con una foto", icon: "camera", what: "Describe la pieza de la foto, en Catálogo y en Vender.", off: "Se busca tipeando.", on: S["case"] !== "partial", spent: 0.80, model: "Claude Haiku 4.5" },
      { id: "docs", name: "Comprobantes de compra", icon: "receipt", what: "Lee la foto o el PDF de un remito o una factura.", off: "El comprobante se carga a mano.", on: true, spent: 1.40, model: "Claude Haiku 4.5" }]
  };
  if (S["case"] === "warn80") AI.features[0].spent = 10.30;
  if (S["case"] === "cap") { AI.features[0].spent = 13.20; AI.features[1].spent = 2.80; }
  if (S["case"] === "nokey") AI.features.forEach(function (f) { f.spent = 0; });
  AI.spent = function () { return Math.round(AI.features.reduce(function (a, f) { return a + f.spent; }, 0) * 100) / 100; };
  function usd(n) { return "US$ " + n.toFixed(2).replace(".", ","); }

  /* ---------------- Los lectores (08 · R5.8) ---------------- */
  var READERS = [
    { sup: "Aceros Litoral", items: [
      { id: "r-ace", name: "Aceros Litoral · Excel", origin: "auto", since: "6/8/2026", last: "Lista del 20/11", on: true },
      { id: "r-ace0", name: "Aceros Litoral · Excel 2024", origin: "dev", since: "12/3/2026", last: "Lista del 5/8", on: false, offBy: "Lucía Ferreyra, 21/11", offWhy: "Leía mal la columna de ofertas" }] },
    { sup: "Bulonera Centro", items: [
      { id: "r-bul", name: "Bulonera · planilla 2025", origin: "dev", since: "12/3/2026", last: "Lista del 5/12 (en espera)", on: true },
      { id: "r-bul0", name: "Bulonera · planilla 2023", origin: "dev", since: "12/3/2026", last: "Lista del 2/2", on: true }] },
    { sup: "Distribuidora Norte", items: [{ id: "r-dis", name: "Norte · Excel", origin: "auto", since: "10/7/2026", last: "Lista del 10/7", on: true }], note: "Su lista de diciembre es un PDF que ningún lector lee todavía." },
    { sup: "Eléctrica Moreno", items: [{ id: "r-ele", name: "Eléctrica Moreno · CSV", origin: "auto", since: "28/11/2026", last: "Lista del 28/11", on: true }] },
    { sup: "Herrajes Oeste", items: [{ id: "r-her", name: "Herrajes Oeste · Excel", origin: "ai", since: "30/10/2026", last: "Lista del 30/10", on: true, chat: true }] },
    { sup: "Importadora Delta", items: [{ id: "r-imp", name: "Importadora Delta · PDF", origin: "ai", since: "2/12/2026", last: "Lista del 2/12", on: true, chat: true }] },
    { sup: "Lista propia", items: [{ id: "r-own", name: "Lista propia · plantilla", origin: "dev", since: "12/3/2026", last: "Lista del 15/10", on: true }] },
    { sup: "Pinturas Ribera", items: [
      { id: "r-pin", name: "Pinturas Ribera · Excel", origin: "dev", since: "12/3/2026", last: "Lista del 1/11", on: true },
      { id: "r-pin2", name: "Ribera · ofertas", origin: "ai", since: "6/12/2026", last: "Lista del 6/12 (en espera)", on: true, trial: true, chat: true }] },
    { sup: "Ferretera Sur", gone: true, items: [{ id: "r-fsu", name: "Sur · Excel", origin: "auto", since: "2/7/2026", last: "Lista del 2/7", on: true }] },
    { sup: null, items: [{ id: "r-gen", name: "Planilla con IVA aparte", origin: "dev", since: "Versión 2026.11", last: "Todavía ninguna", on: true }] }
  ];
  var ORIGIN = { dev: ["Escrito por un programador", "Programador", "wrench"], auto: ["Automático", "Automático", "flash"], ai: ["Generado por IA", "Con IA", "sparkle"] };

  FB2.adm = { can: can, HOLDERS: HOLDERS, tabs: tabs, openCount: openCount, GROUPS: GROUPS, setting: setting, fmtVal: fmtVal, fmtNum: fmtNum, rangeText: rangeText, defText: defText, check: check, priceImpact: priceImpact, LOG: LOG,
    CHAPTERS: CHAPTERS, chapterOf: chapterOf, ANOMALIES: ANOMALIES, FILES: FILES, STATUS: STATUS, STORE_MAX: STORE_MAX, AI: AI, MODELS: MODELS, usd: usd, READERS: READERS, ORIGIN: ORIGIN,
    /* Un menú que esconde lo que no se puede usar con los permisos de este capítulo (el kit no los conoce) */
    menu: function (anchor, items, o) { return FB2.menu(anchor, items.filter(function (it) { return !it.perm || can(it.perm); }).map(function (it) { var c = {}; for (var k in it) if (k !== "perm") c[k] = it[k]; return c; }), o); },
    /* Lo de arriba de Administración (R1.2): qué vale y, sin el permiso, quién lo tiene */
    permNote: function (perm, short) {
      return can(perm) ? "" : '<div class="msgbar warn">' + FB2.icon("lock-closed") + '<span class="grow">' + (short ? "Solo lectura: falta «" + esc(perm) + "»." : "<b>Podés ver, no cambiar.</b> Para cambiar hace falta «" + esc(perm) + "». Lo tienen " + esc(HOLDERS[perm]) + ".") + "</span></div>";
    }
  };

  /* ---------------- La IA: lo que hacen sus botones, igual en los dos dispositivos (R13.7 a R13.11) ---------------- */
  var AI_CAP = { id: "aiCap", name: "Tope mensual", desc: "Para todos los usos juntos. Al 80 % avisa; alcanzado, lo que usa IA deja de usarla hasta el mes siguiente.", type: "number", value: AI.cap, def: 20, min: 1, max: 500, unit: "dólares" };
  var AI_TRIES = { id: "aiTries", name: "Intentos para corregir un lector", desc: "Si el lector que escribió no pasa la comprobación, se le devuelven los errores hasta esta cantidad de veces.", type: "number", value: AI.tries, def: 3, min: 1, max: 10, unit: "intentos" };
  var aiAct = {
    toggleAll: function (redraw) { var old = AI.on; AI.on = !AI.on; redraw(); FB2.toast(AI.on ? "La IA se prendió: cada uso vuelve a como estaba." : "La IA se apagó: la aplicación sigue andando entera, sin IA.", { ms: 5000, undo: function () { AI.on = old; redraw(); } }); },
    toggle: function (f, redraw) { var old = f.on; f.on = !f.on; redraw(); FB2.toast("«" + f.name + "» " + (f.on ? "prendida." : "apagada: " + f.off.charAt(0).toLowerCase() + f.off.slice(1)), { ms: 5000, undo: function () { f.on = old; redraw(); } }); },
    model: function (f, m, redraw) { var old = f.model; if (m === old) return; f.model = m; redraw(); FB2.toast("«" + f.name + "»: ahora con " + m + ". Vale desde el próximo pedido.", { ms: 5000, undo: function () { f.model = old; redraw(); } }); },
    key: function (kind, btn, redraw) {
      if (kind === "test") { FB2.busy(btn, { label: "Probando la clave con Claude…", ms: 1400 }).then(function () { var r = S["case"] === "keybad" ? ["La clave no vale", "bad"] : S["case"] === "nocredit" ? ["La cuenta no tiene crédito", "warn"] : ["La clave anda", ""]; FB2.toast(r[0] + ".", { kind: r[1] }); }); return; }
      if (kind === "remove") { FB2.confirm({ title: "¿Quitar la clave?", icon: "key", text: "Sin clave, lo que usa IA deja de usarla y cada lugar dice «Falta cargar la clave de la IA». La aplicación sigue andando.", ok: "Quitar la clave", danger: true }).then(function (ok) { if (ok) { AI.key = null; redraw(); FB2.toast("Se quitó la clave."); } }); return; }
      var l = FB2.sheet({ title: AI.key ? "Cambiar la clave" : "Cargar la clave", body: '<div style="display:grid;gap:12px"><p class="muted">La clave de API de Claude. Se guarda cifrada en el servidor y no se vuelve a mostrar: después se ven solo sus últimos 4 caracteres.</p><div class="field"><label for="k">Clave</label><div class="input' + (FB2.device === "phone" ? " touch" : " lg") + '"><input id="k" type="password" autocomplete="off" placeholder="sk-ant-…"></div></div></div>',
        foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Guardar y probar</button>' });
      l.el.querySelector("[data-a=ok]").onclick = function (e) { var v = l.el.querySelector("#k").value.trim(); if (v.length < 8) { FB2.toast("Pegá la clave completa.", { kind: "warn" }); return; } FB2.busy(e.currentTarget, { label: "Probando la clave con Claude…", ms: 1300 }).then(function () { AI.key = "sk-…" + v.slice(-4); AI.keyBy = FB2.PEOPLE[S.who].name + ", recién"; l.close(true); redraw(); FB2.toast("La clave anda: quedó guardada."); }); };
    }
  };
  FB2.adm.AI_CAP = AI_CAP; FB2.adm.AI_TRIES = AI_TRIES; FB2.adm.aiAct = aiAct;
})();

/* ---------------- Los lectores: lo que hacen sus botones, igual en los dos dispositivos (08 · R5.1, R5.8, R10.10) ---------------- */
(function () {
  "use strict";
  var A = FB2.adm, esc = FB2.esc, S = FB2.S;
  var SUPS = ["Aceros Litoral", "Bulonera Centro", "Distribuidora Norte", "Eléctrica Moreno", "Herrajes Oeste", "Importadora Delta", "Pinturas Ribera"];
  var CHAT = [["ai", "Esta planilla tiene la marca en un renglón suelto arriba de cada grupo. ¿La tomo como marca de los productos de abajo?"], ["me", "Sí, es la marca. Y la columna «Neto» es mi costo."], ["sys", "La IA escribió el lector (intento 1 de 3) y pasó la comprobación."], ["me", "Leíste mal las ofertas: el 10 de «Bonif.» es un descuento, no un precio."], ["sys", "La IA corrigió el lector: es este, y el anterior quedó desactivado."]];
  function find(id) { var r = null; A.READERS.forEach(function (g) { g.items.forEach(function (x) { if (x.id === id) r = { g: g, r: x }; }); }); return r; }
  A.readerAct = {
    find: find,
    status: function (r) { return r.trial ? ["A prueba", "warn"] : r.on ? ["Activo", "ok"] : ["Desactivado", ""]; },
    toggle: function (r, redraw) {
      if (r.trial) { FB2.toast("Un lector a prueba se activa solo si se aplica su primera lista.", { kind: "warn" }); return; }
      var old = { on: r.on, offBy: r.offBy, offWhy: r.offWhy };
      r.on = !r.on; if (!r.on) { r.offBy = FB2.PEOPLE[S.who].name + ", recién"; r.offWhy = null; }
      redraw();
      FB2.toast("«" + r.name + "» " + (r.on ? "activado" : "desactivado") + ": vale desde la planilla siguiente.", { ms: 5000, undo: function () { r.on = old.on; r.offBy = old.offBy; r.offWhy = old.offWhy; redraw(); } });
    },
    pickSup: function (r, anchor, redraw) {
      FB2.menu(anchor, [{ head: "¿De qué proveedor es?" }].concat(SUPS.map(function (s) {
        return { label: s, icon: "vehicle-truck", net: true, act: function () {
          var from = find(r.id).g, to = A.READERS.filter(function (g) { return g.sup === s; })[0];
          from.items.splice(from.items.indexOf(r), 1); to.items.push(r); if (!from.items.length) A.READERS.splice(A.READERS.indexOf(from), 1);
          redraw(r.id);
          FB2.toast("«" + r.name + "» quedó de " + s + ": desde ahora se prueba solo con sus listas.", { ms: 5000, undo: function () { to.items.splice(to.items.indexOf(r), 1); if (A.READERS.indexOf(from) < 0) A.READERS.push(from); from.items.push(r); redraw(r.id); } });
        } };
      })), { alignLeft: true });
    },
    chat: function (r) {
      if (!A.can("Ver costos")) { FB2.toast("Lo conversado con la IA se ve con «Ver costos».", { kind: "warn" }); return; }
      FB2.sheet({ title: "Lo conversado · " + r.name, full: FB2.device === "phone", back: FB2.device === "phone",
        body: '<div class="rd-chat"><p class="hint">Por qué lee como lee. Queda guardado con el lector y en Quién hizo qué.</p>' + CHAT.map(function (m) {
          return '<div class="rd-m ' + m[0] + '">' + (m[0] === "sys" ? "" : "<b>" + (m[0] === "ai" ? "IA" : "Lucía Ferreyra") + "</b>") + "<span>" + esc(m[1]) + "</span></div>";
        }).join("") + '<p class="hint">Gastó US$ 0,38 entre los dos intentos.</p></div>' });
    }
  };
})();
