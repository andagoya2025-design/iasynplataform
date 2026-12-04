/* IASYN · Asistente Personal · sw 1.0.0: guarda la app para abrir sin internet; al cambiar VERSION toma la nueva */
var VERSION = 'asis-1.0.0';
var ARCHIVOS = ['./', './index.html', './css/app.css?v=1.0.0', './js/motor.js?v=1.0.0', './js/base.js?v=1.0.0', './js/fechas.js?v=1.0.0', './js/voz.js?v=1.0.0', './js/personaje.js?v=1.0.0', './js/app.js?v=1.0.0', './manifest.json', './icono-192.png', './icono-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== VERSION; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(VERSION).then(function (ca) { ca.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: false }).then(function (m) { return m || caches.match('./index.html'); }); })); });
