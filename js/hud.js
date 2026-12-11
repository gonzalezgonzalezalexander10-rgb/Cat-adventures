'use strict';

function hud() {
  if (LV == 2) {
    cx.fillStyle = 'rgba(15,20,70,.22)';
    cx.fillRect(0, 0, W, H);
  }
  if (alertT > 0) {
    cx.strokeStyle = 'rgba(255,40,40,' + (0.35 + 0.25 * Math.sin(now * 20)) + ')';
    cx.lineWidth = 8;
    cx.strokeRect(0, 0, W, H);
    txt('¡ALERTA! Mini boss', W / 2, 6, 'center');
  }
  if (LV == 3 && hud3()) return; /* el nivel 3 tiene su propio HUD */
  cx.fillStyle = 'rgba(42,27,46,.5)';
  cx.fillRect(3, 3, 70, miniBoss ? 64 : 52);
  for (let i = 0; i < 3; i++) cx.drawImage(A[i < pl.lives ? 'heart' : 'heart_e'], 6 + i * 10, 6, 9, 8);
  const c = IMG.coin;
  cx.drawImage(A.coin, 6, 17, c.w * 0.9, c.h * 0.9);
  txt(got + ' / ' + coins.length, 19, 18);
  const mo = IMG.mouse_run0;
  cx.drawImage(A.mouse_run0, 5, 30, mo.w * 0.8, mo.h * 0.8);
  txt(mice.length - kills + ' ratones', 22, 31);
  txt(hasKey ? 'Llave ✓' : 'Sin llave', 8, 43);
  if (miniBoss) txt(hasPill ? 'Somnífero ✓' : pj ? 'Lanzado…' : 'Sin somnífero', 8, 55);
  if (hasPill && st == 'play')
    txt(
      aim.touch ? 'Mantén y suelta para lanzar' : 'Haz clic para lanzar el somnífero',
      W / 2,
      H - 14,
      'center'
    );
  {
    const ds = dogs.filter(d => d.s != 'asleep' && Math.abs(pl.x - d.x) < 260);
    ds.forEach((d, i) => {
      const cxm = W / 2 + (ds.length > 1 ? (i ? 60 : -60) : 0);
      txt(d.name, cxm, 18, 'center');
      const n = d.hp > 0 ? d.hp : 0;
      for (let k = 0; k < MB_HP; k++) {
        cx.fillStyle = k < n ? '#e05a4a' : '#2a1b2e88';
        cx.fillRect(cxm - MB_HP * 7 + k * 14, 29, 12, 4);
      }
    });
  }
  txt(fm(tm), W - 6, 6, 'right');
  if (toast[1] > 0) txt(toast[0], W / 2, 40, 'center');
}
function dbgDraw(a, b) {
  const R = (o, c) => {
    cx.strokeStyle = c;
    cx.lineWidth = 0.5;
    cx.strokeRect(o.x - camR + 0.25, o.y + 0.25, o.w - 0.5, o.h - 0.5);
  };
  for (let i = a; i <= b; i++)
    for (let y = 0; y < LH; y++) if (T[y][i]) R({ x: i * 16, y: y * 16, w: 16, h: 16 }, '#4aa3ff');
  coins.forEach(c => c.got || R(c, '#ffd23f'));
  mice.forEach(m => {
    if (!m.dead) {
      R(m, '#ff3b3b');
      R({ x: m.x, y: m.y, w: m.w, h: 4 }, '#ff9f1c');
    }
  });
  R(ex, '#ff4bff');
  R(pl, '#00ff7f');
  if (pill && !pill.got) R(pill, '#9be564');
  dogs.forEach((d, i) => {
    R(d, '#ff8800');
    R({ x: d.ax0, y: d.y - 4, w: d.ax1 - d.ax0, h: d.h + 4 }, '#ff8800');
    txt(d.id + ' [' + d.s + '] hp' + d.hp, d.ax0 - camR, d.y - 18 - i * 10);
  });
}
