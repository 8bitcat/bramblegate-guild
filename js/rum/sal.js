// Gillesalen. Hela rummet är en enda lång vägg: salen med brasan och hjältarna, hyllan med det man kan göra där,
// kartremsorna för grupperna som är ute och sist korktavlan med lapparna.
import { L } from '../i18n.js';
import { V, PAL, ruta, bild, skugga, blek, inom, slump } from '../yta.js';
import { vagg, bjalke, kork, lapp, papper, skylt, massing, ror, uddar, timglas, prick, kloss } from '../mobler.js';
import { skriv, bryt, kort, textW, RAD } from '../font.js';
import { hero, mini } from '../figurer.js';
import { icon, CLS_ICON } from '../ikoner.js';
import { HALL_H, hallLayout, hallBg, signSpr, noteSpr, chestSpr, trophySpr, fireSpr, dummySpr, cotSpr, haySpr, shoeSpr, tableSpr, petSpr, bannerSpr, garlandSpr } from '../saker.js';
import { CURIOS, ACHS } from '../data.js';
import {
  S, now, today, persist, refreshBoard, chainNote, festNote, expNote, nextRefill, partiesHome, tables, travelMin, goldKey, giftReady, heroState, heroById,
  festNow, festActive, festGiftReady, passReady, dailyLeft, banner, pet, curioCount, horsesOk, beast, beastOn,
} from '../state.js';
import { achCount, achUnseen } from '../mal.js';
import { uppdrag, restid, klockslag, tal } from '../ord.js';
import { MON, monSpr } from '../monster.js';
import { lappen } from '../grupp.js';
import { yta, rull, rullaTill } from '../tryck.js';
import { knapp, mynt } from '../knappar.js';
import { G, plats } from '../gillet.js';
import { play } from '../sound.js';
import { rum } from './ram.js';

const sarskilda = () => [chainNote(), festNote(), expNote()].filter(Boolean);
const visaByggen = () => G.show('upgrades');

