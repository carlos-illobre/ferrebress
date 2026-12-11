/* =========================================================================
   Ferrebress · maqueta versión 1.5 · el marco del celular y las piezas que se mueven
   Una pantalla del celular carga phone.css, icons.js, ../ready.js y este archivo
   (siempre el último), y declara en <body> qué es (data-screen, data-part…), como
   en la computadora. El marco arma el título, el vínculo y la luz, las pestañas,
   la barra de la acción principal y el menú de abajo de 00 · R1.2; las capas (hoja,
   página, tostada, cámara) y los estados de la maqueta.
   Las mismas personas, los mismos permisos y los mismos números que frame.js: si
   allá cambian, se cambian acá. Cómo se usa: ../design-notes.md, «El celular».
   ========================================================================= */
(function () {
  "use strict";
  // Si un fundido corta a otro (el modo y la paleta a la vez, «Volver a como viene»), el primero se salta sin error
  function quiet(t) { if (t) { [t.ready, t.finished, t.updateCallbackDone].forEach(function (p) { if (p && p.catch) p.catch(function () {}); }); } return t; }


  /* Íconos que el kit de la computadora no tiene (Lucide 0.460, ISC) */
  var EXTRA_ICONS = {
    "circle": "<circle cx=\"12\" cy=\"12\" r=\"10\" />",
    "clipboard-plus": "<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /> <path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /> <path d=\"M9 14h6\" /> <path d=\"M12 17v-6\" />",
    "hash": "<line x1=\"4\" x2=\"20\" y1=\"9\" y2=\"9\" /> <line x1=\"4\" x2=\"20\" y1=\"15\" y2=\"15\" /> <line x1=\"10\" x2=\"8\" y1=\"3\" y2=\"21\" /> <line x1=\"16\" x2=\"14\" y1=\"3\" y2=\"21\" />",
    "package-search": "<path d=\"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14\" /> <path d=\"m7.5 4.27 9 5.15\" /> <polyline points=\"3.29 7 12 12 20.71 7\" /> <line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"12\" /> <circle cx=\"18.5\" cy=\"15.5\" r=\"2.5\" /> <path d=\"M20.27 17.27 22 19\" />",
    "replace": "<path d=\"M14 4a1 1 0 0 1 1-1\" /> <path d=\"M15 10a1 1 0 0 1-1-1\" /> <path d=\"M21 4a1 1 0 0 0-1-1\" /> <path d=\"M21 9a1 1 0 0 1-1 1\" /> <path d=\"m3 7 3 3 3-3\" /> <path d=\"M6 10V5a2 2 0 0 1 2-2h2\" /> <rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\" />",
    "barcode": "<path d=\"M3 5v14\" /> <path d=\"M8 5v14\" /> <path d=\"M12 5v14\" /> <path d=\"M17 5v14\" /> <path d=\"M21 5v14\" />",
    "clipboard-check": "<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /> <path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /> <path d=\"m9 14 2 2 4-4\" />",
    "filter-x": "<path d=\"M13.013 3H2l8 9.46V19l4 2v-8.54l.9-1.055\" /> <path d=\"m22 3-5 5\" /> <path d=\"m17 3 5 5\" />",
    "image-off": "<line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\" /> <path d=\"M10.41 10.41a2 2 0 1 1-2.83-2.83\" /> <line x1=\"13.5\" x2=\"6\" y1=\"13.5\" y2=\"21\" /> <line x1=\"18\" x2=\"21\" y1=\"12\" y2=\"15\" /> <path d=\"M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59\" /> <path d=\"M21 15V5a2 2 0 0 0-2-2H9\" />",
    "package-minus": "<path d=\"M16 16h6\" /> <path d=\"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14\" /> <path d=\"m7.5 4.27 9 5.15\" /> <polyline points=\"3.29 7 12 12 20.71 7\" /> <line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"12\" />",
    "search-x": "<path d=\"m13.5 8.5-5 5\" /> <path d=\"m8.5 8.5 5 5\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" /> <path d=\"m21 21-4.3-4.3\" />",
    "camera-off": "<line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\" /> <path d=\"M7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16\" /> <path d=\"M9.5 4h5L17 7h3a2 2 0 0 1 2 2v7.5\" /> <path d=\"M14.121 15.121A3 3 0 1 1 9.88 10.88\" />",
    "image-plus": "<path d=\"M16 5h6\" /> <path d=\"M19 2v6\" /> <path d=\"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5\" /> <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" /> <circle cx=\"9\" cy=\"9\" r=\"2\" />",
    "vibrate": "<path d=\"m2 8 2 2-2 2 2 2-2 2\" /> <path d=\"m22 8-2 2 2 2-2 2 2 2\" /> <rect width=\"8\" height=\"14\" x=\"8\" y=\"5\" rx=\"1\" />",
    "scan-line": "<path d=\"M3 7V5a2 2 0 0 1 2-2h2\" /> <path d=\"M17 3h2a2 2 0 0 1 2 2v2\" /> <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" /> <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" /> <path d=\"M7 12h10\" />",
    "images": "<path d=\"M18 22H4a2 2 0 0 1-2-2V6\" /> <path d=\"m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18\" /> <circle cx=\"12\" cy=\"8\" r=\"2\" /> <rect width=\"16\" height=\"16\" x=\"6\" y=\"2\" rx=\"2\" />",
    "arrow-left-right": "<path d=\"M8 3 4 7l4 4\" /> <path d=\"M4 7h16\" /> <path d=\"m16 21 4-4-4-4\" /> <path d=\"M20 17H4\" />",
    "ellipsis-vertical": "<circle cx=\"12\" cy=\"12\" r=\"1\" /> <circle cx=\"12\" cy=\"5\" r=\"1\" /> <circle cx=\"12\" cy=\"19\" r=\"1\" />",
    "monitor-up": "<path d=\"m9 10 3-3 3 3\" /> <path d=\"M12 13V7\" /> <rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\" /> <path d=\"M12 17v4\" /> <path d=\"M8 21h8\" />",
    "send-to-back": "<rect x=\"14\" y=\"14\" width=\"8\" height=\"8\" rx=\"2\" /> <rect x=\"2\" y=\"2\" width=\"8\" height=\"8\" rx=\"2\" /> <path d=\"M7 14v1a2 2 0 0 0 2 2h1\" /> <path d=\"M14 7h1a2 2 0 0 1 2 2v1\" />",
    "corner-down-right": "<polyline points=\"15 10 20 15 15 20\" /> <path d=\"M4 4v7a4 4 0 0 0 4 4h12\" />"
  };
  Object.keys(EXTRA_ICONS).forEach(function (k) { if (window.ICONS && !window.ICONS[k]) window.ICONS[k] = EXTRA_ICONS[k]; });

  /* ---------------- El modo claro u oscuro (00 · R11) ----------------
     La misma lógica que theme.js (la entrada lo carga en el <head>): acá corre apenas se lee el marco,
     antes de pintar la pantalla. La paleta oscura está en theme-dark.css, que importa phone.css. */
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
    if (!p) { try { p = JSON.parse(sessionStorage.getItem("fb-v15-phone-state") || "{}").persona; } catch (e) { p = null; } }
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
  /* «Ya no está instalada» (18 · R4.4): la pantalla de una extensión que no está muestra el aviso y a los
     5 segundos vuelve a la primera opción del menú, como al perder un permiso (02 · R7.7). */
  function firstOption() { for (var i = 0; i < PARTS.length; i++) { var p = PARTS[i]; if (p.tabs) { var t = p.tabs.filter(avail)[0]; if (t) return t; } } return { id: "sale", name: "Vender" }; }
  function goneScreen(section, extName) {
    var f = firstOption(), n = 5;
    section.innerHTML = '<div class="empty ext-gone"><div class="badge">' + icon("puzzle", "icon-l") + '</div><div class="t-section">Ya no está instalada</div>' +
      '<p class="quiet">Volvés a ' + f.name + ' en <b class="ext-n">5</b> s</p><button class="btn btn-soft" data-go="' + f.id + '">Ir a ' + f.name + ' ahora</button></div>';
    var t = setInterval(function () { n--; var el = section.querySelector(".ext-n"); if (el) el.textContent = n; if (n <= 0) { clearInterval(t); go(f.id); } }, 1000);
  }

  /* ---------------- El menú (00 · R1.1, R1.2) ----------------
     En el celular las cinco partes van abajo (Vender · Catálogo · Depósito · Negocio · Más). Caja es una pestaña de Vender,
     fija al lado de Vender (nunca va a «Más» de la tira, R1.11), y Cierres está dentro de Caja. Más es una hoja con una sola
     lista, sin grupos, en el mismo orden, y adentro el menú de la persona (R1.10). */
  var PARTS = [
    { id: "sell", name: "Vender", icon: "shopping-cart", tabs: [
      { id: "sale", name: "Vender", perm: "sell" },
      // 00 · R1.1: Caja, pestaña de Vender, siempre al lado de Vender; Cierres se abre desde Caja
      { id: "cash-register", name: "Caja", perm: ["closeRegister", "moveCash", "viewClosings", "adjustRegister"], fixed: true },
      { id: "today-sales", name: "Ventas del día", perm: "sell" },
      { id: "quotes", name: "Presupuestos", perm: "sell" },
      { id: "customer-orders", name: "Pedidos de clientes", perm: "sell" }] },
    { id: "catalog", name: "Catálogo", icon: "tags", countOf: ["duplicates"], tabs: [
      { id: "products", name: "Productos" },
      { id: "price-lists", name: "Listas" },
      { id: "duplicates", name: "Duplicados", perm: "mergeProducts" },
      { id: "free-items", name: "Ítems libres", perm: "loadLists" }] },
    { id: "warehouse", name: "Depósito", icon: "package", countOf: ["stock"], tabs: [
      { id: "stock", name: "Stock" },
      { id: "faulty", name: "Fallados" },
      { id: "to-buy", name: "Para comprar", perm: "orderPurchases" },
      { id: "purchase-orders", name: "Pedidos a proveedores", perm: ["orderPurchases", "receiveGoods"] },
      { id: "receive", name: "Recibir", perm: "receiveGoods" },
      { id: "counts", name: "Conteos", perm: ["countStock", "adjustStock"] }] },
    { id: "business", name: "Negocio", icon: "chart-column", countOf: ["suppliers-debt"], tabs: [
      { id: "overview", name: "Resumen", perm: "business" },
      { id: "business-sales", name: "Ventas", perm: "business" },
      { id: "business-purchases", name: "Compras", perm: "supplierDebt+businessFull" },   // 14 · R9.3, R9.10: los dos
      { id: "inventory", name: "Inventario", perm: "business" },
      { id: "expenses", name: "Gastos", perm: ["profit", "expenses"] },
      { id: "accountant", name: "Para el contador", perm: "profit" },
      { id: "customers", name: "Clientes" },
      { id: "suppliers-debt", name: "Proveedores" },
      { id: "not-sold", name: "Lo que no se vendió", perm: "notSold" }] },
    { id: "more", name: "Más", icon: "menu", countOf: ["administration", "extension-store"], options: [   // 00 · R1.9: las anomalías abiertas y, para quien instala, los pedidos de extensiones
      { id: "processes", name: "Procesos", icon: "workflow", perm: ["viewProcesses", "drawProcesses"] },
      { id: "tickets", name: "Mejoras y errores", icon: "bug", countOf: ["tickets", "all-tickets"], tabs: [
        { id: "tickets", name: "Mis avisos" },
        { id: "all-tickets", name: "Todos", perm: "tickets" },
        { id: "unreported-errors", name: "Errores sin aviso", perm: "tickets" }] },
      { id: "users", name: "Usuarios", icon: "users", tabs: [
        { id: "users", name: "Usuarios", perm: "viewPeople" },
        { id: "roles", name: "Roles", perm: "manageRoles" },
        { id: "audit-log", name: "Quién hizo qué", perm: "viewAudit" }] },
      { id: "device-settings", name: "Configuración", icon: "settings" },
      { id: "administration", name: "Administración", icon: "sliders-horizontal" },
      { id: "extension-store", name: "Extensiones", icon: "puzzle" },   // 18: fuera de esta etapa (00 · R1.1); el número, los pedidos sin contestar (R12.2)
      { id: "manual", name: "Manual", icon: "book-open" }] }
  ];
  /* Los números del menú (00 · R1.9): los mismos que la computadora */
  var COUNTS = {
    "stock": { n: 12 }, "duplicates": { n: 6, perm: "mergeProducts" }, "suppliers-debt": { n: 2, perm: "supplierDebt" },
    "administration": { n: 9, perm: "anomalies" }, "tickets": { n: 2 }, "all-tickets": { n: 4, perm: "tickets" }, "unreported-errors": { n: 5, perm: "tickets" },
    "extension-store": { n: (extReqs() === "some" && !installed("ai-readers") ? 1 : 0), perm: "installExtensions" }   // 18 · R12.2
  };
  function countOf(id) { var c = COUNTS[id]; return c && c.n && can(c.perm) ? c.n : 0; }
  function sumOf(ids) { return (ids || []).reduce(function (a, id) { return a + countOf(id); }, 0); }
  function countHtml(n, cls) { return n ? '<span class="count' + (cls ? " " + cls : "") + '">' + n + "</span>" : ""; }
  function tabsVisible(tabs) { return !tabs || tabs.some(avail); }
  function optionVisible(o) { return avail(o) && tabsVisible(o.tabs); }
  function partVisible(p) { return can(p.perm) && (p.options ? p.options.some(optionVisible) : tabsVisible(p.tabs)); }
  function optionCount(o) { return optionVisible(o) ? (o.countOf ? sumOf(o.countOf) : countOf(o.id)) : 0; }
  function partCount(p) { return p.countOf ? sumOf(p.countOf) : p.options ? p.options.reduce(function (a, o) { return a + optionCount(o); }, 0) : 0; }
  function setCount(id, n) {
    COUNTS[id] = Object.assign(COUNTS[id] || {}, { n: n });
    $$(".nav-part").forEach(function (b) {
      var p = PARTS.filter(function (x) { return x.id === b.dataset.partId; })[0]; if (!p) return;
      var pip = $(".pip", b), c = $(".count", pip), n2 = partCount(p);
      if (!n2) { if (c) c.remove(); } else if (c) c.textContent = n2; else pip.insertAdjacentHTML("beforeend", countHtml(n2));
    });
    $$(".ph-tab[data-go]").forEach(function (t) {
      var c = $(".count", t), n3 = countOf(t.dataset.go);
      if (!n3) { if (c) c.remove(); } else if (c) c.textContent = n3; else t.insertAdjacentHTML("beforeend", countHtml(n3));
    });
    remeasureInk();   // el número cambia el ancho de la pestaña: la píldora se vuelve a medir
  }

  /* ---------------- Los permisos (02 · R7.1): los mismos ids que frame.js ---------------- */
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
  var SUPER_ONLY = ["aiKey", "arcaCert"];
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
  /* Las personas de la maqueta: las mismas que en la computadora */
  var PEOPLE = {
    admin: { name: "Lucía Ferreyra", short: "Lucía", initials: "LF", roles: ["Administrador"], perms: "*" },
    seller: { name: "Tomás Rivas", short: "Tomás", initials: "TR", roles: ["Vendedor"], perms: ["sell", "sellOnAccount", "viewCustomers", "collectAccounts", "workOffline"] },
    // 14 · E123: ve la deuda con proveedores, sin «Cómo va el negocio» ni «Cómo va el negocio completo»
    buyer: { name: "Marcos Paz", short: "Marcos", initials: "MP", roles: ["Compras"], perms: ["orderPurchases", "receiveGoods", "supplierDebt"] }
  };
  Object.keys(PEOPLE).forEach(function (k) { var p = PEOPLE[k]; p.has = p.perms === "*" ? null : closure(p.perms); });

  /* ---------------- El estado de la maqueta ---------------- */
  var DEFAULTS = { persona: "admin", conn: "online", link: "direct", probe: "fail", notice: "none", env: "prod", ask: "none", camera: "ok" };
  var KEY = "fb-v15-phone-state";
  var state = {};
  function loadState() {
    var saved = {};
    try { saved = JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch (e) { saved = {}; }
    var q = new URLSearchParams(location.search);
    Object.keys(DEFAULTS).forEach(function (k) { state[k] = q.get(k) || saved[k] || DEFAULTS[k]; });
    state.notice = q.get("notice") || "none"; // los avisos y los pedidos de la computadora no se arrastran
    state.ask = q.get("ask") || "none";
    if (["persona", "conn", "link", "probe", "env", "camera"].some(function (k) { return q.get(k); })) saveState();
  }
  function saveState() {
    try { var s = Object.assign({}, state); delete s.notice; delete s.ask; sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* sin almacenamiento */ }
  }
  var listeners = [];
  function emit() { listeners.forEach(function (fn) { try { fn(state); } catch (e) { console.error(e); } }); }

  /* ---------------- Utilidades (las mismas que frame.js) ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function icon(name, cls) { return window.iconSvg(name, cls); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function thousands(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function money(n, opts) {
    opts = opts || {}; var neg = n < 0; n = Math.abs(n); var dec = opts.decimals || 0;
    var f = n.toFixed(dec).split("."); return (neg ? "−\u00a0" : "") + "$\u00a0" + thousands(f[0]) + (dec ? "," + f[1] : "");
  }
  function moneyHtml(n, opts) {
    opts = opts || {}; var neg = n < 0; n = Math.abs(n); var dec = opts.decimals || 0;
    var f = n.toFixed(dec).split("."); return '<span class="num">' + (neg ? "− " : "") + '<span class="peso">$</span>' + thousands(f[0]) + (dec ? "," + f[1] : "") + "</span>";
  }
  function qty(n, unit) {
    var dec = unit === "kg" ? 2 : (unit === "m" || unit === "L") ? 1 : 0;
    var s = (Math.round(n * Math.pow(10, dec)) / Math.pow(10, dec)).toString().replace(".", ",");
    return s + " " + (unit || "un.");
  }
  function can(perm) {
    if (!perm) return true;
    var list = Array.isArray(perm) ? perm : String(perm).split(",");
    var p = PEOPLE[state.persona] || PEOPLE.admin;
    // «a,b»: alcanza con uno; «a+b»: hacen falta los dos (14 · R9.3)
    return list.some(function (all) { return String(all).split("+").every(function (x) { x = permId(x.trim()); if (PERM_EXT[x] && !installed(PERM_EXT[x])) return false; if (p.perms === "*") return SUPER_ONLY.indexOf(x) < 0; return !!p.has[x]; }); });
  }
  function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p || 10); } catch (e) { /* nada */ } }
  function offline() { return state.conn === "offline" || state.conn === "red" || state.conn === "limit" || state.conn === "nowork"; }
  var READY = window.FB_READY || [];

  /* ---------------- Navegar ----------------
     data-go="<id>" lleva a ../<id>/index.html (con data-query="p=hammer", a ../<id>/index.html?p=hammer). Entrar en algo (una ficha, un conteo) desliza desde la
     derecha; cambiar de parte o de pestaña es un fundido; volver, al revés. */
  var INNER = { "register-closings": { name: "Cierres", part: "sell" } };   // pantallas que no son pestañas: se abren desde otra
  function titleOf(id) {
    var found = INNER[id] ? INNER[id].name : id;
    PARTS.forEach(function (p) {
      (p.tabs || []).forEach(function (t) { if (t.id === id) found = t.name; });
      (p.options || []).forEach(function (o) { if (o.id === id) found = o.name; (o.tabs || []).forEach(function (t) { if (t.id === id) found = t.name; }); });
    });
    return found;
  }
  function partOf(id) {
    var found = INNER[id] ? INNER[id].part : null;
    PARTS.forEach(function (p) {
      (p.tabs || []).forEach(function (t) { if (t.id === id) found = p.id; });
      (p.options || []).forEach(function (o) { if (o.id === id) found = p.id; (o.tabs || []).forEach(function (t) { if (t.id === id) found = p.id; }); });
    });
    return found;
  }
  function go(id, how, query) {
    if (!id) return;
    if (id === "sign-in") { location.href = "../sign-in/index.html"; return; }
    var dest = id.split("?")[0];
    // 1.5: lo que todavía no está lleva a «Próximamente», con el menú de su parte
    if (READY.indexOf(dest) < 0) { try { sessionStorage.setItem("fb-ph-nav", how || "fade"); } catch (e) { /* nada */ } location.href = "../soon/index.html?id=" + encodeURIComponent(dest) + "&part=" + encodeURIComponent(document.body.dataset.part || ""); return; }
    if (!how) how = partOf(dest) && partOf(dest) === document.body.dataset.part && !document.body.dataset.back ? "fade" : (partOf(dest) ? "fade" : "push");
    try { sessionStorage.setItem("fb-ph-nav", how); } catch (e) { /* nada */ }
    location.href = "../" + dest + "/index.html" + (query ? "?" + query : (id.indexOf("?") > 0 ? "?" + id.split("?")[1] : ""));
  }
  document.addEventListener("click", function (e) {
    var g = e.target.closest && e.target.closest("[data-go]");
    if (g && !g.closest(".mock-states")) { e.preventDefault(); go(g.dataset.go, g.dataset.how, g.dataset.query); }
  });

  /* ---------------- Las capas: hojas, páginas, tostadas ----------------
     Cada capa abierta suma un paso al historial: «atrás» del teléfono la cierra (03 · R10.7, 07 · pantalla 2). */
  var stack = [], layerRoot, toastStack, device, app, ignorePop = 0;
  function topLayer() { return stack.length ? stack[stack.length - 1] : null; }
  function pushLayer(api) {
    stack.push(api);
    try { history.pushState({ fbLayer: stack.length }, ""); api.pushed = true; } catch (e) { api.pushed = false; }
  }
  function popLayer(api, viaBack) {
    var i = stack.indexOf(api); if (i < 0) return;
    stack.splice(i, 1);
    if (api.pushed && !viaBack) { ignorePop++; try { history.back(); } catch (e) { ignorePop--; } }
  }
  window.addEventListener("popstate", function () {
    if (ignorePop) { ignorePop--; return; }
    var t = topLayer(); if (t) t.close("back", true);
  });

  function backdrop(onTap) {
    var bd = h('<div class="backdrop"></div>');
    layerRoot.appendChild(bd);
    requestAnimationFrame(function () { bd.classList.add("is-in"); });
    if (onTap) bd.addEventListener("click", onTap);
    return bd;
  }
  /* La hoja que sube: FB.sheet({title, subtitle, icon, tone, body, foot, size: ""|"tall"|"full", footClass,
     dismissable, onClose(reason)}) → {el, body, foot, close(reason)}. Nunca pone el cursor en una caja (00 · R2.12). */
  function sheet(o) {
    o = o || {};
    var dismissable = o.dismissable !== false;
    var bd = backdrop(dismissable ? function () { api.close("cancel"); } : null);
    var el = h('<section class="sheet ' + (o.size || "") + '" role="dialog" aria-modal="true">' +
      '<div class="grabber" aria-hidden="true"></div>' +
      (o.title ? '<div class="sheet-head">' + (o.icon ? '<div class="head-icon ' + (o.tone || "") + '">' + icon(o.icon, "icon") + "</div>" : "") +
        '<div class="titles"><h2>' + o.title + "</h2>" + (o.subtitle ? "<p>" + o.subtitle + "</p>" : "") + "</div>" +
        (dismissable ? '<button class="close-x" aria-label="Cerrar" data-close>' + icon("x", "icon-s") + "</button>" : "") + "</div>" : "") +
      '<div class="sheet-body"></div>' + (o.foot ? '<div class="sheet-foot ' + (o.footClass || "") + '"></div>' : "") + "</section>");
    var body = $(".sheet-body", el);
    if (typeof o.body === "string") body.innerHTML = o.body; else if (o.body) body.appendChild(o.body);
    var foot = $(".sheet-foot", el);
    if (foot) { if (typeof o.foot === "string") foot.innerHTML = o.foot; else foot.appendChild(o.foot); }
    layerRoot.appendChild(el);
    var api = { el: el, body: body, foot: foot, kind: "sheet", closed: false,
      close: function (reason, viaBack) {
        if (api.closed) return; api.closed = true; popLayer(api, viaBack);
        el.style.transform = ""; el.classList.remove("is-in"); el.classList.add("is-out"); bd.classList.remove("is-in");
        setTimeout(function () { el.remove(); bd.remove(); }, 280);
        if (o.onClose) o.onClose(reason || "cancel");
      } };
    $$("[data-close]", el).forEach(function (b) { b.addEventListener("click", function () { api.close("cancel"); }); });
    if (dismissable) dragToClose(el, api);
    pushLayer(api);
    paint(el); paintThemeButton();
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("is-in"); }); });
    return api;
  }
  function dragToClose(el, api) {
    var startY = 0, dy = 0, t0 = 0, dragging = false;
    function down(e) { if (e.target.closest("button,input,textarea,select,a")) return; dragging = true; startY = e.clientY; dy = 0; t0 = Date.now(); el.classList.add("is-dragging"); try { e.target.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } }
    function move(e) { if (!dragging) return; dy = Math.max(0, e.clientY - startY); el.style.transform = "translateY(" + dy + "px)"; }
    function up() { if (!dragging) return; dragging = false; el.classList.remove("is-dragging"); var v = dy / Math.max(1, Date.now() - t0); if (dy > 110 || v > .6) api.close("cancel"); else el.style.transform = ""; }
    [".grabber", ".sheet-head"].forEach(function (s) { var g = $(s, el); if (!g) return; g.addEventListener("pointerdown", down); g.addEventListener("pointermove", move); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up); });
  }
  /* La página que entra desde la derecha: FB.page({title, back, right, body, foot, onClose}) → {el, body, foot, close}.
     «‹ atrás» y el atrás del teléfono vuelven a donde se estaba. */
  function page(o) {
    o = o || {};
    var el = h('<section class="page" role="dialog" aria-modal="true"><div class="page-head"><div class="side"><button class="ph-back" data-close>' + icon("chevron-left", "icon-l") + "<span>" + esc(o.back || "Atrás") + '</span></button></div><div class="ttl">' + (o.title || "") + '</div><div class="side r"></div></div><div class="page-body"></div><div class="page-foot"></div></section>');
    var body = $(".page-body", el), foot = $(".page-foot", el);
    $(".side.r", el).innerHTML = themeButton("sm") + (o.right || "");   // el sol y la luna, también en las fichas (00 · R11.2)
    if (typeof o.body === "string") body.innerHTML = o.body; else if (o.body) body.appendChild(o.body);
    if (o.foot) { if (typeof o.foot === "string") foot.innerHTML = o.foot; else foot.appendChild(o.foot); }
    layerRoot.appendChild(el);
    var api = { el: el, body: body, foot: foot, kind: "page", closed: false,
      close: function (reason, viaBack) {
        if (api.closed) return; api.closed = true; popLayer(api, viaBack);
        el.classList.remove("is-in"); el.classList.add("is-out");
        if (!stack.some(function (l) { return l.kind === "page"; })) { app.classList.remove("is-behind"); app.classList.add("is-back"); setTimeout(function () { app.classList.remove("is-back"); }, 340); }
        setTimeout(function () { el.remove(); }, 280);
        if (o.onClose) o.onClose(reason || "back");
      } };
    $$("[data-close]", el).forEach(function (b) { b.addEventListener("click", function () { api.close("back"); }); });
    pushLayer(api);
    paint(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("is-in"); app.classList.add("is-behind"); }); });
    return api;
  }
  /* El menú de acciones: FB.menu({title, subtitle, items: [{icon, label, sub, danger, disabled, why, onClick}|"sep"]}) */
  function menu(o) {
    var list = h('<div class="menu-list"></div>');
    o.items.forEach(function (it) {
      if (!it) return;
      if (it === "sep") { list.appendChild(h('<div class="menu-sep"></div>')); return; }
      var b = h('<button class="menu-item' + (it.danger ? " danger" : "") + (it.disabled ? " is-disabled" : "") + '"' + (it.net ? " data-net" : "") + ">" + (it.icon ? icon(it.icon, "icon") : "") +
        '<span class="grow">' + it.label + (it.sub || it.why ? "<small>" + (it.why || it.sub) + "</small>" : "") + "</span>" + (it.end || "") + "</button>");
      b.addEventListener("click", function () { s.close("pick"); if (it.onClick) setTimeout(it.onClick, 60); });
      list.appendChild(b);
    });
    var s = sheet({ title: o.title, subtitle: o.subtitle, icon: o.icon, body: list });
    return s;
  }
  /* Compatibilidad con las piezas de la computadora (stock-adjust.js, whatsapp.js): un diálogo es una hoja;
     una hoja lateral es una página; un menú flotante, una hoja. */
  function dialog(o) {
    var s = sheet({ title: o.title, subtitle: o.subtitle, icon: o.icon, tone: o.tone, body: o.body, foot: o.foot, size: o.size === "xl" || o.size === "lg" ? "full" : "", dismissable: o.dismissable, onClose: o.onClose });
    return s;
  }
  function drawer(o) { return page({ title: o.title, back: "Atrás", body: o.body, foot: o.foot, onClose: o.onClose }); }
  function popover(anchor, content, o) { return sheet({ body: content, onClose: o && o.onClose }); }
  /* La cuenta de un número (00 · R8.1): FB.explain(ancla, {title, lines: [[rótulo, valor, clase]], total, note}) */
  function explain(anchor, o) {
    var html = '<div class="calc">' + o.lines.map(function (l) { return '<div class="line ' + (l[2] || "") + '"><span>' + l[0] + '</span><span class="num">' + l[1] + "</span></div>"; }).join("") +
      (o.total ? '<div class="line total"><span>' + o.total[0] + '</span><span class="num">' + o.total[1] + "</span></div>" : "") + "</div>" +
      (o.note ? '<div class="t-detail" style="margin:12px 0 0">' + o.note + "</div>" : "");
    return sheet({ title: o.title || "Así se calcula", icon: "calculator", body: html });
  }
  /* Tostada: FB.toast(texto, {ok, undo: fn, action: {label, fn}, icon, tone, ms, top}) */
  function toast(text, o) {
    o = o || {};
    var el = h('<div class="toast ' + (o.tone || "") + '" role="status">' +
      (o.ok ? '<span class="ok"><svg class="icon-s check-draw" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>' : (o.icon ? icon(o.icon, "icon") : "")) +
      "<span>" + text + "</span></div>");
    var timer;
    function close() { clearTimeout(timer); el.classList.remove("is-in"); el.classList.add("is-out"); setTimeout(function () { el.remove(); }, 260); }
    if (o.undo) { var b = h('<button class="btn sm">' + icon("undo-2", "icon-s") + "Deshacer</button>"); b.addEventListener("click", function () { o.undo(); close(); }); el.appendChild(b); }
    // Dos botones (o más): undo + action, o actions: [{label, fn}]. Con dos, el texto va arriba y los botones abajo, a lo ancho
    (o.action ? [o.action] : []).concat(o.actions || []).forEach(function (ac) { var a = h('<button class="btn sm">' + ac.label + "</button>"); a.addEventListener("click", function () { ac.fn(); close(); }); el.appendChild(a); });
    // Si hay una barra de acción a la vista, la tostada va arriba de ella
    var bar = $(".ph-actionbar"); toastStack.style.setProperty("--bar-h", bar && bar.offsetHeight && !stack.length ? bar.offsetHeight + "px" : "0px");
    toastStack.classList.toggle("over-bar", !!(bar && bar.offsetHeight && !stack.length));
    toastStack.style.bottom = stack.some(function (l) { return l.kind === "sheet" || l.kind === "page" || l.kind === "cam"; }) ? "calc(var(--home-bar) + 84px)" : "";
    toastStack.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("is-in"); });
    timer = setTimeout(close, o.ms || (o.undo || o.action || o.actions ? 5000 : 3000));
    if (o.ok) vibrate([10, 40, 10]);
    return { el: el, close: close };
  }
  /* Espera (00 · R7): nada antes de 300 ms; la marca en el botón; pasado 1 s, qué se hace */
  function busy(btn, ms, note, done) {
    var t1 = setTimeout(function () { btn.classList.add("is-busy"); btn.insertAdjacentHTML("beforeend", '<span class="spinner"></span>'); }, 300);
    var noteEl = null;
    var t2 = setTimeout(function () { if (note) { noteEl = h('<span class="progress-note fade-in" style="justify-content:center;width:100%;margin-top:6px"><span class="spinner" style="width:14px;height:14px;border-width:2px"></span>' + note + "</span>"); btn.insertAdjacentElement("afterend", noteEl); } }, 1000);
    setTimeout(function () {
      clearTimeout(t1); clearTimeout(t2);
      btn.classList.remove("is-busy"); var sp = $(".spinner", btn); if (sp) sp.remove();
      if (noteEl) noteEl.remove();
      if (done) done();
    }, ms);
  }
  function paint(root) { if (window.paintIcons) window.paintIcons(root || document); }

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
    if (body.dataset.part === "cash") body.dataset.part = "sell"; // Caja ya no es una parte: va en Vender
    var part = partOfScreen(body) || PARTS[0];
    var screenId = body.dataset.screen;
    var activeTab = body.dataset.tab || screenId;
    var title = body.dataset.title || titleOf(screenId);
    var back = body.dataset.back ? body.dataset.back.split("|") : null;
    person = PEOPLE[state.persona] || PEOPLE.admin;

    device = h('<div class="ph-device"></div>');
    app = h('<div class="ph-app"></div>');
    var scroll = h('<div class="ph-scroll"></div>');
    var head = h('<header class="ph-head">' +
      (back ? '<a href="#" class="ph-back" data-go="' + back[1] + '" data-how="pop">' + icon("chevron-left", "icon-l") + "<span>" + esc(back[0]) + "</span></a>" : "") +
      '<div class="ph-title-row"><h1 class="t-title">' + title + '</h1>' + (!denied && eyeAllowed() ? eyeButton() : "") + themeButton() + '<div class="ph-actions"></div></div>' +
      '<div class="ph-status"><button class="st-pill" data-status="link"></button><button class="st-pill" data-status="conn" hidden></button></div></header>');
    var needed = body.dataset.perm, gone = !installed(SCREEN_EXT[screenId]), denied = gone || !!(needed && !can(needed));   // sin permiso, no se copian los botones de la pantalla
    var tpl = $("#header-actions");
    if (tpl && !denied) $(".ph-actions", head).appendChild(tpl.content.cloneNode(true));
    scroll.appendChild(head);
    var tabs = tabsFor(part, body);
    if (!back && tabs && tabs.filter(avail).length > 1) {
      var tabsEl = h('<nav class="ph-tabs" role="tablist"><div class="strip"></div></nav>');
      $(".strip", tabsEl).innerHTML = tabs.filter(avail).map(function (t) {
        return '<a class="ph-tab' + (t.id === activeTab ? " is-active" : "") + '" role="tab" href="#" data-go="' + t.id + '" data-how="fade">' + t.name + countHtml(countOf(t.id)) + "</a>";
      }).join("") + '<span class="ink"></span>';
      scroll.appendChild(tabsEl);
    }
    var screenEl = $("#screen");
    var section = h('<section class="screen"></section>');
    if (screenEl) { if (screenEl.className) section.className += " " + screenEl.className; while (screenEl.firstChild) section.appendChild(screenEl.firstChild); screenEl.remove(); }
    scroll.appendChild(section);
    var compact = h('<div class="ph-compact">' + (back ? '<a href="#" class="back-mini" data-go="' + back[1] + '" data-how="pop" aria-label="Volver">' + icon("chevron-left", "icon-l") + "</a>" : "") + '<span class="ttl">' + title + "</span>" + themeButton("sm") + "</div>");
    app.appendChild(compact);
    app.appendChild(scroll);
    var bar = h('<div class="ph-actionbar"></div>');
    var tb = $("#action-bar");
    if (tb && !denied) bar.appendChild(tb.content.cloneNode(true));
    app.appendChild(bar);
    var nav = h('<nav class="ph-nav" aria-label="Menú"></nav>');
    nav.innerHTML = PARTS.filter(partVisible).map(function (p) {
      return '<button class="nav-part' + (p.id === part.id ? " is-active" : "") + '" data-part-id="' + p.id + '"><span class="pip">' + icon(p.icon, "icon-l") + countHtml(partCount(p)) + "</span>" + p.name + "</button>";
    }).join("");
    app.appendChild(nav);
    device.appendChild(app);
    layerRoot = h('<div class="layer-root"></div>'); device.appendChild(layerRoot);
    toastStack = h('<div class="toast-stack"></div>'); device.appendChild(toastStack);
    device.appendChild(h('<div class="home-indicator" aria-hidden="true"></div>'));
    body.insertBefore(device, body.firstChild);
    ["#header-actions", "#action-bar"].forEach(function (s) { var t = $(s); if (t) t.remove(); });

    // Entrar: desliza o funde, según de dónde se vino
    var how = null; try { how = sessionStorage.getItem("fb-ph-nav"); sessionStorage.removeItem("fb-ph-nav"); } catch (e) { how = null; }
    if (how) scroll.classList.add(how === "push" ? "nav-push" : how === "pop" ? "nav-pop" : "nav-fade");
    // El título chico aparece al desplazarse
    scroll.addEventListener("scroll", function () { var on = scroll.scrollTop > 44; compact.classList.toggle("is-in", on); scroll.classList.toggle("has-compact", on); }, { passive: true });
    $$(".nav-part", nav).forEach(function (b) {
      b.addEventListener("click", function () {
        var p = PARTS.filter(function (x) { return x.id === b.dataset.partId; })[0];
        if (p.id === "more") { openMore(b); return; }
        var first = p.tabs.filter(avail)[0];
        if (first.id === screenId && !back) { scroll.scrollTo({ top: 0, behavior: "smooth" }); return; }
        go(first.id, "fade");
      });
    });
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".ph-device .theme-btn")) window.FBTheme.toggle(); });
    paintThemeButton();
    $('[data-status="link"]', head).addEventListener("click", openLink);
    $('[data-status="conn"]', head).addEventListener("click", openPending);
    paintStatus();
    placeInk();
    // Con la letra ya cargada, los anchos cambian: se vuelve a ver qué entra y se vuelve a medir la píldora
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitTabs(); remeasureInk(); });
    if (window.ResizeObserver && $(".ph-tabs .strip")) { var ro = new ResizeObserver(function () { remeasureInk(); }); ro.observe($(".ph-tabs .strip")); $$(".ph-tab", app).forEach(function (t) { ro.observe(t); }); }
    paint(device);
    if (gone) { goneScreen(section); return true; }
    if (denied) {
      noPermission(section, { screen: body.dataset.permScreen || title.toLowerCase(), permission: body.dataset.permName || permName(needed.split(",")[0]) });
      return true;
    }
    return false;
  }
  /* 00 · R1.11: las pestañas que no entran enteras van a «Más», la última de la tira, que abre la lista de las que
     faltan en el mismo orden. Si la abierta es una de ellas, «Más» la nombra («Más · Cierres») y queda marcada. */
  function fitTabs() {
    var strip = $(".ph-tabs .strip"); if (!strip) return;
    var old = $(".ph-tab-more", strip); if (old) old.remove();
    var all = $$(".ph-tab[data-go]", strip);
    all.forEach(function (t) { t.hidden = false; });
    var avail = strip.clientWidth - 20, used = 0, gap = 4;
    var widths = all.map(function (t) { return t.offsetWidth; });
    var total = widths.reduce(function (x, w) { return x + w + gap; }, -gap);
    if (!avail || total <= avail) return;
    var active = all.filter(function (t) { return t.classList.contains("is-active"); })[0];
    function moreBtn(hiddenTabs) {
      var on = hiddenTabs.indexOf(active) >= 0, n = hiddenTabs.reduce(function (x, t) { return x + countOf(t.dataset.go); }, 0);
      return h('<button class="ph-tab ph-tab-more' + (on ? " is-active" : "") + '" role="tab" aria-haspopup="true">Más' + (on ? " · " + esc(active.firstChild.textContent) : "") + countHtml(n) + icon("chevron-down", "icon-s") + "</button>");
    }
    // cuántas entran dejando lugar para «Más»
    var keep = 0;
    for (var k = all.length - 1; k >= 1; k--) {
      var hid = all.slice(k), probe = moreBtn(hid); strip.appendChild(probe);
      var mw = probe.offsetWidth; probe.remove();
      var w = widths.slice(0, k).reduce(function (x, y) { return x + y + gap; }, 0) + mw;
      if (w <= avail) { keep = k; break; }
    }
    if (!keep) keep = 1;
    // Caja no va nunca a «Más» (R1.1, R1.11): la tira deja visibles por lo menos hasta ella
    var fixedAt = all.map(function (t) { return t.dataset.go; }).indexOf("cash-register");
    if (fixedAt >= 0 && keep < fixedAt + 1) keep = fixedAt + 1;
    var hidden = all.slice(keep);
    hidden.forEach(function (t) { t.hidden = true; });
    var mb = moreBtn(hidden);
    strip.insertBefore(mb, $(".ink", strip));
    mb.addEventListener("click", function (e) {
      e.preventDefault();
      var pp = PARTS.filter(function (p) { return p.id === (document.body.dataset.part === "cash" ? "sell" : document.body.dataset.part); })[0];
      menu({ title: "Más", subtitle: pp ? "Las pestañas de " + pp.name + " que no entran" : "", items: hidden.map(function (t) {
        var now = t === active, n = countOf(t.dataset.go);
        return { label: t.firstChild.textContent, end: now ? '<span class="pill pine">Abierta</span>' : countHtml(n), onClick: function () { if (!now) go(t.dataset.go, "fade"); } };
      }) });
    });
  }
  function placeInk() {
    fitTabs();
    var a = $(".ph-tab.is-active:not([hidden])"), ink = $(".ph-tabs .ink"), strip = $(".ph-tabs .strip");
    if (!a || !ink) return;
    strip.scrollLeft = Math.max(0, a.offsetLeft - 40);
    var x = a.offsetLeft, w = a.offsetWidth, prev = null;
    try { prev = JSON.parse(sessionStorage.getItem("fb-ph-ink") || "null"); sessionStorage.setItem("fb-ph-ink", JSON.stringify({ part: document.body.dataset.part, x: x, w: w })); } catch (e) { prev = null; }
    // 1.5: la tinta es una píldora detrás de la pestaña elegida (interruptor segmentado); se desliza desde la de antes
    ink.style.width = w + "px";
    if (prev && prev.part === document.body.dataset.part && prev.x !== x) {
      ink.style.transition = "none"; ink.style.transform = "translateX(" + prev.x + "px)";
      requestAnimationFrame(function () { requestAnimationFrame(function () { ink.style.transition = ""; ink.style.transform = "translateX(" + x + "px)"; }); });
    } else ink.style.transform = "translateX(" + x + "px)";
  }

  /* La píldora, medida de nuevo sin deslizar (carga Kanit, cambia un número, cambia el ancho) */
  function remeasureInk() {
    var a = $(".ph-tab.is-active:not([hidden])"), ink = $(".ph-tabs .ink");
    if (!a || !ink) return;
    ink.style.width = a.offsetWidth + "px"; ink.style.transform = "translateX(" + a.offsetLeft + "px)";
    try { sessionStorage.setItem("fb-ph-ink", JSON.stringify({ part: document.body.dataset.part, x: a.offsetLeft, w: a.offsetWidth })); } catch (e) { /* nada */ }
  }
  /* El sol y la luna (00 · R11.2): en la cabecera de cada pantalla, a la izquierda del «…»; 44 px de toque */
  function themeButton(size) {
    return '<button class="theme-btn' + (size ? " " + size : "") + '" aria-pressed="false" aria-label="Modo oscuro"><span class="theme-ico sun">' + icon("sun", "icon") + '</span><span class="theme-ico moon">' + icon("moon", "icon") + "</span></button>";
  }
  function paintThemeButton() {
    var dark = window.FBTheme.get() === "dark", label = dark ? "Modo claro" : "Modo oscuro";
    $$(".theme-btn").forEach(function (b) { b.setAttribute("aria-pressed", String(dark)); b.setAttribute("aria-label", label); b.title = label; });
  }
  function themeValue() { return window.FBTheme.source() === "device" ? "device" : window.FBTheme.get(); }
  document.addEventListener("themechange", function () { paintThemeButton(); var sel = $('.mock-states [data-g="theme"]'); if (sel) sel.value = themeValue(); });

  /* ---------------- 1.5 · La ayuda («?») ----------------
     En el celular, el «?» abre una hoja corta. Mismo marcado que en la computadora:
     <button class="help-q" data-help="Texto." data-help-title="Título">?</button>, o FB.help(ancla, {title, body}). */
  function help(anchor, o) {
    return sheet({ title: o.title || "Ayuda", icon: "circle-help", body: '<div class="help-body">' + o.body + "</div>", foot: '<button class="btn btn-soft block" data-close>Entendido</button>' });
  }
  function helpBody(v) { if (v && v.charAt(0) === "#") { var t = document.querySelector(v); return t ? t.innerHTML : ""; } return esc(v || ""); }
  document.addEventListener("click", function (e) {
    var q = e.target.closest && e.target.closest("[data-help]"); if (!q) return;
    e.preventDefault(); e.stopPropagation();
    help(q, { title: q.dataset.helpTitle, body: helpBody(q.dataset.help) });
  }, true);
  /* «Próximamente» (phone/soon/): la pantalla toma el título y la parte del id pedido */
  function soonSetup() {
    var b = document.body; if (b.dataset.screen !== "soon") return;
    var q = new URLSearchParams(location.search), id = q.get("id") || "", part = partOf(id);
    b.dataset.soonId = id;
    b.dataset.part = part || q.get("part") || "sell";
    b.dataset.tab = id; b.dataset.title = titleOf(id) === id ? "Próximamente" : titleOf(id);
    document.title = b.dataset.title + " · Próximamente · Ferrebress 1.5";
  }

  /* ---------------- Más (00 · R1.2, R1.10): una hoja con la persona arriba, sus opciones, Avisar y Salir ---------------- */
  function openMore(btn) {
    var navBtns = $$(".nav-part"), was = $(".nav-part.is-active");
    navBtns.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
    var more = PARTS.filter(function (p) { return p.id === "more"; })[0];
    var body = h('<div>' +
      '<div style="display:flex;gap:12px;align-items:center;padding:4px 0 14px"><span class="avatar lg">' + person.initials + '</span><div style="flex:1;min-width:0"><div class="t-row">' + person.name + '</div><div class="t-detail">Entró con la huella · hoy 8:10</div><div class="pills" style="margin-top:6px">' + person.roles.map(function (r) { return '<span class="pill pine sm">' + r + "</span>"; }).join("") + "</div></div></div>" +
      '<div class="list" style="padding:0 12px"><div class="menu-list" data-opts></div></div>' +
      '<div class="list" style="padding:0 12px;margin-top:12px"><div class="menu-list">' +
      (installed("tickets") ? '<button class="menu-item" data-act="report">' + icon("message-circle", "icon") + '<span class="grow">Avisar<small>Un error o una mejora</small></span></button>' : "") +   // 00 · R12.4
      '<button class="menu-item danger" data-act="exit">' + icon("log-out", "icon") + '<span class="grow">Salir</span></button></div></div></div>');
    $("[data-opts]", body).innerHTML = more.options.filter(optionVisible).map(function (o) {
      var target = o.tabs ? o.tabs.filter(avail)[0].id : o.id;
      return '<button class="menu-item' + (o.soon ? " is-disabled" : "") + '"' + (o.soon ? ' aria-disabled="true"' : ' data-target="' + target + '"') + ">" + icon(o.icon, "icon") + '<span class="grow">' + o.name + "</span>" +
        (o.soon ? '<span class="soon">Pronto</span>' : newDot(o) + countHtml(optionCount(o)) + icon("chevron-right", "icon-s")) + "</button>";
    }).join("");
    var s = sheet({ title: "Más", body: body, onClose: function () { navBtns.forEach(function (b) { b.classList.toggle("is-active", b === was); }); } });
    $$("[data-target]", s.el).forEach(function (b) { b.addEventListener("click", function () { s.close("pick"); setTimeout(function () { go(b.dataset.target, "fade"); }, 120); }); });
    var rp = $('[data-act="report"]', s.el); if (rp) rp.addEventListener("click", function () { s.close("pick"); setTimeout(newTicket, 200); });
    $('[data-act="exit"]', s.el).addEventListener("click", function () { s.close("pick"); setTimeout(signOut, 200); });
  }

  /* ---------------- El vínculo y la luz (00 · R4.1; 03 · R4) ---------------- */
  var CONN = {
    online: { dot: "success", text: "En línea · todo enviado", pending: 0 },
    sending: { dot: "urgent", text: "Enviando…", pending: 2, spin: true },
    offline: { dot: "urgent", text: "Sin conexión · 2 por enviar", short: "Sin conexión · 2", pending: 2 },
    red: { dot: "error", text: "Sin conexión · 3 por enviar", short: "Sin conexión · 3", pending: 3, red: true },
    limit: { dot: "error", text: "Sin conexión · 3 por enviar", short: "Sin conexión · 3", pending: 3, red: true, limit: true },   // 15 · R4.4
    nowork: { dot: "off", text: "Sin conexión · 0 por enviar", short: "Sin conexión", pending: 0 }
  };
  /* Los mismos textos que la computadora (15 · R10.3, R4.4) */
  var RED_TEXT = "Hace 4 horas que hay cosas sin mandar: buscá internet";
  var LIMIT_TEXT = "Pasaron 24 horas sin conexión: para seguir hace falta internet";
  /* El vínculo (03 · R4.1): el teléfono de latas, el mismo dibujo que la computadora (frame.js, canPhone) */
  var LINK = {
    direct: { dot: "success", line: "taut", text: "Directo", kb: "0,4 KB/min" },
    server: { dot: "urgent", line: "knot", text: "Por el servidor", kb: "1,8 KB/min" },
    disconnected: { dot: "off", line: "slack", text: "Desconectado", kb: "0 KB/min" },
    waiting: { dot: "urgent", line: "slack", text: "Esperando a la computadora", kb: "0 KB/min" },
    nointernet: { dot: "error", line: "slack", text: "Sin internet", kb: "0 KB/min" },
    none: { dot: "off", line: "cut", text: "Sin vincular", kb: "0 KB/min" }
  };
  function canPhone(id, cls) {
    var l = LINK[id] || LINK.direct;
    var line = { taut: '<path d="M9 9H27"/>', knot: '<path d="M9 9H27"/><circle cx="18" cy="9" r="2.2" fill="currentColor"/>',
      slack: '<path d="M9 9Q18 17 27 9"/>', cut: '<path d="M9 9Q11.5 12.5 14 13.5M27 9Q24.5 12.5 22 13.5"/>' }[l.line];
    return '<svg class="can-phone ' + l.dot + (cls ? " " + cls : "") + '" viewBox="0 0 36 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M2 4L9 6.5V11.5L2 14Z" fill="currentColor" fill-opacity=".22"/><path d="M34 4L27 6.5V11.5L34 14Z" fill="currentColor" fill-opacity=".22"/>' + line + "</svg>";
  }
  var LINKED_TO = "Chrome en Windows · Compu del mostrador";
  function paintStatus() {
    var c = CONN[state.conn] || CONN.online, l = LINK[state.link] || LINK.direct;
    var lp = $('[data-status="link"]'), cp = $('[data-status="conn"]');
    if (!lp) return;
    lp.innerHTML = canPhone(state.link) + "<span>" + l.text + "<small>" + l.kb + "</small></span>";
    lp.style.display = installed("mirror") ? "" : "none";   // 03 · R6: el vínculo es de la extensión «Espejo»
    // La luz solo cuando no está todo en línea (00 · R4.1)
    cp.hidden = state.conn === "online";
    cp.className = "st-pill" + (c.red ? " is-red" : state.conn !== "online" ? " is-amber" : "");
    cp.innerHTML = (c.spin ? '<span class="spinner" style="width:10px;height:10px;border-width:2px;color:var(--urgent)"></span>' : '<span class="dot ' + c.dot + '"></span>') +
      "<span>" + (c.short || c.text) + (c.limit ? "<small>Pasó el tope de 24 h</small>" : c.red ? "<small>Buscá internet</small>" : "") + "</span>";
  }
  function openPending() {
    var c = CONN[state.conn];
    var items = [["Venta $ 18.000 · Efectivo", "Hoy 10:42"], ["«No llevó» · 2 renglones", "Hoy 10:51"], ["Pago de cuenta · Ramón Quiroga", "Hoy 11:05"]].slice(0, c.pending);
    var html = (c.limit ? '<div class="notice error" style="margin-bottom:12px">' + icon("wifi-off", "icon") + '<div class="grow">' + LIMIT_TEXT + "</div></div>" :
        c.red ? '<div class="notice error" style="margin-bottom:12px">' + icon("triangle-alert", "icon") + '<div class="grow">' + RED_TEXT + "</div></div>" : "") +
      (state.conn === "nowork" ? '<p class="t-body" style="margin:0">Este celular no tiene «Trabajar sin conexión»: lo que no anda queda gris hasta que vuelva internet.</p>' :
        state.conn === "sending" ? '<p class="t-detail" style="margin:0 0 10px">Mandando lo tuyo, en este orden.</p>' : '<p class="t-detail" style="margin:0 0 10px">Lo tuyo por enviar. Sale solo al volver internet.</p>') +
      (items.length ? '<div class="list">' + items.map(function (it) { return '<div class="item">' + '<span class="tile muted">' + icon("cloud-upload", "icon") + '</span><div class="main"><div class="t-row">' + it[0] + '</div><div class="t-detail">' + it[1] + " · " + person.name + '</div></div><span class="pill">Sin mandar</span></div>'; }).join("") + "</div>" : "");
    sheet({ title: c.text, icon: c.red ? "triangle-alert" : "cloud-upload", tone: c.red ? "error" : "urgent", body: html });
  }
  function openLink(failed) {
    var l = LINK[state.link], linked = state.link !== "none";
    var sentence = {
      direct: "Este celular y la computadora trabajan juntos y se hablan directo, por el Wi-Fi.",
      server: "Trabajan juntos por el servidor: anda igual y gasta algo de datos.",
      disconnected: "Están vinculados, pero cada uno trabaja por su lado.",
      waiting: "La computadora no tiene Ferrebress abierto. Al abrirlo, se encuentran solos.",
      nointernet: "Sin internet y sin Wi-Fi entre los dos: no se pueden encontrar.",
      none: "En la computadora, tocá el indicador y leé el código."
    }[state.link];
    // 03 · pantalla 1: si «Probar conexión directa» no pudo, el aviso reemplaza la frase de «Por el servidor»
    var said = failed === true && state.link === "server" ? '<div class="notice urgent" role="status">' + icon("triangle-alert", "icon") + '<div class="grow">No se pudo: la red no deja la conexión directa.</div></div>' : '<p class="t-body" style="margin:0">' + sentence + "</p>";
    var body = h('<div class="stack-lg">' + said +
      (linked ? '<dl class="facts"><dt>Con</dt><dd>' + LINKED_TO + '</dd><dt>Desde</dt><dd>Hoy 8:12</dd><dt>Dura</dt><dd>30 días sin usarse</dd><dt>Gasta ahora</dt><dd>' + l.kb + "</dd></dl>" +
        '<div><div class="t-label" style="margin-bottom:8px;color:var(--ink)">Hoy juntos 2 h 17 min · 92 % directo</div><div style="display:flex;height:10px;border-radius:99px;overflow:hidden;gap:2px"><b style="flex:62;background:var(--success)"></b><b style="flex:6;background:var(--urgent)"></b><b style="flex:10;background:var(--sunken-2)"></b><b style="flex:22;background:var(--success)"></b></div>' +
        '<div class="t-detail" style="margin-top:8px">Directo 2 h 6 min · Por el servidor 11 min · Separados 25 min</div></div>' : "") +
      "</div>");
    var foot = '<div style="display:grid;gap:8px;width:100%">' +
      '<button class="btn block" data-a="read">' + icon("qr-code", "icon-s") + "Leer el código</button>" +
      (state.link === "server" ? '<button class="btn block" data-a="try">' + icon("wifi", "icon-s") + "Probar conexión directa</button>" : "") +
      (linked ? '<div style="display:flex;gap:8px">' + (state.link === "disconnected" ? '<button class="btn" style="flex:1" data-a="reconnect">' + icon("link", "icon-s") + "Reconectar</button>" : '<button class="btn" style="flex:1" data-a="disconnect">' + icon("pause", "icon-s") + "Desconectar</button>") +
        '<button class="btn btn-danger" style="flex:1" data-a="unlink">' + icon("unlink", "icon-s") + "Desvincular</button></div>" : "") + "</div>";
    var s = sheet({ title: l.text, subtitle: linked ? "El celular y la computadora" : "Este celular no está vinculado", body: body, foot: foot });
    $(".sheet-head", s.el).insertAdjacentHTML("afterbegin", '<div class="head-icon link-head">' + canPhone(state.link, "lg") + "</div>");
    function setLink(v, msg) { state.link = v; saveState(); paintStatus(); emit(); s.close("pick"); if (msg) toast(msg, { ok: true }); }
    var b;
    if ((b = $('[data-a="read"]', s.el))) b.addEventListener("click", function () { s.close("pick"); setTimeout(readLinkCode, 200); });
    if ((b = $('[data-a="try"]', s.el))) b.addEventListener("click", function () { busy(this, 1400, "Probando…", function () {
      if (state.probe === "ok") setLink("direct", "Ahora se hablan directo");
      else { s.close("pick"); setTimeout(function () { openLink(true); }, 200); }
    }); });
    if ((b = $('[data-a="disconnect"]', s.el))) b.addEventListener("click", function () { setLink("disconnected", "Desconectaste: cada uno sigue por su lado"); });
    if ((b = $('[data-a="reconnect"]', s.el))) b.addEventListener("click", function () { setLink("direct", "Reconectaste: el celular va a la pantalla de la computadora"); });
    if ((b = $('[data-a="unlink"]', s.el))) b.addEventListener("click", function () { s.close("pick"); setTimeout(confirmUnlink, 200); });
  }
  function confirmUnlink() {
    var c = sheet({ title: "¿Desvincular?", subtitle: LINKED_TO, icon: "unlink", tone: "error",
      body: '<p class="t-body" style="margin:0">Dejan de trabajar juntos. Para volver, hay que leer el código otra vez.</p>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-a="ok">' + icon("unlink", "icon-s") + "Desvincular</button>" });
    $('[data-a="ok"]', c.el).addEventListener("click", function () { state.link = "none"; saveState(); paintStatus(); emit(); c.close("ok"); toast("Desvinculaste el celular", { ok: true }); });
  }
  function readLinkCode() {
    if (offline()) { sheet({ title: "Para vincular hace falta internet", icon: "wifi-off", tone: "urgent", body: '<p class="t-body" style="margin:0">Probá cuando vuelva la conexión.</p>' }); return; }
    scanner({ title: "Leé el código de la computadora", qr: true, hint: "Apuntá al código que muestra la computadora", onCode: function () {
      setTimeout(function () {
        if (state.link !== "none") {
          var r = sheet({ title: "¿Reemplazar?", icon: "monitor-smartphone", tone: "urgent", body: '<p class="t-body" style="margin:0">Este celular está vinculado a Chrome en Windows.</p>',
            foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">Reemplazar</button>' });
          $('[data-a="ok"]', r.el).addEventListener("click", function () { r.close("ok"); state.link = "direct"; saveState(); paintStatus(); emit(); toast("Vinculaste el celular con Chrome en Windows", { ok: true }); });
        } else { state.link = "direct"; saveState(); paintStatus(); emit(); toast("Vinculaste el celular con Chrome en Windows", { ok: true }); }
      }, 320);
      return null;
    } });
  }

  /* ---------------- Salir, Avisar, Algo salió mal, los avisos del marco ---------------- */
  function signOut() {
    var c = CONN[state.conn];
    if (!c.pending) { go("sign-in"); return; }
    var d = sheet({ icon: "cloud-upload", tone: "urgent", title: "Hay " + c.pending + " cosas sin mandar",
      body: '<p class="t-body" style="margin:0">Quedan guardadas en este celular, cifradas, y salen solas cuando entres con internet. Otra persona no las ve.</p>',
      foot: '<button class="btn btn-plain" data-close>Quedarme</button><button class="btn btn-primary" data-a="exit">' + icon("log-out", "icon-s") + "Salir igual</button>" });
    $('[data-a="exit"]', d.el).addEventListener("click", function () { d.close("ok"); go("sign-in"); });
  }
  var draftTicket = "";
  function newTicket() {
    var body = h('<div class="stack-lg">' +
      '<div class="segmented block" role="radiogroup"><button class="is-selected" data-type="bug">' + icon("bug", "icon-s") + 'Algo anda mal</button><button data-type="idea">' + icon("sparkles", "icon-s") + "Una mejora</button></div>" +
      '<div class="field"><label for="tk-text">Contá qué pasó</label><textarea id="tk-text" class="textarea" placeholder="Por ejemplo: no me deja poner las cuotas">' + esc(draftTicket) + '</textarea><div class="error-text" hidden>' + icon("circle-alert", "icon-s") + "Escribí qué pasó: es lo único que hace falta.</div></div>" +
      '<div class="field" data-shot><div class="label">La captura <span class="optional">ya tapada</span></div><div style="display:flex;gap:12px;align-items:center">' +
      '<div style="width:64px;height:120px;border-radius:10px;border:1px solid var(--border);background:var(--background);display:grid;align-content:start;gap:5px;padding:8px 6px;flex:none"><b style="height:6px;width:70%;background:var(--sunken-2);border-radius:3px"></b><b style="height:14px;background:var(--surface);border-radius:4px"></b><b style="height:9px;background:var(--ink);opacity:.8;border-radius:3px"></b><b style="height:9px;background:var(--ink);opacity:.8;border-radius:3px;width:60%"></b><b style="height:9px;background:var(--ink);opacity:.8;border-radius:3px;width:80%"></b></div>' +
      '<div style="display:grid;gap:6px;justify-items:start"><span class="t-detail">Sin datos de clientes ni costos.</span><button class="btn sm btn-soft" data-a="drop">' + icon("trash-2", "icon-s") + 'Quitar</button><button class="btn sm btn-plain" data-a="steps">' + icon("list", "icon-s") + "Qué pasos van</button></div></div>" +
      '<ol class="t-detail" data-steps hidden style="margin:6px 0 0;padding-left:20px"><li>Vender · tocó «Cobrar»</li><li>Cobrar · eligió Crédito</li><li>Cobrar · tocó «6 cuotas»</li></ol></div>' +
      '<div class="field"><div class="label">Fotos <span class="optional">hasta 3</span></div><div style="display:flex;gap:8px"><button class="btn sm" style="flex:1" data-a="cam">' + icon("camera", "icon-s") + 'Sacar foto</button><button class="btn sm" style="flex:1" data-a="gal">' + icon("images", "icon-s") + "De la galería</button></div><div class=\"pills\" data-photos></div></div>" +
      '<label class="check"><input type="checkbox"> Me frena el trabajo</label></div>');
    var d = sheet({ title: "Avisar", subtitle: "Te avisamos cuando cambie algo", icon: "message-circle", size: "tall", body: body,
      foot: '<button class="btn btn-plain" data-a="discard">Descartar</button><button class="btn btn-primary" data-a="send">' + icon("send", "icon-s") + "Mandar</button>",
      onClose: function (why) { if (why !== "sent" && why !== "discard") { draftTicket = $("#tk-text", body).value; } } });
    var photos = 0;
    $$("[data-type]", d.el).forEach(function (b) { b.addEventListener("click", function () { $$("[data-type]", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); $('[data-a="steps"]', d.el).hidden = b.dataset.type !== "bug"; }); });
    $('[data-a="drop"]', d.el).addEventListener("click", function () { var s = $("[data-shot]", d.el); s.classList.add("leave-row"); setTimeout(function () { s.remove(); }, 200); });
    $('[data-a="steps"]', d.el).addEventListener("click", function () { var l = $("[data-steps]", d.el); l.hidden = !l.hidden; });
    ["cam", "gal"].forEach(function (k) { $('[data-a="' + k + '"]', d.el).addEventListener("click", function () {
      if (photos >= 3) return; photos++;
      $("[data-photos]", d.el).insertAdjacentHTML("beforeend", '<span class="pill pine pop" style="margin-top:6px">' + icon("image", "icon-s") + "Foto " + photos + "</span>");
      if (photos >= 3) $$('[data-a="cam"],[data-a="gal"]', d.el).forEach(function (b) { b.disabled = true; }), $("[data-photos]", d.el).insertAdjacentHTML("beforeend", '<span class="t-detail" style="margin-top:8px">Van 3: es el tope.</span>');
    }); });
    $('[data-a="discard"]', d.el).addEventListener("click", function () { draftTicket = ""; d.close("discard"); toast("Descartaste el aviso"); });
    $('[data-a="send"]', d.el).addEventListener("click", function () {
      var ta = $("#tk-text", d.el);
      if (!ta.value.trim()) { ta.classList.add("is-invalid"); $(".error-text", d.el).hidden = false; return; }
      draftTicket = ""; d.close("sent");
      if (state.conn === "online") toast("Mandaste el aviso N.º 128", { ok: true }); else toast("Quedó guardado: sale solo al volver internet", { icon: "cloud-upload" });
    });
    return d;
  }
  function somethingWrong() {
    var d = sheet({ icon: "triangle-alert", tone: "error", title: "Algo salió mal", dismissable: false,
      body: '<div class="stack"><p class="t-body" style="margin:0">Lo que hacías sigue como estaba.</p><p class="quiet" style="margin:0;display:flex;align-items:center;gap:8px">Código <b class="num">E-4F2A</b> · hoy 11:32 <button class="help-q" data-help="Si avisás, va la captura tapada: sin datos personales ni costos, márgenes, ganancia, deuda, cierres ni saldos, aunque vos los veas, y los últimos pasos, sin lo que escribiste. «Seguir sin avisar» manda solo el código, la hora y la pantalla." data-help-title="Qué se manda">?</button></p></div>',
      foot: '<button class="btn btn-plain" data-a="skip">Seguir sin avisar</button><button class="btn btn-primary" data-a="report">Avisar y seguir</button>' });
    $('[data-a="skip"]', d.el).addEventListener("click", function () { d.close("ok"); });
    $('[data-a="report"]', d.el).addEventListener("click", function () { d.close("ok"); toast("Avisaste el error E-4F2A", { ok: true }); });
  }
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
    sheet({ icon: "circle-x", tone: "error", title: "Una venta sin conexión no pasó", dismissable: false,
      body: '<dl class="facts stacked"><dt>Qué fue</dt><dd>Venta de ayer 18:40 · $ 32.000</dd><dt>Por qué</dt><dd>La revisaron en «Hecho sin conexión» y la rechazaron.</dd><dt>Qué hizo el sistema</dt><dd>No cuenta en los números: lo que salió del stock se descontó y el dinero quedó como diferencia de caja.</dd></dl>',
      foot: '<button class="btn btn-primary" data-close>Entendido</button>' });
  }
  function reviewNotice() {
    sheet({ icon: "hourglass", tone: "urgent", title: "Una venta sin conexión quedó para revisar", dismissable: false,
      body: '<dl class="facts stacked"><dt>Qué fue</dt><dd>Venta de ayer 18:40 · $ 32.000</dd><dt>Por qué</dt><dd>Sesión cortada: te cortaron las sesiones mientras no había conexión.</dd><dt>Qué pasa ahora</dt><dd>Quedó en «Hecho sin conexión», para que la revise quien tiene «Revisar las anomalías». Mientras tanto la ves «En revisión».</dd></dl>',
      foot: '<button class="btn btn-primary" data-close>Entendido</button>' });
  }
  function newVersion() {
    var el = h('<div class="toast top">' + icon("sparkles", "icon") + '<span>Hay una versión nueva</span><button class="btn sm btn-primary">Actualizar</button><button class="close-x" aria-label="Cerrar" style="width:36px;height:36px">' + icon("x", "icon-s") + "</button></div>");
    device.appendChild(el); requestAnimationFrame(function () { el.classList.add("is-in"); });
    $(".close-x", el).addEventListener("click", function () { el.classList.remove("is-in"); setTimeout(function () { el.remove(); }, 260); });
    $(".btn-primary", el).addEventListener("click", function () { location.reload(); });
  }
  function mustUpdate() {
    var el = h('<div class="blocker"><div class="card raised"><div class="tile action" style="width:56px;height:56px;border-radius:16px">' + icon("refresh-cw", "icon-l") +
      '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">Hay que actualizar <button class="help-q" data-help="El servidor ya no entiende esta versión. Tarda unos segundos y no se pierde nada.">?</button></div><button class="btn btn-primary lg block">Actualizar</button></div></div>');
    device.appendChild(el); paint(el);
    $(".btn-primary", el).addEventListener("click", function () { location.reload(); });
  }
  /* 03 · R1.5: al hacer entrar a otra computadora, el celular avisa una vez, 6 s, con «Desvincular» */
  function relinked() { toast("Ahora este celular está vinculado a Chrome en Windows", { icon: "monitor-smartphone", ms: 6000, action: { label: "Desvincular", fn: confirmUnlink } }); }

  /* ---------------- Sin permiso (02 · R7.7): «La puerta que explica» ---------------- */
  function noPermission(container, o) {
    container.innerHTML = '<div class="card no-permission fade-in"><div class="door">' + icon("lock", "icon-xl") + "</div>" +
      '<h2 class="t-section" style="margin:0">No tenés permiso para ' + o.screen + "</h2>" +
      '<p class="t-body" style="margin:0">Falta «' + o.permission + "»" + (o.purpose ? ": " + o.purpose : "") + ".</p>" +
      '<button class="btn btn-primary block" data-go="sale">Ir a Vender</button><button class="btn block" data-a="copy">' + icon("clipboard-copy", "icon-s") + "Copiar el pedido</button>" +
      // 1.5: quién lo tiene y quién lo da, en un desplegable cerrado
      // 02 · R8.5: sin «Usuarios completo», sin el desplegable de quién lo tiene y quién lo da
      (installed("users-full") ? '<details class="disclosure np-who"><summary>Te lo da Lucía Ferreyra</summary><div class="disclosure-body"><dl class="who"><div><dt>Lo tienen</dt><dd style="margin:0">Administrador (Lucía Ferreyra) · Encargado (Marcos Paz)</dd></div><div><dt>Te lo da</dt><dd style="margin:0">Lucía Ferreyra</dd></div><div><dt>Tus roles</dt><dd style="margin:0">' + person.roles.join(", ") + "</dd></div></dl></div></details>" : "") + "</div>";
    paint(container);
    $('[data-a="copy"]', container).addEventListener("click", function () { toast("Copiaste el pedido: pegalo en un mensaje", { ok: true }); });
  }

  /* ---------------- El lector de códigos (03 · pantalla 2), a pantalla completa ----------------
     FB.scanner({title, continuous, onCode(code) → {name, n, sub} | texto | null, sample() → código, hint, fromComputer, onClose})
     Se prende con el toque que lo abrió; lee uno y se cierra, salvo continuous (Vender, Contar escaneando);
     siempre se puede tipear; sin cámara, dice cómo darle permiso; se apaga a los 2 minutos sin leer. */
  var SAMPLE_CODES = ["7790001000017", "7790001000031", "7790001000024", "7790001000116", "7790001000093"];
  function scanner(o) {
    o = o || {};
    var reads = 0, sampleI = 0, offTimer = null, camOn = !o.fromComputer;
    var el = h('<section class="cam" role="dialog" aria-modal="true" aria-label="Escanear">' +
      '<div class="cam-top"><button class="cam-btn" data-close aria-label="Cerrar">' + icon("x", "icon-l") + '</button><div class="ttl">' + esc(o.title || (o.continuous ? "Escaneá de corrido" : "Escanear")) + '</div><button class="cam-btn" data-a="torch" aria-label="Linterna">' + icon("flashlight", "icon") + "</button></div>" +
      '<div class="cam-view"><div class="feed"><img src="../../common/photos/' + (o.qr ? "lamp" : "screws") + '.webp" alt=""></div><button class="frame" data-a="shot" aria-label="Leer"><span class="beam"></span></button>' +
      '<div class="cam-read"></div><div class="cam-hint">' + esc(o.hint || (o.continuous ? "Cada código que leas va a la lista. Sigue abierta hasta que la cierres." : "Apuntá al código de barras")) + '<br><span class="mock">Maqueta: tocá el recuadro para leer</span></div></div>' +
      '<div class="cam-bottom">' + (o.modes ? '<div class="cam-modes" role="radiogroup" aria-label="Cómo escanear">' + o.modes.map(function (m, i) { return '<button role="radio" aria-checked="' + (i === (o.mode || 0)) + '" data-mode="' + i + '"' + (i === (o.mode || 0) ? ' class="is-on"' : "") + ">" + (m.icon ? icon(m.icon, "icon-s") : "") + m.label + "</button>"; }).join("") + "</div>" : "") +
      '<div class="cam-log" data-log' + (o.continuous ? "" : " hidden") + ">" + icon("vibrate", "icon-s") + "Suena o vibra con cada lectura</div>" +
      '<label class="search" for="cam-code">' + icon("keyboard", "icon") + '<input id="cam-code" inputmode="numeric" enterkeyhint="go" placeholder="O tipeá el código" autocomplete="off"><button class="in-btn" data-a="type" aria-label="Mandar">' + icon("arrow-right", "icon") + "</button></label>" +
      '<div class="error-text" data-err hidden></div></div></section>');
    layerRoot.appendChild(el);
    var api = { el: el, kind: "cam", closed: false, close: function (reason, viaBack) {
      if (api.closed) return; api.closed = true; popLayer(api, viaBack); clearTimeout(offTimer);
      el.classList.remove("is-in"); el.classList.add("is-out"); setTimeout(function () { el.remove(); }, 240);
      if (o.onClose) o.onClose(reason || "cancel", reads);
    } };
    pushLayer(api);
    paint(el);
    var view = $(".cam-view", el), input = $("#cam-code", el);
    function paintCamera() {
      var old = $(".cam-off", view); if (old) old.remove();
      if (state.camera === "denied") {
        view.appendChild(h('<div class="cam-off">' + icon("camera-off", "icon-xl") + '<div class="t-section">No se puede usar la cámara</div><p>Chrome no tiene permiso. Para dárselo:</p><ol><li>Tocá el candado, al lado de la dirección.</li><li>Entrá en «Permisos» y prendé «Cámara».</li><li>Volvé y tocá «Escanear».</li></ol><p>Mientras tanto, tipeá el código abajo.</p></div>'));
      } else if (!camOn) {
        var asked = h('<div class="cam-off">' + icon(o.fromComputer ? "monitor" : "camera", "icon-xl") + '<div class="t-section">' + (o.fromComputer ? "La computadora quiere escanear" : "La cámara se apagó") + "</div><p>" + (o.fromComputer ? "Lo que leas queda en la computadora." : "Pasaron 2 minutos sin leer nada.") + '</p><button class="btn btn-primary lg" data-a="on">' + icon("camera", "icon") + "Abrir la cámara</button></div>");
        view.appendChild(asked); paint(asked);
        $('[data-a="on"]', asked).addEventListener("click", function () { camOn = true; paintCamera(); armOff(); });
      }
      paint(view);
    }
    function armOff() { clearTimeout(offTimer); offTimer = setTimeout(function () { camOn = false; paintCamera(); }, 120000); }
    function showRead(res) {
      var card = $(".cam-read", el);
      if (!res) return;
      if (typeof res === "string") res = { name: res };
      card.className = "cam-read" + (res.tone === "error" ? " err" : "");
      card.innerHTML = '<span class="tile ' + (res.tone === "error" ? "danger" : "") + '">' + icon(res.icon || (res.tone === "error" ? "circle-alert" : "circle-check"), "icon") + '</span><div class="main"><div class="t-row">' + esc(res.name) + '</div><div class="t-detail">' + esc(res.sub || "") + "</div>" +
        (res.actions ? '<div class="row-flex" style="flex-wrap:wrap;margin-top:8px">' + res.actions.map(function (a, i) { return '<button class="btn sm' + (i ? "" : " btn-dark") + '" data-ra="' + i + '">' + a.label + "</button>"; }).join("") + "</div>" : "") +
        "</div>" + (res.n != null ? '<span class="n num">' + res.n + "</span>" : "");
      paint(card);
      $$("[data-ra]", card).forEach(function (b) { b.addEventListener("click", function () { var a = res.actions[+b.dataset.ra]; api.close("action"); setTimeout(a.fn, 260); }); });
      void card.offsetWidth; card.classList.add("is-in");
      clearTimeout(showRead.t); showRead.t = setTimeout(function () { card.classList.remove("is-in"); }, res.actions ? 5000 : o.continuous ? 2600 : 1400);
    }
    function handle(code) {
      if (!code) return;
      var err = $("[data-err]", el); err.hidden = true;
      if (o.qr === false && /^https?:/i.test(code)) { err.innerHTML = icon("circle-alert", "icon-s") + "Eso es un QR: va el código de barras del artículo."; err.hidden = false; return; }
      reads++; vibrate(o.continuous ? 12 : [10, 40, 10]);
      var f = $(".frame", el); f.classList.remove("hit"); void f.offsetWidth; f.classList.add("hit");
      var res = o.onCode ? o.onCode(code) : null;
      armOff();
      if (o.continuous) { showRead(res); var log = $("[data-log]", el); if (log) log.innerHTML = icon("circle-check", "icon-s") + (reads === 1 ? "1 lectura" : reads + " lecturas") + " · sigue abierta"; paint(log); }
      else { showRead(res); if (!(res && res.actions)) setTimeout(function () { api.close("read"); }, 650); }
    }
    $("[data-close]", el).addEventListener("click", function () { api.close("cancel"); });
    /* Cambiar de forma sin cerrar la cámara: lo leído en la forma anterior se da por cerrado */
    if (o.modes) {
      var setMode = function (i) {
        if (o.onClose && reads) o.onClose("mode", reads);
        reads = 0; sampleI = 0;
        var keep = o.modes; ["title", "hint", "continuous", "sample", "onCode", "onClose"].forEach(function (k) { o[k] = keep[i].opts[k]; }); o.modes = keep;
        $(".cam-top .ttl", el).textContent = o.title || "Escanear";
        $(".cam-hint", el).firstChild.textContent = o.hint || "";
        var log = $("[data-log]", el); log.hidden = !o.continuous; log.innerHTML = icon("vibrate", "icon-s") + "Suena o vibra con cada lectura"; paint(log);
        $$("[data-mode]", el).forEach(function (b) { var on = +b.dataset.mode === i; b.classList.toggle("is-on", on); b.setAttribute("aria-checked", on); });
      };
      $$("[data-mode]", el).forEach(function (b) { b.addEventListener("click", function () { if (!b.classList.contains("is-on")) setMode(+b.dataset.mode); }); });
    }
    $('[data-a="torch"]', el).addEventListener("click", function () { this.classList.toggle("is-on"); });
    $('[data-a="shot"]', el).addEventListener("click", function () { if (!camOn || state.camera === "denied") return; handle(o.sample ? o.sample(sampleI++) : SAMPLE_CODES[sampleI++ % SAMPLE_CODES.length]); });
    function typed() { var v = input.value.trim(); if (!v) return; input.value = ""; input.blur(); handle(v); }
    $('[data-a="type"]', el).addEventListener("click", typed);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); typed(); } });
    paintCamera(); if (camOn) armOff();
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("is-in"); }); });
    api.read = handle;
    return api;
  }

  /* ---------------- La foto para la computadora (03 · pantalla 3), lo que se ve en el celular ---------------- */
  function photoRequest(o) {
    o = o || {};
    var what = o.what || "de Martillo carpintero 27 mm";
    var body = h('<div class="stack-lg"><p class="t-body" style="margin:0">' + what + '. Llega a la ficha que la pidió.</p><div data-state></div></div>');
    var s = sheet({ title: "La computadora quiere una foto", icon: "monitor", body: body, dismissable: true, footClass: "stack-foot",
      foot: '<button class="btn btn-dark lg" data-a="cam">' + icon("camera", "icon") + 'Sacar la foto</button><button class="btn lg" data-a="gal">' + icon("images", "icon") + 'Elegir de la galería</button><button class="btn btn-plain" data-close>Cancelar</button>',
      onClose: function (why) { if (why !== "sent") toast("Cancelaste el pedido de la foto, en los dos", { icon: "x" }); } });
    var st = $("[data-state]", s.el), tries = 0;
    function send() {
      tries++;
      // 03 · R10.4: la foto que no sirve no se manda y el pedido sigue abierto para elegir otra
      var FAIL = { heic: "Ese formato no se puede usar: sacala con la cámara", format: "Una foto JPEG, PNG o WebP", big: "La foto es demasiado grande", unreadable: "No se pudo leer la foto", shrink: "No se pudo achicar la foto" };
      if (FAIL[o.fail] && tries === 1) { st.innerHTML = '<div class="notice error fade-in">' + icon("circle-alert", "icon") + '<div class="grow">' + FAIL[o.fail] + '</div></div>'; paint(st); return; }
      $$(".sheet-foot .btn", s.el).forEach(function (b) { b.disabled = true; });
      st.innerHTML = '<div class="fade-in"><div class="row-flex" style="justify-content:space-between;margin-bottom:8px"><b>Mandando la foto…</b><span class="num t-detail" data-p>0 %</span></div><div class="meter"><b data-m style="transform:scaleX(0)"></b></div></div>';
      var p = 0, timer = setInterval(function () {
        p += 20; $("[data-p]", st).textContent = p + " %"; $("[data-m]", st).style.transform = "scaleX(" + p / 100 + ")";
        if (o.fail === "cut" && tries === 1 && p >= 60) { clearInterval(timer); st.innerHTML = '<div class="notice error fade-in">' + icon("wifi-off", "icon") + '<div class="grow">No llegó la foto. Probá de nuevo.</div></div>'; paint(st); $$(".sheet-foot .btn", s.el).forEach(function (b) { b.disabled = false; }); return; }
        if (p >= 100) { clearInterval(timer); s.close("sent"); toast("La foto llegó a la computadora", { ok: true }); }
      }, 260);
    }
    $('[data-a="cam"]', s.el).addEventListener("click", send);
    $('[data-a="gal"]', s.el).addEventListener("click", send);
    return s;
  }

  /* ---------------- Sin conexión (00 · R4.4, R4.5; 15) ----------------
     data-offline="works" en <body>: la pantalla anda sin conexión y solo se pone gris lo que tiene data-net.
     Sin eso, se pone gris la pantalla entera, con lo último que se vio y «Reintentar». El menú, Más, Avisar y
     Salir siguen. data-offline="works" en un botón (o en lo que lo envuelve): ese botón sigue andando aunque la
     pantalla se ponga gris (como en la computadora). La luz en rojo no pone nada gris: se sigue trabajando
     (15 · R10.3). Pasado el tope de horas (15 · R4.4), también se pone gris lo que andaba sin conexión. */
  function dimTree(root, dim) {
    if (!root || !dim) return;
    if (!root.querySelector('[data-offline="works"]')) { root.classList.add("is-offline-dim"); root.dataset.frameDim = "1"; return; }
    Array.prototype.forEach.call(root.children, function (ch) { if (ch.getAttribute("data-offline") !== "works") dimTree(ch, dim); });
  }
  function applyConn() {
    var section = $(".screen"), old = $(".offline-banner.frame-owned");
    if (old) old.remove();
    var off = offline(), limit = state.conn === "limit";
    var works = document.body.dataset.offline === "works" && state.conn !== "nowork";
    var dimAll = off && (!works || limit);
    document.body.classList.toggle("is-offline", off);
    if (!section) return;
    $$("[data-frame-dim]").forEach(function (el) { el.classList.remove("is-offline-dim"); delete el.dataset.frameDim; });
    $$(".screen > *, .ph-actionbar > *").forEach(function (el) { if (!el.classList.contains("offline-banner")) dimTree(el, dimAll); });
    $$(".ph-actions").forEach(function (el) { dimTree(el, dimAll); });
    if (dimAll && !FB.denied) {
      var b = h('<div class="offline-banner frame-owned fade-in ' + (limit ? "red" : "") + '" style="margin-bottom:12px">' + icon(limit ? "triangle-alert" : "wifi-off", "icon") + '<span class="grow">' +
        (limit ? LIMIT_TEXT + ". Lo que tenías queda guardado." : "Sin conexión · lo que ves es de las 11:32 y no se puede cambiar.") + '</span><button class="btn sm">' + icon("refresh-cw", "icon-s") + "Reintentar</button></div>");
      section.insertBefore(b, section.firstChild); paint(b);
      $(".btn", b).addEventListener("click", function () { busy(this, 1400, null, function () { toast("Todavía no hay conexión", { icon: "wifi-off" }); }); });
    }
  }
  function applyEnv() {
    var f = $(".test-frame");
    if (state.env === "test" && !f) device.appendChild(h('<div class="test-frame"><span>Ambiente de prueba · nada de esto es real</span></div>'));
    if (state.env !== "test" && f) f.remove();
  }
  function applyNotice() {
    if (state.notice === "new-version") newVersion();
    else if (state.notice === "must-update") mustUpdate();
    else if (state.notice === "something-wrong") somethingWrong();
    else if (state.notice === "rejected") rejectedNotice();
    else if (state.notice === "review") reviewNotice();
    else if (state.notice === "reconnecting") reconnecting();
    else if (state.notice === "relinked") relinked();
  }
  function applyAsk() {
    if (state.ask === "scan") scanner({ fromComputer: true, title: "Escanear para la computadora", onCode: function (c) { return { name: "Lo leído quedó en la computadora", sub: c }; } });
    else if (state.ask === "photo") photoRequest({});
    else if (/^photo-(heic|format|big|unreadable|shrink)$/.test(state.ask)) photoRequest({ fail: state.ask.slice(6) });
    else if (state.ask === "photo-cut") photoRequest({ fail: "cut" });
  }

  /* ---------------- Los estados de la maqueta ---------------- */
  var extraStates = [];
  function addState(o) { extraStates.push(o); }
  function statesPanel() {
    /* Su hoja va aparte del kit, que la aplicación toma tal cual: la pastilla no es parte del diseño */
    var own = document.querySelector("script[src$=\"phone-frame.js\"]"), sheet = document.createElement("link");
    sheet.rel = "stylesheet"; sheet.href = (own ? own.src.replace(/[^\/]*$/, "") : "") + "phone-mock-states.css"; document.head.appendChild(sheet);
    var tab = h('<button class="mock-states-tab" title="Estados de la maqueta">Estados</button>');
    device.appendChild(tab);
    tab.addEventListener("click", function () {
      var old = $(".mock-states"); if (old) { old.remove(); return; }
      var groups = [
        { id: "persona", label: "Quién entró", options: [["admin", "Administrador · puede todo"], ["seller", "Vendedor · vender y cobrar"], ["buyer", "Compras · la deuda, sin «Cómo va el negocio»"]] },
        { id: "conn", label: "Conexión", options: [["online", "En línea · todo enviado"], ["sending", "Enviando…"], ["offline", "Sin conexión · trabaja sin conexión"], ["red", "Sin mandar hace 4 horas (rojo)"], ["limit", "Pasaron 24 horas sin conexión (tope)"], ["nowork", "Sin conexión · sin «Trabajar sin conexión»"]] },
        { id: "link", label: "La computadora (vínculo)", options: [["direct", "Directo"], ["server", "Por el servidor"], ["disconnected", "Desconectado"], ["waiting", "Esperando a la computadora"], ["nointernet", "Sin internet"], ["none", "Sin vincular"]] },
        { id: "probe", label: "Al probar la conexión directa", options: [["fail", "No se pudo"], ["ok", "Anda"]] },
        { id: "ask", label: "La computadora pide", options: [["none", "Nada"], ["scan", "Escanear"], ["photo", "Una foto"], ["photo-heic", "Una foto (elige una HEIC)"], ["photo-format", "Una foto (elige otro formato, un PDF)"], ["photo-big", "Una foto (de más de 50 megapíxeles)"], ["photo-unreadable", "Una foto (el celular no la puede abrir)"], ["photo-shrink", "Una foto (no se puede achicar)"], ["photo-cut", "Una foto (se corta)"]] },
        { id: "camera", label: "La cámara", options: [["ok", "Con permiso"], ["denied", "Sin permiso del navegador"]] },
        { id: "notice", label: "Avisos del marco", options: [["none", "Ninguno"], ["new-version", "Hay una versión nueva"], ["must-update", "Hay que actualizar"], ["something-wrong", "Algo salió mal"], ["rejected", "Algo sin conexión no pasó"], ["review", "Algo sin conexión quedó para revisar"], ["relinked", "Ahora vinculado a otra computadora"], ["reconnecting", "Reconectando… (se reinicia el servidor)"]] },
        { id: "env", label: "Ambiente", options: [["prod", "Producción"], ["test", "Ambiente de prueba"]] },
        { id: "theme", label: "Modo", value: themeValue, options: [["device", "Como el dispositivo"], ["light", "Claro"], ["dark", "Oscuro"]], onChange: function (v) { window.FBTheme.set(v); } },
        { id: "palette", label: "Paleta", value: function () { return window.FBPalette.get(); }, options: window.FBPalette.list, onChange: function (v) { window.FBPalette.set(v); } },
        EXT_STATE, EXT_REQ_STATE, EXT_NEW_STATE, EYE_STATE
      ].concat(extraStates);
      var p = h('<div class="mock-states"><h4>Estados de la maqueta <button aria-label="Cerrar">×</button></h4></div>');
      groups.forEach(function (g) {
        var cur = g.value !== undefined ? (typeof g.value === "function" ? g.value() : g.value) : state[g.id];
        p.insertAdjacentHTML("beforeend", "<label>" + g.label + '</label><select data-g="' + g.id + '">' + g.options.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cur ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>");
      });
      p.insertAdjacentHTML("beforeend", "<p>No es parte del diseño: sirve para ver cada estado sin servidor.</p>");
      device.appendChild(p);
      $("h4 button", p).addEventListener("click", function () { p.remove(); });
      $$("select", p).forEach(function (s) {
        s.addEventListener("change", function () {
          var g = groups.filter(function (x) { return x.id === s.dataset.g; })[0];
          if (g.onChange) { g.onChange(s.value); return; }
          state[g.id] = s.value; saveState();
          if (g.id === "notice") { p.remove(); applyNotice(); return; }
          if (g.id === "ask") { p.remove(); applyAsk(); return; }
          if (g.id === "persona") { location.reload(); return; }
          applyEnv(); paintStatus(); applyConn(); emit();
        });
      });
    });
  }
  function reloadWith(key, value) { var u = new URL(location.href); u.searchParams.set(key, value); location.href = u.toString(); }

  /* ---------------- Las preferencias de Configuración (04 · R2) ---------------- */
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


  /* ---------------- Piezas que repitieron los bloques (ahora son del kit) ---------------- */
  function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim(); }
  /* «Elegí de la lista», en una hoja: FB.pickFrom({title, subtitle, icon, intro, search: "Buscá…", items: [{value, label, sub, icon, end}],
     current, currentLabel: "El de ahora", onPick(item)}) */
  function pickFrom(o) {
    var body = h('<div class="stack">' + (o.intro ? '<p class="t-body" style="margin:0">' + o.intro + "</p>" : "") +
      (o.search ? '<label class="search" for="pf-q">' + icon("search", "icon") + '<input id="pf-q" placeholder="' + o.search + '" autocomplete="off"></label>' : "") +
      '<div class="list"><div class="menu-list" data-l></div></div></div>');
    var s = sheet({ title: o.title, subtitle: o.subtitle, icon: o.icon || "list", size: o.items.length > 6 ? "tall" : "", body: body });
    function paintList(t) {
      var n = $("[data-l]", s.el), w = norm(t);
      var list = o.items.filter(function (it) { return !w || norm(it.label).indexOf(w) >= 0; });
      n.innerHTML = list.map(function (it) {
        return '<button class="menu-item" data-v="' + it.value + '">' + (it.icon ? icon(it.icon, "icon") : "") + '<span class="grow">' + it.label + (it.sub ? "<small>" + it.sub + "</small>" : "") + "</span>" +
          (it.value === o.current ? '<span class="pill pine sm">' + (o.currentLabel || "El de ahora") + "</span>" : "") + (it.end || "") + "</button>";
      }).join("") || '<div class="t-detail" style="padding:14px 16px">Nada con «' + esc(t) + "».</div>";
      paint(n);
      $$("[data-v]", n).forEach(function (b) { b.addEventListener("click", function () { var it = o.items.filter(function (x) { return String(x.value) === b.dataset.v; })[0]; s.close("pick"); if (o.onPick) setTimeout(function () { o.onPick(it); }, 60); }); });
    }
    paintList("");
    var q = $("#pf-q", s.el); if (q) q.addEventListener("input", function () { paintList(q.value); });
    return s;
  }
  /* El menú de opciones que reemplaza al select: FB.choose({title, subtitle, icon, options: [{value, label, sub}], current,
     currentLabel: "Ahora", onPick(value, option)}). FB.chooseButton({label, disabled, attrs, size}) arma el botón que la abre. */
  function choose(o) {
    return menu({ title: o.title, subtitle: o.subtitle, icon: o.icon, items: o.options.map(function (op) {
      var now = op.value === o.current;
      return { label: op.label, sub: op.sub, icon: op.icon, end: now ? '<span class="pill pine">' + (o.currentLabel || "Ahora") + "</span>" : "",
        onClick: function () { if (!now && o.onPick) o.onPick(op.value, op); } };
    }) });
  }
  function chooseButton(o) {
    return '<button class="pick-btn' + (o.size ? " " + o.size : "") + (o.cls ? " " + o.cls : "") + '"' + (o.attrs || "") + (o.disabled ? " disabled" : "") + ">" + (o.icon ? icon(o.icon, "icon-s") : "") +
      '<span class="grow">' + o.label + "</span>" + (o.disabled ? "" : icon("chevron-down", "icon-s")) + "</button>";
  }
  /* La hoja de una cantidad: FB.askQty({title, subtitle, icon, tone, top, label, unit, value, placeholder, help, extra, ok,
     parse(texto) → {value, error}, calc(r) → HTML, label2(r) → texto del botón, onOk(r, hoja)}) */
  function askQty(o) {
    var body = h('<div class="stack-lg">' + (o.top || "") + '<div class="field"><label for="aq-n">' + o.label + '</label><div class="qty-big"><input id="aq-n" class="input num" inputmode="' + (o.unit === "un." ? "numeric" : "decimal") + '" enterkeyhint="done" autocomplete="off" placeholder="' + (o.placeholder || "") + '" value="' + (o.value != null ? String(o.value).replace(".", ",") : "") + '"><span class="unit">' + o.unit + '</span></div><div class="error-text" hidden></div>' + (o.help ? '<div class="help">' + o.help + "</div>" : "") + '</div><div data-calc></div>' + (o.extra || "") + "</div>");
    var s = sheet({ title: o.title, subtitle: o.subtitle, icon: o.icon || "hash", tone: o.tone, body: body,
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary lg" data-a="ok">' + icon("check", "icon") + '<span data-lab>' + (o.ok || "Listo") + "</span></button>" });
    var inp = $("#aq-n", s.el), err = $(".error-text", s.el);
    setTimeout(function () { inp.focus(); inp.select(); }, 320);
    function check() {
      var r = o.parse(inp.value);
      err.hidden = true; inp.classList.remove("is-invalid");
      if (r.error) { err.innerHTML = icon("circle-alert", "icon-s") + r.error; err.hidden = false; inp.classList.add("is-invalid"); }
      if (o.calc) { var c = o.calc(r), box = $("[data-calc]", s.el); box.innerHTML = c || ""; paint(box); }
      if (o.label2) $("[data-lab]", s.el).textContent = o.label2(r);
      return r;
    }
    inp.addEventListener("input", function () { if (inp.classList.contains("is-invalid") || o.calc) check(); });
    if (o.calc || o.label2) check();
    function ok() { var r = check(); if (r.error) { inp.focus(); return; } o.onOk(r, s); }
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
    $('[data-a="ok"]', s.el).addEventListener("click", ok);
    return s;
  }
  /* La barra de pasos. FB.steps(["El otro", "Cuál queda", …], i): numerada; FB.track(n, i, attrs): en segmentos (el de ahora, a medias);
     FB.stepIn(el, dir): el cuerpo del paso entra de costado (dir < 0, desde la izquierda) */
  function steps(labels, at) {
    return '<div class="steps">' + labels.map(function (l, i) { return (i ? '<span class="sep"></span>' : "") + '<span class="st' + (i === at ? " on" : i < at ? " done" : "") + '" data-st="' + (i + 1) + '"><b>' + (i + 1) + "</b>" + l + "</span>"; }).join("") + "</div>";
  }
  function track(n, at, attrs) {
    var segs = ""; for (var i = 0; i < n; i++) segs += '<span class="seg"><b style="transform:scaleX(' + (i < at ? 1 : i === at ? 0.5 : 0) + ')"></b></span>';
    return '<button class="track"' + (attrs || "") + ">" + segs + "</button>";
  }
  function stepIn(el, dir) { el.classList.remove("step-in-next", "step-in-prev"); void el.offsetWidth; el.classList.add(dir < 0 ? "step-in-prev" : "step-in-next"); }
  /* La tarjeta de un número: FB.kpi({label, icon, value, small, sub, explain, cmp, go, goLabel, tone, wide, apart}). El número se toca y dice
     de dónde sale (00 · R8.1). FB.delta(ahora, antes, subirEsBueno, fmt) y FB.compare([[ahora, antes, "rótulo"]], subirEsBueno, fmt) */
  function kpi(o) {
    return '<div class="kpi' + (o.tone ? " tone-" + o.tone : "") + (o.apart ? " apart" : "") + (o.wide ? " wide" : "") + '">' +
      '<span class="k-label">' + (o.icon ? icon(o.icon, "icon-s") : "") + o.label + "</span>" +
      '<button class="k-value num"' + (o.explain ? ' data-explain="' + o.explain + '"' : "") + '><span class="' + (o.explain ? "explain" : "") + '">' + o.value + "</span>" + (o.small ? "<small>" + o.small + "</small>" : "") + "</button>" +
      (o.sub ? '<span class="k-sub">' + o.sub + "</span>" : "") + (o.cmp || "") +
      (o.go ? '<button class="k-go" data-goto="' + o.go + '">' + (o.goLabel || "Ver") + icon("chevron-right", "icon-s") + "</button>" : "") + "</div>";
  }
  function pct(x) { return (x * 100).toFixed(1).replace(".", ",").replace(/,0$/, "") + " %"; }
  function delta(cur, other, goodUp, fmt) {
    if (other == null || !other) return '<span class="kpi-delta none">sin datos</span>';
    var ch = (cur - other) / Math.abs(other);
    if (Math.abs(ch) < 0.0005) return '<span class="kpi-delta">igual</span>';
    var up = ch > 0, good = goodUp === undefined ? null : (up === goodUp);
    return '<span class="kpi-delta ' + (good === null ? "" : good ? "good" : "bad") + '">' + icon(up ? "trending-up" : "trending-down", "icon-s") + (up ? "+" : "−") + (fmt || pct)(Math.abs(ch)) + "</span>";
  }
  function compare(lines, goodUp, fmt) {
    return '<div class="kpi-cmp">' + lines.filter(Boolean).map(function (l) { return '<div class="kpi-cmp-line">' + delta(l[0], l[1], goodUp, fmt) + '<span class="vs">' + l[2] + "</span></div>"; }).join("") + "</div>";
  }
  /* La barra del período: FB.periodBar({options: [[id, "Hoy"], …], current, against: HTML, stamp: texto, fixed: texto, left: HTML}).
     Los botones llevan data-period; quien la usa escucha el toque */
  function periodBar(o) {
    var left = o.left || (o.fixed ? '<div class="period-fixed">' + icon("calendar", "icon-s") + o.fixed + "</div>" :
      '<div class="segmented block period-seg" role="radiogroup" aria-label="Período">' + o.options.map(function (p) {
        return '<button class="' + (o.current === p[0] ? "is-selected" : "") + '" data-period="' + p[0] + '" role="radio" aria-checked="' + (o.current === p[0]) + '">' + p[1] + "</button>";
      }).join("") + "</div>" + (o.against ? '<div class="period-against">' + o.against + "</div>" : ""));
    return '<div class="period-bar">' + left + (o.stamp ? '<div class="period-stamp">' + icon("clock", "icon-s") + o.stamp + "</div>" : "") + "</div>";
  }

  /* Las marcas de lo hecho sin conexión, iguales en toda la aplicación (15 · R10.2, R10.5; 13 · R11.2):
     FB.unsentPill() «Sin mandar», lo propio que todavía no salió; FB.reviewPill() «En revisión», lo que espera que lo
     acepten o lo rechacen (sin poder cambiarlo: quien lo usa apaga sus acciones). */
  function unsentPill(sm) { return '<span class="pill outline' + (sm ? " sm" : "") + ' unsent">' + icon("cloud-upload", "icon-s") + "Sin mandar</span>"; }
  function reviewPill(sm) { return '<span class="pill urgent' + (sm ? " sm" : "") + ' in-review">' + icon("hourglass", "icon-s") + "En revisión</span>"; }

  /* ---------------- Arranque ---------------- */
  var FB = window.FB = {
    $: $, $$: $$, h: h, esc: esc, icon: icon, money: money, moneyHtml: moneyHtml, qty: qty, thousands: thousands,
    state: state, can: can, on: function (fn) { listeners.push(fn); }, go: go, titleOf: titleOf, reloadWith: reloadWith,
    sheet: sheet, page: page, menu: menu, dialog: dialog, drawer: drawer, popover: popover, explain: explain, toast: toast, busy: busy,
    top: topLayer, decorate: paint, addState: addState, newTicket: newTicket, somethingWrong: somethingWrong, noPermission: noPermission,
    scanner: scanner, photoRequest: photoRequest, signOut: signOut, person: function () { return PEOPLE[state.persona] || PEOPLE.admin; }, PEOPLE: PEOPLE, PARTS: PARTS,
    offline: offline, limit: function () { return state.conn === "limit"; }, vibrate: vibrate, setCount: setCount, count: countOf, permName: permName, PERMISSIONS: PERM, prefs: prefs, time: fmtTime,
    closePopovers: function () {}, list: function () {}, mark: function () {}, clearMark: function () {}, onKey: null, phone: true,
    norm: norm, pickFrom: pickFrom, choose: choose, chooseButton: chooseButton, askQty: askQty, steps: steps, track: track, stepIn: stepIn,
    kpi: kpi, delta: delta, compare: compare, periodBar: periodBar, help: help, placeInk: function () { remeasureInk(); },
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
    if (document.body.dataset.frame === "none") {
      device = h('<div class="ph-device"><div class="ph-scroll" style="height:100%"></div></div>'); app = h('<div></div>');
      var m = $("#screen"); if (m) device.firstChild.appendChild(m);
      document.body.insertBefore(device, document.body.firstChild);
      layerRoot = h('<div class="layer-root" style="position:fixed"></div>'); device.appendChild(layerRoot);
      toastStack = h('<div class="toast-stack" style="position:fixed"></div>'); device.appendChild(toastStack);
      person = PEOPLE[state.persona]; paint(device);
      if (document.body.dataset.states === "on") statesPanel();   // las páginas sin marco que igual muestran sus estados (19 · autorizar)
      document.dispatchEvent(new CustomEvent("fb:ready")); return;
    }
    soonSetup();
    var denied = buildFrame();
    FB.denied = denied;
    applyEnv(); statesPanel();
    if (!prefs().motion) document.body.classList.add("motion-off");
    if (!denied) { if (FB.ready) FB.ready(); document.dispatchEvent(new CustomEvent("fb:ready")); }
    new MutationObserver(function () { queueMask(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    queueMask();
    applyConn();
    FB.on(function () { applyConn(); });
    setTimeout(function () { applyNotice(); applyAsk(); }, 450);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
