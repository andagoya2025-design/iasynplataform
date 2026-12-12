/* IASYN · TARJETAS · actualización automática 1.0.0 (12/12/2026)
   Las tarjetas públicas (t/ y voz/) leen tarjetas/version.json SIN caché al abrir, al volver a la pestaña y cada 10 min.
   Si hay una versión nueva y la persona no está tocando nada (ni escribiendo, ni con la tarjeta hablando), recarga sola UNA vez.
   Así el cliente nunca tiene que borrar el historial. Al subir tarjetas: poner el MISMO número aquí (ACTUAL) y en tarjetas/version.json.
   Si algo falla, no hace nada y la tarjeta sigue igual. No se carga en crear/ (ahí hay formularios sin guardar). */
(function () {
  'use strict';
  var S = document.currentScript, ACTUAL = '1.10.14', MEMO = 'iasyn-tarj-recargado', ultima = 0, esperando = false;
  if (!S || !S.src || !/^https?:/.test(location.protocol)) return;
  var URL_V; try { URL_V = new URL('../version.json', S.src).href; } catch (e) { return; }
  document.addEventListener('keydown', function () { ultima = Date.now(); }, true);
  function ocupado() {
    var a = document.activeElement, tag = a && a.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (a && a.isContentEditable)) return true;
    if (Date.now() - ultima < 8000) return true;
    try { if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) return true; } catch (e) {}
    if (document.getElementById('qrtOv')) return true;
    return false;
  }
  function recargar(v) {
    if (ocupado()) { if (!esperando) { esperando = true; setTimeout(function () { esperando = false; recargar(v); }, 15000); } return; }
    try { sessionStorage.setItem(MEMO, v); } catch (e) {}
    location.reload();
  }
  function comprobar() {
    try {
      fetch(URL_V + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var v = j && String(j.tarjetas || ''); if (!v || v === ACTUAL) return;
        try { if (sessionStorage.getItem(MEMO) === v) return; } catch (e) {}
        recargar(v);
      }).catch(function () {});
    } catch (e) {}
  }
  setTimeout(comprobar, 2500);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') comprobar(); });
  setInterval(comprobar, 10 * 60 * 1000);
})();
