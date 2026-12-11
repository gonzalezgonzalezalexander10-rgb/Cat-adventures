'use strict';

function show(id) {
  ['load', 'menu', 'controls', 'settings', 'win', 'ctl'].forEach(s =>
    $('#' + s).classList.toggle('off', s != id)
  );
}
/* Modo desarrollador: en el menú principal, A+B+C+Enter (A, B y C a la vez o seguidas, y luego Enter) abre un selector para teletransportarse a cualquier nivel */
const devK = { s: '', t: 0, h: new Set() };
addEventListener('keyup', e => devK.h.delete(e.code));
function devMenu() {
  if ($('#dev')) return;
  const m = document.createElement('div');
  m.id = 'dev';
  m.className = 'scr';
  m.innerHTML =
    '<div class="card"><h2>🛠 Modo desarrollador</h2><p>Teletransportarse a:</p><button data-l="1">Nivel 1 · Día ☀️</button><button data-l="2">Nivel 2 · Noche 🌙</button><button data-l="3">Nivel 3 · Tejados 🏠</button><button data-l="4">Nivel 3 · Sueño 💤</button><button data-l="0">Cancelar</button></div>';
  document.body.appendChild(m);
  clearIn();
  m.onclick = e => {
    const l = +e.target.dataset.l;
    if (isNaN(l)) return;
    m.remove();
    if (l) {
      LV = Math.min(l, 3);
      L3dreamNow = l == 4; /* empezar directamente en el sueno (pruebas) */
      go('play');
    }
  };
}
function go(s) {
  const f = $('#fade');
  f.style.opacity = 1;
  setTimeout(() => {
    st = s;
    document.body.classList.toggle('play', s == 'play');
    show(s == 'play' ? null : s);
    if (s == 'play') {
      clearIn();
      reset();
    }
    f.style.opacity = 0;
  }, 190);
}
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  cv.style.width = W * s + 'px';
  cv.style.height = H * s + 'px';
}
addEventListener('resize', fit);
fit();
let pendLV = 1;
const startLevel = lv => {
  LV = lv;
  if (document.body.classList.contains('t') && !ctlPref) {
    pendLV = lv;
    show('ctl');
  } else go('play');
};
$('#cjoy').onclick = () => {
  setCtl('joy');
  go('play');
};
$('#carr').onclick = () => {
  setCtl('arr');
  go('play');
};
$('#ctlsel').onchange = e => setCtl(e.target.value);
$('#play').onclick = () => startLevel(1);
$('#next').onclick = () => startLevel(LV + 1);
$('#bctl').onclick = () => show('controls');
$('#bset').onclick = () => show('settings');
document.querySelectorAll('.back').forEach(b => (b.onclick = () => show('menu')));
$('#again').onclick = () => go('play');
$('#tomenu').onclick = () => go('menu');
$('#retry').onclick = preload;
$('#vol').oninput = e => (vol = e.target.value / 100);
$('#zoom').onchange = e => {
  Z = +e.target.value;
  S = BS * Z;
  chunkClear();
  warmed = '';
  rebuild();
};
function setQuality(v) {
  BS = v == 'auto' ? (MOBILE ? 3 : 4) : +v;
  cv.width = W * BS;
  cv.height = H * BS;
  S = BS * Z;
  chunkClear();
  warmed = '';
  if (A.coin) return rebuild();
}
$('#qual').onchange = e => setQuality(e.target.value);
$('#cdbg').onchange = e => (dbg = e.target.checked);
$('#dbg').onclick = () => setDbg(!dbg);
if (!document.fullscreenEnabled) $('#fs').classList.add('off');
