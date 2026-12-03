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
    if (estado.medio) pintarPago();
  }
  function total() { return I.precio(estado.s, estado.o) * I.mult(estado.d); }
  function cuentas() {
    var L = []; try { L = JSON.parse((I.contenido || {}).cuentas_bancarias || "[]") || []; } catch (e) {}
    return L.filter(function (c) { return c && c.activa !== "no" && c.banco && c.numero; });
  }
  function copiar(t, b) {
    var ok = function () { var o = b.textContent; b.textContent = "✓ Copiado"; setTimeout(function () { b.textContent = o; }, 1500); };
    try { navigator.clipboard.writeText(t).then(ok, function () { prompt("Copia este dato:", t); }); } catch (e) { prompt("Copia este dato:", t); }
  }
  /* Como MiPedido: tarjetas de colores por banco, copiar cada dato y «Pagaré a esta cuenta» */
  function tonoBanco(c) {
    var n = String(c.banco || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim().replace(/^banco\s+(?:de(?:l)?\s+)?/, "");
    var m = { pichincha: "#f5d325", guayaquil: "#a31368", pacifico: "#07569b", bolivariano: "#006c91", produbanco: "#007b46", internacional: "#e30613", austro: "#003d7c", "jep": "#00843d", "cooperativa jep": "#00843d" };
    var col = /^#[0-9a-f]{6}$/i.test(String(c.color || "")) ? c.color : (m[n] || "#334155");
    var rgb = [1, 3, 5].map(function (i) { var x = parseInt(col.slice(i, i + 2), 16) / 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); });
    var l = .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
    return { fondo: col, texto: (l + .05) / .05 >= 1.05 / (l + .05) ? "#000000" : "#ffffff" };
  }
  /* Logos de bancos (los mismos de MiPedido); si no carga, queda la inicial */
  function logoBanco(nombre) {
    var c = String(nombre || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, " ").replace(/^banco\s+(?:de(?:l)?\s+)?/, "");
    var L = {
      pichincha: "https://brandemia.org/sites/default/files/inline/images/logo_banco_pichincha_portada.jpg",
      guayaquil: "https://seeklogo.com/images/B/banco-guayaquil-2020-fondo-blanco-logo-097425DE72-seeklogo.com.png",
      pacifico: "https://iconlogovector.com/uploads/images/2026/04/lg-69f29264c62b8-Banco-del-Pacifico.webp",
      bolivariano: "https://www.temenos.com/wp-content/uploads/2019/05/Bolivariano-Casestudy-logo.jpg",
      produbanco: "https://diariobusinessnews.com/wp-content/uploads/2023/06/Produbanco.jpg"
    };
    return '<span class="banco-marca" aria-hidden="true"><span class="banco-inicial">' + esc(c.charAt(0).toUpperCase() || "B") + "</span>" + (L[c] ? '<img src="' + L[c] + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()">' : "") + "</span>";
  }
  function pintarPago() {
    var L = cuentas(), c0 = I.config || {}, pay = /^https:\/\//.test(c0.payphone || "");
    estado.cuentas = L;
    /* Formas de pago: Transferencia solo si hay cuentas (igual que MiPedido) */
    var F = [["Transferencia", "🏦", "Transferencia", L.length > 1 ? L.length + " bancos" : "A nuestra cuenta"], ["Depósito", "🏧", "Depósito", "En ventanilla o agente"]];
    if (pay) F.push(["Payphone", "💳", "Payphone", "Tarjeta de crédito o débito"]);
    F.push(["Otro", "💬", "Otro medio", "Te ayudamos por WhatsApp"]);
    if (!estado.medioUsuario || !F.some(function (f) { return f[0] === estado.medio; })) estado.medio = "Transferencia";
    $("selMedio").value = estado.medio;
    $("formas").innerHTML = F.map(function (f) { return '<button type="button" class="forma' + (estado.medio === f[0] ? " sel" : "") + '" data-forma="' + f[0] + '"><span>' + f[1] + "</span><b>" + f[2] + "</b><small>" + f[3] + "</small></button>"; }).join("");
    var tot = total(), h = "";
    if ((estado.medio === "Transferencia" || estado.medio === "Depósito") && !L.length && !c0.numero_cuenta) {
      h = estado.buscando ? '<p class="nota">Cargando nuestras cuentas…</p>' :
        '<p class="nota">Escríbenos y te enviamos los datos de la cuenta al instante.</p><a class="btn btn-verde btn-peq" style="margin-top:8px" target="_blank" rel="noopener" href="' + I.linkWa("Hola IASYN, quiero pagar mi compra de " + I.dinero(tot) + " por " + estado.medio.toLowerCase() + ". ¿Me envían los datos de la cuenta?") + '">Pedir datos de pago por WhatsApp</a>';
    } else if ((estado.medio === "Transferencia" || estado.medio === "Depósito") && L.length) {
      if (L.length === 1) estado.cta = 0;
      h = '<div class="cuentas">' + L.map(function (c, i) {
        var t = tonoBanco(c), sel = estado.cta === i, doc = String(c.cedula || "");
        return '<div class="cuenta-banco' + (sel ? " elegida" : "") + '" style="--banco:' + t.fondo + ";--banco-texto:" + t.texto + '">' +
          '<div class="cb-cabeza">' + logoBanco(c.banco) + '<div><b>' + esc(c.banco) + "</b><small>Cuenta " + (c.tipo === "Corriente" ? "corriente" : "de ahorros") + "</small></div></div>" +
          '<div class="cb-numero"><span>' + esc(c.numero) + '</span><button type="button" class="cb-copiar" data-copia="' + esc(String(c.numero).replace(/[ -]/g, "")) + '" aria-label="Copiar número de cuenta">📋</button></div>' +
          '<div class="cb-dato"><span>Titular</span><b>' + esc(c.titular) + '</b><button type="button" class="cb-copiar" data-copia="' + esc(c.titular) + '" aria-label="Copiar titular">📋</button></div>' +
          (doc ? '<div class="cb-dato"><span>' + (doc.length === 13 ? "RUC" : "Cédula") + "</span><b>" + esc(doc) + '</b><button type="button" class="cb-copiar" data-copia="' + esc(doc) + '" aria-label="Copiar documento">📋</button></div>' : "") +
          (c.correo ? '<div class="cb-dato"><span>Correo</span><b>' + esc(c.correo) + "</b></div>" : "") +
          (L.length > 1 ? '<button type="button" class="cb-elegir" data-cta="' + i + '">' + (sel ? "✓ Pagaré a esta cuenta" : "Pagaré a esta cuenta") + "</button>" : "") + "</div>";
      }).join("") + "</div>" +
        '<div class="cb-monto"><span>Monto exacto</span><b>' + I.dinero(tot) + '</b><button type="button" class="cb-copiar" data-copia="' + Number(tot).toFixed(2) + '" aria-label="Copiar monto">📋</button></div>' +
        (L.length > 1 ? '<p class="nota" style="margin:6px 0 0">💡 Si pagas desde el mismo banco, se acredita al instante.</p>' : "");
    } else if (estado.medio === "Payphone" && pay) {
      h = '<div class="cb-monto"><span>Monto</span><b>' + I.dinero(tot) + '</b></div><a class="btn btn-verde" style="margin-top:10px" target="_blank" rel="noopener" href="' + esc(c0.payphone) + '">Pagar con Payphone</a><p class="nota" style="margin-top:8px">Al terminar, toma captura del pago y súbela abajo.</p>';
    } else if (estado.medio === "Otro") {
      h = '<p class="nota">¿Pagas por otro medio (depósito, Deuna, efectivo en oficina)? Escríbenos y te ayudamos.</p><a class="btn btn-verde btn-peq" style="margin-top:8px" target="_blank" rel="noopener" href="' + I.linkWa("Hola IASYN, quiero pagar mi compra de " + I.dinero(tot) + " por otro medio.") + '">Escribir por WhatsApp</a>';
    }
    h += '<div class="politica">🔒 <span><b>Tu compra se activa cuando confirmemos el pago en nuestra cuenta.</b> Si pagas desde otro banco puede tardar un poco.</span></div>';
    if (h) $("datosPago").innerHTML = h;
    $("btnPayphone").classList.add("oculto");
    $("datosPago").onclick = function (e) {
      var b = e.target.closest("[data-copia]"); if (b) { e.preventDefault(); copiar(b.dataset.copia, b); return; }
      var k = e.target.closest("[data-cta]"); if (k) { estado.cta = +k.dataset.cta; pintarPago(); }
    };
    if (L.length) return;
    var c = I.config, filas = [];
    if (c.banco) filas.push("<div><b>Banco:</b> " + esc(c.banco) + "</div>");
    if (c.tipo_cuenta) filas.push("<div><b>Tipo:</b> " + esc(c.tipo_cuenta) + "</div>");
    if (c.numero_cuenta) filas.push("<div><b>Cuenta:</b> " + esc(c.numero_cuenta) + "</div>");
    if (c.titular) filas.push("<div><b>Titular:</b> " + esc(c.titular) + "</div>");
    if (c.cedula_titular) filas.push("<div><b>Cédula/RUC:</b> " + esc(c.cedula_titular) + "</div>");
    if (filas.length && (estado.medio === "Transferencia" || estado.medio === "Depósito")) $("datosPago").innerHTML = filas.join("") + '<div class="cb-monto"><span>Monto exacto</span><b>' + I.dinero(total()) + "</b></div>";
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }

  $("formas").addEventListener("click", function (e) { var b = e.target.closest("[data-forma]"); if (!b) return; estado.medio = b.dataset.forma; estado.medioUsuario = true; pintarPago(); });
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
    var porWa = $("porWa").checked && !estado.archivo;
    if (!estado.archivo && !porWa) { I.aviso("Sube la foto de tu comprobante o marca «Prefiero enviarlo por WhatsApp».", "error"); $("zonaSubir").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    var Lc = estado.cuentas || [];
    if ((estado.medio === "Transferencia" || estado.medio === "Depósito") && Lc.length > 1 && estado.cta == null) { I.aviso("Toca «Pagaré a esta cuenta» en la cuenta a la que pagaste.", "error"); $("datosPago").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    var aCta = (estado.medio === "Transferencia" || estado.medio === "Depósito") && Lc.length ? Lc[estado.cta || 0] : null;
    var notaPago = aCta ? "Pagó a: " + aCta.banco + " " + aCta.tipo + " ****" + String(aCta.numero).slice(-4) + ". " : "";
    if (!$("acepto").checked) { I.aviso("Acepta los términos para continuar.", "error"); return; }
    if (!I.conectado()) { I.aviso("Estamos actualizando el sistema. Escríbenos por WhatsApp.", "error"); return; }
    var b = $("btnEnviar"); b.disabled = true; b.textContent = "Enviando…";
    var s = sistema(), o = s.opciones.filter(function (x) { return x.id === estado.o; })[0], d = D.duracion.filter(function (x) { return x.id === estado.d; })[0];
    I.api("crearCompra", {
      sistema_id: s.id, sistema: s.nombre, opcion_id: o.id, opcion: o.nombre, duracion_id: d.id, duracion: s.unico ? "Pago único" : d.nombre, total: total(),
      medio: estado.medio, modalidad: v("selModalidad"), nombre: v("nombre"), celular: v("celular"), correo: v("correo"),
      negocio: v("negocio"), ruc: v("ruc"), ciudad: v("ciudad"), nota: (notaPago + v("nota")).slice(0, 400), archivo: estado.archivo, comprobante_whatsapp: porWa, tarjeta_id: s.id === "tarjeta-digital" ? estado.t : ""
    }).then(function (r) {
      if (r && r.ok) location.href = "gracias.html?c=" + encodeURIComponent(r.codigo) + "&t=" + encodeURIComponent(total()) + "&p=" + encodeURIComponent(s.nombre + " " + o.nombre) + (aCta ? "&a=" + encodeURIComponent(aCta.banco + " ****" + String(aCta.numero).slice(-4)) : "") + (porWa ? "&wa=1" : "");
      else { I.aviso((r && r.mensaje) || "No pudimos enviar tu compra. Inténtalo otra vez.", "error"); b.disabled = false; b.textContent = "Enviar compra"; }
    }).catch(function () { I.aviso("Sin internet por ahora. Revisa tu conexión e inténtalo otra vez.", "error"); b.disabled = false; b.textContent = "Enviar compra"; });
  });
  function falta(id, msg) { $(id).focus(); I.aviso(msg, "error"); }

  pintarSistemas(); pintarOpciones();
  document.addEventListener("iasyn:listo", function () { pintarOpciones(); pintarPago(); });
  I.listo.then(function () { pintarOpciones(); pintarPago(); });
  /* Pago: siempre trae las cuentas recién guardadas (sin esperar el guardado del navegador) */
  if (I.conectado && I.conectado()) {
    estado.buscando = true;
    I.api("publico", {}, "GET").then(function (r) {
      estado.buscando = false;
      if (r && r.ok && r.datos) { I.config = r.datos.config || I.config; I.contenido = r.datos.contenido || I.contenido; if (r.datos.precios) I.precios = r.datos.precios; try { localStorage.setItem("iasyn_publico_v2", JSON.stringify({ t: Date.now(), d: r.datos })); } catch (e) {} pintarOpciones(); }
      pintarPago();
    }).catch(function () { estado.buscando = false; pintarPago(); });
  }
})();
