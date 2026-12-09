/* Versión 2 · Más → Administración → Anomalías en la computadora (06 · pantalla 2; 15 · pantalla 10).
   La lista y el detalle, lado a lado. Arriba de la lista, el estado (Abiertas, Revisadas, Cerradas) y el tipo, que
   se elige primero por capítulo (son más de 30). ↑ ↓ recorren y el detalle sigue a la marca; Alt + M abre la hoja
   de «Marcar revisada»; en «Hecho sin conexión», Alt + A acepta y Alt + R rechaza la cosa elegida, y el envío entero
   está en su «…». Los filtros también en el «…» de la pantalla (00 · R2.14). */
(function () {
  "use strict";
  var A = FB2.adm, AN = FB2.anomaly, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, state = "open", chap = null, type = null, sel = null, selItem = null;
  if (S["case"] === "reviewed") state = "reviewed";

  FB2.screen({
    id: "anomalies", part: "more", tab: "anomalies", tabs: A.tabs(), title: "Anomalías", icon: "alert",
    sub: "Lo que el sistema encontró y alguien tiene que mirar: una diferencia con la realidad o algo que no pudo hacer solo.",
    cases: [["many", "Un día con muchas"], ["reviewed", "Viendo las revisadas"], ["own", "Un envío hecho por vos"], ["applyfail", "Aceptada que no se pudo aplicar"], ["empty", "No hay nada para revisar"]],
    dots: function () {
      return [{ head: "Estado" }].concat([["open", "Abiertas", "A"], ["reviewed", "Revisadas", "R"], ["closed", "Cerradas", "C"]].map(function (s) { return { label: s[1], icon: state === s[0] ? "checkmark" : "circle", key: s[2], act: function () { setState(s[0]); } }; }))
        .concat([{ sep: true }, { label: "Tipo…", icon: "filter", key: "T", act: function () { typeMenu(FB2.$(".an-type")); } }, { label: "Todos los tipos", icon: "dismiss-circle", key: "O", disabled: !type && !chap, act: function () { chap = type = null; draw(); } }]);
    },
    onKey: onKey,
    render: function (f) {
      F = f;
      if (!A.can("Revisar las anomalías")) { f.page.classList.add("noscroll"); FB2.noPermission(f.page, { perm: "Revisar las anomalías", what: "ver las anomalías" }); return; }
      build();
    }
  });

  function build() {
    F.page.classList.add("noscroll");
    F.page.innerHTML = '<div class="an' + (FB2.offline() ? " net-gray" : "") + '"><section class="card an-list"><div class="an-filters"><div class="bb-seg" role="radiogroup" aria-label="Estado"></div><button class="pr-chip an-type">' + icon("filter", "ic-16") + '<span class="an-tl">Todos los tipos</span>' + icon("chevron-down", "ic-16") + '</button></div><div class="an-sum"></div><div class="an-rows scroll-thin" data-list></div>' +
      '<div class="coach an-coach">' + icon("lightbulb") + "<b>¿Qué hago con una anomalía?</b><p>Mirala, resolvela si hace falta (desde acá o desde lo que la causó) y marcala revisada, con una nota si querés. Muchas se cierran solas cuando deja de pasar lo que las abrió.</p></div></section>" +
      '<section class="card an-detail"><div class="an-db scroll-thin"></div><footer class="an-foot"></footer></section></div>';
    FB2.iconize(F.page);
    F.page.querySelector(".an-type").onclick = function (e) { typeMenu(e.currentTarget); };
    draw();
  }
  function list() {
    return A.ANOMALIES.filter(function (a) { return a.state === state && (!type || a.type === type) && (!chap || A.chapterOf(a.type)[0] === chap); }).sort(function (x, y) { return y.sort - x.sort; });
  }
  function setState(s) { state = s; sel = null; draw(); }
  function draw() {
    var seg = F.page.querySelector(".an-filters .bb-seg"), n = function (s) { return A.ANOMALIES.filter(function (a) { return a.state === s; }).length; };
    seg.innerHTML = [["open", "Abiertas"], ["reviewed", "Revisadas"], ["closed", "Cerradas"]].map(function (s) { return '<button role="radio" data-s="' + s[0] + '" aria-checked="' + (state === s[0]) + '">' + s[1] + ' <span class="an-n">' + n(s[0]) + "</span></button>"; }).join("");
    FB2.$$("[data-s]", seg).forEach(function (b) { b.onclick = function () { setState(b.dataset.s); }; });
    var tb = F.page.querySelector(".an-type"); tb.querySelector(".an-tl").textContent = type || chap || "Todos los tipos"; tb.setAttribute("aria-pressed", !!(type || chap));
    var ls = list(), rows = F.page.querySelector(".an-rows");
    F.page.querySelector(".an-sum").innerHTML = ls.length ? "<b>" + ls.length + " " + { open: "abiertas", reviewed: "revisadas", closed: "cerradas" }[state] + "</b> · de la más nueva a la más vieja" : "";
    if (!sel || ls.indexOf(sel) < 0) sel = ls[0] || null;
    if (!ls.length) {
      rows.innerHTML = '<div class="empty"><div class="art">' + icon(state === "open" && !type && !chap ? "checkmark-circle" : "filter") + "</div><h3>" + (state === "open" && !type && !chap ? "No hay nada para revisar" : "Nada con ese filtro") + "</h3><p>" +
        (state === "open" && !type && !chap ? "Cuando el sistema encuentre algo que alguien tiene que mirar, aparece acá y en el número del menú." : "Probá con otro estado o con todos los tipos.") + "</p></div>";
      FB2.iconize(rows);
    } else {
      rows.innerHTML = ls.map(function (a) {
        var ch = A.chapterOf(a.type);
        return '<div class="row an-row' + (a === sel ? " sel" : "") + '" data-row data-a="' + a.id + '"><span class="an-ic">' + icon(ch[1]) + '</span><div class="an-rt"><b>' + esc(a.type) + '</b><span class="hint">' + esc(a.what) + '</span></div><div class="an-rw"><span class="hint">' + esc(a.when) + "</span>" +
          (a.shipment && AN.left(a) ? '<span class="tag warn">' + AN.left(a) + " por decidir</span>" : a.note ? '<span class="tag">' + icon("note") + "Con nota</span>" : "") + "</div></div>";
      }).join("");
      FB2.iconize(rows);
      FB2.$$(".an-row", rows).forEach(function (r) { r.onclick = function () { choose(r.dataset.a); }; });
    }
    drawDetail();
  }
  function choose(id) { sel = A.ANOMALIES.filter(function (a) { return a.id === id; })[0]; selItem = null; FB2.$$(".an-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.a === id); }); drawDetail(); }
  function drawDetail() {
    var box = F.page.querySelector(".an-db"), foot = F.page.querySelector(".an-foot");
    if (!sel) {
      box.innerHTML = '<div class="empty" style="margin-top:40px"><div class="art">' + icon("alert") + '</div><h3>Elegí una anomalía</h3><p>Su detalle se ve acá: qué pasó, cuándo, lo que la causó y lo que se puede hacer.</p></div>' +
        '<div class="coach">' + icon("keyboard") + '<b>Con el teclado</b><ul><li><span class="kbd">↑</span> <span class="kbd">↓</span> recorren y el detalle las sigue</li><li><span class="kbd">Alt</span> + <span class="kbd">M</span> la marca revisada</li><li><span class="kbd">Alt</span> + <span class="kbd">.</span> los filtros</li></ul></div>';
      foot.innerHTML = ""; FB2.iconize(box); return;
    }
    if (sel.shipment && !selItem) { var p = sel.shipment.items.filter(function (i) { return !i.state || i.state === "failed"; })[0]; selItem = p ? p.id : null; }
    box.innerHTML = AN.html(sel, selItem);
    FB2.iconize(box);
    var o = { redraw: function () { var keep = sel; draw(); if (A.ANOMALIES.indexOf(keep) >= 0 && list().indexOf(keep) < 0) FB2.toast("Pasó a «" + AN.STATE[keep.state][0] + "»: está en ese filtro.", { kind: "info", ms: 2600 }); }, selectItem: function (id) { selItem = id; drawDetail(); } };
    AN.wire(box, sel, o);
    foot.innerHTML = AN.actions(sel); FB2.iconize(foot);
    foot.hidden = !foot.innerHTML;
    AN.wireActions(foot, sel, o);
  }
  function typeMenu(anchor) {
    FB2.menu(anchor, [{ head: "Primero, el capítulo" }, { label: "Todos los tipos", icon: !chap && !type ? "checkmark" : "circle", act: function () { chap = type = null; draw(); } }].concat(A.CHAPTERS.map(function (c) {
      return { label: c[0] + "  (" + c[2].length + ")", icon: chap === c[0] ? "checkmark" : c[1], act: function () {
        FB2.menu(anchor, [{ head: c[0] + ": el tipo" }, { label: "Todos los de " + c[0], icon: "text-bullet-list-square", act: function () { chap = c[0]; type = null; draw(); } }].concat(c[2].map(function (t) { return { label: t, icon: type === t ? "checkmark" : "circle", act: function () { chap = null; type = t; draw(); } }; })), { alignLeft: true });
      } };
    })), { alignLeft: true });
  }
  function onKey(e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return false;
    if (/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return false;
    var m = FB2.marked();
    if (m && m.classList.contains("an-item")) {
      var its = FB2.$$(".an-item"), i = its.indexOf(m) + (e.key === "ArrowDown" ? 1 : -1);
      if (i >= 0 && i < its.length) { selItem = its[i].dataset.item; drawDetail(); FB2.setMark(FB2.$('.an-item[data-item="' + selItem + '"]')); }
      return true;
    }
    var ls = list(); if (!ls.length) return true;
    var k = ls.indexOf(sel) + (e.key === "ArrowDown" ? 1 : -1); k = Math.max(0, Math.min(ls.length - 1, k));
    choose(ls[k].id); var r = FB2.$('.an-row[data-a="' + ls[k].id + '"]'); FB2.setMark(r); return true;
  }
})();
