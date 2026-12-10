/* La tienda de extensiones (18), lo que comparten la computadora y el celular: los estados de la maqueta,
   instalar (con la descarga, el reinicio y la falla), desinstalar, borrar los datos, pedírsela al
   administrador y contestar los pedidos. Cada dispositivo pone su lista y su ficha (store.js) y llama
   XS.start({ paint, paintCard }). Se carga después de extensions-data.js y antes del marco. */
(function () {
  "use strict";
  var C = window.FB_EXT_STORE, FB;
  var q0 = new URLSearchParams(location.search);
  var S = {
    sel: q0.get("sel") || "ai-readers",
    catalog: q0.get("catalog") || "ok",          // ok | down (R1.3)
    fail: q0.get("fail") || "ok",                // ok | fail (R3.6)
    busy: q0.get("busy") || "some",              // some | none: lo que está en curso (R4.3)
    isSuper: q0.get("super") === "1",            // R4.6
    race: q0.get("race") === "1",                // R5.1
    myreq: q0.get("myreq") || "none",            // none | asked | declined (R12.1, R12.3)
    reqs: null,                                  // some | none (R12.2): lo guarda el marco (estado «Pedidos de extensiones sin contestar»)
    fresh: q0.get("fresh") || "one",             // one | none: «Nueva» los primeros 30 días
    work: null,                                  // { ids, phase: "down"|"inst", pct, failed }
    retried: false
  };
  var DEL_KEY = "fb-v15-ext-deleted";
  function deleted() { try { return JSON.parse(sessionStorage.getItem(DEL_KEY) || "[]"); } catch (e) { return []; } }
  function setDeleted(l) { try { sessionStorage.setItem(DEL_KEY, JSON.stringify(l)); } catch (e) { /* nada */ } }
  var REQ = null;   // se arma al empezar, con lo que guarda el marco
  var FRESH = { "ai-readers": 12 };   // días desde que salió en el catálogo
  var ui = {};

  function esc(s) { return FB.esc(s == null ? "" : s); }
  function inst(id) { return FB.ext.installed(id); }
  function canInstall(e) { return e.who === "me" || FB.can("installExtensions"); }   // R1.2, R11.1
  function isSeller() { return !FB.can("installExtensions"); }
  function hasData(e) { return !!e.data && deleted().indexOf(e.id) < 0; }
  function reqOf(id) { return REQ.filter(function (r) { return r.ext === id && !inst(id); })[0]; }
  function openReqs() { return FB.can("installExtensions") ? REQ.filter(function (r) { return !inst(r.ext); }) : []; }
  function paintCount() { FB.setCount("extension-store", openReqs().length); }
  function names(list) { return list.length === 1 ? list[0] : list.slice(0, -1).join(", ") + " y " + list[list.length - 1]; }
  function q(e) { return "«" + esc(e.name) + "»"; }
  function repaint() { ui.paint(); }

  /* ---------- Lo que se ve ---------- */
  function isNew(e) { return S.fresh !== "none" && FRESH[e.id] != null && FRESH[e.id] < 30; }
  function newPill(e) { return isNew(e) ? '<span class="pill action sm" title="Salió hace ' + FRESH[e.id] + ' días">Nueva</span>' : ""; }
  function statusPill(e) {
    if (inst(e.id)) return '<span class="pill success sm">' + FB.icon("circle-check", "icon-s") + (e.who === "me" ? "Instalada para vos" : "Instalada") + "</span>";
    if (S.work && S.work.ids.indexOf(e.id) >= 0) return '<span class="pill action sm">' + (S.work.phase === "down" ? "Descargando…" : "Instalando…") + "</span>";
    if (isSeller() && e.who === "all" && e.id === S.sel && S.myreq === "asked") return '<span class="pill pine sm">Pedida</span>';
    return "";
  }
  function rowHtml(e) {
    return '<button class="xs-row' + (e.id === S.sel ? " is-open" : "") + '" data-x="' + e.id + '"><span class="type-ico lg ' + (inst(e.id) ? "pine" : "") + '">' + FB.icon(e.icon, "icon") + '</span>' +
      '<span style="min-width:0"><span class="nm">' + esc(e.name) + '</span><span class="sh" style="display:block">' + esc(e.short) + '</span><span class="who">' + C.whoLabel(e) + " · Gratis</span></span>" +
      '<span class="st">' + newPill(e) + statusPill(e) + "</span></button>";
  }
  function summaryLine() {
    var n = C.LIST.filter(function (e) { return inst(e.id); }).length;
    return '<span class="quiet">' + n + " de " + C.LIST.length + ' instaladas</span><button class="help-q" data-help="Las extensiones le suman pantallas y funciones al núcleo, que anda solo. «Para vos» la instala cualquiera, solo para sí; «Para toda la ferretería», quien tiene «Instalar extensiones», y los demás se la piden al administrador. Se bajan del catálogo de Ferrebress, firmadas, y son las de esta versión. Lo instalado en pruebas no pasa a producción." data-help-title="Extensiones" aria-label="Qué son">?</button>';
  }
  function catalogNotice() {
    return S.catalog === "down" ? '<div class="notice urgent">' + FB.icon("cloud-off", "icon") + '<span class="grow">La tienda de Ferrebress no contesta; lo instalado sigue andando</span><button class="help-q" data-help="Mientras no conteste no se puede instalar. Desinstalar, sí. Se vuelve a probar sola." data-help-title="El catálogo" aria-label="Qué pasa">?</button></div>' : "";
  }
  function reqsHtml() {
    var list = openReqs(); if (!list.length) return "";
    return '<div class="card xs-reqs"><div class="group-head">Pedidos · ' + list.length + "</div>" + list.map(function (r) {
      var e = C.BY[r.ext], who = r.people.map(function (p) { return p[0]; }), whys = r.people.filter(function (p) { return p[2]; });
      return '<div class="xs-req" data-req="' + r.ext + '"><span class="type-ico">' + FB.icon(e.icon, "icon-s") + '</span><div style="min-width:0"><div class="nm">' + esc(e.name) + '</div><div class="why">' + esc(names(who)) + " · " + r.people[r.people.length - 1][1] + "</div>" +
        (whys.length ? '<div class="why quieter">«' + esc(whys[0][2]) + "»</div>" : "") + '</div><div class="acts"><button class="btn sm btn-dark" data-a="req-install"' + (S.catalog === "down" ? " disabled" : "") + '>Instalar</button><button class="btn sm btn-plain" data-a="req-no">Ahora no</button></div></div>';
    }).join("") + "</div>";
  }
  function listHtml() { return C.LIST.filter(isNew).concat(C.LIST.filter(function (e) { return !isNew(e); })).map(rowHtml).join(""); }   // las nuevas, arriba

  function shotHtml(e, cap, big) {
    var rows = big ? 6 : 3, r = "";
    for (var i = 0; i < rows; i++) r += '<span class="row"><i></i>' + (i === 0 ? "<b></b>" : "") + "</span>";
    return '<span class="mini" aria-hidden="true"><span class="side"><i></i><i></i><i></i><i></i></span><span class="main"><span class="bar"></span>' + r + "</span></span>";
  }
  function addsHtml(e) {
    var li = [];
    e.screens.forEach(function (t) { li.push(["app-window", t, "Pantalla"]); });
    e.perms.forEach(function (t) { li.push(["key-round", "«" + t + "»", "Permiso"]); });
    e.settings.forEach(function (t) { li.push(["sliders-horizontal", t, "Ajuste"]); });
    return '<ul class="xs-adds">' + li.map(function (l) { return "<li>" + FB.icon(l[0], "icon-s") + "<span>" + esc(l[1]) + "<small>" + l[2] + "</small></span></li>"; }).join("") + "</ul>";
  }
  function needsHtml(e) {
    var li = e.needs.map(function (n) { return ["puzzle", "«" + C.BY[n].name + "»" + (inst(n) ? " · instalada" : "")]; });
    if (e.internet) li.push(["wifi", "Internet"]);
    if (e.needs.indexOf("ai") >= 0 || e.id === "connect-ai") li.push(["bot", e.id === "connect-ai" ? "Tu propia IA" : "La IA, con su clave"]);
    if (!li.length) return '<div class="quiet">Nada más que el núcleo</div>';
    return '<ul class="xs-adds">' + li.map(function (l) { return "<li>" + FB.icon(l[0], "icon-s") + "<span>" + esc(l[1]) + "</span></li>"; }).join("") + "</ul>";
  }
  /* La acción principal y sus avisos (R2.2, R3, R4, R12) */
  function actionHtml(e) {
    var w = S.work, mine = w && w.ids.indexOf(e.id) >= 0;
    if (mine && !w.failed) {
      var tot = w.ids.reduce(function (a, id) { return a + parseFloat(C.BY[id].size.replace(",", ".")); }, 0);
      var now = Math.round(tot * w.pct * 10) / 10;
      return '<div class="xs-progress" aria-live="polite"><div class="l"><span>' + (w.phase === "down" ? "Descargando…" : w.phase === "restart" ? "Reiniciando el servidor…" : "Instalando…") + '</span><span class="num">' +
        (w.phase === "down" ? String(now).replace(".", ",") + " de " + String(Math.round(tot * 10) / 10).replace(".", ",") + " MB" : "") + '</span></div><div class="meter"><b style="transform:scaleX(' + (w.phase === "down" ? w.pct : 1) + ')"></b></div></div>';
    }
    if (mine && w.failed) return '<div class="notice error">' + FB.icon("circle-x", "icon") + '<span class="grow">No se pudo instalar ' + q(e) + '</span><button class="help-q" data-help="Quedó todo como estaba, sin nada a medias. Puede ser la conexión o el catálogo de Ferrebress." data-help-title="No se pudo" aria-label="Qué pasó">?</button></div><button class="btn btn-primary lg" data-a="install" data-key="I">' + FB.icon("rotate-cw", "icon-s") + "Probar de nuevo</button>";
    if (inst(e.id)) {
      if (!canInstall(e)) return '<div class="quiet">' + FB.icon("circle-check", "icon-s") + " Instalada</div>";   // R11.2: el Vendedor la ve instalada, sin botón
      var by = C.neededBy(e, inst);
      if (by.length) return '<div class="notice info">' + FB.icon("link", "icon") + '<span class="grow">La necesita ' + by.map(q).join(" y ") + ": desinstalá esa primero.</span></div>" +
        '<button class="btn" data-a="open" data-x="' + by[0].id + '">Ver ' + q(by[0]) + "</button>";
      if (e.busy && S.busy === "some") return '<div class="notice urgent">' + FB.icon("hourglass", "icon") + '<span class="grow">No se puede desinstalar: ' + esc(e.busy) + "</span></div>";
      return '<button class="btn btn-danger lg" data-a="uninstall" data-key="D"' + (FB.offline() ? " disabled" : "") + ">" + FB.icon("trash-2", "icon-s") + "Desinstalar" + (e.who === "me" ? " para vos" : "") + "</button>";
    }
    if (!canInstall(e)) {   // R12: pedírsela al administrador
      if (S.myreq === "asked") return '<div class="row"><span class="pill pine">' + FB.icon("send", "icon-s") + 'Pedida</span><span class="quiet">Hoy 11:20 · te avisa cuando conteste</span></div>';
      var no = S.myreq === "declined" ? '<div class="notice">' + FB.icon("circle-slash", "icon") + '<span class="grow">El administrador dijo que no por ahora</span></div>' : "";
      return no + '<div class="xs-ask"><input class="input" id="xs-why" maxlength="120" placeholder="Para qué (si querés)" aria-label="Para qué la querés" autocomplete="off">' +
        '<button class="btn btn-primary lg" data-a="ask" data-key="P">' + FB.icon("send", "icon-s") + (S.myreq === "declined" ? "Pedirla de nuevo" : "Pedírsela al administrador") + "</button></div>";
    }
    var miss = C.missing(e, inst), down = S.catalog === "down";
    return (miss.length ? '<div class="notice info">' + FB.icon("puzzle", "icon") + '<span class="grow">Necesita ' + miss.map(q).join(" y ") + ", que no está instalada.</span></div>" : "") +
      '<button class="btn btn-primary lg" data-a="install" data-key="I"' + (down || FB.offline() ? " disabled" : "") + ">" + FB.icon("download", "icon-s") + (miss.length ? "Instalar las " + (miss.length + 1) : "Instalar") + (e.who === "me" ? " para vos" : "") + "</button>";
  }
  function cardHtml(e) {
    return '<div class="xs-head"><span class="type-ico ' + (inst(e.id) ? "pine" : "") + '">' + FB.icon(e.icon, "icon") + '</span><div style="min-width:0"><h2>' + esc(e.name) + '</h2><div class="pills"><span class="pill sm">Gratis</span><span class="pill sm outline">' + C.whoLabel(e) + '</span><span class="pill sm outline">' + e.size + "</span>" + newPill(e) + statusPill(e) + "</div></div></div>" +
      '<div class="xs-act">' + actionHtml(e) + "</div>" +
      '<p class="xs-long">' + esc(e.long) + "</p>" +
      '<div class="xs-sec"><div class="group-head">Qué agrega</div>' + addsHtml(e) + "</div>" +
      '<div class="xs-sec"><div class="group-head">Qué necesita</div>' + needsHtml(e) + "</div>" +
      (e.shots.length ? '<div class="xs-sec"><div class="group-head">Capturas</div><div class="xs-shots">' + e.shots.map(function (c, i) { return '<button class="xs-shot" data-a="shot" data-i="' + i + '">' + shotHtml(e, c) + '<span class="cap">' + esc(c) + "</span></button>"; }).join("") + "</div></div>" : "");
  }
  function footHtml(e) {
    if (inst(e.id) || !hasData(e) || (S.work && S.work.ids.indexOf(e.id) >= 0)) return "";
    return '<span class="grow quiet">' + FB.icon("archive", "icon-s") + " Sus datos se guardan: " + esc(e.data) + "</span>" +
      (S.isSuper && canInstall(e) ? '<button class="btn btn-plain sm" data-a="delete" data-key="B" style="color:var(--error-text)">' + FB.icon("trash-2", "icon-s") + "Borrar sus datos</button>" : "");
  }

  /* ---------- Instalar (R3) ---------- */
  function install(e) {
    if (S.catalog === "down" || FB.offline()) return;
    var list = [e].concat(C.missing(e, inst));
    if (S.race) {   // R5.1: otra persona la instaló antes
      FB.ext.save(FB.ext.list().concat(list.map(function (x) { return x.id; })));
      S.race = false; repaint(); FB.toast("Héctor Medina ya la instaló recién", { icon: "users" }); return;
    }
    var restart = list.some(function (x) { return x.server; });
    if (!restart || (S.work && S.work.failed)) { run(list, restart); return; }
    var d = FB.dialog({ size: "sm", icon: "refresh-cw", title: "¿Instalar " + (list.length > 1 ? "las " + list.length : q(e)) + "?", subtitle: "Se reinicia el servidor unos segundos; lo que se está haciendo no se pierde",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-ok>Instalar</button>' });
    FB.$("[data-ok]", d.el).addEventListener("click", function () { d.close("ok"); run(list, true); });
  }
  function run(list, restart) {
    var ids = list.map(function (x) { return x.id; });
    S.work = { ids: ids, phase: "down", pct: 0 }; repaint();
    var t = setInterval(function () {
      S.work.pct = Math.min(1, S.work.pct + 0.17); ui.paintCard();
      if (S.work.pct < 1) return;
      clearInterval(t);
      S.work.phase = "inst"; repaint();
      setTimeout(function () {
        if (S.fail === "fail" && !S.retried) { S.retried = true; S.work.failed = true; repaint(); return; }
        if (restart) { S.work.phase = "restart"; ui.paintCard(); FB.reconnecting(2400); }
        setTimeout(function () {
          FB.ext.save(FB.ext.list().concat(ids)); S.work = null;
          REQ = REQ.filter(function (r) { return ids.indexOf(r.ext) < 0; }); if (!REQ.length) FB.ext.setReqs("none");   // R12.3: deja sus pedidos contestados
          paintCount(); repaint();
          FB.toast("Instalaste " + names(list.map(q)), { ok: true });
        }, restart ? 2600 : 200);
      }, 1100);
    }, 260);
  }
  /* ---------- Desinstalar (R4.1) ---------- */
  function uninstall(e) {
    var gone = e.screens.map(function (t) { return t; }).concat(e.perms.map(function (t) { return "El permiso «" + t + "»"; })).concat(e.settings.map(function (t) { return "El ajuste: " + t; }));
    var d = FB.dialog({ size: "sm", icon: "trash-2", tone: "error", title: "¿Desinstalar " + q(e) + "?", subtitle: e.who === "me" ? "Solo para vos" : "Para toda la ferretería",
      body: '<div style="display:grid;gap:12px"><div class="group-head">Deja de verse</div><ul class="xs-gone">' + gone.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul>" +
        (e.data ? '<div class="notice success">' + FB.icon("archive", "icon") + '<span class="grow">Sus datos se guardan: ' + esc(e.data) + ". Vuelven si la instalás de nuevo.</span></div>" : "") +
        (e.id === "connect-ai" ? '<div class="notice urgent">' + FB.icon("unplug", "icon") + '<span class="grow">Se cortan las 3 conexiones de IA</span></div>' : "") +
        (e.server ? '<div class="quiet">' + FB.icon("refresh-cw", "icon-s") + " Se reinicia el servidor unos segundos; lo que se está haciendo no se pierde.</div>" : "") + "</div>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger strong" data-ok data-key="D">Desinstalar</button>' });
    FB.$("[data-ok]", d.el).addEventListener("click", function () {
      var b = this;
      if (S.race) { d.close("ok"); FB.ext.save(FB.ext.list().filter(function (x) { return x !== e.id; })); S.race = false; repaint(); FB.toast("Héctor Medina ya la desinstaló recién", { icon: "users" }); return; }
      FB.busy(b, 900, "", function () {
        d.close("ok"); if (e.server) FB.reconnecting(2400);
        FB.ext.save(FB.ext.list().filter(function (x) { return x !== e.id; })); repaint();
        FB.toast("Desinstalaste " + q(e), { ok: true });
      });
    });
  }
  /* ---------- Borrar los datos (R4.6) ---------- */
  function del(e) {
    var d = FB.dialog({ size: "sm", icon: "trash-2", tone: "error", title: "¿Borrar los datos de " + q(e) + "?", subtitle: "Se borran: " + esc(e.data),
      body: '<div style="display:grid;gap:10px"><div class="notice error">' + FB.icon("triangle-alert", "icon") + '<span class="grow">No se recupera</span></div><div class="quiet">' + FB.icon("history", "icon-s") + " Quién hizo qué se conserva.</div></div>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger strong" data-ok>Borrar sus datos</button>' });
    FB.$("[data-ok]", d.el).addEventListener("click", function () { d.close("ok"); setDeleted(deleted().concat([e.id])); repaint(); FB.toast("Borraste los datos de " + q(e), { ok: true }); });
  }
  /* ---------- Pedidos (R12) ---------- */
  function ask() { S.myreq = "asked"; repaint(); FB.toast("Se la pediste al administrador", { ok: true }); }
  function reqNo(id) {
    var r = REQ.filter(function (x) { return x.ext === id; })[0]; REQ = REQ.filter(function (x) { return x !== r; });
    if (!REQ.length) FB.ext.setReqs("none");
    paintCount(); repaint(); FB.toast("Ahora no: les avisa a " + esc(names(r.people.map(function (p) { return p[0]; }))), { icon: "circle-slash" });
  }
  function shot(e, i) {
    FB.dialog({ size: "lg", icon: e.icon, title: esc(e.shots[i]), subtitle: esc(e.name), body: '<div class="xs-shot xs-shot-big">' + shotHtml(e, e.shots[i], true) + "</div>" });
  }

  function onClick(ev) {
    var t = ev.target.closest("[data-a]"); if (!t || t.disabled || t.closest(".mock-states")) return false;
    var e = C.BY[S.sel], a = t.dataset.a;
    if (a === "install") install(e);
    else if (a === "uninstall") uninstall(e);
    else if (a === "delete") del(e);
    else if (a === "ask") ask();
    else if (a === "open") ui.select(t.dataset.x);
    else if (a === "shot") shot(e, +t.dataset.i);
    else if (a === "req-install") { var id = t.closest("[data-req]").dataset.req; ui.select(id); install(C.BY[id]); }
    else if (a === "req-no") reqNo(t.closest("[data-req]").dataset.req);
    else return false;
    return true;
  }
  function states() {
    function rl(k, v) { var u = new URL(location.href); u.searchParams.set(k, v); location.href = u.toString(); }
    FB.addState({ id: "xs-sel", label: "La ficha abierta", value: S.sel, options: C.LIST.map(function (e) { return [e.id, e.name]; }), onChange: function (v) { rl("sel", v); } });
    FB.addState({ id: "xs-fresh", label: "Extensión nueva (30 días)", value: S.fresh, options: [["one", "«Lectores generados por IA», hace 12 días"], ["none", "Ninguna"]], onChange: function (v) { rl("fresh", v); } });
    FB.addState({ id: "xs-catalog", label: "El catálogo de Ferrebress", value: S.catalog, options: [["ok", "Contesta"], ["down", "No contesta"]], onChange: function (v) { rl("catalog", v); } });
    FB.addState({ id: "xs-fail", label: "Al instalar", value: S.fail, options: [["ok", "Sale bien"], ["fail", "Falla (y anda al probar de nuevo)"]], onChange: function (v) { rl("fail", v); } });
    FB.addState({ id: "xs-busy", label: "Lo que está en curso", value: S.busy, options: [["some", "Un conteo abierto, un rol armado, una oferta y una lista en dólares"], ["none", "Nada"]], onChange: function (v) { rl("busy", v); } });
    FB.addState({ id: "xs-super", label: "Superadministrador", value: S.isSuper ? "1" : "0", options: [["0", "No"], ["1", "Sí: puede borrar los datos"]], onChange: function (v) { rl("super", v); } });
    FB.addState({ id: "xs-race", label: "Dos a la vez", value: S.race ? "1" : "0", options: [["0", "Nadie más"], ["1", "Héctor instala o desinstala antes"]], onChange: function (v) { rl("race", v); } });
    FB.addState({ id: "xs-myreq", label: "Tu pedido (Vendedor)", value: S.myreq, options: [["none", "Sin pedir"], ["asked", "Pedida"], ["declined", "El administrador dijo que no"]], onChange: function (v) { rl("myreq", v); } });
  }

  window.XS = {
    S: S, C: C, listHtml: listHtml, reqsHtml: reqsHtml, catalogNotice: catalogNotice, summaryLine: summaryLine, cardHtml: cardHtml, footHtml: footHtml, onClick: onClick,
    start: function (o) { FB = window.FB; ui = o; S.reqs = FB.ext.reqs(); REQ = S.reqs === "none" ? [] : C.REQUESTS.slice(); FB.ext.seen(); paintCount(); states(); }
  };
})();
