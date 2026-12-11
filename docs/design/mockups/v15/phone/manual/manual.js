/* El manual en el celular (00 · R6, E32 a E39, E53). Solo la estructura: los títulos son marcadores
   («¿Pregunta de la tarea 1?») y el texto, líneas grises (content.js). No lee la sesión ni muestra nada
   del negocio (R6.2). Las tareas a pantalla entera; el paso a paso, una hoja que sube; «Todos los
   pasos», otra hoja encima. El cursor no arranca en el buscador (00 · R2.12). */
(function () {
  "use strict";
  var M = window.MANUAL, FB, $, $$;
  var q = new URLSearchParams(location.search);
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var FROM = {
    more: { label: "Más", toast: "Vuelve a Más, donde estabas", href: "../sale/index.html" },
    entrance: { label: "Entrada", toast: "Vuelve a la entrada", href: "../sign-in/index.html" },
    sale: { label: "Vender", toast: "Vuelve a Vender, donde estabas", href: "../sale/index.html" },
    none: { label: "Ferrebress", toast: "Va a Ferrebress", href: "../sale/index.html" }
  };
  var S = {
    device: q.get("d") === "computer" ? "computer" : "phone",
    task: null, step: 0, query: "", open: {}, sheet: null, allSheet: null,
    from: FROM[q.get("from")] ? q.get("from") : "more",
    conn: "online", env: "prod", notice: q.get("notice") || "none", caseId: q.get("case") || "index",
    loadedCh: "sign-in", loadedStep: 0, searchLoaded: true, clip: "idle"
  };
  var timer = null;

  function esc(s) { return FB.esc(String(s == null ? "" : s)); }
  function ic(n, c) { return FB.icon(n, c || "icon"); }
  function chapter(id) { return M.chapters.filter(function (c) { return c.id === id; })[0]; }
  function order(id) { return M.chapters.map(function (c) { return c.id; }).indexOf(id); }
  function tasks(dev) { return M.tasks.filter(function (t) { return t.device === (dev || S.device); }).sort(function (a, b) { return order(a.ch) - order(b.ch) || a.n - b.n; }); }
  function task(id) { return M.tasks.filter(function (t) { return t.id === id; })[0]; }
  function title(t) { return "¿Pregunta de la tarea " + t.n + "?"; }
  function nextTask(t) { var l = tasks(), i = l.indexOf(t); return l[i + 1] || null; }
  function lines(ws) { return ws.map(function (w) { return '<span class="ln" style="width:' + w + '%"></span>'; }).join(""); }
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function otherName() { return S.device === "computer" ? "En el celular" : "En la computadora"; }
  function still() { return reduced || document.body.classList.contains("motion-off"); }

  /* ---------------- El índice (R6.4, R6.9) ---------------- */
  function renderList() {
    var box = $("[data-list]");
    if (S.conn === "offline") {
      box.innerHTML = '<div class="pm-need"><div class="empty"><div class="badge">' + ic("wifi-off", "icon-l") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">El manual necesita internet <button type="button" class="help-q" data-help="No se guarda en el celular. Se abre solo cuando vuelve internet.">?</button></div></div></div>';
      FB.decorate(box); return;
    }
    if (S.query.length >= 2) { renderResults(box); return; }
    var html = "";
    M.chapters.forEach(function (c) {
      if (!c.written) return;
      var ts = tasks().filter(function (t) { return t.ch === c.id; });
      if (!ts.length) return;
      var open = !!S.open[c.id];
      html += '<div class="ch"><button type="button" class="ch-head" data-ch="' + c.id + '" aria-expanded="' + open + '"><span class="tile">' + ic(c.icon, "icon-s") + '</span><span class="grow">' + esc(c.name) + '</span><span class="n">' + ts.length + "</span>" + ic("chevron-down", "icon-s chev") + "</button>" +
        '<ul class="ch-body"' + (open ? "" : " hidden") + ">" + ts.map(function (t) {
          return '<li><button type="button" class="task" data-task="' + t.id + '"><span class="ttl">' + title(t) + "</span>" + (t.mark ? '<span class="mark-tag">Marca</span>' : "") + "</button></li>";
        }).join("") + "</ul></div>";
    });
    M.chapters.forEach(function (c) {
      if (!c.to || !c.to[S.device]) return;
      var t = task(c.to[S.device]);
      html += '<div class="ch"><button type="button" class="ch-head" data-task="' + t.id + '"><span class="tile">' + ic(c.icon, "icon-s") + '</span><span class="grow">' + esc(c.name) + '</span><span class="n">En «' + esc(chapter(t.ch).name) + "»</span></button></div>";
    });
    var soon = M.chapters.filter(function (c) { return !c.written && !c.to; }), so = !!S.open.__soon;
    html += '<div class="ch ch-soon"><button type="button" class="ch-head" data-ch="__soon" aria-expanded="' + so + '"><span class="tile muted">' + ic("hourglass", "icon-s") + '</span><span class="grow">Próximos capítulos</span><span class="n">' + soon.length + "</span>" + ic("chevron-down", "icon-s chev") + "</button>" +
      '<ul class="ch-body soon-list"' + (so ? "" : " hidden") + ">" + soon.map(function (c) { return "<li>" + ic(c.icon, "icon-s") + '<span class="grow">' + esc(c.name) + '</span><span class="soon">Pronto</span></li>'; }).join("") + "</ul></div>";
    box.innerHTML = html;
  }

  /* ---------------- El buscador (R6.6) ---------------- */
  function search(text) {
    var words = norm(text).split(/\s+/).filter(Boolean);
    return tasks().filter(function (t) { return words.every(function (w) { return norm(t.words + " " + title(t)).indexOf(w) >= 0; }); });
  }
  function renderResults(box) {
    if (S.conn === "cut" && !S.searchLoaded) { box.innerHTML = '<div class="pm-empty">' + ic("wifi-off", "icon") + "<div>Sin conexión</div></div>"; return; }
    var found = search(S.query), html = "";
    M.chapters.forEach(function (c) {
      var ts = found.filter(function (t) { return t.ch === c.id; });
      if (!ts.length) return;
      html += '<div class="res-card"><div class="res-group"><span class="group-head">' + esc(c.name) + '</span><span class="quieter">' + ts.length + (ts.length === 1 ? " encontrada" : " encontradas") + "</span></div>" +
        ts.map(function (t) { return '<button type="button" class="res" data-task="' + t.id + '"><span class="ttl">' + title(t) + '</span><span class="frag"><span class="ln" style="width:20%"></span><mark>' + esc(S.query) + '</mark><span class="ln" style="width:34%"></span></span></button>'; }).join("") + "</div>";
    });
    if (S.env === "test") {
      var soon = M.chapters.filter(function (c) { return !c.written && !c.to && norm(c.name).indexOf(norm(S.query)) >= 0; });
      if (soon.length) html += '<div class="res-card">' + soon.map(function (c) { return '<div class="res-soon">' + ic(c.icon, "icon-s") + '<span class="grow">' + esc(c.name) + '</span><span class="soon">Pronto</span></div>'; }).join("") + "</div>";
    }
    box.innerHTML = html || '<div class="pm-empty">No encontré «' + esc(S.query) + "»</div>";
  }
  function setQuery(v, now) {
    S.query = v.slice(0, 60);
    $('[data-act="clear"]').hidden = !S.query;
    clearTimeout(timer);
    if (now) renderList(); else timer = setTimeout(renderList, 150);
  }

  /* ---------------- La hoja del paso a paso ---------------- */
  function shotHtml(t, st, i) {
    var dev = st.other ? (t.device === "computer" ? "phone" : "computer") : t.device;
    if (S.conn === "cut" && i > S.loadedStep + 1) return '<div class="shot is-missing' + (dev === "computer" ? " computer" : "") + '"><div class="miss">' + ic("wifi-off", "icon-l") + "Sin conexión</div></div>";
    return '<div class="shot' + (dev === "computer" ? " computer" : "") + '" data-shot><div class="s-side"></div><div class="s-main"><span class="blk" style="width:50%"></span><span class="blk big"></span><span class="blk" style="width:80%"></span><span class="blk" style="width:60%"></span></div>' + (dev === "phone" ? '<div class="s-foot"></div>' : "") +
      '<span class="s-label">' + ic("image", "icon-s") + "Captura</span>" +
      (t.clip && i === 0 && S.clip !== "idle" ? '<div class="clip-cover"><span class="clip-bar"><i' + (S.clip === "done" ? ' style="transform:scaleX(1)"' : "") + "></i></span>" + (S.clip === "playing" ? '<span class="clip-tag">' + ic("play", "icon-s") + "Clip · sin sonido</span>" : "") + "</div>" : "") + "</div>";
  }
  function guideBody(dir) {
    var t = S.task, st = t.steps[S.step], last = S.step === t.steps.length - 1, c = chapter(t.ch);
    if (S.conn === "cut" && t.ch !== S.loadedCh) return '<div class="empty"><div class="badge">' + ic("wifi-off", "icon-l") + '</div><div class="t-section">Sin conexión</div><p>Vuelve sola con internet.</p></div>';
    return '<div class="pg-top"><span class="g-ch">' + ic(c.icon, "icon-s") + esc(c.name) + (t.mark ? ' <span class="pill pine">Marca</span>' : "") + '</span><button type="button" class="btn sm" data-act="all">' + ic("list-ordered", "icon-s") + "Todos los pasos</button></div>" +
      '<div class="g-progress"><span class="where">Paso ' + (S.step + 1) + " de " + t.steps.length + "</span>" +
        (st.other ? '<span class="pill other-pill">' + ic(S.device === "computer" ? "smartphone" : "monitor", "icon-s") + otherName() + "</span>" : "") +
        '<div class="track">' + t.steps.map(function (s, i) { return '<button type="button" class="seg' + (i < S.step ? " done" : i === S.step ? " on" : "") + '" data-step="' + i + '" aria-label="Paso ' + (i + 1) + '"></button>'; }).join("") + "</div></div>" +
      '<div class="' + (dir ? (dir < 0 ? "step-in-prev" : "step-in-next") : "") + '"><div class="g-stage" data-stage>' + shotHtml(t, st, S.step) + "</div>" +
        (t.clip ? '<button type="button" class="btn btn-soft sm g-clip" data-act="clip">' + ic("circle-play", "icon-s") + (S.clip === "done" ? "Ver cómo se hace" : "Ver el clip") + "</button>" : "") +
        '<div class="g-step"><span class="num">' + (S.step + 1) + '</span><div class="g-lines">' + lines(st.lines) + "</div></div>" +
        // En el celular, por el lugar, el consejo va solo en el último paso (técnico · un capítulo)
        (last && t.tips > 0 ? '<div class="g-tip">' + ic("lightbulb", "icon-s") + '<div class="g-lines">' + lines([88, 56]) + "</div></div>" : "") + "</div>";
  }
  function guideFoot() {
    var t = S.task, last = S.step === t.steps.length - 1, nt = nextTask(t);
    var lbl = !last ? "Siguiente" : nt ? "Siguiente: " + title(nt) : "Terminado";
    return '<div class="pg-foot"><button type="button" class="btn btn-icon" data-act="prev" aria-label="Anterior"' + (S.step === 0 ? " disabled" : "") + ">" + ic("arrow-left", "icon") + "</button>" +
      '<button type="button" class="btn btn-primary" data-act="next"><span class="lbl">' + lbl + "</span>" + (last && !nt ? ic("check", "icon-s") : ic("arrow-right", "icon-s")) + "</button></div>";
  }
  function paintGuide(dir) {
    if (!S.sheet) return;
    var head = $(".sheet-head h2", S.sheet.el); if (head) head.textContent = title(S.task);
    S.sheet.body.innerHTML = guideBody(dir); S.sheet.foot.innerHTML = guideFoot();
    FB.decorate(S.sheet.el);
    requestAnimationFrame(placeSpot);
  }
  function openTask(t, step) {
    S.task = t; S.step = step || 0; S.clip = "idle"; S.open[t.ch] = true;
    if (S.conn !== "cut") { S.loadedCh = t.ch; S.loadedStep = S.step; }
    if (S.sheet && !S.sheet.closed) { paintGuide(); return; }
    S.sheet = FB.sheet({ title: title(t), size: "full", body: "", foot: "<span></span>", onClose: function () { S.sheet = null; } });
    S.sheet.el.addEventListener("click", onGuide);
    paintGuide();
  }
  function placeSpot() {
    if (!S.sheet) return;
    var stage = $("[data-stage]", S.sheet.el), shot = stage && $("[data-shot]", stage);
    if (!shot || (S.clip === "playing" && S.step === 0 && S.task.clip)) return;
    $$(".spot,.spot-line,.spot-label", stage).forEach(function (x) { x.remove(); });
    var st = S.task.steps[S.step], sr = stage.getBoundingClientRect(), r = shot.getBoundingClientRect();
    var x = r.left - sr.left + r.width * st.spot[0] / 100, y = r.top - sr.top + r.height * st.spot[1] / 100;
    var left = x > sr.width * 0.55, up = y > 60, d = 28;
    var ring = document.createElement("span"); ring.className = "spot"; ring.style.setProperty("left", x + "px"); ring.style.setProperty("top", y + "px");
    var lab = document.createElement("span"); lab.className = "spot-label"; lab.textContent = "Rótulo";
    stage.appendChild(ring); stage.appendChild(lab);
    var lx = x + (left ? -1 : 1) * (18 + d), ly = y + (up ? -1 : 1) * (18 + d * 0.7), lw = lab.offsetWidth, lh = lab.offsetHeight;
    lab.style.setProperty("left", (left ? lx - lw : lx) + "px"); lab.style.setProperty("top", (up ? ly - lh : ly) + "px");
    var x0 = x + (left ? -1 : 1) * 13, y0 = y + (up ? -1 : 1) * 13, len = Math.hypot(lx - x0, ly - y0), ang = Math.atan2(ly - y0, lx - x0) * 180 / Math.PI;
    var line = document.createElement("span"); line.className = "spot-line";
    line.style.setProperty("left", x0 + "px"); line.style.setProperty("top", y0 + "px"); line.style.setProperty("width", len + "px"); line.style.setProperty("transform", "rotate(" + ang + "deg)");
    stage.appendChild(line);
  }
  function go(dir) {
    var t = S.task, i = S.step + dir;
    if (i < 0) return;
    if (i >= t.steps.length) {
      var nt = nextTask(t);
      if (nt) { openTask(nt, 0); return; }
      S.sheet.close("done"); return;   // «Terminado» cierra la hoja (R6.10)
    }
    S.step = i; if (S.clip === "playing") S.clip = "done";
    if (S.conn !== "cut") S.loadedStep = Math.max(S.loadedStep, i);
    paintGuide(dir);
  }
  function playClip() {
    S.step = 0; S.clip = "playing"; paintGuide();
    requestAnimationFrame(function () { requestAnimationFrame(function () { var b = S.sheet && $(".clip-bar i", S.sheet.el); if (b) b.classList.add("run"); }); });
    var done = function () { if (S.clip !== "playing" || !S.sheet) return; S.clip = "done"; paintGuide(); };
    if (still()) done(); else setTimeout(done, 3100);
  }
  function openAll() {
    var t = S.task, c = chapter(t.ch), ts = tasks().filter(function (x) { return x.ch === t.ch; });
    var body = '<div class="all-intro">' + lines([96, 86, 50]) + "</div>" + ts.map(function (x) {
      return '<section class="all-part" data-part="' + x.id + '">' + (x === t ? '<span class="flash"></span>' : "") + "<h3>" + title(x) + "</h3>" +
        (x.steps.some(function (s) { return s.other; }) ? '<div class="g-note">' + ic(S.device === "computer" ? "smartphone" : "monitor", "icon-s") + "Un paso es " + otherName().toLowerCase() + "</div>" : "") +
        "<ol>" + x.steps.map(function (s) { return '<li><div class="g-lines">' + lines(s.lines) + "</div></li>"; }).join("") + "</ol>" +
        Array.apply(null, Array(x.tips)).map(function (_, i) { return '<div class="g-tip">' + ic("lightbulb", "icon-s") + '<div class="g-lines">' + lines(i % 2 ? [80, 46] : [90]) + "</div></div>"; }).join("") + "</section>";
    }).join("");
    S.allSheet = FB.sheet({ title: esc(c.name), subtitle: "Todos los pasos", size: "full", body: body, onClose: function () { S.allSheet = null; } });
    setTimeout(function () { var p = S.allSheet && $('[data-part="' + t.id + '"]', S.allSheet.el); if (p) p.scrollIntoView({ block: "start" }); }, 340);
  }
  function onGuide(e) {
    var b = e.target.closest("[data-act],[data-step]"); if (!b) return;
    if (b.dataset.step) { var i = +b.dataset.step; if (i !== S.step) { var dir = i > S.step ? 1 : -1; S.step = i; paintGuide(dir); } return; }
    var a = b.dataset.act;
    if (a === "prev") go(-1); else if (a === "next") go(1); else if (a === "all") openAll(); else if (a === "clip") playClip();
  }

  /* ---------------- El dispositivo, volver y los casos ---------------- */
  function setDevice(d) {
    if (S.device === d) return;
    S.device = d; S.open = {}; S.open[tasks()[0].ch] = true; $("#pm-q").value = ""; setQuery("", true); paintDevice();
  }
  function paintDevice() { $$("[data-device]").forEach(function (b) { var on = b.dataset.device === S.device; b.classList.toggle("is-selected", on); b.setAttribute("aria-pressed", String(on)); }); }
  function back() { var f = FROM[S.from]; FB.toast(f.toast, { icon: "arrow-left" }); setTimeout(function () { location.href = f.href; }, 700); }
  function closeSheets() { if (S.allSheet) S.allSheet.close(); if (S.sheet) S.sheet.close(); S.sheet = S.allSheet = null; }
  function applyCase() {
    closeSheets();
    var pc = S.device === "phone", c = S.caseId;
    S.open = {}; S.open[tasks()[0].ch] = true; $("#pm-q").value = ""; S.query = ""; $('[data-act="clear"]').hidden = true;
    var pick = function (id, step) { var t = task(id); setTimeout(function () { openTask(t, Math.min(step, t.steps.length - 1)); if (c === "all") setTimeout(openAll, 60); }, 60); };
    if (c === "step") pick(pc ? "p1" : "c1", 0);
    else if (c === "other") pick(pc ? "p2" : "c1", 1);
    else if (c === "clip") pick(pc ? "p4" : "c5", 0);
    else if (c === "last-step") pick(pc ? "p3" : "c2", 1);
    else if (c === "last-task") pick(pc ? "p5" : "c6", 9);
    else if (c === "all") pick(pc ? "p2" : "c3", 0);
    else if (c === "search" || c === "search-none") { S.query = c === "search" ? "huella" : "tornado"; $("#pm-q").value = S.query; $('[data-act="clear"]').hidden = false; }
    paintDevice(); renderList();
  }
  function applyConn() {
    $(".pm-offline").hidden = S.conn === "online";
    document.body.classList.toggle("net-off", S.conn === "offline");
    $(".pm-tools .search").hidden = S.conn === "offline";
    if (S.conn === "cut") { S.loadedCh = S.task ? S.task.ch : "sign-in"; S.loadedStep = S.task ? S.step : 0; S.searchLoaded = !!S.query; } else S.searchLoaded = true;
    if (S.conn === "offline") closeSheets();
    renderList(); if (S.sheet) paintGuide();
  }
  function applyEnv() {
    var dev = $(".ph-device"), f = $(".test-frame");
    if (S.env === "test" && !f) dev.appendChild(FB.h('<div class="test-frame"><span>Ambiente de prueba · nada de esto es real</span></div>'));
    if (S.env !== "test" && f) f.remove();
    renderList();
  }
  function applyNotice() {
    var b = $(".blocker"); if (b) b.remove();
    if (S.notice !== "must-update") return;
    var el = FB.h('<div class="blocker"><div class="card raised"><div class="tile action" style="width:56px;height:56px;border-radius:16px;display:grid;place-items:center;background:var(--action-soft);color:var(--action-text)">' + ic("refresh-cw", "icon-l") +
      '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">Hay que actualizar <button type="button" class="help-q" data-help="El manual es de otra versión de la aplicación. Tarda unos segundos y no se pierde nada.">?</button></div><button type="button" class="btn btn-primary lg block">Actualizar</button></div></div>');
    $(".ph-device").appendChild(el); FB.decorate(el);
    $(".btn-primary", el).addEventListener("click", function () { location.reload(); });
  }
  function paintTheme() {
    var dark = window.FBTheme.get() === "dark", label = dark ? "Modo claro" : "Modo oscuro";
    $$(".theme-btn").forEach(function (b) { b.setAttribute("aria-pressed", String(dark)); b.setAttribute("aria-label", label); });
  }

  /* ---------------- El panel «Estados» (no es parte del diseño) ---------------- */
  function statesPanel() {
    var dev = $(".ph-device"), tab = FB.h('<button class="mock-states-tab" title="Estados de la maqueta">Estados</button>');
    dev.appendChild(tab);
    tab.addEventListener("click", function () {
      var old = $(".mock-states"); if (old) { old.remove(); return; }
      var groups = [
        { id: "caseId", label: "Caso", options: [["index", "Las tareas"], ["step", "Un paso (con marca)"], ["other", "Paso en el otro dispositivo"], ["clip", "Una tarea con clip"], ["last-step", "Último paso: «Siguiente: …»"], ["last-task", "Última tarea: «Terminado»"], ["all", "Todos los pasos"], ["search", "Buscar «huella»"], ["search-none", "Buscar sin resultados"]] },
        { id: "device", label: "Dispositivo", options: [["phone", "Celular (el que se usa)"], ["computer", "Computadora"]] },
        { id: "from", label: "Se abrió desde", options: [["more", "Más → Manual"], ["entrance", "La entrada (sin haber entrado)"], ["sale", "Vender"], ["none", "La dirección escrita (sin origen)"]] },
        { id: "conn", label: "Conexión", options: [["online", "En línea"], ["cut", "Se cortó con el manual abierto"], ["offline", "Sin conexión al abrirlo"]] },
        { id: "notice", label: "Avisos", options: [["none", "Ninguno"], ["must-update", "El manual es de otra versión"]] },
        { id: "env", label: "Ambiente", options: [["prod", "Producción"], ["test", "Ambiente de prueba"]] },
        { id: "theme", label: "Modo", options: [["device", "Como el dispositivo"], ["light", "Claro"], ["dark", "Oscuro"]] },
        { id: "palette", label: "Paleta", options: window.FBPalette.list }
      ];
      var cur = { theme: window.FBTheme.source() === "device" ? "device" : window.FBTheme.get(), palette: window.FBPalette.get() };
      var p = FB.h('<div class="mock-states"><h4>Estados de la maqueta <button aria-label="Cerrar">×</button></h4></div>');
      groups.forEach(function (g) {
        var v = g.id in cur ? cur[g.id] : S[g.id];
        p.insertAdjacentHTML("beforeend", "<label>" + g.label + '</label><select data-g="' + g.id + '">' + g.options.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>");
      });
      p.insertAdjacentHTML("beforeend", "<p>No es parte del diseño: sirve para ver cada estado sin servidor.</p>");
      dev.appendChild(p);
      $("h4 button", p).addEventListener("click", function () { p.remove(); });
      $$("select", p).forEach(function (s) {
        s.addEventListener("change", function () {
          var g = s.dataset.g, v = s.value;
          if (g === "theme") { window.FBTheme.set(v); return; }
          if (g === "palette") { window.FBPalette.set(v); return; }
          p.remove();
          if (g === "device") { S.device = v; applyCase(); return; }
          S[g] = v;
          if (g === "caseId") { if (S.conn === "offline") S.conn = "online"; applyConn(); applyCase(); }
          else if (g === "from") $("[data-back-label]").textContent = FROM[S.from].label;
          else if (g === "conn") applyConn();
          else if (g === "notice") applyNotice();
          else if (g === "env") applyEnv();
        });
      });
    });
  }

  /* ---------------- Arranque ---------------- */
  function start() {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var st = FB.state || {};
    S.env = q.get("env") === "test" || st.env === "test" ? "test" : "prod";
    S.conn = ["online", "cut", "offline"].indexOf(q.get("net")) >= 0 ? q.get("net") : (st.conn === "offline" || st.conn === "red" || st.conn === "limit" || st.conn === "nowork") ? "offline" : "online";
    $("[data-back-label]").textContent = FROM[S.from].label;
    paintTheme(); document.addEventListener("themechange", paintTheme);
    applyConn(); applyCase(); applyEnv(); applyNotice(); statesPanel();
    FB.decorate($("#screen"));

    $(".pm .theme-btn").addEventListener("click", function () { window.FBTheme.toggle(); });
    $$("[data-device]").forEach(function (b) { b.addEventListener("click", function () { setDevice(b.dataset.device); }); });
    $('[data-act="back"]').addEventListener("click", back);
    var input = $("#pm-q");
    input.addEventListener("input", function () { setQuery(input.value); });
    $('[data-act="clear"]').addEventListener("click", function (e) { e.preventDefault(); input.value = ""; setQuery("", true); });
    $("[data-list]").addEventListener("click", function (e) {
      var ch = e.target.closest("[data-ch]");
      if (ch) {
        var id = ch.dataset.ch; S.open[id] = !S.open[id];
        ch.setAttribute("aria-expanded", String(S.open[id]));
        var body = ch.nextElementSibling; body.hidden = !S.open[id];
        if (S.open[id]) { body.classList.remove("is-in"); void body.offsetWidth; body.classList.add("is-in"); }
        return;
      }
      var tk = e.target.closest("[data-task]");
      if (tk) { var t = task(tk.dataset.task); openTask(t, tk.classList.contains("res") ? 1 % t.steps.length : 0); }
    });
  }
  document.addEventListener("fb:ready", start);
})();
