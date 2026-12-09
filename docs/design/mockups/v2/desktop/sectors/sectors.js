/* Versión 2 · Los sectores, en la computadora (16 · pantallas 2 y 3). La lista en el orden en que se recorre el local,
   con «Sin sector» al final; el sector se abre en una hoja al costado, con sus productos (letra y último conteo, sin
   cantidades), «Contar», el PDF y sacar o pasar productos a otro sector.
   Letras fijas: Alt + N crea un sector. ↑ ↓ recorren; Alt + ↑ ↓ cambian el orden; Enter abre. En el «…» de cada sector,
   renombrarlo y borrarlo. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"] || "";
  var can = FB2.can("Contar stock"), stats = DEP.SECTOR_STATS, F, adding = false, addErr = "";
  var list = C === "empty" ? [] : D.SECTORS.map(function (s) { return { id: s.id, name: s.name }; });

  FB2.screen({
    id: "sectors", part: "deposit", tab: "counts", icon: "location", title: "Los sectores", back: "counts",
    crumb: "Depósito › Conteos › Los sectores",
    sub: "En el orden en que se recorre el local. Cada producto está en un solo sector.",
    cases: [["empty", "Sin sectores"], ["sector", "Un sector abierto"], ["add", "Creando uno"]],
    onKey: onKey,
    render: function (fr) { F = fr; build(); if (C === "sector") setTimeout(function () { openSector("her"); }, 200); if (C === "add") { adding = true; draw(); } }
  });
  function build() {
    if (can) { var b = FB2.h('<button class="btn primary" data-key="N" data-net>' + icon("add") + "Crear un sector</button>"); b.onclick = function () { adding = true; addErr = ""; draw(); var i = FB2.$("#nn"); if (i) i.focus(); }; F.actions.insertBefore(b, F.actions.firstChild); }
    F.page.classList.add("noscroll");
    F.page.innerHTML = '<div class="dp"><div class="dp-main scroll-thin" style="overflow:auto"></div><aside class="dp-side"><div class="coach">' + icon("lightbulb") + "<b>Para qué sirve un sector</b><p>Es un lugar del local que se cuenta de una vez: un pasillo, una góndola, el depósito del fondo. Ordenalos como los recorrés: así sale el conteo y el PDF para contar en papel.</p></div>" +
      '<div class="coach">' + icon("keyboard") + "<b>Con el teclado</b><p>Alt + N crea uno · Alt + ↑ ↓ cambia el orden del elegido · Enter lo abre.</p></div></aside></div>";
    FB2.iconize(F.page); draw();
  }
  function draw() {
    var m = FB2.$(".dp-main", F.page), cols = "28px minmax(0,1fr) 76px 170px 100px 32px";
    if (!list.length && !adding) { m.innerHTML = '<div class="card"><div class="empty"><div class="art">' + icon("location") + "</div><h3>Todavía no hay sectores</h3><p>Un sector agrupa los productos de un lugar del local para contarlos juntos. Creá el primero: alcanza con el nombre.</p>" + (can ? '<button class="btn primary" data-a="first">' + icon("add") + "Crear el primer sector</button>" : "") + "</div></div>"; FB2.iconize(m); var f = FB2.$("[data-a=first]", m); if (f) f.onclick = function () { adding = true; draw(); FB2.$("#nn").focus(); }; return; }
    m.innerHTML = '<section class="card"><div class="grid-h" style="grid-template-columns:' + cols + '"><span></span><span>Sector</span><span class="r">Productos</span><span>Último conteo</span><span>Conteo abierto</span><span></span></div>' +
      list.map(function (s, i) { var st = stats[s.id] || { n: 0 };
        return '<div class="row dp-row" data-row data-i="' + i + '" style="grid-template-columns:' + cols + '"><span class="hint num">' + (i + 1) + '</span><b>' + esc(s.name) + '</b><span class="r num">' + st.n + '</span><span class="hint">' + (st.last ? st.last + " · " + esc(st.lastBy) : "Nunca se contó") + "</span><span>" + (st.open ? '<span class="tag info">' + icon("timer") + st.open.done + " de " + st.open.of + "</span>" : "") + "</span>" +
          (can ? '<button class="dots-btn" data-dots="row" aria-label="Más">' + icon("more-horizontal") + "</button>" : "<span></span>") + "</div>"; }).join("") +
      (adding ? '<div class="row" style="grid-template-columns:28px minmax(0,1fr) auto auto;gap:8px"><span></span><div class="field"><div class="input' + (addErr ? " invalid" : "") + '">' + icon("location") + '<input id="nn" placeholder="Nombre del sector, por ejemplo «Pasillo 3 · Plomería»"></div>' + (addErr ? '<span class="hint" style="color:var(--bad)">' + addErr + "</span>" : "") + '</div><button class="btn primary" data-a="ok">Crear</button><button class="btn subtle" data-a="cancel">Cancelar</button></div>' : "") +
      '<div class="row dp-row" data-row data-none style="grid-template-columns:' + cols + ';background:var(--surface-2)"><span></span><span class="dp-d"><b>Sin sector</b><span class="hint">No entran en ningún conteo</span></span><span class="r num">' + DEP.NO_SECTOR.n + '</span><span class="hint">' + DEP.NO_SECTOR.late + " con el conteo vencido</span><span></span>" + icon("chevron-right", "ic-16") + "</div></section>";
    FB2.iconize(m);
    FB2.$$("[data-i]", m).forEach(function (r) { var i = +r.dataset.i;
      r.onclick = function (e) { if (e.target.closest("[data-dots]")) return; openSector(list[i].id); };
      var d = r.querySelector("[data-dots]"); if (d) d.onclick = function () { FB2.setMark(r); FB2.menu(d, [{ label: "Renombrarlo", icon: "edit", key: "R", net: true, act: function () { rename(i); } }, { label: "Subirlo", icon: "arrow-up", key: "S", disabled: !i, act: function () { move(i, -1); } }, { label: "Bajarlo", icon: "arrow-down", key: "B", disabled: i === list.length - 1, act: function () { move(i, 1); } }, { sep: true }, { label: "Borrarlo…", icon: "delete", key: "O", danger: true, net: true, act: function () { del(i); } }]); }; });
    var none = FB2.$("[data-none]", m); none.onclick = function () { FB2.go("stock", { sec: "none" }); };
    var ni = FB2.$("#nn", m);
    if (ni) { ni.onkeydown = function (e) { if (e.key === "Enter") create(ni.value); if (e.key === "Escape") { adding = false; draw(); } }; FB2.$("[data-a=ok]", m).onclick = function () { create(ni.value); }; FB2.$("[data-a=cancel]", m).onclick = function () { adding = false; draw(); }; }
  }
  function create(v) {
    v = v.trim(); if (!v) { addErr = "Escribí el nombre."; draw(); FB2.$("#nn").focus(); return; }
    if (list.some(function (s) { return D.norm(s.name) === D.norm(v); })) { addErr = "Ya hay un sector «" + v + "»."; draw(); var n = FB2.$("#nn"); n.value = v; n.focus(); return; }
    list.push({ id: "n" + list.length, name: v }); adding = false; addErr = ""; draw(); FB2.toast("Sector «" + v + "» creado, al final de la lista.", { undo: function () { list.pop(); draw(); } });
  }
  function move(i, d) { var j = i + d; if (j < 0 || j >= list.length) return; var x = list.splice(i, 1)[0]; list.splice(j, 0, x); draw(); FB2.setMark(FB2.$$("[data-i]")[j]); FB2.toast("«" + x.name + "» pasó al lugar " + (j + 1) + ".", { undo: function () { var y = list.splice(j, 1)[0]; list.splice(i, 0, y); draw(); }, ms: 3000 }); }
  function rename(i) {
    var d = FB2.dialog({ title: "Renombrar el sector", icon: "edit", body: '<div class="field"><label for="rn">Nombre</label><div class="input lg"><input id="rn" value="' + esc(list[i].name) + '"></div><span class="hint" id="re"></span></div>', foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Guardar</button>' });
    var inp = d.el.querySelector("#rn"); setTimeout(function () { inp.focus(); inp.select(); }, 30);
    d.el.querySelector("[data-ok]").onclick = function () { var v = inp.value.trim(), was = list[i].name; if (!v || list.some(function (s, k) { return k !== i && D.norm(s.name) === D.norm(v); })) { inp.closest(".input").classList.add("invalid"); d.el.querySelector("#re").textContent = v ? "Ya hay un sector con ese nombre." : "Escribí el nombre."; return; } d.close(); list[i].name = v; draw(); FB2.toast("Renombrado.", { undo: function () { list[i].name = was; draw(); } }); };
  }
  function del(i) {
    var s = list[i], st = stats[s.id] || { n: 0 };
    if (st.open) { FB2.dialog({ title: "No se puede borrar", icon: "error-circle", body: "<p>«" + esc(s.name) + "» tiene un conteo abierto (" + st.open.done + " de " + st.open.of + "). Cerralo o descartalo primero.</p>", foot: '<button class="btn primary" data-close>Entendido</button>' }); return; }
    FB2.confirm({ title: "¿Borrar «" + s.name + "»?", text: st.n ? "Sus " + st.n + " productos quedan «Sin sector» hasta que se les ponga otro." : "No tiene productos.", ok: "Borrarlo", danger: true }).then(function (ok) { if (!ok) return; list.splice(i, 1); draw(); FB2.toast("Sector borrado.", { undo: function () { list.splice(i, 0, s); draw(); } }); });
  }
  /* El sector (pantalla 3) */
  function openSector(id) {
    var s = D.sector(id) || list.filter(function (x) { return x.id === id; })[0], st = stats[id] || { n: 0 }, picked = {};
    var prods = D.PRODUCTS.filter(function (p) { return p.sector === id; }).sort(function (a, b) { return a.desc.localeCompare(b.desc); });
    var L = FB2.sheet({ title: s.name, wide: true, headExtra: can ? '<button class="btn primary" data-a="count">' + icon("number-symbol") + (st.open ? "Retomar el conteo" : "Contar") + "</button>" : "", body: "" });
    function paint() {
      var n = Object.keys(picked).length;
      L.body.innerHTML = '<div style="display:grid;gap:12px"><dl class="kv"><dt>Productos</dt><dd>' + st.n + "</dd><dt>Último conteo</dt><dd>" + (st.last ? st.last + " · " + esc(st.lastBy) : "Nunca") + "</dd>" + (st.open ? "<dt>Abierto</dt><dd>" + esc(st.open.by) + " · " + st.open.started + "</dd><dt>Lleva</dt><dd>" + st.open.done + " de " + st.open.of + "</dd>" : "") + "</dl>" +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn" data-a="pdf">' + icon("document-pdf") + "PDF para contar en papel</button>" + (can ? '<button class="btn" data-a="move"' + (n ? "" : " disabled") + ">" + icon("arrow-swap") + "Pasar a otro sector" + (n ? " (" + n + ")" : "") + '</button><button class="btn" data-a="out"' + (n ? "" : " disabled") + ">" + icon("dismiss") + "Sacarlos del sector</button>" : "") + '<span style="flex:1"></span><button class="btn subtle" data-go="count-history">' + icon("history") + "Sus conteos cerrados</button></div>" +
        (prods.length ? '<div class="card" style="box-shadow:none;border:1px solid var(--stroke-2)"><div class="grid-h" style="grid-template-columns:24px 76px minmax(0,1fr) 36px 96px"><span></span><span>Código</span><span>Descripción</span><span>Letra</span><span>Último conteo</span></div>' +
          prods.map(function (p, k) { var abc = D.abc(p.id) || "C", due = st.late && k < (st.late[0] + st.late[1] + st.late[2]) && k % 2 === 0;
            return '<label class="row" style="grid-template-columns:24px 76px minmax(0,1fr) 36px 96px;cursor:pointer">' + (can ? '<input type="checkbox" class="dp-check" data-p="' + p.id + '"' + (picked[p.id] ? " checked" : "") + ">" : "<span></span>") + '<span class="hint">' + esc(p.code || "—") + "</span><span>" + esc(p.desc) + '</span><span class="tag ' + (abc === "A" ? "bad" : abc === "B" ? "warn" : "") + '">' + abc + "</span><span" + (due ? ' style="color:var(--bad-fg);font-weight:600"' : ' class="hint"') + ">" + (st.last || "Nunca") + (due ? " · vencido" : "") + "</span></label>"; }).join("") + "</div>"
          : '<div class="empty"><div class="art">' + icon("box") + "</div><h3>Este sector no tiene productos</h3><p>Se le ponen desde la ficha del producto, desde la lista de stock eligiendo varios, o contándolos acá.</p></div>") + "</div>";
      FB2.iconize(L.body); FB2.wireGo(L.body);
      FB2.$$("[data-p]", L.body).forEach(function (c) { c.onchange = function () { if (c.checked) picked[c.dataset.p] = true; else delete picked[c.dataset.p]; paint(); }; });
      var pdf = FB2.$("[data-a=pdf]", L.body); pdf.onclick = function () { FB2.toast("PDF de «" + s.name + "»: los productos en orden, con una línea para anotar.", { kind: "ok" }); };
      var mv = FB2.$("[data-a=move]", L.body); if (mv) mv.onclick = function () { FB2.menu(mv, [{ head: "Pasar a" }].concat(D.SECTORS.filter(function (x) { return x.id !== id; }).map(function (x) { return { label: x.name, icon: "location", act: function () { var ids = Object.keys(picked); prods = prods.filter(function (p) { return !picked[p.id]; }); picked = {}; paint(); FB2.toast(ids.length + " pasaron a " + x.name + ".", { kind: "ok" }); } }; }))); };
      var out = FB2.$("[data-a=out]", L.body); if (out) out.onclick = function () { var ids = Object.keys(picked); prods = prods.filter(function (p) { return !picked[p.id]; }); picked = {}; paint(); FB2.toast(ids.length + " quedaron «Sin sector».", { kind: "ok" }); };
    }
    paint();
    var cb = L.el.querySelector("[data-a=count]"); if (cb) cb.onclick = function () { FB2.go("count"); };
  }
  function onKey(e) {
    var rs = FB2.$$(".dp-row", F.page), m = FB2.marked(), i = rs.indexOf(m);
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && e.altKey && can && m && m.dataset.i != null) { move(+m.dataset.i, e.key === "ArrowDown" ? 1 : -1); return true; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (!rs.length) return false; FB2.setMark(rs[i < 0 ? 0 : Math.max(0, Math.min(rs.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]); return true; }
    if (e.key === "Enter" && m && m.classList.contains("dp-row")) { m.click(); return true; }
    return false;
  }
})();
