/* Configuración general: escenarios, ataques y constantes. */
window.MDP = window.MDP || {};

MDP.W = 800;
MDP.H = 450;
MDP.GROUND = 405; // y del borde superior del suelo

/* fx: efectos especiales de cada escenario
   gravity: gravedad  | jump: fuerza de salto  | speed: multiplicador de velocidad
   proj: multiplicador de daño de la bola  | kbProj: multiplicador de empuje de la bola
   shield: duración del escudo en ms        | projIcon: emoji de la bola */
MDP.STAGES = {
  bosque:  { name: 'Bosque mágico',  hint: 'Sin efectos',          c: ['#9be3a5', '#2f7d3a', '#4b3621'],
             fx: { gravity: 1100, jump: -620, speed: 1,   proj: 1,   kbProj: 1,   shield: 1500, projIcon: '🔥' } },
  castillo:{ name: 'Castillo',       hint: 'Escudo dura más',      c: ['#a9c4ff', '#4b5fa8', '#5c5470'],
             fx: { gravity: 1100, jump: -620, speed: 1,   proj: 1,   kbProj: 1,   shield: 2500, projIcon: '🔥' } },
  volcan:  { name: 'Volcán',         hint: 'Más daño de fuego',    c: ['#ffb347', '#8a1f0d', '#2a0e0a'],
             fx: { gravity: 1100, jump: -620, speed: 1,   proj: 1.5, kbProj: 1,   shield: 1500, projIcon: '🔥' } },
  espacio: { name: 'Espacio',        hint: 'Menos gravedad',       c: ['#0b0a2e', '#4a1f8a', '#59597a'],
             fx: { gravity: 550,  jump: -560, speed: 1.1, proj: 1,   kbProj: 1,   shield: 1500, projIcon: '⭐' } },
  mar:     { name: 'Fondo marino',   hint: 'Olas que empujan',     c: ['#7be0ff', '#0b4f8a', '#e6d28a'],
             fx: { gravity: 1100, jump: -620, speed: 1,   proj: 1,   kbProj: 1.7, shield: 1500, projIcon: '💧' } },
  desierto:{ name: 'Desierto',       hint: 'Dunas veloces',        c: ['#ffe29a', '#e08a3c', '#c98b4a'],
             fx: { gravity: 1100, jump: -620, speed: 1.2, proj: 1,   kbProj: 1,   shield: 1500, projIcon: '🔥' } }
};

/* Cinco ataques básicos */
MDP.ATT = [
  { name: 'Golpe',   range: 80,  dmg: 8,  cd: 400,  kb: 150, icon: '💥', snd: 300 },
  { name: 'Patada',  range: 100, dmg: 10, cd: 650,  kb: 200, icon: '💫', snd: 220 },
  { name: 'Empujón', range: 80,  dmg: 4,  cd: 800,  kb: 450, icon: '💨', snd: 160 },
  { name: 'Bola',    range: 0,   dmg: 12, cd: 1300, kb: 250, icon: '🔥', snd: 500, proj: true },
  { name: 'Escudo',  range: 0,   dmg: 0,  cd: 3000, kb: 0,   icon: '🛡️', snd: 700, shield: true }
];

/* Estado compartido de la sesión de pelea y entradas táctiles */
MDP.input = { left: false, right: false, jump: false, att: -1 };
MDP.session = null;
MDP.game = null;
