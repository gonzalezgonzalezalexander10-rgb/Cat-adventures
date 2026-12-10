'use strict';

/* ===== DIBUJO ===== */
/* Imagen del mundo a tamano logico; camR esta redondeada a 1/S para que los tiles caigan en pixeles enteros (sin costuras) */
function im(id, x, y, w, h) {
  const m = IMG[id];
  cx.drawImage(A[id], x - camR, y, w ?? m.w, h ?? m.h);
}
/* Personaje anclado por el centro del cuerpo (ax) y los pies (y); fl=true lo gira sobre ese eje */
function ent(id, ax, y, fl) {
  const m = IMG[id],
    top = y - m.h;
  if (fl) {
    cx.save();
    cx.translate(ax - camR, 0);
    cx.scale(-1, 1);
    cx.drawImage(A[id], -m.ax, top, m.w, m.h);
    cx.restore();
  } else cx.drawImage(A[id], ax - camR - m.ax, top, m.w, m.h);
}
/* Texto con cache: cada cadena se pinta una vez en un mini-canvas y luego solo se copia (evita cambiar de fuente y rasterizar texto/emoji en cada fotograma) */
const TXC = new Map();
function txtBmp(k, mk) {
  let e = TXC.get(k);
  if (!e) {
    if (TXC.size > 400) TXC.clear();
    e = mk();
    TXC.set(k, e);
  }
  return e;
}
function txt(s, x, y, al = 'left') {
  const sc = Q,
    e = txtBmp('t|' + sc + '|' + s, () => {
      const f = '700 10px "Pixelify Sans",monospace';
      cx.font = f;
      const w = Math.ceil(cx.measureText(s).width) + 3,
        [c, g] = canvas(Math.ceil(w * sc), Math.ceil(16 * sc));
      g.setTransform(sc, 0, 0, sc, 0, 0);
      g.font = f;
      g.textBaseline = 'top';
      g.fillStyle = '#2a1b2e';
      g.fillText(s, 1, 1);
      g.fillStyle = '#fff1d0';
      g.fillText(s, 0, 0);
      return { c, w };
    });
  cx.drawImage(e.c, x + (al == 'center' ? -(e.w - 3) / 2 : al == 'right' ? -(e.w - 3) : 0), y, e.w, 16);
}
function begin(z = 1) {
  const q = BS * z;
  Q = q;
  VZ = z;
  cx.setTransform(q, 0, 0, q, 0, 0);
  cx.imageSmoothingEnabled = true;
  cx.imageSmoothingQuality = 'low';
  cx.globalAlpha = 1;
  camR = Math.round(cam * q) / q;
  camYR = z > 1 ? Math.round(camY * q) / q : 0;
  cx.translate(0, -camYR);
}
