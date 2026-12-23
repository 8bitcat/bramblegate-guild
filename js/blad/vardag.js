// Bladen på hyllan: dagens gåva, dagens uppgifter, kuriosahyllan, utseendet och målen.
import { L } from '../i18n.js';
import { PAL, ruta, bild, blek } from '../yta.js';
import { papper, ror, kloss } from '../mobler.js';
import { skriv, kort, bryt } from '../font.js';
import { icon } from '../ikoner.js';
import { curioSpr, bannerIcon, petSpr } from '../saker.js';
import { GIFTS, ITEM, DAILY, CURIOS, CURIO_REWARD, BANNERS, PETS, HOW, ACHS, FROST } from '../data.js';
import { S, persist, streakNow, giftReady, takeGift, dailyList, dailyGold, dailyBonus, curioCount, bannerOwned, petOwned, banner, pet, setBanner, setPet, festNow, owns, productOn, PRODUCTS } from '../state.js';
import { hasProduct } from '../shop.js';
import { achDone, achCount, seeAch } from '../mal.js';
import { gcAvailable, gcShow } from '../gamecenter.js';
import { omrade } from '../ord.js';
import { G, say1 } from '../gillet.js';
import { yta } from '../tryck.js';
import { play } from '../sound.js';
import { blad } from '../blad.js';
import { kopfot } from './kop.js';

const klar = ['OK', () => G.close(), { ton: 'glod' }];

// ---------- dagens gåva: sju paket på en rad, det sista är en kista ----------
const gavoikon = (g) => (g.chest ? 'chest' : g.potion ? 'potion' : g.horse ? 'horse' : 'coin');
blad('gift', {
  titel: () => L(['Daily gift', 'Dagens gåva']),
  rita(sp, d) {
    const c = sp.c, idag = (S.gift.i - (d.res ? 1 : 0)) % 7, svit = streakNow();
    const paket = (g, i, x, y, b, h) => { papper(c, x, y, b, h, i === idag ? 'guld' : i < idag ? 'dov' : 'papper'); skriv(c, i + 1, x + 4, y + 3, { farg: PAL.ink2 }); blek(c, i < idag ? 0.45 : 1, () => icon(c, gavoikon(g), x + b / 2 - 8, y + 11 - (i === idag && !d.res ? Math.abs(Math.sin(G.t * 4)) * 2 : 0))); skriv(c, i < idag ? '✓' : g.gold || `×${g.potion || g.horse || 1}`, x + b / 2, y + 29, { mitt: true, farg: i < idag ? PAL.gras4 : PAL.ink }); };
    sp.luft(4).fack(GIFTS.slice(0, 4), 4, 47, (g, x, y, b, h, i) => paket(g, i, x, y, b, h)).fack(GIFTS.slice(4), 3, 47, (g, x, y, b, h, i) => paket(g, i + 4, x, y, b, h));
    if (d.res) {
      const { gold, bonus, potion, horse, item } = d.res;
      if (gold) sp.punkt('coin', `+${gold + bonus}`, PAL.gras4); if (potion) sp.punkt('potion', L(['+{0} potions', '+{0} drycker'], potion), PAL.gras4); if (horse) sp.punkt('horse', L(['+{0} Swift Horses', '+{0} snabba hästar'], horse), PAL.gras4); if (item) sp.punkt('chest', L(ITEM[item].n), PAL.gras4);
      if (horse) sp.stycke(L(['Tap the horse by a party that is out, and everyone comes home at once.', 'Tryck på hästen vid en grupp som är ute, så kommer alla hem direkt.']));
      return void sp.fot([L(['Thank you!', 'Tack!']), () => G.close(), { ton: 'glod' }]);
    }
    sp.stycke(svit > 2 ? L(['{0} days in a row: +20% gold on gifts!', '{0} dagar i rad: +20 % guld på gåvorna!'], svit) : L(['Come back tomorrow for the next card. Day 7 is a treasure chest.', 'Kom tillbaka i morgon för nästa kort. Dag 7 är en skattkista.']), { mitt: true });
    if (giftReady()) sp.fot([L(['Open the gift', 'Öppna gåvan']), () => { d.res = takeGift(); if (!d.res) return G.close(); play('gift'); G.st8('gava'); }, { ton: 'glod', ikon: 'gift' }]);
    else sp.fot([L(['Come back tomorrow', 'Kom tillbaka i morgon']), () => G.close()]);
  },
});

