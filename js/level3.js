'use strict';

/* ===== NIVEL 3: LA CASA Y LOS TEJADOS =====
   Seccion 1: patio de la casa (fondo «Nivel 3 imagen 1»). Al apagar la lampara del patio llega el ascensor.
   Seccion 2: tejados (fondos «Nivel 3 imagen 2/3»): saltos, pinchos, acantilados y plataformas moviles.
              Hay que apagar TODAS las lamparas; luego la puerta lleva al sueno.
   Seccion 3: el sueno (dream.js).
   Tipos de casilla del nivel 3: 1 tejado/suelo, 2 tablon flotante, 4 caja, 5 solido invisible (patio), 6 chimenea (2x2) */
const L3 = {
  ph: 'play', // play | stun | fade | dream | caught | end | done
  t: 0,
  fin: 0,
  dream: 0,
  toDream: 0,
  keep: null,
  lamps: [],
  spikes: [],
  movers: [],
  ch: [],
  col: [],
  safe: null,
  flag: null,
  cx: 0
};
let L3dreamNow = false; /* menu de desarrollador: empezar en el sueno */
const R3_W = 168, // ancho de los tejados (columnas)
  R3_LH = 28, // alto del mundo: filas 0-13 tejados, filas 14-27 patio
  R3_WALL = 21, // primera columna del tejado (a su izquierda esta el ascensor)
  R3_YARD = 26 * 16; // suelo del patio (px)

const l3Ready = () => L3.lamps.length > 0 && L3.lamps.every(l => !l.on);

/* Variantes de color (se generan una vez en build(), assets.js) */
function tints3() {
  const tint = (id, f, base) => {
    const c = A[base],
      [t, g] = canvas(c.width, c.height);
    g.filter = f;
    g.drawImage(c, 0, 0);
    g.filter = 'none';
    A[id] = t;
    IMG[id] = IMG[base];
  };
  tint('r3body2', 'hue-rotate(95deg) saturate(1.2)', 'r3body1');
  tint('r3body3', 'hue-rotate(-95deg)', 'r3body0');
  tint('r3body4', 'saturate(.15) brightness(1.15)', 'r3body0');
  tint('l2lampOff', 'brightness(.45) saturate(.25)', 'l2lamp');
}

function l3Size() {
  L3.dream = L3.toDream || L3dreamNow ? 1 : 0;
  LW = L3.dream ? DR_W : R3_W;
  LH = L3.dream ? 14 : R3_LH;
}

