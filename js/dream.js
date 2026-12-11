'use strict';

/* ===== NIVEL 3 · SECCION 3: EL SUENO =====
   Minijuego de persecucion: el gato corre solo (solo salta, o se desliza con abajo) y lo persiguen
   3 chihuahuas y un raton gigante. Obstaculos con los tilesets de los tres niveles:
   zona 1 (col. 0-69) nivel 1, zona 2 (70-139) nivel 2, zona 3 (140+) nivel 3.
   Chocar con un obstaculo o con pinchos te frena; si te alcanzan o caes a un hueco, el sueno vuelve a empezar.
   La bandera del final termina el nivel. */
const DR_W = 206,
  DR_FLAG = 200, // columna de la bandera
  DR_GAP0 = 105, // ventaja inicial (px)
  DR_GAPMAX = 125, // los perseguidores nunca se quedan mas atras que esto
  DR_V0 = 92, // velocidad de los perseguidores (px/s) al empezar...
  DR_VUP = 14; // ...y cuanto aceleran como maximo (el gato corre a MAXV = 105)
const dZone = i => (i < 70 ? 1 : i < 140 ? 2 : 3);

function dreamBuild(G) {
  const gaps = [
    [59, 60],
    [82, 84],
    [110, 111],
    [135, 137],
    [145, 146],
    [171, 173]
  ];
  let a = 0;
  for (const [g0, g1] of gaps) {
    G(a, g0, 11);
    a = g1 + 1;
  }
  G(a, LW, 11);
  for (let x = 65; x <= 70; x++) T[10][x] = 1; /* escalon */
  for (let x = 178; x <= 184; x++) T[9][x] = T[10][x] = 1; /* tejado alto */
  const top = x => T.findIndex(r => r[x] > 0),
    Cr = (x, n) => {
      const t = top(x);
      for (let k = 1; k <= n; k++) T[t - k][x] = 4;
    },
    Sp = (x, n) => L3.spikes.push({ x: x * 16, y: top(x) * 16 - 9, w: n * 16, h: 12.9, n, spr: 'r3spike' }),
    Pi = x => L3.spikes.push({ x: x * 16 + 3, y: top(x) * 16 - 27, w: 10, h: 28.6, spr: 'r3pillar' }),
    Gk = x => L3.spikes.push({ x: x * 16 + 1, y: top(x) * 16 - 8, w: 30, h: 10.7, spr: 'r3gspk' });
  Cr(16, 1);
  Sp(24, 2);
  Cr(38, 1);
  Cr(39, 1);
  Cr(46, 2);
  Sp(53, 1);
  Cr(76, 1);
  Pi(90);
  Cr(96, 1);
  Cr(97, 2);
  Sp(103, 2);
  Cr(117, 2);
  Sp(123, 1);
  Pi(129);
  Sp(152, 2);
  Pi(159);
  Cr(165, 2);
  Pi(189);
  Gk(194);
  L3.flag = { x: DR_FLAG * 16 + 8, gy: top(DR_FLAG) * 16, t: 0 };
}
function dreamStart() {
  L3.ph = 'dream';
  L3.toDream = 0;
  L3dreamNow = false;
  L3.fin = 1;
  const k = L3.keep || { tm: 0, got: 0, coinsN: 0, kills: 0, lamps: [] };
  tm = k.tm;
  got = k.got;
  kills = k.kills;
  /* las monedas del tejado se conservan solo para el marcador */
  coins = [...Array(k.coinsN)].map((_, i) => ({ x: -9999, y: 0, w: 1, h: 1, ph: 0, got: i < k.got ? 1 : 0 }));
  L3.lamps = k.lamps;
  Object.assign(pl, { x: 32, y: 165, sy: 176, face: 1 });
  L3.cx = pl.x - DR_GAP0;
  L3.ch = [
    { k: 'd', off: 0, ph: 0 },
    { k: 'd', off: -20, ph: 1 },
    { k: 'd', off: -38, ph: 2 },
    { k: 'm', off: -80, ph: 0 }
  ].map(c => Object.assign(c, { x: L3.cx + c.off, y: 176, ty: 176 }));
  msg('¡Un sueño! Te persiguen: salta los obstáculos');
}
/* Direccion de carrera del gato en el sueno (0 mientras esta frenado por un golpe) */
const dreamRun = () => {
  pl.face = 1;
  return pl.kb > 0 ? 0 : 1;
};
function chasersStep(dt, v) {
  L3.cx += v * dt;
  for (const c of L3.ch) {
    c.x = L3.cx + c.off;
    const col = Math.floor(c.x / 16),
      r = col >= 0 && col < LW ? SF[col] : 11;
    if (r >= 0) c.ty = r * 16; /* sobre un hueco siguen a la misma altura: es un sueno */
    c.vy = c.ty - c.y;
    c.y += c.vy * Math.min(1, dt * 12);
  }
}
function dreamCaught(why) {
  L3.ph = 'caught';
  L3.t = 0;
  shk = 0.4;
  msg(why + ' El sueño vuelve a empezar');
  snd(300, 60, 0.5, 'sawtooth');
  return 1;
}
function dreamPost(dt) {
  const p = pl;
  L3.t += dt;
  L3.cx = Math.max(L3.cx, p.x - DR_GAPMAX);
  chasersStep(dt, DR_V0 + Math.min(DR_VUP, L3.t * 0.5));
  if (p.inv <= 0)
    for (const s of L3.spikes)
      if (ov(p, spikeBox(s))) {
        p.kb = 0.35;
        p.vx = -70;
        p.vy = -150;
        p.inv = 0.9;
        p.hurtT = 0;
        shk = 0.2;
        snd(500, 90, 0.2, 'sawtooth');
        msg('¡Ay! Se acercan…');
        break;
      }
  if (p.hitX && p.ground && (p.bump = (p.bump || 0) + dt) > 0.4) {
    p.bump = 0;
    msg('¡Salta el obstáculo!');
  }
  if (p.y > 14 * 16 + 4) return dreamCaught('¡Caíste en un hueco!');
  if (L3.cx + 4 >= p.x) return dreamCaught('¡Te atraparon!');
  if (L3.flag && p.x + p.w >= L3.flag.x - 3) {
    L3.ph = 'end';
    L3.t = 0;
    p.vx = 0;
    msg('¡Bandera! Mishi se despierta…');
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => snd(f, f * 1.02, 0.16, 'triangle'), i * 110));
    return 1;
  }
  return 0;
}

