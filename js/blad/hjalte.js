// Bladen om hjältarna: en hjälte, kistan med utrustning, smedjan, de som knackar på dörren och utlåningen.
import { L } from '../i18n.js';
import { PAL, ruta, bild, blek, skugga } from '../yta.js';
import { papper, ror, stjarnor, prick, kloss } from '../mobler.js';
import { skriv, kort, textW, bryt, RAD } from '../font.js';
import { hero } from '../figurer.js';
import { icon, SLOT_ICON } from '../ikoner.js';
import { CLASSES, TRAITS, SLOTS, ITEM } from '../data.js';
import {
  S, now, persist, heroById, heroState, power, xpNeed, equip, unequip, equipBest, bestFor, canImprove, heal, healCost, trainCost, train, mustQuest, lessonWait, dismiss, partyOfHero,
  sellItem, sellPrice, forgeGroups, forgeResult, forge, recruits, recruitCost, maxHeroes, hire,
} from '../state.js';
import { klass, niva, egenskap, omrade, uppdrag, klockslag, snart, tal } from '../ord.js';
import { G, say1 } from '../gillet.js';
import { yta } from '../tryck.js';
import { knapp } from '../knappar.js';
import { play } from '../sound.js';
import { steg, vidSteg, guidar } from '../guide.js';
import { blad } from '../blad.js';

const PLATS = ['w', 'a', 't'];
const fattig = () => (window.balans8?.valutaSlut(), say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'fel'));
const duger = { beast: ['beasts', 'odjur'], ghost: ['ghosts', 'spöken'], sneak: ['locks and sneaking', 'lås och smygande'], hunt: ['hunting', 'jakt'], sea: ['the sea', 'havet'], fire: ['fire', 'eld'], escort: ['escorts', 'eskort'], fetch: ['finding things', 'att hitta saker'] };

// gör något med hjältens utrustning; blir hen starkare stiger en siffra över huvudet
let lyft = null;
function starkare(h, gor) { const fore = power(h), svar = gor(), plus = power(h) - fore; if (plus > 0) lyft = { id: h.id, plus, t: G.t }; return svar; }
function malaLyft(c, h, mx, y) {
  const t = lyft?.id === h.id ? G.t - lyft.t : 9; if (t > 1.4) return;
  if (t < 0.8) for (let i = 0; i < 6; i++) { const v = i * 1.05 + t * 5, r = 6 + t * 18; ruta(c, mx + Math.cos(v) * r, y + 14 + Math.sin(v) * r * 0.7, 2, 2, i % 2 ? PAL.gul0 : PAL.vit); }
  skriv(c, L(['+{0} Strength', '+{0} styrka'], lyft.plus), mx, y - 2 - t * 12, { mitt: true, farg: PAL.gras4, kant: PAL.pap0 });
}

