/* Versión 2 · Cierres en el celular (14 · pantallas 4, 5 y 6). Una pestaña de Vender, como Caja. Los cierres, del
   más nuevo al más viejo, cada uno con lo contado y la diferencia; «Con diferencia» en una pastilla y la persona y
   las fechas en el «…». Al tocar uno, el cierre a pantalla completa con «WhatsApp» y, con «Ajustar la caja», el
   ajuste (pantalla 6). */
(function () {
  "use strict";
  var C = FB2.cash, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, fWho = "all", fDiff = false;
  var list = S["case"] === "empty" ? [] : C.CLOSINGS;

  FB2.screen({
    id: "register-closings", part: "cash", tab: "register-closings", title: "Cierres", icon: "history", back: "cash-register",   // dentro de Caja (00 · R1.1)
    cases: [["empty", "Ninguno todavía"], ["open", "Con un cierre abierto"], ["mover", "Sin «Ver los cierres»"]],
    dots: function () {
      var it = [{ head: "Persona" }];
      [["all", "Todas"], ["Lucía Ferreyra", "Lucía Ferreyra"], ["Marcos Paz", "Marcos Paz"], ["Ana Núñez", "Ana Núñez"]].forEach(function (w) { it.push({ label: w[1], icon: fWho === w[0] ? "checkmark" : "person", act: function () { fWho = w[0]; draw(); } }); });
      it.push({ sep: true }, { label: "Fechas", icon: "calendar", act: dates }, { label: "Bajar planilla", icon: "arrow-download", net: true, act: function () { FB2.toast("Se bajó la planilla de cierres.", { icon: "arrow-download" }); } });
      return it;
    },
    render: function (f) { F = f; build(); }
  });

  function build() {
    if (!C.can("Ver los cierres de caja")) { FB2.noPermission(F.page, { perm: "Ver los cierres de caja", what: "Ver los cierres de caja" }); return; }
    draw();
    if (S["case"] === "open") setTimeout(function () { open(C.closing("c-0512")); }, 100);
  }
  function dates() {
    var sh = FB2.sheet({ title: "Fechas", body: '<div class="cx-form"><div class="field"><label>Desde</label><div class="input touch"><input type="date" value="2026-11-01"></div></div><div class="field"><label>Hasta</label><div class="input touch"><input type="date" value="2026-12-08"></div></div></div>', foot: '<button class="btn primary" data-a="ok">Ver</button>' });
    sh.el.querySelector("[data-a=ok]").onclick = function () { sh.close(); };
  }
  function draw() {
    var rows = list.filter(function (c) { return (fWho === "all" || c.by === fWho) && (!fDiff || c.diff !== 0); });
    var html = (FB2.offline() ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow">Sin conexión · de las 12:31</span></div>' : "") +
      '<div class="pz-filter hidden-scroll"><button data-d="0" aria-checked="' + !fDiff + '">Todos</button><button data-d="1" aria-checked="' + fDiff + '">' + icon("warning", "ic-16") + "Con diferencia</button>" +
      (fWho !== "all" ? '<button data-a="who" aria-checked="true">' + esc(fWho.split(" ")[0]) + icon("dismiss", "ic-16") + "</button>" : "") + "</div>";
    if (!list.length) html += '<div class="empty"><div class="art">' + icon("history") + "</div><h3>Ningún cierre todavía</h3><p>Se cierra desde Caja.</p></div>";
    else if (!rows.length) html += '<div class="empty"><h3>Ninguno con ese filtro</h3></div>';
    else html += '<div class="p-list">' + rows.map(function (c) {
      return '<button class="p-row pz-row" data-id="' + c.id + '"><span class="grow"><span class="t1">' + c.day + " · " + c.at + '</span><span class="t2">' + esc(c.by) + (c.marks.indexOf("adjust") >= 0 ? " · con ajuste" : "") + (c.marks.indexOf("late") >= 0 ? " · llegó después" : "") + "</span></span>" +
        '<span class="pz-r"><b class="money">' + money(c.counted) + "</b>" + C.diffTag(c.diff, { short: true }) + "</span>" + icon("chevron-right", "ic-16 pz-chev") + "</button>";
    }).join("") + "</div>";
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$$("[data-d]", F.page).forEach(function (b) { b.onclick = function () { fDiff = b.dataset.d === "1"; draw(); }; });
    var w = F.page.querySelector("[data-a=who]"); if (w) w.onclick = function () { fWho = "all"; draw(); };
    FB2.$$("[data-id]", F.page).forEach(function (r) { r.onclick = function () { open(C.closing(r.dataset.id)); }; });
  }
  function open(c) {
    var adj = C.can("Ajustar la caja");
    var sh = FB2.sheet({ title: c.day + " · " + c.at, full: true, back: true, body: "",
      foot: (adj ? '<button class="btn" data-a="adjust" data-net>' + icon("arrow-swap") + "Ajuste</button>" : "") + '<button class="btn primary" data-a="wa" data-net>' + icon("chat") + "WhatsApp</button>" });
    sh.el.classList.add("pz-sheet");
    var paint = function () { sh.body.innerHTML = FB2.closingView(c); FB2.iconize(sh.body); FB2.wireClosing(sh.body, c, paint); };
    paint();
    sh.el.querySelector("[data-a=wa]").onclick = function () { FB2.sendClosing(c); };
    var a = sh.el.querySelector("[data-a=adjust]"); if (a) a.onclick = function () { FB2.cashAdjust({ ref: c.id, onSave: function () { paint(); draw(); } }); };
  }
})();
