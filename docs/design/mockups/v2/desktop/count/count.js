/* Versión 2 · Depósito → Conteos → El conteo, en la computadora (16 · pantalla 4).
   A la izquierda, la barra de mando (buscador, Escanear, Contar escaneando, Encontrado sin producto), el renglón en
   curso y la lista del sector: primero lo que falta, después lo contado. A la derecha, quiénes cuentan, lo encontrado
   sin producto y cómo se cuenta. Mientras se cuenta no se ve el stock (R4.2).
   Teclado: el cursor arranca en el buscador; ↑ ↓ recorren la lista sin sacarlo de ahí; Enter elige y, en la cantidad,
   confirma; Esc vuelve al buscador. Alt + E escanea, Alt + S cuenta escaneando, Alt + N encontrado sin producto (solo después de leer un código que no es de nadie, R4.6),
   Alt + R revisar y cerrar. En el «…» del renglón, corregir y quitar; en el de la pantalla, descartar. */
(function () {
  "use strict";
  var D = window.D2, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty;
  var me = FB2.PEOPLE[S.who].name, adjust = FB2.can("Ajustar stock");
  var C = new window.CountModel(S["case"], me);
  var F, q = "", cur = null, lastUnknown = null, scanning = false;

  FB2.screen({ back: "counts",
    id: "count", part: "deposit", tab: "counts", title: "Contar " + C.sector.name, icon: "number-symbol",
    crumb: "Depósito › Conteos › " + C.sector.name, perm: "Contar stock", permWhat: "contar stock",
    sub: "Escaneá o buscá cada producto del estante y escribí cuántos hay. Mientras se cuenta no se ve el stock: se compara al cerrar.",
    cases: [["other-sector", "Un producto de otro sector"], ["already", "Ya lo contó otra persona"], ["unknown", "Un código que no es de nadie"], ["scanning", "Contando escaneando"], ["almost", "Falta uno"], ["lost", "Se cerró mientras estaba sin conexión"], ["new", "Recién empezado"], ["empty", "Sector sin productos"]],
    dots: function () { return [
      { label: "Ver los sectores", icon: "location", key: "V", act: function () { FB2.go("counts"); } },
      { label: "Salir y seguir después", icon: "arrow-left", key: "S", act: function () { FB2.toast("El conteo queda abierto: se retoma desde cualquier dispositivo.", { kind: "info" }); } },
      { sep: true },
      { label: "Descartar el conteo…", icon: "delete", key: "D", danger: true, net: true, act: discard }]; },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function build() {
    if (adjust) {
      var rv = FB2.h('<button class="btn primary" data-key="R" data-net data-a="review">' + icon("clipboard-task") + "Revisar y cerrar</button>");
      F.actions.insertBefore(rv, F.actions.firstChild); rv.onclick = review;
    }
    F.page.classList.add("noscroll");
    F.page.innerHTML = (S["case"] === "lost" ? '<div class="msgbar bad ct-msg">' + icon("error-circle") + '<span class="grow"><b>Se perdieron 2 renglones contados sin conexión.</b> Cuando volvió la conexión, Ana Núñez ya había cerrado este conteo: «Bisagra munición 3"» y «Llave combinada 13 mm» no entraron. Si querés, contalos en un conteo nuevo.</span><button class="btn" data-a="ok-lost">Entendido</button></div>' : "") +
      (FB2.offline() && S.ow ? '<div class="msgbar warn ct-msg">' + icon("cloud-off") + '<span class="grow"><b>Sin conexión: seguís contando.</b> Cada renglón queda «pendiente» hasta que se manda. Revisar, cerrar y descartar esperan a la conexión.</span></div>' : "") +
      '<div class="ct"><div class="ct-l">' +
      '<section class="card ct-cmd"><div class="input lg ct-q">' + icon("search") + '<input id="q" placeholder="Buscá el producto o tipeá su código" autocomplete="off" data-net="work"><span class="kbd">Enter</span></div>' +
      '<button class="btn lg" data-key="E" data-a="scan" data-net="work">' + icon("barcode-scanner") + 'Escanear</button>' +
      '<button class="btn lg" data-key="S" data-a="run" data-net="work">' + icon("flash") + 'Contar escaneando</button>' +
      "</section>" +
      '<div class="ct-entry-slot"></div>' +
      '<section class="card ct-list"><div class="ct-rows scroll-thin" data-list></div></section></div>' +
      '<aside class="ct-r scroll-thin"></aside></div>';
    FB2.iconize(F.page);
    var qi = FB2.$("#q");
    qi.oninput = function () { q = qi.value; FB2.clearMark(); drawList(); };
    FB2.$("[data-a=scan]", F.page).onclick = function () { FB2.scanner({ purpose: "el conteo", samples: window.CountModel.SAMPLES, onRead: readCode }); };
    FB2.$("[data-a=run]", F.page).onclick = run;
    var lo = FB2.$("[data-a=ok-lost]", F.page); if (lo) lo.onclick = function () { lo.closest(".msgbar").remove(); };
    drawAside(); drawList(); paintProgress();
    setTimeout(function () { qi.focus(); }, 40);
    if (S["case"] === "other-sector") pick("plugs");
    if (S["case"] === "already") pick("hammer");
    if (S["case"] === "unknown") setTimeout(function () { readCode("7799999000001"); }, 200);
    if (S["case"] === "scanning") setTimeout(run, 200);
  }

  /* ---------- La barra de arriba: cuántos van y quiénes ---------- */
  function paintProgress() {
    var p = C.progress(), pct = p.of ? p.done / p.of : 0;
    F.aside.innerHTML = '<span class="ct-prog"><span class="progress" style="width:120px"><i style="--p:' + pct + '"></i></span><b>' + p.done + " de " + p.of + "</b> contados</span>" +
      '<span class="ct-who">' + C.people.map(function (n) { return '<span class="avatar sm" title="' + esc(n) + '">' + initials(n) + "</span>"; }).join("") + "</span>";
    var rv = F.actions.querySelector("[data-a=review]");
    if (rv) rv.classList.toggle("primary", true);
  }
  function initials(n) { return n.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2); }

  /* ---------- La lista del sector ---------- */
  function row(p, counted) {
    var L = C.lines[p.id];
    return '<div class="ct-row' + (cur && cur.p === p ? " sel" : "") + '" data-row data-p="' + p.id + '">' + D.thumb(p) +
      '<span class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2">' + esc(p.brand) + (p.code ? " · " + esc(p.code) : "") + "</span></span>" +
      (counted ? '<span class="ct-qty"><b class="num">' + qty(L.qty, p.unit) + '</b><span class="t2">' + (L.pending ? '<span class="tag warn">' + icon("cloud-off") + "pendiente</span>" : esc(L.by === me ? "vos" : L.by) + " · " + L.at) + "</span></span>" +
        '<button class="dots-btn" data-dots="row" aria-label="Más del renglón">' + icon("more-horizontal") + "</button>"
        : '<span class="ct-go">Contar ' + icon("chevron-right", "ic-16") + "</span>") + "</div>";
  }
  function drawList() {
    var box = FB2.$("[data-list]", F.page), pend = C.pending(), done = C.counted(), html = "";
    if (!C.products.length && !q) {
      box.innerHTML = '<div class="empty"><div class="art">' + icon("box") + "</div><h3>Este sector todavía no tiene productos</h3><p>Empezá escaneando o buscando lo que hay en el estante: lo que cuentes queda en " + esc(C.sector.name) + ".</p></div>";
      FB2.iconize(box); return;
    }
    if (q) {
      var found = D.search(q).filter(function (p) { return !p.kind; }), here = found.filter(function (p) { return C.products.indexOf(p) >= 0; }), other = found.filter(function (p) { return C.products.indexOf(p) < 0; });
      html += head("En este sector", here.length) + here.map(function (p) { return row(p, !!C.lines[p.id]); }).join("");
      if (other.length) html += head("De otros sectores", other.length, "Al elegirlo, se ofrece pasarlo acá") + other.slice(0, 6).map(function (p) { return row(p, false); }).join("");
      if (!found.length) html += '<div class="empty sm"><h3>Nada con «' + esc(q) + '»</h3><p>Probá con otra palabra o escaneá el código.</p></div>';
    } else {
      html += head("Falta contar", pend.length) + (pend.length ? pend.map(function (p) { return row(p, false); }).join("") : '<p class="ct-none">' + icon("checkmark-circle") + " Todo el sector está contado." + (adjust ? " Ya podés revisar y cerrar (Alt + R)." : "") + "</p>") +
        head("Contado", done.length) + done.map(function (p) { return row(p, true); }).join("");
    }
    box.innerHTML = html; FB2.iconize(box);
    FB2.$$(".ct-row", box).forEach(function (r) {
      r.onclick = function (e) { if (e.target.closest("[data-dots]")) return; pick(r.dataset.p); };
      var d = r.querySelector("[data-dots]"); if (d) d.onclick = function (e) { e.stopPropagation(); FB2.setMark(r); rowMenu(d, r.dataset.p); };
    });
  }
  function head(t, n, hint) { return '<div class="ct-h"><b>' + t + '</b><span class="count">' + n + "</span>" + (hint ? '<span class="t2">' + hint + "</span>" : "") + "</div>"; }
  function rowMenu(anchor, id) {
    FB2.menu(anchor, [{ label: "Corregir la cantidad", icon: "edit", key: "C", act: function () { pick(id, true); } },
      { label: "Quitar el renglón", icon: "delete", key: "Q", danger: true, act: function () { var p = D.product(id), old = C.remove(id); drawList(); paintProgress(); drawAside();
        FB2.toast("Se quitó «" + p.desc + "».", { undo: function () { C.lines[id] = old; drawList(); paintProgress(); drawAside(); } }); } }]);
  }

  /* ---------- El renglón en curso ---------- */
  function pick(id, fix) {
    var r = C.check(id); if (r.unknown) { readCode(id); return; }
    cur = r; cur.fix = !!fix; drawEntry(); drawList();
  }
  function drawEntry() {
    var slot = FB2.$(".ct-entry-slot", F.page);
    if (!cur) { slot.innerHTML = ""; return; }
    var p = cur.p, o = cur.other, a = cur.already, msg = "", ask = "";
    if (o && !cur.moved) {
      msg = '<div class="msgbar warn">' + icon("location") + '<span class="grow"><b>' + (o.sector ? "Está en «" + esc(o.sector) + "», no en este sector." : "No tiene sector.") + "</b> " +
        (o.counted != null ? esc(o.by) + " ya lo contó ahí (" + qty(o.counted, p.unit) + "): si lo pasás acá, queda contado solo en este sector." : "Si lo pasás acá, desde ahora es de " + esc(C.sector.name) + ".") + "</span>" +
        '<button class="btn" data-a="cancel">Cancelar</button><button class="btn primary" data-a="move">' + icon("arrow-swap") + "Pasarlo acá</button></div>";
    }
    if (a && !cur.fix) {
      ask = '<div class="ct-ask"><span>' + icon("info", "ic-16") + " <b>" + (a.by === me ? "Ya contaste " : esc(a.by.split(" ")[0]) + " ya contó ") + qty(a.qty, p.unit) + "</b> ¿Lo que escribís se suma o lo reemplaza?</span>" +
        '<div class="ct-seg" role="radiogroup"><button role="radio" aria-checked="true" data-how="sum">' + icon("add", "ic-16") + 'Sumar</button><button role="radio" aria-checked="false" data-how="replace">' + icon("arrow-swap", "ic-16") + "Reemplazar</button></div></div>";
    }
    var blocked = o && !cur.moved;
    slot.innerHTML = '<section class="card ct-entry' + (blocked ? " blocked" : "") + '">' +
      '<div class="ct-e-p">' + D.thumb(p) + '<span class="grow"><span class="t-sub2">' + esc(p.desc) + '</span><span class="t2">' + esc(p.brand) + (p.code ? " · " + esc(p.code) : "") + (p.barcode ? " · " + p.barcode : "") + "</span></span>" +
      '<button class="btn subtle icon" data-a="close" aria-label="Cancelar (Esc)" title="Cancelar (Esc)">' + icon("dismiss") + "</button></div>" + msg +
      '<div class="ct-e-q"><label for="qty">' + (cur.fix ? "La cantidad correcta" : "¿Cuántos hay?") + '</label><div class="input xl ct-qty-in"><input id="qty" inputmode="decimal" autocomplete="off"' + (blocked ? " disabled" : "") + (cur.fix && a ? ' value="' + String(a.qty).replace(".", ",") + '"' : "") + '><span class="unit">' + esc(p.unit) + '</span></div><span class="err" hidden></span>' + ask +
      '<button class="btn primary lg" data-a="ok"' + (blocked ? " disabled" : "") + ">" + icon("checkmark") + 'Confirmar <span class="kbd on-dark">Enter</span></button></div></section>';
    FB2.iconize(slot);
    var qin = FB2.$("#qty");
    FB2.$("[data-a=close]", slot).onclick = closeEntry;
    var mv = FB2.$("[data-a=move]", slot); if (mv) { mv.onclick = function () { C.moveHere(p.id); cur.moved = true; cur.other = null; drawEntry(); drawList(); paintProgress(); FB2.toast("«" + p.desc + "» ahora es de " + C.sector.name + ".", { kind: "ok", icon: "location" }); }; setTimeout(function () { mv.focus(); }, 30); }
    var cn = FB2.$("[data-a=cancel]", slot); if (cn) cn.onclick = closeEntry;
    FB2.$$("[data-how]", slot).forEach(function (b) { b.onclick = function () { FB2.$$("[data-how]", slot).forEach(function (x) { x.setAttribute("aria-checked", x === b); }); qin.focus(); }; });
    FB2.$("[data-a=ok]", slot).onclick = confirm;
    qin.onkeydown = function (e) {
      if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); confirm(); }
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && FB2.$("[data-how]", slot) && !qin.value) { e.preventDefault(); var hs = FB2.$$("[data-how]", slot); var on = hs[0].getAttribute("aria-checked") === "true" ? 1 : 0; hs.forEach(function (x, i) { x.setAttribute("aria-checked", i === on); }); }
    };
    qin.oninput = function () { var er = FB2.$(".ct-e-q .err", slot); er.hidden = true; qin.parentNode.classList.remove("bad"); };
    if (!blocked) setTimeout(function () { qin.focus(); qin.select(); }, 30);
  }
  function confirm() {
    var slot = FB2.$(".ct-entry-slot", F.page), qin = FB2.$("#qty"), p = cur.p;
    var bad = window.CountModel.validQty(p, qin.value);
    if (bad) { var er = FB2.$(".ct-e-q .err", slot); er.textContent = bad; er.hidden = false; qin.parentNode.classList.add("bad"); qin.focus(); return; }
    var how = (FB2.$("[data-how][aria-checked=true]", slot) || { dataset: { how: "replace" } }).dataset.how;
    var before = C.lines[p.id] ? JSON.parse(JSON.stringify(C.lines[p.id])) : null;
    var L = C.put(p.id, Number(qin.value.replace(",", ".")), cur.fix ? "replace" : how);
    FB2.toast(p.desc + ": " + qty(L.qty, p.unit) + (L.pending ? " · pendiente de mandar" : ""), { kind: "ok", icon: "checkmark-circle", undo: function () { if (before) C.lines[p.id] = before; else C.remove(p.id); drawList(); paintProgress(); drawAside(); } });
    closeEntry(); paintProgress(); drawAside();
    if (scanning) run();
  }
  function closeEntry() { cur = null; drawEntry(); q = ""; var qi = FB2.$("#q"); qi.value = ""; drawList(); qi.focus(); }

  /* ---------- Escanear, contar escaneando, el código que no es de nadie ---------- */
  function readCode(code) {
    var p = D.BARCODES[code];
    if (p) { pick(p.id); return; }
    lastUnknown = code;
    cur = null; drawEntry();
    var slot = FB2.$(".ct-entry-slot", F.page);
    slot.innerHTML = '<section class="card ct-entry"><div class="msgbar warn">' + icon("barcode-scanner") + '<span class="grow"><b>El código ' + esc(code) + " no es de ningún producto.</b> Si está en el estante, anotalo como encontrado sin producto: va a las anomalías al cerrar.</span>" +
      '<button class="btn" data-a="close">Cancelar</button><button class="btn primary" data-a="found2">' + icon("box-toolbox") + "Encontrado sin producto</button></div></section>";
    FB2.iconize(slot);
    FB2.$("[data-a=close]", slot).onclick = function () { slot.innerHTML = ""; FB2.$("#q").focus(); };
    FB2.$("[data-a=found2]", slot).onclick = function () { slot.innerHTML = ""; foundSheet(code); };
  }
  function foundSheet(code) {
    var sh = FB2.sheet({ title: "Encontrado sin producto", body:
      '<p class="t2">Lo que está en el estante y no es de ningún producto. Al cerrar el conteo pasa a las anomalías, para darlo de alta o sacarlo.</p>' +
      (code ? '<div class="field"><label>Código leído</label><div class="input">' + icon("barcode-scanner") + '<input value="' + esc(code) + '" disabled></div></div>' : "") +
      '<div class="field"><label for="fd">Qué es</label><div class="input">' + icon("note") + '<input id="fd" placeholder="Ej.: caja de bisagras sin etiqueta"></div></div>' +
      '<div class="field"><label for="fq">Cuántos hay</label><div class="input">' + icon("number-symbol") + '<input id="fq" inputmode="decimal" value="1"></div></div>',
      foot: '<button class="btn" data-a="x">Cancelar</button><button class="btn primary" data-a="ok">Anotarlo</button>' });
    var fd = sh.el.querySelector("#fd"); setTimeout(function () { fd.focus(); }, 40);
    sh.el.querySelector("[data-a=x]").onclick = sh.close;
    sh.el.querySelector("[data-a=ok]").onclick = function () {
      if (!fd.value.trim()) { fd.parentNode.classList.add("bad"); fd.focus(); return; }
      C.addFound(fd.value.trim(), Number(sh.el.querySelector("#fq").value.replace(",", ".")) || 1, code); sh.close(); drawAside();
      lastUnknown = null;
      FB2.toast("Anotado como encontrado sin producto.", { kind: "ok" }); FB2.$("#q").focus();
    };
  }
  function run() {
    scanning = true;
    var l = FB2.scanner({ continuous: true, purpose: "el conteo", samples: window.CountModel.SAMPLES, onClose: function () { scanning = false; }, onRead: function (code) {
      var p = D.BARCODES[code];
      if (p && C.products.indexOf(p) >= 0) { var L = C.put(p.id, 1, "sum"); drawList(); paintProgress(); FB2.toast(p.desc + " · van " + qty(L.qty, p.unit), { kind: "ok", icon: "add-circle", ms: 1800 }); return; }
      l.close(); scanning = false; readCode(code);   // otro sector o un código que no es de nadie: se decide afuera
    } });
  }

  /* ---------- La columna derecha ---------- */
  function drawAside() {
    var r = FB2.$(".ct-r", F.page), byP = {};
    Object.keys(C.lines).forEach(function (id) { var b = C.lines[id].by; byP[b] = (byP[b] || 0) + 1; });
    r.innerHTML = '<section class="card"><div class="card-h"><h3>Quiénes cuentan</h3></div><div class="card-b ct-people">' +
      C.people.map(function (n) { return '<div><span class="avatar">' + initials(n) + '</span><span class="grow"><b>' + esc(n) + (n === me ? " (vos)" : "") + '</b><span class="t2">' + (byP[n] || 0) + " renglones</span></span>" + (n === me ? "" : '<span class="dot ok" title="Contando ahora"></span>') + "</div>"; }).join("") +
      '<p class="t2">Empezó hoy a las 8:40. Si salís, el conteo queda abierto y se sigue desde cualquier dispositivo.</p></div></section>' +
      '<section class="card"><div class="card-h"><h3>Encontrado sin producto</h3><span class="count">' + C.found.length + "</span></div><div class=\"card-b\">" +
      (C.found.length ? C.found.map(function (f) { return '<div class="ct-found">' + icon("box-toolbox") + '<span class="grow"><b>' + esc(f.desc) + '</b><span class="t2">' + esc(f.by === me ? "vos" : f.by) + (f.pending ? " · pendiente" : "") + '</span></span><b class="num">' + f.qty + "</b></div>"; }).join("") : '<p class="t2">Nada por ahora. Se anota al leer un código que no es de ningún producto.</p>') + "</div></section>" +
      '<div class="coach">' + icon("lightbulb") + "<b>Cómo se cuenta</b><p>1. Escaneá o buscá el producto (o elegilo de la lista).<br>2. Escribí cuántos hay y Enter.<br>3. Seguí con el siguiente: el cursor vuelve solo al buscador.</p><p>Con muchos iguales, <b>Contar escaneando</b> (Alt + S) suma 1 por cada lectura.</p></div>";
    FB2.iconize(r);
  }

  /* ---------- Revisar, cerrar y descartar ---------- */
  function review() {
    var p = C.progress();
    if (p.done < p.of) FB2.confirm({ title: "Faltan " + (p.of - p.done) + " productos por contar", text: "Podés revisar igual: en la revisión elegís, para cada uno, «No se contó» o «No hay ninguno».", ok: "Revisar igual", cancel: "Seguir contando" }).then(function (y) { if (y) FB2.go("count-review"); });
    else FB2.go("count-review");
  }
  function discard() {
    var n = Object.keys(C.lines).length + C.found.length;
    FB2.confirm({ title: "¿Descartar el conteo de " + C.sector.name + "?", text: "Se pierden los " + n + " renglones contados, de todas las personas. El stock no cambia.", ok: "Descartar " + n + " renglones", danger: true, cancel: "Seguir contando" })
      .then(function (y) { if (y) FB2.toast("Conteo descartado.", { kind: "info" }); });
  }

  function onKey(e) {
    var inQ = document.activeElement && document.activeElement.id === "q";
    if (e.key === "Escape") { if (cur || FB2.$(".ct-entry-slot", F.page).innerHTML) { closeEntry(); return true; } if (q) { closeEntry(); return true; } return false; }
    if (cur) return false;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      var rows = FB2.$$(".ct-row", F.page), m = FB2.marked(), i = rows.indexOf(m), dir = e.key === "ArrowDown" ? 1 : -1;
      if (!rows.length) return false;
      var n = rows[i < 0 ? (dir > 0 ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, i + dir))];
      FB2.setMark(n); n.scrollIntoView({ block: "nearest" }); if (!inQ) FB2.$("#q").focus(); return true;
    }
    if (e.key === "Enter" && inQ) {
      var mk = FB2.marked();
      if (mk && mk.dataset.p) { pick(mk.dataset.p); return true; }
      var v = FB2.$("#q").value.trim();
      if (/^\d{8,14}$/.test(v)) { readCode(v); return true; }
      var first = FB2.$(".ct-row", F.page); if (v && first) { pick(first.dataset.p); return true; }
    }
    return false;
  }
})();
