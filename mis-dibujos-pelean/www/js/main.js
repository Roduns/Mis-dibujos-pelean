/* Conecta la interfaz: pincel, galería, escenarios, rival, inicio y fin del combate. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var stageKey = 'bosque';

  /* ---------- aviso corto ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- estadísticas ---------- */
  function renderStats() {
    var s = MDP.store.stats();
    $('stats').innerHTML =
      '<span class="chip">Victorias ' + s.wins + '</span>' +
      '<span class="chip">Derrotas ' + s.losses + '</span>' +
      '<span class="chip coin">Monedas ' + s.coins + '</span>';
  }

  /* ---------- pincel ---------- */
  var COLORS = ['#1B1464', '#FF4F8B', '#FFD23F', '#2FD6C9', '#3A86FF', '#7B2CBF',
                '#2EC27E', '#FF8A3D', '#8B5E3C', '#FFFFFF'];
  function clearOn(sel) { document.querySelectorAll(sel).forEach(function (x) { x.classList.remove('on'); }); }
  function setTool(erasing) {
    MDP.draw.setErasing(erasing);
    $('eraser').classList.toggle('on', erasing);
    $('pen').classList.toggle('on', !erasing);
  }

  COLORS.forEach(function (c, i) {
    var b = document.createElement('button');
    b.className = 'sw' + (i === 0 ? ' on' : '');
    b.style.background = c;
    b.setAttribute('aria-label', 'Color ' + c);
    b.onclick = function () { MDP.draw.setColor(c); setTool(false); clearOn('.sw'); b.classList.add('on'); };
    $('swatches').appendChild(b);
  });
  var custom = document.createElement('label');
  custom.className = 'sw';
  custom.setAttribute('aria-label', 'Elegir otro color');
  custom.innerHTML = '<input type="color" value="#ff0000">';
  custom.querySelector('input').oninput = function (e) {
    MDP.draw.setColor(e.target.value); setTool(false); clearOn('.sw'); custom.classList.add('on');
  };
  $('swatches').appendChild(custom);

  [4, 8, 16, 28].forEach(function (s, i) {
    var b = document.createElement('button');
    b.className = 'size' + (i === 1 ? ' on' : '');
    var d = Math.max(6, s * 0.7);
    b.innerHTML = '<i style="width:' + d + 'px;height:' + d + 'px"></i>';
    b.setAttribute('aria-label', 'Grosor ' + s);
    b.onclick = function () { MDP.draw.setSize(s); clearOn('.size'); b.classList.add('on'); };
    $('sizes').appendChild(b);
  });

  /* ---------- escenarios ---------- */
  Object.keys(MDP.STAGES).forEach(function (k, i) {
    var s = MDP.STAGES[k];
    var b = document.createElement('button');
    b.className = 'stage' + (i === 0 ? ' on' : '');
    b.innerHTML = '<div class="pv" style="background:linear-gradient(' + s.c[0] + ',' + s.c[1] + ')"></div>' +
                  '<b>' + s.name + '</b><small>' + s.hint + '</small>';
    b.onclick = function () { stageKey = k; clearOn('.stage'); b.classList.add('on'); };
    $('stages').appendChild(b);
  });

  /* ---------- galería de luchadores guardados ---------- */
  function renderGallery() {
    var list = MDP.store.fighters();
    var g = $('gallery');
    g.innerHTML = '';
    list.forEach(function (f) {
      var wrap = document.createElement('div');
      wrap.className = 'thumb';
      var b = document.createElement('button');
      b.className = 'tb';
      b.title = f.name;
      b.setAttribute('aria-label', 'Cargar ' + f.name);
      var img = document.createElement('img');
      img.src = f.data; img.alt = f.name;
      b.appendChild(img);
      b.onclick = function () {
        MDP.draw.loadDataURL(f.data).then(function () { toast('Cargaste a ' + f.name); });
      };
      var x = document.createElement('button');
      x.className = 'x'; x.textContent = '×';
      x.setAttribute('aria-label', 'Borrar ' + f.name);
      x.onclick = function () { MDP.store.removeFighter(f.id); renderGallery(); renderRivals(); };
      wrap.appendChild(b); wrap.appendChild(x);
      g.appendChild(wrap);
    });
  }
  function renderRivals() {
    var sel = $('rival'), keep = sel.value;
    sel.innerHTML = '<option value="cpu">Monstruo de la computadora</option>';
    MDP.store.fighters().forEach(function (f) {
      var o = document.createElement('option');
      o.value = String(f.id); o.textContent = 'Mi dibujo: ' + f.name;
      sel.appendChild(o);
    });
    if (Array.prototype.some.call(sel.options, function (o) { return o.value === keep; })) sel.value = keep;
  }

  /* ---------- botones de herramientas ---------- */
  MDP.draw.init($('pad'));
  $('pen').onclick = function () { setTool(false); };
  $('eraser').onclick = function () { setTool(true); };
  $('undo').onclick = function () { MDP.draw.undo(); };
  $('clear').onclick = function () { MDP.draw.clear(); };
  $('upload').onclick = function () { $('file').click(); };
  $('file').onchange = function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    MDP.draw.loadFile(f).then(function () { toast('Foto lista. Borra lo que sobre con el borrador.'); },
                              function (err) { toast(err.message); });
    e.target.value = '';
  };
  $('save').onclick = function () {
    var c = MDP.draw.cropped(180);
    if (!c) { toast('Primero dibuja tu luchador.'); return; }
    var name = MDP.store.nextName();
    if (MDP.store.addFighter(name, c.toDataURL('image/png'))) {
      renderGallery(); renderRivals(); toast('Guardaste a ' + name);
    } else {
      toast('No hay espacio para guardar más.');
    }
  };

  /* ---------- pantallas ---------- */
  function showDraw() {
    $('fight').style.display = 'none';
    $('draw').style.display = 'block';
    $('over').classList.remove('show');
  }
  function showFight() {
    $('draw').style.display = 'none';
    $('fight').style.display = 'block';
    window.scrollTo(0, 0);
  }
  function destroyGame() {
    if (MDP.game) { try { MDP.game.destroy(true); } catch (e) { /* ignorar */ } MDP.game = null; }
  }
  function startGame() {
    destroyGame();
    $('over').classList.remove('show');
    MDP.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      width: MDP.W,
      height: MDP.H,
      backgroundColor: '#000000',
      physics: { default: 'arcade', arcade: { gravity: { y: 1100 }, debug: false } },
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      audio: { noAudio: true },
      scene: [MDP.Fight]
    });
  }

  $('play').onclick = function () {
    var hero = MDP.draw.cropped(320);
    if (!hero) { toast('Primero dibuja tu luchador en la hoja.'); return; }
    MDP.audio.unlock();
    var choice = $('rival').value;
    var fighter = MDP.store.fighters().filter(function (f) { return String(f.id) === choice; })[0];
    var ready = fighter
      ? MDP.draw.canvasFromDataURL(fighter.data).then(function (c) { return { c: c, name: fighter.name }; })
      : Promise.resolve({ c: MDP.draw.monster(), name: 'Monstruo' });
    ready.then(function (r) {
      MDP.session = { hero: hero, rival: r.c, rivalName: r.name, stage: stageKey };
      showFight();
      startGame();
    }).catch(function (err) { toast(err.message); });
  };

  MDP.onFightEnd = function (win) {
    var before = MDP.store.stats().coins;
    var s = MDP.store.record(win);
    renderStats();
    win ? MDP.audio.win() : MDP.audio.lose();
    $('overText').textContent = win ? '¡Ganaste!' : '¡Perdiste!';
    $('overSub').textContent = (win ? 'Tu dibujo venció al rival. ' : 'Tu dibujo casi lo logra. ') +
                               '+' + (s.coins - before) + ' monedas.';
    setTimeout(function () { $('over').classList.add('show'); }, 500);
  };
  $('again').onclick = startGame;
  $('back').onclick = function () { destroyGame(); showDraw(); };

  /* ---------- controles táctiles ---------- */
  document.querySelectorAll('[data-k]').forEach(function (b) {
    var k = b.dataset.k;
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); MDP.input[k] = true; b.classList.add('down'); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) {
      b.addEventListener(t, function () { MDP.input[k] = false; b.classList.remove('down'); });
    });
  });
  document.querySelectorAll('[data-a]').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); MDP.input.att = +b.dataset.a; });
  });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest('.pads,#game')) e.preventDefault(); });

  /* ---------- PWA: funciona sin internet en el navegador (no aplica dentro de la app Android) ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) &&
      location.hostname !== 'localhost' && !window.Capacitor) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* ignorar */ });
  }

  renderStats();
  renderGallery();
  renderRivals();
})();