// ---------- hjältarna som går omkring ----------
// En vandrare är hemma, på väg ut, ute eller på väg in. I dörren går de in i bilden (djup 0–1) och tonas bort.
const folk = new Map();
class Vandrare {
  constructor(nr, lage, bredd) { Object.assign(this, { lage, x: 20 + (nr * 53) % Math.max(40, bredd - 70), rad: nr % 3, vila: Math.random() * 3, mal: null, djup: 0, vand: false, steg: 0, blink: 1 + Math.random() * 4 }); }
  byt(lage, mal, vila) { Object.assign(this, { lage, mal, vila }); }
  ga(dt, fart) {                                      // → framme?
    const kvar = this.mal - this.x, bit = fart * dt; this.vand = kvar < 0; this.steg = 1 + Math.floor(G.t * fart / 2.6) % 2;
    if (Math.abs(kvar) > bit) { this.x += Math.sign(kvar) * bit; return false; }
    this.x = this.mal; this.mal = null; return true;
  }
  lev(dt, ute, nr, dorr, bredd) {
    this.steg = 0; this.vila -= dt; this.blink -= dt; if (this.blink < -0.15) this.blink = 2 + Math.random() * 4;
    if (ute && (this.lage === 'hemma' || this.lage === 'in')) this.byt('ut', dorr, (nr % 3) * 0.15);
    if (!ute && this.lage === 'ute') { this.x = dorr; this.djup = 1; this.byt('in', 12 + Math.random() * (bredd - 60), (nr % 3) * 0.4); }
    if (this.lage === 'ute' || this.vila > 0) return;
    if (this.lage === 'ut') { if (this.mal !== null) this.ga(dt, 26); else { this.djup += dt * 2.5; this.steg = 1 + Math.floor(G.t * 8) % 2; if (this.djup >= 1) this.lage = 'ute'; } }
    else if (this.djup > 0) { this.djup = Math.max(0, this.djup - dt * 2.5); this.steg = 1 + Math.floor(G.t * 8) % 2; }
    else if (this.mal === null) this.mal = 12 + Math.random() * (bredd - 40);
    else if (this.ga(dt, this.lage === 'in' ? 26 : 14)) this.byt('hemma', null, 2 + Math.random() * 6);
  }
}
function folket(c, y, dt, dorr) {
  let iDorren = false;
  const synliga = S.heroes.flatMap((h, i) => {
    const ute = heroState(h) === 'out'; if (!folk.has(h.id)) folk.set(h.id, new Vandrare(i, ute ? 'ute' : 'hemma', V.W));
    const v = folk.get(h.id); v.lev(dt, ute, i, dorr - 9, V.W); iDorren ||= v.djup > 0 && v.lage !== 'ute';
    return v.lage === 'ute' ? [] : [{ h, v, fy: 100 + (v.lage === 'hemma' ? v.rad * 8 : 0) - Math.round(v.djup * 12) }];
  });
  for (const { h, v, fy } of synliga.sort((a, b) => a.fy - b.fy)) {
    const x = Math.round(v.x), sarad = h.hurt > now();
    if (!v.djup) skugga(c, x + 9, y + fy + 27, 6, 1);
    blek(c, 1 - v.djup, () => bild(c, hero(h, v.steg, v.blink < 0 || sarad), x, y + fy, v.vand));
    if (sarad) icon(c, 'heart', x + 11, y + fy - 2);
    if (v.lage === 'hemma') yta(x, y + fy, 18, 28, () => G.show('hero', { id: h.id }));
  }
  const prat = G.bark && !G.modal && G.t >= G.bark.t && G.t < G.bark.t + 3.5 && synliga.find((s) => s.h.id === G.bark.id);
  if (prat) {
    const rader = bryt(G.bark.msg, 116), b = Math.max(...rader.map((r) => textW(r))) + 10, h = rader.length * RAD + 6, mx = prat.v.x + 9, x = Math.max(V.cx + 2, Math.min(V.cx + V.cw - b - 2, Math.round(mx - b / 2))), py = y + prat.fy - h - 5;
    papper(c, x, py, b, h); ruta(c, mx - 1, py + h - 1, 3, 2, PAL.pap2); ruta(c, mx, py + h + 1, 1, 2, PAL.pap4);
    rader.forEach((r, i) => skriv(c, r, x + 5, py + 3 + i * RAD, { farg: PAL.ink }));
  }
  return iDorren;
}

