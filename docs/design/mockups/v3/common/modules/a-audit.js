/* audit-log · Más → Usuarios → Quién hizo qué (05 · pantalla 1)
   El libro de actas del local, abierto sobre el mostrador: cada acción es un renglón escrito, con el sello de su tipo
   en el margen (rojo lo que borra o saca, ámbar los intentos rechazados). Dos páginas de diez renglones: veinte por
   vez en la computadora; diez en el celular. Se pasa de página tirando de la esquina.
   Arriba, tres contadores de mano (los que se aprietan para contar gente): cuántas acciones, cuántos rechazos y
   cuánto borró o sacó; apretar uno filtra. La tira del día, una cinta de papel con una raya por acción, abre la cinta
   (la pianola). Los filtros son etiquetas colgadas del libro. «Actualizar solo» es una llave de luz con su medidor.
   Al lado, la ficha de la acción marcada, siempre abierta (computadora); en el celular, al tocar un renglón.
   Con data-screen="audit-tape", abre la cinta encima apenas carga. */
(function () {
  "use strict";
  var V3 = window.V3, A = window.V3A, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, D = A.D;
  var C = V3.S["case"], TAPE = document.body.getAttribute("data-screen") === "audit-tape";
  var PER = D ? 20 : 10;
  var F = { by: null, to: null, date: "today", type: null, group: null, sum: null };
  var st = { page: 1, sel: null, auto: D, fresh: [], newer: 0 };
  var main, live = A.ACTIONS.slice();
  if (C === "empty") F.by = "hb";
  if (C === "page3") st.page = 3;

  V3.screen({
    id: TAPE ? "audit-tape" : "audit-log", drawer: "users", title: TAPE ? "La cinta" : "Quién hizo qué", perm: "Ver quién hizo qué", needsNet: true,
    cases: TAPE ? [["play", "Reproduciendo el día"], ["iso", "Aislando a Marcos"]] : [["page3", "En la página 3, con «3 nuevas»"], ["filtered", "Filtrado: rechazos de hoy"], ["empty", "Nada coincide"], ["detail", "Celular: el detalle abierto"], ["too-many", "Un día con más de 2.000 acciones"]],
    render: function (m) {
      main = m; m.classList.add("a-audit");
      if (C === "filtered") F.sum = "warn";
      var head = h('<div class="aa-head"></div>'); head.appendChild(A.shelf("users", "audit-log"));
      head.appendChild(h('<div class="aa-tally" data-tally></div>'));
      if (D) head.appendChild(h('<div class="aa-auto" data-autobox></div>'));
      m.appendChild(head);
      if (D) m.appendChild(h('<button class="aa-strip" data-strip data-key="C" title="Abrir la cinta del día"><span class="aa-strip-paper" data-strippaper></span><span class="aa-strip-lbl">' + icon("a-play") + "La cinta del día</span></button>"));
      else m.appendChild(h('<div class="aa-phrow"><button class="btn" data-strip>' + icon("a-play") + 'Ver el día</button><span class="aa-kb" data-phkb></span></div>'));
      m.appendChild(h('<div class="aa-tags" data-tags></div>'));
      m.appendChild(h('<div class="aa-body"><section class="aa-book" data-book></section>' + (D ? '<aside class="aa-ficha" data-ficha></aside>' : "") + "</div>"));
      if (!D) m.appendChild(V3.cajon([{ title: "Esta pantalla", items: [{ label: "Actualizar solo", icon: "refresh", sub: "Ahora: apagado", letter: "U", onClick: function () { toggleAuto(); } }, { label: "Sacar los filtros", icon: "x", letter: "S", onClick: clearF }] }]));
      $("[data-strip]", m).onclick = function () { openTape(null); };
      draw();
      if (D) V3.markList($("[data-book]", m), ".aa-line", { onMark: function (el) { st.sel = el.getAttribute("data-a"); drawFicha(); } });
      if (C === "page3") setTimeout(arrive, 400);
      else setTimeout(arrive, 6000);
      if (C === "detail" && !D) setTimeout(function () { var l = $(".aa-line", m); if (l) l.click(); }, 300);
      if (TAPE) setTimeout(function () { openTape(null, C === "play", C === "iso"); }, 150);
    }
  });

  /* ---------------- Qué se ve, con los filtros (R4.5, R4.9) ---------------- */
  function base() {
    var L = live;
    if (F.date === "yesterday") L = A.ACTIONS.slice(12).map(function (a) { return Object.assign({}, a, { id: "y" + a.id, day: "7/12" }); });
    else if (F.date === "week" || F.date === "month") L = live.concat(A.ACTIONS.slice(12).map(function (a) { return Object.assign({}, a, { id: "y" + a.id, day: "7/12" }); }));
    return L;
  }
  function list() {
    return base().filter(function (a) {
      if (F.by && a.who !== F.by) return false;
      if (F.to && a.to !== F.to) return false;
      if (F.group && a.group !== F.group) return false;
      if (F.type && a.type !== F.type) return false;
      if (F.sum && a.tone !== F.sum) return false;
      return true;
    });
  }
  function dateName() { return { today: "Hoy", yesterday: "Ayer", week: "Esta semana", month: "Este mes", range: "Del 1/12 al 8/12" }[F.date]; }
  function anyF() { return F.by || F.to || F.type || F.group || F.sum || F.date !== "today"; }

  function draw() { drawTally(); drawAuto(); drawStrip(); drawTags(); drawBook(); drawFicha(); }

  /* Los tres contadores de mano */
  function drawTally() {
    var L = base(), all = L.length, warn = L.filter(function (a) { return a.tone === "warn"; }).length, bad = L.filter(function (a) { return a.tone === "bad"; }).length;
    function counter(k, n, lbl) {
      var digits = ("000" + n).slice(-3).split("").map(function (d) { return "<i>" + d + "</i>"; }).join("");
      return '<button class="aa-click ' + k + (F.sum === k || (k === "all" && !F.sum) ? " on" : "") + '" data-sum="' + k + '"' + (D ? ' data-key="' + { all: "T", warn: "E", bad: "B" }[k] + '"' : "") + '><span class="aa-click-btn"></span><span class="aa-click-body"><span class="aa-digits">' + digits + "</span><small>" + lbl + "</small></span></button>";
    }
    var box = $("[data-tally]", main);
    box.innerHTML = counter("all", all, "acciones · " + dateName().toLowerCase()) + counter("warn", warn, "rechazos") + counter("bad", bad, "borró o sacó");
    $$("[data-sum]", box).forEach(function (b) { b.onclick = function () { var k = b.getAttribute("data-sum"); F.sum = k === "all" ? null : (F.sum === k ? null : k); if (k !== "all") { F.type = null; F.group = null; } st.page = 1; b.classList.add("anim-pop"); draw(); }; });
  }
  /* «Actualizar solo»: la llave de luz con su medidor (R4.6, R4.12) */
  function drawAuto() {
    var show = F.date === "today" || F.date === "week" || F.date === "month";
    var kb = st.auto && V3.online() ? "0,4" : "0";
    var box = $("[data-autobox]", main);
    if (box) {
      box.innerHTML = show ? '<button class="switch aa-sw" data-auto data-key="U" aria-pressed="' + st.auto + '" title="Actualizar solo" aria-label="Actualizar solo"><span class="plate"></span>' + icon("refresh") + "</button>" +
        '<span class="aa-meter"><span class="aa-needle" style="--v:' + (st.auto ? 28 : -40) + 'deg"></span></span><small>' + kb + " KB/min</small>" : "";
      var b = $("[data-auto]", box); if (b) b.onclick = toggleAuto;
    }
    var pk = $("[data-phkb]", main); if (pk) pk.innerHTML = st.auto && show ? icon("refresh") + " Se actualiza solo · " + kb + " KB/min" : "";
  }
  function toggleAuto() { st.auto = !st.auto; if (st.auto) V3.note("Se pone al día solo mientras la mirás."); drawAuto(); }
  /* Llega una acción nueva: arriba de todo, entra marcada; más abajo, el papelito «3 nuevas» (R4.6) */
  function arrive() {
    if (!st.auto || TAPE || F.date !== "today") return;
    var n = { time: "12:16", min: 736, who: "mp", type: "sale", to: null, dev: "desktop", devName: "Compu del mostrador", text: "Vendió $ 12.000 en efectivo", icon: "a-cart", tone: "", group: "Vender", ip: "181.30.12.7", browser: "Chrome en Windows", id: "n1" };
    var n2 = Object.assign({}, n, { id: "n2", time: "12:15", min: 735, who: "an", text: "Contó Pasillo 1 · Fijaciones: 3 renglones", type: "count", icon: "a-hash", group: "Depósito" });
    var n3 = Object.assign({}, n, { id: "n3", time: "12:14", min: 734, text: "Vendió $ 4.500 en efectivo" });
    live = [n, n2, n3].concat(live);
    var bk = $("[data-book]", main);
    if (st.page === 1 && (!bk || bk.scrollTop < 10)) { st.fresh = ["n1", "n2", "n3"]; draw(); setTimeout(function () { st.fresh = []; }, 2500); }
    else { st.newer = 3; drawBook(); drawTally(); }
  }

  /* La tira del día: una raya por acción, en su hora y con su color (R4.9) */
  function drawStrip() {
    var p = $("[data-strippaper]", main); if (!p) return;
    var L = live, t0 = 7 * 60 + 50, t1 = 12 * 60 + 20;
    p.innerHTML = L.map(function (a) { return '<i class="' + (a.tone || "") + '" style="left:' + ((a.min - t0) / (t1 - t0) * 100).toFixed(2) + '%"></i>'; }).join("") +
      [8, 9, 10, 11, 12].map(function (hh) { return '<b style="left:' + (((hh * 60) - t0) / (t1 - t0) * 100).toFixed(2) + '%">' + A.t(hh + ":00") + "</b>"; }).join("");
    var strip = $("[data-strip]", main);
    strip.onclick = function (e) {
      var r = p.getBoundingClientRect(); var min = t0 + (e.clientX - r.left) / r.width * (t1 - t0), best = null, bd = 1e9;
      L.forEach(function (a) { var d = Math.abs(a.min - min); if (d < bd) { bd = d; best = a; } });
      openTape(e.detail === 0 ? null : best && best.id);
    };
  }
  function openTape(at, autoplay, iso) {
    if (C === "too-many") { V3.note("Ese día tiene más de 2.000 acciones: son demasiadas para verlas así. Usá la lista con filtros."); return; }
    A.openTape({ at: at, day: F.date === "yesterday" ? 0 : 1, autoplay: autoplay, onClose: function () { if (TAPE) V3.go("audit-log"); } });
    if (iso) setTimeout(function () { var b = document.querySelector('.at-who[data-who="mp"]'); if (b) b.click(); }, 400);
  }

  /* Las etiquetas de los filtros, colgadas del libro */
  function drawTags() {
    var box = $("[data-tags]", main);
    function tag(k, lbl, val, key) { return '<button class="aa-tag' + (val ? " on" : "") + '" data-f="' + k + '"' + (D && key ? ' data-key="' + key + '"' : "") + '><span class="aa-tie"></span><small>' + lbl + "</small><b>" + esc(val || "Todos") + "</b>" + icon("chevD") + "</button>"; }
    var tv = F.type ? A.TYPES[F.type].t : F.group || (F.sum === "warn" ? "Rechazos" : F.sum === "bad" ? "Borró o sacó" : "");
    box.innerHTML = tag("by", "Hecho por", F.by ? A.nm(F.by) : "", "H") + tag("to", "Hecho a", F.to ? A.nm(F.to) : "", "A") + tag("date", "Fecha", dateName(), "F").replace("Todos", "Hoy") + tag("type", "Tipo", tv, "Y") +
      (anyF() ? '<button class="btn sm ghost" data-clear>' + icon("x") + "Sacar los filtros</button>" : "");
    $$("[data-f]", box).forEach(function (b) { b.onclick = function () { pickF(b.getAttribute("data-f")); }; });
    var c = $("[data-clear]", box); if (c) c.onclick = clearF;
  }
  function clearF() { F = { by: null, to: null, date: "today", type: null, group: null, sum: null }; st.page = 1; draw(); }
  function peopleList(withSys) {
    var ids = A.PEOPLE.map(function (p) { return p.id; }); if (withSys) ids = ids.concat(["sys", "anon"]);
    return ids;
  }
  function pickF(k) {
    var body = "";
    if (k === "by" || k === "to") {
      body = '<div class="aa-pick">' + '<button class="aa-pp" data-v="">' + '<span class="aa-all">' + icon("people") + "</span><b>Todos</b></button>" + peopleList(k === "by").map(function (id) {
        var p = id === "sys" ? { name: "El sistema", initials: "⚙" } : id === "anon" ? { name: "Alguien sin entrar", initials: "?" } : A.BY[id];
        return '<button class="aa-pp' + (F[k] === id ? " on" : "") + '" data-v="' + id + '">' + (p.tone ? A.gafete(p, "") : '<span class="aa-all">' + esc(p.initials) + "</span>") + "<b>" + esc(p.name) + (p.inactive ? " <small>(de baja)</small>" : "") + "</b></button>";
      }).join("") + "</div>";
    } else if (k === "date") {
      body = '<div class="aa-cal">' + [["today", "Hoy"], ["yesterday", "Ayer"], ["week", "Esta semana"], ["month", "Este mes"]].map(function (x) {
        return '<button class="aa-calpage' + (F.date === x[0] ? " on" : "") + '" data-v="' + x[0] + '"><span class="ring"></span><b>' + x[1] + "</b></button>"; }).join("") + "</div>" +
        '<div class="aa-range"><label>Desde<input type="date" value="2026-12-01"></label><label>Hasta<input type="date" value="2026-12-08"></label><button class="btn sm" data-v="range">Usar estas fechas</button></div><p class="muted small">Los días son los del negocio, no los de este dispositivo.</p>';
    } else {
      body = '<div class="aa-types"><button class="aa-ty" data-v="">Todos los tipos</button>' + A.GROUP_ORDER.map(function (g) {
        var ts = Object.keys(A.TYPES).filter(function (t) { return A.TYPES[t].g === g; });
        return '<div class="aa-tyg"><button class="aa-ty grp' + (F.group === g ? " on" : "") + '" data-g="' + esc(g) + '">' + esc(g) + "</button>" + ts.map(function (t) {
          return '<button class="aa-ty' + (F.type === t ? " on" : "") + '" data-v="' + t + '">' + icon(A.TYPES[t].icon) + esc(A.TYPES[t].t) + "</button>"; }).join("") + "</div>";
      }).join("") + "</div>";
    }
    var s = V3.sheet({ title: { by: "Hecho por", to: "Hecho a", date: "La fecha", type: "El tipo" }[k], width: k === "type" ? 700 : 560, foot: false, body: body });
    $$("[data-v]", s.el).forEach(function (b) { b.onclick = function () {
      var v = b.getAttribute("data-v");
      if (k === "date") F.date = v || "today"; else if (k === "type") { F.type = v || null; F.group = null; F.sum = null; } else F[k] = v || null;
      st.page = 1; s.close(); draw();
    }; });
    $$("[data-g]", s.el).forEach(function (b) { b.onclick = function () { F.group = b.getAttribute("data-g"); F.type = null; F.sum = null; st.page = 1; s.close(); draw(); }; });
  }

  /* ---------------- El libro (R4.2 a R4.4) ---------------- */
  function line(a) {
    var to = a.to ? A.nm(a.to) : "";
    return '<button class="aa-line ' + (a.tone || "") + (st.sel === a.id ? " is-sel" : "") + (st.fresh.indexOf(a.id) >= 0 ? " fresh" : "") + '" data-a="' + a.id + '">' +
      '<span class="aa-seal">' + icon(a.icon) + '</span><span class="aa-time">' + (a.day ? a.day + " " : "") + A.t(a.time) + "</span>" +
      '<span class="aa-txt"><b>' + esc(A.nm(a.who)) + "</b> " + esc(a.text.replace(/^./, function (c) { return c.toLowerCase(); })) + (to && a.text.indexOf(to) < 0 ? " <em>→ " + esc(to) + "</em>" : "") + "</span>" +
      '<span class="aa-dev" title="' + (a.dev === "phone" ? "Celular" : "Computadora") + '">' + icon(a.dev === "phone" ? "phone" : "computer") + "</span>" + (a.offline ? '<span class="tag gray aa-off">sin conexión</span>' : "") + "</button>";
  }
  function drawBook() {
    var L = list(), pages = Math.max(1, Math.ceil(L.length / PER));
    if (st.page > pages) st.page = pages;
    var slice = L.slice((st.page - 1) * PER, st.page * PER);
    if (D && (!st.sel || !slice.some(function (a) { return a.id === st.sel; }))) st.sel = slice[0] ? slice[0].id : null;
    var bk = $("[data-book]", main);
    if (!L.length) {
      bk.innerHTML = '<div class="aa-pages"><div class="aa-page full"><div class="empty-hint"><span class="hand">Ninguna acción con estos filtros</span><span>Probá con otra fecha u otra persona.</span><button class="btn" data-clear2>' + icon("x") + "Sacar los filtros</button></div></div></div>";
      $("[data-clear2]", bk).onclick = clearF; return;
    }
    var left = D ? slice.slice(0, 10) : slice, right = D ? slice.slice(10) : [];
    bk.innerHTML = (st.newer ? '<button class="aa-newer" data-newer>' + icon("chevU") + st.newer + " nuevas</button>" : "") +
      '<div class="aa-pages' + (D ? "" : " one") + '"><div class="aa-page l"><div class="aa-ph">' + esc(dateName()) + (anyF() ? " · con filtros" : "") + "</div>" + left.map(line).join("") + "</div>" +
      (D ? '<div class="aa-page r"><div class="aa-ph">' + L.length + " acciones</div>" + right.map(line).join("") + "</div>" : "") + "</div>" +
      '<div class="aa-pager"><button class="aa-corner prev" data-pg="-1"' + (st.page <= 1 ? " disabled" : "") + (D ? ' data-key="P"' : "") + ' title="Página anterior">' + icon("chevL") + "</button>" +
      '<span class="print">página ' + st.page + " de " + pages + " · " + L.length + " en total</span>" +
      '<button class="aa-corner next" data-pg="1"' + (st.page >= pages ? " disabled" : "") + (D ? ' data-key="S"' : "") + ' title="Página siguiente">' + icon("chevR") + "</button></div>";
    $$(".aa-line", bk).forEach(function (b) { b.onclick = function () { st.sel = b.getAttribute("data-a"); if (D) { $$(".aa-line", bk).forEach(function (x) { x.classList.toggle("is-sel", x === b); }); drawFicha(); } else phoneDetail(); }; });
    $$("[data-pg]", bk).forEach(function (b) { b.onclick = function () { var d = +b.getAttribute("data-pg"); turn(d); }; });
    var nw = $("[data-newer]", bk); if (nw) nw.onclick = function () { st.newer = 0; st.page = 1; st.fresh = ["n1", "n2", "n3"]; draw(); };
  }
  function turn(d) {
    var pg = $(".aa-pages", main); if (pg) { pg.classList.remove("turn-l", "turn-r"); void pg.offsetWidth; pg.classList.add(d > 0 ? "turn-r" : "turn-l"); }
    setTimeout(function () { st.page += d; st.sel = null; drawBook(); drawFicha(); }, 160);
  }

  /* ---------------- La ficha de la acción (R4.7) ---------------- */
  function find(id) { var r = null; base().forEach(function (a) { if (a.id === id) r = a; }); return r; }
  function fichaHTML(a) {
    var T = A.TYPES[a.type];
    return '<div class="aa-fhead ' + (a.tone || "") + '"><span class="aa-seal big">' + icon(a.icon) + "</span><div><small>" + esc(T.g) + " · " + esc(T.t) + "</small><b>" + esc(a.text) + "</b></div></div>" +
      '<dl class="aa-dl"><dt>Cuándo</dt><dd>' + (a.day ? a.day : "Hoy") + " " + A.t(a.time) + (a.offline ? '<br><span class="tag gray">Hecho sin conexión</span> llegó ' + A.t(a.arrived) : "") + "</dd>" +
      "<dt>Quién</dt><dd>" + esc(A.nm(a.who)) + "</dd>" + (a.to ? "<dt>A quién</dt><dd>" + esc(A.nm(a.to)) + "</dd>" : "") +
      (a.change ? "<dt>Qué cambió</dt><dd>" + esc(a.change[0]) + '<div class="aa-chg"><s>' + esc(a.change[1]) + "</s>" + icon("next") + "<b>" + esc(a.change[2]) + "</b></div></dd>" : "") +
      "<dt>Dispositivo</dt><dd>" + esc(a.devName) + "</dd><dt>Navegador</dt><dd>" + esc(a.browser) + "</dd><dt>Dirección</dt><dd class=\"print\">" + esc(a.ip) + "</dd></dl>";
  }
  function drawFicha() {
    var f = $("[data-ficha]", main); if (!f) return;
    var a = find(st.sel);
    f.innerHTML = a ? '<div class="aa-card card anim-rise"><span class="aa-pin"></span>' + fichaHTML(a) + "</div>" : '<div class="empty-hint"><span>Marcá un renglón para ver todo lo que quedó de él.</span></div>';
  }
  function phoneDetail() { var a = find(st.sel); if (!a) return; V3.sheet({ title: A.t(a.time) + " · " + A.nm(a.who).split(" ")[0], foot: false, body: '<div class="aa-card">' + fichaHTML(a) + "</div>" }); }
})();
