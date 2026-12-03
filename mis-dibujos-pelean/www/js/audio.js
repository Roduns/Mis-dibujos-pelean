/* Sonidos sencillos generados con WebAudio (no necesita archivos de audio). */
window.MDP = window.MDP || {};

MDP.audio = (function () {
  var ac = null;

  function ctx() {
    if (!ac) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ac = new AC(); } catch (e) { return null; }
    }
    return ac;
  }

  /* Hay que llamarlo dentro de un toque o clic del usuario (regla de navegadores y Android). */
  function unlock() {
    var c = ctx();
    if (c && c.state === 'suspended') c.resume();
  }

  function beep(freq, dur, type, vol, slideTo) {
    var c = ctx();
    if (!c) return;
    try {
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, c.currentTime);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + (dur || 0.1));
      g.gain.setValueAtTime(vol || 0.07, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + (dur || 0.1));
      o.connect(g); g.connect(c.destination);
      o.start(); o.stop(c.currentTime + (dur || 0.1));
    } catch (e) { /* ignorar */ }
  }

  function seq(notes, step) {
    notes.forEach(function (n, i) {
      setTimeout(function () { beep(n, 0.16, 'triangle', 0.09); }, i * (step || 120));
    });
  }

  return {
    unlock: unlock,
    beep: beep,
    attack: function (f) { beep(f, 0.12, 'square', 0.06, f * 0.6); },
    hit: function () { beep(140, 0.16, 'sawtooth', 0.08, 70); },
    block: function () { beep(900, 0.1, 'triangle', 0.07); },
    win: function () { seq([523, 659, 784, 1047]); },
    lose: function () { seq([392, 330, 262, 196], 150); }
  };
})();
