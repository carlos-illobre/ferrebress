/* «Hay N» y «Sacar N» (09 · pantalla 3), una sola vez para toda la versión 1.5.
   Lo abren Stock y su hoja, la ficha del producto (07), Anomalías (06) y quien lo necesite:

   FB.openStockAdjust(item, "set" | "take", {
     onSave(res),        // res = {mode, n, before, after, motive, motiveName, note}; la pantalla aplica el cambio
     onUndo(),           // «Deshacer» de la tostada: la pantalla vuelve a como estaba
     onRace(stock),      // otra persona lo cambió (con race): la pantalla muestra el número nuevo
     race: 11,           // número que «puso otra persona» antes de guardar (opcional, para la maqueta)
     fail: true,         // el guardado falla una vez, con «Reintentar» (opcional)
     only: "set",        // sin la pestaña de la otra (Anomalías solo dice «Hay N»)
     value: 3            // cantidad ya escrita
   })
   item = {desc, brand, code, sectorName, unit ("un."|"kg"|"m"|"L"), stock (null: sin contar), entered, since,
           reserved, reservedFor, supplierName, anomaly (vendidos sin stock)}
   09 · R5.12: «Hay N» y «Sacar N» son los mismos en toda la aplicación y llevan los textos del dispositivo:
   largos en la computadora, cortos en el celular (00 · R3.2). Dicen lo mismo; cambia cuánto explican. */
