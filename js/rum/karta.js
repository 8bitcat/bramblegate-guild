// Kartan: två blad, hemlandet och Frostfjällen bortom passet. Flaggor visar var lapparna gäller och grupperna går längs
// stigarna. Under kartan ligger ryktets väg: en milsten för varje område.
import { L } from '../i18n.js';
import { V, PAL, ruta, bild, skugga, blek } from '../yta.js';
import { rum as bakgrund, papper, skylt, kloss, ror } from '../mobler.js';
import { skriv, stycke, kort, textW } from '../font.js';
import { mini } from '../figurer.js';
import { icon } from '../ikoner.js';
import { MAP_H, MAP_REG, TOWN, FROST_GATE, FROST_ENTRY, mapBg, fogSpr, frostMapBg } from '../kartor.js';
import { REGIONS, FROST } from '../data.js';
import { S, now, regionOpen, nextUnlock, questsToNext, owns, goldKey, heroById } from '../state.js';
import { priceText, hasProduct } from '../shop.js';
import { omrade, klass, kopnamn } from '../ord.js';
import { lappen } from '../grupp.js';
import { kopa } from '../blad/kop.js';
import { yta, rull } from '../tryck.js';
import { knapp } from '../knappar.js';
import { G, plats, hander } from '../gillet.js';
import { rum, ny } from './ram.js';

const DIMMA = { 1: [0, 0.03, 0.46, 0.53], 2: [0.68, 0.38, 0.985, 0.985], 3: [0.46, 0.02, 0.985, 0.4] };
const platsFor = (q) => { const { spots } = MAP_REG[REGIONS[q.r].id]; return spots[(+q.id || q.qi) % spots.length]; };
const visaFrost = () => { G.mapPage = 'frost'; hander('kartblad', 'frost'); };
// kartans andelar (0–1) till skärmen
const matt = (y) => ({ X: (f) => Math.round(f * V.W), Y: (f) => y + Math.round(f * MAP_H) });

// hur långt ut gruppen är: 0 = hemma, 1 = framme. null = på det andra kartbladet
function utflykt(p, blad) {
  const f = p.t1 <= now() ? 1 : (now() - p.t0) / (p.t1 - p.t0), dit = (g) => Math.min(1, Math.min(g, 1 - g) / 0.45), frost = p.q.r === FROST;
  if (!frost) return blad === 'home' ? dit(f) : null;
  if (blad === 'frost') return f > 0.25 && f < 0.75 ? dit((f - 0.25) * 2) : null;      // hemlandet halva vägen, frosten den andra
  return f <= 0.25 || f >= 0.75 ? Math.min(f, 1 - f) * 4 : null;
}
function grupper(c, m, blad) {
  for (const p of S.parties) {
    const t = utflykt(p, blad); if (t === null) continue;
    const fran = blad === 'frost' ? FROST_ENTRY : [TOWN[0], TOWN[1] + 0.06], till = blad === 'home' && p.q.r === FROST ? FROST_GATE : platsFor(p.q);
    const x = m.X(fran[0] + (till[0] - fran[0]) * t), y = m.Y(fran[1] + (till[1] - fran[1]) * t), slass = t === 1;
    [...p.heroes.map((id) => heroById(id)?.cls), p.guest?.klass].filter(Boolean).forEach((k, i) => { skugga(c, x + i * 7 + 4, y + 11, 3, 1); bild(c, mini(k, slass ? 0 : Math.floor(G.t * 5 + i) % 2), x + i * 7 - 4, y); });
    if (slass && Math.floor(G.t * 4) % 2) { ruta(c, x + 2, y - 4, 1, 3, PAL.vit); ruta(c, x + 1, y - 3, 3, 1, PAL.vit); }
    yta(x - 7, y - 5, 30, 21, () => (p.t1 <= now() ? G.openHome(p) : G.watch(p)));
  }
}
function flaggor(c, m, med) {
  for (const q of S.board.notes.filter(med)) {
    const [fx, fy] = platsFor(q), x = m.X(fx), y = m.Y(fy), ton = q.d >= 4 ? PAL.rod1 : PAL.gul1, vaj = Math.floor(G.t * 3 + x) % 2;
    ruta(c, x, y - 9, 1, 10, PAL.tra4); ruta(c, x + 1, y - 9, 6, 2, PAL.vit); ruta(c, x + 1, y - 8, 6, 3, ton); ruta(c, x + 1, y - 5, 4 + vaj, 1, ton);
    yta(x - 9, y - 15, 23, 24, () => lappen(q));
  }
}
// en vägvisare av trä: ikon och text på en pil
function vagvisare(c, x, y, ikon, text, gor) {
  const b = textW(text) + 26, nere = yta(x - 2, y - 4, b + 4, 25, gor) ? 1 : 0; y += nere;
  kloss(c, x, y, b, 17, PAL.kontur, 2); kloss(c, x + 1, y + 1, b - 2, 15, PAL.tra2); ruta(c, x + 3, y + 1, b - 6, 1, PAL.tra0); ruta(c, x + 3, y + 14, b - 6, 1, PAL.tra3);
  icon(c, ikon, x + 3, y); skriv(c, text, x + 21, y + 4, { farg: PAL.vit, skugga: PAL.tra4 });
  return b;
}
function namnlapp(c, r, x, y) {
  const oppen = regionOpen(r), lappar = S.board.notes.filter((q) => q.r === r).length, namn = omrade(r), b = skylt(c, namn, x, y, { mitt: true, ton: oppen ? 'papper' : 'dov' });
  if (lappar && oppen) skylt(c, String(lappar), x + b / 2 - 3, y - 5, { ton: 'guld' });
  if (!oppen && r === 3 && !owns('askkarta') && !goldKey()) icon(c, 'map', x + b / 2 + 1, y - 2);
}

