/* Bloque F · business-purchases · Negocio → Compras (14 · pantalla 9).
   Lo que se debe está pinchado: tres pinches de facturas sobre una tabla de madera, como en el escritorio de
   cualquier negocio: «Ya vencido», «Vence en 7 días» y «Vence en 30 días»; los papeles pinchados son las
   facturas. El saldo a favor es un vale verde aparte, que se da vuelta y dice de qué proveedor. Abajo, lo
   comprado en el período, como los rótulos de los bultos que trajo cada proveedor, y los pagos hechos, como los
   recibos abrochados. Cada número lleva a Proveedores. */
(function () {
  "use strict";
  var V3 = window.V3, F = window.F3, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = F.C, INK = F.INK;
  var BOUGHT = [["Bulonera Centro", 4, 1240000], ["Pinturas Ribera", 2, 860000], ["Aceros Litoral", 3, 735000], ["Eléctrica Moreno", 2, 410000], ["Importadora Delta", 1, 388000], ["Herrajes Oeste", 1, 162000], ["Distribuidora Norte", 1, 96000]];
  var PAID = [["7/12", 7, "Bulonera Centro", "Transferencia", 420000, ""], ["5/12", 5, "Aceros Litoral", "Transferencia", 310000, "con $ 9.300 de pronto pago"], ["4/12", 4, "Eléctrica Moreno", "Efectivo de la caja", 35000, ""],
    ["3/12", 3, "Pinturas Ribera", "Cheque", 580000, ""], ["2/12", 2, "Importadora Delta", "Transferencia", 436000, "quedaron $ 48.000 a favor"]];
  var main;

  function spike(n, tone) {
    var papers = "";
    for (var i = 0; i < Math.min(n, 6); i++) papers += '<g transform="translate(0 ' + (62 - i * 9) + ') rotate(' + ((i % 2 ? 1 : -1) * (3 + i * 2)) + ' 50 10)"><rect x="18" y="0" width="64" height="18" rx="1" fill="' + (i === Math.min(n, 6) - 1 ? "#fffbf2" : "#f3ead6") + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M24 7h30M24 12h40" stroke="#b9a78f" stroke-width="1.5"/></g>';
    return F.svg("0 0 100 110", '<ellipse cx="50" cy="104" rx="34" ry="5" fill="rgba(40,20,5,.25)"/><rect x="20" y="92" width="60" height="12" rx="3" fill="#8a5a2b" stroke="' + INK + '" stroke-width="1.5"/><path d="M50 92V6" stroke="#6d757c" stroke-width="3"/><path d="M48 8l2-6 2 6z" fill="#6d757c"/>' + papers +
      '<circle cx="50" cy="' + (72 - Math.min(n, 6) * 9 + 9) + '" r="2.5" fill="#6d757c"/>' + (tone === "red" ? '<rect x="58" y="20" width="34" height="14" rx="2" fill="#c23b22" transform="rotate(12 75 27)"/>' : ""), "spike-art");
  }

  V3.screen({ id: "business-purchases", title: "Cómo va el negocio", perm: "Ver la deuda con proveedores", needsNet: true,
    cases: [["empty", "Un período sin compras"]],
    render: function (m) {
      main = m; m.classList.add("bp-screen", "f-office");
      F.head(m, { stops: ["today", "week", "month", "year", "range"], onPick: draw, onRefresh: draw,
        cajon: [{ title: "Los números", items: [F.refreshItem()] }, { title: "Bajar planilla", items: [
          { label: "Lo comprado por proveedor", icon: "download", letter: "C", onClick: function () { F.down("compras-por-proveedor.xlsx"); } },
          { label: "Los pagos hechos", icon: "download", letter: "P", onClick: function () { F.down("pagos-a-proveedores.xlsx"); } },
          { label: "Las facturas, para el contador", icon: "download", letter: "F", onClick: function () { F.down("facturas-de-compra.xlsx"); } }] }] });
      m.appendChild(h('<section class="spikes-board" data-debt></section>'));
      m.appendChild(h('<div class="bp-low"><section data-bought></section><section data-paid></section></div>'));
      draw();
    } });

  function draw() {
    var c = F.cur(), empty = C === "empty";
    /* La deuda: no depende del período */
    $("[data-debt]", main).innerHTML =
      '<div class="sb-total"><small>Les debés hoy</small><button class="sb-big" data-go="suppliers-debt">' + money(2310000) + '</button><span>a 7 proveedores · con fecha de hoy, no del período</span></div>' +
      '<div class="sb-spikes">' +
        '<button class="sp red" data-go="suppliers-debt">' + spike(2, "red") + '<span class="sp-lbl"><small>Ya vencido</small><b>' + money(185000) + "</b><i>2 facturas</i></span></button>" +
        '<button class="sp" data-go="suppliers-debt">' + spike(2) + '<span class="sp-lbl"><small>Vence en 7 días</small><b>' + money(640000) + "</b><i>2 facturas</i></span></button>" +
        '<button class="sp" data-go="suppliers-debt">' + spike(6) + '<span class="sp-lbl"><small>Vence en 30 días</small><b>' + money(2055000) + "</b><i>6 facturas, con las de 7 días</i></span></button>" +
      "</div>" +
      '<div class="flip voucher-flip"><div class="flip-inner"><button class="face front voucher" data-flip title="Dar vuelta: de qué proveedor"><small>A favor con proveedores</small><b>' + money(48000) + '</b><span>No se resta de la deuda</span><span class="v-turn">' + icon("flip") + "De quién</span></button>" +
      '<div class="face back voucher back"><small>A favor, por proveedor</small><button class="link" data-go="suppliers-debt">Importadora Delta · ' + money(48000) + '</button><span class="muted small">Sobró de un pago del 2/12.</span><button class="btn ghost sm" data-unflip>' + icon("flip") + "Dar vuelta</button></div></div></div>";
    /* Lo comprado */
    var B = empty ? [] : F.split(BOUGHT, Math.round(3891000 * c.k / 1000) * 1000, 2).map(function (r) { return [r[0], Math.max(1, Math.round(r[1] * Math.max(c.k, .3))), r[2]]; });
    if (c.id === "today" && !empty) B = B.slice(0, 1);
    var tot = B.reduce(function (a, r) { return a + r[2]; }, 0), mx = B.length ? B[0][2] : 1;
    var bf = '<div class="bp-paper kraft"><div class="bp-h"><b class="hand">Lo que compraste</b><span>' + esc(c.label) + '</span></div><div class="bp-rows" data-brows>' +
      (B.length ? B.map(function (r, i) { return '<button class="crate-row" data-go="suppliers-debt" style="--d:' + i * 40 + 'ms"><span class="crate-lbl">' + esc(r[0]) + '</span><span class="cr-n">' + r[1] + (r[1] === 1 ? " compra" : " compras") + "</span><b>" + money(r[2]) + "</b>" + F.bar(r[2] / mx, "#8a5a2b") + "</button>"; }).join("") :
        '<div class="empty-hint"><span class="hand">No hubo compras en este período</span><span>La deuda y los vencimientos de arriba se ven igual.</span></div>') +
      "</div>" + (B.length ? '<div class="bp-tot"><span>Total comprado</span><b>' + money(tot) + "</b></div>" : "") + "</div>";
    var bc = F.flipCard({ cls: "bp-card", front: bf, backTitle: "Lo que compraste", file: "compras-por-proveedor.xlsx" });
    var bs = $("[data-bought]", main); bs.innerHTML = ""; bs.appendChild(bc);
    /* Los pagos */
    var P = empty ? [] : PAID.filter(function (p) { return c.id === "today" ? p[1] === 8 : c.id === "week" ? p[1] >= 7 : true; });
    var ptot = P.reduce(function (a, p) { return a + p[4]; }, 0);
    var pf = '<div class="bp-paper"><div class="bp-h"><b class="hand">Lo que pagaste</b><span>' + esc(c.label) + '</span></div><div class="bp-rows" data-prows>' +
      (P.length ? P.map(function (p, i) { return '<button class="receipt" data-go="suppliers-debt" style="--d:' + i * 40 + 'ms"><span class="rc-staple"></span><span class="rc-date">' + p[0] + '</span><span class="rc-who"><b>' + esc(p[2]) + "</b><small>" + esc(p[3]) + (p[5] ? " · " + esc(p[5]) : "") + "</small></span><b class=\"rc-amt\">" + money(p[4]) + "</b></button>"; }).join("") :
        '<div class="empty-hint"><span class="hand">No hubo pagos en este período</span><span>Los pagos se anotan en la ficha de cada proveedor.</span></div>') +
      (c.id === "year" || c.id === "range" ? '<div class="lg-end">y ' + (c.id === "year" ? 61 : 9) + " pagos más en la planilla</div>" : "") +
      "</div>" + (P.length ? '<div class="bp-tot"><span>Total pagado</span><b>' + money(c.id === "year" ? 39420000 : c.id === "range" ? 3980000 : ptot) + "</b></div>" : "") + "</div>";
    var pc = F.flipCard({ cls: "bp-card", front: pf, backTitle: "Lo que pagaste", file: "pagos-a-proveedores.xlsx" });
    var ps = $("[data-paid]", main); ps.innerHTML = ""; ps.appendChild(pc);
    V3.markList($("[data-brows]", main), ".crate-row"); V3.markList($("[data-prows]", main), ".receipt");
  }
})();
