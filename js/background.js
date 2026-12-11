'use strict';

/* Fondos: dos escenas del repositorio, en parallax y repetidas en espejo (sin costuras); el bosque cede paso al prado */
const BGY = -18,
  HORIZ = 178;
function bgLayer(id, f, al) {
  if (al <= 0) return;
  const m = IMG[id],
    w = m.w,
    w2 = 2 * w,
    off = (((cam * f) % w2) + w2) % w2,
    vw = W / VZ + 2,
    sn = v => Math.round(v * Q) / Q;
  cx.globalAlpha = al;
  for (let k = Math.floor(off / w); k * w - off < vw; k++) {
    const x = sn(k * w - off);
    if (k & 1) {
      cx.save();
      cx.translate(x + w, 0);
      cx.scale(-1, 1);
      cx.drawImage(A[id], 0, BGY, w, m.h);
      cx.restore();
    } else cx.drawImage(A[id], x, BGY, w, m.h);
  }
  cx.globalAlpha = 1;
}
const bgG = {};
function bg() {
  if (LV == 3) return bg3();
  const g =
    bgG[LV] ||
    (bgG[LV] = (() => {
      const g = cx.createLinearGradient(0, HORIZ, 0, H);
      g.addColorStop(0, LV == 2 ? '#1b2350' : '#1f4d36');
      g.addColorStop(1, LV == 2 ? '#080a1c' : '#0b1a14');
      return g;
    })());
  cx.fillStyle = g;
  cx.fillRect(0, 0, W, H);
  cx.save();
  cx.beginPath();
  cx.rect(0, 0, W, HORIZ);
  cx.clip();
  const t = clamp((cam - 600) / 500, 0, 1),
    a2 = t * t * (3 - 2 * t); /* fundido suave entre las dos escenas */
  const i1 = LV == 2 ? 'bgn1' : 'bg1',
    i2 = LV == 2 ? 'bgn2' : 'bg2';
  if (a2 < 1) bgLayer(i1, 0.28, 1); /* con la segunda capa opaca ya no se dibuja la primera */
  if (a2 > 0) bgLayer(i2, 0.28, a2);
  cx.restore();
}
/* Precalienta texturas: dibuja cada sprite una vez en 1x1 (casi invisible) al empezar el nivel para evitar tirones al aparecer por primera vez */
let warmed = '';
function warm() {
  const key = LV + ':' + BS + ':' + Z;
  if (warmed == key) return;
  warmed = key;
  cx.save();
  cx.globalAlpha = 0.01;
  const bgRe = LV == 3 ? /^bg/ : LV == 2 ? /^bgn/ : /^bg\d$/;
  for (const k in A) {
    if (k.startsWith('bg') && !bgRe.test(k)) continue;
    try {
      cx.drawImage(A[k], 0, 0, 1, 1);
    } catch (e) {}
  }
  cx.restore();
}
