# Modo ESCUDO — laboratorio independiente IASYN

- Rama `escudo`: revisión visual y pruebas con datos ficticios. Nunca fusionarla a `main`.
- Rama `prueba-comercial-legal-v1-20261210`: reforma candidata, sin modificaciones de laboratorio.
- `main`: producción; no tocar hasta autorización explícita.
- En ESCUDO se bloquean conexiones, envíos, ventanas externas y workers; se utiliza el catálogo base, no los precios activos del panel.
- Para siguientes reformas: fijar SHA estable, rama candidata, pruebas de regresión, actualizar copia ESCUDO, revisar enlace de preview, autorización y publicación selectiva. Comprobar la base de datos de prueba antes de cualquier simulación con escrituras.
- No utilizar datos reales. La rama de laboratorio no es una certificación jurídica ni una prueba integral de servidor.

## Revisión tarjetas
- Se habilita navegación de Tarjetas, diseños, muestras y editor local. Sin recuperar tarjetas de clientes ni publicar. Las vistas QR de terceros permanecen deshabilitadas.

## V5 · fidelidad comercial
- Instantánea de precios activos, multiplicadores y URLs de demostración configuradas. Sin acceso al servidor comercial.
- Los enlaces de demostraciones externas requieren confirmación; no equivalen a un backend aislado. No ingresar datos ni registrar pedidos reales.
- Agenda de citas no tiene URL de demostración registrada y no se inventa una.
- Pruebas integrales de compra, correo, instalación y persistencia requieren un Apps Script independiente con datos ficticios.
