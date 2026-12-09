/* Bloque C · La base del bloque: la cajonera (Catálogo) y las listas de los proveedores.
   Lo que usan todas las pantallas del bloque: sumar sus ids a lo que está hecho (V3_READY), ir a una pantalla
   con algo elegido (?sup=, ?p=, ?list=), los casos propios de una pantalla que no es del bloque (?cx=) y los
   datos de ejemplo que el kit no trae (las sugerencias de duplicados, los ítems libres, el detalle de una
   lista, la historia de un producto, las ofertas y lo conversado con la IA).
   Se carga después de kit.js. */
(function () {
  "use strict";
  var V3 = window.V3, CAT = window.CAT, D = window.D2, esc = V3.esc, icon = V3.icon;
  var C3 = V3.C3 = {};
  var Q = new URLSearchParams(location.search);

  /* ---------------- Las pantallas del bloque C que ya están ---------------- */
  var MINE = ["duplicates", "free-items", "price-lists", "price-list-review", "supplier", "own-list"];
  window.V3_READY = window.V3_READY || [];
  MINE.forEach(function (id) { if (window.V3_READY.indexOf(id) < 0) window.V3_READY.push(id); });

  /* Ir a una pantalla con algo elegido: lo de siempre (quién, conexión, vínculo) más lo que se le pasa */
  C3.goWith = function (id, extra) {
    if (window.V3_READY.indexOf(id) < 0) { V3.go(id); return; }
    var p = new URLSearchParams(V3.carry().replace(/^\?/, ""));
    Object.keys(extra || {}).forEach(function (k) { if (extra[k] != null) p.set(k, extra[k]); });
    var s = p.toString();
    location.href = "../" + id + "/index.html" + (s ? "?" + s : "");
  };
  C3.param = function (k) { return Q.get(k); };
  /* Un toque en [data-gowith="supplier" data-sup="bul"] lleva con lo elegido */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-gowith]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    var x = {}; ["sup", "p", "list"].forEach(function (k) { if (t.getAttribute("data-" + k)) x[k] = t.getAttribute("data-" + k); });
    C3.goWith(t.getAttribute("data-gowith"), x);
  }, true);

  /* Los casos de una pantalla piloto que el bloque C le suma (Productos): una tanda más en el panel «Estados» */
  C3.extraCases = function (title, list) {
    var cur = Q.get("cx") || "";
    new MutationObserver(function () {
      var p = document.querySelector(".mock-panel"); if (!p || p.querySelector(".c-cases")) return;
      var fs = V3.h('<fieldset class="c-cases"><legend>' + esc(title) + '</legend><div class="opts">' + [["", "Nada"]].concat(list).map(function (o) {
        return '<button class="opt' + (cur === o[0] ? " on" : "") + '" data-cx="' + o[0] + '">' + esc(o[1]) + "</button>"; }).join("") + "</div></fieldset>");
      p.appendChild(fs);
      V3.$$("[data-cx]", fs).forEach(function (b) { b.onclick = function () { var q = new URLSearchParams(location.search); var v = b.getAttribute("data-cx"); if (v) q.set("cx", v); else q.delete("cx"); location.search = q.toString() ? "?" + q.toString() : ""; }; });
    }).observe(document.body, { childList: true });
    return cur;
  };

  /* ---------------- Lo que se repite ---------------- */
  C3.sup = function (sid) { return CAT.SUP[sid]; };
  C3.prod = function (id) { return D.product(id); };
  C3.raw = function (id) { return CAT.PROD[id]; };
  C3.listOf = function (pid) { var r = CAT.PROD[pid]; return r && r.s && r.s[0] ? CAT.list(r.s[0].list) : null; };
  C3.stockTxt = function (p) { if (p.kind) return "—"; return p.stock == null ? "sin contar" : V3.qty(p.stock, p.unit); };
  C3.thumb = function (p, cls) {
    var src = D.photoSrc(p);
    return '<span class="thumb ' + (cls || "") + (src ? "" : " empty") + '">' + (src ? '<img src="' + src + '" alt="">' : icon(p.kind === "service" ? "wrench" : "camera")) + "</span>";
  };
  C3.price = function (p) { return p.p != null ? V3.money(p.p) : p.noCost ? "sin costo" : "sin precio"; };
  C3.pct = function (n) { return String(Math.round(n * 10) / 10).replace(".", ","); };
  C3.needNetSign = function (main, text) {
    main.appendChild(V3.h('<div class="hanging-sign anim-drop c-net-sign"><span class="cords"></span><div class="board"><b class="hand">Sin conexión</b><span>' + esc(text) + '</span><button class="btn sm" data-retry>' + icon("refresh") + "Reintentar</button></div></div>"));
  };
  /* Por qué la IA no se usa ahora (07 · R11.4, 15 · R15.3, 08 · R10.12): sale de ?case= o ?cx= */
  C3.aiWhy = function (c) {
    return { cap: "se alcanzó el tope de la IA de este mes", nokey: "falta cargar la clave", noanswer: "Claude no contesta", aioff: "la IA está apagada", nocredit: "la cuenta de la IA no tiene crédito" }[c] || null;
  };

  /* ---------------- Dibujos del bloque (lo que el kit no trae) ---------------- */
  var INK = "#2a2119";
  function svg(vb, body, cls) { return '<svg class="' + (cls || "") + '" viewBox="' + vb + '" aria-hidden="true">' + body + "</svg>"; }
  C3.art = {
    /* La abrochadora: unir */
    stapler: function () {
      return svg("0 0 96 56", '<rect x="6" y="40" width="84" height="10" rx="4" fill="#3b4248" stroke="' + INK + '" stroke-width="1.6"/>' +
        '<path d="M10 38c0-10 8-16 18-16h54a6 6 0 0 1 6 6v8H10z" fill="#c23b22" stroke="' + INK + '" stroke-width="1.6"/>' +
        '<path d="M18 30h60" stroke="#e7826b" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="44" r="3" fill="#a9b0b6" stroke="' + INK + '"/>', "c-art stapler");
    },
    /* La tijera: separar */
    scissors: function () {
      return svg("0 0 64 48", '<circle cx="14" cy="34" r="8" fill="none" stroke="#c23b22" stroke-width="4"/><circle cx="14" cy="14" r="8" fill="none" stroke="#c23b22" stroke-width="4"/>' +
        '<path d="M21 30 60 8M21 18 60 40" stroke="#8b949b" stroke-width="5" stroke-linecap="round"/><circle cx="34" cy="24" r="2.5" fill="' + INK + '"/>', "c-art scissors");
    },
    /* El cuaderno: la historia */
    notebook: function () {
      return svg("0 0 64 72", '<rect x="8" y="4" width="50" height="64" rx="3" fill="#2f6bbd" stroke="' + INK + '" stroke-width="1.6"/><rect x="14" y="4" width="44" height="64" rx="2" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.2"/>' +
        '<path d="M14 18h44M14 28h44M14 38h44M14 48h44M14 58h44" stroke="#9fb7dc" stroke-width="1"/><path d="M22 4v64" stroke="#e08a7a" stroke-width="1.2"/>' +
        '<path d="M26 24l6-4 6 3 8-8 6 4" fill="none" stroke="#c23b22" stroke-width="2"/>' +
        '<g fill="#a9b0b6" stroke="' + INK + '" stroke-width="1">' + [12, 24, 36, 48, 60].map(function (y) { return '<rect x="4" y="' + (y - 3) + '" width="10" height="5" rx="2.5"/>'; }).join("") + "</g>", "c-art notebook");
    },
    /* La cámara de fotos instantáneas: buscar con una foto */
    polaroidCam: function () {
      return svg("0 0 64 52", '<rect x="4" y="10" width="56" height="38" rx="6" fill="#f3efe6" stroke="' + INK + '" stroke-width="1.8"/><rect x="4" y="34" width="56" height="14" rx="0" fill="#2f363c"/>' +
        '<path d="M4 34h56v8a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="#2f363c" stroke="' + INK + '" stroke-width="1.8"/>' +
        '<path d="M14 10l3-6h12l3 6" fill="#c9ced2" stroke="' + INK + '" stroke-width="1.5"/>' +
        '<circle cx="32" cy="27" r="12" fill="#2f363c" stroke="' + INK + '" stroke-width="1.8"/><circle cx="32" cy="27" r="7" fill="#3d6e9e"/><circle cx="29" cy="24" r="2.2" fill="#cfe3f5"/>' +
        '<rect x="46" y="15" width="8" height="5" rx="1" fill="#ffd84a" stroke="' + INK + '"/><circle cx="12" cy="20" r="3" fill="#c23b22" stroke="' + INK + '"/>' +
        '<path d="M8 41h20M36 41h20" stroke="#c23b22" stroke-width="2"/><path d="M8 44h20M36 44h20" stroke="#ffd84a" stroke-width="2"/>', "c-art pcam");
    },
    /* La ranura de las listas: el buzón en la puerta */
    slot: function () {
      return svg("0 0 200 92", '<rect x="6" y="18" width="188" height="56" rx="10" fill="#c9a14a" stroke="' + INK + '" stroke-width="2"/>' +
        '<rect x="12" y="24" width="176" height="44" rx="7" fill="#e2c46a"/><rect x="28" y="38" width="144" height="16" rx="5" fill="#2a1a0c" stroke="#6b4f14" stroke-width="2"/>' +
        '<path d="M30 40h140" stroke="#000" stroke-opacity=".5" stroke-width="3"/>' +
        '<circle cx="18" cy="30" r="3" fill="#8d6a1f"/><circle cx="182" cy="30" r="3" fill="#8d6a1f"/><circle cx="18" cy="62" r="3" fill="#8d6a1f"/><circle cx="182" cy="62" r="3" fill="#8d6a1f"/>' +
        '<text x="100" y="66" text-anchor="middle" font-family="monospace" font-weight="700" font-size="9" letter-spacing="4" fill="#6b4f14">LISTAS</text>', "c-art slot");
    },
    /* Un sobre de lista (en espera, roto, con pregunta) */
    envelope: function (tone) {
      var fill = tone === "bad" ? "#ffd9cc" : tone === "ask" ? "#fff3c4" : "#e3ecf9";
      var torn = tone === "bad" ? '<path d="M44 8l-5 7 6 4-4 7" fill="none" stroke="#c23b22" stroke-width="2.2"/>' : "";
      return svg("0 0 64 44", '<rect x="3" y="5" width="58" height="36" rx="3" fill="' + fill + '" stroke="' + INK + '" stroke-width="1.6"/><path d="M3 8l29 19 29-19" fill="none" stroke="' + INK + '" stroke-width="1.6"/>' +
        '<rect x="46" y="9" width="10" height="11" fill="#fff" stroke="' + INK + '" stroke-width="1"/><path d="M48 12h6M48 15h6" stroke="#c23b22"/>' + torn, "c-art env " + (tone || ""));
    },
    /* La etiquetadora: aplicar una lista */
    labelGun: function () {
      return svg("0 0 140 90", '<path d="M18 22h78l14 14v16H58l-10 34H26l8-34H18z" fill="#e8e3d6" stroke="' + INK + '" stroke-width="2"/>' +
        '<rect x="22" y="26" width="60" height="20" rx="3" fill="#2a2119"/><text x="52" y="40" text-anchor="middle" font-family="monospace" font-weight="700" font-size="11" fill="#7dff8a">$ 5.900</text>' +
        '<path d="M96 22l14 14" stroke="' + INK + '" stroke-width="2"/><circle cx="118" cy="44" r="14" fill="#fff6c8" stroke="' + INK + '" stroke-width="2"/><circle cx="118" cy="44" r="5" fill="#d4ad7b" stroke="' + INK + '"/>' +
        '<path d="M110 52l4 22 18-4-6-18" fill="#fff6c8" stroke="' + INK + '" stroke-width="1.5"/><path d="M40 54l-6 26" stroke="#c23b22" stroke-width="5" stroke-linecap="round"/>', "c-art lgun");
    },
    /* El sello de goma */
    rubber: function () {
      return svg("0 0 64 64", '<rect x="24" y="4" width="16" height="22" rx="7" fill="#5e3a1c" stroke="' + INK + '" stroke-width="1.6"/><rect x="14" y="26" width="36" height="12" rx="2" fill="#9a6334" stroke="' + INK + '" stroke-width="1.6"/>' +
        '<rect x="10" y="38" width="44" height="12" rx="2" fill="#c23b22" stroke="' + INK + '" stroke-width="1.6"/>', "c-art rubber");
    },
    /* El bibliorato de los revisados */
    archiveBox: function (n) {
      return svg("0 0 90 80", '<path d="M8 22h74v52H8z" fill="#d4ad7b" stroke="' + INK + '" stroke-width="1.8"/><path d="M4 14h82v10H4z" fill="#c89c66" stroke="' + INK + '" stroke-width="1.8"/>' +
        '<rect x="28" y="36" width="34" height="18" rx="2" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.2"/><text x="45" y="49" text-anchor="middle" font-family="monospace" font-weight="700" font-size="11" fill="' + INK + '">' + (n == null ? "" : n) + "</text>" +
        '<path d="M14 18l6-14h8l-4 14M60 18l6-14h8l-4 14" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.2"/>', "c-art archive");
    },
    /* La lupa grande: buscar duplicados */
    magnifier: function () {
      return svg("0 0 80 80", '<circle cx="32" cy="32" r="22" fill="#dff1ff" fill-opacity=".55" stroke="#5e3a1c" stroke-width="7"/><circle cx="32" cy="32" r="22" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' +
        '<path d="M48 48l22 22" stroke="#5e3a1c" stroke-width="10" stroke-linecap="round"/><path d="M22 22a14 14 0 0 1 12-6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>', "c-art magnifier");
    },
    /* La planilla modelo: un talonario en blanco */
    pad: function () {
      return svg("0 0 80 90", '<rect x="10" y="10" width="60" height="76" rx="3" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.8"/><rect x="10" y="10" width="60" height="12" fill="#3f9a4f" stroke="' + INK + '" stroke-width="1.8"/>' +
        '<path d="M10 34h60M10 46h60M10 58h60M10 70h60M28 22v64M48 22v64" stroke="#9fb7dc" stroke-width="1"/><path d="M14 4h52" stroke="#8b949b" stroke-width="5" stroke-linecap="round"/>', "c-art pad");
    }
  };

  /* ---------------- Los datos de ejemplo del bloque ---------------- */
  /* Las sugerencias de duplicados (07 · R11): las seis del menú */
  C3.DUPS = [
    { id: "d1", a: "disc", b: "disc2", why: "barcode" },
    { id: "d2", a: "tapeel", b: "tapeel2", why: "desc" },
    { id: "d3", a: "screws", b: "screws2", why: "same", note: "Los dos son tornillos autoperforantes de 8 × 1\" de Fixser en caja de 100: cambia solo cómo está escrito." },
    { id: "d4", a: "nails", b: "nails2", why: "same", note: "Son clavos punta París de 2\" de Acindar; uno se vende por kilo y el otro por bolsa de 1 kg." },
    { id: "d5", a: "wrench", b: "wrench2", why: "maybe", note: "Las dos son llaves combinadas de 13 mm de Bremen, pero una dice «cromo vanadio» y la otra no." },
    { id: "d6", a: "lamp", b: "lamp12b", why: "maybe", note: "Las dos son lámparas LED de 12 W, E27 y luz fría, pero de marcas distintas." }
  ];
  C3.WHY = {
    barcode: { name: "Mismo código de barras", short: "Mismo código", icon: "barcode", tone: "green" },
    desc: { name: "Misma descripción", short: "Misma descripción", icon: "note", tone: "green" },
    same: { name: "Claude: es el mismo", short: "Claude: es el mismo", icon: "chat", tone: "blue" },
    maybe: { name: "Claude: puede ser", short: "Claude: puede ser", icon: "chat", tone: "amber" }
  };

  /* Los ítems libres vendidos (10 · R2.9) */
  C3.FREE = [
    { id: "f1", desc: "Arandela de goma para canilla 1/2\"", qty: 6, price: 300, by: "Marcos Paz", at: "Hoy 11:20" },
    { id: "f2", desc: "Cadena galvanizada 4 mm (por metro)", qty: 3, price: 2800, by: "Ana Núñez", at: "Hoy 10:05" },
    { id: "f3", desc: "Tarugo 8 con tope", qty: 20, price: 90, by: "Marcos Paz", at: "Ayer 18:02" },
    { id: "f4", desc: "Llave de paso 3/4 esférica", qty: 1, price: 9500, by: "Lucía Ferreyra", at: "Ayer 12:40" },
    { id: "f5", desc: "Afilado de tijera", qty: 1, price: 4000, by: "Tomás Rivas", at: "5/12 17:30" },
    { id: "f6", desc: "Lija al agua N.º 180", qty: 4, price: 650, by: "Ana Núñez", at: "5/12 10:15" },
    { id: "f7", desc: "Precinto plástico 20 cm x 100", qty: 1, price: 3200, by: "Marcos Paz", at: "4/12 9:48" }
  ];
  C3.FREE_DONE = [
    { id: "r1", desc: "Tornillo autoperf. 8x1 suelto", qty: 30, price: 120, by: "Marcos Paz", at: "3/12 16:10", pid: "screws", doneBy: "Lucía Ferreyra", doneAt: "4/12" },
    { id: "r2", desc: "Pila AA alcalina", qty: 4, price: 900, by: "Ana Núñez", at: "2/12 11:00", pid: null, doneBy: "Lucía Ferreyra", doneAt: "3/12" },
    { id: "r3", desc: "Cinta aisladora (la negra de 20)", qty: 2, price: 1500, by: "Tomás Rivas", at: "1/12 18:45", pid: "tapeel", doneBy: "Lucía Ferreyra", doneAt: "2/12" }
  ];

  /* Lo conversado con la IA al escribir el lector de Herrajes Oeste (08 · R10.7) */
  C3.CHAT = {
    "her-1207": [
      { who: "ai", at: "Ayer 17:49", text: "Estoy leyendo la planilla de Herrajes Oeste: tiene 486 filas en dos hojas, «Precios» y «Novedades». La segunda repite productos de la primera." },
      { who: "ai", at: "Ayer 17:50", ask: true, text: "En la hoja «Precios» hay dos columnas de precio: «P. LISTA» y «P. GREMIO». ¿Cuál es el que te cobran a vos?",
        clip: [["CÓDIGO", "DESCRIPCIÓN", "P. LISTA", "P. GREMIO"], ["BM-3BP", "Bisagra munición 3\" bronce platil", "2.300,00", "1.955,00"], ["PR-503", "Cerradura embutir 503 puerta placa", "15.800,00", "13.430,00"], ["FV-411", "Canilla monocomando cocina", "15.500,00", "13.175,00"]] }
    ],
    "pin-1206": [
      { who: "ai", at: "6/12 12:31", text: "Escribí el lector de «Ribera ofertas diciembre»: leo el código, la descripción, el precio de lista y el porcentaje de oferta de la columna «DTO»." },
      { who: "me", name: "Lucía Ferreyra", at: "6/12 12:33", text: "Ojo que los thinner vienen por litro, no por lata." },
      { who: "ai", at: "6/12 12:34", text: "Corregido: los productos con «TH-» en el código ahora se leen por litro. La lista quedó en espera para que la revises." }
    ]
  };
})();
