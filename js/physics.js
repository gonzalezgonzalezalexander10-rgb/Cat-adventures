'use strict';

function moveX(e, d) {
  e.x += d;
  const a = Math.floor(e.y / 16),
    b = Math.floor((e.y + e.h - 0.01) / 16),
    tx = Math.floor((d > 0 ? e.x + e.w - 0.01 : e.x) / 16);
  for (let y = a; y <= b; y++)
    if (solid(tx, y)) {
      e.x = d > 0 ? tx * 16 - e.w : (tx + 1) * 16;
      e.vx = 0;
      e.hitX = 1;
      break;
    }
}
function moveY(e, d) {
  e.y += d;
  const a = Math.floor(e.x / 16),
    b = Math.floor((e.x + e.w - 0.01) / 16),
    ty = Math.floor((d > 0 ? e.y + e.h - 0.01 : e.y) / 16);
  for (let x = a; x <= b; x++)
    if (solid(x, ty)) {
      if (d > 0) {
        e.y = ty * 16 - e.h;
        e.ground = 1;
      } else e.y = (ty + 1) * 16;
      e.vy = 0;
      break;
    }
}
/* Sin vidas: NO se reinicia el nivel (ratones, monedas, llave, palanca, mini boss y somnifero se conservan); solo reapareces al inicio con vidas completas */
function snapCam() {
  const vw = W / Z,
    vh = H / Z;
  cam = clamp(pl.x + 6 - vw / 2, 0, LW * 16 - vw);
  camY = clamp(pl.y + pl.h / 2 - vh * 0.6, 0, H - vh);
}
function lose() {
  pl.lives--;
  snd(150, 60, 0.25, 'sawtooth');
  if (pl.lives <= 0) {
    pl.lives = 3;
    Object.assign(pl, {
      x: spawn.x,
      y: spawn.y,
      vx: 0,
      vy: 0,
      inv: 2,
      kb: 0,
      star: 0,
      sl: 0,
      sy: spawn.sy,
      hurtT: 0,
      face: 1
    });
    safe = { x: spawn.x, y: spawn.y };
    snapCam();
    pj = null;
    pillBack();
    aim.press = 0;
    alertT = 0;
    for (const d of dogs)
      if (['bark', 'chase', 'tired', 'lost'].includes(d.s)) {
        d.s = 'patrol';
        d.st = 0;
        d.cool = 2;
      }
    msg(
      cps.some(c => c.on)
        ? '¡Sin vidas! Vuelves al último punto de control'
        : '¡Sin vidas! Vuelves al inicio; el nivel conserva su progreso'
    );
    return 1;
  }
  return 0;
}
/* El perro solo te alcanza si hay suelo continuo (se permiten escalones de 1 bloque) entre los dos: no cruza acantilados */
function reach(d) {
  const r = Math.floor(
      ((d.gy != null ? d.gy : d.y + d.h) + 1) / 16
    ) /* usa el suelo donde pisó por última vez: saltar no cuenta como "sin camino" */,
    a = Math.floor((d.x + d.w / 2) / 16),
    b = Math.floor((pl.x + pl.w / 2) / 16);
  for (let x = Math.min(a, b); x <= Math.max(a, b); x++)
    if (!(solid(x, r) || solid(x, r + 1) || solid(x, r - 1))) return false;
  return true;
}
function hurt(o) {
  const p = pl;
  p.inv = 1.5;
  p.kb = 0.25;
  p.hurtT = 0;
  p.vx = (p.x + p.w / 2 < o.x + o.w / 2 ? -1 : 1) * 120;
  p.vy = -170;
  shk = 0.25;
  return lose();
}
const fm = t => String((t / 60) | 0).padStart(2, '0') + ':' + String((t % 60) | 0).padStart(2, '0');
