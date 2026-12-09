/* stock · Depósito → Stock (09 · pantallas 1 a 4): los estantes del depósito.
   Cada producto es una caja de cartón en un estante, con la cantidad pintada con fibrón: la que tiene poco lleva
   cinta roja, la que no se contó un signo de pregunta, la que tiene apartados un hilo atado con su etiqueta, y la
   dada de baja una cruz de cinta. Arriba, los carteles de los pasillos (el sector) y las llaves de luz (los filtros).
   Al tocar una caja, al costado, su tarjeta de estiba: cuánto hay, el mínimo, el sector, «Hay N» y «Sacar N». */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var ADJ = V3.can("Ajustar stock"), COUNT = V3.can("Contar stock"), DATA = V3.can("Cambiar los datos de un producto");
  var items = D.PRODUCTS.filter(function (p) { return !p.kind; }).sort(function (a, b) { return a.desc.localeCompare(b.desc, "es"); });
  var st = { q: "", low: false, unc: false, res: false, gone: false, sector: null, sel: null, multi: false, picked: {} };
  if (C === "chosen" || C === "adjust") st.sel = "plugs";
  if (C === "low") st.low = true;
  if (C === "multi") { st.multi = true; st.picked = { lamp: 1, lamp9: 1, tapeel: 1 }; }
  var FILTERS = [["low", "Stock bajo", function (p) { return p.low; }], ["unc", "Sin contar", function (p) { return p.stock == null; }], ["res", "Con apartados", function (p) { return p.reserved > 0; }], ["gone", "Dados de baja con stock", function (p) { return p.discontinued && p.stock > 0; }]];
  var main;

  V3.screen({
    id: "stock", title: "Stock",
    cases: [["chosen", "Con una caja elegida"], ["adjust", "«Hay N» abierto"], ["low", "Filtro «Stock bajo»"], ["multi", "Eligiendo varios para el sector"]],
    render: function (m) {
      main = m; m.classList.add("stock-screen");
      var head = h('<div class="stk-head"><div class="search-row"><label class="field">' + icon("search") + '<input id="q" placeholder="Buscar en el depósito" autocomplete="off" data-autofocus></label>' +
        '<button class="gun-btn" data-key="E" title="Escanear (Alt + E)">' + V3.art.gun() + "<span>Escanear</span></button></div>" +
        '<div class="switches">' + FILTERS.map(function (f) { return '<button class="switch" data-f="' + f[0] + '" aria-pressed="false"><span class="plate"></span>' + f[1] + ' <span class="count">' + items.filter(f[2]).length + "</span></button>"; }).join("") + "</div>" +
        '<div class="aisles" id="aisles"></div></div>');
      var shelves = h('<div class="warehouse"><div class="shelves" id="shelves"></div></div>');
      var left = h('<section class="stk-left"></section>'); left.appendChild(head); left.appendChild(shelves);
      var side = h('<section class="bin-col" id="bin"></section>');
      m.appendChild(left); m.appendChild(side);
      var cj = V3.cajon([{ title: "Los filtros", items: FILTERS.map(function (f) { return { label: f[1], icon: "box", onClick: function () { toggle(f[0]); } }; }) },
        { title: "El sector", items: [{ label: st.multi ? "Dejar de elegir varios" : "Elegir varios para ponerles un sector", icon: "check", perm: "Contar stock", needsNet: true, onClick: function () { st.multi = !st.multi; st.picked = {}; draw(); } }] }]);
      if (PH) head.appendChild(cj); else left.appendChild(cj);
      var q = $("#q", m), t; q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { st.q = q.value; draw(); }, 150); });
      q.addEventListener("keydown", function (e) { if (e.key === "Escape" && q.value) { q.value = ""; st.q = ""; draw(); e.stopPropagation(); } });
      $$("[data-f]", m).forEach(function (b) { b.onclick = function () { toggle(b.getAttribute("data-f")); }; });
      $(".gun-btn", m).onclick = function () { V3.scanner({ onRead: function (code) { var p = D.BARCODES[code]; if (p) { st.q = ""; q.value = ""; select(p.id); draw(); } else V3.note("Ningún producto tiene el código " + code + "."); } }); };
      V3.markList($("#shelves", m), ".sbox", { onEnter: function (el) { select(el.getAttribute("data-id")); }, onMark: function (el) { select(el.getAttribute("data-id")); }, enterWithText: true });
      draw();
      if (PH && st.sel) m.classList.add("show-bin");
      if (C === "adjust") setTimeout(function () { adjust(D.product("plugs"), "set"); }, 300);
    }
  });
  function toggle(f) { st[f] = !st[f]; draw(); }
  function list() {
    var L = st.q ? D.search(st.q, items) : items;
    FILTERS.forEach(function (f) { if (st[f[0]]) L = L.filter(f[2]); });
    if (st.sector) L = L.filter(function (p) { return st.sector === "none" ? !p.sector : p.sector === st.sector; });
    return L;
  }
  function draw() {
    $$("[data-f]", main).forEach(function (b) { b.setAttribute("aria-pressed", !!st[b.getAttribute("data-f")]); });
    var aisles = [["", "Todo el depósito"]].concat(D.SECTORS.map(function (s) { return [s.id, s.name]; })).concat([["none", "Sin sector"]]);
    $("#aisles", main).innerHTML = aisles.map(function (a, i) { return '<button class="aisle' + ((st.sector || "") === a[0] ? " is-on" : "") + '" data-s="' + a[0] + '" style="--r:' + ((i % 3) - 1) * 1.2 + 'deg"><span class="chains"></span><span class="sign">' + esc(a[1]) + "</span></button>"; }).join("");
    $$("[data-s]", main).forEach(function (b) { b.onclick = function () { st.sector = b.getAttribute("data-s") || null; draw(); }; });
    var L = list(), box = $("#shelves", main);
    if (!L.length) {
      var why = FILTERS.filter(function (f) { return st[f[0]]; }).map(function (f) { return "«" + f[1] + "»"; }).concat(st.sector ? ["el sector"] : []).concat(st.q ? ["«" + st.q + "»"] : []);
      box.innerHTML = '<div class="empty-hint"><span class="hand">Este estante está vacío</span><span>Nada con ' + why.join(" y ") + '.</span><button class="btn sm" data-clear>' + icon("x") + "Sacar los filtros</button></div>";
      $("[data-clear]", box).onclick = function () { FILTERS.forEach(function (f) { st[f[0]] = false; }); st.sector = null; st.q = ""; $("#q", main).value = ""; draw(); };
    } else {
      box.innerHTML = L.map(function (p, i) {
        var src = D.photoSrc(p), unc = p.stock == null, qty = unc ? "?" : String(p.stock).replace(".", ",");
        var cls = "sbox" + (p.low ? " low" : "") + (unc ? " unc" : "") + (p.discontinued ? " gone" : "") + (p.id === st.sel ? " is-sel" : "") + (st.picked[p.id] ? " picked" : "");
        return '<button class="' + cls + '" data-id="' + p.id + '" style="--d:' + (i % 7) * 30 + 'ms">' +
          (src ? '<img class="peek" src="' + src + '" alt="">' : "") + '<span class="flaps"></span><span class="crate">' +
          '<span class="qty hand">' + qty + '<small>' + (unc ? "sin contar" : esc(p.unit)) + "</small></span>" +
          '<span class="lbl">' + esc(p.desc) + "</span>" + "</span>" +
          (p.low ? '<span class="redtape">STOCK BAJO</span>' : "") + (p.discontinued ? '<span class="xtape"></span>' : "") +
          (p.reserved ? '<span class="string-tag"><span class="tie"></span><span class="tg">' + p.reserved + " apartados</span></span>" : "") +
          (st.multi ? '<span class="pick-sticker">' + (st.picked[p.id] ? icon("check") : "") + "</span>" : "") + "</button>";
      }).join("");
      var sb = $(".sbox.is-sel", box); if (sb && !PH) setTimeout(function () { sb.scrollIntoView({ block: "center" }); }, 0);
      $$(".sbox", box).forEach(function (b) { b.onclick = function () { var id = b.getAttribute("data-id"); if (st.multi) { if (st.picked[id]) delete st.picked[id]; else st.picked[id] = 1; draw(); return; } select(id); }; });
    }
    drawBin();
  }
  function select(id) {
    st.sel = id;
    $$(".sbox", main).forEach(function (b) { b.classList.toggle("is-sel", b.getAttribute("data-id") === id); });
    drawBin(true);
    if (PH) { main.classList.add("show-bin"); main.scrollTop = 0; }
  }

  /* ---------------- La tarjeta de estiba (09 · pantalla 2, la parte de stock de la ficha) ---------------- */
  function drawBin(anim) {
    var col = $("#bin", main);
    if (st.multi) {
      var n = Object.keys(st.picked).length;
      col.innerHTML = '<div class="bin-card multi' + (anim ? " anim-rise" : "") + '"><h3 class="hand">Elegiste ' + n + (n === 1 ? " caja" : " cajas") + "</h3><p>Tocá las cajas para sumarlas o sacarlas. Después, elegí en qué pasillo van.</p>" +
        '<button class="btn main" data-sector' + (n ? "" : " disabled") + ">" + icon("tag") + 'Ponerles un sector</button><button class="btn ghost" data-stop>Dejar de elegir</button></div>';
      $("[data-stop]", col).onclick = function () { st.multi = false; st.picked = {}; draw(); };
      $("[data-sector]", col).onclick = sectorSheet;
      return;
    }
    var p = st.sel ? D.product(st.sel) : null;
    if (!p) { col.innerHTML = PH ? "" : '<div class="bin-card empty"><span class="hand">Tocá una caja</span><span>y acá aparece su tarjeta: cuánto hay, el mínimo, el sector, y para corregir lo que hay.</span></div>'; return; }
    var unc = p.stock == null, sec = p.sector ? D.sector(p.sector).name : null;
    var html = (PH ? '<button class="btn back-btn" data-back>' + icon("back") + "Volver a los estantes</button>" : "") +
      '<div class="bin-card' + (anim ? " anim-rise" : "") + '"><span class="bin-hole"></span><div class="bin-top">' + (D.photoSrc(p) ? '<span class="thumb"><img src="' + D.photoSrc(p) + '" alt=""></span>' : '<span class="thumb empty">' + icon("box") + "</span>") +
      "<div><b>" + esc(p.desc) + "</b><small>" + esc(p.brand) + " · " + esc(p.code) + "</small></div></div>" +
      '<div class="bin-qty"><span class="hand">' + (unc ? "Sin contar" : String(p.stock).replace(".", ",")) + "</span>" + (unc ? "<small>Entraron " + (p.entered || 0) + " desde que se dio de alta, y nadie lo contó</small>" : "<small>" + esc(p.unit) + " en el depósito</small>") + "</div>" +
      '<div class="bin-marks">' + (p.low ? '<span class="mark">Stock bajo</span>' : "") + (p.reserved ? '<span class="mark amber">' + p.reserved + ' apartados</span> <button class="link small" data-go="customer-orders">Ver los pedidos</button>' : "") + "</div>" +
      (p.discontinued ? '<div class="alert amber">' + icon("info") + "<span>Está dado de baja: se sigue vendiendo mientras tenga stock.</span></div>" : "") +
      '<div class="bin-rows"><div><span>Sector</span><b>' + (sec ? esc(sec) : "Sin sector") + "</b>" + (COUNT ? '<button class="link small" data-needs-net data-sec>Cambiar</button>' : "") + "</div>" +
      '<div><span>Mínimo</span><b>' + (p.min ? p.min + " " + esc(p.unit) : "Sin mínimo") + "</b>" + (DATA ? '<button class="link small" data-needs-net data-min>Cambiar</button>' : "") + "</div></div>" +
      (ADJ ? '<div class="bin-acts"><button class="btn main" data-needs-net data-set>' + icon("check") + 'Hay N</button><button class="btn" data-needs-net data-take>' + icon("minus") + "Sacar N</button></div>" : "") +
      '<div class="bin-foot"><button class="btn sm" data-hist>' + icon("clock") + 'La historia</button><button class="link" data-go="products">Ver la ficha completa</button></div></div>';
    col.innerHTML = html;
    var b;
    if ((b = $("[data-set]", col))) b.onclick = function () { adjust(p, "set"); };
    if ((b = $("[data-take]", col))) b.onclick = function () { adjust(p, "take"); };
    if ((b = $("[data-hist]", col))) b.onclick = function () { history(p); };
    if ((b = $("[data-sec]", col))) b.onclick = function () { st.picked = {}; st.picked[p.id] = 1; sectorSheet(); };
    if ((b = $("[data-min]", col))) b.onclick = function () { minSheet(p); };
    if ((b = $("[data-back]", col))) b.onclick = function () { main.classList.remove("show-bin"); st.sel = null; draw(); };
  }

  /* ---------------- «Hay N» y «Sacar N» (09 · pantalla 3) ---------------- */
  function adjust(p, mode) {
    var unc = p.stock == null, had = unc ? 0 : p.stock;
    var reasons = mode === "set" ? ["Conté y hay otra cantidad", "Llegó sin cargar", "Otro"] : ["Se rompió", "Se usó en el local", "Fallado", "Devolución al proveedor", "Otro"];
    var s = V3.sheet({ title: mode === "set" ? "Hay N" : "Sacar N", width: 520, cls: "adjust-sheet",
      body: '<p class="muted">' + esc(p.desc) + "</p>" + '<div class="adj-row"><div class="adj-box ' + mode + '"><span class="crate-mini"></span><label class="field big"><input inputmode="decimal" id="n" data-autofocus placeholder="' + (mode === "set" ? "¿Cuántas hay?" : "¿Cuántas saco?") + '"></label><span class="muted">' + esc(p.unit) + '</span></div><div class="adj-calc hand" id="calc"></div></div>' +
        '<div class="why-row">' + reasons.map(function (r, i) { return '<button class="stamp' + (mode === "set" && i === 0 ? " is-on" : "") + '" data-r="' + esc(r) + '">' + esc(r) + "</button>"; }).join("") + '</div><label class="field" style="margin-top:10px"><input id="note" placeholder="Nota (opcional; con «Otro», hace falta)"></label><div id="warns"></div>',
      foot: '<button class="btn main" data-ok>' + icon("check") + "Confirmar</button>" });
    var n = $("#n", s.el), reason = mode === "set" ? reasons[0] : null;
    $$("[data-r]", s.el).forEach(function (b) { b.onclick = function () { $$("[data-r]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); reason = b.getAttribute("data-r"); upd(); }; });
    function val() { return parseFloat(n.value.replace(",", ".")); }
    function upd() {
      var v = val(), c = $("#calc", s.el), w = $("#warns", s.el), warns = [];
      if (isNaN(v)) { c.textContent = unc ? "Estaba sin contar" : "Hay " + V3.qty(had, p.unit); w.innerHTML = ""; return; }
      if (mode === "set") c.textContent = unc ? "Estaba sin contar: pasa a tener " + v : "Había " + had + ", hay " + v + ": " + (v >= had ? "se suman " + (v - had) : "se restan " + (had - v));
      else c.textContent = v > had ? "Hay " + had + ": no se pueden sacar " + v : "Hay " + had + ", quedan " + (had - v);
      var after = mode === "set" ? v : had - v;
      if (Math.abs(after - had) >= 20) warns.push(["amber", "Es un cambio grande: fijate que esté bien."]);
      if (p.reserved && after < p.reserved) warns.push(["amber", "Quedan menos que los " + p.reserved + " apartados: el pedido vuelve a «Pendiente»."]);
      if (reason === "Fallado") warns.push(["blue", "Lo que sacás va a «Fallados»."]);
      if (mode === "take" && v > had) warns.push(["red", 'Hay ' + had + '. Si en realidad hay otra cantidad, usá <button class="link" data-goset>Hay N</button>.']);
      w.innerHTML = warns.map(function (x) { return '<div class="alert ' + x[0] + '">' + icon(x[0] === "blue" ? "info" : "warning") + "<span>" + x[1] + "</span></div>"; }).join("");
      var gs = $("[data-goset]", w); if (gs) gs.onclick = function () { s.close(); adjust(p, "set"); };
    }
    n.addEventListener("input", upd); upd();
    function ok() {
      var v = val(); if (isNaN(v) || v < 0 || (mode === "take" && (v <= 0 || v > had))) { n.focus(); $("#calc", s.el).classList.add("anim-pop"); return; }
      if (!reason) { V3.note("Elegí el motivo."); return; }
      if (reason === "Otro" && !$("#note", s.el).value.trim()) { $("#note", s.el).focus(); V3.note("Con «Otro», escribí la nota."); return; }
      var old = p.stock; p.stock = mode === "set" ? v : had - v; p.low = !!p.min && p.stock < p.min;
      s.close(); draw();
      var bx = $('.sbox[data-id="' + p.id + '"]', main); if (bx) bx.classList.add("anim-pop");
      V3.done((mode === "set" ? "Ahora hay " : "Sacaste " + v + "; quedan ") + V3.qty(p.stock, p.unit) + " de " + esc(p.desc) + ".", function () { p.stock = old; p.low = !!p.min && old != null && old < p.min; draw(); });
    }
    $("[data-ok]", s.el).onclick = ok; n.addEventListener("keydown", function (e) { if (e.key === "Enter") ok(); });
    if (C === "adjust") { n.value = "1"; upd(); }
  }
  function minSheet(p) {
    var s = V3.sheet({ title: "El mínimo", width: 420, body: '<p class="muted">' + esc(p.desc) + ': con menos de esto, aparece «stock bajo».</p><label class="field big"><input inputmode="numeric" value="' + (p.min || "") + '" data-autofocus placeholder="Sin mínimo"><span class="muted">' + esc(p.unit) + "</span></label>", foot: '<button class="btn main" data-ok>' + icon("check") + "Guardar</button>" });
    $("[data-ok]", s.el).onclick = function () { var old = p.min, v = parseInt($("input", s.el).value, 10) || null; p.min = v; p.low = !!v && p.stock != null && p.stock < v; s.close(); draw(); V3.done(v ? "Mínimo: " + v + "." : "Sin mínimo.", function () { p.min = old; draw(); }); };
  }
  function sectorSheet() {
    var ids = Object.keys(st.picked);
    var s = V3.sheet({ title: "¿En qué pasillo van?", width: 560, foot: false, body: '<p class="muted">' + ids.length + (ids.length === 1 ? " producto" : " productos") + '</p><div class="aisle-pick">' + D.SECTORS.map(function (x) { return '<button class="aisle" data-to="' + x.id + '"><span class="chains"></span><span class="sign">' + esc(x.name) + "</span></button>"; }).join("") + "</div>" });
    $$("[data-to]", s.el).forEach(function (b) { b.onclick = function () { var to = b.getAttribute("data-to"), olds = {}; ids.forEach(function (id) { var p = D.product(id); olds[id] = p.sector; p.sector = to; }); s.close(); st.multi = false; st.picked = {}; draw(); V3.done("Van a " + esc(D.sector(to).name) + ".", function () { ids.forEach(function (id) { D.product(id).sector = olds[id]; }); draw(); }); }; });
  }
  /* ---------------- La historia del stock (09 · pantalla 4) ---------------- */
  function history(p) {
    var rows = [["Hoy 10:31", "Venta", "− 2", "Ana Núñez"], ["Ayer 17:05", "Hay N · Conté y hay otra cantidad", "+ 1", "Tomás Rivas"], ["3/12", "Compra recibida · Bulonera Centro", "+ 12", "Tomás Rivas"], ["28/11", "Venta", "− 6", "Marcos Paz"], ["20/11", "Conteo de Pasillo 1", "= " + (p.stock || 0), "Ana Núñez"]];
    V3.sheet({ title: "La historia", width: 560, foot: false, body: '<p class="muted">' + esc(p.desc) + '</p><div class="ledger">' + rows.map(function (r) { return '<div class="lg-row"><span class="print">' + r[0] + "</span><span>" + r[1] + '<small>' + r[3] + '</small></span><b class="print ' + (r[2][0] === "−" ? "neg" : "") + '">' + r[2] + "</b></div>"; }).join("") + "</div>" });
  }
})();
