/* Mejoras y errores (capítulo 12): el correo de la ferretería.
   - tickets (Mis avisos): tu buzón. Cada aviso es un sobre con su estampilla (el tornillo roto o la lamparita), el
     matasellos con su número, el sello del estado, la cinta roja de «Me frena» y la banderita levantada si hay algo
     nuevo. El sobre sin matasellos es el que todavía no salió («Sin mandar»): se da vuelta para cambiarlo o tirarlo.
     El buzón rojo de la esquina es «Nuevo aviso».
   - El aviso nuevo (V3A.newTicket): la carta que se escribe: la estampilla que se elige, el texto, la foto de la
     pantalla ya tapada, las fotos (polaroids, hasta 3), la tira de los pasos y la cinta «Me frena el trabajo».
     También lo abre «Avisar» del gafete en las pantallas del bloque A (el del kit no tiene todo el recorrido).
   - ticket: la carta abierta sobre la mesa; al lado, la correspondencia (los mensajes y los sellos de estado, en
     orden). Quien atiende tiene el portasellos con los cuatro estados.
   - all-tickets (Todos): la mesa de clasificación del correo: los tres contadores de arriba filtran; cada sobre se
     elige con un clip y los elegidos se bajan en un archivo (quedan «En el plan»).
   - unreported-errors: el frasco de los tornillos rotos: un error por bolsita, con sus palitos de cuántas veces pasó. */
