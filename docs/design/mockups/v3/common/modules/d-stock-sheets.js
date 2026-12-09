/* Bloque D · «Hay N», «Sacar N» y la historia del stock (09 · pantallas 3 y 4), los mismos desde donde se abran
   (09 · R5.12): la tarjeta de estiba de Stock, la ficha de Productos, una anomalía.

     V3.stockAdjust(producto o id, "set" | "take", { onDone(nuevo, viejo), sim: "conflict" | "fail" })
     V3.stockHistory(producto o id, { empty: true })

   La analogía: la caja de cartón del estante, con la cantidad escrita con fibrón. «Hay N» tacha el número viejo y
   escribe el nuevo al lado; «Sacar N» saca cajitas de la caja y escribe cuántas quedan. Los motivos son sellos de
   goma, cada uno con su letra. La historia es el libro de la estiba: un renglón por movimiento, con el antes y el
   después.

   Cualquier botón con data-stock-adjust="set|take" y data-pid="<id>" (o data-stock-history y data-pid) lo abre solo,
   sin escribir nada más: así lo usa la ficha de Productos. Necesita conexión (09 · R1.5). */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, icon = V3.icon, $ = V3.$, $$ = V3.$$, esc = V3.esc, PH = V3.device === "phone";
  var REASONS = [
    ["Conté y hay otra cantidad", "C", ["set"]], ["Rotura", "R", ["set", "take"]], ["Robo o pérdida", "P", ["set", "take"]], ["Uso del local", "U", ["set", "take"]],
    ["Regalo", "G", ["set", "take"]], ["Fallado", "F", ["take"]], ["Devolución al proveedor", "V", ["take"]], ["Otro", "O", ["set", "take"]]
  ];
  var BIG = { pct: 50, qty: 10 };
  function prod(x) { return typeof x === "string" ? D.product(x) : x; }
  function fmt(n) { return String(Math.round(n * 100) / 100).replace(".", ","); }
  function decimalsOf(unit) { return unit === "kg" ? 2 : unit === "m" || unit === "L" ? 1 : 0; }
  /* Una cantidad que no vale (09 · R5.3): se dice en el lugar por qué */
  function invalid(raw, unit, mode) {
    var s = String(raw).trim().replace(",", ".");
    if (!s) return "";
    if (!/^-?\d*\.?\d*$/.test(s)) return PH ? "Solo números." : "Escribí solo números, sin letras ni signos.";
    var v = Number(s);
    if (v < 0) return PH ? "No puede ser negativo." : "No puede ser menos que 0.";
    var dec = (s.split(".")[1] || "").length, max = decimalsOf(unit);
    if (dec > max) return max === 0 ? (PH ? "Va por unidad: sin decimales." : "Se vende por unidad: va sin decimales.") : (PH ? "Hasta " + max + " decimal" + (max > 1 ? "es" : "") + "." : "En " + unit + " va con hasta " + max + " decimal" + (max > 1 ? "es" : "") + ".");
    if (mode === "take" && v === 0) return PH ? "Tiene que ser más que 0." : "Para sacar, tiene que ser más que 0.";
    return null;
  }

  V3.stockAdjust = function (x, mode, o) {
    o = o || {};
    var p = prod(x); if (!p) return;
    if (!V3.can("Ajustar stock")) { V3.note("Para corregir el stock hace falta «Ajustar stock»."); return; }
    if (!V3.online()) { V3.note(PH ? "Corregir el stock necesita conexión." : "Corregir el stock necesita conexión: se ve el último stock conocido, pero no se puede cambiar."); return; }
    var unc = p.stock == null, had = unc ? 0 : p.stock, set = mode === "set";
    var reasons = REASONS.filter(function (r) { return r[2].indexOf(mode) >= 0; });
    var reason = set ? reasons[0][0] : null;
    var head = '<div class="sa-box ' + mode + '">' +
      '<div class="sa-crate"><span class="sa-flaps"></span><span class="sa-face"><span class="sa-old hand' + (unc ? " unc" : "") + '">' + (unc ? "?" : fmt(had)) + '</span><span class="sa-new hand" id="sa-new"></span>' +
      '<span class="sa-lbl">' + esc(p.desc) + "</span></span>" + (set ? "" : '<span class="sa-out" id="sa-out"></span>') + "</div>" +
      '<div class="sa-write"><label class="field big sa-field"><input id="sa-n" inputmode="decimal" autocomplete="off" data-autofocus placeholder="' + (set ? (PH ? "¿Cuántas hay?" : "¿Cuántas hay en el estante?") : (PH ? "¿Cuántas sacás?" : "¿Cuántas sacás del estante?")) + '"><span class="muted">' + esc(p.unit) + "</span></label>" +
      '<div class="sa-err err-note" id="sa-err" hidden></div><div class="sa-calc hand" id="sa-calc"></div></div></div>';
    var body = (PH ? "" : '<p class="muted sa-intro">' + (set ? "Contá lo que hay y escribilo: el sistema calcula la diferencia." : "Para una rotura, un regalo, el uso del local o una devolución al proveedor.") + "</p>") + head +
      '<div class="sa-why-title">' + (PH ? "¿Por qué?" : "¿Por qué? Tocá el sello") + '</div><div class="sa-why" role="radiogroup">' + reasons.map(function (r) {
        return '<button class="stamp sa-r' + (r[0] === reason ? " is-on" : "") + '" role="radio" aria-checked="' + (r[0] === reason) + '" data-r="' + esc(r[0]) + '" data-key="' + r[1] + '">' + esc(r[0]) + "</button>"; }).join("") + "</div>" +
      '<label class="field sa-note"><input id="sa-note" placeholder="' + (PH ? "Nota (con «Otro», hace falta)" : "Una nota, si querés (con «Otro», hace falta)") + '"></label><div id="sa-warns" class="sa-warns"></div>';
    var s = V3.sheet({ title: set ? "Hay N" : "Sacar N", width: 600, cls: "sa-sheet", body: body,
      foot: '<button class="btn ghost" data-cancel>Cancelar</button><button class="btn main" data-ok data-key="K">' + icon("check") + (set ? "Anotar lo que hay" : "Sacar del stock") + "</button>" });
    var n = $("#sa-n", s.el), err = $("#sa-err", s.el);
    $("[data-cancel]", s.el).onclick = function () { s.close(); };
    var stamps = $$(".sa-r", s.el);
    function pick(b) { stamps.forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-checked", on); }); reason = b.getAttribute("data-r"); b.classList.remove("thump"); void b.offsetWidth; b.classList.add("thump"); upd(); }
    stamps.forEach(function (b) { b.onclick = function () { pick(b); }; });
    s.el.addEventListener("keydown", function (e) {
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !e.altKey) {
        var i = stamps.indexOf($(".sa-r.is-on", s.el)); i = i < 0 ? 0 : (i + (e.key === "ArrowDown" ? 1 : -1) + stamps.length) % stamps.length; pick(stamps[i]); e.preventDefault();
      }
    });
    function val() { return Number(String(n.value).trim().replace(",", ".")); }
    function upd() {
      var bad = invalid(n.value, p.unit, mode), calc = $("#sa-calc", s.el), nw = $("#sa-new", s.el), warns = [];
      err.hidden = !bad; err.innerHTML = bad ? icon("warning") + "<span>" + bad + "</span>" : "";
      s.el.classList.toggle("has-new", !!n.value.trim() && !bad);
      if (!n.value.trim() || bad) { calc.textContent = unc ? "Estaba sin contar" : (set ? "Había " : "Hay ") + fmt(had) + " " + p.unit; nw.textContent = ""; $("#sa-warns", s.el).innerHTML = ""; if (!set) $("#sa-out", s.el).textContent = ""; return; }
      var v = val(), after;
      if (set) {
        after = v; nw.textContent = fmt(v);
        calc.textContent = unc ? "Estaba sin contar: pasa a tener " + fmt(v) : v === had ? "Había " + fmt(had) + ", hay " + fmt(v) + ": queda igual, anotado como revisado" : "Había " + fmt(had) + ", hay " + fmt(v) + ": " + (v > had ? "se suman " + fmt(v - had) : "se restan " + fmt(had - v));
      } else {
        $("#sa-out", s.el).textContent = "− " + fmt(v);
        if (unc) { after = null; calc.textContent = "Se anota que sacaste " + fmt(v) + ": sigue sin contar"; nw.textContent = "?"; }
        else if (v > had) { after = had; nw.textContent = ""; calc.textContent = "Hay " + fmt(had) + ": no se pueden sacar " + fmt(v); warns.push(["red", (PH ? "Hay " + fmt(had) + ". ¿Hay otra cantidad? " : "Hay " + fmt(had) + " en el sistema. Si en el estante hay otra cantidad, decilo con ") + '<button class="link" data-goset>Hay N</button>.']); }
        else { after = had - v; nw.textContent = fmt(after); calc.textContent = "Hay " + fmt(had) + ", quedan " + fmt(after); }
      }
      if (!unc && after != null && Math.abs(after - had) > BIG.qty && (had === 0 || Math.abs(after - had) / had * 100 > BIG.pct))
        warns.push(["amber", PH ? "Es un cambio grande: queda para revisar." : "Es un cambio grande: queda anotado para revisar en Administración. Se guarda igual."]);
      if (p.reserved && after != null && after < p.reserved) warns.push(["amber", PH ? "Hay " + p.reserved + " apartados: el pedido vuelve a «Pendiente»." : "Hay " + p.reserved + " apartados para un pedido y quedan menos: el pedido vuelve a «Pendiente» o a «Llegó en parte»."]);
      if (reason === "Fallado") warns.push(["blue", PH ? "Va a «Fallados»." : "Lo que sacás va a «Fallados», para reclamárselo al proveedor."]);
      if (reason === "Devolución al proveedor") warns.push(["blue", PH ? "Si lo acredita, su nota va en Compras." : "Sale del stock y no va a «Fallados». Si el proveedor lo acredita, su nota de crédito se carga en Compras."]);
      $("#sa-warns", s.el).innerHTML = warns.map(function (w) { return '<div class="alert ' + w[0] + '">' + icon(w[0] === "blue" ? "info" : "warning") + "<span>" + w[1] + "</span></div>"; }).join("");
      var gs = $("[data-goset]", s.el); if (gs) gs.onclick = function () { s.close(); V3.stockAdjust(p, "set", o); };
    }
    n.addEventListener("input", upd); upd();
    var tries = 0;
    function ok() {
      var bad = invalid(n.value, p.unit, mode);
      if (!n.value.trim()) bad = set ? "Escribí cuántas hay." : "Escribí cuántas sacás.";
      if (bad) { err.hidden = false; err.innerHTML = icon("warning") + "<span>" + bad + "</span>"; n.focus(); err.classList.remove("anim-pop"); void err.offsetWidth; err.classList.add("anim-pop"); return; }
      var v = val();
      if (!set && !unc && v > had) { n.focus(); return; }
      if (!reason) { var w = $(".sa-why", s.el); w.classList.remove("shake"); void w.offsetWidth; w.classList.add("shake"); V3.note("Elegí el motivo: tocá un sello."); return; }
      if (reason === "Otro" && !$("#sa-note", s.el).value.trim()) { $("#sa-note", s.el).focus(); $("#sa-note", s.el).parentNode.classList.add("need"); V3.note("Con «Otro», escribí la nota: sin nota no se guarda."); return; }
      var btn = $("[data-ok]", s.el);
      V3.busy(btn, 700, "Guardando…").then(function () {
        if (o.sim === "conflict" && tries++ === 0) {
          var now = set ? had - 2 : had;
          $("#sa-warns", s.el).insertAdjacentHTML("afterbegin", '<div class="alert red">' + icon("warning") + "<span><b>Lo cambió otra persona recién: ahora hay " + fmt(now) + " " + p.unit + ".</b> " + (PH ? "Fijate y confirmá de nuevo." : "Mirá el estante otra vez y confirmá de nuevo.") + "</span></div>");
          had = now; $(".sa-old", s.el).textContent = fmt(now); upd(); return;
        }
        if (o.sim === "fail" && tries++ === 0) {
          $("#sa-warns", s.el).insertAdjacentHTML("afterbegin", '<div class="alert red">' + icon("warning") + "<span>No se pudo guardar: se cortó la conexión con el servidor. Lo que escribiste sigue acá.</span></div>");
          btn.innerHTML = icon("refresh") + "Reintentar"; return;
        }
        var old = p.stock, after = set ? v : (unc ? null : had - v);
        s.close();
        if (!unc || set) { p.stock = after; p.low = !!p.min && p.stock != null && p.stock < p.min; }
        if (o.onDone) o.onDone(p.stock, old);
        var msg = set ? (unc ? (PH ? "Ahora hay " : "Ya tiene número: hay ") : "Ahora hay ") + V3.qty(after, p.unit) + (PH ? "." : " de " + esc(p.desc) + ".") :
          unc ? "Anotado: sacaste " + fmt(v) + " " + p.unit + "; sigue sin contar." : "Sacaste " + fmt(v) + "; quedan " + V3.qty(after, p.unit) + "." + (reason === "Fallado" ? (PH ? " Van a Fallados." : " Lo sacado está en «Fallados».") : "");
        V3.done(msg, function () { p.stock = old; p.low = !!p.min && old != null && old < p.min; if (o.onDone) o.onDone(old, after); });
      });
    }
    $("[data-ok]", s.el).onclick = ok;
    n.addEventListener("keydown", function (e) { if (e.key === "Enter") { ok(); e.preventDefault(); } });
    if (o.prefill != null) { n.value = String(o.prefill); upd(); }
    return s;
  };

  /* La historia del stock: el libro de la estiba (09 · pantalla 4) */
  V3.stockHistory = function (x, o) {
    o = o || {};
    var p = prod(x); if (!p) return;
    var unc = p.stock == null, now = unc ? 0 : p.stock;
    var rows = o.empty ? [] : [
      ["hoy 10:31", "sale", "Venta B 0003-00012431", now + 2, now, "Ana Núñez", null, "today-sales"],
      ["ayer 17:05", "adjust", "Hay N · Conté y hay otra cantidad", now + 1, now + 2, "Tomás Rivas", "Había una caja atrás del estante", null],
      ["3/12 12:20", "purchase", "Compra · Remito R 0003-00007781", now - 10, now + 1, "Tomás Rivas", null, "purchase"],
      ["1/12 18:05", "return", "Devolución de la venta B 0003-00012301", now - 11, now - 10, "Lucía Ferreyra", null, "today-sales"],
      ["28/11 11:40", "sale", "Venta B 0003-00012290", now - 5, now - 11, "Marcos Paz", null, "today-sales"],
      ["20/11 18:40", "count", "Conteo de " + (p.sector && D.sector(p.sector) ? D.sector(p.sector).name : "Mostrador"), now - 3, now - 5, "Ana Núñez", null, "count-history"],
      ["15/11 9:12", "faulty", "Sacar N · Fallado", now - 1, now - 3, "Ana Núñez", "Venían golpeados", "faulty"]
    ];
    var KIND = { sale: ["Venta", "bag"], adjust: ["Ajuste", "pencil"], purchase: ["Compra", "truck"], "return": ["Devolución", "undo"], count: ["Conteo", "list"], faulty: ["Fallado", "wrench"], void: ["Anulación", "x"] };
    var canSee = { sale: V3.can("Ver las ventas del día"), purchase: V3.can("Recibir mercadería") || V3.can("Anular compras"), count: V3.can("Contar stock") || V3.can("Ajustar stock"), "return": V3.can("Ver las ventas del día"), faulty: true, adjust: false };
    var html = '<div class="sh-top">' + (V3.D ? V3.D.thumb(p) : D.thumb(p)) + "<div><b>" + esc(p.desc) + '</b><small class="muted">' + (unc ? "Sin contar" : "Hoy hay " + V3.qty(now, p.unit)) + "</small></div></div>";
    if (!rows.length) html += '<div class="empty-hint"><span class="hand">Todavía no se movió</span><span>' + (unc ? "Está sin contar: su primer número sale de contarlo en Conteos o de un «Hay N»." : "Cada venta, compra, ajuste o conteo queda anotado acá.") + "</span></div>";
    else html += '<div class="sh-book"><div class="sh-spine"></div><div class="sh-page">' + rows.map(function (r) {
      var k = KIND[r[1]], d = r[4] - r[3];
      var link = r[7] && canSee[r[1]] ? '<button class="link small" data-go="' + r[7] + '">' + (PH ? "Ver" : "Ver " + k[0].toLowerCase()) + "</button>" : "";
      return '<div class="sh-row"><span class="sh-ico">' + icon(k[1]) + '</span><span class="sh-what"><b>' + esc(r[2]) + "</b><small>" + esc(r[5]) + " · " + r[0] + "</small>" + (r[6] ? '<i class="sh-note">«' + esc(r[6]) + "»</i>" : "") + link + "</span>" +
        '<span class="sh-qty"><span class="sh-before print">' + fmt(Math.max(0, r[3])) + '</span><span class="sh-arrow">→</span><b class="hand">' + fmt(Math.max(0, r[4])) + '</b><small class="print ' + (d < 0 ? "neg" : "pos") + '">' + (d < 0 ? "− " : "+ ") + fmt(Math.abs(d)) + "</small></span></div>";
    }).join("") + '<button class="btn sm ghost sh-more" data-more>' + icon("chevR") + (PH ? "Más viejos" : "Ver los más viejos") + "</button></div></div>";
    var s = V3.sheet({ title: "La historia del stock", width: 640, cls: "sh-sheet", foot: false, body: html });
    var more = $("[data-more]", s.el); if (more) more.onclick = function () { V3.busy(more, 500).then(function () { more.remove(); V3.note("No hay movimientos más viejos."); }); };
    return s;
  };

  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-stock-adjust]");
    if (a) { e.preventDefault(); V3.stockAdjust(a.getAttribute("data-pid"), a.getAttribute("data-stock-adjust")); return; }
    var hb = e.target.closest("[data-stock-history]");
    if (hb) { e.preventDefault(); V3.stockHistory(hb.getAttribute("data-pid")); }
  });
})();
