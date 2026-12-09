/* Bloque F · La registradora: cerrar la caja, los cierres, el cierre y el ajuste (14 · pantallas 3 a 6).

   close-register       Cerrar la caja es girar la llave de la registradora: la chapa con la llave marca los pasos
                        (Contar, Comparar, El fondo, Tarjetas y QR, Guardar), como las posiciones de una registradora
                        de verdad. Lo esperado está en un sobre cerrado que se abre recién después de contar (a ciegas,
                        R4.2). Los billetes se apilan al sumarlos. El fondo se reparte entre el cajón y la bolsa del
                        banco con una palanca. Al guardar, la registradora imprime la cinta Z.
   register-closings    El cuaderno de caja: un renglón por cierre, escrito como lo anotaba el dueño. Quién cerró son
                        los gafetes; «con diferencia», el lápiz rojo.
   register-closing     La cinta Z del cierre, larga, con todo lo que pasó; al costado, WhatsApp, el posnet y el ajuste.
   register-adjustment  El ajuste: las dos teclas grandes de la sumadora, + y −, el motivo y el talón Z que corrige. */
(function () {
  "use strict";
  var V3 = window.V3, F = window.F3, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"], SCREEN = document.body.getAttribute("data-screen");
  var SEE = V3.can("Ver los cierres de caja"), ADJ = V3.can("Ajustar la caja");
  var EXPECTED = 131200, FUND = 20000, TOPE = 1000;
  var BILLS = [[20000, "#b3c7a2"], [10000, "#c9b0c9"], [2000, "#a9c6d6"], [1000, "#e3c08a"], [500, "#c7d3a0"], [200, "#d9b7a0"], [100, "#c8b8d8"], [50, "#e0d29a"], [20, "#e8b9a9"], [10, "#c4d4c0"]];
  var COINS = [10, 5, 2, 1];
  var INK = F.INK;

  /* ================================================================ Los cierres guardados (el cuaderno) */
  var CL = [
    { id: "z412", d: "Lunes 7/12", sd: "lun 7/12", t: "19:32", by: "Lucía Ferreyra", counted: 186400, expected: 186900, from: "sábado 5/12, 13:10", rec: [185900, 186400], note: "Se dio mal un vuelto a la tarde.", fund: 20000, posnet: true, rich: true },
    { id: "z411", d: "Sábado 5/12", sd: "sáb 5/12", t: "13:10", by: "Marcos Paz", counted: 242300, expected: 242300, from: "viernes 4/12, 19:40", rec: [242300], fund: 20000 },
    { id: "z410", d: "Viernes 4/12", sd: "vie 4/12", t: "19:40", by: "Ana Núñez", counted: 198000, expected: 196500, from: "jueves 3/12, 19:35", rec: [198000], fund: 20000, late: { amt: 1500, what: "Venta B 0003-00012390 en efectivo, hecha sin conexión a las 18:52 por Ana Núñez" } },
    { id: "z409", d: "Jueves 3/12", sd: "jue 3/12", t: "19:35", by: "Lucía Ferreyra", counted: 175200, expected: 175200, from: "miércoles 2/12, 19:30", rec: [175200], fund: 20000 },
    { id: "z408", d: "Miércoles 2/12", sd: "mié 2/12", t: "19:30", by: "Marcos Paz", counted: 160100, expected: 161300, from: "martes 1/12, 19:41", rec: [159100, 160100], fund: 20000, note: "No encuentro los $ 1.200.", adj: { sign: 1, amt: 1200, when: "jueves 3/12, 10:05", by: "Lucía Ferreyra", why: "El billete de $ 1.000 y dos de $ 100 estaban en el sobre de los cambios" } },
    { id: "z407", d: "Martes 1/12", sd: "mar 1/12", t: "19:41", by: "Lucía Ferreyra", counted: 151000, expected: 150800, from: "lunes 30/11, 19:33", rec: [151000], fund: 20000 },
    { id: "z406", d: "Lunes 30/11", sd: "lun 30/11", t: "19:33", by: "Ana Núñez", counted: 189500, expected: 189500, from: "sábado 28/11, 13:05", rec: [189500], fund: 20000 },
    { id: "z405", d: "Sábado 28/11", sd: "sáb 28/11", t: "13:05", by: "Marcos Paz", counted: 205400, expected: 205900, from: "viernes 27/11, 19:38", rec: [205400], fund: 20000 },
    { id: "z404", d: "Viernes 27/11", sd: "vie 27/11", t: "19:38", by: "Lucía Ferreyra", counted: 212300, expected: 212300, from: "jueves 26/11, 19:30", rec: [212300], fund: 20000 },
    { id: "z403", d: "Jueves 26/11", sd: "jue 26/11", t: "19:30", by: "Ana Núñez", counted: 166000, expected: 166000, from: "miércoles 25/11, 19:36", rec: [166000], fund: 20000 }
  ];
  var OLDER = [
    { id: "z402", d: "Miércoles 25/11", sd: "mié 25/11", t: "19:36", by: "Marcos Paz", counted: 171800, expected: 172100, from: "martes 24/11, 19:31", rec: [171800], fund: 20000 },
    { id: "z401", d: "Martes 24/11", sd: "mar 24/11", t: "19:31", by: "Lucía Ferreyra", counted: 158900, expected: 158900, from: "lunes 23/11, 19:35", rec: [158900], fund: 20000 },
    { id: "z400", d: "Lunes 23/11", sd: "lun 23/11", t: "19:35", by: "Ana Núñez", counted: 181200, expected: 180700, from: "sábado 21/11, 13:02", rec: [181200], fund: 20000 }
  ];
  function diff(c) { return c.counted - c.expected; }
  function diffTxt(d) { return d === 0 ? "Da justo" : d > 0 ? "Sobran " + money(d) : "Faltan " + money(-d); }
  function diffCls(d) { return d === 0 ? "ok" : Math.abs(d) > TOPE ? "big" : d > 0 ? "plus" : "minus"; }

  /* Los movimientos de un cierre, agrupados por tipo y con su total (R8.3) */
  function groups(c) {
    if (c.rich) return [
      ["Ventas en efectivo", 31, 248300, 1, [["10:02", "B 0003-00012380", 12400], ["11:15", "B 0003-00012383", 30500], ["…", "y 29 más", 205400]]],
      ["Cobros de cuenta corriente", 2, 40000, 1, [["12:30", "Ramón Quiroga", 15000], ["17:20", "Construcciones Medina", 25000]]],
      ["Ingresos", 1, 5000, 1, [["09:05", "Cambio que trajo Lucía del banco", 5000]]],
      ["Retiros", 1, 80000, -1, [["13:40", "Depósito en el banco", 80000]]],
      ["Gastos", 2, 9400, -1, [["10:40", "Limpieza · lavandina", 3200], ["16:05", "Comida · facturas para el mate", 6200]]],
      ["Pagos a proveedores", 1, 35000, -1, [["15:10", "Bulonera Centro", 35000]]],
      ["Reintegros", 1, 2000, -1, [["18:15", "Pincel cerda N.º 15", 2000]]],
      ["Saldo a favor devuelto", 0, 0, -1, []],
      ["Ajustes", 0, 0, 1, []]
    ];
    var sales = c.expected - c.fund - 20000 + 80000 + 6000;
    return [["Ventas en efectivo", Math.round(sales / 8200), sales, 1, []], ["Cobros de cuenta corriente", 1, 20000, 1, []], ["Ingresos", 0, 0, 1, []], ["Retiros", 1, 80000, -1, []], ["Gastos", 1, 6000, -1, []],
      ["Pagos a proveedores", 0, 0, -1, []], ["Reintegros", 0, 0, -1, []], ["Saldo a favor devuelto", 0, 0, -1, []], ["Ajustes", 0, 0, 1, []]];
  }

  /* ================================================================ El arte */
  function keyPlate(steps, at) {
    var n = steps.length, spread = n === 3 ? [-60, 0, 60] : [-80, -40, 0, 40, 80];
    var marks = steps.map(function (s, i) {
      var a = spread[i] * Math.PI / 180, x = Math.sin(a) * (PH ? 96 : 92), y = -Math.cos(a) * (PH ? 58 : 92);
      return '<button class="kp-stop' + (i === at ? " is-on" : "") + (i < at ? " is-done" : "") + '" data-step="' + i + '" style="--x:' + x.toFixed(1) + "px;--y:" + y.toFixed(1) + 'px"' + (i > at ? " disabled" : "") + '><span class="kp-n">' + (i + 1) + "</span><span class=\"kp-l\">" + s[1] + "</span></button>";
    }).join("");
    return '<div class="keyplate"><span class="kp-screw a"></span><span class="kp-screw b"></span><div class="kp-ring">' + marks + '<div class="kp-lock"><span class="kp-key" style="transform:rotate(' + spread[at] + 'deg)">' +
      F.svg("0 0 40 120", '<rect x="16" y="0" width="8" height="70" rx="2" fill="#d9b25a" stroke="' + INK + '" stroke-width="1.5"/><path d="M16 50h-5v5h5M16 60h-7v5h7" fill="#d9b25a" stroke="' + INK + '" stroke-width="1.2"/><circle cx="20" cy="92" r="18" fill="#c9a14a" stroke="' + INK + '" stroke-width="2"/><circle cx="20" cy="96" r="5" fill="#8d6a1f"/>') +
      "</span></div></div><span class=\"kp-ttl\">Cierre de caja</span></div>";
  }
  function envelope(open, txt) {
    return '<div class="f-env' + (open ? " is-open" : "") + '"><div class="env-back"></div>' +
      '<div class="env-slip"><span class="l">Debería haber</span><b>' + (open ? money(EXPECTED) : "$ ••••••") + '</b>' + (open ? '<button class="link" data-why>¿De dónde sale?</button>' : "") + "</div>" +
      '<div class="env-front"><span class="env-lbl">LO ESPERADO</span></div><div class="env-flap"><span class="env-seal">' + (open ? "" : esc(txt || "Se abre después de contar")) + "</span></div></div>";
  }
  function billArt(v, col, n) {
    var layers = ""; var k = Math.min(n || 0, 5);
    for (var j = k; j >= 1; j--) layers += '<span class="bl" style="--j:' + j + ";--bc:" + col + '"></span>';
    return '<span class="bill-art" style="--bc:' + col + '">' + layers + '<span class="bl top"><i>' + V3.num(v) + "</i><em></em></span></span>";
  }
  function coinArt(v) { return '<span class="coin-art' + (v >= 5 ? " gold" : "") + '"><i>' + v + "</i></span>"; }
  function posnetArt() {
    return F.svg("0 0 90 120", '<rect x="12" y="4" width="66" height="112" rx="12" fill="#2f363c" stroke="' + INK + '" stroke-width="2"/><rect x="20" y="14" width="50" height="30" rx="3" fill="#b9d9b0"/><path d="M26 24h20M26 32h30" stroke="#3a5a33" stroke-width="2.5"/>' +
      [0, 1, 2].map(function (r) { return [0, 1, 2].map(function (c) { return '<rect x="' + (22 + c * 16) + '" y="' + (54 + r * 14) + '" width="12" height="9" rx="2" fill="#6d757c"/>'; }).join(""); }).join("") +
      '<rect x="22" y="96" width="12" height="9" rx="2" fill="#c23b22"/><rect x="38" y="96" width="12" height="9" rx="2" fill="#e7a235"/><rect x="54" y="96" width="12" height="9" rx="2" fill="#3f9a4f"/><rect x="30" y="-6" width="30" height="12" fill="#fffbf2" stroke="' + INK + '" stroke-width="1"/>');
  }
  function bagArt() {
    return F.svg("0 0 140 120", '<path d="M14 30h112l-8 84H22z" fill="#d7c7a1" stroke="' + INK + '" stroke-width="2"/><rect x="10" y="20" width="120" height="14" rx="3" fill="#6d757c" stroke="' + INK + '" stroke-width="2"/><path d="M20 27h100" stroke="#c9ced2" stroke-width="2" stroke-dasharray="3 3"/><rect x="96" y="14" width="12" height="24" rx="3" fill="#c9a14a" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<rect x="40" y="56" width="60" height="28" rx="3" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.5"/><text x="70" y="75" text-anchor="middle" font-family="Ticket, monospace" font-weight="700" font-size="13" fill="' + INK + '">BANCO</text>', "bag-art");
  }
  function drawerTop() {
    return F.svg("0 0 140 120", '<rect x="6" y="22" width="128" height="92" rx="8" fill="#3a3f44" stroke="' + INK + '" stroke-width="2"/>' +
      [0, 1, 2, 3].map(function (i) { return '<rect x="' + (14 + i * 30) + '" y="32" width="24" height="44" rx="2" fill="#15181b"/><rect x="' + (17 + i * 30) + '" y="40" width="18" height="30" rx="2" fill="' + ["#b3c7a2", "#c9b0c9", "#a9c6d6", "#e3c08a"][i] + '"/>'; }).join("") +
      [0, 1, 2, 3].map(function (i) { return '<rect x="' + (14 + i * 30) + '" y="82" width="24" height="22" rx="8" fill="#15181b"/><circle cx="' + (26 + i * 30) + '" cy="93" r="6" fill="#c9a14a"/>'; }).join(""), "drawer-art");
  }
  function waPhone() {
    return F.svg("0 0 80 110", '<rect x="12" y="4" width="56" height="102" rx="9" fill="#2f363c" stroke="' + INK + '" stroke-width="2"/><rect x="17" y="14" width="46" height="80" rx="2" fill="#e8f5e1"/><path d="M22 26h30a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H32l-6 5v-5h-4a4 4 0 0 1-4-4V30a4 4 0 0 1 4-4z" fill="#dcf8c6" stroke="#25a35a" stroke-width="1.5"/><path d="M26 34h22M26 40h16" stroke="#3a5a33" stroke-width="2"/><circle cx="52" cy="78" r="10" fill="#25d366"/><path d="M48 78l3 3 5-6" stroke="#fff" stroke-width="2.5" fill="none"/>');
  }

  /* ================================================================ La cinta Z: el cierre (pantalla 5) */
  function zTape(c, opts) {
    opts = opts || {};
    var d = diff(c), gs = groups(c), late = c.late;
    var head = '<div class="z-head"><b>FERREBRESS</b><span>Av. 7 N.º 1234 · La Plata</span><span class="z-big">CIERRE DE CAJA · ' + c.id.toUpperCase().replace("Z", "Z-0") + "</span>" +
      "<span>" + esc(c.d) + "/2026 · " + c.t + "</span><span>Cerró " + esc(c.by) + "</span><span>Cubre desde el " + esc(c.from) + "</span></div>";
    var sec = [];
    if (opts.unsent) sec.push('<div class="z-sec"><div class="z-row"><span>CONTADO</span><b>' + money(c.counted) + '</b></div><div class="z-pending">' + icon("cloud") + "Sin mandar: lo esperado y la diferencia se ven cuando vuelva la conexión.</div></div>");
    else sec.push('<div class="z-sec"><div class="z-row"><span>CONTADO</span><b>' + money(c.counted) + '</b></div><button class="z-row z-tap" data-exp><span>ESPERADO</span><b>' + money(c.expected) + ' <small>¿de dónde sale?</small></b></button>' +
      '<div class="z-row z-diff ' + diffCls(d) + '"><span>DIFERENCIA</span><b>' + diffTxt(d) + "</b></div>" + (Math.abs(d) > TOPE ? '<div class="z-note red">Pasa el tope de ' + money(TOPE) + ": quedó para revisar.</div>" : "") +
      (c.note ? '<div class="z-note">Nota: «' + esc(c.note) + "»</div>" : "") +
      '<div class="z-note">' + (c.rec.length > 1 ? "Se contó " + c.rec.length + " veces: " + c.rec.map(function (r, i) { return (i + 1) + ".ª " + money(r); }).join(" · ") : "Se contó una vez.") + "</div></div>");
    sec.push('<div class="z-sec"><div class="z-row"><span>QUEDÓ EN EL CAJÓN</span><b>' + money(c.fund) + '</b></div><div class="z-row"><span>SE SACÓ</span><b>' + money(c.counted - c.fund) + '</b></div><div class="z-note">Lo que se sacó es parte del cierre: no es un retiro.</div></div>');
    if (!opts.unsent) sec.push('<div class="z-sec"><div class="z-ttl">Movimientos</div>' + gs.map(function (g, i) {
      return '<details class="z-grp' + (g[1] ? "" : " zero") + '"><summary><span>' + g[0] + (g[1] ? " (" + g[1] + ")" : "") + "</span><b>" + (g[2] ? (g[3] > 0 ? "+ " : "− ") + money(g[2]) : "—") + "</b></summary>" +
        (g[4].length ? g[4].map(function (x) { return '<div class="z-sub"><span>' + x[0] + " · " + esc(x[1]) + "</span><span>" + money(x[2]) + "</span></div>"; }).join("") + (g[0] === "Ventas en efectivo" ? '<button class="link small" data-go="today-sales">Ver las ventas</button>' : "") : '<div class="z-sub"><span>Sin movimientos de este tipo</span></div>') + "</details>";
    }).join("") + (c.rich ? '<div class="z-void">ANULADO · Gasto de $ 6.000 · Fletes · «Lo pagó el proveedor». No cuenta.</div>' : "") + "</div>");
    if (!opts.unsent) sec.push('<div class="z-sec"><div class="z-ttl">Tarjetas, QR y cuentas</div>' +
      [["debit", "Débito", 12, 158000], ["credit", "Crédito 1 cuota", 4, 96000], ["credit", "Crédito 3 cuotas", 2, 64000], ["transfer", "Transferencia o QR · ventas", 9, 352000], ["transfer", "Transferencia o QR · cobros", 1, 28000], ["account", "Vendido en cuenta corriente", 3, 87000], ["credit-bal", "Pagado con saldo a favor", 1, 3500]].map(function (e) {
        return '<div class="z-row"><span><i class="z-dot" style="background:var(--pay-' + e[0] + ')"></i>' + e[1] + " (" + e[2] + ")</span><b>" + money(e[3]) + "</b></div>"; }).join("") +
      '<div class="z-ttl sm">Por persona</div><div class="z-people">' + [["Lucía", "Efectivo $ 140.300 · Débito $ 96.000 · Transf. $ 210.000"], ["Marcos", "Efectivo $ 98.000 · Débito $ 62.000 · Crédito $ 160.000"], ["Ana", "Efectivo $ 50.000 · Transf. $ 170.000"]].map(function (p) {
        return "<div><b>" + p[0] + "</b><span>" + p[1] + "</span></div>"; }).join("") + "</div></div>");
    if (!opts.unsent) sec.push('<div class="z-sec"><div class="z-ttl">Posnet y banco</div>' + (c.posnet || opts.posnet ?
      '<div class="z-row"><span>Cierre del posnet</span><b>' + money(318000) + '</b></div><div class="z-row ok"><span>Débito + Crédito</span><b>' + money(318000) + ' ✓</b></div><div class="z-row"><span>Entró por transferencia o QR</span><b>' + money(380000) + '</b></div><div class="z-row ok"><span>Según la caja</span><b>' + money(380000) + " ✓</b></div>" :
      '<div class="z-note">Sin comparar.</div>') + "</div>");
    if (!opts.unsent) sec.push('<div class="z-sec"><div class="z-ttl">Reintegros con tarjeta sin hacer</div><div class="z-row"><span>Débito · venta B 0003-00012371 · ' + (c.rich ? "pendiente" : "hecho") + "</span><b>" + money(3500) + "</b></div></div>");
    if (late) sec.push('<div class="z-sec z-late"><div class="z-ttl">Llegó después del cierre</div><div class="z-note">' + esc(late.what) + '</div><div class="z-row"><span>Efectivo que llegó</span><b>+ ' + money(late.amt) + '</b></div><div class="z-row"><span>Con eso, la diferencia queda</span><b>' + diffTxt(c.counted - c.expected - late.amt) + "</b></div></div>");
    if (c.adj) sec.push('<div class="z-sec z-adj"><div class="z-ttl">Lo corrige un ajuste</div><div class="z-row"><span>Ajuste de caja · ' + esc(c.adj.when) + "</span><b>" + (c.adj.sign > 0 ? "+ " : "− ") + money(c.adj.amt) + '</b></div><div class="z-note">' + esc(c.adj.by) + ": «" + esc(c.adj.why) + "»</div></div>");
    return '<div class="ztape' + (opts.fresh ? " printing" : "") + '">' + head + sec.join("") + '<div class="z-foot">*** FIN DEL CIERRE ***</div></div>';
  }
  function expectedSheet(c) {
    var gs = groups(c);
    F.explain("¿De dónde sale lo esperado?", [["Lo que quedó en el cajón al cerrar antes", money(c.fund)]].concat(gs.map(function (g) { return { 0: g[0], 1: (g[3] > 0 ? "+ " : "− ") + money(g[2]), zero: !g[2] }; })).concat([{ 0: "Debería haber", 1: money(c.expected), total: true }]),
      "Lo anulado no cuenta. Lo cobrado con tarjeta, transferencia o QR no está en el cajón.");
  }
  function openClosing(c, opts) {
    opts = opts || {};
    var side = '<div class="z-side">' +
      '<div class="z-obj wa">' + waPhone() + '<div><b>El resumen del cierre</b><small>Va lo contado, la diferencia y el enlace al PDF. Elegís a quién en WhatsApp.</small></div></div>' +
      (!opts.unsent && !(c.posnet || opts.posnet) && SEE ? '<button class="z-obj btnlike" data-posnet data-key="P">' + posnetArt() + "<div><b>Comparar con el posnet</b><small>Tipeá el cierre del posnet y lo que entró por transferencia o QR</small></div></button>" : "") +
      (ADJ && !opts.unsent ? '<button class="z-obj btnlike" data-adj data-key="J" data-needs-net>' + F.svg("0 0 80 70", '<rect x="4" y="10" width="72" height="54" rx="8" fill="#5f6b73" stroke="' + INK + '" stroke-width="2"/><rect x="12" y="18" width="26" height="20" rx="4" fill="#e9eef1" stroke="' + INK + '" stroke-width="1.5"/><text x="25" y="34" text-anchor="middle" font-size="18" font-weight="700" fill="' + INK + '">+</text><rect x="42" y="18" width="26" height="20" rx="4" fill="#e9eef1" stroke="' + INK + '" stroke-width="1.5"/><text x="55" y="34" text-anchor="middle" font-size="18" font-weight="700" fill="' + INK + '">−</text><rect x="20" y="0" width="40" height="14" fill="#fffbf2" stroke="' + INK + '" stroke-width="1"/>') +
        "<div><b>Ajuste de caja</b><small>Corrige este cierre en la caja abierta. El cierre no cambia.</small></div></button>" : "") +
      (opts.fresh ? '<button class="btn" data-go="cash-register">' + icon("back") + "Volver a la caja</button>" : "") + "</div>";
    var s = V3.sheet({ title: opts.fresh ? "La caja quedó cerrada" : "El cierre del " + c.d.toLowerCase(), width: 880, cls: "z-sheet", icon: '<span class="z-ico">' + icon("print") + "</span>",
      body: '<div class="z-wrap"><div class="z-paper">' + zTape(c, opts) + "</div>" + side + "</div>",
      foot: '<button class="btn main" data-wa data-key="W">' + F.whatsapp() + "Enviar por WhatsApp</button>" });
    var ex = $("[data-exp]", s.el); if (ex) ex.onclick = function () { expectedSheet(c); };
    $("[data-wa]", s.el).onclick = function () { V3.note("Se abre WhatsApp con: «Cierre de caja del " + c.d.toLowerCase() + ": contado " + money(c.counted) + (opts.unsent ? "" : ", " + diffTxt(diff(c)).toLowerCase()) + ". El resumen: ferrebress.app/c/" + c.id + "»."); };
    var pb = $("[data-posnet]", s.el); if (pb) pb.onclick = function () { posnetSheet(function () { s.close(); c.posnet = true; openClosing(c, opts); V3.done("Comparación anotada: coincide."); }); };
    var ab = $("[data-adj]", s.el); if (ab) ab.onclick = function () { adjustSheet(c); };
    return s;
  }
  function posnetSheet(ok) {
    var s = V3.sheet({ title: "Comparar con el posnet", width: 520, icon: icon("card"),
      body: '<p class="muted">Tipeá el total del cierre del posnet y lo que entró por transferencia o QR. Es opcional.</p>' + posnetFields(318000, 380000),
      foot: '<button class="btn" data-x>Ahora no</button><button class="btn main" data-ok>' + icon("check") + "Anotar la comparación</button>" });
    wirePosnet(s.el, 318000, 380000);
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function () { s.close(); ok(); };
  }
  function posnetFields(cards, tr) {
    return '<div class="posnet-row"><div class="pn-dev">' + posnetArt() + '</div><div class="pn-fields"><label class="pn-f"><span>Cierre del posnet</span><span class="field"><b>$</b><input data-pn="a" inputmode="numeric" placeholder="0"></span><small class="pn-r" data-pr="a">Se compara con Débito + Crédito</small></label>' +
      '<label class="pn-f"><span>Entró por transferencia o QR</span><span class="field"><b>$</b><input data-pn="b" inputmode="numeric" placeholder="0"></span><small class="pn-r" data-pr="b">Se compara con Transferencia o QR</small></label></div></div>';
  }
  function wirePosnet(root, cards, tr) {
    $$("[data-pn]", root).forEach(function (inp) {
      inp.addEventListener("input", function () {
        var dgt = inp.value.replace(/\D/g, ""); inp.value = dgt ? V3.num(+dgt) : "";
        var k = inp.getAttribute("data-pn"), want = k === "a" ? cards : tr, v = +dgt, r = $('[data-pr="' + k + '"]', root);
        if (!dgt) { r.className = "pn-r"; r.textContent = k === "a" ? "Se compara con Débito + Crédito" : "Se compara con Transferencia o QR"; return; }
        var d = v - want;
        r.className = "pn-r " + (d === 0 ? "ok" : Math.abs(d) > TOPE ? "bad" : "warn");
        r.innerHTML = d === 0 ? icon("check") + "Coincide" : (d > 0 ? "Hay " + money(d) + " más" : "Faltan " + money(-d)) + (Math.abs(d) > TOPE ? ": pasa el tope, queda para revisar" : "");
      });
    });
  }

  /* ================================================================ El ajuste (pantalla 6) */
  function adjustForm(c, inSheet) {
    var stubs = (c && inSheet ? [c] : CL.slice(0, 5)).map(function (x) { var d = diff(x); return '<button class="zstub' + (c && c.id === x.id ? " is-on" : "") + '" data-z="' + x.id + '"><span>' + x.sd + " · " + x.t + "</span><b class=\"" + diffCls(d) + "\">" + diffTxt(d) + "</b><small>" + esc(x.by.split(" ")[0]) + "</small></button>"; }).join("");
    return '<div class="adj">' +
      '<div class="adj-machine"><div class="adj-keys"><button class="adj-key plus" data-sign="1" aria-pressed="false"><b>+</b><span>Suma</span><small>Había más de lo contado</small></button><button class="adj-key minus" data-sign="-1" aria-pressed="false"><b>−</b><span>Resta</span><small>Había menos</small></button></div>' +
      '<div class="amount-pad"><span class="cur" data-sg>$</span><input data-amt inputmode="numeric" placeholder="0"' + (PH ? "" : " data-autofocus") + ' autocomplete="off"></div><div class="err-note" data-e="amt" hidden></div><div class="err-note" data-e="sign" hidden></div></div>' +
      '<label class="field adj-why"><input data-why placeholder="¿Por qué? (por ejemplo: el billete estaba en el sobre de los cambios)"></label><div class="err-note" data-e="why" hidden></div>' +
      '<div class="adj-ttl">Corrige el cierre</div><div class="zstub-row' + (c && inSheet ? " one" : "") + '">' + stubs + "</div>" + '<div class="err-note" data-e="z" hidden></div>' +
      '<p class="muted small">Queda entre los movimientos de la caja abierta, y el cierre corregido muestra «con ajuste».</p></div>';
  }
  function wireAdjust(root, c, done) {
    var st = { sign: null, z: c ? c.id : null };
    var amt = $("[data-amt]", root);
    amt.addEventListener("input", function () { var d = amt.value.replace(/\D/g, ""); amt.value = d ? V3.num(+d) : ""; err("amt"); label(); });
    $$("[data-sign]", root).forEach(function (b) { b.onclick = function () { st.sign = +b.getAttribute("data-sign"); $$("[data-sign]", root).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); $("[data-sg]", root).textContent = (st.sign > 0 ? "+ $" : "− $"); err("sign"); label(); }; });
    $$("[data-z]", root).forEach(function (b) { b.onclick = function () { st.z = b.getAttribute("data-z"); $$("[data-z]", root).forEach(function (x) { x.classList.toggle("is-on", x === b); }); err("z"); }; });
    function err(k, m) { var e = $('[data-e="' + k + '"]', root); if (!e) return; e.hidden = !m; e.innerHTML = m ? icon("warning") + m : ""; }
    function label() { var b = $("[data-save]", root.closest(".sheet") || document); if (!b) return; var v = +amt.value.replace(/\D/g, ""); b.querySelector("span").textContent = v && st.sign ? "Anotar " + (st.sign > 0 ? "+ " : "− ") + money(v) : "Anotar el ajuste"; }
    function save() {
      var v = +amt.value.replace(/\D/g, ""), why = $("[data-why]", root).value.trim(), bad = false;
      if (!st.sign) { err("sign", "Elegí si suma o resta."); bad = true; }
      if (!v) { err("amt", "Poné el importe."); bad = true; }
      if (!why) { err("why", "Escribí el motivo: es obligatorio."); bad = true; }
      if (!st.z) { err("z", "Elegí qué cierre corrige."); bad = true; }
      if (bad) { root.classList.remove("anim-wobble"); void root.offsetWidth; root.classList.add("anim-wobble"); return; }
      var z = CL.filter(function (x) { return x.id === st.z; })[0];
      done(z, st.sign, v, why);
    }
    root.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") save(); });
    return save;
  }
  function adjustSheet(c) {
    var s = V3.sheet({ title: "Ajuste de caja", width: 600, cls: "adj-sheet", icon: icon("scale"), body: adjustForm(c, true),
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn main" data-save data-needs-net>' + icon("check") + "<span>Anotar el ajuste</span></button>" });
    var save = wireAdjust(s.body, c, function (z, sign, v, why) {
      s.close(); z.adj = { sign: sign, amt: v, when: "hoy 12:04", by: V3.me().name, why: why }; z.fresh = true;
      if (SCREEN === "register-closings") drawBook();
      V3.done("Ajuste de " + (sign > 0 ? "+ " : "− ") + money(v) + " anotado en la caja abierta. El cierre del " + z.d.toLowerCase() + " queda «con ajuste».", function () { z.adj = null; if (SCREEN === "register-closings") drawBook(); });
    });
    $("[data-save]", s.el).onclick = save; $("[data-x]", s.el).onclick = function () { s.close(); };
  }

  /* ================================================================ close-register: girar la llave */
  function closeRegister(m) {
    m.classList.add("cr-screen");
    var OFF = !V3.online();
    var STEPS = OFF ? [["count", "Contar"], ["fund", "El fondo"], ["save", "Guardar"]] : [["count", "Contar"], ["diff", "Comparar"], ["fund", "El fondo"], ["elec", "Tarjetas y QR"], ["save", "Guardar"]];
    var st = { at: 0, counts: {}, total: 0, typed: false, recounts: [], keep: FUND, note: "", moreOpen: false, pn: {} };
    if (C === "diff" || C === "fund" || C === "elec" || C === "save" || C === "big" || C === "other" || C === "saved") {
      st.counts = C === "big" ? { 20000: 3, 10000: 5, 2000: 8, 1000: 6, 500: 4, 200: 4, 100: 3 } : { 20000: 3, 10000: 5, 2000: 7, 1000: 4, 500: 4, 200: 2, 100: 3 };
      st.total = sumCounts(); st.recounts = C === "diff" ? [129700, st.total] : [st.total];
      st.at = { diff: 1, big: 1, fund: 2, elec: 3, save: 4, other: 4, saved: 4 }[C];
      if (OFF) st.at = Math.min(st.at, 2);
    }
    m.innerHTML = '<aside class="cr-left"></aside><section class="cr-stage"></section><aside class="cr-right"></aside>';
    var L = $(".cr-left", m), S = $(".cr-stage", m), Rt = $(".cr-right", m);
    function sumCounts() { var t = 0; BILLS.forEach(function (b) { t += (st.counts[b[0]] || 0) * b[0]; }); COINS.forEach(function (v) { t += (st.counts["c" + v] || 0) * v; }); return t; }
    function step() { return STEPS[st.at][0]; }
    function d() { return st.total - EXPECTED; }
    function drawSide() {
      L.innerHTML = keyPlate(STEPS, st.at) + '<button class="btn ghost sm cr-exit" data-exit>' + icon("door") + "Salir sin cerrar</button>" + (PH ? "" : '<p class="cr-keys"><b>Enter</b> sigue · <b>Esc</b> vuelve</p>');
      $$("[data-step]", L).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-step"); if (i < st.at) go(i); }; });
      $("[data-exit]", L).onclick = exit;
      var opened = !OFF && st.at > 0;
      Rt.innerHTML = envelope(opened, OFF ? "Sin conexión: se abre cuando vuelva" : null) +
        (st.recounts.length > 1 && !OFF ? '<div class="recounts"><div class="rc-ttl">Contaste ' + st.recounts.length + " veces</div>" + st.recounts.map(function (r, i) { var dd = r - EXPECTED; return '<div class="rc' + (i === st.recounts.length - 1 ? " last" : "") + '"><span>' + (i + 1) + ".ª</span><b>" + money(r) + '</b><small class="' + diffCls(dd) + '">' + diffTxt(dd) + "</small></div>"; }).join("") + '<small class="muted">Vale la última.</small></div>' : "") +
        (opened ? "" : '<p class="env-why">' + (OFF ? "Lo esperado depende de lo que cobraron los demás: se calcula cuando vuelva la conexión." : "Se cuenta a ciegas: así la cuenta no se acomoda al número.") + "</p>");
      var w = $("[data-why]", Rt); if (w) w.onclick = function () { expectedSheet({ fund: FUND, expected: EXPECTED, rich: false, counted: st.total }); };
    }
    function expectedSheet(c) {
      F.explain("¿De dónde sale lo esperado?", [["Lo que quedó en el cajón el lunes 7", money(FUND)], ["Ventas en efectivo (4)", "+ " + money(145900)], ["Cobros de cuenta corriente", "+ " + money(25000)], ["Ingresos", "+ " + money(10000)],
        ["Retiros", "− " + money(50000)], ["Gastos", "− " + money(3200)], ["Pagos a proveedores", "− " + money(12000)], ["Reintegros", "− " + money(4500)], { 0: "Debería haber", 1: money(EXPECTED), total: true }],
        "El gasto anulado de $ 6.000 no cuenta. Lo cobrado con tarjeta, transferencia o QR no está en el cajón.");
    }
    function go(i) { st.at = Math.max(0, Math.min(STEPS.length - 1, i)); draw(true); }
    function next() {
      var k = step();
      if (k === "count") {
        if (!st.total) { err("cnt", "Poné cuánto contaste, o sumalo con los billetes."); return; }
        if (st.recountMode || !st.recounts.length) st.recounts.push(st.total); else st.recounts[st.recounts.length - 1] = st.total;
        st.recountMode = false;
      }
      if (k === "fund") { var keep = st.keep; if (keep > st.total) { err("keep", "No podés dejar más de lo que contaste (" + money(st.total) + ")."); return; } }
      if (k === "save") return save();
      go(st.at + 1);
    }
    function back() { if (st.at === 0) exit(); else go(st.at - 1); }
    function exit() { V3.go("cash-register"); }
    function err(id, msg) { var e = $('[data-e="' + id + '"]', S); if (!e) return; e.hidden = !msg; e.innerHTML = msg ? icon("warning") + msg : ""; if (msg) { S.classList.remove("anim-wobble"); void S.offsetWidth; S.classList.add("anim-wobble"); } }

    function draw(anim) {
      drawSide();
      var k = step(), html = "";
      var foot = function (mainLabel, extra) {
        if (PH) return (extra ? '<div class="ph-extra">' + extra + "</div>" : "") + '<div class="cr-foot">' + (st.at ? '<button class="btn icon" data-back title="Volver">' + icon("back") + "</button>" : "") + '<button class="btn main lg" data-next>' + mainLabel + "</button></div>";
        return '<div class="cr-foot">' + (st.at ? '<button class="btn" data-back>' + icon("back") + "Volver</button>" : "") + (extra || "") + '<button class="btn main lg" data-next>' + mainLabel + "</button></div>"; };
      if (k === "count") {
        var showBills = PH ? BILLS.slice(0, 5) : BILLS;
        html = '<h2 class="cr-h hand">' + (st.recountMode ? "Contá de nuevo" : "Contá la plata del cajón") + "</h2>" +
          '<div class="cr-total"><span class="l">LO CONTADO</span><div class="amount-pad"><span class="cur">$</span><input data-cnt inputmode="numeric" placeholder="0" autocomplete="off"' + (PH ? "" : " data-autofocus") + ' value="' + (st.total ? V3.num(st.total) : "") + '"></div><small class="cr-from" data-from>' + (st.typed ? "Tipeado a mano" : sumCounts() ? "Sumado con los billetes" : "Tipeá el total o sumalo abajo") + "</small></div>" +
          '<div class="err-note" data-e="cnt" hidden></div>' +
          '<div class="cr-help-ttl">' + icon("hand") + (PH ? "¿Te ayudo a sumar?" : "¿Te ayudo a sumar? Tocá un billete para sumar uno, o escribí cuántos hay") + "</div>" +
          '<div class="bills' + (PH ? " ph" : "") + '">' + showBills.map(billTile).join("") + "</div>" +
          (PH ? '<button class="more-bills' + (st.moreOpen ? " open" : "") + '" data-more><span class="pull"></span><span>Más billetes y monedas</span><b data-moresum></b>' + icon("chevR") + '</button><div class="bills ph more" data-moreb' + (st.moreOpen ? "" : " hidden") + ">" + BILLS.slice(5).map(billTile).join("") + COINS.map(coinTile).join("") + "</div>"
            : '<div class="coins">' + COINS.map(coinTile).join("") + "</div>") +
          foot(icon("check") + "Ya conté");
      } else if (k === "diff") {
        var dd = d();
        html = '<h2 class="cr-h hand">Se abrió el sobre</h2><div class="cmp-two"><div class="ct"><span>Contaste</span><b>' + money(st.total) + '</b></div><div class="ct vs">contra</div><div class="ct"><span>Debería haber</span><b>' + money(EXPECTED) + "</b></div></div>" +
          '<div class="big-stamp ' + diffCls(dd) + (anim ? " hit" : "") + '">' + diffTxt(dd).toUpperCase() + "</div>" +
          (Math.abs(dd) > TOPE ? '<div class="alert amber">' + icon("warning") + "<span>Pasa el tope de " + money(TOPE) + ": se guarda igual y queda para revisar en Administración.</span></div>" : "") +
          '<label class="postit"><span>Nota (si querés)</span><textarea data-note rows="2" placeholder="Por ejemplo: se dio mal un vuelto">' + esc(st.note) + "</textarea></label>" +
          foot("Seguir" + icon("next"), dd !== 0 ? '<button class="btn" data-recount data-key="V">' + icon("refresh") + "Volver a contar</button>" : "");
      } else if (k === "fund") {
        var keep = Math.min(st.keep, st.total);
        if (st.total < FUND && st.keep === FUND) keep = st.keep = st.total;
        html = '<h2 class="cr-h hand">¿Cuánto queda en el cajón?</h2><p class="muted cr-sub">Lo que queda es el cambio para la caja siguiente. El resto va a la bolsa.</p>' +
          '<div class="fund"><div class="fund-side"><span class="fs-art">' + drawerTop() + '</span><span class="fs-l">Queda en el cajón</span><span class="field fund-in"><b>$</b><input data-keep inputmode="numeric" value="' + V3.num(keep) + '"></span><small class="muted">El fondo de Administración: ' + money(FUND) + "</small></div>" +
          '<div class="lever"><input type="range" data-lever min="0" max="' + st.total + '" step="100" value="' + keep + '" aria-label="Repartir entre el cajón y la bolsa"><span class="lv-hint">' + icon("hand") + "Corré la palanca</span></div>" +
          '<div class="fund-side"><span class="fs-art">' + bagArt() + '</span><span class="fs-l">Se saca</span><b class="fund-out" data-out>' + money(st.total - keep) + '</b><small class="muted">No es un retiro: no pide motivo.</small></div></div>' +
          '<div class="err-note" data-e="keep" hidden></div>' + foot("Seguir" + icon("next"));
      } else if (k === "elec") {
        html = '<h2 class="cr-h hand">Lo que no es efectivo</h2>' +
          '<div class="slip-row f-slips">' + [["debit", "Débito", 2, 22000], ["credit", "Crédito 1 cuota", 1, 38000], ["credit", "Crédito 3 cuotas", 1, 64000], ["transfer", "Transferencia o QR", 1, 214000], ["account", "Vendido en cta. cte.", 1, 62000], ["credit-bal", "Pagado con saldo a favor", 0, 0]].map(function (e) {
            return '<div class="slip" style="--pc:var(--pay-' + e[0] + ')"><span class="slip-top"></span><span class="sname">' + e[1] + "</span><b>" + money(e[3]) + "</b><small>" + (e[2] ? e[2] + (e[2] === 1 ? " operación" : " operaciones") : "ninguna") + "</small></div>"; }).join("") + "</div>" +
          '<details class="people-pay"><summary>' + icon("people") + "Lo cobrado por cada persona</summary>" + [["Lucía", "Efectivo $ 110.000 · Crédito $ 38.000 · Transf. o QR $ 214.000"], ["Marcos", "Efectivo $ 48.500 · Débito $ 15.000 · Crédito $ 64.000 · Cta. cte. $ 62.000"], ["Ana", "Efectivo $ 12.400 · Débito $ 7.000"]].map(function (p) { return "<div><b>" + p[0] + "</b><span>" + p[1] + "</span></div>"; }).join("") + "</details>" +
          '<div class="pn-box"><div class="pn-ttl">Comparar con el posnet y el banco <small>(si querés)</small></div>' + posnetFields(124000, 214000) + "</div>" +
          '<div class="refunds"><div class="pn-ttl">Reintegros con tarjeta sin hacer</div>' +
          '<label class="f-tick"><input type="checkbox" data-tick><span class="box"></span><span>Débito · ' + money(3500) + " · venta B 0003-00012371 del sábado 5</span></label>" +
          '<label class="f-tick"><input type="checkbox" data-tick><span class="box"></span><span>Transferencia · ' + money(12000) + " · pago anulado de Taller Los Hornos</span></label>" +
          '<small class="muted">Los que no tildes pasan a la caja siguiente.</small></div>' + foot("Seguir" + icon("next"));
      } else {
        var dd2 = d();
        html = '<h2 class="cr-h hand">Girá la llave</h2><div class="recap ticket"><div class="rr"><span>Contado</span><b>' + money(st.total) + "</b></div>" +
          (OFF ? '<div class="rr muted"><span>Lo esperado y la diferencia</span><b>al volver la conexión</b></div>' : '<div class="rr"><span>Diferencia</span><b class="' + diffCls(dd2) + '">' + diffTxt(dd2) + "</b></div>") +
          '<div class="rr"><span>Queda en el cajón</span><b>' + money(Math.min(st.keep, st.total)) + '</b></div><div class="rr"><span>Se saca</span><b>' + money(st.total - Math.min(st.keep, st.total)) + "</b></div>" +
          (OFF ? "" : '<div class="rr"><span>Posnet y banco</span><b>' + (st.pn.a || st.pn.b ? "comparado" : "sin comparar") + "</b></div>") + "</div>" +
          (OFF ? '<div class="alert amber">' + icon("cloud") + "<span>Sin conexión: el cierre queda «Sin mandar» y sale solo cuando vuelva. Lo esperado y la diferencia se ven recién entonces.</span></div>" : "") +
          '<div class="cr-foot">' + (PH ? '<button class="btn icon" data-back title="Volver">' + icon("back") + "</button>" : '<button class="btn" data-back>' + icon("back") + "Volver</button>") + '<button class="btn main lg turn-key" data-next data-key="G">' + F.svg("0 0 64 30", '<circle cx="13" cy="15" r="10" fill="#c9a14a" stroke="#fff" stroke-width="2"/><circle cx="13" cy="15" r="4" fill="#1d4f91"/><path d="M23 13h36v4h-4v6h-4v-6h-4v4h-4v-4h-20z" fill="#c9a14a" stroke="#fff" stroke-width="1.5"/>') + "<span>Guardar el cierre</span></button></div>";
      }
      if (PH && k !== "count" || PH && st.at === 0) {
        var opened = !OFF && st.at > 0;
        html = '<div class="ph-env">' + F.svg("0 0 60 42", '<rect x="2" y="6" width="56" height="34" rx="3" fill="#d4a86e" stroke="' + INK + '" stroke-width="1.5"/><path d="M2 8l28 ' + (opened ? "-6" : "18") + ' 28 ' + (opened ? "6" : "-18") + '" fill="' + (opened ? "#e3b984" : "#cf9f62") + '" stroke="' + INK + '" stroke-width="1.5"/>' + (opened ? "" : '<rect x="22" y="20" width="16" height="8" rx="2" fill="#c23b22"/>')) +
          (OFF ? "<span>Lo esperado se calcula cuando vuelva la conexión.</span>" : opened ? '<span>Debería haber <b>' + money(EXPECTED) + '</b> <button class="link" data-why>¿De dónde sale?</button></span>' : "<span>Lo esperado está en el sobre: se abre después de contar.</span>") + "</div>" +
          (k === "diff" && st.recounts.length > 1 ? '<div class="ph-rec">Contaste ' + st.recounts.length + " veces: " + st.recounts.map(function (r) { return money(r); }).join(" · ") + " (vale la última)</div>" : "") + html;
      }
      S.innerHTML = '<div class="cr-card' + (anim ? " anim-rise" : "") + '">' + html + "</div>";
      var pw = $("[data-why]", S); if (pw) pw.onclick = function () { expectedSheet(); };
      wire(k);
    }
    function billTile(b) {
      var n = st.counts[b[0]] || 0;
      return '<div class="bt"><button class="bt-bill" data-add="' + b[0] + '" title="Sumar un billete de ' + money(b[0]) + '">' + billArt(b[0], b[1], n) + "</button>" +
        '<div class="bt-ctl">' + (PH ? '<button class="bt-pm" data-sub="' + b[0] + '" aria-label="Uno menos">−</button>' : "") + '<input class="bt-n" data-n="' + b[0] + '" inputmode="numeric" value="' + (n || "") + '" placeholder="0" aria-label="Billetes de ' + money(b[0]) + '">' + (PH ? '<button class="bt-pm" data-add="' + b[0] + '" aria-label="Uno más">+</button>' : "") + "</div>" +
        (PH ? '<span class="bt-v">' + money(b[0]) + '</span><span class="bt-s" data-s="' + b[0] + '">' + (n ? "= " + money(n * b[0]) : "") + "</span>" : '<span class="bt-s" data-s="' + b[0] + '">' + (n ? money(n * b[0]) : "&nbsp;") + "</span>") + "</div>";
    }
    function coinTile(v) {
      var k = "c" + v, n = st.counts[k] || 0;
      return '<div class="bt coinbt"><button class="bt-bill" data-add="' + k + '" title="Sumar una moneda de $ ' + v + '">' + coinArt(v) + '</button><div class="bt-ctl">' + (PH ? '<button class="bt-pm" data-sub="' + k + '">−</button>' : "") + '<input class="bt-n" data-n="' + k + '" inputmode="numeric" value="' + (n || "") + '" placeholder="0" aria-label="Monedas de $ ' + v + '">' + (PH ? '<button class="bt-pm" data-add="' + k + '">+</button>' : "") + "</div>" +
        (PH ? '<span class="bt-v">Moneda de $ ' + v + '</span><span class="bt-s" data-s="' + k + '">' + (n ? "= " + money(n * v) : "") + "</span>" : '<span class="bt-s" data-s="' + k + '">' + (n ? money(n * v) : "&nbsp;") + "</span>") + "</div>";
    }
    function valOf(k) { return String(k).charAt(0) === "c" ? +String(k).slice(1) : +k; }
    function refreshCount(k) {
      st.total = sumCounts(); st.typed = false;
      var inp = $("[data-cnt]", S); inp.value = st.total ? V3.num(st.total) : "";
      $("[data-from]", S).textContent = st.total ? "Sumado con los billetes" : "Tipeá el total o sumalo abajo";
      if (k != null) {
        var n = st.counts[k] || 0, sEl = $('[data-s="' + k + '"]', S); if (sEl) sEl.innerHTML = n ? (PH ? "= " : "") + money(n * valOf(k)) : (PH ? "" : "&nbsp;");
        var ni = $('[data-n="' + k + '"]', S); if (ni && document.activeElement !== ni) ni.value = n || "";
        var tile = ni && ni.closest(".bt"); if (tile && String(k).charAt(0) !== "c") { var b = BILLS.filter(function (x) { return String(x[0]) === String(k); })[0]; $(".bt-bill", tile).innerHTML = billArt(b[0], b[1], n); }
        if (tile) { tile.classList.remove("bump"); void tile.offsetWidth; tile.classList.add("bump"); }
      }
      moreSum(); err("cnt");
    }
    function moreSum() { var ms = $("[data-moresum]", S); if (!ms) return; var t = 0; BILLS.slice(5).forEach(function (b) { t += (st.counts[b[0]] || 0) * b[0]; }); COINS.forEach(function (v) { t += (st.counts["c" + v] || 0) * v; }); ms.textContent = t ? money(t) : ""; }
    function wire(k) {
      var bk = $("[data-back]", S); if (bk) bk.onclick = back;
      $("[data-next]", S).onclick = next;
      if (k === "count") {
        var cnt = $("[data-cnt]", S);
        cnt.addEventListener("input", function () { var dg = cnt.value.replace(/\D/g, ""); cnt.value = dg ? V3.num(+dg) : ""; st.total = +dg; st.typed = true; $("[data-from]", S).textContent = "Tipeado a mano"; err("cnt"); });
        $$("[data-add]", S).forEach(function (b) { b.onclick = function () { var k2 = b.getAttribute("data-add"); st.counts[k2] = (st.counts[k2] || 0) + 1; refreshCount(k2); }; });
        $$("[data-sub]", S).forEach(function (b) { b.onclick = function () { var k2 = b.getAttribute("data-sub"); st.counts[k2] = Math.max(0, (st.counts[k2] || 0) - 1); refreshCount(k2); }; });
        $$("[data-n]", S).forEach(function (inp) { inp.addEventListener("input", function () { var k2 = inp.getAttribute("data-n"); var dg = inp.value.replace(/\D/g, ""); inp.value = dg; st.counts[k2] = +dg || 0; refreshCount(k2); }); });
        var mb = $("[data-more]", S); if (mb) mb.onclick = function () { st.moreOpen = !st.moreOpen; mb.classList.toggle("open", st.moreOpen); $("[data-moreb]", S).hidden = !st.moreOpen; };
        moreSum();
        if (!PH) setTimeout(function () { cnt.focus(); }, 40);
      }
      if (k === "diff") {
        var rc = $("[data-recount]", S); if (rc) rc.onclick = function () { st.recountMode = true; st.counts = {}; st.total = 0; go(0); };
        $("[data-note]", S).addEventListener("input", function (e) { st.note = e.target.value; });
      }
      if (k === "fund") {
        var kin = $("[data-keep]", S), lev = $("[data-lever]", S), out = $("[data-out]", S);
        function set(v, from) { st.keep = v; if (from !== "in") kin.value = V3.num(v); if (from !== "lev") lev.value = Math.min(v, st.total); out.textContent = money(Math.max(0, st.total - v)); err("keep", v > st.total ? "No podés dejar más de lo que contaste (" + money(st.total) + ")." : null); }
        kin.addEventListener("input", function () { var dg = kin.value.replace(/\D/g, ""); kin.value = dg ? V3.num(+dg) : ""; set(+dg || 0, "in"); });
        lev.addEventListener("input", function () { set(+lev.value, "lev"); });
        if (!PH) setTimeout(function () { kin.focus(); kin.select(); }, 40);
      }
      if (k === "elec") { wirePosnet(S, 124000, 214000); $$("[data-pn]", S).forEach(function (i) { i.addEventListener("input", function () { st.pn[i.getAttribute("data-pn")] = i.value; }); }); }
    }
    function save() {
      var b = $("[data-next]", S);
      V3.busy(b, 1300, "Guardando el cierre…").then(function () {
        if (C === "other") {
          var s = V3.sheet({ title: "La caja ya se cerró", width: 480, icon: icon("lock"), body: "<p><b>Lucía Ferreyra</b> cerró la caja a las <b>12:01</b>, mientras contabas. Se guarda un solo cierre: el tuyo no se guardó.</p><p class=\"muted\">Lo que se cobró después de las 12:01 ya es de la caja siguiente.</p>",
            foot: '<button class="btn main" data-go="cash-register">' + icon("back") + "Volver a la caja</button>" });
          return;
        }
        $(".kp-key", L).style.transform = "rotate(110deg)";
        var c = { id: "z413", d: "Martes 8/12", sd: "mar 8/12", t: "12:04", by: V3.me().name, counted: st.total, expected: EXPECTED, from: "lunes 7/12, 19:32", rec: st.recounts.length ? st.recounts : [st.total], fund: Math.min(st.keep, st.total), note: st.note, posnet: !!(st.pn.a || st.pn.b) };
        setTimeout(function () { openClosing(c, { fresh: true, unsent: OFF }); if (OFF) V3.note("El cierre quedó «Sin mandar»: sale solo cuando vuelva la conexión."); }, 450);
      });
    }
    document.addEventListener("keydown", function (e) {
      if (V3.hasLayer() || e.altKey) return;
      if (e.key === "Escape") { e.preventDefault(); back(); }
      else if (e.key === "Enter" && !(e.target.tagName === "TEXTAREA") && !(e.target.tagName === "BUTTON")) { e.preventDefault(); next(); }
    }, true);
    draw(false);
    if (C === "saved") setTimeout(save, 300);
  }

  /* ================================================================ register-closings: el cuaderno de caja */
  var bk = { who: null, diffOnly: false, dates: null, more: false, main: null };
  function visibleClosings() {
    var L = CL.concat(bk.more ? OLDER : []);
    if (C === "empty") L = [];
    return L.filter(function (c) { return (!bk.who || c.by === bk.who) && (!bk.diffOnly || diff(c) !== 0) && (!bk.dates || c.sd.indexOf("/12") > 0); });
  }
  function drawBook() {
    var m = bk.main, page = $("[data-page]", m), L = visibleClosings();
    var any = bk.who || bk.diffOnly || bk.dates;
    $("[data-filters]", m).innerHTML = any ? '<button class="chip" data-unf>Solo: ' + esc([bk.who, bk.diffOnly ? "con diferencia" : null, bk.dates ? "del 1/12 al 8/12" : null].filter(Boolean).join(" · ")) + " " + icon("x") + "</button>" : "";
    var u = $("[data-unf]", m); if (u) u.onclick = function () { bk.who = null; bk.diffOnly = false; bk.dates = null; syncCtl(); drawBook(); };
    if (!L.length) {
      page.innerHTML = '<div class="empty-hint"><span class="hand">' + (C === "empty" ? "Todavía no se cerró ninguna caja" : "Ningún cierre con ese filtro") + "</span><span>" + (C === "empty" ? "Cuando alguien cierre la caja, el cierre queda anotado en este cuaderno." : "Sacá el filtro para ver todos.") + "</span>" +
        (C === "empty" ? '<button class="btn sm" data-go="cash-register">' + icon("back") + "Ir a la caja</button>" : "") + "</div>";
      return;
    }
    page.innerHTML = (PH ? "" : '<div class="lg-row lg-head"><span>Fecha</span><span>Hora</span><span>Cerró</span><span class="r">Contado</span><span class="r">Esperado</span><span class="r">Diferencia</span><span></span></div>') +
      L.map(function (c, i) {
        var dd = diff(c);
        var marks = (c.late ? '<span class="sticker amber" title="Con ventas que llegaron después">llegaron después</span>' : "") + (c.adj ? '<span class="sticker blue' + (c.fresh ? " anim-drop" : "") + '" title="Con ajuste">con ajuste</span>' : "");
        if (PH) return '<button class="lg-row ph" data-cl="' + c.id + '" style="--d:' + i * 30 + 'ms"><span class="lg-date"><b>' + c.sd + "</b><small>" + c.t + " · " + esc(c.by.split(" ")[0]) + "</small></span>" +
          '<span class="lg-diff ' + diffCls(dd) + '">' + (dd === 0 ? "✓ justo" : (dd > 0 ? "+ " : "− ") + money(Math.abs(dd))) + '</span><span class="lg-cnt">Contado ' + money(c.counted) + "</span>" + (marks ? '<span class="lg-marks">' + marks + "</span>" : "") + "</button>";
        return '<button class="lg-row" data-cl="' + c.id + '" style="--d:' + i * 30 + 'ms"><span class="lg-date">' + c.sd + "</span><span>" + c.t + "</span><span>" + esc(c.by) + '</span><span class="r">' + money(c.counted) + '</span><span class="r">' + money(c.expected) + '</span><span class="r lg-diff ' + diffCls(dd) + '">' + (dd === 0 ? "✓ justo" : (dd > 0 ? "+ " : "− ") + money(Math.abs(dd))) + '</span><span class="lg-marks">' + marks + "</span></button>";
      }).join("") +
      (bk.more || C === "empty" ? '<div class="lg-end">No hay cierres más viejos.</div>' : '<button class="page-turn" data-more>' + icon("chevR") + "Ver los anteriores</button>");
    $$("[data-cl]", page).forEach(function (b) { b.onclick = function () { var c = CL.concat(OLDER).filter(function (x) { return x.id === b.getAttribute("data-cl"); })[0]; c.fresh = false; openClosing(c); }; });
    var mo = $("[data-more]", page); if (mo) mo.onclick = function () { V3.busy(mo, 700, "Trayendo los anteriores…").then(function () { bk.more = true; drawBook(); }); };
  }
  function syncCtl() {
    var m = bk.main;
    $$("[data-who]", m).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-who") === bk.who); });
    var p = $("[data-diffonly]", m); if (p) p.setAttribute("aria-pressed", bk.diffOnly);
  }
  function datesSheet() {
    var s = V3.sheet({ title: "Las fechas", width: 460, icon: icon("calendar"), body: '<div class="f-range"><label class="field"><span class="muted">Desde</span><input type="date" value="2026-12-01" max="2026-12-08"></label><label class="field"><span class="muted">Hasta</span><input type="date" value="2026-12-08" max="2026-12-08"></label></div>',
      foot: '<button class="btn main" data-ok>' + icon("check") + "Ver esas fechas</button>" });
    $("[data-ok]", s.el).onclick = function () { bk.dates = true; s.close(); drawBook(); };
  }
  function closings(m) {
    bk.main = m; m.classList.add("rc-screen");
    var people = ["Lucía Ferreyra", "Marcos Paz", "Ana Núñez"];
    var cj = V3.cajon([
      { title: "Quién cerró", items: [{ label: "Todos", icon: "people", letter: "T", onClick: function () { bk.who = null; syncCtl(); drawBook(); } }].concat(people.map(function (p) { return { label: p, icon: "person", onClick: function () { bk.who = p; syncCtl(); drawBook(); } }; })) },
      { title: "Fechas", items: [{ label: "Elegir las fechas", icon: "calendar", letter: "F", onClick: datesSheet }] },
      { title: "Diferencia", items: [{ label: bk.diffOnly ? "Ver todos" : "Solo con diferencia", icon: "warning", letter: "D", onClick: function () { bk.diffOnly = !bk.diffOnly; syncCtl(); drawBook(); } }] }
    ]);
    m.innerHTML = '<section class="ledger"><div class="lg-spiral"></div><div class="lg-paper"><div class="lg-title"><span class="hand">Cuaderno de caja</span><span data-filters></span></div><div class="lg-page" data-page></div></div></section>' +
      '<aside class="rc-side">' + (PH ? '<button class="btn sm rc-back" data-go="cash-register">' + icon("back") + "La caja</button>" : "") +
      '<div class="rc-ctl"><div class="rc-lbl">Quién cerró</div><div class="badges">' + people.map(function (p) { var me = V3.PEOPLE.admin.name === p ? "LF" : p === "Marcos Paz" ? "MP" : "AN"; return '<button class="badge-btn" data-who="' + p + '" aria-pressed="false">' + V3.art.badge(me) + "<span>" + esc(p.split(" ")[0]) + "</span></button>"; }).join("") + "</div></div>" +
      '<button class="pencil" data-diffonly data-key="D" aria-pressed="false"><span class="pc-art">' + F.svg("0 0 140 24", '<path d="M8 12l18-9h96a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6H26z" fill="#c23b22" stroke="' + INK + '" stroke-width="1.5"/><path d="M8 12l18-9v18z" fill="#f2d3a8" stroke="' + INK + '" stroke-width="1.5"/><path d="M8 12l7-3.5v7z" fill="#8f2615"/><rect x="118" y="3" width="10" height="18" fill="#c9a14a"/>') + "</span><span>Solo con diferencia</span></button>" +
      "</aside>";
    $(".rc-side", m).appendChild(cj);
    $$("[data-who]", m).forEach(function (b) { b.onclick = function () { var w = b.getAttribute("data-who"); bk.who = bk.who === w ? null : w; syncCtl(); drawBook(); }; });
    $("[data-diffonly]", m).onclick = function () { bk.diffOnly = !bk.diffOnly; syncCtl(); drawBook(); };
    drawBook();
    V3.markList($("[data-page]", m), "[data-cl]");
    if (C === "closing") setTimeout(function () { openClosing(CL[0]); }, 250);
    if (C === "late") setTimeout(function () { var s = openClosing(CL[2]); setTimeout(function () { var z = $(".z-late", s.el), p = $(".z-paper", s.el); if (z && p) p.scrollTop = z.offsetTop - 120; }, 400); }, 250);
    if (C === "adjust") setTimeout(function () { adjustSheet(CL[0]); }, 250);
  }

  /* ================================================================ register-adjustment: el ajuste, desde la caja abierta */
  function adjustment(m) {
    m.classList.add("adj-screen");
    m.innerHTML = '<div class="adj-card card"><div class="adj-head"><h2 class="hand">Ajuste de caja</h2><p class="muted">Corrige un cierre que se contó mal. Queda en la caja abierta; el cierre no cambia.</p></div>' + adjustForm(null, false) +
      '<div class="adj-foot"><button class="btn" data-go="cash-register">' + icon("back") + 'Volver a la caja</button><button class="btn main lg" data-save data-needs-net data-key="G">' + icon("check") + "<span>Anotar el ajuste</span></button></div></div>";
    var card = $(".adj-card", m);
    var save = wireAdjust(card, null, function (z, sign, v, why) {
      var stamp = h('<div class="adj-done anim-pop"><span class="big-stamp ok hit">ANOTADO</span><p>' + (sign > 0 ? "+ " : "− ") + money(v) + " en la caja abierta, corrige el cierre del " + esc(z.d.toLowerCase()) + '.</p><button class="btn" data-go="cash-register">' + icon("back") + "Volver a la caja</button></div>");
      card.appendChild(stamp);
      V3.done("Ajuste de " + (sign > 0 ? "+ " : "− ") + money(v) + " anotado. El cierre del " + z.d.toLowerCase() + " queda «con ajuste».", function () { stamp.remove(); });
    });
    $("[data-save]", m).onclick = save;
    if (C === "filled") { $('[data-sign="1"]', m).click(); var a = $("[data-amt]", m); a.value = "1.200"; $("[data-why]", m).value = "El billete de $ 1.000 y dos de $ 100 estaban en el sobre de los cambios"; $('[data-z="z408"]', m).click(); }
  }

  /* ================================================================ Arranque */
  if (SCREEN === "close-register") V3.screen({ id: "close-register", drawer: "cash-register", title: "Cerrar la caja", perm: "Cerrar la caja",
    cases: [["diff", "Comparar: faltan $ 500 (contó 2 veces)"], ["big", "Comparar: sobran $ 2.300, pasa el tope"], ["fund", "El fondo"], ["elec", "Tarjetas y QR"], ["save", "Girar la llave"], ["saved", "Guardado: la cinta Z"], ["other", "Otra persona cerró mientras tanto"]],
    render: closeRegister });
  if (SCREEN === "register-closings") V3.screen({ id: "register-closings", drawer: PH ? "cash-register" : "register-closings", title: "Cierres", perm: "Ver los cierres de caja", needsNet: true,
    cases: [["closing", "Un cierre abierto: la cinta Z"], ["late", "Un cierre con ventas que llegaron después"], ["adjust", "Anotando un ajuste desde un cierre"], ["empty", "Ningún cierre todavía"]],
    render: closings });
  if (SCREEN === "register-adjustment") V3.screen({ id: "register-adjustment", drawer: "cash-register", title: "Ajuste de caja", perm: "Ajustar la caja", needsNet: true,
    cases: [["filled", "Cargado, listo para anotar"]], render: adjustment });
})();
