/* DOM-WEB-01 · solo cotización de páginas web, sin carrito ni operaciones de escritura. */
(function(){
"use strict";
var root=document.getElementById("dominio-web");if(!root)return;
var $=function(id){return root.querySelector("#"+id);};
var servicios={
 iasyn:{precio:0,concepto:"Subdominio IASYN",renovacion:"Sin costo adicional por dominio independiente; condiciones de alojamiento según cotización.",placeholder:"minegocio.iasyndigital.fyi"},
 propio:{precio:50,concepto:"Configuración de dominio · pago único",renovacion:"El cliente conserva el dominio y gestiona su renovación con el registrador.",placeholder:"minegocio.com"},
 com:{precio:75,concepto:"Dominio .com · primer año",renovacion:"Renovación del dominio: $75/año de referencia, independiente del diseño web.",placeholder:"minegocio.com"},
 ec:{precio:100,concepto:"Dominio .ec · primer año",renovacion:"Renovación del dominio: $100/año de referencia, independiente del diseño web.",placeholder:"minegocio.ec"}
};
function calcular(id){var d=servicios[id];return {extra:d.precio,total:300+d.precio,concepto:d.concepto,renovacion:d.renovacion,placeholder:d.placeholder};}
function seleccionado(){return root.querySelector('input[name="dw-dominio"]:checked').value;}
function pintar(){var d=calcular(seleccionado());$("dw-concepto").textContent=d.concepto;$("dw-costo").textContent=d.extra?"$"+d.extra:"Incluido";$("dw-total").textContent="$"+d.total;$("dw-renovacion").textContent=d.renovacion;$("dw-nombre").placeholder=d.placeholder;$("dw-estado").textContent="";}
root.querySelectorAll('input[name="dw-dominio"]').forEach(function(el){el.addEventListener("change",pintar);});
$("dw-cotizar").addEventListener("click",function(e){
 e.preventDefault();
 if(root.dataset.preview==="si"){$("dw-estado").textContent="Vista de prueba: no envía mensajes ni registra pedidos.";return;}
 var d=calcular(seleccionado()), nombre=$("dw-nombre").value.trim();
 if(nombre && !/^[a-zA-Z0-9.-]+$/.test(nombre)){$("dw-estado").textContent="Escribe solo el nombre del dominio, sin https:// ni rutas."; $("dw-nombre").focus();return;}
 var mensaje="Hola IASYN, quiero cotizar una página web. Modalidad: "+d.concepto+". Dominio deseado: "+(nombre||"Por definir")+". Inversión estimada desde $"+d.total+". Por favor confirmar disponibilidad, precio final y condiciones.";
 if(window.IASYN && typeof window.IASYN.linkWa==="function"){window.location.href=window.IASYN.linkWa(mensaje);}else{$("dw-estado").textContent="No se pudo cargar el contacto. Usa la sección de contacto de IASYN.";}
});
pintar();
})();