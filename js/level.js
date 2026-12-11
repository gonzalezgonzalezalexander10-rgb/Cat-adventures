'use strict';

function reset() {
  chunkClear();
  if (LV == 3) l3Size(); /* nivel 3: mundo alto (patio + tejados) o largo (sueno) */
  else {
    LW = 112;
    LH = 14;
  }
  T = Array.from({ length: LH }, () => Array(LW).fill(0));
  coins = [];
  mice = [];
  const G = (a, b, top = 11) => {
      for (let x = a; x < b; x++) for (let y = top; y < LH; y++) T[y][x] = 1;
    },
    Pl = (x, y, n) => {
      for (let i = 0; i < n; i++) T[y][x + i] = 2;
    },
    C = (x, y) => coins.push({ x: x * 16 + 3, y: y * 16 + 3, w: 10, h: 10, ph: x }),
    CR = (x, y, n) => {
      for (let i = 0; i < n; i++) C(x + i, y);
    },
    M = (x, y, hop = 0) =>
      mice.push({
        hop,
        ht: 0,
        x: x * 16 + 2,
        y: y * 16 - 6,
        w: 12,
        h: 6,
        vx: 0,
        vy: 0,
        dir: -1,
        spd: 22 + x * 0.18,
        dead: 0,
        t: 0,
        at: 0
      });
  miniBoss = null;
  dogs = [];
  pill = null;
  hasPill = 0;
  pj = null;
  aim.press = 0;
  alertT = 0;
  /* Mini boss inicial: vive en una arena (ax0..ax1, en px) de la que no sale. Estados: patrol, bark, chase, tired, lost, hurt, groggy, asleep */
  const MB = (x, t0, t1, dir = -1) => {
    const n = dogs.length + 1;
    dogs.push(
      (miniBoss = {
        id: 'miniboss_inicial_' + n,
        name: 'Chihuahua ' + n,
        x: x * 16,
        y: T.findIndex(r => r[x] == 1) * 16 - 11,
        w: 16,
        h: 11,
        vx: 0,
        vy: 0,
        dir,
        s: 'patrol',
        st: 0,
        at: 0,
        hp: MB_HP,
        rage: 0,
        it: 0,
        jc: 0,
        cool: 0,
        stuck: 0,
        gt: 0,
        grace: 0,
        ax0: t0 * 16 + 6,
        ax1: t1 * 16 - 6
      })
    );
  };
  if (LV == 3) build3(G, Pl, C, CR, M);
  else if (LV == 2) {
    G(0, 18);
    G(21, 38);
    G(38, 50, 10);
    G(54, 72);
    G(76, 90, 10);
    G(93, 112);
    Pl(19, 9, 1);
    Pl(24, 8, 2);
    Pl(28, 5, 3);
    Pl(41, 8, 2);
    Pl(45, 6, 3);
    Pl(51, 8, 2);
    Pl(57, 8, 2);
    Pl(61, 5, 3);
    Pl(66, 8, 2);
    Pl(73, 9, 2);
    Pl(91, 8, 1);
    Pl(97, 8, 3);
    Pl(103, 7, 3);
    CR(5, 10, 3);
    C(19, 8);
    CR(24, 7, 2);
    C(28, 4);
    C(30, 4);
    CR(41, 7, 2);
    CR(45, 5, 3);
    CR(51, 7, 2);
    CR(57, 7, 2);
    CR(61, 4, 3);
    CR(66, 7, 2);
    CR(73, 8, 2);
    CR(78, 9, 3);
    C(91, 7);
    CR(97, 7, 3);
    CR(103, 6, 3);
    CR(96, 10, 2);
    M(10, 11);
    M(44, 10, 1);
    M(81, 10);
    M(99, 11, 1);
    M(105, 11);
    MB(32, 21, 50);
    MB(46, 21, 50, 1);
    pill = { x: 29 * 16 + 2, y: 4 * 16 + 4, w: 12, h: 10, got: 0 };
    for (let y = 3; y < 11; y++) T[y][93] = 3;
  } else {
    G(0, 20);
    G(23, 40);
    G(40, 52, 10);
    G(52, 60, 9);
    G(65, 85);
    G(90, 112);
    Pl(26, 8, 4);
    Pl(62, 9, 2);
    Pl(68, 8, 3);
    Pl(73, 6, 3);
    Pl(78, 8, 3);
    Pl(86, 10, 1);
    Pl(88, 9, 1);
    Pl(95, 8, 3);
    Pl(100, 6, 3);
    Pl(105, 8, 3);
    CR(6, 10, 3);
    C(12, 9);
    C(13, 8);
    C(14, 9);
    C(21, 8);
    CR(26, 7, 4);
    CR(35, 10, 2);
    CR(41, 9, 3);
    C(47, 8);
    C(48, 8);
    CR(53, 8, 3);
    C(57, 7);
    C(62, 8);
    C(63, 8);
    CR(66, 10, 2);
    CR(68, 7, 3);
    CR(73, 5, 3);
    CR(78, 7, 3);
    C(83, 10);
    C(86, 9);
    C(88, 8);
    CR(92, 10, 2);
    CR(95, 7, 3);
    CR(100, 5, 3);
    CR(105, 7, 3);
    M(15, 11);
    M(31, 11, 1);
    M(44, 10);
    M(55, 9, 1);
    M(70, 11);
    M(76, 11, 1);
    M(81, 11);
    for (let y = 4; y < 11; y++) T[y][90] = 3;
  }
  SF = [...Array(LW)].map((_, x) => T.findIndex(r => r[x] > 0));
  GS = [];
  {
    let sg = 0;
    for (let x = 0; x < LW; x++) {
      if (x > 0 && T[LH - 1][x] && !T[LH - 1][x - 1]) sg++;
      GS[x] = LV == 2 && sg % 2 == 0;
    }
  }
  ex = { x: 109 * 16, y: SF[109] * 16 - 32, w: 16, h: 32 };
  if (LV == 3) ex = l3Exit();
  pl = {
    x: 32,
    y: 165,
    sy: 176,
    w: 12,
    h: 11,
    vx: 0,
    vy: 0,
    face: 1,
    ground: 1,
    inv: 0,
    kb: 0,
    coy: 0,
    lives: 3,
    hurtT: 9,
    jt: 0,
    ra: 0,
    it: 0,
    sl: 0,
    slT: 0,
    star: 0
  };
  key = { x: (LV == 2 ? 46 : 74) * 16 + 1, y: 68, w: 14, h: 9 };
  fish = { x: (LV == 2 ? 80 : 50) * 16 + 2, y: 128, w: 12, h: 8, got: 0 };
  lever = { x: (LV == 2 ? 85 : 80) * 16 + 4, y: LV == 2 ? 144 : 160, w: 8, h: 16, on: 0 };
  boss = {
    x: 102 * 16,
    y: 162,
    w: 28,
    h: 14,
    vx: 0,
    vy: 0,
    dir: -1,
    spd: 35,
    hp: 3,
    it: 0,
    safe: 0,
    at: 0,
    ht: 0,
    t: 0
  };
  if (LV >= 2) {
    boss.hp = 0;
    boss.t = 0;
  }
  hasKey = 0;
  NEED = 0;
  shk = 0;
  safe = { x: 32, y: 165 };
  spawn = { x: 32, y: 165, sy: 176 };
  cps = (LV == 3 ? l3Cps() : LV == 2 ? [60] : [71]).map(t => ({
    cx: t * 16 + 8,
    gy: T.findIndex(r => r[t] == 1) * 16,
    on: 0,
    t: 0
  })); /* columnas de suelo sin plataformas ni monedas encima */
  got = 0;
  kills = 0;
  tm = 0;
  cam = 0;
  camY = LH * 16 - H / Z;
  toast = ['', 0];
  if (LV == 3) l3Start(); /* coloca al gato, quita llave/pez/palanca y ajusta la camara */
}
