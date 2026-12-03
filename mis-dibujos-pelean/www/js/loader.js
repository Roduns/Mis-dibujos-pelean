/* Cargador: carga Phaser (local o CDN) y luego los scripts del juego en orden.
   Usa scripts clásicos (no módulos) para que funcione con doble clic (file://). */
(function () {
  var APP = ['js/config.js', 'js/audio.js', 'js/storage.js', 'js/scenery.js',
             'js/drawing.js', 'js/fight.js', 'js/main.js'];
  var CDN = 'https://cdnjs.cloudflare.com/ajax/libs/phaser/3.80.1/phaser.min.js';

  function banner(msg) {
    var b = document.getElementById('errbar');
    if (!b) {
      b = document.createElement('div');
      b.id = 'errbar';
      b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99;background:#FF4F8B;color:#fff;' +
        'font:600 14px system-ui,sans-serif;padding:10px 14px;border-top:3px solid #1B1464';
      document.body.appendChild(b);
    }
    b.textContent = msg;
  }
  window.MDP_banner = banner;

  window.addEventListener('error', function (e) {
    banner('Error: ' + e.message + (e.filename ? ' (' + e.filename.split('/').pop() + ':' + e.lineno + ')' : ''));
  });
  window.addEventListener('unhandledrejection', function (e) {
    banner('Error: ' + (e.reason && e.reason.message ? e.reason.message : e.reason));
  });

  function add(src, ok, fail) {
    var s = document.createElement('script');
    s.src = src; s.async = false; s.onload = ok; s.onerror = fail;
    document.head.appendChild(s);
  }
  function chain(i) {
    if (i >= APP.length) return;
    add(APP[i], function () { chain(i + 1); }, function () { banner('No se pudo cargar ' + APP[i]); });
  }
  function start() { chain(0); }

  add('vendor/phaser.min.js', start, function () {
    add(CDN, start, function () {
      banner('No se pudo cargar Phaser. Conéctate a internet o ejecuta "npm install" en la carpeta del proyecto.');
    });
  });
})();
