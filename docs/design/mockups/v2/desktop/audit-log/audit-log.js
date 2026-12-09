/* Versión 2 · Más → Usuarios → Quién hizo qué, en la computadora (05 · pantalla 1). Arriba el resumen: tres números que
   filtran, el día en una tira (tocarla abre la cinta) y «Actualizar solo» con lo que gasta; debajo los filtros; la
   lista de a 20, con el ícono de cada tipo y su color, y el detalle siempre abierto al lado. Letras fijas: P hecho
   por · A hecho a · F fecha · T tipo · U actualizar solo · D ver el día. Página siguiente y anterior con AvPág y RePág. */
(function () {
  "use strict";
  var A = window.FB2A, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var PER = 20, F, page = 1, sel = null, auto = true, flt = { by: "", to: "", date: "today", type: "", flag: "" }, fresh = {}, pending = 0;
  if (S["case"] === "filtered") { flt.by = "lf"; flt.type = "g:Usuarios"; }

  FB2.screen({
    id: "audit-log", part: "more", tab: "audit-log", title: "Quién hizo qué", icon: "history", crumb: "Más › Usuarios", tabs: A.usersTabs(),
    sub: "Todo lo que cambió algo, con quién, a quién y desde dónde. Lo más nuevo, arriba.",
    cases: [["new", "Llegan acciones nuevas"], ["scrolled", "«3 nuevas» (en otra página)"], ["filtered", "Con filtros"], ["empty", "Nada coincide"], ["loading", "Cargando"]],
    render: function (f) {
      F = f;
      if (!FB2.can("Ver quién hizo qué")) { f.page.classList.add("noscroll"); FB2.noPermission(f.page, { perm: "Ver quién hizo qué", what: "ver Quién hizo qué" }); return; }
      build();
    }, onKey: onKey
  });
  FB2A_wireAvisar();

  function all() {
    var base = A.ACTIONS;
    if (flt.date === "yesterday") base = A.ACTIONS.slice(20, 120).map(function (a) { var b = Object.assign({}, a); b.day = "Ayer"; return b; });
    if (flt.date === "week" || flt.date === "month") base = A.ACTIONS.concat(A.ACTIONS.slice(30, 150).map(function (a) { var b = Object.assign({}, a); b.day = "Ayer"; return b; }));
    return base;
  }
  function listed() {
    if (S["case"] === "empty") return [];
    return all().filter(function (a) {
      if (flt.by && a.who !== flt.by) return false;
      if (flt.to && a.to !== flt.to) return false;
      if (flt.type) { if (flt.type.indexOf("g:") === 0 ? a.group !== flt.type.slice(2) : a.type !== flt.type) return false; }
      if (flt.flag === "warn" && a.tone !== "warn") return false; if (flt.flag === "bad" && a.tone !== "bad") return false;
      return true;
    });
  }
  function build() {
    F.page.classList.add("noscroll");
    var off = FB2.offline();
    F.aside.innerHTML = '<span class="hint">' + icon("info", "ic-16") + " Se guarda 5 años · no se puede cambiar ni borrar</span>";
    F.page.innerHTML = '<div class="al' + (off ? " net-gray" : "") + '"><section class="card al-sum"><div class="al-nums"></div><div class="al-strip" data-key="D" role="button" tabindex="0" title="Tocá un punto del día para verlo como una grabación"></div>' +
      '<div class="al-auto"><label class="switch al-sw" title="Actualizar solo" data-key="U"><span class="al-ic">' + icon("arrow-sync") + '</span><input type="checkbox" aria-label="Actualizar solo"' + (auto ? " checked" : "") + '></label><span class="al-kb"></span></div></section>' +
      '<section class="card al-filters"><div class="al-f" data-key="P"><span>Hecho por</span><div class="input">' + icon("person", "ic-16") + '<select id="f-by"><option value="">Cualquiera</option>' + A.PEOPLE.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + (p.inactive ? " (de baja)" : "") + "</option>"; }).join("") + '<option value="sys">El sistema</option><option value="anon">Alguien sin entrar</option></select></div></div>' +
      '<div class="al-f" data-key="A"><span>Hecho a</span><div class="input">' + icon("person-arrow-back", "ic-16") + '<select id="f-to"><option value="">Cualquiera</option>' + A.PEOPLE.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + "</option>"; }).join("") + '<option value="x">Pedro Ibáñez (borrada)</option></select></div></div>' +
      '<div class="al-f al-date" data-key="F"><span>Fecha</span><div class="al-dchips">' + [["today", "Hoy"], ["yesterday", "Ayer"], ["week", "Esta semana"], ["month", "Este mes"]].map(function (c) { return '<button class="al-chip" data-d="' + c[0] + '">' + c[1] + "</button>"; }).join("") + '<button class="al-chip" data-d="range">' + icon("calendar", "ic-16") + "Desde… hasta…</button></div></div>" +
      '<div class="al-f" data-key="T"><span>Tipo</span><div class="input">' + icon("filter", "ic-16") + '<select id="f-type"><option value="">Todos</option>' + A.GROUP_ORDER.map(function (g) { return '<optgroup label="' + g + '"><option value="g:' + g + '">Todo «' + g + '»</option>' + Object.keys(A.TYPES).filter(function (k) { return A.TYPES[k].g === g; }).map(function (k) { return '<option value="' + k + '">' + A.TYPES[k].t + "</option>"; }).join("") + "</optgroup>"; }).join("") + "</select></div></div>" +
      '<button class="btn subtle al-clear" data-a="clear" hidden>' + icon("dismiss") + "Sacar los filtros</button></section>" +
      '<div class="al-body"><section class="card al-list"><div class="al-new" hidden></div><div class="grid-h al-gh"><span></span><span>Hora</span><span>Quién</span><span>Qué pasó</span><span>A quién o a qué</span><span>Desde</span></div><div class="al-rows scroll-thin"></div><footer class="al-pg"></footer></section>' +
      '<section class="card al-det scroll-thin" data-detail></section></div></div>';
    FB2.iconize(F.page);
    FB2.$("#f-by").value = flt.by; FB2.$("#f-type").value = flt.type;
    FB2.$("#f-by").onchange = function () { flt.by = this.value; reset(); };
    FB2.$("#f-to").onchange = function () { flt.to = this.value; reset(); };
    FB2.$("#f-type").onchange = function () { flt.type = this.value; flt.flag = ""; reset(); };
    FB2.$$("[data-d]").forEach(function (b) { b.onclick = function () { if (b.dataset.d === "range") { range(b); return; } flt.date = b.dataset.d; reset(); }; });
    FB2.$("[data-a=clear]").onclick = function () { flt = { by: "", to: "", date: "today", type: "", flag: "" }; FB2.$("#f-by").value = FB2.$("#f-to").value = FB2.$("#f-type").value = ""; reset(); };
    var sw = FB2.$(".al-sw input"); sw.onchange = function () { auto = sw.checked; paintAuto(); if (auto) { FB2.toast("Al día. Lo nuevo entra solo mientras mirás.", { kind: "info", icon: "arrow-sync" }); } };
    FB2.$(".al-sw").onclick = function (e) { if (e.target !== sw) { e.preventDefault(); sw.checked = !sw.checked; sw.onchange(); } };
    var strip = FB2.$(".al-strip"); strip.onclick = function (e) { if (!e.clientX && !e.clientY) { openTape(1); return; } var r = strip.getBoundingClientRect(); openTape(Math.max(0, Math.min(1, (e.clientX - r.left - 8) / (r.width - 16)))); };
    strip.onkeydown = function (e) { if (e.key === "Enter") openTape(1); };
    if (S["case"] === "loading") { loading(); setTimeout(draw, 1600); } else draw();
    if (S["case"] === "new") setTimeout(function () { arrive(3); }, 1800);
    if (S["case"] === "scrolled") { page = 2; draw(); setTimeout(function () { arrive(3); }, 900); }
  }
  function reset() { page = 1; sel = null; draw(); }
  function range(anchor) {
    FB2.menu(anchor, [{ head: "Del negocio, no del dispositivo" }, { label: "Del 1/12 al 8/12", icon: "calendar", act: function () { flt.date = "week"; reset(); } }, { label: "Del 1/11 al 30/11", icon: "calendar", act: function () { flt.date = "yesterday"; reset(); } }], { alignLeft: true });
  }
  function loading() { FB2.$(".al-rows").innerHTML = Array.apply(null, Array(9)).map(function () { return '<div class="row al-row"><span class="skel" style="width:28px;height:28px;border-radius:8px"></span><span class="skel" style="width:40px"></span><span class="skel" style="width:90px"></span><span class="skel"></span><span class="skel" style="width:80px"></span><span class="skel" style="width:20px"></span></div>'; }).join(""); }
  function today() { return flt.date === "today" || flt.date === "week" || flt.date === "month"; }
  function paintAuto() {
    var box = FB2.$(".al-auto"); box.hidden = !today();
    FB2.$(".al-kb").innerHTML = auto ? "0,4 KB por minuto" : "0 KB por minuto";
    FB2.$(".al-sw").classList.toggle("on", auto);
  }
  /* Llegan acciones nuevas por el canal común (R4.6): arriba, entran marcadas; más abajo, «3 nuevas» */
  function arrive(n) {
    if (!auto || !today()) return;
    var news = [["12:14", "an", "sale", "Vendió $ 23.000 con débito"], ["12:15", "mp", "price", "Cambió el margen de Lámpara LED 9 W de 50 % a 100 %"], ["12:15", "lf", "role", "Le dio el rol Depósito a Carla Sosa", "cs"]].slice(0, n).map(function (x, i) {
      return { id: "n" + Date.now() + i, time: x[0], who: x[1], type: x[2], text: x[3], to: x[4] || null, dev: "desktop", devName: "Compu del mostrador", icon: A.TYPES[x[2]].icon, tone: "", group: A.TYPES[x[2]].g, min: 735 };
    });
    var top = page === 1 && FB2.$(".al-rows").scrollTop < 4;
    news.forEach(function (a) { A.ACTIONS.unshift(a); if (top) fresh[a.id] = true; });
    if (top) { draw(); setTimeout(function () { fresh = {}; FB2.$$(".al-row.fresh").forEach(function (r) { r.classList.remove("fresh"); }); }, 2400); }
    else { pending += n; var nb = FB2.$(".al-new"); nb.hidden = false; nb.innerHTML = '<button class="al-pill">' + icon("arrow-up", "ic-16") + pending + " nuevas</button>"; FB2.iconize(nb); nb.firstChild.onclick = function () { pending = 0; nb.hidden = true; page = 1; draw(); FB2.$(".al-rows").scrollTop = 0; }; }
  }

  function draw() {
    var ls = listed(), pages = Math.max(1, Math.ceil(ls.length / PER)); page = Math.min(page, pages);
    var dayActs = all().filter(function (a) { return !a.day; }), period = flt.date === "today" ? dayActs : all();
    /* Los tres números del resumen (R4.9) */
    var nW = period.filter(function (a) { return a.tone === "warn"; }).length, nB = period.filter(function (a) { return a.tone === "bad"; }).length;
    FB2.$(".al-nums").innerHTML = '<button class="al-num' + (!flt.flag ? " on" : "") + '" data-flag=""><b>' + period.length + '</b><span>acciones ' + { today: "hoy", yesterday: "ayer", week: "esta semana", month: "este mes" }[flt.date] + '</span></button>' +
      '<button class="al-num warn' + (flt.flag === "warn" ? " on" : "") + '" data-flag="warn"><b>' + nW + '</b><span>' + icon("shield-error", "ic-16") + "rechazados</span></button>" +
      '<button class="al-num bad' + (flt.flag === "bad" ? " on" : "") + '" data-flag="bad"><b>' + nB + '</b><span>' + icon("delete", "ic-16") + "borraron o sacaron</span></button>";
    FB2.iconize(FB2.$(".al-nums"));
    FB2.$$("[data-flag]").forEach(function (b) { b.onclick = function () { var f = b.dataset.flag; flt.flag = flt.flag === f || !f ? "" : f; if (flt.flag) flt.type = ""; FB2.$("#f-type").value = ""; reset(); }; });
    strip(dayActs);
    paintAuto();
    FB2.$$("[data-d]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.d === flt.date); });
    FB2.$("[data-a=clear]").hidden = !(flt.by || flt.to || flt.type || flt.flag || flt.date !== "today");
    var box = FB2.$(".al-rows"), slice = ls.slice((page - 1) * PER, page * PER);
    if (!ls.length) {
      box.innerHTML = '<div class="empty"><div class="art">' + icon("filter") + "</div><h3>Ninguna acción con estos filtros</h3><p>Probá con otra fecha o con otra persona. Los filtros se combinan: cada uno achica lo que dejan los otros.</p><button class=\"btn\" data-a=\"clear2\">Sacar los filtros</button></div>"; FB2.iconize(box);
      box.querySelector("[data-a=clear2]").onclick = function () { FB2.$("[data-a=clear]").hidden = false; FB2.$("[data-a=clear]").click(); };
      FB2.$(".al-pg").innerHTML = ""; detail(null); return;
    }
    if (!sel || !slice.some(function (a) { return a.id === sel; })) sel = slice[0].id;
    box.innerHTML = slice.map(function (a) {
      return '<div class="row al-row ' + a.tone + (a.id === sel ? " sel" : "") + (fresh[a.id] ? " fresh" : "") + '" data-row data-a="' + a.id + '"><span class="al-ti ' + a.tone + '">' + icon(a.icon) + '</span><span class="al-time num">' + (a.day ? a.day + " " : "") + A.t(a.time) + "</span>" +
        '<span class="al-who">' + esc(A.nm(a.who)) + '</span><span class="al-what">' + esc(a.text) + '</span><span class="al-to">' + (a.to ? esc(A.BY[a.to] ? A.BY[a.to].name : A.ROLE[a.to] ? "Rol " + A.ROLE[a.to].name : a.to) : '<span class="faint">—</span>') + '</span><span class="al-dev" title="' + (a.dev === "phone" ? "Celular" : "Computadora") + '">' + icon(a.dev) + "</span></div>";
    }).join("");
    FB2.iconize(box);
    FB2.$$(".al-row", box).forEach(function (r) { r.onclick = function () { choose(r.dataset.a); }; });
    var from = (page - 1) * PER + 1, to = Math.min(ls.length, page * PER);
    FB2.$(".al-pg").innerHTML = '<span class="hint">' + from + " a " + to + " de <b>" + ls.length + '</b></span><span class="al-pn">Página ' + page + " de " + pages + '</span><button class="btn icon" data-pg="-1" aria-label="Anterior"' + (page === 1 ? " disabled" : "") + ">" + icon("chevron-left") + '</button><button class="btn icon" data-pg="1" aria-label="Siguiente"' + (page === pages ? " disabled" : "") + ">" + icon("chevron-right") + "</button>";
    FB2.iconize(FB2.$(".al-pg"));
    FB2.$$("[data-pg]").forEach(function (b) { b.onclick = function () { page += +b.dataset.pg; sel = null; draw(); if (page === 1 && pending) { pending = 0; FB2.$(".al-new").hidden = true; } }; });
    detail(A.ACTIONS.concat(all()).filter(function (a) { return a.id === sel; })[0]);
  }
  function strip(acts) {
    var box = FB2.$(".al-strip"), w = 1, from = 7 * 60 + 30, to = 12 * 60 + 30;
    var html = '<div class="al-sh"><span>El día en una tira</span><span class="hint">Tocala para verlo como una grabación</span></div><svg viewBox="0 0 600 36" preserveAspectRatio="none" class="al-svg">' +
      acts.map(function (a) { var x = ((a.min - from) / (to - from)) * 600; return '<rect x="' + x.toFixed(1) + '" y="' + (a.tone ? 2 : 8) + '" width="' + (a.tone ? 2.2 : 1.4) + '" height="' + (a.tone ? 32 : 22) + '" fill="' + (a.tone === "bad" ? "#C50F1F" : a.tone === "warn" ? "#DA3B01" : "#0F6CBD") + '" opacity="' + (a.tone ? 1 : .55) + '"/>'; }).join("") +
      '</svg><div class="al-hours">' + ["7:30", "8:30", "9:30", "10:30", "11:30", "12:30"].map(function (h) { return "<span>" + A.t(h) + "</span>"; }).join("") + "</div>";
    box.innerHTML = html;
  }
  function choose(id) { sel = id; FB2.$$(".al-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.a === id); }); detail(A.ACTIONS.concat(all()).filter(function (a) { return a.id === id; })[0]); }
  function detail(a) {
    var box = FB2.$("[data-detail]");
    if (!a) { box.innerHTML = '<div class="empty"><div class="art">' + icon("history") + "</div><h3>Sin acción elegida</h3></div>"; FB2.iconize(box); return; }
    var T = A.TYPES[a.type], who = A.nm(a.who), off = a.type === "offline" || a.type === "offlinebad";
    var change = a.type === "price" ? [["Margen", "40 %", "50 %"], ["Precio", "$ 7.000", "$ 8.000"]] : a.type === "rolechg" ? [["Permisos", "11 (con «Ver costos»)", "10"]] : a.type === "role" ? [["Roles", "Ninguno", "Vendedor"]] : a.type === "devname" ? [["Nombre", "Chrome en Windows", "Compu del mostrador"]] : null;
    box.innerHTML = '<div class="al-dh"><span class="al-ti big ' + a.tone + '">' + icon(a.icon, "ic-24") + '</span><div><span class="tag ' + (a.tone === "bad" ? "bad" : a.tone === "warn" ? "warn" : "") + '">' + esc(a.group) + " · " + esc(T.t) + "</span><h2>" + esc(a.text) + "</h2></div></div>" +
      (off ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow"><b>Hecho sin conexión.</b> Se hizo a las ' + A.t("7:58") + " y llegó a las " + A.t("8:31") + (a.type === "offlinebad" ? ". Hora no confirmada." : ".") + "</span></div>" : "") +
      '<dl class="kv al-kv"><dt>Cuándo</dt><dd>' + (a.day || "Hoy") + ", " + A.t(a.time) + "</dd><dt>Quién</dt><dd>" + esc(who) + (a.who === "mp" && a.min < 540 ? ' <span class="faint">(hoy: Marcos Paz)</span>' : "") + "</dd>" +
      (a.to ? "<dt>A quién o a qué</dt><dd>" + esc(A.BY[a.to] ? A.BY[a.to].name : A.ROLE[a.to] ? "Rol " + A.ROLE[a.to].name : a.to) + "</dd>" : "") +
      "<dt>Dispositivo</dt><dd>" + (a.dev === "phone" ? "Celular" : "Computadora") + " · " + esc(a.devName) + "</dd><dt>Navegador</dt><dd>" + (a.dev === "phone" ? "Chrome 131 en Android 14" : "Chrome 131 en Windows 11") + "</dd><dt>Dirección de internet</dt><dd>190.18.44.21</dd></dl>" +
      (change ? '<div class="al-ch"><div class="hint" style="font-weight:700">Qué cambió</div>' + change.map(function (c) { return '<div class="al-chr"><span>' + c[0] + '</span><s>' + esc(c[1]) + "</s>" + icon("arrow-right", "ic-16") + "<b>" + esc(c[2]) + "</b></div>"; }).join("") + "</div>" : "") +
      '<div class="coach">' + icon("lightbulb") + "<b>¿Querés ver todo lo de una persona?</b><p>Los nombres no filtran: usá «Hecho por» (Alt + P) para lo que hizo y «Hecho a» (Alt + A) para lo que le hicieron. ↑ ↓ recorren la lista y este detalle las sigue.</p></div>";
    FB2.iconize(box);
  }
  function openTape(frac) { var m = Math.round(450 + frac * 300); location.href = FB2.href("audit-tape", { at: m }); }
  function onKey(e) {
    if (e.key === "PageDown" || e.key === "PageUp") { var b = FB2.$('[data-pg="' + (e.key === "PageDown" ? 1 : -1) + '"]'); if (b && !b.disabled) b.click(); return true; }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !/SELECT/.test(document.activeElement.tagName)) {
      var rows = FB2.$$(".al-row"); if (!rows.length) return false; var i = rows.findIndex(function (r) { return r.dataset.a === sel; });
      i = Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))); choose(rows[i].dataset.a); rows[i].scrollIntoView({ block: "nearest" }); return true;
    }
    return false;
  }
})();
