/* =========================================================================
   Ferrebress · maqueta versión 1.5 · el marco y las piezas que se mueven
   Una pantalla carga v15.css, icons.js, ../ready.js y este archivo, y declara
   en <body> qué es (data-screen, data-part, data-title…). El marco arma el menú
   de 00 · R1.2, la cabecera, las pestañas, el teclado de 00 · R2, las capas
   (diálogo, hoja, menú flotante, tostada) y los estados de la maqueta.
   Cómo se usa: ../design-notes.md.
   ========================================================================= */
(function () {
  "use strict";
  // Si un fundido corta a otro (el modo y la paleta a la vez, «Volver a como viene»), el primero se salta sin error
  function quiet(t) { if (t) { [t.ready, t.finished, t.updateCallbackDone].forEach(function (p) { if (p && p.catch) p.catch(function () {}); }); } return t; }


  /* ---------------- El modo claro u oscuro (00 · R11) ----------------
     La misma lógica que theme.js (la entrada lo carga en el <head>): acá corre apenas se lee el marco,
     antes de pintar la pantalla. La paleta oscura está en theme-dark.css, que importa v15.css. */
  if (!window.FBTheme) (function () {
    var KEY = "v15-theme", media = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
    var reduced = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    var forced = null; try { forced = new URLSearchParams(location.search).get("theme"); } catch (e) { forced = null; }
    if (forced !== "dark" && forced !== "light") forced = null;
    function stored() { try { var v = localStorage.getItem(KEY); return v === "dark" || v === "light" ? v : null; } catch (e) { return null; } }
    function store(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { /* sin almacenamiento: vale para esta vista */ } }
    function device() { return media && media.matches ? "dark" : "light"; }
    function current() { return forced || stored() || device(); }
    function paint(v) { document.documentElement.dataset.theme = v; document.dispatchEvent(new CustomEvent("themechange", { detail: v })); }
    function swap(v) {
      if (document.documentElement.dataset.theme === v) return;
      var still = reduced.matches || (document.body && document.body.classList.contains("motion-off"));
      if (document.startViewTransition && !still) quiet(document.startViewTransition(function () { paint(v); })); else paint(v);
    }
    window.FBTheme = { get: current, source: function () { return forced ? "forced" : stored() ? "chosen" : "device"; },
      toggle: function () { forced = null; var v = current() === "dark" ? "light" : "dark"; store(v); swap(v); },
      set: function (v) { forced = null; store(v === "device" ? null : v); swap(current()); } };
    paint(current());
    if (media && media.addEventListener) media.addEventListener("change", function () { if (!forced && !stored()) swap(device()); });
  })();

  /* ---------------- La paleta en prueba ----------------
     Tres paletas nuevas, para que Carlos elija (../design-notes.md, «Las paletas»).
     ?palette=lavender|clay|steel|forest la elige y la recuerda en localStorage «v15-palette»;
     sin elección, Lavanda («lavender», que no carga archivo: es la de palette.css). «current», el
     nombre viejo de Lavanda, vale igual en la dirección y en lo guardado. Pone html[data-palette] y carga common/palettes/<id>.css, que
     pisa solo los colores. La misma lógica en theme.js, frame.js y phone-frame.js. */
  if (!window.FBPalette) (function () {
    var KEY = "v15-palette", IDS = ["clay", "steel", "forest"];
    var NAMES = [["lavender", "Lavanda"], ["clay", "Arcilla"], ["steel", "Acero"], ["forest", "Bosque"]];
    var src = document.currentScript && document.currentScript.src, base = src ? src.replace(/[^\/]*$/, "") : "";
    function valid(v) { return IDS.indexOf(v) >= 0 ? v : null; }
    function stored() { try { return valid(localStorage.getItem(KEY)); } catch (e) { return null; } }
    function store(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { /* sin almacenamiento: vale para esta vista */ } }
    var asked = null; try { asked = new URLSearchParams(location.search).get("palette"); } catch (e) { asked = null; }
    function lav(v) { return v === "lavender" || v === "current"; }
    var chosen = lav(asked) ? null : valid(asked) || stored();
    if (lav(asked) || valid(asked)) store(chosen);
    // Devuelve una promesa que se cumple cuando el archivo de la paleta ya cargó (para el fundido)
    function paint(v) {
      var root = document.documentElement, link = document.getElementById("fb-palette"), ready = null;
      if (!v) { root.removeAttribute("data-palette"); if (link) link.remove(); }
      else {
        var href = base + "palettes/" + v + ".css";
        if (!link) { link = document.createElement("link"); link.id = "fb-palette"; link.rel = "stylesheet"; (document.head || root).appendChild(link); }
        if (link.getAttribute("href") !== href) { var l = link; ready = new Promise(function (ok) { l.onload = l.onerror = function () { ok(); }; setTimeout(ok, 800); }); }
        link.href = href; root.dataset.palette = v;
      }
      document.dispatchEvent(new CustomEvent("palettechange", { detail: v || "lavender" }));
      return ready;
    }
    // Al elegirla (Configuración, el panel «Estados»): el mismo fundido que el modo; sin animaciones, en el acto
    var reducedP = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    function swapP(v) {
      var still = reducedP.matches || (document.body && document.body.classList.contains("motion-off"));
      if (document.startViewTransition && !still) quiet(document.startViewTransition(function () { return paint(v); }));
      else paint(v);
    }
    window.FBPalette = {
      list: NAMES,
      get: function () { return chosen || "lavender"; },
      name: function (id) { var n = NAMES.filter(function (x) { return x[0] === (id || chosen || "lavender"); })[0]; return n ? n[1] : "Lavanda"; },
      set: function (v) { var next = valid(v); if (next === chosen) return; chosen = next; store(chosen); swapP(chosen); }
    };
    paint(chosen);
  })();

  /* ---------------- Las extensiones instaladas (18; 00 · R12) ----------------
     Las 16 de 18 · R7.2. Lo instalado se guarda en sessionStorage «fb-v15-ext» y, lo «Para vos», por persona (lo cambia la tienda,
     ../desktop/extension-store/, y el panel «Estados»); sin nada guardado, todas menos «Lectores generados por IA». ?ext=all|core|noai
     o ?ext=-processes,-counts (todas menos esas) lo fijan desde la dirección. Lo de una extensión que no
     está no aparece en el menú, en Más, en las pestañas ni en los permisos (00 · R12.2; 18 · R6.2). */
  var EXT_IDS = ["users-full", "settings-full", "admin-full", "business-full", "mirror", "duplicates-history", "ai-readers",
    "formats-offers", "own-products", "dollar-products", "ai", "offline", "tickets", "counts", "processes", "connect-ai", "shortcuts"];
  // La pantalla (o la pestaña, o la opción de Más) que trae cada extensión
  var SCREEN_EXT = { "keyboard-shortcuts": "shortcuts", "ai-connections": "connect-ai", "ai-authorize": "connect-ai", roles: "users-full", duplicates: "duplicates-history", counts: "counts", count: "counts",
    "count-review": "counts", "count-history": "counts", "business-sales": "business-full", "business-purchases": "business-full",
    inventory: "business-full", accountant: "business-full", "not-sold": "business-full", processes: "processes", process: "processes",
    "process-editor": "processes", tickets: "tickets", ticket: "tickets", "all-tickets": "tickets", "unreported-errors": "tickets",
    "list-files": "admin-full", "ai-settings": "ai", "own-list": "own-products" };
  // El permiso que trae cada extensión (02 · R8.3): sin ella, no vale para nadie
  var PERM_EXT = { cutSessions: "users-full", countStock: "counts", viewProcesses: "processes", drawProcesses: "processes",
    tickets: "tickets", workOffline: "offline", mergeProducts: "duplicates-history", aiChat: "ai", aiKey: "ai",
    connectAi: "connect-ai", notSold: "business-full", businessFull: "business-full" };
  var EXT_KEY = "fb-v15-ext";
  function extPreset(v) {
    if (v === "all") return EXT_IDS.slice();
    if (v === "core") return [];
    if (v === "noai") return EXT_IDS.filter(function (x) { return x !== "ai" && x !== "ai-readers"; });
    if (v && v.charAt(0) === "-") { var out = v.slice(1).split(",").map(function (x) { return x.replace(/^-/, ""); }); return EXT_IDS.filter(function (x) { return out.indexOf(x) < 0; }); }
    if (v) return v.split(",").filter(function (x) { return EXT_IDS.indexOf(x) >= 0; });
    return null;
  }
  /* «Para vos» (18 · R11.1, R11.2): cada persona tiene las suyas, en «fb-v15-ext-me-<persona>»; las «Para toda
     la ferretería» son las mismas para todos, en «fb-v15-ext». Cambiar «Quién entró» recarga, así se leen de nuevo. */
  var ME_EXT = ["settings-full", "mirror", "shortcuts"];
  function isMe(x) { return ME_EXT.indexOf(x) >= 0; }
  var EXT_PERSONA = (function () {
    var p = null; try { p = new URLSearchParams(location.search).get("persona"); } catch (e) { p = null; }
    if (!p) { try { p = JSON.parse(sessionStorage.getItem("fb-v15-state") || "{}").persona; } catch (e) { p = null; } }
    return p === "seller" ? "seller" : "admin";
  })();
  function readList(k) { try { var s = JSON.parse(sessionStorage.getItem(k) || "null"); return Array.isArray(s) ? s : null; } catch (e) { return null; } }
  function writeList(k, l) { try { sessionStorage.setItem(k, JSON.stringify(l)); } catch (e) { /* sin almacenamiento */ } }
  function meKey(p) { return EXT_KEY + "-me-" + p; }
  // Las presetas del panel valen para las dos personas; instalar o desinstalar en la tienda, solo para quien entró
  function extSaveAll(list) { writeList(EXT_KEY, list.filter(function (x) { return !isMe(x); })); ["admin", "seller"].forEach(function (p) { writeList(meKey(p), list.filter(isMe)); }); }
  var extSet = (function () {
    var q = null; try { q = extPreset(new URLSearchParams(location.search).get("ext")); } catch (e) { q = null; }
    if (q) { extSaveAll(q); return EXT_IDS.filter(function (x) { return q.indexOf(x) >= 0; }); }
    var def = EXT_IDS.filter(function (x) { return x !== "ai-readers"; });   // de arranque, la maqueta tiene una sin instalar, la pedida (18 · R12)
    var shared = readList(EXT_KEY) || def, mine = readList(meKey(EXT_PERSONA)) || def.filter(isMe);
    return EXT_IDS.filter(function (x) { return isMe(x) ? mine.indexOf(x) >= 0 : shared.indexOf(x) >= 0; });
  })();
  function installed(id) { return !id || extSet.indexOf(id) >= 0; }
  function extSave(list) {
    extSet = EXT_IDS.filter(function (x) { return list.indexOf(x) >= 0; });
    writeList(EXT_KEY, extSet.filter(function (x) { return !isMe(x); })); writeList(meKey(EXT_PERSONA), extSet.filter(isMe));
  }
  function extValue() { return extSet.length === EXT_IDS.length ? "all" : !extSet.length ? "core" : extSet.join() === extPreset("noai").join() ? "noai" : "custom"; }
  // Una pestaña o una opción se ve con su permiso y con su extensión instalada
  function avail(t) { return can(t.perm) && installed(SCREEN_EXT[t.id]); }
  var EXT_STATE = { id: "ext", label: "Extensiones instaladas", value: function () { return extValue(); },
    options: [["all", "Todas (las 17)"], ["core", "Ninguna: solo el núcleo"], ["noai", "Todas menos «IA» y «Lectores generados por IA»"], ["custom", "Como quedaron en la tienda (las «Para vos», de cada persona; de arranque, todas menos «Lectores generados por IA»)"]],
    onChange: function (v) { if (v !== "custom") { extSaveAll(extPreset(v)); } var u = new URL(location.href); u.searchParams.delete("ext"); location.href = u.toString(); } };

  /* 18 · R12.2: los pedidos sin contestar (cuentan en Más para quien instala) y el punto de lo nuevo en Extensiones,
     hasta que la persona abre la tienda. Viven en la sesión del navegador, como lo instalado. */
  function ss(k, d) { try { return sessionStorage.getItem(k) || d; } catch (e) { return d; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  function extReqs() { return ss("fb-v15-ext-reqs", "some"); }
  function extSeen() { return ss("fb-v15-ext-seen", "no") === "yes"; }
  var EXT_REQ_STATE = { id: "ext-reqs", label: "Pedidos de extensiones sin contestar", value: function () { return extReqs(); },
    options: [["some", "Uno: «Lectores generados por IA», de Tomás y Marcos"], ["none", "Ninguno"]],
    onChange: function (v) { ssSet("fb-v15-ext-reqs", v); location.reload(); } };
  var EXT_NEW_STATE = { id: "ext-new", label: "La tienda, para quien entró", value: function () { return extSeen() ? "seen" : "new"; },
    options: [["new", "Hay una nueva y no abrió la tienda (punto en Extensiones)"], ["seen", "Ya abrió la tienda (sin punto)"]],
    onChange: function (v) { ssSet("fb-v15-ext-seen", v === "seen" ? "yes" : "no"); location.reload(); } };
  function newDot(o) { return o.id === "extension-store" && !extSeen() ? '<span class="new-dot" role="img" aria-label="Hay algo nuevo" style="width:8px;height:8px;border-radius:50%;background:var(--pine);flex:none;margin-right:4px"></span>' : ""; }

  /* ---------------- El ojo (00 · R1.13 a R1.16) ----------------
     Uno solo, arriba, para todas las pantallas. Cerrado, los importes sensibles se ven «$ ••••»: en las
     pantallas que son todas sensibles (la caja y sus cierres, las ventas del día, la deuda con proveedores,
     las compras, las cuentas corrientes y «Cómo va el negocio»), todos los importes; en las demás, solo lo
     marcado (los costos y los márgenes, con su clase o con data-sens). Los precios de venta y el total de la
     venta en curso se ven siempre. Queda como lo dejó la persona en este dispositivo (localStorage). */
  var EYE_KEY = "fb-v15-eye";
  function eyeClosed() { try { return localStorage.getItem(EYE_KEY) === "closed"; } catch (e) { return false; } }
  function eyeNone() { try { return sessionStorage.getItem("fb-v15-eye-none") === "1"; } catch (e) { return false; } }
  var SENS_ALL = ["cash-register", "close-register", "register-closings", "today-sales", "suppliers-debt", "supplier-account", "customers", "customer",
    "purchases", "purchase", "purchase-orders", "purchase-order", "receive", "receive-goods", "to-buy",
    "overview", "expenses", "business-sales", "business-purchases", "inventory", "accountant", "not-sold"];
  var SENS_PCT = ["overview", "expenses", "business-sales", "business-purchases", "inventory", "accountant", "not-sold"];
  var SENS_SEL = { sale: ".cost, .sl-cost", products: ".calc-box, .cost-btn, .cost, .col-margin, .qm, .fc-margins, .fc-calc, .f-costs, [data-cost]",
    supplier: ".calc-card, .cost-btn, .cost", "price-list-review": ".cost, .old, .new, .num.cost", "own-list": ".cost, .calc-box",
    duplicates: ".cost", charge: ".acct-debt" };
  var MONEY_RE = /(?:US)?\$\s?[−-]?\s?\d[\d.]*(?:,\d+)?/g, PCT_RE = /[−+-]?\d+(?:,\d+)?\s?%/g, MASK = "$ ••••", maskedNodes = [];
  function eyeAllowed() {   // R1.15: lo ve quien puede ver algún importe sensible
    if (eyeNone()) return false;
    return ["costs", "viewCosts", "viewProfit", "supplierDebt", "viewClosings", "viewCustomers", "sell"].some(function (p) { return can(p); });
  }
  function maskNow() {
    if (!eyeClosed() || !document.body) return;
    var id = document.body.dataset.screen, all = SENS_ALL.indexOf(id) >= 0, pct = !all || SENS_PCT.indexOf(id) >= 0;
    var sel = (SENS_SEL[id] ? SENS_SEL[id] + ", " : "") + "[data-sens]";
    var scopes = [document.querySelector("section.screen"), layerRoot].filter(Boolean), roots = [];
    scopes.forEach(function (s) { if (all) roots.push(s); else roots = roots.concat([].slice.call(s.querySelectorAll(sel))); });
    roots.forEach(function (root) {
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var p = n.parentNode; if (!p || (p.closest && p.closest(".mock-states, .eye-btn, [data-public]"))) continue;
        var v = n.nodeValue, nv = v.replace(MONEY_RE, MASK); if (pct) nv = nv.replace(PCT_RE, "•• %");
        if (nv !== v) { maskedNodes.push([n, v, nv]); n.nodeValue = nv; }
      }
    });
  }
  function unmask() { maskedNodes.forEach(function (m) { if (m[0].nodeValue === m[2]) m[0].nodeValue = m[1]; }); maskedNodes = []; }
  var maskQueued = false;
  function queueMask() { if (maskQueued || !eyeClosed()) return; maskQueued = true; requestAnimationFrame(function () { maskQueued = false; maskNow(); }); }
  function eyeButton(cls) {
    var c = eyeClosed(), label = c ? "Mostrar los importes" : "Ocultar los importes";
    return '<button class="eye-btn ' + (cls || "") + '" aria-pressed="' + c + '" aria-label="' + label + '" data-tip="' + label + '" title="' + label + '">' + icon(c ? "eye-off" : "eye", "icon") + "</button>";
  }
  function paintEye() {
    var c = eyeClosed(), label = c ? "Mostrar los importes" : "Ocultar los importes";
    $$(".eye-btn").forEach(function (b) { b.setAttribute("aria-pressed", String(c)); b.setAttribute("aria-label", label); b.dataset.tip = label; b.title = label; b.innerHTML = icon(c ? "eye-off" : "eye", "icon"); });
  }
  function toggleEye() {
    var c = !eyeClosed(); try { localStorage.setItem(EYE_KEY, c ? "closed" : "open"); } catch (e) { /* sin almacenamiento */ }
    if (c) maskNow(); else unmask();
    paintEye();
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest(".eye-btn"); if (b) { e.preventDefault(); toggleEye(); } });
  var EYE_STATE = { id: "eye", label: "El ojo de los importes", value: function () { return eyeNone() ? "none" : eyeClosed() ? "closed" : "open"; },
    options: [["open", "Abierto: los importes a la vista"], ["closed", "Cerrado: los sensibles como «$ ••••»"], ["none", "Sin importes sensibles para ver (no hay ojo)"]],
    onChange: function (v) { try { sessionStorage.setItem("fb-v15-eye-none", v === "none" ? "1" : "0"); if (v !== "none") localStorage.setItem(EYE_KEY, v); } catch (e) { /* nada */ } location.reload(); } };

  /* ---------------- Atajos de teclado (21), extensión «Para vos» ----------------
     Sin ella (13 · R1.3): sin letras con Alt, sin marca con las flechas, sin el mapa y sin las teclas en los
     botones; el teclado hace solo lo del navegador: Tab, Enter y Espacio, Enter en la búsqueda y Esc. */
  var KEYS_STATE = { id: "shortcuts", label: "Atajos de teclado (extensión)", value: function () { return installed("shortcuts") ? "on" : "off"; },
    options: [["on", "Instalada: letras con Alt, flechas y teclas"], ["off", "Sin instalar: solo Tab, Enter, Espacio y Esc"]],
    onChange: function (v) { var l = extSet.filter(function (x) { return x !== "shortcuts"; }); if (v === "on") l.push("shortcuts"); extSave(l); var u = new URL(location.href); u.searchParams.delete("ext"); location.href = u.toString(); } };
  /* Las ayudas «?» y lo que nombra teclas: lo marcado con .key-only se ve solo con la extensión; lo marcado con
     .mouse-only, solo sin ella (cómo se hace con el mouse). En un data-help de texto, {{teclas}} o {{teclas||mouse}}. */
  document.head.insertAdjacentHTML("beforeend", '<style id="fb-key-parts">.mouse-only { display: none !important; } html.no-shortcuts .mouse-only { display: revert !important; }</style>');
  if (!installed("shortcuts")) {
    document.documentElement.classList.add("no-shortcuts");
    document.head.insertAdjacentHTML("beforeend", '<style id="fb-no-shortcuts">html.no-shortcuts .key, html.no-shortcuts .hint, html.no-shortcuts .key-only { display: none !important; }</style>');
  }
  window.addEventListener("keydown", function (e) {
    if (document.body.dataset.frame === "none") return;
    if (installed("shortcuts")) {   // la tecla del ojo (13 · R3.5): Alt + Mayús + O
      if (e.altKey && e.shiftKey && !e.ctrlKey && e.code === "KeyO") { e.preventDefault(); e.stopImmediatePropagation(); if (eyeAllowed()) toggleEye(); }
      return;
    }
    if (e.target.closest && e.target.closest(".mock-states")) return;
    if (e.key === "Tab" || e.key === " " || e.key === "Enter" || e.key === "Escape") return;   // lo del navegador
    e.stopImmediatePropagation();   // la aplicación no escucha ninguna otra tecla; lo que se escribe en una caja, sí se escribe
  }, true);
  /* «Ya no está instalada» (18 · R4.4): la pantalla de una extensión que no está muestra el aviso y a los
     5 segundos vuelve a la primera opción del menú, como al perder un permiso (02 · R7.7). */
  function firstOption() { for (var i = 0; i < PARTS.length; i++) { var p = PARTS[i]; if (p.tabs) { var t = p.tabs.filter(avail)[0]; if (t) return t; } } return { id: "sale", name: "Vender" }; }
  function goneScreen(section, extName) {
    var f = firstOption(), n = 5;
    section.innerHTML = '<div class="empty ext-gone"><div class="badge">' + icon("puzzle", "icon-l") + '</div><div class="t-section">Ya no está instalada</div>' +
      '<p class="quiet">Volvés a ' + f.name + ' en <b class="ext-n">5</b> s</p><button class="btn btn-soft" data-go="' + f.id + '">Ir a ' + f.name + ' ahora</button></div>';
    var t = setInterval(function () { n--; var el = section.querySelector(".ext-n"); if (el) el.textContent = n; if (n <= 0) { clearInterval(t); go(f.id); } }, 1000);
  }

  /* ---------------- El menú (00 · R1.2) ----------------
     Cada pestaña pide el permiso que dice el capítulo dueño; un perm con varios es «cualquiera de»
     (02 · R7.7: lo que no se puede usar no aparece). Sin perm, la ve cualquiera con sesión. Una parte
     aparece si alguna de sus pestañas aparece. Los números salen de COUNTS (abajo). */
  var PARTS = [
    { id: "sell", name: "Vender", icon: "shopping-cart", key: "V", tabs: [
      { id: "sale", name: "Vender", perm: "sell" },
      { id: "today-sales", name: "Ventas del día", perm: "sell" },           // 10 · R1.2: con «Vender» ve las suyas
      { id: "quotes", name: "Presupuestos", perm: "sell" },
      { id: "customer-orders", name: "Pedidos de clientes", perm: "sell" }] },
    { id: "cash", name: "Caja", icon: "banknote", key: "J", tabs: [            // 00 · R1.1: parte propia
      { id: "cash-register", name: "Caja", perm: ["closeRegister", "moveCash", "viewClosings", "adjustRegister"] }, // 14 · R1.3
      { id: "register-closings", name: "Cierres", perm: ["closeRegister", "moveCash", "viewClosings", "adjustRegister"] }] },
    { id: "catalog", name: "Catálogo", icon: "tags", key: "C", countOf: ["duplicates"], tabs: [
      { id: "products", name: "Productos" },                                  // 07 · R14.5
      { id: "price-lists", name: "Listas" },                                  // 08 · R1.3: los proveedores los ve cualquiera
      { id: "duplicates", name: "Duplicados", perm: "mergeProducts" },        // 07 · R11.1
      { id: "free-items", name: "Ítems libres", perm: "loadLists" }] },       // 10 · R2.9
    { id: "warehouse", name: "Depósito", icon: "package", key: "D", countOf: ["stock"], tabs: [
      { id: "stock", name: "Stock" },                                         // 09 · R1.2
      { id: "faulty", name: "Fallados" },                                     // 09 · R6.3
      { id: "to-buy", name: "Para comprar", perm: "orderPurchases" },         // 11 · R1.2
      { id: "purchase-orders", name: "Pedidos a proveedores", perm: ["orderPurchases", "receiveGoods"] },
      { id: "receive", name: "Recibir", perm: "receiveGoods" },
      { id: "counts", name: "Conteos", perm: ["countStock", "adjustStock"] }] }, // 16 · R1.3
    { id: "business", name: "Negocio", icon: "chart-column", key: "N", countOf: ["suppliers-debt"], tabs: [
      { id: "overview", name: "Resumen", perm: "business" },                  // 14 · R9.3
      { id: "business-sales", name: "Ventas", perm: "business" },
      { id: "business-purchases", name: "Compras", perm: "supplierDebt+businessFull" },   // 14 · R9.3, R9.10: los dos
      { id: "inventory", name: "Inventario", perm: "business" },
      { id: "expenses", name: "Gastos", perm: ["profit", "expenses"] },
      { id: "accountant", name: "Para el contador", perm: "profit" },
      { id: "customers", name: "Clientes" },                                  // 13 · R1.3
      { id: "suppliers-debt", name: "Proveedores" },                          // 11 · pantalla 7: sin permiso, los contactos
      { id: "not-sold", name: "Lo que no se vendió", perm: "notSold" }] },    // 10 · R1.2
    { id: "more", name: "Más", icon: "ellipsis", key: "M", countOf: ["administration", "extension-store"], options: [   // 00 · R1.9: las anomalías abiertas y, para quien instala, los pedidos de extensiones; Mejoras y errores lleva el suyo en su opción
      { id: "processes", name: "Procesos", icon: "workflow", key: "O", perm: ["viewProcesses", "drawProcesses"] },
      { id: "tickets", name: "Mejoras y errores", icon: "bug", key: "E", countOf: ["tickets", "all-tickets"], tabs: [
        { id: "tickets", name: "Mis avisos" },                                // 12 · R1.2
        { id: "all-tickets", name: "Todos", perm: "tickets" },
        { id: "unreported-errors", name: "Errores sin aviso", perm: "tickets" }] },
      { id: "users", name: "Usuarios", icon: "users", key: "U", tabs: [
        { id: "users", name: "Usuarios", perm: "viewPeople" },               // 02 · R7.1
        { id: "roles", name: "Roles", perm: "manageRoles" },
        { id: "audit-log", name: "Quién hizo qué", perm: "viewAudit" }] },   // 05 · R3.1
      { id: "device-settings", name: "Configuración", icon: "settings", key: "C" }, // 04 · R1.1
      { id: "administration", name: "Administración", icon: "sliders-horizontal", key: "A" }, // 06 · R1.2
      { id: "extension-store", name: "Extensiones", icon: "puzzle", key: "X" }, // 18: fuera de esta etapa (00 · R1.1); el número, los pedidos sin contestar (R12.2)
      { id: "manual", name: "Manual", icon: "book-open", key: "N" }] }
  ];

  /* ---------------- Los números del menú (00 · R1.9) ----------------
     Uno solo para toda la maqueta, igual a lo que muestra cada pantalla con sus datos. Cada número lo
     ve solo quien puede abrir esa opción (perm). Una pantalla que lo cambia llama FB.setCount(id, n). */
  var COUNTS = {
    "stock": { n: 12 },                                    // 09 · R8.3: productos con stock bajo
    "duplicates": { n: 6, perm: "mergeProducts" },         // 07 · R11.1: sugerencias pendientes
    "suppliers-debt": { n: 2, perm: "supplierDebt" },      // 11 · R8.9: facturas vencidas
    "administration": { n: 9, perm: "anomalies" },         // 06 · R9.5: anomalías abiertas
    "tickets": { n: 2 },                                   // 12 · R7.2: avisos propios que cambiaron
    "all-tickets": { n: 4, perm: "tickets" },              // 12 · R7.3: nuevos o con mensaje del autor
    "unreported-errors": { n: 5, perm: "tickets" },
    "extension-store": { n: (extReqs() === "some" && !installed("ai-readers") ? 1 : 0), perm: "installExtensions" }   // 18 · R12.2: pedidos de extensiones sin contestar
  };
  function countOf(id) { var c = COUNTS[id]; return c && c.n && can(c.perm) ? c.n : 0; }
  function sumOf(ids) { return (ids || []).reduce(function (a, id) { return a + countOf(id); }, 0); }
  function countHtml(n) { return n ? '<span class="count">' + n + "</span>" : ""; }
  function tabsVisible(tabs) { return !tabs || tabs.some(avail); }
  function optionVisible(o) { return avail(o) && tabsVisible(o.tabs); }
  function partVisible(p) { return can(p.perm) && (p.options ? p.options.some(optionVisible) : tabsVisible(p.tabs)); }
  function optionCount(o) { return optionVisible(o) ? (o.countOf ? sumOf(o.countOf) : countOf(o.id)) : 0; }
  function partCount(p) { return p.countOf ? sumOf(p.countOf) : p.options ? p.options.reduce(function (a, o) { return a + optionCount(o); }, 0) : 0; }
  /* FB.setCount(id, n): una pantalla corrige su número y el menú y las pestañas lo muestran */
  function setCount(id, n) {
    COUNTS[id] = Object.assign(COUNTS[id] || {}, { n: n });
    $$(".nav-part").forEach(function (b) {
      var p = PARTS.filter(function (x) { return x.id === b.dataset.partId; })[0]; if (!p) return;
      var c = $(".count", b), n2 = partCount(p);
      if (!n2) { if (c) c.remove(); } else if (c) c.textContent = n2; else $(".label", b).insertAdjacentHTML("afterend", countHtml(n2));
    });
    $$('.tabs .tab[data-go]').forEach(function (t) {
      var c = $(".count", t), n3 = countOf(t.dataset.go);
      if (!n3) { if (c) c.remove(); } else if (c) c.textContent = n3; else t.insertAdjacentHTML("beforeend", " " + countHtml(n3));
    });
    placeInk(true);   // el número cambia el ancho de la pestaña: la píldora se vuelve a medir
  }

  /* ---------------- Los permisos (02 · R7.1 y cada capítulo) ----------------
     Los nombres en el código y lo que incluye cada uno. ALIAS traduce los nombres que usaron algunas
     pantallas antes de que el kit tuviera la lista: FB.can acepta los dos. */
  var PERMISSIONS = [
    ["Usuarios", [["viewPeople", "Ver las personas"], ["managePeople", "Administrar personas", ["viewPeople"]], ["cutSessions", "Cortar sesiones y huellas", ["viewPeople"]], ["manageRoles", "Administrar roles", ["viewPeople"]], ["viewAudit", "Ver quién hizo qué", ["viewPeople", "viewCosts"]]]],
    ["Vender", [["sell", "Vender"], ["manualPrice", "Poner precio a mano", ["sell"]], ["bigDiscount", "Hacer descuentos sobre el tope", ["sell"]], ["sellOnAccount", "Vender en cuenta corriente", ["sell"]], ["overLimit", "Vender sobre el límite", ["sellOnAccount"]], ["todaySales", "Ver las ventas del día", ["sell"]], ["otherDays", "Ver ventas de otros días", ["todaySales"]], ["voidToday", "Anular ventas del día", ["todaySales"]], ["voidAny", "Anular ventas de cualquier día", ["voidToday", "otherDays"]], ["returns", "Registrar devoluciones", ["todaySales"]], ["exchangeNoSale", "Aceptar cambios sin la venta", ["sell"]], ["notSold", "Ver lo que no se vendió"]]],
    ["Catálogo", [["viewCosts", "Ver costos"], ["manageSuppliers", "Administrar proveedores"], ["loadLists", "Cargar listas"], ["margins", "Cambiar márgenes", ["viewCosts"]], ["productData", "Cambiar los datos de un producto"], ["mergeProducts", "Unir productos", ["viewCosts"]], ["aiChat", "Chatear con la IA"]]],
    ["Depósito", [["adjustStock", "Ajustar stock"], ["countStock", "Contar stock"]]],
    ["Compras", [["orderPurchases", "Encargar compras"], ["receiveGoods", "Recibir mercadería"], ["voidPurchases", "Anular compras"], ["supplierPayments", "Registrar pagos a proveedores", ["supplierDebt"]], ["supplierDebt", "Ver la deuda con proveedores"]]],
    ["Clientes", [["viewCustomers", "Ver clientes"], ["manageCustomers", "Administrar clientes"], ["collectAccounts", "Cobrar cuentas corrientes"], ["refundCredit", "Devolver saldo a favor"]]],
    ["Caja", [["closeRegister", "Cerrar la caja"], ["moveCash", "Mover dinero de la caja"], ["viewClosings", "Ver los cierres de caja"], ["adjustRegister", "Ajustar la caja", ["viewClosings"]]]],
    ["Negocio", [["business", "Ver cómo va el negocio"], ["businessFull", "Cómo va el negocio completo"], ["profit", "Ver la ganancia", ["business", "viewCosts", "supplierDebt"]], ["expenses", "Cargar gastos"]]],
    ["Mejoras y errores", [["tickets", "Atender mejoras y errores"]]],
    ["Procesos", [["viewProcesses", "Ver procesos"], ["drawProcesses", "Dibujar procesos"]]],
    ["Sin conexión", [["workOffline", "Trabajar sin conexión"]]],
    ["Extensiones", [["installExtensions", "Instalar extensiones"]]],
    ["Conectar una IA", [["connectAi", "Conectar una IA"]]],
    ["Administración", [["settings", "Cambiar los ajustes"], ["anomalies", "Revisar las anomalías"], ["aiKey", "Cambiar la clave de la IA"], ["arcaCert", "Cargar el certificado de ARCA"]]]
  ];
  var SUPER_ONLY = ["aiKey", "arcaCert"]; // 02 · R7.4: el Administrador no los tiene
  var ALIAS = { costs: "viewCosts", seeCosts: "viewCosts", users: "viewPeople", audit: "viewAudit", processes: "viewProcesses",
    changeSettings: "settings", admin: "settings", seeProfit: "profit", debt: "supplierDebt", seeDaySales: "todaySales",
    seeOtherDays: "otherDays", voidAnyDay: "voidAny", voidSales: "voidToday", registerReturns: "returns", acceptNoSale: "exchangeNoSale",
    salesOverLimit: "overLimit", salesOnAccount: "sellOnAccount", discountOverCap: "bigDiscount", editProducts: "productData",
    chatAi: "aiChat", seeNotSold: "notSold", takeOrders: "sell", adjustCash: "adjustRegister" };
  var PERM = {};
  PERMISSIONS.forEach(function (g) { g[1].forEach(function (p) { PERM[p[0]] = { id: p[0], name: p[1], group: g[0], inc: p[2] || [] }; }); });
  function permId(id) { return ALIAS[id] || id; }
  function permName(id) { var p = PERM[permId(id)]; return p ? p.name : id; }
  function closure(ids) {
    var out = {};
    (function add(list) { list.forEach(function (id) { id = permId(id); if (out[id]) return; out[id] = true; add(PERM[id] ? PERM[id].inc : []); }); })(ids);
    return out;
  }

  /* ---------------- Las personas de la maqueta ---------------- */
  var PEOPLE = {
    admin: { name: "Lucía Ferreyra", initials: "LF", roles: ["Administrador"], perms: "*" },
    // El rol Vendedor de Usuarios (users/people.js): atiende el mostrador y cobra; no ve costos
    seller: { name: "Tomás Rivas", initials: "TR", roles: ["Vendedor"], perms: ["sell", "sellOnAccount", "viewCustomers", "collectAccounts", "workOffline"] },
    // 14 · E123: ve la deuda con proveedores, sin «Cómo va el negocio» ni «Cómo va el negocio completo»
    buyer: { name: "Marcos Paz", initials: "MP", roles: ["Compras"], perms: ["orderPurchases", "receiveGoods", "supplierDebt"] }
  };
  Object.keys(PEOPLE).forEach(function (k) { var p = PEOPLE[k]; p.has = p.perms === "*" ? null : closure(p.perms); });

  /* ---------------- Estado de la maqueta ---------------- */
  var DEFAULTS = { persona: "admin", conn: "online", link: "direct", used: "yes", probe: "fail", notice: "none", env: "prod" };
  var state = {};
  function loadState() {
    var saved = {};
    try { saved = JSON.parse(sessionStorage.getItem("fb-v15-state") || "{}"); } catch (e) { saved = {}; }
    var q = new URLSearchParams(location.search);
    Object.keys(DEFAULTS).forEach(function (k) { state[k] = q.get(k) || saved[k] || DEFAULTS[k]; });
    state.notice = q.get("notice") || "none"; // los avisos no se arrastran de una pantalla a otra
    if (Object.keys(DEFAULTS).some(function (k) { return k !== "notice" && q.get(k); })) saveState(); // ?persona=seller sigue al navegar
  }
  function saveState() {
    try { var s = Object.assign({}, state); delete s.notice; sessionStorage.setItem("fb-v15-state", JSON.stringify(s)); } catch (e) { /* sin almacenamiento */ }
  }
  var listeners = [];
  function emit() { listeners.forEach(function (fn) { try { fn(state); } catch (e) { console.error(e); } }); }

  /* ---------------- Utilidades ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function icon(name, cls) { return window.iconSvg(name, cls); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function thousands(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  /* $ 45.500 (precios con los decimales del paso: acá, el paso es $ 1.000 y no hay decimales). */
  function money(n, opts) {
    opts = opts || {};
    var neg = n < 0; n = Math.abs(n);
    var dec = opts.decimals || 0;
    var fixed = n.toFixed(dec).split(".");
    var s = thousands(fixed[0]) + (dec ? "," + fixed[1] : "");
    return (neg ? "− " : "") + "$ " + s;
  }
  function moneyHtml(n, opts) {
    opts = opts || {};
    var neg = n < 0; n = Math.abs(n);
    var dec = opts.decimals || 0;
    var fixed = n.toFixed(dec).split(".");
    return '<span class="num">' + (neg ? "− " : "") + '<span class="peso">$</span>' + thousands(fixed[0]) + (dec ? "," + fixed[1] : "") + "</span>";
  }
  function qty(n, unit) {
    var dec = unit === "kg" ? 2 : (unit === "m" || unit === "L") ? 1 : 0;
    var s = (Math.round(n * Math.pow(10, dec)) / Math.pow(10, dec)).toString().replace(".", ",");
    return s + " " + (unit || "un.");
  }
  /* FB.can("x"), FB.can(["x", "y"]) o FB.can("x,y"): alguno de los permisos (con lo que incluyen) */
  function can(perm) {
    if (!perm) return true;
    var list = Array.isArray(perm) ? perm : String(perm).split(",");
    var p = PEOPLE[state.persona] || PEOPLE.admin;
    // «a,b»: alcanza con uno; «a+b»: hacen falta los dos (14 · R9.3)
    return list.some(function (all) {
      return String(all).split("+").every(function (x) {
        x = permId(x.trim());
        if (PERM_EXT[x] && !installed(PERM_EXT[x])) return false;   // 18 · R6.2: el permiso de una extensión que no está no vale
        if (p.perms === "*") return SUPER_ONLY.indexOf(x) < 0;
        return !!p.has[x];
      });
    });
  }
  function isVisible(el) { return !!(el && el.getClientRects().length) && getComputedStyle(el).visibility !== "hidden"; }
  function isTextInput(el) { return el && ((el.tagName === "INPUT" && /^(text|search|tel|number|email|)$/.test(el.type || "")) || el.tagName === "TEXTAREA"); }
  var READY = window.FB_READY || [];

  /* ---------------- Navegación ---------------- */
  function go(id) {
    if (!id) return;
    if (id === "sign-in") { location.href = "../sign-in/index.html"; return; }
    var here = document.body.dataset.screen;
    if (id === here) return;
    // 1.5: lo que todavía no está lleva a «Próximamente», con el menú y las pestañas de su parte
    if (READY.indexOf(id) < 0) { location.href = "../soon/index.html?id=" + encodeURIComponent(id) + "&part=" + encodeURIComponent(document.body.dataset.part || ""); return; }
    location.href = "../" + id + "/index.html";
  }
  /* Dónde vive un id en el menú: {part, option} (para «Próximamente») */
  function locate(id) {
    var r = null;
    PARTS.forEach(function (p) {
      (p.tabs || []).forEach(function (t) { if (t.id === id) r = { part: p.id }; });
      (p.options || []).forEach(function (o) { if (o.id === id) r = { part: p.id, option: o.id }; (o.tabs || []).forEach(function (t) { if (t.id === id) r = { part: p.id, option: o.id }; }); });
    });
    return r;
  }
  function titleOf(id) {
    var found = id;
    PARTS.forEach(function (p) {
      (p.tabs || []).forEach(function (t) { if (t.id === id) found = t.name; });
      (p.options || []).forEach(function (o) { if (o.id === id) found = o.name; (o.tabs || []).forEach(function (t) { if (t.id === id) found = t.name; }); });
    });
    return found;
  }

  /* ---------------- Capas ---------------- */
  var stack = []; // lo que está encima, de abajo hacia arriba: {el, close, kind}
  var layerRoot, toastStack;
  function topLayer() { return stack.length ? stack[stack.length - 1] : null; }
  function scopeEl() { var t = topLayer(); return t ? t.el : document; }

  function withBackdrop(onClick) {
    var bd = h('<div class="backdrop"></div>');
    layerRoot.appendChild(bd);
    requestAnimationFrame(function () { bd.classList.add("is-in"); });
    bd.addEventListener("mousedown", function (e) { if (e.target === bd && onClick) onClick(); });
    return bd;
  }
  /* Diálogo: FB.dialog({title, subtitle, icon, tone, body, foot, size, onClose, focus, dismissable}) */
  function dialog(o) {
    var bd = withBackdrop(o.dismissable === false ? null : function () { api.close(); });
    var el = h('<div class="dialog ' + (o.size || "") + '" role="dialog" aria-modal="true">' +
      '<div class="dialog-head">' + (o.icon ? '<div class="head-icon ' + (o.tone || "") + '">' + icon(o.icon) + "</div>" : "") +
      '<div class="titles"><h2>' + o.title + "</h2>" + (o.subtitle ? "<p>" + o.subtitle + "</p>" : "") + "</div>" +
      (o.dismissable === false ? "" : '<button class="close-x" aria-label="Cerrar" data-close>' + icon("x") + "</button>") + "</div>" +
      '<div class="dialog-body"></div>' + (o.foot ? '<div class="dialog-foot"></div>' : "") + "</div>");
    var body = $(".dialog-body", el);
    if (typeof o.body === "string") body.innerHTML = o.body; else if (o.body) body.appendChild(o.body);
    if (o.foot) { var f = $(".dialog-foot", el); if (typeof o.foot === "string") f.innerHTML = o.foot; else f.appendChild(o.foot); }
    layerRoot.appendChild(el);
    var api = { el: el, kind: "dialog", body: body, closed: false,
      close: function (reason) {
        if (api.closed) return; api.closed = true;
        stack.splice(stack.indexOf(api), 1);
        el.classList.remove("is-in"); el.classList.add("is-out"); bd.classList.remove("is-in");
        setTimeout(function () { el.remove(); bd.remove(); }, 260);
        if (o.onClose) o.onClose(reason);
        restoreFocus(api.prevFocus);
      } };
    api.prevFocus = document.activeElement;
    $$("[data-close]", el).forEach(function (b) { b.addEventListener("click", function () { api.close("cancel"); }); });
    stack.push(api);
    decorate(el);
    requestAnimationFrame(function () { el.classList.add("is-in"); });
    setTimeout(function () {
      var f = o.focus ? $(o.focus, el) : $("[autofocus], input:not([type=checkbox]):not([type=radio]):not([readonly]), textarea", el);
      if (f) f.focus(); else el.setAttribute("tabindex", "-1"), el.focus();
    }, 30);
    return api;
  }
  /* Hoja lateral: FB.drawer({title, subtitle, body, foot, size: "lg"|"xl", onClose}) */
  function drawer(o) {
    var el = h('<aside class="drawer ' + (o.size || "") + '" role="dialog"><div class="dialog-head"><div class="titles"><h2>' + o.title + "</h2>" + (o.subtitle ? "<p>" + o.subtitle + "</p>" : "") +
      '</div><button class="close-x" aria-label="Cerrar" data-close>' + icon("x") + '</button></div><div class="dialog-body"></div>' + (o.foot ? '<div class="dialog-foot"></div>' : "") + "</aside>");
    var body = $(".dialog-body", el);
    if (typeof o.body === "string") body.innerHTML = o.body; else if (o.body) body.appendChild(o.body);
    if (o.foot) { var f = $(".dialog-foot", el); if (typeof o.foot === "string") f.innerHTML = o.foot; else f.appendChild(o.foot); }
    layerRoot.appendChild(el);
    var api = { el: el, kind: "drawer", body: body, close: function () {
      if (api.closed) return; api.closed = true; stack.splice(stack.indexOf(api), 1);
      el.classList.remove("is-in"); el.classList.add("is-out"); setTimeout(function () { el.remove(); }, 260);
      if (o.onClose) o.onClose(); restoreFocus(api.prevFocus);
    } };
    api.prevFocus = document.activeElement;
    $$("[data-close]", el).forEach(function (b) { b.addEventListener("click", function () { api.close(); }); });
    stack.push(api); decorate(el);
    requestAnimationFrame(function () { el.classList.add("is-in"); });
    return api;
  }
  /* Menú flotante anclado: FB.popover(anchor, html|element, {side:"right"|"bottom"|"top", width, onClose, menuKeys}) */
  function popover(anchor, content, o) {
    o = o || {};
    closePopovers();
    var el = h('<div class="popover" role="menu"></div>');
    if (o.width) el.style.width = o.width + "px";
    if (typeof content === "string") el.innerHTML = content; else el.appendChild(content);
    layerRoot.appendChild(el);
    var r = anchor.getBoundingClientRect(), pw = el.offsetWidth, ph = el.offsetHeight;
    var x, y, side = o.side || "bottom";
    if (side === "right") { x = r.right + 8; y = Math.min(r.top, innerHeight - ph - 12); if (y + ph > innerHeight - 12) y = innerHeight - ph - 12; }
    else if (side === "top") { x = r.left; y = r.top - ph - 8; el.classList.add("up"); }
    else { x = Math.min(r.left, innerWidth - pw - 12); y = r.bottom + 6; if (y + ph > innerHeight - 12) { y = r.top - ph - 6; el.classList.add("up"); } }
    if (o.alignRight) x = r.right - pw;
    el.style.left = Math.max(12, x) + "px"; el.style.top = Math.max(12, y) + "px";
    var api = { el: el, kind: "popover", anchor: anchor, menuKeys: !!o.menuKeys, close: function () {
      if (api.closed) return; api.closed = true; stack.splice(stack.indexOf(api), 1);
      el.classList.remove("is-in"); el.classList.add("is-out"); setTimeout(function () { el.remove(); }, 160);
      document.body.classList.remove("show-menu-keys");
      if (o.onClose) o.onClose();
    } };
    stack.push(api); decorate(el);
    requestAnimationFrame(function () { el.classList.add("is-in"); });
    if (o.menuKeys) { document.body.classList.add("show-menu-keys"); var first = $("[data-menu-key], .menu-item", el); if (first) setMark(first, "popover"); }
    return api;
  }
  function closePopovers() { stack.slice().forEach(function (l) { if (l.kind === "popover") l.close(); }); }
  document.addEventListener("mousedown", function (e) {
    var t = topLayer();
    if (t && t.kind === "popover" && !t.el.contains(e.target) && !(t.anchor && t.anchor.contains(e.target))) t.close();
  });
  function restoreFocus(el) { if (el && el.focus && document.contains(el)) setTimeout(function () { el.focus({ preventScroll: true }); }, 20); }

  /* Tostada: FB.toast(texto, {undo: fn, action: {label, key, fn}, ok: true, tone: "error", ms}) */
  function toast(text, o) {
    o = o || {};
    var el = h('<div class="toast ' + (o.tone || "") + '" role="status">' +
      (o.ok ? '<span class="ok"><svg class="icon-s" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>' : (o.icon ? icon(o.icon, "icon") : "")) +
      "<span>" + text + "</span></div>");
    var timer;
    function close() { clearTimeout(timer); el.classList.remove("is-in"); el.classList.add("is-out"); setTimeout(function () { el.remove(); }, 260); }
    if (o.undo) {
      var b = h('<button class="btn sm" data-key="H" data-key-global>' + icon("undo-2", "icon-s") + "Deshacer</button>");
      b.addEventListener("click", function () { o.undo(); close(); });
      el.appendChild(b);
    }
    if (o.action) {
      var a = h('<button class="btn sm"' + (o.action.key ? ' data-key="' + o.action.key + '" data-key-global' : "") + ">" + o.action.label + "</button>");
      a.addEventListener("click", function () { o.action.fn(); close(); });
      el.appendChild(a);
    }
    toastStack.appendChild(el); decorate(el);
    requestAnimationFrame(function () { el.classList.add("is-in"); });
    timer = setTimeout(close, o.ms || (o.undo || o.action ? 5000 : 3200));
    return { el: el, close: close };
  }
  /* La cuenta de un número (00 · R8.1): FB.explain(anchor, {title, lines:[[rótulo, valor]], total:[rótulo, valor], note}) */
  function explain(anchor, o) {
    var html = '<div class="pad calc"><div class="t-label" style="color:var(--ink);margin-bottom:4px">' + (o.title || "Así se calcula") + "</div>" +
      o.lines.map(function (l) { return '<div class="line"><span>' + l[0] + '</span><span class="num">' + l[1] + "</span></div>"; }).join("") +
      (o.total ? '<div class="line total"><span>' + o.total[0] + '</span><span class="num">' + o.total[1] + "</span></div>" : "") +
      (o.note ? '<div class="t-detail" style="margin-top:4px">' + o.note + "</div>" : "") + "</div>";
    return popover(anchor, html, { side: o.side || "bottom", alignRight: o.alignRight });
  }
  /* Espera (00 · R7): nada antes de 300 ms; la marca; pasado 1 s, qué se hace */
  function busy(btn, ms, note, done) {
    var t1 = setTimeout(function () { btn.classList.add("is-busy"); btn.insertAdjacentHTML("beforeend", '<span class="spinner"></span>'); }, 300);
    var noteEl = null;
    var t2 = setTimeout(function () { if (note) { noteEl = h('<span class="progress-note fade-in"><span class="spinner" style="width:14px;height:14px;border-width:2px"></span>' + note + "</span>"); btn.insertAdjacentElement("afterend", noteEl); } }, 1000);
    setTimeout(function () {
      clearTimeout(t1); clearTimeout(t2);
      btn.classList.remove("is-busy"); var sp = $(".spinner", btn); if (sp) sp.remove();
      if (noteEl) { noteEl.innerHTML = icon("circle-check", "icon-s") + "Listo"; setTimeout(function () { noteEl.remove(); }, 700); }
      if (done) done();
    }, ms);
  }

  /* ---------------- Las teclas a la vista (00 · R2.8, R2.9) ---------------- */
  /* ---------------- Las letras fijas (00 · R2.8) y el «…» (R2.14, R2.15) ----------------
     Cada pantalla dice en body[data-keys] sus letras fijas, como mucho 8 («E,1,2,M», o «R:Reproducir»
     para la R de un botón que empieza así). Un data-key de la pantalla que no está ahí no lleva letra:
     queda como data-dots-key y su acción pasa al «…» que le toca: el del renglón, el de la ficha
     ([data-dots-card]) o el de la pantalla (el botón «…» de la cabecera, que el kit pone solo).
     Lo de encima (diálogos, hojas, menús) tiene su propio tope y no se toca. */
  function fixedKeys() { var k = document.body.dataset.keys; return k == null ? null : k.split(",").map(function (x) { return x.trim(); }).filter(Boolean); }
  function textOf(node) {
    var c = node.cloneNode(true); $$(".key, .count, .hint, svg, .icon, .sr-only, .help-q, input, select, textarea", c).forEach(function (x) { x.remove(); });
    return c.textContent.replace(/\s+/g, " ").trim();
  }
  /* Un campo se nombra por su etiqueta, nunca por lo que tiene escrito (00 · R2.14) */
  function fieldLabel(el) {
    var lab = el.id && $('label[for="' + el.id + '"]'), field = el.closest(".field");
    var t = el.dataset.dotsLabel || el.getAttribute("aria-label") || (lab && textOf(lab)) || (el.closest("label") && textOf(el.closest("label"))) ||
      (field && $(".label, label", field) && textOf($(".label, label", field))) || el.placeholder || "";
    return t || (el.tagName === "SELECT" ? "Filtro" : "Buscar");
  }
  function labelOf(el) {
    var t = el.matches("input, select, textarea") ? fieldLabel(el) : (el.dataset.dotsLabel || el.getAttribute("aria-label") || textOf(el) || el.dataset.tip || "").replace(/\s+/g, " ").trim();
    return t.length > 46 ? t.slice(0, 44) + "…" : t;
  }
  /* El grupo de una opción del «…» (00 · R2.14: con muchas acciones, en grupos con su título) */
  function groupOf(el) {
    var g = el.closest("[data-dots-group]");
    if (g) return g.dataset.dotsGroup;
    return el.matches("input, select, textarea, .chip, .switch") || el.closest(".chips, .segmented, [role=radiogroup], .filters") ? "Filtros" : "Acciones";
  }
  function keyIsFixed(el) {
    if (el.closest(".dialog,.drawer,.popover,.toast-stack,.sidebar,.layer-root,.states-panel") || el.hasAttribute("data-key-global")) return true;
    var allowed = fixedKeys(); if (!allowed) return true;
    var k = el.dataset.key, txt = labelOf(el);
    return allowed.some(function (a) { var i = a.indexOf(":"); return i < 0 ? a === k : a.slice(0, i) === k && txt.indexOf(a.slice(i + 1)) === 0; });
  }
  function dotsScopeOf(el) {
    var row = el.closest("[data-row]"); if (row) return row;
    var card = el.closest("[data-dots-card]"); if (card) return card;
    return null;
  }
  function itemsIn(scope, own) {
    return $$("[data-dots-key], [data-dots-item]", scope).filter(function (el) {
      if (!isVisible(el) && !el.hasAttribute("data-dots-item")) return false;
      if (el.closest(".dialog,.drawer,.popover,.layer-root")) return false;
      if (el.matches(".dots, button[aria-label^='Más']")) return false;            // el «…» no se lista a sí mismo
      if (el.matches("input") && (el.closest("label.search") || /^Busc/.test(el.placeholder || ""))) return false; // el buscador tiene su lugar
      return own ? dotsScopeOf(el) === own : !dotsScopeOf(el);
    }).filter(function (el, i, all) { var l = labelOf(el); return l && all.findIndex(function (x) { return labelOf(x) === l; }) === i; }).map(function (el) {
      return { label: labelOf(el), group: groupOf(el), disabled: el.disabled || el.classList.contains("is-disabled") || !!el.closest(".is-offline-dim"),
        fn: function () { if (el.matches("input,select,textarea")) { el.focus(); if (el.select) el.select(); } else el.click(); } };
    });
  }
  var extraDots = { screen: null };
  function screenItems() {
    var list = itemsIn($(".screen") || document, null).concat(itemsIn($(".header .actions") || document.createElement("div"), null));
    var seen = {}; list = list.filter(function (it) { if (seen[it.label]) return false; seen[it.label] = 1; return true; });
    var ex = typeof extraDots.screen === "function" ? extraDots.screen() : extraDots.screen;
    return list.concat(ex || []);   // lo de la pantalla primero; lo que agrega la pantalla (lo que se administra), al final
  }
  function letterFor(label, used) {
    var plain = label.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ");
    var words = plain.split(" ").filter(Boolean);
    var tries = words.map(function (w) { return w[0]; }).concat(plain.replace(/ /g, "").split(""));
    for (var i = 0; i < tries.length; i++) if (/[A-Z]/.test(tries[i]) && !used[tries[i]]) { used[tries[i]] = 1; return tries[i]; }
    for (var c = 65; c < 91; c++) { var L = String.fromCharCode(c); if (!used[L]) { used[L] = 1; return L; } }
    return "";
  }
  /* FB.dots(ancla, [{label, icon, fn, disabled, danger, key}], {title}): abre un «…» (R2.15) */
  function openDots(anchor, items, o) {
    o = o || {};
    if (!items || !items.length) items = [{ label: "No hay más acciones acá", disabled: true }];
    var used = {}; items.forEach(function (it) { if (it.key) used[it.key] = 1; });
    var prev = { el: mark.el, ctx: mark.ctx };
    // Con más de un grupo, cada uno con su título, en el orden en que aparece; lo que no dice su grupo va en «Acciones»
    var order = []; items.forEach(function (it) { var g = it.group || "Acciones"; if (order.indexOf(g) < 0) order.push(g); });
    var grouped = order.length > 1 && items.length > 3;
    if (grouped) items = order.reduce(function (a, g) { return a.concat(items.filter(function (it) { return (it.group || "Acciones") === g; })); }, []);
    var last = null;
    var html = '<div class="menu-list dots-menu">' + (o.title ? '<div class="t-label" style="padding:4px 12px 6px">' + esc(o.title) + "</div>" : "") + items.map(function (it, i) {
      var k = it.key || letterFor(it.label, used), g = it.group || "Acciones", head = "";
      if (grouped && g !== last) { head = '<div class="dots-group">' + esc(g) + "</div>"; last = g; }
      return head + '<button class="menu-item' + (it.danger ? " danger" : "") + (it.disabled ? " is-disabled" : "") + '" data-i="' + i + '"' + (it.disabled ? " disabled" : ' data-menu-key="' + k + '"') + ">" + (it.icon ? icon(it.icon, "icon-s") : "") + '<span class="grow">' + esc(it.label) + "</span></button>";
    }).join("") + "</div>";
    var api = popover(anchor, html, { menuKeys: true, alignRight: true, width: o.width || 280, onClose: function () { if (!api || !api.picked) { if (prev.el && document.contains(prev.el)) setMark(prev.el, prev.ctx); } } });
    $$(".menu-item", api.el).forEach(function (b) { b.addEventListener("click", function () { var it = items[+b.dataset.i]; if (!it || it.disabled) return; api.picked = true; api.close(); if (it.fn) setTimeout(it.fn, 0); }); });
    return api;
  }
  function dotsButton(scope) { return scope ? $$(".dots, button[aria-label^='Más']", scope).filter(function (b) { return isVisible(b) && !b.closest(".popover,.layer-root"); })[0] : null; }
  /* Qué abre Alt + . (R2.14): el del renglón marcado, la ficha que se ve o la pantalla */
  function dotsTarget() {
    var t = topLayer();
    if (t && t.kind === "popover") return null;
    var scope = t ? t.el : document;
    var row = mark.el && mark.ctx && mark.ctx.container && scope.contains(mark.el) ? mark.el.closest("[data-row]") || mark.el : null;
    var card = $$("[data-dots-card]", scope).filter(isVisible)[0];
    if (row && !(card && card.hasAttribute("data-dots-rows"))) {   // la lista con la ficha al lado: un solo «…», el de la ficha
      var rb = dotsButton(row); if (rb) return { btn: rb };
      var its = itemsIn(row, row);
      if (!its.length) its = $$("button, a.link", row).filter(function (b) { return isVisible(b) && !b.disabled; }).map(function (b) { return { label: labelOf(b), fn: function () { b.click(); } }; }).filter(function (it) { return it.label; });
      if (its.length) return { anchor: row.lastElementChild || row, items: its };
    }
    if (card) { var cb = dotsButton(card); if (cb) return { btn: cb }; return { anchor: card, items: itemsIn(card, card) }; }
    if (t) return null;
    var sb = $(".header .dots[data-dots='screen']"); if (sb && !sb.hidden) return { btn: sb };
    return null;
  }
  function altDots() {
    var tg = dotsTarget(); if (!tg) return false;
    if (tg.btn) tg.btn.click(); else openDots(tg.anchor, tg.items);
    return true;
  }
  function paintDotHint() {
    $$(".shows-dot").forEach(function (x) { x.classList.remove("shows-dot"); });
    var tg = dotsTarget(); if (tg && tg.btn) tg.btn.classList.add("shows-dot");
  }
  function placeScreenDots() {
    if (fixedKeys() == null || document.body.dataset.frame === "none") return;
    var acts = $(".header .actions"); if (!acts) return;
    var b = $(".dots[data-dots='screen']", acts);
    if (!b) {
      b = h('<button class="btn btn-plain btn-icon dots" data-dots="screen" aria-label="Más de esta pantalla" data-tip="Más de esta pantalla · Alt + .">' + icon("ellipsis", "icon") + "</button>");
      acts.appendChild(b);
      b.addEventListener("click", function () { openDots(b, screenItems(), { title: "Más de esta pantalla" }); });
    }
    b.hidden = !screenItems().length;
  }
  function placeCardDots(root) {
    $$("[data-dots-card]", root || document).forEach(function (card) {
      if (dotsButton(card)) return;
      var slot = $("[data-dots-slot]", card) || card;
      var b = h('<button class="btn btn-plain btn-icon sm dots" data-dots="card" aria-label="Más de la ficha" data-tip="Más de la ficha · Alt + .">' + icon("ellipsis", "icon") + "</button>");
      if (slot === card) { b.classList.add("dots-corner"); if (getComputedStyle(card).position === "static") card.style.position = "relative"; card.insertBefore(b, card.firstChild); }
      else slot.appendChild(b);
      b.addEventListener("click", function () { var ex = card._dots ? card._dots() : []; openDots(b, ex.concat(itemsIn(card, card)), { title: "Más de la ficha" }); });
    });
  }
  var dotsQueued = false;
  function queueDots() { if (dotsQueued) return; dotsQueued = true; requestAnimationFrame(function () { dotsQueued = false; placeCardDots(); placeScreenDots(); }); }

  function decorate(root) {
    root = root || document;
    if (window.paintIcons) window.paintIcons(root);
    $$("[data-key]", root).forEach(function (el) {
      if (el.dataset.keyPlaced) return;
      if (!keyIsFixed(el)) { el.dataset.dotsKey = el.dataset.key; el.removeAttribute("data-key"); return; }
      el.dataset.keyPlaced = "1";
      var chip = '<span class="key" data-scope="screen">' + el.dataset.key + "</span>";
      if (el.tagName === "INPUT" || el.tagName === "SELECT" || el.tagName === "TEXTAREA") {
        var lab = el.id && document.querySelector('label[for="' + el.id + '"]');
        if (lab) lab.insertAdjacentHTML("beforeend", chip);
        else el.insertAdjacentHTML("afterend", chip.replace('class="key"', 'class="key" style="margin-left:-30px;position:relative;z-index:2"'));
      } else el.insertAdjacentHTML("beforeend", chip);
    });
    $$("[data-menu-key]", root).forEach(function (el) {
      if (el.dataset.menuKeyPlaced) return; el.dataset.menuKeyPlaced = "1";
      el.insertAdjacentHTML("beforeend", '<span class="key" data-scope="menu">' + el.dataset.menuKey + "</span>");
    });
  }

  /* ---------------- La marca del teclado (00 · R2.1 a R2.7) ---------------- */
  var mark = { el: null, ctx: null };
  function setMark(el, ctx) {
    if (mark.el) mark.el.classList.remove("is-marked");
    mark.el = el; mark.ctx = ctx || null;
    if (el) { el.classList.add("is-marked"); document.body.classList.remove("mouse-mode"); el.scrollIntoView({ block: "nearest" }); if (FB.onMark) FB.onMark(el, ctx); }
  }
  function clearMark() { setMark(null); document.body.classList.remove("show-menu-keys"); }
  var lists = []; // FB.list(container, {rows, onEnter, input})
  function registerList(container, o) { var l = Object.assign({ container: container, rows: "[data-row]" }, o || {}); lists.push(l); return l; }
  function rowsOf(l) { return $$(l.rows, l.container).filter(isVisible); }
  function activeList() {
    var t = topLayer(); var scope = t ? t.el : null;
    if (mark.ctx && mark.ctx.container && (!scope || scope.contains(mark.ctx.container))) return mark.ctx;
    for (var i = lists.length - 1; i >= 0; i--) {
      var l = lists[i];
      if (!document.contains(l.container) || !isVisible(l.container)) continue;
      if (scope ? scope.contains(l.container) : !l.container.closest(".dialog,.drawer,.popover")) {
        if (l.when && !l.when()) continue;
        return l;
      }
    }
    return null;
  }
  function moveInList(l, dir) {
    var rows = rowsOf(l); if (!rows.length) return false;
    var i = rows.indexOf(mark.el);
    i = i < 0 ? (dir > 0 ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, i + dir));
    setMark(rows[i], l);
    return true;
  }
  function menuItems() { return $$("[data-menu-item]", $(".sidebar")).filter(isVisible); }
  function tabItems() { return $$(".tabs .tab").filter(isVisible); }
  function markMenu() {
    var items = menuItems(); var active = $(".nav-part.is-active") || items[0];
    document.body.classList.add("show-menu-keys");
    setMark(active, "menu");
  }

  document.addEventListener("mousemove", function () {
    if (!document.body.classList.contains("mouse-mode")) document.body.classList.add("mouse-mode");
  });

  var altDown = false, altUsed = false;
  document.addEventListener("keydown", function (e) {
    if (e.key === "Alt") { altDown = true; altUsed = false; document.body.classList.add("show-keys"); paintDotHint(); e.preventDefault(); return; }
    // Alt + . abre el «…» (00 · R2.14), también con el cursor en una caja de texto, sin escribir nada
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === "Period" || e.key === "." || e.key === ":")) { altUsed = true; e.preventDefault(); e.stopPropagation(); altDots(); return; }
    var t = topLayer();

    // Alt + ↑ ↓ ← →: los usa la pantalla (mover un renglón, cambiar el orden), si los quiere
    if (e.altKey && /^Arrow/.test(e.key)) {
      altUsed = true;
      if (FB.onKey && FB.onKey(e) === true) e.preventDefault();
      return;
    }
    // Alt + tecla: el botón de la pantalla que se ve, o de lo que está encima (R2.10)
    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      altUsed = true;
      if (e.code === "Digit0") { e.preventDefault(); closePopovers(); markMenu(); return; }
      var k = (e.code || "").replace(/^Key|^Digit/, "");
      if (k.length === 1) {
        var scope = t ? t.el : document;
        var target = $$('[data-key="' + k + '"]', scope).filter(function (el) {
          if (!t && el.closest(".dialog,.drawer,.popover") && !el.closest(".toast")) return false;
          return isVisible(el) && !el.disabled && !el.classList.contains("is-disabled") && !el.closest(".is-offline-dim");
        })[0];
        if (!target && t) target = $$('.toast [data-key="' + k + '"]').filter(isVisible)[0];
        // Alt O: el sol y la luna, desde cualquier lugar (00 · R11.2), salvo que lo use lo que está abierto encima
        if (k === "O" && !(target && t && t.el.contains(target))) {
          e.preventDefault(); if (t && t.menuKeys) closePopovers(); window.FBTheme.toggle(); return;
        }
        if (target) {
          e.preventDefault();
          if (target.matches("input,select,textarea")) { target.focus(); if (target.select) target.select(); }
          else target.click();
        }
      }
      return;
    }

    if (FB.onKey && FB.onKey(e) === true) { e.preventDefault(); return; }

    // Con la marca en el menú o en lo que se abre desde él: la letra sola (R2.13)
    if ((mark.ctx === "menu" || (t && t.menuKeys)) && /^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      var root = t && t.menuKeys ? t.el : $(".sidebar");
      var it = $$('[data-menu-key="' + e.key.toUpperCase() + '"]', root).filter(isVisible)[0];
      if (it) { e.preventDefault(); it.click(); }
      return;
    }

    if (e.key === "Escape") {
      if (t) { e.preventDefault(); t.close("esc"); return; }
      if (mark.el) { clearMark(); return; }
      return;
    }

    var ae = document.activeElement;
    var inText = isTextInput(ae);

    if (e.key === "Enter" && mark.el && !document.body.classList.contains("mouse-mode")) {
      if (inText && !(mark.ctx && mark.ctx.input === ae)) return; // Enter del campo
      e.preventDefault();
      if (mark.ctx && mark.ctx.onEnter) mark.ctx.onEnter(mark.el); else mark.el.click();
      return;
    }

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].indexOf(e.key) < 0) return;

    // En el menú
    if (mark.ctx === "menu" || mark.ctx === "popover") {
      e.preventDefault();
      var items = mark.ctx === "menu" ? menuItems() : $$("[data-menu-key], .menu-item:not(.is-disabled)", t ? t.el : document).filter(isVisible);
      var i = items.indexOf(mark.el);
      if (e.key === "ArrowDown") setMark(items[Math.min(items.length - 1, i + 1)], mark.ctx);
      else if (e.key === "ArrowUp") setMark(items[Math.max(0, i - 1)], mark.ctx);
      else if (e.key === "ArrowRight" && mark.ctx === "menu") { document.body.classList.remove("show-menu-keys"); var tb = tabItems(); setMark($(".tab.is-active") || tb[0], "tabs"); }
      else if (e.key === "ArrowLeft" && mark.ctx === "popover") { t.close(); markMenu(); }
      return;
    }
    // En las pestañas (R2.3)
    if (mark.ctx === "tabs") {
      var tabs = tabItems(); var j = tabs.indexOf(mark.el);
      if (e.key === "ArrowLeft") { e.preventDefault(); if (j <= 0) markMenu(); else setMark(tabs[j - 1], "tabs"); return; }
      if (e.key === "ArrowRight") { e.preventDefault(); if (j < tabs.length - 1) setMark(tabs[j + 1], "tabs"); return; }
      if (e.key === "ArrowDown") { var l0 = activeList(); if (l0) { e.preventDefault(); moveInList(l0, 1); } return; }
      return;
    }
    // ↑ ↓ en las listas, también con el cursor en la caja principal (R2.4, E06)
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      var l = activeList();
      if (l && (!inText || l.input === ae || ae.dataset.list === "true")) { e.preventDefault(); moveInList(l, e.key === "ArrowDown" ? 1 : -1); }
      return;
    }
    // ← → desde una caja de texto: salen a las pestañas solo al principio o al final (R2.3)
    if (t) return;
    if (inText) {
      var atStart = ae.selectionStart === 0 && ae.selectionEnd === 0, atEnd = ae.selectionStart === ae.value.length;
      if ((e.key === "ArrowLeft" && (atStart || !ae.value)) || (e.key === "ArrowRight" && (atEnd || !ae.value))) {
        var tb2 = tabItems(); if (tb2.length) { e.preventDefault(); setMark($(".tab.is-active") || tb2[0], "tabs"); } else if (e.key === "ArrowLeft") { e.preventDefault(); markMenu(); }
      }
      return;
    }
    // Con la marca en una fila de una lista, ← → salen al menú (R2.4)
    if (mark.el && mark.ctx && mark.ctx.container) { e.preventDefault(); if (e.key === "ArrowLeft") markMenu(); else { var tb3 = tabItems(); if (tb3.length) setMark($(".tab.is-active"), "tabs"); else markMenu(); } return; }
    if (!mark.el) { e.preventDefault(); if (e.key === "ArrowLeft") markMenu(); else { var tb4 = tabItems(); if (tb4.length) setMark($(".tab.is-active"), "tabs"); } }
  }, true);
  document.addEventListener("keyup", function (e) { if (e.key === "Alt") { altDown = false; document.body.classList.remove("show-keys"); e.preventDefault(); } });
  window.addEventListener("blur", function () { document.body.classList.remove("show-keys"); });

  /* ---------------- El marco ---------------- */
  var person;
  function partOfScreen(body) { return PARTS.filter(function (p) { return p.id === body.dataset.part; })[0]; }
  function tabsFor(part, body) {
    if (part.id !== "more") return part.tabs;
    var opt = part.options.filter(function (o) { return o.id === (body.dataset.option || body.dataset.screen); })[0];
    return opt && opt.tabs ? opt.tabs : null;
  }
  function buildFrame() {
    var body = document.body;
    var part = partOfScreen(body) || PARTS[0];
    var screenId = body.dataset.screen;
    var activeTab = body.dataset.tab || screenId;
    person = PEOPLE[state.persona];

    var app = h('<div class="app"></div>');
    var side = h('<nav class="sidebar" aria-label="Menú"></nav>');
    side.innerHTML =
      '<div class="brand"><img class="logo logo-light" src="../../common/brand/logo-on-light.svg" alt="Ferrebress" width="112" height="40"><img class="logo logo-dark" src="../../common/brand/logo-on-dark.svg" alt="Ferrebress" width="112" height="40"><img class="iso iso-light" src="../../common/brand/isotype.svg" alt="Ferrebress" width="34" height="34"><img class="iso iso-dark" src="../../common/brand/isotype-dark.svg" alt="Ferrebress" width="34" height="34">' +
      themeButton() +
      '<button class="btn btn-plain btn-icon sm collapse" data-menu-item data-menu-key="I" data-tip="Minimizar el menú" aria-label="Minimizar el menú">' + icon("panel-left-close", "icon") + "</button></div>" +
      PARTS.filter(partVisible).map(function (p) {
        var cnt = countHtml(partCount(p));
        return '<button class="nav-part' + (p.id === part.id ? " is-active" : "") + '" data-part-id="' + p.id + '" data-menu-item data-menu-key="' + p.key + '" data-tip="' + p.name + '">' +
          icon(p.icon, "icon") + '<span class="label">' + p.name + "</span>" + cnt + "</button>";
      }).join("") +
      // 00 · R4.1: en el menú, solo la luz; la tarjeta (el estado, el vínculo y lo que gasta) aparece al tocarla o sola si hay algo pendiente
      '<div class="sidebar-foot"><div class="status-card" hidden>' +
      '<button class="status-line" data-status="conn" data-menu-item data-menu-key="S"></button>' +
      '<button class="status-line" data-status="link" data-menu-item data-menu-key="E"></button></div>' +
      '<div class="foot-row"><button class="person" data-menu-item data-menu-key="P" data-tip="' + person.name + '"><span class="avatar">' + person.initials + '</span><span class="txt"><span class="name" style="display:block">' + person.name + '</span><span class="roles" style="display:block">' + person.roles.join(" · ") + "</span></span></button>" +
      '<button class="conn-light" data-menu-item data-menu-key="L" aria-expanded="false"><span class="dot"></span></button></div></div>';

    var main = h('<div class="main"></div>');
    var header = h('<header class="header"><div class="titles"></div><div class="actions"></div></header>');
    var crumb = body.dataset.crumb ? body.dataset.crumb.split("|") : null;
    $(".titles", header).innerHTML = (crumb ? '<div class="crumb"><a href="#" data-go="' + crumb[1] + '">' + crumb[0] + "</a>" + icon("chevron-right", "icon-s") + "</div>" : "") +
      '<h1 class="t-title" style="margin:0">' + (body.dataset.title || titleOf(screenId)) + "</h1>";
    // Sin permiso (02 · R7.7) la pantalla no se arma: tampoco se copian sus botones de cabecera
    var needed = body.dataset.perm, gone = !installed(SCREEN_EXT[screenId]), denied = gone || !!(needed && !can(needed));
    var tpl = $("#header-actions");
    if (tpl && !denied) $(".actions", header).appendChild(tpl.content.cloneNode(true));
    if (!denied && eyeAllowed()) $(".actions", header).insertAdjacentHTML("afterbegin", eyeButton("btn btn-plain btn-icon"));   // el ojo, arriba (00 · R1.13)
    main.appendChild(header);

    var tabs = tabsFor(part, body);
    if (tabs && tabs.filter(avail).length > 1) {
      var tabsEl = h('<nav class="tabs" role="tablist"></nav>');
      tabsEl.innerHTML = tabs.filter(avail).map(function (t) {
        return '<a class="tab' + (t.id === activeTab ? " is-active" : "") + '" role="tab" href="#" data-go="' + t.id + '">' + t.name + (countOf(t.id) ? " " + countHtml(countOf(t.id)) : "") + "</a>";
      }).join("") + '<span class="tab-ink"></span>';
      main.appendChild(tabsEl);
    }
    var screenEl = $("#screen");
    var section = h('<section class="screen screen-enter"></section>');
    if (screenEl) { if (screenEl.className) section.className += " " + screenEl.className; while (screenEl.firstChild) section.appendChild(screenEl.firstChild); screenEl.remove(); }
    main.appendChild(section);
    app.appendChild(side); app.appendChild(main);
    body.insertBefore(app, body.firstChild);

    layerRoot = h('<div class="layer-root"></div>'); body.appendChild(layerRoot);
    toastStack = h('<div class="toast-stack"></div>'); body.appendChild(toastStack);

    try { if (sessionStorage.getItem("fb-v15-collapsed") === "1") app.classList.add("is-collapsed"); } catch (e) { /* nada */ }
    wireFrame(app, part, tabs);
    paintStatus();
    placeInk();
    watchInk();
    paintThemeButton();
    decorate(document);
    // Sin permiso: la pantalla no se puede usar (02 · R7.7)
    if (gone) { goneScreen(section); return true; }
    if (denied) { noPermission(section, { screen: body.dataset.title || titleOf(screenId), permission: body.dataset.permName || permName(needed.split(",")[0]) }); return true; }
    return false;
  }

  /* 1.5: la tinta es una píldora detrás de la pestaña elegida (interruptor segmentado); al entrar se desliza
     desde la pestaña de antes. placeInk(true) solo la vuelve a medir, sin deslizar: cuando carga Kanit, cuando
     una pestaña suma un número (setCount) o cuando cambia el ancho de la tira (ResizeObserver, en buildFrame). */
  function placeInk(remeasure) {
    var a = $(".tab.is-active"), ink = $(".tab-ink");
    if (!a || !ink) return;
    var x = a.offsetLeft, w = a.offsetWidth, prev = null;
    if (remeasure) { ink.style.width = w + "px"; ink.style.transform = "translateX(" + x + "px)"; saveInk(x, w); return; }
    try { prev = JSON.parse(sessionStorage.getItem("fb-v15-ink") || "null"); } catch (e) { prev = null; }
    saveInk(x, w);
    if (prev && prev.part === document.body.dataset.part && prev.x !== x) {
      // de dónde viene: ancho y lugar de la pestaña de antes (solo transform y opacity para moverse; el ancho, sin animar)
      ink.style.transition = "none"; ink.style.width = w + "px"; ink.style.transform = "translateX(" + prev.x + "px)";
      requestAnimationFrame(function () { requestAnimationFrame(function () { ink.style.transition = ""; ink.style.transform = "translateX(" + x + "px)"; }); });
    } else { ink.style.width = w + "px"; ink.style.transform = "translateX(" + x + "px)"; }
  }
  function saveInk(x, w) { try { sessionStorage.setItem("fb-v15-ink", JSON.stringify({ part: document.body.dataset.part, x: x, w: w })); } catch (e) { /* nada */ } }
  function watchInk() {
    var tabs = $(".tabs"); if (!tabs) return;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeInk(true); });
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { placeInk(true); }); ro.observe(tabs); $$(".tab", tabs).forEach(function (t) { ro.observe(t); }); }
  }

  /* El sol y la luna (00 · R11.2): en el menú, también minimizado; el nombre dice a qué modo lleva */
  function themeButton() {
    return '<button class="theme-btn" data-menu-item data-menu-key="O" aria-pressed="false" aria-label="Modo oscuro" data-tip="Modo oscuro">' +
      '<span class="theme-ico sun">' + icon("sun", "icon") + '</span><span class="theme-ico moon">' + icon("moon", "icon") + "</span></button>";
  }
  function paintThemeButton() {
    var b = $(".theme-btn"); if (!b) return;
    var dark = window.FBTheme.get() === "dark", label = dark ? "Modo claro" : "Modo oscuro";
    b.setAttribute("aria-pressed", String(dark)); b.setAttribute("aria-label", label); b.dataset.tip = label; b.title = label;
  }
  document.addEventListener("themechange", function () { paintThemeButton(); var sel = $('.mock-states [data-g="theme"]'); if (sel) sel.value = themeValue(); });
  function themeValue() { return window.FBTheme.source() === "device" ? "device" : window.FBTheme.get(); }

  function wireFrame(app, part) {
    $$(".nav-part", app).forEach(function (b) {
      b.addEventListener("click", function () {
        var p = PARTS.filter(function (x) { return x.id === b.dataset.partId; })[0];
        if (p.id === "more") { openMore(b); return; }
        var first = p.tabs.filter(avail)[0];
        go(first.id);
      });
    });
    $(".collapse", app).addEventListener("click", function () {
      app.classList.toggle("is-collapsed");
      var c = app.classList.contains("is-collapsed");
      this.innerHTML = icon(c ? "panel-left-open" : "panel-left-close", "icon"); delete this.dataset.menuKeyPlaced; decorate(this.parentNode);
      this.dataset.tip = c ? "Agrandar el menú" : "Minimizar el menú";
      try { sessionStorage.setItem("fb-v15-collapsed", c ? "1" : "0"); } catch (e) { /* nada */ }
      setTimeout(function () { placeInk(true); }, 340);
    });
    $(".theme-btn", app).addEventListener("click", function () { window.FBTheme.toggle(); });
    $(".conn-light", app).addEventListener("click", function () { cardOpenByHand = !statusCardOpen(); paintStatus(); });
    document.addEventListener("mousedown", function (e) {   // abierta a mano, se cierra al tocar afuera
      if (!cardOpenByHand || e.target.closest(".sidebar-foot") || e.target.closest(".popover")) return;
      cardOpenByHand = false; paintStatus();
    });
    $('[data-status="conn"]', app).addEventListener("click", function () { openPending(this); });
    $('[data-status="link"]', app).addEventListener("click", function () { openLink(this); });
    $(".person", app).addEventListener("click", function () { openPerson(this); });
    // Globo con el nombre, con el menú minimizado (R1.6)
    var tip = h('<div class="tip"></div>'); document.body.appendChild(tip);
    function showTip(el) {
      if (!app.classList.contains("is-collapsed") || !el.dataset.tip) return;
      var r = el.getBoundingClientRect(); tip.textContent = el.dataset.tip; tip.style.left = (r.right + 10) + "px"; tip.style.top = (r.top + r.height / 2 - 14) + "px"; tip.classList.add("is-in");
    }
    $$("[data-tip]", app).forEach(function (el) {
      el.addEventListener("mouseenter", function () { showTip(el); });
      el.addEventListener("mouseleave", function () { tip.classList.remove("is-in"); });
    });
    FB.onMark = function (el) { tip.classList.remove("is-in"); if (el && el.closest && el.closest(".sidebar")) showTip(el); };
  }

  document.addEventListener("click", function (e) {
    var g = e.target.closest && e.target.closest("[data-go]");
    if (g) { e.preventDefault(); go(g.dataset.go); }
  });

  /* ---------------- Más (00 · R1.2) ---------------- */
  function openMore(anchor) {
    var more = PARTS.filter(function (p) { return p.id === "more"; })[0];
    var html = '<div class="menu-list" style="width:260px">' + more.options.filter(optionVisible).map(function (o) {
      return '<button class="menu-item' + (o.soon ? " is-disabled" : "") + '" ' + (o.soon ? 'aria-disabled="true"' : 'data-go="' + (o.tabs ? o.tabs.filter(avail)[0].id : o.id) + '" data-menu-key="' + o.key + '"') + ">" +
        icon(o.icon, "icon") + '<span class="grow">' + o.name + "</span>" + newDot(o) + (o.soon ? '<span class="soon">Pronto</span>' : "") + countHtml(optionCount(o)) + "</button>";
    }).join("") + "</div>";
    popover(anchor, html, { side: "right", menuKeys: true });
  }
  /* ---------------- La luz de conexión y lo pendiente (00 · R4; 15 · R10) ---------------- */
  var CONN = {
    online: { dot: "success", text: "En línea · todo enviado", pending: 0 },
    sending: { dot: "urgent", text: "Enviando…", pending: 2, spin: true },
    offline: { dot: "urgent", text: "Sin conexión · 2 por enviar", pending: 2 },
    red: { dot: "error", text: "Sin conexión · 3 por enviar", pending: 3, red: true },
    limit: { dot: "error", text: "Sin conexión · 3 por enviar", pending: 3, red: true, limit: true },   // 15 · R4.4: pasado el tope de horas
    nowork: { dot: "off", text: "Sin conexión · 0 por enviar", pending: 0 }
  };
  /* El texto de la luz en rojo (15 · R10.3) y el del tope (15 · R4.4), iguales en el celular */
  var RED_TEXT = "Hace 4 horas que hay cosas sin mandar: buscá internet";
  var LIMIT_TEXT = "Pasaron 24 horas sin conexión: para seguir hace falta internet";
  /* El vínculo (03 · R4.1): siempre el mismo dibujo, un teléfono de latas, con su color y un texto corto.
     El hilo dice el estado: tenso, «Directo»; con un nudo, «Por el servidor»; flojo, «Desconectado», «Esperando…» y
     «Sin internet» (que se distinguen por el color y el texto); cortado, «Sin vincular». */
  var LINK = {
    direct: { dot: "success", line: "taut", text: "Directo", sub: "Moto G54 del mostrador" },
    server: { dot: "urgent", line: "knot", text: "Por el servidor", sub: "Moto G54 del mostrador" },
    disconnected: { dot: "off", line: "slack", text: "Desconectado", sub: "Moto G54 del mostrador" },
    waiting: { dot: "urgent", line: "slack", text: "Esperando al celular", sub: "Moto G54 del mostrador" },
    nointernet: { dot: "error", line: "slack", text: "Sin internet", sub: "Moto G54 del mostrador" },
    none: { dot: "off", line: "cut", text: "Sin vincular", sub: "Vinculá el celular" }
  };
  function canPhone(id, cls) {
    var l = LINK[id] || LINK.direct;
    var line = { taut: '<path d="M9 9H27"/>', knot: '<path d="M9 9H27"/><circle cx="18" cy="9" r="2.2" fill="currentColor"/>',
      slack: '<path d="M9 9Q18 17 27 9"/>', cut: '<path d="M9 9Q11.5 12.5 14 13.5M27 9Q24.5 12.5 22 13.5"/>' }[l.line];
    return '<svg class="can-phone ' + l.dot + (cls ? " " + cls : "") + '" viewBox="0 0 36 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M2 4L9 6.5V11.5L2 14Z" fill="currentColor" fill-opacity=".22"/><path d="M34 4L27 6.5V11.5L34 14Z" fill="currentColor" fill-opacity=".22"/>' + line + "</svg>";
  }
  /* 00 · R4.1 y 03 · R4.6: la tarjeta aparece sola mientras hay algo pendiente (sin conexión, por enviar,
     enviando, en rojo, o el vínculo caído después de haberse usado en la sesión) y se cierra sola cuando ya no */
  var cardOpenByHand = false;
  function somethingPending() {
    return state.conn !== "online" || (state.used === "yes" && (state.link === "disconnected" || state.link === "waiting" || state.link === "nointernet"));
  }
  function statusCardOpen() { return cardOpenByHand || somethingPending(); }
  function paintStatus() {
    var c = CONN[state.conn] || CONN.online, l = LINK[state.link] || LINK.direct;
    var cl = $('[data-status="conn"]'), ll = $('[data-status="link"]');
    if (!cl) return;
    var card = $(".status-card"), light = $(".conn-light"), open = statusCardOpen();
    if (card.hidden === open) { card.hidden = !open; if (open) { card.classList.remove("card-in"); void card.offsetWidth; card.classList.add("card-in"); } }
    light.setAttribute("aria-expanded", String(open)); light.classList.toggle("is-open", open);
    light.innerHTML = (c.spin ? '<span class="spinner" style="width:12px;height:12px;border-width:2px;color:var(--urgent)"></span>' : '<span class="dot ' + c.dot + '"></span>') +
      '<span class="light-txt">' + c.text.split(" · ")[0] + "</span>" + icon(open ? "chevron-down" : "chevron-up", "icon-s");
    light.classList.toggle("is-red", !!c.red);
    light.dataset.tip = c.text; light.setAttribute("aria-label", "La conexión: " + c.text);
    delete light.dataset.menuKeyPlaced;
    cl.classList.toggle("is-red", !!c.red);
    cl.innerHTML = (c.spin ? '<span class="spinner" style="width:10px;height:10px;border-width:2px;color:var(--urgent)"></span>' : '<span class="dot ' + c.dot + (state.conn === "online" ? "" : "") + '"></span>') +
      '<span class="txt">' + c.text + (c.limit ? "<small style='color:inherit'>Pasó el tope de 24 horas</small>" : c.red ? "<small style='color:inherit'>Buscá internet</small>" : "") + "</span>";
    ll.innerHTML = canPhone(state.link) + '<span class="txt">' + l.text + "<small>" + l.sub + "</small>" + (state.link === "direct" || state.link === "server" ? '<small class="meter-kb">' + (state.link === "server" ? "1,8 KB/min" : "0,4 KB/min") + "</small>" : "") + "</span>";
    cl.dataset.tip = c.text; ll.dataset.tip = "Celular: " + l.text;
    ll.style.display = installed("mirror") ? "" : "none";   // 03 · R6: el vínculo es de la extensión «Espejo»
    delete cl.dataset.menuKeyPlaced; delete ll.dataset.menuKeyPlaced; decorate($(".sidebar-foot"));
  }
  function openPending(anchor) {
    var c = CONN[state.conn];
    var items = [["Venta $ 18.000 · Efectivo", "Hoy 10:42"], ["«No llevó» · 2 renglones", "Hoy 10:51"], ["Pago de cuenta · Ramón Quiroga", "Hoy 11:05"]].slice(0, c.pending);
    var html = '<div class="pad" style="width:340px;display:grid;gap:10px">' +
      '<div style="display:flex;align-items:center;gap:8px"><span class="dot ' + c.dot + '"></span><b>' + c.text + "</b></div>" +
      (c.limit ? '<div class="notice error">' + icon("wifi-off", "icon") + '<div class="grow">' + LIMIT_TEXT + '</div><button class="help-q" data-help="El tope lo fija Administración. Lo que ya hiciste sigue guardado y sale al volver internet; lo que estaba a medio hacer queda en su pantalla.">?</button></div>' :
        c.red ? '<div class="notice error">' + icon("triangle-alert", "icon") + '<div class="grow">' + RED_TEXT + '</div><button class="help-q" data-help="Las horas las fija Administración. Podés seguir trabajando: lo hecho queda guardado y sale al volver internet.">?</button></div>' : "") +
      (state.conn === "online" ? "" :
        state.conn === "nowork" ? '<div class="t-detail" style="display:flex;gap:8px;align-items:center">Sin «Trabajar sin conexión» <button class="help-q" data-help="Lo que no anda queda en gris hasta que vuelva internet. Podés avisar un error o salir.">?</button></div>' :
        '<div class="t-detail" style="display:flex;gap:8px;align-items:center">Lo tuyo, por enviar <button class="help-q" data-help="Sale solo cuando vuelve internet, en este orden. Lo que dejó otra persona en este dispositivo no se ve ni se manda con tu sesión.">?</button></div>' +
        '<div class="menu-list">' + items.map(function (it) { return '<div class="menu-item" style="cursor:default">' + icon("cloud-upload", "icon") + '<span class="grow">' + it[0] + '<span class="t-detail" style="display:block">' + it[1] + " · " + person.name + '</span></span><span class="pill">Sin mandar</span></div>'; }).join("") + "</div>") +
      "</div>";
    popover(anchor, html, { side: "right" });
  }
  function openLink(anchor, failed) {
    var l = LINK[state.link];
    var sentence = { direct: "El celular y esta computadora trabajan juntos y se hablan directo, por el Wi-Fi del local.",
      server: "Trabajan juntos, pero se hablan por el servidor: anda igual y gasta algo de datos.",
      disconnected: "Están vinculados, pero cada uno trabaja por su lado.",
      waiting: "El celular no tiene Ferrebress abierto. Abrilo y se vuelven a hablar solos.",
      nointernet: "Sin internet y sin Wi-Fi entre los dos: no se pueden encontrar. Se buscan solos al volver.",
      none: "Vinculá el celular para leer códigos con su cámara y ver lo mismo en los dos." }[state.link];
    // 03 · pantalla 1: si «Probar conexión directa» no pudo, el aviso reemplaza la frase de «Por el servidor»
    var said = failed && state.link === "server" ? '<div class="notice urgent" role="status">' + icon("triangle-alert", "icon") + '<div class="grow">No se pudo: la red sigue sin dejar la conexión directa.</div></div>' : '<div class="t-body">' + sentence + "</div>";
    var linked = state.link !== "none";
    var html = '<div class="pad" style="width:380px;display:grid;gap:12px">' +
      '<div style="display:flex;align-items:center;gap:10px">' + canPhone(state.link, "lg") + '<b style="font-size:16px">' + l.text + "</b></div>" + said +
      (linked ? '<dl class="facts"><dt>Con</dt><dd>Moto G54 del mostrador</dd><dt>Desde</dt><dd>Hoy 8:12</dd><dt>Dura</dt><dd>30 días sin usarse</dd></dl>' +
        '<div><div class="t-label" style="margin-bottom:6px">Hoy juntos 2 h 17 min · 92 % directo</div><div style="display:flex;height:10px;border-radius:99px;overflow:hidden;gap:2px"><b style="flex:62;background:var(--success)"></b><b style="flex:6;background:var(--urgent)"></b><b style="flex:10;background:var(--sunken-2)"></b><b style="flex:22;background:var(--success)"></b></div>' +
        '<div class="t-detail" style="margin-top:6px">Directo 2 h 6 min · Por el servidor 11 min · Separados 25 min</div></div>' : "") +
      '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
      '<button class="btn sm" data-key="V">' + icon("qr-code", "icon-s") + "Vincular el celular</button>" +
      (linked ? (state.link === "disconnected" ? '<button class="btn sm" data-key="R">Reconectar</button>' : '<button class="btn sm" data-key="D">Desconectar</button>') : "") +
      (state.link === "server" ? '<button class="btn sm" data-key="P">Probar conexión directa</button>' : "") +
      (linked ? '<button class="btn sm btn-danger" data-key="X">Desvincular</button>' : "") + "</div></div>";
    var p = popover(anchor, html, { side: "right" });
    $$(".btn", p.el).forEach(function (b) { b.addEventListener("click", function () {
      if (b.dataset.key === "P") {   // probar: sale bien o no, según el panel «Estados»
        busy(b, 1400, "Probando…", function () {
          if (state.probe === "ok") { p.close(); state.link = "direct"; saveState(); paintStatus(); emit(); toast("Ahora se hablan directo", { ok: true }); }
          else { p.close(); openLink(anchor, true); }
        });
        return;
      }
      if (b.dataset.key === "D") { p.close(); state.link = "disconnected"; saveState(); paintStatus(); emit(); toast("Desconectaste el celular: cada uno sigue por su lado", { icon: "unlink" }); return; }   // 03 · R5.1
      if (b.dataset.key === "R") { p.close(); state.link = "direct"; saveState(); paintStatus(); emit(); toast("Reconectaste el celular", { ok: true }); return; }   // 03 · R5.2
      p.close(); toast("En la maqueta, «" + b.textContent.replace(/\s*[A-Z]$/, "") + "» no hace nada más", { icon: "info" });
    }); });
  }
  /* ---------------- El menú de la persona (00 · R1.10) ---------------- */
  function openPerson(anchor) {
    var html = '<div style="width:280px"><div class="pad" style="display:flex;gap:12px;align-items:center"><span class="avatar">' + person.initials + '</span><div><b>' + person.name + '</b><div class="t-detail">Entró con Google · hoy 8:10</div></div></div>' +
      '<div class="pad" style="padding-top:0;display:flex;gap:6px;flex-wrap:wrap">' + person.roles.map(function (r) { return '<span class="pill pine">' + r + "</span>"; }).join("") + "</div>" +
      '<div class="menu-sep"></div><div class="menu-list">' +
      (installed("tickets") ? '<button class="menu-item" data-act="report" data-menu-key="A">' + icon("message-circle", "icon") + '<span class="grow">Avisar<span class="t-detail" style="display:block">Un error o una mejora</span></span></button>' : "") +   // 00 · R12.4
      '<button class="menu-item danger" data-act="exit" data-menu-key="S">' + icon("log-out", "icon") + '<span class="grow">Salir</span></button></div></div>';
    var p = popover(anchor, html, { side: "right", menuKeys: true });
    var rp = $('[data-act="report"]', p.el); if (rp) rp.addEventListener("click", function () { p.close(); newTicket(); });
    $('[data-act="exit"]', p.el).addEventListener("click", function () { p.close(); signOut(); });
  }
  /* Salir con cosas sin mandar (15 · pantalla 8) */
  function signOut() {
    var c = CONN[state.conn];
    if (!c.pending) { go("sign-in"); return; }
    var d = dialog({ size: "sm", icon: "cloud-upload", tone: "urgent", title: "Hay " + c.pending + " cosas sin mandar",
      body: '<p class="t-body" style="margin:0">Quedan guardadas en este dispositivo, cifradas, y salen solas la próxima vez que entres acá con internet. Si entra otra persona, no las ve ni las manda.</p>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Quedarme</button><button class="btn btn-primary" data-act="exit" data-key="S">' + icon("log-out", "icon-s") + "Salir igual</button>" });
    $('[data-act="exit"]', d.el).addEventListener("click", function () { d.close(); go("sign-in"); });
  }

  /* ---------------- Avisar (12 · pantalla 2), desde cualquier pantalla ---------------- */
  function newTicket(opts) {
    opts = opts || {};
    var body = h('<div style="display:grid;gap:16px">' +
      '<div class="segmented block" role="radiogroup"><button class="is-selected" data-type="bug">' + icon("bug", "icon-s") + 'Algo anda mal</button><button data-type="idea">' + icon("sparkles", "icon-s") + "Quiero una mejora</button></div>" +
      '<div class="field"><label for="tk-text">Contá qué pasó</label><textarea id="tk-text" class="textarea" placeholder="Por ejemplo: al cobrar con Débito no me dejó poner las cuotas"></textarea><div class="error-text" hidden>' + icon("circle-alert", "icon-s") + "Escribí qué pasó: es lo único que hace falta.</div></div>" +
      '<div class="field"><div class="label">La captura de la pantalla <span class="optional">ya tapada: sin datos personales ni lo privado</span></div>' +
      '<div style="display:flex;gap:12px;align-items:center"><div class="shot" style="width:168px;height:96px;border-radius:10px;border:1px solid var(--border);background:var(--background);display:grid;grid-template-columns:28px 1fr;overflow:hidden"><div style="background:var(--surface);border-right:1px solid var(--border)"></div><div style="padding:8px;display:grid;gap:5px;align-content:start"><b style="height:7px;width:50%;background:var(--sunken-2);border-radius:4px"></b><b style="height:16px;background:var(--surface);border-radius:4px"></b><b style="height:10px;background:var(--ink);opacity:.8;border-radius:3px;width:70%"></b><b style="height:10px;background:var(--ink);opacity:.8;border-radius:3px;width:40%"></b></div></div>' +
      '<div style="display:grid;gap:8px"><button class="btn sm btn-plain" data-act="drop-shot" data-key="Q">' + icon("trash-2", "icon-s") + 'Quitar</button><button class="btn sm btn-plain" data-act="steps" data-key="P">' + icon("list", "icon-s") + "Qué pasos van</button></div></div>" +
      '<ol class="steps-list t-detail" hidden style="margin:4px 0 0;padding-left:20px"><li>Vender · tocó «Cobrar»</li><li>Cobrar · eligió Débito</li><li>Cobrar · tocó «Crédito»</li></ol></div>' +
      '<div class="field"><div class="label">Fotos <span class="optional">si querés, hasta 3</span></div><div style="display:flex;gap:8px"><button class="btn sm" data-key="F">' + icon("image", "icon-s") + 'Elegir una foto</button><button class="btn sm" data-key="L">' + icon("smartphone", "icon-s") + "Pedírsela al celular</button></div></div>" +
      '<label class="check"><input type="checkbox" id="tk-blocks"> Me frena el trabajo</label></div>');
    var d = dialog({ size: "", title: "Avisar", subtitle: "Llega a quien atiende las mejoras y los errores. Te avisamos cuando cambie algo.", icon: "message-circle", body: body,
      foot: '<button class="btn btn-plain" data-act="discard" data-key="D">Descartar</button><span class="spacer"></span><button class="btn btn-plain" data-close>Cerrar</button><button class="btn btn-primary" data-act="send" data-key="M">' + icon("send", "icon-s") + "Mandar</button>",
      focus: "#tk-text" });
    $$("[data-type]", d.el).forEach(function (b) { b.addEventListener("click", function () { $$("[data-type]", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); $('[data-act="steps"]', d.el).hidden = b.dataset.type !== "bug"; }); });
    $('[data-act="drop-shot"]', d.el).addEventListener("click", function () { var s = $(".shot", d.el).parentNode.parentNode; s.classList.add("leave-row"); setTimeout(function () { s.remove(); }, 200); });
    $('[data-act="steps"]', d.el).addEventListener("click", function () { var l = $(".steps-list", d.el); l.hidden = !l.hidden; });
    $('[data-act="discard"]', d.el).addEventListener("click", function () { d.close(); toast("Descartaste el aviso"); });
    $('[data-act="send"]', d.el).addEventListener("click", function () {
      var ta = $("#tk-text", d.el);
      if (!ta.value.trim()) { ta.classList.add("is-invalid"); $(".error-text", d.el).hidden = false; ta.focus(); return; }
      d.close();
      if (state.conn === "online") toast("Mandaste el aviso N.º 128", { ok: true });
      else toast("Quedó guardado: sale solo cuando vuelva internet", { icon: "cloud-upload" });
    });
    return d;
  }
  /* ---------------- Algo salió mal (00 · R9) ---------------- */
  function somethingWrong() {
    var d = dialog({ size: "sm", icon: "triangle-alert", tone: "error", title: "Algo salió mal", dismissable: false,
      body: '<p class="t-body" style="margin:0">Lo que estabas haciendo sigue como estaba: podés seguir.</p><p class="quiet" style="margin:0">Código <b class="num">E-4F2A</b> · hoy 11:32</p>',
      foot: '<button class="help-q" data-help="Si avisás, va la captura de la pantalla ya tapada: sin datos personales de clientes y proveedores, ni costos, márgenes, ganancia, deuda con proveedores, cierres de caja ni saldos, aunque vos los veas, y los últimos pasos, sin lo que escribiste. «Seguir sin avisar» manda solo el código, la hora y la pantalla, sin decir quién fue." data-help-title="Qué se manda">?</button><span class="spacer"></span><button class="btn btn-plain" data-act="skip" data-key="S">Seguir sin avisar</button><button class="btn btn-primary" data-act="report" data-key="A">Avisar y seguir</button>' });
    $('[data-act="skip"]', d.el).addEventListener("click", function () { d.close(); });
    $('[data-act="report"]', d.el).addEventListener("click", function () { d.close(); toast("Avisaste el error E-4F2A", { ok: true }); });
  }
  /* Algo hecho sin conexión que no pasó (15 · pantalla 9) */
  /* «Reconectando…» (18 · R3.6; 00 · R4): el servidor se reinicia unos segundos por una instalación. Una
     franja arriba, con la espera; lo que se está haciendo no se pierde. FB.reconnecting(ms) la muestra. */
  function reconnecting(ms) {
    var old = document.querySelector(".fb-reconnect"); if (old) old.parentNode.removeChild(old);
    var el = h('<div class="fb-reconnect" role="status"><span class="spinner" style="width:14px;height:14px;border-width:2px"></span><span>Reconectando…</span></div>');
    if (!document.getElementById("fb-reconnect-css")) {
      var st = document.createElement("style"); st.id = "fb-reconnect-css";
      st.textContent = ".fb-reconnect{position:fixed;left:50%;top:14px;transform:translate(-50%,-8px);opacity:0;z-index:90;display:flex;gap:10px;align-items:center;padding:9px 16px;border-radius:999px;background:var(--float);color:var(--on-float);font:600 14px var(--font-display);box-shadow:var(--shadow-2);transition:transform var(--time) var(--ease),opacity var(--time) var(--ease)}.fb-reconnect.is-in{transform:translate(-50%,0);opacity:1}.ph-device .fb-reconnect{position:absolute;top:58px}@media (prefers-reduced-motion:reduce){.fb-reconnect{transition:none}}";
      document.head.appendChild(st);
    }
    (document.querySelector(".ph-device") || document.body).appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("is-in"); }); });
    setTimeout(function () { el.classList.remove("is-in"); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320); }, ms || 6000);
  }
  /* 15 · R10.4: el aviso de algo rechazado y, aparte, el de lo que fue a revisión («Hecho sin conexión») */
  function rejectedNotice() {
    var d = dialog({ size: "sm", icon: "circle-x", tone: "error", title: "Una venta que hiciste sin conexión no pasó", dismissable: false,
      body: '<dl class="facts"><dt>Qué fue</dt><dd>Venta de ayer 18:40 · $ 32.000</dd><dt>Por qué</dt><dd>La revisaron en «Hecho sin conexión» y la rechazaron.</dd><dt>Qué hizo el sistema</dt><dd>No cuenta en los números: lo que salió del stock se descontó y el dinero quedó como diferencia de caja.</dd></dl>',
      foot: '<span class="spacer"></span><button class="btn btn-primary" data-close data-key="E">Entendido</button>' });
    return d;
  }
  function reviewNotice() {
    var d = dialog({ size: "sm", icon: "hourglass", tone: "urgent", title: "Una venta que hiciste sin conexión quedó para revisar", dismissable: false,
      body: '<dl class="facts"><dt>Qué fue</dt><dd>Venta de ayer 18:40 · $ 32.000</dd><dt>Por qué</dt><dd>Sesión cortada: te cortaron las sesiones mientras no había conexión.</dd><dt>Qué pasa ahora</dt><dd>Quedó en «Hecho sin conexión», para que la revise quien tiene «Revisar las anomalías». Mientras tanto la ves «En revisión».</dd></dl>',
      foot: '<span class="spacer"></span><button class="btn btn-primary" data-close data-key="E">Entendido</button>' });
    return d;
  }
  /* La versión nueva (00 · R5) */
  function newVersion() {
    var el = h('<div class="toast" style="position:fixed;top:16px;right:16px;left:auto;bottom:auto;background:var(--surface);color:var(--ink);border:1px solid var(--border)">' + icon("sparkles", "icon") +
      '<span>Hay una versión nueva</span><button class="btn sm btn-primary" data-key="U" data-key-global>Actualizar</button><button class="close-x" aria-label="Cerrar">' + icon("x", "icon-s") + "</button></div>");
    document.body.appendChild(el); decorate(el);
    requestAnimationFrame(function () { el.classList.add("is-in"); });
    $(".close-x", el).addEventListener("click", function () { el.classList.remove("is-in"); setTimeout(function () { el.remove(); }, 260); });
    $(".btn", el).addEventListener("click", function () { location.reload(); });
  }
  function mustUpdate() {
    var el = h('<div class="blocker"><div class="card raised"><div class="head-icon" style="width:56px;height:56px;border-radius:16px;background:var(--action-soft);color:var(--action-text);display:grid;place-items:center">' + icon("refresh-cw", "icon-l") +
      '</div><div class="t-section" style="display:flex;gap:8px;align-items:center">Hay que actualizar para seguir <button class="help-q" data-help="El servidor ya no entiende esta versión. Actualizar tarda unos segundos y no se pierde nada.">?</button></div><button class="btn btn-primary lg" data-key="A">Actualizar</button></div></div>');
    document.body.appendChild(el); decorate(el);
    $(".btn-primary", el).addEventListener("click", function () { location.reload(); });
  }

  /* ---------------- Sin permiso (02 · R7.7) ---------------- */
  function noPermission(container, o) {
    // 1.5: a la vista, qué falta y las dos salidas; quién lo tiene y quién lo da, en un desplegable cerrado
    container.innerHTML = '<div class="card no-permission fade-in"><div class="door">' + icon("lock", "icon-xl") + '</div><div class="np-body">' +
      '<h2 class="t-section">No tenés permiso para ' + o.screen + "</h2>" +
      '<p class="t-body" style="margin:0">Falta «' + o.permission + "»" + (o.purpose ? ": " + o.purpose : "") + ".</p>" +
      '<div class="np-acts"><button class="btn btn-primary" data-go="sale" data-key="I">Ir a Vender</button><button class="btn" data-act="copy" data-key="C">' + icon("clipboard-copy", "icon-s") + "Copiar el pedido</button></div>" +
      // 02 · R8.5: sin «Usuarios completo», sin el desplegable de quién lo tiene y quién lo da
      (installed("users-full") ? '<details class="disclosure np-who"><summary>Te lo da Lucía Ferreyra</summary><div class="disclosure-body"><dl class="who"><div><dt>Lo tienen</dt><dd style="margin:0">Administrador (Lucía Ferreyra) · Encargado (Marcos Paz)</dd></div><div><dt>Te lo puede dar</dt><dd style="margin:0">Quien tiene «Administrar roles»: Lucía Ferreyra</dd></div><div><dt>Tus roles</dt><dd style="margin:0">' + person.roles.join(", ") + "</dd></div></dl></div></details>" : "") + "</div></div>";
    decorate(container);
    $('[data-act="copy"]', container).addEventListener("click", function () { toast("Copiaste el pedido: pegalo en un mensaje a quien te lo puede dar", { ok: true }); });
  }

  /* ---------------- El lector de códigos (03 · pantalla 2) ---------------- */
  function scanner(o) {
    o = o || {};
    var st = state.link;
    var visual = st === "none" ? '<div class="notice info">' + icon("smartphone", "icon") + '<div class="grow">El lector es la cámara del celular. Vinculalo una vez y escaneás desde acá.<div class="actions"><button class="btn sm" data-key="V">' + icon("qr-code", "icon-s") + "Vincular el celular</button></div></div></div>"
      : st === "disconnected" ? '<div class="notice urgent scan-off">' + icon("unlink", "icon") + '<div class="grow">Están desconectados: reconectá para usar el celular<div class="actions"><button class="btn sm" data-act="reconnect">' + icon("link", "icon-s") + "Reconectar</button></div></div></div>"
      : st === "waiting" ? '<div class="notice urgent">' + icon("smartphone", "icon") + '<div class="grow">Abrí Ferrebress en el celular y apuntá al código.</div></div>'
      : '<div style="display:flex;gap:16px;align-items:center;padding:14px;border-radius:14px;background:var(--pine);color:var(--on-pine)"><div style="position:relative;width:56px;height:56px;border-radius:14px;background:rgba(255,255,255,.12);display:grid;place-items:center">' + icon("scan-barcode", "icon-l") +
        '<span class="scan-line" style="position:absolute;left:10px;right:10px;height:2px;background:var(--action);top:28px;border-radius:2px;animation:scan 1.4s var(--ease) infinite alternate"></span></div><div><b style="font-size:16px">Leyendo con el celular…</b><div style="opacity:.8;font-size:14px">' +
        (o.continuous ? "Cada código que lea va a la venta. Sigue leyendo hasta que cierres." : "Apuntá la cámara del Moto G54 al código.") + "</div></div></div>";
    var body = h('<div style="display:grid;gap:14px">' + visual +
      '<div class="field"><label for="sc-code">O tipeá el código</label><div class="search"><span>' + icon("scan-barcode", "icon") + '</span><input id="sc-code" inputmode="numeric" placeholder="7791234567890" autocomplete="off"><span class="hint">Enter</span></div><div class="error-text" hidden></div></div>' +
      (o.continuous ? '<div class="scan-log t-detail" aria-live="polite"></div>' : "") + "</div>");
    if (!document.getElementById("kf-scan")) document.head.appendChild(h('<style id="kf-scan">@keyframes scan{from{transform:translateY(-14px)}to{transform:translateY(14px)}}</style>'));
    var d = dialog({ size: "sm", icon: "scan-barcode", title: "Escanear", subtitle: o.continuous ? "Lee uno tras otro, de corrido" : "Lee un código y se cierra", body: body,
      foot: '<span class="spacer"></span><button class="btn" data-close>Cerrar <span class="hint">Esc</span></button>', onClose: o.onClose });
    var input = $("#sc-code", d.el);
    input.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return; e.preventDefault();
      var v = input.value.trim(); if (!v) return;
      input.value = "";
      if (o.onCode) {
        var res = o.onCode(v);
        if (o.continuous) { var log = $(".scan-log", d.el); if (log && res) { log.innerHTML = icon("circle-check", "icon-s") + " " + res; log.classList.remove("fade-in"); void log.offsetWidth; log.classList.add("fade-in"); } }
      }
      if (!o.continuous) d.close();
    });
    var v = $('[data-key="V"]', d.el); if (v) v.addEventListener("click", function () { toast("En la maqueta, vincular abre el código del capítulo 03", { icon: "info" }); });
    // 03 · R9.6, E56: desconectados (R5.1), «Reconectar» (R5.2) los vuelve a conectar y el celular recibe el pedido
    var rs = $('[data-act="reconnect"]', d.el);
    if (rs) rs.addEventListener("click", function () {
      state.link = "direct"; saveState(); paintStatus(); emit();
      var box = $(".scan-off", d.el), live = h('<div class="fade-in" style="display:flex;gap:16px;align-items:center;padding:14px;border-radius:14px;background:var(--pine);color:var(--on-pine)"><div style="position:relative;width:56px;height:56px;border-radius:14px;background:rgba(255,255,255,.12);display:grid;place-items:center">' + icon("scan-barcode", "icon-l") +
        '<span class="scan-line" style="position:absolute;left:10px;right:10px;height:2px;background:var(--action);top:28px;border-radius:2px;animation:scan 1.4s var(--ease) infinite alternate"></span></div><div><b style="font-size:16px">Leyendo con el celular…</b><div style="opacity:.8;font-size:14px">' +
        (o.continuous ? "Cada código que lea va a la venta. Sigue leyendo hasta que cierres." : "Apuntá la cámara del Moto G54 al código.") + "</div></div></div>");
      box.parentNode.replaceChild(live, box);
      toast("Reconectaste el celular: abre la cámara", { ok: true });
      input.focus();
    });
    return d;
  }

  /* ---------------- Buscar con una foto (07 · R15; 10 · R2.16) ----------------
     En la computadora, la foto la saca el celular vinculado, como los códigos del lector. Sin celular vinculado,
     la cámara se ve igual, con «Vinculá el celular», y al tocarla ofrece vincularlo (07 · R15.1). Pide «Duplicados
     e historia» e «IA» (07 · R17.2, R17.3): sin las dos, no está. La pantalla pone
     <span data-photo-slot="#id-de-la-caja" data-photo-words="palabras"></span> al lado de su caja de búsqueda; el
     marco pone el botón, lo repinta al cambiar la conexión o el vínculo, y escribe las palabras en la caja
     (con un evento «input», así la pantalla busca como con cualquier búsqueda). Tipear cancela la espera (R15.3). */
  function photoOk() { return installed("duplicates-history") && installed("ai"); }
  function photoMode() { var q = null; try { q = new URLSearchParams(location.search).get("photosearch"); } catch (e) { q = null; } return q || ss("fb-v15-photosearch", "on"); }
  function photoResult() { return ss("fb-v15-photosearch-res", "ok"); }
  function photoWhy() {
    if (FB.offline()) return "Sin conexión: buscá tipeando";
    return { off: "La IA está apagada: buscá tipeando", nokey: "Falta la clave de la IA: buscá tipeando", limit: "Se llegó al tope de la IA de este mes: buscá tipeando" }[photoMode()] || "";
  }
  function paintPhotoSlots() {
    $$("[data-photo-slot]").forEach(function (slot) {
      if (!photoOk()) { slot.innerHTML = ""; return; }
      var why = photoWhy(), none = state.link === "none";
      var label = why ? "Buscar con una foto: " + why.split(":")[0].replace(/^[A-Z]/, function (c) { return c.toLowerCase(); }) : none ? "Buscar con una foto: vinculá el celular" : "Buscar con una foto";
      slot.innerHTML = '<button type="button" class="btn btn-soft photo-search' + (why ? " is-off" : "") + '" data-offline="works" aria-label="' + label + '" data-tip="' + label + '" title="' + label + '"' + (why ? ' aria-disabled="true" style="opacity:.45"' : "") + ">" +
        icon("camera", "icon") + (none && !why ? '<span style="font-size:13px">Vinculá el celular</span>' : "") + "</button>";
    });
  }
  function photoWait(input, words) {
    var lab = input.closest(".search") || input.parentNode, was = input.placeholder;
    input.value = ""; input.dispatchEvent(new Event("input", { bubbles: true }));
    input.placeholder = "Claude está mirando la foto…";
    var sp = h('<span class="spinner" style="width:16px;height:16px;border-width:2px;color:var(--pine);flex:none"></span>'); lab.insertBefore(sp, input);
    var t, cancel = function () { clearTimeout(t); if (sp.parentNode) sp.parentNode.removeChild(sp); input.placeholder = was; input.removeEventListener("input", onType); };
    function onType() { cancel(); }
    setTimeout(function () { input.addEventListener("input", onType); }, 0);
    input.focus();
    t = setTimeout(function () {
      cancel();
      if (photoResult() === "unknown") { toast("No pude reconocerla: escribí qué es", { icon: "camera" }); input.focus(); return; }
      input.value = words; input.dispatchEvent(new Event("input", { bubbles: true })); input.focus();
    }, 1800);
  }
  function photoSearch(slot) {
    var input = document.querySelector(slot.dataset.photoSlot); if (!input) return;
    var why = photoWhy();
    if (why) { toast(why, { icon: FB.offline() ? "wifi-off" : "sparkles" }); return; }
    var st = state.link;
    if (st === "none") {
      var v = dialog({ size: "sm", icon: "smartphone", title: "Vinculá el celular", subtitle: "La foto la saca su cámara",
        body: '<p class="t-body" style="margin:0">Vinculalo una vez y le sacás la foto a la pieza desde el mostrador. <button class="help-q" data-help="Como el lector de códigos: el celular vinculado saca la foto, Claude la describe y las palabras quedan en la búsqueda. La foto no se guarda." data-help-title="Buscar con una foto">?</button></p>',
        foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Ahora no</button><button class="btn btn-primary" data-act="link">' + icon("qr-code", "icon-s") + "Vincular el celular</button>" });
      $('[data-act="link"]', v.el).addEventListener("click", function () { v.close(); toast("En la maqueta, vincular abre el código del capítulo 03", { icon: "info" }); });
      return;
    }
    var waiting = st === "waiting" || st === "disconnected" || st === "nointernet";
    var body = st === "disconnected" ? '<div class="notice urgent">' + icon("unlink", "icon") + '<div class="grow">Están desconectados: reconectá para usar el celular<div class="actions"><button class="btn sm" data-act="reconnect">' + icon("link", "icon-s") + "Reconectar</button></div></div></div>"
      : waiting ? '<div class="notice urgent">' + icon("smartphone", "icon") + '<div class="grow">Abrí Ferrebress en el celular para sacar la foto.</div></div>'
      : '<div style="display:flex;gap:16px;align-items:center;padding:14px;border-radius:14px;background:var(--pine);color:var(--on-pine)"><div style="width:56px;height:56px;border-radius:14px;background:rgba(255,255,255,.12);display:grid;place-items:center">' + icon("camera", "icon-l") +
        '</div><div><b style="font-size:16px">Sacale la foto con el celular</b><div style="opacity:.8;font-size:14px">Apuntá la cámara del Moto G54 a la pieza.</div></div></div>';
    var d = dialog({ size: "sm", icon: "camera", title: "Buscar con una foto", body: body,
      foot: '<span class="spacer"></span><button class="btn" data-close>Cancelar <span class="hint">Esc</span></button>' });
    if (st === "disconnected") { $('[data-act="reconnect"]', d.el).addEventListener("click", function () { state.link = "direct"; saveState(); paintStatus(); emit(); d.close(); toast("Reconectaste el celular", { ok: true }); photoSearch(slot); }); return; }   // 03 · R10.6
    if (waiting) return;
    var timer = setTimeout(function () { d.close("ok"); photoWait(input, slot.dataset.photoWords || "martillo carpintero"); }, 2200);
    var c = $("[data-close]", d.el); if (c) c.addEventListener("click", function () { clearTimeout(timer); });
    d.el.addEventListener("keydown", function (e) { if (e.key === "Escape") clearTimeout(timer); });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest(".photo-search"); if (!b) return; var slot = b.closest("[data-photo-slot]"); if (slot) { e.preventDefault(); photoSearch(slot); } });
  var PHOTO_STATES = [
    { id: "photosearch", label: "Buscar con una foto", value: function () { return photoMode(); },
      options: [["on", "Anda (la foto la saca el celular vinculado)"], ["off", "La IA está apagada en Administración"], ["nokey", "Sin clave de la IA"], ["limit", "Se llegó al tope de la IA"]],
      onChange: function (v) { ssSet("fb-v15-photosearch", v); var u = new URL(location.href); u.searchParams.delete("photosearch"); location.href = u.toString(); } },
    { id: "photosearch-res", label: "La foto, al mirarla Claude", value: function () { return photoResult(); },
      options: [["ok", "La reconoce: las palabras van a la búsqueda"], ["unknown", "«No pude reconocerla: escribí qué es»"]],
      onChange: function (v) { ssSet("fb-v15-photosearch-res", v); } }
  ];

  /* ---------------- Los estados de la maqueta ---------------- */
  var extraStates = [];
  function addState(o) { extraStates.push(o); }
  function statesPanel() {
    /* Su hoja va aparte del kit, que la aplicación toma tal cual: la pastilla no es parte del diseño */
    var own = document.querySelector("script[src$=\"/frame.js\"]"), sheet = document.createElement("link");
    sheet.rel = "stylesheet"; sheet.href = (own ? own.src.replace(/[^\/]*$/, "") : "") + "mock-states.css"; document.head.appendChild(sheet);
    var tab = h('<button class="mock-states-tab" title="Estados de la maqueta">Estados</button>');
    document.body.appendChild(tab);
    tab.addEventListener("click", function () {
      var old = $(".mock-states"); if (old) { old.remove(); return; }
      var groups = [
        { id: "persona", label: "Quién entró", options: [["admin", "Administrador · puede todo"], ["seller", "Vendedor · solo «Vender»"], ["buyer", "Compras · la deuda, sin «Cómo va el negocio»"]] },
        { id: "conn", label: "Conexión", options: [["online", "En línea · todo enviado"], ["sending", "Enviando…"], ["offline", "Sin conexión · trabaja sin conexión"], ["red", "Sin mandar hace 4 horas (rojo)"], ["limit", "Pasaron 24 horas sin conexión (tope)"], ["nowork", "Sin conexión · sin «Trabajar sin conexión»"]] },
        { id: "link", label: "El celular", options: [["direct", "Directo"], ["server", "Por el servidor"], ["disconnected", "Desconectado"], ["waiting", "Esperando al celular"], ["nointernet", "Sin internet"], ["none", "Sin vincular"]] },
        { id: "probe", label: "Al probar la conexión directa", options: [["fail", "No se pudo"], ["ok", "Anda"]] },
        { id: "used", label: "El vínculo, en esta sesión", options: [["yes", "Ya se usó (si se cae, la tarjeta se abre sola)"], ["no", "No se usó todavía"]] },
        { id: "notice", label: "Avisos del marco", options: [["none", "Ninguno"], ["new-version", "Hay una versión nueva"], ["must-update", "Hay que actualizar"], ["something-wrong", "Algo salió mal"], ["rejected", "Algo sin conexión no pasó"], ["review", "Algo sin conexión quedó para revisar"], ["reconnecting", "Reconectando… (se reinicia el servidor)"]] },
        { id: "env", label: "Ambiente", options: [["prod", "Producción"], ["test", "Ambiente de prueba"]] },
        { id: "theme", label: "Modo", value: themeValue, options: [["device", "Como el dispositivo"], ["light", "Claro"], ["dark", "Oscuro"]], onChange: function (v) { window.FBTheme.set(v); } },
        { id: "palette", label: "Paleta", value: function () { return window.FBPalette.get(); }, options: window.FBPalette.list, onChange: function (v) { window.FBPalette.set(v); } },
        EXT_STATE, EXT_REQ_STATE, EXT_NEW_STATE, EYE_STATE, KEYS_STATE
      ].concat(extraStates);
      var p = h('<div class="mock-states"><h4>Estados de la maqueta <button aria-label="Cerrar">×</button></h4></div>');
      groups.forEach(function (g) {
        var cur = g.value !== undefined ? (typeof g.value === "function" ? g.value() : g.value) : state[g.id];
        p.insertAdjacentHTML("beforeend", "<label>" + g.label + '</label><select data-g="' + g.id + '">' + g.options.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cur ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>");
      });
      p.insertAdjacentHTML("beforeend", "<p>No es parte del diseño: sirve para ver cada estado sin servidor.</p>");
      document.body.appendChild(p);
      $("h4 button", p).addEventListener("click", function () { p.remove(); });
      $$("select", p).forEach(function (s) {
        s.addEventListener("change", function () {
          var g = groups.filter(function (x) { return x.id === s.dataset.g; })[0];
          if (g.onChange) { g.onChange(s.value); return; }
          state[g.id] = s.value; saveState();
          if (g.id === "notice") { applyNotice(); return; }
          if (g.id === "persona") { location.reload(); return; }
          applyEnv(); paintStatus(); applyConn(); emit();
        });
      });
    });
  }
  function applyNotice() {
    if (state.notice === "new-version") newVersion();
    else if (state.notice === "must-update") mustUpdate();
    else if (state.notice === "something-wrong") somethingWrong();
    else if (state.notice === "rejected") rejectedNotice();
    else if (state.notice === "review") reviewNotice();
    else if (state.notice === "reconnecting") reconnecting();
  }
  function applyEnv() {
    var f = $(".test-frame");
    if (state.env === "test" && !f) document.body.appendChild(h('<div class="test-frame"><span>Ambiente de prueba · nada de esto es real</span></div>'));
    if (state.env !== "test" && f) f.remove();
  }
  /* Sin conexión: la pantalla que no anda se pone gris (00 · R4.4, R4.5).
     data-offline="works" en <body>: la pantalla anda sin conexión. En un botón (o en lo que lo envuelve): ese
     botón sigue andando aunque la pantalla se ponga gris (por ejemplo, «Bajar» un proceso, 17 · R1.5).
     Pasado el tope de horas (15 · R4.4) se pone gris también lo que andaba sin conexión. */
  function dimTree(root, dim) {
    if (!root) return;
    if (!dim || !root.querySelector('[data-offline="works"]')) { if (dim) { root.classList.add("is-offline-dim"); root.dataset.frameDim = "1"; } return; }
    Array.prototype.forEach.call(root.children, function (ch) { if (ch.getAttribute("data-offline") !== "works") dimTree(ch, dim); });
  }
  function applyConn() {
    var section = $(".screen"), banner = $(".offline-banner.frame-owned");
    if (banner) banner.remove();
    $$("[data-frame-dim]").forEach(function (el) { el.classList.remove("is-offline-dim"); delete el.dataset.frameDim; });
    var off = FB.offline(), limit = state.conn === "limit";
    var works = document.body.dataset.offline === "works" && state.conn !== "nowork" && !limit;
    var dim = off && !works;
    // Solo lo que no anda (00 · R4.4): la pantalla y sus botones. Las pestañas y el menú siguen: llevan a
    // otras pantallas, que pueden andar sin conexión (Mis avisos manda avisos, Vender vende).
    dimTree(section, dim);
    $$(".header .actions").forEach(function (el) { dimTree(el, dim); });
    if (dim) {
      var b = h('<div class="offline-banner frame-owned fade-in' + (limit ? " red" : "") + '">' + icon(limit ? "triangle-alert" : "wifi-off", "icon") + '<span class="grow">' +
        (limit ? LIMIT_TEXT + "." : "Sin conexión · lo que ves es de las 11:32 y no se puede cambiar. Podés avisar un error o salir.") +
        '</span><button class="btn sm" data-key="R" data-key-global>' + icon("refresh-cw", "icon-s") + "Reintentar</button></div>");
      section.parentNode.insertBefore(b, section);
      decorate(b);
      $(".btn", b).addEventListener("click", function () { var btn = this; busy(btn, 1400, "Buscando internet…", function () { toast("Todavía no hay conexión", { icon: "wifi-off" }); }); });
    }
  }

  /* ---------------- Las preferencias de Configuración (04 · R2), en toda la aplicación ----------------
     Configuración las guarda por persona en este navegador. Animaciones: apagadas, todo aparece en el
     acto (body.motion-off). La hora: con «12 horas», cada «14:30» que se ve pasa a «2:30 p. m.». */
  function prefs() {
    var p = { motion: true, hour: "24" };
    try { Object.assign(p, JSON.parse(localStorage.getItem("fb-v15-prefs-" + state.persona) || "{}")); } catch (e) { /* sin almacenamiento */ }
    return p;
  }
  function fmtTime(t) {
    if (prefs().hour !== "12") return t;
    var m = /^(\d{1,2}):(\d{2})$/.exec(t); if (!m) return t;
    var hh = +m[1]; return (hh % 12 || 12) + ":" + m[2] + (hh < 12 ? " a. m." : " p. m.");
  }
  var TIME_RE = /\b([01]?\d|2[0-3]):([0-5]\d)\b(?!\s?[ap]\.\s?m\.)(?!:\d)/g;
  function applyHour(root) {
    if (prefs().hour !== "12" || document.body.dataset.screen === "device-settings") return;
    var w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentNode; if (!p || p.closest("script,style,textarea,input,.key,.mock-states,[data-no-time]")) return NodeFilter.FILTER_REJECT;
      TIME_RE.lastIndex = 0; return TIME_RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; } });
    var list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(function (n) { n.nodeValue = n.nodeValue.replace(TIME_RE, function (x, hh, mm) { return fmtTime(+hh + ":" + mm); }); });
  }
  function applyPrefs() {
    var p = prefs(), reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.body.dataset.screen !== "device-settings") document.body.classList.toggle("motion-off", !p.motion && !reduce);
    applyHour(document.body);
  }

  /* ---------------- 1.5 · La ayuda («?») ----------------
     Lo complementario (el porqué, cómo funciona) no se escribe en la pantalla: va detrás de un «?»,
     cerca de lo que explica. <button class="help-q" data-help="Texto." data-help-title="Título">?</button>
     (data-help="#id" toma el contenido de ese <template>), o FB.help(ancla, {title, body}). */
  function help(anchor, o) {
    var open = stack.filter(function (l) { return l.kind === "popover" && l.anchor === anchor; })[0];
    if (open) { open.close(); return null; }
    var html = '<div class="help-pop">' + (o.title ? '<div class="help-title">' + icon("circle-help", "icon-s") + esc(o.title) + "</div>" : "") + '<div class="help-body">' + o.body + "</div></div>";
    anchor.classList.add("is-open");
    return popover(anchor, html, { width: o.width || 300, onClose: function () { anchor.classList.remove("is-open"); } });
  }
  // {{con teclas}} o {{con teclas||con el mouse}}: la parte de las teclas va solo con «Atajos de teclado» (18; 21 · R1.3)
  function keyParts(html) {
    return String(html).replace(/\{\{([\s\S]*?)\}\}/g, function (m, inner) {
      var parts = inner.split("||");
      return '<span class="key-only">' + parts[0] + "</span>" + (parts.length > 1 ? '<span class="mouse-only">' + parts[1] + "</span>" : "");
    });
  }
  function helpBody(v) { if (v && v.charAt(0) === "#") { var t = document.querySelector(v); return t ? keyParts(t.innerHTML) : ""; } return keyParts(esc(v || "")); }
  document.addEventListener("mousedown", function (e) { var q = e.target.closest && e.target.closest("[data-help]"); if (q) e.stopPropagation(); }, true);
  document.addEventListener("click", function (e) {
    var q = e.target.closest && e.target.closest("[data-help]"); if (!q) return;
    e.preventDefault(); e.stopPropagation();
    closePopoversExcept(q);
    help(q, { title: q.dataset.helpTitle, body: helpBody(q.dataset.help), width: +q.dataset.helpWidth || 0 });
  });
  function closePopoversExcept(anchor) { stack.slice().forEach(function (l) { if (l.kind === "popover" && l.anchor !== anchor && !l.el.contains(anchor)) l.close(); }); }

  /* «Próximamente» (desktop/soon/): la pantalla toma el título, la parte y la pestaña del id pedido */
  function soonSetup() {
    var b = document.body; if (b.dataset.screen !== "soon") return;
    var q = new URLSearchParams(location.search), id = q.get("id") || "", where = locate(id);
    b.dataset.soonId = id;
    b.dataset.part = where ? where.part : (q.get("part") || "sell");
    if (where && where.option) b.dataset.option = where.option;
    b.dataset.tab = id; b.dataset.title = titleOf(id) === id ? "Próximamente" : titleOf(id);
    document.title = b.dataset.title + " · Próximamente · Ferrebress 1.5";
  }

  /* Las marcas de lo hecho sin conexión, iguales en toda la aplicación (15 · R10.2, R10.5; 13 · R11.2):
     FB.unsentPill() «Sin mandar», lo propio que todavía no salió; FB.reviewPill() «En revisión», lo que espera que lo
     acepten o lo rechacen (sin poder cambiarlo: quien lo usa apaga sus acciones). */
  function unsentPill(sm) { return '<span class="pill outline' + (sm ? " sm" : "") + ' unsent">' + icon("cloud-upload", "icon-s") + "Sin mandar</span>"; }
  function reviewPill(sm) { return '<span class="pill urgent' + (sm ? " sm" : "") + ' in-review">' + icon("hourglass", "icon-s") + "En revisión</span>"; }

  /* ---------------- Arranque ---------------- */
  var FB = window.FB = {
    $: $, $$: $$, h: h, esc: esc, icon: icon, money: money, moneyHtml: moneyHtml, qty: qty, thousands: thousands,
    state: state, setLink: function (v) { state.link = v; saveState(); paintStatus(); emit(); }, can: can, on: function (fn) { listeners.push(fn); }, go: go, titleOf: titleOf,
    dialog: dialog, drawer: drawer, popover: popover, closePopovers: closePopovers, toast: toast, explain: explain, busy: busy,
    dots: openDots, screenDots: function (fn) { extraDots.screen = fn; queueDots(); }, cardDots: function (card, fn) { card._dots = fn; queueDots(); }, refreshDots: queueDots,
    list: registerList, mark: setMark, clearMark: clearMark, marked: function () { return mark.el; }, top: topLayer,
    decorate: decorate, addState: addState, newTicket: newTicket, somethingWrong: somethingWrong, noPermission: noPermission,
    scanner: scanner, signOut: signOut, person: function () { return PEOPLE[state.persona]; }, PARTS: PARTS,
    offline: function () { return state.conn === "offline" || state.conn === "red" || state.conn === "limit" || state.conn === "nowork"; },
    limit: function () { return state.conn === "limit"; },
    onKey: null, onMark: null,
    setCount: setCount, count: countOf, permName: permName, PERMISSIONS: PERM, prefs: prefs, time: fmtTime,
    help: help, locate: locate, placeInk: function () { placeInk(true); },
    unsentPill: unsentPill, reviewPill: reviewPill, reconnecting: reconnecting,
    eye: { closed: eyeClosed, toggle: toggleEye, allowed: eyeAllowed }, ext: { ids: EXT_IDS, installed: installed, reqs: extReqs, setReqs: function (v) { ssSet("fb-v15-ext-reqs", v); }, seen: function () { ssSet("fb-v15-ext-seen", "yes"); $$(".new-dot").forEach(function (d) { d.parentNode.removeChild(d); }); }, list: function () { return extSet.slice(); }, save: extSave, ofScreen: function (id) { return SCREEN_EXT[id] || null; } }
  };
  loadState();
  /* El favicon y el ícono de la aplicación: la F de cintas; la simplificada, para los 16 px */
  (function () {
    if (document.querySelector('link[rel="icon"]')) return;
    [["icon", "isotype-small.svg"], ["apple-touch-icon", "isotype.svg"]].forEach(function (l) { var k = document.createElement("link"); k.rel = l[0]; k.href = "../../common/brand/" + l[1]; if (l[0] === "icon") k.type = "image/svg+xml"; document.head.appendChild(k); });
  })();
  function start() {
    if (document.body.dataset.frame === "none") { layerRoot = h('<div class="layer-root"></div>'); document.body.appendChild(layerRoot); toastStack = h('<div class="toast-stack"></div>'); document.body.appendChild(toastStack); person = PEOPLE[state.persona]; decorate(document); if (document.body.dataset.states === "on") { statesPanel(); document.dispatchEvent(new CustomEvent("fb:ready")); } return; }
    soonSetup();
    var denied = buildFrame();
    applyEnv(); applyConn(); statesPanel();
    var hour12 = prefs().hour === "12";
    new MutationObserver(function () { queueMask(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    new MutationObserver(function (muts) { var any = false; muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { any = true; decorate(n.parentNode || n); if (hour12) applyHour(n); } }); }); if (any) queueDots(); }).observe(document.body, { childList: true, subtree: true });
    // Sin permiso, la pantalla no se arma: solo queda el aviso del marco (fb:ready no sale).
    FB.denied = denied;
    if ($("[data-photo-slot]")) { paintPhotoSlots(); FB.on(paintPhotoSlots); if (photoOk()) PHOTO_STATES.forEach(addState); }
    if (!denied) { if (FB.ready) FB.ready(); document.dispatchEvent(new CustomEvent("fb:ready")); }
    // Lo que la pantalla armó al arrancar también se pone gris (o sigue andando, con data-offline="works")
    applyConn(); FB.on(function () { applyConn(); });
    queueDots();
    queueMask();
    applyPrefs();
    setTimeout(applyNotice, 400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
