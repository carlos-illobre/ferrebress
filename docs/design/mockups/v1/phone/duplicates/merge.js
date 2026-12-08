/* Unir en el celular (07 · pantalla 4, R12): FB.openMerge({a, b, onDone(id), onUndo, onCancel, undoText}).
   Una página encima de la comparación: las dos tarjetas lado a lado, se toca la que queda como principal;
   abajo, «Lo que va a pasar» y, sobre el botón, qué queda. Al unir la página se cierra y la persona sigue
   donde estaba (R12.11): la tostada «Se unieron» trae «Ver la ficha» y «Deshacer». Sin «b», primero deja
   buscar el otro producto («Unir con…» de la ficha). Estado: ?merge=applying. */
(function () {
  "use strict";
  var mergeMode = new URLSearchParams(location.search).get("merge") || "ok";

  function openMerge(o) {
    var FB = window.FB, CAT = window.CAT;
    var A = CAT.PROD[o.a];
    if (!FB.can("mergeProducts")) return;
    if (!o.b) return pickOther(o);
    var B = CAT.PROD[o.b];
    var main = o.main === "b" ? B : A, merged = false;
    function other() { return main === A ? B : A; }
    function sups(p) { return (p.s || []).map(function (e) { return CAT.SUP[e.sid].name; }).join(", "); }
    function stockTxt(p) { return p.uncounted ? "sin contar" : FB.qty(p.stock || 0, p.unit); }
    function card(p, key) {
      var isMain = p === main;
      return '<button class="mg-card' + (isMain ? " is-main" : "") + '" data-pick="' + key + '" aria-pressed="' + isMain + '">' +
        '<span class="role">' + (isMain ? FB.icon("circle-check", "icon-s") + "Principal" : FB.icon("merge", "icon-s") + "Se une") + "</span>" +
        '<span class="ph">' + (p.photo ? '<img src="' + CAT.PH + p.photo + '.webp" alt="">' : "Sin foto") + "</span>" +
        '<span class="desc">' + FB.esc(p.desc) + '</span><span class="sm">' + FB.esc(p.brand) + " · " + FB.esc(sups(p)) + "<br>" + FB.esc(p.barcode || "Sin código") + "<br>Stock " + stockTxt(p) + " · IVA " + CAT.pct(p.vat) + " %<br>" + (p.margin != null ? "Margen " + p.margin + " %" : "Sin margen") + "</span></button>";
    }
    function blocked() {
      var shared = (A.s || []).filter(function (e) { return (B.s || []).some(function (x) { return x.sid === e.sid; }); })[0];
      if (A.kind || B.kind) return { text: "Un combo o un servicio no se une." };
      if (shared) return { text: "Los dos son de " + CAT.SUP[shared.sid].name + ": los duplicados son entre proveedores." };
      if (A.unit !== B.unit) return { text: "Tienen distinta unidad (" + A.unit + " y " + B.unit + "): igualala en una de las fichas y volvé a unir.", links: true };
      if (mergeMode === "applying") return { text: "Se está aplicando una lista de este proveedor: probá en un momento.", wait: true };
      return null;
    }
    function result() {
      var m = main, x = other();
      var allS = (m.s || []).concat(x.s || []);
      var fake = { s: allS, margin: m.margin, vat: m.vat, manual: null, kind: null, brand: m.brand };
      var dropped = [];
      if (x.desc !== m.desc) dropped.push("la descripción «" + x.desc + "»");
      if (x.photo && x.photo !== m.photo) dropped.push("su foto");
      if (x.barcode && x.barcode !== m.barcode) dropped.push("el código de barras " + x.barcode);
      if (x.margin !== m.margin && x.margin != null) dropped.push("el margen " + x.margin + " %");
      if (x.min != null && x.min !== m.min) dropped.push("el mínimo " + FB.qty(x.min, x.unit));
      if (x.boxOf && x.boxOf !== m.boxOf) dropped.push("«Viene de a " + x.boxOf + "»");
      return { sumStock: (m.stock || 0) + (x.stock || 0), unc: m.uncounted || x.uncounted, allS: allS, use: CAT.inUse(fake), price: CAT.price(fake).value, dropped: dropped,
        sectorDiff: m.sector && x.sector && m.sector !== x.sector, vatDiff: m.vat !== x.vat };
    }
    function body() {
      var b = blocked(), r = result(), m = main, x = other();
      var h = '<p class="t-detail" style="margin:0 4px 12px;font-size:14.5px;line-height:20px">Tocá cuál es el principal: quedan sus datos. Se cambia hasta unir.</p><div class="mg-cols">' + card(A, "a") + card(B, "b") + "</div>";
      if (b && !b.wait) return h;
      var priceNow = [CAT.price(A).value, CAT.price(B).value].map(function (v) { return v == null ? "sin precio" : FB.money(v); });
      h += '<div class="section-title">Lo que va a pasar</div><div class="card mg-result"><ul>' +
        "<li>Queda <b>" + FB.esc(m.desc) + "</b>, con su código de barras, su foto, su margen, su unidad, su IVA, su mínimo y «Viene de a N». La descripción, la marca y el código los sigue poniendo la lista de <b>" + FB.esc(CAT.SUP[m.s[0].sid].name) + "</b>.</li>" +
        (r.dropped.length ? "<li>Del otro se descartan " + r.dropped.map(FB.esc).join(", ") + ".</li>" : "") +
        "<li>El stock: " + (r.unc ? "<b>queda sin contar</b> y va primero en «Para contar»." : stockTxt(m) + " + " + stockTxt(x) + " = <b>" + FB.qty(r.sumStock, m.unit) + "</b>" + ((m.reserved || x.reserved) ? ", con " + ((m.reserved || 0) + (x.reserved || 0)) + " apartados" : "")) + "</li>" +
        "<li>Sus ventas, pedidos, apartados, compras, combos e historia pasan al unido.</li></ul>" +
        (r.sectorDiff ? '<div class="notice urgent inline">' + FB.icon("map-pin", "icon-s") + '<span class="grow">Estaban en ' + FB.esc(m.sector) + " y en " + FB.esc(x.sector) + ": queda en " + FB.esc(m.sector) + ".</span></div>" : "") +
        (r.vatDiff ? '<div class="notice urgent inline">' + FB.icon("percent", "icon-s") + '<span class="grow">Uno tenía ' + CAT.pct(m.vat) + " % de IVA y el otro " + CAT.pct(x.vat) + " %: queda " + CAT.pct(m.vat) + " %.</span></div>" : "") +
        '<div class="t-label">Los proveedores del unido</div><div class="mg-sups">' + r.allS.map(function (e) { var c = CAT.costOf(m, e), isU = r.use && r.use.e === e; return "<div><span>" + FB.esc(CAT.SUP[e.sid].name) + (isU ? ' <span class="pill pine sm">En uso</span>' : "") + (c.old ? ' <span class="pill urgent sm">De hace ' + CAT.daysAgo(c.list.date) + " días</span>" : "") + '</span><span class="num">' + (c.value == null ? "—" : CAT.money2(c.value)) + "</span></div>"; }).join("") + "</div>" +
        '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;border-top:1px solid var(--border);padding-top:10px"><span class="t-label">Precio de venta</span><span style="text-align:right"><span class="t-detail" style="font-size:13px">hoy ' + priceNow.join(" y ") + '</span><br><b class="num" style="font-size:19px">' + (r.price == null ? "sin precio" : FB.money(r.price)) + "</b></span></div></div>";
      return h;
    }
    function foot() {
      var b = blocked(), r = result();
      if (b) return '<div class="mg-blocked">' + FB.icon(b.wait ? "hourglass" : "ban", "icon") + "<span>" + b.text + "</span></div>" +
        (b.links ? '<div class="foot-row" style="margin-top:8px"><button class="btn" data-see="' + A.id + '">Ficha 1</button><button class="btn" data-see="' + B.id + '">Ficha 2</button></div>' : "");
      return '<div class="mg-keeps">Queda <b>' + FB.esc(main.desc) + "</b>, " + (r.unc ? "sin contar" : "con " + FB.qty(r.sumStock, main.unit)) + '</div><button class="btn btn-primary lg block" data-a="merge">' + FB.icon("merge", "icon-s") + "Unir en este</button>";
    }
    var pg = FB.page({ title: "Unir", back: "Atrás", body: "", foot: " ", onClose: function (why) { if (!merged && o.onCancel) o.onCancel(); } });
    function draw() {
      pg.body.innerHTML = body(); pg.foot.innerHTML = foot(); FB.decorate(pg.body); FB.decorate(pg.foot);
      FB.$$("[data-pick]", pg.body).forEach(function (c) { c.addEventListener("click", function () { main = c.dataset.pick === "a" ? A : B; draw(); }); });
      FB.$$("[data-see]", pg.foot).forEach(function (c) { c.addEventListener("click", function () { FB.go("products", "push", "p=" + c.dataset.see); }); });
      var mb = FB.$('[data-a="merge"]', pg.foot); if (mb) mb.addEventListener("click", function () { merged = true; var m = main, x = other(); pg.close("merged"); applyMerge(m.id, x.id, o); });
    }
    draw();
    return pg;
  }

  /* Une en memoria y avisa con «Ver la ficha» y «Deshacer» (R12.11) */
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
    FB.toast("Se unieron: queda «" + FB.esc(m.desc) + "», " + (unc ? "sin contar" : "con " + FB.qty(sum, m.unit)), { ok: true, ms: 6000,
      action: { label: "Ver la ficha", fn: function () { FB.go("products", "push", "p=" + encodeURIComponent(m.id)); } },
      undo: function () {
        Object.keys(m).forEach(function (k) { delete m[k]; }); Object.assign(m, snap.m);
        CAT.PRODUCTS.splice(idx, 0, x); CAT.PROD[x.id] = x; Object.assign(x, snap.x);
        if (o.onUndo) o.onUndo();
        FB.toast(o.undoText || "Quedaron separados, como estaban");
      } });
    return m;
  }

  /* «Unir con…» desde la ficha: buscar el otro como en Productos */
  function pickOther(o) {
    var FB = window.FB, CAT = window.CAT, A = CAT.PROD[o.a];
    var s = FB.sheet({ size: "full", icon: "merge", title: "Unir con…", subtitle: FB.esc(A.desc),
      body: '<div style="display:grid;gap:12px"><p class="t-detail" style="margin:0">Buscá el mismo artículo de otro proveedor. Lo de ' + FB.esc((A.s || []).map(function (e) { return CAT.SUP[e.sid].name; }).join(" o ")) + ' no se une.</p><label class="search" for="mg-q">' + FB.icon("search", "icon") + '<input id="mg-q" placeholder="Descripción, marca o código" autocomplete="off"></label><div class="list mg-res"></div></div>' });
    var q = FB.$("#mg-q", s.el), res = FB.$(".mg-res", s.el);
    q.value = A.desc.split(" ").slice(0, 2).join(" ");
    function draw() {
      var words = CAT.norm(q.value).split(/\s+/).filter(Boolean);
      var found = CAT.PRODUCTS.filter(function (p) { if (p === A || p.kind) return false; var hay = CAT.norm(p.desc + " " + p.brand + " " + CAT.codeOf(p)); return words.every(function (w) { return hay.indexOf(w) >= 0; }); }).slice(0, 8);
      res.innerHTML = found.length ? found.map(function (p) { return '<button class="item" data-id="' + p.id + '" style="width:100%;text-align:left"><span class="main"><span class="t-row">' + FB.esc(p.desc) + '</span><span class="t-detail">' + FB.esc(p.brand) + " · " + FB.esc((p.s || []).map(function (e) { return CAT.SUP[e.sid].name; }).join(", ")) + "</span></span></button>"; }).join("") : '<div class="t-detail" style="padding:12px">No hay productos con «' + FB.esc(q.value) + "».</div>";
      FB.$$("[data-id]", res).forEach(function (r) { r.addEventListener("click", function () { s.close("picked"); setTimeout(function () { openMerge({ a: o.a, b: r.dataset.id, onDone: o.onDone, onUndo: o.onUndo }); }, 120); }); });
    }
    q.addEventListener("input", draw); draw();
  }

  document.addEventListener("fb:ready", function () { window.FB.openMerge = openMerge; window.FB.mergeApply = applyMerge; });
})();
