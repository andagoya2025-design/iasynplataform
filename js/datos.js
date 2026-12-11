/* IASYN · catálogo base (los precios del panel tienen prioridad) */
window.IASYN_DATOS = {
 "version": "1.0.2",
 "sistemas": [
  {
   "id": "iasyn-medico",
   "nombre": "IASYN Médico",
   "unidad": "médico",
   "opciones": [
    {
     "id": "1",
     "nombre": "1 médico",
     "precio": 1000
    },
    {
     "id": "2",
     "nombre": "2 médicos",
     "precio": 1600
    },
    {
     "id": "3",
     "nombre": "3 médicos",
     "precio": 2000
    }
   ]
  },
  {
   "id": "aurosanax-erp",
   "nombre": "AUROSANAX ERP",
   "oculto": true,
   "unidad": "médico",
   "opciones": [
    {
     "id": "1",
     "nombre": "1 médico",
     "precio": 500
    },
    {
     "id": "2-3",
     "nombre": "2 a 3 médicos",
     "precio": 800
    },
    {
     "id": "4-10",
     "nombre": "4 a 10 médicos",
     "precio": 1500
    }
   ]
  },
  {
   "id": "mipedido",
   "nombre": "MiPedido",
   "unidad": "local",
   "opciones": [
    {
     "id": "1",
     "nombre": "1 local",
     "precio": 500
    },
    {
     "id": "2-3",
     "nombre": "2 a 3 locales",
     "precio": 800
    },
    {
     "id": "4-5",
     "nombre": "4 a 5 locales",
     "precio": 1200
    }
   ]
  },
  {
   "id": "toque-urbano",
   "nombre": "Boutique",
   "unidad": "tienda",
   "opciones": [
    {
     "id": "tienda",
     "nombre": "Tienda",
     "precio": 500
    },
    {
     "id": "ilimitada",
     "nombre": "Tienda ilimitada",
     "precio": 800
    }
   ]
  },
  {
   "id": "tarjeta-digital",
   "nombre": "Tarjeta digital",
   "unidad": "tarjeta",
   "unico": true,
   "opciones": [
    {
     "id": "basica",
     "nombre": "Básica",
     "precio": 15
    },
    {
     "id": "pro",
     "nombre": "Pro",
     "precio": 29
    },
    {
     "id": "elite",
     "nombre": "Premium Elite (1er año)",
     "precio": 59
    }
   ]
  },
  {
   "id": "tarjeta-servicio",
   "nombre": "Servicio de tarjeta",
   "unidad": "servicio",
   "unico": true,
   "oculto": true,
   "opciones": [
    {
     "id": "renovacion",
     "nombre": "Renovación Premium Elite (1 año)",
     "precio": 24
    },
    {
     "id": "extra",
     "nombre": "Extra: un cambio o QR para imprimir",
     "precio": 5
    }
   ]
  },
  {
   "id": "asistente-personal",
   "nombre": "Asistente Personal (Max)",
   "unidad": "asistente",
   "unico": true,
   "opciones": [
    {
     "id": "anual",
     "nombre": "Licencia 1 año (instalación incluida)",
     "precio": 49
    }
   ]
  },
  {
   "id": "agenda-de-citas",
   "nombre": "Agenda de citas",
   "unidad": "agenda",
   "opciones": [
    {
     "id": "agenda",
     "nombre": "Agenda de citas",
     "precio": 300
    }
   ]
  },
  {
   "id": "cotizacion",
   "nombre": "Página web",
   "oculto": true,
   "unico": true,
   "opciones": [
    {
     "id": "cot",
     "nombre": "Cotización",
     "precio": 0
    }
   ]
  }
 ],
 "servicios": [
  {
   "id": "paginas-web",
   "nombre": "Páginas web"
  },
  {
   "id": "marketing-digital",
   "nombre": "Conectividad digital"
  },
  {
   "id": "inteligencia-artificial",
   "nombre": "Inteligencia artificial"
  },
  {
   "id": "capacitacion",
   "nombre": "Implementación técnica"
  }
 ],
 "duracion": [
  {
   "id": "1a",
   "nombre": "1 año",
   "mult": 1,
   "nota": "Renuevas cada año"
  },
  {
   "id": "2a",
   "nombre": "2 años",
   "mult": 1.6,
   "nota": "Pagas 1,6 años y usas 2"
  },
  {
   "id": "3a",
   "nombre": "3 años",
   "mult": 2,
   "nota": "Pagas 2 años y usas 3"
  }
 ]
};
/* 1.9.0 · Pasos de cada producto después del pago (los mismos nombres que usa el script en FLUJOS).
   Textos para el comprador (título, detalle, voz), para el panel (botón) y para el WhatsApp. */
