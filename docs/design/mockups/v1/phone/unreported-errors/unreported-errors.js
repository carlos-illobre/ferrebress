/* Más → Mejoras y errores → Errores sin aviso en el celular (12 · pantalla 5, R5): una tarjeta por error
   (el mismo código en la misma pantalla y versión), los que más pasaron primero. No dice quién. «Pasar a
   aviso» arma un aviso «Algo anda mal» de quien lo pasa, el renglón sale de la lista y se abre el aviso
   armado (R5.3; la computadora solo avisaba con una tostada). Estado: ?errors=empty. */
(function () {
  "use strict";
  var FB, $, esc, TK = window.TICKETS;
  var q0 = new URLSearchParams(location.search);
  var L = q0.get("errors") === "empty" ? [] : TK.unreported.slice().sort(function (a, b) { return b.times - a.times; });
  var nextN = 128;
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="ue"></div>';
  document.body.insertBefore(main, document.body.firstChild);

  function render() {
    var box = $(".ue");
    if (!L.length) { box.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-section">No hubo errores sin avisar</div><p>Cuando alguien toca «Seguir sin avisar», el error llega acá: el código, la pantalla, la versión y la hora.</p></div>'; FB.decorate(box); return; }
    var max = L[0].times;
    box.innerHTML = '<p class="t-detail" style="margin:0 4px 10px;font-size:14px;line-height:20px">Los errores que nadie avisó, juntando los iguales. No dicen quién fue: se miran o se pasan a aviso.</p>' +
      '<div class="tk-sum">' + L.length + (L.length === 1 ? " error" : " errores") + " · " + L.reduce(function (s, e) { return s + e.times; }, 0) + " veces · se guardan 90 días</div>" +
      '<div class="list">' + L.map(function (e, i) {
        return '<div class="item tk-row" data-i="' + i + '" style="display:grid;gap:0"><div class="top" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="ue-code">' + e.code + '</span><b style="font-size:15.5px">' + esc(e.screen) + "</b>" + '<span class="spacer" style="flex:1"></span><b class="num" style="font-size:17px">' + e.times + '</b><span class="t-detail">' + (e.times === 1 ? "vez" : "veces") + "</span></div>" +
          '<div class="ue-bar"><b style="transform:scaleX(' + e.times / max + ')"></b></div>' +
          '<div class="sub">' + (e.entry ? '<span class="pill sm">' + FB.icon("log-in", "icon-s") + "En la entrada</span>" : "") + 'Versión ' + e.version + " · la primera " + e.first + " · la última " + e.last + "</div>" +
          '<button class="btn" data-pass="' + i + '" style="margin-top:10px;justify-self:start" data-net>' + FB.icon("message-square-plus", "icon-s") + "Pasar a aviso</button></div>";
      }).join("") + "</div>";
    FB.decorate(box);
  }
  function pass(i, btn) {
    var e = L[i]; if (!e) return;
    FB.busy(btn, 700, "Armando…", function () {
      var row = btn.closest(".tk-row"); if (row) row.classList.add("leave-row");
      L.splice(i, 1);
      var n = nextN++;
      setTimeout(function () {
        render();
        FB.go("ticket", "push", "from=all&n=" + n + "&code=" + encodeURIComponent(e.code) + "&times=" + e.times + "&scr=" + encodeURIComponent(e.screen) + "&v=" + e.version);
      }, 200);
    });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; esc = FB.esc;
    if (!FB.can("tickets")) return;
    render();
    document.addEventListener("click", function (e) { var b = e.target.closest("[data-pass]"); if (b && !b.disabled) pass(+b.dataset.pass, b); });
    FB.addState({ id: "errors", label: "Errores sin aviso", value: q0.get("errors") || "some", options: [["some", "Cinco, uno en la entrada"], ["empty", "Ninguno"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("errors", v); location.href = u.toString(); } });
  });
})();
