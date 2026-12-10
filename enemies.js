'use strict';

function excl(x, y, c, t) {
  const bob = Math.sin(now * 14) * 1.2,
    sc = Q,
    e = txtBmp('e|' + sc + '|' + c + '|' + t, () => {
      const f = '900 12px "Pixelify Sans",monospace';
      cx.font = f;
      const w = Math.ceil(cx.measureText(t).width) + 4,
        [cv2, g] = canvas(Math.ceil(w * sc), Math.ceil(19 * sc));
      g.setTransform(sc, 0, 0, sc, 0, 0);
      g.font = f;
      g.textAlign = 'center';
      g.textBaseline = 'bottom';
      g.fillStyle = '#2a1b2e';
      g.fillText(t, w / 2 + 1, 16);
      g.fillStyle = c;
      g.fillText(t, w / 2, 15);
      return { c: cv2, w };
    });
  cx.drawImage(e.c, x - e.w / 2, y + bob - 15, e.w, 19);
}
function drawMiniBoss() {
  for (const d of dogs) drawDog(d);
  if (dogs.length && alertT > 0 && !(st == 'win')) excl(pl.x + pl.w / 2 - camR, pl.y - 6, '#ff3b3b', '!');
}
function drawDog(d) {
  const fr =
    d.s == 'asleep'
      ? 'dog_hurt3'
      : d.s == 'groggy'
        ? 'dog_hurt' + (2 + (((d.at * 2) | 0) % 2))
        : d.s == 'hurt'
          ? 'dog_hurt' + (((d.st * 6) | 0) % 2)
          : d.s == 'bark'
            ? 'dog_bark' + (((d.at * 10) | 0) % 4)
            : d.s == 'chase'
              ? 'dog_pur' + (((d.at * 12) | 0) % 4)
              : d.s == 'patrol'
                ? 'dog_run' + (((d.at * 6) | 0) % 4)
                : 'dog_run0';
  const x = d.x + d.w / 2 - camR,
    top = d.y - IMG[fr].h + 8;

  const bob = d.s == 'tired' ? Math.sin(d.at * 10) * 0.6 : 0;
  cx.save();
  cx.translate(0, bob);
  ent(d.s == 'asleep' ? 'dogZ_' + fr : d.rage ? 'dogR_' + fr : fr, d.x + d.w / 2, d.y + d.h, d.dir < 0);
  cx.restore();
  if (d.s == 'asleep') {
    const k = (now * 1.2) % 3;
    for (let i = 0; i < 3; i++) {
      const t = (k + i) % 3;
      cx.globalAlpha = 1 - t / 3;
      txt('z', x + 4 + t * 4, top + 4 - t * 6);
    }
    cx.globalAlpha = 1;
    return;
  }
  if (d.s == 'groggy') {
    excl(x, top, '#ffd23f', '★ ★ ★');
    const w = 24;
    cx.fillStyle = '#2a1b2e88';
    cx.fillRect(x - w / 2, top + 3, w, 3);
    cx.fillStyle = hasPill ? '#9be564' : '#ffd23f';
    cx.fillRect(x - w / 2, top + 3, w * clamp(d.gt / (d.gmax || 1), 0, 1), 3);
  } else {
    for (let k = 0; k < MB_HP; k++) {
      cx.fillStyle = k < d.hp ? '#e05a4a' : '#2a1b2e88';
      cx.fillRect(x - MB_HP * 4 + k * 8 + 1, top + 2, 6, 3);
    }
  }
  if (d.s == 'bark' || d.s == 'chase') excl(x, top, '#ff3b3b', '!!');
  else if (d.s == 'lost') excl(x, top, '#fff1d0', '?');
  else if (d.s == 'tired') excl(x, top, '#9fd8ff', '…');
}