function platsen(sp, d, h, s, x, y, b, H) {           // en av hjältens tre platser
  const c = sp.c, it = ITEM[h.gear[s]], val = S.inv.some((id) => ITEM[id].s === s), nagot = val || it;
  papper(c, x, y, b, H, it ? 'papper' : 'dov'); skriv(c, kort(L(SLOTS[s]), b - 6), x + b / 2, y + 3, { mitt: true, farg: PAL.ink2 });
  blek(c, it ? 1 : 0.3, () => icon(c, SLOT_ICON[s], x + b / 2 - (it ? 15 : 8), y + 15)); if (it) skriv(c, `+${it.p}`, x + b / 2 + 3, y + 19, { farg: PAL.kri3 });
  if (it) bryt(L(it.n), b - 5).slice(0, 2).forEach((r, i) => skriv(c, kort(r, b - 5), x + b / 2, y + 33 + i * 11, { mitt: true }));
  knapp(c, x + 3, y + H - 26, b - 6, 22, val ? L(['Pick', 'Välj']) : it ? L(['Off', 'Av']) : '–', () => { if (val) G.over('items', { id: d.id, s }); else { unequip(h, s); play('equip'); } }, { ton: val ? 'guld' : 'papper', stangd: !nagot, prick: !!bestFor(h, s), namn: 'slot_' + s });
}
blad('hero', {
  titel: (d) => heroById(d.id)?.name || '',
  rita(sp, d) {
    const h = heroById(d.id), c = sp.c; if (!h) return void G.close();
    if (!sp.torr && h.lvl > (h.seenLvl || 1)) { h.seenLvl = h.lvl; persist(); }
    sp.luft(4).yta(54, (x, y, b) => {
      kloss(c, x, y, 44, 50, PAL.tra4); ruta(c, x + 1, y + 1, 42, 48, PAL.kri1); ruta(c, x + 1, y + 1, 42, 14, PAL.kri0); ruta(c, x + 1, y + 38, 42, 11, PAL.tra2); ruta(c, x + 1, y + 38, 42, 1, PAL.tra0);
      skugga(c, x + 22, y + 42, 8, 1); bild(c, hero(h, 0, G.t % 3.8 < 0.15), x + 13, y + 14); malaLyft(c, h, x + 22, y + 6);
      const tx = x + 51, tb = b - 51, kl = kort(klass(h.cls), tb - 26);
      skriv(c, kl, tx, y, { farg: PAL.tra3 }); stjarnor(c, tx + textW(kl) + 4, y + 1, h.stars || 1);
      skriv(c, L(['Level {0}', 'Nivå {0}'], h.lvl), tx, y + 12); skriv(c, `${h.xp}/${xpNeed(h.lvl)}`, x + b, y + 12, { hoger: true, farg: PAL.ink2 }); ror(c, tx, y + 24, tb, 7, h.xp / xpNeed(h.lvl), 'guld');
      icon(c, 'sword', tx - 2, y + 33); skriv(c, L(['Strength {0}', 'Styrka {0}'], power(h)), tx + 17, y + 37);
    });
    sp.stycke(L(CLASSES[h.cls].trait)).stycke(L(['Good at: {0}', 'Bra på: {0}'], CLASSES[h.cls].kinds.map((k) => L(duger[k])).join(', ')), { farg: PAL.kri3 });
    if (TRAITS[h.trait]) sp.stycke(`${egenskap(h)}: ${L(TRAITS[h.trait].d)}`, { farg: PAL.lila2 });
    sp.fack(PLATS, 3, 84, (s, x, y, b, H) => platsen(sp, d, h, s, x, y, b, H));
    const tomma = PLATS.filter((s) => !h.gear[s]).length, lage = heroState(h);
    if (canImprove(h)) sp.knapp(L(['Equip best', 'Utrusta bäst']), () => { if (!starkare(h, () => equipBest(h))) return; play('equip'); G.st8('utrusta_bast'); say1(L(['{0} is stronger now: {1}', '{0} är starkare nu: {1}'], h.name, power(h))); }, { ton: 'glod', ikon: 'sword' });
    else if (tomma) sp.stycke(L(['{0} empty: quests bring gear', '{0} tomma: uppdrag ger utrustning'], tomma), { mitt: true });
    if (lage === 'hurt') sp.yta(27, (x, y, b) => {
      const dryck = S.potions > 0; skriv(c, kort(L(['Resting: {0}', 'Vilar: {0}'], klockslag(h.hurt - now())), b / 2 - 4), x, y + 6, { farg: PAL.rod2 });
      knapp(c, x + b / 2, y, b / 2, 22, dryck ? L(['Potion ({0})', 'Dryck ({0})'], S.potions) : tal(healCost(h)), () => { if (!heal(h)) return fattig(); play('heal'); say1(L(['{0} feels much better!', '{0} mår mycket bättre!'], h.name)); }, { ton: 'tyg', ikon: dryck ? 'potion' : 'coin' });
    });
    else if (lage === 'out') { const p = partyOfHero(h); sp.stycke(p ? L(['On a quest: {0} · home in {1}', 'På uppdrag: {0} · hemma om {1}'], uppdrag(p.q), snart(p.t1 - now())) : L(['On a quest right now.', 'På uppdrag just nu.']), { farg: PAL.kri3 }); }
    const lar = guidar() ? null : trainCost(h);
    if (lar != null && mustQuest(h)) sp.stycke(L(['Next level: after a quest, or in {0}', 'Nästa nivå: efter ett uppdrag, eller om {0}'], snart(lessonWait(h))), { mitt: true, farg: PAL.kri3 });
    else if (lar != null) sp.knapp(`${L(['Level {0}', 'Nivå {0}'], h.lvl + 1)} · ${tal(lar)}`, () => { if (!starkare(h, () => train(h))) return fattig(); play('levelup'); G.st8('trana'); say1(L(['{0} is stronger now: {1}', '{0} är starkare nu: {1}'], h.name, power(h))); }, { ton: 'guld', ikon: 'coin', stangd: S.gold < lar, vidStangd: fattig });
    const lanad = S.lend === h.id, far = S.heroes.length > 3 && lage !== 'out';
    sp.fot([lanad ? L(['Lent to friends', 'Utlånad till vänner']) : L(['Lend to friends', 'Låna ut till vänner']), () => G.setLend(lanad ? 0 : h.id), { ton: lanad ? 'tyg' : 'papper', vikt: 2.1 }],
      [d.sure ? L(['Sure?', 'Säker?']) : L(['Retire', 'Avsked']), () => { if (!d.sure) { d.sure = true; return; } if (dismiss(h)) { G.close(); say1(L(['{0} retired to a cosy cottage.', '{0} flyttade till en mysig stuga.'], h.name)); } }, { ton: d.sure ? 'lack' : 'tra', stangd: !far, vidStangd: () => say1(L(['The guild needs at least three heroes.', 'Gillet behöver minst tre hjältar.']), 'fel') }]);
  },
});

