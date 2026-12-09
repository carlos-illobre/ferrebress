/* Versión 2 · Separar (07 · pantalla 5, R13): saca un proveedor de un producto unido y lo vuelve un producto propio.
     FB2.openUnmerge({ pid, sid })   sid: el proveedor que se separa (sin él, se elige primero)
   Muestra cómo queda el nuevo (código, descripción, marca y código de barras de su lista; margen, sector y unidad de
   este; sin foto, mínimo ni «Viene de a N»), «¿Cuánto se lleva?» con el error en el lugar si pasa del stock, que las
   ventas pasadas se quedan acá y, si el que se va era el proveedor en uso, el costo y el precio que quedan.
   El botón dice lo que pasa. Sin «Deshacer»: se vuelve uniendo de nuevo. Necesita conexión. */
(function () {
  "use strict";
  var PL = window.PL, C = PL.C, D = window.D2, icon = FB2.icon, esc = FB2.esc, DESK = FB2.device === "desktop";
  /* Lo que trae la lista de cada proveedor de un producto unido (su descripción, su marca y su código de barras) */
  var FROM_LIST = { "plugs:ace": ["Tarugo nylon S8 c/tope x100", "Fischer", "7790001000031"], "plugs:dis": ["TARUGO S8 C/TOPE NYLON (100u)", "Fischer", ""], "plugs:bul": ["Tarugos nylon S8 con tope × 100", "Fischer", "7790001000031"] };

  function open(o) {
    o = o || {};
    if (!FB2.can("Unir productos")) { FB2.toast("Separar es de quien tiene «Unir productos».", { kind: "warn", icon: "lock-closed" }); return; }
    if (FB2.offline()) { FB2.toast("Separar necesita conexión.", { kind: "warn", icon: "wifi-off" }); return; }
    var p = D.product(o.pid || "plugs"), cp = C.PROD[p.id];
    if (!p.s || p.s.length < 2) { FB2.toast("Tiene un solo proveedor: no hay nada que separar.", { kind: "info" }); return; }
    if (!o.sid) return pick(p, o);
    var leave = p.s.filter(function (x) { return x.sid === o.sid; })[0], stay = p.s.filter(function (x) { return x.sid !== o.sid; });
    var sup = C.SUP[o.sid], lst = FROM_LIST[p.id + ":" + o.sid] || [p.desc, p.brand, ""];
    var newUse = stay.slice().sort(function (a, b) { return (a.old ? 1 : 0) - (b.old ? 1 : 0) || a.cost - b.cost; })[0];
    var priceNow = p.p, cNew = newUse.cost, priceAfter = D.calc(Object.assign({}, p, { c: cNew })).price, wasInUse = leave.inUse;
    var stock = p.stock, unit = p.unit || "un.";
    var body = '<div class="um">' +
      '<div class="um-cols"><section class="um-box"><h4>' + icon("box", "ic-16") + "Queda este</h4>" + '<div class="um-p">' + PL.thumb(cp, "um-th") + '<div class="grow"><b>' + esc(p.desc) + '</b><span class="hint">' + stay.map(function (x) { return esc(C.SUP[x.sid].name); }).join(" y ") + "</span></div></div>" +
      '<dl class="um-kv"><dt>Ventas pasadas, pedidos y apartados</dt><dd>Se quedan acá</dd><dt>Stock</dt><dd class="um-st1"></dd></dl></section>' +
      '<span class="um-arrow">' + icon("arrow-split", "ic-24") + "</span>" +
      '<section class="um-box new"><h4>' + icon("add-circle", "ic-16") + "Sale uno nuevo</h4>" + '<div class="um-p"><span class="thumb um-th">' + icon("image-off") + '</span><div class="grow"><b>' + esc(lst[0]) + '</b><span class="hint">' + esc(sup.name) + " · " + esc(leave.code) + "</span></div></div>" +
      '<dl class="um-kv"><dt>Marca</dt><dd>' + esc(lst[1]) + "</dd><dt>Código de barras</dt><dd>" + (lst[2] || '<span class="hint">El que no trae su lista: sin código</span>') + "</dd>" +
      "<dt>Costo</dt><dd>" + D.cents(leave.cost) + "</dd><dt>Margen, sector y unidad</dt><dd>" + (p.m != null ? p.m + " %" : "Sin margen") + " · " + esc(p.sector ? D.sector(p.sector).name : "Sin sector") + " · " + unit + "</dd>" +
      '<dt>Sin</dt><dd class="hint">Foto, mínimo ni «Viene de a N»</dd><dt>Stock</dt><dd class="um-st2"></dd></dl></section></div>' +
      '<div class="field um-q"><label for="um-n">¿Cuánto se lleva? <span class="hint">(si querés)</span></label><div class="um-qr"><div class="input' + (DESK ? "" : " touch") + '"><input id="um-n" inputmode="decimal" placeholder="0"><span>' + unit + '</span></div><span class="hint">Hay <b>' + FB2.qty(stock, unit) + "</b>. Sin decirlo, el nuevo queda «sin contar» y este conserva todo.</span></div><div class=\"um-err\"></div></div>" +
      (wasInUse ? '<div class="msgbar warn">' + icon("arrow-trending-down") + '<span class="grow"><b>' + esc(sup.name) + " es el proveedor en uso.</b> Este pasa a usar " + esc(C.SUP[newUse.sid].name) + ": el costo cambia de " + D.cents(leave.cost) + " a " + D.cents(cNew) + (priceAfter === priceNow ? " y el precio de venta queda en <b>" + FB2.money(priceNow) + "</b> por el redondeo." : " y el precio de venta, de " + FB2.money(priceNow) + " a <b>" + FB2.money(priceAfter) + "</b>.") + "</span></div>" : "") +
      '<p class="um-no">' + icon("info", "ic-16") + "No se deshace: para volver, se unen de nuevo desde «Unir con…».</p></div>";
    var foot = '<button class="btn' + (DESK ? "" : " touch") + '" data-close>Cancelar</button><button class="btn primary' + (DESK ? "" : " touch") + '" data-a="ok"></button>';
    var l = DESK ? FB2.dialog({ title: "Separar " + sup.name, icon: "arrow-split", body: body, foot: foot }) : FB2.sheet({ title: "Separar " + sup.name, body: body, foot: foot, full: true });
    if (DESK) l.el.style.width = "760px";
    var inp = l.el.querySelector("#um-n"), ok = l.el.querySelector("[data-a=ok]"), err = l.el.querySelector(".um-err");
    function n() { var v = inp.value.trim().replace(",", "."); return v === "" ? null : +v; }
    function check() {
      var v = n(), bad = v != null && (isNaN(v) || v < 0 || v > stock);
      inp.parentNode.classList.toggle("invalid", bad);
      err.innerHTML = bad ? '<div class="err">' + icon("error-circle") + "<span>" + (isNaN(v) || v < 0 ? "Escribí una cantidad." : "No puede llevarse más de " + FB2.qty(stock, unit) + ": es lo que hay.") + "</span></div>" : ""; FB2.iconize(err);
      l.el.querySelector(".um-st1").innerHTML = v ? FB2.qty(stock, unit) + " → <b>" + FB2.qty(Math.max(0, stock - v), unit) + "</b>" : "<b>" + FB2.qty(stock, unit) + "</b>, sin cambios";
      l.el.querySelector(".um-st2").innerHTML = v ? "<b>" + FB2.qty(v, unit) + "</b>" : "Sin contar";
      ok.disabled = bad; ok.textContent = "Separar " + sup.name + (v ? " y llevarse " + FB2.qty(v, unit) : "");
      return !bad;
    }
    inp.oninput = check; inp.onkeydown = function (e) { if (e.key === "Enter") ok.click(); };
    ok.onclick = function () {
      if (!check()) return;
      FB2.busy(ok, { label: "Separando…", ms: 900 }).then(function () {
        l.close(); var v = n();
        FB2.toast("Se separó «" + esc(lst[0]) + "» de " + esc(sup.name) + (v ? ", con " + FB2.qty(v, unit) : ", sin contar") + ".", { action: ["Ver el nuevo", function () { FB2.toast("La ficha del nuevo: su historia empieza diciendo de qué producto salió.", { kind: "info" }); }], ms: 7000 });
        if (o.onDone) o.onDone();
      });
    };
    check(); if (DESK) setTimeout(function () { inp.focus(); }, 40);
    return l;
  }
  function pick(p, o) {
    var body = '<p class="hint">Elegí el proveedor que vuelve a ser un producto propio.</p><div class="ps-list">' + p.s.map(function (x) { return '<button class="ps-it" data-sid="' + x.sid + '">' + PL.badge(C.SUP[x.sid].name) + "<span>" + esc(C.SUP[x.sid].name) + '<span class="hint"> · ' + esc(x.code) + (x.inUse ? " · en uso" : "") + '</span></span><span class="num">' + D.cents(x.cost) + "</span></button>"; }).join("") + "</div>";
    var l = DESK ? FB2.dialog({ title: "Separar…", icon: "arrow-split", body: body, foot: '<button class="btn" data-close>Cancelar</button>' }) : FB2.sheet({ title: "Separar…", body: body });
    FB2.$$("[data-sid]", l.el).forEach(function (b) { b.onclick = function () { l.close(); open(Object.assign({}, o, { sid: b.dataset.sid })); }; });
  }
  FB2.openUnmerge = open;
})();
