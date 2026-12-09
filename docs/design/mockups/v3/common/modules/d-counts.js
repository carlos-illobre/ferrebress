/* Bloque D · Conteos (capítulo 16): counts, sectors (con la hoja sector), count, count-review y count-history.
   Las analogías:
   - counts: el plano del local visto desde arriba, pintado como un mapa de calor: cada zona dice cuántos productos tiene
     con el conteo vencido y lleva un número de orden (por dónde empezar). En la pared, colgadas de sus clavos, las
     tablillas de los conteos que quedaron a medio hacer.
   - sectors: el recorrido del local. Un camino de huellas con los carteles colgados en el orden en que se camina; un
     cartel se agarra de la manija y se cambia de lugar. Cada sector, al abrirlo, es la góndola con sus etiquetas.
   - count: la tablilla con la planilla, y el contador manual de metal para contar escaneando.
   - count-review: la misma planilla corregida en birome roja, contado contra esperado; lo no contado se decide con una
     palanca de dos posiciones.
   - count-history: el archivo de planillas cerradas, cada una en su carpeta con solapa. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, DD = V3.D, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"], COUNT = V3.can("Contar stock"), ADJ = V3.can("Ajustar stock"), COST = V3.can("Ver costos");
  var ID = document.body.getAttribute("data-screen"), ME = V3.me().name;
  var money = V3.money || function (n) { return "$ " + Math.round(n).toLocaleString("es-AR"); };

  /* ================================================================ Los productos de cada sector */
  // Los que el catálogo de muestra no tiene: completan cada sector hasta su número (16 · pantalla 2)
  var EXTRA = {
    mos: [["Cinta métrica 3 m", "ST-3M", 5200], ["Lápiz de carpintero", "LC-1", 450], ["Trincheta 18 mm", "TR-18", 1900], ["Repuesto de trincheta × 10", "TR-R10", 1300], ["Pila AA alcalina", "PA-AA", 700]],
    fij: [["Tarugo S6 × 100", "TAR-S6", 2900], ["Tarugo S10 × 50", "TAR-S10", 3600], ["Tornillo madera 6 × 1½\" × 100", "TM-6112", 4100], ["Bulón 1/4\" × 2\" × 50", "BU-142", 6800], ["Arandela plana 1/4\" × 100", "AR-14", 1500],
      ["Tuerca 1/4\" × 100", "TU-14", 1700], ["Tornillo T2 8 × 1\" × 100", "T2-81", 3900], ["Taco Fischer S8 × 50", "FI-S8", 5400], ["Grampa U 1/2\" × 100", "GR-12", 1200], ["Remache pop 4 × 12 × 100", "RP-412", 2600]],
    gra: [["Clavo sin cabeza 1\"", "CS-1", 2300, "kg"], ["Alambre negro N.º 16", "AN-16", 2700, "kg"], ["Tornillo a granel 8 × 1½\"", "TG-8112", 3100, "kg"], ["Clavo de techo 2½\"", "CT-212", 2900, "kg"]],
    med: [["Nivel de aluminio 40 cm", "NV-40", 7800], ["Escuadra de carpintero 30 cm", "ES-30", 4300], ["Calibre 150 mm", "CA-150", 9100], ["Plomada 300 g", "PL-300", 3200], ["Metro plegable 2 m", "MP-2", 2800], ["Cinta métrica 8 m", "ST-8M", 9900]],
    pin: [["Esmalte sintético negro 1 L", "ES-N1", 9800], ["Lija al agua N.º 180", "LA-180", 420], ["Enduido interior 4 kg", "EN-4", 6100], ["Cinta de enmascarar 24 mm", "CE-24", 1300], ["Espátula 8 cm", "ESP-8", 1800]],
    san: [["Codo PP 1/2\"", "CO-12", 600], ["Llave de paso 1/2\"", "LP-12", 5600], ["Sifón simple", "SI-1", 2900], ["Pileta de patio PVC", "PP-1", 3800], ["Cinta selladora de roscas", "CSR-1", 900], ["Flotante para tanque", "FL-1", 4700]],
    ele: [["Toma doble 10 A", "TD-10", 1900], ["Interruptor simple", "IS-1", 1400], ["Caja rectangular 5 × 10", "CR-510", 380], ["Ficha macho 10 A", "FM-10", 900], ["Prolongador 3 m", "PR-3", 4800], ["Térmica 2 × 16 A", "TE-216", 8800], ["Portalámpara E27", "PO-27", 650], ["Disyuntor 2 × 25 A", "DI-225", 26500]],
    dep: [["Cal hidratada × 25 kg", "CAL-25", 5900], ["Arena fina × bolsa", "AR-B", 2400], ["Cemento × 50 kg", "CEM-50", 10200], ["Pegamento cerámico × 30 kg", "PC-30", 7600]]
  };
  function hs(s) { var x = 7; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) % 100003; return x; }
  var ITEMS = {};
  function items(sid) {
    if (ITEMS[sid]) return ITEMS[sid];
    var info = DD.SECTOR_INFO[sid] || { n: 0, due: 0 }, list = DD.sectorProducts(sid).slice(), ex = EXTRA[sid] || [];
    for (var i = 0; list.length < info.n && i < ex.length; i++) {
      var e = ex[i];
      list.push({ id: "x-" + sid + "-" + i, desc: e[0], code: e[1], c: e[2], unit: e[3] || "un.", stock: 4 + hs(e[1]) % 40, brand: "", pseudo: true });
    }
    list.sort(function (a, b) { return a.desc.localeCompare(b.desc, "es"); });
    // La letra (A, B o C, 16 · R7) y si el conteo está vencido
    var rank = list.slice().sort(function (a, b) { return hs(a.id + "d") - hs(b.id + "d"); });
    list.forEach(function (p) {
      var k = hs(p.id + "l") % 10;
      p.letter = k < 2 ? "A" : k < 5 ? "B" : "C";
      var L = sid === "her" && DD.LAST_COUNTED[p.id];
      p.due = L ? L[1] : rank.indexOf(p) < info.due;
      p.last = L ? L[0] : info.last ? (p.due ? info.last[0] : (info.next ? info.last[0] : "1/12")) : null;
      if (sid === "her" && !L) p.due = false;
    });
    ITEMS[sid] = list;
    return list;
  }
  function abc(sid) { var r = { A: 0, B: 0, C: 0 }; items(sid).forEach(function (p) { if (p.due) r[p.letter]++; }); return r; }
  function prod(pid) {
    var p = D.product(pid); if (p) return p;
    var sid = String(pid).split("-")[1]; return items(sid).filter(function (x) { return x.id === pid; })[0];
  }
  function sname(sid) { var s = D.sector(sid); return s ? s.name : "Sin sector"; }
  function first(name) { return name.split(" ")[0]; }
  function people(list) { var f = list.map(first); return f.length > 1 ? f.slice(0, -1).join(", ") + " y " + f[f.length - 1] : f[0]; }
  function ranked() {
    return D.SECTORS.map(function (s) { return s.id; }).sort(function (a, b) { return DD.SECTOR_INFO[b].due - DD.SECTOR_INFO[a].due; });
  }
  function letters(sid) {
    var r = abc(sid);
    return '<span class="ct-abc">' + ["A", "B", "C"].map(function (L) { return r[L] ? '<span class="ct-letter ' + L + '">' + L + "<small>" + r[L] + "</small></span>" : ""; }).join("") + "</span>";
  }
  function letter(L) { return '<span class="ct-letter ' + L + '" title="Letra ' + L + '">' + L + "</span>"; }
  function avatars(list) { return '<span class="ct-who">' + list.map(function (n) { return '<span class="ct-av" title="' + esc(n) + '">' + DD.initials(n) + "</span>"; }).join("") + "</span>"; }
  function late(o) { return o.days > DD.OPEN_DAYS; }

  /* La tablilla colgada de un conteo abierto */
  function hungClip(sid, i) {
    var o = DD.SECTOR_INFO[sid].open;
    return '<button class="ct-hung' + (late(o) ? " late" : "") + '" data-open-count="' + sid + '" style="--r:' + (i % 2 ? 2 : -2) + 'deg"><span class="ct-nail"></span>' + V3.dart.clipboard(o.done, o.of) +
      '<span class="ct-hung-t"><b>' + esc(sname(sid)) + "</b><small>" + esc(people(o.by)) + " · " + esc(o.at) + '</small><span class="hand">' + o.done + " de " + o.of + "</span>" +
      (late(o) ? '<span class="mark">Abierto hace ' + o.days + " días</span>" : "") + "</span></button>";
  }

  /* ======================================================================== counts: Para contar */
  var PLAN = { dep: [0, 0, 100, 15], fij: [0, 19, 31, 31], gra: [0, 53, 31, 21], her: [34.5, 19, 31, 31], med: [34.5, 53, 31, 21],
    ele: [69, 19, 31, 22], san: [69, 44, 31, 15], pin: [69, 62, 31, 15], mos: [0, 78, 65.5, 22] };

  function screenCounts() {
    var EMPTY = C === "nosectors", UPTODATE = C === "uptodate", main, sel = null;
    if (UPTODATE) Object.keys(DD.SECTOR_INFO).forEach(function (k) { DD.SECTOR_INFO[k].due = 0; DD.SECTOR_INFO[k].next = DD.SECTOR_INFO[k].next || "15/12"; ITEMS[k] = null; });
    V3.screen({
      id: "counts", drawer: "counts", title: "Conteos",
      cases: [["uptodate", "Está todo al día"], ["nosectors", "Todavía no hay sectores"]],
      render: function (m) {
        main = m; m.classList.add("cn-screen");
        if (EMPTY) { m.classList.add("is-empty"); m.innerHTML = emptyNoSectors(); m.appendChild(V3.cajon(cajon())); wireGo(m); return; }
        var order = ranked(), opens = order.filter(function (s) { return DD.SECTOR_INFO[s].open; }).sort(function (a, b) { return DD.SECTOR_INFO[b].open.days - DD.SECTOR_INFO[a].open.days; });
        var left = h('<section class="cn-left"><div class="cn-head"><div class="d-title"><h2>Para contar</h2>' + (PH ? "" : '<span class="muted">El rojo dice dónde hay más productos con el conteo vencido. El número, por dónde empezar.</span>') + "</div></div>" +
          (opens.length ? '<div class="cn-wall"><span class="cn-wall-t">' + (PH ? "A medio contar" : "Quedaron a medio contar") + "</span>" + opens.map(hungClip).join("") + "</div>" : "") +
          (PH ? '<div class="cn-list" id="zones"></div>' : '<div class="cn-plan" id="zones"><span class="cn-door">' + icon("door") + "Entrada</span></div>") + "</section>");
        m.appendChild(left);
        if (!PH) { m.appendChild(h('<aside class="cn-side" id="side"></aside>')); }
        var zones = $("#zones", m), rank = 0;
        order.forEach(function (sid) {
          var I = DD.SECTOR_INFO[sid], r = I.due ? ++rank : 0, heat = Math.min(1, I.due / 9);
          var inner = (r ? '<span class="cn-rank">' + r + "</span>" : '<span class="cn-ok">' + icon("check") + "</span>") +
            '<span class="cn-zone-name">' + esc(sname(sid)) + "</span>" +
            (I.due ? '<span class="cn-mid"><span class="cn-due"><b class="hand">' + I.due + "</b><small>vencidos</small></span>" + letters(sid) + "</span>" : '<span class="cn-due ok"><small>Al día · vence el ' + esc(I.next || "15/12") + "</small></span>") +
            '<span class="cn-last">' + (I.last ? "Contado el " + esc(I.last[0]) : "Nunca se contó") + "</span>" +
            (I.open ? '<span class="cn-clipmark" title="Tiene un conteo abierto">' + V3.dart.clipboard(I.open.done, I.open.of) + "</span>" : "");
          var z = h('<button class="cn-zone' + (I.due ? "" : " fresh") + '" data-sid="' + sid + '" style="--heat:' + heat + (PH ? "" : ";--x:" + PLAN[sid][0] + ";--y:" + PLAN[sid][1] + ";--w:" + PLAN[sid][2] + ";--hh:" + PLAN[sid][3]) + '">' + inner + "</button>");
          zones.appendChild(z);
        });
        var NS = DD.NO_SECTOR;
        zones.appendChild(h('<button class="cn-loose" data-nosector>' + '<span class="cn-loose-boxes"><i></i><i></i><i></i></span><span><b>Sin sector</b><small>' + (UPTODATE ? NS.n + " productos" : NS.due + " vencidos de " + NS.n) + "</small></span>" + icon("chevR") + "</button>"));
        $$(".cn-zone", m).forEach(function (z) { z.onclick = function () { pick(z.getAttribute("data-sid"), true); }; });
        $("[data-nosector]", m).onclick = function () { V3.goWith("stock", { sector: "none" }); };
        wireGo(m);
        V3.markList(zones, ".cn-zone", { onMark: function (el) { pick(el.getAttribute("data-sid")); }, onEnter: function (el) { startOrResume(el.getAttribute("data-sid")); } });
        if (PH) left.appendChild(V3.cajon(cajon()));
        if (!PH) { pick(order[0]); $("#side", m).appendChild(V3.cajon(cajon())); }
        if (UPTODATE && !PH) $("#side", m).insertAdjacentHTML("afterbegin", '<div class="cn-alldone card anim-rise"><span class="big-stamp green stamp-down">AL DÍA</span><p class="hand">Está todo al día</p><small>Lo próximo vence el 15/12.</small></div>');
        if (UPTODATE && PH) left.insertBefore(h('<div class="cn-alldone card"><span class="big-stamp green">AL DÍA</span><p class="hand">Está todo al día</p><small>Lo próximo vence el 15/12.</small></div>'), $("#zones", m));
      }
    });
    function cajon() { return [{ title: "Conteos", items: [{ label: "Los sectores", sub: "El recorrido del local, en orden", icon: "store", letter: "S", onClick: function () { V3.go("sectors"); } }, { label: "El historial", sub: "Los conteos cerrados", icon: "book", letter: "H", onClick: function () { V3.go("count-history"); } }] }]; }
    function wireGo(root) {
      $$("[data-open-count]", root).forEach(function (b) { b.onclick = function () { V3.goWith("count", { sid: b.getAttribute("data-open-count") }); }; });
      var c = $("[data-new-sector]", root); if (c) c.onclick = function () { V3.goWith("sectors", { add: 1 }); };
    }
    function pick(sid, fromClick) {
      sel = sid;
      $$(".cn-zone", main).forEach(function (z) { z.classList.toggle("is-sel", z.getAttribute("data-sid") === sid); });
      if (PH) { if (fromClick) phoneCard(sid); return; }
      var side = $("#side", main), old = $(".cn-card", side), card = h(cardHTML(sid));
      if (old) old.replaceWith(card); else side.insertBefore(card, side.firstChild);
      wireCard(card, sid);
    }
    function cardHTML(sid) {
      var I = DD.SECTOR_INFO[sid], o = I.open;
      return '<div class="cn-card card anim-pop">' + V3.dart.aisleSign(sname(sid)) +
        (I.due ? '<div class="cn-big"><b class="hand">' + I.due + "</b><span>" + (I.due === 1 ? "producto" : "productos") + " con el conteo vencido<br><small>de " + I.n + " que tiene</small></span></div>" + '<div class="cn-abcrow">' + letters(sid) + '<small class="muted">A cada mes · B cada 3 · C cada 6</small></div>'
          : '<div class="cn-big ok"><span>Al día. Lo próximo vence el <strong>' + esc(I.next || "15/12") + "</strong>.</span></div>") +
        '<dl class="cn-facts"><dt>Último conteo</dt><dd>' + (I.last ? esc(I.last[0]) + " · " + esc(I.last[1]) : "Nunca se contó") + "</dd></dl>" +
        (o ? '<div class="cn-open' + (late(o) ? " late" : "") + '">' + V3.dart.clipboard(o.done, o.of) + "<span><b>Lo " + (o.by.length > 1 ? "están" : "está") + " contando " + esc(people(o.by)) + "</b><small>desde " + esc(o.at) + " · lleva " + o.done + " de " + o.of + "</small>" + (late(o) ? '<span class="mark">Abierto hace ' + o.days + " días</span>" : "") + "</span></div>" : "") +
        (COUNT ? '<button class="btn main lg cn-go" data-key="E"' + (o ? "" : " data-needs-net") + ">" + icon(o ? "pencil" : "list") + (o ? "Retomar el conteo" : "Empezar a contar") + "</button>" : "") +
        '<button class="btn ghost sm" data-see>' + icon("store") + "Ver el sector</button></div>";
    }
    function wireCard(card, sid) {
      var g = $(".cn-go", card); if (g) g.onclick = function () { startOrResume(sid); };
      $("[data-see]", card).onclick = function () { V3.goWith("sectors", { open: sid }); };
    }
    function phoneCard(sid) {
      var s = V3.sheet({ title: sname(sid), body: cardHTML(sid).replace("cn-card card anim-pop", "cn-card in-sheet"), foot: false });
      wireCard(s.body, sid);
    }
    function startOrResume(sid) {
      var I = DD.SECTOR_INFO[sid];
      if (!COUNT) { V3.goWith("sectors", { open: sid }); return; }
      if (I.open) { V3.goWith("count", { sid: sid }); return; }
      if (!V3.online()) { V3.note("Para empezar un conteo hace falta conexión."); return; }
      V3.busy($(".cn-go"), 700, "Abriendo el conteo…").then(function () { V3.goWith("count", { sid: sid, "case": "new" }); });
    }
    function emptyNoSectors() {
      return '<div class="cn-empty"><div class="cn-plan empty"><span class="cn-door">' + icon("door") + 'Entrada</span><span class="cn-chalk hand">Acá va el local</span></div>' +
        '<div class="cn-empty-t"><span class="hand">Todavía no hay sectores</span><p>El primer paso es crear un sector (un lugar del local, como «Pasillo 2 · Estante 4») y ponerle productos. Después se cuenta de a un sector por vez.</p>' +
        (COUNT ? '<button class="btn main lg" data-new-sector data-key="N" data-needs-net>' + icon("plus") + "Colgar el primer cartel</button>" : "") + "</div></div>";
    }
  }

  /* ======================================================================== sectors y la hoja sector */
  function screenSectors() {
    var main, list = C === "empty" ? [] : D.SECTORS.map(function (s) { return s.id; }), names = {}, adding = false;
    D.SECTORS.forEach(function (s) { names[s.id] = s.name; });
    V3.screen({
      id: "sectors", drawer: "counts", title: "Los sectores",
      cases: [["open", "Un sector abierto (la góndola)"], ["empty-sector", "Un sector sin productos"], ["picking", "Eligiendo varios productos"], ["adding", "Colgando un cartel nuevo"], ["delete", "Borrar un sector con productos"], ["delete-open", "Borrar uno con un conteo abierto"], ["empty", "Todavía no hay sectores"]],
      render: function (m) {
        main = m; m.classList.add("sc-screen");
        m.innerHTML = '<div class="sc-head"><div class="d-title"><h2>Los sectores</h2>' + (PH ? "" : '<span class="muted">En el orden en que se recorre el local. ' + (COUNT ? "Agarrá un cartel de la manija para cambiarlo de lugar." : "") + "</span>") + "</div>" +
          (COUNT ? '<button class="btn main" data-key="N" data-needs-net id="addSign">' + icon("plus") + (PH ? "Cartel nuevo" : "Colgar un cartel nuevo") + "</button>" : "") + "</div>" +
          '<div class="sc-route" id="route"></div>';
        var b = $("#addSign", m); if (b) b.onclick = add;
        draw();
        V3.markList($("#route", m), ".sc-row", { onEnter: function (el) { openSector(el.getAttribute("data-id")); } });
        if (!PH) document.addEventListener("keydown", altMove, true);
        var o = V3.param("open"); if (C === "open" || C === "picking") o = o || "her"; if (C === "empty-sector") o = "med-empty";
        if (o) setTimeout(function () { openSector(o); }, 200);
        if (C === "adding" || V3.param("add")) setTimeout(add, 200);
        if (C === "delete") setTimeout(function () { del("pin"); }, 200);
        if (C === "delete-open") setTimeout(function () { del("her"); }, 200);
      }
    });
    function draw() {
      var route = $("#route", main);
      if (!list.length && !adding) {
        route.innerHTML = '<div class="sc-empty"><div class="sc-empty-art">' + V3.dart.aisleSign("Pasillo 2 · Estante 4") + "</div><span class=\"hand\">Todavía no hay sectores</span><p>Un sector es un lugar del local con su nombre. Sirve para contar el stock de a partes, recorriendo el local, y para saber dónde está cada cosa.</p>" +
          (COUNT ? '<button class="btn" data-first data-needs-net>' + icon("plus") + "Colgar el primer cartel</button>" : "") + "</div>";
        var f = $("[data-first]", route); if (f) f.onclick = add;
        return;
      }
      route.innerHTML = "";
      list.forEach(function (sid, i) {
        var I = DD.SECTOR_INFO[sid] || { n: 0, last: null }, o = I.open;
        var front = (COUNT ? '<span class="sc-grip" title="Agarrá para mover (Alt + ↑ ↓)"><i></i><i></i><i></i></span>' : "") +
          '<span class="sc-step">' + (i + 1) + "</span>" + '<span class="sc-sign"><span class="sign">' + esc(names[sid]) + "</span></span>" +
          '<span class="sc-n">' + icon("box") + "<b>" + I.n + "</b> " + (PH ? "" : I.n === 1 ? "producto" : "productos") + "</span>" +
          '<span class="sc-last">' + (I.last ? (PH ? "" : "Contado el ") + esc(I.last[0]) + (PH ? "" : " · cerró " + esc(first(I.last[1]))) : '<span class="mark gray">Nunca se contó</span>') + "</span>" +
          (o ? '<span class="sc-open' + (late(o) ? " late" : "") + '" title="Conteo abierto">' + V3.dart.clipboard(o.done, o.of) + (PH ? "" : "<small>" + esc(people(o.by)) + "</small>") + "</span>" : '<span class="sc-open none"></span>');
        var acts = COUNT ? [{ label: "Renombrarlo", icon: "pencil", needsNet: true, onClick: function () { rename(sid); } }]
          .concat(PH ? [{ label: "Más adelante", icon: "chevU", needsNet: true, onClick: function () { move(sid, -1); } }, { label: "Más atrás", icon: "chevD", needsNet: true, onClick: function () { move(sid, 1); } }] : [])
          .concat([{ label: "Borrarlo", icon: "trash", tone: "red", needsNet: true, onClick: function () { del(sid); } }]) : [];
        var el = V3.flipRow(front, acts, { id: sid, cls: "sc-row", backTitle: names[sid] });
        el.tabIndex = 0; el.style.setProperty("--d", i * 40 + "ms");
        $(".face.front", el).addEventListener("click", function (e) { if (e.target.closest("[data-flip],.sc-grip,input,button")) return; openSector(sid); });
        route.appendChild(el);
        if (i < list.length - 1 || adding) route.appendChild(h('<span class="sc-steps" aria-hidden="true">' + V3.dart.step() + V3.dart.step() + "</span>"));
      });
      if (adding) {
        var n = h('<div class="sc-new anim-drop"><span class="sc-step">' + (list.length + 1) + '</span><label class="sc-sign blank"><input id="newName" placeholder="El nombre del cartel" autocomplete="off" maxlength="40"></label>' +
          '<button class="btn main sm" id="hang" data-needs-net>' + icon("check") + 'Colgarlo</button><button class="btn ghost sm" id="nohang">Cancelar</button><div class="err-note" id="newErr" hidden></div></div>');
        route.appendChild(n);
        var inp = $("#newName", n); setTimeout(function () { inp.focus(); }, 60);
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); hang(); } if (e.key === "Escape") { e.stopPropagation(); adding = false; draw(); } });
        $("#hang", n).onclick = hang; $("#nohang", n).onclick = function () { adding = false; draw(); };
      }
      route.appendChild(h('<button class="sc-row nosector" data-nos><span class="sc-step">' + icon("box") + '</span><span class="sc-sign none"><span class="sign">Sin sector</span></span><span class="sc-n"><b>' + DD.NO_SECTOR.n + "</b> productos</span>" + (PH ? "" : '<span class="sc-last muted">Verlos en el stock</span>') + icon("chevR") + "</button>"));
      $("[data-nos]", route).onclick = function () { V3.goWith("stock", { sector: "none" }); };
      if (COUNT) $$(".sc-grip", route).forEach(grip);
    }
    function add() { if (!V3.online()) { V3.note("Para crear un sector hace falta conexión."); return; } adding = true; draw(); }
    function valid(v, except) {
      v = v.trim();
      if (!v) return "Ponele un nombre.";
      var dup = Object.keys(names).filter(function (k) { return k !== except && list.indexOf(k) >= 0 && D.norm(names[k]) === D.norm(v); })[0];
      return dup ? "Ya hay un sector «" + names[dup] + "»." : null;
    }
    function hang() {
      var inp = $("#newName", main), err = $("#newErr", main), bad = valid(inp.value);
      if (bad) { err.textContent = bad; err.hidden = false; inp.parentNode.classList.add("shake"); setTimeout(function () { inp.parentNode.classList.remove("shake"); }, 400); inp.focus(); return; }
      var id = "new" + Date.now(); names[id] = inp.value.trim(); DD.SECTOR_INFO[id] = { n: 0, due: 0, last: null };
      list.push(id); adding = false; draw();
      var row = $('.sc-row[data-id="' + id + '"]', main); if (row) row.classList.add("anim-drop");
      V3.done("Se colgó «" + names[id] + "»", function () { list = list.filter(function (x) { return x !== id; }); draw(); });
    }
    function rename(sid) {
      var row = $('.sc-row[data-id="' + sid + '"]', main), sign = $(".sc-sign", row), old = names[sid];
      sign.innerHTML = '<input value="' + esc(old) + '" maxlength="40">'; sign.classList.add("blank");
      var inp = $("input", sign), err = h('<div class="err-note"></div>'); err.hidden = true; $(".face.front", row).appendChild(err);
      inp.focus(); inp.select();
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { e.stopPropagation(); draw(); return; }
        if (e.key !== "Enter") return;
        e.preventDefault(); var bad = valid(inp.value, sid);
        if (bad) { err.textContent = bad; err.hidden = false; return; }
        names[sid] = inp.value.trim(); draw();
        V3.done("Ahora se llama «" + names[sid] + "»", function () { names[sid] = old; draw(); });
      });
      inp.addEventListener("blur", function () { setTimeout(function () { if (document.activeElement !== inp && $("input", sign)) draw(); }, 150); });
    }
    function move(sid, d) {
      var i = list.indexOf(sid), j = i + d; if (j < 0 || j >= list.length) return;
      var before = list.slice(); list.splice(i, 1); list.splice(j, 0, sid); draw();
      var row = $('.sc-row[data-id="' + sid + '"]', main); V3.mark(row);
      V3.done("«" + names[sid] + "» quedó " + (j + 1) + ".º en el recorrido", function () { list = before; draw(); });
    }
    function altMove(e) {
      if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown") || V3.hasLayer()) return;
      var mk = $(".sc-row.is-marked", main); if (!mk || !COUNT) return;
      e.preventDefault(); e.stopPropagation();
      if (!V3.online()) { V3.note("Para cambiar el orden hace falta conexión."); return; }
      move(mk.getAttribute("data-id"), e.key === "ArrowUp" ? -1 : 1);
    }
    /* Agarrar un cartel de la manija y llevarlo a otro lugar del recorrido */
    function grip(g) {
      g.addEventListener("pointerdown", function (e) {
        if (!V3.online()) { V3.note("Para cambiar el orden hace falta conexión."); return; }
        e.preventDefault();
        var row = g.closest(".sc-row"), sid = row.getAttribute("data-id"), y0 = e.clientY, rows = $$(".sc-row[data-id]", main), from = list.indexOf(sid), to = from;
        var mids = rows.map(function (r) { var b = r.getBoundingClientRect(); return b.top + b.height / 2; });
        row.classList.add("is-lifted"); g.setPointerCapture(e.pointerId);
        function mv(ev) {
          var dy = ev.clientY - y0; row.style.transform = "translateY(" + dy + "px) rotate(-1deg) scale(1.02)";
          var y = mids[from] + dy; to = 0; mids.forEach(function (m, k) { if (y > m) to = k; });
          if (y > mids[from]) to = Math.max(to, from); else { to = mids.filter(function (m) { return m < y; }).length; to = Math.min(to, from); }
          rows.forEach(function (r, k) { if (k === from) return; var shift = (k > from && k <= to) ? -1 : (k < from && k >= to) ? 1 : 0; r.style.transform = shift ? "translateY(" + shift * (rows[1] ? mids[1] - mids[0] : 0) + "px)" : ""; });
        }
        function up() {
          g.removeEventListener("pointermove", mv); g.removeEventListener("pointerup", up); g.removeEventListener("pointercancel", up);
          rows.forEach(function (r) { r.style.transform = ""; }); row.classList.remove("is-lifted");
          if (to !== from) move(sid, to - from);
        }
        g.addEventListener("pointermove", mv); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
      });
    }
    function del(sid) {
      var I = DD.SECTOR_INFO[sid], o = I.open;
      if (o) {
        var s1 = V3.sheet({ title: "No se puede borrar", width: 480, body: '<div class="sc-cant">' + V3.dart.clipboard(o.done, o.of) + "<p><b>«" + esc(names[sid]) + "» tiene un conteo abierto.</b> Lo " + (o.by.length > 1 ? "están" : "está") + " contando " + esc(people(o.by)) + " desde " + esc(o.at) + ". Para borrarlo, primero hay que cerrar o descartar ese conteo.</p></div>",
          foot: '<button class="btn" data-x>Entendido</button><button class="btn main" data-goc>' + icon("pencil") + "Ir al conteo</button>" });
        $("[data-x]", s1.el).onclick = function () { s1.close(); }; $("[data-goc]", s1.el).onclick = function () { V3.goWith("count", { sid: sid }); };
        return;
      }
      function go() {
        var row = $('.sc-row[data-id="' + sid + '"]', main), before = list.slice();
        if (row) row.classList.add("anim-crumple");
        setTimeout(function () {
          list = list.filter(function (x) { return x !== sid; }); DD.NO_SECTOR.n += I.n; draw();
          V3.done("Se descolgó «" + names[sid] + "»" + (I.n ? ": " + I.n + " productos quedaron «Sin sector»" : ""), function () { list = before; DD.NO_SECTOR.n -= I.n; draw(); });
        }, 380);
      }
      if (!I.n) { go(); return; }
      var s = V3.sheet({ title: "¿Borrar «" + names[sid] + "»?", width: 480, body: '<div class="sc-cant"><span class="sc-loose">' + icon("box") + icon("box") + icon("box") + "</span><p>Tiene <b>" + I.n + " productos</b>. Si lo borrás, quedan «Sin sector» hasta que les pongas otro. Su stock no cambia.</p></div>",
        foot: '<button class="btn" data-x>Cancelar</button><button class="btn danger" data-del data-needs-net>' + icon("trash") + "Borrarlo: " + I.n + " quedan sin sector</button>" });
      $("[data-x]", s.el).onclick = function () { s.close(); };
      $("[data-del]", s.el).onclick = function () { s.close(); go(); };
    }

    /* La hoja de un sector: la góndola con sus etiquetas */
    function openSector(sid) {
      var empty = sid === "med-empty"; if (empty) sid = "med";
      var I = DD.SECTOR_INFO[sid], o = I.open, its = empty ? [] : items(sid), picked = {}, closed = DD.HISTORY.filter(function (x) { return x.sector === sid; });
      if (C === "picking") { its.slice(0, 3).forEach(function (p) { picked[p.id] = true; }); }
      var body = h('<div class="sh-sector"><div class="sh-top">' + V3.dart.aisleSign(names[sid]) + '<div class="sh-facts"><span><b>' + (empty ? 0 : I.n) + "</b> productos</span><span>" + (I.last ? "Último conteo: " + esc(I.last[0]) + " · " + esc(I.last[1]) : "Nunca se contó") + "</span>" +
        (o ? '<span class="sh-open">' + icon("pencil") + "Conteo abierto: " + esc(people(o.by)) + ", desde " + esc(o.at) + ", lleva " + o.done + " de " + o.of + "</span>" : "") + "</div></div>" +
        '<div class="sh-shelf" id="shelf"></div><div class="sh-pickbar" id="pickbar" hidden></div>' +
        (closed.length ? '<div class="sh-closed"><span>Conteos cerrados:</span>' + closed.map(function (x) { return '<button class="link" data-hist="' + x.id + '">' + esc(x.closed.split(" ")[0]) + " · " + (x.diffs ? x.diffs + (x.diffs === 1 ? " diferencia" : " diferencias") : "sin diferencias") + "</button>"; }).join("") + "</div>" : "") + "</div>");
      var foot = h('<div class="sh-foot"></div>');
      var cj = COUNT ? V3.cajon([{ title: names[sid], items: [{ label: "Renombrarlo", icon: "pencil", needsNet: true, onClick: function () { s.close(); setTimeout(function () { rename(sid); }, 260); } }, { label: "Borrarlo", icon: "trash", needsNet: true, onClick: function () { s.close(); setTimeout(function () { del(sid); }, 260); } }] }]) : null;
      if (cj) foot.appendChild(cj);
      foot.appendChild(h('<button class="btn" data-key="P" data-pdf>' + icon("print") + (PH ? "PDF" : "Bajar el PDF para contar en papel") + "</button>"));
      if (COUNT) foot.appendChild(h('<button class="btn main" data-key="C" data-count' + (o ? "" : " data-needs-net") + ">" + icon(o ? "pencil" : "list") + (o ? "Retomar el conteo" : "Contar") + "</button>"));
      var s = V3.sheet({ title: names[sid], width: 820, cls: "sh-sheet", body: body, foot: foot });
      function drawShelf() {
        var shelf = $("#shelf", body);
        if (!its.length) { shelf.innerHTML = '<div class="empty-hint"><span class="hand">Este estante está vacío</span><span>Se le ponen productos desde su ficha, desde la lista de stock (eligiendo varios) o contándolos acá: lo que se cuenta queda en este sector.</span></div>'; return; }
        shelf.innerHTML = '<div class="sh-rail">' + its.map(function (p, i) {
          return '<label class="sh-tag' + (p.due ? " due" : "") + (picked[p.id] ? " picked" : "") + '" style="--d:' + (i % 8) * 25 + 'ms">' + (COUNT ? '<input type="checkbox" data-pick="' + p.id + '"' + (picked[p.id] ? " checked" : "") + ">" : "") +
            '<span class="sh-code">' + esc(p.code || "—") + '</span><span class="sh-desc">' + esc(p.desc) + "</span>" + letter(p.letter) +
            '<span class="sh-when">' + (p.due ? '<i class="dot"></i>' : "") + (p.last ? esc(p.last) : "Nunca") + "</span></label>";
        }).join("") + "</div>";
        $$("[data-pick]", shelf).forEach(function (c) { c.onchange = function () { picked[c.getAttribute("data-pick")] = c.checked; c.closest(".sh-tag").classList.toggle("picked", c.checked); bar(); }; });
        bar();
      }
      function bar() {
        var n = Object.keys(picked).filter(function (k) { return picked[k]; }).length, pb = $("#pickbar", body);
        pb.hidden = !n; if (!n) return;
        pb.innerHTML = "<b>" + n + (n === 1 ? " elegido" : " elegidos") + '</b><button class="btn sm" data-out data-needs-net>' + icon("x") + 'Sacarlos del sector</button><button class="btn sm" data-to data-needs-net>' + icon("next") + "Pasarlos a otro</button>";
        $("[data-out]", pb).onclick = function () { take(n, null); };
        $("[data-to]", pb).onclick = function () {
          var others = list.filter(function (x) { return x !== sid; });
          var w = V3.sheet({ title: "¿A qué sector?", width: 520, body: '<div class="sh-to">' + others.map(function (x) { return '<button class="aisle-pick" data-dest="' + x + '">' + V3.dart.aisleSign(names[x]) + "</button>"; }).join("") + "</div>", foot: false });
          $$("[data-dest]", w.el).forEach(function (b) { b.onclick = function () { w.close(); take(n, b.getAttribute("data-dest")); }; });
        };
      }
      function take(n, dest) {
        var gone = its.filter(function (p) { return picked[p.id]; }), keep = its;
        $$(".sh-tag.picked", body).forEach(function (t) { t.classList.add("anim-into-drawer"); });
        setTimeout(function () {
          its = its.filter(function (p) { return !picked[p.id]; }); picked = {}; drawShelf();
          V3.done(dest ? n + " pasaron a «" + names[dest] + "»" : n + " quedaron «Sin sector»", function () { its = keep; drawShelf(); });
        }, 320);
        void gone;
      }
      drawShelf();
      $("[data-pdf]", s.el).onclick = function (e) { V3.busy(e.currentTarget, 900, "Armando el PDF…").then(function () { V3.done("Se bajó «Conteo " + names[sid] + ".pdf»: código y descripción, sin cantidades"); }); };
      var cb = $("[data-count]", s.el); if (cb) cb.onclick = function () { if (!o && !V3.online()) return; V3.goWith("count", o ? { sid: sid } : { sid: sid, "case": "new" }); };
      $$("[data-hist]", s.el).forEach(function (b) { b.onclick = function () { V3.goWith("count-history", { id: b.getAttribute("data-hist") }); }; });
    }
  }

  /* ======================================================================== count: El conteo */
  var SIM = { "7790001000116": "hammer", "7798123400017": "hammer", "7790001000055": "disc", "7790001000284": "lamp" };  // lo que lee «Simular» en esta maqueta
  function screenCount() {
    var sid = V3.param("sid") || DD.COUNT_SECTOR, I = DD.SECTOR_INFO[sid] || { n: 0 }, NEW = C === "new" || (sid !== DD.COUNT_SECTOR && !I.open);
    var its = C === "empty" ? [] : items(sid), lines = {}, found = (NEW || C === "empty") ? [] : DD.COUNT_FOUND.slice(), main, st = { sel: null, q: "", mode: "add", foreign: null, unknown: null, offerFound: false };
    if (!NEW && sid === DD.COUNT_SECTOR) Object.keys(DD.COUNT_LINES).forEach(function (k) { lines[k] = Object.assign({}, DD.COUNT_LINES[k]); });
    if (!NEW && sid === "ele") its.slice(0, 6).forEach(function (p, i) { lines[p.id] = { qty: 3 + i * 4, by: "Tomás Rivas", at: "27/11 17:" + (20 + i) }; });
    if (C === "done") its.forEach(function (p, i) { if (!lines[p.id]) lines[p.id] = { qty: [2, 0, 4, 3, 1, 30][i % 6], by: ME, at: "9:" + (30 + i) }; });
    Object.keys(lines).forEach(function (k) { lines[k].pending = !V3.online() && (lines[k].pending || lines[k].by === ME); });
    var counters = NEW ? [ME] : (I.open ? I.open.by : [ME]);
    V3.screen({
      id: "count", drawer: "counts", title: PH ? "Contando" : "Conteo de " + sname(sid),
      cases: [["chosen", "Eligió un producto"], ["twice", "Ya estaba contado: Sumar o Reemplazar"], ["other", "Un producto de otro sector"], ["scanning", "Contando escaneando"], ["found", "Un código que no es de ningún producto"],
        ["done", "Ya se contó todo"], ["new", "Recién empezado"], ["lost", "Se perdieron renglones sin conexión"], ["discard", "Descartar el conteo"], ["empty", "Un sector sin productos"]],
      render: function (m) {
        main = m; m.classList.add("ct-screen");
        var tools = '<div class="ct-tools">' + '<label class="field ct-search" data-key="B">' + icon("search") + '<input id="cq" placeholder="' + (PH ? "Buscar" : "Buscar por descripción o código") + '" autocomplete="off" data-autofocus></label>' +
          '<button class="gun-btn" id="scan1" data-key="E" title="Escanear con el celular">' + V3.art.gun() + "Escanear</button>" +
          (PH ? "" : '<button class="gun-btn ct-clickbtn" id="scanN" data-key="C" title="Contar escaneando: cada lectura suma 1">' + V3.dart.clicker(0) + "Contar escaneando</button>") + "</div>";
        var board = '<div class="clipboard ct-board"><span class="board-clip"></span><div class="planilla ct-sheet">' +
          '<div class="ct-sheet-head">' + V3.dart.aisleSign(sname(sid)) + '<span class="ct-prog" id="prog"></span>' + avatars(counters) + "</div>" +
          '<div class="ct-rows" id="rows"></div></div></div>';
        if (PH) {
          m.innerHTML = '<div class="ct-alerts" id="alerts"></div>' + board + '<div class="ct-thumbbar">' + tools + "</div>";
        } else {
          m.innerHTML = '<section class="ct-left"><div class="ct-alerts" id="alerts"></div>' + tools + board + '</section><aside class="ct-side"><div class="ct-desk" id="desk"></div><div class="ct-side-foot" id="sideFoot"></div></aside>';
        }
        alerts();
        var q = $("#cq", m), t;
        q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { st.q = q.value; draw(); var f = $(".ct-row", main); if (f && st.q) V3.mark(f); }, 120); });
        q.addEventListener("keydown", function (e) { if (e.key === "Escape" && q.value) { q.value = ""; st.q = ""; draw(); } });
        $("#scan1", m).onclick = function () { scan(false); };
        var sn = $("#scanN", m); if (sn) sn.onclick = function () { scan(true); };
        V3.markList($("#rows", m), ".ct-row", { enterWithText: true, onEnter: function (el) { choose(el.getAttribute("data-pid")); } });
        draw(); foot();
        if (C === "chosen") choose(its.filter(function (p) { return !lines[p.id]; })[0].id);
        if (C === "twice") choose("hammer");
        if (V3.param("pick")) choose(V3.param("pick"), "set");
        if (C === "other") choose("lamp");
        if (C === "found") { st.unknown = "7791234500009"; st.offerFound = true; desk(); if (PH) phoneDesk(); }
        if (C === "scanning") setTimeout(function () { scan(true); }, 250);
        if (C === "discard") setTimeout(discard, 250);
      }
    });
    function alerts() {
      var a = $("#alerts", main), html = "";
      if (C === "lost") html += '<div class="alert red anim-drop">' + icon("warning") + "<span><b>Se perdieron 2 renglones contados sin conexión.</b> Cuando volvió la conexión, el conteo de «" + esc(sname(sid)) + "» ya lo había cerrado Lucía Ferreyra a las 10:20.</span></div>";
      if (!V3.online()) html += '<div class="alert amber">' + icon("cloud") + "<span>" + (PH ? "Sin conexión: lo contado queda acá y se manda al volver." : "Sin conexión: seguí contando. Lo que anotes queda guardado acá, marcado «Sin mandar», y se manda solo al volver.") + "</span></div>";
      if (NEW && C !== "empty") html += '<div class="alert blue">' + icon("info") + "<span>" + (PH ? "Conteo empezado. No se ve el stock: contá lo que hay." : "Empezó el conteo. Mientras se cuenta no se ve el stock: anotá lo que hay en el estante.") + "</span></div>";
      a.innerHTML = html;
    }
    function done() { return its.filter(function (p) { return lines[p.id]; }).length; }
    function pendingCount() { return its.length - done(); }
    function draw() {
      $("#prog", main).innerHTML = '<span class="ct-ticks">' + its.map(function (p) { return '<i class="' + (lines[p.id] ? "on" : "") + '"></i>'; }).join("") + '</span><b class="hand">' + done() + " de " + its.length + "</b>";
      var rows = $("#rows", main), L = st.q ? D.search(st.q, its) : its;
      if (!its.length && !st.q) {
        rows.innerHTML = '<div class="empty-hint ct-empty"><span class="hand">Este sector no tiene productos</span><span>' + (PH ? "Escaneá o buscá lo que hay en el estante: lo que cuentes queda en este sector." : "Empezá escaneando o buscando lo que hay en el estante: lo que cuentes queda en este sector.") + "</span></div>";
        drawFound(rows); return;
      }
      var todo = L.filter(function (p) { return !lines[p.id]; }), did = L.filter(function (p) { return lines[p.id]; });
      var others = st.q ? D.search(st.q).filter(function (p) { return p.sector !== sid && !p.kind; }).slice(0, 4) : [];
      rows.innerHTML = "";
      if (todo.length) rows.appendChild(h('<div class="ct-sec">Falta contar <span>' + todo.length + "</span></div>"));
      todo.forEach(function (p) { rows.appendChild(h('<button class="ct-row todo" data-pid="' + p.id + '"><span class="ct-box"></span>' + DD.thumb(p, "ct-thumb") + '<span class="ct-desc"><b>' + esc(p.desc) + "</b><small>" + esc(p.code || "sin código") + "</small></span>" + '<span class="ct-blank"></span></button>')); });
      if (did.length) rows.appendChild(h('<div class="ct-sec">Contado <span>' + did.length + "</span></div>"));
      did.forEach(function (p) {
        var l = lines[p.id];
        var front = '<span class="ct-box on">' + icon("check") + "</span>" + DD.thumb(p, "ct-thumb") + '<span class="ct-desc"><b>' + esc(p.desc) + "</b><small>" + esc(first(l.by)) + " · " + esc(l.at) + (l.pending ? ' · <span class="ct-pend">' + icon("clock") + "Sin mandar</span>" : "") + "</small></span>" +
          '<span class="ct-qty hand">' + DD.qtyStr(l.qty) + "<small>" + esc(p.unit) + "</small></span>";
        var el = V3.flipRow(front, COUNT ? [{ label: "Corregirlo", icon: "pencil", onClick: function () { choose(p.id, "set"); } }, { label: "Quitarlo", icon: "trash", tone: "red", onClick: function () { remove(p.id); } }] : [], { id: p.id, cls: "ct-row done-row", backTitle: p.desc });
        el.setAttribute("data-pid", p.id); el.tabIndex = 0;
        rows.appendChild(el);
      });
      if (others.length) {
        rows.appendChild(h('<div class="ct-sec other">De otros sectores</div>'));
        others.forEach(function (p) { rows.appendChild(h('<button class="ct-row todo foreign" data-pid="' + p.id + '"><span class="ct-box"></span>' + DD.thumb(p, "ct-thumb") + '<span class="ct-desc"><b>' + esc(p.desc) + "</b><small>" + esc(p.sector ? sname(p.sector) : "Sin sector") + "</small></span></button>")); });
      }
      if (!L.length && !others.length) rows.appendChild(h('<div class="empty-hint"><span class="hand">Nada con «' + esc(st.q) + '»</span><span>Probá con otra palabra o escanealo.</span></div>'));
      $$(".ct-row", rows).forEach(function (r) { r.addEventListener("click", function (e) { if (e.target.closest("[data-flip],.face.back")) return; choose(r.getAttribute("data-pid")); }); });
      drawFound(rows);
    }
    function drawFound(rows) {
      if (!found.length) return;
      rows.appendChild(h('<div class="ct-found"><span class="ct-found-t">' + icon("note") + "Encontrado sin producto</span>" + found.map(function (f) { return '<span class="ct-found-n"><b>' + esc(f.desc) + '</b><span class="hand">' + f.qty + " un.</span><small>" + esc(first(f.by)) + "</small></span>"; }).join("") + "</div>"));
    }
    function foot() {
      var canReview = ADJ, all = its.length > 0 && pendingCount() === 0;
      var html = "";
      if (canReview && (!PH || all)) html += '<button class="btn' + (all ? " main lg" : "") + ' ct-review" data-key="R" data-needs-net>' + icon("check") + "Revisar y cerrar</button>";
      var cj = V3.cajon([{ title: "El conteo", items: [
        { label: "Revisar y cerrar", sub: pendingCount() + " sin contar todavía", icon: "check", perm: "Ajustar stock", needsNet: true, letter: "R", onClick: review },
        { label: "Dejarlo para después", sub: "Queda abierto y se retoma desde cualquier dispositivo", icon: "clock", letter: "D", onClick: function () { V3.done("El conteo queda abierto"); setTimeout(function () { V3.go("counts"); }, 600); } },
        { label: "Ver el sector", icon: "store", letter: "S", onClick: function () { V3.goWith("sectors", { open: sid }); } },
        { label: "Descartar el conteo", sub: "Sin mover nada de stock", icon: "trash", perm: "Contar stock", needsNet: true, letter: "X", onClick: discard }
      ].filter(function (it) { return !(it.letter === "R" && (!PH || all)); }) }]);
      var box = PH ? $(".ct-thumbbar", main) : $("#sideFoot", main);
      $$(".ct-review, .cajon-handle", box).forEach(function (x) { x.remove(); });
      if (PH) { box.insertBefore(cj, box.firstChild); if (html) box.insertAdjacentHTML("afterbegin", html); }
      else { box.insertAdjacentHTML("beforeend", html); box.appendChild(cj); }
      var r = $(".ct-review", box); if (r) r.onclick = review;
      if (!PH) desk();
    }
    function review() { if (!V3.online()) { V3.note("Para revisar y cerrar hace falta conexión."); return; } V3.goWith("count-review", { sid: sid }); }
    /* La mesa: lo que se está contando ahora */
    function desk() {
      var box = PH ? null : $("#desk", main);
      var html = deskHTML();
      if (PH) return html;
      box.innerHTML = html; wireDesk(box);
    }
    function deskHTML() {
      if (st.offerFound) {
        return '<div class="ct-card card anim-pop"><div class="ct-unknown">' + icon("barcode") + "<span><b>Ese código no es de ningún producto</b><small>" + esc(st.unknown) + "</small></span></div>" +
          '<p class="small muted">' + (PH ? "Si está en el estante, anotalo aparte: no suma stock." : "Si está en el estante, anotalo aparte como «Encontrado sin producto»: no suma stock y le avisa al administrador.") + "</p>" +
          '<label class="field">' + icon("pencil") + '<input id="fdesc" placeholder="Qué es (por ejemplo, «Mango de martillo»)"></label>' +
          '<div class="ct-qtyrow"><span>¿Cuántos?</span><span class="stepper"><button data-q="-1">' + icon("minus") + '</button><input id="fqty" value="1" inputmode="numeric"><span class="unit">un.</span><button data-q="1">' + icon("plus") + "</button></span></div>" +
          '<div class="err-note" id="ferr" hidden></div><div class="ct-acts"><button class="btn ghost" data-cancel>Cancelar</button><button class="btn main lg" data-found data-key="N">' + icon("note") + "Anotar como encontrado sin producto</button></div></div>";
      }
      if (!st.sel && !its.length) return '<div class="ct-idle">' + V3.dart.clipboard(0, 1) + '<span class="hand">Un estante sin anotar</span><p>Escaneá o buscá lo que hay en el estante: lo que cuentes queda en este sector.</p></div>';
      if (!st.sel) {
        return '<div class="ct-idle">' + V3.dart.clipboard(done(), its.length) + '<span class="hand">' + (pendingCount() ? "¿Qué hay en el estante?" : "Ya se contó todo") + "</span><p>" + (pendingCount() ? "Escanealo, buscalo o tocalo en la planilla. Se cuenta a ciegas: no se ve cuánto debería haber." : (ADJ ? "Ahora, «Revisar y cerrar»." : "Avisale a quien tenga «Ajustar stock» para que lo cierre.")) + "</p></div>";
      }
      var p = prod(st.sel), l = lines[p.id], f = st.foreign;
      var html = '<div class="ct-card card anim-pop">' + '<div class="ct-card-top">' + DD.thumb(p, "ct-big-thumb") + "<div><b>" + esc(p.desc) + "</b><small>" + esc(p.code || "sin código") + (p.brand ? " · " + esc(p.brand) : "") + "</small></div></div>";
      if (f) {
        html += '<div class="alert amber">' + icon("store") + "<span>" + (f.from ? "Está en «" + esc(sname(f.from)) + "». ¿Lo pasás a este sector?" : "No tiene sector. ¿Lo ponés en este?") +
          (f.other ? "<br><b>" + esc(first(f.other.by)) + " ya lo contó en el conteo abierto de «" + esc(sname(f.from)) + "»: " + f.other.qty + ".</b> Va a quedar solo en este." : "") + "</span></div>" +
          '<div class="ct-acts"><button class="btn ghost" data-cancel>Cancelar</button><button class="btn main" data-move data-key="P">' + icon("next") + "Pasarlo acá</button></div></div>";
        return html;
      }
      if (l) {
        var mine = l.by === ME;
        html += '<div class="ct-twice"><span class="hand">' + (mine ? "Ya contaste " : esc(first(l.by)) + " ya contó ") + DD.qtyStr(l.qty) + "</span>" +
          '<div class="ct-mode"><button class="stamp' + (st.mode === "add" ? " is-on" : "") + '" data-mode="add">' + icon("plus") + 'Sumar</button><button class="stamp' + (st.mode === "set" ? " is-on" : "") + '" data-mode="set">' + icon("refresh") + "Reemplazar</button></div></div>";
      }
      html += '<div class="ct-qtyrow big"><span>' + (l ? (st.mode === "add" ? "¿Cuántos más?" : "¿Cuántos hay?") : "¿Cuántos hay?") + '</span><span class="stepper"><button data-q="-1" aria-label="Uno menos">' + icon("minus") + '</button><input id="qty" inputmode="' + (p.unit === "un." ? "numeric" : "decimal") + '" autocomplete="off"><span class="unit">' + esc(p.unit) + '</span><button data-q="1" aria-label="Uno más">' + icon("plus") + "</button></span></div>" +
        '<div class="ct-calc hand" id="calc"></div><div class="err-note" id="qerr" hidden></div>' +
        '<div class="ct-acts"><button class="btn ghost" data-cancel>' + (PH ? "Cancelar" : "Esc · Volver al buscador") + '</button><button class="btn main lg" data-save>' + icon("check") + "Anotar</button></div></div>";
      return html;
    }
    function wireDesk(box, close) {
      var b;
      $$("[data-cancel]", box).forEach(function (x) { x.onclick = function () { reset(); if (close) close(); }; });
      if ((b = $("[data-move]", box))) b.onclick = function () { var f = st.foreign; st.foreign = null; its = its.concat([prod(st.sel)]); draw(); V3.done("«" + prod(st.sel).desc + "» pasó a «" + sname(sid) + "»", function () {}); if (close) close(); choose(st.sel, null, true); void f; };
      $$("[data-mode]", box).forEach(function (x) { x.onclick = function () { st.mode = x.getAttribute("data-mode"); $$("[data-mode]", box).forEach(function (y) { y.classList.toggle("is-on", y === x); }); var lb = $(".ct-qtyrow span", box); if (lb) lb.textContent = st.mode === "add" ? "¿Cuántos más?" : "¿Cuántos hay?"; calc(box); }; });
      $$("[data-q]", box).forEach(function (x) { x.onclick = function () { var i = $("input", x.parentNode), v = Number(String(i.value || 0).replace(",", ".")) || 0; i.value = DD.qtyStr(Math.max(0, v + Number(x.getAttribute("data-q")))); calc(box); i.focus(); }; });
      var qi = $("#qty", box);
      if (qi) {
        if (C === "twice" && st.sel === "hammer" && !qi.value) qi.value = "3";
        qi.addEventListener("input", function () { calc(box); });
        qi.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); save(box, close); } if (e.key === "Escape") { e.stopPropagation(); reset(); if (close) close(); } });
        $("[data-save]", box).onclick = function () { save(box, close); };
        calc(box);
        setTimeout(function () { if (!PH || close) qi.focus(); }, 60);
      }
      if ((b = $("[data-found]", box))) {
        var fd = $("#fdesc", box); if (C === "found" && fd && !fd.value) fd.value = "Mango de pinza suelto";
        b.onclick = function () {
          var d = $("#fdesc", box).value.trim(), n = Number($("#fqty", box).value), err = $("#ferr", box);
          if (!d) { err.textContent = "Escribí qué es."; err.hidden = false; return; }
          if (!(n > 0) || n % 1) { err.textContent = "Tiene que ser un número entero, más que 0."; err.hidden = false; return; }
          found.push({ desc: d, qty: n, by: ME }); reset(); draw(); if (close) close();
          V3.done("Anotado aparte: «" + d + "», " + n + " un.");
        };
      }
    }
    function calc(box) {
      var qi = $("#qty", box); if (!qi) return;
      var p = prod(st.sel), l = lines[p.id], raw = String(qi.value).trim(), v = Number(raw.replace(",", ".")), err = $("#qerr", box), c = $("#calc", box), bad = null;
      if (raw && (isNaN(v) || v < 0)) bad = "Tiene que ser un número, 0 o más.";
      else if (raw && p.unit === "un." && v % 1) bad = "Va por unidad: sin decimales.";
      err.hidden = !bad; err.textContent = bad || ""; qi.closest(".stepper").classList.toggle("bad", !!bad);
      c.textContent = l && raw && !bad ? (st.mode === "add" ? "Queda " + DD.qtyStr(l.qty) + " + " + DD.qtyStr(v) + " = " + DD.qtyStr(l.qty + v) : "Queda " + DD.qtyStr(v) + " (en vez de " + DD.qtyStr(l.qty) + ")") : "";
      return bad;
    }
    function save(box, close) {
      var qi = $("#qty", box), raw = String(qi.value).trim(), p = prod(st.sel), l = lines[p.id];
      if (!raw) { var e = $("#qerr", box); e.textContent = "Escribí cuántos hay (0 si no hay ninguno)."; e.hidden = false; qi.closest(".stepper").classList.add("bad", "shake"); return; }
      if (calc(box)) return;
      var v = Number(raw.replace(",", ".")), before = l ? Object.assign({}, l) : null;
      var q = l && st.mode === "add" ? l.qty + v : v;
      var now = new Date(), at = now.getHours() + ":" + ("0" + now.getMinutes()).slice(-2);
      lines[p.id] = { qty: q, by: ME, at: at, pending: !V3.online() };
      var pid = p.id; reset(); draw(); foot(); if (close) close();
      var row = $('.ct-row[data-pid="' + pid + '"]', main); if (row) row.classList.add("anim-drop");
      V3.done("Anotado: " + p.desc + ", " + DD.qtyStr(q) + " " + p.unit + (V3.online() ? "" : " (sin mandar)"), function () { if (before) lines[pid] = before; else delete lines[pid]; draw(); foot(); });
    }
    function remove(pid) {
      var before = lines[pid]; delete lines[pid]; draw(); foot();
      V3.done("Se quitó «" + prod(pid).desc + "» de lo contado", function () { lines[pid] = before; draw(); foot(); });
    }
    function reset() {
      st.sel = null; st.foreign = null; st.mode = "add"; st.offerFound = false; st.unknown = null;
      if (!PH) { desk(); var q = $("#cq", main); if (q) { q.focus(); q.select(); } }
    }
    function choose(pid, mode, keep) {
      var p = prod(pid); if (!p) return;
      st.sel = pid; st.offerFound = false; st.mode = mode || "add";
      if (!keep) {
        var inThis = its.some(function (x) { return x.id === pid; });
        st.foreign = inThis ? null : { from: p.sector || null, other: p.sector === "ele" ? { by: "Tomás Rivas", qty: 24 } : null };
      }
      $$(".ct-row", main).forEach(function (r) { r.classList.toggle("is-sel", r.getAttribute("data-pid") === pid); });
      if (PH) phoneDesk(); else desk();
    }
    function phoneDesk() {
      var s = V3.sheet({ title: st.offerFound ? "Código desconocido" : st.sel ? "Contar" : "", cls: "ct-qsheet", body: deskHTML(), foot: false, onClose: function (why) { if (why) { st.sel = null; st.foreign = null; st.offerFound = false; } } });
      wireDesk(s.body, function () { s.close(); });
    }
    /* Escanear: uno por vez, o con el contador manual (cada lectura suma 1) */
    function scan(continuous) {
      var o = { continuous: continuous, onRead: read }, sh = V3.scanner(o), last = { pid: null };
      var mode = h('<div class="ct-scanmode"' + (PH ? "" : " hidden") + '><button class="ct-mode-opt' + (continuous ? "" : " is-on") + '" data-m="1">' + icon("barcode") + "<b>Uno por vez</b><small>Escribo cuántos hay</small></button>" +
        '<button class="ct-mode-opt' + (continuous ? " is-on" : "") + '" data-m="n">' + V3.dart.clicker(0) + "<b>Contar escaneando</b><small>Cada lectura suma 1</small></button></div>");
      var clk = h('<div class="ct-clicker"' + (continuous ? "" : " hidden") + '><div class="ct-clicker-art" id="clkArt">' + V3.dart.clicker(0) + '</div><div class="ct-clicker-t" id="clkT"><b>Apuntá al primero</b><small>Cada lectura suma 1 al producto leído.</small></div></div>');
      var body = $(".sheet-body", sh.el); body.insertBefore(clk, body.firstChild); body.insertBefore(mode, body.firstChild);
      $$("[data-m]", mode).forEach(function (b) { b.onclick = function () { o.continuous = b.getAttribute("data-m") === "n"; $$("[data-m]", mode).forEach(function (x) { x.classList.toggle("is-on", x === b); }); clk.hidden = !o.continuous; }; });
      function read(code) {
        var pid = SIM[code] || (D.BARCODES[code] && D.BARCODES[code].id);
        if (!o.continuous) { setTimeout(function () { if (!pid) { st.unknown = code; st.offerFound = true; st.sel = null; if (PH) phoneDesk(); else desk(); } else choose(pid); }, 280); return; }
        var t = $("#clkT", clk);
        if (!pid) { t.innerHTML = '<b class="red">Ese código no es de ningún producto</b><small>' + esc(code) + '</small><button class="btn sm" data-key="N" data-fnd>' + icon("note") + "Anotarlo como encontrado sin producto</button>"; $("[data-fnd]", t).onclick = function () { sh.close(); st.unknown = code; st.offerFound = true; st.sel = null; if (PH) phoneDesk(); else desk(); }; return; }
        var p = prod(pid);
        if (!its.some(function (x) { return x.id === pid; })) { t.innerHTML = '<b>' + esc(p.desc) + '</b><small class="red">Está en «' + esc(sname(p.sector)) + "». Cerrá el lector para decidir si lo pasás acá.</small>"; setTimeout(function () { sh.close(); choose(pid); }, 900); return; }
        var l = lines[pid];
        lines[pid] = { qty: (l ? l.qty : 0) + 1, by: ME, at: "ahora", pending: !V3.online() };
        $("#clkArt", clk).innerHTML = V3.dart.clicker(lines[pid].qty); $("#clkArt", clk).classList.remove("tick"); void clk.offsetWidth; $("#clkArt", clk).classList.add("tick");
        if (PH && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) try { navigator.vibrate(30); } catch (e) { /* sin vibrador */ }
        t.innerHTML = "<b>" + esc(p.desc) + '</b><span class="hand">lleva ' + DD.qtyStr(lines[pid].qty) + "</span>";
        last.pid = pid; draw(); foot();
      }
      if (C === "scanning") { read("7790001000116"); read("7798123400017"); }
    }
    function discard() {
      var n = done() + found.length;
      var s = V3.sheet({ title: "¿Descartar el conteo?", width: 480, body: '<div class="sc-cant">' + V3.dart.clipboard(done(), its.length) + "<p>Se pierden <b>" + n + " renglones contados</b>" + (I.open && I.open.by.length > 1 ? ", también los de " + esc(people(I.open.by.filter(function (x) { return x !== ME; }))) : "") + ". El stock no cambia.</p></div>",
        foot: '<button class="btn" data-x>No, seguir contando</button><button class="btn danger" data-d data-needs-net>' + icon("trash") + "Descartar " + n + " renglones</button>" });
      $("[data-x]", s.el).onclick = function () { s.close(); };
      $("[data-d]", s.el).onclick = function () { s.close(); var b = $(".ct-board", main); b.classList.add("anim-crumple"); setTimeout(function () { V3.done("Se descartó el conteo de «" + sname(sid) + "»"); setTimeout(function () { V3.go("counts"); }, 700); }, 400); };
    }
  }

  /* ======================================================================== count-review: Revisar y cerrar */
  // [pid, contado, esperado (null: estaba «sin contar»), quién]
  var REVIEW = [["hammer", 8, 8, "Ana Núñez"], ["disc", 118, 120, "Ana Núñez"], ["pliers", 5, 6, "Lucía Ferreyra"], ["hinge", 12, 36, "Lucía Ferreyra"], ["wrench", 14, 14, "Lucía Ferreyra"],
    ["grinder", 1, 2, "Ana Núñez"], ["disc2", 41, 30, "Ana Núñez"], ["holesaw25", 3, null, "Lucía Ferreyra"]];
  var NOTCOUNTED = [["drill", 3], ["holesaw", 2], ["lock", 4]];
  function big(d, exp) { return Math.abs(d) >= DD.BIG.qty && exp && Math.abs(d) / exp * 100 >= DD.BIG.pct; }
  function screenReview() {
    var sid = V3.param("sid") || DD.COUNT_SECTOR, main, nc = {}, foldOpen = false;
    NOTCOUNTED.forEach(function (x) { nc[x[0]] = C === "zero" ? "zero" : "skip"; });
    var rows = REVIEW.map(function (r) { var p = prod(r[0]); return { p: p, cnt: r[1], exp: r[2], by: r[3], d: r[2] == null ? null : r[1] - r[2] }; });
    var diffs = rows.filter(function (r) { return r.d; }).sort(function (a, b) { return Math.abs(b.d * b.p.c) - Math.abs(a.d * a.p.c) || Math.abs(b.d) - Math.abs(a.d); });
    var same = rows.filter(function (r) { return r.d === 0; }), firsts = rows.filter(function (r) { return r.d === null; });
    var counters = ["Ana Núñez", "Lucía Ferreyra"];
    V3.screen({
      id: "count-review", drawer: "counts", title: "Revisar y cerrar", perm: "Ajustar stock",
      cases: [["zero", "Todos los no contados: «No hay ninguno»"], ["closing", "Cerrando (el avance)"], ["closed", "Cerrado"], ["fail", "No se pudo cerrar"]],
      render: function (m) {
        main = m; m.classList.add("rvw-screen");
        var sheet = '<div class="clipboard rvw-board"><span class="board-clip"></span><div class="planilla rvw-sheet">' +
          '<div class="rvw-head">' + V3.dart.aisleSign(sname(sid)) + '<span class="rvw-meta">' + avatars(counters) + "<span>" + esc(people(counters)) + " contaron <b>" + rows.length + "</b> de " + (rows.length + NOTCOUNTED.length) + "</span></span></div>" +
          '<div class="rvw-rows" id="rvRows"></div></div></div>';
        var side = '<aside class="rvw-side"><div class="rvw-stub card" id="stub"></div></aside>';
        m.innerHTML = PH ? '<div class="d-title"><h2>Revisar y cerrar</h2></div>' + sheet + '<div class="rvw-thumb" id="thumbBar"></div>' : '<section class="rvw-left"><div class="d-title"><h2>Revisar y cerrar</h2><span class="muted">Lo contado contra lo que decía el sistema. En rojo, lo que no coincide.</span></div>' + sheet + "</section>" + side;
        draw(); stub();
        V3.markList($("#rvRows", m), ".rvw-row", { onEnter: function (el) { if (el.getAttribute("data-pid")) recount(el.getAttribute("data-pid")); } });
        document.addEventListener("keydown", function (e) {
          if (V3.hasLayer() || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
          var mk = $(".rvw-nc.is-marked", main); if (!mk) return;
          e.preventDefault(); e.stopPropagation(); setNc(mk.getAttribute("data-nc"), e.key === "ArrowLeft" ? "skip" : "zero");
        }, true);
        if (C === "closing" || C === "closed" || C === "fail") setTimeout(close, 300);
      }
    });
    function pesos(n) { return (n < 0 ? "− " : "+ ") + money(Math.abs(n)).replace("$ ", "$ "); }
    function draw() {
      var box = $("#rvRows", main), html = "";
      html += '<div class="ct-sec">Diferencias <span>' + diffs.length + "</span>" + (PH ? "" : '<em class="rvw-cols"><i>Contado</i><i>Decía</i><i>Diferencia</i>' + (COST ? "<i>En pesos</i>" : "") + "</em>") + "</div>";
      diffs.forEach(function (r) {
        var B = big(r.d, r.exp);
        html += '<button class="rvw-row diff' + (B ? " big" : "") + '" data-pid="' + r.p.id + '">' + DD.thumb(r.p, "ct-thumb") + '<span class="ct-desc"><b>' + esc(r.p.desc) + "</b><small>" + esc(first(r.by)) + (B ? ' · <span class="mark">Recontar</span>' : "") + "</small></span>" +
          '<span class="rvw-n cnt hand">' + DD.qtyStr(r.cnt) + '</span><span class="rvw-n exp">' + DD.qtyStr(r.exp) + '</span><span class="rvw-d hand"><span class="ring">' + (r.d > 0 ? "+" : "−") + DD.qtyStr(Math.abs(r.d)) + "</span></span>" +
          (COST ? '<span class="rvw-m ' + (r.d < 0 ? "neg" : "pos") + '">' + pesos(r.d * r.p.c) + "</span>" : "") + "</button>";
      });
      if (COST) { var tot = diffs.reduce(function (a, r) { return a + r.d * r.p.c; }, 0); html += '<div class="rvw-total"><span>Total de las diferencias, al costo</span><b class="' + (tot < 0 ? "neg" : "pos") + '">' + pesos(tot) + "</b></div>"; }
      if (firsts.length) {
        html += '<div class="ct-sec">Su primer número <span>' + firsts.length + '</span><small>estaban «sin contar»: lo contado pasa a ser su stock</small></div>';
        firsts.forEach(function (r) { html += '<button class="rvw-row first" data-pid="' + r.p.id + '">' + DD.thumb(r.p, "ct-thumb") + '<span class="ct-desc"><b>' + esc(r.p.desc) + "</b><small>" + esc(first(r.by)) + '</small></span><span class="rvw-n cnt hand">' + DD.qtyStr(r.cnt) + '</span><span class="rvw-n exp">?</span><span class="mark blue">Primer número</span></button>'; });
      }
      html += '<div class="ct-sec">No se contaron <span>' + NOTCOUNTED.length + "</span></div>";
      NOTCOUNTED.forEach(function (x) {
        var p = prod(x[0]), v = nc[x[0]];
        html += '<div class="rvw-row rvw-nc" tabindex="0" data-nc="' + p.id + '">' + DD.thumb(p, "ct-thumb") + '<span class="ct-desc"><b>' + esc(p.desc) + "</b><small>" + (v === "zero" ? "Queda en 0 (decía " + x[1] + ")" : "Queda como está") + "</small></span>" +
          '<span class="lever' + (v === "zero" ? " right" : "") + '" role="radiogroup"><button data-v="skip" role="radio" aria-checked="' + (v === "skip") + '">No se contó</button><button data-v="zero" role="radio" aria-checked="' + (v === "zero") + '">No hay ninguno</button><span class="lever-knob"></span></span></div>';
      });
      html += '<button class="rvw-fold' + (foldOpen ? " open" : "") + '" id="fold"><span class="ct-sec">Coinciden <span>' + same.length + "</span></span>" + icon(foldOpen ? "chevU" : "chevD") + "</button>";
      if (foldOpen) same.forEach(function (r) { html += '<button class="rvw-row same anim-rise" data-pid="' + r.p.id + '">' + DD.thumb(r.p, "ct-thumb") + '<span class="ct-desc"><b>' + esc(r.p.desc) + "</b><small>" + esc(first(r.by)) + '</small></span><span class="rvw-n cnt hand">' + r.cnt + '</span><span class="rvw-n exp">' + r.exp + '</span><span class="rvw-tick">' + icon("check") + "</span></button>"; });
      html += '<div class="ct-found">' + '<span class="ct-found-t">' + icon("note") + "Encontrado sin producto · va a las anomalías</span>" + DD.COUNT_FOUND.map(function (f) { return '<span class="ct-found-n"><b>' + esc(f.desc) + '</b><span class="hand">' + f.qty + " un.</span><small>" + esc(first(f.by)) + "</small></span>"; }).join("") + "</div>";
      box.innerHTML = html;
      $$(".rvw-row[data-pid]", box).forEach(function (b) { b.onclick = function () { recount(b.getAttribute("data-pid")); }; });
      $$(".rvw-nc", box).forEach(function (row) { $$("[data-v]", row).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); setNc(row.getAttribute("data-nc"), b.getAttribute("data-v")); }; }); });
      $("#fold", box).onclick = function () { foldOpen = !foldOpen; draw(); };
    }
    function setNc(pid, v) {
      nc[pid] = v;
      var row = $('.rvw-nc[data-nc="' + pid + '"]', main), x = NOTCOUNTED.filter(function (y) { return y[0] === pid; })[0];
      row.querySelector(".lever").classList.toggle("right", v === "zero");
      $$("[data-v]", row).forEach(function (b) { b.setAttribute("aria-checked", b.getAttribute("data-v") === v); });
      $(".ct-desc small", row).textContent = v === "zero" ? "Queda en 0 (decía " + x[1] + ")" : "Queda como está";
      stub();
    }
    function zeros() { return Object.keys(nc).filter(function (k) { return nc[k] === "zero"; }).length; }
    function label() { var z = zeros(); return "Cerrar: " + diffs.length + " diferencias" + (z ? ", " + z + (z === 1 ? " pasa" : " pasan") + " a 0" : ""); }
    function stub() {
      var html = '<div class="rvw-stub-t">' + V3.dart.aisleSign(sname(sid)) + "</div>" +
        '<dl class="rvw-sum"><dt>Contaron</dt><dd>' + esc(people(counters)) + "</dd><dt>Contados</dt><dd>" + rows.length + " de " + (rows.length + NOTCOUNTED.length) + "</dd><dt>Diferencias</dt><dd>" + diffs.length + (diffs.filter(function (r) { return big(r.d, r.exp); }).length ? ' · <span class="mark">1 para recontar</span>' : "") + "</dd>" +
        "<dt>Pasan a 0</dt><dd>" + zeros() + "</dd><dt>Primer número</dt><dd>" + firsts.length + "</dd></dl>" +
        '<p class="small muted">' + (PH ? "Se aplica todo junto. No se puede anular." : "Al cerrar, cada diferencia se aplica como un ajuste «Conteo de " + esc(sname(sid)) + "». Las grandes también van a las anomalías. Un conteo cerrado no se anula.") + "</p>" +
        '<div id="closeBox"><button class="btn main lg rvw-close" data-key="C" data-needs-net>' + icon("check") + label() + "</button></div>";
      var cj = V3.cajon([{ title: "Lo que no se contó", items: [{ label: "Todos: «No se contó»", sub: "Quedan como están", icon: "undo", letter: "N", onClick: function () { NOTCOUNTED.forEach(function (x) { setNc(x[0], "skip"); }); } }, { label: "Todos: «No hay ninguno»", sub: "Quedan en 0", icon: "x", letter: "H", onClick: function () { NOTCOUNTED.forEach(function (x) { setNc(x[0], "zero"); }); } }] },
        { title: "El conteo", items: [{ label: "Volver al conteo", icon: "pencil", letter: "V", onClick: function () { V3.goWith("count", { sid: sid }); } }] }]);
      var box = PH ? $("#thumbBar", main) : $("#stub", main);
      if ($(".rvw-done", box)) return;
      box.innerHTML = PH ? '<div id="closeBox"><button class="btn main lg rvw-close" data-needs-net>' + icon("check") + label() + "</button></div>" : html;
      box.appendChild(cj);
      $(".rvw-close", box).onclick = close;
    }
    function recount(pid) { V3.goWith("count", { sid: sid, pick: pid }); }
    function close() {
      if (!V3.online()) { V3.note("Para cerrar el conteo hace falta conexión."); return; }
      var box = $("#closeBox", main), total = diffs.length + zeros() + firsts.length;
      box.innerHTML = '<div class="rvw-prog"><span>Aplicando los ajustes…</span><div class="rvw-bar"><i id="pbar"></i></div><small id="pn">0 de ' + total + "</small></div>";
      var k = 0, stop = C === "closing" ? 2 : total;
      var t = setInterval(function () {
        k++; $("#pbar", box).style.transform = "scaleX(" + k / total + ")"; $("#pn", box).textContent = k + " de " + total;
        if (C === "fail" && k === 3) { clearInterval(t); box.innerHTML = '<div class="alert red">' + icon("warning") + "<span><b>No se pudo cerrar:</b> se cortó la conexión con el servidor. No se aplicó nada y el conteo sigue abierto.</span></div>" + '<button class="btn main lg" data-retry>' + icon("refresh") + "Reintentar</button>"; $("[data-retry]", box).onclick = function () { C = ""; close(); }; return; }
        if (k >= stop) {
          clearInterval(t); if (k < total) return;
          var area = PH ? $("#thumbBar", main) : $("#stub", main);
          area.innerHTML = '<div class="rvw-done"><span class="big-stamp green stamp-down">CERRADO</span><p class="hand">' + total + " stocks cambiaron</p><small>Se sumaron 2 anomalías: la diferencia grande de la bisagra y lo encontrado sin producto.</small>" +
            '<div class="rvw-done-acts"><button class="btn" data-go="count-history">' + icon("book") + "Ver en el historial</button><button class=\"btn main\" data-go=\"counts\">" + icon("list") + "Seguir con otro sector</button></div></div>";
          $(".rvw-sheet", main).classList.add("is-closed");
        }
      }, C === "closed" ? 60 : 320);
    }
  }

  /* ======================================================================== count-history: el archivo */
  function histRows(x) {
    var its = items(x.sector).slice(0, x.n), out = [];
    its.forEach(function (p, i) {
      var exp = Math.max(0, Math.round(p.stock || 5)), d = i < x.diffs ? [-2, 3, -1, -5, 1, -4][i % 6] : 0;
      if (x.notCounted && i === its.length - 1) { out.push({ p: p, nc: i % 2 ? "zero" : "skip", exp: exp }); return; }
      out.push({ p: p, cnt: Math.max(0, exp + d), exp: exp, d: exp + d < 0 ? -exp : d, by: x.counters[i % x.counters.length], at: x.closed.split(" ")[0] + " " + (15 + (i % 3)) + ":" + ("0" + (i * 7 % 60)).slice(-2) });
    });
    return out.sort(function (a, b) { return Math.abs(b.d || 0) - Math.abs(a.d || 0); });
  }
  function screenHistory() {
    var main, list = C === "empty" ? [] : DD.HISTORY.slice(), filter = null, open = V3.param("id") || (C === "open" || !PH ? (list[0] && list[0].id) : null);
    if (C === "open") open = "x5";
    V3.screen({
      id: "count-history", drawer: "counts", title: "Conteos cerrados",
      cases: [["open", "Una carpeta abierta (con algo encontrado)"], ["filtered", "Solo un sector"], ["empty", "Todavía no se cerró ningún conteo"]],
      render: function (m) {
        main = m; m.classList.add("hi-screen");
        if (C === "filtered") filter = "her";
        var secs = []; list.forEach(function (x) { if (secs.indexOf(x.sector) < 0) secs.push(x.sector); });
        m.innerHTML = '<section class="hi-left"><div class="d-title"><h2>Conteos cerrados</h2>' + (PH ? "" : '<span class="muted">Del más nuevo al más viejo. Solo se miran: un conteo cerrado no se anula.</span>') + "</div>" +
          (list.length ? '<div class="hi-signs" id="signs">' + [["", "Todos"]].concat(secs.map(function (s) { return [s, sname(s)]; })).map(function (s, i) { return '<button class="aisle' + ((filter || "") === s[0] ? " is-on" : "") + '" data-f="' + s[0] + '" style="--r:' + ((i % 3) - 1) * 1.2 + 'deg"><span class="chains"></span><span class="sign">' + esc(s[1]) + "</span></button>"; }).join("") + "</div>" : "") +
          '<div class="hi-cabinet" id="files"></div></section>' + (PH ? "" : '<section class="hi-open" id="folder"></section>');
        $$("[data-f]", m).forEach(function (b) { b.onclick = function () { filter = b.getAttribute("data-f") || null; $$("[data-f]", m).forEach(function (x) { x.classList.toggle("is-on", x === b); }); draw(); }; });
        V3.markList($("#files", m), ".hi-file", { onMark: function (el) { if (!PH) show(el.getAttribute("data-id")); }, onEnter: function (el) { show(el.getAttribute("data-id")); } });
        draw();
        if (PH && (C === "open" || V3.param("id"))) setTimeout(function () { show(open); }, 250);
      }
    });
    function draw() {
      var L = list.filter(function (x) { return !filter || x.sector === filter; }), box = $("#files", main);
      if (!L.length) { box.innerHTML = '<div class="empty-hint hi-empty"><span class="hand">Todavía no se cerró ningún conteo</span><span>Cuando se cierre uno, su planilla queda guardada acá, en su carpeta.</span><button class="btn sm" data-go="counts">' + icon("list") + "Ir a «Para contar»</button></div>"; if (!PH) $("#folder", main).innerHTML = ""; return; }
      box.innerHTML = L.map(function (x, i) {
        return '<button class="hi-file' + (x.id === open && !PH ? " is-open" : "") + '" data-id="' + x.id + '" style="--d:' + i * 35 + 'ms"><span class="hi-tab">' + esc(sname(x.sector)) + "</span>" +
          '<span class="hi-body"><b class="hand">' + esc(x.closed.split(" ")[0]) + '</b><span class="hi-meta"><small>' + esc(x.closed.split(" ")[1]) + " · contó " + esc(people(x.counters)) + " · cerró " + esc(first(x.closer)) + "</small></span>" +
          '<span class="hi-num"><b>' + x.n + "</b> contados</span>" + (x.diffs ? '<span class="hi-num red"><b>' + x.diffs + "</b> con diferencia</span>" : '<span class="hi-num green">' + icon("check") + "Sin diferencias</span>") + "</span></button>";
      }).join("");
      $$(".hi-file", box).forEach(function (b) { b.onclick = function () { show(b.getAttribute("data-id")); }; });
      if (!PH) { if (!L.some(function (x) { return x.id === open; })) open = L[0].id; show(open, true); }
    }
    function folderHTML(x) {
      var R = histRows(x), counted = R.filter(function (r) { return !r.nc; }), ncs = R.filter(function (r) { return r.nc; });
      var tot = counted.reduce(function (a, r) { return a + r.d * (r.p.c || 0); }, 0);
      return '<div class="hi-folder' + (PH ? "" : " anim-pop") + '"><span class="hi-folder-tab">' + esc(sname(x.sector)) + '</span><div class="planilla hi-sheet">' +
        '<div class="hi-sheet-head"><span><b>Cerrado el ' + esc(x.closed) + "</b><small>Contaron " + esc(people(x.counters)) + " · cerró " + esc(x.closer) + "</small></span>" + '<span class="big-stamp gray">CERRADO</span></div>' +
        '<div class="hi-grid' + (COST ? " cost" : "") + '"><span class="hi-gh">Producto</span><span class="hi-gh">Contado</span><span class="hi-gh">Decía</span><span class="hi-gh">Dif.</span>' + (COST ? '<span class="hi-gh">En pesos</span>' : "") + '<span class="hi-gh">Quién · cuándo</span>' +
        counted.map(function (r) {
          return '<button class="hi-r" data-prod="' + (r.p.pseudo ? "" : r.p.id) + '"><b>' + esc(r.p.desc) + '</b><span class="hand">' + DD.qtyStr(r.cnt) + "</span><span>" + DD.qtyStr(r.exp) + '</span><span class="' + (r.d ? "hi-d hand" : "muted") + '">' + (r.d ? (r.d > 0 ? "+" : "−") + Math.abs(r.d) : "=") + "</span>" +
            (COST ? '<span class="' + (r.d < 0 ? "neg" : r.d > 0 ? "pos" : "muted") + '">' + (r.d ? (r.d < 0 ? "− " : "+ ") + money(Math.abs(r.d * (r.p.c || 0))) : "—") + "</span>" : "") + "<small>" + esc(first(r.by)) + " · " + esc(r.at) + "</small></button>";
        }).join("") + "</div>" +
        (COST && counted.some(function (r) { return r.d; }) ? '<div class="rvw-total"><span>Total de las diferencias, al costo</span><b class="' + (tot < 0 ? "neg" : "pos") + '">' + (tot < 0 ? "− " : "+ ") + money(Math.abs(tot)) + "</b></div>" : "") +
        (ncs.length ? '<div class="hi-nc"><span class="ct-sec">No se contaron</span>' + ncs.map(function (r) { return "<span><b>" + esc(r.p.desc) + "</b> · " + (r.nc === "zero" ? "«No hay ninguno»: quedó en 0 (decía " + r.exp + ")" : "«No se contó»: quedó como estaba") + "</span>"; }).join("") + "</div>" : "") +
        (x.found ? '<div class="ct-found"><span class="ct-found-t">' + icon("note") + 'Encontrado sin producto</span><span class="ct-found-n"><b>Tarugos sueltos en una bolsa sin rótulo</b><span class="hand">40 un.</span><small>Ana</small></span></div>' : "") +
        "</div></div>";
    }
    function show(id, quiet) {
      open = id; var x = list.filter(function (y) { return y.id === id; })[0]; if (!x) return;
      $$(".hi-file", main).forEach(function (b) { b.classList.toggle("is-open", b.getAttribute("data-id") === id && !PH); });
      if (PH) {
        var s = V3.sheet({ title: sname(x.sector) + " · " + x.closed.split(" ")[0], cls: "hi-sheet-ph", body: folderHTML(x), foot: false });
        wireFolder(s.body); return;
      }
      var f = $("#folder", main); f.innerHTML = folderHTML(x); wireFolder(f); void quiet;
    }
    function wireFolder(root) { $$("[data-prod]", root).forEach(function (b) { b.onclick = function () { var id = b.getAttribute("data-prod"); if (id) V3.goWith("products", { id: id }); else V3.note("Acá se abre la ficha del producto."); }; }); }
  }

  if (ID === "counts") screenCounts();
  else if (ID === "sectors") screenSectors();
  else if (ID === "count") screenCount();
  else if (ID === "count-review") screenReview();
  else if (ID === "count-history") screenHistory();
})();
