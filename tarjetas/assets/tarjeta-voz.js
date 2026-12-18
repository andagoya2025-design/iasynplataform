/* IASYN · TARJETA CON VOZ 1.0.13 (18/12/2026) · 1.0.13: texto oscuro sobre acento claro/dorado (umbral .45 → .30) · 1.0.11 (12/12/2026) · 1.0.11: la VOZ dice bien mayúsculas, horas, teléfonos, correos, precios, direcciones; campo «pronuncia» · 1.0.10: «domicilio/envíos/delivery» sin FAQ → «no sé»; compartir con nombre y frase · 1.0.9 (11/12/2026) · 1.0.8: mente nueva (tarjeta-mente.js): menos errores, conversación continua con memoria de la visita, cortesía, siempre un botón siguiente, FAQ/precio por servicio/tono (Premium Elite), aviso «ábrela en el navegador» · 1.0.7 (08/12/2026) · 1.0.7: libera la voz trabada al abrir · 1.0.6 (08/12/2026) · 1.0.6: si el teléfono NO tiene voz instalada (p. ej. Huawei sin servicios de Google), la tarjeta lo dice en vez de quedarse callada · 1.0.5 (05/12/2026) · 1.0.5: «Guardar contacto» grande debajo de WhatsApp (como los otros 5 diseños) · 1.0.4 (05/12/2026) · 1.0.4: «▶ Escuchar la tarjeta» primero y resaltado (antes era el último botón y quedaba escondido) · 1.0.3 (05/12/2026) · 1.0.3: modo «solo asistente» (window.TARJETA_SOLO_ASISTENTE) para poner la voz en los otros 5 diseños; voz 1.2.6 · 1.0.2: iPhone igual que el Asistente Personal 1.2.3 y Aura: el micrófono se abre en el MISMO toque («Te escucho» y escucha); el saludo va en letras · 1.0.1: voz 1.2.3
   Lee window.DATOS (mismos campos que las tarjetas de siempre + voz, asistente) y dibuja la tarjeta «Voz Premium».
   El asistente responde SOLO con los datos de la tarjeta. Sin IA, sin memoria, sin base de datos: no guarda ni escribe nada.
   Usa AsisMotor (entendimiento) y AsisVoz (hablar y escuchar, receta iPhone de Aura) sin cambios. */
