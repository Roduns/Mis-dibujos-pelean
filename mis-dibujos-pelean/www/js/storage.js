/* Guardado local: luchadores dibujados y estadísticas (victorias, derrotas, monedas). */
window.MDP = window.MDP || {};

MDP.store = (function () {
  var KEY = 'mdp.v1';
  var MAX = 12;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; }
  }
  function defaults(s) { return Object.assign({ wins: 0, losses: 0, coins: 0 }, s); }

  return {
    fighters: function () { return load().fighters || []; },
    addFighter: function (name, data) {
      var d = load();
      d.fighters = d.fighters || [];
      d.fighters.unshift({ id: Date.now(), name: name, data: data });
      d.fighters = d.fighters.slice(0, MAX);
      return save(d);
    },
    removeFighter: function (id) {
      var d = load();
      d.fighters = (d.fighters || []).filter(function (f) { return f.id !== id; });
      return save(d);
    },
    nextName: function () {
      var n = (load().fighters || []).length + 1;
      return 'Luchador ' + n;
    },
    stats: function () { return defaults(load().stats); },
    record: function (win) {
      var d = load();
      var s = defaults(d.stats);
      if (win) { s.wins++; s.coins += 10; } else { s.losses++; s.coins += 2; }
      d.stats = s;
      save(d);
      return s;
    },
    MAX: MAX
  };
})();
