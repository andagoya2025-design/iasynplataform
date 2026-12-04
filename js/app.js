/* IASYN · app instalable para clientes (Android, iPhone y computadora) · v1.7.0
   - Una sola app «IASYN» (manifest-cliente.json) en todas las páginas públicas.
   - Registra el trabajador (sw.js) que algunos Android exigen para instalar.
   - Botones [data-instalar]: Android/Chrome usa el aviso del navegador; iPhone muestra los pasos de Safari;
     navegadores dentro de otras apps (Facebook, Instagram, TikTok, etc.) explican cómo abrir en Chrome/Safari.
   - Funciona sin depender de otros archivos (también en las páginas de tarjetas). */
(function () {
  "use strict";
  if (window.IASYN_APP) return;
  var yo = document.currentScript && document.currentScript.src || "";
  var RAIZ = yo ? yo.replace(/js\/app\.js(\?.*)?$/, "") : "./";
  var ua = navigator.userAgent || "";
  var IOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var ANDROID = /Android/i.test(ua);
  var DENTRO = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Snapchat|Twitter|LinkedInApp|GSA\/|; wv\)|WhatsApp/i.test(ua);
  function instalada() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  var aviso = null;

  /* Etiquetas que el navegador necesita para tratar la página como app */
  function meta(n, c) { if (!document.querySelector('meta[name="' + n + '"]')) { var m = document.createElement("meta"); m.name = n; m.content = c; document.head.appendChild(m); } }
  var man = document.querySelector('link[rel="manifest"]');
  if (!man) { man = document.createElement("link"); man.rel = "manifest"; man.href = RAIZ + "manifest-cliente.json"; document.head.appendChild(man); }
  if (!document.querySelector('link[rel="apple-touch-icon"]')) { var ic = document.createElement("link"); ic.rel = "apple-touch-icon"; ic.href = RAIZ + "iconos/icono-192.png"; document.head.appendChild(ic); }
  meta("apple-mobile-web-app-capable", "yes"); meta("mobile-web-app-capable", "yes");
  meta("apple-mobile-web-app-title", "IASYN"); meta("apple-mobile-web-app-status-bar-style", "black-translucent");

  if ("serviceWorker" in navigator) { try { navigator.serviceWorker.register(RAIZ + "sw.js", { scope: RAIZ }).catch(function () {}); } catch (e) {} }

  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); aviso = e; pintar(); });
  window.addEventListener("appinstalled", function () { aviso = null; pintar(); mostrar("lista"); });

  /* Ventana propia (no <dialog>): funciona en todos los navegadores, se cierra con ✕, tocando afuera o con «atrás» */
  var css = document.createElement("style");
  css.textContent = ".ia-velo{position:fixed;inset:0;z-index:9998;background:rgba(5,8,16,.72);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".ia-caja{position:relative;background:#fff;color:#141821;border-radius:20px;max-width:440px;width:100%;max-height:86vh;overflow:auto;padding:22px 20px 18px;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 20px 50px -10px rgba(0,0,0,.5)}" +
    ".ia-caja h3{margin:0 44px 8px 0;font-size:20px;line-height:1.25}.ia-caja ol{margin:10px 0 4px;padding-left:22px}.ia-caja li{margin:8px 0}.ia-caja p{margin:6px 0}" +
    ".ia-caja .ia-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:#eef1f7;color:#141821;font-size:22px;cursor:pointer}" +
    ".ia-caja .ia-ok{display:block;width:100%;min-height:48px;margin-top:14px;border:0;border-radius:14px;background:#141821;color:#fff;font-weight:700;font-size:16px;cursor:pointer}" +
    ".ia-caja .ia-ico{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:28px;padding:0 6px;border-radius:8px;background:#eef1f7;font-weight:700;vertical-align:middle}" +
    ".ia-caja .ia-copiar{display:block;width:100%;min-height:46px;margin-top:10px;border:1px solid #d6dbe6;border-radius:14px;background:#fff;color:#141821;font-weight:700;font-size:15px;cursor:pointer}";
  document.head.appendChild(css);
  var velo = null;
  function cerrar(desdeAtras) {
    if (!velo) return; velo.remove(); velo = null; document.documentElement.style.overflow = "";
    if (!desdeAtras && history.state && history.state.iaApp) history.back();
  }
  window.addEventListener("popstate", function () { if (velo) cerrar(true); });
  function mostrar(tipo) {
    cerrar(true);
    var h;
    if (tipo === "lista") h = "<h3>✅ App instalada</h3><p>Búscala como <b>IASYN</b> en la pantalla de inicio de tu teléfono o en el menú Inicio de tu computadora. Ahí ves tus compras y te avisamos cuando cambian.</p>";
    else if (tipo === "dentro") h = "<h3>Ábrelo en tu navegador</h3><p>Estás dentro de otra aplicación y aquí no se puede instalar.</p><ol><li>Toca <span class='ia-ico'>⋮</span> o <span class='ia-ico'>…</span> arriba a la derecha.</li><li>Elige <b>" + (IOS ? "«Abrir en Safari»" : "«Abrir en Chrome»") + "</b> o «Abrir en el navegador».</li><li>Allí toca otra vez <b>📲 Instalar app</b>.</li></ol><button class='ia-copiar' type='button' data-copiar>📋 Copiar el enlace</button>";
    else if (tipo === "ios") h = "<h3>Instala IASYN en tu iPhone</h3><ol><li>Abre esta página en <b>Safari</b>.</li><li>Toca <span class='ia-ico'>⬆︎</span> <b>Compartir</b> (abajo en el centro).</li><li>Baja y toca <b>«Agregar a pantalla de inicio»</b>.</li><li>Toca <b>«Agregar»</b>. Aparece el ícono <b>IASYN</b>.</li></ol>";
    else h = "<h3>Instala IASYN</h3><ol><li>Abre esta página en <b>" + (ANDROID ? "Chrome" : "Chrome o Edge") + "</b>.</li><li>Toca <span class='ia-ico'>⋮</span> " + (ANDROID ? "arriba a la derecha" : "o el ícono de instalar en la barra de direcciones") + ".</li><li>Elige <b>«Instalar app»</b> o <b>«Agregar a pantalla principal»</b>.</li></ol>";
    velo = document.createElement("div"); velo.className = "ia-velo"; velo.setAttribute("role", "dialog"); velo.setAttribute("aria-modal", "true");
    velo.innerHTML = "<div class='ia-caja'><button class='ia-x' type='button' aria-label='Cerrar'>✕</button>" + h + "<button class='ia-ok' type='button'>Entendido</button></div>";
    velo.addEventListener("click", function (e) {
      if (e.target === velo || e.target.closest(".ia-x") || e.target.closest(".ia-ok")) { cerrar(); return; }
      var cp = e.target.closest("[data-copiar]");
      if (cp) { var u = location.href; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { cp.textContent = "✓ Enlace copiado: pégalo en Chrome o Safari"; }, function () { prompt("Copia este enlace:", u); }); }
    });
    document.body.appendChild(velo); document.documentElement.style.overflow = "hidden";
    try { history.pushState({ iaApp: 1 }, ""); } catch (e) {}
  }
  function instalar() {
    if (instalada()) { mostrar("lista"); return; }
    if (aviso) { var a = aviso; aviso = null; a.prompt(); (a.userChoice || Promise.resolve()).then(function () { pintar(); }); return; }
    mostrar(DENTRO ? "dentro" : IOS ? "ios" : "otro");
  }
  function pintar() {
    document.querySelectorAll("[data-instalar]").forEach(function (b) {
      if (!b.dataset.ia) { b.dataset.ia = "1"; b.addEventListener("click", function (e) { e.preventDefault(); instalar(); }); }
      var t = b.querySelector(".ia-t");
      if (t) { b.firstChild.nodeValue = instalada() ? "✅" : "📲"; t.textContent = instalada() ? " Instalada" : " Instalar"; }
      else b.textContent = instalada() ? "✅ App instalada" : "📲 Instalar app";
    });
  }
  window.IASYN_APP = { instalar: instalar, ventana: mostrar, cerrar: cerrar, dentroDeApp: DENTRO, ios: IOS, instalada: instalada, raiz: RAIZ };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pintar); else pintar();
  document.addEventListener("iasyn:listo", pintar);
})();
