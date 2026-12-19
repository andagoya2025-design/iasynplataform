/* IASYN · panel de administración · v1.10.16 (🎙️ «Míralo funcionando» de Max abre «Háblale ahora»: asistente/?ahora) · v1.10.15 (horas «1899» de la agenda se guardan solas como texto) · v1.10.11 (👗 Boutique: «Boutique (tienda de ropa)» en Nueva licencia sin venta, «👗 Instalar tienda nueva» con su instalador, prueba en «Míralo funcionando») · v1.10.10 (🦷 Odontología: licencias propias, «Odontología (consultorio)» en Nueva licencia sin venta, «🦷 Instalar consultorio nuevo» con su instalador) · v1.10.9 (🤖 Max en «▶️ Míralo funcionando»: sale con su prueba iasyndigital.fyi/asistente/ aunque la clave no exista; «Cambiar» la guarda como cualquier otra) · v1.10.8 (🤖 Max siempre en «Nueva licencia sin venta», aunque sus precios no estén guardados; el nombre del producto viaja con la licencia) · v1.10.7 (se actualiza solo al subir una versión nueva) · v1.10.6 (🍔 instalador de MiPedido en pedidos.iasyndigital.fyi) · v1.10.5 (Configuración se guarda sola, progreso, – / +, «← Volver» y atrás del navegador) · v1.10.4 (Configuración en grupos, hora sin 1899, 🏥 código en el paso 4, 🤖 Instalar asistente Max) · v1.10.1 (licencias desplegables, resumen por estado y lo urgente primero) · antes v1.1.0 (rápido: muestra lo último y actualiza por detrás) */
(function () {
  "use strict";
  var CFG = window.IASYN_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var S = { token: "", nombre: "", sec: "resumen", cache: {} };
  try { S.token = sessionStorage.getItem("iasyn_t") || ""; S.nombre = sessionStorage.getItem("iasyn_n") || ""; } catch (e) {}

  var SECCIONES = [
    ["resumen", "Resumen"], ["mipagina", "🌐 Mi página"], ["pagos", "💰 Pagos por revisar"], ["tarjetas", "Tarjetas"], ["ventas", "Ventas"], ["cotizaciones", "📝 Cotizaciones"], ["clientes", "Clientes"],
    ["licencias", "🔑 Licencias"], ["instalar", "🏥 Instalar clínica nueva"], ["instalarrest", "🍔 Instalar restaurante nuevo"], ["instalarmax", "🤖 Instalar asistente Max"], ["instalarodo", "🦷 Instalar consultorio nuevo"], ["instalartienda", "👗 Instalar tienda nueva"], ["citas", "Citas"], ["precios", "Precios"], ["contenido", "Textos de la página"],
    ["interruptores", "⚙️ Contrato y avisos"], ["aceptaciones", "📜 Aceptaciones"], ["cuentas", "Cuentas bancarias"], ["config", "Configuración"], ["usuarios", "Usuarios"], ["bitacora", "Bitácora"]
  ];
  var TEXTOS = [
    ["inicio_lineas", "Inicio · línea superior", "Sistemas de gestión · Desarrollo web · Automatización · Inteligencia artificial"],
    ["inicio_titulo", "Inicio · título grande", "Tecnología premium para negocios en evolución"],
    ["inicio_subtitulo", "Inicio · texto bajo el título", "Sistemas de gestión, desarrollo web y automatización inteligente. Soluciones tecnológicas de alto nivel, implementación personalizada y soporte especializado."],
    ["nosotros_intro", "Nosotros · introducción", ""], ["nosotros_mision", "Nosotros · misión", ""], ["nosotros_compromiso", "Nosotros · compromiso", ""], ["nosotros_equipo", "Nosotros · equipo", ""],
    ["contacto_horario", "Contacto · horario", "Lunes a viernes de 09:00 a 18:00 · Sábados de 09:00 a 13:00"], ["contacto_ciudad", "Contacto · ciudad", "Guayaquil, Ecuador · Atención en todo el país y en línea."],
    ["pie_texto", "Pie de página · texto", ""], ["pie_ciudad", "Pie de página · ciudad (todas las páginas)", "Guayaquil, Ecuador"], ["terminos_fecha", "Términos · fecha de vigencia", "Vigente desde diciembre de 2026."]
  ];

  /* 1.10.4 · Configuración en grupos (clave → grupo). Lo que no esté en ningún grupo va a «Seguridad y más»: nunca se pierde una clave.
     1.10.5 · se guarda sola (cada caja al terminar de escribir), «Tu tienda está lista al N %», botones – / +, ejemplos reales,
     vista previa de turnos, pruebas con ✔/○, seguridad en una frase, instalador con candado, cajas alineadas. */
  var CFG_GRUPOS = [
    ["empresa", "🏢", "Tu empresa", "Así te encuentran tus clientes", ["empresa", "whatsapp", "correo"]],
    ["venta", "🛒", "Cómo vendo", "Licencias de 1, 2 o 3 años, 50/50 y descuento", ["venta_2a", "mult_2a", "venta_3a", "mult_3a", "venta_50", "descuento_pago_completo"]],
    ["pagos", "💳", "Cobros y pagos", "Cuentas, Payphone, PayPal y Deuna", ["payphone", "paypal", "deuna_qr", "dias_historial_cliente"]],
    ["citas", "🗓️", "Tu agenda", "1 · Tu semana normal · 2 · Excepciones del mes (calendario)", ["agenda_dias", "agenda_desde", "agenda_hasta", "agenda_minutos", "agenda_dias_adelante", "agenda_almuerzo_desde", "agenda_almuerzo_hasta", "agenda_sab_desde", "agenda_sab_hasta", "agenda_cerrados", "agenda_abiertos", "agenda_horas_cerradas"]],
    ["citas_modo", "💬", "Cómo atiendes las citas", "En línea, presencial o por llamada, y tu dirección", ["agenda_linea", "agenda_presencial", "agenda_llamada", "agenda_direccion"]],
    ["redes", "📣", "Redes sociales", "Tus redes de IASYN · salen en el pie de la tienda", ["facebook", "instagram", "tiktok", "video_nosotros"]],
    ["contratos", "📜", "Contratos, renovaciones y límites", "Interruptores: aceptación del contrato, avisos de vencimiento y límites de cambios de tarjetas", ["aceptacion_activa", "anexo_sistemas", "renovacion_activa", "renovacion_avisos", "renovacion_aviso_dueno", "renovacion_hora", "limites_activos", "lim_imagenes_elite", "lim_logos_elite", "lim_textos_elite", "aceptacion_guardar_navegador", "contrato_version", "privacidad_version", "anexo_version", "contrato_hash", "privacidad_hash", "anexo_hash"]],
    ["pruebas", "▶️", "Míralo funcionando", "La prueba de cada sistema antes de comprar", "ejemplo_"],
    ["instal", "🛠️", "Instaladores", "Para instalar clínicas nuevas", ["url_instalador_medico", "url_molde_medico"]],
    ["avanzado", "🔒", "Seguridad", "Protege la entrada a tu panel", ["intentos_max", "intentos_minutos"]]
  ];
  var CFG_IMPORTANTES = ["empresa", "whatsapp", "correo"];
  /* 1.10.17 · PLATAFORMA: interruptores Sí/No de «🛒 Cómo vendo» (la tienda y el script 1.10.2 los respetan) */
  var HORAS_AG = ["agenda_desde", "agenda_hasta", "agenda_almuerzo_desde", "agenda_almuerzo_hasta", "agenda_sab_desde", "agenda_sab_hasta"], CAL_OCULTO = ["agenda_cerrados", "agenda_abiertos", "agenda_horas_cerradas"];
  var CFG_SINO = ["venta_2a", "venta_3a", "venta_50", "agenda_linea", "agenda_presencial", "agenda_llamada", "aceptacion_activa", "renovacion_activa", "renovacion_aviso_dueno", "limites_activos", "aceptacion_guardar_navegador"]; /* 1.10.37: interruptores nuevos */
  var CFG_NUM = ["descuento_pago_completo", "mult_2a", "mult_3a", "agenda_minutos", "agenda_dias_adelante", "intentos_max", "intentos_minutos", "dias_historial_cliente"];
  /* clave: [paso, mínimo, máximo, texto después] */
  var CFG_PASO = { mult_2a: [0.1, 1, 10, "años"], mult_3a: [0.5, 1, 10, "años"], descuento_pago_completo: [1, 0, 90, "%"], agenda_minutos: [5, 10, 240, "min"], agenda_dias_adelante: [1, 1, 365, "días"],
    dias_historial_cliente: [10, 10, 3650, "días"], intentos_max: [1, 3, 50, ""], intentos_minutos: [1, 1, 120, ""] };
  var CFG_URL = ["facebook", "instagram", "tiktok", "video_nosotros", "payphone", "paypal", "deuna_qr", "url_molde_medico"];
  var CFG_ETIQ = { empresa: "Nombre de tu empresa", whatsapp: "Tu WhatsApp", correo: "Tu correo", mult_2a: "La de 2 años cuesta lo mismo que", mult_3a: "La de 3 años cuesta lo mismo que",
    venta_2a: "¿Vendes licencia de 2 años?", venta_3a: "¿Vendes licencia de 3 años?", venta_50: "¿Aceptas 50 % para empezar y 50 % antes de la entrega?",
    descuento_pago_completo: "Descuento si paga todo de una vez", agenda_dias: "Días que atiendes", agenda_desde: "Desde", agenda_hasta: "Hasta", agenda_minutos: "Cada cita dura", agenda_dias_adelante: "Pueden agendar con anticipación de hasta", agenda_linea: "💻 Cita en línea (videollamada)", agenda_presencial: "🏢 Cita presencial", agenda_llamada: "📞 Cita por llamada", agenda_direccion: "Dirección para la cita presencial", agenda_almuerzo_desde: "🍽️ Almuerzo (sin citas) desde", agenda_almuerzo_hasta: "🍽️ Almuerzo hasta", agenda_sab_desde: "Sábado desde (si es distinto)", agenda_sab_hasta: "Sábado hasta",
    video_nosotros: "🎬 Video de «Nosotros»", url_instalador_medico: "Instalador de clínicas", url_molde_medico: "Molde de IASYN Médico (hoja MAESTRO en Drive)", intentos_max: "Intentos de ingreso antes de esperar",
    intentos_minutos: "Minutos de espera", dias_historial_cliente: "Tus clientes ven sus compras terminadas durante", deuna_qr: "Imagen de tu QR de Deuna (enlace)", paypal: "Tu PayPal.me (clientes del exterior)", payphone: "Enlace de pago Payphone",
    facebook: "📘 Facebook", instagram: "📸 Instagram", tiktok: "🎵 TikTok" };
  var CFG_AYUDA = { whatsapp: "Aquí te escriben los clientes desde la tienda.", correo: "Aquí te llegan los avisos de compras.", descuento_pago_completo: "0 = sin descuento. Solo para sistemas pagados completos.", venta_50: "El sistema nunca se entrega sin el 100 % pagado: el panel no deja marcar «Entregado» con saldo.",
    venta_3a: "La de 1 año siempre está a la venta.", mult_2a: "Ej.: 1,6 = el cliente paga 1,6 años y usa 2.", mult_3a: "Ej.: 2 = el cliente paga 2 años y usa 3.",
    url_molde_medico: "Opcional. Si lo pegas, en 🏥 Instalar clínica nueva aparece el botón «Abrir el molde» en el paso 1.",
    url_instalador_medico: "Es la pantalla que instala una clínica nueva. Ya está puesta: cámbiala solo si soporte te lo pide.",
    video_nosotros: "Enlace de YouTube o Drive. Sale en la página «Nosotros» de tu tienda.", deuna_qr: "Sube la imagen a Drive y pega aquí su enlace.", dias_historial_cliente: "En «Mis compras». Después se ocultan solas." };
  /* lo que cuenta para «Tu tienda está lista al N %» */
  var CFG_PROGRESO = [["empresa", "Nombre"], ["whatsapp", "WhatsApp"], ["correo", "Correo"], ["ejemplo_iasyn-medico", "Prueba IASYN Médico"], ["_redes", "Una red social"]];

  function conectado() { return /^https:\/\/script\.google(usercontent)?\.com\//.test(CFG.URL_SCRIPT || ""); }
  function api(accion, datos, get) {
    if (!get && LECTURAS.indexOf(accion) < 0 && ["login", "cerrar"].indexOf(accion) < 0) CACHE = {};
    if (get) return fetch(CFG.URL_SCRIPT + "?" + new URLSearchParams(Object.assign({ accion: accion }, datos || {}))).then(function (r) { return r.json(); });
    return fetch(CFG.URL_SCRIPT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ accion: accion, token: S.token }, datos || {})) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (r && r.sesion === false) { salir(true); throw new Error("sesion"); } return r; });
  }
  /* Lecturas rápidas: muestra al instante lo último que se vio y actualiza por detrás */
  var LECTURAS = ["resumen", "tarjetas", "ventas", "cotizaciones", "clientes", "licencias", "citas", "precios", "contenido", "config", "usuarios", "bitacora", "aceptaciones", "interruptores"];
  var CACHE = {};
  function leer(accion) {
    var h = {}, sec = S.sec, obj = { then: function (fn) { h.fn = fn; return obj; }, catch: function (f) { h.err = f; return obj; } };
    setTimeout(function () {
      var c = CACHE[accion];
      if (c) { try { h.fn(c); } catch (e) {} }
      api(accion).then(function (r) {
        if (S.sec !== sec || !r || !r.ok) { if (!c && h.err && (!r || !r.ok)) h.err(new Error("lectura")); return; }
        if (!c || JSON.stringify(c) !== JSON.stringify(r)) { CACHE[accion] = r; h.fn(r); }
      }).catch(function (e) { if (!c && h.err) h.err(e); });
    }, 0);
    return obj;
  }
  function aviso(m, t) { var a = $("aviso"); a.textContent = m; a.className = "aviso ver" + (t === "error" ? " error" : ""); clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.className = "aviso"; }, 3600); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  /* 1.8.0 (69): «2029-12-04» → «4 de diciembre de 2029» en los mensajes al cliente */
  function fechaLarga(f) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(f || "")); if (!m) return String(f || ""); return Number(m[3]) + " de " + ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"][Number(m[2]) - 1] + " de " + m[1]; }
  function dinero(n) { return "$" + Number(String(n).replace(/[^0-9.]/g, "") || 0).toLocaleString("es-EC", { maximumFractionDigits: 2 }); }
  /* 1.10.33 · el ✅ se dibuja (en algunos celulares sale como un cuadrito claro) */
  function tilde(h) { return String(h).replace(/✅/g, '<i class="tilde" aria-hidden="true"></i>'); }
  /* 1.10.33 · cuadro propio azul y dorado en vez del «iasyndigital.fyi dice» del navegador.
     preguntar(o) → Promise de { valor, casilla } o null si cancela. o = { titulo, texto, ok, no, peligro, casilla, campo:{etiqueta, valor, tipo, minimo, aviso} } */
  function preguntar(o) {
    return new Promise(function (res) {
      var v = document.createElement("div"); v.className = "dlg-avisar"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true");
      v.innerHTML = '<div class="dlg-caja"><h3>' + esc(o.titulo || "¿Seguro?") + "</h3>" + (o.texto ? '<p class="nota" style="white-space:pre-line;max-height:40vh;overflow:auto">' + tilde(esc(o.texto)) + "</p>" : "") +
        (o.campo ? '<div class="campo" style="margin-top:10px"><label for="pqC">' + esc(o.campo.etiqueta || "") + '</label><input id="pqC" type="' + esc(o.campo.tipo || "text") + '" autocomplete="off" style="width:100%"></div><p class="nota" id="pqAv" style="color:#f0b35a;margin:6px 0 0" role="alert"></p>' : "") +
        (o.casilla ? '<label class="nota" style="display:flex;gap:8px;margin-top:10px;align-items:center"><input type="checkbox" id="pqK"> ' + esc(o.casilla) + "</label>" : "") +
        '<div class="fila-btn" style="margin-top:14px"><button class="btn ' + (o.peligro ? "btn-rojo" : "btn-verde") + '" type="button" id="pqOk">' + esc(o.ok || "Sí, seguir") + '</button><button class="btn btn-gris" type="button" id="pqNo">' + esc(o.no || "Cancelar") + "</button></div></div>";
      document.body.appendChild(v);
      var ok = v.querySelector("#pqOk"), no = v.querySelector("#pqNo"), c = v.querySelector("#pqC"), k = v.querySelector("#pqK"), av = v.querySelector("#pqAv");
      if (c) c.value = o.campo.valor == null ? "" : o.campo.valor;
      function tecla(e) { if (e.key === "Escape") fin(null); }
      function fin(r) { document.removeEventListener("keydown", tecla); v.remove(); res(r); }
      document.addEventListener("keydown", tecla);
      v.addEventListener("click", function (e) { if (e.target === v) fin(null); });
      no.addEventListener("click", function () { fin(null); });
      ok.addEventListener("click", function () {
        var val = c ? c.value.trim() : "";
        if (o.campo && o.campo.minimo && val.length < o.campo.minimo) { av.textContent = o.campo.aviso || "Escribe un poco más."; c.focus(); return; }
        fin({ valor: val, casilla: !!(k && k.checked) });
      });
      setTimeout(function () { try { (c || no).focus(); } catch (e) {} }, 50);
    });
  }
  /* Para botones: la 1.ª vez abre el cuadro y devuelve false; si el usuario acepta, el botón se toca solo y la 2.ª vez devuelve true
     (así el resto del código del botón queda igual que antes). El texto escrito queda en b.dataset.pqv y la casilla en b.dataset.pqk. */
  /* 1.10.48 · 🧩 Módulos de una licencia de clínica: casillas (el paquete base va siempre). Sin ninguna anotada = «sin control» (todo como hoy). */
  function nombresModulos(val, cat) {
    var ids = String(val || "").split(";").filter(Boolean);
    if (!ids.length) return "Módulos: sin control (todo activo)";
    return "Módulos: " + ids.map(function (i) { var m = cat.filter(function (x) { return x.id === i; })[0]; return m ? m.nombre.replace(/\s*\(.*\)/, "") : i; }).join(" + ");
  }
  function dlgModulos(codigo, val, cat, ok) {
    var v = document.createElement("div"), act = String(val || "").split(";").filter(Boolean), sinControl = !act.length; v.className = "dlg-avisar";
    v.innerHTML = '<div class="dlg-caja"><h3>🧩 Módulos de ' + esc(codigo) + '</h3><p class="nota">Marca lo que el cliente pagó. El paquete base va siempre. «Pronto» = todavía no se vende.</p>' +
      '<label class="nota" style="display:flex;gap:8px;margin-top:10px;align-items:center"><input type="checkbox" id="modSin"' + (sinControl ? " checked" : "") + '> Sin control (el sistema del cliente deja todo como está)</label><div id="modLista">' +
      cat.map(function (m) { return '<label class="nota" style="display:flex;gap:8px;margin-top:8px;align-items:center"><input type="checkbox" data-mod="' + esc(m.id) + '"' + (act.indexOf(m.id) >= 0 || (m.id === "base" && !sinControl) ? " checked" : "") + (m.id === "base" ? " disabled" : "") + '> ' + esc(m.nombre) + (m.tipo === "extra" ? " (extra)" : "") + (m.estado === "pronto" ? " · pronto" : "") + "</label>"; }).join("") + '</div>' +
      '<p class="nota" id="modAv" role="alert" style="color:#f0b35a;margin:8px 0 0"></p><div class="fila-btn" style="margin-top:14px"><button class="btn btn-verde" type="button" id="modOk">Guardar</button><button class="btn btn-gris" type="button" id="modNo">Cancelar</button></div></div>';
    document.body.appendChild(v);
    var sin = v.querySelector("#modSin"), lista = v.querySelector("#modLista"), okb = v.querySelector("#modOk"), av = v.querySelector("#modAv");
    /* 1.10.49 · las casillas de los extras NUNCA quedan bloqueadas: al marcar un extra se quita solo «Sin control» (antes, con «Sin control» marcado no dejaban marcar) */
    function pinta() { lista.style.opacity = sin.checked ? ".55" : "1"; var bs = lista.querySelector("[data-mod=base]"); if (bs) bs.checked = !sin.checked; }
    sin.addEventListener("change", pinta);
    Array.prototype.forEach.call(lista.querySelectorAll("input[data-mod]"), function (c) { if (c.dataset.mod !== "base") c.addEventListener("change", function () { if (c.checked && sin.checked) { sin.checked = false; pinta(); } }); });
    pinta();
    function cerrar() { v.remove(); }
    v.addEventListener("click", function (e) { if (e.target === v || e.target.id === "modNo") cerrar(); });
    okb.addEventListener("click", function () {
      var val2 = sin.checked ? "" : ["base"].concat(Array.prototype.filter.call(lista.querySelectorAll("input[data-mod]"), function (c) { return c.checked && c.dataset.mod !== "base"; }).map(function (c) { return c.dataset.mod; })).join(";");
      okb.disabled = true; ok(val2, cerrar, function (m) { okb.disabled = false; av.textContent = m || "No se pudo guardar."; });
    });
  }
  function pedirOk(b, o) {
    if (b.dataset.okc === "1") { b.dataset.okc = ""; return true; }
    if (b.dataset.pq === "1") return false;
    b.dataset.pq = "1";
    preguntar(o).then(function (r) { b.dataset.pq = ""; if (r) { b.dataset.okc = "1"; b.dataset.pqv = r.valor || ""; b.dataset.pqk = r.casilla ? "1" : ""; b.click(); } });
    return false;
  }
  /* Mensaje de WhatsApp con el enlace de una tarjeta ya publicada (botón «Enviar enlace») */
  function msgTarjeta(nom, T, cod) {
    var link = TARJ + "t/?id=" + encodeURIComponent(T.id);
    return "¡Hola " + nom + "! 🎉 Tu tarjeta digital «" + T.nombre + "» está en línea.\n\n👉 " + link + "\n\nCompártela con tus clientes y ponla en tu Instagram." +
      (T.plan === "elite" && T.clave ? "\n\n✏️ Para editarla cuando quieras (guarda este enlace, es privado: no lo compartas con nadie):\n" + TARJ + "editar/?id=" + encodeURIComponent(T.id) + "&k=" + encodeURIComponent(T.clave) : "") +
      (cod ? "\n\n📦 Tu compra: " + SEG + encodeURIComponent(cod) : "") + "\n\n¡Gracias por confiar en IASYN!";
  }
  /* Como MiPedido: «¿Avisar al cliente?» con botón (el navegador no lo bloquea porque lo tocas tú) */
  function avisarCliente(titulo, cel, txt) {
    var v = document.createElement("div"); v.className = "dlg-avisar";
    v.innerHTML = '<div class="dlg-caja"><h3>' + esc(titulo) + '</h3><p class="nota" style="white-space:pre-line;max-height:40vh;overflow:auto">' + tilde(esc(conTodas(cel, txt))) + '</p><div class="fila-btn" style="margin-top:14px"><a class="btn btn-verde" target="_blank" rel="noopener" href="' + wa(cel, txt) + '">💬 Avisar al cliente</a><button class="btn btn-gris" type="button">Ahora no</button></div></div>';
    v.addEventListener("click", function (e) { if (e.target === v || e.target.closest("button") || e.target.closest("a")) setTimeout(function () { v.remove(); }, 50); });
    document.body.appendChild(v);
  }
  /* 1.10.32 · ventana de entrega: enlace de la tienda/página (opcional, solo https://) + casilla «Es una prueba».
     o = { titulo, pregunta, que, conEnlace, enlace, conPrueba, boton, avisoSinEnlace, ok(url, prueba, cerrar, fallo) } */
  function dlgEntrega(o) {
    var v = document.createElement("div"), avisado = false; v.className = "dlg-avisar";
    v.innerHTML = '<div class="dlg-caja"><h3>' + esc(o.titulo) + '</h3><p class="nota">' + esc(o.pregunta) + "</p>" +
      (o.conEnlace ? '<div class="campo" style="margin-top:10px"><label for="enlE">Enlace de ' + esc(o.que) + " (opcional)</label>" + '<input id="enlE" type="url" inputmode="url" autocomplete="off" placeholder="https://" value="' + esc(o.enlace || "") + '" style="width:100%"></div><p class="nota" id="enlAv" style="color:#f0b35a;margin:6px 0 0" role="alert"></p>' : "") +
      (o.conPrueba ? '<label class="nota" style="display:flex;gap:8px;margin-top:10px;align-items:center"><input type="checkbox" id="enlP"' + (o.marcada ? " checked" : "") + '> Es una prueba (no avisar al cliente)</label>' : "") +
      '<div class="fila-btn" style="margin-top:14px"><button class="btn btn-verde" type="button" id="enlOk">' + esc(o.boton) + '</button><button class="btn btn-gris" type="button" id="enlNo">Cancelar</button></div></div>';
    document.body.appendChild(v);
    var ok = v.querySelector("#enlOk"), av = v.querySelector("#enlAv"), inp = v.querySelector("#enlE"), pr = v.querySelector("#enlP");
    function cerrar() { v.remove(); }
    v.addEventListener("click", function (e) { if (e.target === v || e.target.id === "enlNo") cerrar(); });
    if (inp) inp.addEventListener("input", function () { av.textContent = ""; avisado = false; ok.textContent = o.boton; });
    ok.addEventListener("click", function () {
      var url = inp ? inp.value.trim() : "";
      if (url && !/^https:\/\/[^\s<>"']+\.[a-z]{2,}/i.test(url)) { av.textContent = "El enlace debe empezar con https:// (por ejemplo https://mitienda.com)."; return; }
      if (o.conEnlace && !url && o.avisoSinEnlace && !avisado) { avisado = true; av.textContent = o.avisoSinEnlace; ok.textContent = "Entregar sin enlace"; return; }
      ok.disabled = true;
      o.ok(url, !!(pr && pr.checked), cerrar, function (msg) { ok.disabled = false; if (msg) av.textContent = msg; });
    });
    if (inp) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 50);
  }
  /* 24: las tarjetas viven dentro de la plataforma (misma dirección, cualquier alojamiento) */
  var TARJ = location.href.split("?")[0].replace(/[^/]*$/, "") + "tarjetas/";
  var SEG = location.href.split("?")[0].replace(/[^/]*$/, "") + "cliente.html?c=";
  /* 1.10.27 (TARJETAS, orden del dueño 08/12 20:50) · «📋 Todas tus compras» en CADA WhatsApp al cliente, como «Todos tus pedidos» de MiPedido:
     enlace personal cliente.html?t=CLAVE (la clave la da el script 1.10.7, acción clavesClientes). Con el script viejo no sale nada (sin error). */
  var TODAS = location.href.split("?")[0].replace(/[^/]*$/, "") + "cliente.html?t=", CT = {}, ctT = 0;
  function cargarClaves() { if (!S.token || Date.now() - ctT < 60000) return; ctT = Date.now(); api("clavesClientes").then(function (r) { if (!r || !r.ok || !r.datos) return; var nuevo = JSON.stringify(r.datos) !== JSON.stringify(CT); CT = r.datos; /* los botones de WhatsApp ya pintados se rehacen una vez con el enlace */ if (nuevo && ["pagos", "ventas", "licencias", "tarjetas", "clientes"].indexOf(S.sec) >= 0 && !document.querySelector(".dlg-avisar")) ir(S.sec, true); }).catch(function () {}); }
  /* 1.10.46 · #2 · igual que idCel del script 1.19.0: Ecuador = últimos 9 dígitos (como antes); exterior = «x» + número completo */
  function idCel(cel) { var d = String(cel == null ? "" : cel).replace(/\D/g, "").replace(/^00/, ""); return d.length < 9 ? "" : d.length === 9 || /^(0|593)/.test(d) ? d.slice(-9) : "x" + d; }
  /* 1.10.46 · #15 · igual que numEc del script 1.19.0: «1.000» = 1000 · «350,50» = 350.50 · dudoso = NaN */
  function numEc(v) {
    var s = String(v == null ? "" : v).replace(/\s|\$|usd/gi, ""); if (!s) return null;
    if (!/^\d[\d.,]*$/.test(s) || /[.,]$/.test(s)) return NaN;
    var r = function (x) { return Math.round(Number(x) * 100) / 100; }, n = (s.match(/[.,]/g) || []).length; if (!n) return r(s);
    var ul = Math.max(s.lastIndexOf("."), s.lastIndexOf(",")), sep = s.charAt(ul), otro = sep === "." ? "," : ".", ent = s.slice(0, ul), dec = s.slice(ul + 1);
    var miles = function (x, c) { return new RegExp("^[1-9]\\d{0,2}(\\" + c + "\\d{3})*$").test(x); };
    if (s.indexOf(otro) >= 0) return ent.indexOf(sep) < 0 && miles(ent, otro) && dec.length <= 2 ? r(ent.split(otro).join("") + "." + dec) : NaN;
    if (n > 1) return miles(s, sep) ? r(s.split(sep).join("")) : NaN;
    if (dec.length === 3) return miles(s, sep) ? r(ent + dec) : NaN;
    return dec.length <= 2 ? r(ent + "." + dec) : NaN;
  }
  function pintaNum(inp) {
    var n = numEc(inp.value), s = inp.nextElementSibling;
    if (!s || !s.classList.contains("num-ent")) { s = document.createElement("small"); s.className = "num-ent"; inp.parentNode.insertBefore(s, inp.nextSibling); }
    s.style.cssText = "display:block;font-size:12px;margin-top:3px;line-height:1.3;color:" + (isNaN(n) ? "#ff8a80" : "#9fb3a6");
    s.textContent = n === null ? "" : isNaN(n) ? "⚠️ No está claro: escríbelo sin puntos (1000 o 350.50)" : "Se guardará: $" + (n % 1 ? n.toFixed(2) : n);
    return n;
  }
  var NUM_SEL = 'tr[data-p] input, .item.cot input[data-f="pp"], .item.cot input[data-f="pd"]';
  document.addEventListener("input", function (e) { var t = e.target; if (t && t.matches && t.matches(NUM_SEL)) pintaNum(t); });
  function conTodas(cel, txt) { var k = CT[idCel(cel)]; return !k || String(txt).indexOf("cliente.html?t=") >= 0 ? txt : txt + "\n\n📋 Todas tus compras: " + TODAS + k; }
  function wa(cel, txt) { txt = conTodas(cel, txt); var n = String(cel || "").replace(/\D/g, ""); if (n.charAt(0) === "0") n = "593" + n.slice(1); else if (/^9\d{8}$/.test(n)) n = "593" + n; /* 1.10.47: la hoja quita el 0 (986535080) */ return "https://wa.me/" + n + "?text=" + encodeURIComponent(txt); }
  function guardarSesion() { try { sessionStorage.setItem("iasyn_t", S.token); sessionStorage.setItem("iasyn_n", S.nombre); } catch (e) {} }
  function falla() { aviso("Sin conexión por ahora. Inténtalo otra vez.", "error"); }

  /* ----- Acceso ----- */
  function inicio() {
    if (!conectado()) { $("cargando").classList.add("oculto"); $("fSinScript").classList.remove("oculto"); return; }
    if (S.token) return abrirApp();
    api("estado", {}, true).then(function (r) {
      $("cargando").classList.add("oculto");
      (r && r.instalado ? $("fIngreso") : $("fInstalar")).classList.remove("oculto");
    }).catch(function () { $("cargando").innerHTML = 'No pudimos conectar con el script. <a class="mas" href="instalar.html">Ver el diagnóstico →</a>'; });
  }
  $("btnIngresar").onclick = function () {
    var b = this; b.disabled = true;
    api("login", { usuario: $("lUsuario").value, clave: $("lClave").value }).then(function (r) {
      b.disabled = false;
      if (!r.ok) return aviso(r.mensaje, "error");
      S.token = r.token; S.nombre = r.nombre; guardarSesion(); $("lClave").value = ""; abrirApp();
    }).catch(function () { b.disabled = false; falla(); });
  };
  $("lClave").addEventListener("keydown", function (e) { if (e.key === "Enter") $("btnIngresar").click(); });
  function salir(vencida) {
    if (!vencida && S.token) api("cerrar").catch(function () {});
    S.token = ""; CACHE = {}; guardarSesion();
    $("vApp").classList.add("oculto"); $("vAcceso").classList.remove("oculto");
    ["fInstalar", "fSinScript"].forEach(function (i) { $(i).classList.add("oculto"); });
    $("cargando").classList.add("oculto"); $("fIngreso").classList.remove("oculto");
    if (vencida) aviso("Tu sesión terminó. Ingresa otra vez.");
  }
  $("btnSalir").onclick = function () { salir(false); };
  /* 1.10.23 · VERSIONES siempre a la vista (pedido del dueño 08/12): panel + script que está corriendo en Google.
     Si el script es más viejo que el que este panel espera, avisa «Pega el script X». Subir SCRIPT_ESPERADO cada vez que se entrega un script nuevo. */
  var PANEL_V = "1.10.50", SCRIPT_ESPERADO = "1.19.0"; // 1.10.46: precio entendido antes de guardar (#15), enlace «Todas tus compras» del exterior (#2), XML obligatorio en «📎 Enviar factura» (#7), aviso de fechas mal escritas en Licencias (#11) y «🧪 Marcar como prueba» · 1.10.45: ✉️ Correos (Resend), 📁 Carpeta de expedientes, 📎 Enviar factura · // 1.10.40: etiqueta al día (antes decía 1.10.37) y avisa si el script es anterior a 1.14.1
  function cmpV(a, b) { a = String(a || "0").split(".").map(Number); b = String(b || "0").split(".").map(Number); for (var i = 0; i < 3; i++) { var d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; }
  function pintarVersiones() {
    var el = $("versiones"); if (!el) return;
    var sv = S.verScript || "", al = sv && cmpV(sv, SCRIPT_ESPERADO) < 0;
    el.className = "versiones" + (al ? " vieja" : "");
    el.innerHTML = '<span>🖥️ Panel <b>' + PANEL_V + "</b></span><span>☁️ Cloud <b>" + (sv ? esc(sv) : "…") + "</b>" + (sv && !al ? " ✔" : "") + "</span>" +
      (al ? '<span class="v-alerta">⚠️ Pega el script ' + SCRIPT_ESPERADO + " y publícalo</span>" : "");
  }
  setInterval(pintarVersiones, 3000);


  /* ----- App ----- */
  function abrirApp() {
    $("vAcceso").classList.add("oculto"); $("vApp").classList.remove("oculto"); $("quien").textContent = S.nombre; if (S.verScript == null) { S.verScript = ""; api("resumen").then(function (r) { if (r && r.ok && r.datos && r.datos.version) { S.verScript = r.datos.version; if (S.sec === "ventas" || S.sec === "pagos") ir(S.sec); } pintarVersiones(); }).catch(function () {}); }
    $("nav").innerHTML = SECCIONES.map(function (s) { return '<a data-s="' + s[0] + '">' + s[1] + (s[0] === "pagos" ? ' <span class="num oculto" id="numPagos"></span>' : s[0] === "tarjetas" ? ' <span class="num oculto" id="numTar"></span>' : s[0] === "cotizaciones" ? ' <span class="num oculto" id="numCot"></span>' : "") + "</a>"; }).join("");
    var h0 = (location.hash || "").slice(1); if (h0 && VISTAS[h0] && SECCIONES.some(function (x) { return x[0] === h0; })) S.sec = h0;
    try { history.replaceState({ sec: S.sec }, "", "#" + S.sec); } catch (e) {}
    ir(S.sec);
    vigilar();
  }
  $("nav").addEventListener("click", function (e) { var a = e.target.closest("a[data-s]"); if (a) { ir(a.dataset.s); $("lateral").classList.remove("abierto"); } });
  $("btnLateral").onclick = function () { $("lateral").classList.toggle("abierto"); };
  $("btnRecargar").onclick = function () { ir(S.sec); };
  $("btnVolver").onclick = function () { if (S.pila.length) history.back(); else ir("resumen"); };
  window.addEventListener("popstate", function (e) {
    var s = e.state && e.state.sec; if (!s || !VISTAS[s] || $("vApp").classList.contains("oculto")) return;
    S.pila.pop(); ir(s, true); $("lateral").classList.remove("abierto");
  });
  /* 1.10.5 · «← Volver» y el «atrás» del navegador se quedan dentro del panel (antes te sacaban del panel) */
  S.pila = [];
  function ir(sec, desdeAtras) {
    cargarClaves(); /* 1.10.27 · claves de «📋 Todas tus compras» (máx. 1 vez por minuto) */
    if (sec !== S.sec && !desdeAtras && $("vApp") && !$("vApp").classList.contains("oculto")) { S.pila.push(S.sec); try { history.pushState({ sec: sec }, "", "#" + sec); } catch (e) {} }
    var bv = $("btnVolver"); if (bv) bv.classList.toggle("oculto", !S.pila.length);
    S.cfgPintado = false;
    S.sec = sec;
    document.querySelectorAll("#nav a").forEach(function (a) { a.classList.toggle("activo", a.dataset.s === sec); });
    $("tituloSec").textContent = (SECCIONES.filter(function (s) { return s[0] === sec; })[0] || ["", ""])[1];
    $("sec").innerHTML = '<p class="vacio">Cargando…</p>';
    (VISTAS[sec] || VISTAS.resumen)();
  }
  function fechaBonita(f) {
    var t = String(f || ""), m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(t);
    if (m) return m[3] + "/" + m[2] + "/" + m[1] + (m[4] ? " " + m[4] + ":" + m[5] : "");
    var d = new Date(t); if (isNaN(d)) return t;
    var p = function (n) { return String(n).padStart(2, "0"); };
    return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear() + (d.getHours() || d.getMinutes() ? " " + p(d.getHours()) + ":" + p(d.getMinutes()) : "");
  }
  function lista(arr, fn, vacio) { return arr.length ? arr.map(fn).join("") : '<p class="vacio">' + vacio + "</p>"; }
  function buscador(id, ph) { return '<div class="buscar"><input id="' + id + '" placeholder="' + ph + '"></div>'; }
  function filtrar(inputId, sel) {
    var i = $(inputId); if (!i) return;
    /* 1.10.38 · busca sin importar tildes ni mayúsculas, y también en datos que no se ven (cédula/RUC, correo) */
    var nz = function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };
    i.oninput = function () { var q = nz(i.value).trim(); document.querySelectorAll(sel).forEach(function (el) { el.style.display = nz(el.textContent + " " + (el.getAttribute("data-buscar") || "")).indexOf(q) >= 0 ? "" : "none"; }); };
  }
  function chipEstado(e) { var vis = { "Por confirmar": "Revisar pago", "Pago en revisión": "Pago por verificar", Suspendida: "Pausada" }[e] || e; var c = { "Por confirmar": "oro", "Pago en revisión": "oro", Publicada: "verde", Suspendida: "rojo", Borrador: "", Confirmada: "verde", "Pago verificado": "verde", "Pagada · lista para publicar": "verde", "Pago por verificar": "oro", "Pago rechazada": "rojo", "Pago anulada": "rojo", "En preparación": "oro", Entregado: "verde", Anulada: "rojo", Activa: "verde", Rechazada: "rojo", Cancelada: "rojo", Pendiente: "oro", Atendida: "verde", "No asistió": "rojo", Nueva: "oro", Cotizada: "oro", Aceptada: "oro", "Pagada 50 %": "oro", Pagada: "verde" }[e] || ""; return '<span class="chip ' + c + '">' + esc(vis) + "</span>"; }

  /* 1.10.0 · Licencias de TODOS los productos: filtro, tarjeta de cada licencia y enlaces */
  var TIPOS_LIC = [["todo", "Todo"], ["clinica", "🏥 Clínicas"], ["asistente", "🤖 Asistentes"], ["tarjeta", "💳 Tarjetas"], ["tienda", "🛍️ Tiendas"], ["pedidos", "🛵 Pedidos"], ["agenda", "📅 Agenda"], ["web", "🌐 Páginas web"], ["odontologia", "🦷 Odontología"]];
  var BASE = location.href.split("?")[0].split("#")[0].replace(/[^/]*$/, "");
  /* 1.10.10 · Odontología: su instalador vive en su propia casa (repo aurosanax/Odontologia-Pamela). Con dominio propio, cambiar SOLO estas líneas. */
  var INST_ODONTO = "https://odontologia.iasyndigital.fyi/instalar.html", WEB_ODONTO = "https://odontologia.iasyndigital.fyi/"; /* 1.10.13 · dominio propio (antes aurosanax.github.io/Odontologia-Pamela, sigue funcionando) */
  /* 1.10.11 · Boutique (tiendas de ropa, antes Toque Urbano): su instalador vive en su propia casa (repo andagoya2025-design/boutique). Con dominio propio, cambiar SOLO estas líneas. */
  var INST_TIENDA = "https://boutique.iasyndigital.fyi/instalar.html", WEB_TIENDA = "https://boutique.iasyndigital.fyi/", /* 1.10.13 · dominio propio (antes andagoya2025-design.github.io/boutique, sigue funcionando) */
    MOLDE_TIENDA = "https://docs.google.com/spreadsheets/d/1NwY_Ew82tddrrFFTiMwjKpfehmzpE02w2uo039WC3Ok/copy",
    PRUEBA_TIENDA = "https://boutique.iasyndigital.fyi/?x=AKfycbwyhh_nQbgQ4BsRDI83PvzfQL5XuqXuJQSB3iVEzcaWfbbH7L7-sOzWrSwbq7RLTKdL";
  function tipoLic(l) {
    if (/odonto/i.test(String(l.sistema || "") + " " + String(l.producto_tipo || ""))) return "odontologia"; /* 1.10.10 · antes del script 1.10.1 quedaban como «clinica» */
    if (l.producto_tipo) return l.producto_tipo;
    var t = String(l.sistema || "");
    return /tarjeta/i.test(t) ? "tarjeta" : /asistente|\bmax\b/i.test(t) ? "asistente" : /pedido/i.test(t) ? "pedidos" : /agenda/i.test(t) ? "agenda" : /toque|boutique|tienda/i.test(t) ? "tienda" : /p[aá]gina|\bweb\b/i.test(t) ? "web" : "clinica";
  }
  function paginaProducto(l) {
    var t = tipoLic(l), s = String(l.sistema || "");
    if (t === "tarjeta") return l.tarjeta_id && l.tarjeta_estado === "Publicada" ? TARJ + "t/?id=" + encodeURIComponent(l.tarjeta_id) : TARJ;
    if (t === "asistente") return BASE + "asistente/";
    if (t === "odontologia") return WEB_ODONTO;
    if (t === "tienda") return WEB_TIENDA; /* 1.10.11 */
    if (t === "clinica") return BASE + (/aurosanax/i.test(s) ? "aurosanax-erp.html" : "iasyn-medico.html");
    return BASE + ({ pedidos: "mipedido.html", agenda: "agenda-de-citas.html", tienda: "toque-urbano.html", web: "paginas-web.html" }[t] || "sistemas.html");
  }
  /* 1.10.2 · MiPedido (restaurantes): su instalador independiente vive en la casa de MiPedido (repo pedidos).
     Cuando exista el dominio propio, cambiar SOLO esta línea a https://pedidos.iasyndigital.fyi/instalar.html */
  var INST_PEDIDOS = "https://pedidos.iasyndigital.fyi/instalar.html"; /* 1.10.6 · dominio propio de MiPedido (antes github.io) */
  function codigoCorto(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "").slice(0, 40); }
  /* Las 4 apps de un restaurante instalado: ?n=<código corto>&x=<id de su /exec>. NUNCA el código de licencia. */
  function appsPedidos(l) {
    var m = /\/macros\/s\/([A-Za-z0-9_-]{20,120})\/exec/.exec(String(l.url_exec || "")); if (!m) return [];
    var base = INST_PEDIDOS.replace(/instalar\.html$/, ""), q = "?n=" + encodeURIComponent(codigoCorto(l.negocio || l.cliente) || "negocio") + "&x=" + encodeURIComponent(m[1]);
    return [["👑 Dueño", "Administrar", base + q], ["💵 Caja", "caja1 … caja5", base + "caja.html" + q], ["🛵 Motorizado", "Mis entregas", base + "driver.html" + q], ["🙋 Cliente", "Hacer pedido", base + "pedir.html" + q]];
  }
  function enlaceInstalacion(l, r) {
    var t = tipoLic(l), u = r.instalador || "https://medico.iasyndigital.fyi/instalacion.html";
    if (t === "pedidos") return INST_PEDIDOS + "?lic=" + encodeURIComponent(l.codigo);
    if (t === "clinica" && !/aurosanax/i.test(l.sistema || "")) return u + (u.indexOf("?") < 0 ? "?" : "&") + "lic=" + encodeURIComponent(l.codigo);
    if (t === "asistente") return BASE + "asistente/instalar.html?lic=" + encodeURIComponent(l.codigo);
    if (t === "odontologia") return INST_ODONTO + "?lic=" + encodeURIComponent(l.codigo);
    if (t === "tienda") return INST_TIENDA + "?lic=" + encodeURIComponent(l.codigo); /* 1.10.11 */
    return "";
  }
  /* 1.10.18 · «🔒 Revisar seguridad» (solo clínicas IASYN Médico instaladas, SCRIB 36): pregunta a la clínica
     …/exec?accion=iasynSeguridadResumen&lic=CÓDIGO. La clínica responde SOLO números (claves nuevas/viejas,
     pantallas que piden sin sesión en 7 días). No bloquea ni cambia nada. */
  function segUrl(l) {
    if (tipoLic(l) !== "clinica" || /aurosanax/i.test(l.sistema || "") || l.estado === "Anulada") return "";
    var u = String(l.url_exec || "").trim();
    return /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,120}\/exec$/.test(u) ? u + "?accion=iasynSeguridadResumen&lic=" + encodeURIComponent(l.codigo) : "";
  }
  /* 1.10.19 · «🔗 Conectar clínica»: clínicas IASYN Médico con licencia pero sin dirección /exec guardada
     (instaladas antes de las licencias). Guarda la dirección con amarrarLicencia (la misma del instalador). */
  function conectable(l) {
    return tipoLic(l) === "clinica" && !/aurosanax/i.test(l.sistema || "") && l.estado !== "Anulada" && !l.instalada && estLic(l) !== "cerrada";
  }
  var EXEC_OK = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,120}\/exec$/;
  function limpiarExec(u) { return String(u || "").trim().replace(/[?#].*$/, "").replace(/\/+$/, ""); }
  /* 1.10.1 · estado para ver y ordenar: primero lo urgente */
  function estLic(l) { return l.estado === "Anulada" ? "anulada" : l.activa === "No" ? "cerrada" : (l.calc || "vigente"); }
  var ORDEN_EST = { gracia: 0, aviso: 1, vigente: 2, cerrada: 3, anulada: 4 };
  var RES_LIC = [["vigente", "Al día", "verde"], ["aviso", "Vencen pronto", "oro"], ["gracia", "En gracia", "naranja"], ["cerrada", "Cerradas", "rojo"]];
  function tarjetaLic(l, hoy, r) {
    var calc = l.calc || "vigente", anul = l.estado === "Anulada", abierta = l.activa !== "No", sv = !/^\d{4}-\d{2}-\d{2}/.test(String(l.vence || "")), d = l.dias;
    var chip = anul ? ["Anulada", "rojo"] : !abierta ? ["En pausa", "rojo"] : { vigente: ["Al día", "verde"], aviso: ["Vence pronto", "oro"], gracia: ["En gracia", "naranja"], cerrada: ["Cerrada", "rojo"] }[calc] || ["—", ""];
    var vence = anul ? "Venta anulada" : l.fecha_mala ? "⚠️ Fecha mal escrita («" + esc(String(l.vence || "")) + "»): toca «+1 año» o «+1 mes» y queda bien escrita" : sv ? "Sin vencimiento" : (d < 0 ? "Venció el " : "Vence el ") + fechaBonita(l.vence) + (d == null ? "" : d === 0 ? " · hoy" : d > 0 ? " · faltan " + d + (d === 1 ? " día" : " días") : " · hace " + -d + (d === -1 ? " día" : " días"));
    var tipo = (TIPOS_LIC.filter(function (t) { return t[0] === tipoLic(l); })[0] || ["", "📦"])[1].split(" ")[0];
    var esT = tipoLic(l) === "tarjeta", inst = enlaceInstalacion(l, r), conex = l.ultima_conexion ? "Última conexión " + esc(fechaBonita(l.ultima_conexion)) + (l.version ? " · versión " + esc(l.version) : "") : "Aún no se conecta";
    var b = function (que, txt, extra) { return '<button class="btn btn-gris btn-peq" data-lic="' + esc(l.codigo) + '" data-que="' + que + '"' + (extra || "") + ">" + txt + "</button>"; };
    var tarjBtns = ""; /* 1.10.33 · botones propios de una tarjeta */
    if (esT && l.tarjeta_id) {
      var pubT = l.tarjeta_estado === "Publicada", linkT = TARJ + "t/?id=" + encodeURIComponent(l.tarjeta_id);
      tarjBtns = (pubT ? '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + esc(linkT) + '">🔗 Abrir tarjeta</a><button type="button" class="btn btn-borde btn-peq" data-copiar="' + esc(linkT) + '">Copiar enlace</button>' +
        (l.celular ? '<a class="btn btn-verde btn-peq" target="_blank" rel="noopener" href="' + wa(l.celular, "Hola " + String(l.cliente || "").split(" ")[0] + " 👋 Aquí está el enlace de tu tarjeta digital:\n👉 " + linkT + "\n\n¡Gracias por confiar en IASYN!") + '">📲 Enviar enlace</a>' : "") : "") +
        (pubT ? '<button type="button" class="btn btn-gris btn-peq" data-ltar="' + esc(l.tarjeta_id) + '" data-v="Suspendida">⏸️ Suspender tarjeta</button>' : l.tarjeta_estado === "Suspendida" && !anul ? '<button type="button" class="btn btn-gris btn-peq" data-ltar="' + esc(l.tarjeta_id) + '" data-v="Publicada">▶️ Reactivar tarjeta</button>' : "");
    }
    var corto = anul ? "Anulada" : l.fecha_mala ? "⚠️ Fecha mal escrita" : sv ? "Sin vencimiento" : d == null ? fechaBonita(l.vence) : d < 0 ? "Venció hace " + -d + (d === -1 ? " día" : " días") : d === 0 ? "Vence hoy" : "Faltan " + d + (d === 1 ? " día" : " días");
    var abiertaVista = !!(S.licAbiertas || {})[l.codigo], est = anul || !abierta ? "cerrada" : calc;
    /* 1.10.1 · desplegable: una línea sencilla; al tocarla se abren el código y los botones */
    return '<div class="item lic lic-' + est + (abiertaVista ? " abierta" : "") + '" data-cod="' + esc(l.codigo) + '">' +
      '<button type="button" class="lic-fila" data-abrir="' + esc(l.codigo) + '" aria-expanded="' + abiertaVista + '"><span class="lic-ico" aria-hidden="true">' + tipo + '</span>' +
      '<span class="lic-nom"><b>' + esc(l.negocio || l.cliente || "Sin nombre") + '</b><small>' + esc(l.sistema) + ((l.nivel || l.opcion) && (l.nivel || l.opcion) !== l.sistema ? " · " + esc(l.nivel || l.opcion) : "") /* 1.10.47: sin «Agenda de citas · Agenda de citas» */ + "</small></span>" +
      '<span class="lic-der"><span class="chip ' + chip[1] + '">' + chip[0] + '</span><small class="vence-' + est + '">' + corto + '</small></span><span class="lic-flecha" aria-hidden="true">▾</span></button>' +
      '<div class="lic-cuerpo">' +
      '<div class="lic-info">' +
        "<div><small>Cliente</small><b>" + esc(l.cliente || l.negocio || "—") + "</b>" + (l.celular ? '<span>📱 ' + esc(l.celular) + "</span>" : "") + "</div>" +
        "<div><small>Compra</small><b>" + (l.venta ? esc(l.venta) : "Sin venta") + "</b><span>" + (l.total !== "" && l.total != null ? dinero(l.total) + " · " : "") + "desde " + esc(fechaBonita(l.inicio)) + "</span></div>" +
        "<div><small>Instalación</small><b>" + (l.instalada ? "🔗 Instalada" : tipoLic(l) === "clinica" || tipoLic(l) === "asistente" || tipoLic(l) === "pedidos" || tipoLic(l) === "odontologia" || tipoLic(l) === "tienda" ? "Sin instalar" : "No aplica") + "</b>" + (esT ? "<span>Vive en IASYN: no hay que instalar nada</span>" : l.gmail ? "<span>" + esc(l.gmail) + "</span>" : "") + "</div>" +
      "</div>" +
      '<div class="lic-datos"><span class="copiable" data-copiar="' + esc(l.codigo) + '" title="Copiar código">' + esc(l.codigo) + ' ⧉</span><span>' + vence + "</span>" +
      (tipoLic(l) === "clinica" ? "<span>🖥️ " + (!Number(l.usuarios) ? "Firmas ilimitadas" : esc(l.usuarios) + (String(l.usuarios) === "1" ? " computadora que firma" : " computadoras que firman")) + "</span>" /* 1.10.25 · IASYN 2 */
        : (l.usuarios !== "" && l.usuarios != null ? "<span>👥 " + esc(l.usuarios) + (String(l.usuarios) === "1" ? " usuario" : " usuarios") + "</span>" : "")) + (l.tarjeta_estado ? "<span>Tarjeta " + esc(l.tarjeta_estado === "Suspendida" ? "pausada" : l.tarjeta_estado.toLowerCase()) + "</span>" : "") +
      (esT ? "" : "<span>" + (l.instalada ? "🔗 Instalada" + (l.instalado ? " " + esc(fechaBonita(l.instalado)) : "") + " · " : "") + conex + "</span>") + (l.nota ? '<span class="lic-nota">📝 ' + esc(l.nota) + "</span>" : "") + (tipoLic(l) === "clinica" && r.modulos_catalogo ? "<span>🧩 " + esc(nombresModulos(l.modulos, r.modulos_catalogo)) + "</span>" : "") + "</div>" +
      '<div class="fila-btn">' + (anul ? "" :
        '<button class="interruptor' + (abierta ? " si" : "") + '" data-lic="' + esc(l.codigo) + '" data-que="' + (abierta ? "no" : "si") + '" aria-pressed="' + abierta + '" title="' + (abierta ? "Poner en pausa (No)" : "Activar (Sí)") + '"><i></i><span>' + (abierta ? "Activa" : "En pausa") + "</span></button>" +
        (sv ? "" : b("mes", "+1 mes") + b("anio", "+1 año"))) +
      (l.celular ? '<a class="btn btn-verde btn-peq" target="_blank" rel="noopener" href="' + wa(l.celular, "Hola " + String(l.cliente || "").split(" ")[0] + ", te escribe IASYN sobre tu licencia de " + l.sistema + " (" + l.codigo + ")" + (sv ? "." : ", válida hasta el " + fechaLarga(l.vence) + ".")) + '">WhatsApp</a>' : "") + "</div>" +
      '<div class="fila-btn lic-mas">' + (anul || tipoLic(l) !== "clinica" || !r.modulos_catalogo ? "" : '<button type="button" class="btn btn-gris btn-peq" data-modlic="' + esc(l.codigo) + '" data-modval="' + esc(l.modulos || "") + '">🧩 Módulos</button>') + (anul ? "" : (esT ? "" : b("usuarios", tipoLic(l) === "clinica" ? "🖥️ Computadoras que firman" : "👥 Usuarios", ' data-val="' + esc(l.usuarios) + '"' + (tipoLic(l) === "clinica" ? ' data-firma="1"' : "")) + b("nivel", "⚙️ Nivel", ' data-val="' + esc(l.nivel || l.opcion) + '"')) + b("nota", "📝 Nota", ' data-val="' + esc(l.nota) + '"') +
        (l.instalada ? b("liberar", "♻ Liberar") : "") + (inst ? '<button type="button" class="btn btn-gris btn-peq" data-copiar="' + esc(inst) + '">🔗 Enlace de instalación</button>' : "") +
        (tipoLic(l) === "pedidos" && l.instalada ? '<button type="button" class="btn btn-oro btn-peq" data-qrapps="' + esc(l.codigo) + '">📲 Ver QR de las apps</button>' : "") +
        (segUrl(l) ? '<button type="button" class="btn btn-oro btn-peq" data-seg="' + esc(l.codigo) + '">🔒 Revisar seguridad</button>' : "") +
        (conectable(l) ? '<button type="button" class="btn btn-oro btn-peq" data-conectar="' + esc(l.codigo) + '">🔗 Conectar clínica</button>' : "")) +
      tarjBtns + (esT && l.tarjeta_estado === "Publicada" ? "" : '<a class="btn btn-gris btn-peq" href="' + esc(paginaProducto(l)) + '" target="_blank" rel="noopener">Ver producto</a>') + "</div>" +
      (tipoLic(l) === "pedidos" && l.instalada ? '<div class="lic-qrs oculto" data-apps="' + esc(JSON.stringify(appsPedidos(l))) + '"></div>' : "") +
      (segUrl(l) ? '<div class="lic-seg oculto" data-url="' + esc(segUrl(l)) + '"></div>' : "") +
      (conectable(l) ? '<div class="lic-con oculto"><p class="nota">Pega la dirección de esta clínica (la que termina en <b>/exec</b>). Está en su script: <b>Implementar › Gestionar implementaciones › URL de la aplicación web</b>. Se pone una sola vez.</p>' +
        '<input type="url" class="con-url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://script.google.com/macros/s/…/exec">' +
        '<div class="fila-btn"><button type="button" class="btn btn-oro btn-peq" data-conguardar="' + esc(l.codigo) + '">Conectar</button><button type="button" class="btn btn-gris btn-peq" data-concerrar="1">Cancelar</button></div><p class="con-msj nota"></p></div>' : "") +
      "</div></div>";
  }

  var VISTAS = {
    resumen: function () {
      leer("resumen").then(function (r) {
        var d = r.datos || {}; if (d.version) S.verScript = d.version; marcarPagos(Number(d.por_confirmar || 0) + Number(d.saldos_revision || 0)); marcarTar(d.tarjetas_pendientes);
        $("sec").innerHTML = '<div class="cifras">' +
          '<div class="cifra" data-ir="pagos"><b style="color:var(--oro)">' + d.por_confirmar + "</b><span>Pagos por revisar</span></div>" +
          (d.por_entregar != null ? '<div class="cifra" data-ir="ventas"><b style="color:var(--oro)">' + d.por_entregar + "</b><span>Ventas por entregar</span></div>" : "") +
          '<div class="cifra" data-ir="tarjetas"><b style="color:var(--oro)">' + (d.tarjetas_pendientes || 0) + "</b><span>Tarjetas por publicar</span></div>" +
          '<div class="cifra" data-ir="licencias"><b style="color:var(--verde)">' + d.licencias_activas + "</b><span>Licencias activas</span></div>" +
          '<div class="cifra" data-ir="licencias"><b style="color:#e0763b">' + d.vencen_pronto + "</b><span>Vencen en 30 días</span></div>" +
          '<div class="cifra" data-ir="citas"><b>' + d.citas_semana + "</b><span>Citas esta semana</span></div>" +
          '<div class="cifra" data-ir="ventas"><b>' + dinero(d.ventas_mes) + "</b><span>Ventas confirmadas del mes</span></div></div>" +
          '<div class="item"><h3>Accesos rápidos</h3><div class="fila-btn"><a class="btn btn-borde btn-peq" href="index.html" target="_blank">Ver mi página</a><a class="btn btn-gris btn-peq" href="herramientas/generador-paquete.html" target="_blank">Generador de paquete</a><button class="btn btn-gris btn-peq" data-ir="precios">Cambiar precios</button><button class="btn btn-gris btn-peq" data-ir="cuentas">Cuentas bancarias</button><button class="btn btn-gris btn-peq" data-ir="config">WhatsApp y correo</button></div><p class="nota" style="margin-top:10px">Versión ' + esc(d.version) + "</p></div>";
      }).catch(falla);
    },
    pagos: function () { ventas(true); },
    /* 23 · Mi página: accesos rápidos + QR para compartir */
    mipagina: function () {
      var B = location.href.split("?")[0].replace(/[^/]*$/, ""), L = [
        ["🏠", "Mi página", "Lo que ven tus clientes: sistemas, servicios y precios.", B + "index.html"],
        ["🛒", "Carrito y compra", "Donde tus clientes pagan.", B + "comprar.html"],
        ["📇", "Diseñador de tarjetas", "Donde tus clientes crean su tarjeta (envíales este enlace).", TARJ + "crear/"],
        ["🎨", "Vitrina de diseños", "Los 6 diseños (uno es la tarjeta con voz) para mostrar a tus clientes.", TARJ + "disenos/"],
        ["📦", "Seguimiento del cliente", "La app «IASYN Cliente»: ahí ven en qué va su compra.", B + "cliente.html"]];
      $("sec").innerHTML = '<div class="grid-pag">' + L.map(function (x) {
        return '<div class="item pag"><div class="pag-ico">' + x[0] + '</div><div class="pag-txt"><h3>' + x[1] + '</h3><p class="meta">' + x[2] + '</p><code>' + esc(x[3]) + '</code><div class="fila-btn"><a class="btn btn-oro btn-peq" target="_blank" rel="noopener" href="' + esc(x[3]) + '">Abrir</a><button type="button" class="btn btn-borde btn-peq" data-copiar="' + esc(x[3]) + '">🔗 Copiar</button><a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(x[3]) + '">💬 Compartir</a><button type="button" class="btn btn-gris btn-peq" data-qr="' + esc(x[3]) + '">▦ QR</button></div></div></div>';
      }).join("") + '</div><div id="qrPag" class="qr-pag oculto"></div>';
    },
    tarjetas: function () {
      leer("tarjetas").then(function (r) {
        var base = TARJ, L = r.datos || [];
        marcarTar(L.filter(function (t) { return t.estado === "Pago en revisión"; }).length);
        var seg = location.href.replace(/panel\.html.*$/, "cliente.html");
        /* Estado del pago de cada tarjeta (según su venta) para no confundir «Pago en revisión» con «ya pagada» */
        var EV = {}; ((CACHE.ventas || {}).datos || []).forEach(function (v) { EV[v.codigo] = v.estado; });
        if (!CACHE.ventas) api("ventas").then(function (rv) { if (rv && rv.ok) { CACHE.ventas = rv; if (S.sec === "tarjetas") ir("tarjetas"); } }).catch(function () {});
        /* 1.10.34 · uso de cambios del mes por tarjeta (solo si el script es 1.11.0 y limites_activos = sí) */
        var LM = {}; ((CACHE.lim && CACHE.lim.activos && CACHE.lim.datos) || []).forEach(function (x) { LM[x.id] = x.limites; });
        if (!CACHE.lim) api("limitesTarjetas").then(function (rl) { CACHE.lim = rl && rl.ok ? rl : { ok: false, activos: false, datos: [] }; if (S.sec === "tarjetas" && CACHE.lim.activos) ir("tarjetas"); }).catch(function () { CACHE.lim = { ok: false, activos: false, datos: [] }; });
        var lineaLim = function (t) { var m = LM[t.id]; if (!m || t.estado !== "Publicada") return ""; var f = function (k, n) { var q = m[k]; return n + " <b>" + q.usado + (q.limite === null ? "" : "/" + (q.limite + q.extra)) + "</b>"; };
          return '<div class="meta">📅 Cambios de este mes · ' + f("imagenes", "imágenes") + " · " + f("logos", "logos") + " · " + f("textos", "textos") + "</div>"; };
        var btnsExtra = function (t) { if (!LM[t.id] || t.estado !== "Publicada") return ""; return [["imagenes", "imagen"], ["logos", "logo"], ["textos", "texto"]].map(function (k) { return '<button type="button" class="btn btn-gris btn-peq" data-extra="' + esc(t.id) + "|" + k[0] + '" title="Le da un cambio más solo este mes">➕ 1 ' + k[1] + "</button>"; }).join(""); };
        var estadoTar = function (t) { if (t.estado !== "Pago en revisión") return t.estado; var e = EV[t.venta]; return e === "Confirmada" ? "Pagada · lista para publicar" : e === "Rechazada" || e === "Anulada" ? "Pago " + e.toLowerCase() : "Pago por verificar"; };
        /* 1.9.1 (73) · herramientas de tarjetas ARRIBA (antes solo estaban al fondo de Resumen; no se quitó nada de allá) */
        var DIS = base + "crear/", herr = '<div class="item" style="border-color:var(--oro);margin-bottom:14px"><h3>🧰 Herramientas de tarjetas</h3><div class="fila-btn">' +
          '<a class="btn btn-oro btn-peq" target="_blank" rel="noopener" href="' + esc(DIS) + '">📇 Diseñador</a>' +
          '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + esc(base + "disenos/") + '">🎨 Ver diseños</a>' +
          '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + esc(base + "generador/") + '">🛠️ Generador de tarjetas</a>' +
          '<a class="btn btn-gris btn-peq" target="_blank" rel="noopener" href="herramientas/generador-paquete.html">📦 Generador de paquete</a>' +
          '<button type="button" class="btn btn-gris btn-peq" data-ir="precios">💲 Cambiar precios</button>' +
          '<button type="button" class="btn btn-gris btn-peq" data-ir="cuentas">🏦 Cuentas bancarias</button>' +
          '<button type="button" class="btn btn-gris btn-peq" data-ir="config">💬 WhatsApp y correo</button>' +
          '<a class="btn btn-verde btn-peq" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent("Hola 👋 Crea aquí tu tarjeta digital, es muy fácil: " + DIS) + '">📤 Enviar diseñador por WhatsApp</a>' +
          '</div></div>';
        $("sec").innerHTML = herr + '<div class="guia"><b>¿Cómo se entrega una tarjeta?</b><ol><li>El cliente diseña su tarjeta y paga. Te llega a <b>Ventas</b>.</li><li>En Ventas tocas <b>🏦 Verificar pago</b> (después de ver el dinero en tu banco).</li><li>Tocas <b>👀 Ver tarjeta</b>. Si algo está mal: <b>✏️ Corregir datos</b> → «Guardar cambios».</li><li><b>🚀 Publicar y enviar al cliente</b>: la tarjeta queda en internet y le mandas su enlace por WhatsApp. ¡Listo!</li></ol><p class="nota"><b>Estados:</b> «Borrador» = diseñó pero no ha comprado · «Pago por verificar» = compró, revisa su pago en Ventas · «Pagada · lista para publicar» · «Publicada» = ya está en internet · «Pausada» = no se ve hasta que la vuelvas a publicar.</p></div>' +
          buscador("qTar", "Buscar tarjeta, negocio o celular…") + lista(L, function (t) {
          var pub = t.estado === "Publicada", ver = base + "t/?id=" + encodeURIComponent(t.id) + (pub ? "" : "&k=" + encodeURIComponent(t.clave));
          return '<div class="item tar' + (t.estado === "Pago en revisión" ? " pend" : "") + '"><div class="cab"><div><h3>' + esc(t.nombre) + '</h3><div class="meta">' + esc(t.id) + " · plan <b>" + esc(t.plan || "—") + "</b> · " + esc(t.celular) + '</div><div class="meta">Creada ' + esc(t.fecha) + (t.venta ? " · compra <b>" + esc(t.venta) + "</b>" : " · sin compra todavía") + (t.publicada ? " · publicada " + esc(t.publicada) : "") + "</div></div>" + chipEstado(estadoTar(t)) + "</div>" +
            lineaLim(t) + '<div class="fila-btn"><a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + esc(ver) + '" title="Mira la tarjeta tal como la verá el cliente">👀 Ver tarjeta</a>' +
            /* Cambiar el diseño por el cliente (antes de publicar, o siempre si es Elite): se abre el mismo diseñador con su clave */
            (!pub || t.plan === "elite" ? '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + esc(base + "crear/?id=" + encodeURIComponent(t.id) + "&k=" + encodeURIComponent(t.clave) + (EV[t.venta] === "Confirmada" ? "&pagada=1" : "")) + '" title="Corrige textos, colores, logo o servicios y toca «Guardar cambios»">✏️ Editar diseño</a>' : "") +
            (t.celular ? '<a class="btn btn-borde btn-peq" href="tel:+' + esc(String(t.celular).replace(/\D/g, "")) + '">📞 Llamar</a>' : "") +
            (!pub && t.celular ? '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + wa(t.celular, "Hola " + t.nombre + " 👋 Te escribe IASYN sobre tu tarjeta digital. Antes de publicarla, ¿me confirmas estos datos o quieres cambiar algo (nombre, teléfono, servicios, horario, colores o logo)?\n\n👀 Mírala aquí: " + ver) + '">💬 Pedir cambios</a>' : "") +
            /* 1.8.0 (43): sin pago verificado el botón se ve apagado y avisa (se puede publicar igual si te pagaron por otro lado) */
            (!pub ? (EV[t.venta] !== "Anulada" && (EV[t.venta] === "Confirmada" || t.estado === "Suspendida") ? '<button class="btn btn-verde btn-peq" data-pub="' + esc(t.id) + '" data-venta="' + esc(t.venta) + '" data-ev="' + esc(EV[t.venta] || "") + '" title="Pone la tarjeta en internet con su enlace y te da el mensaje para enviárselo">🚀 ' + (t.estado === "Suspendida" ? "Volver a publicar" : "Publicar") + '</button>' :
              '<button class="btn btn-gris btn-peq apagado" data-pub="' + esc(t.id) + '" data-venta="' + esc(t.venta) + '" data-ev="' + esc(EV[t.venta] || "") + '" title="Primero verifica el pago en Ventas">🔒 ' + (EV[t.venta] === "Anulada" ? "Venta anulada" : t.venta ? "Primero verifica el pago" : "Sin compra · no publicar") + '</button>') : "") +
            (pub ? '<button class="btn btn-gris btn-peq" data-tes="' + esc(t.id) + '" data-v="Suspendida" title="La tarjeta deja de verse hasta que la publiques otra vez (p. ej. si no renovó)">⏸️ Suspender</button>' : "") +
            btnsExtra(t) +
            '<a class="btn btn-gris btn-peq" target="_blank" rel="noopener" href="' + wa(t.celular, "Hola, te escribe IASYN sobre tu tarjeta digital «" + t.nombre + "»." + (t.venta ? "\n📦 Sigue tu compra: " + SEG + encodeURIComponent(t.venta) : "")) + '">💬 WhatsApp</a>' + (pub ? '<button type="button" class="btn btn-borde btn-peq" data-copiar="' + esc(base + "t/?id=" + encodeURIComponent(t.id)) + '">🔗 Copiar enlace</button>' : "") + "</div></div>";
        }, "Todavía no hay diseños. Aparecen cuando un cliente guarda su tarjeta en «Crea tu tarjeta».");
        filtrar("qTar", ".tar");
        document.querySelectorAll("[data-pub]").forEach(function (b) {
          b.onclick = function () {
            var ev = b.dataset.ev;
            if (!pedirOk(b, { titulo: "Publicar tarjeta", ok: "Publicar", texto: !b.dataset.venta ? "Este diseño no tiene compra registrada.\n¿Publicarlo igual?" : ev === "Confirmada" ? "La tarjeta quedará en línea y la venta " + b.dataset.venta + " pasará a Entregado." : ev === "Anulada" ? "⚠️ La venta " + b.dataset.venta + " fue ANULADA (devolución).\n¿Publicarla igual?" : "⚠️ Aún no verificaste el pago de " + b.dataset.venta + " en Ventas.\n¿Publicarla igual?", casilla: ev === "Confirmada" ? "Es una prueba (no avisar al cliente)" : "" })) return;
            var esPrueba = b.dataset.pqk === "1"; b.dataset.pqk = "";
            b.disabled = true;
            api("publicarTarjeta", { id: b.dataset.pub }).then(function (x) {
              if (!x.ok) { b.disabled = false; return aviso(x.mensaje, "error"); }
              var B = base, link = B + "t/?id=" + encodeURIComponent(x.id);
              var msg = "¡Hola! Tu tarjeta digital «" + x.nombre + "» ya está en línea 🎉\n\n👉 " + link + "\n\nCompártela con tus clientes y ponla en tu Instagram. Para tener tu QR, ábrela y haz una captura del código." +
                (x.plan === "elite" ? "\n\n✏️ Para editarla cuando quieras (guarda este enlace, es privado: no lo compartas con nadie):\n" + B + "editar/?id=" + encodeURIComponent(x.id) + "&k=" + encodeURIComponent(x.clave) : "") +
                (x.venta ? "\n\n📦 Tu pedido: " + seg + "?c=" + encodeURIComponent(x.venta) : "") + "\n\n¡Gracias por confiar en IASYN!";
              aviso(esPrueba ? "Tarjeta publicada de prueba: no se avisó al cliente." : "Tarjeta publicada.");
              /* La venta de la tarjeta queda «Entregado» sola (si el pago ya estaba verificado) */
              if (x.venta && ev === "Confirmada") api("avanceVenta", { codigo: x.venta, avance: "Entregado", prueba: esPrueba }).then(function () { delete CACHE.ventas; }).catch(function () {});
              ir("tarjetas");
              if (!esPrueba) avisarCliente("¿Avisar a " + x.nombre + "?", x.celular, msg);
            }).catch(function () { b.disabled = false; falla(); });
          };
        });
        document.querySelectorAll("[data-extra]").forEach(function (b) {
          b.onclick = function () {
            var p = b.dataset.extra.split("|"), nom = { imagenes: "una imagen nueva", logos: "un cambio de logo", textos: "un guardado de texto" }[p[1]];
            if (!pedirOk(b, { titulo: "Dar un cambio extra", ok: "Dar 1 extra", texto: "Le das " + nom + " más a esta tarjeta, solo este mes." })) return;
            b.disabled = true;
            api("darExtraTarjeta", { id: p[0], tipo: p[1], cantidad: 1, nota: "dado desde el panel" }).then(function (x) { aviso(x.ok ? "Listo: se dio 1 cambio extra este mes." : x.mensaje, x.ok ? "" : "error"); delete CACHE.lim; ir("tarjetas"); }).catch(function () { b.disabled = false; falla(); });
          };
        });
        document.querySelectorAll("[data-tes]").forEach(function (b) {
          b.onclick = function () {
            if (!pedirOk(b, { titulo: "Suspender tarjeta", ok: "Suspender", peligro: true, texto: "Dejará de verse en internet hasta que toques «Volver a publicar»." })) return;
            api("estadoTarjeta", { id: b.dataset.tes, estado: b.dataset.v }).then(function (x) { aviso(x.ok ? "Tarjeta suspendida. Para que vuelva a verse toca «Volver a publicar»." : x.mensaje, x.ok ? "" : "error"); if (x.ok) ir("tarjetas"); }).catch(falla);
          };
        });
      }).catch(falla);
    },
    ventas: function () { ventas(false); },
    cotizaciones: function () {
      /* 1.10.29 · Cotizaciones de páginas web (script 1.10.11): fijas el precio, la envías y el cliente la acepta y paga desde su enlace */
      leer("cotizaciones").then(function (r) {
        var L = r.datos || [], ESTS = ["Pendiente de conectar", "Conectado", "Por cotizar"];
        var fila = function (c) {
          var pag = c.estado === "Aceptada" || c.estado === "Pagada" || c.estado === "Pagada 50 %", dom = c.tipo === "dominio", enviado = c.enviada ? "enviada " + esc(c.enviada) : "sin enviar";
          var cel = String(c.celular || "").replace(/\D/g, ""); if (cel.charAt(0) === "0") cel = "593" + cel.slice(1);
          var msg = "Hola " + String(c.nombre || "").split(" ")[0] + ", esta es tu cotización de página web de IASYN (" + c.codigo + "): " + (c.total ? "total $" + c.total + ". " : "") + "Míranla y acéptala aquí: " + c.url;
          return '<div class="item cot' + (c.estado === "Nueva" ? " pend" : "") + '" data-cod="' + esc(c.codigo) + '"><div class="cab"><div><h3>' + esc(c.negocio) + '</h3><div class="meta">' + esc(c.nombre) + " · " + esc(c.celular) + " · " + esc(c.correo) + '</div><div class="meta">' + esc(c.codigo) + " · " + esc(String(c.fecha || "").slice(0, 10)) + (c.ciudad ? " · " + esc(c.ciudad) : "") + " · " + (dom ? "🌐 con dominio propio" : "⚡ económica") + "</div></div>" + chipEstado(c.estado) + "</div>" +
            '<p class="nota" style="margin-top:8px"><b>Pidió:</b> página web ' + (dom ? "con dominio propio" : "económica") + "</p>" + '<p class="nota">' + (c.necesidades ? "Necesita: " + esc(c.necesidades) : "<i>No escribió qué necesita.</i>") + "</p>" +
            (dom && c.dominio_deseado ? '<p class="nota">Dominio deseado: <b>' + esc(c.dominio_deseado) + "</b> · " + (c.tiene_dominio === "sí" ? "ya lo tiene" : "todavía no lo compra") + "</p>" : "") +
            (c.estado === "Rechazada" ? "" :
            '<div class="campos-2" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><div class="campo"><label>Precio de la página ($)</label><input data-f="pp" inputmode="decimal" value="' + esc(c.precio_pagina) + '"' + (pag ? " disabled" : "") + '></div>' +
            (dom ? '<div class="campo"><label>Precio del dominio ($)</label><input data-f="pd" inputmode="decimal" value="' + esc(c.precio_dominio) + '"' + (pag ? " disabled" : "") + "></div>" : "<div></div>") + "</div>" +
            '<div class="campo" style="margin-top:8px"><label>Nota para el cliente (opcional)</label><input data-f="nt" maxlength="400" value="' + esc(c.nota) + '"' + (pag ? " disabled" : "") + ">" + "</div>" +
            (dom ? '<p class="nota" style="margin-top:6px">El dominio vence cada año: avísale la renovación a este cliente.</p>' : "")) +
            '<div class="fila-btn">' + (c.estado === "Nueva" || c.estado === "Cotizada" ? '<button class="btn btn-oro btn-peq" data-a="fijar">💾 Guardar precio</button>' : "") +
              (c.estado === "Cotizada" || c.estado === "Aceptada" ? '<button class="btn btn-borde btn-peq" data-a="enviar">📧 Enviar por correo</button><a class="btn btn-verde btn-peq" target="_blank" rel="noopener" href="https://wa.me/' + cel + "?text=" + encodeURIComponent(msg) + '">💬 WhatsApp</a>' : "") +
              '<button class="btn btn-gris btn-peq" data-a="copiar" data-u="' + esc(c.url) + '">🔗 Copiar enlace</button>' +
              (c.estado === "Nueva" || c.estado === "Cotizada" ? '<button class="btn btn-gris btn-peq" data-a="cerrar">Cerrar</button>' : "") + "</div>" +
            (c.estado === "Cotizada" || c.estado === "Aceptada" ? '<p class="nota" style="margin-top:6px">Cotización ' + enviado + "</p>" : "") +
            (c.venta ? '<p class="nota">Pago: <b>' + esc(c.venta) + "</b>" + (c.estado === "Aceptada" ? " · revísalo en «💰 Pagos por revisar»" : "") + "</p>" : "") +
            (dom && (c.estado === "Pagada" || c.estado === "Pagada 50 %" || c.estado === "Aceptada") ? '<div class="campo" style="margin-top:8px"><label>Estado del dominio</label><select data-f="de">' + ESTS.map(function (e) { return '<option' + (e === (c.dominio_estado || "Pendiente de conectar") ? " selected" : "") + ">" + e + "</option>"; }).join("") + "</select></div>" : "") +
            "</div>";
        };
        $("sec").innerHTML = '<p class="nota" style="margin-bottom:10px">Aquí llegan las solicitudes de páginas web. Fija el precio, envíalo y el cliente lo acepta y paga desde su enlace. No cuentan como venta hasta que pagan.</p>' + buscador("qCot", "Buscar cotización…") + lista(L, fila, "Todavía no hay cotizaciones. Llegan desde la página «Cotizar mi página».");
        filtrar("qCot", ".cot");
      }).catch(falla);
    },
    clientes: function () {
      leer("clientes").then(function (r) {
        $("sec").innerHTML = buscador("qCli", "Buscar por nombre, cédula, correo o celular…") + lista(r.datos || [], function (c) {
          return '<div class="item cli"><div class="cab"><div><h3>' + esc(c.nombre) + '</h3><div class="meta">' + esc(c.negocio) + " · " + esc(c.ciudad) + "</div><div class=\"meta\">" + esc(c.celular) + " · " + esc(c.correo) + (c.ruc ? " · " + esc(c.ruc) : "") + '</div></div><a class="btn btn-verde btn-peq" target="_blank" rel="noopener" href="' + wa(c.celular, "Hola " + c.nombre + ", te saluda IASYN.") + '">WhatsApp</a></div></div>';
        }, "Todavía no hay clientes. Aparecen al confirmar la primera venta.");
        filtrar("qCli", ".cli");
      }).catch(falla);
    },
    licencias: function () {
      /* 1.10.0 · PANEL ÚNICO de licencias de TODOS los productos. Cada sistema solo PREGUNTA; aquí se decide. */
      leer("licencias").then(function (r) {
        var L = r.datos || [], hoy = r.hoy || new Date().toISOString().slice(0, 10), filtro = S.filLic || "todo";
        var cuenta = { todo: L.length }; L.forEach(function (l) { var t = tipoLic(l); cuenta[t] = (cuenta[t] || 0) + 1; });
        var fEst = S.estLic || "", porProd = L.filter(function (l) { return filtro === "todo" || tipoLic(l) === filtro; }), cEst = {};
        porProd.forEach(function (l) { var e = estLic(l) === "anulada" ? "cerrada" : estLic(l); cEst[e] = (cEst[e] || 0) + 1; });
        var vista = porProd.filter(function (l) { var e = estLic(l) === "anulada" ? "cerrada" : estLic(l); return !fEst || e === fEst; })
          .sort(function (a, b) { var x = ORDEN_EST[estLic(a)] - ORDEN_EST[estLic(b)]; if (x) return x; var da = a.dias == null ? 1e6 : a.dias, db = b.dias == null ? 1e6 : b.dias; return da - db; });
        var prods = r.productos && r.productos.length ? r.productos : [{ id: "iasyn-medico", nombre: "IASYN Médico", tipo: "clinica" }];
        /* 1.10.8 · Max siempre en la lista (si sus precios aún no están guardados, la lista de Precios no lo trae) */
        if (!prods.some(function (p) { return p.id === "asistente-personal" || /asistente|\bmax\b/i.test(p.nombre || ""); })) prods = prods.concat([{ id: "asistente-personal", nombre: "Asistente Personal (Max)", tipo: "asistente" }]);
        /* 1.10.10 · Odontología siempre en la lista (aunque la hoja Precios no la traiga) */
        if (!prods.some(function (p) { return /odonto/i.test((p.id || "") + " " + (p.nombre || "")); })) prods = prods.concat([{ id: "odontologia", nombre: "Odontología (consultorio)", tipo: "odontologia" }]);
        /* 1.10.11 · Boutique siempre en la lista (el script la guarda como «tienda» por /boutique/) */
        if (!prods.some(function (p) { return /boutique|toque/i.test((p.id || "") + " " + (p.nombre || "")); })) prods = prods.concat([{ id: "boutique", nombre: "Boutique (tienda de ropa)", tipo: "tienda" }]);
        $("sec").innerHTML =
          '<div class="lic-top"><button class="btn btn-oro" id="btnNuevaLic">+ Nueva licencia sin venta</button><button class="btn btn-gris" id="btnRenov">🔔 Renovaciones</button>' + /* 1.10.50 · un solo menú para instalar (antes 5 botones apretados) */ '<details class="lic-inst"><summary class="btn btn-gris">Instalar sistema nuevo</summary><div class="lic-inst-lista"><button class="btn btn-gris" data-ir="instalar">🏥 Clínica nueva</button><button class="btn btn-gris" data-ir="instalarrest">🍔 Restaurante nuevo</button><button class="btn btn-gris" data-ir="instalarmax">🤖 Asistente Max</button><button class="btn btn-gris" data-ir="instalarodo">🦷 Consultorio nuevo</button><button class="btn btn-gris" data-ir="instalartienda">👗 Tienda nueva</button></div></details></div>' +
          '<div id="formLic" class="item lic-form oculto"><h3>Nueva licencia sin venta</h3><p class="meta" style="margin:2px 0 12px">Para ventas por WhatsApp, cortesías o clientes antiguos. Se crea activa y lista para usar.</p>' +
          '<div class="grid-2"><div class="campo"><label for="nlPro">Producto</label><select id="nlPro">' + prods.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.nombre) + "</option>"; }).join("") + '<option value="">Otro (escribir)…</option></select></div>' +
          '<div class="campo oculto" id="nlOtroC"><label for="nlOtro">Nombre del producto</label><input id="nlOtro" placeholder="Asistente Personal Max"></div>' +
          '<div class="campo"><label for="nlNiv">Nivel o plan</label><input id="nlNiv" placeholder="Clínica · 2 médicos"></div>' +
          '<div class="campo"><label for="nlNeg">Negocio o clínica</label><input id="nlNeg" placeholder="Clínica San José"></div><div class="campo"><label for="nlCli">Responsable</label><input id="nlCli" placeholder="Dra. …"></div>' +
          '<div class="campo"><label for="nlCel">WhatsApp</label><input id="nlCel" inputmode="tel" placeholder="09…"></div><div class="campo"><label for="nlUsu">Usuarios · en IASYN Médico: computadoras que firman</label><input id="nlUsu" type="number" min="0" max="99" placeholder="0 = ilimitadas"></div>' +
          '<div class="campo"><label for="nlPla">Válida por</label><select id="nlPla"><option value="mes">1 mes</option><option value="anio" selected>1 año</option><option value="2a">2 años</option><option value="3a">3 años</option><option value="sv">Sin vencimiento</option></select></div>' +
          '<div class="campo"><label for="nlNota">Nota (solo la ves tú)</label><input id="nlNota" placeholder="Pagó por transferencia el…"></div></div>' +
          '<div class="fila-btn"><button class="btn btn-oro" id="btnCrearLic">Crear licencia</button><button class="btn btn-gris" id="btnCancLic">Cancelar</button></div></div>' +
          '<div class="lic-chips" role="tablist">' + TIPOS_LIC.map(function (t) { return '<button type="button" class="lic-chip' + (filtro === t[0] ? " sel" : "") + (t[0] !== "todo" && !cuenta[t[0]] ? " cero" : "") + '" data-fil="' + t[0] + '">' + t[1] + " <b>" + (cuenta[t[0]] || 0) + "</b></button>"; }).join("") + "</div>" +
          '<div class="lic-resumen">' + RES_LIC.map(function (e) { return '<button type="button" class="lic-res res-' + e[2] + (fEst === e[0] ? " sel" : "") + '" data-est="' + e[0] + '"><b>' + (cEst[e[0]] || 0) + "</b><span>" + e[1] + "</span></button>"; }).join("") + "</div>" +
          buscador("qLic", "Buscar cliente, código o producto…") + lista(vista, function (l) { return tarjetaLic(l, hoy, r); }, fEst ? "No hay licencias en este estado." : filtro === "todo" ? "Todavía no hay licencias. Se crean solas al confirmar un pago, o con «+ Nueva licencia sin venta»." : "No hay licencias de este producto todavía.");
        var malas = L.filter(function (l) { return l.fecha_mala; }).length; /* 1.10.46 #11 */
        if (malas) $("sec").insertAdjacentHTML("afterbegin", '<div class="item" style="border-color:#f0b35a;margin-bottom:12px"><b style="color:#f0b35a">⚠️ ' + malas + (malas === 1 ? " licencia tiene" : " licencias tienen") + ' la fecha de vencimiento mal escrita.</b><div class="meta">Quedan cerradas hasta que la corrijas. Búscalas abajo («Fecha mal escrita») y toca «+1 año» o «+1 mes»: la fecha queda bien escrita.</div></div>');
        filtrar("qLic", ".lic");
        var pie = document.createElement("p"); pie.className = "meta"; pie.style.cssText = "text-align:center;opacity:.75;margin-top:14px"; /* 1.10.32: aclaración + tiempo que tardó el script */
        pie.textContent = "🔑 La licencia se crea sola al verificar el primer pago y es solo el registro. La tienda, la página o la agenda se arman a mano." + (r.ms != null ? " · El script las leyó en " + (Number(r.ms) / 1000).toFixed(1) + " s." : "");
        $("sec").appendChild(pie);
        document.querySelectorAll("[data-fil]").forEach(function (b) { b.onclick = function () { S.filLic = b.dataset.fil; VISTAS.licencias(); }; });
        document.querySelectorAll("[data-est]").forEach(function (b) { b.onclick = function () { S.estLic = S.estLic === b.dataset.est ? "" : b.dataset.est; VISTAS.licencias(); }; });
        document.querySelectorAll("[data-abrir]").forEach(function (b) { b.onclick = function () { var it = b.closest(".lic"), si = !it.classList.contains("abierta"); it.classList.toggle("abierta", si); b.setAttribute("aria-expanded", si); S.licAbiertas = S.licAbiertas || {}; if (si) S.licAbiertas[b.dataset.abrir] = 1; else delete S.licAbiertas[b.dataset.abrir]; }; });
        var form = $("formLic");
        /* 1.10.34 · Renovaciones: ver quién recibiría aviso hoy (no envía) y, si quieres, enviarlos ahora */
        $("btnRenov").onclick = function () {
          var b = $("btnRenov"); if (b.disabled) return; b.disabled = true;
          api("vencimientos").then(function (x) {
            b.disabled = false;
            if (!x || !x.ok) return aviso(x && x.sesion === false ? x.mensaje : "Esto necesita el script 1.11.0 en Apps Script.", "error");
            var lista = x.lista || [], enc = x.activo ? "Los avisos automáticos están ENCENDIDOS." : "Los avisos automáticos están apagados (Configuración › renovacion_activa).";
            var txt = lista.length ? lista.map(function (i) { return "• " + i.negocio + " · " + i.sistema + " · vence " + i.vence + (i.dias < 0 ? " (ya venció)" : i.dias === 0 ? " (hoy)" : " (en " + i.dias + " d)") + (i.correo ? "" : " · SIN correo: " + (i.celular || "sin celular")); }).join("\n") : "Hoy no hay avisos por mandar.";
            if (!lista.length) return preguntar({ titulo: "🔔 Renovaciones", texto: enc + "\n\n" + txt, ok: "Listo", no: "Cerrar" });
            preguntar({ titulo: "🔔 Renovaciones: " + lista.length + " por avisar", texto: enc + "\n\n" + txt + "\n\nSi tocas «Enviar ahora» les llega un correo (los que no tienen correo te quedan en el resumen).", ok: "Enviar ahora", no: "No enviar" }).then(function (r) {
              if (!r) return;
              api("revisarVencimientos").then(function (y) { aviso(y && y.ok ? "Listo: " + y.enviados + " correo" + (y.enviados === 1 ? "" : "s") + " enviado" + (y.enviados === 1 ? "" : "s") + (y.sin_correo ? " · " + y.sin_correo + " sin correo (revisa tu correo)" : "") + "." : (y && y.mensaje) || "No se pudo.", y && y.ok ? "" : "error"); if (y && y.ok) ir("licencias"); }).catch(falla);
            });
          }).catch(function () { b.disabled = false; falla(); });
        };
        $("btnNuevaLic").onclick = function () { form.classList.toggle("oculto"); if (!form.classList.contains("oculto")) $("nlNeg").focus(); };
        $("btnCancLic").onclick = function () { form.classList.add("oculto"); };
        $("nlPro").onchange = function () { $("nlOtroC").classList.toggle("oculto", !!this.value);
          var esMax = /asistente|\bmax\b/i.test(this.value + " " + (this.selectedOptions[0] || {}).textContent); /* 1.10.8 */
          var esOdo = /odonto/i.test(this.value + " " + (this.selectedOptions[0] || {}).textContent); /* 1.10.10 */
          var esTie = /boutique|toque/i.test(this.value + " " + (this.selectedOptions[0] || {}).textContent); /* 1.10.11 */
          $("nlNiv").placeholder = esMax ? "Básico · Pro · Elite" : esOdo ? "Consultorio" : esTie ? "Tienda" : "Clínica · 2 médicos"; $("nlNeg").placeholder = esMax ? "Nombre del cliente o «ASISTENTE PRUEBA»" : esOdo ? "Consultorio Sonrisa" : esTie ? "Boutique Ana" : "Clínica San José";
          if (esMax && !$("nlUsu").value) $("nlUsu").value = "1"; };
        $("btnCrearLic").onclick = function () {
          var b = this; if (!$("nlNeg").value.trim() && !$("nlCli").value.trim()) { aviso("Escribe el negocio o el responsable.", "error"); return; }
          b.disabled = true;
          api("nuevaLicencia", { producto: $("nlPro").value, sistema: $("nlPro").value ? ($("nlPro").selectedOptions[0] || {}).textContent || "" : $("nlOtro").value, /* 1.10.8: el nombre viaja siempre */ nivel: $("nlNiv").value, negocio: $("nlNeg").value, cliente: $("nlCli").value, celular: $("nlCel").value, usuarios: $("nlUsu").value, plazo: $("nlPla").value, nota: $("nlNota").value }).then(function (x) {
            b.disabled = false; aviso(x.ok ? "Licencia " + x.codigo + " creada." : x.mensaje, x.ok ? "" : "error"); if (x.ok) { delete CACHE.licencias; VISTAS.licencias(); }
          }).catch(function () { b.disabled = false; falla(); });
        };
        document.querySelectorAll("[data-ltar]").forEach(function (b) {
          b.onclick = function () {
            var susp = b.dataset.v === "Suspendida";
            if (!pedirOk(b, { titulo: susp ? "Suspender tarjeta" : "Reactivar tarjeta", ok: susp ? "Suspender" : "Reactivar", peligro: susp, texto: susp ? "Dejará de verse en internet hasta que la reactives." : "La tarjeta volverá a verse en internet." })) return;
            b.disabled = true;
            api("estadoTarjeta", { id: b.dataset.ltar, estado: b.dataset.v }).then(function (x) { b.disabled = false; aviso(x.ok ? (susp ? "Tarjeta pausada." : "Tarjeta activa otra vez.") : x.mensaje, x.ok ? "" : "error"); if (x.ok) { delete CACHE.licencias; delete CACHE.tarjetas; VISTAS.licencias(); } }).catch(function () { b.disabled = false; falla(); });
          };
        });
        document.querySelectorAll("[data-modlic]").forEach(function (b) {
          b.onclick = function () {
            dlgModulos(b.dataset.modlic, b.dataset.modval, r.modulos_catalogo || [], function (val, cerrar, fallo) {
              api("licenciaAccion", { codigo: b.dataset.modlic, que: "modulos", valor: val }).then(function (x) {
                if (!x.ok) { fallo(x.mensaje); return; }
                cerrar(); aviso("Módulos guardados.", ""); delete CACHE.licencias; delete CACHE.resumen; VISTAS.licencias();
              }).catch(function () { fallo("Sin conexión. Intenta otra vez."); });
            });
          };
        });
        document.querySelectorAll("[data-lic]").forEach(function (b) {
          b.onclick = function () {
            var que = b.dataset.que, datos = { codigo: b.dataset.lic, que: que }, L1 = b.dataset.lic;
            var Q = { no: { titulo: "Pausar licencia", ok: "Pausar", peligro: true, texto: "¿Poner en pausa la licencia " + L1 + "?\nEl cliente podrá VER y DESCARGAR, pero no trabajar, hasta que la actives otra vez." },
              liberar: { titulo: "Liberar instalación", ok: "Liberar", peligro: true, texto: "¿Liberar la instalación de " + L1 + "?\nSirve para reinstalar en otra cuenta. La instalación vieja deja de contar." },
              mes: { titulo: "Alargar 1 mes", ok: "Sí, +1 mes", texto: "Se alarga la licencia " + L1 + " un mes más.\nÚsalo solo si el cliente ya pagó." },
              anio: { titulo: "Alargar 1 año", ok: "Sí, +1 año", texto: "Se alarga la licencia " + L1 + " un año más.\nÚsalo solo si el cliente ya pagó." },
              usuarios: { titulo: "Usuarios", ok: "Guardar", texto: b.dataset.firma ? "0 = ilimitadas." : "", campo: { etiqueta: b.dataset.firma ? "¿Cuántas computadoras pueden firmar?" : "¿Cuántos usuarios (computadoras) tiene esta licencia?", valor: b.dataset.val || (b.dataset.firma ? "0" : "3"), tipo: "number" } },
              nivel: { titulo: "Nivel o plan", ok: "Guardar", campo: { etiqueta: "Nivel o plan de esta licencia", valor: b.dataset.val || "" } },
              nota: { titulo: "Nota", ok: "Guardar", texto: "Solo la ves tú.", campo: { etiqueta: "Nota", valor: b.dataset.val || "" } } };
            if (Q[que]) { if (!pedirOk(b, Q[que])) return; if (Q[que].campo) { var vv = b.dataset.pqv; datos.valor = que === "usuarios" && String(vv).trim() === "" && b.dataset.firma ? "0" : vv; } }
            b.disabled = true;
            api("licenciaAccion", datos).then(function (x) {
              b.disabled = false;
              var t = { si: "Licencia activa (Sí).", no: "Licencia en pausa (No).", mes: "Renovada +1 mes.", anio: "Renovada +1 año.", usuarios: "Usuarios guardados.", nivel: "Nivel guardado.", nota: "Nota guardada.", liberar: "Instalación liberada." }[que];
              aviso(x.ok ? t + (x.licencia && (que === "mes" || que === "anio") ? " Nueva fecha: " + fechaBonita(x.licencia.vence) : "") : x.mensaje, x.ok ? "" : "error");
              if (x.ok) { delete CACHE.licencias; delete CACHE.resumen; VISTAS.licencias(); }
            }).catch(function () { b.disabled = false; falla(); });
          };
        });
      }).catch(falla);
    },
    instalar: function () {
      /* 1.10.0 · Instalar clínica nueva: 4 pasos. 1.10.2: también restaurantes (MiPedido). Por ahora abre el instalador de IASYN Médico con ?lic=IAS-… (luego se muda aquí completo). */
      leer("licencias").then(function (r) {
        /* 1.10.3 · dos entradas del menú: «🏥 Instalar clínica nueva» (instalar) y «🍔 Instalar restaurante nuevo» (instalarrest). Cada una abre SU instalador. */
        /* 1.10.4 · 🏥 el código y «Abrir el instalador» van en el paso 4 (antes arriba, antes de hacer 1–3); paso 2 explica el aviso de Google;
           nueva entrada «🤖 Instalar asistente Max» (asistente/instalar.html?lic=). 🍔 queda igual que 1.10.3. */
        var rest = S.sec === "instalarrest", max = S.sec === "instalarmax", odo = S.sec === "instalarodo", tie = S.sec === "instalartienda", tipoI = rest ? "pedidos" : max ? "asistente" : odo ? "odontologia" : tie ? "tienda" : "clinica"; /* 1.10.10 · 🦷 · 1.10.11 · 👗 */
        var url = rest ? INST_PEDIDOS : max ? BASE + "asistente/instalar.html" : odo ? INST_ODONTO : tie ? INST_TIENDA : r.instalador || "https://medico.iasyndigital.fyi/instalacion.html", molde = rest || max || odo || tie ? "" : r.molde || "";
        var libres = (r.datos || []).filter(function (l) { return tipoLic(l) === tipoI && !l.instalada && l.calc !== "cerrada"; });
        var caja = function (n, t, d, extra, cls) { return '<div class="paso-caja' + (cls ? " " + cls : "") + '"><b class="num-paso">' + n + "</b><h3>" + t + '</h3><p class="meta">' + d + "</p>" + (extra || "") + "</div>"; };
        var codigoHtml = '<div class="campo"><label for="instLic">Código de licencia</label>' +
          (libres.length ? '<select id="instLic">' + libres.map(function (l) { return '<option value="' + esc(l.codigo) + '">' + esc(l.codigo) + " · " + esc(l.negocio || l.cliente) + "</option>"; }).join("") + '<option value="">Escribir otro…</option></select>' : "") +
          '<input id="instLicTxt" class="' + (libres.length ? "oculto" : "") + '" placeholder="Pega aquí tu código · ej. IAS-261206-7K2PQ" autocapitalize="characters"></div>';
        var sinCodigo = libres.length ? "" : '<p class="meta">¿No tienes código? Créalo en <a class="mas" data-ir="licencias">🔑 Licencias › + Nueva licencia sin venta</a>.</p>';
        var proximo = '<p class="meta inst-prox">Próximamente aquí: AUROSANAX ERP · Agenda de citas · Página web. 💳 Las tarjetas no se instalan: se ven y se editan en 🔑 Licencias.</p>';
        if (!rest) {
          $("sec").innerHTML = tie ?
            '<div class="item inst-cab"><h3>👗 Instalar una tienda nueva (Boutique)</h3><p class="meta">Un código de licencia = una tienda. Haz los pasos 1, 2 y 3 en la cuenta de Google de la tienda; en el paso 4 eliges el código y abres el instalador.</p></div>' +
            '<div class="pasos-inst">' +
            caja(1, "Copia del molde", "Con la cuenta de Google de la tienda: abrir <b>BOUTIQUE MAESTRO</b> → <b>Hacer una copia</b>. El molde nunca se instala.",
              '<a class="btn btn-gris btn-peq" href="' + esc(MOLDE_TIENDA) + '" target="_blank" rel="noopener">Hacer una copia</a> <button type="button" class="btn btn-gris btn-peq" data-copiar="' + esc(MOLDE_TIENDA) + '">Copiar enlace</button>') +
            caja(2, "Implementar", "En la copia: Extensiones → Apps Script → <b>Implementar</b> → Aplicación web · Ejecutar como: Yo · Acceso: Cualquier usuario.",
              '<div class="inst-google"><b>Si Google dice «Google no verificó esta app»:</b><ol><li>Toca <b>Configuración avanzada</b></li><li>Toca <b>Ir a BOUTIQUE (no seguro)</b></li><li>Toca <b>Permitir</b></li></ol><span>✔ Es normal: es la propia copia de la tienda.</span></div>') +
            caja(3, "Código", "Copiar la dirección que termina en <b>/exec</b>. El instalador te la pide junto con el código de licencia.") +
            caja(4, "Instalar", "Elige el código, abre el instalador, pega la /exec, nombre de la tienda, WhatsApp, usuario y clave (con ojito 👁) → <b>Instalar</b> → ¡Listo! con 3 QR (Tienda, Catálogo, Panel). La licencia queda «🔗 instalada».",
              codigoHtml + '<button class="btn btn-oro" id="btnAbrirInst" style="width:100%;align-self:stretch">Abrir el instalador de Boutique →</button>' + sinCodigo, "paso-final") +
            "</div>" + proximo : odo ?
            '<div class="item inst-cab"><h3>🦷 Instalar un consultorio nuevo de Odontología</h3><p class="meta">Un código de licencia = un consultorio. Haz los pasos 1, 2 y 3 en la cuenta de Google del consultorio; en el paso 4 eliges el código y abres el instalador.</p></div>' +
            '<div class="pasos-inst">' +
            caja(1, "Copia del molde", "Con la cuenta de Google del consultorio: en tu Drive abre la hoja <b>ODONTOLOGIA-MAESTRO</b> → Archivo → <b>Hacer una copia</b>. El molde nunca se instala.") +
            caja(2, "Implementar", "En la copia: Extensiones → Apps Script → <b>Implementar</b> → Aplicación web · Ejecutar como: Yo · Acceso: Cualquier usuario.",
              '<div class="inst-google"><b>Si Google dice «Google no verificó esta app»:</b><ol><li>Toca <b>Configuración avanzada</b></li><li>Toca <b>Ir a ODONTOLOGIA PAMELA (no seguro)</b></li><li>Toca <b>Permitir</b></li></ol><span>✔ Es normal: es la propia copia del consultorio.</span></div>') +
            caja(3, "Código", "Copiar la dirección que termina en <b>/exec</b>. El instalador te la pide junto con el código de licencia.") +
            caja(4, "Instalar", "Elige el código, abre el instalador, pega la /exec, nombre del consultorio y clave (con ojito 👁) → <b>Instalar</b> → ¡Listo! con 4 QR (Dueño, Secretaria, Pacientes, Citas). La licencia queda «🔗 instalada».",
              codigoHtml + '<button class="btn btn-oro" id="btnAbrirInst" style="width:100%;align-self:stretch">Abrir el instalador de Odontología →</button>' + sinCodigo, "paso-final") +
            "</div>" + proximo : max ?
            '<div class="item inst-cab"><h3>🤖 Instalar un asistente Max</h3><p class="meta">Un código de licencia = un asistente. Elige el código y abre el instalador: te guía paso a paso y amarra la licencia al terminar.</p>' +
            '<div class="grid-2" style="margin-top:12px">' + codigoHtml + '<div class="campo"><label>&nbsp;</label><button class="btn btn-oro" id="btnAbrirInst" style="width:100%">Abrir el instalador de Max →</button></div></div>' + sinCodigo + "</div>" + proximo :
            '<div class="item inst-cab"><h3>🏥 Instalar una clínica nueva de IASYN Médico</h3><p class="meta">Un código de licencia = una clínica. Haz los pasos 1, 2 y 3 en la cuenta de Google de la clínica; en el paso 4 eliges el código y abres el instalador.</p></div>' +
            '<div class="pasos-inst">' +
            caja(1, "Copia del molde", "Con la cuenta de Google de la clínica: abrir el molde → Archivo → <b>Hacer una copia</b>.", molde ? '<a class="btn btn-gris btn-peq" href="' + esc(molde) + '" target="_blank" rel="noopener">Abrir el molde</a> <button type="button" class="btn btn-gris btn-peq" data-copiar="' + esc(molde) + '">Copiar enlace</button>' : '<p class="meta pista">Pon el enlace del molde en <a class="mas" data-ir="config">Configuración › 🛠️ Instaladores</a> y aparece aquí un botón.</p>') +
            caja(2, "Implementar", "En la copia: Extensiones → Apps Script → <b>Implementar</b> → Aplicación web · Ejecutar como: Yo · Acceso: Cualquiera.",
              '<div class="inst-google"><b>Si Google dice «Google no verificó esta app»:</b><ol><li>Toca <b>Configuración avanzada</b></li><li>Toca <b>Ir a IASYN (no seguro)</b></li><li>Toca <b>Permitir</b></li></ol><span>✔ Es normal: es la propia copia de la clínica.</span></div>') +
            caja(3, "Código", "Copiar la dirección que termina en <b>/exec</b>. El instalador te la pide junto con el código de licencia.") +
            caja(4, "Instalar", "Elige el código, abre el instalador, pega la /exec y la clave del administrador (con ojito 👁) → <b>Confirmar e instalar</b>. La licencia queda «🔗 instalada».",
              codigoHtml + '<button class="btn btn-oro" id="btnAbrirInst" style="width:100%;align-self:stretch">Abrir el instalador →</button>' + sinCodigo, "paso-final") +
            "</div>" + proximo;
        } else {
        $("sec").innerHTML =
          (rest ? '<div class="item inst-cab"><h3>🍔 Instalar un restaurante nuevo de MiPedido</h3><p class="meta">Un código de licencia = un restaurante (hasta 5 locales). El instalador lo pide en el paso 1, lo amarra al terminar y entrega los 4 QR de sus apps.</p>'
            : '<div class="item inst-cab"><h3>🏥 Instalar una clínica nueva de IASYN Médico</h3><p class="meta">Un código de licencia = una clínica. El instalador lo pide en el paso 1 y lo amarra a la clínica al terminar.</p>') +
          '<div class="grid-2" style="margin-top:12px"><div class="campo"><label for="instLic">Código de licencia</label>' +
          (libres.length ? '<select id="instLic">' + libres.map(function (l) { return '<option value="' + esc(l.codigo) + '">' + esc(l.codigo) + " · " + esc(l.negocio || l.cliente) + "</option>"; }).join("") + '<option value="">Escribir otro…</option></select>' : "") +
          '<input id="instLicTxt" class="' + (libres.length ? "oculto" : "") + '" placeholder="Pega aquí tu código · ej. IAS-261206-7K2PQ" autocapitalize="characters"></div>' +
          '<div class="campo"><label>&nbsp;</label><button class="btn btn-oro" id="btnAbrirInst" style="width:100%">Abrir el instalador →</button></div></div>' +
          (libres.length ? "" : '<p class="meta">¿No tienes código? Créalo en <a class="mas" data-ir="licencias">🔑 Licencias › + Nueva licencia sin venta</a>.</p>') + "</div>" +
          '<div class="pasos-inst">' + (rest ?
          caja(1, "Copia del molde", "Con la cuenta de Google del restaurante: en tu Drive abre la carpeta <b>MIPEDIDO-MAESTRO</b> → hoja MIPEDIDO-MAESTRO → Archivo → <b>Hacer una copia</b>.") +
          caja(2, "Implementar", "En la copia: Extensiones → Apps Script → <b>Implementar</b> → Aplicación web · Ejecutar como: Yo · Acceso: Cualquiera.") +
          caja(3, "Código", "Copiar la dirección <b>/exec</b>. En el instalador van juntos el <b>código de licencia</b> y la /exec.") +
          caja(4, "Instalar", "Nombre del restaurante, dueño y clave (con ojito 👁) → <b>Instalar</b> → ¡Listo! con los 4 QR (dueño, caja, motorizado, cliente). La licencia queda «🔗 instalada».") : 
          caja(1, "Copia del molde", "Con la cuenta de Google de la clínica: abrir el molde → Archivo → <b>Hacer una copia</b>.", molde ? '<a class="btn btn-gris btn-peq" href="' + esc(molde) + '" target="_blank" rel="noopener">Abrir el molde</a> <button type="button" class="btn btn-gris btn-peq" data-copiar="' + esc(molde) + '">Copiar enlace</button>' : '<p class="meta pista">Pon el enlace del molde en Configuración › «url_molde_medico» y aparece aquí un botón.</p>') +
          caja(2, "Implementar", "En la copia: Extensiones → Apps Script → <b>Implementar</b> → Aplicación web · Ejecutar como: Yo · Acceso: Cualquiera.") +
          caja(3, "Código", "Copiar la dirección <b>/exec</b>. En el instalador van juntos la /exec y el <b>código de licencia</b>.") +
          caja(4, "Instalar", "Clave del administrador de la clínica (con ojito 👁) → <b>Confirmar e instalar</b> → ¡Listo! La licencia queda «🔗 instalada».")) +
          "</div>";
        }
        var sel = $("instLic"), txt = $("instLicTxt");
        if (sel) sel.onchange = function () { txt.classList.toggle("oculto", !!sel.value); if (!sel.value) txt.focus(); };
        $("btnAbrirInst").onclick = function () {
          var c = String((sel && sel.value) || txt.value || "").trim().toUpperCase();
          if (c && !/^IAS-\d{6}-[A-Z0-9]{5}$/.test(c)) { aviso("Revisa el código (ej. IAS-261206-7K2PQ).", "error"); return; }
          window.open(url + (c ? (url.indexOf("?") < 0 ? "?" : "&") + "lic=" + encodeURIComponent(c) : ""), "_blank", "noopener");
        };
      }).catch(falla);
    },
    instalarrest: function () { VISTAS.instalar(); },
    instalarmax: function () { VISTAS.instalar(); },
    instalarodo: function () { VISTAS.instalar(); },
    instalartienda: function () { VISTAS.instalar(); }, /* 1.10.11 */
    citas: function () {
      leer("citas").then(function (r) {
        var est = r.estados || [];
        $("sec").innerHTML = buscador("qCit", "Buscar cita…") + lista(r.datos || [], function (c) {
          var ops = est.map(function (e) { return "<option" + (e === c.estado ? " selected" : "") + ">" + e + "</option>"; }).join("");
          return '<div class="item cit"><div class="cab"><div><h3>' + esc(c.fecha) + " · " + esc(c.hora) + " · " + esc(c.nombre) + '</h3><div class="meta">' + esc(c.interes) + " · " + esc(c.modalidad) + " · " + esc(c.celular) + "</div>" + (c.nota ? '<div class="meta">' + esc(c.nota) + "</div>" : "") + "</div>" + chipEstado(c.estado) + '</div><div class="fila-btn"><select data-cita="' + esc(c.id) + '" class="btn btn-gris btn-peq">' + ops + '</select><a class="btn btn-verde btn-peq" target="_blank" rel="noopener" href="' + wa(c.celular, "Hola " + c.nombre + ", te confirmamos tu cita con IASYN el " + c.fecha + " a las " + c.hora + ". ¡Te esperamos!") + '">Confirmar por WhatsApp</a></div></div>';
        }, "Todavía no hay citas.");
        filtrar("qCit", ".cit");
        document.querySelectorAll("[data-cita]").forEach(function (s) {
          s.onchange = function () { api("estadoCita", { id: s.dataset.cita, estado: s.value }).then(function (x) { aviso(x.ok ? "Cita actualizada." : x.mensaje, x.ok ? "" : "error"); if (x.ok) ir("citas"); }).catch(falla); };
        });
      }).catch(falla);
    },
    precios: function () {
      leer("precios").then(function (r) {
        // 1.3.0: productos del catálogo de la página que aún no están en la hoja aparecen como «nuevo»
        var lista = (r.datos || []).slice(), hay = {};
        lista.forEach(function (p) { hay[p.sistema_id + "|" + p.opcion_id] = 1; });
        ((window.IASYN_DATOS || {}).sistemas || []).forEach(function (s) { (s.opciones || []).forEach(function (o) {
          if (!hay[s.id + "|" + o.id]) lista.push({ sistema_id: s.id, opcion_id: o.id, sistema: s.nombre, opcion: o.nombre, precio: o.precio, activo: "sí", nuevo: 1 });
        }); });
        var nNuevos = lista.filter(function (p) { return p.nuevo; }).length;
        $("sec").innerHTML = '<p class="nota" style="margin-bottom:14px">Precio por 1 año (en productos de pago único, es el precio total). La página calcula 3 años y sin vencimiento con los multiplicadores de Configuración. Los cambios se ven en la página en unos minutos.</p>' +
          (nNuevos ? '<p class="nota" style="margin-bottom:14px;color:#b8860b"><b>Hay ' + nNuevos + ' producto(s) nuevo(s).</b> Revisa sus precios y toca «Guardar precios» para activarlos en la venta.</p>' : "") +
          '<div class="desliza"><table class="tabla"><thead><tr><th>Sistema</th><th>Licencia</th><th>Precio 1 año</th><th>Activa</th></tr></thead><tbody>' +
          lista.map(function (p) { return '<tr data-p="' + esc(p.sistema_id) + "|" + esc(p.opcion_id) + '" data-s="' + esc(p.sistema) + '" data-o="' + esc(p.opcion) + '"><td>' + esc(p.sistema) + (p.nuevo ? ' <b style="color:#b8860b">· nuevo</b>' : "") + "</td><td>" + esc(p.opcion) + '</td><td><input inputmode="decimal" value="' + esc(p.precio) + '"></td><td><select><option value="sí"' + (p.activo !== "no" ? " selected" : "") + '>Sí</option><option value="no"' + (p.activo === "no" ? " selected" : "") + ">No</option></select></td></tr>"; }).join("") +
          '</tbody></table></div><div class="guardar"><button class="btn btn-oro" id="gPrecios">Guardar precios</button></div>';
        $("gPrecios").onclick = function () {
          var malo = [].filter.call(document.querySelectorAll("tr[data-p] input"), function (i) { return isNaN(pintaNum(i)); })[0]; // 1.10.46 #15
          if (malo) { malo.focus(); return aviso("Un precio no está claro: escríbelo sin puntos, por ejemplo 1000 o 350.50.", "error"); }
          var datos = [].map.call(document.querySelectorAll("tr[data-p]"), function (tr) { var k = tr.dataset.p.split("|"); return { sistema_id: k[0], opcion_id: k[1], sistema: tr.dataset.s, opcion: tr.dataset.o, precio: tr.querySelector("input").value, activo: tr.querySelector("select").value }; });
          api("guardarPrecios", { datos: datos }).then(function (x) { aviso(x.ok ? (x.nuevos ? "Precios guardados. Productos nuevos activados: " + x.nuevos + "." : "Precios guardados.") : x.mensaje, x.ok ? "" : "error"); if (x.ok && x.nuevos) ir("precios"); }).catch(falla);
        };
      }).catch(falla);
    },
    contenido: function () {
      leer("contenido").then(function (r) {
        var m = {}; (r.datos || []).forEach(function (x) { m[x.clave] = x.texto; });
        $("sec").innerHTML = '<p class="nota" style="margin-bottom:14px">Deja vacío para usar el texto original de la página.</p><div class="rejilla-campos">' +
          TEXTOS.map(function (t) { return '<div class="campo"><label>' + t[1] + '</label><textarea rows="3" data-c="' + t[0] + '" placeholder="' + esc(t[2] || "Texto original") + '">' + esc(m[t[0]] || "") + "</textarea></div>"; }).join("") +
          '</div><div class="guardar"><button class="btn btn-oro" id="gCont">Guardar textos</button></div>';
        $("gCont").onclick = function () {
          var d = {}; document.querySelectorAll("[data-c]").forEach(function (t) { d[t.dataset.c] = t.value; });
          api("guardarContenido", { datos: d }).then(function (x) { aviso(x.ok ? "Textos guardados." : x.mensaje, x.ok ? "" : "error"); }).catch(falla);
        };
      }).catch(falla);
    },
    cuentas: function () {
      leer("contenido").then(function (r) {
        var C = []; (r.datos || []).forEach(function (x) { if (x.clave === "cuentas_bancarias") { try { C = JSON.parse(x.texto) || []; } catch (e) {} } });
        var vacia = { banco: "", tipo: "Ahorros", numero: "", titular: "", cedula: "", correo: "", activa: "si" };
        if (!C.length) C = [Object.assign({}, vacia)];
        function pintar() {
          var nAct = C.filter(function (c) { return c.activa !== "no" && String(c.numero).trim(); }).length;
          $("sec").innerHTML = (C.some(function (c) { return String(c.numero).trim(); }) && !nAct ? '<p class="nota" style="margin-bottom:14px;padding:12px;border-radius:12px;background:rgba(255,80,80,.12);border:1px solid #ff8a80"><b>⚠️ Todas tus cuentas están INACTIVAS.</b> Por eso los clientes no las ven. Toca «Activar» en cada una y después «Guardar cuentas».</p><div class="fila-btn" style="margin-bottom:14px"><button class="btn btn-oro" id="actTodas">Activar todas</button></div>' : "") + '<p class="nota" style="margin-bottom:14px">Hasta 6 cuentas. Tus clientes las ven en la página de pago como tarjetas con botón «Copiar» y eligen a cuál pagaron. Esa elección te aparece en la venta.</p>' +
            C.map(function (c, i) {
              var f = function (k, t, ph) { return '<div class="campo"><label>' + t + '</label><input data-i="' + i + '" data-k="' + k + '" value="' + esc(c[k]) + '" placeholder="' + (ph || "") + '"></div>'; };
              return '<div class="item"><div class="cab"><h3>Cuenta ' + (i + 1) + "</h3>" + chipEstado(c.activa === "no" ? "Inactiva" : "Activa") + '</div><div class="rejilla-campos">' +
                f("banco", "Banco", "Banco Pichincha") +
                '<div class="campo"><label>Tipo de cuenta</label><select data-i="' + i + '" data-k="tipo"><option' + (c.tipo === "Ahorros" ? " selected" : "") + '>Ahorros</option><option' + (c.tipo === "Corriente" ? " selected" : "") + ">Corriente</option></select></div>" +
                f("numero", "Número de cuenta", "2200000000") + f("titular", "Titular", "Nombre como sale en el banco") + f("cedula", "Cédula o RUC del titular", "") + f("correo", "Correo para avisos (opcional)", "") +
                '</div><div class="fila-btn"><button class="btn btn-gris btn-peq" data-onoff="' + i + '">' + (c.activa === "no" ? "Activar" : "Desactivar") + '</button><button class="btn btn-gris btn-peq" data-del="' + i + '">Quitar</button></div></div>';
            }).join("") +
            '<div class="fila-btn" style="margin-top:6px">' + (C.length < 6 ? '<button class="btn btn-borde" id="addCta">+ Agregar cuenta</button>' : "") + '<button class="btn btn-gris" id="demoCtas">🧪 Cargar cuentas de prueba</button></div><div class="guardar"><button class="btn btn-oro" id="gCtas">Guardar cuentas</button></div>';
          document.querySelectorAll("#sec [data-k]").forEach(function (el) { el.oninput = el.onchange = function () { C[+el.dataset.i][el.dataset.k] = el.value; }; });
          document.querySelectorAll("[data-onoff]").forEach(function (b) { b.onclick = function () { var c = C[+b.dataset.onoff]; c.activa = c.activa === "no" ? "si" : "no"; pintar(); }; });
          document.querySelectorAll("[data-del]").forEach(function (b) { b.onclick = function () { if (pedirOk(b, { titulo: "Quitar cuenta", ok: "Quitar", peligro: true, texto: "¿Quitar esta cuenta de la lista?" })) { C.splice(+b.dataset.del, 1); if (!C.length) C.push(Object.assign({}, vacia)); pintar(); } }; });
          if ($("actTodas")) $("actTodas").onclick = function () { C.forEach(function (c) { c.activa = "si"; }); pintar(); aviso("Listo. Ahora toca «Guardar cuentas».", ""); };
          $("demoCtas").onclick = function () {
            if (C.some(function (c) { return String(c.numero).trim(); }) && !pedirOk(this, { titulo: "Cuentas de prueba", ok: "Sí, reemplazar", texto: "Esto reemplaza las cuentas que ves por cuentas de PRUEBA. ¿Seguir?" })) return;
            C = [
              { banco: "Banco Pichincha", tipo: "Ahorros", numero: "2200000000", titular: "PRUEBA IASYN", cedula: "0900000000", correo: "", activa: "si" },
              { banco: "Banco Guayaquil", tipo: "Corriente", numero: "0000000000", titular: "PRUEBA IASYN", cedula: "", correo: "", activa: "si" },
              { banco: "Banco Pacífico", tipo: "Ahorros", numero: "1000000000", titular: "PRUEBA IASYN", cedula: "", correo: "", activa: "si" }
            ];
            pintar(); aviso("Cuentas de prueba cargadas. Toca «Guardar cuentas». Cámbialas por las reales antes de vender.", "");
          };
          if ($("addCta")) $("addCta").onclick = function () { C.push(Object.assign({}, vacia)); pintar(); };
          $("gCtas").onclick = function () {
            for (var j = 0; j < C.length; j++) { var q = C[j], tiene = String(q.banco).trim() || String(q.numero).trim();
              if (!tiene) continue;
              if (!String(q.banco).trim()) return aviso("Cuenta " + (j + 1) + ": escribe el banco.", "error");
              if (String(q.numero).replace(/\D/g, "").length < 5) return aviso("Cuenta " + (j + 1) + ": revisa el número de cuenta.", "error");
              if (String(q.titular).trim().length < 3) return aviso("Cuenta " + (j + 1) + ": escribe el titular como sale en el banco.", "error");
              var dc = String(q.cedula || "").replace(/\D/g, ""); if (dc && dc.length !== 10 && dc.length !== 13) return aviso("Cuenta " + (j + 1) + ": la cédula tiene 10 dígitos y el RUC 13.", "error");
              if (q.correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(q.correo)) return aviso("Cuenta " + (j + 1) + ": revisa el correo.", "error"); }
            if (C.some(function (c) { return String(c.numero).trim(); }) && !C.some(function (c) { return String(c.numero).trim() && c.activa !== "no"; }) && !pedirOk(this, { titulo: "Cuentas inactivas", ok: "Guardar así", texto: "Todas las cuentas están INACTIVAS: tus clientes no verán ninguna.\n¿Guardar así de todos modos?" })) return;
            var L = C.filter(function (c) { return String(c.banco).trim() && String(c.numero).trim(); }).map(function (c) {
              return { banco: c.banco.trim().slice(0, 40), tipo: c.tipo === "Corriente" ? "Corriente" : "Ahorros", numero: String(c.numero).replace(/[^0-9-]/g, "").slice(0, 20), titular: String(c.titular).trim().slice(0, 60), cedula: String(c.cedula).replace(/\D/g, "").slice(0, 13), correo: String(c.correo || "").trim().slice(0, 60), activa: c.activa === "no" ? "no" : "si" };
            });
            api("guardarContenido", { datos: { cuentas_bancarias: JSON.stringify(L) } }).then(function (x) { aviso(x.ok ? (L.some(function (c) { return /PRUEBA/i.test(c.titular) && c.activa !== "no"; }) ? "Guardadas. Ojo: hay cuentas de PRUEBA activas; cámbialas antes de vender." : "Cuentas guardadas. Ya salen en la página de pago.") : x.mensaje, x.ok ? "" : "error"); if (x.ok) { CACHE = {}; } }).catch(falla);
          };
        }
        pintar();
      }).catch(falla);
    },
    config: function () {
      /* 1.10.5 · Configuración fácil y premium: se guarda sola, progreso arriba, – / +, ejemplos reales y vista previa.
         Usa la misma acción guardarConfig (una clave por vez) y las mismas claves: el script no cambia. */
      leer("config").then(function (r) {
        if (S.sec !== "config") return;
        var VIEJAS = ["banco", "tipo_cuenta", "numero_cuenta", "titular", "cedula_titular"];
        var filas = (r.datos || []).filter(function (c) { return c.clave && VIEJAS.indexOf(c.clave) < 0; });
        /* 1.10.9 · Max en «Míralo funcionando»: si la clave aún no existe en la hoja, se muestra con su prueba (la misma que ya abre el botón de la tienda) */
        if (!filas.some(function (c) { return c.clave === "ejemplo_asistente-personal"; })) filas.push({ clave: "ejemplo_asistente-personal", valor: "https://iasyndigital.fyi/asistente/?ahora", descripcion: "Enlace «Míralo funcionando» Asistente Personal (Max)" });
        /* 1.10.11 · Boutique en «Míralo funcionando» con su tienda de prueba (fila virtual hasta que el dueño la cambie) */
        if (!filas.some(function (c) { return c.clave === "ejemplo_boutique"; })) filas.push({ clave: "ejemplo_boutique", valor: PRUEBA_TIENDA, descripcion: "Enlace «Míralo funcionando» Boutique (tienda de ropa)" });
        /* 1.10.12 · PLATAFORMA (orden del dueño): AUROSANAX ERP sale de la tienda y Toque Urbano ahora es Boutique (fila ejemplo_boutique) → sus filas vacías no se muestran; «Página Odontología» es la prueba del sistema Odontología (página odontologia.html) */
        /* 1.10.17 · «🛒 Cómo vendo»: si la clave aún no existe en la hoja, se muestra con su valor de fábrica (se guarda al tocarla) */
        [["venta_2a", "sí"], ["mult_2a", "1.6"], ["venta_3a", "sí"], ["mult_3a", "2"], ["venta_50", "sí"], ["descuento_pago_completo", "0"], ["agenda_linea", "sí"], ["agenda_presencial", "sí"], ["agenda_llamada", "sí"], ["agenda_direccion", ""], ["agenda_almuerzo_desde", ""], ["agenda_almuerzo_hasta", ""], ["agenda_sab_desde", ""], ["agenda_sab_hasta", ""], ["agenda_cerrados", ""], ["agenda_abiertos", ""], ["agenda_horas_cerradas", ""]].forEach(function (f) { if (!filas.some(function (c) { return c.clave === f[0]; })) filas.push({ clave: f[0], valor: f[1], descripcion: "" }); });
        filas = filas.filter(function (c) { return !((c.clave === "ejemplo_aurosanax-erp" || c.clave === "ejemplo_toque-urbano") && !String(c.valor == null ? "" : c.valor).trim()); });
        filas.forEach(function (c) { if (c.clave === "ejemplo_pagina-odontologia") c.descripcion = "Enlace «Míralo funcionando» Odontología (consultorio)"; if (c.clave === "ejemplo_boutique" && !c.descripcion) c.descripcion = "Enlace «Míralo funcionando» Boutique (tienda de ropa)"; /* 1.10.14 */ });
        var V = {}, D = {};
        filas.forEach(function (c) { V[c.clave] = String(c.valor == null ? "" : c.valor); D[c.clave] = c.descripcion || ""; });
        var horaFix = {};
        HORAS_AG.forEach(function (k) { if (k in V && V[k].trim()) { var crudo = V[k].trim(), hm = /(\d{1,2}):(\d{2})/.exec(crudo); V[k] = hm ? ("0" + hm[1]).slice(-2) + ":" + hm[2] : ""; if (V[k] && crudo !== V[k]) horaFix[k] = "'" + V[k]; } });
        /* 1.10.15 · PLATAFORMA: si la hoja guardó la hora como fecha («1899-12-30 09:00»), el panel la vuelve a guardar sola como texto «09:00» (una vez, sin que el dueño toque nada) */
        if (Object.keys(horaFix).length) { try { if (!sessionStorage.getItem("iasyn_hora_fix")) { sessionStorage.setItem("iasyn_hora_fix", "1"); api("guardarConfig", { datos: horaFix }).catch(function () { try { sessionStorage.removeItem("iasyn_hora_fix"); } catch (e) {} }); } } catch (e) {} }
        /* si ya está en pantalla y el dueño está escribiendo, solo se actualizan los valores (no se borra lo que escribe) */
        if (S.cfgPintado && $("cfgRaiz")) { S.cfgV = Object.assign(V, S.cfgV || {}); return; }
        S.cfgV = V; S.cfgPintado = true; S.cfgAbiertos = S.cfgAbiertos || {};
        var usadas = {}, tomar = function (fn) { return filas.filter(function (c) { if (usadas[c.clave] || !fn(c.clave)) return false; usadas[c.clave] = 1; return true; }).map(function (c) { return c.clave; }); };
        var grupos = CFG_GRUPOS.map(function (g) { return { g: g, k: tomar(g[4] === "ejemplo_" ? function (k) { return k.indexOf("ejemplo_") === 0; } : function (k) { return g[4].indexOf(k) >= 0; }) }; });
        grupos.forEach(function (x) { if (x.g[0] === "venta" || x.g[0] === "citas" || x.g[0] === "citas_modo") x.k.sort(function (a, b) { return x.g[4].indexOf(a) - x.g[4].indexOf(b); }); }); /* 1.10.17: cada interruptor junto a su precio */
        var otras = tomar(function () { return true; });
        grupos[grupos.length - 1].k = grupos[grupos.length - 1].k.concat(otras);
        var nomPrueba = function (k) { return String(D[k] || k).replace(/^.*»\s*/, "") || k.slice(8); };
        var et = function (k) { return CFG_ETIQ[k] || D[k] || k; };
        var ay = function (k) { return CFG_AYUDA[k] ? '<p class="meta cfg-ayuda">' + CFG_AYUDA[k] + "</p>" : ""; };
        var err = function (k) { return '<p class="cfg-err oculto" data-err="' + esc(k) + '"></p>'; };
        var lab = function (k, extra) { return '<label for="cf_' + esc(k) + '">' + esc(et(k)) + (CFG_IMPORTANTES.indexOf(k) >= 0 ? '<span class="cfg-chip-falta" data-falta="' + esc(k) + '">Falta</span>' : "") + (extra || "") + "</label>"; };
        var inp = function (k, attrs) { return '<input id="cf_' + esc(k) + '" data-k="' + esc(k) + '" value="' + esc(V[k]) + '"' + (attrs || "") + ">"; };
        var campo = function (k) {
          var v = V[k];
          if (k === "agenda_dias") {
            var sel = v.split(/[,\s]+/);
            return '<div class="campo cfg-ancho"><label>' + esc(et(k)) + '</label><div class="cfg-dias">' + ["L", "M", "M", "J", "V", "S", "D"].map(function (n, i) {
              return '<button type="button" class="cfg-dia' + (sel.indexOf(String(i + 1)) >= 0 ? " si" : "") + '" data-dia="' + (i + 1) + '" aria-label="' + ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"][i] + '">' + n + "</button>";
            }).join("") + '</div><input type="hidden" data-k="agenda_dias" value="' + esc(v) + '"></div>';
          }
          if (CFG_SINO.indexOf(k) >= 0) {
            var no = String(v).toLowerCase() === "no";
            return '<div class="campo cfg-ancho cfg-sino-campo"><label>' + esc(et(k)) + '</label><div class="cfg-sino" role="group"><button type="button" class="' + (no ? "" : "si") + '" data-sino="' + esc(k) + '" data-v="sí" aria-pressed="' + !no + '">✔ Sí</button><button type="button" class="' + (no ? "si" : "") + '" data-sino="' + esc(k) + '" data-v="no" aria-pressed="' + no + '">✕ No</button></div><input type="hidden" id="cf_' + esc(k) + '" data-k="' + esc(k) + '" value="' + esc(v) + '">' + ay(k) + "</div>";
          }
          if (CAL_OCULTO.indexOf(k) >= 0) return "";
          if (HORAS_AG.indexOf(k) >= 0) return '<div class="campo">' + lab(k) + inp(k, ' type="time" data-hora="1"') + "</div>";
          if (CFG_PASO[k]) {
            var p = CFG_PASO[k];
            return '<div class="campo">' + lab(k) + '<div class="cfg-paso"><button type="button" class="cfg-menos" data-paso="' + esc(k) + '" data-d="-1" aria-label="Menos">–</button>' +
              inp(k, ' inputmode="decimal" class="cfg-num"') + '<button type="button" class="cfg-mas" data-paso="' + esc(k) + '" data-d="1" aria-label="Más">+</button>' + (p[3] ? "<span>" + p[3] + "</span>" : "") + "</div>" +
              ay(k) + err(k) + "</div>"; /* 1.10.17: el ejemplo de precios ahora está en «👀 Así lo ve tu cliente» */
          }
          if (k === "url_instalador_medico") return '<div class="campo cfg-ancho">' + lab(k) + '<div class="cfg-fila">' + inp(k, ' readonly class="cfg-bloq" inputmode="url" autocapitalize="off" spellcheck="false"') + '<button type="button" class="btn btn-gris btn-peq" id="cfgDesbloq">🔒 Cambiar</button></div>' + ay(k) + err(k) + "</div>";
          if (CFG_URL.indexOf(k) >= 0) return '<div class="campo' + (k === "url_molde_medico" ? " cfg-ancho" : "") + '">' + lab(k) + '<div class="cfg-fila">' + inp(k, ' inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://…"') + '<a class="btn btn-gris btn-peq cfg-abrir" data-abrir="' + esc(k) + '" target="_blank" rel="noopener" href="#">Abrir ↗</a></div>' + ay(k) + err(k) + "</div>";
          if (k === "whatsapp") return '<div class="campo">' + lab(k) + '<div class="cfg-fila">' + inp(k, ' inputmode="tel" placeholder="0991234567"') + '<a class="btn btn-gris btn-peq cfg-abrir" data-abrir="whatsapp" target="_blank" rel="noopener" href="#">Probar</a></div>' + ay(k) + err(k) + "</div>";
          return '<div class="campo">' + lab(k) + inp(k, k === "correo" ? ' inputmode="email" placeholder="tucorreo@gmail.com" autocapitalize="off"' : "") + ay(k) + err(k) + "</div>";
        };
        var prueba = function (k) { return '<div class="cfg-prueba" data-pk="' + esc(k) + '"></div>'; };
        var cuerpo = function (x) {
          var g = x.g[0], ks = x.k;
          if (g === "pruebas") return '<p class="meta cfg-ayuda" style="margin:0 0 12px">Pega el enlace de la prueba de cada sistema. Si queda vacío, ese sistema no muestra el botón «▶️ Míralo funcionando» en la tienda. No necesita licencia.</p>' + ks.map(prueba).join("");
          if (g === "avanzado") {
            var frase = ks.indexOf("intentos_max") >= 0 && ks.indexOf("intentos_minutos") >= 0;
            return (frase ? '<div class="cfg-frase">Después de ' + '<span class="cfg-paso cfg-paso-mini"><button type="button" class="cfg-menos" data-paso="intentos_max" data-d="-1" aria-label="Menos">–</button>' + inp("intentos_max", ' inputmode="numeric" class="cfg-num" aria-label="Intentos"') + '<button type="button" class="cfg-mas" data-paso="intentos_max" data-d="1" aria-label="Más">+</button></span> intentos fallidos, esperar ' +
              '<span class="cfg-paso cfg-paso-mini"><button type="button" class="cfg-menos" data-paso="intentos_minutos" data-d="-1" aria-label="Menos">–</button>' + inp("intentos_minutos", ' inputmode="numeric" class="cfg-num" aria-label="Minutos"') + '<button type="button" class="cfg-mas" data-paso="intentos_minutos" data-d="1" aria-label="Más">+</button></span> minutos.' + err("intentos_max") + err("intentos_minutos") + "</div>" : "") +
              '<div class="cfg-rejilla">' + ks.filter(function (k) { return !frase || (k !== "intentos_max" && k !== "intentos_minutos"); }).map(campo).join("") + "</div>";
          }
          return (g === "pagos" ? '<div class="cfg-cuentas"><div><b>🏦 Cuentas bancarias</b><div class="meta">Hasta 6 cuentas. Tus clientes las ven al pagar, con «Copiar».</div></div><button type="button" class="btn btn-oro btn-peq" data-ir="cuentas">Administrar cuentas →</button></div>' : "") +
            (g === "citas" ? '<h4 class="cfg-paso">1 · Tu semana normal</h4>' : "") + '<div class="cfg-rejilla">' + ks.map(campo).join("") + "</div>" + (g === "citas" ? '<div class="cfg-turnos" id="cfgTurnos"></div><div class="cal-ag" id="cfgCal"></div>' : "") + (g === "venta" ? '<div class="cfg-turnos" id="cfgVenta"></div>' : "");
        };
        $("sec").innerHTML = '<div id="cfgRaiz"><div class="cfg-progreso" id="cfgProg"></div>' +
          grupos.filter(function (x) { return x.k.length || x.g[0] === "pagos"; }).map(function (x) {
            var g = x.g;
            return '<details class="cfg-grupo" data-g="' + g[0] + '"' + (S.cfgAbiertos[g[0]] ? " open" : "") + '><summary><span class="cfg-ico">' + g[1] + '</span><span class="cfg-tit"><b>' + g[2] + "</b><small>" + g[3] + '</small></span><span class="cfg-est" data-est="' + g[0] + '"></span><span class="cfg-flecha">▾</span></summary><div class="cfg-cuerpo">' + cuerpo(x) + "</div></details>";
          }).join("") + '<p class="meta cfg-pie">✔ Todo se guarda solo al terminar de escribir.</p>' +
          '<details class="cfg-grupo cfg-limpiar"><summary><span class="cfg-ico">🧹</span><span class="cfg-tit"><b>Borrar compras de prueba</b><small>Para empezar de cero. Tus programas, precios y licencias NO se borran.</small></span><span class="cfg-flecha">▾</span></summary><div class="cfg-cuerpo">' +
          '<p class="meta">Primero se guarda una <b>copia completa</b> de tu hoja en tu Drive. Después se vacía solo lo que marques:</p>' +
          '<label class="cfg-chk"><input type="checkbox" data-limpiar="Ventas" checked> Compras y pedidos (Ventas)</label><label class="cfg-chk"><input type="checkbox" data-limpiar="Clientes" checked> Clientes</label><label class="cfg-chk"><input type="checkbox" data-limpiar="Citas"> Citas</label>' +
          '<p class="meta cfg-seguro">🔒 No se tocan: Licencias, Precios, Configuración, Textos, Usuarios ni Tarjetas.</p>' +
          '<div class="campo"><label for="cfgBorrar">Para confirmar, escribe <b>BORRAR</b></label><input id="cfgBorrar" autocomplete="off" autocapitalize="characters" placeholder="BORRAR"></div>' +
          '<button type="button" class="btn btn-peq cal-rojo" id="btnLimpiar">🧹 Borrar ahora</button><div id="cfgLimpioRes"></div></div></details></div>';
        var bl = $("btnLimpiar"); if (bl) bl.onclick = function () {
          var que = [].slice.call(document.querySelectorAll("[data-limpiar]:checked")).map(function (c) { return c.dataset.limpiar; }), conf = ($("cfgBorrar").value || "").trim().toUpperCase();
          if (!que.length) return aviso("Marca qué quieres borrar.", "error");
          if (conf !== "BORRAR") { $("cfgBorrar").focus(); return aviso("Escribe BORRAR para confirmar.", "error"); }
          if (!pedirOk(bl, { titulo: "Borrar datos", ok: "Sí, borrar", peligro: true, texto: "¿Seguro? Se vacía: " + que.join(", ") + ".\nAntes se guarda una copia de tu hoja." })) return;
          bl.disabled = true; bl.textContent = "Guardando copia y borrando…";
          api("limpiarPruebas", { que: que, confirmar: "BORRAR" }).then(function (r) {
            bl.disabled = false; bl.textContent = "🧹 Borrar ahora";
            if (!r || !r.ok) return aviso((r && r.mensaje) || "No se pudo borrar. Si acabas de pegar el script, publícalo como versión nueva.", "error");
            CACHE = {}; $("cfgBorrar").value = "";
            $("cfgLimpioRes").innerHTML = '<p class="cfg-ok-msg">✔ Listo. Borrado: ' + Object.keys(r.borrados).map(function (k) { return esc(k) + " (" + r.borrados[k] + ")"; }).join(", ") + '. Copia guardada: <a target="_blank" rel="noopener" href="' + esc(r.url) + '">' + esc(r.respaldo) + "</a></p>";
            aviso("✔ Compras de prueba borradas. Ya puedes empezar a probar.");
          }).catch(function () { bl.disabled = false; bl.textContent = "🧹 Borrar ahora"; aviso("Sin internet. Intenta otra vez.", "error"); });
        };
        var grupoDe = {}; grupos.forEach(function (x) { x.k.forEach(function (k) { grupoDe[k] = x.g[0]; }); });
        var valido = function (k, v) {
          if (!v) return "";
          if (k.indexOf("ejemplo_") === 0 || CFG_URL.indexOf(k) >= 0 || k === "url_instalador_medico") return /^https:\/\/\S+$/.test(v) ? "" : "El enlace debe empezar con https://";
          if (k === "whatsapp") return /^\+?\d[\d\s]{8,14}$/.test(v) ? "" : "Escribe solo números, ej. 0991234567";
          if (k === "correo") return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? "" : "Revisa el correo, ej. tucorreo@gmail.com";
          if (CFG_PASO[k]) return /^\d+([.,]\d+)?$/.test(v) ? "" : "Escribe solo un número";
          return "";
        };
        var waUrl = function (v) { var n = String(v || "").replace(/\D/g, ""); if (/^0\d{9}$/.test(n)) n = "593" + n.slice(1); else if (/^9\d{8}$/.test(n)) n = "593" + n; /* 1.10.47 */ return n.length >= 10 ? "https://wa.me/" + n : ""; };
        var pintarAbrir = function (k) {
          document.querySelectorAll('[data-abrir="' + k + '"]').forEach(function (a) {
            var v = S.cfgV[k] || "", u = k === "whatsapp" ? waUrl(v) : /^https:\/\//.test(v) ? v : "";
            a.href = u || "#"; a.classList.toggle("cfg-off", !u);
          });
        };
        var pintarPrueba = function (k) {
          var el = document.querySelector('[data-pk="' + k + '"]'); if (!el) return;
          var v = S.cfgV[k] || "", ok = /^https:\/\//.test(v), edit = el.classList.contains("editando");
          var corto = v.replace(/^https:\/\//, "").replace(/\/$/, "");
          el.innerHTML = '<div class="cfg-pr-cab"><span class="cfg-pr-ico ' + (ok ? "si" : "no") + '">' + (ok ? "✔" : "○") + '</span><div class="cfg-pr-txt"><b>' + esc(nomPrueba(k)) + "</b><small>" + (ok ? esc(corto) : "Sin enlace: el botón no sale en la tienda") + '</small></div><div class="cfg-pr-btn">' +
            (ok ? '<a class="btn btn-gris btn-peq" href="' + esc(v) + '" target="_blank" rel="noopener">Probar ↗</a><button type="button" class="btn btn-gris btn-peq" data-pedit="' + esc(k) + '">Cambiar</button>'
              : '<button type="button" class="btn btn-oro btn-peq" data-pedit="' + esc(k) + '">+ Pegar enlace</button>') + "</div></div>" +
            (edit ? '<div class="cfg-fila cfg-pr-edit">' + '<input id="cf_' + esc(k) + '" data-k="' + esc(k) + '" value="' + esc(v) + '" placeholder="https://…" inputmode="url" autocapitalize="off" spellcheck="false">' + '<button type="button" class="btn btn-oro btn-peq" data-plisto="' + esc(k) + '">Listo</button></div>' + err(k) : "");
          var i = el.querySelector("input"); if (i) enganchar(i);
        };
        var turnos = function () {
          var t = $("cfgTurnos"); if (!t) return;
          var aM = function (h) { var m = /^(\d{2}):(\d{2})$/.exec(h || ""); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
          var d = aM(S.cfgV.agenda_desde), h = aM(S.cfgV.agenda_hasta), m = Number(String(S.cfgV.agenda_minutos || "").replace(",", ".")), dias = String(S.cfgV.agenda_dias || "").split(",").filter(Boolean);
          if (d == null || h == null || !(m > 0) || h <= d) { t.innerHTML = '<p class="cfg-err">Revisa «Desde», «Hasta» y «Cada cita dura»: así nadie puede agendar.</p>'; return; }
          var L = []; for (var x = d; x + m <= h; x += m) L.push(("0" + Math.floor(x / 60)).slice(-2) + ":" + ("0" + (x % 60)).slice(-2));
          var ver = L.length > 7 ? L.slice(0, 5).concat(["…", L[L.length - 1]]) : L;
          t.innerHTML = '<b>👀 Así lo ve tu cliente:</b> ' + L.length + " turno" + (L.length === 1 ? "" : "s") + " por día" + (dias.length ? " · " + dias.length + " día" + (dias.length === 1 ? "" : "s") + " a la semana" : " · ⚠️ ningún día marcado") +
            '<div class="cfg-chips">' + ver.map(function (s) { return "<span>" + s + "</span>"; }).join("") + "</div>";
        };
        /* 1.10.21 · CALENDARIO DEL MES (pedido del dueño 08/12): un toque abre/cierra un día; al tocar un día, sus horas (cerrar una suelta) */
        var cal = S.cal || (S.cal = { vista: null, dia: "", citas: null });
        var lista = function (k) { return String(S.cfgV[k] || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean); };
        var isoD = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
        var hoyIso = isoD(new Date());
        var guardarLista = function (k, L) { var nv = L.filter(function (x) { return x.slice(0, 10) >= hoyIso; }).sort().join(","); guardar(k, nv); S.cfgV[k] = nv; };
        var horasDia = function (f) {
          var aM = function (h) { var m = /^(\d{2}):(\d{2})$/.exec(h || ""); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
          var sab = new Date(f + "T12:00").getDay() === 6, d = aM(sab && S.cfgV.agenda_sab_desde ? S.cfgV.agenda_sab_desde : S.cfgV.agenda_desde), h = aM(sab && S.cfgV.agenda_sab_hasta ? S.cfgV.agenda_sab_hasta : S.cfgV.agenda_hasta);
          var m = Number(String(S.cfgV.agenda_minutos || "").replace(",", ".")), ad = aM(S.cfgV.agenda_almuerzo_desde), ah = aM(S.cfgV.agenda_almuerzo_hasta), L = [];
          if (d == null || h == null || !(m > 0)) return L;
          for (var x = d; x + m <= h; x += m) { if (ad != null && ah != null && x < ah && x + m > ad) continue; L.push(("0" + Math.floor(x / 60)).slice(-2) + ":" + ("0" + (x % 60)).slice(-2)); }
          return L;
        };
        var abierto = function (f) {
          if (lista("agenda_cerrados").indexOf(f) >= 0) return false;
          if (lista("agenda_abiertos").indexOf(f) >= 0) return true;
          var w = new Date(f + "T12:00").getDay(); return String(S.cfgV.agenda_dias || "").split(",").indexOf(String(w === 0 ? 7 : w)) >= 0;
        };
        var calendario = function () {
          var el = $("cfgCal"); if (!el) return;
          if (!cal.vista) { var t = new Date(); cal.vista = new Date(t.getFullYear(), t.getMonth(), 1); }
          if (!cal.citas) { cal.citas = {}; api("citas").then(function (r) { cal.citas = {}; ((r && r.datos) || []).forEach(function (c) { if (c.estado === "Cancelada") return; var hm = /(\d{1,2}):(\d{2})/.exec(c.hora || ""), h = hm ? ("0" + hm[1]).slice(-2) + ":" + hm[2] : c.hora; (cal.citas[c.fecha] = cal.citas[c.fecha] || []).push({ h: h, n: String(c.nombre || "").split(" ")[0] }); }); calendario(); }).catch(function () {}); }
          var v = cal.vista, MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
          var pri = (v.getDay() + 6) % 7, n = new Date(v.getFullYear(), v.getMonth() + 1, 0).getDate(), g = "";
          ["L", "M", "M", "J", "V", "S", "D"].forEach(function (x) { g += '<div class="cal-h">' + x + "</div>"; });
          for (var i = 0; i < pri; i++) g += "<div></div>";
          for (var d = 1; d <= n; d++) {
            var f = isoD(new Date(v.getFullYear(), v.getMonth(), d)), pas = f < hoyIso, ab = abierto(f), nc = (cal.citas[f] || []).length;
            g += '<button type="button" data-cal="' + f + '" class="cal-d ' + (pas ? "pas" : ab ? "ab" : "ce") + (cal.dia === f ? " sel" : "") + '"' + (pas ? " disabled" : "") + ">" + d + (nc ? '<span class="cal-n">' + nc + "</span>" : "") + "</button>";
          }
          var det = "";
          if (cal.dia) {
            var f2 = cal.dia, ab2 = abierto(f2), cit = cal.citas[f2] || [], hc = lista("agenda_horas_cerradas"), dt = new Date(f2 + "T12:00");
            var nom = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][dt.getDay()] + " " + dt.getDate() + " de " + MES[dt.getMonth()];
            det = '<div class="cal-dia"><b>' + nom + "</b> · " + (ab2 ? (cit.length ? cit.length + " cita" + (cit.length > 1 ? "s" : "") : "sin citas") : "cerrado") +
              (ab2 ? '<div class="cal-hs">' + horasDia(f2).map(function (h) { var c = cit.filter(function (x) { return x.h === h; })[0], ce = hc.indexOf(f2 + " " + h) >= 0; return '<button type="button" data-calh="' + h + '" class="' + (c ? "ci" : ce ? "ce" : "") + '"' + (c ? " disabled" : "") + ">" + h + (c ? " · " + esc(c.n) : "") + "</button>"; }).join("") + "</div>" +
                '<p class="cal-ayuda">Toca una hora para cerrarla o abrirla. Las horas con cita no se tocan.</p>' : "") +
              '<div class="cal-bt">' + (ab2 ? '<button type="button" class="btn btn-peq cal-rojo" data-caldia="cerrar">⛔ Cerrar este día</button>' : '<button type="button" class="btn btn-peq cal-verde" data-caldia="abrir">✔ Abrir este día</button>') + "</div></div>";
          }
          el.innerHTML = '<div class="cal-cab"><b>2 · 📅 Excepciones del mes</b><span>Feriados, vacaciones, una hora suelta o un sábado especial. Toca un día para verlo.</span></div>' +
            '<div class="cal-mes"><button type="button" data-calm="-1" aria-label="Mes anterior">‹</button><b>' + MES[v.getMonth()] + " " + v.getFullYear() + '</b><button type="button" data-calm="1" aria-label="Mes siguiente">›</button></div>' +
            '<div class="cal-g">' + g + '</div><div class="cal-ley"><span><i class="ab"></i>Abierto</span><span><i class="ce"></i>Cerrado</span><span><i class="ci"></i>Con citas</span><span><i class="pas"></i>Ya pasó</span></div>' + det;
        };
        if (!S.calClick) S.calClick = 1, document.addEventListener("click", function (e) {
          var t = e.target.closest && e.target.closest("[data-calm],[data-cal],[data-calh],[data-caldia]"); if (!t || !$("cfgCal") || !$("cfgCal").contains(t)) return;
          if (t.dataset.calm) { cal.vista = new Date(cal.vista.getFullYear(), cal.vista.getMonth() + Number(t.dataset.calm), 1); calendario(); return; }
          if (t.dataset.cal) { cal.dia = cal.dia === t.dataset.cal ? "" : t.dataset.cal; calendario(); return; }
          var f = cal.dia; if (!f) return;
          if (t.dataset.calh) { if (t.disabled) return; var L = lista("agenda_horas_cerradas"), k = f + " " + t.dataset.calh, i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else L.push(k); calendario(); guardarLista("agenda_horas_cerradas", L); calendario(); return; }
          if (t.dataset.caldia) {
            var cer = lista("agenda_cerrados").filter(function (x) { return x !== f; }), abi = lista("agenda_abiertos").filter(function (x) { return x !== f; });
            var w = new Date(f + "T12:00").getDay(), normal = String(S.cfgV.agenda_dias || "").split(",").indexOf(String(w === 0 ? 7 : w)) >= 0;
            if (t.dataset.caldia === "cerrar" && normal) cer.push(f); if (t.dataset.caldia === "abrir" && !normal) abi.push(f);
            guardarLista("agenda_cerrados", cer); guardarLista("agenda_abiertos", abi); calendario();
          }
        });
        var precioBase = function () {
          var s = ((window.IASYN_DATOS || {}).sistemas || []).filter(function (x) { return x.id === "iasyn-medico"; })[0] || ((window.IASYN_DATOS || {}).sistemas || [])[0];
          var o = s && (s.opciones || [])[0]; return o && Number(o.precio) ? { n: s.nombre, p: Number(o.precio) } : null;
        };
        var vistaVenta = function () {
          var t = $("cfgVenta"), b = precioBase(); if (!t || !b) return;
          var on = function (k) { return String(S.cfgV[k] || "").toLowerCase() !== "no"; }, num = function (k, d) { var x = Number(String(S.cfgV[k] || "").replace(",", ".")); return x > 0 ? x : d; };
          var d = [["1 año", b.p]]; if (on("venta_2a")) d.push(["2 años", Math.round(b.p * num("mult_2a", 1.6))]); if (on("venta_3a")) d.push(["3 años", Math.round(b.p * num("mult_3a", 2))]);
          var pc = num("descuento_pago_completo", 0);
          ["venta_2a", "venta_3a"].forEach(function (k) { var c = $("cf_mult_" + k.slice(6)); if (c) { var f = c.closest(".campo"); if (f) f.classList.toggle("cfg-apagado", !on(k)); } });
          t.innerHTML = "<b>👀 Así lo ve tu cliente</b> (" + esc(b.n) + " · 1 médico):" + '<div class="cfg-chips">' + d.map(function (x) { return "<span>" + x[0] + " · $" + x[1].toLocaleString("es-EC") + "</span>"; }).join("") + "</div>" +
            '<p class="meta" style="margin:8px 0 0">Formas de pago: 💳 Todo ahora' + (pc > 0 && pc <= 50 ? " (🎁 " + pc + " % de descuento)" : "") + (on("venta_50") ? " · 🤝 50 % para empezar y 50 % antes de la entrega" : "") + "</p>";
        };
        var ejemplos = function () {
          vistaVenta();
          var b = precioBase();
          document.querySelectorAll("[data-ej]").forEach(function (e) {
            var k = e.dataset.ej, x = Number(String(S.cfgV[k] || "").replace(",", "."));
            e.textContent = b && x > 0 ? "Ejemplo: " + b.n + " 1 año $" + b.p + " → " + (k === "mult_2a" ? "2 años" : "3 años") + " $" + Math.round(b.p * x) : "";
          });
        };
        var lleno = function (k) { return k === "_redes" ? ["facebook", "instagram", "tiktok"].some(function (r) { return String(S.cfgV[r] || "").trim(); }) : !!String(S.cfgV[k] || "").trim(); };
        var progreso = function () {
          var items = CFG_PROGRESO.filter(function (p) { return p[0] === "_redes" || p[0] in S.cfgV; }), hechos = items.filter(function (p) { return lleno(p[0]); }), pc = items.length ? Math.round(hechos.length * 100 / items.length) : 100;
          var faltan = items.filter(function (p) { return !lleno(p[0]); });
          if (!$("cfgProg")) return;
          $("cfgProg").innerHTML = '<div class="cfg-prog-cab"><b>' + (pc === 100 ? "✨ Tu tienda está completa" : "Tu tienda está lista al " + pc + " %") + "</b><span>" + hechos.length + " de " + items.length + '</span></div><div class="cfg-barra"><i style="width:' + pc + '%"></i></div>' +
            (faltan.length ? '<div class="cfg-faltan"><span>Falta:</span>' + faltan.map(function (p) { return '<button type="button" data-ira="' + p[0] + '">' + p[1] + " →</button>"; }).join("") + "</div>" : "");
          document.querySelectorAll("[data-falta]").forEach(function (c) { var k = c.dataset.falta, f = !lleno(k); c.classList.toggle("oculto", !f); var i = $("cf_" + k); if (i) i.classList.toggle("cfg-rojo", f); });
          CFG_GRUPOS.forEach(function (g) {
            var e = document.querySelector('[data-est="' + g[0] + '"]'); if (!e || e.dataset.ocupado) return;
            var ks = grupos.filter(function (x) { return x.g[0] === g[0]; })[0].k, nF = ks.filter(function (k) { return CFG_IMPORTANTES.indexOf(k) >= 0 && !lleno(k); }).length;
            if (g[0] === "pruebas") { var n = ks.filter(lleno).length; e.className = "cfg-est" + (n ? " cfg-est-ok" : ""); e.textContent = n + " de " + ks.length + " con enlace"; }
            else if (nF) { e.className = "cfg-est cfg-est-falta"; e.textContent = "Falta " + nF; }
            else { e.className = "cfg-est cfg-est-ok"; e.textContent = "✔ Listo"; }
            var d = e.closest(".cfg-grupo"); if (d) d.classList.toggle("cfg-grupo-falta", !!nF);
          });
        };
        var estado = function (k, t, clase) {
          var e = document.querySelector('[data-est="' + grupoDe[k] + '"]'); if (!e) return;
          clearTimeout(e._t); e.dataset.ocupado = "1"; e.className = "cfg-est " + clase; e.textContent = t;
          if (clase !== "cfg-est-guarda") e._t = setTimeout(function () { delete e.dataset.ocupado; progreso(); }, clase === "cfg-est-falta" ? 4000 : 1800);
        };
        var guardar = function (k, v) {
          var msg = valido(k, v), ce = document.querySelector('[data-err="' + k + '"]'), i = $("cf_" + k);
          if (ce) { ce.textContent = msg; ce.classList.toggle("oculto", !msg); }
          if (i) i.classList.toggle("cfg-mal", !!msg);
          if (msg) return;
          if (CFG_PASO[k]) v = v.replace(",", ".");
          if (v === (S.cfgV[k] || "")) return;
          var d = {}; d[k] = HORAS_AG.indexOf(k) >= 0 && /^\d{2}:\d{2}$/.test(v) ? "'" + v : v; /* hora como texto: Google no la vuelve «1899» */
          estado(k, "Guardando…", "cfg-est-guarda");
          api("guardarConfig", { datos: d }).then(function (x) {
            if (x && x.ok) { S.cfgV[k] = v; if (!$("cfgRaiz")) return; estado(k, "✔ Guardado", "cfg-est-ok"); if (CAL_OCULTO.indexOf(k) >= 0) aviso("✔ Guardado · tu página de citas ya lo muestra"); progreso(); pintarAbrir(k); turnos(); calendario(); ejemplos(); if (k.indexOf("ejemplo_") === 0 && !document.querySelector('[data-pk="' + k + '"].editando')) pintarPrueba(k); }
            else { estado(k, "No se guardó", "cfg-est-falta"); aviso((x && x.mensaje) || "No se guardó. Revisa tu internet e intenta otra vez.", "error"); }
          }).catch(function () { estado(k, "No se guardó", "cfg-est-falta"); aviso("No se guardó. Revisa tu internet e intenta otra vez.", "error"); });
        };
        var tiempos = {};
        var enganchar = function (i) {
          var k = i.dataset.k;
          var vivo = function () { if (HORAS_AG.indexOf(k) >= 0 || k === "agenda_minutos") { var o = S.cfgV[k]; S.cfgV[k] = i.value; turnos(); S.cfgV[k] = o; } };
          i.addEventListener("input", function () { vivo(); clearTimeout(tiempos[k]); tiempos[k] = setTimeout(function () { guardar(k, i.value.trim()); }, 1100); });
          i.addEventListener("change", function () { clearTimeout(tiempos[k]); guardar(k, i.value.trim()); });
        };
        document.querySelectorAll("#cfgRaiz input[data-k]").forEach(function (i) { if (i.type !== "hidden") enganchar(i); });
        document.querySelectorAll(".cfg-grupo").forEach(function (d) { d.addEventListener("toggle", function () { S.cfgAbiertos[d.dataset.g] = d.open; }); });
        document.querySelectorAll(".cfg-dia").forEach(function (b) {
          b.onclick = function () {
            b.classList.toggle("si");
            var h = document.querySelector('[data-k="agenda_dias"]');
            h.value = [].filter.call(document.querySelectorAll(".cfg-dia"), function (x) { return x.classList.contains("si"); }).map(function (x) { return x.dataset.dia; }).join(",");
            var o = S.cfgV.agenda_dias; S.cfgV.agenda_dias = h.value; turnos(); S.cfgV.agenda_dias = o;
            clearTimeout(tiempos.agenda_dias); tiempos.agenda_dias = setTimeout(function () { guardar("agenda_dias", h.value); }, 700);
          };
        });
        $("cfgRaiz").addEventListener("click", function (e) {
          var sn = e.target.closest("[data-sino]");
          if (sn) { var ks = sn.dataset.sino, hv = $("cf_" + ks); hv.value = sn.dataset.v; sn.parentNode.querySelectorAll("button").forEach(function (x) { x.classList.toggle("si", x === sn); x.setAttribute("aria-pressed", x === sn); });
            var o0 = S.cfgV[ks]; S.cfgV[ks] = hv.value; vistaVenta(); S.cfgV[ks] = o0; guardar(ks, hv.value); return; }
          var b = e.target.closest("[data-paso]");
          if (b) {
            var k = b.dataset.paso, p = CFG_PASO[k], i = $("cf_" + k), n = Number(String(i.value).replace(",", ".")) || 0;
            n = Math.min(p[2], Math.max(p[1], Math.round((n + p[0] * Number(b.dataset.d)) * 100) / 100)); i.value = String(n);
            var o = S.cfgV[k]; S.cfgV[k] = i.value; ejemplos(); turnos(); S.cfgV[k] = o;
            clearTimeout(tiempos[k]); tiempos[k] = setTimeout(function () { guardar(k, i.value); }, 700); return;
          }
          var pe = e.target.closest("[data-pedit]");
          if (pe) { var el = document.querySelector('[data-pk="' + pe.dataset.pedit + '"]'); el.classList.add("editando"); pintarPrueba(pe.dataset.pedit); var ii = el.querySelector("input"); if (ii) { ii.focus(); ii.select(); } return; }
          var pl = e.target.closest("[data-plisto]");
          if (pl) { var k2 = pl.dataset.plisto, el2 = document.querySelector('[data-pk="' + k2 + '"]'), i2 = el2.querySelector("input"); clearTimeout(tiempos[k2]); var v2 = i2.value.trim();
            if (valido(k2, v2)) { guardar(k2, v2); return; } el2.classList.remove("editando"); if (v2 !== (S.cfgV[k2] || "")) guardar(k2, v2); else pintarPrueba(k2); return; }
          var ab = e.target.closest(".cfg-abrir.cfg-off"); if (ab) { e.preventDefault(); aviso(ab.dataset.abrir === "whatsapp" ? "Primero escribe tu WhatsApp." : "Primero pega un enlace que empiece con https://", "error"); return; }
          var ira = e.target.closest("[data-ira]");
          if (ira) {
            var k3 = ira.dataset.ira === "_redes" ? "facebook" : ira.dataset.ira, d3 = document.querySelector('.cfg-grupo[data-g="' + grupoDe[k3] + '"]'); if (!d3) return;
            d3.open = true; S.cfgAbiertos[d3.dataset.g] = true;
            if (k3.indexOf("ejemplo_") === 0) { var el3 = document.querySelector('[data-pk="' + k3 + '"]'); el3.classList.add("editando"); pintarPrueba(k3); }
            var i3 = $("cf_" + k3); setTimeout(function () { (i3 || d3).scrollIntoView({ behavior: "smooth", block: "center" }); if (i3) i3.focus({ preventScroll: true }); }, 60);
          }
        });
        var db = $("cfgDesbloq");
        if (db) db.onclick = function () { if (!pedirOk(db, { titulo: "Cambiar dirección", ok: "Sí, cambiarla", texto: "Esta dirección ya está bien puesta.\n¿Seguro que quieres cambiarla? (solo si soporte te lo pidió)" })) return; var i = $("cf_url_instalador_medico"); i.readOnly = false; i.classList.remove("cfg-bloq"); i.focus(); db.remove(); };
        grupos.forEach(function (x) { x.k.forEach(function (k) { if (k.indexOf("ejemplo_") === 0) pintarPrueba(k); }); });
        CFG_URL.concat(["whatsapp"]).forEach(pintarAbrir);
        turnos(); calendario(); ejemplos(); progreso();
        if (!Object.keys(S.cfgAbiertos).length) { var pri = document.querySelector(".cfg-grupo.cfg-grupo-falta") || document.querySelector(".cfg-grupo"); if (pri) pri.open = true; }
      }).catch(falla);
    },
    usuarios: function () {
      leer("usuarios").then(function (r) {
        $("sec").innerHTML = lista(r.datos || [], function (u) {
          return '<div class="item"><div class="cab"><div><h3>' + esc(u.nombre) + '</h3><div class="meta">Usuario ' + esc(u.usuario) + " · " + esc(u.rol) + "</div></div>" + chipEstado(u.activo === "no" ? "Inactivo" : "Activo") + '</div><div class="fila-btn"><button class="btn btn-gris btn-peq" data-clave="' + esc(u.usuario) + '">Cambiar clave</button><button class="btn btn-gris btn-peq" data-act="' + esc(u.usuario) + '" data-v="' + (u.activo === "no" ? "sí" : "no") + '">' + (u.activo === "no" ? "Activar" : "Desactivar") + "</button></div></div>";
        }, "") + '<div class="item"><h3>Nuevo usuario</h3><div class="rejilla-campos" style="margin-top:10px"><div class="campo"><label>Nombre</label><input id="nuNombre"></div><div class="campo"><label>Usuario</label><input id="nuUsuario" autocapitalize="none"></div><div class="campo"><label>Clave (mín. 8)</label><input id="nuClave" type="password" autocomplete="new-password"></div><div class="campo"><label>Rol</label><select id="nuRol"><option>Ventas</option><option>Administrador</option></select></div></div><div class="fila-btn"><button class="btn btn-oro btn-peq" id="gUsu">Crear usuario</button></div></div>';
        var ok = function (x) { aviso(x.ok ? "Listo." : x.mensaje, x.ok ? "" : "error"); if (x.ok) ir("usuarios"); };
        $("gUsu").onclick = function () { api("guardarUsuario", { nombre: $("nuNombre").value, usuario: $("nuUsuario").value, clave: $("nuClave").value, rol: $("nuRol").value }).then(ok).catch(falla); };
        document.querySelectorAll("[data-clave]").forEach(function (b) { b.onclick = function () { var c = prompt("Nueva clave para " + b.dataset.clave + " (mínimo 8 caracteres):"); if (c) api("guardarUsuario", { usuario: b.dataset.clave, clave: c }).then(ok).catch(falla); }; });
        document.querySelectorAll("[data-act]").forEach(function (b) { b.onclick = function () { api("guardarUsuario", { usuario: b.dataset.act, activo: b.dataset.v }).then(ok).catch(falla); }; });
      }).catch(falla);
    },
    /* 1.10.37 · ⚙️ Contrato y avisos: los 3 interruptores a la vista, con dos botones Sí / No (sin escribir nada) */
    interruptores: function () {
      leer("config").then(function (r) {
        if (S.sec !== "interruptores") return;
        var C = {}; (r.datos || []).forEach(function (c) { C[c.clave] = String(c.valor == null ? "" : c.valor); });
        if (!("aceptacion_activa" in C)) { $("sec").innerHTML = '<div class="item"><p class="meta">Esto necesita el script 1.11.0 en Apps Script. Si ya lo pegaste, entra una vez a «Configuración» y vuelve.</p></div>'; return; }
        var ON = function (k) { return String(C[k] || "").trim().toLowerCase().replace("í", "i") === "si"; };
        var T = [
          ["aceptacion_activa", "📜", "Aceptación del contrato", "Si está en SÍ, el cliente tiene que marcar «Acepto» antes de pagar. Queda guardada la prueba y le llega una copia por correo."],
          ["renovacion_activa", "🔔", "Avisos de renovación", "Si está en SÍ, cada día a las 8 se avisa por correo a los clientes cuya licencia está por vencer o venció. Antes de encenderlo, mira a quién avisaría con «🔔 Renovaciones» en Licencias."],
          ["limites_activos", "🎴", "Límites de cambios en tarjetas", "Si está en SÍ, cada tarjeta Premium Elite tiene un máximo de imágenes, logos y textos que puede cambiar al mes."]
        ];
        if ("venta_eeuu" in C) T.push(["venta_eeuu", "🇺🇸", "Ventas a Estados Unidos", "Si está en SÍ, en la compra aparece el país: Ecuador o Estados Unidos. Desde EE. UU. se pide estado y pasaporte (no licencia de conducir). Los sistemas médicos siguen solo para Ecuador."]); // 1.10.44
        $("sec").innerHTML = '<div class="item"><h3>⚙️ Contrato y avisos</h3><p class="meta">' + (T.length === 4 ? "Cuatro" : "Tres") + ' interruptores. Toca <b>Sí</b> para encender o <b>No</b> para apagar. Se guarda al instante.</p></div>' +
          T.map(function (t) {
            var on = ON(t[0]);
            return '<div class="item" data-int="' + t[0] + '"><h3>' + t[1] + " " + t[2] + ' <span class="meta">· ' + (on ? "ENCENDIDO" : "apagado") + '</span></h3><p class="meta">' + t[3] + '</p>' +
              '<div class="cfg-sino" role="group"><button type="button" class="' + (on ? "si" : "") + '" data-int-v="sí" aria-pressed="' + on + '">✔ Sí</button><button type="button" class="' + (on ? "" : "si") + '" data-int-v="no" aria-pressed="' + !on + '">✖ No</button></div></div>';
          }).join("") + '<div class="item"><p class="meta">Los textos legales y los días de aviso se ven en «Configuración › 📜 Contratos, renovaciones y límites». Quién aceptó qué, en «📜 Aceptaciones».</p></div>' +
          ("correo_envio" in C ? '<div id="cajaCorreo"><div class="item"><p class="meta">Cargando ✉️ Correos…</p></div></div><div id="cajaCarpeta"></div>' : "");
        if ("correo_envio" in C) { pintarCorreos(); pintarCarpeta(); } // 1.10.45
        document.querySelectorAll("[data-int-v]").forEach(function (b) {
          b.onclick = function () {
            var caja = b.closest("[data-int]"), k = caja.dataset.int, v = b.dataset.intV;
            if (b.classList.contains("si")) return;
            caja.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
            api("guardarConfig", { datos: (function () { var o = {}; o[k] = v; return o; })() }).then(function (x) {
              if (x && x.ok !== false) { CACHE = {}; aviso("✓ " + (v === "sí" ? "Encendido" : "Apagado")); ir("interruptores"); }
              else { caja.querySelectorAll("button").forEach(function (y) { y.disabled = false; }); aviso((x && x.mensaje) || "No se pudo guardar.", "error"); }
            }).catch(function () { caja.querySelectorAll("button").forEach(function (y) { y.disabled = false; }); falla(); });
          };
        });
      }).catch(falla);
    },
    /* 1.10.36 · 📜 Aceptaciones: la prueba de quién aceptó qué versión (solo lectura; viene de la hoja «Aceptaciones») */
    aceptaciones: function () {
      leer("aceptaciones").then(function (r) {
        if (!r || r.ok === false) { $("sec").innerHTML = '<div class="item"><p class="meta">Esta pantalla necesita el script 1.11.0 en Apps Script.</p></div>'; return; }
        var D = r.datos || [], h12 = function (x) { return x ? esc(String(x).slice(0, 12)) + "…" : "—"; };
        function pintar(q) {
          q = String(q || "").toLowerCase().trim();
          var V = D.filter(function (a) { return !q || [a.codigo, a.nombre, a.identificacion, a.correo, a.celular].join(" ").toLowerCase().indexOf(q) >= 0; });
          $("lstAcep").innerHTML = V.length ? V.map(function (a) {
            return '<div class="item"><h3>' + esc(a.nombre || "—") + ' <span class="meta">· ' + esc(a.identificacion || "") + '</span></h3>' +
              '<p class="meta">Compra <b>' + esc(a.codigo) + '</b> · ' + esc(a.fecha) + '</p>' +
              '<p class="meta">📧 ' + esc(a.correo || "—") + ' · 📱 ' + esc(a.celular || "—") + ' · ' + esc(a.ciudad || "") + (a.pais ? ", " + esc(a.pais) : "") + '</p>' +
              '<p class="meta">📜 Contrato <b>' + esc(a.contrato_version) + '</b> (huella ' + h12(a.contrato_hash) + ') · Privacidad <b>' + esc(a.privacidad_version) + '</b> (' + h12(a.privacidad_hash) + ')' + (a.anexo_version ? ' · Anexo <b>' + esc(a.anexo_version) + '</b> (' + h12(a.anexo_hash) + ')' : "") + '</p>' +
              '<p class="meta">✓ Casillas: ' + esc(a.casillas || "—") + (a.navegador ? " · " + esc(String(a.navegador).slice(0, 60)) : "") + "</p></div>";
          }).join("") : '<div class="item"><p class="meta">' + (D.length ? "No hay coincidencias." : "Todavía no hay aceptaciones. Aparecen aquí cuando enciendas «aceptacion_activa» y alguien compre.") + "</p></div>";
        }
        $("sec").innerHTML = '<div class="item"><h3>📜 Aceptaciones de contrato</h3><p class="meta" style="margin:2px 0 10px">Prueba de quién aceptó qué versión y cuándo. Solo lectura (' + D.length + '). La hoja «Aceptaciones» de tu Google Sheet es el respaldo.</p><div class="campo"><label for="qAcep">Buscar por nombre, cédula, correo o código</label><input id="qAcep" placeholder="Buscar…"></div></div><div id="lstAcep"></div>';
        $("qAcep").oninput = function () { pintar(this.value); }; pintar("");
      }).catch(function () { $("sec").innerHTML = '<div class="item"><p class="meta">No se pudo cargar. Si el script de Apps Script es anterior al 1.11.0, esta pantalla necesita actualizarlo. Si no, revisa tu conexión.</p></div>'; });
    },
    bitacora: function () {
      leer("bitacora").then(function (r) {
        $("sec").innerHTML = '<div class="desliza"><table class="tabla"><thead><tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Detalle</th></tr></thead><tbody>' +
          (r.datos || []).map(function (b) { return "<tr><td>" + esc(b.fecha) + "</td><td>" + esc(b.usuario) + "</td><td>" + esc(b.accion) + "</td><td>" + esc(b.detalle) + "</td></tr>"; }).join("") + "</tbody></table></div>";
      }).catch(falla);
    }
  };
  /* 1.10.45 · ✉️ Correos (script 1.18.0): por dónde salen los correos al cliente, remitente, clave de Resend (escondida), copia oculta y prueba */
  function guardarCfg(o, txt) {
    return api("guardarConfig", { datos: o }).then(function (x) {
      if (x && x.ok !== false) { CACHE = {}; aviso(txt || "✓ Guardado"); ir("interruptores"); } else aviso((x && x.mensaje) || "No se pudo guardar.", "error");
    }).catch(falla);
  }
  function pintarCorreos() {
    var caja = $("cajaCorreo"); if (!caja) return;
    api("estadoCorreo").then(function (E) {
      if (!$("cajaCorreo") || S.sec !== "interruptores") return;
      if (!E || !E.ok) { caja.innerHTML = '<div class="item"><p class="meta">✉️ Correos: no se pudo leer. ¿Pegaste el script 1.18.0?</p></div>'; return; }
      var rs = E.envio === "resend";
      caja.innerHTML = '<div class="item"><h3>✉️ Correos a tus clientes <span class="meta">· salen por ' + (rs ? (E.clave ? "Resend (" + esc(E.remitente) + ")" : "Hotmail: falta la clave de Resend") : "Hotmail (como antes)") + '</span></h3>' +
        '<p class="meta">Con <b>Resend</b> salen desde tu dominio y ya no aparecen como «no verificado». Si Resend falla o se llena el límite del día (100), salen solos por Hotmail. Los avisos para ti llegan igual que siempre.</p>' +
        '<p class="meta" style="margin-top:8px"><b>Enviar correos por</b></p><div class="cfg-sino" role="group"><button type="button" class="' + (rs ? "si" : "") + '" data-env="resend" aria-pressed="' + rs + '">Resend</button><button type="button" class="' + (rs ? "" : "si") + '" data-env="hotmail" aria-pressed="' + !rs + '">Hotmail</button></div>' +
        '<div class="campo" style="margin-top:12px"><label for="corRem">Correo remitente (lo ve el cliente y ahí responde)</label><input id="corRem" type="email" autocomplete="off" value="' + esc(E.remitente) + '"></div><button type="button" class="btn btn-borde btn-peq" id="corRemOk">Guardar remitente</button>' +
        '<div class="campo" style="margin-top:14px"><label for="corKey">Clave API de Resend ' + (E.clave ? '<b style="color:#57d896">· guardada ✔ (termina en …' + esc(E.fin) + ')</b>' : '<b style="color:#f0b35a">· falta</b>') + '</label><input id="corKey" type="password" autocomplete="new-password" spellcheck="false" placeholder="' + (E.clave ? "Pega otra solo si la cambiaste" : "re_…") + '"></div>' +
        '<p class="meta">Pégala solo aquí. Se guarda escondida en Google (no en la hoja) y no se vuelve a mostrar.</p><div class="fila-btn"><button type="button" class="btn btn-borde btn-peq" id="corKeyOk">Guardar clave</button>' + (E.clave ? '<button type="button" class="btn btn-gris btn-peq" id="corKeyNo">Quitar clave</button>' : "") + "</div></div>" +
        '<div class="item"><h3>🙈 Copia oculta al dueño <span class="meta">· ' + (E.copia ? "ENCENDIDO" : "apagado") + '</span></h3><p class="meta">Si está en SÍ, te llega una copia de cada correo que recibe un cliente. Cada copia gasta 1 correo del límite del día (con copia ≈ 25 ventas al día; sin copia ≈ 50).</p>' +
        '<div class="cfg-sino" role="group"><button type="button" class="' + (E.copia ? "si" : "") + '" data-copia="sí" aria-pressed="' + E.copia + '">✔ Sí</button><button type="button" class="' + (E.copia ? "" : "si") + '" data-copia="no" aria-pressed="' + !E.copia + '">✖ No</button></div></div>' +
        '<div class="item"><h3>🧪 Probar el correo</h3><p class="meta">Te manda un correo de prueba a <b>' + esc(E.correo_dueno || "— (escribe tu correo en Configuración)") + '</b>, igual al que recibe un cliente.</p><button type="button" class="btn btn-oro btn-peq" id="corProbar"' + (E.correo_dueno ? "" : " disabled") + '>✉️ Enviar correo de prueba</button><p class="nota" id="corAv" style="min-height:18px"></p></div>';
      caja.querySelectorAll("[data-env]").forEach(function (b) { b.onclick = function () { if (b.classList.contains("si")) return; var v = b.dataset.env; if (v === "resend" && !E.clave) aviso("Ojo: falta guardar la clave de Resend. Mientras tanto siguen saliendo por Hotmail.", "error"); guardarCfg({ correo_envio: v }, "✓ Correos por " + (v === "resend" ? "Resend" : "Hotmail")); }; });
      caja.querySelectorAll("[data-copia]").forEach(function (b) { b.onclick = function () { if (b.classList.contains("si")) return; guardarCfg({ correo_copia_dueno: b.dataset.copia }, b.dataset.copia === "sí" ? "✓ Copia oculta encendida" : "✓ Copia oculta apagada"); }; });
      $("corRemOk").onclick = function () { var m = $("corRem").value.trim().toLowerCase(); if (!/^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+$/.test(m)) return aviso("Escribe un correo válido (ej. contacto@iasyndigital.fyi).", "error"); guardarCfg({ correo_remitente: m }, "✓ Remitente guardado"); };
      $("corKeyOk").onclick = function () {
        var k = $("corKey").value.trim(); if (!/^re_[A-Za-z0-9_\-]{10,120}$/.test(k)) return aviso("La clave empieza con re_ . Cópiala entera desde Resend → API Keys.", "error");
        this.disabled = true; api("claveResend", { clave: k }).then(function (r) { $("corKey").value = ""; if (r && r.ok) { aviso("✓ Clave guardada"); ir("interruptores"); } else { $("corKeyOk").disabled = false; aviso((r && r.mensaje) || "No se pudo.", "error"); } }).catch(function () { $("corKeyOk").disabled = false; falla(); });
      };
      if ($("corKeyNo")) $("corKeyNo").onclick = function () { if (!confirm("¿Quitar la clave de Resend? Los correos saldrán por Hotmail.")) return; api("claveResend", { clave: "" }).then(function (r) { if (r && r.ok) { aviso("✓ Clave quitada"); ir("interruptores"); } else aviso((r && r.mensaje) || "No se pudo.", "error"); }).catch(falla); };
      $("corProbar").onclick = function () {
        var b = this, av = $("corAv"); b.disabled = true; b.textContent = "Enviando…"; av.textContent = "";
        api("probarCorreo").then(function (r) { b.disabled = false; b.textContent = "✉️ Enviar correo de prueba"; av.textContent = r && r.ok ? "✅ Enviado por " + (r.ruta === "resend" ? "Resend" : "Hotmail") + " a " + r.correo + ". Revisa tu bandeja (y Spam)." : (r && r.mensaje) || "No se pudo."; })
          .catch(function () { b.disabled = false; b.textContent = "✉️ Enviar correo de prueba"; av.textContent = "Sin conexión. Inténtalo otra vez."; });
      };
    }).catch(function () { if ($("cajaCorreo")) $("cajaCorreo").innerHTML = '<div class="item"><p class="meta">✉️ Correos: sin conexión por ahora.</p></div>'; });
  }
  /* 1.10.45 · 📁 Carpeta de expedientes (solo lectura): dónde está y si es privada */
  function pintarCarpeta() {
    var caja = $("cajaCarpeta"); if (!caja) return;
    api("carpetaExpedientes").then(function (c) {
      if (!$("cajaCarpeta") || S.sec !== "interruptores" || !c || !c.ok) return;
      var url = /^https:\/\/drive\.google\.com\//.test(c.url || "") ? c.url : "";
      caja.innerHTML = '<div class="item"><h3>📁 Carpeta de expedientes</h3>' + (!c.existe ? '<p class="meta">Todavía no existe. Se crea sola, privada, con la primera compra que tenga aceptación.</p>' :
        '<p class="meta">«' + esc(c.nombre) + '» · ' + (c.privada ? '<b style="color:#57d896">privada ✔</b>' : '<b style="color:#f0b35a">⚠️ no es privada' + (c.compartida_en ? ": está dentro de «" + esc(c.compartida_en) + "», que está compartida" : "") + "</b>") + (c.mi_unidad ? " · en Mi unidad" : "") + "</p>" +
        (c.privada ? "" : '<p class="meta">Muévela a <b>Mi unidad</b> desde Google Drive (no la borres). Después toca «🔁 Rehacer expediente» en la venta que lo necesite.</p>') +
        '<p class="meta">Ahí se guardan los expedientes y las facturas enviadas.</p>' + (url ? '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + esc(url) + '">📁 Abrir carpeta</a>' : "")) + "</div>";
    }).catch(function () {});
  }
  /* 1.10.45 · «📎 Enviar factura» (script 1.18.0): el dueño elige el PDF (y el XML) del Facturador SRI; el cliente lo recibe por correo y queda copia en la carpeta de la venta */
  function leerB64(f) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1] || ""); }; r.onerror = no; r.readAsDataURL(f); }); }
  function dlgFactura(x) {
    var v = document.createElement("div"); v.className = "dlg-avisar";
    v.innerHTML = '<div class="dlg-caja"><h3>📎 ' + (x.factura_enviada ? "Reenviar" : "Enviar") + ' factura</h3><p class="nota">Factura <b>' + esc(x.factura_sri) + "</b> · venta <b>" + esc(x.codigo) + "</b><br>Le llega a <b>" + esc(x.correo) + "</b></p>" +
      (x.factura_enviada ? '<p class="nota" style="color:#f0b35a">Ya se envió el ' + esc(String(x.factura_enviada).split(" · ")[0]) + ". Si la mandas otra vez, le llega de nuevo.</p>" : "") +
      '<div class="campo"><label for="facPdf">PDF de la factura · obligatorio</label><input id="facPdf" type="file" accept="application/pdf,.pdf"></div>' +
      '<div class="campo"><label for="facXml">XML de la factura · obligatorio</label><input id="facXml" type="file" accept=".xml,text/xml,application/xml"></div>' +
      '<p class="nota">Los dos te los da el Facturador SRI al emitir la factura. Revisamos que el XML sea de esta venta: número, cédula/RUC y total.</p><p class="nota" id="facAv" style="min-height:18px"></p>' +
      '<div class="fila-btn" style="margin-top:8px"><button class="btn btn-verde" type="button" id="facOk">📎 Enviar al cliente</button><button class="btn btn-gris" type="button" id="facNo">Cerrar</button></div></div>';
    document.body.appendChild(v);
    var av = v.querySelector("#facAv"), ok = v.querySelector("#facOk"), listo = function () { ok.disabled = false; ok.textContent = "📎 Enviar al cliente"; };
    v.addEventListener("click", function (e) { if (e.target === v || e.target.id === "facNo") v.remove(); });
    v.addEventListener("change", function () { av.textContent = ""; });
    ok.addEventListener("click", function () {
      var fp = v.querySelector("#facPdf").files[0], fx = v.querySelector("#facXml").files[0];
      if (!fp) { av.textContent = "Elige el PDF de la factura."; return; }
      if (!/\.pdf$/i.test(fp.name) && fp.type !== "application/pdf") { av.textContent = "El primero tiene que ser un PDF."; return; }
      if (fp.size > 5 * 1024 * 1024) { av.textContent = "El PDF pesa más de 5 MB."; return; }
      if (!fx) { av.textContent = "Elige también el XML de la factura."; return; } // 1.10.46 #7
      if (!/\.xml$/i.test(fx.name) || fx.size > 2 * 1024 * 1024) { av.textContent = "El segundo tiene que ser el XML (máximo 2 MB)."; return; }
      ok.disabled = true; ok.textContent = "Enviando…"; av.textContent = "";
      Promise.all([leerB64(fp), fx ? leerB64(fx) : Promise.resolve("")]).then(function (b) {
        return api("enviarFactura", { codigo: x.codigo, pdf: { b64: b[0], nombre: fp.name }, xml: b[1] ? { b64: b[1], nombre: fx.name } : null });
      }).then(function (r) {
        if (!r || !r.ok) { listo(); av.textContent = (r && r.mensaje) || "No se pudo. ¿Pegaste el script 1.18.0?"; return; }
        CACHE = {}; v.remove(); aviso("Factura enviada ✅ (" + (r.ruta === "resend" ? "Resend" : "Hotmail") + ")"); ir(S.sec === "pagos" ? "pagos" : "ventas");
      }).catch(function () { listo(); av.textContent = "Sin conexión. Inténtalo otra vez."; });
    });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-fact]"); if (!b) return; var x = VV[b.dataset.fact]; if (x) dlgFactura(x); });
  /* 1.10.46 · «🧪 Marcar como prueba» (script 1.19.0): no borra nada; la venta deja de contar en los totales */
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-prueba]"); if (!b) return; b.disabled = true;
    api("marcarPrueba", { codigo: b.dataset.prueba, prueba: b.dataset.v === "sí" }).then(function (r) { if (!r || !r.ok) { b.disabled = false; return aviso((r && r.mensaje) || "Esto necesita el script 1.19.0.", "error"); } CACHE = {}; aviso(r.prueba ? "🧪 Marcada como prueba: ya no cuenta en los totales." : "Listo: vuelve a contar en los totales."); ir(S.sec); }).catch(function () { b.disabled = false; falla(); }); });
  /* 1.10.43 · «🧾 Datos para el SRI»: lo que se copia y pega en Facturador SRI → Emisión → Factura, en el mismo orden de esa pantalla.
     Solo copia datos de la venta; no emite nada. Después se anota el N.º de factura (script 1.16.0). */
  var SRI_COD = { "iasyn-medico": "IASYN-MEDICO", "aurosanax-erp": "IASYN-MEDICO", "mipedido": "MIPEDIDO", "agenda-de-citas": "AGENDA-DE-CITAS", "toque-urbano": "WEB DE BOUTIQUE",
    "pagina-odontologia": "WEB-ODONTOLOGIA", "pagina-clinica": "PAGINAS-WEB", "cotizacion": "PAGINAS-WEB", "tarjeta-digital": "TARJETA-DIGITAL", "tarjeta-servicio": "TARJETA-SERVICIO" };
  function codSRI(i) { var k = String(i.sistema_id || ""); return SRI_COD[k] || (/asistente/i.test(k + " " + (i.sistema || "")) ? "ASISTENTE-PERSONAL" : ""); }
  function dlgSRI(x) {
    var ext = !!x.pais && x.pais !== "Ecuador"; // 1.10.44: compra desde el exterior
    var its = itemsVenta(x), id = ext ? String(x.ruc || "").trim() : String(x.ruc || "").replace(/\D/g, ""), tipo = ext ? (x.tipo_documento === "Pasaporte" ? "Pasaporte" : "Identificación del exterior") : id.length === 10 ? "Cédula" : id.length === 13 ? "RUC" : "Pasaporte / ID exterior";
    var fila = function (et, val, nota, sinCopia) { return '<div class="sri-f"><div class="sri-t"><span>' + esc(et) + "</span><b>" + (val === "" || val == null ? '<i class="sri-vacio">— (déjalo vacío)</i>' : esc(val)) + "</b>" + (nota ? "<small>" + esc(nota) + "</small>" : "") + "</div>" + (val === "" || val == null || sinCopia ? "" : '<button type="button" class="btn btn-borde btn-peq" data-copiar="' + esc(val) + '">📋</button>') + "</div>"; };
    var h = '<h3>🧾 Datos para el SRI</h3><p class="nota">Venta <b>' + esc(x.codigo) + "</b>. En el SRI: <b>Emisión → Factura</b>. Arriba: Establecimiento <b>001</b>, Punto de emisión <b>001</b>. Copia de arriba hacia abajo.</p>";
    h += '<div class="sri-sec">ADQUIRENTE (el cliente)</div>' + fila("Identificación", id || x.ruc || "", "luego toca la lupa 🔍") + fila("Tipo identificación", tipo, "elígelo de la lista del SRI", true) + fila("Razón social", x.nombre) + fila("Dirección", (x.ciudad || "") + (ext ? ", " + x.pais : ""), "no tenemos la dirección exacta; la ciudad basta") + fila("Teléfono", String(x.celular || "")) + fila("Correo electrónico", x.correo || "", "ahí le llega la factura");
    h += '<div class="sri-sec">DETALLE</div>';
    its.forEach(function (i, n) { var c = codSRI(i), q = i.cantidad || 1, pu = Math.round(num(i.subtotal) / q * 100) / 100; h += '<div class="sri-item"><b>' + (its.length > 1 ? "Producto " + (n + 1) + " · " : "") + esc(i.sistema) + (i.opcion && i.opcion !== i.sistema ? " · " + esc(i.opcion) : "") + "</b>" +
      (c ? fila("Código principal", c, "búscalo con este código") : fila("Código principal", "— sin código", "no está en tu lista del SRI: elige el producto a mano", true)) + fila("Cantidad", String(q)) + fila("Precio unitario", pu.toFixed(2), "cambia el 1,00 por este valor · IVA 0 %") + "</div>"; });
    h += '<div class="sri-sec">FORMAS DE PAGO</div>' + fila("Forma de pago", "Otros con utilización del sistema financiero", "botón de ese nombre") + fila("Valor", num(x.total).toFixed(2));
    h += '<div class="sri-sec">CAMPOS ADICIONALES</div>' + fila("Nombre", "Compra", "«+ Añadir campo adicional»") + fila("Descripción", x.codigo);
    h += '<div class="sri-sec">DESPUÉS DE EMITIR</div><div class="campo"><label for="sriN">N.º de factura que te dio el SRI</label><input id="sriN" inputmode="numeric" autocomplete="off" placeholder="001-001-000000123" value="' + esc(x.factura_sri || "") + '"></div><p class="nota" id="sriAv" style="min-height:18px"></p>' +
      '<div class="fila-btn" style="margin-top:8px"><button class="btn btn-verde" type="button" id="sriOk">Guardar número</button><button class="btn btn-gris" type="button" id="sriNo">Cerrar</button></div>';
    var v = document.createElement("div"); v.className = "dlg-avisar"; v.innerHTML = '<div class="dlg-caja sri-caja">' + h + "</div>"; document.body.appendChild(v);
    var inp = v.querySelector("#sriN"), av = v.querySelector("#sriAv"), ok = v.querySelector("#sriOk");
    inp.addEventListener("input", function () { var d = inp.value.replace(/\D/g, "").slice(0, 15); inp.value = d.length > 6 ? d.slice(0, 3) + "-" + d.slice(3, 6) + (d.length > 6 ? "-" + d.slice(6) : "") : d.length > 3 ? d.slice(0, 3) + "-" + d.slice(3) : d; av.textContent = ""; });
    v.addEventListener("click", function (e) { if (e.target === v || e.target.id === "sriNo") v.remove(); });
    ok.addEventListener("click", function () {
      var n = inp.value.trim(); if (n && !/^\d{3}-\d{3}-\d{9}$/.test(n)) { av.textContent = "Debe verse así: 001-001-000000123."; return; }
      ok.disabled = true; ok.textContent = "Guardando…";
      api("facturaSri", { codigo: x.codigo, numero: n }).then(function (r) {
        if (!r || !r.ok) { ok.disabled = false; ok.textContent = "Guardar número"; av.textContent = (r && r.mensaje) || "No se pudo guardar. ¿Pegaste el script 1.16.0?"; return; }
        CACHE = {}; v.remove(); aviso(n ? "Factura anotada ✅" : "Número quitado"); ir(S.sec === "pagos" ? "pagos" : "ventas");
      }).catch(function () { ok.disabled = false; ok.textContent = "Guardar número"; av.textContent = "Sin conexión. Inténtalo otra vez."; });
    });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-sri]"); if (!b) return; var x = VV[b.dataset.sri]; if (x) dlgSRI(x); });
  /* 1.10.39 · «🔁 Rehacer expediente» (script 1.14.1): completa el expediente legal en Drive y muestra el botón 📁 */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-rehacer]"); if (!b) return;
    b.disabled = true; b.textContent = "Armando expediente…";
    api("expedienteLegal", { codigo: b.dataset.rehacer }).then(function (x) {
      if (!x || !x.ok) { b.disabled = false; b.textContent = "🔁 Rehacer expediente"; return aviso((x && x.mensaje) || "No se pudo.", "error"); }
      CACHE = {}; aviso("Expediente listo ✅"); ir("ventas");
    }).catch(function () { b.disabled = false; b.textContent = "🔁 Rehacer expediente"; falla(); });
  });
  /* 1.10.29 · acciones de «📝 Cotizaciones» */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".item.cot [data-a]"); if (!b) return;
    var it = b.closest(".item.cot"), cod = it.dataset.cod, v = function (f) { var x = it.querySelector('[data-f="' + f + '"]'); return x ? x.value : ""; }, a = b.dataset.a;
    var otra = function (m, t) { b.disabled = false; aviso(m, t); };
    if (a === "copiar") { var u = b.dataset.u; try { navigator.clipboard.writeText(u).then(function () { aviso("✓ Enlace copiado"); }, function () { prompt("Copia el enlace:", u); }); } catch (x) { prompt("Copia el enlace:", u); } return; }
    b.disabled = true;
    if (a === "fijar" && [].some.call(it.querySelectorAll('input[data-f="pp"], input[data-f="pd"]'), function (i) { return isNaN(pintaNum(i)); })) return otra("El precio no está claro: escríbelo sin puntos, por ejemplo 1000 o 350.50.", "error"); // 1.10.46 #15
    if (a === "fijar") api("cotFijar", { codigo: cod, precio_pagina: v("pp"), precio_dominio: v("pd"), nota: v("nt") }).then(function (r) { if (r && r.ok) { aviso("✓ Precio guardado: $" + r.total); CACHE = {}; ir("cotizaciones"); } else otra((r && r.mensaje) || "No se pudo guardar.", "error"); }).catch(function () { otra("Sin conexión.", "error"); });
    else if (a === "enviar") api("cotEnviar", { codigo: cod }).then(function (r) { if (r && r.ok) { aviso(r.enviado ? "✓ Cotización enviada por correo" : "El correo no salió: usa WhatsApp o copia el enlace.", r.enviado ? "" : "error"); CACHE = {}; ir("cotizaciones"); } else otra((r && r.mensaje) || "No se pudo enviar.", "error"); }).catch(function () { otra("Sin conexión.", "error"); });
    else if (a === "cerrar") { b.disabled = false; preguntar({ titulo: "Cerrar cotización", ok: "Cerrar", peligro: true, texto: "El cliente ya no podrá pagarla." }).then(function (q) { if (!q) return; b.disabled = true; api("cotCerrar", { codigo: cod }).then(function (r) { if (r && r.ok) { aviso("Cotización cerrada"); CACHE = {}; ir("cotizaciones"); } else otra((r && r.mensaje) || "No se pudo cerrar.", "error"); }).catch(function () { otra("Sin conexión.", "error"); }); }); }
  });
  document.addEventListener("change", function (e) {
    var s = e.target; if (!s.matches || !s.matches('.item.cot select[data-f="de"]')) return;
    api("cotDominio", { codigo: s.closest(".item.cot").dataset.cod, estado: s.value }).then(function (r) { if (r && r.ok) { aviso("✓ Dominio: " + s.value); CACHE = {}; } else aviso((r && r.mensaje) || "No se pudo guardar.", "error"); }).catch(function () { aviso("Sin conexión.", "error"); });
  });
  function marcarCot(n) { var e = $("numCot"); if (!e) return; e.textContent = n; e.classList.toggle("oculto", !n); } /* 1.10.13 */
  function marcarTar(n) { var e = $("numTar"); if (!e) return; e.textContent = n; e.classList.toggle("oculto", !n); }
  /* ----- Avisos de voz: cada 30 s revisa si llegó una compra nueva ----- */
  var V = { ult: null, voz: true, t: 0 };
  try { V.voz = localStorage.getItem("iasyn_voz") !== "no"; } catch (e) {}
  function campana() {
    try { var C = new (window.AudioContext || window.webkitAudioContext)(), o = C.createOscillator(), g = C.createGain(); o.connect(g); g.connect(C.destination);
      o.frequency.value = 880; g.gain.setValueAtTime(0.0001, C.currentTime); g.gain.exponentialRampToValueAtTime(0.3, C.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, C.currentTime + 0.6);
      o.start(); o.stop(C.currentTime + 0.65); } catch (e) {}
  }
  /* 1.10.29 · voz que no falla «a veces»: espera a que el navegador cargue sus voces, elige una voz en español (la mejor que haya),
     deja una pausa después de cancelar, guarda la frase para que el navegador no la borre a medias y se «desbloquea» con el primer toque.
     Si no hay voz en español o el navegador la bloquea, lo dice (y suena la campana) en vez de quedarse callado. */
  var VZ = { lista: [], lista_ok: false, desbloq: false, utt: null };
  function cargarVoces() { try { VZ.lista = (window.speechSynthesis && speechSynthesis.getVoices()) || []; VZ.lista_ok = VZ.lista.length > 0; } catch (e) {} }
  function mejorVoz() {
    var es = VZ.lista.filter(function (v) { return /^es([-_]|$)/i.test(v.lang || ""); }); if (!es.length) return null;
    var pref = ["es-ec", "es-mx", "es-us", "es-419", "es-co", "es-ar", "es-es"], pts = function (v) { var l = String(v.lang || "").toLowerCase().replace("_", "-"), i = pref.indexOf(l), p = i < 0 ? 0 : 10 - i; if (/natural|neural|google|online/i.test(v.name)) p += 20; if (v.localService === false) p += 2; return p; };
    var sel = ""; try { sel = localStorage.getItem("iasyn_voz_nombre") || ""; } catch (e) {}
    var guardada = es.filter(function (v) { return v.name === sel; })[0]; if (guardada) return guardada;
    return es.sort(function (a, b) { return pts(b) - pts(a); })[0];
  }
  if (window.speechSynthesis) { cargarVoces(); try { speechSynthesis.addEventListener("voiceschanged", cargarVoces); } catch (e) { speechSynthesis.onvoiceschanged = cargarVoces; } }
  function desbloquearVoz() {
    if (VZ.desbloq || !window.speechSynthesis) return; VZ.desbloq = true;
    try { var u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
  }
  ["click", "touchstart", "keydown"].forEach(function (ev) { document.addEventListener(ev, desbloquearVoz, { once: true, passive: true }); });
  function hablar(t, aviso_falla) {
    if (!window.speechSynthesis) { if (aviso_falla) aviso("Este navegador no tiene voz. Usa Chrome o Edge.", "error"); return false; }
    if (!VZ.lista_ok) cargarVoces();
    var intento = function (n) {
      try {
        var v = mejorVoz(), u = new SpeechSynthesisUtterance(t), empezo = false; u.lang = v ? v.lang : "es-EC"; if (v) u.voice = v; u.rate = 1; u.volume = 1; VZ.utt = u; u.onstart = function () { empezo = true; };
        if (!v && VZ.lista_ok && aviso_falla && n === 0) aviso("Tu computadora no tiene una voz en español instalada. Se instala en Configuración de Windows › Hora e idioma › Voz.", "error");
        u.onerror = function (ev) { if (aviso_falla || (ev && ev.error && ev.error !== "interrupted" && ev.error !== "canceled")) { campana(); if (aviso_falla) aviso("El navegador no dejó sonar la voz (" + (ev && ev.error || "error") + "). Toca la pantalla y prueba otra vez.", "error"); } };
        speechSynthesis.cancel(); try { speechSynthesis.resume(); } catch (e) {}
        setTimeout(function () { try { speechSynthesis.speak(u); } catch (e) {} }, 150);
        /* si en 2 s no empezó a hablar, un segundo intento (la voz de Windows a veces tarda en despertar) */
        setTimeout(function () { if (empezo) return; if (n < 1 && !speechSynthesis.speaking && !speechSynthesis.pending) intento(n + 1); else if (n >= 1 && !speechSynthesis.speaking && aviso_falla) { campana(); aviso(v ? "La voz no respondió. Cierra otras pestañas con sonido y prueba otra vez." : "Tu computadora no tiene una voz en español instalada. Se instala en Configuración de Windows › Hora e idioma › Voz.", "error"); } }, 2000);
      } catch (e) { if (aviso_falla) aviso("No se pudo activar la voz.", "error"); }
    };
    if (!V.voz && !aviso_falla) return false;
    intento(0); return true;
  }
  function pintarVoz() { var b = $("btnVoz"); if (b) { b.textContent = V.voz ? "🔊" : "🔇"; b.title = V.voz ? "Avisos de voz activados" : "Avisos de voz apagados"; } }
  function vigilar() {
    if (!$("btnVoz") && $("btnRecargar")) {
      var b = document.createElement("button"); b.id = "btnVoz"; b.className = $("btnRecargar").className; b.type = "button";
      b.onclick = function () { V.voz = !V.voz; try { localStorage.setItem("iasyn_voz", V.voz ? "si" : "no"); } catch (e) {} pintarVoz(); if (V.voz) hablar("Avisos de voz activados", true); };
      $("btnRecargar").parentNode.insertBefore(b, $("btnRecargar")); pintarVoz();
      var bp = document.createElement("button"); bp.id = "btnProbarVoz"; bp.className = b.className; bp.type = "button"; bp.textContent = "🗣️"; bp.title = "Probar la voz de los avisos";
      bp.onclick = function () { hablar("Prueba de voz. Nueva compra: IASYN Médico, de Clínica Sol, mil dólares.", true); };
      b.parentNode.insertBefore(bp, $("btnRecargar"));
    }
    clearInterval(V.t);
    var revisar = function () {
      if (!S.token) return;
      api("resumen").then(function (r) {
        if (!r || !r.ok) return; var d = r.datos || {}; if (d.version) S.verScript = d.version;
        marcarPagos(Number(d.por_confirmar || 0) + Number(d.saldos_revision || 0)); marcarTar(d.tarjetas_pendientes);
        var cn = Number(d.cotizaciones_nuevas || 0); marcarCot(cn);
        if (V.cot == null && cn > 0) aviso("🔔 Tienes " + cn + (cn === 1 ? " cotización nueva" : " cotizaciones nuevas") + " por responder"); /* 1.10.13 */
        if (V.cot != null && cn > V.cot) { var ct = "Nueva solicitud de cotización de página web."; campana(); setTimeout(function () { hablar(ct); }, 700); aviso("🔔 " + ct); if (S.sec === "cotizaciones") { CACHE = {}; ir("cotizaciones"); } }
        V.cot = cn;
        if (V.ult !== null && d.por_confirmar > V.ult && d.ultima) {
          var u = d.ultima, txt = "Nueva compra: " + u.sistema + " " + u.opcion + ", de " + (u.negocio || u.nombre) + ", " + Math.round(Number(String(u.total).replace(/[^0-9.]/g, "")) || 0) + " dólares.";
          campana(); setTimeout(function () { hablar(txt); }, 700); aviso("🔔 " + txt);
          try { if (window.Notification && Notification.permission === "granted") new Notification("IASYN Pro", { body: txt, icon: "iconos/icono-192.png" }); } catch (e) {}
          if (S.sec === "pagos" || S.sec === "resumen" || S.sec === "tarjetas") { CACHE = {}; ir(S.sec); }
        }
        V.ult = d.por_confirmar;
      }).catch(function () {});
    };
    revisar(); V.t = setInterval(revisar, 30000);
    try { if (window.Notification && Notification.permission === "default") Notification.requestPermission(); } catch (e) {}
  }
  function marcarPagos(n) { var e = $("numPagos"); if (!e) return; e.textContent = n; e.classList.toggle("oculto", !n); }
  /* 1.5.0 · Ventas como los pedidos de MiPedido: columnas por estado, verificar pago, avanzar y avisar al cliente */
  var COLS_VENTA = [["pend", "⏳ Revisar pago"], ["pagada", "✅ Pago verificado"], ["prep", "⚙️ En proceso"], ["entregada", "📦 Entregado"], ["cerrada", "❌ Rechazadas / anuladas"]];
  /* 1.9.0 · pasos según el producto (js/datos.js) */
  var PASOS = window.IASYN_PASOS;
  function tipoV(x) { return PASOS.tipoDe(itemsVenta(x)); }
  /* Antirregresivo: si el script todavía es anterior a 1.9.0, se usan sus pasos («En preparación» → «Entregado») con los nombres nuevos */
  function viejo() { var v = String(S.verScript || "9").split(".").map(Number); return v[0] < 1 || (v[0] === 1 && (v[1] || 0) < 9); }
  function pasoV(x) { return x.avance === "Entregado" ? "Entregado" : !x.avance || x.avance === "Pago verificado" ? "Pago verificado" : PASOS.real(tipoV(x), x.avance); }
  function num(v) { return Number(String(v == null ? "" : v).replace(/[^0-9.]/g, "")) || 0; }
  function colDe(x) {
    if (x.estado === "Por confirmar") return "pend";
    if (x.estado === "Rechazada" || x.estado === "Anulada") return "cerrada";
    if (x.avance === "Entregado") return "entregada";
    if (x.avance && x.avance !== "Pago verificado") return "prep"; // 1.9.0: cualquier paso del medio (Instalando, Capacitación, Diseñando…)
    return "pagada";
  }
  function itemsVenta(x) {
    var L = []; try { L = JSON.parse(x.items || "[]"); } catch (e) { L = []; }
    return Array.isArray(L) && L.length ? L : [{ sistema: x.sistema, opcion: x.opcion, duracion: x.duracion, cantidad: 1, subtotal: x.total }];
  }
  function tarjetaVenta(x) {
    var pend = x.estado === "Por confirmar", col = colDe(x), nota = String(x.nota || ""), pa = /Pagó a: ([^.]+)/.exec(nota), porWa = /Comprobante por WhatsApp/.test(nota);
    var notaLimpia = nota.replace(/📲 Comprobante por WhatsApp\.\s*/, "").replace(/Pagó a: [^.]+\.\s*/, "").trim();
    var its = itemsVenta(x), tarj = its.filter(function (i) { return i.tarjeta_id; });
    var btns = "";
    /* 1.10.38 · expediente legal en Drive (solo administrador; script 1.14.0) */
    var expd = x.expediente_url ? '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + esc(x.expediente_url) + '">📁 Expediente</a>' : (x.expediente_estado === "REVISAR" ? '<button class="btn btn-borde btn-peq" data-rehacer="' + esc(x.codigo) + '">🔁 Rehacer expediente</button>' : "");
    if (pend) btns = '<button class="btn btn-verde btn-peq" data-conf="' + esc(x.codigo) + '">🏦 Verificar pago</button>' +
      '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + wa(x.celular, "Hola " + x.nombre + " 👋 Recibimos tu compra " + x.codigo + " por " + dinero(x.total) + ". ¿Nos envías la foto del comprobante por aquí para confirmarla más rápido? 🙏\n\n📦 Sigue tu compra: " + SEG + encodeURIComponent(x.codigo)) + '">Pedir comprobante</a>' +
      '';
    var rech = pend ? '<button class="btn btn-peq btn-rojo vp-rech" data-rech="' + esc(x.codigo) + '" data-cel="' + esc(x.celular) + '" data-nom="' + esc(x.nombre) + '">✕ Rechazar</button>' : ""; // 1.10.42
    var soloTarj = tarj.length && tarj.length === its.length;
    var sinPub = tarj.filter(function (i) { return (TJ[i.tarjeta_id] || {}).estado !== "Publicada"; }).length, varias = tarj.length > 1;
    var btnTar = (col === "pagada" || col === "prep" || (col === "entregada" && sinPub)) && tarj.length ? tarj.map(function (i) { var T = TJ[i.tarjeta_id] || {}, B = TARJ, N = varias ? " «" + esc(T.nombre || i.tarjeta_id) + "»" : "";
        return (T.clave ? '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + esc(B + "t/?id=" + encodeURIComponent(i.tarjeta_id) + "&k=" + encodeURIComponent(T.clave)) + '">👀 Ver' + (N || " tarjeta") + '</a>' +
          '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + esc(B + "crear/?id=" + encodeURIComponent(i.tarjeta_id) + "&k=" + encodeURIComponent(T.clave) + (x.estado === "Confirmada" ? "&pagada=1" : "")) + '">✏️ Corregir' + (N || " datos") + '</a>' : "") +
          (T.estado === "Publicada" ? '<span class="chip verde">Publicada' + N + '</span>' : '<button class="btn btn-verde btn-peq" data-publicar="' + esc(i.tarjeta_id) + '" data-cod="' + esc(x.codigo) + '" data-solo="' + (soloTarj && sinPub === 1 ? "1" : "") + '">🚀 Publicar' + (N || " tarjeta") + ' y enviar al cliente</button>'); }).join("") + (varias ? '<span class="sep-tar"></span>' : "") : "";
    if (btnTar) btns = btnTar;
    /* 1.9.0 · botón del SIGUIENTE paso según el producto; con saldo pendiente, primero «💵 Cobrar saldo» */
    var tipo = tipoV(x), F = PASOS.flujo(tipo), sig = F[F.indexOf(pasoV(x)) + 1], sal = x.estado === "Confirmada" ? num(x.saldo) : 0, envia = sig;
    if (viejo()) { sig = !x.avance || x.avance === "Pago verificado" ? F[1] : "Entregado"; envia = sig === "Entregado" ? "Entregado" : "En preparación"; }
    if (sal > 0) btns += '<button class="btn ' + (x.saldo_revision === "sí" ? "btn-verde" : "btn-oro") + ' btn-peq" data-saldo="' + esc(x.codigo) + '" data-monto="' + sal + '">💵 Cobrar saldo ' + dinero(sal) + '</button>';
    if (soloTarj && btnTar) { /* solo tarjeta: se entrega al publicar */ }
    else if ((col === "pagada" || col === "prep") && sig) btns += '<button class="btn ' + (sig === "Entregado" ? "btn-verde" : "btn-oro") + ' btn-peq' + (sig === "Entregado" && sal > 0 ? " apagado" : "") + '" data-av="' + esc(envia) + '" data-paso="' + esc(sig) + '" data-cod="' + esc(x.codigo) + '" data-tipo="' + tipo + '">' + esc(PASOS.texto(tipo, sig).boton) + '</button>';
    if (col === "entregada" && x.estado === "Confirmada" && (tipo === "tienda" || tipo === "pagina")) btns += '<button class="btn btn-borde btn-peq" data-enlace="' + esc(x.codigo) + '" data-tipo="' + tipo + '" data-actual="' + esc(/^https:\/\//.test(x.url_entrega || "") ? x.url_entrega : "") + '">🔗 ' + (x.url_entrega ? "Cambiar enlace" : "Agregar enlace") + "</button>"; /* 1.10.32 */
    /* 1.10.33 · tarjeta ya publicada: abrir, copiar y reenviar su enlace por WhatsApp */
    if (x.estado === "Confirmada" && tarj.length) btns += tarj.map(function (i) { var T = TJ[i.tarjeta_id] || {}; if (T.estado !== "Publicada") return ""; var N = tarj.length > 1 ? " «" + esc(T.nombre || i.tarjeta_id) + "»" : "", link = TARJ + "t/?id=" + encodeURIComponent(i.tarjeta_id);
      return '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + esc(link) + '">🔗 Abrir' + (N || " tarjeta") + '</a><button type="button" class="btn btn-borde btn-peq" data-copiar="' + esc(link) + '">Copiar enlace' + N + '</button><a class="btn btn-verde btn-peq" target="_blank" rel="noopener" href="' + wa(x.celular, msgTarjeta(String(x.nombre || "").split(" ")[0], T, x.codigo)) + '">📲 Enviar enlace' + N + "</a>"; }).join("");
    btns += '<a class="btn btn-borde btn-peq" target="_blank" rel="noopener" href="' + wa(x.celular, "Hola " + x.nombre + ", te escribe IASYN sobre tu compra " + x.codigo + ".\n📦 Síguela aquí: " + SEG + encodeURIComponent(x.codigo)) + '">💬 WhatsApp</a>';
    if (/@/.test(String(x.correo || "")) && !/rechaz|anulad/i.test(String(x.estado))) btns += '<button class="btn btn-borde btn-peq" data-reenviar="' + esc(x.codigo) + '" data-correo="' + esc(x.correo) + '">📧 Reenviar correo</button>'; /* 1.10.28 */
    btns += expd; // 1.10.38
    btns += '<button type="button" class="btn btn-gris btn-peq" data-prueba="' + esc(x.codigo) + '" data-v="' + (x.prueba === "sí" ? "no" : "sí") + '">🧪 ' + (x.prueba === "sí" ? "Ya no es prueba" : "Marcar como prueba") + "</button>"; // 1.10.46
    VV[x.codigo] = x; if (x.estado === "Confirmada") btns += '<button type="button" class="btn btn-borde btn-peq" data-sri="' + esc(x.codigo) + '">🧾 ' + (x.factura_sri ? "Factura " + esc(x.factura_sri) : "Datos para el SRI") + "</button>"; // 1.10.43
    if (x.estado === "Confirmada" && x.factura_sri && /@/.test(String(x.correo || ""))) btns += '<button type="button" class="btn ' + (x.factura_enviada ? "btn-borde" : "btn-oro") + ' btn-peq" data-fact="' + esc(x.codigo) + '">📎 ' + (x.factura_enviada ? "Reenviar factura" : "Enviar factura") + "</button>"; // 1.10.45
    btns += rech; // 1.10.42: al final y separado
    /* 1.8.0 (48): «Anular» separado, abajo y en rojo, para no tocarlo por error */
    var peligro = (col === "pagada" || col === "prep" || col === "entregada") && x.estado === "Confirmada" ? '<div class="zona-peligro"><button class="btn btn-peq btn-rojo" data-anular="' + esc(x.codigo) + '" data-tarj="' + tarj.length + '">⛔ Anular venta</button></div>' : "";
    /* 1.10.42 · tarjeta premium: misma información, ordenada en cabecera + 3 bloques + barra de botones */
    var comprado = '<ul class="its">' + its.map(function (i) { return "<li><span>" + ((i.cantidad || 1) > 1 ? i.cantidad + " × " : "") + esc(i.sistema) + (i.opcion && i.opcion !== i.sistema ? " · <b>" + esc(i.opcion) + "</b>" : "") + (i.duracion && i.duracion !== "1 año" ? " · " + esc(duracionVista(i)) : "") + (i.tarjeta_id ? " · tarjeta «" + esc((TJ[i.tarjeta_id] || {}).nombre || i.tarjeta_id) + "»" : "") + "</span><b>" + dinero(i.subtotal) + "</b></li>"; }).join("") + "</ul>" +
      '<div class="meta">💳 ' + esc(x.medio) + (x.modalidad && x.modalidad !== "Pago completo" ? " · " + esc(x.modalidad) : "") + "</div>" +
      (pa ? '<div class="meta pago-a pago-banco">🏦 Dijo que pagó a: <b>' + esc(pa[1]) + "</b></div>" : "") +
      (porWa && !x.comprobante && pend ? '<div class="meta pago-wa">📲 Envía el comprobante por WhatsApp · revisa tu chat</div>' : "") +
      (num(x.a_pagar) && num(x.a_pagar) < num(x.total) && pend ? '<div class="meta pago-a">💵 Paga ahora <b>' + dinero(x.a_pagar) + '</b> · saldo ' + dinero(num(x.total) - num(x.a_pagar)) + ' antes de entregar (' + esc(x.modalidad) + ')</div>' : "") +
      (x.estado === "Confirmada" && num(x.saldo) > 0 ? '<div class="meta pago-a">💵 Pagado <b>' + dinero(x.pagado) + '</b> · Saldo pendiente <b>' + dinero(x.saldo) + '</b>' + (x.saldo_revision === "sí" ? ' · <b style="color:#57d896">📲 El cliente envió el pago del saldo</b>' + (x.comprobante2 ? ' · <a target="_blank" rel="noopener" style="color:#57d896" href="https://drive.google.com/file/d/' + encodeURIComponent(x.comprobante2) + '/view">ver foto</a>' : "") : "") + "</div>" : "") +
      (x.revision_cliente === "ok" ? '<div class="meta" style="color:#57d896"><i class="tilde" aria-hidden="true"></i> <b>El cliente dice: todo bien, publícala</b></div>' : x.revision_cliente === "cambios" ? '<div class="meta" style="color:#f0b35a">✏️ <b>El cliente pide cambios:</b> ' + esc(x.revision_nota) + "</div>" : "") +
      (x.estado === "Confirmada" && /^https:\/\//.test(x.url_entrega || "") ? '<div class="meta">🔗 Enlace entregado: <a target="_blank" rel="noopener" style="color:#57d896" href="' + esc(x.url_entrega) + '">' + esc(String(x.url_entrega).replace(/^https:\/\//, "").slice(0, 60)) + "</a></div>" : "") +
      (x.prueba === "sí" ? '<div class="meta" style="color:#f0b35a">🧪 <b>Venta de prueba</b> · no cuenta en los totales</div>' : "") + /* 1.10.46 */
      (x.entrega_prueba === "sí" ? '<div class="meta" style="color:#f0b35a">🧪 <b>Entrega de prueba</b> · el cliente no fue avisado</div>' : "") +
      (x.factura_enviada ? '<div class="meta" style="color:#57d896">📎 Factura ' + esc(x.factura_sri || "") + ' enviada · ' + esc(String(x.factura_enviada).split(" · ")[0]) + (/^https:\/\/drive\.google\.com\//.test(x.factura_carpeta || "") ? ' · <a target="_blank" rel="noopener" style="color:#57d896" href="' + esc(x.factura_carpeta) + '">ver carpeta</a>' : "") + "</div>" : "") + /* 1.10.45 */
      (notaLimpia ? '<div class="meta">📝 Nota: ' + esc(notaLimpia) + "</div>" : "") + (x.licencia && !(tarj.length && tarj.length === its.length) ? '<div class="meta">🔑 Licencia: <b>' + esc(x.licencia) + "</b></div>" : "") + (x.motivo ? '<div class="meta">Motivo: ' + esc(x.motivo) + "</div>" : "") +
      (pend ? '<div class="meta pago-bloq vp-aviso">⛔ <b>No actives nada hasta ver el dinero en tu cuenta.</b></div>' : "");
    var cliente = '<div class="vp-dato">' + (x.celular ? "📱 " + esc(/^9\d{8}$/.test(String(x.celular).replace(/\D/g, "")) ? "0" + String(x.celular).replace(/\D/g, "") : x.celular) + "<br>" : "") + (x.correo ? "✉️ " + esc(x.correo) + "<br>" : "") + (x.ruc ? "🪪 " + (x.pais && x.pais !== "Ecuador" ? esc(x.tipo_documento || "ID") : "C.I./RUC") + " " + esc(x.ruc) + "<br>" : "") + (x.ciudad ? "📍 " + esc(x.ciudad) : "") + (x.pais && x.pais !== "Ecuador" ? "<br>🌎 " + esc(x.pais) : "") + "</div>";
    var foto = x.comprobante ? '<a class="vp-foto" target="_blank" rel="noopener" href="https://drive.google.com/file/d/' + encodeURIComponent(x.comprobante) + '/view" title="Toca para ampliar"><img loading="lazy" alt="Comprobante" src="https://drive.google.com/thumbnail?id=' + encodeURIComponent(x.comprobante) + '&sz=w400" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'btn btn-gris btn-peq\',textContent:\'Ver comprobante\'}))"><small>Toca para ampliar</small></a>' : '<div class="meta">' + (porWa ? "📲 Llega por WhatsApp" : "Sin foto") + "</div>";
    return '<div data-buscar="' + esc([x.ruc, x.correo, String(x.celular || "").replace(/\D/g, "")].join(" ")) + '" class="item ven vp' + (pend ? " pend" : "") + '" data-col="' + col + '" data-cod="' + esc(x.codigo) + '" data-nom="' + esc(x.nombre) + '" data-cel="' + esc(x.celular) + '" data-tot="' + esc(dinero(num(x.a_pagar) && num(x.a_pagar) < num(x.total) && !num(x.pagado) ? x.a_pagar : x.total)) /* 1.10.47: en 50 % se verifica lo que pagó ahora */ + '">' +
      '<div class="vp-cab"><div class="vp-quien"><h3>' + esc(x.nombre) + '</h3><div class="meta">' + esc(x.negocio) + (x.ciudad ? " · " + esc(x.ciudad) : "") + (x.pais && x.pais !== "Ecuador" ? " · 🇺🇸 " + esc(x.pais) : "") + "</div>" + chipEstado(x.estado === "Confirmada" ? pasoV(x) : x.estado) + "</div>" +
      '<div class="vp-monto"><b>' + dinero(x.total) + "</b><div>" + esc(x.codigo) + " · " + esc(fechaBonita(x.fecha)) + "</div></div></div>" +
      '<div class="vp-cuerpo"><div class="vp-b"><div class="vp-et">LO QUE COMPRÓ</div>' + comprado + "</div>" +
      '<div class="vp-b"><div class="vp-et">CLIENTE</div>' + cliente + "</div>" +
      '<div class="vp-b"><div class="vp-et">COMPROBANTE</div>' + foto + "</div></div>" +
      '<div class="comp vp-acc"><div class="fila-btn btns-venta">' + btns + "</div>" + peligro + "</div>" +
      (x.historial ? '<details class="hist vp-hist"><summary>🕓 Historial</summary><pre>' + esc(x.historial) + "</pre></details>" : "") + "</div>";
  }
  /* 1.10.33 · Premium Elite no es «pago único»: incluye 1 año y después se renueva (el dato guardado no cambia) */
  function duracionVista(i) { return i.duracion === "Pago único" && /elite/i.test(String(i.opcion || "") + " " + String(i.opcion_id || "")) && /tarjeta/i.test(String(i.sistema || "")) ? "incluye 1 año · luego se renueva" : i.duracion; }
  var TJ = {}, VV = {};
  function ventas(soloPend) {
    if (S.verScript == null && S.token) { S.verScript = ""; api("resumen").then(function (r) { if (r && r.ok && r.datos && r.datos.version) { S.verScript = r.datos.version; if (S.sec === "ventas" || S.sec === "pagos") ir(S.sec); } }).catch(function () {}); }
    if (!CACHE.tarjetas) api("tarjetas").then(function (rt) { if (rt && rt.ok) { CACHE.tarjetas = rt; if (S.sec === "ventas" || S.sec === "pagos") ir(S.sec); } }).catch(function () {});
    TJ = {}; ((CACHE.tarjetas || {}).datos || []).forEach(function (t) { TJ[t.id] = t; });
    leer("ventas").then(function (r) {
      var todas = r.datos || [], v = todas.filter(function (x) { return !soloPend || x.estado === "Por confirmar" || (x.estado === "Confirmada" && x.saldo_revision === "sí"); });
      if (soloPend) { marcarPagos(v.length); $("sec").innerHTML = lista(v, tarjetaVenta, "No hay pagos por revisar. ¡Todo al día!"); }
      else {
        S.colVen = S.colVen || (todas.some(function (x) { return colDe(x) === "pend"; }) ? "pend" : "pagada");
        var cuenta = {}; todas.forEach(function (x) { var c = colDe(x); cuenta[c] = (cuenta[c] || 0) + 1; }); marcarPagos(cuenta.pend || 0);
        $("sec").innerHTML = buscador("qVen", "Buscar por nombre, cédula, correo, celular o código…") +
          '<div class="cols-ven">' + COLS_VENTA.map(function (c) { return '<button type="button" class="col-ven' + (S.colVen === c[0] ? " sel" : "") + '" data-colven="' + c[0] + '">' + tilde(c[1]) + ' <b>' + (cuenta[c[0]] || 0) + "</b></button>"; }).join("") + "</div>" +
          '<div class="tablero">' + COLS_VENTA.map(function (c) {
            var L = todas.filter(function (x) { return colDe(x) === c[0]; });
            return '<section class="columna-ven' + (S.colVen === c[0] ? " sel" : "") + '" data-colsec="' + c[0] + '"><h4>' + tilde(c[1]) + " <span>" + L.length + "</span></h4>" + lista(L, tarjetaVenta, "Nada aquí.") + "</section>";
          }).join("") + "</div>";
        document.querySelectorAll("[data-colven]").forEach(function (b) { b.onclick = function () { S.colVen = b.dataset.colven; document.querySelectorAll("[data-colven]").forEach(function (y) { y.classList.toggle("sel", y === b); }); document.querySelectorAll("[data-colsec]").forEach(function (y) { y.classList.toggle("sel", y.dataset.colsec === S.colVen); }); }; });
      }
      filtrar("qVen", ".ven");
      document.querySelectorAll("[data-conf]").forEach(function (b) {
        b.onclick = function () {
          var it = b.closest(".ven"), tot = it ? it.dataset.tot : "", pa = it && it.querySelector(".pago-banco b"); /* 1.10.47: solo el banco (antes podía tomar «Paga ahora») */ /* 1.10.13: antes leía todo el texto de la tarjeta */
          if (!pedirOk(b, { titulo: "Verificar pago", ok: "Sí, ya lo vi en mi cuenta", texto: "Abre la app de tu banco y confirma que llegaron " + (tot || "el pago") + (pa ? " a " + String(pa.textContent || "").trim() : "") + ".\n\n¿Ya verificaste el ingreso real en tu cuenta? Al confirmar se activa la compra." })) return;
          b.disabled = true;
          api("confirmarVenta", { codigo: b.dataset.conf }).then(function (x) {
            if (!x.ok) { b.disabled = false; return aviso(x.mensaje, "error"); }
            CACHE = {};
            var lics = (x.licencias || [{ codigo: x.licencia, sistema: x.sistema, vence: x.vence }]).filter(function (l) { return !/tarjeta/i.test(l.sistema || ""); });
            var msg = "Hola " + x.nombre + " 👋 Tu pago de " + (x.pagado ? dinero(x.pagado) : (tot || "tu compra")) + " ya se confirmó en nuestra cuenta ✅" + (x.saldo > 0 ? "\n💵 Saldo pendiente: " + dinero(x.saldo) + " (se paga al entregarte tu sistema)." : "") +
              (lics.length ? "\n\n" + lics.map(function (l) { return "🔑 " + l.sistema + (l.opcion && l.opcion !== l.sistema ? " · " + l.opcion : "") + "\nCódigo: " + l.codigo + " · Válida hasta: " + fechaLarga(l.vence); }).join("\n") + "\nEn breve coordinamos tu instalación." : "") +
              (x.tarjeta || (/tarjeta/i.test(x.sistema || "") && !/servicio/i.test(x.sistema || "")) ? "\n\n📇 Estamos preparando tu tarjeta digital; apenas esté publicada te enviamos el enlace." : "") +
              /* 1.10.26 (TARJETAS) · servicios de tarjeta: renovación Elite y extras */
              (x.servicio && x.servicio.renovada ? "\n\n⭐ Tu Premium Elite quedó renovada hasta el " + fechaLarga(x.servicio.renovada) + ". Ya puedes seguir editando tu tarjeta." : "") +
              (x.servicio && x.servicio.extra ? "\n\n🛠️ Cuéntanos por aquí qué cambio quieres en tu tarjeta (o te enviamos tu QR listo para imprimir)." : "") +
              "\n\n📦 Sigue tu compra: " + SEG + encodeURIComponent(b.dataset.conf) + "\n\n¡Gracias por confiar en IASYN!";
            S.colVen = "pagada";
            aviso(x.servicio && x.servicio.renovar_a_mano ? "Pago verificado. ⚠️ No encontré la licencia de esa tarjeta: renuévala a mano en Licencias (+1 año)." : x.servicio && x.servicio.renovada ? "Pago verificado. ⭐ Tarjeta Elite renovada hasta " + x.servicio.renovada + "." : x.tarjeta ? "Pago verificado. Ahora: 👀 Ver tarjeta y 🚀 Publicar." : "Pago verificado."); S.colVen = "pagada"; ir("ventas");
            avisarCliente("¿Avisar a " + x.nombre + "?", x.celular, msg);
          }).catch(function () { b.disabled = false; falla(); });
        };
      });
      document.querySelectorAll("[data-av]").forEach(function (b) {
        b.onclick = function () {
          var it = b.closest(".ven"), av = b.dataset.av, tp = b.dataset.tipo || "sistema", TX = PASOS.texto(tp, b.dataset.paso || av);
          if (b.classList.contains("apagado")) return aviso("Primero cobra el saldo (botón «💵 Cobrar saldo»).", "error");
          if (av === "Entregado" && tp !== "tarjeta") { /* 1.10.32: entrega con enlace opcional y casilla de prueba */
            var conEnl = tp === "tienda" || tp === "pagina", que = tp === "pagina" ? "la página" : "la tienda";
            return dlgEntrega({ titulo: conEnl ? "Marcar como entregada" : "Marcar como entregado", pregunta: conEnl ? "¿Ya publicaste " + que + " del cliente y le diste su enlace?" : "¿Ya dejaste el sistema funcionando para el cliente?",
              que: que, conEnlace: conEnl, conPrueba: true, marcada: !!(it && it.querySelector('[data-prueba][data-v="no"]')) /* 1.10.47: venta ya marcada 🧪 = casilla marcada */, boton: conEnl ? "Marcar como entregada" : "Marcar como entregado", avisoSinEnlace: "Sin enlace, el cliente verá «entregada» sin botón. Toca de nuevo para entregar sin enlace.",
              ok: function (url, prueba, cerrar, fallo) {
                api("avanceVenta", { codigo: b.dataset.cod, avance: av, url_entrega: url, prueba: prueba }).then(function (x) {
                  if (!x.ok) return fallo(x.mensaje || "No se pudo entregar.");
                  cerrar(); CACHE = {}; aviso(prueba ? "Entregada de prueba: no se avisó al cliente." : "Listo: " + TX.titulo); S.colVen = "entregada"; ir(S.sec);
                  if (!prueba) avisarCliente("¿Avisar a " + it.dataset.nom + "?", it.dataset.cel, "Hola " + it.dataset.nom + " 👋 " + TX.wa + (x.url_entrega ? "\n\n🌐 Aquí está: " + x.url_entrega : "") + "\nCompra " + b.dataset.cod + "\n\n📦 Síguela aquí: " + SEG + encodeURIComponent(b.dataset.cod) + "\n\n¡Gracias por confiar en IASYN!");
                }).catch(function () { fallo("No hubo conexión. Intenta otra vez."); });
              } });
          }
          b.disabled = true;
          api("avanceVenta", { codigo: b.dataset.cod, avance: av }).then(function (x) {
            if (!x.ok) { b.disabled = false; return aviso(x.mensaje, "error"); }
            CACHE = {}; aviso("Listo: " + TX.titulo); S.colVen = av === "Entregado" ? "entregada" : "prep"; ir(S.sec);
            avisarCliente("¿Avisar a " + it.dataset.nom + "?", it.dataset.cel, "Hola " + it.dataset.nom + " 👋 " + TX.wa + "\nCompra " + b.dataset.cod + "\n\n📦 Síguela aquí: " + SEG + encodeURIComponent(b.dataset.cod) + (av === "Entregado" ? "\n\n¡Gracias por confiar en IASYN!" : ""));
          }).catch(function () { b.disabled = false; falla(); });
        };
      });
      document.querySelectorAll("[data-saldo]").forEach(function (b) {
        b.onclick = function () {
          var it = b.closest(".ven"), m = b.dataset.monto;
          if (!pedirOk(b, { titulo: "Cobrar saldo", ok: "Sí, ya lo vi", texto: "Abre la app de tu banco y confirma que llegó el saldo de " + dinero(m) + ".\n\n¿Ya lo viste en tu cuenta?" })) return;
          b.disabled = true;
          api("cobrarSaldo", { codigo: b.dataset.saldo }).then(function (x) {
            if (!x.ok) { b.disabled = false; return aviso(x.mensaje, "error"); }
            CACHE = {}; aviso(x.saldo > 0 ? "Cobrado. Falta " + dinero(x.saldo) + "." : "Saldo cobrado: compra pagada completa."); ir(S.sec);
            avisarCliente("¿Avisar a " + it.dataset.nom + "?", it.dataset.cel, "Hola " + it.dataset.nom + " 👋 Recibimos tu pago de " + dinero(x.monto) + " ✅" + (x.saldo > 0 ? "\nTe queda un saldo de " + dinero(x.saldo) + "." : "\nTu compra " + b.dataset.saldo + " está pagada completa. ¡Gracias!") + "\n\n📦 " + SEG + encodeURIComponent(b.dataset.saldo));
          }).catch(function () { b.disabled = false; falla(); });
        };
      });
      document.querySelectorAll("[data-enlace]").forEach(function (b) { /* 1.10.32: agregar, cambiar o quitar el enlace de una compra ya entregada */
        b.onclick = function () {
          var it = b.closest(".ven"), tp = b.dataset.tipo, que = tp === "pagina" ? "la página" : "la tienda";
          dlgEntrega({ titulo: b.dataset.actual ? "Cambiar enlace" : "Agregar enlace", pregunta: "Pega el enlace de " + que + " del cliente. Déjalo vacío para quitarlo.", que: que, conEnlace: true, enlace: b.dataset.actual || "", conPrueba: false, boton: "Guardar enlace",
            ok: function (url, _p, cerrar, fallo) {
              api("enlaceEntrega", { codigo: b.dataset.enlace, url_entrega: url }).then(function (x) {
                if (!x.ok) return fallo(x.mensaje || "No se pudo guardar.");
                cerrar(); CACHE = {}; aviso(url ? "Enlace guardado." : "Enlace quitado."); ir(S.sec);
                if (url && !x.repetida && !x.prueba) avisarCliente("¿Avisar a " + it.dataset.nom + "?", it.dataset.cel, "Hola " + it.dataset.nom + " 👋 Ya tienes el enlace de " + que + ":\n🌐 " + url + "\n\n📦 Síguela aquí: " + SEG + encodeURIComponent(b.dataset.enlace));
              }).catch(function () { fallo("No hubo conexión. Intenta otra vez."); });
            } });
        };
      });
      document.querySelectorAll("[data-publicar]").forEach(function (b) {
        b.onclick = function () {
          var it = b.closest(".ven");
          if (!pedirOk(b, { titulo: "Publicar tarjeta", ok: "Publicar", texto: "Publicar = poner la tarjeta en internet con su enlace.\n\n¿Revisaste que los datos estén bien (👀 Ver tarjeta)?\nAl publicar, la compra queda como Entregada y te ofrezco el mensaje para el cliente.", casilla: b.dataset.solo ? "Es una prueba (no avisar al cliente)" : "" })) return;
          var esPrueba = b.dataset.pqk === "1"; b.dataset.pqk = "";
          b.disabled = true; b.textContent = "Publicando…";
          api("publicarTarjeta", { id: b.dataset.publicar }).then(function (x) {
            if (!x.ok) { b.disabled = false; b.textContent = "🚀 Publicar y enviar al cliente"; return aviso(x.mensaje, "error"); }
            var B = TARJ, link = B + "t/?id=" + encodeURIComponent(x.id);
            var msg = "¡Hola " + it.dataset.nom + "! 🎉 Tu tarjeta digital «" + x.nombre + "» ya está en línea.\n\n👉 " + link + "\n\nCompártela con tus clientes y ponla en tu Instagram. Para tener tu QR, ábrela y haz una captura del código." +
              (x.plan === "elite" ? "\n\n✏️ Para editarla cuando quieras (guarda este enlace, es privado: no lo compartas con nadie):\n" + B + "editar/?id=" + encodeURIComponent(x.id) + "&k=" + encodeURIComponent(x.clave) : "") +
              "\n\n📦 Tu compra: " + SEG + encodeURIComponent(b.dataset.cod) + "\n\n¡Gracias por confiar en IASYN!";
            (b.dataset.solo ? api("avanceVenta", { codigo: b.dataset.cod, avance: "Entregado", prueba: esPrueba }).catch(function () {}) : Promise.resolve()).then(function () {
              CACHE = {}; aviso(b.dataset.solo ? (esPrueba ? "Tarjeta publicada de prueba: no se avisó al cliente." : "Tarjeta publicada y compra entregada.") : "Tarjeta publicada. Falta publicar las demás de esta compra."); if (b.dataset.solo) S.colVen = "entregada"; ir(S.sec);
              if (!(esPrueba && b.dataset.solo)) avisarCliente("¿Enviar su tarjeta a " + it.dataset.nom + "?", it.dataset.cel, msg);
            });
          }).catch(function () { b.disabled = false; b.textContent = "🚀 Publicar y enviar al cliente"; falla(); });
        };
      });
      /* 1.10.28 · «📧 Reenviar correo» (script 1.10.8: reenviarCorreo) */
      document.querySelectorAll("[data-reenviar]").forEach(function (b) {
        b.onclick = function () {
          if (!pedirOk(b, { titulo: "Reenviar correo", ok: "Reenviar", texto: "Se enviará el correo de la compra " + b.dataset.reenviar + " a " + b.dataset.correo + "." })) return;
          b.disabled = true; b.textContent = "Enviando…";
          api("reenviarCorreo", { codigo: b.dataset.reenviar }).then(function (r) {
            b.disabled = false; b.textContent = "📧 Reenviar correo";
            if (r && r.ok) aviso("📧 Correo enviado a " + r.correo + ". Que revise también «Correo no deseado».");
            else aviso((r && /no reconocida/i.test(r.mensaje || "")) ? "Pega el script 1.10.8 para reenviar correos." : (r && r.mensaje) || "No se pudo enviar.", "error");
          }).catch(function () { b.disabled = false; b.textContent = "📧 Reenviar correo"; aviso("Sin conexión. Inténtalo otra vez.", "error"); });
        };
      });
      document.querySelectorAll("[data-anular]").forEach(function (b) {
        b.onclick = function () {
          var it = b.closest(".ven");
          if (!pedirOk(b, { titulo: "Anular venta", ok: "Anular venta", peligro: true, texto: "Se anula la venta y sus licencias. Si la tarjeta ya está publicada, se pausa (deja de verse).\nNo se puede deshacer.", campo: { etiqueta: "Motivo (devolución, error…)", valor: "", minimo: 3, aviso: "Escribe el motivo." } })) return;
          var m = b.dataset.pqv;
          api("anularVenta", { codigo: b.dataset.anular, motivo: m }).then(function (x) {
            if (!x.ok) return aviso(x.mensaje, "error");
            CACHE = {}; var nT = Number(b.dataset.tarj) || 0, pz = (x.tarjetas_pausadas || []).length, falto = nT && x.tarjetas_pausadas === undefined, fallo = (x.tarjetas_fallaron || []).length;
            aviso("Venta anulada." + (pz ? " Tarjeta pausada." : "") + (falto ? " ⚠️ Pausa la tarjeta a mano en Tarjetas (pega el script 1.10.16)." : "") + (fallo ? " ⚠️ No pude pausar la tarjeta: hazlo en Tarjetas › Suspender." : ""), falto || fallo ? "error" : ""); S.colVen = "cerrada"; ir(S.sec);
            avisarCliente("¿Avisar a " + it.dataset.nom + "?", it.dataset.cel, "Hola " + it.dataset.nom + ", tu compra " + b.dataset.anular + " fue anulada.\nMotivo: " + m + "\nCualquier duda, escríbenos por aquí.\n\n📦 Detalle: " + SEG + encodeURIComponent(b.dataset.anular));
          }).catch(falla);
        };
      });
      document.querySelectorAll("[data-rech]").forEach(function (b) {
        b.onclick = function () {
          if (!pedirOk(b, { titulo: "Rechazar pago", ok: "Rechazar", peligro: true, texto: "El cliente verá este motivo.", campo: { etiqueta: "Motivo del rechazo", valor: "No pudimos validar el comprobante.", minimo: 3, aviso: "Escribe el motivo." } })) return;
          var m = b.dataset.pqv;
          api("rechazarVenta", { codigo: b.dataset.rech, motivo: m }).then(function (x) {
            if (!x.ok) return aviso(x.mensaje, "error");
            aviso("Venta rechazada."); CACHE = {};
            ir(S.sec);
            avisarCliente("¿Avisar a " + b.dataset.nom + "?", b.dataset.cel, "Hola " + b.dataset.nom + ", no pudimos confirmar tu pago de la compra " + b.dataset.rech + " en nuestra cuenta.\nMotivo: " + m + "\nEscríbenos y lo revisamos juntos.\n\n📦 Detalle: " + SEG + encodeURIComponent(b.dataset.rech));
          }).catch(falla);
        };
      });
    }).catch(falla);
  }
  document.addEventListener("click", function (e) { var t = e.target.closest("[data-ir]"); if (t) ir(t.dataset.ir); });
  /* 1.10.19 · «🔗 Conectar clínica»: comprueba la dirección preguntándole a la clínica (SCRIB 36) y la guarda. */
  document.addEventListener("click", function (e) {
    var ab = e.target.closest("[data-conectar]"), ce = e.target.closest("[data-concerrar]"), gu = e.target.closest("[data-conguardar]");
    if (!ab && !ce && !gu) return;
    var caja = (ab || ce || gu).closest(".lic").querySelector(".lic-con"); if (!caja) return;
    var msj = caja.querySelector(".con-msj"), inp = caja.querySelector(".con-url");
    if (ab) { caja.classList.toggle("oculto"); if (!caja.classList.contains("oculto")) setTimeout(function () { inp.focus(); }, 50); return; }
    if (ce) { caja.classList.add("oculto"); msj.textContent = ""; return; }
    var cod = gu.dataset.conguardar, url = limpiarExec(inp.value);
    if (!EXEC_OK.test(url)) { msj.textContent = "⚠️ Esa dirección no sirve. Debe empezar con https://script.google.com/macros/s/ y terminar en /exec (no /dev)."; inp.focus(); return; }
    var otra = ((CACHE.licencias || {}).datos || []).filter(function (x) { return x.codigo !== cod && String(x.url_exec || "").trim() === url; })[0];
    if (otra) { msj.textContent = "⚠️ Esa dirección ya está conectada a otra licencia (" + otra.codigo + " · " + (otra.negocio || otra.cliente || "") + ")."; return; }
    gu.disabled = true; inp.value = url; msj.textContent = "⏳ Comprobando con la clínica…";
    var guardar = function (nota) {
      msj.textContent = "⏳ Guardando…";
      api("amarrarLicencia", { codigo: cod, url_exec: url }).then(function (x) {
        gu.disabled = false;
        if (!x || !x.ok) { msj.textContent = "⚠️ " + ((x && x.mensaje) || "No se pudo guardar."); return; }
        aviso("Clínica conectada" + (nota ? " · " + nota : "") + "."); delete CACHE.licencias; delete CACHE.resumen; VISTAS.licencias();
      }).catch(function () { gu.disabled = false; msj.textContent = ""; falla(); });
    };
    var ctrl = window.AbortController ? new AbortController() : null, reloj = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);
    fetch(url + "?accion=iasynSeguridadResumen&lic=" + encodeURIComponent(cod), { cache: "no-store", redirect: "follow", signal: ctrl ? ctrl.signal : undefined })
      .then(function (x) { return x.json(); }).then(function (r) {
        clearTimeout(reloj);
        if (r && r.scrib != null) return guardar("es " + (r.centro || "la clínica"));
        if (r && /no corresponde/i.test(r.message || "")) { gu.disabled = false; msj.textContent = "⚠️ Esa dirección es de OTRA clínica (su licencia es distinta). Revisa que copiaste la de esta clínica."; return; }
        var porque = r && /no tiene licencia/i.test(r.message || "") ? "Esa clínica todavía no tiene guardada su licencia (Configuración › Licencia)." : "Esa clínica no tiene el SCRIB 36, así que no pude comprobar que sea ella.";
        gu.disabled = false;
        preguntar({ titulo: "Conectar igual", ok: "Conectarla igual", texto: porque + "\n\n¿Conectarla igual?" }).then(function (q) { if (q) { gu.disabled = true; guardar("sin comprobar"); } else msj.textContent = porque; });
      }).catch(function () {
        clearTimeout(reloj); gu.disabled = false;
        preguntar({ titulo: "Conectar igual", ok: "Conectarla igual", texto: "La clínica no respondió (puede ser que esa dirección no esté publicada).\n\n¿Conectarla igual?" }).then(function (q) { if (q) { gu.disabled = true; guardar("sin comprobar"); } else msj.textContent = "⚠️ No respondió. Revisa la dirección y que el script esté implementado."; });
      });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || !e.target.classList || !e.target.classList.contains("con-url")) return;
    e.preventDefault(); var b = e.target.closest(".lic-con").querySelector("[data-conguardar]"); if (b && !b.disabled) b.click();
  });
  /* 1.10.25 · SCRIB 37: guardados (POST) = lo único que el bloqueo agregaría; lecturas (GET) ya se rechazan. */
  function segPost(ss) {
    var po = ss.post || {}, ge = ss.get || {}, L = ss.post_pantallas || [];
    var n = function (x) { return Number(x) || 0; };
    return '<div class="seg-fila"><small>💾 Guardados sin sesión (POST)</small><b>' + (n(po.total) ? n(po.total) + (n(po.total) === 1 ? " guardado" : " guardados") : "✅ Ninguno") + "</b>" +
      (n(po.total) ? "<span>" + n(po.sesion_vencida) + " con sesión vencida · " + n(po.sin_sesion) + " sin sesión</span>" : "") +
      (L.length ? '<ul class="seg-lista">' + L.map(function (p) { return "<li><code>" + esc(p.accion) + "</code> <span>" + esc(p.veces) + (Number(p.veces) === 1 ? " vez" : " veces") + "</span></li>"; }).join("") + "</ul>" : "") + "</div>" +
      '<div class="seg-fila"><small>👁️ Lecturas (GET) · ya rechazadas</small><b>' + n(ge.total) + "</b><span>" + n(ge.sesion_vencida) + " con sesión vencida · " + n(ge.sin_sesion) + " sin sesión · no cuentan para bloquear</span></div>";
  }
  /* 1.10.18 · «🔒 Revisar seguridad» de una clínica: solo lee, nunca cambia nada. */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-seg]"); if (!b) return;
    var caja = b.closest(".lic").querySelector(".lic-seg"); if (!caja) return;
    if (!caja.classList.contains("oculto") && !caja.classList.contains("cargando")) { caja.classList.add("oculto"); return; }
    caja.classList.remove("oculto"); caja.classList.add("cargando"); b.disabled = true;
    caja.innerHTML = '<p class="nota">⏳ Preguntando a la clínica…</p>';
    var fin = function (html) { caja.classList.remove("cargando"); b.disabled = false; caja.innerHTML = html; };
    var ctrl = window.AbortController ? new AbortController() : null, reloj = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);
    fetch(caja.dataset.url, { cache: "no-store", redirect: "follow", signal: ctrl ? ctrl.signal : undefined }).then(function (x) { return x.json(); }).then(function (r) {
      clearTimeout(reloj);
      if (!r || r.scrib == null) {
        if (r && r.success === false && r.message && !/sesi[oó]n/i.test(r.message)) return fin('<p class="nota">⚠️ ' + esc(r.message) + "</p>");
        return fin('<p class="nota">⬜ Esta clínica todavía no tiene el <b>SCRIB 36 o más nuevo</b>. Pégalo en su script y publica.</p>');
      }
      var k = r.claves || {}, ss = r.sin_sesion || {}, P = ss.pantallas || [];
      var nuevas = Number(k.v2) || 0, viejas = Number(k.v1) || 0, tot = nuevas + viejas;
      fin('<div class="seg-caja">' +
        '<div class="seg-top"><b>' + esc(r.centro || "Clínica") + "</b><span>" + (r.modo === "ESTRICTO" ? "🔒 Bloqueo encendido" : "🟢 Sin bloqueo (modo aviso)") + " · SCRIB " + esc(r.scrib) + (r.version ? " · " + esc(r.version) : "") + "</span></div>" +
        '<div class="seg-fila"><small>🔑 Claves</small><b>' + nuevas + " de " + tot + " ya son nuevas</b>" + (viejas ? "<span>" + viejas + (viejas === 1 ? " pasa sola cuando ese usuario entre." : " pasan solas cuando esos usuarios entren.") + "</span>" : "<span>✅ Todas nuevas.</span>") + "</div>" +
        '<div class="seg-fila"><small>🚪 Pedidos sin sesión · ' + esc(ss.dias || 7) + " días</small>" +
          (P.length ? "<b>" + esc(ss.total) + (Number(ss.total) === 1 ? " pedido" : " pedidos") + '</b><ul class="seg-lista">' + P.map(function (p) { return "<li><code>" + esc(p.accion) + "</code> <span>" + esc(p.metodo) + " · " + esc(p.veces) + (Number(p.veces) === 1 ? " vez" : " veces") + "</span></li>"; }).join("") + "</ul>" : "<b>✅ Ninguno</b>") + "</div>" +
        (r.veredicto_por === "POST" ? segPost(ss) : "") + /* 1.10.25 · SCRIB 37: decide solo por los guardados (POST) */
        '<div class="seg-veredicto ' + (r.listo_para_bloquear ? "verde" : "oro") + '">' + (r.veredicto_por === "POST" ? (r.listo_para_bloquear ? "✅ Se podría bloquear: ningún guardado llegó sin sesión." : "⬜ Todavía NO bloquear: hay guardados sin sesión.") : (r.listo_para_bloquear ? "✅ Se podría bloquear sin romper nada." : "⬜ Todavía NO bloquear: primero se arreglan esas pantallas.")) + "</div>" +
        '<small class="nota">Revisado ' + esc(r.revisado || "") + ". Solo números: sin claves ni datos de pacientes.</small></div>");
    }).catch(function () { clearTimeout(reloj); fin('<p class="nota">⚠️ No respondió la clínica. Revisa que su script esté publicado e inténtalo otra vez.</p>'); });
  });
  /* 1.10.2 · «📲 Ver QR de las apps» de un restaurante (MiPedido) instalado: 4 QR con copiar y WhatsApp. */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-qrapps]"); if (!b) return;
    var caja = b.closest(".lic").querySelector(".lic-qrs"); if (!caja) return;
    if (!caja.classList.contains("oculto")) { caja.classList.add("oculto"); return; }
    var A = []; try { A = JSON.parse(caja.dataset.apps || "[]"); } catch (x) { A = []; }
    if (!A.length) { caja.innerHTML = '<p class="nota">Este restaurante aún no tiene su dirección guardada. Vuelve a instalarlo con su licencia.</p>'; caja.classList.remove("oculto"); return; }
    caja.innerHTML = '<div class="qrs-apps">' + A.map(function (a) {
      var svg = ""; try { var qr = window.qrcode(0, "M"); qr.addData(a[2]); qr.make(); svg = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (x) { svg = '<p class="nota">Sin QR</p>'; }
      return '<div class="qr-app"><b>' + esc(a[0]) + '</b><div class="qr-img">' + svg + '</div><small>' + esc(a[1]) + '</small><button type="button" class="btn btn-gris btn-peq" data-copiar="' + esc(a[2]) + '">🔗 Copiar</button></div>';
    }).join("") + '</div><a class="btn btn-verde btn-peq" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(A.map(function (a) { return a[0] + " (" + a[1] + "):\n" + a[2]; }).join("\n\n")) + '">💬 Enviar los 4 por WhatsApp</a>';
    caja.classList.remove("oculto");
  });
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-copiar]");
    if (c) { var v = c.dataset.copiar, ok = function () { var o = c.textContent; c.textContent = "✓ Copiado"; setTimeout(function () { c.textContent = o; }, 1500); }; try { navigator.clipboard.writeText(v).then(ok, function () { prompt("Copia el enlace:", v); }); } catch (x) { prompt("Copia el enlace:", v); } return; }
    var q = e.target.closest("[data-qr]"), box = $("qrPag");
    if (q && box) {
      var html = "";
      try { var qr = window.qrcode(0, "M"); qr.addData(q.dataset.qr); qr.make(); html = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (x) { html = '<p class="nota">No se pudo generar el QR.</p>'; }
      box.innerHTML = '<div class="qr-caja"><div class="qr-img">' + html + '</div><p class="meta">' + esc(q.dataset.qr) + '</p><p class="nota">Toma captura para imprimirlo o ponerlo en tu local.</p><button type="button" class="btn btn-gris btn-peq" id="qrCerrar">Cerrar</button></div>';
      box.classList.remove("oculto"); $("qrCerrar").onclick = function () { box.classList.add("oculto"); };
    }
  });
  /* 13 · Instalar «IASYN Pro» en el celular o la computadora.
     1.10.0: visible también en la pantalla de ingreso; si el navegador no ofrece instalar, muestra los pasos;
     se oculta cuando ya se abre como app. No carga js/app.js (ese instala la app de la TIENDA). */
  var instalarPro = null;
  function esAppPro() { try { return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true; } catch (e) { return false; } }
  function pasosInstalar() {
    var ua = navigator.userAgent || "", ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1), dentro = /FBAN|FBAV|Instagram|WhatsApp|Line\/|; wv\)/i.test(ua), android = /android/i.test(ua);
    var p = dentro ? ["Estás dentro de otra app (WhatsApp, Facebook…).", "Toca ⋮ o ⋯ y elige «Abrir en Chrome» (Android) o «Abrir en Safari» (iPhone).", "Ahí toca otra vez «📲 Instalar IASYN Pro»."]
      : ios ? ["Abre esta página en Safari.", "Toca Compartir ⬆️ (abajo o arriba).", "Elige «Agregar a pantalla de inicio» → Agregar.", "Busca el ícono «IASYN Pro» en tu pantalla."]
      : android ? ["Abre esta página en Chrome.", "Toca ⋮ (arriba a la derecha).", "Elige «Instalar app» o «Agregar a la pantalla principal».", "Busca el ícono «IASYN Pro» en tu pantalla."]
      : ["En Chrome o Edge: toca el ícono de instalar (⊕ o 🖥️) al final de la barra de direcciones.", "Si no aparece: ⋮ › Transmitir, guardar y compartir › «Instalar página como app».", "Se abre en su propia ventana: «IASYN Pro»."];
    var v = document.createElement("div"); v.className = "dlg-avisar";
    v.innerHTML = '<div class="dlg-caja"><h3>📲 Instalar IASYN Pro</h3><ol class="pasos-pro">' + p.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ol><p class="nota">Es la app del <b>panel</b>. La de la tienda («IASYN») es otra y no cambia.</p><div class="fila-btn" style="margin-top:14px"><button class="btn btn-oro" type="button">Entendido</button></div></div>';
    v.addEventListener("click", function (e) { if (e.target === v || e.target.closest("button")) v.remove(); });
    document.body.appendChild(v);
  }
  function tocarInstalar() {
    if (instalarPro) { var ev = instalarPro; ev.prompt(); ev.userChoice.then(function (c) { instalarPro = null; if (c && c.outcome === "accepted") ocultarInstalar(); }).catch(function () {}); }
    else pasosInstalar();
  }
  function ocultarInstalar() { ["btnInstalarPro", "btnInstalarProIng"].forEach(function (i) { var b = $(i); if (b) b.classList.add("oculto"); }); }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); instalarPro = e; });
  window.addEventListener("appinstalled", function () { instalarPro = null; ocultarInstalar(); aviso("✅ IASYN Pro instalada."); });
  (function () {
    if (esAppPro()) return;
    var bar = document.querySelector(".barra-sup");
    if (bar && !$("btnInstalarPro")) {
      var b = document.createElement("button"); b.id = "btnInstalarPro"; b.type = "button"; b.className = "btn btn-oro btn-peq btn-pro"; b.innerHTML = '📲 <span class="txt-pro">Instalar IASYN Pro</span>'; b.setAttribute("aria-label", "Instalar IASYN Pro");
      b.onclick = tocarInstalar; bar.insertBefore(b, $("btnRecargar"));
    }
    var ing = $("btnIngresar");
    if (ing && !$("btnInstalarProIng")) {
      var b2 = document.createElement("button"); b2.id = "btnInstalarProIng"; b2.type = "button"; b2.className = "btn btn-gris btn-pro-ing"; b2.textContent = "📲 Instalar IASYN Pro";
      b2.onclick = tocarInstalar; ing.parentNode.insertBefore(b2, ing.nextSibling);
    }
  })();
  inicio();

  /* 1.9.0 (74) · si subimos una versión nueva, se avisa: «Hay una versión nueva · Toca para actualizar» (no se queda con pantallas viejas) */
  (function () {
    var actual = String((window.IASYN_CONFIG || {}).VERSION || "");
    if (!actual || !window.fetch) return;
    function mostrar(v) {
      if (document.getElementById("nuevaVersion")) return;
      var b = document.createElement("button"); b.type = "button"; b.id = "nuevaVersion"; b.className = "nueva-version"; b.textContent = "🔄 Hay una versión nueva · Toca para actualizar";
      b.onclick = function () { try { var u = new URL(location.href); u.searchParams.set("v", v); location.replace(u.toString()); } catch (e) { location.reload(); } };
      document.body.appendChild(b);
    }
    function revisar() {
      fetch("js/config.js?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
        var m = /VERSION:\s*"([0-9.]+)"/.exec(t || ""); if (m && m[1] !== actual) mostrar(m[1]);
      }).catch(function () {});
    }
    setTimeout(revisar, 4000); setInterval(revisar, 10 * 60000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) revisar(); });
  })();
  /* 1.10.7 · ACTUALIZACIÓN AUTOMÁTICA: al abrir, al volver a la pestaña y cada 15 min mira panel.html (sin caché).
     Si panel.js?v= es más nuevo: si no estás escribiendo → «✨ Actualizando…» y recarga sola (una vez por versión);
     si estás escribiendo → aviso «Actualizar ahora». REGLA: al subir el panel, cambiar panel.js?v= en panel.html. */
  (function () {
    if (!window.fetch) return;
    function miVersion() {
      var s = document.querySelector('script[src*="panel.js?v="]');
      var m = s && /panel\.js\?v=([0-9.]+)/.exec(s.getAttribute("src") || ""); return m ? m[1] : "";
    }
    function mayor(a, b) {
      var x = String(a).split("."), y = String(b).split(".");
      for (var i = 0; i < Math.max(x.length, y.length); i++) { var d = (parseInt(x[i], 10) || 0) - (parseInt(y[i], 10) || 0); if (d) return d > 0; }
      return false;
    }
    var actual = miVersion(); if (!actual) return;
    var ultimaTecla = 0;
    document.addEventListener("input", function () { ultimaTecla = Date.now(); }, true);
    function escribiendo() {
      var a = document.activeElement, t = a && a.tagName;
      if (a && (t === "TEXTAREA" || t === "SELECT" || a.isContentEditable || (t === "INPUT" && !/^(button|submit|checkbox|radio|range|color|file)$/i.test(a.type || "")))) return true;
      return Date.now() - ultimaTecla < 60000;
    }
    function irA(v) { try { var u = new URL(location.href); u.searchParams.set("v", v); location.replace(u.toString()); } catch (e) { location.reload(); } }
    function avisar(v) {
      var b = document.getElementById("panelVerNueva");
      if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "panelVerNueva"; b.className = "nueva-version panel-ver"; document.body.appendChild(b); }
      b.textContent = "✨ Hay una versión nueva · Actualizar ahora"; b.onclick = function () { b.textContent = "✨ Actualizando…"; irA(v); };
    }
    function revisar() {
      fetch("panel.html?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
        var m = /panel\.js\?v=([0-9.]+)/.exec(t || ""); if (!m || !mayor(m[1], actual)) return;
        var v = m[1], clave = "iasyn_panel_recargado", ya = "";
        try { ya = sessionStorage.getItem(clave) || ""; } catch (e) {}
        if (ya === v || escribiendo()) { avisar(v); return; }
        try { sessionStorage.setItem(clave, v); } catch (e) {}
        var b = document.createElement("div"); b.className = "nueva-version panel-ver"; b.textContent = "✨ Actualizando…"; document.body.appendChild(b);
        setTimeout(function () { irA(v); }, 700);
      }).catch(function () {});
    }
    setTimeout(revisar, 3000); setInterval(revisar, 15 * 60000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) revisar(); });
  })();
})();
