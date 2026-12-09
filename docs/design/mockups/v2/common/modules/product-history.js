/* Versión 2 · La historia de un producto (07 · pantalla 4 de la etapa c, R15): todo lo que le cambió, de lo más nuevo a
   lo más viejo, con quién, cuándo y por qué; arriba, cómo fue su precio. Se abre desde el «…» de la ficha.
     FB2.openHistory({ pid })
   Filtros Precio, Stock y Datos, que se combinan. Quien no tiene «Ver costos» no ve costos, márgenes ni proveedor en
   uso: el renglón se resume o no está. Tocar un punto del gráfico lleva a sus cambios. Necesita conexión. */
(function () {
  "use strict";
  var PL = window.PL, C = PL.C, icon = FB2.icon, esc = FB2.esc, S = FB2.S, DESK = FB2.device === "desktop";
  var KIND = { price: ["Precio", "tag"], stock: ["Stock", "box"], data: ["Datos", "edit"] };

  function open(o) {
    o = o || {};
    var H = PL.history(o.pid), p = H.p || C.PROD[o.pid] || C.PROD.plugs, on = { price: true, stock: true, data: true }, costs = FB2.can("Ver costos");
    var l = FB2.sheet({ title: "Historia", wide: DESK, full: !DESK, back: !DESK, body: "" });
    l.el.classList.add("ph");
    if (DESK) l.el.style.width = "720px";
    function rows() { return H.rows.filter(function (r) { return on[r.f] && (costs || !r.cost) && !(r.hideForSeller && !costs && !r.seller); }); }
    function draw() {
      var b = l.body, html = '<div class="ph-head">' + PL.thumb(p, "ph-th") + '<div class="grow"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand || "") + " · Desde " + esc(H.since) + "</span></div></div>";
      if (FB2.offline()) { b.innerHTML = html + '<div class="empty"><div class="art">' + icon("wifi-off") + "</div><h3>La historia necesita conexión</h3><p>Probá de nuevo cuando vuelva internet.</p><button class=\"btn\" data-a=\"retry\">" + icon("arrow-clockwise") + "Reintentar</button></div>"; FB2.iconize(b); b.querySelector("[data-a=retry]").onclick = function () { if (FB2.offline()) FB2.toast("Sigue sin conexión.", { kind: "warn", icon: "wifi-off" }); else draw(); }; return; }
      html += '<div class="ph-f">' + Object.keys(KIND).map(function (k) { return '<button class="fchip" data-k="' + k + '" aria-pressed="' + on[k] + '">' + (on[k] ? icon("checkmark", "ic-16") : icon(KIND[k][1], "ic-16")) + KIND[k][0] + "</button>"; }).join("") + '<span class="hint">' + (DESK ? "Se combinan: tocá para sacar o poner" : "") + "</span></div>";
      if (!H.rows.length) { b.innerHTML = html + '<div class="empty"><div class="art">' + icon("history") + "</div><h3>Sin cambios todavía</h3><p>Desde " + esc(H.since) + " no le cambió nada.</p></div>"; FB2.iconize(b); wire(); return; }
      if (on.price && H.points.length) html += '<div class="card ph-chart"><div class="ph-ct"><b>Cómo fue su precio</b><span class="hint">' + (DESK ? "Pasá por el gráfico; con un clic vas a ese cambio" : "Tocá un punto para ir a ese cambio") + '</span></div><div class="ph-lc"></div></div>';
      var rs = rows(), last = "";
      html += '<div class="ph-list">' + (rs.length ? rs.map(function (r, i) {
        var day = r.at.split(" ")[0], head = day !== last; last = day;
        var what = !costs && r.seller ? esc(r.seller) : "<b>" + esc(r.what) + "</b>" + '<span class="ph-ba"><span class="was">' + esc(r.before) + "</span>" + icon("arrow-right", "ic-16") + "<span>" + esc(r.after) + "</span></span>";
        return (head ? '<div class="ph-day">' + esc(day) + "</div>" : "") + '<div class="ph-r" data-i="' + i + '" data-m="' + day.split("/").slice(1).join("/") + '"><span class="ph-ic ' + r.f + '">' + icon(KIND[r.f][1], "ic-16") + "</span>" +
          '<div class="grow"><div class="ph-w">' + what + "</div>" + '<div class="ph-c">' + (r.list && costs ? '<button class="link" data-list="' + r.list + '">' + esc(r.cause) + "</button>" : esc(r.cause)) + " · " + esc(r.who) + " · " + esc(r.at.split(" ")[1] || "") + "</div>" +
          (r.from ? '<span class="tag">' + icon("arrow-merge") + "Del unido: " + esc(r.from) + "</span>" : "") + "</div></div>";
      }).join("") : '<div class="empty"><p>Nada con esos filtros.</p></div>') + "</div>";
      b.innerHTML = html; FB2.iconize(b); wire();
      var box = b.querySelector(".ph-lc");
      if (box) {
        var labels = H.points.map(function (x) { return x[0]; }), price = H.points.map(function (x) { return x[1]; });
        FB2.lineChart(box, { labels: labels, height: DESK ? 170 : 150, compact: !DESK, title: "Precio de venta", series: [{ name: "Precio de venta", values: price, color: "var(--brand-80)", area: true }].concat(costs ? [{ name: "Costo", values: price.map(function (v) { return Math.round(v / 1.9); }), color: "#8A8A8A" }] : []) });
        var hit = box.querySelector(".lc-hit");
        if (hit) hit.addEventListener("click", function (ev) {
          var r = hit.getBoundingClientRect(), i = Math.max(0, Math.min(labels.length - 1, Math.round((ev.clientX - r.left) / (r.width / Math.max(1, labels.length - 1))))), m = labels[i] === "Hoy" ? "12/2026" : labels[i];
          var t = FB2.$$(".ph-r", b).filter(function (x) { return x.dataset.m === m || x.dataset.m.replace(/^\d+\//, "") === m; })[0] || FB2.$$(".ph-r", b)[0];
          if (t) { FB2.$$(".ph-r.hl", b).forEach(function (x) { x.classList.remove("hl"); }); t.classList.add("hl"); t.scrollIntoView({ block: "center", behavior: S.motion === "reduce" ? "auto" : "smooth" }); }
        });
      }
    }
    function wire() {
      FB2.$$("[data-k]", l.body).forEach(function (c) { c.onclick = function () { on[c.dataset.k] = !on[c.dataset.k]; if (!on.price && !on.stock && !on.data) on[c.dataset.k] = true; draw(); }; });
      FB2.$$("[data-list]", l.body).forEach(function (x) { x.onclick = function () { var L = C.list(x.dataset.list); FB2.go("supplier", { sup: L ? L.sid : "bul", part: "lists" }); }; });
    }
    draw();
    return l;
  }
  FB2.openHistory = open;
})();
