/* Asistente IASYN · muñeco v3 (de js/asis-ventas-muneco.js) (hombre, 2D con aspecto 3D) · viewBox 120×220
   Clases para animar: ia-cuerpo (flota), ia-ojo (parpadea), ia-boca (habla), ia-brazo (saluda), ia-holo (anillo virtual) */
window.AsisMuneco={};AsisMuneco.defs=function(p){p=p||'a';return '<defs>'
+'<radialGradient id="'+p+'piel" cx=".38" cy=".32" r=".78"><stop offset="0" stop-color="#ffe0c7"/><stop offset=".55" stop-color="#eab58e"/><stop offset="1" stop-color="#b97a55"/></radialGradient>'
+'<radialGradient id="'+p+'pielM" cx=".3" cy=".3" r=".8"><stop offset="0" stop-color="#f6c9a5"/><stop offset="1" stop-color="#c1855f"/></radialGradient>'
+'<linearGradient id="'+p+'pelo" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#4a3426"/><stop offset=".5" stop-color="#2a1c14"/><stop offset="1" stop-color="#140d09"/></linearGradient>'
+'<linearGradient id="'+p+'brillo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
+'<linearGradient id="'+p+'saco" x1="0" y1="0" x2="1" y2=".2"><stop offset="0" stop-color="#4b5468"/><stop offset=".35" stop-color="#2a3040"/><stop offset=".75" stop-color="#171b25"/><stop offset="1" stop-color="#0c0f15"/></linearGradient>'
+'<linearGradient id="'+p+'manga" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a4254"/><stop offset=".6" stop-color="#1e232f"/><stop offset="1" stop-color="#10131a"/></linearGradient>'
+'<linearGradient id="'+p+'pant" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f3646"/><stop offset=".5" stop-color="#1a1f2a"/><stop offset="1" stop-color="#0b0e14"/></linearGradient>'
+'<linearGradient id="'+p+'camisa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd6e2"/></linearGradient>'
+'<linearGradient id="'+p+'oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".35" stop-color="#f0c95a"/><stop offset=".7" stop-color="#c8962e"/><stop offset="1" stop-color="#7d5a17"/></linearGradient>'
+'<linearGradient id="'+p+'zap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f4b"/><stop offset="1" stop-color="#07090d"/></linearGradient>'
+'<linearGradient id="'+p+'pant2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f2a3f"/><stop offset="1" stop-color="#050b14"/></linearGradient>'
+'<radialGradient id="'+p+'holo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7fe7ff" stop-opacity=".55"/><stop offset=".55" stop-color="#e8c45a" stop-opacity=".25"/><stop offset="1" stop-color="#e8c45a" stop-opacity="0"/></radialGradient>'
+'<radialGradient id="'+p+'iris" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#7a4a2a"/><stop offset="1" stop-color="#2a170c"/></radialGradient>'
+'<filter id="'+p+'som" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.1" flood-color="#000" flood-opacity=".45"/></filter>'
+'</defs>';}
AsisMuneco.cabeza=function(p){p=p||'a';return ''
/* orejas */
+'<ellipse cx="45.2" cy="43" rx="3.2" ry="5" fill="url(#'+p+'pielM)"/><ellipse cx="74.8" cy="43" rx="3.2" ry="5" fill="url(#'+p+'pielM)"/>'
+'<path d="M45 40.5q-1.5 2.5 0 5" stroke="#a8694a" stroke-width=".8" fill="none"/><path d="M75 40.5q1.5 2.5 0 5" stroke="#a8694a" stroke-width=".8" fill="none"/>'
/* cara con mandíbula masculina */
+'<path d="M46 36c0-11 6.5-18 14-18s14 7 14 18v8c0 7-4 12.5-8 15-2 1.3-4 1.8-6 1.8s-4-.5-6-1.8c-4-2.5-8-8-8-15z" fill="url(#'+p+'piel)"/>'
/* sombra de barba muy suave y mandíbula */
+'<path d="M48 47c1 6 5 11 12 12.6 7-1.6 11-6.6 12-12.6-1 4-5 8.5-12 9.6-7-1.1-11-5.6-12-9.6z" fill="#7a5a48" opacity=".22"/>'
/* cabello corto con raya al costado y volumen */
+'<path d="M44.5 40c-1.5-12 4-22.5 15.5-23.5 9-.8 15.5 4 16.5 12 .5 4-.3 8-1.5 11.5l-1.3-7c-3-4.5-8-6.5-14-6.8-4.5-.2-8.5 1-11.5 3.2l-2 8.5z" fill="url(#'+p+'pelo)"/>'
+'<path d="M45.5 38c-.5-6 1.5-11 5-14.5 4.5-4.4 12-5.6 18-2.6 4 2 6.6 5.6 7 10l-.4 5.5c-1.4-4.8-4.5-7.5-8.5-8.6-1.8 2.8-6 4.6-11 4.9-3.8.2-6.8 1.3-8.6 3.3z" fill="url(#'+p+'pelo)"/>'+'<path d="M50 27c4-4 11-5.4 17-2.6 3 1.4 5 3.6 6 6.2-3.2-2.4-6.8-3.4-10.6-3.2-3.4 2.4-8 3.2-12.4 2.4z" fill="#5a4030"/>'+'<path d="M45.6 38.5v5.5c.8.3 1.4.2 1.9-.2l.1-6.3zM74.4 38.5v5.5c-.8.3-1.4.2-1.9-.2l-.1-6.3z" fill="#2a1c14"/>'
+'<path d="M52 24.5c5-2.5 11-2.2 15 .8" stroke="url(#'+p+'brillo)" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
/* cejas */
+'<path d="M50.5 36.4q4-2.4 8 -.4" stroke="#2a1c14" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M61.5 36q4-2 8 .4" stroke="#2a1c14" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
/* ojos */
+'<g class="ia-ojo"><ellipse cx="55" cy="41.6" rx="2.9" ry="2.2" fill="#fff"/><circle cx="55.3" cy="41.8" r="1.75" fill="url(#'+p+'iris)"/><circle cx="55.3" cy="41.8" r=".8" fill="#0d0805"/><circle cx="56" cy="41.1" r=".55" fill="#fff"/></g>'
+'<g class="ia-ojo"><ellipse cx="65" cy="41.6" rx="2.9" ry="2.2" fill="#fff"/><circle cx="64.7" cy="41.8" r="1.75" fill="url(#'+p+'iris)"/><circle cx="64.7" cy="41.8" r=".8" fill="#0d0805"/><circle cx="65.4" cy="41.1" r=".55" fill="#fff"/></g>'
+'<path d="M52 40.2q3-1.8 6 0M62 40.2q3-1.8 6 0" stroke="#5a3a28" stroke-width=".6" fill="none" opacity=".6"/>'
/* nariz con sombra */
+'<path d="M60.3 43.5c-.3 2.5-1 4.3-2.4 5.4 1.2.6 3 .6 4.2 0" stroke="#a8694a" stroke-width=".9" fill="none" stroke-linecap="round"/>'
+'<ellipse cx="61.6" cy="46" rx="1.2" ry="2.2" fill="#fff" opacity=".18"/>'
/* boca: sonrisa + boca que habla */
+'<path d="M55.5 52q4.5 3 9 0" stroke="#7d3a2a" stroke-width="1.3" fill="none" stroke-linecap="round"/>'
+'<ellipse class="ia-boca" cx="60" cy="53.2" rx="3" ry=".9" fill="#5e2418"/>'
/* luz en la frente y mejilla */
+'<ellipse cx="54" cy="31" rx="5" ry="2.5" fill="#fff" opacity=".14"/><ellipse cx="51" cy="47.5" rx="2.5" ry="1.6" fill="#e58f6d" opacity=".25"/><ellipse cx="69" cy="47.5" rx="2.5" ry="1.6" fill="#e58f6d" opacity=".25"/>'
/* audífono dorado con micrófono */
+'<path d="M44.6 41c-.5-14 6.5-22.5 15.4-22.5S76 27 75.4 41" fill="none" stroke="#1a1d25" stroke-width="3.4" stroke-linecap="round"/>'
+'<path d="M44.6 41c-.5-14 6.5-22.5 15.4-22.5S76 27 75.4 41" fill="none" stroke="url(#'+p+'oro)" stroke-width="1.6" stroke-linecap="round"/>'
+'<rect x="41.3" y="37" width="6.4" height="11" rx="3.2" fill="#1a1d25"/><rect x="42.3" y="38" width="4.4" height="9" rx="2.2" fill="url(#'+p+'oro)"/>'
+'<rect x="72.3" y="37" width="6.4" height="11" rx="3.2" fill="#1a1d25"/><rect x="73.3" y="38" width="4.4" height="9" rx="2.2" fill="url(#'+p+'oro)"/>'
+'<path d="M44.5 47.5c0 6.5 4 9.5 9.5 9.5" fill="none" stroke="#1a1d25" stroke-width="1.6" stroke-linecap="round"/>'
+'<rect x="53" y="55.6" width="4.2" height="2.6" rx="1.3" fill="url(#'+p+'oro)"/>'
+'<circle class="ia-luz" cx="44.5" cy="42.5" r=".9" fill="#7fe7ff"/>';}
/* cuerpo completo con brazos (hombro-codo-mano) y piernas (rodillas) visibles */
AsisMuneco.dibujo=function(p){p=p||'a';return '<svg viewBox="0 0 120 220" aria-hidden="true">'+AsisMuneco.defs(p)
+'<g class="ia-holo"><ellipse cx="60" cy="211" rx="34" ry="7" fill="url(#'+p+'holo)"/>'
+'<ellipse cx="60" cy="211" rx="27" ry="4.6" fill="none" stroke="#7fe7ff" stroke-width=".7" opacity=".7"/>'
+'<ellipse cx="60" cy="211" rx="20" ry="3.2" fill="none" stroke="#e8c45a" stroke-width=".9" opacity=".9"/></g>'
+'<g class="ia-cuerpo">'
/* piernas con rodillas, postura natural */
+'<path d="M47 122h12.6l-1 38-1 40h-9.8l-1.4-40z" fill="url(#'+p+'pant)"/>'
+'<path d="M60.4 122H73l.6 38-1.4 40h-9.8l-1-40z" fill="url(#'+p+'pant)"/>'
+'<path d="M53.4 126v72M66.6 126v72" stroke="#fff" stroke-opacity=".06" stroke-width="1.2"/>'
+'<ellipse cx="52.6" cy="160" rx="3.6" ry="2" fill="#fff" opacity=".07"/><ellipse cx="67" cy="160" rx="3.6" ry="2" fill="#fff" opacity=".07"/>'
+'<path d="M48.5 163q4.2 1.6 8.6 0M63 163q4.2 1.6 8.6 0" stroke="#000" stroke-opacity=".3" stroke-width=".7" fill="none"/>'
+'<path d="M60 124v30" stroke="#000" stroke-opacity=".35" stroke-width=".8"/>'
/* zapatos */
+'<path d="M48 199.5h10.4v6.6c0 1.2-1 2-2.2 2H42.2c-.8 0-1.3-.8-1-1.5 1.3-3.8 3.6-7.1 6.8-7.1z" fill="url(#'+p+'zap)"/>'
+'<path d="M61.6 199.5H72c3.2 0 5.5 3.3 6.8 7.1.3.7-.2 1.5-1 1.5H63.8c-1.2 0-2.2-.8-2.2-2z" fill="url(#'+p+'zap)"/>'
+'<path d="M44.6 203q3-2.4 6.4-2.6M68.6 200.4q4.4.2 7.4 2.6" stroke="#fff" stroke-opacity=".4" stroke-width=".8" fill="none" stroke-linecap="round"/>'
/* cuello y camisa */
+'<path d="M54.5 56h11v9c-1.6 2-3.4 3-5.5 3s-3.9-1-5.5-3z" fill="url(#'+p+'pielM)"/>'
+'<path d="M54.5 58.5c2 1.6 9 1.6 11 0" stroke="#8a5238" stroke-opacity=".35" stroke-width="1.4" fill="none"/>'
+'<path d="M47 66h26l1 56H46z" fill="url(#'+p+'camisa)"/>'
/* saco más corto (deja ver las piernas) */
+'<path d="M35.5 69.5c5.5-5.5 13-7.5 18.5-7.5l6 24 6-24c5.5 0 13 2 18.5 7.5 2.5 2.6 3.6 6 3.7 9.5L87 124c0 2-1.4 3.4-3.4 3.7-7.8 1-15.6 2.6-23.6 4.3-8-1.7-15.8-3.3-23.6-4.3-2-.3-3.4-1.7-3.4-3.7l1.8-45c.1-3.5 1.2-6.9 3.7-9.5z" fill="url(#'+p+'saco)" filter="url(#'+p+'som)"/>'
+'<path d="M54 62l6 24-7.5-8 2.5-5-6.5-2.5z" fill="#3c4458"/><path d="M66 62l-6 24 7.5-8-2.5-5 6.5-2.5z" fill="#232937"/>'
+'<path d="M54 62l-5.5 8.5 6.5 2.5-2.5 5 7.5 8M66 62l5.5 8.5-6.5 2.5 2.5 5-7.5 8" fill="none" stroke="url(#'+p+'oro)" stroke-width="1.1"/>'
+'<path d="M60 86v45" stroke="url(#'+p+'oro)" stroke-width=".8" opacity=".8"/>'
+'<path d="M54.2 62l5.8 6.5-4 3.5-4-6.5zM65.8 62L60 68.5l4 3.5 4-6.5z" fill="url(#'+p+'camisa)"/>'
+'<path d="M57.8 68.8h4.4l-.9 3.3h-2.6z" fill="url(#'+p+'oro)"/><path d="M58.7 72.1h2.6l2 15.4-3.3 3.5-3.3-3.5z" fill="url(#'+p+'oro)"/>'
+'<path d="M59.4 73l-1.1 13" stroke="#fff" stroke-opacity=".45" stroke-width=".7"/>'
+'<circle cx="60" cy="98" r="1.5" fill="url(#'+p+'oro)"/><circle cx="60" cy="109" r="1.5" fill="url(#'+p+'oro)"/>'
+'<path d="M41 106h11.5M67.5 106H79" stroke="#000" stroke-opacity=".35" stroke-width="1"/>'
+'<path d="M68 80.5h11.5" stroke="#000" stroke-opacity=".35" stroke-width="1"/><path d="M70 80.5l2-3 2 2 2-2.5 1.6 3.5z" fill="url(#'+p+'oro)"/>'
+'<rect x="40.5" y="82" width="10.5" height="6.6" rx="1.6" fill="url(#'+p+'oro)"/><text x="45.75" y="87.1" font-size="4.6" font-weight="800" text-anchor="middle" fill="#14110a" font-family="Arial,sans-serif">IA</text>'
+'<path d="M35.6 70c-2.4 2.6-3.5 5.6-3.6 9l-1.4 45" stroke="#9fb3d6" stroke-opacity=".3" stroke-width="1.1" fill="none"/>'
+'<path d="M86.3 72c1.8 2.2 2.4 4.6 2.5 7l1 44" stroke="#7fe7ff" stroke-opacity=".3" stroke-width="1" fill="none"/>'
/* brazo izquierdo (hombro → codo → mano que sostiene la tableta a un costado) */
+'<path d="M38.5 71c-4.5 5-6.4 13-6.8 22" stroke="#06080c" stroke-width="13.2" stroke-linecap="round" fill="none"/><path d="M38.5 71c-4.5 5-6.4 13-6.8 22" stroke="url(#'+p+'manga)" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M38.5 71c-4.5 5-6.4 13-6.8 22" stroke="#8fa3c6" stroke-opacity=".28" stroke-width="1.2" stroke-linecap="round" fill="none" transform="translate(-2.2 -.6)"/>'
+'<path d="M31.7 93c-.4 8 .6 15 2.4 20" stroke="#06080c" stroke-width="12.2" stroke-linecap="round" fill="none"/><path d="M31.7 93c-.4 8 .6 15 2.4 20" stroke="url(#'+p+'manga)" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M31.7 93c-.4 8 .6 15 2.4 20" stroke="#8fa3c6" stroke-opacity=".28" stroke-width="1.2" stroke-linecap="round" fill="none" transform="translate(-2.2 -.6)"/>'
+'<ellipse cx="31.8" cy="93.5" rx="5.2" ry="4" fill="#000" opacity=".18"/>'
+'<path d="M31.6 112.4c.6 1.7 1.3 3.1 2.2 4.4" stroke="#f2efe8" stroke-width="3.2" stroke-linecap="round" fill="none"/>'
/* tableta al costado */
+'<g transform="rotate(8 26 124)"><rect x="15" y="109" width="20" height="27" rx="3" fill="#0b0d12" stroke="url(#'+p+'oro)" stroke-width="1.4"/>'
+'<rect x="17.4" y="111.8" width="15.2" height="21.4" rx="1.6" fill="url(#'+p+'pant2)"/>'
+'<rect class="ia-luz" x="19" y="114.2" width="11.6" height="2" rx="1" fill="#e8c45a"/>'
+'<rect x="19" y="118.2" width="8" height="1.7" rx=".85" fill="#5d6a80"/><rect x="19" y="121.4" width="10" height="1.7" rx=".85" fill="#5d6a80"/>'
+'<path d="M19.2 130.4l2.8-3.6 2.8 1.8 3.2-4.6 2.6 2.6" stroke="#7fe7ff" stroke-width=".9" fill="none" stroke-linecap="round"/>'
+'<path d="M18 112l7 21" stroke="#fff" stroke-opacity=".08" stroke-width="5"/></g>'
+'<path d="M32.2 116c2.2-.6 4.4.4 4.8 2.6.4 2.2-.4 4.6-2.4 5.6l-3.6.6c-1.4.2-2.2-1-1.6-2.2l.8-1.6-1-.4c-1-.4-1-1.8 0-2.2z" fill="url(#'+p+'piel)"/>'
/* brazo derecho saludando (hombro → codo → antebrazo arriba) */
+'<g class="ia-brazo"><path d="M82.5 71c5 4 8.4 9.5 10 17" stroke="#06080c" stroke-width="13.2" stroke-linecap="round" fill="none"/><path d="M82.5 71c5 4 8.4 9.5 10 17" stroke="url(#'+p+'manga)" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M82.5 71c5 4 8.4 9.5 10 17" stroke="#8fa3c6" stroke-opacity=".28" stroke-width="1.2" stroke-linecap="round" fill="none" transform="translate(-2.2 -.6)"/>'
+'<path d="M92.5 88c2.6-8 4.4-17 5.2-27" stroke="#06080c" stroke-width="12.2" stroke-linecap="round" fill="none"/><path d="M92.5 88c2.6-8 4.4-17 5.2-27" stroke="url(#'+p+'manga)" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M92.5 88c2.6-8 4.4-17 5.2-27" stroke="#8fa3c6" stroke-opacity=".28" stroke-width="1.2" stroke-linecap="round" fill="none" transform="translate(-2.2 -.6)"/>'
+'<ellipse cx="92.8" cy="88" rx="4.6" ry="4.6" fill="#000" opacity=".16"/>'
+'<path d="M97.4 63.5l.5-4.2" stroke="#f2efe8" stroke-width="3.2" stroke-linecap="round"/>'
+'<path d="M95.6 57.5c-.4-3.4.8-7 3.2-8.4l.4-4.2c.1-1 1.5-1.1 1.7-.1l.4 3.6 1.2-5c.2-1 1.7-.8 1.6.2l-.4 5 1.8-3.8c.4-.9 1.8-.4 1.5.6l-1.4 4.8 1.6-1.9c.6-.7 1.8 0 1.3.8l-2.6 5.2c-1.1 2.8-3.7 4.6-6.6 4.9z" fill="url(#'+p+'piel)"/>'
+'<path d="M98 56.5q2 .6 4 .2" stroke="#a8694a" stroke-width=".5" fill="none"/></g>'
+AsisMuneco.cabeza(p)+'</g></svg>';}