// ---------- salen ----------
const HIMMEL = [[0.3, '#5a90dc'], [0.5, '#8cc4ec'], [0.62, '#c4e4ee'], [0.7, PAL.gras3], [1, PAL.gras2]];
function oppenDorr(c, D, y) {                         // valvet, dalen utanför och stigen in
  const x = D.x + 4, b = D.w - 8, h = D.h - 4, topp = y + D.y + 4;
  for (let i = 0; i < h; i++) { const valv = Math.round(Math.max(0, 7 - i) ** 2 / 7); ruta(c, x + valv, topp + i, b - valv * 2, 1, HIMMEL.find(([gr]) => i / h <= gr)[1]); }
  for (let i = 0; i < h * 0.3; i++) { const halv = 5 - i * 0.28; ruta(c, x + b / 2 - halv, topp + h - 1 - i, halv * 2, 1, i % 3 ? '#e4b87c' : '#d0a064'); }
}
let dorrT = -9;
function salen(c, y, dt) {
  const P = hallLayout(V.W), { fire: E, board: T, door: D } = P, hemma = partiesHome();
  bild(c, hallBg(V.W), 0, y);
  ruta(c, E.x + 10, y + 7, 30, 2, PAL.tra3); bild(c, bannerSpr(banner()), E.x + 11, y + 8);
  if (festActive()) bild(c, garlandSpr(V.W, Math.floor(G.t * 1.5) % 4, festNow().icon), 0, y + 6);
  bild(c, fireSpr(Math.floor(G.t * 7) % 3), E.x + 14, y + E.y + E.h - 19);
  blek(c, 0.08 + 0.03 * Math.sin(G.t * 9), () => ruta(c, E.x - 4, y + E.y + 10, E.w + 8, 60, PAL.glod0));
  // tavlan på väggen är en bild av korktavlan längre ner: ett tryck rullar dit
  bild(c, signSpr(), T.x + (T.w >> 1) - 26, y + T.y - 12); skriv(c, kort(L(['QUESTS', 'UPPDRAG']), 50), T.x + T.w / 2, y + T.y - 8, { mitt: true, farg: PAL.pap0, skugga: PAL.tra4 });
  const kol = Math.floor((T.w - 8) / 16);
  [...sarskilda(), ...S.board.notes].slice(0, kol * 3).forEach((q, i) => bild(c, noteSpr(+q.id || i, !!(q.chain || q.fest || q.exp)), T.x + 4 + (i % kol) * 16 + (i * 7) % 3, y + T.y + 6 + Math.floor(i / kol) * 18 + (i * 5) % 3));
  yta(T.x, y + T.y, T.w, T.h, () => rullaTill('guild', tavlansLage));
  S.trophies.slice(-8).forEach((t, i) => { const [hyl, dx, steg] = i < 4 ? [P.mantel, 2, 13] : [P.shelf, 4, 12]; bild(c, trophySpr(t), hyl.x + dx + (i % 4) * steg, y + hyl.y - 13); });

  if (goldKey()) icon(c, 'crown', D.x + D.w / 2 - 8, y + D.y - 18);
  if (S.up.stable) bild(c, shoeSpr(), D.x + (D.w >> 1) - 5, y + D.y - 12);
  if (hemma.length || G.t - dorrT < 0.3) oppenDorr(c, D, y);
  if (hemma.length) {
    const kx = D.x + D.w / 2 - 11, ky = y + D.y + D.h - 4 + Math.round(Math.sin(G.t * 5) * 1.5);
    skugga(c, kx + 11, y + D.y + D.h + 14, 10, 2); bild(c, chestSpr(false), kx, ky);
    for (const [gx, gy, fas] of [[3, -2, 0], [18, 1, 1]]) if (Math.floor(G.t * 3) % 2 === fas) ruta(c, kx + gx, ky + gy, 1, 1, PAL.gul0);
    if (hemma.length > 1) skriv(c, `×${hemma.length}`, kx - 14, ky + 4, { farg: PAL.gul0, kant: PAL.kontur });
    yta(D.x - 4, y + D.y, D.w + 10, D.h + 20, () => G.openHome()); plats('chest', D.x - 4, y + D.y, D.w + 8, D.h + 20);
  }
  bild(c, tableSpr(), V.W - (V.W > 240 ? 72 : 52), y + 128);
  // det som är byggt står i salen
  for (const [k, im, x, yy] of [['yard', dummySpr, T.x - 6, 100], ['infirmary', cotSpr, 4, 136], ['stable', haySpr, D.x - 20, 104]]) {
    if (!S.up[k]) continue;
    const b = im(S.up[k]); skugga(c, x + b.width / 2, y + yy + b.height - 1, b.width / 2, 1); bild(c, b, x, y + yy); yta(x - 2, y + yy - 2, b.width + 4, b.height + 4, visaByggen);
  }
  const djur = pet();
  if (djur) {
    const x = E.x + E.w + 2, yy = y + P.floor + 4, glad = G.t - (G.petT ?? -9);
    skugga(c, x + 8, yy + 13, 7, 1); bild(c, petSpr(djur, Math.floor(G.t * 0.7) % 6 ? 0 : 1), x, yy); yta(x - 3, yy - 3, 23, 20, () => { G.petT = G.t; play('tap', 0.5, 1.6); }, true);
    if (glad < 1.2) blek(c, 1 - glad / 1.2, () => icon(c, 'heart', x + 4, yy - 12 - glad * 8));
  }
  if (folket(c, y, dt, D.x + D.w / 2)) dorrT = G.t;
  if (giftReady() && S.stats.quests > 0) mynt(c, V.cx + V.cw - 16, y + 17 + Math.round(Math.sin(G.t * 3)), 12, 'gift', () => G.show('gift'), { ton: 'glod', prick: true });
}