window.IASYN_PASOS = (function () {
  var TIPO = { "iasyn-medico": "clinica", "aurosanax-erp": "clinica", "mipedido": "mipedido", "agenda-de-citas": "agenda", "toque-urbano": "tienda", "pagina-clinica": "pagina", "pagina-odontologia": "pagina", "tarjeta-digital": "tarjeta" };
  var ORDEN = ["clinica", "mipedido", "agenda", "sistema", "tienda", "pagina", "tarjeta"];
  var FLUJOS = {
    clinica: ["Pago verificado", "Instalando", "Capacitación", "Entregado"], mipedido: ["Pago verificado", "Instalando", "Capacitación", "Entregado"],
    agenda: ["Pago verificado", "Configurando", "Capacitación", "Entregado"], sistema: ["Pago verificado", "Instalando", "Capacitación", "Entregado"],
    tienda: ["Pago verificado", "Armando tu tienda", "Revisión contigo", "Entregado"], pagina: ["Pago verificado", "Diseñando", "Revisión contigo", "Entregado"],
    tarjeta: ["Pago verificado", "Revisando tu diseño", "Entregado"]
  };
  var QUE = { clinica: "tu sistema", mipedido: "tu sistema", agenda: "tu agenda", sistema: "tu sistema", tienda: "tu tienda", pagina: "tu página", tarjeta: "tu tarjeta" };
  /* [ícono, título para el comprador, detalle, botón del panel, frase de WhatsApp] */
  function texto(tipo, paso) {
    var q = QUE[tipo] || "tu compra";
    var T = {
      "Pago verificado": ["✅", "¡Pago confirmado!", "En breve empezamos con " + q + ".", "", "Tu pago ya se confirmó en nuestra cuenta ✅"],
      "Instalando": ["🔧", "Estamos instalando " + q, tipo === "mipedido" ? "Cargamos tus locales, tu menú, cajeros y motorizados." : "Creamos tu hoja, tus usuarios y los datos de tu negocio.", "🔧 Empezar instalación", "Ya empezamos a instalar " + q + " 🔧. Te escribimos si necesitamos algún dato."],
      "Configurando": ["🔧", "Estamos configurando " + q, "Ponemos tus días, horas y servicios.", "🔧 Empezar configuración", "Ya empezamos a configurar " + q + " 🔧."],
      "Capacitación": ["🎓", "Inducción técnica al sistema", "Te orientamos en el uso del sistema. Coordinamos el día por WhatsApp.", "🎓 Pasar a inducción técnica", q.charAt(0).toUpperCase() + q.slice(1) + " ya está lista 🎓. Coordinemos el día de tu inducción técnica."],
      "Armando tu tienda": ["🎨", "Armando tu tienda", "Subimos tu catálogo, tus fotos y tus colores.", "🎨 Empezar a armar la tienda", "Ya empezamos a armar tu tienda 🎨."],
      "Diseñando": ["🎨", "Diseñando tu página", "Armamos tu página con tu marca, fotos y textos.", "🎨 Empezar diseño", "Ya empezamos a diseñar tu página 🎨."],
      "Revisión contigo": ["👀", "Revísala con nosotros", "Mírala y dinos si quieres cambiar algo antes de publicarla.", "👀 Enviar a revisión del cliente", q.charAt(0).toUpperCase() + q.slice(1) + " está lista para que la revises 👀. Dinos si quieres cambiar algo."],
      "Revisando tu diseño": ["✏️", "Revisando tu diseño", "Revisamos que todo esté bien antes de publicarla.", "✏️ Revisar diseño", "Estamos revisando tu diseño ✏️. En breve la publicamos."],
      "Entregado": ["🎉", tipo === "tarjeta" ? "¡Tu tarjeta está lista!" : tipo === "tienda" ? "¡Tu tienda está publicada!" : tipo === "pagina" ? "¡Tu página está publicada!" : "¡Tu sistema fue entregado!",
        tipo === "tarjeta" ? "Ya está en línea. Compártela con tus clientes." : tipo === "tienda" || tipo === "pagina" ? "Ya está en internet. Compártela con tus clientes." : "Ya está instalado y funcionando.",
        tipo === "tienda" ? "🌐 Marcar tienda publicada" : tipo === "pagina" ? "🌐 Marcar página publicada" : "✅ Marcar entregado",
        tipo === "tarjeta" ? "Tu tarjeta ya está en línea 🎉" : tipo === "tienda" || tipo === "pagina" ? q.charAt(0).toUpperCase() + q.slice(1) + " ya está publicada 🎉" : "Tu sistema ya está entregado y funcionando 🎉. Cualquier duda, escríbenos por aquí."]
    };
    var x = T[paso] || T["Instalando"];
    return { ico: x[0], titulo: x[1], detalle: x[2], boton: x[3], wa: x[4] };
  }
  function tipoDe(items) {
    var L = (items || []).map(function (i) { return TIPO[i.sistema_id] || (i.sistema_id === "tarjeta-digital" || /tarjeta/i.test(i.sistema || "") ? "tarjeta" : "sistema"); });
    for (var k = 0; k < ORDEN.length; k++) if (L.indexOf(ORDEN[k]) >= 0) return ORDEN[k];
    return "sistema";
  }
  function real(tipo, avance) { var F = FLUJOS[tipo] || FLUJOS.sistema, a = avance || "Pago verificado"; return a === "En preparación" ? F[1] : (F.indexOf(a) >= 0 ? a : F[1]); }
  return { FLUJOS: FLUJOS, texto: texto, tipoDe: tipoDe, real: real, flujo: function (t) { return FLUJOS[t] || FLUJOS.sistema; } };
})();
