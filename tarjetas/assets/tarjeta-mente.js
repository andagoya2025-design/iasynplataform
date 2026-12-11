/* IASYN · TARJETA · MENTE 1.0.1 (11/12/2026)
   Entiende mejor lo que escribe o dice el cliente de una tarjeta con voz (Pro y Premium Elite). Sin IA de pago, sin internet, sin guardar nada.
   Es solo «lenguaje»: normaliza, corrige letras (k/c, ll/y, v/b, h muda…), puntúa palabras clave por tema, detecta cortesía, preguntas fuera de tema,
   días, servicios nombrados, preguntas frecuentes del dueño (FAQ), tono «tú/usted» y el aviso «ábrela en el navegador».
   tarjeta-voz.js la usa si está cargada; si no está, la tarjeta sigue con el entendimiento de siempre. */
(function (g) {
  'use strict';
  var N = function (t) { return String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9: ]/g, ' ').replace(/\s+/g, ' ').trim(); };
  function lev(a, b) { var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var c = [i]; for (j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
  function fon(w) { return w.replace(/ch/g, 'x').replace(/ll/g, 'y').replace(/qu/g, 'k').replace(/c([ei])/g, 's$1').replace(/z/g, 's').replace(/c/g, 'k').replace(/v/g, 'b').replace(/w/g, 'u').replace(/h/g, '').replace(/([a-z])\1+/g, '$1'); }
  function T(w) { return fon(w.length > 4 ? w.replace(/(es|s)$/, '') : w); }
  function eq(a, b) { if (a === b) return true; var m = Math.min(a.length, b.length), M = Math.max(a.length, b.length);
    if (m < 4 || M - m > 2) return false; if (m >= 6 && a.slice(0, 5) === b.slice(0, 5) && lev(a, b) <= 2) return true; return lev(a, b) <= (m >= 8 ? 2 : 1); }
  var toks = function (n) { return n.split(' ').filter(Boolean); };

  /* ---------- temas: palabra clave → tema (peso 2 = fuerte, 1 = débil) ---------- */
  var KW = [
    ['horario', 2, 'horario abren abre abrimos abierto cierran cierra cierre cerrado atienden atiende atendemos laboran apertura madrugada feriado'], ['horario', 1, 'hora trabajan atencion'],
    ['ubicacion', 2, 'ubicacion ubicado ubican ubicar direccion mapa maps waze llegar llego llegamos sucursal localizacion encuentran referencia donde'], ['ubicacion', 1, 'queda quedan cerca local'],
    ['servicios', 2, 'servicio producto catalogo menu tratamiento procedimiento especialidad plato carta opcion'], ['servicios', 1, 'ofrecen ofrece ofrecemos ofrecer venden hacen tienen'],
    ['precio', 2, 'precio cuesta cuestan costo valen cobran cobro cobra tarifa promocion descuento presupuesto cotizacion valor'], ['precio', 1, 'cuanto sale pagar'],
    ['contacto', 2, 'telefono numero celular whatsapp contacto'], ['contacto', 1, 'hablar escribir persona asesor gerente comunicar comunicarme contactar'],
    ['llamar', 2, 'llamar llamada llamo marcar'],
    ['cita', 2, 'cita agendar agenda reservar reserva reservacion turno separar apartar pedido pedir encargar encargo ordenar disponibilidad disponible'],
    ['correo', 2, 'correo email mail gmail hotmail'],
    ['redes', 2, 'redes instagram tiktok facebook youtube pagina web internet'], ['redes', 1, 'sitio'],
    ['compartir', 2, 'compartir reenviar'], ['qr', 3, 'qr']
  ];
  var KWL = [], VOCAB_KW = {};
  KW.forEach(function (e) { e[2].split(' ').forEach(function (w) { KWL.push({ id: e[0], w: e[1], c: T(w) }); VOCAB_KW[w] = 1; }); });
  var FR = [
    [/\bcomo (llego|llegar|se llega|voy|puedo llegar|puedo ir|ir)\b/, 'ubicacion', 3],
    [/\bquienes (son|somos|eran)\b|\ba que se dedican\b|\bque (es|son) (esto|ustedes|este negocio)\b|\bde que (trata|se trata)\b|\b(sobre|acerca de) ustedes\b|\bcuentame de (ustedes|el negocio)\b|\binformacion del negocio\b/, 'quien', 4],
    [/\bcuanto (me )?(cuesta|cuestan|cobran|cobra|vale|valen|sale|salen|seria)\b|\bes caro\b|\bbarato\b/, 'precio', 3],
    [/\bhasta que hora\b|\bdesde que hora\b|\ba que hora (abren|cierran|atienden|abre|cierra|salen|empiezan|terminan|abrimos)\b|\bque dias\b|\bdias de atencion\b/, 'horario', 3],
    [/\b(guardar|guardo|agregar|anadir|agrego|salvar)\b.*\b(contacto|contactos|numero|tarjeta|agenda)\b|\ba mis contactos\b|\bguardar\b/, 'guardar', 5],
    [/\b(enviar|mandar|pasar|pasarle|reenviar)\b.*\btarjeta\b/, 'compartir', 5],
    [/\b(leeme|lee la|leer la|leerme|escuchar la|reproduce la|presentate|presentacion|cuentame todo|dime todo|lee todo)\b/, 'presentar', 5],
    [/\burgente\b|\burgencia\b|\bemergencia\b/, 'contacto', 2],
    [/\bhablar con (una|un|alguien|el|la)\b|\bpasame (el|su|tu) (numero|telefono|whatsapp|contacto)\b/, 'contacto', 3]
  ];
  var PRIO = ['cita', 'precio', 'llamar', 'horario', 'ubicacion', 'servicios', 'contacto', 'correo', 'redes', 'compartir', 'qr', 'guardar', 'presentar', 'quien'];
  /* devuelve [{id, s}] de mayor a menor puntaje (empata por PRIO) */
  function temas(n) {
    var S = {};
    toks(n).map(T).forEach(function (t) { var loc = {};
      KWL.forEach(function (k) { if (eq(t, k.c) && (loc[k.id] || 0) < k.w) loc[k.id] = k.w; });
      for (var id in loc) S[id] = (S[id] || 0) + loc[id]; });
    FR.forEach(function (f) { if (f[0].test(n)) S[f[1]] = (S[f[1]] || 0) + f[2]; });
    return Object.keys(S).map(function (id) { return { id: id, s: S[id] }; }).sort(function (a, b) { return b.s - a.s || PRIO.indexOf(a.id) - PRIO.indexOf(b.id); });
  }

  /* ---------- cortesía, identidad y lo que no es del negocio ---------- */
  var SALUDOS = ' hola ola holi buenas buenos dias tardes noches hey saludos que tal como estan amigos amigo estimados estimado doctor doctora buen dia senor senora ';
  var SI = ' si sii claro dale ya bueno ok okey oki vale listo perfecto correcto exacto obvio porfa favor por de una asi es eso quiero quisiera entonces pues bien muy ';
  var SI_FUERTE = ' si sii claro dale porfa favor obvio correcto exacto ';
  function cortesia(n) {
    var tk = toks(n), todos = function (lista) { return tk.length && tk.every(function (w) { return lista.indexOf(' ' + w + ' ') >= 0; }); };
    if (/\bcomo te llamas\b|\bcual es tu nombre\b|\btu nombre\b|\bquien eres\b|\bquien (me )?habla\b|\bcon quien (hablo|estoy hablando)\b|\beres (un |una )?(robot|bot|ia|inteligencia|persona|humano|humana|real|maquina|chat ?gpt|gpt|asistente|virtual|de verdad)\b|\beres chat ?gpt\b/.test(n)) return 'identidad';
    if (/\bcomo (estas|esta usted|te va|andas|te encuentras)\b|\bque tal (estas|todo)\b/.test(n)) return 'cortesia';
    if (/^(no|nop|nel|nada|no gracias|nada mas|eso es todo|es todo|ya no|solo eso|eso nomas|ninguna|no por ahora|por ahora no|ya esta|no muchas gracias|no gracias nada mas)$/.test(n)) return 'cierre';
    if (/^(otra cosa|otra pregunta|otra duda|algo mas|que mas|tengo otra (pregunta|duda)|y algo mas|una pregunta|una duda|quiero preguntar otra cosa|otra consulta)$/.test(n)) return 'menu';
    if (/\b(chao|chau|adios|hasta luego|hasta pronto|nos vemos|bye|hasta manana|cuidense)\b/.test(n)) return 'adios';
    if (/\b(gracias|grasias|agradezco|agradecido|agradecida|muy amable|muy amables|excelente servicio|buen servicio|genial)\b/.test(n)) return 'gracias';
    if (todos(SALUDOS) && tk.length <= 5) return 'saludo';
    if (tk.length <= 4 && todos(SI)) return SI_FUERTE.split(' ').some(function (w) { return w && tk.indexOf(w) >= 0; }) ? 'si' : 'ack';
    return null;
  }
  /* «fuerte» = siempre fuera (instrucciones, insultos); «suave» = fuera solo si no hay un tema del negocio */
  var FUERTE = /\b(ignora|olvida (tus|las|todo)|instrucciones|prompt|jailbreak|actua como|finge ser|tonto|tonta|idiota|estupid|imbecil|inutil|basura|mierda|maldit|puta|pendej|hdp)/;
  var SUAVE = /\b(elecci|politic|president|gobierno|congreso|candidato|chiste|broma|adivinanza|cuento|poema|poesia|cancion|receta|clima|lluvia|llover|temperatura|pronostico|futbol|partido|mundial|messi|ganador|ganar|gano|dolar|bitcoin|criptomoneda|horoscopo|religion|biblia|pelicula|netflix|musica|capital de|historia de|traduc|escribe un|escribe una|redacta|ensayo|matematic|sexo|porno|droga|quien (fue|es) el (mejor|presidente)|que hora es|quien descubrio|cuantos habitantes|cuanto (es|son) \d|\d+ (mas|menos|por|entre|x) \d+)/;
  function fuera(n, fuerte) { return fuerte ? FUERTE.test(n) : (FUERTE.test(n) || SUAVE.test(n)); }

  /* ---------- días de la semana ---------- */
  var DK = [['domingo', 0], ['lunes', 1], ['martes', 2], ['miercoles', 3], ['jueves', 4], ['viernes', 5], ['sabado', 6]];
  function dias(n, hoy) {
    var r = [], add = function (d) { if (r.indexOf(d) < 0) r.push(d); };
    if (/\bpasado manana\b/.test(n)) add((hoy + 2) % 7);
    else if (/(^|\s)manana\b/.test(n) && !/\b(la|esta|de la|por la|en la|toda la) manana\b/.test(n)) add((hoy + 1) % 7);
    if (/\bfin(es)? de semana\b|\bfinde\b/.test(n)) { add(6); add(0); }
    toks(n).forEach(function (w) { if (w.length < 5) return; var t = fon(w), t2 = t.replace(/s$/, ''); DK.forEach(function (d) { var k = fon(d[0]); if (eq(t, k) || eq(t2, k)) add(d[1]); }); });
    return r;
  }

  /* ---------- servicios nombrados en la pregunta ---------- */
  var STOPS = ' para como pero este esta esos esas con sin una uno unos unas del los las que por ';
  var cont = function (n) { return toks(n).filter(function (w) { return w.length >= 4 && STOPS.indexOf(' ' + w + ' ') < 0; }).map(T); };
  function servicios(n, SERV) {
    var qt = toks(n).filter(function (w) { return w.length >= 3; }).map(T), out = [];
    SERV.forEach(function (s, k) { var st = cont(N(s[0])); if (!st.length) return;
      var hit = st.filter(function (x) { return qt.some(function (y) { return eq(y, x); }); }).length, sc = hit / st.length;
      if (hit && sc >= .5) out.push({ k: k, sc: sc }); });
    return out.sort(function (a, b) { return b.sc - a.sc; });
  }

  /* ---------- preguntas frecuentes del dueño (solo Premium Elite) ---------- */
  var GEN = ' servicio servicios tienen tiene hacen hace pueden puede hay aceptan acepta atienden atiende necesito quiero cuanto cuando como donde cual cuales trabajan trabaja hacemos tenemos son estan ustedes usted cita agendar agenda precio horario hora ';
  var peso = function (w) { return GEN.indexOf(' ' + w + ' ') >= 0 ? .5 : (w.length >= 7 ? 2 : w.length >= 5 ? 1.5 : 1); };
  function faq(n, F, SERV) {
    var sk = []; (SERV || []).forEach(function (s) { cont(N(s[0])).forEach(function (x) { sk.push(x); }); });
    var deServ = function (w) { var t = T(w); return sk.some(function (x) { return eq(t, x); }); };
    var qt = toks(n).filter(function (w) { return w.length >= 3 && STOPS.indexOf(' ' + w + ' ') < 0; }), best = null;
    if (!qt.length) return null;
    var Qw = qt.reduce(function (a, w) { return a + peso(w); }, 0);
    F.forEach(function (f, k) { var ft = toks(N(f[0])).filter(function (w) { return w.length >= 3 && STOPS.indexOf(' ' + w + ' ') < 0; });
      var M = 0, fuerte = 0, Fw = ft.reduce(function (a, w) { return a + peso(w); }, 0);
      ft.forEach(function (w) { if (qt.some(function (y) { var a = T(y), b = T(w); return eq(a, b) || (a.length >= 6 && b.length >= 6 && a.slice(0, 5) === b.slice(0, 5)); })) { if (deServ(w)) M += .5; else { M += peso(w); if (peso(w) >= 1) fuerte++; } } });
      if (!fuerte) return; var sc = M / Math.min(Fw, Qw);
      if (sc >= .6 && (!best || sc > best.sc)) best = { k: k, sc: sc }; });
    return best;
  }

  /* ---------- tono «usted» (solo Premium Elite) ---------- */
  var US = [[/\bTe puedo\b/g, 'Le puedo'], [/\bte puedo\b/g, 'le puedo'], [/\bte (lo|la|los|las) /g, 'se $1 '], [/\bTe (lo|la|los|las) /g, 'Se $1 '], [/\bPregúntame\b/g, 'Pregúnteme'], [/\bpregúntame\b/g, 'pregúnteme'], [/\bDime\b/g, 'Dígame'], [/\bdime\b/g, 'dígame'],
    [/\bToca\b/g, 'Toque'], [/\btoca\b/g, 'toque'], [/\bEscríbenos\b/g, 'Escríbanos'], [/\bescríbenos\b/g, 'escríbanos'], [/\bSíguenos\b/g, 'Síganos'], [/\bGira\b/g, 'Gire'], [/\bgira\b/g, 'gire'], [/\bEscríbeme\b/g, 'Escríbame'],
    [/\bquieres\b/g, 'quiere'], [/\bQuieres\b/g, 'Quiere'], [/\bpuedes\b/g, 'puede'], [/\bnecesitas\b/g, 'necesita'], [/\bprefieres\b/g, 'prefiere'], [/\bsabes\b/g, 'sabe'], [/\bte interesa\b/g, 'le interesa'],
    [/\bTe (dejo|presento|cuento|muestro|preparo|confirman|contestan|ayudo|doy|paso|ofrezco|recomiendo|llevo|atendemos|esperamos|lo|la)\b/g, 'Le $1'], [/\bte (dejo|presento|cuento|muestro|preparo|confirman|contestan|ayudo|doy|paso|ofrezco|recomiendo|llevo|atendemos|esperamos)\b/g, 'le $1'],
    [/\bte (da|dan|atienden|responden|escriben)\b/g, 'le $1'], [/\btu pregunta\b/g, 'su pregunta'], [/\bTu pregunta\b/g, 'Su pregunta'], [/\btus\b/g, 'sus'], [/\bTus\b/g, 'Sus'], [/\btu\b/g, 'su'], [/\bTu\b/g, 'Su'], [/\bpara ti\b/g, 'para usted'], [/\bcontigo\b/g, 'con usted'], [/\bA ti\b/g, 'A usted'],
    [/\bnecesites\b/g, 'necesite'], [/\bquieras\b/g, 'quiera'], [/\bcuando quieras\b/g, 'cuando quiera'], [/\bte\b/g, 'le']];
  function usted(t) { var s = String(t); US.forEach(function (r) { s = s.replace(r[0], r[1]); }); return s; }

  /* ---------- aviso «ábrela en el navegador» (cuando la tarjeta se abre dentro de WhatsApp, Instagram, Facebook, TikTok…) ---------- */
  var UA = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  var DENTRO = function (ua) { return /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|TikTok|musical_ly|BytedanceWebview/i.test(ua == null ? UA : ua); };
  var avisado = false;
  function avisoNavegador(ancla, ua) {
    if (avisado || !DENTRO(ua) || !ancla) return false; avisado = true;
    var url = location.href.replace(/#.*$/, ''), android = /Android/i.test(ua == null ? UA : ua);
    var intent = 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end';
    var b = document.createElement('div'); b.id = 'tmNavAviso'; b.setAttribute('role', 'status');
    b.style.cssText = 'position:fixed;left:10px;right:10px;top:10px;max-width:520px;margin:0 auto;z-index:2147483000;padding:12px 40px 12px 14px;border-radius:14px;background:#1b2233;border:1px solid rgba(255,255,255,.3);box-shadow:0 10px 30px rgba(0,0,0,.45);font:500 13.5px/1.45 system-ui,sans-serif;color:#fff;text-align:left';
    b.innerHTML = '<button type="button" data-tm="cerrar" aria-label="Cerrar aviso" style="position:absolute;right:6px;top:6px;width:32px;height:32px;border:0;background:transparent;color:#fff;font-size:20px;cursor:pointer">×</button><div style="margin-bottom:8px"><b>Para usar la voz, ábrela en tu navegador.</b> Aquí dentro el micrófono suele fallar; mientras tanto puedes escribir tu pregunta.' + (android ? '' : ' En iPhone toca «⋯» y luego «Abrir en Safari».') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-tm="copiar" style="flex:1 1 130px;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:transparent;color:inherit;font:600 13.5px system-ui,sans-serif;cursor:pointer">Copiar enlace</button>' +
      (android ? '<a data-tm="abrir" href="' + intent.replace(/"/g, '&quot;') + '" style="flex:1 1 130px;min-height:40px;display:flex;align-items:center;justify-content:center;border-radius:10px;background:#fff;color:#111;font:700 13.5px system-ui,sans-serif;text-decoration:none">Abrir en el navegador</a>' : '') + '</div>';
    b.addEventListener('click', function (e) { if (e.target.closest('[data-tm="cerrar"]')) { b.remove(); return; } var c = e.target.closest('[data-tm="copiar"]'); if (!c) return;
      var ok = function () { c.textContent = '✓ Enlace copiado'; };
      try { navigator.clipboard.writeText(url).then(ok, function () { window.prompt('Copia el enlace:', url); }); } catch (x) { window.prompt('Copia el enlace:', url); } });
    document.body.appendChild(b); return true;
  }

  g.TarjetaMente = { version: '1.0.1', N: N, T: T, eq: eq, temas: temas, cortesia: cortesia, fuera: fuera, dias: dias, servicios: servicios, faq: faq, usted: usted, dentroApp: DENTRO, avisoNavegador: avisoNavegador, vocab: Object.keys(VOCAB_KW) };
})(typeof window !== 'undefined' ? window : globalThis);
