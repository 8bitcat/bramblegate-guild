// Att sätta ihop en grupp och skicka ut den. Bladet med lappen (js/blad/uppdrag.js) och guiden använder det här.
import { L } from './i18n.js';
import { S, heroById, heroState, homeHeroes, power, backIn, send } from './state.js';
import { CLASSES } from './data.js';
import { klass, snart } from './ord.js';
import { G, say1, hander } from './gillet.js';
import { play } from './sound.js';

export const PLATSER = 3;
export const antal = (val) => val.ids.length + (val.guest ? 1 : 0);
export const klasser = (val) => [...val.ids.map((id) => heroById(id)?.cls), val.guest?.klass].filter(Boolean);
export const passar = (h, q) => q.need.includes(h.cls) || CLASSES[h.cls].kinds.includes(q.kind);
// den klass som lappen kräver men som gruppen saknar, och hjälten av den klassen som är tillbaka först
export function lucka(val) {
  const har = klasser(val), saknas = val.q.need.find((k) => !har.includes(k));
  const pavag = saknas && S.heroes.filter((h) => h.cls === saknas && heroState(h) !== 'home').sort((a, b) => backIn(a) - backIn(b))[0];
  return saknas ? { klass: saknas, hjalte: pavag || null } : null;
}
// starkaste gruppen: först de klasser lappen kräver, sedan de som är bra på sådana uppdrag
export function basta(val) {
  const { q } = val, hemma = homeHeroes().sort((a, b) => power(b) - power(a)), vald = [];
  const ta = (h) => { if (h) { vald.push(h.id); hemma.splice(hemma.indexOf(h), 1); } };
  for (const k of q.need) ta(hemma.find((h) => h.cls === k));
  const nytta = (h) => power(h) + (CLASSES[h.cls].kinds.includes(q.kind) ? 4 : 0);
  hemma.sort((a, b) => nytta(b) - nytta(a));
  while (vald.length < PLATSER && hemma.length) ta(hemma[0]);
  val.ids = vald.slice(0, PLATSER - (val.guest ? 1 : 0));
  const l = lucka(val);
  if (!vald.length) say1(L(['Everyone is busy or resting.', 'Alla är upptagna eller vilar.']), 'fel');
  else if (l?.hjalte) say1(L(['No {0} at home: {1} is back in {2}.', 'Ingen {0} hemma: {1} är tillbaka om {2}.'], klass(l.klass), l.hjalte.name, snart(backIn(l.hjalte))), 'fel');
  play('equip', 0.5);
}
export function skicka(val) {
  const forsta = !S.stats.quests && !S.parties.length, p = send(val.q, val.ids, val.guest);
  if (!p) return void say1(L(['That party cannot go right now.', 'Gruppen kan inte ge sig av just nu.']), 'fel');
  G.close(); G.st8(forsta ? 'forsta_utskick' : 'utskick'); hander('skickad', p);
}
// tar en lapp från tavlan
export function lappen(q, ids = []) { play('note_tear', 0.7); G.show('quest', { q, ids, guest: null }); G.st8(S.stats.quests ? 'uppdrag_valt' : 'forsta_uppdrag_valt'); }
