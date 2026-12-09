/* Unir (07 · pantalla 4, R12): FB.openMerge({a, b, onDone(idDelUnido), onCancel, from}).
   Sin «b», primero deja buscar el otro producto como en Productos («Unir con…» de la ficha).
   Usa window.CAT (../products/catalog-data.js). Estado: ?merge=applying (una lista aplicándose). */
(function () {
  "use strict";
  var mergeMode = new URLSearchParams(location.search).get("merge") || "ok";

  function openMerge(o) {
    var FB = window.FB, CAT = window.CAT;
    var A = CAT.PROD[o.a];
    if (!FB.can("mergeProducts")) return;
    if (!o.b) return pickOther(o);
    var B = CAT.PROD[o.b];
    var main = o.main === "b" ? B : A;

    function other() { return main === A ? B : A; }
    function sups(p) { return (p.s || []).map(function (e) { return CAT.SUP[e.sid].name; }).join(", "); }
    function stockTxt(p) { return p.uncounted ? "sin contar" : FB.qty(p.stock || 0, p.unit); }
    function costTxt(p) { var u = CAT.inUse(p); return u ? CAT.money2(u.c.value) + " · lista del " + CAT.short(u.c.list.date) : "sin costo"; }
    var FIELDS = [
      ["Marca", function (p) { return p.brand; }],
      ["Código", function (p) { return p.barcode || "Sin código"; }],
      ["Proveedor", sups, true],
      ["Costo", costTxt, true],
      ["Unidad", function (p) { return p.unit; }],
      ["IVA", function (p) { return CAT.pct(p.vat) + " %"; }],
      ["Margen", function (p) { return p.margin != null ? p.margin + " %" : "Sin margen"; }],
      ["Stock", stockTxt, true],
      ["Sector", function (p) { return p.sector || "Sin sector"; }],
      ["Mínimo", function (p) { return p.min != null ? FB.qty(p.min, p.unit) : "Sin mínimo"; }],
      ["Viene de a", function (p) { return p.boxOf ? String(p.boxOf) : "Suelto"; }]
    ];
    function card(p, key) {
      var isMain = p === main;
      var ph = p.photo ? '<span class="thumb lg"><img src="' + CAT.PH + p.photo + '.webp" alt=""></span>' : '<span class="thumb lg" style="font-size:11px;font-weight:750;color:var(--text-3);text-align:center;line-height:13px">Sin foto</span>';
      return '<button class="mg-card' + (isMain ? " is-main" : "") + '" data-pick="' + key + '" aria-pressed="' + isMain + '"><div class="top">' + ph + '<div class="grow"><span class="role">' + (isMain ? FB.icon("check", "icon-s") + "Principal: quedan sus datos" : "Se une al principal") + '</span><div class="desc" style="margin-top:6px">' + FB.esc(p.desc) + "</div></div></div>" +
        '<dl class="mg-rows">' + FIELDS.map(function (f) { var a = f[1](A), b = f[1](B), diff = a !== b; return '<div class="mg-row' + (diff ? " is-diff" : "") + (f[2] ? " keep" : "") + '"><dt>' + f[0] + "</dt><dd>" + FB.esc(f[1](p)) + "</dd></div>"; }).join("") + "</dl></button>";
    }
    function blocked() {
      var shared = (A.s || []).filter(function (e) { return (B.s || []).some(function (x) { return x.sid === e.sid; }); })[0];
      if (A.kind || B.kind) return { text: "Un combo o un servicio no se une." };
      if (shared) return { text: "Los dos son de " + CAT.SUP[shared.sid].name + ": los duplicados son entre proveedores." };
      if (A.unit !== B.unit) return { text: "Tienen distinta unidad (" + A.unit + " y " + B.unit + "): igualala y volvé a unir.", links: true };
      if (mergeMode === "applying") return { text: "Se está aplicando una lista de este proveedor: probá en un momento.", wait: true };
      return null;
    }
    function result() {
      var m = main, x = other();
      var sumStock = (m.stock || 0) + (x.stock || 0);
      var unc = m.uncounted || x.uncounted;
      var allS = (m.s || []).concat(x.s || []);
      var fake = { s: allS, margin: m.margin, vat: m.vat, manual: null, kind: null, brand: m.brand };
      var u = CAT.inUse(fake), pr = CAT.price(fake);
      var dropped = [];
      if (x.desc !== m.desc) dropped.push("la descripción «" + x.desc + "»");
      if (x.photo && x.photo !== m.photo) dropped.push("su foto");
      if (x.barcode && x.barcode !== m.barcode) dropped.push("el código de barras " + x.barcode);
      if (x.margin !== m.margin && x.margin != null) dropped.push("el margen " + x.margin + " %");
      if (x.min != null && x.min !== m.min) dropped.push("el mínimo " + FB.qty(x.min, x.unit));
      if (x.boxOf && x.boxOf !== m.boxOf) dropped.push("«Viene de a " + x.boxOf + "»");
      return { sumStock: sumStock, unc: unc, allS: allS, use: u, price: pr.value, dropped: dropped,
        sector: m.sector || x.sector, sectorDiff: m.sector && x.sector && m.sector !== x.sector, vatDiff: m.vat !== x.vat };
    }
    function stockPhrase(r) { return r.unc ? "queda sin contar" : "con " + FB.qty(r.sumStock, main.unit); }
    function body() {
      var b = blocked(), r = result(), m = main, x = other();
      var html = '<div class="mg-legend"><span><span class="sw"></span>Distinto entre los dos</span><span>← → eligen el principal · Enter une · Esc vuelve sin unir</span></div>' +
        '<div class="mg-cols">' + card(A, "a") + card(B, "b") + "</div>";
      if (!b || b.wait) {
        var priceNow = [CAT.price(A).value, CAT.price(B).value].map(function (v) { return v == null ? "sin precio" : FB.money(v); });
        html += '<div class="mg-result"><div class="t-label">Lo que va a pasar</div><ul>' +
          "<li>Queda <b>" + FB.esc(m.desc) + "</b> · " + FB.esc(m.brand) + ", con su código de barras, su foto, su margen, su unidad, su IVA, su mínimo y «Viene de a N». La descripción, la marca y el código de barras los sigue poniendo la lista de <b>" + FB.esc(CAT.SUP[m.s[0].sid].name) + "</b>.</li>" +
          (r.dropped.length ? "<li>Del otro se descartan " + r.dropped.map(FB.esc).join(", ") + ".</li>" : "") +
          "<li>El stock: " + (r.unc ? "<b>queda sin contar</b>. " + (m.uncounted ? "El otro tenía " + stockTxt(x) : "Este tenía " + stockTxt(m)) + "; va primero en «Para contar»." : stockTxt(m) + " + " + stockTxt(x) + " = <b>" + FB.qty(r.sumStock, m.unit) + "</b>" + ((m.reserved || x.reserved) ? ", con " + ((m.reserved || 0) + (x.reserved || 0)) + " apartados" : "") + ".") + "</li>" +
          "<li>Sus ventas, pedidos, apartados, renglones de compra, combos e historia pasan al unido.</li></ul>" +
          (r.sectorDiff ? '<div class="notice urgent inline">' + FB.icon("map-pin", "icon-s") + "Estaban en " + FB.esc(m.sector) + " y en " + FB.esc(x.sector) + ": queda en " + FB.esc(m.sector) + ".</div>" : "") +
          (r.vatDiff ? '<div class="notice urgent inline">' + FB.icon("percent", "icon-s") + "Uno tenía " + CAT.pct(m.vat) + " % y el otro " + CAT.pct(x.vat) + " %: queda " + CAT.pct(m.vat) + " %.</div>" : "") +
          '<div class="t-label" style="margin-top:4px">Los proveedores del unido</div><div class="mg-sups">' + r.allS.map(function (e) { var c = CAT.costOf(m, e); var isU = r.use && r.use.e === e; return "<div><span>" + FB.esc(CAT.SUP[e.sid].name) + " · " + FB.esc(e.code) + (isU ? ' <span class="pill pine" style="height:20px;font-size:12px">En uso: el más barato</span>' : "") + (c.old ? ' <span class="pill urgent" style="height:20px;font-size:12px">Lista de hace ' + CAT.daysAgo(c.list.date) + " días</span>" : "") + '</span><span class="num">' + (c.value == null ? "—" : CAT.money2(c.value)) + "</span></div>"; }).join("") + "</div>" +
          '<div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--border);padding-top:8px"><span class="t-label">Precio de venta del unido</span><span><span class="t-detail">hoy ' + priceNow.join(" y ") + ' → </span><b class="num" style="font-size:18px">' + (r.price == null ? "sin precio" : FB.money(r.price)) + "</b></span></div></div>";
      }
      return html;
    }
    function foot() {
      var b = blocked(), r = result();
      if (b) return '<div class="mg-blocked">' + FB.icon(b.wait ? "hourglass" : "ban", "icon") + "<span>" + b.text + (b.links ? ' <a class="link" href="../products/index.html?p=' + A.id + '">Ficha de «' + FB.esc(A.desc) + '»</a> · <a class="link" href="../products/index.html?p=' + B.id + '">Ficha de «' + FB.esc(B.desc) + "»</a>" : "") + '</span></div><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button>';
      // 07 · R12: «Unir en este», con lo que queda escrito arriba del botón (un nombre largo no lo rompe)
      return '<button class="btn btn-plain" data-close>Volver sin unir <span class="hint">Esc</span></button><span class="spacer"></span><span class="t-detail mg-keeps" style="max-width:420px;text-align:right">Queda ' + FB.esc(main.desc) + ", " + stockPhrase(r) + '</span><button class="btn btn-primary" data-a="merge">' + FB.icon("merge", "icon-s") + 'Unir en este <span class="hint">Enter</span></button>';
    }
    function shortName(s) { return s.length > 34 ? s.slice(0, 32).trim() + "…" : s; }
    var d = FB.dialog({ size: "xl", icon: "merge", title: "Unir", subtitle: "Elegí cuál es el principal: quedan sus datos. Se cambia con un toque hasta unir.", body: "", foot: " ", onClose: function (why) { if (why && o.onCancel) o.onCancel(); } });
    d.el.style.maxHeight = "calc(100vh - 32px)";
    function draw() {
      d.body.innerHTML = body();
      var f = FB.$(".dialog-foot", d.el); f.innerHTML = foot(); FB.decorate(d.el);
      FB.$$("[data-close]", f).forEach(function (x) { x.addEventListener("click", function () { d.close("cancel"); }); });
      FB.$$("[data-pick]", d.el).forEach(function (c) { c.addEventListener("click", function () { main = c.dataset.pick === "a" ? A : B; draw(); }); });
      var mb = FB.$('[data-a="merge"]', d.el); if (mb) mb.addEventListener("click", doMerge);
    }
    draw();
    d.el.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); main = e.key === "ArrowLeft" ? A : B; draw(); }
      if (e.key === "Enter" && !e.target.closest("a")) { e.preventDefault(); e.stopPropagation(); if (!blocked()) doMerge(); }
    });
    d.el.setAttribute("tabindex", "-1"); setTimeout(function () { d.el.focus(); }, 40);

    function doMerge() {
      var m = main, x = other();
      d.close("merged");
      // Al unir, la persona se queda donde estaba (07 · R12.11, pantalla 4): la tostada ofrece «Ver la ficha»
      applyMerge(m.id, x.id, o);
    }
  }

  /* Une en memoria, avisa con «Deshacer» durante 5 segundos (R12.11) y devuelve el unido */
  function applyMerge(mainId, otherId, o) {
    var FB = window.FB, CAT = window.CAT, m = CAT.PROD[mainId], x = CAT.PROD[otherId];
    o = o || {};
    var snap = JSON.parse(JSON.stringify({ m: m, x: x }));
    var idx = CAT.PRODUCTS.indexOf(x);
    var unc = m.uncounted || x.uncounted, sum = (m.stock || 0) + (x.stock || 0);
    m.s = (m.s || []).concat(x.s || []); m.merged = true; m.manual = null;
    if (unc) { m.uncounted = { entered: 0, since: null }; delete m.stock; } else m.stock = sum;
    m.reserved = (m.reserved || 0) + (x.reserved || 0) || undefined;
    m.sector = m.sector || x.sector;
    CAT.PRODUCTS.splice(idx, 1); delete CAT.PROD[x.id];
    if (o.onDone) o.onDone(m.id);
    var see = { label: "Ver la ficha", key: "F", fn: function () { if (o.onSee) o.onSee(m.id); else location.href = "../products/index.html?p=" + encodeURIComponent(m.id); } };
    FB.toast("Se unieron: queda «" + FB.esc(m.desc) + "», " + (unc ? "sin contar" : "con " + FB.qty(sum, m.unit)), { ok: true, action: see, undo: function () {
      Object.keys(m).forEach(function (k) { delete m[k]; }); Object.assign(m, snap.m);
      CAT.PRODUCTS.splice(idx, 0, x); CAT.PROD[x.id] = x; Object.assign(x, snap.x);
      if (o.onUndo) o.onUndo(); else if (o.onDone) o.onDone(m.id);
      FB.toast(o.undoText || "Quedaron separados, como estaban", o.undoAction ? { action: o.undoAction } : undefined);
    } });
    return m;
  }

  /* «Unir con…» desde la ficha: buscar el otro como en Productos */
  function pickOther(o) {
    var FB = window.FB, CAT = window.CAT, A = CAT.PROD[o.a];
    var body = FB.h('<div style="display:grid;gap:12px"><div class="t-detail" style="margin:0">Buscá el mismo artículo de otro proveedor. Lo que es de ' + FB.esc((A.s || []).map(function (e) { return CAT.SUP[e.sid].name; }).join(" o ")) + " no se une: los duplicados son entre proveedores.</div>" +
      '<label class="search" for="mg-q"><i class="icon" data-icon="search"></i><input id="mg-q" placeholder="Buscá por descripción, marca o código" autocomplete="off"></label><div class="pick-list mg-res" style="max-height:300px;display:grid;gap:2px;overflow:auto"></div></div>');
    var d = FB.dialog({ size: "lg", icon: "merge", title: "Unir con…", subtitle: A.desc, body: body, foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button>', focus: "#mg-q" });
    var q = FB.$("#mg-q", d.el), res = FB.$(".mg-res", d.el);
    var list = FB.list(res, { rows: ".pick-row", input: q, onEnter: function (el) { el.click(); } });
    q.value = A.desc.split(" ").slice(0, 2).join(" ");
    function draw() {
      var words = CAT.norm(q.value).split(/\s+/).filter(Boolean);
      var found = CAT.PRODUCTS.filter(function (p) { if (p === A || p.kind) return false; var hay = CAT.norm(p.desc + " " + p.brand + " " + CAT.codeOf(p)); return words.every(function (w) { return hay.indexOf(w) >= 0; }); }).slice(0, 8);
      res.innerHTML = found.length ? found.map(function (p) { var u = CAT.inUse(p); return '<div class="pick-row" data-id="' + p.id + '"><span class="t-row">' + FB.esc(p.desc) + '</span><span class="num t-detail">' + (u ? CAT.money2(u.c.value) : "sin costo") + '</span><span class="t-detail">' + FB.esc(p.brand) + " · " + FB.esc(CAT.codeOf(p)) + " · " + FB.esc((p.s || []).map(function (e) { return CAT.SUP[e.sid].name; }).join(", ")) + (p.discontinued ? " · dado de baja" : "") + "</span></div>"; }).join("") : '<div class="t-detail" style="padding:10px 12px">No hay productos con «' + FB.esc(q.value) + "».</div>";
      FB.$$(".pick-row", res).forEach(function (r) { r.addEventListener("click", function () { FB.clearMark(); d.close("picked"); setTimeout(function () { openMerge({ a: o.a, b: r.dataset.id, onDone: o.onDone, onUndo: o.onUndo }); }, 120); }); });
      var f = FB.$(".pick-row", res); if (f) FB.mark(f, list);
    }
    q.addEventListener("input", draw); draw();
  }

  document.addEventListener("fb:ready", function () { window.FB.openMerge = openMerge; window.FB.mergeApply = applyMerge; });
})();
