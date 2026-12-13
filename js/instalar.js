/* IASYN · instalador con diagnóstico paso a paso (como MiPedido) · v1.0.1 */
(function () {
  "use strict";
  var CFG = window.IASYN_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var NOMBRES = { ok: "Correcto", mal: "Falta", aviso: "Revisar", "": "Pendiente" };

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function aviso(m, t) { var a = $("aviso"); a.textContent = m; a.className = "aviso ver" + (t === "error" ? " error" : ""); clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.className = "aviso"; }, 4000); }
  function fila(texto, estado, detalle) {
    return '<div class="estado-fila"><span>' + esc(texto) + (detalle ? "<small>" + esc(detalle) + "</small>" : "") + '</span><span class="marca-estado ' + (estado === "aviso" ? "revisar" : estado || "") + '">' + NOMBRES[estado || ""] + "</span></div>";
  }
  function versionMenor(a, b) { // ¿a es más vieja que b?
    var x = String(a || "0").split(".").map(Number), y = String(b || "0").split(".").map(Number);
    for (var i = 0; i < 3; i++) { if ((x[i] || 0) < (y[i] || 0)) return true; if ((x[i] || 0) > (y[i] || 0)) return false; }
    return false;
  }
  function api(accion, datos, get) {
    if (get) return fetch(CFG.URL_SCRIPT + "?" + new URLSearchParams(Object.assign({ accion: accion }, datos || {})) + "&_=" + Date.now()).then(function (r) { return r.json(); });
    return fetch(CFG.URL_SCRIPT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ accion: accion }, datos || {})) }).then(function (r) { return r.json(); });
  }

  function verificar() {
    var d = $("diagnostico"), pasos = [];
    $("formInstalar").classList.add("oculto"); $("listo").classList.add("oculto");
    $("resultado").textContent = ""; $("resultado").className = "resultado";
    function pintar() { d.innerHTML = pasos.join(""); }

    if (!/^https:\/\/script\.google(usercontent)?\.com\/.+\/exec$/.test(CFG.URL_SCRIPT || "")) {
      pasos.push(fila("Dirección del script (js/config.js)", "mal", "Pega la dirección que termina en /exec entre las comillas de URL_SCRIPT."));
      ["El script responde", "Versión del script", "Hojas del sistema", "Carpeta de comprobantes", "Sistema instalado"].forEach(function (t) { pasos.push(fila(t, "")); });
      return pintar();
    }
    pasos.push(fila("Dirección del script (js/config.js)", "ok"), fila("El script responde", ""));
    pintar();
    api("estado", {}, true).then(function (e) {
      if (!e || !e.ok || !e.version) throw new Error("respuesta");
      pasos[1] = fila("El script responde", "ok");
      var viejo = versionMenor(e.version, CFG.VERSION);
      pasos.push(fila("Versión del script " + e.version, viejo ? "mal" : "ok", viejo ? "El script es más viejo que la página (" + CFG.VERSION + "). Pega el script nuevo y publica una «Nueva versión»." : ""));
      var hs = e.hojas || [], hay = hs.filter(function (h) { return h.existe; }).length, faltan = hs.length - hay;
      if (e.instalado) {
        pasos.push(fila("Hojas del sistema (" + hay + " de " + hs.length + ")", faltan ? "aviso" : "ok", faltan ? "Faltan: " + hs.filter(function (h) { return !h.existe; }).map(function (h) { return h.nombre; }).join(", ") + ". Se vuelven a crear solas al usar el panel. No borres hojas del sistema." : ""));
        pasos.push(fila("Carpeta de comprobantes", e.carpeta ? "ok" : "aviso", e.carpeta ? "" : "Se vuelve a crear sola con la próxima compra."));
        pasos.push(fila("Sistema instalado", "ok", (e.empresa || "IASYN") + " · hoja «" + (e.hoja || "") + "»"));
        pintar();
        var bien = d.querySelectorAll(".marca-estado.ok").length, total = d.querySelectorAll(".marca-estado").length;
        $("resultado").textContent = (bien === total ? "✓ " : "") + bien + "/" + total + " Correcto";
        if (bien === total) $("resultado").classList.add("ok");
        $("listo").classList.remove("oculto");
        return;
      }
      pasos.push(fila("Hojas del sistema (" + hs.length + ")", "", "Se crean al instalar"));
      pasos.push(fila("Carpeta de comprobantes", "", "Se crea al instalar"));
      pasos.push(fila("Sistema instalado", "aviso", "Todavía no. Completa los datos de abajo."));
      pintar();
      if (!viejo) $("formInstalar").classList.remove("oculto");
    }).catch(function () {
      pasos[1] = fila("El script responde", "mal", "Revisa que el script esté publicado como Aplicación web, con acceso «Cualquiera», y que la dirección sea la correcta.");
      ["Versión del script", "Hojas del sistema", "Carpeta de comprobantes", "Sistema instalado"].forEach(function (t) { pasos.push(fila(t, "")); });
      pintar();
    });
  }

  $("formInstalar").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var v = function (id) { return $(id).value.trim(); };
    var usuario = v("iUsuario").toLowerCase(), clave = $("iClave").value;
    var malo = !v("iEmpresa") ? "Escribe el nombre de tu empresa." :
      !v("iNombre") ? "Escribe tu nombre." :
      !/^[a-z0-9._-]{3,30}$/.test(usuario) ? "Usuario no válido: de 3 a 30 letras o números, sin espacios." :
      clave.length < 8 ? "La clave debe tener al menos 8 caracteres." :
      clave !== $("iClave2").value ? "Las dos claves no son iguales." : "";
    if (malo) return aviso(malo, "error");
    if (!confirm("¿Instalar ahora? Se crearán las hojas en tu hoja de Google. Solo se hace una vez.")) return;
    var b = $("btnInstalar"); b.disabled = true; b.textContent = "Instalando…";
    api("instalar", { empresa: v("iEmpresa"), nombre: v("iNombre"), usuario: usuario, clave: clave }).then(function (r) {
      b.disabled = false; b.textContent = "Instalar ahora";
      if (!r || !r.ok) { aviso((r && r.mensaje) || "No se pudo instalar. Inténtalo otra vez.", "error"); return verificar(); }
      $("iClave").value = ""; $("iClave2").value = ""; if (B) B.borrar();
      aviso("¡Instalación completa! Ya puedes ingresar con el usuario «" + usuario + "».");
      verificar();
    }).catch(function () { b.disabled = false; b.textContent = "Instalar ahora"; aviso("Sin conexión por ahora. Inténtalo otra vez.", "error"); });
  });
  /* 1.1.1 · lo escrito (empresa, nombre, usuario) se guarda en esta pestaña; las claves NUNCA */
  var B = window.IASYN_BORRADOR; if (B) B.iniciar({ campos: ["iEmpresa", "iNombre", "iUsuario"] });
  $("btnRevisar").addEventListener("click", verificar);
  verificar();
})();
