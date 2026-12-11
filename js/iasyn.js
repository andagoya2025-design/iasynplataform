/* IASYN · funciones comunes · v1.9.0 (carrito, Mis compras, instalar app) */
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
  /* 1.8.0: una opción se puede comprar solo si está activa en la hoja Precios (mientras no cargan los precios, todas) */
  I.disponible = function (sid, oid) { if (sid === "cotizacion") return true; /* 1.10.11: el precio de una cotización lo fija el dueño en la hoja Cotizaciones */ return !I.precios || I.precios[sid + "|" + oid] != null; };
  /* 1.8.0: cuadro propio para preguntar (no el confirm() del navegador, que falla dentro de Facebook/WhatsApp) */
  I.confirmar = function (msg, si, no) {
    return new Promise(function (res) {
      var v = document.createElement("div"); v.className = "ia-pvelo"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true");
      v.innerHTML = '<div class="ia-preg"><p></p><div class="ia-preg-btn"><button type="button" class="btn btn-gris" data-r="0"></button><button type="button" class="btn btn-oro" data-r="1"></button></div></div>';
      v.querySelector("p").textContent = msg; v.querySelector('[data-r="1"]').textContent = si || "Sí"; v.querySelector('[data-r="0"]').textContent = no || "No";
      var fin = function (r) { v.remove(); document.removeEventListener("keydown", tecla); res(r); };
      var tecla = function (e) { if (e.key === "Escape") fin(false); };
      v.addEventListener("click", function (e) { var b = e.target.closest("[data-r]"); if (b) fin(b.dataset.r === "1"); else if (e.target === v) fin(false); });
      document.addEventListener("keydown", tecla); document.body.appendChild(v); v.querySelector('[data-r="1"]').focus();
    });
  };
  I.mult = function (did) {
    /* 1.10.12: «1,6» o «1.6»; si la hoja lo guardó como fecha o texto raro, se usa el valor de fábrica (antes salía $0) */
    var m = Number(String(I.config["mult_" + did] == null ? "" : I.config["mult_" + did]).trim().replace(",", ".")); if (isFinite(m) && m > 0 && m < 20) return m;
    var d = D.duracion.filter(function (x) { return x.id === did; })[0]; return d ? d.mult : 1;
  };

  /* 1.9.9 · Venta configurable desde el panel (Configuración › 🛒 Cómo vendo): duraciones y 50/50 se encienden o apagan */
  I.vende = function (did) { if (did === "sv") return false; /* 1.10.11: «Para siempre» ya no se vende */ return did === "1a" || String(I.config["venta_" + did] || "").toLowerCase() !== "no"; };
  I.durs = function () { return D.duracion.filter(function (d) { return I.vende(d.id); }); };
  I.pago50 = function () { return String(I.config.venta_50 || "").toLowerCase() !== "no"; };

  function aplicar() {
    var c = I.config;
    document.documentElement.classList.toggle("sin-2a", !I.vende("2a"));
    document.documentElement.classList.toggle("sin-3a", !I.vende("3a"));
    document.documentElement.classList.toggle("sin-sv", !I.vende("sv"));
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
    document.querySelectorAll("[data-precio],[data-precio2],[data-precio3],[data-preciosv]").forEach(function (el) {
      var k = el.getAttribute("data-precio") || el.getAttribute("data-precio2") || el.getAttribute("data-precio3") || el.getAttribute("data-preciosv");
      var p = k.split("|"), base = I.precio(p[0], p[1]);
      var m = el.hasAttribute("data-precio2") ? I.mult("2a") : el.hasAttribute("data-precio3") ? I.mult("3a") : el.hasAttribute("data-preciosv") ? I.mult("sv") : 1;
      /* 1.8.0 (66): si esa opción no está en la hoja Precios, no se muestra un precio que no se puede comprar */
      el.textContent = I.disponible(p[0], p[1]) ? I.dinero(base * m) : (el.hasAttribute("data-precio") ? "Consultar" : "—");
      el.classList.toggle("sin-precio", !I.disponible(p[0], p[1]));
    });
    document.querySelectorAll("[data-desde]").forEach(function (el) {
      var s = D.sistemas.filter(function (x) { return x.id === el.getAttribute("data-desde"); })[0]; if (!s) return;
      var L = s.opciones.filter(function (o) { return I.disponible(s.id, o.id); });
      if (!L.length) { el.firstChild.textContent = "Consultar precio "; return; }
      var min = Math.min.apply(null, L.map(function (o) { return I.precio(s.id, o.id); }));
      el.firstChild.textContent = "Desde " + I.dinero(min) + " ";
    });
    /* 1.8.0 (66): botón «Comprar» de una opción que no está en la hoja → «Consultar por WhatsApp» (vuelve solo si la activas en el panel) */
    document.querySelectorAll('a[href^="comprar.html?s="],a[data-compra]').forEach(function (a) {
      var h = a.getAttribute("data-compra") || a.getAttribute("href"), u = new URLSearchParams(h.split("?")[1] || ""), s = sist(u.get("s")), o = s && opc(s, u.get("o"));
      if (!s || !o || s.id === "tarjeta-digital") return;
      var bt = a.classList.contains("btn") || a.classList.contains("mas") ? a : a.querySelector(".btn");
      if (!I.disponible(s.id, o.id)) {
        if (!a.hasAttribute("data-compra")) { a.setAttribute("data-compra", h); if (bt) bt.setAttribute("data-txt", bt.textContent); }
        a.href = I.linkWa("Hola IASYN 👋 Quiero información de " + s.nombre + " · " + o.nombre + "."); a.target = "_blank"; a.rel = "noopener"; a.classList.add("consultar");
        if (bt) bt.textContent = bt === a && a.classList.contains("mas") ? "Consultar" : "Consultar por WhatsApp";
      } else if (a.hasAttribute("data-compra")) {
        a.href = h; a.removeAttribute("target"); a.removeAttribute("data-compra"); a.classList.remove("consultar"); a.removeAttribute("data-carro");
        if (bt && bt.getAttribute("data-txt")) bt.textContent = bt.getAttribute("data-txt");
      }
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
    I.config = datos.config || {}; I.contenido = datos.contenido || {}; I.precios = datos.precios || null;
    /* 1.7.0 · si la hoja convirtió «2-3» en fecha (2026-03-02), se lee como «2-3» */
    if (I.precios) Object.keys(I.precios).forEach(function (k) { var m = k.match(/^(.+)\|\d{4}-(\d{2})-(\d{2})$/); if (m) { var n = m[1] + "|" + Number(m[3]) + "-" + Number(m[2]); if (I.precios[n] == null) I.precios[n] = I.precios[k]; delete I.precios[k]; } }); aplicar();
  }
  /* Rápido: usa al instante lo último guardado y actualiza por detrás (1.9.6: máx. cada 30 segundos) */
  I.listo = new Promise(function (res) {
    var cache = leer(CLAVE);
    if (cache && cache.d) { cargar(cache.d); res(); }
    if (!I.conectado()) { if (!cache) aplicar(); return res(); }
    if (cache && cache.t > Date.now() - 30000) return;
    I.api("publico", {}, "GET").then(function (r) {
      if (r && r.ok) {
        var nuevo = JSON.stringify(r.datos) !== JSON.stringify(cache && cache.d);
        guardar(CLAVE, { t: Date.now(), d: r.datos });
        if (nuevo || !cache) cargar(r.datos);
      } else if (!cache) aplicar();
      res();
    }).catch(function () { if (!cache) aplicar(); res(); });
  });

  /* ============ 1.5.0 · Carrito (como MiPedido) ============ */
  var CARRO = "iasyn_carrito";
  function sist(id) { return D.sistemas.filter(function (x) { return x.id === id; })[0]; }
  function opc(s, id) { return s && s.opciones.filter(function (x) { return x.id === id; })[0]; }
  I.carrito = {
    leer: function () { var l = leer(CARRO); return Array.isArray(l) ? l.filter(function (x) { return x && sist(x.s) && opc(sist(x.s), x.o); }) : []; },
    guardar: function (l) { guardar(CARRO, l.slice(0, 10)); pintarCarro(); document.dispatchEvent(new Event("iasyn:carrito")); },
    /* x = { s, o, d, n, t, wa } · misma línea = suma cantidad (la tarjeta va siempre sola, 1 por diseño) */
    agregar: function (x) {
      var s = sist(x.s); if (!s || !opc(s, x.o)) return false;
      var l = I.carrito.leer(), d = s.unico ? "1a" : (x.d || "1a");
      var igual = l.filter(function (y) { return y.s === x.s && y.o === x.o && y.d === d && (y.t || "") === (x.t || "") && !y.t; })[0];
      if (s.unico && x.t) l = l.filter(function (y) { return y.t !== x.t; });
      if (igual && !s.unico) igual.n = 1; /* 1.9.9: un sistema por línea (si ya está, no se duplica) */
      else { if (l.length >= 10) { I.aviso("Tu carrito ya tiene 10 productos. Termina esta compra primero.", "error"); return false; } l.push({ s: x.s, o: x.o, d: d, n: 1, t: x.t || "", wa: !!x.wa }); }
      I.carrito.guardar(l); return true;
    },
    /* 1.10.11 · Página web cotizada: una sola línea; el precio se lee de «Mi cotización» y el script lo vuelve a leer de la hoja al comprar */
    agregarCot: function (c) {
      var l = I.carrito.leer().filter(function (y) { return y.s !== "cotizacion"; });
      l.push({ s: "cotizacion", o: "cot", d: "1a", n: 1, t: "", cot: c.cot, k: c.k, p: Number(c.p) || 0, nom: c.nom || "Cotización" });
      I.carrito.guardar(l); return true;
    },
    cuenta: function () { return I.carrito.leer().reduce(function (a, x) { return a + (x.n || 1); }, 0); },
    linea: function (x) { var s = sist(x.s), o = opc(s, x.o); if (x.cot) { var pc = Number(x.p) || 0; return { sistema: s.nombre, opcion: x.nom || o.nombre, unico: true, unitario: pc, subtotal: pc }; } return { sistema: s.nombre, opcion: o.nombre, unico: !!s.unico, unitario: I.precio(x.s, x.o) * (s.unico ? 1 : I.mult(x.d)), subtotal: I.precio(x.s, x.o) * (s.unico ? 1 : I.mult(x.d)) * (x.n || 1) }; },
    total: function () { return I.carrito.leer().reduce(function (a, x) { return a + I.carrito.linea(x).subtotal; }, 0); },
    disponible: function (x) { return I.disponible(x.s, x.o); },
    vaciar: function () { I.carrito.guardar([]); }
  };
  function enCheckout() { return /comprar\.html$|comprar$/.test(location.pathname); }
  function pintarCarro() {
    var n = I.carrito.cuenta(), cab = document.querySelector(".cabecera .contenedor");
    if (cab && !document.getElementById("btnCarro")) {
      var a = document.createElement("a"); a.id = "btnCarro"; a.className = "carro-btn"; a.href = "comprar.html"; a.setAttribute("aria-label", "Ver mi carrito");
      a.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h3l3 13h11l3-9H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg><span id="numCarro"></span>';
      var bm = document.getElementById("btnMenu"); cab.insertBefore(a, bm || null);
    }
    var nc = document.getElementById("numCarro"); if (nc) { nc.textContent = n; nc.classList.toggle("oculto", !n); }
    var barra = document.getElementById("barraCarro");
    if (!enCheckout() && n) {
      /* 1.10.12 · la barra ahora tiene «🗑 Quitar» (pregunta antes de vaciar el carrito) */
      if (barra && barra.tagName !== "DIV") { barra.remove(); barra = null; }
      if (!barra) {
        barra = document.createElement("div"); barra.id = "barraCarro"; barra.className = "barra-carro"; document.body.appendChild(barra);
        barra.addEventListener("click", function (e) {
          if (!e.target.closest(".bc-x")) return;
          I.confirmar("¿Quitar todo de tu carrito?", "Sí, quitar", "No").then(function (ok) { if (ok) { I.carrito.vaciar(); I.aviso("✓ Carrito vacío", ""); } });
        });
      }
      barra.innerHTML = '<a class="bc-link" href="comprar.html"><span class="bc-n">' + n + '</span><span>' + (n === 1 ? "1 producto" : n + " productos") + '</span><b>' + I.dinero(I.carrito.total()) + ' · Ver carrito →</b></a><button type="button" class="bc-x" aria-label="Quitar todo del carrito" title="Quitar todo del carrito">🗑 Quitar</button>';
    } else if (barra) barra.remove();
  }
  /* pinta cada «Agregar» según lo que hay en el carrito */
  function estadoBotonesCarro() {
    var L = I.carrito.leer();
    document.querySelectorAll(".btn-agregar[data-s]").forEach(function (b) {
      var esta = L.some(function (y) { return y.s === b.dataset.s && y.o === b.dataset.o && !y.t; });
      b.textContent = esta ? "✓ En el carrito · Quitar" : "🛒 Agregar"; b.classList.toggle("en-carro", esta); b.setAttribute("aria-pressed", esta);
    });
  }
  document.addEventListener("iasyn:carrito", estadoBotonesCarro);
  /* Cada botón «Comprar» de un producto recibe al lado «🛒 Agregar» */
  function botonesCarro() {
    document.querySelectorAll(".btn-agregar[data-s]").forEach(function (b) { if (!I.carrito.disponible({ s: b.dataset.s, o: b.dataset.o })) b.remove(); });
    document.querySelectorAll('a[href^="comprar.html?s="]').forEach(function (a) {
      if (a.dataset.carro) return; a.dataset.carro = "1";
      var u = new URLSearchParams(a.getAttribute("href").split("?")[1] || ""), s = u.get("s"), o = u.get("o");
      if (!s || !o || s === "tarjeta-digital" || !opc(sist(s), o) || !I.carrito.disponible({ s: s, o: o })) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "btn btn-borde btn-peq btn-agregar"; b.textContent = "🛒 Agregar"; b.dataset.s = s; b.dataset.o = o;
      /* 1.10.12 · el botón es interruptor: «🛒 Agregar» ↔ «✓ En el carrito · Quitar» */
      b.addEventListener("click", function () {
        if (!I.carrito.disponible({ s: s, o: o })) { I.aviso("Este producto no está disponible por ahora.", "error"); b.remove(); return; }
        var L = I.carrito.leer(), i = -1; L.forEach(function (y, k) { if (y.s === s && y.o === o && !y.t) i = k; });
        if (i >= 0) { L.splice(i, 1); I.carrito.guardar(L); I.aviso("Quitado del carrito", ""); }
        else if (I.carrito.agregar({ s: s, o: o })) I.aviso("✓ Agregado al carrito", "");
      });
      /* 1.10.12: en las tarjetas de licencia el botón va DEBAJO de su tarjeta (antes quedaba como una celda suelta de la cuadrícula) */
      if (a.classList.contains("tarjeta") && a.parentNode && !a.parentNode.classList.contains("envoltura-carro")) {
        var w = document.createElement("div"); w.className = "envoltura-carro"; a.parentNode.insertBefore(w, a); w.appendChild(a); w.appendChild(b);
      } else a.insertAdjacentElement("afterend", b);
    });
  }
  pintarCarro(); botonesCarro(); estadoBotonesCarro();
  document.addEventListener("iasyn:listo", function () { pintarCarro(); botonesCarro(); estadoBotonesCarro(); });
  window.addEventListener("storage", function (e) { if (e.key === CARRO) pintarCarro(); });

  /* 53/54 · «Mis compras» e «Instalar app» al alcance en todas las páginas (como MiPedido) */
  function misCompras() { try { var l = JSON.parse(localStorage.getItem("iasyn_mis_compras") || "[]"); return Array.isArray(l) ? l.length : 0; } catch (e) { return 0; } }
  (function () {
    var mn = document.getElementById("menu"), cab = document.querySelector(".cabecera .contenedor");
    if (mn && !document.getElementById("menuCompras")) {
      var c = document.createElement("a"); c.id = "menuCompras"; c.className = "solo-movil"; c.href = "cliente.html"; c.textContent = "📦 Mis compras";
      var ins = document.createElement("a"); ins.className = "solo-movil"; ins.href = "#instalar"; ins.setAttribute("data-instalar", ""); ins.textContent = "📲 Instalar app";
      var cmp = mn.querySelector(".btn-oro"); mn.insertBefore(c, cmp || null); mn.insertBefore(ins, cmp || null);
    }
    var n = misCompras();
    if (cab && n && !document.getElementById("btnCompras") && !/cliente\.html$/.test(location.pathname)) {
      var b = document.createElement("a"); b.id = "btnCompras"; b.className = "carro-btn compras-btn"; b.href = "cliente.html"; b.setAttribute("aria-label", "Mis compras (" + n + ")"); b.title = "Mis compras";
      b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg><span>' + n + "</span>";
      var bc = document.getElementById("btnCarro"), bm2 = document.getElementById("btnMenu"); cab.insertBefore(b, bc || bm2 || null);
    }
  })();

  // Menú celular y año
  var bm = document.getElementById("btnMenu"), m = document.getElementById("menu");
  if (bm && m) bm.addEventListener("click", function () { m.classList.toggle("abierto"); bm.textContent = m.classList.contains("abierto") ? "✕" : "☰"; });
  var an = document.getElementById("anio"); if (an) an.textContent = new Date().getFullYear();

  /* 1.9.6 · ACTUALIZACIÓN AUTOMÁTICA de la tienda (como el panel 1.10.7): al abrir, al volver a la pestaña y cada 15 min
     lee version.json sin caché; si hay una versión nueva y la persona NO está escribiendo → «✨ Actualizando…» y recarga sola
     (una vez por versión); si está escribiendo (carrito, agenda, formularios) → botón «Hay una versión nueva · Actualizar ahora». */
  (function () {
    var ACTUAL = "1.10.14", MEMO = "iasyn_tienda_recargado", ultimaTecla = 0;
    if (!window.fetch) return;
    document.addEventListener("input", function () { ultimaTecla = Date.now(); }, true);
    function escribiendo() {
      var a = document.activeElement;
      return Date.now() - ultimaTecla < 60000 || !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
    }
    function ir(v) { try { var u = new URL(location.href); u.searchParams.set("v", v); location.replace(u.toString()); } catch (e) { location.reload(); } }
    function boton(v) {
      if (document.getElementById("nuevaVersion")) return;
      var b = document.createElement("button"); b.type = "button"; b.id = "nuevaVersion"; b.className = "nueva-version"; b.textContent = "✨ Hay una versión nueva · Actualizar ahora";
      b.onclick = function () { ir(v); }; document.body.appendChild(b);
    }
    function revisar() {
      fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var v = j && String(j.tienda || ""); if (!v || v === ACTUAL) return;
        var ya = ""; try { ya = sessionStorage.getItem(MEMO) || ""; } catch (e) {}
        if (ya === v || escribiendo()) return boton(v);
        try { sessionStorage.setItem(MEMO, v); } catch (e) {}
        if (I.aviso) I.aviso("✨ Actualizando…", "ok");
        setTimeout(function () { ir(v); }, 900);
      }).catch(function () {});
    }
    setTimeout(revisar, 4000); setInterval(revisar, 15 * 60000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) revisar(); });
  })();

  /* 1.10.0 · «← Volver» en las páginas internas (sobre todo para celular). Si vino de la tienda, regresa; si no, va al inicio. */
  (function () {
    var pag = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (/^(index\.html|comprar\.html|panel\.html|gracias\.html|404\.html)?$/.test(pag)) return;
    var dentro = document.querySelector(".portada .contenedor > div") || document.querySelector(".portada .contenedor"); if (!dentro || document.querySelector(".volver-pag")) return;
    var a = document.createElement("a"); a.className = "volver-pag"; a.href = "index.html"; a.textContent = "← Volver";
    a.addEventListener("click", function (e) {
      var r = document.referrer; if (r && r.indexOf(location.origin) === 0 && history.length > 1) { e.preventDefault(); history.back(); }
    });
    dentro.insertBefore(a, dentro.firstChild);
  })();

})();
