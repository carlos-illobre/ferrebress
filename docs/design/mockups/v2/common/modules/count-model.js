/* Versión 2 · El conteo de un sector (16 · pantalla 4), la lógica de la maqueta para los dos dispositivos.
   Mientras se cuenta no se ve el stock (R4.2). Cada renglón: producto, cantidad, quién lo contó y si está pendiente
   de mandarse (R4.3, R8.3). Un producto de otro sector se puede pasar acá (R3.2, R4.12); uno ya contado pide
   «Sumar» o «Reemplazar» (R4.5, R4.9); un código que no es de nadie ofrece «Encontrado sin producto» (R4.6, R4.8).
     var C = new CountModel(caso, yo) → C.sector, C.people, C.pending(), C.counted(), C.found, C.check(id),
     C.put(id, cant, "sum"|"replace"), C.remove(id), C.progress() */
(function () {
  "use strict";
  var D = window.D2;
  var SECTOR = "her";
  function CountModel(caseName, me) {
    var offline = FB2.offline();
    this.me = me; this.case = caseName || "";
    this.sector = D.sector(SECTOR);
    this.people = [me, "Ana Núñez"];
    this.products = caseName === "empty" ? [] : D.PRODUCTS.filter(function (p) { return p.sector === SECTOR && !p.kind; });
    this.lines = {};
    this.found = [];
    if (caseName !== "empty" && caseName !== "new") {
      this.lines = {
        hammer: { qty: 8, by: "Ana Núñez", at: "8:52" },
        pliers: { qty: 5, by: me, at: "9:03" },
        disc: { qty: 118, by: "Ana Núñez", at: "9:10" },
        hinge: { qty: 36, by: me, at: "9:14", pending: offline },
        wrench: { qty: 14, by: me, at: "9:15", pending: offline }
      };
      this.found = [{ desc: "Mango de martillo suelto, sin marca", qty: 3, by: "Ana Núñez" }];
    }
    if (caseName === "almost") { var self = this; this.products.forEach(function (p) { if (!self.lines[p.id]) self.lines[p.id] = { qty: p.stock || 1, by: me, at: "9:30" }; }); delete this.lines.lock; }
    if (caseName === "done") { var s2 = this; this.products.forEach(function (p) { if (!s2.lines[p.id]) s2.lines[p.id] = { qty: p.stock || 1, by: me, at: "9:30" }; }); }
    /* El otro sector, abierto: los tarugos se contaron en «Pasillo 1 · Fijaciones» (R4.12) */
    this.elsewhere = { plugs: { sector: "Pasillo 1 · Fijaciones", counted: 3, by: "Tomás Rivas" } };
  }
  CountModel.prototype.pending = function () { var L = this.lines; return this.products.filter(function (p) { return !L[p.id]; }); };
  CountModel.prototype.counted = function () { var L = this.lines; return this.products.filter(function (p) { return L[p.id]; }).sort(function (a, b) { return L[b.id].at.localeCompare(L[a.id].at); }); };
  CountModel.prototype.progress = function () { return { done: this.counted().length, of: this.products.length }; };
  /* Qué pasa al elegir un producto: { p, other: {sector, counted, by}?, already: {qty, by}? } o { unknown: código } */
  CountModel.prototype.check = function (id) {
    var p = D.product(id); if (!p) return { unknown: id };
    var r = { p: p };
    if (this.products.indexOf(p) < 0) {
      r.other = { sector: p.sector ? D.sector(p.sector).name : null };
      if (this.elsewhere[id]) { r.other.counted = this.elsewhere[id].counted; r.other.by = this.elsewhere[id].by; }
    }
    if (this.lines[id]) r.already = this.lines[id];
    return r;
  };
  CountModel.prototype.moveHere = function (id) { var p = D.product(id); if (p && this.products.indexOf(p) < 0) this.products.push(p); delete this.elsewhere[id]; };
  CountModel.prototype.put = function (id, qty, how) {
    var L = this.lines[id], at = "9:" + (31 + Object.keys(this.lines).length);
    var q = how === "sum" && L ? L.qty + qty : qty;
    this.lines[id] = { qty: Math.round(q * 1000) / 1000, by: this.me, at: at, pending: FB2.offline() };
    return this.lines[id];
  };
  CountModel.prototype.remove = function (id) { var l = this.lines[id]; delete this.lines[id]; return l; };
  CountModel.prototype.addFound = function (desc, qty, code) { this.found.push({ desc: desc, qty: qty, by: this.me, code: code, pending: FB2.offline() }); };
  /* Una cantidad que no vale (R4.7): vacía, negativa, con decimales en lo que va por unidad, o enorme */
  CountModel.validQty = function (p, v) {
    var s = String(v).trim().replace(",", "."); if (s === "") return "Escribí cuántos hay.";
    var n = Number(s); if (!isFinite(n)) return "Solo números.";
    if (n < 0) return "No puede ser menos de 0.";
    if (p.unit === "un." && n % 1) return "Va por unidad: sin decimales.";
    if (n > 99999) return "Es demasiado: revisalo.";
    return null;
  };
  CountModel.SAMPLES = [["7790001000017", "Martillo (ya contado)"], ["7790001000239", "Cerradura"], ["7790001000246", "Taladro"], ["7790001000031", "Tarugos (de otro sector)"], ["7799999000001", "Un código que no es de nada"]];
  window.CountModel = CountModel;
})();
