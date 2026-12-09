/* Más → Mejoras y errores → Mis avisos en el celular (12 · pantalla 1): los avisos propios, primero los
   que tienen algo sin ver; «Sin mandar» arriba, con cambiar o descartar (R4.2); «Nuevo aviso» abajo, a
   mano del pulgar. Sin conexión los mandados se ven grises y no se abren, pero «Nuevo aviso» y los
   «Sin mandar» siguen andando (R1.6, R4.1): por eso la pantalla es data-offline="works" y lo que pide
   internet lleva data-net. Los mismos avisos que ../../desktop/tickets/. Estado: ?mine=empty. */
(function () {
  "use strict";
  var FB, $, esc, TK = window.TICKETS;
  var q0 = new URLSearchParams(location.search);
  var empty = q0.get("mine") === "empty";
  var unsent = empty ? [] : TK.unsent.slice();

  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<button class="btn btn-primary lg block" data-act="new"><i class="icon-s" data-icon="message-square-plus"></i>Nuevo aviso</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="tk"></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);

  function mineList() {
    if (empty) return [];
    var who = FB.person().name;
    return TK.all.filter(function (t) { return TK.P[t.by] === who; }).sort(function (a, b) { return (b.news ? 1 : 0) - (a.news ? 1 : 0) || b.n - a.n; });
  }
  function stateBits(t) {
    if (t.mergedInto) { var m = TK.get(t.mergedInto), s = TK.STATES[m.state]; return '<span class="pill sm">' + FB.icon("merge", "icon-s") + "Igual al " + m.n + '</span><span class="pill sm ' + s[1] + '">' + s[0] + "</span>"; }
    var st = TK.STATES[t.state];
    return '<span class="pill sm ' + st[1] + '">' + st[0] + (t.state === "done" ? " en la " + t.doneIn : "") + "</span>";
  }
  function render() {
    var list = mineList(), box = $(".tk");
    if (!list.length && !unsent.length) {
      box.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("message-square-text", "icon-xl") + '</div><div class="t-section">Todavía no mandaste ningún aviso</div><p style="display:flex;gap:8px;align-items:center;justify-content:center">Desde acá o con «Avisar», en cualquier pantalla <button class="help-q" data-help="Sirve para contar lo que anda mal o lo que querés mejorar. Te contestan acá mismo." data-help-title="Avisar" aria-label="Para qué sirve">?</button></p></div>';
      FB.decorate(box); return;
    }
    var news = list.filter(function (t) { return t.news; }).length;
    var h = '<div class="tk-sum">' + (news ? '<span class="news-dot"></span><b style="color:var(--ink)">' + news + (news === 1 ? " cambió" : " cambiaron") + "</b> · " : "") + list.length + " mandados" + (unsent.length ? " · " + unsent.length + " sin mandar" : "") + "</div>";
    if (unsent.length) h += '<div class="list" style="margin-bottom:12px">' + unsent.map(function (u) {
      return '<div class="item tk-row is-unsent"><div class="main"><div class="top"><span class="pill urgent sm">' + FB.icon("cloud-off", "icon-s") + 'Sin mandar</span><span class="t-detail">Escrito ' + esc(u.when.toLowerCase()) + '</span></div><div class="text">' + esc(u.text) + '</div><div class="sub"><span class="tk-type ' + u.type + '">' + FB.icon(TK.typeIcon(u.type), "icon-s") + TK.typeName(u.type) + "</span>· " + esc(u.screen) + (u.photos ? " · " + u.photos + " foto" : "") + '</div><div class="extra">Sale solo cuando vuelva internet.</div></div>' +
        '<button class="btn btn-icon btn-plain" data-unsent="' + u.id + '" aria-label="Qué hacer con el aviso sin mandar">' + FB.icon("ellipsis", "icon") + "</button></div>";
    }).join("") + "</div>";
    if (list.length) h += '<div class="list" data-net>' + list.map(function (t) {
      return '<button class="item tk-row' + (t.news ? " has-news" : "") + '" data-n="' + t.n + '"><div class="main"><div class="top"><span class="tk-n">' + t.n + "</span>" + stateBits(t) + (t.news ? '<span class="pill action sm"><span class="news-dot" style="background:currentColor"></span>' + (t.n === 124 ? "Mensaje nuevo" : "Cambió de estado") + "</span>" : "") + '</div><div class="text">' + esc(t.text) + '</div><div class="sub"><span class="tk-type ' + t.type + '">' + FB.icon(TK.typeIcon(t.type), "icon-s") + TK.typeName(t.type) + "</span>" + (t.blocks ? '<span class="blocks">' + FB.icon("hand", "icon-s") + "Me frena el trabajo</span>" : "") + "<span>· " + t.when + "</span></div>" +
        (t.state === "wont" && !t.mergedInto ? '<div class="extra">No se hace: ' + esc(t.reason) + "</div>" : "") + "</div>" + FB.icon("chevron-right", "icon-s") + "</button>";
    }).join("") + "</div>";
    box.innerHTML = h; FB.decorate(box);
  }
  function editUnsent(id) {
    var u = unsent.filter(function (x) { return x.id === id; })[0]; if (!u) return;
    var d = FB.sheet({ title: "Cambiar el aviso", subtitle: "Se puede cambiar hasta que sale", icon: "square-pen", size: "tall",
      body: '<div class="field"><label for="ed-text">Contá qué pasó</label><textarea id="ed-text" class="textarea" rows="5">' + esc(u.text) + '</textarea><div class="err"></div></div><label class="check"><input type="checkbox" id="ed-blocks"> Me frena el trabajo</label>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Guardar</button>' });
    $('[data-a="ok"]', d.el).addEventListener("click", function () {
      var v = $("#ed-text", d.el).value.trim();
      if (!v) { $("#ed-text", d.el).classList.add("is-invalid"); $(".err", d.el).innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Falta contar qué pasó</span>"; FB.decorate(d.el); return; }
      u.text = v; d.close("ok"); render(); FB.toast("Guardado. Sigue «Sin mandar» hasta que vuelva internet", { ok: true });
    });
  }
  function discard(id) {
    var i = unsent.findIndex(function (x) { return x.id === id; }); if (i < 0) return;
    var u = unsent[i]; unsent.splice(i, 1); render();
    FB.toast("Descartaste el aviso sin mandar", { undo: function () { unsent.splice(i, 0, u); render(); } });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; esc = FB.esc;
    render();
    document.addEventListener("click", function (e) {
      if (e.target.closest(".mock-states")) return;
      if (e.target.closest('[data-act="new"]')) { FB.newTicket(); return; }
      var u = e.target.closest("[data-unsent]");
      if (u) { var id = u.dataset.unsent; FB.menu({ title: "El aviso sin mandar", items: [{ icon: "square-pen", label: "Cambiar", onClick: function () { editUnsent(id); } }, { icon: "trash-2", label: "Descartar", danger: true, onClick: function () { discard(id); } }] }); return; }
      var r = e.target.closest("[data-n]"); if (r && !FB.offline()) FB.go("ticket", "push", "n=" + r.dataset.n);
    });
    FB.on(render);
    if (empty) FB.setCount("tickets", 0);   // sin avisos no hay nada que mirar: la pestaña va sin número (00 · R1.9)
    FB.addState({ id: "mine", label: "Mis avisos", value: empty ? "empty" : "some", options: [["some", "Siete mandados y uno sin mandar"], ["empty", "Ninguno todavía"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("mine", v); location.href = u.toString(); } });
  });
})();
