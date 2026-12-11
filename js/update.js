'use strict';

/* ===== ACTUALIZACION ===== */
function upd(dt) {
  if (LV == 3 && l3Phase(dt)) return; /* aturdido, fundido al sueno o minijuego del sueno */
  const p = pl;
  if (LV == 3) l3Pre(dt); /* plataformas moviles: arrastran al gato */
  p.pb = p.y + p.h;
  p.pvy = p.vy;
  const L = K.KeyA || K.ArrowLeft || TT.l,
    R = K.KeyD || K.ArrowRight || TT.r,
    held = K.Space || K.ArrowUp || K.KeyW || TT.j,
    D = K.KeyS || K.ArrowDown || TT.d;
  let d = (L ? -1 : 0) + (R ? 1 : 0);
  if (LV == 3 && L3.ph == 'dream') d = dreamRun(); /* en el sueno el gato corre solo */
  tm += dt;
  p.hurtT += dt;
  p.jt -= dt;
  if (p.kb > 0) {
    p.kb -= dt;
    d = 0;
  }
  if (d) {
    p.vx += d * (Math.sign(p.vx) == -d ? ACC * 2 : ACC) * dt;
    p.face = d;
  } else {
    const f = FR * dt;
    p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f;
  }
  p.slT = D ? p.slT + dt : 0;
  p.sl = p.ground && D && p.slT < 0.7 && Math.abs(p.vx) > 30;
  if (p.sl) p.vx += Math.sign(p.vx) * (FR + 260) * dt;
  if (p.star > 0) p.star -= dt;
  if (shk > 0) shk -= dt;
  const mv = MAXV * (p.sl ? 1.6 : 1);
  p.vx = clamp(p.vx, -mv, mv);
  p.coy = p.ground ? 0.1 : p.coy - dt;
  jb -= dt;
  if (jb > 0 && p.coy > 0) {
    p.vy = -JV;
    p.coy = 0;
    jb = 0;
    p.jt = 0.08;
    snd(320, 640, 0.14);
  }
  if (!held && p.vy < -120) p.vy = -120;
  p.vy = Math.min(p.vy + GR * dt, MAXF);
  p.ground = 0;
  p.hitX = 0;
  moveX(p, p.vx * dt);
  moveY(p, p.vy * dt);
  if (LV == 3) l3Land(); /* aterrizar sobre plataformas moviles */
  if (p.inv > 0) p.inv -= dt;
  if (p.ground) {
    p.sy = p.y + p.h;
    if (Math.abs(p.vx) > 12) p.ra += dt * (5 + (Math.abs(p.vx) / MAXV) * 7);
    else p.it += dt;
    const ty = Math.floor((p.y + p.h + 1) / 16);
    if (solid(Math.floor((p.x + 2) / 16), ty) && solid(Math.floor((p.x + p.w - 2) / 16), ty))
      safe = { x: p.x, y: p.y };
  }
  if (LV == 3 && l3Post(dt)) return; /* pinchos, lamparas, caidas desde los tejados, sueno */
  if (p.y > LH * 16 + 24) {
    if (lose()) return;
    p.x = safe.x;
    p.y = safe.y;
    p.vx = p.vy = 0;
    p.inv = 1.5;
  }
  for (const m of mice) {
    if (m.dead) {
      m.t -= dt;
      continue;
    }
    m.vy = Math.min(m.vy + GR * dt, MAXF);
    m.ground = 0;
    m.hitX = 0;
    m.at += dt;
    moveX(m, m.dir * m.spd * dt);
    moveY(m, m.vy * dt);
    const fx = m.dir > 0 ? m.x + m.w + 1 : m.x - 1;
    if (m.hop && m.ground && (m.ht += dt) > 1.4) {
      m.vy = -260;
      m.ht = 0;
    }
    if (m.hitX || (m.ground && !solid(Math.floor(fx / 16), Math.floor((m.y + m.h + 1) / 16)))) m.dir *= -1;
  }
  for (const c of coins) {
    if (c.pt > 0) c.pt -= dt;
    if (!c.got && ov(p, c)) {
      c.got = 1;
      c.pt = 0.3;
      got++;
      snd(900, 1500, 0.1);
    }
  }
  for (const m of mice)
    if (!m.dead && ov(p, m)) {
      if ((p.pvy > 0 && p.pb <= m.y + 4) || p.star > 0 || p.sl) {
        m.dead = 1;
        m.t = 1.1;
        if (!(p.star > 0) && !p.sl) p.vy = -230;
        kills++;
        shk = 0.12;
        snd(220, 80, 0.15);
      } else if (p.inv <= 0) {
        if (hurt(m)) return;
      }
    }
  alertT = Math.max(0, alertT - dt);
  for (const c of cps) {
    if (c.on) {
      c.t += dt;
      continue;
    }
    if (ov(p, { x: c.cx - 8, y: c.gy - 26, w: 16, h: 26 })) {
      c.on = 1;
      c.t = 0;
      spawn = { x: c.cx - p.w / 2, y: c.gy - p.h, sy: c.gy };
      safe = { x: spawn.x, y: spawn.y };
      msg('¡Punto de control ' + cps.filter(q => q.on).length + '/' + cps.length + '!');
      [523, 659, 784].forEach((f, i) => setTimeout(() => snd(f, f * 1.02, 0.14, 'triangle'), i * 90));
    }
  }
  if (pill && !pill.got && ov(p, pill)) {
    pill.got = 1;
    hasPill = 1;
    msg('¡Somnífero! Apunta (línea guía) y lánzalo al mini boss mareado');
    snd(500, 1300, 0.25, 'triangle');
  }
  for (const d of dogs) {
    d.at += dt;
    if (d.s != 'asleep') {
      const bgr = d.ground;
      d.vy = Math.min(d.vy + GR * dt, MAXF);
      d.ground = 0;
      d.hitX = 0;
      d.st += dt;
      d.it -= dt;
      d.jc -= dt;
      d.cool -= dt;
      d.grace -= dt;
      if (bgr || d.gy == null) d.gy = d.y + d.h;
      const pc = p.x + p.w / 2,
        dx = pc - (d.x + d.w / 2),
        adx = Math.abs(dx);
      /* "alto": el gato esta POSADO en algo que el chihuahua no alcanza (no cuenta saltar en el aire) */
      const high = d.gy - p.sy > MB_HIGH,
        inArena = pc > d.ax0 - 24 && pc < d.ax1 + 24;
      const near = adx < MB_SIGHT && !high && inArena && Math.abs(p.sy - d.gy) <= MB_HIGH;
      const give = why => {
        d.agit = 1;
        d.s = 'lost';
        d.st = 0;
        d.stuck = 0;
        d.cool = 1.2;
        if (why) msg(why);
      };
      const chaseOk = () => near && reach(d);
      let spd = 0;
      switch (d.s) {
        case 'patrol':
          spd = d.agit ? MB_PATROL_AGIT : MB_PATROL;
          if (d.cool <= 0 && near) {
            d.s = 'bark';
            d.st = 0;
            alertT = 1.5;
            msg('¡' + d.name + ' te vio!');
          }
          break;
        case 'bark':
          d.dir = Math.sign(dx) || 1;
          alertT = Math.max(alertT, 0.3);
          if (d.st > 0.9) {
            if (chaseOk()) {
              d.s = 'chase';
              d.st = 0;
              d.stuck = 0;
            } else give();
          }
          break;
        case 'chase': {
          alertT = Math.max(alertT, 0.3);
          d.dir = Math.sign(dx) || d.dir;
          spd = Math.min(d.rage ? 120 : 100, 55 + d.st * MB_ACCEL);
          if (!chaseOk()) give('El chihuahua te perdió de vista');
          else if (d.st > MB_CHASE_T) {
            d.s = 'tired';
            d.st = 0;
            msg('¡El chihuahua se cansó!');
          } else if (d.stuck > 0.5) give('El chihuahua no puede alcanzarte');
          break;
        }
        case 'tired':
          if (d.st > MB_TIRED_T) {
            d.s = 'patrol';
            d.st = 0;
            d.cool = 2;
            d.grace = 0.6;
          }
          break;
        case 'lost':
          if (d.st > 1.8) {
            d.s = 'patrol';
            d.st = 0;
          }
          break;
        case 'hurt':
          if (d.st > 0.8) {
            d.grace = 0.6;
            if (chaseOk()) {
              d.s = 'chase';
              d.st = 0;
              d.stuck = 0;
              alertT = 1;
            } else give();
          }
          break;
        case 'groggy':
          spd = 14;
          d.gt -= dt;
          if (d.gt <= 0) {
            d.hp = 1 + Math.floor(Math.random() * MB_HP);
            d.s = 'bark';
            d.st = 0;
            d.it = 0;
            d.rage = 1;
            d.grace = 0.8;
            alertT = 1;
            pillBack();
            msg(
              '¡' +
                d.name +
                ' se recuperó con ' +
                d.hp +
                (d.hp > 1 ? ' vidas!' : ' vida!') +
                ' Pisotéalo otra vez'
            );
          }
          /* se recupera con 1, 2 o 3 vidas al azar */ break;
      }
      /* movimiento horizontal: nunca sale de su arena ni se tira por los huecos */
      const px = d.x;
      if (spd) {
        const fx = d.dir > 0 ? d.x + d.w + 1 : d.x - 1,
          fr = Math.floor((d.y + d.h + 1) / 16),
          fc = Math.floor(fx / 16),
          ahead = !(
            solid(fc, fr) ||
            solid(fc, fr + 1) ||
            solid(fc, fr + 2)
          ); /* solo evita caidas de mas de 2 bloques; bajar 1-2 bloques si puede */
        if (bgr && ahead) {
          if (d.s == 'patrol' || d.s == 'groggy') d.dir *= -1;
        } else {
          moveX(d, d.dir * spd * dt);
          if (d.x < d.ax0) {
            d.x = d.ax0;
            d.hitX = 1;
          } else if (d.x + d.w > d.ax1) {
            d.x = d.ax1 - d.w;
            d.hitX = 1;
          }
          if (d.hitX) {
            if (d.s == 'patrol' || d.s == 'groggy') d.dir *= -1;
          }
        }
        /* no se encimen: si patrullando choca con el otro chihuahua, se da la vuelta */
        if (d.s == 'patrol')
          for (const o of dogs)
            if (o !== d && o.s != 'asleep' && ov(d, o) && Math.sign(o.x - d.x) == d.dir) d.dir *= -1;
      }
      /* si quiere avanzar y no avanza (pared, borde de la arena, hueco), cuenta como atascado */
      if (d.s == 'chase' && adx > 14 && Math.abs(d.x - px) < spd * dt * 0.3) d.stuck += dt;
      else d.stuck = 0;
      /* saltos cortos: subir un escalon o alcanzar a un gato que esta un poco mas alto */
      if (d.s == 'chase' && bgr && d.jc <= 0) {
        const tx = Math.floor((d.dir > 0 ? d.x + d.w + 2 : d.x - 2) / 16),
          ty = Math.floor((d.y + d.h - 2) / 16),
          step = solid(tx, ty) && !solid(tx, ty - 1) && !solid(tx, ty - 2);
        const above = adx < 44 && d.gy - p.sy >= 8 && d.gy - p.sy <= MB_HIGH;
        if (step || above) {
          d.vy = -MB_JUMP;
          d.jc = 1.2;
        }
      }
      moveY(d, d.vy * dt);
      if (d.s == 'bark' || d.s == 'chase')
        if ((d.bk = (d.bk || 0) - dt) < 0) {
          d.bk = 0.28;
          snd(900, 450, 0.07, 'square');
        }
      /* contacto con el gato */
      if (ov(p, d)) {
        const sm = p.pvy > 0 && p.pb <= d.y + 5;
        if (d.s == 'groggy') {
          if (sm) p.vy = -200; /* mareado: inofensivo; solo el somnifero lanzado lo duerme */
        } else if (d.s == 'hurt') {
          if (sm) p.vy = -220;
        } else if (sm || p.star > 0) {
          d.hp--;
          if (!(p.star > 0))
            p.vy = -260; /* sin invulnerabilidad del gato: el otro chihuahua SI puede morderte */
          for (const o of dogs)
            if (o !== d && ['patrol', 'lost', 'tired'].includes(o.s)) {
              o.s = 'bark';
              o.st = 0.5;
              o.cool = 0;
              o.dir = Math.sign(p.x - o.x) || 1;
              alertT = Math.max(alertT, 1);
            } /* el companero sale a defenderlo */
          shk = 0.3;
          snd(500, 120, 0.3, 'sawtooth');
          if (d.hp <= 0) {
            d.hp = 0;
            d.s = 'groggy';
            d.st = 0;
            d.gt = d.gmax = groggyTime();
            alertT = 0;
            msg(
              hasPill
                ? '¡Mareado! Apunta y lanza el somnífero (1 oportunidad)'
                : '¡Mareado! Corre por el somnífero 💊 y lánzalo'
            );
          } else {
            d.s = 'hurt';
            d.st = 0;
            d.rage = 1;
            msg('¡Golpe! Le quedan ' + d.hp + ' · está furioso');
          }
        } else if (d.s != 'tired' && d.grace <= 0 && p.inv <= 0 && !(p.kb > 0)) {
          if (hurt(d)) return;
        } /* aturdido (hurt/mareado/cansado) o recien recuperado: no muerde */
      }
      if (d.hint > 0) d.hint -= dt;
    }
  }
  if (pj) {
    pj.t += dt;
    let done = 0;
    for (let i = 0; i < 3 && !done; i++) {
      const h = dt / 3;
      pj.vy += PJ_G * h;
      pj.x += pj.vx * h;
      pj.y += pj.vy * h;
      pj.a += h * 14;
      const d = dogs.find(
        d =>
          d.s != 'asleep' && pj.x > d.x - 3 && pj.x < d.x + d.w + 3 && pj.y > d.y - 3 && pj.y < d.y + d.h + 3
      );
      if (d) {
        done = 1;
        if (d.s == 'groggy') {
          d.s = 'asleep';
          d.at = 0;
          alertT = 0;
          shk = 0.3;
          snd(700, 150, 0.6, 'sine');
          const left = dogs.filter(o => o.s != 'asleep').length;
          if (left) {
            pill.got = 0;
            msg('¡' + d.name + ' dormido! Falta ' + left + '. El somnífero reapareció en la plataforma');
          } else msg('¡Los dos chihuahuas están dormidos!');
        } else {
          pj = null;
          pillBack('Estaba muy activo: el somnífero se perdió. Reapareció en la plataforma');
          done = 2;
        }
      } else if (solid(Math.floor(pj.x / 16), Math.floor(pj.y / 16)) || pj.y > LH * 16 + 20 || pj.t > 3) {
        done = 2;
        pj = null;
        pillBack('Fallaste. El somnífero reapareció en la plataforma');
      }
    }
    if (done == 1) pj = null;
  }
  if (!hasKey && ov(p, key)) {
    hasKey = 1;
    msg('¡Llave conseguida!');
    snd(600, 1200, 0.2, 'triangle');
  }
  if (!fish.got && ov(p, fish)) {
    fish.got = 1;
    p.star = 6;
    msg('¡Invencible!');
    snd(400, 1600, 0.3, 'triangle');
  }
  if (!lever.on && ov(p, lever)) {
    lever.on = 1;
    for (const r of T) for (let x = 0; x < LW; x++) if (r[x] == 3) r[x] = 0;
    chunkClear();
    shk = 0.4;
    msg('¡La reja se abrió!');
    snd(120, 240, 0.4, 'sawtooth');
  }
  const B = boss;
  if (B.hp > 0) {
    const bgr = B.ground;
    B.vy = Math.min(B.vy + GR * dt, MAXF);
    B.ground = 0;
    B.hitX = 0;
    B.it -= dt;
    B.safe -= dt;
    if (p.x > 88 * 16 && B.it <= 0) {
      B.at += dt;
      moveX(B, B.dir * B.spd * dt);
      if (B.hitX) B.dir *= -1;
      else if (B.x < 91 * 16) B.dir = 1;
      else if (B.x + B.w > 108 * 16) B.dir = -1;
      if (bgr && (B.ht += dt) > 2.2) {
        B.vy = -300;
        B.ht = 0;
      }
    }
    moveY(B, B.vy * dt);
    if (ov(p, B)) {
      const st = p.pvy > 0 && p.pb <= B.y + 6;
      if ((st || p.star > 0) && B.it <= 0) {
        B.hp--;
        B.it = 0.8;
        B.safe = 1.5;
        p.inv = Math.max(p.inv, 0.8);
        B.spd += 15;
        shk = 0.35;
        if (st) p.vy = -300;
        snd(200, 60, 0.3, 'sawtooth');
        msg(B.hp > 0 ? '¡Golpe! Le quedan ' + B.hp : '¡Jefe derrotado!');
        if (B.hp <= 0) B.t = 1.1;
      } else if (st) {
        if (B.it > 0) p.vy = -220;
      } /* pisarlo mientras esta aturdido: rebote, sin danio */
      else if (B.safe <= 0 && p.inv <= 0 && !(p.star > 0) && !(p.kb > 0)) {
        if (hurt(B)) return;
      }
    } /* aturdido (0.8 s) + gracia (0.7 s) tras cada golpe: no te muerde */
  } else if (B.t > 0) B.t -= dt;
  if (ov(p, ex)) {
    if (ready()) {
      if (LV == 3) l3Door();
      else win();
      return;
    }
    if (LV == 3) {
      const n = L3.lamps.filter(l => l.on).length;
      msg('Falta apagar ' + n + (n > 1 ? ' lámparas' : ' lámpara'));
    }
    const f = [];
    {
      const mr = mice.filter(m => !m.dead).length;
      if (mr) f.push(mr + (mr > 1 ? ' ratones' : ' ratón'));
    }
    if (!hasKey) f.push('la llave');
    if (B.hp > 0) f.push('vencer al jefe');
    {
      const dl = dogs.filter(d => d.s != 'asleep').length;
      if (dl) f.push(dl > 1 ? 'dormir a los ' + dl + ' chihuahuas' : 'dormir al chihuahua');
    }
    if (LV != 3) msg('Falta: ' + f.join(', '));
  }
  const sm = Math.min(1, dt * 6),
    [tx, ty] = camTarget();
  cam += (tx - cam) * sm;
  camY += (ty - camY) * sm;
}
function win() {
  st = 'win';
  document.body.classList.remove('play');
  clearIn();
  $('#wstat').innerHTML =
    'Monedas: <b>' +
    got +
    ' / ' +
    coins.length +
    '</b><br>Ratones derrotados: <b>' +
    kills +
    '</b><br>Tiempo: <b>' +
    fm(tm) +
    '</b>';
  if (LV == 3)
    $('#wstat').innerHTML +=
      '<br>Lámparas apagadas: <b>' + L3.lamps.filter(l => !l.on).length + ' / ' + L3.lamps.length + '</b>';
  $('#next').style.display = LV < 3 ? '' : 'none';
  $('#win h2').textContent =
    LV == 1 ? '¡Nivel 1 completado!' : LV == 2 ? '¡Nivel 2 completado!' : '¡Nivel 3 completado! ¡Mishi despertó!';
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => snd(f, f * 1.01, 0.18), i * 130));
  setTimeout(() => show('win'), 350);
}
