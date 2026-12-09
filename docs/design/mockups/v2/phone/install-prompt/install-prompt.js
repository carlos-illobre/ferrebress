/* Versión 2 · El aviso para instalar, en el celular (04 · pantalla 2, R4.5 a R4.7). Una sola vez después de entrar,
   sobre Vender: «Instalá Ferrebress para abrirla desde un ícono», con «Instalar» y «Ahora no». Cerrado de cualquier
   forma sin instalar, no vuelve, y un aviso corto dice que sigue en Más → Configuración. Si estaba abierta la hoja de
   la huella, espera a que se cierre. La ventana del navegador es una imitación. En la computadora no existe. */
(function () {
  "use strict";
  var C = window.FB2C, S = FB2.S, icon = FB2.icon;
  var F, shown = false;

  FB2.screen({
    id: "install-prompt", part: "sale", tab: "sale", title: "Vender", phoneTitle: "Vender", icon: "cart", noTabs: true,
    cases: [["after-finger", "Después de la hoja de la huella"], ["test", "En el ambiente de pruebas: no aparece"]],
    render: function (f) { F = f; ghost(); setTimeout(start, 350); }
  });

  /* Vender de fondo, quieto: solo para que se vea dónde aparece */
  function ghost() {
    F.page.innerHTML = '<div class="ip-ghost" aria-hidden="true"><div class="input touch">' + icon("search") + '<span class="hint">Buscá o escaneá un producto</span></div>' +
      [1, 2, 3, 4].map(function () { return '<div class="ip-card"><div class="skel" style="width:60%"></div><div class="skel" style="width:35%;margin-top:8px"></div></div>'; }).join("") + "</div>";
    FB2.iconize(F.page);
  }
  function start() {
    if (S["case"] === "test" || S.env) { FB2.toast("En pruebas el aviso no aparece: la instalada se llama «Ferrebress pruebas».", { kind: "info", icon: "beaker", ms: 6000 }); return; }
    if (S["case"] === "after-finger") {
      var f = FB2.sheet({ title: "Entrá más rápido con tu huella", body: '<div class="ip-art">' + icon("fingerprint", "ic-48") + '</div><p style="text-align:center">La próxima vez, sin Google.</p>',
        foot: '<button class="btn lg" style="flex:1" data-close>Ahora no</button><button class="btn primary lg" style="flex:1" data-close>Vincular</button>', onClose: function () { setTimeout(offer, 300); } });
      return;
    }
    offer();
  }
  function offer() {
    if (shown) return; shown = true;
    var done = false;
    var l = FB2.sheet({ title: "", body: '<div class="ip"><span class="ip-icon">' + icon("toolbox", "ic-32") + '</span><h2>Instalá Ferrebress para abrirla desde un ícono</h2><p class="hint">Queda en la pantalla de inicio, como cualquier aplicación.</p></div>',
      foot: '<button class="btn lg" style="flex:1" data-a="no">Ahora no</button><button class="btn primary lg" style="flex:1" data-a="yes">' + icon("arrow-download") + "Instalar</button>",
      onClose: function () { if (!done) later(); } });
    l.el.classList.add("ip-sheet");
    l.el.querySelector("[data-a=no]").onclick = function () { l.close(); };
    l.el.querySelector("[data-a=yes]").onclick = function () {
      done = true; l.close();
      C.browserInstall(function (ok) { if (ok) FB2.toast("Instalada: abrila desde su ícono.", { kind: "ok", icon: "checkmark-circle" }); else later(); });
    };
  }
  function later() { FB2.toast("Instalar sigue en Más → Configuración.", { kind: "info", icon: "settings", action: ["Ir", function () { FB2.go("device-settings"); }], ms: 5000 }); }
})();
