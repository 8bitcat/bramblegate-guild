// Titta på uppdraget: gruppen från sidan, i områdets landskap. Hjältarna vandrar ut, får syn på monstren (!),
// slåss i realtid med laddmätare (var och en agerar när mätaren är full), och vandrar hem med bytet. Man styr
// ingenting, men ett tryck på en hjälte hejar på den (mätaren fylls snabbare). Utgången är den som redan är lottad
// vid utskicket (p.res): striden här visar bara vägen dit, så kistan och berättelsen stämmer alltid med det man såg.
// Allt ritas i Drömgårdens kit: 1 bildpunkt = 1 spelpixel, ljus uppifrån vänster, sel-out-kontur, varma skuggor.
import { V, PAL, ruta, bild, skugga, blek, inom } from './yta.js';
import { rum as bakgrund, papper, ror, skylt, kloss } from './mobler.js';
import { skriv, kort, textW } from './font.js';
import { hero, mini } from './figurer.js';
import { chestSpr } from './saker.js';
import { icon } from './ikoner.js';
import { yta } from './tryck.js';
import { knapp, mynt } from './knappar.js';
import { G, hander } from './gillet.js';
import { L } from './i18n.js';
import { MON, monSpr } from './monster.js';
import { SH, drawLand } from './landskap.js';
import { S, now, heroById, power, bumpDaily, horsesOk } from './state.js';
import { rum } from './rum/ram.js';
import { klockslag, uppdrag, omrade, niva } from './ord.js';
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

// ======================================================================= VYN
const RESAN = { out: OUT, fight: BACK, back: 1 };
const fasFor = (del, hemma) => (hemma ? 'home' : Object.keys(RESAN).find((f) => del < RESAN[f]) || 'back');
const vagFor = (p, del) => 1 + Math.min(waves(p) - 1, Math.floor(Math.max(0, del - OUT) / (BACK - OUT) * waves(p)));
function bytFas(p, fas, del) {
  if (fas === 'fight') { B.wave = vagFor(p, del); spawnWave(p, B.wave, B.wave >= waves(p)); B.banner = { s: L(['Monsters ahead!', 'Monster framför!']), t: 0, col: PAL.gul0 }; B.alarm = 1.2; play('board_new', 0.5); }
  else if (fas !== 'out') Object.assign(B, { banner: null, foes: [], fx: [], clear: 0 });
  B.phase = fas;
}
const blinkar = () => Math.floor(G.t * 20) % 2 > 0;

