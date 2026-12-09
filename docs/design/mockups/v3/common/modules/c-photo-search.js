/* photo-search · Buscar con una foto (07 · pantalla 7, R15)
   La cámara de fotos instantáneas al lado del anotador de búsqueda. Se le saca la foto a la pieza que trae el
   cliente, sale la foto de la cámara y se va revelando mientras Claude la mira; cuando termina de revelarse,
   las palabras quedan escritas en el anotador, como si alguien las hubiera escrito, y la lista se busca sola.
   Tipear mientras se revela la cancela. En la computadora, la foto la saca el celular vinculado.

     V3.C3.photoSearch.attach(input, afterEl)   pone la cámara al lado de afterEl y escribe en input */
(function () {
  "use strict";
  var V3 = window.V3, C3 = V3.C3, icon = V3.icon, h = V3.h, $ = V3.$, esc = V3.esc, PH = V3.device === "phone";
  var WORDS = "tarugo nylon s8";
  function cx() { return C3.param("cx") || V3.S["case"] || ""; }

  /* Por qué está apagada, o null si anda (R15.3) */
  function why() {
    if (!V3.online()) return { t: "Sin conexión", long: "Buscar con una foto necesita conexión: buscá tipeando." };
    if (!PH && !V3.linkReady()) return { t: "El celular no está", long: "Para sacar la foto hace falta el celular abierto y conectado. Mientras, buscá tipeando." };
    var c = cx().replace("photo-", "");
    if (c === "nokey") return { t: "Falta la clave", long: "Falta cargar la clave de la IA: buscá tipeando." };
    if (c === "cap") return { t: "Tope de la IA", long: "Se alcanzó el tope de la IA de este mes: buscá tipeando." };
    if (c === "aioff") return { t: "La IA está apagada", long: "La IA está apagada: se busca tipeando.", soft: true };
    return null;
  }

  var api = V3.C3.photoSearch = {};
  api.attach = function (input, afterEl) {
    if (!PH && !V3.linked()) return null;                       // sin celular vinculado, en la computadora no se ve
    var w = why();
    var btn = h('<button class="c-pcam-btn' + (w ? " is-off" : "") + '" title="Buscar con una foto' + (PH ? "" : " (Alt + F)") + '"' + (PH ? "" : ' data-key="F"') + ">" + C3.art.polaroidCam() + "<span>" + (PH ? "Con foto" : "Foto con el celular") + "</span>" + (w ? '<span class="c-offtag">' + esc(w.t) + "</span>" : "") + "</button>");
    afterEl.parentNode.insertBefore(btn, afterEl.nextSibling);
    btn.addEventListener("click", function () { var ww = why(); if (ww) { V3.note(ww.long); return; } open(input, btn); });
    return btn;
  };
  api.open = function (input, btn) { var w = why(); if (w) { V3.note(w.long); return; } open(input, btn); };

  function open(input, btn) {
    var s;
    if (PH) {
      s = V3.sheet({ title: "Buscar con una foto", cls: "c-photo-sheet", foot: false,
        body: '<div class="cam-view c-cam"><img class="c-cam-piece" src="../../common/photos/wall-plugs.webp" alt=""><span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span></div>' +
          '<p class="cam-hint">Apuntá a la pieza que trajo el cliente</p><div class="c-shutter-row"><button class="btn" data-close-c>Cancelar</button><button class="c-shutter" data-snap aria-label="Sacar la foto"><span></span></button><span class="c-shutter-gap"></span></div>' });
      $("[data-close-c]", s.el).onclick = function () { s.close(); };
    } else {
      s = V3.sheet({ title: "Foto con el celular", width: 520, cls: "c-photo-sheet", foot: false,
        body: '<div class="sc-state reading">' + V3.art.phoneArt() + "<div><b>Sacale la foto con el celular</b><p>Se abrió la cámara en el celular: apuntá a la pieza que trajo el cliente y sacale la foto. Acá aparece sola.</p>" +
          '<button class="btn sm" data-snap>' + icon("camera") + "Simular la foto (maqueta)</button></div></div>" });
    }
    $("[data-snap]", s.el).onclick = function () {
      var fl = h('<div class="c-flash-white"></div>'); document.body.appendChild(fl); setTimeout(function () { fl.remove(); }, 420);
      setTimeout(function () { s.close("snap"); develop(input, btn); }, 180);
    };
  }

  /* La foto que sale de la cámara y se revela mientras Claude la mira (R15.2, R15.3, R15.5) */
  function develop(input, btn) {
    var r = (btn || input).getBoundingClientRect(), fail = /fail/.test(cx());
    var pol = h('<div class="c-polaroid"><div class="c-pol-img"><img src="../../common/photos/wall-plugs.webp" alt=""></div><span class="c-pol-cap hand">Claude la está mirando…</span></div>');
    pol.style.left = Math.max(8, Math.min(window.innerWidth - 178, r.left + r.width / 2 - 85)) + "px";
    pol.style.top = (r.bottom + 6) + "px";
    document.body.appendChild(pol);
    var old = input.getAttribute("placeholder"); input.value = ""; input.setAttribute("placeholder", "Claude está mirando la foto… podés escribir igual");
    var t, done = false;
    function cancel() { if (done) return; done = true; clearTimeout(t); input.setAttribute("placeholder", old); pol.classList.add("out"); setTimeout(function () { pol.remove(); }, 300); input.removeEventListener("keydown", onType); }
    function onType(e) { if (e.key.length === 1 || e.key === "Backspace") cancel(); }
    input.addEventListener("keydown", onType);
    t = setTimeout(function () {
      if (done) return;
      input.removeEventListener("keydown", onType);
      if (fail) {
        done = true; input.setAttribute("placeholder", old); $(".c-pol-cap", pol).textContent = "No la reconozco";
        var err = h('<p class="err-note c-photo-err">' + icon("warning") + "No pude reconocerla: escribí qué es.</p>");
        var host = input.closest(".search-row") || input.parentNode; host.parentNode.insertBefore(err, host.nextSibling);
        setTimeout(function () { pol.classList.add("out"); setTimeout(function () { pol.remove(); }, 300); }, 1600);
        setTimeout(function () { err.remove(); }, 5000);
        input.focus(); return;
      }
      $(".c-pol-cap", pol).textContent = "«" + WORDS + "»";
      var i = 0; input.setAttribute("placeholder", old);
      (function type() { if (i > WORDS.length) { input.dispatchEvent(new Event("input", { bubbles: true })); done = true; setTimeout(function () { pol.classList.add("out"); setTimeout(function () { pol.remove(); }, 300); }, 1400); return; }
        input.value = WORDS.slice(0, i++); setTimeout(type, 45); })();
    }, 2300);
  }
})();
