/* Versión 2 · Bloque A · El aviso nuevo completo (12 · pantalla 2), para los dos dispositivos: el tipo, el texto,
   la captura ya tapada con «Quitar», hasta 3 fotos (galería, cámara o, en la computadora, pedidas al celular),
   «Qué pasos van», «Me frena el trabajo», «Descartar» y «Mandar». Lo escrito queda para la próxima vez en la
   sesión (R2.7). Se abre con FB2.openNewTicket({ fromAvisar: true }) y FB2.shotMock() dibuja una captura tapada. */
(function () {
  "use strict";
  var DEV = FB2.device, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var draft = { kind: "bad", text: "", photos: 0, shot: true, blocks: false };

  var css = document.createElement("style");
  css.textContent =
    ".shot{position:relative;border-radius:8px;overflow:hidden;border:1px solid var(--stroke-2);background:#F3F4F6;aspect-ratio:16/10;display:grid;grid-template-columns:18% 1fr;grid-template-rows:12% 1fr}" +
    ".shot .s-top{grid-column:1/-1;background:#0D2B4E}.shot .s-nav{background:#0D2B4E}.shot .s-main{padding:7% 6%;display:grid;gap:6%;align-content:start}" +
    ".shot .s-main i{display:block;height:9px;border-radius:3px;background:#fff;box-shadow:0 0 0 1px #E6E6E6}.shot .s-main i.w6{width:60%}.shot .s-main i.w8{width:80%}" +
    ".shot .s-main b{display:flex;align-items:center;justify-content:center;height:12px;border-radius:3px;background:#3B3A39;color:#fff;font:700 7px/1 var(--font);letter-spacing:.05em;width:46%}" +
    ".shot.lg .s-main i{height:16px}.shot.lg .s-main b{height:20px;font-size:10px}" +
    ".nt-photos{display:flex;gap:8px;flex-wrap:wrap}.nt-ph{position:relative;width:84px;height:84px;border-radius:8px;overflow:hidden;border:1px solid var(--stroke-2);background:linear-gradient(135deg,#d9cbb8,#8b6e52)}" +
    ".nt-ph button{position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center}" +
    ".nt-steps{margin:0;padding:8px 12px 8px 30px;border-radius:8px;background:var(--surface-2);border:1px solid var(--stroke-3);font-size:13px;line-height:20px;color:var(--fg-2)}" +
    ".nt-kind{display:flex;gap:8px}.nt-kind .tab{flex:" + (DEV === "phone" ? "1" : "none") + ";justify-content:center;border:1px solid var(--stroke-2);height:" + (DEV === "phone" ? "44px" : "36px") + "}";
  document.head.appendChild(css);

  function shotMock(lg) {
    return '<div class="shot' + (lg ? " lg" : "") + '" aria-label="Captura con los datos de clientes y los costos tapados"><span class="s-top"></span><span class="s-nav"></span><div class="s-main"><i class="w8"></i><i></i><b>TAPADO</b><i class="w6"></i><i></i><b>TAPADO</b><i class="w8"></i></div></div>';
  }

  function openNewTicket(o) {
    o = o || {};
    var withShot = !!o.fromAvisar, D = DEV === "desktop";
    var body = '<div style="display:grid;gap:16px">' +
      (D ? '<p class="muted">Contanos qué pasó o qué te gustaría que haga la aplicación. Le llega a quien la mejora; lo seguís en Más → Mejoras y errores.</p>' : "") +
      '<div class="nt-kind" role="radiogroup"><button class="tab" role="radio" data-k="bad">' + icon("bug") + 'Algo anda mal</button><button class="tab" role="radio" data-k="idea">' + icon("lightbulb") + "Quiero una mejora</button></div>" +
      '<div class="field"><label for="nt-text">' + (D ? "Qué pasó" : "Qué pasó") + ' <span class="faint" style="font-weight:400">· obligatorio</span></label><div class="input" style="height:auto;padding:8px 10px"><textarea id="nt-text" rows="' + (D ? 5 : 4) + '" style="border:0;outline:0;width:100%;resize:none;background:transparent" placeholder="' + (D ? "Por ejemplo: al cobrar con débito no me dejó poner las cuotas" : "Qué pasó") + '"></textarea></div><div class="err" data-err hidden>' + icon("error-circle") + "Escribí qué pasó: es lo único que hace falta.</div></div>" +
      (withShot ? '<div class="field" data-shotbox><div style="display:flex;align-items:center;gap:8px"><span class="label" style="flex:1">La captura de esta pantalla</span><button class="btn subtle" data-a="noshot">' + icon("delete") + 'Quitar</button></div><div style="max-width:' + (D ? "320px" : "100%") + '">' + shotMock() + '</div><span class="hint">' + (D ? "Los datos de clientes y los costos ya van tapados: es lo que va a ver quien la mejora." : "Va tapada.") + "</span></div>" : "") +
      '<div class="field"><span class="label">Fotos <span class="faint" style="font-weight:400" data-pc>· hasta 3</span></span><div class="nt-photos" data-photos></div><div style="display:flex;gap:8px;flex-wrap:wrap" data-add>' +
      '<button class="btn" data-a="gallery">' + icon("image") + (D ? "Elegir un archivo" : "Galería") + "</button>" + (D ? '<button class="btn" data-a="phone" data-net>' + icon("phone") + "Sacar con el celular</button>" : '<button class="btn" data-a="camera">' + icon("camera") + "Cámara</button>") + '</div><div class="err" data-ferr hidden>' + icon("error-circle") + "<span></span></div></div>" +
      '<details data-steps class="field"><summary class="link" style="list-style:none;display:flex;gap:6px;align-items:center">' + icon("text-bullet-list-square") + 'Qué pasos van</summary><ol class="nt-steps" style="margin-top:8px"><li>Abrió Vender</li><li>Buscó «tarugos» y agregó 2</li><li>Tocó Cobrar</li><li>Eligió Débito</li><li>Tocó Cuotas: no respondió</li></ol>' + (D ? '<span class="hint">Van con «Algo anda mal» para que se pueda repetir lo que pasó.</span>' : "") + "</details>" +
      '<label class="switch"><input type="checkbox" data-a="blocks"><span><b>Me frena el trabajo</b>' + (D ? '<br><span class="hint">Los que frenan el trabajo se miran primero.</span>' : "") + "</span></label></div>";
    var foot = '<button class="btn subtle danger" data-a="discard">' + icon("delete") + 'Descartar</button><span style="flex:1"></span>' + (D ? '<button class="btn" data-close>Cerrar</button>' : "") + '<button class="btn primary" data-a="send"' + (D ? ' data-key="M"' : "") + ">" + icon("send") + "Mandar</button>";
    var l = FB2.sheet({ title: "Avisar", wide: D, full: !D, back: !D, body: body, foot: foot });
    if (!D) l.el.querySelector(".sheet-f").style.flexWrap = "wrap";
    var ta = l.el.querySelector("#nt-text"); ta.value = draft.text;
    ta.oninput = function () { draft.text = ta.value; l.el.querySelector("[data-err]").hidden = true; ta.closest(".input").classList.remove("invalid"); };
    if (D) setTimeout(function () { ta.focus(); }, 80);
    function paintKind() { FB2.$$("[data-k]", l.el).forEach(function (b) { var on = b.dataset.k === draft.kind; b.setAttribute("aria-selected", on); b.setAttribute("aria-checked", on); b.innerHTML = icon((b.dataset.k === "bad" ? "bug" : "lightbulb") + (on ? "-f" : "")) + (b.dataset.k === "bad" ? "Algo anda mal" : "Quiero una mejora"); });
      l.el.querySelector("[data-steps]").hidden = draft.kind !== "bad"; }
    FB2.$$("[data-k]", l.el).forEach(function (b) { b.onclick = function () { draft.kind = b.dataset.k; paintKind(); }; });
    paintKind();
    function paintPhotos() {
      var box = l.el.querySelector("[data-photos]"); box.innerHTML = "";
      for (var i = 0; i < draft.photos; i++) box.appendChild(FB2.h('<div class="nt-ph"><button aria-label="Quitar la foto" data-rm>' + icon("dismiss", "ic-16") + "</button></div>"));
      FB2.$$("[data-rm]", box).forEach(function (b) { b.onclick = function () { draft.photos--; paintPhotos(); }; });
      var full = draft.photos >= 3; FB2.$$("[data-add] .btn", l.el).forEach(function (b) { b.disabled = full; });
      l.el.querySelector("[data-pc]").textContent = full ? "· ya van 3 de 3" : draft.photos ? "· " + draft.photos + " de 3" : "· hasta 3";
    }
    paintPhotos();
    function addPhoto() { if (draft.photos >= 3) return; draft.photos++; paintPhotos(); }
    l.el.querySelector("[data-a=gallery]").onclick = function () {
      if (S["case"] === "badphoto" && !l._bad) { l._bad = true; var fe = l.el.querySelector("[data-ferr]"); fe.hidden = false; fe.querySelector("span").textContent = "«factura.pdf» no es una foto: van JPG, PNG o WEBP."; return; }
      l.el.querySelector("[data-ferr]").hidden = true; addPhoto(); };
    var cam = l.el.querySelector("[data-a=camera]"); if (cam) cam.onclick = addPhoto;
    var ph = l.el.querySelector("[data-a=phone]"); if (ph) ph.onclick = function () { FB2.photoRequest({ purpose: "Foto para el aviso", onPhoto: addPhoto }); };
    var ns = l.el.querySelector("[data-a=noshot]"); if (ns) ns.onclick = function () { var b = l.el.querySelector("[data-shotbox]"); b.innerHTML = '<span class="hint">' + icon("image-off", "ic-16") + ' Va sin captura. <button class="link" data-a="reshot">Volver a ponerla</button></span>'; FB2.iconize(b); b.querySelector("[data-a=reshot]").onclick = function () { l.close(true); openNewTicket(o); }; };
    var bl = l.el.querySelector("[data-a=blocks]"); bl.checked = draft.blocks; bl.onchange = function () { draft.blocks = bl.checked; };
    l.el.querySelector("[data-a=discard]").onclick = function () { var keep = JSON.parse(JSON.stringify(draft)); draft = { kind: "bad", text: "", photos: 0, blocks: false }; l.close(true); FB2.toast("Aviso descartado.", { undo: function () { draft = keep; openNewTicket(o); } }); };
    l.el.querySelector("[data-a=send]").onclick = function () {
      if (!ta.value.trim()) { l.el.querySelector("[data-err]").hidden = false; ta.closest(".input").classList.add("invalid"); ta.focus(); return; }
      var off = FB2.offline(); draft = { kind: "bad", text: "", photos: 0, blocks: false }; l.close(true);
      FB2.toast(off ? (D ? "Aviso guardado en este dispositivo: sale solo cuando vuelva la conexión." : "Guardado: sale al volver la conexión.") : (D ? "Aviso 59 mandado. Lo seguís en Mis avisos." : "Aviso 59 mandado."), { kind: off ? "info" : "", icon: off ? "cloud-off" : null });
      if (o.onSent) o.onSent(off);
    };
    return l;
  }

  FB2.openNewTicket = openNewTicket;
  FB2.shotMock = shotMock;
})();
