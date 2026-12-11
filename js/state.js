'use strict';

/* ===== NIVEL Y ESTADO ===== */
/* LW y LH son variables: el nivel 3 usa un mundo mas alto (patio + tejados) y el sueno uno mas largo */
let LW = 112,
  LH = 14;
const ACC = 700,
  FR = 900,
  MAXV = 105,
  GR = 1000,
  JV = 340,
  MAXF = 400;
let T,
  SF,
  coins,
  mice,
  pl,
  ex,
  got,
  kills,
  tm,
  cam = 0,
  camR = 0,
  now = 0,
  toast = ['', 0],
  dbg = false,
  safe,
  jb = 0,
  key,
  fish,
  lever,
  boss,
  hasKey = 0,
  NEED = 0,
  shk = 0,
  LV = 1,
  cps = [],
  spawn = { x: 32, y: 165, sy: 176 },
  miniBoss = null,
  dogs = [],
  pill = null,
  hasPill = 0,
  pj = null,
  alertT = 0,
  GS = [];
/* ---- MINI BOSS INICIAL (chihuahua del nivel 2): ajustes ---- */
const MB_NAME = 'Mini Boss inicial',
  MB_HP = 3, // pisotones para dejarlo mareado
  MB_JUMP = 257, // salto corto: ~33 px (+15 % de altura sobre los 29 px anteriores)
  MB_SIGHT = 150,
  MB_HIGH = 30, // vision; mas alto que esto (px sobre su suelo) = no te alcanza
  MB_CHASE_T = 5,
  MB_TIRED_T = 2.2,
  MB_ACCEL = 45.5, // aceleracion al perseguir (px/s por s): +30 %
  MB_PATROL = 38,
  MB_PATROL_AGIT = 57, // caminar normal; tras perderte de vista: +50 %
  PJ_V = 270,
  PJ_G = 380; // persecucion max., descanso; lanzamiento del somnifero: velocidad y gravedad
const BOSS_S = 2.4,
  ready = () =>
    LV == 3
      ? l3Ready()
      : hasKey && boss.hp <= 0 && mice.every(m => m.dead) && dogs.every(d => d.s == 'asleep');
/* Tiempo mareado = lo justo para llegar al somnifero (si no lo tienes), apuntar y lanzar una vez */
const groggyTime = () => {
  if (hasPill || !pill) return 3.5;
  const pc = pl.x + pl.w / 2;
  return clamp(3 + (pl.sy < pill.y + 20 ? 0 : 2.2) + Math.abs(pc - pill.x) / 75, 4.5, 10);
};
const pillBack = m => {
  if (pill && !hasPill && !pj) {
    pill.got = 0;
    if (m) msg(m);
  }
};
