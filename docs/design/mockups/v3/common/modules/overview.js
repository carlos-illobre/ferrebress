/* overview · Negocio → Resumen (14 · pantalla 7): cómo va el negocio.
   La oficina del fondo. Arriba, la perilla del período (hoy, semana, mes, año, rango), como la de una radio vieja.
   El pizarrón con el resumen escrito con tiza; los tres contadores de paletas que dan vuelta (vendido, ventas,
   promedio); el único gráfico, en papel milimetrado, que se da vuelta y es una tabla; la balanza de la ganancia
   contra los gastos; y las dos notas pinchadas: lo que se les debe a los proveedores y lo que deben los clientes.
   Cada número lleva a su pestaña. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var PROFIT = V3.can("Ver la ganancia"), DEBT = PROFIT || V3.can("Ver la deuda con proveedores");
  var MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  var P = {
    today: { name: "Hoy", key: "H", label: "hoy, hasta las 11:58", prevLabel: "ayer hasta las 11:58", lyLabel: "el martes 9 de diciembre de 2025 hasta las 11:58",
      total: 486000, prev: 512000, ly: 401000, n: 38, pn: 41, lyn: 33, bars: [486000], pbars: [512000], ticks: ["Hoy"], ptick: "ayer" },
    week: { name: "Semana", key: "S", label: "esta semana (lunes 7 y martes 8)", prevLabel: "el lunes 30 y el martes 1", lyLabel: "el lunes 8 y el martes 9 de diciembre de 2025",
      total: 1444000, prev: 1252000, ly: 1212000, n: 112, pn: 101, lyn: 96, bars: [958000, 486000, 0, 0, 0, 0, 0], pbars: [640000, 612000, 731000, 845000, 698000, 1104000, 0], ticks: ["lu", "ma", "mi", "ju", "vi", "sá", "do"] },
    month: { name: "Mes", key: "M", label: "este mes (del 1 al 8 de diciembre)", prevLabel: "del 1 al 8 de noviembre", lyLabel: "del 1 al 8 de diciembre de 2025",
      total: 0, prev: 4640000, ly: 4120000, n: 412, pn: 371, lyn: 330 },
    year: { name: "Año", key: "A", label: "este año (de enero al 8 de diciembre)", prevLabel: "de enero al 8 de diciembre de 2025", lyLabel: null,
      total: 186420000, prev: 151300000, ly: null, n: 14215, pn: 12260, lyn: null,
      bars: [11800000, 12900000, 15100000, 14600000, 16200000, 15800000, 17100000, 18400000, 17900000, 19300000, 21900000, 5434000],
      pbars: [9900000, 10400000, 12100000, 11800000, 13200000, 12600000, 13900000, 14800000, 14400000, 15900000, 17200000, 19800000], ticks: MONTHS },
    range: { name: "Rango", key: "R" }
  };
  P.month.bars = D.BIZ.now.slice(); P.month.pbars = D.BIZ.prev.slice(); P.month.total = P.month.bars.reduce(function (a, b) { return a + b; }, 0);
  P.month.ticks = P.month.pbars.map(function (_, i) { return String(i + 1); });
  var ORDER = ["today", "week", "month", "year", "range"];
  var st = { p: C === "today" ? "today" : C === "empty" ? "range" : "month", profit: C === "profit", table: C === "table", awaitP: false };
  var CUS = D.CUSTOMERS || [], owed = CUS.reduce(function (a, c) { return a + (c.debt || 0); }, 0), late = CUS.reduce(function (a, c) { return a + (c.lateAmount || 0); }, 0), favor = CUS.reduce(function (a, c) { return a + (c.credit || 0); }, 0);
  var main, ANG = {};

  V3.screen({
    id: "overview", drawer: "overview", title: "Cómo va el negocio", perm: "Ver cómo va el negocio", needsNet: true,
    cases: [["today", "Período «hoy»"], ["profit", "Con la ganancia en el gráfico"], ["table", "El gráfico dado vuelta: la tabla"], ["empty", "Un rango sin ventas"]],
    render: function (m) {
      main = m; m.classList.add("ov-screen");
      m.innerHTML =
        '<div class="ov-top">' + dialHtml() +
          '<div class="refresh"><button class="btn sm" data-refresh>' + icon("refresh") + 'Actualizar</button><small>Números de las <b id="hour">11:58</b></small></div></div>' +
        '<section class="ov-main"><div class="flaps" id="flaps"></div>' +
          '<div class="graph-card" id="graph"></div></section>' +
        '<aside class="ov-side"><div class="chalkboard tex-chalk" id="words"></div>' +
          (PROFIT ? '<div class="scale-card" id="scale"></div>' : "") +
          (DEBT ? '<div class="notes" id="notes"></div>' : "") + "</aside>";
      if (PH) { var side = $(".ov-side", m), mainS = $(".ov-main", m); m.insertBefore($("#words", m), mainS); }
      $$("[data-per]", m).forEach(function (b) { b.onclick = function () { pick(b.getAttribute("data-per")); }; });
      $("[data-refresh]", m).onclick = function () { var b = this; V3.busy(b, 1300, "Trayendo los números…").then(function () { $("#hour", main).textContent = "12:04"; draw(); V3.note("Listo: números de las 12:04."); }); };
      $("[data-pk]", m).onclick = function () { st.awaitP = true; document.body.classList.add("await-p"); V3.note("Tocá la letra del período: H, S, M, A o R."); };
      document.addEventListener("keydown", function (e) {
        if (!st.awaitP || e.altKey) return;
        var k = e.key.toUpperCase(), id = ORDER.filter(function (x) { return P[x].key === k; })[0];
        st.awaitP = false; document.body.classList.remove("await-p");
        if (id) { e.preventDefault(); pick(id); }
      });
      var cj = V3.cajon([{ title: "Los números", items: [{ label: "Actualizar", icon: "refresh", onClick: function () { $("[data-refresh]", main).click(); } }] },
        { title: "El gráfico", items: [{ label: st.table ? "Verlo como gráfico" : "Verlo como tabla", icon: "flip", onClick: function () { st.table = !st.table; drawGraph(); } }, { label: "Bajar la planilla", icon: "download", onClick: function () { V3.note("Se bajó «resumen-diciembre.xlsx», con los números que estás viendo."); } }] }]);
      $(".ov-top", m).appendChild(cj);
      draw();
      if (st.p === "range" && C === "empty") rangeSheet(true);
    }
  });

  function dialHtml() {
    var deg = { today: -78, week: -40, month: 0, year: 40, range: 78 }, rx = PH ? 118 : 128, ry = 50;
    return '<div class="dial-plate"><span class="dial-ttl">Período</span><div class="dial">' + ORDER.map(function (id) {
      var a = deg[id] * Math.PI / 180, x = Math.sin(a) * rx, y = -Math.cos(a) * ry;
      ANG[id] = Math.atan2(x, -y) * 180 / Math.PI;
      return '<button class="dial-stop" data-per="' + id + '" style="--x:' + x.toFixed(1) + "px;--y:" + y.toFixed(1) + 'px"><span class="dk">' + P[id].key + "</span>" + P[id].name + "</button>";
    }).join("") + '<button class="knob-big" data-pk data-key="P" title="El período (Alt + P y la letra)"><span class="pointer" id="ptr"></span></button></div></div>';
  }
  function pick(id) {
    if (id === "range") { rangeSheet(false); return; }
    st.p = id; st.range = null; draw();
  }
  function rangeSheet(empty) {
    var s = V3.sheet({ title: "Un rango de fechas", width: 460, icon: icon("calendar"),
      body: '<div class="range-row"><label class="field"><span class="muted">Desde</span><input type="date" id="d1" value="' + (empty ? "2026-12-06" : "2026-11-15") + '"></label><label class="field"><span class="muted">Hasta</span><input type="date" id="d2" value="' + (empty ? "2026-12-06" : "2026-11-30") + '"></label></div>',
      foot: '<button class="btn main" data-ok>' + icon("check") + "Ver ese rango</button>" });
    $("[data-ok]", s.el).onclick = function () { st.p = "range"; st.range = { from: $("#d1", s.el).value, to: $("#d2", s.el).value, empty: $("#d1", s.el).value === "2026-12-06" && $("#d2", s.el).value === "2026-12-06" }; s.close(); draw(); };
    if (empty) setTimeout(function () { $("[data-ok]", s.el).click(); }, 200);
  }
  function cur() {
    if (st.p !== "range") return P[st.p];
    var r = st.range || {};
    if (r.empty) return { name: "Rango", label: "el domingo 6 de diciembre", empty: true };
    var M = P.month;
    return { name: "Rango", label: "del 15 al 30 de noviembre", prevLabel: "del 30 de octubre al 14 de noviembre", lyLabel: "del 15 al 30 de noviembre de 2025", total: 12460000, prev: 11980000, ly: 10120000, n: 931, pn: 902, lyn: 790,
      bars: M.pbars.slice(14), pbars: M.pbars.slice(0, 16), ticks: M.pbars.slice(14).map(function (_, i) { return String(15 + i); }) };
  }
  function pct(a, b) { if (b == null) return null; if (!b) return "sin datos"; var v = Math.round((a - b) / b * 100); return v; }
  function cmpHtml(a, b, label, cls) {
    var v = pct(a, b); if (v === null) return "";
    if (v === "sin datos") return '<div class="cmp ' + cls + '"><span class="arr flat">·</span>sin datos ' + esc(label) + "</div>";
    return '<div class="cmp ' + cls + '"><span class="arr ' + (v >= 0 ? "up" : "down") + '">' + (v >= 0 ? "▲" : "▼") + " " + Math.abs(v) + ' %</span><span class="vs">contra ' + esc(label) + "</span></div>";
  }
  function flap(str) { return '<span class="flap-row">' + String(str).split("").map(function (ch, i) { return ch === " " ? '<span class="fgap"></span>' : '<span class="fl" style="--i:' + i + '"><span>' + esc(ch) + "</span></span>"; }).join("") + "</span>"; }

  function draw() {
    var c = cur();
    var ang = ANG[st.p];
    $("#ptr", main).style.transform = "rotate(" + ang + "deg)";
    $$("[data-per]", main).forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-per") === st.p); });
    var f = $("#flaps", main);
    if (c.empty) {
      f.innerHTML = '<div class="empty-hint wide"><span class="hand">Ese día no hubo ventas</span><span>El domingo 6 el local estuvo cerrado. Elegí otro período con la perilla.</span><button class="btn sm" data-month>' + icon("calendar") + "Ver este mes</button></div>";
      $("[data-month]", f).onclick = function () { pick("month"); };
      $("#graph", main).innerHTML = ""; $("#graph", main).hidden = true;
      words(c); side(c); return;
    }
    $("#graph", main).hidden = false;
    var avg = Math.round(c.total / c.n), pavg = Math.round(c.prev / c.pn), lyavg = c.ly ? Math.round(c.ly / c.lyn) : null;
    var cards = [["Vendido", money(c.total), c.total, c.prev, c.ly, "business-sales"], ["Ventas", V3.num(c.n), c.n, c.pn, c.lyn, "business-sales"], ["Promedio por venta", money(avg), avg, pavg, lyavg, "business-sales"]];
    f.innerHTML = '<div class="flaps-ttl">' + esc(c.label.charAt(0).toUpperCase() + c.label.slice(1)) + "</div>" + cards.map(function (k, i) {
      return '<button class="flapcard" data-fc="' + i + '"><span class="fc-name">' + k[0] + "</span>" + flap(k[1]) +
        cmpHtml(k[2], k[3], c.prevLabel, "prev") + (PH ? "" : cmpHtml(k[2], k[4], c.lyLabel || "", "ly")) + "</button>";
    }).join("");
    $$("[data-fc]", f).forEach(function (b) { b.onclick = function () { explain(cards[+b.getAttribute("data-fc")], c); }; });
    drawGraph(); words(c); side(c);
  }
  function explain(k, c) {
    var s = V3.sheet({ title: k[0], width: 500, icon: icon("info"), body:
      '<div class="adding-tape ov-tape"><div class="at-row"><span>' + esc(c.label) + "</span><b>" + (k[0] === "Ventas" ? V3.num(k[2]) : money(k[2])) + "</b></div>" +
      '<div class="at-row"><span>' + esc(c.prevLabel) + "</span><b>" + (k[0] === "Ventas" ? V3.num(k[3]) : money(k[3])) + "</b></div>" +
      (k[4] != null ? '<div class="at-row"><span>' + esc(c.lyLabel) + "</span><b>" + (k[0] === "Ventas" ? V3.num(k[4]) : money(k[4])) + "</b></div>" : '<div class="at-row zero"><span>Con «este año», el período anterior y el del año pasado son el mismo.</span></div>') + "</div>" +
      '<p class="muted">' + (k[0] === "Vendido" ? "Lo cobrado por las ventas del período, con sus recargos y sin las devoluciones." : k[0] === "Ventas" ? "Cuántas ventas se emitieron en el período. Las que están en espera no cuentan." : "Lo vendido dividido por la cantidad de ventas.") + "</p>",
      foot: '<button class="btn main" data-go="' + k[5] + '">' + icon("chart") + "Ir a Ventas</button>" });
  }
  /* El único gráfico (R9.7, R10.4): en papel milimetrado; dado vuelta, una tabla */
  function drawGraph() {
    var c = cur(), g = $("#graph", main); if (c.empty) return;
    var n = Math.max(c.bars.length, c.pbars.length), mx = Math.max.apply(null, c.bars.concat(c.pbars)) || 1;
    var stepV = st.p === "year" ? 5000000 : st.p === "today" ? 200000 : 500000, lines = [];
    for (var v = stepV; v <= mx; v += stepV) lines.push(v);
    var head = '<div class="graph-head"><b>Ventas por ' + (st.p === "year" ? "mes" : st.p === "today" ? "día" : "día") + '</b><span class="key"><i class="k-now"></i>' + esc(c.name === "Mes" ? "Diciembre" : c.name === "Año" ? "2026" : c.name === "Semana" ? "Esta semana" : c.name === "Hoy" ? "Hoy" : "El rango") +
      '</span><span class="key"><i class="k-prev"></i>' + esc(c.name === "Mes" ? "Noviembre" : c.name === "Año" ? "2025" : c.name === "Semana" ? "La anterior" : c.name === "Hoy" ? "Ayer" : "El anterior") + "</span>" +
      (PROFIT ? '<button class="switch sm-switch" data-profit aria-pressed="' + st.profit + '"><span class="plate"></span>Ver la ganancia</button>' : "") +
      '<button class="btn ghost sm" data-table>' + icon("flip") + (st.table ? "Ver el gráfico" : "Ver la tabla") + "</button></div>";
    var body;
    if (!st.table) {
      body = '<div class="plot"><div class="ylines">' + lines.map(function (v) { return '<span style="bottom:' + (v / mx * 100) + '%"><i>' + short(v) + "</i></span>"; }).join("") + '</div><div class="bars" style="--n:' + n + '">';
      for (var i = 0; i < n; i++) {
        var a = c.bars[i], b = c.pbars[i];
        body += '<div class="bcol" title="' + (c.ticks ? c.ticks[i] : i + 1) + '">' + (b != null ? '<span class="pbar" style="height:' + (b / mx * 100) + '%"></span>' : "") +
          (a != null && a > 0 ? '<span class="nbar" style="height:' + (a / mx * 100) + "%;--d:" + i * 25 + 'ms">' + (st.profit ? '<span class="gain" style="height:' + D.BIZ.profitRate * 100 + '%"></span>' : "") + "</span>" : (a === 0 && i < c.bars.length ? '<span class="closed">cerrado</span>' : "")) +
          '<span class="tick">' + (c.ticks && (n <= 16 || i % 3 === 0 || i === c.bars.length - 1) ? c.ticks[i] : "") + "</span></div>";
      }
      body += "</div></div>";
    } else {
      body = '<div class="gtable"><table><thead><tr><th>' + (st.p === "year" ? "Mes" : "Día") + "</th><th>" + esc(c.name === "Mes" ? "Diciembre" : "Este período") + "</th><th>" + esc(c.name === "Mes" ? "Noviembre" : "El anterior") + "</th>" + (PROFIT && st.profit ? "<th>Ganancia</th>" : "") + "</tr></thead><tbody>";
      for (var j = 0; j < n; j++) body += "<tr><td>" + (c.ticks ? c.ticks[j] : j + 1) + "</td><td>" + (c.bars[j] != null ? money(c.bars[j]) : "—") + "</td><td>" + (c.pbars[j] != null ? money(c.pbars[j]) : "—") + "</td>" + (PROFIT && st.profit ? "<td>" + (c.bars[j] ? money(Math.round(c.bars[j] * D.BIZ.profitRate / 100) * 100) : "—") + "</td>" : "") + "</tr>";
      body += "</tbody></table></div>";
    }
    g.className = "graph-card" + (st.table ? " is-table" : "");
    g.innerHTML = head + body + '<button class="dogear" data-table2 title="Dar vuelta: la tabla"><span class="sr">Dar vuelta</span></button>';
    var pb = $("[data-profit]", g); if (pb) pb.onclick = function () { st.profit = !st.profit; drawGraph(); };
    $("[data-table]", g).onclick = $("[data-table2]", g).onclick = function () { st.table = !st.table; drawGraph(); };
  }
  function short(v) { var cur = PH ? "" : "$ "; return v >= 1000000 ? cur + String(+(v / 1000000).toFixed(1)).replace(".", ",") + " M" : cur + v / 1000 + " mil"; }

  /* El pizarrón: el resumen en palabras (R10.5), frases fijas */
  function words(c) {
    var w = $("#words", main), L = [];
    if (c.empty) L.push("Ese día no hubo ventas.");
    else {
      var v = pct(c.total, c.prev);
      L.push((c.name === "Hoy" ? "Hoy" : c.name === "Mes" ? "Diciembre" : c.name === "Año" ? "Este año" : c.name === "Semana" ? "Esta semana" : "En el rango") + " vendiste <b>" + money(c.total) + "</b>" + (typeof v === "number" ? ", un <b>" + Math.abs(v) + " % " + (v >= 0 ? "más" : "menos") + "</b> que " + esc(c.prevLabel) + "." : "."));
      L.push("Lo que más se usó para pagar: <b>efectivo</b>.");
      L.push("Lo más vendido: <b>tornillos autoperforantes</b>.");
      if (PROFIT) L.push("La ganancia bruta va <b>" + money(Math.round(c.total * D.BIZ.profitRate / 100) * 100) + "</b>; después de los gastos quedan <b>" + money(Math.round(c.total * D.BIZ.profitRate / 100) * 100 - 412300) + "</b>.");
      if (PROFIT && late) L.push("Los clientes atrasados deben <b>" + money(late) + "</b>.");
      if (DEBT) L.push("En 7 días vencen <b>" + money(640000) + "</b> con proveedores.");
    }
    w.innerHTML = '<span class="chalk-ttl">Cómo vamos</span><ul>' + L.map(function (x, i) { return '<li style="--d:' + i * 120 + 'ms">' + x + "</li>"; }).join("") + '</ul><span class="eraser"></span><span class="chalk-stick"></span>';
  }
  /* La balanza (ganancia contra gastos) y las notas pinchadas (deudas) */
  function side(c) {
    var s = $("#scale", main);
    if (s) {
      var gain = c.empty ? 0 : Math.round(c.total * D.BIZ.profitRate / 100) * 100, exp = c.empty ? 0 : (st.p === "year" ? 4830000 : st.p === "today" ? 0 : st.p === "week" ? 118000 : 412300), res = gain - exp;
      var tilt = gain === exp ? 0 : gain > exp ? -9 : 9;
      s.innerHTML = '<div class="sc-head"><b>La ganancia</b><small>con «Ver la ganancia»</small></div><div class="balanza">' +
        '<svg viewBox="0 0 260 120" aria-hidden="true"><path d="M118 116h24l-6-80h-12z" fill="#8d6a1f" stroke="#2a2119" stroke-width="2"/><rect x="96" y="112" width="68" height="6" rx="3" fill="#5e3a1c"/>' +
        '<g class="beam" style="--t:' + tilt + 'deg"><rect x="24" y="30" width="212" height="6" rx="3" fill="#c9a14a" stroke="#2a2119" stroke-width="1.5"/><circle cx="130" cy="33" r="7" fill="#c9a14a" stroke="#2a2119" stroke-width="2"/>' +
        '<g class="pan l"><path d="M34 34l-16 44M34 34l16 44" stroke="#6d757c" stroke-width="1.5"/><path d="M6 78h56a28 10 0 0 1-56 0z" fill="#a9b0b6" stroke="#2a2119" stroke-width="2"/>' + coins(5, 34) + "</g>" +
        '<g class="pan r"><path d="M226 34l-16 44M226 34l16 44" stroke="#6d757c" stroke-width="1.5"/><path d="M198 78h56a28 10 0 0 1-56 0z" fill="#a9b0b6" stroke="#2a2119" stroke-width="2"/>' + coins(exp ? 2 : 0, 226) + "</g></g></svg>" +
        '<button class="pan-lbl l" data-go="business-sales"><small>Ganancia bruta</small><b>' + money(gain) + '</b></button><button class="pan-lbl r" data-go="expenses"><small>Gastos</small><b>' + money(exp) + "</b></button></div>" +
        '<button class="result-ticket ' + (res >= 0 ? "ok" : "bad") + '" data-go="expenses"><span>Resultado</span><b>' + money(res) + "</b></button>" +
        '<button class="link inv" data-go="inventory">' + icon("box") + "Invertido en mercadería: <b>" + money(18240000) + "</b></button>";
    }
    var nt = $("#notes", main);
    if (nt) nt.innerHTML = '<button class="pinned-note sup" data-go="suppliers-debt"><span class="pin-dot"></span><small>Les debés a proveedores</small><b>' + money(2310000) + '</b><span class="due">' + icon("clock") + "Vence en 7 días: " + money(640000) + "</span></button>" +
      (PROFIT ? '<button class="pinned-note cus" data-go="to-remember"><span class="pin-dot"></span><small>Te deben los clientes</small><b>' + money(owed) + '</b><span class="due red">' + icon("warning") + "Atrasado: " + money(late) + '</span><span class="due">Saldo a favor: ' + money(favor) + "</span></button>" : "");
  }
  function coins(n, cx) { var s = ""; for (var i = 0; i < n; i++) s += '<ellipse cx="' + (cx + ((i % 3) - 1) * 12) + '" cy="' + (74 - Math.floor(i / 3) * 6) + '" rx="9" ry="4" fill="#c9a14a" stroke="#8d6a1f" stroke-width="1.5"/>'; return s; }
})();
