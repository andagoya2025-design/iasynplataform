/* Tarjetas · «QR de mi tarjeta» 1.0.0
   Agrega un QR que abre la tarjeta (el de WhatsApp no cambia):
   · botón «Mostrar el QR de mi tarjeta» encima de «Compartir esta tarjeta» (todos los diseños)
   · botón «QR de mi tarjeta» en el reverso del giro (diseño «Tarjeta con voz»)
   Solo agrega; no cambia nada de lo que ya existe. Necesita la librería qrcode (ya cargada en t/ y voz/). */
(function () {
  if (window.__qrTarjeta) return; window.__qrTarjeta = 1;
  if (!/^https?:/.test(location.href)) return; /* en la vista previa del diseñador no hay enlace público */
  var url = location.href.split('#')[0].replace(/([?&])(k|d)=[^&]*&?/g, '$1').replace(/[?&]$/, '');
  var D = window.DATOS || {};
  var nombre = String(D.nombre || document.title || 'Tarjeta').slice(0, 60);
  var ICONO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h3M20 17v4"/></svg>';

  /* En el giro 3D la cara de adelante seguía recibiendo los clics encima del botón del reverso: solo la cara visible recibe toques */
  (function () { if (!document.getElementById('qrtSt0')) { var s0 = document.createElement('style'); s0.id = 'qrtSt0';
    s0.textContent = '#flip:not(.vuelta) .cara.atras{pointer-events:none}#flip.vuelta .cara.frente{pointer-events:none}'; document.head.appendChild(s0); } })();

  function crearQR() {
    if (!window.qrcode) return null;
    try { var q = window.qrcode(0, 'M'); q.addData(url); q.make(); return q; } catch (e) { return null; }
  }
  function copiar(btn) {
    var t0 = btn.textContent;
    var ok = function () { btn.textContent = '✓ Enlace copiado'; setTimeout(function () { btn.textContent = t0; }, 1800); };
    try { navigator.clipboard.writeText(url).then(ok, function () { prompt('Copia el enlace:', url); }); } catch (e) { prompt('Copia el enlace:', url); }
  }
  function descargar(q) {
    var N = q.getModuleCount(), S = 1200, pad = 120, cel = (S - pad * 2) / N, cv = document.createElement('canvas'); cv.width = S; cv.height = S + 170;
    var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#111';
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (q.isDark(r, c)) x.fillRect(Math.floor(pad + c * cel), Math.floor(pad + r * cel), Math.ceil(cel), Math.ceil(cel));
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = 'bold 54px system-ui,sans-serif'; x.fillText(nombre.slice(0, 34), S / 2, S + 40);
    x.fillStyle = '#555'; x.font = '38px system-ui,sans-serif'; x.fillText('Escanea para abrir mi tarjeta', S / 2, S + 105);
    try { var a = document.createElement('a'); a.download = 'QR_tarjeta_' + nombre.replace(/[^\wáéíóúñ]+/gi, '_') + '.png'; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
  }
  function abrir(origen) {
    var q = crearQR(); if (!q) return;
    var viejo = document.getElementById('qrtOv'); if (viejo) viejo.remove();
    var st = document.getElementById('qrtSt');
    if (!st) {
      st = document.createElement('style'); st.id = 'qrtSt';
      st.textContent = '#qrtOv{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:16px;font:15px/1.4 system-ui,sans-serif}' +
        '#qrtOv .qt{width:100%;max-width:320px;max-height:100%;overflow:auto;background:#fff;color:#151a2d;border-radius:20px;padding:20px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.35)}' +
        '#qrtOv h2{margin:0 0 4px;font-size:18px}#qrtOv p{margin:0 0 12px;color:#5b6378;font-size:14px}' +
        '#qrtOv .qs{width:100%;max-width:260px;margin:0 auto 12px}#qrtOv .qs svg{display:block;width:100%;height:auto}' +
        '#qrtOv button{display:block;width:100%;min-height:44px;margin-top:8px;border-radius:12px;border:1px solid #dde2ee;background:#f6f7fb;color:#151a2d;font:600 15px system-ui,sans-serif;cursor:pointer}' +
        '#qrtOv button.p{background:#151a2d;border-color:#151a2d;color:#fff}';
      document.head.appendChild(st);
    }
    var ov = document.createElement('div'); ov.id = 'qrtOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'QR de mi tarjeta');
    ov.innerHTML = '<div class="qt"><h2>QR de mi tarjeta</h2><p>Escanéalo con la cámara y se abre esta tarjeta.</p><div class="qs">' +
      q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }) + '</div><button type="button" class="p" data-a="d">Descargar QR</button>' +
      '<button type="button" data-a="c">Copiar enlace</button><button type="button" data-a="x">Cerrar</button></div>';
    var cerrar = function () { ov.remove(); document.removeEventListener('keydown', tecla); if (origen && origen.focus) try { origen.focus(); } catch (e) {} };
    var tecla = function (e) { if (e.key === 'Escape') cerrar(); };
    ov.addEventListener('click', function (e) {
      if (e.target === ov) return cerrar();
      var b = e.target.closest('button[data-a]'); if (!b) return;
      if (b.dataset.a === 'x') cerrar(); else if (b.dataset.a === 'c') copiar(b); else descargar(q);
    });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(ov);
    var f = ov.querySelector('button[data-a="x"]'); if (f) f.focus();
  }

  function colocar() {
    var sh = document.getElementById('sh');
    if (sh && sh.parentNode && !document.getElementById('bQrT')) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sh'; b.id = 'bQrT';
      b.innerHTML = ICONO + '<span>Mostrar el QR de mi tarjeta</span>';
      b.addEventListener('click', function () { abrir(b); });
      sh.parentNode.insertBefore(b, sh);
    }
    var dl = document.getElementById('bQr'), atras = document.querySelector('.cara.atras');
    if (atras && dl && dl.parentNode && !document.getElementById('bQrT2')) {
      var m = document.createElement('button'); m.type = 'button'; m.className = 'mini'; m.id = 'bQrT2';
      m.style.display = 'flex'; m.style.marginTop = '8px';
      m.innerHTML = ICONO.replace('width="20" height="20"', 'width="16" height="16"') + 'QR de mi tarjeta';
      /* el giro escucha clics y teclas: que el botón no gire la tarjeta */
      m.addEventListener('click', function (e) { e.stopPropagation(); abrir(m); });
      m.addEventListener('keydown', function (e) { e.stopPropagation(); });
      dl.parentNode.appendChild(m);
      /* si la tarjeta no tiene sitio (pantalla angosta: la mayoría de Android miden 360 px):
         1.0.1 · 1) la descripción se reduce a 2 líneas; 2) el botón pasa AL LADO de «Descargar QR» como ícono;
         3) solo si aun así no cabe, se quita (queda el botón de abajo, como antes) */
      var sobra = function () { return m.offsetTop + m.offsetHeight > atras.clientHeight - 6; };
      var cabe = function () {
        if (!m.parentNode || !sobra()) return;
        var p = dl.parentNode.querySelector('p');
        if (p && p.offsetHeight > 0 && !p.dataset.qrt) {
          p.dataset.qrt = '1'; p.style.display = '-webkit-box'; p.style.webkitLineClamp = '2'; p.style.webkitBoxOrient = 'vertical'; p.style.overflow = 'hidden';
          if (!sobra()) return;
        }
        if (!m.dataset.icono) {
          m.dataset.icono = '1'; m.innerHTML = ICONO.replace('width="20" height="20"', 'width="18" height="18"');
          m.setAttribute('aria-label', 'QR de mi tarjeta'); m.title = 'QR de mi tarjeta';
          m.style.marginTop = '0'; m.style.width = '36px'; m.style.minWidth = '36px'; m.style.padding = '0'; m.style.justifyContent = 'center';
          var fila = document.createElement('div'); fila.style.cssText = 'display:flex;gap:6px;align-items:center;max-width:100%';
          dl.parentNode.insertBefore(fila, dl); fila.appendChild(dl); fila.appendChild(m);
          if (fila.scrollWidth <= fila.parentNode.clientWidth + 1 && !sobra()) return;
          dl.parentNode.parentNode.insertBefore(dl, fila); fila.remove(); return;
        }
        m.remove();
      };
      cabe(); setTimeout(cabe, 700);
    }
    return !!document.getElementById('bQrT');
  }
  if (!colocar()) { var n = 0, t = setInterval(function () { if (colocar() || ++n > 40) clearInterval(t); }, 150); }
})();
