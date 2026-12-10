/* La cinta en el celular (05 · pantalla 2; R4.11): un día como una grabación, a pantalla completa y
   sin el menú. El tiempo va de arriba hacia abajo y se pasa con el pulgar; una columna por persona que
   hizo o recibió algo; un punto por acción y una línea de quien la hizo a quien la recibió. El cabezal es
   la franja del medio: siempre en una acción, que se lee entera abajo, como subtítulo. «Reproducir el
   día» avanza una por segundo. Tocar a una persona arriba la aísla. La × o el atrás vuelven a la lista
   como estaba. Datos: ../audit-log/audit-data.js. Estados: ?day=0..-6, ?many=1 (más de 2.000). */
(function () {
  "use strict";
  var A = window.AUDIT, FB, $, $$;
  var q0 = new URLSearchParams(location.search);
  var day = Math.max(-6, Math.min(0, +(q0.get("day") || 0)));
  var touched = false, acts = [], lanes = [], cur = null, focus = null, playing = null, snapT = null, lockScroll = false;

  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="tp">' +
    '<div class="tp-top"><button class="x" data-act="close" aria-label="Volver a la lista"><i class="icon-l" data-icon="x"></i></button><div class="ttl"><h1>Quién hizo qué</h1><div class="sub" data-sub></div></div><span class="light" data-light></span></div>' +
    '<div class="tp-days" data-days></div>' +
    '<div class="tp-lanes"><span data-focus-slot></span><div class="who" data-lanes></div></div>' +
    '<div class="tp-wrap"><div class="tp-scroll"><div class="tp-track" data-track></div></div><div class="tp-head" aria-hidden="true"></div><div class="tp-fade-t"></div><div class="tp-fade-b"></div><div data-msg></div></div>' +
    '<div class="tp-sub" data-subtitle aria-live="polite"><div class="in" data-in></div>' +
    '<div class="tp-ctrl"><button class="btn btn-icon" data-act="prev" aria-label="Acción anterior"><i class="icon-l" data-icon="skip-back"></i></button><button class="btn btn-primary play" data-act="play"><i class="icon" data-icon="play"></i><span>Reproducir el día</span></button><button class="btn btn-icon" data-act="next" aria-label="Acción siguiente"><i class="icon-l" data-icon="skip-forward"></i></button></div></div>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);

  function esc(s) { return FB.esc(s == null ? "" : s); }
  function reduce() { return (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || document.body.classList.contains("motion-off"); }
  function dayShort(off) { var d = A.dayInfo(off); return off === 0 ? "Hoy" : off === -1 ? "Ayer" : d.short + " " + d.d; }
  function initials(id) { var p = A.PEOPLE[id]; if (p.system) return "S"; if (p.anon) return "?"; return p.name.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join(""); }
  function shortName(id) { var p = A.PEOPLE[id]; return p.system ? "Sistema" : p.anon ? "Sin entrar" : p.name.split(" ")[0]; }
  function inFocus(a) { return !focus || a.by === focus || a.to === focus; }

  /* ---------------- Los días ---------------- */
  function renderDays() {
    $("[data-days]").innerHTML = [-6, -5, -4, -3, -2, -1, 0].map(function (off) {
      var l = A.all.filter(function (a) { return a.off === off; });
      var marks = l.filter(function (a) { return a.tone; }).slice(0, 6), plain = Math.min(8, l.length - marks.length);
      var bars = ""; for (var i = 0; i < plain; i++) bars += "<i></i>"; marks.forEach(function (a) { bars += '<i class="' + a.tone + '"></i>'; });
      return '<button class="tp-day' + (off === day ? " is-selected" : "") + '" data-day="' + off + '" aria-pressed="' + (off === day) + '"><span class="d">' + dayShort(off) + " · " + (q0.get("many") === "1" && off === day ? "2.340" : l.length) + '</span><span class="bars">' + bars + "</span></button>";
    }).join("");
    var s = $(".tp-day.is-selected"); if (s) s.scrollIntoView({ inline: "center", block: "nearest" });
  }

  /* ---------------- La pista ---------------- */
  /* 05 · R4.11: en el celular, como mucho seis columnas; el resto, juntas en «Otras N», que se abre al tocarla */
  var others = [], othersOpen = false, OTHERS = "__others";
  function laneOf(id) { return others.indexOf(id) >= 0 && !othersOpen ? OTHERS : id; }
  function laneX(id, w) { var i = lanes.indexOf(laneOf(id)), lw = (w - 46) / lanes.length; return 46 + (i + 0.5) * lw; }
  function render() {
    acts = A.all.filter(function (a) { return a.off === day; }).sort(function (x, y) { return x.t - y.t; });
    var info = A.dayInfo(day);
    $("[data-sub]").textContent = info.long.replace(/^./, function (c) { return c.toUpperCase(); }) + " · " + (q0.get("many") === "1" ? "2.340" : acts.length) + " acciones";
    var msg = $("[data-msg]");
    msg.innerHTML = "";
    if (q0.get("many") === "1") { acts = []; msg.innerHTML = '<div class="tp-msg"><div class="card"><div class="tile">' + FB.icon("rows-3", "icon") + '</div><div class="t-section">Demasiadas para la cinta</div><p>Este día tiene más de 2.000 acciones. Usá la lista con filtros.</p><button class="btn btn-dark" data-act="close">Ir a la lista</button></div></div>'; }
    else if (!acts.length) msg.innerHTML = '<div class="tp-msg"><div class="card"><div class="tile">' + FB.icon("calendar", "icon") + '</div><div class="t-section">Nadie hizo nada este día</div><p>Elegí otro día de arriba.</p></div></div>';
    // Una columna por persona que hizo o recibió algo; «Alguien sin entrar» y «El sistema», al final
    var count = {};
    acts.forEach(function (a) { [a.by, a.to].forEach(function (p) { if (p) count[p] = (count[p] || 0) + 1; }); });
    lanes = Object.keys(count).filter(function (p) { return !A.PEOPLE[p].anon && !A.PEOPLE[p].system; }).sort(function (x, y) { return count[y] - count[x]; });
    ["anon", "system"].forEach(function (p) { if (count[p]) lanes.push(p); });
    var all = lanes.slice().sort(function (x, y) { return count[y] - count[x]; });
    others = all.length > 6 ? all.slice(6) : [];
    if (others.length && !othersOpen) lanes = lanes.filter(function (p) { return others.indexOf(p) < 0; }).concat([OTHERS]);
    if (focus && lanes.indexOf(focus) < 0 && others.indexOf(focus) < 0) focus = null;
    $(".tp-lanes").style.visibility = acts.length ? "" : "hidden";
    $(".tp-lanes .who").style.gridTemplateColumns = "repeat(" + Math.max(1, lanes.length) + ", 1fr)";
    $(".tp-lanes").style.gridTemplateColumns = "46px 1fr";
    $("[data-lanes]").innerHTML = lanes.map(function (p) {
      if (p === OTHERS) return '<button class="tp-lane-h tp-others" data-others aria-label="Abrir las otras ' + others.length + '"><span class="avatar">+' + others.length + '</span><span class="nm">Otras ' + others.length + "</span></button>";
      var P = A.PEOPLE[p];
      return '<button class="tp-lane-h' + (focus === p ? " is-focus" : "") + '" data-lane="' + p + '" aria-pressed="' + (focus === p) + '" aria-label="Solo ' + esc(P.name) + '"><span class="avatar ' + (P.system ? "sys" : P.anon ? "anon" : P.off ? "off" : "pine") + '">' + initials(p) + '</span><span class="nm">' + esc(shortName(p)) + "</span></button>";
    }).join("");
    if (othersOpen && others.length) $("[data-lanes]").insertAdjacentHTML("beforeend", "");
    var jb = $(".tp-join"); if (jb) jb.remove();
    if (othersOpen && others.length) $(".tp-lanes").insertAdjacentHTML("afterend", '<button class="btn sm tp-join" data-join>' + FB.icon("layers", "icon-s") + "Juntar las otras " + others.length + "</button>");
    $(".tp").classList.toggle("has-focus", !!focus);
    $("[data-focus-slot]").innerHTML = "";
    // Las alturas: el tiempo de arriba hacia abajo, sin que dos acciones se pisen; los huecos largos se dicen
    var wrapH = $(".tp-wrap").clientHeight, w = $(".tp-track").clientWidth, y = wrapH / 2, html = "", prev = null;
    lanes.forEach(function (p) { html += '<span class="tp-rail" style="left:' + laneX(p, w) + 'px"></span>'; });
    acts.forEach(function (a) {
      if (prev) {
        var g = a.t - prev.t, dy = Math.max(34, Math.min(96, g * 3));
        if (g >= 30) { dy = 84; html += '<div class="tp-gap" style="top:' + (y + dy / 2 - 11) + 'px"><span>' + (g >= 60 ? Math.floor(g / 60) + " h" + (g % 60 ? " " + (g % 60) + " min" : "") : g + " min") + " sin nada</span></div>"; }
        y += dy;
      }
      a._y = y;
      var out = inFocus(a) ? "" : " out", tone = a.tone || "";
      var x = laneX(a.by, w);
      if (a.to && a.to !== a.by) {
        var x2 = laneX(a.to, w), l = Math.min(x, x2), r = Math.max(x, x2);
        html += '<span class="tp-link ' + tone + out + '" data-l="' + a.id + '" style="top:' + y + "px;left:" + l + "px;width:" + (r - l) + 'px"></span>';
        html += '<span class="tp-end ' + tone + out + '" data-e="' + a.id + '" style="top:' + y + "px;left:" + x2 + 'px"></span>';
      }
      html += '<span class="tp-hm' + out + '" data-h="' + a.id + '" style="top:' + y + 'px">' + FB.time(a.hm) + "</span>";
      html += '<span class="tp-dot ' + tone + out + '" data-d="' + a.id + '" style="top:' + y + "px;left:" + x + 'px"></span>';
      prev = a;
    });
    $("[data-track]").style.height = (y + wrapH / 2) + "px";
    $("[data-track]").innerHTML = html;
    if (!acts.length) { $("[data-in]").innerHTML = '<p class="phrase t-detail" style="margin:0">Sin acciones para mostrar.</p>'; $$(".tp-ctrl .btn").forEach(function (b) { b.disabled = true; }); cur = null; return; }
    $$(".tp-ctrl .btn").forEach(function (b) { b.disabled = false; });
  }
  function goTo(id, smooth) {
    var a = acts.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    var sc = $(".tp-scroll"), top = a._y - $(".tp-wrap").clientHeight / 2;
    lockScroll = true;
    sc.scrollTo({ top: top, behavior: smooth && !reduce() ? "smooth" : "auto" });
    setTimeout(function () { lockScroll = false; }, smooth && !reduce() ? 420 : 30);
    mark(id);
  }
  function mark(id) {
    if (id === cur) return;
    cur = id; if (touched) FB.vibrate(6);
    $$(".tp-track .is-now").forEach(function (el) { el.classList.remove("is-now"); });
    ["d", "h", "l", "e"].forEach(function (k) { var el = $('[data-' + k + '="' + id + '"]'); if (el) el.classList.add("is-now"); });
    var a = acts.filter(function (x) { return x.id === id; })[0];
    var t = A.TYPES[a.type], who = A.PEOPLE[a.by];
    var tag = a.tone === "red" ? '<span class="pill error sm">Borra o saca</span>' : a.tone === "amber" ? '<span class="pill urgent sm">' + (t.group === "Rechazos" ? "Rechazado" : "Sin confirmar") + "</span>" : '<span class="pill sm">' + FB.icon(t.icon, "icon-s") + esc(t.group) + "</span>";
    var text = a.text.charAt(0).toLowerCase() + a.text.slice(1);
    var sub = $("[data-subtitle]");
    sub.className = "tp-sub " + (a.tone || "");
    var ch = (a.changes || []).slice(0, 1).map(function (c) { return '<div class="chg"><span class="k">' + esc(c[0]) + '</span><span class="v">' + (c[1] !== "—" ? '<span class="was">' + esc(c[1]) + "</span>" + FB.icon("arrow-right", "icon-s") : "") + "<span>" + (c[2] === "—" ? "ya no está" : esc(c[2])) + "</span></span></div>"; }).join("");
    if (!ch && a.why) ch = '<div class="chg"><span class="k">Por qué</span><span class="v">' + esc(a.why) + "</span></div>";
    if (!ch && a.personal) ch = '<div class="chg"><span class="k">Qué cambió</span><span class="v">' + a.personal.join(" y ") + " (sin sus valores)</span></div>";
    var when = a.offline && a.offline.unconfirmed ? "Hora del celular<br>sin confirmar" : dayShort(a.off) + "<br>hora del servidor";
    $("[data-in]").innerHTML = '<div class="in swap"><div class="l1"><span class="big">' + FB.time(a.hm) + '</span><span class="when">' + when + "</span>" + tag + "</div>" +
      '<p class="phrase"><b>' + esc(A.nameOf(a.by, a.byWas)) + "</b> · " + esc(text) + "</p>" + ch +
      '<div class="from">' + FB.icon(a.dev.kind === "Celular" ? "smartphone" : "monitor", "icon-s") + a.dev.kind + (a.dev.name ? " · " + esc(a.dev.name) : "") + " · " + a.dev.ip + (a.offline ? " · sin conexión" : "") + "</div></div>";
    FB.decorate($("[data-in]"));
  }
  function visible() { return acts.filter(inFocus); }
  function step(k) {
    var v = visible(), i = v.map(function (a) { return a.id; }).indexOf(cur);
    if (i < 0) { var c = acts.filter(function (a) { return a.id === cur; })[0]; i = v.filter(function (a) { return c && a.t <= c.t; }).length - (k > 0 ? 1 : 0); }
    var n = v[i + k]; if (n) { goTo(n.id, true); return true; } return false;
  }
  function stop() { if (!playing) return; clearInterval(playing); playing = null; var b = $('[data-act="play"]'); b.innerHTML = FB.icon("play", "icon") + "<span>Reproducir el día</span>"; }
  function play() {
    if (playing) { stop(); return; }
    var v = visible(); if (!v.length) return;
    if (v[v.length - 1].id === cur) goTo(v[0].id, false);
    $('[data-act="play"]').innerHTML = FB.icon("pause", "icon") + "<span>Pausa</span>";
    playing = setInterval(function () { if (!step(1)) stop(); }, 1000);
  }
  function setDay(off) {
    stop(); day = off; cur = null;
    renderDays(); render();
    var l = visible()[visible().length - 1] || acts[acts.length - 1]; if (l) goTo(l.id, false);
    if (!reduce()) $("[data-track]").animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
  function close() { stop(); FB.go("audit-log", "pop"); }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    if (!FB.can("viewAudit")) { FB.noPermission($(".ph-scroll"), { screen: "ver quién hizo qué", permission: "Ver quién hizo qué" }); return; }
    document.addEventListener("pointerdown", function () { touched = true; }, true);
    var light = $("[data-light]");
    function paintLight() { var off = FB.offline(); light.className = "light" + (off ? " off" : ""); light.innerHTML = '<span class="dot ' + (off ? "urgent" : "success") + '"></span>' + (off ? "Sin conexión" : "En línea"); }
    paintLight(); FB.on(paintLight);
    // Como en la computadora (Quién hizo qué, «La cinta con demasiadas acciones»)
    FB.addState({ id: "many", label: "La cinta", value: q0.get("many") === "1" ? "1" : "", options: [["", "Con acciones"], ["1", "Con demasiadas acciones (más de 2.000)"]], onChange: function (v) { FB.reloadWith("many", v); } });
    renderDays(); render();
    var last = acts[acts.length - 1]; if (last) goTo(last.id, false);
    window.addEventListener("resize", function () { var k = cur; cur = null; render(); if (k) goTo(k, false); });

    // Lo que queda en la franja del medio es «ahora»; al soltar, se pega a la más cercana
    var sc = $(".tp-scroll"), pend = false;
    sc.addEventListener("scroll", function () {
      if (pend || lockScroll) return; pend = true;
      requestAnimationFrame(function () {
        pend = false;
        var mid = sc.scrollTop + $(".tp-wrap").clientHeight / 2, best = null, d = 1e9;
        visible().forEach(function (a) { var dd = Math.abs(a._y - mid); if (dd < d) { d = dd; best = a; } });
        if (best) mark(best.id);
        clearTimeout(snapT); snapT = setTimeout(function () { if (best && !lockScroll) goTo(best.id, true); }, 160);
      });
    }, { passive: true });
    sc.addEventListener("pointerdown", stop);

    // Deslizar el subtítulo a los costados: la siguiente o la anterior
    (function () {
      var x0 = null, s = $("[data-subtitle]");
      s.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; x0 = e.clientX; });
      s.addEventListener("pointerup", function (e) { if (x0 == null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) { stop(); step(dx < 0 ? 1 : -1); } });
    })();
    document.addEventListener("click", function (e) {
      if (e.target.closest(".layer-root")) return;
      var d = e.target.closest("[data-day]"); if (d) { setDay(+d.dataset.day); return; }
      var ot = e.target.closest("[data-others]");
      if (ot) { stop(); var k0 = cur; othersOpen = true; cur = null; render(); if (k0) goTo(k0, false); FB.toast("Las otras " + others.length + ", una por columna. Tocá «Juntar» para volver a seis", { icon: "users", ms: 2600 }); return; }
      var jn = e.target.closest("[data-join]");
      if (jn) { stop(); var k1 = cur; othersOpen = false; cur = null; render(); if (k1) goTo(k1, false); return; }
      var ln = e.target.closest("[data-lane]");
      if (ln) {
        stop(); var k = cur, who = ln.dataset.lane;
        focus = focus === who ? null : who; cur = null; render();
        var v = visible(), c = acts.filter(function (a) { return a.id === k; })[0];
        var target = focus ? (v.filter(function (a) { return c && a.t >= c.t; })[0] || v[v.length - 1]) : c;
        if (target) goTo(target.id, false);
        FB.toast(focus ? "Solo lo de " + esc(shortName(focus)) + ". Tocala de nuevo para soltarla" : "Otra vez todos", { icon: "list-filter", ms: 2200 });
        return;
      }
      var dot = e.target.closest("[data-d]"); if (dot) { stop(); goTo(dot.dataset.d, true); return; }
      var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      if (b.dataset.act === "close") close();
      if (b.dataset.act === "prev") { stop(); step(-1); }
      if (b.dataset.act === "next") { stop(); step(1); }
      if (b.dataset.act === "play") play();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { if (focus) { $('[data-lane="' + focus + '"]').click(); } else close(); }
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); stop(); step(1); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); stop(); step(-1); }
    });
  });
})();