const BLAD = {
  home(c, m, a) {
    bild(c, mapBg(V.W), 0, m.Y(0));
    for (const [nr, [x0, y0, x1, y1]] of Object.entries(DIMMA)) {
      const r = Number(nr), x = m.X(x0), y = m.Y(y0), b = m.X(x1) - x, h = m.Y(y1) - y, [mx, my] = MAP_REG[REGIONS[r].id].c;
      yta(x, y, b, h, () => G.show('region', { r })); if (regionOpen(r)) continue;
      blek(c, 0.82, () => bild(c, fogSpr(b, h), x, y)); icon(c, 'lock', m.X(mx) - 8, m.Y(my) - 14);
    }
    flaggor(c, m, (q) => q.r !== FROST); grupper(c, m, 'home');
    REGIONS.forEach((reg, r) => { if (r !== FROST) { const [mx, my] = MAP_REG[reg.id].c; namnlapp(c, r, m.X(mx), m.Y(my) + (r ? 3 : 29)); } });
    skriv(c, 'Bramblegate', m.X(TOWN[0]), m.Y(TOWN[1]) + 14, { mitt: true, farg: PAL.vit, kant: PAL.tra4 });
    const x = Math.max(a.x + 3, m.X(FROST_GATE[0]) - 40), y = m.Y(FROST_GATE[1]) + 2, b = vagvisare(c, x, y, 'snow', omrade(FROST), visaFrost); plats('frostsign', x, y, b, 17);
    if (!regionOpen(FROST)) { const krav = String(REGIONS[FROST].rep), kb = textW(krav) + 22; kloss(c, x + b + 1, y + 1, kb, 15, PAL.kontur); ruta(c, x + b + 2, y + 2, kb - 2, 13, PAL.sten1); icon(c, 'lock', x + b + 1, y); skriv(c, krav, x + b + 18, y + 4); yta(x + b, y - 3, kb, 23, visaFrost); }
    if (!S.seen.frost) ny(c, x + b - 12, y - 9);
  },
  frost(c, m, a) {
    const oppen = regionOpen(FROST), y = m.Y(0);
    bild(c, frostMapBg(V.W), 0, y);
    if (oppen) yta(3, y + 3, V.W - 6, MAP_H - 6, () => G.show('region', { r: FROST }));
    else blek(c, 0.6, () => { ruta(c, 3, y + 3, V.W - 6, MAP_H - 6, '#c8e4f6'); });
    flaggor(c, m, (q) => q.r === FROST); grupper(c, m, 'frost');
    skylt(c, omrade(FROST), V.W / 2, y + 5, { mitt: true, ton: oppen ? 'papper' : 'dov' });
    if (!oppen) {
      const b = a.b - 28, x = a.x + 14, my = y + MAP_H / 2, kop = !owns('frostkarta') && hasProduct('frostkarta'), text = L(['A new world beyond the northern pass. Opens at {0} reputation (now {1}), with the Rune Skald.', 'En ny värld bortom norra passet. Öppnas vid {0} i rykte (nu {1}), med runskalden.'], REGIONS[FROST].rep, S.rep);
      const h = stycke(c, text, -999, -999, b - 14) + (kop ? 36 : 12);
      icon(c, 'lock', V.W / 2 - 8, my - h / 2 - 20); papper(c, x, my - h / 2, b, h); stycke(c, text, x + 7, my - h / 2 + 5, b - 14, { mitt: true, farg: PAL.ink });
      if (kop) knapp(c, x + 7, my + h / 2 - 28, b - 14, 22, `${kopnamn('frostkarta')}  ${priceText('frostkarta')}`, () => kopa('frostkarta', { visat: true }), { ton: 'glod', ikon: 'snow' });
    }
    vagvisare(c, a.x + 4, y + MAP_H - 23, 'back', L(['Home lands', 'Hemlandet']), () => { G.mapPage = 'home'; });
  },
};

