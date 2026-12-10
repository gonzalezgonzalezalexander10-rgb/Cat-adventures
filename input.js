'use strict';

/* ===== ENTRADA ===== */
const K = {},
  TT = { l: 0, r: 0, j: 0, d: 0 };
addEventListener('keydown', e => {
  if (e.code == 'F2') {
    e.preventDefault();
    setDbg(!dbg);
    return;
  }
  if (st == 'menu' && !e.repeat && /^Key[ABC]$/.test(e.code)) {
    const t = performance.now();
    if (t - (devK.t || 0) > 1500) devK.s = '';
    devK.t = t;
    devK.h.add(e.code);
    devK.s = (devK.s + e.code[3]).slice(-3);
  }
  if (
    st == 'menu' &&
    (e.code == 'Enter' || e.code == 'NumpadEnter') &&
    (devK.h.size == 3 || (devK.s == 'ABC' && performance.now() - devK.t < 1500))
  ) {
    e.preventDefault();
    devK.s = '';
    devK.h.clear();
    devMenu();
    return;
  }
  if (['Space', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(e.code) && st == 'play')
    e.preventDefault();
  if (e.repeat) return;
  K[e.code] = 1;
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) jb = 0.12;
});
addEventListener('keyup', e => delete K[e.code]);
const clearIn = () => {
  for (const k in K) delete K[k];
  TT.l = TT.r = TT.j = TT.d = 0;
  joyOff();
  document.querySelectorAll('#pad button').forEach(b => b.classList.remove('on'));
};
addEventListener('blur', clearIn);
document.addEventListener('visibilitychange', clearIn);
const bind = (id, k) => {
  const b = $(id),
    off = () => {
      TT[k] = 0;
      b.classList.remove('on');
    };
  b.addEventListener('pointerdown', e => {
    e.preventDefault();
    try {
      b.setPointerCapture(e.pointerId);
    } catch (_) {}
    TT[k] = 1;
    b.classList.add('on');
    if (k == 'j') jb = 0.12;
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, off));
  b.addEventListener('contextmenu', e => e.preventDefault());
};
cv.style.touchAction = 'none';
const aimSet = e => {
  const r = cv.getBoundingClientRect();
  aim.sx = ((e.clientX - r.left) / r.width) * W;
  aim.sy = ((e.clientY - r.top) / r.height) * H;
  aim.touch = e.pointerType != 'mouse';
};
cv.addEventListener('pointermove', e => {
  aimSet(e);
  aim.on = 1;
});
cv.addEventListener('pointerdown', e => {
  if (st != 'play') return;
  aimSet(e);
  aim.on = 1;
  aim.press = 1;
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
});
cv.addEventListener('pointerup', e => {
  aimSet(e);
  if (aim.press) {
    aim.press = 0;
    throwPill();
  }
  if (aim.touch) aim.on = 0;
});
cv.addEventListener('pointercancel', () => {
  aim.press = 0;
  aim.on = 0;
});
cv.addEventListener('pointerleave', () => {
  if (!aim.press) aim.on = 0;
});
bind('#bl', 'l');
bind('#br', 'r');
bind('#bj', 'j');
/* Joystick virtual: izquierda/derecha para moverse, hacia abajo para deslizarse */
const joyEl = $('#joy'),
  knob = $('#knob');
let joyId = null;
function joyOff() {
  joyId = null;
  TT.l = TT.r = TT.d = 0;
  if (joyEl.classList) {
    joyEl.classList.remove('on');
  }
  if (knob.style) knob.style.transform = '';
}
function joyMove(e) {
  const r = joyEl.getBoundingClientRect(),
    R = r.width / 2;
  let dx = (e.clientX - (r.left + R)) / R,
    dy = (e.clientY - (r.top + R)) / R;
  const l = Math.hypot(dx, dy);
  if (l > 1) {
    dx /= l;
    dy /= l;
  }
  TT.l = dx < -0.3 ? 1 : 0;
  TT.r = dx > 0.3 ? 1 : 0;
  TT.d = dy > 0.65 ? 1 : 0;
  knob.style.transform = 'translate(' + dx * R * 0.55 + 'px,' + dy * R * 0.55 + 'px)';
}
joyEl.addEventListener('pointerdown', e => {
  if (joyId != null) return;
  joyId = e.pointerId;
  try {
    joyEl.setPointerCapture(e.pointerId);
  } catch (_) {}
  joyEl.classList.add('on');
  joyMove(e);
  e.preventDefault();
});
joyEl.addEventListener('pointermove', e => {
  if (e.pointerId === joyId) joyMove(e);
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
  joyEl.addEventListener(ev, e => {
    if (e.pointerId === joyId) joyOff();
  });
/* Preferencia de control tactil (se pregunta la primera vez que se pulsa Jugar en un dispositivo tactil) */
let ctlPref = null;
try {
  ctlPref = localStorage.getItem('mishi_ctl');
} catch (e) {}
function setCtl(v) {
  ctlPref = v;
  try {
    localStorage.setItem('mishi_ctl', v);
  } catch (e) {}
  document.body.classList.toggle('joy', v == 'joy');
  document.body.classList.toggle('arr', v != 'joy');
  const sel = $('#ctlsel');
  if (sel) sel.value = v;
  joyOff();
}
setCtl(ctlPref == 'joy' || ctlPref == 'arr' ? ctlPref : 'arr');
if (ctlPref != 'joy' && ctlPref != 'arr') ctlPref = null;
if (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window) document.body.classList.add('t');
function setDbg(v) {
  dbg = v;
  $('#cdbg').checked = v;
}
