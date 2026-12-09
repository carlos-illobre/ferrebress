/* app-frame · El marco, explicado: cómo se va de un lugar a otro en la versión 3.
   Cada pieza del marco lleva un sticker numerado; el pizarrón dice qué es cada una, y todo se puede probar. */
(function () {
  "use strict";
  var V3 = window.V3, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, PH = V3.device === "phone";
  var STEPS = [
    ["plan", "El plano del local", PH ? "Abajo, los cinco lugares de la ferretería. Donde estás, la luz está prendida y hay un alfiler. Tocá otro lugar para ir." : "A la izquierda, los seis lugares de la ferretería. Donde estás, la luz está prendida y dice «Estás acá». Tocá otro lugar para ir. Se pliega con «Plegar el plano»."],
    ["cabinet", "Los cajones", "Cada lugar tiene sus cajones. El abierto es donde estás; tocá otro para abrirlo. Los que no entran van al cajón «Más»."],
    ["bulb", "El foco", PH ? "Aparece solo si algo no salió: apagado sin conexión, rojo si hace mucho. Tocalo para ver lo que falta mandar." : "La conexión: prendido, todo enviado; titila mientras manda; apagado sin conexión; rojo si algo lleva mucho sin salir. Tocalo para ver la bandeja de salida."],
    ["cans", "Las latas", "El hilo con " + (PH ? "la computadora" : "el celular") + ": tenso y verde, directo por el Wi-Fi; por arriba, por el servidor; flojo, cada uno por su lado."],
    ["person", "El gafete", "Quién entró. Adentro: «Avisar» (el buzón) y «Salir» (el reloj de fichar)."],
    ["more", "La trastienda", "El último lugar, «Más»: lo que se usa poco, colgado del tablero (Procesos, Mejoras y errores, Usuarios, Configuración, Administración)."]
  ];
  if (PH) STEPS = STEPS.filter(function (s) { return s[0] !== "person"; }).map(function (s) { return s[0] === "more" ? [s[0], s[1], s[2] + " Ahí están también tu nombre, «Avisar» y «Salir»."] : s; });

  V3.screen({
    id: "app-frame", drawer: "sale", title: PH ? "El marco" : "Vender",
    cases: [["more", "La trastienda abierta"], ["folded", "El plano plegado"], ["alt", "Con Alt apretado"]],
    render: function (main) {
      main.classList.add("tour");
      var board = h('<section class="chalkboard tex-chalk"><h2 class="hand">Cómo se anda por la ferretería</h2><ol>' + STEPS.map(function (s, i) {
        return '<li data-step="' + s[0] + '"><span class="sticker">' + (i + 1) + "</span><div><b>" + s[1] + "</b><span>" + s[2] + "</span></div></li>";
      }).join("") + "</ol></section>");
      var bench = h('<section class="bench"><h3 class="hand">Probalo acá</h3><div class="try-grid"></div></section>');
      var grid = $(".try-grid", bench);
      var row = V3.flipRow('<div class="try-row"><span class="thumb"><img src="../../common/photos/hammer.webp" alt=""></span><div><b>Martillo carpintero</b><small>La esquina doblada da vuelta la tarjeta</small></div><span class="tag"><span class="hand">$ 18.000</span></span></div>',
        [{ label: "Cambiar el margen", icon: "percent", onClick: function () { V3.note("Acá se cambiaría el margen."); } }, { label: "Ver la historia", icon: "clock" }, { label: "Quitar", icon: "trash", tone: "red", onClick: function () { V3.done("Quitaste el martillo.", function () {}); } }], { backTitle: "Lo que se hace con esta tarjeta" });
      var t1 = h('<div class="try"><span class="try-n">7</span></div>'); t1.appendChild(row); t1.appendChild(h("<p>La tarjeta con <b>esquina doblada</b>: lo que antes era el «…» de un renglón está del otro lado." + (PH ? "" : " Con el teclado: Alt + .") + "</p>"));
      var cj = V3.cajon([{ title: "Para probar", items: [{ label: "Algo salió mal", icon: "warning", onClick: V3.somethingWrong }, { label: "Avisar", icon: "mailbox", onClick: V3.avisar }, { label: "Escanear", icon: "barcode", onClick: function () { V3.scanner({}); } }] }]);
      var t2 = h('<div class="try"><span class="try-n">8</span></div>'); t2.appendChild(cj); t2.appendChild(h("<p><b>El cajón de abajo</b>: lo que antes era el «…» de la pantalla. Se tira del tirador.</p>"));
      var t3 = h('<div class="try"><span class="try-n">9</span><button class="btn" data-key="G" data-save>' + icon("check") + 'Guardar</button><p><b>La espera y el talón</b>: la tuerca gira en el botón, y al terminar sale el talón con «Deshacer».</p></div>');
      $("[data-save]", t3).onclick = function (e) { V3.busy(e.currentTarget, 1500, "Guardando…").then(function () { V3.done("Guardado.", function () {}); }); };
      grid.appendChild(t1); grid.appendChild(t2); grid.appendChild(t3);
      if (!PH) grid.appendChild(h('<div class="try"><span class="try-n">10</span><div class="keys-demo"><div><kbd>Alt</kbd> muestra las chapitas con las letras</div><div><kbd>Alt</kbd> + <kbd>0</kbd> lleva al plano</div><div><kbd>←</kbd> <kbd>→</kbd> recorren los cajones</div><div><kbd>Alt</kbd> + <kbd>.</kbd> da vuelta la tarjeta o abre el cajón de abajo</div></div><p><b>El teclado</b>: la marca es un círculo de resaltador amarillo.</p></div>'));
      main.appendChild(board); main.appendChild(bench);
      requestAnimationFrame(place);
      window.addEventListener("resize", place);
      $$("li[data-step]", board).forEach(function (li) {
        li.addEventListener("mouseenter", function () { glow(li.getAttribute("data-step"), true); });
        li.addEventListener("mouseleave", function () { glow(li.getAttribute("data-step"), false); });
      });
      var c = V3.S["case"];
      if (c === "more") setTimeout(function () { $('.room[data-room="more"]').click(); }, 300);
      if (c === "folded") $(".app").classList.add("folded"), setTimeout(place, 300);
      if (c === "alt") { V3.addChips(); document.body.classList.add("alt-on"); }
    }
  });
  function target(step) {
    if (step === "plan") return $(".plan .room.is-here");
    if (step === "cabinet") return $(".cabinet");
    if (step === "bulb") return $(".fixture.bulb") || $(".fixture.cans");
    if (step === "cans") return $(".fixture.cans");
    if (step === "person") return $(".fixture.person");
    if (step === "more") return $('.room[data-room="more"]');
  }
  function place() {
    $$(".tour-sticker").forEach(function (s) { s.remove(); });
    STEPS.forEach(function (s, i) {
      var el = target(s[0]); if (!el) return;
      if (s[0] === "bulb" && !$(".fixture.bulb")) return;
      var r = el.getBoundingClientRect();
      var st = h('<span class="sticker tour-sticker" data-for="' + s[0] + '">' + (i + 1) + "</span>");
      st.style.left = Math.min(window.innerWidth - 30, r.right - 12) + "px"; st.style.top = Math.max(2, r.top - 8) + "px";
      document.body.appendChild(st);
    });
  }
  function glow(step, on) { var el = target(step); if (el) el.classList.toggle("tour-glow", on); }
})();
