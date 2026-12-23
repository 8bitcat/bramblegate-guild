// Hemkomsten: kistan öppnas på scenen, guldet flyger ut, berättelsen skrivs fram och bytet radas upp.
import { L } from '../i18n.js';
import { PAL, ruta, bild, skugga, inom } from '../yta.js';
import { kloss, ror, papper } from '../mobler.js';
import { skriv, kort } from '../font.js';
import { hero } from '../figurer.js';
import { bigChest, trophySpr, curioSpr } from '../saker.js';
import { icon, SLOT_ICON } from '../ikoner.js';
import { ITEM, CURIOS, FEST, UPGRADES } from '../data.js';
import { S, now, heroById, heroState, nextUnlock, bestHeroFor, equip, festNow } from '../state.js';
import { saga, sagotitel, omrade, tal, snart } from '../ord.js';
import { lappen } from '../grupp.js';
import { guidar } from '../guide.js';
import { G, say1, hander } from '../gillet.js';
import { knapp } from '../knappar.js';
import { play } from '../sound.js';
import { blad } from '../blad.js';

const LOCK = 0.55;                                    // sekunder innan locket går upp
const TON = { great: ['glod2', ['A great success!', 'En stor framgång!'], ['Wonderful!', 'Underbart!']], ok: ['gras4', ['Quest done!', 'Uppdraget klart!'], ['Well done!', 'Bra jobbat!']], fail: ['rod2', ['They came home empty-handed', 'De kom hem tomhänta'], ['We will try again', 'Vi försöker igen']] };
// ett ljud en gång per blad
const enGang = (d, vad, gor) => { if (!d[vad]) { d[vad] = true; gor(); } };

function scen(sp, d, tid) {
  const { e } = d, c = sp.c;
  sp.yta(62, (x, y, b) => {
    const mx = Math.round(x + b / 2), golv = y + 46, oppen = tid - LOCK, bra = e.res !== 'fail';
    kloss(c, x, y, b, 58, PAL.kontur, 2); kloss(c, x + 1, y + 1, b - 2, 56, PAL.plum0); ruta(c, x + 2, golv, b - 4, 10, PAL.tra3); ruta(c, x + 2, golv, b - 4, 1, PAL.tra1);
    inom(c, x + 2, y + 2, b - 4, 54, () => {
      if (oppen > 0 && bra) for (let i = 0; i < 9; i++) {              // ljuset ur kistan
        const v = -Math.PI * (i + 0.5) / 9 + Math.sin(G.t * 0.7 + i) * 0.05, l = Math.min(1, oppen * 3) * (i % 2 ? 40 : 52);
        for (let s = 14; s < l; s += 3) ruta(c, mx + Math.cos(v) * s, golv - 12 + Math.sin(v) * s, 2, 2, s < l * 0.5 ? '#8a6230' : '#5c4338');
      }
      skugga(c, mx, golv + 2, 15, 1);
      const skak = oppen < 0 ? Math.round(Math.sin(tid * 70) * Math.min(1, tid * 4)) : 0;
      bild(c, bigChest(oppen < 0 ? 0 : oppen < 0.12 ? 1 : 2), mx - 16 + skak, golv - 25);
      if (oppen > 0) {                                                 // mynten hoppar ur och lägger sig på golvet
        for (let i = 0; i < (bra ? 12 : 3); i++) {
          const u = oppen - i * 0.05, sida = i % 2 ? 1 : -1, fart = sida * (22 + (i * 17) % 46), t = Math.min(u, 0.75);
          if (u < 0) continue;
          const px = mx + fart * t * 1.4, py = golv - 14 - 90 * t + 150 * t * t;
          ruta(c, px - 2, Math.min(py, golv + 3) - 1, 4, 3, PAL.gul3); ruta(c, px - 2, Math.min(py, golv + 3) - 1, 3, 2, PAL.gul1); ruta(c, px - 1, Math.min(py, golv + 3) - 1, 1, 1, PAL.gul0);
        }
        if (e.item) { const u = Math.min(1, oppen / 0.5); icon(c, SLOT_ICON[ITEM[e.item].s], mx - 8, golv - 20 - Math.sin(u * 1.57) * 20 + Math.sin(G.t * 3) * 1.5); }
      }
      // gruppen står vid sidan av och jublar
      e.heroes?.map(heroById).filter(Boolean).slice(0, 3).forEach((h, i) => { const hopp = bra && oppen > 0 ? Math.abs(Math.sin(G.t * 7 + i * 1.3)) * 3 : 0; skugga(c, x + 18 + i * 19, golv + 4, 6, 1); bild(c, hero(h, 0, !bra), x + 9 + i * 19, golv - 23 - hopp); });
    });
  });
  if (tid > LOCK + 0.3) enGang(d, 'klirr', () => play('coins', 0.35));
}

