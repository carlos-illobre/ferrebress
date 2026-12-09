/* Ferrebress · Versión 3 · El kit
   El marco de cada dispositivo y las piezas que usa cualquier pantalla:

     V3.screen({ id, title, perm, cases, render })   arma el marco (el plano, la cajonera, el foco, las latas, el gafete)
                                                     y llama a render(main) con el mostrador vacío
     V3.sheet({ title, body, foot, width })          la hoja en la tablilla, encima de todo; devuelve { el, close }
     V3.done(texto, deshacer)                        el talón con «Deshacer», 5 segundos
     V3.note(texto)                                  el talón sin «Deshacer»
     V3.busy(boton, ms, texto)                       la espera: la tuerca a los 300 ms y el bulón a 1 s (00 · R7)
     V3.cajon(grupos)                                el cajón de abajo: lo que antes era el «…» de la pantalla
     V3.flipRow(html del frente, acciones)           una tarjeta con dorso: lo que antes era el «…» de un renglón
     V3.scanner({ continuous, onRead })              el lector de códigos (03 · R9)
     V3.noPermission(main, permiso, título)          la puerta con llave y el anotador (00 · R1.8, 02 · R7.7)
     V3.somethingWrong()                             «Algo salió mal» (00 · R9.5)
     V3.avisar()                                     el aviso nuevo completo: «Avisar» (12 · R2.2)
     V3.go(id, params), V3.param(k)                  navegar llevando algo elegido (también «case»)
     … y las piezas que comparten todas las pantallas: ver «Las piezas» más abajo
     V3.markList(contenedor, selector)               las flechas recorren una lista (00 · R2.4)

   El estado de la maqueta (quién entró, la conexión, el vínculo, los avisos y los casos) lo cambia el panel
   «Estados», que no es parte de la aplicación. */
