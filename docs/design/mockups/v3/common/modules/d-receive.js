/* Bloque D · Recibir: «Recibir», «Recibir mercadería» y «La compra» (11 · pantallas 4 a 6).

   receive        El portón de carga y descarga. Se toca el portón (sube la persiana) para recibir. A la vereda,
                  las cajas de los pedidos que esperan mercadería, cada una con su proveedor y sus días; al costado,
                  las recepciones a medio cargar, en su tablilla. Abajo, el bibliorato con las compras recibidas:
                  facturas (papel blanco con la franja), remitos (copia rosa) y lo que vino sin comprobante (papel
                  madera), con sus sellos.
   receive-goods  La mesa de recepción: a la izquierda, el papel que trajo el camionero (la foto, de quién es y el
                  comprobante); en el medio, lo que bajó del camión, caja por caja (cuánto llegó, cuánto roto, su
                  pasillo); a la derecha, el remito de recepción que se va escribiendo solo, con el botón que dice
                  lo que va a pasar. En el celular, un paso por vez, con las cajitas de los pasos arriba.
   purchase       La compra archivada: el comprobante en su carpeta, con los sellos. Al remito se le abrocha la
                  factura (la abrochadora); anular es el sello rojo «ANULADA». */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, DD = V3.D, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, money = V3.money, PH = V3.device === "phone";
  var C = V3.S["case"], SCREEN = document.body.getAttribute("data-screen");
  var COSTS = V3.can("Ver costos"), DEBT = V3.can("Ver la deuda con proveedores") || V3.can("Registrar pagos a proveedores") || V3.can("Ver la ganancia");
  var RECV = V3.can("Recibir mercadería"), VOID = V3.can("Anular compras");
  var ONLINE = V3.online();
  function markHTML(k) { var M = DD.MARKS[k]; return '<span class="mark ' + M[1] + '">' + M[0] + "</span>"; }
  function docCls(d) { return d === "remito" ? "remito" : d === "none" ? "none" : "invoice"; }

  if (SCREEN === "receive") receive();
  else if (SCREEN === "receive-goods") receiveGoods();
  else purchase();

  /* ================================================================ Recibir: el portón */
  function receive() {
    var main, st = { q: "" };
    var empty = C === "empty";
    V3.screen({
      id: "receive", title: "Recibir", perm: ["Recibir mercadería", "Anular compras"],
      cases: [["empty", "Todavía no se recibió nada"]],
      render: function (m) {
        main = m; m.classList.add("rv-screen");
        var waiting = empty ? [] : DD.ORDERS.filter(DD.waiting), half = empty ? [] : DD.HALF;
        var gate = RECV ? '<button class="rv-gate" data-key="R" data-recv>' + V3.dart.gate() + "<b>" + (ONLINE ? "Recibir mercadería" : "Recibir a mano") + "</b><small>" + (ONLINE ? (PH ? "Con o sin pedido" : "Sin pedido, o tocá una caja de la vereda") : "Sin pedido: queda guardada y sale sola") + "</small></button>" : "";
        var wait = waiting.length && RECV ? '<section class="rv-sidewalk' + (ONLINE ? "" : " net-gray") + '"><h3 class="rv-h">' + (PH ? "Esperan mercadería" : "En la vereda: los pedidos que esperan mercadería") + '</h3><div class="rv-parcels">' + waiting.map(function (o, i) {
          var falta = o.lines.filter(function (l) { return l[2] < l[1]; }).length;
          return '<button class="rv-parcel" data-order="' + o.id + '" style="--r:' + ((i % 3) - 1) * 2 + 'deg"><span class="tapeline"></span><span class="rv-label"><b>' + esc(DD.sup(o.sid).name) + '</b><small class="print">Pedido ' + o.id + "</small><small>" + (o.state === "partial" ? "falta de " + falta + (falta === 1 ? " renglón" : " renglones") : o.lines.length + " renglones") + "</small></span>" +
            '<span class="rv-days' + (o.days > DD.ATRASADO ? " late" : "") + '"><b class="print">' + o.days + "</b>días</span></button>";
        }).join("") + "</div></section>" : "";
        var halfH = half.length && RECV ? '<section class="rv-half' + (ONLINE ? "" : " net-gray") + '"><h3 class="rv-h">A medio cargar</h3><div class="rv-boards" id="half"></div></section>' : "";
        m.innerHTML = '<div class="rv-top">' + gate + '<div class="rv-out">' + wait + halfH + "</div></div>" +
          '<section class="rv-archive"><div class="rv-arch-head"><h3 class="rv-h">' + (PH ? "Lo recibido" : "El bibliorato: lo que ya se recibió") + '</h3><label class="field" data-key="B">' + icon("search") + '<input id="rq" placeholder="' + (PH ? "Proveedor, número o producto" : "Buscar por proveedor, número de comprobante o producto") + '" autocomplete="off"></label></div>' +
          '<div class="rv-binder"><span class="rv-rings"></span><div class="rv-docs" id="docs"></div></div></section>';
        if (half.length && RECV) {
          var hb = $("#half", m);
          half.forEach(function (x) {
            var front = V3.dart.clipboard(x.done, x.of) + '<span class="rv-hb"><b>' + (x.sid ? esc(DD.sup(x.sid).name) : "Sin proveedor todavía") + "</b><small>" + (x.order ? "Pedido " + x.order + " · " : "") + (x.of ? x.done + " de " + x.of + " renglones" : x.photo ? "con la foto leída" : "") + "</small><small>" + esc(x.by) + ", " + x.at + '</small></span><button class="btn sm" data-resume="' + x.id + '">' + icon("next") + "Retomar</button>";
            var el = V3.flipRow(front, [{ label: "Descartarla", icon: "trash", tone: "red", onClick: function () { discard(x, el); } }], { id: x.id, cls: "rv-board", backTitle: "Esta recepción" });
            hb.appendChild(el);
          });
        }
        var b = $("[data-recv]", m); if (b) b.onclick = function () { b.classList.add("open"); setTimeout(function () { V3.goWith("receive-goods", {}); }, 380); };
        $$("[data-order]", m).forEach(function (x) { x.onclick = function () { V3.goWith("receive-goods", { order: x.getAttribute("data-order") }); }; });
        $$("[data-resume]", m).forEach(function (x) { x.onclick = function (e) { e.stopPropagation(); V3.goWith("receive-goods", { order: "0157", resume: "1" }); }; });
        $("#rq", m).addEventListener("input", function () { st.q = this.value; docs(); });
        V3.markList($("#docs", m), ".rv-doc", { onEnter: function (el) { el.click(); } });
        if (RECV) m.appendChild(V3.cajon([{ title: "A medio cargar", items: half.map(function (x) { return { label: "Descartar la de " + (x.sid ? DD.sup(x.sid).name : "sin proveedor"), icon: "trash", onClick: function () { discard(x, $('.rv-board[data-id="' + x.id + '"]', m)); } }; }) }]));
        docs();
      }
    });
    function discard(x, el) {
      var s = V3.sheet({ title: "¿Descartarla?", width: 440, body: "<p>Se pierde lo cargado de " + (x.sid ? esc(DD.sup(x.sid).name) : "esta recepción") + ". No se movió nada del stock.</p>", foot: '<button class="btn" data-n>No</button><button class="btn danger" data-y>' + icon("trash") + "Descartar</button>" });
      $("[data-n]", s.el).onclick = function () { s.close(); };
      $("[data-y]", s.el).onclick = function () { s.close(); if (el) { el.classList.add("anim-crumple"); setTimeout(function () { el.hidden = true; }, 500); } V3.done("Recepción descartada.", function () { if (el) { el.hidden = false; el.classList.remove("anim-crumple"); } }); };
    }
    function docs() {
      var box = $("#docs", main), L = (empty ? [] : DD.PURCHASES).filter(function (P) {
        if (!st.q) return true; var hay = D.norm(DD.sup(P.sid).name + " " + P.doc[1] + " " + P.lines.map(function (l) { return l[0] ? D.product(l[0]).desc : l[4]; }).join(" "));
        return D.norm(st.q).split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
      });
      if (empty) { box.innerHTML = '<div class="empty-hint"><span class="hand">Todavía no se recibió nada</span><span>' + (RECV ? "Tocá el portón cuando llegue el camión." : "Acá van a aparecer las compras recibidas.") + "</span></div>"; return; }
      if (!L.length) { box.innerHTML = '<div class="empty-hint"><span class="hand">Nada con «' + esc(st.q) + '»</span></div>'; return; }
      box.innerHTML = L.map(function (P) {
        var gray = !ONLINE && P.marks.indexOf("unsent") < 0;
        return '<button class="rv-doc ' + docCls(P.doc[0]) + (gray ? " net-gray" : "") + (P.marks.indexOf("void") >= 0 ? " void" : "") + '" data-id="' + P.id + '"><span class="rv-doc-band"></span>' +
          '<span class="rv-doc-kind print">' + DD.DOC[P.doc[0]] + "</span><b>" + esc(DD.sup(P.sid).name) + '</b><span class="print rv-doc-no">' + esc(P.doc[0] === "none" ? "—" : P.doc[1]) + "</span>" +
          '<span class="rv-doc-when">' + P.date + " · " + esc(P.by) + '</span><span class="rv-doc-marks">' + P.marks.map(markHTML).join("") + "</span></button>";
      }).join("");
      $$(".rv-doc", box).forEach(function (b) { b.onclick = function () { V3.goWith("purchase", { id: b.getAttribute("data-id") }); }; });
    }
  }

  /* ================================================================ Recibir mercadería: la mesa de recepción */
  function receiveGoods() {
    var orderId = V3.param("order") || (C === "nophoto" || C === "ai-off" || !ONLINE ? null : "0157");
    if (!ONLINE) orderId = null;
    var order = orderId ? DD.order(orderId) : null;
    var st = {
      photo: C === "nophoto" || C === "ai-off" || !ONLINE ? "none" : C === "reading" ? "reading" : "read",
      sid: order ? order.sid : (C === "nophoto" || !ONLINE ? null : "ace"),
      doc: C === "nophoto" || !ONLINE ? null : "A", no: C === "nophoto" || !ONLINE ? "" : "0003-00045677", date: "8/12/2026", terms: 15,
      other: 1250, disc: 0, done: C === "done", step: 0, row: 0
    };
    if (PH) { var m0 = /^step-(\d)$/.exec(C || ""); st.step = m0 ? Number(m0[1]) - 1 : 0; if (C === "done") st.step = 5; if (C === "invalid") st.step = 5; }
    var rows = [];
    function line(pid, ordered, got, broken, price, extra) { var p = D.product(pid); return Object.assign({ pid: pid, ordered: ordered, got: got, broken: broken || 0, price: price, sector: p ? p.sector : null, boxes: !!(p && p.pack && got % p.pack === 0) }, extra || {}); }
    if (st.photo !== "none") {
      rows = [line("plugs", 24, 24, 0, 4900, { listPrice: 4480 }), line("pliers", 2, 2, 0, 18560, { cust: "Ramón Quiroga" }), line("tape", 6, 4, 1, 9920), line("hammer", 3, 3, 0, 21200),
        line("wrench2", 0, 2, 0, 8200, { extra: true }), { pid: null, desc: "MECHA WIDIA 6MM X5", ordered: 0, got: 5, broken: 0, price: 3100, unknown: C !== "done", photoDesc: true }];
      if (!order) rows.forEach(function (r) { r.ordered = 0; delete r.cust; });
      if (C === "reading") rows = [];
    }
    if (C === "done") rows[5].nop = true;
    var main;
    V3.screen({
      id: "receive-goods", drawer: "receive", title: PH ? "Recibir" : "Recibir mercadería", perm: "Recibir mercadería",
      cases: PH ? [["step-1", "Paso 1: la foto"], ["step-2", "Paso 2: de quién es"], ["step-3", "Paso 3: el comprobante"], ["step-4", "Paso 4: los renglones"], ["step-6", "Paso 6: confirmar"], ["reading", "Leyendo la foto"], ["ai-off", "La foto no se puede usar"], ["nophoto", "Sin pedido y sin foto"], ["invalid", "Falta elegir un producto"], ["done", "Recibido: avisar a los clientes"]]
        : [["nophoto", "Sin pedido y sin foto"], ["reading", "Leyendo la foto"], ["ai-off", "La foto no se puede usar"], ["invalid", "Falta elegir un producto"], ["done", "Recibido: avisar a los clientes"]],
      render: function (m) { main = m; m.classList.add("rg-screen"); if (PH) phoneDraw(); else deskDraw(); if (C === "reading") readFake(); if (C === "invalid" && !PH) setTimeout(confirm, 400); }
    });

    /* ---------- las cuentas ---------- */
    function sums() {
      var ok = rows.filter(function (r) { return r.pid && !r.unknown; });
      var neto = rows.reduce(function (a, r) { return a + (r.price || 0) * r.got; }, 0);
      var iva = Math.round(neto * 0.21), total = neto + iva + st.other - st.disc;
      return {
        recv: ok.filter(function (r) { return r.got - r.broken > 0; }).length,
        faulty: rows.reduce(function (a, r) { return a + (r.broken || 0); }, 0),
        nop: rows.filter(function (r) { return r.nop; }).length,
        unknown: rows.filter(function (r) { return r.unknown; }).length,
        missing: order ? order.lines.filter(function (l) { var r = rows.filter(function (x) { return x.pid === l[0]; })[0]; return !r || r.got < l[1] - l[2]; }) : [],
        neto: neto, iva: iva, total: total, typed: C === "invalid" ? total + 4000 : total, any: rows.some(function (r) { return r.got > 0 || r.nop; })
      };
    }
    function buttonText(S) {
      if (!ONLINE) return "Guardar en este dispositivo";
      if (st.doc && st.doc !== "remito" && st.doc !== "none" && (COSTS || DEBT)) return "Recibir <small>· suma " + money(S.typed) + " a la deuda</small>";
      return "Recibir <small>" + S.recv + (S.recv === 1 ? " producto entra" : " productos entran") + " al stock</small>";
    }

    /* ---------- la computadora: una sola mesa que se baja, con el remito de recepción a la vista ---------- */
    function deskDraw() {
      main.innerHTML = '<div class="rg-desk"><div class="rg-scroll" id="scroll"><section class="rg-paperwork" id="papers"></section><section class="rg-unload"><div class="rg-unload-head"><h3 class="rv-h">Lo que bajó del camión</h3>' +
        '<div class="rg-add"><button class="btn sm" data-add data-key="S">' + icon("search") + "Sumar un renglón</button><button class=\"btn sm\" data-nop data-key=\"N\">" + icon("box") + "Sin producto</button>" +
        '<button class="gun-btn sm" data-scan data-key="E" title="Escanear lo que llegó (Alt + E)">' + V3.art.gun() + "<span>Escanear</span></button></div></div><div class=\"rg-rows\" id=\"rows\"></div></section></div>" +
        '<aside class="rg-ticket-col"><div id="ticket" class="rg-tk"></div></aside></div>';
      papers(); drawRows(); ticket();
      $("[data-add]", main).onclick = addRowSheet; $("[data-nop]", main).onclick = nopSheet;
      $("[data-scan]", main).onclick = scan;
      V3.markList($("#rows", main), ".rg-row", { onEnter: function (el) { var i = $("input", el); if (i) { i.focus(); i.select(); } } });
      $(".rg-ticket-col", main).appendChild(V3.cajon([{ title: "Esta recepción", items: [{ label: "Descartarla", sub: "No se mueve nada", icon: "trash", onClick: discardAll }, { label: "Salir sin confirmar", sub: "Queda a medio cargar", icon: "back", onClick: function () { V3.go("receive"); } }] }]));
    }
    function papers() {
      var box = $("#papers", main);
      box.innerHTML = '<div class="rg-photo" id="photo">' + photoHTML() + '</div><div class="rg-docs"><div class="rg-who" id="who">' + whoHTML() + '</div><div class="rg-doc" id="doc">' + docHTML() + "</div></div>";
      wirePapers(box);
    }
    function photoHTML() {
      if (st.photo === "reading") return '<div class="rg-polaroid reading"><span class="rg-fake-remito"></span><span class="rg-scanline"></span></div><div class="rg-read"><b>Leyendo la foto…</b><div class="bolt run" style="--w:200px"><span class="nut"></span></div><button class="btn sm ghost" data-cancel-read>Cancelar</button></div>';
      if (st.photo === "read") return '<div class="rg-polaroid"><span class="rg-fake-remito"><i></i><i></i><i></i><i></i><i></i><i></i></span><small class="hand">Factura de Aceros</small></div><div class="rg-read"><b>' + icon("check") + "Leída: " + rows.length + ' renglones</b><small>Revisá renglón por renglón.</small><button class="btn sm ghost" data-more-photo>' + icon("camera") + "Sumar otra foto</button></div>";
      var why = !ONLINE ? "Sin conexión no se puede leer la foto: se carga a mano." : C === "ai-off" ? "La IA llegó al tope de este mes: se carga a mano. Se puede seguir sin foto." : "";
      return '<div class="rg-polaroid empty">' + icon("camera") + '<small>La foto del remito o la factura</small></div><div class="rg-read">' + (why ? '<div class="alert amber">' + icon("info") + "<span>" + why + "</span></div>" :
        (PH ? '<button class="btn main lg" data-shoot>' + icon("camera") + "Sacar foto</button>" : '<button class="btn" data-cel data-key="F">' + icon("phone") + 'Sacar con el celular</button><button class="btn" data-file>' + icon("download") + "Subir un archivo o PDF</button>") + '<small class="muted">O seguí sin foto, cargando a mano.</small>') + "</div>";
    }
    function whoHTML() {
      if (!st.sid) return '<span class="rv-h">De quién es</span><button class="btn" data-pick-sup>' + icon("truck") + "Elegir el proveedor</button>";
      var S = DD.sup(st.sid);
      return '<span class="rv-h">De quién es</span><div class="rg-sup-stamp"><b class="hand">' + esc(S.name) + "</b>" + (order ? '<small class="print">contra el pedido ' + order.id + "</small>" : "<small>sin pedido</small>") + '</div><button class="link small" data-pick-sup>Cambiar</button>';
    }
    function docHTML() {
      var S = sums(), docs = [["A", "Factura A"], ["B", "Factura B"], ["C", "Factura C"], ["remito", "Remito"], ["none", "Sin comprobante"]];
      var html = '<span class="rv-h">El comprobante</span><div class="rg-doc-pick">' + docs.map(function (d) { return '<button class="rg-doc-paper ' + docCls(d[0]) + (st.doc === d[0] ? " is-on" : "") + '" data-doc="' + d[0] + '"><span class="rv-doc-band"></span>' + d[1] + "</button>"; }).join("") + "</div>";
      if (!st.doc) return html;
      if (st.doc !== "none") html += '<div class="rg-doc-fields"><label class="field sm"><span>N.º</span><input id="dno" value="' + esc(st.no) + '" placeholder="0001-00000000"></label><label class="field sm"><span>Fecha</span><input value="' + st.date + '"></label>' +
        (st.doc !== "remito" ? '<label class="field sm"><span>Plazo</span><input value="' + st.terms + ' días"></label>' : "") + "</div>";
      if (C === "dup") html += '<p class="err-note">' + icon("warning") + "Ese número ya está en la compra del 25/11.</p>";
      if (st.doc !== "remito" && st.doc !== "none" && (COSTS || DEBT)) {
        html += '<div class="rg-amounts print"><span>Neto</span><b>' + money(S.neto) + "</b><span>IVA 21 %</span><b>" + money(S.iva) + "</b><span>Otros impuestos y percepciones</span><b>" + money(st.other) + "</b><span>Descuento al pie</span><b>" + money(st.disc) + '</b><span class="tot">Total</span><b class="tot">' + money(S.typed) + "</b></div>";
        if (S.typed !== S.total) html += '<div class="alert amber">' + icon("warning") + "<span>El total no da con los renglones: hay " + money(S.typed - S.total) + " de diferencia. Se guarda igual.</span></div>";
      }
      return html;
    }
    function wirePapers(box) {
      $$("[data-doc]", box).forEach(function (b) { b.onclick = function () { st.doc = b.getAttribute("data-doc"); $("#doc", main).innerHTML = docHTML(); wirePapers(box); ticket(); }; });
      $$("[data-pick-sup]", box).forEach(function (b) { b.onclick = supSheet; });
      var c;
      if ((c = $("[data-cel]", box))) c.onclick = function () { V3.note(V3.linkReady() ? "Se le pidió la foto al celular: sacala allá." : "Vinculá el celular para sacar la foto con él, o subí un archivo."); if (V3.linkReady()) setTimeout(function () { st.photo = "reading"; papers(); readFake(); }, 900); };
      if ((c = $("[data-file]", box))) c.onclick = function () { st.photo = "reading"; papers(); readFake(); };
      if ((c = $("[data-shoot]", box))) c.onclick = function () { st.photo = "reading"; phoneDraw(); readFake(); };
      if ((c = $("[data-cancel-read]", box))) c.onclick = function () { st.photo = "none"; if (PH) phoneDraw(); else papers(); V3.note("Se canceló la lectura: seguí a mano."); };
      if ((c = $("[data-more-photo]", box))) c.onclick = function () { V3.note("Sumá la otra hoja del mismo comprobante: se lee junto con la primera."); };
    }
    function readFake() {
      setTimeout(function () {
        if (st.photo !== "reading") return;
        st.photo = "read"; st.sid = st.sid || "ace"; st.doc = "A"; st.no = "0003-00045677";
        rows = [line("plugs", 0, 24, 0, 4900, { listPrice: 4480 }), line("tape", 0, 4, 0, 9920), line("hammer", 0, 3, 0, 21200), { pid: null, desc: "MECHA WIDIA 6MM X5", ordered: 0, got: 5, broken: 0, price: 3100, unknown: true, photoDesc: true }];
        if (PH) phoneDraw(); else { papers(); drawRows(); ticket(); }
        V3.note("La foto se leyó: " + rows.length + " renglones. Revisalos.");
      }, C === "reading" ? 600000 : 2200);
    }
    function rowHTML(r, i) {
      var p = r.pid ? D.product(r.pid) : null, pack = p && p.pack, inBoxes = pack && r.boxes;
      var marks = (r.extra ? '<span class="mark gray">no pedido</span>' : "") + (r.unknown ? '<span class="mark">elegí el producto</span>' : "") + (r.nop ? '<span class="mark gray">sin producto</span>' : "") +
        (r.cust ? '<span class="tb-cust">' + icon("person") + "para " + esc(r.cust) + "</span>" : "") + (r.got > r.ordered && r.ordered && !r.extra ? '<span class="mark gray">no pedido: ' + (r.got - r.ordered) + "</span>" : "") +
        (COSTS && r.listPrice && r.price !== r.listPrice ? '<span class="mark amber">precio distinto: lista ' + money(r.listPrice) + " · acá " + money(r.price) + "</span>" : "");
      var name = p ? '<b>' + esc(p.desc) + "</b>" : '<b class="rg-unknown">«' + esc(r.desc) + "»</b>" + (r.unknown ? '<span class="err-note rg-pick-msg">' + icon("warning") + 'Elegí el producto o dejalo sin producto</span><span class="rg-pick-btns"><button class="btn sm" data-choose>Elegir el producto</button><button class="btn sm ghost" data-leave>Dejarlo sin producto</button></span>' : "");
      var sec = p ? (r.sector ? '<button class="rg-sector" data-sector title="El pasillo">' + V3.dart.aisleSign(D.sector(r.sector) ? D.sector(r.sector).name : r.sector) + "</button>" : '<button class="rg-sector none" data-sector>' + V3.dart.aisleSign("Sin sector") + "<small>Tocá para elegir</small></button>") : "";
      var got = '<div class="rg-qty"><span class="rg-ql">Llegó</span><span class="stepper"><button data-g="-1">' + icon("minus") + '</button><input data-got value="' + (inBoxes ? r.got / pack : DD.qtyStr(r.got)) + '" inputmode="decimal"><span class="unit">' + (inBoxes ? (r.got / pack === 1 ? "caja" : "cajas") : p ? esc(p.unit) : "un.") + '</span><button data-g="1">' + icon("plus") + "</button></span>" +
        (pack ? '<button class="link small" data-units>' + (inBoxes ? "= " + r.got + " " + esc(p.unit) + " · pasar a unidades" : "pasar a cajas de " + pack) + "</button>" : "") + "</div>" +
        (p ? '<div class="rg-qty broken"><span class="rg-ql">' + icon("warning") + 'Roto</span><span class="stepper"><button data-b="-1">' + icon("minus") + '</button><input data-broken value="' + r.broken + '" inputmode="decimal"><button data-b="1">' + icon("plus") + "</button></span></div>" : "");
      var front = '<div class="rg-box-top">' + (p ? DD.thumb(p, "rg-thumb") : '<span class="thumb empty rg-thumb">' + icon("box") + "</span>") + '<div class="rg-name">' + name + '<div class="rg-marks">' + marks + "</div>" +
        (r.ordered ? '<small class="print">pedido ' + DD.qtyStr(r.ordered) + (r.got < r.ordered ? " · falta " + DD.qtyStr(r.ordered - r.got) : "") + "</small>" : "") + "</div>" + (COSTS ? '<span class="rg-price print">' + money(r.price) + "<small>c/u</small></span>" : "") + "</div>" +
        '<div class="rg-box-bottom">' + got + sec + "</div>";
      var acts = [{ label: "Quitarlo", icon: "trash", tone: "red", onClick: function () { removeRow(i); } }];
      if (!p) acts.unshift({ label: "Elegir el producto", icon: "search", onClick: function () { chooseProduct(i); } }, { label: r.nop ? "Ya está sin producto" : "Dejarlo sin producto", icon: "box", onClick: function () { leave(i); } }, { label: "Es de un pedido de cliente", icon: "person", onClick: function () { custOrder(i); } });
      if (p && !r.sector) acts.push({ label: "Elegirle el pasillo", icon: "tag", onClick: function () { sectorSheet(i); } });
      return { front: front, acts: acts };
    }
    function drawRows() {
      var box = PH ? $("#rows", main) : $("#rows", main);
      if (!box) return;
      box.innerHTML = rows.length ? "" : '<div class="empty-hint"><span class="hand">' + (st.photo === "reading" ? "Esperando la foto…" : "Todavía no bajó nada") + "</span><span>" + (st.photo === "reading" ? "Los renglones aparecen solos." : "Escaneá lo que llegó o sumá un renglón.") + "</span></div>";
      rows.forEach(function (r, i) {
        if (PH && i !== st.row) return;
        var x = rowHTML(r, i), el = V3.flipRow(x.front, x.acts, { id: "r" + i, cls: "rg-row" + (r.unknown ? " bad" : "") + (r.nop ? " nop" : ""), backTitle: "Este renglón" });
        box.appendChild(el); wireRow(el, r, i);
      });
    }
    function wireRow(el, r, i) {
      var p = r.pid ? D.product(r.pid) : null, pack = p && p.pack;
      var gi = $("[data-got]", el), bi = $("[data-broken]", el);
      function setGot(v) { var n = Number(String(v).replace(",", ".")); if (isNaN(n) || n < 0) return; r.got = r.boxes && pack ? n * pack : n; ticket(); }
      $$("[data-g]", el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var n = Math.max(0, (Number(String(gi.value).replace(",", ".")) || 0) + Number(b.getAttribute("data-g"))); gi.value = n; setGot(n); refreshRow(i); }; });
      gi.addEventListener("input", function () { setGot(gi.value); });
      gi.addEventListener("keydown", function (e) { if (e.key === "Enter") { var nx = el.nextElementSibling; if (nx) { V3.mark(nx); var x = $("input", nx); if (x) { x.focus(); x.select(); } } e.preventDefault(); } });
      if (bi) {
        $$("[data-b]", el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); r.broken = Math.max(0, Math.min(r.got, (Number(bi.value) || 0) + Number(b.getAttribute("data-b")))); bi.value = r.broken; ticket(); el.classList.toggle("has-broken", r.broken > 0); }; });
        bi.addEventListener("input", function () { r.broken = Math.max(0, Math.min(r.got, Number(bi.value) || 0)); ticket(); });
      }
      var u = $("[data-units]", el); if (u) u.onclick = function (e) { e.stopPropagation(); r.boxes = !r.boxes && r.got % pack === 0; if (!r.boxes && u.textContent.indexOf("cajas") >= 0) r.boxes = r.got % pack === 0; refreshRow(i); };
      var s = $("[data-sector]", el); if (s) s.onclick = function (e) { e.stopPropagation(); sectorSheet(i); };
      var c = $("[data-choose]", el); if (c) c.onclick = function (e) { e.stopPropagation(); chooseProduct(i); };
      var l = $("[data-leave]", el); if (l) l.onclick = function (e) { e.stopPropagation(); leave(i); };
      el.classList.toggle("has-broken", r.broken > 0);
    }
    function refreshRow(i) { if (PH) { phoneDraw(); return; } drawRows(); ticket(); }
    function ticket() {
      var S = sums(), col = PH ? $("#ticket", main) : $("#ticket", main); if (!col) return;
      var lines = [[S.recv, S.recv === 1 ? "producto entra al stock" : "productos entran al stock"], [S.faulty, "van a «Fallados»"], [S.nop, "quedan «sin producto»"]];
      var html = '<div class="rg-ticket ticket' + (st.done ? " done" : "") + '"><div class="rg-t-head print">FERREBRESS<br>RECEPCIÓN</div><div class="rg-t-sup hand">' + (st.sid ? esc(DD.sup(st.sid).name) : "¿De quién?") + "</div>" +
        '<div class="rg-t-doc print">' + (st.doc ? DD.DOC[st.doc] + (st.no && st.doc !== "none" ? " " + esc(st.no) : "") : "Sin elegir el comprobante") + "</div>" +
        '<div class="rg-t-lines">' + lines.map(function (l) { return '<div class="rg-t-line' + (l[0] ? "" : " zero") + '"><b class="print">' + l[0] + "</b><span>" + l[1] + "</span></div>"; }).join("") + "</div>" +
        (S.missing.length ? '<div class="rg-t-miss">' + icon("clock") + "<span>Del pedido quedan " + S.missing.length + (S.missing.length === 1 ? " renglón" : " renglones") + " sin llegar: sigue esperando.</span></div>" : "") +
        (st.doc && st.doc !== "remito" && st.doc !== "none" && (COSTS || DEBT) ? '<div class="rg-t-total print"><span>Suma a la deuda</span><b>' + money(S.typed) + "</b></div>" + (S.typed !== S.total ? '<div class="rg-t-diff print">El total no da: ' + money(S.typed - S.total) + "</div>" : "") : st.doc === "remito" ? '<div class="rg-t-note">Con remito no se debe nada hasta que llegue la factura.</div>' : "") +
        (st.done ? '<span class="big-stamp green rg-stamp stamp-down">RECIBIDO</span>' : "") + "</div>";
      if (st.done) {
        html += '<div class="rg-after"><b>' + (PH ? "Avisales" : "Les llegó algo de su pedido:") + '</b><button class="rg-wa" data-wa>' + icon("chat") + '<span><b>Ramón Quiroga</b><small>Pinza universal 8" · 2 un.</small></span></button><button class="btn" data-go="receive">' + icon("back") + "Volver a Recibir</button></div>";
      } else {
        html += '<div id="rgerr"></div><button class="btn main lg rg-go" data-key="K" data-confirm>' + icon("check") + '<span>' + buttonText(S) + "</span></button>";
        if (!ONLINE) html += '<p class="small muted">' + icon("info") + " Queda guardada en este dispositivo y sale sola cuando vuelva la conexión.</p>";
      }
      col.innerHTML = html;
      var b = $("[data-confirm]", col); if (b) b.onclick = confirm;
      var w = $("[data-wa]", col); if (w) w.onclick = function () { w.classList.add("sent"); V3.note("Se abrió WhatsApp con el aviso para Ramón Quiroga."); };
    }
    function confirm() {
      var S = sums(), err = $("#rgerr", main);
      var why = !S.any ? "No hay nada para recibir: escribí cuánto llegó de algún renglón." : S.unknown ? "Hay " + S.unknown + (S.unknown === 1 ? " renglón" : " renglones") + " sin producto elegido: elegilo o dejalo sin producto." : null;
      if (why) {
        if (err) err.innerHTML = '<div class="alert red">' + icon("warning") + "<span>" + why + "</span></div>";
        var bad = $(".rg-row.bad", main); if (bad) { bad.classList.remove("shake"); void bad.offsetWidth; bad.classList.add("shake"); if (!PH) bad.scrollIntoView({ block: "center", behavior: "smooth" }); }
        if (PH && S.unknown) { st.step = 3; st.row = rows.indexOf(rows.filter(function (r) { return r.unknown; })[0]); phoneDraw(); }
        return;
      }
      var btn = $("[data-confirm]", main);
      V3.busy(btn, 1300, ONLINE ? "Recibiendo: sumando al stock…" : "Guardando en este dispositivo…").then(function () {
        if (!ONLINE) { V3.note("Quedó guardada en este dispositivo: sale sola cuando vuelva la conexión."); setTimeout(function () { V3.go("receive"); }, 1200); return; }
        st.done = true; ticket();
        $$(".rg-row", main).forEach(function (r, i) { r.style.animationDelay = i * 60 + "ms"; r.classList.add("anim-into-drawer"); });
      });
    }
    function removeRow(i) { var r = rows.splice(i, 1)[0]; if (PH) { st.row = Math.max(0, Math.min(st.row, rows.length - 1)); phoneDraw(); } else { drawRows(); ticket(); } V3.done("Quitaste el renglón.", function () { rows.splice(i, 0, r); if (PH) phoneDraw(); else { drawRows(); ticket(); } }); }
    function leave(i) { rows[i].unknown = false; rows[i].nop = true; refreshRow(i); V3.note("Queda sin producto: no suma stock y va a las anomalías."); }
    function chooseProduct(i) {
      var s = V3.sheet({ title: "¿Qué producto es?", width: 560, foot: false, body: '<p class="muted">La foto dice «' + esc(rows[i].desc) + '».</p><label class="field">' + icon("search") + '<input id="cp" value="mecha" data-autofocus></label><div class="od-found" id="cpl"></div>' });
      function list() { var q = $("#cp", s.el).value, L = q.trim() ? D.search(q).filter(function (p) { return !p.kind; }).slice(0, 5) : []; $("#cpl", s.el).innerHTML = L.map(function (p) { return '<button class="od-hit" data-pid="' + p.id + '">' + DD.thumb(p) + "<span>" + esc(p.desc) + "</span>" + icon("check") + "</button>"; }).join("") || '<small class="muted">Nada así. Si no está en ninguna lista, dejalo sin producto.</small>'; $$("[data-pid]", s.el).forEach(function (b) { b.onclick = function () { var r = rows[i]; r.pid = b.getAttribute("data-pid"); r.unknown = false; r.sector = D.product(r.pid).sector; s.close(); refreshRow(i); }; }); }
      $("#cp", s.el).addEventListener("input", list); list();
    }
    function custOrder(i) {
      var s = V3.sheet({ title: "¿De qué pedido de cliente?", width: 480, foot: false, body: '<div class="po-sup-pick"><button class="btn" data-c>Graciela Benítez · «mecha widia para cerámica»</button><button class="btn" data-c>Taller Los Hornos · «mechas de 6»</button></div>' });
      $$("[data-c]", s.el).forEach(function (b) { b.onclick = function () { rows[i].cust = b.textContent.split(" · ")[0]; rows[i].unknown = false; rows[i].nop = true; s.close(); refreshRow(i); V3.note("Llega para su pedido: el pedido pasa a «Llegó», sin anomalía."); }; });
    }
    function sectorSheet(i) {
      var r = rows[i], p = D.product(r.pid);
      var s = V3.sheet({ title: "¿En qué pasillo va?", width: 560, foot: false, body: '<p class="muted">' + esc(p.desc) + '</p><div class="aisle-pick rg-aisles">' + D.SECTORS.map(function (x) { return '<button class="rg-aisle" data-to="' + x.id + '">' + V3.dart.aisleSign(x.name) + "</button>"; }).join("") + "</div>" });
      $$("[data-to]", s.el).forEach(function (b) { b.onclick = function () { var old = r.sector; r.sector = b.getAttribute("data-to"); s.close(); refreshRow(i); V3.done("Va a " + esc(D.sector(r.sector).name) + ".", function () { r.sector = old; refreshRow(i); }); }; });
    }
    function addRowSheet() {
      var s = V3.sheet({ title: "Sumar un renglón", width: 560, foot: false, body: '<label class="field">' + icon("search") + '<input id="ap" placeholder="Buscar un producto" data-autofocus></label><div class="od-found" id="apl"></div>' });
      $("#ap", s.el).addEventListener("input", function () { var q = this.value, L = q.trim() ? D.search(q).filter(function (p) { return !p.kind; }).slice(0, 5) : []; $("#apl", s.el).innerHTML = L.map(function (p) { return '<button class="od-hit" data-pid="' + p.id + '">' + DD.thumb(p) + "<span>" + esc(p.desc) + "</span>" + icon("plus") + "</button>"; }).join(""); $$("[data-pid]", s.el).forEach(function (b) { b.onclick = function () { s.close(); addPid(b.getAttribute("data-pid")); }; }); });
    }
    function addPid(pid) {
      var ex = rows.filter(function (r) { return r.pid === pid; })[0];
      if (ex) { ex.got += 1; } else rows.push(line(pid, 0, 1, 0, Math.round((D.product(pid).c || 1000) * 1.0), { extra: !!order }));
      if (PH) { st.row = rows.indexOf(ex || rows[rows.length - 1]); phoneDraw(); } else { drawRows(); ticket(); var el = $$(".rg-row", main)[rows.indexOf(ex || rows[rows.length - 1])]; if (el) { el.classList.add("anim-pop"); el.scrollIntoView({ block: "nearest" }); } }
    }
    function nopSheet() {
      var s = V3.sheet({ title: "Algo que no está en ninguna lista", width: 520, body: '<p class="muted">No suma stock y va a las anomalías. Cuando llegue su lista, se une a su producto.</p><label class="field"><input id="nd" placeholder="Qué es: «Pincel angular 1 pulgada»" data-autofocus></label><label class="field" style="margin-top:8px"><input id="nq" placeholder="Cuántas" inputmode="decimal"></label>',
        foot: '<button class="btn main" data-ok>' + icon("plus") + "Sumarlo</button>" });
      $("[data-ok]", s.el).onclick = function () { var d = $("#nd", s.el).value.trim(); if (!d) { $("#nd", s.el).focus(); return; } rows.push({ pid: null, desc: d, ordered: 0, got: Number($("#nq", s.el).value) || 1, broken: 0, price: 0, nop: true }); s.close(); if (PH) { st.row = rows.length - 1; phoneDraw(); } else { drawRows(); ticket(); } };
    }
    function scan() { V3.scanner({ continuous: true, onRead: function (code) { var p = D.BARCODES[code]; if (p) addPid(p.id); else V3.note("Ningún producto tiene el código " + code + ": sumalo «sin producto»."); } }); }
    function supSheet() {
      var sids = Object.keys(D.SUPPLIERS).filter(function (k) { return k !== "own" && !D.SUPPLIERS[k].inactive; });
      var s = V3.sheet({ title: "¿De quién es?", width: 620, foot: false, body: '<label class="field">' + icon("search") + '<input id="sq" placeholder="Buscar o escribir uno nuevo" data-autofocus></label><div class="tb-move" id="sl"></div><div id="snew"></div>' });
      function draw() {
        var q = $("#sq", s.el).value.trim(), L = sids.filter(function (k) { return !q || D.norm(DD.sup(k).name).indexOf(D.norm(q)) >= 0; });
        $("#sl", s.el).innerHTML = L.map(function (k) { var w = DD.ORDERS.filter(function (o) { return o.sid === k && DD.waiting(o); }); return '<button class="tb-move-pad" data-s="' + k + '"><span class="spiral"></span><b>' + esc(DD.sup(k).name) + "</b>" + (w.length ? "<small>" + w.length + " pedido esperando</small>" : "<small>&nbsp;</small>") + "</button>"; }).join("");
        var exists = sids.some(function (k) { return D.norm(DD.sup(k).name) === D.norm(q); });
        $("#snew", s.el).innerHTML = q && !L.length ? '<button class="btn" data-new>' + icon("plus") + "Dar de alta «" + esc(q) + "»</button>" : q && exists ? '<p class="err-note">' + icon("warning") + "Ese proveedor ya existe: elegilo de la lista.</p>" : "";
        $$("[data-s]", s.el).forEach(function (b) { b.onclick = function () { st.sid = b.getAttribute("data-s"); s.close(); if (PH) phoneDraw(); else { papers(); ticket(); } }; });
        var n = $("[data-new]", s.el); if (n) n.onclick = function () { D.SUPPLIERS.nuevo = { name: q, phone: "" }; st.sid = "nuevo"; s.close(); if (PH) phoneDraw(); else { papers(); ticket(); } V3.note("Proveedor nuevo: «" + q + "». Sus datos se completan en Catálogo → Listas."); };
      }
      $("#sq", s.el).addEventListener("input", draw); draw();
    }
    function discardAll() {
      var s = V3.sheet({ title: "¿Descartarla?", width: 440, body: "<p>Se pierde todo lo cargado. No se movió nada del stock.</p>", foot: '<button class="btn" data-n>No</button><button class="btn danger" data-y>Descartar</button>' });
      $("[data-n]", s.el).onclick = function () { s.close(); }; $("[data-y]", s.el).onclick = function () { s.close(); V3.go("receive"); };
    }

    /* ---------- el celular: un paso por vez ---------- */
    function phoneDraw() {
      var STEPS = ["La foto", "De quién", "Comprobante", "Renglones", "Escanear", "Confirmar"];
      var i = st.step;
      var head = '<div class="rg-steps"><div class="box-steps">' + STEPS.map(function (s, k) { return '<span class="bx' + (k < i ? " done" : "") + (k === i ? " here" : "") + '">' + (k + 1) + "</span>"; }).join("") + '</div><b class="hand">' + (i + 1) + ". " + STEPS[i] + "</b></div>";
      var body = "";
      if (i === 0) body = '<div class="rg-photo ph">' + photoHTML() + "</div>";
      else if (i === 1) body = '<div class="rg-who ph">' + whoHTML() + "</div>" + (st.sid && !order ? '<p class="small muted">No tiene pedidos esperando.</p>' : "");
      else if (i === 2) body = '<div class="rg-doc ph">' + docHTML() + "</div>";
      else if (i === 3) body = '<div class="rg-row-nav"><button class="btn sm icon round" data-prev' + (st.row ? "" : " disabled") + ">" + icon("back") + '</button><span class="print">Renglón ' + (rows.length ? st.row + 1 : 0) + " de " + rows.length + '</span><button class="btn sm icon round" data-next' + (st.row < rows.length - 1 ? "" : " disabled") + ">" + icon("next") + '</button></div><div class="rg-rows" id="rows"></div><div class="rg-add ph"><button class="btn sm" data-add>' + icon("search") + "Sumar</button><button class=\"btn sm\" data-nop>" + icon("box") + "Sin producto</button></div>";
      else if (i === 4) body = '<div class="rg-scanstep">' + V3.dart.clicker(rows.reduce(function (a, r) { return a + r.got; }, 0)) + '<p>Escaneá cada cosa que llegó: te lleva a su renglón o lo suma.</p><button class="btn lg" data-scan>' + icon("barcode") + "Escanear lo que llegó</button></div>";
      else body = '<div id="ticket"></div>';
      main.innerHTML = head + '<div class="rg-step anim-rise">' + body + "</div>" +
        (i < 5 ? '<div class="rg-bar"><button class="btn" data-back' + (i ? "" : " disabled") + ">" + icon("back") + 'Atrás</button><button class="btn main" data-fwd>' + (i === 0 && st.photo === "none" ? "Seguir sin foto" : "Siguiente") + icon("next") + "</button></div>" : "");
      if (i <= 2) wirePapers(main);
      if (i === 3) { drawRows(); var p = $("[data-prev]", main), n = $("[data-next]", main); p.onclick = function () { st.row--; phoneDraw(); }; n.onclick = function () { st.row++; phoneDraw(); }; $("[data-add]", main).onclick = addRowSheet; $("[data-nop]", main).onclick = nopSheet; }
      if (i === 4) $("[data-scan]", main).onclick = scan;
      if (i === 5) ticket();
      var f = $("[data-fwd]", main); if (f) f.onclick = function () { if (i === 1 && !st.sid) { supSheet(); return; } st.step++; phoneDraw(); main.scrollTop = 0; };
      var bk = $("[data-back]", main); if (bk) bk.onclick = function () { st.step--; phoneDraw(); };
      var cjb = $(".rg-bar", main); (cjb ? function (x) { main.insertBefore(x, cjb); } : function (x) { main.appendChild(x); })(V3.cajon([{ title: "Esta recepción", items: [{ label: "Descartarla", icon: "trash", onClick: discardAll }, { label: "Salir sin confirmar", sub: "Queda a medio cargar", icon: "back", onClick: function () { V3.go("receive"); } }] }]));
    }
  }

  /* ================================================================ La compra: la carpeta */
  function purchase() {
    var id = V3.param("id") || ({ invoice: "310", "void": "308", unsent: "312" })[C] || "311";
    var P = JSON.parse(JSON.stringify(DD.purchase(id))), main;
    var S = DD.sup(P.sid), isVoid = P.marks.indexOf("void") >= 0;
    V3.screen({
      id: "purchase", drawer: "receive", title: PH ? "La compra" : "La compra · " + S.name, perm: ["Recibir mercadería", "Anular compras", "Ver la deuda con proveedores"],
      cases: [["invoice", "Con factura (corregida)"], ["void", "Anulada"], ["unsent", "Sin mandar"]],
      render: function (m) { main = m; m.classList.add("pu-screen"); draw(); }
    });
    function draw() {
      var remito = P.doc[0] === "remito", inv = P.doc[0] !== "remito" && P.doc[0] !== "none";
      var paper = '<article class="pu-paper ' + docCls(P.doc[0]) + (isVoid ? " void" : "") + '" id="paper"><span class="rv-doc-band"></span>' +
        '<header class="pu-head"><div><span class="print pu-kind">' + DD.DOC[P.doc[0]] + '</span><h2 class="hand">' + esc(S.name) + '</h2><span class="print">' + (P.doc[0] === "none" ? "Sin número" : esc(P.doc[1])) + " · " + P.date + "</span></div>" +
        '<div class="pu-marks">' + P.marks.map(markHTML).join("") + "</div></header>" +
        '<dl class="pu-facts"><dt>Recibió</dt><dd>' + esc(P.by) + ", " + P.at + "</dd>" + (P.order ? '<dt>Pedido</dt><dd><button class="link" data-order>' + P.order + "</button></dd>" : "") +
        (inv ? "<dt>Plazo</dt><dd>" + P.terms + " días · vence el " + P.due + "</dd>" : "") +
        (P.marks.indexOf("fixed") >= 0 ? '<dt>Corregida</dt><dd>Lucía Ferreyra, 29/11 9:10 · <button class="link small" data-was>Ver lo que había</button></dd>' : "") +
        (isVoid ? "<dt>Anulada</dt><dd>" + esc(P.void[0]) + ", " + P.void[1] + " · «" + esc(P.void[2]) + "»</dd>" : "") + "</dl>" +
        '<div class="pu-rows">' + P.lines.map(function (l, i) {
          var p = l[0] ? D.product(l[0]) : null, front = '<span class="pu-desc">' + (p ? "<b>" + esc(p.desc) + "</b>" : '<b class="rg-unknown">' + esc(l[4]) + '</b><span class="mark gray">sin producto</span>') + "</span>" +
            '<span class="print pu-q">' + DD.qtyStr(l[1]) + " " + (p ? esc(p.unit) : "un.") + "</span>" + '<span class="print pu-broken">' + (l[2] ? icon("warning") + l[2] + " roto" + (l[2] > 1 ? "s" : "") : "") + "</span>" +
            (COSTS ? '<span class="print pu-price">' + (l[3] ? money(l[3]) : "—") + "</span>" : "");
          if (!p && RECV && !isVoid) { var el = V3.flipRow(front, [{ label: "Unirlo a su producto", icon: "link", needsNet: true, onClick: function () { joinRow(i); } }], { id: "l" + i, cls: "pu-row", backTitle: "Este renglón" }); return el.outerHTML; }
          return '<div class="pu-row plain">' + front + "</div>";
        }).join("") + "</div>" +
        (isVoid ? '<span class="big-stamp red pu-void">ANULADA</span>' : "") + "</article>";
      var side = "";
      if (inv) side += DEBT ? '<div class="pu-debt card"><span class="rv-h">Lo que debe esta factura</span><div class="pu-debt-row"><span>Total</span><b class="print">' + money(P.total) + '</b></div><div class="pu-debt-row"><span>Pagado</span><b class="print">' + money(P.paid) + '</b></div><div class="pu-debt-row big"><span>Falta</span><b class="print">' + money(P.total - P.paid) + "</b></div>" +
        (P.paid ? '<small class="muted">Transferencia del 20/11 · Lucía Ferreyra</small>' : "") + '<button class="link small" data-go-acc>Ver la cuenta del proveedor</button></div>' : '<div class="pu-debt card"><span class="rv-h">Lo que debe</span><span class="taped"></span></div>';
      if (remito && !isVoid) side += '<div class="pu-missing"><span class="big-stamp amber">FALTA LA FACTURA</span><p>' + (PH ? "No se debe nada hasta que llegue." : "Lo recibido con remito no debe nada hasta que se le une su factura.") + "</p></div>" +
        (RECV ? '<button class="pu-staple-btn" data-join data-key="F" data-needs-net>' + V3.dart.stapler() + "<b>Unirle la factura</b><small>" + (PH ? "Abrocharla al remito" : "Abrocharla a este remito (y a otros que cubra)") + "</small></button>" : "");
      if (!isVoid && RECV) side += '<button class="btn" data-fix data-needs-net>' + icon("pencil") + "Corregirla</button>";
      main.innerHTML = '<div class="pu-desk">' + paper + '<aside class="pu-side" id="side">' + side + "</aside></div>";
      var aside = $("#side", main);
      if (VOID && !isVoid) aside.appendChild(V3.cajon([{ title: "La compra", items: [{ label: "Anularla", sub: "Resta del stock lo que sumó", icon: "x", needsNet: true, onClick: voidSheet }] }]));
      var b;
      if ((b = $("[data-order]", main))) b.onclick = function () { V3.goWith("purchase-order", { id: P.order }); };
      if ((b = $("[data-go-acc]", main))) b.onclick = function () { V3.goWith("supplier-account", { sid: P.sid }); };
      if ((b = $("[data-join]", main))) b.onclick = joinInvoice;
      if ((b = $("[data-fix]", main))) b.onclick = function () { V3.goWith("receive-goods", { order: P.order || "", fix: P.id }); };
      if ((b = $("[data-was]", main))) b.onclick = function () { V3.sheet({ title: "Lo que había", width: 480, foot: false, body: '<div class="ledger"><div class="lg-row"><span class="print">Antes</span><span>Lámpara LED 12 W · 57 un.<small>Tomás Rivas, 28/11</small></span><b class="print">57</b></div><div class="lg-row"><span class="print">Ahora</span><span>Lámpara LED 12 W · 60 un. (3 rotas)<small>Lucía Ferreyra, 29/11</small></span><b class="print">60</b></div></div>' }); };
      // los dorsos de los renglones sin producto, recreados (el HTML se copió)
      $$(".pu-row.flip", main).forEach(function (el) { var i = Number(el.getAttribute("data-id").slice(1)); $$("[data-act]", el).forEach(function (a) { a.onclick = function (e) { e.stopPropagation(); el.classList.remove("is-flipped"); joinRow(i); }; }); });
    }
    function joinRow(i) {
      var l = P.lines[i];
      var s = V3.sheet({ title: "¿Qué producto es?", width: 540, foot: false, body: '<p class="muted">«' + esc(l[4]) + '». Al unirlo, su cantidad entra al stock.</p><label class="field">' + icon("search") + '<input id="jp" value="pincel" data-autofocus></label><div class="od-found" id="jl"></div>' });
      function list() { var q = $("#jp", s.el).value, L = q.trim() ? D.search(q).filter(function (p) { return !p.kind; }).slice(0, 5) : []; $("#jl", s.el).innerHTML = L.map(function (p) { return '<button class="od-hit" data-pid="' + p.id + '">' + DD.thumb(p) + "<span>" + esc(p.desc) + "</span>" + icon("link") + "</button>"; }).join("") || '<small class="muted">Todavía no llegó su lista: no está en el catálogo.</small>'; $$("[data-pid]", s.el).forEach(function (b) { b.onclick = function () { var old = l[0]; l[0] = b.getAttribute("data-pid"); s.close(); draw(); V3.done("Unido: entran " + l[1] + " al stock.", function () { l[0] = old; draw(); }); }; }); }
      $("#jp", s.el).addEventListener("input", list); list();
    }
    function joinInvoice() {
      var others = [["R 0003-00007790", "4/12", "3 renglones"], ["R 0003-00007802", "6/12", "1 renglón"]];
      var s = V3.sheet({ title: "Unirle la factura", width: 620, cls: "pu-join",
        body: '<div class="rg-doc-pick">' + [["A", "Factura A"], ["B", "Factura B"], ["C", "Factura C"]].map(function (d, k) { return '<button class="rg-doc-paper invoice' + (k === 0 ? " is-on" : "") + '" data-t="' + d[0] + '"><span class="rv-doc-band"></span>' + d[1] + "</button>"; }).join("") + "</div>" +
          '<div class="rg-doc-fields"><label class="field sm"><span>N.º</span><input value="0002-00019870" data-autofocus></label><label class="field sm"><span>Fecha</span><input value="7/12/2026"></label><label class="field sm"><span>Total</span><input value="$ 312.880"></label></div>' +
          '<button class="btn sm" data-photo>' + icon("camera") + (PH ? "Sacar foto" : "O sacale una foto") + "</button>" +
          '<p class="rv-h" style="margin-top:14px">¿Cubre también estos remitos de ' + esc(S.name) + "?</p>" + others.map(function (o) { return '<label class="pu-cover"><input type="checkbox"> <span class="print">Remito ' + o[0] + "</span><small>" + o[1] + " · " + o[2] + "</small></label>"; }).join("") +
          '<div class="alert amber">' + icon("info") + "<span>Lo recibido da " + money(312880 - 3600) + ": la factura dice " + money(3600) + " más. Se guarda igual; si pasa el tope, va a las anomalías.</span></div>",
        foot: '<button class="btn main" data-ok>' + icon("link") + "Abrocharla</button>" });
      $$("[data-t]", s.el).forEach(function (b) { b.onclick = function () { $$("[data-t]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); }; });
      $("[data-photo]", s.el).onclick = function () { V3.note(PH ? "Se abre la cámara." : "Se le pide la foto al celular, o se sube un archivo."); };
      $("[data-ok]", s.el).onclick = function () {
        s.close(); var old = JSON.parse(JSON.stringify(P));
        var st = h('<div class="pu-staple-fly">' + V3.dart.stapler() + "</div>"); document.body.appendChild(st); setTimeout(function () { st.remove(); }, 700);
        setTimeout(function () { P.doc = ["A", "A 0002-00019870"]; P.marks = []; P.total = 312880; P.paid = 0; P.terms = 30; P.due = "6/1"; draw(); $("#paper", main).classList.add("anim-pop"); }, 350);
        V3.done("Factura abrochada: suma " + money(312880) + " a la deuda.", function () { P = old; draw(); });
      };
    }
    function voidSheet() {
      var units = P.lines.reduce(function (a, l) { return a + (l[0] ? l[1] - l[2] : 0); }, 0);
      var s = V3.sheet({ title: "¿Anular la compra?", width: 520, body: "<p>Resta del stock lo que había sumado (" + units + " unidades en " + P.lines.filter(function (l) { return l[0]; }).length + " productos). Si alguno ya no alcanza, queda en 0 y va a las anomalías." + (P.paid ? " Lo pagado queda como saldo a favor con " + esc(S.name) + "." : "") + '</p><label class="field"><input id="vw" placeholder="El motivo, si querés"></label>',
        foot: '<button class="btn" data-n>No</button><button class="btn danger" data-y>' + icon("x") + "Anular: resta " + units + " del stock</button>" });
      $("[data-n]", s.el).onclick = function () { s.close(); };
      $("[data-y]", s.el).onclick = function () { s.close(); var old = JSON.parse(JSON.stringify(P)); P.marks.push("void"); P.void = [V3.me().name, "hoy 12:10", $("#vw", s.el).value || "Sin motivo"]; isVoid = true; draw(); var v = $(".pu-void", main); if (v) v.classList.add("stamp-down");
        V3.done("Compra anulada.", function () { P = old; isVoid = false; draw(); }); };
    }
  }
})();
