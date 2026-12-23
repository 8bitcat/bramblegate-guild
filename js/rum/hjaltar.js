// Hjältarna: var och en på en sockel med sin styrka ingraverad, två i bredd, och smedjan längst ner.
import { L } from '../i18n.js';
import { V, PAL, ruta, bild, blek, skugga } from '../yta.js';
import { rum as bakgrund, papper, skylt, ror, stjarnor, prick, kloss } from '../mobler.js';
import { skriv, kort, textW } from '../font.js';
import { hero } from '../figurer.js';
import { icon, SLOT_ICON } from '../ikoner.js';
import { S, now, maxHeroes, recruitCost, heroState, power, xpNeed, canImprove, forgeReady } from '../state.js';
import { klass, niva, klockslag } from '../ord.js';
import { yta, rull, syns } from '../tryck.js';
import { knapp } from '../knappar.js';
import { G, plats } from '../gillet.js';
import { rum } from './ram.js';

const KORT = 78, LAGE = {
  home: (h) => [S.lend === h.id ? L(['Lent to friends', 'Utlånad']) : L(['At home', 'Hemma']), 'gras4'],
  out: () => [L(['On a quest', 'På uppdrag']), 'kri3'],
  hurt: (h) => [L(['Resting {0}', 'Vilar {0}'], klockslag(h.hurt - now())), 'rod2'],
};
function kortet(c, h, x, y, b, nr) {
  const lage = heroState(h), hemma = lage === 'home', H = KORT - 5, tx = x + 37, tb = b - 41;
  const nere = yta(x, y, b, H, () => G.show('hero', { id: h.id })); plats('hero' + nr, x, y, b, H);
  if (nere) y += 1;
  papper(c, x, y, b, H, hemma ? 'papper' : 'dov');
  // sockeln
  kloss(c, x + 4, y + 37, 30, 19, PAL.sten4); ruta(c, x + 5, y + 38, 28, 17, PAL.sten2); ruta(c, x + 5, y + 38, 28, 2, PAL.sten0); ruta(c, x + 5, y + 53, 28, 2, PAL.sten3);
  skugga(c, x + 19, y + 37, 8, 1); blek(c, lage === 'out' ? 0.35 : 1, () => bild(c, hero(h, 0, lage === 'hurt'), x + 10, y + 9));
  skriv(c, power(h), x + 19, y + 42, { mitt: true, farg: PAL.ink });
  skriv(c, kort(h.name, tb), tx, y + 4); skriv(c, kort(klass(h.cls), tb), tx, y + 15, { farg: PAL.tra3 });
  const nv = niva(h.lvl); skriv(c, nv, tx, y + 26, { farg: PAL.ink2 }); stjarnor(c, tx + textW(nv) + 4, y + 27, h.stars || 1); if (h.lvl > (h.seenLvl || 1)) icon(c, 'up', x + b - 18, y + 22);
  ror(c, tx, y + 37, tb, 4, h.xp / xpNeed(h.lvl), 'guld');
  ['w', 'a', 't'].forEach((s, i) => { const sx = tx + i * Math.floor(tb / 3); ruta(c, sx, y + 43, 16, 15, PAL.pap2); blek(c, h.gear[s] ? 1 : 0.22, () => icon(c, SLOT_ICON[s], sx, y + 42)); });
  if (S.stats.quests > 0 && canImprove(h)) prick(c, x + b - 6, y - 2);
  const [ord, farg] = LAGE[lage](h); ruta(c, x + 5, y + 63, 4, 4, PAL[farg]); skriv(c, kort(ord, b - 18), x + 12, y + 60, { farg: PAL[farg] });
}
rum('heroes', (c, a) => {
  bakgrund(c, a.y, a.h);
  const x = a.x + 5, b = a.b - 10, y = a.y + 7, ledig = S.heroes.length < maxHeroes(), kb = Math.floor((b - 5) / 2), varva = L(['Recruit', 'Värva']), vb = Math.min(92, textW(varva) + 30);
  let sx = x + skylt(c, kort(L(['Heroes {0}/{1}', 'Hjältar {0}/{1}'], S.heroes.length, maxHeroes()), b - vb - 72), x, y + 4) + 3;
  for (const [ikon, n] of [['potion', S.potions], ['chest', S.inv.length]]) { icon(c, ikon, sx, y + 2); skriv(c, n, sx + 16, y + 6, { farg: PAL.pap0, skugga: PAL.kontur }); sx += 20 + textW(String(n)); }
  knapp(c, x + b - vb, y, vb, 22, varva, () => G.show('recruit'), { ton: 'glod', ikon: 'plus', prick: ledig && S.gold >= recruitCost() && S.stats.quests >= 2 });
  const topp = y + 28, rader = Math.ceil(S.heroes.length / 2) * KORT;
  rull(c, 'heroes', 0, topp, V.W, a.y + a.h - topp, rader + 48, (gy) => {
    S.heroes.forEach((h, i) => { const ky = gy + 3 + Math.floor(i / 2) * KORT; if (syns(ky, KORT)) kortet(c, h, x + (i % 2) * (kb + 5), ky, kb, i); });
    const sy = gy + rader + 5, klar = forgeReady(), ord = L(['Open', 'Öppna']), ob = Math.min(80, textW(ord) + 16);
    papper(c, x, sy, b, 36, klar ? 'guld' : 'natt'); icon(c, 'anvil', x + 7, sy + 9);
    skriv(c, L(['The Forge', 'Smedjan']), x + 29, sy + 6, { farg: klar ? PAL.ink : PAL.gul0 }); skriv(c, kort(L(['3 alike → 1 better', '3 lika → 1 bättre']), b - ob - 42), x + 29, sy + 19, { farg: klar ? PAL.ink2 : PAL.pap1 });
    knapp(c, x + b - ob - 6, sy + 6, ob, 23, ord, () => G.show('forge'), { ton: klar ? 'glod' : 'papper', prick: klar, namn: 'forge' });
  });
});
