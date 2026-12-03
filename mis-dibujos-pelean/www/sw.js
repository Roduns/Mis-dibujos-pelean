/* Service worker: guarda los archivos para que el juego abra sin internet (versión web instalable). */
var VERSION = 'mdp-v1';
var CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/loader.js', 'js/config.js', 'js/audio.js', 'js/storage.js', 'js/scenery.js',
  'js/drawing.js', 'js/fight.js', 'js/main.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'vendor/phaser.min.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () { /* puede no existir */ }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || !/^https?:/.test(req.url)) return;
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