(function () {
  'use strict';
  var d = window.DATOS || {};
  var SOLO = !!window.TARJETA_SOLO_ASISTENTE; /* 1.0.3 · otro diseño ya dibujó la tarjeta: aquí solo va el asistente en #tvoz */
  var V = window.AsisVoz || { puedeHablar: false, puedeOir: false, hablar: function (t, f) { if (f) f(); }, callar: function () {}, escuchar: function (cb) { cb && cb.nada && cb.nada('sin'); }, genero: function () {} };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9: ]/g, ' ').replace(/\s+/g, ' ').trim(); };

  /* ---------- colores ---------- */
  function rgb(h) { h = String(h || '').replace('#', ''); if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join(''); var n = parseInt(h, 16); if (isNaN(n)) n = 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hx(a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); }
  function lum(h) { var c = rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  var c1 = /^#[0-9a-f]{3,6}$/i.test(d.colorPrincipal) ? d.colorPrincipal : '#0f4c81', c2 = /^#[0-9a-f]{3,6}$/i.test(d.colorAcento) ? d.colorAcento : '#14b8a6';
  var R = document.documentElement, A1 = rgb(c1), A2 = rgb(c2);
  if (!SOLO) { R.style.setProperty('--c1', c1); R.style.setProperty('--c2', c2); }
  R.style.setProperty('--c1d', hx(A1.map(function (v) { return v * .55; })));
  /* 1.0.12 · color principal claro: el nombre (blanco) no se leía al inicio del degradado del frente */
  if (lum(c1) > .30) { R.dataset.c1claro = '1'; R.style.setProperty('--c1o', hx(A1.map(function (v) { return v * .42; }))); }
  R.style.setProperty('--c2d', hx(A2.map(function (v) { return v * .72; })));
  R.style.setProperty('--g1', 'rgba(' + A1.join(',') + ',.38)'); R.style.setProperty('--g2', 'rgba(' + A2.join(',') + ',.26)');
  if (!SOLO) { R.style.setProperty('--on', lum(c2) > .30 ? '#0b0d12' : '#fff');
  document.title = d.nombre || 'Tarjeta con voz';
  var mt = document.createElement('meta'); mt.name = 'theme-color'; mt.content = '#07090f'; document.head.appendChild(mt); }

  /* ---------- contacto ---------- */
  var num = String(d.whatsapp || '').replace(/\D/g, '');
  if (num.charAt(0) === '0' && num.length === 10) num = '593' + num.slice(1);
  var wa = function (t) { return 'https://wa.me/' + num + '?text=' + encodeURIComponent(t); };
  var user = function (s) { return String(s || '').trim().replace(/^@/, '').replace(/^https?:\/\/[^/]+\//, '').replace(/\/$/, ''); };
  var geo = /^-?\d{1,3}\.\d+,-?\d{1,3}\.\d+$/.test(String(d.mapa || '')) ? d.mapa : '';
  var murl = /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)\//i.test(String(d.mapaUrl || '')) ? d.mapaUrl : '';
  var mapa = (d.direccion || geo || murl) ? (geo ? 'https://maps.google.com/?q=' + geo : murl || 'https://maps.google.com/?q=' + encodeURIComponent(d.direccion)) : '';
  var waze = geo ? 'https://waze.com/ul?ll=' + geo + '&navigate=yes' : (d.direccion ? 'https://waze.com/ul?q=' + encodeURIComponent(d.direccion) + '&navigate=yes' : '');
  var web = d.web ? (/^https?:/.test(d.web) ? d.web : 'https://' + d.web) : '';
  var SERV = (d.servicios || []).filter(function (x) { return x && x[0]; });
  var GAL = (d.galeria || []).filter(Boolean);
  var nombre = d.nombre || 'este negocio';
  var corto = String(nombre).length > 28 ? 'nosotros' : nombre;
  /* 1.0.11 · pronunciación: si el dueño escribió «cómo se pronuncia» su nombre, la VOZ usa esa grafía (en pantalla sigue el nombre original) */
  var PRON = String(d.pronuncia || '').replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .\-]/g, '').trim().slice(0, 60);
  /* La VOZ del celular deletrea lo que está TODO EN MAYÚSCULAS (AUROSANAX → «a u r o…»). Antes de hablar, cualquier palabra de 4 o más
     mayúsculas seguidas pasa a «Palabra» (el nombre, los servicios, la dirección…); las siglas cortas (SRI, IVA, RUC) se dejan. Escriba el
     cliente como escriba (MAYÚSCULA, minúscula o mixta), se dice igual. Si puso «cómo se pronuncia», eso reemplaza el nombre. En pantalla no cambia nada. */
  var MAY = /(^|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])([A-ZÁÉÍÓÚÜÑ]{4,})(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])/g, SIGLAS = /^(IESS|ACESS|ARCSA|ISSFA|ISSPOL|SENAE)$/;
  function precioDicho(n) {
    var u = n.lastIndexOf('.') > n.lastIndexOf(',') ? '.' : ',', i = n.lastIndexOf(u), dec = '', ent = n;
    if (i > -1 && n.length - i - 1 <= 2) { dec = n.slice(i + 1); ent = n.slice(0, i); }
    ent = ent.replace(/[.,]/g, '');
    if (/^0+$/.test(dec)) dec = '';
    if (ent === '1' && !dec) return '1 dólar';
    return ent + (dec ? ',' + dec : '') + ' dólares';
  }
  function horaDicha(h, mi, conArticulo) {
    if (h > 24 || mi > 59) return (conArticulo ? 'las ' : '') + h + ':' + (mi < 10 ? '0' : '') + mi;
    if (h === 24) h = 0;
    if (h === 0 && mi === 0) return 'medianoche';
    if (h === 12 && mi === 0) return 'mediodía';
    var h12 = h % 12 === 0 ? 12 : h % 12, parte = h < 12 ? 'de la mañana' : (h < 19 ? 'de la tarde' : 'de la noche');
    if (h === 0) parte = 'de la madrugada';
    var min = mi === 0 ? '' : (mi === 30 ? ' y media' : ' y ' + mi);
    var art = conArticulo ? (h12 === 1 ? 'la ' : 'las ') : '';
    return art + (h12 === 1 && conArticulo ? 'una' : h12) + min + ' ' + parte;
  }
  function dec(t) {
    t = String(t == null ? '' : t);
    var n = String(d.nombre || '').trim();
    if (n && PRON) t = t.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), PRON);
    t = t.replace(MAY, function (m, a, w) { return SIGLAS.test(w) ? a + w : a + w.charAt(0) + w.slice(1).toLowerCase(); });
    /* cosas que las voces leen mal (se arregla solo lo que se DICE; en pantalla no cambia nada) */
    /* horas: 0:00 → «medianoche», 12:00 → «mediodía», 9:00 → «9 de la mañana», 18:30 → «6 y media de la tarde» */
    t = t.replace(/\b(\d{1,2})\s?(a\.?m\.?|p\.?m\.?)(?![A-Za-z])/gi, function (m, h, ap) { return h + (/^a/i.test(ap) ? ' de la mañana' : (+h >= 7 && +h < 12 ? ' de la noche' : ' de la tarde')); });
    t = t.replace(/\b(\d{1,2})h(\d{2})\b/g, '$1:$2');
    t = t.replace(/\b(?:las|la)\s+(\d{1,2}):(\d{2})\b/g, function (m, h, mi) { return horaDicha(+h, +mi, true); });
    t = t.replace(/\b(\d{1,2}):(\d{2})\b/g, function (m, h, mi) { return horaDicha(+h, +mi, false); });
    /* teléfonos: dígito por dígito, en grupos («0 9 8, 7 6 5, 4 3 2 1») en vez de «setecientos sesenta y cinco…» */
    var dig = function (g) { return g.split('').join(' '); };
    t = t.replace(/(\+?\d{2,3}[ -])?\b(0?\d{2,3})[ -](\d{3})[ -](\d{3,4})\b/g, function (m, p, a, b, c) { return (p ? dig(p.replace(/\D/g, '')) + ', ' : '') + dig(a) + ', ' + dig(b) + ', ' + dig(c); });
    t = t.replace(/\b(0\d{9})\b/g, function (m, n) { return dig(n.slice(0, 3)) + ', ' + dig(n.slice(3, 6)) + ', ' + dig(n.slice(6)); });
    /* correos y direcciones web */
    t = t.replace(/\b([\w.\-]+)@([\w\-]+(?:\.[\w\-]+)+)\b/g, function (m, u, dom) { return (u + ' arroba ' + dom).replace(/\./g, ' punto ').replace(/_/g, ' guion bajo ').replace(/-/g, ' guion '); });
    t = t.replace(/\bwww\.([\w\-]+(?:\.[\w\-]+)+)\b/gi, function (m, dom) { return ('www.' + dom).replace(/\./g, ' punto '); });
    /* dinero, abreviaturas y direcciones */
    t = t.replace(/\$\s?(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?![\d])/g, function (m, n) { return precioDicho(n); });
    t = t.replace(/\bAv\.\s?/g, 'Avenida ').replace(/\bEdif\.\s?/g, 'Edificio ').replace(/\bOf\.\s?/g, 'Oficina ').replace(/\bCdla\.\s?/g, 'Ciudadela ').replace(/\bUrb\.\s?/g, 'Urbanización ').replace(/\bMz\.\s?/g, 'Manzana ').replace(/\bDra\.\s?/g, 'Doctora ').replace(/\bDr\.\s?/g, 'Doctor ').replace(/\bKm\.?\s?(?=\d)/gi, 'kilómetro ').replace(/\bS\/N\b/gi, 'sin número').replace(/\bS\.A\.?/g, 'sociedad anónima').replace(/\bC\.A\.?/g, 'compañía anónima');
    t = t.replace(/(mañana|tarde|noche|madrugada|mediodía|medianoche)\s?-\s?(?=\d|medianoche|mediodía)/g, '$1 a ').replace(/\b(\d{1,2})\s?-\s?(\d{1,2})(?=\s(?:personas|días|dias|horas|meses|años|sesiones|fotos|minutos|semanas|veces|pisos))/g, '$1 a $2');
    t = t.replace(/\b([A-Za-z])(\d{1,3})\s?-\s?(\d{1,3})(?![\d-])/g, '$1 $2 guion $3').replace(/(^|[^\d-])(\d{1,3})\s?-\s?(\d{1,3})(?![\d-])/g, '$1$2 guion $3');
    t = t.replace(/\s&\s/g, ' y ').replace(/(\d)\s?%/g, '$1 por ciento');
    return t;
  }

  /* ---------- íconos ---------- */
  var I = {
    wa: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/><path d="M8.8 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.5 2 2.6 2.6l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-1.3.7-3.2.2-5.1-1.7s-2.4-3.8-1.7-5.1Z"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    tt: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.3 4.3 5 4.5"/>',
    fb: '<path d="M14 21v-8h3l.5-3.5H14V7.8c0-1 .3-1.8 1.8-1.8h1.8V3a24 24 0 0 0-2.7-.1C12.2 2.9 10.5 4.5 10.5 7.4v2.1H7.5V13h3v8"/>',
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    map: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    nav: '<path d="m3 11 18-8-8 18-2-8-8-2Z"/>',
    ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    clk: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sh: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    env: '<path d="M4 12 20 4l-6 16-3-7-7-1Z"/>',
    usr: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><path d="M19 3v5M16.5 5.5h5"/>',
    gir: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
    dl: '<path d="M12 3v12m0 0-5-5m5 5 5-5"/><path d="M4 17v3h16v-3"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
    play: '<path d="M7 4v16l13-8Z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>'
  };
  var ic = function (k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + '</svg>'; };

  /* ---------- horario: «abierto ahora» ---------- */
  var DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  var DIASB = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function diaDe(w) { for (var i = 0; i < 7; i++) if (w.indexOf(DIAS[i].slice(0, 3)) === 0 && DIAS[i].indexOf(w.replace(/s$/, '').slice(0, DIAS[i].length)) === 0) return i; return -1; }
  function horaMin(h, m, ap) { h = +h; m = +(m || 0); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; return h * 60 + m; }
  function leerHorario(txt) {
    var res = [], algo = false;
    String(txt || '').split(/\n|;|·|\|/).forEach(function (linea) {
      var n = norm(linea); if (!n) return;
      var dias = [];
      if (/todos los dias|diario|toda la semana|lunes a domingo/.test(n)) dias = [0, 1, 2, 3, 4, 5, 6];
      else {
        var rg = n.match(/(lunes|martes|miercoles|jueves|viernes|sabados?|domingos?) (?:a|al|hasta) (lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)/);
        if (rg) { var a = diaDe(rg[1]), b = diaDe(rg[2]); if (a >= 0 && b >= 0) for (var k = a; ; k = (k + 1) % 7) { dias.push(k); if (k === b || dias.length > 7) break; } }
        n.split(' ').forEach(function (w) { var x = diaDe(w); if (x >= 0 && dias.indexOf(x) < 0) dias.push(x); });
        if (/fin(es)? de semana/.test(n)) [6, 0].forEach(function (x) { if (dias.indexOf(x) < 0) dias.push(x); });
      }
      if (!dias.length) return;
      var tr = [];
      if (/24 horas/.test(n)) tr.push([0, 1440]);
      var re = /(\d{1,2})(?::|h|\.)?(\d{2})?\s*(am|pm)?\s*(?:a|-|hasta)\s*(\d{1,2})(?::|h|\.)?(\d{2})?\s*(am|pm)?/g, m;
      while ((m = re.exec(n))) { var ini = horaMin(m[1], m[2], m[3]), fin = horaMin(m[4], m[5], m[6]); if (fin <= ini && !m[6] && +m[4] < 12) fin += 720; if (fin > ini) tr.push([ini, fin]); }
      if (/cerrado/.test(n)) tr = [];
      algo = true; res.push({ dias: dias, tramos: tr });
    });
    return algo ? res : null;
  }
  var HOR = d.plan === 'basica' ? null : leerHorario(d.horario);
  function fmt(mn) { var h = Math.floor(mn / 60) % 24, m = mn % 60; return h + ':' + String(m).padStart(2, '0'); }
  function estadoHoy() {
    if (!HOR) return null;
    var ahora = new Date(), hoy = ahora.getDay(), mn = ahora.getHours() * 60 + ahora.getMinutes(), tr = [];
    HOR.forEach(function (h) { if (h.dias.indexOf(hoy) >= 0) tr = tr.concat(h.tramos); });
    tr.sort(function (a, b) { return a[0] - b[0]; });
    var dentro = tr.filter(function (t) { return mn >= t[0] && mn < t[1]; })[0];
    if (dentro) return { abierto: true, txt: dentro[1] >= 1440 ? 'Abierto las 24 horas' : 'Abierto · cierra a las ' + fmt(dentro[1]), hoy: tr };
    var luego = tr.filter(function (t) { return t[0] > mn; })[0];
    if (luego) return { abierto: false, txt: 'Cerrado · abre hoy a las ' + fmt(luego[0]), hoy: tr };
    for (var k = 1; k <= 7; k++) { var dd = (hoy + k) % 7, t2 = []; HOR.forEach(function (h) { if (h.dias.indexOf(dd) >= 0) t2 = t2.concat(h.tramos); });
      if (t2.length) { t2.sort(function (a, b) { return a[0] - b[0]; }); return { abierto: false, txt: 'Cerrado · abre ' + (k === 1 ? 'mañana' : 'el ' + DIASB[dd]) + ' a las ' + fmt(t2[0][0]), hoy: tr }; } }
    return { abierto: false, txt: 'Cerrado por ahora', hoy: tr };
  }

  /* ---------- dibujo ---------- */
  var ini = esc(d.iniciales || String(d.nombre || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase());
  var logo = d.logo ? '<img src="' + esc(d.logo) + '" alt="">' : ini;
  var EH = estadoHoy();
  var B = [];
  if (num) B.push(['main', 'wa', 'Escríbeme por WhatsApp', d.whatsapp, wa(d.mensaje || 'Hola, vi tu tarjeta digital')]);
  B.push(['vc', 'usr', 'Guardar contacto', 'En tu teléfono, con un toque', '#']); /* 1.0.5 · grande, arriba */
  if (num) B.push(['', 'tel', 'Llamar', d.whatsapp, 'tel:+' + num]);
  if (mapa) B.push(['', 'map', 'Cómo llegar', d.direccion || 'Ver en el mapa', mapa]);
  if (waze) B.push(['', 'nav', 'Ir con Waze', 'Navegar ahora', waze]);
  if (d.correo) B.push(['', 'mail', 'Correo', d.correo, 'mailto:' + d.correo]);
  /* 1.0.5 · botones de media fila impares: el último ocupa la fila entera */
  var medio = B.filter(function (b) { return b[0] === ''; }); if (medio.length % 2) medio[medio.length - 1][0] = 'ancho';
  var RS = [];
  if (d.instagram) RS.push(['ig', 'Instagram', 'https://instagram.com/' + user(d.instagram)]);
  if (d.tiktok) RS.push(['tt', 'TikTok', 'https://www.tiktok.com/@' + user(d.tiktok)]);
  if (d.facebook) RS.push(['fb', 'Facebook', 'https://facebook.com/' + user(d.facebook)]);
  if (web) RS.push(['web', 'Sitio web', web]);
  var CHIPS = [['▶ Escuchar la tarjeta', '__presentar'], ['¿Quiénes son?', 'quienes son'], HOR || d.horario ? ['🕒 Horario', 'horario'] : null, mapa ? ['📍 Ubicación', 'donde quedan'] : null,
    SERV.length ? ['✨ Servicios', 'que servicios ofrecen'] : null, ['💲 Precios', 'cuanto cuesta'], num ? ['📅 Agendar', 'quiero agendar'] : null].filter(Boolean);
  var i = 0, ap = function () { return ' ap" style="--i:' + (i++); };

  var apE = ap(); /* la tarjeta 3D va primero en la entrada */
  var VOZ = '<section class="voz' + (SOLO ? '' : ap()) + '"><button class="orbe" id="orbe" type="button" aria-label="Hablar con el asistente">' + ic('mic') + '<span class="barras"><b></b><b></b><b></b><b></b><b></b></span></button>' +
      '<h2>Pregúntame</h2><p class="ay" id="ay">' + (d.frase ? esc(d.frase) : 'Toca y habla: horario, ubicación, servicios…') + '</p>' +
      '<div class="chips" id="chips">' + CHIPS.map(function (c) { return '<button type="button"' + (c[1] === '__presentar' ? ' class="dest"' : '') + ' data-q="' + esc(c[1]) + '">' + esc(c[0]) + '</button>'; }).join('') + '</div>' +
      '<div class="chat" id="chat"><div class="msgs" id="msgs" aria-live="polite"></div><form class="entrada" id="fq"><input id="q" autocomplete="off" enterkeyhint="send" placeholder="Escribe tu pregunta…" aria-label="Tu pregunta">' +
        '<button type="button" class="sec" id="bMic" aria-label="Hablar">' + ic('mic') + '</button><button type="submit" aria-label="Enviar">' + ic('env') + '</button></form></div>' +
    '</section>';
  if (SOLO) { var host = document.getElementById('tvoz'); if (!host) return; host.innerHTML = VOZ; }
  else document.body.innerHTML = '<main class="tv">' +
    '<div class="escena' + apE + '"><div class="incl" id="incl"><div class="flip" id="flip" role="button" tabindex="0" aria-label="Girar la tarjeta">' +
      '<div class="cara frente"><div class="fila1"><div class="lg">' + logo + '</div>' + (EH ? '<span class="chip ' + (EH.abierto ? 'si' : 'no') + '"><i></i>' + (EH.abierto ? 'Abierto' : 'Cerrado') + '</span>' : '') + '</div>' +
        '<div class="pie"><div class="nm"><h1>' + esc(d.nombre) + '</h1>' + (d.rubro ? '<div class="rb">' + esc(d.rubro) + '</div>' : '') + '</div>' +
        '<span class="pista">' + ic('gir') + '<span>Toca para girar</span></span></div></div>' +
      '<div class="cara atras"><div class="qrb" id="qrb"></div><div><h3>Escanea y escríbeme</h3><p>Abre WhatsApp directo con ' + esc(corto) + '.</p>' +
        '<button class="mini" id="bQr" type="button">' + ic('dl') + 'Descargar QR</button></div></div>' +
    '</div></div></div>' +
    VOZ +
    '<nav class="acciones' + ap() + '">' + B.map(function (b) { return b[0] === 'vc' ? '<button type="button" class="b gc" id="vc">' + ic(b[1]) + '<span>' + esc(b[2]) + '<small>' + esc(b[3]) + '</small></span></button>'
      : '<a class="b ' + b[0] + '" href="' + esc(b[4]) + '" target="_blank" rel="noopener">' + ic(b[1]) + '<span>' + esc(b[2]) + '<small>' + esc(b[3]) + '</small></span></a>'; }).join('') + '</nav>' +
    (RS.length ? '<nav class="rs' + ap() + '">' + RS.map(function (r) { return '<a href="' + esc(r[2]) + '" target="_blank" rel="noopener" aria-label="' + r[1] + '" title="' + r[1] + '">' + ic(r[0]) + '</a>'; }).join('') + '</nav>' : '') +
    (d.horario && d.plan !== 'basica' ? '<section class="sec-b' + ap() + '"><h2>' + ic('clk') + 'Horario</h2>' + (EH ? '<span class="chip hoy ' + (EH.abierto ? 'si' : 'no') + '"><i></i>' + esc(EH.txt) + '</span>' : '') + '<p class="hr">' + esc(d.horario) + '</p></section>' : '') +
    (SERV.length && d.plan !== 'basica' ? '<section class="sec-b' + ap() + '"><h2>' + ic('star') + 'Servicios</h2>' + SERV.map(function (s, k) { return '<div class="sv"><div>' + esc(s[0]) + (s[1] ? '<small>' + esc(s[1]) + '</small>' : '') + '</div><button type="button" data-sv="' + k + '" aria-label="Preguntar por ' + esc(s[0]) + '">' + ic('mic') + '</button></div>'; }).join('') + '</section>' : '') +
    (GAL.length ? '<section class="sec-b' + ap() + '"><h2>Galería</h2><div class="gl">' + GAL.map(function (g) { return '<img src="' + esc(g) + '" alt="" loading="lazy">'; }).join('') + '</div></section>' : '') +
    '<button class="sh' + ap() + '" id="sh" type="button">' + ic('sh') + '<span>Compartir esta tarjeta</span></button>' +
    '<footer class="f' + ap() + '">' + esc(d.firma || 'Hecha por IASYN') + ' · <b>Tarjeta con voz</b></footer>' +
  '</main><div class="aviso" id="aviso"></div>';

  var aviso = function (t) { var a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.classList.remove('on'); }, 2200); };

  if (!SOLO) {
  /* ---------- tarjeta 3D: girar e inclinar ---------- */
  var flip = $('#flip'), incl = $('#incl');
  var girar = function () { flip.classList.toggle('vuelta'); };
  flip.addEventListener('click', function (e) { if (e.target.closest('#bQr')) return; girar(); });
  flip.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); girar(); } });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    flip.addEventListener('pointermove', function (e) { var r = flip.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; incl.style.transform = 'rotateX(' + (-y * 10) + 'deg) rotateY(' + (x * 12) + 'deg)'; });
    flip.addEventListener('pointerleave', function () { incl.style.transform = ''; });
  }

  /* ---------- QR (WhatsApp) con logo y descarga para imprimir ---------- */
  var QR = null;
  function hacerQr() {
    if (!num || !window.qrcode) return false;
    try { QR = qrcode(0, 'H'); QR.addData(wa(d.mensaje || 'Hola, vi tu tarjeta digital')); QR.make(); } catch (e) { QR = null; return false; }
    $('#qrb').innerHTML = QR.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '<div class="ql">' + logo + '</div>';
    return true;
  }
  if (!hacerQr()) { var intentos = 0, t = setInterval(function () { if (hacerQr() || ++intentos > 20) { clearInterval(t); if (!QR) $('#qrb').innerHTML = '<small style="color:#555;font-size:12px;text-align:center">QR disponible al publicar</small>'; } }, 300); }
  $('#bQr').addEventListener('click', function (e) {
    e.stopPropagation();
    if (!QR) { aviso('El QR aún no está listo'); return; }
    var n = QR.getModuleCount(), S = 1200, pad = 120, cel = (S - pad * 2) / n, cv = document.createElement('canvas'); cv.width = S; cv.height = S + 170;
    var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = lum(c1) < .5 ? c1 : '#111';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (QR.isDark(r, c)) x.fillRect(Math.floor(pad + c * cel), Math.floor(pad + r * cel), Math.ceil(cel), Math.ceil(cel));
    var L = S * .22, lx = (S - L) / 2;
    x.fillStyle = '#fff'; x.fillRect(lx - 14, lx - 14, L + 28, L + 28);
    var cierre = function () {
      x.fillStyle = '#111'; x.textAlign = 'center'; x.font = 'bold 54px system-ui,sans-serif'; x.fillText(String(d.nombre || '').slice(0, 34), S / 2, S + 40);
      x.fillStyle = '#555'; x.font = '38px system-ui,sans-serif'; x.fillText('Escanea y escríbeme por WhatsApp', S / 2, S + 105);
      var a = document.createElement('a'); a.download = 'QR_' + String(d.nombre || 'tarjeta').replace(/[^\wáéíóúñ]+/gi, '_') + '.png';
      try { a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); aviso('QR descargado para imprimir'); } catch (e2) { aviso('No se pudo descargar el QR'); }
    };
    var letras = function () { x.fillStyle = c1; x.font = 'bold ' + Math.round(L * .42) + 'px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ini.replace(/&[^;]+;/g, ''), S / 2, S / 2); x.textBaseline = 'alphabetic'; cierre(); };
    if (d.logo) { var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { try { x.drawImage(im, lx, lx, L, L); } catch (e3) {} cierre(); }; im.onerror = letras; im.src = d.logo; } else letras();
  });

  /* ---------- guardar contacto (vCard completa) ---------- */
  $('#vc').addEventListener('click', function () {
    var cl = function (v) { return String(v || '').replace(/[\n\r]+/g, ' ').replace(/([,;])/g, '\\$1'); };
    var v = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + cl(d.nombre), 'ORG:' + cl(d.nombre), d.rubro && 'TITLE:' + cl(d.rubro), num && 'TEL;TYPE=CELL:+' + num, d.correo && 'EMAIL:' + cl(d.correo),
      d.direccion && 'ADR;TYPE=WORK:;;' + cl(d.direccion) + ';;;;', web && 'URL:' + web, d.instagram && 'X-SOCIALPROFILE;TYPE=instagram:https://instagram.com/' + user(d.instagram),
      (d.frase || d.horario) && 'NOTE:' + cl([d.frase, d.horario].filter(Boolean).join(' · '))];
    var m = /^data:image\/(png|jpe?g);base64,(.+)$/i.exec(String(d.logo || ''));
    if (m) v.push('PHOTO;ENCODING=b;TYPE=' + (m[1].toLowerCase() === 'png' ? 'PNG' : 'JPEG') + ':' + m[2]);
    v.push('END:VCARD');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([v.filter(Boolean).join('\r\n')], { type: 'text/vcard' }));
    a.download = String(d.nombre || 'contacto').replace(/\s+/g, '_') + '.vcf'; document.body.appendChild(a); a.click(); a.remove();
    aviso('Abre el archivo para guardar el contacto');
  });

  /* ---------- compartir ---------- */
  $('#sh').addEventListener('click', function () {
    var u = location.href.indexOf('http') === 0 ? location.href.replace(/([?&])(k|d)=[^&]*&?/g, '$1').replace(/[?&]$/, '') : '';
    if (navigator.share && u) { navigator.share({ title: d.nombre || 'Tarjeta digital', text: [[d.nombre, d.rubro].filter(Boolean).join(' · '), d.frase, 'Tarjeta con voz'].filter(Boolean).join('\n'), url: u }).catch(function () {}); return; }
    if (u && navigator.clipboard) navigator.clipboard.writeText(u).then(function () { aviso('Enlace copiado'); }, function () { aviso('No se pudo copiar'); });
    else aviso('Disponible cuando esté publicada');
  });

  } /* fin de lo propio del diseño «Voz» */

  /* =====================================================================
     ASISTENTE: responde solo con los datos de la tarjeta. No guarda nada.
     ===================================================================== */
  V.genero(d.voz === 'hombre' ? 'hombre' : 'mujer');
  var quien = d.asistente ? String(d.asistente) : '';
  var lista = function (a) { return a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]; };
  var BASE = [
    { id: 'quien', p: ['quienes son', 'a que se dedican', 'que es esto', 'de que trata', 'cuentame', 'presentate', 'informacion del negocio', 'quien eres', 'que es', 'como se llaman'] },
    { id: 'horario', p: ['horario', 'a que hora abren', 'a que hora cierran', 'atienden hoy', 'estan abiertos', 'abren el sabado', 'abren el domingo', 'hora de atencion', 'dias de atencion', 'cuando atienden', 'que dias trabajan', 'abierto', 'cerrado', 'abren manana', 'hasta que hora'] },
    { id: 'ubicacion', p: ['donde quedan', 'direccion', 'ubicacion', 'como llego', 'donde estan', 'mapa', 'donde es el local', 'sucursal', 'donde los encuentro', 'donde queda', 'como llegar', 'waze', 'llevame'] },
    { id: 'servicios', p: ['servicios', 'que ofrecen', 'que venden', 'productos', 'lista de servicios', 'catalogo', 'menu', 'que mas ofrecen', 'en que me ayudan'] },
    { id: 'precio', p: ['precio', 'cuanto cuesta', 'cuanto vale', 'cuanto cobran', 'costo', 'tarifa', 'promocion', 'descuento', 'precios', 'es caro', 'cuanto sale', 'valor'] },
    { id: 'contacto', p: ['telefono', 'numero', 'whatsapp', 'contacto', 'como los contacto', 'escribirles', 'celular', 'hablar con alguien', 'hablar con una persona', 'atencion al cliente'] },
    { id: 'llamar', p: ['llamar', 'llamada', 'marcar', 'quiero llamar'] },
    { id: 'cita', p: ['agendar', 'cita', 'reservar', 'turno', 'pedido', 'hacer un pedido', 'quiero pedir', 'separar', 'reservacion', 'agendar una cita', 'sacar turno', 'quiero comprar', 'pedir a domicilio'] },
    { id: 'correo', p: ['correo', 'email', 'mail', 'correo electronico'] },
    { id: 'redes', p: ['redes', 'redes sociales', 'instagram', 'tiktok', 'facebook', 'pagina web', 'sitio web', 'web'] },
    { id: 'guardar', p: ['guardar contacto', 'agregar a mis contactos', 'guardar numero', 'guardar tarjeta'] },
    { id: 'compartir', p: ['compartir', 'enviar tarjeta', 'pasar la tarjeta', 'mandar a un amigo'] },
    { id: 'qr', p: ['qr', 'codigo qr', 'imprimir qr', 'descargar qr'] },
    { id: 'presentar', p: ['lee la tarjeta', 'leeme todo', 'presentacion', 'escuchar la tarjeta', 'cuentame todo'] },
    { id: 'gracias', s: '-', p: ['gracias', 'muchas gracias', 'chao', 'adios', 'hasta luego', 'listo gracias', 'ok gracias'] }
  ];
  var M = window.AsisMotor ? window.AsisMotor(BASE, [], { horarios: 'horario', abren: 'abierto', abre: 'abierto', cierran: 'cerrado', cierra: 'cerrado', direcion: 'direccion', ubicados: 'ubicacion', ubican: 'ubicacion', cuesta: 'precio', cuestan: 'precio', valen: 'precio', vale: 'precio', cobran: 'precio', costos: 'precio', whats: 'whatsapp', wasap: 'whatsapp', guasap: 'whatsapp', citas: 'cita', turnos: 'turno' }) : null;
  var MS = window.AsisMotor && SERV.length ? window.AsisMotor(SERV.map(function (s, k) { return { id: 'sv' + k, k: k, p: [s[0]].concat(s[1] ? [s[0] + ' ' + s[1]] : []) }; }), [], {}) : null;
  function svEn(q) { if (!MS) return -1; var r = MS.buscar(q); if (r && r.k != null && r.puntaje >= .6) return r.k;
    var qw = norm(q).split(' ').filter(function (x) { return x.length >= 5; }), mejor = -1, mr = 0;
    for (var k = 0; k < SERV.length; k++) { var w = norm(SERV[k][0]).split(' ').filter(function (x) { return x.length >= 5; }); if (!w.length) continue;
      var h = w.filter(function (x) { return qw.some(function (y) { return y.slice(0, 5) === x.slice(0, 5); }); }).length / w.length;
      if (h >= .5 && h > mr) { mr = h; mejor = k; } }
    return mejor; }

  var A = function (href, txt, ico, sec) { return { h: href, t: txt, i: ico, s: sec }; };
  var accWa = function (msg) { return num ? A(wa(msg), 'WhatsApp', 'wa') : null; };
  function hoyTxt() { var e = estadoHoy(); if (!e) return ''; return e.abierto ? 'Ahora mismo estamos abiertos' + (e.hoy.length && e.hoy[e.hoy.length - 1][1] < 1440 ? ' hasta las ' + fmt(e.hoy[e.hoy.length - 1][1]) : '') + '.' : e.txt.replace('Cerrado · ', 'En este momento estamos cerrados; ').replace('abre ', 'abrimos ') + '.'; }
  /* palabras que la tarjeta no conoce: si pesan más que las conocidas, no se adivina (se manda a WhatsApp con la pregunta escrita) */
  var NOSE = 'hola buenas tardes noches dias quiero quisiera podria pueden puede tienen tiene hacen hacer saber favor ustedes usted ahora hoy mismo tambien alguna algun cual cuales donde cuando cuanto como esta estan estoy para sobre necesito ayuda tengo'.split(' ');
  var VOCAB = (function () { var w = {}; BASE.forEach(function (b) { b.p.forEach(function (f) { norm(f).split(' ').forEach(function (x) { if (x.length >= 4) w[x] = 1; }); }); });
    SERV.forEach(function (s) { norm(s[0] + ' ' + (s[1] || '')).split(' ').forEach(function (x) { if (x.length >= 4) w[x] = 1; }); });
    norm([d.nombre, d.rubro, d.direccion, 'horario abierto cerrado precio llegar ubicacion whatsapp domingo lunes martes miercoles jueves viernes sabado manana telefono'].join(' ')).split(' ').forEach(function (x) { if (x.length >= 4) w[x] = 1; });
    return Object.keys(w); })();
  function lev2(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var c = [i]; for (j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
  function conocida(x) { return VOCAB.some(function (v) { return v === x || (x.length >= 5 && v.slice(0, 5) === x.slice(0, 5)) || lev2(x, v) <= (x.length > 6 ? 2 : 1); }); }
  function rara(q) { var c = norm(q).split(' ').filter(function (x) { return x.length >= 4 && NOSE.indexOf(x) < 0; }); if (!c.length) return false;
    var no = c.filter(function (x) { return !conocida(x); }).length; return no > 0 && no >= c.length - no; }
  function diaPregunta(q) { var n = norm(q), hoy = new Date().getDay(); if (/\bpasado manana\b/.test(n)) return (hoy + 2) % 7; if (/\bmanana\b/.test(n) && !/\bde la manana\b|\bpor la manana\b/.test(n)) return (hoy + 1) % 7;
    var w = n.split(' '); for (var i = 0; i < w.length; i++) { var x = diaDe(w[i]); if (x >= 0 && w[i].length >= 5) return x; } return -1; }
  function horarioDia(dd) { var t = []; HOR.forEach(function (h) { if (h.dias.indexOf(dd) >= 0) t = t.concat(h.tramos); }); t.sort(function (a, b) { return a[0] - b[0]; });
    var hoy = new Date().getDay(), nom = dd === hoy ? 'Hoy' : dd === (hoy + 1) % 7 ? 'Mañana' : 'El ' + DIASB[dd];
    if (!t.length) return nom + ' no atendemos.';
    return nom + ' atendemos ' + t.map(function (x) { return x[1] >= 1440 && x[0] === 0 ? 'las 24 horas' : 'de ' + fmt(x[0]) + ' a ' + fmt(x[1]); }).join(' y ') + '.'; }
  function respBase(q) {
    var r = M ? M.buscar(q) : null, k = svEn(q), id = r && r.id;
    if (/\b(instagram|tiktok|facebook|redes)\b/.test(norm(q))) { r = { id: 'redes', puntaje: 1 }; id = 'redes'; }
    if (HOR && diaPregunta(q) >= 0 && /atiend|abre|abie|trabaj|horar|hora|cierr|atenc/.test(norm(q))) { r = { id: 'horario', puntaje: 1 }; id = 'horario'; k = -1; }
    if (k < 0 && id !== 'gracias' && !(r && r.saludo) && rara(q)) r = id = null;
    if (r && r.saludo) return saludo();
    if (k >= 0 && (!id || ['precio', 'cita', 'servicios', 'quien', 'contacto'].indexOf(id) >= 0 || (r.puntaje || 0) < .8)) return deServicio(k, id);
    if (r && r.dudas) return { t: '¿Te refieres a esto?', ch: r.dudas.map(function (x) { return [etiqueta(x.id), x.p[0]]; }) };
    switch (id) {
      case 'quien': return { t: (d.nombre ? 'Somos ' + d.nombre + '. ' : '') + (d.rubro ? d.rubro + '. ' : '') + (d.frase ? String(d.frase).replace(/[.!?…]?\s*$/, '. ') : '') + (SERV.length ? 'Te puedo contar nuestros servicios, el horario o cómo llegar.' : 'Te puedo dar el horario o cómo llegar.'), ch: SERV.length ? [['Servicios', 'servicios'], ['Horario', 'horario']] : [['Horario', 'horario']] };
      case 'horario': if (!d.horario || d.plan === 'basica') return { t: 'El horario no está en mi tarjeta, pero te lo confirman al instante por WhatsApp.', a: [accWa('Hola, ¿cuál es su horario de atención?')] };
        var dq = HOR ? diaPregunta(q) : -1;
        if (dq >= 0 && dq !== new Date().getDay()) return { t: horarioDia(dq), a: [accWa('Hola, quiero confirmar su horario del ' + DIASB[dq])] };
        return { t: hoyTxt() + ' Nuestro horario es: ' + String(d.horario).replace(/\n+/g, '. ') + '.', a: [mapa && A(mapa, 'Cómo llegar', 'map', 1), accWa('Hola, quiero confirmar su horario')] };
      case 'ubicacion': if (!mapa) return { t: 'Atendemos sin local físico. Escríbenos por WhatsApp y coordinamos contigo.', a: [accWa('Hola, ¿dónde los puedo encontrar?')] };
        return { t: (d.direccion ? 'Estamos en ' + d.direccion + '. ' : 'Aquí tienes nuestra ubicación. ') + 'Toca el botón y el mapa te lleva directo.', a: [A(mapa, 'Google Maps', 'map'), waze && A(waze, 'Waze', 'nav', 1)] };
      case 'servicios': if (!SERV.length || d.plan === 'basica') return { t: 'Para conocer todo lo que ofrecemos, escríbenos por WhatsApp y te contamos.', a: [accWa('Hola, ¿qué servicios ofrecen?')] };
        return { t: 'Ofrecemos ' + lista(SERV.map(function (s) { return s[0]; })) + '. ¿Sobre cuál quieres saber más?', ch: SERV.slice(0, 6).map(function (s) { return [s[0], s[0]]; }) };
      case 'precio': return { t: 'Los precios dependen de lo que necesites. ' + nombre + ' te los da al instante por WhatsApp.' + (SERV.length ? ' Dime qué servicio te interesa y te preparo el mensaje.' : ''), a: [accWa('Hola, quisiera saber sus precios')], ch: SERV.slice(0, 4).map(function (s) { return [s[0], 'precio de ' + s[0]]; }) };
      case 'contacto': return { t: num ? 'Nos escribes o llamas al ' + String(d.whatsapp).replace(/(\d{3})(\d{3})(\d+)/, '$1 $2 $3') + '. Por WhatsApp respondemos más rápido.' : 'Escríbenos por nuestras redes.', a: [accWa(d.mensaje || 'Hola, vi tu tarjeta digital'), num && A('tel:+' + num, 'Llamar', 'tel', 1)] };
      case 'llamar': return num ? { t: 'Claro, toca el botón para llamar.', a: [A('tel:+' + num, 'Llamar ahora', 'tel')] } : { t: 'No tengo un número para llamar en mi tarjeta.' };
      case 'cita': return { t: 'Con gusto. Te dejo el mensaje listo para agendar por WhatsApp; solo dinos el día y la hora que prefieres.', a: [accWa('Hola, quiero agendar una cita. ¿Qué días y horas tienen disponibles?')] };
      case 'correo': return d.correo ? { t: 'Nuestro correo es ' + d.correo + '.', a: [A('mailto:' + d.correo, 'Escribir correo', 'mail')] } : { t: 'No tengo correo en mi tarjeta; por WhatsApp te atienden enseguida.', a: [accWa('Hola')] };
      case 'redes': return RS.length ? { t: 'Síguenos en ' + lista(RS.map(function (x) { return x[1]; })) + '.', a: RS.map(function (x, j) { return A(x[2], x[1], x[0], j > 0); }) } : { t: 'Por ahora nos encuentras por WhatsApp.', a: [accWa('Hola')] };
      case 'guardar': return { t: 'Toca el botón y guarda nuestro contacto en tu teléfono.', a: [{ b: 'vc', t: 'Guardar contacto', i: 'usr' }] };
      case 'compartir': return { t: 'Gracias por recomendarnos. Toca el botón para compartir esta tarjeta.', a: [{ b: 'sh', t: 'Compartir', i: 'sh' }] };
      case 'qr': return { t: 'Gira la tarjeta de arriba: atrás está el código QR y el botón para descargarlo e imprimirlo.', a: [{ b: 'gira', t: 'Ver el QR', i: 'gir' }] };
      case 'presentar': return { presentar: true };
      case 'gracias': return { t: '¡A ti! Aquí estoy cuando me necesites.' };
    }
    return { t: 'Esa respuesta no está en mi tarjeta, pero te contestan rápido por WhatsApp. Ya te dejé tu pregunta escrita.', a: [accWa('Hola, vi su tarjeta y quiero preguntar: ' + q)], ch: CHIPS.slice(0, 4) };
  }
  function etiqueta(id) { return { quien: 'Quiénes somos', horario: 'Horario', ubicacion: 'Ubicación', servicios: 'Servicios', precio: 'Precios', contacto: 'Contacto', llamar: 'Llamar', cita: 'Agendar', correo: 'Correo', redes: 'Redes', guardar: 'Guardar contacto', compartir: 'Compartir', qr: 'Código QR', presentar: 'Escuchar la tarjeta' }[id] || id; }
  function deServicio(k, id) {
    var s = SERV[k], pr = /\$\s?\d/.test(s[1] || '');
    if (id === 'precio') return { t: pr ? s[0] + ': ' + s[1] + '.' : 'El precio de ' + s[0] + ' te lo confirman al instante por WhatsApp. Ya te dejé el mensaje listo.', a: [accWa('Hola, quisiera saber el precio de ' + s[0])] };
    if (id === 'cita') return { t: 'Perfecto, agendemos ' + s[0] + '. Te dejo el mensaje listo por WhatsApp.', a: [accWa('Hola, quiero agendar ' + s[0] + '. ¿Qué días tienen disponibles?')] };
    return { t: 'Sí, ofrecemos ' + s[0] + (s[1] ? ': ' + s[1] : '') + '. ¿Quieres pedirlo o saber el precio?', a: [accWa('Hola, quiero información sobre ' + s[0])], ch: [['Precio', 'precio de ' + s[0]], ['Agendar', 'agendar ' + s[0]]] };
  }
  function saludo() {
    return { t: (quien ? 'Hola, soy ' + quien + ', de ' + nombre + '. ' : 'Hola, bienvenido a ' + nombre + '. ') + 'Pregúntame lo que quieras: el horario, dónde estamos o nuestros servicios.', ch: CHIPS.filter(function (c) { return c[1] !== '__presentar'; }).slice(0, 5) };
  }
  function presentacion() {
    var p = [(quien ? 'Hola, soy ' + quien + '. ' : 'Hola. ') + 'Te presento a ' + nombre + '.'];
    if (d.rubro) p.push(d.rubro + '.'); if (d.frase) p.push(d.frase);
    if (SERV.length && d.plan !== 'basica') p.push('Ofrecemos ' + lista(SERV.map(function (s) { return s[0]; })) + '.');
    if (d.horario && d.plan !== 'basica') { var h = hoyTxt(); p.push((h ? h + ' ' : '') + 'Atendemos ' + String(d.horario).replace(/\n+/g, ', ') + '.'); }
    if (d.direccion) p.push('Nos encuentras en ' + d.direccion + '.');
    if (num) p.push('Para cualquier cosa, toca el botón de WhatsApp. ¡Te esperamos!');
    return { t: p.join(' '), a: [accWa(d.mensaje || 'Hola, vi tu tarjeta digital'), mapa && A(mapa, 'Cómo llegar', 'map', 1)] };
  }

  /* =====================================================================
     1.0.8 · MENTE (Pro y Premium Elite): menos errores y conversación continua.
     Usa tarjeta-mente.js si está cargada; si no, queda el entendimiento de siempre (respBase). Todo en memoria de la página: se borra al cerrar.
     ===================================================================== */
  var ME = window.TarjetaMente || null;
  var ELITE = d.plan === 'elite';
  var FAQ = ELITE && Array.isArray(d.faq) ? d.faq.filter(function (f) { return f && f[0] && f[1]; }).slice(0, 8) : [];
  var USTED = ELITE && d.tono === 'usted';
  var S = { tema: '', k: -1, dia: -1, of: null, n: 0 };
  if (ME) {
    NOSE = NOSE.concat('urgente urgencia emergencia puedo puedes podemos podria podrian pueden pasame pasar dame deme dime digame decir mandame enviame muestrame mostrar saber ayuda favor tarde noche buenas buenos disculpe disculpa perdone perdon queria gustaria exactamente nada algo alguien nadie todo todos negocio local tienda consultorio clinica oficina establecimiento lugar sitio empresa taller restaurante salon cafeteria peluqueria panaderia ustedes mismo mismos cosa cosas'.split(' '));
    VOCAB = VOCAB.concat('sabados domingos lunes martes miercoles jueves viernes hoy atender atienden dirigen dedican tienen venden hacen ofrecen hacemos'.split(' '));
  }
  var VOCABT = ME ? VOCAB.map(ME.T) : [], MARCOT = ME ? ME.vocab.map(ME.T) : [];
  var conoceT = function (x) { var t = ME.T(x); return VOCABT.some(function (v) { return ME.eq(t, v); }); };
  var esMarco = function (x) { var t = ME.T(x); return MARCOT.some(function (v) { return ME.eq(t, v); }); };
  /* ¿habla de algo que la tarjeta no conoce (otro lugar, otro negocio)? Solo en preguntas cortas: en las largas manda la palabra clave */
  function raraN(q) { var w = ME.N(q).split(' ').filter(Boolean); if (w.length > 8) return false;
    var c = w.filter(function (x) { return x.length >= 4 && NOSE.indexOf(x) < 0 && !esMarco(x); }); if (!c.length) return false;
    var no = c.filter(function (x) { return !conoceT(x); }).length; return no > 0 && no >= c.length - no; }
  var FUERA_REG = /\b(ubicacion|horario|llamar|telefono|correo|contacto|redes)\b/;
  var hoyDia = function () { return new Date().getDay(); };
  var precioDe = function (s) { var p = ELITE && s[2] ? String(s[2]).trim() : ''; return p || (/\$\s?\d/.test(s[1] || '') ? String(s[1]).trim() : ''); };
  function duracionDe(s) { var m = /(\d+(?:[.,]\d+)?)\s*(minutos?|mins?|horas?|hrs?|h)\b/i.exec((s[1] || '') + ' ' + (ELITE ? (s[2] || '') : '')); if (!m) return '';
    return m[1] + ' ' + (/^h/i.test(m[2]) ? (+m[1].replace(',', '.') === 1 ? 'hora' : 'horas') : 'minutos'); }
  var nomSv = function (k) { return SERV[k] ? SERV[k][0] : ''; };
  var etq = function (ks) { return ks.length > 1 ? ':' + ks.join(',') : ks.length ? ':' + ks[0] : ''; };
  function saludoHora(n) { var h = new Date().getHours(); return /buenas noches/.test(n) ? 'Buenas noches' : /buenas tardes/.test(n) ? 'Buenas tardes' : /buenos dias|buen dia/.test(n) ? 'Buenos días' : h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; }
  var chipsMenu = function () { return CHIPS.filter(function (c) { return c[1] !== '__presentar'; }).slice(0, 5); };
  var chipsSv = function (sin) { var o = []; SERV.forEach(function (s, k) { if (k !== sin && o.length < 6) o.push([s[0], s[0]]); }); return o; };
  var accVc = function () { return { b: 'vc', t: 'Guardar contacto', i: 'usr', s: 1 }; };

  /* horario: abre / cierra / un día / varios días / estado de hoy */
  function horarioResp(I, n) {
    if (!d.horario || d.plan === 'basica') return { t: 'El horario no está en mi tarjeta, pero te lo confirman al instante por WhatsApp.', a: [accWa('Hola, ¿cuál es su horario de atención?')] };
    var dd = I.dias || [], hoy = hoyDia(), cierra = /\bcierr|hasta que hora|terminan|salen\b/.test(n), abre = !cierra && /\babr(en|e|imos)\b|apertura|empiezan|desde que hora/.test(n), t = '';
    var oferta = mapa ? { t: ' ¿Te muestro cómo llegar?', of: { id: 'ubicacion' } } : num ? { t: ' ¿Quieres agendar una cita?', of: { id: 'cita' } } : { t: '', of: null };
    if (HOR && dd.length && !(dd.length === 1 && dd[0] === hoy)) {
      t = dd.slice(0, 2).map(function (x) { var tr = []; HOR.forEach(function (h) { if (h.dias.indexOf(x) >= 0) tr = tr.concat(h.tramos); }); tr.sort(function (a, b) { return a[0] - b[0]; });
        var nom = x === hoy ? 'Hoy' : x === (hoy + 1) % 7 ? 'Mañana' : 'El ' + DIASB[x];
        if (!tr.length) return nom + ' no atendemos.';
        if (cierra) return nom + ' cerramos a las ' + fmt(tr[tr.length - 1][1]) + '.';
        if (abre) return nom + ' abrimos a las ' + fmt(tr[0][0]) + '.';
        return horarioDia(x); }).join(' ');
      return { t: t + oferta.t, a: [accWa('Hola, quiero confirmar su horario del ' + DIASB[dd[0]]), mapa && A(mapa, 'Cómo llegar', 'map', 1)], of: oferta.of };
    }
    var e = HOR ? estadoHoy() : null;
    if (e && (cierra || abre)) {
      if (cierra) t = e.hoy.length ? (e.abierto ? 'Hoy cerramos a las ' : 'Hoy cerramos a las ') + fmt(e.hoy[e.hoy.length - 1][1]) + '.' : e.txt.replace('Cerrado · ', 'Hoy no atendemos; ').replace('abre ', 'abrimos ') + '.';
      else t = e.hoy.length ? 'Hoy abrimos a las ' + fmt(e.hoy[0][0]) + '.' : e.txt.replace('Cerrado · ', 'Hoy no atendemos; ').replace('abre ', 'abrimos ') + '.';
      return { t: t + ' Nuestro horario es: ' + String(d.horario).replace(/\n+/g, '. ') + '.' + oferta.t, a: [mapa && A(mapa, 'Cómo llegar', 'map', 1), accWa('Hola, quiero confirmar su horario')], of: oferta.of };
    }
    return { t: hoyTxt() + ' Nuestro horario es: ' + String(d.horario).replace(/\n+/g, '. ') + '.' + oferta.t, a: [mapa && A(mapa, 'Cómo llegar', 'map', 1), accWa('Hola, quiero confirmar su horario')], of: oferta.of };
  }
  /* precio de uno o varios servicios, o de todos los que tienen precio */
  function precioResp(I, q) {
    var ks = (I.ks || []).filter(function (k) { return SERV[k]; });
    if (ks.length === 1) { var s = SERV[ks[0]], p = precioDe(s);
      return p ? { t: s[0] + ': ' + p + '. ¿Te lo agendo?', a: [accWa('Hola, quiero agendar ' + s[0] + '. ¿Qué días tienen disponibles?')], of: { id: 'cita', ks: [ks[0]] } }
        : { t: 'El precio de ' + s[0] + ' te lo confirman al instante por WhatsApp. Ya te dejé el mensaje listo. ¿Quieres agendarlo?', a: [accWa('Hola, quisiera saber el precio de ' + s[0])], of: { id: 'cita', ks: [ks[0]] } }; }
    if (ks.length > 1) { var con = ks.filter(function (k) { return precioDe(SERV[k]); });
      return con.length ? { t: ks.map(function (k) { var pk = precioDe(SERV[k]); return SERV[k][0] + (pk ? ': ' + pk : ': consúltalo por WhatsApp'); }).join('. ') + '.', a: [accWa('Hola, quisiera saber el precio de ' + ks.map(nomSv).join(' y '))] }
        : { t: 'Los precios de ' + lista(ks.map(nomSv)) + ' te los confirman al instante por WhatsApp.', a: [accWa('Hola, quisiera saber el precio de ' + ks.map(nomSv).join(' y '))] }; }
    var L = d.plan === 'basica' ? [] : SERV.map(function (s, k) { return [k, precioDe(s)]; }).filter(function (x) { return x[1]; });
    if (L.length) return { t: 'Algunos precios: ' + L.slice(0, 5).map(function (x) { return SERV[x[0]][0] + ' ' + x[1]; }).join('; ') + '. Para otros, pregúntanos por WhatsApp.', a: [accWa(I.preg ? 'Hola, vi su tarjeta y quiero preguntar: ' + I.preg : 'Hola, quisiera saber sus precios')], ch: SERV.slice(0, 4).map(function (s) { return [s[0], 'precio de ' + s[0]]; }) };
    return { t: 'Los precios dependen de lo que necesites. ' + nombre + ' te los da al instante por WhatsApp.' + (SERV.length && d.plan !== 'basica' ? ' Dime qué servicio te interesa y te preparo el mensaje.' : ''), a: [accWa(I.preg ? 'Hola, vi su tarjeta y quiero preguntar: ' + I.preg : 'Hola, quisiera saber sus precios')], ch: d.plan === 'basica' ? [] : SERV.slice(0, 4).map(function (s) { return [s[0], 'precio de ' + s[0]]; }) };
  }
  /* arma la respuesta de un tema ya entendido */
  function armar(I, q, n) {
    var id = I.id, k = (I.ks || [])[0], s = k != null ? SERV[k] : null;
    switch (id) {
      case 'horario': return horarioResp(I, n || '');
      case 'precio': return precioResp(I, q);
      case 'servicio': return { t: 'Sí, ofrecemos ' + s[0] + (s[1] ? ': ' + s[1] : '') + '. ¿Quieres agendarlo?' + (precioDe(s) ? ' Su precio: ' + precioDe(s) + '.' : ''), a: [accWa('Hola, quiero información sobre ' + s[0])], ch: [['Precio', 'precio de ' + s[0]], ['Agendar', 'agendar ' + s[0]]], of: { id: 'cita', ks: [k] } };
      case 'duracion': if (!s) return { t: 'La duración depende del servicio. Dime cuál te interesa.', ch: chipsSv(-1), a: [accWa('Hola, quisiera saber cuánto dura el servicio')] };
        var du = duracionDe(s); return du ? { t: s[0] + ' dura ' + du + '. ¿Quieres agendarlo?', a: [accWa('Hola, quiero agendar ' + s[0] + '. ¿Qué días tienen disponibles?')], of: { id: 'cita', ks: [k] } }
          : { t: 'No tengo la duración de ' + s[0] + ' en mi tarjeta, pero te la confirman al instante por WhatsApp.', a: [accWa('Hola, ¿cuánto dura ' + s[0] + '?')] };
      case 'cita': if (s) return { t: 'Perfecto, agendemos ' + s[0] + '. Te dejo el mensaje listo por WhatsApp.', a: [accWa('Hola, quiero agendar ' + s[0] + '. ¿Qué días tienen disponibles?')] };
        return { t: 'Con gusto. Te dejo el mensaje listo para agendar por WhatsApp; solo dinos el día y la hora que prefieres.', a: [accWa('Hola, quiero agendar una cita. ¿Qué días y horas tienen disponibles?')] };
      case 'servicios': if (!SERV.length || d.plan === 'basica') return { t: 'Para conocer todo lo que ofrecemos, escríbenos por WhatsApp y te contamos.', a: [accWa('Hola, ¿qué servicios ofrecen?')] };
        return { t: 'Ofrecemos ' + lista((I.excl != null ? SERV.filter(function (x, j) { return j !== I.excl; }) : SERV).map(function (x) { return x[0]; })) + '. ¿Sobre cuál quieres saber más?', ch: chipsSv(I.excl != null ? I.excl : -1) };
      case 'faq': return { t: FAQ[k][1], a: [accWa('Hola, vi su tarjeta y quiero preguntar: ' + FAQ[k][0].replace(/[¿?]/g, ''))] };
      case 'quien': var qq = respBase('quienes son'); qq.of = SERV.length && d.plan !== 'basica' ? { id: 'servicios' } : { id: 'horario' }; return qq;
      case 'ubicacion': var u = respBase('donde quedan'); if (mapa && d.horario && d.plan !== 'basica') { u.t += ' ¿Quieres ver el horario?'; u.of = { id: 'horario' }; } return u;
      case 'contacto': case 'llamar': case 'correo': case 'redes': case 'guardar': case 'compartir': case 'qr': return respBase({ contacto: 'telefono', llamar: 'llamar', correo: 'correo', redes: 'redes', guardar: 'guardar contacto', compartir: 'compartir', qr: 'codigo qr' }[id]);
      case 'presentar': return presentacion();
      case 'saludo': return { t: saludoHora(n || '') + '. ' + (quien ? 'Soy ' + quien + ', asistente de ' + nombre + '. ' : 'Bienvenido a ' + nombre + '. ') + 'Pregúntame lo que quieras: el horario, dónde estamos o nuestros servicios.', ch: chipsMenu() };
      case 'gracias': return { t: '¡Con gusto! Si necesitas algo más, aquí estoy.', ch: chipsMenu().slice(0, 3), a: [accVc(), accWa(d.mensaje || 'Hola, vi tu tarjeta digital')] };
      case 'adios': return { t: 'Hasta pronto. Gracias por visitar a ' + nombre + '.', a: [accVc(), accWa(d.mensaje || 'Hola, vi tu tarjeta digital')] };
      case 'cierre': return { t: 'Perfecto. Cuando quieras, aquí estaré. Te dejo estas opciones por si te sirven.', ch: chipsMenu().slice(0, 3), a: [accVc(), accWa(d.mensaje || 'Hola, vi tu tarjeta digital')] };
      case 'identidad': return { t: 'Soy ' + (quien ? quien + ', ' : '') + 'el asistente virtual de ' + nombre + ', no una persona. Respondo con la información de esta tarjeta; si necesitas algo más, te atienden por WhatsApp.', ch: chipsMenu().slice(0, 4) };
      case 'cortesia': return { t: 'Muy bien, gracias por preguntar. ¿En qué te puedo ayudar?', ch: chipsMenu().slice(0, 4) };
      case 'menu': return { t: 'Claro. ¿Qué más quieres saber?', ch: chipsMenu() };
      case 'fuera': return { t: 'Eso se sale de lo que sé: soy el asistente de ' + nombre + ' y solo conozco la información de esta tarjeta. Pregúntame por el horario, la ubicación o los servicios.', ch: chipsMenu().slice(0, 4) };
      case 'dudas': return { t: '¿Te refieres a esto?', ch: I.dudas.map(function (x) { return x.id === 'servicio' ? [x.p[0], x.p[0]] : [etiqueta(x.id), x.p[0]]; }) };
    }
    return { t: 'Esa respuesta no está en mi tarjeta, pero te contestan rápido por WhatsApp. Ya te dejé tu pregunta escrita.', a: [accWa('Hola, vi su tarjeta y quiero preguntar: ' + q)], ch: CHIPS.slice(0, 4), nose: true };
  }
  var PARTE = /\b(?:y|e|ademas|tambien|aparte)\b|,/;
  var WANT = /\b(quiero|quisiera|necesito|deseo|busco|ocupo|me gustaria|voy a querer|dame|deme)\b/, INFO = /\b(saber|informacion|conocer|detalle|detalles|cuentame|que es|en que consiste|interesa)\b/;
  var REF = /\b(ese|esa|eso|ese mismo|esa misma|el mismo|la misma|ese servicio)\b|\b(lo|la) quiero\b|\bme (lo|la) llevo\b/;
  /* entiende la pregunta → {id, ks, dias, ...} (o null si no sabe) */
  function entender(q, n) {
    var hoy = hoyDia(), TM = ME.temas(n), top = TM[0] || { id: '', s: 0 }, SV = d.plan === 'basica' ? [] : SERV;
    var sv = SV.length ? ME.servicios(n, SV) : [], dd = ME.dias(n, hoy), ks = sv.map(function (x) { return x.k; });
    var corto = n.split(' ').length <= 6, tema = S.tema, enCtx = S.n > 0 && S.k >= 0 && /^(servicio|cita|precio|duracion)$/.test(tema);
    /* varios temas en una misma frase: «horario y dirección», «¿qué tienen y cuánto cuesta?» */
    var partes = n.split(PARTE).map(function (x) { return x.trim(); }).filter(Boolean);
    if (partes.length > 1) { var L = [];
      partes.forEach(function (p) { var t0 = ME.temas(p)[0], sp = SV.length ? ME.servicios(p, SV) : [];
        if (t0 && (t0.s >= 2 || (t0.id === 'servicios' && t0.s >= 1))) L.push({ id: t0.id, ks: sp.map(function (x) { return x.k; }), dias: ME.dias(p, hoy) });
        else if (sp.length && L.length && /^(precio|cita)$/.test(L[L.length - 1].id)) sp.forEach(function (x) { L[L.length - 1].ks.push(x.k); }); });
      var ids = []; L.forEach(function (x) { if (ids.indexOf(x.id) < 0) ids.push(x.id); });
      if (ids.length >= 2 && ids.indexOf('precio') >= 0 && ids.indexOf('servicios') >= 0 && sv.length) return { id: 'precio', ks: [sv[0].k] };
      if (ids.length >= 2) return { multi: ids.slice(0, 3).map(function (i) { return L.filter(function (x) { return x.id === i; })[0]; }) };
      if (ids.length === 1 && L[0].id === 'precio' && (L.length > 1 || L[0].ks.length > 1)) { var all = []; L.forEach(function (x) { x.ks.forEach(function (k) { if (all.indexOf(k) < 0) all.push(k); }); }); return { id: 'precio', ks: all }; } }
    var id = top.s >= 2 ? top.id : '';
    if (!id && top.s === 1 && top.id === 'servicios') id = 'servicios_debil';
    /* cuánto dura / demora */
    if (/\b(dura|duran|duracion|demora|demoran|tarda|tardan)\b|\bcuanto tiempo\b/.test(n) && !/\b(precio|cuesta|cobran)\b/.test(n)) return { id: 'duracion', ks: ks.length ? [ks[0]] : (enCtx ? [S.k] : []) };
    /* día suelto o «¿hasta qué hora?» → horario */
    if (HOR && dd.length && (!id || id === 'horario') && !sv.length) return { id: 'horario', dias: dd };
    if (id === 'horario') { var dx = dd.length ? dd : (/\bhasta que hora|\bcierr|\bsalen|\bterminan/.test(n) && S.dia >= 0 && S.tema === 'horario' ? [S.dia] : []); return { id: 'horario', dias: dx }; }
    if (!id && !sv.length && HOR && /\bhasta que hora\b|\bcierran\b/.test(n)) return { id: 'horario', dias: S.dia >= 0 && S.tema === 'horario' ? [S.dia] : [] };
    /* servicio nombrado */
    if (sv.length && /^(|precio|cita|servicios_debil)$/.test(id)) {
      var pk = id === 'precio' ? sv.filter(function (x) { return x.sc >= sv[0].sc - .01; }).map(function (x) { return x.k; }) : [sv[0].k];
      if (sv.length > 1 && sv[1].sc >= sv[0].sc - .01 && id !== 'precio' && corto) { return { id: 'dudas', dudas: sv.slice(0, 3).map(function (x) { return { id: 'servicio', p: [nomSv(x.k)] }; }) }; }
      if (id === 'precio' || (!id && tema === 'precio' && S.n > 0 && corto && !WANT.test(n))) return { id: 'precio', ks: pk };
      if (id === 'cita' || (!id && WANT.test(n) && !INFO.test(n)) || (!id && tema === 'cita' && S.n > 0 && corto)) return { id: 'cita', ks: [sv[0].k] };
      return { id: 'servicio', ks: [sv[0].k] }; }
    if (id === 'servicios_debil') { if (!sv.length) { if (raraN(q)) return null; id = 'servicios'; } }
    /* seguimientos con memoria: «¿cuánto cuesta?», «quiero ese», «¿y el otro?» */
    if (id === 'precio' && !sv.length && enCtx && !/\bprecios\b|\btodos\b|\blos precios\b/.test(n)) return { id: 'precio', ks: [S.k] };
    if ((id === 'cita' || !id) && enCtx && REF.test(n) && (id === 'cita' || WANT.test(n) || n.split(' ').length <= 4)) return { id: 'cita', ks: [S.k] };
    if (!id && S.k >= 0 && /\b(el otro|la otra|los demas|las demas|otro servicio|otros servicios|que mas hacen)\b/.test(n)) return { id: 'servicios', excl: S.k };
    if (id === 'servicios' && S.k >= 0 && /\b(otros|aparte|ademas|demas)\b/.test(n)) return { id: 'servicios', excl: sv.length ? sv[0].k : S.k };
    if (id === 'precio') return { id: 'precio', ks: [], preg: ks.length ? '' : (n.split(' ').length > 3 && !/^(cuanto cuesta|cuanto cobran|cuanto vale|precios?|cuanto sale)$/.test(n) ? q.replace(/[¿?]/g, '').trim() : '') };
    if (id && (id === 'servicios' || id === 'cita' || id === 'quien' || id === 'compartir' || id === 'guardar' || id === 'qr' || id === 'presentar')) return { id: id };
    /* los temas de «datos del negocio»: si la pregunta habla de algo que la tarjeta no conoce, no se adivina */
    if (id && FUERA_REG.test(id)) { if (!sv.length && raraN(q)) return null; return { id: id }; }
    if (id) return { id: id };
    /* nada claro: el motor de siempre */
    var r = M ? M.buscar(q) : null;
    if (r && r.saludo) return { id: 'saludo' };
    if (r && r.dudas) return { id: 'dudas', dudas: r.dudas };
    if (r && r.id && !raraN(q) && ['gracias', 'precio'].indexOf(r.id) < 0 && (r.puntaje || 0) >= .6) return { id: r.id };
    return null;
  }
  function recordar(I, r) {
    var id = I.id; S.n++;
    S.tema = id; if (/^(servicio|precio|cita|duracion)$/.test(id) && I.ks && I.ks.length === 1) S.k = I.ks[0]; else if (id === 'servicios' || id === 'quien') S.k = -1;
    if (id === 'horario') S.dia = I.dias && I.dias.length === 1 ? I.dias[0] : S.dia;
    S.of = r.of || null;
  }
  function conPaso(r, I) {
    if ((r.a || []).some(Boolean)) return r;
    var a = [];
    if (num) a.push(accWa(d.mensaje || 'Hola, vi tu tarjeta digital'));
    if (mapa && I.id !== 'ubicacion') a.push(A(mapa, 'Cómo llegar', 'map', 1)); else a.push(accVc());
    r.a = a.filter(Boolean); return r;
  }
  function idDe(I) { var id = I.id; if (id === 'horario') return 'horario' + (I.dias && I.dias.length ? ':' + I.dias.join(',') : ''); if (id === 'faq') return 'faq:' + I.ks[0]; return id + (I.ks && I.ks.length ? etq(I.ks) : ''); }
  function respNueva(q) {
    var n = ME.N(q), co = ME.cortesia(n), top = ME.temas(n)[0] || { s: 0 }, I = null, r;
    var cierra = function (I2, r2) { r2 = conPaso(r2, I2); if (S.of && /\?\s*$/.test(r2.t || '') && !r2.ch) r2.ch = [['Sí', 'sí'], ['No, gracias', 'no']]; r2.id = I2.multi ? I2.multi.map(function (x) { return idDe(x); }).join('+') : idDe(I2); if (USTED) r2.t = ME.usted(r2.t); return r2; };
    if (/\b(de|del|a|al|las|los|para|con|que|y|en|el|la|un|una|por|sobre)$/.test(n) && n.split(' ').length <= 7 && top.s < 4 && !ME.cortesia(n)) { S.of = null; return conPaso({ t: 'Parece que la frase se cortó. ¿Qué quieres saber?', ch: [['🕒 Horario', 'horario'], ['✨ Servicios', 'servicios'], ['📍 Ubicación', 'donde quedan']], id: 'cortada' }, { id: 'menu' }); }
    if (ME.fuera(n, true)) I = { id: 'fuera' };
    else if ((co === 'identidad' || co === 'cortesia') && top.s < 4) I = { id: co };
    else if (co && top.s < 2) {
      if (co === 'si' || co === 'ack') { var of = S.of; if (of) { I = { id: of.id, ks: of.ks, dias: of.dias }; } else I = { id: co === 'si' ? 'menu' : 'cierre' }; }
      else I = { id: co };
    }
    if (!I && FAQ.length) { var f = ME.faq(n, FAQ, SERV); if (f) I = { id: 'faq', ks: [f.k] }; }
    if (!I && top.s < 2 && ME.fuera(n) && !(d.plan !== 'basica' && ME.servicios(n, SERV).length)) I = { id: 'fuera' };
    /* 1.0.10 · domicilio / envíos / delivery: si la tarjeta no lo dice (ni FAQ ni servicio), se dice «no sé» y se manda a WhatsApp (antes respondía la lista de servicios o el horario) */
    if (!I && /\b(domicilios?|delivery|envios?|a mi casa|a la casa)\b/.test(n) && !(d.plan !== 'basica' && ME.servicios(n, SERV).length)) I = { id: 'nose' };
    if (!I) { var E = entender(q, n); if (E && E.multi) { I = E; } else I = E; }
    if (!I || I.id === 'nose') { r = armar({ id: 'nose' }, q, n); I = { id: 'nose' }; recordar(I, r); r.id = 'nose'; r = conPaso(r, I); if (USTED) r.t = ME.usted(r.t); return r; }
    if (I.multi) {
      var rs = I.multi.map(function (x) { return armar(x, q, n); }), t = rs.map(function (x, j) { var tx = x.t; return j ? tx.replace(/ ¿(Te muestro cómo llegar|Quieres [^?]*|Te lo agendo)\?/g, '') : tx.replace(/ ¿(Te muestro cómo llegar|Quieres [^?]*|Te lo agendo)\?/g, ''); }).join(' ');
      var ac = []; rs.forEach(function (x) { (x.a || []).forEach(function (y) { if (y && ac.length < 3 && !ac.some(function (z) { return z.h === y.h && z.b === y.b; })) ac.push(y); }); });
      r = { t: t, a: ac, ch: [] }; recordar(I.multi[0], r); r.of = null; S.tema = I.multi[I.multi.length - 1].id;
      return cierra(I, r);
    }
    r = armar(I, q, n);
    if (r.nose) { r.id = 'nose'; recordar({ id: 'nose' }, r); r = conPaso(r, { id: 'nose' }); if (USTED) r.t = ME.usted(r.t); return r; }
    if (r.presentar) r = presentacion();
    recordar(I, r);
    return cierra(I, r);
  }
  function resp(q) { return ME ? respNueva(q) : respBase(q); }

  /* ---------- conversación en pantalla ---------- */
  var chat = $('#chat'), msgs = $('#msgs'), orbe = $('#orbe'), ay = $('#ay'), inp = $('#q');
  var ayOrig = ay.innerHTML, saludado = false;
  V.onHabla = function (on) { orbe.dataset.st = on ? 'habla' : (orbe.dataset.st === 'habla' ? '' : orbe.dataset.st || ''); };
  function abrir() { if (!chat.classList.contains('on')) chat.classList.add('on'); }
  function bajar() { msgs.scrollTop = msgs.scrollHeight; }
  function burbuja(cl, html) { var m = document.createElement('div'); m.className = 'm ' + cl; m.innerHTML = html; msgs.appendChild(m); bajar(); return m; }
  function pintar(r) {
    var acc = (r.a || []).filter(Boolean).map(function (x) {
      return x.b ? '<button type="button" class="sec" data-b="' + x.b + '">' + ic(x.i) + esc(x.t) + '</button>'
        : '<a href="' + esc(x.h) + '" target="_blank" rel="noopener"' + (x.s ? ' class="sec"' : '') + '>' + ic(x.i) + esc(x.t) + '</a>';
    }).join('') + (r.ch || []).filter(Boolean).map(function (c) { return '<button type="button" class="sec" data-q="' + esc(c[1]) + '">' + esc(c[0]) + '</button>'; }).join('');
    return esc(r.t) + (acc ? '<div class="acc">' + acc + '</div>' : '');
  }
  function contestar(r) {
    if (r.presentar) r = presentacion();
    var m = burbuja('bot', '<span class="escribiendo"><i></i><i></i><i></i></span>');
    setTimeout(function () { m.innerHTML = pintar(r); bajar(); V.hablar(dec(r.t)); }, 420);
  }
  function preguntar(q, mostrado) {
    q = String(q || '').trim(); if (!q) return;
    abrir(); V.callar();
    if (q === '__presentar') { burbuja('yo', esc('▶ Escuchar la tarjeta')); contestar({ presentar: true }); return; }
    burbuja('yo', esc(mostrado || q)); contestar(resp(q));
  }
  function escuchar(auto) {
    if (!V.puedeOir) { abrir(); inp.focus(); ay.textContent = V.DENTRO_APP ? 'Aquí no hay micrófono: escribe tu pregunta o ábreme en Chrome o Safari' : 'Escribe tu pregunta o usa el 🎙️ de tu teclado'; return; }
    orbe.dataset.st = 'oye';
    V.escuchar({ callado: !!auto,
      estado: function (tipo, txt) { if (tipo === 'parcial') { inp.value = txt; } else if (tipo === 'permiso') { ay.textContent = 'Permite el micrófono en tu navegador o escribe tu pregunta'; } else if (txt) ay.textContent = txt; },
      final: function (txt) { orbe.dataset.st = ''; ay.innerHTML = ayOrig; inp.value = ''; preguntar(txt); },
      nada: function (m) { orbe.dataset.st = ''; abrir();
        if (m === 'permiso') return;
        /* como Aura: en iPhone NO reintenta solo (un intento seguido lo deja sordo) */
        ay.textContent = (V.IOS && window.top !== window) ? 'En la vista previa el iPhone no deja usar el micrófono: toca «▶ Probar mi tarjeta» o escribe tu pregunta'
          : 'No alcancé a escucharte. Toca 🎙️ y habla enseguida, o escribe tu pregunta'; }
    });
  }
  orbe.addEventListener('click', function () {
    if (V.hablando) { V.callar(); orbe.dataset.st = ''; return; }
    if (V.oyendo) return;
    if (!saludado) { saludado = true; abrir(); var s = saludo(); burbuja('bot', pintar(s));
      /* iPhone (receta de Aura): el micrófono solo se abre desde el toque; abrirlo después del saludo hablado lo deja sordo */
      if (V.IOS) { escuchar(false); return; }
      V.hablar(dec(s.t), function () { escuchar(true); }); if (!V.puedeHablar) escuchar(); return; }
    escuchar(false);
  });
  $('#bMic').addEventListener('click', function () { if (!V.oyendo) escuchar(false); });
  $('#fq').addEventListener('submit', function (e) { e.preventDefault(); var q = inp.value; inp.value = ''; saludado = true; preguntar(q); });
  /* 1.0.8 · dentro de WhatsApp / Instagram / Facebook / TikTok la voz falla: al tocar Escuchar o 🎙️ sale «ábrela en tu navegador» (una vez) */
  document.addEventListener('click', function (e) { if (ME && e.target.closest && e.target.closest('#orbe,#bMic,#bEsc,.b.esc,[data-q="__presentar"]')) ME.avisoNavegador($('#ay') || orbe); }, true);
  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-q]'); if (q) { saludado = true; preguntar(q.dataset.q, q.textContent); return; }
    var b = e.target.closest('[data-b]'); if (b) { var bb = b.dataset.b; if (bb === 'gira') { if (SOLO) { var qf = $('#qf'); if (qf) { qf.scrollIntoView({ behavior: 'smooth', block: 'center' }); qf.classList.add('vuelta'); setTimeout(function () { qf.classList.remove('vuelta'); }, 50); } } else { window.scrollTo({ top: 0, behavior: 'smooth' }); if (!flip.classList.contains('vuelta')) girar(); } } else if ($('#' + bb)) $('#' + bb).click(); else if (bb === 'vc' && $('[data-vc]')) $('[data-vc]').click(); return; }
    var sv = e.target.closest('[data-sv]'); if (sv) { var s = SERV[+sv.dataset.sv]; saludado = true; $('.voz').scrollIntoView({ behavior: 'smooth', block: 'start' }); preguntar(s[0], '¿Qué es ' + s[0] + '?'); }
  });
  if (SOLO) { var EHs = estadoHoy(); ['tcEstado', 'tcEstado2'].forEach(function (id) { var e = document.getElementById(id); if (!e || !EHs) return;
      e.className = 'ab ' + (EHs.abierto ? 'si' : 'no'); e.innerHTML = '<i></i>' + esc(id === 'tcEstado' ? (EHs.abierto ? 'Abierto ahora' : 'Cerrado ahora') : EHs.txt); e.hidden = false; }); }
  window.__tarjetaVoz = { resp: resp, estadoHoy: estadoHoy, leerHorario: leerHorario, reset: function () { S = { tema: '', k: -1, dia: -1, of: null, n: 0 }; } };
})();
/* 1.0.7 · si al abrir la tarjeta la voz quedó «ocupada» por una página anterior (Chrome Android), se libera para que hable */
(function () { try { var s = window.speechSynthesis; if (s && (s.speaking || s.pending)) s.cancel(); } catch (e) {} })();
/* 1.0.6 · AVISO «este teléfono no tiene voz». asis-voz.js (copia fija) no se toca: aquí solo se mira, 1,8 s después de tocar
   «Escuchar» o una pregunta, si el teléfono tiene voces en español. Si no tiene ninguna (o no tiene motor de voz), sale un aviso
   una sola vez por visita. Si el dueño de la tarjeta apagó el sonido (AsisVoz.silencio) o la voz suena, no sale nada. */
