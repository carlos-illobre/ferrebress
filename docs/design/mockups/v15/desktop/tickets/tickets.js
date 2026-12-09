/* Más → Mejoras y errores → Mis avisos (12 · pantalla 1): los avisos propios, primero los que tienen
   algo sin ver y después del más nuevo al más viejo; «Sin mandar» con cambiar o descartar (R4.2);
   «Igual al 98» (R6.6); «Nuevo aviso». Sin conexión la lista se ve gris, pero «Nuevo aviso» y los
   «Sin mandar» siguen andando (R1.6, R4.1). */
(function () {
  "use strict";
  var FB, $, $$, esc, TK = window.TICKETS;
  var q0 = new URLSearchParams(location.search);
  var empty = q0.get("mine") === "empty";
  var unsent = empty ? [] : TK.unsent.slice();

  function mineList() {
    var who = FB.person().name;
    if (empty) return [];
    return TK.all.filter(function (t) { return TK.P[t.by] === who; }).sort(function (a, b) { return (b.news ? 1 : 0) - (a.news ? 1 : 0) || b.n - a.n; });
  }
  function stateCell(t) {
    if (t.mergedInto) { var m = TK.get(t.mergedInto), s = TK.STATES[m.state]; return '<span class="pill">' + FB.icon("merge", "icon-s") + "Igual al " + m.n + '</span><span class="state-extra">El ' + m.n + " está «" + s[0] + "»</span>"; }
    var st = TK.STATES[t.state];
    return '<span class="pill ' + st[1] + '">' + st[0] + "</span>" + (t.state === "done" ? '<span class="state-extra">En la versión ' + t.doneIn + "</span>" : t.state === "wont" ? '<span class="state-extra" title="' + esc(t.reason) + '">' + esc(t.reason) + "</span>" : "");
  }
  function render() {
    var list = mineList(), wrap = $(".tk-wrap"), off = FB.offline();
    if (!list.length && !unsent.length) {
      wrap.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("message-square-text", "icon-l") + '</div><div class="t-section">Todavía no mandaste ningún aviso</div><p style="display:flex;gap:8px;align-items:center;justify-content:center">Desde acá o con «Avisar», en cualquier pantalla <button class="help-q" data-help="Sirve para contar lo que anda mal o lo que querés mejorar. Te contestan acá mismo." data-help-title="Avisar" aria-label="Para qué sirve">?</button></p><button class="btn" data-act="new">' + FB.icon("message-square-plus", "icon-s") + "Nuevo aviso</button></div>";
      return;
    }
    var news = list.filter(function (t) { return t.news; }).length;
    $(".tk-sum").innerHTML = (news ? '<span class="news-dot" style="margin-right:6px"></span><b>' + news + (news === 1 ? " cambió" : " cambiaron") + "</b> · " : "") + list.length + " mandados" + (unsent.length ? " · " + unsent.length + " sin mandar" : "");
    wrap.innerHTML = '<table class="table"><thead><tr><th style="width:62px">N.º</th><th>Qué contaste</th><th style="width:190px">Estado</th><th style="width:124px">Mandado</th><th style="width:' + (unsent.length ? 232 : 48) + 'px"></th></tr></thead><tbody>' +
      unsent.map(function (u) {
        return '<tr data-row data-unsent="' + u.id + '" class="is-unsent"><td><span class="t-detail">—</span></td><td><span class="tk-text">' + esc(u.text) + '</span><span class="tk-sub"><span class="tk-type ' + u.type + '">' + FB.icon(TK.typeIcon(u.type), "icon-s") + TK.typeName(u.type) + "</span>· desde " + esc(u.screen) + (u.photos ? " · " + u.photos + " foto" : "") + "</span></td>" +
          '<td><span class="pill urgent">' + FB.icon("cloud-off", "icon-s") + 'Sin mandar</span><span class="state-extra">Sale solo cuando vuelva internet</span></td><td class="t-detail">Escrito ' + u.when.toLowerCase() + '</td><td><div class="row-actions"><button class="btn sm btn-soft" data-act="edit" data-id="' + u.id + '">' + FB.icon("square-pen", "icon-s") + 'Cambiar</button><button class="btn sm btn-plain" data-act="discard" data-id="' + u.id + '">' + FB.icon("trash-2", "icon-s") + "Descartar</button></div></td></tr>";
      }).join("") +
      list.map(function (t) {
        return '<tr data-row data-n="' + t.n + '" class="' + (t.news ? "has-news" : "") + (off ? " tk-offline-dim" : "") + '"><td><span class="tk-n">' + t.n + "</span></td>" +
          '<td><span class="tk-text">' + esc(t.text) + '</span><span class="tk-sub"><span class="tk-type ' + t.type + '">' + FB.icon(TK.typeIcon(t.type), "icon-s") + TK.typeName(t.type) + "</span>" + (t.blocks ? '<span class="blocks">· ' + FB.icon("hand", "icon-s") + "Me frena el trabajo</span>" : "") + (t.news ? '<span class="pill pine" style="margin-left:4px"><span class="news-dot"></span>&nbsp;' + (t.n === 124 ? "Mensaje nuevo" : "Cambió de estado") + "</span>" : "") + "</span></td>" +
          "<td>" + stateCell(t) + '</td><td class="t-detail">' + t.when + '</td><td><div class="row-actions">' + FB.icon("chevron-right", "icon-s tk-chev") + "</div></td></tr>";
      }).join("") + "</tbody></table>";
    ctx = FB.list(wrap, { rows: "tr[data-row]:not(.tk-offline-dim)", onEnter: open });
    $(".tk-off").innerHTML = off ? '<div class="notice">' + FB.icon("wifi-off", "icon") + '<span class="grow">Sin conexión · como estaban a las 11:32 <button class="help-q" data-help="No se pueden abrir hasta que vuelva internet. Los «Sin mandar» y «Nuevo aviso» siguen andando: salen solos al volver." data-help-title="Sin conexión" aria-label="Qué se puede hacer">?</button></span><button class="btn sm" data-act="retry">' + FB.icon("refresh-cw", "icon-s") + "Reintentar</button></div>" : "";
  }
  var ctx;
  function open(tr) {
    if (!tr) return;
    if (tr.dataset.unsent) { editUnsent(tr.dataset.unsent); return; }
    location.href = "../ticket/index.html?n=" + tr.dataset.n;
  }
  function editUnsent(id) {
    var u = unsent.filter(function (x) { return x.id === id; })[0]; if (!u) return;
    var d = FB.dialog({ title: "Cambiar el aviso sin mandar", subtitle: "Se puede cambiar o descartar hasta que sale", icon: "square-pen",
      body: '<div class="field"><label for="ed-text">Contá qué pasó</label><textarea id="ed-text" class="textarea" style="min-height:120px">' + esc(u.text) + '</textarea><div class="err"></div></div><label class="check"><input type="checkbox" id="ed-blocks"> Me frena el trabajo</label>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-act="ok">Guardar</button>', focus: "#ed-text" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var v = $("#ed-text", d.el).value.trim();
      if (!v) { $("#ed-text", d.el).classList.add("is-invalid"); $(".err", d.el).innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Falta contar qué pasó</span>"; return; }
      u.text = v; d.close(); render(); FB.toast("Guardaste el cambio. Sigue «Sin mandar» hasta que vuelva internet", { ok: true });
    });
  }
  function discard(id) {
    var i = unsent.findIndex(function (x) { return x.id === id; }); if (i < 0) return;
    var u = unsent[i]; unsent.splice(i, 1); render();
    FB.toast("Descartaste el aviso sin mandar", { undo: function () { unsent.splice(i, 0, u); render(); } });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc;
    TK.tabCounts(FB);
    $(".tk").innerHTML = '<div class="tk-off"></div><div class="t-detail tk-sum"></div><div class="table-wrap tk-wrap"></div>';
    render();
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      if (b) {
        var a = b.dataset.act;
        if (a === "new") { FB.newTicket(); return; }
        if (a === "edit") { e.stopPropagation(); editUnsent(b.dataset.id); return; }
        if (a === "discard") { e.stopPropagation(); discard(b.dataset.id); return; }
        if (a === "retry") { FB.busy(b, 1400, "Buscando internet…", function () { FB.toast("Todavía no hay conexión", { icon: "wifi-off" }); }); return; }
      }
      var tr = e.target.closest(".tk-wrap tr[data-row]"); if (tr && !tr.classList.contains("tk-offline-dim")) open(tr);
    });
    FB.on(function () { render(); });
    if (empty) FB.setCount("tickets", 0);   // sin avisos no hay nada que mirar: la pestaña va sin número (00 · R1.9)
    FB.addState({ id: "mine", label: "Mis avisos", value: empty ? "empty" : "some", options: [["some", "Siete mandados y uno sin mandar"], ["empty", "Ninguno todavía"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("mine", v); location.href = u.toString(); } });
  });
})();
