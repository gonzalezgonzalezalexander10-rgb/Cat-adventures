'use strict';

/* ===== ARTE DEL REPOSITORIO (Cat-adventures) =====
   Todas las imagenes se descargan del repositorio y se recortan en el navegador, a 4 px por unidad logica.
   SPR: id:[hoja, sx, sy, sw, sh, w, h, ax]  (recorte en la hoja, tamano logico y anclaje horizontal) */
const REPO = 'https://raw.githubusercontent.com/gonzalezgonzalezalexander10-rgb/Cat-adventures/main/sprites/';
const SHEETS = [
  'idle_sentado_transparente.png',
  'run_transparente.png',
  'jump_transparente.png',
  'Fall.png',
  'Hurt.png',
  'Mouse_Run.png',
  'Mouse_death.png',
  'tileset_con_moneda_transparente.png',
  'Background 1 level 1.png',
  'Background 2 level 1.png',
  'Chihuahua_Run.png',
  'Chihuahua_bark.png',
  'Chihuahua_pursuit mode.png',
  'Chihuahua_attack.png',
  'Chihuahua_Hurt.png',
  'Background_level2_1.png',
  'Background_level2_2.png',
  'Llave_sprite.png',
  'checkpoint_sprite.png',
  'somnifero_sprite.png',
  'Tileset nivel 3.png',
  'Nivel 3 imagen 1.png',
  'Nivel 3 imagen 2.png',
  'Nivel 3 Imagen 3.png',
  'tileset_level_2_part1.png',
  'tileset_level_2_part2.png'
];
const SPR = {
  /* Objetos nuevos (hojas 17, 18 y 19). Bandera: 4 cuadros, el 0 con la tela abajo y el 3 con la tela arriba */
  key_item: [17, 156, 382, 1480, 559, 17.0, 6.42, 8.5],
  pill_item: [19, 422, 464, 949, 415, 13.0, 5.68, 6.5],
  cp_0: [18, 349, 205, 268, 678, 10.7, 27.0, 2.47],
  cp_1: [18, 794, 205, 268, 678, 10.7, 27.0, 2.47],
  cp_2: [18, 1239, 205, 268, 678, 10.7, 27.0, 2.47],
  cp_3: [18, 1684, 205, 268, 678, 10.7, 27.0, 2.47],
  cat_idle0: [0, 138, 129, 460, 626, 12.5, 17.0, 6.13],
  cat_idle1: [0, 929, 120, 460, 635, 12.5, 17.25, 6.19],
  cat_idle2: [0, 138, 911, 460, 626, 12.5, 17.0, 6.14],
  cat_idle3: [0, 856, 902, 549, 549, 14.75, 14.75, 8.33],
  cat_run0: [1, 55, 268, 766, 425, 23.24, 12.88, 12.87],
  cat_run1: [1, 780, 254, 771, 376, 22.96, 11.2, 12.69],
  cat_run2: [1, 37, 902, 828, 350, 25.2, 10.64, 12.76],
  cat_run3: [1, 883, 745, 662, 580, 20.16, 17.64, 10.2],
  cat_jump0: [2, 56, 409, 744, 279, 20.0, 7.5, 11.05],
  cat_jump1: [2, 821, 192, 675, 492, 18.5, 13.5, 10.14],
  cat_jump2: [2, 94, 827, 733, 423, 19.5, 11.25, 9.4],
  cat_jump3: [2, 895, 766, 618, 535, 16.75, 14.5, 8.53],
  cat_fall0: [3, 55, 230, 764, 488, 20.75, 13.25, 10.75],
  cat_fall1: [3, 812, 203, 701, 517, 19.0, 14.0, 9.71],
  cat_fall2: [3, 185, 701, 535, 766, 14.5, 20.75, 7.47],
  cat_fall3: [3, 1064, 1176, 224, 233, 6.0, 6.25, 2.77],
  cat_hurt0: [4, 18, 221, 865, 524, 23.5, 14.25, 12.99],
  cat_hurt1: [4, 849, 215, 709, 550, 19.0, 14.75, 9.75],
  cat_hurt2: [4, 210, 821, 575, 547, 15.75, 15.0, 7.33],
  cat_hurt3: [4, 929, 994, 561, 405, 15.25, 11.0, 7.09],
  mouse_run0: [5, 12, 262, 821, 405, 17.25, 8.5, 10.74],
  mouse_run1: [5, 767, 236, 779, 413, 16.5, 8.75, 10.31],
  mouse_run2: [5, 24, 873, 826, 366, 17.5, 7.75, 10.68],
  mouse_run3: [5, 809, 773, 762, 535, 16.0, 11.25, 8.84],
  mouse_die0: [6, 35, 189, 696, 531, 14.75, 11.25, 10.03],
  mouse_die1: [6, 738, 416, 833, 297, 17.5, 6.25, 9.96],
  mouse_die2: [6, 12, 898, 815, 378, 17.25, 8.0, 10.13],
  mouse_die3: [6, 803, 1016, 744, 272, 15.75, 5.75, 8.75],
  tile_top0: [7, 29, 5, 211, 203, 18.25, 17.5, 9.12],
  tile_top1: [7, 336, 11, 207, 200, 17.75, 17.25, 8.88],
  tile_top2: [7, 639, 12, 205, 198, 17.75, 17.0, 8.88],
  tile_top3: [7, 945, 11, 206, 198, 17.75, 17.0, 8.88],
  tile_top4: [7, 1251, 10, 208, 199, 18.0, 17.0, 9.0],
  tile_top5: [7, 1552, 8, 208, 200, 18.0, 17.25, 9.0],
  tile_top6: [7, 1859, 11, 208, 201, 18.0, 17.25, 9.0],
  tile_dirt0: [7, 43, 222, 182, 179, 16.0, 16.0, 8.0],
  tile_dirt1: [7, 347, 222, 183, 179, 16.0, 16.0, 8.0],
  tile_dirt2: [7, 651, 222, 182, 179, 16.0, 16.0, 8.0],
  tile_dirt3: [7, 959, 222, 180, 179, 16.0, 16.0, 8.0],
  tile_dirt4: [7, 1261, 222, 183, 179, 16.0, 16.0, 8.0],
  tile_dirt5: [7, 1565, 222, 183, 178, 16.0, 16.0, 8.0],
  coin: [7, 1874, 221, 182, 184, 10.0, 10.0, 5.0],
  tile_stone0: [7, 43, 421, 182, 178, 16.0, 16.0, 8.0],
  tile_stone1: [7, 347, 417, 182, 182, 16.0, 16.0, 8.0],
  tile_stone2: [7, 650, 422, 182, 178, 16.0, 16.0, 8.0],
  tile_stone3: [7, 954, 418, 187, 183, 16.0, 16.0, 8.0],
  tile_stone4: [7, 1261, 421, 182, 179, 16.0, 16.0, 8.0],
  tile_stone5: [7, 1561, 418, 186, 180, 16.0, 16.0, 8.0],
  tile_stone6: [7, 1872, 420, 182, 178, 16.0, 16.0, 8.0],
  tile_wood0: [7, 42, 784, 184, 176, 16.0, 16.0, 8.0],
  tile_wood1: [7, 348, 787, 182, 173, 16.0, 16.0, 8.0],
  tile_wood2: [7, 650, 784, 183, 179, 16.0, 16.0, 8.0],
  tile_wood3: [7, 958, 783, 186, 177, 16.0, 16.0, 8.0],
  tile_wood4: [7, 1261, 781, 186, 181, 16.0, 16.0, 8.0],
  tile_wood5: [7, 1564, 781, 187, 181, 16.0, 16.0, 8.0],
  tile_bush0: [7, 18, 960, 242, 213, 19.0, 17.5, 9.5],
  tile_bush1: [7, 319, 960, 239, 215, 18.25, 17.5, 9.12],
  tile_bush2: [7, 618, 956, 251, 213, 19.5, 16.75, 9.75],
  tile_bush3: [7, 933, 960, 234, 216, 18.0, 17.0, 9.0],
  tile_bush4: [7, 1235, 962, 235, 211, 18.75, 17.0, 9.38],
  tile_bush5: [7, 1544, 960, 231, 213, 19.0, 17.0, 9.5],
  tile_bush6: [7, 1845, 946, 231, 228, 18.0, 17.0, 9.0],
  isl0: [7, 7, 632, 320, 114, 27.5, 9.75, 13.75],
  isl1: [7, 331, 637, 356, 108, 30.5, 9.25, 15.25],
  isl2: [7, 683, 631, 350, 118, 30.0, 10.25, 15.0],
  isl3: [7, 1041, 630, 315, 114, 27.0, 9.75, 13.5],
  isl4: [7, 1391, 624, 252, 138, 21.75, 11.75, 10.88],
  isl5: [7, 1671, 625, 423, 126, 36.5, 10.75, 18.25],
  bg1: [8, 0, 0, 2048, 1152, 409.0, 230.0, 0],
  bg2: [9, 0, 0, 2096, 1184, 407.25, 230.0, 0],
  dog_run0: [10, 171, 285, 631, 374, 22.54, 13.36, 11.27],
  dog_run1: [10, 916, 254, 583, 350, 20.82, 12.5, 10.41],
  dog_run2: [10, 150, 885, 681, 321, 24.32, 11.46, 12.16],
  dog_run3: [10, 878, 892, 668, 390, 23.86, 13.93, 11.93],
  dog_bark0: [11, 244, 238, 544, 424, 19.43, 15.14, 9.71],
  dog_bark1: [11, 948, 236, 554, 426, 19.79, 15.21, 9.89],
  dog_bark2: [11, 242, 872, 545, 424, 19.46, 15.14, 9.73],
  dog_bark3: [11, 935, 880, 562, 427, 20.07, 15.25, 10.04],
  dog_pur0: [12, 115, 266, 719, 366, 25.68, 13.07, 12.84],
  dog_pur1: [12, 850, 292, 680, 376, 24.29, 13.43, 12.14],
  dog_pur2: [12, 122, 934, 700, 358, 25.0, 12.79, 12.5],
  dog_pur3: [12, 867, 976, 652, 342, 23.29, 12.21, 11.64],
  dog_att0: [13, 247, 361, 356, 360, 12.71, 12.86, 6.36],
  dog_att1: [13, 848, 381, 530, 346, 18.93, 12.36, 9.46],
  dog_att2: [13, 168, 850, 533, 354, 19.04, 12.64, 9.52],
  dog_att3: [13, 860, 856, 517, 353, 18.46, 12.61, 9.23],
  dog_hurt0: [14, 140, 216, 660, 478, 23.57, 17.07, 11.79],
  dog_hurt1: [14, 959, 262, 534, 464, 19.07, 16.57, 9.54],
  dog_hurt2: [14, 142, 968, 654, 366, 23.36, 13.07, 11.68],
  dog_hurt3: [14, 992, 1043, 510, 307, 18.21, 10.96, 9.11],
  bgn1: [15, 0, 0, 2288, 1088, 483.6, 230, 0],
  bgn2: [16, 0, 0, 2208, 1056, 481, 230, 0],
  /* ---- Nivel 3 (hojas 20-25). r3* = Tileset nivel 3; l2* = tilesets del nivel 2 (usados en el nivel 3 y en el sueño) ---- */
  r3cap0: [20, 416, 44, 125, 83, 16, 10.6, 8],
  r3cap1: [20, 814, 46, 114, 82, 16, 11.5, 8],
  r3cap2: [20, 1231, 46, 120, 82, 16, 10.9, 8],
  r3cap3: [20, 1656, 44, 108, 84, 16, 12.4, 8],
  r3cap4: [20, 2054, 45, 111, 83, 16, 12, 8],
  r3body0: [20, 56, 938, 123, 108, 16, 16, 8],
  r3body1: [20, 445, 938, 123, 108, 16, 16, 8],
  r3plank: [20, 40, 219, 647, 107, 48, 8, 24],
  r3slab: [20, 540, 476, 353, 88, 32, 8, 16],
  r3plat: [20, 1258, 494, 264, 90, 32, 11, 16],
  r3chim: [20, 1379, 198, 215, 258, 32, 32, 16],
  r3dorm: [20, 1821, 177, 262, 276, 22, 23, 11],
  r3spike: [20, 741, 859, 108, 87, 16, 12.9, 8],
  r3pillar: [20, 1827, 756, 97, 277, 10, 28.6, 5],
  r3gspk: [20, 1537, 844, 263, 94, 30, 10.7, 15],
  r3crate: [20, 1299, 914, 134, 132, 16, 16, 8],
  bg3h: [21, 0, 0, 2032, 1200, 379.3, 224, 0],
  bg3r1: [22, 0, 0, 2288, 1088, 513, 244, 0],
  bg3r2: [23, 0, 0, 2208, 1056, 510, 244, 0],
  l2lamp: [24, 848, 1083, 82, 223, 10, 27.2, 5],
  l2top0: [24, 226, 48, 183, 210, 16, 18.4, 8],
  l2top1: [24, 805, 49, 184, 209, 16, 18.2, 8],
  l2brick0: [24, 807, 311, 178, 209, 16, 16, 8],
  l2brick1: [24, 616, 310, 176, 210, 16, 16, 8],
  l2cob: [24, 36, 1355, 178, 199, 16, 16, 8],
  l2crate: [25, 849, 1008, 195, 193, 16, 16, 8],
  l2barrel: [25, 1112, 993, 168, 210, 12.8, 16, 6.4]
};
const IMG = {};
for (const [id, v] of Object.entries(SPR)) IMG[id] = { w: v[5], h: v[6], ax: v[7] };
IMG.door0 = { w: 16, h: 32, ax: 8 };
IMG.door1 = { w: 16, h: 32, ax: 8 };
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  return [c, g];
};
/* Recorte con reduccion por mitades para que no se vea dentado */
function cut(img, [, sx, sy, sw, sh, w, h]) {
  const k = Math.min(S, sw / w),
    W2 = Math.round(w * k),
    H2 = Math.round(h * k);
  let src = img;
  while (sw > W2 * 2 && sh > H2 * 2) {
    const [c, g] = canvas(Math.round(sw / 2), Math.round(sh / 2));
    g.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height);
    src = c;
    sx = sy = 0;
    sw = c.width;
    sh = c.height;
  }
  const [c, g] = canvas(W2, H2);
  g.drawImage(src, sx, sy, sw, sh, 0, 0, W2, H2);
  return c;
}
/* Borde suave de los arbustos */
function feather(c) {
  const g = c.getContext('2d'),
    w = c.width,
    h = c.height;
  g.save();
  g.globalCompositeOperation = 'destination-in';
  g.translate(w / 2, h * 0.55);
  g.scale(w / 2, h / 2);
  const r = g.createRadialGradient(0, 0, 0.9, 0, 0, 1.18);
  r.addColorStop(0, '#000');
  r.addColorStop(1, 'transparent');
  g.fillStyle = r;
  g.fillRect(-2, -2, 4, 4);
  g.restore();
}
/* Puerta: marco de piedra y hoja de madera tomados del tileset */
function door_(open) {
  const [c, g] = canvas(16 * S, 32 * S);
  g.scale(S, S);
  const arch = (x, y, w) => {
    g.beginPath();
    g.moveTo(x, 32);
    g.lineTo(x, y + w / 2);
    g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    g.lineTo(x + w, 32);
    g.closePath();
  };
  g.save();
  arch(0, 0, 16);
  g.clip();
  for (let y = 0; y < 32; y += 8) for (let x = 0; x < 16; x += 8) g.drawImage(A.tile_stone0, x, y, 8, 8);
  g.restore();
  arch(3, 5, 10);
  g.save();
  g.clip();
  if (open) {
    g.fillStyle = '#ffec8a';
    g.fillRect(0, 0, 16, 32);
  } else {
    g.drawImage(A.tile_wood1, 3, 5, 10, 27);
    g.fillStyle = '#3a2233';
    g.fillRect(3, 14, 10, 1);
    g.fillRect(3, 26, 10, 1);
  }
  g.restore();
  arch(3, 5, 10);
  g.strokeStyle = '#3a1240';
  g.lineWidth = 0.6;
  g.stroke();
  if (!open) {
    g.fillStyle = '#ffd23f';
    g.beginPath();
    g.arc(10, 20, 1.4, 0, 7);
    g.fill();
    g.fillStyle = '#3a2233';
    g.fillRect(9.7, 19.3, 0.6, 1.4);
  }
  return c;
}
const heart = col => {
  const c = document.createElement('canvas');
  c.width = 9 * S;
  c.height = 8 * S;
  const g = c.getContext('2d');
  g.scale(S, S);
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(4.5, 7.6);
  g.bezierCurveTo(-1.5, 3.6, 0.4, -0.4, 2.6, 0.5);
  g.bezierCurveTo(3.6, 0.9, 4.2, 1.6, 4.5, 2.3);
  g.bezierCurveTo(4.8, 1.6, 5.4, 0.9, 6.4, 0.5);
  g.bezierCurveTo(8.6, -0.4, 10.5, 3.6, 4.5, 7.6);
  g.fill();
  g.fillStyle = '#ffffff66';
  g.beginPath();
  g.ellipse(2.5, 2.2, 1.1, 0.7, -0.5, 0, 7);
  g.fill();
  return c;
};
IMG.heart = { w: 9, h: 8, ax: 4.5 };
IMG.heart_e = { w: 9, h: 8, ax: 4.5 };
