/* audit-tape · La cinta (05 · pantalla 2, R4.11): el día como el rollo de una pianola.
   Cada persona que hizo o recibió algo tiene su renglón del rollo, con su gafete al principio; cada acción es un
   agujero perforado en su hora, del color de lo que es (rojo lo que borra o saca, ámbar los rechazos), y un hilo
   rojo une a quien la hizo con quien la recibió. El cabezal es la barra de bronce que lee el rollo: se arrastra y
   se pega al agujero más cercano, o se pasa de a uno con ← →. Lo que lee el cabezal sale escrito abajo, en la tira
   del teletipo. «Reproducir el día» gira la manivela: el rollo pasa solo. Tocar un gafete aísla a esa persona.
   Arriba, los siete días de la semana como hojas del almanaque. En el celular el rollo corre de arriba hacia abajo,
   con seis columnas como mucho y una «Otras N» que se abre.
   Expone V3A.openTape({ at, day, onClose }). */
(function () {
  "use strict";
  var V3 = window.V3, A = window.V3A, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, D = A.D;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function dayActs(day) {
    if (day === 1) return A.ACTIONS.slice().reverse();
    if (day === 0) return A.ACTIONS.slice(12).reverse().map(function (a) { return Object.assign({}, a, { id: "y" + a.id }); });
    return [];
  }
  function rowsOf(acts) {
    var cnt = {};
    acts.forEach(function (a) { cnt[a.who] = (cnt[a.who] || 0) + 1; if (a.to) cnt[a.to] = (cnt[a.to] || 0) + 1; });
    var ids = Object.keys(cnt).filter(function (k) { return k !== "sys" && k !== "anon"; }).sort(function (x, y) { return cnt[y] - cnt[x]; });
    if (cnt.anon) ids.push("anon"); if (cnt.sys) ids.push("sys");
    return { ids: ids, cnt: cnt };
  }
  function who(id) { if (id === "sys") return { name: "El sistema", initials: "⚙", tone: 0 }; if (id === "anon") return { name: "Alguien sin entrar", initials: "?", tone: 0 }; return A.BY[id]; }

  A.openTape = function (o) {
    o = o || {};
    var day = o.day == null ? 1 : o.day, acts, rows, idx = 0, iso = null, playT = null, openOthers = false;
    var el = h('<section class="at-full" role="dialog" aria-label="La cinta"><header class="at-top"><div class="at-title"><span class="hand">La cinta</span><small data-dayname></small></div>' +
      '<div class="at-week" data-week></div><button class="btn icon round at-x" data-x title="Volver a la lista (Esc)">' + icon("x") + "</button></header>" +
      '<div class="at-stage"><div class="at-roll" data-roll></div></div>' +
      '<footer class="at-foot"><div class="at-sub ticket" data-sub></div><div class="at-keys">' +
      '<button class="at-k" data-prev title="La anterior (←)">' + icon("a-prev") + "</button>" +
      '<button class="at-k play" data-play data-key="R">' + icon("a-play") + "<span>Reproducir el día</span></button>" +
      '<button class="at-k" data-next title="La siguiente (→)">' + icon("a-next") + "</button></div></footer></section>");
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("on"); });
    var roll = $("[data-roll]", el), sub = $("[data-sub]", el);

    function load(d, at) {
      day = d; acts = dayActs(day); rows = rowsOf(acts); iso = null; openOthers = false;
      $("[data-dayname]", el).textContent = day === 1 ? "martes 8 de diciembre, hoy · " + acts.length + " acciones" : "lunes 7 de diciembre · " + acts.length + " acciones";
      drawWeek(); draw();
      idx = acts.length - 1;
      if (at) acts.forEach(function (a, i) { if (a.id === at) idx = i; });
      setHead(true);
    }
    function drawWeek() {
      var W = A.WEEK;
      $("[data-week]", el).innerHTML = W.map(function (w, i) {
        var dd = i === 0 ? 0 : i === 1 ? 1 : -1, n = w[1];
        return '<button class="at-day' + (dd === day ? " on" : "") + (n ? "" : " none") + '" data-day="' + dd + '"' + (n ? "" : " disabled") + '><span class="ring"></span><b>' + w[0].split(" ")[0] + "</b><span class=\"num\">" + w[0].split(" ")[1] + "</span><small>" + (n ? n + " acc." : "—") + "</small>" +
          (n ? '<i class="bar"><i style="flex:' + (n - w[2] - w[3]) + '"></i><i class="w" style="flex:' + (w[2] * 6) + '"></i><i class="r" style="flex:' + (w[3] * 6) + '"></i></i>' : "") + "</button>";
      }).join("");
      $$("[data-day]", el).forEach(function (b) { b.onclick = function () { stop(); var d = +b.getAttribute("data-day"); if (d >= 0 && d !== day) load(d); }; });
    }
    var T0, T1;
    function draw() {
      var mins = acts.map(function (a) { return a.min; });
      T0 = Math.floor((Math.min.apply(null, mins) - 6) / 10) * 10; T1 = Math.ceil((Math.max.apply(null, mins) + 6) / 10) * 10;
      var ids = rows.ids.slice(), others = [];
      if (!D && ids.length > 6) { others = ids.slice(6); ids = ids.slice(0, 6); }
      var cols = openOthers ? ids.concat(others) : ids.concat(others.length ? ["others"] : []);
      var lane = {}; cols.forEach(function (id, i) { lane[id] = i; }); others.forEach(function (id) { if (!openOthers) lane[id] = cols.length - 1; });
      roll.innerHTML = "";
      var n = cols.length, LW = D ? 1366 - 210 : 0, LH = D ? Math.min(66, 470 / n) : 0;
      var sizeT = D ? LW : Math.max(1400, (T1 - T0) * 6.2), across = D ? n * LH : 0;
      var svgW = D ? LW : n * 52, svgH = D ? n * LH : sizeT;
      function pos(min, row) {
        var t = (min - T0) / (T1 - T0);
        return D ? [24 + t * (svgW - 48), row * LH + LH / 2] : [row * 52 + 26, 20 + t * (svgH - 40)];
      }
      var g = "";
      for (var m = T0; m <= T1; m += 10) {
        var p = pos(m, 0), lbl = Math.floor(m / 60) + ":" + ("0" + (m % 60)).slice(-2);
        g += D ? '<line x1="' + p[0] + '" y1="0" x2="' + p[0] + '" y2="' + svgH + '" class="' + (m % 60 ? "tk" : "tk hr") + '"/>' + (m % 30 ? "" : '<text x="' + (p[0] + 3) + '" y="' + (svgH - 4) + '" class="tl">' + A.t(lbl) + "</text>")
          : '<line y1="' + p[1] + '" x1="0" y2="' + p[1] + '" x2="' + svgW + '" class="' + (m % 60 ? "tk" : "tk hr") + '"/>' + (m % 30 ? "" : '<text y="' + (p[1] - 3) + '" x="2" class="tl">' + A.t(lbl) + "</text>");
      }
      cols.forEach(function (id, i) { g += D ? '<line x1="0" x2="' + svgW + '" y1="' + (i * LH + LH / 2) + '" y2="' + (i * LH + LH / 2) + '" class="lane"/>' : '<line y1="0" y2="' + svgH + '" x1="' + (i * 52 + 26) + '" x2="' + (i * 52 + 26) + '" class="lane"/>'; });
      acts.forEach(function (a, i) {
        a._p = pos(a.min, lane[a.who] != null ? lane[a.who] : 0);
        if (a.to && lane[a.to] != null) { var q = pos(a.min, lane[a.to]); a._q = q; g += '<path class="thread" data-th="' + i + '" d="M' + a._p[0] + " " + a._p[1] + " C" + (a._p[0] + (D ? 20 : 30)) + " " + (a._p[1] + (D ? 0 : 10)) + " " + (q[0] + (D ? 20 : 30)) + " " + (q[1] - (D ? 0 : 10)) + " " + q[0] + " " + q[1] + '"/><circle class="hole to" cx="' + q[0] + '" cy="' + q[1] + '" r="4"/>'; }
        g += '<circle class="hole ' + (a.tone || "") + '" data-h="' + i + '" cx="' + a._p[0] + '" cy="' + a._p[1] + '" r="' + (D ? 5.5 : 6.5) + '"/>';
      });
      var heads = cols.map(function (id, i) {
        if (id === "others") return '<button class="at-who others" data-others style="' + (D ? "top:" + i * LH + "px;height:" + LH : "left:" + i * 52 + "px;width:52") + 'px"><b>Otras ' + others.length + "</b></button>";
        var p = who(id);
        return '<button class="at-who' + (iso === id ? " iso" : "") + '" data-who="' + id + '" style="' + (D ? "top:" + i * LH + "px;height:" + LH : "left:" + i * 52 + "px;width:52") + 'px">' + (p.tone ? A.gafete(p, "sm") : '<span class="at-anon">' + esc(p.initials) + "</span>") + "<b>" + esc(p.tone ? p.name.split(" ")[0] : (D ? p.name : p.name.split(" ")[0])) + "</b><small>" + rows.cnt[id] + "</small></button>";
      }).join("");
      roll.innerHTML = '<div class="at-heads" style="' + (D ? "height:" + svgH + "px" : "width:" + svgW + "px") + '">' + heads + "</div>" +
        '<div class="at-paper" data-paper><svg class="at-svg" width="' + svgW + '" height="' + svgH + '" viewBox="0 0 ' + svgW + " " + svgH + '">' + g + '</svg><div class="at-head" data-head><span class="at-knob"></span></div></div>';
      roll.className = "at-roll" + (iso ? " isolating" : "");
      $$("[data-who]", roll).forEach(function (b) { b.onclick = function () { stop(); var id = b.getAttribute("data-who"); iso = iso === id ? null : id; applyIso(); }; });
      var ob = $("[data-others]", roll); if (ob) ob.onclick = function () { openOthers = true; draw(); setHead(true); };
      if (openOthers) $$("[data-who]", roll).forEach(function (b) { if (others.indexOf(b.getAttribute("data-who")) >= 0) { b.classList.add("from-others"); b.onclick = function () { openOthers = false; draw(); setHead(true); }; } });
      wireDrag();
      applyIso();
    }
    function applyIso() {
      $$("[data-who]", roll).forEach(function (b) { b.classList.toggle("iso", b.getAttribute("data-who") === iso); });
      roll.classList.toggle("isolating", !!iso);
      acts.forEach(function (a, i) { var on = !iso || a.who === iso || a.to === iso; var c = $('[data-h="' + i + '"]', roll); if (c) c.classList.toggle("lit", on); var t = $('[data-th="' + i + '"]', roll); if (t) t.classList.toggle("lit", on); });
      if (iso && !ok(idx)) { var j = nextOk(idx, 1); if (j < 0) j = nextOk(idx, -1); if (j >= 0) { idx = j; setHead(); } }
    }
    function ok(i) { var a = acts[i]; return !iso || a.who === iso || a.to === iso; }
    function nextOk(i, dir) { for (var j = i + dir; j >= 0 && j < acts.length; j += dir) if (ok(j)) return j; return -1; }
    function setHead(instant) {
      var a = acts[idx]; if (!a) { sub.innerHTML = '<span class="muted">Ese día no hubo acciones.</span>'; return; }
      var hd = $("[data-head]", roll);
      hd.style.transition = instant || RM ? "none" : "";
      hd.style.transform = D ? "translateX(" + a._p[0] + "px)" : "translateY(" + a._p[1] + "px)";
      $$(".hole.now", roll).forEach(function (c) { c.classList.remove("now"); });
      var c = $('[data-h="' + idx + '"]', roll); if (c) c.classList.add("now");
      if (!D) { var paper = $("[data-paper]", roll); var st = $(".at-stage", el); st.scrollTop = Math.max(0, a._p[1] - st.clientHeight / 2); }
      var T = A.TYPES[a.type];
      sub.innerHTML = '<span class="at-sub-ico ' + (a.tone || "") + '">' + icon(a.icon) + '</span><div class="at-sub-t"><b>' + A.t(a.time) + " · " + esc(A.nm(a.who)) + "</b><span>" + esc(a.text) + "</span>" +
        "<small>" + esc(T.g) + " · " + esc(T.t) + (a.to ? " · a " + esc(A.nm(a.to)) : "") + (a.change ? " · " + esc(a.change[0]) + ": " + esc(a.change[1]) + " → " + esc(a.change[2]) : "") + " · " + esc(a.devName) + " · " + esc(a.browser) + " · " + esc(a.ip) + (a.offline ? " · hecho sin conexión, llegó " + A.t(a.arrived) : "") + "</small></div>" +
        '<span class="at-pos">' + (idx + 1) + " de " + acts.length + "</span>";
      sub.classList.remove("type"); void sub.offsetWidth; sub.classList.add("type");
    }
    function step(dir) { var j = nextOk(idx, dir); if (j >= 0) { idx = j; setHead(); } }
    function play() {
      var pb = $("[data-play]", el);
      if (playT) { stop(); return; }
      if (!ok(idx) || idx >= acts.length - 1) { idx = nextOk(-1, 1); setHead(true); }
      pb.classList.add("on"); pb.innerHTML = icon("a-pause") + "<span>Parar</span>";
      var n = acts.length, ms = D ? Math.max(40, 14000 / n) : 1000;
      playT = setInterval(function () { var j = nextOk(idx, 1); if (j < 0) { stop(); return; } idx = j; setHead(); }, ms);
    }
    function stop() { if (!playT) return; clearInterval(playT); playT = null; var pb = $("[data-play]", el); pb.classList.remove("on"); pb.innerHTML = icon("a-play") + "<span>Reproducir el día</span>"; }
    /* El cabezal se arrastra y se pega al agujero más cercano */
    function wireDrag() {
      var paper = $("[data-paper]", roll);
      function nearest(e) {
        var r = paper.getBoundingClientRect(), v = D ? e.clientX - r.left : e.clientY - r.top, best = -1, bd = 1e9;
        acts.forEach(function (a, i) { if (!ok(i)) return; var d = Math.abs((D ? a._p[0] : a._p[1]) - v); if (d < bd) { bd = d; best = i; } });
        return best;
      }
      var drag = false;
      paper.addEventListener("pointerdown", function (e) { stop(); drag = true; var j = nearest(e); if (j >= 0) { idx = j; setHead(); } });
      window.addEventListener("pointermove", function (e) { if (!drag) return; var j = nearest(e); if (j >= 0 && j !== idx) { idx = j; setHead(true); } });
      window.addEventListener("pointerup", function () { drag = false; });
    }
    /* En el celular, deslizar la tira de abajo pasa de a una */
    var sx = null;
    sub.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    sub.addEventListener("touchend", function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { stop(); step(dx < 0 ? 1 : -1); } sx = null; });

    $("[data-prev]", el).onclick = function () { stop(); step(-1); };
    $("[data-next]", el).onclick = function () { stop(); step(1); };
    $("[data-play]", el).onclick = play;
    el.addEventListener("pointerdown", function (e) { if (playT && !e.target.closest("[data-play]")) stop(); });
    function keys(e) {
      if (!document.body.contains(el)) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (iso) { iso = null; applyIso(); } else close(); return; }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); stop(); step(e.key === "ArrowLeft" ? -1 : 1); return; }
      if (e.key === " " || (e.altKey && (e.key === "r" || e.key === "R"))) { e.preventDefault(); e.stopPropagation(); play(); return; }
      if (playT) stop();
    }
    document.addEventListener("keydown", keys, true);
    function close() { stop(); document.removeEventListener("keydown", keys, true); el.classList.remove("on"); setTimeout(function () { el.remove(); }, 250); if (o.onClose) o.onClose(); }
    $("[data-x]", el).onclick = close;
    if (!D) { history.pushState({ tape: 1 }, ""); window.addEventListener("popstate", function pp() { window.removeEventListener("popstate", pp); if (document.body.contains(el)) close(); }); }
    if (acts === undefined) load(day, o.at);
    if (o.autoplay) setTimeout(play, 600);
    return { close: close };
  };
})();
