/* Bloque B · Lo común de Administración (06): los datos de la maqueta, la repisa y los controles.
   La trastienda tiene una repisa con cinco cosas paradas, una por pantalla de Administración; la que está
   prendida es donde estás (como la luz del plano):
     el cuaderno de la casa (Ajustes) · la bandeja «Para revisar» (Anomalías) · el archivero (Archivos de listas)
     el tablero de luz (IA) · los anteojos (Lectores)
   VB.shelf(id)                 la repisa, con la cosa de esa pantalla prendida
   VB.GROUPS, VB.setting(id)    los ajustes por grupo (R1.3, R3 a R22), con su rango y su valor de arranque
   VB.numCtl(it) / VB.keysCtl   el numerador de rueditas y la botonera de radio vieja
   VB.wireNum(el, it, o)        hace andar un numerador: se guarda al cambiarlo, con «Deshacer» (R2.1), y el rango (R2.2)
   VB.ANOMALIES, VB.CHAPTERS, VB.FILES, VB.AI, VB.READERS   lo de cada pantalla
   Los ids de estas pantallas se suman a V3_READY para que se abran entre sí. */
(function () {
  "use strict";
  var V3 = window.V3, icon = V3.icon, esc = V3.esc, S = V3.S, h = V3.h, $ = V3.$, $$ = V3.$$;
  var READY = window.V3_READY || (window.V3_READY = []);
  ["administration", "anomalies", "list-files", "ai-settings", "readers", "processes", "process", "process-editor"].forEach(function (id) { if (READY.indexOf(id) < 0) READY.push(id); });
  var VB = window.VB = window.VB || {};
  var PH = V3.device === "phone";
  var C = S["case"];
  VB.canEdit = function () { return V3.can("Cambiar los ajustes") && V3.online(); };

  /* ================================================================ Los dibujos de la repisa */
  var INK = "#2a2119";
  function svg(vb, body, cls) { return '<svg viewBox="' + vb + '" class="' + (cls || "") + '" aria-hidden="true">' + body + "</svg>"; }
  var ART = VB.art = {
    binder: function () {
      return svg("0 0 64 56", '<rect x="8" y="4" width="44" height="48" rx="3" fill="#8f2f1f" stroke="' + INK + '" stroke-width="2"/><rect x="8" y="4" width="9" height="48" fill="#6e2216" stroke="' + INK + '" stroke-width="2"/>' +
        '<rect x="22" y="12" width="24" height="12" rx="1" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.5"/><path d="M26 16h16M26 20h10" stroke="' + INK + '" stroke-width="1.4"/>' +
        '<rect x="51" y="10" width="8" height="7" rx="1.5" fill="#f3d36b" stroke="' + INK + '" stroke-width="1.3"/><rect x="51" y="20" width="8" height="7" rx="1.5" fill="#9ed1c2" stroke="' + INK + '" stroke-width="1.3"/><rect x="51" y="30" width="8" height="7" rx="1.5" fill="#f2a98f" stroke="' + INK + '" stroke-width="1.3"/><rect x="51" y="40" width="8" height="7" rx="1.5" fill="#c9b6e4" stroke="' + INK + '" stroke-width="1.3"/>' +
        '<circle cx="12.5" cy="14" r="2" fill="#c9ced2"/><circle cx="12.5" cy="42" r="2" fill="#c9ced2"/>');
    },
    tray: function () {
      return svg("0 0 64 56", '<path d="M10 22h40l-2 4H12z" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.4" transform="rotate(-4 30 24)"/><path d="M12 18h38l-1 5H13z" fill="#ffd9cc" stroke="' + INK + '" stroke-width="1.4" transform="rotate(5 30 20)"/>' +
        '<rect x="20" y="10" width="20" height="10" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.4" transform="rotate(-6 30 15)"/><path d="M24 13h12" stroke="#c23b22" stroke-width="2" transform="rotate(-6 30 15)"/>' +
        '<path d="M5 26h54l-5 20H10z" fill="#9aa3aa" stroke="' + INK + '" stroke-width="2"/><path d="M9 30h46" stroke="#cfd5d9" stroke-width="2"/><rect x="24" y="34" width="16" height="7" rx="1" fill="#c9a14a" stroke="' + INK + '" stroke-width="1.2"/>');
    },
    cabinet: function () {
      return svg("0 0 64 56", '<rect x="14" y="3" width="36" height="51" rx="2" fill="#8a949b" stroke="' + INK + '" stroke-width="2"/>' +
        '<rect x="17" y="7" width="30" height="20" rx="1.5" fill="#a9b0b6" stroke="' + INK + '" stroke-width="1.4"/><rect x="17" y="30" width="30" height="20" rx="1.5" fill="#a9b0b6" stroke="' + INK + '" stroke-width="1.4"/>' +
        '<rect x="27" y="10" width="10" height="5" fill="#fffbf2" stroke="' + INK + '" stroke-width="1"/><rect x="27" y="33" width="10" height="5" fill="#fffbf2" stroke="' + INK + '" stroke-width="1"/>' +
        '<rect x="26" y="19" width="12" height="3" rx="1.5" fill="#c9a14a" stroke="' + INK + '" stroke-width="1"/><rect x="26" y="42" width="12" height="3" rx="1.5" fill="#c9a14a" stroke="' + INK + '" stroke-width="1"/>' +
        '<path d="M20 4l3-3h3l-2 3M36 4l3-3h3l-2 3" fill="#f3d36b" stroke="' + INK + '" stroke-width="1"/>');
    },
    panel: function () {
      return svg("0 0 64 56", '<rect x="9" y="4" width="46" height="48" rx="3" fill="#b9c0c5" stroke="' + INK + '" stroke-width="2"/><rect x="14" y="16" width="36" height="22" rx="1" fill="#e7eaec" stroke="' + INK + '" stroke-width="1.4"/>' +
        [18, 25, 32, 39].map(function (x, i) { return '<rect x="' + x + '" y="20" width="6" height="14" rx="1" fill="#fffbf2" stroke="' + INK + '" stroke-width="1"/><rect x="' + (x + 1.5) + '" y="' + (i === 2 ? 27 : 21) + '" width="3" height="6" rx="1" fill="' + (i === 2 ? "#8e7c69" : "#3f9a4f") + '"/>'; }).join("") +
        '<path d="M30 7l-4 6h5l-3 6" fill="none" stroke="#e7a235" stroke-width="2" stroke-linejoin="round"/><rect x="14" y="42" width="36" height="5" rx="1" fill="#fffbf2" stroke="' + INK + '" stroke-width="1"/>');
    },
    glasses: function (off) {
      if (off) return svg("0 0 64 56", '<rect x="8" y="22" width="48" height="20" rx="10" fill="#5e3a1c" stroke="' + INK + '" stroke-width="2"/><path d="M14 30c6-4 30-4 36 0" stroke="#c98d55" stroke-width="2" fill="none"/><circle cx="32" cy="38" r="2" fill="#c9a14a"/>');
      return svg("0 0 64 56", '<path d="M6 24l5-8M58 24l-5-8" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<circle cx="19" cy="31" r="11" fill="#dff1f5" fill-opacity=".8" stroke="' + INK + '" stroke-width="3"/><circle cx="45" cy="31" r="11" fill="#dff1f5" fill-opacity=".8" stroke="' + INK + '" stroke-width="3"/>' +
        '<path d="M30 29c1.5-2 2.5-2 4 0" stroke="' + INK + '" stroke-width="2.4" fill="none"/><path d="M13 26l4-3M39 26l4-3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>');
    },
    letter: function () {
      return svg("0 0 64 46", '<rect x="3" y="5" width="58" height="38" rx="3" fill="#f4e7c8" stroke="' + INK + '" stroke-width="2"/><path d="M4 7l28 20 28-20" fill="none" stroke="' + INK + '" stroke-width="2"/>' +
        '<rect x="46" y="10" width="11" height="13" fill="#9ed1c2" stroke="' + INK + '" stroke-width="1.2"/><circle cx="44" cy="18" r="7" fill="none" stroke="#8e7c69" stroke-width="1.2" stroke-dasharray="2 2"/><path d="M8 36h18M8 31h12" stroke="#8e7c69" stroke-width="1.5"/>');
    },
    clock: function () {
      return svg("0 0 40 40", '<circle cx="20" cy="20" r="17" fill="#fffbf2" stroke="' + INK + '" stroke-width="2.5"/><circle cx="20" cy="20" r="14" fill="none" stroke="#c9a14a" stroke-width="1"/>' +
        '<path d="M20 20V10M20 20l7 4" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="20" r="1.8" fill="#c23b22"/>', "b-clock");
    }
  };

  /* ================================================================ La repisa (lo que antes eran pestañas de Administración) */
  VB.openCount = function () { return VB.ANOMALIES.filter(function (a) { return a.state === "open"; }).length; };
  VB.shelf = function (here) {
    var items = [
      { id: "administration", name: "Ajustes", sub: "el cuaderno", art: ART.binder() },
      { id: "anomalies", name: "Anomalías", sub: "para revisar", art: ART.tray(), perm: "Revisar las anomalías", count: VB.openCount() },
      { id: "list-files", name: "Archivos de listas", short: "Archivos", sub: "el archivero", art: ART.cabinet(), perm: "Ver costos" },
      { id: "ai-settings", name: "IA", sub: "el tablero de luz", art: ART.panel() },
      { id: "readers", name: "Lectores", sub: "los anteojos", art: ART.glasses() }
    ].filter(function (x) { return !x.perm || V3.can(x.perm); });
    return h('<nav class="b-shelf" aria-label="Las cosas de Administración">' + items.map(function (x) {
      var on = x.id === here;
      return '<button class="b-shelf-item' + (on ? " is-here" : "") + '" ' + (on ? 'aria-current="page"' : 'data-go="' + x.id + '"') + ' title="' + esc(x.name) + '">' +
        '<span class="b-obj">' + x.art + "</span><b>" + esc(PH && x.short ? x.short : x.name) + "</b>" + (PH ? "" : "<small>" + esc(x.sub) + "</small>") +
        (x.count ? '<span class="badge">' + x.count + "</span>" : "") + "</button>";
    }).join("") + '<span class="b-board" aria-hidden="true"></span></nav>');
  };
  /* Lo de arriba (R1.2): vale para todos y, sin el permiso, quién lo tiene */
  VB.permNote = function (perm, what) {
    if (V3.can(perm)) return "";
    return '<div class="b-glass-note">' + icon("lock") + "<span><b>Podés mirar, no cambiar.</b> " + (PH ? "Lo cambia quien tiene «" + esc(perm) + "»." : (what || "Para cambiar") + " hace falta «" + esc(perm) + "». Lo tienen " + esc(V3.holders(perm)) + ".") + "</span></div>";
  };

  /* ================================================================ Los ajustes (R1.3 y R3 a R22) */
  var STEPS = [["0.01", "Sin redondeo"], ["0.05", "$ 0,05"], ["0.1", "$ 0,10"], ["0.5", "$ 0,50"], ["1", "$ 1"], ["5", "$ 5"], ["10", "$ 10"], ["50", "$ 50"], ["100", "$ 100"], ["500", "$ 500"], ["1000", "$ 1.000"], ["5000", "$ 5.000"], ["10000", "$ 10.000"]];
  var GROUPS = VB.GROUPS = [
    { id: "prices", key: "P", name: "Precios", icon: "tag", sum: "Redondeo, márgenes, costos viejos y fotos", items: [
      { id: "step", name: "Redondeo", desc: "El precio que calcula el sistema sube al múltiplo siguiente de este paso. Siempre para arriba.", type: "choice", options: STEPS, value: "1000", def: "1000", confirm: true },
      { id: "quick", name: "Márgenes rápidos", desc: "Los cinco atajos de la ficha de un producto, teclas 1 a 5. Cambiarlos no toca ningún producto.", type: "quick", value: [300, 200, 100, 50, 25], def: "300, 200, 100, 50 y 25 %", min: 1, max: 10000 },
      { id: "old", name: "Un costo es viejo a los", desc: "Pasados estos días, el costo de una lista no cuenta para elegir el proveedor más barato.", type: "number", value: 90, def: 90, min: 7, max: 730, unit: "días" },
      { id: "photo", name: "Tamaño máximo de una foto", desc: "Vale para las fotos de productos que se pongan desde ahora.", type: "number", value: 20, def: 20, min: 1, max: 30, unit: "MB" }] },
    { id: "lists", key: "L", name: "Listas de precios", icon: "list", sum: "Para revisar, bajas, archivos y el dólar", items: [
      { id: "review", name: "Marcar «para revisar» si un costo cambia más de", desc: "Al ver qué cambia una lista. Compras usa el mismo número.", type: "number", value: 50, def: 50, min: 1, max: 1000, unit: "%" },
      { id: "drops", name: "Avisar antes de aplicar si da de baja más de", desc: "De los productos de ese proveedor.", type: "number", value: 20, def: 20, min: 1, max: 100, unit: "%" },
      { id: "rate", name: "Cotización del dólar", desc: "Cuántos pesos vale un dólar, para las listas en dólares. Cambiarla recalcula sus precios.", type: "number", value: 1180, def: null, min: 0.01, max: 1000000, unit: "$ por US$", dec: 2, confirm: true },
      { id: "rateDays", name: "Avisar si la cotización no cambia en", desc: "Queda la anomalía «Cotización sin actualizar».", type: "number", value: 7, def: 7, min: 1, max: 90, unit: "días" },
      { id: "maxFile", name: "Tamaño máximo del archivo de una lista", desc: "Uno más grande no se sube.", type: "number", value: 30, def: 30, min: 1, max: 100, unit: "MB" },
      { id: "rows", name: "Preguntar antes de leer una planilla de más de", desc: "No es un tope: es cuándo se pregunta, porque tarda.", type: "number", value: 200000, def: 200000, min: 1000, max: 10000000, unit: "filas" },
      { id: "store", name: "Entre todos los archivos, hasta", desc: "Al pasarlo se borran los más viejos; el más nuevo queda siempre.", type: "number", value: 100, def: 100, min: 10, max: 100000, unit: "MB" },
      { id: "never", name: "Borrar el de una lista que nunca se aplicó a los", desc: "Días desde que se subió.", type: "number", value: 30, def: 30, min: 1, max: 3650, unit: "días" },
      { id: "readersLink", name: "Lectores", desc: "Con qué anteojos se lee la lista de cada proveedor.", type: "link", go: ["readers", "Ir a Lectores"] },
      { id: "filesLink", name: "Archivos de listas", desc: "Cuánto ocupan y cada uno.", type: "link", go: ["list-files", "Ir a Archivos"], perm: "Ver costos" }] },
    { id: "ai", key: "I", name: "IA", icon: "bulb", sum: "Prendida · US$ 12,60 de US$ 20", items: [
      { id: "aiLink", name: "La IA", desc: "La aplicación anda entera sin IA. El interruptor general, el de cada uso, el modelo, el tope y la clave están en su tablero.", type: "link", go: ["ai-settings", "Ir al tablero de la IA"], value: "Prendida · US$ 12,60 de US$ 20" }] },
    { id: "sell", key: "V", name: "Vender", icon: "bag", sum: "Descuento, recargos, cuotas y plazos", items: [
      { id: "disc", name: "Tope de descuento", desc: "Hasta acá descuenta cualquiera con «Vender». Con 0, todo descuento pide el permiso.", type: "number", value: 10, def: 10, min: 0, max: 100, unit: "%" },
      { id: "held", name: "Ventas en espera", desc: "Cuántas a la vez en cada dispositivo.", type: "number", value: 5, def: 5, min: 1, max: 20, unit: "ventas" },
      { id: "pay", name: "Recargo o descuento por medio de pago", desc: "Positivo es recargo, negativo es descuento.", type: "pay", value: [["cash", "Efectivo", 0], ["debit", "Débito", 0], ["transfer", "Transferencia o QR", -5], ["account", "Cuenta corriente", 0]], def: "0 % cada uno", min: -50, max: 100 },
      { id: "plans", name: "Cuotas de Crédito", desc: "Cada cantidad de cuotas con su recargo. De 1 a 12 renglones.", type: "plans", value: [[1, 0], [3, 10], [6, 18]], def: "1, 3 y 6 cuotas con 0 %" },
      { id: "quote", name: "Vigencia de los presupuestos", desc: "También el precio de un pedido de cliente.", type: "number", value: 7, def: 7, min: 1, max: 90, unit: "días" },
      { id: "pickup", name: "Días para retirar un pedido de cliente", desc: "Desde el aviso hasta «Sin retirar».", type: "number", value: 30, def: 30, min: 1, max: 365, unit: "días" },
      { id: "returns", name: "Plazo de cambios y devoluciones", desc: "Los días desde la venta.", type: "number", value: 15, def: 15, min: 1, max: 365, unit: "días" },
      { id: "warranty", name: "Garantía de lo fallado", desc: "Los meses en que se acepta algo fallado.", type: "number", value: 6, def: 6, min: 1, max: 60, unit: "meses" },
      { id: "offdiff", name: "Diferencia de precio sin conexión", desc: "Desde este porcentaje, una venta sin conexión va a las anomalías.", type: "number", value: 10, def: 10, min: 1, max: 100, unit: "%" }] },
    { id: "invoice", key: "F", name: "La factura", icon: "voucher", sum: "DNI, plazos, ARCA y los datos", items: [
      { id: "dni", name: "Pedir el DNI desde", desc: "Una venta a consumidor final de este total o más pide el DNI del comprador.", type: "number", value: 400000, def: null, defText: "se carga al instalar", min: 1, max: 1000000000, unit: "$", money: true },
      { id: "pending", name: "Reintentar una factura pendiente durante", desc: "Después queda la anomalía «Factura sin emitir».", type: "number", value: 5, def: 5, min: 1, max: 10, unit: "días" },
      { id: "pdf", name: "El enlace al PDF vence a los", desc: "El que se manda por WhatsApp.", type: "number", value: 30, def: 30, min: 1, max: 365, unit: "días" },
      { id: "arca", name: "CUIT y certificado de ARCA", desc: "Para emitir las facturas.", type: "arca" },
      { id: "rs", name: "Razón social", desc: "La que lleva la factura.", type: "text", value: "Ferrebress de Hernán Ferreyra" },
      { id: "addr", name: "Domicilio", desc: "", type: "text", value: "Av. 7 N.º 1234, La Plata" },
      { id: "iva", name: "Condición frente al IVA", desc: "", type: "choice", options: [["ri", "Responsable inscripto"], ["mono", "Monotributista"]], value: "ri" },
      { id: "pos", name: "Punto de venta", desc: "El número que da ARCA.", type: "number", value: 3, def: null, defText: "se carga al instalar", min: 1, max: 99999, unit: "" },
      { id: "logo", name: "Logo", desc: "Va arriba de la factura y del PDF.", type: "logo" }] },
    { id: "deposit", key: "D", name: "Depósito", icon: "box", sum: "Ajuste grande y conteos A, B y C", items: [
      { id: "bigPct", name: "Ajuste grande: más de", desc: "Un ajuste que pasa este porcentaje y la cantidad de abajo va a las anomalías.", type: "number", value: 50, def: 50, min: 1, max: 1000, unit: "%" },
      { id: "bigQty", name: "Ajuste grande: y más de", desc: "En la unidad de cada producto.", type: "number", value: 10, def: 10, min: 1, max: 10000, unit: "un." },
      { id: "days", name: "Ventas que se miran para ordenar los conteos", desc: "Para saber cuáles son los A, los B y los C.", type: "number", value: 90, def: 90, min: 30, max: 365, unit: "días" },
      { id: "pa", name: "Lo que más se mueve: los A", desc: "Los A y los B juntos no pasan de 100 %.", type: "number", value: 80, def: 80, min: 50, max: 95, unit: "%" },
      { id: "pb", name: "Lo que sigue: los B", desc: "Lo demás son los C.", type: "number", value: 15, def: 15, min: 1, max: 49, unit: "%" },
      { id: "ma", name: "Contar los A cada", desc: "", type: "number", value: 1, def: 1, min: 1, max: 12, unit: "meses" },
      { id: "mb", name: "Contar los B cada", desc: "", type: "number", value: 3, def: 3, min: 1, max: 24, unit: "meses" },
      { id: "mc", name: "Contar los C cada", desc: "", type: "number", value: 6, def: 6, min: 1, max: 36, unit: "meses" },
      { id: "openc", name: "Un conteo abierto va a las anomalías a los", desc: "", type: "number", value: 7, def: 7, min: 1, max: 90, unit: "días" }] },
    { id: "buy", key: "C", name: "Compras", icon: "truck", sum: "Atrasado a los 7 días, comprobantes", items: [
      { id: "late", name: "Un pedido a un proveedor está «Atrasado» a los", desc: "Desde que se envió.", type: "number", value: 7, def: 7, min: 1, max: 90, unit: "días" },
      { id: "tot", name: "Diferencia en el total de un comprobante", desc: "Desde esta diferencia con la suma de sus renglones va a las anomalías.", type: "number", value: 1000, def: 1000, min: 0, max: 1000000, unit: "$", money: true },
      { id: "photos", name: "Fotos por comprobante", desc: "", type: "number", value: 10, def: 10, min: 1, max: 30, unit: "fotos" },
      { id: "pdfMax", name: "Tamaño máximo del PDF de un comprobante", desc: "", type: "number", value: 10, def: 10, min: 1, max: 50, unit: "MB" }] },
    { id: "cust", key: "T", name: "Clientes", icon: "people", sum: "Deuda atrasada a los 30 días", items: [
      { id: "lateDebt", name: "Una deuda está «Atrasada» después de", desc: "Los días desde la venta. Con 30, está atrasada desde el día 31.", type: "number", value: 30, def: 30, min: 1, max: 365, unit: "días" }] },
    { id: "cash", key: "J", name: "Caja y negocio", icon: "money", sum: "Diferencia, fondo y categorías de gastos", items: [
      { id: "diff", name: "Diferencia de caja que se acepta", desc: "Hasta acá un cierre se guarda sin ir a las anomalías.", type: "number", value: 1000, def: 1000, min: 0, max: 1000000, unit: "$", money: true },
      { id: "fund", name: "Fondo para el cambio", desc: "Lo que se propone dejar en la caja al cerrar.", type: "number", value: 0, def: 0, min: 0, max: 10000000, unit: "$", money: true },
      { id: "notClosed", name: "Avisar si la caja no se cerró en", desc: "Queda la anomalía «La caja no se cerró».", type: "number", value: 2, def: 2, min: 1, max: 30, unit: "días" },
      { id: "noRot", name: "Un producto con stock «no rota» sin ventas en", desc: "", type: "number", value: 90, def: 90, min: 30, max: 730, unit: "días" },
      { id: "cats", name: "Categorías de gastos", desc: "Siempre queda al menos una. Una con gastos se da de baja: sus gastos la conservan.", type: "cats", value: [["Sueldos", true, 14], ["Alquiler", true, 11], ["Servicios", true, 32], ["Impuestos", true, 9], ["Fletes", true, 6], ["Limpieza", true, 0], ["Publicidad", false, 2]] }] },
    { id: "business", key: "N", name: "El negocio", icon: "store", sum: "La hora del local", items: [
      { id: "tz", name: "Zona horaria", desc: "Se fijó al instalar y no se cambia desde acá: correría el día de las ventas y el cierre de caja.", type: "tz", value: "Buenos Aires" },
      { id: "bizLink", name: "Los datos del negocio", desc: "Los que lleva la factura.", type: "jump", go: ["invoice", "Ver en «La factura»"] }] },
    { id: "access", key: "A", name: "Acceso", icon: "key", sum: "La sesión, el vínculo y la entrada", items: [
      { id: "idle", name: "La sesión se cierra sin uso a los", desc: "Para todos los roles. Vale en el momento, también para las sesiones abiertas.", type: "choice", options: [["15", "15 min"], ["30", "30 min"], ["60", "60 min"], ["120", "120 min"]], value: "60", def: "60" },
      { id: "max", name: "Y siempre, desde que se entró, a las", desc: "", type: "choice", options: [["4", "4 h"], ["8", "8 h"], ["12", "12 h"], ["24", "24 h"]], value: "8", def: "8" },
      { id: "linkDays", name: "Un vínculo dura", desc: "Desde la última vez que el celular y la computadora estuvieron en espejo.", type: "number", value: 30, def: 30, min: 1, max: 365, unit: "días" },
      { id: "offHours", name: "Entrar sin conexión hasta", desc: "Horas desde el último contacto con el servidor. Son también las horas para trabajar sin conexión.", type: "choice", options: [["4", "4 h"], ["8", "8 h"], ["12", "12 h"], ["24", "24 h"], ["48", "48 h"], ["72", "72 h"]], value: "24", def: "24" },
      { id: "gmin", name: "Intentos con Google por minuto", desc: "En cada dispositivo.", type: "number", value: 10, def: 10, min: 3, max: 60, unit: "por minuto" },
      { id: "fmin", name: "Intentos con la huella por minuto", desc: "En cada dispositivo.", type: "number", value: 20, def: 20, min: 3, max: 60, unit: "por minuto" },
      { id: "fail", name: "Intentos fallidos por hora", desc: "En cada cuenta.", type: "number", value: 20, def: 20, min: 5, max: 100, unit: "por hora" }] },
    { id: "offline", key: "S", name: "Sin conexión", icon: "cloud", sum: "La copia y la luz roja", items: [
      { id: "same", name: "Horas para trabajar sin conexión", desc: "Son las mismas que para entrar sin conexión.", type: "jump", value: "24 h", go: ["access", "Cambiar en «Acceso»"] },
      { id: "copy", name: "La copia avisa que está vieja a los", desc: "", type: "number", value: 3, def: 3, min: 1, max: 30, unit: "días" },
      { id: "red", name: "La luz se pone en rojo con algo sin mandar hace", desc: "", type: "number", value: 4, def: 4, min: 1, max: 24, unit: "horas" }] },
    { id: "more", key: "M", name: "Mejoras y procesos", icon: "hammer", sum: "Fotos por aviso, topes de procesos", items: [
      { id: "tphotos", name: "Fotos por aviso", desc: "En Mejoras y errores.", type: "number", value: 3, def: 3, min: 0, max: 10, unit: "fotos" },
      { id: "tdays", name: "Borrar la captura y las fotos de un aviso terminado a los", desc: "", type: "number", value: 90, def: 90, min: 1, max: 365, unit: "días" },
      { id: "procs", name: "Procesos, como mucho", desc: "Bajarlo no borra nada: no deja agregar más.", type: "number", value: 50, def: 50, min: 1, max: 500, unit: "procesos" },
      { id: "steps", name: "Pasos y decisiones por dibujo", desc: "", type: "number", value: 60, def: 60, min: 10, max: 300, unit: "pasos" }] }
  ];
  if (C === "norate") GROUPS[1].items[2].value = null;
  VB.setting = function (id) { var r = null; GROUPS.forEach(function (g) { g.items.forEach(function (it) { if (it.id === id) r = it; }); }); return r; };
  VB.group = function (id) { return GROUPS.filter(function (g) { return g.id === id; })[0]; };

  function fmtNum(v, it) {
    if (v == null) return "";
    var s = it && it.dec ? (Math.round(v * 100) / 100).toFixed(v % 1 ? 2 : 0) : String(Math.round(v));
    var neg = s.charAt(0) === "-"; if (neg) s = s.slice(1);
    var p = s.split("."); return (neg ? "−" : "") + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (p[1] ? "," + p[1] : "");
  }
  VB.fmtNum = fmtNum;
  VB.fmtVal = function (it, v) {
    if (v === undefined) v = it.value;
    if (it.type === "number") return v == null ? "Falta cargarlo" : it.money ? V3.money(v) : fmtNum(v, it) + (it.unit ? " " + it.unit : "");
    if (it.type === "choice") { var o = it.options.filter(function (x) { return x[0] === v; })[0]; return o ? o[1] : ""; }
    return String(v);
  };
  VB.rangeText = function (it) {
    if (it.money) return "Entre " + V3.money(it.min) + " y " + V3.money(it.max);
    return "Entre " + fmtNum(it.min, it) + " y " + fmtNum(it.max, it) + (it.unit ? " " + it.unit : "");
  };
  VB.defText = function (it) {
    if (it.defText) return "No tiene valor de arranque: " + it.defText;
    if (it.def === null) return "No tiene valor de arranque";
    if (it.def == null) return "";
    if (it.type === "choice") { var o = it.options.filter(function (x) { return x[0] === it.def; })[0]; return "De arranque, " + (o ? o[1] : it.def); }
    if (it.type === "number") return "De arranque, " + (it.money ? V3.money(it.def) : fmtNum(it.def, it) + (it.unit ? " " + it.unit : ""));
    return "De arranque, " + it.def;
  };
  /* Validar un número (R2.2): devuelve { err } con el rango, o { v } */
  VB.check = function (it, raw) {
    var s = String(raw).trim().replace(/\$/g, "").replace(/\s/g, "").replace("−", "-");
    if (it.dec) s = s.replace(/\./g, "").replace(",", "."); else s = s.replace(/\./g, "");
    if (!/^-?\d+(\.\d+)?$/.test(s)) return { err: "Escribí un número. " + VB.rangeText(it) + "." };
    var v = +s;
    if (!it.dec && v % 1) return { err: "Un número entero. " + VB.rangeText(it) + "." };
    if (v < it.min || v > it.max) return { err: VB.rangeText(it) + "." };
    if (it.id === "pa" || it.id === "pb") { var o = VB.setting(it.id === "pa" ? "pb" : "pa"); if (v + o.value > 100) return { err: "Los A y los B juntos no pasan de 100 % (los " + (it.id === "pa" ? "B" : "A") + " son " + o.value + " %)." }; }
    return { v: v };
  };
  VB.priceImpact = function (it, v) {
    if (it.id === "step") return v === it.value ? 0 : { "0.01": 3412, "0.05": 3410, "0.1": 3406, "0.5": 3389, "1": 3371, "5": 3302, "10": 3195, "50": 2740, "100": 2511, "500": 1960, "5000": 3301, "10000": 3388, "1000": 2950 }[v];
    if (it.id === "rate") return 214;
    return 0;
  };

  /* ---------------- El numerador: una ventanita con rueditas y dos botones de bronce ---------------- */
  VB.numCtl = function (it, opts) {
    opts = opts || {};
    var v = opts.value !== undefined ? opts.value : it.value, ro = !VB.canEdit() || opts.ro;
    var wide = it.money || (it.max >= 100000) || it.dec;
    return '<div class="b-num' + (ro ? " is-ro" : "") + (wide ? " wide" : "") + '" data-num="' + esc(it.id) + '">' +
      (ro ? "" : '<button class="b-nb" data-step="-1" aria-label="Uno menos">' + icon("minus") + "</button>") +
      '<label class="b-win">' + (it.money ? '<span class="u l">$</span>' : "") + '<input inputmode="' + (it.dec || it.min < 0 ? "decimal" : "numeric") + '" value="' + (v == null ? "" : fmtNum(v, it)) + '"' +
      (v == null ? ' placeholder="Falta"' : "") + (ro ? " disabled" : "") + ' aria-label="' + esc(it.name) + '"></label>' +
      (ro ? "" : '<button class="b-nb" data-step="1" aria-label="Uno más">' + icon("plus") + "</button>") +
      (it.unit && !it.money ? '<span class="u">' + esc(it.unit) + "</span>" : "") + "</div>";
  };
  /* La botonera de radio vieja: la tecla apretada se queda hundida */
  VB.keysCtl = function (it) {
    var ro = !VB.canEdit();
    return '<div class="b-keys' + (it.options.length > 6 ? " many" : "") + (ro ? " is-ro" : "") + '" role="radiogroup" aria-label="' + esc(it.name) + '">' + it.options.map(function (o) {
      var on = o[0] === it.value;
      return '<button class="b-key' + (on ? " is-down" : "") + '" role="radio" aria-checked="' + on + '" data-v="' + esc(o[0]) + '"' + (ro ? " disabled" : "") + ">" + esc(o[1]) + "</button>";
    }).join("") + "</div>";
  };
  VB.errAt = function (host, msg) {
    var e = $(".b-err", host); if (!e) { e = h('<div class="b-err" role="alert"></div>'); host.appendChild(e); }
    e.hidden = !msg; e.innerHTML = msg ? icon("warning") + "<span>" + msg + "</span>" : "";
    var n = $(".b-num", host); if (n) { n.classList.toggle("is-bad", !!msg); if (msg) { n.classList.remove("anim-shake"); void n.offsetWidth; n.classList.add("anim-shake"); } }
  };
  /* Hace andar un numerador: con los botones o escribiendo; se guarda al cambiarlo (R2.1) */
  VB.wireNum = function (host, it, o) {
    o = o || {};
    var box = $(".b-num", host); if (!box || box.classList.contains("is-ro")) return;
    var inp = $("input", box), timer = null, before = it.value;
    function commit(v) {
      clearTimeout(timer);
      if (v === it.value) { VB.errAt(host, ""); return; }
      if (o.conflict && o.conflict(it)) return;
      var old = it.value;
      if (it.confirm && o.confirm) { o.confirm(it, v, function (ok) { if (ok) save(v, old, true); else { inp.value = fmtNum(old, it); } }); return; }
      save(v, old);
    }
    function save(v, old, noUndo) {
      it.value = v; inp.value = fmtNum(v, it); VB.errAt(host, "");
      box.classList.remove("anim-tick"); void box.offsetWidth; box.classList.add("anim-tick");
      var msg = esc(o.label || it.name) + ": de " + esc(VB.fmtVal(it, old)) + " a <b>" + esc(VB.fmtVal(it, v)) + "</b>.";
      if (noUndo) V3.note(msg); else V3.done(msg, function () { it.value = old; inp.value = fmtNum(old, it); if (o.onSaved) o.onSaved(it); });
      if (o.onSaved) o.onSaved(it);
    }
    $$("[data-step]", box).forEach(function (b) {
      b.addEventListener("click", function () {
        var cur = VB.check(it, inp.value); var base = cur.v != null ? cur.v : (it.value != null ? it.value : it.min);
        var step = it.money ? (base >= 100000 ? 10000 : 1000) : it.max >= 100000 ? 1000 : it.dec ? 10 : 1;
        var nv = Math.round((base + step * +b.getAttribute("data-step")) * 100) / 100;
        if (nv < it.min || nv > it.max) { VB.errAt(host, VB.rangeText(it) + "."); return; }
        inp.value = fmtNum(nv, it); VB.errAt(host, "");
        clearTimeout(timer); timer = setTimeout(function () { commit(nv); }, it.confirm ? 900 : 650);
      });
    });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); inp.blur(); } if (e.key === "Escape") { inp.value = fmtNum(it.value, it); VB.errAt(host, ""); } });
    inp.addEventListener("blur", function () {
      if (inp.value.trim() === "" && it.value == null) return;
      var r = VB.check(it, inp.value);
      if (r.err) { VB.errAt(host, r.err); inp.value = it.value == null ? "" : fmtNum(it.value, it); return; }
      commit(r.v);
    });
  };

  /* ================================================================ Las anomalías (R9; 15 · R11) */
  VB.CHAPTERS = [
    ["Listas de precios", "list", ["No se pudo leer la lista", "Filas salteadas", "La IA llegó al 80 % del tope", "Se alcanzó el tope de la IA", "La clave de la IA no anda", "Oferta grande", "Cotización sin actualizar"]],
    ["Stock", "box", ["No inventariado", "Ajuste grande"]],
    ["Vender", "bag", ["Precio a mano por debajo del costo", "Factura sin emitir", "Datos de factura sin verificar", "Cambio sin la venta", "Combo sin precio", "Precio distinto sin conexión"]],
    ["Compras", "truck", ["Precio distinto al de la lista", "Recibido sin producto", "El total no da", "La anulación dejó el stock en 0"]],
    ["Clientes", "people", ["Se pasó del límite de cuenta corriente", "Venta sin conexión sobre el límite", "Posible cliente duplicado"]],
    ["Números del negocio", "chart", ["Diferencia de caja", "Diferencia con el posnet o el banco", "Ventas que llegaron después del cierre", "La caja no se cerró"]],
    ["Sin conexión", "cloud", ["Hecho sin conexión", "Hora imposible"]],
    ["Conteos", "list", ["Diferencia grande en un conteo", "Conteo abierto hace mucho", "Encontrado sin producto"]]
  ];
  VB.chapterOf = function (type) { var c = null; VB.CHAPTERS.forEach(function (x) { if (x[2].indexOf(type) >= 0) c = x; }); return c; };
  var A = [
    { id: "a1", type: "Hecho sin conexión", when: "Hoy 8:15", state: "open", what: "Un envío del celular de Ana Núñez con 3 cosas que no pasaron",
      shipment: { device: "Moto G54 del mostrador", person: "Ana Núñez", made: "Ayer, de 18:40 a 19:12", arrived: "Hoy 8:15", items: [
        { id: "i1", icon: "bag", what: "Venta de $ 24.500", detail: "Taladro percutor 13 mm 750 W, 2 Tarugos nylon S8 × 100, Cinta aisladora 20 m", at: "Ayer 18:40", why: "El taladro percutor estaba dado de baja cuando llegó la venta.", reject: "La mercadería igual salió: el stock baja por lo vendido y los $ 24.500 quedan como diferencia de caja.", accept: "La venta entra con la hora en que se hizo; el taladro vuelve a estar dado de alta para esta venta.", state: null },
        { id: "i2", icon: "people", what: "Cobro de cuenta de Ramón Quiroga, $ 40.000", detail: "Factura B 0003-00011902, en efectivo", at: "Ayer 18:52", unconfirmed: true, why: "Chocó con la computadora: la misma factura se cobró dos veces.",
          sides: [["Este celular", "Ana Núñez · 18:52", "$ 40.000 en efectivo"], ["Computadora del mostrador", "Lucía Ferreyra · 18:50", "$ 40.000 por transferencia"]], reject: "El cobro del celular queda sin efecto y los $ 40.000 en efectivo quedan como saldo a favor de Ramón Quiroga.", accept: "Quedan los dos cobros: Ramón Quiroga queda con $ 40.000 a favor.", state: null },
        { id: "i3", icon: "truck", what: "Recepción de Bulonera Centro", detail: "4 renglones del pedido 0041", at: "Ayer 19:12", why: "El pedido ya estaba recibido desde la computadora.", reject: "El stock no suma estos 4 renglones otra vez.", accept: "El stock suma los 4 renglones otra vez: quedan como recibidos dos veces.", state: null }] } },
    { id: "a3", type: "No inventariado", when: "Hoy 10:31", state: "open", what: "Se vendieron 3 «Tornillo autoperforante 8 × 1\"» que nunca se contaron", cause: ["Ver el producto", "products"],
      facts: [["Producto", "Tornillo autoperforante 8 × 1\" punta mecha"], ["Vendidos", "3 un., venta de Ana Núñez a las 10:31"], ["Stock", "Sin contar"]],
      resolve: ["Hay N", "box", "Ajustar stock"], closes: "Se cierra sola cuando el producto tiene stock cargado." },
    { id: "a2", type: "No se pudo leer la lista", when: "1/12 15:10", state: "open", what: "Distribuidora Norte · norte_dic.pdf", cause: ["Ver la lista", "price-lists"],
      facts: [["Proveedor", "Distribuidora Norte"], ["Archivo", "norte_dic.pdf · 18,3 MB"], ["Subida por", "Lucía Ferreyra, 1/12 15:10"], ["Motivo", "Es un PDF con dos columnas de precio y la IA alcanzó el tope de este mes"]],
      closes: "Se cierra sola cuando esa lista se lee o el proveedor sube otra que sí se lee." },
    { id: "a4", type: "Factura sin emitir", when: "Hoy 7:00", state: "open", what: "Venta de $ 15.000 a Ramón Quiroga, del 2/12: ARCA ya no acepta su fecha", cause: ["Ver la venta", "today-sales"],
      facts: [["Comprobante", "B 0003-00012390"], ["Fecha de la venta", "2/12/2026"], ["Intentos", "5 días, sin respuesta de ARCA"], ["Lo que pasa", "ARCA no acepta facturas con más de 5 días"]],
      resolve: ["Emitir con la fecha de hoy", "voucher", "Anular ventas de cualquier día"], closes: "Se cierra sola cuando la factura se emite." },
    { id: "a6", type: "Diferencia de caja", when: "Ayer 20:05", state: "open", what: "El cierre de ayer dio $ 2.300 de menos", cause: ["Ver el cierre", "register-closings"],
      facts: [["Cierre", "Lunes 7/12, Lucía Ferreyra"], ["Contado", "$ 412.700"], ["Esperado", "$ 415.000"], ["Diferencia", "− $ 2.300 (se aceptan $ 1.000)"]] },
    { id: "a5", type: "Posible cliente duplicado", when: "Ayer 16:20", state: "open", what: "«Ramon Quiroga» y «Ramón Quiroga» tienen el mismo teléfono", cause: ["Ver los clientes", "customers"],
      facts: [["Cliente 1", "Ramón Quiroga · 11 5555-0142 · debe $ 85.000"], ["Cliente 2", "Ramon Quiroga · 11 5555-0142 · sin deuda"]], resolve: ["Unir los dos clientes", "people", "Administrar clientes"] },
    { id: "r1", type: "Filas salteadas", when: "21/11 9:33", state: "reviewed", what: "Aceros Litoral · lista del 20/11: 14 filas salteadas", cause: ["Ver la lista", "price-lists"], note: ["Lucía Ferreyra", "22/11 8:10", "Son los títulos de cada rubro: la lista viene así."],
      rows: [["AL-1022", "Llave combinada 10 mm Bahco", "", "Sin precio"], ["AL-2290", "Disco flap 115 grano 60", "consultar", "El precio no es un número"], ["", "BROCAS Y MECHAS", "", "Sin código"], ["AL-3310", "Mecha widia 8 mm", "0", "Precio cero"]], rowsMore: 10 },
    { id: "r2", type: "Ajuste grande", when: "18/11 17:40", state: "reviewed", what: "Tomás Rivas sacó 24 «Tarugos nylon S8 × 100»: 80 % del stock", cause: ["Ver el stock", "stock"], note: ["Lucía Ferreyra", "19/11 9:00", "Se rompió una caja al descargar."] },
    { id: "c1", type: "Cotización sin actualizar", when: "1/12 8:00", state: "closed", what: "La cotización del dólar llevaba 9 días sin cambiar", closedWhy: "Se cerró sola el 2/12, cuando se cargó la cotización nueva." },
    { id: "c2", type: "Conteo abierto hace mucho", when: "20/11 8:00", state: "closed", what: "Pasillo 3 · Pinturas estuvo abierto 8 días", closedWhy: "Se cerró sola el 21/11, al cerrarse el conteo." }
  ];
  if (C === "empty") A = A.filter(function (a) { return a.state !== "open"; });
  if (C === "own") { A[0].shipment.person = V3.me().name; A[0].shipment.device = "Esta computadora"; A[0].what = "Un envío tuyo con 3 cosas que no pasaron"; }
  VB.ANOMALIES = A;

  /* ================================================================ Los archivos de las listas (R10) */
  VB.FILES = [
    { id: "f1", file: "aceros_litoral_nov.xlsx", sup: "Aceros Litoral", list: "Lista del 20/11", status: "applied", at: "20/11 9:30", mb: 12.6 },
    { id: "f2", file: "Herrajes Oeste octubre.xlsx", sup: "Herrajes Oeste", list: "Lista del 30/10", status: "applied", at: "30/10 11:02", mb: 2.2 },
    { id: "f3", file: "pinturas-ribera-1-11.xlsx", sup: "Pinturas Ribera", list: "Lista del 1/11", status: "applied", at: "1/11 8:45", mb: 5.1 },
    { id: "f4", file: "moreno_precios.csv", sup: "Eléctrica Moreno", list: "Lista del 28/11", status: "applied", at: "28/11 16:20", mb: 0.8 },
    { id: "f5", file: "norte_dic.pdf", sup: "Distribuidora Norte", list: "Lista del 1/12", status: "unreadable", at: "1/12 15:10", mb: 18.3 },
    { id: "f6", file: "delta-importados.pdf", sup: "Importadora Delta", list: "Lista del 2/12", status: "applied", at: "2/12 10:05", mb: 6.8 },
    { id: "f7", file: "Bulonera Centro 12-2026.xlsx", sup: "Bulonera Centro", list: "Lista del 5/12", status: "waiting", at: "5/12 9:12", mb: 4.2 },
    { id: "f8", file: "ribera_ofertas.xlsx", sup: "Pinturas Ribera", list: "Lista del 6/12", status: "question", at: "6/12 17:48", mb: 0.6 },
    { id: "f9", file: "herrajes_dic.xlsx", sup: "Herrajes Oeste", list: "Lista del 7/12", status: "applying", at: "Ayer 17:48", mb: 2.4 },
    { id: "f10", file: "Sanitarios del Parque - dic.xlsx", sup: "Sanitarios del Parque", list: "Lista del 8/12", status: "reading", at: "Hoy 11:50", mb: 3.4 }
  ];
  if (C === "empty") VB.FILES = [];
  if (C === "near") VB.FILES.forEach(function (f) { f.mb = Math.round(f.mb * 1.62 * 10) / 10; });
  VB.STATUS = { applied: ["Aplicada", "green"], waiting: ["En espera", "amber"], unreadable: ["No se pudo leer", "red"], question: ["Con una pregunta", "amber"], reading: ["Leyendo", "blue"], applying: ["Aplicándose", "blue"] };

  /* ================================================================ La IA (R13; 08 · R11) */
  VB.MODELS = ["Claude Haiku 4.5", "Claude Sonnet 4.5", "Claude Opus 4.5"];
  var AI = VB.AI = {
    on: C !== "off", key: C === "nokey" ? null : "7f3A", keyBy: "Héctor Bustos, 3/9", cap: 20, tries: 3,
    features: [
      { id: "readers", name: "Lectores de listas", what: "Escribe el lector de una planilla que ningún lector reconoce.", off: "Las listas se leen con los lectores que ya hay.", on: true, spent: 6.90, model: "Claude Sonnet 4.5" },
      { id: "chat", name: "Chat con la IA", what: "Pregunta sus dudas al escribir un lector.", off: "No se chatea: la lista «Con una pregunta» espera.", on: true, spent: 2.10, model: "Claude Sonnet 4.5" },
      { id: "dups", name: "Duplicados", what: "Compara las descripciones parecidas del catálogo.", off: "Los duplicados se sugieren solo con reglas.", on: true, spent: 1.40, model: "Claude Haiku 4.5" },
      { id: "photo", name: "Buscar con una foto", what: "Describe la pieza de la foto, en Catálogo y en Vender.", off: "Se busca tipeando.", on: C !== "partial", spent: 0.80, model: "Claude Haiku 4.5" },
      { id: "docs", name: "Comprobantes de compra", what: "Lee la foto o el PDF de un remito o una factura.", off: "El comprobante se carga a mano.", on: true, spent: 1.40, model: "Claude Haiku 4.5" }]
  };
  if (C === "warn80") AI.features[0].spent = 12.30;
  if (C === "cap") { AI.features[0].spent = 13.20; AI.features[1].spent = 3.10; }
  if (C === "nokey") AI.features.forEach(function (f) { f.spent = 0; });
  AI.spent = function () { return Math.round(AI.features.reduce(function (a, f) { return a + f.spent; }, 0) * 100) / 100; };
  VB.usd = function (n) { return "US$ " + n.toFixed(2).replace(".", ","); };
  VB.AI_CAP = { id: "aiCap", name: "Tope mensual", type: "number", value: AI.cap, def: 20, min: 1, max: 500, unit: "dólares" };
  VB.AI_TRIES = { id: "aiTries", name: "Intentos para corregir un lector", type: "number", value: AI.tries, def: 3, min: 1, max: 10, unit: "intentos" };

  /* ================================================================ Los lectores (08 · R5.8) */
  VB.READERS = [
    { sup: "Aceros Litoral", items: [
      { id: "r-ace", name: "Aceros Litoral · Excel", origin: "auto", since: "6/8/2026", last: "Lista del 20/11", on: true },
      { id: "r-ace0", name: "Aceros Litoral · Excel 2024", origin: "dev", since: "12/3/2026", last: "Lista del 5/8", on: false, offBy: "Lucía Ferreyra, 21/11" }] },
    { sup: "Bulonera Centro", items: [
      { id: "r-bul", name: "Bulonera · planilla 2025", origin: "dev", since: "12/3/2026", last: "Lista del 5/12 (en espera)", on: true }] },
    { sup: "Distribuidora Norte", items: [{ id: "r-dis", name: "Norte · Excel", origin: "auto", since: "10/7/2026", last: "Lista del 10/7", on: true }], note: "Su lista de diciembre es un PDF que ningún lector lee todavía." },
    { sup: "Eléctrica Moreno", items: [{ id: "r-ele", name: "Eléctrica Moreno · CSV", origin: "auto", since: "28/11/2026", last: "Lista del 28/11", on: true }] },
    { sup: "Herrajes Oeste", items: [{ id: "r-her", name: "Herrajes Oeste · Excel", origin: "ai", since: "30/10/2026", last: "Lista del 7/12", on: true, chat: true }] },
    { sup: "Importadora Delta", items: [{ id: "r-imp", name: "Importadora Delta · PDF", origin: "ai", since: "2/12/2026", last: "Lista del 2/12", on: true, chat: true }] },
    { sup: "Pinturas Ribera", items: [
      { id: "r-pin", name: "Pinturas Ribera · Excel", origin: "dev", since: "12/3/2026", last: "Lista del 1/11", on: true },
      { id: "r-pin2", name: "Ribera · ofertas", origin: "ai", since: "6/12/2026", last: "Lista del 6/12 (con una pregunta)", on: true, chat: true }] },
    { sup: null, items: [{ id: "r-gen", name: "Planilla con IVA aparte", origin: "dev", since: "Versión 2026.11", last: "Todavía ninguna", on: true }] }
  ];
  if (C === "empty") VB.READERS = [];
  VB.ORIGIN = { dev: ["Escrito por un programador", "wrench"], auto: ["Automático", "gear"], ai: ["Generado por IA", "bulb"] };
  VB.SUPS = ["Aceros Litoral", "Bulonera Centro", "Distribuidora Norte", "Eléctrica Moreno", "Herrajes Oeste", "Importadora Delta", "Pinturas Ribera"];
})();