(function () {
  "use strict";
  var V3 = window.V3, S = V3.S, esc = V3.esc, icon = V3.icon, art = V3.art, money = V3.money;
  var DEV = document.body.getAttribute("data-device") === "phone" ? "phone" : "desktop";
  V3.device = DEV;
  var READY = window.V3_READY || [];
  var cur = { id: null, room: null, opts: null };

  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }
  V3.h = h;
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  V3.$ = $; V3.$$ = $$;

  /* ================================================================ Lo pendiente y la conexión */
  var PENDING = [
    ["Venta de $ 18.500 en efectivo", "hoy 11:42", "money"],
    ["Retiro de $ 50.000 · Depósito en el banco", "hoy 11:10", "mail"],
    ["Conteo de Pasillo 2 · Herramientas, 5 de 11", "hoy 9:05", "box"]
  ];
  function netText() {
    if (S.net === "on") return { t: "En línea", s: "todo enviado", tone: "on" };
    if (S.net === "sending") return { t: "Enviando…", s: "", tone: "sending" };
    if (S.net === "late") return { t: "Sin conexión", s: PENDING.length + " por enviar · hace más de 24 h", tone: "late" };
    return { t: "Sin conexión", s: PENDING.length + " por enviar", tone: "off" };
  }
  var LINK = {
    none: ["Sin vincular", "Este dispositivo trabaja solo."],
    direct: ["Directo", "Hablan por el Wi-Fi del local, sin pasar por internet."],
    server: ["Por el servidor", "No se encontraron por el Wi-Fi: hablan por internet, a través del servidor."],
    off: ["Desconectado", "Están vinculados, pero cada uno trabaja por su lado hasta que toques «Reconectar»."],
    waiting: [DEV === "phone" ? "Esperando a la computadora" : "Esperando al celular", DEV === "phone" ? "La computadora no tiene Ferrebress abierto." : "El celular no tiene Ferrebress abierto."],
    nonet: ["Sin internet", "No se ven por el Wi-Fi y no hay internet para encontrarse."]
  };
  V3.linked = function () { return S.link !== "none"; };
  V3.linkReady = function () { return S.link === "direct" || S.link === "server"; };
  V3.online = function () { return S.net === "on" || S.net === "sending"; };

  /* ================================================================ El marco */
  function roomButton(r, active) {
    var n = V3.roomCount(r.id, DEV);
    return '<button class="room' + (active ? " is-here" : "") + '" data-room="' + r.id + '" aria-current="' + (active ? "page" : "false") + '" title="' + esc(r.name) + '">' +
      '<span class="window">' + art.room(r.id) + '<span class="night"></span>' + (active ? '<span class="pin" aria-hidden="true"><span>Estás acá</span></span>' : "") + "</span>" +
      '<span class="plaque">' + esc(r.name) + "</span>" + (n ? '<span class="badge room-badge">' + n + "</span>" : "") + '<span class="menu-letter">' + r.key + "</span></button>";
  }
  function drawerButton(d, active) {
    return '<button class="drawer' + (active ? " is-open" : "") + (d.soon ? " is-soon" : "") + '" data-go="' + d.id + '" data-drawer="' + d.id + '"' + (d.fixed ? " data-fixed" : "") + (active ? ' aria-current="page"' : "") + ">" +
      '<span class="lip"></span><span class="label">' + esc(d.name) + "</span>" + '<span class="knob"></span>' +
      (d.count ? '<span class="badge drawer-badge ' + (d.tone === "own" ? "own" : "") + '">' + d.count + "</span>" : "") + "</button>";
  }
  function fixtures() {
    var n = netText(), L = LINK[S.link], me = V3.me();
    var bulb = '<button class="fixture bulb ' + n.tone + '" data-open="pending" title="La conexión">' + art.bulb(n.tone) +
      '<span class="cap"><b>' + n.t + "</b>" + (n.s ? "<small>" + n.s + "</small>" : "") + "</span></button>";
    var cans = '<button class="fixture cans ' + S.link + '" data-open="link" title="El vínculo con el ' + (DEV === "phone" ? "la computadora" : "celular") + '">' + art.cans(S.link) +
      '<span class="cap"><b>' + L[0] + "</b>" + (V3.linkReady() ? "<small>" + (S.link === "server" ? "3 KB/min" : "0 KB/min") + "</small>" : "") + "</span></button>";
    if (DEV === "phone") return { bulb: S.net === "on" ? "" : bulb, cans: cans };
    var badge = '<button class="fixture person" data-open="person" title="Tu sesión">' + art.badge(me.initials) + '<span class="cap"><b>' + esc(me.name.split(" ")[0]) + "</b><small>" + esc(me.roles) + "</small></span></button>";
    return { bulb: bulb, cans: cans, badge: badge };
  }

  function buildFrame(o) {
    var rooms = V3.roomsFor(DEV), room = o.room, drawers = V3.drawersOf(room, DEV);
    var fx = fixtures();
    var app;
    if (DEV === "desktop") {
      app = h('<div class="app' + (S.folded ? " folded" : "") + '">' +
        '<aside class="plan tex-dark" aria-label="El plano del local">' +
          '<div class="shop-sign"><span class="screw"></span><span class="screw"></span><b>Ferrebress</b><small>ferretería</small><span class="screw"></span><span class="screw"></span></div>' +
          '<nav class="rooms">' + rooms.map(function (r) { return roomButton(r, r.id === room); }).join("") + "</nav>" +
          '<button class="fold" data-fold title="Plegar el plano">' + icon("chevL") + "<span>Plegar el plano</span></button>" +
        "</aside>" +
        '<header class="wall"><nav class="cabinet tex-dark" aria-label="Los cajones de ' + esc(o.roomName) + '">' + drawers.map(function (d) { return drawerButton(d, d.id === o.drawer); }).join("") + "</nav>" +
          '<div class="fixtures">' + fx.bulb + fx.cans + fx.badge + "</div></header>" +
        '<main class="counter tex-counter" id="main"></main></div>');
    } else {
      app = h('<div class="app">' +
        '<header class="top"><div class="ttl"><h1 class="hand">' + esc(o.title) + '</h1><div class="link-line">' + fx.cans + "</div></div>" + fx.bulb + "</header>" +
        '<nav class="cabinet tex-dark" aria-label="Los cajones">' + drawers.map(function (d) { return drawerButton(d, d.id === o.drawer); }).join("") + "</nav>" +
        '<main class="counter tex-counter" id="main"></main>' +
        '<nav class="plan tex-dark" aria-label="El plano del local">' + rooms.map(function (r) { return roomButton(r, r.id === room); }).join("") + "</nav></div>");
    }
    document.body.appendChild(app);
    if (drawers.length < 2 && DEV === "desktop") $(".cabinet", app).classList.add("single");
    if (drawers.length < 2 && DEV === "phone") $(".cabinet", app).hidden = true;
    requestAnimationFrame(function () { fitDrawers(o); });
    window.addEventListener("resize", function () { fitDrawers(o); });
    return app;
  }

  /* Los cajones que no entran van a un cajón «Más» al final (00 · R1.11). Si el abierto está ahí, su nombre se
     escribe en «Más» (cortado con «…» si es largo). En el celular, Caja es un cajón fijo al lado de Vender y nunca
     va a «Más» (00 · R1.1, R1.11). El número de «Más» suma los de los cajones que guarda; se ve entero. */
  function fitDrawers(o) {
    var cab = $(".cabinet"); if (!cab || cab.hidden) return;
    var old = $(".drawer.more-drawer", cab); if (old) old.parentNode.removeChild(old);
    var ds = $$(".drawer", cab); ds.forEach(function (d) { d.hidden = false; });
    function over() {
      if (cab.scrollWidth > cab.clientWidth + 1) return true;
      var m = $(".more-drawer", cab); return !!m && m.getBoundingClientRect().right > cab.getBoundingClientRect().right - 8;   // que se vea el número entero
    }
    if (!over()) return;
    var more = h('<button class="drawer more-drawer" data-open="more-drawers"><span class="lip"></span><span class="label"><span class="more-open"></span><span class="more-word">Más ▾</span></span><span class="knob"></span></button>');
    cab.appendChild(more);
    var hidden = [];
    function paint() {
      var open = hidden.filter(function (d) { return d.classList.contains("is-open"); })[0];
      var on = $(".more-open", more); on.textContent = open ? $(".label", open).textContent : ""; on.hidden = !open; on.title = on.textContent;
      more.classList.toggle("is-open", !!open);
      var n = hidden.reduce(function (a, d) { var b = $(".badge", d); return a + (b && !b.classList.contains("own") ? +b.textContent : 0); }, 0);
      var ob = $(".badge", more); if (ob) ob.parentNode.removeChild(ob);
      if (n) more.appendChild(h('<span class="badge drawer-badge">' + n + "</span>"));
    }
    var movable = ds.filter(function (d, i) { return i > 0 && !d.hasAttribute("data-fixed"); });
    for (var i = movable.length - 1; i >= 0 && over(); i--) { movable[i].hidden = true; hidden.unshift(movable[i]); paint(); }
    paint();
    more._hidden = hidden;
  }

  /* ================================================================ La pantalla */
  V3.screen = function (o) {
    o.drawer = o.drawer || o.id;
    o.room = o.room || V3.roomOf(o.drawer) || "more";
    if (DEV === "phone" && o.room === "cash") {   // en el celular, Caja es un cajón de Vender: lo de Caja abre ese cajón
      o.room = "sell";
      if (!V3.drawersOf("sell", DEV).some(function (d) { return d.id === o.drawer; })) o.drawer = "cash-register";
    }
    var R = V3.ROOMS.filter(function (r) { return r.id === o.room; })[0];
    o.roomName = R ? R.name : "";
    o.title = o.title || o.roomName;
    cur.id = o.id; cur.room = o.room; cur.opts = o;
    document.title = o.title + " · Ferrebress v3";
    if (S.net === "off" || S.net === "late") document.body.classList.add("offline");
    if (S.ow) document.body.classList.add("works-offline");
    var app = buildFrame(o);
    var main = $("#main", app);
    if (o.perm && !V3.can(o.perm)) V3.noPermission(main, o.perm, o.title);
    else if (o.needsNet && !V3.online()) offlineScreen(main, o);
    else o.render(main);
    statesPanel(o);
    notices();
    if (S.env === "test") testTape();
    catalogCopy(o.id);
    if (DEV === "desktop") { var f = $(".counter [data-autofocus]"); if (f && !document.querySelector(".sheet")) setTimeout(function () { f.focus(); }, 30); }
    return main;
  };

  /* La copia del catálogo (15 · pantalla 5, R6.2, R6.6): en las pantallas que la usan, con «Trabajar sin conexión»
     y sin internet, una etiqueta de cartón colgada del borde dice de cuándo es la copia. Vieja, se pone ámbar y
     ofrece «Ponerla al día con datos», con cuánto baja. Se sigue trabajando igual. */
  var COPY_SCREENS = ["sale", "charge", "products", "stock", "receive-goods", "count", "customers", "customer"];
  function catalogCopy(id) {
    if (!S.ow || V3.online() || COPY_SCREENS.indexOf(id) < 0) return;
    var old = S.copy === "old";
    var tag = h('<div class="copy-tag' + (old ? " old" : "") + '" role="status"><span class="copy-hole"></span>' + icon(old ? "warning" : "clock") +
      '<span class="copy-txt"><b>' + (old ? "La copia es del viernes 4/12" : "Copia de hoy, 8:02") + "</b>" +
      (old ? "<small>Los precios y el stock pueden estar viejos.</small>" : "<small>Trabajás con la copia de este dispositivo.</small>") + "</span>" +
      (old ? '<button class="btn sm" data-copy-up>' + icon("refresh") + "Ponerla al día con datos · baja 14 MB</button>" : "") + "</div>");
    document.body.appendChild(tag);
    var b = $("[data-copy-up]", tag);
    if (b) b.onclick = function () { V3.busy(b, 1400, "Bajando la copia…"); setTimeout(function () { tag.classList.remove("old"); $(".copy-txt", tag).innerHTML = "<b>Copia de hoy, 12:14</b><small>Al día: la bajaste con datos.</small>"; b.remove(); V3.done("La copia quedó al día."); }, 1500); };
  }

  /* La pantalla que necesita conexión, sin conexión: lo último que se vio, apagado, con el cartel colgado */
  function offlineScreen(main, o) {
    o.render(main);
    $$(":scope > *", main).forEach(function (el) { el.classList.add("net-gray"); });
    main.appendChild(h('<div class="hanging-sign anim-drop"><span class="cords"></span><div class="board"><b class="hand">Sin conexión</b><span>Lo que ves es de las 11:58. Para usar esta pantalla hace falta internet.</span>' +
      '<button class="btn sm" data-retry>' + icon("refresh") + "Reintentar</button></div></div>"));
  }

  /* ================================================================ Navegar
     V3.go(id)                    ir a otra pantalla, con lo de siempre (quién entró, la conexión, el vínculo)
     V3.go(id, { p: "hammer" })   y además lo que se elige: el producto, el pedido, el sector… y también «case»
     V3.param(k)                  lo que trajo la dirección
     [data-go="id"]               un toque; con data-gowith="id" y data-sup, data-p, data-list, data-id, data-case,
                                  lleva también lo elegido */
  var Q0 = new URLSearchParams(location.search);
  V3.param = function (k) { return Q0.get(k); };
  V3.go = function (id, params) {
    if (!id) return;
    if (id === "manual") { V3.note("El manual todavía no está: dice «Pronto»."); return; }
    if (READY.indexOf(id) < 0) { console.warn("V3.go: «" + id + "» no está en ready.js"); V3.note("Esa pantalla todavía no está."); return; }
    var q = new URLSearchParams(V3.carry().replace(/^\?/, ""));
    Object.keys(params || {}).forEach(function (k) { if (params[k] != null && params[k] !== "") q.set(k, params[k]); });
    var s = q.toString();
    location.href = "../" + id + "/index.html" + (s ? "?" + s : "");
  };
  var GO_KEYS = ["sup", "p", "list", "id", "case", "sid", "order", "tab", "sector"];
  function goParams(t) { var x = {}; GO_KEYS.forEach(function (k) { var v = t.getAttribute("data-" + k); if (v) x[k] = v; }); return x; }
  function firstDrawer(roomId) { var d = V3.drawersOf(roomId, DEV)[0]; return d ? d.id : null; }

  /* ================================================================ Lo que se abre encima */
  var layers = [];
  function pushLayer(el, close) { layers.push({ el: el, close: close }); }
  function popLayer(el) { layers = layers.filter(function (l) { return l.el !== el; }); }
  V3.closeTop = function () { var l = layers[layers.length - 1]; if (l) { l.close(); return true; } return false; };
  V3.hasLayer = function () { return layers.length > 0; };

  /* La hoja: un papel en una tablilla con clip */
  V3.sheet = function (o) {
    var veil = h('<div class="veil"></div>');
    var el = h('<section class="sheet anim-in ' + (o.cls || "") + '" role="dialog" aria-modal="true" aria-label="' + esc(o.title || "") + '">' +
      (DEV === "desktop" ? '<span class="clip"></span>' : '<span class="grip"></span>') +
      '<div class="sheet-head">' + (o.icon || "") + "<h2>" + esc(o.title || "") + '</h2><button class="btn icon round sm" data-close title="Cerrar (Esc)">' + icon("x") + "</button></div>" +
      '<div class="sheet-body"></div>' + (o.foot === false ? "" : '<div class="sheet-foot"></div>') + "</section>");
    if (DEV === "desktop") el.style.width = (o.width || 560) + "px";
    var body = $(".sheet-body", el);
    if (typeof o.body === "string") body.innerHTML = o.body; else if (o.body) body.appendChild(o.body);
    if (o.foot && $(".sheet-foot", el)) { var f = $(".sheet-foot", el); if (typeof o.foot === "string") f.innerHTML = o.foot; else f.appendChild(o.foot); }
    document.body.appendChild(veil); document.body.appendChild(el);
    requestAnimationFrame(function () { veil.classList.add("on"); });
    var closed = false;
    function close(why) {
      if (closed) return; closed = true; popLayer(el);
      veil.classList.remove("on"); el.style.transition = "transform .22s, opacity .22s"; el.style.transform = "translateY(30px)"; el.style.opacity = "0";
      setTimeout(function () { veil.remove(); el.remove(); }, 230);
      if (o.onClose) o.onClose(why);
    }
    veil.addEventListener("click", function () { close("outside"); });
    $("[data-close]", el).addEventListener("click", function () { close("x"); });
    pushLayer(el, close);
    if (DEV === "desktop") setTimeout(function () { var f = $("[data-autofocus]", el) || $("input", el); if (f) f.focus(); }, 60);
    return { el: el, body: body, foot: $(".sheet-foot", el), close: close };
  };

  /* El globo de un objeto del marco (el foco, las latas, el gafete): una tarjeta colgada de un hilo */
  function popover(anchor, html, cls) {
    closePopovers();
    var el = h('<div class="popover card ' + (cls || "") + '" role="dialog">' + html + "</div>");
    document.body.appendChild(el);
    var r = anchor.getBoundingClientRect(), w = el.offsetWidth;
    var left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    var top = r.bottom + 10;
    if (DEV === "phone") { left = 8; el.style.width = (window.innerWidth - 16) + "px"; }
    el.style.left = left + "px"; el.style.top = top + "px";
    el.style.setProperty("--ax", (r.left + r.width / 2 - left) + "px");
    el.classList.add("anim-drop");
    function close() { el.remove(); popLayer(el); document.removeEventListener("pointerdown", outside, true); }
    function outside(e) { if (!el.contains(e.target) && !anchor.contains(e.target)) close(); }
    setTimeout(function () { document.addEventListener("pointerdown", outside, true); }, 0);
    pushLayer(el, close);
    el._close = close; el._anchor = anchor;
    return el;
  }
  function closePopovers() { $$(".popover").forEach(function (p) { if (p._close) p._close(); }); }

  /* El talón (con o sin «Deshacer») */
  function dock() { var d = $(".stub-dock"); if (!d) { d = h('<div class="stub-dock" aria-live="polite"></div>'); document.body.appendChild(d); } return d; }
  V3.done = function (msg, undo, ms) {
    var d = dock(); $$(".stub", d).forEach(function (s) { s.remove(); });   // un aviso con «Deshacer» a la vez (07 · R1.4)
    var el = h('<div class="stub">' + icon("check") + '<span class="msg">' + msg + "</span>" + (undo ? '<button class="stamp red" data-undo>' + icon("undo") + "Deshacer</button>" : "") + '<span class="fuse"></span></div>');
    if (ms) $(".fuse", el).style.animationDuration = ms + "ms";
    d.appendChild(el);
    var t = setTimeout(go, ms || 5000);
    function go() { clearTimeout(t); el.classList.add("out"); setTimeout(function () { el.remove(); }, 320); }
    if (undo) $("[data-undo]", el).addEventListener("click", function () { go(); undo(); V3.note("Listo, quedó como estaba."); });
    return { close: go };
  };
  V3.note = function (msg) {
    var d = dock(); var el = h('<div class="stub note">' + icon("info") + '<span class="msg">' + msg + '</span><span class="fuse"></span></div>');
    $(".fuse", el).style.animationDuration = "3500ms"; d.appendChild(el);
    setTimeout(function () { el.classList.add("out"); setTimeout(function () { el.remove(); }, 320); }, 3500);
  };

  /* La espera (00 · R7): nada antes de 300 ms, la tuerca en el botón, y pasado 1 s, el bulón con lo que se hace */
  V3.busy = function (btn, ms, label) {
    ms = ms || 1400;
    return new Promise(function (res) {
      var orig = btn ? btn.innerHTML : null, bar = null;
      var t1 = setTimeout(function () { if (btn) { btn.classList.add("is-busy"); btn.innerHTML = '<span class="spin-nut"></span>' + orig; } }, 300);
      var t2 = setTimeout(function () {
        bar = h('<div class="busy-bar"><span>' + esc(label || "Un momento…") + '</span><div class="bolt run" style="--w:220px"><span class="nut"></span></div></div>');
        document.body.appendChild(bar);
      }, 1000);
      setTimeout(function () { clearTimeout(t1); clearTimeout(t2); if (btn) { btn.classList.remove("is-busy"); btn.innerHTML = orig; } if (bar) bar.remove(); res(); }, ms);
    });
  };

  /* ================================================================ El cajón de abajo (el «…» de la pantalla, 00 · R2.14) */
  V3.cajon = function (groups, opts) {
    opts = opts || {};
    var handle = h('<button class="cajon-handle" data-screen-drawer title="Otras cosas (Alt + .)"><span class="pull"></span><span class="txt">' + esc(opts.label || "Otras cosas") + "</span></button>");
    handle.addEventListener("click", function () { V3.openCajon(groups, opts); });
    return handle;
  };
  V3.openCajon = function (groups, opts) {
    opts = opts || {};
    var gs = groups.map(function (g) {
      var items = g.items.filter(function (it) { return !it.perm || V3.can(it.perm); });
      if (!items.length) return "";
      return '<div class="cj-group"><div class="cj-title">' + esc(g.title) + '</div><div class="cj-items">' + items.map(function (it, i) {
        return '<button class="cj-item' + (it.needsNet ? '" data-needs-net="1' : "") + '" data-cj="' + esc(it.label) + '">' + '<span class="cj-ico">' + icon(it.icon || "chevR") + "</span><span>" + esc(it.label) + (it.sub ? "<small>" + esc(it.sub) + "</small>" : "") + '</span><span class="cj-letter">' + (it.letter || it.label[0]) + "</span></button>";
      }).join("") + "</div></div>";
    }).join("");
    var veil = h('<div class="veil cj-veil"></div>');
    var el = h('<section class="cajon-open" role="menu" aria-label="Otras cosas"><div class="cj-front"><span class="pull"></span>' + esc(opts.label || "Otras cosas") + '</div><div class="cj-box">' + gs + "</div></section>");
    document.body.appendChild(veil); document.body.appendChild(el);
    var main = $("#main").getBoundingClientRect();
    if (DEV === "desktop") { el.style.left = (main.left + main.width / 2 - 260) + "px"; }
    requestAnimationFrame(function () { veil.classList.add("on"); el.classList.add("on"); });
    var all = []; groups.forEach(function (g) { g.items.forEach(function (it) { if (!it.perm || V3.can(it.perm)) all.push(it); }); });
    function close() { popLayer(el); veil.classList.remove("on"); el.classList.remove("on"); setTimeout(function () { veil.remove(); el.remove(); }, 250); document.removeEventListener("keydown", keys, true); }
    veil.addEventListener("click", close);
    $$(".cj-item", el).forEach(function (b, i) { b.addEventListener("click", function () { close(); var it = all[i]; if (it.onClick) it.onClick(); else if (it.go) V3.go(it.go); }); });
    var items = $$(".cj-item", el), m = 0;
    function mark(i) { items.forEach(function (b) { b.classList.remove("is-marked"); }); m = (i + items.length) % items.length; if (items[m]) items[m].classList.add("is-marked"); }
    if (DEV === "desktop") { mark(0); document.body.classList.remove("mouse"); }
    function keys(e) {
      if (e.key === "ArrowDown") { mark(m + 1); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === "ArrowUp") { mark(m - 1); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === "Enter") { items[m].click(); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === "Escape") { close(); e.preventDefault(); e.stopPropagation(); }
      else if (e.key.length === 1 && !e.altKey && !e.ctrlKey) { var L = e.key.toUpperCase(); var k = items.filter(function (b) { return $(".cj-letter", b).textContent === L; })[0]; if (k) { k.click(); e.preventDefault(); e.stopPropagation(); } }
    }
    document.addEventListener("keydown", keys, true);
    pushLayer(el, close);
  };

  /* ================================================================ La tarjeta con dorso (el «…» de un renglón) */
  V3.flipRow = function (front, actions, opts) {
    opts = opts || {};
    var acts = actions.filter(function (a) { return !a.perm || V3.can(a.perm); });
    var el = h('<div class="flip row-flip ' + (opts.cls || "") + '"' + (opts.id ? ' data-id="' + esc(opts.id) + '"' : "") + '><div class="flip-inner"><div class="face front card">' + front +
      (acts.length ? '<button class="dogear" data-flip title="Dar vuelta: más cosas (Alt + .)"><span class="sr">Dar vuelta</span></button>' : "") + "</div>" +
      '<div class="face back"><div class="back-title"><span>' + esc(opts.backTitle || "Del otro lado") + '</span><button class="btn ghost sm" data-unflip>' + icon("flip") + "Dar vuelta</button></div>" +
      acts.map(function (a, i) { return '<button class="stamp ' + (a.tone || "") + '" data-act="' + i + '"' + (a.needsNet ? " data-needs-net" : "") + ">" + icon(a.icon || "chevR") + esc(a.label) + "</button>"; }).join("") + "</div></div></div>");
    $$("[data-act]", el).forEach(function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); el.classList.remove("is-flipped"); var a = acts[+b.getAttribute("data-act")]; if (a.onClick) a.onClick(el); }); });
    return el;
  };

  /* ================================================================ Algo salió mal (00 · R9.5) */
  V3.somethingWrong = function () {
    var s = V3.sheet({ title: "Algo salió mal", icon: "", width: 520, cls: "wrong-sheet",
      body: '<div class="wrong">' + art.screwBroken() + '<p>Se rompió algo de nuestro lado, no de lo que hiciste. Lo que tenías en pantalla no se perdió.</p>' +
        '<div class="ticket wrong-ticket"><div>Código <b>E-4F21</b></div><div>Hoy 11:58</div></div>' +
        '<p class="muted small">Si lo avisás, mandamos una foto de la pantalla con los datos tapados y los últimos pasos que diste.</p></div>',
      foot: '<button class="btn" data-close-s>Seguir sin avisar</button><button class="btn main" data-key="A" data-send>' + icon("mailbox") + "Avisar y seguir</button>" });
    $("[data-close-s]", s.el).addEventListener("click", function () { s.close(); });
    $("[data-send]", s.el).addEventListener("click", function () { s.close(); dropLetter(); V3.done("El aviso quedó en el buzón: lo ves en Mejoras y errores."); });
  };
  function dropLetter() {
    var l = h('<div class="flying-letter">' + icon("mail") + "</div>"); document.body.appendChild(l); setTimeout(function () { l.remove(); }, 900);
  }

  /* ================================================================ Las piezas que comparten todas las pantallas
     Eran de un bloque y ahora son del kit: una sola versión de cada una.

     V3.gafete(persona, tam), V3.roleTag(rol, apagado)   el gafete con la cinta de su color; el llaverito de un rol
     V3.confirm({ title, text, ok, no, danger, art })     una hoja que pregunta; devuelve una promesa
     V3.noPermission(main, permiso, título, { what })     la puerta con llave y el anotador de 02 · R7.7
     V3.lostPermission(main, { perm, what, by, role })    «Ya no tenés permiso»: la mecha de 5 s, que se frena mientras se lee
     V3.openNewTicket(o), V3.avisar()                     el aviso nuevo completo (12 · pantalla 2)
     V3.photoRequest(o), V3.linkQR(), V3.readCode()       la foto pedida al celular; el código para vincular y leerlo
     V3.stepper({ value, unit, min, sm })                 el aumentador − y +: anda solo y avisa con el evento «input»
     V3.bigStamp(texto, tono, tam)                        el sello grande de goma (green, red, blue, gray, amber)
     V3.taped(grande)                                     la cinta de papel que tapa un importe
     V3.flipCard({ front, actions, backTitle, cls })      la tarjeta (o la tabla) con la esquina doblada que se da vuelta
     V3.period.id(), V3.period.set(id), V3.PERIODS        el período de Negocio, el mismo en todas sus pestañas (14 · R10.1)
     V3.dial(paradas), V3.wireDial(raíz, paradas, alElegir, { onRange })   la perilla del período
     V3.calendar(día, nombre del día, mes, chico)          el almanaque de taco
     V3.addingTape(renglones), V3.explain(título, renglones, nota, pie)    la tira de la sumadora: de dónde sale un número
     V3.vfd(rótulo, importe, debajo)                       el visor verde de la registradora */

  /* ---------------- Las personas y los roles (los mismos de Usuarios, 02) ---------------- */
  V3.TONES = { 1: "#1d4f91", 2: "#8d6a1f", 3: "#3f9a4f", 4: "#b4602d", 5: "#7b4bb0", 6: "#1b8a8a", 7: "#8e7c69" };
  V3.ROLE_INFO = {
    super: { name: "Superadministrador", color: "#c9a14a" }, admin: { name: "Administrador", color: "#1d4f91" },
    seller: { name: "Vendedor", color: "#3f9a4f" }, deposit: { name: "Depósito", color: "#b4602d" }, manager: { name: "Encargado de turno", color: "#7b4bb0" }
  };
  V3.STAFF = [
    { id: "lf", name: "Lucía Ferreyra", initials: "LF", roles: ["admin"], tone: 1 }, { id: "hb", name: "Héctor Bustos", initials: "HB", roles: ["super"], tone: 2 },
    { id: "an", name: "Ana Núñez", initials: "AN", roles: ["seller", "deposit"], tone: 3 }, { id: "cs", name: "Carla Sosa", initials: "CS", roles: ["seller"], tone: 4 },
    { id: "mp", name: "Marcos Paz", initials: "MP", roles: ["seller"], tone: 5 }, { id: "tr", name: "Tomás Rivas", initials: "TR", roles: ["deposit"], tone: 6 }
  ];
  var ROLE_PERMS = {
    seller: ["Vender", "Vender en cuenta corriente", "Registrar devoluciones", "Cobrar cuentas corrientes", "Cerrar la caja", "Mover dinero de la caja", "Contar stock", "Recibir mercadería", "Ver procesos"],
    deposit: ["Ajustar stock", "Contar stock", "Recibir mercadería", "Encargar compras", "Ver procesos", "Trabajar sin conexión"],
    manager: ["Vender", "Poner precio a mano", "Hacer descuentos sobre el tope", "Ver las ventas del día", "Anular ventas del día", "Registrar devoluciones", "Cerrar la caja", "Mover dinero de la caja", "Ver los cierres de caja", "Ver clientes"]
  };
  function roleHas(r, perm) {
    if (r === "super") return true;
    if (r === "admin") return ["Cambiar la clave de la IA", "Cargar el certificado de ARCA"].indexOf(perm) < 0;
    return (ROLE_PERMS[r] || []).indexOf(perm) >= 0;
  }
  V3.gafete = function (p, size, extra) {
    var c = p.tone ? V3.TONES[p.tone] : "#6d757c", ini = esc(p.initials || "?");
    return '<svg class="a-gaf ' + (size || "") + " " + (extra || "") + '" viewBox="0 0 44 58" aria-hidden="true"><path d="M10 0l12 16L34 0" fill="none" stroke="' + c + '" stroke-width="4"/><rect x="18" y="13" width="8" height="6" rx="1" fill="#a9b0b6" stroke="#2a2119" stroke-width="1"/>' +
      '<rect x="4" y="18" width="36" height="38" rx="4" fill="#fffbf2" stroke="#2a2119" stroke-width="1.5"/><rect x="4" y="18" width="36" height="9" rx="3" fill="' + c + '"/>' +
      '<circle cx="22" cy="37" r="7" fill="#e2b47c" stroke="#2a2119"/><text x="22" y="53" font-family="Ticket, monospace" font-weight="700" font-size="8.5" text-anchor="middle" fill="#2a2119">' + ini + "</text></svg>";
  };
  V3.roleTag = function (r, off) {
    if (typeof r === "string") r = V3.ROLE_INFO[r];
    if (!r) return "";
    return '<span class="a-rtag' + (off ? " off" : "") + '" style="--rc:' + r.color + '"><i class="ring"></i><b>' + esc(r.name) + "</b></span>";
  };
  V3.confirm = function (o) {
    return new Promise(function (res) {
      var s = V3.sheet({ title: o.title, width: o.width || 460, body: '<div class="a-confirm">' + (o.art || "") + "<p>" + o.text + "</p></div>",
        foot: '<button class="btn" data-n>' + esc(o.no || "No, dejar") + '</button><button class="btn ' + (o.danger ? "danger" : "main") + '" data-y>' + (o.okIcon ? icon(o.okIcon) : "") + esc(o.ok || "Sí") + "</button>",
        onClose: function () { res(false); } });
      $("[data-n]", s.el).onclick = function () { s.close(); };
      $("[data-y]", s.el).onclick = function () { var c = s.close; o.onClose = null; res(true); c("ok"); };
      if (DEV === "desktop") setTimeout(function () { $("[data-y]", s.el).focus(); }, 60);
    });
  };

  /* ---------------- Sin permiso (00 · R1.8, 02 · R7.7): la puerta con llave y, al lado, el anotador ----------------
     Qué falta, qué deja hacer, quién lo tiene (por rol, con sus gafetes), quién lo puede dar, tus llaveros,
     «Volver a Vender» y «Copiar el pedido», que arranca la hoja del anotador. */
  V3.noPermission = function (main, perm, title, o) {
    o = o || {};
    var perms = Array.isArray(perm) ? perm : [perm], p0 = perms[0];
    var me = V3.STAFF.filter(function (x) { return x.name === V3.me().name; })[0] || { roles: S.who === "admin" ? ["admin"] : ["seller"] };
    var what = o.what || ("entrar a " + (title || "esta pantalla"));
    var rings = ["super", "admin", "manager", "deposit", "seller"].filter(function (r) { return perms.some(function (p) { return roleHas(r, p); }); }).map(function (r) {
      var ps = V3.STAFF.filter(function (x) { return x.roles.indexOf(r) >= 0; });
      return '<div class="np-ring">' + V3.roleTag(r) + '<span class="np-faces">' + ps.map(function (x) { return V3.gafete(x, "sm") + "<small>" + esc(x.name.split(" ")[0]) + "</small>"; }).join("") + "</span></div>";
    }).join("");
    var givers = V3.STAFF.filter(function (x) { return x.roles.indexOf("admin") >= 0 || x.roles.indexOf("super") >= 0; });
    main.innerHTML = "";
    main.classList.add("np-screen");
    main.appendChild(h('<div class="np-wrap anim-rise">' +
      '<div class="np-door"><span class="np-frame"></span><span class="np-leaf"><i></i><i></i><i></i><i></i></span><span class="np-knob"></span><span class="np-lock">' + art.padlock() + "</span>" +
      '<div class="np-sign"><span class="np-cords"></span><b class="hand">No tenés permiso</b><span>para ' + esc(what) + "</span></div></div>" +
      '<div class="np-pad"><span class="np-spiral"></span><div class="np-page" data-page>' +
      '<p class="np-miss">Hace falta <b>«' + esc(perms.join("» o «")) + '»</b></p>' + (o.desc ? '<p class="np-what">' + icon(o.icon || "key") + esc(o.desc) + "</p>" : "") +
      "<h4>Lo tienen</h4><div class=\"np-rings\">" + rings + "</div>" +
      '<h4>Te lo puede dar</h4><div class="np-givers">' + givers.map(function (x) { return '<span class="np-giver">' + V3.gafete(x, "sm") + "<b>" + esc(x.name) + "</b></span>"; }).join("") +
      "<small>" + (DEV === "desktop" ? "Quien tiene «Administrar roles», en Más → Usuarios → Roles." : "En Usuarios → Roles.") + "</small></div>" +
      '<h4>Tus llaveros</h4><div class="np-mine">' + me.roles.map(function (r) { return V3.roleTag(r); }).join("") + "</div></div>" +
      '<div class="np-btns"><button class="btn main" data-go="sale" data-key="V">' + icon("back") + 'Ir a Vender</button><button class="btn" data-copy data-key="C">' + icon("a-copy") + "Copiar el pedido</button></div></div></div>"));
    $("[data-copy]", main).onclick = function () {
      var txt = "Hola, soy " + V3.me().name + ". Para " + what + " en Ferrebress me hace falta el permiso «" + p0 + "». ¿Me lo podés dar? Se da en Más → Usuarios → Roles.";
      try { if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(function () {}); } catch (e) { /* sin portapapeles en la maqueta */ }
      var page = $("[data-page]", main), tear = page.cloneNode(true); tear.classList.add("np-tear"); page.parentNode.appendChild(tear);
      setTimeout(function () { if (tear.parentNode) tear.parentNode.removeChild(tear); }, 900);
      V3.done("Copiado el pedido: pegalo en un mensaje a " + esc(givers[0].name) + ". La aplicación no lo manda.");
    };
  };
  /* «Ya no tenés permiso» (02 · R7.8): la puerta se cierra sola y la mecha lleva a Vender en 5 s. Mientras se lee
     (el puntero o el dedo sobre el anotador, o la marca del teclado ahí), la mecha se frena. */
  V3.lostPermission = function (main, o) {
    o = o || {};
    var left = 5, paused = false;
    main.innerHTML = "";
    main.classList.add("np-screen");
    main.appendChild(h('<div class="np-wrap lost"><div class="np-door closing"><span class="np-frame"></span><span class="np-leaf"><i></i><i></i><i></i><i></i></span><span class="np-knob"></span><span class="np-lock">' + art.padlock() + "</span>" +
      '<div class="np-sign"><span class="np-cords"></span><b class="hand">Ya no tenés permiso</b><span>para ' + esc(o.what || "contar stock") + "</span></div></div>" +
      '<div class="np-pad" data-pad><span class="np-spiral"></span><div class="np-page"><p class="np-miss"><b>' + esc(o.by || "Lucía Ferreyra") + "</b> te sacó el rol <b>" + esc(V3.ROLE_INFO[o.role || "deposit"].name) + "</b>.</p>" +
      '<h4>Tenías</h4><div class="np-mine">' + V3.roleTag("seller") + V3.roleTag(o.role || "deposit") + '</div><h4>Tenés</h4><div class="np-mine">' + V3.roleTag("seller") + V3.roleTag(o.role || "deposit", true) + "</div>" +
      '<p class="np-what">' + icon("check") + (DEV === "desktop" ? "Lo que estabas haciendo en otra parte sigue como lo dejaste: la venta del mostrador está ahí." : "Lo demás sigue como lo dejaste.") + "</p></div>" +
      '<div class="np-fuse"><span class="np-fuse-cord" data-fuse></span><span class="np-spark"></span><small data-left>Vamos a Vender en 5 s</small></div>' +
      '<div class="np-btns"><button class="btn main" data-go="sale" data-key="V">' + icon("back") + "Ir a Vender</button></div></div></div>"));
    var pad = $("[data-pad]", main), cord = $("[data-fuse]", main), lbl = $("[data-left]", main);
    function pause(on) { paused = on; pad.classList.toggle("is-paused", on); cord.style.animationPlayState = on ? "paused" : "running"; if (on) lbl.textContent = "En pausa mientras leés · " + left + " s"; }
    pad.addEventListener("pointerenter", function () { pause(true); });
    pad.addEventListener("pointerleave", function () { pause(false); });
    pad.addEventListener("focusin", function () { pause(true); });
    pad.addEventListener("focusout", function () { pause(false); });
    var t = setInterval(function () {
      if (!document.body.contains(lbl)) { clearInterval(t); return; }
      if (paused) return;
      left--; lbl.textContent = left > 0 ? "Vamos a Vender en " + left + " s" : "Vamos…";
      if (left <= 0) { clearInterval(t); V3.go("sale"); }
    }, 1000);
  };

  /* ---------------- El aviso nuevo (12 · pantalla 2): la carta que se echa al buzón ----------------
     La estampilla (Algo anda mal o Quiero una mejora, 12 · R2.2), el texto, la foto de la pantalla ya tapada, hasta 3
     fotos, los pasos, «Me frena el trabajo». Lo escrito queda guardado si se cierra sin mandar. */
  function loadDraft() { try { return JSON.parse(sessionStorage.getItem("v3a-draft") || "null"); } catch (e) { return null; } }
  function saveDraft(d) { try { sessionStorage.setItem("v3a-draft", JSON.stringify(d)); } catch (e) { /* nada */ } }
  function dropDraft() { try { sessionStorage.removeItem("v3a-draft"); } catch (e) { /* nada */ } }
  V3.openNewTicket = function (o) {
    o = o || {};
    var D = DEV === "desktop";
    var d = o.edit ? { kind: o.edit.kind, text: o.edit.text, photos: [], shot: true, blocks: !!o.edit.blocks } : (loadDraft() || { kind: "bad", text: "", photos: [], shot: !!o.fromAvisar, blocks: false });
    if (o.fromAvisar) d.shot = true;
    var MAX = 3;
    var s = V3.sheet({ title: o.edit ? "Cambiar el aviso sin mandar" : "Nuevo aviso", width: 640, cls: "tk-new", onClose: function (why) { if (why !== "sent" && why !== "trash") saveDraft(d); },
      body: '<div class="tk-letter">' +
        '<div class="tk-kinds" role="radiogroup" aria-label="Qué es">' +
        '<button class="tk-kindc" role="radio" data-k="bad">' + art.screwBroken() + "<b>Algo anda mal</b></button>" +
        '<button class="tk-kindc" role="radio" data-k="idea">' + art.bulb("on") + "<b>Quiero una mejora</b></button></div>" +
        '<label class="field tk-ta"><textarea rows="4" placeholder="Contalo como se lo contarías a un compañero" ' + (D ? "data-autofocus" : "") + ">" + esc(d.text) + "</textarea></label><div data-err></div>" +
        '<div class="tk-media"><div class="tk-shotw" data-shotw></div><div class="tk-pols" data-pols></div></div>' +
        '<div class="tk-addrow" data-add></div><div data-stepsw></div>' +
        '<button class="tk-blockbtn" data-block role="switch"><span class="tk-tape">Me frena el trabajo</span><small>Marcalo si no podés seguir trabajando por esto.</small></button></div>',
      foot: '<button class="btn ghost" data-trash>' + icon("trash") + 'Descartar</button><span class="grow"></span><button class="btn main" data-send data-key="M">' + icon("a-send") + "Mandar</button>" });
    var el = s.el, ta = $("textarea", el);
    function draw() {
      $$("[data-k]", el).forEach(function (b) { var on = b.getAttribute("data-k") === d.kind; b.classList.toggle("is-on", on); b.setAttribute("aria-checked", on); });
      $("[data-shotw]", el).innerHTML = d.shot ? '<figure class="tk-shot"><span class="tk-fake"><i></i><i class="cov"></i><i></i><i class="cov"></i><i></i></span><figcaption>La pantalla, con los datos tapados</figcaption><button class="btn sm" data-noshot>' + icon("x") + "Quitar</button></figure>" : "";
      $("[data-pols]", el).innerHTML = d.photos.map(function (p, i) { return '<figure class="tk-pol" style="--r:' + ((i % 2) ? 3 : -3) + 'deg"><img src="../../common/photos/' + p + '.webp" alt=""><button class="tk-x" data-rm="' + i + '" aria-label="Quitar la foto">' + icon("x") + "</button></figure>"; }).join("");
      var full = d.photos.length >= MAX;
      $("[data-add]", el).innerHTML = '<span class="tk-addlbl">' + icon("camera") + (full ? "Van " + MAX + " de " + MAX + " fotos" : "Fotos, si querés (" + d.photos.length + " de " + MAX + ")") + "</span>" +
        '<button class="btn sm" data-gal' + (full ? " disabled" : "") + ">" + icon("a-folder") + (D ? "Elegir un archivo" : "De la galería") + "</button>" +
        (D ? '<button class="btn sm" data-ask' + (full ? " disabled" : "") + ">" + icon("phone") + "Pedírsela al celular</button>" : '<button class="btn sm" data-cam' + (full ? " disabled" : "") + ">" + icon("camera") + "Con la cámara</button>");
      $("[data-stepsw]", el).innerHTML = d.kind === "bad" ? '<details class="tk-steps"><summary>' + icon("list") + "Qué pasos van</summary><ol class=\"ticket\"><li>11:56 · Vender · tocó «Cobrar»</li><li>11:57 · Cobrar · eligió «Débito»</li><li>11:57 · Cobrar · tocó «Cuotas»</li><li>11:58 · Cobrar · tocó «Cobrar»</li></ol><small>Sin lo que escribiste y sin tu sesión.</small></details>" : "";
      var bb = $("[data-block]", el); bb.classList.toggle("is-on", d.blocks); bb.setAttribute("aria-checked", d.blocks);
      var ns = $("[data-noshot]", el); if (ns) ns.onclick = function () { d.shot = false; draw(); };
      $$("[data-rm]", el).forEach(function (b) { b.onclick = function () { d.photos.splice(+b.getAttribute("data-rm"), 1); draw(); }; });
      var g = $("[data-gal]", el); if (g) g.onclick = picker;
      var c = $("[data-cam]", el); if (c) c.onclick = function () { addPhoto(["pliers", "measuring-tape", "screws"][d.photos.length % 3]); };
      var a = $("[data-ask]", el); if (a) a.onclick = function () { V3.photoRequest({ "for": "para el aviso", photo: "pliers", onPhoto: function () { addPhoto("pliers"); } }); };
    }
    function addPhoto(p) { if (d.photos.length >= MAX) return; d.photos.push(p); draw(); }
    function picker() {
      var g = V3.sheet({ title: D ? "Elegir un archivo" : "La galería", width: 460, foot: false, body: '<div class="ap-gal">' + [["hammer", "JPG", ""], ["lamp", "PNG", ""], ["screws", "WebP", ""], ["paint", "HEIC", "Una foto JPEG, PNG o WebP: esa no se puede usar."], ["nails", "PDF", "Una foto JPEG, PNG o WebP: esa no se puede usar."]]
        .map(function (p) { return '<button class="ap-ph" data-ph="' + p[0] + '" data-err="' + esc(p[2]) + '"><img src="../../common/photos/' + p[0] + '.webp" alt=""><span>' + p[1] + "</span></button>"; }).join("") + "</div>" });
      $$("[data-ph]", g.el).forEach(function (b) { b.onclick = function () { g.close(); var e = b.getAttribute("data-err"), er = $("[data-err]", el); if (e) er.innerHTML = '<p class="err-note">' + icon("warning") + esc(e) + "</p>"; else { er.innerHTML = ""; addPhoto(b.getAttribute("data-ph")); } }; });
    }
    $$("[data-k]", el).forEach(function (b) { b.onclick = function () { d.kind = b.getAttribute("data-k"); draw(); }; });
    ta.oninput = function () { d.text = ta.value; if (ta.value.trim()) $("[data-err]", el).innerHTML = ""; };
    $("[data-block]", el).onclick = function () { d.blocks = !d.blocks; draw(); };
    $("[data-trash]", el).onclick = function () {
      el.classList.add("anim-crumple"); dropDraft();
      setTimeout(function () { s.close("trash"); if (o.edit && o.onTrash) o.onTrash(); V3.note(o.edit ? "Lo tiraste: no se manda." : "Descartado: no queda nada escrito."); }, 450);
    };
    $("[data-send]", el).onclick = function () {
      if (!d.text.trim()) { $("[data-err]", el).innerHTML = '<p class="err-note">' + icon("warning") + "Contá qué pasó, aunque sea en dos palabras.</p>"; ta.focus(); return; }
      V3.busy(this, V3.online() ? 700 : 200, "Mandando…").then(function () {
        dropDraft();
        var fly = h('<div class="tk-fly">' + icon("mail") + "</div>"); document.body.appendChild(fly); setTimeout(function () { if (fly.parentNode) fly.parentNode.removeChild(fly); }, 900);
        s.close("sent");
        if (o.onSent) o.onSent(d);
        if (V3.online()) V3.done("Mandado: es el aviso <b>59</b>. Lo seguís en Mis avisos.");
        else V3.note("Quedó guardado, ya tapado: sale solo cuando vuelva la conexión.");
      });
    };
    draw();
    return s;
  };
  V3.avisar = function () { return V3.openNewTicket({ fromAvisar: true }); };

  /* ---------------- La foto para la computadora (03 · pantalla 3, R10) ----------------
     Computadora: el tendedero que cruza abajo, con un broche y una polaroid que se revela cuando llega la foto; la
     pantalla de arriba se sigue usando y Esc la descuelga. Celular: la cámara de rollo con «Sacar la foto»,
     «Elegir de la galería» y «Cancelar»; mientras viaja, el rollo avanza. */
  var photoBusy = null;
  function photoUrl(n) { return "../../common/photos/" + n + ".webp"; }
  function photoDesk(o) {
    var st = S.link === "none" ? "none" : S.link === "waiting" || S.link === "nonet" ? "closed" : S.link === "off" ? "paused" : "wait";
    var el = h('<div class="ap-line" role="status" aria-live="polite"><span class="ap-rope"></span><div class="ap-in">' +
      '<div class="ap-polaroid"><span class="ap-pin"></span><span class="ap-pic"></span><span class="ap-cap"></span></div><div class="ap-txt"></div><div class="ap-acts"></div></div></div>');
    document.body.appendChild(el); document.body.classList.add("ap-open");
    var pic = $(".ap-pic", el), txt = $(".ap-txt", el), acts = $(".ap-acts", el), pol = $(".ap-polaroid", el), timer = null;
    function close(why) {
      clearTimeout(timer); document.removeEventListener("keydown", key, true);
      el.classList.add("out"); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); document.body.classList.remove("ap-open"); }, 260); photoBusy = null;
      if (why === "cancel") V3.note("Pedido cancelado: se cerró también en el celular.");
    }
    function key(e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close("cancel"); } }
    document.addEventListener("keydown", key, true);
    function draw() {
      pol.className = "ap-polaroid" + (st === "sending" ? " sending" : st === "arrived" ? " dev" : st === "failed" ? " fail" : "");
      var forTxt = o["for"] ? " " + esc(o["for"]) : "";
      var T = {
        wait: ["Esperando la foto del celular…", "Sacala o elegila en el celular" + forTxt + "."],
        sending: ["Mandando la foto… 40 %", "Viaja " + (S.link === "server" ? "por el servidor" : "directo por el Wi-Fi") + "."],
        arrived: ["Llegó la foto", ""],
        failed: ["No llegó la foto. Probá de nuevo.", "El pedido sigue abierto en el celular."],
        none: ["Vinculá el celular", "La foto se saca con el celular. Mientras, elegí un archivo."],
        closed: ["Abrí Ferrebress en el celular", "El pedido espera hasta 10 minutos."],
        paused: ["El espejo está en pausa", "Reanudalo para pedirle la foto al celular."]
      }[st];
      txt.innerHTML = "<b>" + T[0] + "</b>" + (T[1] ? "<span>" + T[1] + "</span>" : "") + (st === "sending" ? '<span class="ap-bar"><i style="transform:scaleX(.4)"></i></span>' : "");
      $(".ap-cap", el).textContent = st === "arrived" ? "¡Listo!" : st === "none" ? "" : "Foto" + (o["for"] ? " " + o["for"] : "");
      var b = [];
      if (st === "none") b.push('<button class="btn sm" data-a="link">' + icon("phone") + "Vincular el celular</button>", '<button class="btn sm" data-a="file">' + icon("a-folder") + "Elegir un archivo</button>");
      if (st === "paused") b.push('<button class="btn sm" data-a="resume">' + icon("link") + "Reanudar</button>");
      if (st === "wait" || st === "failed") b.push('<span class="ap-sim">Maqueta: <button data-a="ok">llega</button> · <button data-a="fail">no llega</button></span>');
      if (st !== "arrived") b.push('<button class="btn sm" data-a="cancel">' + (st === "none" ? "Cerrar" : "Cancelar") + " <kbd>Esc</kbd></button>");
      acts.innerHTML = b.join("");
      $$("[data-a]", acts).forEach(function (x) { x.onclick = function () { act(x.getAttribute("data-a")); }; });
    }
    function act(a) {
      if (a === "cancel") close(st === "none" ? "" : "cancel");
      else if (a === "link") { close(""); V3.linkQR(); }
      else if (a === "file") { close(""); if (o.onFile) o.onFile(); else V3.note("Se abre el explorador para elegir la foto."); }
      else if (a === "resume") { st = "wait"; draw(); V3.note("Reanudado: el espejo volvió."); }
      else if (a === "ok") { st = "sending"; draw(); timer = setTimeout(function () { st = "arrived"; pic.style.backgroundImage = "url(" + photoUrl(o.photo || "hammer") + ")"; draw(); timer = setTimeout(function () { close(""); if (o.onPhoto) o.onPhoto(photoUrl(o.photo || "hammer")); }, 1500); }, 1200); }
      else if (a === "fail") { st = "sending"; draw(); timer = setTimeout(function () { st = "failed"; draw(); }, 900); }
    }
    draw();
    return { close: close };
  }
  function photoPhone(o) {
    var s = V3.sheet({ title: "La computadora quiere una foto", cls: "ap-sheet", foot: false, onClose: function () { photoBusy = null; },
      body: '<div class="ap-cam"><div class="ap-camera"><span class="ap-lens"><i></i></span><span class="ap-flash"></span><span class="ap-shutter"></span></div>' +
        '<p class="ap-for">Una foto <b>' + esc(o["for"] || "") + '</b></p><div class="ap-msg" data-msg></div>' +
        '<div class="ap-film" data-film hidden><span class="ap-roll"><i style="transform:scaleX(.4)"></i></span><b>Mandando la foto… 40 %</b></div>' +
        '<div class="ap-btns" data-btns><button class="btn main lg" data-shot>' + icon("camera") + 'Sacar la foto</button><button class="btn" data-gal>' + icon("a-folder") + 'Elegir de la galería</button><button class="btn ghost" data-cancel>Cancelar</button></div></div>' });
    var msg = $("[data-msg]", s.el), film = $("[data-film]", s.el), btns = $("[data-btns]", s.el);
    function bad(t) { msg.innerHTML = '<p class="err-note">' + icon("warning") + esc(t) + "</p>"; }
    function send(fail) {
      msg.innerHTML = ""; btns.hidden = true; film.hidden = false; $(".ap-camera", s.el).classList.add("click");
      setTimeout(function () {
        if (fail) { film.hidden = true; btns.hidden = false; bad("No llegó la foto. Probá de nuevo."); return; }
        s.close("sent"); photoBusy = null; V3.done("La foto llegó a la computadora."); if (o.onPhoto) o.onPhoto(photoUrl(o.photo || "hammer"));
      }, 1400);
    }
    $("[data-shot]", s.el).onclick = function () { send(S["case"] === "photo-fail"); };
    $("[data-cancel]", s.el).onclick = function () { s.close(); photoBusy = null; V3.note("Pedido cancelado: se cerró también en la computadora."); };
    $("[data-gal]", s.el).onclick = function () {
      var g = V3.sheet({ title: "La galería", cls: "ap-gal-sheet", foot: false, body: '<div class="ap-gal">' +
        [["hammer", "JPEG", ""], ["pliers", "HEIC", "Ese formato no se puede usar: sacala con la cámara"], ["measuring-tape", "64 MP", "La foto es demasiado grande"], ["screws", "GIF", "Una foto JPEG, PNG o WebP"], ["paint", "Dañada", "No se pudo leer la foto"], ["lamp", "PNG", ""]]
          .map(function (p) { return '<button class="ap-ph" data-ph="' + p[0] + '" data-err="' + esc(p[2]) + '"><img src="' + photoUrl(p[0]) + '" alt=""><span>' + p[1] + "</span></button>"; }).join("") + "</div>" });
      $$("[data-ph]", g.el).forEach(function (b) { b.onclick = function () { g.close(); var e = b.getAttribute("data-err"); if (e) bad(e); else { o.photo = b.getAttribute("data-ph"); send(false); } }; });
    };
    return { close: s.close };
  }
  V3.photoRequest = function (o) {
    o = o || {};
    if (photoBusy) { V3.note("Ya hay un pedido de foto esperando: terminalo o cancelalo."); return null; }
    photoBusy = DEV === "desktop" ? photoDesk(o) : photoPhone(o);
    return photoBusy;
  };

  /* ---------------- El código para vincular (03 · R1.3 a R1.7) ---------------- */
  function qrSvg(seed) {
    var n = 25, cell = 8, k = seed * 7919 + 13, out = "";
    function r() { k = (k * 9301 + 49297) % 233280; return k / 233280; }
    function finder(x, y) { return '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + 7 * cell + '" height="' + 7 * cell + '" fill="#111"/><rect x="' + (x + 1) * cell + '" y="' + (y + 1) * cell + '" width="' + 5 * cell + '" height="' + 5 * cell + '" fill="#fff"/><rect x="' + (x + 2) * cell + '" y="' + (y + 2) * cell + '" width="' + 3 * cell + '" height="' + 3 * cell + '" fill="#111"/>'; }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inF && r() > .52) out += '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + cell + '" height="' + cell + '"/>';
    }
    return '<svg viewBox="-16 -16 ' + (n * cell + 32) + " " + (n * cell + 32) + '" class="ap-qr" aria-label="Código para vincular"><rect x="-16" y="-16" width="' + (n * cell + 32) + '" height="' + (n * cell + 32) + '" fill="#fff"/><g fill="#111">' + out + "</g>" + finder(0, 0) + finder(n - 7, 0) + finder(0, n - 7) + "</svg>";
  }
  V3.linkQR = function () {
    if (DEV === "phone") { V3.readCode(); return; }
    if (!V3.online()) { V3.note("Para vincular hace falta internet. Probá cuando vuelva la conexión."); return; }
    var seed = 7, left = 60, t;
    var s = V3.sheet({ title: "Vincular el celular", width: 560, cls: "ap-qr-sheet", onClose: function () { clearInterval(t); },
      body: '<div class="ap-qrwrap"><div class="ap-qrcard"><span class="ap-hang"></span><div data-qr>' + qrSvg(seed) + '</div><div class="ap-sand"><span class="ap-sand-run" data-run></span></div><small data-left>Se renueva en 60 s</small></div>' +
        '<ol class="ap-steps"><li>' + icon("phone") + "<span>En el celular, entrá a Ferrebress con <b>tu misma cuenta</b>.</span></li><li>" + icon("link") + "<span>Tocá las <b>latas</b> de arriba y después <b>Leer el código</b>. También sirve la cámara del teléfono.</span></li><li>" + icon("check") +
        "<span>Apuntá a este cuadrado. No hace falta estar en el mismo Wi-Fi.</span></li></ol></div>",
      foot: '<span class="ap-sim">Maqueta: <button data-sim>el celular lo leyó</button></span><button class="btn" data-n>Cerrar</button>' });
    var run = $("[data-run]", s.el);
    t = setInterval(function () {
      left--; if (left <= 0) { left = 60; seed++; $("[data-qr]", s.el).innerHTML = qrSvg(seed); }
      $("[data-left]", s.el).textContent = "Se renueva en " + left + " s"; run.style.transform = "scaleX(" + left / 60 + ")";
    }, 1000);
    $("[data-n]", s.el).onclick = function () { s.close(); };
    $("[data-sim]", s.el).onclick = function () { s.close(); V3.done("Vinculados con Moto G54 del mostrador: lo que tocás en uno pasa en el otro."); };
  };
  V3.readCode = function () {
    if (DEV === "desktop") { V3.linkQR(); return; }
    var c = S["case"];
    var s = V3.sheet({ title: "Leer el código", cls: "scan-sheet phone-cam ap-read", foot: false,
      body: '<div class="cam"><div class="cam-view"><div class="cam-box ap-qrbox">' + qrSvg(3) + '</div><span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span></div>' +
        '<p class="cam-hint">Apuntá al código de la computadora</p><div class="cam-actions"><button class="btn sm" data-sim>' + icon("check") + 'Simular lectura</button><button class="btn" data-x>Cerrar</button></div></div>' });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-sim]", s.el).onclick = function () {
      s.close();
      if (!V3.online() || c === "offline-entry") { V3.note("Para vincular hace falta internet. Probá cuando vuelva la conexión."); return; }
      if (c === "other-account") { V3.note("Este código es de otra cuenta. Entrá con la misma cuenta en los dos."); return; }
      if (S.link !== "none") {
        V3.confirm({ title: "¿Reemplazar?", art: '<span class="a-big-ico">' + icon("link") + "</span>", text: "Este celular está vinculado a <b>Chrome en Windows · Mostrador</b>. Si lo reemplazás, ese vínculo se termina.", ok: "Reemplazar", no: "Cancelar" })
          .then(function (ok) { if (ok) V3.done("Vinculado con Notebook del depósito."); });
      } else V3.done("Vinculado con Compu del mostrador: lo que tocás en uno pasa en el otro.");
    };
  };
  /* Cambiar el vínculo desde las latas: en la maqueta, es cambiar ?link= */
  function setLink(v, msg) {
    V3.note(msg);
    setTimeout(function () { var q = new URLSearchParams(location.search); if (v === "direct") q.delete("link"); else q.set("link", v); location.search = q.toString() ? "?" + q.toString() : ""; }, 700);
  }

  /* ---------------- El aumentador − y + ---------------- */
  V3.stepper = function (o) {
    o = o || {};
    return '<span class="stepper' + (o.sm ? " sm" : "") + '" data-stepper data-min="' + (o.min == null ? 0 : o.min) + '"' + (o.max != null ? ' data-max="' + o.max + '"' : "") + (o.step ? ' data-inc="' + o.step + '"' : "") + ">" +
      '<button type="button" data-inc-by="-1" aria-label="Uno menos">' + icon("minus") + '</button><input value="' + esc(o.value == null ? 1 : o.value) + '" inputmode="decimal"' + (o.id ? ' id="' + o.id + '"' : "") + ">" +
      (o.unit ? '<span class="unit">' + esc(o.unit) + "</span>" : "") + '<button type="button" data-inc-by="1" aria-label="Uno más">' + icon("plus") + "</button></span>";
  };
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-stepper] [data-inc-by]"); if (!b) return;
    e.preventDefault();
    var st = b.closest("[data-stepper]"), inp = $("input", st), inc = +(st.getAttribute("data-inc") || 1) * +b.getAttribute("data-inc-by");
    var min = +st.getAttribute("data-min"), max = st.hasAttribute("data-max") ? +st.getAttribute("data-max") : Infinity;
    var v = Math.max(min, Math.min(max, (parseFloat(String(inp.value).replace(",", ".")) || 0) + inc));
    inp.value = String(Math.round(v * 100) / 100).replace(".", ",");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    st.classList.remove("bump"); void st.offsetWidth; st.classList.add("bump");
  });

  /* ---------------- El sello grande, la cinta que tapa ---------------- */
  V3.bigStamp = function (text, tone, size, extra) { return '<span class="big-stamp ' + (tone || "red") + (size ? " " + size : "") + (extra ? " " + extra : "") + '">' + esc(text) + "</span>"; };
  V3.taped = function (big, title) { return '<span class="taped' + (big ? " big" : "") + '" title="' + esc(title || "Tapado: no tenés el permiso para verlo") + '"></span>'; };

  /* ---------------- La tarjeta que se da vuelta (una tabla, una ficha): atrás, lo que se hace con ella ---------------- */
  V3.flipCard = function (o) {
    var acts = (o.actions || []).filter(function (a) { return !a.perm || V3.can(a.perm); });
    var el = h('<div class="flip ' + (o.cls || "") + '"><div class="flip-inner"><div class="face front">' + o.front +
      (acts.length || o.back ? '<button class="dogear" data-flip title="Dar vuelta: más cosas (Alt + .)"><span class="sr">Dar vuelta</span></button>' : "") + "</div>" +
      '<div class="face back"><div class="back-title"><span>' + esc(o.backTitle || "Del otro lado") + '</span><button class="btn ghost sm" data-unflip>' + icon("flip") + "Dar vuelta</button></div>" + (o.back || "") +
      acts.map(function (a, i) { return '<button class="stamp ' + (a.tone || "") + '" data-fact="' + i + '">' + icon(a.icon || "chevR") + esc(a.label) + "</button>"; }).join("") + "</div></div></div>");
    $$("[data-fact]", el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); el.classList.remove("is-flipped"); acts[+b.getAttribute("data-fact")].onClick(el); }; });
    return el;
  };

  /* ---------------- El período de Negocio (14 · R10.1): se elige en una pestaña y vale para todas ---------------- */
  V3.PERIODS = { today: { name: "Hoy", key: "H" }, week: { name: "Semana", key: "S" }, month: { name: "Mes", key: "M" }, year: { name: "Año", key: "A" }, range: { name: "Rango", key: "R" } };
  var PER_KEY = "v3-period";
  V3.period = {
    id: function () {
      var v = Q0.get("per"); if (V3.PERIODS[v]) return v;
      try { v = sessionStorage.getItem(PER_KEY); } catch (e) { v = null; }
      return V3.PERIODS[v] ? v : "month";
    },
    set: function (id) { if (!V3.PERIODS[id]) return; try { sessionStorage.setItem(PER_KEY, id); } catch (e) { /* nada */ } S.per = id; }
  };
  S.per = V3.period.id();
  var DIAL_ANG = {};
  V3.dial = function (stops, o) {
    o = o || {};
    var spread = { 5: [-78, -40, 0, 40, 78], 4: [-66, -22, 22, 66], 3: [-50, 0, 50] }[stops.length], rx = DEV === "phone" ? 118 : 128, ry = 50;
    return '<div class="dial-plate ' + (o.cls || "") + '"><span class="dial-ttl">Período</span><div class="dial">' + stops.map(function (id, i) {
      var a = spread[i] * Math.PI / 180, x = Math.sin(a) * rx, y = -Math.cos(a) * ry;
      DIAL_ANG[id] = Math.atan2(x, -y) * 180 / Math.PI;
      return '<button class="dial-stop" data-per="' + id + '" style="--x:' + x.toFixed(1) + "px;--y:" + y.toFixed(1) + 'px"><span class="dk">' + V3.PERIODS[id].key + "</span>" + V3.PERIODS[id].name + "</button>";
    }).join("") + '<button class="knob-big" data-pk data-key="P" title="El período (Alt + P y la letra)"><span class="pointer" data-ptr></span></button></div></div>';
  };
  /* Hace andar la perilla: tocar una parada, o Alt + P y la letra. «Rango» abre las fechas (o.onRange, si la
     pantalla tiene las suyas). Elegir guarda el período para las otras pestañas. Devuelve { pick, show }. */
  V3.wireDial = function (root, stops, onPick, o) {
    o = o || {};
    var awaitP = false;
    function show(id) {
      var p = $("[data-ptr]", root); if (p) p.style.transform = "rotate(" + (DIAL_ANG[id] || 0) + "deg)";
      $$("[data-per]", root).forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-per") === id); });
    }
    function pick(id) {
      if (id === "range") { (o.onRange || rangeSheet)(function () { V3.period.set("range"); show("range"); onPick("range"); }); return; }
      V3.period.set(id); show(id); onPick(id);
    }
    $$("[data-per]", root).forEach(function (b) { b.onclick = function () { pick(b.getAttribute("data-per")); }; });
    var kb = $("[data-pk]", root); if (kb) kb.onclick = function () { awaitP = true; document.body.classList.add("await-p"); V3.note("Tocá la letra del período: " + stops.map(function (s) { return V3.PERIODS[s].key; }).join(", ") + "."); };
    document.addEventListener("keydown", function (e) {
      if (!awaitP || e.altKey || e.key === "Alt") return;
      var k = e.key.toUpperCase(), id = stops.filter(function (x) { return V3.PERIODS[x].key === k; })[0];
      awaitP = false; document.body.classList.remove("await-p");
      if (id) { e.preventDefault(); pick(id); }
    });
    var c = o.start || (stops.indexOf(V3.period.id()) >= 0 ? V3.period.id() : "month");
    show(c);
    return { pick: pick, show: show, current: c };
  };
  function rangeSheet(ok) {
    var s = V3.sheet({ title: "Un rango de fechas", width: 460, icon: icon("calendar"),
      body: '<div class="f-range"><label class="field"><span class="muted">Desde</span><input type="date" id="fd1" value="2026-11-15" max="2026-12-08"></label><label class="field"><span class="muted">Hasta</span><input type="date" id="fd2" value="2026-11-30" max="2026-12-08"></label></div>',
      foot: '<button class="btn main" data-ok>' + icon("check") + "Ver ese rango</button>" });
    $("[data-ok]", s.el).onclick = function () { s.close(); ok(); };
  }
  V3.rangeSheet = rangeSheet;

  /* ---------------- El almanaque de taco ---------------- */
  V3.calendar = function (num, wd, month, small) {
    return '<span class="cal-pad' + (small ? " sm" : "") + '"><span class="cal-pad-rings"><i></i><i></i></span><span class="cal-pad-m">' + esc(month) + '</span><b class="cal-pad-n">' + num + '</b><span class="cal-pad-w">' + esc(wd) + "</span></span>";
  };

  /* ---------------- La tira de la sumadora y el visor ---------------- */
  V3.addingTape = function (rows) {
    return '<div class="adding-tape">' + rows.map(function (r) {
      return r.total ? '<div class="at-total"><span>' + esc(r[0]) + "</span><b>" + r[1] + "</b></div>" : '<div class="at-row' + (r.zero ? " zero" : "") + '"><span>' + esc(r[0]) + "</span><b>" + r[1] + "</b></div>";
    }).join("") + "</div>";
  };
  V3.explain = function (title, rows, note, foot) {
    return V3.sheet({ title: title, width: 500, icon: icon("info"), body: V3.addingTape(rows) + (note ? '<p class="muted">' + note + "</p>" : ""), foot: foot || false });
  };
  V3.vfd = function (label, amount, under) {
    return '<div class="vfd"><div class="vfd-l"><span>' + esc(label) + '</span><b class="num">' + amount + "</b>" + (under ? "<small>" + under + "</small>" : "") + "</div></div>";
  };

  /* ================================================================ Los objetos del marco */
  function openPending(anchor) {
    var n = netText();
    var html = '<div class="pop-title">' + V3.art.bulb(n.tone) + "<div><b>" + n.t + "</b>" + (n.s ? "<small>" + n.s + "</small>" : "") + "</div></div>";
    if (S.net === "on") html += '<p>Todo lo que hiciste ya llegó al servidor.</p><div class="tray empty">' + icon("check") + "La bandeja de salida está vacía</div>";
    else if (S.net === "sending") html += '<p>Mandando lo último que hiciste…</p><div class="bolt run" style="--w:300px"><span class="nut"></span></div>';
    else {
      if (S.net === "late") html += '<div class="alert red">' + icon("warning") + "<span>Hay cosas sin mandar desde hace más de 24 horas. <b>Buscá internet</b> para que no se pierdan.</span></div>";
      html += '<p class="muted small">Tu bandeja de salida: sale sola cuando vuelva la conexión.</p><div class="tray">' + PENDING.map(function (p, i) {
        return '<div class="envelope' + (S.net === "late" && i === 2 ? " late" : "") + '">' + icon(p[2]) + "<span><b>" + esc(p[0]) + "</b><small>" + p[1] + " · " + esc(V3.me().name) + "</small></span></div>";
      }).join("") + '</div><button class="btn sm" data-retry>' + icon("refresh") + "Reintentar</button>";
    }
    popover(anchor, html, "pop-pending");
  }
  function openLink(anchor) {
    var L = LINK[S.link], other = DEV === "phone" ? "Chrome en Windows · Mostrador" : "Chrome en Android · Moto G";
    var html = '<div class="pop-title">' + art.cans(S.link) + "<div><b>" + L[0] + "</b><small>" + L[1] + "</small></div></div>";
    if (S.link === "none") {
      html += DEV === "phone" ? '<p>En la computadora, tocá las latas y leé el código.</p><button class="btn main" data-code>' + icon("camera") + "Leer el código</button>"
        : '<p>Vinculá tu celular para escanear con su cámara y ver lo mismo en los dos.</p><button class="btn main" data-code>' + icon("phone") + "Vincular el celular</button>";
    } else {
      html += '<dl class="facts"><dt>Con</dt><dd>' + other + "</dd><dt>Desde</dt><dd>hoy 8:12</dd><dt>Dura</dt><dd>hasta el 7/1 si no lo usás</dd>" + (V3.linkReady() ? "<dt>Gasta ahora</dt><dd>" + (S.link === "server" ? "3 KB/min" : "0 KB/min") + "</dd>" : "") + "</dl>" +
        '<div class="day-strip"><div class="strip-head">Hoy juntos 2 h 17 min · 92 % directo</div><div class="strip"><span style="flex:62" class="d"></span><span style="flex:6" class="s"></span><span style="flex:12" class="g"></span><span style="flex:64" class="d"></span><span style="flex:5" class="s"></span></div>' +
        '<div class="strip-foot"><span class="d"></span>Directo 2 h 6 min <span class="s"></span>Por el servidor 11 min <span class="g"></span>Separados 25 min</div></div>' +
        '<div class="pop-actions">' + (DEV === "desktop" ? '<button class="btn sm" data-code>' + icon("phone") + "Vincular el celular</button>" : '<button class="btn sm" data-code>' + icon("camera") + "Leer el código</button>") +
        (S.link === "off" ? '<button class="btn sm main" data-relink>' + icon("link") + "Reconectar</button>" : '<button class="btn sm" data-unplug>' + icon("plug") + "Desconectar</button>") +
        (S.link === "server" ? '<button class="btn sm" data-trydirect>' + icon("wifi") + "Probar conexión directa</button>" : "") +
        '<button class="btn sm danger" data-unlink>' + icon("x") + "Desvincular</button></div>";
    }
    var p = popover(anchor, html, "pop-link");
    var u = $("[data-unlink]", p); if (u) u.addEventListener("click", function () { p._close(); V3.confirm({ title: "¿Desvincular?", art: '<span class="a-big-ico">' + icon("a-scissors") + "</span>", text: "Cortás el hilo entre los dos. Para volver a juntarlos hay que leer el código de nuevo.", ok: "Desvincular", no: "No, dejarlos", danger: true }).then(function (ok) { if (ok) setLink("none", "Desvinculados. Cada uno trabaja por su lado."); }); });
    var c = $("[data-code]", p); if (c) c.addEventListener("click", function () { p._close(); if (DEV === "desktop") V3.linkQR(); else V3.readCode(); });
    var un = $("[data-unplug]", p); if (un) un.addEventListener("click", function () { p._close(); setLink("off", "Desconectados: cada uno trabaja por su lado hasta que toques «Reconectar»."); });
    var re = $("[data-relink]", p); if (re) re.addEventListener("click", function () { p._close(); setLink("direct", "Reconectados: vuelven a hablar."); });
    var td = $("[data-trydirect]", p); if (td) td.addEventListener("click", function () { V3.busy(td, 1200, "Buscando el otro por el Wi-Fi…").then(function () { V3.note("No se encontraron por el Wi-Fi: siguen por el servidor."); }); });
  }
  function openPerson(anchor) {
    var me = V3.me();
    var html = '<div class="pop-title">' + art.badge(me.initials) + "<div><b>" + esc(me.name) + "</b><small>" + esc(me.roles) + '</small></div></div><div class="person-actions">' +
      '<button class="obj-btn" data-avisar>' + art.mailbox() + "<b>Avisar</b><small>Algo anda mal o una idea</small></button>" +
      '<button class="obj-btn" data-salir>' + art.timeclock() + "<b>Salir</b><small>Marcar la salida</small></button></div>";
    var p = popover(anchor, html, "pop-person");
    $("[data-avisar]", p).addEventListener("click", function () { p._close(); V3.avisar(); });
    $("[data-salir]", p).addEventListener("click", function () { p._close(); signOut(); });
  }
  function signOut() {
    if (S.net !== "on") {
      var s = V3.sheet({ title: "Quedan cosas sin mandar", width: 480, body: "<p>Tenés <b>" + PENDING.length + " cosas</b> que todavía no llegaron al servidor. Si salís, quedan guardadas en este dispositivo y salen solas cuando vuelvas a entrar con conexión.</p>",
        foot: '<button class="btn" data-n>Quedarme</button><button class="btn danger" data-y>Salir igual</button>' });
      $("[data-n]", s.el).onclick = function () { s.close(); }; $("[data-y]", s.el).onclick = function () { location.href = "../../../sign-in/adapted/index.html"; };
      return;
    }
    var card = h('<div class="timecard-fly">' + art.timeclock() + "</div>"); document.body.appendChild(card);
    setTimeout(function () { location.href = "../../../sign-in/adapted/index.html"; }, 650);
  }
  /* La trastienda: Más, el tablero perforado con lo que cuelga (00 · R1.2, R1.9) */
  function openMore(anchor) {
    var ds = V3.drawersOf("more", DEV);
    var tags = ds.map(function (d, i) {
      return '<button class="peg-tag' + (d.soon ? " is-soon" : "") + '" data-go="' + d.id + '" style="--r:' + ((i % 3) - 1) * 1.6 + 'deg"><span class="hook"></span><span class="peg-ico">' + icon(d.icon || "chevR") + "</span><b>" + esc(d.name) + "</b><small>" + esc(d.desc || "") + "</small>" +
        (d.count ? '<span class="badge ' + (d.tone === "own" ? "own" : "") + '">' + d.count + "</span>" : "") + (d.soon ? '<span class="pronto">Pronto</span>' : "") + '<span class="menu-letter">' + d.name[0] + "</span></button>";
    }).join("");
    if (DEV === "phone") {
      var me = V3.me();
      var s = V3.sheet({ title: "La trastienda", cls: "more-sheet", foot: false, body: '<div class="pegboard tex-pegboard">' + tags + "</div>" +
        '<div class="me-row">' + art.badge(me.initials) + "<div><b>" + esc(me.name) + "</b><small>" + esc(me.roles) + '</small></div><button class="btn sm" data-avisar>' + icon("mailbox") + 'Avisar</button><button class="btn sm" data-salir>' + icon("door") + "Salir</button></div>" });
      $("[data-avisar]", s.el).onclick = function () { s.close(); V3.avisar(); };
      $("[data-salir]", s.el).onclick = function () { s.close(); signOut(); };
      return;
    }
    var p = popover(anchor, '<div class="pop-title hand">La trastienda</div><div class="pegboard tex-pegboard">' + tags + "</div>", "pop-more");
    var r = anchor.getBoundingClientRect(); p.style.left = (r.right + 12) + "px"; p.style.top = Math.max(8, r.bottom - p.offsetHeight) + "px"; p.classList.add("side");
  }
  function openMoreDrawers(btn) {
    var html = '<div class="pop-title">Los otros cajones</div><div class="more-drawers">' + btn._hidden.map(function (d) {
      return '<button class="drawer mini' + (d.classList.contains("is-open") ? " is-open" : "") + '" data-go="' + d.getAttribute("data-go") + '"><span class="label">' + esc($(".label", d).textContent) + "</span>" + ($(".badge", d) ? $(".badge", d).outerHTML : "") + "</button>";
    }).join("") + "</div>";
    popover(btn, html, "pop-drawers");
  }

  /* ================================================================ El lector de códigos (03 · R9) */
  V3.scanner = function (o) {
    o = o || {};
    if (DEV === "desktop") {
      var msg;
      if (S.link === "none") msg = '<div class="sc-state">' + art.phoneArt() + '<div><b>El lector es la cámara del celular</b><p>Vinculá tu celular y escaneá con él. Mientras, tipeá el código.</p><button class="btn sm" data-vinc>' + icon("phone") + "Vincular el celular</button></div></div>";
      else if (S.link === "waiting") msg = '<div class="sc-state">' + art.phoneArt() + "<div><b>Abrí Ferrebress en el celular</b><p>Está vinculado, pero cerrado. Mientras, tipeá el código.</p></div></div>";
      else if (S.link === "off") msg = '<div class="sc-state">' + art.phoneArt() + '<div><b>El espejo está en pausa</b><p>Reanudalo para escanear con el celular.</p><button class="btn sm" data-resume>' + icon("link") + "Reanudar</button></div></div>";
      else msg = '<div class="sc-state reading">' + art.phoneArt() + '<div><b>Leyendo con el celular…</b><p>Apuntá la cámara del celular al código de barras.' + (o.continuous ? " Lee uno tras otro hasta que lo cierres." : "") + '</p><button class="btn sm" data-sim>' + icon("barcode") + "Simular una lectura</button></div></div>";
      var s = V3.sheet({ title: "Escanear", width: 520, cls: "scan-sheet", body: msg + '<label class="field">' + icon("barcode") + '<input inputmode="numeric" placeholder="O tipeá el código y Enter" data-autofocus></label>', foot: false });
      wire(s);
      return s;
    }
    var html = '<div class="cam' + (o.noCamera ? " no-cam" : "") + '">' + (o.noCamera ? '<div class="no-cam-msg">' + icon("camera") + '<b>No se puede usar la cámara</b><p>Tocá el candado de la barra de arriba del navegador → Permisos → Cámara → Permitir.</p></div>' :
      '<div class="cam-view"><div class="cam-box"><div class="fake-barcode">' + icon("barcode") + icon("barcode") + icon("barcode") + '<span>7790001000116</span></div></div><span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span><span class="laser"></span></div>' +
      '<p class="cam-hint">Apuntá al código de barras' + (o.continuous ? ": lee uno tras otro" : "") + "</p>") +
      '<label class="field">' + icon("barcode") + '<input inputmode="numeric" placeholder="O escribí el código"></label>' +
      '<div class="cam-actions">' + (o.noCamera ? "" : '<button class="btn sm" data-sim>' + icon("barcode") + "Simular lectura</button>") + '<button class="btn" data-close-cam>Cerrar</button></div></div>';
    var sp = V3.sheet({ title: o.title || "Escanear", cls: "scan-sheet phone-cam", body: html, foot: false });
    $("[data-close-cam]", sp.el).onclick = function () { sp.close(); };
    wire(sp);
    return sp;
    function wire(sh) {
      var codes = ["7790001000116", "7798123400017", "7790001000055", "7790001000284", "0000000000000"], k = 0;
      var sim = $("[data-sim]", sh.el); if (sim) sim.onclick = function () { read(codes[k++ % codes.length]); };
      var inp = $("input", sh.el); inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && inp.value.trim()) { read(inp.value.trim()); inp.value = ""; } });
      var rs = $("[data-resume]", sh.el); if (rs) rs.onclick = function () { sh.close(); setLink("direct", "Reanudado: el espejo volvió."); };
      var vb = $("[data-vinc]", sh.el); if (vb) vb.onclick = function () { sh.close(); V3.linkQR(); };
      function read(code) {
        sh.el.classList.remove("beep"); void sh.el.offsetWidth; sh.el.classList.add("beep");
        if (o.onRead) o.onRead(code);
        if (!o.continuous) setTimeout(function () { sh.close("read"); }, 250);
      }
    }
  };

  /* ================================================================ Los avisos del marco (00 · R5, R9; 15) */
  function notices() {
    var n = S.notice;
    if (S.net === "late") lateNote();
    if (!n) return;
    if (n === "new-version") {
      var p = h('<div class="frame-notice parcel-notice anim-drop">' + art.parcel() + '<div><b class="hand">Hay una versión nueva</b><p>' + (DEV === "phone" ? "Actualizá cuando termines." : "Tiene arreglos y mejoras. Actualizá cuando termines lo que estás haciendo: no se pierde nada.") + '</p><div class="row"><button class="btn sm main" data-up>' + icon("refresh") + 'Actualizar</button><button class="btn sm ghost" data-x>Ahora no</button></div></div></div>');
      document.body.appendChild(p);
      $("[data-x]", p).onclick = function () { p.style.transition = "transform .3s, opacity .3s"; p.style.transform = "translateY(-20px)"; p.style.opacity = 0; setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 300); V3.note("No vuelve a aparecer: la próxima vez que abras la aplicación, se actualiza sola."); };
      $("[data-up]", p).onclick = function () { V3.busy(this, 1400, "Actualizando…").then(function () { var q = new URLSearchParams(location.search); q.delete("notice"); location.search = q.toString() ? "?" + q.toString() : ""; }); };
    } else if (n === "must-update") {
      var sh = h('<div class="shutter-down"><div class="slats"></div><div class="shutter-sign card">' + art.parcel() + '<b class="hand">Hay que actualizar para seguir</b><p>' + (DEV === "phone" ? "Esta versión ya no anda con el servidor." : "Esta versión ya no se entiende con el servidor. Lo que no se mandó, se manda después.") + '</p><button class="btn main lg" data-up>' + icon("refresh") + "Actualizar</button></div></div>");
      document.body.appendChild(sh);
      $("[data-up]", sh).onclick = function () { V3.busy(this, 1400, "Actualizando…").then(function () { var q = new URLSearchParams(location.search); q.delete("notice"); location.search = q.toString() ? "?" + q.toString() : ""; }); };
    } else if (n === "rejected") {
      var r = h('<div class="frame-notice env-notice anim-drop">' + art.envelope({ stamp: "DEVUELTO" }) + '<div><b class="hand">Volvió algo sin entrar</b><p>' + (DEV === "phone" ? "El retiro de $ 50.000 de las 11:10 no se guardó." : "El retiro de $ 50.000 que hiciste sin conexión a las 11:10 no se guardó: la caja ya estaba cerrada. Anotalo de nuevo si corresponde.") + '</p><div class="row"><button class="btn sm" data-what>' + icon("eye") + 'Ver qué era</button><button class="btn sm ghost" data-x>Entendido</button></div></div></div>');
      document.body.appendChild(r); $("[data-x]", r).onclick = function () { r.classList.add("anim-crumple"); setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 450); };
      var wq = $("[data-what]", r); if (wq) wq.onclick = function () { V3.explain("Lo que volvió", [["Retiro · Depósito en el banco", money(50000)], ["Anotado sin conexión", "hoy 11:10"], ["Por qué no entró", "La caja ya estaba cerrada"]], "La caja quedó como estaba. Si corresponde, anotalo de nuevo en la caja abierta."); };
    } else if (n === "something-wrong") setTimeout(V3.somethingWrong, 200);
  }
  function lateNote() {
    var r = h('<div class="frame-notice late-notice anim-drop">' + V3.art.bulb("late") + '<div><b class="hand">Buscá internet</b><p>' + (DEV === "phone" ? "Hay cosas sin mandar desde hace más de 24 horas." : "Hay cosas sin mandar desde hace más de 24 horas. Conectate a internet para que lleguen al servidor.") + '</p></div><button class="btn sm icon round" data-x>' + icon("x") + "</button></div>");
    document.body.appendChild(r); $("[data-x]", r).onclick = function () { r.remove(); };
  }

  /* La cinta de obra amarilla y negra alrededor de la pantalla y el cartel (00 · R10.1, R10.2): no tapa nada que se toque */
  function testTape() {
    document.body.classList.add("env-test");
    document.body.appendChild(h('<div class="test-tape" aria-hidden="true"><i class="t"></i><i class="r"></i><i class="b"></i><i class="l"></i></div>'));
    document.body.appendChild(h('<div class="test-sign" role="note">Ambiente de prueba · nada de esto es real</div>'));
  }

  /* ================================================================ El panel «Estados» de la maqueta */
  /* Los casos que un módulo le suma a una pantalla que no es suya (?cx=): otra tanda en el panel */
  var EXTRA = [];
  V3.extraCases = function (title, list) { EXTRA.push([title, list]); return Q0.get("cx") || ""; };
  function statesPanel(o) {
    var tab = h('<button class="mock-tab" data-states>' + icon("grid") + "Maqueta · Estados</button>");
    document.body.appendChild(tab);
    tab.addEventListener("click", function () {
      var ex = $(".mock-panel"); if (ex) { ex.remove(); return; }
      var groups = [
        ["Quién entró", "who", [["admin", "Administrador"], ["seller", "Vendedor"]], "El Vendedor vende, cobra, mueve la caja, la cierra, cuenta y recibe. No ve costos, ni los números del negocio, ni los cierres."],
        ["La conexión (el foco)", "net", [["on", "En línea"], ["sending", "Enviando"], ["off", "Sin conexión"], ["late", "Más de 24 h"]]],
        ["Trabajar sin conexión", "ow", [["", "No"], ["1", "Sí, este dispositivo"]], "Con «Sí», vender, cobrar y la caja siguen andando sin internet (15)."],
        ["La copia del catálogo (con «Sí» y sin conexión)", "copy", [["", "Al día"], ["old", "Vieja: más de 3 días"]]],
        ["El vínculo (las latas)", "link", [["none", "Sin vincular"], ["direct", "Directo"], ["server", "Por el servidor"], ["off", "Desconectado"], ["waiting", "Esperando"], ["nonet", "Sin internet"]]],
        ["El ambiente", "env", [["", "Producción"], ["test", "Pruebas: la cinta de obra"]]],
        ["Los avisos del marco", "notice", [["", "Ninguno"], ["new-version", "Versión nueva"], ["must-update", "Hay que actualizar"], ["rejected", "Rechazado"], ["something-wrong", "Algo salió mal"]]]
      ];
      if (o.cases && o.cases.length) groups.push(["Los casos de esta pantalla", "case", [["", "El de siempre"]].concat(o.cases)]);
      EXTRA.forEach(function (x) { groups.push([x[0], "cx", [["", "Nada"]].concat(x[1])]); });
      var val = { cx: Q0.get("cx") || "", env: S.env, who: S.who, net: S.net, link: S.link, notice: S.notice, ow: S.ow ? "1" : "", copy: S.copy, "case": S["case"] };
      var p = h('<div class="mock-panel" role="dialog"><h3>Estados de la maqueta</h3><div class="sub">No es parte de la aplicación: sirve para ver cada caso.</div>' + groups.map(function (g) {
        return "<fieldset><legend>" + g[0] + '</legend><div class="opts">' + g[2].map(function (op) { return '<button class="opt' + (String(val[g[1]] || "") === op[0] ? " on" : "") + '" data-k="' + g[1] + '" data-v="' + op[0] + '">' + esc(op[1]) + "</button>"; }).join("") + "</div>" + (g[3] ? '<div class="why">' + esc(g[3]) + "</div>" : "") + "</fieldset>";
      }).join("") + "</div>");
      document.body.appendChild(p);
      if (DEV === "phone") { p.style.left = "8px"; p.style.right = "8px"; p.style.width = "auto"; p.style.top = "44px"; } else { p.style.right = "12px"; p.style.bottom = "48px"; }
      $$(".opt", p).forEach(function (b) {
        b.addEventListener("click", function () {
          var q = new URLSearchParams(location.search); var k = b.getAttribute("data-k"), v = b.getAttribute("data-v");
          if (v) q.set(k, v); else q.delete(k);
          if (k === "who" && v === "admin") q.delete("who"); if (k === "net" && v === "on") q.delete("net"); if (k === "link" && v === "direct") q.delete("link");
          var s = q.toString(); location.search = s ? "?" + s : "";
        });
      });
    });
  }

  /* ================================================================ Los toques */
  document.addEventListener("click", function (e) {
    var gw = e.target.closest("[data-gowith]");
    if (gw) { e.preventDefault(); e.stopPropagation(); V3.go(gw.getAttribute("data-gowith"), goParams(gw)); return; }
    var t = e.target.closest("[data-go]");
    if (t && !t.classList.contains("more-drawer")) { e.preventDefault(); if (t.classList.contains("is-soon")) { V3.note("«" + $(".label, b", t).textContent + "» todavía no está: dice «Pronto»."); return; } V3.go(t.getAttribute("data-go")); return; }
    var r = e.target.closest("[data-room]");
    if (r) { var id = r.getAttribute("data-room"); if (id === "more") openMore(r); else V3.go(firstDrawer(id)); return; }
    var op = e.target.closest("[data-open]");
    if (op) { var already = $$(".popover").filter(function (p) { return p._anchor === op; })[0]; if (already) { already._close(); return; } }   // tocarlo otra vez lo cierra
    if (op) { var w = op.getAttribute("data-open"); if (w === "pending") openPending(op); else if (w === "link") openLink(op); else if (w === "person") openPerson(op); else if (w === "more-drawers") openMoreDrawers(op); return; }
    if (e.target.closest("[data-fold]")) { var app = $(".app"); app.classList.toggle("folded"); var f = $("[data-fold]"); f.title = app.classList.contains("folded") ? "Abrir el plano" : "Plegar el plano"; $("span", f).textContent = f.title; setTimeout(function () { fitDrawers(cur.opts); }, 260); return; }
    var fl = e.target.closest("[data-flip]");
    if (fl) { e.stopPropagation(); var card = fl.closest(".flip"); $$(".flip.is-flipped").forEach(function (x) { if (x !== card) x.classList.remove("is-flipped"); }); card.classList.toggle("is-flipped"); return; }
    var uf = e.target.closest("[data-unflip]");
    if (uf) { e.stopPropagation(); uf.closest(".flip").classList.remove("is-flipped"); return; }
    if (e.target.closest("[data-retry]")) { var b = e.target.closest("[data-retry]"); V3.busy(b, 1200, "Buscando conexión…").then(function () { V3.note(V3.online() ? "Ya hay conexión." : "Sigue sin conexión. Probá en un rato."); }); return; }
  });

  /* ================================================================ El teclado (solo computadora, 00 · R2) */
  var lists = [];
  V3.markList = function (container, selector, opts) { var L = { c: container, sel: selector, o: opts || {} }; lists.push(L); return L; };
  function activeList() { for (var i = lists.length - 1; i >= 0; i--) if (document.body.contains(lists[i].c) && lists[i].c.offsetParent !== null) return lists[i]; return null; }
  function markItem(el) {
    $$(".is-marked").forEach(function (x) { x.classList.remove("is-marked"); });
    if (el) { el.classList.add("is-marked"); el.scrollIntoView({ block: "nearest" }); }
  }
  V3.mark = markItem;
  function addChips() {
    $$("[data-key]").forEach(function (b) { if (!$(":scope > .key-chip", b)) b.appendChild(h('<span class="key-chip">' + b.getAttribute("data-key") + "</span>")); });
    $$("[data-screen-drawer]").forEach(function (b) { if (!$(":scope > .key-chip", b)) b.appendChild(h('<span class="key-chip">.</span>')); });
  }
  V3.addChips = addChips;
  var inMenu = false;
  if (DEV === "desktop") {
    document.addEventListener("mousemove", function () { document.body.classList.add("mouse"); }, { passive: true });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Alt") { addChips(); document.body.classList.add("alt-on"); e.preventDefault(); return; }
      var target = e.target, inText = target.matches && target.matches("input, textarea");
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].indexOf(e.key) >= 0) document.body.classList.remove("mouse");
      if (e.altKey && e.key === "0") { inMenu = true; var here = $(".room.is-here"); markItem(here); $$(".rooms .room").forEach(function (r) { r.classList.add("show-letter"); }); e.preventDefault(); return; }
      if (inMenu) {
        var rooms = $$(".rooms .room"), idx = rooms.indexOf($(".room.is-marked"));
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { markItem(rooms[(idx + (e.key === "ArrowDown" ? 1 : -1) + rooms.length) % rooms.length]); e.preventDefault(); return; }
        if (e.key === "Enter") { var m = $(".room.is-marked"); if (m) m.click(); e.preventDefault(); return; }
        if (e.key === "ArrowRight") { inMenu = false; rooms.forEach(function (r) { r.classList.remove("show-letter"); }); markItem($(".drawer.is-open") || $(".drawer")); e.preventDefault(); return; }
        if (e.key === "Escape") { inMenu = false; rooms.forEach(function (r) { r.classList.remove("show-letter"); }); markItem(null); return; }
        if (e.key.length === 1 && !e.altKey) { var R = V3.roomsFor(DEV).filter(function (r) { return r.key === e.key.toUpperCase(); })[0]; if (R) { var rb = $('.room[data-room="' + R.id + '"]'); if (rb) rb.click(); e.preventDefault(); } return; }
      }
      if (e.altKey && (e.key === "." || e.code === "Period")) {
        e.preventDefault();
        var mk = $(".is-marked"); var fc = mk && (mk.closest(".flip") || $(".flip", mk));
        if (fc && $("[data-flip]", fc)) { fc.classList.toggle("is-flipped"); return; }
        var top = layers.length ? layers[layers.length - 1].el : document;
        var sd = $("[data-screen-drawer]", top) || (!layers.length && $("[data-screen-drawer]")); if (sd) sd.click();
        return;
      }
      if (e.altKey && e.key.length === 1) {
        var scope = layers.length ? layers[layers.length - 1].el : $("#main");
        var k = e.code && /^(Key|Digit)/.test(e.code) ? e.code.slice(-1) : e.key.toUpperCase();
        var btn = $$('[data-key="' + k + '"]', scope).filter(function (b) { return b.offsetParent !== null && !b.disabled; })[0];
        if (btn) { e.preventDefault(); var inp = btn.matches("input, textarea") ? btn : btn.tagName === "LABEL" ? $("input, textarea", btn) : null; if (inp) { inp.focus(); return; } btn.click(); btn.classList.add("is-pressed"); setTimeout(function () { btn.classList.remove("is-pressed"); }, 120); }
        return;
      }
      if (e.key === "Escape") { if (V3.closeTop()) { e.preventDefault(); return; } var fx = $(".flip.is-flipped"); if (fx) { fx.classList.remove("is-flipped"); return; } markItem(null); return; }
      if (layers.length && !$(".is-marked", layers[layers.length - 1].el)) return;
      var L = activeList();
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && L) {
        var items = $$(L.sel, L.c), i = items.indexOf($(".is-marked", L.c));
        var ni = i < 0 ? 0 : Math.max(0, Math.min(items.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
        markItem(items[ni]); if (L.o.onMark) L.o.onMark(items[ni]); e.preventDefault(); return;
      }
      if (e.key === "Enter" && L && $(".is-marked", L.c) && !(inText && target.value && !L.o.enterWithText)) { var mm = $(".is-marked", L.c); if (L.o.onEnter) L.o.onEnter(mm); else mm.click(); e.preventDefault(); return; }
      if (e.key === "Enter") { var md = $(".drawer.is-marked"); if (md) { md.click(); e.preventDefault(); } return; }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        if (inText && target.value) { var atStart = target.selectionStart === 0 && target.selectionEnd === 0, atEnd = target.selectionStart === target.value.length; if ((e.key === "ArrowLeft" && !atStart) || (e.key === "ArrowRight" && !atEnd)) return; }
        var ds = $$(".cabinet .drawer").filter(function (d) { return !d.hidden; }); var di = ds.indexOf($(".drawer.is-marked"));
        if (di < 0) di = ds.indexOf($(".drawer.is-open"));
        if (e.key === "ArrowLeft" && di <= 0) { inMenu = true; markItem($(".room.is-here")); $$(".rooms .room").forEach(function (r) { r.classList.add("show-letter"); }); e.preventDefault(); return; }
        markItem(ds[Math.max(0, Math.min(ds.length - 1, di + (e.key === "ArrowRight" ? 1 : -1)))]); e.preventDefault();
      }
    }, false);
    document.addEventListener("keyup", function (e) { if (e.key === "Alt") document.body.classList.remove("alt-on"); });
    window.addEventListener("blur", function () { document.body.classList.remove("alt-on"); });
  }
})();
