/* Versión 2 · Cobrar (10 · pantalla 2) y Cobrar una cuenta (13 · pantalla 4): el mismo diálogo, en los dos
   dispositivos. En la computadora, un panel ancho que entra por la derecha, encima de la venta; en el celular,
   una hoja a pantalla completa. Lo abren Vender (Cobrar y «Cobrar cuenta») y, en la versión 2, la ficha del
   cliente, Para recordar y Pedidos de clientes.
     FB2.openCharge({ mode: "sale" | "account", totals, customer, otherCharged, onDone(result), onClose })
   Teclado (computadora): una letra por medio de pago, P «Paga con», A «Factura A»; Enter cobra; Esc vuelve. */
(function () {
  "use strict";
  var D = window.D2, DEV = FB2.device, money = FB2.money, icon = FB2.icon, esc = FB2.esc;
  var ORDER = ["cash", "debit", "credit", "transfer", "account", "credit_bal"];
  function roundUp(n) { return Math.ceil(n / D.STEP) * D.STEP; }

  function openCharge(o) {
    var account = o.mode === "account", cust = o.customer || null;
    var base = account ? (cust ? cust.debt : 0) : o.totals.total;
    var st = o.state || { lines: [{ m: "cash", base: base, plan: 1 }], split: false, payWith: "", invoiceA: false, cuit: "", doc: "", picked: [] };
    var amountTyped = account ? base : null;

    function pctOf(l) { if (account) return 0; var M = D.PAY[l.m]; if (l.m === "credit") { var pl = M.plans.filter(function (p) { return p[0] === l.plan; })[0]; return pl ? pl[1] : 0; } return M.pct; }
    function target() { return account ? (amountTyped || 0) : base; }
    function calc() {
      var loaded = st.lines.reduce(function (a, l) { return a + (l.base || 0); }, 0), T = target();
      var withAdj = st.lines.reduce(function (a, l) { return a + (l.base || 0) * (1 + pctOf(l) / 100); }, 0);
      var anyAdj = st.lines.some(function (l) { return pctOf(l) !== 0; });
      var final = account ? T : anyAdj ? roundUp(withAdj + Math.max(0, T - loaded)) : T;
      var cashPart = st.lines.filter(function (l) { return l.m === "cash"; }).reduce(function (a, l) { return a + l.base * (1 + pctOf(l) / 100); }, 0);
      var pw = Number(String(st.payWith).replace(/\./g, "")) || 0;
      return { loaded: loaded, missing: Math.round(T - loaded), final: final, adj: final - (account ? T : base), cashPart: cashPart, change: pw ? pw - cashPart : null, pw: pw };
    }
    function reason(m) {
      if (m === "account") {
        if (!cust) return "Elegí un cliente con cuenta corriente";
        if (!cust.account) return cust.name.split(" ")[0] + " no tiene la cuenta habilitada";
        if (!FB2.can("Vender en cuenta corriente")) return "Falta «Vender en cuenta corriente»";
      }
      return "";
    }
    var methods = ORDER.filter(function (m) { if (m === "credit_bal") return !account && cust && cust.credit > 0; if (m === "account") return !account; return true; });

    var title = account ? "Cobrar una cuenta" : "Cobrar";
    var l = FB2.sheet({ title: title, wide: true, full: DEV === "phone", back: DEV === "phone", body: "", foot: "", onClose: o.onClose, dismissable: true });
    var foot = FB2.h('<footer class="sheet-f ch-foot"></footer>'); l.el.appendChild(foot);
    l.el.classList.add("charge");
    if (DEV === "phone") l.el.style.paddingBottom = "0";

    function tile(m) {
      var M = D.PAY[m], why = reason(m), on = st.lines.some(function (x) { return x.m === m; });
      var p = account ? 0 : (m === "credit" ? null : M.pct);
      var note = why || (p == null ? "Cuotas con recargo" : p > 0 ? "Recargo " + p + " %" : p < 0 ? Math.abs(p) + " % menos" : m === "credit_bal" ? "Tiene " + money(cust.credit) : "Sin recargo");
      return '<button class="ch-tile' + (on ? " on" : "") + '" data-m="' + m + '"' + (why ? ' aria-disabled="true"' : "") + (DEV === "desktop" ? ' data-key="' + M.key + '"' : "") + ">" +
        icon(on ? M.icon + "-f" : M.icon, "ic-24") + '<span class="nm">' + (DEV === "phone" ? M.short : M.name) + "</span>" + (DEV === "desktop" || why ? '<span class="nt">' + esc(note) + "</span>" : "") + (on ? '<span class="ck">' + icon("checkmark", "ic-16") + "</span>" : "") + "</button>";
    }
    function render() {
      var c = calc(), big = DEV === "desktop";
      var html = "";
      if (account) {
        html += '<div class="ch-cust">' + '<span class="avatar">' + cust.name.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join("") + '</span><div style="flex:1"><b>' + esc(cust.name) + '</b><div class="hint">Debe ' + money(cust.debt) + (cust.late ? " · atrasado " + cust.late + " días" : "") + "</div></div></div>";
        html += '<div class="field"><label for="ch-amt">Importe</label><div class="input ' + (big ? "lg" : "touch") + '">$<input id="ch-amt" inputmode="numeric" value="' + FB2.money(amountTyped).replace("$ ", "") + '"></div>' + (big ? '<span class="hint">De arranque, toda la deuda. Si cobrás menos, se cancela lo más viejo primero.</span>' : "") + "</div>";
        html += '<div class="ch-label">Ventas que paga <span class="hint">' + (big ? "Si no elegís, lo más viejo primero" : "") + "</span></div><div class=\"ch-unpaid\">" + cust.unpaid.map(function (u, i) {
          return '<label class="check ch-up"><input type="checkbox" data-up="' + i + '"' + (st.picked.indexOf(i) >= 0 ? " checked" : "") + '><span style="flex:1"><b>' + esc(u.label) + '</b><span class="hint"> · ' + u.date + " · hace " + u.days + ' días</span></span><span class="money">' + money(u.left) + "</span></label>";
        }).join("") + "</div>";
        if (c.loaded > cust.debt) html += '<div class="msgbar ok">' + icon("savings") + '<span class="grow">Quedan <b>' + money(c.loaded - cust.debt) + "</b> como saldo a favor</span></div>";
      } else {
        html += '<div class="ch-hero"><span class="hint">' + (big ? "Total a cobrar" : "Total") + '</span><span class="ch-total money">' + money(c.final) + "</span>" +
          (big ? '<button class="link ch-how" data-a="how">' + icon("calculator", "ic-16") + " Cómo se calcula</button>" : "") + "</div>";
        if (c.adj) html += '<div class="ch-adj">' + icon(c.adj > 0 ? "add-circle" : "subtract-circle", "ic-16") + (c.adj > 0 ? "Recargo por el medio de pago " : "Descuento por el medio de pago ") + '<b class="money">' + money(Math.abs(c.adj)) + "</b>" + (big ? '<span class="hint"> · se redondea al paso de ' + money(D.STEP) + "</span>" : "") + "</div>";
      }
      html += '<div class="ch-label">' + (big ? "Cómo paga" : "Medio") + (big && !st.split ? '<span class="hint">Elegí un medio para cambiar Efectivo, o repartí entre varios</span>' : "") + "</div>";
      html += '<div class="ch-tiles">' + methods.map(tile).join("") + "</div>";
      html += '<button class="link ch-split" data-a="split">' + icon(st.split ? "checkmark-circle" : "add-circle", "ic-16") + (st.split ? " Repartiendo: cada medio que tocás se suma" : " Repartir entre varios medios") + "</button>";
      if (st.lines.length > 1 || st.split || account) {
        html += '<div class="ch-lines">' + st.lines.map(function (x, i) {
          var M = D.PAY[x.m], p = pctOf(x);
          return '<div class="ch-line" data-row>' + icon(M.icon) + '<span class="nm">' + M.name + (p ? '<span class="hint"> · ' + (p > 0 ? "+" : "−") + Math.abs(p) + " %</span>" : "") + '</span><div class="input ' + (big ? "" : "touch") + '" style="width:' + (big ? 150 : 130) + 'px">$<input data-amt="' + i + '" inputmode="numeric" value="' + money(x.base).replace("$ ", "") + '"></div>' +
            '<button class="dots-btn" data-dots="row" data-rm="' + i + '" aria-label="Quitar ' + M.name + '">' + icon("dismiss") + "</button></div>";
        }).join("") + "</div>";
      }
      if (c.missing > 0) html += '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>Faltan ' + money(c.missing) + "</b>" + (big ? ": el último medio que agregues propone lo que falta." : "") + "</span></div>";
      else if (c.missing < 0) html += '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>Sobran ' + money(-c.missing) + "</b>: lo cargado tiene que ser el total exacto.</span></div>";
      var credit = st.lines.filter(function (x) { return x.m === "credit"; })[0];
      if (credit) html += '<div class="ch-label">Cuotas</div><div class="ch-plans">' + D.PAY.credit.plans.map(function (p) { return '<button class="tab" data-plan="' + p[0] + '" aria-selected="' + (credit.plan === p[0]) + '">' + p[0] + (p[0] === 1 ? " cuota" : " cuotas") + (p[1] ? " · +" + p[1] + " %" : "") + "</button>"; }).join("") + "</div>";
      if (st.lines.some(function (x) { return x.m === "account"; }) && cust) {
        var after = cust.debt + (st.lines.filter(function (x) { return x.m === "account"; })[0].base), over = cust.limit && after > cust.limit ? after - cust.limit : 0;
        html += '<div class="msgbar ' + (over || cust.late ? "warn" : "") + '">' + icon("receipt") + '<span class="grow">Debe ' + money(cust.debt) + " · límite " + (cust.limit ? money(cust.limit) : "sin límite") + (over ? " · <b>se pasa " + money(over) + "</b>" + (FB2.can("Vender sobre el límite") ? " (se avisa a Anomalías)" : ". Sin «Vender sobre el límite», así se pueden cobrar " + money(Math.max(0, cust.limit - cust.debt))) : "") + (cust.late ? " · atrasado " + cust.late + " días" : "") + "</span></div>";
      }
      if (st.lines.some(function (x) { return x.m === "cash"; })) {
        html += '<div class="ch-pay"><div class="field" style="flex:1"><label for="ch-pw">Paga con <span class="hint">(opcional)</span></label><div class="input ' + (big ? "lg" : "touch") + '"' + (big ? ' data-key="P"' : "") + '>$<input id="ch-pw" inputmode="numeric" value="' + esc(st.payWith) + '" placeholder="' + (big ? "Lo que te da el cliente" : "") + '"></div></div>' +
          '<div class="ch-change"><span class="hint">Vuelto</span><b class="money ' + (c.change != null && c.change < 0 ? "bad" : "") + '">' + (c.change == null ? "—" : c.change < 0 ? "No alcanza" : money(c.change)) + "</b></div></div>";
      }
      if (!account) {
        var needDoc = c.final >= D.BUSINESS.dniFrom && !(cust && cust.doc);
        if (needDoc && !st.invoiceA) html += '<div class="field"><label for="ch-doc">DNI o CUIT del comprador</label><div class="input ' + (big ? "" : "touch") + '"><input id="ch-doc" inputmode="numeric" value="' + esc(st.doc) + '"></div><span class="hint">' + (big ? "ARCA lo pide desde " + money(D.BUSINESS.dniFrom) + ". Sin él, la venta no se cobra." : "Lo pide ARCA") + "</span></div>";
        html += '<label class="switch ch-a"' + (big ? ' data-key="A"' : "") + '><input type="checkbox" data-a="inva"' + (st.invoiceA ? " checked" : "") + "><span><b>Factura A</b>" + (big ? '<span class="hint"> · pide el CUIT y trae los datos del padrón</span>' : "") + "</span></label>";
        if (st.invoiceA) {
          var valid = /^\d{2}-?\d{8}-?\d$/.test(st.cuit);
          html += '<div class="field"><label for="ch-cuit">CUIT</label><div class="input ' + (big ? "" : "touch") + (st.cuit && !valid ? " invalid" : "") + '"><input id="ch-cuit" inputmode="numeric" value="' + esc(st.cuit) + '" placeholder="30-11111111-8"></div>' + (st.cuit && !valid ? '<span class="err">' + icon("error-circle") + "Un CUIT tiene 11 números y su dígito verificador tiene que cerrar</span>" : "") + "</div>";
          if (valid) html += FB2.offline() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow">Sin conexión: tipeá la razón social y la condición; se verifican al volver.</span></div><div class="input"><input placeholder="Razón social"></div>'
            : '<div class="ch-padron">' + icon("building-retail") + '<div><b>Obras del Oeste SRL</b><div class="hint">Calle 12 N.º 1450, La Plata · Responsable inscripto</div></div><span class="tag ok">' + icon("checkmark") + "Del padrón</span></div>";
        }
      }
      if (DEV === "desktop") html += '<div class="coach">' + icon("keyboard") + "<b>Con el teclado</b><p>Enter cobra. Esc vuelve a la venta sin perder nada de lo cargado acá. Con Alt ves la letra de cada medio.</p></div>";
      l.body.innerHTML = html; FB2.iconize(l.body);
      var can = c.missing === 0 && !(c.change != null && c.change < 0 && c.pw) && !(st.invoiceA && !/^\d{2}-?\d{8}-?\d$/.test(st.cuit));
      foot.innerHTML = (DEV === "desktop" ? '<button class="btn lg" data-a="back">Volver a la venta</button>' : "") + '<button class="btn primary ' + (DEV === "desktop" ? "lg" : "xl") + ' ch-go" data-a="go"' + (can ? "" : " disabled") + ">" + icon("money") + "Cobrar " + money(account ? c.loaded : c.final) + (DEV === "desktop" ? '<span class="kbd" style="margin-left:6px;background:transparent;color:#fff;border-color:rgba(255,255,255,.5)">Enter</span>' : "") + "</button>";
      FB2.iconize(foot);
      wire();
    }
    function wire() {
      FB2.$$("[data-m]", l.body).forEach(function (b) { b.onclick = function () {
        var m = b.dataset.m; if (b.getAttribute("aria-disabled") === "true") { FB2.toast(reason(m), { kind: "info", icon: "info" }); return; }
        var c = calc();
        if (st.split) { if (st.lines.some(function (x) { return x.m === m; })) return; st.lines.push({ m: m, base: Math.max(0, c.missing), plan: 1 }); }
        else { var cap = m === "credit_bal" ? Math.min(cust.credit, target()) : target(); st.lines = [{ m: m, base: cap, plan: 1 }]; if (cap < target()) { st.split = true; } }
        render();
      }; });
      FB2.$$("[data-plan]", l.body).forEach(function (b) { b.onclick = function () { st.lines.filter(function (x) { return x.m === "credit"; })[0].plan = +b.dataset.plan; render(); }; });
      FB2.$$("[data-rm]", l.body).forEach(function (b) { b.onclick = function () { if (st.lines.length === 1) return; st.lines.splice(+b.dataset.rm, 1); render(); }; });
      FB2.$$("[data-amt]", l.body).forEach(function (inp) { inp.onchange = function () { st.lines[+inp.dataset.amt].base = Number(inp.value.replace(/\./g, "")) || 0; render(); }; });
      FB2.$$("[data-up]", l.body).forEach(function (cb) { cb.onchange = function () { var i = +cb.dataset.up; if (cb.checked) st.picked.push(i); else st.picked.splice(st.picked.indexOf(i), 1);
        if (st.picked.length) { amountTyped = st.picked.reduce(function (a, k) { return a + cust.unpaid[k].left; }, 0); st.lines.forEach(function (x, k) { x.base = k === 0 ? amountTyped : 0; }); } render(); }; });
      var sp = l.body.querySelector("[data-a=split]"); if (sp) sp.onclick = function () { st.split = !st.split; if (!st.split) st.lines = [st.lines[0]], st.lines[0].base = target(); render(); };
      var how = l.body.querySelector("[data-a=how]"); if (how) how.onclick = function () { var t = o.totals; FB2.dialog({ title: "Cómo se calcula el total", icon: "calculator", body: '<dl class="kv" style="font-size:14px"><dt>Suma de ' + t.count + ' renglones</dt><dd class="money">' + money(t.sum) + "</dd>" + (t.disc ? "<dt>Descuento sobre el total</dt><dd>− " + money(t.disc) + "</dd>" : "") + '<dt>Redondeo al paso de ' + money(D.STEP) + '</dt><dd class="money">' + money(t.rounding) + '</dd><dt>Total</dt><dd class="money">' + money(t.total) + "</dd>" + (calc().adj ? "<dt>Por el medio de pago</dt><dd>" + money(calc().adj) + "</dd><dt>A cobrar</dt><dd>" + money(calc().final) + "</dd>" : "") + "</dl>", foot: '<button class="btn primary" data-close>Entendido</button>' }); };
      var pw = l.body.querySelector("#ch-pw"); if (pw) pw.oninput = function () { st.payWith = pw.value; var c = calc(), out = l.body.querySelector(".ch-change b"); out.textContent = c.change == null ? "—" : c.change < 0 ? "No alcanza" : money(c.change); out.classList.toggle("bad", c.change != null && c.change < 0); };
      var amt = l.body.querySelector("#ch-amt"); if (amt) amt.onchange = function () { amountTyped = Number(amt.value.replace(/\./g, "")) || 0; st.lines.forEach(function (x, k) { x.base = k === 0 ? amountTyped : 0; }); render(); };
      var ia = l.body.querySelector("[data-a=inva]"); if (ia) ia.onchange = function () { st.invoiceA = ia.checked; render(); var ci = l.body.querySelector("#ch-cuit"); if (ci && DEV === "desktop") ci.focus(); };
      var cu = l.body.querySelector("#ch-cuit"); if (cu) cu.onchange = function () { st.cuit = cu.value.trim(); render(); };
      var dc = l.body.querySelector("#ch-doc"); if (dc) dc.onchange = function () { st.doc = dc.value; };
      var bk = foot.querySelector("[data-a=back]"); if (bk) bk.onclick = function () { l.close(); };
      foot.querySelector("[data-a=go]").onclick = go;
    }
    function go() {
      var btn = foot.querySelector("[data-a=go]"); if (btn.disabled) return;
      var c = calc();
      if (o.otherCharged) { FB2.dialog({ title: "Ya la cobró otra persona", icon: "info", body: "<p>Ana Núñez la cobró desde el celular a las 11:58. No se cobra dos veces.</p>", foot: '<button class="btn primary" data-close>Entendido</button>', onClose: function () { l.close(true); o.onDone && o.onDone({ other: true, total: c.final }); } }); return; }
      FB2.busy(btn, { label: account ? "Guardando el pago…" : "Cobrando…", ms: 900 }).then(function () {
        l.close(true);
        o.onDone && o.onDone({ total: account ? c.loaded : c.final, change: c.change && c.change > 0 ? c.change : 0, methods: st.lines.map(function (x) { return D.PAY[x.m].name; }), invoiceA: st.invoiceA });
      });
    }
    l.key = function (e) { if (e.key === "Enter" && !/^(INPUT)$/.test(document.activeElement.tagName || "")) { go(); return true; } return false; };
    document.addEventListener("keydown", function k(e) { if (l.closed) { document.removeEventListener("keydown", k); return; } if (e.key === "Enter" && FB2.topLayer() === l && !e.altKey) { if (document.activeElement && document.activeElement.id === "ch-pw" || !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); go(); } } });
    render();
    return l;
  }

  var css = document.createElement("style");
  css.textContent = [
    ".charge .sheet-b{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-content:start}",
    ".ch-hero{display:grid;justify-items:start;gap:2px;padding:16px 18px;border-radius:12px;background:linear-gradient(135deg,var(--brand-30),var(--brand-70));color:#fff}",
    ".ch-hero .hint{color:rgba(255,255,255,.8)} .ch-total{font-size:44px;line-height:52px;font-weight:700;letter-spacing:-.02em} .ch-how{color:#CFE4FA}",
    ".ch-adj{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--fg-2)}",
    ".ch-label{font-weight:600;display:flex;gap:8px;align-items:baseline;justify-content:space-between}",
    ".ch-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}",
    ".ch-tile{position:relative;display:grid;justify-items:start;gap:2px;padding:12px;border-radius:8px;border:1px solid var(--stroke-1);background:#fff;text-align:left;min-height:76px;transition:transform var(--t-fast) var(--ease)}",
    ".ch-tile:hover{border-color:var(--brand-80);background:var(--brand-170)} .ch-tile:active{transform:scale(.98)}",
    ".ch-tile .ic{color:var(--fg-3)} .ch-tile .nm{font-weight:600} .ch-tile .nt{font-size:12px;color:var(--fg-3);line-height:16px}",
    ".ch-tile.on{border:2px solid var(--brand-80);background:var(--brand-160);padding:11px} .ch-tile.on .ic{color:var(--brand-80)}",
    ".ch-tile .ck .ic{color:#fff}",
    ".ch-tile .ck{position:absolute;top:8px;right:8px;width:20px;height:20px;border-radius:50%;background:var(--brand-80);color:#fff;display:grid;place-items:center}",
    ".ch-tile[aria-disabled=true]{background:var(--surface-3);color:var(--fg-disabled);border-style:dashed} .ch-tile[aria-disabled=true] .nt{color:var(--fg-3)}",
    ".ch-split{justify-self:start;display:inline-flex;gap:6px;align-items:center;font-size:13px}",
    ".ch-lines{display:grid;border:1px solid var(--stroke-2);border-radius:8px;overflow:hidden}",
    ".ch-line{display:flex;align-items:center;gap:10px;padding:8px 10px 8px 12px;border-bottom:1px solid var(--stroke-3)} .ch-line:last-child{border:0} .ch-line .nm{flex:1;font-weight:600}",
    ".ch-plans{display:flex;gap:6px;flex-wrap:wrap} .ch-plans .tab{border-color:var(--stroke-1);background:#fff}",
    ".ch-pay{display:flex;gap:16px;align-items:end} .ch-change{display:grid;justify-items:end;min-width:140px} .ch-change b{font-size:24px;line-height:32px} .ch-change b.bad{color:var(--bad-fg);font-size:16px}",
    ".ch-padron{display:flex;gap:12px;align-items:center;padding:12px;border-radius:8px;background:var(--surface-2);border:1px solid var(--stroke-2)} .ch-padron>div{flex:1}",
    ".ch-cust{display:flex;gap:12px;align-items:center;padding:12px;border-radius:8px;background:var(--brand-160)}",
    ".ch-unpaid{display:grid;border:1px solid var(--stroke-2);border-radius:8px} .ch-up{padding:10px 12px;border-bottom:1px solid var(--stroke-3)} .ch-up:last-child{border:0}",
    ".ch-foot .ch-go{min-width:240px} .phone .ch-foot{padding:10px 16px 26px} .phone .ch-foot .ch-go{flex:1}",
    ".phone .ch-tiles{grid-template-columns:repeat(3,minmax(0,1fr))} .phone .ch-tile{min-height:64px;padding:10px;justify-items:center;text-align:center} .phone .ch-tile.on{padding:9px}",
    ".phone .ch-hero{justify-items:center;padding:14px} .phone .ch-total{font-size:40px}",
    ".phone .ch-pay{gap:12px} .ch-pay .field{min-width:0} .phone .ch-change{min-width:96px}"
  ].join("\n");
  document.head.appendChild(css);
  FB2.openCharge = openCharge;
})();
