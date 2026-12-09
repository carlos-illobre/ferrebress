/* Versión 2 · Unir dos productos (07 · pantalla 4, R12) y la comparación lado a lado de una sugerencia (R11.7).
   Lo abren «Es el mismo» de Duplicados y «Unir con…» de la ficha de Productos, en los dos dispositivos.
     FB2.openMerge({ a, b, onDone(planResult), onCancel })   a y b: ids de CAT. Sin b, primero se busca el otro.
     FB2.mergeCompare(A, B)                                    el html de los dos productos lado a lado (PL.full)
   El recorrido: los dos lado a lado → se elige el principal (← → en la computadora) → se ve lo que va a pasar →
   «Unir en este», con lo que queda escrito arriba, sin otra confirmación: se deshace con «Deshacer» 5 segundos. */
(function () {
  "use strict";
  var PL = window.PL, C = PL.C, icon = FB2.icon, esc = FB2.esc, money = FB2.money, DESK = FB2.device === "desktop";

  /* ---------- La comparación de una sugerencia (R11.7): lo distinto se distingue de lo igual ---------- */
  function cell(v, diff) { return '<div class="cmp-v' + (diff ? " diff" : "") + '">' + v + "</div>"; }
  function mergeCompare(A, B) {
    function line(label, a, b, raw) { var d = (raw ? raw[0] !== raw[1] : a !== b); return '<div class="cmp-l"' + (d ? ' title="Distinto entre los dos"' : "") + ">" + label + "</div>" + cell(a, d) + cell(b, d); }
    function ph(F) { return F.photo ? '<img src="' + F.photo + '" alt="">' : '<span class="cmp-noph">' + icon("image-off", "ic-24") + "Sin foto</span>"; }
    function head(F, i) { return '<div class="cmp-h"><div class="cmp-ph">' + ph(F) + '<span class="cmp-n">' + (i ? "B" : "A") + '</span></div><div class="cmp-ht"><b>' + esc(F.desc) + '</b><span class="hint">' + esc(F.sup) + " · " + esc(F.code) + (F.gone ? ' · <span class="bad-t">Dado de baja</span>' : "") + "</span></div>" +
      '<button class="btn subtle icon cmp-open" data-open="' + F.id + '" title="Abrir la ficha" aria-label="Abrir la ficha de ' + esc(F.desc) + '">' + icon("arrow-maximize") + "</button></div>"; }
    var cost = function (F) { return F.cost == null ? "—" : PL.cents(F.cost) + '<span class="hint"> · lista del ' + F.listDate + (F.old ? ' <span class="tag warn" style="height:18px">vieja</span>' : "") + "</span>"; };
    return '<div class="cmp">' + '<div class="cmp-l cmp-corner"><span class="cmp-key"><i></i>Distinto</span><span class="cmp-key same"><i></i>Igual</span></div>' + head(A, 0) + head(B, 1) +
      line("Marca", esc(A.brand), esc(B.brand)) +
      line("Código de barras", A.barcode || '<span class="hint">Sin código</span>', B.barcode || '<span class="hint">Sin código</span>', [A.barcode, B.barcode]) +
      line("Proveedor", esc(A.sup), esc(B.sup)) +
      line("Costo", cost(A), cost(B), [A.cost, B.cost]) +
      line("Unidad", A.unit, B.unit) +
      line("IVA", C.pct(A.vat) + " %", C.pct(B.vat) + " %") +
      line("Stock", PL.stockTxt(A), PL.stockTxt(B)) +
      line("Precio de venta", A.price != null ? money(A.price) : '<span class="hint">sin precio</span>', B.price != null ? money(B.price) : '<span class="hint">sin precio</span>', [A.price, B.price]) + "</div>";
  }

  /* ---------- Unir ---------- */
  function openMerge(o) {
    if (!o.b) return pick(o);
    var main = o.a, other = o.b, l, done = false;
    var plan = function () { return PL.mergePlan(main, other); };
    function card(F, isMain) {
      return '<button class="mg-card' + (isMain ? " is-main" : "") + '" data-main="' + F.id + '" role="radio" aria-checked="' + isMain + '">' +
        '<span class="mg-radio">' + icon(isMain ? "checkmark-circle-f" : "circle") + "</span>" + PL.thumb(F.p, "mg-thumb") +
        '<span class="mg-ct"><span class="mg-role">' + (isMain ? "Principal: quedan sus datos" : "Se une a este") + '</span><b>' + esc(F.desc) + '</b><span class="hint">' + esc(F.brand) + " · " + esc(F.sup) + " · " + esc(F.code) + "</span>" +
        '<span class="mg-kv"><span>' + (F.cost != null ? PL.cents(F.cost) : "sin costo") + "</span><span>" + PL.stockTxt(F) + "</span><span>" + (F.price != null ? money(F.price) : "sin precio") + "</span></span></span></button>";
    }
    function body() {
      var X = plan(), A = X.A, B = X.B, html = "";
      html += (DESK ? '<p class="muted mg-lead">Elegí cuál es el <b>principal</b>: quedan su descripción, su foto, su margen y sus demás datos. Del otro quedan su código y su costo. ' + '<span class="kbd">←</span> <span class="kbd">→</span> lo cambian.</p>' : "") +
        '<div class="mg-two" role="radiogroup">' + card(A, true) + card(B, false) + "</div>";
      if (X.block) {
        html += '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>No se pueden unir.</b> ' + esc(X.block.text) + "</span></div>" +
          (X.block.kind === "unit" ? '<div class="mg-links"><button class="btn" data-open="' + A.id + '">' + icon("arrow-maximize") + "Abrir la ficha de " + esc(short(A.desc)) + '</button><button class="btn" data-open="' + B.id + '">' + icon("arrow-maximize") + "Abrir la ficha de " + esc(short(B.desc)) + "</button></div>" : "");
        return { html: html, X: X };
      }
      var diffs = X.keeps.filter(function (k) { return k[1] !== k[2]; }), same = X.keeps.filter(function (k) { return k[1] === k[2]; });
      html += '<section class="mg-sec"><h3>' + icon("clipboard-task") + "Lo que va a pasar</h3>" +
        '<div class="mg-tbl"><div class="mg-th"><span>Dato</span><span>Queda</span><span>Se descarta</span></div>' +
        diffs.map(function (k) { return '<div class="mg-tr"><span class="hint">' + k[0] + "</span><b>" + esc(k[1]) + "</b><s>" + esc(k[2]) + "</s></div>"; }).join("") +
        (same.length ? '<div class="mg-tr same"><span class="hint">Iguales</span><span>' + same.map(function (k) { return k[0]; }).join(", ") + "</span><span></span></div>" : "") + "</div>" +
        '<div class="mg-tiles">' +
        tile("Stock", X.uncounted ? "Sin contar" : FB2.qty(X.stock, A.unit), X.uncounted ? "Se suman los dos: había " + FB2.qty(X.entered || 0, A.unit) : FB2.qty(A.stock || 0, A.unit) + " + " + FB2.qty(B.stock || 0, A.unit)) +
        tile("Sector", X.sector || "Sin sector", A.sector && B.sector && A.sector !== B.sector ? "El del principal" : "") +
        tile("Precio de venta", X.price != null ? money(X.price) : "sin precio", X.price != null ? "Con el margen del principal" : "El principal no tiene margen") + "</div>" +
        '<div class="mg-sups"><div class="hint">Los proveedores del unido</div>' + X.sups.map(function (s) { return '<div class="mg-sup' + (s.inUse ? " use" : "") + '">' + icon(s.inUse ? "checkmark-circle-f" : "circle") + "<span class=\"mg-sn\"><b>" + esc(s.name) + '</b> <span class="hint">' + esc(s.code) + (s.old ? " · lista vieja, no cuenta para el más barato" : "") + '</span></span><b class="money">' + (s.cost != null ? PL.cents(s.cost) : "—") + "</b>" + (s.inUse ? '<span class="tag info">En uso: el más barato</span>' : "") + "</div>"; }).join("") + "</div>" +
        X.warns.map(function (w) { return '<div class="msgbar warn">' + icon(w.icon) + '<span class="grow">' + esc(w.text) + "</span></div>"; }).join("") +
        (DESK ? '<div class="coach">' + icon("info") + "<b>Y después</b><p>La descripción, la marca y el código de barras los va a seguir poniendo la lista de <b>" + esc(A.sup) + "</b>; la de " + esc(B.sup) + " solo cambia su costo. Las ventas, los pedidos, los apartados y la historia del otro pasan al unido. Si te equivocás, «Deshacer» durante 5 segundos; después, se separa desde la ficha.</p></div>"
          : '<p class="hint">Lo de ' + esc(B.sup) + " pasa al unido: ventas, pedidos, apartados e historia.</p>") + "</section>";
      return { html: html, X: X };
    }
    function foot(X) {
      if (X.block) return '<button class="btn" data-close>' + (DESK ? "Volver sin unir" : "Volver") + "</button>";
      return '<div class="mg-left"><span class="hint">Queda</span><span><b>' + esc(short(X.A.desc)) + "</b>, con " + (X.uncounted ? "su stock sin contar" : FB2.qty(X.stock, X.A.unit)) + '</span></div><button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="merge"' + (FB2.offline() ? " disabled" : "") + ">" + icon("arrow-merge") + "Unir en este</button>";
    }
    function draw() {
      var r = body();
      if (!l) {
        l = DESK ? FB2.dialog({ title: "Unir dos productos", icon: "arrow-merge", body: r.html, foot: foot(r.X), onClose: function () { off(); if (!done && o.onCancel) o.onCancel(); } })
          : FB2.sheet({ title: "Unir", full: true, back: true, body: r.html, foot: foot(r.X), onClose: function () { off(); if (!done && o.onCancel) o.onCancel(); } });
        l.el.classList.add("mg");
      } else { l.body.innerHTML = r.html; FB2.iconize(l.body); var f = l.el.querySelector(".sheet-f"); f.innerHTML = foot(r.X); FB2.iconize(f); FB2.$$("[data-close]", f).forEach(function (x) { x.onclick = l.close; }); }
      FB2.$$("[data-main]", l.el).forEach(function (b) { b.onclick = function () { if (b.dataset.main !== main) swap(); }; });
      FB2.$$("[data-open]", l.el).forEach(function (b) { b.onclick = function () { openCard(b.dataset.open); }; });
      var mb = l.el.querySelector("[data-a=merge]"); if (mb) mb.onclick = function () { doMerge(r.X, mb); };
    }
    function swap() { var t = main; main = other; other = t; draw(); }
    function doMerge(X, btn) {
      FB2.busy(btn, { label: "Uniendo…", ms: 900 }).then(function () {
        done = true; l.close();
        var what = "«" + short(X.A.desc) + "», con " + (X.uncounted ? "su stock sin contar" : FB2.qty(X.stock, X.A.unit));
        FB2.toast("Se unieron: queda " + esc(what) + ".", { undo: function () { if (o.onUndo) o.onUndo(); }, action: ["Ver la ficha", function () { openCard(X.A.id); }] });
        if (o.onDone) o.onDone(X);
      });
    }
    function key(e) {
      if (!l || l.closed || FB2.topLayer() !== l) return;
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); swap(); }
      if (e.key === "Enter" && !e.altKey) { var b = l.el.querySelector("[data-a=merge]"); if (b && !b.disabled) { e.preventDefault(); b.click(); } }
    }
    function off() { document.removeEventListener("keydown", key); }
    document.addEventListener("keydown", key);
    draw();
    if (DESK) { l.el.style.width = "960px"; var mb2 = l.el.querySelector("[data-a=merge]"); if (mb2) setTimeout(function () { mb2.focus(); }, 40); }
    return l;
  }
  function tile(label, v, sub) { return '<div class="mg-tile"><span class="hint">' + label + "</span><b>" + esc(v) + "</b>" + (sub ? '<span class="hint">' + esc(sub) + "</span>" : "") + "</div>"; }
  function short(s) { return s.length > 46 ? s.slice(0, 44).replace(/\s+\S*$/, "") + "…" : s; }
  function openCard(id) { FB2.go("products", { "case": "selected", p: id }); }

  /* «Unir con…» desde la ficha: primero se busca el otro, como en Productos (R12.1) */
  function pick(o) {
    var A = PL.full(o.a), q = "";
    var html = '<p class="muted">' + (DESK ? "Buscá el producto que es el mismo que <b>" + esc(A.desc) + "</b>. Tiene que ser de otro proveedor." : "El mismo que " + esc(short(A.desc))) + '</p><div class="input ' + (DESK ? "lg" : "touch") + '" style="margin:12px 0">' + icon("search") + '<input id="mg-q" placeholder="Buscá por descripción, marca o código" autocomplete="off" autofocus></div><div class="mg-res"></div>';
    var l = DESK ? FB2.sheet({ title: "Unir con…", body: html, wide: true }) : FB2.sheet({ title: "Unir con…", full: true, back: true, body: html });
    var res = l.el.querySelector(".mg-res"), qi = l.el.querySelector("#mg-q");
    function words(s) { return C.norm(s).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; }); }
    function draw() {
      var base = C.PRODUCTS.filter(function (p) { return p.id !== o.a && !p.kind; }), hits;
      if (q) { var ws = C.norm(q).split(/\s+/).filter(Boolean); hits = base.filter(function (p) { var hay = C.norm(p.desc + " " + p.brand + " " + (p.barcode || "") + " " + (p.s || []).map(function (e) { return e.code; }).join(" ")); return ws.every(function (w) { return hay.indexOf(w) >= 0; }); }); }
      else { var aw = words(A.desc); hits = base.filter(function (p) { var pw = words(p.desc); return aw.filter(function (w) { return pw.indexOf(w) >= 0; }).length >= 1 && p.brand === A.brand || p.barcode && p.barcode === A.barcode; }).slice(0, 6); }
      res.innerHTML = (q ? "" : '<div class="hint" style="margin:0 0 6px">Parecidos</div>') + (hits.length ? '<div class="mg-list">' + hits.map(function (p) { var F = PL.full(p.id); return '<button class="mg-hit" data-pick="' + p.id + '">' + PL.thumb(p) + '<span class="grow"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand) + " · " + esc(F.sup) + " · " + esc(F.code) + '</span></span><span class="hint">' + PL.stockTxt(F) + "</span>" + icon("chevron-right", "ic-16") + "</button>"; }).join("") + "</div>"
        : '<div class="empty"><div class="art">' + icon("search") + "</div><h3>" + (q ? "No hay productos con eso" : "Escribí para buscar") + "</h3></div>");
      FB2.iconize(res);
      FB2.$$("[data-pick]", res).forEach(function (b) { b.onclick = function () { l.close(true); openMerge({ a: o.a, b: b.dataset.pick, onDone: o.onDone, onUndo: o.onUndo, onCancel: o.onCancel }); }; });
    }
    qi.oninput = function () { q = qi.value; draw(); };
    draw();
    return l;
  }

  FB2.openMerge = openMerge;
  FB2.mergeCompare = mergeCompare;
})();
