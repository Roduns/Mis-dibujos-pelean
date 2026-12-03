# Mis Dibujos Pelean

Videojuego para niños: dibujas tu luchador (o subes la foto de un dibujo en papel) y ese mismo dibujo pelea en una arena 2D contra la computadora. Funciona en el navegador y como app de Android, con una sola base de código.

---

## 1. Probarlo ahora (web, sin instalar nada)

1. Abre la carpeta `www`.
2. Haz doble clic en `index.html`.

Necesita internet la primera vez, porque descarga Phaser (el motor del juego) y la tipografía. Si abres el juego y ves una barra rosada abajo, léela: dice exactamente qué falló.

**Cómo se juega:** dibuja un luchador mirando a la derecha, elige escenario y rival, y pulsa **¡A pelear!**

| Acción | Teclado | Pantalla táctil |
|---|---|---|
| Moverse | flechas o A / D | ◀ ▶ |
| Saltar | flecha arriba o W | ▲ |
| Golpe, Patada, Empujón, Bola, Escudo | teclas 1, 2, 3, 4, 5 | botones amarillos, rosado y turquesa |

---

## 2. Probarlo con servidor local (recomendado para desarrollar)

Instala Node.js (versión LTS) desde https://nodejs.org y, dentro de esta carpeta:

```
npm install
npm start
```

Abre http://localhost:5173. `npm install` también copia Phaser a `www/vendor/`, así el juego funciona sin internet.

---

## 3. Publicar la versión web

La carpeta `www` ya es el sitio completo. Opciones gratuitas:

- **Netlify Drop:** entra a https://app.netlify.com/drop y arrastra la carpeta `www`.
- **GitHub Pages:** sube el proyecto a GitHub y en Settings > Pages publica la carpeta `www`.

Publicada en `https` se puede **instalar como app** desde el navegador (menú > Instalar) y abre sin internet.

---

## 4. App de Android sin instalar Android Studio (la ruta más fácil)

GitHub compila el APK por ti, gratis.

1. Crea un repositorio en https://github.com y sube todo este proyecto (con GitHub Desktop es lo más simple; asegúrate de que suba la carpeta oculta `.github`).
2. En el repositorio entra a la pestaña **Actions**, elige **Construir APK de Android** y pulsa **Run workflow**.
3. Espera unos 5 a 10 minutos. Cuando termine, abre la ejecución y descarga el archivo **mis-dibujos-pelean-apk** (es un zip con `app-debug.apk` adentro).
4. Pasa el `.apk` al teléfono, ábrelo y permite "instalar apps de orígenes desconocidos" cuando Android lo pida.

Este APK es de pruebas (debug). Para publicar en Google Play hace falta firmarlo (ver "Siguientes pasos").

---

## 5. App de Android con Android Studio

Requisitos: Node.js LTS, Android Studio (incluye el SDK) y Java 17.

```
npm install
npm run android:add
npm run android:sync
npm run android:open
```

Se abre Android Studio. Pulsa **Run** con un teléfono conectado (con "depuración USB" activada) o con un emulador. Cada vez que cambies archivos de `www`, ejecuta `npm run android:sync` antes de volver a correr.

Para fotografiar dibujos en papel desde la app, añade en `android/app/src/main/AndroidManifest.xml`, justo antes de `<application`:

```xml
<uses-permission android:name="android.permission.CAMERA" />
```

(El flujo de GitHub del punto 4 ya lo hace solo.)

---

## 6. Qué incluye esta primera versión (MVP)

- Lienzo con lápiz, borrador, 11 colores, 4 grosores, deshacer y borrar todo.
- Subir o tomar foto de un dibujo en papel (se quita el fondo claro; puedes limpiar con el borrador).
- Guardar luchadores (hasta 12) en el dispositivo y cargarlos de nuevo.
- Combate de plataformas 2D contra un rival controlado por la computadora, o contra uno de tus dibujos guardados.
- Cinco ataques: golpe, patada, empujón, bola de energía y escudo.
- Seis escenarios con efectos: Bosque, Castillo (escudo dura más), Volcán (más daño de fuego), Espacio (menos gravedad), Fondo marino (olas que empujan más) y Desierto (más velocidad).
- Barras de vida, sonidos, victorias, derrotas y monedas.
- Controles de teclado y táctiles.

## 7. Cómo está organizado

```
www/                 el juego completo (web y Android usan esta carpeta)
  index.html         pantallas y botones
  css/style.css      diseño
  js/loader.js       carga Phaser (local o CDN) y los demás scripts en orden
  js/config.js       escenarios, efectos y ataques  <- aquí se ajusta el balance
  js/scenery.js      dibujo de cada escenario
  js/drawing.js      lienzo, fotos y recorte del dibujo
  js/fight.js        escena de combate (Phaser)
  js/storage.js      luchadores guardados y estadísticas
  js/audio.js        sonidos
  js/main.js         une la interfaz con el juego
  manifest.webmanifest, sw.js, icons/   para instalarlo como app web
scripts/             utilidades de npm
capacitor.config.json  configuración de la app de Android
.github/workflows/android.yml  compila el APK en GitHub
assets/icon.png      ícono grande (1024 px)
```

Para añadir un escenario: agrégalo en `js/config.js` (colores y efectos) y dibújalo en `js/scenery.js`.

## 8. Si algo falla

- **Pantalla negra o nada pasa al pulsar "A pelear":** mira si aparece la barra rosada abajo con el error. Si no aparece, pulsa F12, abre la pestaña **Console** y copia lo que salga en rojo.
- **No suena nada:** los navegadores solo permiten sonido después de un toque o clic; el juego lo activa al pulsar "¡A pelear!".
- **En el celular se ve pequeño:** gira el teléfono en horizontal.

## 9. Siguientes pasos sugeridos

1. Probar con niños de 6 a 12 años y ajustar el balance en `js/config.js`.
2. Animar el dibujo por partes (cabeza, cuerpo, brazos y piernas) para que camine y ataque con más vida, conservando el dibujo original.
3. Agacharse, energía y ataques especiales que se desbloquean con experiencia.
4. Firmar la app y publicarla en Google Play; luego iPhone/iPad con Capacitor en un Mac.
5. Multijugador con dibujos de otros jugadores (fuera del MVP).
