# MAPA — Mishi: Aventura Felina

Juego de plataformas 2D en `<canvas>`. Sin librerías, sin build. Se sirve con GitHub Pages.

## Reglas del proyecto
- **Prohibido base64.** Todos los sprites se cargan desde este repo (`REPO` en `js/sprites.js`).
- Los PNG están en la **raíz del repo** (no moverlos: las rutas de `SHEETS` dependen de eso).
- Los `.js` son **scripts clásicos** que comparten ámbito global (no son módulos). El **orden de carga** importa y está en `index.html`.
- Cada archivo empieza con `'use strict';`.

## Cómo pedir cambios (ahorra créditos)
Di el archivo y el cambio, y pasa **solo ese archivo** (+ este mapa). Ejemplos:
- "Chihuahua más lento" → `state.js` (constantes `MB_*`) y `update.js` (estados del perro)
- "Cambiar un color/botón del menú" → `css/style.css`
- "Cambiar la música" → `audio.js`

## Orden de carga y contenido (de arriba a abajo)

| # | Archivo | Qué hace | Define (principales) |
|---|---|---|---|
| 1 | `js/config.js` | Canvas, tamaño lógico, móvil/escritorio, helpers básicos | `W H $ cv MOBILE BS Z S clamp hs` |
| 2 | `js/sprites.js` | Lista de imágenes del repo y recortes (`SPR`), puerta, corazón | `REPO SHEETS SPR IMG cut door_ heart` |
| 3 | `js/assets.js` | Precarga, barra de carga, reconstrucción de sprites | `A preload rebuild build isolate` |
| 4 | `js/audio.js` | Efectos de sonido y música de fondo | `snd mus MEL vol` |
| 5 | `js/state.js` | Constantes de física, variables de estado del juego, ajustes del mini boss | `LW LH GR JV T pl mice dogs boss MB_* PJ_* ready` |
| 6 | `js/aim.js` | Apuntado y lanzamiento del somnífero (línea guía) | `aim throwPill guide aimVel` |
| 7 | `js/helpers.js` | Colisión simple y mensajes | `solid ov msg` |
| 8 | `js/level.js` | `reset()`: **construye el nivel 1 y 2** (terreno, monedas, ratones, jefes) | `reset` |
| 9 | `js/physics.js` | Movimiento con colisiones, perder vida, daño, cámara | `moveX moveY lose hurt reach snapCam fm` |
| 10 | `js/input.js` | Teclado, botones táctiles, joystick, preferencias de control | `K TT bind joyMove setCtl clearIn` |
| 11 | `js/update.js` | **Lógica por fotograma** (`upd`): jugador, ratones, perros, jefe, llave, palanca, victoria | `upd win` |
| 12 | `js/render.js` | Utilidades de dibujo (imagen, personaje, texto con caché) | `im ent txt begin` |
| 13 | `js/background.js` | Fondos en parallax y precalentado de texturas | `bg bgLayer warm` |
| 14 | `js/world.js` | Suelo, plataformas, decorado, monedas, puerta, reja, banderas, objetos | `tile platforms decor door coin gate items` |
| 15 | `js/characters.js` | Sprites del gato y del ratón (animaciones) | `catSprite mouseSprite idleFrame starSprite` |
| 16 | `js/scenes.js` | Escena del menú, escenario estático en bloques, `level()` (dibujo del nivel completo) | `menuScene level worldStatic buildChunk` |
| 17 | `js/enemies.js` | Dibujo de chihuahuas / mini boss | `drawDog drawMiniBoss excl` |
| 18 | `js/hud.js` | HUD (vidas, monedas, avisos) y hitboxes de depuración | `hud dbgDraw` |
| 19 | `js/menus.js` | Pantallas, botones, menú de desarrollador, calidad gráfica | `show go fit startLevel setQuality devMenu` |
| 20 | `js/fullscreen.js` | Pantalla completa y orientación horizontal (Android) | `immersive isAndroid` |
| 21 | `js/main.js` | Bucle principal y **arranque** (debe cargarse el último) | `loop` |

CSS: `css/style.css` (variables de color, menús/tarjetas, barra de carga, controles táctiles, aviso de rotación).

## Funciones/variables que cruzan archivos (cuidado al renombrar)
- Estado compartido de `state.js`: lo usan `aim.js`, `level.js`, `physics.js`, `update.js`, `scenes.js`, `enemies.js`, `hud.js` y `menus.js`.
- `S`, `Z`, `BS` (config.js): los modifica `menus.js` (calidad/zoom) y los leen `assets.js`, `render.js`, `background.js`, `scenes.js`, `world.js`, `update.js`.
- `st` (estado de pantalla: `load/menu/play/win`) está en `assets.js`; lo usan `main.js`, `menus.js`, `update.js`, `aim.js`.
- `snd` (audio.js) se llama desde `update.js`, `aim.js` y `physics.js`.

## Publicar
1. Sube `index.html`, `css/`, `js/` y este `MAPA.md` a la raíz del repo (junto a los PNG).
2. Settings → Pages → Branch `main` / root.
3. Abre `https://TU_USUARIO.github.io/Cat-adventures/`.
