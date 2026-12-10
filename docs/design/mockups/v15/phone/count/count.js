/* El conteo en el celular (16 · pantalla 4): contar Sanitarios, a ciegas (R4.2).
   Arriba, cuánto va y quiénes cuentan; la lista, primero lo que falta y después lo contado;
   abajo, a mano del pulgar: el buscador y «Escanear»; «Contar escaneando» es una forma de «Escanear», que se elige
   al abrir la cámara (R4.4). «Revisar y cerrar» siempre a la vista: uno más mientras falta contar; con todo contado, la acción principal (R6.1).
   Estados: ?sector=open|empty|done · ?new=1 (recién empezado) · ?offer=1 (se leyó un código que no es de ningún
   producto, R4.6) · ?lost=1 (renglones perdidos al volver la conexión, R8.5). Los mismos que la computadora. */
(function () {
  "use strict";
  var FB, $, $$, D = window.PDATA;
  var q0 = new URLSearchParams(location.search);
  var SEC = { id: "san", name: "Sanitarios" };
  var WHO = { ag: { name: "Ana Gómez", short: "Ana", ini: "AG" }, mp: { name: "Marcos Paz", short: "Marcos", ini: "MP" } };
  // [id, descripción, marca, código, unidad, contado, quién, cuándo, pendiente, código de barras, foto]
  var ROWS = [
    ["faucet", "Canilla monocomando cocina", "FV", "FV-411", "un.", 3, "ag", "9:22"],
    ["c1", "Canilla de servicio 1/2\" bronce", "FV", "FV-436", "un.", 6, "ag", "9:24"],
    ["teflon", "Cinta de teflón 3/4\" × 10 m", "Sellador", "SE-T34", "un.", 50, "ag", "9:26"],
    ["c2", "Codo PP 1/2\" a 90°", "Acqua", "AQ-C12", "un.", 34, "ag", "9:31"],
    ["c3", "Cupla PP 1/2\"", "Acqua", "AQ-U12", "un.", 45, "mp", "9:40"],
    ["c4", "Flexible de agua 1/2\" × 30 cm", "Hidro 3", "H3-F30", "un.", 15, "mp", "9:42"],
    ["flex", "Flexible mallado 1/2\" × 40 cm", "Hidro 3", "H3-F40", "un.", 10, "mp", "9:43"],
    ["c5", "Grifería de ducha con transferencia", "FV", "FV-103", "un.", 2, "ag", "9:50"],
    ["valve", "Llave de paso 1/2\" esférica", "Hidro 3", "H3-LP12", "un.", 2, "ag", "9:52"],
    ["c6", "Llave de paso 3/4\" esférica", "Hidro 3", "H3-LP34", "un.", 5, "ag", "9:55"],
    ["c7", "Pegamento para PVC 125 cm³", "Tigre", "TG-P125", "un.", 9, "ag", "10:02"],
    ["c8", "Rejilla de piso 10 × 10 cm acero", "Aluar", "AL-R10", "un.", 7, "ag", "10:05"],
    ["silicone", "Sellador de silicona transparente 280 ml", "Fixa", "FX-S280", "un.", 9, "mp", "10:11"],
    ["c9", "Sifón simple de PVC 40 mm", "Duke", "DK-S40", "un.", 12, "mp", "10:15"],
    ["c10", "Tapa de inodoro blanca", "Ferrum", "FE-TI", "un.", 3, "ag", "10:20"],
    ["c11", "Tee PP 1/2\"", "Acqua", "AQ-T12", "un.", 60, "ag", "10:22"],
    ["c12", "Tubo PP 1/2\" × 4 m", "Acqua", "AQ-T4", "un.", 16, "ag", "10:30", true],
    ["c13", "Válvula de descarga para mochila", "Ideal", "ID-VD", "un.", 4, "ag", "10:31", true],
    ["c14", "Aireador para canilla", "FV", "FV-AI", "un.", null, null, null, false, "7790001000901"],
    ["c15", "Bidet monocomando", "FV", "FV-295", "un.", null],
    ["c16", "Cinta para cañería de agua 2\"", "Sellador", "SE-C2", "m", null],
    ["c17", "Desagüe para pileta de cocina", "Duke", "DK-DP", "un.", null],
    ["c18", "Kit de fijación para inodoro", "Fischer", "FI-KI", "un.", null, null, null, false, "7790001000918", "wall-plugs"],
    ["c19", "Manguera de jardín 1/2\" × 15 m", "Tramontina", "TR-M15", "un.", null],
    ["c20", "Sopapa de goma", "Sanit", "SN-SG", "un.", null],
    ["c21", "Tapón PP 1/2\" macho", "Acqua", "AQ-TM12", "un.", null]
  ].map(function (r) { return { id: r[0], desc: r[1], brand: r[2], code: r[3], unit: r[4], counted: r[5], who: r[6] || null, when: r[7] || null, pending: !!r[8], barcode: r[9] || (D.product(r[0]) || {}).barcode || "", photo: r[10] || null }; });
  // De otro sector (R3.2, R4.12): si ya se contó en el conteo abierto de allá, se dice sin la cantidad
  var ELSEWHERE = [
    { id: "tape", desc: "Cinta métrica 5 m × 19 mm", brand: "Stanley", code: "ST-5M", unit: "un.", from: "Pasillo 2 · Medición", barcode: "7790001000062", photo: "measuring-tape" },
    { id: "pva", desc: "Cola vinílica 1 kg", brand: "Pegafort", code: "PF-CV1", unit: "un.", from: "Pinturería", counted: true, barcode: "7790001000925" },
    { id: "gloves", desc: "Guantes de trabajo moteados talle 9", brand: "Segurtec", code: "SG-GM9", unit: "un.", from: "Mostrador", barcode: "7790001000932" }
  ];
  var FOUND = [{ desc: "Llave de paso 1\" sin marca, sin código", qty: 2, who: "ag" }];
  var S = { q: "", fresh: null, discarded: false, empty: q0.get("sector") === "empty", lost: q0.get("lost") === "1",
    fresh0: q0.get("new") === "1", offer: q0.get("offer") === "1" ? "0779123400019" : null };
  if (S.empty) { ROWS = []; FOUND = []; }
  // ?new=1: recién empezado, nada contado todavía (como la computadora)
  if (S.fresh0) { ROWS.forEach(function (r) { r.counted = null; r.who = null; r.when = null; r.pending = false; }); FOUND = []; }
  // ?sector=done: todo contado, «Revisar y cerrar» queda a la vista (E88)
  if (q0.get("sector") === "done") ROWS.forEach(function (r) { if (r.counted == null) { r.counted = 4; r.who = "ag"; r.when = "11:40"; } });

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="more" aria-label="Más acciones del conteo"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="cb"><div class="cb-find"><label class="search" for="cn-q"><i class="icon" data-icon="search"></i><input id="cn-q" placeholder="Buscá lo que vas a contar" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
    '<button class="clear" data-act="clear-q" hidden aria-label="Borrar"><i class="icon-s" data-icon="x"></i></button></label>' +
    '<button class="btn btn-dark scan" data-act="scan" aria-label="Escanear"><i class="icon-l" data-icon="scan-barcode"></i></button></div>' +
    '<div class="cb-acts" data-review-row hidden><button class="btn lg btn-primary" data-act="review" data-net data-perm-btn="adjustStock"><i class="icon" data-icon="list-checks"></i>Revisar y cerrar</button></div></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div data-copy></div><div data-lost></div><div data-offer></div><div data-head></div><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Ayudas ---------------- */
  function me() { var p = FB.person(); return { key: "me", name: p.name, short: p.short, ini: p.initials }; }
  function whoOf(k) { return k === "me" ? me() : WHO[k]; }
  function whoShort(k) { return k === "me" ? "Vos" : WHO[k].short; }
  function qtyText(n, unit) { return String(n).replace(".", ",") + " " + unit; }
  function counted() { return ROWS.filter(function (r) { return r.counted != null; }); }
  function todo() { return ROWS.filter(function (r) { return r.counted == null; }); }
  function matches(r) { if (!S.q) return true; var w = D.norm(S.q).split(/\s+/).filter(Boolean), h = D.norm(r.desc + " " + r.brand + " " + r.code + " " + (r.barcode || "")); return w.every(function (x) { return h.indexOf(x) >= 0; }); }
  function thumb(r) { return D.thumb({ photo: r.photo }, "sm"); }

  /* ---------------- Dibujar ---------------- */
  function renderLost() {
    var el = $("[data-lost]");
    el.innerHTML = S.lost ? '<div class="notice error fade-in" style="margin-bottom:12px">' + FB.icon("circle-alert", "icon") + '<div class="grow"><b>Se perdieron 3 renglones contados sin conexión.</b><div>Cuando volvió la conexión, Marcos ya había cerrado el conteo de Depósito del fondo. Hay que contarlos de nuevo en un conteo nuevo.</div><div class="actions"><button class="btn sm" data-act="lost-ok">Entendido</button></div></div></div>' : "";
    FB.decorate(el);
    var b = $('[data-act="lost-ok"]', el); if (b) b.addEventListener("click", function () { S.lost = false; renderLost(); });
  }
  // 16 · R4.6: «Encontrado sin producto» se ofrece después de leer un código que no es de ningún producto
  function renderOffer() {
    var el = $("[data-offer]");
    el.innerHTML = S.offer ? '<div class="notice fade-in" style="margin-bottom:12px;flex-wrap:wrap">' + FB.icon("scan-barcode", "icon") + '<div class="grow">El código <b class="num">' + S.offer + '</b> no es de ningún producto</div>' +
      '<div style="display:flex;gap:8px;flex-basis:100%"><button class="btn btn-dark sm" data-act="found-offer">' + FB.icon("plus", "icon-s") + 'Encontrado sin producto</button><button class="btn btn-plain sm" data-act="no-offer">Ahora no</button></div></div>' : "";
    FB.decorate(el);
    var b = $('[data-act="found-offer"]', el); if (b) b.addEventListener("click", function () { var c = S.offer; S.offer = null; renderOffer(); found(c); });
    b = $('[data-act="no-offer"]', el); if (b) b.addEventListener("click", function () { S.offer = null; renderOffer(); });
  }
  function renderHead() {
    var el = $("[data-head]"), done = counted().length, all = ROWS.length;
    var people = S.fresh0 ? [me()] : [WHO.ag, me()];
    el.innerHTML = '<div class="card cn-head"><div class="r1"><span class="big num">' + done + " de " + all + '</span><span class="t-detail">contados</span><span class="pill outline">' + (S.fresh0 ? "Abierto por vos · hoy 11:40" : "Abierto por Ana · hoy 9:10") + '</span></div>' +
      '<div class="meter"><b style="transform:scaleX(' + (all ? done / all : 0) + ')"></b></div>' +
      '<div class="cn-who"><span class="live" aria-hidden="true"></span><span class="faces">' + people.map(function (p, i) { return '<span class="avatar xs' + (i ? " pine" : "") + '">' + p.ini + "</span>"; }).join("") + "</span>Contando ahora: " + (S.fresh0 ? "vos" : "Ana y vos") + "</div></div>";
    FB.decorate(el);
  }
  function rowTodo(r) {
    return '<div class="item has-thumb cn-row cn-todo' + (S.fresh === r.id ? " is-new" : "") + '"><button class="cn-tap" data-pick="' + r.id + '">' + thumb(r) + '<div class="main"><div class="t-row clamp-2">' + FB.esc(r.desc) + '</div><div class="t-detail">' + FB.esc(r.brand) + " · " + r.code + "</div></div></button>" +
      '<button class="btn btn-soft sm" data-pick="' + r.id + '">Contar</button></div>';
  }
  function rowDone(r) {
    var info = r.pending ? '<span class="pill urgent sm">' + FB.icon("clock", "icon-s") + "Pendiente</span>" : '<span class="t-detail">' + whoShort(r.who) + " · " + r.when + "</span>";
    return '<div class="item has-thumb cn-row' + (S.fresh === r.id ? " is-new" : "") + '"><button class="cn-tap" data-pick="' + r.id + '">' + thumb(r) + '<div class="main"><div class="t-row clamp-2">' + FB.esc(r.desc) + '</div><div class="t-detail">' + FB.esc(r.brand) + " · " + r.code + "</div></div>" +
      '<div class="end"><span class="q num">' + qtyText(r.counted, r.unit) + "</span>" + info + "</div></button>" +
      '<button class="go" data-row-more="' + r.id + '" aria-label="Más acciones de ' + FB.esc(r.desc) + '">' + FB.icon("ellipsis", "icon") + "</button></div>";
  }
  function renderList() {
    var el = $("[data-list]");
    if (S.discarded) {
      el.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("trash-2", "icon-xl") + '</div><div class="t-section">Descartaste el conteo de ' + SEC.name + '</div><p>El stock no cambió. Se puede empezar otro cuando quieras.</p><button class="btn btn-dark" data-go="counts">Volver a Conteos</button></div>';
      FB.decorate(el); bindGo(el); return;
    }
    if (!ROWS.length && !FOUND.length) {
      el.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("package-search", "icon-xl") + '</div><div class="t-section">' + SEC.name + ' no tiene productos</div><p>Empezá escaneando o buscando lo que hay en el estante: lo que cuentes queda en ' + SEC.name + ".</p></div>";
      FB.decorate(el); return;
    }
    var t = todo().filter(matches), c = counted().filter(matches).sort(function (a, b) { return (b.when || "").localeCompare(a.when || "", "es", { numeric: true }); });
    var o = S.q ? ELSEWHERE.filter(matches) : [];
    var html = "";
    if (t.length) html += '<div class="cn-group"><div class="section-title">Falta contar <span class="n">' + t.length + '</span></div><div class="list">' + t.map(rowTodo).join("") + "</div></div>";
    if (o.length) html += '<div class="cn-group"><div class="section-title">De otro sector <span class="n">' + o.length + '</span></div><div class="list">' + o.map(function (r) {
      return '<button class="item has-thumb cn-row" data-other="' + r.id + '">' + thumb(r) + '<div class="main"><div class="t-row clamp-2">' + FB.esc(r.desc) + '</div><div class="t-detail">' + FB.esc(r.brand) + " · " + r.code + '</div></div><span class="pill outline">' + FB.icon("map-pin", "icon-s") + r.from + "</span></button>";
    }).join("") + "</div></div>";
    if (c.length) html += '<div class="cn-group"><div class="section-title">Contados <span class="n">' + c.length + '</span></div><div class="list">' + c.map(rowDone).join("") + "</div></div>";
    if (FOUND.length && !S.q) html += '<div class="cn-group"><div class="section-title">Encontrado sin producto <span class="n">' + FOUND.length + '</span></div><div class="list">' + FOUND.map(function (f, i) {
      return '<div class="item cn-row"><span class="tile muted">' + FB.icon("circle-help", "icon") + '</span><div class="main"><div class="t-row">' + FB.esc(f.desc) + '</div><div class="t-detail">' + whoShort(f.who) + ' · va a las anomalías al cerrar</div></div><div class="end"><span class="q num">' + f.qty + ' un.</span></div><button class="go" data-found-more="' + i + '" aria-label="Más acciones">' + FB.icon("ellipsis", "icon") + "</button></div>";
    }).join("") + "</div></div>";
    if (!html) html = '<div class="empty"><div class="badge">' + FB.icon("search-x", "icon-xl") + '</div><div class="t-section">Nada con «' + FB.esc(S.q) + '»</div><p>Probá con menos palabras, o escanealo.</p></div>';
    el.innerHTML = html;
    FB.decorate(el);
    $$("[data-pick]", el).forEach(function (b) { b.addEventListener("click", function () { askQty(b.dataset.pick); }); });
    $$("[data-other]", el).forEach(function (b) { b.addEventListener("click", function () { other(b.dataset.other); }); });
    $$("[data-row-more]", el).forEach(function (b) { b.addEventListener("click", function () { rowMenu(b.dataset.rowMore); }); });
    $$("[data-found-more]", el).forEach(function (b) { b.addEventListener("click", function () { foundMenu(+b.dataset.foundMore); }); });
    S.fresh = null;
  }
  function bindGo(el) { $$("[data-go]", el).forEach(function (b) { b.addEventListener("click", function () { FB.go(b.dataset.go, "pop"); }); }); }
  function paintBar() {
    var rv = $('[data-act="review"]'); if (!rv) return;
    // 16 · R6.1: en el celular, un botón siempre a la vista; mientras falta contar es uno más (lila suave),
    // y con todo contado pasa a ser la acción principal (turquesa)
    $("[data-review-row]").hidden = !FB.can("adjustStock") || !ROWS.length;
    rv.classList.toggle("btn-primary", !todo().length); rv.classList.toggle("btn-soft", !!todo().length);
    var off = FB.offline() || S.discarded;
    rv.disabled = off;
    $('[data-act="scan"]').disabled = $("#cn-q").disabled = S.discarded;
  }
  function render() { renderLost(); renderOffer(); renderHead(); renderList(); paintBar(); }
  function row(id) { return ROWS.filter(function (r) { return r.id === id; })[0]; }

  /* ---------------- El renglón: la cantidad (R4.3, R4.5, R4.9) ---------------- */
  function askQty(id, o) {
    o = o || {};
    var r = row(id), before = r.counted, mine = r.who === "me";
    var body = FB.h('<div class="qs"><div class="qs-prod">' + D.thumb({ photo: r.photo }) + '<div style="min-width:0"><div class="t-row">' + FB.esc(r.desc) + '</div><div class="t-detail">' + FB.esc(r.brand) + " · " + r.code + "</div></div></div>" +
      (before != null && !o.fix ? '<div class="notice info">' + FB.icon("info", "icon") + '<div class="grow"><b>' + (mine ? "Ya contaste " : whoOf(r.who).short + " ya contó ") + String(before).replace(".", ",") + "</b><div>Si hay más en otro lugar del estante, sumalo.</div></div></div>" +
        '<div class="segmented block" data-mode><button class="is-selected" data-m="add">' + FB.icon("plus", "icon-s") + 'Sumar</button><button data-m="rep">' + FB.icon("replace", "icon-s") + "Reemplazar</button></div>" : "") +
      '<div class="field"><label for="qs-n">' + (o.fix ? "La cantidad correcta" : "Cuántos hay") + '</label><div class="qs-input"><input id="qs-n" class="input num" inputmode="' + (r.unit === "un." ? "numeric" : "decimal") + '" enterkeyhint="done" autocomplete="off" value="' + (o.fix ? String(before).replace(".", ",") : o.value || "") + '"><span class="unit">' + r.unit + '</span></div><div class="error-text" hidden></div><div class="help" data-result></div></div></div>');
    var s = FB.sheet({ title: o.fix ? "Corregir" : "Contar", subtitle: SEC.name, icon: "hash", body: body,
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary lg" data-a="ok">' + FB.icon("check", "icon") + "Listo</button>" });
    var inp = $("#qs-n", s.el), err = $(".error-text", s.el), res = $("[data-result]", s.el), mode = "add";
    setTimeout(function () { inp.focus(); inp.select(); }, 320);
    $$("[data-m]", s.el).forEach(function (b) { b.addEventListener("click", function () { mode = b.dataset.m; $$("[data-m]", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); hint(); inp.focus(); }); });
    function parse() {
      var v = inp.value.trim().replace(",", ".");
      if (v === "") return { error: "Escribí cuántos hay." };
      if (!/^\d+(\.\d+)?$/.test(v)) return { error: "«" + FB.esc(inp.value) + "» no es una cantidad." };
      var n = parseFloat(v);
      if (r.unit === "un." && n % 1) return { error: "Va un número entero: se cuentan por unidad." };
      if (n > 99999) return { error: "Es demasiado: revisalo." };
      return { n: n };
    }
    function hint() {
      var p = parse();
      res.textContent = before != null && !o.fix && !p.error ? (mode === "add" ? "Queda en " + qtyText(Math.round((before + p.n) * 100) / 100, r.unit) : "Queda en " + qtyText(p.n, r.unit)) : "";
    }
    inp.addEventListener("input", function () { err.hidden = true; inp.classList.remove("is-invalid"); hint(); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
    function ok() {
      var p = parse();
      if (p.error) { err.innerHTML = FB.icon("circle-alert", "icon-s") + p.error; err.hidden = false; inp.classList.add("is-invalid"); FB.decorate(err); return; }
      var was = { c: r.counted, w: r.who, t: r.when, p: r.pending };
      r.counted = before != null && !o.fix && mode === "add" ? Math.round((before + p.n) * 100) / 100 : p.n;
      r.who = "me"; r.when = "11:4" + (Math.floor(Math.random() * 9)); r.pending = FB.offline();
      s.close("ok"); S.fresh = r.id; FB.vibrate([10, 40, 10]);
      clearQuery(); render();
      FB.toast(FB.esc(r.desc) + ": " + qtyText(r.counted, r.unit), { ok: true, action: o.fromScan ? { label: "Escanear otro", fn: scan } : null, undo: o.fromScan ? null : function () { r.counted = was.c; r.who = was.w; r.when = was.t; r.pending = was.p; render(); } });
    }
    $('[data-a="ok"]', s.el).addEventListener("click", ok);
  }
  function clearQuery() { var i = $("#cn-q"); if (i) { i.value = ""; $('[data-act="clear-q"]').hidden = true; } S.q = ""; }
  function rowMenu(id) {
    var r = row(id);
    FB.menu({ title: r.desc, subtitle: qtyText(r.counted, r.unit) + " · " + (r.pending ? "pendiente" : whoShort(r.who) + " · " + r.when), items: [
      { icon: "pencil", label: "Corregir la cantidad", onClick: function () { askQty(id, { fix: true }); } },
      { icon: "trash-2", label: "Quitar", sub: "Vuelve a «Falta contar»", danger: true, onClick: function () {
        var was = { c: r.counted, w: r.who, t: r.when, p: r.pending }; r.counted = null; r.who = null; r.when = null; r.pending = false; render();
        FB.toast("Quitaste " + FB.esc(r.desc) + " de lo contado", { undo: function () { r.counted = was.c; r.who = was.w; r.when = was.t; r.pending = was.p; render(); } }); } }
    ] });
  }
  function foundMenu(i) {
    var f = FOUND[i];
    FB.menu({ title: f.desc, subtitle: f.qty + " un.", items: [
      { icon: "trash-2", label: "Quitar", danger: true, onClick: function () { FOUND.splice(i, 1); render(); FB.toast("Quitaste «" + FB.esc(f.desc) + "»", { undo: function () { FOUND.splice(i, 0, f); render(); } }); } }
    ] });
  }

  /* ---------------- De otro sector (R3.2, R4.12) ---------------- */
  function other(id) {
    var o = ELSEWHERE.filter(function (x) { return x.id === id; })[0];
    var s = FB.sheet({ title: "No es de " + SEC.name, subtitle: o.desc, icon: "map-pin", tone: o.counted ? "urgent" : "",
      body: '<p class="t-body" style="margin:0">' + (o.counted ? "Está en <b>" + o.from + "</b>, y ya se contó ahí. Si lo pasás acá, queda solo en este conteo, con lo que cuentes acá, y su renglón sale del de " + o.from + "."
        : "Está en <b>" + o.from + "</b>. Si lo pasás acá, queda en " + SEC.name + " y lo contás en este conteo.") + "</p>",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">' + FB.icon("map-pin", "icon-s") + "Pasarlo acá</button>" });
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      s.close("ok"); ELSEWHERE.splice(ELSEWHERE.indexOf(o), 1);
      ROWS.push({ id: o.id, desc: o.desc, brand: o.brand, code: o.code, unit: o.unit, counted: null, barcode: o.barcode, photo: o.photo || null });
      ROWS.sort(function (a, b) { return a.desc.localeCompare(b.desc, "es"); });
      clearQuery(); render(); FB.toast("Ahora está en " + SEC.name, { ok: true });
      setTimeout(function () { askQty(o.id); }, 350);
    });
  }

  /* ---------------- Encontrado sin producto (R4.6, R4.8): al leer un código que no es de nadie, o desde el «…» del conteo ---------------- */
  function found(code) {
    var body = FB.h('<div class="stack-lg">' + (code ? '<div class="notice">' + FB.icon("scan-barcode", "icon") + '<div class="grow">El código <b class="num">' + code + '</b> no es de ningún producto.</div></div>' : '<p class="t-detail" style="margin:0">Lo que está en el estante y no está en el catálogo, aunque no tenga código.</p>') +
      '<div class="field"><label for="fd-d">Qué es</label><input id="fd-d" class="input" placeholder="Por ejemplo: llave de paso 1&quot; sin marca"><div class="error-text" data-e1 hidden></div></div>' +
      '<div class="field"><label for="fd-q">Cuántos hay</label><input id="fd-q" class="input num" inputmode="numeric" style="max-width:140px"><div class="error-text" data-e2 hidden></div><div class="help">No suma stock: al cerrar el conteo va a las anomalías.</div></div></div>');
    var s = FB.sheet({ title: "Encontrado sin producto", subtitle: SEC.name, icon: "circle-help", size: "tall", body: body, foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Anotarlo</button>' });
    setTimeout(function () { $("#fd-d", s.el).focus(); }, 320);
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var de = $("#fd-d", s.el).value.trim(), v = $("#fd-q", s.el).value.trim(), n = /^\d+$/.test(v) ? parseInt(v, 10) : 0, e1 = $("[data-e1]", s.el), e2 = $("[data-e2]", s.el);
      e1.hidden = !!de; if (!de) e1.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí qué es.";
      e2.hidden = n > 0; if (!(n > 0)) e2.innerHTML = FB.icon("circle-alert", "icon-s") + "Va un número entero mayor que 0.";
      FB.decorate(s.el);
      if (!de || !(n > 0)) return;
      FOUND.push({ desc: de, qty: n, who: "me" }); s.close("ok"); render(); FB.toast("Anotaste «" + FB.esc(de) + "»", { ok: true });
    });
  }

  /* ---------------- Escanear (uno) y contar escaneando (R4.4) ---------------- */
  var SAMPLE_ONE = ["7790001000901", "7790001000925", "7799990000017"];
  var SAMPLE_RUN = ["7790001000918", "7790001000918", "7790001000260", "7790001000918", "7799990000024"];
  function byCode(code) {
    var r = ROWS.filter(function (x) { return x.barcode === code; })[0];
    if (r) return { kind: "here", r: r };
    var o = ELSEWHERE.filter(function (x) { return x.barcode === code; })[0];
    if (o) return { kind: "other", o: o };
    return { kind: "none" };
  }
  // «Escanear» abre la cámara con las dos formas arriba de la caja del código: «De a uno» y «Contar escaneando» (R4.4).
  // Recuerda la última que se eligió.
  var scanMode = 0;
  function scan() {
    var one = oneOpts(), run = runOpts();
    var modes = [{ label: "De a uno", icon: "scan-barcode", opts: one }, { label: "Contar escaneando", icon: "scan-line", opts: run }];
    var first = scanMode ? run : one, o = { modes: modes, mode: scanMode };
    Object.keys(first).forEach(function (k) { o[k] = first[k]; });
    var api = FB.scanner(o);
    FB.$$("[data-mode]", api.el).forEach(function (b) { b.addEventListener("click", function () { scanMode = +b.dataset.mode; }); });
  }
  function oneOpts() {
    return { title: "Escanear para contar", hint: "Apuntá al código: después escribís cuántos hay", sample: function (i) { return SAMPLE_ONE[i % SAMPLE_ONE.length]; },
      onCode: function (code) {
        var f = byCode(code);
        if (f.kind === "here") { setTimeout(function () { askQty(f.r.id, { fromScan: true }); }, 700); return { name: f.r.desc, sub: f.r.counted != null ? (f.r.who === "me" ? "Ya contaste " : whoOf(f.r.who).short + " ya contó ") + f.r.counted : "Falta contar" }; }
        if (f.kind === "other") { setTimeout(function () { other(f.o.id); }, 700); return { name: f.o.desc, sub: "Está en " + f.o.from, icon: "map-pin" }; }
        return { name: "Ningún producto tiene el código " + code, tone: "error", actions: [{ label: "Encontrado sin producto", fn: function () { found(code); } }] };
      } };
  }
  function runOpts() {
    var added = {};
    return { title: "Contar escaneando", continuous: true, hint: "Cada lectura suma 1. Sigue abierta hasta que la cierres.", sample: function (i) { return SAMPLE_RUN[i % SAMPLE_RUN.length]; },
      onCode: function (code) {
        var f = byCode(code);
        if (f.kind === "here") {
          var r = f.r; r.counted = (r.counted || 0) + 1; r.who = "me"; r.when = "11:45"; r.pending = FB.offline(); added[r.id] = (added[r.id] || 0) + 1;
          return { name: r.desc, sub: "+1 · lleva " + r.counted + " " + r.unit, n: r.counted };
        }
        if (f.kind === "other") return { name: f.o.desc, sub: "Está en " + f.o.from + (f.o.counted ? ", y ya se contó ahí" : ""), icon: "map-pin", tone: "error", actions: [{ label: "Pasarlo acá", fn: function () { other(f.o.id); } }] };
        return { name: "Ningún producto tiene el código " + code, tone: "error", actions: [{ label: "Encontrado sin producto", fn: function () { found(code); } }] };
      },
      onClose: function (why, reads) { render(); var n = Object.keys(added).length; added = {}; if (n) FB.toast("Contaste escaneando: " + n + (n === 1 ? " producto" : " productos"), { ok: true }); } };
  }

  /* ---------------- El conteo: «…», descartar, revisar ---------------- */
  function moreMenu() {
    var off = FB.offline();
    FB.menu({ title: "Conteo de " + SEC.name, subtitle: counted().length + " de " + ROWS.length + " contados", items: [
      // 16 · R4.8: también desde «Otras cosas», para lo que no tiene código
      { icon: "circle-help", label: "Encontrado sin producto", sub: "Lo que no está en el catálogo, aunque no tenga código", onClick: function () { found(null); } },
      { icon: "history", label: "Historial de conteos", onClick: function () { FB.go("count-history"); } },
      "sep",
      { icon: "trash-2", label: "Descartar el conteo", danger: true, disabled: off, why: off ? "Necesita conexión" : "Se pierde lo contado; el stock no cambia", onClick: discard }
    ] });
  }
  function discard() {
    var n = counted().length + FOUND.length;
    var s = FB.sheet({ title: "¿Descartar el conteo?", icon: "trash-2", tone: "danger", body: '<p class="t-body" style="margin:0">Se pierden los <b>' + n + " renglones</b> contados de " + SEC.name + ", también los de Ana. El stock no cambia.</p>",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-a="ok">Descartar ' + n + " renglones</button>" });
    $('[data-a="ok"]', s.el).addEventListener("click", function () { var b = this; FB.busy(b, 600, null, function () { s.close("ok"); S.discarded = true; render(); FB.toast("Descartaste el conteo de " + SEC.name, { ok: true }); }); });
  }
  function review() {
    if (FB.offline()) return;
    var left = todo().length;
    if (left) {
      var s = FB.sheet({ title: "Faltan " + left + " por contar", icon: "list-checks", body: '<p class="t-body" style="margin:0">Podés revisar igual: lo que no se contó no cambia su stock.</p>',
        foot: '<button class="btn btn-plain" data-close>Seguir contando</button><button class="btn btn-primary" data-a="ok">Revisar igual</button>' });
      $('[data-a="ok"]', s.el).addEventListener("click", function () { s.close("ok"); FB.go("count-review"); });
    } else FB.go("count-review");
  }


  /* 15 · R6.6: una copia vieja avisa de cuándo es y ofrece «Ponerla al día con datos», con cuánto va a bajar;
     se sigue trabajando con la que hay. Estado de la maqueta: ?copy=old */
  function copyNotice() {
    if (new URLSearchParams(location.search).get("copy") !== "old") return "";
    return '<div class="notice urgent" data-copy-old style="margin-bottom:12px;align-items:center;flex-wrap:wrap">' + FB.icon("database", "icon") + '<span class="grow">Copia del 03/12</span>' +
      '<button class="help-q" data-help="Pasaron más de 3 días sin ponerse al día por Wi-Fi. Podés seguir trabajando con la que hay." data-help-title="La copia" aria-label="Por qué avisa">?</button>' +
      '<button class="btn sm' + (FB.offline() ? " is-offline-dim" : "") + '" data-copy-update style="flex-basis:100%"' + (FB.offline() ? ' title="Necesita conexión"' : "") + '>Ponerla al día con datos · 1,2 MB</button></div>';
  }
  function wireCopy(root) {
    var b = root.querySelector("[data-copy-update]"); if (!b) return;
    b.addEventListener("click", function () { FB.busy(b, 900, null, function () { var n = root.querySelector("[data-copy-old]"); if (n) n.remove(); FB.toast("La copia quedó al día", { ok: true }); }); });
  }
  function copyState() {
    FB.addState({ id: "copy", label: "La copia del dispositivo", value: new URLSearchParams(location.search).get("copy") || "fresh", options: [["fresh", "Al día"], ["old", "Vieja: de hace 5 días (15 · R6.6)"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.set("copy", v); location.href = u.toString(); } });
  }

  /* ---------------- Arranque ---------------- */
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    copyState(); var cp = $("[data-copy]"); cp.innerHTML = copyNotice(); FB.decorate(cp); wireCopy(cp);
    render();
    var inp = $("#cn-q"), clr = $('[data-act="clear-q"]');
    if (inp) {
      inp.addEventListener("input", function () { clr.hidden = !inp.value; S.q = inp.value; renderList(); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { var f = byCode(inp.value.trim()); if (f.kind === "here") { inp.blur(); askQty(f.r.id); } else if (f.kind === "other") other(f.o.id); } });
      clr.addEventListener("click", function (e) { e.preventDefault(); clearQuery(); renderList(); });
      $('[data-act="scan"]').addEventListener("click", scan);
      $('[data-act="review"]').addEventListener("click", review);
      $('[data-act="more"]').addEventListener("click", moreMenu);
    }
    FB.on(function () { render(); });
    FB.addState({ id: "sector", label: "El sector", value: S.empty ? "empty" : "open", options: [["open", "Sanitarios · 18 de 26"], ["empty", "Sin productos todavía"]], onChange: function (v) { FB.reloadWith("sector", v); } });
    FB.addState({ id: "new", label: "El conteo", value: S.fresh0 ? "1" : "", options: [["", "Sanitarios, abierto: 18 de 26"], ["1", "Recién empezado"]], onChange: function (v) { FB.reloadWith("new", v); } });
    FB.addState({ id: "offer", label: "Al escanear", value: S.offer ? "1" : "", options: [["", "Un código de un producto"], ["1", "Un código que no es de ningún producto"]], onChange: function (v) { FB.reloadWith("offer", v); } });
    if (S.fresh0) FB.toast("Empezaste el conteo de " + SEC.name + ": no se ve el stock mientras contás");
    FB.addState({ id: "lost", label: "Al volver la conexión", value: S.lost ? "1" : "0", options: [["0", "Todo se mandó"], ["1", "Se perdieron 3 renglones"]], onChange: function (v) { FB.reloadWith("lost", v); } });
  });
})();
