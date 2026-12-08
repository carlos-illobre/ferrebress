/* Catálogo → Productos (07 · pantalla 1) con la ficha al lado (pantalla 2) y lo que le suman la etapa c
   y otros capítulos (pantalla 8): stock, sector, mínimo, «Viene de a N», combos, servicios, ofertas,
   dólares y el proveedor en uso. Adentro viven Separar (5), Historia (6), «Hay N» y «Sacar N» (09 · 3),
   la franja de la foto del celular (03 · 3) y «Armar un combo» (10 · R7.2). Unir (4) es ../duplicates/merge.js.
   Estados por la dirección: ?p=<id> (la ficha abierta), ?save=ok|other|applying|fail|lost, ?phone=ok|lost|paused. */
(function () {
  "use strict";
  var CAT = window.CAT, PH = CAT.PH;
  var Q = new URLSearchParams(location.search);
  var FB, $, $$;
  var S = {
    q: "", brand: "", noPrice: false, discontinued: false, noPhoto: false,
    sel: Q.get("p") || null, keep: [], scanMsg: null, assign: null, calcOpen: true,
    alert: null, uploading: null, req: null, photoErr: null, saving: false, mErr: null, bcErr: null
  };
  var saveMode = Q.get("save") || "ok";
  var phoneMode = Q.get("phone") || "ok";
  var lastToast = null;

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn sm" data-act="combo-new" data-key="B" data-perm-btn="editProducts"><i class="icon-s" data-icon="boxes"></i>Armar un combo</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML =
    '<div class="cat">' +
    '<div class="cat-left">' +
    '  <div class="cat-top"><label class="search lg" for="cat-q"><i class="icon" data-icon="search"></i><input id="cat-q" placeholder="Buscá por descripción, marca o código" autocomplete="off" spellcheck="false"><span class="hint">/</span></label>' +
    '  <button class="btn" data-act="scan" data-key="E"><i class="icon" data-icon="scan-barcode"></i>Escanear</button></div>' +
    '  <div class="cat-filters">' +
    '    <div class="brand-box"><label class="search" for="cat-brand"><i class="icon-s" data-icon="tags"></i><input id="cat-brand" data-key="7" placeholder="Marca" autocomplete="off"><button class="clear" data-act="brand-clear" hidden aria-label="Sacar la marca"><i class="icon-s" data-icon="x"></i></button></label><div class="brand-sugg"></div></div>' +
    '    <button class="chip" data-filter="noPrice" data-key="9">Sin precio</button>' +
    '    <button class="chip" data-filter="discontinued" data-key="J">Dados de baja</button>' +
    '    <button class="chip" data-filter="noPhoto" data-key="F">Sin foto</button>' +
        "  </div>" +
    '  <div class="scan-slot"></div>' +
    '  <div class="card plist"><div class="plist-head"><span></span><span>Producto</span><span class="r">Stock</span><span class="r col-margin">Margen</span><span class="r">Precio</span></div><div class="plist-body"></div>' +
    '  <div class="plist-foot"><span><span class="hint">↑ ↓</span> elegir</span><span><span class="hint">/</span> buscar</span><span><span class="hint">Esc</span> vaciar</span><span class="spacer"></span><span class="cat-counts"></span></div></div>' +
    "</div>" +
    '<aside class="card raised ficha" aria-label="La ficha del producto"><div class="ficha-body"></div><div class="ficha-foot" hidden></div><div class="photo-strip" aria-live="polite"></div></aside>' +
    '<input type="file" id="photo-file" accept="image/jpeg,image/png,image/webp,image/heic" hidden>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Datos y filtros ---------------- */
  function P(id) { return CAT.PROD[id]; }
  function isShownDiscontinued(p) { return p.discontinued && (p.stock || 0) > 0; }
  function brands() { var m = {}; CAT.PRODUCTS.forEach(function (p) { if (p.kind === "service" || p.kind === "combo") return; m[p.brand] = (m[p.brand] || 0) + 1; }); return Object.keys(m).sort().map(function (b) { return [b, m[b]]; }); }
  function matches(p, q) {
    if (!q) return true;
    var bare = CAT.bare(q);
    if (bare.length >= 4 && (CAT.bare(p.barcode) === bare || CAT.bare(p.barcode) === "0" + bare || (p.s || []).some(function (e) { return CAT.bare(e.code) === bare; }) || CAT.bare(p.code) === bare)) return 2;
    var hay = CAT.norm(p.desc + " " + p.brand + " " + CAT.codeOf(p) + " " + (p.s || []).map(function (e) { return e.code; }).join(" ")).split(/[^a-z0-9,.]+/);
    var words = CAT.norm(q).split(/\s+/).filter(Boolean).slice(0, 8);
    return words.every(function (w) { return hay.some(function (h) { return h.indexOf(w) === 0 || (w.length >= 4 && lev1(h, w)); }); }) ? 1 : 0;
  }
  function lev1(a, b) { // un error de tipeo en una palabra entera (07 · R3.1)
    if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
    var i = 0, j = 0, e = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return e + (a.length - i) + (b.length - j) <= 1;
  }
  function noPrice(p) { return CAT.price(p).value == null; }
  function hasPhoto(p) { return !!(p.photo || p.photoUrl); }
  function visible() {
    var q = S.q.trim();
    var list = CAT.PRODUCTS.filter(function (p) {
      if (S.keep.indexOf(p.id) >= 0) return true; // un producto cambiado se queda en su lugar (pantalla 1)
      if (S.discontinued ? !p.discontinued : (p.discontinued && !isShownDiscontinued(p))) return false;
      if (S.brand && p.brand !== S.brand) return false;
      if (S.noPrice && !noPrice(p)) return false;
      if (S.noPhoto && hasPhoto(p)) return false;
      return matches(p, q) > 0;
    });
    if (q) list.sort(function (a, b) { return matches(b, q) - matches(a, q) || a.desc.localeCompare(b.desc); });
    else list.sort(function (a, b) { return a.desc.localeCompare(b.desc); });
    return list;
  }
  function counts() {
    var base = CAT.PRODUCTS.filter(function (p) { return !S.brand || p.brand === S.brand; });
    if (S.discontinued) { var dd = base.filter(function (p) { return p.discontinued; }); return "<b>" + dd.length + "</b> dados de baja · <b>" + dd.filter(function (p) { return !hasPhoto(p); }).length + "</b> sin foto"; }
    var act = base.filter(function (p) { return !p.discontinued; });
    return "<b>" + act.length + "</b> productos · <b>" + act.filter(noPrice).length + "</b> sin precio · <b>" + act.filter(function (p) { return !hasPhoto(p); }).length + "</b> sin foto";
  }

  /* ---------------- La lista ---------------- */
  function thumb(p, cls) {
    if (p.photoUrl) return '<span class="thumb ' + (cls || "") + '"><img src="' + p.photoUrl + '" alt="" style="width:100%;height:100%;object-fit:cover;filter:none"></span>';
    if (p.photo) return '<span class="thumb ' + (cls || "") + '"><img src="' + PH + p.photo + '.webp" alt=""></span>';
    return '<span class="thumb is-empty ' + (cls || "") + '" aria-label="Sin foto"></span>';
  }
  function marks(p) {
    var out = [];
    if (p.kind === "combo") out.push('<span class="pill pine">Combo</span>');
    if (p.kind === "service") out.push('<span class="pill pine">Servicio</span>');
    if (p.discontinued) out.push('<span class="pill urgent">Dado de baja</span>');
    if (p.reserved) out.push('<span class="pill">' + p.reserved + " apartado" + (p.reserved === 1 ? "" : "s") + "</span>");
    if (p.low) out.push('<span class="pill urgent">Stock bajo</span>');
    if (p.merged && FB.can("costs")) out.push('<span class="pill outline">' + p.s.length + " proveedores</span>");
    return out.join("");
  }
  function priceCell(p) {
    var pr = CAT.price(p), off = CAT.offerOf(p);
    if (pr.value == null) return pr.state === "nocost" ? '<span class="muted-state gray">sin costo</span>' : '<span class="muted-state">sin precio</span>';
    return '<span class="num">' + FB.money(pr.value) + "</span>" + (off ? "<small>En oferta hasta el " + CAT.short(off.until) + "</small>" : "");
  }
  function stockCell(p) {
    if (p.kind === "service" || p.kind === "combo") return '<span class="t-muted">—</span>';
    if (p.uncounted) return '<span class="pill" style="height:22px;font-size:12px">sin contar</span>';
    return '<span class="num" style="' + (p.low ? "color:var(--urgent-text)" : "") + '">' + FB.qty(p.stock || 0, p.unit) + "</span>";
  }
  function renderList() {
    var rows = visible(), body = $(".plist-body");
    $(".plist").classList.toggle("no-costs", !FB.can("costs"));
    $(".cat-counts").innerHTML = counts();
    $$("[data-filter]").forEach(function (c) { c.classList.toggle("is-selected", !!S[c.dataset.filter]); });
    var filtering = S.q.trim() || S.brand || S.noPrice || S.noPhoto;
    if (filtering) $(".cat-counts").innerHTML = "Se ven <b>" + rows.length + "</b> de " + CAT.PRODUCTS.filter(function (p) { return !p.discontinued; }).length + " productos";
    if (!CAT.PRODUCTS.length) {
      body.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("file-spreadsheet", "icon-xl") + '</div><div class="t-section">Todavía no hay productos</div><p>Los productos salen de las listas de precios de los proveedores: subí la primera y aparecen acá.</p><button class="btn btn-primary" data-go="price-lists" data-key="L">Ir a Listas</button></div>';
      return;
    }
    if (!rows.length) {
      var anyFilter = S.brand || S.noPrice || S.discontinued || S.noPhoto;
      body.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("search", "icon-xl") + '</div><div class="t-section">No hay productos' + (S.q.trim() ? " con «" + FB.esc(S.q.trim()) + "»" : "") + (anyFilter ? " con estos filtros" : "") + "</div><p>" +
        (anyFilter ? "Probá sacando los filtros: la búsqueda sigue escrita." : "Probá con otra palabra o con parte del código.") + "</p>" + (anyFilter ? '<button class="btn" data-act="clear-filters" data-key="Z">' + FB.icon("x", "icon-s") + "Sacar los filtros</button>" : "") + "</div>";
      return;
    }
    body.innerHTML = rows.map(function (p) {
      var pr = CAT.price(p);
      var margin = p.kind ? "—" : p.margin != null ? p.margin + " %" : "—";
      return '<div class="prow' + (p.id === S.sel ? " is-open" : "") + '" data-row data-id="' + p.id + '">' + thumb(p) +
        '<div style="min-width:0"><div class="name">' + FB.esc(p.desc) + '</div><div class="meta">' + FB.esc(p.brand) + " · " + FB.esc(CAT.codeOf(p)) + '</div><div class="marks">' + marks(p) + "</div></div>" +
        '<div class="stock">' + stockCell(p) + "</div>" +
        '<div class="col-margin num">' + margin + "</div>" +
        '<div class="price">' + priceCell(p) + "</div></div>";
    }).join("");
  }
  function refreshRow(p) {
    var row = $('.prow[data-id="' + p.id + '"]'); if (!row) return;
    $(".price", row).innerHTML = priceCell(p); $(".col-margin", row).textContent = p.kind ? "—" : p.margin != null ? p.margin + " %" : "—";
    $(".stock", row).innerHTML = stockCell(p); $(".marks", row).innerHTML = marks(p);
    row.firstElementChild.outerHTML = thumb(p);
    $(".cat-counts").innerHTML = counts();
  }

  /* ---------------- La ficha ---------------- */
  function canEdit(perm) { return FB.can(perm) && !FB.offline(); }
  function photoTile(p) {
    var up = S.uploading && S.uploading.pid === p.id;
    var img = p.photoUrl ? '<img class="real" src="' + p.photoUrl + '" alt="Foto de ' + FB.esc(p.desc) + '">' : p.photo ? '<img src="' + PH + p.photo + '.webp" alt="Foto de ' + FB.esc(p.desc) + '">' : '<div class="none">' + FB.icon("image", "icon-l") + "Sin foto</div>";
    return '<button class="f-photo' + (up ? " is-busy" : "") + '" data-act="photo-open" aria-label="' + (hasPhoto(p) ? "Ver la foto grande" : "Sin foto") + '">' + img +
      (hasPhoto(p) && !up ? '<span class="zoom">' + FB.icon("maximize-2", "icon-s") + "</span>" : "") +
      (up ? '<span class="up"><span>Subiendo… ' + S.uploading.pct + ' %</span><span class="meter"><b style="width:' + S.uploading.pct + '%"></b></span></span>' : "") + "</button>";
  }
  function costExplainLines(p, e) { return CAT.costOf(p, e).lines; }
  function calcBox(p) {
    var pr = CAT.price(p);
    if (p.kind === "combo") {
      var lines = p.comps.map(function (c) { var cp = P(c.pid), v = CAT.price(cp).value; return '<div class="line"><span>' + c.qty + " × " + FB.esc(cp.desc) + '</span><span class="num">' + (v == null ? "sin precio" : FB.money(v * c.qty)) + "</span></div>"; }).join("");
      if (pr.value == null) return '<div class="calc-box">' + lines + '<div class="notice error inline" style="margin-top:6px">' + FB.icon("circle-alert", "icon-s") + "Un componente quedó sin precio: el combo también, hasta que se corrija.</div></div>";
      return '<div class="calc-box">' + lines + '<div class="line"><span>Suma</span><span class="num">' + CAT.money2(pr.sum) + '</span></div><div class="line"><span>− ' + CAT.pct(p.disc) + ' % del combo</span><span class="num">= ' + CAT.money2(pr.raw) + '</span></div><div class="line"><span>Redondeo al paso de $ 1.000, para arriba</span><span class="num">+ ' + CAT.money2(pr.value - pr.raw) + '</span></div><div class="line total"><span>Precio de venta</span><span class="num">' + FB.money(pr.value) + "</span></div></div>";
    }
    var u = CAT.inUse(p);
    if (!u) return '<div class="calc-box"><div class="t-detail">' + (pr.why === "usd" ? "El costo viene en dólares y falta cargar la cotización: queda sin precio hasta que se cargue." : "Ningún proveedor le da costo.") + "</div></div>";
    var c = u.c, out = '<div class="calc-box"><div class="from">El costo sale de ' + FB.esc(CAT.SUP[u.e.sid].name) + (u.manual ? ", elegido a mano" : p.s.length > 1 ? ", el más barato" : "") + " · lista del " + CAT.long(c.list.date) + "</div>";
    c.lines.forEach(function (l, i) { out += '<div class="line' + (i ? " sub" : "") + '"><span>' + l[0] + '</span><span class="num">' + l[1] + "</span></div>"; });
    out += '<div class="line"><span>Costo</span><span class="num">' + CAT.money2(c.value) + "</span></div>";
    if (p.margin == null) return out + '<div class="line total"><span>Sin margen</span><span>sin precio</span></div></div>';
    var withM = c.value * (1 + p.margin / 100), withV = withM * (1 + p.vat / 100);
    out += '<div class="line"><span>× (1 + margen ' + p.margin + ' %)</span><span class="num">= ' + CAT.money2(withM) + "</span></div>";
    out += '<div class="line"><span>× (1 + IVA ' + CAT.pct(p.vat) + ' %)</span><span class="num">= ' + CAT.money2(withV) + "</span></div>";
    out += '<div class="line"><span>Redondeo al paso de $ 1.000, para arriba</span><span class="num">+ ' + CAT.money2(pr.value - withV) + "</span></div>";
    return out + '<div class="line total"><span>Precio de venta</span><span class="num">' + FB.money(pr.value) + "</span></div></div>";
  }
  function suppliersBlock(p) {
    var u = CAT.inUse(p), ch = CAT.cheapest(p), canM = canEdit("margins");
    if (!p.s.length) return '<div class="t-detail">Sin proveedor: ninguno lo trae ya.</div>';
    var rows = p.s.map(function (e) {
      var s = CAT.SUP[e.sid], c = CAT.costOf(p, e), isUse = u && u.e === e;
      var pills = [];
      if (isUse) pills.push('<span class="pill pine">' + FB.icon("check", "icon-s") + "En uso</span>");
      if (isUse && u.manual) pills.push('<span class="pill action">Elegido a mano</span>');
      if (c.old) pills.push('<span class="pill urgent">Lista de hace ' + CAT.daysAgo(c.list.date) + " días</span>");
      if (CAT.offerActive(e.offer)) pills.push('<span class="pill success">Oferta − ' + CAT.pct(e.offer.pct) + " % hasta el " + CAT.short(e.offer.until) + "</span>");
      if (c.usd != null) pills.push('<span class="pill outline">' + CAT.money2(c.usd, "USD") + "</span>");
      var acts = [];
      if (canM && !isUse && p.s.length > 1) acts.push('<button class="btn sm btn-soft" data-act="use-sup" data-sid="' + e.sid + '">Poner en uso <span class="hint">Enter</span></button>');
      if (canEdit("mergeProducts") && p.s.length > 1) acts.push('<button class="btn sm btn-plain" data-act="unmerge" data-sid="' + e.sid + '" data-key="8">' + FB.icon("split", "icon-s") + "Separar</button>");
      return '<div class="sup-row' + (isUse ? " is-use" : "") + '" data-sup-row data-sid="' + e.sid + '">' +
        '<div><div class="nm"><a class="link" href="#" data-sup="' + e.sid + '">' + FB.esc(s.name) + "</a>" + pills.join("") + '</div><div class="dt">' + FB.esc(e.code) + ' · <a class="link" href="#" data-sup="' + e.sid + '" data-part="lists">Lista del ' + CAT.long(c.list.date) + "</a></div></div>" +
        '<div class="cost">' + (c.value == null ? '<span class="t-muted">falta la cotización</span>' : '<span class="explain num" data-act="explain-cost" data-sid="' + e.sid + '">' + CAT.money2(c.value) + "</span>") + "</div>" +
        '<div class="acts">' + acts.join("") + "</div></div>";
    }).join("");
    var tip = "";
    if (u && u.manual && ch && ch.e !== u.e && ch.c.value < u.c.value) {
      var less = Math.round((1 - ch.c.value / u.c.value) * 100);
      tip = '<div class="notice urgent">' + FB.icon("trending-down", "icon") + '<div class="grow">' + FB.esc(CAT.SUP[ch.e.sid].name) + " lo tiene a <b>" + CAT.money2(ch.c.value) + "</b>, un " + less + " % menos." +
        (canM ? '<div class="actions"><button class="btn sm" data-act="use-sup" data-sid="' + ch.e.sid + '" data-key="P">Pasar a ' + FB.esc(CAT.SUP[ch.e.sid].name) + '</button><button class="btn sm btn-plain" data-act="cheapest" data-key="L">Volver al más barato</button></div>' : "") + "</div></div>";
    } else if (u && u.manual && canM) tip = '<div class="t-detail">Lo eligió alguien a mano. <button class="link" data-act="cheapest" data-key="L">Volver al más barato</button></div>';
    return '<div class="sup-rows">' + rows + "</div>" + tip;
  }
  function seg(name, opts, cur, perm, key, labelFn) {
    if (!canEdit(perm)) return '<span style="font-weight:700">' + (labelFn ? labelFn(cur) : cur) + "</span>";
    return '<div class="segmented" data-seg="' + name + '" role="radiogroup">' + opts.map(function (o) { return '<button role="radio" aria-checked="' + (o === cur) + '" class="' + (o === cur ? "is-selected" : "") + '" data-v="' + o + '" tabindex="' + (o === cur ? 0 : -1) + '">' + (labelFn ? labelFn(o) : o) + "</button>"; }).join("") + "</div>";
  }
  function fichaHtml(p) {
    var costs = FB.can("costs"), pr = CAT.price(p), off = CAT.offerOf(p), u = CAT.inUse(p);
    var svc = p.kind === "service", combo = p.kind === "combo", plain = !svc && !combo;
    var canData = canEdit("editProducts"), canM = canEdit("margins");
    var busyPhoto = !!S.uploading || !!(S.req && S.req.phase === "sending");
    var lock = function (perm) { return FB.can(perm) ? "" : '<span class="locked">' + FB.icon("lock", "icon-s") + "</span>"; };
    var h = "";
    if (S.alert && S.alert.pid === p.id) h += '<div style="padding:12px 18px 0"><div class="notice ' + S.alert.tone + ' fade-in">' + FB.icon(S.alert.icon || "info", "icon") + '<span class="grow">' + S.alert.text + '</span><button class="close-x" style="width:28px;height:28px" data-act="alert-x" aria-label="Cerrar">' + FB.icon("x", "icon-s") + "</button></div></div>";
    // La cabeza: foto, descripción, marca, códigos
    var pills = [];
    if (combo) pills.push('<span class="pill pine">Combo</span>');
    if (svc) pills.push('<span class="pill pine">Servicio</span>');
    if (p.discontinued) pills.push('<span class="pill urgent">Dado de baja</span>');
    if (p.merged && costs) pills.push('<span class="pill outline">Unido · ' + p.s.length + " proveedores</span>");
    var sub = FB.esc(p.brand) + (combo ? " · " + p.code : u ? " · " + FB.esc(u.e.code) + (costs ? " de " + FB.esc(CAT.SUP[u.e.sid].name) : "") : p.s && p.s[0] ? " · " + FB.esc(p.s[0].code) : "");
    h += '<div class="f-sec"><div class="f-head">' + photoTile(p) + "<div>" +
      '<h2 class="f-desc">' + FB.esc(p.desc) + '</h2><div class="f-sub">' + sub + "</div>" + (pills.length ? '<div class="f-pills">' + pills.join("") + "</div>" : "") +
      (canData ? '<div class="f-photo-acts"><span class="t-label" data-act="photo-focus" data-key="O" style="align-self:center;cursor:pointer">Foto</span>' +
        '<button class="btn sm" data-act="photo-pick"' + (busyPhoto ? " disabled" : "") + '><i class="icon-s" data-icon="image"></i>Archivo</button>' +
        '<button class="btn sm" data-act="photo-phone"' + (busyPhoto || FB.offline() || (S.req && S.req.pid === p.id) ? " disabled" : "") + '><i class="icon-s" data-icon="smartphone"></i>Con el celular</button>' +
        (hasPhoto(p) ? '<button class="btn sm btn-plain" data-act="photo-remove" data-key="Q"' + (busyPhoto ? " disabled" : "") + '><i class="icon-s" data-icon="trash-2"></i>Quitar</button>' : "") + "</div>" +
        (S.photoErr && S.photoErr.pid === p.id ? '<div class="m-error" style="margin-top:6px">' + FB.icon("circle-alert", "icon-s") + S.photoErr.text + "</div>" : '<div class="t-detail" style="font-size:13px;margin-top:6px">También arrastrándola acá o pegándola con Ctrl + V.</div>') : "") +
      "</div></div>";
    if (p.discontinued) {
      var why = !costs ? "Dado de baja." : CAT.SUP[CAT.list(p.discontinued.from).sid].inactive ? "Dado de baja: su proveedor se dio de baja." : "Dado de baja desde la lista del " + CAT.long(CAT.list(p.discontinued.from).date) + ".";
      h += '<div class="notice urgent">' + FB.icon("ban", "icon") + '<span class="grow">' + why + ((p.stock || 0) > 0 ? " Se sigue vendiendo mientras tenga stock. Se puede cambiar igual, para dejarlo listo si vuelve." : " No aparece al buscar. Si una lista lo vuelve a traer, vuelve solo con su margen.") + "</span></div>";
    }
    h += "</div>";

    // El precio y el margen
    h += '<div class="f-sec"><div class="f-price"><div><div class="t-label">Precio de venta</div>';
    if (pr.value == null) h += '<div class="state' + (pr.state === "nocost" ? " gray" : "") + '">' + (pr.state === "nocost" ? "sin costo" : "sin precio") + "</div>";
    else h += '<div class="t-number num" data-price>' + FB.moneyHtml(pr.value) + "</div>";
    h += "</div>" + (off ? '<div class="offer"><span class="pill success lg">' + FB.icon("badge-percent", "icon-s") + "En oferta hasta el " + CAT.short(off.until) + "</span></div>" : "") + "</div>";
    if (svc) h += '<div class="t-detail">Un servicio: su precio es el de la lista propia, tal como está escrito, sin redondear. No tiene stock, costo ni margen.</div>';
    if (plain && pr.value == null && pr.state !== "nocost" && !costs) h += '<div class="t-detail">Todavía nadie le puso margen: no se puede vender hasta que tenga precio.</div>';
    if (plain && costs) {
      h += '<div style="display:flex;align-items:center;gap:8px"><span class="t-label" style="flex:1">Margen ' + (p.margin != null ? "<b style='color:var(--ink)'>" + p.margin + " %</b>" : "<b style='color:var(--error-text)'>sin margen</b>") + "</span>" + lock("margins") +
        (canM && p.margin != null ? '<button class="btn sm btn-plain" data-act="margin-drop" data-key="X">Sacar el margen</button>' : "") + "</div>";
      if (canM && u) {
        var isQuick = CAT.QUICK.indexOf(p.margin) >= 0;
        h += '<div class="quick-m' + (S.saving ? " is-saving" : "") + '">' + CAT.QUICK.map(function (m, k) { return '<button class="qm' + (m === p.margin ? " is-selected" : "") + '" data-act="margin" data-m="' + m + '" data-key="' + (k + 1) + '">' + m + " %<small class='num'>" + FB.money(CAT.priceWith(p, m)) + "</small></button>"; }).join("") +
          '<div class="input-group other' + (!isQuick && p.margin != null ? " is-selected" : "") + (S.mErr ? " is-invalid" : "") + '"><input id="m-other" class="input num" data-key="M" inputmode="numeric" placeholder="Otro" value="' + (!isQuick && p.margin != null ? p.margin : "") + '" aria-label="Otro margen"><span class="affix end">%</span></div></div>';
        if (S.mErr) h += '<div class="m-error">' + FB.icon("circle-alert", "icon-s") + S.mErr + "</div>";
      }
      if (u || pr.why === "usd") h += '<button class="toggle-calc" data-act="calc" data-key="A" aria-expanded="' + S.calcOpen + '"><svg class="icon-s chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>Así se calcula <span class="hint" style="height:20px;font-size:12px">F1</span></button>' + (S.calcOpen ? calcBox(p) : "");
    }
    if (combo) {
      h += '<div class="t-label">Sus componentes, con ' + CAT.pct(p.disc) + ' % de descuento</div><div class="comp-list">' + p.comps.map(function (c) { var cp = P(c.pid); return "<div><span>" + c.qty + " × " + FB.esc(cp.desc) + '</span><span class="num">' + FB.qty(cp.stock || 0, cp.unit) + " en stock</span></div>"; }).join("") + "</div>" +
        '<button class="toggle-calc" data-act="calc" data-key="A" aria-expanded="' + S.calcOpen + '"><svg class="icon-s chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>Así se calcula <span class="hint" style="height:20px;font-size:12px">F1</span></button>' + (S.calcOpen ? calcBox(p) : "");
    }
    h += "</div>";

    // Los proveedores (07 · R10), con «Ver costos»
    if (plain && costs) h += '<div class="f-sec"><div class="f-sec-title"><span class="grow" data-act="sup-focus" data-key="R" style="cursor:pointer">' + (p.s.length > 1 ? "Proveedores" : "Proveedor") + "</span></div>" + suppliersBlock(p) + "</div>";

    // Los datos: unidad, IVA, código de barras
    h += '<div class="f-sec"><div class="f-sec-title"><span class="grow">Datos</span>' + lock("editProducts") + "</div>";
    if (plain) h += '<div class="f-row"><span class="lab" data-act="seg-focus" data-seg-name="unit" data-key="U">Unidad</span><div class="val">' + seg("unit", ["un.", "kg", "m", "L"], p.unit, "editProducts") + "</div></div>";
    h += '<div class="f-row"><span class="lab"' + (plain ? ' data-act="seg-focus" data-seg-name="vat" data-key="I"' : "") + '>IVA</span><div class="val">' + (plain ? seg("vat", [21, 10.5, 27], p.vat, "editProducts", function (v) { return CAT.pct(v) + " %"; }) : "<b>" + CAT.pct(p.vat) + " %</b>") +
      '<span class="note">' + (p.vatManual ? "Puesto a mano" : "De la lista") + "</span></div></div>";
    var others = p.barcode ? CAT.PRODUCTS.filter(function (o) { return o !== p && o.barcode && CAT.bare(o.barcode) === CAT.bare(p.barcode); }) : [];
    h += '<div class="f-row"><label class="lab" for="f-barcode">Código de barras</label><div class="val">';
    if (canEdit("editProducts") && !svc) h += '<div class="barcode"><input id="f-barcode" class="input' + (S.bcErr ? " is-invalid" : "") + '" data-key="K" value="' + FB.esc(p.barcode || "") + '" placeholder="Sin código de barras" autocomplete="off" spellcheck="false"><button class="btn btn-icon sm" data-act="bc-scan" aria-label="Escanear el código (Alt E con el cursor en la caja)" title="Escanear el código · Alt E">' + FB.icon("scan-barcode", "icon-s") + "</button>" +
      (p.barcode ? '<button class="btn sm btn-plain" data-act="bc-drop" data-key="D">Sacar el código</button>' : "") + "</div>";
    else h += '<span style="font-weight:700" class="num">' + (p.barcode ? FB.esc(p.barcode) : "Sin código de barras") + "</span>";
    h += "</div></div>";
    if (S.bcErr) h += '<div class="f-row" style="min-height:0"><span></span><div class="m-error">' + FB.icon("circle-alert", "icon-s") + S.bcErr + "</div></div>";
    if (p.barcodeManual || others.length) h += '<div class="f-row" style="min-height:0;margin-top:-4px"><span></span><div class="val" style="font-size:13px;color:var(--text-2);font-weight:650">' +
      (p.barcodeManual ? "Lo cargó alguien a mano: ninguna lista lo vuelve a tocar. " : "") + others.map(function (o) { return 'También lo tiene <a class="link" href="#" data-open="' + o.id + '">' + FB.esc(o.desc) + "</a>" + (o.discontinued ? " (dado de baja)" : ""); }).join(" · ") + "</div></div>";
    h += "</div>";

    // El stock (09 · pantalla 2), el sector (16), el mínimo y «Viene de a N»
    if (plain) {
      var canAdj = canEdit("adjustStock");
      h += '<div class="f-sec"><div class="f-sec-title"><span class="grow">Stock</span><button class="btn sm btn-plain" data-act="history-stock">' + FB.icon("history", "icon-s") + "Su historia</button></div>";
      h += '<div class="stock-line">' + (p.uncounted ? '<span class="pill lg">Sin contar</span><span class="t-detail">' + (p.uncounted.entered ? "Entraron " + FB.qty(p.uncounted.entered, p.unit) + " desde el " + CAT.short(p.uncounted.since) : "Todavía nadie dijo cuánto hay") + "</span>" :
        '<span class="t-number num" style="' + (p.low ? "color:var(--urgent-text)" : "") + '">' + FB.qty(p.stock || 0, p.unit) + "</span>" + (p.reserved ? '<a class="pill" href="#" data-go="customer-orders">' + p.reserved + " apartado" + (p.reserved === 1 ? "" : "s") + " · ver el pedido</a>" : "") + (p.low ? '<span class="pill urgent">' + FB.icon("triangle-alert", "icon-s") + "Stock bajo</span>" : "")) + "</div>";
      if (FB.can("adjustStock")) h += '<div class="stock-acts"><button class="btn sm" data-act="adj-have" data-key="Y"' + (canAdj ? "" : " disabled") + ">Hay N</button><button class=\"btn sm\" data-act=\"adj-take\" data-key=\"S\"" + (canAdj ? "" : " disabled") + ">Sacar N</button></div>";
      var sectors = ["Mostrador", "Mostrador · cajón 2", "Mostrador · cajón 4", "Pasillo 1 · B-02", "Pasillo 1 · B-04", "Pasillo 1 · granel", "Pasillo 2 · A-01", "Pasillo 2 · A-03", "Pasillo 2 · A-05", "Pasillo 2 · A-06", "Pasillo 2 · A-08", "Pasillo 3 · C-01", "Pasillo 3 · C-02", "Electricidad", "Herramientas eléctricas", "Pinturería", "Sanitarios", "Corralón"];
      h += '<div class="f-row"><label class="lab" for="f-sector">Sector</label><div class="val">' + (canEdit("countStock") ? '<select id="f-sector" class="select" data-key="C" style="width:auto;min-width:200px"><option value="">Sin sector</option>' + sectors.map(function (s) { return "<option" + (s === p.sector ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select>" : "<b>" + (p.sector || "Sin sector") + "</b>" + lock("countStock")) + "</div></div>";
      h += '<div class="f-row"><label class="lab" for="f-min">Mínimo</label><div class="val">' + (canEdit("editProducts") ? '<div class="input-group small-input" style="width:132px"><input id="f-min" class="input num" data-key="6" inputmode="decimal" value="' + (p.min != null ? String(p.min).replace(".", ",") : "") + '" placeholder="Sin mínimo"><span class="affix end">' + p.unit + "</span></div>" : "<b>" + (p.min != null ? FB.qty(p.min, p.unit) : "Sin mínimo") + "</b>") + '<span class="note">Debajo, «stock bajo»</span></div></div>';
      h += '<div class="f-row"><label class="lab" for="f-box">Viene de a</label><div class="val">' + (canEdit("editProducts") ? '<div class="input-group small-input" style="width:132px"><input id="f-box" class="input num" data-key="V" inputmode="numeric" value="' + (p.boxOf || "") + '" placeholder="Suelto"><span class="affix end">un.</span></div>' : "<b>" + (p.boxOf ? "De a " + p.boxOf : "Suelto") + "</b>") + '<span class="note">Las unidades de su caja, para pedir</span></div></div>';
      if (S.fieldErr && S.fieldErr.pid === p.id) h += '<div class="f-row" style="min-height:0"><span></span><div class="m-error">' + FB.icon("circle-alert", "icon-s") + S.fieldErr.text + "</div></div>";
      h += "</div>";
    }
    return h;
  }
  function renderFicha() {
    var p = S.sel && P(S.sel), body = $(".ficha-body"), foot = $(".ficha-foot");
    if (!p) {
      body.innerHTML = '<div class="empty ficha-empty"><div class="badge">' + FB.icon("package", "icon-xl") + '</div><div class="t-section">Elegí un producto</div><p>Con ↑ ↓ desde la búsqueda o tocándolo en la lista. Acá se ve su precio' + (FB.can("costs") ? ", su costo y de dónde sale," : "") + " su stock y sus datos.</p></div>";
      foot.hidden = true; renderStrip(); return;
    }
    var keepScroll = body.dataset.pid === p.id ? body.scrollTop : 0;
    body.innerHTML = fichaHtml(p); body.dataset.pid = p.id; body.scrollTop = keepScroll;
    var plain = !p.kind;
    var acts = [];
    if (plain && FB.can("mergeProducts")) acts.push('<button class="btn" data-act="merge" data-key="N"' + (FB.offline() ? " disabled" : "") + '><i class="icon-s" data-icon="merge"></i>Unir con…</button>');
    if (p.kind !== "combo" || true) acts.push('<button class="btn" data-act="history" data-key="T"><i class="icon-s" data-icon="history"></i>Historia</button>');
    foot.innerHTML = acts.join(""); foot.hidden = !acts.length;
    FB.decorate(body); FB.decorate(foot);
    supList = FB.list(body, { rows: "[data-sup-row]", onEnter: function (el) { var b = $('[data-act="use-sup"]', el); if (b) b.click(); } });
    renderStrip();
  }
  var supList = null;
  function select(id, opts) {
    opts = opts || {};
    if (S.sel === id && !opts.force) return;
    if (S.req && S.req.pid !== id) closeRequest(true);
    S.sel = id; S.mErr = null; S.bcErr = null; S.fieldErr = null;
    $$(".prow").forEach(function (r) { r.classList.toggle("is-open", r.dataset.id === id); });
    renderFicha();
    var u = new URL(location.href); if (id) u.searchParams.set("p", id); else u.searchParams.delete("p"); history.replaceState(null, "", u.toString());
  }

  /* ---------------- Guardar al cambiar, con «Deshacer» (07 · R1.4, R1.5) ---------------- */
  function permName(perm) { return { margins: "Cambiar márgenes", editProducts: "Cambiar los datos de un producto", countStock: "Contar stock", adjustStock: "Ajustar stock", mergeProducts: "Unir productos" }[perm] || perm; }
  function commit(p, o) {
    // o: {perm, apply(), undo(), text, other: [valor, fn]}
    if (saveMode === "lost") { S.alert = { pid: p.id, tone: "error", icon: "lock", text: "No se guardó: ya no tenés «" + permName(o.perm) + "». Te lo pueden volver a dar en Usuarios → Roles." }; renderFicha(); return false; }
    if (saveMode === "applying") { S.alert = { pid: p.id, tone: "urgent", icon: "hourglass", text: "Se está aplicando una lista de este proveedor: probá en un momento." }; renderFicha(); return false; }
    if (saveMode === "fail") { S.alert = { pid: p.id, tone: "error", icon: "circle-alert", text: "No se pudo guardar. Probá de nuevo." }; renderFicha(); return false; }
    if (saveMode === "other" && o.other) { o.other[1](); S.alert = { pid: p.id, tone: "urgent", icon: "users", text: "Lo cambió otra persona recién: ahora dice <b>" + o.other[0] + "</b>. Elegí de nuevo si querés otro." }; saveMode = "ok"; keep(p); renderFicha(); refreshRow(p); return false; }
    S.alert = null;
    o.apply(); keep(p); renderFicha(); refreshRow(p);
    if (lastToast) lastToast.close();
    lastToast = FB.toast(o.text, { ok: true, undo: function () { o.undo(); keep(p); if (S.sel === p.id) renderFicha(); refreshRow(p); FB.toast("Quedó como estaba"); } });
    return true;
  }
  function keep(p) { if (S.keep.indexOf(p.id) < 0) S.keep.push(p.id); }

  function setMargin(p, m) {
    if (S.saving) return;
    var before = p.margin, prevPrice = CAT.price(p).value;
    S.mErr = null;
    var ok = commit(p, { perm: "margins", text: m == null ? "Sacaste el margen: queda sin precio" : "Margen " + m + " %: el precio queda en " + FB.money(CAT.priceWith(p, m)),
      apply: function () { p.margin = m; }, undo: function () { p.margin = before; }, other: [CAT.QUICK[1] + " %", function () { p.margin = CAT.QUICK[1]; }] });
    if (!ok) return;
    var el = $("[data-price]"), now = CAT.price(p).value;
    if (el && prevPrice != null && now != null) el.firstChild.classList.add(now > prevPrice ? "roll-up" : "roll-down");
    S.saving = true; var qm = $(".quick-m"); if (qm) qm.classList.add("is-saving");
    setTimeout(function () { S.saving = false; var q = $(".quick-m"); if (q) q.classList.remove("is-saving"); }, 450);
  }
  function setUnit(p, v) {
    var before = p.unit, unc = p.uncounted;
    commit(p, { perm: "editProducts", text: "Unidad: " + v + ((p.stock || 0) > 0 && !p.uncounted ? ". Con stock, queda «sin contar» hasta que alguien cuente" : ""),
      apply: function () { p.unit = v; if ((p.stock || 0) > 0 && !p.uncounted) p.uncounted = { entered: 0, since: null }; }, undo: function () { p.unit = before; p.uncounted = unc; }, other: ["kg", function () { p.unit = "kg"; }] });
  }
  function setVat(p, v) {
    var before = p.vat, bm = p.vatManual;
    commit(p, { perm: "editProducts", text: "IVA " + CAT.pct(v) + " %, puesto a mano: ninguna lista lo vuelve a tocar", apply: function () { p.vat = v; p.vatManual = true; }, undo: function () { p.vat = before; p.vatManual = bm; }, other: ["10,5 %", function () { p.vat = 10.5; p.vatManual = true; }] });
  }
  function setBarcode(p, raw) {
    var clean = String(raw || "").replace(/[\s\-.]/g, "");
    if (clean === (p.barcode || "")) { S.bcErr = null; renderFicha(); return; }
    if (clean && !/^[A-Za-z0-9]{4,32}$/.test(clean)) { S.bcErr = "Un código de 4 a 32 letras y números"; renderFicha(); var i = $("#f-barcode"); if (i) { i.focus(); i.select(); } return; }
    S.bcErr = null;
    var before = p.barcode, bm = p.barcodeManual;
    var other = clean ? CAT.PRODUCTS.filter(function (o) { return o !== p && CAT.bare(o.barcode) === CAT.bare(clean); })[0] : null;
    commit(p, { perm: "editProducts", text: clean ? "Le cargaste el código " + clean + (other ? ". También lo tiene «" + other.desc + "»" : "") : "Sacaste el código de barras",
      apply: function () { p.barcode = clean; p.barcodeManual = true; }, undo: function () { p.barcode = before; p.barcodeManual = bm; }, other: ["7798000111222", function () { p.barcode = "7798000111222"; p.barcodeManual = true; }] });
  }
  function setNumberField(p, field, raw) {
    var label = field === "min" ? "El mínimo" : "«Viene de a N»";
    var v = String(raw).trim().replace(",", ".");
    var val = v === "" ? null : Number(v), err = "";
    if (v !== "" && (isNaN(val) || val <= 0)) err = field === "min" ? "Va una cantidad mayor que cero, o vacío para «Sin mínimo»" : "Va un número entero mayor que cero, o vacío si viene suelto";
    else if (field === "boxOf" && v !== "" && !/^\d+$/.test(v)) err = "Va un número entero: las unidades que trae la caja";
    else if (field === "min" && v !== "" && p.unit === "un." && !/^\d+$/.test(v)) err = "Por unidad, va un número entero";
    if (err) { S.fieldErr = { pid: p.id, text: err }; renderFicha(); return; }
    S.fieldErr = null;
    if (val === (p[field] == null ? null : p[field])) return;
    var before = p[field], lowBefore = p.low;
    commit(p, { perm: "editProducts", text: label + (val == null ? (field === "min" ? ": sin mínimo" : ": suelto") : field === "min" ? ": " + FB.qty(val, p.unit) : ": de a " + val),
      apply: function () { p[field] = val; if (field === "min") p.low = val != null && !p.uncounted && (p.stock || 0) < val; }, undo: function () { p[field] = before; p.low = lowBefore; } });
  }
  function setSector(p, v) {
    var before = p.sector;
    commit(p, { perm: "countStock", text: v ? "Sector: " + v : "Quedó sin sector", apply: function () { p.sector = v || null; }, undo: function () { p.sector = before; } });
  }
  function setInUse(p, sid) {
    var before = p.manual, prev = CAT.price(p).value;
    var cheapestSid = CAT.cheapest(p) && CAT.cheapest(p).e.sid;
    commit(p, { perm: "margins", text: (sid ? CAT.SUP[sid].name + " en uso" : "Volvió al más barato: " + CAT.SUP[cheapestSid].name) + ": el precio queda en " + FB.money((function () { var m = p.manual; p.manual = sid; var v = CAT.price(p).value; p.manual = m; return v; })()) + " (antes " + FB.money(prev) + ")",
      apply: function () { p.manual = sid && sid !== cheapestSid ? sid : null; }, undo: function () { p.manual = before; } });
  }

  /* ---------------- La foto (07 · R8) ---------------- */
  function checkFile(f) {
    var mb = f.size / 1048576;
    if (/heic|heif/i.test(f.type) || /\.hei[cf]$/i.test(f.name)) return "Ese formato no se puede usar: sacala con la cámara";
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return "Una foto JPEG, PNG o WebP de hasta 20 MB. Esto es " + (f.name.split(".").pop() || "otro archivo").toUpperCase() + ".";
    if (mb > 20) return "Una foto JPEG, PNG o WebP de hasta 20 MB. Esta pesa " + String(Math.round(mb * 10) / 10).replace(".", ",") + " MB.";
    return "";
  }
  function useFile(f) {
    var p = S.sel && P(S.sel); if (!p || !canEdit("editProducts")) return;
    if (S.uploading) { FB.toast("Esperá a que termine de subir la otra foto", { icon: "hourglass" }); return; }
    if (S.req) closeRequest(true); // elegir un archivo cierra el pedido al celular (R8.12)
    var err = checkFile(f);
    if (err) { S.photoErr = { pid: p.id, text: err }; renderFicha(); return; }
    S.photoErr = null;
    upload(p, { url: URL.createObjectURL(f) });
  }
  function upload(p, src, note) {
    var before = { photo: p.photo, photoUrl: p.photoUrl };
    S.uploading = { pid: p.id, pct: 0 };
    if (S.sel === p.id) renderFicha();
    var t = setInterval(function () {
      S.uploading.pct = Math.min(100, S.uploading.pct + 9 + Math.round(Math.random() * 8));
      var tile = S.sel === p.id && $(".f-photo .up");
      if (tile) { tile.firstChild.textContent = "Subiendo… " + S.uploading.pct + " %"; $(".meter > b", tile).style.width = S.uploading.pct + "%"; }
      if (S.uploading.pct < 100) return;
      clearInterval(t); S.uploading = null;
      if (saveMode === "fail") { S.alert = { pid: p.id, tone: "error", icon: "circle-alert", text: "No se pudo guardar. Probá de nuevo." }; renderFicha(); return; }
      if (src.url) { p.photoUrl = src.url; } else { p.photo = src.photo; p.photoUrl = null; }
      keep(p); refreshRow(p); if (S.sel === p.id) renderFicha();
      if (lastToast) lastToast.close();
      lastToast = FB.toast((note || (before.photo || before.photoUrl ? "Cambiaste la foto" : "Le pusiste la foto")) + (S.sel !== p.id ? " de «" + p.desc + "»" : ""), { ok: true, undo: function () { p.photo = before.photo; p.photoUrl = before.photoUrl; refreshRow(p); if (S.sel === p.id) renderFicha(); } });
    }, 110);
  }
  function removePhoto(p) {
    var before = { photo: p.photo, photoUrl: p.photoUrl };
    commit(p, { perm: "editProducts", text: "Quitaste la foto", apply: function () { p.photo = null; p.photoUrl = null; }, undo: function () { p.photo = before.photo; p.photoUrl = before.photoUrl; } });
  }
  function lightbox(p) {
    if (!hasPhoto(p)) return;
    var el = FB.h('<div class="lightbox" role="dialog" aria-label="La foto"><button class="close-x" aria-label="Cerrar">' + FB.icon("x", "icon") + '</button><div class="frame-img">' +
      (p.photoUrl ? '<img class="real" src="' + p.photoUrl + '" alt="">' : '<img src="' + PH + p.photo + '.webp" alt="">') + '</div><div class="cap"><span>' + FB.esc(p.desc) + '</span><span class="hint" style="background:rgba(255,255,255,.14);color:#fff">Esc cierra</span></div></div>');
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("is-in"); });
    function close() { el.classList.remove("is-in"); setTimeout(function () { el.remove(); }, 300); S.lb = null; }
    el.addEventListener("click", function (e) { if (e.target === el || e.target.closest(".close-x")) close(); });
    S.lb = close;
  }

  /* «Sacar con el celular»: la franja de 03 · pantalla 3 */
  function requestPhoto(p) {
    var link = FB.state.link;
    S.req = { pid: p.id, phase: link === "none" ? "nolink" : (link === "waiting" || link === "disconnected") ? "open" : phoneMode === "paused" ? "paused" : "waiting", pct: 0 };
    renderFicha();
    if (S.req.phase === "waiting") runRequest();
  }
  function runRequest() {
    var r = S.req;
    r.t1 = setTimeout(function () {
      if (S.req !== r) return;
      if (phoneMode === "lost") { r.phase = "lost"; renderStrip(); return; }
      r.phase = "sending"; renderFicha();
      r.t2 = setInterval(function () {
        if (S.req !== r && !r.detached) { clearInterval(r.t2); return; }
        r.pct = Math.min(100, r.pct + 12);
        renderStrip();
        if (r.pct >= 100) {
          clearInterval(r.t2);
          var p = P(r.pid); S.req = null; renderStrip();
          upload(p, { photo: p.phonePhoto || "screws" }, "Llegó la foto del celular");
        }
      }, 160);
    }, 2400);
  }
  function closeRequest(byChange) {
    var r = S.req; if (!r) return;
    if (r.phase === "sending" && byChange) { r.detached = true; FB.toast("La foto que ya venía del celular queda en «" + P(r.pid).desc + "»", { icon: "smartphone" }); S.req = null; renderStrip(); // sigue y queda en el producto para el que se pidió
      var keepR = r; (function wait() { if (keepR.pct >= 100) return; setTimeout(wait, 200); })(); return; }
    clearTimeout(r.t1); clearInterval(r.t2); S.req = null; renderStrip();
    if (!byChange && S.sel) renderFicha();
  }
  function renderStrip() {
    var el = $(".photo-strip"), r = S.req, fi = $(".ficha");
    if (!r || r.pid !== S.sel) { el.classList.remove("is-in"); fi.classList.remove("has-strip"); return; }
    var p = P(r.pid), html;
    if (r.phase === "nolink") html = '<span class="phone">' + FB.icon("smartphone", "icon") + '</span><span class="grow">La foto se saca con el celular<small>Vinculalo una vez y la pedís desde acá. Mientras, podés elegir un archivo.</small></span><button class="btn sm" data-act="req-link">Vincular el celular</button><button class="btn sm" data-act="req-cancel">Cancelar <span class="hint" style="background:rgba(255,255,255,.18);color:#fff">Esc</span></button>';
    else if (r.phase === "open") html = '<span class="phone">' + FB.icon("smartphone", "icon") + '</span><span class="grow">Abrí Ferrebress en el celular<small>Le aparece el pedido de la foto de «' + FB.esc(p.desc) + '».</small></span><button class="btn sm" data-act="req-cancel">Cancelar <span class="hint" style="background:rgba(255,255,255,.18);color:#fff">Esc</span></button>';
    else if (r.phase === "paused") html = '<span class="phone">' + FB.icon("pause", "icon") + '</span><span class="grow">El espejo está en pausa<small>Reanudalo para que el celular reciba el pedido.</small></span><button class="btn sm" data-act="req-resume">Reanudar</button><button class="btn sm" data-act="req-cancel">Cancelar <span class="hint" style="background:rgba(255,255,255,.18);color:#fff">Esc</span></button>';
    else if (r.phase === "lost") html = '<span class="phone">' + FB.icon("circle-alert", "icon") + '</span><span class="grow">No llegó la foto. Probá de nuevo.<small>El pedido sigue abierto en el celular.</small></span><button class="btn sm" data-act="req-retry">Probar de nuevo</button><button class="btn sm" data-act="req-cancel">Cancelar <span class="hint" style="background:rgba(255,255,255,.18);color:#fff">Esc</span></button>';
    else if (r.phase === "sending") html = '<span class="phone">' + FB.icon("smartphone", "icon") + '</span><span class="grow">Mandando la foto… ' + r.pct + ' %<span class="meter"><b style="width:' + r.pct + '%"></b></span></span>';
    else html = '<span class="phone"><span class="spinner" style="width:18px;height:18px"></span></span><span class="grow">Esperando la foto del celular…<small>En el Moto G54 dice «La computadora quiere una foto de ' + FB.esc(p.desc) + '».</small></span><button class="btn sm" data-act="req-cancel">Cancelar <span class="hint" style="background:rgba(255,255,255,.18);color:#fff">Esc</span></button>';
    el.innerHTML = html; FB.decorate(el);
    el.classList.add("is-in"); fi.classList.add("has-strip");
  }

  /* ---------------- «Hay N» y «Sacar N» (09 · pantalla 3) ---------------- */
  function stockAdjust(p, mode, onDone) {
    var have = mode === "have";
    var MOT = have ? ["Conté y hay otra cantidad", "Rotura", "Robo o pérdida", "Uso del local", "Regalo", "Otro"] : ["Rotura", "Robo o pérdida", "Uso del local", "Regalo", "Fallado", "Devolución al proveedor", "Otro"];
    var motive = have ? MOT[0] : null;
    var now = p.stock || 0, unit = p.unit;
    var body = FB.h('<div style="display:grid;gap:16px">' +
      '<div class="field"><label for="adj-n">' + (have ? "¿Cuántas hay?" : "¿Cuántas sacás?") + '</label><div style="display:flex;gap:12px;align-items:center"><div class="input-group lg" style="width:180px"><input id="adj-n" class="input num" inputmode="decimal" autocomplete="off"><span class="affix end">' + unit + '</span></div><span class="adj-calc" aria-live="polite"></span></div><div class="error-text" hidden></div></div>' +
      '<div class="field"><div class="label">Motivo</div><div class="motives">' + MOT.map(function (m, i) { return '<button class="motive' + (m === motive ? " is-selected" : "") + '" data-row data-m="' + m + '" data-key="' + (i + 1) + '"><span class="r"></span>' + m + "</button>"; }).join("") + '</div><div class="error-text" data-mot-err hidden></div></div>' +
      '<div class="field"><label for="adj-note">Nota <span class="optional" data-note-opt>opcional</span></label><input id="adj-note" class="input" placeholder="Por ejemplo: se cayó del estante"><div class="error-text" data-note-err hidden></div></div>' +
      '<div class="adj-notices" style="display:grid;gap:8px"></div></div>');
    var d = FB.dialog({ size: "", icon: have ? "list-checks" : "minus", title: (have ? "Hay N · " : "Sacar N · ") + p.desc, subtitle: p.uncounted ? "Está sin contar" : "Ahora figuran " + FB.qty(now, unit) + (p.reserved ? ", " + p.reserved + " apartados" : ""), body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok">' + (have ? "Guardar" : "Sacar") + ' <span class="hint">Enter</span></button>', focus: "#adj-n" });
    var inp = FB.$("#adj-n", d.el), calc = FB.$(".adj-calc", d.el), notes = FB.$(".adj-notices", d.el);
    FB.list(FB.$(".motives", d.el), { rows: ".motive", onEnter: function (el) { el.click(); } });
    function parse() { var v = inp.value.trim().replace(",", "."); if (v === "") return { empty: true }; var n = Number(v); var dec = unit === "kg" ? 2 : unit === "un." ? 0 : 1; if (isNaN(n) || n < 0 || !new RegExp("^\\d+(\\.\\d{1," + (dec || 1) + "})?$").test(v) || (dec === 0 && v.indexOf(".") >= 0)) return { err: unit === "un." ? "Va un número entero, sin signos" : unit === "kg" ? "Va una cantidad con hasta dos decimales" : "Va una cantidad con hasta un decimal" }; if (!have && n === 0) return { err: "Va una cantidad mayor que cero" }; return { n: n }; }
    function update() {
      var r = parse(), err = FB.$(".error-text", d.el); err.hidden = true; inp.parentNode.classList.remove("is-invalid"); notes.innerHTML = ""; calc.textContent = "";
      if (r.empty) return null;
      if (r.err) { err.innerHTML = FB.icon("circle-alert", "icon-s") + r.err; err.hidden = false; inp.parentNode.classList.add("is-invalid"); return null; }
      var n = r.n, after = have ? n : now - n;
      if (!have && !p.uncounted && n > now) { err.innerHTML = FB.icon("circle-alert", "icon-s") + "Hay " + FB.qty(now, unit) + ": no se pueden sacar más. <button class='link' data-a='to-have'>Decir cuántas hay</button>"; err.hidden = false; inp.parentNode.classList.add("is-invalid"); FB.$("[data-a=to-have]", d.el).addEventListener("click", function () { d.close(); stockAdjust(p, "have", onDone); }); return null; }
      if (p.uncounted) calc.textContent = have ? "Estaba sin contar: pasa a tener " + FB.qty(n, unit) : "Se anota que sacaste " + FB.qty(n, unit) + "; sigue sin contar";
      else if (have) calc.textContent = n === now ? "Hay " + FB.qty(now, unit) + ": queda igual, anotado como revisado" : "Había " + FB.qty(now, unit) + ", hay " + FB.qty(n, unit) + ": se " + (n < now ? "restan " : "suman ") + FB.qty(Math.abs(now - n), unit);
      else calc.textContent = "Hay " + FB.qty(now, unit) + ", quedan " + FB.qty(after, unit);
      var diff = Math.abs(after - now);
      if (!p.uncounted && diff > 10 && (now === 0 || diff / now > 0.5)) notes.innerHTML += '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow">Es un cambio grande: queda anotado para revisar.</span></div>';
      if (p.reserved && !p.uncounted && after < p.reserved) notes.innerHTML += '<div class="notice urgent">' + FB.icon("clipboard-list", "icon") + '<span class="grow">Hay ' + p.reserved + " apartados: el pedido vuelve a «Pendiente».</span></div>";
      if (motive === "Fallado") notes.innerHTML += '<div class="notice info">' + FB.icon("info", "icon") + '<span class="grow">Lo que sacás va a Depósito → Fallados.</span></div>';
      return n;
    }
    inp.addEventListener("input", update);
    FB.$$(".motive", d.el).forEach(function (b) { b.addEventListener("click", function () { motive = b.dataset.m; FB.$$(".motive", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); FB.$("[data-mot-err]", d.el).hidden = true; FB.$("[data-note-opt]", d.el).textContent = motive === "Otro" ? "obligatoria con «Otro»" : "opcional"; update(); }); });
    function ok() {
      var n = update(); if (n == null) { if (!inp.value.trim()) { var e = FB.$(".error-text", d.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + (have ? "Escribí cuántas hay" : "Escribí cuántas sacás"); e.hidden = false; inp.focus(); } return; }
      if (!motive) { var me = FB.$("[data-mot-err]", d.el); me.innerHTML = FB.icon("circle-alert", "icon-s") + "Elegí el motivo"; me.hidden = false; return; }
      var note = FB.$("#adj-note", d.el);
      if (motive === "Otro" && !note.value.trim()) { var ne = FB.$("[data-note-err]", d.el); ne.innerHTML = FB.icon("circle-alert", "icon-s") + "Con «Otro», contá qué pasó en la nota"; ne.hidden = false; note.focus(); return; }
      if (saveMode === "other" && have) { d.close(); p.stock = now + 1; p.uncounted = null; keep(p); renderFicha(); refreshRow(p); S.alert = { pid: p.id, tone: "urgent", icon: "users", text: "Lo cambió otra persona recién: ahora hay <b>" + FB.qty(p.stock, unit) + "</b>. Decidí de nuevo." }; renderFicha(); saveMode = "ok"; return; }
      var before = { stock: p.stock, uncounted: p.uncounted, low: p.low };
      d.close();
      if (have) { p.stock = n; p.uncounted = null; } else if (!p.uncounted) p.stock = Math.round((now - n) * 100) / 100;
      p.low = p.min != null && !p.uncounted && p.stock < p.min;
      keep(p); renderFicha(); refreshRow(p); if (onDone) onDone();
      if (lastToast) lastToast.close();
      lastToast = FB.toast(have ? "Hay " + FB.qty(n, unit) + " de «" + p.desc + "»" : "Sacaste " + FB.qty(n, unit) + " · " + motive, { ok: true, undo: function () { p.stock = before.stock; p.uncounted = before.uncounted; p.low = before.low; renderFicha(); refreshRow(p); } });
    }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.target.closest(".motive")) { e.preventDefault(); ok(); } });
  }

  /* ---------------- Separar (07 · pantalla 5) ---------------- */
  function unmerge(p, sid) {
    if (!FB.can("mergeProducts")) return;
    var e = p.s.filter(function (x) { return x.sid === sid; })[0], s = CAT.SUP[sid], c = CAT.costOf(p, e);
    var u = CAT.inUse(p), wasUse = u && u.e === e;
    var rest = p.s.filter(function (x) { return x !== e; });
    var after = (function () { var keepS = p.s, keepM = p.manual; p.s = rest; if (p.manual === sid) p.manual = null; var r = { use: CAT.inUse(p), price: CAT.price(p).value }; p.s = keepS; p.manual = keepM; return r; })();
    var nowPrice = CAT.price(p).value;
    var newDesc = { bul: "Tarugo nylon S8 c/tope x100 Fischer", ace: "TARUGO S8 C/TOPE FISCHER X 100", dis: "Tarugo Fischer S8 tope (bolsa 100)" }[sid] || p.desc;
    var body = FB.h('<div style="display:grid;gap:16px">' +
      '<div class="notice info">' + FB.icon("split", "icon") + '<span class="grow">Se separa <b>' + FB.esc(s.name) + "</b> (" + FB.esc(e.code) + ") de «" + FB.esc(p.desc) + "». Vuelve a ser un producto propio.</span></div>" +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">' +
      '<div class="card" style="box-shadow:none"><div class="card-body" style="display:grid;gap:8px"><div class="t-label">El producto nuevo</div><div class="t-row">' + FB.esc(newDesc) + '</div><dl class="facts" style="font-size:14px"><dt>De su lista</dt><dd>Código ' + FB.esc(e.code) + ", descripción, marca y código de barras</dd><dt>De este</dt><dd>Margen " + (p.margin != null ? p.margin + " %" : "—") + ", sector " + (p.sector || "—") + ", unidad " + p.unit + "</dd><dt>Su costo</dt><dd class='num'>" + (c.value != null ? CAT.money2(c.value) : "—") + '</dd><dt>No lleva</dt><dd>La foto, el mínimo ni «Viene de a N»</dd></dl></div></div>' +
      '<div class="card" style="box-shadow:none"><div class="card-body" style="display:grid;gap:8px"><div class="t-label">El stock</div><div>Ahora hay <b class="num">' + (p.uncounted ? "sin contar" : FB.qty(p.stock || 0, p.unit)) + '</b>.</div>' +
      '<div class="field"><label for="un-q">¿Cuánto se lleva? <span class="optional">si sabés</span></label><div class="input-group" style="width:160px"><input id="un-q" class="input num" inputmode="decimal" placeholder="0"><span class="affix end">' + p.unit + '</span></div><div class="error-text" hidden></div><div class="help">Sin decirlo, el nuevo queda «sin contar» y este conserva todo su stock.</div></div></div></div></div>' +
      '<div class="t-detail" style="margin:0">' + FB.icon("info", "icon-s") + " Las ventas pasadas, los pedidos, los apartados y la historia quedan en este producto. No se deshace: para volver atrás se une de nuevo.</div>" +
      (wasUse ? '<div class="notice urgent">' + FB.icon("trending-up", "icon") + '<span class="grow">' + FB.esc(s.name) + " era el proveedor en uso. Este producto pasa a tomar el costo de <b>" + FB.esc(CAT.SUP[after.use.e.sid].name) + "</b>, " + CAT.money2(after.use.c.value) + ", y su precio queda en <b>" + FB.money(after.price) + "</b> (hoy " + FB.money(nowPrice) + ").</span></div>" : "") + "</div>");
    var d = FB.dialog({ size: "lg", icon: "split", title: "Separar", subtitle: p.desc, body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok"></button>', focus: "#un-q" });
    var inp = FB.$("#un-q", d.el), btn = FB.$('[data-a="ok"]', d.el);
    function val() { var v = inp.value.trim().replace(",", "."); if (!v) return { n: null }; var n = Number(v); if (isNaN(n) || n <= 0 || (p.unit === "un." && !/^\d+$/.test(v))) return { err: p.unit === "un." ? "Va un número entero mayor que cero" : "Va una cantidad mayor que cero" }; if (!p.uncounted && n > (p.stock || 0)) return { err: "No puede ser más de lo que hay: " + FB.qty(p.stock || 0, p.unit) }; return { n: n }; }
    function upd() {
      var r = val(), er = FB.$(".error-text", d.el); er.hidden = !r.err; inp.parentNode.classList.toggle("is-invalid", !!r.err); if (r.err) er.innerHTML = FB.icon("circle-alert", "icon-s") + r.err;
      btn.disabled = !!r.err;
      btn.innerHTML = "Separar " + FB.esc(s.name) + (r.n ? " y llevarse " + FB.qty(r.n, p.unit) : ": queda sin contar") + ' <span class="hint">Enter</span>';
    }
    inp.addEventListener("input", upd); upd();
    function ok() {
      var r = val(); if (r.err) return;
      if (saveMode === "applying") { d.close(); S.alert = { pid: p.id, tone: "urgent", icon: "hourglass", text: "Se está aplicando una lista de este proveedor: probá en un momento." }; renderFicha(); return; }
      d.close();
      var np = { id: p.id + "-" + sid, desc: newDesc, brand: p.brand, unit: p.unit, vat: p.vat, margin: p.margin, barcode: p.barcode, photo: null, s: [e], sector: p.sector };
      if (r.n) { np.stock = r.n; if (!p.uncounted) p.stock = Math.round(((p.stock || 0) - r.n) * 100) / 100; } else np.uncounted = { entered: 0, since: null };
      p.s = rest; if (p.manual === sid) p.manual = null; if (p.s.length === 1) p.merged = false;
      CAT.PRODUCTS.push(np); CAT.PROD[np.id] = np; S.keep.push(np.id);
      renderList(); select(p.id, { force: true });
      FB.toast("Separaste " + s.name + ": «" + newDesc + "» es otro producto", { ok: true, action: { label: "Ver su ficha", key: "F", fn: function () { select(np.id); } } });
    }
    btn.addEventListener("click", ok);
    d.el.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); ok(); } });
  }

  /* ---------------- Historia (07 · pantalla 6) ---------------- */
  function historyOf(p) {
    if (p.id === "wrench2" || p.id === "screws2") return [];
    var pr = CAT.price(p).value || 0, u = CAT.inUse(p), sup = u ? CAT.SUP[u.e.sid].name : "su proveedor", cost = u ? u.c.value : 0;
    var r = [];
    function add(o) { r.push(o); }
    var lst = u ? u.c.list : null;
    if (p.kind !== "service" && p.kind !== "combo") {
      add({ date: "2026-12-06", t: "18:40", k: "stock", what: "Stock", before: FB.qty((p.stock || 0) + 1, p.unit), after: FB.qty(p.stock || 0, p.unit), why: "Venta 0003-00012411", who: "Tomás Rivas" });
      if (lst) add({ date: lst.date, t: "9:33", k: "price", what: "Costo", before: CAT.money2(cost * 0.91), after: CAT.money2(cost), why: "Lista del " + CAT.long(lst.date) + " de " + sup, who: lst.appliedBy || "Lucía Ferreyra", costs: true, listSid: u.e.sid });
      if (lst) add({ date: lst.date, t: "9:33", k: "price", what: "Precio de venta", before: FB.money(Math.max(1000, pr - 2000)), after: FB.money(pr), sale: [Math.max(1000, pr - 2000), pr], why: "Cambió el costo: una lista", whyCosts: "Lista del " + CAT.long(lst.date) + " de " + sup, who: "El sistema" });
      add({ date: "2026-11-15", t: "11:02", k: "data", what: "Foto", before: "Sin foto", after: "Puesta", why: "A mano", who: "Lucía Ferreyra" });
      add({ date: "2026-11-03", t: "16:20", k: "stock", what: "Stock", before: FB.qty((p.stock || 0) + 4, p.unit), after: FB.qty((p.stock || 0) + 2, p.unit), why: "Ajuste · Sacar N · Rotura", who: "Marcos Paz" });
      if (p.margin != null) add({ date: "2026-10-21", t: "10:15", k: "price", what: "Margen", before: (p.margin + 10) + " %", after: p.margin + " %", why: "Puesto a mano", who: "Lucía Ferreyra", costs: true });
      add({ date: "2026-10-21", t: "10:15", k: "price", what: "Precio de venta", before: FB.money(pr), after: FB.money(Math.max(1000, pr - 2000)), sale: [pr, Math.max(1000, pr - 2000)], why: "Cambió el margen", who: "Lucía Ferreyra" });
      if (p.merged) add({ date: "2026-09-30", t: "17:45", k: "data", what: "Unión", before: "Tarugo S8 c/tope x100 (Bulonera Centro)", after: "Unido a este", why: "Es el mismo: mismo código de barras", who: "Lucía Ferreyra", from: "Tarugo S8 c/tope x100" });
      if (p.merged) add({ date: "2026-09-12", t: "12:10", k: "stock", what: "Stock", before: "4 un.", after: "6 un.", why: "Compra 0001-00000877", who: "Marcos Paz", from: "Tarugo S8 c/tope x100" });
      add({ date: "2026-09-02", t: "8:55", k: "data", what: "IVA", before: "10,5 %", after: CAT.pct(p.vat) + " %", why: "Lo dice la lista", who: "El sistema" });
      add({ date: "2026-08-06", t: "8:52", k: "price", what: "Precio de venta", before: FB.money(Math.max(1000, pr - 5000)), after: FB.money(pr), sale: [Math.max(1000, pr - 5000), pr], why: "Cambió el costo: una lista", whyCosts: "Lista del 5/8/2026 de " + sup, who: "El sistema" });
      add({ date: "2026-07-02", t: "9:01", k: "data", what: "Producto nuevo", before: "—", after: "Desde una lista", why: "Lista del 2/7/2026", who: "El sistema" });
    } else {
      add({ date: "2026-10-15", t: "19:03", k: "price", what: "Precio de venta", before: FB.money(pr - 500), after: FB.money(pr), sale: [pr - 500, pr], why: p.kind === "service" ? "La lista propia del 15/10/2026" : "Cambió el precio de un componente", who: "El sistema" });
      add({ date: "2026-06-01", t: "10:00", k: "data", what: "Producto nuevo", before: "—", after: p.kind === "service" ? "Servicio de la lista propia" : "Armado como combo", why: p.kind === "service" ? "La lista propia" : "A mano", who: "Lucía Ferreyra" });
    }
    return r.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  }
  function openHistory(p, only) {
    var costs = FB.can("costs");
    var F = { price: !only || only === "price", stock: only === "stock", data: false };
    if (!only) F = { price: false, stock: false, data: false };
    else F = { price: only === "price", stock: only === "stock", data: only === "data" };
    var dr = FB.drawer({ title: "Historia", subtitle: FB.esc(p.desc), body: '<div class="hist-wrap" style="display:grid;gap:14px"></div>' });
    dr.el.style.width = "560px";
    var wrap = FB.$(".hist-wrap", dr.el);
    function render() {
      if (FB.offline()) { wrap.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("wifi-off", "icon-xl") + '</div><div class="t-section">La historia necesita conexión</div><p>No se guarda en este dispositivo: se lee del servidor.</p><button class="btn" data-a="retry" data-key="R">' + FB.icon("refresh-cw", "icon-s") + "Reintentar</button></div>"; FB.decorate(wrap); FB.$('[data-a="retry"]', wrap).addEventListener("click", function () { FB.busy(this, 1200, "Buscando internet…", function () { FB.toast("Todavía no hay conexión", { icon: "wifi-off" }); }); }); return; }
      var all = historyOf(p).filter(function (x) { return costs || !x.costs; });
      if (!all.length) {
        var u = CAT.inUse(p);
        wrap.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("history", "icon-xl") + '</div><div class="t-section">Todavía no cambió nada</div><p>Existe desde la lista del ' + (u ? CAT.long(u.c.list.date) + (costs ? " de " + FB.esc(CAT.SUP[u.e.sid].name) : "") : "—") + ". Cuando cambie su precio, su stock o sus datos, se ve acá.</p></div>";
        return;
      }
      var any = F.price || F.stock || F.data;
      var rows = all.filter(function (x) { return !any || F[x.k]; });
      var pts = all.filter(function (x) { return x.sale; }).slice().reverse();
      var chart = "";
      if (pts.length) {
        var vals = []; pts.forEach(function (x) { vals.push(x.sale[0], x.sale[1]); });
        var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals); if (mx === mn) mx = mn + 1;
        var W = 500, H = 110, n = pts.length;
        var xy = pts.map(function (x, i) { return [n === 1 ? W / 2 : 10 + i * (W - 20) / (n - 1), H - 12 - (x.sale[1] - mn) / (mx - mn) * (H - 30)]; });
        var path = xy.map(function (c, i) { return (i ? "L" : "M") + c[0].toFixed(1) + " " + c[1].toFixed(1); }).join(" ");
        chart = '<div class="hist-chart"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="t-label">Precio de venta</span><span class="t-detail num">de ' + FB.money(pts[0].sale[0]) + " a " + FB.money(pts[n - 1].sale[1]) + "</span></div>" +
          '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="El precio de venta en el tiempo"><path d="' + path + ' L ' + xy[n - 1][0] + " " + H + " L " + xy[0][0] + " " + H + ' Z" fill="var(--pine-soft)" opacity=".7"/><path d="' + path + '" fill="none" stroke="var(--pine)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
          xy.map(function (c, i) { return '<circle class="pt" data-pt="' + all.indexOf(pts[i]) + '" cx="' + c[0] + '" cy="' + c[1] + '" r="5" fill="#fff" stroke="var(--pine)" stroke-width="2.5"><title>' + CAT.short(pts[i].date) + " · " + FB.money(pts[i].sale[1]) + "</title></circle>"; }).join("") + "</svg>" +
          '<div class="lab"><span>' + CAT.long(pts[0].date) + "</span><span>Tocá un punto para ir a su renglón</span><span>" + CAT.long(pts[n - 1].date) + "</span></div></div>";
      }
      wrap.innerHTML = chart +
        '<div class="chips"><button class="chip' + (F.price ? " is-selected" : "") + '" data-f="price" data-key="P">Precio</button><button class="chip' + (F.stock ? " is-selected" : "") + '" data-f="stock" data-key="S">Stock</button><button class="chip' + (F.data ? " is-selected" : "") + '" data-f="data" data-key="D">Datos</button>' + (any ? '<button class="chip" data-f="none" data-key="T">Todo</button>' : "") + "</div>" +
        '<div class="hist-rows" style="display:grid;gap:2px">' + (rows.length ? rows.map(function (x) {
          var i = all.indexOf(x);
          return '<div class="hist-row" data-row data-i="' + i + '"><div class="when">' + CAT.short(x.date) + "<br>" + x.t + '</div><div><div class="what">' + x.what + '</div><div class="chg"><span class="old">' + x.before + "</span>" + FB.icon("arrow-right", "icon-s") + '<span class="num">' + x.after + "</span></div>" +
            '<div class="why">' + (costs && x.whyCosts ? (x.listSid ? '<a class="link" href="#" data-sup="' + x.listSid + '" data-part="lists">' + x.whyCosts + "</a>" : x.whyCosts) : x.listSid && costs ? '<a class="link" href="#" data-sup="' + x.listSid + '" data-part="lists">' + x.why + "</a>" : x.why) + " · " + x.who + "</div>" +
            (x.from ? '<div class="tag"><span class="pill outline">Viene de «' + x.from + '», que se unió a este</span></div>' : "") + "</div></div>";
        }).join("") : '<div class="t-detail" style="padding:12px">Con estos filtros no hay cambios.</div>') +
        '<div class="t-detail" style="padding:10px 12px;font-size:13px">Se trae de a partes: al bajar, llegan los de antes. Guarda hasta 5 años.</div></div>';
      FB.decorate(wrap);
      FB.$$("[data-f]", wrap).forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.f === "none") F = { price: false, stock: false, data: false }; else F[b.dataset.f] = !F[b.dataset.f]; render(); }); });
      FB.$$(".pt", wrap).forEach(function (c) { c.addEventListener("click", function () { if (F.price === false && (F.stock || F.data)) { F.price = true; render(); } var row = FB.$('.hist-row[data-i="' + c.dataset.pt + '"]', wrap); if (row) { row.scrollIntoView({ block: "center", behavior: "smooth" }); row.classList.remove("is-hit"); void row.offsetWidth; row.classList.add("is-hit"); FB.mark(row, hl); } }); });
      hl = FB.list(FB.$(".hist-rows", wrap), { rows: ".hist-row" });
    }
    var hl; render();
    var off = FB.on(function () { if (!dr.closed) render(); });
    return dr;
  }

  /* ---------------- Armar un combo (10 · R7.2) ---------------- */
  function comboBuilder() {
    if (!canEdit("editProducts")) return;
    var comps = [];
    var body = FB.h('<div style="display:grid;gap:16px">' +
      '<div class="field"><label for="cb-desc">Descripción</label><input id="cb-desc" class="input" placeholder="Por ejemplo: Kit para colgar un cuadro"><div class="error-text" data-e="desc" hidden></div></div>' +
      '<div class="field"><div class="label">Componentes</div><label class="search" for="cb-q"><i class="icon" data-icon="search"></i><input id="cb-q" placeholder="Buscá un producto para sumarlo" autocomplete="off"></label><div class="pick-list"></div><div class="cb-comps"></div><div class="error-text" data-e="comps" hidden></div></div>' +
      '<div style="display:grid;grid-template-columns:200px 1fr;gap:16px;align-items:start"><div class="field"><label for="cb-disc">Descuento del combo</label><div class="input-group"><input id="cb-disc" class="input num" inputmode="decimal" placeholder="0"><span class="affix end">%</span></div><div class="error-text" data-e="disc" hidden></div></div>' +
      '<div class="calc-box cb-prev"></div></div>' +
      '<div class="t-detail" style="margin:0">El sistema le pone un código propio. Su precio se actualiza solo cuando cambia el de un componente. No tiene stock propio: al venderlo baja el de cada componente.</div></div>');
    var d = FB.dialog({ size: "lg", icon: "boxes", title: "Armar un combo", subtitle: "Productos del catálogo que se venden juntos, con un descuento", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok" data-key="A">Armar el combo</button>', focus: "#cb-desc" });
    var q = FB.$("#cb-q", d.el), pick = FB.$(".pick-list", d.el), box = FB.$(".cb-comps", d.el);
    var pl = FB.list(pick, { rows: ".pick-row", input: q, onEnter: function (el) { el.click(); } });
    function search() {
      var v = q.value.trim(); if (!v) { pick.innerHTML = ""; return; }
      var res = CAT.PRODUCTS.filter(function (p) { return p.kind !== "combo" && !p.discontinued && matches(p, v); }).slice(0, 5);
      pick.innerHTML = res.length ? res.map(function (p) { var pr = CAT.price(p).value; return '<div class="pick-row" data-id="' + p.id + '"><span class="t-row">' + FB.esc(p.desc) + '</span><span class="num">' + (pr == null ? '<span class="pill error">sin precio</span>' : FB.money(pr)) + '</span><span class="t-detail">' + FB.esc(p.brand) + " · " + FB.esc(CAT.codeOf(p)) + "</span></div>"; }).join("") : '<div class="t-detail" style="padding:8px 12px">No hay productos con «' + FB.esc(v) + "». Un combo no puede tener otro combo adentro.</div>";
      FB.$$(".pick-row", pick).forEach(function (r) { r.addEventListener("click", function () { var ex = comps.filter(function (c) { return c.pid === r.dataset.id; })[0]; if (ex) ex.qty++; else comps.push({ pid: r.dataset.id, qty: 1 }); q.value = ""; pick.innerHTML = ""; draw(); q.focus(); }); });
      var f = FB.$(".pick-row", pick); if (f) FB.mark(f, pl);
    }
    q.addEventListener("input", search);
    function discVal() { var v = FB.$("#cb-disc", d.el).value.trim().replace(",", "."); if (!v) return 0; var n = Number(v); if (isNaN(n) || n < 0 || n >= 100 || !/^\d+(\.\d{1,2})?$/.test(v)) return null; return n; }
    function draw() {
      box.innerHTML = comps.map(function (c, i) { var p = P(c.pid), pr = CAT.price(p).value; return '<div class="combo-comp"><div style="min-width:0"><div class="t-row" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + FB.esc(p.desc) + '</div><div class="t-detail" style="font-size:13px">' + FB.esc(p.brand) + " · " + (pr == null ? "sin precio" : FB.money(pr) + " c/u") + '</div></div><div class="qty"><button data-i="' + i + '" data-d="-1" aria-label="Uno menos">' + FB.icon("minus", "icon-s") + '</button><input value="' + c.qty + '" data-i="' + i + '" aria-label="Cantidad"><span class="unit">' + p.unit + '</span><button data-i="' + i + '" data-d="1" aria-label="Uno más">' + FB.icon("plus", "icon-s") + '</button></div><span class="num" style="text-align:right;font-weight:700">' + (pr == null ? "—" : FB.money(pr * c.qty)) + '</span><button class="btn btn-plain btn-icon sm" data-rm="' + i + '" aria-label="Sacar">' + FB.icon("x", "icon-s") + "</button></div>"; }).join("");
      FB.$$("[data-d]", box).forEach(function (b) { b.addEventListener("click", function () { var c = comps[+b.dataset.i]; c.qty = Math.max(1, c.qty + +b.dataset.d); draw(); }); });
      FB.$$("input", box).forEach(function (b) { b.addEventListener("change", function () { var n = parseInt(b.value, 10); comps[+b.dataset.i].qty = n > 0 ? n : 1; draw(); }); });
      FB.$$("[data-rm]", box).forEach(function (b) { b.addEventListener("click", function () { comps.splice(+b.dataset.rm, 1); draw(); }); });
      prev();
    }
    function prev() {
      var el = FB.$(".cb-prev", d.el), disc = discVal();
      if (!comps.length) { el.innerHTML = '<div class="t-detail">Sumá los componentes y acá se ve el precio.</div>'; return; }
      var sum = 0, missing = false; comps.forEach(function (c) { var v = CAT.price(P(c.pid)).value; if (v == null) missing = true; else sum += v * c.qty; });
      if (missing) { el.innerHTML = '<div class="notice error inline">' + FB.icon("circle-alert", "icon-s") + "Un componente no tiene precio: el combo queda «sin precio» hasta que lo tenga.</div>"; return; }
      if (disc == null) { el.innerHTML = '<div class="t-detail">El descuento va de 0 a menos de 100, con hasta dos decimales.</div>'; return; }
      var raw = sum * (1 - disc / 100), fin = Math.ceil(raw / CAT.STEP) * CAT.STEP;
      el.innerHTML = '<div class="line"><span>Suma de los componentes</span><span class="num">' + CAT.money2(sum) + '</span></div><div class="line"><span>− ' + CAT.pct(disc) + ' %</span><span class="num">= ' + CAT.money2(raw) + '</span></div><div class="line"><span>Redondeo al paso, para arriba</span><span class="num">+ ' + CAT.money2(fin - raw) + '</span></div><div class="line total"><span>Precio del combo</span><span class="num">' + FB.money(fin) + "</span></div>";
    }
    FB.$("#cb-disc", d.el).addEventListener("input", function () { FB.$('[data-e="disc"]', d.el).hidden = true; prev(); });
    draw();
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () {
      var desc = FB.$("#cb-desc", d.el), bad = false;
      function err(k, t) { var e = FB.$('[data-e="' + k + '"]', d.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + t; e.hidden = false; bad = true; }
      FB.$$(".error-text", d.el).forEach(function (e) { e.hidden = true; });
      if (!desc.value.trim()) err("desc", "Falta la descripción: así lo encuentran al buscar");
      if (!comps.length) err("comps", "Sumá al menos un componente");
      if (discVal() == null) err("disc", "Va un porcentaje de 0 a menos de 100, con hasta dos decimales");
      if (bad) return;
      var np = { id: "combo" + Date.now(), desc: desc.value.trim(), brand: "Combo", kind: "combo", code: "CB-0013", unit: "un.", vat: 21, barcode: "", photo: null, comps: comps, disc: discVal() };
      CAT.PRODUCTS.push(np); CAT.PROD[np.id] = np; S.keep.push(np.id);
      d.close(); renderList(); select(np.id);
      FB.toast("Armaste el combo «" + np.desc + "», código CB-0013", { ok: true });
    });
  }

  /* ---------------- Escanear y el código leído (07 · R7.5, R7.6) ---------------- */
  function byCode(code) { var b = CAT.bare(code); return CAT.PRODUCTS.filter(function (p) { return p.barcode && (CAT.bare(p.barcode) === b || CAT.bare(p.barcode) === "0" + b || "0" + CAT.bare(p.barcode) === b); }); }
  function readCode(code) {
    var input = $("#cat-q"); input.value = code; S.q = code; S.scanMsg = null;
    var all = byCode(code), act = all.filter(function (p) { return !p.discontinued || isShownDiscontinued(p); });
    if (act.length === 1) { renderList(); select(act[0].id); renderScan(); return; }
    if (act.length > 1) { renderList(); renderScan(); FB.toast(act.length + " productos tienen ese código: elegí uno", { icon: "info" }); return; }
    if (all.length) S.scanMsg = { kind: "gone", code: code, p: all[0] }; else S.scanMsg = { kind: "none", code: code };
    renderList(); renderScan();
  }
  function renderScan() {
    var slot = $(".scan-slot"), m = S.scanMsg;
    if (S.assign) { slot.innerHTML = '<div class="assign-banner fade-in">' + FB.icon("scan-barcode", "icon") + '<span class="grow">Elegí a qué producto cargarle el código <span class="num">' + FB.esc(S.assign) + '</span>: buscalo por palabras y tocalo.</span><button class="btn sm btn-plain" data-act="assign-cancel" style="color:inherit">Cancelar <span class="hint">Esc</span></button></div>'; FB.decorate(slot); return; }
    if (!m) { slot.innerHTML = ""; return; }
    if (m.kind === "gone") slot.innerHTML = '<div class="notice urgent fade-in">' + FB.icon("ban", "icon") + '<span class="grow">Lo tiene <b>' + FB.esc(m.p.desc) + "</b>, dado de baja.</span><button class=\"btn sm\" data-open=\"" + m.p.id + '" data-key="G">Ver su ficha</button></div>';
    else slot.innerHTML = '<div class="notice urgent fade-in">' + FB.icon("scan-barcode", "icon") + '<span class="grow">Ningún producto tiene el código <b class="num">' + FB.esc(m.code) + "</b>.</span>" + (canEdit("editProducts") ? '<button class="btn sm" data-act="assign" data-key="G">' + FB.icon("link", "icon-s") + "Cargarlo a un producto</button>" : "") + "</div>";
    FB.decorate(slot);
  }
  function assignTo(p) {
    var code = S.assign; S.assign = null; S.scanMsg = null; renderScan();
    var before = p.barcode, bm = p.barcodeManual;
    select(p.id);
    commit(p, { perm: "editProducts", text: "Le cargaste el código " + code + " a «" + p.desc + "»", apply: function () { p.barcode = code; p.barcodeManual = true; }, undo: function () { p.barcode = before; p.barcodeManual = bm; } });
    $("#cat-q").value = ""; S.q = ""; renderList();
  }

  /* ---------------- Ir al proveedor ---------------- */
  function goSup(sid, part) {
    var id = sid === "own" ? "own-list" : "supplier";
    if ((window.FB_READY || []).indexOf(id) < 0) { FB.go(id); return; }
    location.href = "../" + id + "/index.html?s=" + sid + (part ? "&part=" + part : "");
  }

  /* ---------------- Conectar todo ---------------- */
  var listCtl;
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var input = $("#cat-q");
    $$("[data-perm-btn]").forEach(function (b) { if (!FB.can(b.dataset.permBtn)) b.remove(); });
    if (S.sel && !P(S.sel)) S.sel = null;
    renderList(); renderFicha(); renderScan();
    input.focus();
    listCtl = FB.list($(".plist-body"), { rows: ".prow", input: input, onEnter: function (el) { select(el.dataset.id); var m = $("#m-other") || $("#f-barcode"); if (m) m.focus(); } });
    var prevMark = FB.onMark;
    FB.onMark = function (el, ctx) { if (prevMark) prevMark(el, ctx); if (el && el.classList && el.classList.contains("prow")) select(el.dataset.id); };
    if (S.sel) { var r = $('.prow[data-id="' + S.sel + '"]'); if (r) r.scrollIntoView({ block: "center" }); }

    var tm;
    input.addEventListener("input", function () { clearTimeout(tm); tm = setTimeout(function () { S.q = input.value; S.keep = []; S.scanMsg = null; renderList(); renderScan(); }, 160); });

    // La marca: una caja que sugiere las del catálogo
    var bIn = $("#cat-brand"), sugg = $(".brand-sugg");
    function showBrands() {
      var v = CAT.norm(bIn.value); var list = brands().filter(function (b) { return !v || CAT.norm(b[0]).indexOf(v) === 0; }).slice(0, 7);
      sugg.innerHTML = list.length ? '<div class="menu-list">' + list.map(function (b) { return '<button class="menu-item" data-brand="' + FB.esc(b[0]) + '"><span class="grow">' + FB.esc(b[0]) + '</span><span class="n">' + b[1] + "</span></button>"; }).join("") + "</div>" : '<div class="t-detail" style="padding:8px 10px">Ninguna marca empieza así</div>';
      sugg.classList.add("is-open");
      var f = $(".menu-item", sugg); if (f) FB.mark(f, brandList);
    }
    var brandList = FB.list(sugg, { rows: ".menu-item", input: bIn, when: function () { return sugg.classList.contains("is-open"); }, onEnter: function (el) { setBrand(el.dataset.brand); } });
    function setBrand(b) { S.brand = b || ""; S.keep = []; bIn.value = S.brand; $(".brand-box").classList.toggle("is-set", !!S.brand); $('[data-act="brand-clear"]').hidden = !S.brand; sugg.classList.remove("is-open"); renderList(); if (b) input.focus(); }
    bIn.addEventListener("focus", showBrands); bIn.addEventListener("input", showBrands);
    bIn.addEventListener("blur", function () { setTimeout(function () { sugg.classList.remove("is-open"); if (!S.brand) bIn.value = ""; else bIn.value = S.brand; }, 150); });
    sugg.addEventListener("mousedown", function (e) { var b = e.target.closest("[data-brand]"); if (b) { e.preventDefault(); setBrand(b.dataset.brand); } });

    FB.onKey = function (e) {
      if (S.lb && e.key === "Escape") { S.lb(); return true; }
      if (e.key === "F1") { if (S.sel) { S.calcOpen = !S.calcOpen; renderFicha(); } return true; }
      if (FB.top()) return false;
      var ae = document.activeElement;
      if (e.key === "Escape" && S.req) { closeRequest(); return true; }
      if (e.key === "Escape" && S.assign) { S.assign = null; renderScan(); return true; }
      if (e.key === "/" && !(ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA"))) { input.focus(); input.select(); return true; }
      if (ae === bIn && e.key === "Escape") { setBrand(""); input.focus(); return true; }
      if (ae === input && e.key === "Escape") { if (input.value) { input.value = ""; S.q = ""; S.scanMsg = null; S.keep = []; renderList(); renderScan(); } return true; }
      if (ae === input && e.key === "Enter") {
        var m = FB.marked(); if (m && !document.body.classList.contains("mouse-mode") && m.classList.contains("prow")) { return false; }
        var v = input.value.trim(); if (/^[0-9]{8,14}$/.test(v)) { readCode(v); return true; }
        var rows = visible(); if (rows.length === 1) { select(rows[0].id); return true; }
        return true;
      }
      if (ae && ae.id === "m-other" && e.key === "Escape") { input.focus(); return true; }
      if (ae && ae.id === "f-barcode" && e.key === "Escape") { ae.value = P(S.sel).barcode || ""; S.bcErr = null; input.focus(); return true; }
      if (ae && ae.closest && ae.closest("[data-seg]") && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        var bs = $$("button", ae.closest("[data-seg]")), i = bs.indexOf(ae); var nx = bs[Math.max(0, Math.min(bs.length - 1, i + (e.key === "ArrowRight" ? 1 : -1)))]; nx.focus(); return true;
      }
      return false;
    };

    // Teclas y toques
    document.addEventListener("keydown", function (e) {
      var t = e.target;
      if (t.id === "m-other" && e.key === "Enter") {
        e.preventDefault(); var v = t.value.trim(); var p = P(S.sel);
        if (!/^\d+$/.test(v) || +v < 1 || +v > 10000) { S.mErr = "Un número entero de 1 a 10.000"; renderFicha(); var mi = $("#m-other"); mi.value = v; mi.focus(); mi.select(); return; }
        setMargin(p, +v); var m2 = $("#m-other"); if (m2) m2.focus();
      }
      if (t.id === "f-barcode" && e.key === "Enter") { e.preventDefault(); setBarcode(P(S.sel), t.value); var bi = $("#f-barcode"); if (bi && !S.bcErr) input.focus(); }
      if ((t.id === "f-min" || t.id === "f-box") && e.key === "Enter") { e.preventDefault(); t.blur(); }
      if (t.classList && t.classList.contains("f-photo") && e.key === "Enter") { e.preventDefault(); if (canEdit("editProducts")) $("#photo-file").click(); }
    }, true);
    document.addEventListener("focusout", function (e) {
      var t = e.target, p = S.sel && P(S.sel); if (!p) return;
      if (t.id === "f-min") setNumberField(p, "min", t.value);
      if (t.id === "f-box") setNumberField(p, "boxOf", t.value);
    });
    document.addEventListener("change", function (e) {
      if (e.target.id === "f-sector") setSector(P(S.sel), e.target.value);
      if (e.target.id === "photo-file" && e.target.files[0]) { useFile(e.target.files[0]); e.target.value = ""; }
    });
    document.addEventListener("click", function (e) {
      var row = e.target.closest(".prow"); if (row && !e.target.closest("a,button")) {
        if (S.assign) { assignTo(P(row.dataset.id)); return; }
        select(row.dataset.id); FB.mark(row, listCtl); document.body.classList.add("mouse-mode"); return;
      }
      var op = e.target.closest("[data-open]"); if (op) { e.preventDefault(); var id = op.dataset.open; if (P(id).discontinued && !isShownDiscontinued(P(id)) && !S.discontinued) { S.discontinued = true; } S.scanMsg = null; renderScan(); S.keep.push(id); renderList(); select(id); return; }
      var sl = e.target.closest("[data-sup]"); if (sl) { e.preventDefault(); goSup(sl.dataset.sup, sl.dataset.part); return; }
      var seg = e.target.closest("[data-seg] button"); if (seg) { var p0 = P(S.sel), w = seg.closest("[data-seg]").dataset.seg, v = seg.dataset.v; if (w === "unit" && v !== p0.unit) setUnit(p0, v); if (w === "vat" && +v !== p0.vat) setVat(p0, +v); var again = $('[data-seg="' + w + '"] [data-v="' + v + '"]'); if (again) again.focus(); return; }
      var f = e.target.closest("[data-filter]"); if (f) {
        var k = f.dataset.filter; S[k] = !S[k];
        if (k === "noPrice" && S.noPrice) S.discontinued = false; if (k === "discontinued" && S.discontinued) S.noPrice = false; // no van juntos
        S.keep = []; renderList(); return;
      }
      var b = e.target.closest("[data-act]"); if (!b || b.closest(".dialog,.drawer")) return;
      var p = S.sel && P(S.sel);
      switch (b.dataset.act) {
        case "scan":
          if (document.activeElement && document.activeElement.id === "f-barcode" && p) { FB.scanner({ onCode: function (code) { setBarcode(p, code); } }); break; }
          FB.scanner({ onCode: readCode }); break;
        case "bc-scan": FB.scanner({ onCode: function (code) { setBarcode(p, code); } }); break;
        case "bc-drop": setBarcode(p, ""); break;
        case "brand-clear": e.preventDefault(); setBrand(""); break;
        case "clear-filters": S.brand = ""; S.noPrice = S.discontinued = S.noPhoto = false; setBrand(""); break;
        case "margin": setMargin(p, +b.dataset.m); break;
        case "margin-drop": setMargin(p, null); break;
        case "calc": S.calcOpen = !S.calcOpen; renderFicha(); break;
        case "explain-cost": var en = p.s.filter(function (x) { return x.sid === b.dataset.sid; })[0]; var c = CAT.costOf(p, en); FB.explain(b, { title: "El costo de " + CAT.SUP[en.sid].name, lines: c.lines, total: ["Costo", CAT.money2(c.value)], note: "Lista del " + CAT.long(c.list.date) + " · " + en.code + ". El costo no se redondea.", alignRight: true }); break;
        case "use-sup": setInUse(p, b.dataset.sid); break;
        case "cheapest": setInUse(p, null); break;
        case "sup-focus": var first = $("[data-sup-row]"); if (first) FB.mark(first, supList); break;
        case "seg-focus": var sb = $('[data-seg="' + b.dataset.segName + '"] .is-selected'); if (sb) sb.focus(); break;
        case "unmerge":
          var sid = b.dataset.sid;
          if (e.detail === 0) { var mk = FB.marked(); if (mk && mk.dataset && mk.dataset.supRow !== undefined) sid = mk.dataset.sid; }
          unmerge(p, sid); break;
        case "merge": if (window.FB.openMerge) window.FB.openMerge({ a: p.id, onDone: function (id) { S.keep.push(id); renderList(); select(id, { force: true }); } }); break;
        case "history": openHistory(p); break;
        case "history-stock": openHistory(p, "stock"); break;
        case "adj-have": stockAdjust(p, "have"); break;
        case "adj-take": stockAdjust(p, "take"); break;
        case "photo-open": lightbox(p); break;
        case "photo-focus": var pk = $('[data-act="photo-pick"]'); if (pk) pk.focus(); break;
        case "photo-pick": $("#photo-file").click(); break;
        case "photo-remove": removePhoto(p); break;
        case "photo-phone": requestPhoto(p); break;
        case "req-cancel": closeRequest(); break;
        case "req-link": closeRequest(); FB.toast("En la maqueta, vincular abre el código del capítulo 03", { icon: "info" }); break;
        case "req-resume": S.req.phase = "waiting"; renderStrip(); runRequest(); break;
        case "req-retry": S.req.phase = "waiting"; phoneMode = "ok"; renderStrip(); runRequest(); break;
        case "alert-x": S.alert = null; renderFicha(); break;
        case "assign": S.assign = S.scanMsg.code; S.scanMsg = null; input.value = ""; S.q = ""; renderList(); renderScan(); input.focus(); break;
        case "assign-cancel": S.assign = null; renderScan(); break;
        case "combo-new": comboBuilder(); break;
      }
    });
    // Arrastrar o pegar una foto (R8.3, R8.11)
    var fi = $(".ficha");
    fi.addEventListener("dragover", function (e) { if (!S.sel || !canEdit("editProducts") || S.uploading) return; e.preventDefault(); fi.classList.add("is-drop"); });
    fi.addEventListener("dragleave", function (e) { if (!fi.contains(e.relatedTarget)) fi.classList.remove("is-drop"); });
    fi.addEventListener("drop", function (e) { e.preventDefault(); fi.classList.remove("is-drop"); var f = e.dataTransfer.files[0]; if (f) useFile(f); });
    document.addEventListener("paste", function (e) {
      if (!S.sel || !canEdit("editProducts")) return;
      var items = (e.clipboardData && e.clipboardData.files) || []; if (!items.length) return; // un texto se pega como siempre
      e.preventDefault(); useFile(items[0]);
    });

    FB.addState({ id: "save", label: "Al guardar un cambio", value: saveMode, options: [["ok", "Se guarda bien"], ["other", "Otra persona lo cambió recién"], ["applying", "Se está aplicando una lista"], ["fail", "No se pudo guardar"], ["lost", "Te quitaron el permiso"]],
      onChange: function (v) { saveMode = v; FB.toast("El próximo cambio: " + { ok: "se guarda", other: "otra persona lo cambió recién", applying: "se está aplicando una lista", fail: "no se pudo guardar", lost: "te quitaron el permiso" }[v], { icon: "info" }); } });
    FB.addState({ id: "phone", label: "La foto del celular", value: phoneMode, options: [["ok", "Llega bien"], ["lost", "No llega: se corta en el camino"], ["paused", "El espejo está en pausa"]], onChange: function (v) { phoneMode = v; } });
    FB.addState({ id: "pick", label: "La ficha", value: S.sel || "none", options: [["none", "Ninguno elegido"], ["plugs", "Unido, con 3 proveedores"], ["paint", "En oferta, con apartados"], ["drill", "Costo en dólares"], ["holesaw", "Dado de baja con stock"], ["tape", "Sin contar"], ["teflon", "Sin precio"], ["kit", "Un combo"], ["key", "Un servicio"], ["wrench2", "Nuevo: sin historia"]],
      onChange: function (v) { var u = new URL(location.href); if (v === "none") u.searchParams.delete("p"); else u.searchParams.set("p", v); location.href = u.toString(); } });
    FB.addState({ id: "rate", label: "La cotización del dólar", value: CAT.RATE ? "set" : "none", options: [["set", "Cargada: $ 1.180,00"], ["none", "Sin cargar"]], onChange: function (v) { var u = new URL(location.href); if (v === "none") u.searchParams.set("rate", "none"); else u.searchParams.delete("rate"); location.href = u.toString(); } });
    FB.on(function () { renderList(); renderFicha(); });
    // Viene de «Es el mismo» en Duplicados: se unió y se abre la ficha del unido, con «Deshacer» (R12.11)
    var mergedId = Q.get("merged");
    if (mergedId && CAT.PROD[mergedId] && S.sel && CAT.PROD[S.sel]) setTimeout(function () {
      FB.mergeApply(S.sel, mergedId, { onDone: function (id) { if (S.keep.indexOf(id) < 0) S.keep.push(id); renderList(); select(id, { force: true }); },
        undoText: "Quedaron separados: la sugerencia vuelve a Duplicados", undoAction: { label: "Ir a Duplicados", fn: function () { location.href = "../duplicates/index.html"; } } });
      history.replaceState(null, "", location.pathname + "?p=" + S.sel);
    }, 0);
    window.FB.openStockAdjust = function (pid, mode, onDone) { stockAdjust(P(pid), mode, onDone); };
  });
})();