/* Construye el mapa (lo llama reset() en level.js) */
function build3(G, Pl, C, CR, M) {
  L3.lamps = [];
  L3.spikes = [];
  L3.movers = [];
  L3.ch = [];
  L3.flag = null;
  if (L3.dream) return dreamBuild(G);
  const top = x => T.findIndex(r => r[x] > 0),
    B = (a, b, t) => {
      for (let x = a; x <= b; x++) for (let y = t; y < 14; y++) T[y][x] = 1;
    },
    S = (x, n) => L3.spikes.push({ x: x * 16, y: top(x) * 16 - 9, w: n * 16, h: 12.9, n, spr: 'r3spike' }),
    Lm = x => L3.lamps.push({ x: x * 16 + 8, y: top(x) * 16, on: 1, t: 0, yard: top(x) > 14 }),
    Hm = (a, b, row, spd = 30) =>
      L3.movers.push({ k: 'h', x: a * 16, y: row * 16, w: 32, h: 8, x0: a * 16, x1: b * 16 - 32, dir: 1, spd }),
    Ch = (x, row) => {
      for (let y = row; y < row + 2; y++) T[y][x] = T[y][x + 1] = 6;
    };
  /* --- Seccion 1: patio (suelo y pared invisibles: se ve la imagen de la casa) --- */
  for (let x = 0; x < R3_WALL; x++) for (let y = 26; y < R3_LH; y++) T[y][x] = 5;
  for (let y = 14; y < R3_LH; y++) T[y][R3_WALL] = T[y][R3_WALL + 1] = 5;
  Lm(12);
  CR(4, 25, 3);
  /* El ascensor: espera arriba hasta que se apaga la lampara del patio */
  L3.movers.push({ k: 'e', x: 18 * 16, y: 9 * 16, w: 48, h: 8, y0: 9 * 16, y1: R3_YARD, s: 'idle' });
  /* --- Seccion 2: tejados (fila superior de cada edificio, hasta la fila 13) --- */
  B(21, 30, 9);
  B(33, 38, 8);
  B(39, 44, 10);
  B(49, 56, 8);
  B(60, 64, 9);
  B(71, 78, 7);
  B(79, 82, 9);
  B(83, 86, 11);
  B(91, 98, 8);
  B(102, 104, 6);
  B(108, 115, 8);
  B(122, 128, 9);
  B(131, 132, 8);
  B(135, 136, 6);
  B(139, 140, 8);
  B(144, 150, 9);
  B(155, R3_W - 1, 8);
  /* los pinchos van antes que los tablones: se apoyan en el tejado, no encima del tablon */
  S(41, 2);
  S(62, 1);
  S(83, 4);
  S(110, 1);
  S(113, 1);
  S(146, 2);
  Ch(52, 6);
  Pl(58, 7, 1);
  Pl(83, 7, 4);
  Pl(146, 6, 2);
  Hm(45, 49, 9);
  Hm(65, 71, 8, 34);
  Hm(87, 91, 9);
  Hm(116, 122, 8, 38);
  Hm(151, 155, 8);
  [27, 55, 85, 115, 136, 159].forEach(Lm);
  CR(23, 8, 3);
  C(52, 5);
  C(53, 5);
  C(58, 6);
  C(62, 6);
  CR(66, 6, 3);
  CR(83, 6, 2);
  CR(102, 5, 3);
  CR(118, 6, 3);
  CR(131, 7, 2);
  CR(146, 5, 2);
  C(152, 6);
  M(36, 8);
  M(76, 7, 1);
  M(93, 8, 1);
  M(97, 8);
  M(125, 9);
  M(158, 8);
}
const l3Exit = () =>
  L3.dream ? { x: -400, y: 0, w: 16, h: 32 } : { x: 163 * 16, y: SF[163] * 16 - 32, w: 16, h: 32 };
const l3Cps = () => (L3.dream ? [] : [74, 125]);

/* Ultimos ajustes tras reset(): colores de los edificios, gato, camara */
function l3Start() {
  hasKey = 1;
  fish.got = 1;
  lever.on = 1;
  lever.x = -500;
  L3.t = 0;
  L3.fin = 0;
  L3.col = [];
  let seg = 0;
  for (let x = 0; x < LW; x++) {
    if (x > 0 && SF[x] != SF[x - 1]) seg++;
    L3.col[x] = hs(seg, 77) % 5;
  }
  if (L3.dream) dreamStart();
  else {
    L3.ph = 'play';
    L3.keep = null;
    Object.assign(pl, { x: 40, y: R3_YARD - 11, sy: R3_YARD });
    msg('Apaga todas las lámparas 💡 Empieza por la del patio');
  }
  spawn = { x: pl.x, y: pl.y, sy: pl.sy };
  safe = { x: pl.x, y: pl.y };
  L3.safe = { x: pl.x, y: pl.y };
  snapCam();
}

/* Camara: [x0, x1, y0, y1]. En el patio no pasa de la pared; en los tejados no baja al vacio */
function l3CamBox(vw, vh, x1, y1) {
  if (L3.dream) return [0, x1, 0, y1];
  const yard = pl.x < R3_WALL * 16 + 8 && pl.y + pl.h > 14 * 16 - 8;
  return yard ? [0, R3_WALL * 16 - vw, 0, y1] : [0, x1, 0, 14 * 16 - vh];
}

