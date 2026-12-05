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