// ---------- kistan: välj till en plats, eller sälj ----------
blad('items', {
  titel: (d) => L(SLOTS[d.s]),
  rita(sp, d) {
    const h = heroById(d.id), c = sp.c; if (!h) return void G.close();
    const pa = ITEM[h.gear[d.s]], antal = new Map(); for (const id of S.inv) if (ITEM[id].s === d.s) antal.set(id, (antal.get(id) || 0) + 1);
    sp.stycke(pa ? L(['Now: {0} +{1}', 'Nu: {0} +{1}'], L(pa.n), pa.p) : L(['Nothing equipped', 'Inget på']));
    [...antal].sort(([p], [q]) => ITEM[q].p - ITEM[p].p).forEach(([id, n], i) => sp.yta(51, (x, y, b) => {
      const it = ITEM[id], battre = it.p - (pa?.p || 0), sb = Math.floor(b * 0.36);
      papper(c, x, y, b, 47); icon(c, SLOT_ICON[d.s], x + 4, y + 3); skriv(c, kort(L(it.n) + (n > 1 ? ` ×${n}` : ''), b - 66), x + 23, y + 7);
      skriv(c, `+${it.p}`, x + b - 6, y + 7, { hoger: true, farg: battre > 0 ? PAL.gras4 : PAL.ink2 }); if (battre > 0) icon(c, 'up', x + b - 38, y + 2);
      knapp(c, x + 4, y + 21, b - sb - 12, 22, L(['Equip', 'Ta på']), () => {
        const guidad = vidSteg(7); starkare(h, () => equip(h, id)); play('equip'); G.st8('utrustning'); G.close();
        if (guidad) { if (G.modal === 'hero') G.close(); steg(8); }
      }, { ton: 'glod', namn: i ? undefined : 'equip0' });
      knapp(c, x + b - sb - 4, y + 21, sb, 22, tal(sellPrice(id)), () => { sellItem(id); play('coins'); }, { ikon: 'coin' });
    }));
    if (forgeGroups().some((g) => g.s === d.s && g.ids.length > 2 && forgeResult(g))) sp.fot([L(['Forge', 'Smedjan']), () => G.over('forge'), { ton: 'guld', ikon: 'hammer', prick: true }]);
  },
});

// ---------- smedjan ----------
blad('forge', {
  titel: () => L(['The Forge', 'Smedjan']),
  rita(sp) {
    const c = sp.c, hogar = forgeGroups();
    sp.stycke(L(['Three items of the same kind and region become one from the next region.', 'Tre föremål av samma sort och område blir ett från nästa område.']));
    if (!hogar.length) sp.luft(8).stycke(L(['The chest is empty. Quests and the market bring gear.', 'Kistan är tom. Uppdrag och marknaden ger utrustning.']), { mitt: true, farg: PAL.tra3 }).luft(8);
    for (const g of hogar) sp.yta(57, (x, y, b) => {
      const blir = ITEM[forgeResult(g)], n = Math.min(3, g.ids.length), gar = n > 2 && blir, mx = x + 88;
      papper(c, x, y, b, 53, gar ? 'guld' : 'papper'); skriv(c, kort(L(['{0} from {1}', '{0} från {1}'], L(SLOTS[g.s]), omrade(g.t)), b - 12), x + 6, y + 4);
      for (let i = 0; i < 3; i++) { const rx = x + 5 + i * 21; kloss(c, rx, y + 17, 20, 20, PAL.tra3); ruta(c, rx + 1, y + 18, 18, 18, PAL.pap2); blek(c, i < n ? 1 : 0.18, () => icon(c, SLOT_ICON[g.s], rx + 2, y + 19)); }
      skriv(c, '→', x + 71, y + 23, { farg: PAL.tra3 });
      if (!blir) return skriv(c, kort(L(['Already the best', 'Redan bäst']), b - 94), mx, y + 23, { farg: PAL.gras4 });
      icon(c, SLOT_ICON[g.s], mx - 3, y + 18); skriv(c, `+${blir.p}`, mx + 14, y + 23, { farg: PAL.gras4 }); skriv(c, kort(L(blir.n), b - 12), x + 6, y + 39, { farg: PAL.ink2 });
      knapp(c, x + b - 68, y + 15, 63, 23, L(['Forge', 'Smid']), () => { const ny = ITEM[forge(g)]; if (!ny) return; play('levelup', 0.6); play('equip'); G.st8('smedja'); say1(L(['The Forge made: {0} +{1}', 'Smedjan gjorde: {0} +{1}'], L(ny.n), ny.p)); }, { ton: 'glod', stangd: !gar, vidStangd: () => say1(L(['Three alike are needed.', 'Det behövs tre lika.']), 'fel') });
    });
  },
});