// det som kommer ut ur kistan, som korta rader: [ikon, text, färg]
function byte(e) {
  const F = festNow() || FEST, pavaren = F.id === 'varfest-2027', n = Math.min(e.festN || 0, F.notes), ut = [];
  if (e.trophy) ut.push([(x, y) => [trophySpr(e.trophy), x + 2, y], L(['A new trophy for the shelf!', 'En ny trofé till hyllan!']), PAL.glod2]);
  if (e.chainDone) ut.push(['medal', L(['The week quest is complete!', 'Veckouppdraget är klart!']), PAL.glod2]);
  if (e.curio) ut.push([(x, y) => [curioSpr(e.curio), x + 1, y], L(['A curio for the shelf: {0}', 'Kuriosa till hyllan: {0}'], L(CURIOS.find((k) => k.id === e.curio).n)), PAL.lila2]);
  if (n) {
    const alla = e.festN >= F.notes;
    ut.push([F.icon, pavaren ? L(alla ? ['Spring notes {0}/{1}: the Blossom banner is yours!', 'Vårlappar {0}/{1}: Blomfanan är din!'] : ['Spring notes {0}/{1}', 'Vårlappar {0}/{1}'], n, F.notes)
      : L(alla ? ['Festival notes {0}/{1}: the Lantern banner is yours!', 'Festlappar {0}/{1}: Lyktfanan är din!'] : ['Festival notes {0}/{1}', 'Festlappar {0}/{1}'], n, F.notes), PAL.glod2]);
  }
  if (e.beastDown) ut.push(['medal', L(['The beast is beaten! +15 reputation and {0}', 'Odjuret är besegrat! +15 rykte och {0}'], L(ITEM[e.beastDown].n)), PAL.glod2]);
  else if (e.beastHit) ut.push(['sword', L(['Beast of the week: -{0} life ({1} left)', 'Veckans odjur: -{0} liv ({1} kvar)'], e.beastHit, e.beastLeft), PAL.rod2]);
  return ut;
}

