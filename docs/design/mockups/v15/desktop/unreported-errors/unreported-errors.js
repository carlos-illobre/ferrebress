/* Más → Mejoras y errores → Errores sin aviso (12 · pantalla 5, R5): un renglón por error (el mismo
   código en la misma pantalla y versión), los que más pasaron primero. No dice quién. «Pasar a
   aviso» arma un aviso «Algo anda mal» de quien lo pasa y el renglón sale de la lista (R5.3). */
(function () {
  "use strict";
  var FB, $, esc, TK = window.TICKETS;
  var q0 = new URLSearchParams(location.search);
  var L = q0.get("errors") === "empty" ? [] : TK.unreported.slice().sort(function (a, b) { return b.times - a.times; });
  function render() {
    var wrap = $(".tk-wrap");
    $(".ue-sum").innerHTML = L.length ? L.length + (L.length === 1 ? " error" : " errores") + " · " + L.reduce(function (s, e) { return s + e.times; }, 0) + " veces" : "";
    if (!L.length) { wrap.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("circle-check", "icon-l") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">No hubo errores sin avisar <button class="help-q" data-help="Llegan cuando alguien toca «Seguir sin avisar» en «Algo salió mal»: el código, la pantalla, la versión y la hora." aria-label="Por qué">?</button></div></div>'; return; }
    var max = L[0].times;
    wrap.innerHTML = '<table class="table"><thead><tr><th style="width:120px">Código</th><th>Pantalla</th><th style="width:90px">Versión</th><th style="width:150px">Cuántas veces</th><th style="width:118px">La primera</th><th style="width:118px">La última</th><th style="width:150px"></th></tr></thead><tbody>' +
      L.map(function (e, i) {
        return '<tr data-row data-i="' + i + '"><td><span class="ue-code">' + e.code + '</span></td><td><span class="t-row">' + esc(e.screen) + "</span>" + (e.entry ? ' <span class="pill" title="Pasó sin sesión: no es de quien entró después">' + FB.icon("log-in", "icon-s") + "En la entrada</span>" : "") + "</td>" +
          '<td class="t-detail">' + e.version + '</td><td><b class="num">' + e.times + (e.times === 1 ? " vez" : " veces") + '</b><div class="ue-bar"><b style="transform:scaleX(' + (e.times / max) + ')"></b></div></td><td class="t-detail">' + e.first + '</td><td class="t-detail">' + e.last + '</td>' +
          '<td><div class="row-actions"><button class="btn sm btn-plain" data-act="pass" data-i="' + i + '">' + FB.icon("message-square-plus", "icon-s") + "Pasar a aviso</button></div></td></tr>";
      }).join("") + "</tbody></table>";
    FB.list(wrap, { rows: "tr[data-row]", onEnter: function (tr) { pass(+tr.dataset.i, $('[data-act="pass"]', tr)); } });
  }
  function pass(i, btn) {
    var e = L[i]; if (!e) return;
    FB.busy(btn, 700, "Armando…", function () {
      // 12 · pantalla 5 y R5.3: «Pasar a aviso» abre el aviso que se arma, el 128
      var k = TK.unreported.indexOf(e);
      var tr = btn.closest("tr"); if (tr) tr.classList.add("leave-row");
      setTimeout(function () { location.href = "../ticket/index.html?from=all&n=128&err=" + k; }, 180);
    });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; esc = FB.esc;
    if (!FB.can("tickets")) return;
    TK.tabCounts(FB);
    // 1.5: la explicación de qué es esta lista, en «?»; arriba, solo cuántos hay
    $(".tk").innerHTML = '<div class="ue-top"><span class="quiet ue-sum"></span><button class="help-q" data-help="#help-ue" data-help-title="Errores sin aviso" aria-label="Qué es esta lista">?</button></div><div class="table-wrap tk-wrap"></div>' +
      '<template id="help-ue"><p>Los errores que nadie avisó, juntando los iguales: el mismo código en la misma pantalla y versión.</p><p>No dicen quién fue ni tienen estados ni mensajes: se miran o se pasan a aviso. Se guardan 90 días desde la última vez que pasaron.</p><p class="key-only"><b>↑ ↓</b> recorren y <b>Enter</b> pasa a aviso el marcado.</p></template>';
    render();
    document.addEventListener("click", function (e) { var b = e.target.closest('[data-act="pass"]'); if (b && !b.disabled) pass(+b.dataset.i, b); });
    FB.addState({ id: "errors", label: "Errores sin aviso", value: q0.get("errors") || "some", options: [["some", "Cinco, uno en la entrada"], ["empty", "Ninguno"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("errors", v); location.href = u.toString(); } });
  });
})();