// ryktets väg: fem milstenar, den nästa med hur långt det är kvar
const VAG = 78;
function vagen(c, x, y, b) {
  const mal = nextUnlock(), steg = (b - 34) / (REGIONS.length - 1);
  papper(c, x, y, b, VAG - 6); icon(c, 'rep', x + 5, y + 3); skriv(c, L(['Reputation {0}', 'Rykte {0}'], S.rep), x + 23, y + 7);
  if (mal && S.stats.quests >= 3) skriv(c, kort(L(['About {0} quests to go', 'Ungefär {0} uppdrag kvar'], questsToNext()), b / 2 - 6), x + b - 6, y + 7, { hoger: true, farg: PAL.ink2 });
  for (let r = 1; r < REGIONS.length; r++) { const fr = REGIONS[r - 1].rep, till = REGIONS[r].rep; ror(c, x + 17 + (r - 1) * steg + 6, y + 30, steg - 12, 6, regionOpen(r) ? 1 : (S.rep - fr) / (till - fr), 'rykte'); }
  REGIONS.forEach((reg, r) => {
    const mx = Math.round(x + 17 + r * steg), oppen = regionOpen(r), nasta = mal?.r === r;
    kloss(c, mx - 8, y + 24, 17, 18, nasta ? PAL.gul3 : PAL.sten4, 3); kloss(c, mx - 7, y + 25, 15, 16, oppen ? PAL.gras1 : nasta ? PAL.gul1 : PAL.sten2, 3); ruta(c, mx - 4, y + 25, 9, 1, PAL.vit);
    if (oppen) skriv(c, '✓', mx + 1, y + 29, { mitt: true, farg: PAL.gras4 }); else icon(c, 'lock', mx - 8, y + 25);
    skriv(c, reg.rep, mx, y + 44, { mitt: true, farg: oppen ? PAL.gras4 : PAL.ink2 });
  });
  skriv(c, kort(mal ? L(['Next: {0} at {1}, with the {2}', 'Nästa: {0} vid {1}, med {2}'], omrade(mal.r), mal.rep, klass(mal.cls)) : L(['Every region is open. The guild is famous!', 'Alla områden är öppna. Gillet är berömt!']), b - 12), x + b / 2, y + 57, { mitt: true, farg: mal ? PAL.tra3 : PAL.gras4 });
}
rum('map', (c, a) => {
  bakgrund(c, a.y, a.h);
  const hojd = MAP_H + VAG + 6;
  rull(c, 'map', 0, a.y, V.W, a.h, hojd, (y) => { y += Math.max(0, Math.min(8, (a.h - hojd) >> 1)); (BLAD[G.mapPage] || BLAD.home)(c, matt(y), a); vagen(c, a.x + 5, y + MAP_H + 6, a.b - 10); });
});
