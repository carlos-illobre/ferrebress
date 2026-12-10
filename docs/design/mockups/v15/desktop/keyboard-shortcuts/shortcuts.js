/* Configuración → Atajos de teclado (Zócalo 13 · pantallas 1 y 2), solo en la computadora y con la extensión
   «Atajos de teclado». La lista es el mapa de atajos (R6.1): primero las teclas de toda la aplicación y después
   las de cada pantalla, por parte del menú. Se toca una acción, se aprieta la tecla nueva y queda, sin «Guardar»
   (R5.1); si ya la usa otra, «Cambiarlas de lugar» o «Cancelar» (R5.4); las del navegador y las de moverse no
   se eligen (R5.5); «Volver a como viene» en cada una y en todas, con «Deshacer» (R5.6).
   Estados: ?ks=some|none (lo que ya cambió la persona), ?nokey=1|0 (una «Sin tecla», R5.9),
   ?show=wait|clash|browser|move (el renglón de «Descuento» en cada caso). Lo cambiado, en sessionStorage. */
(function () {
  "use strict";
  var FB, $, $$, root;
  var q = new URLSearchParams(location.search);
  var DEF = [
    { g: "En toda la aplicación", items: [
      ["menu", "Ir al menú", "Alt + 0"], ["dots", "Abrir «Otras cosas»", "Alt + ."], ["theme", "Modo claro u oscuro", "Alt + O"],
      ["eye", "Ocultar o mostrar los importes", "Alt + Mayús + O"], ["report", "Avisar un error o una mejora", "Alt + Mayús + A"], ["scan", "Escanear", "Alt + E", "Donde la pantalla lo ofrece"]] },
    { g: "Vender · Vender", items: [
      ["s-search", "Ir a la búsqueda", "/"], ["s-free", "Ítem libre", "Alt + I"], ["s-disc", "Descuento", "Alt + D"], ["s-order", "Tomar un pedido", "Alt + T"],
      ["s-hold", "En espera", "Alt + S"], ["s-client", "Elegir un cliente", "Alt + C"], ["s-qty", "La cantidad del renglón", "Alt + Q"], ["s-quote", "Presupuesto", "Alt + G"]] },
    { g: "Vender · Caja", items: [["c-in", "Entró dinero", "Alt + I"], ["c-out", "Salió dinero", "Alt + R"], ["c-close", "Cerrar la caja", "Alt + C"], ["c-closings", "Ver los cierres", "Alt + G"]] },
    { g: "Catálogo · Productos", items: [["p-search", "Ir a la búsqueda", "/"], ["p-margins", "Los márgenes rápidos", "Alt + 1 a 5", "Una fila: cuenta como una sola"], ["p-combo", "Armar un combo", "Alt + B"], ["p-history", "Historia", "Alt + T"]] },
    { g: "Catálogo · Listas", items: [["l-upload", "Subir una lista", "Alt + S"], ["l-new", "Proveedor nuevo", "Alt + P"]] },
    { g: "Depósito · Stock", items: [["k-have", "Hay N", "Alt + Y"], ["k-take", "Sacar N", "Alt + S"], ["k-history", "Historia del stock", "Alt + T"]] },
    { g: "Negocio · Resumen", items: [["o-refresh", "Actualizar", "Alt + A"], ["o-period", "El período", "Alt + P"]] },
    { g: "Más · Procesos (el editor)", items: [["e-step", "Agregar un paso", "Alt + P"], ["e-dec", "Agregar una decisión", "Alt + D"], ["e-del", "Borrar", "Alt + B"],
      ["e-pub", "Publicar", "Alt + U"], ["e-zin", "Agrandar el dibujo", "+"], ["e-zout", "Achicar el dibujo", "−"]] }
  ];
  var KEY = "fb-v15-keys";
  var MINE = (function () {
    try { var s = sessionStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) { /* nada */ }
    var m = q.get("ks") === "none" ? {} : { "s-free": "Alt + L", "l-upload": "Ctrl + U" };
    if (q.get("nokey") !== "0") m["s-quote"] = null;   // R5.9: una versión nueva le dio su tecla a otra; la persona la usaba
    return m;
  })();
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(MINE)); } catch (e) { /* nada */ } }
  var UI = { wait: null, msg: null, clash: null };   // msg: [id, "bad"|"warn", texto]; clash: {id, combo, other}

  function itemOf(id) { var r = null; DEF.forEach(function (g, gi) { g.items.forEach(function (it) { if (it[0] === id) r = { g: gi, it: it }; }); }); return r; }
  function keyOf(id) { return Object.prototype.hasOwnProperty.call(MINE, id) ? MINE[id] : itemOf(id).it[2]; }
  function changed(id) { return Object.prototype.hasOwnProperty.call(MINE, id) && MINE[id] !== itemOf(id).it[2]; }
  function anyChanged() { return Object.keys(MINE).some(changed); }
  function esc(s) { return FB.esc(s); }

  /* ---------- La tecla que se apretó, escrita como en las ayudas ---------- */
  var NAMES = { " ": "Espacio", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Enter: "Enter", Escape: "Esc", Tab: "Tab", "-": "−", Backspace: "Retroceso", Delete: "Supr", PageUp: "RePág", PageDown: "AvPág", Home: "Inicio", End: "Fin" };
  function combo(e) {
    var k = e.key;
    if (/^(Alt|Control|Shift|Meta|AltGraph|CapsLock)$/.test(k)) return null;
    if (e.altKey && e.code && /^(Key|Digit)/.test(e.code)) k = e.code.replace(/^(Key|Digit)/, "");   // Alt cambia la letra en algunos teclados
    var name = NAMES[k] || (k.length === 1 ? k.toUpperCase() : k);
    var parts = []; if (e.ctrlKey) parts.push("Ctrl"); if (e.altKey) parts.push("Alt"); if (e.shiftKey && (e.ctrlKey || e.altKey)) parts.push("Mayús");
    return parts.concat([name]).join(" + ");
  }
  var BROWSER = ["Ctrl + W", "Ctrl + T", "Ctrl + N", "Ctrl + L", "Ctrl + R", "Ctrl + Tab", "Ctrl + Mayús + T", "Ctrl + Mayús + N", "Alt + F4", "F5", "F11", "F12",
    "Ctrl + C", "Ctrl + V", "Ctrl + X", "Ctrl + Z", "Ctrl + A", "Ctrl + P", "Ctrl + F"];
  var MOVE = /^(↑|↓|←|→|Enter|Esc|Tab|Alt \+ [↑↓←→]|Mayús \+ Tab)$/;

  /* ---------- Lo que se ve ---------- */
  function rowHtml(it) {
    var id = it[0], k = keyOf(id), wait = UI.wait === id, ch = changed(id);
    var cap = wait ? '<span class="kcap">Apretá la tecla nueva</span>' : k == null ? '<span class="kcap none">Sin tecla</span>' : '<span class="kcap' + (ch ? " changed" : "") + '">' + esc(k).replace(/ 0$/, " 0 (cero)") + "</span>";   // que no se confunda con la O
    var msg = "";
    if (UI.msg && UI.msg[0] === id) msg = '<div class="ks-msg ' + UI.msg[1] + '">' + FB.icon(UI.msg[1] === "bad" ? "ban" : "info", "icon-s") + '<span class="grow">' + esc(UI.msg[2]) + "</span></div>";
    if (UI.clash && UI.clash.id === id) {
      var o = itemOf(UI.clash.other).it;
      msg = '<div class="ks-msg warn ks-clash">' + FB.icon("triangle-alert", "icon-s") + '<span class="grow">' + esc(UI.clash.combo) + " ya es «" + esc(o[1]) + "»</span>" +
        '<button class="btn sm btn-dark" data-a="swap">Cambiarlas de lugar</button><button class="btn sm btn-plain" data-a="cancel">Cancelar</button></div>';
    }
    return '<div class="ks-row' + (wait ? " is-wait" : "") + '" role="button" tabindex="0" data-id="' + id + '" aria-label="' + esc(it[1]) + ": " + esc(k || "sin tecla") + '">' +
      '<span class="nm">' + esc(it[1]) + (it[3] ? "<small>" + esc(it[3]) + "</small>" : "") + "</span>" +
      (ch || k == null ? '<button class="reset" data-a="reset" title="Vuelve a ' + esc(itemOf(id).it[2]) + '">Volver a como viene</button>' : "<span></span>") + cap + msg + "</div>";
  }
  function paint() {
    var off = FB.offline(), term = ($("#ks-q") && $("#ks-q").value || "").trim().toLowerCase();
    var groups = DEF.map(function (g) {
      var items = g.items.filter(function (it) { return !term || it[1].toLowerCase().indexOf(term) >= 0 || String(keyOf(it[0]) || "sin tecla").toLowerCase().indexOf(term) >= 0; });
      return items.length ? '<section class="card ks-group"><div class="group-head">' + esc(g.g) + "</div>" + items.map(rowHtml).join("") + "</section>" : "";
    }).join("");
    $(".ks-list").innerHTML = groups || '<div class="empty"><div class="badge">' + FB.icon("search-x", "icon-xl") + '</div><div class="t-section">Ningún atajo con «' + esc(term) + "»</div></div>";
    $(".ks-all").style.display = anyChanged() && !off ? "" : "none";
    $(".ks-off").style.display = off ? "" : "none";
    root.classList.toggle("is-off", off);
    FB.decorate($(".ks-list"));
  }
  function build() {
    root.innerHTML = '<div class="notice ks-off" style="display:none">' + FB.icon("wifi-off", "icon") + '<span class="grow">Sin conexión: los atajos andan, pero se cambian con conexión</span></div>' +
      '<div class="ks-top"><label class="search"><i class="icon" data-icon="search"></i><input id="ks-q" class="input" placeholder="Buscá una acción o una tecla" autocomplete="off" aria-label="Buscar un atajo"></label>' +
      '<button class="help-q" data-help="Tocá una acción y apretá la tecla nueva: queda en el momento, en todas tus computadoras. Esc la deja como estaba. Las flechas, Enter, Esc y Tab no se cambian. No va a Quién hizo qué." data-help-title="Cambiar un atajo" aria-label="Cómo se cambia">?</button>' +
      '<span class="grow"></span><button class="btn btn-plain ks-all" data-a="reset-all" data-key="V">' + FB.icon("rotate-ccw", "icon-s") + "Volver a como viene</button></div>" +
      '<div class="ks-list"></div>';
    FB.decorate(root);
    $("#ks-q").addEventListener("input", paint);
  }

  /* ---------- Cambiar una tecla ---------- */
  function startWait(id) { if (FB.offline()) return; UI.wait = id; UI.msg = null; UI.clash = null; document.body.classList.add("ks-listening"); paint(); }
  function stopWait() { UI.wait = null; document.body.classList.remove("ks-listening"); }
  function clashWith(id, k) {
    var me = itemOf(id), hit = null;
    DEF.forEach(function (g, gi) { if (gi !== me.g && gi !== 0 && me.g !== 0) return; g.items.forEach(function (it) { if (it[0] !== id && keyOf(it[0]) === k) hit = it[0]; }); });
    return hit;   // R5.4: la misma pantalla o las de toda la aplicación; en otra pantalla no choca
  }
  function setKey(id, k) { MINE[id] = k; if (k === itemOf(id).it[2]) delete MINE[id]; save(); }
  function pressed(e) {
    var id = UI.wait, k = combo(e);
    if (e.key === "Escape" && !e.altKey && !e.ctrlKey) { stopWait(); paint(); return; }   // Esc: como estaba
    if (!k) return;
    stopWait();
    if (MOVE.test(k)) { UI.msg = [id, "bad", "Esa tecla es para moverse"]; paint(); return; }
    if (BROWSER.indexOf(k) >= 0 || /^Alt \+ F4$/.test(k)) { UI.msg = [id, "bad", "Esa tecla la usa el navegador; elegí otra"]; paint(); return; }
    if (k === keyOf(id)) { paint(); return; }
    var other = clashWith(id, k);
    if (other) { UI.clash = { id: id, combo: k, other: other }; paint(); return; }
    setKey(id, k); UI.msg = null; paint();
  }
  // Se escucha antes que el marco (este archivo carga antes que frame.js): mientras espera, la tecla es para el atajo
  window.addEventListener("keydown", function (e) {
    if (!UI.wait) return;
    e.preventDefault(); e.stopImmediatePropagation();
    pressed(e);
  }, true);

  function onClick(e) {
    var a = e.target.closest("[data-a]"), row = e.target.closest(".ks-row");
    if (a) {
      var act = a.dataset.a;
      if (act === "reset-all") {
        var was = JSON.parse(JSON.stringify(MINE)); MINE = {}; save(); paint();
        FB.toast("Volvieron todos a como vienen", { undo: function () { MINE = was; save(); paint(); }, ms: 5000 });
        return;
      }
      if (act === "reset") {
        var id = row.dataset.id, def = itemOf(id).it[2], other = clashWith(id, def);
        if (other) { UI.clash = { id: id, combo: def, other: other }; paint(); return; }   // R5.6: como en R5.4
        setKey(id, def); delete MINE[id]; save(); paint(); return;
      }
      if (act === "swap") { var c = UI.clash, mine = keyOf(c.id); setKey(c.other, mine); setKey(c.id, c.combo); UI.clash = null; paint(); return; }
      if (act === "cancel") { UI.clash = null; paint(); return; }
    }
    if (row && !e.target.closest(".ks-msg")) { if (UI.wait === row.dataset.id) { stopWait(); paint(); } else startWait(row.dataset.id); }
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; root = $(".ks");
    function rl(k, v) { var u = new URL(location.href); u.searchParams.set(k, v); try { sessionStorage.removeItem(KEY); } catch (e) { /* nada */ } location.href = u.toString(); }
    FB.addState({ id: "ks", label: "Lo que cambió la persona", value: q.get("ks") || "some", options: [["some", "Dos atajos cambiados"], ["none", "Nada: todo como viene"]], onChange: function (v) { rl("ks", v); } });
    FB.addState({ id: "ks-nokey", label: "Un atajo «Sin tecla» (versión nueva)", value: q.get("nokey") === "0" ? "0" : "1", options: [["1", "«Presupuesto» quedó sin tecla"], ["0", "Ninguno"]], onChange: function (v) { rl("nokey", v); } });
    FB.addState({ id: "ks-show", label: "El renglón de «Descuento»", value: q.get("show") || "none", options: [["none", "Como está"], ["wait", "Esperando la tecla nueva"], ["clash", "La tecla ya la usa otra"], ["browser", "Una tecla del navegador"], ["move", "Una tecla para moverse"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("show", v); location.href = u.toString(); } });
    build();
    var show = q.get("show");
    if (show === "wait") startWait("s-disc");
    if (show === "clash") UI.clash = { id: "s-disc", combo: "Alt + S", other: "s-hold" };
    if (show === "browser") UI.msg = ["s-disc", "bad", "Esa tecla la usa el navegador; elegí otra"];
    if (show === "move") UI.msg = ["s-disc", "bad", "Esa tecla es para moverse"];
    paint();
    root.addEventListener("click", onClick);
    root.addEventListener("keydown", function (e) { var r = e.target.closest && e.target.closest(".ks-row"); if (r && e.target === r && (e.key === "Enter" || e.key === " ") && !UI.wait) { e.preventDefault(); startWait(r.dataset.id); } });
    document.addEventListener("click", function (e) { if (e.target.closest('[data-act="print"]')) window.print(); });
    FB.on(paint);
    if (show && show !== "none" && show !== "wait") { var r = $('.ks-row[data-id="s-disc"]'); if (r) r.scrollIntoView({ block: "center" }); }
    if (show === "wait") { var w = $('.ks-row[data-id="s-disc"]'); if (w) w.scrollIntoView({ block: "center" }); }
  });
})();