// ---------- dagens uppgifter: en checklista ----------
blad('daily', {
  titel: () => L(['Daily tasks', 'Dagens uppgifter']),
  rita(sp) {
    const c = sp.c, uppgifter = dailyList(), { done, prog, bonus } = S.daily;
    sp.stycke(L(['Three new tasks every day. {0} gold each, and {1} gold and a potion for all three.', 'Tre nya uppgifter varje dag. {0} guld var, och {1} guld och en dryck för alla tre.'], dailyGold(), dailyBonus())).streck();
    for (const k of uppgifter) {
      const { n, t } = DAILY[k], gjort = Math.min(n, prog[k] | 0), ok = done.includes(k), rader = bryt(L(t), sp.b - 66);
      sp.yta(rader.length * 11 + 18, (x, y, b) => {
        kloss(c, x + 1, y + 2, 15, 15, PAL.tra3); ruta(c, x + 2, y + 3, 13, 13, PAL.vit); if (ok) icon(c, 'check', x + 1, y + 1);
        rader.forEach((r, i) => skriv(c, r, x + 22, y + 1 + i * 11, { farg: ok ? PAL.ink2 : PAL.ink })); ror(c, x + 22, y + rader.length * 11 + 4, b - 92, 6, gjort / n, ok ? 'kraft' : 'guld'); skriv(c, `${gjort}/${n}`, x + b - 64, y + rader.length * 11 + 2, { farg: PAL.ink2 });
        icon(c, 'coin', x + b - 38, y + 1); skriv(c, dailyGold(), x + b, y + 5, { hoger: true, farg: PAL.gul3 });
      }).streck();
    }
    sp.stycke(bonus ? L(['All three done today. See you tomorrow!', 'Alla tre klara i dag. Vi ses i morgon!']) : L(['New tasks at midnight.', 'Nya uppgifter vid midnatt.']), { mitt: true, farg: bonus ? PAL.gras4 : PAL.ink2 }).fot(klar);
  },
});

// ---------- kuriosahyllan: ett skåp med ett hyllplan per område ----------
blad('curios', {
  titel: () => L(['The Curio Shelf', 'Kuriosahyllan']),
  rita(sp) {
    const c = sp.c, har = curioCount(), alla = har >= CURIOS.length; if (!sp.torr) S.seen.curio = har;
    sp.stycke(L(['Odd treasures turn up on quests, two in each region. Fill the shelf for {0} gold and the Snow Fox.', 'Konstiga skatter dyker upp på uppdragen, två i varje område. Fyll hyllan så får du {0} guld och snöräven.'], CURIO_REWARD));
    for (let r = 0; r <= FROST; r++) sp.yta(46, (x, y, b) => {
      ruta(c, x, y, b, 46, PAL.tra4); ruta(c, x + 3, y, b - 6, 41, '#4a2c22'); ruta(c, x, y + 41, b, 4, PAL.tra2); ruta(c, x, y + 41, b, 1, PAL.tra0);
      skriv(c, kort(omrade(r), b - 12), x + b / 2, y + 2, { mitt: true, farg: PAL.gul1 });
      CURIOS.filter((k) => k.r === r).forEach((k, i) => { const fx = x + 6 + i * (b - 8) / 2, fb = (b - 8) / 2 - 24, sett = !!S.curios[k.id], rader = bryt(sett ? L(k.n) : '???', fb).slice(0, 2); bild(c, curioSpr(k.id, !sett), fx, y + 26); rader.forEach((s, j) => skriv(c, kort(s, fb + 2), fx + 19, y + (rader.length > 1 ? 17 : 25) + j * 11, { farg: sett ? PAL.pap0 : PAL.pap4 })); });
    });
    sp.luft(4).stycke(alla ? L(['The shelf is full! The Snow Fox lives by the fire.', 'Hyllan är full! Snöräven bor vid brasan.']) : L(['{0} of {1} found', '{0} av {1} hittade'], har, CURIOS.length), { mitt: true, farg: alla ? PAL.gras4 : PAL.ink }).fot(klar);
  },
});

