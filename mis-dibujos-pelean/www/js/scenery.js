/* Dibuja cada escenario en un canvas 2D de 800x450 (sin imágenes externas). */
window.MDP = window.MDP || {};

MDP.drawStage = function (g, key) {
  var S = MDP.STAGES[key], W = MDP.W, H = MDP.H, G = MDP.GROUND;
  var top = S.c[0], bot = S.c[1], floor = S.c[2];
  var i, grad;

  grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bot);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  function blob(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function cloud(x, y, a) {
    g.fillStyle = 'rgba(255,255,255,' + (a || 0.75) + ')';
    blob(x, y, 24); blob(x + 26, y + 6, 20); blob(x - 26, y + 8, 18);
  }

  if (key === 'bosque') {
    g.fillStyle = 'rgba(27,100,50,.55)';
    [[120, 400, 260, 120], [420, 410, 340, 150], [720, 400, 300, 130]].forEach(function (a) {
      g.beginPath(); g.ellipse(a[0], a[1], a[2], a[3], 0, 0, 7); g.fill();
    });
    [[90, 300], [260, 320], [560, 300], [730, 320]].forEach(function (a) {
      g.fillStyle = '#4b3621'; g.fillRect(a[0] - 8, a[1], 16, 110);
      g.fillStyle = '#1f6b36';
      blob(a[0], a[1] - 6, 46); blob(a[0] - 26, a[1] + 14, 32); blob(a[0] + 26, a[1] + 14, 32);
    });
    cloud(180, 70); cloud(560, 110);
    g.fillStyle = '#ffd23f';
    for (i = 0; i < 14; i++) blob(40 + Math.random() * 720, 150 + Math.random() * 220, 2.2);
  }

  if (key === 'castillo') {
    cloud(150, 60, 0.8); cloud(620, 90, 0.8);
    g.fillStyle = '#6c6a8f';
    g.fillRect(250, 190, 300, 215);
    [250, 330, 410, 490].forEach(function (x) { g.fillRect(x, 170, 40, 24); });
    [[210, 130], [550, 130]].forEach(function (a) {
      g.fillStyle = '#5c5a80'; g.fillRect(a[0], a[1], 50, 275);
      g.fillStyle = '#ff4f8b';
      g.beginPath(); g.moveTo(a[0] - 8, a[1]); g.lineTo(a[0] + 25, a[1] - 52); g.lineTo(a[0] + 58, a[1]); g.fill();
    });
    g.fillStyle = '#2b2550';
    g.beginPath(); g.moveTo(370, 405); g.lineTo(370, 330); g.arc(400, 330, 30, Math.PI, 0); g.lineTo(430, 405); g.fill();
    g.fillStyle = '#ffd23f';
    [[235, 190], [575, 190], [310, 240], [490, 240]].forEach(function (a) { g.fillRect(a[0] - 6, a[1], 12, 22); });
  }

  if (key === 'volcan') {
    g.fillStyle = '#3a120b';
    g.beginPath(); g.moveTo(180, 410); g.lineTo(400, 120); g.lineTo(620, 410); g.fill();
    g.fillStyle = '#ffd23f';
    g.beginPath(); g.moveTo(360, 150); g.lineTo(400, 120); g.lineTo(440, 150); g.lineTo(400, 170); g.fill();
    g.fillStyle = '#ff5a1f';
    g.beginPath(); g.moveTo(400, 170); g.lineTo(380, 260); g.lineTo(405, 330); g.lineTo(420, 250); g.fill();
    g.fillStyle = 'rgba(255,210,63,.55)';
    [[330, 80], [470, 60], [400, 30], [520, 110], [290, 120]].forEach(function (a) { blob(a[0], a[1], 9); });
    g.fillStyle = 'rgba(40,10,10,.5)';
    blob(120, 90, 40); blob(170, 70, 30); blob(690, 80, 44);
  }

  if (key === 'espacio') {
    g.fillStyle = '#fff';
    for (i = 0; i < 90; i++) {
      var s = Math.random() * 2.4 + 0.6;
      g.fillRect(Math.random() * W, Math.random() * 390, s, s);
    }
    g.fillStyle = '#ff8ab5'; blob(620, 130, 70);
    g.strokeStyle = '#ffd23f'; g.lineWidth = 8;
    g.beginPath(); g.ellipse(620, 130, 115, 26, -0.3, 0, 7); g.stroke();
    g.fillStyle = '#2fd6c9'; blob(150, 90, 24);
    g.fillStyle = 'rgba(255,255,255,.25)'; blob(140, 82, 8);
  }

  if (key === 'mar') {
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3;
    for (i = 0; i < 24; i++) {
      g.beginPath(); g.arc(Math.random() * W, Math.random() * 380, Math.random() * 14 + 4, 0, 7); g.stroke();
    }
    g.strokeStyle = '#1f9d63'; g.lineWidth = 10; g.lineCap = 'round';
    [60, 130, 690, 750].forEach(function (x) {
      g.beginPath(); g.moveTo(x, G); g.bezierCurveTo(x - 25, G - 40, x + 25, G - 80, x, G - 120); g.stroke();
    });
    g.fillStyle = '#ff8a3d';
    g.beginPath(); g.ellipse(300, 160, 26, 14, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(272, 160); g.lineTo(250, 146); g.lineTo(250, 174); g.fill();
    g.fillStyle = '#ff4f8b';
    g.beginPath(); g.ellipse(560, 230, 22, 12, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(584, 230); g.lineTo(604, 218); g.lineTo(604, 242); g.fill();
  }

  if (key === 'desierto') {
    g.fillStyle = '#fff6c9'; blob(640, 90, 54);
    g.fillStyle = 'rgba(255,246,201,.35)'; blob(640, 90, 78);
    g.fillStyle = 'rgba(190,110,40,.5)';
    [[150, 420, 300, 90], [520, 430, 380, 110]].forEach(function (a) {
      g.beginPath(); g.ellipse(a[0], a[1], a[2], a[3], 0, 0, 7); g.fill();
    });
    g.strokeStyle = '#2f8a4a'; g.lineWidth = 14; g.lineCap = 'round';
    [[110, 395], [700, 395]].forEach(function (a) {
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - 90); g.stroke();
      g.beginPath(); g.moveTo(a[0], a[1] - 40); g.lineTo(a[0] - 28, a[1] - 40); g.lineTo(a[0] - 28, a[1] - 70); g.stroke();
      g.beginPath(); g.moveTo(a[0], a[1] - 55); g.lineTo(a[0] + 26, a[1] - 55); g.lineTo(a[0] + 26, a[1] - 82); g.stroke();
    });
    cloud(220, 80, 0.5);
  }

  /* suelo */
  g.fillStyle = floor; g.fillRect(0, G, W, H - G);
  g.fillStyle = '#1B1464'; g.fillRect(0, G - 3, W, 6);
};
