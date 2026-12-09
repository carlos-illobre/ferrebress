/* Versión 2 · Cómo se ve y cómo se guarda un ajuste para todos (06 · R2), igual en los dos dispositivos.
   FB2.adm.control(it)          el control de un ajuste (número, lista, márgenes, recargos, cuotas, categorías…)
   FB2.adm.wire(row, it, o)     lo hace andar: se guarda al cambiarlo, con «Deshacer» 5 segundos (R2.1); un valor que
                                no vale dice el rango en el lugar y queda el anterior (R2.2); el redondeo y el dólar
                                muestran antes cuántos precios cambian (R3.4, R14.2); con el caso «conflict», otra
                                persona lo cambió recién (R2.3). o: { onSaved(it), go(id) } */
(function () {
  "use strict";
  var A = FB2.adm, icon = FB2.icon, esc = FB2.esc, S = FB2.S, DEV = FB2.device, D = window.D2;
  var edit = function () { return FB2.can("Cambiar los ajustes") && FB2.netOk(false); };
  var conflictUsed = false;

  function numInput(it, v, extra) {
    var dis = edit() ? "" : " disabled";
    return '<div class="input bb-num' + (DEV === "phone" ? " touch" : "") + (it.money || it.dec ? " wide" : "") + '"' + (extra || "") + ">" + (it.money ? '<span class="u">$</span>' : "") +
      '<input data-in inputmode="' + (it.dec || it.min < 0 ? "decimal" : "numeric") + '" value="' + (v == null ? "" : A.fmtNum(v, it.money ? null : it)) + '"' + (v == null ? ' placeholder="Falta cargarlo"' : "") + dis + ' aria-label="' + esc(it.name) + '">' +
      (it.unit && it.unit !== "$" ? '<span class="u">' + esc(it.unit) + "</span>" : "") + "</div>";
  }
  function control(it) {
    var dis = edit() ? "" : " disabled";
    switch (it.type) {
      case "number": return numInput(it, it.value);
      case "choice":
        if (DEV === "phone") return '<button class="btn touch bb-pick" data-pick' + dis + ">" + esc(A.fmtVal(it)) + icon("chevron-down", "ic-16") + "</button>";
        return '<div class="seg' + (it.options.length > 7 ? " grid" : "") + '" role="radiogroup" aria-label="' + esc(it.name) + '">' + it.options.map(function (o) { return '<button role="radio" data-v="' + o[0] + '" aria-checked="' + (o[0] === it.value) + '"' + dis + ">" + esc(o[1]) + "</button>"; }).join("") + "</div>";
      case "quick": return '<div class="bb-quick">' + it.value.map(function (v, i) { return '<label class="bb-q"><span class="kbd">' + (i + 1) + '</span><span class="input' + (DEV === "phone" ? " touch" : "") + '"><input data-q="' + i + '" inputmode="numeric" value="' + v + '"' + dis + ' aria-label="Margen rápido ' + (i + 1) + '"><span class="u">%</span></span></label>'; }).join("") + "</div>";
      case "pay": return '<div class="bb-pay">' + it.value.map(function (x, i) { return '<label class="bb-payrow"><span>' + esc(x[0]) + '</span><span class="input bb-num' + (DEV === "phone" ? " touch" : "") + '"><input data-p="' + i + '" inputmode="decimal" value="' + A.fmtNum(x[1], { dec: true }) + '"' + dis + '><span class="u">%</span></span></label>'; }).join("") + "</div>";
      case "plans": return '<div class="bb-plans"><div class="bb-plh"><span>Cuotas</span><span>Recargo</span><span></span></div>' + it.value.map(function (x, i) {
          return '<div class="bb-pl"><span class="input' + (DEV === "phone" ? " touch" : "") + '"><input data-c="' + i + '" inputmode="numeric" value="' + x[0] + '"' + dis + '></span><span class="input' + (DEV === "phone" ? " touch" : "") + '"><input data-r="' + i + '" inputmode="decimal" value="' + A.fmtNum(x[1], { dec: true }) + '"' + dis + '><span class="u">%</span></span>' +
            '<button class="btn subtle icon" data-del="' + i + '" aria-label="Quitar ' + x[0] + ' cuotas"' + (dis || it.value.length < 2 ? " disabled" : "") + ">" + icon("dismiss") + "</button></div>"; }).join("") +
        '<button class="btn subtle bb-add" data-addplan' + (dis || it.value.length >= 12 ? " disabled" : "") + ">" + icon("add") + "Agregar cuotas</button></div>";
      case "cats": return '<div class="bb-cats">' + it.value.map(function (x, i) {
          return '<div class="bb-cat' + (x[1] ? "" : " off") + '"><span class="grow"><b>' + esc(x[0]) + '</b><span class="hint">' + (x[1] ? (x[2] ? x[2] + " gastos" : "Sin gastos") : "Dada de baja · sus " + x[2] + " gastos la conservan") + "</span></span>" +
            (x[1] ? '<button class="btn subtle' + (DEV === "phone" ? " touch" : "") + '" data-cat="' + i + '"' + dis + ">" + (x[2] ? "Dar de baja" : "Borrar") + "</button>" : '<button class="btn subtle" data-react="' + i + '"' + dis + ">Volver a usarla</button>") + "</div>"; }).join("") +
        '<div class="bb-catnew"><span class="input' + (DEV === "phone" ? " touch" : "") + '">' + icon("add") + '<input data-newcat placeholder="Categoría nueva" maxlength="30"' + dis + '></span></div></div>';
      case "tz": return '<span class="bb-ro">' + icon("globe-clock") + "<b>" + esc(it.value) + "</b> · 11:58</span>";
      case "text": return '<span class="input bb-text' + (DEV === "phone" ? " touch" : "") + '"><input data-t value="' + esc(it.value) + '"' + dis + ' aria-label="' + esc(it.name) + '"></span>';
      case "logo": return '<span class="bb-logo"><img src="../../common/brand/isotype.svg" alt="El logo"><button class="btn' + (DEV === "phone" ? " touch" : "") + '" data-logo' + dis + ">Cambiar</button></span>";
      case "arca":
        var mine = FB2.can("Cargar el certificado de ARCA") && FB2.netOk(false);
        return '<div class="bb-arca"><span class="bb-ro">' + icon("checkmark-circle-f") + "<span><b>CUIT 30-71234567-9</b><br>Certificado cargado, vale hasta el 14/3/2027</span></span>" +
          (mine ? '<span class="bb-arca-b"><button class="btn" data-arca="change">' + icon("arrow-upload") + 'Cambiar</button><button class="btn" data-arca="test">' + icon("flash") + "Probar</button></span>" : '<span class="hint">' + icon("lock-closed", "ic-16") + " Lo carga " + esc(A.HOLDERS["Cargar el certificado de ARCA"]) + "</span>") + "</div>";
      case "link": return '<button class="btn' + (DEV === "phone" ? " touch" : "") + '" data-link="' + it.go[0] + '">' + esc(it.go[1]) + icon("chevron-right", "ic-16") + "</button>";
      case "same": return '<span class="bb-ro"><b>' + esc(it.value) + '</b></span><button class="link" data-link="' + it.go[0] + '">' + esc(it.go[1]) + "</button>";
    }
    return "";
  }

  function msg(row, html, kind) {
    var box = row.querySelector(".bb-msg"); if (!box) { box = document.createElement("div"); box.className = "bb-msg"; (row.querySelector(".st-ctl") || row).appendChild(box); }
    box.innerHTML = html ? '<div class="' + (kind === "conf" ? "bb-conf" : "bb-err") + '">' + icon(kind === "conf" ? "people" : "error-circle") + "<span>" + html + "</span></div>" : "";
    var inp = row.querySelector(".input"); if (inp) inp.classList.toggle("invalid", !!html && kind !== "conf");
  }
  function saved(it, old, label, o, noUndo) {
    FB2.toast(esc(it.name) + ": " + esc(label) + "." + (noUndo ? "" : ""), noUndo ? { ms: 4000 } : { ms: 5000, undo: function () { it.value = old; o.redraw && o.redraw(); } });
    o.onSaved && o.onSaved(it);
  }
  function conflict(row, it, o) {
    if (S["case"] !== "conflict" || conflictUsed) return false;
    conflictUsed = true;
    var nv = it.type === "number" ? (it.id === "linkDays" ? 15 : Math.min(it.max, Math.max(it.min, Math.round((it.value || it.min) * 1.5)))) : it.options[0][0];
    it.value = nv; o.redraw && o.redraw();
    var r = o.findRow ? o.findRow(it.id) : row;
    msg(r, "Lo cambió <b>Héctor Bustos</b> recién: ahora vale <b>" + esc(A.fmtVal(it)) + "</b>. Tu cambio no se guardó: decidí de nuevo.", "conf");
    return true;
  }

  /* El redondeo y el dólar: antes de guardar, cuántos precios cambian (R3.4, R3.7, R14.2) */
  function stepLabel(v) { return v === "0.01" ? "sin redondeo" : "el paso de " + A.setting("step").options.filter(function (x) { return x[0] === v; })[0][1]; }
  function roundUp(x, step) { return Math.ceil(Math.round(x * 100) / 100 / step - 1e-9) * step; }
  function showPrice(n, step) { var dec = step < 0.1 ? 2 : step < 1 ? 1 : 0; var f = n.toFixed(dec).split("."); return "$ " + f[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (f[1] ? "," + f[1] : ""); }
  function examples(v) {
    var step = +v;
    if (FB2.can("Ver costos")) {
      return D.PRODUCTS.filter(function (p) { return p.c != null && p.m != null && !p.kind; }).slice(0, 4).map(function (p) { var c = D.calc(p); return [p.desc, FB2.money(p.p), showPrice(roundUp(c.withVat, step), step)]; });
    }
    return [["Un precio calculado de $ 15.001", "$ 16.000", showPrice(roundUp(15001, step), step)], ["Uno de $ 1.201,20", "$ 2.000", showPrice(roundUp(1201.2, step), step)], ["Uno de $ 3.630", "$ 4.000", showPrice(roundUp(3630, step), step)]];
  }
  function confirmPrices(it, v, n, o) {
    return new Promise(function (res) {
      var body = it.id === "step"
        ? '<p>Al guardar, <b>todos los precios de venta</b> se recalculan con ' + esc(stepLabel(v)) + ", para arriba. " + (DEV === "desktop" ? "Es todo o nada: si algo falla, no cambia ninguno." : "") + "</p>" +
          '<div class="bb-ex"><div class="bb-exh"><span>' + (FB2.can("Ver costos") ? "Del catálogo" : "Por ejemplo") + "</span><span>Hoy</span><span>Queda</span></div>" + examples(v).map(function (e) { return "<div><span>" + esc(e[0]) + "</span><span>" + e[1] + "</span><b>" + e[2] + "</b></div>"; }).join("") + "</div>" +
          (DEV === "desktop" ? '<p class="hint" style="margin-top:8px">No tiene «Deshacer»: para volver, se elige el paso anterior y se ve de nuevo cuántos cambian.</p>' : "")
        : "<p>Cambian los precios de los <b>" + n + " productos</b> con el costo en dólares: de " + esc(A.fmtVal(it)) + " a $ " + A.fmtNum(v, { dec: true }) + " por dólar.</p>" + (DEV === "desktop" ? '<p class="hint" style="margin-top:8px">No tiene «Deshacer»: para volver, se carga la cotización anterior.</p>' : "");
      var d = FB2.dialog({ title: it.id === "step" ? "¿Cambiar el redondeo?" : "¿Cambiar la cotización?", icon: "calculator", body: body,
        foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Cambiar ' + A.fmtNum(n) + " precios</button>", onClose: function () { res(false); } });
      d.el.querySelector("[data-ok]").onclick = function () {
        var b = d.el.querySelector("[data-ok]");
        FB2.busy(b, { label: "Recalculando " + A.fmtNum(n) + " precios…", ms: 2200, steps: true }).then(function () { d.close(); res(true); });
      };
    }).then(function (ok) {
      if (!ok) return false;
      if (S["case"] === "savefail") { FB2.toast("No se pudo recalcular: no cambió ni " + (it.id === "step" ? "el paso" : "la cotización") + " ni ningún precio.", { kind: "bad", action: ["Reintentar", function () { confirmPrices(it, v, n, o); }] }); return false; }
      return true;
    });
  }

  function wire(row, it, o) {
    o = o || {};
    if (it.type === "number") {
      var inp = row.querySelector("[data-in]"); if (!inp) return;
      var commit = function () {
        var raw = inp.value; if (raw === "" && it.value == null) return;
        var r = A.check(it, raw);
        if (r.err) { msg(row, esc(r.err) + " Quedó en " + esc(A.fmtVal(it)) + "."); inp.value = it.value == null ? "" : A.fmtNum(it.value, it.money ? null : it); return; }
        msg(row, "");
        if (r.v === it.value) { inp.value = A.fmtNum(it.value, it.money ? null : it); return; }
        if (conflict(row, it, o)) return;
        var old = it.value;
        if (it.confirm) {
          var n = A.priceImpact(it, r.v);
          confirmPrices(it, r.v, n, o).then(function (ok) { if (ok) { it.value = r.v; o.redraw && o.redraw(); saved(it, old, A.fmtVal(it) + " · cambiaron " + A.fmtNum(n) + " precios", o, true); } else { inp.value = A.fmtNum(old, it); } });
          return;
        }
        it.value = r.v; inp.value = A.fmtNum(it.value, it.money ? null : it);
        saved(it, old, (old == null ? "" : A.fmtNum(old, it.money ? null : it) + " → ") + A.fmtVal(it), o);
      };
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.blur(); } if (e.key === "Escape") { inp.value = it.value == null ? "" : A.fmtNum(it.value, it.money ? null : it); msg(row, ""); inp.blur(); e.stopPropagation(); } });
      inp.addEventListener("change", commit);
      return;
    }
    if (it.type === "choice") {
      var pickV = function (v) {
        if (v === it.value) return;
        if (conflict(row, it, o)) return;
        var old = it.value;
        if (it.confirm) {
          var n = A.priceImpact(it, v);
          if (!n) { it.value = v; o.redraw && o.redraw(); saved(it, old, A.fmtVal(it) + " · no cambió ningún precio", o, true); return; }
          confirmPrices(it, v, n, o).then(function (ok) { if (ok) { it.value = v; o.redraw && o.redraw(); saved(it, old, A.fmtVal(it) + " · cambiaron " + A.fmtNum(n) + " precios", o, true); } });
          return;
        }
        it.value = v; o.redraw && o.redraw(); saved(it, old, A.fmtVal(it), o);
      };
      row._pick = pickV;
      FB2.$$("[data-v]", row).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); pickV(b.dataset.v); }; });
      var pk = row.querySelector("[data-pick]");
      if (pk) pk.onclick = function (e) { e.stopPropagation(); FB2.menu(pk, it.options.map(function (op) { return { label: op[1], icon: op[0] === it.value ? "checkmark" : "circle", act: function () { pickV(op[0]); } }; })); };
      return;
    }
    if (it.type === "quick") {
      FB2.$$("[data-q]", row).forEach(function (q) {
        q.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); q.blur(); } });
        q.addEventListener("change", function () {
          var i = +q.dataset.q, s = q.value.trim().replace(/\./g, "");
          var bad = !/^\d+$/.test(s) ? "Un número entero de 1 a 10.000." : (+s < 1 || +s > 10000) ? "Entre 1 y 10.000 %." : it.value.some(function (x, j) { return j !== i && x === +s; }) ? "Ya está: los cinco no se repiten." : null;
          if (bad) { msg(row, bad + " Quedó en " + it.value[i] + " %."); q.value = it.value[i]; return; }
          msg(row, "");
          var old = it.value.slice(); it.value[i] = +s; it.value.sort(function (a, b) { return b - a; });
          o.redraw && o.redraw(); saved(it, old, old.join(" · ") + " → " + it.value.join(" · ") + " %", o);
          var oldCopy = old; it._undo = function () { it.value = oldCopy; };
        });
      });
      return;
    }
    if (it.type === "pay") {
      FB2.$$("[data-p]", row).forEach(function (p) {
        p.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); p.blur(); } });
        p.addEventListener("change", function () {
          var i = +p.dataset.p, x = it.value[i], s = p.value.trim().replace(",", "."), v = +s;
          if (!/^-?\d+(\.\d{1,2})?$/.test(s) || v < -50 || v > 100) { msg(row, "De −50 % (descuento) a 100 % (recargo), con hasta dos decimales. " + esc(x[0]) + " quedó en " + A.fmtNum(x[1], { dec: true }) + " %."); p.value = A.fmtNum(x[1], { dec: true }); return; }
          msg(row, ""); var old = it.value.map(function (y) { return y.slice(); }); x[1] = v;
          FB2.toast(esc(x[0]) + ": " + (v > 0 ? "recargo de " : v < 0 ? "descuento de " : "") + A.fmtNum(Math.abs(v), { dec: true }) + " %.", { ms: 5000, undo: function () { it.value = old; o.redraw && o.redraw(); } });
        });
      });
      return;
    }
    if (it.type === "plans") {
      var redo = function (old, text) { o.redraw && o.redraw(); FB2.toast(text, { ms: 5000, undo: function () { it.value = old; o.redraw && o.redraw(); } }); };
      FB2.$$("[data-c], [data-r]", row).forEach(function (f) {
        f.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); f.blur(); } });
        f.addEventListener("change", function () {
          var isC = f.hasAttribute("data-c"), i = +(f.dataset.c || f.dataset.r), s = f.value.trim().replace(",", "."), v = +s, x = it.value[i];
          var bad = isC ? (!/^\d+$/.test(s) || v < 1 || v > 24 ? "De 1 a 24 cuotas." : it.value.some(function (y, j) { return j !== i && y[0] === v; }) ? v + " cuotas ya está." : null)
            : (!/^\d+(\.\d{1,2})?$/.test(s) || v > 200 ? "Un recargo de 0 a 200 %, con hasta dos decimales." : null);
          if (bad) { msg(row, bad); f.value = isC ? x[0] : A.fmtNum(x[1], { dec: true }); return; }
          msg(row, ""); var old = it.value.map(function (y) { return y.slice(); }); x[isC ? 0 : 1] = v; it.value.sort(function (a, b) { return a[0] - b[0]; });
          redo(old, isC ? "Cuotas: " + v + "." : x[0] + " cuotas: recargo de " + A.fmtNum(v, { dec: true }) + " %.");
        });
      });
      FB2.$$("[data-del]", row).forEach(function (b) { b.onclick = function () { var old = it.value.map(function (y) { return y.slice(); }), x = it.value.splice(+b.dataset.del, 1)[0]; redo(old, "Se quitaron las " + x[0] + " cuotas."); }; });
      var ad = row.querySelector("[data-addplan]"); if (ad) ad.onclick = function () { var used = it.value.map(function (y) { return y[0]; }), n = [2, 4, 9, 18, 24, 5, 7, 8, 10, 11].filter(function (c) { return used.indexOf(c) < 0; })[0]; var old = it.value.map(function (y) { return y.slice(); }); it.value.push([n, 0]); it.value.sort(function (a, b) { return a[0] - b[0]; }); redo(old, "Se sumaron " + n + " cuotas con 0 %: poné su recargo."); };
      return;
    }
    if (it.type === "cats") {
      FB2.$$("[data-cat]", row).forEach(function (b) { b.onclick = function () {
        var i = +b.dataset.cat, x = it.value[i], act = it.value.filter(function (y) { return y[1]; }).length;
        if (act < 2) { msg(row, "Siempre queda al menos una categoría."); return; }
        var old = it.value.map(function (y) { return y.slice(); });
        if (x[2]) x[1] = false; else it.value.splice(i, 1);
        o.redraw && o.redraw(); FB2.toast(x[2] ? "«" + esc(x[0]) + "» dada de baja: sus gastos la conservan." : "«" + esc(x[0]) + "» borrada.", { ms: 5000, undo: function () { it.value = old; o.redraw && o.redraw(); } });
      }; });
      FB2.$$("[data-react]", row).forEach(function (b) { b.onclick = function () { var old = it.value.map(function (y) { return y.slice(); }); it.value[+b.dataset.react][1] = true; o.redraw && o.redraw(); FB2.toast("«" + esc(it.value[+b.dataset.react][0]) + "» se ofrece de nuevo.", { ms: 5000, undo: function () { it.value = old; o.redraw && o.redraw(); } }); }; });
      var nc = row.querySelector("[data-newcat]");
      if (nc) nc.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return; e.preventDefault();
        var v = nc.value.trim(); if (!v) return;
        var n = function (s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
        if (it.value.some(function (y) { return n(y[0]) === n(v); })) { msg(row, "«" + esc(v) + "» ya está."); return; }
        var old = it.value.map(function (y) { return y.slice(); }); it.value.push([v, true, 0]); o.redraw && o.redraw();
        FB2.toast("Categoría «" + esc(v) + "» agregada.", { ms: 5000, undo: function () { it.value = old; o.redraw && o.redraw(); } });
      });
      return;
    }
    if (it.type === "text") {
      var t = row.querySelector("[data-t]");
      if (t) { t.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); t.blur(); } });
        t.addEventListener("change", function () { var v = t.value.trim(); if (!v) { msg(row, "No puede quedar vacío. Quedó como estaba."); t.value = it.value; return; } msg(row, ""); var old = it.value; it.value = v; saved(it, old, "«" + v + "»", o); }); }
      return;
    }
    if (it.type === "arca") {
      FB2.$$("[data-arca]", row).forEach(function (b) { b.onclick = function () {
        if (b.dataset.arca === "test") FB2.busy(b, { label: "Probando con ARCA…", ms: 1500 }).then(function () { FB2.toast("ARCA contestó: el certificado anda."); });
        else FB2.toast("Elegí el certificado (.crt) y su clave: se guardan cifrados y no se vuelven a mostrar.", { kind: "info" });
      }; });
      return;
    }
    if (it.type === "logo") { var lg = row.querySelector("[data-logo]"); if (lg) lg.onclick = function () { FB2.toast("Elegí una imagen PNG o JPG para el logo.", { kind: "info" }); }; return; }
    if (it.type === "link" || it.type === "same") {
      var ln = row.querySelector("[data-link]"); if (ln) ln.onclick = function (e) { e.stopPropagation(); var g = ln.dataset.link; if (g[0] === "#") o.group && o.group(g.slice(1)); else FB2.go(g); };
    }
  }

  A.control = control; A.wire = wire; A.edit = edit;
})();
