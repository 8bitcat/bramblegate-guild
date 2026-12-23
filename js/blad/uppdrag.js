// Lappen: vad jobbet är, vilka som sitter vid bordet, chansen och hjältarna att välja bland.
import { L } from '../i18n.js';
import { PAL, ruta, bild, blek } from '../yta.js';
import { ror, uddar, timglas, skiva, kloss, papper } from '../mobler.js';
import { skriv, kort, textW } from '../font.js';
import { hero, mini } from '../figurer.js';
import { icon, CLS_ICON } from '../ikoner.js';
import { CLASSES, CLIENTS } from '../data.js';
import { S, now, heroById, heroState, power, chance, needPower, partyPower, travelMin, freeTables, partiesOut, goldKey, owns, guestUsed, backIn } from '../state.js';
import { hasProduct } from '../shop.js';
import { uppdrag, omrade, klass, restid, tal, snart } from '../ord.js';
import { basta, skicka, lucka, klasser, passar, antal, PLATSER } from '../grupp.js';
import { utlanade } from '../rum/vanner.js';
import { G, say1 } from '../gillet.js';
import { yta } from '../tryck.js';
import { play } from '../sound.js';
import { blad } from '../blad.js';

const fullt = () => say1(L(['A party has three heroes at most.', 'En grupp har högst tre hjältar.']), 'fel');
export const chansfarg = (ch) => (ch >= 0.75 ? 'kraft' : ch >= 0.45 ? 'guld' : 'liv');

// tre stolar runt bordet
function bordet(sp, d) {
  sp.yta(60, (x, y, b) => {
    const c = sp.c, steg = b / PLATSER;
    ruta(c, x, y + 26, b, 3, PAL.tra1); ruta(c, x, y + 26, b, 1, PAL.tra0); ruta(c, x, y + 29, b, 5, PAL.tra2); ruta(c, x, y + 34, b, 1, PAL.tra4);
    for (let i = 0; i < PLATSER; i++) {
      const mx = Math.round(x + steg * (i + 0.5)), h = heroById(d.ids[i]), gast = !h && i === d.ids.length ? d.guest : null, nagon = h || gast;
      skiva(c, mx, y + 20, 18, nagon ? [PAL.kri3, PAL.vit, PAL.kri0, PAL.kri1] : [PAL.pap4, PAL.pap1, PAL.pap2, PAL.pap3]);
      if (h) bild(c, hero(h, 0), mx - 9, y + 5); else if (gast) bild(c, mini(gast.klass, 0), mx - 4, y + 15); else skriv(c, '+', mx, y + 12, { mitt: true, skala: 2, farg: PAL.pap4 });
      if (!nagon) continue;
      const namn = kort(h ? h.name : gast.namn, steg - 4);
      skriv(c, namn, mx, y + 39, { mitt: true }); skriv(c, h ? `${power(h)}` : L(['Guest', 'Gäst']), mx, y + 49, { mitt: true, farg: h ? PAL.ink2 : PAL.kri3 });
      icon(c, 'close', mx + 9, y - 1);
      yta(mx - steg / 2, y, steg, 58, () => { if (h) d.ids.splice(i, 1); else d.guest = null; });
    }
  });
}
// en hjälte (eller en väns utlånade) i raden att välja ur
function kandidat(sp, d, k, x, y, b, h) {
  const c = sp.c;
  if (k.lanad) {
    papper(c, x, y, b, h, 'guld'); bild(c, mini(k.lanad.klass, 0), x + 5, y + 6); skriv(c, k.lanad.niva, x + b - 4, y + 3, { hoger: true });
    skriv(c, kort(k.lanad.namn, b - 6), x + 3, y + h - 22); skriv(c, kort(k.namn || '', b - 6), x + 3, y + h - 12, { farg: PAL.kri3 });
    return void yta(x, y, b, h, () => { if (d.ids.length >= PLATSER) return fullt(); d.guest = { kod: k.kod, namn: k.lanad.namn, klass: k.lanad.klass, niva: k.lanad.niva, van: k.namn }; play('equip', 0.5); });
  }
  const lage = heroState(k), hemma = lage === 'home', bra = passar(k, d.q);
  papper(c, x, y, b, h, hemma ? (bra ? 'tyg' : 'papper') : 'dov');
  blek(c, hemma ? 1 : 0.45, () => bild(c, hero(k, 0, !hemma), x + 3, y + 1));
  skriv(c, power(k), x + b - 4, y + 3, { hoger: true, farg: hemma ? PAL.ink : PAL.ink2 }); if (bra) icon(c, 'star', x + b - 18, y + 13);
  skriv(c, kort(k.name, b - 6), x + 3, y + h - 12, { farg: hemma ? PAL.ink : PAL.ink2 });
  if (!hemma) { const s = snart(backIn(k)), tb = textW(s) + 14; kloss(c, x + b - tb - 2, y + 15, tb, 12, PAL.tra4); if (lage === 'hurt') skriv(c, '♥', x + b - tb + 1, y + 17, { farg: PAL.rod0 }); else timglas(c, x + b - tb, y + 16); skriv(c, s, x + b - 4, y + 16, { hoger: true, farg: PAL.vit }); }
  yta(x, y, b, h, () => {
    if (lage === 'out') say1(L(['{0} is out on a quest, home in {1}.', '{0} är ute på uppdrag, hemma om {1}.'], k.name, snart(backIn(k))), 'fel');
    else if (lage === 'hurt') G.over('hero', { id: k.id });
    else if (antal(d) >= PLATSER) fullt();
    else { d.ids.push(k.id); play('equip', 0.5); }
  });
}