// ---------- hyllan ----------
const FACK = 27;
const hyllsaker = () => [
  ['build', 'hammer', ['Build', 'Bygg'], '', false, visaByggen],
  ['daily', 'tasks', ['Daily', 'Dagens'], `${3 - dailyLeft()}/3`, dailyLeft() > 0 && S.stats.quests > 0 && S.seen.daily !== today(), () => { S.seen.daily = today(); G.show('daily'); }],
  ['ach', 'medal', ['Goals', 'Mål'], `${achCount()}/${ACHS.length}`, achUnseen() > 0, () => G.show('ach')],
  ['curios', 'curio', ['Curios', 'Kuriosa'], `${curioCount()}/${CURIOS.length}`, (S.seen.curio | 0) < curioCount(), () => G.show('curios')],
  ['decor', 'banner', ['Looks', 'Utseende'], '', !S.seen.decor, () => G.show('decor')],
  festActive() && ['fest', festNow().icon, ['Festival', 'Fest'], '', festGiftReady() || passReady() || (!!festNote() && !S.parties.some((p) => p.q.fest)), () => G.show('fest')],
].filter(Boolean);
function hyllan(c, y) {
  const saker = hyllsaker(), b = Math.floor((V.cw - 8) / 3);
  for (let r = 0; r < 2; r++) { const py = y + r * FACK + 22; ruta(c, 0, py, V.W, 5, PAL.tra4); ruta(c, 0, py, V.W, 3, PAL.tra2); ruta(c, 0, py, V.W, 1, PAL.tra0); ruta(c, 0, py + 5, V.W, 2, 'rgba(26,12,12,0.4)'); }
  saker.forEach(([namn, ikon, ord, antal, ropar, gor], i) => {
    const x = V.cx + 4 + (i % 3) * b, yy = y + Math.floor(i / 3) * FACK;
    const nere = yta(x, yy, b, FACK, () => { if (!S.seen.barTip) S.seen.barTip = 1; persist(); gor(); });
    icon(c, ikon, x + 1, yy + 6 + (nere ? 1 : 0));
    if (antal) skriv(c, antal, x + 19, yy, { farg: PAL.pap1 });
    massing(c, kort(L(ord), b - 26), x + 18, yy + 10, b - 21); if (ropar) prick(c, x + b - 7, yy + 6);
    plats('bar_' + namn, x, yy, b, FACK); if (namn === 'build') plats('hammer', x, yy, b, FACK);
  });
  plats('bar', V.cx, y, V.cw, FACK * 2);
}

// ---------- grupperna som är ute: en remsa ur kartan med vägen de går ----------
const REMSA = 45;
function remsa(c, p, x, y, b, forst) {
  const kvar = p.t1 - now(), hemma = kvar <= 0, h = REMSA - 5, folk2 = [...p.heroes.map((id) => heroById(id)?.cls), p.guest?.klass].filter(Boolean);
  papper(c, x, y, b, h, hemma ? 'guld' : 'papper');
  yta(x, y, b, h, () => (hemma ? G.openHome(p) : G.watch(p)));
  if (forst) plats('party0', x, y, b, h);
  if (hemma) {
    skriv(c, kort(uppdrag(p.q), b - 52), x + 6, y + 4); folk2.forEach((k, i) => bild(c, mini(k, 0), x + 6 + i * 10, y + 20)); skriv(c, kort(L(['Home! Open the chest', 'Hemma! Öppna kistan']), b - 60 - folk2.length * 10), x + 12 + folk2.length * 10, y + 22, { farg: PAL.gul3 });
    return knapp(c, x + b - 42, y + 7, 36, 26, '', () => G.openHome(p), { ton: 'glod', ikon: 'chest' });
  }
  const lang = kvar > 18e5 && horsesOk(), hoger = x + b - (lang ? 60 : 32), del = 1 - kvar / (p.t1 - p.t0), vag = hoger - x - 22, tid = klockslag(kvar);
  skriv(c, kort(uppdrag(p.q), hoger - x - 12 - textW(tid)), x + 6, y + 4); skriv(c, tid, hoger, y + 4, { hoger: true, farg: PAL.kri3 });
  const vagY = (f) => y + 30 + Math.round(Math.sin(f * 9 + (p.seed | 0) % 7) * 2);
  for (let i = 0; i <= vag; i += 5) ruta(c, x + 10 + i, vagY(i / vag), 3, 2, i / vag < del ? PAL.glod2 : PAL.pap3);
  const kx = x + 10 + vag * 0.55, ky = vagY(0.55) - 2; for (let i = 0; i < 5; i++) { ruta(c, kx + i, ky + i, 2, 1, PAL.rod2); ruta(c, kx + 4 - i, ky + i, 2, 1, PAL.rod2); }     // krysset där jobbet är
  folk2.forEach((k, i) => { const f = Math.max(0, del - i * 0.055); bild(c, mini(k, Math.floor(G.t * 4 + i) % 2), x + 6 + vag * f, vagY(f) - 12); });
  if (lang) mynt(c, x + b - 45, y + h / 2 - 1, 11, 'horse', () => G.hurry(), { ton: 'guld' });
  mynt(c, x + b - 17, y + h / 2 - 1, 11, 'eye', () => G.watch(p), { ton: 'tyg', namn: forst ? 'eye0' : undefined });
}

