/* Ferrebress · Versión 3 · El kit
   El marco de cada dispositivo y las piezas que usa cualquier pantalla:

     V3.screen({ id, title, perm, cases, render })   arma el marco (el plano, la cajonera, el foco, las latas, el gafete)
                                                     y llama a render(main) con el mostrador vacío
     V3.go(id)                                       ir a otra pantalla (también cualquier [data-go="id"])
     V3.sheet({ title, body, foot, width })          la hoja en la tablilla, encima de todo; devuelve { el, close }
     V3.done(texto, deshacer)                        el talón con «Deshacer», 5 segundos
     V3.note(texto)                                  el talón sin «Deshacer»
     V3.busy(boton, ms, texto)                       la espera: la tuerca a los 300 ms y el bulón a 1 s (00 · R7)
     V3.cajon(grupos)                                el cajón de abajo: lo que antes era el «…» de la pantalla
     V3.flipRow(html del frente, acciones)           una tarjeta con dorso: lo que antes era el «…» de un renglón
     V3.scanner({ continuous, onRead })              el lector de códigos (03 · R9)
     V3.noPermission(main, permiso, título)          el candado (00 · R1.8, 02 · R7.7)
     V3.somethingWrong()                             «Algo salió mal» (00 · R9.5)
     V3.avisar()                                     el buzón: «Avisar» (12 · R2.2)
     V3.markList(contenedor, selector)               las flechas recorren una lista (00 · R2.4)

   El estado de la maqueta (quién entró, la conexión, el vínculo, los avisos y los casos) lo cambia el panel
   «Estados», que no es parte de la aplicación. */
