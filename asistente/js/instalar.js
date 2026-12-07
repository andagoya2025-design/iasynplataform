/* IASYN · Asistente Personal · INSTALADOR 1.4.0 (06/12/2026) · RÁPIDO COMO MIPEDIDO: licencia IAS obligatoria (validarLicencia en la tienda; solo licencias de «asistente»;
   si la tienda no responde reintenta sola), la dirección se revisa sola al pegarla, al terminar amarra la licencia (amarrarLicencia) y la revisión queda en ✅;
   si ya estaba instalado y la licencia está suelta, la amarra sola; si Google tarda, revisa cada 5 s hasta 3 min (nunca «Error»).
   ANTES: INSTALADOR 1.2.0 (04/12/2026) · igual que 1.1.0; acepta copias 1.1 (avisa) y pasa los módulos de la prueba · «lo mejor de todo»
   3 pasos de ODONTOLOGIA (copiar → dirección + diagnóstico → datos y clave) + protecciones de IASYN 2:
   revisa el estado justo antes, pide confirmación (sin confirm()), nunca reinstala, evita doble clic, tiempo límite,
   resumen para guardar. Sin código bootstrap y sin editar config.js: la dirección queda en este teléfono y en el enlace personal. */
(function () {
  'use strict';
  var C = window.ASIS_CONFIG || {}, N = window.AsisNube, P = window.AsisPersonaje;
  var $ = function (s) { return document.querySelector(s); }, Q = new URLSearchParams(location.search);
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function aviso(t) { var a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.classList.remove('ver'); }, 4200); }
  function leer(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function versionMenor(a, b) { var x = String(a || '0').split('.').map(Number), y = String(b || '0').split('.').map(Number); for (var i = 0; i < 3; i++) { if ((x[i] || 0) < (y[i] || 0)) return true; if ((x[i] || 0) > (y[i] || 0)) return false; } return false; }

  $('#ver').textContent = 'Instalador ' + (C.VERSION || '');
  $('#waAyuda').href = 'https://wa.me/' + (C.WHATSAPP || '593986535080') + '?text=' + encodeURIComponent('Hola, necesito ayuda para instalar mi Asistente Personal IASYN');
  if (/FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|TikTok|musical_ly|Snapchat/i.test(navigator.userAgent || '')) $('#dentroApp').hidden = false;

  /* ---------- 1.4.0 · licencia IAS (obligatoria) ---------- */
  var LIC = { ok: false, codigo: '', d: null, amarrada: false }, licVuelta = 0;
  $('#aComprar').href = C.COMPRAR || 'https://iasyndigital.fyi/comprar.html?s=asistente-personal';
  $('#waLic').href = 'https://wa.me/' + (C.WHATSAPP || '593986535080') + '?text=' + encodeURIComponent('Hola, quiero la licencia de mi Asistente Personal Max');
  function licMsg(t, cls) { var e = $('#licEstado'); e.textContent = t; e.className = 'resultado' + (cls ? ' ' + cls : ''); }
  function validarLic(intento) {
    var mia = ++licVuelta, cod = String($('#iLic').value || '').trim().toUpperCase().replace(/\s+/g, '');
    LIC = { ok: false, codigo: cod, d: null, amarrada: false };
    $('#sinLic').hidden = true;
    if (!cod) { licMsg('Pega tu código de licencia (empieza con IAS-).'); $('#sinLic').hidden = false; return; }
    if (!/^IAS-\d{6}-[A-Z0-9]{4,8}$/.test(cod)) { licMsg('Ese código no tiene la forma correcta (ej. IAS-261206-7K2PQ).', 'mal'); $('#sinLic').hidden = false; return; }
    if (!C.TIENDA_ID) { licMsg('Falta configurar la tienda. Escríbenos por WhatsApp.', 'mal'); return; }
    licMsg('⏳ Revisando tu licencia…');
    N.post(C.TIENDA_ID, { accion: 'validarLicencia', codigo: cod }, 20000).then(function (r) {
      if (mia !== licVuelta) return;
      if (!r || !r.ok) { licMsg('⛔ ' + ((r && r.mensaje) || 'Esa licencia no sirve.'), 'mal'); $('#sinLic').hidden = false; return; }
      if (r.producto_tipo && r.producto_tipo !== 'asistente') { licMsg('⛔ Esta licencia es de otro producto (' + (r.producto || r.producto_tipo) + '), no del asistente.', 'mal'); return; }
      LIC = { ok: true, codigo: r.codigo || cod, d: r, amarrada: false };
      licMsg('✅ Licencia válida · ' + (r.cliente || '') + (r.vence ? ' · vence ' + r.vence : ''), 'ok');
      if (ESTADO && ESTADO.instalado) amarrar(); /* ya estaba instalado: la conecta sola */
    }).catch(function () {
      if (mia !== licVuelta) return;
      var n = (intento || 0) + 1;
      if (n > 8) { licMsg('La tienda no responde. Revisa tu internet y vuelve a pegar el código.', 'mal'); return; }
      licMsg('⏳ La tienda tarda en responder… lo intento otra vez sola (' + n + ' de 8).');
      setTimeout(function () { if (mia === licVuelta) validarLic(n); }, 15000);
    });
  }
  /* al terminar (o si ya estaba instalado): amarra la licencia a ESTA dirección /exec */
  function amarrar() {
    if (!LIC.ok || LIC.amarrada || !ID) return Promise.resolve(false);
    return N.post(C.TIENDA_ID, { accion: 'amarrarLicencia', codigo: LIC.codigo, url_exec: N.urlDe(ID), version: C.VERSION }, 25000).then(function (r) {
      if (r && r.ok) { LIC.amarrada = true; licMsg('✅ Licencia ' + LIC.codigo + ' · 🔗 conectada a tu asistente', 'ok'); pintarLicListo(); return true; }
      licMsg('⚠️ ' + ((r && r.mensaje) || 'No pude conectar la licencia.') + ' Escríbenos por WhatsApp.', 'mal'); return false;
    }, function () { licMsg('⚠️ Tu asistente quedó bien, pero no pude conectar la licencia ahora. Vuelve a abrir este enlace más tarde.', 'mal'); return false; });
  }
  function pintarLicListo() { var x = $('#resLic'); if (x) x.innerHTML = '<span>Licencia</span><b>' + esc(LIC.codigo) + (LIC.amarrada ? ' · 🔗 conectada' : '') + '</b>'; }
  var lq = String(Q.get('lic') || '').trim();
  if (lq) $('#iLic').value = lq;
  $('#iLic').addEventListener('change', function () { validarLic(0); });
  $('#iLic').addEventListener('paste', function () { setTimeout(function () { validarLic(0); }, 50); });

  /* ---------- paso 1: copiar la hoja muestra (con el script adentro) ---------- */
  var plantilla = String(Q.get('plantilla') || C.PLANTILLA_ID || '').trim();
  if (/^[A-Za-z0-9_-]{25,}$/.test(plantilla)) $('#btnCopiar').href = 'https://docs.google.com/spreadsheets/d/' + plantilla + '/copy';
  else { $('#btnCopiar').classList.add('apagado'); $('#btnCopiar').removeAttribute('target'); $('#sinPlantilla').hidden = false;
    $('#btnCopiar').onclick = function (e) { e.preventDefault(); aviso('El enlace de copia todavía no está listo. Escríbenos por WhatsApp.'); }; }

  /* ---------- datos de la prueba de este teléfono (para no escribir de nuevo) ---------- */
  var colorSel = '#1f2a44', voz = 'hombre', T = leer('iasyn_asistente_prueba_v1');
  if (T && T.cfg) {
    var c = T.cfg; $('#iAsis').value = c.asis || 'Max'; $('#iNom').value = c.nombre || ''; $('#iLev').value = c.levanta || ''; $('#iEnt').value = c.entra || ''; $('#iSal').value = c.sale || ''; $('#iWa').value = c.whatsapp || '';
    colorSel = c.color || colorSel; voz = c.voz === 'no' ? 'no' : 'hombre'; /* 1.5.0 · una sola voz */
    var nr = (T.rec || []).filter(function (x) { return !x.hecho; }).length, nn = (T.notas || []).length, nm = 0;
    if (T.mod) Object.keys(T.mod).forEach(function (m) { nm += ((T.mod[m] || {}).items || []).length + ((T.mod[m] || {}).hist || []).length; }); nm += (T.ense || []).length;
    $('#dePrueba').textContent = '📦 Usé los datos de tu prueba de este teléfono.' + (nr || nn || nm ? ' Al abrir tu asistente te pregunto si paso tus ' + nr + ' recordatorio' + (nr === 1 ? '' : 's') + ' y ' + nn + ' nota' + (nn === 1 ? '' : 's') + (nm ? ' y ' + nm + ' dato' + (nm === 1 ? '' : 's') + ' de tus cosas' : '') + '.' : '');
    $('#dePrueba').hidden = false;
  }
  function pintar() {
    $('#pjInst').innerHTML = P.svg({ saco: colorSel });
    document.querySelectorAll('#colores button').forEach(function (b) { b.classList.toggle('on', b.dataset.c === colorSel); });
    document.querySelectorAll('#voces button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === voz); });
  }
  $('#colores').onclick = function (e) { var b = e.target.closest('button'); if (b) { colorSel = b.dataset.c; pintar(); } };
  $('#voces').onclick = function (e) { var b = e.target.closest('button'); if (b) { voz = b.dataset.v; pintar(); } };
  pintar();

  /* ---------- paso 2: dirección + diagnóstico ---------- */
  var sp = Q.get('s'), D = N.cargar();
  if (sp && N.RE_ID.test(sp)) $('#iUrl').value = N.urlDe(sp); else if (D && D.s) $('#iUrl').value = N.urlDe(D.s);
  var NOM = { ok: 'Correcto', mal: 'Falta', aviso: 'Revisar', '': 'Pendiente' }, ESTADO = null, ID = '', vuelta = 0;
  function fila(t, e, det) { return '<div class="estado-fila"><span>' + esc(t) + (det ? '<small>' + esc(det) + '</small>' : '') + '</span><span class="marca-estado ' + (e === 'aviso' ? 'revisar' : e || '') + '">' + NOM[e || ''] + '</span></div>'; }
  function verificar() {
    var mia = ++vuelta, d = $('#diagnostico'), pasos = [], resto = ['Tu asistente responde', 'Es el script ASISTENTE PERSONAL', 'Versión', 'Es tu copia (no la muestra)', 'Instalación'];
    ID = N.idDe($('#iUrl').value); ESTADO = null;
    $('#paso3').classList.add('oculto'); $('#listo').classList.add('oculto'); $('#resultado').textContent = ''; $('#resultado').className = 'resultado';
    function pintarD() { d.innerHTML = pasos.join(''); }
    if (!ID) { pasos.push(fila('Dirección', 'mal', 'Debe empezar con https://script.google.com/macros/s/ y terminar en /exec.')); resto.forEach(function (t) { pasos.push(fila(t, '')); }); return pintarD(); }
    pasos.push(fila('Dirección', 'ok'), fila('Tu asistente responde', '', 'Comprobando…')); pintarD();
    $('#btnRevisar').disabled = true;
    N.get(ID, { accion: 'estado' }, 25000).then(function (e) {
      if (mia !== vuelta) return; $('#btnRevisar').disabled = false;
      if (!e || !e.ok) throw new Error('respuesta');
      pasos[1] = fila('Tu asistente responde', 'ok');
      if (e.sistema !== C.SISTEMA) { pasos.push(fila('Es el script ASISTENTE PERSONAL', 'mal', 'Esa dirección es de otro sistema. Usa la de TU copia del asistente.')); return pintarD(); }
      pasos.push(fila('Es el script ASISTENTE PERSONAL', 'ok'));
      var viejo = versionMenor(e.version, C.SCRIPT_MIN || C.VERSION), aviso12 = !viejo && C.SCRIPT_ACTUAL && versionMenor(e.version, C.SCRIPT_ACTUAL);
      pasos.push(fila('Versión ' + e.version, viejo ? 'mal' : aviso12 ? 'aviso' : 'ok', viejo ? 'Tu copia es más vieja que esta página (' + C.VERSION + '). Escríbenos por WhatsApp y te ayudamos.' : aviso12 ? 'Funciona. Para guardar en tu Drive lo nuevo (servicios, vehículo, estudios, trabajo) hay que actualizarla a la ' + C.SCRIPT_ACTUAL + ': te ayudamos por WhatsApp.' : ''));
      if (e.muestra) { pasos.push(fila('Es tu copia (no la muestra)', 'mal', 'Esta es la hoja MUESTRA de IASYN. Toca «Copiar mi asistente» (paso 1) y usa TU copia.')); return pintarD(); }
      pasos.push(fila('Es tu copia (no la muestra)', 'ok', e.hoja));
      ESTADO = e;
      if (e.instalado) {
        pasos.push(fila('Instalación', 'ok', 'Ya está instalado: ' + (e.asistente || '') + ' para ' + (e.nombre || '')));
        pintarD(); $('#resultado').textContent = '✓ Tu asistente ya está instalado'; $('#resultado').classList.add('ok');
        mostrarListo({ cfg: { asistente: e.asistente, nombre: e.nombre }, hoja: e.hoja }, false);
        amarrar(); /* 1.4.0: si la licencia está suelta, la conecta sola */
        return;
      }
      pasos.push(fila('Instalación', viejo ? 'aviso' : '', viejo ? 'Primero hay que actualizar tu copia.' : 'Falta solo el paso 3, aquí abajo 👇')); /* 1.4.0: «Pendiente» neutro, no «Revisar» */
      pintarD();
      if (!viejo) { $('#paso3').classList.remove('oculto'); setTimeout(function () { $('#paso3').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 200); }
    }).catch(function () {
      if (mia !== vuelta) return; $('#btnRevisar').disabled = false;
      pasos[1] = fila('Tu asistente responde', 'mal', 'No responde. Revisa que esté publicado como «Aplicación web», con acceso «Cualquier usuario», que hayas tocado Autorizar, y que la dirección esté completa (termina en /exec).');
      resto.slice(1).forEach(function (t) { pasos.push(fila(t, '')); }); pintarD();
    });
  }
  $('#btnRevisar').onclick = verificar;
  /* 1.4.0 · solo revisa si la dirección cambió (antes, al pasar a la casilla siguiente se cerraba y abría el paso 3) */
  function siCambio() { if (ESTADO && N.idDe($('#iUrl').value) === ID) return; verificar(); }
  $('#iUrl').addEventListener('change', siCambio);
  $('#iUrl').addEventListener('paste', function () { setTimeout(siCambio, 50); });
  /* 1.4.0 · se revisa sola al terminar de pegar o escribir (sin tocar «Comprobar») */
  $('#iUrl').addEventListener('input', function () { clearTimeout(verificar.t); if (/\/exec\s*$/.test(this.value)) verificar.t = setTimeout(siCambio, 400); });
  if ($('#iUrl').value) verificar();
  validarLic(0);

  /* ---------- paso 3: datos + clave → confirmar → instalar ---------- */
  var instalando = false, pedido = null;
  $('#paso3').onsubmit = function (ev) {
    ev.preventDefault();
    var v = function (id) { return $(id).value.trim(); }, clave = $('#iClave').value;
    var malo = !LIC.ok ? 'Primero tu licencia (arriba, 🔑): pega tu código IAS-… y espera el ✅.' : !ESTADO ? 'Primero comprueba la dirección (paso 2).' : !v('#iNom') ? 'Escribe cómo te llamo.' : clave.length < 6 ? 'La clave debe tener al menos 6 letras o números.' :
      clave !== $('#iClave2').value ? 'Las dos claves no son iguales.' : !$('#iAcepto').checked ? 'Para instalar acepta el aviso de privacidad.' : '';
    if (malo) { aviso(malo); return; }
    pedido = { cfg: { asistente: v('#iAsis') || 'Max', nombre: v('#iNom').split(' ')[0], levanta: $('#iLev').value, entra: $('#iEnt').value, sale: $('#iSal').value, color: colorSel, voz: voz,
      whatsapp: v('#iWa').replace(/\D/g, ''), calendario_google: $('#iCal').checked ? 'sí' : 'no' }, clave: clave };
    $('#confTexto').innerHTML = '<div><span>Hoja</span><b>' + esc(ESTADO.hoja) + '</b></div><div><span>Asistente</span><b>' + esc(pedido.cfg.asistente) + ' para ' + esc(pedido.cfg.nombre) + '</b></div><div><span>Google Calendar</span><b>' + ($('#iCal').checked ? 'Sí' : 'No') + '</b></div><div><span>Dirección</span><b>…' + esc(ID.slice(-10)) + '/exec</b></div>';
    $('#confirma').hidden = false;
  };
  function cerrarConf() { $('#confirma').hidden = true; }
  $('#confNo').onclick = cerrarConf; $('#confNo2').onclick = cerrarConf;
  $('#confSi').onclick = function () {
    if (instalando || !pedido) return; instalando = true; cerrarConf();
    var b = $('#btnInstalar'); b.disabled = true; b.textContent = 'Revisando…';
    function fin() { instalando = false; b.disabled = false; b.textContent = 'Instalar mi asistente ✨'; }
    /* protección IASYN 2: revisar el estado JUSTO antes; nunca reinstalar */
    N.get(ID, { accion: 'estado' }, 25000).then(function (e) {
      if (!e || !e.ok || e.sistema !== C.SISTEMA) throw new Error('estado');
      if (e.instalado) { fin(); aviso('Tu asistente ya estaba instalado: no cambié nada.'); verificar(); return; }
      if (e.muestra) { fin(); aviso('Esa es la hoja muestra: usa tu copia.'); verificar(); return; }
      b.textContent = 'Instalando… (puede tardar 30 segundos)';
      return N.post(ID, { accion: 'instalar', cfg: pedido.cfg, clave: pedido.clave, equipo: N.equipo() }, 90000).then(function (r) {
        fin();
        if (r && r.yaInstalado) { aviso(r.mensaje); verificar(); return; }
        if (!r || !r.ok) { aviso((r && r.mensaje) || 'No se pudo instalar. Inténtalo otra vez.'); return; }
        $('#iClave').value = ''; $('#iClave2').value = ''; pedido = null;
        var st = { v: 1, modo: 'drive', s: ID, token: r.token, cfg: null, rec: [], notas: [], cola: [], avisados: {}, stats: { avisos: 0, creados: 0 } };
        N.aplicarServidor(st, r); N.guardar(st);
        $('#paso3').classList.add('oculto');
        instaladoOk();
        mostrarListo(r, true);
        amarrar();
      });
    }).catch(function () {
      /* 1.4.0 · Google tardó o cortó: NO es error; reviso cada 5 s hasta 3 min si ya quedó instalado */
      b.textContent = 'Google está tardando… sigo revisando (no cierres)'; var n = 0;
      (function revisar() {
        N.get(ID, { accion: 'estado' }, 20000).then(function (e) {
          if (e && e.ok && e.instalado) { fin(); $('#paso3').classList.add('oculto'); instaladoOk(); mostrarListo({ cfg: { asistente: e.asistente, nombre: e.nombre }, hoja: e.hoja }, true); amarrar(); return; }
          throw new Error('aun');
        }).catch(function () {
          if (++n < 36) return setTimeout(revisar, 5000);
          fin(); aviso('Google no terminó todavía. Espera un minuto y vuelve a abrir este enlace: si ya quedó, lo verás instalado.'); verificar();
        });
      })();
    });
  };

  /* 1.4.0 · al terminar, la revisión queda en ✅ (nada de «Revisar» en rojo) */
  function instaladoOk() {
    var filas = document.querySelectorAll('#diagnostico .estado-fila'), u = filas[filas.length - 1];
    if (u) u.outerHTML = fila('Instalación', 'ok', 'Instalado ahora mismo');
    $('#resultado').textContent = '✓ Tu asistente quedó instalado'; $('#resultado').className = 'resultado ok';
  }

  /* ---------- ¡Listo! + resumen para guardar ---------- */
  function enlace() { return location.origin + location.pathname.replace(/[^\/]*$/, '') + 'index.html?s=' + ID + (LIC.ok && LIC.codigo ? '&l=' + encodeURIComponent(LIC.codigo) : ''); } /* 1.9.0 · la licencia viaja en el enlace: la app la revisa al usarse */
  function mostrarListo(r, nuevo) {
    var c = r.cfg || {}, f = new Date();
    $('#resumen').innerHTML = '<div><span>Asistente</span><b>' + esc(c.asistente || '') + '</b></div><div><span>Para</span><b>' + esc(c.nombre || '') + '</b></div>' +
      '<div><span>Hoja en tu Drive</span><b>' + esc(r.hoja || '') + '</b></div>' +
      (nuevo ? '<div><span>Instalado</span><b>' + f.toLocaleDateString('es-EC') + ' ' + f.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' }) + '</b></div><div><span>Google Calendar</span><b>' + (/^s/i.test(c.calendario_google || '') ? 'Sí' : 'No') + '</b></div>' : '') +
      (LIC.ok ? '<div id="resLic"></div>' : '') +
      '<div><span>Versión</span><b>' + esc(C.VERSION) + '</b></div><div><span>Tu enlace</span><b>' + esc(enlace()) + '</b></div>';
    $('#btnAbrir').href = 'index.html?s=' + encodeURIComponent(ID) + (LIC.ok && LIC.codigo ? '&l=' + encodeURIComponent(LIC.codigo) : '');
    $('#btnAbrir').textContent = nuevo ? 'Abrir mi asistente ➜' : 'Entrar a mi asistente ➜';
    $('#listo').classList.remove('oculto'); pintarLicListo();
    if (nuevo) setTimeout(function () { $('#listo').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150);
  }
  $('#btnEnlace').onclick = function () { var u = enlace(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { aviso('Enlace copiado. Ábrelo en tu otro teléfono y escribe tu clave.'); }, function () { aviso(u); }); };
  $('#btnImprimir').onclick = function () { window.print(); };
  window.__inst = { verificar: verificar, lic: function () { return LIC; } };
})();
