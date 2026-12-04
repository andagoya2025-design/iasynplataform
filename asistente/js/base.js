/* IASYN · Asistente Personal · BASE 1.0 (04/12/2026) — mismo formato que Aura: {id, p:[formas de preguntar], r:respuesta}
   Los id «cmd-…» son órdenes que resuelve la app (r vacío). s:'-' = cortesía (gracias, chao). {A} = nombre del asistente. */
window.ASIS_BASE = [
{id:'cmd-hoy', p:['que tengo hoy','que hay para hoy','mi agenda de hoy','pendientes de hoy','que me toca hoy','mi dia','como esta mi dia','que tengo que hacer hoy','que hago hoy','tengo algo hoy','dime mis pendientes','que pendientes tengo','agenda de hoy','que tengo para hoy'], r:''},
{id:'cmd-manana', p:['que tengo manana','que hay para manana','mi agenda de manana','que me toca manana','tengo algo manana','pendientes de manana','que tengo que hacer manana'], r:''},
{id:'cmd-semana', p:['que tengo esta semana','mi semana','agenda de la semana','que tengo en la semana','pendientes de la semana'], r:''},
{id:'cmd-recs', p:['mis recordatorios','todos mis recordatorios','lista de recordatorios','que me vas a recordar','que recordatorios tengo','ver recordatorios'], r:''},
{id:'cmd-notas', p:['mis notas','ver mis notas','que anote','lee mis notas','muestrame mis notas','que notas tengo','lista de notas','mis apuntes'], r:''},
{id:'cmd-hora', p:['que hora es','dime la hora','la hora','que horas son'], r:''},
{id:'cmd-fecha', p:['que dia es hoy','que fecha es hoy','a cuanto estamos','que fecha es'], r:''},
{id:'cmd-borrar-ultimo', p:['borra el ultimo','elimina el ultimo','quita el ultimo','me equivoque','deshacer','borra lo ultimo','cancela el ultimo'], r:''},
{id:'cmd-silencio', p:['callate','silencio','no hables','sin voz','apaga la voz','quitale la voz'], r:''},
{id:'cmd-voz', p:['habla','activa la voz','pon la voz','prende la voz','con voz'], r:''},
{id:'cmd-ayuda', p:['que puedes hacer','ayuda','como funcionas','que sabes hacer','como te uso','para que sirves','como funciona','instrucciones','que te puedo pedir'], r:''},
{id:'nombre', p:['como te llamas','cual es tu nombre','quien eres'], r:'Soy {A}, tu asistente personal. Te recuerdo tus cosas, anoto lo que me pidas y te digo lo que tienes cada día.'},
{id:'creador', p:['quien te hizo','quien te creo','de donde eres','que empresa te hizo'], r:'Me hizo IASYN, en Ecuador. Funciono sin inteligencia artificial pagada y tus datos son tuyos.'},
{id:'privacidad', p:['donde se guardan mis datos','mis datos estan seguros','quien ve mis notas','es privado','guardas mi informacion','privacidad','alguien mas ve esto'], r:'En la prueba, todo se guarda solo en este teléfono: nadie más lo ve. Si me compras, tus datos van a tu propio Google Drive, no al de IASYN. Puedes borrarlo todo desde el menú ⋮.'},
{id:'avisos', p:['me avisas si cierro la app','como me vas a avisar','suena una alarma','me llega una notificacion','y si cierro la pagina','me avisas aunque este cerrado'], r:'Mientras me tienes abierto te aviso con voz y vibración. Para que te avise aunque me cierres, toca «📅 Agregar a mi calendario» en cada recordatorio: tu calendario te avisará con alarma.'},
{id:'microfono', p:['no me escuchas','no me oyes','el microfono no funciona','como te hablo','no funciona el microfono','no me entiende el microfono'], r:'Toca 🎤 y habla después de que te diga «te escucho». Si no funciona, toca la cajita de escribir y usa el 🎙️ de tu teclado: funciona en todos los teléfonos.'},
{id:'instalar', p:['como te instalo','instalar','ponerte en mi pantalla','como te guardo en el celular','tenerte como app','descargar la app'], r:'En Android: menú ⋮ de Chrome › «Instalar app». En iPhone: en Safari toca Compartir › «Agregar a pantalla de inicio». Así me abres con un toque.'},
{id:'comprar', p:['cuanto cuestas','cuanto cuesta','quiero comprarte','precio','como te compro','cuanto vale','quiero quedarme contigo','comprar'], r:'Tengo tres niveles: Básico, Pro y Elite, con un solo pago. Toca «Quiero quedarme» en el menú ⋮ o escríbenos por WhatsApp y te ayudamos.'},
{id:'gracias', s:'-', p:['gracias','muchas gracias','mil gracias','ok gracias','chao','adios','hasta luego','nos vemos','listo gracias','perfecto gracias'], r:'¡Con gusto! Aquí estoy cuando me necesites.'}
];
window.ASIS_SINONIMOS = {recuerdame:'recordar', recordarme:'recordar', avisame:'recordar', apunta:'anota', apuntame:'anota', anotame:'anota', pendientes:'pendiente', agenda:'agenda', celular:'telefono'};
