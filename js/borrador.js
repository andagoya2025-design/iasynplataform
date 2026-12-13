/* IASYN · borrador de formularios · v1.0.0
   Guarda lo que la persona va escribiendo (solo en esta pestaña, sessionStorage) para que no se pierda
   si recarga, sale a leer algo y vuelve, o el navegador cierra la página para ahorrar memoria.
   Nunca guarda: claves, casillas de aceptación, archivos ni el campo trampa. Se borra solo al enviar o a las 12 horas. */
(function () {
  "use strict";
  var MAX_MS = 12 * 3600 * 1000;
  var llave = "iasyn_bor_" + (location.pathname.split("/").pop() || "index").replace(/\.html$/, "");
  var campos = [], extra = null, tocados = {}, vivo = true, t = 0;

  function el(id) { return document.getElementById(id); }
  function valido(e) {
    if (!e) return false;
    var ty = String(e.type || "").toLowerCase(), nom = (e.id + " " + (e.name || "")).toLowerCase().trim();
    if (ty === "password" || ty === "file" || ty === "checkbox" || ty === "radio" || ty === "hidden") return false;
    if (/clave|pass|pwd|token|hon$/.test(nom)) return false;
    return true;
  }
  function leer() { try { var d = JSON.parse(sessionStorage.getItem(llave) || "null"); return d && d.t && Date.now() - d.t < MAX_MS ? d : null; } catch (e) { return null; } }
  function guardar() {
    if (!vivo) return;
    try {
      var d = { t: Date.now(), c: {} }, hay = false;
      campos.forEach(function (id) { var e = el(id); if (valido(e) && e.value !== "") { d.c[id] = e.value; hay = true; } });
      if (extra && extra.get) { var x = extra.get(); if (x != null) { d.x = x; hay = true; } }
      if (hay) sessionStorage.setItem(llave, JSON.stringify(d)); else sessionStorage.removeItem(llave);
    } catch (e) {}
  }
  function programar() { clearTimeout(t); t = setTimeout(guardar, 300); }

  /* Rellena solo lo que la persona todavía no tocó (así se puede llamar otra vez cuando la página termina de cargar sus opciones) */
  function restaurar() {
    var d = leer(); if (!d) return false;
    var puso = false;
    campos.forEach(function (id) {
      var e = el(id), v = d.c && d.c[id];
      if (!valido(e) || v == null || tocados[id]) return;
      if (e.tagName === "SELECT") {
        var ok = Array.prototype.some.call(e.options, function (o) { return o.value === v; });
        if (!ok || e.value === v) return;
      } else if (e.value !== "" && e.value !== e.defaultValue) return; /* la persona o la página ya pusieron algo distinto del valor de fábrica: se respeta */
      e.value = v; puso = true;
    });
    return puso;
  }
  function restaurarExtra() { var d = leer(); if (d && d.x != null && extra && extra.set) { try { extra.set(d.x); } catch (e) {} } }

  window.IASYN_BORRADOR = {
    /* opt: { campos:[ids], extra:{get(),set(v)} } */
    iniciar: function (opt) {
      campos = (opt && opt.campos) || []; extra = (opt && opt.extra) || null;
      restaurar();
      var alEscribir = function (ev) {
        var e = ev.target; if (!e || !e.id || campos.indexOf(e.id) < 0) return;
        tocados[e.id] = true; vivo = true; programar();
      };
      document.addEventListener("input", alEscribir, true);
      document.addEventListener("change", alEscribir, true);
      document.addEventListener("click", function () { if (extra) programar(); }, true);
      document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") guardar(); });
      window.addEventListener("pagehide", guardar);
    },
    restaurar: restaurar,
    restaurarExtra: restaurarExtra,
    guardarYa: guardar,
    /* al enviar con éxito: se borra y no se vuelve a guardar hasta que la persona escriba otra vez */
    borrar: function () { vivo = false; clearTimeout(t); tocados = {}; try { sessionStorage.removeItem(llave); } catch (e) {} },
    _llave: llave
  };
})();
