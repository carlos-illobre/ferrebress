/* ai-settings · Más → Administración → IA (06 · pantalla 4, R13; 08 · R11).
   El tablero de luz de la trastienda: la llave general «Usar la IA» y una térmica por cada uso, con su cinta de
   papel escrita a mano, lo gastado en el mes y su modelo. Palanca arriba, prendida; abajo, apagada. Con la
   general bajada, una tapa de acrílico tapa las térmicas: se ven como estaban, no se tocan (R13.8).
   Al costado, el medidor del mes con su aguja (lo gastado contra el tope, rojo desde el 80 %), el tope, la llave
   de la IA colgada de su gancho (se ven sus últimos 4 caracteres) y los intentos para corregir un lector. */
(function () {
  "use strict";
  var V3 = window.V3, VB = window.VB, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, S = V3.S, PH = V3.device === "phone";
  var C = S["case"], AI = VB.AI, main;

  V3.screen({
    id: "ai-settings", drawer: "administration", room: "more", title: "IA", needsNet: true,
    cases: [["off", "La general bajada"], ["partial", "Una térmica apagada"], ["warn80", "Llegó al 80 % del tope"], ["cap", "Se alcanzó el tope"], ["nokey", "Falta cargar la clave"], ["super", "Entró el Superadministrador (la clave)"]],
    render: function (m) {
      main = m; m.classList.add("b-admin", "b-ai");
      m.appendChild(VB.shelf("ai-settings"));
      m.appendChild(h('<div class="b-ai-wrap"><section class="b-panelbox" id="box"></section><aside class="b-ai-side" id="side"></aside></div>'));
      draw();
    }
  });

  function draw() { drawBox(); drawSide(); }

  /* ---------------- El tablero ---------------- */
  function lever(on, big, dis) {
    return '<span class="b-lever' + (on ? " is-on" : "") + (big ? " big" : "") + (dis ? " is-dis" : "") + '"><span class="b-lv-slot"><span class="b-lv-handle"></span></span><span class="b-lv-io">' + (on ? "I" : "O") + "</span></span>";
  }
  function drawBox() {
    var box = $("#box", main), ed = VB.canEdit();
    box.innerHTML = VB.permNote("Cambiar los ajustes", "Para prender, apagar o elegir el modelo") +
      '<div class="b-pb-inner"><div class="b-pb-top">' +
        '<button class="b-brk b-main" data-main aria-pressed="' + AI.on + '"' + (ed ? "" : " disabled") + ">" + lever(AI.on, true, !ed) +
          '<span class="b-tape big"><b>Usar la IA</b><small>la general</small></span></button>' +
        '<div class="b-main-say"><b class="hand">' + (AI.on ? "Prendida" : "Apagada") + "</b><span>" + (AI.on ? "Cada uso, como está en su térmica." : "La aplicación sigue andando entera, sin IA. Cada térmica guarda cómo estaba.") + "</span></div>" +
      '</div><div class="b-rail-wrap"><div class="b-rail">' + AI.features.map(function (f, i) {
        var on = f.on;
        return '<div class="b-brk-col' + (AI.on ? "" : " is-covered") + '" data-f="' + f.id + '">' +
          '<button class="b-brk" data-brk="' + i + '" aria-pressed="' + on + '"' + (ed && AI.on ? "" : " disabled") + ">" + lever(on, false, !(ed && AI.on)) + "</button>" +
          '<span class="b-tape"><b>' + esc(f.name) + "</b></span>" +
          '<span class="b-spent">' + VB.usd(f.spent) + "<small>este mes</small></span>" +
          (ed ? '<button class="b-model" data-model="' + i + '">' + esc(f.model.replace("Claude ", "")) + icon("chevR") + "</button>" : '<span class="b-model ro">' + esc(f.model.replace("Claude ", "")) + "</span>") +
          (PH ? "" : '<small class="b-fwhat">' + esc(on && AI.on ? f.what : "Apagada: " + f.off.charAt(0).toLowerCase() + f.off.slice(1)) + "</small>") + "</div>";
      }).join("") + "</div>" + (AI.on ? "" : '<div class="b-acrylic"><span>' + icon("lock") + "Con la general bajada, ninguna usa IA</span></div>") + "</div>" +
      '<div class="b-side-row b-tries" id="triesRow"><span><b>Intentos de la IA para corregir un lector</b><small>' + esc(VB.rangeText(VB.AI_TRIES)) + "</small></span>" + VB.numCtl(VB.AI_TRIES) + "</div></div>";
    var mb = $("[data-main]", box); if (mb) mb.onclick = function () {
      var old = AI.on; AI.on = !AI.on; draw(); bump($("[data-main]", main));
      V3.done(AI.on ? "Se prendió la IA: cada uso vuelve a como estaba." : "Se apagó la IA: la aplicación sigue andando entera, sin IA.", function () { AI.on = old; draw(); });
    };
    $$("[data-brk]", box).forEach(function (b) { b.onclick = function () {
      var f = AI.features[+b.getAttribute("data-brk")], old = f.on; f.on = !f.on; draw(); bump($('[data-brk="' + b.getAttribute("data-brk") + '"]', main));
      V3.done("«" + esc(f.name) + "» " + (f.on ? "prendida." : "apagada: " + esc(f.off.charAt(0).toLowerCase() + f.off.slice(1))), function () { f.on = old; draw(); });
    }; });
    $$("[data-model]", box).forEach(function (b) { b.onclick = function () { pickModel(AI.features[+b.getAttribute("data-model")]); }; });
    VB.wireNum($("#triesRow", box), VB.AI_TRIES, { label: "Intentos para corregir un lector" });
    V3.markList($(".b-pb-inner", box), ".b-brk:not([disabled])", { onEnter: function (el) { el.click(); } });
  }
  function bump(el) { if (!el) return; el.classList.remove("anim-clack"); void el.offsetWidth; el.classList.add("anim-clack"); }
  function pickModel(f) {
    var s = V3.sheet({ title: "El modelo de «" + f.name + "»", width: 500, foot: false,
      body: '<p class="muted">El más barato que alcance. Vale desde el próximo pedido.</p><div class="b-keys b-model-keys" role="radiogroup">' + VB.MODELS.map(function (m) {
        return '<button class="b-key' + (m === f.model ? " is-down" : "") + '" role="radio" aria-checked="' + (m === f.model) + '" data-m="' + esc(m) + '">' + esc(m.replace("Claude ", "")) + "</button>";
      }).join("") + "</div>" });
    $$("[data-m]", s.el).forEach(function (b) { b.onclick = function () {
      var m = b.getAttribute("data-m"), old = f.model; if (m === old) { s.close(); return; }
      f.model = m; s.close(); draw();
      V3.done("«" + esc(f.name) + "»: ahora con " + esc(m) + ". Vale desde el próximo pedido.", function () { f.model = old; draw(); });
    }; });
  }

  /* ---------------- El medidor, el tope, la llave y los intentos ---------------- */
  function dial(spent, cap) {
    var p = Math.min(1, spent / cap), ang = -120 + 240 * p;
    function arc(a0, a1, r) { var p0 = pt(a0, r), p1 = pt(a1, r); return "M" + p0[0] + " " + p0[1] + " A" + r + " " + r + " 0 " + (a1 - a0 > 180 ? 1 : 0) + " 1 " + p1[0] + " " + p1[1]; }
    function pt(a, r) { var rad = (a - 90) * Math.PI / 180; return [Math.round((90 + r * Math.cos(rad)) * 10) / 10, Math.round((90 + r * Math.sin(rad)) * 10) / 10]; }
    var ticks = ""; for (var i = 0; i <= 10; i++) { var a = -120 + 24 * i, q0 = pt(a, 62), q1 = pt(a, i % 5 ? 56 : 50); ticks += '<path d="M' + q0[0] + " " + q0[1] + "L" + q1[0] + " " + q1[1] + '" stroke="#2a2119" stroke-width="' + (i % 5 ? 1.5 : 2.5) + '"/>'; }
    var l0 = pt(-120, 40), l1 = pt(0, 38), l2 = pt(120, 40);
    return '<svg viewBox="0 0 180 150" class="b-dial" aria-hidden="true"><circle cx="90" cy="90" r="80" fill="#f6f1e4" stroke="#6d757c" stroke-width="6"/>' +
      '<path d="' + arc(-120, 72, 66) + '" stroke="#b9d98f" stroke-width="8" fill="none"/><path d="' + arc(72, 120, 66) + '" stroke="#c23b22" stroke-width="8" fill="none"/>' + ticks +
      '<text x="' + l0[0] + '" y="' + (l0[1] + 4) + '" font-size="11" font-family="Ticket" text-anchor="middle">0</text><text x="' + l1[0] + '" y="' + (l1[1] + 4) + '" font-size="11" font-family="Ticket" text-anchor="middle">' + cap / 2 + '</text><text x="' + l2[0] + '" y="' + (l2[1] + 4) + '" font-size="11" font-family="Ticket" text-anchor="middle">' + cap + "</text>" +
      '<text x="90" y="128" font-size="10" font-family="Ticket" text-anchor="middle" fill="#5f4f40">US$ · este mes</text>' +
      '<g class="b-needle" style="transform: rotate(' + ang + 'deg)"><path d="M90 96 L88 92 L90 30 L92 92 Z" fill="#c23b22"/></g><circle cx="90" cy="90" r="7" fill="#2a2119"/></svg>';
  }
  function drawSide() {
    var side = $("#side", main), sp = AI.spent(), pct = sp / AI.cap, ed = VB.canEdit(), keyEd = V3.can("Cambiar la clave de la IA") && V3.online();
    var cap = VB.AI_CAP; cap.value = AI.cap;
    side.innerHTML = '<div class="b-meterbox"><div class="b-mb-head">Lo gastado este mes</div>' + dial(sp, AI.cap) +
      '<div class="b-mb-read"><b class="hand">' + VB.usd(sp) + "</b><span>de " + VB.usd(AI.cap) + "</span></div>" +
      (pct >= 1 ? '<div class="alert red">' + icon("warning") + "<span><b>Se alcanzó el tope.</b> Lo que usa IA deja de usarla hasta el mes que viene.</span></div>" :
        pct >= 0.8 ? '<div class="alert amber">' + icon("warning") + "<span><b>Llegó al 80 % del tope.</b> Al llegar a US$ " + AI.cap + ", la IA para hasta el mes que viene.</span></div>" : "") +
      '<div class="b-side-row" id="capRow"><span><b>Tope mensual</b><small>' + esc(VB.rangeText(cap)) + "</small></span>" + VB.numCtl(cap) + "</div></div>" +
      '<div class="b-keyhook"><span class="b-hook"></span>' + (AI.key ? '<span class="b-keyart">' + keyArt() + '<span class="b-keytag"><b>…' + esc(AI.key) + "</b><small>Cargada por " + esc(AI.keyBy) + "</small></span></span>" :
        '<span class="b-nokey"><b class="hand">Falta cargar la clave</b><small>Sin clave, nada usa IA y la aplicación sigue andando.</small></span>') +
        '<div class="b-key-acts">' + (keyEd ? (AI.key ? '<button class="btn sm" data-k="change">' + icon("key") + 'Cambiar</button><button class="btn sm" data-k="test">' + icon("check") + 'Probar</button><button class="btn sm danger" data-k="remove">' + icon("x") + "Quitar</button>" :
          '<button class="btn main sm" data-k="change">' + icon("key") + "Cargar la clave</button>") : '<small class="b-who">' + icon("lock") + " La carga Héctor Bustos (Superadministrador)</small>") + "</div></div>";
    VB.wireNum($("#capRow", side), cap, { label: "Tope mensual", onSaved: function () { AI.cap = cap.value; drawSide(); } });
    $$("[data-k]", side).forEach(function (b) { b.onclick = function () { keyAct(b.getAttribute("data-k"), b); }; });
  }
  function keyArt() {
    return '<svg viewBox="0 0 110 50" aria-hidden="true"><circle cx="22" cy="25" r="17" fill="#c9a14a" stroke="#2a2119" stroke-width="2.5"/><circle cx="22" cy="25" r="6" fill="#efe4cc" stroke="#2a2119" stroke-width="2"/>' +
      '<path d="M39 21h62v8h-8v8h-7v-8h-6v6h-7v-6H39z" fill="#c9a14a" stroke="#2a2119" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  }
  function keyAct(k, btn) {
    if (k === "test") { V3.busy(btn, 1400, "Probando la clave con Claude…").then(function () { V3.note(C === "keybad" ? "La clave no vale." : "La clave anda."); }); return; }
    if (k === "remove") {
      var r = V3.sheet({ title: "¿Quitar la clave?", width: 460, body: "<p>Sin clave, lo que usa IA deja de usarla y cada lugar dice «Falta cargar la clave de la IA». La aplicación sigue andando.</p>",
        foot: '<button class="btn" data-x>Cancelar</button><button class="btn danger" data-ok>' + icon("x") + "Quitar la clave</button>" });
      $("[data-x]", r.el).onclick = function () { r.close(); };
      $("[data-ok]", r.el).onclick = function () { r.close(); AI.key = null; drawSide(); V3.note("Se quitó la clave."); };
      return;
    }
    var s = V3.sheet({ title: AI.key ? "Cambiar la clave" : "Cargar la clave", width: 500,
      body: '<p class="muted">La clave de Claude. Se guarda cifrada y no se vuelve a mostrar: después se ven solo sus últimos 4 caracteres.</p><label class="field">' + icon("key") + '<input type="password" autocomplete="off" placeholder="sk-ant-…" data-autofocus></label><div class="b-err" hidden></div>',
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn main" data-ok>' + icon("check") + "Guardar y probar</button>" });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function (e) {
      var v = $("input", s.el).value.trim(), er = $(".b-err", s.el);
      if (v.length < 8) { er.hidden = false; er.innerHTML = icon("warning") + "<span>Pegá la clave completa.</span>"; return; }
      V3.busy(e.currentTarget, 1300, "Probando la clave con Claude…").then(function () { AI.key = v.slice(-4); AI.keyBy = V3.me().name + ", recién"; s.close(); drawSide(); V3.note("La clave anda: quedó guardada."); });
    };
  }
})();
