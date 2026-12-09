/* Versión 2 · La cinta, en la computadora (05 · pantalla 2, R4.11). El día como una grabación, a pantalla completa y sin
   el menú: arriba los 7 días de la semana; una fila por persona, un punto por acción y la línea de quién a quién; el
   cabezal, que se arrastra o se pasa con ← →, y su subtítulo abajo; «Reproducir el día» (unos 14 s); tocar una fila
   aísla a esa persona. La × o Esc vuelven a la lista como estaba. Se abre posada en ?at=<minuto>. */
(function () {
  "use strict";
  var A = window.FB2A, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var FROM = 7 * 60 + 30, TO = 12 * 60 + 30, acts, lanes, cur = 0, iso = null, timer = null, day = 6, root;
  var reduce = S.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches;

  FB2.screen({ id: "audit-tape", bare: true, part: "more", tab: "audit-log", title: "La cinta", icon: "filmstrip", noTabs: true, crumb: "Más › Usuarios › Quién hizo qué",
    cases: [["too-many", "Más de 2.000 acciones"], ["isolated", "Aislando a Lucía"]],
    render: function (f) { if (!FB2.can("Ver quién hizo qué")) { FB2.noPermission(f.page, { perm: "Ver quién hizo qué", what: "ver la cinta" }); return; } build(); }, onKey: onKey });

  function build() {
    acts = A.ACTIONS.slice().sort(function (a, b) { return a.min - b.min; });
    var ids = {}, got = {}; acts.forEach(function (a) { ids[a.who] = (ids[a.who] || 0) + 1; if (a.to && A.BY[a.to]) { ids[a.to] = ids[a.to] || 0; got[a.to] = (got[a.to] || 0) + 1; } });
    lanes = Object.keys(ids).sort(function (a, b) { var o = function (x) { return x === "sys" ? 2 : x === "anon" ? 1 : 0; }; return o(a) - o(b) || ids[b] - ids[a]; }).map(function (id) { return { id: id, n: ids[id], got: got[id] || 0 }; });
    var at = +(new URLSearchParams(location.search).get("at")) || 9999;
    cur = acts.reduce(function (best, a, i) { return Math.abs(a.min - at) < Math.abs(acts[best].min - at) ? i : best; }, 0);
    if (S["case"] === "isolated") iso = "lf";
    root = FB2.h('<div class="tp" role="dialog" aria-label="La cinta"></div>'); (FB2.$(".bare-page") || document.body).appendChild(root);
    draw();
  }
  function x(min) { return ((min - FROM) / (TO - FROM)) * 100; }
  function draw() {
    var many = S["case"] === "too-many";
    root.innerHTML = '<header class="tp-top"><button class="tp-x" data-a="close" aria-label="Volver a la lista (Esc)" title="Volver a la lista (Esc)">' + icon("dismiss", "ic-24") + '</button><div class="tp-tt"><h1>El día como una grabación</h1><span>' + A.WEEK[day][0].replace("Hoy", "Hoy, martes 8 de diciembre") + " · " + (many ? "2.418" : acts.length) + ' acciones</span></div>' +
      '<div class="tp-week">' + A.WEEK.map(function (w, i) { var tot = w[1]; return '<button class="tp-d' + (i === day ? " on" : "") + '" data-day="' + i + '"><b>' + w[0] + '</b><span>' + (i === day && many ? "2.418" : tot) + '</span><i><s style="flex:' + (tot - w[2] - w[3]) + '"></s><s class="w" style="flex:' + w[2] * 6 + '"></s><s class="b" style="flex:' + w[3] * 6 + '"></s></i></button>'; }).join("") + "</div>" +
      '<button class="btn primary lg" data-a="play" data-key="R"' + (many ? " disabled" : "") + ">" + icon("play") + "Reproducir el día</button></header>";
    if (many) { root.insertAdjacentHTML("beforeend", '<div class="tp-many"><div class="empty"><div class="art">' + icon("filmstrip") + '</div><h3>Hay demasiadas acciones para verlas así</h3><p>Este día tiene 2.418 acciones: la cinta muestra hasta 2.000. Conviene usar la lista con filtros: por persona, por tipo o por un tramo de horas.</p><button class="btn primary" data-a="close2">' + icon("arrow-left") + "Volver a la lista</button></div></div>"); FB2.iconize(root); wire(); return; }
    var H = lanes.length;
    root.insertAdjacentHTML("beforeend", '<div class="tp-body"><div class="tp-labels">' + lanes.map(function (l) {
      var p = A.BY[l.id];
      return '<button class="tp-lab' + (iso === l.id ? " on" : iso ? " dim" : "") + '" data-lane="' + l.id + '">' + (p ? A.avatar(p, "sm") : '<span class="avatar sm t7">' + icon(l.id === "sys" ? "settings" : "person", "ic-16") + "</span>") + '<span class="grow"><b>' + esc(A.nm(l.id)) + '</b><span>' + [l.n ? l.n + (l.n === 1 ? " hecha" : " hechas") : "", l.got ? l.got + (l.got === 1 ? " recibida" : " recibidas") : ""].filter(Boolean).join(" · ") + "</span></span></button>";
    }).join("") + '</div><div class="tp-track"><div class="tp-hours">' + ["7:30", "8:30", "9:30", "10:30", "11:30", "12:30"].map(function (hh, i) { return '<span style="left:' + i * 20 + '%">' + A.t(hh) + "</span>"; }).join("") + '</div><div class="tp-area"><svg class="tp-svg"></svg><div class="tp-head" aria-hidden="true"><span class="tp-knob"></span></div></div></div></div>' +
      '<footer class="tp-sub" aria-live="polite"></footer>');
    FB2.iconize(root); dots(); wire(); paint();
    if (window.ResizeObserver) new ResizeObserver(function () { dots(); paint(); }).observe(root.querySelector(".tp-area"));
  }
  function dots() {
    var area = root.querySelector(".tp-area"), W = area.clientWidth, Hh = area.clientHeight, H = lanes.length, rh = Hh / H, svg = root.querySelector(".tp-svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + Hh);
    svg.innerHTML = lanes.map(function (l, i) { return '<rect x="0" y="' + i * rh + '" width="' + W + '" height="' + rh + '" fill="' + (i % 2 ? "#FAFAFA" : "#fff") + '"/>'; }).join("") +
      acts.map(function (a, i) {
        var li = lanes.findIndex(function (l) { return l.id === a.who; }), ti = a.to ? lanes.findIndex(function (l) { return l.id === a.to; }) : -1;
        var dim = iso && a.who !== iso && a.to !== iso, cx = x(a.min) / 100 * W, col = a.tone === "bad" ? "#C50F1F" : a.tone === "warn" ? "#DA3B01" : "#0F6CBD";
        return (ti >= 0 ? '<line x1="' + cx + '" x2="' + cx + '" y1="' + (li * rh + rh / 2) + '" y2="' + (ti * rh + rh / 2) + '" stroke="' + col + '" stroke-width="2" opacity="' + (dim ? .1 : .7) + '"/>' : "") +
          '<circle data-i="' + i + '" cx="' + cx + '" cy="' + (li * rh + rh / 2) + '" r="' + (a.tone ? 7 : 5) + '" fill="' + col + '" opacity="' + (dim ? .12 : a.tone ? 1 : .6) + '"/>' +
          (ti >= 0 ? '<circle cx="' + cx + '" cy="' + (ti * rh + rh / 2) + '" r="5" fill="#fff" stroke="' + col + '" stroke-width="2" opacity="' + (dim ? .12 : 1) + '"/>' : "");
      }).join("");
  }
  function wire() {
    FB2.$$("[data-a=close], [data-a=close2]", root).forEach(function (b) { b.onclick = back; });
    FB2.$$("[data-day]", root).forEach(function (b) { b.onclick = function () { stop(); day = +b.dataset.day; FB2.toast(day === 6 ? "Hoy" : "El " + A.WEEK[day][0] + ": se ve como hoy en la maqueta.", { kind: "info", icon: "calendar" }); draw(); }; });
    var pl = root.querySelector("[data-a=play]"); if (pl) pl.onclick = function (e) { e.stopPropagation(); timer ? stop() : play(); };
    FB2.$$("[data-lane]", root).forEach(function (b) { b.onclick = function () { stop(); iso = iso === b.dataset.lane ? null : b.dataset.lane; if (iso) { var j = nextOf(cur, 0); if (j >= 0) cur = j; } draw(); }; });
    var area = root.querySelector(".tp-area"); if (!area) return;
    function seek(ev) { var r = area.getBoundingClientRect(), m = FROM + ((ev.clientX - r.left) / r.width) * (TO - FROM), best = -1; acts.forEach(function (a, i) { if (iso && a.who !== iso && a.to !== iso) return; if (best < 0 || Math.abs(a.min - m) < Math.abs(acts[best].min - m)) best = i; }); if (best >= 0) { cur = best; paint(); } }
    area.onpointerdown = function (ev) { stop(); seek(ev); area.setPointerCapture(ev.pointerId); area.onpointermove = seek; };
    area.onpointerup = function () { area.onpointermove = null; };
    root.addEventListener("pointerdown", function (e) { if (timer && !e.target.closest("[data-a=play]")) stop(); }, true);
  }
  function nextOf(i, dir) { for (var j = i + dir; j >= 0 && j < acts.length; j += dir || 1) { var a = acts[j]; if (!iso || a.who === iso || a.to === iso) return j; if (!dir) break; } if (!dir) { for (var k = 0; k < acts.length; k++) if (acts[k].who === iso || acts[k].to === iso) return k; } return -1; }
  function paint() {
    var a = acts[cur], hd = root.querySelector(".tp-head"); if (!hd) return;
    hd.style.transform = "translateX(" + (x(a.min) / 100 * root.querySelector(".tp-area").clientWidth) + "px)";
    hd.classList.toggle("glide", !!timer && !reduce);
    FB2.$$("circle.cur", root).forEach(function (c) { c.classList.remove("cur"); }); var c = root.querySelector('circle[data-i="' + cur + '"]'); if (c) c.classList.add("cur");
    var sub = root.querySelector(".tp-sub");
    sub.innerHTML = '<span class="al-ti ' + a.tone + '">' + icon(a.icon, "ic-24") + '</span><div class="grow"><b>' + esc(a.text) + '</b><span>' + A.t(a.time) + " · " + esc(A.nm(a.who)) + (a.to && A.BY[a.to] ? " → " + esc(A.BY[a.to].name) : "") + " · " + (a.dev === "phone" ? "Celular" : "Computadora") + ", " + esc(a.devName) + '</span></div><div class="tp-nav"><button class="btn icon lg" data-st="-1" aria-label="Anterior (←)">' + icon("previous") + '</button><span class="hint">' + (acts.slice(0, cur + 1).filter(function (x) { return !iso || x.who === iso || x.to === iso; }).length) + " de " + acts.filter(function (x) { return !iso || x.who === iso || x.to === iso; }).length + (iso ? " de " + esc(A.nm(iso)) : "") + '</span><button class="btn icon lg" data-st="1" aria-label="Siguiente (→)">' + icon("next") + "</button></div>";
    FB2.iconize(sub);
    FB2.$$("[data-st]", sub).forEach(function (b) { b.onclick = function () { stop(); step(+b.dataset.st); }; });
  }
  function step(d) { var j = nextOf(cur, d); if (j >= 0) { cur = j; paint(); } }
  function play() {
    var pl = root.querySelector("[data-a=play]"); pl.innerHTML = icon("pause") + "Pausar";
    var n = acts.filter(function (a) { return !iso || a.who === iso || a.to === iso; }).length, ms = Math.max(60, 14000 / n);
    if (nextOf(cur, 1) < 0) cur = nextOf(-1, 1);
    timer = setInterval(function () { var j = nextOf(cur, 1); if (j < 0) { stop(); return; } cur = j; paint(); }, ms);
  }
  function stop() { if (!timer) return; clearInterval(timer); timer = null; var pl = root.querySelector("[data-a=play]"); if (pl) { pl.innerHTML = icon("play") + "Reproducir el día"; } var hd = root.querySelector(".tp-head"); if (hd) hd.classList.remove("glide"); }
  function back() { stop(); location.href = FB2.href("audit-log"); }
  function onKey(e) {
    if (e.key === "Escape") { if (iso) { iso = null; draw(); } else back(); return true; }
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { stop(); step(e.key === "ArrowRight" ? 1 : -1); return true; }
    if (e.key === " ") { timer ? stop() : play(); return true; }
    return false;
  }
  window.addEventListener("resize", function () { if (root && acts && root.querySelector(".tp-area")) { dots(); paint(); } });
})();