(function () {
  "use strict";
  var V3 = window.V3, A = window.V3A, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, S = V3.S, D = A.D, art = V3.art;
  var SCREEN = document.body.getAttribute("data-screen"), C = S["case"] || "";
  var Q = new URLSearchParams(location.search);
  var ATTEND = V3.can("Atender mejoras y errores");
  var ME = A.ME, VERSION = "2.14.0";
  var T = A.TICKETS.map(function (t) { var c = {}; for (var k in t) c[k] = t[k]; return c; });
  var BYN = {}; T.forEach(function (t) { BYN[t.n] = t; });
  var MSGS = {
    58: [],
    57: [["st", "an", "Ayer 17:40", "seen"], ["st", "lf", "Hoy 9:02", "plan"], ["msg", "hb", "Hoy 9:03", "Lo sumamos a la próxima versión. ¿Te sirve que también filtre por vendedor?"], ["msg", "lf", "Hoy 9:30", "Sí, por vendedor también ayuda."]],
    56: [["st", "lf", "Ayer 10:30", "seen"], ["msg", "lf", "Ayer 10:32", "¿Te pasa con cualquier producto o solo con los que tienen código de 8 números?"]],
    55: [], 52: [["st", "hb", "29/11 9:00", "plan"], ["st", "hb", "4/12 18:00", "done", "2.14.0"]],
    49: [["st", "lf", "22/11 8:30", "no", "Ya está: Alt + L elige el cliente sin el mouse."]],
    47: [["st", "lf", "19/11 9:10", "seen"], ["st", "lf", "19/11 9:11", "plan"]], 44: [["st", "lf", "3/11 9:00", "done", "2.12.0"]]
  };
  function url(id, extra) { var c = V3.carry(); return "../" + id + "/index.html" + (extra ? (c ? c + "&" : "?") + extra : c); }
  function stamp(kind) { return '<span class="tk-stamp ' + kind + '">' + (kind === "bad" ? art.screwBroken() : art.bulb("on")) + "</span>"; }
  function seal(t, big) {
    var st = t.same && BYN[t.same] ? BYN[t.same].state : t.state, s = A.STATES[st] || A.STATES["new"];
    var extra = st === "done" ? " · " + (t.same ? BYN[t.same].vdone : t.vdone || VERSION) : "";
    return '<span class="a-seal tk-seal' + (big ? " big" : "") + '" style="--sc:' + s.c + '">' + esc(s.n + extra) + "</span>";
  }
  function who(id) { return A.BY[id] || { name: "Alguien", initials: "?", tone: 7 }; }
  function lc(s) { return A.lc(s); }
  /* El sobre de un aviso: estampilla, matasellos con el número, texto, sello, cinta de «Me frena», banderita */
  function envelope(t, o) {
    o = o || {};
    var p = who(t.by), unsent = t.state === "unsent";
    return '<span class="tk-env' + (unsent ? " unsent" : "") + (t.unread ? " unread" : "") + (t.blocks ? " blocks" : "") + '">' +
      '<span class="tk-flap"></span>' + stamp(t.kind) +
      (unsent ? '<span class="tk-post none">' + icon("a-cloudoff") + "</span>" : '<span class="tk-post"><small>N.º</small><b>' + t.n + "</b></span>") +
      '<span class="tk-body"><small class="tk-kind">' + esc(A.kindLabel(t.kind)) + (o.who ? " · " + esc(p.name) : "") + (t.screen && D ? " · " + esc(t.screen) : "") + '</small><b class="tk-text">' + esc(t.text) + "</b>" +
      '<span class="tk-meta">' + (unsent ? '<span class="tag tk-unsent">' + icon("a-cloudoff") + "Sin mandar</span>" : seal(t)) +
      (t.state === "no" && t.reason && D ? '<span class="tk-why">«' + esc(t.reason) + "»</span>" : "") +
      (t.same ? '<span class="tk-clip">' + icon("a-clip") + "Igual al " + t.same + "</span>" : "") +
      (t.merged ? '<span class="tk-clip">' + icon("a-staple") + t.merged + " unido · " + esc(who("tr").name.split(" ")[0]) + "</span>" : "") +
      '<span class="tk-when">' + esc(lc(t.when)) + "</span></span></span>" +
      (t.blocks ? '<span class="tk-tape">Me frena</span>' : "") +
      (t.unread ? '<span class="tk-flag" title="Hay algo nuevo"></span>' : "") +
      (o.clip ? '<button class="tk-pick" data-pick aria-pressed="false" title="Elegir para bajar (Espacio)">' + icon("a-clip") + "</button>" : "") + "</span>";
  }

  /* ================================================================ El aviso nuevo (12 · pantalla 2) */
  var draft = null;
  function load() { try { return JSON.parse(sessionStorage.getItem("v3a-draft") || "null"); } catch (e) { return null; } }
  function save(d) { try { sessionStorage.setItem("v3a-draft", JSON.stringify(d)); } catch (e) { /* nada */ } }
  A.newTicket = function (o) {
    o = o || {};
    var d = o.edit ? { kind: o.edit.kind, text: o.edit.text, photos: [], shot: true, blocks: !!o.edit.blocks } : (load() || { kind: "bad", text: "", photos: [], shot: !!o.fromAvisar, blocks: false });
    if (o.fromAvisar) d.shot = true;
    var MAX = 3;
    var s = V3.sheet({ title: o.edit ? "Cambiar el aviso sin mandar" : "Nuevo aviso", width: 640, cls: "tk-new", onClose: function (why) { if (why !== "sent" && why !== "trash") { save(d); } },
      body: '<div class="tk-letter">' +
        '<div class="tk-kinds" role="radiogroup" aria-label="Qué es">' +
        '<button class="tk-kindc" role="radio" data-k="bad">' + art.screwBroken() + "<b>Algo anda mal</b></button>" +
        '<button class="tk-kindc" role="radio" data-k="idea">' + art.bulb("on") + "<b>Quiero una mejora</b></button></div>" +
        '<label class="field tk-ta"><textarea rows="4" placeholder="Contalo como se lo contarías a un compañero" ' + (D ? "data-autofocus" : "") + ">" + esc(d.text) + "</textarea></label><div data-err></div>" +
        '<div class="tk-media"><div class="tk-shotw" data-shotw></div><div class="tk-pols" data-pols></div></div>' +
        '<div class="tk-addrow" data-add></div>' +
        '<div data-stepsw></div>' +
        '<button class="tk-blockbtn" data-block role="switch"><span class="tk-tape">Me frena el trabajo</span><small>Marcalo si no podés seguir trabajando por esto.</small></button>' +
        "</div>",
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
      wire();
    }
    function addPhoto(p) { if (d.photos.length >= MAX) return; d.photos.push(p); draw(); }
    function wire() {
      var ns = $("[data-noshot]", el); if (ns) ns.onclick = function () { d.shot = false; draw(); };
      $$("[data-rm]", el).forEach(function (b) { b.onclick = function () { d.photos.splice(+b.getAttribute("data-rm"), 1); draw(); }; });
      var g = $("[data-gal]", el); if (g) g.onclick = function () { picker(); };
      var c = $("[data-cam]", el); if (c) c.onclick = function () { addPhoto(["pliers", "measuring-tape", "screws"][d.photos.length % 3]); };
      var a = $("[data-ask]", el); if (a) a.onclick = function () { A.photoRequest({ "for": "para el aviso", photo: "pliers", onPhoto: function () { addPhoto("pliers"); } }); };
    }
    function picker() {
      var g = V3.sheet({ title: D ? "Elegir un archivo" : "La galería", width: 460, foot: false, body: '<div class="ap-gal">' + [["hammer", "JPG", ""], ["lamp", "PNG", ""], ["screws", "WebP", ""], ["paint", "HEIC", "Una foto JPEG, PNG o WebP: esa no se puede usar."], ["nails", "PDF", "Una foto JPEG, PNG o WebP: esa no se puede usar."]]
        .map(function (p) { return '<button class="ap-ph" data-ph="' + p[0] + '" data-err="' + esc(p[2]) + '"><img src="../../common/photos/' + p[0] + '.webp" alt=""><span>' + p[1] + "</span></button>"; }).join("") + "</div>" });
      $$("[data-ph]", g.el).forEach(function (b) { b.onclick = function () { g.close(); var e = b.getAttribute("data-err"); var er = $("[data-err]", el); if (e) er.innerHTML = '<p class="err-note">' + icon("warning") + esc(e) + "</p>"; else { er.innerHTML = ""; addPhoto(b.getAttribute("data-ph")); } }; });
    }
    $$("[data-k]", el).forEach(function (b) { b.onclick = function () { d.kind = b.getAttribute("data-k"); draw(); }; });
    ta.oninput = function () { d.text = ta.value; if (ta.value.trim()) $("[data-err]", el).innerHTML = ""; };
    $("[data-block]", el).onclick = function () { d.blocks = !d.blocks; draw(); };
    $("[data-trash]", el).onclick = function () {
      el.classList.add("anim-crumple"); try { sessionStorage.removeItem("v3a-draft"); } catch (e) { /* nada */ }
      setTimeout(function () { s.close("trash"); if (o.edit && o.onTrash) o.onTrash(); V3.note(o.edit ? "Lo tiraste: no se manda." : "Descartado: no queda nada escrito."); }, 450);
    };
    $("[data-send]", el).onclick = function () {
      if (!d.text.trim()) { $("[data-err]", el).innerHTML = '<p class="err-note">' + icon("warning") + "Contá qué pasó, aunque sea en dos palabras.</p>"; ta.focus(); return; }
      var btn = this;
      V3.busy(btn, V3.online() ? 700 : 200, "Mandando…").then(function () {
        try { sessionStorage.removeItem("v3a-draft"); } catch (e) { /* nada */ }
        var fly = h('<div class="tk-fly">' + icon("mail") + "</div>"); document.body.appendChild(fly); setTimeout(function () { fly.remove(); }, 900);
        s.close("sent");
        if (o.onSent) o.onSent(d);
        if (V3.online()) V3.done("Mandado: es el aviso <b>59</b>. Lo seguís en Mis avisos.");
        else V3.note("Quedó guardado, ya tapado: sale solo cuando vuelva la conexión.");
      });
    };
    draw();
    return s;
  };
  if (!V3.openNewTicket) V3.openNewTicket = A.newTicket;
  /* «Avisar» del gafete (computadora) y de Más (celular) abren el aviso completo en las pantallas del bloque A */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-avisar]");
    if (!b || b.closest(".a-show")) return;
    e.stopPropagation(); e.preventDefault();
    var p = b.closest(".popover"); if (p && p._close) p._close();
    var sh = b.closest(".sheet"); if (sh) { var x = $("[data-close]", sh); if (x) x.click(); }
    setTimeout(function () { A.newTicket({ fromAvisar: true }); }, 60);
  }, true);

  /* ================================================================ Mis avisos */
  function myList() {
    var mine = T.filter(function (t) { return t.by === ME; });
    var un = A.UNSENT.map(function (u) { var c = {}; for (var k in u) c[k] = u[k]; return c; });
    var l = (C === "empty" ? [] : un.concat(mine));
    l.sort(function (a, b) { return (b.state === "unsent") - (a.state === "unsent") || (!!b.unread) - (!!a.unread) || (b.n || 999) - (a.n || 999); });
    return l;
  }
  function ticketsScreen() {
    V3.screen({ id: "tickets", drawer: "tickets", title: "Mejoras y errores",
      cases: [["empty", "Sin avisos"], ["new", "Escribiendo uno nuevo"], ["error", "Falta el texto"]],
      render: function (m) {
        m.classList.add("a-tk");
        var head = h('<div class="tk-head"></div>');
        head.appendChild(A.shelf("tickets", "tickets"));
        head.appendChild(h('<button class="btn main lg tk-newbtn" data-new data-key="N">' + icon("a-send") + "Nuevo aviso</button>"));
        m.appendChild(head);
        var list = myList(), off = !V3.online();
        var tray = h('<section class="tk-tray"><div class="tk-tray-in"></div></section>'), inn = $(".tk-tray-in", tray);
        if (!list.length) inn.appendChild(h('<div class="empty-hint tk-empty"><span class="hand">Tu buzón está vacío</span><span>' + (D ? "Desde acá, o con «Avisar» en tu gafete desde cualquier pantalla, contás lo que anda mal o lo que querés mejorar." : "Contá lo que anda mal o lo que querés mejorar.") + "</span></div>"));
        if (off && list.length) inn.appendChild(h('<div class="tk-off">' + icon("a-cloudoff") + "<span><b>Sin conexión</b> · lo que ves es de las 11:58. Los «Sin mandar» y el aviso nuevo andan igual.</span><button class=\"btn sm\" data-retry>" + icon("refresh") + "Reintentar</button></div>"));
        list.forEach(function (t) {
          var row;
          if (t.state === "unsent") {
            row = V3.flipRow('<button class="tk-row" data-open-unsent>' + envelope(t) + "</button>", [
              { label: "Cambiarlo", icon: "pencil", onClick: function () { A.newTicket({ edit: t, onSent: function () { V3.go("tickets"); }, onTrash: function () { row.remove(); } }); } },
              { label: "Descartarlo", icon: "trash", tone: "red", onClick: function () { row.classList.add("anim-crumple"); setTimeout(function () { row.remove(); }, 480); V3.done("Lo tiraste: no se manda.", function () { V3.go("tickets"); }); } }
            ], { cls: "tk-flip", backTitle: "Sin mandar: cambialo o tiralo" });
            $("[data-open-unsent]", row).onclick = function () { row.classList.add("is-flipped"); };
          } else {
            row = h('<button class="tk-row' + (off ? " net-gray" : "") + '" data-n="' + t.n + '">' + envelope(t) + "</button>");
            row.onclick = function () { location.href = url("ticket", "t=" + t.n + "&from=tickets"); };
          }
          inn.appendChild(row);
        });
        m.appendChild(tray);
        if (D) m.appendChild(V3.cajon([{ title: "Ir a", items: [{ label: "Todos", icon: "a-folder", go: "all-tickets", perm: "Atender mejoras y errores", letter: "T" }, { label: "Errores sin aviso", icon: "a-bug", go: "unreported-errors", perm: "Atender mejoras y errores", letter: "E" }] }]));
        V3.markList(inn, ".tk-row");
        $("[data-new]", m).onclick = function () { A.newTicket({}); };
        var r = $("[data-retry]", m); if (r) r.onclick = function () { V3.busy(r, 800, "Probando…").then(function () { V3.note("Sigue sin conexión."); }); };
        if (C === "new" || C === "error") setTimeout(function () { var s = A.newTicket({ fromAvisar: C === "new" }); if (C === "error") $("[data-send]", s.el).click(); }, 250);
      } });
  }

  /* ================================================================ El aviso */
  function ticketScreen() {
    var n = +(Q.get("t") || (C === "merged" ? 55 : C === "old" ? 47 : C === "done" ? 52 : 58)), t = BYN[n] || T[0];
    var from = Q.get("from") || (ATTEND && t.by !== ME ? "all-tickets" : "tickets");
    V3.screen({ id: "ticket", drawer: "tickets", title: "El aviso " + t.n, needsNet: true,
      cases: [["merged", "Unido a otro (el 55, igual al 56)"], ["old", "Sin la captura ni las fotos"], ["done", "Resuelto: se puede reabrir"], ["conflict", "Otro lo cambió mientras tanto"]],
      render: function (m) {
        m.classList.add("a-tk", "tk-one");
        var main = t.same ? BYN[t.same] : null, canAttend = ATTEND, mine = t.by === ME, p = who(t.by);
        var head = h('<div class="tk-head"></div>'); head.appendChild(A.shelf("tickets", from === "all-tickets" && ATTEND ? "all-tickets" : "tickets"));
        if (D) head.appendChild(h('<span class="tk-esc">' + icon("back") + "Esc vuelve a " + (from === "all-tickets" ? "Todos" : from === "unreported-errors" ? "Errores sin aviso" : "Mis avisos") + "</span>"));
        m.appendChild(head);
        var letter = '<article class="tk-paper">' +
          '<header class="tk-ph">' + stamp(t.kind) + '<span class="tk-post big"><small>N.º</small><b>' + t.n + '</b></span><div class="grow"><small>' + esc(A.kindLabel(t.kind)) + "</small><h2>" + esc(t.text.split(":")[0].slice(0, 60)) + "</h2></div>" + seal(t, true) + "</header>" +
          (t.blocks ? '<span class="tk-tape big">Me frena el trabajo</span>' : "") +
          '<dl class="tk-facts"><dt>Lo mandó</dt><dd>' + A.gafete(p, "sm") + esc(p.name) + " · " + esc(lc(t.when)) + "</dd><dt>Desde</dt><dd>" + esc(t.screen) + "</dd><dt>Versión</dt><dd>" + esc(t.version) + "</dd><dt>Dispositivo</dt><dd>" + esc(t.device) + "</dd></dl>" +
          '<p class="tk-full">' + esc(t.text) + "</p>" +
          (t.oldMedia ? '<p class="tk-gone">' + icon("a-eraser") + "Ya no se guardan la captura ni las fotos.</p>" :
            '<div class="tk-pols big">' + (t.shot ? '<button class="tk-pol shot" data-zoom="shot" style="--r:-2deg"><span class="tk-fake"><i></i><i class="cov"></i><i></i><i class="cov"></i><i></i></span><small>La pantalla</small></button>' : "") +
              (t.photos ? '<button class="tk-pol" data-zoom="pliers" style="--r:3deg"><img src="../../common/photos/pliers.webp" alt=""><small>Foto 1</small></button>' : "") + "</div>") +
          (t.steps && t.kind === "bad" && !t.oldMedia ? '<details class="tk-steps" open><summary>' + icon("list") + 'Los pasos</summary><ol class="ticket"><li>11:56 · Vender · tocó «Cobrar»</li><li>11:57 · Cobrar · eligió «Débito»</li><li>11:57 · Cobrar · tocó «Cuotas»</li><li>11:58 · Cobrar · tocó «Cobrar»</li></ol></details>' : "") +
          (t.merged ? '<p class="tk-mergedinfo">' + icon("a-staple") + "Tiene " + t.merged + " unido: el 55, de Tomás.</p>" : "") + "</article>";
        var thread = '<section class="tk-thread"><h3 class="hand">' + (main ? "Cómo sigue el " + main.n : "La correspondencia") + "</h3>" +
          (main ? '<div class="tk-samebar">' + icon("a-clip") + "<span>Este aviso es <b>igual al " + main.n + "</b>: muestra su estado y sus mensajes." + (mine && !canAttend ? " El texto del otro es de otra persona: no se ve." : "") + "</span>" + seal(main) + "</div>" : "") +
          '<div class="tk-msgs" data-msgs></div>' +
          '<div class="tk-compose"><label class="field"><textarea rows="2" placeholder="Escribir un mensaje" data-msg></textarea></label><button class="btn" data-sendmsg data-key="E">' + icon("a-send") + "Mandar el mensaje</button></div></section>";
        var body = h('<div class="tk-desk">' + letter + thread + "</div>");
        m.appendChild(body);
        if (canAttend) {
          var rack = h('<div class="tk-rack" role="group" aria-label="Cambiar el estado"><span class="tk-rack-t">' + icon("a-stamp") + (D ? "Cambiar el estado" : "Estado") + "</span>" +
            ["seen", "plan", "done", "no"].map(function (k) { var s = A.STATES[k]; return '<button class="tk-hstamp" data-st="' + k + '" style="--sc:' + s.c + '"' + (k === "plan" ? ' data-key="S"' : "") + '><span class="tk-handle"></span><span class="tk-rubber">' + esc(s.n) + "</span></button>"; }).join("") + "</div>");
          m.appendChild(rack);
          $$("[data-st]", rack).forEach(function (b) { b.onclick = function () { setState(b.getAttribute("data-st"), b); }; });
        }
        var others = [];
        if ((t.state === "done" || t.state === "no") && (mine || canAttend)) others.push({ label: "Reabrir", icon: "undo", letter: "R", onClick: reopen });
        if (canAttend && !t.same) others.push({ label: "Igual al…", icon: "a-clip", letter: "I", onClick: sameAs });
        if (canAttend && t.same) others.push({ label: "Separar", icon: "a-scissors", letter: "S", onClick: function () { V3.done("Separado: el " + t.n + " vuelve a tener su estado («Nuevo»).", function () {}); } });
        if (canAttend) others.push({ label: "Bajar en un archivo", icon: "download", letter: "B", onClick: function () { V3.done("Bajaste el aviso " + t.n + " en un archivo: quedó «En el plan»."); } });
        if (others.length) m.appendChild(V3.cajon([{ title: "Este aviso", items: others }]));
        drawMsgs();
        $$("[data-zoom]", m).forEach(function (b) { b.onclick = function () { var z = b.getAttribute("data-zoom"); V3.sheet({ title: z === "shot" ? "La pantalla, con los datos tapados" : "Foto 1", width: 760, foot: false, body: z === "shot" ? '<div class="tk-fake huge"><i></i><i class="cov"></i><i></i><i class="cov"></i><i></i><i></i></div>' : '<img class="tk-big" src="../../common/photos/' + z + '.webp" alt="">' }); }; });
        $("[data-sendmsg]", m).onclick = function () { var ta = $("[data-msg]", m); if (!ta.value.trim()) { ta.focus(); return; } (MSGS[n] = MSGS[n] || []).push(["msg", ME, "Hoy 12:14", ta.value.trim()]); ta.value = ""; drawMsgs(true); };
        document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !document.querySelector(".sheet,.popover,.cajon-open") && !(e.target.matches && e.target.matches("textarea,input"))) V3.go(from); });
        function drawMsgs(fresh) {
          var list = MSGS[main ? main.n : n] || [], box = $("[data-msgs]", m);
          box.innerHTML = '<div class="tk-msg sent">' + A.gafete(p, "sm") + "<div><small>" + esc(p.name) + " · " + esc(lc(t.when)) + "</small><span>Mandó el aviso.</span></div></div>" +
            list.map(function (x, i) {
              var q = who(x[1]);
              if (x[0] === "st") { var s = A.STATES[x[3]]; return '<div class="tk-msg st' + (fresh && i === list.length - 1 ? " anim-drop" : "") + '"><span class="a-seal" style="--sc:' + s.c + '">' + esc(s.n + (x[3] === "done" ? " · " + x[4] : "")) + "</span>" + (x[3] === "no" ? "<em>«" + esc(x[4]) + "»</em>" : "") + "<small>" + esc(q.name) + " · " + esc(lc(x[2])) + "</small></div>"; }
              return '<div class="tk-msg' + (x[1] === ME ? " me" : "") + (fresh && i === list.length - 1 ? " anim-drop" : "") + '">' + A.gafete(q, "sm") + "<div><small>" + esc(q.name) + " · " + esc(lc(x[2])) + "</small><span>" + esc(x[3]) + "</span></div></div>";
            }).join("") || "";
          if (!list.length) box.innerHTML += '<p class="tk-nomsg">Todavía nadie contestó.</p>';
          box.scrollTop = 99999;
        }
        function setState(k, b) {
          if (C === "conflict") { b.classList.add("thump"); setTimeout(function () { b.classList.remove("thump"); }, 400); V3.note("Lucía lo pasó a «En el plan» mientras tanto: tu cambio no se guardó. Mirá el estado nuevo y decidí de nuevo."); (MSGS[n] = MSGS[n] || []).push(["st", "lf", "Hoy 12:13", "plan"]); t.state = "plan"; refresh(); return; }
          function apply(extra) { b.classList.add("thump"); setTimeout(function () { b.classList.remove("thump"); }, 400); t.state = k; if (k === "done") t.vdone = extra; if (k === "no") t.reason = extra; (MSGS[n] = MSGS[n] || []).push(["st", ME, "Hoy 12:14", k, extra]); refresh(); V3.done("Lo pasaste a «" + A.STATES[k].n + "»."); }
          if (k === "done" || k === "no") {
            var s = V3.sheet({ title: k === "done" ? "¿En qué versión quedó resuelto?" : "¿Por qué no se hace?", width: 460, body: k === "done" ? '<label class="field"><input data-v value="' + VERSION + '"></label><p class="muted small">Es la versión que está en uso; podés escribir otra.</p>' : '<label class="field"><textarea rows="3" data-v placeholder="El motivo: lo lee quien lo mandó"></textarea></label><div data-e></div>',
              foot: '<button class="btn" data-n>Cancelar</button><button class="btn main" data-y>' + icon("a-stamp") + "Sellar «" + A.STATES[k].n + "»</button>" });
            $("[data-n]", s.el).onclick = function () { s.close(); };
            $("[data-y]", s.el).onclick = function () { var v = $("[data-v]", s.el).value.trim(); if (!v) { if ($("[data-e]", s.el)) $("[data-e]", s.el).innerHTML = '<p class="err-note">' + icon("warning") + "Escribí el motivo.</p>"; return; } s.close(); apply(v); };
          } else apply();
        }
        function refresh() { var sl = $(".tk-ph .tk-seal", m); if (sl) sl.outerHTML = seal(t, true); drawMsgs(true); }
        function reopen() {
          var s = V3.sheet({ title: "Reabrir el aviso " + t.n, width: 480, body: '<label class="field"><textarea rows="3" data-v placeholder="Por qué lo reabrís" data-autofocus></textarea></label><div data-e></div>', foot: '<button class="btn" data-n>Cancelar</button><button class="btn main" data-y>' + icon("undo") + "Reabrir</button>" });
          $("[data-n]", s.el).onclick = function () { s.close(); };
          $("[data-y]", s.el).onclick = function () { var v = $("[data-v]", s.el).value.trim(); if (!v) { $("[data-e]", s.el).innerHTML = '<p class="err-note">' + icon("warning") + "Contá por qué lo reabrís.</p>"; return; } s.close(); (MSGS[n] = MSGS[n] || []).push(["msg", ME, "Hoy 12:14", v], ["st", ME, "Hoy 12:14", "seen"]); t.state = "seen"; refresh(); V3.done("Reabierto: volvió a «Visto»."); };
        }
        function sameAs() {
          var s = V3.sheet({ title: "Igual al…", width: 520, body: '<label class="field">' + icon("a-hash") + '<input data-q placeholder="El número o una palabra del texto" data-autofocus></label><div class="tk-cands" data-c></div>', foot: false });
          function list(q) {
            var c = T.filter(function (x) { return x.n !== t.n && !x.same && (!q || String(x.n) === q || x.text.toLowerCase().indexOf(q.toLowerCase()) >= 0); }).slice(0, 5);
            $("[data-c]", s.el).innerHTML = c.map(function (x) { return '<button class="tk-row sm" data-c="' + x.n + '">' + envelope(x, { who: true }) + "</button>"; }).join("") || '<p class="muted">Ninguno con eso.</p>';
            $$("[data-c] [data-c]", s.el).forEach(function (b) { b.onclick = function () { s.close(); V3.done("Unido: el " + t.n + " es igual al " + b.getAttribute("data-c") + " y muestra su estado.", function () {}); }; });
          }
          $("[data-q]", s.el).oninput = function () { list(this.value.trim()); }; list("");
        }
      } });
  }

  /* ================================================================ Todos */
  function allScreen() {
    V3.screen({ id: "all-tickets", drawer: "tickets", title: "Mejoras y errores", perm: "Atender mejoras y errores", needsNet: true,
      cases: [["picked", "Con dos elegidos"], ["empty", "Sin avisos para atender"], ["nofilter", "Ningún aviso con estos filtros"]],
      render: function (m) {
        m.classList.add("a-tk", "tk-all");
        var F = { counter: "", kind: "", state: "", person: "", blocks: false, showAll: false }, picked = {}, shown = D ? 7 : 5;
        if (C === "nofilter") { F.kind = "idea"; F.blocks = true; }
        var head = h('<div class="tk-head"></div>'); head.appendChild(A.shelf("tickets", "all-tickets"));
        var cnt = h('<div class="tk-counters"></div>'); head.appendChild(cnt); m.appendChild(head);
        var filt = h('<div class="tk-filters"></div>'); if (D) m.appendChild(filt);
        var tray = h('<section class="tk-tray"><div class="tk-tray-in"></div></section>'), inn = $(".tk-tray-in", tray); m.appendChild(tray);
        var bin = h('<div class="tk-bin"><span class="tk-bin-art">' + icon("download") + '</span><span class="tk-bin-t" data-bt></span><button class="btn main" data-down data-needs-net>' + icon("download") + "Bajar los elegidos</button></div>"); m.appendChild(bin);
        if (!D) m.appendChild(V3.cajon([{ title: "Filtrar", items: [
          { label: "Tipo", icon: "a-bug", onClick: function () { choose("kind"); } }, { label: "Estado", icon: "a-stamp", onClick: function () { choose("state"); } },
          { label: "Persona", icon: "people", onClick: function () { choose("person"); } }, { label: F.blocks ? "Sacar «Me frena»" : "Solo los que frenan", icon: "warning", onClick: function () { F.blocks = !F.blocks; draw(); } }] }]));
        else m.appendChild(V3.cajon([{ title: "Filtrar", items: [{ label: "Tipo", icon: "a-bug", onClick: function () { choose("kind"); } }, { label: "Estado", icon: "a-stamp", onClick: function () { choose("state"); } }, { label: "Persona", icon: "people", onClick: function () { choose("person"); } }, { label: "Me frena el trabajo", icon: "warning", letter: "F", onClick: function () { F.blocks = !F.blocks; draw(); } }] },
          { title: "Los elegidos", items: [{ label: "Bajar los elegidos", icon: "download", onClick: down }] }]));
        if (C === "picked") { picked[58] = true; picked[56] = true; }
        function base() { return C === "empty" ? [] : T; }
        function list() {
          var l = base().filter(function (t) {
            if (!F.state && (t.state === "done" || t.state === "no")) return false;
            if (t.same && !F.state) return false;
            if (F.kind && t.kind !== F.kind) return false; if (F.state && t.state !== F.state) return false;
            if (F.person && t.by !== F.person) return false; if (F.blocks && !t.blocks) return false;
            if (F.counter === "new" && t.state !== "new") return false; if (F.counter === "blocks" && !t.blocks) return false; if (F.counter === "unread" && !t.unread) return false;
            return true;
          });
          l.sort(function (a, b) { return (!!b.blocks) - (!!a.blocks) || b.n - a.n; });
          return l;
        }
        function counts() { var open = base().filter(function (t) { return t.state !== "done" && t.state !== "no" && !t.same; }); return { "new": open.filter(function (t) { return t.state === "new"; }).length, blocks: open.filter(function (t) { return t.blocks; }).length, unread: base().filter(function (t) { return t.unread; }).length }; }
        function draw() {
          var c = counts();
          cnt.innerHTML = [["new", "Nuevos", c["new"]], ["blocks", "Frenan el trabajo", c.blocks], ["unread", "Con mensaje sin abrir", c.unread]].map(function (x) {
            return '<button class="tk-counter' + (F.counter === x[0] ? " on" : "") + '" data-cn="' + x[0] + '" aria-pressed="' + (F.counter === x[0]) + '"><span class="tk-wheel">' + String(x[2]).padStart(2, "0").split("").map(function (d) { return "<i>" + d + "</i>"; }).join("") + "</span><small>" + esc(x[1]) + "</small></button>";
          }).join("");
          $$("[data-cn]", cnt).forEach(function (b) { b.onclick = function () { var k = b.getAttribute("data-cn"); F.counter = F.counter === k ? "" : k; draw(); }; });
          filt.innerHTML = [["kind", "Tipo", F.kind ? A.kindLabel(F.kind, true) : ""], ["state", "Estado", F.state ? A.STATES[F.state].n : ""], ["person", "Persona", F.person ? who(F.person).name : ""]].map(function (x) {
            return '<button class="tag tk-ftag' + (x[2] ? " on" : "") + '" data-f="' + x[0] + '">' + esc(x[1]) + (x[2] ? ": <b>" + esc(x[2]) + "</b>" : "") + icon("chevR") + "</button>";
          }).join("") + '<button class="tag tk-ftag' + (F.blocks ? " on" : "") + '" data-fb aria-pressed="' + F.blocks + '">' + icon("warning") + "Me frena el trabajo</button>" +
            (F.kind || F.state || F.person || F.blocks ? '<button class="btn ghost sm" data-clear>' + icon("x") + "Sacar los filtros</button>" : '<small class="tk-fnote">De arranque no se ven los terminados ni los unidos a otro.</small>');
          $$("[data-f]", filt).forEach(function (b) { b.onclick = function () { choose(b.getAttribute("data-f")); }; });
          var fb = $("[data-fb]", filt); if (fb) fb.onclick = function () { F.blocks = !F.blocks; draw(); };
          var cl = $("[data-clear]", filt); if (cl) cl.onclick = clear;
          var l = list(); inn.innerHTML = "";
          if (!l.length) {
            var any = F.kind || F.state || F.person || F.blocks || F.counter;
            inn.appendChild(h('<div class="empty-hint tk-empty"><span class="hand">' + (any ? "Ningún aviso con estos filtros" : "No hay avisos sin atender") + "</span>" + (any ? '<button class="btn" data-clear2>' + icon("x") + "Sacar los filtros</button>" : "<span>La mesa está limpia.</span>") + "</div>"));
            var c2 = $("[data-clear2]", inn); if (c2) c2.onclick = clear;
          }
          l.slice(0, shown).forEach(function (t) {
            var row = h('<div class="tk-row tk-arow' + (picked[t.n] ? " picked" : "") + '" data-n="' + t.n + '" tabindex="-1">' + envelope(t, { who: true, clip: true }) + "</div>");
            row.onclick = function (e) { if (e.target.closest("[data-pick]")) { pick(t.n); return; } if (t.state === "new") t.state = "seen"; location.href = url("ticket", "t=" + t.n + "&from=all-tickets"); };
            inn.appendChild(row);
          });
          if (l.length > shown) { var more = h('<button class="btn tk-more">' + icon("chevR") + "Ver " + Math.min(5, l.length - shown) + " más</button>"); more.onclick = function () { shown += 5; draw(); }; inn.appendChild(more); }
          var k = Object.keys(picked).length;
          bin.classList.toggle("on", k > 0);
          $("[data-bt]", bin).innerHTML = k ? "<b>" + k + " elegido" + (k > 1 ? "s" : "") + "</b><small>Se bajan en un archivo y quedan «En el plan».</small>" : "<small>" + (D ? "Elegí avisos con el clip (o Espacio) para bajarlos en un archivo." : "Tocá el clip para elegir.") + "</small>";
          $("[data-down]", bin).disabled = !k;
        }
        function pick(nn) { if (picked[nn]) delete picked[nn]; else picked[nn] = true; draw(); var r = $('[data-n="' + nn + '"]', inn); if (r) V3.mark(r); }
        function clear() { F.kind = F.state = F.person = ""; F.blocks = false; F.counter = ""; draw(); }
        function down() {
          var ns = Object.keys(picked).map(Number); if (!ns.length) { V3.note("Primero elegí alguno con el clip."); return; }
          V3.busy($("[data-down]", bin), 900, "Armando el archivo…").then(function () {
            ns.forEach(function (x) { if (BYN[x].state !== "done" && BYN[x].state !== "no") BYN[x].state = "plan"; }); picked = {}; draw();
            V3.done("Bajaste " + ns.length + " aviso" + (ns.length > 1 ? "s" : "") + " en un archivo (avisos-" + ns.join("-") + ".zip): quedaron «En el plan».");
          });
        }
        function choose(k) {
          var opts = k === "kind" ? [["", "Todos"], ["bad", "Algo anda mal"], ["idea", "Quiero una mejora"]] : k === "state" ? [["", "Los sin terminar"]].concat(["new", "seen", "plan", "done", "no"].map(function (s) { return [s, A.STATES[s].n]; })) :
            [["", "Todas"]].concat(A.PEOPLE.filter(function (p) { return T.some(function (t) { return t.by === p.id; }); }).map(function (p) { return [p.id, p.name]; }));
          var s = V3.sheet({ title: { kind: "Tipo", state: "Estado", person: "Persona" }[k], width: 380, foot: false, body: '<div class="tk-opts">' + opts.map(function (o) { return '<button class="tk-opt' + (F[k] === o[0] ? " on" : "") + '" data-o="' + o[0] + '">' + (k === "person" && o[0] ? A.gafete(who(o[0]), "sm") : "") + esc(o[1]) + "</button>"; }).join("") + "</div>" });
          $$("[data-o]", s.el).forEach(function (b) { b.onclick = function () { F[k] = b.getAttribute("data-o"); s.close(); draw(); }; });
        }
        $("[data-down]", bin).onclick = down;
        V3.markList(inn, ".tk-arow");
        document.addEventListener("keydown", function (e) { if (e.key === " " && !(e.target.matches && e.target.matches("input,textarea,button")) && !document.querySelector(".sheet")) { var r = $(".tk-arow.is-marked", inn); if (r) { e.preventDefault(); pick(+r.getAttribute("data-n")); } } });
        draw();
      } });
  }

  /* ================================================================ Errores sin aviso */
  function errorsScreen() {
    V3.screen({ id: "unreported-errors", drawer: "tickets", title: "Mejoras y errores", perm: "Atender mejoras y errores", needsNet: true,
      cases: [["empty", "No hubo errores sin avisar"]],
      render: function (m) {
        m.classList.add("a-tk", "tk-err");
        var head = h('<div class="tk-head"></div>'); head.appendChild(A.shelf("tickets", "unreported-errors"));
        head.appendChild(h('<p class="tk-errnote">' + icon("a-bug") + (D ? "Lo que se rompió y nadie avisó: el mismo código en la misma pantalla y versión van juntos. No dice quién fue." : "Lo que se rompió y nadie avisó.") + "</p>"));
        m.appendChild(head);
        var list = C === "empty" ? [] : A.ERRORS.slice().sort(function (a, b) { return b.times - a.times; });
        var jar = h('<section class="tk-jar"><span class="tk-lid"></span><div class="tk-jar-in"></div></section>'), inn = $(".tk-jar-in", jar);
        if (!list.length) inn.appendChild(h('<div class="empty-hint tk-empty"><span class="hand">No hubo errores sin avisar</span><span>El frasco está vacío.</span></div>'));
        list.forEach(function (e) {
          var row = h('<div class="tk-bag" data-code="' + e.code + '"><span class="tk-tally">' + tally(e.times) + "</span><b class=\"tk-times\">" + e.times + (e.times === 1 ? " vez" : " veces") + "</b>" +
            '<div class="tk-bagb"><code>' + esc(e.code) + "</code><b>" + esc(e.screen) + "</b><small>Versión " + esc(e.version) + " · primera " + esc(lc(e.first)) + " · última " + esc(lc(e.last)) + "</small>" + (e.signin ? '<span class="tag tk-entry">' + icon("a-signin") + "En la entrada</span>" : "") + "</div>" +
            '<button class="btn" data-pass>' + icon("a-send") + "Pasar a aviso</button></div>");
          $("[data-pass]", row).onclick = function () { var b = this; V3.busy(b, 700, "Armando el aviso…").then(function () { row.classList.add("anim-crumple"); setTimeout(function () { location.href = url("ticket", "t=58&from=unreported-errors"); }, 450); }); };
          inn.appendChild(row);
        });
        m.appendChild(jar);
        V3.markList(inn, ".tk-bag", { onEnter: function (r) { $("[data-pass]", r).click(); } });
      } });
  }
  function tally(n) { var out = "", g = Math.min(n, 20); for (var i = 0; i < g; i += 5) { var k = Math.min(4, g - i); out += '<span class="g">' + new Array(k + 1).join("<i></i>") + (g - i >= 5 ? "<b></b>" : "") + "</span>"; } return out + (n > 20 ? "<em>+</em>" : ""); }

  if (SCREEN === "tickets") ticketsScreen();
  else if (SCREEN === "ticket") ticketScreen();
  else if (SCREEN === "all-tickets") allScreen();
  else if (SCREEN === "unreported-errors") errorsScreen();
})();