/* ---- Fases especiales (devuelve 1 si consume el fotograma) ---- */
function l3Phase(dt) {
  const ph = L3.ph;
  if (ph == 'play') return 0;
  if (ph == 'dream') {
    if (L3.fin > 0) L3.fin -= dt * 1.1;
    return 0;
  }
  L3.t += dt;
  if (ph == 'stun') {
    pl.dz = 1;
    pl.vx = 0;
    if (L3.t > 2.4) {
      L3.ph = 'fade';
      L3.t = 0;
      snd(600, 200, 1, 'sine');
    }
  } else if (ph == 'fade') {
    if (L3.t > 1.1) startDream();
  } else if (ph == 'caught') {
    chasersStep(dt, 70);
    if (L3.t > 1.5) startDream();
  } else if (ph == 'end') {
    pl.vx = 0;
    pl.it += dt;
    if (L3.flag) L3.flag.t += dt;
    if (L3.t > 2.2) {
      L3.ph = 'done';
      win();
    }
  }
  return 1;
}
/* Puerta del tejado con todas las lamparas apagadas: el gato se marea y se duerme */
function l3Door() {
  L3.ph = 'stun';
  L3.t = 0;
  pl.dz = 1;
  pl.vx = 0;
  msg('¡Uf! Mishi está mareado de tanto saltar…');
  snd(400, 120, 0.6, 'triangle');
}
function startDream() {
  if (!L3.keep)
    L3.keep = { tm, got, coinsN: coins.length, kills, lamps: L3.lamps.map(l => ({ on: l.on })) };
  L3.toDream = 1;
  reset();
}

/* ---- Plataformas moviles ---- */
function elevStep(m, dt) {
  const p = pl,
    yard = p.y > 15 * 16;
  if (m.s == 'down') {
    m.y = Math.min(m.y1, m.y + 75 * dt);
    if (m.y >= m.y1) m.s = 'wait';
  } else if (m.s == 'wait') {
    if (p.onP === m) {
      m.s = 'up';
      snd(200, 400, 0.4, 'triangle');
    }
  } else if (m.s == 'up') {
    m.y = Math.max(m.y0, m.y - 62 * dt);
    if (m.y <= m.y0) m.s = 'top';
  } else if (m.s == 'top' && yard && p.onP !== m && p.ground) m.s = 'down';
}
function l3Pre(dt) {
  const p = pl;
  for (const m of L3.movers) {
    const ox = m.x,
      oy = m.y;
    if (m.k == 'h') {
      m.x += m.dir * m.spd * dt;
      if (m.x < m.x0) {
        m.x = m.x0;
        m.dir = 1;
      } else if (m.x > m.x1) {
        m.x = m.x1;
        m.dir = -1;
      }
    } else elevStep(m, dt);
    m.dx = m.x - ox;
    m.dy = m.y - oy;
    if (p.onP === m) {
      if (m.dx) moveX(p, m.dx);
      p.y += m.dy;
    }
  }
}
function l3Land() {
  const p = pl;
  p.onP = null;
  if (p.vy < 0) return;
  for (const m of L3.movers) {
    if (p.x + p.w <= m.x + 1 || p.x >= m.x + m.w - 1) continue;
    if (p.pb <= m.y + 1.5 && p.y + p.h >= m.y) {
      p.y = m.y - p.h;
      p.vy = 0;
      p.ground = 1;
      p.onP = m;
      return;
    }
  }
}

/* ---- Pinchos, lamparas y caidas ---- */
const spikeBox = s =>
  s.spr == 'r3pillar'
    ? { x: s.x + 1.5, y: s.y + 2, w: s.w - 3, h: s.h - 2 }
    : { x: s.x + 2, y: s.y + 1, w: s.w - 4, h: Math.min(s.h - 2, 9) };
