/* free-items · Catálogo → Ítems libres (10 · pantalla 9, R2.9)
   Lo que se vendió sin estar en el catálogo queda escrito a mano en un vale del talonario, y los vales esperan en
   la bandeja. Quien revisa toma uno: o lo abrocha a la tarjeta del producto que es («Buscar su producto»), o le
   pega el sello «REVISADO». Los dos lo mandan a la caja de archivo de los revisados; de ahí vuelve a la bandeja
   con «Volver a revisar». Anotarlo no cambia la venta ni mueve stock. */
(function () {
  "use strict";
  var V3 = window.V3, C3 = V3.C3, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, money = V3.money, PH = V3.device === "phone";
  var C = V3.S["case"];
  var pend = C === "empty" ? [] : C3.FREE.slice(), done = C3.FREE_DONE.slice();
  var st = { view: C === "done" ? "done" : "pend", sel: null, finding: false };
  var main;

  function boot() {
    V3.screen({
      id: "free-items", title: "Ítems libres", perm: "Cargar listas", needsNet: true,
      cases: [["find", "Buscando su producto"], ["done", "Los ya revisados"], ["empty", "Sin ítems para revisar"]],
      render: function (m) {
        main = m; m.classList.add("c-free");
        m.innerHTML = '<section class="c-free-left"><header class="c-free-head"><h2 class="chalk-title" id="c-ttl"></h2><span class="stamp-line" id="c-fcount"></span><button class="c-archive" id="c-arch" aria-pressed="false"></button></header>' +
          '<div class="c-tray-wood"><div class="c-slips" id="c-slips"></div></div></section><section class="c-free-right" id="c-big"></section>';
        $(".c-free-left", m).appendChild(V3.cajon([{ title: "Los vales", items: [
          { label: "Ver los ya revisados", icon: "check", letter: "V", sub: "Con a qué producto corresponden", onClick: function () { setView("done"); } },
          { label: "Ver los que faltan revisar", icon: "list", letter: "F", onClick: function () { setView("pend"); } }] }]));
        $("#c-arch", m).onclick = function () { setView(st.view === "done" ? "pend" : "done"); };
        if (!PH) V3.markList($("#c-slips", m), ".c-slip", { onMark: function (el) { select(el.getAttribute("data-id")); } });
        if (!PH && pend[0] && st.view === "pend") st.sel = pend[0].id;
        drawAll();
        if (C === "find") { st.sel = "f3"; drawAll(); if (PH) { openPhone(); openFind(window.__cSheet.el); } else openFind(); }
      }
    });
  }
  function list() { return st.view === "done" ? done : pend; }
  function setView(v) { st.view = v; st.sel = PH ? null : (list()[0] ? list()[0].id : null); st.finding = false; drawAll(); }
  function select(id) { st.sel = id; st.finding = false; $$(".c-slip", main).forEach(function (b) { b.classList.toggle("is-sel", b.getAttribute("data-id") === id); }); drawBig(true); if (PH) openPhone(); }
  function drawAll() {
    var L = list();
    $("#c-ttl", main).textContent = st.view === "done" ? "Los ya revisados" : "Vales para revisar";
    $("#c-fcount", main).textContent = st.view === "done" ? done.length + " revisados" : (pend.length === 1 ? "1 para revisar" : pend.length + " para revisar");
    var a = $("#c-arch", main); a.setAttribute("aria-pressed", st.view === "done");
    a.innerHTML = C3.art.archiveBox(st.view === "done" ? pend.length : done.length) + "<span>" + (st.view === "done" ? "Volver a la bandeja" : "Los revisados") + "</span>";
    var box = $("#c-slips", main);
    if (!L.length) { box.innerHTML = '<div class="empty-hint c-free-empty"><span class="hand">' + (st.view === "done" ? "Todavía no se revisó ninguno" : "No hay ítems libres para revisar") + "</span><span>" + (st.view === "done" ? "Los que revises quedan en la caja de archivo." : "Cuando alguien venda algo que no está en el catálogo, su vale aparece acá.") + "</span></div>"; drawBig(); return; }
    box.innerHTML = "";
    L.forEach(function (it, i) {
      var html = slipHTML(it, i, false);
      if (st.view === "done") box.appendChild(V3.flipRow(html, [{ label: "Volver a revisar", icon: "undo", onClick: function () { back(it); } }], { id: it.id, cls: "c-slip-flip", backTitle: "Del otro lado del vale" }));
      else box.appendChild(h(html));
    });
    $$(".c-slip", box).forEach(function (b) { b.onclick = function () { select(b.getAttribute("data-id")); }; });
    drawBig();
  }
  function slipNo(it) { var a = C3.FREE.map(function (x) { return x.id; }).indexOf(it.id); if (a >= 0) return 147 - a; return 131 - C3.FREE_DONE.map(function (x) { return x.id; }).indexOf(it.id); }
  function slipHTML(it, i, big) {
    var p = it.pid ? C3.prod(it.pid) : null;
    return '<button class="c-slip' + (big ? " big" : "") + (it.id === st.sel && !big ? " is-sel" : "") + '" data-id="' + it.id + '" style="--r:' + ((i % 3) - 1) * 0.7 + 'deg">' +
      '<span class="c-slip-no print">N.º ' + slipNo(it) + "</span>" +
      '<span class="c-slip-desc hand">' + esc(it.desc) + "</span>" +
      '<span class="c-slip-sum print">' + it.qty + " × " + money(it.price) + " = <b>" + money(it.qty * it.price) + "</b></span>" +
      '<span class="c-slip-who">' + esc(it.by) + " · " + esc(it.at) + "</span>" +
      (it.doneBy ? '<span class="c-slip-stamp">REVISADO</span><span class="c-slip-done">' + (p ? icon("link") + "Es <b>" + esc(p.desc) + "</b>" : "Sin producto") + " · " + esc(it.doneBy) + ", " + esc(it.doneAt) + "</span>" : "") +
      "</button>";
  }
  function drawBig(anim) {
    var big = $("#c-big", main); if (PH) { big.innerHTML = ""; return; }
    var it = list().filter(function (x) { return x.id === st.sel; })[0];
    if (!it) { big.innerHTML = list().length ? '<div class="c-big-empty empty-hint"><span class="hand">Tomá un vale</span><span>Tocá uno de la bandeja, o usá ↑ ↓.</span></div>' : ""; return; }
    big.innerHTML = '<div class="c-big-slip' + (anim ? " anim-drop" : "") + '" id="c-bslip">' + slipHTML(it, 0, true) + "</div>" + actionsHTML(it) + '<div class="c-find" id="c-find"></div>';
    wire(big, it);
  }
  function actionsHTML(it) {
    if (it.doneBy) return '<div class="c-free-acts"><button class="btn lg" data-back>' + icon("undo") + "Volver a revisar</button></div>";
    return '<div class="c-free-acts"><button class="btn main lg" data-key="B" data-find>' + C3.art.stapler() + "<span>Buscar su producto<small>Abrocharlo a la tarjeta que corresponde</small></span></button>" +
      '<button class="btn lg c-rev" data-key="R" data-rev>' + C3.art.rubber() + "<span>Revisado<small>No es de ningún producto</small></span></button></div>" +
      '<p class="muted small c-free-why">' + icon("info") + "Sirve para saber qué falta en las listas: no cambia la venta ni mueve stock.</p>";
  }
  function wire(root, it) {
    var f = $("[data-find]", root); if (f) f.onclick = openFind;
    var r = $("[data-rev]", root); if (r) r.onclick = function () { markDone(it, null, root); };
    var b = $("[data-back]", root); if (b) b.onclick = function () { back(it); };
  }
  /* Buscar el producto: el anotador y las tarjetas del fichero, debajo del vale */
  function openFind(rootArg) {
    var it = pend.filter(function (x) { return x.id === st.sel; })[0]; if (!it) return;
    var root = rootArg && rootArg.nodeType ? rootArg : main, box = $("#c-find", root); if (!box) return;
    box.innerHTML = '<div class="c-find-pad card anim-rise"><label class="field">' + icon("search") + '<input id="c-fq" placeholder="¿Qué producto es?" value="' + esc(it.desc.split(" ").slice(0, 2).join(" ")) + '"><button class="btn sm ghost" data-fx>Cancelar</button></label><div class="c-find-list" id="c-fl"></div></div>';
    var q = $("#c-fq", box), fl = $("#c-fl", box);
    function draw() {
      var L = D.search(q.value).filter(function (p) { return !p.kind; }).slice(0, 5);
      fl.innerHTML = L.length ? L.map(function (p) { return '<button class="fcard c-fpick" data-id="' + p.id + '">' + C3.thumb(p) + '<span class="fc-d"><b>' + esc(p.desc) + "</b><small>" + esc(p.brand) + ' · <span class="print">' + esc(p.code) + '</span></small></span><span class="c-pin-hint">' + icon("link") + "Es este</span></button>"; }).join("")
        : '<div class="empty-hint"><span>Nada con «' + esc(q.value) + "». Probá con otra palabra, o marcalo «Revisado».</span></div>";
      $$(".c-fpick", fl).forEach(function (b) { b.onclick = function () { markDone(it, b.getAttribute("data-id"), root); }; });
    }
    q.addEventListener("input", draw); draw();
    $("[data-fx]", box).onclick = function (e) { e.preventDefault(); box.innerHTML = ""; };
    if (!PH) { V3.markList(fl, ".c-fpick", { enterWithText: true }); setTimeout(function () { q.focus(); q.select(); }, 60); }
    q.addEventListener("keydown", function (e) { if (e.key === "Escape") { box.innerHTML = ""; e.stopPropagation(); } });
  }
  /* Abrochado al producto o sellado «REVISADO»: el vale se va a la caja de archivo */
  function markDone(it, pid, root) {
    var slip = $(".c-slip.big", root) || $("#c-bslip", root);
    if (slip) slip.appendChild(h(pid ? '<span class="c-staple-hit"></span>' : '<span class="c-stamp-hit">REVISADO</span>'));
    var at = pend.indexOf(it);
    setTimeout(function () {
      var bs = $("#c-bslip", root) || slip; if (bs) bs.classList.add("anim-into-drawer");
      setTimeout(function () {
        pend = pend.filter(function (x) { return x !== it; });
        var d = { id: it.id, desc: it.desc, qty: it.qty, price: it.price, by: it.by, at: it.at, pid: pid, doneBy: V3.me().name, doneAt: "hoy" };
        done.unshift(d);
        if (PH && root !== main && root.close) root.close();
        if (PH && window.__cSheet) { window.__cSheet.close(); window.__cSheet = null; }
        st.sel = PH ? null : (pend[at] || pend[at - 1] || {}).id || null; drawAll();
        var a = $("#c-arch", main); a.classList.remove("anim-pop"); void a.offsetWidth; a.classList.add("anim-pop");
        var p = pid ? C3.prod(pid) : null;
        V3.done(p ? "Anotado: «" + esc(it.desc) + "» es " + esc(p.desc) + "." : "«" + esc(it.desc) + "» quedó revisado.", function () { done = done.filter(function (x) { return x !== d; }); pend.splice(at, 0, it); st.sel = it.id; drawAll(); });
      }, 380);
    }, 420);
  }
  function back(it) {
    done = done.filter(function (x) { return x !== it; });
    pend.unshift({ id: it.id, desc: it.desc, qty: it.qty, price: it.price, by: it.by, at: it.at });
    if (window.__cSheet) { window.__cSheet.close(); window.__cSheet = null; }
    st.sel = PH ? null : (done[0] ? done[0].id : null); drawAll();
    V3.note("«" + esc(it.desc) + "» volvió a la bandeja de los que faltan revisar.");
  }
  /* Celular: el vale se levanta de la bandeja como una hoja */
  function openPhone() {
    var it = list().filter(function (x) { return x.id === st.sel; })[0]; if (!it) return;
    var s = V3.sheet({ title: it.doneBy ? "Revisado" : "Para revisar", cls: "c-free-sheet", foot: false, body: '<div class="c-big-slip" id="c-bslip">' + slipHTML(it, 0, true) + "</div>" + actionsHTML(it) + '<div class="c-find" id="c-find"></div>',
      onClose: function () { st.sel = null; $$(".c-slip.is-sel", main).forEach(function (b) { b.classList.remove("is-sel"); }); } });
    window.__cSheet = s;
    var f = $("[data-find]", s.el); if (f) f.onclick = function () { openFind(s.el); };
    var r = $("[data-rev]", s.el); if (r) r.onclick = function () { markDone(it, null, s.el); };
    var b = $("[data-back]", s.el); if (b) b.onclick = function () { back(it); };
  }
  boot();
})();