blad('result', {
  titel: (d) => sagotitel(d.e), stang: false,
  rita(sp, d) {
    const { e } = d, c = sp.c, tid = sp.torr ? 0 : G.t - (d.t0 ??= G.t), [farg, rubrik, svar] = TON[e.res], fram = Math.min(1, Math.max(0, tid - LOCK - 0.1) / 0.5);
    scen(sp, d, tid);
    sp.text(L(rubrik), { mitt: true, farg: PAL[farg] }).luft(1).streck();
    const s = saga(e), tecken = sp.torr ? 1e9 : Math.floor(Math.max(0, tid - 0.4) * 55);
    sp.stycke(s, { farg: PAL.ink, tecken });
    if (!sp.torr && tecken < s.length && Math.floor(G.t * 20) % 3 === 0) play('quill', 0.25);
    sp.streck();
    const lott = [['coin', L(['+{0} gold', '+{0} guld'], tal(e.gold * fram))]];
    if (e.rep) lott.push(['rep', L(['+{0} reputation', '+{0} rykte'], Math.round(e.rep * fram))]);
    if (e.potion) lott.push(['potion', L(['+1 potion', '+1 dryck'])]);
    sp.fack(lott, Math.min(2, lott.length), 17, ([ikon, t], x, y, b) => { icon(c, ikon, x, y); skriv(c, kort(t, b - 18), x + 18, y + 4); });
    const mal = nextUnlock();
    if (e.rep && mal) sp.yta(19, (x, y, b) => {                        // ryktet växer mot nästa område
      const nu = S.rep - e.rep * (1 - fram); skriv(c, kort(L(['{0}/{1} to {2}', '{0}/{1} till {2}'], Math.max(0, Math.round(nu)), mal.rep, omrade(mal.r)), b), x, y, { farg: PAL.kri3 }); ror(c, x, y + 11, b, 6, nu / mal.rep, 'rykte');
    });
    if (e.item) {
      const it = ITEM[e.item], till = bestHeroFor(e.item), kvar = S.inv.includes(e.item);
      sp.yta(27, (x, y, b) => {
        papper(c, x, y, b, 24, 'tyg'); icon(c, SLOT_ICON[it.s], x + 4, y + 3); skriv(c, kort(`${L(it.n)}  +${it.p}`, b - 90), x + 24, y + 7);
        if (till && kvar) knapp(c, x + b - 62, y + 2, 58, 19, L(['Equip', 'Ta på']), () => { equip(till.h, e.item); play('equip'); G.st8('ta_pa_resultat'); say1(L(['{0} took the {1} (+{2})', '{0} tog {1} (+{2})'], till.h.name, L(it.n), till.gain)); }, { ton: 'glod' });
        else if (!kvar) skriv(c, '✓', x + b - 8, y + 7, { hoger: true, farg: PAL.gras4 });
      });
    }
    e.ups.forEach((id, i) => {                                         // en ny nivå firas
      const h = heroById(id), u = tid - 0.9 - i * 0.25; if (!h) return;
      sp.yta(25, (x, y, b) => {
        papper(c, x, y, b, 22, 'guld'); bild(c, hero(h, 0), x + 5, y - 7 - (u > 0 && u < 0.6 ? Math.sin(u / 0.6 * Math.PI) * 5 : 0)); skriv(c, kort(L(['{0} reached level {1}!', '{0} nådde nivå {1}!'], h.name, h.lvl), b - 50), x + 28, y + 6, { farg: PAL.gras4 }); icon(c, 'up', x + b - 20, y + 2);
        if (u > 0 && u < 1.1) for (let k = 0; k < 6; k++) ruta(c, x + 14 + Math.cos(k * 1.05 + u) * (5 + u * 20), y + 6 + Math.sin(k * 1.05 + u) * (5 + u * 14), 2, 2, k % 2 ? PAL.gul1 : PAL.glod1);
      });
      if (u > 0) enGang(d, 'niva' + id, () => play('levelup', 0.5));
    });
    for (const [ikon, t, f] of byte(e)) sp.punkt(typeof ikon === 'string' ? ikon : (x, y) => bild(c, ...ikon(x, y)), t, f);
    const vilar = (e.rest || []).map(heroById).filter((h) => h?.hurt > now());
    if (vilar.length) sp.punkt('heart', vilar.map((h) => `${h.name} ${snart(h.hurt - now())}`).join(' · '), PAL.rod2);
    if (e.res === 'fail') sp.stycke(S.up.infirmary < UPGRADES.infirmary.cost.length ? L(['Stronger gear or the right classes help next time. The Infirmary (hammer) makes wounds heal faster.', 'Bättre utrustning eller rätt klasser hjälper nästa gång. Sjukstugan (hammaren) får sår att läka fortare.']) : L(['Stronger gear, higher levels or the right classes help next time.', 'Bättre utrustning, högre nivå eller rätt klasser hjälper nästa gång.']));

    const klart = () => { G.close(); hander('hemkomst-last', e); };
    // samma grupp till nästa lapp i samma område
    const igen = !guidar() && !e.chain && !e.fest && S.board.notes.find((q) => q.r === e.r);
    if (igen) sp.fot([L(['Send again: {0}', 'Skicka igen: {0}'], omrade(e.r)), () => { const med = e.heroes.filter((id) => heroById(id) && heroState(heroById(id)) === 'home'); klart(); lappen(igen, med.slice(0, 3)); G.st8('skicka_igen'); }, { ton: 'tyg', ikon: 'note' }]);
    sp.fot([L(svar), klart, { ton: 'glod', namn: 'result_ok' }]);
  },
});
