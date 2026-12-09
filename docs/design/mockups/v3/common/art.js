/* Ferrebress · Versión 3 · Los dibujos
   Todo dibujado a mano en SVG para esta versión (nada bajado): los íconos de trazo (24 × 24, tinta de
   2 px con puntas redondas) y las ilustraciones de los lugares del local y de los objetos.
   V3.icon("scan") devuelve el <svg>; V3.art.room("sell") el dibujo de un lugar; V3.art.obj("bulb", {state}) un objeto. */
(function () {
  "use strict";
  var V3 = window.V3 = window.V3 || {};

  /* ---------------- Los íconos de trazo ---------------- */
  var I = {
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>',
    pencil: '<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/><path d="M4 20l5-1"/>',
    scan: '<path d="M3 6h11l2 3v3H7l-2 7H3z" fill="currentColor" fill-opacity=".12"/><path d="M8 12l-1 7"/><path d="M16 9h5"/><path d="M17 6.5l4-1.5M17 11.5l4 1.5"/>',
    barcode: '<path d="M4 5v14M7 5v14M9.5 5v14M13 5v14M15 5v14M18 5v14M20 5v14"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    back: '<path d="M10 5l-7 7 7 7"/><path d="M3 12h18"/>',
    next: '<path d="M14 5l7 7-7 7"/><path d="M21 12H3"/>',
    undo: '<path d="M9 7 4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -6)"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4.5-7 8-7s7 2 8 7"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-4 3.5-6 6.5-6s5.7 2 6.5 6"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14c3 0 5 2 5.5 5"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    computer: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
    bulb: '<path d="M9 17h6M10 20h4"/><path d="M8.5 14.5A6 6 0 1 1 15.5 14.5c-.8.7-1.5 1.5-1.5 2.5h-4c0-1-.7-1.8-1.5-2.5z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="M3.5 6.5 12 13l8.5-6.5"/>',
    mailbox: '<path d="M4 20v-8a5 5 0 0 1 10 0v8z"/><path d="M14 9h4a2 2 0 0 1 2 2v9H14"/><path d="M7 12h4"/><path d="M17 4v5M17 4h3v2.5h-3"/>',
    door: '<path d="M5 21V4h10v17"/><path d="M15 6l4 1.5V21h-4"/><circle cx="12" cy="13" r=".8" fill="currentColor"/><path d="M3 21h18"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/><path d="M12 14.5v2.5"/>',
    key: '<circle cx="7.5" cy="12" r="4"/><path d="M11.5 12H21M18 12v3.5M15 12v2.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    box: '<path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9"/>',
    drawer: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 12h18"/><path d="M10 8.5h4M10 15.5h4"/>',
    warning: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
    refresh: '<path d="M20 7v5h-5"/><path d="M19.5 12A7.5 7.5 0 1 1 17 6.5L20 9"/>',
    flip: '<path d="M4 9a8 8 0 0 1 14-3l2 2"/><path d="M20 4v4h-4"/><path d="M20 15a8 8 0 0 1-14 3l-2-2"/><path d="M4 20v-4h4"/>',
    spike: '<path d="M12 2v15"/><path d="M5 21h14l-2-4H7z"/><path d="M8 8l8-2M8 12l8 1"/>',
    money: '<rect x="2.5" y="6" width="19" height="12" rx="1.5"/><circle cx="12" cy="12" r="2.8"/><path d="M5.5 9v6M18.5 9v6"/>',
    card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 9.5h19M6 15h4"/>',
    qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5"/><rect x="14" y="3.5" width="6.5" height="6.5"/><rect x="3.5" y="14" width="6.5" height="6.5"/><path d="M14 14h3v3h-3zM17.5 17.5h3v3h-3zM14 20.5h1.5M20.5 14v1.5"/>',
    book: '<path d="M5 3.5h12a2 2 0 0 1 2 2v15H7a2 2 0 0 1-2-2z"/><path d="M5 18.5a2 2 0 0 1 2-2h12"/><path d="M9 7.5h6M9 10.5h6"/>',
    voucher: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M9 7v10" stroke-dasharray="2 2"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    scale: '<path d="M12 4v16M7 20h10"/><path d="M4 7h16"/><path d="M4 7 1.5 13a3 3 0 0 0 5 0zM20 7l-2.5 6a3 3 0 0 0 5 0z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    wrench: '<path d="M14.5 4a4.5 4.5 0 0 0-4 6.3L4 16.8 7.2 20l6.5-6.5A4.5 4.5 0 0 0 20 9.5l-2.7 2.7-3-1-1-3L16 5.5A4.5 4.5 0 0 0 14.5 4z"/>',
    hammer: '<path d="M14 4.5 9 5l-2 2 2 2 2-1 7 7 2.5-2.5-7-7 1-2z"/><path d="M10 11 3.5 17.5 6.5 20.5 13 14"/>',
    truck: '<path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5V16h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".7" fill="currentColor"/>',
    eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    chevR: '<path d="M9 5l7 7-7 7"/>', chevL: '<path d="M15 5l-7 7 7 7"/>', chevD: '<path d="M5 9l7 7 7-7"/>', chevU: '<path d="M5 15l7-7 7 7"/>',
    print: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="1.5"/><path d="M7 14h10v6.5H7z"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    download: '<path d="M12 4v11M7 10.5 12 15.5l5-5"/><path d="M4 19.5h16"/>',
    coins: '<ellipse cx="9" cy="7.5" rx="6" ry="2.5"/><path d="M3 7.5v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4"/><path d="M9 14v3.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4c0-1.4-2.7-2.5-6-2.5"/>',
    hand: '<path d="M7 12V5.5a1.5 1.5 0 0 1 3 0V11M10 10V4a1.5 1.5 0 0 1 3 0v6M13 10V5a1.5 1.5 0 0 1 3 0v6M16 11V7.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-2.5-4.5a1.5 1.5 0 0 1 2.5-1.5L7 14"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    plug: '<path d="M9 3v5M15 3v5"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v4"/>',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1" fill="currentColor"/>',
    cloud: '<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5 4.3 4.3 0 0 1 17.5 18z"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z"/>',
    percent: '<path d="M5 19 19 5"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    store: '<path d="M3 10V20h18V10"/><path d="M2 10l2-6h16l2 6z"/><path d="M9 20v-6h6v6"/>',
    hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7"/><rect x="13.5" y="3.5" width="7" height="7"/><rect x="3.5" y="13.5" width="7" height="7"/><rect x="13.5" y="13.5" width="7" height="7"/>',
    note: '<path d="M5 3.5h10l4 4v13H5z"/><path d="M15 3.5v4h4M8 11h8M8 14.5h8M8 18h5"/>'
  };
  /* Los que sumaron los bloques, ya en el kit */
  var MORE = {
    "a-finger": '<path d="M12 4a7 7 0 0 0-7 7v2"/><path d="M19 11a7 7 0 0 0-3.5-6"/><path d="M9 20c1-2 1.5-4.5 1.5-7a1.5 1.5 0 0 1 3 0c0 3-.5 5.5-1.5 8"/><path d="M6 18c.6-1.6 1-3.3 1-5a5 5 0 0 1 10 0c0 2-.2 3.8-.8 5.5"/>',
    "a-scissors": '<circle cx="6" cy="6.5" r="2.8"/><circle cx="6" cy="17.5" r="2.8"/><path d="M8.3 8 20 18M8.3 16 20 6"/>',
    "a-staple": '<path d="M5 15V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6"/><path d="M3 15h4M17 15h4"/>',
    "a-stamp": '<path d="M9 3h6v5l2 3H7l2-3z"/><rect x="4" y="11" width="16" height="4" rx="1"/><path d="M5 19h14"/>',
    "a-play": '<path d="M7 4.5v15L19.5 12z" fill="currentColor" fill-opacity=".2"/>',
    "a-pause": '<path d="M8 5v14M16 5v14"/>',
    "a-prev": '<path d="M18 5 9 12l9 7z"/><path d="M6 5v14"/>',
    "a-next": '<path d="M6 5l9 7-9 7z"/><path d="M18 5v14"/>',
    "a-bug": '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M9 8a3 3 0 0 1 6 0M12 12v8M3 13h4M17 13h4M4 7l3 2M20 7l-3 2M4 19l3-2M20 19l-3-2"/>',
    "a-signin": '<path d="M14 4h5v16h-5"/><path d="M3 12h11M10 8l4 4-4 4"/>',
    "a-signout": '<path d="M10 4H5v16h5"/><path d="M9 12h12M17 8l4 4-4 4"/>',
    "a-useradd": '<circle cx="10" cy="8" r="4"/><path d="M3 21c1-5 4-7 7-7 1.4 0 2.8.4 4 1.3"/><path d="M18 14v7M14.5 17.5h7"/>',
    "a-userx": '<circle cx="10" cy="8" r="4"/><path d="M3 21c1-5 4-7 7-7 1.4 0 2.8.4 4 1.3"/><path d="M15.5 15.5l5 5M20.5 15.5l-5 5"/>',
    "a-phonex": '<rect x="5" y="2.5" width="10" height="19" rx="2"/><path d="M15.5 9l5 5M20.5 9l-5 5"/>',
    "a-shieldx": '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 10l6 6M15 10l-6 6"/>',
    "a-shield": '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    "a-cloudoff": '<path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 2.2-3.4M11.5 5.2A6 6 0 0 1 18 9.5 4.3 4.3 0 0 1 19.5 17"/><path d="M3 3l18 18"/>',
    "a-history": '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5"/><path d="M3.5 4v4.5H8"/><path d="M12 7.5V12l3 2"/>',
    "a-rename": '<path d="M3 17l1-4 9-9 3 3-9 9z"/><path d="M14 20h7"/>',
    "a-cart": '<path d="M3 4h3l2.5 11h10L21 7H7"/><circle cx="9.5" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    "a-hash": '<path d="M5 9h15M4 15h15M10 4 8 20M16 4l-2 16"/>',
    "a-reset": '<path d="M4 4v5h5"/><path d="M4.5 9A8 8 0 1 1 4 13"/>',
    "a-clip": '<path d="M16 7v9a4 4 0 0 1-8 0V6a2.5 2.5 0 0 1 5 0v9a1 1 0 0 1-2 0V7"/>',
    "a-sparkle": '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    "a-folder": '<path d="M3 6h7l2 2h9v11H3z"/>',
    "a-copy": '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V4H4v12h4"/>',
    "a-send": '<path d="M3 11l18-7-7 18-2.5-8z"/><path d="M11.5 14 21 4"/>',
    "a-tank": '<path d="M5 6c0-1.7 3-3 7-3s7 1.3 7 3v12c0 1.7-3 3-7 3s-7-1.3-7-3z"/><path d="M5 6c0 1.7 3 3 7 3s7-1.3 7-3M5 13c0 1.7 3 3 7 3s7-1.3 7-3"/>',
    "a-database": '<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
    "a-upload": '<path d="M12 20V9M7 13.5 12 8.5l5 5"/><path d="M4 4.5h16"/>',
    "a-timer": '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 1.5M9.5 2.5h5"/>',
    "a-magnet": '<path d="M5 4h4v8a3 3 0 0 0 6 0V4h4v8a7 7 0 0 1-14 0z"/><path d="M5 8h4M15 8h4"/>',
    "a-flag": '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
    "a-eraser": '<path d="M4 15 13 6l6 6-7 7H8z"/><path d="M9 10l6 6M8 19h12"/>',
    sell: '<path d="M3 4h3l2.5 11h10L21 7H7"/><circle cx="9.5" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="1.5"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
    catalog: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9.5h18M3 15h18M10 6.8h4M10 12.2h4M10 17.6h4"/>',
    scissors: '<circle cx="6" cy="6.5" r="2.8"/><circle cx="6" cy="17.5" r="2.8"/><path d="M8.3 8 20 18M8.3 16 20 6"/>'
  };
  Object.keys(MORE).forEach(function (k) { I[k] = MORE[k]; });
  var missing = {};
  V3.icon = function (name, cls) {
    if (!I[name] && !missing[name]) { missing[name] = true; console.warn("V3.icon: falta el ícono «" + name + "»"); }
    var b = I[name] || I.info;
    return '<svg class="i ' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + b + "</svg>";
  };
  V3.ICONS = I;

  /* ---------------- Los lugares del local (el plano) ---------------- */
  var INK = "#2a2119";
  function svg(vb, body, cls) { return '<svg class="' + (cls || "") + '" viewBox="' + vb + '" aria-hidden="true">' + body + "</svg>"; }
  var ROOMS = {
    /* El mostrador: el estante del fondo con mercadería, el mostrador de madera y una bolsa de papel */
    sell: '<rect x="0" y="0" width="120" height="76" fill="#efe4cc"/>' +
      '<rect x="8" y="8" width="104" height="4" fill="#9a6334"/><rect x="8" y="24" width="104" height="4" fill="#9a6334"/>' +
      '<rect x="12" y="13" width="8" height="11" fill="#c23b22"/><rect x="22" y="15" width="10" height="9" fill="#1d4f91"/><rect x="34" y="12" width="7" height="12" fill="#e7a235"/><rect x="44" y="16" width="12" height="8" fill="#3f9a4f"/><rect x="60" y="13" width="9" height="11" fill="#d4ad7b"/><rect x="72" y="15" width="8" height="9" fill="#c23b22"/><rect x="83" y="12" width="11" height="12" fill="#5f4f40"/><rect x="97" y="15" width="10" height="9" fill="#1d4f91"/>' +
      '<rect x="0" y="44" width="120" height="8" fill="#c98d55" stroke="' + INK + '" stroke-width="1.5"/><rect x="4" y="52" width="112" height="24" fill="#9a6334" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<path d="M8 56h104M8 62h104M8 68h104" stroke="#7a4a22" stroke-width="1"/>' +
      '<path d="M70 44l3-14h14l3 14z" fill="#d4ad7b" stroke="' + INK + '" stroke-width="1.5"/><path d="M76 30v-4a4 4 0 0 1 8 0v4" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<rect x="24" y="36" width="22" height="8" rx="1" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.5"/><path d="M28 40h14" stroke="#8e7c69"/>',
    /* La caja registradora, con el cajón abierto */
    cash: '<rect x="0" y="0" width="120" height="76" fill="#efe4cc"/>' +
      '<rect x="0" y="58" width="120" height="18" fill="#c98d55"/>' +
      '<path d="M30 58l6-30h48l6 30z" fill="#5f6b73" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<rect x="44" y="12" width="32" height="14" rx="2" fill="#2a2119" stroke="' + INK + '" stroke-width="1.5"/><text x="60" y="23" fill="#7dff8a" font-family="monospace" font-size="9" text-anchor="middle">$ ---</text>' +
      '<g fill="#e9e3d6" stroke="' + INK + '" stroke-width=".8"><rect x="40" y="33" width="7" height="5" rx="1"/><rect x="49" y="33" width="7" height="5" rx="1"/><rect x="58" y="33" width="7" height="5" rx="1"/><rect x="67" y="33" width="7" height="5" rx="1"/><rect x="38" y="41" width="7" height="5" rx="1"/><rect x="47" y="41" width="7" height="5" rx="1"/><rect x="56" y="41" width="7" height="5" rx="1"/><rect x="65" y="41" width="7" height="5" rx="1"/></g>' +
      '<rect x="75" y="40" width="10" height="7" rx="1" fill="#1d4f91" stroke="' + INK + '" stroke-width=".8"/>' +
      '<rect x="24" y="58" width="72" height="12" fill="#3d454b" stroke="' + INK + '" stroke-width="1.5"/><rect x="28" y="60" width="14" height="8" fill="#4c8a3f"/><rect x="44" y="60" width="14" height="8" fill="#6aa65a"/><rect x="60" y="60" width="14" height="8" fill="#4c8a3f"/><circle cx="82" cy="64" r="3" fill="#c9a14a"/><circle cx="89" cy="64" r="3" fill="#a9b0b6"/>',
    /* La cajonera de cajoncitos, con una muestra clavada en cada frente */
    catalog: '<rect x="0" y="0" width="120" height="76" fill="#efe4cc"/>' +
      '<rect x="14" y="6" width="92" height="70" fill="#7a4a22" stroke="' + INK + '" stroke-width="1.5"/>' +
      (function () { var s = ""; for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) { var x = 18 + c * 17.6, y = 10 + r * 16; s += '<rect x="' + x + '" y="' + y + '" width="15" height="13" fill="#c98d55" stroke="' + INK + '" stroke-width=".9"/><rect x="' + (x + 4) + '" y="' + (y + 2.5) + '" width="7" height="3.5" fill="#fffbf2" stroke="#8d6a1f" stroke-width=".6"/><circle cx="' + (x + 7.5) + '" cy="' + (y + 9.2) + '" r="1.6" fill="#c9a14a" stroke="' + INK + '" stroke-width=".5"/>'; } return s; })() +
      '<rect x="53" y="26" width="15" height="13" fill="#e2b47c" stroke="' + INK + '" stroke-width=".9" transform="translate(0 2)"/>',
    /* El depósito: estantes con cajas de cartón y una zorra */
    deposit: '<rect x="0" y="0" width="120" height="76" fill="#ddd2bb"/>' +
      '<path d="M10 4v72M70 4v72" stroke="#6d757c" stroke-width="3"/><path d="M10 24h60M10 46h60M10 68h60" stroke="#6d757c" stroke-width="3"/>' +
      '<g stroke="' + INK + '" stroke-width="1"><rect x="14" y="8" width="18" height="15" fill="#d4ad7b"/><rect x="34" y="12" width="14" height="11" fill="#c89c66"/><rect x="50" y="6" width="17" height="17" fill="#d4ad7b"/>' +
      '<rect x="14" y="32" width="22" height="13" fill="#c89c66"/><rect x="38" y="30" width="14" height="15" fill="#d4ad7b"/><rect x="54" y="34" width="13" height="11" fill="#c89c66"/>' +
      '<rect x="14" y="54" width="16" height="13" fill="#d4ad7b"/><rect x="32" y="51" width="20" height="16" fill="#c89c66"/><rect x="54" y="56" width="13" height="11" fill="#d4ad7b"/></g>' +
      '<path d="M20 15h8M38 17h6M55 13h8" stroke="#5f4f40" stroke-width="1"/>' +
      '<path d="M86 22l6 46h14" fill="none" stroke="' + INK + '" stroke-width="2.5"/><circle cx="96" cy="70" r="4" fill="#2a2119"/><rect x="88" y="42" width="18" height="24" fill="#d4ad7b" stroke="' + INK + '" stroke-width="1"/><rect x="90" y="30" width="15" height="12" fill="#c89c66" stroke="' + INK + '" stroke-width="1"/>',
    /* La oficina: el escritorio con el libro de cuentas, la calculadora y la lámpara */
    business: '<rect x="0" y="0" width="120" height="76" fill="#e9e0cf"/>' +
      '<rect x="66" y="6" width="38" height="26" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.2"/><path d="M70 26l8-8 7 5 8-11 7 6" fill="none" stroke="#c23b22" stroke-width="2"/><circle cx="85" cy="8" r="1.5" fill="#c23b22"/>' +
      '<rect x="0" y="48" width="120" height="28" fill="#7a4a22"/><rect x="0" y="46" width="120" height="5" fill="#9a6334"/>' +
      '<path d="M18 46l4-10h22l4 10z" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.2"/><path d="M33 36v10" stroke="' + INK + '"/><path d="M22 40h8M36 40h8M23 43h7M37 43h7" stroke="#8e7c69" stroke-width=".8"/>' +
      '<rect x="54" y="36" width="14" height="11" rx="1.5" fill="#5f6b73" stroke="' + INK + '" stroke-width="1"/><rect x="56" y="38" width="10" height="3" fill="#b7f5b1"/>' +
      '<path d="M90 46h14M97 46V30l-8-9" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M83 26l8-8 6 6-8 4z" fill="#3f9a4f" stroke="' + INK + '" stroke-width="1.2"/><path d="M86 28l-4 6" stroke="#ffd84a" stroke-width="3" opacity=".7"/>',
    /* La trastienda: el tablero perforado con las herramientas colgadas y la puerta */
    more: '<rect x="0" y="0" width="120" height="76" fill="#c9a678"/>' +
      (function () { var s = ""; for (var y = 6; y < 76; y += 8) for (var x = 6; x < 84; x += 8) s += '<circle cx="' + x + '" cy="' + y + '" r="1.1" fill="#6b4a2a"/>'; return s; })() +
      '<path d="M16 14l10 0 0 6-3 1 0 22-4 0 0-22-3-1z" fill="#6d757c" stroke="' + INK + '" stroke-width="1"/>' +
      '<path d="M42 12a6 6 0 1 1 0 12l-1 24h-3l1-24a6 6 0 0 1 3-12z" fill="#a9b0b6" stroke="' + INK + '" stroke-width="1"/>' +
      '<path d="M58 14h8v30h-8z" fill="#c23b22" stroke="' + INK + '" stroke-width="1"/><path d="M60 44h4v14h-4z" fill="#a9b0b6" stroke="' + INK + '" stroke-width="1"/>' +
      '<rect x="18" y="52" width="26" height="16" rx="2" fill="#1d4f91" stroke="' + INK + '" stroke-width="1"/><path d="M26 52v-3h10v3" fill="none" stroke="' + INK + '"/>' +
      '<rect x="88" y="4" width="28" height="72" fill="#7a4a22" stroke="' + INK + '" stroke-width="1.5"/><circle cx="93" cy="42" r="2" fill="#c9a14a"/>'
  };
  /* El celular no tiene Caja en el menú (00 · R1.1): va como cajón de Vender */
  V3.art = {
    room: function (id) { return svg("0 0 120 76", ROOMS[id] || ROOMS.more, "room-art"); },

    /* El foco: la conexión. on (todo enviado), sending (titila), off (apagado), late (rojo) */
    bulb: function (state) {
      var glass = state === "off" ? "#c9c6bd" : state === "late" ? "#ff7a5c" : state === "sending" ? "#ffd27a" : "#fff2a8";
      var glow = state === "off" ? "" : '<circle cx="20" cy="27" r="17" fill="' + (state === "late" ? "#ff5a3c" : "#ffe680") + '" opacity=".35" class="glow"/>';
      return svg("0 0 40 56", '<path d="M20 0v10" stroke="#3b2412" stroke-width="2"/>' + glow +
        '<rect x="15" y="10" width="10" height="7" fill="#8d6a1f" stroke="' + INK + '" stroke-width="1.2"/>' +
        '<path d="M20 17c-8 0-12 6-12 12 0 5 3 8 5.5 10.5S16 44 16 46h8c0-2 .5-4 2.5-6.5S32 34 32 29c0-6-4-12-12-12z" fill="' + glass + '" stroke="' + INK + '" stroke-width="1.5"/>' +
        '<path d="M17 37l3-6 3 6" fill="none" stroke="' + (state === "off" ? "#8e7c69" : "#c2780a") + '" stroke-width="1.3"/>' +
        '<rect x="16" y="46" width="8" height="5" rx="1" fill="#a9b0b6" stroke="' + INK + '" stroke-width="1"/>' +
        (state === "off" ? '<path d="M30 46v6" stroke="#8d6a1f" stroke-width="1.5"/><circle cx="30" cy="54" r="2" fill="#c9a14a"/>' : ""), "bulb-art " + state);
    },

    /* Las latas con hilo: el vínculo con el otro dispositivo (03 · R4.1) */
    cans: function (state) {
      var can = function (x, tilt) { return '<g transform="rotate(' + tilt + ' ' + (x + 7) + ' 20)"><rect x="' + x + '" y="10" width="14" height="20" rx="2" fill="#a9b0b6" stroke="' + INK + '" stroke-width="1.3"/><path d="M' + x + ' 14h14M' + x + ' 26h14" stroke="#6d757c"/><ellipse cx="' + (x + 7) + '" cy="10" rx="7" ry="2" fill="#d9dde0" stroke="' + INK + '" stroke-width="1"/></g>'; };
      var col = state === "direct" ? "#3f9a4f" : state === "server" ? "#e7a235" : "#8e7c69";
      var line;
      if (state === "none") return svg("0 0 64 34", can(4, -8) + '<path d="M18 20c6 2 8 8 4 12" fill="none" stroke="#8e7c69" stroke-width="1.5" stroke-dasharray="2 2"/>', "cans-art none");
      if (state === "direct") line = '<path d="M18 20H46" stroke="' + col + '" stroke-width="2.4"/>';
      else if (state === "server") line = '<path d="M18 20L32 6 46 20" fill="none" stroke="' + col + '" stroke-width="2.2"/><path d="M32 2v6" stroke="' + INK + '" stroke-width="1.5"/><circle cx="32" cy="6" r="2.5" fill="#fff" stroke="' + INK + '" stroke-width="1.2"/>';
      else if (state === "waiting") line = '<path d="M18 20c6 8 12 8 16 4" fill="none" stroke="' + col + '" stroke-width="2" stroke-dasharray="3 3"/>';
      else if (state === "nonet") line = '<path d="M18 20c8 10 20 10 28 0" fill="none" stroke="' + col + '" stroke-width="2"/><path d="M28 3l8 8M36 3l-8 8" stroke="#c23b22" stroke-width="2"/>';
      else line = '<path d="M18 20c8 12 20 12 28 0" fill="none" stroke="' + col + '" stroke-width="2"/>';
      var other = state === "waiting" ? '<g opacity=".35">' + can(46, 8) + "</g>" : can(46, 8);
      return svg("0 0 64 34", line + can(4, -8) + other, "cans-art " + state);
    },

    /* El gafete colgante: quién entró */
    badge: function (initials) {
      return svg("0 0 44 58", '<path d="M10 0l12 16L34 0" fill="none" stroke="#1d4f91" stroke-width="4"/><rect x="18" y="13" width="8" height="6" rx="1" fill="#a9b0b6" stroke="' + INK + '" stroke-width="1"/>' +
        '<rect x="4" y="18" width="36" height="38" rx="4" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.5"/><rect x="4" y="18" width="36" height="9" rx="3" fill="#1d4f91"/>' +
        '<circle cx="22" cy="38" r="7" fill="#e2b47c" stroke="' + INK + '" stroke-width="1"/><text x="22" y="53" font-family="monospace" font-weight="700" font-size="8" text-anchor="middle" fill="' + INK + '">' + initials + "</text>", "badge-art");
    },

    /* El pinche: las ventas en espera, clavadas */
    spike: function (n) {
      var papers = "";
      for (var k = 0; k < Math.min(n, 4); k++) papers += '<rect x="' + (14 - k) + '" y="' + (40 - k * 9) + '" width="32" height="8" rx="1" fill="#fffbf2" stroke="' + INK + '" stroke-width="1" transform="rotate(' + (k % 2 ? 6 : -7) + ' 30 ' + (44 - k * 9) + ')"/>';
      return svg("0 0 60 64", '<path d="M30 2v48" stroke="#6d757c" stroke-width="2.5" stroke-linecap="round"/>' + papers + '<path d="M12 62h36l-4-10H16z" fill="#3b2412" stroke="' + INK + '" stroke-width="1.2"/>', "spike-art");
    },

    /* La lectora de códigos (la pistola) */
    gun: function () {
      return svg("0 0 64 48", '<path d="M6 10h36l8 6v10H22l-6 20H6l4-22H6z" fill="#2f363c" stroke="' + INK + '" stroke-width="1.5"/><rect x="44" y="14" width="6" height="10" fill="#c23b22"/><path d="M50 19h14" stroke="#ff3b2f" stroke-width="2" opacity=".8"/><path d="M14 16h20" stroke="#6d757c" stroke-width="2"/>', "gun-art");
    },

    /* Los medios de pago como objetos (Cobrar) */
    pay: function (id) {
      if (id === "cash") return svg("0 0 80 52", '<rect x="8" y="10" width="64" height="32" rx="3" fill="#7fb36d" stroke="' + INK + '" stroke-width="1.4" transform="rotate(-6 40 26)"/><rect x="6" y="14" width="64" height="32" rx="3" fill="#9fcc8c" stroke="' + INK + '" stroke-width="1.4"/><circle cx="38" cy="30" r="8" fill="#cfe8c2" stroke="#4c8a3f" stroke-width="1.2"/><text x="38" y="34" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700" fill="#2a5a20">$</text><path d="M12 20h8M56 40h8" stroke="#4c8a3f" stroke-width="2"/>', "pay-art");
      if (id === "debit" || id === "credit") {
        var c = id === "debit" ? "#2f6bbd" : "#7b4bb0";
        return svg("0 0 80 52", '<rect x="8" y="6" width="64" height="40" rx="5" fill="' + c + '" stroke="' + INK + '" stroke-width="1.4"/><rect x="14" y="16" width="11" height="9" rx="1.5" fill="#e2c46a" stroke="' + INK + '" stroke-width=".8"/><path d="M14 34h20M38 34h8M50 34h8" stroke="#fff" stroke-width="2.4" opacity=".85"/><text x="66" y="17" text-anchor="end" font-family="sans-serif" font-size="8" font-weight="700" fill="#fff">' + (id === "debit" ? "DÉBITO" : "CRÉDITO") + "</text>", "pay-art");
      }
      if (id === "transfer") return svg("0 0 80 52", '<path d="M22 50l6-8h24l6 8z" fill="#5f4f40" stroke="' + INK + '" stroke-width="1.2"/><rect x="22" y="2" width="36" height="42" rx="3" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.4"/><rect x="22" y="2" width="36" height="8" rx="2" fill="#1b8a8a"/>' +
        '<g fill="' + INK + '"><rect x="27" y="14" width="8" height="8"/><rect x="45" y="14" width="8" height="8"/><rect x="27" y="31" width="8" height="8"/><rect x="38" y="17" width="3" height="3"/><rect x="40" y="25" width="4" height="4"/><rect x="46" y="32" width="3" height="3"/><rect x="49" y="36" width="4" height="3"/><rect x="38" y="35" width="3" height="4"/></g>', "pay-art");
      if (id === "account") return svg("0 0 80 52", '<rect x="16" y="4" width="46" height="44" rx="2" fill="#b4602d" stroke="' + INK + '" stroke-width="1.4"/><rect x="20" y="4" width="4" height="44" fill="#8b4a22"/><rect x="30" y="12" width="26" height="12" rx="1" fill="#fffbf2" stroke="' + INK + '" stroke-width="1"/><path d="M33 16h20M33 20h14" stroke="#8e7c69"/><path d="M62 10h4v6h-4" fill="#fffbf2" stroke="' + INK + '" stroke-width=".8"/>', "pay-art");
      return svg("0 0 80 52", '<path d="M8 12h64v9a5 5 0 0 0 0 10v9H8v-9a5 5 0 0 0 0-10z" fill="#f3e3a0" stroke="' + INK + '" stroke-width="1.4"/><path d="M28 12v28" stroke="#a8892a" stroke-dasharray="3 3"/><text x="50" y="30" text-anchor="middle" font-family="monospace" font-size="9" font-weight="700" fill="#6b5410">VALE</text>', "pay-art");
    },

    /* El candado: sin permiso */
    padlock: function () {
      return svg("0 0 120 140", '<path d="M30 62V42a30 30 0 0 1 60 0v20" fill="none" stroke="#8b949b" stroke-width="12"/><path d="M30 62V42a30 30 0 0 1 60 0v20" fill="none" stroke="#c9ced2" stroke-width="5"/>' +
        '<rect x="14" y="58" width="92" height="74" rx="10" fill="#c9a14a" stroke="' + INK + '" stroke-width="3"/><rect x="14" y="58" width="92" height="12" rx="6" fill="#e2c46a"/><circle cx="60" cy="92" r="9" fill="' + INK + '"/><path d="M56 96h8l3 20H53z" fill="' + INK + '"/>', "padlock-art");
    },

    /* El celular y la computadora, dibujados (el lector, la foto) */
    phoneArt: function () { return svg("0 0 60 100", '<rect x="6" y="4" width="48" height="92" rx="8" fill="#2f363c" stroke="' + INK + '" stroke-width="2"/><rect x="10" y="14" width="40" height="70" rx="2" fill="#b6d7f0"/><path d="M14 50h32" stroke="#ff3b2f" stroke-width="2"/><circle cx="30" cy="90" r="2.5" fill="#6d757c"/>', "phone-art"); },
    screwBroken: function () { return svg("0 0 120 90", '<path d="M20 30h34l4 6-4 6H20z" fill="#a9b0b6" stroke="' + INK + '" stroke-width="2"/><path d="M20 30v12M28 30v12M36 30v12M44 30v12" stroke="#6d757c" stroke-width="2"/><rect x="8" y="26" width="12" height="20" rx="2" fill="#c9ced2" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M70 52l6-6 30 30-6 6z" fill="#a9b0b6" stroke="' + INK + '" stroke-width="2" transform="rotate(-15 88 64)"/><path d="M60 40l4-8M66 46l8-2M58 50l-6 4" stroke="#c23b22" stroke-width="3" stroke-linecap="round"/>', "art-broken"); },
    parcel: function () { return svg("0 0 120 90", '<path d="M14 34l46-18 46 18v40L60 90 14 74z" fill="#d4ad7b" stroke="' + INK + '" stroke-width="2"/><path d="M14 34l46 18 46-18M60 52v38" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M36 25l46 18v12" fill="none" stroke="#c23b22" stroke-width="5"/><rect x="66" y="58" width="28" height="16" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.5" transform="rotate(-20 80 66)"/>', "art-parcel"); },
    /* El sobre: uno solo para toda la aplicación (las listas que llegan, la factura que se manda, la nota de crédito,
       lo que vuelve DEVUELTO). o.tone: "" | "bad" (roto, rosado) | "ask" (amarillo) | "blue";
       o.stamp: un sello rojo cruzado («DEVUELTO»); o.label: lo escrito a mano en el frente; o.cls: clases del dibujo */
    envelope: function (o) {
      o = typeof o === "string" ? { tone: o } : (o || {});
      var fill = o.tone === "bad" ? "#ffd9cc" : o.tone === "ask" ? "#fff3c4" : o.tone === "blue" ? "#e3ecf9" : "#fbf3e2";
      var body = '<rect x="6" y="10" width="108" height="64" rx="4" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.2"/>' +
        '<path d="M6 14l54 36 54-36" fill="none" stroke="' + INK + '" stroke-width="2.2"/><path d="M6 72l38-28M114 72 76 44" stroke="rgba(42,33,25,.25)" stroke-width="2"/>' +
        '<rect x="88" y="16" width="18" height="20" fill="#fff" stroke="' + INK + '" stroke-width="1.4"/><path d="M91 21h12M91 25h12M91 29h8" stroke="#c23b22" stroke-width="1.6"/>';
      if (o.tone === "bad") body += '<path d="M70 10l-6 10 8 5-6 10" fill="none" stroke="#c23b22" stroke-width="3"/>';
      if (o.label) body += '<text x="40" y="66" text-anchor="middle" font-family="Fibron, cursive" font-size="15" fill="' + INK + '">' + V3.esc(o.label) + "</text>";
      if (o.stamp) body += '<g transform="rotate(-14 60 46)"><rect x="22" y="34" width="76" height="22" rx="3" fill="none" stroke="#c23b22" stroke-width="3"/><text x="60" y="50" text-anchor="middle" font-family="monospace" font-weight="700" font-size="12" fill="#c23b22">' + V3.esc(o.stamp) + "</text></g>";
      return svg("0 0 120 84", body, "art-envelope " + (o.cls || "") + (o.tone ? " " + o.tone : ""));
    },
    shutter: function () { var s = ""; for (var y = 0; y < 90; y += 9) s += '<rect x="0" y="' + y + '" width="120" height="8" fill="#a9b0b6"/><rect x="0" y="' + (y + 7) + '" width="120" height="2" fill="#6d757c"/>'; return svg("0 0 120 90", s + '<rect x="50" y="78" width="20" height="8" rx="2" fill="#2a2119"/>', "art-shutter"); },
    mailbox: function () { return svg("0 0 90 110", '<rect x="40" y="60" width="10" height="48" fill="#5e3a1c"/><path d="M10 34a24 24 0 0 1 48 0v34H10z" fill="#c23b22" stroke="' + INK + '" stroke-width="2"/><path d="M58 34h22v34H58" fill="#a32e18" stroke="' + INK + '" stroke-width="2"/><rect x="20" y="40" width="28" height="5" rx="2" fill="' + INK + '"/><path d="M70 12v22M70 12h14v8H70" fill="#ffd84a" stroke="' + INK + '" stroke-width="2"/>', "art-mailbox"); },
    timeclock: function () { return svg("0 0 90 110", '<rect x="14" y="6" width="62" height="70" rx="8" fill="#5f6b73" stroke="' + INK + '" stroke-width="2"/><circle cx="45" cy="34" r="20" fill="#fffbf2" stroke="' + INK + '" stroke-width="2"/><path d="M45 22v12l8 6" stroke="' + INK + '" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="30" y="62" width="30" height="6" rx="2" fill="' + INK + '"/><rect x="34" y="58" width="22" height="46" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.5" transform="rotate(4 45 80)"/>', "art-timeclock"); },
    register: function () { return svg("0 0 120 76", ROOMS.cash.replace('<rect x="0" y="0" width="120" height="76" fill="#efe4cc"/>', ""), "art-register"); }
  };
})();
