'use strict';

/* ===== AUDIO ===== */
let ac,
  vol = 0.5;
const snd = (f0, f1, d = 0.12, ty = 'square') => {
  if (!vol) return;
  try {
    ac = ac || new AudioContext();
    const t = ac.currentTime,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = ty;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0.15 * vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(t + d);
  } catch (e) {}
};

/* Musica de fondo en bucle (mas aguda con invencibilidad) */
const MEL = [220, 0, 262, 0, 247, 0, 196, 0, 220, 0, 262, 294, 330, 0, 294, 262];
let mi = 0;
const mus = (f, d) => {
  try {
    const t = ac.currentTime,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.05 * vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(t + d);
  } catch (e) {}
};
setInterval(() => {
  if (st != 'play' || !vol || !ac) return;
  const k = pl && pl.star > 0 ? 2 : 1,
    f = MEL[mi % 16];
  if (f) mus(f * k, 0.17);
  if (mi % 4 == 0) mus(110 * k, 0.3);
  mi++;
}, 170);
