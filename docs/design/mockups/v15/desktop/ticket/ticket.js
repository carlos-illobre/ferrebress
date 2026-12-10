/* El aviso (12 · pantalla 3): todo lo de un aviso, los mensajes y los cambios de estado en orden;
   quien lo mandó escribe y reabre; quien atiende, además, cambia el estado, lo une a otro o lo separa
   y lo baja en un archivo. Si otro lo cambió mientras tanto, el cambio no se guarda (R6.8). */
(function () {
  "use strict";
  var FB, $, $$, esc, TK = window.TICKETS;
  var q0 = new URLSearchParams(location.search);
  // El aviso que arma «Pasar a aviso» desde «Errores sin aviso» (12 · R5.3): «Algo anda mal» de quien lo
  // armó, con el código y cuántas veces pasó
  var e0 = q0.get("n") === "128" && TK.unreported[+q0.get("err")];
  if (e0 && !TK.get(128)) {
    TK.all.unshift({ n: 128, type: "bug", by: "lucia", when: "Hoy 12:50", text: "El error " + e0.code + " pasó " + e0.times + (e0.times === 1 ? " vez" : " veces") + " en «" + e0.screen + "» sin que nadie lo avisara: la primera, " + e0.first + "; la última, " + e0.last + ". Si vuelve a pasar, se cuenta acá.",
      state: "new", screen: e0.screen, device: e0.entry ? "En la entrada, sin sesión" : "Varios dispositivos", version: e0.version, shot: false, photos: 0, mine: true, fromError: e0.code });
    TK.thread[128] = [["sent", "lucia", "Hoy 12:50"]];
  }
  var t = TK.get(q0.get("n") || 124) || TK.get(124);
  var race = q0.get("race") === "1";
  var fromAll = q0.get("from") === "all";
  // El título y la miga se fijan antes de que el marco arme la cabecera.
  document.body.dataset.title = "Aviso " + t.n;
  document.body.dataset.tab = fromAll ? "all-tickets" : "tickets";
  if (fromAll) { document.body.dataset.crumb = "Todos|all-tickets"; }
  var thread = (TK.thread[t.n] || [["sent", t.by, t.when]]).map(function (x) { return x.slice(); });
  var prevState = null;
  // Unido a otro: se ve cómo sigue el principal, su estado y los mensajes de quien atiende (R6.6).
  if (t.mergedInto) { var main = TK.get(t.mergedInto); (TK.thread[main.n] || []).forEach(function (x) { if (x[0] === "state" || (x[0] === "msg" && x[1] !== main.by)) { var y = x.slice(); y.push(null, "Del " + main.n); thread.push(y); } }); }

  function attender() { return FB.can("tickets"); }
  function author() { return TK.P[t.by] === FB.person().name; }
  function effState() { return t.mergedInto ? TK.get(t.mergedInto).state : t.state; }
  function statePill() {
    var s = TK.STATES[effState()];
    return '<span class="pill ' + s[1] + '">' + s[0] + (effState() === "done" ? " en la " + (t.doneIn || TK.VERSION) : "") + "</span>";
  }

  function leftHtml() {
    var tg = '<span class="tk-type ' + t.type + '">' + FB.icon(TK.typeIcon(t.type), "icon-s") + TK.typeName(t.type) + "</span>" + (t.blocks ? '<span class="blocks">' + FB.icon("hand", "icon-s") + "Me frena el trabajo</span>" : "") + statePill() +
      (t.mergedInto ? '<span class="pill">' + FB.icon("merge", "icon-s") + "Igual al " + t.mergedInto + "</span>" : "") + (t.merged ? '<span class="pill pine">' + FB.icon("git-merge", "icon-s") + t.merged + " unidos</span>" : "");
    var h = '<div class="card tkt-card"><div class="tkt-head"><span class="type-ico lg ' + (t.type === "bug" ? "red" : "pine") + '">' + FB.icon(TK.typeIcon(t.type), "icon") + '</span><div class="grow"><div class="t-section">Aviso ' + t.n + '</div><div class="tags tk">' + tg + "</div></div></div>" +
      '<p class="tkt-text">' + esc(t.text) + "</p>" +
      (effState() === "wont" && t.reason ? '<div class="notice error" style="margin-top:12px">' + FB.icon("circle-slash", "icon") + "<span><b>No se hace:</b> " + esc(t.reason) + "</span></div>" : "") +
      '<details class="disclosure tkt-facts"><summary>Datos<span class="sum-val">' + esc(TK.P[t.by]) + " · " + t.when + " · " + t.version + '</span></summary><div class="disclosure-body"><dl class="facts-grid"><div><dt>Lo mandó</dt><dd>' + esc(TK.P[t.by]) + "</dd></div><div><dt>Cuándo</dt><dd>" + t.when + "</dd></div><div><dt>Versión</dt><dd>" + t.version + "</dd></div>" +
      "<div><dt>Dispositivo</dt><dd title=\"" + esc(t.device) + "\">" + esc(t.device) + "</dd></div><div><dt>Desde la pantalla</dt><dd>" + esc(t.screen) + "</dd></div><div><dt>Número</dt><dd>" + t.n + " · producción</dd></div></dl></div></details></div>";
    // La captura, las fotos y los pasos
    var media = "";
    if (t.oldMedia) media = '<div class="gone">' + FB.icon("image-down", "icon") + "Ya no se guardan la captura ni las fotos: se borran solas a los 90 días.</div>";
    else if (t.shot || t.photos) {
      media = '<div class="media">' + (t.shot ? '<button data-act="zoom" data-what="shot" aria-label="Agrandar la captura"><div class="mock-shot"><div class="side"></div><div class="body"><b style="width:60%"></b><b class="tap" style="width:85%"></b><b style="width:70%"></b><b style="width:40%"></b></div><span class="pill tag">Tapada</span></div><span class="cap">La captura de «' + esc(t.screen) + "», ya tapada</span></button>" : "") +
        [1, 2, 3].slice(0, t.photos).map(function (i) { return '<button data-act="zoom" data-what="p' + i + '" aria-label="Agrandar la foto ' + i + '"><div class="photo p' + i + '">' + FB.icon("camera", "icon") + '</div><span class="cap">Foto ' + i + "</span></button>"; }).join("") + "</div>";
    }
    if (media) h += '<div class="card"><div class="panel-title" style="padding:0 0 10px">La captura y las fotos</div>' + media + "</div>";
    if (t.type === "bug" && !t.oldMedia) h += '<details class="card disclosure tkt-steps"><summary>Los últimos pasos</summary><div class="disclosure-body"><ol class="steps"><li>' + esc(t.screen) + ' · tocó «Buscar»</li><li>Escaneó un código de barras</li><li>Eligió el primer resultado</li><li>Tocó «Agregar»</li><li>Tocó «Avisar» en su menú</li></ol></div></details>';
    // Unido a otro, o con unidos
    if (t.mergedInto) {
      var m = TK.get(t.mergedInto), ms = (TK.thread[m.n] || []).filter(function (x) { return x[0] === "msg" && x[1] !== m.by; });
      h += '<div class="card linked"><div class="panel-title" style="padding:0">Está unido al ' + m.n + "</div><div class=\"t-detail\">Desde que se unió no tiene estado propio: muestra el del " + m.n + " y sus mensajes de quien atiende." + (attender() ? "" : " El texto y la captura del otro aviso no se ven.") + '</div><div style="display:flex;gap:8px;align-items:center">' + TK.STATES[m.state][0] + (attender() ? ' · <a class="link" href="../ticket/index.html?n=' + m.n + '">Abrir el ' + m.n + "</a>" : "") + "</div>" +
        (ms.length ? ms.map(function (x) { return '<div class="msg"><div class="who">' + esc(TK.P[x[1]]) + " · " + x[2] + '</div><div class="bubble">' + esc(x[3]) + "</div></div>"; }).join("") : '<div class="t-detail">Quien atiende todavía no escribió nada en el ' + m.n + ".</div>") + "</div>";
    }
    if (t.merged) {
      var kids = TK.all.filter(function (x) { return x.mergedInto === t.n; });
      h += '<div class="card linked"><div class="panel-title" style="padding:0">Tiene ' + kids.length + " avisos unidos</div>" + kids.map(function (k) { return '<div class="mini-row"><span class="tk-n">' + k.n + '</span><span class="grow">' + esc(TK.P[k.by]) + " · " + k.when + "</span>" + (attender() ? '<a class="link" href="../ticket/index.html?n=' + k.n + '">Abrir</a>' : "") + "</div>"; }).join("") + "</div>";
    }
    return h;
  }
  function threadItem(x, fresh) {
    var cls = fresh ? " enter" : "";
    if (x[0] === "sent") return '<div class="event">' + FB.icon("send", "icon-s") + esc(TK.P[x[1]]) + " lo mandó · " + x[2] + "</div>";
    if (x[0] === "state") return '<div class="event' + cls + '">' + FB.icon("circle-dot", "icon-s") + (x[5] ? x[5] + ": " : "") + esc(TK.P[x[1]]) + " lo pasó a «" + esc(x[3]) + "» · " + x[2] + "</div>";
    if (x[0] === "merge") return '<div class="event' + cls + '">' + FB.icon("git-merge", "icon-s") + esc(x[3]) + " · " + x[2] + "</div>";
    var me = TK.P[x[1]] === FB.person().name;
    return '<div class="msg' + (me ? " mine" : "") + cls + '"><div class="who">' + esc(me ? "Vos" : TK.P[x[1]]) + " · " + x[2] + (x[5] ? " · en el " + x[5].slice(4) : "") + (x[4] ? ' · <span style="color:var(--action-text)">nuevo</span>' : "") + '</div><div class="bubble">' + esc(x[3]) + "</div></div>";
  }
  function rightHtml() {
    var canWrite = author() || attender();
    return '<div class="r-head">' + FB.icon("messages-square", "icon") + '<span class="t-row">Mensajes y cambios</span><span class="grow"></span><span class="t-detail">' + thread.filter(function (x) { return x[0] === "msg"; }).length + " mensajes</span></div>" +
      '<div class="thread">' + thread.map(function (x) { return threadItem(x); }).join("") + "</div>" +
      (t.mergedInto ? '<div class="composer"><div class="t-detail">' + FB.icon("info", "icon-s") + " Está unido al " + t.mergedInto + ": lo nuevo se escribe ahí.</div></div>" :
        canWrite ? '<div class="composer"><textarea class="textarea" id="tk-msg" maxlength="2000" placeholder="Escribí un mensaje para ' + (author() ? "quien atiende" : "quien lo mandó") + '"></textarea><div class="err"></div><div class="row"><span class="grow"><button class="help-q" data-help="Un mensaje mandado no se cambia ni se borra.{{ Ctrl + Enter lo manda.}}" data-help-title="Mensajes" aria-label="Cómo se manda">?</button></span><button class="btn btn-primary sm" data-act="send">' + FB.icon("send-horizontal", "icon-s") + "Mandar</button></div></div>" : "");
  }
  function actionsHtml() {
    var a = "", st = effState();
    // 1.5: a la vista, «Cambiar el estado» (y «Reabrir»); «Igual al…», «Separar», «Bajar» y «Escribir», en el «…»
    if (attender() && !t.mergedInto) a += '<button class="btn btn-dark" data-act="state" data-key="E">' + FB.icon("circle-dot", "icon-s") + "Cambiar el estado</button>";
    if (attender()) a += t.mergedInto ? '<button hidden data-dots-item data-act="split">Separar</button>' : '<button hidden data-dots-item data-act="merge">Igual al…</button>';
    if ((st === "done" || st === "wont") && !t.mergedInto && (author() || attender())) a += '<button class="btn btn-soft" data-act="reopen" data-key="A">' + FB.icon("rotate-ccw", "icon-s") + "Reabrir</button>";
    if (attender()) a += '<button hidden data-dots-item data-act="download">Bajar el aviso</button>';
    if (!(t.mergedInto || !(author() || attender()))) a += '<button hidden data-dots-item data-act="write">Escribir un mensaje</button>';
    return a;
  }
  function render() {
    $(".tkt").innerHTML = '<div class="left">' + leftHtml() + '</div><aside class="right">' + rightHtml() + "</aside>";
    var acts = $(".tkt-actions"); if (acts) { acts.innerHTML = actionsHtml(); if (FB.refreshDots) FB.refreshDots(); }
    var th = $(".tkt .thread"); th.scrollTop = th.scrollHeight;
  }
  function addThread(x) {
    thread.push(x);
    var th = $(".tkt .thread"); th.insertAdjacentHTML("beforeend", threadItem(x, true)); th.scrollTop = th.scrollHeight;
  }
  function now() { return "Hoy 11:" + (47 + thread.length % 10); }
  function me() { var n = FB.person().name; for (var k in TK.P) if (TK.P[k] === n) return k; return "lucia"; }
  function sendMsg() {
    var ta = $("#tk-msg"); if (!ta) return;
    var v = ta.value.trim();
    if (!v) { ta.classList.add("is-invalid"); $(".composer .err").innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Escribí algo antes de mandar</span>"; ta.focus(); return; }
    ta.classList.remove("is-invalid"); $(".composer .err").innerHTML = "";
    ta.value = ""; addThread(["msg", me(), now(), v]);
    FB.toast("Mandaste el mensaje", { ok: true });
  }
  function stateDialog() {
    var opts = [["seen", "Visto", "Lo leíste y todavía no se decidió"], ["plan", "En el plan", "Se va a hacer"], ["done", "Resuelto", "Ya está hecho: pide en qué versión"], ["wont", "No se hace", "No se va a hacer: pide el motivo"]];
    var d = FB.dialog({ title: "Cambiar el estado del " + t.n, subtitle: "Ahora está «" + TK.STATES[t.state][0] + "». A «Nuevo» no se vuelve.", icon: "circle-dot",
      body: '<div class="state-pick">' + opts.map(function (o, i) { return '<label><input type="radio" name="st" value="' + o[0] + '"' + (o[0] === t.state ? " disabled" : "") + (o[0] === (t.state === "plan" ? "done" : "plan") ? " checked" : "") + "><span><b>" + o[1] + "</b>" + (o[0] === t.state ? " · el de ahora" : "") + "</span><small>" + o[2] + " · tecla " + (i + 1) + "</small></label>"; }).join("") + "</div>" +
        '<div class="field st-version" hidden><label for="st-v">En qué versión</label><input class="input" id="st-v" value="' + TK.VERSION + '" style="max-width:160px"><span class="t-detail">Ya está puesta la que está en uso; se puede escribir otra.</span></div>' +
        '<div class="field st-reason" hidden><label for="st-r">El motivo</label><textarea class="textarea" id="st-r" placeholder="Por qué no se va a hacer: lo lee quien lo mandó"></textarea><div class="err"></div></div>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-act="ok">Cambiar el estado</button>', focus: "input[name=st]:checked" });
    function sync() { var v = ($("input[name=st]:checked", d.el) || {}).value; $(".st-version", d.el).hidden = v !== "done"; $(".st-reason", d.el).hidden = v !== "wont"; }
    $$("input[name=st]", d.el).forEach(function (r) { r.addEventListener("change", sync); }); sync();
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.type === "radio") { e.preventDefault(); $('[data-act="ok"]', d.el).click(); return; } if (/^[1-4]$/.test(e.key) && !/INPUT|TEXTAREA/.test(e.target.tagName) || (/^[1-4]$/.test(e.key) && e.target.type === "radio")) { var r = $$("input[name=st]", d.el)[+e.key - 1]; if (r && !r.disabled) { r.checked = true; r.focus(); sync(); e.preventDefault(); } } });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var v = ($("input[name=st]:checked", d.el) || {}).value; if (!v) return;
      if (v === "wont" && !$("#st-r", d.el).value.trim()) { $("#st-r", d.el).classList.add("is-invalid"); $(".st-reason .err", d.el).innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Falta el motivo: es obligatorio</span>"; $("#st-r", d.el).focus(); return; }
      if (v === "done" && !$("#st-v", d.el).value.trim()) { $("#st-v", d.el).classList.add("is-invalid"); return; }
      var btn = this;
      FB.busy(btn, 700, "Guardando…", function () {
        d.close();
        if (race) {
          race = false; prevState = t.state; t.state = "done"; t.doneIn = "1.9.2"; render();
          addThread(["state", "marcos", "Hoy 11:46", "Resuelto en la 1.9.2"]);
          FB.dialog({ title: "Marcos Paz lo cambió mientras tanto", subtitle: "Tu cambio no se guardó", icon: "triangle-alert", tone: "error", size: "sm", body: "<p>Mientras lo mirabas, Marcos Paz lo pasó a <b>«Resuelto» en la 1.9.2</b>. Fijate si sigue haciendo falta tu cambio y decidí de nuevo.</p>", foot: '<span class="spacer"></span><button class="btn btn-primary" data-close>Entendido</button>' });
          return;
        }
        var was = t.state; t.state = v;
        if (v === "done") t.doneIn = $("#st-v", d.el).value.trim();
        if (v === "wont") t.reason = $("#st-r", d.el).value.trim();
        render();
        addThread(["state", me(), now(), TK.STATES[v][0] + (v === "done" ? " en la " + t.doneIn : v === "wont" ? ": " + t.reason : "")]);
        FB.toast("El " + t.n + " quedó «" + TK.STATES[v][0] + "». " + esc(TK.P[t.by]) + " lo ve la próxima vez que entre", { ok: true });
        void was;
      });
    });
  }
  function reopenDialog() {
    var mustWrite = !attender() || author();
    var d = FB.dialog({ title: "Reabrir el " + t.n, subtitle: "Vuelve a «Visto». " + (effState() === "done" ? "La versión" : "El motivo") + " que tenía queda en los mensajes.", icon: "rotate-ccw",
      body: '<div class="field"><label for="ro-m">Por qué lo reabrís' + (mustWrite ? "" : ' <span class="optional">si querés</span>') + '</label><textarea class="textarea" id="ro-m" placeholder="Por ejemplo: con la versión nueva me sigue pasando con las mechas de 8 mm"></textarea><div class="err"></div></div>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-act="ok">Reabrir</button>', focus: "#ro-m" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var v = $("#ro-m", d.el).value.trim();
      if (mustWrite && !v) { $("#ro-m", d.el).classList.add("is-invalid"); $(".err", d.el).innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Contá por qué lo reabrís: es obligatorio para quien lo mandó</span>"; return; }
      d.close(); t.state = "seen"; render();
      addThread(["state", me(), now(), "Visto (reabierto)"]); if (v) addThread(["msg", me(), now(), v]);
      FB.toast("Reabriste el " + t.n + ": quedó «Visto»", { ok: true });
    });
  }
  function mergeDialog() {
    var d = FB.dialog({ title: "Igual al…", subtitle: "El " + t.n + " queda unido a otro y muestra su estado. Se puede separar después.", icon: "merge",
      body: '<label class="search"><i class="icon" data-icon="search"></i><input id="mg-q" placeholder="El número del otro aviso, o una palabra de su texto" autocomplete="off"></label><div class="err"></div><div class="merge-res"></div>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button>', focus: "#mg-q" });
    FB.decorate(d.el);
    function draw() {
      var q = $("#mg-q", d.el).value.trim().toLowerCase(), err = "";
      var res = TK.all.filter(function (x) { return x.n !== t.n && x.mergedInto !== t.n && (!q || String(x.n) === q || x.text.toLowerCase().indexOf(q) >= 0); }).slice(0, 6);
      if (q === String(t.n)) err = "No se puede unir un aviso a sí mismo";
      $(".err", d.el).innerHTML = err ? '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + err + "</span>" : "";
      $(".merge-res", d.el).innerHTML = res.length ? res.map(function (x) { var p = x.mergedInto ? TK.get(x.mergedInto) : x; return '<button data-to="' + p.n + '" data-from="' + x.n + '"><span class="tk-n">' + x.n + '</span><span class="ellipsis">' + esc(x.text) + (x.mergedInto ? '<span class="t-detail" style="display:block">Está unido al ' + p.n + ": se une al " + p.n + "</span>" : "") + '</span><span class="pill ' + TK.STATES[p.state][1] + '">' + TK.STATES[p.state][0] + "</span></button>"; }).join("") : '<div class="t-detail" style="padding:8px">Ningún aviso con «' + esc(q) + "»</div>";
    }
    $("#mg-q", d.el).addEventListener("input", draw); draw();
    $("#mg-q", d.el).addEventListener("keydown", function (e) { if (e.key === "Enter") { var b = $(".merge-res button", d.el); if (b) b.click(); } });
    $(".merge-res", d.el).addEventListener("click", function (e) {
      var b = e.target.closest("[data-to]"); if (!b) return;
      prevState = t.state; t.mergedInto = +b.dataset.to; d.close(); render();
      addThread(["merge", me(), now(), "Lo unió al " + t.mergedInto]);
      FB.toast("El " + t.n + " quedó igual al " + t.mergedInto + ". " + esc(TK.P[t.by]) + " ve cómo sigue el " + t.mergedInto, { undo: split });
    });
  }
  function split() {
    var into = t.mergedInto; t.mergedInto = null; if (prevState) t.state = prevState; render();
    addThread(["merge", me(), now(), "Lo separó del " + into + ": vuelve a «" + TK.STATES[t.state][0] + "»"]);
  }
  function zoom(what) {
    var body = what === "shot" ? '<div class="shot-big"><div class="sb-row"><span>Producto</span><b>Martillo carpintero 27 mm</b></div>' +'<div class="sb-row"><span>Precio</span><b class="num">$ 18.500</b></div>' +'<div class="sb-row"><span>Costo</span><i></i></div><div class="sb-row"><span>Margen</span><i></i></div>' +'<div class="sb-row"><span>Proveedor</span><i></i></div><div class="sb-row"><span>Cliente</span><i></i></div>' +'<div class="sb-row"><span>CUIT</span><i></i></div><div class="sb-row"><span>Saldo</span><i></i></div></div>' +'<p class="t-detail" style="margin:10px 0 0">Se tapan los datos personales y todo lo que pide un permiso, aunque quien avisa lo vea.</p>' : '<div class="photo big-photo ' + what + '">' + FB.icon("camera", "icon") + "</div>";
    FB.dialog({ title: what === "shot" ? "La captura" : "Foto " + what.slice(1), subtitle: "Aviso " + t.n + " · " + esc(t.screen), size: "lg", body: body });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc;
    TK.tabCounts(FB);
    if (!author() && !attender()) { FB.noPermission($(".tkt"), { screen: "ver el aviso " + t.n, permission: "Atender mejoras y errores", purpose: "cada persona ve solo los avisos que mandó" }); $(".tkt").style.display = "block"; var ac = $(".tkt-actions"); if (ac) ac.innerHTML = ""; return; }
    render();
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      var a = b.dataset.act;
      if (a === "send") sendMsg();
      if (a === "write") { var ta = $("#tk-msg"); if (ta) ta.focus(); }
      if (a === "state") stateDialog();
      if (a === "reopen") reopenDialog();
      if (a === "merge") mergeDialog();
      if (a === "split") { split(); FB.toast("Separaste el " + t.n, { icon: "split" }); }
      if (a === "zoom") zoom(b.dataset.what);
      if (a === "download") {
        FB.busy(b, 900, "Armando el archivo…", function () {
          var moved = t.state !== "done" && t.state !== "wont" && t.state !== "plan" && !t.mergedInto;
          if (moved) { t.state = "plan"; render(); addThread(["state", me(), now(), "En el plan (lo bajó)"]); }
          FB.toast("Bajaste el aviso " + t.n + (t.oldMedia ? ", sin captura ni fotos: ya se habían borrado" : "") + (moved ? ". Quedó «En el plan»" : ""), { icon: "download" });
        });
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.target.id === "tk-msg" && e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sendMsg(); return; }
      if (e.key === "Escape" && !FB.top()) {
        if (e.target.id === "tk-msg") { e.target.blur(); return; }
        location.href = fromAll ? "../all-tickets/index.html" : "../tickets/index.html";
      }
    });
    function reload(k, v) { var u = new URL(location.href); u.searchParams.set(k, v); location.href = u.toString(); }
    FB.addState({ id: "n", label: "Qué aviso", value: String(t.n), options: [["124", "124 · tuyo, en el plan, con mensajes"], ["119", "119 · tuyo, resuelto"], ["110", "110 · tuyo, no se hace"], ["116", "116 · tuyo, igual al 98"], ["103", "103 · ya sin captura ni fotos"], ["121", "121 · de Tomás, con dos unidos"], ["127", "127 · de Tomás, nuevo, frena"]], onChange: function (v) { reload("n", v); } });
    FB.addState({ id: "race", label: "Dos a la vez", value: race ? "1" : "0", options: [["0", "Nadie más lo toca"], ["1", "Marcos lo resuelve antes que vos"]], onChange: function (v) { reload("race", v); } });
  });
})();