function l3Ouch(fall) {
  const p = pl;
  shk = 0.25;
  snd(fall ? 300 : 500, 90, 0.25, 'sawtooth');
  p.onP = null;
  if (lose()) {
    L3.safe = { x: safe.x, y: safe.y };
    return 1;
  }
  Object.assign(p, { x: L3.safe.x, y: L3.safe.y, vx: 0, vy: 0, inv: 1.5, hurtT: 0, kb: 0 });
  if (!fall) msg('¡Pinchos! Cuidado');
  return 1;
}
function l3Post(dt) {
  if (L3.dream) return dreamPost(dt);
  const p = pl;
  /* posicion segura: suelo firme, sin plataforma movil y lejos de los pinchos */
  if (p.ground && !p.onP) {
    const ty = Math.floor((p.y + p.h + 1) / 16),
      firm = solid(Math.floor((p.x + 2) / 16), ty) && solid(Math.floor((p.x + p.w - 2) / 16), ty),
      near = L3.spikes.some(s => p.x + p.w > s.x - 20 && p.x < s.x + s.w + 20 && Math.abs(s.y + 9 - p.sy) < 20);
    if (firm && !near) L3.safe = { x: p.x, y: p.y };
  }
  safe = L3.safe;
  if (p.inv <= 0) for (const s of L3.spikes) if (ov(p, spikeBox(s))) return l3Ouch(0);
  if (p.x > R3_WALL * 16 - 2 && p.y > 14 * 16 + 6) return l3Ouch(1); /* caida entre tejados */
  for (const L of L3.lamps) {
    if (L.on) {
      if (ov(p, { x: L.x - 6, y: L.y - 26, w: 12, h: 26 })) {
        L.on = 0;
        L.t = 1;
        const n = L3.lamps.filter(q => !q.on).length;
        snd(1200, 300, 0.12, 'square');
        setTimeout(() => snd(180, 90, 0.2, 'triangle'), 90);
        if (L.yard) {
          const e = L3.movers.find(m => m.k == 'e');
          if (e && e.s == 'idle') e.s = 'down';
          msg('¡Lámpara apagada! Llega una plataforma: súbete');
        } else
          msg(
            n == L3.lamps.length
              ? '¡Todas las lámparas apagadas! Ve a la puerta'
              : '¡Lámpara apagada! ' + n + ' / ' + L3.lamps.length
          );
      }
    } else if (L.t > 0) L.t -= dt;
  }
  return 0;
}

