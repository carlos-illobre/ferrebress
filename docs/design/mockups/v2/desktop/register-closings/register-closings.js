/* Versión 2 · Caja → Cierres en la computadora (14 · pantallas 4, 5 y 6). El historial de cierres, del más nuevo al
   más viejo, con la diferencia y las marcas «con ventas que llegaron después» y «con ajuste» (R8.2); arriba, los
   filtros por persona, por fechas y «con diferencia». Enter abre el cierre en una hoja (pantalla 5), con «Enviar por
   WhatsApp», «Comparar ahora» y, con «Ajustar la caja», el «Ajuste de caja» (pantalla 6).
   Teclado: ↑ ↓ recorren los cierres; Enter abre; los filtros y «Bajar planilla», en el «…» de la pantalla. */
(function () {
  "use strict";
  var C = FB2.cash, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, fWho = "all", fDiff = false, fFrom = "2026-11-01", fTo = "2026-12-08";
  var WHO = [["all", "Todas las personas"], ["Lucía Ferreyra", "Lucía Ferreyra"], ["Marcos Paz", "Marcos Paz"], ["Ana Núñez", "Ana Núñez"]];
  var list = S["case"] === "empty" ? [] : C.CLOSINGS;

  FB2.screen({
    id: "register-closings", part: "cash", tab: "register-closings", title: "Cierres", icon: "history",
    sub: "El historial de cierres de caja: lo contado, lo que debería haber y la diferencia de cada uno.",
    cases: [["empty", "Todavía no se cerró ninguna"], ["open", "Con un cierre abierto"], ["mover", "Sin «Ver los cierres de caja»"]],
    dots: function () { return [{ head: "Filtrar" },
      { label: "Por persona", icon: "people", key: "P", act: function () { F.page.querySelector("[data-f=who]").focus(); } },
      { label: "Por fechas", icon: "calendar", key: "F", act: function () { F.page.querySelector("[data-f=from]").focus(); } },
      { label: fDiff ? "Ver todos, con y sin diferencia" : "Solo con diferencia", icon: "warning", key: "D", act: function () { fDiff = !fDiff; draw(); } },
      { sep: true }, { label: "Bajar planilla", icon: "arrow-download", key: "B", net: true, act: download }]; },
    render: function (f) { F = f; build(); }
  });

  function build() {
    F.page.classList.add("noscroll");
    if (!C.can("Ver los cierres de caja")) { FB2.noPermission(F.page, { perm: "Ver los cierres de caja", what: "ver los cierres de caja" }); return; }
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow"><b>Sin conexión.</b> Es lo que se veía a las 12:31.</span><button class="btn" data-a="retry">Reintentar</button></div>' : "") +
      '<div class="rc"><section class="card rc-list"><div class="rc-bar"><label class="cr-sel">' + icon("people", "ic-16") + '<select data-f="who">' + WHO.map(function (w) { return '<option value="' + w[0] + '">' + w[1] + "</option>"; }).join("") + "</select></label>" +
      '<span class="rc-dates">' + icon("calendar", "ic-16") + '<input type="date" data-f="from" value="' + fFrom + '" aria-label="Desde"><span class="faint">a</span><input type="date" data-f="to" value="' + fTo + '" aria-label="Hasta"></span>' +
      '<label class="switch"><input type="checkbox" data-f="diff"><span>Solo con diferencia</span></label><span class="grow"></span><span class="faint" data-n></span></div>' +
      '<div class="grid-h rc-g"><span>Fecha</span><span>Cerró</span><span class="r">Contado</span><span class="r">Debería haber</span><span>Diferencia</span><span>Marcas</span><span></span></div><div class="rc-rows scroll-thin" data-rows></div></section>' +
      '<aside class="rc-side scroll-thin"><div class="coach">' + icon("lightbulb") + "<b>Cómo leer los cierres</b><ul><li>Cada cierre cubre lo que pasó desde el anterior: puede haber más de uno por día.</li>" +
      "<li>" + C.diffTag(-500) + " es una diferencia dentro del tope de " + money(C.CONF.tope) + ". " + C.diffTag(-5000) + " lo pasa: quedó en Anomalías.</li>" +
      '<li><span class="tag info">' + icon("arrow-swap") + "con ajuste</span> lo corrigió un «Ajuste de caja» en una caja posterior.</li>" +
      '<li><span class="tag">' + icon("clock") + "llegó después</span> recibió algo hecho sin conexión después de cerrarse.</li></ul></div>" +
      '<div class="coach">' + icon("info") + "<b>Un cierre no se cambia</b><p>Si algo se contó mal, abrilo y anotá un «Ajuste de caja»: entra en la caja abierta y el cierre queda marcado.</p></div></aside></div>";
    FB2.iconize(F.page);
    var r = F.page.querySelector("[data-a=retry]"); if (r) r.onclick = function () { FB2.busy(r, { label: "Probando la conexión…", ms: 1200 }).then(function () { FB2.toast("Todavía sin conexión.", { kind: "warn" }); }); };
    FB2.$$("[data-f]", F.page).forEach(function (el) { el.onchange = function () { if (el.dataset.f === "who") fWho = el.value; if (el.dataset.f === "diff") fDiff = el.checked; if (el.dataset.f === "from") fFrom = el.value; if (el.dataset.f === "to") fTo = el.value; draw(); }; });
    draw();
    if (S["case"] === "open") setTimeout(function () { open(C.closing("c-0512")); }, 100);
  }
  function draw() {
    F.page.querySelector("[data-f=who]").value = fWho; F.page.querySelector("[data-f=diff]").checked = fDiff;
    var rows = list.filter(function (c) { return (fWho === "all" || c.by === fWho) && (!fDiff || c.diff !== 0); });
    F.page.querySelector("[data-n]").textContent = rows.length + (rows.length === 1 ? " cierre" : " cierres");
    var box = F.page.querySelector("[data-rows]");
    if (!list.length) box.innerHTML = '<div class="empty"><div class="art">' + icon("history") + "</div><h3>Todavía no se cerró ninguna caja</h3><p>Cuando alguien cierre la caja desde Caja → «Cerrar la caja», el cierre aparece acá con lo contado y la diferencia.</p></div>";
    else if (!rows.length) box.innerHTML = '<div class="empty"><h3>Ningún cierre con esos filtros</h3><p><button class="link" data-a="clear">Sacar los filtros</button></p></div>';
    else box.innerHTML = rows.map(function (c) {
      return '<div class="row rc-g rc-row" data-row data-id="' + c.id + '"><span><b>' + c.day + '</b> <span class="faint">' + c.at + "</span></span><span>" + esc(c.by) + '</span><span class="r money">' + money(c.counted) + '</span><span class="r money faint">' + money(c.expected) + "</span><span>" + C.diffTag(c.diff) + "</span>" +
        '<span class="rc-marks">' + (c.marks.indexOf("adjust") >= 0 ? '<span class="tag info">' + icon("arrow-swap") + "con ajuste</span>" : "") + (c.marks.indexOf("late") >= 0 ? '<span class="tag">' + icon("clock") + "llegó después</span>" : "") + "</span>" + icon("chevron-right", "ic-16 rc-chev") + "</div>";
    }).join("");
    FB2.iconize(box);
    var cl = box.querySelector("[data-a=clear]"); if (cl) cl.onclick = function () { fWho = "all"; fDiff = false; draw(); };
    FB2.$$("[data-row]", box).forEach(function (r) { r.onclick = function () { open(C.closing(r.dataset.id)); }; });
  }
  function download() { FB2.toast("Se bajó «Cierres de caja 1-11 a 8-12.xlsx», con los filtros que elegiste.", { icon: "arrow-download" }); }
  function open(c) {
    var adj = C.can("Ajustar la caja");
    var sh = FB2.sheet({ title: "Cierre del " + c.day + ", " + c.at, wide: true, body: "",
      foot: (adj ? '<button class="btn" data-a="adjust" data-key="A" data-net>' + icon("arrow-swap") + "Ajuste de caja</button>" : "") + '<button class="btn primary" data-a="wa" data-key="W" data-net>' + icon("chat") + "Enviar por WhatsApp</button>" });
    var paint = function () { sh.body.innerHTML = FB2.closingView(c); FB2.iconize(sh.body); FB2.wireClosing(sh.body, c, paint); };
    paint();
    sh.el.querySelector("[data-a=wa]").onclick = function () { FB2.sendClosing(c); };
    var a = sh.el.querySelector("[data-a=adjust]"); if (a) a.onclick = function () { FB2.cashAdjust({ ref: c.id, onSave: function () { paint(); draw(); } }); };
  }
})();
