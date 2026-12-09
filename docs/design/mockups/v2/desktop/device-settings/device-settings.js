/* Versión 2 · Más → Configuración, en la computadora (04 · pantallas 1 y 3; 15 · pantalla 3). A la izquierda, este
   dispositivo: «Así la tenés» con «Volver a como viene», el nombre, las animaciones, la hora, instalar y trabajar sin
   conexión. A la derecha, «Lo tuyo en otros dispositivos»: cada uno con su sesión y su huella juntas, y debajo de cada
   celular las computadoras que hizo entrar con su código; «Se me perdió» marca antes lo que va a cortar y deja un recibo.
   Atajos: Alt + N nombre · M animaciones · H hora · I instalar · S sin conexión; se cambian con Espacio (R1.9). */
(function () {
  "use strict";
  var A = window.FB2A, U = window.FB2U, C = window.FB2C, S = FB2.S, icon = FB2.icon, esc = FB2.esc, P = C.P, O = C.off;
  var F, receipt = S["case"] === "lost-receipt" ? "pending" : null;

  FB2.screen({
    id: "device-settings", part: "more", tab: "device-settings", title: "Configuración", icon: "settings", crumb: "Más › Configuración",
    sub: "Lo que elegís acá vale solo para vos, en esta computadora. No pasa por el servidor ni cambia nada de los demás.",
    cases: [["sys-reduce", "El sistema pide no animar"], ["installed", "Ya instalada, abierta en el navegador"], ["offline-on", "Sin conexión prendida"], ["old-copy", "Con la copia vieja"], ["unsent", "Con cosas sin mandar"], ["no-space", "Sin lugar para la copia"], ["lost-receipt", "Después de «Se me perdió»"]],
    render: function (f) { F = f; build(); }
  });
  FB2A_wireAvisar();

  function build() {
    F.page.innerHTML = '<div class="ds"><section class="ds-col"><div class="ds-sum card" data-sum></div><section class="card ds-prefs" data-prefs></section></section>' +
      '<section class="ds-col">' + (O.perm ? '<section class="card ds-off" data-off></section>' : "") + '<section class="card ds-mine" data-mine></section></section></div>';
    drawSum(); drawPrefs(); drawOff(); drawMine();
    if (receipt === "pending") { var d = C.myDevices().others.filter(function (x) { return x.kind === "phone"; })[0]; if (d) { receipt = C.lostDo(d); drawMine(); } }
  }

  /* «Así la tenés» (R1.10) y «Volver a como viene» (R1.11) */
  function drawSum() {
    var el = F.page.querySelector("[data-sum]");
    el.innerHTML = '<span class="ds-sum-ic">' + icon("desktop", "ic-24") + '</span><div class="grow"><span class="hint">Así la tenés</span><b>' + C.summary().map(esc).join(' <i>·</i> ') + "</b></div>" +
      (C.isDefault() ? '<span class="hint ds-asis">' + icon("checkmark", "ic-16") + "Como viene</span>" : '<button class="btn" data-a="reset">' + icon("arrow-reset") + "Volver a como viene</button>");
    FB2.iconize(el);
    var r = el.querySelector("[data-a=reset]"); if (r) r.onclick = function () { C.reset(); FB2.toast("Volvió a como viene: con movimiento y 24 horas.", { kind: "info", icon: "arrow-reset" }); drawSum(); drawPrefs(); };
  }

  function lc(v) { return A.tx(v).replace(/^(Hoy|Ayer|Hace)/, function (m) { return m.toLowerCase(); }); }
  function row(key, ic, title, line, control, extra) {
    return '<div class="ds-row" data-k="' + key + '"><span class="ds-ic">' + icon(ic) + '</span><div class="ds-txt"><b>' + title + '</b><span class="hint">' + line + "</span>" + (extra || "") + '</div><div class="ds-ctl">' + control + "</div></div>";
  }
  function drawPrefs() {
    var el = F.page.querySelector("[data-prefs]"), dup = C.dupName(P.name), n = P.name.length;
    var html = '<div class="card-h"><h2>Esta computadora</h2><span class="hint" style="margin-left:auto">Cada preferencia vale en el momento</span></div>';
    html += row("name", "rename", "Nombre de esta computadora", "Así se la ve en las sesiones, en el vínculo y en Quién hizo qué. Es de la computadora: lo ven todos los que la usan.",
      '<div class="input lg ds-name' + (n > 30 ? " invalid" : "") + '" data-key="N"><input id="dname" maxlength="40" value="' + esc(P.name) + '" placeholder="' + esc(C.BROWSER) + '" aria-describedby="dname-h"></div>' +
      '<span id="dname-h" class="ds-note' + (dup ? " warn" : "") + '">' + (dup ? icon("warning", "ic-16") + "Ya hay otra con ese nombre: se puede, pero confunde." : n > 30 ? "Hasta 30 letras." : n + " de 30 letras · vacía, «" + esc(C.BROWSER) + "»") + "</span>");
    html += row("motion", "sparkle", "Animaciones", "Apagadas, las pantallas, las hojas y los avisos aparecen en el acto. La marca de espera y la barra de avance se mueven igual.",
      '<label class="switch" data-key="M"><input type="checkbox" id="motion"' + (P.motion ? " checked" : "") + "><span>" + (P.motion ? "Prendidas" : "Apagadas") + "</span></label>",
      P.sysReduce ? '<span class="ds-note info">' + icon("info", "ic-16") + "Esta computadora ya pide no animar: manda el sistema. Lo que elijas vale el día que deje de pedirlo.</span>" : "");
    html += row("hour", "clock", "Formato de la hora", "Cómo se escribe la hora en toda la aplicación. Lo que se imprime o se manda afuera no cambia.",
      '<div class="ds-seg" role="radiogroup" data-key="H">' + [[false, "24 horas", "14:30"], [true, "a. m./p. m.", "2:30 p. m."]].map(function (o) {
        return '<label class="ds-opt"><input type="radio" name="hour" value="' + (o[0] ? "12" : "24") + '"' + (P.hour12 === o[0] ? " checked" : "") + '><span><b>' + o[1] + "</b><i>" + o[2] + "</i></span></label>";
      }).join("") + "</div>");
    html += row("install", "arrow-download", "Instalar en esta computadora", P.install === "installed" ? "Ya está instalada: abrila desde su ícono, en el escritorio o en el menú de inicio." : "Queda con su ícono, como cualquier programa, y se abre en su propia ventana. Se desinstala desde el sistema.",
      P.install === "installed" ? '<span class="tag ok">' + icon("checkmark-circle", "ic-16") + "Instalada</span>" : '<button class="btn" data-key="I" data-a="install">' + icon("arrow-download") + "Instalar</button>");
    el.innerHTML = html; FB2.iconize(el); wirePrefs(el);
  }

  /* Trabajar sin conexión (R5; 15 · R5, R6, R10.6) */
  function drawOff() {
    var el = F.page.querySelector("[data-off]"); if (!el) return;
    el.innerHTML = offRow(); FB2.iconize(el);
    var sw = el.querySelector("#offsw"); if (sw) sw.onchange = function () { if (sw.checked) C.turnOn(drawOff); else C.turnOff(drawOff); };
    var rf = el.querySelector("[data-a=refresh]"); if (rf) rf.onclick = function () { C.refresh(drawOff); };
  }
  function offRow() {
    var why = C.whyNot(), body = "";
    if (O.copying) body = '<div class="ds-copy"><div class="ds-copy-h"><b>Bajando la copia</b><span class="hint">' + Math.round(O.pct * 36) + " de 36 MB</span></div><div class=\"progress\"><i style=\"--p:" + O.pct + '"></i></div><span class="hint">Podés seguir trabajando mientras tanto.</span></div>';
    else if (O.on) body = '<div class="ds-facts">' + [["history", "La copia es de", O.copy, O.old ? "bad" : ""], ["database", "Ocupa", O.size, ""], ["arrow-upload", "Sin mandar", O.unsent ? O.unsent + " cosas" : "Nada", O.unsent ? "warn" : ""], ["timer", "Sin conexión, hasta", O.until, ""]].map(function (x) {
        return '<div class="ds-fact ' + x[3] + '">' + icon(x[0], "ic-16") + '<span class="hint">' + x[1] + "</span><b>" + x[2] + "</b></div>";
      }).join("") + "</div>" + (O.old ? '<div class="ds-old">' + icon("warning", "ic-16") + '<span class="grow">La copia tiene más de un día: los precios y el stock pueden estar viejos.</span><button class="btn" data-a="refresh" data-net>' + icon("arrow-sync") + "Ponerla al día · 4,2 MB</button></div>" : "") +
      (O.unsent ? '<span class="ds-note warn">' + icon("arrow-upload", "ic-16") + "Hay 3 cosas sin mandar: salen solas en cuanto vuelve internet.</span>" : "");
    else if (why) body = '<span class="ds-note bad">' + icon("error-circle", "ic-16") + why + "</span>";
    return row("off", "cloud-off", "Trabajar sin conexión", "Si se corta internet, seguís con la sesión abierta y con una copia de lo necesario. En la computadora no deja entrar sin conexión.",
      '<label class="switch" data-key="S"><input type="checkbox" id="offsw"' + (O.on || O.copying ? " checked" : "") + (O.copying || (why && !O.on) ? " disabled" : "") + "><span>" + (O.on ? "Prendida" : O.copying ? "Bajando…" : "Apagada") + "</span></label>", body);
  }

  function wirePrefs(el) {
    var inp = el.querySelector("#dname");
    inp.oninput = function () {
      var v = inp.value, n = v.length, note = el.querySelector("#dname-h"), dup = C.dupName(v);
      inp.parentNode.classList.toggle("invalid", n > 30);
      note.className = "ds-note" + (n > 30 ? " bad" : dup ? " warn" : "");
      note.innerHTML = n > 30 ? icon("error-circle", "ic-16") + "Hasta 30 letras: sobran " + (n - 30) + "." : dup ? icon("warning", "ic-16") + "Ya hay otra con ese nombre: se puede, pero confunde." : n + " de 30 letras · vacía, «" + esc(C.BROWSER) + "»";
      FB2.iconize(note);
    };
    function save() {
      var v = inp.value.trim(); if (v.length > 30 || v === P.name || (!v && P.name === C.BROWSER)) return;
      var before = P.name; P.name = v || C.BROWSER;
      FB2.toast("Ahora se llama «" + esc(P.name) + "». Queda en Quién hizo qué, con el nombre de antes («" + esc(before) + "»).", { kind: "ok", icon: "rename" });
    }
    inp.onchange = save; inp.onkeydown = function (e) { if (e.key === "Enter") { inp.blur(); } };
    el.querySelector("#motion").onchange = function (e) { C.setMotion(e.target.checked); drawSum(); drawPrefs(); el.querySelector("#motion").focus(); };
    FB2.$$("[name=hour]", el).forEach(function (r) { r.onchange = function () { C.setHour(r.value === "12"); drawSum(); drawPrefs(); F.page.querySelector("[name=hour][value='" + r.value + "']").focus(); }; });
    var ins = el.querySelector("[data-a=install]"); if (ins) ins.onclick = function () { C.browserInstall(function (ok) { if (ok) { P.install = "installed"; FB2.toast("Instalada: ya tenés el ícono de Ferrebress en el escritorio.", { kind: "ok", icon: "checkmark-circle" }); drawSum(); drawPrefs(); } }); };
  }

  /* Lo tuyo en otros dispositivos (R1.8, R6 a R8) */
  function drawMine() {
    var el = F.page.querySelector("[data-mine]"), M = C.myDevices(), off = FB2.offline();
    var html = '<div class="card-h"><h2>Lo tuyo en otros dispositivos</h2>' + (M.others.some(function (d) { return d.session || d.kids.length; }) ? '<button class="btn subtle" style="margin-left:auto" data-a="all" data-net>' + icon("sign-out") + "Cerrar todas</button>" : "") + "</div>";
    if (off) html += '<div class="ds-offmine">' + icon("wifi-off", "ic-24") + '<div class="grow"><b>Sin conexión</b><span class="hint">Lo tuyo está en el servidor. Se pide de nuevo cuando toques «Reintentar», para no gastar datos solo.</span></div><button class="btn" data-a="retry">' + icon("arrow-clockwise") + "Reintentar</button></div>";
    html += '<div class="' + (off ? "net-gray" : "") + '">';
    html += '<div class="ds-here"><span class="devic">' + icon("desktop") + '</span><div class="grow"><b>' + esc(P.name) + ' <span class="tag brand">Esta</span></b><span class="hint">' + esc(C.BROWSER) + (M.here.session ? " · entraste " + esc(A.how(M.here.session.how)) + ", " + esc(lc(M.here.session.since)) : "") + ' · se cierra con «Salir»</span></div></div>';
    if (receipt && receipt !== "pending") html += '<div class="ds-rec">' + receipt + '<button class="btn subtle" data-a="rec-ok">Listo</button></div>';
    if (!M.others.length) html += '<div class="empty sm"><div class="art">' + icon("phone-laptop") + "</div><h3>No tenés nada abierto en otro lado</h3><p>Acá vas a ver tus sesiones y tus celulares con huella.</p></div>";
    html += M.others.map(function (d, i) {
      var cut = d.kind === "phone" ? C.lostCut(d) : [];
      return '<article class="ds-dev" data-i="' + i + '"><header><span class="devic ' + d.kind + '">' + icon(d.kind === "phone" ? "phone" : "desktop") + '</span><div class="grow"><b>' + esc(d.name) + '</b><span class="hint">' + esc(d.browser) + "</span></div>" +
        (d.kind === "phone" && cut.length ? '<button class="btn ds-lost" data-a="lost" data-i="' + i + '" data-net>' + icon("shield-dismiss") + "Se me perdió</button>" : "") + "</header>" +
        (d.session ? '<div class="ds-line" data-cut="' + (d.kind === "phone" ? "1" : "") + '">' + icon("sign-out", "ic-16") + '<span class="grow">Sesión abierta ' + esc(A.how(d.session.how)) + " · desde " + esc(lc(d.session.since)) + " · último uso " + esc(lc(d.session.used)) + '</span><button class="btn subtle sm" data-a="close" data-i="' + i + '" data-net>Cerrar</button></div>' : "") +
        (d.finger ? '<div class="ds-line" data-cut="1">' + icon("fingerprint", "ic-16") + '<span class="grow">Entra con tu huella · vinculada el ' + esc(d.finger.linked) + '</span><button class="btn subtle sm" data-a="unfinger" data-i="' + i + '" data-net>Quitar</button></div>' : "") +
        (d.kids.length ? '<div class="ds-kids"><span class="hint">Hizo entrar con su código:</span>' + d.kids.map(function (k, j) { return '<div class="ds-line" data-cut="1">' + icon("desktop", "ic-16") + '<span class="grow"><b>' + esc(k.device) + "</b> · " + esc(k.browser) + " · desde " + esc(lc(k.since)) + '</span><button class="btn subtle sm" data-a="closekid" data-i="' + i + '" data-j="' + j + '" data-net>Cerrar</button></div>'; }).join("") + "</div>" : "") +
        "</article>";
    }).join("") + "</div>";
    el.innerHTML = html; FB2.iconize(el);
    function D(b) { return M.others[+b.dataset.i]; }
    FB2.$$("[data-a=close]", el).forEach(function (b) { b.onclick = function () { U.closeSession(A.BY[A.ME], D(b).session, drawMine); }; });
    FB2.$$("[data-a=closekid]", el).forEach(function (b) { b.onclick = function () { U.closeSession(A.BY[A.ME], D(b).kids[+b.dataset.j], drawMine); }; });
    FB2.$$("[data-a=unfinger]", el).forEach(function (b) { b.onclick = function () { U.removePhone(A.BY[A.ME], D(b).finger, drawMine); }; });
    FB2.$$("[data-a=lost]", el).forEach(function (b) {
      var art = b.closest(".ds-dev");
      b.onmouseenter = b.onfocus = function () { art.classList.add("will-cut"); };
      b.onmouseleave = b.onblur = function () { art.classList.remove("will-cut"); };
      b.onclick = function () { receipt = C.lostDo(D(b)); drawMine(); };
    });
    var all = el.querySelector("[data-a=all]"); if (all) all.onclick = function () { U.closeAll(A.BY[A.ME], drawMine); };
    var ok = el.querySelector("[data-a=rec-ok]"); if (ok) ok.onclick = function () { receipt = null; drawMine(); };
    var rt = el.querySelector("[data-a=retry]"); if (rt) rt.onclick = function () { FB2.toast("Sigue sin conexión.", { kind: "warn", icon: "wifi-off" }); };
  }
})();
