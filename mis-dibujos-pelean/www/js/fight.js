/* Lienzo de dibujo por partes (cuerpo, cabeza, boca, brazos) compatible con main.js */
window.MDP = window.MDP || {};

MDP.draw = (function () {
  var pad, viewCtx;
  var activePart = 'body';
  var layers = {};
  var color = '#1B1464', size = 8, erasing = false, drawing = false, last = null;
  var undoStack = [];
  var PARTS = ['body', 'head', 'armL', 'armR', 'mouth'];

  function init(canvas) {
    pad = canvas;
    viewCtx = pad.getContext('2d', { willReadFrequently: true });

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

  function renderView() {
    viewCtx.clearRect(0, 0, pad.width, pad.height);
    PARTS.forEach(function (part) {
      viewCtx.globalAlpha = (part === activePart) ? 1.0 : 0.45;
      viewCtx.drawImage(layers[part], 0, 0);
    });
    viewCtx.globalAlpha = 1.0;
  }

  function pos(e) {
    var r = pad.getBoundingClientRect();
    return { x: (e.clientX - r.left) * pad.width / r.width, y: (e.clientY - r.top) * pad.height / r.height };
  }

  function stroke(a, b) {
    var ctx = layers[activePart].getContext('2d');
    ctx.globalCompositeOperation = erasing ? 'destination-out' : 'source-over';
    ctx.strokeStyle = color;
    ctx.lineWidth = erasing ? size * 1.8 : size;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    renderView();
  }

  function pushUndo() {
    var ctx = layers[activePart].getContext('2d');
    try {
      undoStack.push({ part: activePart, data: ctx.getImageData(0, 0, pad.width, pad.height) });
      if (undoStack.length > 20) undoStack.shift();
    } catch (e) {}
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
    PARTS.forEach(function (part) {
      layers[part].getContext('2d').clearRect(0, 0, pad.width, pad.height);
    });
    activePart = 'body';
    renderView();
  }

  function drawImageFit(img, removePaper) {
    clear();
    var ctx = layers.body.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';
    var s = Math.min(pad.width / img.width, pad.height / img.height) * 0.95;
    var w = img.width * s, h = img.height * s;
    ctx.drawImage(img, (pad.width - w) / 2, (pad.height - h) / 2, w, h);
    if (removePaper) {
      var d = ctx.getImageData(0, 0, pad.width, pad.height), p = d.data;
      for (var i = 0; i < p.length; i += 4) {
        var lum = (p[i] + p[i + 1] + p[i + 2]) / 3;
        if (lum > 205) p[i + 3] = 0;
        else if (lum > 170) p[i + 3] = Math.round(p[i + 3] * (205 - lum) / 35);
      }
      ctx.putImageData(d, 0, 0);
    }
    renderView();
  }

  function loadFile(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { drawImageFit(img, true); URL.revokeObjectURL(url); resolve(); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen')); };
      img.src = url;
    });
  }

  function loadDataURL(url) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { drawImageFit(img, false); resolve(); };
      img.onerror = function () { reject(new Error('No se pudo cargar el luchador')); };
      img.src = url;
    });
  }

  /* Devuelve un canvas unificado recortado (para guardar miniaturas en storage.js) */
  function cropped(maxSide) {
    var temp = document.createElement('canvas');
    temp.width = pad.width;
    temp.height = pad.height;
    var tctx = temp.getContext('2d');
    ['armL', 'body', 'head', 'mouth', 'armR'].forEach(function (part) {
      tctx.drawImage(layers[part], 0, 0);
    });

    var d = tctx.getImageData(0, 0, temp.width, temp.height), p = d.data;
    var x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (var y = 0; y < temp.height; y++) {
      for (var x = 0; x < temp.width; x++) {
        if (p[(y * temp.width + x) * 4 + 3] > 20) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) return null;

    var w = x1 - x0 + 1, h = y1 - y0 + 1;
    var k = Math.min(1, (maxSide || 320) / Math.max(w, h));
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k));
    c.height = Math.max(1, Math.round(h * k));
    var g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(temp, x0, y0, w, h, 0, 0, c.width, c.height);
    return c;
  }

  /* Exporta el personaje dividido por piezas con sus coordenadas relativas */
  function exportFighter() {
    var merged = cropped(320);
    if (!merged) return null;

    // Calcular caja global de todo el dibujo para centrar las coordenadas
    var temp = document.createElement('canvas');
    temp.width = pad.width; temp.height = pad.height;
    var tctx = temp.getContext('2d');
    PARTS.forEach(function (part) { tctx.drawImage(layers[part], 0, 0); });
    var d = tctx.getImageData(0, 0, temp.width, temp.height), p = d.data;
    var gx0 = 1e9, gy0 = 1e9, gx1 = -1, gy1 = -1;
    for (var y = 0; y < temp.height; y++) {
      for (var x = 0; x < temp.width; x++) {
        if (p[(y * temp.width + x) * 4 + 3] > 20) {
          if (x < gx0) gx0 = x; if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y; if (y > gy1) gy1 = y;
        }
      }
    }
    var centerX = (gx0 + gx1) / 2;
    var centerY = (gy0 + gy1) / 2;
    var partsData = {};

    PARTS.forEach(function (part) {
      var lc = layers[part];
      var ld = lc.getContext('2d').getImageData(0, 0, lc.width, lc.height).data;
      var x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (var y = 0; y < lc.height; y++) {
        for (var x = 0; x < lc.width; x++) {
          if (ld[(y * lc.width + x) * 4 + 3] > 20) {
            if (x < x0) x0 = x; if (x > x1) x1 = x;
            if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
        }
      }
      if (x1 >= 0) {
        var w = x1 - x0 + 1, h = y1 - y0 + 1;
        var piece = document.createElement('canvas');
        piece.width = w; piece.height = h;
        piece.getContext('2d').drawImage(lc, x0, y0, w, h, 0, 0, w, h);
        partsData[part] = {
          canvas: piece,
          x: (x0 + w / 2) - centerX,
          y: (y0 + h / 2) - centerY
        };
      }
    });

    return {
      width: gx1 - gx0 + 1,
      height: gy1 - gy0 + 1,
      parts: partsData
    };
  }

  function canvasFromDataURL(url) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas');
        c.width = img.width; c.height = img.height;
        c.getContext('2d').drawImage(img, 0, 0);
        resolve(c);
      };
      img.onerror = function () { reject(new Error('Imagen inválida')); };
      img.src = url;
    });
  }

  function monster() {
    var c = document.createElement('canvas');
    c.width = 120; c.height = 140;
    var g = c.getContext('2d');
    g.fillStyle = '#7B5CFF'; g.strokeStyle = '#1B1464'; g.lineWidth = 5; g.lineJoin = 'round';
    g.beginPath(); g.ellipse(60, 82, 42, 50, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fff';
    [45, 78].forEach(function (x) { g.beginPath(); g.arc(x, 66, 13, 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = '#1B1464';
    [50, 83].forEach(function (x) { g.beginPath(); g.arc(x, 67, 5, 0, 7); g.fill(); });
    g.beginPath(); g.arc(62, 100, 16, 0.1, Math.PI - 0.1); g.stroke();
    g.fillStyle = '#FFD23F';
    g.beginPath(); g.moveTo(30, 42); g.lineTo(22, 12); g.lineTo(48, 32); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(90, 42); g.lineTo(98, 12); g.lineTo(72, 32); g.closePath(); g.fill(); g.stroke();
    return c;
  }

  return {
    init: init, undo: undo, clear: clear,
    loadFile: loadFile, loadDataURL: loadDataURL,
    cropped: cropped, exportFighter: exportFighter,
    canvasFromDataURL: canvasFromDataURL, monster: monster,
    setPart: function (p) { activePart = p; renderView(); },
    setColor: function (c) { color = c; erasing = false; },
    setSize: function (s) { size = s; },
    setErasing: function (e) { erasing = e; }
  };
})();
