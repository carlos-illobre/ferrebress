/* Versión 2 · El kit: el marco de los dos dispositivos y todo lo que cualquier pantalla puede abrir.
   Se carga después de icons.js, data.js y ../ready.js. Una pantalla se arma con FB2.screen({...}); lo demás
   (hojas, «…», tostadas, espera, lector, sin permiso…) se pide con las funciones de FB2. Cómo se usa, con
   ejemplos, en index.html y en ../design-notes.md («El kit»). No se cambia desde una pantalla. */
(function () {
  "use strict";
  var DEV = document.documentElement.dataset.device === "phone" ? "phone" : "desktop";
  var D = window.D2;

  /* ======================= El estado de la maqueta (el panel «Estados») ======================= */
  var Q = new URLSearchParams(location.search);
  var S = {
    who: Q.get("who") || "admin",          // admin | seller
    net: Q.get("net") || "on",             // on | sending | off | late
    ow: Q.get("ow") !== "0",               // el dispositivo trabaja sin conexión (04 · 15)
    link: Q.get("link") || "direct",       // none | direct | server | asleep | paused
    notice: Q.get("notice") || "",         // new-version | must-update | wrong | rejected
    env: Q.get("env") === "test",          // el ambiente de pruebas (00 · R10)
    motion: Q.get("motion") || "",         // reduce
    "case": Q.get("case") || ""
  };
  var CARRY = ["who", "net", "ow", "link", "env", "motion"];
  function query(extra) {
    var p = new URLSearchParams();
    CARRY.forEach(function (k) {
      var v = S[k];
      if (k === "ow") { if (!v) p.set("ow", "0"); return; }
      if (k === "env") { if (v) p.set("env", "test"); return; }
      if (k === "who" && v === "admin") return; if (k === "net" && v === "on") return; if (k === "link" && v === "direct") return;
      if (v) p.set(k, v);
    });
    Object.keys(extra || {}).forEach(function (k) { if (extra[k] != null && extra[k] !== "") p.set(k, extra[k]); });
    var s = p.toString(); return s ? "?" + s : "";
  }

  /* ======================= Quién entró y sus permisos (02 · R7) =======================
     Todos los permisos de la aplicación, con su nombre y por grupo, como los lista 02 · R7.1. Ningún módulo ni
     pantalla suma permisos ni los parcha: se pregunta con FB2.can("Nombre") o FB2.can(["Uno", "Otro"]) (alcanza
     con uno). Un nombre que no está acá avisa en la consola. */
  var PEOPLE = { admin: { name: "Lucía Ferreyra", initials: "LF", roles: "Administrador" }, seller: { name: "Marcos Paz", initials: "MP", roles: "Vendedor" } };
  var PERM_GROUPS = [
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
  var ALL_PERMS = []; PERM_GROUPS.forEach(function (g) { g.perms.forEach(function (p) { ALL_PERMS.push(p[0]); }); });
  /* Los dos que van solo al Superadministrador (02 · R7.4): en la maqueta, con el caso «super» de la pantalla */
  var SUPER_ONLY = ["Cambiar la clave de la IA", "Cargar el certificado de ARCA"];
  /* Lo que incluye cada permiso (02 · R7.1 y el capítulo que lo define) */
  var INCLUDES = {
    "Administrar personas": ["Ver las personas"], "Cortar sesiones y huellas": ["Ver las personas"], "Administrar roles": ["Ver las personas"],
    "Ver quién hizo qué": ["Ver las personas", "Ver costos"], "Ver la ganancia": ["Ver cómo va el negocio", "Ver costos", "Ver la deuda con proveedores"],
    "Ajustar la caja": ["Ver los cierres de caja"], "Vender sobre el límite": ["Vender en cuenta corriente"], "Registrar pagos a proveedores": ["Ver la deuda con proveedores"],
    "Administrar clientes": ["Ver clientes"], "Dibujar procesos": ["Ver procesos"],
    "Anular ventas de cualquier día": ["Vender", "Ver las ventas del día", "Ver ventas de otros días", "Anular ventas del día"]
  };
  /* Los roles de quien entra en la maqueta: el Administrador tiene todo menos lo del Superadministrador; el Vendedor,
     lo del rol que propone la maqueta (el mismo de Más → Usuarios → Roles): sin «Ver clientes», de un cliente ve
     solo el nombre, el teléfono y el saldo */
  var ROLE_PERMS = {
    admin: ALL_PERMS.filter(function (p) { return SUPER_ONLY.indexOf(p) < 0; }),
    seller: ["Vender", "Vender en cuenta corriente", "Registrar devoluciones", "Cobrar cuentas corrientes", "Cerrar la caja",
      "Mover dinero de la caja", "Contar stock", "Recibir mercadería", "Ver procesos"]
  };
  var warned = {};
  function can(perm) {
    if (!perm) return true;
    if (Array.isArray(perm)) return perm.some(can);
    if (ALL_PERMS.indexOf(perm) < 0) { if (!warned[perm]) { warned[perm] = true; console.warn("FB2.can: el permiso «" + perm + "» no está en la lista de 02 · R7.1"); } return S.who === "admin"; }
    if (SUPER_ONLY.indexOf(perm) >= 0) return S["case"] === "super";
    return ROLE_PERMS[S.who === "seller" ? "seller" : "admin"].indexOf(perm) >= 0;
  }
  function permName(perm) { return Array.isArray(perm) ? perm.join("» o «") : perm; }
  function holders(perm) {
    var list = Array.isArray(perm) ? perm : [perm];
    if (list.every(function (p) { return SUPER_ONLY.indexOf(p) >= 0; })) return "Héctor Bustos (Superadministrador)";
    var seller = list.some(function (p) { return ROLE_PERMS.seller.indexOf(p) >= 0; });
    return "Lucía Ferreyra (Administrador), Héctor Bustos (Superadministrador)" + (seller ? " y quien tiene el rol Vendedor" : "");
  }
  var PERMS = { groups: PERM_GROUPS, all: ALL_PERMS, superOnly: SUPER_ONLY, includes: INCLUDES, roles: ROLE_PERMS, holders: holders };

  /* ======================= El menú: seis partes y sus pestañas (00 · R1.1, R1.2) =======================
     Cada pestaña: [id, nombre, ícono, permiso (o lista: alcanza con uno), número, tono, para qué sirve (en Más), "soon"].
     Lo que no se puede usar no aparece (02 · R7.7). */
  var CASH_ANY = ["Mover dinero de la caja", "Ver los cierres de caja", "Ajustar la caja"];   // la pestaña Caja: mover dinero o ver los cierres (14)
  var MENU = [
    { id: "sell", name: "Vender", icon: "cart", key: "V", tabs: [
      ["sale", "Vender", "cart", "Vender"], ["today-sales", "Ventas del día", "receipt", ["Vender", "Ver las ventas del día"]],
      ["quotes", "Presupuestos", "document-text", "Vender"], ["customer-orders", "Pedidos de clientes", "clipboard-task", "Vender"]] },
    { id: "cash", name: "Caja", icon: "money", key: "J", tabs: [["cash-register", "Caja", "money", CASH_ANY], ["register-closings", "Cierres", "history", ["Ver los cierres de caja", "Ajustar la caja"]]] },
    { id: "catalog", name: "Catálogo", icon: "tag-multiple", key: "C", tabs: [
      ["products", "Productos", "box"], ["price-lists", "Listas", "text-bullet-list-square"],                       // Listas, para todos (08 · R1.3)
      ["duplicates", "Duplicados", "copy", "Unir productos", 6], ["free-items", "Ítems libres", "note", "Cargar listas"]] },
    { id: "deposit", name: "Depósito", icon: "box-multiple", key: "D", tabs: [
      ["stock", "Stock", "box-checkmark", null, 12], ["faulty", "Fallados", "wrench"], ["to-buy", "Para comprar", "shopping-bag", "Encargar compras"],
      ["purchase-orders", "Pedidos a proveedores", "clipboard-text-ltr", "Encargar compras"], ["receive", "Recibir", "vehicle-truck", ["Recibir mercadería", "Anular compras"]],
      ["counts", "Conteos", "number-symbol", ["Contar stock", "Ajustar stock"]]] },
    { id: "business", name: "Negocio", icon: "data-trending", key: "N", tabs: [                                       // 14 · R9.3
      ["overview", "Resumen", "data-trending", "Ver cómo va el negocio"], ["business-sales", "Ventas", "data-bar-vertical", "Ver cómo va el negocio"],
      ["business-purchases", "Compras", "shopping-bag", "Ver la deuda con proveedores"], ["inventory", "Inventario", "box", ["Ver cómo va el negocio", "Ver la ganancia"]],
      ["expenses", "Gastos", "wallet", ["Ver la ganancia", "Cargar gastos"]], ["accountant", "Para el contador", "calculator", "Ver la ganancia"],
      ["customers", "Clientes", "people"], ["suppliers-debt", "Proveedores", "building-retail", null, 2, "bad", null, null, "Ver la deuda con proveedores"],   // para todos; los importes, con el permiso
      ["not-sold", "Lo que no se vendió", "arrow-trending-down", "Ver lo que no se vendió"]] },
    { id: "more", name: "Más", icon: "apps", key: "M", tabs: [
      ["processes", "Procesos", "flash", "Ver procesos", null, null, "Los pasos guardados para tareas de todos los días"],
      ["tickets", "Mejoras y errores", "person-feedback", null, 2, "own", "Avisar algo que anda mal o pedir una mejora, y seguir tus avisos"],   // su número no suma al de Más

      ["users", "Usuarios", "people-team", ["Ver las personas", "Administrar roles", "Ver quién hizo qué"], null, null, "Quién entra, sus roles y quién hizo qué"],
      ["device-settings", "Configuración", "settings", null, null, null, "Lo de este dispositivo: la hora, sin conexión y tus dispositivos"],
      ["administration", "Administración", "toolbox", null, 3, "bad", "Los ajustes para todos, las anomalías y la IA"],   // cualquiera con sesión (06 · R1.2)
      ["manual", "Manual", "question-circle", null, null, null, "Cómo se usa cada pantalla, paso a paso", "soon"]] }
  ];
  /* Las pestañas de Usuarios (Más → Usuarios) */
  var USERS_TABS = [["users", "Usuarios", "people-team", "Ver las personas"], ["roles", "Roles", "lock-closed", "Administrar roles"], ["audit-log", "Quién hizo qué", "history", "Ver quién hizo qué"]];
  function tabObj(t) { return { id: t[0], name: t[1], icon: t[2], perm: t[3], count: t[8] && !can(t[8]) ? null : t[4], tone: t[5], desc: t[6], soon: t[7] === "soon" }; }
  function partTabs(part) {
    var p = MENU.filter(function (m) { return m.id === part; })[0]; if (!p) return [];
    var tabs = p.tabs.map(tabObj);
    if (DEV === "phone" && part === "sell") tabs = tabs.concat([tabObj(MENU[1].tabs[0])]);    // Caja va como pestaña de Vender; Cierres, dentro de Caja (00 · R1.1)
    return tabs.filter(function (t) { return can(t.perm); });
  }
  function partCount(part) {
    var tabs = partTabs(part);
    var n = 0, bad = false; tabs.forEach(function (t) { if (t.count && t.tone !== "own") { n += t.count; if (t.tone === "bad") bad = true; } });
    return n ? { n: n, bad: bad } : null;
  }
  function partVisible(m) { return partTabs(m.id).length > 0; }
  function firstTab(part) { var t = partTabs(part).filter(function (x) { return !x.soon; })[0]; return t ? t.id : null; }

  /* ======================= Utilidades ======================= */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var missingIcons = {};
  function icon(name, cls) {
    var p = window.I2[name] || window.I2[String(name).replace(/-f$/, "")];
    if (!p) { if (!missingIcons[name]) { missingIcons[name] = true; console.warn("FB2.icon: falta el ícono «" + name + "» en common/icons.js"); } p = window.I2["circle"]; } return '<span class="ic ' + (cls || "") + '" aria-hidden="true"><svg viewBox="0 0 20 20">' + p + "</svg></span>"; }
  function iconize(root) { $$("i[data-i]", root || document).forEach(function (i) { var t = document.createElement("span"); t.innerHTML = icon(i.dataset.i, i.className); i.replaceWith(t.firstChild); }); }
  function thousands(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function money(n) { if (n == null) return "—"; var neg = n < 0; n = Math.round(Math.abs(n)); return (neg ? "− " : "") + "$ " + thousands(String(n)); }
  function money2(n) { if (n == null) return "—"; var neg = n < 0, f = Math.abs(n).toFixed(2).split("."); return (neg ? "− " : "") + "$ " + thousands(f[0]) + "," + f[1]; }
  function qty(n, unit) { var s = (Math.round(n * 1000) / 1000).toString().replace(".", ","); return s + " " + (unit || "un."); }
  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); iconize(t.content); return t.content.childElementCount === 1 ? t.content.firstElementChild : t.content; }
  function href(id, extra) { return "../" + id + "/index.html" + query(extra); }
  function ready(id) { return (window.FB2_READY || []).indexOf(id) >= 0; }
  function nameOf(id) { var n = null; MENU.concat([{ tabs: USERS_TABS }]).forEach(function (m) { m.tabs.forEach(function (t) { if (t[0] === id) n = t[1]; }); }); return n || id; }
  function go(id, extra) {
    if (!ready(id)) { toast("«" + nameOf(id) + "» todavía no está hecha en la versión 2.", { kind: "info", icon: "info" }); return; }
    location.href = href(id, extra);
  }

  /* ======================= La tostada, con «Deshacer» ======================= */
  var toastBox;
  function toast(msg, o) {
    o = o || {};
    if (!toastBox) { toastBox = document.createElement("div"); toastBox.className = "toasts"; document.body.appendChild(toastBox); }
    if (o.single !== false) $$(".toast", toastBox).forEach(function (t) { t.remove(); });   // un solo aviso con «Deshacer» (07 · R1.4)
    var ms = o.ms || (o.undo ? 5000 : 3200);
    var t = h('<div class="toast ' + (o.kind || "") + '" role="status">' + icon(o.icon || (o.kind === "bad" ? "error-circle" : o.kind === "warn" ? "warning" : o.kind === "info" ? "info" : "checkmark-circle")) +
      '<span class="msg">' + msg + "</span>" + (o.undo ? '<button class="act" data-undo>Deshacer</button>' : "") + (o.action ? '<button class="act" data-action>' + esc(o.action[0]) + "</button>" : "") +
      '<button class="x" aria-label="Cerrar">' + icon("dismiss", "ic-16") + '</button><i class="life" style="animation-duration:' + ms + 'ms"></i></div>');
    toastBox.appendChild(t);
    var timer = setTimeout(close, ms);
    function close() { clearTimeout(timer); t.classList.add("out"); setTimeout(function () { t.remove(); }, 220); }
    t.querySelector(".x").onclick = close;
    if (o.undo) t.querySelector("[data-undo]").onclick = function () { close(); o.undo(); toast("Listo: quedó como estaba.", { kind: "info", icon: "arrow-undo", ms: 2000 }); };
    if (o.action) t.querySelector("[data-action]").onclick = function () { close(); o.action[1](); };
    return { close: close };
  }

  /* ======================= Las capas: hojas, diálogos y menús ======================= */
  var layers = [];
  function topLayer() { return layers[layers.length - 1] || null; }
  function pushLayer(l) { layers.push(l); clearMark(); }
  function popLayer(l) { var i = layers.indexOf(l); if (i >= 0) layers.splice(i, 1); }
  function scrim(onClick, clear) { var s = document.createElement("div"); s.className = "scrim" + (clear ? " clear" : ""); s.onclick = onClick; document.body.appendChild(s); return s; }

  /* Una hoja: en la computadora, un panel que entra por la derecha; en el celular, desde abajo.
     o: { title, body (html o nodo), foot (html), wide, full, onClose, dismissable } → { el, body, close } */
  function sheet(o) {
    var l = {};
    var s = scrim(function () { if (o.dismissable !== false) close(); });
    var el = h('<section class="sheet ' + (DEV === "phone" ? "bottom" : "side") + (o.wide ? " wide" : "") + (o.full ? " full" : "") + '" role="dialog" aria-modal="true">' +
      (DEV === "phone" && !o.full ? '<div class="grab"></div>' : "") +
      '<header class="sheet-h">' + (o.back ? '<button class="btn subtle icon" data-close aria-label="Volver">' + icon("arrow-left") + "</button>" : "") + "<h2>" + esc(o.title || "") + "</h2>" +
      (o.headExtra || "") + (o.back ? "" : '<button class="btn subtle icon" data-close aria-label="Cerrar">' + icon("dismiss") + "</button>") + "</header>" +
      '<div class="sheet-b scroll-thin"></div>' + (o.foot ? '<footer class="sheet-f">' + o.foot + "</footer>" : "") + "</section>");
    var b = el.querySelector(".sheet-b");
    if (typeof o.body === "string") { b.innerHTML = o.body; iconize(b); } else if (o.body) b.appendChild(o.body);
    document.body.appendChild(el);
    $$("[data-close]", el).forEach(function (x) { x.onclick = close; });
    function close(silent) {
      if (l.closed) return; l.closed = true; popLayer(l);
      el.classList.add("out"); s.style.animation = "fade-out 200ms forwards";
      setTimeout(function () { el.remove(); s.remove(); }, 200);
      if (o.onClose && silent !== true) o.onClose();
    }
    l.el = el; l.body = b; l.close = close; l.kind = "sheet";
    /* El título de una hoja que cambia (otro paso, otro modo): texto, o html con { html: true } */
    l.setTitle = function (t, opt) { var t2 = el.querySelector(".sheet-h h2"); if (opt && opt.html) { t2.innerHTML = t; iconize(t2); } else t2.textContent = t; t2.classList.remove("swap"); void t2.offsetWidth; t2.classList.add("swap"); };
    pushLayer(l);
    setTimeout(function () { var f = DEV === "desktop" && el.querySelector("[autofocus], .sheet-b input:not([type=checkbox]):not([type=radio])"); if (f) f.focus(); }, 60);
    return l;
  }
  function dialog(o) {
    var l = {};
    var s = scrim(function () { if (o.dismissable !== false) close(); });
    var el = h('<section class="dialog" role="dialog" aria-modal="true"><header class="sheet-h">' + (o.icon ? icon(o.icon, "ic-24") : "") + "<h2>" + esc(o.title) + "</h2></header>" +
      '<div class="sheet-b"></div>' + (o.foot ? '<footer class="sheet-f">' + o.foot + "</footer>" : "") + "</section>");
    var b = el.querySelector(".sheet-b"); if (typeof o.body === "string") { b.innerHTML = o.body; iconize(b); } else if (o.body) b.appendChild(o.body);
    document.body.appendChild(el);
    function close() { if (l.closed) return; l.closed = true; popLayer(l); el.remove(); s.remove(); if (o.onClose) o.onClose(); }
    $$("[data-close]", el).forEach(function (x) { x.onclick = close; });
    l.el = el; l.body = b; l.close = close; l.kind = "dialog"; pushLayer(l);
    return l;
  }
  /* Pedir confirmación (solo para anular, reintegros y lo que no se deshace: 10 · R1.9) */
  function confirm(o) {
    return new Promise(function (res) {
      var d = dialog({ title: o.title, icon: o.icon, body: "<p>" + o.text + "</p>", foot: '<button class="btn" data-close>' + (o.cancel || "Cancelar") + '</button><button class="btn primary ' + (o.danger ? "danger" : "") + '" data-ok>' + esc(o.ok) + "</button>", onClose: function () { res(false); } });
      d.el.querySelector("[data-ok]").onclick = function () { res(true); d.close(); };
      if (o.danger) d.el.querySelector("[data-ok]").style.background = "var(--bad)";
      setTimeout(function () { d.el.querySelector("[data-ok]").focus(); }, 30);
    });
  }

  /* El «…» (00 · R2.14, R2.15). items: [{ label, icon, key, act, danger, disabled, why, perm, net, sep, head }] */
  function menu(anchor, items, o) {
    o = o || {};
    items = items.filter(function (it) { return !it.perm || can(it.perm); });
    if (!items.length) return null;
    var l = {}, used = {};
    var el = document.createElement("div"); el.className = "menu" + (DEV === "phone" ? " as-sheet" : ""); el.setAttribute("role", "menu");
    items.forEach(function (it) {
      if (it.sep) { el.appendChild(document.createElement("hr")); return; }
      if (it.head) { el.appendChild(h('<div class="mh">' + esc(it.head) + "</div>")); return; }
      var k = (it.key || "").toUpperCase();
      if (!k || used[k]) { k = ""; var w = it.label.normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase(); for (var i = 0; i < w.length; i++) if (!used[w[i]]) { k = w[i]; break; } }
      used[k] = true;
      var off = it.disabled || (it.net && S.net !== "on" && S.net !== "sending" && !(it.net === "work" && S.ow));
      var b = h('<button class="mi' + (it.danger ? " danger" : "") + '" role="menuitem"' + (off ? " disabled" : "") + ' data-k="' + k + '">' + icon(it.icon || "circle") + '<span class="lbl">' + esc(it.label) +
        (off && (it.why || it.net) ? '<br><span class="why">' + esc(it.why || "Sin conexión") + "</span>" : "") + "</span>" + (DEV === "desktop" ? '<span class="k">' + k + "</span>" : "") + "</button>");
      if (off && (it.why || it.net)) b.style.height = "auto", b.style.padding = "6px 10px";
      b.onclick = function () { if (off) return; close(); setTimeout(function () { it.act && it.act(); }, 0); };
      el.appendChild(b);
    });
    document.body.appendChild(el);
    var s = scrim(close, DEV === "desktop"); s.style.zIndex = 399;
    if (DEV === "desktop") {
      var r = anchor ? anchor.getBoundingClientRect() : { right: innerWidth / 2, bottom: innerHeight / 2, top: innerHeight / 2, left: innerWidth / 2 };
      var w = el.offsetWidth, hh = el.offsetHeight;
      var left = o.alignLeft ? r.left : r.right - w; left = Math.max(8, Math.min(left, innerWidth - w - 8));
      var top = r.bottom + 4; if (top + hh > innerHeight - 8) top = Math.max(8, r.top - hh - 4);
      el.style.left = left + "px"; el.style.top = top + "px";
    }
    var btns = $$(".mi:not(:disabled)", el), idx = 0;
    function mark(i) { btns.forEach(function (b) { b.classList.remove("is-marked"); }); idx = (i + btns.length) % btns.length; if (btns[idx]) btns[idx].classList.add("is-marked"); }
    if (DEV === "desktop" && o.keyboard !== false) mark(0);
    var prev = markEl;
    function close() { if (l.closed) return; l.closed = true; popLayer(l); el.remove(); s.remove(); if (prev && document.contains(prev)) setMark(prev); if (o.onClose) o.onClose(); }
    l.el = el; l.close = close; l.kind = "menu";
    l.key = function (e) {
      if (e.key === "ArrowDown") { mark(idx + 1); return true; }
      if (e.key === "ArrowUp") { mark(idx - 1); return true; }
      if (e.key === "Enter") { if (btns[idx]) btns[idx].click(); return true; }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { var k = e.key.toUpperCase(), b = btns.filter(function (x) { return x.dataset.k === k; })[0]; if (b) { b.click(); return true; } }
      return false;
    };
    layers.push(l);
    return l;
  }

  /* ======================= La espera (00 · R7) =======================
     busy(boton, { label, ms, steps }) → Promise. Nada antes de 300 ms; después, la marca en el botón; pasado 1 s,
     qué se está haciendo y su avance (con steps, cuánto lleva); al terminar, «Listo» un instante. */
  function busy(btn, o) {
    o = o || {}; var ms = o.ms || 1600;
    return new Promise(function (res) {
      var t1 = setTimeout(function () { if (btn) { btn.classList.add("busy"); btn.setAttribute("aria-busy", "true"); } }, 300);
      var bar, t2 = setTimeout(function () {
        bar = h('<div class="waitbar" role="status"><span class="spin" style="color:var(--brand-80)"></span><div class="grow"><b>' + esc(o.label || "Trabajando…") + '</b><div class="progress ' + (o.steps ? "" : "indet") + '"><i></i></div></div><span class="faint pct"></span></div>');
        document.body.appendChild(bar);
        if (o.steps) { var p = 0, iv = setInterval(function () { p = Math.min(1, p + 0.18); bar.querySelector(".progress").style.setProperty("--p", p); bar.querySelector(".pct").textContent = Math.round(p * 100) + " %"; if (p >= 1) clearInterval(iv); }, ms / 8); }
      }, 1000);
      setTimeout(function () {
        clearTimeout(t1); clearTimeout(t2);
        if (btn) { btn.classList.remove("busy"); btn.removeAttribute("aria-busy"); }
        if (bar) { bar.innerHTML = icon("checkmark-circle") + "<b>Listo</b>"; bar.querySelector(".ic").style.color = "var(--ok)"; setTimeout(function () { bar.remove(); }, 700); }
        res();
      }, ms);
    });
  }

  /* ======================= La marca del teclado (00 · R2) ======================= */
  var markEl = null;
  function setMark(el) { clearMark(); if (!el) return; markEl = el; el.classList.add("is-marked"); if (el.scrollIntoView) el.scrollIntoView({ block: "nearest" }); document.body.classList.remove("mouse"); }
  function clearMark() { if (markEl) markEl.classList.remove("is-marked"); markEl = null; document.body.classList.remove("menu-keys"); }
  function marked() { return markEl && document.contains(markEl) ? markEl : null; }

  /* ======================= Los íconos del vínculo y de la conexión ======================= */
  var LINK = {
    none: { d: "Sin vincular", p: "Sin vincular", icon: "link-dismiss", dot: "off", sub: "" },
    direct: { d: "Celular · Directo", p: "Directo", icon: DEV === "desktop" ? "phone" : "desktop", dot: "", sub: "Moto G54 del mostrador" },
    server: { d: "Celular · Por el servidor", p: "Por el servidor", icon: DEV === "desktop" ? "phone" : "desktop", dot: "warn", sub: "Moto G54 del mostrador" },
    asleep: { d: "Celular · Sin conectar", p: "Sin conectar", icon: DEV === "desktop" ? "phone" : "desktop", dot: "off", sub: "Abrí Ferrebress en el celular" },
    paused: { d: "Celular · En pausa", p: "Espejo en pausa", icon: "pause-circle", dot: "warn", sub: "El espejo está en pausa" }
  };
  if (DEV === "phone") { LINK.direct.sub = LINK.server.sub = "Chrome en Windows"; LINK.asleep.sub = "Abrí Ferrebress en la computadora"; }
  var NET = {
    on: { label: "En línea", sub: "todo enviado", dot: "" },
    sending: { label: "Enviando…", sub: "2 cosas", dot: "brand" },
    off: { label: "Sin conexión", sub: "3 por enviar", dot: "warn" },
    late: { label: "Sin conexión", sub: "buscá internet", dot: "bad" }
  };
  var PENDING = [
    { what: "Venta de $ 18.500", when: "Hoy 11:42", icon: "cart" },
    { what: "Cobro de cuenta de Ramón Quiroga, $ 40.000", when: "Hoy 11:05", icon: "receipt-money" },
    { what: "Conteo de Pasillo 2 · Herramientas, 2 renglones", when: S.net === "late" ? "Ayer 17:30" : "Hoy 10:20", icon: "number-symbol", old: S.net === "late" }
  ];

  function linkDetail(anchor) {
    var L = LINK[S.link], other = DEV === "desktop" ? "el celular" : "la computadora";
    var body = S.link === "none"
      ? '<p class="muted">Vinculado, ' + other + ' muestra lo mismo que esta pantalla y sirve de lector de códigos y de cámara.</p><div class="msgbar">' + icon("info") + '<span class="grow">Para vincular, abrí Ferrebress en ' + other + ' y leé el código que aparece acá.</span></div>'
      : '<dl class="kv"><dt>Con</dt><dd>' + esc(L.sub) + '</dd><dt>Cómo se hablan</dt><dd>' + (S.link === "direct" ? "Directo, por la red del local" : S.link === "server" ? "Por el servidor (más lento)" : S.link === "paused" ? "En pausa" : "Separados") + '</dd><dt>Desde</dt><dd>Hoy 8:12</dd></dl>' +
        '<div><div class="hint" style="margin-bottom:6px">Hoy</div><div style="display:flex;height:10px;border-radius:5px;overflow:hidden;gap:2px"><i style="flex:5;background:var(--ok)"></i><i style="flex:1;background:var(--warn)"></i><i style="flex:2;background:#C8C8C8"></i><i style="flex:4;background:var(--ok)"></i></div><div class="hint" style="display:flex;justify-content:space-between;margin-top:4px"><span>8:12</span><span>Directo · Por el servidor · Separados</span><span>Ahora</span></div></div>';
    var foot = S.link === "none" ? '<button class="btn primary" data-a="link">' + icon("link") + 'Vincular</button><button class="btn" data-a="read">' + icon("qr-code") + "Leer el código</button>"
      : S.link === "paused" ? '<button class="btn primary" data-a="resume">' + icon("arrow-clockwise") + 'Reanudar</button><button class="btn" data-a="unlink">Desvincular</button>'
      : S.link === "asleep" ? '<button class="btn" data-a="reconnect">' + icon("arrow-sync") + 'Reconectar</button><button class="btn" data-a="unlink">Desvincular</button>'
      : '<button class="btn" data-a="test">' + icon("flash") + 'Probar la conexión directa</button><button class="btn" data-a="pause">' + icon("pause-circle") + 'Desconectar</button><button class="btn subtle danger" data-a="unlink">Desvincular</button>';
    var title = S.link === "none" ? "Vincular " + other : "El vínculo con " + other;
    var l;
    if (DEV === "desktop") l = flyout(anchor, { title: title, icon: L.icon, body: body, foot: foot });
    else l = sheet({ title: title, body: body, foot: foot });
    $$("[data-a]", l.el).forEach(function (b) { b.onclick = function () { l.close(); toast({ link: "Mostrando el código para vincular", read: "Abriendo la cámara para leer el código", resume: "El espejo sigue", unlink: "Se desvinculó. Podés volver a vincular desde acá.", reconnect: "Buscando " + other + "…", test: "La conexión directa anda", pause: "Se desconectó: cada uno sigue por su lado" }[b.dataset.a], { kind: "info", icon: "info" }); }; });
  }
  function pendingDetail(anchor) {
    var N = NET[S.net];
    var body = (S.net === "late" ? '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>Hay algo sin mandar hace más de 24 horas.</b> Buscá internet: hasta entonces no se puede vender.</span></div>' : "") +
      (S.net === "on" ? '<p class="muted">Todo lo que hiciste en este dispositivo ya llegó al servidor.</p>' :
        '<p class="muted">Lo tuyo que todavía no llegó al servidor. Sale solo cuando vuelve la conexión: no hace falta hacer nada.</p>' +
        PENDING.map(function (p) { return '<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--stroke-3)">' + icon(p.icon) + '<div style="flex:1"><b>' + esc(p.what) + '</b><div class="hint">' + p.when + " · " + esc(PEOPLE[S.who].name) + "</div></div>" + (p.old ? '<span class="tag bad">' + icon("warning") + "Hace mucho</span>" : '<span class="tag">Sin mandar</span>') + "</div>"; }).join(""));
    var foot = S.net === "on" ? "" : '<button class="btn" data-a="retry">' + icon("arrow-clockwise") + "Reintentar</button>";
    var l = DEV === "desktop" ? flyout(anchor, { title: N.label + (S.net === "on" ? " · todo enviado" : ""), icon: S.net === "on" ? "cloud-checkmark" : "cloud-off", body: body, foot: foot }) : sheet({ title: N.label, body: body, foot: foot });
    var r = l.el.querySelector("[data-a=retry]"); if (r) r.onclick = function () { busy(r, { label: "Probando la conexión…", ms: 1500 }).then(function () { l.close(); toast("Todavía sin conexión: se vuelve a probar solo.", { kind: "warn" }); }); };
  }
  function flyout(anchor, o) {
    var l = {};
    var el = h('<div class="flyout" role="dialog"><div class="fh">' + icon(o.icon || "info", "ic-24") + "<h3>" + esc(o.title) + '</h3><button class="btn subtle icon" data-close aria-label="Cerrar">' + icon("dismiss") + '</button></div><div class="fb">' + o.body + "</div>" + (o.foot ? '<div class="ff">' + o.foot + "</div>" : "") + "</div>");
    document.body.appendChild(el);
    var r = anchor.getBoundingClientRect(); el.style.top = r.bottom + 6 + "px"; el.style.left = Math.max(8, Math.min(r.right - el.offsetWidth, innerWidth - el.offsetWidth - 8)) + "px";
    var s = scrim(close, true);
    function close() { if (l.closed) return; l.closed = true; popLayer(l); el.remove(); s.remove(); }
    el.querySelector("[data-close]").onclick = close;
    l.el = el; l.close = close; l.kind = "flyout"; pushLayer(l); return l;
  }

  /* ======================= La persona, «Avisar» y «Salir» (00 · R1.10) ======================= */
  function personMenu(anchor) {
    var P = PEOPLE[S.who];
    var body = '<div style="display:flex;gap:12px;align-items:center"><span class="avatar" style="width:48px;height:48px;font-size:17px">' + P.initials + '</span><div><b style="font-size:16px">' + P.name + '</b><div class="muted">' + P.roles + '</div><div class="hint">Entró hoy a las 8:12 en esta ' + (DEV === "desktop" ? "computadora" : "celular") + "</div></div></div>";
    var foot = '<button class="btn" data-a="ticket">' + icon("person-feedback") + 'Avisar</button><button class="btn" data-a="out">' + icon("sign-out") + "Salir</button>";
    var l = DEV === "desktop" ? flyout(anchor, { title: "Tu sesión", icon: "person", body: body, foot: foot }) : sheet({ title: "Tu sesión", body: body, foot: foot });
    l.el.querySelector("[data-a=ticket]").onclick = function () { l.close(); newTicket(); };
    l.el.querySelector("[data-a=out]").onclick = function () { l.close(); signOut(); };
  }
  function signOut() {
    if (S.net === "off" || S.net === "late") {
      confirm({ title: "Hay 3 cosas sin mandar", icon: "warning", text: "Si salís, quedan guardadas en este dispositivo y salen cuando vuelvas a entrar acá con conexión. Nadie más las ve.", ok: "Salir igual", cancel: "Quedarme" })
        .then(function (ok) { if (ok) toast("Saliste. (En la aplicación, se vuelve a la entrada.)", { kind: "info" }); });
    } else toast("Saliste. (En la aplicación, se vuelve a la entrada.)", { kind: "info" });
  }
  /* «Avisar»: el aviso nuevo completo (12 · pantalla 2), el de common/modules/new-ticket.js, desde cualquier pantalla:
     la barra de arriba, el menú de la persona y Más del celular. Si la pantalla no lo cargó, se carga al pedirlo.
     Anda también sin conexión. */
  function newTicket(o) {
    o = o || { fromAvisar: true };
    if (window.FB2.openNewTicket) { window.FB2.openNewTicket(o); return; }
    var sc = document.createElement("script"); sc.src = "../../common/modules/new-ticket.js";
    sc.onload = function () { window.FB2.openNewTicket(o); };
    document.head.appendChild(sc);
  }

  /* ======================= Sin permiso (02 · pantalla 4) ======================= */
  function noPermission(target, o) {
    var html = '<div class="np" style="display:grid;place-items:center;flex:1;padding:24px"><div class="card" style="max-width:' + (DEV === "desktop" ? "640px" : "100%") + ';width:100%;padding:' + (DEV === "desktop" ? "32px" : "24px 20px") + ';display:grid;gap:16px">' +
      '<div style="display:flex;gap:16px;align-items:center"><span style="width:56px;height:56px;border-radius:50%;background:var(--warn-bg);color:var(--warn);display:grid;place-items:center;flex:none">' + icon("lock-closed", "ic-28") + "</span>" +
      '<div><h2 class="t-sub1">' + (DEV === "desktop" ? "No tenés permiso para " + esc(o.what) : "Sin permiso") + '</h2><p class="muted">' + (DEV === "desktop" ? "Para usar esto hace falta un permiso que tu rol no tiene. No es un error: se pide." : esc(o.what)) + "</p></div></div>" +
      '<dl class="kv" style="font-size:14px;grid-template-columns:auto 1fr"><dt>Falta</dt><dd style="text-align:left">«' + esc(permName(o.perm)) + '»</dd><dt>Lo tienen</dt><dd style="text-align:left">' + esc(holders(o.perm)) + '</dd><dt>Lo da</dt><dd style="text-align:left">Quien tiene «Administrar roles», en Más → Usuarios → Roles</dd></dl>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-a="copy">' + icon("copy") + 'Copiar el pedido</button><button class="btn" data-a="home">' + icon("arrow-left") + "Ir a Vender</button></div>" +
      (DEV === "desktop" ? '<div class="coach">' + icon("lightbulb") + '<b>¿Qué conviene hacer?</b><p>Copiá el pedido y mandáselo a quien lo da. Cuando te lo den, esta pantalla se abre sola la próxima vez: no hace falta salir.</p></div>' : "") + "</div></div>";
    target.innerHTML = html; iconize(target);
    target.querySelector("[data-a=copy]").onclick = function () { toast("Copiado: «" + PEOPLE[S.who].name + " pide «" + permName(o.perm) + "» para " + o.what + "».»"); };
    target.querySelector("[data-a=home]").onclick = function () { go("sale"); };
  }

  /* ======================= El lector de códigos (03 · pantalla 2) =======================
     scanner({ continuous, purpose, onRead(code), samples:[[code, label]] }) */
  var SAMPLES = [["7790001000017", "Martillo"], ["7790001000031", "Tarugos"], ["7790001000116", "Lámpara LED"], ["7790001000055", "Látex 4 L"], ["7799999000001", "Un código que no es de nada"]];
  function scanner(o) {
    o = o || {}; var reads = 0;
    var samples = (o.samples || SAMPLES).map(function (s) { return '<button class="tag" data-code="' + s[0] + '" style="cursor:pointer;height:28px">' + icon("barcode-scanner") + esc(s[1]) + "</button>"; }).join("");
    var demo = '<div style="display:grid;gap:6px;padding:10px;border:1px dashed #B0B0B0;border-radius:8px"><span class="hint">Maqueta: tocá uno para simular que se leyó</span><div style="display:flex;flex-wrap:wrap;gap:6px">' + samples + "</div></div>";
    var l;
    if (DEV === "phone") {
      var nocam = S["case"] === "nocamera";
      var modes = o.modes ? '<div class="seg full sc-modes" role="radiogroup" style="margin-bottom:12px">' + o.modes.map(function (m) { return '<button role="radio" data-mode="' + m[0] + '">' + esc(m[1]) + "</button>"; }).join("") + "</div>" : "";
      l = sheet({ title: o.fromDesktop ? "La computadora quiere escanear" : "Escanear", full: true, back: true, body: modes +
        (nocam ? '<div style="display:grid;gap:10px;justify-items:center;text-align:center;padding:40px 8px">' + icon("camera", "ic-48") + '<h3 class="t-sub2">No se puede usar la cámara</h3><p class="muted">En Chrome: tocá el candado de la barra, Permisos, Cámara, Permitir.</p></div>'
          : '<div class="cam" style="position:relative;height:420px;border-radius:16px;overflow:hidden;background:radial-gradient(120% 80% at 50% 40%,#3a4048,#14171b)">' +
            '<div style="position:absolute;left:12%;right:12%;top:32%;height:120px;border-radius:12px;box-shadow:0 0 0 9999px rgba(0,0,0,.45);border:2px solid rgba(255,255,255,.9)"></div>' +
            '<div class="laser" style="position:absolute;left:14%;right:14%;top:calc(32% + 8px);height:2px;background:#FF4D4D;box-shadow:0 0 8px #FF4D4D;animation:laser 1.6s ease-in-out infinite alternate"></div>' +
            '<div class="cam-label" style="position:absolute;left:0;right:0;bottom:16px;text-align:center;color:#fff;font-weight:600">' + (o.continuous ? 'Lee de corrido · <span class="rc">0</span> leídos' : "Apuntá al código") + "</div>" +
            '<button class="p-ib" style="position:absolute;right:10px;top:10px;color:#fff;background:rgba(0,0,0,.35)" aria-label="Linterna">' + icon("flashlight") + "</button></div>") +
        '<div style="display:flex;gap:8px;margin-top:12px"><div class="input touch" style="flex:1">' + icon("number-symbol") + '<input inputmode="numeric" placeholder="Tipear el código" data-type></div><button class="btn touch primary icon" data-send aria-label="Mandar">' + icon("send") + "</button></div>" +
        '<div style="margin-top:12px">' + demo + "</div>", onClose: o.onClose });
    } else {
      var st = S.link;
      var top = st === "none" ? '<div class="msgbar">' + icon("phone") + '<span class="grow"><b>El lector es la cámara del celular.</b> Vinculalo una vez y cada código que lea cae acá.</span><button class="btn" data-a="link">Vincular el celular</button></div>'
        : st === "asleep" ? '<div class="msgbar warn">' + icon("phone") + '<span class="grow"><b>Abrí Ferrebress en el celular.</b> Está vinculado pero no conectado.</span></div>'
        : st === "paused" ? '<div class="msgbar warn">' + icon("pause-circle") + '<span class="grow"><b>El espejo está en pausa.</b></span><button class="btn" data-a="resume">Reanudar</button></div>'
        : '<div style="display:flex;gap:16px;align-items:center;padding:16px;border-radius:12px;background:var(--brand-160)"><span style="width:56px;height:56px;border-radius:14px;background:#fff;display:grid;place-items:center;color:var(--brand-80);box-shadow:var(--sh-4)">' + icon("phone", "ic-32") + '</span><div style="flex:1"><b class="t-sub2">Leyendo con el celular…</b><p class="muted">Apuntá la cámara del Moto G54 al código. ' + (o.continuous ? "Lee de corrido: cada código cae en " + esc(o.purpose || "la pantalla") + "." : "Se cierra solo al leer uno.") + '</p></div><span class="spin" style="color:var(--brand-80);width:22px;height:22px"></span></div>';
      l = sheet({ title: "Escanear", body: '<div style="display:grid;gap:16px">' + top +
        (o.continuous ? '<div class="hint">Leídos: <b class="rc">0</b></div>' : "") +
        '<div class="field"><label for="sc-type">O tipealo</label><div class="input lg">' + icon("number-symbol") + '<input id="sc-type" data-type autofocus placeholder="Código de barras" inputmode="numeric"></div><span class="hint">Enter lo manda · Esc cierra</span></div>' + demo +
        '<div class="coach">' + icon("lightbulb") + "<b>Para leer más rápido</b><p>" + (o.continuous ? "No hace falta cerrar entre uno y otro: seguí leyendo y cada producto se suma a " + esc(o.purpose || "la pantalla") + "." : "Alt + E lo abre desde cualquier lugar de la pantalla.") + "</p></div></div>", onClose: o.onClose });
      var lk = l.el.querySelector("[data-a=link]"); if (lk) lk.onclick = function () { l.close(); toast("Mostrando el código para vincular", { kind: "info" }); };
      var rs = l.el.querySelector("[data-a=resume]"); if (rs) rs.onclick = function () { toast("El espejo sigue", { kind: "info" }); };
    }
    function read(code) {
      if (!code) return;
      reads++; var rc = l.el.querySelector(".rc"); if (rc) rc.textContent = reads;
      if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) { /* sin vibración */ }
      if (o.onRead) o.onRead(code);
      if (!o.continuous) l.close(true);
    }
    $$("[data-code]", l.el).forEach(function (b) { b.onclick = function () { read(b.dataset.code); }; });
    function paintModes() {
      $$("[data-mode]", l.el).forEach(function (b) { b.setAttribute("aria-checked", (b.dataset.mode === "run") === !!o.continuous); });
      var cl = l.el.querySelector(".cam-label"); if (cl) cl.innerHTML = o.continuous ? 'Lee de corrido · <span class="rc">' + reads + "</span> leídos · cada uno suma 1" : "Apuntá al código";
    }
    $$("[data-mode]", l.el).forEach(function (b) { b.onclick = function () { o.continuous = b.dataset.mode === "run"; paintModes(); if (o.onMode) o.onMode(o.continuous); }; });
    if (o.modes) paintModes();
    var inp = l.el.querySelector("[data-type]");
    function sendTyped() { var v = inp.value.trim(); if (!/^[0-9A-Za-z]{4,32}$/.test(v)) { toast("Un código de 4 a 32 letras y números", { kind: "warn" }); return; } inp.value = ""; read(v); }
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); sendTyped(); } });
    var sb = l.el.querySelector("[data-send]"); if (sb) sb.onclick = sendTyped;
    return l;
  }
  var laserCss = document.createElement("style"); laserCss.textContent = "@keyframes laser{from{transform:translateY(0)}to{transform:translateY(100px)}}"; document.head.appendChild(laserCss);

  /* ======================= La foto para la computadora (03 · pantalla 3) ======================= */
  function photoRequest(o) {
    if (DEV === "desktop") {
      if (S.link === "none") { toast("Sin celular vinculado: elegí la foto como archivo o vinculá el celular.", { kind: "info", action: ["Vincular el celular", function () { linkDetail($(".link-chip")); }] }); return; }
      var bar = h('<div class="waitbar" style="bottom:20px;min-width:520px" role="status">' + icon("phone", "ic-24") + '<div class="grow"><b>' + (S.link === "asleep" ? "Abrí Ferrebress en el celular" : S.link === "paused" ? "El espejo está en pausa" : "Esperando la foto del celular…") + '</b><span class="hint">' + esc(o.purpose) + ' · Esc cancela</span><div class="progress"><i></i></div></div><button class="btn" data-a="cancel">Cancelar</button></div>');
      document.body.appendChild(bar);
      var l = { close: function () { bar.remove(); popLayer(l); }, kind: "strip" }; pushLayer(l);
      bar.querySelector("[data-a=cancel]").onclick = l.close;
      if (S.link === "direct" || S.link === "server") {
        setTimeout(function () { if (!document.contains(bar)) return; bar.querySelector("b").textContent = "Mandando la foto…"; var p = 0, iv = setInterval(function () { p += 0.2; bar.querySelector(".progress").style.setProperty("--p", Math.min(1, p)); if (p >= 1) { clearInterval(iv); l.close(); o.onPhoto && o.onPhoto(); } }, 260); }, 1800);
      }
      return l;
    }
  }

  /* ======================= Los avisos del marco ======================= */
  function frameNotices(box) {
    if (S.notice === "new-version") {
      var n = h('<div class="msgbar">' + icon("arrow-sync") + '<span class="grow"><b>Hay una versión nueva.</b> ' + (DEV === "desktop" ? "Actualizar tarda unos segundos y no se pierde lo que estás haciendo." : "") + '</span><button class="btn primary" data-a="up">Actualizar</button><button class="btn subtle icon" aria-label="Cerrar" data-a="x">' + icon("dismiss") + "</button></div>");
      box.appendChild(n); n.querySelector("[data-a=x]").onclick = function () { n.remove(); };
      n.querySelector("[data-a=up]").onclick = function () { busy(n.querySelector("[data-a=up]"), { label: "Actualizando…", ms: 1400 }).then(function () { n.remove(); }); };
    }
    if (S.notice === "rejected") {
      var r = h('<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>No se pudo guardar una venta hecha sin conexión</b> (11:42, $ 18.500): ' + (DEV === "desktop" ? "el producto estaba dado de baja. Quedó en Administración → Anomalías para revisarla." : "quedó en Anomalías.") + '</span><button class="btn" data-a="x">Entendido</button></div>');
      box.appendChild(r); r.querySelector("[data-a=x]").onclick = function () { r.remove(); };
    }
    if (S.net === "off" || S.net === "late") {
      var o = h('<div class="msgbar ' + (S.net === "late" ? "bad" : "warn") + '">' + icon("wifi-off") + '<span class="grow"><b>' + (S.net === "late" ? "Hace más de 24 horas que hay algo sin mandar." : "Sin conexión.") + "</b> " +
        (DEV === "desktop" ? (S.net === "late" ? "Buscá internet: hasta que se mande, no se puede vender." : S.ow ? "Lo de atender sigue andando; lo que necesita internet está en gris hasta que vuelva." : "Lo que está en gris necesita internet. Se puede leer lo que ya estaba en pantalla.") : "") +
        '</span><button class="btn" data-a="retry">Reintentar</button></div>');
      box.appendChild(o); var rb = o.querySelector("[data-a=retry]"); rb.onclick = function () { busy(rb, { label: "Probando la conexión…", ms: 1300 }).then(function () { toast("Todavía sin conexión.", { kind: "warn" }); }); };
    }
    if (S.notice === "must-update") {
      document.body.appendChild(h('<div class="blocker"><div class="card"><span style="width:64px;height:64px;border-radius:50%;background:var(--brand-160);color:var(--brand-80);display:grid;place-items:center">' + icon("arrow-sync", "ic-32") + '</span><h2 class="t-sub1">Hay que actualizar para seguir</h2><p class="muted">Esta versión ya no se entiende con el servidor. Lo que estabas haciendo no se pierde.</p><button class="btn primary lg" onclick="this.classList.add(\'busy\')">Actualizar</button></div></div>'));
    }
    if (S.notice === "wrong") setTimeout(somethingWrong, 400);
  }
  function somethingWrong() {
    var d = dialog({ title: "Algo salió mal", icon: "error-circle", dismissable: false, body:
      '<p>' + (DEV === "desktop" ? "La aplicación tuvo un problema que no es tuyo. Lo que estabas haciendo sigue ahí. Si avisás, le llega a quien lo arregla con una captura (con los datos de clientes y los costos tapados) y los últimos pasos." : "Lo que estabas haciendo sigue ahí.") + '</p><dl class="kv" style="margin-top:12px"><dt>Código</dt><dd>E-7F3A-21</dd><dt>Hora</dt><dd>11:58</dd></dl>',
      foot: '<button class="btn" data-a="skip">Seguir sin avisar</button><button class="btn primary" data-a="send">' + icon("send") + "Avisar y seguir</button>" });
    d.el.querySelector(".ic").style.color = "var(--bad)";
    d.el.querySelector("[data-a=skip]").onclick = function () { d.close(); };
    d.el.querySelector("[data-a=send]").onclick = function () { d.close(); toast("Aviso guardado en Mejoras y errores."); };
  }

  /* ======================= El panel «Estados» ======================= */
  function statesPanel(cfg) {
    var btn = h('<button class="states-btn" title="Cambiar lo que muestra la maqueta">Estados</button>');
    document.body.appendChild(btn);
    btn.onclick = function () {
      var groups = [
        ["Quién entró", "who", [["admin", "Administrador"], ["seller", "Vendedor"]], "El Vendedor tiene lo del rol Vendedor: vende, cobra, mueve la caja, la cierra, cuenta y recibe. No ve costos, ni los números del negocio, ni los cierres, ni los datos de los clientes."],
        ["Conexión", "net", [["on", "En línea"], ["sending", "Enviando"], ["off", "Sin conexión"], ["late", "Sin conexión hace mucho"]]],
        ["Trabajar sin conexión", "ow", [["1", "Habilitado"], ["0", "No"]]],
        ["Vínculo con el otro dispositivo", "link", [["none", "Sin vincular"], ["direct", "Directo"], ["server", "Por el servidor"], ["asleep", "Sin conectar"], ["paused", "En pausa"]]],
        ["Avisos del marco", "notice", [["", "Ninguno"], ["new-version", "Versión nueva"], ["must-update", "Hay que actualizar"], ["wrong", "Algo salió mal"], ["rejected", "Algo rechazado"]]],
        ["Casos de esta pantalla", "case", [["", "Normal"]].concat((cfg.cases || []).map(function (c) { return [c[0], c[1]]; }))],
        ["Ambiente", "env", [["", "Producción"], ["test", "Ambiente de prueba"]]],
        ["Animaciones", "motion", [["", "Normales"], ["reduce", "Reducidas"]]]
      ];
      var cur = { who: S.who, net: S.net, ow: S.ow ? "1" : "0", link: S.link, notice: S.notice, "case": S["case"], env: S.env ? "test" : "", motion: S.motion };
      var html = groups.map(function (g) {
        return "<fieldset><legend>" + g[0] + '</legend><div class="opts">' + g[2].map(function (o) { return '<button class="opt" data-k="' + g[1] + '" data-v="' + o[0] + '" aria-pressed="' + (cur[g[1]] === o[0]) + '">' + o[1] + "</button>"; }).join("") + "</div>" + (g[3] ? '<p class="note">' + g[3] + "</p>" : "") + "</fieldset>";
      }).join("");
      var p = h('<aside class="states" role="dialog" aria-label="Estados de la maqueta"><header>' + icon("beaker") + '<h2>Estados de la maqueta</h2><button class="btn subtle icon" aria-label="Cerrar">' + icon("dismiss") + '</button></header><div class="sb">' + html + '<p class="note" style="margin-top:12px">No es parte de la aplicación: sirve para ver cada caso. Lo elegido sigue al navegar (salvo los casos y los avisos).</p></div></aside>');
      document.body.appendChild(p);
      var s = scrim(function () { p.remove(); s.remove(); }, true); s.style.zIndex = 8000;
      p.querySelector("header .btn").onclick = function () { p.remove(); s.remove(); };
      $$(".opt", p).forEach(function (b) { b.onclick = function () {
        var params = new URLSearchParams(location.search); params.set(b.dataset.k, b.dataset.v); if (!b.dataset.v) params.delete(b.dataset.k);
        location.search = params.toString();
      }; });
    };
  }

  /* ======================= Las pestañas: arma la tira, con «Más» si no entran ======================= */
  function tabsHtml(tabs, current) {
    return tabs.map(function (t) {
      var sel = t.id === current;
      return '<a class="tab anim' + (t.soon ? " soon" : "") + '" role="tab" href="' + (t.soon ? "#" : href(t.id)) + '" data-tab="' + t.id + '" aria-selected="' + sel + '">' + icon(sel ? t.icon + "-f" : t.icon) +
        "<span>" + esc(t.name) + "</span>" + (t.count ? '<span class="count' + (t.tone === "bad" ? " bad" : "") + '">' + t.count + "</span>" : "") + (t.soon ? '<span class="tab-soon">Pronto</span>' : "") + "</a>";
    }).join("");
  }
  /* Deja a la vista las que entran enteras, en orden; las demás van a «Más», al final (00 · R1.11, en los dos
     dispositivos). Si la abierta queda en «Más», «Más» se pinta elegido con su ícono y su nombre, acortado con «…» si
     no entra (el nombre entero, en el globo y en la lista). Se vuelve a medir cuando termina de cargar la letra. */
  function fitTabs(box, tabs, current) {
    box.innerHTML = tabsHtml(tabs, current); iconize(box);
    var all = $$(".tab", box), avail = box.clientWidth, GAP = 6;
    var widths = all.map(function (t) { return t.getBoundingClientRect().width; });
    var total = widths.reduce(function (a, w) { return a + w + GAP; }, -GAP);
    if (total <= avail + 1) { wireTabs(box); refit(box, tabs, current); return; }
    var more = h('<button class="tab more" role="tab" aria-haspopup="menu">' + icon("more-horizontal") + '<span class="lbl">Más</span>' + icon("chevron-down", "chev") + "</button>");
    box.appendChild(more);
    function place(moreW) {   // cuántas entran enteras, dejando lugar para «Más»
      var used = moreW, n = 0;
      for (var i = 0; i < all.length; i++) { if (used + GAP + widths[i] > avail) break; used += GAP + widths[i]; n++; }
      return n;
    }
    var n = place(more.getBoundingClientRect().width);
    var selIdx = tabs.map(function (t) { return t.id; }).indexOf(current);
    var selHidden = null;
    function selInMore() {   // la pestaña abierta quedó escondida: «Más» la muestra
      selHidden = tabs[selIdx];
      more.setAttribute("aria-selected", "true"); more.title = selHidden.name + " · en Más";
      more.innerHTML = icon(selHidden.icon + "-f") + '<span class="lbl">' + esc(selHidden.name) + "</span>" + icon("chevron-down", "chev");
      more.querySelector(".lbl").style.maxWidth = Math.max(56, Math.min(DEV === "phone" ? 150 : 200, avail * 0.45)) + "px";
      n = Math.min(n, place(more.getBoundingClientRect().width));
    }
    if (selIdx >= 0 && selIdx >= n) selInMore();
    /* El número de «Más» (lo escondido que pide algo) también ocupa: si no entra, se esconde una pestaña más */
    var hidden, cnt = null;
    for (;;) {
      hidden = tabs.slice(n);
      if (cnt) more.removeChild(cnt); cnt = null;
      var hiddenCount = hidden.reduce(function (a, t) { return a + (t.count && t.id !== current && t.tone !== "own" ? t.count : 0); }, 0);
      var hiddenBad = hidden.some(function (t) { return t.count && t.tone === "bad"; });
      /* Con la pestaña abierta adentro, el número va separado por una raya: es de lo escondido, no de la abierta */
      if (hiddenCount) { cnt = h('<span class="more-n' + (selHidden ? " split" : "") + '" title="' + hiddenCount + ' para atender en las otras pestañas"><span class="count' + (hiddenBad ? " bad" : "") + '">' + hiddenCount + "</span></span>"); more.insertBefore(cnt, more.lastChild); }
      var used = more.getBoundingClientRect().width; for (var k = 0; k < n; k++) used += GAP + widths[k];
      if (used <= avail + 1 || n === 0) break;
      n--; if (!selHidden && selIdx >= 0 && selIdx >= n) { cnt = null; selInMore(); }
    }
    all.forEach(function (t, i) { if (i >= n) box.removeChild(t); });
    more.onclick = function () {
      menu(more, hidden.map(function (t) { return { label: t.name + (t.id === current ? " · abierta" : "") + (t.count ? " (" + t.count + ")" : ""), icon: t.id === current ? t.icon + "-f" : t.icon, act: function () { if (!t.soon && t.id !== current) go(t.id); }, disabled: t.soon, why: t.soon ? "Pronto" : null }; }), { alignLeft: true });
    };
    wireTabs(box);
    refit(box, tabs, current);
  }
  /* Con la letra cargada o al cambiar el ancho, se vuelve a medir */
  function refit(box, tabs, current) {
    box._fit = [tabs, current];
    if (box._refit) return; box._refit = true;
    var again = function () { if (document.contains(box) && box._fit) fitTabs(box, box._fit[0], box._fit[1]); };
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(again);
    var w = box.clientWidth; window.addEventListener("resize", function () { if (box.clientWidth !== w) { w = box.clientWidth; again(); } });
  }
  function wireTabs(box) {
    $$("a.tab", box).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); if (a.classList.contains("soon")) return; if (a.getAttribute("aria-selected") === "true") return; go(a.dataset.tab); }); });
  }

  /* ======================= El marco de la computadora ======================= */
  function buildDesktop(cfg) {
    var P = PEOPLE[S.who], L = LINK[S.link], N = NET[S.net];
    var app = h('<div id="app"></div>');
    var top = h('<header class="topbar">' +
      '<button class="tb-btn icon" data-a="min" title="Achicar el menú">' + icon("navigation") + "</button>" +
      '<div class="brandmark"><img src="../../common/brand/mark-on-dark.svg" alt=""><span>Ferrebress</span><span class="env">' + esc(cfg.crumb || (cfg.partName + (cfg.title && cfg.title !== cfg.partName ? " › " + cfg.title : ""))) + "</span></div>" +
      '<span class="spacer"></span>' +
      '<button class="tb-chip link-chip" title="El vínculo con el celular">' + icon(L.icon) + (S.link === "none" ? "Vincular el celular" : '<span class="dot ' + L.dot + '"></span>' + esc(L.d)) + "</button>" +
      '<button class="tb-chip net-chip ' + (S.net === "late" ? "red" : "") + '" title="La conexión y lo que falta mandar">' + '<span class="dot ' + N.dot + '"></span>' + N.label + ' <span class="sub">· ' + N.sub + "</span></button>" +
      '<span class="tb-div"></span><button class="tb-btn" data-a="ticket" title="Avisar algo que anda mal o pedir una mejora">' + icon("person-feedback") + "Avisar</button>" +
      '<button class="tb-person" data-a="person"><span class="avatar">' + P.initials + '</span><span class="who"><b>' + P.name + "</b><span>" + P.roles + "</span></span>" + icon("chevron-down", "ic-16") + "</button></header>");
    var nav = h('<nav class="nav" aria-label="Menú"></nav>');
    MENU.filter(partVisible).forEach(function (m) {
      var c = partCount(m.id), cur = m.id === cfg.part;
      var b = h('<button class="nav-it" data-part="' + m.id + '" data-navkey="' + m.key + '"' + (cur ? ' aria-current="page"' : "") + ">" + icon(cur ? m.icon + "-f" : m.icon) + '<span class="lbl">' + m.name + "</span>" +
        (c ? '<span class="count' + (c.bad ? " bad" : "") + '">' + c.n + '</span><span class="count-dot"></span>' : "") + '<span class="keytip">' + m.key + "</span></button>");
      nav.appendChild(b);
      b.onclick = function () { if (m.id === "more") moreMenu(b); else { var f = firstTab(m.id); if (f) go(f); } };
      b.addEventListener("mouseenter", function () { if (!document.body.classList.contains("nav-min")) return; var r = b.getBoundingClientRect(); var t = h('<div class="navtip">' + m.name + "</div>"); t.style.left = r.right + 8 + "px"; t.style.top = r.top + 10 + "px"; document.body.appendChild(t); b._tip = t; });
      b.addEventListener("mouseleave", function () { if (b._tip) { b._tip.remove(); b._tip = null; } });
    });
    nav.appendChild(h('<div class="nav-foot"><div class="nav-sep"></div><button class="nav-it" data-a="keys" title="Las teclas">' + icon("keyboard") + '<span class="lbl">Alt muestra las teclas</span></button></div>'));
    var main = h('<main class="main"><div class="frame-notices"></div><header class="page-head">' + (cfg.back ? '<button class="ph-back" data-a="back" title="Volver (Esc)">' + icon("arrow-left") + "<span>" + esc(backLabel(cfg)) + "</span></button>" : "") + '<span class="ph-icon">' + icon(cfg.icon || "apps") + '</span><div class="ph-t"><h1>' + esc(cfg.title) + "</h1>" +
      (cfg.sub ? '<div class="ph-sub">' + cfg.sub + "</div>" : "") + '</div><div class="ph-actions"></div></header>' +
      (cfg.noTabs ? "" : '<div class="tabbar"><div class="tabs" role="tablist"></div><div class="tabs-aside"></div></div>') + '<div class="page ' + (cfg.pageClass || "") + '"></div></main>');
    app.appendChild(top); app.appendChild(nav); app.appendChild(main);
    document.body.appendChild(app);
    iconize(app);
    if (!cfg.noTabs) fitTabs(main.querySelector(".tabs"), cfg.tabs || partTabs(cfg.part), cfg.tab);
    top.querySelector("[data-a=min]").onclick = function () { document.body.classList.toggle("nav-min"); setTimeout(function () { if (!cfg.noTabs) fitTabs(main.querySelector(".tabs"), cfg.tabs || partTabs(cfg.part), cfg.tab); }, 0); };
    top.querySelector(".link-chip").onclick = function (e) { linkDetail(e.currentTarget); };
    top.querySelector(".net-chip").onclick = function (e) { pendingDetail(e.currentTarget); };
    top.querySelector("[data-a=ticket]").onclick = function () { newTicket(); };
    top.querySelector("[data-a=person]").onclick = function (e) { personMenu(e.currentTarget); };
    nav.querySelector("[data-a=keys]").onclick = shortcutsHelp;
    var bk = main.querySelector(".ph-back"); if (bk) bk.onclick = backFn(cfg);
    return { app: app, page: main.querySelector(".page"), actions: main.querySelector(".ph-actions"), aside: main.querySelector(".tabs-aside"), notices: main.querySelector(".frame-notices"), head: main.querySelector(".page-head") };
  }
  function moreMenu(anchor) {
    var items = partTabs("more").map(function (t) { return { label: t.name + (t.count ? "  (" + t.count + ")" : ""), icon: t.icon, act: function () { go(t.id); }, disabled: t.soon, why: t.soon ? "Pronto" : t.desc }; });
    var m = menu(anchor, items);
    if (m && DEV === "desktop") { var r = anchor.getBoundingClientRect(); m.el.style.left = r.right + 8 + "px"; m.el.style.top = Math.min(r.top, innerHeight - m.el.offsetHeight - 8) + "px"; m.el.style.width = "340px"; m.el.style.maxWidth = "360px";
      $$(".mi", m.el).forEach(function (b) { b.style.height = "auto"; b.style.padding = "8px 10px"; }); }
  }
  function shortcutsHelp() {
    sheet({ title: "Las teclas", body: '<div style="display:grid;gap:14px"><p class="muted">Todo se puede hacer con el teclado. Las letras de cada pantalla se ven mientras apretás Alt.</p>' +
      [["Alt", "Muestra las letras de la pantalla (ocho como mucho)"], ["Alt + letra", "Hace esa acción"], ["Alt + .", "Abre el «…»: el del renglón marcado, el de la ficha o el de la pantalla"], ["Alt + 0", "Lleva al menú; ahí cada parte se elige con su letra"],
        ["← →", "Las pestañas y, desde la primera, el menú"], ["↑ ↓", "El menú y los renglones de las listas"], ["Enter", "Abre o hace lo marcado"], ["Esc", "Cierra lo que está encima"]]
        .map(function (k) { return '<div style="display:flex;gap:12px;align-items:center"><span style="width:110px">' + k[0].split(" + ").map(function (x) { return '<span class="kbd">' + x + "</span>"; }).join(" + ") + "</span><span>" + k[1] + "</span></div>"; }).join("") + "</div>" });
  }

  /* ======================= El marco del celular ======================= */
  function buildPhone(cfg) {
    var app = h('<div id="app"></div>');
    var L = LINK[S.link], N = NET[S.net];
    var status = (S.link !== "none" ? '<button class="p-chip link-chip">' + icon(L.icon) + '<span class="dot ' + L.dot + '"></span>' + esc(L.p) + "</button>" : "") +
      (S.net !== "on" ? '<button class="p-chip net-chip ' + (S.net === "late" ? "red" : S.net === "off" ? "warn" : "") + '"><span class="dot ' + N.dot + '"></span>' + N.label + (S.net === "off" ? " · 3" : "") + "</button>" : "");
    var head = h('<header class="p-head ' + (cfg.noTabs ? "shadow" : "") + '"><div class="p-titlerow">' + (cfg.back ? '<button class="p-ib back" data-a="back" aria-label="Volver">' + icon("arrow-left") + "</button>" : "") + "<h1>" + esc(cfg.phoneTitle || cfg.title) + '</h1><span class="p-acts" style="display:flex;gap:2px"></span></div>' +
      '<div class="p-status">' + (S.link === "none" && S.net === "on" ? "" : status) + "</div>" + (cfg.noTabs ? "" : '<div class="p-tabs"><div class="tabs hidden-scroll" role="tablist"></div></div>') + "</header>");
    var notices = h('<div class="frame-notices"></div>');
    var body = h('<div class="p-body scroll-thin ' + (cfg.bodyClass || "") + '"></div>');
    var navParts = MENU.filter(function (m) { return m.id !== "cash"; }).filter(partVisible);
    var nav = h('<nav class="p-nav" aria-label="Menú"></nav>');
    navParts.forEach(function (m) {
      var cur = m.id === cfg.part || (m.id === "sell" && cfg.part === "cash"), c = partCount(m.id);
      var b = h('<button data-part="' + m.id + '"' + (cur ? ' aria-current="page"' : "") + ">" + icon(cur ? m.icon + "-f" : m.icon) + "<span>" + m.name + "</span>" + (c ? '<span class="count' + (c.bad ? " bad" : "") + '">' + c.n + "</span>" : "") + "</button>");
      b.onclick = function () { if (m.id === "more") phoneMore(); else { var f = firstTab(m.id); if (f) go(f); } };
      nav.appendChild(b);
    });
    nav.style.gridTemplateColumns = "repeat(" + navParts.length + ", 1fr)";
    nav.appendChild(h('<span class="home-ind"></span>'));
    app.appendChild(head); app.appendChild(notices); app.appendChild(body);
    var dock = null; if (cfg.dock) { dock = h('<div class="p-dock"></div>'); app.appendChild(dock); }
    if (!cfg.noNav) app.appendChild(nav);
    document.body.appendChild(app); iconize(app);
    if (!cfg.noTabs) fitTabs(head.querySelector(".tabs"), cfg.tabs || partTabs(cfg.part === "cash" ? "sell" : cfg.part), cfg.tab === "register-closings" ? "cash-register" : cfg.tab);   // Cierres está dentro de Caja
    var lc = head.querySelector(".link-chip"); if (lc) lc.onclick = function () { linkDetail(lc); };
    var nc = head.querySelector(".net-chip"); if (nc) nc.onclick = function () { pendingDetail(nc); };
    var bk = head.querySelector("[data-a=back]"); if (bk) bk.onclick = backFn(cfg);
    body.addEventListener("scroll", function () { head.classList.toggle("shadow", body.scrollTop > 2 || !!cfg.noTabs); });
    return { app: app, page: body, actions: head.querySelector(".p-acts"), notices: notices, dock: dock, head: head };
  }
  /* «Volver» del encabezado, para las pantallas que no son pestañas: cfg.back = true (atrás), "<id>" (esa pantalla)
     o una función; cfg.backLabel, a dónde vuelve («Pedidos», «Roles»…). Esc también vuelve, si nada está abierto. */
  function backLabel(cfg) {
    if (cfg.backLabel) return cfg.backLabel;
    var n = typeof cfg.back === "string" ? nameOf(cfg.back) : null;
    return n && n !== cfg.back ? n : "Volver";
  }
  function backFn(cfg) {
    if (typeof cfg.back === "function") return cfg.back;
    if (typeof cfg.back === "string") return function () { go(cfg.back); };
    return function () { history.back(); };
  }
  /* A pantalla completa, sin el marco (la cinta): cfg.bare. La pantalla dibuja todo en f.page, incluso cómo salir. */
  function buildBare(cfg) {
    var app = h('<div id="app" class="bare"><div class="frame-notices"></div><div class="page bare-page"></div></div>');
    document.body.appendChild(app); document.body.classList.add("bare-mode");
    return { app: app, page: app.querySelector(".bare-page"), actions: h("<span></span>"), notices: app.querySelector(".frame-notices"), head: null };
  }
  /* Más en el celular: una sola lista, sin grupos, con la persona, «Avisar» y «Salir» (00 · R1.2, R1.10) */
  function phoneMore() {
    var P = PEOPLE[S.who];
    var rows = partTabs("more").map(function (t) {
      return '<button class="p-row" data-go="' + t.id + '"' + (t.soon ? " disabled" : "") + ' style="width:100%;border-left:0;border-right:0;border-top:0;text-align:left">' + '<span class="thumb" style="background:var(--brand-160);color:var(--brand-80);border:0">' + icon(t.icon) + "</span>" +
        '<span class="grow"><span class="t1">' + t.name + "</span></span>" + (t.soon ? '<span class="tab-soon">Pronto</span>' : t.count ? '<span class="count ' + (t.tone === "bad" ? "bad" : "") + '">' + t.count + "</span>" : "") + icon("chevron-right", "ic-16") + "</button>";
    }).join("");
    var l = sheet({ title: "Más", body: '<div class="p-list" style="box-shadow:none;border:1px solid var(--stroke-3)">' + rows + '</div><div class="p-list" style="margin-top:12px;box-shadow:none;border:1px solid var(--stroke-3)"><div class="p-row"><span class="avatar">' + P.initials + '</span><span class="grow"><span class="t1">' + P.name + '</span><span class="t2">' + P.roles + '</span></span></div><button class="p-row" data-a="ticket" style="width:100%;border-left:0;border-right:0;text-align:left">' + icon("person-feedback") + '<span class="grow t1">Avisar</span></button><button class="p-row" data-a="out" style="width:100%;border:0;text-align:left">' + icon("sign-out") + '<span class="grow t1">Salir</span></button></div>' });
    $$("[data-go]", l.el).forEach(function (b) { b.onclick = function () { if (b.disabled) return; l.close(); go(b.dataset.go); }; });
    l.el.querySelector("[data-a=ticket]").onclick = function () { l.close(); newTicket(); };
    l.el.querySelector("[data-a=out]").onclick = function () { l.close(); signOut(); };
  }

  /* ======================= El teclado de la computadora (00 · R2) ======================= */
  var screenCfg = null;
  function layerRoot() { var t = topLayer(); return t ? t.el : document.getElementById("app"); }
  function visible(el) { if (!el || el.disabled) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; }
  function showKeytips(on) {
    $$(".keytip.on-btn").forEach(function (k) { k.remove(); });
    document.body.classList.toggle("alt", on);
    if (!on) return;
    var root = layerRoot();
    $$("[data-key]", root).forEach(function (el) {
      if (!visible(el)) return;
      var k = h('<span class="keytip on-btn">' + esc(el.dataset.key) + "</span>"); el.appendChild(k);
    });
    var dots = dotsTarget(); if (dots && visible(dots)) dots.appendChild(h('<span class="keytip on-btn dots">.</span>'));
  }
  function dotsTarget() {
    var root = layerRoot(), m = marked();
    if (m) { var rd = m.querySelector("[data-dots=row]"); if (rd && root.contains(rd)) return rd; }
    var card = $$("[data-dots=card]", root).filter(visible)[0]; if (card) return card;
    return $$("[data-dots=page]", root).filter(visible)[0] || null;
  }
  function onKey(e) {
    if (DEV !== "desktop") { if (e.key === "Escape") { var t0 = topLayer(); if (t0) { t0.close(); e.preventDefault(); } } return; }
    var t = topLayer();
    if (e.key === "Alt") { e.preventDefault(); if (!e.repeat) showKeytips(true); return; }
    if (t && t.kind === "menu") { if (e.key === "Escape") { t.close(); e.preventDefault(); return; } if (t.key(e)) { e.preventDefault(); return; } return; }
    if (e.altKey && (e.key === "." || e.code === "Period")) { e.preventDefault(); showKeytips(false); var d = dotsTarget(); if (d) d.click(); return; }
    if (e.altKey && (e.key === "0" || e.code === "Digit0") && !t) { e.preventDefault(); showKeytips(false); var cur = $(".nav-it[aria-current=page]") || $(".nav-it"); setMark(cur); document.body.classList.add("menu-keys"); return; }
    if (e.altKey && e.key.length === 1 || (e.altKey && /^(Key|Digit)/.test(e.code))) {
      var letter = (e.code || "").replace(/^Key|^Digit/, "") || e.key.toUpperCase();
      var target = $$("[data-key]", layerRoot()).filter(function (x) { return x.dataset.key.toUpperCase() === letter.toUpperCase() && visible(x); })[0];
      if (target) { e.preventDefault(); showKeytips(false); if (target.matches("input, select, textarea")) target.focus(); else if (target.querySelector("input")) target.querySelector("input").focus(); else target.click(); }
      return;
    }
    if (e.key === "Escape") {
      if (t) { e.preventDefault(); t.close(); return; }
      if (screenCfg && screenCfg.onKey && screenCfg.onKey(e)) { e.preventDefault(); return; }
      if (marked()) { clearMark(); e.preventDefault(); return; }
      if (screenCfg && screenCfg.back && !screenCfg.bare) { e.preventDefault(); backFn(screenCfg)(); }
      return;
    }
    if (t) return;   // en una hoja, las flechas son de sus campos
    if (screenCfg && screenCfg.onKey && screenCfg.onKey(e)) { e.preventDefault(); return; }
    var m = marked(), inText = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    var navOn = m && m.classList.contains("nav-it");
    if (navOn && e.key.length === 1 && /[a-z]/i.test(e.key) && !e.altKey && !e.ctrlKey) {
      var it = $$(".nav-it[data-navkey]").filter(function (x) { return x.dataset.navkey === e.key.toUpperCase(); })[0]; if (it) { e.preventDefault(); it.click(); } return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      var dir = e.key === "ArrowDown" ? 1 : -1;
      if (navOn) { var its = $$(".nav .nav-it[data-part]"); setMark(its[(its.indexOf(m) + dir + its.length) % its.length]); document.body.classList.add("menu-keys"); e.preventDefault(); return; }
      if (inText && document.activeElement.value) return;
      var rows = $$("[data-row]", document.querySelector(".page") || document).filter(visible);
      if (!rows.length) return;
      var i = rows.indexOf(m); setMark(rows[i < 0 ? (dir > 0 ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, i + dir))]); e.preventDefault(); return;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      if (inText) { var a = document.activeElement, v = a.value || ""; if (v && ((e.key === "ArrowLeft" && a.selectionStart > 0) || (e.key === "ArrowRight" && a.selectionEnd < v.length))) return; }
      var tabs = $$(".tabbar .tab").filter(visible);
      if (navOn) { if (e.key === "ArrowRight" && tabs.length) { setMark(tabs[0]); e.preventDefault(); } return; }
      var ti = tabs.indexOf(m);
      if (ti < 0) { ti = tabs.findIndex(function (x) { return x.getAttribute("aria-selected") === "true"; }); setMark(tabs[ti < 0 ? 0 : ti]); e.preventDefault(); return; }
      if (e.key === "ArrowLeft" && ti === 0) { setMark($(".nav-it[aria-current=page]") || $(".nav-it")); document.body.classList.add("menu-keys"); e.preventDefault(); return; }
      setMark(tabs[Math.max(0, Math.min(tabs.length - 1, ti + (e.key === "ArrowRight" ? 1 : -1)))]); e.preventDefault(); return;
    }
    if (e.key === "Enter" && m && !inText) { e.preventDefault(); m.click(); }
  }
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("keyup", function (e) { if (e.key === "Alt") { e.preventDefault(); showKeytips(false); } }, true);
  window.addEventListener("blur", function () { showKeytips(false); });
  document.addEventListener("mousedown", function () { if (markEl && !markEl.closest(".menu")) clearMark(); document.body.classList.add("mouse"); });

  /* ======================= Armar una pantalla ======================= */
  /* cfg: { id, part, tab, title, phoneTitle, sub, icon, perm, permWhat, cases:[[id, nombre]], tabs, noTabs, dock, back,
            render(frame, S), onKey(e), dots: function () { return items } } */
  function screen(cfg) {
    screenCfg = cfg;
    var part = MENU.filter(function (m) { return m.id === cfg.part; })[0];
    cfg.partName = part ? part.name : "";
    if (S.motion === "reduce") document.body.classList.add("reduce-motion");
    if (S.net === "off" || S.net === "late") document.body.classList.add("offline");
    if (S.ow) document.body.classList.add("offline-work");
    if (S.net === "late") document.body.classList.add("late");
    document.body.classList.add(DEV);
    var f = cfg.bare ? buildBare(cfg) : DEV === "desktop" ? buildDesktop(cfg) : buildPhone(cfg);
    if (cfg.dots) {
      var db = h('<button class="' + (DEV === "desktop" ? "dots-btn boxed" : "p-ib") + '" data-dots="page" aria-label="Más acciones de la pantalla" title="Más acciones (Alt + .)">' + icon("more-horizontal") + "</button>");
      f.actions.appendChild(db);
      db.onclick = function () { menu(db, cfg.dots()); };
    }
    frameNotices(f.notices);
    if (S.env) { document.body.appendChild(h('<div class="testing-frame"></div>')); document.body.appendChild(h('<div class="testing-label">Ambiente de prueba · nada de esto es real</div>')); }
    statesPanel(cfg);
    if (cfg.perm && !can(cfg.perm)) { f.page.classList.add("noscroll"); noPermission(f.page, { perm: cfg.perm, what: cfg.permWhat || "ver esta pantalla" }); if (f.dock) f.dock.remove(); return f; }
    if (cfg.render) cfg.render(f, S);
    if (DEV === "desktop" && !cfg.noTabs && f.aside && f.aside.innerHTML) fitTabs(f.app.querySelector(".tabbar .tabs"), cfg.tabs || partTabs(cfg.part), cfg.tab);   // el costado achica la fila
    iconize(f.app);
    wireGo(document);
    return f;
  }
  /* La navegación: cualquier elemento con data-go="<id>" lleva a ../<id>/index.html */
  function wireGo(root) { $$("[data-go]", root).forEach(function (el) { if (el._go) return; el._go = true; el.addEventListener("click", function (e) { e.preventDefault(); go(el.dataset.go, el.dataset.goParams ? JSON.parse(el.dataset.goParams) : null); }); }); }

  window.FB2 = {
    device: DEV, S: S, can: can, PERMS: PERMS, permName: permName, MENU: MENU, USERS_TABS: USERS_TABS, partTabs: partTabs, PEOPLE: PEOPLE,
    $: $, $$: $$, h: h, esc: esc, icon: icon, iconize: iconize, money: money, money2: money2, qty: qty,
    href: href, go: go, ready: ready, wireGo: wireGo, query: query,
    toast: toast, sheet: sheet, dialog: dialog, confirm: confirm, menu: menu, flyout: flyout, busy: busy,
    setMark: setMark, clearMark: clearMark, marked: marked, topLayer: topLayer,
    noPermission: noPermission, scanner: scanner, photoRequest: photoRequest, newTicket: newTicket, somethingWrong: somethingWrong,
    linkDetail: linkDetail, pendingDetail: pendingDetail, personMenu: personMenu, fitTabs: fitTabs, tabsHtml: tabsHtml,
    offline: function () { return S.net === "off" || S.net === "late"; },
    netOk: function (worksOffline) { return S.net === "on" || S.net === "sending" || (worksOffline && S.ow && S.net !== "late"); },
    screen: screen
  };
})();
