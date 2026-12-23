// Festerna, festpasset och nyheterna.
import { L } from '../i18n.js';
import { PAL, ruta, blek } from '../yta.js';
import { papper, kloss } from '../mobler.js';
import { skriv } from '../font.js';
import { icon } from '../ikoner.js';
import { FEST, FEST_NAME, PASS, ITEM } from '../data.js';
import { S, festNow, festDaysLeft, festNote, festGiftReady, takeFestGift, passPts, passReached, passTaken, passCan, passReady, passGold, passTake } from '../state.js';
import { priceText, hasProduct } from '../shop.js';
import { tal } from '../ord.js';
import { lappen } from '../grupp.js';
import { G, say1 } from '../gillet.js';
import { knapp } from '../knappar.js';
import { play } from '../sound.js';
import { blad } from '../blad.js';
import { kopa } from './kop.js';

const TEXT = {
  'lyktfest-2026': {
    om: ['Lanterns light up the guild for {0} more days! Every day there is a festival note with extra gold and a gift by the fire. Finish {1} festival notes for the Lantern banner.', 'Lyktor lyser upp gillet i {0} dagar till! Varje dag finns en festlapp med extra guld och en gåva vid brasan. Klara {1} festlappar så får du Lyktfanan.'],
    antal: ['Festival notes {0}/{1}', 'Festlappar {0}/{1}'], idag: ['Today’s festival note', 'Dagens festlapp'], ute: ['Today’s festival note is out on the road.', 'Dagens festlapp är ute på vägen.'], gjord: ['Today’s festival note is done. New one tomorrow!', 'Dagens festlapp är klar. En ny i morgon!'],
  },
  'varfest-2027': {
    om: ['Blossoms fill the guild for {0} more days! Every day there is a spring note with extra gold and a gift by the fire. Finish {1} spring notes for the Blossom banner.', 'Blommor fyller gillet i {0} dagar till! Varje dag finns en vårlapp med extra guld och en gåva vid brasan. Klara {1} vårlappar så får du Blomfanan.'],
    antal: ['Spring notes {0}/{1}', 'Vårlappar {0}/{1}'], idag: ['Today’s spring note', 'Dagens vårlapp'], ute: ['Today’s spring note is out on the road.', 'Dagens vårlapp är ute på vägen.'], gjord: ['Today’s spring note is done. New one tomorrow!', 'Dagens vårlapp är klar. En ny i morgon!'],
  },
};
const slut = (sp, s) => { sp.luft(8).stycke(s, { mitt: true, farg: PAL.ink }).luft(8).fot(['OK', () => G.close(), { ton: 'glod' }]); };

blad('fest', {
  titel: () => L(festNow()?.name || FEST_NAME),
  rita(sp) {
    const F = festNow(), c = sp.c; if (!F) return slut(sp, L(['The festival is over. Thank you for the lanterns!', 'Festen är slut. Tack för lyktorna!']));
    const T = TEXT[F.id] || TEXT[FEST.id], n = Math.min(S.fest.n, F.notes), lapp = festNote(), gava = festGiftReady();
    sp.stycke(L(T.om, festDaysLeft(), F.notes), { mitt: true, farg: PAL.ink });
    sp.yta(40, (x, y, b) => {                          // lyktorna på snöret tänds en efter en
      const steg = b / F.notes; ruta(c, x, y + 1, b, 1, PAL.tra3);
      for (let i = 0; i < F.notes; i++) { const mx = Math.round(x + steg * (i + 0.5)), pa = i < n; ruta(c, mx, y + 1, 1, 4, PAL.tra3); if (pa) kloss(c, mx - 11, y + 4, 22, 20, PAL.gul0, 4); blek(c, pa ? 1 : 0.3, () => icon(c, F.icon, mx - 8, y + 5)); }
      skriv(c, L(T.antal, n, F.notes), x + b / 2, y + 26, { mitt: true });
    });
    if (lapp) sp.knapp(L(T.idag), () => { G.close(); lappen(lapp); }, { ton: 'guld', ikon: 'note' }); else sp.stycke(L(S.parties.some((p) => p.q.fest) ? T.ute : T.gjord), { mitt: true, farg: PAL.gras4 });
    sp.knapp(L(['Festival Pass · {0} points', 'Festpasset · {0} poäng'], passPts()), () => G.over('pass'), { ton: 'tyg', ikon: 'medal', prick: passReady(), namn: 'festpass' });
    sp.fot([gava ? L(['Open the festival gift', 'Öppna festgåvan']) : L(['Gift opened today', 'Gåvan öppnad i dag']), () => { const g = takeFestGift(); if (!g) return; play('gift'); G.st8('festgava'); say1(L(['+{0} gold and a potion!', '+{0} guld och en dryck!'], g.gold)); }, { ton: 'glod', ikon: 'gift', stangd: !gava, vidStangd: () => say1(L(['Come back tomorrow.', 'Kom tillbaka i morgon.'])) }]);
  },
});

