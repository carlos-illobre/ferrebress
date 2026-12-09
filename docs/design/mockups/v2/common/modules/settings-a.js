/* Versión 2 · Bloque A · Lo que comparten Configuración (04) y el aviso para instalar, en el celular y en la computadora:
   las preferencias de este dispositivo (se guardan en el navegador, R1.3), «Trabajar sin conexión» (15 · R5) con su
   copia, los dispositivos propios agrupados por dispositivo (R1.8) y la ventana de instalar que imita al navegador.
   Expone window.FB2C. Necesita people.js y users-actions.js. */
(function () {
  "use strict";
  var A = window.FB2A, U = window.FB2U, S = FB2.S, icon = FB2.icon;
  var D = document.documentElement.dataset.device === "desktop", C = S["case"] || "";
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ventana privada: vale mientras esté abierta (R1.5) */ } }

  /* Las preferencias (R2, R3, R4, R9) */
  var P = {
    motion: get("fb2-motion", "on") === "on",
    hour12: get("fb2-hour", "24") === "12",
    name: A.THIS_DEVICE,
    sysReduce: C === "sys-reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches,
    install: C === "installed" ? "installed" : C === "iphone" ? "iphone" : "can"
  };
  var BROWSER = D ? "Chrome en Windows" : "Chrome en Android";
  var OTHER_NAMES = ["Notebook del depósito", "Compu de la caja", "Moto G54 del mostrador", "Compu del mostrador", "Samsung A15 de Marcos"].filter(function (n) { return n !== A.THIS_DEVICE; });
  function applyMotion() { document.body.classList.toggle("reduce-motion", !P.motion || P.sysReduce || S.motion === "reduce"); }
  function setMotion(on) { P.motion = on; put("fb2-motion", on ? "on" : "off"); applyMotion(); }
  function setHour(h12) { P.hour12 = h12; put("fb2-hour", h12 ? "12" : "24"); }
  function isDefault() { return P.motion && !P.hour12; }
  function reset() { setMotion(true); setHour(false); }
  function now() { return P.hour12 ? "2:30 p. m." : "14:30"; }
  function summary() {
    return [P.sysReduce || !P.motion ? "En el acto" : "Con movimiento", now(), P.install === "installed" ? "Instalada, abierta en el navegador" : "En el navegador"];
  }
  function dupName(v) { v = v.trim().toLowerCase(); return OTHER_NAMES.some(function (n) { return n.toLowerCase() === v; }); }

  /* Trabajar sin conexión (15 · R5, R6, R10.6) */
  var off = {
    perm: FB2.can("Trabajar sin conexión"),
    finger: D ? "na" : C === "nofinger" ? "none" : C === "otherfinger" ? "other" : "mine",
    on: /^(offline-on|old-copy|unsent)$/.test(C),
    copying: false, pct: 0,
    noSpace: C === "no-space",
    mobile: C === "mobile-data",
    copy: C === "old-copy" ? "Ayer 18:02" : "Hoy 8:14",
    size: "38 MB", need: "36 MB", free: C === "no-space" ? "12 MB" : "2,1 GB",
    unsent: C === "unsent" ? 3 : 0,
    until: C === "old-copy" ? "Hoy 18:02" : "Mañana 8:14",
    old: C === "old-copy"
  };
  function whyNot() {
    if (off.finger === "none") return "Para usarla, primero vinculá tu huella en este celular.";
    if (off.finger === "other") return "Este celular tiene la huella de otra persona: solo ella puede trabajar sin conexión acá.";
    if (off.noSpace) return "No hay lugar en este dispositivo: la copia necesita " + off.need + " y quedan " + off.free + ". Liberá espacio y probá de nuevo.";
    return "";
  }
  /* Prender: con datos móviles pregunta antes cuánto va a bajar; después baja la copia con su avance (R5.6) */
  function turnOn(onStep) {
    if (FB2.offline()) { FB2.toast("Para prenderla hace falta conexión.", { kind: "warn", icon: "wifi-off" }); onStep(); return; }
    var go = function () {
      off.copying = true; off.pct = 0; onStep();
      var t = setInterval(function () {
        off.pct = Math.min(1, off.pct + 0.12); onStep();
        if (off.pct >= 1) {
          clearInterval(t); off.copying = false; off.on = true; off.copy = "Hoy " + A.t("12:14"); off.until = "Mañana " + A.t("12:14");
          FB2.toast(D ? "Lista: si se corta internet, seguís trabajando con la copia." : "Lista para trabajar sin conexión.", { kind: "ok", icon: "checkmark-circle" }); onStep();
        }
      }, 260);
    };
    if (off.mobile) FB2.confirm({ title: "¿Bajar la copia con datos móviles?", icon: "data-usage", ok: "Bajar " + off.need, text: "No estás con wifi. La copia pesa " + off.need + (D ? " y se baja una sola vez; después solo se actualiza lo que cambia." : ".") }).then(function (ok) { if (ok) go(); else onStep(); });
    else go();
  }
  function turnOff(onStep) {
    FB2.confirm({ title: "¿Dejar de trabajar sin conexión?", icon: "cloud-off", ok: "Apagarla", text: "Se borra la copia de este dispositivo (" + off.size + ")." + (off.unsent ? " Las " + off.unsent + " cosas sin mandar no se borran: se mandan primero." : "") })
      .then(function (ok) { if (ok) { off.on = false; FB2.toast("Apagada: se borró la copia.", { kind: "info", icon: "cloud-off" }); } onStep(); });
  }
  function refresh(onStep) {
    off.copying = true; off.pct = 0.4; onStep();
    setTimeout(function () { off.pct = 1; onStep(); }, 600);
    setTimeout(function () { off.copying = false; off.old = false; off.copy = "Hoy " + A.t("12:14"); off.until = "Mañana " + A.t("12:14"); FB2.toast("Copia al día: bajaron 4,2 MB.", { kind: "ok", icon: "arrow-sync" }); onStep(); }, 1200);
  }

  /* Lo mío, por dispositivo (R1.8): cada uno con su sesión y su huella juntas, y debajo de cada celular las computadoras que hizo entrar */
  function myDevices() {
    var me = A.ME, map = {}, list = [];
    function dev(name, kind, browser) { if (!map[name]) { map[name] = { name: name, kind: kind, browser: browser, session: null, finger: null, kids: [] }; list.push(map[name]); } return map[name]; }
    (A.PHONES[me] || []).forEach(function (f) { dev(f.device, "phone", f.browser).finger = f; });
    (A.SESSIONS[me] || []).forEach(function (s) { if (!s.via) dev(s.device, s.kind, s.browser).session = s; });
    (A.SESSIONS[me] || []).forEach(function (s) { if (s.via) dev(s.via, "phone", "Chrome en Android").kids.push(s); });
    return { here: map[A.THIS_DEVICE] || { name: A.THIS_DEVICE, kind: D ? "desktop" : "phone", browser: BROWSER, session: null, finger: null, kids: [] }, others: list.filter(function (d) { return d.name !== A.THIS_DEVICE; }) };
  }
  function lostCut(d) { return U.cutList(A.ME, d.name); }
  function lostDo(d) { var cut = lostCut(d); U.doCut(A.ME, d.name); return U.receipt("Vos", d.name, cut); }

  /* La ventana de instalar: en la aplicación la muestra el navegador; esta es una imitación */
  function browserInstall(done) {
    var w = FB2.h('<div class="cx-bwrap" role="dialog" aria-label="Instalar aplicación"><div class="cx-browser"><div class="cx-bh"><span class="cx-bi">' + icon("toolbox", "ic-24") + "</span><div><b>¿Instalar la aplicación?</b><span>Ferrebress" + (S.env ? " pruebas" : "") + " · ferrebress.com.ar</span></div></div><div class=\"cx-bb\"><button data-b=\"no\">Cancelar</button><button data-b=\"ok\" class=\"ok\">Instalar</button></div><p class=\"cx-fake\">Imitación de la ventana del navegador</p></div></div>");
    document.body.appendChild(w);
    FB2.$$("[data-b]", w).forEach(function (b) { b.onclick = function () { w.parentNode.removeChild(w); done(b.dataset.b === "ok"); }; });
  }

  var css = document.createElement("style");
  css.textContent = ".cx-bwrap{position:fixed;inset:0;z-index:400;background:rgba(0,0,0,.32);display:grid;" + (D ? "place-items:start center;padding-top:12px" : "place-items:end center") + "}" +
    ".cx-browser{width:" + (D ? "400px" : "100%") + ";background:#202124;color:#E8EAED;border-radius:" + (D ? "8px" : "16px 16px 0 0") + ";padding:20px;font-family:Roboto,Arial,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4)}" +
    ".cx-bh{display:flex;gap:14px;align-items:center}.cx-bh b{display:block;font-size:16px;font-weight:500}.cx-bh span{font-size:13px;color:#9AA0A6}" +
    ".cx-bi{width:40px;height:40px;border-radius:10px;background:#0F6CBD;color:#fff;display:grid;place-items:center;flex:none}" +
    ".cx-bb{display:flex;justify-content:flex-end;gap:8px;margin-top:20px}.cx-bb button{height:36px;padding:0 18px;border-radius:18px;border:1px solid #5F6368;background:none;color:#8AB4F8;font-weight:500}.cx-bb .ok{background:#8AB4F8;color:#202124;border-color:transparent}" +
    ".cx-fake{margin-top:12px;font-size:11px;color:#9AA0A6;text-align:center}";
  document.head.appendChild(css);

  applyMotion();
  window.FB2C = { P: P, off: off, D: D, setMotion: setMotion, setHour: setHour, isDefault: isDefault, reset: reset, now: now, summary: summary, dupName: dupName,
    whyNot: whyNot, turnOn: turnOn, turnOff: turnOff, refresh: refresh, myDevices: myDevices, lostCut: lostCut, lostDo: lostDo, browserInstall: browserInstall, BROWSER: BROWSER };
})();
