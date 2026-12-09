/* Bloque F · not-sold · Negocio → Lo que no se vendió (10 · pantalla 8).
   El cuaderno de faltas del mostrador: cada cosa que alguien pidió y no se llevó es un renglón, con un palote
   por cada vez (de a cinco, tachados). Lo del catálogo está escrito a máquina con su etiqueta; lo que se
   anotó a mano, en letra de mano. Los motivos son cuatro sellos de goma: apretar uno deja ver solo lo suyo.
   Dos renglones a mano que son lo mismo se abrochan («Juntar con…») y se desabrochan («Separar»). */
(function () {
  "use strict";
  var V3 = window.V3, F = window.F3, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = F.C, INK = F.INK;
  var BUY = V3.can("Encargar compras");
  var WHY = [["none", "No había", "#c43a2d"], ["price", "Precio", "#b8860b"], ["notwork", "No lo trabajamos", "#2f6bbd"], ["think", "Lo va a pensar", "#5d8c46"]];
  var WHO = ["Marcos Paz", "Ana Núñez", "Lucía Ferreyra"];
  function mk(id, name, cat, units, price, motives, days, extra) {
    var g = { id: id, name: name, cat: cat, price: price, times: [], inBuy: false };
    var per = Math.floor(units / motives.length), rest = units - per * motives.length;
    motives.forEach(function (m, i) { g.times.push({ d: days[i], hr: (9 + (i * 3) % 9) + ":" + ["05", "20", "42", "11", "37", "58"][i % 6], who: WHO[i % 3], qty: per + (i < rest ? 1 : 0), price: price, why: m }); });
    for (var k in extra || {}) g[k] = extra[k];
    return g;
  }
  var G = [
    mk("tarugo8", "Tarugos nylon S8 x 100", true, 23, 8400, ["none", "none", "price", "none", "none", "none", "price", "none", "none"], [8, 8, 7, 6, 5, 4, 3, 2, 1]),
    mk("t12a", "tarugo nylon 12", false, 40, 0, ["notwork", "notwork", "notwork", "notwork", "notwork", "notwork"], [8, 7, 5, 4, 2, 1]),
    mk("amol", "Amoladora angular 115 mm 850 W", true, 5, 96000, ["price", "think", "price", "think", "price"], [8, 6, 5, 3, 2], { inBuy: true }),
    mk("latex", "Látex exterior blanco 10 L", true, 6, 178000, ["none", "none", "none", "none"], [7, 6, 4, 1]),
    mk("mang", "manguera de jardín 1/2 x 25 m", false, 4, 0, ["notwork", "notwork", "notwork", "notwork"], [8, 5, 3, 2]),
    mk("t12b", "tarugo de nylon 12 mm", false, 18, 0, ["notwork", "notwork", "notwork"], [6, 4, 2]),
    mk("epoxi", "pegamento epoxi", false, 2, 0, ["think", "notwork"], [7, 3], { joined: ["pegamento epoxi", "epoxi transparente"] }),
    mk("llave13", "Llave combinada 13 mm", true, 2, 13900, ["price", "price"], [5, 2])
  ];
  if (C === "empty") G = [];
  var st = { why: null, open: C === "open" || C === "join" ? "t12a" : null };
  var main, sel = null;

  V3.screen({ id: "not-sold", title: "Cómo va el negocio", perm: "Ver lo que no se vendió", needsNet: true,
    cases: [["open", "Un grupo abierto"], ["join", "Juntando dos descripciones"], ["empty", "En este período no se anotó nada"]],
    render: function (m) {
      main = m; m.classList.add("ns-screen", "f-office");
      var wcaj = { title: "Motivo", items: [{ label: "Todos los motivos", icon: "list", letter: "T", onClick: function () { setWhy(null); } }].concat(WHY.map(function (w) { return { label: w[1], icon: "tag", onClick: function () { setWhy(w[0]); } }; })) };
      var caj = PH ? [{ title: "Período", items: [{ label: "Elegir las fechas", icon: "calendar", letter: "R", onClick: function () { F.rangeSheet(function () { F.setPer("range"); $$("[data-per]", main).forEach(function (b) { b.classList.remove("is-on"); }); V3.note("Viendo el rango elegido."); draw(); }); } }] }, { title: "Los números", items: [F.refreshItem()] }] :
        [{ title: "Período", items: [["today", "Hoy"], ["week", "Esta semana"], ["month", "Este mes"], ["range", "Elegir las fechas"]].map(function (p, i) { return { label: p[1], icon: "calendar", letter: String(i + 1), onClick: function () { var b = $('[data-per="' + p[0] + '"]', main); if (b) b.click(); } }; }) }, wcaj, { title: "Los números", items: [F.refreshItem()] }];
      var top = F.head(m, { stops: PH ? ["today", "week", "month"] : ["today", "week", "month", "range"], onPick: draw, onRefresh: draw, cajon: caj });
      var stamps = h('<div class="ns-stamps" role="group" aria-label="Motivo">' + WHY.map(function (w, i) { return '<button class="rubber" data-why="' + w[0] + '" style="--c:' + w[2] + '" aria-pressed="false"' + (PH ? "" : ' data-key="' + (i + 5) + '"') + '><span class="rb-handle"></span><span class="rb-face">' + w[1] + "</span></button>"; }).join("") + "</div>");
      if (PH) m.appendChild(stamps); else top.insertBefore(stamps, top.lastElementChild);
      $$("[data-why]", m).forEach(function (b) { b.onclick = function () { var k = b.getAttribute("data-why"); setWhy(st.why === k ? null : k); }; });
      m.appendChild(h('<div class="ns-body"><section class="notebook" data-book><div class="nb-rings"></div><div class="nb-page" data-rows></div></section>' + (PH ? "" : '<aside class="ns-detail" data-detail></aside>') + "</div>"));
      if (BUY && !PH) {
        var kb = h('<button class="sr" data-key="C" data-tobuy>Pasar a para comprar</button>'); m.appendChild(kb);
        kb.onclick = function () { var g = cur(); if (g && g.cat && !g.inBuy) toBuy(g); else if (g) V3.note(g.cat ? "Ya está en «para comprar»." : "Lo anotado a mano no se puede pasar: primero hay que darlo de alta en el catálogo."); };
      }
      draw();
      if (C === "join") setTimeout(function () { joinSheet(byId("t12a")); }, 400);
    } });

  function byId(id) { return G.filter(function (g) { return g.id === id; })[0]; }
  function cur() { var mk = $(".ns-row.is-marked", main); return mk ? byId(mk.getAttribute("data-id")) : st.open ? byId(st.open) : null; }
  function setWhy(k) { st.why = k; $$("[data-why]", main).forEach(function (b) { var on = b.getAttribute("data-why") === k; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); }); draw(); }
  function inPer(t) { var p = F.curId(); return p === "today" ? t.d === 8 : p === "week" ? t.d >= 2 : true; }
  function times(g) { return g.times.filter(function (t) { return inPer(t) && (!st.why || t.why === st.why); }); }
  function whyName(k) { return WHY.filter(function (w) { return w[0] === k; })[0]; }

  function tally(n) {
    var out = "", full = Math.floor(n / 5), rest = n % 5, s;
    for (s = 0; s < full; s++) out += '<svg class="tl" viewBox="0 0 34 26" aria-hidden="true"><path d="M5 3v20M11 3v20M17 3v20M23 3v20M2 20L30 6" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/></svg>';
    if (rest) { var p = ""; for (s = 0; s < rest; s++) p += "M" + (5 + s * 6) + " 3v20"; out += '<svg class="tl" viewBox="0 0 34 26" aria-hidden="true"><path d="' + p + '" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/></svg>'; }
    return '<span class="tally" title="' + n + (n === 1 ? " vez" : " veces") + '">' + out + "<b>" + n + "</b></span>";
  }

  function draw() {
    var rows = $("[data-rows]", main), det = $("[data-detail]", main);
    var L = G.map(function (g) { return { g: g, t: times(g) }; }).filter(function (x) { return x.t.length; });
    L.sort(function (a, b) { return b.t.length - a.t.length; });
    if (!L.length) {
      rows.innerHTML = '<div class="nb-empty"><span class="hand">En este período no se anotó nada</span><span>Se anota desde Vender: cuando alguien pregunta algo y no lo lleva, se toca <b>«No llevó»</b> y queda escrito en este cuaderno.</span><button class="btn" data-go="sale">' + icon("bag") + "Ir a Vender</button></div>";
      if (det) det.innerHTML = "";
      return;
    }
    rows.innerHTML = '<div class="nb-head"><span>Lo que pidieron</span><span>Veces</span><span>Unid.</span><span>Último precio</span></div>';
    L.forEach(function (x) {
      var g = x.g, u = x.t.reduce(function (a, t) { return a + t.qty; }, 0), mot = {};
      x.t.forEach(function (t) { mot[t.why] = (mot[t.why] || 0) + 1; });
      var front = '<button class="ns-open" data-open>' +
        '<span class="ns-name">' + (g.cat ? '<b class="typed"><span class="ns-cat">' + icon("tag") + "</span>" + esc(g.name) + "</b>" : '<b class="hand">«' + esc(g.name) + "»</b>") +
        (g.joined ? '<span class="staple" title="Abrochados">' + g.joined.length + "</span>" : "") +
        '<span class="ns-mots">' + Object.keys(mot).map(function (k) { var w = whyName(k); return '<i class="mot" style="--c:' + w[2] + '">' + w[1] + (mot[k] > 1 ? " ×" + mot[k] : "") + "</i>"; }).join("") + "</span></span>" +
        tally(x.t.length) + '<span class="ns-u">' + u + " un.</span>" + '<span class="ns-p">' + (g.price ? money(g.price) : '<small class="muted">sin precio</small>') + "</span></button>" +
        (g.inBuy ? '<span class="in-buy">' + icon("check") + "En para comprar</span>" : g.cat && BUY ? '<button class="stamp blue ns-buy" data-buy>' + icon("bag") + "A «para comprar»</button>" : '<span class="ns-buy-slot"></span>');
      var acts = [];
      if (g.cat && BUY && !g.inBuy) acts.push({ label: "Pasar a «para comprar»", icon: "bag", onClick: function () { toBuy(g); } });
      if (!g.cat) acts.push({ label: "Juntar con…", icon: "link", onClick: function () { joinSheet(g); } });
      if (g.joined) acts.push({ label: "Separar", icon: "x", tone: "red", onClick: function () { split(g); } });
      if (g.cat) acts.push({ label: "Ver el producto", icon: "catalog", onClick: function () { V3.go("products"); } });
      var row = V3.flipRow(front, acts, { id: g.id, cls: "ns-row" + (st.open === g.id ? " is-open" : "") + (g.cat ? " cat" : " free"), backTitle: g.cat ? g.name : "«" + g.name + "»" });
      rows.appendChild(row);
      $("[data-open]", row).onclick = function () { st.open = g.id; if (PH) detailSheet(g); else draw(); };
      var bb = $("[data-buy]", row); if (bb) bb.onclick = function (e) { e.stopPropagation(); toBuy(g); };
    });
    V3.markList(rows, ".ns-row", { onEnter: function (el) { var b = $("[data-open]", el); if (b) b.click(); } });
    if (det) drawDetail(det);
  }

  function detailHtml(g) {
    var T = times(g);
    return '<div class="nd-list">' + T.map(function (t) { var w = whyName(t.why);
      return '<div class="nd-row"><span class="nd-when"><b>' + t.d + "/12</b><small>" + t.hr + '</small></span><span class="nd-who">' + esc(t.who.split(" ")[0]) + '</span><span class="nd-q">' + t.qty + ' un.</span><span class="nd-p">' + (t.price ? money(t.price) : "—") + '</span><i class="mot" style="--c:' + w[2] + '">' + w[1] + "</i></div>"; }).join("") + "</div>";
  }
  function drawDetail(det) {
    var g = st.open && byId(st.open);
    if (!g || !times(g).length) { det.innerHTML = '<div class="nd-hint"><span class="hand">Tocá un renglón</span><span>Acá se ve cada vez que lo pidieron: cuándo, quién atendía, cuánto y por qué no lo llevó.</span></div>'; return; }
    det.innerHTML = '<div class="nd-sheet anim-rise"><span class="nd-pin"></span><header>' + (g.cat ? '<b class="typed">' + esc(g.name) + "</b>" : '<b class="hand">«' + esc(g.name) + "»</b>") +
      (g.joined ? '<small>Abrochados: ' + g.joined.map(function (j) { return "«" + esc(j) + "»"; }).join(" y ") + "</small>" : "") + "</header>" + detailHtml(g) +
      '<div class="nd-acts">' + (g.inBuy ? '<span class="in-buy">' + icon("check") + "En para comprar</span>" : g.cat && BUY ? '<button class="btn main" data-dbuy>' + icon("bag") + "Pasar a «para comprar»</button>" : "") +
      (!g.cat ? '<button class="btn" data-djoin>' + icon("link") + "Juntar con…</button>" : "") + (g.joined ? '<button class="btn" data-dsplit>' + icon("x") + "Separar</button>" : "") + "</div></div>";
    var b = $("[data-dbuy]", det); if (b) b.onclick = function () { toBuy(g); };
    b = $("[data-djoin]", det); if (b) b.onclick = function () { joinSheet(g); };
    b = $("[data-dsplit]", det); if (b) b.onclick = function () { split(g); };
  }
  function detailSheet(g) {
    var s = V3.sheet({ title: g.cat ? g.name : "«" + g.name + "»", cls: "nd-phone", body: detailHtml(g),
      foot: (g.inBuy ? '<span class="in-buy">' + icon("check") + "En para comprar</span>" : g.cat && BUY ? '<button class="btn main" data-dbuy>' + icon("bag") + "Pasar a «para comprar»</button>" : "") + (!g.cat ? '<button class="btn" data-djoin>' + icon("link") + "Juntar con…</button>" : "") + (g.joined ? '<button class="btn" data-dsplit>Separar</button>' : "") || false });
    var b = $("[data-dbuy]", s.el); if (b) b.onclick = function () { s.close(); toBuy(g); };
    b = $("[data-djoin]", s.el); if (b) b.onclick = function () { s.close(); joinSheet(g); };
    b = $("[data-dsplit]", s.el); if (b) b.onclick = function () { s.close(); split(g); };
  }

  function toBuy(g) {
    var row = $('.ns-row[data-id="' + g.id + '"]', main); if (row) { row.classList.add("to-bag"); }
    setTimeout(function () { g.inBuy = true; draw(); V3.done("«" + esc(g.name) + "» quedó en «para comprar».", function () { g.inBuy = false; draw(); }); }, 320);
  }
  function joinSheet(g) {
    var others = G.filter(function (x) { return !x.cat && x !== g; });
    var s = V3.sheet({ title: "Juntar con…", width: 560, cls: "join-sheet",
      body: '<p class="muted">Elegí lo que es lo mismo que <b class="hand">«' + esc(g.name) + '»</b>: se abrochan en un solo renglón y se suman las veces.</p><div class="join-list">' + others.map(function (o) { return '<button class="join-slip" data-j="' + o.id + '"><span class="hand">«' + esc(o.name) + "»</span><small>" + o.times.length + " veces</small></button>"; }).join("") + "</div>" +
        '<div class="join-name" hidden data-jn><div class="gs-lbl">¿Cómo se llama el renglón?</div><div class="why-row" data-names></div></div>',
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn main" data-ok disabled>' + icon("link") + "Abrochar</button>" });
    var pick = null, name = g.name;
    $$("[data-j]", s.el).forEach(function (b) { b.onclick = function () {
      pick = byId(b.getAttribute("data-j")); $$("[data-j]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); });
      $("[data-jn]", s.el).hidden = false; name = g.times.length >= pick.times.length ? g.name : pick.name;
      $("[data-names]", s.el).innerHTML = [g.name, pick.name].map(function (n) { return '<button class="stamp' + (n === name ? " is-on" : "") + '" data-n="' + esc(n) + '">«' + esc(n) + "»</button>"; }).join("");
      $$("[data-n]", s.el).forEach(function (nb) { nb.onclick = function () { name = nb.getAttribute("data-n"); $$("[data-n]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === nb); }); }; });
      $("[data-ok]", s.el).disabled = false; }; });
    if (C === "join") { var first = $('[data-j="t12b"]', s.el); if (first) first.click(); }
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function () {
      s.close();
      var before = { g: { name: g.name, times: g.times, joined: g.joined }, p: pick, idx: G.indexOf(pick) };
      g.joined = (g.joined || [g.name]).concat(pick.joined || [pick.name]); g.times = g.times.concat(pick.times).sort(function (a, b) { return b.d - a.d; }); g.name = name; g.parts = (g.parts || [{ name: before.g.name, times: before.g.times }]).concat([pick]);
      G = G.filter(function (x) { return x !== pick; }); st.open = g.id; draw();
      var row = $('.ns-row[data-id="' + g.id + '"]', main); if (row) row.classList.add("stapled");
      V3.done("Abrochados en «" + esc(name) + "».", function () { g.name = before.g.name; g.times = before.g.times; g.joined = before.g.joined; g.parts = null; G.splice(before.idx, 0, pick); draw(); });
    };
  }
  function split(g) {
    var s = V3.sheet({ title: "Separar", width: 460, body: "<p>Se desabrochan " + g.joined.map(function (j) { return '<b class="hand">«' + esc(j) + "»</b>"; }).join(" y ") + " y vuelven a ser renglones aparte.</p>",
      foot: '<button class="btn" data-x>Dejarlos juntos</button><button class="btn main" data-ok>' + icon("x") + "Separar</button>" });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function () {
      s.close();
      var idx = G.indexOf(g), news;
      if (g.parts) news = g.parts.map(function (p, i) { return i === 0 ? { id: g.id, name: p.name, cat: false, price: 0, times: p.times } : p; });
      else { var half = Math.ceil(g.times.length / 2); news = g.joined.map(function (n, i) { return { id: g.id + (i ? "-" + i : ""), name: n, cat: false, price: 0, times: i ? g.times.slice(half) : g.times.slice(0, half) }; }); }
      news.forEach(function (n) { n.joined = null; n.parts = null; });
      G.splice.apply(G, [idx, 1].concat(news)); draw();
      V3.done("Separados.", function () { G = G.filter(function (x) { return news.indexOf(x) < 0; }); G.splice(idx, 0, g); draw(); });
    };
  }
})();
