// Titta på uppdraget: gruppen från sidan, i områdets landskap. Hjältarna vandrar ut, får syn på monstren (!),
// slåss i realtid med laddmätare (var och en agerar när mätaren är full), och vandrar hem med bytet. Man styr
// ingenting, men ett tryck på en hjälte hejar på den (mätaren fylls snabbare). Utgången är den som redan är lottad
// vid utskicket (p.res): striden här visar bara vägen dit, så kistan och berättelsen stämmer alltid med det man såg.
// Allt ritas i Drömgårdens kit: 1 bildpunkt = 1 spelpixel, ljus uppifrån vänster, sel-out-kontur, varma skuggor.
import { V, PAL, rect, panel, meter, shadow, blit, blitF, text, textW, wall } from './gfx.js';
import { hit, button } from './ui.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import * as A from './art.js';
import { MON, monSpr } from './monster.js';
import { SH, drawLand } from './landskap.js';
import { REGIONS, CLASSES } from './data.js';
import { S, now, heroById, power, useHorse, bumpDaily, horsesOk } from './state.js';
import { SCR, area, fmtTime, qTitle, regName, fit } from './screens.js';
import { priceText } from './shop.js';
import { play } from './sound.js';

const ARK = window.ARK;
const OUT = 0.3, BACK = 0.8;            // resans delar: ut 0–30 %, strid 30–80 %, hem 80–100 %

// vilka monster en uppdragstyp ger i varje område
const FOES0 = {
  beast: ['wolf rat', 'boar troll wolf', 'crab', 'wolf golem', 'yeti wolf snowman wyrm'],
  ghost: ['ghost', 'ghost', 'ghost', 'ghost', 'ghost snowman'],
  sneak: ['bandit rat', 'bandit', 'bandit', 'bandit', 'bandit wolf'],
  hunt: ['bird', 'bird boar', 'bird', 'bird', 'bird wyrm'],
  sea: ['serpent crab', 'serpent crab', 'serpent crab', 'serpent', 'serpent slime'],
  fire: ['imp', 'imp', 'imp crab', 'imp golem', 'wyrm snowman'],
  escort: ['bandit wolf', 'bandit boar', 'bandit crab', 'bandit golem', 'wolf yeti'],
  fetch: ['slime rat', 'slime bird', 'slime crab', 'slime imp', 'yeti snowman'],
};
const FOES = Object.fromEntries(Object.entries(FOES0).map(([k, v]) => [k, v.map((t) => t.split(' '))]));

