/* administration · Más → Administración (06 · pantalla 1): los ajustes para todos.
   El cuaderno de la casa: un bibliorato con un índice troquelado, una solapa de cartulina por grupo (13) con su
   letra. La solapa que se toca da vuelta la hoja hasta ese grupo. En cada hoja, los ajustes escritos a máquina y
   su control de verdad: el numerador de rueditas con dos botones de bronce, la botonera de radio vieja (la tecla
   apretada queda hundida), las etiquetas de las categorías, el reloj del local. Sin «Cambiar los ajustes», los
   controles están detrás de un vidrio: se ven, no se tocan, y arriba dice quién tiene la llave.
   En el celular, primero el índice (las solapas una debajo de otra) y cada grupo en su hoja, con «‹ Atrás» (R1.9). */
(function () {
  "use strict";
  var V3 = window.V3, VB = window.VB, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, S = V3.S, PH = V3.device === "phone";
  var C = S["case"];
  var TAB_COLORS = ["#f3d36b", "#9ed1c2", "#f2a98f", "#c9b6e4", "#b9d98f", "#f6c3d6", "#a9cbe8", "#f0b96a"];
  var st = { g: PH ? null : "prices", picking: false };
  var startCase = { lists: "lists", ai: "ai", sell: "sell", cash: "cash", access: "access", invoice: "invoice" };
  if (C && VB.group(C)) st.g = C;
  if (C === "error" || C === "confirm" || C === "conflict") st.g = "prices";
  if (C === "norate") st.g = "lists";
  var main, conflictUsed = false;

  V3.screen({
    id: "administration", drawer: "administration", room: "more", title: "Administración", needsNet: true,
    cases: [["prices", "Hoja «Precios»"], ["sell", "Hoja «Vender», con las cuotas"], ["cash", "Hoja «Caja y negocio», con las categorías"], ["invoice", "Hoja «La factura»"],
      ["access", "Hoja «Acceso»"], ["error", "Un número fuera de su rango"], ["confirm", "Cambiar el redondeo: hay que confirmar"], ["conflict", "Otra persona lo cambió recién"],
      ["norate", "La cotización sin cargar"], ["super", "Entró el Superadministrador (ARCA)"]],
    render: function (m) {
      main = m; m.classList.add("b-admin", "b-settings");
      m.appendChild(VB.shelf("administration"));
      if (PH) drawPhone(); else drawDesktop();
      if (C === "error") setTimeout(function () { var r = $('[data-row="photo"]', main); if (r) { $("input", r).value = "45"; $("input", r).dispatchEvent(new Event("blur")); } }, 350);
      if (C === "confirm") setTimeout(function () { var it = VB.setting("step"); confirmPrices(it, "100", function () {}); }, 400);
    }
  });

  /* ================================================================ La computadora: el bibliorato abierto */
  function drawDesktop() {
    var book = h('<section class="b-book">' +
      '<div class="b-spine" aria-hidden="true"><span></span><span></span><span></span></div>' +
      '<div class="b-page-wrap"><article class="b-page" id="page"></article></div>' +
      '<nav class="b-tabs" aria-label="Los grupos de ajustes"><button class="b-tabs-head" data-key="G" data-groups>' + icon("list") + "Grupos</button>" +
        VB.GROUPS.map(function (g, i) {
          return '<button class="b-tab" data-g="' + g.id + '" style="--tc:' + TAB_COLORS[i % TAB_COLORS.length] + '"><span class="b-tl">' + g.key + "</span><span>" + esc(g.name) + "</span></button>";
        }).join("") + "</nav></section>");
    main.appendChild(book);
    $$(".b-tab", book).forEach(function (t) { t.addEventListener("click", function () { openGroup(t.getAttribute("data-g"), true); }); });
    $("[data-groups]", book).addEventListener("click", function () { pickMode(true); });
    openGroup(st.g, false);
    document.addEventListener("keydown", keys, true);
  }
  function openGroup(id, anim) {
    st.g = id; pickMode(false);
    var g = VB.group(id), page = $("#page", main);
    $$(".b-tab", main).forEach(function (t) { var on = t.getAttribute("data-g") === id; t.classList.toggle("is-open", on); t.setAttribute("aria-current", on ? "page" : "false"); });
    page.innerHTML = '<header class="b-page-head"><div class="b-title"><span class="b-gico">' + icon(g.icon) + '</span><h2 class="hand">' + esc(g.name) + "</h2></div>" +
      '<p class="b-forall">' + icon("people") + "Lo que se fija en este cuaderno vale para todos.</p>" + VB.permNote("Cambiar los ajustes") + "</header>" +
      '<div class="b-rows" id="rows"></div>';
    var rows = $("#rows", page);
    g.items.filter(function (it) { return !it.perm || V3.can(it.perm); }).forEach(function (it) { rows.appendChild(row(it)); });
    if (anim) { page.classList.remove("anim-page"); void page.offsetWidth; page.classList.add("anim-page"); }
    V3.markList(rows, ".b-row", { onEnter: function (r) { var f = $("input:not([disabled]), button:not([disabled])", r); if (f) f.focus(); } });
  }
  function pickMode(on) {
    st.picking = on; var tabs = $(".b-tabs", main); if (!tabs) return;
    tabs.classList.toggle("is-picking", on);
    if (on) { if (document.activeElement) document.activeElement.blur(); V3.mark($('.b-tab[data-g="' + st.g + '"]', main)); }
  }
  /* El teclado de la computadora (R1.8): Alt + G, la letra sola, ↑ ↓ y ← → */
  function keys(e) {
    if (V3.hasLayer()) return;
    var t = e.target, inText = t.matches && t.matches("input, textarea");
    if (st.picking) {
      if (e.key === "Escape") { pickMode(false); V3.mark(null); e.preventDefault(); e.stopPropagation(); return; }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        var tabs = $$(".b-tab", main), i = tabs.indexOf($(".b-tab.is-marked", main));
        V3.mark(tabs[(i + (e.key === "ArrowDown" ? 1 : -1) + tabs.length) % tabs.length]); e.preventDefault(); e.stopPropagation(); return;
      }
      if (e.key === "Enter") { var mk = $(".b-tab.is-marked", main); if (mk) { openGroup(mk.getAttribute("data-g"), true); V3.mark($(".b-row", main)); } e.preventDefault(); e.stopPropagation(); return; }
      if (e.key.length === 1 && !e.altKey && !e.ctrlKey) {
        var g = VB.GROUPS.filter(function (x) { return x.key === e.key.toUpperCase(); })[0];
        if (g) { openGroup(g.id, true); V3.mark($(".b-row", main)); }
        e.preventDefault(); e.stopPropagation(); return;
      }
    }
    if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !inText && !e.altKey) {
      var r = $(".b-row.is-marked", main); if (!r) return;
      var ks = $$(".b-key:not([disabled])", r); if (!ks.length) { e.stopPropagation(); e.preventDefault(); return; }
      var cur = ks.indexOf($(".b-key.is-down", r)), n = Math.max(0, Math.min(ks.length - 1, cur + (e.key === "ArrowRight" ? 1 : -1)));
      if (n !== cur) ks[n].click();
      e.preventDefault(); e.stopPropagation();
    }
  }

  /* ================================================================ El celular: el índice y una hoja por grupo */
  function drawPhone() {
    var box = h('<div class="b-phone-book"></div>'); main.appendChild(box);
    if (st.g) phoneGroup(box, false); else phoneIndex(box);
  }
  function phoneIndex(box) {
    box.innerHTML = '<p class="b-forall">' + icon("people") + "Lo que se fija acá vale para todos.</p>" + VB.permNote("Cambiar los ajustes") +
      '<div class="b-index">' + VB.GROUPS.map(function (g, i) {
        return '<button class="b-icard" data-g="' + g.id + '" style="--tc:' + TAB_COLORS[i % TAB_COLORS.length] + '"><span class="b-ear">' + icon(g.icon) + "</span><span class=\"b-it\"><b>" + esc(g.name) + "</b><small>" + esc(g.sum) + "</small></span>" + icon("chevR") + "</button>";
      }).join("") + "</div>";
    $$(".b-icard", box).forEach(function (b) { b.onclick = function () { st.g = b.getAttribute("data-g"); phoneGroup(box, true); }; });
  }
  function phoneGroup(box, anim) {
    var g = VB.group(st.g), i = VB.GROUPS.indexOf(g);
    box.innerHTML = '<div class="b-ppage' + (anim ? " anim-turn" : "") + '" style="--tc:' + TAB_COLORS[i % TAB_COLORS.length] + '"><button class="b-back" data-back>' + icon("chevR") + "Atrás</button>" +
      '<div class="b-title"><span class="b-gico">' + icon(g.icon) + '</span><h2 class="hand">' + esc(g.name) + "</h2></div>" + (V3.can("Cambiar los ajustes") ? "" : '<div class="b-glass-note small">' + icon("lock") + "<span>Solo para mirar.</span></div>") + '<div class="b-rows" id="rows"></div></div>';
    var rows = $("#rows", box);
    g.items.filter(function (it) { return !it.perm || V3.can(it.perm); }).forEach(function (it) { rows.appendChild(row(it)); });
    $("[data-back]", box).onclick = function () { st.g = null; phoneIndex(box); main.scrollTop = 0; };
    main.scrollTop = 0;
  }

  /* ================================================================ Un ajuste */
  function row(it) {
    var ro = !VB.canEdit();
    var side = "";
    if (it.type === "number") side = '<span class="b-range">' + esc(VB.rangeText(it)) + (PH ? "" : " · " + esc(VB.defText(it).replace("De arranque, ", "de arranque, "))) + "</span>";
    else if (it.type === "choice" && !PH && it.def != null) side = '<span class="b-range">' + esc(VB.defText(it)) + "</span>";
    else if (it.type === "quick") side = '<span class="b-range">De 1 a 10.000 %, sin repetirse' + (PH ? "" : " · de arranque, " + esc(it.def)) + "</span>";
    else if (it.type === "pay") side = '<span class="b-range">Entre −50 y 100 %</span>';
    var r = h('<div class="b-row t-' + it.type + '" data-row="' + it.id + '">' +
      '<div class="b-what"><b>' + esc(it.name) + "</b>" + (!PH && it.desc ? "<small>" + esc(it.desc) + "</small>" : "") + (it.value == null && it.type === "number" ? '<span class="tag red b-missing">Falta cargarlo</span>' : "") + "</div>" +
      '<div class="b-ctl">' + control(it, ro) + side + "</div></div>");
    wire(r, it);
    return r;
  }
  function control(it, ro) {
    switch (it.type) {
      case "number": return VB.numCtl(it);
      case "choice": return VB.keysCtl(it);
      case "quick": return '<div class="b-quick">' + it.value.map(function (v, i) {
          return '<label class="b-qtag"><span class="b-qk">' + (i + 1) + '</span><input data-q="' + i + '" inputmode="numeric" value="' + v + '"' + (ro ? " disabled" : "") + ' aria-label="Margen ' + (i + 1) + '"><span>%</span></label>';
        }).join("") + "</div>";
      case "pay": return '<div class="b-pay">' + it.value.map(function (x, i) {
          return '<div class="b-payrow" style="--pc:var(--pay-' + x[0] + ')"><span class="b-paychip">' + esc(x[1]) + "</span>" + VB.numCtl({ id: "pay" + i, name: x[1], type: "number", value: x[2], min: -50, max: 100, unit: "%" }) + "</div>";
        }).join("") + "</div>";
      case "plans": return '<div class="b-plans">' + it.value.map(function (x, i) {
          return '<div class="b-plan"><span class="b-cuotas"><b>' + x[0] + "</b> " + (x[0] === 1 ? "cuota" : "cuotas") + "</span>" + VB.numCtl({ id: "plan" + i, name: x[0] + " cuotas", type: "number", value: x[1], min: 0, max: 200, unit: "%" }) +
            (ro || it.value.length < 2 ? "" : '<button class="btn icon round sm" data-delplan="' + i + '" title="Quitar ' + x[0] + ' cuotas">' + icon("x") + "</button>") + "</div>";
        }).join("") + (ro || it.value.length >= 12 ? "" : '<button class="btn sm" data-addplan>' + icon("plus") + "Agregar cuotas</button>") + "</div>";
      case "cats": return '<div class="b-cats">' + it.value.map(function (x, i) {
          return '<span class="b-cat' + (x[1] ? "" : " is-off") + '"><b>' + esc(x[0]) + "</b><small>" + (x[1] ? (x[2] ? x[2] + " gastos" : "sin gastos") : "dada de baja") + "</small>" +
            (ro ? "" : x[1] ? '<button class="b-catx" data-cat="' + i + '" title="' + (x[2] ? "Dar de baja" : "Borrar") + '">' + icon(x[2] ? "x" : "trash") + "</button>" : '<button class="b-catx" data-react="' + i + '" title="Volver a usarla">' + icon("undo") + "</button>") + "</span>";
        }).join("") + (ro ? "" : '<label class="field b-catnew">' + icon("plus") + '<input data-newcat placeholder="Categoría nueva y Enter" maxlength="30"></label>') + "</div>";
      case "tz": return '<div class="b-tz">' + VB.art.clock() + "<span><b>" + esc(it.value) + "</b> · son las 11:58<small>Se fija al instalar</small></span></div>";
      case "text": return '<label class="field b-text"><input value="' + esc(it.value) + '"' + (ro ? " disabled" : "") + ' aria-label="' + esc(it.name) + '"></label>';
      case "logo": return '<div class="b-logo"><span class="b-polaroid"><span class="hand">Ferrebress</span></span>' + (ro ? "" : '<button class="btn sm" data-logo>' + icon("camera") + "Cambiar</button>") + "</div>";
      case "arca":
        var mine = V3.can("Cargar el certificado de ARCA") && V3.online();
        return '<div class="b-cert"><span class="b-seal">ARCA</span><span><b>CUIT 30-71234567-9</b><small>Certificado cargado · vale hasta el 14/3/2027</small></span>' +
          (mine ? '<span class="b-cert-b"><button class="btn sm" data-arca="change">' + icon("download") + 'Cambiar</button><button class="btn sm" data-arca="test">' + icon("check") + "Probar</button></span>" :
            '<small class="b-who">' + icon("lock") + " Lo carga Héctor Bustos (Superadministrador)</small>") + "</div>";
      case "link": return '<button class="b-hangtag" data-go="' + it.go[0] + '"><span class="hole"></span>' + (it.value ? "<small>" + esc(it.value) + "</small>" : "") + "<b>" + esc(it.go[1]) + "</b>" + icon("next") + "</button>";
      case "jump": return (it.value ? '<span class="b-ro">' + esc(it.value) + "</span>" : "") + '<button class="b-hangtag" data-jump="' + it.go[0] + '"><span class="hole"></span><b>' + esc(it.go[1]) + "</b>" + icon("next") + "</button>";
    }
    return "";
  }

  function conflict(r, it) {
    if (C !== "conflict" || conflictUsed) return false;
    conflictUsed = true;
    var old = it.value;
    if (it.type === "number") { it.value = it.id === "old" ? 120 : it.value + 5; $("input", r).value = VB.fmtNum(it.value, it); }
    else if (it.type === "choice") { it.value = it.options[(it.options.map(function (o) { return o[0]; }).indexOf(old) + 1) % it.options.length][0]; $$(".b-key", r).forEach(function (k) { var on = k.getAttribute("data-v") === it.value; k.classList.toggle("is-down", on); k.setAttribute("aria-checked", on); }); }
    var e = $(".b-err", r) || h('<div class="b-err"></div>'); $(".b-ctl", r).appendChild(e); e.hidden = false; e.classList.add("conf");
    e.innerHTML = icon("people") + "<span>Lo cambió <b>Héctor Bustos</b> recién: ahora vale <b>" + esc(VB.fmtVal(it)) + "</b>. Tu cambio no se guardó: decidí de nuevo.</span>";
    return true;
  }

  function wire(r, it) {
    var ctl = $(".b-ctl", r);
    if (it.type === "number") VB.wireNum(ctl, it, { conflict: function () { return conflict(r, it); }, confirm: function (x, v, done) { confirmPrices(x, v, done); },
      onSaved: function () { var m = $(".b-missing", r); if (m && it.value != null) m.remove(); } });
    if (it.type === "choice") $$(".b-key", r).forEach(function (k) {
      k.addEventListener("click", function () {
        var v = k.getAttribute("data-v"); if (v === it.value) return;
        if (conflict(r, it)) return;
        var old = it.value;
        function apply(val) { it.value = val; $$(".b-key", r).forEach(function (x) { var on = x.getAttribute("data-v") === val; x.classList.toggle("is-down", on); x.setAttribute("aria-checked", on); }); }
        if (it.confirm) { confirmPrices(it, v, function (ok) { if (ok) { apply(v); } }); return; }
        apply(v);
        V3.done(esc(it.name) + ": de " + esc(VB.fmtVal(it, old)) + " a <b>" + esc(VB.fmtVal(it, v)) + "</b>.", function () { apply(old); });
      });
    });
    if (it.type === "quick") $$("[data-q]", r).forEach(function (inp) {
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); inp.blur(); } });
      inp.addEventListener("blur", function () {
        var i = +inp.getAttribute("data-q"), c = VB.check({ min: 1, max: 10000, unit: "%" }, inp.value), old = it.value.slice();
        if (c.err) { VB.errAt(ctl, c.err); inp.value = it.value[i]; return; }
        if (c.v === it.value[i]) { VB.errAt(ctl, ""); return; }
        if (it.value.some(function (x, j) { return j !== i && x === c.v; })) { VB.errAt(ctl, "Ya hay un margen de " + c.v + " %: no se repiten."); inp.value = it.value[i]; return; }
        var nv = it.value.slice(); nv[i] = c.v; nv.sort(function (a, b) { return b - a; }); it.value = nv; VB.errAt(ctl, "");
        $$("[data-q]", r).forEach(function (x, j) { x.value = nv[j]; });
        V3.done("Márgenes rápidos: <b>" + nv.join(" · ") + " %</b>. Se ordenan de mayor a menor.", function () { it.value = old; $$("[data-q]", r).forEach(function (x, j) { x.value = old[j]; }); });
      });
    });
    if (it.type === "pay") it.value.forEach(function (x, i) {
      var sub = { id: "pay" + i, name: "Recargo de " + x[1], type: "number", value: x[2], min: -50, max: 100, unit: "%" };
      var holder = $$(".b-payrow", r)[i]; VB.wireNum(holder, sub, { label: "Recargo de " + x[1], onSaved: function () { x[2] = sub.value; } });
    });
    if (it.type === "plans") {
      it.value.forEach(function (x, i) { var sub = { id: "plan" + i, name: x[0] + " cuotas", type: "number", value: x[1], min: 0, max: 200, unit: "%" }; VB.wireNum($$(".b-plan", r)[i], sub, { label: "Recargo en " + x[0] + " cuotas", onSaved: function () { x[1] = sub.value; } }); });
      $$("[data-delplan]", r).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-delplan"), old = it.value.slice(), gone = it.value[i]; it.value.splice(i, 1); redraw(r, it); V3.done("Se quitaron las " + gone[0] + " cuotas.", function () { it.value = old; redraw(r, it); }); }; });
      var ap = $("[data-addplan]", r); if (ap) ap.onclick = function () { var old = it.value.slice(); var n = [12, 9, 18, 24, 2].filter(function (c) { return !it.value.some(function (x) { return x[0] === c; }); })[0]; it.value.push([n, 25]); it.value.sort(function (a, b) { return a[0] - b[0]; }); redraw(r, it); V3.done("Se sumaron <b>" + n + " cuotas</b> con 25 %.", function () { it.value = old; redraw(r, it); }); };
    }
    if (it.type === "cats") {
      $$("[data-cat]", r).forEach(function (b) { b.onclick = function () {
        var i = +b.getAttribute("data-cat"), x = it.value[i], old = JSON.parse(JSON.stringify(it.value));
        if (it.value.filter(function (y) { return y[1]; }).length < 2) { VB.errAt($(".b-ctl", r), "Siempre queda al menos una categoría."); return; }
        var tag = b.closest(".b-cat"); tag.classList.add("anim-peel");
        setTimeout(function () {
          if (x[2]) x[1] = false; else it.value.splice(i, 1);
          redraw(r, it);
          V3.done(x[2] ? "«" + esc(x[0]) + "» quedó dada de baja: sus " + x[2] + " gastos la conservan." : "Se borró «" + esc(x[0]) + "».", function () { it.value = old; redraw(r, it); });
        }, 320);
      }; });
      $$("[data-react]", r).forEach(function (b) { b.onclick = function () { var x = it.value[+b.getAttribute("data-react")]; x[1] = true; redraw(r, it); V3.done("«" + esc(x[0]) + "» se vuelve a usar.", function () { x[1] = false; redraw(r, it); }); }; });
      var nc = $("[data-newcat]", r); if (nc) nc.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return; e.preventDefault(); e.stopPropagation();
        var v = nc.value.trim(); if (!v) return;
        if (it.value.some(function (x) { return x[0].toLowerCase() === v.toLowerCase(); })) { VB.errAt($(".b-ctl", r), "Ya hay una categoría «" + esc(v) + "»."); return; }
        it.value.push([v, true, 0]); redraw(r, it); V3.done("Se sumó la categoría <b>" + esc(v) + "</b>.", function () { it.value.pop(); redraw(r, it); });
        var n2 = $("[data-newcat]", r); if (n2) n2.focus();
      });
    }
    if (it.type === "text") { var ti = $("input", r); ti.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); ti.blur(); } });
      ti.addEventListener("blur", function () { var v = ti.value.trim(), old = it.value; if (!v) { VB.errAt(ctl, "No puede quedar vacío."); ti.value = old; return; } if (v === old) return; it.value = v; VB.errAt(ctl, ""); V3.done(esc(it.name) + ": <b>" + esc(v) + "</b>.", function () { it.value = old; ti.value = old; }); }); }
    var lg = $("[data-logo]", r); if (lg) lg.onclick = function () { V3.note("Acá se elige la imagen del logo, del dispositivo o con la cámara."); };
    $$("[data-arca]", r).forEach(function (b) { b.onclick = function () {
      if (b.getAttribute("data-arca") === "test") { V3.busy(b, 1400, "Probando el certificado con ARCA…").then(function () { V3.note("ARCA contestó: el certificado anda."); }); return; }
      var s = V3.sheet({ title: "Cambiar el certificado de ARCA", width: 520, body: '<p class="muted">El CUIT y el certificado que da ARCA. Se guardan cifrados y no se vuelven a mostrar.</p><label class="field"><input placeholder="CUIT" value="30-71234567-9"></label><p></p><button class="btn" data-file>' + icon("download") + "Elegir el certificado (.crt)</button>",
        foot: '<button class="btn" data-x>Cancelar</button><button class="btn main" data-ok>' + icon("check") + "Cargar y probar</button>" });
      $("[data-x]", s.el).onclick = function () { s.close(); };
      $("[data-file]", s.el).onclick = function (e) { e.currentTarget.innerHTML = icon("check") + "ferrebress-2027.crt"; };
      $("[data-ok]", s.el).onclick = function (e) { V3.busy(e.currentTarget, 1300, "Probando con ARCA…").then(function () { s.close(); V3.note("El certificado nuevo anda: vale hasta el 14/3/2028."); }); };
    }; });
    var jp = $("[data-jump]", r); if (jp) jp.onclick = function () { var to = jp.getAttribute("data-jump"); if (PH) { st.g = to; phoneGroup($(".b-phone-book", main), true); } else openGroup(to, true); };
  }
  function redraw(r, it) { var n = row(it); r.replaceWith(n); }

  /* El redondeo y el dólar se confirman: muestran antes cuántos precios cambian (R3.4, R14.2) */
  function confirmPrices(it, v, done) {
    var n = VB.priceImpact(it, v);
    var isStep = it.id === "step";
    var s = V3.sheet({ title: isStep ? "¿Cambiar el redondeo?" : "¿Cambiar la cotización?", width: 520, cls: "b-confirm",
      body: '<div class="b-conf-art">' + '<span class="b-from">' + esc(VB.fmtVal(it)) + "</span>" + icon("next") + '<span class="b-to">' + esc(VB.fmtVal(it, v)) + "</span></div>" +
        "<p>Cambian <b>" + V3.num(n) + " precios</b> en este momento, todos juntos" + (isStep ? ": suben al múltiplo siguiente de " + esc(VB.fmtVal(it, v)) + "." : ": los de las listas en dólares.") + "</p>" +
        '<p class="muted small">Si algo falla, no cambia ninguno. No tiene «Deshacer»: para volver, se cambia de nuevo.</p>',
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn main" data-ok>' + icon("check") + "Cambiar " + V3.num(n) + " precios</button>",
      onClose: function (why) { if (why !== "ok") done(false); } });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function (e) {
      V3.busy(e.currentTarget, 1500, "Cambiando " + V3.num(n) + " precios…").then(function () {
        var old = it.value; s.close("ok"); done(true);
        if (it.type === "choice") V3.note(esc(it.name) + ": de " + esc(VB.fmtVal(it, old)) + " a <b>" + esc(VB.fmtVal(it, v)) + "</b>. Cambiaron " + V3.num(n) + " precios.");
      });
    };
  }
})();