// en hjälte i scenen. s = { x, y (scenens hörn), fas, flyr, gar, w, skymt }
function malaHjalte(c, h, s) {
  const [px, py] = heroPos(h), fot = s.y + H_POS[h.i][1], nere = s.fas === 'fight' && (h.hp <= 0 || (B.retreat && h.hp <= h.max * 0.25));
  let x = s.x + px, y = s.y + py, bit = s.gar ? 1 + Math.floor(G.t * (s.flyr ? 13 : 6) + h.i) % 2 : 0;
  if (h.act) {                                        // utfallet: närstrid springer fram, de andra tar ett steg
    const { t } = h.act, traff = actHit(h, true), k = t < traff ? t / traff : Math.max(0, 1 - (t - traff) / (actEnd(h, true) - traff)), nara = MELEE[h.cls], mal = nara && B.foes.find((f) => !f.dead);
    x += Math.round((mal ? Math.max(10, foePos(mal, s.w)[0] - px - 14) : 10) * (nara ? k * k * (3 - 2 * k) : k)); bit = 1; if (nara && t < traff) y -= Math.round(Math.sin(k * Math.PI) * 4);
  }
  if (s.flyr) { x -= 4; for (let i = 0; i < 3; i++) { const u = (G.t * 3 + h.i * 0.37 + i / 3) % 1; blek(c, 0.7 * (1 - u), () => ruta(c, x + 20 + u * 16, fot - 3 - u * 4, 3 + Math.round(u * 3), 2 + Math.round(u * 2), PAL.vit)); } }
  if (h.hurt > 0) x -= 2;
  if (B.clear > 0 || s.fas === 'home') y -= Math.floor(Math.abs(Math.sin(G.t * 8 + h.i)) * 3);
  skugga(c, x + 9, fot, 6, 1);
  const blundar = nere || s.flyr || h.hurt > 0 || Math.floor(G.t * 0.7 + h.i) % 7 === 0;
  blek(c, h.hurt > 0 && blinkar() ? 0.5 : 1, () => bild(c, hero(h.h, bit, blundar), x, y + (nere ? 2 : 0), s.fas === 'back'));
  if (nere) for (let i = 0; i < 3; i++) { const v = G.t * 4 + i * 2.1; ruta(c, x + 9 + Math.cos(v) * 6, y - 2 + Math.sin(v) * 2, 2, 2, PAL.gul0); }
  if (B.alarm > 0 || s.skymt) skriv(c, '!', x + 9, y - 11, { mitt: true, farg: PAL.rod1, kant: PAL.kontur });
  if (h.cheer > 0) blek(c, Math.min(1, h.cheer * 2), () => icon(c, 'heart', x + 1, y - 14 - (1 - h.cheer / 1.2) * 8));
  if (s.fas === 'back' && B.p.res !== 'fail' && !h.i) icon(c, 'bag', x + 1, y - 16);
  if (s.fas === 'fight') yta(s.x + px - 3, s.y + py - 3, 24, 35, () => heja(h), true);
}
function heja(h) {
  if (h.hp <= 0) return;
  h.cheer = 1.2; h.atb = Math.min(0.99, h.atb + 0.3); play('tap', 0.5, 1.4); bumpDaily('cheer5');
  if (!S.seen.cheer) { S.seen.cheer = 1; G.st8('heja'); }
}
function malaMonster(c, f, s) {
  if (f.dead > 0.6) return;
  const m = MON[f.type], [px, py] = foePos(f, s.w), t = f.act?.t; let x = px, y = py;
  if (f.act) x -= t < 0.16 ? t / 0.016 : Math.max(0, 10 - (t - 0.16) / 0.026);
  if (f.hurt > 0) x += 2; if (m.fly) y += Math.round(Math.sin(G.t * 4 + f.i) * 2); if (f.dead) y += f.dead * 10;
  skugga(c, s.x + px + m.w / 2, s.y + F_FEET[f.i], Math.max(4, m.w / 3), 1);
  blek(c, f.dead ? 1 - f.dead / 0.6 : f.hurt > 0 && blinkar() ? 0.45 : f.type === 'ghost' ? 0.85 : 1, () => bild(c, monSpr(f.type, B.p.q.r, Math.floor(G.t * 3 + f.i) % 2), s.x + x, s.y + y));
  if (!f.dead) { const b = Math.max(14, m.w); ror(c, s.x + px + (m.w - b) / 2, s.y + py - 6, b, 4, f.hp / f.max, f.hp / f.max > 0.35 ? 'liv' : 'glod'); }
}
// en ring av gnistor
const ring = (c, x, y, r, n, tonA, tonB, platt = 1, vrid = 0) => { for (let i = 0; i < n; i++) { const v = i / n * Math.PI * 2 + vrid; ruta(c, x + Math.cos(v) * r, y + Math.sin(v) * r * platt, 2, 2, i % 2 ? tonA : tonB); } };
const EFFEKT = {
  slash(c, x, y, t) { for (let i = 0; i < Math.min(5, t * 20); i++) ruta(c, x - 6 + i * 3, y - 6 + i * 3, 3, 2, i % 2 ? PAL.vit : PAL.sten0); },
  stab(c, x, y, t) { if (t < 0.25) { ruta(c, x - 7, y - 1, 12, 1, PAL.gul0); ruta(c, x - 4, y + 3, 9, 1, PAL.vit); } },
  slam(c, x, y, t) { ring(c, x, y, 4 + t * 40, 10, PAL.glod1, PAL.gul0, 0.5); },
  claw(c, x, y, t) { if (t < 0.25) for (const dx of [-4, -1, 2]) ruta(c, x + dx, y - 5, 1, 9, PAL.rod1); },
  heal(c, x, y, t) { for (let i = 0; i < 4; i++) { const gx = x - 5 + i * 3, gy = y - t * 30 - i * 5; ruta(c, gx, gy, 3, 1, PAL.gras0); ruta(c, gx + 1, gy - 1, 1, 3, PAL.gras0); } },
};
const SKOTT = { arrow: [6, PAL.rod1], water: [10, PAL.vat1, PAL.vat0], orb: [10, PAL.lila1, PAL.lila0] };
function malaEffekt(c, e, s) {
  if (!e.dur) return EFFEKT[e.k](c, s.x + e.x, s.y + e.y, e.t);
  const [bage, ton, ljus] = SKOTT[e.k], t = e.t / e.dur;
  if (t >= 1) return ring(c, s.x + e.x1, s.y + e.y1, (e.t - e.dur) * 60, 6, ljus || PAL.gul0, ton, 1, e.t * 9);
  const x = s.x + e.x0 + (e.x1 - e.x0) * t, y = s.y + e.y0 + (e.y1 - e.y0) * t - Math.sin(t * Math.PI) * bage;
  if (e.k === 'arrow') { ruta(c, x - 6, y, 7, 1, PAL.tra2); ruta(c, x, y - 1, 2, 3, PAL.sten0); ruta(c, x - 7, y - 1, 2, 3, ton); return; }
  kloss(c, x - 2, y - 2, 5, 5, PAL.kontur); ruta(c, x - 1, y - 1, 3, 3, ton); ruta(c, x - 1, y - 1, 1, 1, PAL.vit); for (let i = 1; i < 4; i++) ruta(c, x - i * 4, y + Math.sin(G.t * 20 + i) * 2, 1, 1, ton);
}
function scenen(c, x, y, w, p, fas, del, dt) {
  const skak = B.shake ? Math.round(Math.sin(G.t * 60) * 2) : 0, flyr = fas === 'back' && p.res === 'fail', gar = fas === 'out' || fas === 'back', skymt = fas === 'out' && del > OUT - 0.04;
  const s = { x: x + skak, y, w, fas, flyr, gar, skymt };
  if (gar) B.scroll = (B.scroll || 0) + dt * (fas === 'out' ? 16 : flyr ? -38 : -16);
  inom(c, x, y, w, SH, () => {
    drawLand(c, s.x, y, w, p.q.r, B.scroll || 0, G.t);
    if (skymt) { const typ = (FOES[p.q.kind] || FOES.fetch)[p.q.r][0], m = MON[typ]; bild(c, monSpr(typ, p.q.r, Math.floor(G.t * 3) % 2), x + w - 12 - m.w / 2, y + 130 - m.h); }
    for (const h of [...B.heroes].sort((a, b) => H_POS[a.i][1] - H_POS[b.i][1])) malaHjalte(c, h, s);
    if (fas === 'fight') for (const f of B.foes) malaMonster(c, f, s);
    for (const e of B.fx) malaEffekt(c, e, s);
    for (const n of B.nums) skriv(c, n.s, s.x + n.x, y + n.y - n.t * 14, { mitt: true, farg: n.col, kant: PAL.kontur });
    if (fas === 'home') { skugga(c, x + w - 49, y + 152, 10, 1); bild(c, chestSpr(Math.floor(G.t * 2) % 2 === 0), x + w - 60, y + 136); }
    if (B.banner && B.banner.t < 1.8) skylt(c, B.banner.s, x + w / 2, y + 26, { mitt: true, ton: 'natt', farg: B.banner.col });
  });
}
function laget(p, fas, reg) {
  if (fas === 'home') return L(['Home! Open the chest', 'Hemma! Öppna kistan']);
  if (fas === 'out') return L(['On the road to {0}', 'På väg till {0}'], reg);
  if (fas === 'back') return p.res === 'fail' ? L(['Heading home', 'På väg hem']) : L(['Heading home with the loot', 'På väg hem med bytet']);
  if (B.retreat) return L(['Too strong! Retreat!', 'För starka! Reträtt!']);
  if (B.won !== B.wave || B.clear > 0) return L(['Fight {0}/{1}', 'Strid {0}/{1}'], Math.min(B.wave, waves(p)), waves(p));
  return B.wave >= waves(p) ? L(['All fights won!', 'Alla strider vunna!']) : L(['Resting before the next fight', 'Vilar inför nästa strid']);
}
// Överst scenen, kant i kant. Under den resan på en pergamentremsa och hjältarna sida vid sida med liv och laddning.
rum('watch', (c, a, dt) => {
  const p = S.parties.find((q) => q.id === G.data?.id); bakgrund(c, a.y, a.h);
  if (!p) return void G.go('guild');
  if (B?.id !== p.id) newBattle(p);
  const kvar = p.t1 - now(), hemma = kvar <= 0, del = Math.max(0, Math.min(1, 1 - kvar / (p.t1 - p.t0))), fas = fasFor(del, hemma), reg = omrade(p.q.r), { x, b } = a;
  if (fas !== B.phase) bytFas(p, fas, del);
  B.tw = vagFor(p, del); B.alarm = Math.max(0, (B.alarm || 0) - dt); stepBattle(dt, b);
  let y = a.y + 2; scenen(c, x, y, b, p, fas, del, dt);
  mynt(c, x + 17, y + 18, 12, 'back', () => G.go(G.data?.from || 'guild'), { ton: 'tra' });
  skylt(c, kort(`${uppdrag(p.q)} · ${reg}`, b - 46), x + 34, y + 10); y += SH; ruta(c, 0, y, V.W, 2, PAL.kontur); G.toastY = y - 34;

  papper(c, x + 4, y + 5, b - 8, 38); const vx = x + 24, vb = b - 48, vy = y + 33;
  const tid = hemma ? '' : L(['Home in {0}', 'Hemma om {0}'], klockslag(kvar)); skriv(c, kort(laget(p, fas, reg), b - 26 - textW(tid)), x + 10, y + 9); skriv(c, tid, x + b - 10, y + 9, { hoger: true, farg: PAL.kri3 });
  for (let i = 0; i < vb; i += 5) { const f = i / vb; ruta(c, vx + i, vy, 3, 2, f < del ? PAL.glod2 : f > OUT && f < BACK ? PAL.rod0 : PAL.pap3); }
  icon(c, 'guild', x + 6, y + 23); icon(c, 'risk', vx + vb * (OUT + BACK) / 2 - 8, y + 21); icon(c, 'chest', x + b - 23, y + 23); bild(c, mini(B.heroes[0]?.cls || 'knight', fas === 'out' || fas === 'back' ? Math.floor(G.t * 5) % 2 : 0), vx + vb * del - 4, y + 21); y += 48;

  const kb = Math.floor((b - 8 - 4 * (B.heroes.length - 1)) / B.heroes.length), smal = Math.min(kb, 112), start = x + (b - smal * B.heroes.length - 4 * (B.heroes.length - 1)) / 2;
  B.heroes.forEach((h, i) => {
    const hx = Math.round(start + i * (smal + 4)), del2 = h.hp / h.max, mitt = hx + smal / 2;
    papper(c, hx, y, smal, 53, h.cheer > 0 ? 'guld' : 'papper'); if (fas === 'fight') yta(hx, y, smal, 53, () => heja(h), true);
    skriv(c, kort(h.name, smal - 8), mitt, y + 4, { mitt: true }); skriv(c, niva(h.lvl), mitt, y + 15, { mitt: true, farg: PAL.tra3 });
    ror(c, hx + 5, y + 28, smal - 10, 7, del2, del2 > 0.35 ? 'kraft' : 'liv'); ror(c, hx + 5, y + 39, smal - 10, 5, fas === 'fight' ? h.atb : 1, h.cheer > 0 ? 'guld' : 'rykte');
  }); y += 60;
  if (fas === 'fight' && !B.retreat && B.won !== B.wave) skriv(c, kort(L(['Tap a hero to cheer them on!', 'Tryck på en hjälte för att heja på!']), b - 8), x + b / 2, y, { mitt: true, farg: PAL.gul1, skugga: PAL.kontur });
  const ky = a.y + a.h - 29;
  if (hemma) knapp(c, x + 18, ky, b - 36, 25, L(['Open the chest', 'Öppna kistan']), () => { G.go('guild'); G.openHome(p); }, { ton: 'glod', ikon: 'chest' });
  else if (horsesOk() && kvar > 6e5) knapp(c, x + 18, ky, b - 36, 25, S.horses > 0 ? L(['Swift Horses ({0})', 'Snabba hästar ({0})'], S.horses) : L(['Swift Horses {0}', 'Snabba hästar {0}'], priceText('hastar')), () => G.hurry(), { ton: 'guld', ikon: 'horse' });
});
// öppnar vyn för en grupp
export function watch(p, fran = G.screen) {
  if (!p) return;
  if (G.modal) G.close();
  G.go('watch', { id: p.id, from: fran === 'watch' ? 'guild' : fran }); bumpDaily('watch1'); hander('titta');
  G.st8(S.seen.watched ? 'titta' : 'forsta_titta'); S.seen.watched = 1;
}
G.watch = watch;
export const _strid = { MON, FOES, get B() { return B; } };
// provens grafikark ritar odjuren härifrån
G.beastSpr = (typ, r) => monSpr(typ, r, 0);
