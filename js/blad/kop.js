// Köpen utanför butiken: erbjudanden, alla bord upptagna och de snabba hästarna.
import { L } from '../i18n.js';
import { PAL } from '../yta.js';
import { skiva } from '../mobler.js';
import { icon } from '../ikoner.js';
import { PRODUCTS, owns, offerLeft, tables, partiesOut, now } from '../state.js';
import { buy, priceText } from '../shop.js';
import { kopnamn, klockslag } from '../ord.js';
import { G, say1 } from '../gillet.js';
import { play } from '../sound.js';
import { blad } from '../blad.js';

const SVAR = {
  web: () => say1(L(['Purchases work in the app.', 'Köp fungerar i appen.']), 'fel'),
  pending: () => say1(L(['Waiting for approval.', 'Väntar på godkännande.'])),
  error: () => say1(L(['The purchase did not go through.', 'Köpet gick inte igenom.']), 'fel'),
  ok: () => play('buy'),
};
// köper och berättar hur det gick → true om köpet blev av
export async function kopa(k, { visat = false } = {}) { if (visat) G.st8('erbjudande_visat'); const svar = await buy(k); SVAR[svar]?.(); return svar === 'ok'; }
// en köpknapp till ett blads fot, med namn och pris; bladet stängs när köpet är klart
export const kopfot = (k, o = {}) => [`${kopnamn(k)}  ${priceText(k)}`, async () => { if (await kopa(k, o) && !o.kvar) G.close(); }, { ton: 'glod', ...o }];

const erbjudande = (namn, k, titel, text) => blad(namn, {
  titel, rita(sp) {
    sp.luft(4).yta(38, (x, y, b) => { const mx = Math.round(x + b / 2); skiva(sp.c, mx, y + 16, 17, [PAL.gul3, PAL.vit, PAL.gul0, PAL.gul1]); icon(sp.c, PRODUCTS[k].icon, mx - 8, y + 8); });
    sp.stycke(text(), { mitt: true, farg: PAL.ink }).fot(kopfot(k)).fot([L(['Not now', 'Inte nu']), () => G.close()]);
  },
});
erbjudande('offer', 'startgille', () => L(['Starter Guild', 'Startgille']), () => L(['A great start! Get an archer, one more party slot forever and 500 gold. Only for the next {0}.', 'En fin start! Få en bågskytt, en gruppplats till för alltid och 500 guld. Bara de närmaste {0}.'], klockslag(offerLeft())));
erbjudande('horses', 'hastar', () => kopnamn('hastar'), () => L(['Every party that is out comes home right now, with all their loot.', 'Alla grupper som är ute kommer hem direkt, med allt sitt byte.']));

blad('busy', {
  titel: () => L(['Every table is busy', 'Alla bord är upptagna']),
  rita(sp) {
    const hem = Math.min(...partiesOut().map((p) => p.t1));
    if (!owns('bord3')) sp.stycke(L(['All {0} parties are out. With the Third Table one more party can be out at the same time, forever.', 'Alla {0} grupper är ute. Med tredje bordet kan en grupp till vara ute samtidigt, för alltid.'], tables()), { mitt: true, farg: PAL.ink });
    sp.stycke(hem < Infinity ? L(['The next party is home in {0}.', 'Nästa grupp är hemma om {0}.'], klockslag(hem - now())) : L(['Open the chests of the parties that are home.', 'Öppna kistorna för grupperna som är hemma.']), { mitt: true });
    if (owns('bord3')) sp.fot(['OK', () => G.close(), { ton: 'glod' }]); else sp.fot(kopfot('bord3')).fot([L(['Not now', 'Inte nu']), () => G.close()]);
  },
});
