/* Versión 2 · 00 · La aplicación y 03 · El vínculo: las cuatro pantallas del marco (app-frame, app-notices,
   app-no-permission, device-link-indicator), en los dos dispositivos. Cada index.html pone window.APP_SCREEN con su id.
   No dibujan nada nuevo: muestran y prueban lo que el kit ya pone en todas las pantallas (el marco, sus avisos, la
   pantalla sin permiso y la luz del vínculo). En la computadora cada parte se explica; en el celular, lo justo. */
(function () {
  "use strict";
  var icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"] || "", DESK = FB2.device === "desktop", ID = window.APP_SCREEN;

  function reload(extra) { location.href = FB2.href(ID, extra); }
  function card(ic, title, text, btn) {
    return '<section class="card as-card"><div class="as-h"><span class="as-ic">' + icon(ic) + '</span><h3>' + esc(title) + "</h3></div>" +
      (text ? '<p class="muted">' + text + "</p>" : "") + (btn || "") + "</section>";
  }
  function prow(ic, t1, t2, attrs, right) {
    return '<button class="p-row as-row" ' + attrs + ">" + icon(ic) + '<span class="grow"><span class="t1">' + esc(t1) + "</span>" + (t2 ? '<span class="t2">' + esc(t2) + "</span>" : "") + "</span>" + (right || icon("chevron-right", "ic-16")) + "</button>";
  }
  function layout(F, main, side) {
    F.page.innerHTML = DESK ? '<div class="as"><div class="as-main scroll-thin">' + main + '</div><aside class="as-side scroll-thin">' + side + "</aside></div>" : '<div class="as-p">' + main + "</div>";
    FB2.iconize(F.page); FB2.wireGo(F.page);
  }
  function coach(ic, t, p) { return '<div class="coach">' + icon(ic) + "<b>" + t + "</b><p>" + p + "</p></div>"; }
  function on(F, sel, fn) { FB2.$$(sel, F.page).forEach(function (b) { b.onclick = function (e) { e.preventDefault(); fn(b, e); }; }); }

  /* ---------- app-frame: el marco ---------- */
  function frame(F) {
    var parts = [
      ["navigation", "El menú", DESK ? "Las seis partes del trabajo, siempre a la izquierda: Vender, Caja, Catálogo, Depósito, Negocio y Más. Con Alt y la letra subrayada se llega sin el mouse." : "Abajo: las partes del trabajo.", "menu"],
      ["apps", "Las pestañas", DESK ? "Arriba de cada parte, sus vistas. Lo que no entra va a «Más», que muestra la pestaña abierta si quedó escondida. ← y → pasan de una a otra." : "Las vistas de cada parte.", "tabs"],
      ["cloud-checkmark", "La luz de conexión", DESK ? "Verde: todo llegó al servidor. Amarilla: hay cosas por mandar. Roja: hace más de 24 horas que algo no se manda y no se puede vender." : "Lo que falta mandar.", "net"],
      ["phone-laptop", "El vínculo", DESK ? "Con el celular vinculado, el celular muestra lo mismo y sirve de lector y de cámara." : "Con la computadora.", "link"],
      ["person", "Quién entró", DESK ? "Tu nombre y tu rol. Desde acá se avisa un problema y se sale." : "Avisar y salir.", "person"],
      ["keyboard", "El teclado", DESK ? "Mantené Alt para ver las letras de cada botón. El «…» (Alt + .) junta lo que se usa menos." : "", "keys"]
    ];
    if (!DESK) parts.pop();
    if (DESK) {
      var main = '<div class="as-intro"><h2 class="t-sub1">Así está armada cada pantalla</h2><p class="muted">El marco es igual en todas: lo que cambia es el centro. Tocá «Mostrar» para ver cada parte en funcionamiento.</p></div><div class="as-grid">' +
        parts.map(function (p) { return card(p[0], p[1], p[2], '<button class="btn" data-a="' + p[3] + '">' + icon("eye") + "Mostrar</button>"); }).join("") + "</div>";
      var side = coach("lightbulb", "¿Primera vez?", "Empezá por Vender: es donde pasa casi todo. Lo demás se aprende cuando hace falta; cada pantalla explica a la derecha qué es cada cosa.") +
        coach("question-circle", "Si algo no anda", "Tocá «Avisar», arriba a la derecha. Le llega a quien lo arregla, con una captura y los últimos pasos.") +
        '<button class="btn primary" data-go="sale">' + icon("cart") + "Ir a Vender</button>";
      layout(F, main, side);
    } else layout(F, '<div class="p-list">' + parts.map(function (p) { return prow(p[0], p[1], p[2], 'data-a="' + p[3] + '"'); }).join("") + "</div>");
    on(F, "[data-a]", function (b) {
      var a = b.dataset.a;
      if (a === "menu") flash(DESK ? ".rail, .nav, nav" : ".p-nav, nav");
      else if (a === "tabs") flash(".tabbar, .p-tabs, .tabs");
      else if (a === "net") FB2.pendingDetail(document.querySelector(".net-chip") || b);
      else if (a === "link") FB2.linkDetail(document.querySelector(".link-chip") || b);
      else if (a === "person") FB2.personMenu(document.querySelector(".person, .tb-person, .p-person") || b);
      else if (a === "keys") FB2.toast("Mantené apretada la tecla Alt para ver las letras.", { kind: "info", icon: "keyboard" });
    });
  }
  function flash(sel) {
    var el = document.querySelector(sel); if (!el) return;
    el.classList.remove("as-flash"); void el.offsetWidth; el.classList.add("as-flash");
    setTimeout(function () { el.classList.remove("as-flash"); }, 1600);
  }

  /* ---------- app-notices: los avisos del marco ---------- */
  var NOTICES = [
    ["new-version", { notice: "new-version" }, "arrow-sync", "Hay una versión nueva", "Hay una versión nueva", "Arriba, en azul. Se actualiza cuando conviene: no se pierde lo que estás haciendo.", "Actualizar o cerrar"],
    ["must-update", { notice: "must-update" }, "arrow-sync", "Hay que actualizar para seguir", "Hay que actualizar", "Tapa la pantalla: esta versión ya no se entiende con el servidor. Lo que estabas haciendo no se pierde.", "Solo «Actualizar»"],
    ["rejected", { notice: "rejected" }, "error-circle", "Se rechazó algo hecho sin conexión", "Algo rechazado", "En rojo, con qué fue, la hora y el importe, y dónde quedó para revisarlo (Anomalías).", "«Entendido»"],
    ["off", { net: "off" }, "wifi-off", "Sin conexión", "Sin conexión", "En amarillo. Lo que necesita internet queda en gris; lo que se hizo se manda solo al volver.", "«Reintentar»"],
    ["late", { net: "late" }, "error-circle", "Más de 24 horas sin mandar", "Más de 24 h", "En rojo: hasta que se mande lo pendiente, no se puede vender. Buscá internet.", "«Reintentar»"],
    ["wrong", { notice: "wrong" }, "emoji-sad", "Algo salió mal", "Algo salió mal", "Un cuadro: no es tu culpa y lo que hacías sigue ahí. «Avisar y seguir» le manda una captura (con datos tapados) a quien lo arregla.", "Avisar o seguir"]
  ];
  var NG = "minmax(0,1fr) 150px 140px 96px";
  function notices(F) {
    var cur = S.notice || (S.net === "off" ? "off" : S.net === "late" ? "late" : "");
    if (DESK) {
      var main = '<div class="as-intro"><h2 class="t-sub1">Los avisos que pone el marco</h2><p class="muted">Aparecen arriba de cualquier pantalla, en cualquier parte. Elegí uno para verlo puesto. En la computadora explican; en el celular dicen lo mínimo.</p></div>' +
        '<section class="card"><div class="grid-h as-ng" style="grid-template-columns:' + NG + '"><span>Aviso y texto de la computadora</span><span>En el celular</span><span>Se cierra con</span><span></span></div>' +
        NOTICES.map(function (n) { return '<div class="row as-ng' + (cur === n[0] ? " sel" : "") + '" style="grid-template-columns:' + NG + '" data-row data-n="' + n[0] + '"><span class="as-d">' + icon(n[2]) + "<span><b>" + esc(n[3]) + '</b><span class="hint">' + esc(n[5]) + "</span></span></span><span>" + esc(n[4]) + '</span><span class="hint">' + esc(n[6]) + "</span>" +
          (cur === n[0] ? '<span class="tag brand">Puesto</span>' : '<button class="btn" data-n="' + n[0] + '">' + icon("eye") + "Ver</button>") + "</div>"; }).join("") + "</section>" +
        (cur ? '<button class="btn subtle" data-n="">' + icon("dismiss") + "Sacar el aviso</button>" : "");
      var side = coach("lightbulb", "Texto largo y corto", "Cada aviso tiene dos textos: el largo, en la computadora, dice qué pasó y qué hacer; el corto, en el celular, solo qué pasó.") +
        coach("info", "Lo urgente tapa", "Solo «Hay que actualizar» tapa la pantalla. Los demás dejan seguir trabajando.") +
        coach("settings", "También desde «Estados»", "El panel de la maqueta (abajo a la derecha) pone cualquier aviso en cualquier pantalla.");
      layout(F, main, side);
    } else layout(F, '<div class="p-list">' + NOTICES.map(function (n) { return prow(n[2], n[4], null, 'data-n="' + n[0] + '"', cur === n[0] ? icon("checkmark", "ic-16") : null); }).join("") + "</div>" +
      (cur ? '<button class="btn" style="margin-top:12px;width:100%" data-n="">' + icon("dismiss") + "Sacar el aviso</button>" : ""));
    on(F, "[data-n]", function (b) {
      var k = b.dataset.n, n = NOTICES.filter(function (x) { return x[0] === k; })[0];
      S.notice = ""; S.net = "on"; reload(n ? n[1] : null);
    });
  }

  /* ---------- app-no-permission: la pantalla sin permiso ---------- */
  var NP = { costs: ["Ver costos", "ver los costos"], business: ["Ver cómo va el negocio", "ver cómo va el negocio"], closings: ["Ver los cierres de caja", "ver los cierres de caja"], roles: ["Administrar roles", "cambiar los roles"] };
  function noPerm(F) {
    var k = NP[C] ? C : "business";
    F.page.classList.add("noscroll");
    FB2.noPermission(F.page, { perm: NP[k][0], what: NP[k][1] });
  }

  /* ---------- device-link-indicator: la luz del vínculo ---------- */
  var LINKS = [
    ["none", "link-dismiss", "Sin vincular", "Sin vincular", "No hay luz: en su lugar, «Vincular el celular». Al tocarlo, se muestra el código para leer con el otro."],
    ["direct", "phone", "Directo", "Directo", "Verde: los dos están en la misma red del local. Es lo más rápido."],
    ["server", "phone", "Por el servidor", "Por el servidor", "Amarilla: se hablan a través del servidor porque no se ven en la red. Anda, un poco más lento."],
    ["asleep", "phone", "Sin conectar", "Sin conectar", "Gris: el otro tiene Ferrebress cerrado o apagado. Al abrirlo, vuelve solo."],
    ["paused", "pause-circle", "En pausa", "Espejo en pausa", "Amarilla: alguien pausó el espejo. Cada uno sigue por su lado hasta «Reanudar»."]
  ];
  function linkInd(F) {
    if (DESK) {
      var main = '<div class="as-intro"><h2 class="t-sub1">La luz del vínculo</h2><p class="muted">Arriba a la derecha, al lado de la conexión. Dice si el celular está vinculado y cómo se hablan. Tocala para ver el detalle, pausar o desvincular.</p></div>' +
        '<section class="card">' + LINKS.map(function (l) { var cur = S.link === l[0];
          return '<div class="row as-lk' + (cur ? " sel" : "") + '" style="grid-template-columns:250px minmax(0,1fr) 160px" data-row data-l="' + l[0] + '"><span class="as-chip">' + icon(l[1], "ic-16") + (l[0] === "none" ? "Vincular el celular" : '<span class="dot ' + { direct: "", server: "warn", asleep: "off", paused: "warn" }[l[0]] + '"></span>Celular · ' + esc(l[2])) + '</span><span class="hint">' + esc(l[4]) + "</span>" +
            (cur ? '<button class="btn primary" data-open>' + icon("eye") + "Ver el detalle</button>" : '<button class="btn" data-l="' + l[0] + '">Ponerla así</button>') + "</div>"; }).join("") + "</section>";
      var side = coach("phone", "Para qué sirve el celular vinculado", "Muestra lo mismo que la computadora, lee los códigos de barras con la cámara y saca las fotos (la mercadería que llega, un producto). Sin celular, la foto se elige como archivo.") +
        coach("lock-closed", "Es seguro", "Cada vínculo es de una persona y se corta desde Más → Configuración. Si se pierde un celular, «Se me perdió» corta todo.");
      layout(F, main, side);
    } else layout(F, '<div class="p-list">' + LINKS.map(function (l) { return prow(l[1], l[3], null, 'data-l="' + l[0] + '"', S.link === l[0] ? icon("checkmark", "ic-16") : null); }).join("") + "</div>" +
      '<button class="btn primary" style="margin-top:12px;width:100%" data-open>' + icon("phone-laptop") + "Ver el detalle</button>");
    on(F, "[data-l]", function (b) { if (b.dataset.l === S.link) { FB2.linkDetail(document.querySelector(".link-chip") || b); return; } reload({ link: b.dataset.l }); });
    on(F, "[data-open]", function (b) { FB2.linkDetail(document.querySelector(".link-chip") || b); });
  }

  var CFG = {
    "app-frame": { icon: "apps", title: "El marco", phoneTitle: "El marco", sub: "Lo que está en todas las pantallas: el menú, las pestañas, la conexión, el vínculo y quién entró.", render: frame },
    "app-notices": { icon: "alert", title: "Los avisos", phoneTitle: "Avisos", sub: "Lo que el marco avisa arriba de cualquier pantalla: versión nueva, sin conexión, algo rechazado, algo que salió mal.", render: notices },
    "app-no-permission": { icon: "lock-closed", title: "Sin permiso", phoneTitle: "Sin permiso", sub: "Lo que ve quien abre algo para lo que su rol no tiene permiso.", render: noPerm,
      cases: [["business", "Ver cómo va el negocio"], ["costs", "Ver costos"], ["closings", "Ver los cierres de caja"], ["roles", "Administrar roles"]] },
    "device-link-indicator": { icon: "phone-laptop", title: "El vínculo", phoneTitle: "Vínculo", sub: "La luz que dice si el otro dispositivo está vinculado y cómo se hablan.", render: linkInd }
  }[ID];
  CFG.id = ID; CFG.part = "sell"; CFG.noTabs = ID !== "app-frame";
  var r = CFG.render; CFG.render = function (F) { r(F); };
  FB2.screen(CFG);
})();
