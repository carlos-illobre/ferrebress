/* Catálogo → Duplicados (07 · pantalla 3, R11). «Es el mismo» abre Unir (merge.js); al unir se queda en
   la cola y sigue con la próxima, con «Ver la ficha» y «Deshacer» en la tostada (R12.11). Estados por la dirección: ?ai=ok|cap|nokey|credit|down|off,
   ?dups=none (sin sugerencias), ?search=other (otra persona ya está buscando), ?race=1 (la primera
   respuesta llega tarde: «Ya la resolvió otra persona»), ?merge=applying (no se puede unir ahora). */
(function () {
  "use strict";
  var CAT = window.CAT, PH = CAT.PH;
  var Q = new URLSearchParams(location.search);
  var FB, $, $$;
  var MOTIVES = [
    ["barcode", "Mismo código de barras"], ["desc", "Misma descripción"],
    ["same", "Claude: es el mismo"], ["maybe", "Claude: puede ser"]
  ];
  var MNAME = {}; MOTIVES.forEach(function (m) { MNAME[m[0]] = m[1]; });
  var RANK = { barcode: 0, desc: 1, same: 2, maybe: 3 };
  var SUGG = Q.get("dups") === "none" ? [] : [
    { id: "d1", a: "disc", b: "disc2", motive: "barcode" },
    { id: "d2", a: "tapeel", b: "tapeel2", motive: "desc" },
    { id: "d3", a: "screws", b: "screws2", motive: "same", why: "Es el mismo tornillo autoperforante 8 × 1\" con punta mecha, en caja de 100: cambia solo cómo está escrito." },
    { id: "d4", a: "nails", b: "nails2", motive: "same", why: "Los dos son clavos punta París de 2\" de Acindar; uno se vende por kilo y el otro en bolsa de 1 kg." },
    { id: "d5", a: "wrench", b: "wrench2", motive: "maybe", why: "Misma marca y medida; uno dice «cromo vanadio» y el otro no: puede ser el mismo o una línea mejor." },
    { id: "d6", a: "lamp", b: "lamp12b", motive: "maybe", why: "12 W, rosca E27 y luz fría (6500 K) en los dos, pero son de marcas distintas." }
  ];
  var S = { filter: "", sel: null, later: [], race: Q.get("race") === "1", search: null, ai: Q.get("ai") || "ok" };
  var AI_TEXT = {
    cap: "Solo con reglas: se alcanzó el tope de la IA de este mes.",
    nokey: "Solo con reglas: falta cargar la clave de la IA.",
    credit: "Solo con reglas: la cuenta de la IA se quedó sin crédito.",
    down: "Solo con reglas: Claude no contesta.",
    off: "Solo con reglas: la IA está apagada."
  };

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn sm" data-act="search" data-key="B"><i class="icon-s" data-icon="search"></i>Buscar duplicados</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML =
    '<div class="dup">' +
    '<div class="dup-left">' +
    '  <div class="dup-top"><div class="dup-count"><span class="n"></span><span class="l"></span></div><div class="dup-filters"></div></div>' +
    '  <div class="dup-slot"></div>' +
    '  <div class="dup-list" role="listbox" aria-label="Las sugerencias"></div>' +
    "</div>" +
    '<section class="card raised cmp" aria-label="La sugerencia"><div class="cmp-body"></div><div class="cmp-foot"></div></section>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Datos ---------------- */
  function P(id) { return CAT.PROD[id]; }
  function pending() {
    return SUGG.filter(function (s) { return P(s.a) && P(s.b); }).sort(function (x, y) {
      // 07 · R11.11: las «Claude: puede ser» van al final de la cola, también detrás de las dejadas para «Después»
      var mx = x.motive === "maybe", my = y.motive === "maybe";
      if (mx !== my) return mx ? 1 : -1;
      var lx = S.later.indexOf(x.id), ly = S.later.indexOf(y.id);
      if ((lx >= 0) !== (ly >= 0)) return lx >= 0 ? 1 : -1;
      if (lx >= 0) return lx - ly;
      return RANK[x.motive] - RANK[y.motive];
    });
  }
  function shown() { return pending().filter(function (s) { return !S.filter || s.motive === S.filter; }); }
  function supOf(p) { return (p.s || []).map(function (e) { return CAT.SUP[e.sid].name; }).join(", "); }
  function costOf(p) {
    var u = CAT.inUse(p);
    if (!u) return "sin costo";
    return CAT.money2(u.c.value) + " · lista del " + CAT.short(u.c.list.date) + (u.c.old ? " (vieja)" : "");
  }
  var FIELDS = [
    ["Marca", function (p) { return p.brand; }],
    ["Código de barras", function (p) { return p.barcode || "Sin código"; }, function (p) { return CAT.bare(p.barcode); }],
    ["Proveedor", function (p) { return supOf(p) + " · " + (p.s && p.s[0] ? p.s[0].code : ""); }],
    ["Costo", costOf],
    ["Unidad", function (p) { return p.unit; }],
    ["Stock", function (p) { return p.uncounted ? "sin contar" : FB.qty(p.stock || 0, p.unit); }]
  ];

  /* ---------------- La lista ---------------- */
  function renderCounts() {
    var all = pending();
    $(".dup-count .n").textContent = all.length;
    $(".dup-count .l").textContent = all.length === 1 ? "pendiente" : "pendientes";
    if (FB.setCount) FB.setCount("duplicates", all.length);
    // 1.5: los cuatro motivos, en un desplegable chico en vez de cinco chips (07 · pantalla 3)
    $(".dup-filters").innerHTML = '<select class="select dup-filter" data-key="F" aria-label="Qué motivo"><option value="">Todas · ' + all.length + "</option>" +
      MOTIVES.map(function (m) { var n = all.filter(function (s) { return s.motive === m[0]; }).length; return '<option value="' + m[0] + '"' + (S.filter === m[0] ? " selected" : "") + (n ? "" : " disabled") + ">" + m[1] + " · " + n + "</option>"; }).join("") + "</select>";
    $(".dup-filter").addEventListener("change", function () { S.filter = this.value; renderList(); markSel(); });
    FB.decorate($(".dup-filters"));
  }
  function rowHtml(s) {
    var a = P(s.a), b = P(s.b);
    return '<button class="dup-row' + (s.id === S.sel ? " is-open" : "") + (S.later.indexOf(s.id) >= 0 ? " is-later" : "") + '" data-id="' + s.id + '" role="option">' +
      '<span class="pair"><span>' + FB.esc(a.desc) + '</span><span class="vs">y</span><span>' + FB.esc(b.desc) + "</span></span>" +
      '<span class="meta"><span class="motive ' + s.motive + '">' + MNAME[s.motive] + "</span>" + FB.esc(supOf(a)) + " · " + FB.esc(supOf(b)) + (S.later.indexOf(s.id) >= 0 ? " · para después" : "") + "</span></button>";
  }
  function renderSlot() {
    var h = "";
    if (S.search) {
      var pc = Math.round(S.search.done / S.search.total * 100);
      h += '<div class="notice dup-search">' + '<div class="row">' + FB.icon("search", "icon-s") + '<span class="grow">' + (S.search.other ? "Marcos Paz pidió buscar duplicados: " : "Buscando duplicados: ") + FB.thousands(S.search.done) + " de " + FB.thousands(S.search.total) + " productos</span>" +
        (S.search.other ? "" : '<button class="btn sm btn-plain" data-act="cancel-search" data-key="C">Cancelar</button>') + "</div>" +
        '<div class="meter"><b style="transform:scaleX(' + pc / 100 + ')"></b></div></div>';
    }
    if (AI_TEXT[S.ai]) h += '<div class="notice dup-ai' + (S.ai === "off" ? "" : " urgent") + '">' + FB.icon(S.ai === "off" ? "bot" : "circle-alert", "icon-s") + '<span class="grow">' + AI_TEXT[S.ai] + " Siguen las sugerencias por código de barras y por descripción igual" + (S.ai === "off" ? "." : "; nada se frena.") + "</span></div>";
    $(".dup-slot").innerHTML = h; FB.decorate($(".dup-slot"));
    $(".dup-slot").style.display = h ? "" : "none";
  }
  var list;
  function renderList() {
    var rows = shown(), box = $(".dup-list");
    renderCounts();
    if (!pending().length) {
      box.innerHTML = "";
    } else if (!rows.length) {
      box.innerHTML = '<div class="empty" style="padding:32px 12px"><div class="t-section">No queda ninguna «' + MNAME[S.filter] + '»</div><button class="btn" data-act="clear-filter" data-key="Z">Ver todas</button></div>';
    } else box.innerHTML = rows.map(rowHtml).join("");
    FB.decorate(box);
    if (!rows.some(function (s) { return s.id === S.sel; })) S.sel = rows[0] ? rows[0].id : null;
    $$(".dup-row", box).forEach(function (r) { r.classList.toggle("is-open", r.dataset.id === S.sel); });
    renderCmp();
  }

  /* ---------------- La comparación ---------------- */
  function card(p, other) {
    var ph = p.photo ? '<span class="ph"><img src="' + PH + p.photo + '.webp" alt=""></span>' : '<span class="ph">Sin foto</span>';
    return '<div class="cmp-card"><div class="top">' + ph + '<div style="min-width:0"><div class="desc">' + FB.esc(p.desc) + '</div><div class="sup">' + (p.discontinued ? '<span class="pill urgent" style="height:20px;font-size:12px;margin-right:6px">Dado de baja</span>' : "") + "de " + FB.esc(supOf(p)) + "</div>" +
      '<a class="link" href="../products/index.html?p=' + p.id + '" style="font-size:13px;display:inline-block;margin-top:4px">Ver su ficha</a></div></div>' +
      "<dl>" + FIELDS.map(function (f) {
        var key = f[2] || f[1], diff = String(key(p)) !== String(key(other));
        return '<div class="r ' + (diff ? "is-diff" : "is-same") + '"><dt>' + f[0] + "</dt><dd>" + FB.esc(f[1](p)) + "</dd></div>";
      }).join("") + "</dl></div>";
  }
  function renderCmp() {
    var body = $(".cmp-body"), foot = $(".cmp-foot");
    var s = SUGG.filter(function (x) { return x.id === S.sel; })[0];
    if (!pending().length) {
      body.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("merge", "icon-xl") + '</div><div class="t-section">No hay duplicados para mirar</div><p style="max-width:420px">Cuando una lista trae un producto que puede ser otro que ya tenés, aparece acá para que decidas. También se puede buscar en todo el catálogo.</p>' +
        (S.search ? "" : '<button class="btn btn-primary" data-act="search">' + FB.icon("search", "icon-s") + "Buscar duplicados</button>") + "</div>";
      foot.hidden = true; FB.decorate(body); return;
    }
    if (!s) { body.innerHTML = ""; foot.hidden = true; return; }
    var a = P(s.a), b = P(s.b);
    foot.hidden = false;
    body.innerHTML =
      '<div class="cmp-why"><span class="motive ' + s.motive + '" style="height:28px;font-size:13px;padding:0 12px">' + (s.motive === "same" || s.motive === "maybe" ? FB.icon("bot", "icon-s") : FB.icon(s.motive === "barcode" ? "scan-barcode" : "equal", "icon-s")) + MNAME[s.motive] + "</span>" +
      '<div class="q">' + (s.why ? "«" + FB.esc(s.why) + "»" : s.motive === "barcode" ? "<b>" + FB.esc(a.barcode) + "</b>" : "Se escriben igual") + "</div>" +
      '<button class="help-q" data-help="#help-dup" data-help-title="Comparar" aria-label="Cómo se compara">?</button></div>' +
      '<template id="help-dup"><p>Lo que es <b>distinto</b> entre los dos va resaltado en amarillo; lo igual, en gris.</p>' + (s.motive === "same-desc" || s.motive === "desc" ? "<p>«Misma descripción»: escritas igual, sin mirar mayúsculas, acentos ni signos.</p>" : "") + (s.motive === "maybe" ? "<p>Claude no está seguro: ante la duda, dejala para después.</p>" : "") + "<p><b>↑ ↓</b> pasan a otra sugerencia.</p></template>" +
      '<div class="cmp-cols">' + card(a, b) + card(b, a) + "</div>" +
      (a.unit !== b.unit ? '<div class="notice urgent">' + FB.icon("circle-alert", "icon-s") + '<span class="grow">Tienen distinta unidad (' + a.unit + " y " + b.unit + "): para unirlos hay que igualarla en una de las fichas.</span></div>" : "");
    // 07 · R11.11: en una «Claude: puede ser», «Después» es el botón principal; ante la duda, conviene dejarla
    var maybe = s.motive === "maybe";
    foot.innerHTML =
      '<button class="btn ' + (maybe ? "" : "btn-primary") + '" data-act="same" data-key="M">' + FB.icon("merge", "icon-s") + "Es el mismo</button>" +
      '<button class="btn" data-act="different" data-key="D">' + FB.icon("equal-not", "icon-s") + "Son distintos</button>" +
      '<button class="btn ' + (maybe ? "btn-primary" : "btn-plain") + '" data-act="later" data-key="P">' + FB.icon("clock", "icon-s") + "Después</button>" +
      (maybe ? '<span class="quieter">Ante la duda, después</span>' : "");
    FB.decorate(body); FB.decorate(foot);
  }
  function select(id) {
    S.sel = id;
    $$(".dup-row").forEach(function (r) { r.classList.toggle("is-open", r.dataset.id === id); });
    renderCmp();
  }

  /* ---------------- Respuestas ---------------- */
  function current() { return SUGG.filter(function (x) { return x.id === S.sel; })[0]; }
  function nextAfter(id) { var r = shown(), i = r.map(function (x) { return x.id; }).indexOf(id); var n = r[i + 1] || r[i - 1]; return n ? n.id : null; }
  function raced(s) {
    if (!S.race) return false;
    S.race = false;
    var nx = nextAfter(s.id);
    SUGG.splice(SUGG.indexOf(s), 1); S.sel = nx; renderList(); markSel();
    FB.toast("Ya la resolvió otra persona: Marcos Paz dijo «Son distintos». La lista está al día.", { icon: "info" });
    return true;
  }
  function answer(kind) {
    var s = current(); if (!s || FB.offline()) return;
    if (raced(s)) return;
    if (kind === "same") {
      // Se queda en la cola y sigue con la próxima sugerencia (07 · R12.11)
      var nxm = nextAfter(s.id), ix = SUGG.indexOf(s);
      FB.openMerge({ a: s.a, b: s.b,
        onDone: function () { SUGG.splice(SUGG.indexOf(s), 1); S.sel = nxm; renderList(); markSel(); },
        onUndo: function () { if (SUGG.indexOf(s) < 0) SUGG.splice(ix, 0, s); S.sel = s.id; renderList(); markSel(); },
        undoText: "Quedaron separados: la sugerencia volvió a la lista" });
      return;
    }
    var nx = nextAfter(s.id);
    if (kind === "later") {
      S.later = S.later.filter(function (x) { return x !== s.id; }); S.later.push(s.id);
      S.sel = nx && nx !== s.id ? nx : s.id; renderList(); markSel();
      FB.toast("Queda para después, al final de la lista", { icon: "clock" });
      return;
    }
    var idx = SUGG.indexOf(s);
    leave(function () {
      SUGG.splice(idx, 1); S.sel = nx; renderList(); markSel();
      FB.toast("Son distintos: no vuelve a aparecer", { undo: function () { SUGG.splice(idx, 0, s); S.sel = s.id; renderList(); markSel(); } });
    });
  }
  function leave(fn) {
    var c = $(".cmp");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return fn();
    c.classList.add("is-leaving"); setTimeout(function () { c.classList.remove("is-leaving"); fn(); }, 160);
  }
  function markSel() { var r = $('.dup-row[data-id="' + S.sel + '"]'); if (r && !document.body.classList.contains("mouse-mode")) FB.mark(r, list); }

  /* ---------------- Buscar duplicados (R11.5) ---------------- */
  var timer = null;
  function startSearch(other) {
    if (S.search) { FB.toast(S.search.other ? "Ya hay una búsqueda en marcha: la pidió Marcos Paz" : "Ya está buscando", { icon: "info" }); return; }
    S.search = { done: other ? 1812 : 0, total: 3812, other: !!other };
    renderSlot(); renderCmp();
    timer = setInterval(function () {
      S.search.done = Math.min(S.search.total, S.search.done + 274);
      if (S.search.done >= S.search.total) {
        clearInterval(timer); timer = null;
        var wasOther = S.search.other; S.search = null; renderSlot();
        renderList();
        FB.toast((wasOther ? "Terminó la búsqueda de Marcos Paz" : "Terminó la búsqueda") + ": no hay sugerencias nuevas", { ok: true });
        return;
      }
      renderSlot();
    }, 450);
  }
  function cancelSearch() {
    if (!S.search) return;
    clearInterval(timer); timer = null; S.search = null; renderSlot(); renderCmp();
    FB.toast("Se canceló la búsqueda. Lo que ya había encontrado queda.", { icon: "info" });
  }

  /* ---------------- Eventos ---------------- */
  document.addEventListener("fb:ready", function () {
    // 1.5: con la letra ya cargada, la píldora de la pestaña elegida se vuelve a medir (el número la ensancha)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { var t = document.querySelector(".tabs .tab.is-active"), k = document.querySelector(".tabs .tab-ink"); if (t && k) { k.style.width = t.offsetWidth + "px"; k.style.transform = "translateX(" + t.offsetLeft + "px)"; } });
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    if (!FB.can("mergeProducts")) return; // sin «Unir productos» el marco muestra que no tiene permiso (R16.1)
    list = FB.list($(".dup-list"), { rows: ".dup-row", onEnter: function (el) { select(el.dataset.id); } });
    var prevMark = FB.onMark;
    FB.onMark = function (el, ctx) { if (prevMark) prevMark(el, ctx); if (el && el.classList && el.classList.contains("dup-row")) select(el.dataset.id); };
    S.sel = Q.get("s") || null;
    renderSlot(); renderList();
    if (Q.get("search") === "other") startSearch(true);
    setTimeout(markSel, 60);

    document.addEventListener("click", function (e) {
      var r = e.target.closest(".dup-row"); if (r) { select(r.dataset.id); return; }
      var f = e.target.closest("[data-f]"); if (f && f.closest(".dup-filters")) { S.filter = f.dataset.f; renderList(); markSel(); return; }
      var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      switch (b.dataset.act) {
        case "search": startSearch(false); break;
        case "cancel-search": cancelSearch(); break;
        case "clear-filter": S.filter = ""; renderList(); markSel(); break;
        case "same": case "different": case "later": answer(b.dataset.act); break;
      }
    });
    // Alt F recorre los motivos del filtro (la tecla queda en «Todas»)
    FB.onKey = function (e) {
      if (e.altKey && (e.key === "f" || e.key === "F") && !FB.top()) {
        e.preventDefault();
        var opts = [""].concat(MOTIVES.map(function (m) { return m[0]; }).filter(function (m) { return pending().some(function (s) { return s.motive === m; }); }));
        S.filter = opts[(opts.indexOf(S.filter) + 1) % opts.length]; renderList(); markSel();
        return true;
      }
    };
    FB.addState({ id: "ai", label: "La IA de duplicados", value: S.ai, options: [["ok", "Andando"], ["cap", "Se alcanzó el tope del mes"], ["nokey", "Falta la clave"], ["credit", "Sin crédito"], ["down", "Claude no contesta"], ["off", "Apagada en Administración"]],
      onChange: function (v) { S.ai = v; renderSlot(); } });
    FB.addState({ id: "dups", label: "Las sugerencias", value: Q.get("dups") || "some", options: [["some", "Hay 6"], ["none", "No hay ninguna"]], onChange: function (v) { var u = new URL(location.href); if (v === "none") u.searchParams.set("dups", "none"); else u.searchParams.delete("dups"); location.href = u.toString(); } });
    FB.addState({ id: "race", label: "Al contestar", value: S.race ? "1" : "0", options: [["0", "Llega primero"], ["1", "Otra persona ya la contestó"]], onChange: function (v) { S.race = v === "1"; } });
    FB.addState({ id: "search", label: "Buscar duplicados", value: "idle", options: [["idle", "Quieta"], ["other", "La pidió otra persona"]], onChange: function (v) { if (v === "other") startSearch(true); } });
    FB.addState({ id: "merge", label: "Al unir", value: Q.get("merge") || "ok", options: [["ok", "Se puede"], ["applying", "Se está aplicando una lista"]], onChange: function (v) { var u = new URL(location.href); if (v === "ok") u.searchParams.delete("merge"); else u.searchParams.set("merge", v); location.href = u.toString(); } });
    FB.on(function () { renderSlot(); renderList(); });
  });
})();
