/* IASYN · ASISTENTE DE VENTAS 1.0 (04/12/2026) · BORRADOR
   Muñeco IASYN (hombre, 2D con aspecto 3D) que explica los productos, ayuda a elegir y lleva a comprar.
   Usa la PARTE COMÚN del Asistente Personal (una sola copia para los dos):
     · asistente/js/motor.js  → entiende aunque falten letras o tildes (motor de Aura, sin reglas médicas)
     · asistente/js/voz.js    → voz y micrófono con la RECETA de iPhone de Aura 1.3.2 (no se toca aquí)
   SOLO LECTURA: no hace ninguna llamada al script. Lee lo que la página ya cargó (IASYN.config, IASYN.precios).
   Sin dirección física. No se carga en panel.html.
   Uso: <script src="js/asis-ventas.js?v=1.0.0" defer></script> después de js/iasyn.js */
(function () {
  'use strict';
  if (window.__asisVentas) return; window.__asisVentas = true;
  var V = '1.1.2', NOMBRE = 'Asistente IASYN';
  var yo = document.currentScript && document.currentScript.src || '';
  var RAIZ = yo ? yo.replace(/js\/asis-ventas\.js.*$/, '') : '';
  var I = window.IASYN || null, D = window.IASYN_DATOS || { sistemas: [], duracion: [] };
  var PAG = { 'iasyn-medico': 'iasyn-medico.html', 'odontologia': 'odontologia.html', 'asistente-personal': 'inteligencia-artificial.html#asistente-personal', 'mipedido': 'mipedido.html', 'toque-urbano': 'toque-urbano.html',
    'tarjeta-digital': 'tarjetas/', 'agenda-de-citas': 'agenda-de-citas.html', 'paginas-web': 'paginas-web.html', 'asistentes-web': 'asistentes-web.html' };
  var DESC = { /* de la descripción de cada página */
    'iasyn-medico': 'el sistema médico para consultorios y especialistas: trabajas rápido, con documentos firmados electrónicamente y todo disponible en cualquier equipo.',
    'odontologia': 'el sistema para consultorios odontológicos: tus pacientes agendan su cita en línea, tú llevas pacientes, historial y recordatorios por WhatsApp desde tu panel. El precio se consulta por WhatsApp.',
    'asistente-personal': 'Max, tu asistente personal con voz: le hablas y te recuerda citas, pagos y tareas, anota tus gastos y listas, y te saluda cada mañana con tu día. La versión contratada se implementa en una cuenta de Google compatible administrada por el cliente. Puedes explorar la demostración sin instalar.',
    'mipedido': 'el sistema de pedidos a domicilio para restaurantes y comida rápida: tus clientes piden desde el celular, tu caja confirma y tus motorizados entregan con seguimiento.',
    'toque-urbano': 'la tienda virtual para tiendas de ropa, calzado, accesorios y cualquier negocio que vende productos: catálogo elegante y pedidos directos a tu WhatsApp.',
    'tarjeta-digital': 'tu tarjeta de presentación en el celular, con tu logo, tus colores, WhatsApp y redes. La diseñas tú mismo en minutos. En Premium Elite es una tarjeta con voz: habla y responde a tus clientes.',
    'agenda-de-citas': 'una página de citas con tu marca: el paciente ve los días y horas libres, elige médico y especialidad, y tú recibes el aviso al instante.',
    'paginas-web': 'diseñamos tu página web con tu marca, lista para celular, con WhatsApp, mapa y formulario.',
    'asistentes-web': 'un asistente como yo para tu página: con tu marca y tu personaje, responde a tus clientes, recomienda tus productos y agenda citas. Lo armamos a tu medida.' };
  var OTROS = { 'paginas-web': 'Páginas web', 'asistentes-web': 'Asistente para tu web', 'odontologia': 'Odontología' };
  var EJ = { 'odontologia': 'pagina-odontologia' }; /* clave de «Míralo funcionando» cuando no es la misma del producto */

  /* ---------- estilos ---------- */
  var css = ''
   + '#asvBtn{position:fixed;right:6px;bottom:84px;z-index:61;width:70px;height:128px;border:0;padding:0;background:none;cursor:pointer;filter:drop-shadow(0 8px 14px rgba(0,0,0,.55));-webkit-tap-highlight-color:transparent}'
   + '@media(max-width:380px){#asvBtn{width:58px;height:106px}}@media(min-width:900px){#asvBtn{right:14px;width:92px;height:168px}}'
   + '#asvBtn svg{width:100%;height:100%}#asvBtn:focus-visible{outline:2px solid #e8c45a;border-radius:12px}'
   + '.asv-caja{position:fixed;right:82px;bottom:92px;z-index:62;width:min(330px,calc(100vw - 94px));background:#141820;color:#ede4c8;border:1px solid #e8c45a;'
   + 'font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;border-radius:18px 18px 4px 18px;box-shadow:0 14px 34px rgba(0,0,0,.6)}'
   + '@media(max-width:380px){.asv-caja{right:68px;width:calc(100vw - 76px)}}@media(min-width:900px){.asv-caja{right:112px;bottom:110px}}'
   + '#asvGlobo{padding:12px 30px 12px 14px;cursor:pointer}#asvGlobo b{display:block;color:#e8c45a;margin-bottom:3px}'
   + '.asv-x{position:absolute;top:6px;right:8px;border:0;background:none;color:#9b937b;font-size:16px;cursor:pointer;width:28px;height:28px}'
   + '#asvPanel{display:none;flex-direction:column;max-height:min(70vh,560px)}#asvPanel.abierto{display:flex}'
   + '.asv-tope{display:flex;align-items:center;gap:8px;padding:10px 10px 8px 14px;border-bottom:1px solid #2c2a22}.asv-tope b{color:#e8c45a;font-size:14px;flex:1}'
   + '.asv-tope button{border:1px solid #3b3626;background:#1b1f29;color:#ede4c8;border-radius:10px;min-width:36px;height:34px;cursor:pointer;font-size:15px}'
   + '.asv-log{overflow-y:auto;padding:10px 12px;flex:1;-webkit-overflow-scrolling:touch}'
   + '.asv-m{margin:0 0 8px;white-space:pre-line}.asv-yo{text-align:right;color:#e8c45a;font-style:italic;font-size:13px}'
   + '.asv-yo span{display:inline-block;background:#1f2430;border-radius:12px 12px 2px 12px;padding:6px 10px;max-width:88%;text-align:left}'
   + '.asv-prod{background:#0e1117;border:1px solid #3a3426;border-radius:12px;padding:8px 10px;margin:6px 0}.asv-prod b{color:#fff}.asv-prod em{display:block;font-style:normal;color:#e8c45a;font-weight:800;margin-top:2px}'
   + '.asv-acc{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}'
   + '.asv-acc a,.asv-acc button{font:700 12.5px system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;text-decoration:none;border-radius:999px;padding:7px 11px;border:1px solid #4a4230;color:#e8c45a;background:#171b24;cursor:pointer;min-height:34px}'
   + '.asv-acc .p{background:linear-gradient(135deg,#fbe39a,#d9ad3c);color:#14110a;border:0}.asv-acc .w{color:#5fd68f;border-color:#2c5a3e}'
   + '.asv-sug{font-size:12px;color:#a59e88;margin:2px 0 8px}.asv-sug button{display:block;width:100%;text-align:left;margin-top:5px;border:1px dashed #5a5038;border-radius:10px;padding:7px 9px;background:none;color:#d9d0b4;font:13px system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;cursor:pointer}'
   + '.asv-est{font-size:12px;color:#8fe0b0;padding:0 12px 4px;min-height:16px}.asv-est.mal{color:#f0a08f}'
   + '.asv-esc{display:flex;gap:6px;padding:8px 10px 10px;border-top:1px solid #2c2a22}'
   + '.asv-esc input{flex:1;min-width:0;font:16px system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#0e1117;color:#ede4c8;border:1px solid #3a3426;border-radius:999px;padding:9px 13px;outline:none}'
   + '.asv-esc input:focus{border-color:#e8c45a}.asv-esc button{width:42px;height:42px;border-radius:50%;border:0;cursor:pointer;font-size:17px;flex:none}'
   + '#asvMic{background:#1f2430;color:#e8c45a;border:1px solid #4a4230}#asvMic.oye{background:#1d5a3a;color:#fff;animation:asvLatido 1s infinite}#asvEnv{background:#e8c45a;color:#14110a}'
   + '@keyframes asvLatido{50%{box-shadow:0 0 0 6px rgba(95,214,143,.25)}}'
   + '#asvBtn .ia-cuerpo{animation:asvFlota 3.2s ease-in-out infinite}@keyframes asvFlota{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}'
   + '.ia-ojo{animation:asvParpadeo 4.5s infinite;transform-origin:center;transform-box:fill-box}@keyframes asvParpadeo{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}'
   + '.ia-boca{transform-origin:center;transform-box:fill-box}svg.habla .ia-boca{animation:asvBoca .22s infinite alternate}@keyframes asvBoca{from{transform:scaleY(1)}to{transform:scaleY(3.6)}}'
   + '.ia-brazo{transform-origin:83px 71px;animation:asvSaludo 7s ease-in-out infinite}@keyframes asvSaludo{0%,62%,100%{transform:rotate(0)}68%{transform:rotate(-10deg)}74%{transform:rotate(7deg)}80%{transform:rotate(-10deg)}86%{transform:rotate(7deg)}}'
   + '.ia-luz{animation:asvLuz 2s ease-in-out infinite}@keyframes asvLuz{50%{opacity:.45}}'
   + '.ia-holo{animation:asvHolo 3s ease-in-out infinite;transform-origin:60px 211px}@keyframes asvHolo{50%{opacity:.6}}'
   + '@media(prefers-reduced-motion:reduce){#asvBtn .ia-cuerpo,.ia-ojo,svg.habla .ia-boca,.ia-brazo,.ia-luz,.ia-holo,#asvMic.oye{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- carga perezosa: muñeco ya, motor y voz al primer toque ---------- */
  function cargar(src) { return new Promise(function (ok, mal) { var s = document.createElement('script'); s.src = RAIZ + src; s.onload = ok; s.onerror = mal; document.head.appendChild(s); }); }
  var M = null, prep = null;
  function preparar() {
    if (prep) return prep;
    prep = cargar('asistente/js/voz.js?v=1.0.0').catch(function () {})
      .then(function () { return cargar('asistente/js/motor.js?v=1.0.0'); })
      .then(function () { return cargar('js/asis-ventas-base.js?v=' + V + '.1-p5'); })
      .then(function () { M = window.AsisMotor(window.ASIS_VENTAS_BASE, [], window.ASIS_VENTAS_SIN); armarVoz(); });
    return prep;
  }

  /* ---------- elementos ---------- */
  function el(t, id, cls) { var e = document.createElement(t); if (id) e.id = id; if (cls) e.className = cls; return e; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var btn = el('button', 'asvBtn'); btn.type = 'button'; btn.setAttribute('aria-label', 'Abrir el ' + NOMBRE);
  var dibujar = function () { btn.innerHTML = window.AsisMuneco ? AsisMuneco.dibujo('asv') : ''; };
  var globo = el('div', 'asvGlobo', 'asv-caja'); globo.hidden = true;
  var panel = el('div', 'asvPanel', 'asv-caja'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', NOMBRE);
  panel.innerHTML = '<div class="asv-tope"><b>🤖 ' + esc(NOMBRE) + '</b><button type="button" id="asvVoz" title="Voz">🔊</button><button type="button" id="asvCerrar" aria-label="Cerrar">✕</button></div>'
    + '<div class="asv-log" id="asvLog" aria-live="polite"></div><div class="asv-est" id="asvEst"></div>'
    + '<form class="asv-esc" id="asvForm"><input id="asvTxt" type="text" autocomplete="off" enterkeyhint="send" placeholder="Escribe tu pregunta…" aria-label="Escribe tu pregunta">'
    + '<button type="button" id="asvMic" aria-label="Hablar">🎤</button><button type="submit" id="asvEnv" aria-label="Enviar">➤</button></form>';
  function poner() {
    if (document.getElementById('asvBtn')) return;
    document.body.appendChild(globo); document.body.appendChild(panel); document.body.appendChild(btn); dibujar();
    if (!window.AsisMuneco) cargar('js/asis-ventas-muneco.js?v=' + V).then(dibujar).catch(function () {});
    saludoInicial();
  }
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- voz (de asistente/js/voz.js) ---------- */
  var vozOn = true; try { vozOn = localStorage.getItem('asv_voz') !== 'no'; } catch (e) {}
  function armarVoz() {
    var A = window.AsisVoz; if (!A) { $('asvMic').hidden = true; return; }
    A.genero('hombre'); A.silencio = !vozOn; pintarVoz();
    A.onHabla = function (si) { var s = btn.querySelector('svg'); if (s) s.classList.toggle('habla', !!si); };
    if (!A.puedeOir) { $('asvTxt').placeholder = A.DENTRO_APP ? 'Escribe aquí tu pregunta…' : 'Escribe o usa el 🎙️ del teclado…'; $('asvMic').hidden = true; }
  }
  function pintarVoz() { var b = $('asvVoz'); b.textContent = vozOn ? '🔊' : '🔇'; b.title = vozOn ? 'Silenciar la voz' : 'Activar la voz'; }
  function hablar(t) { var A = window.AsisVoz; if (A && vozOn) A.hablar(t); }
  function estado(cls, t) { var e = $('asvEst'); e.className = 'asv-est' + (cls === 'error' ? ' mal' : ''); e.textContent = t || ''; }

  /* ---------- datos vivos (lo que la página ya cargó; ninguna llamada nueva) ---------- */
  function sist(id) { return (D.sistemas || []).filter(function (s) { return s.id === id; })[0]; }
  function opcionesVivas(s) { return (s.opciones || []).filter(function (o) { return !I || I.disponible(s.id, o.id); }); }
  function precio(sid, oid) { return I ? I.precio(sid, oid) : 0; }
  function dinero(n) { return I ? I.dinero(n) : '$' + n; }
  function desde(sid) {
    var s = sist(sid); if (!s) return '';
    var ops = opcionesVivas(s); if (!ops.length) return '';
    var min = ops.reduce(function (a, o) { var p = precio(sid, o.id); return a == null || p < a.p ? { o: o, p: p } : a; }, null);
    return { o: min.o, p: min.p, texto: (ops.length > 1 ? 'desde ' : '') + dinero(min.p) };
  }
  function wa(texto) { return I ? I.linkWa(texto) : 'contacto.html'; }
  function cfg(k) { return I && I.config ? I.config[k] : ''; }

  /* ---------- mostrar ---------- */
  function decir(txt, html, voz) {
    var d = el('div', null, 'asv-m'); d.textContent = txt; var log = $('asvLog'); log.appendChild(d);
    if (html) { var h = el('div'); h.innerHTML = html; while (h.firstChild) log.appendChild(h.firstChild); }
    log.scrollTop = log.scrollHeight; hablar(voz || txt);
  }
  function yoDije(t) { var d = el('div', null, 'asv-m asv-yo'); d.innerHTML = '<span>' + esc(t) + '</span>'; $('asvLog').appendChild(d); }
  function acc(lista) {
    return '<div class="asv-acc">' + lista.map(function (a) {
      if (a.href) return '<a class="' + (a.c || '') + '" href="' + esc(a.href) + '"' + (afuera(a.href) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(a.t) + '</a>';
      return '<button type="button" class="' + (a.c || '') + '" data-q="' + esc(a.q) + '">' + esc(a.t) + '</button>';
    }).join('') + '</div>';
  }
  function afuera(h) { try { return new URL(h, location.href).origin !== location.origin; } catch (e) { return false; } }
  function sug(lista, titulo) { return '<div class="asv-sug">' + esc(titulo || 'También puedes preguntarme:') + lista.map(function (q) { return '<button type="button" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>'; }
  var INICIO = [{ t: '✨ Ayúdame a elegir', q: 'ayudame a elegir', c: 'p' }, { t: '💲 Precios', q: 'precios' }, { t: '💳 ¿Cómo pago?', q: 'como pago' }, { t: '⏱️ ¿Cuánto tarda?', q: 'cuanto tarda la instalacion' }];

  /* ---------- respuestas ---------- */
  function producto(sid, intro) {
    var s = sist(sid), d = desde(sid), nom = s ? s.nombre : (OTROS[sid] || sid);
    var txt = (intro || '') + nom + ': ' + (DESC[sid] || '');
    var caja = '<div class="asv-prod"><b>' + esc(nom) + '</b>' + (d ? '<em>' + esc(d.texto) + '</em>' : (s ? '<em>Consúltanos el precio</em>' : '')) + '</div>';
    var b = [];
    if (sid === 'tarjeta-digital') b.push({ t: '🎨 Diseñar mi tarjeta', href: RAIZ + 'tarjetas/crear/', c: 'p' });
    else if (s && d) b.push({ t: '🛒 Comprar', href: RAIZ + 'comprar.html?s=' + encodeURIComponent(sid) + '&o=' + encodeURIComponent(d.o.id), c: 'p' });
    if (PAG[sid]) b.push({ t: '👀 Ver más', href: RAIZ + PAG[sid] });
    var ej = cfg('ejemplo_' + (EJ[sid] || sid)); if (sid === 'asistente-personal' && !ej) ej = RAIZ + 'asistente/?ahora';
    if (ej && (/^https:\/\//.test(ej) || ej.indexOf(RAIZ + 'asistente/') === 0)) b.push({ t: sid === 'asistente-personal' ? '🎙️ Háblale ahora' : '▶️ Míralo funcionando', href: ej });
    b.push({ t: s ? '💬 WhatsApp' : '💬 Cotizar por WhatsApp', href: wa('Hola IASYN, quiero información de ' + nom + '.'), c: 'w' });
    decir(txt, caja + acc(b) + sug(['¿Cómo pago?', '¿Cuánto tarda la instalación?', '¿Hay mensualidad?']), txt + (d ? ' Cuesta ' + d.texto.replace('$', '') + ' dólares.' : ''));
  }
  function formasPago() {
    var f = ['transferencia bancaria']; if (cfg('payphone')) f.push('tarjeta con Payphone'); if (cfg('deuna_qr')) f.push('Deuna'); if (cfg('paypal')) f.push('PayPal');
    return f.length > 1 ? f.slice(0, -1).join(', ') + ' o ' + f[f.length - 1] : f[0];
  }
  var RESP = {
    precios: function () {
      var l = ['iasyn-medico', 'odontologia', 'mipedido', 'toque-urbano', 'asistente-personal', 'agenda-de-citas', 'tarjeta-digital'].map(function (id) { var s = sist(id), d = desde(id); return s ? '• ' + s.nombre + ': ' + (d ? d.texto : 'consultar') : (OTROS[id] ? '• ' + OTROS[id] + ': consultar' : ''); }).filter(Boolean);
      decir('Estos son nuestros precios (licencia única, sin mensualidad):\n' + l.join('\n'), acc([{ t: '✨ Ayúdame a elegir', q: 'ayudame a elegir', c: 'p' }, { t: '📋 Ver todos los precios', href: RAIZ + 'precios.html' }]), 'Te muestro los precios en pantalla. Son licencia única, sin mensualidad.');
    },
    pago: function () {
      decir('Puedes pagar por ' + formasPago() + '. Al terminar la compra subes la foto del comprobante y nosotros lo verificamos.\nEn los sistemas puedes pagar todo de una vez o 50 % para empezar y el otro 50 % cuando revises tu sistema con nosotros, antes de la entrega; la tarjeta digital se paga completa.',
        sug(['¿Cómo compro?', '¿Cuánto tarda la instalación?']));
    },
    mitad: function () { decir('En los sistemas puedes pagar el 50 % para empezar y el otro 50 % cuando revises tu sistema con nosotros, antes de la entrega (no manejamos cuotas). Subes la foto de cada pago y lo ves en «Mis compras», que se actualiza sola. La tarjeta digital se paga completa.', acc([{ t: '📦 Mis compras', href: RAIZ + 'cliente.html' }])); },
    licencia: function () {
      var d = (D.duracion || []).map(function (x) { return '• ' + x.nombre + (x.nota ? ' (' + x.nota.toLowerCase() + ')' : ''); }).join('\n');
      decir('La licencia es de pago único, sin mensualidad:\n' + d + '\nCuenta desde el día que te entregamos tu sistema. Si no renuevas, tu sistema queda en modo consulta: ves toda tu información y no pierdes nada.');
    },
    instalacion: function () { decir('Normalmente en pocos días después de confirmar el pago. Pasos: pago verificado → lo armamos o instalamos → lo revisas con nosotros (en tiendas y páginas puedes decir «todo bien, publícala» o «quiero cambios») → te orientamos en el uso (2 horas incluidas según licencia) → te lo entregamos (en tiendas y páginas, con su enlace). Lo sigues en «Mis compras».', acc([{ t: '📦 Mis compras', href: RAIZ + 'cliente.html' }])); },
    humano: function () { decir('Claro, te atiende una persona por WhatsApp.', acc([{ t: '💬 Escribir por WhatsApp', href: wa('Hola IASYN, quiero hablar con un asesor.'), c: 'w' }])); },
    'mis-compras': function (r) { decir(r.r, acc([{ t: '📦 Abrir Mis compras', href: RAIZ + 'cliente.html', c: 'p' }])); },
    'instalar-app': function (r) { decir(r.r, acc([{ t: '📲 Cómo instalar', href: RAIZ + 'instalar.html', c: 'p' }])); },
    comprar: function (r) { decir(r.r, acc([{ t: '✨ Ayúdame a elegir', q: 'ayudame a elegir', c: 'p' }, { t: '🛍️ Ver sistemas', href: RAIZ + 'sistemas.html' }])); },
    servicios: function () { decir('Ofrecemos desarrollo de páginas web, integraciones técnicas, aplicaciones con inteligencia artificial e inducción técnica al uso de los sistemas IASYN. No ofrecemos cursos independientes ni gestión de campañas publicitarias en esta oferta.', acc([{ t: '🧩 Ver servicios', href: RAIZ + 'servicios.html' }, { t: '💬 Cotizar por WhatsApp', href: wa('Hola IASYN, quiero cotizar un servicio.'), c: 'w' }])); },
    'ver-funcionando': function () {
      var b = ['iasyn-medico', 'odontologia', 'mipedido', 'toque-urbano', 'agenda-de-citas'].map(function (id) { var u = cfg('ejemplo_' + (EJ[id] || id)), s = sist(id), n = s ? s.nombre : OTROS[id]; return u && n && /^https:\/\//.test(u) ? { t: '▶️ ' + n, href: u } : null; }).filter(Boolean);
      b.push({ t: '🎙️ Max (háblale ahora)', href: cfg('ejemplo_asistente-personal') || RAIZ + 'asistente/?ahora' });
      if (b.length) decir('Puedes ver nuestros sistemas funcionando con datos de ejemplo:', acc(b));
      else decir('Te mostramos el sistema funcionando por videollamada o WhatsApp, a tu ritmo.', acc([{ t: '💬 Pedir un recorrido', href: wa('Hola IASYN, quiero ver un sistema funcionando.'), c: 'w' }]));
    },
    hola: function () { decir('¡Hola! 👋 Soy el ' + NOMBRE + '. ¿Qué tipo de negocio tienes? Te recomiendo lo mejor para ti.', acc(INICIO)); },
    elegir: function () { elegir(); }
  };

  /* ---------- «Ayúdame a elegir» ---------- */
  var RUBROS = [['🩺 Consultorio o clínica', 'iasyn-medico'], ['🦷 Consultorio odontológico', 'odontologia'], ['🍔 Restaurante / comida', 'mipedido'],
    ['🛍️ Tienda / boutique', 'toque-urbano'], ['🎙️ Asistente personal con voz (Max)', 'asistente-personal'], ['📅 Solo citas en línea', 'agenda-de-citas'], ['📇 Tarjeta de presentación', 'tarjeta-digital'], ['🌐 Página web', 'paginas-web'], ['🤖 Asistente para mi página', 'asistentes-web']];
  function elegir() {
    decir('¡Con gusto! ¿Qué tipo de negocio tienes?', '<div class="asv-acc">' + RUBROS.map(function (r) { return '<button type="button" data-p="' + r[1] + '">' + esc(r[0]) + '</button>'; }).join('') + '</div>', '¡Con gusto! ¿Qué tipo de negocio tienes? Elige una opción o cuéntame.');
  }

  /* ---------- entender y responder ---------- */
  function preguntar(q, porVoz) {
    q = String(q || '').trim(); if (!q) return;
    yoDije(q); estado('', '');
    preparar().then(function () {
      /* «quiero un asistente / chatbot para mi página» → servicio de asistente (no «Páginas web») */
      var nq = M.norm(q); if (/\b(max|asistente personal|asistente con voz|mi asistente personal|agenda personal|que me recuerde|recordatorios)\b/.test(nq) && !/\b(pagina|web|clientes)\b/.test(nq)) return producto('asistente-personal');
      if (/\b(asistente|asistentes|chat ?bot|chatbot|bot|robot|asistenta)\b/.test(nq) && !/\b(quien|eres|como te llamas)\b/.test(nq)) return producto('asistentes-web');
      var r = M.buscar(q);
      if (r && r.saludo) return RESP.hola();
      if (r && r.dudas) return decir('¿Quisiste decir…?', '<div class="asv-acc">' + r.dudas.map(function (b) { return '<button type="button" data-q="' + esc(b.p[0]) + '">' + esc(b.p[0].charAt(0).toUpperCase() + b.p[0].slice(1)) + '</button>'; }).join('') + '</div>');
      if (!r || !r.id) return decir('Esa todavía no la sé 🤔. Te paso con una persona por WhatsApp con tu pregunta escrita.', acc([{ t: '💬 Preguntar por WhatsApp', href: wa('Hola IASYN, tengo una pregunta: ' + q), c: 'w' }, { t: '✨ Ayúdame a elegir', q: 'ayudame a elegir' }]));
      /* «cuánto cuesta el sistema para restaurante»: si nombra un producto, se muestra ese producto con su precio */
      if (r.id === 'precios' || r.id === 'comprar' || r.id === 'pago') { var sin = q.replace(/cu[aá]nto|cuesta|vale|precio[s]?|costo[s]?|cobran|valor|el sistema|sistema|comprar|compro|quiero|pagar|pago|para|de|del|la|el|mi|un|una/gi, ' ');
        var r2 = sin.trim() ? M.buscar(sin) : null; if (r2 && r2.id && /^p-/.test(r2.id)) return producto(r2.id.slice(2)); }
      if (/^p-/.test(r.id)) return producto(r.id.slice(2));
      if (RESP[r.id]) return RESP[r.id](r);
      decir(r.r, r.id === 'gracias' || r.id === 'adios' ? '' : sug(['¿Cómo pago?', 'Ayúdame a elegir']));
    }).catch(function () { decir('No pude cargar mis respuestas. Revisa tu internet o escríbenos por WhatsApp.', acc([{ t: '💬 WhatsApp', href: wa('Hola IASYN'), c: 'w' }])); });
  }

  /* ---------- abrir / cerrar (el «atrás» del teléfono cierra sin salir) ---------- */
  var abierto = false;
  function abrir() {
    if (abierto) return; abierto = true; globo.hidden = true; panel.classList.add('abierto'); btn.setAttribute('aria-expanded', 'true');
    try { history.pushState({ asv: 1 }, ''); } catch (e) {}
    preparar();
    if (!$('asvLog').children.length) decir('¡Hola! Soy el ' + NOMBRE + ' 👋\nTe explico nuestros sistemas, precios y cómo comprar. Escríbeme o toca 🎤 para hablarme.', acc(INICIO), '¡Hola! Soy el asistente de IASYN. ¿En qué te ayudo?');
    if (window.matchMedia('(min-width:900px)').matches) setTimeout(function () { $('asvTxt').focus(); }, 50);
  }
  function cerrar(desdeAtras) {
    if (!abierto) return; abierto = false; panel.classList.remove('abierto'); btn.setAttribute('aria-expanded', 'false');
    var A = window.AsisVoz; if (A) { A.callar(); A.parar(); }
    if (!desdeAtras) { try { if (history.state && history.state.asv) history.back(); } catch (e) {} }
  }
  window.addEventListener('popstate', function () { if (abierto) cerrar(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && abierto) cerrar(); });
  btn.addEventListener('click', function () { abierto ? cerrar() : abrir(); });
  globo.addEventListener('click', function (e) { if (e.target.closest('.asv-x')) { globo.hidden = true; return; } abrir(); });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('[data-q],[data-p]'); if (!b || !panel.contains(b)) return;
    if (b.dataset.p) { yoDije(b.textContent); preparar().then(function () { producto(b.dataset.p, 'Para ti te recomiendo '); }); return; }
    preguntar(b.dataset.q);
  });
  panel.addEventListener('submit', function (e) { e.preventDefault(); var t = $('asvTxt'); var q = t.value; t.value = ''; preguntar(q); });
  panel.addEventListener('click', function (e) {
    if (e.target.closest('#asvCerrar')) cerrar();
    if (e.target.closest('#asvVoz')) { vozOn = !vozOn; try { localStorage.setItem('asv_voz', vozOn ? 'si' : 'no'); } catch (x) {} var A = window.AsisVoz; if (A) { A.silencio = !vozOn; if (!vozOn) A.callar(); } pintarVoz(); }
    if (e.target.closest('#asvMic')) escuchar();
  });
  function escuchar() {
    preparar().then(function () {
      var A = window.AsisVoz; if (!A) return;
      var mic = $('asvMic'); mic.classList.add('oye');
      A.escuchar({
        estado: function (t, x) { estado(t, (t === 'oye' ? '🟢 ' : t === 'parcial' ? '«' : '') + (x || '') + (t === 'parcial' ? '»' : '')); if (t === 'error' || t === 'teclado') mic.classList.remove('oye'); },
        final: function (t, alts) { mic.classList.remove('oye'); estado('', ''); var mejor = t; if (alts && alts.length > 1 && M) { for (var i = 0; i < alts.length; i++) { if (M.buscar(alts[i])) { mejor = alts[i]; break; } } } preguntar(mejor, true); },
        nada: function () { mic.classList.remove('oye'); estado('error', A.fallosSeguidos >= 2 ? 'No te escuché. Toca 🎤 y habla enseguida, o escríbeme.' : 'No alcancé a escucharte. Toca 🎤 otra vez.'); }
      });
    });
  }

  /* ---------- saludo inicial (una vez por visita) ---------- */
  function saludoInicial() {
    var visto = false; try { visto = sessionStorage.getItem('asv_globo') === '1'; } catch (e) {}
    if (visto) return;
    setTimeout(function () {
      if (abierto) return;
      globo.innerHTML = '<button type="button" class="asv-x" aria-label="Ocultar">✕</button><b>¡Hola! Soy el ' + esc(NOMBRE) + ' 👋</b>Te ayudo a elegir el sistema o la tarjeta para tu negocio. Tócame y pregúntame.';
      globo.hidden = false; try { sessionStorage.setItem('asv_globo', '1'); } catch (e) {}
      setTimeout(function () { globo.hidden = true; }, 10000);
    }, 2500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poner); else poner();
  window.__asvPreguntar = preguntar; /* para las pruebas */
})();
