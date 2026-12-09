/* Versión 2 · El gráfico de líneas de los números del negocio (14), para los dos dispositivos. SVG propio, sin
   bibliotecas. Una sola escala; líneas de 2 px; la serie principal con un velo del 10 %; el período anterior en gris;
   leyenda arriba; al pasar el mouse o tocar, la línea vertical y el cuadro con los valores; y «Ver como tabla».
   Colores validados con la guía de dataviz: --series-1 (azul), --series-2 (cobre), --series-prev (gris).
     FB2.lineChart(contenedor, { labels:[], series:[{ name, values:[], color, prev, area }], height, compact }) */
(function () {
  "use strict";
  var money = FB2.money, esc = FB2.esc;
  function short(n) { if (n >= 1e6) return "$ " + (n / 1e6).toFixed(1).replace(".", ",") + " M"; if (n >= 1e3) return "$ " + Math.round(n / 1e3) + " mil"; return "$ " + n; }
  function lineChart(box, o) {
    var W = box.clientWidth || 600, H = o.height || 240, padL = o.compact ? 8 : 64, padR = 16, padT = 12, padB = 28;
    var all = []; o.series.forEach(function (s) { all = all.concat(s.values.filter(function (v) { return v != null; })); });
    var max = Math.max.apply(null, all) || 1, raw = max / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(function (k) { return k * mag; }).filter(function (k) { return k >= raw; })[0]; max = step * 4;
    var n = o.labels.length, x = function (i) { return padL + (n === 1 ? 0 : i * (W - padL - padR) / (n - 1)); }, y = function (v) { return padT + (1 - v / max) * (H - padT - padB); };
    var grid = "", ticks = 4;
    for (var t = 0; t <= ticks; t++) { var v = max * t / ticks, yy = y(v); grid += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--grid)" stroke-width="1"/>' + (o.compact ? "" : '<text x="' + (padL - 8) + '" y="' + (yy + 4) + '" text-anchor="end" class="ax">' + short(v) + "</text>"); }
    var xl = o.labels.map(function (l, i) { if (n > 12 && i % Math.ceil(n / 8) && i !== n - 1) return ""; return '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" class="ax">' + esc(l) + "</text>"; }).join("");
    var paths = o.series.slice().reverse().map(function (s) {
      var pts = s.values.map(function (v, i) { return v == null ? null : [x(i), y(v)]; }).filter(Boolean);
      var d = pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
      var area = s.area && pts.length ? '<path d="' + d + " L" + pts[pts.length - 1][0] + " " + y(0) + " L" + pts[0][0] + " " + y(0) + 'Z" fill="' + s.color + '" opacity=".1"/>' : "";
      var last = pts[pts.length - 1];
      return area + '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"' + (s.prev ? ' stroke-dasharray="1 0"' : "") + "/>" +
        (last && !s.prev ? '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="4.5" fill="' + s.color + '" stroke="#fff" stroke-width="2"/>' : "");
    }).join("");
    var legend = '<div class="lc-legend">' + o.series.map(function (s) { return '<span><i style="background:' + s.color + '"></i>' + esc(s.name) + "</span>"; }).join("") + '<button class="link lc-tbl">' + FB2.icon("table", "ic-16") + " Ver como tabla</button></div>";
    box.innerHTML = legend + '<div class="lc-wrap" style="position:relative"><svg class="lc" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.title || "Gráfico") + '">' + grid + xl + paths +
      '<line class="lc-x" y1="' + padT + '" y2="' + (H - padB) + '" stroke="var(--fg-3)" stroke-width="1" opacity="0"/><rect class="lc-hit" x="' + padL + '" y="0" width="' + (W - padL - padR) + '" height="' + H + '" fill="transparent"/></svg><div class="lc-tip" hidden></div></div>' +
      '<div class="lc-table" hidden><table><thead><tr><th></th>' + o.series.map(function (s) { return "<th>" + esc(s.name) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      o.labels.map(function (l, i) { return "<tr><td>" + esc(l) + "</td>" + o.series.map(function (s) { return '<td class="money">' + (s.values[i] == null ? "—" : money(s.values[i])) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
    FB2.iconize(box);
    var svg = box.querySelector(".lc-wrap svg"), tip = box.querySelector(".lc-tip"), cx = box.querySelector(".lc-x");
    function show(ev) {
      var r = svg.getBoundingClientRect(), px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      var i = Math.max(0, Math.min(n - 1, Math.round((px - padL) / ((W - padL - padR) / Math.max(1, n - 1)))));
      cx.setAttribute("x1", x(i)); cx.setAttribute("x2", x(i)); cx.setAttribute("opacity", ".5");
      tip.hidden = false;
      tip.innerHTML = "<b>" + esc(o.tipLabels ? o.tipLabels[i] : o.labels[i]) + "</b>" + o.series.map(function (s) { return '<div><i style="background:' + s.color + '"></i>' + esc(s.name) + '<span class="money">' + (s.values[i] == null ? "—" : money(s.values[i])) + "</span></div>"; }).join("");
      var tx = x(i) + 12; if (tx + 200 > W) tx = x(i) - 212; tip.style.left = tx + "px"; tip.style.top = "8px";
    }
    var hit = box.querySelector(".lc-hit");
    hit.addEventListener("mousemove", show); hit.addEventListener("touchstart", show, { passive: true });
    hit.addEventListener("mouseleave", function () { tip.hidden = true; cx.setAttribute("opacity", "0"); });
    box.querySelector(".lc-tbl").onclick = function () { var tb = box.querySelector(".lc-table"), w = box.querySelector(".lc-wrap"); tb.hidden = !tb.hidden; w.hidden = !tb.hidden; this.lastChild.textContent = tb.hidden ? " Ver como tabla" : " Ver el gráfico"; };
  }
  var css = document.createElement("style");
  css.textContent = ".lc .ax{font:12px var(--font);fill:var(--fg-3)}" +
    ".lc-legend{display:flex;gap:16px;align-items:center;flex-wrap:wrap;font-size:13px;color:var(--fg-2);margin-bottom:8px}.lc-legend span{display:inline-flex;gap:6px;align-items:center}.lc-legend i{width:14px;height:3px;border-radius:2px}" +
    ".lc-legend .lc-tbl{margin-left:auto;display:inline-flex;align-items:center;gap:4px;font-size:13px}" +
    ".lc-tip{position:absolute;min-width:190px;background:#fff;border-radius:8px;box-shadow:var(--sh-16);border:1px solid var(--stroke-3);padding:8px 10px;font-size:13px;pointer-events:none;display:grid;gap:4px}" +
    ".lc-tip div{display:flex;gap:6px;align-items:center}.lc-tip i{width:10px;height:3px;border-radius:2px}.lc-tip .money{margin-left:auto;font-weight:700}" +
    ".lc-table table{width:100%;border-collapse:collapse;font-size:13px}.lc-table th,.lc-table td{text-align:right;padding:6px 8px;border-bottom:1px solid var(--stroke-3)}.lc-table th:first-child,.lc-table td:first-child{text-align:left}";
  document.head.appendChild(css);
  FB2.lineChart = lineChart;
})();
