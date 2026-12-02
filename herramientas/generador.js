/* IASYN · página del generador · v1.0.2 */
(function () {
  "use strict";
  var P = window.PAQUETE, MIA = (window.IASYN_CONFIG || {}).URL_SCRIPT || "";
  var $ = function (id) { return document.getElementById(id); };
  function aviso(m, t) { var a = $("aviso"); a.textContent = m; a.className = "aviso ver" + (t === "error" ? " error" : ""); clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.className = "aviso"; }, 4500); }
  function fila(t, e, d) { var n = { ok: "Correcto", mal: "Falta", "": "Pendiente" }[e || ""]; return '<div class="estado-fila"><span>' + t + (d ? "<small>" + d + "</small>" : "") + '</span><span class="marca-estado ' + (e || "") + '">' + n + "</span></div>"; }
  var pasos = ["Dirección válida (/exec)", "No es TU dirección", "Archivos completos", "Sin rastro de tu dirección"];
  function pintar(est, det) { $("revision").innerHTML = pasos.map(function (t, i) { return fila(t, est[i], det[i]); }).join(""); }
  pintar([], []);

  $("formPaquete").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var url = $("gUrl").value.trim(), nombre = $("gNombre").value.trim(), est = [], det = [];
    $("listo").classList.add("oculto");
    if (!P.RE_EXEC.test(url)) { est[0] = "mal"; det[0] = "Debe empezar con https://script.google.com/macros/s/ y terminar en /exec."; pintar(est, det); return aviso("Revisa la dirección del cliente.", "error"); }
    est[0] = "ok";
    if (url === MIA) { est[1] = "mal"; det[1] = "Esa es la dirección de tu plataforma. Usa la del cliente nuevo."; pintar(est, det); return aviso("Esa es tu propia dirección.", "error"); }
    est[1] = "ok";
    if (!nombre) { pintar(est, det); return aviso("Escribe el nombre del negocio.", "error"); }
    pintar(est, det);
    var b = $("btnGenerar"); b.disabled = true; b.textContent = "Armando el paquete…";
    fetch("../paquete-archivos.json?_=" + Date.now()).then(function (r) { return r.json(); }).then(function (lista) {
      return Promise.all(lista.archivos.map(function (ruta) {
        return fetch("../" + ruta + "?_=" + Date.now()).then(function (r) { if (!r.ok) throw new Error(ruta); return r.arrayBuffer(); })
          .then(function (ab) { return { ruta: ruta, datos: new Uint8Array(ab) }; });
      })).then(function (arch) { return { lista: lista, arch: arch }; });
    }).then(function (x) {
      est[2] = "ok"; det[2] = x.arch.length + " archivos"; pintar(est, det);
      var enc = new TextEncoder(), dec = new TextDecoder(), base = "iasyn-" + P.slug(nombre);
      var texto = /\.(html|js|css|json|txt|xml)$/;
      x.arch.forEach(function (a) {
        if (a.ruta === "js/config.js") a.datos = enc.encode(P.cambiarConfig(dec.decode(a.datos), url));
        if (MIA && texto.test(a.ruta) && dec.decode(a.datos).indexOf(MIA) >= 0) throw new Error("Quedó tu dirección en " + a.ruta);
      });
      est[3] = "ok"; pintar(est, det);
      var leeme = "INSTALAR LA PLATAFORMA · " + nombre + "\r\n\r\n" +
        "1. En la hoja de Google del cliente: Extensiones > Apps Script. Borra todo y pega script/Codigo.gs.txt. Guarda.\r\n" +
        "2. Implementar > Nueva implementación > Aplicación web. Ejecutar como: Yo. Acceso: Cualquiera.\r\n" +
        "   (Este paquete ya trae la dirección: " + url + ")\r\n" +
        "3. Crea el repositorio y sube TODO lo que está dentro de la carpeta " + base + ", ARRASTRANDO también las carpetas css, js, img, iconos y script.\r\n" +
        "4. Publica (GitHub Pages o Cloudflare).\r\n" +
        "5. Abre tusitio/instalar.html, revisa el diagnóstico y crea el administrador.\r\n" +
        "6. Debe salir 6/6 Correcto. Luego en /panel: Configuración (WhatsApp, banco, redes).\r\n";
      var todos = x.arch.map(function (a) { return { ruta: base + "/" + a.ruta, datos: a.datos }; });
      todos.push({ ruta: base + "/LEEME-INSTALACION.txt", datos: enc.encode(leeme) });
      var blob = P.zip(todos), l = document.createElement("a");
      l.href = URL.createObjectURL(blob); l.download = base + ".zip"; document.body.appendChild(l); l.click();
      setTimeout(function () { URL.revokeObjectURL(l.href); l.remove(); }, 4000);
      $("nombreZip").textContent = "Descargado: " + base + ".zip (" + todos.length + " archivos)"; $("listo").classList.remove("oculto");
      aviso("Paquete listo para " + nombre + ".");
    }).catch(function (e) {
      if (!est[2]) { est[2] = "mal"; det[2] = "No se pudo leer " + (e.message || "un archivo") + ". Abre el generador desde tu sitio publicado."; }
      else { est[3] = "mal"; det[3] = e.message; }
      pintar(est, det); aviso("No se armó el paquete.", "error");
    }).then(function () { b.disabled = false; b.textContent = "Generar paquete"; });
  });
})();
