/* Bloque F · expenses · Negocio → Gastos (14 · pantalla 11).
   Las boletas: las que hay que pagar todos los meses cuelgan de una soga con broches, esperando que alguien
   diga «sí, este mes también» (o «este mes no», y la boleta se arruga). Lo pagado se clava en el pinche, la
   más nueva arriba. Cada categoría es un sobre, como el sistema de sobres de la casa: en el frente, cuánto se
   fue en eso; tocarlo deja ver solo las boletas de ese sobre. */
(function () {
  "use strict";
  var V3 = window.V3, F = window.F3, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = F.C, INK = F.INK;
  var PROFIT = V3.can("Ver la ganancia") && C !== "loader", LOAD = V3.can("Cargar gastos");
  var CATS = ["Sueldos", "Alquiler", "Servicios", "Impuestos", "Fletes", "Mantenimiento", "Limpieza", "Librería", "Comida", "Otro"];
  var MEDIA = [["transfer", "Transferencia"], ["debit", "Débito"], ["credit", "Crédito"], ["cheque", "Cheque"], ["other", "Otro"]];
  var G = [
    { id: "g1", d: 8, date: "8/12", cat: "Limpieza", amt: 3200, note: "lavandina y trapos", med: "cash", by: "Marcos Paz" },
    { id: "g8", d: 8, date: "8/12", cat: "Fletes", amt: 6000, note: "el flete del cemento", med: "cash", by: "Ana Núñez", voided: "Lo pagó el proveedor" },
    { id: "g2", d: 7, date: "7/12", cat: "Mantenimiento", amt: 12500, note: "lámparas del salón", med: "cash", by: "Lucía Ferreyra" },
    { id: "g3", d: 5, date: "5/12", cat: "Mantenimiento", amt: 45000, note: "arreglo de la persiana", med: "cheque", by: "Lucía Ferreyra" },
    { id: "g4", d: 5, date: "5/12", cat: "Comida", amt: 7300, note: "almuerzo del día del inventario", med: "cash", by: "Ana Núñez" },
    { id: "g5", d: 4, date: "4/12", cat: "Impuestos", amt: 38400, note: "tasa municipal", med: "transfer", by: "Lucía Ferreyra" },
    { id: "g6", d: 3, date: "3/12", cat: "Servicios", amt: 24900, note: "internet", med: "debit", by: "Lucía Ferreyra", monthly: true },
    { id: "g7", d: 3, date: "3/12", cat: "Fletes", amt: 4500, note: "flete de las chapas", med: "cash", by: "Marcos Paz" },
    { id: "g9", d: 2, date: "2/12", cat: "Librería", amt: 4800, note: "talonarios", med: "cash", by: "Marcos Paz" },
    { id: "g10", d: 2, date: "2/12", cat: "Servicios", amt: 11700, note: "agua", med: "transfer", by: "Lucía Ferreyra" },
    { id: "g11", d: 1, date: "1/12", cat: "Alquiler", amt: 260000, note: "alquiler del local", med: "transfer", by: "Lucía Ferreyra", monthly: true }
  ];
  var PROP = [{ id: "p1", cat: "Servicios", note: "luz", amt: 86400 }, { id: "p2", cat: "Servicios", note: "honorarios del contador", amt: 55000 }, { id: "p3", cat: "Otro", note: "seguro del local", amt: 32800 }];
  if (C === "empty") { G = []; PROP = []; }
  var TOT = { today: [3200, 4100, 2900], week: [15700, 22400, 18100], month: [412300, 381000, 298000], year: [4830000, 3910000, null], range: [395000, 402000, 301000] };
  var OWNER = { today: 0, week: 0, month: 150000, year: 1800000, range: 150000 };
  var st = { cat: null, stripOpen: false };
  var main;

  V3.screen({ id: "expenses", title: "Cómo va el negocio", perm: ["Ver la ganancia", "Cargar gastos"], needsNet: true,
    cases: [["loader", "Solo «Cargar gastos»: «este mes»"], ["new", "Cargando un gasto nuevo"], ["empty", "Vacía"]],
    render: function (m) {
      main = m; m.classList.add("ex-screen", "f-office");
      var nb = LOAD ? h('<button class="btn main lg" data-new data-key="N">' + F.svg("0 0 40 40", '<path d="M20 38V6" stroke="#fff" stroke-width="2.5"/><g transform="rotate(-8 20 20)"><rect x="8" y="10" width="24" height="22" fill="#fffbf2" stroke="#133769" stroke-width="1.5"/><path d="M12 16h12M12 21h16M12 26h10" stroke="#8e7c69" stroke-width="1.5"/></g><circle cx="20" cy="16" r="2" fill="#6d757c"/>', "nb-art") + "Nuevo gasto</button>") : null;
      F.head(m, { stops: PROFIT ? ["today", "week", "month", "year", "range"] : null,
        left: PROFIT ? null : '<div class="almanac"><span class="al-sheet"><small>dic</small><b>✓</b><small>2026</small></span><span class="al-txt"><b>Este mes</b><small>Ves los gastos que se cargaron acá en diciembre. Los totales los ve quien tiene «Ver la ganancia».</small></span></div>',
        main: nb, onPick: draw, onRefresh: draw,
        cajon: [{ title: "Ver solo", items: [{ label: "Todas las categorías", icon: "list", letter: "T", onClick: function () { st.cat = null; draw(); } }].concat(CATS.map(function (c) { return { label: c, icon: "mail", onClick: function () { st.cat = c; draw(); } }; })) },
          { title: "Los números", items: [F.refreshItem(), { label: "Bajar planilla de gastos", icon: "download", letter: "B", onClick: function () { F.down("gastos.xlsx"); } }] }] });
      if (nb) nb.onclick = function () { gastoSheet(null); };
      m.appendChild(h('<section class="clothesline" data-line></section>'));
      m.appendChild(h('<div class="ex-body"><aside class="ex-side" data-side></aside><section class="spike-list" data-list></section></div>'));
      draw();
      if (C === "new") setTimeout(function () { gastoSheet(null); }, 300);
    } });

  function per() { return PROFIT ? F.curId() : "month"; }
  function inPer(g) { var p = per(); return p === "today" ? g.d === 8 : p === "week" ? g.d >= 7 : true; }
  function visible() { return G.filter(function (g) { return inPer(g) && (!st.cat || g.cat === st.cat) && (PROFIT || g.med !== "cash"); }); }
  function counted(g) { return !g.voided; }

  function draw() { drawLine(); drawSide(); drawList(); }

  /* La soga con las boletas para confirmar (R14.6) */
  function drawLine() {
    var L = $("[data-line]", main);
    if (!LOAD || !PROP.length) { L.hidden = true; return; }
    L.hidden = false;
    var bills = PROP.map(function (p, i) {
      return '<div class="hang-bill" data-p="' + p.id + '" style="--r:' + [-2.5, 1.5, -1][i % 3] + 'deg"><span class="peg"></span><div class="hb-paper"><span class="hb-cat">' + esc(p.cat) + '</span><b class="hb-name">' + esc(p.note) + '</b><small>El mes pasado: ' + money(p.amt) + '</small>' +
        '<div class="hb-acts"><span class="field hb-amt"><b>$</b><input data-pa inputmode="numeric" value="' + V3.num(p.amt) + '" aria-label="Importe de este mes"></span><button class="stamp green" data-ok>' + icon("check") + 'Confirmar</button><button class="stamp red" data-no>Este mes no</button></div></div></div>';
    }).join("");
    if (PH) L.innerHTML = '<button class="cl-strip' + (st.stripOpen ? " open" : "") + '" data-strip><span class="pull"></span><b>' + PROP.length + (PROP.length === 1 ? " gasto para confirmar" : " gastos para confirmar") + "</b>" + icon("chevR") + "</button>" + (st.stripOpen ? '<div class="cl-rope ph">' + bills + "</div>" : "");
    else L.innerHTML = '<div class="cl-ttl hand">Para confirmar este mes</div><div class="cl-rope">' + bills + "</div>";
    var sb = $("[data-strip]", L); if (sb) sb.onclick = function () { st.stripOpen = !st.stripOpen; drawLine(); };
    $$(".hang-bill", L).forEach(function (b) {
      var p = PROP.filter(function (x) { return x.id === b.getAttribute("data-p"); })[0], inp = $("[data-pa]", b);
      inp.addEventListener("input", function () { var d = inp.value.replace(/\D/g, ""); inp.value = d ? V3.num(+d) : ""; });
      $("[data-ok]", b).onclick = function () {
        var v = +inp.value.replace(/\D/g, ""); if (!v) { inp.parentNode.classList.add("bad"); return; }
        b.classList.add("fly-to-spike");
        setTimeout(function () {
          PROP = PROP.filter(function (x) { return x !== p; });
          var g = { id: "n" + Date.now(), d: 8, date: "8/12", cat: p.cat, amt: v, note: p.note, med: "transfer", by: V3.me().name, monthly: true, fresh: true };
          G.unshift(g); draw();
          V3.done("Gasto de " + money(v) + " (" + esc(p.note) + ") cargado.", function () { G = G.filter(function (x) { return x !== g; }); PROP.unshift(p); draw(); });
        }, 380);
      };
      $("[data-no]", b).onclick = function () {
        b.classList.add("anim-crumple");
        setTimeout(function () { PROP = PROP.filter(function (x) { return x !== p; }); drawLine(); V3.done("«" + esc(p.note) + "» no se carga este mes.", function () { PROP.push(p); drawLine(); }); }, 450);
      };
    });
  }

  /* Al costado: los totales y los sobres */
  function drawSide() {
    var S = $("[data-side]", main), p = per(), c = F.cur();
    if (!PROFIT) {
      var mine = G.filter(function (g) { return g.med !== "cash" && g.by === V3.me().name && counted(g); }).reduce(function (a, g) { return a + g.amt; }, 0);
      S.innerHTML = '<div class="ex-ticket"><div class="et-row"><span>Lo que cargaste vos este mes</span><b>' + money(mine) + '</b></div><p class="muted small">Los gastos de la caja se cargan en la caja y no se ven acá.</p></div>';
      return;
    }
    var t = TOT[p], tot = C === "empty" ? 0 : t[0], gain = Math.round(c.total * 0.31 / 100) * 100, res = gain - tot;
    var sums = {};
    CATS.forEach(function (k) { sums[k] = 0; });
    var base = G.filter(function (g) { return inPer(g) && counted(g); });
    base.forEach(function (g) { sums[g.cat] += g.amt; });
    if (p === "year" || p === "range") { var rows = F.split(CATS.map(function (k) { return [k, sums[k] || 0]; }), tot, 1); rows.forEach(function (r) { sums[r[0]] = r[1]; }); if (p === "year") { sums.Sueldos = 0; } }
    S.innerHTML = '<div class="ex-ticket">' +
      '<button class="et-row big" data-why><span>Gastos ' + (p === "month" ? "del mes" : p === "today" ? "de hoy" : p === "week" ? "de la semana" : p === "year" ? "del año" : "del rango") + "</span><b>" + money(tot) + "</b></button>" +
      F.cmp(tot, t[1], c.prevLabel, "prev") + (PH ? "" : F.cmp(tot, t[2], c.lyLabel || "", "ly")) +
      '<button class="et-row res ' + (res >= 0 ? "ok" : "bad") + '" data-res><span>Resultado</span><b>' + money(res) + "</b></button>" +
      '<div class="et-row owner"><span>Retiros del dueño <small>aparte: no restan</small></span><b>' + money(OWNER[p]) + "</b></div></div>" +
      '<div class="envelopes">' + CATS.map(function (k) {
        return '<button class="env-cat' + (st.cat === k ? " is-on" : "") + (sums[k] ? "" : " zero") + '" data-cat="' + k + '"><span class="ec-flap"></span><span class="ec-name">' + k + "</span><b>" + (sums[k] ? money(sums[k]) : "—") + "</b></button>"; }).join("") + "</div>";
    $("[data-why]", S).onclick = function () { F.explain("Gastos del período", [["Los de la caja", money(base.filter(function (g) { return g.med === "cash"; }).reduce(function (a, g) { return a + g.amt; }, 0))], ["Los cargados acá", money(base.filter(function (g) { return g.med !== "cash"; }).reduce(function (a, g) { return a + g.amt; }, 0))], { 0: "Total", 1: money(tot), total: true }], "Sin los anulados. Los retiros del dueño no son gastos: se muestran aparte."); };
    $("[data-res]", S).onclick = function () { F.explain("Resultado", [["Ganancia bruta", money(gain)], ["Gastos", "− " + money(tot)], { 0: "Resultado", 1: money(res), total: true }], "Los retiros del dueño, los depósitos en el banco y los pagos a proveedores no restan."); };
    $$("[data-cat]", S).forEach(function (b) { b.onclick = function () { var k = b.getAttribute("data-cat"); st.cat = st.cat === k ? null : k; draw(); }; });
  }

  /* El pinche con las boletas (la lista, R14.4) */
  function drawList() {
    var box = $("[data-list]", main), L = visible();
    box.innerHTML = '<div class="sl-head"><span class="sl-spike"></span><b class="hand">Las boletas</b>' + (st.cat ? '<button class="chip" data-unf>Solo: ' + esc(st.cat) + " " + icon("x") + "</button>" : "") + ((per() === "year" || per() === "range") ? '<small class="muted">Las más nuevas; el resto, en la planilla</small>' : "") + '</div><div class="sl-rows" data-rows></div>';
    var u = $("[data-unf]", box); if (u) u.onclick = function () { st.cat = null; draw(); };
    var rows = $("[data-rows]", box);
    if (!L.length) {
      rows.innerHTML = '<div class="empty-hint"><span class="hand">' + (G.length ? "Nada en este sobre" : "Todavía no hay gastos") + "</span><span>" + (G.length ? "Tocá el sobre de nuevo para ver todo." : "Acá van los gastos que no salen de la caja, como el alquiler o la luz. Los que se pagan con plata de la caja aparecen solos.") + "</span></div>";
      return;
    }
    L.forEach(function (g, i) {
      var cash = g.med === "cash", mn = cash ? "Efectivo de la caja" : MEDIA.filter(function (x) { return x[0] === g.med; })[0][1];
      var front = '<span class="gl-date">' + g.date + '</span><span class="gl-cat">' + esc(g.cat) + '</span><span class="gl-what"><b>' + esc(g.note || g.cat) + "</b><small>" +
        '<i class="z-dot" style="background:' + (cash ? "var(--pay-cash)" : g.med === "transfer" ? "var(--pay-transfer)" : g.med === "debit" ? "var(--pay-debit)" : g.med === "credit" ? "var(--pay-credit)" : "#8e7c69") + '"></i>' + mn + " · " + esc(g.by.split(" ")[0]) + "</small>" +
        (g.monthly ? '<span class="mark blue">' + icon("calendar") + "todos los meses</span>" : "") + (g.voided ? '<span class="void-note">Anulado: ' + esc(g.voided) + "</span>" : "") + "</span>" +
        '<b class="gl-amt">' + money(g.amt) + "</b>" + (g.voided ? '<span class="void-stamp">ANULADO</span>' : "");
      var acts = cash ? [{ label: "Ir a la caja", icon: "cash", onClick: function () { V3.go("cash-register"); } }] :
        g.voided ? [] : [{ label: "Cambiarlo", icon: "pencil", perm: "Cargar gastos", onClick: function () { gastoSheet(g); } }, { label: "Anularlo", icon: "x", tone: "red", perm: "Cargar gastos", onClick: function () { voidSheet(g); } }];
      var row = V3.flipRow(front, acts, { id: g.id, cls: "gl-row" + (g.voided ? " voided" : "") + (g.fresh ? " impaled" : ""), backTitle: (cash ? "Gasto de la caja: se corrige en la caja" : "Gasto del " + g.date) });
      row.style.setProperty("--d", i * 30 + "ms"); rows.appendChild(row); g.fresh = false;
    });
    V3.markList(rows, ".gl-row", { onEnter: function (el) { var f = el.querySelector("[data-flip]"); if (f) f.click(); } });
  }

  /* Nuevo gasto y cambiarlo (R14.3, R14.5, R14.8) */
  function gastoSheet(g) {
    var many = CATS.length > 8;
    var catPick = PH && many ? '<button class="field cat-search" data-catopen>' + icon("search") + '<span data-catlbl>' + (g ? esc(g.cat) : "Elegí la categoría") + "</span></button>" :
      '<div class="why-row">' + CATS.map(function (c) { return '<button class="stamp' + (g && g.cat === c ? " is-on" : "") + '" data-c="' + c + '">' + c + "</button>"; }).join("") + "</div>";
    var s = V3.sheet({ title: g ? "Cambiar el gasto" : "Nuevo gasto", width: 620, cls: "gasto-sheet", icon: '<span class="sheet-art">' + F.svg("0 0 60 60", '<ellipse cx="30" cy="56" rx="16" ry="3" fill="#5e3a1c"/><path d="M30 55V4" stroke="#6d757c" stroke-width="2.5"/><g transform="rotate(-6 30 28)"><rect x="12" y="14" width="36" height="30" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.5"/><path d="M17 22h18M17 28h24M17 34h14" stroke="#8e7c69" stroke-width="2"/></g><circle cx="30" cy="22" r="2" fill="#6d757c"/>') + "</span>",
      body: '<div class="gs-grid"><label class="gs-f"><span>Fecha</span><span class="field"><input type="date" data-date value="2026-12-' + (g ? ("0" + g.d).slice(-2) : "08") + '" max="2026-12-08"></span></label>' +
        '<div class="gs-f"><span>Importe</span><div class="amount-pad"><span class="cur">$</span><input data-amt inputmode="numeric" placeholder="0"' + (PH ? "" : " data-autofocus") + ' value="' + (g ? V3.num(g.amt) : "") + '"></div></div></div>' +
        '<div class="err-note" data-e="amt" hidden></div><div class="err-note" data-e="date" hidden></div>' +
        '<div class="gs-lbl">Categoría</div>' + catPick + '<div class="err-note" data-e="cat" hidden></div>' +
        '<div class="gs-lbl">¿Cómo se pagó?</div><div class="media-row">' + MEDIA.map(function (x) { return '<button class="medium m-' + x[0] + (g && g.med === x[0] ? " is-on" : "") + '" data-m="' + x[0] + '">' + mediumArt(x[0]) + "<span>" + x[1] + "</span></button>"; }).join("") + '</div><div class="err-note" data-e="med" hidden></div>' +
        '<label class="field" style="margin-top:10px"><input data-note placeholder="Nota (si querés)" value="' + (g ? esc(g.note) : "") + '"></label>' +
        '<button class="switch gs-month" data-monthly aria-pressed="' + !!(g && g.monthly) + '"><span class="plate"></span>' + icon("calendar") + "Se repite todos los meses</button>" +
        '<p class="muted small">No mueve la caja. Un gasto pagado con plata del cajón se anota en la caja.</p>',
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn main" data-save>' + icon("check") + (g ? "Guardar el cambio" : "Clavar en el pinche") + "</button>" });
    var st2 = { cat: g ? g.cat : null, med: g ? g.med : null };
    var amt = $("[data-amt]", s.el);
    amt.addEventListener("input", function () { var d = amt.value.replace(/\D/g, ""); amt.value = d ? V3.num(+d) : ""; err("amt"); });
    $$("[data-c]", s.el).forEach(function (b) { b.onclick = function () { st2.cat = b.getAttribute("data-c"); $$("[data-c]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); err("cat"); }; });
    var co = $("[data-catopen]", s.el); if (co) co.onclick = function () { catSearch(function (c) { st2.cat = c; $("[data-catlbl]", s.el).textContent = c; err("cat"); }); };
    $$("[data-m]", s.el).forEach(function (b) { b.onclick = function () { st2.med = b.getAttribute("data-m"); $$("[data-m]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); err("med"); }; });
    var mb = $("[data-monthly]", s.el); mb.onclick = function () { mb.setAttribute("aria-pressed", mb.getAttribute("aria-pressed") !== "true"); };
    function err(k, m) { var e = $('[data-e="' + k + '"]', s.el); e.hidden = !m; e.innerHTML = m ? icon("warning") + m : ""; }
    function save() {
      var v = +amt.value.replace(/\D/g, ""), dt = $("[data-date]", s.el).value, bad = false;
      if (!v) { err("amt", "Poné el importe."); bad = true; }
      if (!dt || dt > "2026-12-08") { err("date", "La fecha no puede ser después de hoy."); bad = true; }
      if (!st2.cat) { err("cat", "Elegí la categoría."); bad = true; }
      if (!st2.med) { err("med", "Elegí cómo se pagó."); bad = true; }
      if (bad) { s.el.classList.remove("anim-wobble"); void s.el.offsetWidth; s.el.classList.add("anim-wobble"); return; }
      var d = +dt.slice(8, 10), note = $("[data-note]", s.el).value.trim(), monthly = mb.getAttribute("aria-pressed") === "true";
      s.close();
      if (g) {
        var before = { amt: g.amt, cat: g.cat, med: g.med, note: g.note, monthly: g.monthly, d: g.d, date: g.date };
        g.amt = v; g.cat = st2.cat; g.med = st2.med; g.note = note; g.monthly = monthly; g.d = d; g.date = d + "/12"; draw();
        V3.done("Gasto cambiado.", function () { for (var k in before) g[k] = before[k]; draw(); });
      } else {
        var n = { id: "n" + Date.now(), d: d, date: d + "/12", cat: st2.cat, amt: v, note: note, med: st2.med, by: V3.me().name, monthly: monthly, fresh: true };
        G.unshift(n); G.sort(function (a, b) { return b.d - a.d; }); draw();
        V3.done("Gasto de " + money(v) + " clavado en el pinche.", function () { G = G.filter(function (x) { return x !== n; }); draw(); });
      }
    }
    $("[data-save]", s.el).onclick = save; $("[data-x]", s.el).onclick = function () { s.close(); };
    s.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") save(); });
    if (C === "new" && !g) { amt.value = "86.400"; }
  }
  function catSearch(ok) {
    var s = V3.sheet({ title: "La categoría", body: '<label class="field">' + icon("search") + '<input data-q placeholder="Buscar"></label><div class="cat-list" data-cl></div>', foot: false });
    function paint(q) { $("[data-cl]", s.el).innerHTML = CATS.filter(function (c) { return !q || c.toLowerCase().indexOf(q.toLowerCase()) >= 0; }).map(function (c) { return '<button class="cat-item" data-ci="' + c + '">' + icon("mail") + c + "</button>"; }).join("");
      $$("[data-ci]", s.el).forEach(function (b) { b.onclick = function () { s.close(); ok(b.getAttribute("data-ci")); }; }); }
    $("[data-q]", s.el).addEventListener("input", function (e) { paint(e.target.value); }); paint("");
  }
  function voidSheet(g) {
    var s = V3.sheet({ title: "Anular el gasto", width: 460, body: "<p>" + esc(g.cat) + " · " + esc(g.note) + " · <b>" + money(g.amt) + "</b> del " + g.date + ". Queda a la vista como anulado y deja de contar.</p>",
      foot: '<button class="btn" data-x>No anular</button><button class="btn danger" data-ok>' + icon("x") + "Anular</button>" });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function () { s.close(); g.voided = "Lo anuló " + V3.me().name.split(" ")[0]; draw(); V3.done("Gasto anulado.", function () { g.voided = null; draw(); }); };
  }
  function mediumArt(k) {
    var col = { transfer: "#1b8a8a", debit: "#2f6bbd", credit: "#7b4bb0", cheque: "#8e7c69", other: "#a9b0b6" }[k];
    if (k === "cheque") return F.svg("0 0 60 34", '<rect x="2" y="4" width="56" height="26" rx="2" fill="#f3ead6" stroke="' + INK + '" stroke-width="1.5"/><path d="M8 12h24M8 20h44M36 25h16" stroke="#8e7c69" stroke-width="1.5"/><path d="M40 14c4-4 6 4 10-2" stroke="' + INK + '" stroke-width="1.2" fill="none"/>');
    if (k === "transfer") return F.svg("0 0 60 34", '<rect x="18" y="1" width="24" height="32" rx="4" fill="#2f363c"/><rect x="21" y="5" width="18" height="22" fill="#d9f2ef"/><path d="M24 12h10l-3-3M36 20H26l3 3" stroke="' + col + '" stroke-width="2" fill="none"/>');
    if (k === "other") return F.svg("0 0 60 34", '<circle cx="18" cy="17" r="4" fill="#8e7c69"/><circle cx="30" cy="17" r="4" fill="#8e7c69"/><circle cx="42" cy="17" r="4" fill="#8e7c69"/>');
    return F.svg("0 0 60 34", '<rect x="6" y="3" width="48" height="28" rx="4" fill="' + col + '"/><rect x="6" y="9" width="48" height="5" fill="#2a2119" opacity=".55"/><rect x="11" y="19" width="10" height="7" rx="1" fill="#e3c08a"/>');
  }
})();