// ---------- utseendet: fanan och husdjuret ----------
function garderob(sp, saker, spr, ager, vald, valj) {
  const c = sp.c;
  sp.fack(saker, 3, 64, (s, x, y, b, h) => {
    const min = ager(s.id), rader = bryt(L(min ? s.n : HOW[s.how]), b - 6).slice(0, 3), im = spr(s.id);
    papper(c, x, y, b, h, vald() === s.id ? 'guld' : min ? 'papper' : 'dov'); blek(c, min ? 1 : 0.32, () => bild(c, im, x + b / 2 - im.width / 2, y + 5)); if (!min) icon(c, 'lock', x + b / 2 - 8, y + 5);
    rader.forEach((r, i) => skriv(c, kort(r, b - 4), x + b / 2, y + [34, 29, 24][rader.length - 1] + i * 11, { mitt: true, farg: min ? PAL.ink : PAL.ink2 }));
    yta(x, y, b, h, () => { if (!valj(s.id)) say1(L(HOW[s.how]), 'fel'); });
  });
}
blad('decor', {
  titel: () => L(['Guild looks', 'Gillets utseende']),
  rita(sp) {
    if (!sp.torr && !S.seen.decor) { S.seen.decor = 1; persist(); }
    const satt = (namn, ok) => { if (ok) { play('equip', 0.6); G.st8(namn); } return ok; };
    sp.luft(2).text(L(['Banner over the fire', 'Fanan över brasan'])); garderob(sp, BANNERS, bannerIcon, bannerOwned, banner, (id) => satt('fana_' + id, setBanner(id)));
    sp.luft(3).text(L(['A pet by the fire', 'Ett husdjur vid brasan'])); garderob(sp, PETS, petSpr, petOwned, pet, (id) => (pet() === id ? setPet('') : satt('djur_' + id, setPet(id))));
    const paket = festNow()?.pkg || 'lyktpaket';
    if (!owns(paket) && hasProduct(paket) && productOn(paket)) sp.fot(kopfot(paket, { visat: true, kvar: true, ton: 'guld', ikon: PRODUCTS[paket].icon })); else sp.fot(klar);
  },
});

// ---------- målen, med Game Center ----------
blad('ach', {
  titel: () => L(['Achievements', 'Prestationer']),
  rita(sp) {
    const c = sp.c; if (!sp.torr) seeAch();
    sp.yta(20, (x, y, b) => { ror(c, x, y + 3, b - 62, 8, achCount() / ACHS.length, 'guld'); skriv(c, L(['{0} of {1}', '{0} av {1}'], achCount(), ACHS.length), x + b, y + 2, { hoger: true }); });
    for (const m of ACHS) {
      const ok = achDone(m.id), rader = bryt(L(m.d), sp.b - 30);
      sp.yta(22 + rader.length * 11, (x, y, b) => {
        papper(c, x, y, b, 18 + rader.length * 11, ok ? 'guld' : 'dov'); blek(c, ok ? 1 : 0.5, () => icon(c, ok ? 'medal' : 'lock', x + 3, y + 5)); skriv(c, kort(L(m.n), b - 56), x + 23, y + 4); skriv(c, `+${m.p * 3}`, x + b - 5, y + 4, { hoger: true, farg: ok ? PAL.gras4 : PAL.ink2 });
        rader.forEach((r, i) => skriv(c, r, x + 23, y + 15 + i * 11, { farg: PAL.ink2 }));
      });
    }
    if (gcAvailable()) sp.fot(['Game Center', async () => { if (await gcShow() === 'login') say1(L(['Sign in to Game Center in Settings.', 'Logga in i Game Center under Inställningar.']), 'fel'); }, { ton: 'tyg', ikon: 'medal' }]);
  },
});

