// Bladen om gillet: uppgraderingarna, loggboken, veckans odjur, ett område på kartan och belöningen med hurrarop.
import { L } from '../i18n.js';
import { PAL, ruta, bild, inom, skugga } from '../yta.js';
import { papper, ror, kloss, skiva } from '../mobler.js';
import { skriv, kort, bryt, stycke, RAD } from '../font.js';
import { hero } from '../figurer.js';
import { icon } from '../ikoner.js';
import { drawLand } from '../landskap.js';
import { MON, monSpr } from '../monster.js';
import { UPGRADES, UP_ORDER, REGIONS, CLASSES, CLS_ORDER, FROST, ITEM } from '../data.js';
import { S, now, upCost, upNeed, upgrade, uppByggt, beast, weekDaysLeft, regionOpen } from '../state.js';
import { hasProduct } from '../shop.js';
import { saga, sagotitel, tal, omrade, klass } from '../ord.js';
import { G, say1 } from '../gillet.js';
import { knapp } from '../knappar.js';
import { play } from '../sound.js';
import { blad } from '../blad.js';
import { kopfot } from './kop.js';

blad('upgrades', {
  titel: () => L(['Guild upgrades', 'Gillets uppgraderingar']),
  rita(sp) {
    const c = sp.c, nej = () => (window.balans8?.valutaSlut(), say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'fel'));
    sp.luft(3);
    for (const k of UP_ORDER) {
      const { name, desc, cost, icon: ikon } = UPGRADES[k], har = S.up[k], pris = upCost(k), rykte = upNeed(k), rader = bryt(L(desc), sp.b - 88), H = Math.max(42, 19 + rader.length * RAD + 6);
      sp.yta(H + 4, (x, y, b) => {
        papper(c, x, y, b, H, pris == null ? 'guld' : 'papper'); icon(c, ikon, x + 4, y + 2); skriv(c, kort(L(name), b - 30 - cost.length * 9), x + 23, y + 5);
        cost.forEach((_, i) => { const px = x + b - 5 - (cost.length - i) * 9; kloss(c, px, y + 4, 8, 9, PAL.tra4); ruta(c, px + 1, y + 5, 6, 7, i < har ? PAL.gul1 : PAL.pap3); if (i < har) ruta(c, px + 1, y + 5, 6, 1, PAL.gul0); });
        rader.forEach((r, i) => skriv(c, r, x + 6, y + 19 + i * RAD, { farg: PAL.ink2 }));
        if (pris == null) return skriv(c, `✓ ${L(['Done', 'Klar'])}`, x + b - 8, y + 23, { hoger: true, farg: PAL.gras4 });
        knapp(c, x + b - 76, y + H - 26, 71, 22, tal(rykte || pris), () => { if (!upgrade(k)) return; if (uppByggt()) window.balans8?.ingetAttKopa(); play('levelup'); G.st8('uppgradering'); say1(L(['{0} upgraded!', '{0} uppgraderad!'], L(name))); }, { ton: 'guld', ikon: rykte ? 'rep' : 'coin', stangd: rykte > 0 || S.gold < pris, vidStangd: rykte ? () => say1(L(['Opens when the guild has {0} reputation (now {1}).', 'Öppnas när gillet har {0} i rykte (nu {1}).'], rykte, S.rep), 'fel') : nej });
      });
    }
  },
});

const UTFALL = { great: 'star', ok: 'check', fail: 'heart' };
blad('log', {
  titel: () => L(['The guild log', 'Gillets logg']),
  rita(sp) {
    if (!sp.torr) S.seen.log = now();
    if (!S.log.length) sp.luft(8).stycke(L(['Nothing yet. Send out your first party!', 'Inget än. Skicka ut din första grupp!']), { mitt: true }).luft(8);
    for (const e of S.log) {
      sp.yta(17, (x, y, b) => { icon(sp.c, UTFALL[e.res], x, y); skriv(sp.c, kort(sagotitel(e), b - 62), x + 19, y + 4); skriv(sp.c, `+${tal(e.gold)}`, x + b, y + 4, { hoger: true, farg: PAL.gul3 }); });
      const rader = bryt(saga(e), sp.b - 6).length * RAD; sp.yta(rader + 4, (x, y, b) => stycke(sp.c, saga(e), x + 4, y, b - 6, { farg: PAL.ink2 })).streck();
    }
  },
});

