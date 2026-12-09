/* Versión 2 · Bloque A · Las reglas de un rol en armado (02 · R7.1, R7.3, R7.12 a R7.15), para las dos versiones de
   Roles: buscar, el borrador (nombre, descripción, permisos y quiénes lo tienen), lo que se tilda solo, lo que no se
   puede tocar, por qué no se guarda y guardarlo todo junto. Se carga después de people.js: window.FB2R. */
(function () {
  "use strict";
  var A = window.FB2A;
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

  /* Buscar un rol (R7.12): nombre, descripción, un permiso, o el nombre o el correo de quien lo tiene */
  function search(q) {
    q = norm(q.trim()); if (!q) return A.ROLES.slice();
    return A.ROLES.filter(function (r) {
      if (norm(r.name + " " + r.desc).indexOf(q) >= 0) return true;
      if (r.perms.some(function (p) { return norm(p).indexOf(q) >= 0; })) return true;
      return A.holders(r.id).some(function (p) { return norm(p.name + " " + p.email).indexOf(q) >= 0; });
    });
  }
  function why(r, q) {   // por qué coincide, para mostrarlo debajo
    q = norm(q.trim()); if (!q || norm(r.name + " " + r.desc).indexOf(q) >= 0) return "";
    var p = r.perms.filter(function (x) { return norm(x).indexOf(q) >= 0; })[0]; if (p) return "Da «" + p + "»";
    var h = A.holders(r.id).filter(function (x) { return norm(x.name + " " + x.email).indexOf(q) >= 0; })[0]; return h ? "Lo tiene " + h.name : "";
  }

  var mine = function () { return A.permsOfRoles(A.BY[A.ME].roles); };
  function draft(role) {
    var r = role || { id: null, name: "", desc: "", perms: [], icon: "lock-closed" };
    var d = { id: r.id, orig: r, name: r.name, desc: r.desc, icon: r.icon, perms: {}, people: {} };
    r.perms.forEach(function (p) { d.perms[p] = true; });
    if (r.id) A.holders(r.id).forEach(function (p) { d.people[p.id] = true; });
    d.start = JSON.stringify([d.name, d.desc, Object.keys(d.perms).sort(), Object.keys(d.people).sort()]);
    return d;
  }
  function dirty(d) { return JSON.stringify([d.name, d.desc, Object.keys(d.perms).sort(), Object.keys(d.people).sort()]) !== d.start; }
  /* Lo que incluye otro tildado: se tilda solo y no se destilda (R7.1) */
  function includedBy(d, perm) { var by = null; Object.keys(d.perms).forEach(function (p) { if ((A.INCLUDES[p] || []).indexOf(perm) >= 0) by = by || p; }); return by; }
  /* Por qué no se puede tocar un permiso: los dos del Superadministrador (R7.14, R7.15) */
  function locked(d, perm) {
    if (A.SUPER_ONLY.indexOf(perm) >= 0) {
      if (d.id === "super") return "El Superadministrador conserva siempre sus dos permisos";
      if (!mine()[perm]) return "Lo da solo quien lo tiene";
    }
    var by = includedBy(d, perm); if (by) return "Lo incluye «" + by + "»";
    return null;
  }
  function toggle(d, perm) {
    if (locked(d, perm)) return false;
    if (d.perms[perm]) delete d.perms[perm]; else { d.perms[perm] = true; (A.INCLUDES[perm] || []).forEach(function (x) { d.perms[x] = true; }); }
    return true;
  }
  function setGroup(d, g, on) { g.perms.forEach(function (p) { if (locked(d, p[0])) return; if (on) { d.perms[p[0]] = true; (A.INCLUDES[p[0]] || []).forEach(function (x) { d.perms[x] = true; }); } else delete d.perms[p[0]]; }); }
  function groupCount(d, g) { return g.perms.filter(function (p) { return d.perms[p[0]]; }).length; }
  /* Quién no se puede sacar o dar (R1.3, R7.14, R7.15) */
  function personLock(d, p) {
    var hasSuper = A.SUPER_ONLY.some(function (x) { return d.perms[x]; });
    if (hasSuper && !A.SUPER_ONLY.every(function (x) { return mine()[x]; })) return "Este rol lo da solo quien tiene sus dos permisos propios";
    if (d.id === "super" && d.people[p.id] && Object.keys(d.people).length === 1) return "Siempre lo tiene alguien: primero dáselo a otra persona";
    if (p.me && d.people[p.id] && (d.perms["Administrar roles"] || d.perms["Administrar personas"])) return "No te sacás a vos misma un rol que te deja administrar";
    return null;
  }
  function problem(d) {
    if (!d.name.trim()) return ["name", "Ponele un nombre."];
    if (A.ROLES.some(function (r) { return r.id !== d.id && norm(r.name) === norm(d.name.trim()); })) return ["name", "Ya hay un rol que se llama «" + d.name.trim() + "»."];
    if (d.desc.length > 200) return ["desc", "La descripción va hasta 200 letras."];
    if (!Object.keys(d.perms).length) return ["perms", "Tildá al menos un permiso."];
    var orphan = A.PEOPLE.filter(function (p) { return !p.inactive && p.roles.length === 1 && p.roles[0] === d.id && !d.people[p.id]; })[0];
    if (orphan) return ["people", orphan.name + " quedaría sin ningún rol: dale otro antes, o dala de baja."];
    return null;
  }
  function givesAccess(d) {
    if (!d.id) return true;
    return Object.keys(d.perms).some(function (p) { return d.orig.perms.indexOf(p) < 0; }) || Object.keys(d.people).some(function (id) { return A.BY[id].roles.indexOf(d.id) < 0; });
  }
  function save(d) {
    var r = d.id ? A.ROLE[d.id] : { id: "r" + Date.now(), icon: "lock-closed" };
    r.name = d.name.trim(); r.desc = d.desc.trim(); r.perms = A.ALL.filter(function (p) { return d.perms[p]; });
    if (!d.id) { A.ROLES.push(r); A.ROLE[r.id] = r; d.id = r.id; }
    A.PEOPLE.forEach(function (p) { var has = p.roles.indexOf(r.id) >= 0; if (d.people[p.id] && !has) p.roles.push(r.id); if (!d.people[p.id] && has && !p.inactive) p.roles.splice(p.roles.indexOf(r.id), 1); });
    d.orig = r; d.start = JSON.stringify([d.name, d.desc, Object.keys(d.perms).sort(), Object.keys(d.people).sort()]);
    return r;
  }
  function canDelete(r) { if (r.id === "super" || r.id === "admin") return "El " + r.name + " no se borra"; var n = A.holders(r.id, true).length; return n ? "Lo tienen " + n + " personas: primero sacáselo" : null; }
  function duplicate(r) { var d = draft(r); d.id = null; d.orig = { perms: [] }; d.name = r.name + " (copia)"; d.people = {}; d.start = ""; return d; }
  function remove(r) { var i = A.ROLES.indexOf(r); A.ROLES.splice(i, 1); delete A.ROLE[r.id]; return i; }
  function restore(r, i) { A.ROLES.splice(i, 0, r); A.ROLE[r.id] = r; }

  window.FB2R = { search: search, why: why, draft: draft, dirty: dirty, locked: locked, includedBy: includedBy, toggle: toggle, setGroup: setGroup, groupCount: groupCount,
    personLock: personLock, problem: problem, givesAccess: givesAccess, save: save, canDelete: canDelete, duplicate: duplicate, remove: remove, restore: restore };
})();
