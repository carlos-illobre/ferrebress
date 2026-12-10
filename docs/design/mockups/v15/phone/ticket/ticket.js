/* El aviso en el celular (12 · pantalla 3): arriba lo del aviso (tipo, estado, texto, datos, captura,
   fotos y pasos); abajo los mensajes y los cambios, en orden; el lugar para escribir va en la barra de
   abajo. «Cambiar el estado» y «Reabrir» se ven en la tarjeta; «Igual al…», «Separar» y «Bajar» van en
   el «…». Si otro lo cambió mientras tanto, el cambio no se guarda (R6.8). Los mismos avisos que
   ../../desktop/ticket/. ?n=<número>&from=all; ?race=1. ?n=128&code=…&times=…&scr=…&v=… es el aviso que
   arma «Pasar a aviso» desde «Errores sin aviso» (R5.3). */
(function () {
  "use strict";
  var FB, $, $$, esc, TK = window.TICKETS;
  var q0 = new URLSearchParams(location.search);
  var race = q0.get("race") === "1";
  var fromAll = q0.get("from") === "all";
  if (q0.get("code") && !TK.get(q0.get("n"))) {
    var tm = +q0.get("times") || 1;
    TK.all.unshift({ n: +q0.get("n") || 128, type: "bug", by: "lucia", when: "Hoy, recién", text: "Error " + q0.get("code") + " en «" + (q0.get("scr") || "—") + "»: pasó " + tm + (tm === 1 ? " vez" : " veces") + " y nadie lo avisó. Pasado desde «Errores sin aviso».",
      state: "new", screen: q0.get("scr") || "—", device: "—", version: q0.get("v") || TK.VERSION, shot: false, photos: 0, fromError: { code: q0.get("code"), times: tm } });
    TK.thread[+q0.get("n") || 128] = [["sent", "lucia", "Hoy, recién"]];
  }
  var t = TK.get(q0.get("n") || 124) || TK.get(124);
  document.body.dataset.title = "Aviso " + t.n;
  document.body.dataset.tab = fromAll ? "all-tickets" : "tickets";
  document.body.dataset.back = fromAll ? "Todos|all-tickets" : "Mis avisos|tickets";
  var thread = (TK.thread[t.n] || [["sent", t.by, t.when]]).map(function (x) { return x.slice(); });
  var prevState = null;
  if (t.mergedInto) { var mm = TK.get(t.mergedInto); (TK.thread[mm.n] || []).forEach(function (x) { if (x[0] === "state" || (x[0] === "msg" && x[1] !== mm.by)) { var y = x.slice(); y.push(null, "Del " + mm.n); thread.push(y); } }); }

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Más acciones del aviso"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div data-composer></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="tkt"></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function attender() { return FB.can("tickets"); }
  function author() { return TK.P[t.by] === FB.person().name; }
  function effState() { return t.mergedInto ? TK.get(t.mergedInto).state : t.state; }
  function statePill() { var s = TK.STATES[effState()]; return '<span class="pill ' + s[1] + '">' + s[0] + (effState() === "done" ? " en la " + (t.doneIn || TK.VERSION) : "") + "</span>"; }

  function cardHtml() {
    var st = effState();
    var h = '<div class="card tkt-card"><div class="tkt-head"><span class="type-ico ' + (t.type === "bug" ? "red" : "pine") + '">' + FB.icon(TK.typeIcon(t.type), "icon") + '</span><div><div class="t-section">Aviso ' + t.n + '</div><div class="tkt-tags"><span class="tk-type ' + t.type + '">' + TK.typeName(t.type) + "</span>" + (t.blocks ? '<span class="blocks">' + FB.icon("hand", "icon-s") + "Me frena el trabajo</span>" : "") + "</div></div></div>" +
      '<div class="tkt-tags">' + statePill() + (t.mergedInto ? '<span class="pill">' + FB.icon("merge", "icon-s") + "Igual al " + t.mergedInto + "</span>" : "") + (t.merged ? '<span class="pill pine">' + FB.icon("git-merge", "icon-s") + t.merged + " unidos</span>" : "") + "</div>" +
      '<p class="tkt-text">' + esc(t.text) + "</p>" +
      (st === "wont" && t.reason ? '<div class="notice error">' + FB.icon("circle-slash", "icon-s") + '<span class="grow"><b>No se hace:</b> ' + esc(t.reason) + "</span></div>" : "") +
      (t.fromError ? '<div class="notice">' + FB.icon("info", "icon-s") + '<span class="grow">Armado de un error sin aviso: <span class="ue-code">' + esc(t.fromError.code) + "</span>, " + t.fromError.times + " veces. Si vuelve a pasar, se cuenta acá.</span></div>" : "") +
      '<details class="disclosure tkt-facts"><summary>Datos<span class="quieter" style="margin-left:6px">' + esc(TK.P[t.by]) + " · " + t.when + '</span></summary><div class="disclosure-body"><dl class="tk-facts"><div><dt>Lo mandó</dt><dd>' + esc(TK.P[t.by]) + "</dd></div><div><dt>Cuándo</dt><dd>" + t.when + "</dd></div><div><dt>Versión</dt><dd>" + t.version + "</dd></div><div><dt>Desde</dt><dd>" + esc(t.screen) + '</dd></div><div style="grid-column:1/-1"><dt>Dispositivo</dt><dd>' + esc(t.device) + "</dd></div></dl></div></details>";
    var acts = "";
    if (attender() && !t.mergedInto) acts += '<button class="btn" data-act="state">' + FB.icon("circle-dot", "icon-s") + "Cambiar el estado</button>";
    if ((st === "done" || st === "wont") && !t.mergedInto && (author() || attender())) acts += '<button class="btn" data-act="reopen">' + FB.icon("rotate-ccw", "icon-s") + "Reabrir</button>";
    if (acts) h += '<div class="foot-row" style="display:flex;gap:8px">' + acts.replace(/class="btn"/g, 'class="btn" style="flex:1"') + "</div>";
    h += "</div>";
    if (t.oldMedia) h += '<div class="gone">' + FB.icon("image-down", "icon") + "Ya no se guardan la captura ni las fotos.</div>";
    else if (t.shot || t.photos) h += '<div class="section-title">La captura y las fotos</div><div class="media">' + (t.shot ? '<button data-zoom="shot" aria-label="Agrandar la captura"><div class="mock-shot"><div class="side"></div><div class="body"><b style="width:60%"></b><b class="tap" style="width:85%"></b><b style="width:70%"></b><b style="width:40%"></b></div><span class="pill sm tag">Tapada</span></div><span class="cap">La captura de «' + esc(t.screen) + "»</span></button>" : "") +
      [1, 2, 3].slice(0, t.photos).map(function (i) { return '<button data-zoom="p' + i + '" aria-label="Agrandar la foto ' + i + '"><div class="photo p' + i + '">' + FB.icon("camera", "icon-l") + '</div><span class="cap">Foto ' + i + "</span></button>"; }).join("") + "</div>";
    if (t.type === "bug" && !t.oldMedia && !t.fromError) h += '<details class="card disclosure tkt-steps" style="padding:10px 12px;margin-top:12px"><summary>Los últimos pasos</summary><div class="disclosure-body"><ol class="last-steps"><li>' + esc(t.screen) + ' · tocó «Buscar»</li><li>Escaneó un código de barras</li><li>Eligió el primer resultado</li><li>Tocó «Agregar»</li><li>Tocó «Avisar» en Más</li></ol></div></details>';
    if (t.mergedInto) {
      var m = TK.get(t.mergedInto);
      h += '<div class="card linked" style="margin-top:12px"><b>Está unido al ' + m.n + '</b><span class="t-detail">No tiene estado propio: muestra el del ' + m.n + " y sus mensajes de quien atiende." + (attender() ? "" : " El texto y la captura del otro no se ven.") + "</span>" + (attender() ? '<button class="link-btn" data-open="' + m.n + '">Abrir el ' + m.n + FB.icon("chevron-right", "icon-s") + "</button>" : "") + "</div>";
    }
    if (t.merged) {
      var kids = TK.all.filter(function (x) { return x.mergedInto === t.n; });
      h += '<div class="card linked" style="margin-top:12px"><b>Tiene ' + kids.length + " avisos unidos</b>" + kids.map(function (k) { return '<div class="mini-row"><span class="tk-n" style="font-weight:800">' + k.n + '</span><span class="grow t-detail">' + esc(TK.P[k.by]) + " · " + k.when + "</span>" + (attender() ? '<button class="link-btn" data-open="' + k.n + '">Abrir</button>' : "") + "</div>"; }).join("") + "</div>";
    }
    return h;
  }
  function threadItem(x, fresh) {
    var cls = fresh ? " enter" : "";
    if (x[0] === "sent") return '<div class="event">' + FB.icon("send", "icon-s") + "<span>" + esc(TK.P[x[1]]) + " lo mandó · " + x[2] + "</span></div>";
    if (x[0] === "state") return '<div class="event' + cls + '">' + FB.icon("circle-dot", "icon-s") + "<span>" + (x[5] ? x[5] + ": " : "") + esc(TK.P[x[1]]) + " lo pasó a «" + esc(x[3]) + "» · " + x[2] + "</span></div>";
    if (x[0] === "merge") return '<div class="event' + cls + '">' + FB.icon("git-merge", "icon-s") + "<span>" + esc(x[3]) + " · " + x[2] + "</span></div>";
    var mine = TK.P[x[1]] === FB.person().name;
    return '<div class="msg' + (mine ? " mine" : "") + cls + '"><div class="who">' + esc(mine ? "Vos" : TK.P[x[1]]) + " · " + x[2] + (x[5] ? " · en el " + x[5].slice(4) : "") + (x[4] ? ' · <span style="color:var(--action-text)">nuevo</span>' : "") + '</div><div class="bubble">' + esc(x[3]) + "</div></div>";
  }
  function render() {
    var n = thread.filter(function (x) { return x[0] === "msg"; }).length;
    // 12 · R6.5: en el celular la conversación queda guardada debajo de lo del aviso y se abre con «Cómo sigue»
    var was = $(".tkt-follow"), isOpen = was ? was.open : false;
    $(".tkt").innerHTML = cardHtml() + '<details class="card disclosure tkt-follow" style="padding:10px 12px;margin-top:12px"' + (isOpen ? " open" : "") + '><summary>Cómo sigue<span class="sum-val quieter" style="margin-left:6px">' + n + (n === 1 ? " mensaje" : " mensajes") + '</span></summary><div class="disclosure-body"><div class="thread">' + thread.map(function (x) { return threadItem(x); }).join("") + "</div></div></details>";
    FB.decorate($(".tkt"));
    renderComposer();
  }
  function renderComposer() {
    var c = $("[data-composer]"); if (!c) return;
    var canWrite = author() || attender();
    if (t.mergedInto) c.innerHTML = '<div class="notice inline">' + FB.icon("info", "icon-s") + '<span class="grow">Está unido al ' + t.mergedInto + ": lo nuevo se escribe ahí.</span></div>";
    else if (!canWrite) c.innerHTML = "";
    else c.innerHTML = '<div class="composer"><label class="sr-only" for="tk-msg">Mensaje</label><textarea class="textarea" id="tk-msg" rows="1" maxlength="2000" placeholder="Mensaje para ' + (author() ? "quien atiende" : "quien lo mandó") + '"></textarea><button class="help-q" data-help="Un mensaje mandado no se cambia ni se borra." data-help-title="Mensajes" aria-label="Cómo se manda">?</button><button class="btn btn-primary" data-act="send" aria-label="Mandar">' + FB.icon("send-horizontal", "icon") + '</button></div><div class="err"></div>';
    FB.decorate(c);
    var ta = $("#tk-msg"); if (ta) ta.addEventListener("input", function () { ta.style.height = "auto"; ta.style.height = Math.min(120, ta.scrollHeight + 2) + "px"; });
  }
  function addThread(x) {
    thread.push(x);
    var f = $(".tkt-follow"); if (f) { f.open = true; var n = thread.filter(function (y) { return y[0] === "msg"; }).length; $(".sum-val", f).textContent = n + (n === 1 ? " mensaje" : " mensajes"); }
    var th = $(".tkt .thread"); th.insertAdjacentHTML("beforeend", threadItem(x, true)); FB.decorate(th);
    var last = th.lastElementChild; if (last) last.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function now() { return "Hoy 11:" + (47 + thread.length % 10); }
  function me() { var n = FB.person().name; for (var k in TK.P) if (TK.P[k] === n) return k; return "lucia"; }
  function sendMsg() {
    var ta = $("#tk-msg"); if (!ta) return;
    var v = ta.value.trim(), err = $("[data-composer] .err");
    if (!v) { ta.classList.add("is-invalid"); err.innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Escribí algo antes de mandar</span>"; FB.decorate(err); return; }
    ta.classList.remove("is-invalid"); err.innerHTML = ""; ta.value = ""; ta.style.height = ""; ta.blur();
    addThread(["msg", me(), now(), v]);
    FB.toast("Mandaste el mensaje", { ok: true });
  }
  function stateSheet() {
    var opts = [["seen", "Visto", "Lo leíste y no se decidió"], ["plan", "En el plan", "Se va a hacer"], ["done", "Resuelto", "Pide en qué versión"], ["wont", "No se hace", "Pide el motivo"]];
    var d = FB.sheet({ title: "Cambiar el estado del " + t.n, subtitle: "Ahora: «" + TK.STATES[t.state][0] + "». A «Nuevo» no se vuelve.", icon: "circle-dot", size: "tall",
      body: '<div class="state-pick">' + opts.map(function (o) { return '<label><input type="radio" name="st" value="' + o[0] + '"' + (o[0] === t.state ? " disabled" : "") + (o[0] === (t.state === "plan" ? "done" : "plan") ? " checked" : "") + "><span><b>" + o[1] + "</b>" + (o[0] === t.state ? " · el de ahora" : "") + "</span><small>" + o[2] + "</small></label>"; }).join("") + "</div>" +
        '<div class="field st-version" hidden style="margin-top:14px"><label for="st-v">En qué versión</label><input class="input" id="st-v" value="' + TK.VERSION + '" inputmode="decimal"><span class="help">Ya está la que está en uso.</span></div>' +
        '<div class="field st-reason" hidden style="margin-top:14px"><label for="st-r">El motivo</label><textarea class="textarea" id="st-r" rows="3" placeholder="Lo lee quien lo mandó"></textarea><div class="err"></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Cambiar el estado</button>' });
    function sync() { var v = ($("input[name=st]:checked", d.el) || {}).value; $(".st-version", d.el).hidden = v !== "done"; $(".st-reason", d.el).hidden = v !== "wont"; }
    $$("input[name=st]", d.el).forEach(function (r) { r.addEventListener("change", sync); }); sync();
    $('[data-a="ok"]', d.el).addEventListener("click", function () {
      var v = ($("input[name=st]:checked", d.el) || {}).value; if (!v) return;
      if (v === "wont" && !$("#st-r", d.el).value.trim()) { $("#st-r", d.el).classList.add("is-invalid"); $(".st-reason .err", d.el).innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Falta el motivo: es obligatorio</span>"; FB.decorate(d.el); return; }
      if (v === "done" && !$("#st-v", d.el).value.trim()) { $("#st-v", d.el).classList.add("is-invalid"); return; }
      FB.busy(this, 700, "Guardando…", function () {
        d.close("ok");
        if (race) {
          race = false; t.state = "done"; t.doneIn = "1.9.2"; render();
          addThread(["state", "marcos", "Hoy 11:46", "Resuelto en la 1.9.2"]);
          FB.sheet({ title: "Marcos Paz lo cambió mientras tanto", subtitle: "Tu cambio no se guardó", icon: "triangle-alert", tone: "error", body: '<p class="t-body" style="margin:0">Lo pasó a <b>«Resuelto» en la 1.9.2</b>. Fijate si sigue haciendo falta tu cambio y decidí de nuevo.</p>', foot: '<button class="btn btn-primary" data-close>Entendido</button>' });
          return;
        }
        t.state = v;
        if (v === "done") t.doneIn = $("#st-v", d.el).value.trim();
        if (v === "wont") t.reason = $("#st-r", d.el).value.trim();
        render();
        addThread(["state", me(), now(), TK.STATES[v][0] + (v === "done" ? " en la " + t.doneIn : v === "wont" ? ": " + t.reason : "")]);
        FB.toast("El " + t.n + " quedó «" + TK.STATES[v][0] + "»", { ok: true });
      });
    });
  }
  function reopenSheet() {
    var mustWrite = !attender() || author();
    var d = FB.sheet({ title: "Reabrir el " + t.n, subtitle: "Vuelve a «Visto». " + (effState() === "done" ? "La versión" : "El motivo") + " queda en los mensajes.", icon: "rotate-ccw",
      body: '<div class="field"><label for="ro-m">Por qué lo reabrís' + (mustWrite ? "" : ' <span class="optional">si querés</span>') + '</label><textarea class="textarea" id="ro-m" rows="3" placeholder="Por ejemplo: me sigue pasando con las mechas de 8 mm"></textarea><div class="err"></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Reabrir</button>' });
    $('[data-a="ok"]', d.el).addEventListener("click", function () {
      var v = $("#ro-m", d.el).value.trim();
      if (mustWrite && !v) { $("#ro-m", d.el).classList.add("is-invalid"); $(".err", d.el).innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Contá por qué: es obligatorio para quien lo mandó</span>"; FB.decorate(d.el); return; }
      d.close("ok"); t.state = "seen"; render();
      addThread(["state", me(), now(), "Visto (reabierto)"]); if (v) addThread(["msg", me(), now(), v]);
      FB.toast("Reabriste el " + t.n + ": quedó «Visto»", { ok: true });
    });
  }
  function mergeSheet() {
    var d = FB.sheet({ title: "Igual al…", subtitle: "El " + t.n + " queda unido a otro y muestra su estado. Se puede separar.", icon: "merge", size: "full",
      body: '<label class="search" for="mg-q">' + FB.icon("search", "icon") + '<input id="mg-q" inputmode="search" placeholder="Número o una palabra del texto" autocomplete="off"></label><div class="err" style="margin-top:6px"></div><div class="list merge-res" style="margin-top:8px"></div>' });
    function draw() {
      var q = $("#mg-q", d.el).value.trim().toLowerCase(), err = "";
      var res = TK.all.filter(function (x) { return x.n !== t.n && x.mergedInto !== t.n && (!q || String(x.n) === q || x.text.toLowerCase().indexOf(q) >= 0); }).slice(0, 6);
      if (q === String(t.n)) err = "No se puede unir un aviso a sí mismo";
      $(".err", d.el).innerHTML = err ? '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + err + "</span>" : "";
      $(".merge-res", d.el).innerHTML = res.length ? res.map(function (x) { var p = x.mergedInto ? TK.get(x.mergedInto) : x; return '<button class="item tk-row" data-to="' + p.n + '"><div class="main"><div class="top"><span class="tk-n">' + x.n + '</span><span class="pill sm ' + TK.STATES[p.state][1] + '">' + TK.STATES[p.state][0] + '</span></div><div class="text">' + esc(x.text) + "</div>" + (x.mergedInto ? '<div class="extra">Está unido al ' + p.n + ": se une al " + p.n + "</div>" : "") + "</div></button>"; }).join("") : '<div class="t-detail" style="padding:12px">Ningún aviso con «' + esc(q) + "»</div>";
      FB.decorate(d.el);
    }
    $("#mg-q", d.el).addEventListener("input", draw); draw();
    $(".merge-res", d.el).addEventListener("click", function (e) {
      var b = e.target.closest("[data-to]"); if (!b) return;
      prevState = t.state; t.mergedInto = +b.dataset.to; d.close("ok"); render();
      addThread(["merge", me(), now(), "Lo unió al " + t.mergedInto]);
      FB.toast("El " + t.n + " quedó igual al " + t.mergedInto, { undo: split });
    });
  }
  function split() {
    var into = t.mergedInto; t.mergedInto = null; if (prevState) t.state = prevState; render();
    addThread(["merge", me(), now(), "Lo separó del " + into + ": vuelve a «" + TK.STATES[t.state][0] + "»"]);
  }
  function zoom(what) {
    var body = what === "shot" ? '<div class="shot-big"><div class="sb-row"><span>Producto</span><b>Martillo carpintero 27 mm</b></div>' +'<div class="sb-row"><span>Precio</span><b class="num">$ 18.500</b></div>' +'<div class="sb-row"><span>Costo</span><i></i></div><div class="sb-row"><span>Margen</span><i></i></div>' +'<div class="sb-row"><span>Proveedor</span><i></i></div><div class="sb-row"><span>Cliente</span><i></i></div>' +'<div class="sb-row"><span>CUIT</span><i></i></div><div class="sb-row"><span>Saldo</span><i></i></div></div>' +'<p class="t-detail" style="margin:10px 0 0">Se tapan los datos personales y todo lo que pide un permiso, aunque quien avisa lo vea.</p>' : '<div class="photo ' + what + '">' + FB.icon("camera", "icon-xl") + "</div>";
    FB.sheet({ title: what === "shot" ? "La captura" : "Foto " + what.slice(1), subtitle: "Aviso " + t.n + " · " + esc(t.screen), body: body });
  }
  function download() {
    FB.toast("Armando el archivo…", { icon: "download", ms: 900 });
    setTimeout(function () {
      var moved = t.state !== "done" && t.state !== "wont" && t.state !== "plan" && !t.mergedInto;
      if (moved) { t.state = "plan"; render(); addThread(["state", me(), now(), "En el plan (lo bajó)"]); }
      FB.toast("Bajaste el aviso " + t.n + (t.oldMedia ? ", sin captura ni fotos" : "") + (moved ? ". Quedó «En el plan»" : ""), { icon: "download" });
    }, 900);
  }
  function screenMenu() {
    var st = effState(), at = attender();
    FB.menu({ title: "Aviso " + t.n, items: [
      at && !t.mergedInto ? { icon: "circle-dot", label: "Cambiar el estado", onClick: stateSheet } : null,
      (st === "done" || st === "wont") && !t.mergedInto && (author() || at) ? { icon: "rotate-ccw", label: "Reabrir", onClick: reopenSheet } : null,
      at ? (t.mergedInto ? { icon: "split", label: "Separar del " + t.mergedInto, onClick: function () { split(); FB.toast("Separaste el " + t.n, { icon: "split" }); } } : { icon: "merge", label: "Igual al…", sub: "Unirlo a otro aviso", onClick: mergeSheet }) : null,
      at ? { icon: "download", label: "Bajarlo en un archivo", sub: t.state === "new" || t.state === "seen" ? "Queda «En el plan»" : "", onClick: download } : null,
      !at ? { icon: "lock", label: "Lo demás es de quien tiene «Atender mejoras y errores»", disabled: true } : null
    ] });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc;
    if (!author() && !attender()) { FB.noPermission($(".tkt"), { screen: "ver el aviso " + t.n, permission: "Atender mejoras y errores", purpose: "cada persona ve solo los avisos que mandó" }); var hb = $('[data-act="screen-more"]'); if (hb) hb.remove(); return; }
    render();
    document.addEventListener("click", function (e) {
      if (e.target.closest(".mock-states")) return;
      var z = e.target.closest("[data-zoom]"); if (z) { zoom(z.dataset.zoom); return; }
      var o = e.target.closest("[data-open]"); if (o) { FB.go("ticket", "push", "n=" + o.dataset.open + (fromAll ? "&from=all" : "")); return; }
      var b = e.target.closest("[data-act]"); if (!b) return;
      switch (b.dataset.act) {
        case "screen-more": screenMenu(); break;
        case "send": sendMsg(); break;
        case "state": stateSheet(); break;
        case "reopen": reopenSheet(); break;
      }
    });
    function reload(k, v) { var u = new URL(location.href); u.searchParams.set(k, v); location.href = u.toString(); }
    FB.addState({ id: "n", label: "Qué aviso", value: String(t.n), options: [["124", "124 · tuyo, en el plan, con mensajes"], ["119", "119 · tuyo, resuelto"], ["110", "110 · tuyo, no se hace"], ["116", "116 · tuyo, igual al 98"], ["103", "103 · ya sin captura ni fotos"], ["121", "121 · de Tomás, con dos unidos"], ["127", "127 · de Tomás, nuevo, frena"]], onChange: function (v) { var u = new URL(location.href); u.search = "?n=" + v + (fromAll ? "&from=all" : ""); location.href = u.toString(); } });
    FB.addState({ id: "race", label: "Dos a la vez", value: race ? "1" : "0", options: [["0", "Nadie más lo toca"], ["1", "Marcos lo resuelve antes que vos"]], onChange: function (v) { reload("race", v); } });
  });
})();
