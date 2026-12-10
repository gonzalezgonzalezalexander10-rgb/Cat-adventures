'use strict';

/* Suelo: hierba (con esquinas), tierra, piedra en el fondo; plataformas: madera (1 bloque) o islas flotantes */
function tileTop(i, y) {
  const l = i > 0 && T[y][i - 1] == 0,
    r = i < LW - 1 && T[y][i + 1] == 0,
    h = hs(i, y);
  if (l && !r) return h & 1 ? 'tile_top1' : 'tile_top3';
  if (r && !l) return h & 1 ? 'tile_top2' : 'tile_top4';
  return h % 5 == 0 ? 'tile_top5' : 'tile_top0';
}
function tile(i, y, t) {
  const x = i * 16,
    yy = y * 16;
  if (t == 1) {
    const top = y == 0 || T[y - 1][i] == 0;
    if (top) {
      if (GS[i]) im('tile_stone' + [0, 0, 1][hs(i, y) % 3], x, yy);
      else {
        const id = tileTop(i, y),
          m = IMG[id];
        im(id, x + (16 - m.w) / 2, yy + 16 - m.h);
      }
    } else {
      const h = hs(i, y),
        id = GS[i]
          ? 'tile_stone0'
          : y == LH - 1
            ? 'tile_stone' + (h % 7)
            : 'tile_dirt' + [0, 0, 1, 2, 0, 4, 5, 3][h % 8];
      im(id, x, yy);
    }
  }
}
function platforms(a, b) {
  for (let y = 0; y < LH; y++)
    for (let i = a; i <= b; i++) {
      if (T[y][i] != 2 || (i > 0 && T[y][i - 1] == 2)) continue;
      let n = 1;
      while (i + n < LW && T[y][i + n] == 2) n++;
      const h = hs(i, y);
      if (LV == 2 && n <= 2) {
        for (let k = 0; k < n; k++)
          im(
            'tile_wood' + (k == 0 || k == n - 1 ? [2, 5][(h + k) % 2] : [1, 3][(h + k) % 2]),
            (i + k) * 16,
            y * 16
          );
        continue;
      }
      if (n == 1) {
        im('tile_wood' + [2, 4, 5, 2][h % 4], i * 16, y * 16);
      } else {
        const id = n == 2 ? 'isl4' : 'isl' + [0, 1, 2, 3, 5][h % 5],
          m = IMG[id],
          w = n * 16 + 6;
        im(id, i * 16 - 3, y * 16 - 2, w, (w * m.h) / m.w);
      }
    }
}
function decor(a, b) {
  // arbustos y rocas detras del suelo (no solidos)
  for (let i = a; i <= b; i++) {
    if (SF[i] < 0) continue;
    const y = SF[i] * 16,
      flat = SF[i - 1] == SF[i] && SF[i + 1] == SF[i];
    if (!flat) continue;
    const h = hs(i, 7);
    if (GS[i]) {
      if (h % 9 == 2) im('tile_wood' + [2, 5, 4][h % 3], i * 16 + 2, y - 12, 12, 12);
      else if (h % 13 == 5) im('tile_stone0', i * 16 + 2, y - 8, 11, 11);
      continue;
    }
    if (h % 9 == 2) {
      const id = 'tile_bush' + [0, 1, 3, 4, 6, 2, 5][h % 7];
      im(id, i * 16 - 1, y - 12, 17, 17);
    } else if (h % 13 == 5) {
      const id = 'tile_stone' + [1, 3, 5][h % 3];
      im(id, i * 16 + 2, y - 8, 11, 11);
    }
  }
}
function door() {
  const r = ready();
  im(r ? 'door1' : 'door0', ex.x, ex.y);
  if (r) {
    const g = cx.createRadialGradient(ex.x + 8 - camR, ex.y + 18, 2, ex.x + 8 - camR, ex.y + 18, 34);
    const a = 0.28 + 0.1 * Math.sin(now * 4);
    g.addColorStop(0, 'rgba(255,238,150,' + a + ')');
    g.addColorStop(1, 'rgba(255,238,150,0)');
    cx.save();
    cx.globalCompositeOperation = 'lighter';
    cx.fillStyle = g;
    cx.fillRect(ex.x - camR - 40, ex.y - 20, 96, 80);
    cx.restore();
  }
}
function coin(c) {
  const m = IMG.coin,
    bob = Math.sin(now * 3 + c.ph) * 1.5,
    cxm = c.x + c.w / 2,
    cym = c.y + c.h / 2 + bob;
  if (!c.got) {
    const sx = Math.max(0.16, Math.abs(Math.cos(now * 4 + c.ph)));
    cx.save();
    cx.translate(cxm - camR, cym);
    cx.scale(sx, 1);
    cx.drawImage(A.coin, -m.w / 2, -m.h / 2, m.w, m.h);
    cx.restore();
  } else if (c.pt > 0) {
    const k = 1 - c.pt / 0.3;
    cx.save();
    cx.globalAlpha = 1 - k;
    cx.translate(cxm - camR, cym - k * 10);
    cx.scale(1 + k * 0.6, 1 + k * 0.6);
    cx.drawImage(A.coin, -m.w / 2, -m.h / 2, m.w, m.h);
    cx.restore();
  }
}
function gate(i, y) {
  im('tile_stone0', i * 16, y * 16);
  cx.fillStyle = '#2a1b2e';
  for (let k = 2; k < 16; k += 5) cx.fillRect(i * 16 + k - camR, y * 16, 2, 16);
}
function drawCps() {
  for (const c of cps) {
    const x = c.cx - camR,
      y = c.gy;
    if (x < -20 || x > W / VZ + 20) continue;
    cx.lineWidth = 0.7;
    cx.strokeStyle = '#2a1b2e';
    cx.fillStyle = '#6b6f7a';
    cx.fillRect(x - 4, y - 3, 8, 3);
    cx.strokeRect(x - 4, y - 3, 8, 3);
    cx.fillStyle = '#c9c2b8';
    cx.fillRect(x - 0.8, y - 24, 1.6, 21);
    if (c.on) {
      cx.globalAlpha = 0.22 + 0.08 * Math.sin(now * 4 + c.cx);
      cx.fillStyle = '#ffd23f';
      cx.beginPath();
      cx.arc(x + 4, y - 17, 11, 0, 7);
      cx.fill();
      cx.globalAlpha = 1;
    }
    const up = c.on ? Math.min(1, c.t * 2.5) : 0,
      fy = y - 6 - 12 * up,
      wv = Math.sin(now * 6 + c.cx) * (c.on ? 1.5 : 0.4);
    cx.fillStyle = c.on ? '#ffd23f' : '#8a8f9c';
    cx.beginPath();
    cx.moveTo(x + 0.8, fy - 6);
    cx.lineTo(x + 11 + wv, fy - 3);
    cx.lineTo(x + 0.8, fy);
    cx.closePath();
    cx.fill();
    cx.stroke();
    cx.fillStyle = c.on ? '#fff1d0' : '#c9c2b8';
    cx.beginPath();
    cx.arc(x, y - 24, 1.4, 0, 7);
    cx.fill();
  }
}
function items() {
  const b = Math.sin(now * 3) * 1.5;
  cx.lineWidth = 1;
  cx.strokeStyle = '#2a1b2e';
  if (!hasKey) {
    const x = key.x - camR,
      y = key.y + b;
    cx.fillStyle = '#ffd23f';
    cx.beginPath();
    cx.arc(x + 4, y + 4, 3.5, 0, 7);
    cx.fill();
    cx.stroke();
    cx.fillRect(x + 7, y + 3, 7, 2);
    cx.fillRect(x + 11, y + 5, 2, 3);
    cx.fillStyle = '#2a1b2e';
    cx.fillRect(x + 3, y + 3, 2, 2);
  }
  if (!fish.got) {
    const x = fish.x - camR + 6,
      y = fish.y + 4 + b;
    cx.fillStyle = 'hsl(' + (((now * 200) % 360) | 0) + ',90%,62%)';
    cx.beginPath();
    cx.ellipse(x, y, 5, 3, 0, 0, 7);
    cx.moveTo(x - 4, y);
    cx.lineTo(x - 8, y - 3);
    cx.lineTo(x - 8, y + 3);
    cx.closePath();
    cx.fill();
    cx.stroke();
  }
  if (pill && !pill.got) {
    const x = pill.x - camR + 6,
      y = pill.y + 5 + b;
    cx.save();
    cx.translate(x, y);
    cx.rotate(-0.6);
    const cap = () => {
      cx.beginPath();
      cx.moveTo(-3, -3);
      cx.lineTo(3, -3);
      cx.arc(3, 0, 3, -Math.PI / 2, Math.PI / 2);
      cx.lineTo(-3, 3);
      cx.arc(-3, 0, 3, Math.PI / 2, Math.PI * 1.5);
      cx.closePath();
    };
    cx.globalAlpha = 0.25 + 0.15 * Math.sin(now * 5);
    cx.fillStyle = '#9be564';
    cx.beginPath();
    cx.arc(0, 0, 9, 0, 7);
    cx.fill();
    cx.globalAlpha = 1;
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
  const lx = lever.x - camR + 4,
    ly = lever.y + 16;
  cx.fillStyle = '#6b4a2b';
  cx.fillRect(lx - 4, ly - 3, 8, 3);
  cx.strokeStyle = '#c9c2b8';
  cx.lineWidth = 1.5;
  cx.beginPath();
  cx.moveTo(lx, ly - 3);
  const ang = lever.on ? 0.7 : -0.7;
  cx.lineTo(lx + Math.sin(ang) * 11, ly - 3 - Math.cos(ang) * 11);
  cx.stroke();
  cx.fillStyle = lever.on ? '#59b583' : '#e05a4a';
  cx.beginPath();
  cx.arc(lx + Math.sin(ang) * 11, ly - 3 - Math.cos(ang) * 11, 2, 0, 7);
  cx.fill();
  const B = boss;
  if (B.hp > 0 || B.t > 0) {
    const id = B.hp > 0 ? 'mouse_run' + (((B.at * 7) | 0) % 4) : mouseSprite({ dead: 1, t: B.t }),
      m = IMG[id],
      s = BOSS_S,
      w = m.w * s,
      h = m.h * s,
      ax = m.ax * s,
      q = BS * Z,
      sn = v => Math.round(v * q) / q;
    const sq = B.hp > 0 && B.vy < -60 ? 1.08 : 1;
    cx.save();
    cx.globalAlpha = B.hp > 0 ? 1 : clamp(B.t / 0.5, 0, 1);
    const bk = B.it > 0 && ((now * 14) | 0) % 2 ? 'bossF_' : 'bossT_';
    cx.translate(sn(B.x + B.w / 2 - camR), sn(B.y + B.h));
    if (B.dir < 0) cx.scale(-1, 1);
    cx.scale(1 / sq, sq);
    cx.drawImage(A[bk + id], -ax, -h, w, h);
    cx.restore();
    if (B.hp > 0)
      for (let k = 0; k < 3; k++) {
        cx.fillStyle = k < B.hp ? '#e05a4a' : '#2a1b2e88';
        cx.fillRect(B.x - camR + 3 + k * 8, B.y - 14, 6, 3);
      }
  }
}
