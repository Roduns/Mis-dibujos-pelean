/* Copia Phaser desde node_modules a www/vendor para que el juego funcione sin internet
   (necesario para la app de Android). Si Phaser no está instalado, el juego usa la CDN. */
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'node_modules', 'phaser', 'dist', 'phaser.min.js');
const dir = path.join(__dirname, '..', 'www', 'vendor');

if (!fs.existsSync(src)) {
  console.warn('[copy-phaser] Phaser no está instalado todavía. Ejecuta "npm install". Mientras tanto se usará la CDN.');
  process.exit(0);
}
fs.mkdirSync(dir, { recursive: true });
fs.copyFileSync(src, path.join(dir, 'phaser.min.js'));
console.log('[copy-phaser] Phaser copiado a www/vendor/phaser.min.js');
