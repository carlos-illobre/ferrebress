/* Depósito en el celular: las piezas que comparten las pantallas del bloque (09, 11 y 16), sobre los datos de
   depot-data.js (los mismos que la computadora). Se carga después de depot-data.js y antes del JS de cada pantalla:
     PD.go(id, query)                  navega con el marco (FB.go), con la dirección que haga falta
     PD.row(p, o)                      un renglón de producto: foto, descripción, marca y código, cantidad y marcas
     PD.qtyEnd(p) · PD.marks(p)        cómo se ve cuánto hay (09 · R3)
     PD.openStock(pid, o)              la ficha en la parte de stock (09 · pantalla 2), una página
     PD.openHistory(pid)               la historia del stock (09 · pantalla 4), una página
     PD.openAdjust(pid, "set"|"take")  «Hay N» y «Sacar N» (09 · pantalla 3), la hoja del kit
     PD.pickSector(o) · PD.pickFrom(o) elegir un sector (16 · R3) o algo de una lista, en una hoja
     PD.empty(icon, title, text, btn)  el vacío que dice qué hacer
     PD.bar(html)                      arma el <template id="action-bar"> y el <main id="screen">
   Expone window.PD. Los textos son los cortos del celular (00 · R3.2). */
(function () {
  "use strict";
  var D = window.DEPOT;
  function FB() { return window.FB; }
  function money(n) { return FB().money(n); }
  function cents(n) { return FB().money(n, { decimals: 2 }); }

  /* ---------------- Navegar ---------------- */
  function go(id, query, how) { FB().go(id, how || "push", query || ""); }

  /* ---------------- El marcado de la pantalla ---------------- */
  function scaffold(o) {
    o = o || {};
    if (o.head != null) { var t = document.createElement("template"); t.id = "header-actions"; t.innerHTML = o.head; document.body.insertBefore(t, document.body.firstChild); }
    if (o.bar != null) { var b = document.createElement("template"); b.id = "action-bar"; b.innerHTML = o.bar; document.body.insertBefore(b, document.body.firstChild); }
    var m = document.createElement("main"); m.id = "screen"; m.innerHTML = o.main || ""; document.body.insertBefore(m, document.body.firstChild);
  }
  var MORE_BTN = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Más acciones"><i class="icon" data-icon="ellipsis"></i></button>';
  function searchBar(id, placeholder, o) {
    o = o || {};
    return '<div class="dp-ab"><div class="dp-ab-find"><label class="search" for="' + id + '"><i class="icon" data-icon="search"></i><input id="' + id + '" placeholder="' + placeholder + '" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
      '<button class="clear" data-act="clear-q" hidden aria-label="Borrar"><i class="icon-s" data-icon="x"></i></button></label>' +
      (o.scan ? '<button class="btn btn-dark scan" data-act="scan" aria-label="Escanear"><i class="icon-l" data-icon="scan-barcode"></i></button>' : "") +
      (o.side || "") + "</div>" + (o.acts ? '<div class="dp-ab-acts">' + o.acts + "</div>" : "") + "</div>";
  }
  /* El buscador de abajo: filtra mientras se escribe (00 · R7.4: espera 150 ms) */
  function wireSearch(id, onText) {
    var F = FB(), inp = F.$("#" + id), clr = inp && inp.parentNode.querySelector('[data-act="clear-q"]'), t = null;
    if (!inp) return null;
    inp.addEventListener("input", function () { clr.hidden = !inp.value; clearTimeout(t); t = setTimeout(function () { onText(inp.value.trim()); }, 150); });
    clr.addEventListener("click", function (e) { e.preventDefault(); inp.value = ""; clr.hidden = true; onText(""); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.blur(); } });
    return { input: inp, set: function (v) { inp.value = v; clr.hidden = !v; onText(v); } };
  }

  /* ---------------- Cómo se ve el stock (09 · R3) ---------------- */
  function qtyEnd(p) {
    var F = FB();
    if (p.stock == null) return '<span class="pill outline">sin contar</span>' + (p.entered ? "<small>entraron " + F.qty(p.entered, p.unit) + " desde el " + p.since + "</small>" : "");
    return '<b class="dp-q num">' + F.qty(p.stock, p.unit) + "</b>";
  }
  function marks(p, o) {
    var F = FB(), out = [];
    o = o || {};
    if (p.reserved) out.push('<span class="pill pine">' + F.icon("user-check", "icon-s") + p.reserved + (p.reserved === 1 ? " apartado" : " apartados") + "</span>");
    if (D.isLow(p)) out.push('<span class="pill urgent">' + F.icon("triangle-alert", "icon-s") + "stock bajo</span>");
    if (p.gone && o.gone !== false) out.push('<span class="pill">Dado de baja</span>');
    return out.join("");
  }
  function row(p, o) {
    o = o || {};
    var F = FB(), sec = D.sector(p.sector);
    var sub = o.sub != null ? o.sub : F.esc(p.brand) + " · " + p.code + (o.sector === false ? "" : " · " + (sec ? sec.name : "Sin sector"));
    var m = o.marks != null ? o.marks : marks(p);
    return '<button class="item has-thumb dp-row' + (o.cls ? " " + o.cls : "") + '" data-pid="' + p.id + '">' + (o.pick ? '<span class="pick" aria-hidden="true">' + F.icon("check", "icon-s") + "</span>" : "") + D.thumb(p, "") +
      '<div class="main"><div class="t-row clamp-2">' + F.esc(p.desc) + '</div><div class="quieter">' + sub + "</div>" + (m ? '<div class="pills">' + m + "</div>" : "") + "</div>" +
      '<div class="end">' + (o.end != null ? o.end : qtyEnd(p)) + "</div></button>";
  }
  // 00 · R3.6: el título y la acción a la vista; por qué está vacío o cómo se llena, en un «?» al lado del título
  function empty(icon, title, text, btn) {
    var F = FB();
    return '<div class="empty fade-in"><div class="badge">' + F.icon(icon, "icon-xl") + '</div><div class="t-section">' + title +
      (text ? ' <button class="help-q" data-help="' + F.esc(text) + '" aria-label="Por qué está vacía">?</button>' : "") + "</div>" + (btn || "") + "</div>";
  }

  /* ---------------- La historia del stock (09 · pantalla 4) ---------------- */
  function historyOf(p) {
    if (p.stock == null && !p.entered) return [];
    var s = p.stock;
    if (p.id === "hammer") return [
      { kind: "out", what: "Venta", ref: "0003-00012457", link: "today-sales", from: 9, to: 8, who: "tr", when: "hoy 11:32" },
      { kind: "adj", what: "Ajuste · «Hay N»", from: 12, to: 9, who: "lf", when: "ayer 18:05", motive: "Conté y hay otra cantidad", note: "Tres estaban en la vidriera" },
      { kind: "in", what: "Compra", ref: "Factura A 0004-00018833", link: "purchase", from: 4, to: 12, who: "ag", when: "05/12 10:20" },
      { kind: "out", what: "Venta", ref: "0003-00012398", link: "today-sales", from: 5, to: 4, who: "tr", when: "04/12 17:41" },
      { kind: "bad", what: "Fallado · «Sacar N»", from: 6, to: 5, who: "lf", when: "02/12 9:15", motive: "Fallado", note: "Mango rajado: va a Fallados" },
      { kind: "adj", what: "Conteo de Pasillo 2 · Herramientas", link: "count-history", from: 7, to: 6, who: "lf", when: "28/11 18:20" },
      { kind: "in", what: "Devolución", ref: "Venta 0003-00012301", link: "today-sales", from: 6, to: 7, who: "tr", when: "26/11 12:02" }
    ];
    if (s == null) return [{ kind: "in", what: "Compra", ref: "Remito 0001-00004512", link: "purchase", entered: p.entered, who: "ag", when: p.since + " 9:40" }];
    return [
      { kind: "out", what: "Venta", ref: "0003-00012451", link: "today-sales", from: s + 2, to: s, who: "tr", when: "hoy 10:12" },
      { kind: "in", what: "Compra", ref: "Factura A 0004-00018833", link: "purchase", from: Math.max(0, s - 10) + 2, to: s + 2, who: "ag", when: "05/12 10:20" },
      { kind: "adj", what: "Conteo de " + (D.sector(p.sector) ? D.sector(p.sector).name : "Mostrador"), link: "count-history", from: Math.max(0, s - 10) + 3, to: Math.max(0, s - 10) + 2, who: "lf", when: "12/11 19:02" }
    ];
  }
  function openHistory(pid) {
    var F = FB(), p = D.prod(pid), items = historyOf(p), icons = { out: "shopping-cart", in: "truck", adj: "list-checks", bad: "shield-alert" };
    var body;
    if (F.offline()) body = '<div class="notice">' + F.icon("wifi-off", "icon") + '<div class="grow">La historia necesita conexión.</div></div>';
    else if (!items.length) body = empty("history", "Todavía no se movió", p.stock == null ? "Está «sin contar»: su primer número sale de contarlo o de un «Hay N»." : "Cada venta, compra o ajuste aparece acá.");
    else body = '<div class="quieter" style="margin:0 4px 10px">' + F.esc(p.desc) + "</div>" + '<div class="list">' + items.map(function (it) {
      var who = D.person(it.who);
      if (it.link === "count-history" && !window.FB.ext.installed("counts")) it = Object.assign({}, it, { link: null });   // sin «Conteos», sin ir al conteo (00 · R12.2)
      var ref = it.ref ? (it.link !== "today-sales" || F.can("sell") ? ' <a class="link" href="#" data-go="' + it.link + '">' + it.ref + "</a>" : " " + it.ref) : it.link ? ' <a class="link" href="#" data-go="' + it.link + '">Ver el conteo</a>' : "";
      var to = it.entered != null ? '<span class="num">+ ' + F.qty(it.entered, p.unit) + "</span><small>sigue sin contar</small>" :
        '<span class="num">' + F.qty(it.to, p.unit) + "</span><small>había " + F.qty(it.from, p.unit) + "</small>";
      return '<div class="hs"><span class="ico ' + it.kind + '">' + F.icon(icons[it.kind], "icon-s") + '</span><div class="what">' + it.what + '</div><div class="to">' + to + "</div>" +
        '<div class="who">' + ref.replace(/^ /, "") + (ref ? " · " : "") + who.short + " · " + it.when + (it.motive ? " · " + it.motive : "") + "</div>" + (it.note ? '<div class="note">«' + F.esc(it.note) + "»</div>" : "") + "</div>";
    }).join("") + '</div><div class="dp-more" data-more><span class="spinner" style="width:14px;height:14px;border-width:2px"></span>Trayendo los anteriores…</div>';
    var pg = F.page({ title: "Historia del stock", back: "Atrás", body: body });
    var more = F.$("[data-more]", pg.el);
    if (more) setTimeout(function () { if (document.contains(more)) { more.innerHTML = F.icon("circle-check", "icon-s") + "Son todos los cambios"; F.decorate(more); } }, 1300);
    return pg;
  }

  /* ---------------- «Hay N» y «Sacar N» (09 · pantalla 3): la hoja del kit (common/stock-adjust.js) ---------------- */
  function openAdjust(pid, mode, o) { return D.openAdjust(pid, mode, o || {}); }

  /* ---------------- Elegir de una lista, en una hoja: la del kit (FB.pickFrom) ---------------- */
  function pickFrom(o) { return FB().pickFrom(o); }
  function pickSector(o) {
    var items = D.sectors.map(function (s) { return { value: s.id, label: s.name, icon: "layout-grid" }; });
    if (o.allowNone !== false) items.push({ value: "", label: "Sin sector", icon: "ban" });
    return pickFrom({ title: o.title || "Elegí el sector", subtitle: o.subtitle, icon: "layout-grid", intro: o.intro, search: "Buscá el sector", items: items, current: o.current,
      onPick: function (it) { if (o.onPick) o.onPick(it.value ? D.sector(it.value) : null); } });
  }

  /* ---------------- Una cantidad en una hoja (el mínimo, cerrar un fallado): la del kit (FB.askQty) ---------------- */
  function askQty(o) { return FB().askQty(o); }

  /* ---------------- La ficha, en la parte de stock (09 · pantalla 2) ---------------- */
  function openStock(pid, o) {
    o = o || {};
    var F = FB(), p = D.prod(pid), pg;
    function render() {
      var sec = D.sector(p.sector), s = D.sup(p.sup), off = F.offline();
      var canAdj = D.can("adjustStock"), canMin = D.can("editProducts"), canSec = D.can("countStock");
      var html = '<div class="st"><div class="st-head">' + D.thumb(p, "lg") + '<div style="min-width:0"><h2 class="name">' + F.esc(p.desc) + '</h2><div class="quieter">' + F.esc(p.brand + " · " + p.code) + (s ? " · " + s.name : "") + "</div></div></div>" +
        '<div class="card st-big"><div><div class="t-label">Hay</div>' + (p.stock == null ? '<div class="n" style="font-size:26px;color:var(--text-2)">sin contar</div><div class="quiet" style="margin-top:4px">' + (p.entered ? "Entraron " + F.qty(p.entered, p.unit) + " desde el " + p.since : "Nadie dijo cuánto hay") + ' <button class="help-q" data-help="Su primer número sale de contarlo o de un «Hay N»." data-help-title="Sin contar">?</button></div>' : '<div class="n num">' + F.qty(p.stock, p.unit) + "</div>") +
        '</div><div class="pills">' + marks(p) + "</div></div>";
      if (p.reserved) html += '<div class="notice info">' + F.icon("user-check", "icon") + '<div class="grow"><b>' + p.reserved + (p.reserved === 1 ? " apartado" : " apartados") + "</b> para " + D.customers[p.order || "rq"] + " · libres: " + F.qty(D.free(p), p.unit) + '<div class="actions"><button class="btn sm" data-go="customer-orders">Ver el pedido</button></div></div></div>';
      if (p.gone) html += '<div class="notice urgent">' + F.icon("ban", "icon") + '<div class="grow"><b>Dado de baja.</b> ' + (p.stock == null ? "Se vende mientras tenga lo que entró por compras." : "Se vende mientras tenga stock.") + "</div></div>";
      if (p.anomaly) html += '<div class="notice error">' + F.icon("circle-alert", "icon") + '<div class="grow"><b>' + F.qty(p.anomaly, p.unit) + ' vendidas sin stock</b></div><button class="help-q" data-help="Anomalía «no inventariado». Se cierra con un «Hay N» o al contarlo." data-help-title="No inventariado">?</button></div>';
      if (canAdj) html += '<div class="st-acts"><button class="btn lg btn-primary" data-act="set" data-net>' + F.icon("list-checks", "icon") + 'Hay N</button><button class="btn lg" data-act="take" data-net>' + F.icon("package-minus", "icon") + "Sacar N</button></div>";
      if (off && (canAdj || canMin || canSec)) html += '<div class="notice">' + F.icon("wifi-off", "icon") + '<div class="grow">Sin conexión · de las 11:32</div><button class="help-q" data-help="«Hay N», «Sacar N», el mínimo y el sector necesitan conexión." data-help-title="Sin conexión">?</button></div>';
      // 09 · pantalla 2: «Sector y mínimo», plegado, con los dos valores en su resumen (como en la computadora)
      var secMin = (sec ? sec.name : "Sin sector") + " · " + (p.min != null ? "mín. " + F.qty(p.min, p.unit) : "Sin mínimo");
      html += '<div class="card">' +
        '<details class="disclosure in-card st-secmin"><summary>Sector y mínimo<span class="sum-val">' + F.esc(secMin) + '</span></summary><div class="disclosure-body">' +
        (canSec ? '<button class="st-row" data-act="sector" data-net>' : '<div class="st-row">') + '<span class="lbl">Sector</span><span class="val">' + (sec ? sec.name : '<span class="pill outline">Sin sector</span>') + "</span>" + (canSec ? F.icon("chevron-right", "icon-s chev") + "</button>" : "</div>") +
        (canMin ? '<button class="st-row" data-act="min" data-net>' : '<div class="st-row">') + '<span class="lbl">Mínimo</span><span class="val">' + (p.min != null ? F.qty(p.min, p.unit) : '<span class="t-muted">Sin mínimo</span>') + "</span>" + (canMin ? F.icon("chevron-right", "icon-s chev") + "</button>" : "</div>") + "</div></details>" +
        (p.box ? '<div class="st-row"><span class="lbl">Viene de a</span><span class="val">' + F.qty(p.box, p.unit) + (p.boxName ? " (" + p.boxName + ")" : "") + "</span></div>" : "") +
        '<button class="st-row" data-act="history"><span class="lbl" style="color:var(--ink);font-weight:700">' + F.icon("history", "icon-s") + " Historia del stock</span>" + F.icon("chevron-right", "icon-s chev") + "</button></div>" +
        '<button class="btn btn-plain block" data-go="products"' + (window.PDATA && window.PDATA.product(p.id) ? ' data-query="p=' + p.id + '"' : "") + ">" + F.icon("external-link", "icon-s") + "Ficha completa</button></div>";
      pg.body.innerHTML = html;
      F.decorate(pg.body);
      var b;
      if ((b = F.$('[data-act="set"]', pg.body))) b.addEventListener("click", function () { if (!F.offline()) openAdjust(p.id, "set", { onChange: changed }); });
      if ((b = F.$('[data-act="take"]', pg.body))) b.addEventListener("click", function () { if (!F.offline()) openAdjust(p.id, "take", { onChange: changed }); });
      if ((b = F.$('[data-act="sector"]', pg.body))) b.addEventListener("click", function () {
        if (F.offline()) return;
        pickSector({ title: "El sector", subtitle: p.desc, current: p.sector || "", onPick: function (s2) {
          var prev = p.sector; p.sector = s2 ? s2.id : null; changed();
          F.toast(s2 ? "Ahora está en " + s2.name : "Quedó «Sin sector»", { ok: true, undo: function () { p.sector = prev; changed(); } });
        } });
      });
      if ((b = F.$('[data-act="min"]', pg.body))) b.addEventListener("click", function () { if (!F.offline()) editMin(); });
      F.$('[data-act="history"]', pg.body).addEventListener("click", function () { openHistory(p.id); });
    }
    function editMin() {
      askQty({ title: "El mínimo", subtitle: p.desc, icon: "triangle-alert", label: "Mínimo", unit: p.unit, value: p.min, placeholder: "Sin mínimo", ok: "Guardar",
        help: "Con el stock libre por debajo, se marca «stock bajo». Vacío: sin mínimo.",
        parse: function (v) { if (!String(v).trim()) return { value: null }; var r = D.parseQty(v, p.unit, { positive: true }); if (r.error && r.error.indexOf("mayor que 0") >= 0) r.error = "Va mayor que 0. Vacío: sin mínimo."; return r; },
        onOk: function (r, s) {
          s.close("ok"); if (r.value === p.min) return;
          var prev = p.min; p.min = r.value; changed();
          F.toast(r.value == null ? "Le sacaste el mínimo" : "Mínimo: " + F.qty(r.value, p.unit), { ok: true, undo: function () { p.min = prev; changed(); } });
        } });
    }
    function changed() { if (o.onChange) o.onChange(p); if (!pg.closed) render(); }
    pg = F.page({ title: "Stock", back: o.back || "Atrás" });
    render();
    var off = F.on ? F.on(function () { if (!pg.closed) render(); }) : null;
    return pg;
  }

  /* ---------------- Los estados de la maqueta (los mismos que la computadora) ---------------- */
  function state(id, label, param, options, def) { D.urlState(id, label, param, options, def); }

  window.PD = { go: go, scaffold: scaffold, MORE_BTN: MORE_BTN, searchBar: searchBar, wireSearch: wireSearch, qtyEnd: qtyEnd, marks: marks, row: row, empty: empty,
    openStock: openStock, openHistory: openHistory, openAdjust: openAdjust, pickFrom: pickFrom, pickSector: pickSector, askQty: askQty, state: state, money: money, cents: cents, historyOf: historyOf };
})();
