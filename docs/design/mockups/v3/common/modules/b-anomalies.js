/* anomalies · Más → Administración → Anomalías (06 · pantalla 2; 15 · pantalla 10).
   Las bandejas apiladas de un escritorio: «Para revisar» (las abiertas), «Revisadas» y «Cerradas solas». Cada
   anomalía es un parte de papel con el tipo sellado en rojo. El que se elige queda en la tablilla, con lo que
   pasó escrito a máquina y, abajo, el sello «Revisada»: se apoya, se escribe una nota si se quiere, y el parte
   pasa a la otra bandeja. «Hecho sin conexión» no se sella: es un sobre que llegó tarde con sus papeles adentro,
   y cada papel se acepta o se rechaza con su sello verde o rojo (el sobre entero, del otro lado del sobre). */
(function () {
  "use strict";
  var V3 = window.V3, VB = window.VB, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, S = V3.S, PH = V3.device === "phone";
  var C = S["case"];
  var TRAYS = [["open", "Para revisar"], ["reviewed", "Revisadas"], ["closed", "Cerradas solas"]];
  var st = { tray: C === "reviewed" ? "reviewed" : "open", chapter: null, type: null, sel: null };
  var main, own = C === "own";

  V3.screen({
    id: "anomalies", drawer: "administration", room: "more", title: "Anomalías", perm: "Revisar las anomalías", needsNet: true,
    cases: [["offline-sent", "«Hecho sin conexión» abierto"], ["own", "Un envío tuyo: no lo decidís vos"], ["detail", "Una abierta en la tablilla"], ["mark", "Marcando una como revisada"], ["reviewed", "La bandeja de las revisadas"], ["empty", "Nada para revisar"]],
    render: function (m) {
      main = m; m.classList.add("b-admin", "b-anom");
      m.appendChild(VB.shelf("anomalies"));
      var desk = h('<div class="b-desk"><section class="b-trays-col"><div class="b-trays" role="radiogroup" aria-label="Las bandejas"></div><div class="b-filter" id="flt"></div><div class="b-slips-wrap" id="slipsWrap"></div></section>' +
        (PH ? "" : '<section class="b-clip" id="clip"></section>') + "</div>");
      m.appendChild(desk);
      var cj = V3.cajon([
        { title: "Qué bandeja", items: TRAYS.map(function (t) { return { label: t[1], icon: t[0] === "open" ? "warning" : t[0] === "reviewed" ? "check" : "box", onClick: function () { setTray(t[0]); } }; }) },
        { title: "De qué capítulo (después, el tipo)", items: [{ label: "Todos los tipos", icon: "list", onClick: function () { st.chapter = null; st.type = null; draw(); } }].concat(VB.CHAPTERS.map(function (c) {
          return { label: c[0], icon: c[1], sub: c[2].length + " tipos", onClick: function () { pickType(c); } };
        })) }
      ]);
      $(".b-trays-col", desk).appendChild(cj);
      draw();
      var first = list()[0];
      if (C === "offline-sent" || C === "own") open("a1");
      else if (C === "detail" || C === "mark") open("a4");
      else if (!PH && first) open(first.id);
      if (C === "mark") setTimeout(function () { markSheet(get("a4")); }, 350);
      if (PH && (C === "offline-sent" || C === "own" || C === "detail")) { /* el celular lo abre en la hoja */ }
      if (!PH) document.addEventListener("keydown", keys, true);
    }
  });

  function get(id) { return VB.ANOMALIES.filter(function (a) { return a.id === id; })[0]; }
  function list() {
    return VB.ANOMALIES.filter(function (a) {
      if (a.state !== st.tray) return false;
      if (st.type) return a.type === st.type;
      if (st.chapter) return st.chapter[2].indexOf(a.type) >= 0;
      return true;
    });
  }
  function count(t) { return VB.ANOMALIES.filter(function (a) { return a.state === t; }).length; }
  function setTray(t) { st.tray = t; st.sel = null; draw(); var f = list()[0]; if (!PH) { if (f) open(f.id); else clipEmpty(); } }

  /* ---------------- Las bandejas y los partes ---------------- */
  function draw() {
    var trays = $(".b-trays", main);
    trays.innerHTML = TRAYS.map(function (t, i) {
      var n = count(t[0]), on = st.tray === t[0];
      return '<button class="b-tray t-' + t[0] + (on ? " is-out" : "") + '" role="radio" aria-checked="' + on + '" data-tray="' + t[0] + '" style="--z:' + (3 - i) + '">' +
        '<span class="b-tray-front"><span class="b-tray-label">' + esc(t[1]) + "</span></span>" + (n ? '<span class="badge' + (t[0] === "open" ? "" : " soft") + '">' + n + "</span>" : "") + "</button>";
    }).join("");
    $$("[data-tray]", trays).forEach(function (b) { b.onclick = function () { setTray(b.getAttribute("data-tray")); }; });
    var flt = $("#flt", main);
    var lab = st.type ? st.type : st.chapter ? st.chapter[0] : "";
    flt.innerHTML = lab ? '<button class="chip" data-unf>Solo: ' + esc(lab) + " " + icon("x") + "</button>" : "";
    if (lab) $("[data-unf]", flt).onclick = function () { st.chapter = null; st.type = null; draw(); };
    var wrap = $("#slipsWrap", main);
    var box = h('<div class="b-slips" role="list"></div>');
    wrap.innerHTML = ""; wrap.appendChild(box);
    var L = list();
    if (!L.length) {
      box.innerHTML = '<div class="b-empty-tray">' + VB.art.tray() + '<b class="hand">' + (st.type || st.chapter ? "Nada de ese tipo acá" : st.tray === "open" ? "No hay nada para revisar" : st.tray === "reviewed" ? "Ninguna revisada" : "Ninguna cerrada sola") + "</b><span>" +
        (st.type || st.chapter ? "Sacá el filtro para ver todo." : st.tray === "open" ? "Cuando el sistema encuentre algo raro, cae en esta bandeja." : "Las que se marquen revisadas pasan a esta bandeja.") + "</span></div>";
      return;
    }
    L.forEach(function (a, i) {
      var ch = VB.chapterOf(a.type);
      var el = h('<button class="b-slip' + (a.shipment ? " is-envelope" : "") + (st.sel === a.id ? " is-sel" : "") + '" role="listitem" data-a="' + a.id + '" style="--r:' + ((i % 3) - 1) * 0.5 + 'deg">' +
        '<span class="b-slip-top"><span class="b-rubber">' + esc(a.type) + '</span><span class="b-when">' + esc(a.when) + "</span></span>" +
        '<span class="b-slip-what">' + (ch ? '<span class="b-ch">' + icon(ch[1]) + "</span>" : "") + "<span>" + esc(a.what) + "</span></span>" +
        (a.state === "reviewed" ? '<span class="b-mini-stamp">REVISADA</span>' : a.state === "closed" ? '<span class="b-mini-stamp gray">CERRADA</span>' : "") + "</button>");
      el.onclick = function () { open(a.id); };
      box.appendChild(el);
    });
    V3.markList(box, ".b-slip", { onEnter: function (el) { open(el.getAttribute("data-a"), true); } });
  }
  function pickType(c) {
    var s = V3.sheet({ title: c[0] + ": ¿qué tipo?", width: 520, foot: false,
      body: '<div class="b-type-pick">' + '<button class="stamp" data-t="">' + icon("list") + "Todos los de " + esc(c[0]) + "</button>" + c[2].map(function (t) {
        var n = VB.ANOMALIES.filter(function (a) { return a.type === t; }).length;
        return '<button class="stamp" data-t="' + esc(t) + '">' + esc(t) + (n ? ' <span class="badge soft">' + n + "</span>" : "") + "</button>";
      }).join("") + "</div>" });
    $$("[data-t]", s.el).forEach(function (b, i) { b.onclick = function () { st.chapter = c; st.type = b.getAttribute("data-t") || null; s.close(); draw(); }; if (i === 0 && !PH) setTimeout(function () { b.focus(); }, 80); });
  }

  /* ---------------- La tablilla: lo que pasó ---------------- */
  function clipEmpty() { var c = $("#clip", main); if (c) c.innerHTML = '<div class="b-clip-board"><span class="b-clip-metal"></span><div class="b-clip-paper empty"><span class="hand">Elegí un parte de la bandeja</span></div></div>'; }
  function open(id, viaKeys) {
    var a = get(id); if (!a) return;
    st.sel = id;
    $$(".b-slip", main).forEach(function (s) { s.classList.toggle("is-sel", s.getAttribute("data-a") === id); });
    var paper = h('<div class="b-clip-paper anim-drop"></div>');
    fill(paper, a);
    if (PH) {
      var s = V3.sheet({ title: a.type, cls: "b-anom-sheet", body: paper, foot: footFor(a) });
      wireFoot(s.foot, a, s);
      wirePaper(paper, a, s);
      return;
    }
    var c = $("#clip", main);
    c.innerHTML = '<div class="b-clip-board"><span class="b-clip-metal"></span></div>';
    $(".b-clip-board", c).appendChild(paper);
    var f = h('<div class="b-clip-foot"></div>'); f.innerHTML = footFor(a); paper.appendChild(f);
    wireFoot(f, a, null);
    wirePaper(paper, a, null, viaKeys);
  }
  function fill(paper, a) {
    var ch = VB.chapterOf(a.type);
    var html = '<header class="b-ph"><span class="b-rubber big">' + esc(a.type) + "</span><span class=\"b-when\">" + (ch ? icon(ch[1]) + esc(ch[0]) + " · " : "") + esc(a.when) + "</span></header>";
    if (a.shipment) { paper.classList.add("is-shipment"); paper.innerHTML = html + shipmentHtml(a); return; }
    html += '<p class="b-what-big">' + esc(a.what) + "</p>";
    if (a.facts) html += '<dl class="b-typed">' + a.facts.map(function (f) { return "<dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd>"; }).join("") + "</dl>";
    if (a.rows) html += '<div class="b-rows-skip"><div class="b-rs-head">Las filas que se saltearon, con lo que traían</div>' + a.rows.map(function (r) {
      return '<div class="b-rs"><span class="c">' + esc(r[0] || "—") + "</span><span>" + esc(r[1]) + '</span><span class="p">' + (V3.can("Ver costos") ? esc(r[2] || "—") : "") + '</span><span class="why">' + esc(r[3]) + "</span></div>";
    }).join("") + '<div class="b-rs-more">y ' + a.rowsMore + " filas más</div></div>";
    if (a.cause || a.resolve) html += '<div class="b-acts">' + (a.cause ? '<button class="b-hangtag" data-go="' + a.cause[1] + '"><span class="hole"></span><b>' + esc(a.cause[0]) + "</b>" + icon("next") + "</button>" : "") +
      (a.resolve && a.state === "open" && V3.can(a.resolve[2]) ? '<button class="btn" data-resolve>' + icon(a.resolve[1]) + esc(a.resolve[0]) + "</button>" : "") + "</div>";
    if (a.closes && a.state === "open") html += '<p class="b-closes">' + icon("info") + esc(a.closes) + "</p>";
    if (a.state === "reviewed") html += '<div class="b-imprint"><span class="b-stamp-ink">REVISADA</span><span><b>' + esc(a.note[0]) + "</b>, " + esc(a.note[1]) + (a.note[2] ? '<em>«' + esc(a.note[2]) + "»</em>" : "") + "</span></div>";
    if (a.state === "closed") html += '<div class="b-imprint gray"><span class="b-stamp-ink">CERRADA SOLA</span><span>' + esc(a.closedWhy) + "</span></div>";
    paper.innerHTML = html;
  }
  function footFor(a) {
    if (a.shipment) return '<p class="muted small b-foot-note">' + icon("info") + (PH ? "No se marca revisada: se decide cada cosa." : "«Hecho sin conexión» no se marca revisada: se acepta o se rechaza cada cosa, o el envío entero. Una decisión no se deshace.") + "</p>";
    if (a.state === "open") return '<button class="btn main lg b-stamp-btn" data-key="M" data-mark><span class="b-stamp-handle"></span>' + icon("check") + "Marcar revisada</button>";
    if (a.state === "reviewed") return '<button class="btn" data-reopen>' + icon("undo") + "Volver a abrir</button>";
    return "";
  }
  function wireFoot(f, a, s) {
    if (!f) return;
    var mk = $("[data-mark]", f); if (mk) mk.onclick = function () { markSheet(a, s); };
    var ro = $("[data-reopen]", f); if (ro) ro.onclick = function () {
      a.state = "open"; a.note = null; if (s) s.close();
      st.tray = "open"; draw(); if (!PH) open(a.id);
      V3.note("«" + esc(a.type) + "» volvió a la bandeja «Para revisar».");
    };
  }
  function wirePaper(paper, a, s, viaKeys) {
    var rs = $("[data-resolve]", paper); if (rs) rs.onclick = function () { resolve(a, rs); };
    if (a.shipment) wireShipment(paper, a, s, viaKeys);
  }

  /* El sello «Revisada»: una hoja corta con la nota y «Listo» (R9.11) */
  function markSheet(a, parent) {
    var s = V3.sheet({ title: "Marcar revisada", width: 480, cls: "b-mark-sheet",
      body: '<p class="muted">' + esc(a.type) + ": " + esc(a.what) + '</p><label class="field"><textarea rows="3" maxlength="500" placeholder="Una nota, si querés: qué miraste o qué hiciste" data-autofocus></textarea></label>',
      foot: '<button class="btn main" data-ok>' + icon("check") + "Listo</button>" });
    $("[data-ok]", s.el).onclick = function () {
      var note = $("textarea", s.el).value.trim();
      s.close(); if (parent) parent.close();
      var slip = $('.b-slip[data-a="' + a.id + '"]', main);
      var paper = PH ? null : $(".b-clip-paper", main);
      if (paper) { var ink = h('<span class="b-stamp-fall">REVISADA</span>'); paper.appendChild(ink); }
      if (slip) { setTimeout(function () { slip.classList.add("anim-into-drawer"); }, 380); }
      setTimeout(function () {
        a.state = "reviewed"; a.note = [V3.me().name, "hoy 11:58", note];
        draw();
        var nx = list()[0]; if (!PH) { if (nx) open(nx.id); else clipEmpty(); }
        V3.note("Pasó a «Revisadas»" + (note ? ", con tu nota." : ".") + " Si hace falta, se vuelve a abrir desde ahí.");
      }, PH ? 250 : 800);
    };
  }
  function resolve(a, btn) {
    if (a.resolve[0] === "Hay N") {
      var s = V3.sheet({ title: "Hay N", width: 460, body: '<p class="muted">Tornillo autoperforante 8 × 1" punta mecha. Contalo y escribí cuántos hay ahora.</p>' + VB.numCtl({ id: "hayn", name: "Hay", type: "number", value: 120, min: 0, max: 100000, unit: "un." }),
        foot: '<button class="btn" data-x>Cancelar</button><button class="btn main" data-ok>' + icon("box") + "Ajustar stock</button>" });
      $("[data-x]", s.el).onclick = function () { s.close(); };
      $("[data-ok]", s.el).onclick = function (e) { V3.busy(e.currentTarget, 900, "Ajustando el stock…").then(function () { s.close(); a.state = "closed"; a.closedWhy = "Se cerró sola hoy, cuando el producto tuvo stock cargado."; draw(); var nx = list()[0]; if (!PH && nx) open(nx.id); V3.note("Hay 120 un. La anomalía se cerró sola."); }); };
      return;
    }
    if (a.resolve[0] === "Emitir con la fecha de hoy") {
      var s2 = V3.sheet({ title: "¿Emitir con la fecha de hoy?", width: 500, body: "<p>La factura B de la venta del 2/12 sale con la fecha de hoy, 8/12, porque ARCA ya no acepta la del 2/12. El total y los renglones no cambian.</p>",
        foot: '<button class="btn" data-x>Cancelar</button><button class="btn main" data-ok>' + icon("voucher") + "Emitir con la fecha de hoy</button>" });
      $("[data-x]", s2.el).onclick = function () { s2.close(); };
      $("[data-ok]", s2.el).onclick = function (e) { V3.busy(e.currentTarget, 1500, "Emitiendo con ARCA…").then(function () { s2.close(); a.state = "closed"; a.closedWhy = "Se cerró sola hoy, cuando la factura se emitió con la fecha del día."; draw(); var nx = list()[0]; if (!PH && nx) open(nx.id); V3.note("Se emitió la factura B 0003-00012398. La anomalía se cerró sola."); }); };
      return;
    }
    V3.go("customer");
  }

  /* ---------------- «Hecho sin conexión»: el sobre que llegó tarde (R9.9; 15 · R11) ---------------- */
  function shipmentHtml(a) {
    var sh = a.shipment;
    return '<div class="b-env-head" id="envHead"></div>' +
      '<div class="b-things" id="things">' + sh.items.map(function (it) { return thingHtml(it); }).join("") + "</div>";
  }
  function thingHtml(it) {
    var dec = it.state;
    return '<div class="b-thing' + (dec ? " is-" + dec : "") + '" data-th="' + it.id + '">' +
      '<div class="b-th-top"><span class="b-th-ico">' + icon(it.icon) + '</span><div class="b-th-what"><b>' + esc(it.what) + "</b><small>" + esc(it.detail) + "</small></div><span class=\"b-when\">" + esc(it.at) + (it.unconfirmed ? '<span class="tag gray sm-tag">hora no confirmada</span>' : "") + "</span></div>" +
      '<p class="b-th-why">' + icon("warning") + esc(it.why) + "</p>" +
      (it.sides ? '<div class="b-sides">' + it.sides.map(function (sd, i) { return '<div class="b-carbon' + (i ? " other" : "") + '"><small>' + esc(sd[0]) + "</small><b>" + esc(sd[2]) + "</b><span>" + esc(sd[1]) + "</span></div>"; }).join('<span class="b-vs">chocó con</span>') + "</div>" : "") +
      (dec ? '<div class="b-imprint ' + (dec === "accepted" ? "green" : "red") + '"><span class="b-stamp-ink">' + (dec === "accepted" ? "ACEPTADA" : "RECHAZADA") + "</span><span>" + esc(dec === "accepted" ? it.accept : it.reject) + "</span></div>" :
        own ? '<p class="b-own">' + icon("lock") + "Lo hiciste vos: lo decide otra persona con «Revisar las anomalías».</p>" :
        '<div class="b-th-acts"><button class="stamp green big" data-acc>' + icon("check") + 'Aceptar</button><button class="stamp red big" data-rej>' + icon("x") + "Rechazar</button></div>") + "</div>";
  }
  function wireShipment(paper, a, s, viaKeys) {
    var sh = a.shipment;
    var front = '<span class="b-env-art">' + VB.art.letter() + '</span><div class="b-env-facts"><b>' + esc(sh.device) + "</b><span>" + esc(sh.person) + "</span><small>Hecho: " + esc(sh.made) + " · Llegó: " + esc(sh.arrived) + "</small></div>";
    var undecided = sh.items.filter(function (x) { return !x.state; });
    var acts = own || !undecided.length ? [] : [
      { label: "Aceptar todo el envío", icon: "check", tone: "green", onClick: function () { sh.items.forEach(function (x) { if (!x.state) x.state = "accepted"; }); redrawShipment(paper, a, s); V3.note("Se aceptó todo lo que quedaba del envío."); } },
      { label: "Rechazar todo el envío", icon: "x", tone: "red", onClick: function () { rejectSheet(a, null, function () { sh.items.forEach(function (x) { if (!x.state) x.state = "rejected"; }); redrawShipment(paper, a, s); }); } }];
    var head = V3.flipRow(front, acts, { cls: "b-env", backTitle: "El envío entero" });
    $("#envHead", paper).appendChild(head);
    var things = $("#things", paper);
    $$(".b-thing", things).forEach(function (el) {
      var it = sh.items.filter(function (x) { return x.id === el.getAttribute("data-th"); })[0];
      var ac = $("[data-acc]", el), rj = $("[data-rej]", el);
      if (ac) ac.onclick = function () { decide(paper, a, s, it, "accepted"); };
      if (rj) rj.onclick = function () { rejectSheet(a, it, function () { decide(paper, a, s, it, "rejected"); }); };
    });
    if (!PH && !own) {
      keyOn($(".b-thing:not(.is-accepted):not(.is-rejected)", things));
      V3.markList(things, ".b-thing", { onMark: keyOn });
      if (viaKeys) V3.mark($(".b-thing", things));
    }
  }
  /* Alt + A y Alt + R valen para la cosa elegida */
  function keyOn(el) {
    $$("[data-acc], [data-rej]", main).forEach(function (b) { b.removeAttribute("data-key"); var k = $(".key-chip", b); if (k) k.remove(); });
    if (!el) return;
    var ac = $("[data-acc]", el), rj = $("[data-rej]", el);
    if (ac) ac.setAttribute("data-key", "A"); if (rj) rj.setAttribute("data-key", "R");
  }
  function rejectSheet(a, it, ok) {
    var s = V3.sheet({ title: it ? "¿Rechazar?" : "¿Rechazar todo el envío?", width: 500, cls: "b-rej-sheet",
      body: "<p><b>" + esc(it ? it.what : "Las " + a.shipment.items.filter(function (x) { return !x.state; }).length + " cosas que quedan del envío") + "</b></p>" +
        '<div class="alert amber">' + icon("info") + "<span>" + esc(it ? it.reject : "Cada cosa queda sin efecto, con lo que dice su papel.") + "</span></div>" + '<p class="muted small">Una decisión no se deshace.</p>',
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn danger" data-ok>' + icon("x") + (it ? "Rechazar " + esc(it.what.split(",")[0].split(" de ")[0].toLowerCase()) : "Rechazar todo el envío") + "</button>" });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function () { s.close(); ok(); };
  }
  function decide(paper, a, s, it, how) {
    it.state = how;
    var el = $('[data-th="' + it.id + '"]', paper);
    if (el) { var ink = h('<span class="b-stamp-fall ' + (how === "accepted" ? "green" : "red") + '">' + (how === "accepted" ? "ACEPTADA" : "RECHAZADA") + "</span>"); el.appendChild(ink); }
    setTimeout(function () { redrawShipment(paper, a, s); }, 520);
  }
  function redrawShipment(paper, a, s) {
    var left = a.shipment.items.filter(function (x) { return !x.state; }).length;
    if (!left) {
      a.state = "closed"; a.closedWhy = "Se cerró sola hoy, cuando todo el envío quedó decidido.";
      V3.note("Todo el envío quedó decidido: la anomalía se cerró sola.");
      draw();
    }
    var foot = $(".b-clip-foot", paper); var footHtml = foot ? foot.outerHTML : "";
    fill(paper, a);
    if (a.state === "closed") { paper.classList.remove("is-shipment"); paper.innerHTML += '<div class="b-imprint gray"><span class="b-stamp-ink">CERRADA SOLA</span><span>' + esc(a.closedWhy) + "</span></div>"; return; }
    wireShipment(paper, a, s);
    if (footHtml) paper.insertAdjacentHTML("beforeend", footHtml);
  }

  /* Alt + M marca la elegida; Esc vuelve de las cosas del envío a la bandeja */
  function keys(e) {
    if (V3.hasLayer()) return;
    if (e.key === "Escape" && $(".b-thing.is-marked", main)) { e.preventDefault(); e.stopPropagation(); V3.mark(null); var sel = st.sel; draw(); V3.mark($('.b-slip[data-a="' + sel + '"]', main)); }
    if (e.altKey && (e.code === "KeyM" || e.key === "m" || e.key === "M")) {
      var mk = $(".b-slip.is-marked", main); if (mk && mk.getAttribute("data-a") !== st.sel) open(mk.getAttribute("data-a"));
    }
  }
})();
