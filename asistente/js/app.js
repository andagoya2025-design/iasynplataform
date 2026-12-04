/* IASYN · Asistente Personal · 1.1.0 (04/12/2026) · sin IA pagada
   DOS MODOS (la misma app para todos):
   · PRUEBA 3 DÍAS: todo se guarda SOLO en este teléfono (localStorage «iasyn_asistente_prueba_v1»). Sin Drive ni script.
   · DRIVE (cliente): sus datos en SU Google Drive (script «ASISTENTE PERSONAL», js/nube.js). Funciona sin internet y sincroniza.
     Se activa con ?s=ID-DEL-SCRIPT (enlace personal) o si este teléfono ya entró antes. Pide la clave del dueño una vez.
   ?dia=3 → pantalla del día 3 (prueba) · ?reiniciar=1 → borra la prueba · ?depurar=1 → registro del micrófono */
(function () {
  'use strict';
  var CONF = window.ASIS_CONFIG || {}, VERSION = CONF.VERSION || '1.1.0', CLAVE = 'iasyn_asistente_prueba_v1', DIAS_PRUEBA = 3;
  var WHATSAPP = CONF.WHATSAPP || '593986535080'; /* respaldo de ventas (js/config.js de la plataforma) */
  var F = window.AsisFechas, VOZ = window.AsisVoz, P = window.AsisPersonaje, N = window.AsisNube;
  var M = window.AsisMotor(window.ASIS_BASE, [], window.ASIS_SINONIMOS);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var Q = new URLSearchParams(location.search);
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- datos (solo en el teléfono) ---------- */
  var S = null, MODO = 'prueba';
  function leerDatos() { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } }
  function guardar() { try { localStorage.setItem(MODO === 'drive' ? N.CLAVE : CLAVE, JSON.stringify(S)); } catch (e) { aviso('No pude guardar en este teléfono (¿modo incógnito?)'); } }
  if (Q.get('reiniciar') === '1') { try { localStorage.removeItem(CLAVE); } catch (e) {} history.replaceState(null, '', location.pathname); }
  S = leerDatos();
  /* modo DRIVE: enlace personal ?s=… o un teléfono que ya entró */
  (function () {
    var sp = Q.get('s'), D = N.cargar();
    if (sp && N.RE_ID.test(sp) && (!D || D.s !== sp)) D = { v: 1, modo: 'drive', s: sp, token: '', cfg: null, rec: [], notas: [], cola: [], avisados: {}, stats: { avisos: 0, creados: 0 } };
    if (D && D.s) { MODO = 'drive'; S = D; S.avisados = S.avisados || {}; S.stats = S.stats || { avisos: 0, creados: 0 }; S.rec = S.rec || []; S.notas = S.notas || []; S.cola = S.cola || []; N.guardar(S); }
  })();
  /* cada cambio va también a la nube (solo en modo Drive; en la prueba no hace nada) */
  var tSync = null;
  function nube(t, op, o) { if (MODO !== 'drive') return; N.encolar(S, t, op, o); guardar(); clearTimeout(tSync); tSync = setTimeout(sincronizar, 700); }
  var estadoNube = 'ok';
  function sincronizar() { if (MODO !== 'drive' || !S.token) return; N.sincronizar(S, { estado: function (e) { estadoNube = e; pintarDias(); if (e === 'clave') pedirClave('Tu clave cambió o tu sesión terminó. Escríbela otra vez.'); },
    datos: function () { if (!$('#app').hidden) { pintarHoy(); refrescarCfg(); } } }); }

  function aviso(t) { var a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.classList.remove('ver'); }, 3800); }
  function nid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function A() { return S && S.cfg ? S.cfg.asis : 'Max'; }

  /* ---------- navegador dentro de Facebook / WhatsApp ---------- */
  if (VOZ.DENTRO_APP) { $('#dentroApp').hidden = false; }
  $('#copiarEnlace').onclick = function () { var u = location.href.split('?')[0]; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { aviso('Enlace copiado. Pégalo en Chrome o Safari'); }, function () { aviso(u); }); };

  /* ---------- pantalla 1: crear ---------- */
  var colorSel = '#1f2a44', generoVoz = 'hombre';
  function pintarCreador() {
    $('#pjCrear').innerHTML = P.svg({ saco: colorSel });
    document.querySelectorAll('#colores button').forEach(function (b) { b.classList.toggle('on', b.dataset.c === colorSel); });
    document.querySelectorAll('#voces button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === generoVoz); });
  }
  $('#colores').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; colorSel = b.dataset.c; pintarCreador(); };
  $('#voces').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; generoVoz = b.dataset.v; pintarCreador();
    if (generoVoz !== 'no') { VOZ.genero(generoVoz === 'mujer' ? 'mujer' : 'hombre'); VOZ.silencio = false; VOZ.hablar('Hola, así suena mi voz'); } };
  $('#fCrear').onsubmit = function (e) {
    e.preventDefault();
    var asis = $('#cAsis').value.trim() || 'Max', nom = $('#cNom').value.trim(), lev = $('#cLev').value || '06:00', ent = $('#cEnt').value, sal = $('#cSal').value;
    if (!nom) { aviso('Escribe cómo te llamo'); $('#cNom').focus(); return; }
    if (enAjustes) { guardarAjustes({ asis: asis.slice(0, 20), nombre: nom.split(' ')[0].slice(0, 24), levanta: $('#cLev').value, entra: ent, sale: sal, color: colorSel, voz: generoVoz, whatsapp: ($('#cWa').value || '').replace(/\D/g, '').slice(0, 13) }); return; }
    if (!$('#cAcepto').checked) { aviso('Para crear tu asistente acepta el aviso de privacidad'); return; }
    S = { v: 1, cfg: { asis: asis.slice(0, 20), nombre: nom.split(' ')[0].slice(0, 24), levanta: lev, entra: ent, sale: sal, color: colorSel, voz: generoVoz, creado: Date.now(), whatsapp: ($('#cWa').value || '').replace(/\D/g, '').slice(0, 13) }, rec: [], notas: [], avisados: {}, stats: { avisos: 0, creados: 0 } };
    guardar();
    VOZ.genero(generoVoz === 'mujer' ? 'mujer' : 'hombre'); VOZ.silencio = generoVoz === 'no';
    abrirApp(true);
  };

  /* ---------- pantalla 2: el asistente ---------- */
  var pendiente = null, ultimoPorVoz = false;
  var abierta = false;
  function abrirApp(recienCreado) {
    $('#crear').hidden = true; $('#entrar').hidden = true; $('#app').hidden = false; abierta = true;
    document.body.classList.toggle('drive', MODO === 'drive');
    VOZ.genero(S.cfg.voz === 'mujer' ? 'mujer' : 'hombre'); VOZ.silencio = S.cfg.voz === 'no';
    $('#pjApp').innerHTML = P.svg({ saco: S.cfg.color });
    $('#tNombre').textContent = A();
    $('#entrada').placeholder = 'Escríbele a ' + A() + '…';
    pintarDias(); pintarHoy();
    var saludo = saludoHoy();
    decir(saludo.html, saludo.voz, recienCreado ? null : [['🔊 Escuchar', 'escuchar-saludo']]);
    if (recienCreado) { saludar(); VOZ.hablar(saludo.voz); }
    else saludar();
    if (!recienCreado && !VOZ.puedeOir) decir('🎙️ Para hablarme usa el micrófono de tu teclado: toca la cajita de abajo y luego el 🎙️ del teclado.');
    if (!abrirApp.reloj) { revisarAvisos(); abrirApp.reloj = setInterval(revisarAvisos, 15000); }
    if (MODO === 'drive') { pintarMenu(); sincronizar(); if (!abrirApp.nubeReloj) abrirApp.nubeReloj = setInterval(function () { if (!document.hidden) sincronizar(); }, 90000); setTimeout(ofrecerPrueba, recienCreado ? 2500 : 1200); return; }
    if (diasRestantes() <= 0 || Q.get('dia') === '3') setTimeout(abrirDia3, recienCreado ? 1500 : 600);
  }
  function diasRestantes() { return Math.max(0, DIAS_PRUEBA - Math.floor((Date.now() - S.cfg.creado) / 86400000)); }
  function pintarDias() {
    if (MODO === 'drive') { var pend = (S.cola || []).length; $('#tSub').textContent = estadoNube === 'guardando' ? 'Tu asistente · ⏳ Guardando en tu Drive…' : estadoNube === 'sin-internet' ? 'Tu asistente · 📴 Sin internet' + (pend ? ' · se guarda al volver' : '') : estadoNube === 'error' ? 'Tu asistente · ⚠️ No pude guardar' + (pend ? ' (' + pend + ' pendiente' + (pend > 1 ? 's' : '') + ')' : '') + ' · reintento solo' : estadoNube === 'clave' ? 'Tu asistente · 🔑 Escribe tu clave' : 'Tu asistente · ☁️ En tu Google Drive'; return; }
    var d = diasRestantes(); $('#tSub').textContent = d > 1 ? 'Tu asistente · Prueba: quedan ' + d + ' días' : d === 1 ? 'Tu asistente · Prueba: último día' : 'Tu prueba terminó'; }
  function saludar() { var s = $('#pjApp svg'); if (!s) return; s.classList.add('saluda'); setTimeout(function () { s.classList.remove('saluda'); }, 2600); }
  VOZ.onHabla = function (si) { var s = $('#pjApp svg'); if (s) s.classList.toggle('habla', si); };

  function franjaSaludo() { var h = new Date().getHours(); return h < 12 ? '☀️ ¡Buenos días' : h < 19 ? '🌤️ ¡Buenas tardes' : '🌙 ¡Buenas noches'; }
  function rutina() { var c = S.cfg, L = [];
    if (c.levanta) L.push({ id: 'r-lev', texto: 'Levantarte', cuando: hoyA(c.levanta), rep: 'diario', rutina: 1 });
    if (c.entra) L.push({ id: 'r-ent', texto: 'Entrar al trabajo', cuando: hoyA(c.entra), rep: 'lab', rutina: 1 });
    if (c.sale) L.push({ id: 'r-sal', texto: 'Salir del trabajo', cuando: hoyA(c.sale), rep: 'lab', rutina: 1 });
    return L; }
  function hoyA(hm) { var d = new Date(S.cfg.creado); var p = String(hm).split(':'); d.setHours(+p[0], +p[1] || 0, 0, 0); return d.toISOString(); }
  function delDia(dia) {
    var L = [];
    rutina().concat(S.rec.filter(function (r) { return !r.hecho; })).forEach(function (r) { var h = F.ocurreEl(r, dia); if (h) L.push({ r: r, hora: h }); });
    return L.sort(function (a, b) { return a.hora.localeCompare(b.hora); });
  }
  function saludoHoy() {
    var L = delDia(new Date()), n = L.length, c = S.cfg;
    var html = franjaSaludo() + ', ' + esc(c.nombre) + '! ' + (n ? 'Hoy tienes <b>' + n + (n === 1 ? ' cosa' : ' cosas') + '</b>.' : 'Hoy no tienes nada anotado.');
    var voz = franjaSaludo().replace(/^\W+/, '') + ', ' + c.nombre + '. ' + (n ? 'Hoy tienes ' + n + (n === 1 ? ' cosa: ' : ' cosas: ') + L.slice(0, 4).map(function (x) { return x.r.texto + ' a las ' + x.hora; }).join(', ') + '.' : 'Hoy no tienes nada anotado. Dime, por ejemplo: recuérdame pagar la luz el 15.');
    return { html: html, voz: voz };
  }
  function pintarHoy() {
    var L = delDia(new Date()), ahora = F.pad(new Date().getHours()) + ':' + F.pad(new Date().getMinutes());
    $('#hoyLista').innerHTML = L.length ? L.map(function (x) { return '<li class="' + (x.hora < ahora ? 'paso' : '') + '"><span class="hora">' + x.hora + '</span><span>' + esc(x.r.texto) + (x.r.rep ? ' <small>🔁</small>' : '') + '</span></li>'; }).join('')
      : '<li class="vacio">Nada para hoy. Prueba: «recuérdame llamar a mamá a las 7 de la noche»</li>';
    $('#hoyTit').textContent = 'Hoy · ' + F.NDIA[new Date().getDay()] + ' ' + new Date().getDate();
  }

  /* ---------- conversación ---------- */
  function decir(html, voz, botones, yo) {
    var c = $('#chat'), d = document.createElement('div'); d.className = yo ? 'yo' : 'globo';
    d.innerHTML = html + (botones && botones.length ? '<div class="acc">' + botones.map(function (b) { return b[2] ? '<a href="' + esc(b[2]) + '" target="_blank" rel="noopener" data-a="' + b[1] + '">' + b[0] + '</a>' : '<button type="button" data-a="' + b[1] + '"' + (b[3] ? ' data-x="' + esc(b[3]) + '"' : '') + '>' + b[0] + '</button>'; }).join('') + '</div>' : '');
    c.appendChild(d); while (c.children.length > 40) c.removeChild(c.firstChild);
    d.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }
  function responder(html, voz, botones, seguirEscuchando) {
    decir(html, voz, botones);
    VOZ.hablar(voz || html.replace(/<[^>]+>/g, ''), function () { if (seguirEscuchando && ultimoPorVoz && VOZ.puedeOir && VOZ.fallosSeguidos < 2) escuchar(); });
  }

  /* quitar del texto la orden y la fecha para quedarnos con «qué» */
  var RE_ORDEN = /^\s*(oye\s+)?(por\s*favor\s+)?(recu[eé]rdame|recordarme|recordar|av[ií]same|no me dejes olvidar|ponme un recordatorio( para| de)?|pon un recordatorio( para| de)?|agenda(me)?|tengo que|debo|necesito)\s+(que\s+|de\s+|para\s+)?/i;
  var RE_FECHA = [/\b(todos los d[ií]as|todas las (ma[nñ]anas|tardes|noches)|cada d[ií]a|a diario|diariamente|de lunes a viernes|entre semana|cada (lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?|semana|mes)|todos los (lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados|domingos|meses))\b/gi,
    /\b(en|dentro de)\s+(\d{1,3}|un|una|dos|tres|cuatro|cinco|diez|quince|veinte|treinta|cuarenta|media)\s+(minutos?|min|horas?)\b/gi,
    /\b(pasado\s+)?ma[nñ]ana\b(?!\s+(temprano))/gi, /\b(hoy|esta (tarde|noche|ma[nñ]ana))\b/gi,
    /\b(el\s+)?(pr[oó]ximo\s+)?(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)(\s+\d{1,2})?\b/gi,
    /\b(el|d[ií]a)\s+\d{1,2}(\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre))?\b/gi,
    /\b(el|d[ií]a)\s+(primero|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|diecis[eé]is|diecisiete|dieciocho|diecinueve|veinte|veinti\w+|treinta( y uno)?)\b/gi,
    /\b(a\s+las?|tipo|como\s+a\s+las|para\s+las|desde\s+las)\s+(\d{1,2}([:.]\d{2})?|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|diecis[eé]is|diecisiete|dieciocho|diecinueve|veinte)(\s+(y\s+media|y\s+cuarto|menos\s+cuarto|horas|hrs|h|am|pm))?\b/gi,
    /\b\d{1,2}[:.]\d{2}(\s*(am|pm|horas|hrs|h))?\b/gi, /\b\d{1,2}\s*(am|pm|horas|hrs)\b/gi,
    /\b(de|en|por)\s+la\s+(ma[nñ]ana|tarde|noche|madrugada)\b/gi, /\bal\s+mediod[ií]a\b|\bmediod[ií]a\b/gi];
  function queTexto(orig) {
    var t = ' ' + String(orig).replace(RE_ORDEN, '') + ' ';
    RE_FECHA.forEach(function (re) { t = t.replace(re, ' '); });
    t = t.replace(/\s+/g, ' ').replace(/^\s*(que|de|para)\s+/i, '').replace(/\s+(el|a|de|para|que|y|la)\s*$/i, '').replace(/[.,;:!¡¿?]+$/g, '').trim();
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
  }

  function crearRecordatorio(texto, o, orig) {
    var cuando = F.proxima(o, '09:00'), r = { id: nid(), texto: texto.slice(0, 120), cuando: cuando.toISOString(), rep: o.rep || null, hecho: false, creado: Date.now() };
    S.rec.push(r); S.stats.creados++; guardar(); nube('rec', 'guardar', r); pintarHoy();
    var sinHora = !o.hora && !o.enMin;
    var html = '✅ Listo. ' + esc(F.bonito(cuando, r.rep)).replace(/^./, function (c) { return c.toUpperCase(); }) + ' te recuerdo <b>' + esc(r.texto.charAt(0).toLowerCase() + r.texto.slice(1)) + '</b>.' + (sinHora ? '<br><small>Puse las 09:00. Si quieres otra hora dime, por ejemplo, «a las 7».</small>' : '');
    if (sinHora) pendiente = { tipo: 'hora', id: r.id };
    var calAuto = MODO === 'drive' && S.cfg.cal;
    if (calAuto) html += '<br><small>📅 Se pone solo en tu Google Calendar: te avisa aunque me cierres.</small>';
    responder(html, 'Listo. ' + F.bonito(cuando, r.rep) + ' te recuerdo ' + r.texto + '.', (calAuto ? [] : [['📅 Google Calendar', 'gcal', gcal(r)]]).concat([['📲 Calendario del teléfono', 'ics', null, r.id], ['↩️ Deshacer', 'deshacer', null, r.id]]));
  }
  function anotar(texto) {
    var t = texto.replace(/^\s*(oye\s+)?(anota|an[oó]tame|apunta|ap[uú]ntame|guarda|escribe|nota)(\s+(que|una nota|en mis notas|esto))?[:,]?\s*/i, '').trim();
    if (!t) { pendiente = { tipo: 'nota' }; responder('📝 ¿Qué quieres que anote?', '¿Qué quieres que anote?', null, true); return; }
    S.notas.unshift({ id: nid(), texto: t.slice(0, 400), fecha: Date.now() }); guardar(); nube('nota', 'guardar', S.notas[0]);
    responder('📝 Anotado: «' + esc(t) + '». Dime «mis notas» para verlas.', 'Anotado.');
  }
  function listar(dia, titulo) {
    var L = delDia(dia);
    if (!L.length) { responder(titulo + ' no tienes nada anotado.', titulo + ' no tienes nada anotado.'); return; }
    responder(titulo + ' tienes:<ul class="lst">' + L.map(function (x) { return '<li><b>' + x.hora + '</b> ' + esc(x.r.texto) + '</li>'; }).join('') + '</ul>',
      titulo + ' tienes: ' + L.map(function (x) { return x.r.texto + ' a las ' + x.hora; }).join(', ') + '.');
  }
  function ayuda() {
    responder('Esto es lo que puedo hacer:<ul class="lst"><li>⏰ «Recuérdame pagar la luz el 15»</li><li>🔁 «Recuérdame tomar agua todos los días a las 10»</li><li>📝 «Anota que el carro necesita aceite»</li><li>📋 «¿Qué tengo hoy?» · «¿Qué tengo mañana?»</li><li>🗒️ «Mis notas» · «Mis recordatorios»</li><li>↩️ «Borra el último»</li></ul>',
      'Puedo recordarte cosas, anotar lo que me digas y decirte lo que tienes cada día. Por ejemplo: recuérdame pagar la luz el 15.');
  }

  function procesar(texto, porVoz, alts) {
    texto = String(texto || '').trim(); if (!texto) return;
    ultimoPorVoz = !!porVoz;
    decir(esc(texto), null, null, true);
    var n = M.norm(texto);
    /* respuesta a una pregunta pendiente */
    var esOrden = /^(oye )?(por favor )?(recuerdame|recordarme|recordar|avisame|anota|anotame|apunta|apuntame|borra|mis |que tengo|no me dejes olvidar|pon(me)? un recordatorio)\b/.test(n);
    if (pendiente && esOrden && pendiente.tipo !== 'nota') pendiente = null; /* una orden nueva cancela la pregunta pendiente */
    if (pendiente) {
      var p = pendiente; pendiente = null;
      if (p.tipo === 'hora') { var oh = F.leer(n); if (oh.hora || F.tieneFecha(oh)) { var r0 = S.rec.find(function (x) { return x.id === p.id; }); if (r0) { var d0 = new Date(r0.cuando); var nueva = F.proxima(Object.assign({ fecha: oh.fecha || (oh.dsem === undefined && !oh.dmes ? F.iso(d0) : undefined) }, oh), oh.hora || F.pad(d0.getHours()) + ':' + F.pad(d0.getMinutes())); r0.cuando = nueva.toISOString(); if (oh.rep) r0.rep = oh.rep; guardar(); nube('rec', 'guardar', r0); pintarHoy(); responder('👌 Cambiado: ' + esc(F.bonito(nueva, r0.rep)) + '.', 'Cambiado: ' + F.bonito(nueva, r0.rep) + '.'); return; } } }
      if (p.tipo === 'cuando') { var oc = F.leer(n); if (F.tieneFecha(oc) || oc.hora) { crearRecordatorio(p.texto, oc, texto); return; } if (/^(no|nada|cancela|olvidalo|dejalo)\b/.test(n)) { responder('Está bien, no lo guardo.', 'Está bien.'); return; } }
      if (p.tipo === 'que') { var o2 = p.o; crearRecordatorio(queTexto(texto) || texto, o2, texto); return; }
      if (p.tipo === 'nota' && !/^(no|nada|cancela)\b/.test(n)) { anotar('anota ' + texto); return; }
      if (p.tipo === 'borrar') { if (/^(si|claro|dale|ok|borra|borralo|de una)\b/.test(n)) { if (MODO === 'drive') panelBorrar(); else borrarTodo(); return; } responder('Perfecto, no borré nada.', 'No borré nada.'); return; }
    }
    /* órdenes directas */
    if (/^(oye )?(por favor )?(recuerdame|recordarme|recordar|avisame|no me dejes olvidar|pon(me)? un recordatorio|agendame|tengo que|debo|necesito)\b/.test(n) || /\b(recuerdame|avisame)\b/.test(n)) {
      var o = F.leer(n), que = queTexto(texto);
      if (!que) { pendiente = { tipo: 'que', o: o }; responder('¿Qué quieres que te recuerde?', '¿Qué quieres que te recuerde?', null, true); return; }
      if (!F.tieneFecha(o) && !o.hora) { pendiente = { tipo: 'cuando', texto: que }; responder('⏰ ¿Cuándo te recuerdo <b>' + esc(que.toLowerCase()) + '</b>? Por ejemplo: «mañana a las 8» o «el 15».', '¿Cuándo te lo recuerdo?', [['Hoy en 1 hora', 'rapido', null, 'en una hora'], ['Mañana 8:00', 'rapido', null, 'mañana a las 8'], ['Todos los días', 'rapido', null, 'todos los días a las 8']], true); return; }
      crearRecordatorio(que, o, texto); return;
    }
    if (/^(oye )?(anota|anotame|apunta|apuntame|guarda que|escribe que|nota)\b/.test(n)) { anotar(texto); return; }
    var mb = /^(borra|borrar|elimina|quita|ya (hice|pague|llame|compre|termine)|listo)\s+(el recordatorio de |la nota de |el de |la de )?(.{3,})$/.exec(n);
    if (mb && !/^(el ultimo|lo ultimo)$/.test(mb[4])) { borrarPorTexto(mb[4], /^(ya|listo)/.test(mb[1])); return; }
    var res = M.buscar(n);
    if (res && res.dudas) { decir('¿Quisiste decir…?', null, res.dudas.map(function (b) { return [b.p[0].charAt(0).toUpperCase() + b.p[0].slice(1), 'rapido', null, b.p[0]]; })); VOZ.hablar('No te entendí bien. ¿Quisiste decir alguna de estas?'); return; }
    if (res && res.saludo) { var sh = saludoHoy(); responder(sh.html, sh.voz); saludar(); return; }
    if (res && res.id) { ejecutar(res); return; }
    responder('No te entendí 🤔. Prueba con «recuérdame…», «anota…» o «¿qué tengo hoy?». Si quieres, toca <b>Ayuda</b>.', 'No te entendí. Prueba con recuérdame, anota, o qué tengo hoy.', [['❓ Ayuda', 'rapido', null, 'que puedes hacer']]);
  }
  function ejecutar(r) {
    var hoy = new Date(), man = new Date(); man.setDate(hoy.getDate() + 1);
    switch (r.id) {
      case 'cmd-hoy': listar(hoy, 'Hoy'); return;
      case 'cmd-manana': listar(man, 'Mañana'); return;
      case 'cmd-semana': var html = '', vz = []; for (var i = 0; i < 7; i++) { var d = new Date(); d.setDate(d.getDate() + i); var L = delDia(d).filter(function (x) { return !x.r.rutina; }); if (L.length) { var nom = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : F.NDIA[d.getDay()].replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + d.getDate(); html += '<li><b>' + nom + ':</b> ' + L.map(function (x) { return x.hora + ' ' + esc(x.r.texto); }).join(' · ') + '</li>'; vz.push(nom + ': ' + L.map(function (x) { return x.r.texto; }).join(', ')); } }
        responder(html ? 'Esta semana:<ul class="lst">' + html + '</ul>' : 'Esta semana no tienes recordatorios (aparte de tu rutina).', vz.length ? 'Esta semana: ' + vz.join('. ') : 'Esta semana no tienes recordatorios.'); return;
      case 'cmd-recs': var R = S.rec.filter(function (x) { return !x.hecho; }); responder(R.length ? 'Tus recordatorios:<ul class="lst">' + R.map(function (x) { return '<li>' + esc(x.texto) + ' · <small>' + esc(F.bonito(new Date(x.cuando), x.rep)) + '</small> <button type="button" class="mini" data-a="borrar" data-x="' + x.id + '">🗑️</button></li>'; }).join('') + '</ul>' : 'Todavía no tienes recordatorios.', R.length ? 'Tienes ' + R.length + ' recordatorios.' : 'Todavía no tienes recordatorios.'); return;
      case 'cmd-notas': responder(S.notas.length ? 'Tus notas:<ul class="lst">' + S.notas.slice(0, 20).map(function (x) { return '<li>' + esc(x.texto) + ' <button type="button" class="mini" data-a="borrar-nota" data-x="' + x.id + '">🗑️</button></li>'; }).join('') + '</ul>' : 'Todavía no tienes notas. Dime «anota…».', S.notas.length ? 'Tienes ' + S.notas.length + ' notas. La última dice: ' + S.notas[0].texto : 'Todavía no tienes notas.'); return;
      case 'cmd-hora': var h = F.pad(hoy.getHours()) + ':' + F.pad(hoy.getMinutes()); responder('🕒 Son las ' + h + '.', 'Son las ' + h); return;
      case 'cmd-fecha': var f = 'Hoy es ' + F.NDIA[hoy.getDay()] + ' ' + hoy.getDate() + ' de ' + F.MESES[hoy.getMonth()] + ' de ' + hoy.getFullYear(); responder('📅 ' + f + '.', f); return;
      case 'cmd-borrar-ultimo': borrarUltimo(); return;
      case 'cmd-silencio': S.cfg.voz = 'no'; VOZ.silencio = true; guardar(); nube('cfg', 'guardar', { voz: 'no' }); decir('🔇 Listo, ya no hablo. Dime «activa la voz» cuando quieras.'); return;
      case 'cmd-voz': S.cfg.voz = S.cfg.voz === 'no' ? 'hombre' : S.cfg.voz; VOZ.silencio = false; guardar(); nube('cfg', 'guardar', { voz: S.cfg.voz }); responder('🔊 Voz activada.', 'Listo, ya puedo hablar.'); return;
      case 'cmd-ayuda': ayuda(); return;
    }
    var txt = String((MODO === 'drive' && TXT_DRIVE[r.id]) || r.r || '').replace(/\{A\}/g, A());
    responder(esc(txt), txt);
  }
  function borrarUltimo() { var r = S.rec.filter(function (x) { return !x.hecho; }).sort(function (a, b) { return b.creado - a.creado; })[0], nt = S.notas[0];
    if (r && (!nt || r.creado >= nt.fecha)) { S.rec = S.rec.filter(function (x) { return x !== r; }); guardar(); nube('rec', 'borrar', { id: r.id }); pintarHoy(); responder('🗑️ Borré el recordatorio «' + esc(r.texto) + '».', 'Borrado.'); }
    else if (nt) { S.notas.shift(); guardar(); nube('nota', 'borrar', { id: nt.id }); responder('🗑️ Borré la nota «' + esc(nt.texto) + '».', 'Borrada.'); }
    else responder('No hay nada que borrar.', 'No hay nada que borrar.'); }
  function borrarPorTexto(q, hecho) {
    var qq = M.norm(q), mejor = null, pts = 0;
    S.rec.forEach(function (r) { if (r.hecho) return; var t = M.norm(r.texto), w = qq.split(' ').filter(function (x) { return x.length > 2 && t.indexOf(x) >= 0; }).length; if (w > pts) { pts = w; mejor = r; } });
    if (!mejor) { responder('No encontré un recordatorio con «' + esc(q) + '». Dime «mis recordatorios» para verlos.', 'No lo encontré.'); return; }
    if (hecho && mejor.rep) { responder('👏 ¡Bien! «' + esc(mejor.texto) + '» se repite, así que lo dejo para la próxima vez.', 'Muy bien.'); return; }
    S.rec = S.rec.filter(function (x) { return x !== mejor; }); guardar(); nube('rec', 'borrar', { id: mejor.id }); pintarHoy();
    responder(hecho ? '👏 ¡Bien hecho! Quité «' + esc(mejor.texto) + '».' : '🗑️ Borré «' + esc(mejor.texto) + '».', hecho ? 'Bien hecho.' : 'Borrado.');
  }
  function borrarTodo() { try { localStorage.removeItem(CLAVE); } catch (e) {} VOZ.callar(); location.href = location.pathname; }

  /* ---------- calendario ---------- */
  function fmtUTC(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function rrule(r) { var d = new Date(r.cuando); return r.rep === 'diario' ? 'RRULE:FREQ=DAILY' : r.rep === 'lab' ? 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' : r.rep === 'semanal' ? 'RRULE:FREQ=WEEKLY;BYDAY=' + ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][d.getDay()] : r.rep === 'mensual' ? 'RRULE:FREQ=MONTHLY;BYMONTHDAY=' + d.getDate() : ''; }
  function gcal(r) { var d = new Date(r.cuando), e = new Date(d.getTime() + 15 * 60000);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(r.texto) + '&dates=' + fmtUTC(d) + '/' + fmtUTC(e) + '&details=' + encodeURIComponent('Recordatorio de ' + A() + ' (IASYN)') + (rrule(r) ? '&recur=' + encodeURIComponent(rrule(r)) : ''); }
  function ics(r) { var d = new Date(r.cuando), e = new Date(d.getTime() + 15 * 60000), rr = rrule(r);
    var t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//IASYN//Asistente//ES', 'BEGIN:VEVENT', 'UID:' + r.id + '@iasyn', 'DTSTAMP:' + fmtUTC(new Date()), 'DTSTART:' + fmtUTC(d), 'DTEND:' + fmtUTC(e), 'SUMMARY:' + r.texto.replace(/[,;\\]/g, ' '), rr, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + r.texto.replace(/[,;\\]/g, ' '), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
    var a = document.createElement('a'); a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(t); a.download = 'recordatorio.ics'; document.body.appendChild(a); a.click(); a.remove(); }

  /* ---------- avisos mientras está abierto ---------- */
  function revisarAvisos() {
    if (!S) return; var ahora = new Date(), hoyK = F.iso(ahora), hm = F.pad(ahora.getHours()) + ':' + F.pad(ahora.getMinutes());
    delDia(ahora).forEach(function (x) { var k = hoyK + '|' + x.r.id; if (S.avisados[k]) return;
      var dif = (+hm.slice(0, 2) * 60 + +hm.slice(3)) - (+x.hora.slice(0, 2) * 60 + +x.hora.slice(3));
      if (dif >= 0 && dif <= 10) { S.avisados[k] = 1; S.stats.avisos++; guardar();
        decir('⏰ <b>' + esc(S.cfg.nombre) + ', es hora de:</b> ' + esc(x.r.texto), null, x.r.rutina ? null : [['✅ Listo', 'hecho', null, x.r.id]]);
        VOZ.hablar(S.cfg.nombre + ', es hora de: ' + x.r.texto); saludar();
        try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {}
        try { if (window.Notification && Notification.permission === 'granted') new Notification(A() + ' · ' + x.r.texto, { body: 'Es hora 🙂', icon: 'icono-192.png' }); } catch (e) {} } });
    Object.keys(S.avisados).forEach(function (k) { if (k.slice(0, 10) < hoyK) delete S.avisados[k]; });
    pintarHoy(); pintarDias();
  }

  /* ---------- micrófono ---------- */
  function estadoMic(tipo, txt) { var e = $('#estado'); e.className = 'estado ' + (tipo || ''); e.textContent = txt || ''; e.hidden = !txt; $('#mic').classList.toggle('oye', tipo === 'oye' || tipo === 'parcial'); if (tipo === 'teclado') { var i = $('#entrada'); i.focus(); } }
  function escuchar() {
    VOZ.escuchar({ estado: function (t, x) { estadoMic(t, t === 'parcial' ? '🟢 «' + String(x).slice(-36) + '»' : (t === 'oye' ? '🟢 ' : t === 'error' ? '🔒 ' : t === 'teclado' ? '🎙️ ' : '⏳ ') + x); },
      final: function (t, alts) { estadoMic('', ''); procesar(elegir(alts || [t]), true); },
      nada: function (m) { estadoMic('', ''); if (m === 'no-oyo') { estadoMic('pausa', VOZ.fallosSeguidos >= 2 ? '🎙️ Si no te escucho, usa el 🎙️ de tu teclado' : '🎤 No alcancé a escucharte. Toca 🎤 y habla enseguida'); setTimeout(function () { estadoMic('', ''); }, 5000); } } });
  }
  function elegir(alts) { for (var i = 0; i < alts.length; i++) { var n = M.norm(alts[i]); if (/^(recuerdame|anota|avisame|apunta|borra)/.test(n) || (M.buscar(n) || {}).id) return alts[i]; } return alts[0]; }
  $('#mic').onclick = function () { if (VOZ.oyendo && !VOZ.IOS) { VOZ.parar(); return; } escuchar(); };
  $('#fEsc').onsubmit = function (e) { e.preventDefault(); var i = $('#entrada'), t = i.value; i.value = ''; procesar(t, false); };
  $('#chips').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.poner) { var i = $('#entrada'); i.value = b.dataset.poner; i.focus(); return; } procesar(b.textContent.replace(/[…]/g, ''), false); };
  $('#chat').onclick = function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a, x = b.dataset.x;
    if (a === 'escuchar-saludo') { VOZ.hablar(saludoHoy().voz); saludar(); }
    else if (a === 'rapido') procesar(x, false);
    else if (a === 'ics') { var r = S.rec.find(function (z) { return z.id === x; }); if (r) ics(r); }
    else if (a === 'deshacer' || a === 'borrar') { S.rec = S.rec.filter(function (z) { return z.id !== x; }); guardar(); nube('rec', 'borrar', { id: x }); pintarHoy(); decir('🗑️ Borrado.'); }
    else if (a === 'borrar-nota') { S.notas = S.notas.filter(function (z) { return z.id !== x; }); guardar(); nube('nota', 'borrar', { id: x }); decir('🗑️ Nota borrada.'); }
    else if (a === 'hecho') { var r2 = S.rec.find(function (z) { return z.id === x; }); if (r2 && !r2.rep) { r2.hecho = true; guardar(); nube('rec', 'guardar', r2); pintarHoy(); } decir('👏 ¡Bien hecho!'); }
    else if (a === 'pasar-prueba') pasarPrueba(true);
    else if (a === 'no-pasar') pasarPrueba(false);
    else if (a === 'copiar-enlace') copiar(enlacePersonal(), 'Enlace copiado. Ábrelo en tu otro teléfono');
  };

  /* ---------- menú ---------- */
  $('#menuBtn').onclick = function () { $('#menu').hidden = !$('#menu').hidden; };
  $('#menu').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; $('#menu').hidden = true; var a = b.dataset.m;
    if (a === 'avisos') { if (!window.Notification) { aviso('Este navegador no permite notificaciones. Usa «Agregar a mi calendario».'); return; } Notification.requestPermission().then(function (p) { aviso(p === 'granted' ? 'Listo: te aviso con notificación mientras esté abierto' : 'Sin permiso: usa «Agregar a mi calendario»'); }); }
    else if (a === 'instalar') instalar();
    else if (a === 'quedarme') abrirDia3();
    else if (a === 'ajustes') abrirAjustes();
    else if (a === 'enlace') mostrarEnlace();
    else if (a === 'clave') panelClave();
    else if (a === 'salir') salir();
    else if (a === 'notas') descargarNotas();
    else if (a === 'borrar' && MODO === 'drive') panelBorrar();
    else if (a === 'borrar') { pendiente = { tipo: 'borrar' }; responder('⚠️ ¿Borro <b>todo</b> lo de la prueba de este teléfono? Responde «sí» para borrar.', '¿Borro todo lo de la prueba? Responde sí para borrar.', [['Sí, borrar todo', 'rapido', null, 'si borra'], ['No', 'rapido', null, 'no']]); }
    else if (a === 'ayuda') ayuda(); };
  function descargarNotas() { var t = 'Mis datos ' + (MODO === 'drive' ? 'de ' : 'de la prueba de ') + A() + '\n\nRECORDATORIOS\n' + S.rec.map(function (r) { return '- ' + r.texto + ' · ' + F.bonito(new Date(r.cuando), r.rep); }).join('\n') + '\n\nNOTAS\n' + S.notas.map(function (n) { return '- ' + n.texto; }).join('\n');
    var a = document.createElement('a'); a.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(t); a.download = 'mis-datos-asistente.txt'; document.body.appendChild(a); a.click(); a.remove(); }

  /* ---------- instalar ---------- */
  var promptInst = null; window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); promptInst = e; });
  function instalar() { if (promptInst) { promptInst.prompt(); promptInst = null; return; }
    decir(VOZ.IOS ? '📲 Para instalarme en tu iPhone: en <b>Safari</b> toca <b>Compartir</b> (el cuadrito con flecha) › <b>Agregar a pantalla de inicio</b>.' : '📲 Para instalarme: abre el menú <b>⋮</b> de Chrome › <b>Instalar app</b> (o «Agregar a pantalla principal»).'); }
  if ('serviceWorker' in navigator && location.protocol === 'https:') { navigator.serviceWorker.register('sw.js').catch(function () {}); }

  /* ---------- pantalla 3: día 3 ---------- */
  function abrirDia3() {
    var n = S.stats.avisos, r = S.rec.length + S.notas.length;
    $('#d3Txt').innerHTML = esc(S.cfg.nombre) + ', ' + (n ? 'en estos días te recordé <b>' + n + (n === 1 ? ' cosa' : ' cosas') + '</b>' : r ? 'ya me confiaste <b>' + r + (r === 1 ? ' cosa' : ' cosas') + '</b>' : 'ya me conoces') + ' 💪 ¿Me quedo contigo?';
    $('#pjD3').innerHTML = P.svg({ saco: S.cfg.color }); $('#btnQuiero').textContent = 'Quiero a ' + A() + ' · ' + (($('#niveles .on') || {}).dataset || { n: 'Pro' }).n + ' 🛒';
    $('#btnD3Cerrar').hidden = diasRestantes() <= 0 && Q.get('dia') !== '3';
    $('#dia3').hidden = false; var s = $('#pjD3 svg'); if (s) { s.classList.add('saluda'); }
    VOZ.hablar(S.cfg.nombre + ', ¿me quedo contigo?');
  }
  $('#niveles').onclick = function (e) { var b = e.target.closest('[data-n]'); if (!b) return; document.querySelectorAll('#niveles [data-n]').forEach(function (x) { x.classList.toggle('on', x === b); }); $('#btnQuiero').textContent = 'Quiero a ' + A() + ' · ' + b.dataset.n + ' 🛒'; };
  $('#btnQuiero').onclick = function () { var nv = ($('#niveles .on') || {}).dataset ? $('#niveles .on').dataset.n : 'Pro';
    var msg = 'Hola, probé el Asistente Personal IASYN («' + A() + '») y quiero el nivel ' + nv + '. Mi nombre: ' + S.cfg.nombre;
    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank'); };
  $('#btnWa').onclick = function () { window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Hola, tengo una pregunta sobre el Asistente Personal IASYN'), '_blank'); };
  $('#btnD3Cerrar').onclick = function () { $('#dia3').hidden = true; };
  $('#btnD3Datos').onclick = descargarNotas;

  /* ---------- modo DRIVE: entrar, pasar la prueba, ajustes, enlace, clave ---------- */
  var TXT_DRIVE = {
    privacidad: 'Tus datos se guardan en TU Google Drive (tu hoja «ASISTENTE-PERSONAL»): IASYN no los ve. Puedes borrarlos desde el menú ⋮.',
    avisos: 'Cada recordatorio se pone solo en tu Google Calendar con alarma: te avisa aunque me cierres. Mientras me tienes abierto también te aviso con voz.',
    comprar: 'Ya soy tuyo 🙌 Si quieres otro nivel o un asistente para tu negocio, escríbenos por WhatsApp.'
  };
  var colorPintado = '';
  function refrescarCfg() {
    if (!S || !S.cfg) return;
    if (colorPintado !== S.cfg.color) { colorPintado = S.cfg.color; $('#pjApp').innerHTML = P.svg({ saco: S.cfg.color }); }
    $('#tNombre').textContent = A(); $('#entrada').placeholder = 'Escríbele a ' + A() + '…';
    VOZ.genero(S.cfg.voz === 'mujer' ? 'mujer' : 'hombre'); VOZ.silencio = S.cfg.voz === 'no';
    pintarHoy(); pintarDias();
  }
  function pintarMenu() { document.querySelectorAll('#menu [data-m]').forEach(function (b) { var m = b.dataset.m; b.hidden = MODO === 'drive' ? m === 'quedarme' : /^(enlace|clave|salir)$/.test(m); }); }
  function copiar(t, msg) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { aviso(msg || 'Copiado'); }, function () { aviso(t); }); }
  function enlacePersonal() { return location.origin + location.pathname.replace(/[^\/]*$/, '') + 'index.html?s=' + S.s; }
  function mostrarEnlace() {
    var u = enlacePersonal();
    decir('🔗 Para usarme en otro teléfono o en la computadora, abre este enlace en Chrome o Safari y escribe tu clave:<br><small>' + esc(u) + '</small>', null,
      [['📋 Copiar enlace', 'copiar-enlace'], ['💬 Enviármelo por WhatsApp', 'wa', 'https://wa.me/?text=' + encodeURIComponent('Mi asistente ' + A() + ': ' + u)]]);
  }

  /* pantalla «Entrar» (pide la clave una vez en cada teléfono) */
  function pedirClave(msg) {
    $('#app').hidden = true; $('#crear').hidden = true; $('#entrar').hidden = false; $('#dia3').hidden = true;
    $('#pjEntrar').innerHTML = P.svg({ saco: (S.cfg && S.cfg.color) || '#1f2a44' });
    if (msg) $('#eMsg').textContent = msg;
    $('#eInstalar').href = 'instalar.html?s=' + encodeURIComponent(S.s);
    setTimeout(function () { try { $('#eClave').focus(); } catch (e) {} }, 300);
  }
  $('#fEntrar').onsubmit = function (e) {
    e.preventDefault();
    var c = $('#eClave').value, b = $('#eBtn'), err = $('#eErr');
    if (!c) { aviso('Escribe tu clave'); return; }
    if (b.disabled) return; b.disabled = true; b.textContent = 'Entrando…'; err.hidden = true;
    N.post(S.s, { accion: 'entrar', clave: c, equipo: N.equipo() }, 30000).then(function (r) {
      b.disabled = false; b.textContent = 'Entrar ➜';
      if (r && r.ok) {
        $('#eClave').value = ''; S.token = r.token; N.aplicarServidor(S, r); guardar(); estadoNube = 'ok';
        if (abierta) { $('#entrar').hidden = true; $('#app').hidden = false; refrescarCfg(); sincronizar(); } else abrirApp(false);
        return;
      }
      err.innerHTML = r && r.instalar ? 'Tu asistente todavía no está instalado. <a href="instalar.html?s=' + encodeURIComponent(S.s) + '">Abre el instalador</a>' : esc((r && r.mensaje) || 'No pude entrar. Inténtalo otra vez.');
      err.hidden = false;
    }).catch(function () { b.disabled = false; b.textContent = 'Entrar ➜'; err.textContent = 'Sin conexión con tu Drive. Revisa tu internet e inténtalo otra vez.'; err.hidden = false; });
  };

  /* «¿Paso tus datos de la prueba?» (solo una vez; la prueba no se borra) */
  function datosPrueba() { var T = leerDatos(); if (!T || !T.cfg || T.pasado) return null; var r = (T.rec || []).filter(function (x) { return !x.hecho; }), n = T.notas || []; return r.length || n.length ? { T: T, rec: r, notas: n } : null; }
  function ofrecerPrueba() {
    var d = datosPrueba(); if (!d || MODO !== 'drive' || ofrecerPrueba.hecho) return; ofrecerPrueba.hecho = 1;
    responder('📦 En este teléfono tienes <b>' + d.rec.length + ' recordatorio' + (d.rec.length === 1 ? '' : 's') + '</b> y <b>' + d.notas.length + ' nota' + (d.notas.length === 1 ? '' : 's') + '</b> de tu prueba. ¿Los paso a tu asistente?',
      '¿Paso tus datos de la prueba?', [['✅ Sí, pásalos', 'pasar-prueba'], ['No, gracias', 'no-pasar']]);
  }
  function pasarPrueba(si) {
    var d = datosPrueba(); if (!d) { decir('Ya revisamos tus datos de la prueba 👍'); return; }
    var nr = 0, nn = 0;
    if (si) {
      d.rec.forEach(function (r) { if (S.rec.some(function (x) { return x.id === r.id; })) return; var o = Object.assign({}, r, { origen: 'prueba' }); S.rec.push(o); N.encolar(S, 'rec', 'guardar', o); nr++; });
      d.notas.slice().reverse().forEach(function (x) { if (S.notas.some(function (y) { return y.id === x.id; })) return; var o = Object.assign({}, x, { origen: 'prueba' }); S.notas.unshift(o); N.encolar(S, 'nota', 'guardar', o); nn++; });
    }
    d.T.pasado = si ? Date.now() : 'no'; try { localStorage.setItem(CLAVE, JSON.stringify(d.T)); } catch (e) {}
    guardar(); pintarHoy();
    if (si) { sincronizar(); responder('✅ Listo: pasé ' + nr + ' recordatorio' + (nr === 1 ? '' : 's') + ' y ' + nn + ' nota' + (nn === 1 ? '' : 's') + ' a tu Google Drive.', 'Listo, ya los pasé.'); }
    else decir('Está bien. Tu prueba sigue guardada en este teléfono.');
  }

  /* ⚙️ cambiar mis datos y rutina (usa la misma pantalla de «Crear») */
  var enAjustes = false;
  function abrirAjustes() {
    var c = S.cfg; enAjustes = true;
    $('#cAsis').value = c.asis || 'Max'; $('#cNom').value = c.nombre || ''; $('#cLev').value = c.levanta || ''; $('#cEnt').value = c.entra || ''; $('#cSal').value = c.sale || ''; $('#cWa').value = c.whatsapp || '';
    colorSel = c.color || '#1f2a44'; generoVoz = c.voz || 'hombre'; pintarCreador();
    $('#cAcepto').closest('label').hidden = true; $('#cGuardar').textContent = 'Guardar cambios ✔'; $('#cCancelar').hidden = false;
    $('#crearTit').textContent = 'Tus datos y tu rutina'; $('#crearSub').textContent = MODO === 'drive' ? 'Se guarda en tu Google Drive' : 'Se guarda en este teléfono';
    $('#app').hidden = true; $('#crear').hidden = false; window.scrollTo(0, 0);
  }
  function cerrarAjustes() {
    enAjustes = false; $('#cAcepto').closest('label').hidden = false; $('#cGuardar').textContent = 'Crear mi asistente ✨'; $('#cCancelar').hidden = true;
    $('#crearTit').textContent = 'Crea tu asistente'; $('#crearSub').textContent = 'Prueba gratis 3 días · sin tarjeta';
    $('#crear').hidden = true; $('#app').hidden = false;
  }
  $('#cCancelar').onclick = cerrarAjustes;
  function guardarAjustes(o) {
    Object.assign(S.cfg, o); guardar(); nube('cfg', 'guardar', o);
    cerrarAjustes(); refrescarCfg();
    responder('✔ Listo, guardé tus cambios' + (MODO === 'drive' ? ' en tu Google Drive' : '') + '.', 'Listo, guardé tus cambios.');
  }

  /* ventanita (sin confirm ni prompt): cambiar clave y borrar todo */
  function abrirPanel(titulo, html, alEnviar) {
    $('#pTit').textContent = titulo; $('#pForm').innerHTML = html + '<p class="eErr" id="pErr" hidden></p>'; $('#panel').hidden = false;
    $('#pForm').onsubmit = function (e) { e.preventDefault(); var b = $('#pForm [type=submit]'); if (b.disabled) return; alEnviar(b, function (m) { var x = $('#pErr'); x.textContent = m; x.hidden = !m; }); };
    setTimeout(function () { var i = $('#pForm input'); if (i) try { i.focus(); } catch (e) {} }, 200);
  }
  function cerrarPanel() { $('#panel').hidden = true; $('#pForm').innerHTML = ''; }
  $('#pCerrar').onclick = cerrarPanel;
  function llamarConBoton(b, txt, datos, ok, err) {
    if (navigator.onLine === false) { err('Necesitas internet para esto.'); return; }
    var t0 = b.textContent; b.disabled = true; b.textContent = txt; err('');
    N.post(S.s, Object.assign({ token: S.token, equipo: N.equipo() }, datos), 45000).then(function (r) {
      b.disabled = false; b.textContent = t0;
      if (r && r.sesion === false) { cerrarPanel(); pedirClave('Escribe tu clave otra vez.'); return; }
      if (!r || !r.ok) { err((r && r.mensaje) || 'No se pudo. Inténtalo otra vez.'); return; }
      ok(r);
    }).catch(function () { b.disabled = false; b.textContent = t0; err('Sin conexión con tu Drive. Inténtalo otra vez.'); });
  }
  function panelClave() {
    abrirPanel('🔑 Cambiar mi clave', '<label for="pAct">Clave actual</label><input id="pAct" type="password" autocomplete="current-password"><label for="pNue">Clave nueva (mínimo 6)</label><input id="pNue" type="password" autocomplete="new-password"><label for="pNue2">Repite la clave nueva</label><input id="pNue2" type="password" autocomplete="new-password"><button class="btn" type="submit">Cambiar clave</button><p class="nota">Tus otros teléfonos te pedirán la clave nueva.</p>',
      function (b, err) {
        var a = $('#pAct').value, nn = $('#pNue').value;
        if (nn.length < 6) return err('La clave nueva debe tener al menos 6 letras o números.');
        if (nn !== $('#pNue2').value) return err('Las dos claves nuevas no son iguales.');
        llamarConBoton(b, 'Cambiando…', { accion: 'cambiarClave', actual: a, nueva: nn }, function (r) { cerrarPanel(); aviso(r.mensaje || 'Listo'); decir('🔑 ' + esc(r.mensaje || 'Clave cambiada.')); }, err);
      });
  }
  function panelBorrar() {
    abrirPanel('🗑️ Borrar mis datos', '<p class="nota">⚠️ Esto borra <b>todos</b> tus recordatorios y notas de tu Google Drive. No se puede deshacer. Tu nombre, tu rutina y tu clave se quedan.</p><label for="pBor">Escribe tu clave para confirmar</label><input id="pBor" type="password" autocomplete="current-password"><button class="btn rojo" type="submit">Sí, borrar todo</button>',
      function (b, err) {
        llamarConBoton(b, 'Borrando…', { accion: 'borrarTodo', clave: $('#pBor').value }, function (r) {
          S.cola = (S.cola || []).filter(function (x) { return x.t === 'cfg'; }); N.aplicarServidor(S, r); guardar(); pintarHoy(); cerrarPanel();
          decir('🗑️ Listo: borré ' + (r.borrados || 0) + ' recordatorios y notas de tu Google Drive.');
        }, err);
      });
  }
  function salir() {
    if ((S.cola || []).length) { aviso('Tienes cambios sin guardar en tu Drive. Conéctate a internet y espera «☁️ En tu Google Drive».'); sincronizar(); return; }
    N.post(S.s, { accion: 'salir', token: S.token }, 8000).catch(function () {});
    var s = S.s; N.borrar(); setTimeout(function () { location.href = 'index.html?s=' + encodeURIComponent(s); }, 300);
  }

  /* ---------- arranque ---------- */
  $('#ver').textContent = (MODO === 'drive' ? 'Versión ' : 'Prueba ') + VERSION + (VOZ.IOS ? ' · iPhone' : '') + (VOZ.puedeOir ? '' : ' · sin micrófono de página');
  if (Q.get('depurar') === '1') { VOZ.onDep = function (m) { var d = $('#dep'); d.hidden = false; d.textContent = VOZ.registro.slice(-14).join('\n'); }; }
  if (MODO === 'drive') { if (S.token && S.cfg) abrirApp(false); else pedirClave(); }
  else if (S && S.cfg) abrirApp(false); else { $('#crear').hidden = false; pintarCreador(); }
  window.addEventListener('online', function () { sincronizar(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sincronizar(); });
  window.__asis = { procesar: procesar, estado: function () { return S; }, queTexto: queTexto, modo: function () { return MODO; }, sincronizar: sincronizar };
})();