/* ---- Dibujo del mundo ---- */
function tile3(i, y, t) {
  const x = i * 16,
    yy = y * 16,
    h = hs(i, y);
  if (t == 5) return;
  if (t == 6) {
    if ((y == 0 || T[y - 1][i] != 6) && (i == 0 || T[y][i - 1] != 6)) im('r3chim', x, yy, 32, 32);
    return;
  }
  const z = L3.dream ? dZone(i) : 3;
  if (t == 4) {
    if (z == 1) im('tile_wood' + [1, 3, 2][h % 3], x, yy);
    else if (z == 2) {
      if (h % 3 == 0) im('l2barrel', x + 1.6, yy);
      else im('l2crate', x, yy);
    } else im('r3crate', x, yy);
    return;
  }
  const top = y == 0 || T[y - 1][i] == 0 || T[y - 1][i] == 2;
  if (z == 1) {
    const sv = LV;
    LV = 1; /* suelo del nivel 1 tal cual */
    tile(i, y, 1);
    LV = sv;
    return;
  }
  if (z == 2) {
    if (top) im('l2top' + (h & 1), x, yy - 2.4, 16, 18.4);
    else im(y == LH - 1 ? 'l2cob' : 'l2brick' + (h & 1), x, yy);
    return;
  }
  const c = L3.col[i] || 0;
  im('r3body' + c, x, yy);
  const d = y - SF[i];
  if (d > 0) {
    cx.fillStyle = 'rgba(10,8,30,' + Math.min(0.6, d * 0.12) + ')';
    cx.fillRect(x - camR, yy, 16, 16);
  }
  if (top) {
    const m = IMG['r3cap' + c];
    im('r3cap' + c, x - 1, yy - 3, 18, m.h);
  }
}
function platforms3(a, b) {
  for (let y = 0; y < LH; y++)
    for (let i = a; i <= b; i++) {
      if (T[y][i] != 2 || (i > 0 && T[y][i - 1] == 2)) continue;
      let n = 1;
      while (i + n < LW && T[y][i + n] == 2) n++;
      im('r3plat', i * 16 - 1, y * 16 - 1, n * 16 + 2, 12);
    }
}
function decor3(a, b) {
  for (let i = a; i <= b; i++) {
    if (SF[i] < 0 || T[SF[i]][i] != 1) continue;
    const y = SF[i] * 16;
    if (!(SF[i - 1] == SF[i] && SF[i + 1] == SF[i])) continue;
    const h = hs(i, 7),
      z = L3.dream ? dZone(i) : 3;
    if (z == 1) {
      if (h % 9 == 2) im('tile_bush' + [0, 1, 3, 4, 6, 2, 5][h % 7], i * 16 - 1, y - 12, 17, 17);
      else if (h % 13 == 5) im('tile_stone' + [1, 3, 5][h % 3], i * 16 + 2, y - 8, 11, 11);
    } else if (z == 2) {
      if (h % 10 == 3) im('l2barrel', i * 16 + 3, y - 13, 10.4, 13);
    } else if (h % 11 == 3 && !L3.lamps.some(l => Math.abs(l.x - i * 16 - 8) < 30))
      im('r3dorm', i * 16 - 3, y - 20, 22, 23);
  }
}
function star5(x, y, r, c) {
  cx.fillStyle = c;
  cx.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = (k * Math.PI) / 5 - Math.PI / 2,
      q = k & 1 ? r * 0.45 : r;
    cx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  cx.fill();
}
/* Detras del gato: lamparas, pinchos, plataformas moviles (y en el sueno, la bandera) */
function l3Draw() {
  const vw = W / VZ,
    vis = (x, w) => x + w - camR > -40 && x - camR < vw + 40;
  if (L3.dream) dreamDrawBack();
  else
    for (const L of L3.lamps) {
      if (!vis(L.x, 0)) continue;
      if (L.on) {
        const gx = L.x - camR + 1,
          gy = L.y - 23,
          a = 0.32 + 0.06 * Math.sin(now * 9 + L.x),
          g = cx.createRadialGradient(gx, gy, 1, gx, gy, 26);
        g.addColorStop(0, 'rgba(255,214,120,' + a + ')');
        g.addColorStop(1, 'rgba(255,214,120,0)');
        cx.save();
        cx.globalCompositeOperation = 'lighter';
        cx.fillStyle = g;
        cx.fillRect(gx - 26, gy - 26, 52, 52);
        cx.restore();
      }
      im(L.on ? 'l2lamp' : 'l2lampOff', L.x - 5, L.y - 27.2);
      if (!L.on && L.t > 0) {
        const k = 1 - L.t;
        cx.globalAlpha = L.t * 0.7;
        cx.fillStyle = '#b9b3c9';
        for (let j = 0; j < 3; j++) {
          cx.beginPath();
          cx.arc(L.x - camR + 1 + Math.sin(k * 6 + j) * 3, L.y - 26 - k * 14 - j * 4, 1.5 + k * 2, 0, 7);
          cx.fill();
        }
        cx.globalAlpha = 1;
      }
    }
  for (const s of L3.spikes) {
    if (!vis(s.x, s.w)) continue;
    if (s.spr == 'r3spike') for (let k = 0; k < s.n; k++) im('r3spike', s.x + k * 16, s.y);
    else im(s.spr, s.x, s.y);
  }
  for (const m of L3.movers) {
    if (!vis(m.x, m.w)) continue;
    if (m.k == 'e') {
      cx.strokeStyle = '#2a2340';
      cx.lineWidth = 0.8;
      cx.beginPath();
      for (const rx of [m.x + 5, m.x + m.w - 5]) {
        cx.moveTo(rx - camR, m.y);
        cx.lineTo(rx - camR, m.y0 - 34);
      }
      cx.stroke();
      im('r3slab', m.x - 6, m.y0 - 40, m.w + 12, 8);
      im('r3plank', m.x, m.y, m.w, m.h);
    } else im('r3slab', m.x, m.y - 1, m.w, m.h + 1);
  }
}
/* k=0: delante del mundo y detras del gato; k=1: encima del gato */
function l3DrawFront(k) {
  if (k == 0) {
    if (L3.dream) chasersDraw();
    return;
  }
  if (L3.ph == 'stun') {
    const p = pl;
    for (let j = 0; j < 3; j++) {
      const a = now * 5 + j * 2.09;
      star5(p.x + p.w / 2 - camR + Math.cos(a) * 8, p.y - 9 + Math.sin(a) * 2.5, 2.2, '#ffd23f');
    }
  }
  if (L3.dream) chasersFront();
}
/* Fondo: tejados en parallax arriba, imagen de la casa en el patio; el sueno tiene el suyo */
function bg3() {
  const vh = H / VZ,
    y0 = camYR;
  cx.fillStyle = '#10143a';
  cx.fillRect(0, y0, W, vh + 1);
  if (L3.dream) return dreamBg();
  if (y0 < 226) {
    const t = clamp((cam - 1950) / 450, 0, 1),
      a = t * t * (3 - 2 * t);
    if (a < 1) bgLayer('bg3r1', 0.28, 1);
    if (a > 0) bgLayer('bg3r2', 0.28, a);
  }
  if (y0 + vh > 228) cx.drawImage(A.bg3h, -camR, 228, IMG.bg3h.w, IMG.bg3h.h);
}

