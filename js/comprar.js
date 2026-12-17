/* IASYN · comprar · 1.17.0: textos legales L-1.5 · P-1.3 · E-1.1 y Agenda/Odontología como productos de salud · 1.16.0: compras desde Estados Unidos (interruptor venta_eeuu) · v1.9.9 (venta configurable desde el panel; sin cuotas; 1 sistema por línea; duración en tarjetas) · antes v1.9.0 · carrito en 3 pasos (Carrito → Tus datos → Pago), como MiPedido */
(function () {
  "use strict";
  var I = window.IASYN, D = window.IASYN_DATOS, K = I.carrito;
  var $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(location.search);
  var estado = { paso: 1, s: "", o: "", d: "1a", archivo: null };
  var DATOS = "iasyn_mis_datos";

  /* Llega desde un botón «Comprar» de un producto o desde el diseñador de tarjetas: se agrega al carrito */
  (function entrada() {
    var s = q.get("s"), o = q.get("o"), t = /^[a-z0-9-]{1,40}$/.test(q.get("t") || "") ? q.get("t") : "", wa = q.get("d") === "wa";
    /* 1.10.11 · llega desde «Mi cotización» (código + clave): el precio sale de la cotización */
    var cc = String(q.get("cot") || "").toUpperCase(), ck = String(q.get("k") || "").toLowerCase();
    if (cc) {
      try { history.replaceState(null, "", location.pathname); } catch (e) {}
      if (/^C-\d{6}-[A-Z0-9]{5}$/.test(cc) && /^[a-f0-9]{20}$/.test(ck)) {
        I.api("verCotizacion", { codigo: cc, k: ck }).then(function (r) {
          var c = r && r.ok && r.cotizacion, n = $("notaTarjeta");
          if (!c || !c.pagable || !(Number(c.total) > 0)) { n.textContent = (r && r.mensaje) || "Esta cotización todavía no está lista para pagar."; n.style.color = "#ffb4a8"; n.classList.remove("oculto"); return; }
          K.agregarCot({ cot: cc, k: ck, p: c.total, nom: "Cotización " + cc + (c.dominio_deseado && c.tiene_dominio !== "sí" && Number(c.precio_dominio) > 0 ? " · con dominio propio" : "") });
          n.textContent = "✓ Tu cotización de página web está en el carrito."; n.style.color = ""; n.classList.remove("oculto");
        }).catch(function () { I.aviso("No pudimos cargar tu cotización. Inténtalo otra vez.", "error"); });
      }
      return;
    }
    if (!s) return;
    var S = sistemaDe(s);
    if (!S) return;
    if (s === "tarjeta-digital" && !t && !wa) { estado.s = s; estado.o = o || "pro"; estado.disenar = true; return; }
    if (!o || !S.opciones.some(function (x) { return x.id === o; })) o = S.opciones[0].id;
    /* 1.8.0 (66/67): si esa opción no está a la venta, no se agrega ni se dice «agregado» */
    if (!I.disponible(s, o)) { noDisponible(S, o); try { history.replaceState(null, "", location.pathname); } catch (e) {} return; }
    if (K.agregar({ s: s, o: o, t: t, wa: wa })) {
      var n = $("notaTarjeta");
      if (s === "tarjeta-servicio") { n.textContent = o === "renovacion" ? "✓ La renovación de tu tarjeta" + (t ? " «" + t + "»" : "") + " está en el carrito. Al confirmar tu pago, sumamos 1 año más." : "✓ Tu extra de tarjeta está en el carrito. Al pagar, escríbenos por WhatsApp qué cambio quieres (o pide tu QR para imprimir)."; n.classList.remove("oculto"); } /* 1.10.6 TARJETAS */
      else if (t) { n.textContent = "✓ Tu diseño de tarjeta «" + t + "» está en el carrito. Al pagar, lo publicamos."; n.classList.remove("oculto"); }
      else if (wa) { n.textContent = "✓ Tu tarjeta (diseño enviado por WhatsApp) está en el carrito."; n.classList.remove("oculto"); }
      else I.aviso("✓ " + S.nombre + " agregado al carrito", "");
    }
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
  })();

  function sistemaDe(id) { return D.sistemas.filter(function (x) { return x.id === id; })[0]; }
  function nombreOpc(S, o) { var x = S && S.opciones.filter(function (y) { return y.id === o; })[0]; return x ? x.nombre : o; }
  function linkConsulta(S, o) { return I.linkWa("Hola IASYN 👋 Quiero información de " + S.nombre + " · " + nombreOpc(S, o) + "."); }
  function noDisponible(S, o) {
    var n = $("notaTarjeta");
    n.innerHTML = "⚠️ <b>" + esc(S.nombre + " · " + nombreOpc(S, o)) + "</b> no está a la venta en línea por ahora. " +
      '<a class="btn btn-verde btn-peq" style="margin-top:8px" target="_blank" rel="noopener" href="' + linkConsulta(S, o) + '">Consultar por WhatsApp</a>';
    n.style.color = "#ffb4a8"; n.classList.remove("oculto");
  }
  function total() { return plan().total; }
  /* 1.9.0 · Plan de pago (el script calcula lo mismo y manda él): sistemas 50 % ahora y 50 % al entregar, o 3 cuotas;
     tarjetas siempre completas; descuento opcional por pago completo (Configuración). */
  function plan() {
    var L = K.leer(), bruto = K.total(), sis = L.reduce(function (a, x) { var S = sistemaDe(x.s); return a + (S && !S.unico ? K.linea(x).subtotal : 0); }, 0);
    var m = ($("selModalidad") && !$("campoModalidad").classList.contains("oculto")) ? $("selModalidad").value : "Pago completo";
    var pc = Number((I.config || {}).descuento_pago_completo || 0), r = function (n) { return Math.round(n * 100) / 100; };
    /* antirregresivo: con el script anterior a 1.9.0 se cobra todo (como antes) */
    var v = String(estado.ver || "9").split(".").map(Number); if (v[0] < 1 || (v[0] === 1 && (v[1] || 0) < 9)) return { total: r(bruto), descuento: 0, ahora: r(bruto), saldo: 0, modalidad: m };
    var mitad = /^50/.test(m) && I.pago50();
    var desc = sis > 0 && !mitad && pc > 0 && pc <= 50 ? r(sis * pc / 100) : 0, t = r(bruto - desc), ya = t;
    if (sis > 0 && mitad) ya = r(bruto - sis + sis / 2);
    return { total: t, descuento: desc, ahora: ya, saldo: r(t - ya), modalidad: m };
  }
  function pintarPlan() {
    var P = plan(), b = $("planPago"); if (!b) return;
    b.innerHTML = (P.descuento ? "🎁 Descuento por pagar todo ahora: <b>−" + I.dinero(P.descuento) + "</b><br>" : "") + (P.saldo > 0 ? "💵 Pagas ahora <b>" + I.dinero(P.ahora) + "</b> para empezar. El otro 50 % (<b>" + I.dinero(P.saldo) + "</b>) lo pagas antes de la entrega: tu sistema se entrega con el 100 % pagado." : "");
    b.classList.toggle("oculto", !P.descuento && !(P.saldo > 0));
    $("total").textContent = I.dinero(P.total); $("total3").textContent = I.dinero(P.ahora);
  }
  function hayLicencias() { return K.leer().some(function (x) { var s = sistemaDe(x.s); return s && !s.unico; }); }

  /* ---------- Paso 1: carrito ---------- */
  /* Antes de pagar: enlace a la vista previa real de la tarjeta (clave guardada en este teléfono por el diseñador) */
  function verTarjeta(id) { try { var g = JSON.parse(localStorage.getItem("iasyn-crear-id") || "null"); if (g && g.id === id && g.clave) return "tarjetas/t/?id=" + encodeURIComponent(id) + "&k=" + encodeURIComponent(g.clave); } catch (e) {} return ""; }
  /* 1.9.9 · páginas para «← Volver» */
  var PAGS = { "iasyn-medico": "iasyn-medico.html", "mipedido": "mipedido.html", "toque-urbano": "toque-urbano.html", "agenda-de-citas": "agenda-de-citas.html", "tarjeta-digital": "tarjetas/", "tarjeta-servicio": "tarjetas/", "asistente-personal": "inteligencia-artificial.html#asistente-personal" };
  /* 1.11.2 · cuánto ahorra el cliente con 2 o 3 años (se calcula con los multiplicadores del panel, no con texto fijo) */
  function anios(did) { return parseInt(did, 10) || 1; }
  function ahorroDe(base, did) { var n = anios(did), bruto = base * n, a = Math.round(bruto - base * I.mult(did)); return { a: a, p: bruto > 0 ? Math.round(a / bruto * 100) : 0, n: n }; }
  function durNombre(id) { var d = D.duracion.filter(function (x) { return x.id === id; })[0]; return d ? d.nombre : id; }
  function tarjetasDur(x, i, S) {
    var base = I.precio(x.s, x.o), lista = I.durs(); if (lista.length < 2) return "";
    return '<div class="durs" role="group" aria-label="¿Por cuánto tiempo?"><small class="nota" style="font-weight:700;letter-spacing:.3px">¿POR CUÁNTO TIEMPO?</small>' + lista.map(function (d) {
      var precio = base * I.mult(d.id), ahorro = d.id === "3a" ? base * 3 - precio : 0;
      var sub = d.id === "3a" && ahorro > 0 ? '<small class="ahorro">Ahorras ' + I.dinero(ahorro) + " · " + (ahorro >= base ? "1 año gratis" : "precio especial") + "</small>" : (function () { var ah = ahorroDe(base, d.id); return ah.a > 0 ? '<small class="ahorro">Ahorras ' + I.dinero(ah.a) + " (" + ah.p + " %)</small>" : "<small>" + (ah.n > 1 ? "Usas " + ah.n + " años" : esc(d.nota || "")) + "</small>"; })();
      return '<button type="button" class="dur' + (x.d === d.id ? " sel" : "") + '" data-dur="' + i + '" data-d="' + d.id + '" aria-pressed="' + (x.d === d.id) + '"><span><b>' + esc(d.nombre) + (d.id === "3a" && ahorro > 0 ? '<em class="tag">⭐ MEJOR PRECIO</em>' : "") + "</b>" + sub + "</span><i>" + I.dinero(precio) + "</i></button>";
    }).join("") + "</div>";
  }
  function pintarCarrito() {
    try { pintarPais(); } catch (e) {} /* 1.16.0 */
    var L = K.leer(), cambio = false;
    /* 1.9.9 · un sistema por línea y solo duraciones que el dueño vende (lo viejo guardado en el teléfono se ajusta solo) */
    L.forEach(function (x) { var S = sistemaDe(x.s); if (!S || S.unico) return; if ((x.n || 1) !== 1) { x.n = 1; cambio = true; } if (!I.vende(x.d || "1a")) { x.d = "1a"; cambio = true; } });
    if (cambio) { K.guardar(L); return; }
    var pv1 = L[0] && PAGS[L[0].s], vs = sistemaDe(L[0] && L[0].s);
    if ($("volverCompra")) { $("volverCompra").href = pv1 || "sistemas.html"; $("volverCompra").textContent = "← Volver a " + (pv1 && vs ? vs.nombre : "los sistemas"); }
    $("lineas").innerHTML = L.length ? L.map(function (x, i) {
      var l = K.linea(x), s = sistemaDe(x.s), pv = x.t ? verTarjeta(x.t) : "";
      return '<div class="linea"><div><h4>' + esc(l.sistema) + "</h4><small>" + esc(l.opcion) + (l.unico ? (esElite(x) ? " · incluye 1 año" : " · pago único") : " · licencia " + esc(durNombre(x.d || "1a")).toLowerCase()) + (x.t ? " · diseño «" + esc(x.t) + "»" : x.wa ? " · diseño por WhatsApp" : "") + "</small>" +
        (pv ? '<small><a href="' + esc(pv) + '" target="_blank" rel="noopener" style="font-weight:700">👀 Ver y probar mi tarjeta</a></small>' : "") + '</div><div class="sub">' + I.dinero(l.subtotal) + (l.unico ? (esElite(x) ? "<small class=\"nota\" style=\"display:block;font-weight:500;font-size:.75rem\">1 año incluido</small>" : "") : "<small class=\"nota\" style=\"display:block;font-weight:500;font-size:.75rem\">por " + esc(durNombre(x.d || "1a")).toLowerCase() + "</small>") + "</div>" +
        (l.unico ? "" : tarjetasDur(x, i, s)) +
        '<div class="ctl"><button type="button" class="quitar" data-quitar="' + i + '">🗑 Quitar</button></div>' + (K.disponible(x) ? "" : '<p class="nota" style="grid-column:1/-1;color:#ffb4a8;margin:0">⚠️ Esta opción no está a la venta en línea por ahora. Quítala para continuar o <a target="_blank" rel="noopener" style="color:#57d896;font-weight:700" href="' + linkConsulta(s, x.o) + '">consúltala por WhatsApp</a>.</p>') + "</div>";
    }).join("") + (L.length > 1 ? '<button type="button" class="quitar" id="btnVaciar" style="justify-self:end">Vaciar carrito</button>' : "") :
      '<div class="vacio"><p style="font-size:2rem;margin:0">🛒</p><p><b>Tu carrito está vacío.</b></p><p class="nota">Agrega un sistema, una página o tu tarjeta digital.</p></div>';
    $("campoModalidad").classList.toggle("oculto", !hayLicencias());
    $("garantias").classList.toggle("oculto", !hayLicencias());
    var p50 = I.pago50(), b50 = document.querySelector('[data-modo^="50"]'); if (b50) b50.classList.toggle("oculto", !p50); $("modos").classList.toggle("uno", !p50);
    if (!hayLicencias() || !p50) $("selModalidad").value = "Pago completo";
    var pc = Number((I.config || {}).descuento_pago_completo || 0); $("modoCompleto").textContent = pc > 0 && pc <= 50 ? "🎁 " + pc + " % de descuento" : "listo y sin saldos";
    document.querySelectorAll("#modos [data-modo]").forEach(function (b) { b.classList.toggle("sel", b.dataset.modo === $("selModalidad").value); b.setAttribute("aria-pressed", b.classList.contains("sel")); });
    pintarPlan();
    $("ir2").disabled = !L.length || !L.every(K.disponible);
    if (!L.length || estado.disenar) $("agregarMas").open = true;
    if (estado.contrato && !contratoVigente()) { invalidarContrato(); estadoEnviar(); } if (estado.medio) pintarPago();
  }
  $("lineas").addEventListener("click", function (e) {
    var L = K.leer(), b = e.target.closest("button"); if (!b) return;
    if (b.id === "btnVaciar") { I.confirmar("¿Vaciar todo el carrito?", "Sí, vaciar", "No").then(function (ok) { if (ok) K.vaciar(); }); return; }
    var i = +(b.dataset.mas || b.dataset.menos || b.dataset.quitar || b.dataset.dur);
    if (!L[i]) return;
    if (b.dataset.mas != null) L[i].n = Math.min(20, (L[i].n || 1) + 1);
    else if (b.dataset.menos != null) { if ((L[i].n || 1) <= 1) { I.confirmar("¿Quitar este producto del carrito?", "Sí, quitar", "No").then(function (ok) { if (ok) { L.splice(i, 1); K.guardar(L); } }); return; } else L[i].n--; }
    else if (b.dataset.quitar != null) { I.confirmar("¿Quitar «" + K.linea(L[i]).sistema + "» del carrito?", "Sí, quitar", "No").then(function (ok) { if (ok) { L.splice(i, 1); K.guardar(L); } }); return; }
    else if (b.dataset.d) L[i].d = b.dataset.d;
    K.guardar(L);
  });
  document.addEventListener("iasyn:carrito", pintarCarrito);
  $("selModalidad").addEventListener("change", function () { pintarPlan(); if (estado.paso === 3) pintarPago(); });
  $("modos").addEventListener("click", function (e) { var b = e.target.closest("[data-modo]"); if (!b) return; $("selModalidad").value = b.dataset.modo; pintarCarrito(); if (estado.paso === 3) pintarPago(); });

  /* Agregar otro producto desde aquí */
  function pintarAgregar() {
    if (!$("selSistema").options.length) $("selSistema").innerHTML = D.sistemas.filter(function (s) { return !s.oculto || s.id === estado.s; }).map(function (s) { return '<option value="' + s.id + '">' + s.nombre + "</option>"; }).join("");
    var s = sistemaDe(estado.s) || D.sistemas[0]; estado.s = s.id; $("selSistema").value = s.id;
    var opD = s.opciones.filter(function (o) { return I.disponible(s.id, o.id); });
    if (!opD.some(function (o) { return o.id === estado.o; })) estado.o = (opD[0] || s.opciones[0]).id;
    var disenar = s.id === "tarjeta-digital";
    $("primeroDisena").classList.toggle("oculto", !disenar);
    $("aDisenar").href = "tarjetas/crear/?plan=" + encodeURIComponent(estado.o || "pro") + (estado.o === "elite" ? "&d=voz" : ""); /* Elite = tarjeta con voz */
    $("btnAgregar").classList.toggle("oculto", disenar || !opD.length);
    $("tDuracion").classList.toggle("oculto", !!s.unico); $("opDuracion").classList.toggle("oculto", !!s.unico || disenar);
    $("opTamano").innerHTML = s.opciones.map(function (o) {
      if (!I.disponible(s.id, o.id)) return '<button type="button" class="opcion" disabled style="opacity:.5;cursor:not-allowed"><b>' + o.nombre + "</b><span>Consultar</span><small>no disponible en línea</small></button>";
      return '<button type="button" class="opcion' + (o.id === estado.o ? " sel" : "") + '" data-o="' + o.id + '"><b>' + o.nombre + "</b><span" + (s.unico ? "" : ' class="ref"') + ">" + I.dinero(I.precio(s.id, o.id)) + "</span><small>" + (s.unico ? "pago único" : "por año · referencia") + "</small></button>";
    }).join("");
    if (!I.vende(estado.d)) estado.d = "1a";
    var baseD = I.disponible(s.id, estado.o) ? I.precio(s.id, estado.o) : 0;
    $("opDuracion").innerHTML = I.durs().map(function (d) {
      var pr = baseD ? I.dinero(baseD * I.mult(d.id)) : "", ah = ahorroDe(baseD, d.id);
      var nota = d.id === "1a" ? esc(d.nota || "") : (ah.a > 0 ? "Usas " + ah.n + " años · ahorras " + I.dinero(ah.a) + " (" + ah.p + " %)" : "Usas " + ah.n + " años");
      return '<button type="button" class="opcion' + (d.id === estado.d ? " sel" : "") + '" data-d="' + d.id + '"><b>' + d.nombre + "</b>" + (pr ? "<span>" + pr + "</span>" : "") + '<small' + (d.id !== "1a" && ah.a > 0 ? ' class="ahorro"' : "") + ">" + nota + "</small></button>";
    }).join("");
    /* 1.11.2 · un solo recuadro con lo que se agrega y cuánto cuesta, para que no haya dos precios compitiendo */
    var ra = $("aAgregar"), okA = !disenar && opD.length && I.disponible(s.id, estado.o);
    ra.classList.toggle("oculto", !okA);
    if (okA) {
      var oSel = s.opciones.filter(function (o) { return o.id === estado.o; })[0] || {}, tot = s.unico ? I.precio(s.id, estado.o) : baseD * I.mult(estado.d);
      ra.innerHTML = "<span>Se agrega al carrito<small class=\"nota\" style=\"display:block\">" + esc(s.nombre) + (oSel.nombre && oSel.nombre !== s.nombre ? " · " + esc(oSel.nombre) : "") + (s.unico ? " · pago único" : " · " + esc(durNombre(estado.d).toLowerCase())) + "</small></span><b>" + I.dinero(tot) + "</b>";
    }
  }
  $("selSistema").addEventListener("change", function () { estado.s = this.value; estado.o = ""; pintarAgregar(); });
  $("agregarMas").addEventListener("click", function (e) {
    var b = e.target.closest(".opcion"); if (!b) return;
    if (b.dataset.o) estado.o = b.dataset.o; if (b.dataset.d) estado.d = b.dataset.d; pintarAgregar();
  });
  $("btnAgregar").addEventListener("click", function () {
    if (K.agregar({ s: estado.s, o: estado.o, d: estado.d })) { I.aviso("✓ Agregado al carrito", ""); $("agregarMas").open = false; }
  });

  /* ---------- Pasos ---------- */
  function irA(p) {
    if (p >= 2 && !K.leer().length) { I.aviso("Tu carrito está vacío. Agrega un producto.", "error"); p = 1; }
    if (p >= 2 && !K.leer().every(K.disponible)) { I.aviso("Quita del carrito lo que ya no está disponible.", "error"); p = 1; }
    if (p >= 3 && !datosOk()) return;
    estado.paso = p;
    document.querySelectorAll(".paso-compra").forEach(function (el) { el.classList.toggle("oculto", +el.dataset.paso !== p); });
    document.querySelectorAll("#pasosCompra li").forEach(function (li) { var n = +li.dataset.p; li.className = n < p ? "hecho" : n === p ? "ahora" : ""; });
    if (p === 3) { pintarAcepto(); sincronizarContrato(); estadoEnviar(); } else { invalidarContrato(); }
    $("pasosCompra").scrollIntoView({ behavior: "smooth", block: "start" });
    programarBorrador();
  }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-ir]"); if (b && b.closest("#formCompra")) { e.preventDefault(); irA(+b.dataset.ir); } });
  $("pasosCompra").addEventListener("click", function (e) { var li = e.target.closest("li"); if (li && +li.dataset.p < estado.paso) irA(+li.dataset.p); });

  /* ---------- Paso 2: datos (se recuerdan en el teléfono, como MiPedido) ---------- */
  var CAMPOS = ["nombre", "celular", "correo", "negocio", "ruc", "ciudad"];
  /* 1.16.0 · Compras desde Estados Unidos (solo si el dueño enciende «venta_eeuu» en el panel). Ecuador queda igual que antes. */
  var EXTRA = ["pais", "region"], TODOS = CAMPOS.concat(EXTRA);
  var ESTADOS_US = [["AL","Alabama"],["AK","Alaska"],["AZ","Arizona"],["AR","Arkansas"],["CA","California"],["CO","Colorado"],["CT","Connecticut"],["DE","Delaware"],["DC","District of Columbia"],["FL","Florida"],["GA","Georgia"],["HI","Hawaii"],["ID","Idaho"],["IL","Illinois"],["IN","Indiana"],["IA","Iowa"],["KS","Kansas"],["KY","Kentucky"],["LA","Louisiana"],["ME","Maine"],["MD","Maryland"],["MA","Massachusetts"],["MI","Michigan"],["MN","Minnesota"],["MS","Mississippi"],["MO","Missouri"],["MT","Montana"],["NE","Nebraska"],["NV","Nevada"],["NH","New Hampshire"],["NJ","New Jersey"],["NM","New Mexico"],["NY","New York"],["NC","North Carolina"],["ND","North Dakota"],["OH","Ohio"],["OK","Oklahoma"],["OR","Oregon"],["PA","Pennsylvania"],["RI","Rhode Island"],["SC","South Carolina"],["SD","South Dakota"],["TN","Tennessee"],["TX","Texas"],["UT","Utah"],["VT","Vermont"],["VA","Virginia"],["WA","Washington"],["WV","West Virginia"],["WI","Wisconsin"],["WY","Wyoming"],["PR","Puerto Rico"]];
  (function () { var r = $("region"); ESTADOS_US.forEach(function (x) { var o = document.createElement("option"); o.value = x[0]; o.textContent = x[1]; r.appendChild(o); }); })();
  function cfgSi(k) { var a = String((I.config || {})[k] || "").toLowerCase(); return a === "sí" || a === "si"; }
  function eeuuOn() { return cfgSi("venta_eeuu"); }
  function exterior() { return $("pais").value === "US" && eeuuOn(); }
  function regionNom() { var c = $("region").value, e = ESTADOS_US.filter(function (x) { return x[0] === c; })[0]; return e ? e[1] : ""; }
  function ciudadEnvio() { return exterior() && regionNom() ? v("ciudad") + ", " + regionNom() : v("ciudad"); }
  function docLimpio() { return exterior() ? v("ruc").toUpperCase().replace(/[\s.]/g, "") : v("ruc"); }
  function docMostrar() { return exterior() ? docLimpio() : I.soloNumeros(v("ruc")); }
  function docNombre() { return exterior() ? "pasaporte" : "cédula o RUC"; } /* 1.16.0: desde EE. UU. solo pasaporte (no se guarda licencia de conducir) */
  /* lo que viaja al servidor además de los 6 datos de siempre (el script valida lo mismo) */
  function datosPais(o) {
    var ext = exterior();
    o.pais_cod = ext ? "US" : "EC"; o.pais = ext ? "Estados Unidos" : "Ecuador"; o.region = ext ? $("region").value : ""; o.tipo_documento = ext ? "Pasaporte" : "";
    o.ruc = docLimpio(); o.ciudad = ciudadEnvio(); return o;
  }
  function pintarPais() {
    if (!eeuuOn()) $("pais").value = "EC";
    var ext = exterior();
    $("filaPais").classList.toggle("oculto", !eeuuOn()); $("campoRegion").classList.toggle("oculto", !ext); $("notaExterior").classList.toggle("oculto", !ext);
    $("lblRuc").textContent = ext ? "Pasaporte (para tu comprobante)" : "Cédula o RUC (para tu comprobante de venta)";
    $("ruc").setAttribute("inputmode", ext ? "text" : "numeric"); $("ruc").placeholder = ext ? "Número de tu pasaporte" : "";
    $("nombre").placeholder = ext ? "Nombres y apellidos, como en tu pasaporte" : "Nombres y apellidos, como en tu cédula";
    $("celular").placeholder = ext ? "+1 201 555 0123" : "";
  }
  try { var g = JSON.parse(localStorage.getItem(DATOS) || "{}"), puso = false; TODOS.forEach(function (k) { if (g[k] && (!$(k).value || $(k).tagName === "SELECT")) { $(k).value = g[k]; if (CAMPOS.indexOf(k) >= 0) puso = true; } }); if (!$("pais").value) $("pais").value = "EC"; if (puso) avisoGuardados(g); } catch (e) {}
  /* 1.8.0 (37): si el dispositivo recordó datos de otra persona, se ven y se borran con un toque */
  function avisoGuardados(g) {
    var d = $("datosGuardados"); if (!d) return;
    d.innerHTML = "📋 Usamos los datos guardados en este dispositivo" + (g.nombre ? " (<b>" + esc(g.nombre) + "</b>)" : "") + '. <button type="button" class="link-borrar" id="btnBorrarDatos">¿No eres tú? Borrar mis datos</button>';
    d.classList.remove("oculto");
    $("btnBorrarDatos").addEventListener("click", function () {
      TODOS.forEach(function (k) { $(k).value = ""; limpiarError(k); }); $("pais").value = "EC"; pintarPais(); try { localStorage.removeItem(DATOS); } catch (e) {}
      d.textContent = "✓ Listo, borramos los datos guardados. Escribe los tuyos."; $("nombre").focus();
    });
  }
  function limpiarError(id) { var el = $(id); el.removeAttribute("aria-invalid"); var e = el.parentNode.querySelector(".err-campo"); if (e) e.remove(); }
  TODOS.forEach(function (k) { $(k).addEventListener("input", function () { limpiarError(k); }); $(k).addEventListener("change", function () { limpiarError(k); }); });
  $("pais").addEventListener("change", function () { limpiarError("ruc"); pintarPais(); });
  function v(id) { return $(id).value.trim(); }
  function datosOk() {
    if (/\d/.test(v("nombre"))) return falta("nombre", "Tu nombre no puede llevar números. Escríbelo solo con letras.");
    if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]{3,}$/.test(v("nombre")) || !/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}/.test(v("nombre"))) return falta("nombre", "Escribe tu nombre y apellido (solo letras).");
    /* 1.11.1 · nombre completo obligatorio: al menos 2 palabras de 2 letras o más (nombre y apellido) */
    if (v("nombre").split(/\s+/).filter(function (w) { return w.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, "").length >= 2; }).length < 2) return falta("nombre", "Escribe tu nombre completo: nombres y apellidos, como en tu cédula.");
    var ext = exterior();
    if (I.soloNumeros(v("celular")).length < (ext ? 10 : 9)) return falta("celular", ext ? "Escribe tu celular con el código del país, por ejemplo +1 201 555 0123." : "Revisa tu número de celular.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("correo"))) return falta("correo", "Revisa tu correo.");
    var pc = v("correo").toLowerCase().split("@"), TIPO = { "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmail.con": "gmail.com", "gmail.co": "gmail.com", "hotmial.com": "hotmail.com", "hotmal.com": "hotmail.com", "hotmail.con": "hotmail.com", "outlok.com": "outlook.com", "yahoo.con": "yahoo.com", "yaho.com": "yahoo.com" };
    if (TIPO[pc[1]]) return falta("correo", "¿Quisiste escribir " + pc[0] + "@" + TIPO[pc[1]] + "?");
    if (!v("negocio") || v("negocio").replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, "").length < 3 || /^(.)\1+$/.test(v("negocio").replace(/\s/g, "").toLowerCase()) || /^(..)\1+.?$/.test(v("negocio").replace(/\s/g, "").toLowerCase())) return falta("negocio", "Escribe el nombre real de tu negocio o tu profesión.");
    if (ext) {
      if (necesitaAnexo()) return falta("pais", "Los productos de salud (IASYN Médico, Agenda de citas y Odontología) se venden solo en Ecuador por ahora. Quítalo del carrito para comprar desde Estados Unidos.");
      if (!$("region").value) return falta("region", "Elige tu estado.");
      if (!/^[A-Z0-9-]{5,20}$/.test(docLimpio())) return falta("ruc", "Escribe el número de tu pasaporte (de 5 a 20 letras o números).");
    } else { var nd = I.soloNumeros(v("ruc")).length; if (nd !== 10 && nd !== 13) return falta("ruc", "Escribe tu cédula (10 números) o tu RUC (13 números)."); }
    if (!v("ciudad")) return falta("ciudad", "Escribe tu ciudad.");
    try { var o = {}; TODOS.forEach(function (k) { o[k] = v(k); }); localStorage.setItem(DATOS, JSON.stringify(o)); } catch (e) {}
    return true;
  }
  function falta(id, msg) {
    if (estado.paso !== 2) irA(2);
    var el = $(id); limpiarError(id); el.setAttribute("aria-invalid", "true");
    var e = document.createElement("p"); e.className = "err-campo"; e.setAttribute("role", "alert"); e.textContent = "⚠️ " + msg; el.insertAdjacentElement("afterend", e);
    setTimeout(function () { el.focus(); el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 50); return false;
  }

  /* ---------- Paso 3: pago ---------- */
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
  /* 1.9.4 · Distintivo propio del banco (fondo blanco + inicial con el color del banco). Ya no se cargan logos de sitios ajenos. */
  function logoBanco(c) {
    var n = String((c && c.banco) || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/^banco\s+(?:de(?:l)?\s+)?/i, "");
    var t = tonoBanco(c || {});
    return '<span class="banco-marca" aria-hidden="true" style="color:' + (t.texto === "#ffffff" ? t.fondo : "#111111") + '"><span class="banco-inicial">' + esc(n.charAt(0).toUpperCase() || "B") + "</span></span>";
  }
  function pintarPago() {
    if (!contratoVigente()) { ocultarPago(); return; }
    var L = cuentas(), c0 = I.config || {}, pay = /^https:\/\//.test(c0.payphone || "");
    estado.cuentas = L;
    /* Formas de pago: Transferencia solo si hay cuentas (igual que MiPedido) */
    var F = [["Transferencia", "🏦", "Transferencia", L.length > 1 ? L.length + " bancos" : "A nuestra cuenta"], ["Depósito", "💵", "Depósito", "En ventanilla o agente"]];
    /* 1.9.0 · tarjeta de crédito o débito por Payphone (con tu link o pidiéndolo por WhatsApp), Deuna (QR) y PayPal (exterior) */
    var dq = /^https:\/\//.test(c0.deuna_qr || ""), pp = /paypal\.me\//i.test(c0.paypal || "");
    F.push(["Payphone", "💳", "Tarjeta", "Crédito o débito (Payphone)"]);
    if (dq) F.push(["Deuna", "📱", "Deuna", "Escanea nuestro QR"]);
    if (pp) F.push(["PayPal", "🌎", "PayPal", "Desde el exterior"]);
    F.push(["Otro", "💬", "Otro medio", "Te ayudamos por WhatsApp"]);
    if (!estado.medioUsuario || !F.some(function (f) { return f[0] === estado.medio; })) estado.medio = "Transferencia";
    $("selMedio").value = estado.medio;
    $("formas").innerHTML = F.map(function (f) { return '<button type="button" class="forma' + (estado.medio === f[0] ? " sel" : "") + '" data-forma="' + f[0] + '"><span>' + f[1] + "</span><b>" + f[2] + "</b><small>" + f[3] + "</small></button>"; }).join("");
    var tot = plan().ahora, h = "";
    if ((estado.medio === "Transferencia" || estado.medio === "Depósito") && !L.length && !c0.numero_cuenta) {
      h = estado.buscando ? '<p class="nota">Cargando nuestras cuentas…</p>' :
        '<p class="nota">Escríbenos y te enviamos los datos de la cuenta al instante.</p><a class="btn btn-verde btn-peq" style="margin-top:8px" target="_blank" rel="noopener" href="' + I.linkWa("Hola IASYN, quiero pagar mi compra de " + I.dinero(tot) + " por " + estado.medio.toLowerCase() + ". ¿Me envían los datos de la cuenta?") + '">Pedir datos de pago por WhatsApp</a>';
    } else if ((estado.medio === "Transferencia" || estado.medio === "Depósito") && L.length) {
      if (L.length === 1) estado.cta = 0;
      h = '<div class="cuentas">' + L.map(function (c, i) {
        var t = tonoBanco(c), sel = estado.cta === i, doc = String(c.cedula || "");
        return '<div class="cuenta-banco' + (sel ? " elegida" : "") + '" style="--banco:' + t.fondo + ";--banco-texto:" + t.texto + '">' +
          '<div class="cb-cabeza">' + logoBanco(c) + '<div><b>' + esc(c.banco) + "</b><small>Cuenta " + (c.tipo === "Corriente" ? "corriente" : "de ahorros") + "</small></div></div>" +
          '<div class="cb-numero"><span>' + esc(c.numero) + '</span><button type="button" class="cb-copiar" data-copia="' + esc(String(c.numero).replace(/[ -]/g, "")) + '" aria-label="Copiar número de cuenta">Copiar</button></div>' +
          '<div class="cb-dato"><span>Titular</span><b>' + esc(c.titular) + "</b></div>" +
          (doc ? '<div class="cb-dato"><span>' + (doc.length === 13 ? "RUC" : "Cédula") + "</span><b class=\"num\">" + esc(doc) + '</b><button type="button" class="cb-copiar" data-copia="' + esc(doc) + '" aria-label="Copiar documento">Copiar</button></div>' : "") +
          (c.correo ? '<div class="cb-dato"><span>Correo</span><b>' + esc(c.correo) + "</b></div>" : "") +
          (L.length > 1 ? '<button type="button" class="cb-elegir" data-cta="' + i + '">' + (sel ? "✓ Pagaré a esta cuenta" : "Pagaré a esta cuenta") + "</button>" : "") + "</div>";
      }).join("") + "</div>" +
        '<div class="cb-monto"><span>Monto exacto</span><b>' + I.dinero(tot) + '</b><button type="button" class="cb-copiar" data-copia="' + Number(tot).toFixed(2) + '" aria-label="Copiar monto">Copiar</button></div>' +
        (L.length > 1 ? '<p class="nota" style="margin:6px 0 0">💡 Si pagas desde el mismo banco, se acredita al instante.</p>' : "");
    } else if (estado.medio === "Payphone") {
      h = '<div class="cb-monto"><span>Monto exacto</span><b>' + I.dinero(tot) + '</b></div>' + (pay
        ? '<a class="btn btn-verde" style="margin-top:10px" target="_blank" rel="noopener" href="' + esc(c0.payphone) + '">💳 Pagar con tarjeta (Payphone)</a><p class="nota" style="margin-top:8px">Escribe el monto exacto. Al terminar, toma captura del pago y súbela abajo.</p>'
        : '<a class="btn btn-verde" style="margin-top:10px" target="_blank" rel="noopener" href="' + I.linkWa("Hola IASYN 👋 Quiero pagar con tarjeta mi compra de " + I.dinero(tot) + ". ¿Me envían el link de pago de Payphone?") + '">💳 Pedir mi link de pago por WhatsApp</a><p class="nota" style="margin-top:8px">Te enviamos un link de Payphone por el monto exacto. Pagas con tu tarjeta de crédito o débito (también tarjetas de otros países) y subes la captura abajo.</p>');
    } else if (estado.medio === "Deuna" && dq) {
      h = '<div class="cb-monto"><span>Monto exacto</span><b>' + I.dinero(tot) + '</b><button type="button" class="cb-copiar" data-copia="' + Number(tot).toFixed(2) + '">Copiar</button></div><img class="qr-pago" alt="QR de Deuna" src="' + esc(c0.deuna_qr) + '" referrerpolicy="no-referrer"><p class="nota">Abre Deuna, escanea el código y paga el monto exacto. Luego sube la captura abajo.</p>';
    } else if (estado.medio === "PayPal" && pp) {
      var ppu = (/^https?:\/\//.test(c0.paypal) ? c0.paypal : "https://" + c0.paypal).replace(/\/+$/, "") + "/" + Number(tot).toFixed(2);
      h = '<div class="cb-monto"><span>Monto exacto</span><b>' + I.dinero(tot) + ' USD</b></div><a class="btn btn-verde" style="margin-top:10px" target="_blank" rel="noopener" href="' + esc(ppu) + '">🌎 Pagar con PayPal</a><p class="nota" style="margin-top:8px">Ideal si estás fuera de Ecuador. Al terminar, toma captura del pago y súbela abajo.</p>';
    } else if (estado.medio === "Otro") {
      h = '<p class="nota">¿Pagas por otro medio (depósito, Deuna, efectivo en oficina)? Escríbenos y te ayudamos.</p><a class="btn btn-verde btn-peq" style="margin-top:8px" target="_blank" rel="noopener" href="' + I.linkWa("Hola IASYN, quiero pagar mi compra de " + I.dinero(tot) + " por otro medio.") + '">Escribir por WhatsApp</a>';
    }
    h += '<div class="politica">⏳ <span><b>Tu compra se activa cuando veamos el pago en nuestra cuenta.</b> Si pagas desde otro banco puede tardar un poco.</span></div>';
    if (h) $("datosPago").innerHTML = h;
    $("btnPayphone").classList.add("oculto");
    $("total3").textContent = I.dinero(tot);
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
  /* 1.10.16 · Premium Elite incluye 1 año (no es «pago único») y después se renueva */
  function esElite(x) { return !!x && x.s === "tarjeta-digital" && x.o === "elite"; }
  function renovTxt() { var q = 0; try { q = Number(I.precio("tarjeta-servicio", "renovacion")) || 0; } catch (e) {} return q ? " (" + I.dinero(q) + " al año)" : ""; }
  function maskDoc(d) { d = String(d || "").replace(/\D/g, ""); return d.length > 4 ? "****" + d.slice(-4) : d; }

  $("formas").addEventListener("click", function (e) { var b = e.target.closest("[data-forma]"); if (!b) return; estado.medio = b.dataset.forma; estado.medioUsuario = true; pintarPago(); });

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
  function mostrarListo(t) { $("zonaSubir").querySelector("b").textContent = "✓ " + t; var e = $("btnElegir"); if (e) e.textContent = "📷 Cambiar foto"; estadoEnviar(); programarBorrador(); }
  /* 1.8.0 (41): el botón dice qué falta y se enciende solo cuando todo está listo */
  function estadoEnviar() {
    var b = $("btnEnviar"); if (!b) return;
    var t = !contratoVigente() ? (estado.contrato && !(Date.parse(estado.contrato.vence) > Date.now()) ? "Vuelve a marcar la casilla" : "Acepta las condiciones para continuar") : !estado.archivo && !$("porWa").checked ? "Sube tu comprobante para continuar" : "";
    b.classList.toggle("apagado", !!t); b.setAttribute("aria-disabled", t ? "true" : "false"); b.textContent = t || "Revisar y enviar";
  }
  $("porWa").addEventListener("change", estadoEnviar); $("acepto").addEventListener("change", sincronizarContrato);

  /* 1.11.0 · Aceptación con prueba. Solo actúa si la hoja Configuracion tiene aceptacion_activa = sí; si no, todo queda como antes.
     El navegador manda la versión y la huella SHA-256 del texto que el cliente pudo leer; el script las comprueba y las guarda. */
  var LEGAL = { contrato: ["contrato", "L-1.5", "Contrato de licencia"], privacidad: ["privacidad", "P-1.3", "Política de privacidad"], anexo: ["anexo-datos", "D-1.1", "Anexo de datos de pacientes"], condiciones: ["condiciones-compra", "C-1.2", "Condiciones de la compra"], eeuu: ["condiciones-eeuu", "E-1.1", "Condiciones para compras desde Estados Unidos"] }; // 1.16.0: eeuu
  function aceptOn() { var a = String((I.config || {}).aceptacion_activa || "").toLowerCase(); return a === "sí" || a === "si"; }
  function legalVer(k) { return String((I.config || {})[k + "_version"] || LEGAL[k][1]); }
  function legalUrl(k) { return "legal/" + LEGAL[k][0] + "-" + legalVer(k) + ".html"; }
  function necesitaAnexo() {
    var c = I.config || {}, l = String(c.anexo_sistemas == null ? "iasyn-medico,aurosanax-erp,agenda-de-citas,pagina-odontologia" : c.anexo_sistemas).split(",").map(function (x) { return x.trim(); });
    return K.leer().some(function (x) { return l.indexOf(x.s) >= 0; });
  }
  function enlaceLegal(k) { return '<a class="mas" style="margin:0;display:inline" data-legal="' + k + '" href="' + legalUrl(k) + '" target="_blank" rel="noopener">' + LEGAL[k][2] + "</a>"; }
  /* 1.11.4 · «Estás comprando: …» justo encima de las casillas, para saber qué se acepta (siempre visible en el paso 3) */
  function pintarEstasComprando() {
    try {
      var lab = $("acepto").parentNode, p = $("estasComprando");
      if (!p) { p = document.createElement("p"); p.id = "estasComprando"; p.className = "nota"; p.style.margin = "14px 0 0"; lab.parentNode.insertBefore(p, lab); }
      var L = K.leer();
      var cfgE = I.config || {};
      p.innerHTML = L.length ? "🛒 <b>Estás comprando</b> (a nombre de <b>" + esc(nombreBonito()) + "</b>):<ul style=\"margin:6px 0 0;padding-left:18px\">" + L.map(function (x) { var l = K.linea(x), du = (D.duracion.filter(function (y) { return y.id === x.d; })[0] || {}).nombre, ej = x.t ? "" : cfgE["ejemplo_" + x.s]; return "<li>" + ((x.n || 1) > 1 ? x.n + " × " : "") + "<b>" + esc(l.sistema) + "</b>" + (l.opcion !== l.sistema ? " · " + esc(l.opcion) : "") + (l.unico ? " · pago único" : (du ? " · licencia " + esc(du) : "")) + " · " + I.dinero(l.subtotal) + (ej ? ' · <a href="' + esc(ej) + '" target="_blank" rel="noopener">Pruébalo antes ▸</a>' : "") + "</li>"; }).join("") + "</ul><b>Precio final: " + I.dinero(total()) + "</b>" : "";
    } catch (e) {}
  }
  function nombreBonito() { return v("nombre").toLowerCase().replace(/(^|[\s-])([a-záéíóúüñ])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function queCompra() { try { return K.leer().map(function (x) { var l = K.linea(x); return esc(l.sistema) + (l.opcion !== l.sistema ? " · " + esc(l.opcion) : ""); }).join(", "); } catch (e) { return "lo de mi carrito"; } }
  function pintarAcepto() {
    pintarEstasComprando();
    if (!aceptOn()) return;
    var sp = $("acepto").parentNode.querySelector("span");
    sp.innerHTML = "Yo, <b>" + esc(nombreBonito()) + "</b>, con " + docNombre() + " <b>" + esc(docMostrar()) + "</b>" + (exterior() ? ", de " + esc(ciudadEnvio()) + ", Estados Unidos," : ",") + " compro <b>" + queCompra() + "</b> por <b>" + I.dinero(total()) + "</b>. Revisé lo que compro y la prueba cuando existe, leí las " + enlaceLegal(exterior() ? "eeuu" : "condiciones") + " y asumo mis responsabilidades como Cliente, incluido el cuidado de mis claves y equipos. Declaro que soy el titular del negocio o su representante autorizado, y acepto el " + enlaceLegal("contrato") + " y la " + enlaceLegal("privacidad") + (necesitaAnexo() ? ", así como el " + enlaceLegal("anexo") : "") + ".";
    $("txtAnexo").innerHTML = "Acepto el " + enlaceLegal("anexo") + ".";
    $("filaAnexo").classList.add("oculto");
  }
  function anexoPendiente() { return aceptOn() && necesitaAnexo() && !$("acepto").checked; }
  function firmaContrato() { return JSON.stringify([K.leer(), plan(), v("selModalidad"), TODOS.map(v), aceptOn(), ["contrato","privacidad","anexo","condiciones","eeuu"].map(legalVer), necesitaAnexo(), ["contrato","privacidad","anexo","condiciones","eeuu"].map(function(k){return String((I.config || {})[k+"_hash"] || "");})]); }
  function ocultarPago() { var el = $("bloquePago"); el.hidden = true; el.classList.add("oculto"); $("datosPago").textContent = ""; $("formas").textContent = ""; $("btnPayphone").removeAttribute("href"); }
  function contratoVigente() { return !!(estado.contrato && $("acepto").checked && estado.contrato.firma === firmaContrato() && Date.parse(estado.contrato.vence)>Date.now()); }
  function invalidarContrato() { clearTimeout(estado.timerContrato); estado.intentoContrato = (estado.intentoContrato || 0) + 1; estado.contrato = null; $("acepto").checked = false; $("aceptoAnexo").checked = false; ocultarPago(); $("estadoContrato").textContent = ""; }
  function datosContratacion(ac, id) {
    var P = plan(), d = {intencion_id:id,aceptacion:ac,total:P.total,a_pagar:P.ahora,saldo:P.saldo,descuento:P.descuento,modalidad:P.modalidad};
    CAMPOS.forEach(function(k){d[k]=v(k);}); datosPais(d); // 1.16.0
    d.items=K.leer().map(function(x){var s=sistemaDe(x.s),o=s.opciones.filter(function(y){return y.id===x.o;})[0],du=D.duracion.filter(function(y){return y.id===x.d;})[0]||D.duracion[0];return {sistema_id:x.s,sistema:s.nombre,opcion_id:x.o,opcion:o.nombre,duracion_id:s.unico?"1a":du.id,duracion:s.unico?"Pago único":du.nombre,cantidad:x.n||1,tarjeta_id:x.t||"",cot:x.cot||"",k:x.k||""};});
    return d;
  }
  function sincronizarContrato() { var marcado = $("acepto").checked; invalidarContrato(); if (!marcado || estado.paso !== 3) { estadoEnviar(); return; } $("acepto").checked = true; var intento = estado.intentoContrato, firma = firmaContrato(); $("estadoContrato").textContent = "Verificando las condiciones…"; estadoEnviar(); armarAceptacion().then(function(ac){ if (intento !== estado.intentoContrato || !$("acepto").checked || firma !== firmaContrato()) throw {legal:true}; var id=Array.from(crypto.getRandomValues(new Uint8Array(16)),function(b){return ("0"+b.toString(16)).slice(-2);}).join(""); return I.api("prepararContratacion",datosContratacion(ac,id)).then(function(r){if(!r||!r.ok||r.intencion_id!==id||!(Date.parse(r.vence_utc)>Date.now())) throw {legal:true,msg:(r&&!r.ok&&r.mensaje)||""}; /* 1.15.1: el motivo real se muestra */return {ac:ac,id:id,vence:r.vence_utc};}); }).then(function(x){ if (intento !== estado.intentoContrato) return; if (!$("acepto").checked || firma !== firmaContrato()) { invalidarContrato(); estadoEnviar(); return; } estado.contrato = { firma: firma, evidencia: x.ac, id:x.id, vence:x.vence }; clearTimeout(estado.timerContrato); estado.timerContrato=setTimeout(function(){if(estado.contrato && estado.contrato.id===x.id){invalidarContrato();estadoEnviar();$("estadoContrato").textContent="La aceptación venció. Si ya pagaste, contacta a IASYN antes de repetir el pago."; }},Math.max(0,Date.parse(x.vence)-Date.now())); $("estadoContrato").textContent = "Condiciones aceptadas. Puedes continuar al pago."; $("bloquePago").hidden = false; $("bloquePago").classList.remove("oculto"); pintarPago(); estadoEnviar(); }).catch(function(e){ if (intento !== estado.intentoContrato) return; invalidarContrato(); $("estadoContrato").textContent = (e && e.msg) ? "⚠️ " + e.msg : "No se pudieron verificar las condiciones. Inténtalo nuevamente."; estadoEnviar(); }); }
  function huellaLegal(k) {
    return fetch(legalUrl(k), { cache: "no-store" }).then(function (r) { if (!r.ok) throw { legal: true }; return r.text(); }).then(function (h) {
      var n = new DOMParser().parseFromString(h, "text/html").getElementById("texto-legal"); if (!n) throw { legal: true };
      var texto=(n.textContent || "").replace(/\s+/g, " ").trim();
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto)).then(function(b){return {texto:texto,hash:Array.prototype.map.call(new Uint8Array(b),function(x){return ("0"+x.toString(16)).slice(-2);}).join("")};});
    })
      .catch(function () { throw { legal: true }; });
  }
  function armarAceptacion() {
    if (!aceptOn()) return Promise.reject({ legal: true });
    var ks = ["contrato", "privacidad", exterior() ? "eeuu" : "condiciones"].concat(necesitaAnexo() ? ["anexo"] : []); // 1.16.0: EE. UU. acepta sus Condiciones en lugar de las de Ecuador // 1.13.1: las Condiciones tambien con huella
    return Promise.all(ks.map(huellaLegal)).then(function (hs) {
      var o = { navegador: String(navigator.userAgent || "").slice(0, 200) };
      ks.forEach(function (k, i) { var esperado = String((I.config || {})[k + "_hash"] || "").trim().toLowerCase(); if (!/^[0-9a-f]{64}$/.test(esperado) || esperado !== hs[i].hash) throw { legal: true }; o[k] = { acepto: true, version: legalVer(k), hash: hs[i].hash, texto:hs[i].texto }; });
      return o;
    });
  }

  /* ---------- Revisar y enviar ---------- */
  function validarPago() {
    if (!K.leer().length) { irA(1); I.aviso("Tu carrito está vacío.", "error"); return null; }
    if (!datosOk()) return null;
    var porWa = $("porWa").checked && !estado.archivo;
    if (!estado.archivo && !porWa) { I.aviso("Sube la foto de tu comprobante o marca «Prefiero enviarlo por WhatsApp».", "error"); $("zonaSubir").scrollIntoView({ behavior: "smooth", block: "center" }); return null; }
    var Lc = estado.cuentas || [], banco = estado.medio === "Transferencia" || estado.medio === "Depósito";
    if (banco && Lc.length > 1 && estado.cta == null) { I.aviso("Toca «Pagaré a esta cuenta» en la cuenta a la que pagaste.", "error"); $("datosPago").scrollIntoView({ behavior: "smooth", block: "center" }); return null; }
    if (!contratoVigente()) { I.aviso("Revisa y acepta las condiciones antes de pagar.", "error"); return null; }
    if (anexoPendiente()) { I.aviso("Acepta el Anexo de datos de pacientes para continuar.", "error"); return null; }
    return { porWa: porWa, aCta: banco && Lc.length ? Lc[estado.cta || 0] : null };
  }
  $("formCompra").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = validarPago(); if (!p) return;
    estado.envio = p;
    var L = K.leer();
    $("resumenCompra").innerHTML = L.map(function (x) { var l = K.linea(x); return '<div class="res-fila"><span>' + ((x.n || 1) > 1 ? x.n + " × " : "") + esc(l.sistema) + (l.opcion !== l.sistema ? " · " + esc(l.opcion) : "") + (l.unico ? "" : " · " + esc((D.duracion.filter(function (d) { return d.id === x.d; })[0] || {}).nombre || "")) + "</span><b>" + I.dinero(l.subtotal) + "</b></div>"; }).join("") +
      '<div class="res-fila" style="font-size:1.1rem"><span><b>Total</b></span><b style="color:var(--oro)">' + I.dinero(total()) + "</b></div>" +
      (plan().descuento ? '<div class="res-fila"><span>Descuento por pago completo</span><b>−' + I.dinero(plan().descuento) + "</b></div>" : "") +
      (plan().saldo > 0 ? '<div class="res-fila"><span><b>Pagas ahora</b></span><b style="color:var(--oro)">' + I.dinero(plan().ahora) + '</b></div><div class="res-fila"><span>Saldo al entregar</span><b>' + I.dinero(plan().saldo) + "</b></div>" : "") +
      '<div class="res-fila"><span>Pago</span><b>' + esc(estado.medio) + (p.aCta ? " · " + esc(p.aCta.banco) + " ****" + esc(String(p.aCta.numero).slice(-4)) : "") + "</b></div>" +
      '<div class="res-fila"><span>Comprobante</span><b>' + (p.porWa ? "Lo envío por WhatsApp" : "Foto adjunta ✓") + "</b></div>" +
      '<div class="res-fila"><span>Nombre</span><b>' + esc(v("nombre")) + "</b></div>" +
      '<div class="res-fila"><span>Negocio</span><b>' + esc(v("negocio")) + "</b></div>" +
      '<div class="res-fila"><span>WhatsApp</span><b>' + esc(v("celular")) + "</b></div>" +
      '<div class="res-fila"><span>Correo</span><b>' + esc(v("correo")) + "</b></div>" +
      '<div class="res-fila"><span>' + (exterior() ? "Pasaporte" : "Cédula / RUC") + '</span><b>' + esc(exterior() ? (docLimpio().length > 4 ? "****" + docLimpio().slice(-4) : docLimpio()) : maskDoc(v("ruc"))) + "</b></div>" +
      '<div class="res-fila"><span>Ciudad</span><b>' + esc(ciudadEnvio()) + "</b></div>" +
      (exterior() ? '<div class="res-fila"><span>País</span><b>🇺🇸 Estados Unidos</b></div>' : "") +
      (L.some(esElite) ? '<p class="nota" style="margin-top:10px">⭐ Premium Elite incluye 1 año de edición. Después, si quieres seguir editándola tú, renuévala' + renovTxt() + ".</p>" : "") +
      '<p class="nota" style="margin-top:10px">🔒 Tu compra se activa cuando confirmemos el pago en nuestra cuenta. Te avisamos por WhatsApp apenas lo verifiquemos.</p>';
    $("veloResumen").classList.remove("oculto");
  });
  $("btnCorregir").addEventListener("click", function () { $("veloResumen").classList.add("oculto"); });
  $("veloResumen").addEventListener("click", function (e) { if (e.target === this) this.classList.add("oculto"); });
  /* 1.15.1 · ventana con barra de avance al enviar la compra (el avance es una estimación: llega a 100 % cuando el sistema responde) */
  function progreso() {
    if (!$("pgEstilo")) { var st = document.createElement("style"); st.id = "pgEstilo"; st.textContent = ".pg-velo{position:fixed;inset:0;z-index:400;background:rgba(5,8,14,.82);display:grid;place-items:center;padding:20px}.pg-caja{width:min(380px,100%);background:#151922;border:1px solid #d4af37;border-radius:18px;padding:22px;text-align:center;color:#f4f1e8;box-shadow:0 20px 60px rgba(0,0,0,.55)}.pg-caja h3{margin:0 0 6px}.pg-caja p{margin:6px 0 14px;color:#aab3c2;font-size:.92rem}.pg-barra{height:12px;border-radius:99px;background:#0e1a2c;overflow:hidden;border:1px solid rgba(212,175,55,.35)}.pg-barra i{display:block;height:100%;width:3%;background:linear-gradient(90deg,#a8862a,#d4af37);border-radius:99px;transition:width .6s ease}.pg-pct{margin-top:8px;font-weight:700;color:#d4af37}"; document.head.appendChild(st); }
    var v = document.createElement("div"); v.className = "pg-velo"; v.setAttribute("role", "status"); v.innerHTML = '<div class="pg-caja"><h3>Enviando tu compra</h3><p id="pgTxt">Verificando tus datos…</p><div class="pg-barra"><i id="pgBar"></i></div><div class="pg-pct" id="pgPct">3 %</div><p style="margin:12px 0 0;font-size:.8rem">No cierres esta pantalla.</p></div>';
    document.body.appendChild(v);
    var t0 = Date.now(), pct = 3, iv = setInterval(function () { var s = (Date.now() - t0) / 1000; pct = Math.min(92, Math.round(3 + 89 * (1 - Math.exp(-s / 9)))); pon(pct, s < 3 ? "Verificando tus datos…" : s < 9 ? "Subiendo tu comprobante…" : "Guardando tu compra y tu expediente…"); }, 500);
    function pon(n, t) { var b = $("pgBar"), p = $("pgPct"), x = $("pgTxt"); if (b) b.style.width = n + "%"; if (p) p.textContent = n + " %"; if (x && t) x.textContent = t; }
    return { fin: function (ok) { clearInterval(iv); if (ok) { pon(100, "Listo ✅"); } else { v.remove(); } } };
  }
  $("btnConfirmar").addEventListener("click", function () {
    var p = estado.envio; if (!p || $("btnConfirmar").disabled) return; if (!contratoVigente()) { $("veloResumen").classList.add("oculto"); invalidarContrato(); estadoEnviar(); I.aviso("Las condiciones o los datos cambiaron. Acepta nuevamente.", "error"); return; }
    if (!I.conectado()) { I.aviso("Estamos actualizando el sistema. Escríbenos por WhatsApp.", "error"); return; }
    var b = $("btnConfirmar"); b.disabled = true; b.textContent = "Enviando…";
    var L0 = K.leer();
    if (L0.length > 1 && estado.ver && estado.ver < "1.5.0") { b.disabled = false; b.textContent = "Enviar compra"; I.aviso("Estamos actualizando el sistema: por ahora envía un producto a la vez (quita los demás y vuelve a agregarlos después).", "error"); $("veloResumen").classList.add("oculto"); irA(1); return; }
    var L = L0, uno = L.length === 1 ? L[0] : null, notaPago = p.aCta ? "Pagó a: " + p.aCta.banco + " " + p.aCta.tipo + " ****" + String(p.aCta.numero).slice(-4) + ". " : "";
    var items = L.map(function (x) { var s = sistemaDe(x.s), o = s.opciones.filter(function (y) { return y.id === x.o; })[0], d = D.duracion.filter(function (y) { return y.id === x.d; })[0] || D.duracion[0];
      return { sistema_id: x.s, sistema: s.nombre, opcion_id: x.o, opcion: o.nombre, duracion_id: s.unico ? "1a" : d.id, duracion: s.unico ? "Pago único" : d.nombre, cantidad: x.n || 1, tarjeta_id: x.t || "", cot: x.cot || "", k: x.k || "" }; });
    var P0 = plan(), tot = P0.total;
    var intencion = estado.contrato.id, PG = progreso();
    Promise.resolve(estado.contrato.evidencia).then(function (ac) { return I.api("crearCompra", datosPais({
      items: items,
      /* compatibilidad con el script anterior (si aún no se actualiza, viaja el primer producto) */
      sistema_id: items[0].sistema_id, sistema: items[0].sistema, opcion_id: items[0].opcion_id, opcion: items[0].opcion, duracion_id: items[0].duracion_id, duracion: items[0].duracion, tarjeta_id: items[0].tarjeta_id, total: tot, a_pagar:P0.ahora, saldo:P0.saldo, descuento:P0.descuento, intencion_id:intencion,
      medio: estado.medio, modalidad: P0.modalidad, nombre: v("nombre"), celular: v("celular"), correo: v("correo"),
      negocio: v("negocio"), ruc: v("ruc"), ciudad: v("ciudad"), nota: (notaPago + v("nota")).slice(0, 400), archivo: estado.archivo, comprobante_whatsapp: p.porWa, aceptacion: ac || undefined
    })); }).then(function (r) {
      if (r && r.ok) {
        var totalReal = r.a_pagar != null ? r.a_pagar : r.total != null ? r.total : P0.ahora;
        try { sessionStorage.removeItem(BORR); } catch (e) {}
        K.vaciar(); PG.fin(true);
        setTimeout(function () { location.href = "gracias.html?c=" + encodeURIComponent(r.codigo) + "&t=" + encodeURIComponent(totalReal) + "&p=" + encodeURIComponent(uno ? items[0].sistema + " " + items[0].opcion : items.length + " productos") + (p.aCta ? "&a=" + encodeURIComponent(p.aCta.banco + " ****" + String(p.aCta.numero).slice(-4)) : "") + (p.porWa ? "&wa=1" : ""); }, 700);
      } else { PG.fin(false); if (r && r.actualizar) setTimeout(function () { location.reload(); }, 3500); I.aviso((r && r.mensaje) || "No pudimos enviar tu compra. Inténtalo otra vez.", "error"); b.disabled = false; b.textContent = "Enviar compra"; $("veloResumen").classList.add("oculto"); }
    }).catch(function (e) { PG.fin(false); I.aviso(e && e.legal ? "No pudimos cargar el texto del contrato. Revisa tu conexión e inténtalo otra vez." : "Sin internet por ahora. Revisa tu conexión e inténtalo otra vez.", "error"); b.disabled = false; b.textContent = "Enviar compra"; });
  });

  /* 1.11.3 · La compra no se pierde. Si la página se recarga (el teléfono cierra la pestaña, el cliente sale y vuelve), todo sigue donde estaba:
     paso, datos, medio de pago, modalidad y foto del comprobante. Solo vive en esta pestaña (sessionStorage) y se borra al enviar.
     Las casillas de aceptación NO se recuperan: se marcan de nuevo a propósito (la aceptación es un acto actual, con la versión vigente). */
  var BORR = "iasyn_compra_borrador", tBorr = 0;
  function guardarBorrador() {
    try {
      if (!K.leer().length) { sessionStorage.removeItem(BORR); return; }
      var d = { t: Date.now(), paso: Math.min(estado.paso, 3), c: {}, medio: estado.medioUsuario ? estado.medio : "", cta: estado.cta == null ? null : estado.cta, mod: $("selModalidad").value, wa: $("porWa").checked };
      TODOS.concat(["nota"]).forEach(function (k) { d.c[k] = $(k).value; });
      try { d.f = estado.archivo || null; sessionStorage.setItem(BORR, JSON.stringify(d)); }
      catch (e) { d.f = null; sessionStorage.setItem(BORR, JSON.stringify(d)); } /* si la foto no cabe, se guarda lo demás */
    } catch (e) {}
  }
  function programarBorrador() { clearTimeout(tBorr); tBorr = setTimeout(guardarBorrador, 300); }
  function restaurarBorrador() {
    var d = null; try { d = JSON.parse(sessionStorage.getItem(BORR) || "null"); } catch (e) {}
    if (!d || !K.leer().length || q.get("s") || q.get("t") || Date.now() - (d.t || 0) > 12 * 3600 * 1000) return 1; /* si llega desde un botón «Comprar», empieza por el carrito */
    TODOS.concat(["nota"]).forEach(function (k) { if (d.c && d.c[k]) $(k).value = d.c[k]; });
    if (d.medio) { estado.medio = d.medio; estado.medioUsuario = true; }
    if (d.cta != null) estado.cta = d.cta;
    if (d.mod) { var sm = $("selModalidad"); Array.prototype.forEach.call(sm.options, function (o) { if (o.value === d.mod) sm.value = d.mod; }); }
    $("porWa").checked = !!d.wa;
    if (d.f && d.f.b64) {
      estado.archivo = d.f;
      if (/^image\//.test(d.f.tipo || "")) { $("vista").src = "data:" + d.f.tipo + ";base64," + d.f.b64; $("vista").classList.remove("oculto"); }
      mostrarListo(/pdf/i.test(d.f.tipo || "") ? "PDF listo: " + (d.f.nombre || "") : "Comprobante listo");
    }
    return d.paso || 1;
  }
  function revisarCambioContrato() { if (estado.contrato && !contratoVigente()) { invalidarContrato(); estadoEnviar(); } }
  $("formCompra").addEventListener("input", revisarCambioContrato); $("formCompra").addEventListener("change", revisarCambioContrato);
  $("formCompra").addEventListener("input", programarBorrador); $("formCompra").addEventListener("change", programarBorrador);
  document.addEventListener("click", function (e) { if (e.target.closest("#formCompra")) programarBorrador(); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") guardarBorrador(); });
  window.addEventListener("pagehide", guardarBorrador);

  /* 1.11.3 · El contrato, la privacidad y el anexo se leen aquí mismo (el texto que se firma), sin salir de la compra */
  function limpiarNodo(n) {
    n.querySelectorAll("script,style,iframe,object,embed,link,form").forEach(function (x) { x.remove(); });
    n.querySelectorAll("*").forEach(function (x) { Array.prototype.slice.call(x.attributes).forEach(function (a) { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) x.removeAttribute(a.name); }); });
    return n;
  }
  function cerrarLegal() { $("veloLegal").classList.add("oculto"); var a = document.activeElement; if (a && a.blur) a.blur(); }
  function verLegal(k) {
    var cuerpo = $("legalCuerpo");
    $("tLegal").textContent = LEGAL[k][2] + " · versión " + legalVer(k) + (v("nombre") ? " · lo aceptas como " + nombreBonito() + (v("ruc") ? " (" + docMostrar() + ")" : "") : ""); $("legalAbrir").href = legalUrl(k);
    cuerpo.innerHTML = '<p class="nota">Cargando el texto…</p>'; $("veloLegal").classList.remove("oculto"); $("veloLegal").querySelector(".caja-resumen").scrollTop = 0; $("cerrarLegal2").focus();
    fetch(legalUrl(k), { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
      var doc = new DOMParser().parseFromString(h, "text/html"), n = doc.getElementById("texto-legal"); if (!n) throw 0;
      var res = doc.querySelector(".card"); cuerpo.innerHTML = "";
      if (res) cuerpo.appendChild(limpiarNodo(res.cloneNode(true)));
      var tx = limpiarNodo(n.cloneNode(true)); tx.removeAttribute("id"); cuerpo.appendChild(tx);
    }).catch(function () { cerrarLegal(); window.open(legalUrl(k), "_blank", "noopener"); });
  }
  document.addEventListener("click", function (e) { var a = e.target.closest("a[data-legal]"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); verLegal(a.getAttribute("data-legal")); });
  $("cerrarLegal").addEventListener("click", cerrarLegal); $("cerrarLegal2").addEventListener("click", cerrarLegal);
  $("veloLegal").addEventListener("click", function (e) { if (e.target === this) cerrarLegal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("veloLegal").classList.contains("oculto")) cerrarLegal(); });

  var paso0 = 1;
  pintarAgregar(); paso0 = restaurarBorrador(); pintarCarrito(); irA(paso0);
  document.addEventListener("iasyn:listo", function () { pintarAgregar(); pintarCarrito(); });
  I.listo.then(function () { pintarAgregar(); pintarCarrito(); });
  /* Versión del sistema (para el carrito con varios productos hace falta 1.5.0) */
  if (I.conectado && I.conectado()) I.api("version", {}, "GET").then(function (r) { if (r && r.version) { estado.ver = String(r.version); pintarPlan(); if (estado.paso === 3) pintarPago(); } }).catch(function () {});
  /* Pago: siempre trae las cuentas recién guardadas (sin esperar el guardado del navegador) */
  if (I.conectado && I.conectado()) {
    estado.buscando = true;
    I.api("publico", {}, "GET").then(function (r) {
      estado.buscando = false;
      if (r && r.ok && r.datos) { I.config = r.datos.config || I.config; I.contenido = r.datos.contenido || I.contenido; if (r.datos.precios) I.precios = r.datos.precios; try { localStorage.setItem("iasyn_publico_v2", JSON.stringify({ t: Date.now(), d: r.datos })); } catch (e) {} pintarAgregar(); pintarCarrito(); }
      if (estado.paso === 3) { if (estado.contrato && !contratoVigente()) invalidarContrato(); pintarAcepto(); pintarPago(); estadoEnviar(); }
    }).catch(function () { estado.buscando = false; if (estado.paso === 3) pintarPago(); });
  }
})();