blad('quest', {
  titel: (d) => uppdrag(d.q),
  rita(sp, d) {
    const { q } = d, c = sp.c, har = klasser(d), nagon = antal(d) > 0;
    sp.stycke(q.exp ? L(['Overnight · bigger loot and gear for sure', 'Över natten · större byte och utrustning säkert']) : L(['Pinned by {0} · {1}', 'Uppsatt av {0} · {1}'], L(CLIENTS[q.client] || CLIENTS.farmer), omrade(q.r)), { farg: q.exp ? PAL.kri3 : PAL.tra3 });
    sp.yta(30, (x, y, b) => {                                         // vad det kostar och vad det ger
      const f = b / 4; kloss(c, x, y, b, 27, PAL.pap3); ruta(c, x + 1, y + 1, b - 2, 25, PAL.pap1);
      for (let i = 1; i < 4; i++) ruta(c, x + f * i, y + 3, 1, 21, PAL.pap3);
      uddar(c, x + f / 2 - 15, y + 4, q.d); timglas(c, x + f * 1.5 - 3, y + 3); icon(c, 'coin', x + f * 2.5 - 8, y); icon(c, 'rep', x + f * 3.5 - 8, y);
      [L(['Risk', 'Risk']), restid(travelMin(q)), tal(q.gold * (goldKey() ? 2 : 1)), `+${q.rep}`].forEach((s, i) => skriv(c, s, x + f * (i + 0.5), y + 14, { mitt: true }));
    });
    if (!q.need.length) sp.text(L(['Any heroes will do.', 'Vilka hjältar som helst.']), { farg: PAL.ink2 });
    else sp.yta(16, (x, y, b) => { let kx = x + skrivEtt(c, L(['Needs:', 'Behöver:']), x, y + 3) + 4; const plats = (x + b - kx) / q.need.length; for (const k of q.need) { icon(c, CLS_ICON[k], kx, y - 1); kx += 18 + skrivEtt(c, kort((har.includes(k) ? '✓' : '') + klass(k), plats - 20), kx + 17, y + 3, har.includes(k) ? PAL.gras4 : PAL.rod2) + 4; } });
    sp.luft(5); bordet(sp, d);

    const ch = chance(q, d.ids, d.guest), l = lucka(d);
    sp.yta(30, (x, y, b) => {
      const s = nagon ? `${Math.round(ch * 100)}%` : '–', sb = Math.max(46, textW(s, 2) + 6);
      skriv(c, s, x, y + 2, { skala: 2, farg: !nagon ? PAL.pap4 : ch >= 0.75 ? PAL.gras4 : ch >= 0.45 ? PAL.gul3 : PAL.rod2 });
      skriv(c, L(['Chance', 'Chans']), x + sb, y); ror(c, x + sb, y + 12, b - sb, 9, ch, chansfarg(ch));
      skriv(c, `${nagon ? partyPower(q, d.ids, d.guest) : 0}/${needPower(q)}`, x + b, y, { hoger: true, farg: PAL.ink2 });
    });
    if (nagon && ch < 0.4 && l) sp.stycke(l.hjalte ? L(['Missing a {0}: {1} is back in {2}', 'Saknar {0}: {1} är tillbaka om {2}'], klass(l.klass), l.hjalte.name, snart(backIn(l.hjalte))) : L(['Missing a {0}', 'Saknar {0}'], klass(l.klass)), { farg: PAL.rod2 });
    const vanner = d.guest ? [] : utlanade().filter((f) => CLASSES[f.lanad.klass] && !guestUsed(f.kod));
    sp.fack([...S.heroes.filter((h) => !d.ids.includes(h.id)), ...vanner], 4, 47, (k, x, y, b, h) => kandidat(sp, d, k, x, y, b, h));

    const upptaget = freeTables() <= 0, nasta = upptaget && Math.min(...partiesOut().map((p) => p.t1));
    if (upptaget && nasta < Infinity) sp.stycke(L(['A table is free in {0}', 'Ett bord blir ledigt om {0}'], snart(nasta - now())), { mitt: true });
    const mer = upptaget && !owns('bord3') && hasProduct('bord3');
    sp.fot([L(['Best party', 'Bästa gruppen']), () => basta(d), { namn: 'best' }],
      mer ? [L(['Third Table', 'Tredje bordet']), () => G.over('busy'), { ton: 'guld', namn: 'send' }]
        : [upptaget ? L(['Tables full', 'Borden fulla']) : L(['Send out', 'Skicka ut']), () => skicka(d), { ton: 'glod', namn: 'send', stangd: upptaget || !nagon, vidStangd: () => (upptaget ? G.over('busy') : say1(L(['Pick at least one hero.', 'Välj minst en hjälte.']), 'fel')) }]);
  },
});
function skrivEtt(c, s, x, y, farg = PAL.ink) { skriv(c, s, x, y, { farg }); return textW(s); }