/* HUD propio del nivel 3 (devuelve 1) */
let VIG = null;
function hud3() {
  const p = pl,
    D = L3.dream;
  if (D) {
    cx.fillStyle = 'rgba(120,60,210,.16)';
    cx.fillRect(0, 0, W, H);
    if (!VIG) {
      VIG = cx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
      VIG.addColorStop(0, 'rgba(30,10,60,0)');
      VIG.addColorStop(1, 'rgba(30,10,60,.75)');
    }
    cx.fillStyle = VIG;
    cx.fillRect(0, 0, W, H);
  }
  cx.fillStyle = 'rgba(42,27,46,.5)';
  cx.fillRect(3, 3, 84, D ? 28 : 55);
  let y = 6;
  if (!D) {
    for (let i = 0; i < 3; i++) cx.drawImage(A[i < p.lives ? 'heart' : 'heart_e'], 6 + i * 10, y, 9, 8);
    y += 11;
  }
  const c = IMG.coin;
  cx.drawImage(A.coin, 6, y, c.w * 0.9, c.h * 0.9);
  txt(got + ' / ' + coins.length, 19, y + 1);
  y += 12;
  const lm = L3.lamps,
    off = lm.filter(l => !l.on).length;
  cx.drawImage(A[off == lm.length && lm.length ? 'l2lampOff' : 'l2lamp'], 8, y - 1, 4.5, 12.2);
  txt(off + ' / ' + lm.length + ' lámparas', 19, y);
  if (!D) {
    const mo = IMG.mouse_run0;
    cx.drawImage(A.mouse_run0, 5, y + 13, mo.w * 0.8, mo.h * 0.8);
    txt(kills + ' ratones', 22, y + 13);
  }
  if (D && L3.flag) {
    const bx = W / 2 - 80,
      f = L3.flag.x,
      pc = clamp(p.x / f, 0, 1),
      cc = clamp(L3.cx / f, 0, 1);
    cx.fillStyle = 'rgba(42,27,46,.6)';
    cx.fillRect(bx - 2, 6, 164, 9);
    cx.fillStyle = '#9b7be6';
    cx.fillRect(bx, 8, 160 * pc, 5);
    cx.fillStyle = '#e05a4a';
    cx.fillRect(bx + 160 * cc - 1, 6, 3, 9);
    cx.fillStyle = '#ffd23f';
    cx.fillRect(bx + 160 * pc - 1.5, 5, 3, 11);
    txt('¡Corre hasta la bandera!', W / 2, 17, 'center');
  }
  txt(fm(tm), W - 6, 6, 'right');
  if (toast[1] > 0) txt(toast[0], W / 2, D ? 40 : 60, 'center');
  if (L3.ph == 'stun') txt('Mishi está mareado…', W / 2, H - 30, 'center');
  let fa = 0;
  if (L3.ph == 'fade') fa = clamp(L3.t / 1.1, 0, 1);
  if (D && L3.fin > 0) fa = Math.max(fa, L3.fin);
  if (fa > 0) {
    cx.fillStyle = 'rgba(26,15,51,' + fa + ')';
    cx.fillRect(0, 0, W, H);
    if (L3.ph == 'fade') txt('Zzz… Mishi se queda dormido', W / 2, H / 2 - 8, 'center');
  }
  if (L3.ph == 'caught') {
    cx.fillStyle = 'rgba(224,90,74,' + 0.3 * clamp(1 - L3.t / 1.5, 0, 1) + ')';
    cx.fillRect(0, 0, W, H);
  }
  return 1;
}
