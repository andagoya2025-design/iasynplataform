# IASYN DIGITAL · Borrador Profesional Antirregresivo

Acuerdo de continuidad: 10 de diciembre de 2026. Base inicial: b3464e9bfaf5fe27beec6e72e145bb779a37e912 (main, Premium V4 y posicionamiento internacional).

## Gobernanza
- ESCUDO queda fuera del flujo de trabajo. Conservar su rama histórica hasta comprobar dependencias externas y contar con capacidad de retirada segura. No fusionar ni reutilizar sus cambios de bloqueo.
- Rama de trabajo: `borrador-profesional`. Producción: `main`. No modificar directamente producción, Cloudflare, Apps Script ni respaldos de Claude sin autorización específica.
- Antes de cada reforma, verificar el HEAD de main, comparar con el borrador, preservar cambios nuevos y crear un respaldo independiente ChatGPT. No sobrescribir trabajo ajeno.
- El borrador debe conservar rutas, módulos, interfaz, motores, procesos y comportamiento comercial. Corregir primero lo esencial mediante cambios mínimos y auditables.
- Aislar datos, sesiones, pagos, correos, licencias y almacenamiento de pruebas mediante backend y recursos de prueba independientes. No efectuar operaciones de prueba contra el backend de producción. Una rama Git por sí sola NO aísla la base de datos. No publicar ni usar una vista previa operativa hasta verificar el aislamiento.
- Validar sintaxis, comparación de archivos, navegación móvil/escritorio, funciones afectadas, regresiones, y recorrido de compra, tarjetas, panel y licencias según alcance. Distinguir pruebas simuladas de pruebas reales.
- Entregar informe y vista previa verificable cuando exista un entorno seguro. Publicar en main solo tras aprobación expresa, con rollback y comprobación posterior.

## Siguiente ciclo: prioridad propuesta
1. Auditar la plataforma actual en lectura: catálogo, precios, carrito, pagos, panel y seguimiento de compras.
2. Verificar aislamiento del entorno de pruebas y la versión desplegada de Apps Script.
3. Revisar duplicados de precios sin borrar registros; comprobar la lógica de resolución y coherencia con lo cobrado.
4. Revisar tarjetas (crear, recuperar, entregar, QR, voz) y licencias; preservar todo lo operativo.
5. Implementar mejoras comerciales y nuevas funciones por fases, solo después de la estabilización.

Estado inicial: rama creada como copia del commit de producción; aún no certificada como entorno operativo de prueba ni desplegada manualmente. Los archivos de configuración heredados podrían apuntar a producción. No realizar pruebas de escritura hasta resolverlo.
