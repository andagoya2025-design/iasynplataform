/* IASYN · Asistente Personal · ENTREVISTA DE BIENVENIDA 1.2 (04/12/2026)
   Max pregunta UNA cosa a la vez (por voz o escribiendo) y va llenando los módulos: servicios, vehículo, estudios, trabajo.
   Cada respuesta se graba al momento (si la persona se va a la mitad, lo dicho no se pierde).
   «saltar» / «no sé» pasa a la siguiente · «terminar» la deja para después · «sigamos» la retoma. */
(function (g) {
  'use strict';
  var M = g.AsisMods, L = M.L;
  function quitar(h) { return String(h || '').replace(/<[^>]+>/g, ''); }
  g.AsisEntrevista = function (api) {
    var E = { activa: false, pausada: false, cola: [], actual: null, sel: {}, ctx: {}, hechos: {} };
    function S() { return api.S(); }
    function grabar(t, o) { api.grabar(t, 'guardar', o); return o; }
    function preguntar(p) { E.actual = p; api.preguntar(p.html, p.voz || quitar(p.html), (p.botones || []).concat([['⏭️ Saltar', 'ent-saltar'], ['✋ Terminar', 'ent-fin']])); }
    function siguiente() { var p = E.cola.shift(); if (!p) return fin(true); preguntar(p); }
    function antes(pasos) { E.cola = pasos.concat(E.cola); }

    /* ---------- módulos que nombra ---------- */
    function modsDe(n) {
      if (/\b(todo|todos|todas|de todo)\b/.test(n)) return M.ORDEN.slice();
      var o = [];
      if (/\b(servicio|servicios|pago|pagos|luz|agua|internet|cuentas|planillas|basicos)\b/.test(n)) o.push('servicios');
      if (/\b(carro|auto|vehiculo|moto|camioneta|matricula|aceite|placa)\b/.test(n)) o.push('vehiculo');
      if (/\b(estudio|estudios|universidad|colegio|clases|materias|escuela|academico|u|deberes|pruebas)\b/.test(n)) o.push('academico');
      if (/\b(trabajo|oficina|empleo|reuniones|sueldo|chamba|laburo)\b/.test(n)) o.push('trabajo');
      return o;
    }
    function agregarModulo(m) { if (E.hechos[m]) return; E.hechos[m] = 1; E.cola = E.cola.concat(PASOS[m]()); }

    /* ---------- pasos ---------- */
    function pasoElegir() {
      E.sel = {};
      return { html: '¿Con qué quieres que te ayude? Toca uno o varios y luego <b>Listo</b>. También puedes decírmelo: «servicios y carro».',
        voz: '¿Con qué quieres que te ayude? Tus servicios básicos, tu vehículo, tus estudios o tu trabajo. Puedes decirme varios.',
        botones: M.ORDEN.map(function (m) { return [M.DEF[m].icono + ' ' + M.DEF[m].corto, 'ent-sel', null, m]; }).concat([['Listo ➜', 'ent-listo']]),
        responder: function (t, n) { var s = modsDe(n); if (!s.length) return 'Dime, por ejemplo: «servicios y carro», o toca los botones y luego <b>Listo</b>.'; s.forEach(agregarModulo); } };
    }
    var PASOS = {
      servicios: function () {
        return [{ html: '💡 ¿Qué servicios pagas cada mes? Dime, por ejemplo: <b>luz, agua e internet</b>.', voz: '¿Qué servicios pagas cada mes? Por ejemplo: luz, agua e internet.',
          responder: function (t) {
            var nombres = []; L.lista(t).forEach(function (x) { var c = M.servCanon(x) || M.cap(x); if (nombres.indexOf(c) < 0 && c.length > 1) nombres.push(c); });
            if (!nombres.length) return 'Dime los servicios separados por coma, por ejemplo: <b>luz, agua, internet</b>.';
            var pasos = [];
            nombres.forEach(function (nom) {
              var ya = M.items(S(), 'servicios').filter(function (it) { return M.norm(it.servicio) === M.norm(nom); })[0];
              var f = ya ? Object.assign({}, ya) : grabar('ficha', M.nuevaFicha('servicios', { servicio: nom, aviso_dias: 2 })), art = M.conArt(nom);
              pasos.push({ html: '📅 ¿Qué día del mes pagas <b>' + api.esc(art) + '</b>?', voz: '¿Qué día del mes pagas ' + art + '?', botones: [['El 5', 'ent-usar', null, '5'], ['El 15', 'ent-usar', null, '15'], ['El 30', 'ent-usar', null, '30']],
                responder: function (t2) { var v = L.numero(t2); if (!(v >= 1 && v <= 31)) return 'Dime un número del 1 al 31, por ejemplo «el 15».'; f.dia_pago = Math.round(v); grabar('ficha', f); } });
              pasos.push({ html: '💵 ¿Cuánto pagas más o menos ' + (/^el /.test(art) ? 'del ' + api.esc(art.slice(3)) : 'de ' + api.esc(art)) + '?', voz: '¿Cuánto pagas más o menos?',
                responder: function (t2) { var v = L.dinero(t2); if (v == null || v < 0) return 'Dime el valor, por ejemplo «25 dólares» o «18,50».'; f.valor = v; grabar('ficha', f); } });
            });
            antes(pasos);
          } }];
      },
      vehiculo: function () {
        function veh() { if (!E.ctx.veh) { var ya = M.items(S(), 'vehiculo')[0]; E.ctx.veh = ya ? Object.assign({}, ya) : M.nuevaFicha('vehiculo', { alias: 'Mi carro' }); } return E.ctx.veh; }
        return [
          { html: '🚗 ¿Cuál es la <b>placa</b> de tu vehículo?', voz: '¿Cuál es la placa de tu vehículo?',
            responder: function (t, n) { var p = L.placa(t); if (!p) return 'No entendí la placa. Escríbela así: <b>ABC-1234</b>.'; var v = veh(); v.placa = p; if (/\bmoto\b/.test(n)) v.alias = 'Mi moto'; grabar('ficha', v); } },
          { html: '¿Qué <b>marca y modelo</b> es? Por ejemplo: «Chevrolet Aveo 2015».', voz: '¿Qué marca y modelo es?',
            responder: function (t) { var w = String(t).replace(/[.,]/g, ' ').trim().split(/\s+/).filter(Boolean); if (!w.length) return '¿Qué marca es?'; var v = veh(), a = w.filter(function (x) { return /^(19|20)\d{2}$/.test(x); })[0];
              w = w.filter(function (x) { return x !== a && !/^(es|un|una|el|la|marca|modelo|del|de)$/i.test(x); }); v.marca = M.cap(w[0] || ''); v.modelo = w.slice(1).join(' '); if (a) v.anio = +a; grabar('ficha', v); } },
          { html: '📟 ¿Cuántos <b>kilómetros</b> marca ahora?', voz: '¿Cuántos kilómetros marca ahora?',
            responder: function (t) { var k = L.numero(t); if (k == null || k < 0) return 'Dime el número, por ejemplo «45000».'; var v = veh(); v.km = Math.round(k); grabar('ficha', v); } },
          { html: '🛢️ ¿Cuándo fue el último <b>cambio de aceite</b>? Por ejemplo: «hace 2 meses» o «el 10 de octubre».', voz: '¿Cuándo fue el último cambio de aceite?',
            responder: function (t) { var f = L.fecha(t, 'pasado'); if (!f) return 'Dime cuándo, por ejemplo «hace 2 meses» o «el 10 de octubre».'; var v = veh(); if (!v.placa && !v.km) grabar('ficha', v);
              var km = /(\d[\d.\s]*)\s*(km|kilometros)/i.exec(M.norm(t)); grabar('hist', M.nuevoHist(S(), 'vehiculo', v, 'aceite', { fecha: f, km: km ? L.numero(km[1]) : '' })); } },
          { dinamico: function () { var v = veh(), sg = M.sugerirMatricula(v.placa);
              return { html: '📄 ¿Cuándo vence la <b>matrícula</b>?' + (sg ? ' Por tu placa terminada en ' + sg.digito + ', suele tocar en <b>' + sg.mes + '</b> (revisa el calendario de tu ciudad).' : ' Por ejemplo: «en mayo».'),
                voz: '¿Cuándo vence la matrícula?' + (sg ? ' Por tu placa, suele tocar en ' + sg.mes + '.' : ''), botones: sg ? [['📅 ' + M.cap(sg.mes), 'ent-usar', null, sg.fecha]] : [],
                responder: function (t) { var f = L.fecha(t, 'futuro'); if (!f) return 'Dime el mes o la fecha, por ejemplo «en mayo» o «el 31 de mayo».'; var v2 = veh(); v2.vence_matricula = f; grabar('ficha', v2); } }; } }
        ];
      },
      academico: function () {
        return [{ html: '🎓 ¿Qué <b>materias</b> tienes? Dímelas separadas por coma.', voz: '¿Qué materias tienes? Dímelas separadas por coma.',
          responder: function (t) {
            var L0 = L.lista(t).map(M.cap).filter(function (x) { return x.length > 1; }); if (!L0.length) return 'Dime tus materias, por ejemplo: <b>Matemáticas, Inglés, Física</b>.';
            var pasos = [];
            L0.forEach(function (nom) {
              var ya = M.items(S(), 'academico').filter(function (it) { return M.norm(it.materia) === M.norm(nom); })[0];
              var f = ya ? Object.assign({}, ya) : grabar('ficha', M.nuevaFicha('academico', { materia: nom }));
              pasos.push({ html: '🗓️ ¿Qué días y a qué hora tienes <b>' + api.esc(nom) + '</b>? Por ejemplo: «lunes y miércoles a las 7».', voz: '¿Qué días y a qué hora tienes ' + nom + '?',
                responder: function (t2) { var ds = L.dias(t2), h = L.hora(t2); if (!ds && !h) return 'Dime los días y la hora, por ejemplo «martes y jueves a las 10».'; if (ds) f.dias = L.diasTexto(ds); if (h) f.hora_inicio = h; grabar('ficha', f); } });
            });
            pasos.push(pasoPendientes('academico'));
            antes(pasos);
          } }];
      },
      trabajo: function () {
        function emp() { if (!E.ctx.emp) { var ya = M.items(S(), 'trabajo')[0]; E.ctx.emp = ya ? Object.assign({}, ya) : null; } return E.ctx.emp; }
        return [
          { html: '💼 ¿En qué <b>empresa o lugar</b> trabajas?', voz: '¿En qué empresa o lugar trabajas?',
            responder: function (t) { var x = String(t).replace(/^\s*(trabajo|laboro|estoy)\s+(en|para)\s+/i, '').replace(/^(en|la|el)\s+/i, '').replace(/[.]+$/, '').trim(); if (x.length < 2) return '¿Cómo se llama la empresa o el lugar?';
              var f = emp(); if (f) f.empresa = M.cap(x); else f = E.ctx.emp = M.nuevaFicha('trabajo', { empresa: M.cap(x) }); grabar('ficha', f); } },
          { html: '💵 ¿Qué día del mes te pagan? Si es por quincena, dime «15 y 30».', voz: '¿Qué día del mes te pagan?', botones: [['15 y 30', 'ent-usar', null, '15 y 30'], ['Fin de mes', 'ent-usar', null, '30']],
            responder: function (t) { var ns = (M.norm(t).match(/\d{1,2}/g) || []).map(Number).filter(function (x) { return x >= 1 && x <= 31; }); if (!ns.length) { var w = L.numero(t); if (w >= 1 && w <= 31) ns = [w]; else if (/fin de mes|ultimo/.test(M.norm(t))) ns = [30]; }
              if (!ns.length) return 'Dime el día, por ejemplo «el 30» o «15 y 30».'; var f = emp() || (E.ctx.emp = M.nuevaFicha('trabajo', { empresa: 'Mi trabajo' })); f.dia_pago = ns[0]; if (ns[1]) f.dia_pago2 = ns[1]; grabar('ficha', f); } },
          pasoPendientes('trabajo')
        ];
      }
    };
    function pasoPendientes(m, otra) {
      var ac = m === 'academico';
      return { html: (otra ? '¿Algo más? ' : (ac ? '📝 ¿Tienes alguna <b>prueba o deber</b> pronto? ' : '👥 ¿Tienes alguna <b>reunión o entrega</b> pronto? ')) + 'Dime, por ejemplo: «' + (ac ? 'prueba de matemáticas el viernes' : 'reunión con el jefe el lunes a las 10') + '». Si no, di «no».',
        voz: otra ? '¿Algo más? Si no, di no.' : (ac ? '¿Tienes alguna prueba o deber pronto? Si no, di no.' : '¿Tienes alguna reunión o entrega pronto? Si no, di no.'), botones: [['No, nada más', 'ent-usar', null, 'no']],
        responder: function (t, n) {
          if (L.sino(t) === false) return;
          if (m === 'trabajo' && !M.items(S(), 'trabajo').length) grabar('ficha', E.ctx.emp = M.nuevaFicha('trabajo', { empresa: 'Mi trabajo' }));
          var r = M.entender(t, n, S(), { entrevista: true });
          if (!r || !r.cambios || !r.cambios.length) return 'No entendí. Dime, por ejemplo: «' + (ac ? 'deber de inglés para el jueves' : 'entrega del informe el viernes') + '», o «no».';
          api.aplicar(r); antes([pasoPendientes(m, true)]);
        } };
    }

    /* ---------- control ---------- */
    function empezar(mods, porVoz) {
      E.activa = true; E.pausada = false; E.cola = []; E.hechos = {}; E.ctx = {}; api.porVoz(!!porVoz);
      if (mods && mods.length) mods.forEach(agregarModulo); else E.cola.push(pasoElegir());
      S().entrevista = 'empezada'; api.guardar(); api.gesto('asiente');
      siguiente();
    }
    function fin(completo) {
      var era = E.activa; E.activa = false; E.pausada = false; E.actual = null; E.cola = [];
      if (!era) return;
      S().entrevista = 'hecha'; api.guardar();
      if (!completo) { api.responder('👍 Está bien. Seguimos cuando quieras: dime <b>«pregúntame»</b> o toca 🗂️ <b>Mis cosas</b>.', 'Está bien. Seguimos cuando quieras.'); return; }
      var tips = [], h = E.hechos;
      if (h.servicios) tips.push('«¿cuánto pago de luz?»'); if (h.vehiculo) tips.push('«¿cuándo cambié el aceite?»'); if (h.academico) tips.push('«¿qué pruebas tengo?»'); if (h.trabajo) tips.push('«¿cuándo me pagan?»');
      api.responder('🎉 ¡Listo, ' + api.esc(api.nombre()) + '! Ya te conozco mejor y te voy a avisar a tiempo.' + (tips.length ? '<br>Pregúntame, por ejemplo: ' + tips.join(' · ') + '.' : ''),
        '¡Listo, ' + api.nombre() + '! Ya te conozco mejor y te voy a avisar a tiempo.', [['🗂️ Ver mis cosas', 'mod-abrir', null, '']]);
      api.gesto('celebra'); api.pintar();
    }
    function manejar(texto, n) {
      if (!E.activa || E.pausada || !E.actual) return false;
      if (L.terminar(texto)) { fin(false); return true; }
      if (L.saltar(texto) && !(E.actual && /reunión|prueba o deber/.test(E.actual.html) && false)) { siguiente(); return true; }
      var res = E.actual.responder(texto, n);
      if (typeof res === 'string') { api.preguntar(res, quitar(res), (E.actual.botones || []).concat([['⏭️ Saltar', 'ent-saltar'], ['✋ Terminar', 'ent-fin']])); return true; }
      api.gesto('asiente'); siguiente(); return true;
    }
    function siguienteDinamico() { var p = E.cola[0]; if (p && p.dinamico) E.cola[0] = p.dinamico(); }
    var _sig = siguiente; siguiente = function () { siguienteDinamico(); return _sig(); };
    function accion(a, x, boton) {
      if (a === 'ent-si') { empezar(null, false); return true; }
      if (a === 'ent-voz') { empezar(null, true); return true; }
      if (a === 'ent-no') { S().entrevista = 'no'; api.guardar(); api.responder('Está bien 👍. Cuando quieras dime <b>«pregúntame»</b> y te hago las preguntas.', 'Está bien. Cuando quieras, dime pregúntame.'); return true; }
      if (a === 'ent-modulo') { empezar([x], false); return true; }
      if (!E.activa) { api.aviso('Esa pregunta ya pasó. Dime «pregúntame» para empezar otra vez.'); return true; }
      if (a === 'ent-sel') { E.sel[x] = !E.sel[x]; if (boton) boton.classList.toggle('on', !!E.sel[x]); return true; }
      if (a === 'ent-listo') { var s = M.ORDEN.filter(function (m) { return E.sel[m]; }); if (!s.length) { api.aviso('Toca uno o varios: 💡 🚗 🎓 💼'); return true; } api.yo(s.map(function (m) { return M.DEF[m].corto; }).join(', ')); s.forEach(agregarModulo); siguiente(); return true; }
      if (a === 'ent-saltar') { api.yo('Saltar'); siguiente(); return true; }
      if (a === 'ent-fin') { api.yo('Terminar'); fin(false); return true; }
      if (a === 'ent-usar') { api.procesar(/^\d{4}-\d{2}-\d{2}$/.test(x) ? x : x); return true; }
      return false;
    }
    function ofrecer() {
      var st = S(); if (st.entrevista || M.cuantos(st) > 0 || E.activa) return false;
      st.entrevista = 'ofrecida'; api.guardar();
      api.responder('🤝 ' + api.esc(api.nombre()) + ', ¿quieres que te conozca mejor? Te hago unas preguntas cortas y así te aviso tus <b>pagos</b>, lo de tu <b>carro</b>, tus <b>clases</b> o tu <b>trabajo</b>.',
        api.nombre() + ', ¿quieres que te conozca mejor? Te hago unas preguntas cortas.', (api.puedeOir() ? [['🎙️ Sí, por voz', 'ent-voz']] : []).concat([['⌨️ Sí, escribiendo', 'ent-si'], ['Después', 'ent-no']]));
      return true;
    }
    return { empezar: empezar, manejar: manejar, accion: accion, ofrecer: ofrecer, activa: function () { return E.activa && !E.pausada; },
      pausar: function () { if (E.activa) E.pausada = true; }, pausada: function () { return E.activa && E.pausada; },
      reanudar: function () { if (!E.activa) return false; E.pausada = false; if (E.actual) preguntar(E.actual); else siguiente(); return true; } };
  };
})(window);
