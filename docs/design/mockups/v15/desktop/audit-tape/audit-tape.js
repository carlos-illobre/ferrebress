/* La cinta (05 · pantalla 2, R4.11): el día como una grabación, a pantalla completa y sin el menú.
   Una fila por persona, un punto por acción, la línea de quién a quién, el cabezal con su subtítulo,
   «Reproducir el día» y aislar a alguien. La abre Quién hizo qué (../audit-log/) con
   AUDIT_TAPE.open({day, actionId, all, onClose}); la × o Escape vuelven a la lista como estaba. */
(function () {
  "use strict";
  var A = window.AUDIT;
  var ORDER = ["lucia", "tomas", "marcos", "martin", "carla", "sofia", "anon", "system"];
  var TOO_MANY = 2000, ROW = 56;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var q0 = new URLSearchParams(location.search);
  var S = null;

  function esc(s) { return FB.esc(s == null ? "" : s); }
  function dayActs(day) { return S.all.filter(function (a) { return a.off === day; }).sort(function (x, y) { return (x.t - y.t) || (x.id > y.id ? 1 : -1); }); }
  function dayCount(day) { return q0.get("tape") === "toomany" && day === -1 ? 2318 : dayActs(day).length; }

  function open(o) {
    S = { all: o.all, day: o.day, idx: 0, iso: null, playing: null, onClose: o.onClose, prevFocus: document.activeElement };
    var el = FB.h('<div class="tape-layer" role="dialog" aria-modal="true" aria-label="La cinta del día"></div>');
    document.body.appendChild(el);
    S.el = el;
    renderDay(o.actionId);
    requestAnimationFrame(function () { el.classList.add("is-in"); });
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", placeHead);
  }
  function close() {
    if (!S) return;
    stop();
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("resize", placeHead);
    var el = S.el, cb = S.onClose, pf = S.prevFocus;
    el.classList.remove("is-in"); el.classList.add("is-out");
    setTimeout(function () { el.remove(); }, 260);
    S = null;
    if (pf && pf.focus) pf.focus({ preventScroll: true });
    if (cb) cb();
  }

  function weekHtml() {
    return [-6, -5, -4, -3, -2, -1, 0].map(function (off) {
      var d = A.dayInfo(off), acts = dayActs(off), n = dayCount(off);
      var red = acts.filter(function (a) { return a.tone === "red"; }).length, amber = acts.filter(function (a) { return a.tone === "amber"; }).length;
      var bar = acts.length ? '<span class="mix"><b style="flex:' + (acts.length - red - amber) + '"></b><b class="amber" style="flex:' + amber + '"></b><b class="red" style="flex:' + red + '"></b></span>' : '<span class="mix is-empty"></span>';
      return '<button class="wday' + (off === S.day ? " is-current" : "") + '" data-day="' + off + '"' + (n ? "" : " disabled") + '><span class="wd">' + (off === 0 ? "Hoy" : off === -1 ? "Ayer" : d.short) + ' <span class="t-muted">' + d.d + '</span></span><span class="wn num">' + (n ? FB.thousands(n) : "—") + "</span>" + bar + "</button>";
    }).join("");
  }

  function renderDay(actionId) {
    stop();
    var acts = dayActs(S.day), d = A.dayInfo(S.day), n = dayCount(S.day);
    S.acts = acts;
    S.iso = null;
    var head = '<header class="tape-top"><div class="tape-title"><span class="type-ico pine">' + FB.icon("history", "icon") + '</span><div><div class="t-section">' + (S.day === 0 ? "Hoy, " : S.day === -1 ? "Ayer, " : "") + esc(d.long) + '</div><div class="t-detail">' + FB.thousands(n) + " acciones · sin los filtros de la lista</div></div></div>" +
      '<nav class="week" aria-label="Los días de la semana">' + weekHtml() + "</nav>" +
      '<button class="btn btn-plain btn-icon tape-close" aria-label="Volver a la lista" title="Volver a la lista (Esc)">' + FB.icon("x", "icon") + "</button></header>";
    if (n > TOO_MANY) {
      S.el.innerHTML = head + '<div class="empty tape-empty"><div class="badge">' + FB.icon("layers", "icon-l") + '</div><div class="t-section">Este día tiene ' + FB.thousands(n) + ' acciones: son demasiadas para verlas así</div><p>La cinta muestra hasta 2.000. Conviene usar la lista con filtros: por persona, por tipo o por fecha.</p><button class="btn" data-act="back">' + FB.icon("arrow-left", "icon-s") + "Volver a la lista <span class=\"hint\">Esc</span></button></div>";
      wire(); return;
    }
    // filas: quien hizo o recibió algo ese día
    var ids = {};
    acts.forEach(function (a) { ids[a.by] = (ids[a.by] || 0) + 1; if (a.to && A.PEOPLE[a.to]) ids[a.to] = (ids[a.to] || 0) + 0.0001; });
    S.rows = ORDER.filter(function (id) { return ids[id] !== undefined; });
    var h0 = Math.floor(acts[0].t / 60), h1 = Math.ceil((acts[acts.length - 1].t + 1) / 60);
    if (h1 - h0 < 2) h1 = h0 + 2;
    S.h0 = h0; S.h1 = h1;
    var span = (h1 - h0) * 60;
    function x(t) { return (t - h0 * 60) / span * 100; }
    var ticks = ""; for (var h = h0; h <= h1; h++) ticks += '<span class="tick" style="left:' + x(h * 60) + '%"><b>' + h + " h</b></span>";
    var rowsHtml = S.rows.map(function (id, i) {
      var p = A.PEOPLE[id], c = acts.filter(function (a) { return a.by === id || a.to === id; }).length;
      return '<button class="lane-name" data-person="' + id + '" style="top:' + (i * ROW) + 'px" title="Tocala para ver solo lo que hizo y recibió"><span class="avatar' + (p.system || p.anon ? "" : " pine") + '">' + (p.system ? FB.icon("settings", "icon-s") : p.anon ? FB.icon("user-x", "icon-s") : p.name.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2)) + '</span><span class="ln-txt"><b>' + esc(p.name) + "</b><small>" + (p.off ? "Dada de baja · " : p.deleted ? "Borrada · " : "") + c + (c === 1 ? " acción" : " acciones") + "</small></span></button>";
    }).join("");
    var dots = acts.map(function (a, i) {
      var r = S.rows.indexOf(a.by);
      return '<i class="dot-a ' + (a.tone || "") + '" data-i="' + i + '" style="left:' + x(a.t) + "%;top:" + (r * ROW + ROW / 2) + 'px" title="' + a.hm + " · " + esc(a.text) + '"></i>';
    }).join("");
    var links = acts.map(function (a, i) {
      var r1 = S.rows.indexOf(a.by), r2 = a.to ? S.rows.indexOf(a.to) : -1;
      if (r2 < 0) return "";
      var top = Math.min(r1, r2) * ROW + ROW / 2, hgt = Math.abs(r2 - r1) * ROW;
      return '<i class="link-a ' + (r2 > r1 ? "down " : "up ") + (a.tone || "") + '" data-i="' + i + '" style="left:' + x(a.t) + "%;top:" + top + "px;height:" + hgt + 'px"></i>';
    }).join("");
    S.el.innerHTML = head +
      '<div class="tape-main"><div class="lanes-names">' + rowsHtml + "</div>" +
      '<div class="lanes" style="height:' + (S.rows.length * ROW) + 'px"><div class="ticks">' + ticks + "</div>" +
      S.rows.map(function (id, i) { return '<div class="lane" style="top:' + (i * ROW) + 'px"></div>'; }).join("") + links + dots +
      '<div class="head" role="slider" tabindex="0" aria-label="El cabezal"><span class="grip"></span></div></div></div>' +
      '<footer class="tape-foot"><div class="controls">' +
      '<button class="btn btn-icon" data-act="prev" aria-label="Acción anterior" title="Anterior (←)">' + FB.icon("chevron-left", "icon") + "</button>" +
      '<button class="btn btn-primary play" data-act="play" data-key="R">' + FB.icon("play", "icon-s") + "<span>Reproducir el día</span></button>" +
      '<button class="btn btn-icon" data-act="next" aria-label="Acción siguiente" title="Siguiente (→)">' + FB.icon("chevron-right", "icon") + "</button>" +
      '<span class="pos t-detail num"></span><span class="iso-note"></span></div><div class="subtitle" aria-live="polite"></div></footer>';
    wire();
    var i = 0;
    if (actionId) acts.forEach(function (a, k) { if (a.id === actionId) i = k; });
    setHead(i, true);
  }

  function visibleIdx() {
    if (!S.iso) return S.acts.map(function (a, i) { return i; });
    return S.acts.map(function (a, i) { return a.by === S.iso || a.to === S.iso ? i : -1; }).filter(function (i) { return i >= 0; });
  }
  function setHead(i, instant) {
    S.idx = i;
    var a = S.acts[i]; if (!a) return;
    FB.$$(".dot-a", S.el).forEach(function (d) { d.classList.toggle("is-head", +d.dataset.i === i); });
    FB.$$(".link-a", S.el).forEach(function (d) { d.classList.toggle("is-head", +d.dataset.i === i); });
    placeHead(instant);
    var t = A.TYPES[a.type];
    var sub = FB.$(".subtitle", S.el);
    sub.innerHTML = '<span class="type-ico lg ' + (a.tone || "") + '">' + FB.icon(t.icon, "icon") + '</span><div class="st-main"><div class="st-line"><b class="num">' + a.hm + "</b>" +
      (a.offline ? '<span class="pill urgent">' + FB.icon("cloud-off", "icon-s") + "Hecho sin conexión · llegó " + a.offline.arrived + (a.offline.unconfirmed ? " · hora no confirmada" : "") + "</span>" : "") +
      '<span class="t-detail">' + esc(t.group) + "</span></div>" +
      '<div class="st-text ' + (a.tone ? "tone-" + a.tone : "") + '">' + esc(a.text) + "</div>" +
      '<div class="t-detail">' + esc(A.nameOf(a.by, a.byWas)) + (a.to ? " → " + esc(A.nameOf(a.to, a.toWas)) : a.obj ? " → " + esc(a.obj) : "") + " · " + a.dev.kind + (a.dev.name ? " " + esc(a.dev.name) : "") + " · " + esc(a.dev.browser) + " · " + a.dev.ip +
      (a.why ? " · " + esc(a.why) : "") + (a.email ? " · " + esc(a.email) : "") + "</div>" +
      (a.changes ? '<div class="st-changes">' + a.changes.map(function (c) { return "<span>" + esc(c[0]) + ': <span class="t-muted">' + esc(c[1]) + "</span> → <b>" + esc(c[2]) + "</b></span>"; }).join("") + "</div>" : "") +
      (a.personal ? '<div class="st-changes"><span>Cambió ' + a.personal.map(function (p) { return "el " + p.toLowerCase(); }).join(" y ") + " (sin sus valores: datos personales)</span></div>" : "") + "</div>";
    sub.classList.remove("fade-in"); void sub.offsetWidth; sub.classList.add("fade-in");
    var vis = visibleIdx();
    FB.$(".pos", S.el).textContent = (vis.indexOf(i) + 1) + " de " + vis.length;
  }
  function placeHead(instant) {
    if (!S || !S.acts || !S.acts[S.idx]) return;
    var lanes = FB.$(".lanes", S.el), head = FB.$(".head", S.el); if (!lanes || !head) return;
    var a = S.acts[S.idx], w = lanes.clientWidth, span = (S.h1 - S.h0) * 60;
    var px = (a.t - S.h0 * 60) / span * w;
    if (instant || reduce) { head.style.transition = "none"; head.style.transform = "translateX(" + px + "px)"; void head.offsetWidth; head.style.transition = ""; }
    else head.style.transform = "translateX(" + px + "px)";
  }
  function step(dir) {
    var vis = visibleIdx(), k = vis.indexOf(S.idx);
    if (k < 0) { k = 0; for (var j = 0; j < vis.length; j++) if (vis[j] <= S.idx) k = j; }
    else k = k + dir;
    if (k < 0 || k >= vis.length) return false;
    setHead(vis[k]); return true;
  }
  function play() {
    if (S.playing) { stop(); return; }
    var vis = visibleIdx();
    if (vis.indexOf(S.idx) === vis.length - 1) setHead(vis[0], true);
    var every = Math.max(120, Math.round(14000 / vis.length));
    var btn = FB.$('[data-act="play"]', S.el);
    btn.innerHTML = FB.icon("pause", "icon-s") + "<span>Detener</span>"; delete btn.dataset.keyPlaced; FB.decorate(btn.parentNode);
    S.playing = setInterval(function () { if (!step(1)) stop(); }, every);
  }
  function stop() {
    if (!S || !S.playing) return;
    clearInterval(S.playing); S.playing = null;
    var btn = FB.$('[data-act="play"]', S.el);
    if (btn) { btn.innerHTML = FB.icon("play", "icon-s") + "<span>Reproducir el día</span>"; delete btn.dataset.keyPlaced; FB.decorate(btn.parentNode); }
  }
  function isolate(id) {
    S.iso = S.iso === id ? null : id;
    S.el.classList.toggle("is-isolated", !!S.iso);
    FB.$$(".lane-name", S.el).forEach(function (b) { b.classList.toggle("is-iso", b.dataset.person === S.iso); });
    FB.$$(".dot-a, .link-a", S.el).forEach(function (d) { var a = S.acts[+d.dataset.i]; d.classList.toggle("is-dim", !!S.iso && a.by !== S.iso && a.to !== S.iso); });
    FB.$(".iso-note", S.el).innerHTML = S.iso ? '<span class="pill pine">' + FB.icon("user-round", "icon-s") + "Solo " + esc(A.PEOPLE[S.iso].name) + ' · <span class="hint">Esc</span> la suelta</span>' : "";
    var vis = visibleIdx();
    if (S.iso && vis.indexOf(S.idx) < 0 && vis.length) setHead(vis.filter(function (i) { return i >= S.idx; })[0] || vis[vis.length - 1]);
    else setHead(S.idx, true);
  }

  function wire() {
    var el = S.el;
    FB.$(".tape-close", el).addEventListener("click", close);
    var back = FB.$('[data-act="back"]', el); if (back) back.addEventListener("click", close);
    FB.$$(".wday", el).forEach(function (b) { b.addEventListener("click", function () { S.day = +b.dataset.day; renderDay(null); }); });
    if (!FB.$(".lanes", el)) return;
    FB.$('[data-act="prev"]', el).addEventListener("click", function () { stop(); step(-1); });
    FB.$('[data-act="next"]', el).addEventListener("click", function () { stop(); step(1); });
    FB.$('[data-act="play"]', el).addEventListener("click", function (e) { e.stopPropagation(); play(); });
    FB.$$(".lane-name", el).forEach(function (b) { b.addEventListener("click", function () { stop(); isolate(b.dataset.person); }); });
    // cualquier toque detiene la reproducción (R4.11)
    el.addEventListener("pointerdown", function (e) { if (!e.target.closest('[data-act="play"]')) stop(); }, true);
    // arrastrar el cabezal, o tocar la cinta: se pega a la acción más cercana
    var lanes = FB.$(".lanes", el), dragging = false;
    function nearest(clientX) {
      var r = lanes.getBoundingClientRect(), span = (S.h1 - S.h0) * 60, t = S.h0 * 60 + (clientX - r.left) / r.width * span;
      var vis = visibleIdx(), best = vis[0];
      vis.forEach(function (i) { if (Math.abs(S.acts[i].t - t) < Math.abs(S.acts[best].t - t)) best = i; });
      return best;
    }
    lanes.addEventListener("pointerdown", function (e) { dragging = true; lanes.setPointerCapture(e.pointerId); var i = nearest(e.clientX); if (i !== S.idx) setHead(i); });
    lanes.addEventListener("pointermove", function (e) { if (!dragging) return; var i = nearest(e.clientX); if (i !== S.idx) setHead(i, true); });
    lanes.addEventListener("pointerup", function () { dragging = false; });
  }

  function onKey(e) {
    if (!S) return;
    if (e.key === "Alt") return;                       // deja que el kit muestre las teclas
    if (e.altKey && (e.code === "KeyR")) { e.preventDefault(); e.stopPropagation(); play(); return; }
    if (e.altKey) { e.preventDefault(); e.stopPropagation(); return; } // lo de atrás no se toca
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (S.playing) stop(); else if (S.iso) isolate(S.iso); else close(); return; }
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); stop(); step(e.key === "ArrowRight" ? 1 : -1); return; }
    if (e.key === " " && !(document.activeElement && document.activeElement.tagName === "BUTTON")) { e.preventDefault(); e.stopPropagation(); play(); return; }
    if (e.key === "Home" || e.key === "End") { e.preventDefault(); e.stopPropagation(); stop(); var v = visibleIdx(); setHead(e.key === "Home" ? v[0] : v[v.length - 1]); return; }
    if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Enter") { if (e.key !== "Enter") e.preventDefault(); e.stopPropagation(); }
  }

  window.AUDIT_TAPE = { open: open, close: close, isOpen: function () { return !!S; } };
})();
