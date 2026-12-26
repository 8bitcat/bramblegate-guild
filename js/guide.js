// Guiden första gången. Nio steg som vart och ett pekar på en riktig knapp: resten av skärmen tonas ner, och guiden går
// vidare först när spelaren trycker på just den. S.seen.guide är steget man står på, 99 = klar eller överhoppad.
//   0 lappen · 1 skicka ut · 2 ögat · 3 kistan · 4 hjältarna · 5 hjälten med nytt byte · 6 välj · 7 ta på · 8 kartan
import { L } from './i18n.js';
import { V, PAL, ruta } from './yta.js';
import { papper } from './mobler.js';
import { skriv, bryt, textW, RAD } from './font.js';
import { S, persist, now, heroById, partiesOut, bestFor, canImprove } from './state.js';
import { klockslag } from './ord.js';
import { yta, endast, rullaTill } from './tryck.js';
import { basta } from './grupp.js';
import { G } from './gillet.js';

const SLUT = 99, nu = () => S.seen.guide | 0;
export const guidar = () => nu() < SLUT;
export const vidSteg = (n) => nu() === n;
// spelaren har gjort det steget väntade på
export function steg(n) {
  if (!guidar() || nu() >= n) return;
  S.seen.guide = n < STEG.length ? n : SLUT; persist();
  if (!guidar()) G.st8('guide_klar');
}
const iRum = (rum) => () => !G.modal && G.screen === rum, iBlad = (namn) => () => G.modal === namn;
const nyPlats = () => { const h = heroById(G.mdata?.id); return 'slot_' + (['w', 'a', 't'].find((s) => h && bestFor(h, s)) || 'w'); };
// [när, vad guiden pekar på, texten]
const STEG = [
  [iRum('guild'), () => ['note0'], ['Tap a note on the quest board to see the job.', 'Tryck på en lapp på tavlan för att se jobbet.']],
  [iBlad('quest'), () => ['send'], ['The best party is picked for you. Tap Send out!', 'Bästa gruppen är vald åt dig. Tryck på Skicka ut!']],
  [iRum('guild'), () => ['eye0', 'chest'], ['They travel in real time. Tap the eye to watch them on the road!', 'De reser i riktig tid. Tryck på ögat och se dem på vägen!']],
  [iRum('guild'), () => ['chest'], ['They are home! Tap the chest by the door.', 'De är hemma! Tryck på kistan vid dörren.']],
  [iRum('guild'), () => ['tab_heroes'], ['Tap HEROES to give them loot and level them up.', 'Tryck på HJÄLTAR för att ge dem byte och höja nivån.']],
  [iRum('heroes'), () => ['hero' + S.heroes.findIndex(canImprove)], ['The chest had gear! Tap this hero.', 'Kistan hade utrustning! Tryck på den här hjälten.']],
  [iBlad('hero'), () => [nyPlats()], ['Tap Pick to see the new gear.', 'Tryck på Välj för att se det nya.']],
  [iBlad('items'), () => ['equip0'], ['Tap Equip: stronger heroes win more quests.', 'Tryck på Ta på: starkare hjältar klarar fler uppdrag.']],
  [iRum('heroes'), () => ['tab_map'], ['Tap MAP: reputation opens new regions.', 'Tryck på KARTA: rykte öppnar nya områden.']],
];

