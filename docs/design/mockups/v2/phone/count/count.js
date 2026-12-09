/* Versión 2 · El conteo en el celular (16 · pantalla 4): se cuenta parado frente al estante, con una mano.
   Arriba el sector y cuántos van; en el medio la lista (primero lo que falta); abajo, al alcance del pulgar, el
   buscador y «Escanear», que al abrir la cámara deja elegir «Uno por vez» o «Contar escaneando» (R4.4).
   Al elegir un producto, una hoja de abajo pide la cantidad con el teclado de números. «Revisar y cerrar» está en el
   «…» mientras falte contar; con todo contado, a la vista (R6.1). */
(function () {
  "use strict";
  var D = window.D2, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty;
  var me = FB2.PEOPLE[S.who].name, adjust = FB2.can("Ajustar stock");
  var C = new window.CountModel(S["case"], me);
  var F, q = "", runMode = false;

  FB2.screen({
    id: "count", part: "deposit", tab: "counts", title: "Contar", noTabs: true, back: function () { FB2.go("counts"); }, icon: "number-symbol", dock: true,
    perm: "Contar stock", permWhat: "contar stock",
    cases: [["other-sector", "Producto de otro sector"], ["already", "Ya lo contó otra persona"], ["unknown", "Código que no es de nadie"], ["done", "Todo contado"], ["lost", "Se cerró sin conexión"], ["empty", "Sector sin productos"], ["nocamera", "Sin permiso de cámara"]],
    dots: function () {
      var p = C.progress(), it = [];
      if (adjust && p.done < p.of) it.push({ label: "Revisar y cerrar", icon: "clipboard-task", net: true, act: review });
      it.push({ label: "Salir y seguir después", icon: "arrow-left", act: function () { FB2.toast("El conteo queda abierto", { kind: "info" }); } });
      it.push({ label: "Descartar el conteo", icon: "delete", danger: true, net: true, act: discard });
      return it;
    },
    render: function (f) { F = f; build(); }
  });

  function build() {
    F.dock.innerHTML = '<div class="pc-dock"><div class="input touch pc-find">' + icon("search") + '<input id="q" placeholder="Buscar" autocomplete="off" enterkeyhint="search"></div>' +
      '<button class="btn touch primary pc-scan" data-a="scan">' + icon("barcode-scanner", "ic-24") + "Escanear</button></div>";
    FB2.iconize(F.dock);
    var qi = FB2.$("#q"); qi.oninput = function () { q = qi.value; draw(); };
    FB2.$("[data-a=scan]", F.dock).onclick = scan;
    draw();
    if (S["case"] === "other-sector") entry("plugs");
    if (S["case"] === "already") entry("hammer");
    if (S["case"] === "unknown") setTimeout(function () { unknown("7799999000001"); }, 200);
  }
  function initials(n) { return n.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2); }
  function draw() {
    var p = C.progress(), pend = C.pending(), done = C.counted(), html = "";
    html += (S["case"] === "lost" ? '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>Se perdieron 2 renglones</b> contados sin conexión: el conteo ya estaba cerrado.</span></div>' : "") +
      (FB2.offline() && S.ow ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow"><b>Sin conexión.</b> Seguís contando; se manda al volver.</span></div>' : "") +
      '<section class="pc-head"><div class="pc-sec">' + icon("location", "ic-16") + esc(C.sector.name) + '</div><div class="pc-prog"><b class="num">' + p.done + '</b><span>de ' + p.of + '</span><span class="progress"><i style="--p:' + (p.of ? p.done / p.of : 0) + '"></i></span>' +
      '<span class="pc-who">' + C.people.map(function (n) { return '<span class="avatar sm">' + initials(n) + "</span>"; }).join("") + "</span></div></section>";
    if (adjust && p.of && p.done === p.of && !q) html += '<button class="btn touch primary pc-review" data-a="review" data-net>' + icon("clipboard-task") + "Revisar y cerrar</button>";
    if (!C.products.length && !q) html += '<div class="empty"><div class="art">' + icon("box") + "</div><h3>Sector sin productos</h3><p>Escaneá o buscá lo que hay en el estante: queda en este sector.</p></div>";
    else if (q) {
      var found = D.search(q).filter(function (x) { return !x.kind; });
      html += found.length ? '<div class="p-list">' + found.slice(0, 12).map(function (x) { return row(x, !!C.lines[x.id], C.products.indexOf(x) < 0); }).join("") + "</div>" : '<div class="empty"><h3>Nada con «' + esc(q) + '»</h3></div>';
    } else {
      if (pend.length) html += '<div class="p-section">Falta contar<span class="count">' + pend.length + '</span></div><div class="p-list">' + pend.map(function (x) { return row(x, false); }).join("") + "</div>";
      if (done.length) html += '<div class="p-section">Contado<span class="count">' + done.length + '</span></div><div class="p-list">' + done.map(function (x) { return row(x, true); }).join("") + "</div>";
      if (C.found.length) html += '<div class="p-section">Sin producto<span class="count">' + C.found.length + '</span></div><div class="p-list">' + C.found.map(function (f) { return '<div class="p-row">' + icon("box-toolbox", "pc-fi") + '<span class="grow"><span class="t1">' + esc(f.desc) + '</span><span class="t2">' + esc(f.by === me ? "vos" : f.by.split(" ")[0]) + '</span></span><b class="num">' + f.qty + "</b></div>"; }).join("") + "</div>";
    }
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$$("[data-p]", F.page).forEach(function (r) { r.onclick = function () { entry(r.dataset.p); }; });
    var rv = FB2.$("[data-a=review]", F.page); if (rv) rv.onclick = review;
  }
  function row(p, counted, other) {
    var L = C.lines[p.id];
    return '<button class="p-row pc-row" data-p="' + p.id + '">' + D.thumb(p) + '<span class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2">' + (other ? icon("location", "ic-16") + "Otro sector" : esc(p.brand)) + "</span></span>" +
      (counted ? '<span class="pc-q"><b class="num">' + qty(L.qty, p.unit) + '</b><span class="t2">' + (L.pending ? icon("cloud-off", "ic-16") + "pendiente" : esc(L.by === me ? "vos" : L.by.split(" ")[0])) + "</span></span>" : icon("chevron-right", "pc-chev")) + "</button>";
  }

  /* La hoja de la cantidad */
  function entry(id) {
    var r = C.check(id), p = r.p, a = r.already, o = r.other, moved = false;
    var sh = FB2.sheet({ title: "", body: "", foot: "" });
    function paint() {
      var blocked = o && !moved;
      sh.el.querySelector(".sheet-h h2").innerHTML = ('<div class="pc-e-p">' + D.thumb(p) + '<span class="grow"><b>' + esc(p.desc) + '</b><span class="t2">' + esc(p.brand) + "</span></span></div>");
      sh.body.innerHTML = (blocked ? '<div class="pc-other">' + icon("location") + "<div><b>Está en " + esc(o.sector || "ningún sector") + ".</b>" + (o.counted != null ? "<p>" + esc(o.by.split(" ")[0]) + " ya lo contó ahí (" + qty(o.counted, p.unit) + "). Va a quedar solo en este.</p>" : "") + "</div></div>" +
          '<div class="pc-two"><button class="btn touch" data-a="cancel">Cancelar</button><button class="btn touch primary" data-a="move">Pasarlo acá</button></div>'
        : (a ? '<div class="pc-al">' + icon("info", "ic-16") + "<span>" + (a.by === me ? "Ya contaste " : esc(a.by.split(" ")[0]) + " ya contó ") + "<b>" + qty(a.qty, p.unit) + "</b></span></div>" +
          '<div class="pc-seg" role="radiogroup"><button role="radio" aria-checked="true" data-how="sum">' + icon("add", "ic-16") + 'Sumar</button><button role="radio" aria-checked="false" data-how="replace">' + icon("arrow-swap", "ic-16") + "Reemplazar</button></div>" : "") +
          '<div class="pc-qty"><button class="pc-step" data-step="-1" aria-label="Uno menos">' + icon("subtract", "ic-24") + '</button><div class="input touch pc-in"><input id="qty" inputmode="' + (p.unit === "un." ? "numeric" : "decimal") + '" placeholder="0" autocomplete="off"><span class="unit">' + esc(p.unit) + '</span></div><button class="pc-step" data-step="1" aria-label="Uno más">' + icon("add", "ic-24") + '</button></div><span class="err pc-err" hidden></span>' +
          '<button class="btn touch primary pc-ok" data-a="ok">' + icon("checkmark", "ic-24") + "Listo</button>");
      FB2.iconize(sh.el);
      var cn = sh.body.querySelector("[data-a=cancel]"); if (cn) cn.onclick = function () { sh.close(); };
      var mv = sh.body.querySelector("[data-a=move]"); if (mv) mv.onclick = function () { C.moveHere(p.id); moved = true; paint(); };
      FB2.$$("[data-how]", sh.body).forEach(function (b) { b.onclick = function () { FB2.$$("[data-how]", sh.body).forEach(function (x) { x.setAttribute("aria-checked", x === b); }); }; });
      FB2.$$("[data-step]", sh.body).forEach(function (b) { b.onclick = function () { var qi = sh.body.querySelector("#qty"), v = Number((qi.value || "0").replace(",", ".")) + Number(b.dataset.step); qi.value = Math.max(0, v); }; });
      var ok = sh.body.querySelector("[data-a=ok]"); if (ok) ok.onclick = function () {
        var qi = sh.body.querySelector("#qty"), bad = window.CountModel.validQty(p, qi.value), er = sh.body.querySelector(".pc-err");
        if (bad) { er.textContent = bad; er.hidden = false; qi.parentNode.classList.add("bad"); return; }
        var how = (sh.body.querySelector("[data-how][aria-checked=true]") || { dataset: { how: "replace" } }).dataset.how;
        var L = C.put(p.id, Number(qi.value.replace(",", ".")), how); sh.close(); q = ""; FB2.$("#q").value = ""; draw();
        FB2.toast(p.desc.split(" ").slice(0, 3).join(" ") + ": " + qty(L.qty, p.unit), { kind: "ok", undo: function () { C.remove(p.id); draw(); } });
      };
      var qi = sh.body.querySelector("#qty"); if (qi) setTimeout(function () { qi.focus(); }, 60);
    }
    paint();
  }
  function scan() {
    var l = FB2.scanner({ purpose: "el conteo", samples: window.CountModel.SAMPLES, continuous: runMode, modes: [["one", "Uno por vez"], ["run", "Contar escaneando"]], onMode: function (on) { runMode = on; },
      onRead: function (code) {
        var p = D.BARCODES[code];
        if (runMode && p && C.products.indexOf(p) >= 0) { var L = C.put(p.id, 1, "sum"); draw(); FB2.toast(p.desc.split(" ").slice(0, 2).join(" ") + " · van " + qty(L.qty, p.unit), { kind: "ok", ms: 1500 }); return; }
        if (runMode) l.close(true);
        if (p) entry(p.id); else unknown(code);
      } });
  }
  function unknown(code) {
    var sh = FB2.sheet({ title: "Código sin producto", body: '<p class="t2">' + esc(code) + ' no es de ningún producto.</p><div class="field"><label for="fd">Qué es</label><div class="input touch"><input id="fd" placeholder="Ej.: bisagras sin etiqueta"></div></div><div class="field"><label for="fq">Cuántos</label><div class="input touch"><input id="fq" inputmode="numeric" value="1"></div></div>',
      foot: '<button class="btn touch" data-a="x">Cancelar</button><button class="btn touch primary" data-a="ok">Anotar</button>' });
    sh.el.querySelector("[data-a=x]").onclick = function () { sh.close(); };
    sh.el.querySelector("[data-a=ok]").onclick = function () { var d = sh.el.querySelector("#fd"); if (!d.value.trim()) { d.parentNode.classList.add("bad"); return; } C.addFound(d.value.trim(), Number(sh.el.querySelector("#fq").value) || 1, code); sh.close(); draw(); FB2.toast("Anotado sin producto", { kind: "ok" }); };
  }
  function review() { FB2.go("count-review"); }
  function discard() {
    var n = Object.keys(C.lines).length + C.found.length;
    FB2.confirm({ title: "¿Descartar el conteo?", text: "Se pierden " + n + " renglones. El stock no cambia.", ok: "Descartar", danger: true }).then(function (y) { if (y) FB2.toast("Conteo descartado", { kind: "info" }); });
  }
})();
