// Kugghjulet: reglagen, språken, hur man spelar, våra andra spel och frågan om notiser.
import { L, LANG, LANGS, langName, setLang } from '../i18n.js';
import { PAL, ruta } from '../yta.js';
import { papper, kloss, skiva } from '../mobler.js';
import { skriv, kort } from '../font.js';
import { icon } from '../ikoner.js';
import { musicOn, soundOn, ambOn, setMusic, setSfx, setAmb } from '../sound.js';
import { notisOn, setNotis, askOnce, declineAsk } from '../notify.js';
import { moreGames, moreIcon, openStore, loadMore } from '../flerspel.js';
import { APP_STORE_ID, WEB, VERSION } from '../config.js';
import { G } from '../gillet.js';
import { yta } from '../tryck.js';
import { blad } from '../blad.js';
import { aterstall } from '../rum/butik.js';

function utanfor(adress) { const B = window.Capacitor?.Plugins?.Browser; try { if (B?.open) B.open({ url: adress }); else window.open(adress, '_blank'); } catch { location.href = adress; } }
const byt = (namn) => () => { G.close(); G.show(namn, {}); };
const REGLAGE = [
  ['music', musicOn, setMusic, ['Music: on', 'Musik: på'], ['Music: off', 'Musik: av']], ['sound', soundOn, setSfx, ['Sounds: on', 'Ljud: på'], ['Sounds: off', 'Ljud: av']],
  ['lantern', ambOn, setAmb, ['Ambience: on', 'Miljöljud: på'], ['Ambience: off', 'Miljöljud: av']], ['bell', notisOn, setNotis, ['Notifications: on', 'Notiser: på'], ['Notifications: off', 'Notiser: av']],
];
const VAL = [
  ['globe', () => `${L(['Language', 'Språk'])}: ${langName(LANG)}`, () => G.over('lang')], ['book', ['How to play', 'Så spelar du'], byt('guide')], ['medal', ['Achievements', 'Prestationer'], byt('ach')],
  ['star', ['More games from 8bitcat', 'Fler spel från 8bitcat'], byt('flerspel')], ['bag', ['Restore purchases', 'Återställ köp'], aterstall],
  ['heart', ['Rate Hero Guild Manager', 'Betygsätt Hero Guild Manager'], () => utanfor(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`)], ['lock', ['Privacy', 'Integritet'], () => utanfor(`${WEB}privacy.html`)],
];
blad('more', {
  titel: () => L(['More', 'Mer']),
  rita(sp) {
    const c = sp.c;
    sp.luft(3).fack(REGLAGE, 2, 38, ([ikon, pa, satt, ja, nej], x, y, b, h) => {      // spakar: uppe = på
      const p = pa(); papper(c, x, y, b, h, p ? 'tyg' : 'dov'); icon(c, ikon, x + 5, y + 2); kloss(c, x + b - 32, y + 4, 26, 12, PAL.kontur, 3); kloss(c, x + b - 31, y + 5, 24, 10, p ? PAL.gras2 : PAL.sten3, 3); skiva(c, x + b - (p ? 12 : 26), y + 10, 5, [PAL.tra4, PAL.vit, PAL.pap0, PAL.pap2]);
      skriv(c, kort(L(p ? ja : nej), b - 8), x + b / 2, y + 20, { mitt: true }); yta(x, y, b, h, () => satt(!p));
    }).luft(3);
    for (const [ikon, ord, gor] of VAL) sp.yta(27, (x, y, b) => { const nere = yta(x, y, b, 27, gor); if (nere) ruta(c, x, y, b, 26, PAL.pap2); icon(c, ikon, x + 2, y + 5); skriv(c, kort(typeof ord === 'function' ? ord() : L(ord), b - 36), x + 24, y + 9); skriv(c, '>', x + b - 6, y + 9, { hoger: true, farg: PAL.tra3 }); for (let i = 0; i < b; i += 4) ruta(c, x + i, y + 26, 2, 1, PAL.pap3); });
    sp.luft(5).stycke(`Hero Guild Manager ${VERSION}${G.appinfo ? ` · ${G.appinfo}` : ''}`, { mitt: true, farg: PAL.tra3 });
  },
});
blad('lang', {
  titel: () => L(['Language', 'Språk']),
  rita(sp) { sp.luft(3).fack(LANGS, 2, 28, ([id, namn], x, y, b, h) => { const min = id === LANG; papper(sp.c, x, y, b, h, min ? 'guld' : 'papper'); skriv(sp.c, namn, x + b / 2, y + 8, { mitt: true }); if (min) icon(sp.c, 'check', x + 3, y + 4); yta(x, y, b, h, () => (min ? G.close() : setLang(id))); }); },
});

// ---------- så spelar du ----------
const KAPITEL = [
  ['note', ['The quest board', 'Uppdragstavlan'], ['Farmers, priests and sailors pin jobs to the board in the GUILD tab. Tap a note to see the risk, the time and the heroes it needs.', 'Bönder, präster och sjöfolk sätter upp jobb på tavlan under fliken GILLE. Tryck på en lapp för att se risken, tiden och vilka hjältar som behövs.']],
  ['friends', ['Pick a party', 'Välj en grupp'], ['Choose up to three heroes. The chance bar shows how likely they are to succeed. Best party picks for you. Then tap Send out.', 'Välj upp till tre hjältar. Mätaren visar chansen att lyckas. Bästa gruppen väljer åt dig. Tryck sedan på Skicka ut.']],
  ['clock', ['Real timers', 'Riktiga timers'], ['Parties travel in real time, even when the app is closed. When they are home, a chest waits by the door with gold, loot and a short story.', 'Grupperna reser i riktig tid, även när appen är stängd. När de är hemma väntar en kista vid dörren med guld, byte och en kort berättelse.']],
  ['heroes', ['Gear and levels', 'Utrustning och nivåer'], ['In HEROES you equip weapons, armour and charms, heal tired heroes and recruit new ones. The hammer in the hall upgrades the guild.', 'Under HJÄLTAR ger du hjältarna vapen, rustning och amuletter, låter trötta hjältar vila och värvar nya. Hammaren i salen uppgraderar gillet.']],
  ['map', ['Reputation and the map', 'Rykte och kartan'], ['Every quest done raises the guild’s reputation. It opens Mistwood, Saltcoast and Ashpeaks on the MAP, with new classes and better loot.', 'Varje klart uppdrag höjer gillets rykte. Det öppnar Dimskogen, Saltkusten och Askbergen på KARTAN, med nya klasser och bättre byte.']],
  ['snow', ['Frostfell', 'Frostfjällen'], ['Beyond the northern pass lies a new world: Frostfell, with the Rune Skald, frost gear and curios. Tap the sign at the top of the MAP.', 'Bortom norra passet ligger en ny värld: Frostfjällen, med runskalden, frostutrustning och kuriosa. Tryck på skylten högst upp på KARTAN.']],
  ['tasks', ['Every day', 'Varje dag'], ['The bar under the hall has three daily tasks, the Curio Shelf, your banners and pets, and the achievements.', 'Raden under salen har tre uppgifter om dagen, kuriosahyllan, dina fanor och husdjur och prestationerna.']],
];
blad('guide', {                                        // en enda lång rulle att läsa i sin egen takt
  titel: () => L(['How to play', 'Så spelar du']),
  rita(sp) {
    KAPITEL.forEach(([ikon, rubrik, text], i) => { if (i) sp.streck(); sp.yta(18, (x, y, b) => { icon(sp.c, ikon, x, y); skriv(sp.c, kort(L(rubrik), b - 22), x + 21, y + 4, { farg: PAL.glod3 }); }).stycke(L(text), { farg: PAL.ink }); });
    sp.fot([L(['Done', 'Klar']), () => G.close(), { ton: 'glod' }]);
  },
});

blad('flerspel', {
  titel: () => L(['More games', 'Fler spel']),
  rita(sp) {
    loadMore(); const c = sp.c;
    sp.luft(3).fack(moreGames(), 2, 40, (spel, x, y, b, h) => { const im = moreIcon(spel); papper(c, x, y, b, h); if (im) c.drawImage(im, x + 5, y + 6); else ruta(c, x + 5, y + 6, 23, 23, PAL.pap3); const ord = spel.namn.split(/:\s*/); skriv(c, kort(ord[0], b - 37), x + 33, y + (ord[1] ? 7 : 13)); if (ord[1]) skriv(c, kort(ord[1], b - 37), x + 33, y + 19, { farg: PAL.ink2 }); yta(x, y, b, h, () => openStore(spel)); });
  },
});

const nejTack = () => { declineAsk(); G.close(); };
blad('notis', {
  titel: () => L(['Home again!', 'Hemma igen!']), stang: nejTack,
  rita(sp) {
    sp.luft(3).yta(26, (x, y, b) => icon(sp.c, 'bell', x + b / 2 - 8 + Math.sin(G.t * 12) * (G.t % 2 < 0.6 ? 2 : 0), y + 2));
    sp.stycke(L(['Want a note when your heroes come home, and when new quests are pinned to the board?', 'Vill du få en notis när hjältarna kommer hem och när nya uppdrag sätts upp på tavlan?']), { mitt: true, farg: PAL.ink });
    sp.fot([L(['Yes, tell me', 'Ja, säg till']), () => { askOnce(); G.close(); }, { ton: 'glod' }]).fot([L(['Not now', 'Inte nu']), nejTack]);
  },
});
