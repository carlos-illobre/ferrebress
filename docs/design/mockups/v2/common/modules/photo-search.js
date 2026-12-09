/* Versión 2 · Buscar con una foto (07 · pantalla 7, R15): al lado de la caja de búsqueda de Productos y de Vender.
   En el celular abre la cámara. En la computadora está solo con un celular vinculado (07 · R15.1; 10 · R2.16): la foto
   se le pide a él con FB2.photoRequest (03 · R10.1, la misma pieza que la foto de la mercadería), que dice «Esperando
   la foto del celular…» con «Cancelar»; sin celular vinculado el botón no se ve (photoButton devuelve null).
   Al llegar la foto, la caja dice que Claude la está mirando (se puede tipear igual, y tipear cancela la espera, también
   mientras se espera al celular); las palabras que devuelve quedan escritas en la caja y la lista filtra.
     FB2.photoButton(input, where)  arma el botón de la cámara para esa caja y lo devuelve (sin agregarlo); where, en la
                                    computadora, dice para qué es la foto («Vender», «Productos»)
     FB2.photoSearch(input, where)  el recorrido entero sobre esa caja
   Apagado, diciendo por qué: sin conexión, sin clave de la IA o con el tope alcanzado. Caso ?case=photo-unknown: no la
   reconoce. */
