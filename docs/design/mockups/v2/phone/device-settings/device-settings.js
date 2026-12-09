/* Versión 2 · Más → Configuración, en el celular (04 · pantallas 1 y 3; 15 · pantallas 2 y 3). Arriba «Así la
   tenés» y «Volver a como viene»; este celular (nombre, animaciones, hora, instalar, la huella); trabajar sin
   conexión, que pide la huella vinculada; y lo tuyo en otros dispositivos, por dispositivo, con «Se me perdió». */
(function () {
  "use strict";
  var A = window.FB2A, U = window.FB2U, C = window.FB2C, S = FB2.S, icon = FB2.icon, esc = FB2.esc, P = C.P, O = C.off;
  var F, receipt = null;

  FB2.screen({
    id: "device-settings", part: "more", tab: "device-settings", title: "Configuración", icon: "settings",
    cases: [["sys-reduce", "El sistema pide no animar"], ["installed", "Ya instalada"], ["iphone", "En un iPhone"], ["nofinger", "Sin huella en este celular"], ["otherfinger", "Con la huella de otra persona"], ["offline-on", "Sin conexión prendida"], ["old-copy", "Copia vieja"], ["mobile-data", "Con datos móviles"], ["no-space", "Sin lugar"]],
    render: function (f) { F = f; draw(); }
  });
  FB2A_wireAvisar();

  function lc(v) { return A.tx(v).replace(/^(Hoy|Ayer|Hace)/, function (m) { return m.toLowerCase(); }); }
  function finger() { return O.finger === "mine" ? (A.PHONES[A.ME] || []).filter(function (f) { return f.device === A.THIS_DEVICE; })[0] : null; }

  function draw() {
    var html = "";
    /* «Así la tenés» (R1.10, R1.11) */
    html += '<div class="pd-sum"><div class="grow"><span>Así la tenés · solo vos, en este celular</span><b>' + C.summary().map(function (x) { return esc(x.replace("Instalada, abierta en el navegador", "Instalada")); }).join(" · ") + "</b></div>" +
      (C.isDefault() ? "" : '<button class="btn sm" data-a="reset">' + icon("arrow-reset", "ic-16") + "Como viene</button>") + "</div>";

    /* Este celular */
    html += '<div class="p-section">Este celular</div><div class="p-list">' +
      '<button class="p-row" data-a="name">' + ico("rename") + '<span class="grow"><span class="t1">Nombre</span><span class="t2">' + esc(P.name) + "</span></span>" + icon("chevron-right", "ic-16") + "</button>" +
      '<label class="p-row">' + ico("sparkle") + '<span class="grow"><span class="t1">Animaciones</span><span class="t2">' + (P.sysReduce ? "El celular pide no animar: manda él" : P.motion ? "Con movimiento" : "Todo aparece en el acto") + '</span></span><span class="switch"><input type="checkbox" id="motion"' + (P.motion ? " checked" : "") + "></span></label>" +
      '<div class="p-row pd-hour">' + ico("clock") + '<span class="grow"><span class="t1">Hora</span><span class="pd-seg">' + [[false, "14:30"], [true, "2:30 p. m."]].map(function (o) {
        return '<label><input type="radio" name="hour" value="' + (o[0] ? "12" : "24") + '"' + (P.hour12 === o[0] ? " checked" : "") + "><span>" + o[1] + "</span></label>";
      }).join("") + "</span></span></div>" + installRow() + fingerRow() + C.myDevices().here.kids.map(function (k, j) { return line("desktop", k.device + " (con su código)", "closehere", 0, "Cerrar", j); }).join("") + "</div>";

    /* Trabajar sin conexión (R5; 15 · R5) */
    if (O.perm) html += '<div class="p-section">Sin conexión</div><div class="p-list">' + offRow() + "</div>";

    /* Lo tuyo en otros dispositivos (R1.8, R6 a R8) */
    var M = C.myDevices(), off = FB2.offline();
    html += '<div class="p-section">Tus otros dispositivos' + (M.others.some(function (d) { return d.session || d.kids.length; }) ? '<button class="link" style="margin-left:auto" data-a="all" data-net>Cerrar todas</button>' : "") + "</div>";
    if (off) html += '<div class="pd-offmine">' + icon("wifi-off") + '<span class="grow">Sin conexión</span><button class="btn sm" data-a="retry">Reintentar</button></div>';
    if (receipt) html += '<div class="pd-rec">' + receipt + '<button class="btn" data-a="rec-ok">Listo</button></div>';
    html += '<div class="pd-mine' + (off ? " net-gray" : "") + '">' + (M.others.length ? M.others.map(function (d, i) {
      var cut = d.kind === "phone" ? C.lostCut(d) : [];
      return '<div class="p-list pd-dev"><div class="p-row"><span class="devic ' + d.kind + '">' + icon(d.kind === "phone" ? "phone" : "desktop") + '</span><span class="grow"><span class="t1">' + esc(d.name) + '</span><span class="t2">' + esc(d.browser) + "</span></span></div>" +
        (d.session ? line("sign-out", "Sesión " + A.how(d.session.how) + " · " + lc(d.session.used), "close", i, "Cerrar") : "") +
        (d.finger ? line("fingerprint", "Huella desde el " + d.finger.linked, "unfinger", i, "Quitar") : "") +
        d.kids.map(function (k, j) { return line("desktop", "Hizo entrar: " + k.device, "closekid", i, "Cerrar", j); }).join("") +
        (cut.length ? '<button class="pd-lost" data-a="lost" data-i="' + i + '" data-net>' + icon("shield-dismiss") + "Se me perdió · corta " + cut.length + "</button>" : "") + "</div>";
    }).join("") : '<div class="empty"><div class="art">' + icon("phone-laptop") + "</div><h3>Nada abierto en otro lado</h3></div>") + "</div>";

    F.page.innerHTML = html; FB2.iconize(F.page); wire(M);
  }
  function ico(n) { return '<span class="pd-ic">' + icon(n) + "</span>"; }
  function line(ic, txt, a, i, btn, j) { return '<div class="pd-line">' + icon(ic, "ic-16") + '<span class="grow">' + esc(txt) + '</span><button class="btn subtle sm" data-a="' + a + '" data-i="' + i + '"' + (j != null ? ' data-j="' + j + '"' : "") + " data-net>" + btn + "</button></div>"; }

  function installRow() {
    if (P.install === "installed") return '<div class="p-row">' + ico("arrow-download") + '<span class="grow"><span class="t1">Ya está instalada</span><span class="t2">Abrila desde su ícono</span></span></div>';
    if (P.install === "iphone") return '<div class="p-row">' + ico("arrow-download") + '<span class="grow"><span class="t1">Instalar</span><span class="t2" style="white-space:normal">Tocá Compartir y después Agregar a inicio</span></span></div>';
    return '<button class="p-row" data-a="install">' + ico("arrow-download") + '<span class="grow"><span class="t1">Instalar</span><span class="t2">Abrila desde un ícono</span></span><span class="btn sm">Instalar</span></button>';
  }
  /* La huella de este celular (R6.2, R6.3) */
  function fingerRow() {
    var f = finger();
    if (f) return '<div class="p-row">' + ico("fingerprint") + '<span class="grow"><span class="t1">Tu huella <span class="tag brand">Este</span></span><span class="t2">Desde el ' + esc(f.linked) + '</span></span><button class="btn subtle sm" data-a="unhere" data-net>Quitar</button></div>';
    if (O.finger === "other") return '<div class="p-row">' + ico("person-lock") + '<span class="grow"><span class="t1">Huella</span><span class="t2" style="white-space:normal">Este celular tiene la huella de otra persona</span></span></div>';
    return '<button class="p-row" data-a="link" data-net>' + ico("fingerprint") + '<span class="grow"><span class="t1" style="color:var(--brand-80)">Vincular este celular con mi huella</span><span class="t2">Para entrar más rápido</span></span>' + icon("chevron-right", "ic-16") + "</button>";
  }
  function offRow() {
    var why = C.whyNot(), on = O.on || O.copying;
    var h = '<label class="p-row">' + ico("cloud-off") + '<span class="grow"><span class="t1">Trabajar sin conexión</span><span class="t2">' + (O.on ? "Prendida" : O.copying ? "Bajando la copia…" : "Seguí sin internet") + '</span></span><span class="switch"><input type="checkbox" id="offsw"' + (on ? " checked" : "") + (O.copying || (why && !O.on) ? " disabled" : "") + "></span></label>";
    if (O.copying) h += '<div class="pd-more"><div class="pd-copy"><span>' + Math.round(O.pct * 36) + ' de 36 MB</span><div class="progress"><i style="--p:' + O.pct + '"></i></div></div></div>';
    else if (O.on) h += '<div class="pd-more"><div class="pd-facts">' + [["Copia", O.copy, O.old ? "bad" : ""], ["Ocupa", O.size, ""], ["Sin mandar", O.unsent ? O.unsent : "Nada", O.unsent ? "warn" : ""], ["Hasta", O.until, ""]].map(function (x) {
        return '<div class="' + x[2] + '"><span>' + x[0] + "</span><b>" + x[1] + "</b></div>";
      }).join("") + "</div>" + (O.old ? '<button class="btn pd-refresh" data-a="refresh" data-net>' + icon("arrow-sync") + "Ponerla al día con datos · 4,2 MB</button>" : "") + "</div>";
    else if (why) h += '<div class="pd-more pd-why">' + icon("info", "ic-16") + "<span>" + esc(why) + "</span></div>";
    return h;
  }

  function wire(M) {
    var $ = function (s) { return F.page.querySelector(s); }, all = function (s) { return FB2.$$(s, F.page); };
    var r = $("[data-a=reset]"); if (r) r.onclick = function () { C.reset(); FB2.toast("Volvió a como viene.", { kind: "info", icon: "arrow-reset" }); draw(); };
    $("#motion").onchange = function (e) { C.setMotion(e.target.checked); draw(); };
    all("[name=hour]").forEach(function (x) { x.onchange = function () { C.setHour(x.value === "12"); draw(); }; });
    $("[data-a=name]").onclick = rename;
    var ins = $("[data-a=install]"); if (ins) ins.onclick = function () { C.browserInstall(function (ok) { if (ok) { P.install = "installed"; FB2.toast("Instalada.", { kind: "ok", icon: "checkmark-circle" }); draw(); } }); };
    var un = $("[data-a=unhere]"); if (un) un.onclick = function () { var f = finger(); U.removePhone(A.BY[A.ME], f, function () { O.finger = "none"; O.on = false; draw(); }); };
    var lk = $("[data-a=link]"); if (lk) lk.onclick = function () { A.reauth(function () { var b = FB2.busy ? FB2.busy("Poné el dedo en el lector…") : null; setTimeout(function () { if (b && b.close) b.close(); A.PHONES[A.ME].push({ id: "fx", device: A.THIS_DEVICE, browser: "Chrome en Android", linked: "9/12/2026", used: "Ahora", ow: true }); O.finger = "mine"; FB2.toast("Huella vinculada.", { kind: "ok", icon: "fingerprint" }); draw(); }, 900); }); };
    var sw = $("#offsw"); if (sw) sw.onchange = function () { if (sw.checked) C.turnOn(draw); else C.turnOff(draw); };
    var rf = $("[data-a=refresh]"); if (rf) rf.onclick = function () { C.refresh(draw); };
    function D(b) { return M.others[+b.dataset.i]; }
    all("[data-a=close]").forEach(function (b) { b.onclick = function () { U.closeSession(A.BY[A.ME], D(b).session, draw); }; });
    all("[data-a=closekid]").forEach(function (b) { b.onclick = function () { U.closeSession(A.BY[A.ME], D(b).kids[+b.dataset.j], draw); }; });
    all("[data-a=closehere]").forEach(function (b) { b.onclick = function () { U.closeSession(A.BY[A.ME], M.here.kids[+b.dataset.j], draw); }; });
    all("[data-a=unfinger]").forEach(function (b) { b.onclick = function () { U.removePhone(A.BY[A.ME], D(b).finger, draw); }; });
    all("[data-a=lost]").forEach(function (b) { b.onclick = function () { receipt = C.lostDo(D(b)); draw(); F.page.scrollTop = F.page.querySelector(".pd-rec").offsetTop - 60; }; });
    var al = $("[data-a=all]"); if (al) al.onclick = function () { U.closeAll(A.BY[A.ME], draw); };
    var ok = $("[data-a=rec-ok]"); if (ok) ok.onclick = function () { receipt = null; draw(); };
    var rt = $("[data-a=retry]"); if (rt) rt.onclick = function () { FB2.toast("Sigue sin conexión.", { kind: "warn", icon: "wifi-off" }); };
  }

  /* El nombre del dispositivo (R9): hasta 30 letras; si otro se llama igual, avisa sin impedir */
  function rename() {
    var l = FB2.sheet({ title: "Nombre de este celular", body: '<p class="hint" style="margin-bottom:10px">Lo ven todos en las sesiones y en Quién hizo qué.</p><div class="input touch"><input id="nn" value="' + esc(P.name) + '" placeholder="Chrome en Android"></div><p class="hint" id="nh" style="margin-top:6px"></p>',
      foot: '<button class="btn primary lg" style="flex:1" data-ok>Guardar</button>' });
    var inp = l.el.querySelector("#nn"), nh = l.el.querySelector("#nh"), ok = l.el.querySelector("[data-ok]");
    function chk() { var v = inp.value, n = v.length; nh.style.color = n > 30 ? "var(--bad-fg)" : C.dupName(v) ? "var(--warn-fg)" : ""; nh.textContent = n > 30 ? "Hasta 30 letras: sobran " + (n - 30) + "." : C.dupName(v) ? "Ya hay otro con ese nombre: se puede, pero confunde." : n + " de 30"; ok.disabled = n > 30; }
    inp.oninput = chk; chk(); setTimeout(function () { inp.focus(); }, 50);
    ok.onclick = function () { P.name = inp.value.trim() || "Chrome en Android"; l.close(); FB2.toast("Nombre guardado.", { kind: "ok", icon: "rename" }); draw(); };
  }
})();
