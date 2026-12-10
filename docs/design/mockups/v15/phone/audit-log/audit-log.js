/* Quién hizo qué en el celular (05 · pantalla 1): Más → Usuarios → Quién hizo qué.
   El resumen con «Ver el día» al lado, los filtros en una fila (cada uno abre su hoja), la lista de a 10
   con las páginas abajo, y el detalle al tocar una acción. «Actualizar solo» arranca apagado (R4.6).
   «Ver el día» abre la cinta (../audit-tape/). Lo elegido se guarda al irse, para volver como estaba.
   Estados: ?log=normal|empty|nomatch. */
(function () {
  "use strict";
  var A = window.AUDIT, FB, $, $$;
  var PAGE = 10, KEY = "fb-ph-audit-log";
  var q0 = new URLSearchParams(location.search);
  var mode = q0.get("log") || "normal";
  var S = { by: "", to: "", period: "today", from: "-6", until: "0", type: "", only: "", ai: false, page: 1, auto: false, fresh: 0, all: mode === "empty" ? [] : A.all.slice() };
  if (mode === "nomatch") { S.by = "sofia"; }
  // Volver de la cinta: la lista como estaba (E42)
  try { var saved = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (saved && !q0.get("log")) { ["by", "to", "period", "from", "until", "type", "only", "ai", "page"].forEach(function (k) { S[k] = saved[k]; }); } sessionStorage.removeItem(KEY); } catch (e) { /* nada */ }

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  // 05 · R4.6: en el celular, «Actualizar solo» va en el «…» de la pantalla; R4.12: los KB, arriba de la lista y solo prendido
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-menu" aria-label="Más acciones"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="pager"><button class="btn btn-soft" data-act="prev" aria-label="Página anterior"><i class="icon-l" data-icon="chevron-left"></i></button><div class="mid"><b data-pg></b><span data-total></span></div><button class="btn btn-soft" data-act="next" aria-label="Página siguiente"><i class="icon-l" data-icon="chevron-right"></i></button></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div data-summary></div><div class="au-filters" data-filters></div><div class="au-kb" data-auto hidden><i class="icon-s" data-icon="refresh-cw"></i>Actualizar solo · <span class="kb num">0 KB/min</span></div><div class="new-banner"><button data-act="fresh"><i class="icon-s" data-icon="arrow-up"></i><span data-nb></span></button></div><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function esc(s) { return FB.esc(s == null ? "" : s); }
  function nameOf(id, was) { return id ? esc(A.nameOf(id, was)) : ""; }
  function isRejected(a) { return A.TYPES[a.type].group === "Rechazos"; }
  function isRemoved(a) { return a.tone === "red"; }

  /* ---------------- El período y los filtros (R4.5) ---------------- */
  function periodRange() {
    switch (S.period) {
      case "today": return [0, 0];
      case "yesterday": return [-1, -1];
      case "week": return [-1, 0];
      case "month": return [-7, 0];
      case "custom": return [+S.from, +S.until];
    }
    return [0, 0];
  }
  function includesToday() { return periodRange()[1] === 0; }
  function inPeriod(a) { var r = periodRange(); return a.off >= r[0] && a.off <= r[1]; }
  function matches(a) {
    if (!inPeriod(a)) return false;
    if (S.by && a.by !== S.by) return false;
    if (S.to && a.to !== S.to) return false;
    if (S.ai && !a.ai) return false;   // 05 · R7.4
    if (S.only === "rejected" && !isRejected(a)) return false;
    if (S.only === "removed" && !isRemoved(a)) return false;
    if (!S.only && S.type) {
      if (S.type.indexOf("g:") === 0) { if (A.TYPES[a.type].group !== S.type.slice(2)) return false; }
      else if (a.type !== S.type) return false;
    }
    return true;
  }
  function filtered() { return S.all.filter(matches).sort(function (x, y) { return (y.off - x.off) || (y.t - x.t) || (y.id > x.id ? 1 : -1); }); }
  function anyFilter() { return !!(S.by || S.to || S.type || S.only || S.ai || S.period !== "today"); }
  var PERIODS = { today: "Hoy", yesterday: "Ayer", week: "Esta semana", month: "Este mes", custom: "Elegir" };
  function periodLabel() {
    if (S.period !== "custom") return PERIODS[S.period];
    var a = A.dayInfo(+S.from), b = A.dayInfo(+S.until);
    return S.from === S.until ? a.label : a.d + "/" + a.m + " a " + b.d + "/" + b.m;
  }
  function personLabel(id) { var p = A.PEOPLE[id]; return p ? p.name + (p.off ? " (de baja)" : p.deleted ? " (borrada)" : "") : id; }

  /* ---------------- Pintar ---------------- */
  // 05 · R7.3: lo que hizo una IA conectada, de la persona, marcado «vía IA» con el nombre de la IA
  function viaAi(a) { return a.ai ? '<span class="pill sm pine via-ai">' + FB.icon("sparkles", "icon-s") + "vía IA · " + esc(a.ai) + "</span>" : ""; }
  function rowHtml(a, isNew) {
    var t = A.TYPES[a.type], d = A.dayInfo(a.off);
    var to = a.to ? "a " + nameOf(a.to, a.toWas) : "";
    return '<button class="item act ' + (a.tone || "") + (isNew ? " is-new" : "") + '" data-id="' + a.id + '"><span class="type-ico" aria-label="' + esc(t.name) + '">' + FB.icon(t.icon, "icon-s") + "</span>" +
      '<div class="main"><div class="what">' + esc(a.text) + "</div>" +
      '<div class="meta"><span class="hm num">' + FB.time(a.hm) + "</span>" + (a.off ? "<span>" + (a.off === -1 ? "ayer" : d.d + "/" + d.m) + "</span>" : "") + "<span>· " + nameOf(a.by, a.byWas) + (to ? " " + to : "") + "</span>" +
      FB.icon(a.dev.kind === "Celular" ? "smartphone" : "monitor", "icon-s") + viaAi(a) + (a.offline ? '<span class="pill urgent">' + FB.icon("cloud-off", "icon-s") + "</span>" : "") + "</div></div></button>";
  }
  function renderList(opts) {
    opts = opts || {};
    var list = filtered(), total = list.length, pages = Math.max(1, Math.ceil(total / PAGE));
    if (S.page > pages) S.page = pages;
    var slice = list.slice((S.page - 1) * PAGE, S.page * PAGE), box = $("[data-list]");
    if (!S.all.length) box.innerHTML = '<div class="card"><div class="empty"><div class="badge">' + FB.icon("history", "icon-xl") + '</div><div class="t-section">Todavía no hay nada anotado</div></div></div>';
    else if (!total) box.innerHTML = '<div class="card"><div class="empty"><div class="badge">' + FB.icon("list-filter", "icon-xl") + '</div><div class="t-section">Nada con estos filtros</div><button class="btn" data-act="clear">' + FB.icon("filter-x", "icon-s") + "Sacar los filtros</button></div></div>";
    else box.innerHTML = '<div class="au-count"><b class="num">' + FB.thousands(total) + "</b> " + (total === 1 ? "acción" : "acciones") + '</div><div class="list">' + slice.map(function (a) { return rowHtml(a, opts.fresh && opts.fresh.indexOf(a.id) >= 0); }).join("") + "</div>";
    FB.decorate(box);
    $("[data-pg]").textContent = "Página " + S.page + " de " + pages;
    $("[data-total]").textContent = FB.thousands(total) + " " + (total === 1 ? "acción" : "acciones");
    $('[data-act="prev"]').disabled = S.page <= 1;
    $('[data-act="next"]').disabled = S.page >= pages;
    $(".ph-actionbar").hidden = !S.all.length;
    renderSummary(); renderFilters(); paintAuto();
    if (!opts.keep) $(".ph-scroll").scrollTop = 0;
  }
  function renderSummary() {
    var inP = S.all.filter(inPeriod);
    var rej = inP.filter(isRejected).length, rem = inP.filter(isRemoved).length;
    var label = { today: "de hoy", yesterday: "de ayer", week: "de esta semana", month: "de este mes", custom: "del período" }[S.period];
    $("[data-summary]").innerHTML = '<div class="au-sum-head"><span class="ttl">Resumen ' + label + '</span><button class="btn sm btn-dark" data-act="tape"' + (S.all.length ? "" : " disabled") + ">" + FB.icon("circle-play", "icon-s") + "Ver el día</button></div>" +
      '<div class="au-stats">' +
      '<button class="stat' + (!S.only ? "" : "") + '" data-act="total"><span class="label">Acciones</span><span class="value num">' + FB.thousands(inP.length) + "</span></button>" +
      '<button class="stat amber' + (S.only === "rejected" ? " is-selected" : "") + '" data-act="rejected" aria-pressed="' + (S.only === "rejected") + '"><span class="label">Rechazos</span><span class="value num">' + rej + "</span></button>" +
      '<button class="stat red' + (S.only === "removed" ? " is-selected" : "") + '" data-act="removed" aria-pressed="' + (S.only === "removed") + '"><span class="label">Borró o sacó</span><span class="value num">' + rem + "</span></button></div>";
    FB.decorate($("[data-summary]"));
  }
  function chip(act, on, label) { return '<button class="chip' + (on ? " is-selected" : "") + '" data-act="' + act + '">' + label + FB.icon("chevron-down", "icon-s") + "</button>"; }
  function renderFilters() {
    var typeLabel = S.only === "rejected" ? "Solo rechazos" : S.only === "removed" ? "Solo lo que borró o sacó" : S.type ? (S.type.indexOf("g:") === 0 ? "Todo «" + S.type.slice(2) + "»" : A.TYPES[S.type].name) : "Tipo";
    $("[data-filters]").innerHTML = chip("f-date", S.period !== "today", periodLabel()) +
      chip("f-by", !!S.by, S.by ? "Por " + esc(A.PEOPLE[S.by].name.split(" ")[0]) : "Hecho por") +
      chip("f-to", !!S.to, S.to ? "A " + esc(A.PEOPLE[S.to].name.split(" ")[0]) : "Hecho a") +
      chip("f-type", !!(S.type || S.only), esc(typeLabel)) +
      (FB.ext.installed("connect-ai") ? '<button class="chip' + (S.ai ? " is-selected" : "") + '" data-act="f-ai" aria-pressed="' + S.ai + '">' + FB.icon("sparkles", "icon-s") + " Vía IA</button>" : "") +
      (anyFilter() ? '<button class="chip" data-act="clear">' + FB.icon("filter-x", "icon-s") + " Sacar los filtros</button>" : "");
    FB.decorate($("[data-filters]"));
  }

  /* ---------------- El detalle: todo lo que se guardó (R4.7) ---------------- */
  function detail(id) {
    var a = S.all.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    var t = A.TYPES[a.type], d = A.dayInfo(a.off);
    var facts = "<dt>Cuándo</dt><dd>" + (a.off === 0 ? "Hoy" : a.off === -1 ? "Ayer" : d.d + "/" + d.m) + ", " + FB.time(a.hm) + "</dd>" +
      "<dt>Quién</dt><dd>" + nameOf(a.by, a.byWas) + (A.PEOPLE[a.by] && A.PEOPLE[a.by].off ? " (de baja)" : "") + (a.ai ? " " + viaAi(a) : "") + "</dd>" +
      (a.to ? "<dt>A quién</dt><dd>" + nameOf(a.to, a.toWas) + "</dd>" : "") +
      (a.obj ? "<dt>A qué</dt><dd>" + esc(a.obj) + "</dd>" : "") +
      (a.email ? "<dt>Correo</dt><dd>" + esc(a.email) + "</dd>" : "") +
      (a.why ? "<dt>Por qué</dt><dd>" + esc(a.why) + "</dd>" : "");
    var off = a.offline ? '<div class="notice urgent">' + FB.icon("cloud-off", "icon") + '<div class="grow"><b>Sin conexión</b>' + (a.offline.unconfirmed ? " · hora no confirmada" : "") + "<div>Se hizo <b class=\"num\">" + a.offline.done + "</b> · llegó <b class=\"num\">" + a.offline.arrived + "</b></div></div></div>" : "";
    var changes = a.changes ? '<div class="sec"><div class="section-title" style="margin:0 4px">Qué cambió</div><div class="list chg">' + a.changes.map(function (c) {
      return '<div class="r"><span class="k">' + esc(c[0]) + '</span><span class="v">' + (c[1] !== "—" ? '<span class="was">' + esc(c[1]) + "</span>" + FB.icon("arrow-right", "icon-s") : "") + "<span>" + (c[2] === "—" ? "ya no está" : esc(c[2])) + "</span></span></div>";
    }).join("") + "</div></div>" : "";
    var personal = a.personal ? '<div class="notice info">' + FB.icon("lock", "icon") + '<div class="grow">Cambió ' + a.personal.map(function (p) { return "el " + p.toLowerCase(); }).join(" y ") + ". Sus valores no se guardan: son datos personales.</div></div>" : "";
    var body = '<div class="dp"><p class="what">' + esc(a.text) + "</p>" + off +
      '<div class="card" style="padding:14px 16px"><dl class="facts">' + facts + "</dl></div>" + changes + personal +
      '<div class="sec"><div class="section-title" style="margin:0 4px">Desde dónde</div><div class="card" style="padding:14px 16px"><dl class="facts"><dt>Dispositivo</dt><dd>' + a.dev.kind + (a.dev.name ? " · " + esc(a.dev.name) : " · sin nombre") + "</dd><dt>Navegador</dt><dd>" + esc(a.dev.browser) + '</dd><dt>Dirección</dt><dd class="num">' + a.dev.ip + "</dd></dl></div></div></div>";
    FB.sheet({ icon: t.icon, tone: a.tone === "red" ? "error" : a.tone === "amber" ? "urgent" : "", title: esc(t.name), subtitle: esc(t.group) + (a.tone === "red" ? " · borra o saca" : a.tone === "amber" ? (isRejected(a) ? " · rechazado" : " · sin confirmar") : ""), size: "tall", body: body });
  }

  /* ---------------- Las hojas de los filtros ---------------- */
  function changed() { S.page = 1; S.fresh = 0; $(".new-banner").classList.remove("is-in"); renderList(); }
  function pickSheet(title, icon, items, cur, onPick, extra) {
    var html = '<div class="menu-list pick-list">' + items.map(function (it) {
      if (it.head) return '<div class="section-title type-group">' + it.head + "</div>";
      return '<button class="menu-item' + (it.v === cur ? " is-on" : "") + '" data-v="' + it.v + '">' + (it.icon ? FB.icon(it.icon, "icon") : "") + '<span class="grow">' + it.label + (it.sub ? '<small class="' + (it.subCls || "") + '">' + it.sub + "</small>" : "") + "</span>" + (it.v === cur ? FB.icon("check", "icon") : "") + "</button>";
    }).join("") + "</div>";
    var s = FB.sheet({ title: title, icon: icon, size: items.length > 8 ? "tall" : "", body: (extra || "") + html });
    FB.$$("[data-v]", s.el).forEach(function (b) { b.addEventListener("click", function () { s.close("pick"); onPick(b.dataset.v); }); });
    return s;
  }
  function peopleItems(any) {
    return [{ v: "", label: any }].concat(Object.keys(A.PEOPLE).map(function (id) {
      var p = A.PEOPLE[id];
      return { v: id, label: esc(p.name), sub: p.off ? "De baja" : p.deleted ? "Borrada" : p.system ? "Vencimientos y cierres solos" : p.anon ? "Intentos sin sesión" : esc(p.role), subCls: p.off || p.deleted ? "off" : "" };
    }));
  }
  function dateSheet() {
    var days = [-6, -5, -4, -3, -2, -1, 0].map(function (o) { var d = A.dayInfo(o); return '<option value="' + o + '">' + d.label + " (" + d.d + "/" + d.m + ")</option>"; }).join("");
    var body = FB.h('<div class="stack-lg"><div class="chips" data-p>' + Object.keys(PERIODS).map(function (k) { return '<button class="chip' + (S.period === k ? " is-selected" : "") + '" data-period="' + k + '">' + PERIODS[k] + "</button>"; }).join("") + "</div>" +
      '<div class="stack" data-custom' + (S.period === "custom" ? "" : " hidden") + '><div class="field"><label for="f-from">Desde</label><select id="f-from" class="select">' + days + '</select></div><div class="field"><label for="f-until">Hasta</label><select id="f-until" class="select">' + days + "</select></div></div>" +
      '<p class="t-detail" style="margin:0">Los días son los del negocio.</p></div>');
    var s = FB.sheet({ title: "Fecha", icon: "calendar", body: body, foot: '<button class="btn btn-primary" data-close>Ver</button>' });
    var from = FB.$("#f-from", s.el), until = FB.$("#f-until", s.el);
    from.value = S.from; until.value = S.until;
    FB.$$("[data-period]", s.el).forEach(function (b) { b.addEventListener("click", function () {
      S.period = b.dataset.period; FB.$$("[data-period]", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); });
      FB.$("[data-custom]", s.el).hidden = S.period !== "custom";
      if (S.period === "custom") { S.from = from.value; S.until = until.value; }
      changed(); if (S.period !== "custom") setTimeout(function () { s.close("pick"); }, 160);
    }); });
    from.addEventListener("change", function () { S.from = from.value; if (+S.from > +until.value) { until.value = S.from; S.until = S.from; } changed(); });
    until.addEventListener("change", function () { S.until = until.value; if (+S.until < +from.value) { from.value = S.until; S.from = S.until; } changed(); });
  }
  function typeSheet() {
    var items = [{ v: "", label: "Todos los tipos" }];
    A.GROUPS.forEach(function (g) {
      var types = Object.keys(A.TYPES).filter(function (k) { return A.TYPES[k].group === g; });
      if (!types.length) return;
      items.push({ head: g });
      items.push({ v: "g:" + g, label: "Todo «" + g + "»" });
      types.forEach(function (k) { items.push({ v: k, label: esc(A.TYPES[k].name), icon: A.TYPES[k].icon }); });
    });
    pickSheet("Tipo", "list-filter", items, S.only ? "" : S.type, function (v) { S.type = v; S.only = ""; changed(); });
  }

  /* ---------------- «Actualizar solo» (R4.6, R4.12) ---------------- */
  var timer = null, kbTimer = null, lastPull = 0;
  function paintAuto() {
    var box = $("[data-auto]"); if (!box) return;
    box.hidden = !(S.auto && autoAllowed());
    schedule();
  }
  function autoAllowed() { return includesToday() && S.all.length; }
  function screenMenu() {
    var ok = autoAllowed();
    FB.menu({ title: "Quién hizo qué", items: [
      { icon: "refresh-cw", label: "Actualizar solo", sub: !ok ? "Solo cuando las fechas incluyen hoy" : S.auto ? "Prendido: lo nuevo entra solo" : "Apagado: gasta menos datos", disabled: !ok,
        end: '<span class="switch' + (S.auto ? " is-on" : "") + '" role="switch" aria-checked="' + S.auto + '"></span>', onClick: function () { toggleAuto(); } },
      { icon: "calendar", label: "Ver el día", sub: "La cinta, persona por persona", onClick: function () { var t = $('[data-act="tape"]'); if (t) t.click(); } }
    ] });
  }
  function toggleAuto() { S.auto = !S.auto; FB.vibrate(8); if (S.auto) { renderList({ keep: true }); FB.toast("Actualizar solo: lo nuevo entra solo", { icon: "refresh-cw" }); } else { paintAuto(); FB.toast("Apagaste «Actualizar solo»", { icon: "refresh-cw" }); } }
  function channelOpen() { return S.auto && includesToday() && !FB.offline() && !document.hidden; }
  function schedule() {
    clearInterval(timer); clearInterval(kbTimer);
    var kb = $(".au-kb .kb");
    if (!channelOpen()) { if (kb) kb.textContent = "0 KB/min"; return; }
    function paintKb() { if (kb) kb.textContent = (0.2 + Math.random() * 0.25).toFixed(1).replace(".", ",") + " KB/min"; }
    paintKb(); kbTimer = setInterval(paintKb, 4000);
    timer = setInterval(arrive, 8000);
  }
  function atTop() { return S.page === 1 && $(".ph-scroll").scrollTop < 120; }
  function arrive() {
    if (!channelOpen() || Date.now() - lastPull < 5000) return;
    var a = A.nextIncoming(); if (!a) { clearInterval(timer); return; }
    lastPull = Date.now(); S.all.push(a);
    if (!matches(a)) { renderSummary(); return; }
    if (atTop()) renderList({ fresh: [a.id], keep: true });
    else { S.fresh++; $("[data-nb]").textContent = S.fresh === 1 ? "1 nueva" : S.fresh + " nuevas"; $(".new-banner").classList.add("is-in"); renderSummary(); }
  }

  /* ---------------- Conectar ---------------- */
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    renderList();
    document.addEventListener("visibilitychange", function () { schedule(); });
    FB.on(function () { schedule(); });
    document.addEventListener("click", function (e) {
      if (e.target.closest(".layer-root, .mock-states")) return;
      var r = e.target.closest(".act[data-id]"); if (r) { detail(r.dataset.id); return; }
      var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      switch (b.dataset.act) {
        case "auto": toggleAuto(); break;
        case "screen-menu": screenMenu(); break;
        case "prev": if (S.page > 1) { S.page--; renderList(); } break;
        case "next": S.page++; renderList(); break;
        case "total": S.only = ""; S.type = ""; changed(); break;
        case "rejected": S.only = S.only === "rejected" ? "" : "rejected"; if (S.only) S.type = ""; changed(); break;
        case "removed": S.only = S.only === "removed" ? "" : "removed"; if (S.only) S.type = ""; changed(); break;
        case "f-ai": S.ai = !S.ai; changed(); break;
        case "clear": S.by = S.to = S.type = S.only = ""; S.ai = false; S.period = "today"; changed(); break;
        case "fresh": S.fresh = 0; $(".new-banner").classList.remove("is-in"); S.page = 1; renderList(); break;
        case "f-date": dateSheet(); break;
        case "f-by": pickSheet("Hecho por", "user-round", peopleItems("Cualquiera"), S.by, function (v) { S.by = v; changed(); }); break;
        case "f-to": pickSheet("Hecho a", "users", peopleItems("A cualquiera"), S.to, function (v) { S.to = v; changed(); }); break;
        case "f-type": typeSheet(); break;
        case "tape": {
          // E41: el día del resumen; con varios días, hoy
          var r2 = periodRange(), day = r2[0] === r2[1] ? r2[0] : 0;
          try { sessionStorage.setItem(KEY, JSON.stringify({ by: S.by, to: S.to, period: S.period, from: S.from, until: S.until, type: S.type, only: S.only, ai: S.ai, page: S.page })); } catch (x) { /* nada */ }
          FB.go("audit-tape?day=" + day, "push");
          break;
        }
      }
    });
    FB.addState({ id: "log", label: "La lista", value: mode, options: [["normal", "Con acciones"], ["empty", "Vacía: recién instalado"], ["nomatch", "Filtro sin resultados"]], onChange: function (v) { FB.reloadWith("log", v); } });
  });
})();