(function () {
  "use strict";
  var V3 = window.V3, S = V3.S, esc = V3.esc, icon = V3.icon, art = V3.art;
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
    return '<button class="drawer' + (active ? " is-open" : "") + (d.soon ? " is-soon" : "") + '" data-go="' + d.id + '" data-drawer="' + d.id + '"' + (active ? ' aria-current="page"' : "") + ">" +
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

  /* Los cajones que no entran van a un cajón «Más» al final (00 · R1.11) */
  function fitDrawers(o) {
    var cab = $(".cabinet"); if (!cab) return;
    var old = $(".drawer.more-drawer", cab); if (old) old.remove();
    var ds = $$(".drawer", cab); ds.forEach(function (d) { d.hidden = false; });
    if (cab.scrollWidth <= cab.clientWidth + 1) return;
    var more = h('<button class="drawer more-drawer" data-open="more-drawers"><span class="lip"></span><span class="label">Más ▾</span><span class="knob"></span></button>');
    cab.appendChild(more);
    var hidden = [];
    for (var i = ds.length - 1; i > 0 && cab.scrollWidth > cab.clientWidth + 1; i--) { ds[i].hidden = true; hidden.unshift(ds[i]); }
    var open = hidden.filter(function (d) { return d.classList.contains("is-open"); })[0];
    var n = hidden.reduce(function (a, d) { var b = $(".badge", d); return a + (b && !b.classList.contains("own") ? +b.textContent : 0); }, 0);
    $(".label", more).innerHTML = open ? esc($(".label", open).textContent) + ' <span class="sep"></span> Más ▾' : "Más ▾";
    if (open) more.classList.add("is-open");
    if (n) more.appendChild(h('<span class="badge drawer-badge">' + n + "</span>"));
    more._hidden = hidden;
  }

  /* ================================================================ La pantalla */
  V3.screen = function (o) {
    o.drawer = o.drawer || o.id;
    o.room = o.room || V3.roomOf(o.drawer) || "more";
    if (DEV === "phone" && o.room === "cash") o.room = "sell";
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
    if (DEV === "desktop") { var f = $(".counter [data-autofocus]"); if (f && !document.querySelector(".sheet")) setTimeout(function () { f.focus(); }, 30); }
    return main;
  };

  /* La pantalla que necesita conexión, sin conexión: lo último que se vio, apagado, con el cartel colgado */
  function offlineScreen(main, o) {
    o.render(main);
    $$(":scope > *", main).forEach(function (el) { el.classList.add("net-gray"); });
    main.appendChild(h('<div class="hanging-sign anim-drop"><span class="cords"></span><div class="board"><b class="hand">Sin conexión</b><span>Lo que ves es de las 11:58. Para usar esta pantalla hace falta internet.</span>' +
      '<button class="btn sm" data-retry>' + icon("refresh") + "Reintentar</button></div></div>"));
  }

  /* ================================================================ Navegar */
  V3.go = function (id) {
    if (!id) return;
    if (id === "manual") { V3.note("El manual todavía no está: dice «Pronto»."); return; }
    if (READY.indexOf(id) >= 0) { location.href = "../" + id + "/index.html" + V3.carry(); return; }
    V3.note("«" + id + "» todavía no está dibujada en la versión 3: la hace otro bloque.");
  };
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
    el._close = close;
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

  /* ================================================================ Sin permiso: el candado (00 · R1.8, 02 · R7.7) */
  V3.noPermission = function (main, perm, title) {
    main.innerHTML = "";
    main.appendChild(h('<div class="locked anim-rise"><div class="door"><div class="door-panel"></div><div class="lock-hang">' + art.padlock() + '</div></div><div class="locked-text">' +
      '<h2 class="hand">' + esc(title) + ' está con llave</h2><p>Para abrirla hace falta el permiso <b>«' + esc(Array.isArray(perm) ? perm.join("» o «") : perm) + "»</b>.</p>" +
      '<p class="muted">Lo tienen ' + esc(V3.holders(perm)) + ". Si lo necesitás, pedíselo a quien administra.</p>" +
      '<button class="btn" data-go="' + (firstDrawer(V3.roomsFor(DEV)[0].id) || "sale") + '">' + icon("back") + "Volver al mostrador</button></div></div>"));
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

  /* ================================================================ Avisar: el buzón (12 · R2.2) */
  V3.avisar = function () {
    var s = V3.sheet({ title: "Avisar", width: 560, cls: "avisar-sheet",
      body: '<div class="avisar">' + '<div class="avisar-pick"><button class="pick-card is-on" data-kind="bug" aria-pressed="true">' + art.screwBroken() + "<b>Algo anda mal</b></button>" +
        '<button class="pick-card" data-kind="idea" aria-pressed="false">' + V3.art.bulb("on") + "<b>Una idea para mejorar</b></button></div>" +
        '<label class="field"><textarea rows="3" placeholder="Contalo como se lo contarías a un compañero" data-autofocus></textarea></label>' +
        '<p class="muted small">' + icon("camera") + " Va con una foto de esta pantalla, con los datos tapados.</p></div>",
      foot: '<button class="btn main" data-send>' + icon("mailbox") + "Echar al buzón</button>" });
    $$(".pick-card", s.el).forEach(function (b) { b.addEventListener("click", function () { $$(".pick-card", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b); }); }); });
    $("[data-send]", s.el).addEventListener("click", function () {
      var t = $("textarea", s.el); if (!t.value.trim()) { if (!$(".err-note", s.el)) t.parentNode.insertAdjacentHTML("afterend", '<p class="err-note">' + icon("warning") + "Contá qué pasó, aunque sea en dos palabras.</p>"); return; }
      s.close(); dropLetter(); V3.done(V3.online() ? "Tu aviso está en el buzón: lo seguís en Mejoras y errores." : "Tu aviso quedó guardado: sale cuando vuelva la conexión.");
    });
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
        (S.link === "off" ? '<button class="btn sm main">' + icon("link") + "Reconectar</button>" : '<button class="btn sm">' + icon("plug") + "Desconectar</button>") +
        (S.link === "server" ? '<button class="btn sm">' + icon("wifi") + "Probar conexión directa</button>" : "") +
        '<button class="btn sm danger" data-unlink>' + icon("x") + "Desvincular</button></div>";
    }
    var p = popover(anchor, html, "pop-link");
    var u = $("[data-unlink]", p); if (u) u.addEventListener("click", function () { p._close(); var s = V3.sheet({ title: "¿Desvincular?", width: 440, body: "<p>Cortás el hilo entre los dos. Para volver a juntarlos hay que leer el código de nuevo.</p>", foot: '<button class="btn" data-n>No, dejarlos</button><button class="btn danger" data-y>Desvincular</button>' }); $("[data-n]", s.el).onclick = function () { s.close(); }; $("[data-y]", s.el).onclick = function () { s.close(); V3.note("Desvinculados. Cada uno trabaja por su lado."); }; });
    var c = $("[data-code]", p); if (c) c.addEventListener("click", function () { p._close(); V3.note(DEV === "desktop" ? "Acá se muestra el código para leer con el celular (lo dibuja el bloque A)." : "Acá se abre la cámara para leer el código de la computadora."); });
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
      else if (S.link === "off") msg = '<div class="sc-state">' + art.phoneArt() + '<div><b>El espejo está en pausa</b><p>Reanudalo para escanear con el celular.</p><button class="btn sm">' + icon("link") + "Reanudar</button></div></div>";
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
      var vb = $("[data-vinc]", sh.el); if (vb) vb.onclick = function () { sh.close(); V3.note("Acá se abre el código para vincular el celular."); };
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
      var p = h('<div class="frame-notice parcel-notice anim-drop">' + art.parcel() + '<div><b class="hand">Llegó una versión nueva</b><p>' + (DEV === "phone" ? "Actualizá cuando termines." : "Tiene arreglos y mejoras. Actualizá cuando termines lo que estás haciendo: no se pierde nada.") + '</p><div class="row"><button class="btn sm main">' + icon("refresh") + 'Actualizar</button><button class="btn sm ghost" data-x>Ahora no</button></div></div></div>');
      document.body.appendChild(p); $("[data-x]", p).onclick = function () { p.style.transition = "transform .3s, opacity .3s"; p.style.transform = "translateY(-20px)"; p.style.opacity = 0; setTimeout(function () { p.remove(); }, 300); };
    } else if (n === "must-update") {
      document.body.appendChild(h('<div class="shutter-down"><div class="slats"></div><div class="shutter-sign card">' + art.parcel() + '<b class="hand">Hay que actualizar</b><p>' + (DEV === "phone" ? "Esta versión ya no anda. Actualizá para seguir." : "Esta versión ya no se entiende con el servidor. Actualizá para seguir: lo que no se mandó, se manda después.") + '</p><button class="btn main lg">' + icon("refresh") + "Actualizar</button></div></div>"));
    } else if (n === "rejected") {
      var r = h('<div class="frame-notice env-notice anim-drop">' + art.envelope() + '<div><b class="hand">Volvió algo sin entrar</b><p>' + (DEV === "phone" ? "El retiro de $ 50.000 de las 11:10 no se guardó." : "El retiro de $ 50.000 que hiciste sin conexión a las 11:10 no se guardó: la caja ya estaba cerrada. Anotalo de nuevo si corresponde.") + '</p><div class="row"><button class="btn sm">' + icon("eye") + 'Ver qué era</button><button class="btn sm ghost" data-x>Entendido</button></div></div></div>');
      document.body.appendChild(r); $("[data-x]", r).onclick = function () { r.remove(); };
    } else if (n === "something-wrong") setTimeout(V3.somethingWrong, 200);
  }
  function lateNote() {
    var r = h('<div class="frame-notice late-notice anim-drop">' + V3.art.bulb("late") + '<div><b class="hand">Buscá internet</b><p>' + (DEV === "phone" ? "Hay cosas sin mandar desde hace más de 24 horas." : "Hay cosas sin mandar desde hace más de 24 horas. Conectate a internet para que lleguen al servidor.") + '</p></div><button class="btn sm icon round" data-x>' + icon("x") + "</button></div>");
    document.body.appendChild(r); $("[data-x]", r).onclick = function () { r.remove(); };
  }

  /* ================================================================ El panel «Estados» de la maqueta */
  function statesPanel(o) {
    var tab = h('<button class="mock-tab" data-states>' + icon("grid") + "Maqueta · Estados</button>");
    document.body.appendChild(tab);
    tab.addEventListener("click", function () {
      var ex = $(".mock-panel"); if (ex) { ex.remove(); return; }
      var groups = [
        ["Quién entró", "who", [["admin", "Administrador"], ["seller", "Vendedor"]], "El Vendedor vende, cobra, mueve la caja, la cierra, cuenta y recibe. No ve costos, ni los números del negocio, ni los cierres."],
        ["La conexión (el foco)", "net", [["on", "En línea"], ["sending", "Enviando"], ["off", "Sin conexión"], ["late", "Más de 24 h"]]],
        ["Trabajar sin conexión", "ow", [["", "No"], ["1", "Sí, este dispositivo"]], "Con «Sí», vender, cobrar y la caja siguen andando sin internet (15)."],
        ["El vínculo (las latas)", "link", [["none", "Sin vincular"], ["direct", "Directo"], ["server", "Por el servidor"], ["off", "Desconectado"], ["waiting", "Esperando"], ["nonet", "Sin internet"]]],
        ["Los avisos del marco", "notice", [["", "Ninguno"], ["new-version", "Versión nueva"], ["must-update", "Hay que actualizar"], ["rejected", "Rechazado"], ["something-wrong", "Algo salió mal"]]]
      ];
      if (o.cases && o.cases.length) groups.push(["Los casos de esta pantalla", "case", [["", "El de siempre"]].concat(o.cases)]);
      var val = { who: S.who, net: S.net, link: S.link, notice: S.notice, ow: S.ow ? "1" : "", "case": S["case"] };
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
    var t = e.target.closest("[data-go]");
    if (t && !t.classList.contains("more-drawer")) { e.preventDefault(); if (t.classList.contains("is-soon")) { V3.note("«" + $(".label, b", t).textContent + "» todavía no está: dice «Pronto»."); return; } V3.go(t.getAttribute("data-go")); return; }
    var r = e.target.closest("[data-room]");
    if (r) { var id = r.getAttribute("data-room"); if (id === "more") openMore(r); else V3.go(firstDrawer(id)); return; }
    var op = e.target.closest("[data-open]");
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
        var k = e.key.toUpperCase();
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
