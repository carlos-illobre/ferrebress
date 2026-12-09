/* Versión 2 · Más → Administración en la computadora (06 · pantalla 1): los ajustes para todos.
   Tres columnas: los grupos (Alt + G y después la letra del grupo, sin Alt: R1.8), los ajustes del grupo (↑ ↓ los
   recorren, ← → cambian la opción, Enter va al número) y, a la derecha, lo que conviene saber de ese grupo, quién
   lo puede cambiar y lo último que se cambió. Se guarda al cambiar, con «Deshacer» (R2.1). */
(function () {
  "use strict";
  var A = FB2.adm, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, cur = A.GROUPS[0], groupKeys = false;
  var never = S["case"] === "never" && FB2.offline();

  FB2.screen({
    id: "administration", part: "more", tab: "administration", tabs: A.tabs(), title: "Administración", icon: "toolbox",
    sub: "Los ajustes para todos: lo que se fija acá vale en todos los dispositivos del negocio.",
    cases: [["conflict", "Otra persona lo cambió recién"], ["super", "Entró el Superadministrador"], ["savefail", "No se pudo recalcular los precios"], ["never", "Sin conexión, sin haberla abierto (con «Sin conexión»)"]],
    dots: function () {
      return [{ label: "Ir a los grupos", icon: "text-bullet-list-square", key: "G", act: focusGroups },
        { label: "Ver los cambios en Quién hizo qué", icon: "history", key: "Q", perm: "Ver quién hizo qué", act: function () { FB2.go("audit-log"); } }];
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function build() {
    F.page.classList.add("noscroll");
    if (never) {
      F.page.innerHTML = '<div class="card ad-never"><div class="empty"><div class="art">' + icon("cloud-off") + '</div><h3>Hace falta conexión para ver los ajustes</h3><p>Están en el servidor y este dispositivo todavía no los vio nunca. Cuando vuelva la conexión, se ven solos.</p><button class="btn" data-a="retry">' + icon("arrow-clockwise") + "Reintentar</button></div></div>";
      FB2.iconize(F.page); F.page.querySelector("[data-a=retry]").onclick = function (e) { FB2.busy(e.currentTarget, { label: "Probando la conexión…", ms: 1200 }).then(function () { FB2.toast("Todavía sin conexión.", { kind: "warn" }); }); };
      return;
    }
    F.page.innerHTML = '<div class="ad' + (FB2.offline() ? " net-gray" : "") + '">' +
      '<nav class="card ad-groups" aria-label="Los grupos"><button class="ad-gh" data-key="G" data-a="groups">' + icon("text-bullet-list-square", "ic-16") + "<b>Grupos</b><span class=\"hint\">Alt + G y la letra</span></button><div class=\"ad-gl scroll-thin\"></div></nav>" +
      '<section class="card ad-panel"><header class="ad-ph"></header><div class="ad-rows scroll-thin"></div></section>' +
      '<aside class="ad-aside scroll-thin"></aside></div>';
    FB2.iconize(F.page);
    F.page.querySelector("[data-a=groups]").onclick = focusGroups;
    drawGroups(); drawPanel(); drawAside();
  }
  function drawGroups() {
    var box = F.page.querySelector(".ad-gl");
    box.innerHTML = A.GROUPS.map(function (g) {
      return '<button class="ad-g' + (g === cur ? " sel" : "") + '" data-g="' + g.id + '" aria-current="' + (g === cur) + '">' + icon(g === cur ? g.icon + "-f" : g.icon) +
        '<span class="ad-gt"><b>' + esc(g.name) + '</b><span class="hint">' + esc(g.id === "ai" ? (FB2.adm.AI.on ? "Prendida" : "Apagada") + " · " + A.usd(A.AI.spent()) + " de US$ " + A.AI.cap + " este mes" : g.sum) + '</span></span><span class="ad-k">' + g.key + "</span></button>";
    }).join("");
    FB2.iconize(box);
    FB2.$$("[data-g]", box).forEach(function (b) { b.onclick = function () { pick(b.dataset.g); }; });
  }
  function pick(id, keepKeys) {
    cur = A.GROUPS.filter(function (g) { return g.id === id; })[0] || cur;
    if (!keepKeys) groupKeys = false;
    F.page.querySelector(".ad").classList.toggle("keys", groupKeys);
    drawGroups(); drawPanel(); drawAside();
  }
  function rowHtml(it) {
    if (it.head) return '<h3 class="ad-sub">' + esc(it.head) + "</h3>";
    var stacked = ["quick", "pay", "plans", "cats", "arca"].indexOf(it.type) >= 0 || it.wide;
    var meta = [A.rangeText(it), A.defText(it), it.since].filter(Boolean).join(" · ");
    return '<div class="ad-row' + (stacked ? " stacked" : "") + '" data-row data-id="' + it.id + '"><div class="st-t"><b>' + esc(it.name) + "</b>" + (it.desc ? '<p class="muted">' + esc(it.desc) + "</p>" : "") +
      (meta ? '<span class="hint">' + esc(meta) + "</span>" : "") + (it.go && it.type === "number" ? ' <button class="link" data-link2="' + it.go[0] + '">' + esc(it.go[1]) + "</button>" : "") + "</div>" +
      '<div class="st-ctl">' + A.control(it) + "</div></div>";
  }
  function drawPanel() {
    var head = F.page.querySelector(".ad-ph"), rows = F.page.querySelector(".ad-rows");
    head.innerHTML = '<span class="ad-pi">' + icon(cur.icon + "-f", "ic-24") + '</span><div><h2>' + esc(cur.name) + '</h2><p class="muted">' + esc(cur.sum) + "</p></div>";
    rows.innerHTML = A.permNote("Cambiar los ajustes") + cur.items.map(rowHtml).join("");
    FB2.iconize(head); FB2.iconize(rows);
    FB2.$$(".ad-row", rows).forEach(function (r) {
      var it = A.setting(r.dataset.id);
      A.wire(r, it, { redraw: redrawRow, findRow: function (id) { return rows.querySelector('[data-id="' + id + '"]'); }, group: function (g) { pick(g); }, onSaved: function () { if (cur.id === "ai") drawGroups(); } });
      r.addEventListener("click", function (e) { if (e.target.closest("button, input")) return; var i = r.querySelector("input:not(:disabled)"); if (i) i.focus(); });
      var l2 = r.querySelector("[data-link2]"); if (l2) l2.onclick = function () { FB2.go(l2.dataset.link2); };
    });
  }
  function redrawRow(it) {
    it = it || null;
    var rows = F.page.querySelector(".ad-rows"), marked = FB2.marked(), mid = marked && marked.dataset.id;
    var keep = {}; FB2.$$(".bb-msg", rows).forEach(function (m) { var r = m.closest(".ad-row"); if (r && m.innerHTML) keep[r.dataset.id] = m.innerHTML; });
    var st = rows.scrollTop; drawPanel(); rows.scrollTop = st;
    Object.keys(keep).forEach(function (id) { var r = rows.querySelector('[data-id="' + id + '"]'); if (r) { var b = document.createElement("div"); b.className = "bb-msg"; b.innerHTML = keep[id]; r.querySelector(".st-ctl").appendChild(b); } });
    if (mid) FB2.setMark(rows.querySelector('[data-id="' + mid + '"]'));
    drawGroups();
  }
  function drawAside() {
    var box = F.page.querySelector(".ad-aside"), can = FB2.can("Cambiar los ajustes");
    box.innerHTML = '<div class="coach">' + icon("lightbulb") + "<b>" + esc(cur.name) + "</b><p>" + esc(cur.help) + "</p></div>" +
      '<div class="card ad-card"><h3>' + icon("people", "ic-16") + "Vale para todos</h3><p class=\"muted\">Se guarda al cambiarlo, sin botón: abajo aparece lo que cambió y «Deshacer» por 5 segundos. Los dispositivos abiertos lo reciben con su próximo pedido.</p>" +
      (can ? '<p class="hint">' + icon("checkmark-circle", "ic-16") + " Podés cambiarlos: tenés «Cambiar los ajustes».</p>" : '<p class="hint">' + icon("lock-closed", "ic-16") + " Para cambiar hace falta «Cambiar los ajustes». Lo tienen " + esc(A.HOLDERS["Cambiar los ajustes"]) + ".</p>") + "</div>" +
      '<div class="card ad-card"><h3>' + icon("history", "ic-16") + "Lo último que se cambió</h3>" + A.LOG.map(function (l) { return '<div class="ad-log"><span class="avatar sm">' + l[1].split(" ").map(function (w) { return w[0]; }).join("") + "</span><div><b>" + esc(l[2]) + '</b><span class="hint">' + esc(l[1]) + " · " + l[0] + "</span></div></div>"; }).join("") +
      (FB2.can("Ver quién hizo qué") ? '<button class="link" data-go="audit-log">Ver todo en Quién hizo qué</button>' : "") + "</div>" +
      '<div class="coach ad-keys">' + icon("keyboard") + "<b>Con el teclado</b><ul><li><span class=\"kbd\">Alt</span> + <span class=\"kbd\">G</span> y la letra del grupo</li><li><span class=\"kbd\">↑</span> <span class=\"kbd\">↓</span> los ajustes del grupo</li><li><span class=\"kbd\">←</span> <span class=\"kbd\">→</span> la opción · <span class=\"kbd\">Enter</span> el número</li></ul></div>";
    FB2.iconize(box); FB2.wireGo(box);
  }
  function focusGroups() {
    groupKeys = true; F.page.querySelector(".ad").classList.add("keys");
    FB2.setMark(F.page.querySelector(".ad-g.sel")); document.activeElement && document.activeElement.blur && document.activeElement.blur();
  }
  function onKey(e) {
    var inText = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (groupKeys && !inText && e.key.length === 1 && /[a-z]/i.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
      var g = A.GROUPS.filter(function (x) { return x.key === e.key.toUpperCase(); })[0];
      if (g) { groupKeys = false; pick(g.id); var first = F.page.querySelector(".ad-row"); if (first) FB2.setMark(first); return true; }
      return false;
    }
    if (e.key === "Escape" && groupKeys) { groupKeys = false; F.page.querySelector(".ad").classList.remove("keys"); FB2.clearMark(); return true; }
    if (groupKeys && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      var i = A.GROUPS.indexOf(cur) + (e.key === "ArrowDown" ? 1 : -1); i = (i + A.GROUPS.length) % A.GROUPS.length; pick(A.GROUPS[i].id, true); FB2.setMark(F.page.querySelector(".ad-g.sel")); return true;
    }
    var m = FB2.marked();
    if (m && m.classList.contains("ad-row") && !inText && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      var it = A.setting(m.dataset.id);
      if (it && it.type === "choice" && A.edit()) { var i2 = it.options.map(function (o) { return o[0]; }).indexOf(it.value) + (e.key === "ArrowRight" ? 1 : -1); if (i2 >= 0 && i2 < it.options.length && m._pick) m._pick(it.options[i2][0]); return true; }
      return true;
    }
    if (m && m.classList.contains("ad-row") && !inText && e.key === "Enter") { var inp = m.querySelector("input:not(:disabled)"); if (inp) { inp.focus(); inp.select(); } else { var b = m.querySelector("[data-link], button:not(:disabled)"); if (b) b.click(); } return true; }
    return false;
  }
  if (S["case"] === "conflict") setTimeout(function () { pick("access"); var r = F.page.querySelector('[data-id="linkDays"]'); if (r) { var i = r.querySelector("input"); i.value = "60"; i.dispatchEvent(new Event("change")); } }, 300);
})();