// festpasset: en stege med åtta pinnar, gratis till vänster och passets till höger
const vara = (w) => (w.g ? ['coin', tal(passGold(w.g))] : w.p ? ['potion', `×${w.p}`] : w.h ? ['horse', `×${w.h}`] : ['bag', `×${w.i}`]);
function ta(i, betald) {
  const o = passTake(i, betald); if (!o) return;
  play(o.gold ? 'coins' : 'equip'); G.st8(betald ? 'pass_ta_betald' : 'pass_ta');
  say1(o.gold ? L(['+{0} gold', '+{0} guld'], o.gold) : o.potions ? L(['+{0} potions', '+{0} drycker'], o.potions) : o.horses ? L(['+{0} Swift Horses', '+{0} snabba hästar'], o.horses) : L(['{0} is in the chest', '{0} ligger i kistan'], o.items.map((id) => L(ITEM[id].n)).join(', ')));
}
blad('pass', {
  titel: () => L(['Festival Pass', 'Festpasset']),
  rita(sp) {
    const c = sp.c; if (!festNow()) return slut(sp, L(['The festival is over.', 'Festen är slut.']));
    const har = S.fest.pass, mitt = 38;
    sp.stycke(L(['Every quest that comes home during the festival gives 1 point, the festival note 5 and an expedition 3.', 'Varje uppdrag som kommer hem under festen ger 1 poäng, festlappen 5 och en expedition 3.']));
    sp.yta(16, (x, y, b) => { const sb = (b - mitt) / 2; skriv(c, L(['Free', 'Gratis']), x + sb / 2, y, { mitt: true, farg: PAL.ink2 }); skriv(c, L(['Pass', 'Passet']), x + b - sb / 2, y, { mitt: true, farg: har ? PAL.glod2 : PAL.ink2 }); });
    PASS.steps.forEach((krav, i) => sp.yta(29, (x, y, b) => {
      const natt = passReached(i), sb = (b - mitt) / 2, mx = Math.round(x + b / 2), fran = i ? PASS.steps[i - 1] : 0;
      ruta(c, mx - 2, y - 4, 5, 29, PAL.tra4); ruta(c, mx - 1, y - 4, 3, 29 * Math.max(0, Math.min(1, (passPts() - fran) / (krav - fran))), PAL.gul1);
      kloss(c, mx - 14, y + 4, 29, 17, natt ? PAL.gul3 : PAL.tra4, 3); kloss(c, mx - 13, y + 5, 27, 15, natt ? PAL.gul1 : PAL.pap2, 3); skriv(c, krav, mx, y + 8, { mitt: true, farg: natt ? PAL.ink : PAL.ink2 });
      for (const betald of [false, true]) {
        const bx = betald ? x + b - sb : x, [ikon, ord] = vara((betald ? PASS.paid : PASS.free)[i]), kan = passCan(i, betald);
        if (passTaken(i, betald)) { papper(c, bx, y + 1, sb, 22, 'dov'); icon(c, 'check', bx + 4, y + 3); skriv(c, ord, bx + 23, y + 7, { farg: PAL.gras4 }); continue; }
        knapp(c, bx, y + 1, sb, 23, ord, () => ta(i, betald), { ton: betald ? 'glod' : 'guld', ikon: betald && !har ? 'lock' : ikon, stangd: !kan, vidStangd: () => say1(natt ? L(['Unlock the pass first.', 'Lås upp passet först.']) : L(['{0} points are needed.', 'Det behövs {0} poäng.'], krav)), namn: betald && !i ? 'pass_paid0' : undefined });
      }
    }));
    sp.text(L(['{0} points', '{0} poäng'], passPts()), { mitt: true });
    if (har) sp.stycke(L(['The pass is yours for this festival!', 'Passet är ditt under den här festen!']), { mitt: true, farg: PAL.gras4 });
    else if (hasProduct('festpass')) sp.fot([L(['Unlock the pass · {0}', 'Lås upp passet · {0}'], priceText('festpass')), () => kopa('festpass'), { ton: 'glod', ikon: 'medal', namn: 'passbuy' }]);
  },
});


const NYTT = [
  ['snow', ['Frostfell: a new world beyond the northern pass, with 12 quests and two new week tales.', 'Frostfjällen: en ny värld bortom norra passet, med 12 uppdrag och två nya veckosagor.']],
  ['harp', ['The Rune Skald, yetis, snowmen, frost wyrms and frost gear.', 'Runskalden, jetier, snögubbar, frostdrakar och frostutrustning.']],
  ['curio', ['The Curio Shelf, banners and pets for the hall.', 'Kuriosahyllan, fanor och husdjur till salen.']],
  ['tasks', ['Daily tasks and 16 achievements in Game Center.', 'Dagens uppgifter och 16 prestationer i Game Center.']],
  ['lantern', ['The Frost Lantern Festival, from December 20 to January 10.', 'Frostlyktefesten, från 20 december till 10 januari.']],
];
blad('news', {
  titel: () => L(['New in Bramblegate', 'Nytt i Bramblegate']),
  rita(sp) {
    for (const [ikon, s] of NYTT) { const y = sp.y; icon(sp.c, ikon, sp.x, y); sp.x += 21; sp.b -= 21; sp.stycke(L(s), { farg: PAL.ink }); sp.x -= 21; sp.b += 21; sp.y = Math.max(sp.y, y + 18) + 2; }
    sp.fot([L(['To Frostfell!', 'Till Frostfjällen!']), () => { G.close(); G.mapPage = 'frost'; G.go('map'); }, { ton: 'glod', ikon: 'snow' }]);
  },
});
