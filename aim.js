'use strict';

/* Apuntado (raton o dedo): sx,sy en unidades de pantalla (W x H); se convierte a mundo cada fotograma */
const aim = { sx: 0, sy: 0, on: 0, press: 0, touch: 0 },
  aimW = () => ({ x: aim.sx / Z + camR, y: aim.sy / Z + camYR });
const aimOrigin = () => ({ x: pl.x + pl.w / 2, y: pl.y + 3 });
function aimVel() {
  const o = aimOrigin(),
    t = aimW();
  let ax = t.x - o.x,
    ay = t.y - o.y;
  const l = Math.hypot(ax, ay) || 1;
  return { x: (ax / l) * PJ_V, y: (ay / l) * PJ_V };
}
function throwPill() {
  if (!hasPill || pj || st != 'play') return;
  const o = aimOrigin(),
    v = aimVel();
  pj = { x: o.x, y: o.y, vx: v.x, vy: v.y, t: 0, a: 0 };
  hasPill = 0;
  pl.face = v.x < 0 ? -1 : 1;
  snd(300, 700, 0.15, 'triangle');
}
function guide() {
  const o = aimOrigin(),
    v = aimVel(),
    pts = [];
  let x = o.x,
    y = o.y,
    vx = v.x,
    vy = v.y;
  for (let i = 0; i < 45; i++) {
    const h = 0.04;
    vy += PJ_G * h;
    x += vx * h;
    y += vy * h;
    if (solid(Math.floor(x / 16), Math.floor(y / 16)) || y > LH * 16 + 20) break;
    pts.push([x, y]);
  }
  return pts;
}
