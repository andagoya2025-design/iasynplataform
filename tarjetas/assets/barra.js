/* IASYN Tarjetas 1.10.0 (botón dorado de la tienda) · barra flotante «Volver» (solo en la muestra y en la vista previa del dueño; nunca en la tarjeta pública).
   Uso: <script src="../assets/barra.js" data-disenar="../crear/?d=voz&plan=elite" data-texto="Vista previa"></script> */
(function () {
  'use strict';
  if (window.top !== window) return; // dentro de la vitrina o del diseñador no se muestra
  var me = document.currentScript, dis = me && me.getAttribute('data-disenar'), txt = me && me.getAttribute('data-texto');
  function poner() {
    if (document.getElementById('ia-barra')) return;
    var st = document.createElement('style');
    st.textContent = '#ia-barra{position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:70;display:flex;gap:6px;align-items:center;padding:6px;border-radius:999px;background:rgba(12,15,22,.86);border:1px solid rgba(255,255,255,.16);box-shadow:0 12px 30px rgba(0,0,0,.4);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);max-width:calc(100vw - 20px);font:600 14px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '#ia-barra a,#ia-barra button{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 16px;border-radius:999px;border:0;color:#fff;background:rgba(255,255,255,.1);text-decoration:none;font:inherit;cursor:pointer;white-space:nowrap}' +
      '#ia-barra .p{background:linear-gradient(135deg,#d4af37,#b8922a);color:#14110a;font-weight:800}#ia-barra span{color:#c9d0de;padding:0 8px;font-weight:500;font-size:13px}@media(max-width:360px){#ia-barra span{display:none}}';
    document.head.appendChild(st);
    var b = document.createElement('nav'); b.id = 'ia-barra'; b.setAttribute('aria-label', 'Navegación');
    var volver = document.createElement('button'); volver.type = 'button'; volver.textContent = '← Volver';
    volver.onclick = function () { if (history.length > 1 && document.referrer) history.back(); else location.href = new URL('../', location.href).href; };
    b.appendChild(volver);
    if (txt) { var s = document.createElement('span'); s.textContent = txt; b.appendChild(s); }
    if (dis) { var a = document.createElement('a'); a.className = 'p'; a.href = dis; a.textContent = '🎨 Diseñar la mía'; b.appendChild(a); }
    document.body.appendChild(b);
    document.body.style.paddingBottom = '84px';
  }
  /* el motor de la tarjeta reemplaza la página al dibujar: se pone después y se vuelve a poner si desaparece */
  var n = 0, t = setInterval(function () { if (document.querySelector('main')) { poner(); if (++n > 6) clearInterval(t); } }, 400);
})();
