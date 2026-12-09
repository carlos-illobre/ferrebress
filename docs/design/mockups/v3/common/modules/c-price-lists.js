/* price-lists · Catálogo → Listas (08 · pantalla 1)
   El archivador de carpetas colgantes: una carpeta por proveedor, con su nombre en la solapa y, adentro, la tarjeta
   del vendedor. Lo que espera algo asoma por arriba de la carpeta: un sobre azul (en espera), un sobre roto (no se
   pudo leer) o un sobre amarillo con un signo (la IA tiene una pregunta). La fecha de la última lista es un sello.
   Al costado, la puerta con la ranura de bronce: por ahí entran las listas, y debajo queda la mesa de entrada con
   lo que se está subiendo. La esquina doblada de cada carpeta tiene «Subir lista» de ese proveedor. */
(function () {
  "use strict";
  var V3 = window.V3, C3 = V3.C3, CAT = window.CAT, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var COSTS = V3.can("Ver costos"), LOAD = V3.can("Cargar listas"), ADMIN = V3.can("Administrar proveedores");
  var st = { q: "", f: C === "inactive" ? "inactive" : "" };
  var sups = C === "empty" ? [] : CAT.SUPPLIERS.slice();
  var main;

  function boot() {
    V3.screen({
      id: "price-lists", title: "Listas", needsNet: true,
      cases: [["uploading", "Una lista subiendo y otra leyendo"], ["ready", "Una lista lista para ver"], ["question", "La IA pregunta (el chat)"], ["chat-cap", "El chat apagado: tope de la IA"], ["upload-queued", "Otra lista de ese proveedor se aplica"], ["inactive", "Los dados de baja"], ["empty", "Sin proveedores"]],
      render: function (m) {
        main = m; m.classList.add("c-lists");
        m.innerHTML = '<section class="c-lists-left"><div class="c-lists-head"><label class="field" data-key="B">' + icon("search") + '<input id="c-sq" placeholder="Buscar un proveedor" autocomplete="off"' + (PH ? "" : " data-autofocus") + '></label><span class="stamp-line" id="c-lcount"></span></div>' +
          '<div class="switches c-lsw" id="c-lsw"></div><div class="c-cabinet-drawer"><div class="c-folders" id="c-folders"></div></div></section>' +
          '<aside class="c-lists-right"><div class="c-door-panel tex-wood"><span class="c-door-screws"></span><div class="c-slot-wrap">' + C3.art.slot() + "</div>" +
          (LOAD ? '<button class="btn main lg c-up-btn" data-key="S" data-up>' + icon("mail") + "Subir una lista</button>" + (PH ? "" : '<small class="c-door-hint">o soltá el archivo en cualquier lado de la pantalla</small>') : '<small class="c-door-hint">Para subir listas hace falta «Cargar listas».</small>') +
          '</div><div class="c-inbox-ttl">La mesa de entrada</div><div class="c-inbox" id="c-inbox"></div></aside>';
        var groups = [{ title: "Los proveedores", items: [{ label: "Dar de alta un proveedor", icon: "plus", perm: ADMIN || LOAD ? null : "Administrar proveedores", letter: "A", sub: "Con solo su nombre", onClick: newSup }] },
          { title: "Ver solo", items: (COSTS ? [{ label: "En espera", icon: "mail", letter: "E", onClick: function () { setF("waiting"); } }, { label: "No se pudo leer", icon: "warning", letter: "N", onClick: function () { setF("unreadable"); } }, { label: "Con una pregunta", icon: "chat", letter: "P", onClick: function () { setF("question"); } }] : [])
            .concat([{ label: "Dados de baja", icon: "x", letter: "D", onClick: function () { setF("inactive"); } }, { label: "Todos", icon: "grid", letter: "T", onClick: function () { setF(""); } }]) }];
        if (!ADMIN && !LOAD) groups[0].items = [];
        $(".c-lists-left", m).appendChild(V3.cajon(groups.filter(function (g) { return g.items.length; })));
        var q = $("#c-sq", m), t;
        q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { st.q = q.value; draw(); }, 120); });
        var up = $("[data-up]", m); if (up) up.onclick = function () { C3.upload.pick(); };
        C3.upload.mount($("#c-inbox", m));
        if (LOAD) C3.upload.drop(m);
        if (!PH) V3.markList($("#c-folders", m), ".c-folder", { enterWithText: true, onEnter: function (el) { openSup(el.getAttribute("data-sid")); } });
        draw();
        if (C === "uploading") { C3.upload.demo(2, null); setTimeout(function () { C3.upload.demo(0, null); }, 1300); }
        if (C === "ready") C3.upload.demo(0, null, "done");
        if (C === "upload-queued") C3.upload.demo(0, "bul");
        if (C === "question" || C === "chat-cap") setTimeout(function () { C3.readerChat("her-1207"); }, 300);
      }
    });
  }
  function setF(f) { st.f = st.f === f ? "" : f; draw(); }
  function status(s) { if (!COSTS) return null; var p = CAT.pendingOf(s.id); return p ? p : null; }
  function counts() {
    var act = sups.filter(function (s) { return !s.inactive; });
    var n = { all: act.length, waiting: 0, unreadable: 0, question: 0, inactive: sups.length - act.length };
    act.forEach(function (s) { var p = status(s); if (p && n[p.status] != null) n[p.status]++; });
    return n;
  }
  function draw() {
    var n = counts();
    var sw = [["waiting", "En espera", "mail"], ["unreadable", "No se pudo leer", "warning"], ["question", "Con una pregunta", "chat"]];
    $("#c-lcount", main).textContent = n.all + " proveedores";
    $("#c-lsw", main).innerHTML = (COSTS ? sw.map(function (x) { return '<button class="switch c-sw-' + x[0] + '" data-f="' + x[0] + '" aria-pressed="' + (st.f === x[0]) + '"><span class="plate"></span>' + x[1] + ' <span class="count">' + n[x[0]] + "</span></button>"; }).join("") : "") +
      '<button class="switch" data-f="inactive" aria-pressed="' + (st.f === "inactive") + '"><span class="plate"></span>Dados de baja <span class="count">' + n.inactive + "</span></button>";
    $$("[data-f]", main).forEach(function (b) { b.onclick = function () { setF(b.getAttribute("data-f")); }; });
    var q = CAT.norm(st.q);
    var L = sups.filter(function (s) {
      if (st.f === "inactive" ? !s.inactive : s.inactive) return false;
      if (st.f && st.f !== "inactive") { var p = status(s); if (!p || p.status !== st.f) return false; }
      return !q || CAT.norm(s.name + " " + (s.seller || "")).indexOf(q) >= 0;
    }).sort(function (a, b) { return (b.own ? 1 : 0) - (a.own ? 1 : 0) || a.name.localeCompare(b.name, "es"); });
    var box = $("#c-folders", main);
    if (!sups.length) { box.innerHTML = '<div class="empty-hint c-lists-empty">' + C3.art.envelope("") + '<span class="hand">Todavía no hay proveedores</span><span>' + (LOAD ? "El primer paso es subir la primera lista: el proveedor se da de alta al subirla." : ADMIN ? "El primer paso es dar de alta un proveedor." : "Cuando se suba la primera lista, el proveedor aparece acá.") + "</span></div>"; return; }
    if (!L.length) { box.innerHTML = '<div class="empty-hint c-lists-empty"><span class="hand">' + (st.q ? "Ningún proveedor con «" + esc(st.q) + "»" : "No hay proveedores así") + '</span><button class="btn sm" data-clear>' + icon("x") + "Sacar el filtro</button></div>"; $("[data-clear]", box).onclick = function () { st.q = ""; st.f = ""; $("#c-sq", main).value = ""; draw(); }; return; }
    box.innerHTML = "";
    L.forEach(function (s, i) { box.appendChild(folder(s, i)); });
    $$(".c-folder", box).forEach(function (f) { f.addEventListener("click", function (e) { if (e.target.closest("button:not(.c-folder), a, [data-flip]")) return; openSup(f.getAttribute("data-sid")); }); });
  }
  function openSup(sid) { if (sid === "own") C3.goWith("own-list", {}); else C3.goWith("supplier", { sup: sid }); }
  function folder(s, i) {
    var p = status(s), last = CAT.lastApplied(s.id);
    var peek = "";
    if (p && p.status === "waiting") peek = '<button class="c-peek t-wait" data-gowith="price-list-review" data-list="' + p.id + '">' + C3.art.envelope("") + "<span><b>En espera</b>Ver qué cambia</span></button>";
    else if (p && p.status === "unreadable") peek = '<div class="c-peek t-bad">' + C3.art.envelope("bad") + "<span><b>No se pudo leer</b>" + esc(p.reason) + (p.noAi && LOAD ? '</span><button class="btn sm" data-retry-ai>' + icon("refresh") + "Probar de nuevo con la IA</button>" : "</span>") + "</div>";
    else if (p && p.status === "question") peek = '<button class="c-peek t-ask" data-chat="' + p.id + '">' + C3.art.envelope("ask") + "<span><b>Con una pregunta</b>La IA espera tu respuesta</span></button>";
    var contact = s.own ? '<p class="c-own-say">Lo que hace la ferretería: sus productos propios y sus servicios.</p>' :
      '<div class="c-card-vendor"><b>' + esc(s.seller || "Sin vendedor") + "</b>" +
      (s.phone ? '<span class="c-ph">' + icon(s.whatsapp ? "chat" : "phone") + esc(s.phone) + (s.whatsapp ? ' <small class="c-wa">WhatsApp</small>' : "") + "</span>" : "") +
      (s.email ? '<span class="c-ml">' + icon("mail") + esc(s.email) + "</span>" : "") + "</div>" + (s.note && !p ? '<span class="c-note-mini">' + esc(s.note) + "</span>" : "");
    var stamp = COSTS ? (last ? '<span class="c-datestamp">Lista del ' + CAT.short(last.date) + " · " + CAT.ago(last.date) + "</span>" : '<span class="c-datestamp none">Sin listas todavía</span>') + (s.currency === "USD" ? '<span class="mark blue">En dólares</span>' : "") : "";
    var front = '<div class="c-folder' + (s.own ? " own" : "") + (s.inactive ? " gone" : "") + '" data-sid="' + s.id + '" tabindex="-1" style="--tab:' + (i % 3) * 30 + '%"><span class="c-ftab hand">' + esc(s.name) + "</span>" + peek +
      '<div class="c-fbody">' + contact + '<div class="c-fstamp">' + stamp + (s.inactive ? '<span class="mark">Dado de baja</span>' : "") + "</div></div></div>";
    var acts = [];
    if (LOAD && !s.inactive) acts.push({ label: "Subir lista de " + s.name, icon: "mail", onClick: function () { C3.upload.pick({ sid: s.id }); } });
    if (s.inactive && ADMIN) acts.push({ label: "Reactivar", icon: "refresh", tone: "green", onClick: function () { V3.done("Reactivaste " + esc(s.name) + ": vuelve con sus listas.", function () {}); } });
    acts.push({ label: "Abrir", icon: "chevR", onClick: function () { openSup(s.id); } });
    var fr = V3.flipRow(front, acts, { id: s.id, cls: "c-folder-flip", backTitle: s.name });
    var ch = $("[data-chat]", fr); if (ch) ch.onclick = function (e) { e.stopPropagation(); C3.readerChat(ch.getAttribute("data-chat")); };
    var ra = $("[data-retry-ai]", fr); if (ra) ra.onclick = function (e) { e.stopPropagation(); V3.busy(ra, 1400, "Probando de nuevo con la IA…").then(function () { V3.note("La IA sigue sin poder: se alcanzó el tope de este mes. La lista sigue esperando."); }); };
    return fr;
  }
  /* Dar de alta un proveedor con solo su nombre (R2.2, E10, E94) */
  function newSup() {
    var s = V3.sheet({ title: "Proveedor nuevo", width: 480, body: '<label class="field">' + icon("person") + '<input id="c-nn" placeholder="Su nombre" data-autofocus></label><div id="c-nn-err"></div><p class="muted small">Lo demás (CUIT, vendedor, teléfono) se completa después, en su carpeta.</p>',
      foot: '<button class="btn" data-n>Cancelar</button><button class="btn main" data-y>' + icon("plus") + "Darlo de alta</button>" });
    $("[data-n]", s.el).onclick = function () { s.close(); };
    function go() {
      var v = $("#c-nn", s.el).value.trim(), err = $("#c-nn-err", s.el); err.innerHTML = "";
      if (!v) { err.innerHTML = '<p class="err-note">' + icon("warning") + "Escribí su nombre.</p>"; return; }
      var dup = CAT.SUPPLIERS.filter(function (x) { return CAT.norm(x.name) === CAT.norm(v); })[0];
      if (dup && dup.inactive) { err.innerHTML = '<p class="err-note">' + icon("warning") + "«" + esc(dup.name) + '» está dado de baja.</p><button class="btn sm" data-react>' + icon("refresh") + "Reactivarlo</button>"; $("[data-react]", err).onclick = function () { s.close(); V3.done("Reactivaste " + esc(dup.name) + ".", function () {}); }; return; }
      if (dup) { err.innerHTML = '<p class="err-note">' + icon("warning") + "Ya hay un proveedor con ese nombre.</p>"; return; }
      s.close(); sups.push({ id: "n" + Date.now(), name: v }); draw(); V3.done("Diste de alta a " + esc(v) + ".", function () { sups.pop(); draw(); });
    }
    $("[data-y]", s.el).onclick = go;
    $("#c-nn", s.el).addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
  }
  boot();
})();
