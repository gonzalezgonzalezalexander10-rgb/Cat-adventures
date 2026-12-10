'use strict';

/* ===== BUCLE, PANTALLAS Y MENUS ===== */
let last = 0;
function loop(ts) {
  if (ts - last < 14) {
    requestAnimationFrame(loop);
    return;
  } /* maximo ~60 fps: ahorra bateria y calor */
  const dt = Math.min((ts - last) / 1000 || 0, 1 / 30);
  last = ts;
  now += dt;
  if (toast[1] > 0) toast[1] -= dt;
  if (st == 'play') {
    upd(dt);
    level();
  } else if (st == 'win') level();
  else if (st == 'menu') menuScene();
  requestAnimationFrame(loop);
}
preload();
requestAnimationFrame(loop);
