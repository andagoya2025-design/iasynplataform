# Tarjetas digitales IASYN

Página pública: https://andagoya2025-design.github.io/tarjetas/

## Cómo está ordenado

```
tarjetas/
├── index.html        → Portada pública de venta (planes y precios). Debe quedarse afuera.
├── generador/        → Centro de control: llenas datos y copias la tarjeta. No compartir.
├── t/                → Tarjeta publicada desde el sistema: t/?id=SLUG (lee la hoja Tarjetas vía script; instalable con el logo del negocio).
├── editar/           → App «Mi Tarjeta» (Elite): recuerda el enlace privado ?id&k y abre el editor.
├── voz/            → Muestra del diseño «Voz» (vitrina). Las tarjetas con voz de clientes se abren en t/?id= (diseno:"voz").
├── crear/            → PÚBLICO: el cliente diseña su tarjeta en vivo, elige plan, envía su diseño por WhatsApp y paga en la plataforma.
├── disenos/          → Vitrina de los 5 diseños (ejecutiva, elegante, minimal, portada, vibrante).
├── assets/           → tarjeta.css + tarjeta.js: el diseño común de TODAS las tarjetas. Cambiar aquí cambia todas.
├── plantilla/        → Tarjeta de ejemplo / plantilla maestra (bloque DATOS arriba, campo diseno).
└── clientes/
    ├── sonrisa/index.html
    ├── panaderia-lucy/index.html
    └── ...           → Una carpeta por cliente.
```

## Diseño «Voz» (1.0.1)
Sexto diseño, solo Premium Elite. Archivos: assets/tarjeta-voz.css, assets/tarjeta-voz.js, assets/asis-motor.js y assets/asis-voz.js (copias fijas del asistente 1.2.3).
Campos extra: voz (mujer|hombre), asistente (nombre opcional). Responde solo con los datos de la tarjeta; sin IA, sin memoria, no escribe nada. El script no cambia.

## Estilos extra (campos opcionales en DATOS)
fuente: moderna|elegante|redonda|fuerte|clasica · botones: redondo|cuadrado|pildora · estiloBoton: relleno|borde|sombra ·
fondo: color|degradado|foto (+ fondoColor, fondoFoto) · redesIconos: true/false. Botón «Compartir esta tarjeta» en todas.

## Flujo de venta
Cliente diseña en crear/ → «La quiero» → envía su diseño por WhatsApp (incluye «Código de diseño IASYN1:...») y paga en la plataforma →
tú confirmas el pago en el panel → en generador/ pegas el código → «Cargar diseño del cliente» → agregas su logo → «Copiar tarjeta lista» →
pegas en clientes/NOMBRE/index.html → le envías el link.

## Link de cada cliente

https://andagoya2025-design.github.io/tarjetas/clientes/NOMBRE-CARPETA/

## Reglas para el nombre de carpeta

- Minúsculas, sin espacios, sin tildes ni ñ, con guiones: `dra-maria-lopez`
- No empezar con guion bajo `_` (GitHub Pages ignora esas carpetas).

## Registro de clientes

| Carpeta | Cliente | Plan | Precio | Fecha | Pagado |
|---|---|---|---|---|---|
| (ejemplo) sonrisa | Estudio Dental Sonrisa | Pro | $35 | 2026-12-03 | No |

## Tarjetas 1.10.9 · voz con conversación (LOTE A)
- **assets/tarjeta-mente.js** (nuevo) + **tarjeta-voz.js 1.0.8**: entiende faltas de ortografía y dictado, recuerda la visita (¿y el sábado?, ¿cuánto cuesta?, sí/dale), cortesía (saludo por hora, gracias, «¿quién eres?» = asistente del negocio, despedida) y cada respuesta termina con un botón de siguiente paso. Sin IA de pago, sin servidor. Si `tarjeta-mente.js` no carga, la tarjeta sigue con el entendimiento de siempre (1.0.7).
- **Premium Elite** (campos dentro de `datos`, el script no cambia): `faq` (hasta 8 pares [pregunta, respuesta]), `tono` ('usted' o vacío = tú), tercer dato opcional de cada servicio = precio propio. En Pro y Básica se ignoran.
- **Aviso de navegador integrado** (Facebook, Instagram, WhatsApp, TikTok, Line): solo al tocar «Escuchar» o 🎙️; ofrece «Copiar enlace» y «Abrir en el navegador».
- **Desvío github.io → https://iasyndigital.fyi** en todas las páginas (conserva ?id y #). El repo viejo `andagoya2025-design/tarjetas` solo redirige, directo al sitio oficial.
- **Enlace corto** iasyndigital.fyi/t/NOMBRE: `t/` lee el nombre de la ruta además de `?id=`. Requiere en `_redirects` (zona PLATAFORMA): `/t/*  /tarjetas/t/?id=:splat  200`.
- **Precios**: todo precio visible sale de la tienda (`assets/precios-tarjetas.js`), incluido el «$5 por cambio».
- **pruebas/**: `preguntas.json` (411 preguntas, 6 tarjetas de ejemplo, un tercio «de reserva» sin usar para ajustar), `arnes.html`, `correr.py` (informe antes/después), `fallos.py`. Uso: `python3 correr.py RAIZ_TARJETAS ETIQUETA [m=0|1]` (m=0 = sin tarjeta-mente.js, la voz de antes). Dos casos no se pueden responder con los datos de la tarjeta y aceptan «no sé».