(function () {
  "use strict";
  /* Los sectores del local (09 · R5), una sola lista para toda la versión 1.5: Stock, Conteos,
     la ficha del producto, Vender y Anomalías nombran los mismos. Queda en window.FB_SECTORS
     (para los datos de cada pantalla, que se arman antes que el marco) y en FB.SECTORS. */
  var SECTORS = window.FB_SECTORS = [
    { id: "mos", name: "Mostrador" },
    { id: "fij", name: "Pasillo 1 · Fijaciones" },
    { id: "gra", name: "Pasillo 1 · Granel" },
    { id: "her", name: "Pasillo 2 · Herramientas" },
    { id: "med", name: "Pasillo 2 · Medición" },
    { id: "pin", name: "Pinturería" },
    { id: "san", name: "Sanitarios" },
    { id: "ele", name: "Electricidad" },
    { id: "dep", name: "Depósito del fondo" }
  ];
  var MOTIVES = [
    { id: "count", name: "Conté y hay otra cantidad", set: true, take: false },
    { id: "broken", name: "Rotura", set: true, take: true },
    { id: "lost", name: "Robo o pérdida", set: true, take: true },
    { id: "use", name: "Uso del local", set: true, take: true },
    { id: "gift", name: "Regalo", set: true, take: true },
    { id: "faulty", name: "Fallado", set: false, take: true },
    { id: "return", name: "Devolución al proveedor", set: false, take: true },
    { id: "other", name: "Otro", set: true, take: true }
  ];
  function isPhone() { return /\/phone\//.test(location.pathname) || !!document.querySelector('link[href*="phone.css"]'); }
  function t(long, short) { return isPhone() ? short : long; }
  function dec(unit) { return unit === "kg" ? 2 : (unit === "m" || unit === "L") ? 1 : 0; }
  function parseQty(str, unit, positive) {
    var s = String(str).trim().replace(/\./g, "").replace(",", ".");
    if (!s) return { error: "Escribí la cantidad" };
    if (!/^-?\d+(\.\d+)?$/.test(s)) return { error: "«" + str + "» no es una cantidad. Va un número, por ejemplo " + (unit === "kg" ? "2,5" : "12") + "." };
    var n = parseFloat(s);
    if (n < 0) return { error: "No va una cantidad negativa." };
    if (positive && n === 0) return { error: "Va una cantidad mayor que 0." };
    var d = (s.split(".")[1] || "").length;
    if (d > dec(unit)) return { error: dec(unit) === 0 ? "Va una cantidad entera: este producto se vende por unidad." : "En " + unit + " van hasta " + dec(unit) + (dec(unit) === 1 ? " decimal" : " decimales") + ", por ejemplo " + (unit === "kg" ? "2,55" : "4,5") + "." };
    return { value: n };
  }
  function bigChange(before, after) { var d = Math.abs(after - before); return d > 10 && (before === 0 || d / before > 0.5); }
  function qtyHtml(FB, p) {
    if (p.stock == null) return '<span class="adj-uncounted"><span class="pill outline">sin contar</span>' + (p.entered ? "<small>entraron " + FB.qty(p.entered, p.unit) + (p.since ? " desde el " + p.since : "") + "</small>" : "") + "</span>";
    return '<span class="adj-now num">' + FB.qty(p.stock, p.unit) + "</span>";
  }

  function openStockAdjust(p, mode, o) {
    o = o || {};
    var FB = window.FB, $ = FB.$, $$ = FB.$$;
    var S = { mode: mode || "set", motive: mode === "take" ? null : "count", raceSeen: false, fail: !!o.fail };
    var tabs = o.only ? "" : '<div class="segmented block" role="tablist"><button data-m="set" data-key="Y">' + FB.icon("list-checks", "icon-s") + 'Hay N' + t(' <span class="t-detail" style="font-weight:600">· digo cuántas hay</span>', "") + '</button><button data-m="take" data-key="S">' + FB.icon("minus", "icon-s") + 'Sacar N' + t(' <span class="t-detail" style="font-weight:600">· saco algunas</span>', "") + '</button></div>';
    var body = FB.h('<div style="display:grid;gap:16px">' + tabs +
      '<div class="adj-qty"><div class="field"><label for="adj-n" data-lab></label><div class="input-group lg"><input id="adj-n" class="input num" inputmode="decimal" autocomplete="off"><span class="affix end">' + p.unit + '</span></div><div class="error-text" data-err hidden></div></div>' +
      '<div style="padding-top:2px;text-align:right" data-now><div class="t-label" style="margin-bottom:10px">Figura</div>' + qtyHtml(FB, p) + "</div></div>" +
      '<div class="adj-calc" data-calc></div>' +
      '<div class="field"><div class="label">Motivo' + t(' <span class="optional key-only">↑ ↓ o su número</span>', "") + '</div><div class="adj-motives" data-motives></div><div class="error-text" data-merr hidden></div></div>' +
      '<div class="field"><label for="adj-note">Nota <span class="optional" data-optional>opcional</span></label><input id="adj-note" class="input" placeholder="' + t("Por ejemplo: se cayó del estante al reponer", "Qué pasó") + '" autocomplete="off"><div class="error-text" data-nerr hidden></div></div>' +
      '<div data-warns style="display:grid;gap:8px"></div>' +
      "</div>");
    var foot = FB.h('<div style="display:contents"><span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok"><span data-oklab>Guardar</span><span class="hint">Enter</span></button></div>');
    var sub = [p.brand, p.code, p.sectorName].filter(Boolean).join(" · ");
    var d = FB.dialog({ icon: S.mode === "take" ? "minus" : "list-checks", title: FB.esc(p.desc), subtitle: FB.esc(sub), body: body, foot: foot, focus: "#adj-n" });
    var inp = $("#adj-n", d.el), note = $("#adj-note", d.el);

    function motivesFor() { return MOTIVES.filter(function (m) { return S.mode === "set" ? m.set : m.take; }); }
    function paintMode() {
      $$("[data-m]", d.el).forEach(function (b) { b.classList.toggle("is-selected", b.dataset.m === S.mode); });
      $("[data-lab]", d.el).textContent = S.mode === "set" ? "¿Cuántas hay?" : "¿Cuántas sacás?";
      var list = motivesFor();
      if (S.motive && !list.some(function (m) { return m.id === S.motive; })) S.motive = null;
      if (S.mode === "set" && !S.motive) S.motive = "count";
      $("[data-motives]", d.el).innerHTML = list.map(function (m, i) {
        return '<button class="adj-motive' + (m.id === S.motive ? " is-selected" : "") + '" data-mo="' + m.id + '" data-key="' + (i + 1) + '"><span class="n">' + (i + 1) + "</span>" + m.name + "</button>";
      }).join("");
      FB.decorate($("[data-motives]", d.el));
      $$("[data-mo]", d.el).forEach(function (b) { b.addEventListener("click", function () { S.motive = b.dataset.mo; $("[data-merr]", d.el).hidden = true; $("[data-optional]", d.el).textContent = S.motive === "other" ? "obligatoria con «Otro»" : "opcional"; paintMode(); inp.focus(); }); });
      calc();
    }
    function warn(cls, ic, html) { return '<div class="notice ' + cls + ' fade-in">' + FB.icon(ic, "icon") + '<div class="grow">' + html + "</div></div>"; }
    function calc() {
      var r = inp.value.trim() ? parseQty(inp.value, p.unit, S.mode === "take") : null;
      var c = $("[data-calc]", d.el), w = $("[data-warns]", d.el), err = $("[data-err]", d.el), lab = $("[data-oklab]", d.el);
      inp.parentNode.classList.remove("is-invalid"); err.hidden = true; w.innerHTML = "";
      var warns = [];
      if (!r) { c.innerHTML = '<span class="t-detail">' + (S.mode === "set" ? t("Escribí cuántas hay y se ve la cuenta.", "Escribí cuántas hay.") : t("Escribí cuántas sacás y se ve cuántas quedan.", "Escribí cuántas sacás.")) + "</span>"; lab.textContent = S.mode === "set" ? "Guardar" : "Sacar"; return null; }
      if (r.error) { showErr(r.error); c.innerHTML = '<span class="t-detail">—</span>'; return null; }
      var n = r.value, before = p.stock, after;
      if (S.mode === "set") {
        after = n;
        if (before == null) c.innerHTML = FB.icon("circle-check", "icon-s") + "<span>Estaba sin contar: pasa a tener <span class=num>" + FB.qty(n, p.unit) + "</span></span>";
        else if (n === before) c.innerHTML = FB.icon("circle-check", "icon-s") + "<span>Hay <span class=num>" + FB.qty(n, p.unit) + "</span>" + t(", como figura: queda anotado que se revisó", ", como figura") + "</span>";
        else c.innerHTML = FB.icon("calculator", "icon-s") + "<span>Había <span class=num>" + FB.qty(before, p.unit) + "</span>, hay <span class=num>" + FB.qty(n, p.unit) + "</span>: se " + (n < before ? "restan" : "suman") + " <span class=num>" + FB.qty(Math.abs(n - before), p.unit) + "</span></span>";
        lab.textContent = "Guardar: hay " + FB.qty(n, p.unit);
      } else {
        if (before != null && n > before) {
          showErr("No podés sacar " + FB.qty(n, p.unit) + ": figuran " + FB.qty(before, p.unit) + "." + t(" Si en el estante hay otra cantidad, decilo con «Hay N».", ""), !o.only);
          c.innerHTML = '<span class="t-detail">—</span>'; return null;
        }
        after = before == null ? null : Math.round((before - n) * 100) / 100;
        c.innerHTML = before == null ? FB.icon("info", "icon-s") + "<span>Está sin contar: se anota que sacaste <span class=num>" + FB.qty(n, p.unit) + "</span> y sigue sin contar</span>"
          : FB.icon("calculator", "icon-s") + "<span>Hay <span class=num>" + FB.qty(before, p.unit) + "</span>, quedan <span class=num>" + FB.qty(after, p.unit) + "</span></span>";
        lab.textContent = "Sacar " + FB.qty(n, p.unit);
      }
      if (before != null && after != null && bigChange(before, after)) warns.push(warn("urgent", "triangle-alert", t("<b>Es un cambio grande:</b> queda anotado para revisar, en Anomalías. Se guarda igual.", "<b>Cambio grande:</b> va a Anomalías. Se guarda igual.")));
      if (p.reserved && after != null && after < p.reserved) warns.push(warn("urgent", "user-check", "Hay <b>" + p.reserved + " apartados</b>" + (p.reservedFor ? " para el pedido de " + FB.esc(p.reservedFor) : "") + ". Con " + FB.qty(after, p.unit) + " no alcanzan: el pedido vuelve a «Pendiente»."));
      if (S.mode === "take" && S.motive === "faulty") warns.push(warn("info", "shield-alert", "Lo que sacás va a <b>Fallados</b>" + (p.supplierName ? ", con " + FB.esc(p.supplierName) : "") + ", para reclamárselo."));
      if (S.mode === "take" && S.motive === "return") warns.push(warn("info", "truck", "Sale del stock y no va a Fallados. Si " + (p.supplierName ? FB.esc(p.supplierName) : "el proveedor") + " te lo acredita, cargá su nota de crédito en Negocio → Proveedores."));
      if (p.anomaly && S.mode === "set") warns.push(warn("info", "circle-check", "Se vendieron " + FB.qty(p.anomaly, p.unit) + " sin stock: con este «Hay N» se cierra la anomalía «no inventariado»."));
      w.innerHTML = warns.join("");
      return { n: n, before: before, after: after };
    }
    function showErr(text, offerSet) {
      var err = $("[data-err]", d.el);
      inp.parentNode.classList.add("is-invalid");
      err.innerHTML = FB.icon("circle-alert", "icon-s") + "<span>" + text + (offerSet ? ' <button class="link" data-act="to-set" style="font:inherit">Hacer «Hay N»</button>' : "") + "</span>";
      err.hidden = false;
      var b = $('[data-act="to-set"]', err); if (b) b.addEventListener("click", function () { S.mode = "set"; inp.value = ""; paintMode(); inp.focus(); });
    }
    function confirm() {
      var res = calc();
      if (!inp.value.trim()) { showErr(S.mode === "set" ? "Escribí cuántas hay. Vale 0." : "Escribí cuántas sacás: va una cantidad mayor que 0."); inp.focus(); return; }
      if (!res) { inp.focus(); return; }
      if (!S.motive) { var me = $("[data-merr]", d.el); me.innerHTML = FB.icon("circle-alert", "icon-s") + t("Elegí el motivo: por ejemplo «Rotura» o «Uso del local».", "Elegí el motivo."); me.hidden = false; return; }
      if (S.motive === "other" && !note.value.trim()) { var ne = $("[data-nerr]", d.el); ne.innerHTML = FB.icon("circle-alert", "icon-s") + t("Con «Otro», contá en la nota qué pasó: sin nota no se guarda.", "Con «Otro», va la nota."); ne.hidden = false; note.classList.add("is-invalid"); note.focus(); return; }
      var ok = $('[data-act="ok"]', d.el);
      if (FB.offline()) return;
      if (o.race != null && S.mode === "set" && !S.raceSeen) {
        S.raceSeen = true;
        FB.busy(ok, 500, null, function () {
          p.stock = o.race; calc();
          $("[data-warns]", d.el).insertAdjacentHTML("afterbegin", warn("error", "users", "<b>Lo cambió otra persona recién: ahora hay " + FB.qty(o.race, p.unit) + ".</b> Tu ajuste no se guardó. Mirá la cuenta y decidí de nuevo."));
          $("[data-now]", d.el).innerHTML = '<div class="t-label" style="margin-bottom:10px">Figura</div>' + qtyHtml(FB, p);
          if (o.onRace) o.onRace(o.race);
        });
        return;
      }
      if (S.fail) {
        FB.busy(ok, 1200, "Guardando…", function () {
          $("[data-warns]", d.el).insertAdjacentHTML("afterbegin", '<div class="notice error fade-in">' + FB.icon("circle-x", "icon") + '<div class="grow"><b>No se pudo guardar:</b> el servidor no contestó a tiempo. Lo que escribiste sigue acá.<div class="actions"><button class="btn sm" data-act="retry">' + FB.icon("refresh-cw", "icon-s") + "Reintentar</button></div></div></div>");
          var rb = $('[data-act="retry"]', d.el); rb.addEventListener("click", function () { S.fail = false; rb.closest(".notice").remove(); confirm(); });
        });
        return;
      }
      FB.busy(ok, 350, null, function () {
        var mo = MOTIVES.filter(function (m) { return m.id === S.motive; })[0];
        var out = { mode: S.mode, n: res.n, before: res.before, after: res.after, motive: mo.id, motiveName: mo.name, note: note.value.trim() };
        d.close("ok");
        var text = S.mode === "set" ? (res.before == null ? "Ahora hay " + FB.qty(res.n, p.unit) + ": dejó de estar sin contar" : res.n === res.before ? "Quedó revisado: hay " + FB.qty(res.n, p.unit) : "Ajustaste a " + FB.qty(res.n, p.unit) + " (había " + FB.qty(res.before, p.unit) + ")")
          : "Sacaste " + FB.qty(res.n, p.unit) + " · " + mo.name + (S.motive === "faulty" ? " · va a Fallados" : "");
        if (o.onSave) o.onSave(out);
        FB.toast(text, { ok: true, undo: o.onUndo ? function () { o.onUndo(out); FB.toast("Deshiciste el ajuste: volvió a " + (res.before == null ? "sin contar" : FB.qty(res.before, p.unit))); } : null });
      });
    }
    $$("[data-m]", d.el).forEach(function (b) { b.addEventListener("click", function () { S.mode = b.dataset.m; paintMode(); inp.focus(); inp.select(); }); });
    inp.addEventListener("input", calc);
    note.addEventListener("input", function () { note.classList.remove("is-invalid"); $("[data-nerr]", d.el).hidden = true; });
    $('[data-act="ok"]', d.el).addEventListener("click", confirm);
    d.el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.altKey && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); e.stopPropagation(); confirm(); }
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !e.altKey) {
        e.preventDefault(); e.stopPropagation();
        var list = motivesFor(), i = list.map(function (m) { return m.id; }).indexOf(S.motive);
        i = i < 0 ? 0 : Math.max(0, Math.min(list.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
        S.motive = list[i].id; paintMode();
      }
    }, true);
    if (FB.offline()) {
      body.classList.add("is-offline-dim"); $('[data-act="ok"]', d.el).disabled = true;
      body.insertAdjacentElement("beforebegin", FB.h('<div class="offline-banner" style="margin:0 0 12px">' + FB.icon("wifi-off", "icon") + '<span class="grow">' + t("Ajustar el stock necesita conexión.", "Necesita conexión.") + '</span></div>'));
    }
    paintMode();
    if (o.value != null) { inp.value = String(o.value).replace(".", ","); calc(); }
    return d;
  }
  function install() { if (window.FB) { window.FB.openStockAdjust = openStockAdjust; window.FB.STOCK_MOTIVES = MOTIVES; window.FB.SECTORS = SECTORS; } }
  install();
  document.addEventListener("fb:ready", install);
})();
