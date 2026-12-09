/* El manual en la computadora (00 · R6, E32 a E39, E53). Solo la estructura: los títulos son
   marcadores («¿Pregunta de la tarea 1?») y el texto, líneas grises (content.js). La pantalla no
   lee la sesión ni muestra nada del negocio (R6.2). Teclas (00 · R2): Alt C Computadora, Alt L
   Celular, Alt R Volver, Alt V Ver el clip, Alt T Todos los pasos, Alt A Anterior, Alt S Siguiente;
   «/» buscar, ← → pasar de paso con el buscador vacío, ↑ ↓ y Enter en lo encontrado, Esc cierra
   «Todos los pasos» o borra lo buscado (nunca saca del manual). Alt O, el sol y la luna, es del kit. */
(function () {
  "use strict";
  var M = window.MANUAL, FB, $, $$;
  var q = new URLSearchParams(location.search);
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var FROM = {
    entrance: { label: "Volver a la entrada", href: "../sign-in/index.html" },
    sale: { label: "Volver a Vender", href: "../sale/index.html" },
    more: { label: "Volver a Vender", href: "../sale/index.html" },
    none: { label: "Ir a Ferrebress", href: "../sale/index.html" }
  };
  var S = {
    device: q.get("d") === "phone" ? "phone" : "computer",
    task: null, step: 0, all: false, query: "", open: {}, hit: -1,
    from: FROM[q.get("from")] ? q.get("from") : "entrance",
    conn: "online", env: "prod", notice: q.get("notice") || "none", caseId: q.get("case") || "step",
    loadedCh: null, searchLoaded: true, clip: "idle"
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
  function lines(ws, cls) { return ws.map(function (w) { return '<span class="ln' + (cls ? " " + cls : "") + '" style="width:' + w + '%"></span>'; }).join(""); }
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function otherName() { return S.device === "computer" ? "En el celular" : "En la computadora"; }

  /* ---------------- El índice (R6.4, R6.9) ---------------- */
  function renderList() {
    var box = $("[data-list]");
    if (S.conn === "offline") { box.innerHTML = ""; return; }
    if (S.query.length >= 2) { renderResults(box); return; }
    var html = "";
    M.chapters.forEach(function (c) {
      if (!c.written) return;
      var ts = tasks().filter(function (t) { return t.ch === c.id; });
      if (!ts.length) return;
      var open = !!S.open[c.id];
      html += '<div class="ch"><button type="button" class="ch-head" data-ch="' + c.id + '" aria-expanded="' + open + '"><span class="tile">' + ic(c.icon, "icon-s") + '</span><span class="grow">' + esc(c.name) + '</span><span class="n">' + ts.length + "</span>" + ic("chevron-down", "icon-s chev") + "</button>" +
        '<ul class="ch-body"' + (open ? "" : " hidden") + ">" + ts.map(function (t) {
          return '<li><button type="button" class="task' + (S.task === t ? " is-active" : "") + '" data-task="' + t.id + '"' + (S.task === t ? ' aria-current="true"' : "") + '><span class="ttl">' + title(t) + "</span>" + (t.mark ? '<span class="mark-tag">Marca</span>' : "") + "</button></li>";
        }).join("") + "</ul></div>";
    });
    // Lo que lleva a otro capítulo (R6.4): un renglón que abre la tarea de ese capítulo
    M.chapters.forEach(function (c) {
      if (!c.to || !c.to[S.device]) return;
      var t = task(c.to[S.device]);
      html += '<div class="ch"><button type="button" class="ch-head" data-task="' + t.id + '"><span class="tile">' + ic(c.icon, "icon-s") + '</span><span class="grow">' + esc(c.name) + '</span><span class="n">En «' + esc(chapter(t.ch).name) + "»</span></button></div>";
    });
    var soon = M.chapters.filter(function (c) { return !c.written && !c.to; });
    var so = !!S.open.__soon;
    html += '<div class="ch ch-soon"><button type="button" class="ch-head" data-ch="__soon" aria-expanded="' + so + '"><span class="tile muted">' + ic("hourglass", "icon-s") + '</span><span class="grow">Próximos capítulos</span><span class="n">' + soon.length + "</span>" + ic("chevron-down", "icon-s chev") + "</button>" +
      '<ul class="ch-body soon-list"' + (so ? "" : " hidden") + ">" + soon.map(function (c) { return "<li>" + ic(c.icon, "icon-s") + '<span class="grow">' + esc(c.name) + '</span><span class="soon">Pronto</span></li>'; }).join("") + "</ul></div>";
    box.innerHTML = html;
    var act = $(".task.is-active", box); if (act) act.scrollIntoView({ block: "nearest" });
  }

  /* ---------------- El buscador (R6.6, R7.4) ---------------- */
  function search(text) {
    var words = norm(text).split(/\s+/).filter(Boolean);
    return tasks().filter(function (t) { return words.every(function (w) { return norm(t.words + " " + title(t)).indexOf(w) >= 0; }); });
  }
  function renderResults(box) {
    if (S.conn === "cut" && !S.searchLoaded) { box.innerHTML = '<div class="mn-empty">' + ic("wifi-off", "icon") + "<div>Sin conexión</div></div>"; return; }
    var found = search(S.query), html = "", n = 0;
    M.chapters.forEach(function (c) {
      var ts = found.filter(function (t) { return t.ch === c.id; });
      if (!ts.length) return;
      html += '<div class="res-group"><span class="group-head">' + esc(c.name) + '</span><span class="quieter">' + ts.length + (ts.length === 1 ? " encontrada" : " encontradas") + "</span></div>";
      ts.forEach(function (t) {
        html += '<button type="button" class="res" data-task="' + t.id + '" data-hit="' + (n++) + '"><span class="ttl">' + title(t) + '</span><span class="frag"><span class="ln" style="width:22%"></span><mark>' + esc(S.query) + '</mark><span class="ln" style="width:38%"></span></span></button>';
      });
    });
    // En el ambiente de pruebas, también los capítulos que faltan, con «Pronto» (técnico · el buscador)
    if (S.env === "test") M.chapters.filter(function (c) { return !c.written && !c.to && norm(c.name).indexOf(norm(S.query)) >= 0; }).forEach(function (c) {
      html += '<div class="res-soon">' + ic(c.icon, "icon-s") + '<span class="grow">' + esc(c.name) + '</span><span class="soon">Pronto</span></div>';
    });
    box.innerHTML = html || '<div class="mn-empty">No encontré «' + esc(S.query) + "»</div>";
    S.hit = -1;
  }
  function markHit(i) {
    var rows = $$(".res"); if (!rows.length) return;
    S.hit = Math.max(0, Math.min(rows.length - 1, i));
    rows.forEach(function (r, k) { r.classList.toggle("is-marked", k === S.hit); });
    rows[S.hit].scrollIntoView({ block: "nearest" });
  }
  function setQuery(v, now) {
    S.query = v.slice(0, 60);
    $(".mn-clear").hidden = !S.query;
    clearTimeout(timer);
    if (now) renderList(); else timer = setTimeout(renderList, 150);
  }

  /* ---------------- El paso a paso ---------------- */
  function shotHtml(t, st, i) {
    var dev = st.other ? (t.device === "computer" ? "phone" : "computer") : t.device;
    var missing = S.conn === "cut" && i > S.loadedStep + 1 && S.task === t;
    if (missing) return '<div class="shot is-missing' + (dev === "phone" ? " phone" : "") + '"><div class="miss">' + ic("wifi-off", "icon-l") + "Sin conexión</div></div>";
    var main = '<div class="s-main"><span class="blk" style="width:46%"></span><span class="blk big"></span><span class="blk" style="width:80%"></span><span class="blk" style="width:64%"></span></div>';
    return '<div class="shot' + (dev === "phone" ? " phone" : "") + '" data-shot><div class="s-side"></div>' + main + (dev === "phone" ? '<div class="s-foot"></div>' : "") +
      '<span class="s-label">' + ic("image", "icon-s") + "Captura</span>" +
      (t.clip && i === 0 && S.clip !== "idle" ? '<div class="clip-cover" data-clip><span class="clip-bar"><i' + (S.clip === "done" ? ' style="transform:scaleX(1)"' : "") + '></i></span>' + (S.clip === "playing" ? '<span class="clip-tag">' + ic("play", "icon-s") + "Clip · sin sonido</span>" : "") + "</div>" : "") +
      "</div>";
  }
  function renderGuide(dir) {
    var g = $("[data-guide]");
    if (S.conn === "offline") { g.innerHTML = needInternet(); return; }
    if (S.all) { renderAll(g); return; }
    var t = S.task;
    if (S.conn === "cut" && t.ch !== S.loadedCh) {
      g.innerHTML = '<div class="mn-need"><div class="empty"><div class="badge">' + ic("wifi-off", "icon-l") + '</div><div class="t-section">Sin conexión</div><p class="quiet">Vuelve sola con internet.</p></div></div>';
      return;
    }
    var st = t.steps[S.step], last = S.step === t.steps.length - 1, nt = nextTask(t), c = chapter(t.ch);
    var tipAt = Math.min(S.step, t.tips - 1);
    var nextLabel = !last ? "Siguiente" : nt ? "Siguiente: " + title(nt) : "Terminado";
    g.innerHTML =
      '<div class="g-head"><div class="grow"><div class="g-ch">' + ic(c.icon, "icon-s") + esc(c.name) + '</div><h2 class="g-title">' + title(t) + (t.mark ? '<span class="mark-tag">Marca</span>' : "") + "</h2></div>" +
        '<button type="button" class="btn sm" data-act="all" data-key="T">' + ic("list-ordered", "icon-s") + "Todos los pasos</button></div>" +
      '<div class="g-progress"><span class="where">Paso ' + (S.step + 1) + " de " + t.steps.length + "</span>" +
        (st.other ? '<span class="pill other-pill">' + ic(S.device === "computer" ? "smartphone" : "monitor", "icon-s") + otherName() + "</span>" : "") +
        '<div class="track" role="group" aria-label="Pasos">' + t.steps.map(function (s, i) { return '<button type="button" class="seg' + (i < S.step ? " done" : i === S.step ? " on" : "") + '" data-step="' + i + '" aria-label="Paso ' + (i + 1) + '"></button>'; }).join("") + "</div></div>" +
      '<div class="g-main' + (dir ? (dir < 0 ? " step-in-prev" : " step-in-next") : "") + '"><div class="g-stage" data-stage>' + shotHtml(t, st, S.step) + "</div>" +
        '<div class="g-side"><div class="g-step"><span class="num">' + (S.step + 1) + '</span><div class="g-lines">' + lines(st.lines) + "</div></div>" +
        (t.tips > 0 ? '<div class="g-tip">' + ic("lightbulb", "icon-s") + '<div class="g-lines">' + lines(tipAt % 2 ? [84, 52] : [90, 60]) + "</div></div>" : "") +
        "</div></div>" +
      '<div class="g-foot"><button type="button" class="btn" data-act="prev" data-key="A"' + (S.step === 0 ? " disabled" : "") + ">" + ic("arrow-left", "icon-s") + "Anterior</button>" +
        (t.clip ? '<button type="button" class="btn btn-soft" data-act="clip" data-key="V">' + ic("circle-play", "icon-s") + (S.clip === "done" ? "Ver cómo se hace" : "Ver el clip") + "</button>" : "") +
        '<span class="spacer"></span>' +
        '<button type="button" class="btn btn-primary lg" data-act="next" data-key="S"><span class="lbl">' + nextLabel + "</span>" + (last && !nt ? ic("check", "icon-s") : ic("arrow-right", "icon-s")) + "</button></div>";
    FB.decorate(g);
    placeSpot(st);
  }
  function placeSpot(st) {
    var stage = $("[data-stage]"), shot = $("[data-shot]", stage);
    if (!stage || !shot || S.clip === "playing" && S.step === 0 && S.task.clip) return;
    var sr = stage.getBoundingClientRect(), r = shot.getBoundingClientRect();
    var x = r.left - sr.left + r.width * st.spot[0] / 100, y = r.top - sr.top + r.height * st.spot[1] / 100;
    var left = x > sr.width * 0.6, up = y > 70, d = 42;
    var ring = document.createElement("span"); ring.className = "spot";
    ring.style.setProperty("left", x + "px"); ring.style.setProperty("top", y + "px");
    var lab = document.createElement("span"); lab.className = "spot-label"; lab.textContent = "Rótulo";
    stage.appendChild(ring); stage.appendChild(lab);
    var lx = x + (left ? -1 : 1) * (20 + d), ly = y + (up ? -1 : 1) * (20 + d * 0.7);
    var lw = lab.offsetWidth, lh = lab.offsetHeight;
    lab.style.setProperty("left", (left ? lx - lw : lx) + "px"); lab.style.setProperty("top", (up ? ly - lh : ly) + "px");
    // La línea: del borde del aro a la esquina del rótulo
    var x0 = x + (left ? -1 : 1) * 14, y0 = y + (up ? -1 : 1) * 14;
    var len = Math.hypot(lx - x0, ly - y0), ang = Math.atan2(ly - y0, lx - x0) * 180 / Math.PI;
    var line = document.createElement("span"); line.className = "spot-line";
    line.style.setProperty("left", x0 + "px"); line.style.setProperty("top", y0 + "px"); line.style.setProperty("width", len + "px"); line.style.setProperty("transform", "rotate(" + ang + "deg)");
    stage.appendChild(line);
  }

  /* ---------------- «Todos los pasos»: el capítulo entero (R6.5) ---------------- */
  function renderAll(g) {
    var t = S.task, c = chapter(t.ch), ts = tasks().filter(function (x) { return x.ch === t.ch; });
    g.innerHTML = '<div class="all"><div class="g-head"><div class="grow"><div class="g-ch">' + ic(c.icon, "icon-s") + 'Todos los pasos</div><h2 class="g-title">' + esc(c.name) + "</h2></div>" +
      '<button type="button" class="btn sm" data-act="all" data-key="T">' + ic("arrow-left", "icon-s") + "Volver al paso a paso</button></div>" +
      '<div class="all-scroll"><div class="all-intro">' + lines([96, 88, 54]) + "</div>" +
      ts.map(function (x) {
        return '<section class="all-part" data-part="' + x.id + '">' + (x === t ? '<span class="flash"></span>' : "") + "<h3>" + title(x) + (x.mark ? ' <span class="pill pine">Marca</span>' : "") + "</h3>" +
          (x.steps.some(function (s) { return s.other; }) ? '<div class="g-note">' + ic(S.device === "computer" ? "smartphone" : "monitor", "icon-s") + "Un paso es " + otherName().toLowerCase() + "</div>" : "") +
          "<ol>" + x.steps.map(function (s) { return '<li><div class="g-lines">' + lines(s.lines) + "</div></li>"; }).join("") + "</ol>" +
          Array.apply(null, Array(x.tips)).map(function (_, i) { return '<div class="g-tip">' + ic("lightbulb", "icon-s") + '<div class="g-lines">' + lines(i % 2 ? [80, 46] : [90]) + "</div></div>"; }).join("") +
          "</section>";
      }).join("") + "</div></div>";
    FB.decorate(g);
    var part = $('[data-part="' + t.id + '"]', g); if (part) part.scrollIntoView({ block: "start" });
  }

  function needInternet() {
    return '<div class="mn-need"><div class="empty"><div class="badge">' + ic("wifi-off", "icon-l") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center">El manual necesita internet <button type="button" class="help-q" data-help="No se guarda en el dispositivo. Se abre solo cuando vuelve internet.">?</button></div></div></div>';
  }

  /* ---------------- Acciones ---------------- */
  function openTask(t, step) {
    if (S.device !== t.device) S.device = t.device;
    S.task = t; S.step = step || 0; S.all = false; S.clip = "idle"; S.open[t.ch] = true;
    if (S.conn !== "cut") S.loadedStep = S.step;
    renderList(); renderGuide(); paintDevice();
  }
  function go(dir) {
    var t = S.task, i = S.step + dir;
    if (i < 0) return;
    if (i >= t.steps.length) {
      var nt = nextTask(t);
      if (nt) { openTask(nt, 0); return; }
      FB.toast("Terminaste el manual", { ok: true }); return;
    }
    S.step = i; S.clip = S.clip === "playing" ? "done" : S.clip;
    if (S.conn !== "cut") S.loadedStep = Math.max(S.loadedStep, i);
    renderList(); renderGuide(dir);
  }
  function setDevice(d) {
    if (S.device === d) return;
    S.device = d; S.all = false; S.open = {}; S.query = ""; $("#mn-q").value = ""; $(".mn-clear").hidden = true;
    var first = tasks()[0]; S.task = first; S.step = 0; S.clip = "idle"; S.open[first.ch] = true; S.loadedStep = 0;
    paintDevice(); renderList(); renderGuide();
  }
  function paintDevice() {
    $$("[data-device]").forEach(function (b) { var on = b.dataset.device === S.device; b.classList.toggle("is-selected", on); b.setAttribute("aria-pressed", String(on)); });
  }
  function playClip() {
    if (S.step !== 0) { S.step = 0; renderGuide(-1); }
    S.clip = "playing"; renderGuide();
    requestAnimationFrame(function () { requestAnimationFrame(function () { var b = $(".clip-bar i"); if (b) b.classList.add("run"); }); });
    var done = function () { if (S.clip !== "playing") return; S.clip = "done"; renderGuide(); };
    if (reduced || document.body.classList.contains("motion-off")) done(); else setTimeout(done, 3100);
  }
  function back() {
    var f = FROM[S.from];
    FB.toast(f.label.replace("Volver a", "Vuelve a").replace("Ir a", "Va a") + ", donde estabas", { icon: "arrow-left" });
    setTimeout(function () { location.href = f.href; }, 700);
  }

  /* ---------------- Casos de la maqueta ---------------- */
  function applyCase() {
    var d = S.device, l = tasks(d);
    S.query = ""; $("#mn-q").value = ""; $(".mn-clear").hidden = true; S.all = false; S.open = {}; S.clip = "idle";
    var pick = function (id, step) { S.task = task(id) && task(id).device === d ? task(id) : l[0]; S.step = Math.min(step || 0, S.task.steps.length - 1); S.open[S.task.ch] = true; };
    var c = S.caseId, pc = d === "phone";
    if (c === "other") pick(pc ? "p2" : "c1", 1);
    else if (c === "last-step") pick(pc ? "p3" : "c2", 1);
    else if (c === "last-task") pick(pc ? "p5" : "c6", 9);
    else if (c === "all") { pick(pc ? "p2" : "c3", 0); S.all = true; }
    else if (c === "clip") pick(pc ? "p4" : "c1", 0);
    else pick(pc ? "p1" : "c1", 0);
    S.loadedCh = S.task.ch; S.loadedStep = S.step;
    if (c === "search" || c === "search-none") { S.query = c === "search" ? "huella" : "tornado"; $("#mn-q").value = S.query; $(".mn-clear").hidden = false; }
    paintDevice(); renderList(); renderGuide();
  }
  function applyConn() {
    $(".mn-offline").hidden = S.conn === "online";
    $(".mn-body").classList.toggle("is-offline", S.conn === "offline");
    document.body.classList.toggle("net-off", S.conn === "offline");
    if (S.conn === "cut") { S.loadedCh = S.task.ch; S.loadedStep = S.step; S.searchLoaded = !!S.query; } else S.searchLoaded = true;
    renderList(); renderGuide();
  }
  function applyEnv() {
    var f = $(".test-frame");
    if (S.env === "test" && !f) document.body.appendChild(FB.h('<div class="test-frame"><span>Ambiente de prueba · nada de esto es real</span></div>'));
    if (S.env !== "test" && f) f.remove();
    renderList();
  }
  function applyNotice() {
    var b = $(".blocker"); if (b) b.remove();
    if (S.notice !== "must-update") return;
    var el = FB.h('<div class="blocker"><div class="card raised"><div class="tile lg" style="width:56px;height:56px;border-radius:16px;background:var(--action-soft);color:var(--action-text)">' + ic("refresh-cw", "icon-l") +
      '</div><div class="t-section" style="display:flex;gap:8px;align-items:center">Hay que actualizar para seguir <button type="button" class="help-q" data-help="El manual es de otra versión de la aplicación. Actualizar tarda unos segundos y no se pierde nada.">?</button></div><button type="button" class="btn btn-primary lg" data-key="A">Actualizar</button></div></div>');
    document.body.appendChild(el); FB.decorate(el);
    $(".btn-primary", el).addEventListener("click", function () { location.reload(); });
  }
  function paintBack() { $("[data-back-label]").textContent = FROM[S.from].label; }
  function paintTheme() {
    var dark = window.FBTheme.get() === "dark", label = dark ? "Modo claro" : "Modo oscuro", b = $(".mn .theme-btn");
    b.setAttribute("aria-pressed", String(dark)); b.setAttribute("aria-label", label); b.title = label;
  }

  /* ---------------- El panel «Estados» (no es parte del diseño) ---------------- */
  function statesPanel() {
    var tab = FB.h('<button class="mock-states-tab" title="Estados de la maqueta">Estados</button>');
    document.body.appendChild(tab);
    tab.addEventListener("click", function () {
      var old = $(".mock-states"); if (old) { old.remove(); return; }
      var groups = [
        { id: "caseId", label: "Caso", options: [["step", "Un paso (con marca y clip)"], ["other", "Paso en el otro dispositivo"], ["clip", "Una tarea con clip"], ["last-step", "Último paso: «Siguiente: …»"], ["last-task", "Última tarea: «Terminado»"], ["all", "Todos los pasos"], ["search", "Buscar «huella»"], ["search-none", "Buscar sin resultados"]] },
        { id: "device", label: "Dispositivo", options: [["computer", "Computadora (el que se usa)"], ["phone", "Celular"]] },
        { id: "from", label: "Se abrió desde", options: [["entrance", "La entrada (sin haber entrado)"], ["sale", "Vender"], ["more", "Más → Manual (estaba en Vender)"], ["none", "La dirección escrita (sin origen)"]] },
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
      document.body.appendChild(p);
      $("h4 button", p).addEventListener("click", function () { p.remove(); });
      $$("select", p).forEach(function (s) {
        s.addEventListener("change", function () {
          var g = s.dataset.g, v = s.value;
          if (g === "theme") { window.FBTheme.set(v); return; }
          if (g === "palette") { window.FBPalette.set(v); return; }
          S[g] = v;
          if (g === "caseId") { if (S.conn === "offline") S.conn = "online"; applyCase(); applyConn(); }
          else if (g === "device") { S.device = ""; setDevice(v); }
          else if (g === "from") paintBack();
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
    if (q.get("d") !== "phone") S.device = "computer";
    paintBack(); paintTheme(); applyCase(); applyConn(); applyEnv(); applyNotice(); statesPanel();
    FB.decorate(document);
    document.addEventListener("themechange", paintTheme);

    $(".mn .theme-btn").addEventListener("click", function () { window.FBTheme.toggle(); });
    $$("[data-device]").forEach(function (b) { b.addEventListener("click", function () { setDevice(b.dataset.device); }); });
    $('[data-act="back"]').addEventListener("click", back);
    var input = $("#mn-q");
    input.addEventListener("input", function () { setQuery(input.value); });
    $('[data-act="clear"]').addEventListener("click", function () { input.value = ""; setQuery("", true); input.focus(); });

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
      if (tk) {
        var fromSearch = !!tk.closest(".res");
        openTask(task(tk.dataset.task), fromSearch ? 1 % task(tk.dataset.task).steps.length : 0);
        if (fromSearch) { input.value = ""; setQuery("", true); }
      }
    });
    $("[data-guide]").addEventListener("click", function (e) {
      var b = e.target.closest("[data-act],[data-step],[data-clip]"); if (!b) return;
      if (b.dataset.step) { var i = +b.dataset.step, dir = i > S.step ? 1 : -1; if (i !== S.step) { S.step = i; renderList(); renderGuide(dir); } return; }
      if (b.hasAttribute("data-clip")) { if (S.clip !== "playing") playClip(); return; }
      var a = b.dataset.act;
      if (a === "prev") go(-1);
      else if (a === "next") go(1);
      else if (a === "all") { S.all = !S.all; renderList(); renderGuide(); }
      else if (a === "clip") playClip();
    });
    window.addEventListener("resize", function () { if (!S.all) renderGuide(); });

    // Las teclas propias (00 · R2): las Alt las resuelve el kit con data-key
    FB.onKey = function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || FB.top() || $(".blocker")) return false;
      var inText = document.activeElement === input;
      if (e.key === "/" && !inText) { input.focus(); input.select(); return true; }
      if (e.key === "Escape") {
        if (S.all) { S.all = false; renderList(); renderGuide(); return true; }
        if (input.value) { input.value = ""; setQuery("", true); return true; }
        return false;
      }
      if (S.query.length >= 2 && $(".res")) {
        if (e.key === "ArrowDown") { markHit(S.hit + 1); return true; }
        if (e.key === "ArrowUp") { markHit(S.hit - 1); return true; }
        if (e.key === "Enter" && S.hit >= 0) { $$(".res")[S.hit].click(); return true; }
      }
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !input.value && !S.all && S.conn !== "offline") { go(e.key === "ArrowLeft" ? -1 : 1); return true; }
      return false;
    };
    // En la computadora el cursor arranca en el buscador (R2.2)
    if (S.conn !== "offline") setTimeout(function () { input.focus({ preventScroll: true }); }, 30);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
