'use strict';

/* Gato (idle/run/jump/fall/hurt) */
const IDLE_SEQ = [
    [0, 1.2],
    [1, 1.0],
    [0, 1.4],
    [2, 0.14],
    [0, 1.0],
    [3, 0.9],
    [1, 1.0]
  ],
  IDLE_T = IDLE_SEQ.reduce((a, s) => a + s[1], 0);
function idleFrame(t) {
  t %= IDLE_T;
  for (const [f, d] of IDLE_SEQ) {
    if (t < d) return f;
    t -= d;
  }
  return 0;
}
/* Invencibilidad: 6 tonos arcoiris, cada uno se crea una sola vez al necesitarlo */
function starSprite(id) {
  const st = ((now * 8) | 0) % 6,
    k = 'star' + st + id;
  if (!A[k]) {
    const c = A[id],
      [t, g] = canvas(c.width, c.height);
    g.filter = 'hue-rotate(' + st * 60 + 'deg) brightness(1.3)';
    g.drawImage(c, 0, 0);
    g.filter = 'none';
    A[k] = t;
    IMG[k] = IMG[id];
  }
  return k;
}
function catSprite(p) {
  if (p.dz > 0) return ((now * 3) | 0) % 2 ? 'cat_hurt2' : 'cat_hurt3'; /* aturdido (nivel 3, antes del sueno) */
  if (p.hurtT < 0.14) return 'cat_hurt0';
  if (p.hurtT < 0.34 || (p.hurtT < 0.7 && !p.ground)) return 'cat_hurt1';
  if (!p.ground) {
    if (p.y > 188 && p.vy > 150) return 'cat_fall3';
    if (p.vy > 340) return 'cat_fall' + (((now * 9) | 0) % 3);
    if (p.jt > 0) return 'cat_jump0';
    return p.vy < -110 ? 'cat_jump1' : p.vy < 130 ? 'cat_jump2' : 'cat_jump3';
  }
  if (Math.abs(p.vx) > 12) return 'cat_run' + ((p.ra | 0) % 4);
  if (p.hurtT < 1.1) return p.hurtT < 0.75 ? 'cat_hurt2' : 'cat_hurt3';
  return 'cat_idle' + idleFrame(p.it);
}
/* Raton: correr / derrota (sorpresa, aturdido, estrellas, nube) */
function mouseSprite(m) {
  if (!m.dead) return 'mouse_run' + (((m.at * 9) | 0) % 4);
  const e = 1.1 - m.t;
  return e < 0.12 ? 'mouse_die0' : e < 0.4 ? 'mouse_die1' : e < 0.82 ? 'mouse_die2' : 'mouse_die3';
}