// ======================================================================= STRIDEN (en simulering för ögat)
let B = null;                     // { id, phase, wave, heroes[], foes[], fx[], nums[], banner, t }
const CLS_SPD = { knight: 0.33, witch: 0.3, thief: 0.46, archer: 0.4, priest: 0.32, smith: 0.28, skald: 0.36 };
const H_POS = [[42, 122], [18, 138], [46, 156], [20, 172]];
// närstrid springer fram till monstret och slår (a2); de andra skjuter eller kastar från platsen
const MELEE = { knight: 1, thief: 1, smith: 1 };
const actHit = (a, isH) => (isH && MELEE[a.cls] ? 0.28 : 0.16), actEnd = (a, isH) => (isH && MELEE[a.cls] ? 0.62 : 0.42);
function partyOf(p) {
  const hs = p.heroes.map(heroById).filter(Boolean).map((h) => ({ h, cls: h.cls, name: h.name, pow: power(h), lvl: h.lvl }));
  if (p.guest) hs.push({ h: { cls: p.guest.klass, skin: 3, hair: 2, id: 'g' }, cls: p.guest.klass, name: p.guest.namn, pow: 6 + (p.guest.niva - 1) * 2, lvl: p.guest.niva, guest: true });
  return hs;
}
function newBattle(p) {
  const hs = partyOf(p).map((x, i) => ({ ...x, i, hp: 60 + x.lvl * 8, max: 60 + x.lvl * 8, atb: 0.2 + i * 0.25, act: null, hurt: 0, cheer: 0, x: 0 }));
  B = { id: p.id, p, phase: '', wave: 0, heroes: hs, foes: [], fx: [], nums: [], banner: null, t: 0, clear: 0, retreat: false, seed: p.seed | 0 };
}
const waves = (p) => Math.min(4, 1 + p.q.d);
function spawnWave(p, k, last) {
  const reg = p.q.r, list = FOES[p.q.kind] ? FOES[p.q.kind][reg] : ['slime'];
  const rr = ARK.rng(B.seed + k * 977), n = Math.min(3, 1 + Math.floor(p.q.d / 2) + (k % 2));
  const avg = B.heroes.reduce((a, h) => a + 8 + h.pow * 0.8, 0) / Math.max(1, B.heroes.length);
  const tough = last && p.res === 'fail' ? 7 : p.res === 'great' ? 0.75 : 1;
  B.foes = [];
  for (let i = 0; i < n; i++) {
    const type = list[Math.floor(rr() * list.length)], m = MON[type];
    const hp = Math.round(avg * (2.6 + rr() * 1.4) * m.hp * tough);
    B.foes.push({ type, i, hp, max: hp, atb: rr() * 0.5, spd: m.spd * (0.9 + rr() * 0.2), act: null, hurt: 0, dead: 0, x: 0, dmg: Math.round((5 + p.q.d * 2) * (last && p.res === 'fail' ? 2.6 : 1)) });
  }
}
const F_FEET = [126, 146, 166];
function foePos(f, w) { const m = MON[f.type], fx = w - 40 - [0, 26, 6][f.i] - m.w / 2, fy = F_FEET[f.i]; return [Math.round(fx), Math.round(fy - m.h - (m.fly ? 10 : 0))]; }
function heroPos(h) { return [H_POS[h.i][0], H_POS[h.i][1] - 29]; }
function num(x, y, s, col) { B.nums.push({ x, y, s: String(s), col, t: 0 }); }
function hitHero(h, d) {
  if (B.retreat) return;
  h.hp = Math.max(B.p.res === 'fail' && B.wave >= waves(B.p) ? 0 : Math.ceil(h.max * 0.2), h.hp - d); h.hurt = 0.35;
  const [x, y] = heroPos(h); num(x + 9, y - 2, d, PAL.rod1); play('hit', 0.55, 0.8);
  if (B.p.res === 'fail' && B.wave >= waves(B.p) && B.heroes.some((x2) => x2.hp <= x2.max * 0.25)) { B.retreat = true; B.banner = { s: L(['Too strong! Retreat!', 'För starka! Reträtt!']), t: 0, col: PAL.rod1 }; play('fail', 0.6); }
}
function hitFoe(f, d, w) {
  if (f.dead) return;
  f.hp = Math.max(0, f.hp - d); f.hurt = 0.3;
  const [x, y] = foePos(f, w); num(x + MON[f.type].w / 2, y - 2, d, PAL.gul0); play('hit', 0.6, 1.2);
  if (f.hp <= 0) f.dead = 0.01;
}
function act(a, isHero, w) {
  if (isHero) {
    const live = B.foes.filter((f) => !f.dead);
    if (!live.length) return;
    // prästen helar den som är mest skadad
    const weak = B.heroes.slice().sort((x, y) => x.hp / x.max - y.hp / y.max)[0];
    if (a.cls === 'priest' && weak.hp < weak.max * 0.6) { const v = Math.round(10 + a.pow * 0.6); weak.hp = Math.min(weak.max, weak.hp + v); const [x, y] = heroPos(weak); num(x + 9, y - 2, '+' + v, PAL.gras0); B.fx.push({ k: 'heal', x: x + 9, y: y + 12, t: 0 }); play('heal', 0.4); return; }
    const tgt = live[Math.floor(Math.random() * live.length)], [tx, ty] = foePos(tgt, w), m = MON[tgt.type];
    const d = Math.round((8 + a.pow * 0.8) * (0.85 + Math.random() * 0.3) * (B.p.res === 'great' ? 1.15 : 1));
    const [hx, hy] = heroPos(a), cx = tx + m.w / 2, cy = ty + m.h / 2;
    if (a.cls === 'witch' || a.cls === 'archer' || (a.cls === 'priest')) { B.fx.push({ k: a.cls === 'archer' ? 'arrow' : a.cls === 'priest' ? 'water' : 'orb', x0: hx + 14, y0: hy + 14, x1: cx, y1: cy, t: 0, dur: 0.3, on: () => hitFoe(tgt, d, w) }); play(a.cls === 'archer' ? 'arrow' : 'zap', 0.5); }
    else { B.fx.push({ k: a.cls === 'smith' ? 'slam' : a.cls === 'thief' ? 'stab' : 'slash', x: cx, y: cy, t: 0 }); hitFoe(tgt, d, w); if (a.cls === 'thief') setTimeout(() => B && hitFoe(tgt, Math.round(d * 0.4), w), 140); if (a.cls === 'smith') B.shake = 0.25; }
  } else {
    const live = B.heroes.filter((h) => h.hp > 0);
    if (!live.length) return;
    const tgt = live[Math.floor(Math.random() * live.length)], [x, y] = heroPos(tgt);
    B.fx.push({ k: 'claw', x: x + 9, y: y + 14, t: 0 }); hitHero(tgt, Math.round(a.dmg * (0.8 + Math.random() * 0.4)));
  }
}
function stepBattle(dt, w) {
  B.t += dt; B.shake = Math.max(0, (B.shake || 0) - dt);
  for (const n of B.nums) n.t += dt; B.nums = B.nums.filter((n) => n.t < 1.1);
  for (const f of B.fx) { f.t += dt; if (f.on && f.t >= f.dur) { f.on(); f.on = null; } } B.fx = B.fx.filter((f) => f.t < (f.dur || 0.35) + 0.15);
  if (B.banner) B.banner.t += dt;
  if (B.phase !== 'fight' || B.retreat) return;
  if (B.clear > 0) { B.clear -= dt; return; }
  if (B.won === B.wave) {
    if (B.wave < waves(B.p) && (B.tw | 0) > B.wave) { B.wave++; spawnWave(B.p, B.wave, B.wave >= waves(B.p)); B.banner = { s: L(['Fight {0}/{1}', 'Strid {0}/{1}'], Math.min(B.wave, waves(B.p)), waves(B.p)), t: 0, col: PAL.gul0 }; B.alarm = 1; play('board_new', 0.4); }
    return;
  }
  const all = [...B.heroes.map((a) => [a, true]), ...B.foes.filter((f) => !f.dead).map((a) => [a, false])];
  for (const [a, isH] of all) {
    a.hurt = Math.max(0, a.hurt - dt); a.cheer = Math.max(0, (a.cheer || 0) - dt);
    if (isH && a.hp <= 0) continue;
    if (a.act) { a.act.t += dt; if (!a.act.done && a.act.t >= actHit(a, isH)) { a.act.done = true; act(a, isH, w); } if (a.act.t >= actEnd(a, isH)) a.act = null; continue; }
    a.atb += dt * (isH ? CLS_SPD[a.cls] || 0.3 : a.spd) * (a.cheer > 0 ? 1.8 : 1);
    if (a.atb >= 1) { a.atb = 0; a.act = { t: 0 }; }
  }
  for (const f of B.foes) if (f.dead) f.dead += dt;
  if (B.foes.length && B.foes.every((f) => f.dead)) {
    B.clear = 2; B.won = B.wave; B.banner = { s: L(['Victory!', 'Seger!']), t: 0, col: PAL.gul0 }; play('success', 0.5);
    for (const h of B.heroes) h.hp = Math.min(h.max, h.hp + Math.round(h.max * 0.25));
  }
}

