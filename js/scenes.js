'use strict';

function menuScene() {
  cam = now * 40;
  begin();
  bg();
  const a = Math.floor(cam / 16);
  for (let i = a - 2; i <= a + 27; i++) {
    const h = hs(i, 3);
    if (h % 7 == 1) im('tile_bush' + [0, 1, 3, 4, 6, 2, 5][h % 7], i * 16 - 1, 164, 17, 17);
    else if (h % 11 == 4) im('tile_stone' + [1, 3, 5][h % 3], i * 16 + 2, 168, 11, 11);
  }
  for (let i = a - 1; i <= a + 27; i++) {
    const m = IMG.tile_top0,
      id = hs(i) % 5 == 0 ? 'tile_top5' : 'tile_top0';
    im(id, i * 16 + (16 - m.w) / 2, 176 + 16 - m.h);
    im('tile_dirt' + [0, 0, 1, 2, 4, 5][hs(i, 1) % 6], i * 16, 192);
    im('tile_stone' + (hs(i, 2) % 7), i * 16, 208);
  }
  ent('mouse_run' + (((now * 9) | 0) % 4), 250 + camR, 176, false);
  ent('cat_run' + (((now * 9) | 0) % 4), 150 + camR, 176, false);
}
/* Escenario estatico (suelo, plataformas, arbustos, reja) pintado una sola vez en bloques de 8 columnas y luego solo copiado: ~3 drawImage por fotograma en vez de ~150 */
const CW = 8,
  CPX = CW * 16,
  NCH = Math.ceil(LW / CW),
  CH = new Map();
const chunkClear = () => CH.clear();
function buildChunk(k) {
  const q = BS * Z,
    [c, g] = canvas(Math.round(CPX * q), Math.round(LH * 16 * q));
  g.imageSmoothingQuality = 'low';
  g.setTransform(q, 0, 0, q, 0, 0);
  const sx = cx,
    sr = camR;
  cx = g;
  camR = k * CPX;
  const a = Math.max(0, k * CW - 4),
    b = Math.min(LW - 2, k * CW + CW + 3);
  decor(Math.max(1, a), b);
  for (let i = a; i <= b; i++)
    for (let y = 0; y < LH; y++)
      if (T[y][i] == 1) tile(i, y, 1);
      else if (T[y][i] == 3) gate(i, y);
  platforms(a, b);
  cx = sx;
  camR = sr;
  return c;
}
function worldStatic() {
  const vw = W / Z,
    k0 = Math.max(0, Math.floor(cam / CPX)),
    k1 = Math.min(NCH - 1, Math.floor((cam + vw) / CPX));
  for (let k = k0; k <= k1; k++) {
    let c = CH.get(k);
    if (!c) {
      c = buildChunk(k);
      CH.set(k, c);
    }
    cx.drawImage(c, k * CPX - camR, 0, CPX, LH * 16);
  }
  for (const k of [k1 + 1, k0 - 1, k1 + 2, k0 - 2]) {
    if (k >= 0 && k < NCH && !CH.has(k)) {
      CH.set(k, buildChunk(k));
      break;
    }
  } /* prepara un bloque por fotograma por delante/detras */
  for (const k of [...CH.keys()]) if (k < k0 - 2 || k > k1 + 3) CH.delete(k);
}
function level() {
  begin(Z);
  warm();
  bg();
  const a = Math.max(0, Math.floor(cam / 16) - 3),
    b = Math.min(LW - 2, Math.floor((cam + W) / 16) + 3);
  worldStatic();
  door();
  drawCps();
  items();
  for (const c of coins) coin(c);
  drawMiniBoss();
  for (const m of mice) {
    if (m.dead && m.t <= 0) continue;
    cx.globalAlpha = m.dead ? clamp(m.t / 0.35, 0, 1) : 1;
    {
      const ms = mouseSprite(m);
      ent(m.hop ? 'hop_' + ms : ms, m.x + m.w / 2, m.y + m.h, m.dir < 0);
    }
    cx.globalAlpha = 1;
  }
  const p = pl;
  if (p.sl) {
    cx.fillStyle = 'rgba(255,241,208,.6)';
    for (let k = 0; k < 3; k++) {
      cx.beginPath();
      cx.arc(p.x + p.w / 2 - p.face * (6 + k * 5) - camR, p.y + p.h - 2 - k, 2 + k * 0.6, 0, 7);
      cx.fill();
    }
  }
  {
    const cs = catSprite(p);
    if (!(p.inv > 0 && p.hurtT > 0.9 && ((now * 12) | 0) % 2))
      ent(p.star > 0 ? starSprite(cs) : cs, p.x + p.w / 2, p.y + p.h, p.face < 0);
  }
  if (hasPill && st == 'play' && aim.on && (!aim.touch || aim.press)) {
    const pts = guide();
    cx.fillStyle = '#9be564';
    cx.strokeStyle = '#2a1b2e';
    cx.lineWidth = 0.5;
    pts.forEach((q, i) => {
      if (i % 2) return;
      cx.globalAlpha = 1 - (i / pts.length) * 0.7;
      cx.beginPath();
      cx.arc(q[0] - camR, q[1], 1.3, 0, 7);
      cx.fill();
      cx.stroke();
    });
    cx.globalAlpha = 1;
    const t = aimW();
    cx.strokeStyle = '#9be564';
    cx.lineWidth = 0.8;
    cx.beginPath();
    cx.arc(t.x - camR, t.y, 3, 0, 7);
    cx.moveTo(t.x - camR - 5, t.y);
    cx.lineTo(t.x - camR + 5, t.y);
    cx.moveTo(t.x - camR, t.y - 5);
    cx.lineTo(t.x - camR, t.y + 5);
    cx.stroke();
  }
  if (pj) {
    cx.save();
    cx.translate(pj.x - camR, pj.y);
    cx.rotate(pj.a);
    const cap = () => {
      cx.beginPath();
      cx.moveTo(-3, -3);
      cx.lineTo(3, -3);
      cx.arc(3, 0, 3, -Math.PI / 2, Math.PI / 2);
      cx.lineTo(-3, 3);
      cx.arc(-3, 0, 3, Math.PI / 2, Math.PI * 1.5);
      cx.closePath();
    };
    cap();
    cx.fillStyle = '#fff1d0';
    cx.fill();
    cx.save();
    cap();
    cx.clip();
    cx.fillStyle = '#6ec1ff';
    cx.fillRect(-7, -4, 7, 8);
    cx.restore();
    cap();
    cx.strokeStyle = '#2a1b2e';
    cx.lineWidth = 1;
    cx.stroke();
    cx.restore();
  }
  if (dbg) dbgDraw(a, b);
  cx.setTransform(BS, 0, 0, BS, 0, 0);
  Q = BS;
  hud();
  if (dbg)
    txt(
      'F2: jugador verde, ratones rojo, zona de salto naranja, monedas amarillo, suelo azul, salida rosa',
      6,
      H - 12
    );
}
