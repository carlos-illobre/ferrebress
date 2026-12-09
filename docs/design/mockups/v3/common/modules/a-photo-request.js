/* La foto para la computadora (03 · pantalla 3, R10) y el código para vincular (03 · R1.3 a R1.7)
   V3A.photoRequest({ for: "de Martillo carpintero", onPhoto(url), onFile() })
     Computadora: el tendedero que cruza abajo de la pantalla, con un broche y una polaroid en blanco que se va
     revelando cuando llega la foto. La pantalla de arriba se sigue usando. Esc la descuelga (cancela).
     Celular: la cámara de rollo con la nota «La computadora quiere una foto»: «Sacar la foto» (el disparador),
     «Elegir de la galería» (el álbum) y «Cancelar». Mientras viaja, el rollo avanza: «Mandando la foto… 40 %».
   V3A.linkQR()  computadora: el cartelito con el código QR que se renueva cada 60 s (el reloj de arena alrededor).
   V3A.readCode() celular: la cámara que lee el código de la computadora, con «¿Reemplazar?» si ya había vínculo.
   Además, en las pantallas del bloque A, «Vincular el celular» y «Leer el código» del detalle de las latas abren
   estos dos en lugar del aviso del kit. */
(function () {
  "use strict";
  var V3 = window.V3, A = window.V3A, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, S = V3.S, D = A.D;
  var PHOTOS = ["hammer", "pliers", "measuring-tape", "screws", "paint", "lamp"];
  var busy = null;

  function photoUrl(n) { return "../../common/photos/" + n + ".webp"; }

  /* ---------------------------------------------------------------- la computadora: el tendedero */
  function desk(o) {
    var st = S.link === "none" ? "none" : S.link === "waiting" ? "closed" : S.link === "off" ? "paused" : S.link === "nonet" ? "closed" : "wait";
    var el = h('<div class="ap-line" role="status" aria-live="polite"><span class="ap-rope"></span><div class="ap-in">' +
      '<div class="ap-polaroid"><span class="ap-pin"></span><span class="ap-pic"></span><span class="ap-cap"></span></div><div class="ap-txt"></div><div class="ap-acts"></div></div></div>');
    document.body.appendChild(el); document.body.classList.add("ap-open");
    var pic = $(".ap-pic", el), txt = $(".ap-txt", el), acts = $(".ap-acts", el), pol = $(".ap-polaroid", el), timer = null;
    function close(why) {
      clearTimeout(timer); document.removeEventListener("keydown", key, true);
      el.classList.add("out"); setTimeout(function () { el.remove(); document.body.classList.remove("ap-open"); }, 260); busy = null;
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
        none: ["La foto se saca con el celular", "Vinculalo y queda a mano. Mientras, elegí un archivo."],
        closed: ["Abrí Ferrebress en el celular", "El pedido espera hasta 10 minutos."],
        paused: ["El espejo está en pausa", "Reanudalo para pedirle la foto al celular."]
      }[st];
      txt.innerHTML = "<b>" + T[0] + "</b>" + (T[1] ? "<span>" + T[1] + "</span>" : "") +
        (st === "sending" ? '<span class="ap-bar"><i style="transform:scaleX(.4)"></i></span>' : "");
      $(".ap-cap", el).textContent = st === "arrived" ? "¡Listo!" : st === "none" ? "" : "Foto" + (o["for"] ? " " + o["for"] : "");
      var b = [];
      if (st === "none") b.push('<button class="btn sm" data-a="link">' + icon("phone") + "Vincular el celular</button>", '<button class="btn sm" data-a="file">' + icon("a-folder") + "Elegir un archivo</button>");
      if (st === "paused") b.push('<button class="btn sm" data-a="resume">' + icon("link") + "Reanudar</button>");
      if (st === "wait" || st === "failed") b.push('<span class="ap-sim">Maqueta: <button data-a="ok">llega</button> · <button data-a="fail">no llega</button></span>');
      if (st !== "arrived") b.push('<button class="btn sm" data-a="cancel">' + (st === "none" ? "Cerrar" : "Cancelar") + ' <kbd>Esc</kbd></button>');
      acts.innerHTML = b.join("");
      $$("[data-a]", acts).forEach(function (x) { x.onclick = function () { act(x.getAttribute("data-a")); }; });
    }
    function act(a) {
      if (a === "cancel") close(st === "none" ? "" : "cancel");
      else if (a === "link") { close(""); A.linkQR(); }
      else if (a === "file") { close(""); if (o.onFile) o.onFile(); else V3.note("Se abre el explorador para elegir la foto."); }
      else if (a === "resume") { st = "wait"; draw(); V3.note("Reanudado: el espejo volvió."); }
      else if (a === "ok") { st = "sending"; draw(); timer = setTimeout(function () { st = "arrived"; pic.style.backgroundImage = "url(" + photoUrl(o.photo || "hammer") + ")"; draw(); timer = setTimeout(function () { close(""); if (o.onPhoto) o.onPhoto(photoUrl(o.photo || "hammer")); }, 1500); }, 1200); }
      else if (a === "fail") { st = "sending"; draw(); timer = setTimeout(function () { st = "failed"; draw(); }, 900); }
    }
    draw();
    return { close: close };
  }

  /* ---------------------------------------------------------------- el celular: la cámara de rollo */
  function phone(o) {
    var s = V3.sheet({ title: "La computadora quiere una foto", cls: "ap-sheet", foot: false, onClose: function () { busy = null; },
      body: '<div class="ap-cam"><div class="ap-camera"><span class="ap-lens"><i></i></span><span class="ap-flash"></span><span class="ap-shutter"></span></div>' +
        '<p class="ap-for">Una foto <b>' + esc(o["for"] || "") + "</b></p><div class=\"ap-msg\" data-msg></div>" +
        '<div class="ap-film" data-film hidden><span class="ap-roll"><i style="transform:scaleX(.4)"></i></span><b>Mandando la foto… 40 %</b></div>' +
        '<div class="ap-btns" data-btns><button class="btn main lg" data-shot>' + icon("camera") + 'Sacar la foto</button><button class="btn" data-gal>' + icon("a-folder") + 'Elegir de la galería</button><button class="btn ghost" data-cancel>Cancelar</button></div></div>' });
    var msg = $("[data-msg]", s.el), film = $("[data-film]", s.el), btns = $("[data-btns]", s.el);
    function bad(t) { msg.innerHTML = '<p class="err-note">' + icon("warning") + esc(t) + "</p>"; }
    function send(fail) {
      msg.innerHTML = ""; btns.hidden = true; film.hidden = false; $(".ap-camera", s.el).classList.add("click");
      setTimeout(function () {
        if (fail) { film.hidden = true; btns.hidden = false; bad("No llegó la foto. Probá de nuevo."); return; }
        s.close("sent"); busy = null; V3.done("La foto llegó a la computadora."); if (o.onPhoto) o.onPhoto(photoUrl(o.photo || "hammer"));
      }, 1400);
    }
    $("[data-shot]", s.el).onclick = function () { send(S["case"] === "photo-fail"); };
    $("[data-cancel]", s.el).onclick = function () { s.close(); busy = null; V3.note("Pedido cancelado: se cerró también en la computadora."); };
    $("[data-gal]", s.el).onclick = function () {
      var g = V3.sheet({ title: "La galería", cls: "ap-gal-sheet", foot: false, body: '<div class="ap-gal">' +
        [["hammer", "JPEG", ""], ["pliers", "HEIC", "Ese formato no se puede usar: sacala con la cámara"], ["measuring-tape", "64 MP", "La foto es demasiado grande"], ["screws", "GIF", "Una foto JPEG, PNG o WebP"], ["paint", "Dañada", "No se pudo leer la foto"], ["lamp", "PNG", ""]]
          .map(function (p) { return '<button class="ap-ph" data-ph="' + p[0] + '" data-err="' + esc(p[2]) + '"><img src="' + photoUrl(p[0]) + '" alt=""><span>' + p[1] + "</span></button>"; }).join("") + "</div>" });
      $$("[data-ph]", g.el).forEach(function (b) { b.onclick = function () { g.close(); var e = b.getAttribute("data-err"); if (e) bad(e); else { o.photo = b.getAttribute("data-ph"); send(false); } }; });
    };
    return { close: s.close };
  }

  A.photoRequest = function (o) {
    o = o || {};
    if (busy) { V3.note("Ya hay un pedido de foto esperando: terminalo o cancelalo."); return null; }
    busy = D ? desk(o) : phone(o);
    return busy;
  };
  if (!V3.photoRequest) V3.photoRequest = A.photoRequest;

  /* ---------------------------------------------------------------- el código para vincular (computadora) */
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
  A.linkQR = function () {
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

  /* ---------------------------------------------------------------- leer el código (celular) */
  A.readCode = function () {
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
        A.confirm({ title: "¿Reemplazar?", art: '<span class="a-big-ico">' + icon("link") + "</span>", text: "Este celular está vinculado a <b>Chrome en Windows · Mostrador</b>. Si lo reemplazás, ese vínculo se termina.", ok: "Reemplazar", no: "Cancelar" })
          .then(function (ok) { if (ok) V3.done("Vinculado con Notebook del depósito."); });
      } else V3.done("Vinculado con Compu del mostrador: lo que tocás en uno pasa en el otro.");
    };
  };

  /* En las pantallas del bloque A, los botones del detalle de las latas abren lo de arriba */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".pop-link [data-code]");
    if (!b) return;
    e.stopPropagation(); e.preventDefault();
    var p = b.closest(".pop-link"); if (p && p._close) p._close();
    if (D) A.linkQR(); else A.readCode();
  }, true);
})();
