'use strict';

/* ===== PRECARGA ===== */
const A = {};
let fontOk = false,
  st = 'load';
const loadImg = u =>
  new Promise((ok, no) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => (i.naturalWidth ? ok(i) : no());
    i.onerror = no;
    i.src = u;
  });
const font = () =>
  Promise.race([
    document.fonts.load('700 20px "Pixelify Sans"'),
    new Promise(r => setTimeout(r, 3000))
  ]).catch(() => 0);
const SH = [];
/* Las hojas originales ocupan ~160 MB decodificadas; una vez recortados los sprites ya no hacen falta. Se vuelven a cargar (de la cache del navegador) solo si cambia zoom/calidad */
const releaseSheets = () => {
  for (let i = 0; i < SH.length; i++) SH[i] = null;
};
let rebuilding = null;
async function rebuild() {
  if (rebuilding) return rebuilding;
  return (rebuilding = (async () => {
    try {
      for (const [i, f] of SHEETS.entries()) if (!SH[i]) SH[i] = await loadImg(REPO + encodeURIComponent(f));
      build();
      TXC.clear();
      warmed = '';
    } catch (e) {
    } finally {
      releaseSheets();
      rebuilding = null;
    }
  })());
}
/* Borra trozos de fotogramas vecinos que se cuelan por el borde del recorte (p. ej. la nariz del raton anterior) */
function isolate(c) {
  try {
    const g = c.getContext('2d'),
      w = c.width,
      h = c.height,
      d = g.getImageData(0, 0, w, h),
      a = d.data,
      lab = new Int32Array(w * h),
      sz = [0],
      edge = [0];
    let n = 0;
    for (let i = 0; i < w * h; i++) {
      if (lab[i] || a[i * 4 + 3] < 16) continue;
      n++;
      let s = 0,
        e = 0;
      const st = [i];
      lab[i] = n;
      while (st.length) {
        const j = st.pop(),
          x = j % w,
          y = (j / w) | 0;
        s++;
        if (x == 0 || y == 0 || x == w - 1 || y == h - 1) e = 1;
        for (const k of [
          x > 0 ? j - 1 : -1,
          x < w - 1 ? j + 1 : -1,
          y > 0 ? j - w : -1,
          y < h - 1 ? j + w : -1
        ])
          if (k >= 0 && !lab[k] && a[k * 4 + 3] >= 16) {
            lab[k] = n;
            st.push(k);
          }
      }
      sz.push(s);
      edge.push(e);
    }
    let big = 1;
    for (let k = 2; k <= n; k++) if (sz[k] > sz[big]) big = k;
    for (let i = 0; i < w * h; i++) {
      const k = lab[i];
      if (k && k != big && edge[k]) a[i * 4 + 3] = 0;
      else if (!k && a[i * 4 + 3]) a[i * 4 + 3] = 0;
    }
    g.putImageData(d, 0, 0);
  } catch (e) {}
  return c;
}
function build() {
  for (const [id, v] of Object.entries(SPR)) {
    A[id] = cut(SH[v[0]], v);
    if (id.startsWith('tile_bush')) feather(A[id]);
  }
  for (const id in SPR) {
    if (id.startsWith('dog_')) A[id] = isolate(A[id]);
    if (id.startsWith('mouse_')) {
      const v = SPR[id];
      A['boss_' + id] = isolate(cut(SH[v[0]], [0, v[1], v[2], v[3], v[4], v[5] * BOSS_S, v[6] * BOSS_S]));
      A[id] = isolate(A[id]);
    }
  }
  const tint = (c, f) => {
    const [t, g] = canvas(c.width, c.height);
    g.filter = f;
    g.drawImage(c, 0, 0);
    g.filter = 'none';
    return t;
  };
  for (const id in SPR) {
    if (id.startsWith('mouse_')) {
      A['hop_' + id] = tint(A[id], 'hue-rotate(110deg) saturate(1.5)');
      IMG['hop_' + id] = IMG[id];
      A['bossT_' + id] = tint(A['boss_' + id], 'hue-rotate(-25deg) saturate(1.8) brightness(.9)');
      A['bossF_' + id] = tint(A['boss_' + id], 'brightness(2.2) saturate(.3)');
    }
    if (id.startsWith('dog_')) {
      A['dogR_' + id] = tint(A[id], 'saturate(1.7) hue-rotate(-14deg)');
      IMG['dogR_' + id] = IMG[id];
    }
  }
  A.cp_off = tint(A.cp_0, 'grayscale(1) brightness(.9)'); // bandera sin activar
  IMG.cp_off = IMG.cp_0;
  A.dogZ_dog_hurt3 = tint(A.dog_hurt3, 'saturate(.6) brightness(.8)');
  IMG.dogZ_dog_hurt3 = IMG.dog_hurt3;
  for (const k in A) if (/^star\d/.test(k)) delete A[k];
  tints3(); /* variantes de color del nivel 3 (level3.js) */
  A.door0 = door_(false);
  A.door1 = door_(true);
  A.heart = heart('#ff4d6d');
  A.heart_e = heart('#5b3a4a');
  const mb = Object.values(A).reduce((t, c) => t + c.width * c.height * 4, 0) / 1048576;
  $('#zinfo').textContent = 'Acercamiento ' + Z + 'x. Memoria de sprites: ' + mb.toFixed(1) + ' MB aprox.';
}
async function preload() {
  $('#retry').classList.add('off');
  $('#err').textContent = '';
  const total = SHEETS.length + 1,
    bad = [];
  const prog = n => {
    const d = SH.filter(Boolean).length + (fontOk ? 1 : 0),
      p = Math.round((d / total) * 100);
    $('#fill').style.width = p + '%';
    $('#pct').textContent = p + '%';
    $('#cnt').textContent = d + ' / ' + total + ' recursos';
    if (n) $('#nm').textContent = 'Cargando: ' + n;
  };
  prog('Tipografía');
  if (!fontOk) {
    await font();
    fontOk = true;
    prog();
  }
  for (const [i, f] of SHEETS.entries()) {
    if (SH[i]) continue;
    prog(f);
    try {
      SH[i] = await loadImg(REPO + encodeURIComponent(f));
    } catch (e) {
      bad.push(f);
    }
    prog();
  }
  if (bad.length) {
    $('#nm').textContent = '';
    $('#err').textContent = 'No se pudo cargar: ' + bad.join(', ');
    $('#retry').classList.remove('off');
    return;
  }
  build();
  releaseSheets();
  $('#nm').textContent = '¡Todo listo!';
  setTimeout(() => go('menu'), 400);
}