// ---------- de som knackar på dörren ----------
blad('recruit', {
  titel: () => L(['Recruit', 'Värva']),
  rita(sp) {
    const c = sp.c, fullt = S.heroes.length >= maxHeroes(), pris = recruitCost(), sokande = recruits();
    const nej = () => (fullt ? say1(L(['No free bunk.', 'Ingen ledig säng.']), 'fel') : fattig());
    sp.stycke(fullt ? L(['The bunks are full. Build Bunk Beds in the guild hall (hammer) for more heroes.', 'Sängarna är fulla. Bygg våningssängar i gillesalen (hammaren) för fler hjältar.']) : L(['Two hopefuls knock on the door each day.', 'Två hoppfulla knackar på dörren varje dag.']));
    if (!sokande.length) sp.luft(10).stycke(L(['Come back tomorrow for new faces.', 'Kom tillbaka i morgon för nya ansikten.']), { mitt: true, farg: PAL.tra3 }).luft(10);
    sokande.forEach((h, i) => {
      const t = TRAITS[h.trait], om = t ? `${L(t.n)}: ${L(t.d)}` : L(CLASSES[h.cls].trait), rader = bryt(om, sp.b - 46), H = Math.max(56, 30 + rader.length * RAD) + 28;
      sp.yta(H + 4, (x, y, b) => {
        papper(c, x, y, b, H); kloss(c, x + 5, y + 5, 30, 46, PAL.tra4); ruta(c, x + 6, y + 6, 28, 44, '#5a90dc'); ruta(c, x + 6, y + 26, 28, 18, PAL.gras2); ruta(c, x + 6, y + 44, 28, 6, '#d0a064'); skugga(c, x + 20, y + 45, 7, 1); bild(c, hero(h, 0), x + 11, y + 17);
        skriv(c, kort(h.name, b - 70), x + 41, y + 5); stjarnor(c, x + b - 5 - (h.stars || 1) * 8, y + 6, h.stars || 1); skriv(c, kort(`${klass(h.cls)} · ${niva(h.lvl)}`, b - 46), x + 41, y + 16, { farg: PAL.tra3 });
        rader.forEach((r, k) => skriv(c, r, x + 41, y + 28 + k * RAD, { farg: t ? PAL.lila2 : PAL.ink2 }));
        knapp(c, x + 41, y + H - 27, b - 46, 22, tal(pris), () => { const n = hire(i); if (!n) return nej(); play('door'); G.st8('rekryt'); say1(L(['{0} joined the guild!', '{0} gick med i gillet!'], n.name)); }, { ton: 'glod', ikon: 'coin', stangd: fullt || S.gold < pris, vidStangd: nej });
      });
    });
  },
});

// ---------- låna ut ----------
blad('lend', {
  titel: () => L(['Lend a hero', 'Låna ut en hjälte']),
  rita(sp) {
    const c = sp.c, valj = (id) => { G.setLend(id); G.close(); };
    sp.stycke(L(['Friends can take this hero along on one quest a day. You get part of the gold, and your hero stays here too.', 'Vänner kan ta med hjälten på ett uppdrag om dagen. Du får en del av guldet, och hjälten stannar kvar här också.']));
    sp.fack(S.heroes, 3, 62, (h, x, y, b, H) => { const vald = S.lend === h.id; papper(c, x, y, b, H, vald ? 'tyg' : 'papper'); bild(c, hero(h, 0), x + b / 2 - 9, y + 2); skriv(c, kort(h.name, b - 6), x + b / 2, y + 33, { mitt: true }); skriv(c, niva(h.lvl), x + b / 2, y + 44, { mitt: true, farg: PAL.ink2 }); if (vald) prick(c, x + b - 8, y + 2); yta(x, y, b, H, () => valj(h.id)); });
    sp.fot([L(['Lend nobody', 'Låna inte ut']), () => valj(0)]);
  },
});

