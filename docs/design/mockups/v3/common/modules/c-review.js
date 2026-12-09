/* price-list-review · Ver qué cambia y aplicar (08 · pantalla 3, R6)
   El sobre de la lista, abierto sobre el mostrador: el frente dice de quién es, con el matasellos de su fecha.
   Lo que trae está separado en pilas de tarjetas (nuevos, cambian, quedan igual, ya no vienen, filas salteadas),
   y arriba de todo la pila roja de «Para revisar», con su clip. Cada producto que cambia es una etiqueta vieja
   tachada al lado de la nueva. Al costado, la etiquetadora: aplicar es remarcar todo de una vez. */
(function () {
  "use strict";
  var V3 = window.V3, C3 = V3.C3, CAT = window.CAT, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, money = V3.money, PH = V3.device === "phone";
  var C = V3.S["case"];
  var LOAD = V3.can("Cargar listas");
  var L = CAT.list(V3.param("list") || (C === "newreader" ? "pin-1206" : "bul-1205")) || CAT.list("bul-1205");
  if (C === "newreader") L = CAT.list("pin-1206");
  var S = CAT.SUP[L.sid];
  var st = { pile: "", q: "", phase: C === "applying" ? "applying" : C === "done" ? "done" : C === "failed" ? "failed" : "idle" };
  var main;

  /* El detalle de la lista: el costo es lo que se paga por una unidad, sin IVA y con los descuentos (R3.3) */
  var F = S.discounts.reduce(function (f, d) { return f * (1 - d.pct / 100); }, 1);
  function r(code, desc, brand, lpOld, lpNew, kind, extra) { return { code: code, desc: desc, brand: brand, old: lpOld != null ? lpOld * F : null, nw: lpNew != null ? lpNew * F : null, lpOld: lpOld, lpNew: lpNew, kind: kind, x: extra || null }; }
  var ROWS = [
    r("TU-M10", "Tuerca hexagonal M10 × 100", "Bulonfer", 3900, 39000, "review"),
    r("AR-6", "Arandela plana 6 mm × 100", "Bulonfer", 1600, 3600, "review"),
    r("VA-RO8", "Varilla roscada 8 mm × 1 m", "Bulonfer", 2600, 1000, "review"),
    r("BU-H640", "Bulón hexagonal 6 × 40 zincado × 50", "Bulonfer", 6000, 6400, "changed"),
    r("CL-PP2", "Clavos punta París 2\"", "Acindar", 3000, 3200, "changed"),
    r("TI-1/4", "Tirafondo 1/4 × 2\" × 50", "Bulonfer", 4800, 5100, "changed"),
    r("FX-AP81", "Tornillos autoperforantes 8 × 1\" × 100", "Fixser", 8400, 8900, "changed"),
    r("TU-M8", "Tuerca hexagonal M8 × 100", "Bulonfer", 3500, 3700, "changed"),
    r("FI-S8T", "Tarugos nylon S8 con tope × 100", "Fischer", 5600, 5900, "changed"),
    r("GR-U8", "Grampa U 8 mm × 100", "Bulonfer", 2900, 3050, "changed"),
    r("AR-8", "Arandela plana 8 mm × 100", "Bulonfer", 1900, 2000, "changed"),
    r("TA-S10T", "Tarugo nylon S10 con tope × 50", "Fischer", null, 5000, "new"),
    r("BU-CA5", "Bulón carrocero 5/16 × 2\" × 25", "Bulonfer", null, 7000, "new"),
    r("AR-PR8", "Arandela de presión 8 mm × 100", "Bulonfer", null, 1800, "new"),
    r("CL-PP3", "Clavos punta París 3\"", "Acindar", null, 3100, "new"),
    r("TU-M6", "Tuerca hexagonal M6 × 100", "Bulonfer", 2700, null, "gone", "Queda dado de baja: no lo trae otro proveedor"),
    r("CL-SP1", "Clavo sin punta 1\" × 1 kg", "Acindar", 3300, null, "gone", "Queda dado de baja: no lo trae otro proveedor"),
    r("TO-T63", "Tornillo T2 6 × 30 × 100", "Fixser", 5200, 5200, "same"),
    r("TA-S6", "Tarugo nylon S6 × 100", "Fischer", 3100, 3100, "same"),
    r("BU-H850", "Bulón hexagonal 8 × 50 zincado × 25", "Bulonfer", 5400, 5400, "same")
  ];
  if (L.sid === "pin") ROWS = [
    r("LA-20B", "Látex interior blanco 20 l", "Alba", 98000, 9800, "review"),
    r("ES-4N", "Esmalte sintético negro 4 l", "Alba", 41000, 41000 * 2.2, "review"),
    r("RO-22", "Rodillo lana 22 cm", "El Galgo", 6200, 620, "review"),
    r("LA-4B", "Látex interior blanco 4 l", "Alba", 24800, 26200, "changed"),
    r("FI-1L", "Fijador al agua 1 l", "Alba", 7900, 8400, "changed"),
    r("PI-2", "Pincel cerda 2\"", "El Galgo", 3100, 3300, "changed"),
    r("TH-1L", "Thinner 1 l", "Pinturas Ribera", 4600, 4900, "changed"),
    r("ES-1B", "Esmalte sintético blanco 1 l", "Alba", 12800, 13400, "changed"),
    r("LA-EX10", "Látex exterior 10 l", "Alba", null, 61000, "new"),
    r("CI-48", "Cinta de enmascarar 48 mm", "Tacsa", null, 3900, "new"),
    r("BA-L", "Barniz marino 1 l", "Petrilac", 15400, 15400, "same")
  ];
  var SKIP = [["212", "BU-H1060 · Bulón 10 × 60", "No trae el precio"], ["640", "— · Tuerca mariposa 1/4", "No trae el código"], ["1.031", "TO-AUTO · Tornillos surtidos", "El precio dice «consultar»"], ["1.188", "AR-10 · Arandela plana 10 mm", "El código se repite (igual a la fila 1.187)"], ["1.240", "TOTAL", "Es una fila de totales, no un producto"]];
  var PILES = [
    { k: "review", name: "Para revisar", n: 3, sub: "cambian más del 50 %", tone: "red" },
    { k: "new", name: "Nuevos", n: 4, sub: "sin margen todavía", tone: "green" },
    { k: "changed", name: "Cambian de costo", n: 31, sub: "+ 6,1 % en promedio", tone: "blue" },
    { k: "same", name: "Quedan igual", n: 1200, sub: "no cambia nada", tone: "gray" },
    { k: "gone", name: "Ya no vienen", n: 2, sub: "se dan de baja", tone: "amber" },
    { k: "skip", name: "Filas salteadas", n: 5, sub: "con su motivo", tone: "gray" }
  ];
  if (C === "bigbaja") PILES[4].n = 812;
  var PIN = L.sid === "pin";
  if (PIN) { PILES[1].n = 2; PILES[2].n = 31; PILES[2].sub = "+ 5,4 % en promedio"; PILES[3].n = 1; PILES[4].n = 0; PILES[4].sub = "«Solo cambios» no da de baja"; PILES[5].n = 1; SKIP = [["37", "— · Pincel 3\" (sin código)", "No trae el código"]]; }

  function boot() {
    V3.screen({
      id: "price-list-review", title: "Ver qué cambia", drawer: "price-lists", perm: "Ver costos", needsNet: true,
      cases: [["newreader", "Lector nuevo: revisala"], ["bigbaja", "Da de baja demasiado"], ["older", "Más vieja que la última"], ["norate", "Falta la cotización del dólar"], ["applying", "Aplicándose"], ["done", "Aplicada"], ["failed", "No se pudo aplicar"]],
      render: function (m) {
        main = m; m.classList.add("c-review");
        var pm = CAT.d(L.date), mon = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"][pm.getMonth()];
        var gen = L.generated || C === "newreader";
        m.innerHTML = '<section class="c-rv-left">' +
          '<div class="c-envfront"><button class="btn sm ghost c-rv-back" data-go="price-lists">' + icon("back") + 'Listas</button><div class="c-ef-txt"><small>De</small><b class="hand">' + esc(S.name) + '</b><span class="print">' + esc(L.file) + "</span><span>" + (L.kind === "changes" ? "Solo cambios" : "Lista completa") + " · subió " + esc(L.by) + ", " + esc(L.at.toLowerCase()) + "</span></div>" +
            '<div class="c-postmark"><span>' + pm.getDate() + "</span><b>" + mon + "</b><span>" + pm.getFullYear() + "</span></div>" + '<span class="c-stampbox">' + C3.art.envelope("") + "</span></div>" +
          (gen ? '<div class="c-caution"><span class="c-ctape"></span><b>' + icon("warning") + 'Lector nuevo: revisala</b><span>Esta lista la leyó un lector que escribió la IA. Mirá bien los costos antes de aplicar.</span>' + (V3.can("Chatear con la IA") ? '<button class="btn sm" data-tell>' + icon("chat") + "Decile a la IA qué leyó mal</button>" : "") + "</div>" : "") +
          (C === "bigbaja" ? '<div class="c-caution red"><b>' + icon("warning") + "Da de baja 812 productos</b><span>Es más del 20 % de los productos de " + esc(S.name) + ". ¿Seguro que es la lista completa y no «Solo cambios»?</span></div>" : "") +
          (L.sid === "pin" ? '<div class="c-offer-note">' + icon("percent") + "<span>Vienen <b>6 productos en oferta</b>: − 10 % hasta el 31/12.</span></div>" : "") +
          '<div class="c-piles" id="c-piles"></div><div class="c-rv-search"><label class="field">' + icon("search") + '<input id="c-rq" placeholder="Buscar en la lista: código o palabras" autocomplete="off"></label></div><div class="c-rv-rows" id="c-rows"></div></section>' +
          '<aside class="c-rv-right" id="c-gun"></aside>';
        var tl = $("[data-tell]", m); if (tl) tl.onclick = function () { C3.readerChat("pin-1206"); };
        $(".c-rv-left", m).appendChild(V3.cajon([{ title: "La lista", items: [
          { label: "Descartar", icon: "trash", perm: "Cargar listas", letter: "D", sub: "No cambia nada y no se vuelve a ofrecer", onClick: discard },
          { label: L.kept === false ? "Ya no se guarda el archivo" : "Bajar el archivo original", icon: "download", letter: "B", sub: esc(L.file), onClick: function () { V3.note(L.kept === false ? "Ya no se guarda el archivo: se borró solo." : "Bajando «" + L.file + "»…"); } }] }]));
        var q = $("#c-rq", m); q.addEventListener("input", function () { st.q = q.value; drawRows(); });
        if (!PH) V3.markList($("#c-rows", m), ".c-rrow", { onEnter: function (el) { tape(+el.getAttribute("data-i")); } });
        drawPiles(); drawRows(); drawGun();
        if (C === "applying") runApply(true);
      }
    });
  }
  function drawPiles() {
    $("#c-piles", main).innerHTML = PILES.map(function (p) {
      return '<button class="c-pile-btn t-' + p.tone + (st.pile === p.k ? " is-on" : "") + '" data-pile="' + p.k + '" aria-pressed="' + (st.pile === p.k) + '"><span class="c-cards" style="--n:' + Math.min(4, Math.max(1, Math.ceil(Math.log10(p.n + 1) * 2))) + '"><i></i><i></i><i></i><i></i></span>' +
        (p.k === "review" ? '<span class="c-redclip"></span>' : "") + '<b class="hand">' + V3.num(p.n) + "</b><span>" + p.name + "</span><small>" + p.sub + "</small></button>";
    }).join("");
    $$("[data-pile]", main).forEach(function (b) { b.onclick = function () { var k = b.getAttribute("data-pile"); st.pile = st.pile === k ? "" : k; drawPiles(); drawRows(); }; });
  }
  function pct(a, b) { return (b - a) / a * 100; }
  function drawRows() {
    var box = $("#c-rows", main), q = CAT.norm(st.q);
    if (st.pile === "skip") {
      box.innerHTML = '<div class="c-skip-ttl muted small">Las filas que no se leyeron, con lo que traían y por qué:</div>' + SKIP.map(function (s) { return '<div class="c-rrow skip"><span class="print c-rcode">Fila ' + s[0] + '</span><span class="c-rdesc">' + esc(s[1]) + '</span><span class="mark gray">' + esc(s[2]) + "</span></div>"; }).join("");
      return;
    }
    var order = { review: 0, changed: 1, new: 2, gone: 3, same: 4 };
    var rows = ROWS.map(function (x, i) { x.i = i; return x; }).filter(function (x) { return (!st.pile || x.kind === st.pile) && (!q || CAT.norm(x.code + " " + x.desc + " " + x.brand).indexOf(q) >= 0); })
      .sort(function (a, b) { return order[a.kind] - order[b.kind] || Math.abs(b.nw && b.old ? pct(b.old, b.nw) : 0) - Math.abs(a.nw && a.old ? pct(a.old, a.nw) : 0); });
    if (!rows.length) { box.innerHTML = '<div class="empty-hint"><span class="hand">Nada con «' + esc(st.q) + '»</span><span>Probá con el código o con otra palabra.</span></div>'; return; }
    var usd = C === "norate";
    box.innerHTML = rows.map(function (x) {
      var ch = x.old && x.nw ? pct(x.old, x.nw) : null;
      var mark = x.kind === "new" ? '<span class="mark green">Nuevo</span>' : x.kind === "gone" ? '<span class="mark amber">Ya no viene</span>' : x.kind === "same" ? '<span class="mark gray">Igual</span>' :
        '<span class="c-chg ' + (ch > 0 ? "up" : "down") + (x.kind === "review" ? " big" : "") + '">' + (ch > 0 ? "▲ +" : "▼ ") + C3.pct(ch) + " %</span>";
      var price = function (v) { return usd ? "US$ " + window.FBnum2(v / 1180) : D.cents(v); };
      return '<button class="c-rrow k-' + x.kind + '" data-i="' + x.i + '"><span class="print c-rcode">' + esc(x.code) + '</span><span class="c-rdesc"><b>' + esc(x.desc) + "</b><small>" + esc(x.brand) + (x.x ? " · " + esc(x.x) : "") + "</small></span>" +
        '<span class="c-rlabels">' + (x.old != null ? '<span class="c-oldtag' + (x.kind === "same" ? " same" : "") + '">' + price(x.old) + "</span>" : '<span class="c-oldtag none">—</span>') + (x.kind !== "same" ? '<span class="c-arrow">' + icon("next") + "</span>" + (x.nw != null ? '<span class="tag c-newtag' + (x.kind === "review" ? " red" : "") + '"><span>' + price(x.nw) + "</span></span>" : '<span class="c-gonetag">sin costo de ' + esc(S.name.split(" ")[0]) + "</span>") : "") + "</span>" + mark + "</button>";
    }).join("") + (!PIN && (st.pile === "same" || !st.pile) ? '<div class="c-more muted small">… y ' + (st.pile === "same" ? "1.197" : "1.217") + " más. Se bajan de a partes al llegar al final.</div>" : "");
    $$(".c-rrow[data-i]", box).forEach(function (b) { b.onclick = function () { tape(+b.getAttribute("data-i")); }; });
  }
  /* La cuenta de un costo (R3.4): la tira de la sumadora */
  function tape(i) {
    var x = ROWS[i]; if (!x) return;
    function lines(lp) { var v = lp, o = '<div><span>Precio de lista de una unidad</span><span>' + D.cents(lp) + "</span></div>"; S.discounts.forEach(function (d) { v = v * (1 - d.pct / 100); o += "<div><span>− " + d.pct + " % " + esc(d.name) + "</span><span>= " + D.cents(v) + "</span></div>"; }); return o + '<div class="tot"><span>Costo</span><span>' + D.cents(v) + "</span></div>"; }
    V3.sheet({ title: x.desc, width: 520, cls: "c-tape-sheet", foot: false,
      body: '<p class="muted small">' + esc(x.code) + " · " + esc(x.brand) + " · " + esc(S.name) + "</p>" + (x.lpOld != null ? '<div class="c-tape-ttl">Antes</div><div class="c-tape-paper print">' + lines(x.lpOld) + "</div>" : "") + (x.lpNew != null ? '<div class="c-tape-ttl">Con esta lista</div><div class="c-tape-paper print">' + lines(x.lpNew) + "</div>" : '<p><b>Ya no viene en esta lista.</b> ' + esc(x.x || "") + "</p>") });
  }

  /* ---------------- La etiquetadora: aplicar ---------------- */
  function applyLabel() { if (PIN) return "Aplicar: 2 nuevos, 34 costos"; return C === "bigbaja" ? "Aplicar y dar de baja 812 productos" : "Aplicar: 4 nuevos, 31 costos, 2 bajas"; }
  function drawGun() {
    var g = $("#c-gun", main), body;
    var art = '<div class="c-gun-art">' + C3.art.labelGun() + "</div>";
    if (st.phase === "done") body = '<div class="ticket c-result"><b>APLICADA</b><div><span>Productos nuevos</span><span>' + (PIN ? 2 : 4) + '</span></div><div><span>Costos que cambiaron</span><span>' + (PIN ? 34 : 31) + '</span></div><div><span>Dados de baja</span><span>' + (PIN ? 0 : 2) + '</span></div><small>Hoy 11:52 · ' + esc(V3.me().name) + '</small></div><button class="btn" data-gowith="products">' + icon("tag") + "Ver los productos</button><p class=\"muted small\">Los " + (PIN ? 2 : 4) + " nuevos quedan «sin precio» hasta que les elijas un margen.</p>";
    else if (st.phase === "applying") body = '<div class="c-applying"><b>Aplicando…</b><small id="c-ap">0 de ' + V3.num(L.rows) + ' filas</small><div class="bolt run" style="--w:240px"><span class="nut"></span></div></div><button class="btn" data-key="C" data-cancel>' + icon("x") + "Cancelar</button><p class=\"muted small\">Si cancelás, se deshace todo y la lista sigue en espera.</p>";
    else if (C === "older") body = '<div class="c-cant">' + icon("warning") + "<b>No se puede aplicar</b><span>Es del " + CAT.short(L.date) + " y ya hay una aplicada de " + esc(S.name) + " más nueva. Aplicarla volvería los costos para atrás.</span></div>" + (LOAD ? '<button class="btn" data-discard>' + icon("trash") + "Descartarla</button>" : "");
    else if (C === "norate") body = '<div class="c-cant">' + icon("warning") + "<b>Falta cargar la cotización del dólar</b><span>Sin cotización, lo que viene en dólares queda «sin precio».</span></div>" + (V3.can("Cambiar los ajustes") ? '<button class="btn" data-go="administration">' + icon("coins") + "Cargar la cotización</button>" : "");
    else if (!LOAD) body = '<p class="muted small c-noload">' + icon("lock") + " Para aplicarla hace falta «Cargar listas».</p>";
    else body = (st.phase === "failed" ? '<div class="c-cant">' + icon("warning") + "<b>No se pudo aplicar</b><span>Se cortó la conexión con el servidor a mitad de camino. No quedó nada aplicado: la lista sigue en espera.</span></div>" : "") +
      '<button class="btn main lg c-apply" data-key="A" data-apply>' + (st.phase === "failed" ? icon("refresh") + "Reintentar: " + applyLabel().replace("Aplicar: ", "") : applyLabel()) + "</button>" +
      '<p class="muted small">Nada cambia hasta que la aplicás. Una lista aplicada no se deshace: para volver atrás se sube la anterior.</p>';
    g.innerHTML = '<div class="c-gun-panel">' + art + body + "</div>";
    var a = $("[data-apply]", g); if (a) a.onclick = function () { runApply(); };
    var c = $("[data-cancel]", g); if (c) c.onclick = function () { clearInterval(st.t); st.phase = "idle"; drawGun(); V3.note("Cancelaste: se deshizo todo y la lista sigue en espera."); };
    var d = $("[data-discard]", g); if (d) d.onclick = discard;
  }
  function runApply(now) {
    st.phase = "applying"; drawGun();
    var n = now ? Math.round(L.rows / 2) : 0;
    st.t = setInterval(function () {
      n += Math.ceil(L.rows / 8); var e = $("#c-ap", main); if (e) e.textContent = V3.num(Math.min(n, L.rows)) + " de " + V3.num(L.rows) + " filas";
      if (C === "applying" && n >= L.rows * .85) clearInterval(st.t);
      else if (n >= L.rows) { clearInterval(st.t); st.phase = "done"; drawGun(); var g = $(".c-gun-art", main); if (g) g.classList.add("anim-pop"); }
    }, 300);
  }
  function discard() {
    var left = $(".c-rv-left", main); left.classList.add("anim-crumple");
    setTimeout(function () {
      left.classList.remove("anim-crumple");
      left.innerHTML = '<div class="empty-hint c-discarded">' + C3.art.envelope("bad") + '<span class="hand">La lista quedó descartada</span><span>No cambió nada y no se vuelve a ofrecer para aplicar. Su archivo queda guardado.</span><button class="btn" data-go="price-lists">' + icon("back") + "Volver a Listas</button></div>";
      $("#c-gun", main).innerHTML = "";
    }, 500);
  }
  boot();
})();
