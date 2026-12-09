/* Versión 2 · El catálogo de las piezas (common/index.html). Todo lo que se ve acá sale del kit: las mismas clases
   y las mismas funciones que usan las pantallas. Las pestañas, en todos sus estados (pedido de Carlos). */
(function () {
  "use strict";
  var icon = FB2.icon, h = FB2.h, $ = FB2.$, $$ = FB2.$$;
  var SCREENS = [["app-frame", "El marco"], ["app-notices", "Los avisos del marco"], ["app-no-permission", "Sin permiso"], ["device-link-indicator", "La luz del vínculo"], ["sale", "Vender (con el escáner)"], ["charge", "Cobrar"], ["send-invoice", "Mandar la factura"], ["products", "Productos y su ficha"], ["overview", "Negocio → Resumen"], ["count", "El conteo"]];
  function sec(id, ic, title, intro, body) {
    return '<section id="' + id + '"><h2 class="sec">' + icon(ic, "ic-24") + title + "</h2><p>" + intro + '</p><div class="panel" style="margin-top:12px">' + body + "</div></section>";
  }
  function st(label, html) { return '<div class="state"><small>' + label + "</small>" + html + "</div>"; }
  function tab(name, ic, o) {
    o = o || {};
    return '<span class="tabs"><a class="tab' + (o.cls ? " " + o.cls : "") + '" role="tab" href="#" aria-selected="' + !!o.sel + '"' + (o.focus ? ' data-focus="1"' : "") + ">" + icon(o.sel ? ic + "-f" : ic) + "<span>" + name + "</span>" +
      (o.count ? '<span class="count' + (o.bad ? " bad" : "") + '">' + o.count + "</span>" : "") + (o.soon ? '<span class="tab-soon">Pronto</span>' : "") + "</a></span>";
  }
  var sw = function (v, name, note) { return '<div><i style="background:' + v + '"></i><span><b>' + name + "</b>" + v.replace(/var\((--[a-z0-9-]+)\)/, "$1") + (note ? " · " + note : "") + "</span></div>"; };

  var html = '<header class="kit-top"><img src="brand/mark-on-dark.svg" alt=""><div><h1>El kit de la versión 2</h1><p>Las piezas con las que se arman todas las pantallas, en la computadora y en el celular. Referencia: Fluent 2 y Dynamics 365. Letra Open Sans (OFL); íconos Fluent UI System Icons (MIT). Cómo se usa, en <b>design-notes.md</b>.</p></div></header>' +
    '<nav class="kit-toc">' + [["screens", "Pantallas"], ["palette", "Colores"], ["type", "Letra"], ["tabs", "Pestañas"], ["menu", "El menú"], ["buttons", "Botones"], ["fields", "Campos"], ["tags", "Etiquetas"], ["messages", "Mensajes"], ["pieces", "Piezas compartidas"], ["frame", "El marco"], ["layers", "Capas"], ["noperm", "Sin permiso"], ["phone", "Celular"]].map(function (x) { return '<a href="#' + x[0] + '">' + x[1] + "</a>"; }).join("") + "</nav>" +
    '<main class="kit">' +

    sec("screens", "apps", "Las pantallas hechas", "Las del marco y las seis piloto; todas las demás, en screens.md. Cada una abre con el panel «Estados» a la derecha: quién mira (Administrador o Vendedor), la conexión, el vínculo, los avisos del marco y los casos de esa pantalla.",
      '<table style="border-collapse:collapse;width:100%"><tbody>' + SCREENS.map(function (s) { return '<tr style="border-bottom:1px solid var(--stroke-3)"><td style="padding:8px 0;font-weight:600">' + s[1] + '</td><td class="links" style="padding:8px"><a href="../desktop/' + s[0] + '/index.html">' + icon("desktop", "ic-16") + ' Computadora</a></td><td class="links" style="padding:8px"><a href="../phone/' + s[0] + '/index.html">' + icon("phone", "ic-16") + " Celular</a></td></tr>"; }).join("") + "</tbody></table>") +

    sec("palette", "sparkle", "Colores", "Un solo azul de marca, la rampa «Azul Ferrebress» de Fluent 2: el marco en el tono más oscuro y la acción principal en el medio. Neutros grises de Fluent. Los estados van siempre con ícono y palabra; el color solo no dice nada.",
      '<h3 class="sub" style="margin-top:0">Marca</h3><div class="sw">' + sw("#0D2B4E", "Marco", "brand-30") + sw("#115EA3", "Al pasar", "brand-70") + sw("#0F6CBD", "Acción principal", "brand-80") + sw("#479EF5", "Contador del menú", "brand-100") + sw("#CFE4FA", "Tinte", "brand-150") + sw("#EBF3FC", "Tinte suave", "brand-160") + "</div>" +
      '<h3 class="sub">Neutros</h3><div class="sw">' + sw("#F3F4F6", "Fondo", "canvas") + sw("#FFFFFF", "Superficie") + sw("#F5F5F5", "Superficie 3") + sw("#D1D1D1", "Borde") + sw("#616161", "Texto 3") + sw("#242424", "Texto") + "</div>" +
      '<h3 class="sub">Estados</h3><div class="sw">' + sw("#107C10", "Bien", "ok") + sw("#DA3B01", "Atención", "warn") + sw("#C50F1F", "Mal", "bad") + sw("#0F6CBD", "Información", "info") + "</div>" +
      '<h3 class="sub">Gráficos</h3><div class="sw">' + sw("#0F6CBD", "Serie principal") + sw("#C4623A", "Segunda serie (cobre)") + sw("#A0A0A0", "Período anterior") + "</div><p class=\"note\" style=\"margin-top:8px\">Las dos series se validaron con el validador de paletas (daltonismo y contraste): pasan.</p>") +

    sec("type", "text-bullet-list-square", "Letra", "Open Sans variable, guardada en el kit (sin internet). Cifras con números tabulares en los montos.",
      [["t-large", "Grande · 40", "$ 45.500"], ["t-title2", "Título 2 · 28", "Productos"], ["t-title3", "Título 3 · 24", "Cobrar la venta"], ["t-sub1", "Subtítulo 1 · 20", "Cómo se calcula"], ["t-sub2", "Subtítulo 2 · 16", "Martillo carpintero 27 mm"], ["t-body", "Cuerpo · 14", "Escaneá o buscá cada producto del estante y escribí cuántos hay."], ["t-caption", "Leyenda · 12", "Bahco · BAH-428 · 7790001000017"]].map(function (t) { return '<div class="type-row"><span class="note">' + t[1] + '</span><span class="' + t[0] + '">' + t[2] + "</span></div>"; }).join("")) +

    sec("tabs", "grid", "Pestañas", "Pastillas (Fluent 2, «circular»): el ícono y el nombre. La elegida se llena de azul y su ícono pasa a lleno; las demás no tienen fondo. Al pasar el mouse, un gris suave. La marca del teclado es un contorno negro con aire, la misma en todas las piezas. Lo que no entra va a «Más», al final.",
      '<h3 class="sub" style="margin-top:0">Computadora · cada estado</h3><div class="row-demo">' +
        st("Normal", tab("Ventas", "data-bar-vertical")) + st("Elegida", tab("Resumen", "data-trending", { sel: true })) + st("Al pasar el mouse", tab("Compras", "shopping-bag", { cls: "demo-hover" })) +
        st("Con el foco del teclado", tab("Inventario", "box", { cls: "is-marked" })) + st("Con contador", tab("Duplicados", "copy", { count: 6 })) + st("Contador de alerta", tab("Proveedores", "building-retail", { count: 2, bad: true })) +
        st("Elegida con contador", tab("Stock", "box-checkmark", { sel: true, count: 12 })) + st("Todavía no está", tab("Manual", "document-text", { soon: true, cls: "soon" })) + "</div>" +
      '<h3 class="sub">Computadora · cuando no entran</h3><p class="note">Se dejan a la vista las que entran enteras, en su orden; las demás van a «Más ⌄», que suma sus contadores. Si la elegida queda adentro, «Más» toma su nombre y se pinta elegida.</p>' +
        '<div style="display:grid;gap:10px;margin-top:8px"><div class="tabdemo narrow"><div class="tabs" id="td1"></div></div><div class="tabdemo narrow"><div class="tabs" id="td2"></div></div></div>' +
      '<h3 class="sub">Celular</h3><p class="note">Las mismas pastillas, más altas (34 px) y con fondo gris para que se vean tocables; solo la elegida lleva ícono. Las que no entran van a «Más» al final (00 · R1.11).</p>' +
        '<div class="row-demo" style="align-items:flex-start;margin-top:8px">' + st("Vender (Caja es una pestaña)", '<div class="p-tabs demo"><div class="tabs" id="tp1"></div></div>') + st("Negocio · no entran", '<div class="p-tabs demo"><div class="tabs" id="tp2"></div></div>') + st("La elegida quedó en «Más»", '<div class="p-tabs demo"><div class="tabs" id="tp3"></div></div>') + "</div>") +

    sec("menu", "navigation", "El menú", "En la computadora, seis partes a la izquierda sobre el azul noche; la elegida es una placa blanca con el ícono lleno. Se achica a íconos con el botón de arriba. En el celular, cinco abajo: la elegida con su barra azul arriba y el ícono lleno.",
      '<div class="two"><div class="row-demo" style="align-items:flex-start">' + st("Computadora · normal, elegida, al pasar, con la marca, contadores", '<div class="navbox"><div class="nav" style="padding:0">' +
        '<button class="nav-it">' + icon("cart") + '<span class="lbl">Vender</span></button>' +
        '<button class="nav-it" aria-current="page">' + icon("tag-multiple-f") + '<span class="lbl">Catálogo</span><span class="count">6</span></button>' +
        '<button class="nav-it" style="background:rgba(255,255,255,.08);color:#fff">' + icon("box-multiple") + '<span class="lbl">Depósito</span><span class="count">12</span></button>' +
        '<button class="nav-it is-marked">' + icon("data-trending") + '<span class="lbl">Negocio</span><span class="count">2</span></button>' +
        '<button class="nav-it">' + icon("apps") + '<span class="lbl">Más</span><span class="count bad">5</span></button></div></div>') + "</div>" +
        st("Celular · abajo, al alcance del pulgar", '<div class="phonebox" style="height:auto"><nav class="p-nav" style="grid-template-columns:repeat(5,1fr)">' +
          '<button aria-current="page">' + icon("cart-f") + "<span>Vender</span></button><button>" + icon("tag-multiple") + '<span>Catálogo</span><span class="count">6</span></button><button>' + icon("box-multiple") + '<span>Depósito</span><span class="count">12</span></button><button>' + icon("data-trending") + '<span>Negocio</span><span class="count bad">2</span></button><button>' + icon("apps") + '<span>Más</span><span class="count bad">5</span></button><span class="home-ind"></span></nav></div>') + "</div>") +

    sec("buttons", "add-circle", "Botones", "Uno solo azul por pantalla: la acción principal. Las letras de Alt aparecen sobre el botón mientras se aprieta Alt.",
      '<div class="row-demo">' + st("Principal", '<button class="btn primary">' + icon("checkmark") + "Confirmar</button>") + st("Normal", '<button class="btn">' + icon("barcode-scanner") + "Escanear</button>") + st("Sutil", '<button class="btn subtle">' + icon("add") + "Ítem libre</button>") +
        st("Ícono", '<button class="btn icon" aria-label="Más">' + icon("more-horizontal") + "</button>") + st("Grande", '<button class="btn primary lg">' + icon("money") + "Cobrar</button>") + st("Muy grande (cobrar)", '<button class="btn primary xl">Cobrar $ 45.500</button>') +
        st("Apagado", '<button class="btn primary" disabled>Revisar y cerrar</button>') + st("Esperando", '<button class="btn primary" id="busy1">Guardar</button>') + st("Con su letra (Alt)", '<button class="btn" style="position:relative">' + icon("barcode-scanner") + 'Escanear<span class="keytip" style="opacity:1;transform:none;left:auto;right:-8px;top:-10px">E</span></button>') +
        st("Celular (48 px)", '<button class="btn touch primary">' + icon("barcode-scanner", "ic-24") + "Escanear</button>") + "</div>") +

    sec("fields", "edit", "Campos", "La caja muestra una barra azul abajo cuando tiene el cursor; roja con el error dicho en el lugar.",
      '<div class="row-demo" style="align-items:flex-start">' + st("Normal", '<div class="input lg" style="width:260px">' + icon("search") + '<input placeholder="Buscá por descripción, marca o código"></div>') +
        st("Con el cursor", '<div class="input lg" id="focus-demo" style="width:220px">' + icon("number-symbol") + '<input value="7790001000017"></div>') +
        st("Con error", '<div style="display:grid;gap:4px"><div class="input lg" style="width:200px;box-shadow:inset 0 -2px 0 var(--bad)"><input value="2,5"><span class="note">un.</span></div><span class="err">' + icon("error-circle") + "Va por unidad: sin decimales.</span></div>") +
        st("Interruptor", '<label class="switch"><input type="checkbox" checked>Factura A</label>') + st("Casilla", '<label class="check"><input type="checkbox" checked>Sin precio</label>') + "</div>") +

    sec("tags", "tag", "Etiquetas, contadores y personas", "Siempre con ícono y palabra.",
      '<div class="row-demo"><span class="tag ok">' + icon("checkmark-circle") + 'Enviada</span><span class="tag warn">' + icon("clock") + 'Vence en 7 días</span><span class="tag bad">' + icon("warning") + 'Atrasado</span><span class="tag info">' + icon("info") + 'En oferta</span><span class="tag brand">Combo</span><span class="tag">Sin foto</span>' +
        '<span class="count">6</span><span class="count bad">2</span><span class="avatar">LF</span><span class="avatar sm">AN</span><span class="dot"></span><span class="dot warn"></span><span class="dot bad"></span></div>') +

    sec("messages", "info", "Mensajes", "La barra de mensaje dice qué pasa y qué hacer. La nota que enseña (azul claro) explica la pantalla en la computadora; en el celular casi no aparece.",
      '<div style="display:grid;gap:10px"><div class="msgbar">' + icon("info") + '<span class="grow"><b>Lista de Bahco cargada.</b> 412 precios cambiaron.</span><button class="btn">Ver los cambios</button></div>' +
        '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow"><b>Sin conexión: seguís contando.</b> Se manda al volver.</span></div>' +
        '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>No se pudo cobrar.</b> El posnet no respondió.</span><button class="btn">Reintentar</button></div>' +
        '<div class="msgbar ok">' + icon("checkmark-circle") + '<span class="grow"><b>Cobrado.</b> Factura B 0003-00012345.</span></div>' +
        '<div class="two"><div class="coach">' + icon("lightbulb") + "<b>Cómo se cuenta</b><p>Escaneá o buscá el producto, escribí cuántos hay y Enter. El cursor vuelve solo al buscador.</p></div>" +
        '<div class="card"><div class="empty"><div class="art">' + icon("box") + "</div><h3>Sin productos</h3><p>Cargá una lista de precios y el catálogo se arma solo.</p><button class=\"btn primary\">Ir a Listas</button></div></div></div></div>") +

    sec("pieces", "grid", "Piezas compartidas", "Las que usan varias pantallas, una sola vez en el kit. Elegir uno entre pocos, filtrar con su número, números que filtran, cantidades con − y +, pasos, dato y valor, el aviso neutro, el importe tapado y la letra para contar.",
      '<div style="display:grid;gap:16px">' +
      st("Control segmentado (.seg)", '<div class="seg" role="radiogroup"><button aria-checked="false">Hoy</button><button aria-checked="false">Semana</button><button aria-checked="true">Mes</button><button aria-checked="false">Año</button></div>') +
      st("Chips de filtro con su número (.fchips)", '<div class="fchips"><button class="fchip" aria-pressed="true">' + icon("clock") + 'Vencidos<span class="n">12</span></button><button class="fchip warn">' + icon("warning") + 'Por vencer<span class="n">4</span></button><button class="fchip">' + icon("location") + 'Sin sector<span class="n">9</span></button></div>') +
      st("Tarjetas de números que filtran (.kpis)", '<div class="kpis" style="--n:3"><button class="kpi bad" aria-pressed="true"><span class="kpi-l">' + icon("error-circle") + 'Vencido</span><span class="kpi-v">$ 304.800</span><span class="kpi-s">3 facturas</span></button><button class="kpi warn"><span class="kpi-l">' + icon("clock") + 'Esta semana</span><span class="kpi-v">$ 118.200</span><span class="kpi-s">2 facturas</span></button><button class="kpi"><span class="kpi-l">' + icon("calendar") + 'Más adelante</span><span class="kpi-v">$ 96.000</span><span class="kpi-s">4 facturas</span></button></div>') +
      '<div class="two">' + st("Cantidad con − y + (.stepper)", '<span class="stepper"><button aria-label="Menos">' + icon("subtract") + '</button><input value="12" aria-label="Cantidad"><button aria-label="Más">' + icon("add") + "</button></span>") +
      st("Dato y valor (.kv)", '<dl class="kv"><dt>Contado</dt><dd>$ 182.400</dd><dt>Debería haber</dt><dd>$ 183.000</dd><dt>Diferencia</dt><dd>− $ 600</dd></dl>') + "</div>" +
      '<div class="two">' + st("Pasos (.steps)", '<div class="steps"><div class="step done"><span class="n">' + icon("checkmark") + '</span><span><b>Se contó</b><span class="hint t2">Ana y Lucía, 11 de 11</span></span></div><div class="step"><span class="n">2</span><span><b>Se revisan las diferencias</b><span class="hint t2">Quien tiene «Ajustar stock»</span></span></div><div class="step off"><span class="n">3</span><span><b>Se cierra</b><span class="hint t2">El stock queda como se contó</span></span></div></div>') +
      st("Partes numeradas (.nsteps)", '<div class="nsteps"><div class="nstep"><h3><span class="nstep-n">1</span>Qué pide</h3><span class="hint">Nombre y descripción del rol</span></div><div class="nstep off"><h3><span class="nstep-n">2</span>Quién lo tiene</h3><span class="hint">Se elige después</span></div></div>') + "</div>" +
      st("Aviso neutro, importe tapado y letra para contar", '<div style="display:grid;gap:10px"><div class="msgbar neutral">' + icon("lock-closed") + '<span class="grow">Sin «Ver clientes» se ven solo el nombre, el teléfono y el saldo.</span></div><div style="display:flex;gap:16px;align-items:center"><span class="masked">' + icon("lock-closed", "ic-16") + '$ ••••</span><span class="abc-letter abc-A">A</span><span class="abc-letter abc-B">B</span><span class="abc-letter">C</span></div></div>') +
      "</div>") +

    sec("frame", "desktop", "El marco: vínculo, conexión y avisos", "Arriba a la derecha, dos chips que siempre dicen el estado: el vínculo con el otro dispositivo y la conexión con lo que falta mandar. Al tocarlos, el detalle. Los avisos del marco van arriba de la pantalla, a lo ancho.",
      '<div class="topdemo" id="chips">' +
        ['<button class="tb-chip">' + icon("phone") + '<span class="dot"></span>Celular · Directo</button>', '<button class="tb-chip">' + icon("phone") + '<span class="dot warn"></span>Celular · Por el servidor</button>', '<button class="tb-chip">' + icon("pause-circle") + '<span class="dot warn"></span>Celular · En pausa</button>', '<button class="tb-chip">' + icon("link-dismiss") + "Vincular el celular</button>",
          '<button class="tb-chip" data-a="pend"><span class="dot"></span>En línea <span class="sub">· todo enviado</span></button>', '<button class="tb-chip"><span class="dot brand"></span>Enviando… <span class="sub">· 2 cosas</span></button>', '<button class="tb-chip" data-a="pend2"><span class="dot warn"></span>Sin conexión <span class="sub">· 3 por enviar</span></button>', '<button class="tb-chip red"><span class="dot bad"></span>Sin conexión <span class="sub">· buscá internet</span></button>'].join("") + "</div>" +
      '<p class="note" style="margin-top:12px">Los avisos, sobre una pantalla de verdad: <span class="links"><a href="../desktop/sale/index.html?notice=new-version">versión nueva</a> · <a href="../desktop/sale/index.html?notice=must-update">hay que actualizar</a> · <a href="../desktop/sale/index.html?notice=rejected">algo hecho sin conexión no se guardó</a> · <a href="../desktop/sale/index.html?net=off&amp;ow=1">sin conexión</a> · <a href="../desktop/sale/index.html?net=late">más de 24 horas sin mandar</a> · <a href="../desktop/sale/index.html?env=test">ambiente de prueba</a></span>.</p>') +

    sec("layers", "copy", "Capas: «…», hojas, avisos y esperas", "Todo lo que se abre encima. Esc cierra lo de arriba. Probalas: son las mismas funciones que usan las pantallas.",
      '<div class="row-demo">' + [["menu", "more-horizontal", "El «…» (Alt + .)"], ["sheet", "panel-left-contract", "Hoja del costado"], ["confirm", "question-circle", "Preguntar antes"], ["toast", "arrow-undo", "Aviso con «Deshacer»"], ["wait", "timer", "Espera con pasos"], ["scan", "barcode-scanner", "Escanear con el celular"], ["wrong", "error-circle", "«Algo salió mal»"], ["ticket", "person-feedback", "Avisar algo"], ["link", "phone", "Detalle del vínculo"], ["pending", "cloud-off", "Lo que falta mandar"]].map(function (b) { return '<button class="btn" data-l="' + b[0] + '">' + icon(b[1]) + b[2] + "</button>"; }).join("") + "</div>") +

    sec("noperm", "lock-closed", "Sin permiso", "Lo que no se puede usar no se ve. Si se llega igual (un enlace, una pantalla entera), se dice qué permiso falta, quién lo tiene y quién lo da, con el pedido listo para copiar.",
      '<div class="np-box" id="np"></div>') +

    sec("phone", "phone", "El celular", "El mismo sistema, con una mano: título grande, pastillas, el trabajo en el medio y lo que se usa todo el tiempo abajo (el dock), sobre el menú.",
      '<div class="frames"><iframe src="../phone/sale/index.html" width="390" height="844" title="Vender en el celular"></iframe><iframe src="../phone/count/index.html" width="390" height="844" title="El conteo en el celular"></iframe></div>') +
    "</main>";
  document.body.insertAdjacentHTML("afterbegin", html);
  FB2.iconize(document.body);

  /* Las pestañas que no entran, con el mismo código que el marco */
  FB2.fitTabs($("#td1"), FB2.partTabs("business"), "overview");
  FB2.fitTabs($("#td2"), FB2.partTabs("business"), "expenses");
  FB2.fitTabs($("#tp1"), FB2.partTabs("sell"), "sale");
  FB2.fitTabs($("#tp2"), FB2.partTabs("business"), "overview");
  FB2.fitTabs($("#tp3"), FB2.partTabs("business"), "suppliers-debt");
  $$(".tabs a").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); }, true); });
  var fd = $("#focus-demo"); if (fd) fd.style.boxShadow = "inset 0 -2px 0 var(--brand-80)";

  FB2.noPermission($("#np"), { perm: "Ver cómo va el negocio", what: "ver cómo va el negocio" });
  $("#busy1").onclick = function () { FB2.busy(this, { label: "Guardando…", ms: 1500 }); };
  var pc = $("[data-a=pend2]"); if (pc) pc.onclick = function () { FB2.pendingDetail(pc); };
  var L = {
    menu: function (b) { FB2.menu(b, [{ head: "La venta" }, { label: "Ítem libre", icon: "add", key: "I", act: function () {} }, { label: "Guardar como presupuesto", icon: "document-text", key: "G", net: true, act: function () {} }, { sep: true }, { label: "Cambiar el margen", icon: "edit", key: "M", perm: "Cambiar márgenes", act: function () {} }, { label: "Vender sobre el límite", icon: "lock-closed", disabled: true, why: "Necesita «Vender sobre el límite»" }, { sep: true }, { label: "Vaciar", icon: "delete", key: "V", danger: true, act: function () {} }]); },
    sheet: function () { var s = FB2.sheet({ title: "Elegir el cliente", body: '<div class="input lg">' + icon("search") + '<input placeholder="Nombre, CUIT o teléfono" autofocus></div><p class="note" style="margin-top:12px">La hoja del costado tapa la mitad de la pantalla: lo de atrás sigue a la vista.</p>', foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary">Elegir</button>' }); FB2.$$("[data-close]", s.el).forEach(function (x) { x.onclick = s.close; }); },
    confirm: function () { FB2.confirm({ title: "¿Descartar el conteo?", text: "Se pierden los 6 renglones contados. El stock no cambia.", ok: "Descartar 6 renglones", danger: true }); },
    toast: function () { FB2.toast("Se quitó «Tarugos nylon S8 × 100».", { undo: function () { FB2.toast("Volvió.", { kind: "ok" }); } }); },
    wait: function (b) { FB2.busy(b, { steps: ["Mandando a ARCA…", "Esperando el CAE…", "Listo"], ms: 2400 }); },
    scan: function () { FB2.scanner({ purpose: "la venta" }); },
    wrong: function () { FB2.somethingWrong(); },
    ticket: function () { FB2.newTicket({}); },
    link: function (b) { FB2.linkDetail(b); },
    pending: function (b) { FB2.pendingDetail(b); }
  };
  $$("[data-l]").forEach(function (b) { b.onclick = function () { L[b.dataset.l](b); }; });
})();
