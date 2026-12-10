/* Quién hizo qué (05 · pantalla 1): Más → Usuarios → Quién hizo qué.
   El resumen con la tira del día, los filtros, la lista de a 20 y el detalle siempre abierto.
   «Actualizar solo» trae lo nuevo (R4.6); la tira abre la cinta (../audit-tape/audit-tape.js). */
(function () {
  "use strict";
  var A = window.AUDIT, FB, $, $$;
  var PAGE = 20;
  var q0 = new URLSearchParams(location.search);
  var mode = q0.get("log") || "normal";

  var S = {
    by: "", to: "", period: "today", from: "", until: "", type: "", only: "",   // only: "rejected" | "removed"
    ai: false,   // 05 · R7.4: solo lo que hicieron las IA conectadas
    page: 1, selected: null, auto: true, fresh: 0, all: mode === "empty" ? [] : A.all.slice()
  };
  if (mode === "nomatch") { S.by = "sofia"; S.period = "today"; }

  function esc(s) { return FB.esc(s == null ? "" : s); }
  function nameOf(id, was) { return id ? esc(A.nameOf(id, was)) : ""; }
  function isRejected(a) { return A.TYPES[a.type].group === "Rechazos"; }
  function isRemoved(a) { return a.tone === "red"; }

  /* ---------- El período (días del negocio, R4.5) ---------- */
  function periodRange() {
    switch (S.period) {
      case "today": return [0, 0];
      case "yesterday": return [-1, -1];
      case "week": return [-1, 0];          // de lunes 7 a hoy, martes 8
      case "month": return [-7, 0];         // del 1 de diciembre a hoy
      case "custom": return [S.from === "" ? -6 : +S.from, S.until === "" ? 0 : +S.until];
    }
    return [0, 0];
  }
  function includesToday() { return periodRange()[1] === 0; }
  function inPeriod(a) { var r = periodRange(); return a.off >= r[0] && a.off <= r[1]; }
  function matches(a) {
    if (!inPeriod(a)) return false;
    if (S.by && a.by !== S.by) return false;
    if (S.to && a.to !== S.to) return false;
    if (S.ai && !a.ai) return false;
    if (S.only === "rejected" && !isRejected(a)) return false;
    if (S.only === "removed" && !isRemoved(a)) return false;
    if (!S.only && S.type) {
      if (S.type.indexOf("g:") === 0) { if (A.TYPES[a.type].group !== S.type.slice(2)) return false; }
      else if (a.type !== S.type) return false;
    }
    return true;
  }
  function sorted(list) { return list.slice().sort(function (x, y) { return (y.off - x.off) || (y.t - x.t) || (y.id > x.id ? 1 : -1); }); }
  function filtered() { return sorted(S.all.filter(matches)); }
  function anyFilter() { return !!(S.by || S.to || S.type || S.only || S.ai || S.period !== "today"); }

  /* ---------- Pintar ---------- */
  function when(a) {
    if (a.off === 0) return '<span class="num">' + a.hm + "</span>";
    var d = A.dayInfo(a.off);
    return '<span class="num">' + a.hm + '</span><span class="t-detail">' + (a.off === -1 ? "Ayer" : d.d + "/" + d.m) + "</span>";
  }
  // 05 · R7.3: lo que hizo una IA conectada, de la persona, marcado «vía IA» con el nombre de la IA
  function viaAi(a) { return a.ai ? ' <span class="pill pine via-ai" title="Lo hizo ' + esc(a.ai) + ', conectada por esta persona">' + FB.icon("sparkles", "icon-s") + "vía IA · " + esc(a.ai) + "</span>" : ""; }
  function devIcon(a) { return FB.icon(a.dev.kind === "Celular" ? "smartphone" : "monitor", "icon-s"); }
  function rowHtml(a, isNew) {
    var t = A.TYPES[a.type];
    var to = a.to ? "A " + nameOf(a.to, a.toWas) : a.obj ? esc(a.obj) : "";
    return '<tr data-row data-id="' + a.id + '" class="' + (a.tone ? "tone-" + a.tone : "") + (isNew ? " is-new" : "") + (S.selected === a.id ? " is-open" : "") + '">' +
      '<td class="min"><span class="type-ico ' + (a.tone || "") + '" title="' + esc(t.name) + '">' + FB.icon(t.icon, "icon-s") + "</span></td>" +
      '<td class="min">' + when(a) + "</td>" +
      '<td class="min"><span class="t-row">' + nameOf(a.by, a.byWas) + "</span>" + (a.ai ? '<span class="t-detail" style="display:block">' + viaAi(a) + "</span>" : "") + "</td>" +
      '<td><span class="what ellipsis" style="font-weight:600">' + esc(a.text) + "</span>" +
      (to ? '<span class="t-detail ellipsis">' + to + "</span>" : "") + "</td>" +
      '<td class="min" title="' + a.dev.kind + '" style="color:var(--text-2)">' + devIcon(a) +
      (a.offline ? ' <span class="pill urgent" style="height:22px;padding:0 6px" title="Hecho sin conexión">' + FB.icon("cloud-off", "icon-s") + "</span>" : "") + "</td></tr>";
  }

  function renderList(opts) {
    opts = opts || {};
    var list = filtered(), total = list.length, pages = Math.max(1, Math.ceil(total / PAGE));
    if (S.page > pages) S.page = pages;
    var slice = list.slice((S.page - 1) * PAGE, S.page * PAGE);
    var body = $(".log-body");
    var wrap = $(".log-wrap");
    if (!S.all.length) {
      wrap.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("history", "icon-l") + '</div><div class="t-section">Todavía no hay nada anotado</div></div>';
    } else if (!total) {
      wrap.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("list-filter", "icon-l") + '</div><div class="t-section">No hay acciones con estos filtros</div><button class="btn" data-act="clear" data-key="X">' + FB.icon("x", "icon-s") + "Sacar los filtros</button></div>";
      $('[data-act="clear"]', wrap).addEventListener("click", clearFilters);
    } else {
      if (!body) { wrap.innerHTML = '<table class="table compact"><thead><tr><th class="min"></th><th class="min">Hora</th><th class="min">Quién</th><th>Qué pasó</th><th class="min"></th></tr></thead><tbody class="log-body"></tbody></table>'; body = $(".log-body"); }
      body.innerHTML = slice.map(function (a) { return rowHtml(a, opts.fresh && opts.fresh.indexOf(a.id) >= 0); }).join("");
    }
    $(".pg-total").innerHTML = '<b class="num">' + FB.thousands(total) + "</b> " + (total === 1 ? "acción" : "acciones") + ' · página <b class="num">' + S.page + "</b> de " + pages;
    $('[data-act="prev"]').disabled = S.page <= 1;
    $('[data-act="next"]').disabled = S.page >= pages;
    if (!opts.keepScroll) wrap.scrollTop = 0;
    // la elegida: la que estaba, o la primera (R4.7)
    var ids = slice.map(function (a) { return a.id; });
    if (ids.indexOf(S.selected) < 0) S.selected = ids[0] || null;
    renderDetail(true);
    var tr = S.selected && $('tr[data-id="' + S.selected + '"]');
    $$(".log-body tr").forEach(function (r) { r.classList.toggle("is-open", r === tr); });
    renderSummary();
    renderActive();
    paintAuto();
  }

  function renderDetail(anim) {
    var pane = $(".detail-pane");
    var a = S.all.filter(function (x) { return x.id === S.selected; })[0];
    if (!a) { pane.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("mouse-pointer-click", "icon-l") + '</div><p>Elegí una acción</p></div>'; return; }
    var t = A.TYPES[a.type], d = A.dayInfo(a.off);
    var facts = '<dt>Cuándo</dt><dd>' + (a.off === 0 ? "Hoy" : a.off === -1 ? "Ayer" : d.long.replace(/^./, function (c) { return c.toUpperCase(); })) + ", " + a.hm + "</dd>" +
      "<dt>Quién</dt><dd>" + nameOf(a.by, a.byWas) + (A.PEOPLE[a.by] && A.PEOPLE[a.by].off ? ' <span class="pill">Dada de baja</span>' : "") + viaAi(a) + "</dd>" +
      (a.to ? "<dt>A quién</dt><dd>" + nameOf(a.to, a.toWas) + "</dd>" : "") +
      (a.obj ? "<dt>A qué</dt><dd>" + esc(a.obj) + "</dd>" : "") +
      (a.email ? "<dt>Correo que usó</dt><dd>" + esc(a.email) + "</dd>" : "") +
      (a.why ? "<dt>Por qué</dt><dd>" + esc(a.why) + "</dd>" : "");
    var off = a.offline ? '<div class="notice urgent">' + FB.icon("cloud-off", "icon") + '<div class="grow"><b>Hecho sin conexión</b>' + (a.offline.unconfirmed ? ' · <span>hora no confirmada</span> <button class="help-q" data-help="Es la hora del reloj del celular: no se pudo medir desde el último contacto." data-help-title="Hora no confirmada" aria-label="Qué es">?</button>' : "") +
      '<div style="display:flex;gap:20px;margin-top:4px"><span>Se hizo <b class="num">' + a.offline.done + "</b></span><span>Llegó <b class=\"num\">" + a.offline.arrived + "</b></span></div>" +
      "</div></div>" : "";
    var changes = a.changes ? '<div class="dp-section"><div class="t-label">Qué cambió</div><div class="table-wrap" style="box-shadow:none"><table class="table compact" style="font-size:14px"><thead><tr><th>Dato</th><th>Antes</th><th>Quedó</th></tr></thead><tbody>' +
      a.changes.map(function (c) { return "<tr><td>" + esc(c[0]) + '</td><td class="t-muted">' + esc(c[1]) + '</td><td style="font-weight:700">' + esc(c[2]) + "</td></tr>"; }).join("") + "</tbody></table></div></div>" : "";
    var personal = a.personal ? '<div class="dp-section"><div class="t-label">Qué cambió</div><div class="notice info">' + FB.icon("lock", "icon") + '<div class="grow">Cambió ' + a.personal.map(function (p) { return "el " + p.toLowerCase(); }).join(" y ") + ' <button class="help-q" data-help="No se guardan sus valores: son datos personales de un cliente." data-help-title="Datos personales" aria-label="Por qué">?</button></div></div></div>' : "";
    pane.innerHTML = '<div class="dp-head' + (anim ? " dp-swap" : "") + '"><span class="type-ico lg ' + (a.tone || "") + '">' + FB.icon(t.icon, "icon") + '</span><div style="flex:1;min-width:0"><div class="t-row">' + esc(t.name) + '</div><div class="t-detail">' + esc(t.group) +
      (a.tone === "red" ? " · borra o saca" : a.tone === "amber" ? (isRejected(a) ? " · intento rechazado" : " · sin confirmar") : "") + "</div></div></div>" +
      '<div class="dp-body' + (anim ? " dp-swap" : "") + '"><div class="t-body" style="font-weight:650;font-size:16px;line-height:23px">' + esc(a.text) + "</div>" + off +
      '<dl class="facts">' + facts + "</dl>" + changes + personal +
      '<div class="dp-section"><div class="t-label">Desde dónde</div><dl class="facts"><dt>Dispositivo</dt><dd>' + a.dev.kind + (a.dev.name ? " · " + esc(a.dev.name) : " · sin nombre") + "</dd><dt>Navegador</dt><dd>" + esc(a.dev.browser) + '</dd><dt>Dirección</dt><dd class="num">' + a.dev.ip + "</dd></dl></div></div>";
  }

  /* ---------- El resumen y la tira (R4.9) ---------- */
  function renderSummary() {
    var inP = S.all.filter(inPeriod);
    var rej = inP.filter(isRejected).length, rem = inP.filter(isRemoved).length;
    var r = periodRange();
    var label = { today: "hoy", yesterday: "ayer", week: "esta semana", month: "este mes", custom: "el período" }[S.period];
    $(".stat-total .value").textContent = FB.thousands(inP.length);
    $(".stat-total .label").textContent = "Acciones " + label;
    $(".stat-rej .value").textContent = rej;
    $(".stat-rem .value").textContent = rem;
    $(".stat-rej").classList.toggle("is-selected", S.only === "rejected");
    $(".stat-rem").classList.toggle("is-selected", S.only === "removed");
    // la tira: el último día del período
    var day = r[1], acts = S.all.filter(function (a) { return a.off === day; }).sort(function (x, y) { return x.t - y.t; });
    var strip = $(".strip");
    strip.dataset.day = day;
    var info = A.dayInfo(day);
    if (!acts.length) {
      strip.innerHTML = '<div class="strip-head"><b>' + info.label + '</b><span class="t-detail">Sin acciones</span></div><div class="strip-track is-empty"></div>';
      return;
    }
    var h0 = Math.floor(acts[0].t / 60), h1 = Math.ceil((acts[acts.length - 1].t + 1) / 60);
    strip.dataset.h0 = h0; strip.dataset.h1 = h1;
    var span = (h1 - h0) * 60;
    var ticks = ""; for (var h = h0; h <= h1; h++) ticks += '<span style="left:' + ((h - h0) * 60 / span * 100) + '%">' + h + "</span>";
    strip.innerHTML = '<div class="strip-head"><b>' + info.label + '</b><span class="t-detail">de ' + h0 + " a " + h1 + ' h</span><span class="quieter strip-cta">' + FB.icon("play", "icon-s") + 'Ver el día</span><span class="key-slot"></span></div>' +
      '<div class="strip-track">' + acts.map(function (a) { return '<i class="' + (a.tone || "") + '" style="left:' + ((a.t - h0 * 60) / span * 100) + '%"></i>'; }).join("") + "</div>" +
      '<div class="strip-ticks">' + ticks + "</div>";
  }

  function renderActive() {
    var chips = [];
    function opt(sel, v) { var o = $(sel + ' option[value="' + v + '"]'); return o ? o.textContent : v; }
    if (S.by) chips.push(["by", "Hecho por: " + opt("#f-by", S.by)]);
    if (S.to) chips.push(["to", "Hecho a: " + opt("#f-to", S.to)]);
    if (S.only) chips.push(["only", S.only === "rejected" ? "Solo los rechazos" : "Solo lo que borró o sacó"]);
    else if (S.type) chips.push(["type", "Tipo: " + opt("#f-type", S.type)]);
    var ai = $(".f-ai"); if (ai) { ai.classList.toggle("is-on", S.ai); ai.setAttribute("aria-pressed", S.ai ? "true" : "false"); }
    $(".filter-reset").hidden = !anyFilter();
    $("#f-by").value = S.by; $("#f-to").value = S.to; $("#f-type").value = S.only ? "" : S.type;
    $$(".period button").forEach(function (b) { b.classList.toggle("is-selected", b.dataset.p === S.period); });
    $(".custom-dates").hidden = S.period !== "custom";
  }

  /* ---------- «Actualizar solo» (R4.6, R4.12) ---------- */
  var timer = null, kbTimer = null, lastPull = 0;
  function paintAuto() {
    var box = $(".auto-box"); if (!box) return;
    var show = includesToday() && S.all.length;
    box.hidden = !show;
    var t = $(".auto-toggle");
    t.classList.toggle("is-on", S.auto);
    $(".switch", t).classList.toggle("is-on", S.auto);
    t.setAttribute("aria-checked", S.auto ? "true" : "false");
    schedule();
  }
  function channelOpen() { return S.auto && includesToday() && !FB.offline() && !document.hidden && !document.querySelector(".tape-layer"); }
  function schedule() {
    clearInterval(timer); clearInterval(kbTimer);
    var kb = $(".kb-meter");
    if (!channelOpen()) { if (kb) kb.textContent = S.auto && includesToday() ? "0 KB/min · sin canal" : "0 KB/min"; return; }
    function paintKb() { if (kb) kb.textContent = (0.2 + Math.random() * 0.25).toFixed(1).replace(".", ",") + " KB/min"; }
    paintKb(); kbTimer = setInterval(paintKb, 4000);
    timer = setInterval(arrive, 9000);
  }
  function atTop() { return S.page === 1 && $(".log-wrap").scrollTop < 8; }
  function arrive() {
    if (!channelOpen()) return;
    if (Date.now() - lastPull < 5000) return;      // como mucho una vez cada 5 segundos
    var a = A.nextIncoming(); if (!a) { clearInterval(timer); return; }
    lastPull = Date.now();
    S.all.push(a);
    if (!matches(a)) { renderSummary(); return; }
    if (atTop()) renderList({ fresh: [a.id], keepScroll: true });
    else { S.fresh++; var nb = $(".new-banner"); $(".nb-n", nb).textContent = S.fresh === 1 ? "1 nueva" : S.fresh + " nuevas"; nb.classList.add("is-in"); renderSummary(); }
  }
  function showFresh() {
    var n = S.fresh; S.fresh = 0; $(".new-banner").classList.remove("is-in");
    S.page = 1; var ids = filtered().slice(0, n).map(function (a) { return a.id; });
    renderList({ fresh: ids });
  }

  /* ---------- Acciones ---------- */
  function changed() { S.page = 1; S.fresh = 0; $(".new-banner").classList.remove("is-in"); renderList(); }
  function clearFilters() { S.by = S.to = S.type = S.only = ""; S.ai = false; S.period = "today"; changed(); }
  function select(id, fromMouse) {
    S.selected = id;
    $$(".log-body tr").forEach(function (r) { r.classList.toggle("is-open", r.dataset.id === id); });
    renderDetail(true);
    if (fromMouse) { var tr = $('tr[data-id="' + id + '"]'); if (tr) FB.mark(tr, listCtx); document.body.classList.add("mouse-mode"); }
  }
  var listCtx;
  function openTape(day, t) {
    if (!window.AUDIT_TAPE) return;
    var acts = S.all.filter(function (a) { return a.off === day; });
    if (!acts.length) return;
    var target = acts.sort(function (x, y) { return Math.abs(x.t - t) - Math.abs(y.t - t); })[0];
    clearInterval(timer);
    AUDIT_TAPE.open({ day: day, actionId: target.id, all: S.all, onClose: function () { schedule(); var tr = S.selected && $('tr[data-id="' + S.selected + '"]'); if (tr) FB.mark(tr, listCtx); } });
  }

  function build() {
    var root = $(".audit");
    var people = ["lucia", "tomas", "marcos", "martin", "carla", "sofia"];
    function personOpt(id) { var p = A.PEOPLE[id]; return '<option value="' + id + '">' + esc(p.name) + (p.off ? " (dada de baja)" : p.deleted ? " (borrada)" : "") + "</option>"; }
    var groups = A.GROUPS.map(function (g) {
      var types = Object.keys(A.TYPES).filter(function (k) { return A.TYPES[k].group === g; });
      return '<optgroup label="' + g + '"><option value="g:' + g + '">Todo «' + g + "»</option>" + types.map(function (k) { return '<option value="' + k + '">' + esc(A.TYPES[k].name) + "</option>"; }).join("") + "</optgroup>";
    }).join("");
    var days = [-6, -5, -4, -3, -2, -1, 0].map(function (o) { var d = A.dayInfo(o); return '<option value="' + o + '">' + d.label + " (" + d.d + "/" + d.m + ")</option>"; }).join("");
    root.innerHTML =
      '<div class="summary">' +
        '<button class="stat stat-total" data-act="total"><span class="ico">' + FB.icon("history", "icon") + '</span><span><span class="label">Acciones hoy</span><span class="value num" style="display:block">0</span></span></button>' +
        '<button class="stat urgent stat-rej" data-act="rejected" data-key="R"><span class="ico">' + FB.icon("shield-alert", "icon") + '</span><span><span class="label">Intentos rechazados</span><span class="value num" style="display:block">0</span></span></button>' +
        '<button class="stat error stat-rem" data-act="removed" data-key="B"><span class="ico">' + FB.icon("trash-2", "icon") + '</span><span><span class="label">Borró o sacó algo</span><span class="value num" style="display:block">0</span></span></button>' +
        '<button class="strip card" data-key="D" aria-label="Ver el día como una grabación"></button>' +
      "</div>" +
      '<div class="filters">' +
        '<div class="field"><label for="f-by">Hecho por</label><select id="f-by" class="select" data-key="H"><option value="">Cualquiera</option>' + people.map(personOpt).join("") + '<option value="system">El sistema</option><option value="anon">Alguien sin entrar</option></select></div>' +
        '<div class="field"><label for="f-to">Hecho a</label><select id="f-to" class="select" data-key="A"><option value="">Cualquiera</option>' + people.map(personOpt).join("") + "</select></div>" +
        '<div class="field"><span class="label" style="font-size:13px">Fecha</span><div class="segmented period" role="radiogroup" data-key="F"><button data-p="today">Hoy</button><button data-p="yesterday">Ayer</button><button data-p="week">Esta semana</button><button data-p="month">Este mes</button><button data-p="custom">' + FB.icon("calendar", "icon-s") + "Elegir</button></div></div>" +
        '<div class="custom-dates" hidden style="display:flex;gap:8px"><div class="field"><label for="f-from">Desde</label><select id="f-from" class="select" style="min-width:140px">' + days + '</select></div><div class="field"><label for="f-until">Hasta</label><select id="f-until" class="select" style="min-width:140px">' + days + "</select></div></div>" +
        '<div class="field"><label for="f-type">Tipo</label><select id="f-type" class="select" data-key="T" style="min-width:190px"><option value="">Todos los tipos</option>' + groups + "</select></div>" +
        (FB.ext.installed("connect-ai") ? '<div class="field"><span class="label" style="font-size:13px">&nbsp;</span><button class="btn sm f-ai" data-act="ai" data-key="I" aria-pressed="false">' + FB.icon("sparkles", "icon-s") + "Vía IA</button></div>" : "") +
        '<button class="btn btn-plain sm filter-reset" data-act="clear" data-key="X" hidden>' + FB.icon("x", "icon-s") + "Sacar los filtros</button>" +
      "</div>" +
      '<div class="split"><div class="list-col"><div class="table-wrap log-wrap"></div>' +
        '<div class="pager"><span class="t-detail pg-total"></span><span class="grow"></span>' +
        '<button class="btn sm" data-act="prev">' + FB.icon("chevron-left", "icon-s") + 'Anterior <span class="hint">RePág</span></button>' +
        '<button class="btn sm" data-act="next">Siguiente <span class="hint">AvPág</span>' + FB.icon("chevron-right", "icon-s") + "</button></div>" +
      '</div><aside class="detail-pane" aria-live="polite"></aside></div>' +
      '<button class="btn btn-dark sm new-banner" data-act="fresh">' + FB.icon("arrow-up-down", "icon-s") + '<span class="nb-n">3 nuevas</span></button>';

    $("#f-from").value = "-6"; $("#f-until").value = "0";
    $("#f-by").addEventListener("change", function () { S.by = this.value; changed(); });
    $("#f-to").addEventListener("change", function () { S.to = this.value; changed(); });
    $("#f-type").addEventListener("change", function () { S.type = this.value; S.only = ""; changed(); });
    $("#f-from").addEventListener("change", function () { S.from = this.value; if (+S.from > +$("#f-until").value) { $("#f-until").value = S.from; S.until = S.from; } changed(); });
    $("#f-until").addEventListener("change", function () { S.until = this.value; if (+S.until < +$("#f-from").value) { $("#f-from").value = S.until; S.from = S.until; } changed(); });
    $$(".period button").forEach(function (b) { b.addEventListener("click", function () { S.period = b.dataset.p; if (S.period === "custom") { S.from = $("#f-from").value; S.until = $("#f-until").value; } changed(); }); });
    $(".period").addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      var bs = $$(".period button"), i = bs.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); e.stopPropagation(); var n = bs[(i + (e.key === "ArrowRight" ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click();
    }, true);
    // Alt F: va a la fecha elegida
    $(".period").click = function () { var b = $(".period button.is-selected") || $(".period button"); b.focus(); };
    $$('[data-act="clear"]').forEach(function (b) { b.addEventListener("click", clearFilters); });
    $('[data-act="prev"]').addEventListener("click", function () { if (S.page > 1) { S.page--; renderList(); } });
    $('[data-act="next"]').addEventListener("click", function () { S.page++; renderList(); });
    $('[data-act="total"]').addEventListener("click", function () { S.only = ""; S.type = ""; changed(); });
    $('[data-act="rejected"]').addEventListener("click", function () { S.only = S.only === "rejected" ? "" : "rejected"; if (S.only) S.type = ""; changed(); });
    $('[data-act="removed"]').addEventListener("click", function () { S.only = S.only === "removed" ? "" : "removed"; if (S.only) S.type = ""; changed(); });
    $('[data-act="fresh"]').addEventListener("click", showFresh);
    var fai = $('[data-act="ai"]'); if (fai) fai.addEventListener("click", function () { S.ai = !S.ai; changed(); });
    $(".log-wrap").addEventListener("click", function (e) { var tr = e.target.closest("tr[data-id]"); if (tr) select(tr.dataset.id, true); });
    $(".log-wrap").addEventListener("scroll", function () { if (atTop() && S.fresh) { /* sigue el aviso: lo toca quien quiera */ } }, { passive: true });
    var strip = $(".strip");
    strip.addEventListener("click", function (e) {
      var day = +strip.dataset.day, track = $(".strip-track", strip);
      if (!track || track.classList.contains("is-empty")) return;
      var h0 = +strip.dataset.h0, h1 = +strip.dataset.h1;
      if (e.detail === 0 || !e.clientX) { var acts = S.all.filter(function (a) { return a.off === day; }); openTape(day, Math.max.apply(null, acts.map(function (a) { return a.t; }))); return; }  // con el teclado, la más nueva
      var r = track.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      openTape(day, h0 * 60 + x * (h1 - h0) * 60);
    });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    build();
    // «Actualizar solo», en la cabecera (R4.6)
    var tgl = $(".auto-toggle");
    tgl.addEventListener("click", function () {
      S.auto = !S.auto;
      if (S.auto) { S.fresh = 0; $(".new-banner").classList.remove("is-in"); renderList({ keepScroll: true }); FB.toast("«Actualizar solo» prendido: la lista se puso al día", { icon: "refresh-cw" }); }
      else paintAuto();
    });
    listCtx = FB.list($(".log-wrap"), { rows: "tr[data-row]", onEnter: function (el) { select(el.dataset.id); } });
    var prevMark = FB.onMark;
    FB.onMark = function (el, ctx) { if (prevMark) prevMark(el, ctx); if (el && el.matches && el.matches(".log-body tr[data-id]")) select(el.dataset.id); };
    FB.onKey = function (e) {
      if (FB.top()) return false;
      if (e.key === "PageDown") { $('[data-act="next"]').click(); return true; }
      if (e.key === "PageUp") { $('[data-act="prev"]').click(); return true; }
      return false;
    };
    document.addEventListener("visibilitychange", function () { if (!document.hidden && S.auto && includesToday()) renderList({ keepScroll: true }); else schedule(); });
    FB.on(function () { schedule(); });
    renderList();
    FB.addState({ id: "log", label: "Quién hizo qué", value: mode, options: [["normal", "Con acciones"], ["empty", "Vacío: nada anotado"], ["nomatch", "Filtros sin resultados"], ["toomany", "La cinta de ayer, con demasiadas acciones"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.delete("tape"); if (v === "toomany") { u.searchParams.set("tape", "toomany"); v = "normal"; } u.searchParams.set("log", v); location.href = u.toString(); } });
    if (q0.get("tape") === "open" || q0.get("tape") === "toomany" || document.body.dataset.screen === "audit-tape") setTimeout(function () { var acts = S.all.filter(function (a) { return a.off === 0; }); openTape(q0.get("tape") === "toomany" ? -1 : 0, 10 * 60 + 26); }, 350);
  });
})();
