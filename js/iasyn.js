/* IASYN · funciones comunes · v1.1.0 */
(function () {
  "use strict";
  var CFG = window.IASYN_CONFIG || {};
  var D = window.IASYN_DATOS || { sistemas: [], duracion: [] };
  var CLAVE = "iasyn_publico_v2";
  var I = (window.IASYN = { config: {}, contenido: {}, precios: null, listo: null });

  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function leer(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }

  I.conectado = function () { return /^https:\/\/script\.google(usercontent)?\.com\//.test(CFG.URL_SCRIPT || ""); };
  I.api = function (accion, datos, metodo) {
    if (!I.conectado()) return Promise.reject(new Error("sin_conexion_script"));
    if (metodo === "GET") {
      var q = new URLSearchParams(Object.assign({ accion: accion }, datos || {}));
      return fetch(CFG.URL_SCRIPT + "?" + q.toString()).then(function (r) { return r.json(); });
    }
    return fetch(CFG.URL_SCRIPT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ accion: accion }, datos || {})) }).then(function (r) { return r.json(); });
  };
  I.aviso = function (msg, tipo) {
    var a = document.getElementById("aviso"); if (!a) return;
    a.textContent = msg; a.className = "aviso ver" + (tipo === "error" ? " error" : "");
    clearTimeout(I._t); I._t = setTimeout(function () { a.className = "aviso"; }, 3800);
  };
  I.dinero = function (n) { return "$" + Number(n || 0).toLocaleString("es-EC", { maximumFractionDigits: 2 }); };
  I.soloNumeros = function (t) { return String(t || "").replace(/\D/g, ""); };
  I.linkWa = function (texto, numero) {
    var n = I.soloNumeros(numero || I.config.whatsapp || CFG.WHATSAPP);
    if (!n) return "contacto.html";
    if (n.charAt(0) === "0") n = "593" + n.slice(1);
    return "https://wa.me/" + n + "?text=" + encodeURIComponent(texto || "Hola IASYN");
  };
  I.precio = function (sid, oid) {
    if (I.precios && I.precios[sid + "|" + oid] != null) return Number(I.precios[sid + "|" + oid]);
    var s = D.sistemas.filter(function (x) { return x.id === sid; })[0];
    var o = s && s.opciones.filter(function (x) { return x.id === oid; })[0];
    return o ? o.precio : 0;
  };
  I.mult = function (did) {
    var m = I.config["mult_" + did]; if (m) return Number(m);
    var d = D.duracion.filter(function (x) { return x.id === did; })[0]; return d ? d.mult : 1;
  };

  function aplicar() {
    var c = I.config;
    // WhatsApp
    document.querySelectorAll("[data-wa]").forEach(function (el) {
      el.href = I.linkWa(el.getAttribute("data-wa")); if (/^https/.test(el.href)) { el.target = "_blank"; el.rel = "noopener"; }
    });
    var wf = document.getElementById("waFlotante");
    if (wf && c.whatsapp) { wf.href = I.linkWa("Hola IASYN, quiero información."); wf.classList.remove("oculto"); }
    // Textos editables desde el panel
    document.querySelectorAll("[data-k]").forEach(function (el) {
      var v = I.contenido[el.getAttribute("data-k")]; if (v) el.textContent = v;
    });
    // Precios
    document.querySelectorAll("[data-precio],[data-precio3],[data-preciosv]").forEach(function (el) {
      var k = el.getAttribute("data-precio") || el.getAttribute("data-precio3") || el.getAttribute("data-preciosv");
      var p = k.split("|"), base = I.precio(p[0], p[1]);
      var m = el.hasAttribute("data-precio3") ? I.mult("3a") : el.hasAttribute("data-preciosv") ? I.mult("sv") : 1;
      el.textContent = I.dinero(base * m);
    });
    document.querySelectorAll("[data-desde]").forEach(function (el) {
      var s = D.sistemas.filter(function (x) { return x.id === el.getAttribute("data-desde"); })[0]; if (!s) return;
      var min = Math.min.apply(null, s.opciones.map(function (o) { return I.precio(s.id, o.id); }));
      el.firstChild.textContent = "Desde " + I.dinero(min) + " ";
    });
    // Enlaces "Míralo funcionando"
    document.querySelectorAll("[data-ejemplo]").forEach(function (el) {
      var u = c["ejemplo_" + el.getAttribute("data-ejemplo")]; if (u) { el.href = u; el.classList.remove("oculto"); }
    });
    // Redes
    document.querySelectorAll("[data-red]").forEach(function (el) {
      var u = c[el.getAttribute("data-red")]; if (u) { el.href = u; el.target = "_blank"; el.rel = "noopener"; el.classList.remove("oculto"); }
    });
    // Contacto
    var tw = document.getElementById("txtWhatsapp"); if (tw && c.whatsapp) tw.textContent = c.whatsapp;
    var lc = document.getElementById("lnkCorreo"), tc = document.getElementById("txtCorreo");
    if (lc && c.correo) { lc.href = "mailto:" + c.correo; tc.textContent = c.correo; }
    var vn = document.getElementById("videoNosotros");
    if (vn && c.video_nosotros && /^https:\/\/(www\.)?(youtube\.com|youtu\.be|drive\.google\.com)\//.test(c.video_nosotros)) {
      var u = c.video_nosotros.replace("watch?v=", "embed/").replace("youtu.be/", "youtube.com/embed/").replace(/\/view.*$/, "/preview");
      vn.innerHTML = '<iframe src="' + u + '" style="width:100%;aspect-ratio:16/9;border:0" allowfullscreen loading="lazy" title="Video IASYN"></iframe>';
      vn.classList.remove("oculto");
    }
    document.dispatchEvent(new Event("iasyn:listo"));
  }
  function cargar(datos) {
    I.config = datos.config || {}; I.contenido = datos.contenido || {}; I.precios = datos.precios || null; aplicar();
  }
  /* Rápido: usa al instante lo último guardado y actualiza por detrás (máx. cada 2 minutos) */
  I.listo = new Promise(function (res) {
    var cache = leer(CLAVE);
    if (cache && cache.d) { cargar(cache.d); res(); }
    if (!I.conectado()) { if (!cache) aplicar(); return res(); }
    if (cache && cache.t > Date.now() - 120000) return;
    I.api("publico", {}, "GET").then(function (r) {
      if (r && r.ok) {
        var nuevo = JSON.stringify(r.datos) !== JSON.stringify(cache && cache.d);
        guardar(CLAVE, { t: Date.now(), d: r.datos });
        if (nuevo || !cache) cargar(r.datos);
      } else if (!cache) aplicar();
      res();
    }).catch(function () { if (!cache) aplicar(); res(); });
  });

  // Menú celular y año
  var bm = document.getElementById("btnMenu"), m = document.getElementById("menu");
  if (bm && m) bm.addEventListener("click", function () { m.classList.toggle("abierto"); bm.textContent = m.classList.contains("abierto") ? "✕" : "☰"; });
  var an = document.getElementById("anio"); if (an) an.textContent = new Date().getFullYear();
})();
