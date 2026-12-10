# MAPA — Mishi: Aventura Felina

Juego de plataformas 2D en `<canvas>`. Sin librerías, sin build.

## Estructura del repo (rama `main`)
```
Cat-adventures/
├── index.html      (carga el CSS y los JS; ver «Probar / publicar»)
├── MAPA.md
├── css/style.css
├── js/             (21 archivos, ver tabla)
└── sprites/        (PNG: gato, ratones, chihuahuas, tileset, fondos, llave, bandera, somnífero)
```

## Reglas del proyecto
- **Prohibido base64.** Todos los sprites se cargan desde este repo (`REPO` en `js/sprites.js`).
- Los PNG están en la carpeta **`sprites/`** (rama `main`). `REPO` apunta a `.../main/sprites/`; si se vuelven a mover, solo hay que cambiar esa línea (los nombres de las 20 imágenes que usa el juego están en `SHEETS`).
- Los `.js` son **scripts clásicos** que comparten ámbito global (no son módulos). El **orden de carga** importa y está en `index.html`.
- Cada archivo empieza con `'use strict';`.

## Sprites de objetos (hojas 17-19 de `SHEETS`)
| Imagen | Id en `SPR` | Dónde se dibuja |
|---|---|---|
| `Llave_sprite.png` | `key_item` | `world.js` → `items()` |
| `checkpoint_sprite.png` (4 cuadros: tela abajo → arriba) | `cp_0`…`cp_3` (+ `cp_off`, gris, se genera en `assets.js`) | `world.js` → `drawCps()` |
| `somnifero_sprite.png` | `pill_item` | `world.js` → `items()` (en el suelo) y `scenes.js` → `level()` (lanzado) |

`SPR` guarda `[hoja, sx, sy, sw, sh, ancho, alto, anclaje-x]`: recorte en píxeles de la imagen y tamaño en el juego. Para cambiar el tamaño de un objeto se modifican `ancho` y `alto`.
`tileset_level_2_part1/2.png` están en `sprites/` pero el juego todavía no los usa.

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

## Probar / publicar
**Ahora (pruebas con `raw`):** `index.html` descarga con `fetch` el CSS y los JS desde
`https://raw.githubusercontent.com/gonzalezgonzalezalexander10-rgb/Cat-adventures/main/` y los inyecta en orden.
Es necesario porque `raw` sirve todo como `text/plain` y el navegador bloquea `<script src>` / `<link>` con ese tipo.
- La lista de archivos y su orden está en el arreglo `JS` dentro de `index.html`. Si se añade o renombra un `.js`, **hay que editarla**.
- Cada recarga pide los archivos con `?v=hora` para evitar la caché de `raw` (~5 min). Para cachear, poner un número fijo en `V`.
- Si falla un archivo, sale una pantalla roja con el nombre y el error HTTP.
- Un cambio subido a GitHub puede tardar unos segundos en verse; recargar con Ctrl+F5.

**Más adelante (GitHub Pages):** Settings → Pages → rama `main`, carpeta root. Entonces `index.html` puede usar
`<link rel="stylesheet" href="css/style.css">` y `<script src="js/….js" defer>` normales, en el mismo orden de la tabla.
