/* Bloque D · Compras: «Para comprar», «Pedidos a proveedores» y «El pedido» (11 · pantallas 1 a 3).

   to-buy           Los talonarios de pedido, uno por proveedor, apilados. El de arriba está abierto: cada renglón
                    escrito a mano, con su casilla para tildar, la cantidad y por qué está (la cinta roja del stock
                    bajo, la etiqueta del cliente que lo espera, los palitos de «No llevó»). «Armar pedido» arranca
                    la hoja del talonario.
   purchase-orders  El tendedero: cada pedido es una hoja colgada de la soga con un broche, del más nuevo al más
                    viejo, con su sello (borrador en lápiz, enviado, recibido…), el almanaque con los días y la cinta
                    roja de «Atrasado». Los dos carteles de arriba filtran.
   purchase-order   La nota de pedido, en papel de talonario con su copia: en borrador se escribe en lápiz y se
                    corrige; al mandarla sale volando el avión de papel (WhatsApp) y cae el sello «ENVIADO». Las
                    compras recibidas contra ella quedan abrochadas al costado. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, DD = V3.D, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, money = V3.money, PH = V3.device === "phone";
  var C = V3.S["case"], SCREEN = document.body.getAttribute("data-screen");
  var COSTS = V3.can("Ver costos"), BUY = V3.can("Encargar compras"), RECV = V3.can("Recibir mercadería");
  function cost(pid) { var p = D.product(pid); return p && p.c != null ? p.c : null; }
  function stamp(state, cls) { var S = DD.STATES[state]; return '<span class="big-stamp ' + S.tone + " " + (cls || "") + '">' + S.name.toUpperCase() + "</span>"; }
  function custTag(name, n) { return '<span class="tb-cust">' + icon("person") + esc(name) + (n ? ": " + n : "") + "</span>"; }
  function tally(n) { var s = ""; for (var i = 0; i < n; i++) s += "<i></i>"; return '<span class="tb-tally" title="No llevó: ' + n + ' veces"><span class="sticks">' + s + "</span>No llevó: " + n + (n === 1 ? " vez" : " veces") + "</span>"; }

  if (SCREEN === "to-buy") toBuy();
  else if (SCREEN === "purchase-orders") orders();
  else orderScreen();

  /* ================================================================ Para comprar */
  function toBuy() {
    var groups = C === "empty" ? [] : JSON.parse(JSON.stringify(DD.TO_BUY));
    groups.forEach(function (g) { g.rows.forEach(function (r) { r.qty = r.sug; r.on = r.sug > 0; }); });
    var st = { sid: groups.length ? groups[0].sid : null, q: "", f: { low: false, cust: false, miss: false } };
    if (C === "late") st.sid = "pin";
    var main;
    V3.screen({
      id: "to-buy", title: "Para comprar", perm: "Encargar compras",
      cases: [["late", "Con el talonario de Pinturas Ribera"], ["empty", "No hay nada para comprar"]],
      render: function (m) {
        main = m; m.classList.add("tb-screen");
        var nProd = groups.reduce(function (a, g) { return a + g.rows.length; }, 0), nSup = groups.filter(function (g) { return g.sid; }).length;
        m.innerHTML = '<header class="tb-head"><div class="d-title"><h2>Para comprar</h2><span class="muted">' + (nProd ? nProd + " productos de " + nSup + " proveedores · calculado " + DD.TO_BUY_AT : "Nada por ahora") + "</span>" +
          '<button class="btn sm ghost" data-refresh>' + icon("refresh") + "Actualizar</button></div>" +
          (nProd ? '<div class="tb-tools"><label class="field" data-key="B">' + icon("search") + '<input id="tq" placeholder="' + (PH ? "Producto o proveedor" : "Buscar un producto o un proveedor") + '" autocomplete="off"></label>' +
          (PH ? "" : '<div class="tb-switches">' + [["low", "Stock bajo"], ["cust", "Pedidos de clientes"], ["miss", "No llevó"]].map(function (f) { return '<button class="switch" data-f="' + f[0] + '" aria-pressed="false"><span class="plate"></span>' + f[1] + "</button>"; }).join("") + "</div>") + "</div>" : "") + "</header>" +
          '<div class="tb-body"><nav class="tb-pads" id="pads" aria-label="Los talonarios, uno por proveedor"></nav><section class="tb-open" id="pad"></section></div>';
        var cj = V3.cajon([{ title: "La lista", items: [{ label: "Actualizar", sub: "Volver a calcular lo que hay que comprar", icon: "refresh", onClick: refresh }] },
          { title: "Por qué está", items: [["low", "Stock bajo"], ["cust", "Pedidos de clientes"], ["miss", "No llevó"]].map(function (f) { return { label: f[1], icon: "list", onClick: function () { st.f[f[0]] = !st.f[f[0]]; draw(); } }; }) }]);
        $(".tb-head .d-title", m).appendChild(cj);
        $("[data-refresh]", m).onclick = refresh;
        $$("[data-f]", m).forEach(function (b) { b.onclick = function () { st.f[b.getAttribute("data-f")] = !st.f[b.getAttribute("data-f")]; draw(); }; });
        var q = $("#tq", m); if (q) q.addEventListener("input", function () { st.q = q.value; draw(); });
        if (!nProd) { $(".tb-body", m).innerHTML = '<div class="tb-empty">' + V3.dart.clipboard(0, 0) + '<span class="hand">No hay nada para comprar</span><span>Un producto aparece acá cuando baja de su mínimo, cuando lo pide un cliente o cuando se lo pasa desde «No llevó».</span></div>'; return; }
        V3.markList($("#pad", m), ".tb-row", { onEnter: function (el) { var i = $("input", el); if (i) { i.focus(); i.select(); } } });
        m.addEventListener("keydown", function (e) { if (e.key === " " && !e.target.matches("input")) { var mk = $(".tb-row.is-marked", m); if (mk) { $("[data-check]", mk).click(); e.preventDefault(); } } });
        draw();
      }
    });
    function refresh() { var b = $("[data-refresh]", main); V3.busy(b, 1100, "Calculando lo que hay que comprar…").then(function () { V3.note("Listo: está al día."); }); }
    function rowOk(r) {
      var p = D.product(r.pid), any = st.f.low || st.f.cust || st.f.miss;
      if (any && !r.why.some(function (w) { return st.f[w[0]]; })) return false;
      if (st.q) { var hay = D.norm(p.desc + " " + p.code + " " + DD.sup(r.sid || "").name); if (!D.norm(st.q).split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; })) return false; }
      return true;
    }
    function draw() {
      $$("[data-f]", main).forEach(function (b) { b.setAttribute("aria-pressed", !!st.f[b.getAttribute("data-f")]); });
      var vis = groups.map(function (g) { return { g: g, rows: g.rows.filter(function (r) { r.sid = g.sid; return rowOk(r); }) }; }).filter(function (x) { return x.rows.length; });
      if (!vis.some(function (x) { return x.g.sid === st.sid; }) && vis.length) st.sid = vis[0].g.sid;
      $("#pads", main).innerHTML = vis.map(function (x, i) {
        var g = x.g, S = g.sid ? DD.sup(g.sid) : null, est = g.rows.reduce(function (a, r) { var c = cost(r.pid); return a + (r.on && c ? c * r.qty : 0); }, 0);
        return '<button class="tb-pad' + (g.sid === st.sid ? " is-open" : "") + (g.sid ? "" : " none") + '" data-sid="' + (g.sid || "") + '" style="--r:' + ((i % 3) - 1) * 1.3 + 'deg"><span class="spiral"></span><b>' + esc(S ? S.name : "Sin proveedor") + "</b><small>" + x.rows.length + (x.rows.length === 1 ? " renglón" : " renglones") + "</small>" +
          (COSTS && g.sid ? '<span class="tb-est print">' + money(est) + "</span>" : "") + "</button>";
      }).join("") || '<div class="empty-hint"><span>Nada con ese filtro.</span></div>';
      $$(".tb-pad", main).forEach(function (b) { b.onclick = function () { st.sid = b.getAttribute("data-sid") || null; draw(); if (PH) $("#pad", main).scrollIntoView({ behavior: "smooth", block: "start" }); }; });
      drawPad();
    }
    function drawPad() {
      var box = $("#pad", main), x = groups.filter(function (g) { return g.sid === st.sid; })[0];
      if (!x) { box.innerHTML = '<div class="empty-hint"><span class="hand">Nada con ese filtro</span><button class="btn sm" data-clear>' + icon("x") + "Sacar los filtros</button></div>"; $("[data-clear]", box).onclick = function () { st.f = { low: false, cust: false, miss: false }; st.q = ""; var q = $("#tq", main); if (q) q.value = ""; draw(); }; return; }
      var rows = x.rows.filter(rowOk), S = x.sid ? DD.sup(x.sid) : null;
      box.innerHTML = '<div class="tb-sheet planilla" id="sheet"><span class="tb-rings"></span><div class="tb-sheet-head"><span class="hand">' + (S ? "Para " + esc(S.name) : "Sin proveedor") + "</span>" +
        (S && S.phone ? '<small class="print">' + esc(S.phone) + "</small>" : "") + "</div>" +
        (S ? "" : '<p class="tb-nosup">' + icon("info") + "No los vende ningún proveedor con lista. Pasalos a uno desde el dorso de cada renglón.</p>") +
        '<div class="tb-rows"></div><div class="tb-foot" id="tfoot"></div></div>';
      var list = $(".tb-rows", box);
      rows.forEach(function (r) { list.appendChild(row(r)); });
      foot();
    }
    function row(r) {
      var p = D.product(r.pid), c = cost(r.pid), pack = p.pack;
      var why = r.why.map(function (w) { return w[0] === "low" ? '<span class="tb-low">STOCK BAJO</span>' : w[0] === "cust" ? custTag("Pedido de " + w[1], w[2]) : tally(w[1]); }).join("");
      var have = r.have == null ? "sin contar · entraron " + r.entered : "hay " + DD.qtyStr(r.have) + (r.reserved ? " (" + r.reserved + " apartados)" : "");
      var front = '<button class="tb-check' + (r.on ? " on" : "") + '" data-check aria-pressed="' + r.on + '" title="Tildar"></button>' + DD.thumb(p, "tb-thumb") +
        '<div class="tb-what"><b>' + esc(p.desc) + '</b><div class="tb-why">' + why + "</div>" +
        '<small class="print">' + have + (r.min ? " · mín. " + r.min : "") + (r.ordered ? " · ya pedido " + r.ordered : "") + " · sugerido " + DD.qtyStr(r.sug) + "</small></div>" +
        '<div class="tb-q"><span class="stepper" data-pack="' + (pack || 1) + '"><button data-d="-1" aria-label="Menos">' + icon("minus") + '</button><input value="' + (pack ? r.qty / pack : DD.qtyStr(r.qty)) + '" inputmode="decimal"><span class="unit">' + (pack ? (r.qty / pack === 1 ? "caja" : "cajas") : esc(p.unit)) + '</span><button data-d="1" aria-label="Más">' + icon("plus") + "</button></span>" +
        (pack ? '<small class="print tb-units">= ' + r.qty + " " + esc(p.unit) + " (de a " + pack + ")</small>" : "") + '<small class="err-note" hidden></small></div>' +
        (COSTS ? '<div class="tb-cost print">' + (c != null ? money(c * r.qty) : "—") + "</div>" : "");
      var acts = [{ label: "Pasarlo a otro proveedor", icon: "truck", onClick: function () { moveSheet(r); } }];
      if (r.why.some(function (w) { return w[0] === "miss"; })) acts.push({ label: "Quitarlo (vino de «No llevó»)", icon: "trash", tone: "red", onClick: function () { removeRow(r); } });
      acts.push({ label: "Abrir la ficha", icon: "eye", onClick: function () { V3.go("products"); } });
      var el = V3.flipRow(front, acts, { id: r.pid, cls: "tb-row" + (r.on ? " on" : ""), backTitle: "Este renglón" });
      $("[data-check]", el).onclick = function (e) { e.stopPropagation(); if (!r.on && !(r.qty > 0)) { var n = $(".err-note", el); n.hidden = false; n.textContent = "Escribí una cantidad para sumarlo."; $("input", el).focus(); return; } r.on = !r.on; this.classList.toggle("on", r.on); this.setAttribute("aria-pressed", r.on); el.classList.toggle("on", r.on); foot(); };
      var inp = $("input", el), stp = $(".stepper", el);
      function set(v, fromBtn) {
        var err = $(".err-note", el), s = String(v).replace(",", "."), n = Number(s);
        if (s === "" || isNaN(n) || n < 0 || (pack && n % 1) || (p.unit === "un." && !pack && n % 1)) { stp.classList.add("bad"); err.hidden = false; err.textContent = isNaN(n) ? "Solo números." : n < 0 ? "No puede ser negativo." : "Va en enteros."; return; }
        stp.classList.remove("bad"); err.hidden = true;
        r.qty = pack ? n * pack : n; if (fromBtn) inp.value = pack ? n : DD.qtyStr(n);
        if (r.qty > 0 && !r.on && fromBtn) { r.on = true; $("[data-check]", el).classList.add("on"); el.classList.add("on"); }
        $(".unit", el).textContent = pack ? (n === 1 ? "caja" : "cajas") : p.unit; var u = $(".tb-units", el); if (u) u.textContent = "= " + r.qty + " " + p.unit + " (de a " + pack + ")";
        var cc = $(".tb-cost", el); if (cc) cc.textContent = c != null ? money(c * r.qty) : "—";
        foot();
      }
      $$("[data-d]", el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var cur = Number(String(inp.value).replace(",", ".")) || 0; set(Math.max(0, cur + Number(b.getAttribute("data-d"))), true); }; });
      inp.addEventListener("input", function () { set(inp.value); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { var nx = el.nextElementSibling; if (nx) { V3.mark(nx); var i = $("input", nx); if (i) { i.focus(); i.select(); } } e.preventDefault(); } });
      return el;
    }
    function foot() {
      var g = groups.filter(function (x) { return x.sid === st.sid; })[0]; if (!g) return;
      var on = g.rows.filter(function (r) { return r.on && r.qty > 0; }), est = on.reduce(function (a, r) { var c = cost(r.pid); return a + (c ? c * r.qty : 0); }, 0);
      var f = $("#tfoot", main);
      f.innerHTML = '<span class="tb-sum"><b>' + on.length + (on.length === 1 ? " tildado" : " tildados") + "</b>" + (COSTS && on.length ? '<small class="print">costo estimado ' + money(est) + "</small>" : "") + "</span>" +
        (g.sid ? '<button class="btn main tb-tear" data-key="A"' + (on.length ? "" : " disabled") + ">" + icon("list") + (PH ? "Armar pedido" : "Armar el pedido") + "</button>" : '<span class="muted small">Sin proveedor no se arma pedido.</span>');
      var b = $(".tb-tear", f); if (b) b.onclick = function () {
        var sh = $("#sheet", main); sh.classList.add("tb-torn");
        setTimeout(function () { V3.goWith("purchase-order", { id: "new", sid: g.sid }); }, 520);
      };
    }
    function removeRow(r) {
      var g = groups.filter(function (x) { return x.sid === st.sid; })[0], i = g.rows.indexOf(r);
      var el = $('.tb-row[data-id="' + r.pid + '"]', main); if (el) el.classList.add("anim-crumple");
      setTimeout(function () { g.rows.splice(i, 1); draw(); V3.done("Quitado de la lista: " + esc(D.product(r.pid).desc) + ".", function () { g.rows.splice(i, 0, r); draw(); }); }, 450);
    }
    function moveSheet(r) {
      var p = D.product(r.pid), opts = (p.s || []).filter(function (x) { return x.sid !== r.sid && x.sid !== "own"; });
      var s = V3.sheet({ title: "¿A qué proveedor?", width: 520, foot: false, body: '<p class="muted">' + esc(p.desc) + "</p>" + (opts.length ? '<div class="tb-move">' + opts.map(function (x) {
        return '<button class="tb-move-pad" data-to="' + x.sid + '"><span class="spiral"></span><b>' + esc(DD.sup(x.sid).name) + "</b><small>" + esc(x.code) + "</small>" + (COSTS ? '<span class="print">' + (x.cost != null ? money(x.cost) + " c/u" : "sin costo") + "</span>" : "") + "</button>"; }).join("") + "</div>" :
        '<p>No lo vende ningún otro proveedor.</p>') });
      $$("[data-to]", s.el).forEach(function (b) { b.onclick = function () {
        var to = b.getAttribute("data-to"), from = groups.filter(function (g) { return g.sid === st.sid; })[0], dest = groups.filter(function (g) { return g.sid === to; })[0];
        if (!dest) { dest = { sid: to, rows: [] }; groups.splice(groups.length - 1, 0, dest); }
        from.rows.splice(from.rows.indexOf(r), 1); dest.rows.push(r); s.close(); draw();
        V3.done("Pasó al talonario de " + esc(DD.sup(to).name) + ".", function () { dest.rows.splice(dest.rows.indexOf(r), 1); from.rows.push(r); draw(); });
      }; });
    }
  }

  /* ================================================================ Pedidos a proveedores: el tendedero */
  function orders() {
    var list = C === "empty" ? [] : DD.ORDERS.slice();
    var st = { waiting: false, late: false, state: null, sid: null, q: "" };
    if (C === "late") st.late = true;
    var main;
    V3.screen({
      id: "purchase-orders", title: PH ? "Pedidos" : "Pedidos a proveedores", perm: "Encargar compras",
      cases: [["late", "Solo los atrasados"], ["empty", "No hay pedidos"]],
      render: function (m) {
        main = m; m.classList.add("po-screen");
        var nW = list.filter(DD.waiting).length, nL = list.filter(late).length;
        m.innerHTML = '<header class="po-head"><div class="d-title"><h2>' + (PH ? "Los pedidos" : "Los pedidos colgados") + "</h2>" + (PH ? "" : '<span class="muted">Del más nuevo al más viejo. Tocá uno para abrirlo.</span>') + "</div>" +
          '<div class="po-tools">' + (list.length ? '<button class="po-count" data-w aria-pressed="false"><span class="cords"></span><span class="board"><b class="hand">' + nW + "</b>" + (PH ? "esperan" : "esperan mercadería") + "</span></button>" +
          '<button class="po-count late" data-l aria-pressed="false"><span class="cords"></span><span class="board"><b class="hand">' + nL + "</b>" + (nL === 1 ? "atrasado" : "atrasados") + "</span></button>" +
          '<label class="field" data-key="B">' + icon("search") + '<input id="oq" placeholder="' + (PH ? "Proveedor o producto" : "Buscar por proveedor o producto") + '" autocomplete="off"></label>' : "") +
          '<button class="btn main" data-key="N" data-new data-needs-net>' + icon("plus") + "Armar pedido</button></div></header>" +
          '<div class="po-lines" id="lines"></div>';
        var cj = V3.cajon([{ title: "Por estado", items: Object.keys(DD.STATES).map(function (k) { return { label: DD.STATES[k].name, icon: "list", onClick: function () { st.state = st.state === k ? null : k; draw(); } }; }) },
          { title: "Más filtros", items: [{ label: "Atrasados", icon: "clock", onClick: function () { st.late = !st.late; draw(); } }, { label: "Por proveedor", icon: "truck", onClick: pickSup }, { label: "Sacar los filtros", icon: "x", onClick: clear }] }]);
        $(".po-head .d-title", m).appendChild(cj);
        $("[data-new]", m).onclick = function () { V3.goWith("purchase-order", { id: "new" }); };
        var bw = $("[data-w]", m); if (bw) bw.onclick = function () { st.waiting = !st.waiting; draw(); };
        var bl = $("[data-l]", m); if (bl) bl.onclick = function () { st.late = !st.late; draw(); };
        var q = $("#oq", m); if (q) q.addEventListener("input", function () { st.q = q.value; draw(); });
        V3.markList($("#lines", m), ".po-sheet", { onEnter: function (el) { el.click(); } });
        draw();
      }
    });
    function late(o) { return DD.waiting(o) && o.days > DD.ATRASADO; }
    function clear() { st = { waiting: false, late: false, state: null, sid: null, q: "" }; var q = $("#oq", main); if (q) q.value = ""; draw(); }
    function pickSup() {
      var sids = []; list.forEach(function (o) { if (sids.indexOf(o.sid) < 0) sids.push(o.sid); });
      var s = V3.sheet({ title: "¿De qué proveedor?", width: 480, foot: false, body: '<div class="po-sup-pick">' + sids.map(function (sid) { return '<button class="btn" data-s="' + sid + '">' + esc(DD.sup(sid).name) + "</button>"; }).join("") + "</div>" });
      $$("[data-s]", s.el).forEach(function (b) { b.onclick = function () { st.sid = b.getAttribute("data-s"); s.close(); draw(); }; });
    }
    function draw() {
      var bw = $("[data-w]", main), bl = $("[data-l]", main);
      if (bw) bw.setAttribute("aria-pressed", st.waiting); if (bl) bl.setAttribute("aria-pressed", st.late);
      var L = list.filter(function (o) {
        if (st.waiting && !DD.waiting(o)) return false; if (st.late && !late(o)) return false; if (st.state && o.state !== st.state) return false; if (st.sid && o.sid !== st.sid) return false;
        if (st.q) { var hay = D.norm(DD.sup(o.sid).name + " " + o.lines.map(function (l) { return D.product(l[0]).desc; }).join(" ")); if (!D.norm(st.q).split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; })) return false; }
        return true;
      });
      var box = $("#lines", main);
      if (!list.length) { box.innerHTML = '<div class="po-empty"><span class="rope"></span><span class="hand">No hay pedidos colgados</span><span>Armá uno de cero, o mirá lo que hay para comprar.</span><button class="btn" data-go="to-buy">' + icon("list") + "Ir a «Para comprar»</button></div>"; return; }
      if (!L.length) { box.innerHTML = '<div class="empty-hint"><span class="hand">Ningún pedido así</span><button class="btn sm" data-clear>' + icon("x") + "Sacar los filtros</button></div>"; $("[data-clear]", box).onclick = clear; return; }
      var per = PH ? 2 : 4, html = "";
      for (var i = 0; i < L.length; i += per) {
        html += '<div class="po-line"><span class="rope"></span>' + L.slice(i, i + per).map(function (o, j) { return sheet(o, i + j); }).join("") + "</div>";
      }
      box.innerHTML = html;
      $$(".po-sheet", box).forEach(function (b) { b.onclick = function () { V3.goWith("purchase-order", { id: b.getAttribute("data-id") }); }; });
    }
    function sheet(o, i) {
      var S = DD.sup(o.sid), arrived = o.lines.filter(function (l) { return l[2] >= l[1]; }).length, isLate = late(o);
      return '<button class="po-sheet ' + o.state + '" data-id="' + o.id + '" style="--r:' + ((i % 4) - 1.5) * 1.6 + "deg;--d:" + i * 50 + 'ms">' + V3.dart.pin() +
        '<span class="po-paper"><span class="po-no print">Pedido N.º ' + o.id + '</span><b class="hand">' + esc(S.name) + "</b>" +
        '<span class="po-date print">' + (o.sent ? "Enviado " + o.sent[1].split(" ")[0] : "Armado " + o.made[1]) + "</span>" +
        '<span class="po-n">' + o.lines.length + " renglones" + (o.state !== "draft" && o.state !== "cancelled" ? " · llegaron " + arrived : "") + "</span>" +
        stamp(o.state, "po-stamp") +
        (DD.waiting(o) ? '<span class="po-cal"><span class="ring"></span><b class="print">' + o.days + "</b><small>" + (o.days === 1 ? "día" : "días") + "</small></span>" : "") +
        (isLate ? '<span class="po-late">ATRASADO</span>' : "") + "</span></button>";
    }
  }

  /* ================================================================ El pedido: la nota del talonario */
  function orderScreen() {
    var id = V3.param("id") || ({ draft: "0158", sent: "0157", late: "0156", partial: "0155", cancelled: "0153", short: "0152", "new": "new" })[C] || "0158";
    var o;
    if (id === "new") {
      var sid = V3.param("sid");
      if (sid) { var g = DD.TO_BUY.filter(function (x) { return x.sid === sid; })[0]; o = { id: "0159", sid: sid, state: "draft", made: [V3.me().name, "hoy 12:04"], lines: (g ? g.rows.filter(function (r) { return r.sug > 0; }) : []).map(function (r) { var cl = r.why.filter(function (w) { return w[0] === "cust"; })[0]; return [r.pid, r.sug, 0, cl ? cl[1] : null]; }), fresh: true }; }
      else o = { id: "0159", sid: null, state: "draft", made: [V3.me().name, "hoy 12:04"], lines: [], fresh: true };
    } else o = JSON.parse(JSON.stringify(DD.order(id) || DD.order("0158")));
    var main, canEdit = function () { return o.state === "draft" && BUY; };
    V3.screen({
      id: "purchase-order", drawer: BUY ? "purchase-orders" : "receive", title: PH ? "El pedido" : "El pedido " + o.id, perm: ["Encargar compras", "Recibir mercadería"],
      cases: [["draft", "Borrador"], ["new", "De cero: falta el proveedor"], ["sent", "Enviado"], ["late", "Enviado y atrasado"], ["partial", "Recibido en parte"], ["cancelled", "Cancelado"], ["short", "Cerrado incompleto"]],
      render: function (m) { main = m; m.classList.add("od-screen"); draw(); }
    });
    function draw() {
      var S = o.sid ? DD.sup(o.sid) : null, sent = o.state !== "draft", isLate = DD.waiting(o) && o.days > DD.ATRASADO;
      var est = o.lines.reduce(function (a, l) { var c = cost(l[0]); return a + (c ? c * l[1] : 0); }, 0);
      var paper = '<article class="od-paper' + (sent ? " inked" : " pencil") + '" id="paper"><span class="od-perf"></span>' +
        '<header class="od-top"><div><span class="print od-biz">' + esc(D.BUSINESS ? "" : "") + "FERREBRESS · Av. 7 N.º 1234, La Plata</span>" +
        '<h2 class="hand">Nota de pedido <span class="print">N.º ' + o.id + "</span></h2></div>" + (o.state === "draft" ? '<span class="od-draft hand">borrador</span>' : stamp(o.state, "od-stamp")) + "</header>" +
        '<div class="od-to">' + (S ? "<span>Para</span><b>" + esc(S.name) + "</b>" + (S.phone ? '<a class="fy-phone" href="tel:' + esc(S.phone.replace(/\s/g, "")) + '">' + icon("phone") + esc(S.phone) + "</a>" : "") :
          '<span>Para</span><button class="btn main" data-pick-sup data-key="P">' + icon("truck") + "Elegir el proveedor</button>") + "</div>" +
        '<div class="od-meta print">' + metaLines(isLate) + "</div>" +
        '<div class="od-rows" id="rows"></div>' +
        (COSTS && o.lines.length ? '<div class="od-total print"><span>Costo estimado</span><b>' + money(est) + "</b></div>" : "") + "</article>";
      main.innerHTML = '<div class="od-desk">' + paper + '<aside class="od-side" id="side"></aside></div>';
      drawRows(); drawSide();
      var ps = $("[data-pick-sup]", main); if (ps) ps.onclick = pickSupplier;
      if (o.fresh && o.lines.length) { var pp = $("#paper", main); pp.classList.add("anim-drop"); }
    }
    function metaLines(isLate) {
      var L = ["Armó " + esc(o.made[0]) + ", " + o.made[1]];
      if (o.sent) L.push("Mandó " + esc(o.sent[0]) + ", " + o.sent[1] + " · por " + o.sent[2]);
      if (DD.waiting(o)) L.push("Lleva " + o.days + (o.days === 1 ? " día" : " días") + (isLate ? ' <span class="po-late inline">ATRASADO</span>' : ""));
      if (o.end) L.push((o.state === "cancelled" ? "Canceló " : "Cerró ") + esc(o.end[0]) + ", " + o.end[1] + (o.end[2] ? " · «" + esc(o.end[2]) + "»" : ""));
      return L.map(function (x) { return "<div>" + x + "</div>"; }).join("");
    }
    function drawRows() {
      var box = $("#rows", main), sent = o.state !== "draft";
      box.style.setProperty("--cols", PH ? "1fr" : "96px minmax(0, 1fr) 170px" + (sent ? " 90px" : "") + (COSTS ? " 100px" : ""));
      if (!o.lines.length) { box.innerHTML = '<div class="od-blank hand">' + (o.sid ? "La hoja está en blanco: sumá un producto" : "Primero, ¿a quién le pedís?") + "</div>"; return; }
      box.innerHTML = '<div class="od-row od-th print"><span>Código</span><span>Descripción</span><span>Cantidad</span>' + (sent ? "<span>Llegó</span>" : "") + (COSTS ? "<span>Costo</span>" : "") + "</div>";
      o.lines.forEach(function (l, i) {
        var p = D.product(l[0]), code = ((p.s || []).filter(function (x) { return x.sid === o.sid; })[0] || {}).code || p.code, pack = p.pack, c = cost(l[0]);
        var q = canEdit() ? '<span class="stepper"><button data-d="-1">' + icon("minus") + '</button><input value="' + (pack ? l[1] / pack : DD.qtyStr(l[1])) + '" inputmode="decimal"><span class="unit">' + (pack ? (l[1] / pack === 1 ? "caja" : "cajas") : esc(p.unit)) + '</span><button data-d="1">' + icon("plus") + "</button></span>" + (pack ? '<small class="print od-u">' + l[1] + " " + esc(p.unit) + "</small>" : "")
          : '<b class="hand od-q">' + DD.qtyLabel(p, l[1]) + "</b>";
        var front = '<span class="print od-code">' + esc(code) + '</span><span class="od-desc">' + esc(p.desc) + (l[3] ? custTag("para " + l[3]) : "") + "</span><span class=\"od-qcell\">" + q + "</span>" +
          (sent ? '<span class="od-got print' + (l[2] >= l[1] ? " full" : l[2] ? " part" : "") + '">' + (o.state === "cancelled" ? "—" : DD.qtyStr(l[2]) + (l[2] < l[1] && o.state !== "received" ? '<small>falta ' + DD.qtyStr(l[1] - l[2]) + "</small>" : " ✓")) + "</span>" : "") +
          (COSTS ? '<span class="print od-c">' + (c != null ? money(c * l[1]) : "—") + "</span>" : "");
        var el = canEdit() ? V3.flipRow(front, [{ label: "Quitarlo", icon: "trash", tone: "red", onClick: function () { removeLine(i); } }], { id: l[0], cls: "od-row", backTitle: "Este renglón" }) : h('<div class="od-row card-less" data-id="' + l[0] + '">' + front + "</div>");
        box.appendChild(el);
        if (canEdit()) {
          var inp = $("input", el);
          $$("[data-d]", el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var n = Math.max(pack ? 1 : 1, (Number(String(inp.value).replace(",", ".")) || 0) + Number(b.getAttribute("data-d"))); setQ(i, pack ? n * pack : n, inp); }; });
          inp.addEventListener("change", function () { var n = Number(String(inp.value).replace(",", ".")); if (!(n > 0)) { inp.value = pack ? l[1] / pack : l[1]; V3.note("La cantidad tiene que ser más que 0. Para sacarlo, dalo vuelta y «Quitarlo»."); return; } setQ(i, pack ? n * pack : n, inp); });
        }
      });
      V3.markList(box, ".od-row:not(.od-th)", { onEnter: function (el) { var i = $("input", el); if (i) { i.focus(); i.select(); } } });
    }
    function setQ(i, n, inp) {
      var old = o.lines[i][1]; o.lines[i][1] = n; var p = D.product(o.lines[i][0]);
      inp.value = p.pack ? n / p.pack : DD.qtyStr(n);
      drawRows();
      V3.done("Guardado: " + DD.qtyLabel(p, n) + ".", function () { o.lines[i][1] = old; drawRows(); });
    }
    function removeLine(i) {
      var l = o.lines.splice(i, 1)[0]; drawRows();
      V3.done("Quitaste " + esc(D.product(l[0]).desc) + ".", function () { o.lines.splice(i, 0, l); drawRows(); });
    }
    function drawSide() {
      var side = $("#side", main), S = o.sid ? DD.sup(o.sid) : null, html = "";
      if (canEdit() && o.sid) {
        html += '<div class="od-add card"><b>' + (PH ? "Sumar" : "Sumar un producto de " + esc(S.name)) + '</b><div class="search-row"><label class="field" data-key="S">' + icon("search") + '<input id="addq" placeholder="Buscar" autocomplete="off"></label>' +
          '<button class="gun-btn" data-key="E" data-scan title="Escanear (Alt + E)">' + V3.art.gun() + "<span>Escanear</span></button></div><div class=\"od-found\" id=\"found\"></div></div>" +
          '<button class="od-send" data-key="W" data-send data-needs-net' + (o.lines.length ? "" : " disabled") + ">" + V3.dart.plane() + '<span><b>Mandar por WhatsApp</b><small>Antes ves el texto tal como sale</small></span></button>';
      } else if (DD.waiting(o)) {
        if (RECV) html += '<button class="od-recv" data-key="R" data-recv>' + V3.dart.gate() + "<b>Recibir</b><small>" + (PH ? "Lo que llegó de este pedido" : "Cargar lo que llegó de este pedido") + "</small></button>";
        if (BUY) html += '<button class="btn" data-resend data-needs-net>' + icon("refresh") + "Volver a mandar</button>";
      }
      if (o.purchases && o.purchases.length) html += '<div class="od-stapled"><span class="od-staple"></span><b>' + (PH ? "Lo recibido" : "Lo que se recibió contra este pedido") + "</b>" + o.purchases.map(function (pid) {
        var P = DD.purchase(pid) || { doc: ["remito", "R 0002-00003120"], date: "20/11", by: "Lucía Ferreyra" }; return '<button class="od-remito" data-go-p="' + pid + '"><span class="print">' + DD.DOC[P.doc[0]] + " " + esc(P.doc[1]) + "</span><small>" + P.date + " · " + esc(P.by) + "</small></button>"; }).join("") + "</div>";
      var groups = [];
      if (BUY) {
        var its = [{ label: "Bajar en PDF", sub: "La nota de pedido para imprimir o mandar por mail", icon: "download", needsNet: true, onClick: pdf }];
        if (o.state === "draft") its.push({ label: "Borrar el borrador", icon: "trash", onClick: delDraft });
        if (o.state === "sent") its.push({ label: "Cancelarlo", icon: "x", needsNet: true, onClick: function () { endSheet("cancelled"); } });
        if (o.state === "partial") its.push({ label: "Cerrarlo como incompleto", sub: "Lo que falta ya no va a llegar", icon: "check", needsNet: true, onClick: function () { endSheet("short"); } });
        groups.push({ title: "El pedido", items: its });
      }
      side.innerHTML = html;
      if (groups.length) side.appendChild(V3.cajon(groups));
      var b;
      if ((b = $("[data-send]", side))) b.onclick = sendSheet;
      if ((b = $("[data-resend]", side))) b.onclick = sendSheet;
      if ((b = $("[data-recv]", side))) b.onclick = function () { V3.goWith("receive-goods", { order: o.id }); };
      if ((b = $("[data-scan]", side))) b.onclick = function () { V3.scanner({ continuous: true, onRead: function (code) { var p = D.BARCODES[code]; if (p) addProduct(p); else V3.note("Ningún producto tiene el código " + code + "."); } }); };
      $$("[data-go-p]", side).forEach(function (x) { x.onclick = function () { V3.goWith("purchase", { id: x.getAttribute("data-go-p") }); }; });
      var aq = $("#addq", side); if (aq) aq.addEventListener("input", function () {
        var f = $("#found", side), L = aq.value.trim() ? D.search(aq.value).filter(function (p) { return !p.kind && (p.s || []).some(function (x) { return x.sid === o.sid; }); }).slice(0, 4) : [];
        f.innerHTML = L.map(function (p) { return '<button class="od-hit" data-pid="' + p.id + '">' + DD.thumb(p) + "<span>" + esc(p.desc) + "</span>" + icon("plus") + "</button>"; }).join("") || (aq.value.trim() ? '<small class="muted">' + esc(S.name) + " no vende nada así.</small>" : "");
        $$("[data-pid]", f).forEach(function (x) { x.onclick = function () { addProduct(D.product(x.getAttribute("data-pid"))); aq.value = ""; f.innerHTML = ""; aq.focus(); }; });
      });
    }
    function addProduct(p) {
      if (!(p.s || []).some(function (x) { return x.sid === o.sid; })) { V3.note(esc(DD.sup(o.sid).name) + " no vende " + esc(p.desc) + "."); return; }
      var ex = o.lines.filter(function (l) { return l[0] === p.id; })[0];
      if (ex) ex[1] += p.pack || 1; else o.lines.push([p.id, p.pack || 1, 0]);
      drawRows(); drawSide();
      V3.done("Sumaste " + esc(p.desc) + ".", function () { if (ex) ex[1] -= p.pack || 1; else o.lines.pop(); drawRows(); drawSide(); });
    }
    function textOf() {
      return "*Ferrebress* · Nota de pedido N.º " + o.id + "\n" + "Fecha: 8/12/2026\n\n" + o.lines.map(function (l) {
        var p = D.product(l[0]), code = ((p.s || []).filter(function (x) { return x.sid === o.sid; })[0] || {}).code || p.code; return "• " + code + " · " + p.desc + " · " + DD.qtyLabel(p, l[1]);
      }).join("\n") + "\n\nGracias.";
    }
    function sendSheet() {
      var S = DD.sup(o.sid);
      var s = V3.sheet({ title: o.state === "draft" ? "Así sale el pedido" : "Volver a mandar", width: 600, cls: "od-send-sheet",
        body: '<div class="od-phone"><div class="od-chat-head">' + icon("person") + "<b>" + esc(S.name) + "</b><small>" + esc(S.phone) + '</small></div><div class="od-chat"><div class="od-bubble">' + esc(textOf()).replace(/\n/g, "<br>") + '<small>12:04 ✓</small></div></div></div>' +
          ((window.CAT.SUP[o.sid] || {}).whatsapp === false ? '<div class="alert amber">' + icon("info") + "<span>Este proveedor no tiene WhatsApp cargado: mandalo en PDF.</span></div>" : "") +
          '<p class="muted small">' + (PH ? "Sin costos. Después, no se edita." : "Va con el nombre del negocio, la fecha, y por renglón el código, la descripción y la cantidad, sin costos. Una vez mandado ya no se edita: se vuelve a mandar.") + "</p>",
        foot: '<button class="btn" data-pdf>' + icon("download") + 'En PDF</button><button class="btn main" data-wa>' + icon("chat") + "Abrir WhatsApp y mandar</button>" });
      $("[data-pdf]", s.el).onclick = function () { s.close(); markSent("PDF"); };
      $("[data-wa]", s.el).onclick = function () { s.close(); markSent("WhatsApp"); };
    }
    function markSent(how) {
      if (o.state !== "draft") { V3.note("Se volvió a mandar por " + how + "."); return; }
      var plane = h('<div class="od-fly">' + V3.dart.plane() + "</div>"); document.body.appendChild(plane); setTimeout(function () { plane.remove(); }, 900);
      var old = JSON.parse(JSON.stringify(o));
      o.state = "sent"; o.sent = [V3.me().name, "hoy 12:05", how]; o.days = 0;
      setTimeout(function () { draw(); var stp = $(".od-stamp", main); if (stp) stp.classList.add("stamp-down"); }, 350);
      V3.done("Pedido " + o.id + " enviado por " + how + ".", function () { o = old; draw(); });
    }
    function pdf() { V3.busy(null, 800).then(function () { V3.note("Se bajó «Pedido " + o.id + " " + (o.sid ? DD.sup(o.sid).name : "") + ".pdf»."); }); }
    function delDraft() {
      var s = V3.sheet({ title: "¿Borrar el borrador?", width: 440, body: "<p>Se tira la hoja con sus " + o.lines.length + " renglones.</p>", foot: '<button class="btn" data-n>No</button><button class="btn danger" data-y>' + icon("trash") + "Borrar</button>" });
      $("[data-n]", s.el).onclick = function () { s.close(); };
      $("[data-y]", s.el).onclick = function () { s.close(); $("#paper", main).classList.add("anim-crumple"); setTimeout(function () { V3.go("purchase-orders"); }, 600); };
    }
    function endSheet(to) {
      var s = V3.sheet({ title: to === "cancelled" ? "¿Cancelar el pedido?" : "¿Cerrarlo como incompleto?", width: 480,
        body: "<p>" + (to === "cancelled" ? "El proveedor ya no lo manda." : "Lo que falta ya no va a llegar: deja de esperarse.") + '</p><label class="field"><input id="why" placeholder="El motivo, si querés"></label>',
        foot: '<button class="btn" data-n>No</button><button class="btn danger" data-y>' + (to === "cancelled" ? "Cancelarlo" : "Cerrarlo") + "</button>" });
      $("[data-n]", s.el).onclick = function () { s.close(); };
      $("[data-y]", s.el).onclick = function () { var old = JSON.parse(JSON.stringify(o)); o.state = to; o.end = [V3.me().name, "hoy 12:06", $("#why", s.el).value]; s.close(); draw(); var stp = $(".od-stamp", main); if (stp) stp.classList.add("stamp-down"); V3.done(to === "cancelled" ? "Pedido cancelado." : "Pedido cerrado incompleto.", function () { o = old; draw(); }); };
    }
    function pickSupplier() {
      var sids = Object.keys(D.SUPPLIERS).filter(function (k) { return k !== "own" && !D.SUPPLIERS[k].inactive; });
      var s = V3.sheet({ title: "¿A quién le pedís?", width: 620, foot: false, body: '<div class="tb-move">' + sids.map(function (k) { return '<button class="tb-move-pad" data-s="' + k + '"><span class="spiral"></span><b>' + esc(DD.sup(k).name) + "</b><small>" + esc(DD.sup(k).phone || "") + "</small></button>"; }).join("") + "</div>" });
      $$("[data-s]", s.el).forEach(function (b) { b.onclick = function () { o.sid = b.getAttribute("data-s"); s.close(); draw(); V3.note("Guardado como borrador: ya podés sumar productos."); }; });
    }
  }
})();
