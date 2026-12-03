/* Lienzo de dibujo por partes: cuerpo, cabeza, brazos y boca */
window.MDP = window.MDP || {};

MDP.draw = (function () {
  var pad, viewCtx;
  var activePart = 'body'; // 'body', 'head', 'armL', 'armR', 'mouth'
  var layers = {}; // Almacena un <canvas> oculto por cada parte
  var color = '#1B1464', size = 8, erasing = false, drawing = false, last = null;
  var undoStack = [];

  var PARTS = ['body', 'head', 'armL', 'armR', 'mouth'];

  function init(canvas) {
    pad = canvas;
    viewCtx = pad.getContext('2d', { willReadFrequently: true });

    // Crear un canvas oculto del mismo tamaño para cada parte
    PARTS.forEach(function (part) {
      var c = document.createElement('canvas');
      c.width = pad.width;
      c.height = pad.height;
      layers[part] = c;
    });

    pad.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      pushUndo();
      drawing = true;
      last = pos(e);
      stroke(last, last);
      try { pad.setPointerCapture(e.pointerId); } catch (err) {}
    });

    pad.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var p = pos(e);
      stroke(last, p);
      last = p;
    });

    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) {
      pad.addEventListener(t, function () { drawing = false; });
    });
  }

  // Redibuja todas las capas en el canvas visible
  function renderView() {
    viewCtx.clearRect(0, 0, pad.width, pad.height);
    PARTS.forEach(function (part) {
      // Opcional: bajar opacidad de las capas que no estás editando ahora
      viewCtx.globalAlpha = (part === activePart) ? 1.0 : 0.45;
      viewCtx.drawImage(layers[part], 0, 0);
    });
    viewCtx.globalAlpha = 1.0;
  }

  function stroke(a, b) {
    var ctx = layers[activePart].getContext('2d');
    ctx.globalCompositeOperation = erasing ? 'destination-out' : 'source-over';
    ctx.strokeStyle = color;
    ctx.lineWidth = erasing ? size * 1.8 : size;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    renderView(); // Actualiza la vista combinada
  }

  function pos(e) {
    var r = pad.getBoundingClientRect();
    return { x: (e.clientX - r.left) * pad.width / r.width, y: (e.clientY - r.top) * pad.height / r.height };
  }

  function pushUndo() {
    var ctx = layers[activePart].getContext('2d');
    undoStack.push({
      part: activePart,
      data: ctx.getImageData(0, 0, pad.width, pad.height)
    });
    if (undoStack.length > 20) undoStack.shift();
  }

  function undo() {
    var item = undoStack.pop();
    if (item) {
      layers[item.part].getContext('2d').putImageData(item.data, 0, 0);
      renderView();
    }
  }

  function clear() {
    pushUndo();
    var ctx = layers[activePart].getContext('2d');
    ctx.clearRect(0, 0, pad.width, pad.height);
    renderView();
  }

  // Recorta una capa específica y devuelve su canvas + su posición relativa original
  function cropLayer(partCanvas, maxSide) {
    var ctx = partCanvas.getContext('2d');
    var d = ctx.getImageData(0, 0, partCanvas.width, partCanvas.height), p = d.data;
    var x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (var y = 0; y < partCanvas.height; y++) {
      for (var x = 0; x < partCanvas.width; x++) {
        if (p[(y * partCanvas.width + x) * 4 + 3] > 20) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) return null; // Parte vacía

    var w = x1 - x0 + 1, h = y1 - y0 + 1;
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(partCanvas, x0, y0, w, h, 0, 0, w, h);

    // Guardamos dónde estaba dibujada esta pieza respecto al centro del lienzo
    return {
      canvas: c,
      offsetX: (x0 + w / 2) - (partCanvas.width / 2),
      offsetY: (y0 + h / 2) - (partCanvas.height / 2)
    };
  }

  // Devuelve un objeto con todas las partes recortadas listas para pelear
  function exportFighter() {
    var fighter = {};
    var hasAnyPart = false;
    PARTS.forEach(function (part) {
      fighter[part] = cropLayer(layers[part]);
      if (fighter[part]) hasAnyPart = true;
    });
    return hasAnyPart ? fighter : null;
  }

  return {
    init: init, undo: undo, clear: clear,
    exportFighter: exportFighter,
    setPart: function (p) { activePart = p; renderView(); },
    setColor: function (c) { color = c; erasing = false; },
    setSize: function (s) { size = s; },
    setErasing: function (e) { erasing = e; }
  };
})();
