/* Tarjetas · logo con respaldo 1.0.0
   Si el logo viene de internet (no incrustado) y tarda o falla, el círculo ya no se queda en blanco:
   · mientras carga: se ven las iniciales
   · si falla: se reintenta una vez y, si sigue fallando, quedan las iniciales
   Solo agrega; no cambia el logo cuando carga bien ni los logos incrustados (data:). */
(function () {
  if (window.__logoResp) return; window.__logoResp = 1;
  var D = window.DATOS || {};
  var ini = String(D.iniciales || String(D.nombre || '?').slice(0, 2)).toUpperCase();

  function trabajar(img) {
    if (img.dataset.lgr) return; img.dataset.lgr = '1';
    var src = img.getAttribute('src') || '';
    if (!/^https?:/i.test(src) || !img.parentNode) return; /* data: y vacíos ya funcionan como siempre */
    if (img.complete && img.naturalWidth > 0) return; /* ya cargó bien */
    var host = img.parentNode, sp = document.createElement('span'), reintento = 0;
    sp.className = 'lgin'; sp.setAttribute('aria-hidden', 'true'); sp.textContent = ini;
    sp.style.gridArea = '1/1'; img.style.gridArea = '1/1';
    host.insertBefore(sp, img);
    var cargo = function () { if (sp.parentNode) sp.remove(); };
    var fallo = function () {
      if (!reintento++) setTimeout(function () { img.src = src + (src.indexOf('?') < 0 ? '?' : '&') + 'r=' + Date.now(); }, 1200);
      else img.remove(); /* quedan las iniciales */
    };
    img.addEventListener('load', cargo); img.addEventListener('error', fallo);
    if (img.complete && img.naturalWidth === 0) fallo(); /* ya había fallado antes de llegar aquí */
    else if (img.complete) cargo();
  }
  function revisar() { var l = document.querySelectorAll('.lg img, .lg2 img, .ql img'); for (var i = 0; i < l.length; i++) trabajar(l[i]); }
  revisar(); setTimeout(revisar, 600); setTimeout(revisar, 2000); /* el QR del reverso se dibuja un poco después */
})();
