/* IASYN Tarjetas 1.10.4 · PRECIOS DESDE EL PANEL (hoja «Precios» de la tienda).
   Antes los precios de las páginas de tarjetas estaban escritos a mano: si el dueño los cambiaba en Panel › Precios,
   aquí seguían los viejos (el carrito sí cobraba el nuevo). Ahora se leen de la tienda:
   1) al instante, de lo último que la tienda guardó en este teléfono (iasyn_publico_v2, el mismo que usa js/iasyn.js);
   2) por detrás, del script (accion=publico), máximo cada 30 s.
   Si no hay conexión ni nada guardado, quedan los precios escritos en la página (nunca se queda en blanco). */
(function () {
  var K = { basica: "tarjeta-digital|basica", pro: "tarjeta-digital|pro", elite: "tarjeta-digital|elite",
    renovacion: "tarjeta-servicio|renovacion", extra: "tarjeta-servicio|extra" };
  var CLAVE = "iasyn_publico_v2";
  function sacar(pr) {
    if (!pr || typeof pr !== "object") return null;
    var o = {}, n = 0;
    Object.keys(K).forEach(function (k) { var v = Number(pr[K[k]]); if (pr[K[k]] != null && isFinite(v) && v >= 0) { o[k] = v; n++; } });
    return n ? o : null;
  }
  window.dineroTarjeta = function (n) { n = Number(n); return "$" + (Math.round(n * 100) % 100 ? n.toFixed(2) : String(Math.round(n))); };
  window.preciosTarjetas = function (cb) {
    var cache = null;
    try { cache = JSON.parse(localStorage.getItem(CLAVE) || "null"); } catch (e) {}
    var o = cache && cache.d && sacar(cache.d.precios);
    if (o) { try { cb(o); } catch (e) {} }
    var u = (window.IASYN_CONFIG || {}).URL_SCRIPT;
    if (!u || (cache && cache.t > Date.now() - 30000)) return;
    fetch(u + "?accion=publico").then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok || !j.datos) return;
      try { localStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), d: j.datos })); } catch (e) {}
      var n = sacar(j.datos.precios);
      if (n && JSON.stringify(n) !== JSON.stringify(o)) { try { cb(n); } catch (e) {} }
    }).catch(function () {});
  };
})();
