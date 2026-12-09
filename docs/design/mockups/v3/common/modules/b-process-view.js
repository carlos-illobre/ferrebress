/* process · El proceso (17 · pantalla 2): la versión vigente, para leerla.
   La caja abierta: arriba, la tapa con el nombre, para qué es y cuándo se publicó, y las fichas que juegan; abajo,
   el tablero desplegado sobre el mostrador, con el camino de casilleros de la SALIDA a la LLEGADA. Las lupas
   achican y agrandan; el tablero se recorre con el dedo o con las flechas, siguiendo el camino.
   «Dibujar» (quien tiene «Dibujar procesos») saca el lápiz: abre el editor. «Bajar» se puede también sin conexión. */
(function () {
  "use strict";
  var V3 = window.V3, VB = window.VB, F = VB.flow, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, S = V3.S, PH = V3.device === "phone";
  var DRAW = V3.can("Dibujar procesos"), C = S["case"];
  var p = F.current("close-cash");
  if (!p.live) p = F.get("close-cash");
  var main, api, OFF = !V3.online();

  V3.screen({
    id: "process", drawer: "processes", room: "more", title: PH ? p.name : "El proceso", perm: "Ver procesos",
    cases: [["rename", "Cambiando el nombre"], ["delete", "Borrando el proceso"], ["download", "Bajándolo"]],
    render: function (m) {
      main = m; m.classList.add("b-proc", "b-pview");
      if (OFF) m.classList.add("b-offline");
      var tag = DRAW && p.draft;
      var top = h('<header class="b-ptop" style="--bc:' + F.boxColor(p) + '">' +
        '<button class="b-backtag" data-go="processes">' + icon("back") + "Procesos" + "</button>" +
        '<div class="b-ptitle">' + (PH ? "" : '<h2 class="hand" id="pname">' + esc(p.name) + "</h2>") + '<span id="ppur">' + esc(p.purpose || "") + '</span><small>' + (p.pub === "Con la aplicación" ? "Viene con la aplicación" : "Publicado el " + esc(p.pub)) + "</small></div>" +
        '<div class="b-legend"><small>Juegan</small>' + F.legend(p.live) + "</div>" +
        (tag ? '<button class="b-postit" data-go-ed>' + icon("pencil") + "<span><b>Hay un borrador con cambios</b><small>Lo ven solo quienes dibujan</small></span></button>" : "") + "</header>");
      var tools = h('<div class="b-ptools">' +
        '<div class="b-loupes"><button class="b-loupe" data-z="-1" title="Achicar (−)">' + icon("minus") + '</button><span class="b-zv" id="zv">100 %</span><button class="b-loupe" data-z="1" title="Agrandar (+)">' + icon("plus") + "</button></div>" +
        '<button class="btn" data-key="B" data-down>' + icon("download") + "Bajar</button>" +
        (DRAW && !OFF ? '<button class="btn main" data-key="D" data-draw>' + icon("pencil") + "Dibujar</button>" : "") + "</div>");
      var area = h('<section class="b-table"><div class="b-board-box" id="bb"></div></section>');
      m.appendChild(top); m.appendChild(area);
      if (!PH) area.appendChild($(".b-legend", top));
      if (PH) m.appendChild(tools); else top.appendChild(tools);
      if (OFF) area.appendChild(h('<div class="b-off-note">' + icon("cloud") + "<span><b>Sin conexión.</b> Es lo último que viste, de las 11:58. " + (PH ? "Bajarlo se puede." : "Bajarlo se puede igual; para lo demás hace falta internet.") + '</span><button class="btn sm" data-retry>' + icon("refresh") + "Reintentar</button></div>"));
      api = F.board($("#bb", area), p.live, { onZoom: function (z) { $("#zv", main).textContent = Math.round(z * 100) + " %"; } });
      setTimeout(function () { api.fit(PH ? 0.62 : 0.7); }, 0);
      $$("[data-z]", m).forEach(function (b) { b.onclick = function () { api.zoom(api.z + 0.15 * +b.getAttribute("data-z")); }; });
      $("[data-down]", m).onclick = download;
      var d = $("[data-draw]", m); if (d) d.onclick = function () { location.href = F.link("process-editor", p.id); };
      var ge = $("[data-go-ed]", m); if (ge) ge.onclick = function () { location.href = F.link("process-editor", p.id); };
      if (DRAW && !OFF) (PH ? tools : top).appendChild(V3.cajon([{ title: "El proceso", items: [
        { label: "Cambiar el nombre y para qué es", icon: "pencil", needsNet: true, onClick: rename },
        { label: "Borrar el proceso", icon: "trash", needsNet: true, onClick: del }] }]));
      if (!PH) document.addEventListener("keydown", keys, true);
      if (C === "rename") setTimeout(rename, 300);
      if (C === "delete") setTimeout(del, 300);
      if (C === "download") setTimeout(download, 300);
    }
  });

  function keys(e) {
    if (V3.hasLayer() || e.altKey || e.ctrlKey) return;
    if (e.target.matches && e.target.matches("input, textarea")) return;
    var map = { ArrowDown: "down", ArrowUp: "up", ArrowLeft: "left", ArrowRight: "right" };
    if (map[e.key] && api) { api.nav(map[e.key]); e.preventDefault(); e.stopPropagation(); return; }
    if (e.key === "+" || e.key === "=") { api.zoom(api.z + 0.15); e.preventDefault(); }
    if (e.key === "-") { api.zoom(api.z - 0.15); e.preventDefault(); }
  }
  function download() {
    var s = V3.sheet({ title: "Bajar «" + p.name + "»", width: 520, foot: false, cls: "b-down-sheet",
      body: '<p class="muted">Con el nombre, quién hace cada paso y la fecha en que se publicó. Se arma en este dispositivo.</p><div class="b-down-pick">' +
        '<button class="b-down-obj" data-f="png"><span class="b-polaroid2"><span></span></span><b>Como imagen</b><small>PNG, para mandar por WhatsApp</small></button>' +
        '<button class="b-down-obj" data-f="pdf"><span class="b-pdfsheet"><span></span><span></span><span></span></span><b>Como PDF</b><small>Para imprimir y colgar</small></button></div>' });
    $$("[data-f]", s.el).forEach(function (b) { b.onclick = function () { var f = b.getAttribute("data-f"); V3.busy(b, 700, "Armando el archivo…").then(function () { s.close(); V3.note("Se bajó «" + esc(p.name) + "." + f + "»."); }); }; });
  }
  function rename() {
    var s = V3.sheet({ title: "El nombre y para qué es", width: 520,
      body: '<label class="b-lbl">Nombre</label><label class="field"><input id="nn" maxlength="60" value="' + esc(p.name) + '" data-autofocus></label><div class="b-err" hidden></div>' +
        '<label class="b-lbl">Para qué es <small>(una frase, si querés)</small></label><label class="field"><input id="np" maxlength="120" value="' + esc(p.purpose || "") + '"></label>' +
        '<p class="muted small">Se guarda al cambiarlo y lo ven todos en el momento.</p>',
      foot: '<button class="btn main" data-ok>' + icon("check") + "Listo</button>" });
    $("[data-ok]", s.el).onclick = function () {
      var n = $("#nn", s.el).value.trim(), pu = $("#np", s.el).value.trim(), er = $(".b-err", s.el);
      if (!n) { er.hidden = false; er.innerHTML = icon("warning") + "<span>El nombre no puede quedar vacío.</span>"; return; }
      var dup = F.P.filter(function (x) { return x !== p && F.fold(x.name) === F.fold(n); })[0];
      if (dup) { er.hidden = false; er.innerHTML = icon("warning") + "<span>Ya hay un proceso «" + esc(dup.name) + "».</span>"; return; }
      var old = [p.name, p.purpose]; p.name = n; p.purpose = pu; s.close(); paint();
      V3.done("Ahora se llama <b>" + esc(n) + "</b>.", function () { p.name = old[0]; p.purpose = old[1]; paint(); });
    };
  }
  function paint() { var a = $("#pname", main); if (a) a.textContent = p.name; var b = $("#ppur", main); if (b) b.textContent = p.purpose || ""; var t = $(".top h1"); if (t && PH) t.textContent = p.name; }
  function del() {
    var s = V3.sheet({ title: "¿Borrar el proceso?", width: 500, body: "<p>Se borran su versión vigente" + (p.draft ? " y su borrador" : "") + ". No se recupera con «Deshacer»: lo que tenía queda en Quién hizo qué.</p>",
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn danger" data-ok>' + icon("trash") + "Borrar «" + esc(p.name) + "»</button>" });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function (e) { V3.busy(e.currentTarget, 700, "Borrando…").then(function () { s.close(); var t = $(".b-table", main); t.classList.add("anim-crumple"); setTimeout(function () { location.href = "../processes/index.html" + V3.carry(); }, 500); }); };
  }
})();
