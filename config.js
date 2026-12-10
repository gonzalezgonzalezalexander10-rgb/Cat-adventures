'use strict';

const W = 400,
  H = 224,
  $ = s => document.querySelector(s),
  cv = $('#c');
/* Movil: resolucion interna menor (3 px/unidad en vez de 4 = ~44 % menos pixeles y memoria). Configurable en Ajustes > Calidad grafica */
const MOBILE =
  (typeof matchMedia == 'function' && matchMedia('(pointer:coarse)').matches) ||
  /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
let BS = MOBILE ? 3 : 4,
  Q = 1,
  VZ = 1;
cv.width = W * BS;
cv.height = H * BS;
let cx = cv.getContext('2d', { alpha: false });
/* Camara: Z = acercamiento; S = pixeles por unidad con los que se generan los sprites (mas cerca = mas detalle y memoria) */
let Z = 1.5,
  S = BS * 1.5,
  camY = 0,
  camYR = 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hs = (a, b = 0) => {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
};
