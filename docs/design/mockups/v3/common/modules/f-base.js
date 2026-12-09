/* Bloque F · Lo común a la registradora y a la oficina (Caja y Negocio).
   No cambia el kit: suma lo que estas pantallas comparten.

     window.F3.dial(stops)          la perilla del período, la misma de Resumen (overview), con las paradas que pida la pantalla
     window.F3.head(main, o)        arriba de una pestaña de Negocio: la perilla (o lo que la reemplaza), «Actualizar» con la hora
                                    y el cajón «Otras cosas»
     window.F3.cur()                el período elegido: vale para todas las pestañas hasta que se cambia (14 · R10.1)
     window.F3.flap(texto)          el contador de paletas
     window.F3.cmp(a, b, contra)    la comparación con su flecha
     window.F3.explain(…)           «¿De dónde sale?»: la tira de la sumadora de un número (00 · R8.1)
     window.F3.hidden()             el importe tapado con cinta de papel (11 · R1.3)
     window.F3.bar(parte)           la barra fina de una fila de tabla (no es gráfico, 14 · R9.7)

   También suma los ids del bloque a window.V3_READY, para que las pantallas se abran entre sí. */
(function () {
  "use strict";
  var V3 = window.V3, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var MINE = ["close-register", "register-closings", "register-adjustment", "business-sales", "business-purchases", "inventory", "expenses", "accountant", "suppliers-debt", "not-sold"];
  var R = window.V3_READY = window.V3_READY || [];
  MINE.forEach(function (id) { if (R.indexOf(id) < 0) R.push(id); });

  var F = window.F3 = {};
  F.svg = function (vb, inner, cls) { return '<svg viewBox="' + vb + '"' + (cls ? ' class="' + cls + '"' : "") + ' aria-hidden="true">' + inner + "</svg>"; };
  F.INK = "#2a2119";
  F.C = V3.S["case"];

  /* ---------------- Los períodos (14 · R10.1, R10.2): los mismos números que Resumen ---------------- */
  F.PER = {
    today: { name: "Hoy", key: "H", label: "hoy, hasta las 11:58", prevLabel: "ayer hasta las 11:58", lyLabel: "el 8/12/2025 hasta las 11:58", total: 486000, prev: 512000, ly: 401000, n: 38, pn: 41, lyn: 33 },
    week: { name: "Semana", key: "S", label: "esta semana (lunes 7 y martes 8)", prevLabel: "el lunes 30/11 y el martes 1/12", lyLabel: "el 8 y el 9/12/2025", total: 1444000, prev: 1252000, ly: 1212000, n: 112, pn: 101, lyn: 96 },
    month: { name: "Mes", key: "M", label: "este mes (del 1 al 8 de diciembre)", prevLabel: "del 1 al 8 de noviembre", lyLabel: "del 1 al 8 de diciembre de 2025", total: 5434000, prev: 4640000, ly: 4120000, n: 412, pn: 371, lyn: 330 },
    year: { name: "Año", key: "A", label: "este año (de enero al 8 de diciembre)", prevLabel: "de enero al 8/12/2025", lyLabel: null, total: 186420000, prev: 151300000, ly: null, n: 14215, pn: 12260, lyn: null },
    range: { name: "Rango", key: "R", label: "del 15 al 30 de noviembre", prevLabel: "del 30/10 al 14/11", lyLabel: "del 15 al 30/11/2025", total: 12460000, prev: 11980000, ly: 10120000, n: 931, pn: 902, lyn: 790 }
  };
  var KEY = "f3-period";
  F.curId = function () { var v = null; try { v = sessionStorage.getItem(KEY); } catch (e) { } return F.PER[v] ? v : "month"; };
  F.cur = function () { var id = F.curId(), p = F.PER[id]; p.id = id; p.k = p.total / F.PER.month.total; return p; };
  F.setPer = function (id) { try { sessionStorage.setItem(KEY, id); } catch (e) { } };

  /* Reparte un total entre filas, en proporción, y deja que la suma cierre (redondeo a $ 100) */
  F.split = function (rows, total, idx) {
    var base = rows.reduce(function (a, r) { return a + r[idx]; }, 0) || 1, out = rows.map(function (r) { var c = r.slice(); c[idx] = Math.round(r[idx] * total / base / 100) * 100; return c; });
    var diff = total - out.reduce(function (a, r) { return a + r[idx]; }, 0); if (out.length) { var big = 0; out.forEach(function (r, i) { if (r[idx] > out[big][idx]) big = i; }); out[big][idx] += diff; }
    return out;
  };
  F.splitN = function (rows, total, idx) {
    var base = rows.reduce(function (a, r) { return a + r[idx]; }, 0) || 1, out = rows.map(function (r) { var c = r.slice(); c[idx] = Math.round(r[idx] * total / base); return c; });
    var diff = total - out.reduce(function (a, r) { return a + r[idx]; }, 0); if (out.length) { var big = 0; out.forEach(function (r, i) { if (r[idx] > out[big][idx]) big = i; }); out[big][idx] += diff; }
    return out;
  };

  /* ---------------- La perilla del período: la misma pieza de Resumen ---------------- */
  var ANG = {};
  F.dial = function (stops) {
    var spread = { 5: [-78, -40, 0, 40, 78], 4: [-66, -22, 22, 66], 3: [-50, 0, 50] }[stops.length];
    var rx = PH ? 118 : 128, ry = 50;
    return '<div class="dial-plate f-dial"><span class="dial-ttl">Período</span><div class="dial">' + stops.map(function (id, i) {
      var a = spread[i] * Math.PI / 180, x = Math.sin(a) * rx, y = -Math.cos(a) * ry;
      ANG[id] = Math.atan2(x, -y) * 180 / Math.PI;
      return '<button class="dial-stop" data-per="' + id + '" style="--x:' + x.toFixed(1) + "px;--y:" + y.toFixed(1) + 'px"><span class="dk">' + F.PER[id].key + "</span>" + F.PER[id].name + "</button>";
    }).join("") + '<button class="knob-big" data-pk data-key="P" title="El período (Alt + P y la letra)"><span class="pointer" data-ptr></span></button></div></div>';
  };
  F.wireDial = function (root, stops, onPick) {
    var awaitP = false;
    function show(id) {
      var p = $("[data-ptr]", root); if (p) p.style.transform = "rotate(" + (ANG[id] || 0) + "deg)";
      $$("[data-per]", root).forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-per") === id); });
    }
    function pick(id) {
      if (id === "range") { rangeSheet(function () { F.setPer("range"); show("range"); onPick("range"); }); return; }
      F.setPer(id); show(id); onPick(id);
    }
    $$("[data-per]", root).forEach(function (b) { b.onclick = function () { pick(b.getAttribute("data-per")); }; });
    var kb = $("[data-pk]", root); if (kb) kb.onclick = function () { awaitP = true; document.body.classList.add("await-p"); V3.note("Tocá la letra del período: " + stops.map(function (s) { return F.PER[s].key; }).join(", ") + "."); };
    document.addEventListener("keydown", function (e) {
      if (!awaitP || e.altKey || e.key === "Alt") return;
      var k = e.key.toUpperCase(), id = stops.filter(function (x) { return F.PER[x].key === k; })[0];
      awaitP = false; document.body.classList.remove("await-p");
      if (id) { e.preventDefault(); pick(id); }
    });
    var c = stops.indexOf(F.curId()) >= 0 ? F.curId() : "month";
    show(c);
    return { pick: pick, show: show };
  };
  function rangeSheet(ok) {
    var s = V3.sheet({ title: "Un rango de fechas", width: 460, icon: icon("calendar"),
      body: '<div class="f-range"><label class="field"><span class="muted">Desde</span><input type="date" id="fd1" value="2026-11-15" max="2026-12-08"></label><label class="field"><span class="muted">Hasta</span><input type="date" id="fd2" value="2026-11-30" max="2026-12-08"></label></div>',
      foot: '<button class="btn main" data-ok>' + icon("check") + "Ver ese rango</button>" });
    $("[data-ok]", s.el).onclick = function () { s.close(); ok(); };
  }
  F.rangeSheet = rangeSheet;

  /* ---------------- Arriba de cada pestaña de Negocio ---------------- */
  F.head = function (m, o) {
    var top = h('<div class="f-top"></div>');
    if (o.left) top.appendChild(typeof o.left === "string" ? h(o.left) : o.left);
    else if (o.stops) top.appendChild(h(F.dial(o.stops)));
    top.appendChild(h('<div class="f-refresh"><button class="btn sm" data-refresh>' + icon("refresh") + 'Actualizar</button><small>Números de las <b data-hour>11:58</b></small></div>'));
    if (o.main) top.appendChild(o.main);
    if (o.cajon) top.appendChild(V3.cajon(o.cajon));
    m.appendChild(top);
    var rb = $("[data-refresh]", top);
    rb.onclick = function () { V3.busy(rb, 1300, "Trayendo los números…").then(function () { $("[data-hour]", top).textContent = "12:04"; if (o.onRefresh) o.onRefresh(); V3.note("Listo: números de las 12:04."); }); };
    if (o.stops) F.wireDial(top, o.stops, o.onPick);
    return top;
  };
  F.refreshItem = function () { return { label: "Actualizar", icon: "refresh", letter: "A", onClick: function () { var b = $("[data-refresh]"); if (b) b.click(); } }; };
  F.down = function (name) { V3.note("Se bajó «" + name + "», con los números que estás viendo."); };

  /* ---------------- Piezas chicas ---------------- */
  F.flap = function (str) { return '<span class="flap-row">' + String(str).split("").map(function (ch, i) { return ch === " " ? '<span class="fgap"></span>' : '<span class="fl" style="--i:' + i + '"><span>' + esc(ch) + "</span></span>"; }).join("") + "</span>"; };
  F.pct = function (a, b) { if (b == null) return null; if (!b) return "sin datos"; return Math.round((a - b) / b * 100); };
  F.cmp = function (a, b, label, cls) {
    var v = F.pct(a, b); if (v === null) return "";
    if (v === "sin datos") return '<div class="cmp ' + (cls || "") + '"><span class="arr flat">·</span>sin datos ' + esc(label) + "</div>";
    return '<div class="cmp ' + (cls || "") + '"><span class="arr ' + (v >= 0 ? "up" : "down") + '">' + (v >= 0 ? "▲" : "▼") + " " + Math.abs(v) + ' %</span><span class="vs">contra ' + esc(label) + "</span></div>";
  };
  F.bar = function (part, tone) { return '<span class="f-bar"><i style="transform:scaleX(' + Math.max(0, Math.min(1, part)).toFixed(3) + ')' + (tone ? ";background:" + tone : "") + '"></i></span>'; };
  F.hidden = function () { return '<span class="f-taped" title="Tapado: lo ve quien tiene «Ver la deuda con proveedores»"><span>$ ••••••</span></span>'; };
  F.explain = function (title, rows, note, foot) {
    var s = V3.sheet({ title: title, width: 500, icon: icon("info"), body:
      '<div class="adding-tape">' + rows.map(function (r) { return r.total ? '<div class="at-total"><span>' + esc(r[0]) + "</span><b>" + r[1] + "</b></div>" : '<div class="at-row' + (r.zero ? " zero" : "") + '"><span>' + esc(r[0]) + "</span><b>" + r[1] + "</b></div>"; }).join("") + "</div>" +
      (note ? '<p class="muted">' + note + "</p>" : ""), foot: foot || false });
    return s;
  };
  /* Una tabla en un papel con la esquina doblada: atrás, «Bajar planilla» (el «…» de cada tabla, 14 · R9.8) */
  F.flipCard = function (o) {
    var acts = o.actions || [{ label: "Bajar planilla", icon: "download", onClick: function () { F.down(o.file || "planilla.xlsx"); } }];
    var el = h('<div class="flip f-card ' + (o.cls || "") + '"><div class="flip-inner"><div class="face front">' + o.front +
      '<button class="dogear" data-flip title="Dar vuelta: más cosas (Alt + .)"><span class="sr">Dar vuelta</span></button></div>' +
      '<div class="face back"><div class="back-title"><span>' + esc(o.backTitle || "Del otro lado") + '</span><button class="btn ghost sm" data-unflip>' + icon("flip") + "Dar vuelta</button></div>" +
      acts.map(function (a, i) { return '<button class="stamp" data-fact="' + i + '">' + icon(a.icon || "chevR") + esc(a.label) + "</button>"; }).join("") + "</div></div></div>");
    $$("[data-fact]", el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); el.classList.toggle("is-flipped", false); acts[+b.getAttribute("data-fact")].onClick(); }; });
    return el;
  };
  /* Un selector de pocas opciones que se ve como una corredera de bronce con muescas */
  F.slider = function (name, opts, on, key) {
    return '<div class="f-slide" role="radiogroup" aria-label="' + esc(name) + '"><span class="fs-name">' + esc(name) + '</span><span class="fs-track" style="--n:' + opts.length + ';--i:' + Math.max(0, opts.map(function (o) { return o[0]; }).indexOf(on)) + '"><span class="fs-knob"></span>' +
      opts.map(function (o) { return '<button class="fs-opt' + (o[0] === on ? " is-on" : "") + '" data-opt="' + o[0] + '" role="radio" aria-checked="' + (o[0] === on) + '">' + esc(o[1]) + "</button>"; }).join("") + "</span>" + (key ? '<button class="sr" data-key="' + key + '" data-cycle>' + esc(name) + "</button>" : "") + "</div>";
  };
  F.wireSlider = function (root, onPick) {
    var opts = $$("[data-opt]", root);
    function set(b) { var i = opts.indexOf(b); $(".fs-track", root).style.setProperty("--i", i); opts.forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-checked", x === b); }); onPick(b.getAttribute("data-opt")); }
    opts.forEach(function (b) { b.onclick = function () { set(b); }; });
    var cy = $("[data-cycle]", root); if (cy) cy.onclick = function () { var i = opts.indexOf($(".fs-opt.is-on", root)); set(opts[(i + 1) % opts.length]); };
  };
  /* Elegir de una lista corta: una hoja con sellos */
  F.pick = function (title, list, cur, onPick) {
    var s = V3.sheet({ title: title, width: 520, body: '<div class="f-pick">' + list.map(function (x) { return '<button class="stamp' + (x[0] === cur ? " is-on" : "") + '" data-p="' + esc(x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>", foot: false });
    $$("[data-p]", s.el).forEach(function (b) { b.onclick = function () { s.close(); onPick(b.getAttribute("data-p")); }; });
  };
  F.photo = function (ph) { return ph ? '<span class="thumb"><img src="../../common/photos/' + ph + '.webp" alt=""></span>' : '<span class="thumb empty">' + icon("box") + "</span>"; };
  F.whatsapp = function () { return F.svg("0 0 24 24", '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z" fill="#25d366"/><path d="M8.6 7.4c.3-.6.6-.6.9-.6h.7c.2 0 .5 0 .7.6l1 2.3c.1.3 0 .5-.1.7l-.6.7c-.2.2-.2.4 0 .7.7 1.2 1.7 2.1 2.9 2.7.3.1.5.1.7-.1l.8-.9c.2-.3.5-.3.8-.2l2.2 1c.3.2.5.3.5.6 0 .4-.1 1.4-.9 2-.8.6-1.8.8-2.9.4-3.2-1-5.6-3.5-6.7-6.6-.4-1.2-.2-2.4.4-3.3z" fill="#fff"/>', "f-wa"); };
})();
