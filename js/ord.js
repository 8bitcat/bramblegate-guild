// Hur saker heter och skrivs: tider, tal, uppdrag, klasser, områden och köp.
import { L, LANG } from './i18n.js';
import { CLASSES, REGIONS, QUESTS, CHAINS, TRAITS, FEST_NOTE, STORIES } from './data.js';
import { festNow, nextFest, festDates } from './state.js';

const tva = (n) => String(n).padStart(2, '0');
// 4:05 eller 1:04:05, för det som räknar ner
export function klockslag(ms) { const s = Math.max(0, Math.ceil(ms / 1000)), delar = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]; if (!delar[0]) delar.shift(); return delar.map((d, i) => (i ? tva(d) : d)).join(':'); }
// 42m eller 1h12, för trånga ställen
const timme = () => L(['h', 'h']), minut = () => L(['m', 'm']);
export function snart(ms) { const m = Math.max(1, Math.ceil(ms / 6e4)); return m < 60 ? m + minut() : Math.floor(m / 60) + timme() + tva(m % 60); }
// «24 min», «6h 24m», hur lång en resa är
export function restid(min) { const t = Math.floor(min / 60), m = Math.round(min % 60); return t ? [t + timme(), m && m + minut()].filter(Boolean).join(' ') : `${m} ${L(['min', 'min'])}`; }
export const tal = (n) => { const s = String(Math.round(n)); return s.length < 5 ? s : s.replace(/(?!^)(?=(...)+$)/g, ' '); };
export function datum(dag) { try { return new Intl.DateTimeFormat(LANG === 'nb' ? 'no' : LANG, { day: 'numeric', month: 'short' }).format(new Date(`${dag}T12:00:00`)).replace(/\.$/, ''); } catch { return dag; } }

export const klass = (id) => L(CLASSES[id].name);
export const omrade = (r) => L(REGIONS[r].name);
export const egenskap = (h) => L(TRAITS[h.trait]?.n || '');
export const niva = (n) => L(['Lv {0}', 'Nv {0}'], n);
export function uppdrag(q) {
  if (q.chain) return L(CHAINS[q.chain.c].parts[q.chain.p]);
  const namn = L(QUESTS[q.qi][0]);
  return q.exp ? L(['Expedition: {0}', 'Expedition: {0}'], namn) : q.fest ? L(festNow()?.note || FEST_NOTE, namn) : namn;
}
// berättelsen om en hemkomst, med hjältarnas namn insatta
export const saga = (e) => ['a', 'b', 'c'].reduce((s, b, i) => s.replace(`{${b}}`, e.names[i]), L(STORIES[e.res][e.si]));
export const sagotitel = (e) => uppdrag({ qi: e.qi, chain: e.chain });

// köpen: [namn, vad man får]
const KOP = {
  guldnyckel: [['Guild Golden Key', 'Gillets guldnyckel'], ['Every region and class, double gold forever and a golden shield over the door.', 'Alla områden och klasser, dubbelt guld för alltid och en guldsköld över dörren.']],
  bord3: [['Third Table', 'Tredje bordet'], ['One more party can be out at the same time, forever.', 'En grupp till kan vara ute samtidigt, för alltid.']],
  askkarta: [['Ashpeaks Map', 'Askbergens karta'], ['Opens Ashpeaks now, and an Ember Smith joins the guild.', 'Öppnar Askbergen direkt, och en glödsmed går med i gillet.']],
  startgille: [['Starter Guild', 'Startgille'], ['An archer, one more party slot forever and 500 gold.', 'En bågskytt, en gruppplats till för alltid och 500 guld.']],
  hastar: [['Swift Horses', 'Snabba hästar'], ['Every party that is out comes home right now.', 'Alla grupper som är ute kommer hem direkt.']],
  frostkarta: [['Frostfell Expedition', 'Frostfjällsexpeditionen'], ['Opens Frostfell, the new world, right now, and a Rune Skald joins the guild.', 'Öppnar Frostfjällen, den nya världen, direkt, och en runskald går med i gillet.']],
  lyktpaket: [['Lantern Pack', 'Lyktpaketet'], ['The Starry Night banner, a Snow Owl by the fire and 300 gold.', 'Fanan Stjärnnatten, en snöuggla vid brasan och 300 guld.']],
  hjalte3: [['Rare Hero', 'Sällsynt hjälte'], ['Aurelia joins the guild: three stars and the Chosen trait, +4 strength on every quest.', 'Aurelia går med i gillet: tre stjärnor och egenskapen Utvald, +4 styrka på alla uppdrag.']],
  festpass: [['Festival Pass', 'Festpasset'], ['A second prize on every step of this festival: more gold, horses and gear.', 'En extra belöning på varje steg under den här festen: mer guld, hästar och utrustning.']],
  varpaket: [['Spring Pack', 'Vårpaketet'], ['The Spring Sun banner, a Spring Hare by the fire and 300 gold.', 'Fanan Vårsolen, en vårhare vid brasan och 300 guld.']],
};
export const kopnamn = (k) => L(KOP[k][0]);
export function kopText(k) {
  const nasta = k === 'festpass' && !festNow() && nextFest();
  return nasta ? L(['For the next festival, {0} from {1}: a second prize on every step.', 'Till nästa fest, {0} från {1}: en extra belöning på varje steg.'], L(nasta.name), datum(festDates(nasta.id).start)) : L(KOP[k][1]);
}
