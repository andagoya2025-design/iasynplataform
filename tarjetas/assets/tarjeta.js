/* IASYN Tarjetas 1.10.7 - motor de dibujo comun. 1.10.7: diseño «profesional» (foto de la persona redonda y grande). 1.10.2: baja solo las letras que usa la tarjeta. 1.10.0: «Guardar contacto» grande arriba, «▶ Escuchar la tarjeta» visible y 🎙️ en cada servicio (Pro/Elite). Lee window.DATOS y dibuja la tarjeta.
   Disenos: ejecutiva, elegante, minimal, portada, vibrante, profesional.
   Vista previa de otro diseno: agregar ?d=elegante al link. */
(function () {
  const d = window.DATOS || {};
  const q = new URLSearchParams(location.search);
  const DIS = ['ejecutiva', 'elegante', 'minimal', 'portada', 'vibrante', 'profesional'];
  const dis = DIS.includes(q.get('d')) ? q.get('d') : (DIS.includes(d.diseno) ? d.diseno : 'ejecutiva');
  const base = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/assets\/tarjeta\.js.*$/, '') : '';

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const lum = h => { const n = parseInt(String(h).slice(1), 16) || 0; const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(n >> 16) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); };
  const user = s => String(s).trim().replace(/^@/, '').replace(/^https?:\/\/[^/]+\//, '').replace(/\/$/, '');
  let n = String(d.whatsapp || '').replace(/\D/g, '');
  if (n.startsWith('0') && n.length === 10) n = '593' + n.slice(1);
  const wa = t => `https://wa.me/${n}?text=${encodeURIComponent(t)}`;

  const c1 = d.colorPrincipal || '#0b1f4b', c2 = d.colorAcento || '#e0115f';
  const r = document.documentElement;
  r.style.setProperty('--c1', c1); r.style.setProperty('--c2', c2);
  r.style.setProperty('--on', lum(c2) > .30 ? '#111' : '#fff');
  /* 1.10.19 · color principal CLARO (blanco, amarillo, celeste…): el texto blanco de la cabecera y las iniciales/íconos de ese color
     no se leían. Solo en ese caso: marca data-c1claro y --c1t (el mismo color oscurecido hasta leerse sobre blanco). Colores oscuros: sin cambios. */
  if (/^#[0-9a-f]{6}$/i.test(c1) && lum(c1) > .30) {
    const n1 = parseInt(c1.slice(1), 16); let k = 1, t = c1;
    while (k > .05) { k -= .05; t = '#' + [n1 >> 16, (n1 >> 8) & 255, n1 & 255].map(v => Math.round(v * k).toString(16).padStart(2, '0')).join(''); if (lum(t) <= .18) break; }
    r.dataset.c1claro = '1'; r.style.setProperty('--c1t', t);
  }
  r.dataset.d = dis;
  /* Estilos extra (todos opcionales; sin ellos la tarjeta se ve como siempre) */
  const OP = { fuente: ['moderna','elegante','redonda','fuerte','clasica'], botones: ['redondo','cuadrado','pildora'], estiloBoton: ['relleno','borde','sombra'], fondo: ['color','degradado','foto'] };
  if (OP.fuente.includes(d.fuente)) r.dataset.f = d.fuente;
  /* 1.10.2 · baja SOLO las letras que esta tarjeta usa (antes tarjeta.css importaba 8 familias en cada visita) */
  (function letras() {
    const F = { rh: 'Red+Hat+Display:wght@700;900&family=Red+Hat+Text:wght@400;600', inter: 'Inter:wght@400;500;700', pf: 'Playfair+Display:wght@600;700',
      pop: 'Poppins:wght@500;700;800', nun: 'Nunito:wght@500;700;900', osw: 'Oswald:wght@500;700', lora: 'Lora:wght@500;700' };
    const porLetra = { moderna: ['inter'], elegante: ['inter', 'pf'], redonda: ['nun'], fuerte: ['inter', 'osw'], clasica: ['lora'] };
    const porDiseno = { elegante: ['pf', 'inter'], minimal: ['inter'], vibrante: ['pop'], profesional: ['inter'] };
    const usa = porLetra[r.dataset.f] || porDiseno[dis] || ['rh'];
    if (document.querySelector('link[data-letras]')) return;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.letras = usa.join(',');
    l.href = 'https://fonts.googleapis.com/css2?family=' + usa.map(k => F[k]).join('&family=') + '&display=swap';
    document.head.appendChild(l);
  })();
  if (OP.botones.includes(d.botones)) r.dataset.bt = d.botones;
  if (OP.estiloBoton.includes(d.estiloBoton)) r.dataset.be = d.estiloBoton;
  if (OP.fondo.includes(d.fondo)) {
    const bg = d.fondo === 'color' ? (d.fondoColor || '#f1f3f8')
      : d.fondo === 'degradado' ? `linear-gradient(160deg, ${c1}, ${c2})`
      : (d.fondoFoto ? `linear-gradient(rgba(0,0,0,.28), rgba(0,0,0,.28)), url("${String(d.fondoFoto).replace(/["\\)]/g, '')}") center / cover fixed` : '');
    if (bg) { r.dataset.fondo = d.fondo; r.style.setProperty('--fondo', bg); }
  }
  document.title = d.nombre || 'Tarjeta digital';
  const mt = document.createElement('meta'); mt.name = 'theme-color';
  mt.content = dis === 'elegante' ? '#0e0e10' : dis === 'minimal' ? '#ffffff' : c1; document.head.appendChild(mt);

  const I = {
    nav:'<path d="m3 11 18-8-8 18-2-8-8-2Z"/>',
    dl:'<path d="M12 3v12m0 0-5-5m5 5 5-5"/><path d="M4 17v3h16v-3"/>',
    wa:'<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/><path d="M8.8 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.5 2 2.6 2.6l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-1.3.7-3.2.2-5.1-1.7s-2.4-3.8-1.7-5.1Z"/>',
    tel:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    tt:'<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.3 4.3 5 4.5"/>',
    fb:'<path d="M14 21v-8h3l.5-3.5H14V7.8c0-1 .3-1.8 1.8-1.8h1.8V3a24 24 0 0 0-2.7-.1C12.2 2.9 10.5 4.5 10.5 7.4v2.1H7.5V13h3v8"/>',
    web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    map:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    ok:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    clk:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    usr:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><path d="M19 3v5M16.5 5.5h5"/>',
    mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    play:'<path d="M7 4v16l13-8Z"/>',
    sh:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'
  };
  const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

  const B = [], R = [], ICO = !!d.redesIconos;
  const red = (k, t, s, h) => (ICO ? R : B).push(['', k, t, s, h]);
  if (n) B.push(['main','wa','Escríbeme por WhatsApp', d.whatsapp, wa(d.mensaje || 'Hola, vi tu tarjeta digital')]);
  /* 1.10.0 · «Guardar contacto» como botón grande, arriba (antes estaba abajo junto al QR) */
  B.push(['gc','usr','Guardar contacto','En tu teléfono, con un toque','#']);
  if (n) B.push(['','tel','Llamar', d.whatsapp, 'tel:+' + n]);
  if (d.correo) red('mail','Correo', d.correo, 'mailto:' + d.correo);
  if (d.instagram) red('ig','Instagram', '@' + user(d.instagram), 'https://instagram.com/' + user(d.instagram));
  if (d.tiktok) red('tt','TikTok', '@' + user(d.tiktok), 'https://www.tiktok.com/@' + user(d.tiktok));
  if (d.facebook) red('fb','Facebook', user(d.facebook), 'https://facebook.com/' + user(d.facebook));
  if (d.web) { const u = /^https?:/.test(d.web) ? d.web : 'https://' + d.web; red('web','Sitio web', u.replace(/^https?:\/\//, ''), u); }
  const geo = /^-?\d{1,3}\.\d+,-?\d{1,3}\.\d+$/.test(String(d.mapa || '')) ? d.mapa : '';
  const murl = /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)\//i.test(String(d.mapaUrl || '')) ? d.mapaUrl : '';
  if (d.direccion || geo || murl) B.push(['','map','Ubicación', d.direccion || 'Ver en el mapa', geo ? 'https://maps.google.com/?q=' + geo : murl || 'https://maps.google.com/?q=' + encodeURIComponent(d.direccion)]);
  /* 1.9.0 · Waze (como la tarjeta con voz) */
  if (geo || d.direccion) B.push(['','nav','Ir con Waze','Navegar ahora', geo ? 'https://waze.com/ul?ll=' + geo + '&navigate=yes' : 'https://waze.com/ul?q=' + encodeURIComponent(d.direccion) + '&navigate=yes']);

  /* 52 · cada plan muestra solo lo suyo: la Básica no lleva servicios ni horario */
  const basica = d.plan === 'basica';
  const S = basica ? [] : (d.servicios || []).filter(x => x && x[0]);
  const G = (d.galeria || []).filter(Boolean);
  const logo = d.logo ? `<img src="${esc(d.logo)}" alt="">` : esc(d.iniciales || String(d.nombre || '?').slice(0, 2).toUpperCase());
  const cover = d.portada ? ` style="background-image:url('${esc(d.portada)}')"` : '';

  let qr = '';
  let QRK = null; /* 1.9.0 · QR con el logo al centro (corrección alta) y descargable para imprimir */
  if (n && window.qrcode) { try { const k = qrcode(0, 'H'); k.addData(wa(d.mensaje || 'Hola')); k.make(); QRK = k; qr = k.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + `<span class="ql">${logo}</span>`; } catch (e) {} }
  /* 1.9.0 · Pro y Premium Elite hablan (asistente de voz); la Básica no */
  const conVoz = !basica && !d.sinVoz;
  /* 1.10.0 · «▶ Escuchar la tarjeta» visible (antes solo dentro del chat) */
  if (conVoz) B.splice(B.findIndex(x => x[0] === 'gc') + 1, 0, ['esc','play','Escuchar la tarjeta','Te la presento en voz alta','#']);
  /* botones de media fila: si quedan impares, el último ocupa la fila entera */
  const medio = B.filter(x => !['main','gc','esc'].includes(x[0])); if (medio.length % 2) medio[medio.length - 1][0] = 'ancho';

  document.body.innerHTML = `<main class="tc">
<header class="h"><div class="cv"${cover}></div><div class="hi">
  <div class="lg">${logo}</div>
  <h1>${esc(d.nombre)}</h1>
  ${d.rubro ? `<div class="r">${esc(d.rubro)}</div>` : ''}
  ${conVoz ? '<span class="ab" id="tcEstado" hidden></span>' : ''}
  ${d.frase ? `<p class="t">${esc(d.frase)}</p>` : ''}
</div></header>
${R.length ? `<nav class="rs" aria-label="Redes">${R.map(([c,k,t,s,h]) => `<a href="${esc(h)}" target="_blank" rel="noopener" aria-label="${esc(t)}" title="${esc(t)}">${ic(k)}</a>`).join('')}</nav>` : ''}
<nav class="a">${B.map(([c,k,t,s,h]) => c === 'gc' ? `<button type="button" class="b gc" data-vc>${ic(k)}<span>${esc(t)}<small>${esc(s)}</small></span></button>`
  : c === 'esc' ? `<button type="button" class="b esc" data-q="__presentar">${ic(k)}<span>${esc(t)}<small>${esc(s)}</small></span></button>`
  : `<a class="b ${c}" href="${esc(h)}" target="_blank" rel="noopener">${ic(k)}<span>${esc(t)}<small>${esc(s)}</small></span></a>`).join('')}</nav>
${conVoz ? '<section class="x" id="tvoz" aria-label="Asistente de voz"></section>' : ''}
${d.horario && !basica ? `<section class="x hr">${ic('clk')}<div><h2>Horario</h2>${conVoz ? '<span class="ab" id="tcEstado2" hidden></span>' : ''}<p>${esc(d.horario)}</p></div></section>` : ''}
${S.length ? `<section class="x"><h2>Servicios</h2>${S.map(([t, s], k) => { const a = `<a class="s" href="${n ? esc(wa('Hola, quiero información sobre ' + t)) : '#'}" target="_blank" rel="noopener">${ic('ok')}<span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span></a>`;
    /* 1.10.0 · 🎙️ en cada servicio: le pregunta al asistente por ese servicio (Pro/Elite) */
    return conVoz ? `<div class="sw">${a}<button type="button" class="smic" data-sv="${k}" aria-label="Preguntarle al asistente por ${esc(t)}" title="Pregúntale al asistente">${ic('mic')}</button></div>` : a; }).join('')}</section>` : ''}
${G.length ? `<section class="x"><h2>Galería</h2><div class="gl">${G.map(g => `<img src="${esc(g)}" alt="" loading="lazy">`).join('')}</div></section>` : ''}
${qr ? `<section class="x q"><div class="qf" id="qf" role="button" tabindex="0" aria-label="Girar el código QR"><div class="qi"><div class="qc qa"><div class="qr">${qr}</div></div><div class="qc qb"><div class="lg2">${logo}</div><b>${esc(d.nombre)}</b><small>Toca para ver mi QR ↻</small></div></div></div><div><h2>Escanea y escríbeme</h2><p>Abre WhatsApp directo. Toca el QR y gira.</p><button class="v" id="bQr" type="button">${ic('dl')} Descargar QR</button></div></section>` : ''}
<button class="sh" id="sh" type="button">${ic('sh')}<span>Compartir esta tarjeta</span></button>
${d.firma ? `<footer class="f">${esc(d.firma)}</footer>` : ''}
</main>`;

  /* 1.9.0 · MOVIMIENTO PREMIUM (todas las tarjetas): entrada en cascada, QR que gira, brillo. En la vista previa del diseñador la entrada se ve solo una vez. */
  let pre = false; try { pre = !!(window.frameElement && /^frame/.test(window.frameElement.id || '')); } catch (e) {}
  let ent = true; try { if (pre && parent.__tcVisto) ent = false; if (pre) parent.__tcVisto = 1; } catch (e) {}
  if (ent) Array.prototype.forEach.call(document.querySelectorAll('.tc > *'), (el, i) => { el.classList.add('ent'); el.style.setProperty('--i', i); });
  const qf = document.getElementById('qf');
  if (qf) {
    const girar = () => qf.classList.toggle('vuelta');
    qf.addEventListener('click', girar);
    qf.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); girar(); } });
    if (!pre && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect();
        setTimeout(() => { qf.classList.add('vuelta'); setTimeout(() => qf.classList.remove('vuelta'), 2200); }, 450); }, { threshold: .6 });
      io.observe(qf);
    }
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      qf.addEventListener('pointermove', e => { const r = qf.getBoundingClientRect(); qf.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 14) + 'deg'); qf.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 16) + 'deg'); });
      qf.addEventListener('pointerleave', () => { qf.style.removeProperty('--rx'); qf.style.removeProperty('--ry'); });
    }
  }

  const sh = document.getElementById('sh');
  sh.addEventListener('click', async () => {
    const u = location.href.startsWith('http') ? location.href.replace(/([?&])(k|d)=[^&]*&?/g, '$1').replace(/[?&]$/, '') : '';
    const sp = sh.querySelector('span'), t0 = sp.textContent;
    try {
      if (navigator.share && u) { await navigator.share({ title: d.nombre || 'Tarjeta digital', text: [[d.nombre, d.rubro].filter(Boolean).join(' · '), d.frase].filter(Boolean).join('\n'), url: u }); return; }
      if (u) { await navigator.clipboard.writeText(u); sp.textContent = 'Link copiado'; }
      else sp.textContent = 'Disponible cuando esté publicada';
    } catch (e) { sp.textContent = 'No se pudo compartir'; }
    setTimeout(() => sp.textContent = t0, 2000);
  });
  /* 1.9.0 · contacto completo: dirección, web, redes, horario y foto (si el logo va dentro) · 1.10.0: botón grande [data-vc] */
  document.querySelectorAll('[data-vc]').forEach(vc => vc.addEventListener('click', () => {
    const cl = v => String(v || '').replace(/[\n\r]+/g, ' ').replace(/([,;])/g, '\\$1');
    const v = ['BEGIN:VCARD','VERSION:3.0','FN:' + cl(d.nombre),'ORG:' + cl(d.nombre), d.rubro && 'TITLE:' + cl(d.rubro), n && 'TEL;TYPE=CELL:+' + n, d.correo && 'EMAIL:' + cl(d.correo),
      d.direccion && 'ADR;TYPE=WORK:;;' + cl(d.direccion) + ';;;;', d.web && 'URL:' + (/^https?:/.test(d.web) ? d.web : 'https://' + d.web),
      d.instagram && 'X-SOCIALPROFILE;TYPE=instagram:https://instagram.com/' + user(d.instagram), (d.frase || d.horario) && 'NOTE:' + cl([d.frase, d.horario].filter(Boolean).join(' · '))];
    const m = /^data:image\/(png|jpe?g);base64,(.+)$/i.exec(String(d.logo || ''));
    if (m) v.push('PHOTO;ENCODING=b;TYPE=' + (m[1].toLowerCase() === 'png' ? 'PNG' : 'JPEG') + ':' + m[2]);
    v.push('END:VCARD');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([v.filter(Boolean).join('\r\n')], { type: 'text/vcard' }));
    a.download = (d.nombre || 'contacto').replace(/\s+/g, '_') + '.vcf';
    document.body.appendChild(a); a.click(); a.remove();
    const sp = vc.querySelector('small'); if (sp) { const t0 = sp.textContent; sp.textContent = 'Abre el archivo para guardarlo ✓'; setTimeout(() => sp.textContent = t0, 2600); }
  }));
  /* 1.10.0 · «▶ Escuchar la tarjeta»: baja al asistente (él la presenta en voz alta) */
  const bEsc = document.querySelector('.b.esc');
  if (bEsc) bEsc.addEventListener('click', () => { const t = document.getElementById('tvoz'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  /* 1.9.0 · Descargar QR en PNG para imprimir, con logo y nombre */
  const bq = document.getElementById('bQr');
  if (bq) bq.addEventListener('click', e => {
    e.stopPropagation(); if (!QRK) return;
    const N = QRK.getModuleCount(), S = 1200, pad = 120, cel = (S - pad * 2) / N, cv = document.createElement('canvas'); cv.width = S; cv.height = S + 170;
    const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = lum(c1) < .5 ? c1 : '#111';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (QRK.isDark(r, c)) x.fillRect(Math.floor(pad + c * cel), Math.floor(pad + r * cel), Math.ceil(cel), Math.ceil(cel));
    const L = S * .22, lx = (S - L) / 2; x.fillStyle = '#fff'; x.fillRect(lx - 14, lx - 14, L + 28, L + 28);
    const fin = () => { x.fillStyle = '#111'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = 'bold 54px system-ui,sans-serif'; x.fillText(String(d.nombre || '').slice(0, 34), S / 2, S + 40);
      x.fillStyle = '#555'; x.font = '38px system-ui,sans-serif'; x.fillText('Escanea y escríbeme por WhatsApp', S / 2, S + 105);
      try { const a = document.createElement('a'); a.download = 'QR_' + String(d.nombre || 'tarjeta').replace(/[^\wáéíóúñ]+/gi, '_') + '.png'; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); } catch (e2) {} };
    const letras = () => { x.fillStyle = c1; x.font = 'bold ' + Math.round(L * .42) + 'px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(String(d.iniciales || String(d.nombre || '?').slice(0, 2)).toUpperCase(), S / 2, S / 2); fin(); };
    if (d.logo) { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { try { x.drawImage(im, lx, lx, L, L); } catch (e3) {} fin(); }; im.onerror = letras; im.src = d.logo; } else letras();
  });
  /* 1.9.0 · asistente de voz (Pro y Premium Elite): misma voz y receta de iPhone que la «Tarjeta con voz» */
  if (conVoz && document.getElementById('tvoz')) {
    window.TARJETA_SOLO_ASISTENTE = true;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'assets/tarjeta-asistente.css?v=1.10.0'; document.head.appendChild(l);
    const cola = ['assets/asis-motor.js?v=1.0.1', 'assets/asis-voz.js?v=1.2.6', 'assets/tarjeta-mente.js?v=1.0.1', 'assets/tarjeta-voz.js?v=1.0.12'];
    const sig = () => { const u = cola.shift(); if (!u) return; const s = document.createElement('script'); s.src = base + u; s.onload = sig; document.body.appendChild(s); };
    sig();
  }
})();
