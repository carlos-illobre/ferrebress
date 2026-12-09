/* Versión 2 · «Hay N» y «Sacar N» (09 · pantalla 3) y la historia del stock (09 · pantalla 4), los mismos en toda la
   aplicación: los abren Depósito → Stock, la ficha de Productos y las anomalías (R5.12). Textos largos en la
   computadora, cortos en el celular (00 · R3.2).
     FB2.openStockAdjust({ p, mode: "have" | "take", conflict, onDone(p, antes) })
     FB2.openStockHistory(p) */
(function () {
  "use strict";
  var FB2 = window.FB2, D = window.D2, icon = FB2.icon, esc = FB2.esc, qty = FB2.qty, DESK = FB2.device === "desktop";
  var REASONS = [
    { id: "counted", t: "Conté y hay otra cantidad", k: "C", have: true, take: false, ic: "number-symbol" },
    { id: "broken", t: "Rotura", k: "R", have: true, take: true, ic: "wrench" },
    { id: "lost", t: "Robo o pérdida", k: "P", have: true, take: true, ic: "warning" },
    { id: "use", t: "Uso del local", k: "U", have: true, take: true, ic: "home" },
    { id: "gift", t: "Regalo", k: "G", have: true, take: true, ic: "star" },
    { id: "faulty", t: "Fallado", k: "F", have: false, take: true, ic: "wrench" },
    { id: "return", t: "Devolución al proveedor", k: "D", have: false, take: true, ic: "arrow-reply" },
    { id: "other", t: "Otro", k: "O", have: true, take: true, ic: "note" }
  ];
  function dec(p) { return p.unit === "kg" ? 2 : (p.unit === "m" || p.unit === "L") ? 1 : 0; }
  function parse(p, v) {
    var s = String(v).trim().replace(",", ".");
    if (s === "") return { err: DESK ? "Escribí la cantidad." : "Falta la cantidad." };
    if (!/^-?\d*\.?\d*$/.test(s)) return { err: DESK ? "Solo números: «" + v + "» no es una cantidad." : "Solo números." };
    var n = Number(s), d = (s.split(".")[1] || "").length;
    if (n < 0) return { err: DESK ? "No puede ser menos de 0." : "No va negativo." };
    if (d > dec(p)) return { err: dec(p) ? (DESK ? "En " + p.unit + " va con " + dec(p) + " decimal" + (dec(p) > 1 ? "es" : "") + " como mucho." : "Hasta " + dec(p) + " decimal" + (dec(p) > 1 ? "es" : "") + ".") : (DESK ? "Se vende por unidad: va sin decimales." : "Sin decimales.") };
    return { n: n };
  }
  function big(before, after) { if (before == null) return false; var d = Math.abs(after - before); if (before === 0) return d > 10; return d / before > 0.5 && d > 10; }

  function openStockAdjust(o) {
    var p = o.p, mode = o.mode || "have", reason = mode === "have" ? "counted" : null, now = p.stock;
    if (o.conflict) now = p.stock;
    var L = FB2.sheet({ title: mode === "have" ? "Hay N" : "Sacar N", foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">' + icon("checkmark") + "Confirmar</button>", body: "" });
    L.el.classList.add("sa");
    function draw(keep) {
      var v = keep != null ? keep : "", list = REASONS.filter(function (r) { return mode === "have" ? r.have : r.take; });
      L.el.querySelector(".sheet-h h2").textContent = mode === "have" ? "Hay N" : "Sacar N";
      L.body.innerHTML =
        '<div class="sa-p">' + D.thumb(p) + '<span class="grow"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand) + " · " + esc(p.code) + '</span></span><span class="sa-now"><span class="hint">' + (DESK ? "Figura hoy" : "Hay") + "</span><b>" + (now == null ? "sin contar" : qty(now, p.unit)) + "</b></span></div>" +
        (DESK ? '<div class="sa-modes" role="tablist"><button role="tab" data-m="have" aria-selected="' + (mode === "have") + '">' + icon("number-symbol") + 'Hay N<span class="hint">Digo cuántas hay</span></button><button role="tab" data-m="take" aria-selected="' + (mode === "take") + '">' + icon("subtract-circle") + 'Sacar N<span class="hint">Saco algunas</span></button></div>'
          : '<div class="sa-modes ph" role="tablist"><button role="tab" data-m="have" aria-selected="' + (mode === "have") + '">Hay N</button><button role="tab" data-m="take" aria-selected="' + (mode === "take") + '">Sacar N</button></div>') +
        (o.conflict ? '<div class="msgbar warn">' + icon("people") + '<span class="grow"><b>Lo cambió otra persona recién: ahora hay ' + qty(now, p.unit) + ".</b>" + (DESK ? " Tomás Rivas hizo un «Hay N» hace un momento. Revisá la cantidad y confirmá de nuevo." : "") + "</span></div>" : "") +
        '<div class="field"><label for="sa-q">' + (mode === "have" ? (DESK ? "¿Cuántas hay en total?" : "¿Cuántas hay?") : (DESK ? "¿Cuántas sacás?" : "¿Cuántas sacás?")) + '</label><div class="input xl sa-in">' + icon(mode === "have" ? "number-symbol" : "subtract") +
        '<input id="sa-q" inputmode="' + (dec(p) ? "decimal" : "numeric") + '" autocomplete="off" value="' + esc(v) + '"><span class="unit">' + esc(p.unit) + '</span></div><span class="err" hidden></span><div class="sa-calc" aria-live="polite"></div></div>' +
        '<div class="field"><span class="label">Motivo</span><div class="sa-reasons" role="radiogroup">' + list.map(function (r) {
          return '<button role="radio" data-r="' + r.id + '" aria-checked="' + (reason === r.id) + '">' + icon(r.ic) + "<span>" + r.t + "</span>" + (DESK ? '<span class="kbd">' + r.k + "</span>" : "") + "</button>"; }).join("") + "</div></div>" +
        '<div class="field"><label for="sa-n">Nota <span class="hint">' + (reason === "other" ? "(obligatoria con «Otro»)" : "(opcional)") + '</span></label><div class="input">' + icon("note") + '<input id="sa-n" placeholder="' + (DESK ? "Ej.: se cayó del estante" : "Nota") + '"></div><span class="err" data-ne hidden></span></div>' +
        '<div class="sa-warns"></div>' +
        (DESK ? '<p class="hint sa-keys"><span class="kbd">Enter</span> confirma · <span class="kbd">Esc</span> cierra sin guardar · <span class="kbd">↑</span><span class="kbd">↓</span> o <span class="kbd">Alt</span> + la letra eligen el motivo</p>' : "");
      FB2.iconize(L.body);
      var qi = L.body.querySelector("#sa-q");
      qi.oninput = calc; qi.onkeydown = key;
      L.body.querySelector("#sa-n").onkeydown = key;
      FB2.$$("[data-m]", L.body).forEach(function (b) { b.onclick = function () { mode = b.dataset.m; reason = mode === "have" ? "counted" : null; draw(qi.value); }; });
      FB2.$$("[data-r]", L.body).forEach(function (b) { b.onclick = function () { pickReason(b.dataset.r); }; });
      calc();
      setTimeout(function () { qi.focus(); qi.select(); }, 60);
    }
    function pickReason(id) {
      reason = id;
      FB2.$$("[data-r]", L.body).forEach(function (x) { x.setAttribute("aria-checked", x.dataset.r === id); });
      L.body.querySelector("label[for=sa-n] .hint").textContent = id === "other" ? "(obligatoria con «Otro»)" : "(opcional)";
      calc();
    }
    function key(e) {
      var list = FB2.$$("[data-r]", L.body), i = list.findIndex(function (x) { return x.dataset.r === reason; });
      if (e.key === "Enter") { e.preventDefault(); ok(); return; }
      if (e.target.id === "sa-q" && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); var n = list[(i + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length] || list[0]; pickReason(n.dataset.r); return; }
      if (e.target.id === "sa-q" && e.altKey && e.key.length === 1) { var m = REASONS.filter(function (r) { return r.k === e.key.toUpperCase() && L.body.querySelector('[data-r="' + r.id + '"]'); })[0]; if (m) { e.preventDefault(); pickReason(m.id); } }
    }
    function calc() {
      var qi = L.body.querySelector("#sa-q"), c = L.body.querySelector(".sa-calc"), er = L.body.querySelector(".err"), w = L.body.querySelector(".sa-warns");
      er.hidden = true; qi.parentNode.classList.remove("bad"); c.innerHTML = ""; w.innerHTML = "";
      if (!qi.value.trim()) { c.innerHTML = '<span class="hint">' + (mode === "have" ? (DESK ? "Escribí cuántas hay: el sistema calcula la diferencia." : "Escribí cuántas hay.") : (DESK ? "Escribí cuántas sacás: se restan de lo que hay." : "Escribí cuántas.")) + "</span>"; return null; }
      var r = parse(p, qi.value); if (r.err) { er.innerHTML = icon("error-circle") + r.err; er.hidden = false; qi.parentNode.classList.add("bad"); return null; }
      var after, line;
      if (mode === "have") {
        after = r.n;
        line = now == null ? "Estaba sin contar: pasa a tener <b>" + qty(after, p.unit) + "</b>." : after === now ? "Es lo mismo que figura: " + (DESK ? "no cambia el stock y queda anotado como revisado." : "queda revisado.") :
          "Había " + qty(now, p.unit) + ", hay " + qty(after, p.unit) + ": <b>se " + (after < now ? "restan " : "suman ") + qty(Math.abs(after - now), p.unit) + "</b>.";
      } else {
        if (r.n <= 0) { er.innerHTML = icon("error-circle") + (DESK ? "Tiene que ser más que 0." : "Más que 0."); er.hidden = false; qi.parentNode.classList.add("bad"); return null; }
        if (now != null && r.n > now) {
          er.innerHTML = icon("error-circle") + (DESK ? "Hay " + qty(now, p.unit) + " y no se pueden sacar " + r.n + ". Si hay otra cantidad, decilo con " : "Hay " + qty(now, p.unit) + ". ") + '<button class="link" data-a="tohave">Hay N</button>';
          er.hidden = false; qi.parentNode.classList.add("bad"); FB2.iconize(er);
          er.querySelector("[data-a=tohave]").onclick = function () { mode = "have"; reason = "counted"; draw(""); };
          return null;
        }
        after = now == null ? null : Math.round((now - r.n) * 1000) / 1000;
        line = now == null ? (DESK ? "Se anota lo sacado; el producto sigue sin contar." : "Queda sin contar.") : "Hay " + qty(now, p.unit) + ", <b>quedan " + qty(after, p.unit) + "</b>.";
      }
      c.innerHTML = icon("calculator", "ic-16") + "<span>" + line + "</span>"; FB2.iconize(c);
      var warns = [];
      if (big(now, after)) warns.push(["warn", "warning", DESK ? "Es un cambio grande: se guarda igual y queda anotado en las anomalías, para revisar." : "Cambio grande: queda para revisar."]);
      if (p.reserved && after != null && after < p.reserved) warns.push(["warn", "lock-closed", DESK ? "Hay " + p.reserved + " apartados" + (p.reservedFor ? " para " + p.reservedFor : "") + ": con esto no alcanzan, y el pedido vuelve a «Pendiente»." : p.reserved + " apartados: el pedido vuelve a «Pendiente»."]);
      if (mode === "take" && reason === "faulty") warns.push(["info", "wrench", DESK ? "Lo sacado va a Depósito → Fallados, con el proveedor en uso, para reclamarle." : "Va a Fallados."]);
      if (mode === "take" && reason === "return") warns.push(["info", "arrow-reply", DESK ? "Sale del stock y no va a Fallados. Si el proveedor lo acredita, cargá su nota de crédito en Negocio → Proveedores." : "Si lo acredita, cargá la nota de crédito."]);
      w.innerHTML = warns.map(function (x) { return '<div class="msgbar ' + x[0] + '">' + icon(x[1]) + '<span class="grow">' + x[2] + "</span></div>"; }).join(""); FB2.iconize(w);
      return { n: r.n, after: after };
    }
    function ok() {
      var r = calc(), qi = L.body.querySelector("#sa-q");
      if (!r) { if (!qi.value.trim()) { var er = L.body.querySelector(".err"); er.innerHTML = icon("error-circle") + (DESK ? "Escribí la cantidad." : "Falta la cantidad."); er.hidden = false; FB2.iconize(er); } qi.focus(); return; }
      if (!reason) { FB2.toast(DESK ? "Elegí el motivo." : "Elegí el motivo.", { kind: "warn" }); return; }
      var note = L.body.querySelector("#sa-n");
      if (reason === "other" && !note.value.trim()) { var ne = L.body.querySelector("[data-ne]"); ne.innerHTML = icon("error-circle") + (DESK ? "Con «Otro», contá qué pasó en la nota." : "Con «Otro», va la nota."); ne.hidden = false; FB2.iconize(ne); note.focus(); return; }
      var before = p.stock, btn = L.el.querySelector("[data-a=ok]");
      FB2.busy(btn, { ms: 600 }).then(function () {
        if (mode === "have") p.stock = r.after; else if (p.stock != null) p.stock = r.after;
        p.low = p.stock != null && !!p.min && p.stock - (p.reserved || 0) < p.min;
        L.close(true);
        FB2.toast(esc(p.desc) + ": " + (p.stock == null ? "sigue sin contar" : "hay " + qty(p.stock, p.unit)), { undo: function () { p.stock = before; if (o.onDone) o.onDone(p, before); } });
        if (o.onDone) o.onDone(p, before);
      });
    }
    L.el.querySelector("[data-a=ok]").onclick = ok;
    draw("");
    return L;
  }

  /* La historia del stock: del más nuevo al más viejo (09 · R10.2) */
  var KINDS = { sale: ["Venta", "cart"], buy: ["Compra", "vehicle-truck"], adj: ["Ajuste", "edit"], ret: ["Devolución", "arrow-reply"], void: ["Anulación", "dismiss-circle"], count: ["Conteo", "number-symbol"], faulty: ["Fallado", "wrench"] };
  function openStockHistory(p) {
    var s = p.stock == null ? null : p.stock;
    var ev = s == null ? [] : [
      ["sale", "Hoy 11:42", "Marcos Paz", -1, "Venta B 0003-00012431", "today-sales"],
      ["adj", "Hoy 9:05", "Lucía Ferreyra", 2, "«Hay N» · Conté y hay otra cantidad", null, "Estaban detrás de las cajas."],
      ["sale", "Ayer 17:30", "Ana Núñez", -2, "Venta B 0003-00012402", "today-sales"],
      ["faulty", "2/12 12:40", "Ana Núñez", -1, "«Sacar N» · Fallado", "faulty"],
      ["buy", "28/11 17:12", "Lucía Ferreyra", 6, "Compra C-0310", "purchase"],
      ["count", "8/9 12:00", "Ana Núñez", 0, "Conteo de Pasillo 2 · Herramientas", "count-history"]];
    var after = s, rows = ev.map(function (e) { var a = after, b = Math.round((a - e[3]) * 1000) / 1000; after = b;
      return '<div class="sh-ev" data-row><span class="sh-ic">' + icon(KINDS[e[0]][1]) + '</span><span class="grow"><b>' + KINDS[e[0]][0] + '</b> <span class="hint">' + e[1] + " · " + esc(DESK ? e[2] : e[2].split(" ")[0]) + "</span>" +
        '<span class="sh-d">' + (e[5] ? '<a href="#" data-go="' + e[5] + '">' + esc(e[4]) + "</a>" : esc(e[4])) + (e[6] && DESK ? " · «" + esc(e[6]) + "»" : "") + '</span></span><span class="sh-n"><span class="hint num">' + qty(b, p.unit) + " → " + qty(a, p.unit) + '</span><b class="num ' + (e[3] < 0 ? "neg" : e[3] > 0 ? "pos" : "") + '">' + (e[3] > 0 ? "+" : e[3] < 0 ? "−" : "±") + qty(Math.abs(e[3]), p.unit) + "</b></span></div>"; }).join("");
    var L = FB2.sheet({ title: "Historia del stock", body: '<div class="sa-p">' + D.thumb(p) + '<span class="grow"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand) + '</span></span><span class="sa-now"><span class="hint">Hoy</span><b>' + (s == null ? "sin contar" : qty(s, p.unit)) + "</b></span></div>" +
      (rows ? (DESK ? '<p class="hint" style="margin:4px 0 10px">Cada cambio, del más nuevo al más viejo: qué fue, cuánto había y cuánto quedó, quién y cuándo. Tocá el enlace para ver la venta, la compra o el conteo.</p>' : "") + '<div class="sh-list">' + rows + '</div><button class="btn sh-more">' + icon("chevron-down") + "Ver más viejos</button>"
        : '<div class="empty"><div class="art">' + icon("history") + "</div><h3>Todavía no se movió</h3><p>" + (DESK ? "Está «sin contar»: su primer número sale de contarlo (Depósito → Conteos) o de un «Hay N»." : "Su primer número sale de contarlo o de «Hay N».") + "</p></div>") });
    FB2.wireGo(L.el);
    var m = L.el.querySelector(".sh-more"); if (m) m.onclick = function () { FB2.busy(m, { ms: 700 }).then(function () { m.outerHTML = '<p class="hint" style="text-align:center;padding:8px">Es todo: antes de esto, el producto estaba sin contar.</p>'; }); };
    return L;
  }

  var css = document.createElement("style");
  css.textContent =
    ".sa .sheet-b{display:grid;gap:14px;align-content:start}.sa-p{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:var(--r-l);background:var(--surface-2);border:1px solid var(--stroke-3)}" +
    ".sa-p .grow{display:grid;min-width:0;flex:1}.sa-p .grow b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sa-now{display:grid;justify-items:end}.sa-now b{font-size:18px}" +
    ".sa-modes{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sa-modes button{display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:center;text-align:left;padding:10px 12px;border-radius:var(--r-l);border:1px solid var(--stroke-1);background:#fff;font-weight:600}" +
    ".sa-modes button .hint{grid-column:2}.sa-modes button .ic{grid-row:span 2;color:var(--fg-3)}.sa-modes button[aria-selected=true]{border-color:var(--brand-80);background:var(--brand-160);box-shadow:inset 0 0 0 1px var(--brand-80);color:var(--brand-30)}.sa-modes button[aria-selected=true] .ic{color:var(--brand-80)}" +
    ".sa-modes.ph{display:flex;padding:4px;gap:4px;background:var(--stroke-3);border-radius:999px}.sa-modes.ph button{flex:1;display:block;text-align:center;height:40px;padding:0;border:0;border-radius:999px;background:transparent;box-shadow:none}.sa-modes.ph button[aria-selected=true]{background:#fff;box-shadow:var(--sh-2);color:var(--brand-80)}" +
    ".sa-in input{font-size:26px;font-weight:700;text-align:right;font-variant-numeric:tabular-nums}.sa-in .unit{color:var(--fg-3)}.input.bad{border-color:var(--bad-stroke);box-shadow:inset 0 -2px 0 var(--bad)}" +
    ".sa-calc{display:flex;gap:6px;align-items:center;min-height:24px;font-size:14px;color:var(--fg-1)}.sa-calc .ic{color:var(--brand-80)}" +
    ".sa-reasons{display:grid;grid-template-columns:1fr 1fr;gap:6px}.sa-reasons button{display:flex;align-items:center;gap:8px;min-height:36px;padding:6px 10px;border-radius:var(--r-m);border:1px solid var(--stroke-1);background:#fff;text-align:left;font-size:13px;font-weight:600;color:var(--fg-2)}" +
    ".sa-reasons button span:not(.ic):not(.kbd){flex:1}.sa-reasons button .ic{width:16px;height:16px;color:var(--fg-3)}.sa-reasons button[aria-checked=true]{background:var(--brand-80);border-color:transparent;color:#fff}.sa-reasons button[aria-checked=true] .ic{color:#fff}.sa-reasons button[aria-checked=true] .kbd{background:rgba(255,255,255,.2);color:#fff;border-color:transparent}" +
    ".sa-warns{display:grid;gap:8px}.sa-warns:empty{display:none}.sa-keys{display:flex;gap:4px;align-items:center;flex-wrap:wrap}" +
    "html[data-device=phone] .sa-reasons button{min-height:44px;font-size:14px}html[data-device=phone] .sa-in{height:56px}" +
    ".sh-list{display:grid;border:1px solid var(--stroke-3);border-radius:var(--r-l);overflow:hidden;margin-top:8px}.sh-ev{display:flex;gap:10px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--stroke-3);background:#fff}.sh-ev:last-child{border-bottom:0}" +
    ".sh-ev .grow{display:grid;min-width:0;flex:1}.sh-ic{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--brand-160);color:var(--brand-80);flex:none}.sh-ic .ic{width:16px;height:16px}" +
    ".sh-d{font-size:13px;color:var(--fg-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sh-n{display:grid;justify-items:end}.sh-n b.neg{color:var(--bad-fg)}.sh-n b.pos{color:var(--ok-fg)}.sh-more{margin-top:10px;width:100%}";
  document.head.appendChild(css);
  FB2.openStockAdjust = openStockAdjust;
  FB2.openStockHistory = openStockHistory;
})();
