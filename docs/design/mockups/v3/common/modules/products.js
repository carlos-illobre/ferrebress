/* products · Catálogo → Productos (07 · pantallas 1 y 2): el fichero y la etiqueta del producto.
   A la izquierda, el fichero: una tarjeta por producto, parada en su caja, con su precio colgado. Arriba, el
   anotador para buscar, la lectora y los filtros como llaves de luz. A la derecha, la etiqueta grande del
   producto elegido: su foto pegada con cinta, sus códigos, el precio escrito con fibrón y la perilla del margen.
   Del otro lado de la etiqueta (la esquina doblada, Alt + .), lo que se cambia poco: unidad, IVA, código, foto.
   En el celular, la etiqueta ocupa la pantalla y «Volver» deja el fichero donde estaba. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var COSTS = V3.can("Ver costos"), MARGINS = V3.can("Cambiar márgenes"), DATA = V3.can("Cambiar los datos de un producto");
  var st = { q: "", brand: "", noPrice: false, gone: false, noPhoto: false, sel: null };
  var products = D.PRODUCTS.slice().sort(function (a, b) { return a.desc.localeCompare(b.desc, "es"); });
  if (C === "chosen" || C === "back") st.sel = "screws";
  var main, list, ficha;

  V3.screen({
    id: "products", title: "Productos",
    cases: [["chosen", "Con un producto elegido"], ["back", "La etiqueta dada vuelta"], ["unknown", "Un código que no tiene nadie"], ["noresult", "Sin resultados"]],
    render: function (m) {
      main = m; m.classList.add("products-screen");
      var head = h('<div class="cat-head">' +
        '<div class="search-row"><label class="field big">' + icon("search") + '<input id="q" placeholder="Buscar: descripción, marca o código" autocomplete="off" data-autofocus></label>' +
        '<button class="gun-btn" data-key="E" title="Escanear (Alt + E)">' + V3.art.gun() + "<span>Escanear</span></button></div>" +
        '<div class="switches"><label class="field sm brand">' + icon("tag") + '<input id="brand" list="brands" placeholder="Marca"></label><datalist id="brands">' + uniq(products.map(function (p) { return p.brand; })).map(function (b) { return '<option value="' + esc(b) + '">'; }).join("") + "</datalist>" +
        '<button class="switch" data-f="noPrice" aria-pressed="false"><span class="plate"></span>Sin precio</button>' +
        '<button class="switch" data-f="gone" aria-pressed="false"><span class="plate"></span>Dados de baja</button>' +
        '<button class="switch" data-f="noPhoto" aria-pressed="false"><span class="plate"></span>Sin foto</button></div>' +
        '<div class="cat-count" id="count"></div></div>');
      list = h('<div class="file-box"><div class="file-cards" id="cards"></div></div>');
      var left = h('<section class="cat-left"></section>'); left.appendChild(head); left.appendChild(list);
      ficha = h('<section class="ficha-col" id="ficha"></section>');
      m.appendChild(left); m.appendChild(ficha);
      if (PH && DATA) left.appendChild(V3.cajon([{ title: "Armar", items: [{ label: "Armar un combo", icon: "box", sub: "Varios productos juntos, con descuento", needsNet: true, onClick: function () { comboSheet(); } }] }]));
      if (!PH) left.appendChild(V3.cajon([{ title: "Los filtros", items: [
        { label: "Sin precio", icon: "tag", onClick: function () { toggle("noPrice"); } }, { label: "Dados de baja", icon: "x", onClick: function () { toggle("gone"); } }, { label: "Sin foto", icon: "camera", onClick: function () { toggle("noPhoto"); } }] },
        { title: "Armar", items: [{ label: "Armar un combo", icon: "box", perm: "Cambiar los datos de un producto", needsNet: true, onClick: function () { comboSheet(); } }] }]));
      var q = $("#q", m), t;
      q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { st.q = q.value; drawList(); }, 150); });
      q.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && q.value) { q.value = ""; st.q = ""; drawList(); e.stopPropagation(); }
        if (e.key === "Enter" && /^\d{8,}$/.test(q.value.trim())) { readCode(q.value.trim()); e.preventDefault(); }
      });
      $("#brand", m).addEventListener("change", function (e) { st.brand = e.target.value; drawList(); });
      $$("[data-f]", m).forEach(function (b) { b.onclick = function () { toggle(b.getAttribute("data-f")); }; });
      $(".gun-btn", m).onclick = function () { V3.scanner({ onRead: readCode }); };
      document.addEventListener("keydown", function (e) { if (e.key === "/" && !e.target.matches("input,textarea")) { q.focus(); e.preventDefault(); } });
      V3.markList($("#cards", m), ".fcard", { onMark: function (el) { select(el.getAttribute("data-id"), true); }, onEnter: function (el) { select(el.getAttribute("data-id")); }, enterWithText: true });
      if (C === "noresult") { q.value = "manguera jardín"; st.q = q.value; }
      drawList(); drawFicha();
      if (C === "unknown") readCode("7791234567890");
      if (C === "back") setTimeout(function () { var f = $(".ficha-flip"); if (f) f.classList.add("is-flipped"); }, 400);
      if (PH && st.sel) openPhone();
    }
  });
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }).sort(); }
  function toggle(f) { st[f] = !st[f]; if (f === "noPrice" && st[f]) st.gone = false; if (f === "gone" && st[f]) st.noPrice = false; drawList(); }

  function filtered() {
    var L = st.q ? D.search(st.q, products) : products;
    return L.filter(function (p) {
      if (st.brand && p.brand.toLowerCase() !== st.brand.toLowerCase()) return false;
      if (st.gone ? !p.discontinued : p.discontinued) return false;
      if (st.noPrice && p.p != null) return false;
      if (st.noPhoto && p.photo) return false;
      return true;
    });
  }
  function drawList() {
    $$("[data-f]", main).forEach(function (b) { b.setAttribute("aria-pressed", !!st[b.getAttribute("data-f")]); });
    var L = filtered(), all = st.brand ? products.filter(function (p) { return p.brand.toLowerCase() === st.brand.toLowerCase(); }) : products;
    var base = all.filter(function (p) { return st.gone ? p.discontinued : !p.discontinued; });
    $("#count", main).innerHTML = st.gone ? '<span class="stamp-line">' + base.length + " dados de baja · " + base.filter(function (p) { return !p.photo; }).length + " sin foto</span>"
      : '<span class="stamp-line">' + base.length + " productos · " + base.filter(function (p) { return p.p == null; }).length + " sin precio · " + base.filter(function (p) { return !p.photo; }).length + " sin foto</span>";
    var box = $("#cards", main);
    if (!L.length) {
      box.innerHTML = '<div class="empty-hint"><span class="hand">' + (st.q ? "Nada con «" + esc(st.q) + "»" : "No hay productos así") + "</span><span>Probá con otra palabra" + (st.brand || st.noPrice || st.gone || st.noPhoto ? " o sacá los filtros" : "") + '.</span>' + (st.brand || st.noPrice || st.gone || st.noPhoto ? '<button class="btn sm" data-clear>' + icon("x") + "Sacar los filtros</button>" : "") + "</div>";
      var c = $("[data-clear]", box); if (c) c.onclick = function () { st.brand = ""; st.noPrice = st.gone = st.noPhoto = false; $("#brand", main).value = ""; drawList(); };
      return;
    }
    box.innerHTML = L.map(function (p, i) {
      var src = D.photoSrc(p);
      return '<button class="fcard' + (p.id === st.sel ? " is-sel" : "") + '" data-id="' + p.id + '" style="--i:' + i + '">' +
        '<span class="thumb' + (src ? "" : " empty") + '">' + (src ? '<img src="' + src + '" alt="">' : icon(p.kind === "service" ? "wrench" : "camera")) + "</span>" +
        '<span class="fc-d"><b>' + esc(p.desc) + "</b><small>" + esc(p.brand) + ' · <span class="print">' + esc(p.code) + "</span></small></span>" +
        (COSTS && p.m != null ? '<span class="fc-m">' + p.m + " %</span>" : "") +
        '<span class="tag' + (p.p == null ? " gray" : "") + '"><span class="hand">' + (p.p != null ? money(p.p) : p.noCost ? "sin costo" : "sin precio") + "</span></span></button>";
    }).join("");
    $$(".fcard", box).forEach(function (b) { b.onclick = function () { select(b.getAttribute("data-id")); }; });
    var sel = $(".fcard.is-sel", box); if (sel && !PH) setTimeout(function () { sel.scrollIntoView({ block: "center" }); }, 0);
  }
  function select(id, keep) {
    st.sel = id;
    $$(".fcard", main).forEach(function (b) { b.classList.toggle("is-sel", b.getAttribute("data-id") === id); });
    drawFicha(true);
    if (PH) openPhone();
  }

  /* ---------------- La etiqueta del producto ---------------- */
  function drawFicha(anim) {
    var p = st.sel ? D.product(st.sel) : null;
    if (PH && !p) { ficha.innerHTML = ""; return; }
    if (!p) {
      ficha.innerHTML = '<div class="big-tag empty"><span class="tag-hole"></span><div class="empty-hint"><svg viewBox="0 0 140 60" width="170"><path d="M130 30 C 90 60, 50 0, 12 30" fill="none" stroke="#8e7c69" stroke-width="2.5" stroke-dasharray="6 6"/><path d="M22 22l-10 8 12 4" fill="none" stroke="#8e7c69" stroke-width="2.5"/></svg><span class="hand">Elegí un producto</span><span>Tocá una tarjeta del fichero, o usá ↑ ↓ desde la búsqueda.</span></div></div>';
      return;
    }
    var src = D.photoSrc(p), calc = D.calc(p), sup = p.s[0] ? D.SUPPLIERS[p.s[0].sid] : null;
    var stockTxt = p.kind ? "" : p.stock == null ? "sin contar" : V3.qty(p.stock, p.unit);
    var front = '<div class="big-tag' + (p.discontinued ? " gone" : "") + '"><span class="tag-hole"></span>' +
      '<div class="bt-top"><div class="polaroid' + (src ? "" : " none") + '">' + (src ? '<img src="' + src + '" alt="">' : icon("camera") + "<span>Sin foto</span>") + '<span class="tape"></span></div>' +
      '<div class="bt-id"><h2>' + esc(p.desc) + "</h2><span class=\"brand\">" + esc(p.brand) + "</span>" +
      '<div class="codes"><span class="print">' + esc(p.code) + "</span>" + (p.barcode ? '<span class="bc">' + icon("barcode") + '<span class="print">' + p.barcode + "</span></span>" + (p.barcodeManual ? '<small class="muted">Lo cargó Lucía Ferreyra a mano</small>' : "") : '<small class="muted">Sin código de barras</small>') + "</div>" +
      '<div class="chips"><span class="chip">' + esc(p.unit) + '</span><span class="chip">IVA ' + String(p.vat).replace(".", ",") + " %" + (p.vatManual ? " · a mano" : "") + "</span>" + (p.discontinued ? '<span class="mark">Dado de baja</span>' : "") + "</div></div>" +
      '<div class="price-hang"><span class="string"></span><span class="tag big' + (p.p == null ? " gray" : "") + '"><span class="hand" id="price">' + (p.p != null ? money(p.p) : p.noCost ? "sin costo" : "sin precio") + "</span></span></div></div>" +
      (COSTS ? marginBlock(p) : "") +
      (COSTS ? '<div class="cost-row"><div><small>Proveedor</small><button class="link" data-go="supplier">' + esc(sup ? sup.name : "—") + '</button></div><div><small>Costo</small><b class="num">' + (p.c != null ? D.cents(p.c) : "—") + '</b></div><div><small>De la lista</small><button class="link" data-go="price-lists">' + esc(sup ? sup.list : "—") + "</button></div></div>" +
        (calc ? '<details class="adding-tape"' + (PH ? "" : " open") + '><summary>' + icon("print") + 'Así se calcula</summary><div class="tape-paper print" id="tape"></div></details>' : "") : "") +
      (p.kind ? "" : '<div class="stock-line">' + icon("box") + "<span>En el depósito: <b>" + stockTxt + "</b>" + (p.sector ? " · " + esc(D.sector(p.sector).name) : " · sin sector") + (p.min ? " · mínimo " + p.min : "") + '</span><button class="link" data-go="stock">Ver el stock</button></div>') +
      "</div>";
    var back = '<div class="bt-back"><span class="tag-hole"></span><h3 class="hand">Del otro lado</h3><p class="muted small">Lo que se cambia poco. Se guarda al elegirlo, con «Deshacer».</p><div class="back-grid">' +
      backItem("Unidad", '<div class="seg">' + ["un.", "m", "kg", "L"].map(function (u) { return '<button class="stamp' + (u === p.unit ? " is-on" : "") + '" data-unit="' + u + '">' + u + "</button>"; }).join("") + "</div>") +
      backItem("IVA", '<div class="seg">' + ["21", "10.5", "27", "0"].map(function (v) { return '<button class="stamp' + (String(p.vat) === v ? " is-on" : "") + '" data-vat="' + v + '">' + v.replace(".", ",") + " %</button>"; }).join("") + "</div>") +
      backItem("Código de barras", '<div class="seg"><label class="field sm"><input value="' + esc(p.barcode) + '" placeholder="De 4 a 32 letras y números"></label><button class="btn sm" data-scan>' + icon("barcode") + "Escanear el código</button>" + (p.barcode ? '<button class="btn sm ghost">Sacar el código</button>' : "") + "</div>") +
      backItem("Foto", '<div class="seg"><button class="btn sm">' + icon("download") + 'Elegir un archivo</button><button class="btn sm" data-cel>' + icon("phone") + "Sacar con el celular</button>" + (src ? '<button class="btn sm ghost">Quitar la foto</button>' : "") + '</div><small class="muted">También se puede arrastrar una foto acá o pegarla con Ctrl + V.</small>') +
      (MARGINS && p.m != null ? backItem("El margen", '<button class="btn sm ghost" data-nomargin>Sacar el margen</button>') : "") +
      (p.kind ? "" : backItem("El stock", '<div class="seg">' + (V3.can("Ajustar stock") ? '<button class="btn sm" data-stock-adjust="set" data-pid="' + p.id + '">Hay N</button><button class="btn sm" data-stock-adjust="take" data-pid="' + p.id + '">Sacar N</button>' : "") + '<button class="btn sm" data-stock-history data-pid="' + p.id + '">' + icon("clock") + 'La historia del stock</button><button class="btn sm ghost" data-go="stock">Mínimo y sector</button></div>')) +
      "</div></div>";
    var flip = h('<div class="flip ficha-flip' + (anim ? " anim-rise" : "") + '"><div class="flip-inner"><div class="face front">' + front + (DATA || !PH ? '<button class="dogear big" data-flip title="Dar vuelta la etiqueta (Alt + .)"><span class="sr">Dar vuelta</span></button>' : "") + '</div><div class="face back">' + back +
      '<button class="btn sm turn" data-unflip>' + icon("flip") + "Dar vuelta</button></div></div></div>");
    ficha.innerHTML = ""; if (PH) ficha.appendChild(h('<button class="btn back-btn" data-phback>' + icon("back") + "Volver al fichero</button>")); ficha.appendChild(flip);
    if (!DATA) $$(".bt-back .stamp, .bt-back .btn, .bt-back input", flip).forEach(function (b) { b.disabled = true; });
    drawTape(p);
    wireMargin(p, flip);
    $$("[data-unit],[data-vat]", flip).forEach(function (b) { b.onclick = function () { $$(b.hasAttribute("data-unit") ? "[data-unit]" : "[data-vat]", flip).forEach(function (x) { x.classList.toggle("is-on", x === b); }); V3.done((b.hasAttribute("data-unit") ? "La unidad" : "El IVA") + " quedó en " + b.textContent + ".", function () {}); }; });
    var sc = $("[data-scan]", flip); if (sc) sc.onclick = function () { V3.scanner({ onRead: function (c) { V3.done("Código " + c + " cargado.", function () {}); } }); };
    var ce = $("[data-cel]", flip); if (ce) ce.onclick = function () { V3.photoRequest({ "for": "de " + p.desc, photo: p.photo || "hammer", onPhoto: function () { V3.done("La foto quedó en la ficha."); } }); };
    var nm = $("[data-nomargin]", flip); if (nm) nm.onclick = function () { flip.classList.remove("is-flipped"); V3.done("Sacaste el margen: queda «sin precio».", function () {}); };
    var pb = $("[data-phback]", ficha); if (pb) pb.onclick = closePhone;
  }
  function backItem(t, body) { return '<div class="back-item"><b>' + t + "</b>" + body + "</div>"; }

  /* La perilla del margen: cinco posiciones (los márgenes rápidos, Alt + 1 a 5) y «Otro» */
  function marginBlock(p) {
    if (p.kind) return "";
    var stops = D.QUICK, can = MARGINS;
    return '<div class="margin-box' + (can ? "" : " ro") + '"><div class="knob-wrap"><div class="mknob" id="knob" style="--a:' + angle(p.m) + 'deg"><span class="pointer"></span></div>' +
      stops.map(function (m, i) { var a = -90 + i * 45, r = a * Math.PI / 180; return '<button class="stop' + (p.m === m ? " is-on" : "") + '" data-m="' + m + '" data-key="' + (i + 1) + '" style="--x:' + Math.round(165 + 112 * Math.sin(r)) + 'px;--y:' + Math.round(124 - 100 * Math.cos(r)) + 'px"' + (can ? "" : " disabled") + '><b>' + m + " %</b><small>" + money(priceWith(p, m)) + "</small></button>"; }).join("") +
      '</div><div class="margin-side"><span class="muted small">El margen</span><b class="mg-now" id="mgnow">' + (p.m != null ? p.m + " %" : "sin margen") + "</b>" +
      (can ? '<label class="field sm" data-key="M">' + '<input inputmode="numeric" id="mgother" placeholder="Otro: 1 a 10.000"><span class="muted">%</span></label>' : '<small class="muted">Para cambiarlo hace falta «Cambiar márgenes».</small>') + "</div></div>";
  }
  function angle(m) { var i = D.QUICK.indexOf(m); return i < 0 ? 0 : -90 + i * 45; }
  function priceWith(p, m) { var c = D.calc(p, m); return c ? c.price : null; }
  function wireMargin(p, root) {
    $$(".stop", root).forEach(function (b) {
      b.onclick = function () {
        var old = p.m, m = +b.getAttribute("data-m"); setMargin(p, m, root);
        V3.done("Margen " + m + " %: " + money(p.p) + ".", function () { setMargin(p, old, root); });
      };
    });
    var o = $("#mgother", root); if (o) o.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return; var v = parseInt(o.value, 10);
      if (!(v >= 1 && v <= 10000) || String(v) !== o.value.trim()) { if (!$(".err-note", root)) o.closest(".margin-side").insertAdjacentHTML("beforeend", '<p class="err-note">' + icon("warning") + "Un número entero de 1 a 10.000</p>"); return; }
      var old = p.m; setMargin(p, v, root); o.value = ""; V3.done("Margen " + v + " %: " + money(p.p) + ".", function () { setMargin(p, old, root); });
    });
  }
  function setMargin(p, m, root) {
    p.m = m; var c = D.calc(p, m); p.p = c ? c.price : null;
    var k = $("#knob", root); if (k) k.style.setProperty("--a", angle(m) + "deg");
    $$(".stop", root).forEach(function (b) { b.classList.toggle("is-on", +b.getAttribute("data-m") === m); });
    var pr = $("#price", root); if (pr) { pr.textContent = p.p != null ? money(p.p) : "sin precio"; pr.parentNode.classList.remove("anim-pop"); void pr.offsetWidth; pr.parentNode.classList.add("anim-pop"); }
    $("#mgnow", root).textContent = m != null ? m + " %" : "sin margen";
    drawTape(p);
    var card = $('.fcard[data-id="' + p.id + '"] .tag .hand'); if (card) card.textContent = p.p != null ? money(p.p) : "sin precio";
    var fm = $('.fcard[data-id="' + p.id + '"] .fc-m'); if (fm) fm.textContent = m + " %";
  }
  function drawTape(p) {
    var t = $("#tape"); if (!t) return; var c = D.calc(p); if (!c) { t.innerHTML = "Sin margen: no hay cuenta."; return; }
    var lines = (p.s[0] && p.s[0].lines) || [];
    t.innerHTML = lines.map(function (l) { return "<div><span>" + esc(l[0]) + "</span><span>" + esc(l[1]) + "</span></div>"; }).join("") +
      "<div class=\"sep\"></div><div><span>Costo</span><span>" + D.cents(c.cost) + "</span></div><div><span>× (1 + " + c.margin + " % de margen)</span><span>= " + D.cents(c.withM) + "</span></div>" +
      "<div><span>× (1 + " + String(c.vat).replace(".", ",") + " % de IVA)</span><span>= " + D.cents(c.withVat) + "</span></div><div><span>Redondeo al paso de " + money(D.STEP) + "</span><span>+ " + D.cents(c.rounding) + '</span></div><div class="tot"><span>Precio</span><span>' + money(c.price) + "</span></div>";
  }

  /* ---------------- El código leído (07 · R7.5) ---------------- */
  function readCode(code) {
    var q = $("#q", main); q.value = code; st.q = code;
    var hits = products.filter(function (p) { return p.barcode === code; });
    var live = hits.filter(function (p) { return !p.discontinued; });
    if (live.length === 1) { drawList(); select(live[0].id); return; }
    if (live.length > 1) { drawList(); return; }
    if (hits.length) { $("#cards", main).innerHTML = '<div class="empty-hint"><span class="hand">Lo tiene ' + esc(hits[0].desc) + ', dado de baja</span><button class="btn sm" data-id="' + hits[0].id + '">Ver su etiqueta</button></div>'; return; }
    $("#cards", main).innerHTML = '<div class="unknown-code card"><div class="print code-big">' + icon("barcode") + " " + code + '</div><b>Ningún producto tiene este código</b>' +
      (DATA ? '<button class="btn" data-load>' + icon("tag") + "Cargarlo a un producto</button>" : "") + "</div>";
    var l = $("[data-load]", main); if (l) l.onclick = function () { V3.note("Elegí a qué producto cargarle el código " + code + ": buscá por palabras."); q.value = ""; st.q = ""; drawList(); main.classList.add("loading-code"); };
  }

  /* ---------------- Celular: la etiqueta a pantalla completa ---------------- */
  function openPhone() { main.classList.add("show-ficha"); main.scrollTop = 0; }
  function closePhone() { main.classList.remove("show-ficha"); st.sel = null; $$(".fcard.is-sel", main).forEach(function (b) { b.classList.remove("is-sel"); }); }

  /* «Armar un combo» (07 · pantalla 8; 10 · R7.2, R7.3): una caja de cartón abierta. Se le ponen adentro los
     componentes (productos del catálogo que no son combos), cada uno con su cantidad, y el descuento. El precio
     es la suma menos el descuento, redondeado para arriba al paso de $ 100. */
  function comboSheet() {
    var items = [], body = h('<div class="combo">' +
      '<div class="combo-box" aria-hidden="true"><svg viewBox="0 0 120 70"><path d="M10 26h100v40H10z" fill="#c99a5b" stroke="#7a5528" stroke-width="2"/><path d="M10 26l-8-14h48l8 14M110 26l8-14H70l-8 14" fill="#dcb37a" stroke="#7a5528" stroke-width="2"/><path d="M50 26v40" stroke="#e9d4a6" stroke-width="7" opacity=".85"/></svg></div>' +
      '<label class="field big">' + icon("pencil") + '<input data-cdesc placeholder="Cómo se llama el combo (por ejemplo: Kit amurado)" data-autofocus></label>' +
      '<div class="err-note" data-ce="desc" hidden></div>' +
      '<div class="combo-in" data-in></div>' +
      '<div class="err-note" data-ce="in" hidden></div>' +
      '<label class="field">' + icon("search") + '<input data-cq placeholder="Agregar: buscá un producto" autocomplete="off"></label>' +
      '<div class="combo-found" data-found></div>' +
      '<div class="combo-sum"><label class="combo-disc"><span>Descuento</span>' + V3.stepper({ value: 10, min: 0, max: 99, unit: "%", sm: true, id: "cdisc" }) + "</label>" +
      '<div class="combo-price"><small data-csum></small><b data-cprice>$ 0</b></div></div>' +
      '<p class="muted small">Le damos un código propio al guardarlo. El código de barras se le carga después, en su etiqueta.</p></div>');
    var s = V3.sheet({ title: "Armar un combo", width: 600, icon: icon("box"), body: body,
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn main" data-save data-needs-net data-key="G">' + icon("check") + "Guardar el combo</button>" });
    var q = $("[data-cq]", s.el), found = $("[data-found]", s.el), inn = $("[data-in]", s.el);
    function err(k, m) { var e = $('[data-ce="' + k + '"]', s.el); e.hidden = !m; e.innerHTML = m ? icon("warning") + m : ""; }
    function find() {
      var t = q.value.trim(); if (!t) { found.innerHTML = ""; return; }
      var r = D.search(t).filter(function (p) { return !p.kind && p.p != null && !p.discontinued && !items.some(function (x) { return x.p.id === p.id; }); }).slice(0, 4);
      found.innerHTML = r.length ? r.map(function (p) { return '<button class="combo-hit" data-add="' + p.id + '">' + D.thumb(p) + "<span>" + esc(p.desc) + "<small>" + money(p.p) + "</small></span>" + icon("plus") + "</button>"; }).join("") :
        '<p class="muted small">No aparece nada. Un combo no lleva otros combos ni servicios.</p>';
    }
    function paint() {
      inn.innerHTML = items.length ? items.map(function (x, i) { return '<div class="combo-row" data-i="' + i + '">' + D.thumb(x.p) + '<span class="grow">' + esc(x.p.desc) + "<small>" + money(x.p.p) + " c/u</small></span>" + V3.stepper({ value: x.q, min: 1, sm: true }) + '<button class="btn icon round sm" data-out title="Sacar de la caja">' + icon("x") + "</button></div>"; }).join("") :
        '<p class="muted small combo-empty">La caja está vacía: buscá abajo lo que lleva adentro.</p>';
      $$(".combo-row", inn).forEach(function (r) { var i = +r.getAttribute("data-i"), inp = $("input", r);
        inp.addEventListener("input", function () { items[i].q = Math.max(1, +inp.value || 1); total(); });
        $("[data-out]", r).onclick = function () { items.splice(i, 1); paint(); }; });
      total();
    }
    function total() {
      var sum = items.reduce(function (a, x) { return a + x.p.p * x.q; }, 0), d = Math.min(99, Math.max(0, +$("#cdisc", s.el).value || 0));
      var price = Math.ceil(sum * (1 - d / 100) / 100) * 100;
      $("[data-csum]", s.el).textContent = items.length ? money(sum) + " − " + d + " %, redondeado" : "Sin componentes";
      $("[data-cprice]", s.el).textContent = money(price);
    }
    q.addEventListener("input", find);
    found.addEventListener("click", function (e) { var b = e.target.closest("[data-add]"); if (!b) return; items.push({ p: D.product(b.getAttribute("data-add")), q: 1 }); q.value = ""; found.innerHTML = ""; err("in"); paint(); q.focus(); });
    $("#cdisc", s.el).addEventListener("input", total);
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-save]", s.el).onclick = function () {
      var name = $("[data-cdesc]", s.el).value.trim(), bad = false;
      if (!name) { err("desc", "Ponele un nombre al combo."); bad = true; } else err("desc");
      if (!items.length) { err("in", "Poné adentro al menos un producto."); bad = true; }
      if (bad) { s.el.classList.remove("anim-wobble"); void s.el.offsetWidth; s.el.classList.add("anim-wobble"); return; }
      s.close(); V3.done("Combo «" + esc(name) + "» guardado, con el código propio CB-0013.", function () { V3.note("Se deshizo el combo."); });
    };
    paint();
  }
})();