/* ---- Dibujo ---- */
function dreamBg() {
  const s = (a, b) => {
      const t = clamp((cam - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    },
    a2 = s(900, 1250),
    a3 = s(2000, 2350);
  if (a2 < 1) bgLayer('bg1', 0.22, 1);
  if (a2 > 0 && a3 < 1) bgLayer('bgn1', 0.22, a2);
  if (a3 > 0) bgLayer('bg3r1', 0.22, a3);
  /* burbujas de sueno */
  cx.fillStyle = 'rgba(230,210,255,.35)';
  for (let k = 0; k < 9; k++) {
    const x = (((hs(k, 9) % 400) - cam * 0.1 + now * 6) % 420 + 420) % 420,
      y = camYR + ((hs(k, 5) % 130) + Math.sin(now * 0.8 + k) * 8);
    cx.beginPath();
    cx.arc(x - 10, y, 1.5 + (k % 3), 0, 7);
    cx.fill();
  }
}
function dreamDrawBack() {
  const f = L3.flag;
  if (!f) return;
  const on = L3.ph == 'end' || L3.ph == 'done',
    up = on ? Math.min(1, f.t * 2.5) : 0,
    m = IMG.cp_0;
  if (on) {
    cx.globalAlpha = 0.25 + 0.08 * Math.sin(now * 4);
    cx.fillStyle = '#ffd23f';
    cx.beginPath();
    cx.arc(f.x - camR + 4, f.gy - 19, 12, 0, 7);
    cx.fill();
    cx.globalAlpha = 1;
  }
  im(on ? 'cp_' + Math.min(3, 1 + ((up * 3) | 0)) : 'cp_off', f.x - m.ax, f.gy - m.h);
}
function chasersDraw() {
  const sleep = L3.ph == 'end' || L3.ph == 'done';
  for (const c of [...L3.ch].reverse()) {
    if (c.x - camR < -60 || c.x - camR > W / VZ + 60) continue;
    if (c.k == 'm') {
      const f = ((now * 10) | 0) % 4,
        id = sleep ? 'mouse_die3' : 'mouse_run' + f,
        m = IMG[id],
        s = BOSS_S * 1.35;
      cx.drawImage(A['bossT_' + id], c.x - camR - m.ax * s, c.y - m.h * s + 1, m.w * s, m.h * s);
    } else {
      const id = sleep ? 'dogZ_dog_hurt3' : (c.ph == 1 ? 'dogR_' : '') + 'dog_pur' + ((((now * 12) | 0) + c.ph) % 4);
      ent(id, c.x, c.y + 1, false);
    }
  }
}
function chasersFront() {
  const sleep = L3.ph == 'end' || L3.ph == 'done';
  const d = L3.ch[0];
  if (!d) return;
  if (sleep) {
    const k = (now * 1.2) % 3;
    for (const c of L3.ch)
      for (let i = 0; i < 3; i++) {
        const t = (k + i) % 3;
        cx.globalAlpha = 1 - t / 3;
        txt('z', c.x - camR + 4 + t * 4, c.y - 22 - t * 6);
      }
    cx.globalAlpha = 1;
  } else if (L3.ph == 'dream' && pl.x - L3.cx < 55) excl(d.x - camR, d.y - 14, '#ff3b3b', '!!');
}