(function () {
  var visto = false;
  function aviso() {
    if (visto) return; visto = true;
    var a = document.createElement('div');
    a.setAttribute('role', 'status');
    a.style.cssText = 'position:fixed;left:12px;right:12px;margin:0 auto;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9999;max-width:420px;background:#111827;color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:12px 14px;font:500 14px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);display:flex;gap:10px;align-items:flex-start';
    a.innerHTML = '<span style="font-size:18px">🔇</span><span style="flex:1"><b>Tu teléfono no tiene voz en español.</b> Para oír la tarjeta: Ajustes → Accesibilidad → Texto a voz → Idioma: <b>Español (Estados Unidos)</b>. Mientras, lee las respuestas aquí.</span><button type="button" aria-label="Cerrar" style="background:none;border:0;color:#fff;font-size:20px;line-height:1;padding:0 2px;min-height:0;cursor:pointer">×</button>';
    a.querySelector('button').addEventListener('click', function () { a.remove(); });
    document.body.appendChild(a);
    setTimeout(function () { if (a.parentNode) a.remove(); }, 14000);
  }
  function revisar() {
    if (visto) return;
    var V = window.AsisVoz; if (V && V.silencio) return;
    var s = window.speechSynthesis;
    if (!s) { aviso(); return; }
    if (s.speaking || s.pending) return;
    var es = []; try { es = (s.getVoices() || []).filter(function (v) { return /^es/i.test(v.lang); }); } catch (e) {}
    if (!es.length) aviso();
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-q], .b.esc, #tvoz button');
    if (b) setTimeout(revisar, 1800);
  }, true);
})();
