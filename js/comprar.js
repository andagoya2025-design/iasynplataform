/* IASYN · comprar · v1.0.0 */
(function () {
  "use strict";
  var I = window.IASYN, D = window.IASYN_DATOS;
  var $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(location.search);
  var estado = { s: q.get("s") || D.sistemas[0].id, o: q.get("o") || "", d: "1a", archivo: null, t: /^[a-z0-9-]{1,40}$/.test(q.get("t") || "") ? q.get("t") : "" };
  if (!estado.t && q.get("d") === "wa") { $("notaTarjeta").textContent = "✓ Recibimos tu diseño por WhatsApp. Ahora paga y sube tu comprobante."; $("notaTarjeta").classList.remove("oculto"); }
  if (estado.t) { $("notaTarjeta").textContent = "✓ Tu diseño de tarjeta «" + estado.t + "» quedó guardado. Al pagar, lo publicamos."; $("notaTarjeta").classList.remove("oculto"); }

  function sistema() { return D.sistemas.filter(function (x) { return x.id === estado.s; })[0] || D.sistemas[0]; }
  function pintarSistemas() {
    $("selSistema").innerHTML = D.sistemas.map(function (s) { return '<option value="' + s.id + '">' + s.nombre + "</option>"; }).join("");
    $("selSistema").value = sistema().id;
  }
  function pintarOpciones() {
    var s = sistema();
    if (s.unico) estado.d = "1a";
    $("tDuracion").classList.toggle("oculto", !!s.unico); $("opDuracion").classList.toggle("oculto", !!s.unico);
    $("campoModalidad").classList.toggle("oculto", !!s.unico); $("notaCuotas").classList.toggle("oculto", !!s.unico);
    if (s.unico) $("selModalidad").value = "Pago completo";
    var sinDiseno = s.id === "tarjeta-digital" && !estado.t && q.get("d") !== "wa";
    $("primeroDisena").classList.toggle("oculto", !sinDiseno);
    $("aDisenar").href = "https://andagoya2025-design.github.io/tarjetas/crear/?plan=" + encodeURIComponent(estado.o || "pro");
    document.querySelectorAll("#formCompra > .tarjeta:not(:first-child)").forEach(function (el) { el.classList.toggle("oculto", sinDiseno); });
    $("opTamano").classList.toggle("oculto", sinDiseno); $("btnEnviar").classList.toggle("oculto", sinDiseno); $("total").parentNode.classList.toggle("oculto", sinDiseno);
    if (!s.opciones.some(function (o) { return o.id === estado.o; })) estado.o = s.opciones[0].id;
    $("opTamano").innerHTML = s.opciones.map(function (o) {
      return '<button type="button" class="opcion' + (o.id === estado.o ? " sel" : "") + '" data-o="' + o.id + '"><b>' + o.nombre + "</b><span>" + I.dinero(I.precio(s.id, o.id)) + "</span><small>" + (s.unico ? "pago único" : "por 1 año") + "</small></button>";
    }).join("");
    $("opDuracion").innerHTML = D.duracion.map(function (d) {
      return '<button type="button" class="opcion' + (d.id === estado.d ? " sel" : "") + '" data-d="' + d.id + '"><b>' + d.nombre + "</b><small>" + d.nota + "</small></button>";
    }).join("");
    $("total").textContent = I.dinero(total());
  }
  function total() { return I.precio(estado.s, estado.o) * I.mult(estado.d); }
  function pintarPago() {
    var c = I.config, filas = [];
    if (c.banco) filas.push("<div><b>Banco:</b> " + esc(c.banco) + "</div>");
    if (c.tipo_cuenta) filas.push("<div><b>Tipo:</b> " + esc(c.tipo_cuenta) + "</div>");
    if (c.numero_cuenta) filas.push("<div><b>Cuenta:</b> " + esc(c.numero_cuenta) + "</div>");
    if (c.titular) filas.push("<div><b>Titular:</b> " + esc(c.titular) + "</div>");
    if (c.cedula_titular) filas.push("<div><b>Cédula/RUC:</b> " + esc(c.cedula_titular) + "</div>");
    if (filas.length) $("datosPago").innerHTML = filas.join("");
    if (c.payphone && /^https:\/\//.test(c.payphone)) { $("btnPayphone").href = c.payphone; $("btnPayphone").classList.remove("oculto"); }
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }

  $("selSistema").addEventListener("change", function () { estado.s = this.value; estado.o = ""; pintarOpciones(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".opcion"); if (!b) return;
    if (b.dataset.o) estado.o = b.dataset.o; if (b.dataset.d) estado.d = b.dataset.d; pintarOpciones();
  });

  // Comprobante: se reduce en el celular antes de enviarlo
  $("archivo").addEventListener("change", function () {
    var f = this.files[0]; if (!f) return;
    if (f.size > 8 * 1024 * 1024) { I.aviso("El archivo es muy grande. Usa una foto o un PDF de menos de 8 MB.", "error"); return; }
    if (f.type === "application/pdf") {
      var r = new FileReader(); r.onload = function () { estado.archivo = { nombre: f.name, tipo: f.type, b64: String(r.result).split(",")[1] }; mostrarListo("PDF listo: " + f.name); }; r.readAsDataURL(f); return;
    }
    var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () {
      var max = 1600, w = img.width, h = img.height, k = Math.min(1, max / Math.max(w, h));
      var cv = document.createElement("canvas"); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      var datos = cv.toDataURL("image/jpeg", 0.82); URL.revokeObjectURL(url);
      estado.archivo = { nombre: (f.name || "comprobante").replace(/\.[^.]+$/, "") + ".jpg", tipo: "image/jpeg", b64: datos.split(",")[1] };
      $("vista").src = datos; $("vista").classList.remove("oculto"); mostrarListo("Comprobante listo");
    };
    img.onerror = function () { I.aviso("No pudimos leer esa imagen. Prueba con otra foto.", "error"); };
    img.src = url;
  });
  function mostrarListo(t) { $("zonaSubir").querySelector("b").textContent = "✓ " + t; }

  $("formCompra").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = function (id) { return $(id).value.trim(); };
    if (!v("nombre")) return falta("nombre", "Escribe tu nombre.");
    if (I.soloNumeros(v("celular")).length < 9) return falta("celular", "Revisa tu número de celular.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("correo"))) return falta("correo", "Revisa tu correo.");
    if (!v("negocio")) return falta("negocio", "Escribe el nombre de tu negocio.");
    if (I.soloNumeros(v("ruc")).length < 10) return falta("ruc", "Escribe tu cédula o RUC (10 o 13 números).");
    if (!v("ciudad")) return falta("ciudad", "Escribe tu ciudad.");
    if (!estado.archivo) { I.aviso("Sube la foto de tu comprobante.", "error"); return; }
    if (!$("acepto").checked) { I.aviso("Acepta los términos para continuar.", "error"); return; }
    if (!I.conectado()) { I.aviso("Estamos actualizando el sistema. Escríbenos por WhatsApp.", "error"); return; }
    var b = $("btnEnviar"); b.disabled = true; b.textContent = "Enviando…";
    var s = sistema(), o = s.opciones.filter(function (x) { return x.id === estado.o; })[0], d = D.duracion.filter(function (x) { return x.id === estado.d; })[0];
    I.api("crearCompra", {
      sistema_id: s.id, sistema: s.nombre, opcion_id: o.id, opcion: o.nombre, duracion_id: d.id, duracion: s.unico ? "Pago único" : d.nombre, total: total(),
      medio: v("selMedio"), modalidad: v("selModalidad"), nombre: v("nombre"), celular: v("celular"), correo: v("correo"),
      negocio: v("negocio"), ruc: v("ruc"), ciudad: v("ciudad"), nota: v("nota"), archivo: estado.archivo, tarjeta_id: s.id === "tarjeta-digital" ? estado.t : ""
    }).then(function (r) {
      if (r && r.ok) location.href = "gracias.html?c=" + encodeURIComponent(r.codigo);
      else { I.aviso((r && r.mensaje) || "No pudimos enviar tu compra. Inténtalo otra vez.", "error"); b.disabled = false; b.textContent = "Enviar compra"; }
    }).catch(function () { I.aviso("Sin internet por ahora. Revisa tu conexión e inténtalo otra vez.", "error"); b.disabled = false; b.textContent = "Enviar compra"; });
  });
  function falta(id, msg) { $(id).focus(); I.aviso(msg, "error"); }

  pintarSistemas(); pintarOpciones();
  document.addEventListener("iasyn:listo", function () { pintarOpciones(); pintarPago(); });
  I.listo.then(function () { pintarOpciones(); pintarPago(); });
})();