// ---------- korktavlan ----------
const LAPP = 64, STIFT = ['gron', 'lila', 'bla', 'rod', 'guld'];
function lappenPa(c, q, x, y, b, i) {
  const sarskild = q.chain || q.fest || q.exp, h = LAPP - 7, dy = Math.round(slump(+q.id || i) * 2), mark = q.fest ? festNow()?.icon || 'lantern' : q.exp ? 'moon' : q.chain ? 'book' : null;
  y += dy; const nere = yta(x, y, b, h, () => lappen(q)); if (nere) y += 1;
  lapp(c, x, y, b, h, sarskild ? 'guld' : 'papper', STIFT[q.r]);
  const rader = bryt(q.chain ? `${L(['Week quest {0}/3', 'Veckouppdrag {0}/3'], q.chain.p + 1)}: ${uppdrag(q)}` : uppdrag(q), b - 10).slice();
  if (rader.length > 2) rader.splice(1, rader.length, kort(rader.slice(1).join(' '), b - 10));
  rader.forEach((r, k) => skriv(c, r, x + 5, y + 4 + k * 11));
  const ty = y + 28, tid = restid(travelMin(q)), guld = tal(q.gold * (goldKey() ? 2 : 1));
  uddar(c, x + 5, ty + 1, q.d); skriv(c, tid, x + b - 5, ty, { hoger: true, farg: PAL.ink2 }); timglas(c, x + b - 15 - textW(tid), ty);
  if (mark) icon(c, mark, x + 3, ty + 10); (q.need || []).forEach((k, j) => icon(c, CLS_ICON[k], x + 3 + (j + (mark ? 1 : 0)) * 17, ty + 10));
  skriv(c, guld, x + b - 11, ty + 15, { hoger: true, farg: PAL.gul3 }); icon(c, 'coin', x + b - 29 - textW(guld), ty + 10);
}
function efterlyst(c, x, y, b) {                      // veckans odjur
  const o = beast(), m = MON[o.type], im = monSpr(o.type, o.r, Math.floor(G.t * 2) % 2), h = 50;
  yta(x, y, b, h, () => G.show('beast')); plats('beast', x, y, b, h);
  lapp(c, x, y, b, h, 'dov', 'rod'); ruta(c, x + 5, y + 6, 40, 38, PAL.tra3); ruta(c, x + 6, y + 7, 38, 36, PAL.pap3);
  inom(c, x + 6, y + 7, 38, 36, () => blek(c, o.done ? 0.45 : 1, () => bild(c, im, x + 25 - m.w / 2, m.h > 34 ? y + 9 : y + 41 - m.h)));
  const tx = x + 51, tb = b - 60;
  if (o.done) { icon(c, 'medal', x + 17, y + 17); skriv(c, kort(L(['{0} is beaten!', '{0} är besegrad!'], L(o.n)), tb), tx, y + 5); skriv(c, kort(L(['A new beast comes on Monday', 'Ett nytt odjur kommer på måndag']), tb), tx, y + 20, { farg: PAL.ink2 }); return; }
  skriv(c, L(['Wanted', 'Efterlyst']), tx, y + 5, { farg: PAL.rod2 }); skriv(c, kort(L(o.n), tb), tx, y + 17); ror(c, tx, y + 31, tb - 24, 7, 1 - o.dmg / o.hp, 'liv'); skriv(c, `${o.hp - o.dmg}`, tx + tb, y + 30, { hoger: true });
}

