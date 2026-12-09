/* Versión 2 · La cinta, en el celular (05 · pantalla 2, R4.11). El tiempo corre hacia abajo: una columna por persona
   (hasta 6; el resto en «Otras N», que se abre), un punto por acción y la línea de quién a quién. El cabezal es una
   raya horizontal que se arrastra; abajo, el subtítulo con anterior, reproducir y siguiente. La × vuelve a la lista. */
(function () {
  "use strict";
  var A = window.FB2A, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var FROM = 7 * 60 + 30, TO = 12 * 60 + 30, acts, cols, all, cur = 0, iso = null, open = false, timer = null, day = 6, root;
  var reduce = S.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches;

  FB2.screen({ id: "audit-tape", bare: true, part: "more", tab: "audit-log", title: "La cinta", phoneTitle: "La cinta", icon: "filmstrip", noTabs: true,
    cases: [["too-many", "Más de 2.000 acciones"], ["isolated", "Aislando a Lucía"], ["others", "Otras personas abiertas"]],
    render: function (f) { if (!FB2.can("Ver quién hizo qué")) { FB2.noPermission(f.page, { perm: "Ver quién hizo qué", what: "ver la cinta" }); return; } build(); } });

  function build() {
    acts = A.ACTIONS.slice().sort(function (a, b) { return a.min - b.min; });
    var ids = {}; acts.forEach(function (a) { ids[a.who] = (ids[a.who] || 0) + 1; if (a.to && A.BY[a.to]) ids[a.to] = ids[a.to] || 0; });
    all = Object.keys(ids).sort(function (a, b) { var o = function (x) { return x === "sys" ? 2 : x === "anon" ? 1 : 0; }; return o(a) - o(b) || ids[b] - ids[a]; });
    var at = +(new URLSearchParams(location.search).get("at")) || 9999;
    cur = acts.reduce(function (best, a, i) { return Math.abs(a.min - at) < Math.abs(acts[best].min - at) ? i : best; }, 0);
    if (S["case"] === "isolated") iso = "lf";
    if (S["case"] === "others") open = true;
    root = FB2.h('<div class="pt" role="dialog" aria-label="La cinta"></div>'); (FB2.$(".bare-page") || document.body).appendChild(root);
    draw();
  }
  function y(min) { return (min - FROM) / (TO - FROM); }
  function lane(id) { var i = cols.indexOf(id); return i >= 0 ? i : cols.length - 1; }
  function draw() {
    var many = S["case"] === "too-many";
    cols = open || all.length <= 6 ? all.slice() : all.slice(0, 5).concat(["more"]);
    root.innerHTML = '<header class="pt-top"><button class="pt-x" data-a="close" aria-label="Volver a la lista">' + icon("dismiss", "ic-24") + '</button><div class="pt-tt"><h1>El día</h1><span>' + A.WEEK[day][0] + " · " + (many ? "2.418" : acts.length) + ' acciones</span></div></header>' +
      '<div class="pt-week">' + A.WEEK.map(function (w, i) { return '<button class="pt-d' + (i === day ? " on" : "") + '" data-day="' + i + '"><b>' + w[0] + "</b><span>" + (i === day && many ? "2.418" : w[1]) + "</span></button>"; }).join("") + "</div>";
    var wk = root.querySelector(".pt-week"); wk.scrollLeft = wk.scrollWidth;
    if (many) { root.insertAdjacentHTML("beforeend", '<div class="pt-many empty"><div class="art">' + icon("filmstrip") + '</div><h3>Demasiadas acciones</h3><p>La cinta muestra hasta 2.000. Usá la lista con filtros.</p><button class="btn primary" data-a="close">Volver a la lista</button></div>'); FB2.iconize(root); wire(); return; }
    root.insertAdjacentHTML("beforeend", '<div class="pt-heads' + (open ? " wide" : "") + '">' + cols.map(function (id) {
      if (id === "more") return '<button class="pt-h more" data-a="more">' + '<span class="avatar sm t7">+' + (all.length - 5) + '</span><b>Otras ' + (all.length - 5) + "</b></button>";
      var p = A.BY[id];
      return '<button class="pt-h' + (iso === id ? " on" : iso ? " dim" : "") + '" data-lane="' + id + '">' + (p ? A.avatar(p, "sm") : '<span class="avatar sm t7">' + icon(id === "sys" ? "settings" : "person", "ic-16") + "</span>") + "<b>" + esc(A.nm(id).split(" ")[0]) + "</b></button>";
    }).join("") + (open ? '<button class="pt-h more" data-a="less">' + icon("chevron-left", "ic-16") + "<b>Menos</b></button>" : "") + "</div>" +
      '<div class="pt-area"><div class="pt-hours">' + ["7:30", "8:30", "9:30", "10:30", "11:30", "12:30"].map(function (hh, i) { return '<span style="top:' + i * 20 + '%">' + A.t(hh) + "</span>"; }).join("") + '</div><div class="pt-track"><svg class="pt-svg"></svg><div class="pt-head" aria-hidden="true"><span class="pt-knob"></span></div></div></div>' +
      '<footer class="pt-sub" aria-live="polite"></footer>');
    FB2.iconize(root); dots(); wire(); paint();
    if (window.ResizeObserver) new ResizeObserver(function () { dots(); paint(); }).observe(root.querySelector(".pt-track"));
  }
  function dots() {
    var tr = root.querySelector(".pt-track"), W = tr.clientWidth, H = tr.clientHeight, n = cols.length + (open ? 1 : 0), cw = W / n, svg = root.querySelector(".pt-svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = cols.map(function (c, i) { return '<rect x="' + i * cw + '" y="0" width="' + cw + '" height="' + H + '" fill="' + (i % 2 ? "#FAFAFA" : "#fff") + '"/>'; }).join("") +
      acts.map(function (a, i) {
        var li = lane(a.who), ti = a.to && A.BY[a.to] ? lane(a.to) : -1, dim = iso && a.who !== iso && a.to !== iso;
        var cy = y(a.min) * H, col = a.tone === "bad" ? "#C50F1F" : a.tone === "warn" ? "#DA3B01" : "#0F6CBD", x1 = li * cw + cw / 2;
        return (ti >= 0 && ti !== li ? '<line x1="' + x1 + '" x2="' + (ti * cw + cw / 2) + '" y1="' + cy + '" y2="' + cy + '" stroke="' + col + '" stroke-width="2" opacity="' + (dim ? .1 : .7) + '"/><circle cx="' + (ti * cw + cw / 2) + '" cy="' + cy + '" r="4" fill="#fff" stroke="' + col + '" stroke-width="2" opacity="' + (dim ? .12 : 1) + '"/>' : "") +
          '<circle data-i="' + i + '" cx="' + x1 + '" cy="' + cy + '" r="' + (a.tone ? 6 : 4) + '" fill="' + col + '" opacity="' + (dim ? .12 : a.tone ? 1 : .55) + '"/>';
      }).join("");
  }
  function vis(a) { return !iso || a.who === iso || a.to === iso; }
  function nextOf(i, d) { for (var j = i + d; j >= 0 && j < acts.length; j += d) if (vis(acts[j])) return j; return -1; }
  function wire() {
    FB2.$$("[data-a=close]", root).forEach(function (b) { b.onclick = back; });
    FB2.$$("[data-day]", root).forEach(function (b) { b.onclick = function () { stop(); day = +b.dataset.day; draw(); }; });
    FB2.$$("[data-a=more]", root).forEach(function (b) { b.onclick = function () { open = true; draw(); }; });
    FB2.$$("[data-a=less]", root).forEach(function (b) { b.onclick = function () { open = false; draw(); }; });
    FB2.$$("[data-lane]", root).forEach(function (b) { b.onclick = function () { stop(); iso = iso === b.dataset.lane ? null : b.dataset.lane; if (iso && !vis(acts[cur])) { var j = nextOf(-1, 1); if (j >= 0) cur = j; } draw(); }; });
    var tr = root.querySelector(".pt-track"); if (!tr) return;
    function seek(ev) { var r = tr.getBoundingClientRect(), m = FROM + ((ev.clientY - r.top) / r.height) * (TO - FROM), best = -1; acts.forEach(function (a, i) { if (!vis(a)) return; if (best < 0 || Math.abs(a.min - m) < Math.abs(acts[best].min - m)) best = i; }); if (best >= 0) { cur = best; paint(); } }
    tr.onpointerdown = function (ev) { stop(); seek(ev); tr.setPointerCapture(ev.pointerId); tr.onpointermove = seek; };
    tr.onpointerup = function () { tr.onpointermove = null; };
  }
  function paint() {
    var a = acts[cur], hd = root.querySelector(".pt-head"); if (!hd) return;
    hd.style.transform = "translateY(" + (y(a.min) * root.querySelector(".pt-track").clientHeight) + "px)";
    hd.classList.toggle("glide", !!timer && !reduce);
    FB2.$$("circle.cur", root).forEach(function (c) { c.classList.remove("cur"); }); var c = root.querySelector('circle[data-i="' + cur + '"]'); if (c) c.classList.add("cur");
    var sub = root.querySelector(".pt-sub");
    sub.innerHTML = '<div class="pt-txt"><span class="al-ti ' + a.tone + '">' + icon(a.icon) + '</span><div class="grow"><b>' + esc(a.text) + "</b><span>" + A.t(a.time) + " · " + esc(A.nm(a.who).split(" ")[0]) + (a.to && A.BY[a.to] ? " → " + esc(A.BY[a.to].name.split(" ")[0]) : "") + " · " + (a.dev === "phone" ? "Celular" : "Compu") + '</span></div></div><div class="pt-nav"><button class="btn icon lg" data-st="-1" aria-label="Anterior">' + icon("previous") + '</button><button class="btn primary lg pt-play" data-a="play">' + icon(timer ? "pause" : "play") + (timer ? "Pausar" : "Reproducir") + '</button><button class="btn icon lg" data-st="1" aria-label="Siguiente">' + icon("next") + "</button></div>";
    FB2.$$("[data-st]", sub).forEach(function (b) { b.onclick = function () { stop(); var j = nextOf(cur, +b.dataset.st); if (j >= 0) { cur = j; paint(); } }; });
    sub.querySelector("[data-a=play]").onclick = function () { timer ? stop() : play(); };
  }
  function play() {
    var n = acts.filter(vis).length, ms = Math.max(60, 14000 / n);
    if (nextOf(cur, 1) < 0) cur = nextOf(-1, 1);
    timer = setInterval(function () { var j = nextOf(cur, 1); if (j < 0) { stop(); return; } cur = j; paint(); }, ms); paint();
  }
  function stop() { if (!timer) return; clearInterval(timer); timer = null; paint(); }
  function back() { stop(); location.href = FB2.href("audit-log"); }
  window.addEventListener("resize", function () { if (root && root.querySelector(".pt-track")) { dots(); paint(); } });
})();
