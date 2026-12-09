/* Bloque C · Las hojas del producto (07 · pantallas 4, 5 y 6): unir, separar y la historia.
     V3.C3.merge(aId, bId, { onMerged })     Unir: las dos tarjetas sobre la mesa; la de arriba es la que queda,
                                             y la abrochadora las une («Unir en este»)
     V3.C3.joinWith(pid)                     «Unir con…» desde la ficha: buscar el otro y después unir
     V3.C3.unmerge(pid, sid)                 Separar: el talón de un proveedor que se arranca por la línea picada
     V3.C3.history(pid)                      Historia: el cuaderno del producto, con el papel milimetrado del precio
   Se cargan en Duplicados y en Productos. */
(function () {
  "use strict";
  var V3 = window.V3, C3 = V3.C3, CAT = window.CAT, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, money = V3.money, PH = V3.device === "phone";
  var COSTS = V3.can("Ver costos");

  function supName(sid) { return CAT.SUP[sid] ? CAT.SUP[sid].name : sid; }
  function sectorName(id) { var s = id ? D.sector(id) : null; return s ? s.name : null; }
  function listDate(lid) { var L = CAT.list(lid); return L ? CAT.short(L.date) : "—"; }

  /* ================================================================ Unir (07 · R12) */
  function blockers(A, B) {
    var ra = C3.raw(A.id), rb = C3.raw(B.id);
    if (A.kind || B.kind) return { text: "Un combo o un servicio no se une con otro producto." };
    var shared = (ra.s || []).map(function (e) { return e.sid; }).filter(function (sid) { return (rb.s || []).some(function (e) { return e.sid === sid; }); });
    if (shared.length) return { text: "Los dos son de " + supName(shared[0]) + ": los duplicados son entre proveedores." };
    if (A.unit !== B.unit) return { text: "Tienen distinta unidad (" + A.unit + " y " + B.unit + "): igualala y volvé a unir.", fichas: true };
    if (V3.S["case"] === "applying" || C3.param("cx") === "applying") return { text: "Se está aplicando una lista de este proveedor: probá en un momento." };
    return null;
  }
  function outcome(P, O) {
    var rp = C3.raw(P.id), ro = C3.raw(O.id);
    var raw = {}; Object.keys(rp).forEach(function (k) { raw[k] = rp[k]; });
    raw.s = (rp.s || []).concat(ro.s || []); raw.manual = null; raw.discontinued = null;
    var pr = CAT.price(raw), use = CAT.inUse(raw);
    var unc = P.stock == null || O.stock == null;
    var stock = unc ? null : Math.round((P.stock + O.stock) * 100) / 100;
    var sector = P.sector || O.sector, secWarn = P.sector && O.sector && P.sector !== O.sector ? "Estaban en " + sectorName(P.sector) + " y en " + sectorName(O.sector) + ": queda en " + sectorName(P.sector) + "." : null;
    var vatWarn = P.vat !== O.vat ? "Uno tenía " + C3.pct(P.vat) + " % y el otro " + C3.pct(O.vat) + " %: queda " + C3.pct(P.vat) + " %." : null;
    return { price: pr.value, use: use, stock: stock, unc: unc, otherNum: P.stock == null ? P.entered : O.stock == null ? O.entered : null, sector: sector, secWarn: secWarn, vatWarn: vatWarn,
      sups: raw.s.map(function (e) { var c = CAT.costOf(raw, e); return { sid: e.sid, code: e.code, cost: c.value, inUse: use && use.e === e }; }) };
  }
  function mcard(p, other, side) {
    var L = C3.listOf(p.id), sup = p.s[0] ? supName(p.s[0].sid) : "—";
    function row(k, v, ov) { var diff = ov != null && String(v) !== String(ov); return '<div class="c-mrow' + (diff ? " diff" : "") + '"><small>' + k + "</small><b>" + v + "</b></div>"; }
    return '<button class="c-mcard card" data-side="' + side + '" role="radio">' +
      '<span class="c-crown" aria-hidden="true"><span>QUEDA ESTE</span></span><span class="c-discard" aria-hidden="true">SE DESCARTA</span>' +
      '<span class="c-mtop">' + C3.thumb(p, "c-mthumb") + '<span class="c-mdesc"><b>' + esc(p.desc) + "</b><small>" + esc(p.brand) + "</small></span></span>" +
      row("Código de barras", p.barcode || "sin código", other.barcode || "sin código") +
      row("Proveedor", esc(sup) + ' <span class="print">' + esc(p.code) + "</span>", null) +
      (COSTS ? row("Costo", p.c != null ? D.cents(p.c) : "—", null) + row("De la lista del", L ? CAT.short(L.date) : "—", null) : "") +
      row("Margen", p.m != null ? p.m + " %" : "sin margen", other.m != null ? other.m + " %" : "sin margen") +
      row("Unidad · IVA", p.unit + " · " + C3.pct(p.vat) + " %", other.unit + " · " + C3.pct(other.vat) + " %") +
      row("Stock", C3.stockTxt(p), null) +
      row("Foto", D.photoSrc(p) ? "tiene" : "sin foto", D.photoSrc(other) ? "tiene" : "sin foto") +
      "</button>";
  }
  C3.merge = function (aId, bId, o) {
    o = o || {};
    var A = C3.prod(aId), B = C3.prod(bId), pick = o.principal === "b" ? "b" : "a";
    var block = blockers(A, B);
    var s = V3.sheet({ title: "Unir", width: 940, cls: "c-merge-sheet", icon: '<span class="c-sheet-ico">' + C3.art.stapler() + "</span>",
      body: '<p class="c-lead">' + (PH ? "Tocá la tarjeta que queda." : "Tocá la tarjeta que queda: va arriba, con sus datos. La otra se abrocha abajo y sus datos se descartan.") + "</p>" +
        '<div class="c-mtable tex-felt" role="radiogroup">' + mcard(A, B, "a") + '<span class="c-staple" aria-hidden="true"></span>' + mcard(B, A, "b") + "</div>" +
        '<div class="c-outcome ticket" id="c-out"></div>',
      foot: '<button class="btn" data-cancel>' + icon("back") + 'Volver sin unir</button><div class="c-mgo" id="c-mgo"></div>' });
    function draw() {
      $$(".c-mcard", s.el).forEach(function (c) { var on = c.getAttribute("data-side") === pick; c.classList.toggle("is-main", on); c.classList.toggle("is-other", !on); c.setAttribute("aria-checked", on); });
      var P = pick === "a" ? A : B, O = pick === "a" ? B : A;
      var out = $("#c-out", s.el), go = $("#c-mgo", s.el);
      if (block) {
        out.innerHTML = '<div class="c-out-head">Lo que va a pasar</div><p class="c-noway">' + icon("warning") + esc(block.text) + "</p>";
        go.innerHTML = '<span class="c-nostamp">NO SE PUEDEN UNIR</span>' + (block.fichas ? '<button class="btn sm" data-gowith="products" data-p="' + A.id + '">Ficha de «' + esc(A.desc.split(" ").slice(0, 3).join(" ")) + '»</button><button class="btn sm" data-gowith="products" data-p="' + B.id + '">Ficha de «' + esc(B.desc.split(" ").slice(0, 3).join(" ")) + "»</button>" : "");
        return;
      }
      var r = outcome(P, O), mainSup = P.s[0] ? supName(P.s[0].sid) : "su proveedor";
      var stockTxt = r.unc ? "sin contar" : V3.qty(r.stock, P.unit);
      function line(k, v, warn) { return '<div class="c-oline' + (warn ? " warn" : "") + '"><span>' + k + "</span><span>" + v + "</span></div>" + (warn ? '<div class="c-owarn">' + icon("warning") + esc(warn) + "</div>" : ""); }
      out.innerHTML = '<div class="c-out-head">Lo que va a pasar</div>' +
        line("Descripción", esc(P.desc) + ' <small>(la sigue poniendo la lista de ' + esc(mainSup) + ")</small>") +
        (O.barcode && O.barcode !== P.barcode ? line("Código de barras", (P.barcode || "sin código") + ' <s>' + O.barcode + "</s>") : line("Código de barras", P.barcode || "sin código")) +
        (D.photoSrc(O) && !D.photoSrc(P) ? line("Foto", 'sin foto <s>la del otro</s>') : line("Foto", D.photoSrc(P) ? "la de este" : "sin foto")) +
        line("Margen", (P.m != null ? P.m + " %" : "sin margen") + (O.m != null && O.m !== P.m ? " <s>" + O.m + " %</s>" : "")) +
        line("IVA", C3.pct(P.vat) + " %", r.vatWarn) +
        line("Stock", r.unc ? "sin contar" + (r.otherNum != null ? " <small>(el otro tenía " + V3.qty(r.otherNum, P.unit) + ")</small>" : "") : V3.qty(P.stock, P.unit) + " + " + V3.qty(O.stock, O.unit) + " = <b>" + stockTxt + "</b>", r.unc ? "Queda «sin contar» y va primero en «Para contar»." : null) +
        line("Sector", r.sector ? esc(sectorName(r.sector)) : "sin sector", r.secWarn) +
        (COSTS ? line("Proveedores", r.sups.map(function (x) { return esc(supName(x.sid)) + (x.inUse ? ' <span class="mark green">en uso</span>' : ""); }).join(" · ")) : "") +
        line("Precio de venta", '<span class="c-out-price hand">' + (r.price != null ? money(r.price) : "sin precio") + "</span>" + (P.p != null && r.price !== P.p ? " <small>(hoy " + money(P.p) + ")</small>" : ""));
      go.innerHTML = '<span class="c-queda">Queda <b>' + esc(P.desc) + "</b>, con " + stockTxt.replace(/\.$/, "") + '.</span><button class="btn main lg" data-key="U" data-merge>' + C3.art.stapler() + "Unir en este</button>";
      $("[data-merge]", go).onclick = doMerge;
      if (o.onPick) o.onPick(pick);
    }
    function doMerge() {
      var P = pick === "a" ? A : B, r = outcome(P, pick === "a" ? B : A);
      var btn = $("[data-merge]", s.el);
      V3.busy(btn, 700, "Uniendo…").then(function () {
        $(".c-mtable", s.el).classList.add("stapling");
        setTimeout(function () {
          s.close("merged");
          V3.done("Se unieron: queda " + esc(P.desc) + ", con " + (r.unc ? "stock sin contar" : V3.qty(r.stock, P.unit)) + '. <button class="link" data-gowith="products" data-p="' + P.id + '">Ver la ficha</button>', function () { if (o.onUndo) o.onUndo(); });
          if (o.onMerged) o.onMerged(P.id);
        }, 650);
      });
    }
    $$(".c-mcard", s.el).forEach(function (c) { c.onclick = function () { pick = c.getAttribute("data-side"); draw(); c.classList.remove("anim-pop"); void c.offsetWidth; c.classList.add("anim-pop"); }; });
    $("[data-cancel]", s.el).onclick = function () { s.close("x"); };
    function keys(e) {
      if (!document.body.contains(s.el)) { document.removeEventListener("keydown", keys, true); return; }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { pick = e.key === "ArrowLeft" ? "a" : "b"; draw(); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === "Enter" && !e.target.matches("input,textarea,button")) { var b = $("[data-merge]", s.el); if (b) b.click(); e.preventDefault(); e.stopPropagation(); }
    }
    if (!PH) document.addEventListener("keydown", keys, true);
    draw();
    return s;
  };

  /* «Unir con…»: primero se busca el otro, como en Productos */
  C3.joinWith = function (pid) {
    var P = C3.prod(pid);
    var s = V3.sheet({ title: "Unir con…", width: 620, cls: "c-join-sheet", icon: '<span class="c-sheet-ico">' + C3.art.stapler() + "</span>",
      body: '<p class="c-lead">¿Con qué producto se une <b>' + esc(P.desc) + '</b>? Buscalo como en el fichero.</p>' +
        '<label class="field">' + icon("search") + '<input placeholder="Descripción, marca o código" data-autofocus></label><div class="c-join-list" id="c-jl"></div>', foot: false });
    var inp = $("input", s.el), box = $("#c-jl", s.el);
    function draw() {
      var L = (inp.value.trim() ? D.search(inp.value) : D.PRODUCTS.filter(function (x) { return D.norm(x.desc).indexOf(D.norm(P.desc.split(" ")[0])) >= 0; })).filter(function (x) { return x.id !== pid && !x.kind; }).slice(0, 8);
      box.innerHTML = L.length ? L.map(function (x) { return '<button class="fcard c-jcard" data-id="' + x.id + '">' + C3.thumb(x) + '<span class="fc-d"><b>' + esc(x.desc) + "</b><small>" + esc(x.brand) + ' · <span class="print">' + esc(x.code) + "</span> · " + esc(x.s[0] ? supName(x.s[0].sid) : "") + '</small></span><span class="tag' + (x.p == null ? " gray" : "") + '"><span class="hand">' + C3.price(x) + "</span></span></button>"; }).join("")
        : '<div class="empty-hint"><span class="hand">Nada con «' + esc(inp.value) + '»</span><span>Probá con otra palabra.</span></div>';
      $$(".c-jcard", box).forEach(function (b) { b.onclick = function () { s.close("pick"); setTimeout(function () { C3.merge(pid, b.getAttribute("data-id")); }, 240); }; });
    }
    inp.addEventListener("input", draw);
    V3.markList(box, ".c-jcard");
    draw();
  };

  /* ================================================================ Separar (07 · R13) */
  var LISTDESC = { "plugs:bul": "TARUGO NYLON S8 C/TOPE X100", "plugs:ace": "Tarugo S8 con tope x 100 u.", "plugs:dis": "TARUGO FISCHER S8 TOPE (100)" };
  C3.unmerge = function (pid, sid) {
    var P = C3.prod(pid), rp = C3.raw(pid), e = rp.s.filter(function (x) { return x.sid === sid; })[0];
    var rest = {}; Object.keys(rp).forEach(function (k) { rest[k] = rp[k]; }); rest.s = rp.s.filter(function (x) { return x.sid !== sid; }); if (rest.manual === sid) rest.manual = null;
    var nowUse = CAT.inUse(rp), afterUse = CAT.inUse(rest), afterPrice = CAT.price(rest).value;
    var wasInUse = nowUse && nowUse.e === e;
    var name = supName(sid), newDesc = LISTDESC[pid + ":" + sid] || P.desc;
    var stubs = rp.s.map(function (x) { return '<span class="c-stub' + (x.sid === sid ? " leaving" : "") + '"><b>' + esc(supName(x.sid)) + '</b><span class="print">' + esc(x.code) + "</span>" + (x.sid === sid ? '<span class="c-cut">' + C3.art.scissors() + "</span>" : "") + "</span>"; }).join("");
    var s = V3.sheet({ title: "Separar " + name, width: 860, cls: "c-unmerge-sheet", icon: '<span class="c-sheet-ico">' + C3.art.scissors() + "</span>",
      body: '<div class="c-stubline">' + C3.thumb(P) + '<div class="c-stub-prod"><b>' + esc(P.desc) + '</b><small>Unido · ' + rp.s.length + ' proveedores</small></div><div class="c-stubs">' + stubs + "</div></div>" +
        '<div class="c-split">' +
          '<section class="c-half card"><h3 class="hand">Sale un producto nuevo</h3><dl class="facts">' +
            "<dt>Proveedor</dt><dd>" + esc(name) + ' · <span class="print">' + esc(e.code) + "</span></dd><dt>Descripción</dt><dd>" + esc(newDesc) + "</dd><dt>Marca</dt><dd>" + esc(P.brand) + "</dd><dt>Código de barras</dt><dd>el de su lista</dd>" +
            "<dt>Margen</dt><dd>" + (P.m != null ? P.m + " %" : "sin margen") + "</dd><dt>Sector</dt><dd>" + esc(sectorName(P.sector) || "sin sector") + "</dd><dt>Unidad</dt><dd>" + P.unit + '</dd></dl><p class="muted small">Sin la foto, el mínimo ni «Viene de a N».</p>' +
            '<div class="c-take"><label class="field">' + icon("box") + '<input inputmode="decimal" id="c-take" placeholder="¿Cuánto se lleva?" data-autofocus><span class="muted">' + P.unit + '</span></label><small class="muted">Hay ' + C3.stockTxt(P).replace(/\.$/, "") + '. Si no decís nada, el nuevo queda «sin contar».</small><div id="c-take-err"></div></div></section>' +
          '<section class="c-half card"><h3 class="hand">Queda ' + esc(P.desc.split(" ").slice(0, 3).join(" ")) + '</h3><ul class="c-keep">' +
            "<li>" + icon("check") + "Sigue con " + rest.s.map(function (x) { return esc(supName(x.sid)); }).join(" y ") + ".</li>" +
            "<li>" + icon("check") + "Las ventas pasadas, los pedidos y su historia quedan acá.</li>" +
            (wasInUse && COSTS ? '<li class="warn">' + icon("warning") + "Era el proveedor en uso: el costo pasa de " + D.cents(nowUse.c.value) + " a " + (afterUse ? D.cents(afterUse.c.value) + " (" + esc(supName(afterUse.e.sid)) + ")" : "—") + " y el precio " + (afterPrice === P.p ? "queda en " + money(afterPrice) : "pasa a " + money(afterPrice)) + ".</li>" : "") +
          "</ul></section></div>",
      foot: '<button class="btn" data-cancel>Cancelar</button><button class="btn main lg" data-split>' + C3.art.scissors() + '<span id="c-split-t"></span></button>' });
    var inp = $("#c-take", s.el), lab = $("#c-split-t", s.el), err = $("#c-take-err", s.el);
    function upd() {
      var v = inp.value.trim().replace(",", "."), n = v === "" ? null : Number(v);
      err.innerHTML = ""; $("[data-split]", s.el).disabled = false;
      if (v !== "" && (isNaN(n) || n < 0)) { err.innerHTML = '<p class="err-note">' + icon("warning") + "Escribí una cantidad, o dejala vacía.</p>"; $("[data-split]", s.el).disabled = true; }
      else if (n != null && P.stock != null && n > P.stock) { err.innerHTML = '<p class="err-note">' + icon("warning") + "No puede llevarse más de lo que hay: " + C3.stockTxt(P) + ".</p>"; $("[data-split]", s.el).disabled = true; }
      lab.textContent = "Separar " + name + (n ? " y llevarse " + V3.qty(n, P.unit) : "");
    }
    inp.addEventListener("input", upd); upd();
    inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && !$("[data-split]", s.el).disabled) $("[data-split]", s.el).click(); });
    $("[data-cancel]", s.el).onclick = function () { s.close("x"); };
    $("[data-split]", s.el).onclick = function () {
      var b = this; V3.busy(b, 700, "Separando…").then(function () {
        $(".c-stub.leaving", s.el).classList.add("torn");
        setTimeout(function () { s.close("done"); V3.note("Listo: " + name + " es otra vez un producto propio. Para volver atrás, se unen de nuevo."); }, 600);
      });
    };
    return s;
  };

  /* ================================================================ La historia (07 · R14) */
  function historyRows(P) {
    var raw = C3.raw(P.id), sid = P.s[0] ? P.s[0].sid : "bul", sn = supName(sid);
    var p0 = P.p || 6000, step = D.STEP, c0 = P.c || 2500;
    var prices = [p0, p0, p0 - step, p0 - step, p0 - 2 * step, p0 - 2 * step, p0 - 3 * step].map(function (x) { return Math.max(step, x); });
    var R = [
      { k: "stock", at: "Hoy 9:40", d: "2026-12-08", what: "Stock", from: (P.stock != null ? P.stock + 2 : 5), to: (P.stock != null ? P.stock : 3), unit: true, why: "Venta B 0003-00012431", by: "Marcos Paz" },
      { k: "data", at: "4/12 16:02", d: "2026-12-04", what: "Foto", from: "sin foto", to: "puesta desde el celular", why: "A mano", by: "Lucía Ferreyra" },
      { k: "price", at: "21/11 9:33", d: "2026-11-21", what: "Costo", cost: true, from: D.cents(c0 * 0.93), to: D.cents(c0), why: "Lista de " + sn + " del 20/11", list: sid, by: "Lucía Ferreyra" },
      { k: "price", at: "21/11 9:33", d: "2026-11-21", what: "Precio de venta", from: money(prices[2]), to: money(prices[0]), why: COSTS ? "El costo nuevo de la lista de " + sn : "Cambió por una lista", by: "Lucía Ferreyra", pt: prices[0] },
      { k: "stock", at: "15/11 11:20", d: "2026-11-15", what: "Stock", from: 2, to: 14, unit: true, why: "Recibido de " + sn + " · remito 0001-00004512", by: "Ana Núñez" },
      { k: "price", at: "2/11 10:05", d: "2026-11-02", what: "Margen", cost: true, from: "40 %", to: (P.m || 50) + " %", why: "Margen puesto a mano", by: "Lucía Ferreyra" },
      { k: "price", at: "2/11 10:05", d: "2026-11-02", what: "Precio de venta", from: money(prices[4]), to: money(prices[2]), why: COSTS ? "El margen nuevo" : "Cambió el precio", by: "Lucía Ferreyra", pt: prices[2] },
      { k: "data", at: "18/10 17:44", d: "2026-10-18", what: "Código de barras", from: "sin código", to: P.barcode || "7798123400017", why: "Escaneado a mano", by: "Lucía Ferreyra" },
      { k: "price", at: "3/10 0:00", d: "2026-10-03", what: "Precio de venta", from: money(prices[6]), to: money(prices[4]), why: COSTS ? "Terminó la oferta de " + sn + " (− 10 %)" : "Terminó una oferta", by: "El sistema", pt: prices[4] },
      { k: "price", at: "6/8 8:52", d: "2026-08-06", what: "Precio de venta", from: "sin precio", to: money(prices[6]), why: COSTS ? "Lista de " + sn + " del 5/8 y el margen" : "Cambió por una lista", by: "Marcos Paz", pt: prices[6] }
    ];
    if (raw && raw.merged) {
      R.push({ k: "data", at: "2/7 9:01", d: "2026-07-02", what: "Unión", from: "Tarugo S8 c/tope (Aceros Litoral)", to: "unido a este", why: "Unir productos", by: "Lucía Ferreyra" });
      R.push({ k: "stock", at: "28/6 10:12", d: "2026-06-28", what: "Stock", from: 0, to: 10, unit: true, why: "Recibido de Aceros Litoral", by: "Ana Núñez", fromOther: "Tarugo S8 c/tope" });
      R.push({ k: "price", at: "20/6 9:00", d: "2026-06-20", what: "Precio de venta", from: "sin precio", to: money(prices[6] - step), why: COSTS ? "Lista de Aceros Litoral del 18/6" : "Cambió por una lista", by: "Marcos Paz", pt: prices[6] - step, fromOther: "Tarugo S8 c/tope" });
    }
    R.push({ k: "data", at: "10/5 12:30", d: "2026-05-10", what: "Alta", from: "—", to: "lo creó la lista", why: COSTS ? "Lista de " + sn + " del 10/5" : "Una lista de precios", by: "Lucía Ferreyra" });
    return R.filter(function (r) { return COSTS || !r.cost; });
  }
  C3.history = function (pid) {
    var P = C3.prod(pid), cx = C3.param("cx") || V3.S["case"];
    var empty = cx === "history-empty", off = !V3.online();
    var rows = empty ? [] : historyRows(P);
    var on = { price: false, stock: false, data: false };
    var s = V3.sheet({ title: "Historia", width: 820, cls: "c-history-sheet", icon: '<span class="c-sheet-ico">' + C3.art.notebook() + "</span>",
      body: '<div class="c-h-prod">' + C3.thumb(P) + "<div><b>" + esc(P.desc) + "</b><small>" + esc(P.brand) + ' · <span class="print">' + esc(P.code) + "</span></small></div></div>" +
        '<div class="c-graph" id="c-graph"></div>' +
        '<div class="switches c-h-sw"><button class="switch" data-hf="price" aria-pressed="false"><span class="plate"></span>Precio</button><button class="switch" data-hf="stock" aria-pressed="false"><span class="plate"></span>Stock</button><button class="switch" data-hf="data" aria-pressed="false"><span class="plate"></span>Datos</button><span class="muted small">Sin ninguno prendido, se ve todo.</span></div>' +
        '<div class="c-notebook" id="c-nb"></div>', foot: false });
    var nb = $("#c-nb", s.el), gr = $("#c-graph", s.el);
    if (off) {
      gr.hidden = true; $(".c-h-sw", s.el).hidden = true;
      nb.innerHTML = '<div class="c-h-off"><div class="hanging-sign anim-drop" style="position:relative;left:auto;margin:0 auto"><span class="cords"></span><div class="board"><b class="hand">Sin conexión</b><span>La historia necesita conexión: no se guarda en este dispositivo.</span><button class="btn sm" data-retry>' + icon("refresh") + "Reintentar</button></div></div></div>";
      return s;
    }
    function graph() {
      var pts = rows.filter(function (r) { return r.pt; }).slice().reverse();
      if (!pts.length) { gr.innerHTML = '<div class="c-graph-empty muted small">Sin cambios de precio todavía.</div>'; return; }
      var W = PH ? 340 : 740, H = 110, pad = 26, t0 = CAT.d(pts[0].d).getTime(), t1 = CAT.TODAY.getTime();
      var mx = Math.max.apply(null, pts.map(function (r) { return r.pt; })) * 1.15;
      function X(d) { return pad + (CAT.d(d).getTime() - t0) / (t1 - t0 || 1) * (W - pad * 2); }
      function Y(v) { return H - 18 - v / mx * (H - 34); }
      var path = "", dots = "";
      pts.forEach(function (r, i) { var x = X(r.d), y = Y(r.pt); path += (i ? " H" + x.toFixed(1) + " V" + y.toFixed(1) : "M" + x.toFixed(1) + " " + y.toFixed(1)); dots += '<g class="c-pt" data-row="' + rows.indexOf(r) + '" tabindex="0"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="9" fill="transparent"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.5" fill="#c23b22" stroke="#fff" stroke-width="1.5"/></g>'; });
      path += " H" + (W - pad);
      var yl = '<text x="4" y="' + (Y(mx / 1.15) + 4) + '" class="c-gl">' + V3.short(mx / 1.15) + '</text><text x="4" y="' + (H - 14) + '" class="c-gl">$ 0</text>';
      gr.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" class="c-graph-svg"><path d="M' + pad + " " + (H - 18) + "H" + (W - pad) + '" stroke="#8e7c69" stroke-width="1"/>' + yl +
        '<text x="' + pad + '" y="' + (H - 3) + '" class="c-gl">' + CAT.short(pts[0].d) + "/" + pts[0].d.slice(2, 4) + '</text><text x="' + (W - pad) + '" y="' + (H - 3) + '" class="c-gl" text-anchor="end">hoy</text>' +
        '<path d="' + path + '" fill="none" stroke="#1d4f91" stroke-width="2.5" class="c-gline"/>' + dots + "</svg>" + '<span class="c-graph-ttl">El precio de venta en el tiempo · tocá un punto</span>';
      $$(".c-pt", gr).forEach(function (g) { g.addEventListener("click", function () { var el = $('.c-hrow[data-i="' + g.getAttribute("data-row") + '"]', nb); if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); V3.mark(el); el.classList.remove("c-flash"); void el.offsetWidth; el.classList.add("c-flash"); } }); });
    }
    function draw() {
      var any = on.price || on.stock || on.data;
      var L = rows.filter(function (r) { return !any || on[r.k]; });
      if (!rows.length) { nb.innerHTML = '<div class="empty-hint"><span class="hand">Todavía no le pasó nada</span><span>Existe desde la lista de ' + esc(P.s[0] ? supName(P.s[0].sid) : "su proveedor") + " del 5/12 y todavía no cambió nada.</span></div>"; return; }
      nb.innerHTML = L.map(function (r) {
        var i = rows.indexOf(r);
        var from = r.unit ? V3.qty(r.from, P.unit) : esc(r.from), to = r.unit ? V3.qty(r.to, P.unit) : esc(r.to);
        return '<div class="c-hrow k-' + r.k + '" data-i="' + i + '" tabindex="-1"><span class="c-hdate print">' + r.at + '</span><span class="c-hwhat"><b>' + r.what + '</b><span class="c-hft"><s>' + from + "</s> " + icon("next") + " <b>" + to + "</b></span>" +
          '<small>' + (r.list && COSTS ? '<button class="link" data-gowith="supplier" data-sup="' + r.list + '">' + esc(r.why) + "</button>" : esc(r.why)) + " · " + esc(r.by) + "</small>" + (r.fromOther ? '<span class="mark gray">Venía de ' + esc(r.fromOther) + "</span>" : "") + '</span><span class="c-hk">' + icon(r.k === "price" ? "tag" : r.k === "stock" ? "box" : "note") + "</span></div>";
      }).join("") + '<div class="c-h-end muted small">Hasta acá llega: guarda 5 años.</div>';
    }
    $$("[data-hf]", s.el).forEach(function (b) { b.onclick = function () { var k = b.getAttribute("data-hf"); on[k] = !on[k]; b.setAttribute("aria-pressed", on[k]); draw(); }; });
    graph(); draw();
    if (!PH) V3.markList(nb, ".c-hrow");
    return s;
  };
})();