// ---------- rummet ----------
let tavlansLage = 0, hojd = 500;
rum('guild', (c, a, dt) => {
  refreshBoard();
  vagg(c, 0, a.y, V.W, a.h);
  rull(c, 'guild', 0, a.y, V.W, a.h, hojd, (topp) => {
    const x = a.x + 5, b = a.b - 10; let y = topp;
    salen(c, y, dt); y += HALL_H + 3;
    hyllan(c, y); y += FACK * 2 + 6;
    const ute = [...S.parties].sort((p, q) => p.t1 - q.t1);
    skylt(c, L(['Parties out  {0}/{1}', 'Grupper ute  {0}/{1}'], ute.length, tables()), x, y + 3);
    const logg = L(['Log', 'Logg']), lb = Math.min(70, textW(logg) + 28); knapp(c, x + b - lb, y, lb, 20, logg, () => G.show('log'), { ton: 'tra', ikon: 'book', prick: S.log[0]?.t > (S.seen.log || 0) }); y += 24;
    if (!ute.length) y += bryt(L(['All heroes are home. Pick a note below!', 'Alla hjältar är hemma. Välj en lapp nedanför!']), b - 4).map((r, i) => skriv(c, r, x + 2, y + i * RAD, { farg: PAL.pap1 })).length * RAD + 4;
    ute.forEach((p, i) => { remsa(c, p, x, y, b, i === 0); y += REMSA; });
    // tavlan: en ram av trä med kork i
    y += 4; tavlansLage = y - topp;
    const lappar = [...sarskilda(), ...S.board.notes], fyll = S.board.refill.length > 0, kb = Math.floor((b - 14) / 2), odjur = beastOn();
    const rader = Math.ceil((lappar.length + (fyll ? 1 : 0)) / 2), h = 24 + (odjur ? 56 : 0) + rader * LAPP + 6, botten = Math.max(y + h, a.y + a.h);
    kork(c, 0, y, V.W, botten - y); bjalke(c, 0, y, V.W, 7); ruta(c, 0, y + 7, V.W, 3, PAL.skugga);
    skylt(c, L(['Quest board', 'Uppdragstavlan']), V.W / 2, y + 3, { mitt: true, ton: 'guld' });
    let ty = y + 24;
    if (odjur) { efterlyst(c, x + 4, ty, b - 8); ty += 56; }
    let vanlig = false;
    lappar.forEach((q, i) => {
      const lx = x + 4 + (i % 2) * (kb + 6), ly = ty + Math.floor(i / 2) * LAPP;
      if (!vanlig && !q.chain && !q.fest && !q.exp) { vanlig = true; plats('note0', lx, ly, kb, LAPP - 5); }
      lappenPa(c, q, lx, ly, kb, i);
    });
    if (fyll) {                                       // en tom plats där nästa lapp ska sitta
      const i = lappar.length, lx = x + 4 + (i % 2) * (kb + 6), ly = ty + Math.floor(i / 2) * LAPP;
      kloss(c, lx, ly, kb, LAPP - 7, 'rgba(80,44,20,0.28)'); bryt(L(['New note in {0}', 'Ny lapp om {0}'], klockslag(nextRefill())), kb - 10).forEach((r, k) => skriv(c, r, lx + kb / 2, ly + 18 + k * RAD, { mitt: true, farg: PAL.tra4 }));
    }
    hojd = y + h - topp;
  });
});