// ======================================================================= SKÄRMEN
SCR.watch = (c, dt) => {
  const a = area(), p = S.parties.find((x) => x.id === G.data?.id);
  wall(c, 0, a.y, V.W, a.h);
  if (!p) { G.go('guild'); return; }
  if (!B || B.id !== p.id) newBattle(p);
  const x = a.x, w = a.w, total = p.t1 - p.t0, left = p.t1 - now(), f = Math.max(0, Math.min(1, 1 - left / total)), home = left <= 0;
  const reg = p.q.r;
  // rubrik
  const bl = G.data?.from === 'map' ? L(['Map', 'Karta']) : L(['Guild', 'Gillet']), blw = Math.max(46, textW(bl) + 26);
  button(c, x + 4, a.y + 3, blw, 20, bl, () => G.go(G.data?.from || 'guild'), { kind: 'wood', icon: 'back' });
  text(c, fit(qTitle(p.q), w - blw - 12), x + blw + 9, a.y + 4, { color: PAL.pap0 });
  text(c, fit(regName(reg), w - blw - 12), x + blw + 9, a.y + 14, { color: PAL.kri1 });
  // fas
  const phase = home ? 'home' : f < OUT ? 'out' : f < BACK ? 'fight' : 'back';
  if (phase !== B.phase) {
    if (phase === 'back' || phase === 'home') { B.banner = null; B.foes = []; B.fx = []; B.clear = 0; }
    if (phase === 'fight') { B.wave = 1 + Math.min(waves(p) - 1, Math.floor((f - OUT) / (BACK - OUT) * waves(p))); spawnWave(p, B.wave, B.wave >= waves(p)); B.banner = { s: L(['Monsters ahead!', 'Monster framför!']), t: 0, col: PAL.gul0 }; play('board_new', 0.5); B.alarm = 1.2; }
    B.phase = phase;
  }
  B.tw = 1 + Math.min(waves(p) - 1, Math.floor(Math.max(0, f - OUT) / (BACK - OUT) * waves(p)));
  stepBattle(dt, w);
  if (B.alarm) B.alarm = Math.max(0, B.alarm - dt);
  // scenen
  const sy = a.y + 26, shake = B.shake ? Math.round(Math.sin(G.t * 60) * 2) : 0;
  c.save(); c.beginPath(); c.rect(x, sy, w, SH); c.clip();
  const walking = phase === 'out' || phase === 'back';
  const run = phase === 'back' && p.res === 'fail';
  B.scroll = (B.scroll || 0) + (walking ? dt * 16 * (phase === 'back' ? (run ? -2.4 : -1) : 1) : 0);
  drawLand(c, x + shake, sy, w, reg, B.scroll, G.t);
  // monstren som skymtar i slutet av vägen ut
  if (phase === 'out' && f > OUT - 0.04) { const pk = monSpr((FOES[p.q.kind] || FOES.fetch)[reg][0], reg, Math.floor(G.t * 3) % 2), m0 = MON[(FOES[p.q.kind] || FOES.fetch)[reg][0]]; blit(c, pk, x + w - 12 - m0.w / 2, sy + 130 - m0.h); }
  // hjältarna
  const ordered = B.heroes.slice().sort((h1, h2) => H_POS[h1.i][1] - H_POS[h2.i][1]);
  for (const h of ordered) {
    let [hx, hy] = heroPos(h);
    const down = phase === 'fight' && (h.hp <= 0 || (B.retreat && h.hp <= h.max * 0.25));
    let step = walking ? 1 + (Math.floor(G.t * (run ? 13 : 6) + h.i) % 2) : 0;
    if (h.act) {
      const t = h.act.t, th = actHit(h, true), te = actEnd(h, true);
      const tgt = MELEE[h.cls] && B.foes.find((fo) => !fo.dead);
      const dist = tgt ? Math.max(10, foePos(tgt, w)[0] - hx - 14) : 10;
      const k = t < th ? t / th : Math.max(0, 1 - (t - th) / (te - th));
      hx += Math.round(dist * (MELEE[h.cls] ? k * k * (3 - 2 * k) : k)); step = 1;
      if (MELEE[h.cls] && t < th) hy -= Math.round(Math.sin(k * Math.PI) * 4);
    }
    if (run) { hx -= 4; for (let k2 = 0; k2 < 3; k2++) { const ph = (G.t * 3 + h.i * 0.37 + k2 / 3) % 1; c.save(); c.globalAlpha = 0.7 * (1 - ph); rect(c, x + hx + 16 + ph * 16 + shake, sy + H_POS[h.i][1] - 3 - ph * 4, 3 + Math.round(ph * 3), 2 + Math.round(ph * 2), PAL.vit); c.restore(); } }
    if (h.hurt > 0) hx -= 2;
    if (B.clear > 0 || phase === 'home') hy -= Math.abs(Math.sin(G.t * 8 + h.i)) * 3 | 0;
    shadow(c, x + hx + 9 + shake, sy + H_POS[h.i][1], 6, 1);
    const flip = phase === 'back';      // a1: på hemvägen tittar de åt hemhållet
    if (h.hurt > 0 && Math.floor(G.t * 20) % 2) { c.save(); c.globalAlpha = 0.5; blitF(c, A.hero(h.h, step, true), x + hx + shake, sy + hy, flip); c.restore(); }
    else blitF(c, A.hero(h.h, step, down || run || Math.floor(G.t * 0.7 + h.i) % 7 === 0), x + hx + shake, sy + hy + (down ? 2 : 0), flip);
    if (down) for (let k = 0; k < 3; k++) { const an = G.t * 4 + k * 2.1; rect(c, x + hx + 9 + Math.cos(an) * 6, sy + hy - 2 + Math.sin(an) * 2, 2, 2, PAL.gul0); }
    // utropstecken när monstren dyker upp
    if (B.alarm > 0 || (phase === 'out' && f > OUT - 0.04)) { rect(c, x + hx + 8, sy + hy - 10, 3, 6, PAL.kontur); rect(c, x + hx + 8, sy + hy - 3, 3, 2, PAL.kontur); rect(c, x + hx + 9, sy + hy - 9, 1, 4, PAL.rod1); rect(c, x + hx + 9, sy + hy - 2, 1, 1, PAL.rod1); }
    if (h.cheer > 0) A.icon(c, 'heart', x + hx + 1, sy + hy - 14 - (1 - h.cheer / 1.2) * 8, { alpha: Math.min(1, h.cheer * 2) });
    if (phase === 'back' && p.res !== 'fail' && h.i === 0) A.icon(c, 'bag', x + hx + 1, sy + hy - 16);
    if (phase === 'fight' || phase === 'home') hit(x + hx - 2, sy + hy - 2, 22, 33, () => { if (h.hp > 0 && phase === 'fight') { h.cheer = 1.2; h.atb = Math.min(0.99, h.atb + 0.3); play('tap', 0.5, 1.4); bumpDaily('cheer5'); if (!S.seen.cheer) { S.seen.cheer = 1; G.st8('heja'); } } }, { quiet: true });
  }
  // monstren
  if (phase === 'fight') for (const fo of B.foes) {
    const m = MON[fo.type], [fx, fy0] = foePos(fo, w); let fx2 = fx, fy = fy0;
    if (fo.dead && fo.dead > 0.6) continue;
    if (fo.act) { const t = fo.act.t; fx2 -= t < 0.16 ? t / 0.16 * 10 : Math.max(0, 10 - (t - 0.16) / 0.26 * 10); }
    if (fo.hurt > 0) fx2 += 2;
    if (m.fly) fy += Math.round(Math.sin(G.t * 4 + fo.i) * 2);
    const im = monSpr(fo.type, reg, Math.floor(G.t * 3 + fo.i) % 2);
    shadow(c, x + fx + m.w / 2 + shake, sy + F_FEET[fo.i], Math.max(4, m.w / 3), 1);
    c.save();
    if (fo.dead) { c.globalAlpha = Math.max(0, 1 - fo.dead / 0.6); fy += fo.dead * 10; }
    else if (fo.hurt > 0 && Math.floor(G.t * 20) % 2) c.globalAlpha = 0.45;
    if (fo.type === 'ghost' && !fo.dead) c.globalAlpha *= 0.85;
    blit(c, im, x + fx2 + shake, sy + fy); c.restore();
    if (!fo.dead) { const bw = Math.max(12, m.w - 2); rect(c, x + fx + (m.w - bw) / 2 - 1, sy + fy0 - 5, bw + 2, 4, PAL.kontur); rect(c, x + fx + (m.w - bw) / 2, sy + fy0 - 4, Math.round(bw * fo.hp / fo.max), 2, fo.hp / fo.max > 0.35 ? PAL.rod1 : PAL.glod1); }
  }
  // effekter
  for (const e of B.fx) {
    const ex = (v) => x + v + shake;
    if (e.k === 'slash') { const n = Math.min(5, Math.floor(e.t / 0.05)); for (let i = 0; i < n; i++) { rect(c, ex(e.x - 6 + i * 3), sy + e.y - 6 + i * 3, 3, 2, i % 2 ? PAL.vit : PAL.sten0); } }
    else if (e.k === 'stab') { if (e.t < 0.25) { rect(c, ex(e.x - 7), sy + e.y - 1, 12, 1, PAL.gul0); rect(c, ex(e.x - 4), sy + e.y + 3, 9, 1, PAL.vit); } }
    else if (e.k === 'slam') { const r = 4 + e.t * 40; for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2; rect(c, ex(e.x + Math.cos(an) * r), sy + e.y + Math.sin(an) * r * 0.5, 2, 2, k % 2 ? PAL.glod1 : PAL.gul0); } }
    else if (e.k === 'claw') { if (e.t < 0.25) for (let i = 0; i < 3; i++) rect(c, ex(e.x - 4 + i * 3), sy + e.y - 5, 1, 9, PAL.rod1); }
    else if (e.k === 'heal') { for (let k = 0; k < 4; k++) { const yy = sy + e.y - e.t * 30 - k * 5; rect(c, ex(e.x - 5 + k * 3), yy, 3, 1, PAL.gras0); rect(c, ex(e.x - 4 + k * 3), yy - 1, 1, 3, PAL.gras0); } }
    else if (e.dur) {
      const t = Math.min(1, e.t / e.dur), px0 = e.x0 + (e.x1 - e.x0) * t, py0 = e.y0 + (e.y1 - e.y0) * t - Math.sin(t * Math.PI) * (e.k === 'arrow' ? 6 : 10);
      if (t < 1) {
        if (e.k === 'arrow') { rect(c, ex(px0 - 6), sy + py0, 7, 1, PAL.tra2); rect(c, ex(px0), sy + py0 - 1, 2, 3, PAL.sten0); rect(c, ex(px0 - 7), sy + py0 - 1, 2, 3, PAL.rod1); }
        else { const col = e.k === 'water' ? PAL.vat1 : PAL.lila1; rect(c, ex(px0 - 2), sy + py0 - 2, 5, 5, PAL.kontur); rect(c, ex(px0 - 1), sy + py0 - 1, 3, 3, col); rect(c, ex(px0 - 1), sy + py0 - 1, 1, 1, PAL.vit); for (let k = 1; k < 4; k++) rect(c, ex(px0 - k * 4), sy + py0 + Math.sin(G.t * 20 + k) * 2, 1, 1, col); }
      } else { for (let k = 0; k < 6; k++) { const an = k + e.t * 9, r2 = (e.t - e.dur) * 60; rect(c, ex(e.x1 + Math.cos(an) * r2), sy + e.y1 + Math.sin(an) * r2, 2, 2, e.k === 'water' ? PAL.vat0 : PAL.lila0); } }
    }
  }
  for (const n of B.nums) text(c, n.s, x + n.x + shake, sy + n.y - n.t * 14, { align: 'c', color: n.col, outline: PAL.kontur });
  // banderoll
  if (B.banner && B.banner.t < 1.8) { const bw = textW(B.banner.s) + 16; panel(c, x + w / 2 - bw / 2, sy + 8, bw, 15, 'dark'); text(c, B.banner.s, x + w / 2, sy + 11, { align: 'c', color: B.banner.col }); }
  if (phase === 'home') { shadow(c, x + w - 49, sy + 152, 10, 1); blit(c, A.chestSpr(Math.floor(G.t * 2) % 2 === 0), x + w - 60, sy + 136); }
  c.restore();
  rect(c, x, sy + SH, w, 1, PAL.kontur);
  G.toastY = sy + SH - 34;
  // resan som en linje: gillet → striden → hem
  let y = sy + SH + 6;
  const lx = x + 22, lw = w - 44;
  A.icon(c, 'guild', x + 3, y - 2); A.icon(c, 'risk', lx + lw * (OUT + BACK) / 2 - 8, y - 2); A.icon(c, 'chest', x + w - 19, y - 2);
  rect(c, lx, y + 6, lw, 2, PAL.tra3); rect(c, lx + lw * OUT, y + 6, lw * (BACK - OUT), 2, PAL.rod2);
  rect(c, lx, y + 6, Math.round(lw * f), 2, PAL.gul1);
  blit(c, A.mini(B.heroes[0]?.cls || 'knight', walking ? Math.floor(G.t * 5) % 2 : 0), lx + lw * f - 4, y);
  y += 20;
  const status = phase === 'home' ? L(['Home! Open the chest', 'Hemma! Öppna kistan']) : phase === 'out' ? L(['On the road to {0}', 'På väg till {0}'], regName(reg)) : phase === 'back' ? (p.res === 'fail' ? L(['Heading home', 'På väg hem']) : L(['Heading home with the loot', 'På väg hem med bytet'])) : B.retreat ? L(['Too strong! Retreat!', 'För starka! Reträtt!'])
    : B.won === B.wave && B.clear <= 0 ? (B.wave >= waves(p) ? L(['All fights won!', 'Alla strider vunna!']) : L(['Resting before the next fight', 'Vilar inför nästa strid']))
      : L(['Fight {0}/{1}', 'Strid {0}/{1}'], Math.min(B.wave, waves(p)), waves(p));
  const hl = home ? '' : L(['Home in {0}', 'Hemma om {0}'], fmtTime(left));
  text(c, fit(status, w - 12 - textW(hl)), x + 4, y, { color: PAL.pap0 });
  if (!home) text(c, hl, x + w - 4, y, { align: 'r', color: PAL.gul1 });
  y += 14;
  // hjältarna: liv och laddning
  for (const h of B.heroes) {
    panel(c, x + 4, y, w - 8, 22, 'pap');
    A.portrait(c, h.h, x + 6, y + 2);
    text(c, fit(h.name, 70), x + 27, y + 2, { color: PAL.ink });
    text(c, L(['Lv {0}', 'Nv {0}'], h.lvl), x + 27, y + 11, { color: PAL.tra3 });
    const mx = x + 104, mw = w - 116;
    meter(c, mx, y + 4, mw, 5, h.hp / h.max, h.hp / h.max > 0.35 ? 'gras' : 'rod');
    meter(c, mx, y + 13, mw, 4, phase === 'fight' ? h.atb : 1, h.cheer > 0 ? 'gul' : 'kri');
    y += 24;
  }
  if (phase === 'fight' && !B.retreat && B.won !== B.wave) { text(c, L(['Tap a hero to cheer them on!', 'Tryck på en hjälte för att heja på!']), x + w / 2, y + 2, { align: 'c', color: PAL.gul1 }); }
  // knapp längst ner
  const by = a.y + a.h - 28;
  if (home) button(c, x + 20, by, w - 40, 22, L(['Open the chest', 'Öppna kistan']), () => { const pp = p; G.go('guild'); G.openHome(pp); }, { kind: 'go', icon: 'chest' });
  else if (horsesOk() && left > 10 * 60e3) button(c, x + 20, by, w - 40, 22, S.horses > 0 ? L(['Swift Horses ({0})', 'Snabba hästar ({0})'], S.horses) : L(['Swift Horses {0}', 'Snabba hästar {0}'], priceText('hastar')), () => G.hurry(), { kind: 'gold', icon: 'horse' });
  void CLASSES; void REGIONS; void useHorse; void say1;
};
// öppnar vyn för en grupp (från raden i gillet, kartan eller gruppens ruta)
export function watch(p, from = G.screen) { if (!p) return; if (G.modal) G.close(); G.go('watch', { id: p.id, from: from === 'watch' ? 'guild' : from }); bumpDaily('watch1'); G.onWatch?.(); G.st8(S.seen.watched ? 'titta' : 'forsta_titta'); if (!S.seen.watched) S.seen.watched = 1; }
G.watch = watch;
export const _strid = { MON, FOES, get B() { return B; } };
// s4: odjuret på tavlan och i rutan
G.beastSpr = (type, reg) => monSpr(type, reg, Math.floor(G.t * 2) % 2);
G.beastSize = (type) => MON[type];
