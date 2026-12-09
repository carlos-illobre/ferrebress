/* Los objetos del marco, a la vista: app-notices (la vidriera de los avisos), app-no-permission (la puerta con llave)
   y device-link-indicator (el teléfono de latas).
   - app-notices: una vidriera con un objeto por aviso. Tocar un objeto hace aparecer el aviso de verdad, como en
     cualquier pantalla (los del kit, con ?notice= y ?net=; los que el kit no tiene, los arma este módulo: varios
     rechazados uno debajo del otro, lo contado en un conteo cerrado con sus productos, la espera y salir con cosas
     sin mandar). La luz de la vitrina alumbra el que está puesto.
   - app-no-permission (02 · R7.7, R7.8): la puerta con candado y el cartel colgado; al lado, el anotador con lo que
     falta, quién lo tiene, quién lo da y tus llaveros; «Copiar el pedido» arranca la hoja del anotador.
     Perdido usándolo: la puerta se cierra sola, la mecha de 5 s y «Ir a Vender».
   - device-link-indicator (03 · pantalla 1): las dos latas grandes con el hilo, el estado en tiza y los botones del
     estado; el detalle de verdad es el de las latas del marco. */
(function () {
  "use strict";
  var V3 = window.V3, A = window.V3A, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, S = V3.S, D = A.D, art = V3.art;
  var SCREEN = document.body.getAttribute("data-screen"), C = S["case"] || "";
  var Q = new URLSearchParams(location.search);
  function reload(set) { var q = new URLSearchParams(location.search); ["notice", "net", "a"].forEach(function (k) { q.delete(k); }); Object.keys(set).forEach(function (k) { if (set[k]) q.set(k, set[k]); }); location.search = q.toString(); }

  /* ================================================================ app-notices */
  var NOTICES = [
    ["new-version", art.parcel(), "Llegó una versión nueva", { notice: "new-version" }],
    ["must-update", art.shutter(), "Hay que actualizar", { notice: "must-update" }],
    ["rejected", art.envelope(), "Volvió algo sin entrar", { notice: "rejected" }],
    ["many", '<span class="an-pile">' + art.envelope() + art.envelope() + art.envelope() + "</span>", "Volvieron varias", null],
    ["count", '<span class="an-pile one">' + art.envelope() + '<span class="an-list">' + icon("list") + "</span></span>", "Lo contado en un conteo cerrado", null],
    ["offline", art.bulb("off"), "Sin conexión", { net: "off" }],
    ["late", art.bulb("late"), "Más de 24 horas sin mandar", { net: "late" }],
    ["wrong", art.screwBroken(), "Algo salió mal", null],
    ["wait", '<span class="an-nut"><svg viewBox="0 0 60 60"><path d="M30 4l22.5 13v26L30 56 7.5 43V17z" fill="#a9b0b6" stroke="#2a2119" stroke-width="2.5"/><circle cx="30" cy="30" r="10" fill="#3d2c1f" stroke="#2a2119" stroke-width="2"/></svg></span>', "La espera", null],
    ["exit", art.timeclock(), "Salir con cosas sin mandar", { net: "off", a: "exit" }],
    ["offline-done", art.register(), "Hecho sin conexión", null]
  ];
  function cur() { return Q.get("a") === "exit" ? "exit" : S.notice || (S.net === "late" ? "late" : S.net === "off" ? "offline" : ""); }
  function noticesScreen() {
    V3.screen({ id: "app-notices", drawer: "app-notices", room: "more", title: "Los avisos", render: function (m) {
      m.classList.add("a-show", "an-screen");
      var c = cur();
      m.innerHTML = '<div class="an-head"><h2 class="chalk-title">La vidriera de los avisos</h2><p>' + (D ? "Lo que el marco avisa encima de cualquier pantalla. Tocá un objeto: el aviso aparece como en el mostrador." : "Tocá uno: aparece como en cualquier pantalla.") + "</p></div>" +
        '<div class="an-window"><span class="an-glare"></span><div class="an-shelves">' + NOTICES.map(function (n) {
          return '<button class="an-obj' + (c === n[0] ? " lit" : "") + '" data-n="' + n[0] + '"><span class="an-spot"></span><span class="an-art">' + n[1] + '</span><span class="an-tag"><span class="an-hole"></span>' + esc(n[2]) + "</span></button>";
        }).join("") + "</div></div>" +
        (c ? '<button class="btn an-clear" data-clear>' + icon("x") + "Sacar el aviso</button>" : "") +
        '<div class="an-sample card" data-needs-net><b>' + icon("refresh") + "Ponerle precio nuevo a la lista</b><small>Una muestra de algo que necesita internet: sin conexión, se pone gris.</small></div>";
      $$("[data-n]", m).forEach(function (b) { b.onclick = function () { pick(b.getAttribute("data-n"), b); }; });
      var cl = $("[data-clear]", m); if (cl) cl.onclick = function () { reload({}); };
      if (Q.get("a") === "exit") setTimeout(exitSheet, 400);
    } });
  }
  function pick(k, b) {
    var n = NOTICES.filter(function (x) { return x[0] === k; })[0];
    if (n[3]) { reload(n[3]); return; }
    $$(".an-obj", document).forEach(function (x) { x.classList.toggle("lit", x === b); });
    if (k === "wrong") V3.somethingWrong();
    else if (k === "many") stack(REJ);
    else if (k === "count") stack([REJ[2]]);
    else if (k === "wait") waitDemo();
    else if (k === "offline-done") { if ((window.V3_READY || []).indexOf("anomalies") >= 0) location.href = "../anomalies/index.html?case=offline-sent"; else V3.go("anomalies"); }
  }
  var REJ = [
    ["El retiro de $ 50.000 de las 11:10 no se guardó", "La caja ya estaba cerrada. Si corresponde, anotalo de nuevo.", "La caja quedó como estaba."],
    ["La devolución de las 11:40 no entró", "Esa venta ya estaba anulada desde otra computadora.", "No se tocó el stock del Taladro percutor 650 W."],
    ["Lo que contaste en Sanitarios a las 10:50 se perdió", "El conteo ya estaba cerrado cuando llegó.", "No se aplicó ni quedó para revisar.", ["Codo PVC 40 mm · 12 un.", "Cinta de teflón ¾\" · 30 un.", "Llave de paso ½\" · 4 un."]]
  ];
  function stack(list) {
    $$(".an-stack").forEach(function (x) { x.remove(); });
    var el = h('<div class="an-stack">' + list.map(function (r, i) {
      return '<div class="frame-notice env-notice anim-drop" style="animation-delay:' + i * 120 + 'ms">' + art.envelope() + '<div><b class="hand">' + esc(r[0]) + "</b><p>" + esc(r[1]) + (D ? " " + esc(r[2]) : "") + "</p>" +
        (r[3] ? '<ul class="an-prods">' + r[3].map(function (p) { return "<li>" + icon("box") + esc(p) + "</li>"; }).join("") + "</ul>" : "") +
        '<div class="row"><button class="btn sm" data-x>' + icon("check") + "Entendido</button></div></div></div>";
    }).join("") + "</div>");
    document.body.appendChild(el);
    $$("[data-x]", el).forEach(function (b) { b.onclick = function () { var n = b.closest(".frame-notice"); n.classList.add("anim-crumple"); setTimeout(function () { n.remove(); if (!$(".frame-notice", el)) el.remove(); }, 480); }; });
  }
  function waitDemo() {
    var s = V3.sheet({ title: "La espera", width: 480, body: '<div class="a-confirm"><p>' + (D ? "Lo que tarda más de 300 ms muestra la tuerca en el botón; pasado 1 segundo, dice qué hace y cuánto lleva. Probalo:" : "Tocá: a los 300 ms, la tuerca; al segundo, qué hace.") + "</p></div>",
      foot: '<button class="btn" data-quick>Algo rápido</button><button class="btn main" data-slow>' + icon("a-upload") + "Subir la lista de Tornillos Sur</button>" });
    var sl = $("[data-slow]", s.el), q = $("[data-quick]", s.el);
    sl.onclick = function () { V3.busy(sl, 3200, "Subiendo la lista… 1,2 de 3 MB").then(function () { V3.done("Listo: la lista subió."); }); };
    q.onclick = function () { V3.busy(q, 200).then(function () { V3.note("Respondió en menos de 300 ms: no se mostró ninguna espera."); }); };
  }
  function exitSheet() {
    var s = V3.sheet({ title: "Quedan cosas sin mandar", width: 480, body: '<div class="a-confirm">' + art.timeclock() + "<p>" + (D ? "Tenés <b>3 cosas</b> que todavía no llegaron al servidor. Si salís, quedan guardadas en este dispositivo y salen solas cuando vuelvas a entrar con conexión. Nadie más las ve." : "Tenés <b>3 cosas</b> sin mandar. Quedan guardadas y salen cuando vuelvas a entrar.") + "</p></div>",
      foot: '<button class="btn main" data-n>Quedarme</button><button class="btn danger" data-y>' + icon("a-signout") + "Salir igual</button>" });
    $("[data-n]", s.el).onclick = function () { s.close(); };
    $("[data-y]", s.el).onclick = function () { location.href = "../../../sign-in/adapted/index.html"; };
  }

  /* ================================================================ app-no-permission */
  var NP = {
    business: ["Ver cómo va el negocio", "ver cómo va el negocio", "Negocio", ["admin", "manager", "super"]],
    costs: ["Ver costos", "ver los costos de un producto", "la ficha del producto", ["admin", "manager", "super"]],
    closings: ["Ver los cierres de caja", "ver los cierres de caja", "Cierres de caja", ["admin", "manager", "super"]],
    roles: ["Administrar roles", "cambiar los roles", "Roles", ["admin", "super"]]
  };
  function noPermScreen() {
    V3.screen({ id: "app-no-permission", drawer: "app-no-permission", room: "more", title: "Sin permiso",
      cases: [["business", "Ver cómo va el negocio"], ["costs", "Ver costos"], ["closings", "Ver los cierres de caja"], ["roles", "Administrar roles"], ["lost", "Lo pierde mientras lo usa"]],
      render: function (m) { m.classList.add("a-show", "np-screen"); if (C === "lost") lost(m); else door(m, NP[C] || NP.business); } });
  }
  function holdersOf(roleIds) {
    return roleIds.filter(function (r) { return A.ROLE[r]; }).map(function (r) {
      var ps = A.holders(r);
      return '<div class="np-ring">' + A.roleTag(r) + '<span class="np-faces">' + ps.map(function (p) { return A.gafete(p, "sm") + "<small>" + esc(p.name.split(" ")[0]) + "</small>"; }).join("") + "</span></div>";
    }).join("");
  }
  function door(m, np) {
    var me = A.BY.mp, info = A.permInfo(np[0]) || { desc: "" };
    var givers = A.PEOPLE.filter(function (p) { return !p.inactive && A.permsOf(p).indexOf("Administrar roles") >= 0; });
    m.innerHTML = '<div class="np-wrap">' +
      '<div class="np-door"><span class="np-frame"></span><span class="np-leaf"><i></i><i></i><i></i><i></i></span><span class="np-knob"></span><span class="np-lock">' + art.padlock() + "</span>" +
      '<div class="np-sign"><span class="np-cords"></span><b class="hand">No tenés permiso</b><span>para ' + esc(np[1]) + "</span></div></div>" +
      '<div class="np-pad"><span class="np-spiral"></span><div class="np-page" data-page>' +
      '<p class="np-miss">Hace falta <b>«' + esc(np[0]) + '»</b></p><p class="np-what">' + icon(info.icon || "key") + esc(info.desc) + "</p>" +
      '<h4>Lo tienen</h4><div class="np-rings">' + holdersOf(np[3]) + "</div>" +
      '<h4>Te lo puede dar</h4><div class="np-givers">' + givers.map(function (p) { return '<span class="np-giver">' + A.gafete(p, "sm") + "<b>" + esc(p.name) + "</b></span>"; }).join("") + "<small>" + (D ? "Quien tiene «Administrar roles», en Más → Usuarios → Roles." : "En Usuarios → Roles.") + "</small></div>" +
      '<h4>Tus llaveros</h4><div class="np-mine">' + me.roles.map(function (r) { return A.roleTag(r); }).join("") + "</div></div>" +
      '<div class="np-btns"><button class="btn main" data-go="sale" data-key="V">' + icon("back") + 'Ir a Vender</button><button class="btn" data-copy data-key="C">' + icon("a-copy") + "Copiar el pedido</button></div></div>" +
      (S.who === "admin" ? '<span class="np-asif">Así lo ve Marcos Paz, que es Vendedor</span>' : "") + "</div>";
    $("[data-copy]", m).onclick = function () {
      var txt = "Hola, soy " + me.name + ". Para " + np[1] + " en Ferrebress me hace falta el permiso «" + np[0] + "». ¿Me lo podés dar? Se da en Más → Usuarios → Roles.";
      try { if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(function () {}); } catch (e) { /* sin portapapeles en la maqueta */ }
      var page = $("[data-page]", m), tear = page.cloneNode(true); tear.classList.add("np-tear"); page.parentNode.appendChild(tear);
      setTimeout(function () { tear.remove(); }, 900);
      V3.done("Copiado el pedido: pegalo en un mensaje a " + esc(givers[0] ? givers[0].name : "quien administra") + ". La aplicación no lo manda.");
    };
  }
  function lost(m) {
    var left = 5;
    m.innerHTML = '<div class="np-wrap lost"><div class="np-door closing"><span class="np-frame"></span><span class="np-leaf"><i></i><i></i><i></i><i></i></span><span class="np-knob"></span><span class="np-lock">' + art.padlock() + "</span>" +
      '<div class="np-sign"><span class="np-cords"></span><b class="hand">Ya no tenés permiso</b><span>para contar stock</span></div></div>' +
      '<div class="np-pad"><span class="np-spiral"></span><div class="np-page"><p class="np-miss"><b>Lucía Ferreyra</b> te sacó el rol <b>Depósito</b>.</p>' +
      '<h4>Tenías</h4><div class="np-mine">' + A.roleTag("seller") + A.roleTag("deposit") + '</div><h4>Tenés</h4><div class="np-mine">' + A.roleTag("seller") + A.roleTag("deposit", true) + "</div>" +
      '<p class="np-what">' + icon("check") + (D ? "Lo que estabas haciendo en otra parte sigue como lo dejaste: la venta del mostrador está ahí." : "Lo demás sigue como lo dejaste.") + "</p></div>" +
      '<div class="np-fuse"><span class="np-fuse-cord" data-fuse></span><span class="np-spark"></span><small data-left>Vamos a Vender en 5 s</small></div>' +
      '<div class="np-btns"><button class="btn main" data-go="sale" data-key="V">' + icon("back") + "Ir a Vender</button></div></div></div>";
    var t = setInterval(function () {
      left--; var l = $("[data-left]", m); if (!l) { clearInterval(t); return; }
      l.textContent = left > 0 ? "Vamos a Vender en " + left + " s" : "Vamos…";
      if (left <= 0) { clearInterval(t); V3.go("sale"); }
    }, 1000);
  }

  /* ================================================================ device-link-indicator */
  var LS = [["none", "Sin vincular"], ["direct", "Directo"], ["server", "Por el servidor"], ["off", "Desconectado"], ["waiting", D ? "Esperando al celular" : "Esperando a la computadora"], ["nonet", "Sin internet"]];
  var SAY = {
    none: D ? "Este dispositivo trabaja solo. Vinculá tu celular: lee los códigos con la cámara, saca las fotos y muestra lo mismo que la computadora." : "Trabaja solo. En la computadora, tocá las latas y leé el código.",
    direct: D ? "El hilo está tenso: hablan por el Wi-Fi del local, sin pasar por internet. Lo que tocás en uno pasa en el otro al instante." : "Hablan por el Wi-Fi del local.",
    server: D ? "El hilo pasa por el servidor: no se encontraron en el Wi-Fi y hablan por internet. Anda, un poco más lento." : "Hablan por internet, a través del servidor.",
    off: D ? "Vinculados, pero el hilo está flojo: cada uno trabaja por su lado hasta que alguien toque «Reconectar»." : "Cada uno por su lado hasta «Reconectar».",
    waiting: D ? "La otra lata está sola: el celular no tiene Ferrebress abierto. Cuando lo abra, vuelven a hablar." : "La computadora no tiene Ferrebress abierto.",
    nonet: D ? "No se ven por el Wi-Fi y no hay internet para encontrarse. Cuando vuelva uno de los dos, siguen solos." : "Sin Wi-Fi común y sin internet."
  };
  function linkScreen() {
    V3.screen({ id: "device-link-indicator", drawer: "device-link-indicator", room: "more", title: "El vínculo",
      cases: [["photo", "La computadora pide una foto"], ["replaced", "Entró con el celular y reemplazó el vínculo"], ["other-account", "El código es de otra cuenta"], ["offline-entry", "Celular que entró sin conexión"]],
      render: function (m) {
        m.classList.add("a-show", "dl-screen");
        var st = S.link, L = LS.filter(function (x) { return x[0] === st; })[0] || LS[1];
        m.innerHTML = '<div class="dl-stage"><div class="dl-cans s-' + st + '"><span class="dl-dev">' + icon("computer") + "<small>" + (D ? "Esta computadora" : "Compu del mostrador") + '</small></span><span class="dl-can l"></span><svg class="dl-string" viewBox="0 0 300 60" preserveAspectRatio="none"><path d="' + (st === "direct" ? "M0 30 L300 30" : st === "server" ? "M0 30 Q150 -30 300 30" : "M0 30 Q150 70 300 30") + '"/>' + (st === "server" ? '<circle cx="150" cy="0" r="7"/>' : "") + '</svg><span class="dl-can r"></span><span class="dl-dev">' + icon("phone") + "<small>" + (D ? "Moto G54 del mostrador" : "Este celular") + "</small></span>" +
          (st === "none" ? '<span class="dl-cut">' + icon("a-scissors") + "</span>" : "") + "</div>" +
          '<h2 class="chalk-title">' + esc(L[1]) + "</h2><p class=\"dl-say\">" + esc(SAY[st] || SAY.direct) + "</p>" +
          '<div class="dl-btns">' + (st === "none" ? (D ? '<button class="btn main lg" data-qr data-key="V">' + icon("phone") + "Vincular el celular</button>" : '<button class="btn main lg" data-read data-key="L">' + icon("camera") + "Leer el código</button>")
            : '<button class="btn main lg" data-detail data-key="D">' + icon("eye") + "Ver el detalle</button>" + (D ? '<button class="btn" data-qr>' + icon("phone") + "Vincular otro celular</button>" : '<button class="btn" data-read>' + icon("camera") + "Leer el código</button>")) + "</div>" +
          '<p class="dl-where">' + icon("info") + (D ? "Las latas están siempre arriba a la derecha, al lado del foco." : "Las latas están siempre en la cabecera.") + "</p></div>" +
          '<div class="dl-plates" role="group" aria-label="Los estados"><span class="dl-plates-t">Los estados de las latas</span>' + LS.map(function (x) {
            return '<button class="dl-plate' + (x[0] === st ? " on" : "") + '" data-l="' + x[0] + '"><span class="dl-mini">' + art.cans(x[0]) + "</span><b>" + esc(x[1]) + "</b></button>";
          }).join("") + "</div>";
        $$("[data-l]", m).forEach(function (b) { b.onclick = function () { var q = new URLSearchParams(location.search); var v = b.getAttribute("data-l"); if (v === "direct") q.delete("link"); else q.set("link", v); location.search = q.toString(); }; });
        var dt = $("[data-detail]", m); if (dt) dt.onclick = function () { var a = $('[data-open="link"]'); if (a) a.click(); };
        var qr = $("[data-qr]", m); if (qr) qr.onclick = function () { A.linkQR(); };
        var rd = $("[data-read]", m); if (rd) rd.onclick = function () { A.readCode(); };
        if (C === "photo") setTimeout(function () { A.photoRequest({ "for": "de Martillo carpintero" }); }, 300);
        if (C === "replaced" && !D) setTimeout(replacedToast, 300);
        if (C === "replaced" && D) setTimeout(function () { V3.note("Este aviso sale en el celular: abrí esta pantalla en el celular."); }, 300);
        if ((C === "other-account" || C === "offline-entry") && !D) setTimeout(function () { A.readCode(); }, 300);
        if (D && st !== "none" && !C) setTimeout(function () { var a = $('[data-open="link"]'); if (a) a.click(); }, 250);
      } });
  }
  /* R1.5: «Ahora este celular está vinculado a Chrome en Windows», con «Desvincular», 6 s */
  function replacedToast() {
    var el = h('<div class="dl-toast stub"><span class="dl-mini">' + art.cans("direct") + '</span><span class="msg">Ahora este celular está vinculado a <b>Chrome en Windows</b></span><button class="stamp red" data-u>' + icon("x") + 'Desvincular</button><span class="fuse" style="animation-duration:6000ms"></span></div>');
    document.body.appendChild(el);
    var t = setTimeout(go, 6000);
    function go() { clearTimeout(t); el.classList.add("out"); setTimeout(function () { el.remove(); }, 320); }
    $("[data-u]", el).onclick = function () {
      go();
      A.confirm({ title: "¿Desvincular?", art: '<span class="a-big-ico">' + icon("a-scissors") + "</span>", text: "Cortás el hilo con Chrome en Windows. Para volver a juntarlos hay que leer el código de nuevo.", ok: "Desvincular", no: "No, dejarlos", danger: true })
        .then(function (ok) { if (ok) V3.note("Desvinculados. Cada uno trabaja por su lado."); });
    };
  }

  if (SCREEN === "app-notices") noticesScreen();
  else if (SCREEN === "app-no-permission") noPermScreen();
  else if (SCREEN === "device-link-indicator") linkScreen();
})();
