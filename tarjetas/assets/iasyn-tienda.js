/* IASYN Tarjetas 1.10.0 · cabecera de la TIENDA IASYN en las páginas de venta de tarjetas (tarjetas/, crear/, disenos/, voz/).
   Mismo menú que la tienda (Inicio · Sistemas · Tarjetas digitales · Servicios · Precios · Agenda una cita · Contacto · Comprar)
   + «← Volver a IASYN». Se pone donde está la etiqueta <script> (sin parpadeo). Reemplaza la barra vieja .ia-top si existe.
   Uso: <script src="../assets/iasyn-tienda.js?v=1.10.0" data-raiz="../"></script>   (data-raiz = carpeta raíz de la tienda; data-despues = esperar a que la tarjeta se dibuje)
   No se usa en la tarjeta publicada (t/, plantilla/). */
(function () {
  'use strict';
  var me = document.currentScript; if (!me) return;
  if (window.top !== window) { var v0 = document.querySelector('nav.ia-top'); if (v0) v0.remove(); return; } /* dentro de la vitrina de diseños o de la app «Mi Tarjeta»: sin cabecera */
  var R = me.getAttribute('data-raiz') || '../';
  var despues = me.hasAttribute('data-despues'); /* voz/: el motor de la tarjeta redibuja la página: la cabecera se pone después */
  var menu = [['index.html', 'Inicio'], ['sistemas.html', 'Sistemas'], ['tarjetas/', 'Tarjetas digitales', 1], ['servicios.html', 'Servicios'],
    ['precios.html', 'Precios'], ['agenda.html', 'Agenda una cita'], ['contacto.html', 'Contacto']];
  var logo = '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="ixg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d77a"/><stop offset="1" stop-color="#b8922a"/></linearGradient></defs><path d="M16 2l12 14-12 14L4 16z" fill="url(#ixg)"/><path d="M16 8l6 8-6 8-6-8z" fill="#0b0d12"/></svg>';
  var h = document.createElement('header'); h.className = 'ix-cab'; h.id = 'ix-cab';
  h.innerHTML = '<div class="ix-in">' +
    '<a class="ix-volver" href="' + R + 'index.html" aria-label="Volver a IASYN">←<span class="ix-t"> Volver a IASYN</span></a>' +
    '<a class="ix-marca" href="' + R + 'index.html" aria-label="IASYN, inicio">' + logo + '<b>IA<span>SYN</span></b></a>' +
    '<span class="ix-sp"></span>' +
    '<nav class="ix-menu" id="ix-menu" aria-label="Menú de IASYN">' +
      menu.map(function (m) { return '<a href="' + R + m[0] + '"' + (m[2] ? ' class="ix-activo" aria-current="page"' : '') + '>' + m[1] + '</a>'; }).join('') +
      '<a class="ix-solo-movil" href="' + R + 'cliente.html">📦 Mis compras</a>' +
      '<a class="ix-solo-movil" href="#" data-instalar>📲 Instalar la app</a>' +
      '<a class="ix-oro" href="' + R + 'comprar.html">Comprar</a>' +
    '</nav>' +
    '<a class="ix-carro" href="' + R + 'comprar.html" aria-label="Mi carrito" title="Mi carrito">🛒</a>' +
    '<button class="ix-btn-menu" id="ix-btn" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="ix-menu">☰</button>' +
  '</div>';
  var viejo = document.querySelector('nav.ia-top');
  if (despues) {
    var n = 0, t = setInterval(function () { if (document.querySelector('main') && !document.getElementById('ix-cab')) document.body.insertBefore(h, document.body.firstChild); if (++n > 12) clearInterval(t); }, 250);
  } else if (viejo) viejo.replaceWith(h); else me.parentNode.insertBefore(h, me);
  var b = h.querySelector('#ix-btn'), m = h.querySelector('#ix-menu');
  var cerrar = function () { m.classList.remove('ix-abierto'); b.setAttribute('aria-expanded', 'false'); b.textContent = '☰'; };
  b.addEventListener('click', function () { var on = m.classList.toggle('ix-abierto'); b.setAttribute('aria-expanded', on ? 'true' : 'false'); b.textContent = on ? '✕' : '☰'; });
  m.addEventListener('click', function (e) { if (e.target.closest('a')) cerrar(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
})();
