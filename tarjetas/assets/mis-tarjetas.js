/* IASYN Tarjetas 1.10.8 · «MIS TARJETAS» del comprador (como «Mis pedidos» de MiPedido).
   - Cada tarjeta que el cliente diseña, recupera o abre con su enlace privado queda guardada en ESTE teléfono (clave iasyn-mis-tarjetas).
   - En la portada de tarjetas/ se muestra «Mis tarjetas» con su estado al día (lectura accion=tarjeta con id+k, la misma de la vista previa).
   - Si borró el historial o cambió de teléfono: «¿Ya compraste?» → WhatsApp + clave de 4 números (función del script que ya existe: recuperarTarjeta).
   No crea nada en la hoja; no usa funciones nuevas del script. */
(function () {
  var K = 'iasyn-mis-tarjetas', MAX = 10;
  function leer() { try { var l = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(l) ? l.filter(function (x) { return x && x.id && x.k; }) : []; } catch (e) { return []; } }
  function grabar(l) { try { localStorage.setItem(K, JSON.stringify(l.slice(0, MAX))); } catch (e) {} }
  /* r = respuesta del script (id, clave, plan, estado, datos) o {id, k, ...} */
  function agregar(r, quieto) {
    if (!r || !r.id) return; var k = r.clave || r.k; if (!k) return;
    var d = r.datos || {}, l = leer(), prev = l.filter(function (x) { return x.id === r.id; })[0] || {};
    var x = { id: String(r.id), k: String(k), nombre: String(d.nombre || r.nombre || prev.nombre || ''), plan: r.plan || prev.plan || '', estado: r.estado || prev.estado || '', t: Date.now() };
    if (quieto && prev.id) { x.t = prev.t || x.t; grabar(l.map(function (y) { return y.id === x.id ? x : y; })); return; } /* al refrescar el estado no se cambia el orden */
    grabar([x].concat(l.filter(function (y) { return y.id !== x.id; })));
  }
  function quitar(id) { grabar(leer().filter(function (x) { return x.id !== id; })); }
  window.IASYN_MIS_TARJETAS = { leer: leer, agregar: agregar, quitar: quitar };

  /* ---------- Portada de tarjetas/: caja «Mis tarjetas» ---------- */
  var caja = document.getElementById('misTarjetas'); if (!caja) return;
  var SCRIPT = (window.IASYN_CONFIG || {}).URL_SCRIPT || '';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var PLAN = { basica: 'Básica', pro: 'Pro', elite: 'Premium Elite' };
  var EST = { 'Publicada': ['✅', 'En línea'], 'Pago en revisión': ['⏳', 'Verificando tu pago'], 'Borrador': ['📝', 'Diseño guardado (sin compra)'], 'Suspendida': ['⏸️', 'En pausa'] };
  function intl(num, pais) {
    var n = String(num || '').replace(/\D/g, ''); pais = String(pais || '593').replace(/\D/g, '');
    if (String(num || '').trim().charAt(0) === '+') return n;
    if (n.indexOf('00') === 0) return n.slice(2);
    if (n.charAt(0) === '0') n = n.slice(1);
    return (pais === '1809' ? '1' : pais) + n;
  }
  function tarjetaHtml(x) {
    var e = EST[x.estado] || ['📇', x.estado || 'Consultando…'];
    var ver = x.estado === 'Publicada' ? '<a class="btn p mt" href="t/?id=' + encodeURIComponent(x.id) + '">Ver mi tarjeta</a>' : '<a class="btn g mt" href="t/?id=' + encodeURIComponent(x.id) + '&amp;k=' + encodeURIComponent(x.k) + '">👁️ Ver mi diseño</a>';
    var editar = x.plan === 'elite' ? '<a class="btn g mt" href="editar/?id=' + encodeURIComponent(x.id) + '&amp;k=' + encodeURIComponent(x.k) + '">✏️ Editar</a>' : '';
    return '<div class="card mt-card"><h3>' + esc(x.nombre || 'Mi tarjeta') + '</h3><p>' + e[0] + ' ' + esc(e[1]) + (PLAN[x.plan] ? ' · ' + PLAN[x.plan] : '') + '</p>' +
      '<div class="row mt-row">' + ver + editar + '<a class="btn g mt" href="../cliente.html">📦 Seguir mi compra</a></div>' +
      '<button type="button" class="mt-quitar" data-quitar="' + esc(x.id) + '">Quitar de este teléfono</button></div>';
  }
  var FORM = '<details class="mt-rec"' + '%ABIERTO%' + '><summary>¿Ya compraste tu tarjeta? <b>Mírala aquí</b></summary>' +
    '<p>Escribe el WhatsApp de tu negocio y la clave de 4 números que pusiste al diseñarla. Sirve aunque hayas borrado el historial o cambiado de teléfono.</p>' +
    '<div class="mt-f"><select id="mtPais" aria-label="País"><option value="593">🇪🇨 +593</option><option value="1">🇺🇸 +1</option><option value="57">🇨🇴 +57</option><option value="51">🇵🇪 +51</option><option value="34">🇪🇸 +34</option><option value="52">🇲🇽 +52</option><option value="56">🇨🇱 +56</option><option value="54">🇦🇷 +54</option><option value="58">🇻🇪 +58</option></select>' +
    '<input id="mtCel" inputmode="tel" placeholder="WhatsApp: 0991234567" autocomplete="tel"><input id="mtPin" inputmode="numeric" maxlength="4" placeholder="Clave ••••" autocomplete="off"></div>' +
    '<button type="button" class="btn p" id="mtBuscar">Ver mis tarjetas</button><p class="mt-err" id="mtErr" role="alert"></p></details>';
  function pintar(abierto) {
    var l = leer();
    caja.innerHTML = '<div class="in">' + (l.length ? '<h2>Mis tarjetas</h2><p class="mt-sub">Las que compraste o diseñaste desde este teléfono.</p><div class="grid">' + l.map(tarjetaHtml).join('') + '</div>' : '') +
      FORM.replace('%ABIERTO%', abierto ? ' open' : '') + '</div>';
    caja.hidden = false;
  }
  caja.addEventListener('click', function (ev) {
    var q = ev.target.closest('[data-quitar]');
    if (q) { quitar(q.dataset.quitar); pintar(); return; }
    if (!ev.target.closest('#mtBuscar')) return;
    var b = document.getElementById('mtBuscar'), err = document.getElementById('mtErr'), cel = document.getElementById('mtCel').value, pin = document.getElementById('mtPin').value.trim();
    err.textContent = '';
    if (String(cel).replace(/\D/g, '').length < 7 || !/^\d{4}$/.test(pin)) { err.textContent = 'Escribe tu WhatsApp y tu clave de 4 números.'; return; }
    b.disabled = true; b.textContent = 'Buscando…';
    fetch(SCRIPT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ accion: 'recuperarTarjeta', celular: intl(cel, document.getElementById('mtPais').value), pin: pin }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        b.disabled = false; b.textContent = 'Ver mis tarjetas';
        if (!r || !r.ok) { err.textContent = (r && r.mensaje) || 'No encontramos una tarjeta con ese WhatsApp y esa clave.'; return; }
        agregar(r); pintar(); caja.scrollIntoView({ behavior: 'smooth', block: 'start' });
      })
      .catch(function () { b.disabled = false; b.textContent = 'Ver mis tarjetas'; err.textContent = 'Sin conexión. Inténtalo otra vez.'; });
  });
  pintar(/[?&]mias=1/.test(location.search));
  /* estado al día de cada tarjeta guardada (en segundo plano) */
  if (SCRIPT) leer().forEach(function (x) {
    fetch(SCRIPT + '?' + new URLSearchParams({ accion: 'tarjeta', id: x.id, k: x.k })).then(function (r) { return r.json(); }).then(function (r) {
      if (r && r.ok) { agregar(Object.assign({}, r, { clave: x.k }), true); if (!caja.querySelector('#mtCel:focus,#mtPin:focus')) pintar(); }
    }).catch(function () {});
  });
})();
