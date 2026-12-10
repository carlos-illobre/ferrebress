/* El conteo (16 · pantalla 4, R4). Contar un sector a ciegas: no se ve el stock de nada. Arriba el buscador,
   «Escanear», «Contar escaneando» y «Encontrado sin producto»; la lista del sector, primero lo que falta.
   Estados: ?sector=san (el abierto de la maqueta) · ?new=1 (recién empezado) · ?count=empty (sector sin
   productos) · ?lost=1 (volvió la conexión y el conteo ya se había cerrado, R8.5). Sin conexión: panel «Conexión». */
(function () {
  "use strict";
  var D = window.DEPOT;
  var sec = D.sector(D.q.get("sector") || "san") || D.sector("san");
  var fresh = D.q.get("new") === "1" || sec.id !== "san";
  var emptySec = D.q.get("count") === "empty";
  var ME = "lf";
  var ITEMS = emptySec ? [] : (sec.id === "san" ? D.san : D.products.filter(function (p) { return p.sector === sec.id; }).map(function (p) { return { id: p.id, desc: p.desc, brand: p.brand, code: p.code, unit: p.unit, abc: p.abc, photo: p.photo }; }))
    .map(function (p) { var x = Object.assign({}, p); if (fresh) { x.counted = null; x.who = null; x.when = null; x.pending = false; } return x; });
  ITEMS.sort(function (a, b) { return a.desc.localeCompare(b.desc, "es"); });
  var FOUND = fresh ? [] : [{ desc: "Llave de paso 1\" sin marca, sin código", qty: 2, who: "ag" }];
  /* Productos de otros sectores que se pueden encontrar en el estante (R3.2, R4.12) */
  var ELSEWHERE = { tape: { from: "med" }, pva: { from: "pin", counted: 3, who: "mp" }, gloves: { from: "mos" } };
  document.body.dataset.title = sec.name;

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<span data-head style="display:contents"></span>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="cn"><div data-copy></div><div class="cn-top" data-top></div><div class="cn-entry" data-entry></div><div class="cn-list" data-list></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$, listCtx, S = { text: "", pick: null, offer: D.q.get("offer") ? "0779123400019" : null };
  function can() { return D.can("countStock"); }
  function off() { return FB.offline(); }
  function done() { return ITEMS.filter(function (p) { return p.counted != null; }).length; }
  function fmt(n, unit) { return FB.qty(n, unit); }
  function counters() { var w = {}; ITEMS.forEach(function (p) { if (p.who) w[p.who] = 1; }); w[ME] = 1; return Object.keys(w).map(function (k) { return D.person(k).short + (k === ME ? " (vos)" : ""); }); }

  function renderHead() {
    var h = $("[data-head]"), o = off();
    // 16 · pantalla 4, teclado: «Descartar» el conteo va en «Otras cosas» de la pantalla (el «…» de la cabecera)
    // 16 · R4.8: «Encontrado sin producto» también en «Otras cosas», para lo que no tiene código
    h.innerHTML = (can() ? '<button hidden data-dots-item data-dots-label="Encontrado sin producto" class="btn sm btn-plain" data-act="found-any"><i class="icon-s" data-icon="circle-help"></i>Encontrado sin producto</button>' : "") +
      (can() ? '<button hidden data-dots-item data-dots-label="Descartar el conteo" class="btn sm btn-plain' + (o ? " is-disabled" : "") + '" data-act="discard"' + (o ? ' title="Necesita conexión"' : "") + '><i class="icon-s" data-icon="trash-2"></i>Descartar</button>' : "") +
      (D.can("adjustStock") ? '<button class="btn sm btn-dark' + (o ? " is-disabled" : "") + '" data-act="review" data-key="R"><i class="icon-s" data-icon="list-checks"></i>Revisar y cerrar</button>' : "");
    FB.decorate(h); FB.refreshDots();
    var b;
    if ((b = $('[data-act="review"]', h))) b.addEventListener("click", function () { if (off()) { FB.toast("«Revisar y cerrar» necesita conexión", { icon: "wifi-off" }); return; } D.goWith("count-review", "sector=" + sec.id); });
    if ((b = $('[data-act="discard"]', h))) b.addEventListener("click", discard);
    if ((b = $('[data-act="found-any"]', h))) b.addEventListener("click", function () { found(null); });
  }
  function progHtml() {
    var n = done(), all = ITEMS.length;
    return '<div class="cn-prog-txt"><b class="num">' + n + " de " + all + "</b> contados" + (FOUND.length ? ' · <span class="quieter">' + FOUND.length + " encontrado sin producto</span>" : "") + '</div><div class="ct-prog"><span style="transform:scaleX(' + (all ? n / all : 0).toFixed(3) + ')"></span></div><div class="t-detail cn-who">' + FB.icon("users", "icon-s") + " Contando: " + counters().join(", ") + "</div>";
  }
  function renderTop() {
    var t = $("[data-top]");
    t.innerHTML = '<div class="cn-prog-row" data-prog>' + progHtml() + "</div>" +
      (off() ? '<div class="notice">' + FB.icon("wifi-off", "icon") + '<div class="grow">Sin conexión: seguís contando</div><button class="help-q" data-help="Cada renglón queda «pendiente» hasta que se manda. «Revisar y cerrar» y «Descartar» necesitan conexión." data-help-title="Sin conexión">?</button></div>' : "") +
      (D.q.get("lost") ? '<div class="notice error">' + FB.icon("circle-alert", "icon") + '<div class="grow"><b>Se perdieron 3 renglones contados sin conexión:</b> mientras no había internet, Lucía Ferreyra cerró este conteo a las 10:48. Lo que contaste después no entró. Si hace falta, empezá otro conteo.</div></div>' : "") +
      (can() ? '<div class="cn-bar"><label class="search lg" for="cn-q"><i class="icon" data-icon="search"></i><input id="cn-q" placeholder="Buscá lo que vas a contar" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓ · Enter</span></label>' +
        '<button class="btn btn-dark cn-scan" data-act="scan" data-key="E">' + FB.icon("scan-barcode", "icon") + 'Escanear</button><button class="btn cn-scan" data-act="burst" data-key="K">' + FB.icon("zap", "icon") + 'Contar escaneando</button></div>' +
        // 16 · R4.6: al leer un código que no es de ningún producto, se ofrece con letra; sin código, está en «Otras cosas» (R4.8)
        (S.offer ? '<div class="notice cn-offer fade-in">' + FB.icon("scan-barcode", "icon") + '<div class="grow">El código <b class="num">' + S.offer + '</b> no es de ningún producto</div><button class="btn sm btn-dark" data-act="found" data-key="N">' + FB.icon("plus", "icon-s") + 'Encontrado sin producto</button><button class="btn sm btn-plain" data-act="nooffer">Ahora no</button></div>' : "") : "");
    FB.decorate(t);
    var b, q = $("#cn-q", t);
    if (q) {
      q.value = S.text;
      q.addEventListener("input", function () { S.text = q.value; renderList(); var f = $("[data-list] [data-row]"); if (f && S.text) FB.mark(f, listCtx); });
      q.addEventListener("keydown", function (e) { if (e.key === "Escape" && q.value) { e.preventDefault(); e.stopPropagation(); q.value = ""; S.text = ""; renderList(); } }, true);
    }
    if ((b = $('[data-act="scan"]', t))) b.addEventListener("click", function () { FB.scanner({ onCode: function (code) {
      // en la maqueta, un código que empieza con 0 no es de ningún producto
      if (/^0/.test(code)) { S.offer = code; setTimeout(function () { renderTop(); }, 60); return null; }
      var p = ITEMS.filter(function (x) { return x.counted == null; })[0] || ITEMS[0]; setTimeout(function () { pick(p.id); }, 50); return p.desc; } }); });
    if ((b = $('[data-act="nooffer"]', t))) b.addEventListener("click", function () { S.offer = null; renderTop(); var qq = $("#cn-q"); if (qq) qq.focus(); });
    if ((b = $('[data-act="burst"]', t))) b.addEventListener("click", burst);
    if ((b = $('[data-act="found"]', t))) b.addEventListener("click", function () { var c = S.offer; S.offer = null; renderTop(); found(c); });
  }
  function matches(p) { return !S.text || D.matches(p, S.text); }
  function rowHtml(p) {
    return '<div class="cn-row' + (p.counted != null ? " is-done" : "") + (p.fresh ? " flash-ok" : "") + '" data-row data-pid="' + p.id + '" tabindex="-1">' + D.thumb(p) +
      '<div class="cn-name"><div class="t-row">' + FB.esc(p.desc) + '</div><div class="quieter">' + FB.esc((p.brand ? p.brand + " · " : "") + p.code) + "</div></div>" +
      (p.counted != null ? '<div class="cn-count"><span class="num">' + fmt(p.counted, p.unit) + '</span><span class="quieter">' + D.person(p.who).short + " · " + p.when + "</span>" + (p.pending ? '<span class="pill urgent">' + FB.icon("hourglass", "icon-s") + "pendiente</span>" : "") + "</div>" +
        (can() ? '<button class="btn btn-plain btn-icon sm" data-fix="' + p.id + '" aria-label="Corregir">' + FB.icon("pencil", "icon-s") + '</button><button class="btn btn-plain btn-icon sm" data-rm="' + p.id + '" aria-label="Quitar">' + FB.icon("x", "icon-s") + "</button>" : "")
        : (can() ? '<span class="btn sm btn-soft cn-go">Contar</span>' : "")) + "</div>";
  }
  function renderList() {
    var l = $("[data-list]");
    if (!ITEMS.length) {
      l.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("scan-barcode", "icon-xl") + '</div><div class="t-section">Este sector no tiene productos todavía <button class="help-q" data-help="Empezá escaneando o buscando lo que hay en el estante: lo que cuentes queda en ' + sec.name + '." aria-label="Por qué está vacía">?</button></div></div>' + foundHtml();
      wireList(l); return;
    }
    var todo = ITEMS.filter(function (p) { return p.counted == null && matches(p); }), doneL = ITEMS.filter(function (p) { return p.counted != null && matches(p); });
    var other = S.text ? Object.keys(ELSEWHERE).map(D.prod).filter(function (p) { return D.matches(p, S.text); }) : [];
    l.innerHTML = (todo.length ? '<div class="cn-group"><div class="cn-group-head"><span class="t-section">Falta contar</span><span class="count">' + todo.length + "</span></div>" + todo.map(rowHtml).join("") + "</div>" : "") +
      (other.length ? '<div class="cn-group"><div class="cn-group-head"><span class="t-section">De otro sector</span><button class="help-q" data-help="Si está en este estante, se pasa acá al contarlo.">?</button></div>' + other.map(function (p) { var e = ELSEWHERE[p.id]; return '<div class="cn-row" data-row data-other="' + p.id + '" tabindex="-1">' + D.thumb(p) + '<div class="cn-name"><div class="t-row">' + FB.esc(p.desc) + '</div><div class="t-detail">' + FB.esc(p.code) + '</div></div><div class="cn-count"><span class="pill outline">' + FB.icon("pin", "icon-s") + D.sector(e.from).name + "</span></div></div>"; }).join("") + "</div>" : "") +
      (doneL.length ? '<div class="cn-group"><div class="cn-group-head"><span class="t-section">Contados</span><span class="count pine">' + doneL.length + "</span></div>" + doneL.map(rowHtml).join("") + "</div>" : "") +
      (!todo.length && !doneL.length && !other.length ? '<div class="empty" style="padding:24px"><div class="t-section">Ningún producto con «' + FB.esc(S.text) + '» <button class="help-q" data-help="Escanealo: si su código no es de ningún producto, se anota como «Encontrado sin producto»." aria-label="Por qué está vacía">?</button></div></div>' : "") + foundHtml();
    ITEMS.forEach(function (p) { delete p.fresh; });
    wireList(l);
  }
  function foundHtml() {
    return FOUND.length ? '<div class="cn-group"><div class="cn-group-head"><span class="t-section">Encontrado sin producto</span><button class="help-q" data-help="Al cerrar el conteo va a las anomalías.">?</button></div>' + FOUND.map(function (f, i) { return '<div class="cn-row"><span class="thumb">' + FB.icon("circle-help", "icon") + '</span><div class="cn-name"><div class="t-row">' + FB.esc(f.desc) + '</div></div><div class="cn-count"><span class="num">' + fmt(f.qty, "un.") + '</span><span class="t-detail">' + D.person(f.who).short + "</span></div>" + (can() ? '<button class="btn btn-plain btn-icon sm" data-rmf="' + i + '" aria-label="Quitar">' + FB.icon("x", "icon-s") + "</button>" : "") + "</div>"; }).join("") + "</div>" : "";
  }
  function wireList(l) {
    FB.decorate(l);
    $$("[data-pid]", l).forEach(function (r) { r.addEventListener("click", function (e) { if (e.target.closest("[data-fix],[data-rm]")) return; pick(r.dataset.pid); }); });
    $$("[data-other]", l).forEach(function (r) { r.addEventListener("click", function () { other(r.dataset.other); }); });
    $$("[data-fix]", l).forEach(function (b) { b.addEventListener("click", function () { pick(b.dataset.fix, true); }); });
    $$("[data-rm]", l).forEach(function (b) { b.addEventListener("click", function () { var p = ITEMS.filter(function (x) { return x.id === b.dataset.rm; })[0], prev = { c: p.counted, w: p.who, t: p.when }; p.counted = null; p.who = null; p.when = null; render(); FB.toast("Quitaste el renglón: " + p.desc.split(" ").slice(0, 3).join(" ") + " vuelve a «Falta contar»", { ok: true, undo: function () { p.counted = prev.c; p.who = prev.w; p.when = prev.t; render(); } }); }); });
    $$("[data-rmf]", l).forEach(function (b) { b.addEventListener("click", function () { var i = +b.dataset.rmf, f = FOUND.splice(i, 1)[0]; render(); FB.toast("Quitaste lo encontrado", { ok: true, undo: function () { FOUND.splice(i, 0, f); render(); } }); }); });
  }

  /* ---------------- Un renglón: elegir, escribir la cantidad, confirmar ---------------- */
  function pick(pid, fix) {
    if (!can()) return;
    var p = ITEMS.filter(function (x) { return x.id === pid; })[0]; if (!p) return;
    S.pick = { p: p, fix: !!fix }; renderEntry();
    var i = $("#cn-n"); if (i) { i.focus(); i.select(); }
  }
  function renderEntry() {
    var e = $("[data-entry]");
    if (!S.pick) { e.innerHTML = ""; e.classList.remove("is-open"); return; }
    var p = S.pick.p, had = p.counted != null && !S.pick.fix;
    e.classList.add("is-open");
    e.innerHTML = '<div class="card cn-card"><div class="card-body">' + D.thumb(p, "lg") + '<div class="cn-name"><div class="t-section">' + FB.esc(p.desc) + '</div><div class="t-detail">' + FB.esc((p.brand ? p.brand + " · " : "") + p.code) + "</div>" +
      (had ? '<div class="cn-had">' + FB.icon("info", "icon-s") + (p.who === ME ? " Ya contaste " : " " + D.person(p.who).name + " ya contó ") + "<b>" + fmt(p.counted, p.unit) + "</b> Elegí si lo que contás ahora se suma o lo reemplaza.</div>" : S.pick.fix ? '<div class="cn-had">' + FB.icon("pencil", "icon-s") + " Corregís lo contado: " + fmt(p.counted, p.unit) + "</div>" : "") + "</div>" +
      '<div class="cn-qty"><label class="t-label" for="cn-n">Cuántos hay</label><div class="input-group lg"><input id="cn-n" class="input num" inputmode="decimal" placeholder="0" autocomplete="off"><span class="affix end">' + p.unit + '</span></div><div class="error-text" data-err hidden></div></div>' +
      '<div class="cn-acts">' + (had ? '<button class="btn btn-primary" data-act="add" data-key="S">Sumar</button><button class="btn" data-act="rep" data-key="M">Reemplazar</button>' : '<button class="btn btn-primary" data-act="ok">' + FB.icon("check", "icon-s") + 'Listo <span class="hint">Enter</span></button>') + '<button class="btn btn-plain" data-act="x">Cancelar <span class="hint">Esc</span></button></div></div></div>';
    FB.decorate(e);
    var i = $("#cn-n", e), err = $("[data-err]", e);
    function go(mode) {
      var r = D.parseQty(i.value, p.unit);
      if (r.error) { err.innerHTML = FB.icon("circle-alert", "icon-s") + r.error; err.hidden = false; i.closest(".input-group").classList.add("is-invalid"); i.focus(); return; }
      var prev = { c: p.counted, w: p.who, t: p.when, pe: p.pending }, val = mode === "add" ? Math.round(((p.counted || 0) + r.value) * 100) / 100 : r.value;
      p.counted = val; p.who = ME; p.when = "11:" + (34 + done() % 20); p.pending = off(); p.fresh = true; S.pick = null; S.text = "";
      render(); var q = $("#cn-q"); if (q) q.focus();
      FB.toast((mode === "add" ? "Sumaste: " : "") + p.desc.split(" ").slice(0, 3).join(" ") + " · " + fmt(val, p.unit) + (off() ? " · pendiente" : ""), { ok: true, undo: function () { p.counted = prev.c; p.who = prev.w; p.when = prev.t; p.pending = prev.pe; render(); } });
    }
    i.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") { ev.preventDefault(); ev.stopPropagation(); if (!had) go("rep"); else err.hidden = true, (err.innerHTML = FB.icon("info", "icon-s") + "Elegí «Sumar» (Alt S) o «Reemplazar» (Alt M)."), (err.hidden = false); }
      if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); S.pick = null; renderEntry(); var q = $("#cn-q"); if (q) q.focus(); }
    });
    i.addEventListener("input", function () { err.hidden = true; i.closest(".input-group").classList.remove("is-invalid"); });
    var b;
    if ((b = $('[data-act="ok"]', e))) b.addEventListener("click", function () { go("rep"); });
    if ((b = $('[data-act="add"]', e))) b.addEventListener("click", function () { go("add"); });
    if ((b = $('[data-act="rep"]', e))) b.addEventListener("click", function () { go("rep"); });
    $('[data-act="x"]', e).addEventListener("click", function () { S.pick = null; renderEntry(); });
  }
  function other(pid) {
    var p = D.prod(pid), e = ELSEWHERE[pid], from = D.sector(e.from);
    var d = FB.dialog({ size: "", icon: "pin", tone: e.counted ? "urgent" : "", title: "No es de " + sec.name, subtitle: p.desc,
      body: '<p class="t-body" style="margin:0">Está en <b>' + from.name + "</b>" + (e.counted ? ", y ya se contó ahí. Si lo pasás acá, queda solo en este conteo, con lo que cuentes acá, y su renglón sale del de " + from.name + "." : ". Si lo pasás acá, queda en " + sec.name + " y lo contás en este conteo.") + "</p>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok" data-key="P">Pasarlo acá</button>' });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      d.close("ok"); delete ELSEWHERE[pid];
      ITEMS.push({ id: p.id, desc: p.desc, brand: p.brand, code: p.code, unit: p.unit, abc: p.abc, photo: p.photo, counted: null });
      ITEMS.sort(function (a, b) { return a.desc.localeCompare(b.desc, "es"); }); S.text = ""; render();
      FB.toast("Ahora está en " + sec.name, { ok: true }); pick(p.id);
    });
  }
  function found(code) {
    var body = FB.h('<div style="display:grid;gap:12px">' + (code ? '<div class="notice">' + FB.icon("scan-barcode", "icon") + '<div class="grow">El código <b class="num">' + code + "</b> no es de ningún producto.</div></div>" : '<p class="t-detail" style="margin:0">Lo que está en el estante y no está en el catálogo, aunque no tenga código.</p>') +
      '<div class="field"><label for="fd-d">Qué es</label><input id="fd-d" class="input" placeholder="Por ejemplo: llave de paso 1&quot; sin marca"><div class="error-text" data-e1 hidden></div></div><div class="field"><label for="fd-q">Cuántos hay</label><input id="fd-q" class="input num" style="max-width:140px" inputmode="decimal" placeholder="0"><div class="error-text" data-e2 hidden></div></div><div class="t-detail">No suma stock. Al cerrar el conteo va a las anomalías, para darlo de alta o resolverlo.</div></div>');
    var d = FB.dialog({ size: "sm", icon: "circle-help", title: "Encontrado sin producto", subtitle: sec.name, body: body, focus: "#fd-d", foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok">Anotarlo</button>' });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var de = $("#fd-d", d.el).value.trim(), r = D.parseQty($("#fd-q", d.el).value, "un.", { positive: true }), e1 = $("[data-e1]", d.el), e2 = $("[data-e2]", d.el), bad = false;
      e1.hidden = e2.hidden = true;
      if (!de) { e1.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí qué es: la descripción es obligatoria."; e1.hidden = false; bad = true; }
      if (r.error) { e2.innerHTML = FB.icon("circle-alert", "icon-s") + r.error; e2.hidden = false; bad = true; }
      if (bad) return;
      FOUND.push({ desc: de, qty: r.value, who: ME }); d.close("ok"); render(); FB.toast("Anotaste «" + de + "»", { ok: true });
    });
  }
  function burst() {
    var todo = ITEMS.slice(0, 6), reads = 0, last = null, counts = {};
    var body = FB.h('<div class="cn-burst"><div class="cn-cam"><span class="cn-cam-line"></span><span class="t-detail" style="color:#fff">Cámara del celular vinculado · lee de corrido</span></div><div class="cn-burst-last" data-last><span class="t-detail">Apuntá al código: cada lectura suma 1.</span></div><div class="cn-burst-list" data-reads></div></div>');
    var d = FB.dialog({ size: "", icon: "zap", title: "Contar escaneando", subtitle: sec.name + " · cada lectura suma 1", body: body,
      foot: '<button class="btn" data-act="read" data-key="L">' + FB.icon("scan-barcode", "icon-s") + 'Simular una lectura</button><button class="btn btn-plain" data-act="unknown">Leer un código desconocido</button><span class="spacer"></span><button class="btn btn-primary" data-close>Terminar <span class="hint">Esc</span></button>' });
    $('[data-act="read"]', d.el).addEventListener("click", function () {
      reads++; var p = todo[reads % 3 === 0 ? 1 : 0]; counts[p.id] = (counts[p.id] || (p.counted || 0)) + 1; p.counted = counts[p.id]; p.who = ME; p.when = "11:40"; p.pending = off();
      $("[data-last]", d.el).innerHTML = '<span class="cn-beep">' + FB.icon("check", "icon") + '</span><span style="flex:1"><span class="t-row" style="display:block">' + FB.esc(p.desc) + '</span><span class="t-detail">+1 · lleva <b class="num">' + fmt(p.counted, p.unit) + "</b></span></span>";
      $("[data-reads]", d.el).innerHTML = Object.keys(counts).map(function (k) { var x = ITEMS.filter(function (i) { return i.id === k; })[0]; return '<div class="cn-read"><span>' + FB.esc(x.desc) + '</span><b class="num">' + fmt(x.counted, x.unit) + "</b></div>"; }).join("");
    });
    $('[data-act="unknown"]', d.el).addEventListener("click", function () { d.close(); found("7790001234561"); });
    var obs = setInterval(function () { if (!document.contains(d.el)) { clearInterval(obs); render(); } }, 300);
  }
  function discard() {
    if (off()) { FB.toast("Descartar necesita conexión", { icon: "wifi-off" }); return; }
    var n = done() + FOUND.length;
    var d = FB.dialog({ size: "sm", icon: "trash-2", tone: "error", title: "Descartar el conteo", subtitle: sec.name, body: '<p class="t-body" style="margin:0">No cambia ningún stock y lo contado se pierde. Los productos que se pasaron a ' + sec.name + " quedan en este sector.</p>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-act="ok" data-key="D">' + FB.icon("trash-2", "icon-s") + "Descartar el conteo con sus " + n + " renglones</button>" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () { d.close("ok"); FB.toast("Descartaste el conteo de " + sec.name, { ok: true }); setTimeout(function () { D.goWith("counts"); }, 800); });
  }
  function render() { renderHead(); var pg = $("[data-prog]"); if (pg) { pg.innerHTML = progHtml(); FB.decorate(pg); } else renderTop(); var q = $("#cn-q"); if (q && q.value !== S.text) q.value = S.text; renderEntry(); renderList(); }


  /* 15 · R6.6: una copia vieja avisa de cuándo es y ofrece «Ponerla al día con datos», con cuánto va a bajar;
     se sigue trabajando con la que hay. Estado de la maqueta: ?copy=old */
  function copyNotice() {
    if (new URLSearchParams(location.search).get("copy") !== "old") return "";
    return '<div class="notice urgent" data-copy-old style="margin-bottom:12px;align-items:center">' + FB.icon("database", "icon") + '<span class="grow">Copia del 03/12</span>' +
      '<button class="help-q" data-help="Pasaron más de 3 días sin ponerse al día por Wi-Fi. Podés seguir trabajando con la que hay." data-help-title="La copia" aria-label="Por qué avisa">?</button>' +
      '<button class="btn sm' + (FB.offline() ? " is-offline-dim" : "") + '" data-copy-update' + (FB.offline() ? ' title="Necesita conexión"' : "") + '>Ponerla al día con datos · 1,2 MB</button></div>';
  }
  function wireCopy(root) {
    var b = root.querySelector("[data-copy-update]"); if (!b) return;
    b.addEventListener("click", function () { FB.busy(b, 900, null, function () { var n = root.querySelector("[data-copy-old]"); if (n) n.remove(); FB.toast("La copia quedó al día", { ok: true }); }); });
  }
  function copyState() {
    FB.addState({ id: "copy", label: "La copia del dispositivo", value: new URLSearchParams(location.search).get("copy") || "fresh", options: [["fresh", "Al día"], ["old", "Vieja: de hace 5 días (15 · R6.6)"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.set("copy", v); location.href = u.toString(); } });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    copyState(); var cp = $("[data-copy]"); cp.innerHTML = copyNotice(); FB.decorate(cp); wireCopy(cp);
    render();
    listCtx = FB.list($("[data-list]"), { rows: "[data-row]", input: $("#cn-q"), onEnter: function (r) { if (r.dataset.other) other(r.dataset.other); else pick(r.dataset.pid); } });
    var q = $("#cn-q"); if (q) q.focus();
    FB.on(function () { renderTop(); render(); listCtx = FB.list($("[data-list]"), { rows: "[data-row]", input: $("#cn-q"), onEnter: function (r) { if (r.dataset.other) other(r.dataset.other); else pick(r.dataset.pid); } }); var x = $("#cn-q"); if (x) x.focus(); });
    if (D.q.get("new")) FB.toast("Empezaste el conteo de " + sec.name + ": no se ve el stock mientras contás");
    D.urlState("cn", "El conteo", "new", [["", "Sanitarios, abierto: 18 de 26"], ["1", "Recién empezado"]], "");
    D.urlState("cn-empty", "El sector", "count", [["", "Con productos"], ["empty", "Sin productos"]], "");
    D.urlState("cn-lost", "Al volver la conexión", "lost", [["", "Sin aviso"], ["1", "El conteo ya se había cerrado"]], "");
    D.urlState("cn-offer", "Al escanear", "offer", [["", "Un código de un producto"], ["1", "Un código que no es de ningún producto"]], "");
    D.permState([["adjustStock", "Sin «Ajustar stock»: no revisa ni cierra"]]);
  });
})();