(function () {
  "use strict";
  var icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var SHOTS = [["hammer", "martillo carpintero"], ["wall-plugs", "tarugos nylon S8"], ["paint", "látex interior blanco"]];
  function why() {
    if (FB2.offline()) return "Sin conexión: buscar con una foto vuelve con internet.";
    if (S["case"] === "ai-nokey") return "Falta la clave de la IA: la carga Administración.";
    if (S["case"] === "ai-cap") return "Se alcanzó el tope de la IA de este mes: lo sube Administración.";
    if (S["case"] === "ai-off") return "La IA está apagada: la prende Administración.";
    return null;
  }
  var DESK = FB2.device === "desktop";
  function button(input, where) {
    if (DESK && S.link === "none") return null;                                   // 07 · R15.1: sin celular, no se ve
    var w = why(), tip = w || (DESK ? "Buscar con una foto: la saca el celular vinculado y Claude dice qué es" : "");
    var b = FB2.h('<button class="btn ' + (DESK ? "lg icon" : "touch icon") + ' ps-cam' + (w ? " off" : "") + '" aria-label="Buscar con una foto"' + (w ? ' aria-disabled="true"' : "") + (tip ? ' title="' + esc(tip) + '"' : "") + ">" + icon("camera", DESK ? "" : "ic-24") + "</button>");
    b.onclick = function () { var r = why(); if (r) { FB2.toast(r, { kind: "warn", icon: "camera" }); return; } run(input, where); };
    return b;
  }
  /* En la computadora: se le pide la foto al celular vinculado (03 · R10.1) */
  function ask(input, where) {
    var shot = SHOTS[Math.floor(Math.random() * SHOTS.length)];
    var l = FB2.photoRequest({ purpose: "Para buscar con una foto en " + (where || "esta pantalla") + ": se puede seguir tipeando", onPhoto: function () { input.removeEventListener("input", typed); look(input, shot); } });
    if (!l) return;
    function typed() { input.removeEventListener("input", typed); if (!document.querySelector(".waitbar")) return; l.close(); FB2.toast("Se canceló la foto: buscás con lo que escribiste.", { kind: "info" }); }
    input.addEventListener("input", typed);
    var close = l.close; l.close = function () { input.removeEventListener("input", typed); close(); };
    input.focus();
  }
  function run(input, where) {
    if (DESK) { ask(input, where); return; }
    var shot = SHOTS[Math.floor(Math.random() * SHOTS.length)], src = "../../common/photos/" + shot[0] + ".webp";
    var cam = document.createElement("div"); cam.className = "psr-cam";
    cam.innerHTML = '<div class="psr-vf"><img src="' + src + '" alt="" onerror="this.remove()"><span class="psr-frame"></span><p>Apuntá al producto, sin etiqueta hace falta</p></div>' +
      '<div class="psr-bar"><button class="psr-x" data-a="x" aria-label="Cancelar">' + icon("dismiss", "ic-24") + '</button><button class="psr-shut" data-a="shot" aria-label="Sacar la foto"></button><span></span></div>';
    FB2.iconize(cam); document.body.appendChild(cam);
    cam.querySelector("[data-a=x]").onclick = function () { cam.remove(); };
    cam.querySelector("[data-a=shot]").onclick = function () {
      cam.innerHTML = '<div class="psr-vf"><img src="' + src + '" alt="" onerror="this.remove()"></div><div class="psr-bar ok"><button class="btn touch" data-a="again">Otra vez</button><button class="btn touch primary" data-a="use">Usar la foto</button></div>';
      cam.querySelector("[data-a=again]").onclick = function () { cam.remove(); run(input); };
      cam.querySelector("[data-a=use]").onclick = function () { cam.remove(); look(input, shot); };
    };
  }
  function look(input, shot) {
    var box = input.closest(".input"), old = input.placeholder, done = false;
    box.classList.add("psr-looking"); input.value = ""; input.placeholder = "Claude está mirando la foto…";
    var sp = FB2.h('<span class="spin psr-spin" aria-hidden="true"></span>'); box.appendChild(sp);
    function stop() { box.classList.remove("psr-looking"); input.placeholder = old; sp.remove(); input.removeEventListener("input", typed); }
    function typed() { if (done) return; done = true; clearTimeout(t); stop(); FB2.toast("Se dejó de mirar la foto: buscás con lo que escribiste.", { kind: "info" }); }
    input.addEventListener("input", typed);
    var t = setTimeout(function () {
      done = true; stop();
      if (S["case"] === "photo-unknown") { input.focus(); FB2.toast("No pude reconocerla: escribí qué es.", { kind: "warn", icon: "camera" }); return; }
      input.value = shot[1]; input.dispatchEvent(new Event("input", { bubbles: true }));
      FB2.toast("Claude ve: «" + esc(shot[1]) + "». Corregilo tipeando si no es.", { icon: "sparkle" });
    }, 1800);
  }
  var css = document.createElement("style");
  css.textContent = ".ps-cam.off{opacity:.45}.psr-looking{box-shadow:0 0 0 2px var(--brand-80);background:#fff!important}.psr-spin{color:var(--brand-80);flex:none}" +
    ".psr-cam{position:fixed;inset:0;z-index:400;background:#000;display:flex;flex-direction:column;animation:fade-in .2s both}.psr-vf{flex:1;position:relative;display:grid;place-items:center;overflow:hidden}" +
    ".psr-vf img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.9}.psr-frame{position:relative;width:70%;aspect-ratio:1;border:3px solid rgba(255,255,255,.9);border-radius:24px}" +
    ".psr-vf p{position:absolute;top:56px;left:0;right:0;text-align:center;color:#fff;font-weight:600;text-shadow:0 1px 4px #000}" +
    ".psr-bar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:20px 24px 40px;background:#000}.psr-bar.ok{display:flex;gap:10px}.psr-bar.ok .btn{flex:1}" +
    ".psr-x{width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;display:grid;place-items:center}" +
    ".psr-shut{width:72px;height:72px;border-radius:50%;border:4px solid #fff;background:#fff;box-shadow:inset 0 0 0 3px #000}.psr-shut:active{transform:scale(.94)}" +
    "@media (prefers-reduced-motion:reduce){.psr-cam{animation:none}}";
  document.head.appendChild(css);
  FB2.photoButton = button; FB2.photoSearch = run; FB2.photoLook = function (input) { look(input, SHOTS[0]); };
})();
