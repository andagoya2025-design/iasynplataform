/* IASYN · Asistente de ventas · BASE DE RESPUESTAS 1.0 (04/12/2026) · BORRADOR
   Mismo formato que Aura: {id, p:[formas de preguntar], r:respuesta}. Las respuestas salen de las páginas de IASYN
   (Preguntas frecuentes, descripción de cada producto). Los precios NO van aquí: se leen de la hoja (catálogo público).
   r vacío = la arma el asistente con datos vivos (precios, formas de pago configuradas). s:'-' = cortesía.
   Sin dirección física, sin temas médicos. */
window.ASIS_VENTAS_BASE = [
/* ---------- productos (r vacío: descripción + precio desde la hoja) ---------- */
{id:'p-iasyn-medico', p:['iasyn medico','sistema medico','sistema para consultorio','tengo un consultorio','soy medico','soy doctor','soy doctora','historias clinicas','historia clinica','recetas','firma electronica','sistema para especialista','consultorio medico','para mi consultorio','software medico','expediente clinico'], r:''},
{id:'p-iasyn-medico', p:['aurosanax','erp','sistema para clinica','tengo una clinica','centro medico','varios medicos','varios doctores','varios especialistas','clinica con especialidades','erp medico','sistema para hospital','policlinico'], r:''}, /* 06/12: un solo ERP médico = IASYN Médico */
{id:'p-odontologia', p:['odontologia','odontologo','odontologa','dentista','consultorio dental','consultorio odontologico','clinica dental','soy dentista','soy odontologo','sistema dental','sistema para dentista','ortodoncia','muelas','dientes'], r:''},
{id:'p-asistente-personal', p:['max','asistente personal','asistente con voz','agenda personal','que me recuerde','recordatorios','recordar mis citas','organizar mi dia','mis pendientes','asistente para mi','secretaria virtual','anotar mis gastos'], r:''},
{id:'p-mipedido', p:['mipedido','mi pedido','restaurante','comida rapida','pedidos a domicilio','delivery','motorizados','tengo un restaurante','pizzeria','cafeteria','asadero','pedidos por el celular','sistema de pedidos','reparto','domicilios'], r:''},
{id:'p-toque-urbano', p:['boutique','toque urbano','tienda virtual','tienda en linea','catalogo','boutique','tienda de ropa','vendo ropa','calzado','zapatos','accesorios','vendo productos','tengo una tienda','catalogo de productos','tienda online','vender por internet'], r:''},
{id:'p-tarjeta-digital', p:['tarjeta digital','tarjeta de presentacion','tarjeta virtual','tarjeta','carta de presentacion','mi tarjeta','tarjeta para whatsapp','tarjeta de negocio','tarjeta elite','tarjeta pro','tarjeta basica'], r:''},
{id:'p-agenda-de-citas', p:['agenda de citas','citas en linea','agendar citas','pagina de citas','reservas','turnos en linea','que mis pacientes agenden','calendario de citas','sistema de citas','reservar turno'], r:''},
{id:'p-paginas-web', p:['pagina web','sitio web','web para mi negocio','quiero una pagina','diseno web','pagina de internet','landing','pagina para mi empresa'], r:''},
{id:'p-asistentes-web', p:['asistente para mi pagina','asistente para mi web','chatbot','bot','asistente virtual','un asistente como tu','quiero un asistente','asistente que agende citas','asistente que responda a mis clientes','robot para mi pagina','asistente inteligente','atencion automatica','que atienda por mi'], r:''},
{id:'servicios', p:['marketing','marketing digital','publicidad','redes sociales','manejo de redes','inteligencia artificial','automatizar','capacitacion','cursos','servicios','que servicios tienen','que mas hacen'], r:''},
/* ---------- comprar ---------- */
{id:'precios', p:['precios','cuanto cuesta','cuanto vale','cuanto cobran','lista de precios','que precio tiene','costos','valor','tarifas','cuanto sale','es caro','precio'], r:''},
{id:'elegir', p:['ayudame a elegir','cual me conviene','que me recomiendas','no se cual elegir','cual es mejor para mi','que sistema necesito','recomiendame','asesoria','que me sirve'], r:''},
{id:'pago', p:['como pago','formas de pago','metodos de pago','aceptan tarjeta','tarjeta de credito','transferencia','payphone','deuna','paypal','pago en efectivo','puedo pagar','como se paga','deposito'], r:''},
{id:'mitad', p:['50 por ciento','mitad ahora','pagar la mitad','pago en partes','pagar por partes','abono','anticipo','cuotas','pagar a plazos','pago dividido','saldo'], r:''},
{id:'carrito', p:['quitar del carrito','sacar del carrito','eliminar del carrito','borrar del carrito','me equivoque en el carrito','quitar un producto','quitar algo','sacar un producto','cambiar mi pedido','agregue sin querer'], r:'Para quitar algo del carrito toca «🗑 Quitar» en la barra del carrito o en la página de compra. En cada producto el botón dice «✓ En el carrito · Quitar»: si lo tocas, sale del carrito.'},
{id:'revision', p:['revisar mi pagina','revisar mi tienda','quiero cambios','pedir cambios','publicala','todo bien publicala','aprobar','cuando puedo revisar','como reviso','revision contigo'], r:'Cuando tu tienda o tu página está lista, te avisamos por WhatsApp y en «Mis compras» aparecen dos botones: «✅ Todo bien, publícala» o «✏️ Quiero cambios» (ahí nos cuentas qué cambiar). Cuando aprobaste y pagaste el saldo, te la entregamos.'},
{id:'comprar', p:['como compro','como comprar','quiero comprar','como hago el pedido','pasos para comprar','como lo adquiero','lo quiero','donde compro','me interesa'], r:'Es fácil: 1) elige el producto y toca «Comprar», 2) escribe tus datos, 3) paga y sube la foto del comprobante. Te avisamos por WhatsApp cada paso, y lo sigues en «Mis compras».'},
{id:'comprobante', p:['comprobante','subir la foto','foto del pago','ya pague','ya transferi','envie el pago','como envio el comprobante','captura del pago'], r:'Al terminar la compra subes la foto del comprobante (o la envías por WhatsApp). Nosotros la revisamos y te avisamos cuando el pago queda verificado.'},
{id:'mensualidad', p:['pago mensualidad','hay mensualidad','cobran mensual','pago mensual','cuota mensual','suscripcion','pagos mensuales'], r:'No hay mensualidad. Pagas una licencia única por 1, 2 o 3 años, según lo que elijas. Tu licencia empieza el día que te entregamos tu sistema.'},
{id:'licencia', p:['licencia','cuanto dura la licencia','por cuanto tiempo','1 ano','3 anos','sin vencimiento','duracion','vence','renovar','renovacion','que pasa si no renuevo'], r:''},
{id:'codigo', p:['me entregan el codigo','codigo fuente','el codigo es mio','me dan el programa','soy dueno del sistema'], r:'Vendemos la licencia de uso del sistema; el código y su estructura son propiedad de IASYN. Tus datos sí son tuyos.'},
{id:'datos', p:['donde quedan mis datos','mis datos','seguridad de los datos','quien ve mi informacion','base de datos','google drive','respaldo'], r:'En los sistemas compatibles, la información operativa se gestiona en una cuenta de Google administrada por el cliente. IASYN trata datos comerciales y de soporte conforme a su política de privacidad.'},
{id:'instalacion', p:['cuanto tarda','cuanto demora','en cuanto tiempo','tiempo de instalacion','cuando me entregan','cuando lo tengo','instalacion','cuanto se demora la instalacion','entrega'], r:''},
{id:'capacitacion', p:['incluye capacitacion','me ensenan a usarlo','me capacitan','entrenamiento','como aprendo a usarlo'], r:'Las licencias correspondientes incluyen 2 horas de inducción técnica para ti y tu equipo. No son cursos académicos ni certificaciones.'},
{id:'celular', p:['funciona en el celular','funciona en iphone','funciona en android','sirve en el telefono','en la computadora','se instala como app','es una app','aplicacion','tablet'], r:'Sí. Funciona en iPhone, Android y computadora, y se instala como una app.'},
{id:'mis-compras', p:['mis compras','seguimiento','como va mi pedido','estado de mi compra','ver mi compra','mi codigo de compra','donde veo mi compra','rastrear'], r:'En «Mis compras» ves cómo va tu compra paso a paso. Si cambiaste de teléfono, la recuperas con tu celular y el código de compra.'},
{id:'instalar-app', p:['instalar la app','descargar la app','app de iasyn','como instalo','agregar a pantalla de inicio','bajar la aplicacion'], r:'Puedes instalar IASYN como app en tu teléfono o computadora. Toca «Cómo instalar» y te explico paso a paso.'},
{id:'ver-funcionando', p:['demo','prueba','probar','puedo probarlo','como se ve','ver funcionando','muestra','ejemplo','video','pantallazos','como funciona'], r:''},
/* ---------- sobre IASYN ---------- */
{id:'quien', p:['quien eres','como te llamas','eres un robot','eres una persona','que eres','con quien hablo'], r:'Soy el asistente de IASYN 🤖. Te explico nuestros sistemas y te ayudo a elegir. No guardo tus datos.'},
{id:'humano', p:['hablar con una persona','asesor','un humano','llamar','numero de telefono','whatsapp','contacto','atencion al cliente','quiero hablar con alguien'], r:''},
{id:'ubicacion', p:['donde estan','direccion','ubicacion','oficina','local','donde quedan','como llego','en que ciudad'], r:'Atendemos en línea en todo Ecuador: instalamos, orientamos sobre el uso del sistema y damos soporte a distancia. Escríbenos por WhatsApp y te atendemos.'},
{id:'hola', s:'-', p:['hola','buenas','buenos dias','buenas tardes','buenas noches','que tal'], r:''},
{id:'gracias', s:'-', p:['gracias','muchas gracias','mil gracias','excelente','perfecto','ok gracias','listo gracias'], r:'¡Con gusto! 😊 Si tienes otra pregunta, aquí estoy.'},
{id:'adios', s:'-', p:['adios','chao','hasta luego','nos vemos','eso es todo','nada mas'], r:'¡Hasta pronto! Cuando quieras, tócame y seguimos. 👋'}
];
window.ASIS_VENTAS_SIN = {
  costo:'cuesta', valen:'cuesta', vale:'cuesta', cobran:'cuesta', precios:'precio', tarifa:'precio', cuanto:'cuanto',
  doctor:'medico', doctora:'medico', medica:'medico', galeno:'medico', especialista:'medico',
  clinicas:'clinica', hospital:'clinica', policlinico:'clinica',
  restaurant:'restaurante', restaurantes:'restaurante', comida:'restaurante', pizzeria:'restaurante', asadero:'restaurante', picanteria:'restaurante', cafeteria:'restaurante',
  boutique:'tienda', almacen:'tienda', negocio:'negocio', ropa:'tienda', zapatos:'calzado',
  web:'pagina', sitio:'pagina', website:'pagina',
  celu:'celular', cel:'celular', movil:'celular', telefono:'celular', iphone:'celular', android:'celular',
  app:'aplicacion', aplicacion:'aplicacion',
  wasap:'whatsapp', guasap:'whatsapp', whats:'whatsapp', wsp:'whatsapp',
  transferir:'transferencia', deposito:'transferencia'
};
