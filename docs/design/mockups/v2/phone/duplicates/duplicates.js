/* Versión 2 · Catálogo → Duplicados en el celular (07 · pantalla 3, R11). La cola de sugerencias, una tarjeta por
   par: los dos productos uno arriba del otro, lo distinto marcado, el motivo y las tres respuestas al alcance del
   pulgar. En las «Claude: puede ser», «Después» es el botón principal (R11.11). Tocar un producto abre su ficha. */
(function () {
  "use strict";
  var PL = window.PL, icon = FB2.icon, esc = FB2.esc, S = FB2.S, money = FB2.money;
  var F, queue = S["case"] === "empty" ? [] : PL.SUGGESTIONS.map(function (s) { return Object.assign({}, s); }), filt = "", deferred = {}, searching = S["case"] === "searching";
  var GROUP = { barcode: 0, desc: 1, "ai-same": 2, "ai-maybe": 4 };

  FB2.screen({
    id: "duplicates", part: "catalog", tab: "duplicates", title: "Duplicados", icon: "copy", perm: "Unir productos", permWhat: "ver los duplicados",
    cases: [["searching", "Buscando duplicados"], ["ai-cap", "Tope de la IA"], ["ai-off", "IA apagada"], ["resolved", "Otra persona ya la contestó"], ["empty", "Sin sugerencias"]],
    dots: function () {
      return [{ label: "Buscar duplicados", icon: "arrow-sync", net: true, act: startSearch }].concat(PL.MOTIVES.map(function (m) { return { label: m[1] + " (" + count(m[0]) + ")", icon: filt === m[0] ? "checkmark" : m[2], act: function () { filt = filt === m[0] ? "" : m[0]; draw(); } }; }));
    },
    render: function (f) { F = f; draw(); if (searching) run(); }
  });
  function count(m) { return queue.filter(function (s) { return s.motive === m; }).length; }
  function grp(s) { return s.motive === "ai-maybe" ? 4 : deferred[s.id] ? 3 : GROUP[s.motive]; }
  function startSearch() { if (searching) return; searching = true; draw(); run(); }
  function run() {
    var p = 0.05, iv = setInterval(function () {
      p = Math.min(1, p + 0.09); var b = F.page.querySelector(".pd-run .progress"); if (!b) { clearInterval(iv); return; }
      b.style.setProperty("--p", p); F.page.querySelector(".pd-run .t2").textContent = PL.thousands(p * 9828) + " de 9.828";
      if (p >= 1) { clearInterval(iv); searching = false; draw(); FB2.toast("Terminó: ninguna nueva", { kind: "info" }); }
    }, 360);
  }

  function draw() {
    queue.sort(function (a, b) { return grp(a) - grp(b); });
    var v = queue.filter(function (s) { return !filt || s.motive === filt; }), html = "";
    var ai = { "ai-cap": "Solo con reglas: tope de la IA", "ai-off": "Solo con reglas: IA apagada" }[S["case"]];
    if (ai) html += '<div class="msgbar ' + (S["case"] === "ai-off" ? "" : "warn") + '">' + icon("sparkle") + '<span class="grow">' + ai + "</span></div>";
    if (searching) html += '<div class="pd-run">' + '<span class="spin" style="color:var(--brand-80)"></span><div class="grow"><b>Buscando duplicados</b><div class="progress"><i></i></div><span class="t2">0 de 9.828</span></div><button class="btn" data-a="cancel">Cancelar</button></div>';
    html += '<div class="pd-chips hidden-scroll"><button class="pl-chip" data-m="" aria-pressed="' + !filt + '">Todas <span class="n">' + queue.length + "</span></button>" +
      PL.MOTIVES.map(function (m) { return '<button class="pl-chip" data-m="' + m[0] + '" aria-pressed="' + (filt === m[0]) + '"' + (count(m[0]) ? "" : " disabled") + ">" + icon(m[2], "ic-16") + m[1] + ' <span class="n">' + count(m[0]) + "</span></button>"; }).join("") + "</div>";
    if (!v.length) {
      html += queue.length ? '<div class="empty"><div class="art">' + icon("filter") + '</div><h3>Ninguna con ese motivo</h3><button class="btn touch" data-a="nof">Sacar el filtro</button></div>'
        : '<div class="empty"><div class="art">' + icon("checkmark-circle") + '</div><h3>No hay duplicados para mirar</h3><button class="btn touch primary" data-a="search" data-net>' + icon("arrow-sync") + "Buscar duplicados</button></div>";
    } else {
      var lastG = null;
      html += v.map(function (s) {
        var g = grp(s), sep = "";
        if (g >= 3 && (lastG === null || lastG < g) && (g === 4 || lastG < 3)) sep = '<div class="p-section">' + (g === 3 ? "Para después" : "Claude: puede ser") + "</div>";
        lastG = g; return sep + card(s);
      }).join("");
    }
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$$("[data-m]", F.page).forEach(function (b) { b.onclick = function () { filt = b.dataset.m; draw(); }; });
    var nf = F.page.querySelector("[data-a=nof]"); if (nf) nf.onclick = function () { filt = ""; draw(); };
    var sb = F.page.querySelector("[data-a=search]"); if (sb) sb.onclick = startSearch;
    var cb = F.page.querySelector("[data-a=cancel]"); if (cb) cb.onclick = function () { searching = false; draw(); };
    FB2.$$(".pd-card", F.page).forEach(function (c) {
      var s = queue.filter(function (x) { return x.id === c.dataset.s; })[0];
      FB2.$$("[data-open]", c).forEach(function (b) { b.onclick = function () { FB2.go("products", { "case": "selected", p: b.dataset.open }); }; });
      c.querySelector("[data-a=same]").onclick = function () { if (other(s)) return; FB2.openMerge({ a: s.a, b: s.b, onDone: function () { drop(s); }, onUndo: function () { queue.push(s); draw(); } }); };
      c.querySelector("[data-a=diff]").onclick = function () { if (other(s)) return; var i = queue.indexOf(s); drop(s); FB2.toast("Son distintos", { undo: function () { queue.splice(i, 0, s); draw(); } }); };
      c.querySelector("[data-a=later]").onclick = function () { if (other(s)) return; deferred[s.id] = true; draw(); FB2.toast("Para después", { kind: "info", icon: "clock" }); };
    });
  }
  function other(s) { if (S["case"] !== "resolved" || s.id !== "s1") return false; drop(s); FB2.toast("Ya la resolvió otra persona", { kind: "info", icon: "people" }); return true; }
  function drop(s) { var i = queue.indexOf(s); if (i >= 0) queue.splice(i, 1); draw(); }
  function card(s) {
    var A = PL.full(s.a), B = PL.full(s.b), m = PL.motive(s.motive), maybe = s.motive === "ai-maybe", ai = s.motive.indexOf("ai") === 0;
    var diffs = [["marca", A.brand !== B.brand], ["código", A.barcode !== B.barcode], ["unidad", A.unit !== B.unit], ["IVA", A.vat !== B.vat], ["costo", A.cost !== B.cost]].filter(function (x) { return x[1]; }).map(function (x) { return x[0]; });
    function prod(X, k, o) {
      var dUnit = A.unit !== B.unit, dBrand = A.brand !== B.brand;
      return '<button class="pd-p" data-open="' + X.id + '"><span class="pd-k">' + k + "</span>" + PL.thumb(X.p) + '<span class="grow"><span class="t1">' + esc(X.desc) + '</span><span class="t2">' + (dBrand ? '<mark>' + esc(X.brand) + "</mark>" : esc(X.brand)) + " · " + esc(X.sup) + '</span><span class="pd-kv"><span class="money">' + (X.cost != null ? PL.cents(X.cost) : "—") + "</span>" + (dUnit ? "<mark>" + X.unit + "</mark>" : "<span>" + X.unit + "</span>") + "<span>" + PL.stockTxt(X) + "</span></span></span></button>";
    }
    return '<article class="pd-card" data-s="' + s.id + '"><header><span class="tag ' + (ai ? "info" : "brand") + '">' + icon(m[2]) + m[1] + "</span>" + (deferred[s.id] ? '<span class="tag">' + icon("clock") + "Después</span>" : "") + "</header>" +
      (s.why ? '<p class="pd-why">' + esc(s.why) + "</p>" : "") +
      '<div class="pd-two">' + prod(A, "A") + '<span class="pd-eq">≈</span>' + prod(B, "B") + "</div>" +
      (diffs.length ? '<p class="pd-diff">' + icon("arrow-swap", "ic-16") + "Distinto: " + diffs.join(", ") + "</p>" : "") +
      '<footer><button class="btn touch ' + (maybe ? "primary" : "") + '" data-a="later" aria-label="Después">' + icon("clock") + (maybe ? "Después" : "") + '</button><button class="btn touch" data-a="diff" data-net>' + icon("dismiss-circle") + "Distintos</button>" +
      '<button class="btn touch ' + (maybe ? "" : "primary") + '" data-a="same" data-net>' + icon("arrow-merge") + "Es el mismo</button></footer></article>";
  }
})();
