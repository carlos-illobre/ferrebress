/* Versión 2 · La venta en curso (10 · R2, R3), la misma para la computadora y el celular.
   No dibuja nada: guarda los renglones, el cliente y los descuentos, y hace las cuentas del total (R3.7, R3.8).
   La usan Vender y lo que se abre encima (Cobrar, Mandar la factura). Se carga después de data.js y kit.js. */
(function () {
  "use strict";
  var D = window.D2, STEP = D.STEP;
  function roundUp(n) { return Math.ceil(n / STEP) * STEP; }

  function Sale(caseName) {
    this.lines = []; this.customer = null; this.totalDisc = 0; this.seq = 0;
    if (caseName !== "empty" && caseName !== "charged") {
      this.add("hammer", 1); this.add("plugs", 5); this.add("nails", 0.35); this.add("bit8", 2, { disc: 10 }); this.add("key", 2); this.add("kit", 1);
    }
    if (caseName === "warnings") { this.add("paint", 6); this.add("paintx", 1); this.lines[1].manual = 7000; this.add("holesaw", 1); }
    if (caseName === "late-customer") this.customer = D.customer("rq");
    if (caseName === "customer") this.customer = D.customer("oo");
  }
  Sale.prototype.add = function (pid, q, o) {
    var p = D.product(pid); if (!p) return null;
    var ex = this.lines.filter(function (l) { return l.p.id === pid && !l.manual; })[0];
    if (ex && !(o && o.newLine)) { ex.q += q || 1; return ex; }
    var l = { id: "l" + (++this.seq), p: p, q: q || 1, disc: (o && o.disc) || 0, manual: null };
    this.lines.push(l); return l;
  };
  Sale.prototype.remove = function (id) { var i = this.lines.findIndex(function (l) { return l.id === id; }); return i >= 0 ? { line: this.lines.splice(i, 1)[0], i: i } : null; };
  Sale.prototype.unitPrice = function (l) { return l.manual != null ? l.manual : l.p.p; };
  Sale.prototype.amount = function (l) {
    var u = this.unitPrice(l); if (u == null) return null;
    var base = u * l.q, cd = this.customer && this.customer.discount && l.manual == null ? this.customer.discount : 0;
    var afterCust = base * (1 - cd / 100);
    return afterCust * (1 - l.disc / 100);
  };
  Sale.prototype.lineDisc = function (l) { var u = this.unitPrice(l); if (u == null || !l.disc) return 0; var cd = this.customer && this.customer.discount && l.manual == null ? this.customer.discount : 0; return u * l.q * (1 - cd / 100) * l.disc / 100; };
  /* Los avisos de un renglón (R2.5 a R2.7, R2.12, R3.2) */
  Sale.prototype.warnings = function (l) {
    var p = l.p, w = [];
    if (p.noPrice || (p.p == null && l.manual == null)) w.push(["bad", "error-circle", "Sin precio: poné uno a mano para cobrar"]);
    if (p.stock != null && l.q > p.stock) w.push(["warn", "warning", "Hay " + FB2.qty(p.stock, p.unit)]);
    if (p.reserved) w.push(["info", "lock-closed", p.reserved + " apartados"]);
    if (p.discontinued) w.push(["", "dismiss-circle", "Dado de baja"]);
    if (l.manual != null) w.push(["info", "edit", "Precio a mano"]);
    if (l.manual != null && p.c != null && l.manual < p.c * (1 + p.vat / 100)) w.push(["bad", "arrow-trending-down", "Por debajo del costo"]);
    return w;
  };
  /* La cuenta del total, en este orden (R3.7): la suma, el descuento sobre el total, el redondeo y el total */
  Sale.prototype.totals = function () {
    var self = this, sum = 0, missing = false;
    this.lines.forEach(function (l) { var a = self.amount(l); if (a == null) missing = true; else sum += a; });
    var disc = sum * this.totalDisc / 100, after = sum - disc, total = after > 0 ? roundUp(after) : 0;
    return { sum: sum, disc: disc, after: after, rounding: total - after, total: total, missing: missing, count: this.lines.length };
  };
  Sale.prototype.canCharge = function () { var t = this.totals(); if (!this.lines.length) return "La venta está vacía"; if (t.missing) return "Hay un renglón sin precio"; if (t.total <= 0) return "El total es $ 0"; return ""; };
  Sale.prototype.clear = function () { var snap = { lines: this.lines.slice(), customer: this.customer, totalDisc: this.totalDisc }; this.lines = []; this.customer = null; this.totalDisc = 0; return snap; };
  Sale.prototype.restore = function (s) { this.lines = s.lines; this.customer = s.customer; this.totalDisc = s.totalDisc; };
  /* Lo que lee el lector: un producto, o un código que no es de ninguno (R2.10) */
  Sale.prototype.byCode = function (code) { return D.BARCODES[code] || null; };

  window.SaleModel = { Sale: Sale, roundUp: roundUp };
})();
