// Ramen runt rummen: tygkappan överst, vars söm fylls med guld när ryktet växer, och bordet nederst med fem brickor.
// Varje rum anmäler sig med rum(namn, rita), och rita får rummets mått: { x, y, b, h } (kolumnen mellan kappan och bordet).
import { L } from '../i18n.js';
import { V, PAL } from '../yta.js';
import { kappa, tak, golvbord, skylt } from '../mobler.js';
import { skriv, kort, textW } from '../font.js';
import { icon } from '../ikoner.js';
import { mynt } from '../knappar.js';
import { tal } from '../ord.js';
import { S, nextUnlock, repFrac, goldKey, owns, offerLeft, canImprove } from '../state.js';
import { yta, rullaTill } from '../tryck.js';
import { G, plats } from '../gillet.js';

const KAPPA = 25, UDD = 5, BORD = 46, RUM = {};
export const rum = (namn, rita) => { RUM[namn] = rita; };

const vantar = {                                      // har brickan en röd prick?
  heroes: () => S.heroes.some((h) => h.lvl > (h.seenLvl || 1) || (S.stats.quests > 0 && canImprove(h))),
  map: () => !S.seen.frost && !S.seen.mapTab,
  shop: () => offerLeft() > 0 && !owns('startgille'),
};
const BRICKOR = [['heroes', 'heroes', ['Heroes', 'Hjältar']], ['map', 'map', ['Map', 'Karta']], ['guild', 'guild', ['Guild', 'Gille']], ['shop', 'bag', ['Shop', 'Butik']], ['friends', 'friends', ['Friends', 'Vänner']]];

function bordet(c) {
  const y = V.H - V.bot - BORD, steg = V.cw / BRICKOR.length;
  golvbord(c, y, V.W, BORD + V.bot);
  BRICKOR.forEach(([namn, ikon, ord], i) => {
    const mx = Math.round(V.cx + steg * (i + 0.5)), har = G.screen === namn, stor = namn === 'guild';
    yta(mx - steg / 2, y, steg, BORD, () => (har ? rullaTill(namn, 0) : G.go(namn)));
    mynt(c, mx, y + (stor ? 11 : 15), stor ? 17 : 13, ikon, () => (har ? rullaTill(namn, 0) : G.go(namn)), { ton: har ? 'guld' : 'papper', prick: vantar[namn]?.() });
    const text = kort(L(ord), steg + 4), halv = textW(text) / 2 + 1;
    skriv(c, text, Math.min(V.W - halv, Math.max(halv, mx)), y + 33, { mitt: true, farg: har ? PAL.gul0 : PAL.pap1, skugga: PAL.tra4 });
    plats('tab_' + namn, mx - steg / 2, y, steg, BORD);
  });
}
function kappan(c) {
  const y = V.top, mal = nextUnlock(), v = V.cx + 4;
  tak(c, V.W, y); kappa(c, y, V.W, KAPPA, mal ? repFrac() : 1);
  const rykte = kort(mal ? L(['Rep {0}/{1}', 'Rykte {0}/{1}'], S.rep, mal.rep) : L(['Rep {0}', 'Rykte {0}'], S.rep), V.cw / 2 - 22), guld = tal(S.gold);
  icon(c, 'rep', v, y + 3); skriv(c, rykte, v + 18, y + 7, { farg: PAL.vit, skugga: PAL.kri4 });
  yta(v - 4, y - 4, textW(rykte) + 28, KAPPA + 8, () => G.go('map'));
  const px = V.cx + V.cw - 32 - textW(guld) - 20 - (goldKey() ? 14 : 0);
  if (goldKey()) icon(c, 'crown', px - 1, y + 3);
  const gx = px + (goldKey() ? 14 : 0); icon(c, 'coin', gx, y + 3); skriv(c, guld, gx + 18, y + 7, { farg: PAL.gul0, skugga: PAL.kri4 });
  yta(px - 4, y - 4, V.cx + V.cw - 30 - px, KAPPA + 8, () => G.go('shop'));
  mynt(c, V.cx + V.cw - 15, y + 12, 10, 'gear', () => G.show('more'), { ton: 'tra' });
}
export function malaRum(c, dt) {
  G.rects = {}; G.toastY = null;
  const y = V.top + KAPPA + UDD - 2;
  (RUM[G.screen] || RUM.guild)(c, { x: V.cx, y, b: V.cw, h: V.H - V.bot - BORD - y }, dt);
  kappan(c); bordet(c);
}
// «NY» på det spelaren inte har sett
export const ny = (c, x, y) => skylt(c, L(['NEW', 'NY']), x, y, { ton: 'rod' });
