/* Catálogo → Duplicados en el celular (07 · pantalla 3, R11). La cola de sugerencias es una lista; tocar una
   abre la comparación (una página, dos columnas: lo distinto en amarillo) con «Es el mismo», «Son distintos»
   y «Después» abajo, a mano del pulgar. «Es el mismo» abre Unir (merge.js); al unir, la persona se queda en
   la cola: la comparación pasa sola a la próxima, con la tostada «Se unieron» (R12.11). Las mismas seis
   sugerencias que ../../desktop/duplicates/. Estados: ?ai=ok|cap|nokey|credit|down|off, ?dups=none,
   ?search=other, ?race=1, ?merge=applying. */
(function () {
  "use strict";
  var CAT = window.CAT, PH = CAT.PH;
  var Q = new URLSearchParams(location.search);
  var FB, $, $$;
  var MOTIVES = [["barcode", "Mismo código de barras"], ["desc", "Misma descripción"], ["same", "Claude: es el mismo"], ["maybe", "Claude: puede ser"]];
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
  var S = { filter: "", later: [], race: Q.get("race") === "1", search: null, ai: Q.get("ai") || "ok" };
  var AI_TEXT = {
    cap: "Solo con reglas: se alcanzó el tope de la IA de este mes.",
    nokey: "Solo con reglas: falta cargar la clave de la IA.",
    credit: "Solo con reglas: la IA se quedó sin crédito.",
    down: "Solo con reglas: Claude no contesta.",
    off: "Solo con reglas: la IA está apagada."
  };

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Buscar duplicados y filtrar"><i class="icon" data-icon="ellipsis"></i></button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="dup-top"><div class="dup-head"><span class="n"></span><span class="l"></span></div><div class="dup-filters"></div></div><div class="dup-slot"></div><div class="dup-list"></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Datos ---------------- */
  function P(id) { return CAT.PROD[id]; }
  function pending() {
    return SUGG.filter(function (s) { return P(s.a) && P(s.b); }).sort(function (x, y) {
      // 07, en el celular: las «Claude: puede ser» van al final de la cola, aun después de las dejadas para después
      if ((x.motive === "maybe") !== (y.motive === "maybe")) return x.motive === "maybe" ? 1 : -1;
      var lx = S.later.indexOf(x.id), ly = S.later.indexOf(y.id);
      if ((lx >= 0) !== (ly >= 0)) return lx >= 0 ? 1 : -1;
      if (lx >= 0) return lx - ly;
      return RANK[x.motive] - RANK[y.motive];
    });
  }
  function shown() { return pending().filter(function (s) { return !S.filter || s.motive === S.filter; }); }
  function supOf(p) { return (p.s || []).map(function (e) { return CAT.SUP[e.sid].name; }).join(", "); }
  function costOf(p) { var u = CAT.inUse(p); if (!u) return "sin costo"; return CAT.money2(u.c.value) + " · lista del " + CAT.short(u.c.list.date) + (u.c.old ? " (vieja)" : ""); }
  var FIELDS = [
    ["Marca", function (p) { return p.brand; }],
    ["Código de barras", function (p) { return p.barcode || "Sin código"; }, function (p) { return CAT.bare(p.barcode); }],
    ["Proveedor", function (p) { return supOf(p) + " · " + (p.s && p.s[0] ? p.s[0].code : ""); }],
    ["Costo", costOf],
    ["Unidad", function (p) { return p.unit; }],
    ["Stock", function (p) { return p.uncounted ? "sin contar" : FB.qty(p.stock || 0, p.unit); }]
  ];

  /* ---------------- La cola ---------------- */
  function renderSlot() {
    var h = "";
    if (S.search) {
      h += '<div class="notice dup-search"><div class="row">' + FB.icon("search", "icon-s") + '<span class="grow">' + (S.search.other ? "Marcos Paz pidió buscar: " : "Buscando duplicados: ") + FB.thousands(S.search.done) + " de " + FB.thousands(S.search.total) + "</span>" +
        (S.search.other ? "" : '<button class="btn sm" data-act="cancel-search">Cancelar</button>') + '</div><div class="meter"><b style="transform:scaleX(' + S.search.done / S.search.total + ')"></b></div></div>';
    }
    if (AI_TEXT[S.ai]) h += '<div class="notice' + (S.ai === "off" ? "" : " urgent") + '">' + FB.icon(S.ai === "off" ? "bot" : "circle-alert", "icon-s") + '<span class="grow">' + AI_TEXT[S.ai] + " Siguen las de código de barras y descripción.</span></div>";
    var el = $(".dup-slot"); el.innerHTML = h; el.hidden = !h; FB.decorate(el);
  }
  function rowHtml(s) {
    var a = P(s.a), b = P(s.b), later = S.later.indexOf(s.id) >= 0;
    return '<button class="dup-row' + (later ? " is-later" : "") + '" data-id="' + s.id + '"><span class="pair"><span class="k">1</span><span class="d">' + FB.esc(a.desc) + '</span><span class="k">2</span><span class="d">' + FB.esc(b.desc) + "</span></span>" +
      '<span class="meta"><span class="motive ' + s.motive + '">' + MNAME[s.motive] + "</span>" + FB.esc(supOf(a)) + " · " + FB.esc(supOf(b)) + (later ? " · para después" : "") + "</span></button>";
  }
  function renderList() {
    var all = pending(), rows = shown();
    $(".dup-head .n").textContent = all.length ? all.length : "";
    $(".dup-head .l").textContent = all.length ? (all.length === 1 ? "pendiente" : "pendientes") : "";
    $(".dup-head").hidden = !all.length;
    if (FB.setCount) FB.setCount("duplicates", all.length);
    var f = $(".dup-filters");
    // 1.5: el motivo se elige en un desplegable chico, sin desplazarse al costado
    f.innerHTML = all.length ? '<select class="select dup-filter" aria-label="Qué motivo"><option value="">Todas · ' + all.length + "</option>" +
      MOTIVES.map(function (m) { var n = all.filter(function (s) { return s.motive === m[0]; }).length; return n ? '<option value="' + m[0] + '"' + (S.filter === m[0] ? " selected" : "") + ">" + m[1] + " · " + n + "</option>" : ""; }).join("") + "</select>" : "";
    var sel = f.querySelector("select"); if (sel) sel.addEventListener("change", function () { S.filter = sel.value; renderList(); });
    var box = $(".dup-list");
    if (!all.length) box.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("merge", "icon-xl") + '</div><div class="t-section">No hay duplicados para mirar</div><p>Cuando una lista trae un producto que puede ser otro que ya tenés, aparece acá para que decidas.</p>' + (S.search ? "" : '<button class="btn btn-dark" data-act="search">' + FB.icon("search", "icon-s") + "Buscar duplicados</button>") + "</div>";
    else if (!rows.length) box.innerHTML = '<div class="empty"><div class="t-section">No queda ninguna «' + MNAME[S.filter] + '»</div><button class="btn" data-act="clear-filter">Ver todas</button></div>';
    else box.innerHTML = '<div class="card" style="padding:0;overflow:hidden">' + rows.map(rowHtml).join("") + "</div>";
    FB.decorate(f); FB.decorate(box);
  }

  /* ---------------- La comparación (una página) ---------------- */
  var cmp = null;
  function cell(p, other, f) {
    var key = f[2] || f[1], diff = String(key(p)) !== String(key(other));
    return '<div class="v ' + (diff ? "is-diff" : "is-same") + '">' + FB.esc(f[1](p)) + "</div>";
  }
  function cmpBody(s) {
    var a = P(s.a), b = P(s.b), rows = shown(), i = rows.indexOf(s);
    function hd(p) { return '<div class="hd"><span class="ph">' + (p.photo ? '<img src="' + PH + p.photo + '.webp" alt="">' : "Sin foto") + '</span><div class="desc">' + FB.esc(p.desc) + "</div>" + (p.discontinued ? '<span class="pill urgent sm">Dado de baja</span>' : "") + '<button class="link-btn" data-see="' + p.id + '">Ver su ficha</button></div>'; }
    return '<div class="cmp-pos" style="margin:0 4px 8px">' + (i + 1) + " de " + rows.length + (S.filter ? " · " + MNAME[S.filter] : "") + "</div>" +
      '<div class="card cmp-why"><span class="motive ' + s.motive + '">' + FB.icon(s.motive === "same" || s.motive === "maybe" ? "bot" : s.motive === "barcode" ? "scan-barcode" : "equal", "icon-s") + MNAME[s.motive] + "</span>" +
      '<div class="q">' + (s.why ? "«" + FB.esc(s.why) + "»" : s.motive === "barcode" ? "<b>" + FB.esc(a.barcode) + "</b>" : "Se escriben igual") + "</div>" +
        '<button class="help-q" data-help="Lo distinto entre los dos va resaltado; lo igual, en gris.' + (s.motive === "desc" ? " «Misma descripción»: escritas igual, sin mirar mayúsculas, acentos ni signos." : "") + (s.motive === "maybe" ? " Claude no está seguro: ante la duda, dejala para después." : "") + '" data-help-title="Comparar" aria-label="Cómo se compara">?</button></div>' +
      '<div class="card cmp-grid" style="padding:0;overflow:hidden;margin-top:12px">' + hd(a) + hd(b) +
      FIELDS.map(function (f) { var diff = String((f[2] || f[1])(a)) !== String((f[2] || f[1])(b)); return '<div class="lbl' + (diff ? " is-diff" : "") + '">' + f[0] + "</div>" + cell(a, b, f) + cell(b, a, f); }).join("") + "</div>" +
      (a.unit !== b.unit ? '<div class="notice urgent" style="margin-top:12px">' + FB.icon("circle-alert", "icon-s") + '<span class="grow">Tienen distinta unidad (' + a.unit + " y " + b.unit + "): para unirlos hay que igualarla en una de las fichas.</span></div>" : "");
  }
  var CMP_FOOT = '<div class="foot-stack" style="gap:8px"><button class="btn btn-primary lg" data-ans="same">' + '<i class="icon-s" data-icon="merge"></i>Es el mismo</button><div class="foot-row"><button class="btn lg" data-ans="different"><i class="icon-s" data-icon="equal-not"></i>Son distintos</button><button class="btn lg" data-ans="later"><i class="icon-s" data-icon="clock"></i>Después</button></div></div>';
  // «Claude: puede ser»: «Después» es el botón principal (es fácil equivocarse comparando en el teléfono)
  var CMP_FOOT_MAYBE = '<div class="foot-stack" style="gap:8px"><button class="btn btn-primary lg" data-ans="later"><i class="icon-s" data-icon="clock"></i>Después</button><div class="foot-row"><button class="btn lg" data-ans="different"><i class="icon-s" data-icon="equal-not"></i>Son distintos</button><button class="btn lg" data-ans="same"><i class="icon-s" data-icon="merge"></i>Es el mismo</button></div></div>';
  function openCmp(id) {
    var s = SUGG.filter(function (x) { return x.id === id; })[0]; if (!s) return;
    cmp = FB.page({ title: "La sugerencia", back: "Duplicados", body: "", foot: CMP_FOOT, onClose: function () { cmp = null; } });
    cmp.el.classList.add("cmp-page"); cmp.sid = id;
    FB.decorate(cmp.foot);
    drawCmp();
    cmp.foot.addEventListener("click", function (e) { var b = e.target.closest("[data-ans]"); if (b) answer(b.dataset.ans); });
    cmp.body.addEventListener("click", function (e) { var b = e.target.closest("[data-see]"); if (b) FB.go("products", "push", "p=" + b.dataset.see); });
  }
  function drawCmp() { if (!cmp) return; var s = current(); if (!s) { cmp.close("done"); return; }
    var ft = s.motive === "maybe" ? CMP_FOOT_MAYBE : CMP_FOOT; if (cmp.foot.dataset.kind !== s.motive) { cmp.foot.innerHTML = ft; cmp.foot.dataset.kind = s.motive; FB.decorate(cmp.foot); }
    cmp.body.innerHTML = cmpBody(s); cmp.body.scrollTop = 0; FB.decorate(cmp.body); }
  function current() { return cmp ? SUGG.filter(function (x) { return x.id === cmp.sid; })[0] : null; }
  function nextAfter(id) { var r = shown(), i = r.map(function (x) { return x.id; }).indexOf(id); var n = r[i + 1] || r[i - 1]; return n && n.id !== id ? n.id : null; }
  // Pasar a la próxima sin salir de la comparación; si no queda ninguna, vuelve a la lista
  function advance(nx) {
    renderList();
    if (!cmp) return;
    if (!nx) { cmp.close("done"); return; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { cmp.sid = nx; drawCmp(); return; }
    cmp.el.classList.add("is-leaving");
    setTimeout(function () { if (!cmp) return; cmp.sid = nx; drawCmp(); cmp.el.classList.remove("is-leaving"); }, 170);
  }
  function answer(kind) {
    var s = current(); if (!s || FB.offline()) return;
    if (S.race) {
      S.race = false; var nr = nextAfter(s.id);
      SUGG.splice(SUGG.indexOf(s), 1); advance(nr);
      FB.toast("Ya la resolvió otra persona: Marcos Paz dijo «Son distintos». La lista está al día.", { icon: "info" });
      return;
    }
    var nx = nextAfter(s.id), ix = SUGG.indexOf(s);
    if (kind === "same") {
      FB.openMerge({ a: s.a, b: s.b,
        onDone: function () { SUGG.splice(SUGG.indexOf(s), 1); advance(nx); },
        onUndo: function () { if (SUGG.indexOf(s) < 0) SUGG.splice(ix, 0, s); renderList(); if (cmp) { cmp.sid = s.id; drawCmp(); } },
        undoText: "Quedaron separados: la sugerencia volvió a la lista" });
      return;
    }
    if (kind === "later") {
      S.later = S.later.filter(function (x) { return x !== s.id; }); S.later.push(s.id);
      advance(nx);
      FB.toast("Queda para después, al final de la lista", { icon: "clock" });
      return;
    }
    SUGG.splice(ix, 1); advance(nx);
    FB.toast("Son distintos: no vuelve a aparecer", { undo: function () { SUGG.splice(ix, 0, s); renderList(); if (cmp) { cmp.sid = s.id; drawCmp(); } } });
  }

  /* ---------------- Buscar duplicados (R11.5) ---------------- */
  var timer = null;
  function startSearch(other) {
    if (S.search) { FB.toast(S.search.other ? "Ya hay una búsqueda en marcha: la pidió Marcos Paz" : "Ya está buscando", { icon: "info" }); return; }
    S.search = { done: other ? 1812 : 0, total: 3812, other: !!other };
    renderSlot(); renderList();
    timer = setInterval(function () {
      S.search.done = Math.min(S.search.total, S.search.done + 274);
      if (S.search.done >= S.search.total) {
        clearInterval(timer); timer = null;
        var wasOther = S.search.other; S.search = null; renderSlot(); renderList();
        FB.toast((wasOther ? "Terminó la búsqueda de Marcos Paz" : "Terminó la búsqueda") + ": no hay sugerencias nuevas", { ok: true });
        return;
      }
      renderSlot();
    }, 450);
  }
  function cancelSearch() { if (!S.search) return; clearInterval(timer); timer = null; S.search = null; renderSlot(); renderList(); FB.toast("Se canceló la búsqueda. Lo que ya había encontrado queda.", { icon: "info" }); }
  function screenMenu() {
    FB.menu({ title: "Duplicados", items: [
      S.search ? (S.search.other ? { icon: "search", label: "Buscar duplicados", sub: "Ya está buscando: la pidió Marcos Paz", disabled: true } : { icon: "circle-x", label: "Cancelar la búsqueda", onClick: cancelSearch })
        : { icon: "search", label: "Buscar duplicados en todo el catálogo", sub: "Tarda unos minutos; podés seguir con otra cosa", net: true, onClick: function () { startSearch(false); } }
    ] });
  }

  /* ---------------- Eventos ---------------- */
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    if (!FB.can("mergeProducts")) return;
    renderSlot(); renderList();
    if (Q.get("search") === "other") startSearch(true);
    if (Q.get("s")) openCmp(Q.get("s"));
    document.addEventListener("click", function (e) {
      if (e.target.closest(".mock-states")) return;
      var r = e.target.closest(".dup-row"); if (r) { openCmp(r.dataset.id); return; }
      var f = e.target.closest("[data-f]"); if (f) { S.filter = f.dataset.f; renderList(); return; }
      var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      switch (b.dataset.act) {
        case "screen-more": screenMenu(); break;
        case "search": startSearch(false); break;
        case "cancel-search": cancelSearch(); break;
        case "clear-filter": S.filter = ""; renderList(); break;
      }
    });
    FB.addState({ id: "ai", label: "La IA de duplicados", value: S.ai, options: [["ok", "Andando"], ["cap", "Se alcanzó el tope del mes"], ["nokey", "Falta la clave"], ["credit", "Sin crédito"], ["down", "Claude no contesta"], ["off", "Apagada en Administración"]], onChange: function (v) { S.ai = v; renderSlot(); } });
    FB.addState({ id: "dups", label: "Las sugerencias", value: Q.get("dups") || "some", options: [["some", "Hay 6"], ["none", "No hay ninguna"]], onChange: function (v) { var u = new URL(location.href); if (v === "none") u.searchParams.set("dups", "none"); else u.searchParams.delete("dups"); location.href = u.toString(); } });
    FB.addState({ id: "race", label: "Al contestar", value: S.race ? "1" : "0", options: [["0", "Llega primero"], ["1", "Otra persona ya la contestó"]], onChange: function (v) { S.race = v === "1"; } });
    FB.addState({ id: "search", label: "Buscar duplicados", value: "idle", options: [["idle", "Quieta"], ["other", "La pidió otra persona"]], onChange: function (v) { if (v === "other") startSearch(true); } });
    FB.addState({ id: "merge", label: "Al unir", value: Q.get("merge") || "ok", options: [["ok", "Se puede"], ["applying", "Se está aplicando una lista"]], onChange: function (v) { var u = new URL(location.href); if (v === "ok") u.searchParams.delete("merge"); else u.searchParams.set("merge", v); location.href = u.toString(); } });
    FB.on(function () { renderSlot(); renderList(); });
  });
})();