blad('beast', {
  titel: () => L(beast().n),
  rita(sp) {
    const o = beast(), m = MON[o.type], c = sp.c, pris = ITEM[o.item];
    sp.luft(3).yta(66, (x, y, b) => {
      kloss(c, x, y, b, 62, PAL.kontur, 2); inom(c, x + 2, y + 2, b - 4, 58, () => { drawLand(c, x + 2, y - 52, b - 4, o.r, 40, G.t); skugga(c, x + b / 2, y + 53, Math.max(6, m.w / 2), 2); if (!o.done) bild(c, monSpr(o.type, o.r, Math.floor(G.t * 2) % 2), x + b / 2 - m.w / 2, y + 53 - m.h); });
      if (o.done) { skiva(c, Math.round(x + b / 2), y + 32, 15, [PAL.gul3, PAL.vit, PAL.gul0, PAL.gul1]); icon(c, 'medal', x + b / 2 - 8, y + 24); }
    });
    sp.yta(25, (x, y, b) => { ror(c, x, y, b, 9, 1 - o.dmg / o.hp, 'liv'); skriv(c, L(['Life {0}/{1}', 'Liv {0}/{1}'], o.hp - o.dmg, o.hp), x + b / 2, y + 12, { mitt: true }); });
    sp.stycke(o.done ? L(['Beaten! A new beast comes on Monday.', 'Besegrad! Ett nytt odjur kommer på måndag.']) : L(['Every party that comes home takes a bite of its life. Quests that go well, and hard quests, take more.', 'Varje grupp som kommer hem tar en bit av dess liv. Uppdrag som går bra, och svåra uppdrag, tar mer.']));
    sp.punkt('rep', L(['+15 reputation', '+15 rykte'])).punkt('charm', `${L(pris.n)} +${pris.p}`, PAL.kri3);
    if (!o.done) sp.text(L(['{0} days left this week', '{0} dagar kvar av veckan'], weekDaysLeft()), { mitt: true, farg: PAL.tra3 });
    sp.fot(['OK', () => G.close(), { ton: 'glod' }]);
  },
});

const KARTKOP = { 3: 'askkarta', [FROST]: 'frostkarta' };
blad('region', {
  titel: (d) => omrade(d.r),
  rita(sp, d) {
    const { r } = d, c = sp.c, oppen = regionOpen(r), kl = CLS_ORDER.find((k) => CLASSES[k].reg === r), klara = S.log.filter((e) => e.r === r && e.res !== 'fail').length;
    sp.luft(3).yta(78, (x, y, b) => {                  // en vy över landskapet, med den nya klassen om det finns en
      kloss(c, x, y, b, 74, PAL.kontur, 2); inom(c, x + 2, y + 2, b - 4, 70, () => { drawLand(c, x + 2, y - 60, b - 4, r, 60, G.t); if (!oppen) ruta(c, x, y, b, 74, 'rgba(40,40,60,0.45)'); if (kl) { skugga(c, x + b / 2, y + 63, 7, 1); bild(c, hero({ cls: kl, skin: 2, hair: 3 }, 0), x + b / 2 - 9, y + 34); } });
      if (!oppen) icon(c, 'lock', x + b - 20, y + 4);
    });
    if (kl) sp.text(L(['New class: {0}', 'Ny klass: {0}'], klass(kl)), { mitt: true, farg: PAL.kri3 });
    sp.stycke(oppen ? L(['Open. {0} quests done here. New notes from {1} appear on the quest board.', 'Öppet. {0} uppdrag klara här. Nya lappar från {1} kommer upp på tavlan.'], klara, omrade(r)) : L(['Opens when the guild has {0} reputation (now {1}).', 'Öppnas när gillet har {0} i rykte (nu {1}).'], REGIONS[r].rep, S.rep), { mitt: true, farg: PAL.ink });
    const kop = !oppen && KARTKOP[r];
    if (kop && hasProduct(kop)) sp.fot(kopfot(kop, { visat: true, ikon: r === FROST ? 'snow' : 'map' })); else sp.fot(['OK', () => G.close()]);
  },
});

blad('reward', {
  titel: (d) => d.title,
  rita(sp, d) {
    const c = sp.c, t = G.t;
    sp.luft(2).yta(52, (x, y, b) => {
      const mx = Math.round(x + b / 2), my = y + 25;
      for (let i = 0; i < 12; i++) { const v = i * Math.PI / 6 + t * 0.4; for (let s = 20; s < (i % 2 ? 26 : 31); s += 3) ruta(c, mx + Math.cos(v) * s, my + Math.sin(v) * s * 0.8, 2, 2, i % 2 ? PAL.gul1 : PAL.glod0); }
      skiva(c, mx, my, 17, [PAL.gul3, PAL.vit, PAL.gul0, PAL.gul1]); icon(c, d.icon || 'star', mx - 8, my - 8 + Math.round(Math.sin(t * 4)));
    });
    sp.stycke(d.body, { mitt: true, farg: PAL.ink }).fot([L(['Hooray!', 'Hurra!']), () => G.close(), { ton: 'glod' }]);
  },
});
