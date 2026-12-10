/* ESCUDO: solo entorno de pruebas. No fusionar a producción. */
(function(){
"use strict";
var allowed=new Set(["index.html","sistemas.html","iasyn-medico.html","odontologia.html","mipedido.html","toque-urbano.html","agenda-de-citas.html","preguntas.html","comprar.html","precios.html","servicios.html","terminos.html","privacidad.html"]);
function aviso(t){var a=document.getElementById("escudo-aviso");if(a){a.textContent=t;a.focus();}}
document.addEventListener("DOMContentLoaded",function(){
var b=document.createElement("div");b.id="escudo-aviso";b.setAttribute("role","status");b.tabIndex=-1;b.style.cssText="padding:10px 14px;background:#e6c775;color:#191309;text-align:center;font:600 14px/1.4 system-ui;position:relative;z-index:1001";b.textContent="ESCUDO · Entorno de pruebas · No utilices datos reales ni realices pagos";document.body.prepend(b);
}, {once:true});
function permitido(h){try{var u=new URL(h,location.href);if(u.origin!==location.origin)return false;var p=u.pathname.split("/").filter(Boolean).pop()||"index.html";if(!p.includes("."))p+=".html";return allowed.has(p);}catch(e){return false;}}
window.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(a&&!permitido(a.href)){e.preventDefault();e.stopImmediatePropagation();aviso("ESCUDO: enlace externo o módulo fuera de esta prueba. No se abrirá producción.");}},true);
window.addEventListener("submit",function(e){e.preventDefault();e.stopImmediatePropagation();aviso("ESCUDO: envío bloqueado. No se ha enviado información ni registrado una compra.");},true);
window.open=function(){aviso("ESCUDO: las ventanas externas están deshabilitadas.");return null;};
})();