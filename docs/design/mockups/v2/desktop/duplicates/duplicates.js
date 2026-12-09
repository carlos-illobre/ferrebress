/* Versión 2 · Catálogo → Duplicados en la computadora (07 · pantalla 3, R11).
   A la izquierda, la cola: cuántas hay, el filtro por motivo y las sugerencias (las más seguras primero; las «Claude:
   puede ser» al final, detrás de las dejadas para «Después»). A la derecha, la elegida: los dos productos lado a lado,
   lo distinto marcado, el motivo con la frase de Claude y las tres respuestas.
   Teclado: ↑ ↓ recorren la cola; Alt + E «Es el mismo» (lleva a unir), Alt + S «Son distintos», Alt + D «Después»,
   Alt + B «Buscar duplicados». En el «…» de la sugerencia, abrir la ficha de uno o del otro; en el de la pantalla,
   «Buscar duplicados» y el filtro por motivo. */
(function () {
  "use strict";
  var PL = window.PL, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, queue = [], sel = null, filt = "", deferred = {}, searching = S["case"] === "searching" || S["case"] === "searching-other";
  var GROUP = { barcode: 0, desc: 1, "ai-same": 2, "ai-maybe": 4 };

  queue = S["case"] === "empty" ? [] : PL.SUGGESTIONS.map(function (s) { return Object.assign({}, s); });

  FB2.screen({
    id: "duplicates", part: "catalog", tab: "duplicates", title: "Duplicados", icon: "copy", perm: "Unir productos", permWhat: "ver los duplicados",
    sub: "Productos que pueden ser el mismo artículo de dos proveedores. Nada se une solo: decidís vos.",
    cases: [["searching", "Buscando duplicados"], ["searching-other", "Otra persona está buscando"], ["ai-cap", "Tope de la IA alcanzado"], ["ai-off", "IA apagada"], ["ai-nokey", "Falta la clave de la IA"], ["resolved", "Otra persona ya la contestó"], ["unit", "Una con distinta unidad, elegida"], ["empty", "Sin sugerencias"]],
    dots: function () {
      return [{ label: "Buscar duplicados", icon: "arrow-sync", key: "B", net: true, act: startSearch }, { sep: true }, { head: "Motivo" },
        { label: (filt ? "Ver todas" : "Todas") + " (" + queue.length + ")", icon: filt ? "filter" : "checkmark", key: "T", act: function () { setFilter(""); } }]
        .concat(PL.MOTIVES.map(function (m) { return { label: m[1] + " (" + count(m[0]) + ")", icon: filt === m[0] ? "checkmark" : m[2], act: function () { setFilter(m[0]); } }; }));
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function build() {
    var sb = FB2.h('<button class="btn primary" data-key="B" data-net data-a="search">' + icon("arrow-sync") + "Buscar duplicados</button>");
    F.actions.insertBefore(sb, F.actions.firstChild); sb.onclick = startSearch;
    F.aside.innerHTML = '<span class="hint">' + icon("info", "ic-16") + " Se buscan solos al aplicar una lista, con sus productos nuevos</span>";
    F.page.classList.add("noscroll");
    F.page.innerHTML = '<div class="dp-top"></div><div class="dp"><section class="card dp-q"><div class="dp-qh"></div><div class="dp-f"></div><div class="dp-rows scroll-thin"></div>' +
      '<div class="dp-help"><span class="kbd">↑</span><span class="kbd">↓</span> recorren · <span class="kbd">Alt</span>+<span class="kbd">E</span> <span class="kbd">S</span> <span class="kbd">D</span> contestan</div></section>' +
      '<section class="card dp-d"></section></div>';
    sort(); sel = (S["case"] === "unit" ? queue.filter(function (x) { return x.id === "s4"; })[0] : queue[0]) || null;
    drawTop(); drawQueue(); drawDetail();
    if (searching) runSearch(S["case"] === "searching-other");
  }
  function count(m) { return queue.filter(function (s) { return s.motive === m; }).length; }
  function sort() { queue.sort(function (a, b) { return grp(a) - grp(b); }); }
  function grp(s) { return s.motive === "ai-maybe" ? 4 : deferred[s.id] ? 3 : GROUP[s.motive]; }
  function shown() { return queue.filter(function (s) { return !filt || s.motive === filt; }); }
  function setFilter(m) { filt = m; var v = shown(); if (sel && v.indexOf(sel) < 0) sel = v[0] || null; drawQueue(); drawDetail(); }

  /* ---------- Arriba: la IA y la búsqueda en marcha ---------- */
  function drawTop() {
    var t = F.page.querySelector(".dp-top"), html = "";
    var ai = { "ai-cap": "Solo con reglas: se alcanzó el tope de la IA de este mes.", "ai-nokey": "Solo con reglas: falta cargar la clave de la IA.", "ai-off": "Solo con reglas: la IA está apagada." }[S["case"]];
    if (ai) html += '<div class="msgbar ' + (S["case"] === "ai-off" ? "" : "warn") + '">' + icon("sparkle") + '<span class="grow"><b>' + ai + "</b> " + (S["case"] === "ai-off" ? "Se buscan el mismo código de barras y la misma descripción; las descripciones parecidas esperan a que se prenda en Administración → IA." : "Se siguen buscando el mismo código de barras y la misma descripción. Las sugerencias que Claude ya había dado siguen acá.") + "</span>" +
      (S["case"] !== "ai-off" ? '<button class="btn" data-go="ai-settings">Ver la IA</button>' : "") + "</div>";
    if (searching) html += '<div class="card dp-run"><span class="spin" style="color:var(--brand-80)"></span><div class="grow"><b class="dp-run-t">Buscando duplicados en todo el catálogo…</b><div class="progress"><i></i></div><span class="hint dp-run-s">Revisó 0 de 9.828 productos</span></div><button class="btn" data-a="cancel">Cancelar</button></div>';
    t.innerHTML = html; FB2.iconize(t); FB2.wireGo(t);
    var c = t.querySelector("[data-a=cancel]"); if (c) c.onclick = function () { searching = false; clearInterval(t._iv); drawTop(); FB2.toast("Se canceló la búsqueda. Las sugerencias que ya dejó quedan.", { kind: "info" }); };
  }
  function startSearch() {
    if (searching) { FB2.toast("Ya hay una búsqueda en marcha: es la que se ve arriba.", { kind: "info" }); return; }
    searching = true; drawTop(); runSearch(false);
  }
  function runSearch(other) {
    var t = F.page.querySelector(".dp-top"), p = other ? 0.46 : 0.02;
    if (other) t.querySelector(".dp-run-t").textContent = "Marcos Paz está buscando duplicados en todo el catálogo…";
    clearInterval(t._iv);
    t._iv = setInterval(function () {
      p = Math.min(1, p + 0.07); var bar = t.querySelector(".progress"); if (!bar) { clearInterval(t._iv); return; }
      bar.style.setProperty("--p", p); t.querySelector(".dp-run-s").textContent = "Revisó " + PL.thousands(p * 9828) + " de 9.828 productos · " + (p > 0.6 ? "1 sugerencia nueva" : "ninguna nueva todavía");
      if (p >= 1) {
        clearInterval(t._iv); searching = false;
        if (!queue.some(function (s) { return s.id === "s7"; })) { queue.push({ id: "s7", a: "lamp9", b: "lamp12b", motive: "ai-maybe", why: "Las dos son LED con rosca E27 de Macroled e Interelec, pero una es de 9 W cálida y la otra de 12 W fría: puede que no." }); sort(); }
        drawTop(); drawQueue(); if (!sel) { sel = shown()[0]; drawDetail(); }
        FB2.toast("Terminó la búsqueda: dejó 1 sugerencia nueva.", {});
      }
    }, 380);
  }

  /* ---------- La cola ---------- */
  function drawQueue() {
    var v = shown(), h = F.page.querySelector(".dp-qh");
    h.innerHTML = '<div><b class="dp-n">' + queue.length + '</b> <span>sugerencias pendientes</span></div>' + (queue.some(function (s) { return deferred[s.id]; }) ? '<span class="hint">' + Object.keys(deferred).filter(function (k) { return queue.some(function (s) { return s.id === k; }); }).length + " para después</span>" : "");
    var f = F.page.querySelector(".dp-f"), mm = filt ? PL.motive(filt) : null;
    f.innerHTML = '<button class="pl-chip" data-a="motive" aria-haspopup="menu" aria-pressed="' + !!filt + '">' + icon(mm ? mm[2] : "filter", "ic-16") + "Motivo: " + (mm ? mm[1] : "todos") + ' <span class="n">' + (mm ? count(filt) : queue.length) + "</span>" + icon("chevron-down", "ic-16") + "</button>" +
      (filt ? '<button class="btn subtle" data-a="nof">Sacar el filtro</button>' : '<span class="hint dp-mix">' + PL.MOTIVES.map(function (m) { return count(m[0]) ? '<span title="' + m[1] + '">' + icon(m[2], "ic-16") + count(m[0]) + "</span>" : ""; }).join("") + "</span>");
    FB2.iconize(f);
    f.querySelector("[data-a=motive]").onclick = function (e) { FB2.menu(e.currentTarget, [{ label: "Todos (" + queue.length + ")", icon: filt ? "circle" : "checkmark", act: function () { setFilter(""); } }].concat(PL.MOTIVES.map(function (m) { return { label: m[1] + " (" + count(m[0]) + ")", icon: filt === m[0] ? "checkmark" : m[2], disabled: !count(m[0]), act: function () { setFilter(m[0]); } }; })), { alignLeft: true }); };
    var nf0 = f.querySelector("[data-a=nof]"); if (nf0) nf0.onclick = function () { setFilter(""); };
    var rows = F.page.querySelector(".dp-rows");
    if (!v.length) {
      rows.innerHTML = queue.length ? '<div class="empty"><div class="art">' + icon("filter") + '</div><h3>Ninguna con ese motivo</h3><button class="btn" data-a="nofilt">Sacar el filtro</button></div>'
        : '<div class="empty"><div class="art">' + icon("checkmark-circle") + '</div><h3>No hay duplicados para mirar</h3><p>Cuando una lista trae productos nuevos se buscan solos. También podés buscar en todo el catálogo.</p><button class="btn primary" data-a="go" data-net>' + icon("arrow-sync") + "Buscar duplicados</button></div>";
      FB2.iconize(rows); var nf = rows.querySelector("[data-a=nofilt]"); if (nf) nf.onclick = function () { setFilter(""); }; var g = rows.querySelector("[data-a=go]"); if (g) g.onclick = startSearch; return;
    }
    var lastG = null;
    rows.innerHTML = v.map(function (s) {
      var A = PL.C.PROD[s.a], B = PL.C.PROD[s.b], m = PL.motive(s.motive), g = grp(s), sep = "";
      if (lastG !== null && g >= 3 && lastG < 3) sep = '<div class="dp-sep">' + (g === 3 ? "Para después" : "Claude: puede ser · al final") + "</div>";
      else if (lastG === 3 && g === 4) sep = '<div class="dp-sep">Claude: puede ser · al final</div>';
      lastG = g;
      return sep + '<div class="row dp-row' + (s === sel ? " sel" : "") + '" data-row data-s="' + s.id + '"><span class="dp-mi ' + (s.motive.indexOf("ai") === 0 ? "ai" : "") + '">' + icon(m[2]) + '</span><div class="dp-rt"><b>' + esc(A.desc) + '</b><span class="dp-vs">' + esc(B.desc) + '</span><span class="hint">' + m[1] + (deferred[s.id] ? " · para después" : "") + "</span></div>" +
        '<button class="dots-btn" data-dots="row" aria-label="Más de esta sugerencia">' + icon("more-horizontal") + "</button></div>";
    }).join("");
    FB2.iconize(rows);
    FB2.$$(".dp-row", rows).forEach(function (r) {
      r.onclick = function (e) { if (e.target.closest("[data-dots]")) return; choose(r.dataset.s); };
      r.querySelector("[data-dots]").onclick = function (e) { e.stopPropagation(); var s = byId(r.dataset.s); FB2.menu(e.currentTarget, rowDots(s)); };
    });
  }
  function rowDots(s) {
    var A = PL.C.PROD[s.a], B = PL.C.PROD[s.b];
    return [{ label: "Abrir la ficha de " + cut(A.desc), icon: "arrow-maximize", key: "A", act: function () { FB2.go("products", { "case": "selected", p: s.a }); } },
      { label: "Abrir la ficha de " + cut(B.desc), icon: "arrow-maximize", key: "O", act: function () { FB2.go("products", { "case": "selected", p: s.b }); } }];
  }
  function cut(s) { return s.length > 28 ? s.slice(0, 26) + "…" : s; }
  function byId(id) { return queue.filter(function (s) { return s.id === id; })[0]; }
  function choose(id) { sel = byId(id); FB2.$$(".dp-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.s === id); }); drawDetail(); }

  /* ---------- La sugerencia elegida ---------- */
  function drawDetail() {
    var d = F.page.querySelector(".dp-d");
    if (!sel) { d.innerHTML = '<div class="empty" style="margin:auto"><div class="art">' + icon("copy") + "</div><h3>" + (queue.length ? "Elegí una sugerencia" : "Nada para decidir") + "</h3><p>" + (queue.length ? "Se ve acá, con los dos productos lado a lado." : "Cuando aparezca una sugerencia, se ve acá con los dos productos lado a lado.") + "</p></div>"; FB2.iconize(d); return; }
    var A = PL.full(sel.a), B = PL.full(sel.b), m = PL.motive(sel.motive), maybe = sel.motive === "ai-maybe", ai = sel.motive.indexOf("ai") === 0;
    d.innerHTML = '<header class="dp-dh"><span class="tag ' + (ai ? "info" : "brand") + ' dp-mt">' + icon(m[2]) + m[1] + "</span>" + (deferred[sel.id] ? '<span class="tag">' + icon("clock") + "La dejaste para después</span>" : "") +
      '<span class="grow"></span><span class="hint">' + (shown().indexOf(sel) + 1) + " de " + shown().length + '</span><button class="dots-btn boxed" data-dots="card" aria-label="Más de esta sugerencia" title="Más (Alt + .)">' + icon("more-horizontal") + "</button></header>" +
      (sel.why ? '<blockquote class="dp-why">' + icon("sparkle") + "<div><b>Claude dice que " + (maybe ? "puede ser" : "es el mismo") + ":</b> " + esc(sel.why) + "</div></blockquote>"
        : '<p class="dp-rule">' + icon("info", "ic-16") + (sel.motive === "barcode" ? " Los dos tienen el código de barras <b>" + esc(A.barcode) + "</b>, de proveedores distintos." : " Las dos descripciones son iguales sin mirar acentos, mayúsculas, signos ni espacios.") + "</p>") +
      '<div class="dp-cmp scroll-thin">' + FB2.mergeCompare(A, B) + "</div>" +
      '<footer class="dp-act">' +
      '<button class="btn lg ' + (maybe ? "" : "primary") + '" data-key="E" data-a="same" data-net>' + icon("arrow-merge") + "Es el mismo</button>" +
      '<button class="btn lg" data-key="S" data-a="diff" data-net>' + icon("dismiss-circle") + "Son distintos</button>" +
      '<button class="btn lg ' + (maybe ? "primary" : "") + '" data-key="D" data-a="later">' + icon("clock") + "Después</button>" +
      '<span class="hint dp-what">' + (maybe ? "Ante la duda, conviene dejarla: comparar dos productos parecidos es fácil de errar." : "«Es el mismo» lleva a unirlos: ahí elegís cuál queda.") + "</span></footer>";
    FB2.iconize(d);
    d.querySelector("[data-dots=card]").onclick = function (e) { FB2.menu(e.currentTarget, rowDots(sel)); };
    FB2.$$("[data-open]", d).forEach(function (b) { b.onclick = function () { FB2.go("products", { "case": "selected", p: b.dataset.open }); }; });
    d.querySelector("[data-a=same]").onclick = same;
    d.querySelector("[data-a=diff]").onclick = diff;
    d.querySelector("[data-a=later]").onclick = later;
  }
  function next(s) { var v = shown(), i = v.indexOf(s); return v[i + 1] || v[i - 1] || null; }
  function removeSel(msg, undo) {
    var s = sel, i = queue.indexOf(s), n = next(s); queue.splice(i, 1); sel = n; drawQueue(); drawDetail(); bumpCount();
    if (msg) FB2.toast(msg, undo ? { undo: function () { queue.splice(i, 0, s); sel = s; sort(); drawQueue(); drawDetail(); bumpCount(); } } : {});
  }
  function resolvedByOther() {
    if (S["case"] !== "resolved" || sel.id !== "s1") return false;
    FB2.toast("Ya la resolvió otra persona: Marcos Paz los unió hace un momento. La lista se puso al día.", { kind: "info", icon: "people" });
    removeSel(null); return true;
  }
  function same() {
    if (resolvedByOther()) return;
    var s = sel;
    FB2.openMerge({ a: s.a, b: s.b, onDone: function () { if (sel === s) removeSel(null); }, onUndo: function () { queue.push(s); sort(); sel = s; drawQueue(); drawDetail(); bumpCount(); } });
  }
  function diff() { if (resolvedByOther()) return; removeSel("Listo: son distintos. Ese par no vuelve a aparecer.", true); }
  function later() {
    if (resolvedByOther()) return;
    var s = sel; deferred[s.id] = true; var n = next(s); sort(); sel = n && n !== s ? n : s; drawQueue(); drawDetail();
    FB2.toast("Queda para después, al final de la cola.", { kind: "info", icon: "clock" });
  }
  function bumpCount() { FB2.$$('.tab[data-tab="duplicates"] .count').forEach(function (c) { c.textContent = queue.length; c.hidden = !queue.length; }); }

  function onKey(e) {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      var v = shown(); if (!v.length) return false;
      var i = v.indexOf(sel); i = i < 0 ? 0 : Math.max(0, Math.min(v.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      choose(v[i].id); var r = FB2.$('.dp-row[data-s="' + v[i].id + '"]'); FB2.setMark(r); return true;
    }
    if (e.key === "Enter" && FB2.marked() && FB2.marked().classList.contains("dp-row")) { choose(FB2.marked().dataset.s); return true; }
    return false;
  }
})();
