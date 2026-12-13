/* IASYN · agenda una cita · v1.1.1 (1.10.0: modalidades desde el panel) */
(function () {
  "use strict";
  var I = window.IASYN, D = window.IASYN_DATOS;
  var $ = function (id) { return document.getElementById(id); };
  var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  var vista = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  var sel = { fecha: "", hora: "" }, ocupados = {};
  var MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

  function conf() {
    var c = I.config;
    return { dias: String(c.agenda_dias || "1,2,3,4,5").split(",").map(Number), desde: hhmm(c.agenda_desde, "09:00"),
      hasta: hhmm(c.agenda_hasta, "17:00"), min: Number(c.agenda_minutos || 30), adelante: Number(c.agenda_dias_adelante || 30),
      sabD: hhmm(c.agenda_sab_desde, ""), sabH: hhmm(c.agenda_sab_hasta, ""), alD: hhmm(c.agenda_almuerzo_desde, ""), alH: hhmm(c.agenda_almuerzo_hasta, ""),
      cerrados: lst(c.agenda_cerrados), abiertos: lst(c.agenda_abiertos), horasC: lst(c.agenda_horas_cerradas) };
  }
  /* 1.10.0 · calendario del panel: días cerrados/abiertos, horas cerradas, almuerzo y sábado */
  function lst(v) { return String(v || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean); }
  function abierto(c, f, k) { if (c.cerrados.indexOf(k) >= 0) return false; if (c.abiertos.indexOf(k) >= 0) return true; return c.dias.indexOf(f.getDay() === 0 ? 7 : f.getDay()) >= 0; }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  /* 1.1.3 · la hoja puede devolver la hora como «1899-12-30 09:00» o como fecha larga: se toma solo HH:MM */
  function hhmm(h, def) { var m = /(\d{1,2}):(\d{2})/.exec(String(h == null ? "" : h)); return m ? ("0" + m[1]).slice(-2) + ":" + m[2] : def; }
  function aMin(h) { var p = hhmm(h, "00:00").split(":"); return Number(p[0]) * 60 + Number(p[1]); }
  function aHora(m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
  function horasDe(fecha) {
    var c = conf(), out = [], ahora = new Date(), sab = new Date(fecha + "T12:00").getDay() === 6;
    var ini = aMin(sab && c.sabD ? c.sabD : c.desde), fin = aMin(sab && c.sabH ? c.sabH : c.hasta), ad = c.alD ? aMin(c.alD) : -1, ah = c.alH ? aMin(c.alH) : -1;
    for (var m = ini; m + c.min <= fin; m += c.min) {
      var h = aHora(m);
      if (ad >= 0 && ah > ad && m < ah && m + c.min > ad) continue;
      if (c.horasC.indexOf(fecha + " " + h) >= 0) continue;
      if (fecha === iso(ahora) && m <= ahora.getHours() * 60 + ahora.getMinutes() + 60) continue;
      if (!ocupados[fecha + " " + h]) out.push(h);
    }
    return out;
  }
  function pintarMes() {
    var c = conf(), limite = new Date(hoy); limite.setDate(limite.getDate() + c.adelante);
    $("mesNombre").textContent = MESES[vista.getMonth()] + " " + vista.getFullYear();
    var h = ["L","M","M","J","V","S","D"].map(function (d) { return '<div class="dia-sem">' + d + "</div>"; }).join("");
    var primero = (vista.getDay() + 6) % 7, dias = new Date(vista.getFullYear(), vista.getMonth() + 1, 0).getDate();
    for (var i = 0; i < primero; i++) h += "<div></div>";
    for (var d = 1; d <= dias; d++) {
      var f = new Date(vista.getFullYear(), vista.getMonth(), d), k = iso(f);
      var ok = f >= hoy && f <= limite && abierto(c, f, k) && horasDe(k).length > 0;
      h += '<button type="button" data-f="' + k + '" class="' + (ok ? "libre" : "") + (sel.fecha === k ? " sel" : "") + '"' + (ok ? "" : " disabled") + ">" + d + "</button>";
    }
    $("calendario").innerHTML = h;
    $("mesAnt").disabled = vista <= new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  }
  function pintarHoras() {
    if (!sel.fecha) return;
    var hs = horasDe(sel.fecha);
    $("horas").innerHTML = hs.length ? hs.map(function (h) { return '<button type="button" data-h="' + h + '" class="' + (sel.hora === h ? "sel" : "") + '">' + h + "</button>"; }).join("") : '<span class="nota">No hay horas libres este día.</span>';
  }
  function cargarOcupados() {
    if (!I.conectado()) return Promise.resolve();
    var fin = new Date(hoy); fin.setDate(fin.getDate() + conf().adelante);
    return I.api("ocupados", { desde: iso(hoy), hasta: iso(fin) }, "GET").then(function (r) {
      ocupados = {}; ((r && r.datos) || []).forEach(function (k) { ocupados[k] = 1; });
    }).catch(function () {});
  }
  $("calendario").addEventListener("click", function (e) { var b = e.target.closest("button[data-f]"); if (!b) return; sel.fecha = b.dataset.f; sel.hora = ""; pintarMes(); pintarHoras(); });
  $("horas").addEventListener("click", function (e) { var b = e.target.closest("button[data-h]"); if (!b) return; sel.hora = b.dataset.h; pintarHoras(); });
  $("mesAnt").onclick = function () { vista.setMonth(vista.getMonth() - 1); pintarMes(); };
  $("mesSig").onclick = function () { vista.setMonth(vista.getMonth() + 1); pintarMes(); };
  $("cInteres").innerHTML = D.sistemas.filter(function (s) { return !s.oculto; }).map(function (s) { return "<option>" + s.nombre + "</option>"; }).join("") + "<option>Odontología</option>" + D.servicios.map(function (s) { return "<option>" + s.nombre + "</option>"; }).join("") + "<option>Asesoría general</option>";
  var pre = new URLSearchParams(location.search).get("i"); if (pre) $("cInteres").value = pre;
  /* 1.10.2 · lo escrito se guarda en esta pestaña: si sale a leer la privacidad o recarga, vuelve y sigue donde estaba */
  var B = window.IASYN_BORRADOR;
  if (B) B.iniciar({ campos: pre ? ["cNombre", "cCelular", "cModo", "cNota"] : ["cNombre", "cCelular", "cInteres", "cModo", "cNota"],
    extra: { get: function () { return sel.fecha ? { f: sel.fecha, h: sel.hora } : null; },
      set: function (v) {
        if (sel.fecha || !v || !v.f) return;
        var d = new Date(v.f + "T12:00"); if (isNaN(d) || d < hoy || horasDe(v.f).length === 0) return;
        sel.fecha = v.f; if (v.h && horasDe(v.f).indexOf(v.h) >= 0) sel.hora = v.h;
        vista = new Date(d.getFullYear(), d.getMonth(), 1); pintarMes(); pintarHoras();
      } } });

  $("formCita").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!sel.fecha || !sel.hora) return I.aviso("Elige el día y la hora de tu cita.", "error");
    var n = $("cNombre").value.trim(), c = $("cCelular").value.trim();
    if (!n) { $("cNombre").focus(); return I.aviso("Escribe tu nombre.", "error"); }
    if (I.soloNumeros(c).length < 9) { $("cCelular").focus(); return I.aviso("Revisa tu número de celular.", "error"); }
    if (!$("cAcepto").checked) { $("cAcepto").focus(); return I.aviso("Marca la casilla de privacidad para agendar.", "error"); }
    if (!I.conectado()) return I.aviso("Estamos actualizando el sistema. Escríbenos por WhatsApp.", "error");
    var b = $("btnCita"); b.disabled = true; b.textContent = "Agendando…";
    I.api("crearCita", { fecha: sel.fecha, hora: sel.hora, nombre: n, celular: c, interes: $("cInteres").value, modalidad: $("cModo").value, nota: $("cNota").value.trim() })
      .then(function (r) {
        b.disabled = false; b.textContent = "Agendar mi cita";
        if (r && r.ok) {
          var p = sel.fecha.split("-");
          I.aviso("Tu cita quedó agendada para el " + p[2] + "/" + p[1] + " a las " + sel.hora + ". Te escribiremos un día antes.");
          ocupados[sel.fecha + " " + sel.hora] = 1; sel.hora = ""; $("formCita").reset(); if (B) B.borrar(); pintarMes(); pintarHoras();
        } else { I.aviso((r && r.mensaje) || "Esa hora acaba de ocuparse. Elige otra.", "error"); cargarOcupados().then(function () { pintarMes(); pintarHoras(); }); }
      }).catch(function () { b.disabled = false; b.textContent = "Agendar mi cita"; I.aviso("Sin internet por ahora. Inténtalo otra vez.", "error"); });
  });

  /* 1.10.0 · modalidades que el negocio prende en Panel › Configuración › Agenda de citas (por defecto, las 3) */
  function modos() {
    var c = I.config || {}, no = function (k) { return String(c[k] || "").toLowerCase() === "no"; }, L = [], dir = String(c.agenda_direccion || "").trim();
    if (!no("agenda_linea")) L.push(["En línea (videollamada)", "💻 En línea (videollamada)"]);
    if (!no("agenda_presencial")) L.push(["Presencial", "🏢 Presencial" + (dir ? " · " + dir : "")]);
    if (!no("agenda_llamada")) L.push(["Llamada", "📞 Llamada"]);
    if (!L.length) L.push(["En línea (videollamada)", "💻 En línea (videollamada)"]);
    var el = $("cModo"), antes = el.value;
    el.innerHTML = L.map(function (x) { return '<option value="' + x[0] + '">' + x[1].replace(/</g, "&lt;") + "</option>"; }).join("");
    if (L.some(function (x) { return x[0] === antes; })) el.value = antes;
    var cm = $("campoModo"); if (cm) cm.classList.toggle("oculto", L.length < 2 && !dir);
    if (window.IASYN_BORRADOR) window.IASYN_BORRADOR.restaurar();
  }

  pintarMes();
  modos();
  document.addEventListener("iasyn:listo", function () { pintarMes(); pintarHoras(); modos(); });
  I.listo.then(function () { modos(); return cargarOcupados(); }).then(function () { pintarMes(); pintarHoras(); if (B) B.restaurarExtra(); });
})();