// en gul lapp med text och (om den har en) en rad att trycka på nere till höger → lappens mått
function rad(c, text, mx, y, under, rad2) {
  const rader = bryt(text, Math.min(190, V.cw - 34)), b = Math.max(...rader.map((r) => textW(r)), rad2 ? textW(rad2) + 10 : 0) + 16, h = rader.length * RAD + (rad2 ? 22 : 8);
  const x = Math.round(Math.max(V.cx + 4, Math.min(V.cx + V.cw - b - 4, mx - b / 2))), ty = Math.round(under ? y : y - h);
  G.lapp = { y: ty, h };                              // skyltarna i gillet.js hänger sig under lappen
  papper(c, x, ty, b, h, 'guld'); rader.forEach((r, i) => skriv(c, r, x + 8, ty + 4 + i * RAD, { farg: PAL.ink }));
  if (rad2) { skriv(c, rad2, x + b - 7, ty + h - 15, { hoger: true, farg: PAL.gul3 }); ruta(c, x + b - 7 - textW(rad2), ty + h - 5, textW(rad2), 1, PAL.gul2); }
  return { x, y: ty, b, h };
}
// målet ska synas: ligger det utanför rullgardinen rullas den dit
function letaFram(m) {
  const g = m.gardin; if (!g) return true;
  const topp = g.y + 6, botten = g.y + g.h - 10, fel = m.y < topp ? m.y - topp : m.y + m.h > botten ? m.y + m.h - botten : 0;
  if (Math.abs(fel) < 1) return true;
  rullaTill(g.id, g.lage + (Math.abs(fel) < 3 ? fel : fel * 0.25)); return Math.abs(fel) < m.h;
}
export function malaGuide(c) {
  G.guidar = false; G.lapp = null;
  if (!guidar()) return void hyllanTips(c);
  if (nu() > 4 && nu() < 8 && !G.modal && !S.heroes.some(canImprove)) return void steg(8);       // inget att ta på
  const [har, vart, text] = STEG[nu()]; if (!har()) return;
  G.guidar = true;
  if (vidSteg(1) && !G.mdata.ids.length && !G.mdata.bjuden) { G.mdata.bjuden = true; basta(G.mdata); }
  const m = vart().map((namn) => G.rects[namn]).find(Boolean);
  if (!m) {                                           // gruppen är på väg hem: berätta när, men lås ingenting
    const hem = Math.min(...partiesOut().map((p) => p.t1)); if (vidSteg(3) && hem < Infinity) rad(c, L(['Home in {0}. Then a chest waits by the door.', 'Hemma om {0}. Sedan väntar en kista vid dörren.'], klockslag(hem - now())), V.W / 2, V.top + 36, true);
    return;
  }
  if (!letaFram(m)) { endast(); return; }
  const x = Math.round(m.x) - 3, y = Math.round(m.y) - 3, b = Math.round(m.w) + 6, h = Math.round(m.h) + 6, mx = Math.round(m.x + m.w / 2), under = y + h / 2 < V.H / 2;
  for (const [sx, sy, sb, sh] of [[0, 0, V.W, y], [0, y + h, V.W, V.H - y - h], [0, y, x, h], [x + b, y, V.W - x - b, h]]) ruta(c, sx, sy, sb, sh, 'rgba(26,16,20,0.64)');
  const ljus = Math.floor(G.t * 4) % 2 ? PAL.gul0 : PAL.glod1; for (const [sx, sy, sb, sh] of [[x, y, b, 2], [x, y + h - 2, b, 2], [x, y, 2, h], [x + b - 2, y, 2, h]]) ruta(c, sx, sy, sb, sh, ljus);
  // pilen gungar mellan texten och målet
  const gung = Math.round(Math.sin(G.t * 6) * 2), spets = under ? y + h + 4 + gung : y - 4 - gung, ner = under ? 1 : -1;
  for (let i = 0; i < 6; i++) ruta(c, mx - i, spets + ner * i - (under ? 0 : 1), i * 2 + 1, 1, i === 5 ? PAL.gul2 : PAL.gul1); ruta(c, mx - 1, under ? spets + 6 : spets - 10, 3, 4, PAL.gul1);
  const hoppa = L(['Skip guide', 'Hoppa över']), t = rad(c, L(text), mx, under ? y + h + 18 : y - 18, under, hoppa), bort = { x: t.x + t.b - textW(hoppa) - 20, y: t.y + t.h - 22, b: textW(hoppa) + 22, h: 26 };
  yta(bort.x, bort.y, bort.b, bort.h, () => { S.seen.guide = SLUT; persist(); G.st8('guide_hoppad'); });
  endast({ x, y, b, h }, bort);
}
// en gång efter guiden: vad som står på hyllan
function hyllanTips(c) {
  const m = G.rects.bar; if (S.seen.barTip || G.modal || G.screen !== 'guild' || (S.stats.quests | 0) < 2 || !m) return;
  G.guidar = true;
  const t = rad(c, L(['Daily tasks, curios, looks and goals live down here. Tap one!', 'Här nere finns dagens uppgifter, kuriosa, utseende och mål. Tryck på en!']), V.W / 2, m.y - 6, false, L(['Got it', 'Uppfattat']));
  yta(t.x, t.y, t.b, t.h, () => { S.seen.barTip = 1; persist(); });
}
