// Flödet: vad som händer efter varandra. Lapp → grupp → resan → kistan → berättelsen, och sedan i tur och ordning det
// som gillet har att fira eller fråga om, aldrig mitt i ett val. Musiken och miljöljudet följer rummet.
import { L } from './i18n.js';
import {
  S, persist, markDay, bumpStreak, owns, today, collect, partiesHome, partiesOut, useHorse, heroById, topRegion, nick, now, pending, openedBy, homeHeroes,
} from './state.js';
import { CLASSES, BARKS, ACHS, DAILY, FROST, QUESTS, REGIONS } from './data.js';
import { checkAch } from './mal.js';
import { gcCheck } from './gamecenter.js';
import { klass, omrade, kopnamn } from './ord.js';
import { G, say1, nar } from './gillet.js';
import { steg } from './guide.js';
import { play, music, miljo } from './sound.js';
import { canAsk } from './notify.js';
import { happyMoment } from './rate.js';
import { shareGame, loadMore } from './flerspel.js';
import { vanner } from './vanner.js';

const spara = (falt) => { if (S.seen[falt]) return false; S.seen[falt] = 1; persist(); return true; };
const senare = (ms, gor) => setTimeout(gor, ms);

// ---------- vännerna ----------
G.invite = async () => {
  const kod = vanner.kod(); if (!kod) return say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'fel');
  G.st8('bjud_in'); await shareGame(kod);
};
G.setLend = (id) => {
  const h = heroById(id); S.lend = h ? h.id : 0; persist();
  vanner.lana(h ? { namn: h.name, klass: h.cls, niva: h.lvl } : null); if (!h) return;
  G.st8('lana_ut'); say1(L(['{0} is now on loan to your friends.', '{0} är nu utlånad till dina vänner.'], h.name));
};
const avsandare = (lista) => (lista || []).map((v) => v.namn).filter(Boolean).slice(0, 2).join(', ');
async function guldFran(hamta, ljud, matt, text) {
  const svar = await hamta(); if (!(svar?.guld > 0)) return;
  S.gold += svar.guld; persist(); play(ljud); G.st8(matt); text(avsandare(svar.fran), svar.guld);
}
export const hamtaTack = () => guldFran(() => vanner.hamtaTack(), 'coins', 'tack_mottaget', (vem, g) => say1(vem ? L(['{0} sent {1} gold to thank you for your hero.', '{0} skickade {1} guld som tack för din hjälte.'], vem, g) : L(['Your friends sent {0} gold to thank you for your hero.', 'Dina vänner skickade {0} guld som tack för din hjälte.'], g)));
export const hamtaGavor = () => guldFran(() => vanner.hamtaGavor(), 'gift', 'gava_mottagen', (vem, g) => say1(L(['{0} sent you a gift: +{1} gold', '{0} skickade en gåva: +{1} guld'], vem || L(['Your friends', 'Dina vänner']), g), 'nytt'));

// ---------- resan ----------
nar('skickad', () => { steg(2); G.st8(S.stats.quests ? 'skickad' : 'forsta_skickad'); play('depart'); });
nar('titta', () => steg(3));
G.hurry = () => {                                     // en sparad häst används direkt, annars visas köpet
  if (!partiesOut().length) return;
  if (!(S.horses > 0)) return G.show('horses');
  if (useHorse()) { play('return'); G.st8('hast_anvand'); say1(L(['The swift horses bring everyone home!', 'De snabba hästarna tar hem alla!'])); }
};
const UTFALL = { great: 'uppdrag_storartat', ok: 'uppdrag_klart', fail: 'uppdrag_misslyckat' };
let svit = null, replik = null;
G.openHome = (p = partiesHome()[0]) => {
  const forsta = !S.stats.quests, e = p && collect(p); if (!e) return;
  const lyckat = e.res !== 'fail', h = heroById(e.heroes[0]);
  play('chest'); senare(350, () => play(lyckat ? 'success' : 'fail', 0.8)); if (e.ups.length) senare(900, () => play('levelup'));
  G.show('result', { e });
  const matt = [forsta && 'intro_klar', forsta && 'forsta_vinst', UTFALL[e.res], e.chainDone && 'veckouppdrag_klart', e.curio && (e.curiosDone ? 'kuriosa_alla' : 'kuriosa'), e.festN && `festlapp_${Math.min(e.festN, 5)}`, e.r === FROST && 'frost_uppdrag'];
  matt.filter(Boolean).forEach((m) => G.st8(m));
  if (h && lyckat) { const { [h.cls]: ord } = BARKS; replik = { id: h.id, cls: h.cls, msg: L(ord[Math.floor(Math.random() * ord.length)]) }; }
  if (p.guest && lyckat) vanner.tack({ kod: p.guest.kod, guld: Math.round(e.gold * 0.1), klass: p.guest.klass, namn: nick() });      // långivaren får 10 %
  svit = bumpStreak(); markDay();
  vanner.rapportera({ dag: today(), stjarnor: Math.min(9, S.stats.today.n), tips: 0, ledtradar: S.stats.quests, streak: svit.n, rang: Math.min(9999, S.rep) });
  steg(4);
};

// ---------- efter berättelsen ----------
function firaOmrade(r) {
  window.balans8?.niva(r);
  const kl = Object.keys(CLASSES).find((k) => CLASSES[k].reg === r), krav = REGIONS[r].rep; play('levelup'); G.st8('omrade_' + r);
  G.show('reward', { icon: 'map', title: L(['New region: {0}!', 'Nytt område: {0}!'], omrade(r)), body: kl ? L(['Your reputation has reached {0}. New quests wait on the map, and the {1} can join the guild.', 'Ryktet har nått {0}. Nya uppdrag väntar på kartan, och {1} kan gå med i gillet.'], krav, klass(kl)) : L(['Your reputation has reached {0}. New quests wait on the map.', 'Ryktet har nått {0}. Nya uppdrag väntar på kartan.'], krav) });
}
function firaSvit(n) { play('gift'); G.st8('svit_' + n); G.show('reward', { icon: 'star', title: L(['{0} days in a row!', '{0} dagar i rad!'], n), body: L(['The guild has sent out a party {0} days running. The town is talking about you!', 'Gillet har skickat ut en grupp {0} dagar i rad. Hela staden pratar om er!'], n) }); }
G.afterResult = (e) => {
  const milstolpe = svit?.milestone, r = openedBy(e)[0], sagt = replik; svit = replik = null;
  if (sagt) { G.bark = { ...sagt, t: G.t + 0.4 }; senare(400, () => play('bark_' + sagt.cls, 0.7)); }
  if (r != null) firaOmrade(r);
  if (milstolpe) firaSvit(milstolpe);
  // högst en fråga: notiser, startgillet eller betyget
  if (S.stats.quests === 1 && canAsk()) return G.show('notis');
  if (S.sessions > 2 && S.hardWin && !S.offer && !owns('startgille') && !owns('guldnyckel')) { S.offer = now(); persist(); G.st8('startgille_visad'); G.st8('erbjudande_visat'); return G.show('offer'); }
  const glad = e?.res === 'great' && S.stats.great > 2 ? 'storartat' : e?.chainDone ? 'vecka' : e?.curiosDone && 'kuriosa'; if (glad) happyMoment(glad, S.days.length);
};
nar('hemkomst-last', (e) => G.afterResult(e));

const TACK = {
  guldnyckel: ['key', ['Every region is open and every chest gives double gold.', 'Alla områden är öppna och varje kista ger dubbelt guld.']],
  askkarta: ['map', ['The Ashpeaks are open, and Brannoc the smith has joined the guild.', 'Askbergen är öppna, och smeden Brannoc har gått med i gillet.']],
  bord3: ['guild', ['A new table stands by the fire. One more party can go out at once.', 'Ett nytt bord står vid brasan. En grupp till kan vara ute samtidigt.']],
  startgille: ['gift', ['500 gold, an archer and an extra table are yours.', '500 guld, en bågskytt och ett extra bord är dina.']],
  hastar: ['horse', ['Tap the horse on a party that is out to bring everyone home.', 'Tryck på hästen vid en grupp som är ute så kommer alla hem.']],
  frostkarta: ['snow', ['Frostfell is open, and Sigrun the Rune Skald has joined the guild.', 'Frostfjällen är öppna, och runskalden Sigrun har gått med i gillet.']],
  lyktpaket: ['lantern', ['The Starry Night banner hangs over the fire and a Snow Owl has moved in.', 'Fanan Stjärnnatten hänger över brasan och en snöuggla har flyttat in.']],
};
G.onBought = (k) => { const [icon, mer] = TACK[k] || ['star']; G.show('reward', { icon, title: kopnamn(k), body: [L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']), mer && L(mer)].filter(Boolean).join(' ') }); };

// ---------- musik och miljöljud ----------
const VISA = ['vale', 'mistwood', 'saltcoast', 'ashpeaks', 'frostfell'], SKENAD = QUESTS.findIndex(([namn]) => namn[0] === 'A Bonfire Gone Wild');
const iVyn = () => S.parties.find((p) => p.id === G.data?.id)?.q;
const MUSIK = { map: () => VISA[G.mapPage === 'frost' ? FROST : Math.min(3, topRegion())], watch: () => VISA[iVyn()?.r | 0] };
const MILJO = {                                       // brasan i salen, värdshuset när hjältar är hemma, landsbygden i Björnbärsdalen
  guild() { const n = homeHeroes().length; return { brasa: 1, tavern: n && +(0.4 + 0.1 * Math.min(n, 6)).toFixed(2) }; },
  watch() { const q = iVyn(); return !q || q.r ? {} : q.qi === SKENAD && !q.chain ? { brand: 1, landsbygd: 0.5 } : { landsbygd: 1 }; },
};
let spelar = '';
export function lyssnaPaRummet(om = false) { const m = MILJO[G.screen]?.() || {}, k = JSON.stringify(m); if (om || k !== spelar) { spelar = k; miljo(m); } }
export const spelaVisan = () => music(MUSIK[G.screen]?.() || 'hall');

// ---------- när spelaren går någonstans ----------
const IN = {
  shop: (fran) => { try { window.stats8?.butik(fran || 'start'); } catch { /* utan statistik */ } }, friends: () => G.st8('vanner_oppnad'), heroes: () => steg(5),
  map: () => { steg(9); G.st8('karta_oppnad'); spara('mapTab'); },
};
nar('rum', (rum, fran) => { spelaVisan(); lyssnaPaRummet(); if (fran === 'shop' && rum !== 'shop') { spara('shop11'); spara('shop12'); } IN[rum]?.(fran); });
nar('kartblad', () => { spara('frost'); G.st8('frost_kartsida'); music(VISA[FROST]); });
const RUTSTEG = { quest: 1, hero: 6, items: 7 }, RAKNAS = new Set(['daily', 'curios', 'decor', 'ach', 'fest', 'news']);
nar('ruta', (namn) => { if (RUTSTEG[namn]) steg(RUTSTEG[namn]); if (namn === 'more') loadMore(); if (RAKNAS.has(namn)) G.st8('ruta_' + namn); });

// ---------- det gillet har att berätta: dagens uppgifter och nya mål ----------
const NYHET = {
  daily: (n) => { play('coins'); G.st8('daglig'); say1(L(['Daily task done: {0} (+{1} gold)', 'Dagens uppgift klar: {0} (+{1} guld)'], L(DAILY[n.k].t), n.gold), 'nytt'); },
  dailyAll: (n) => { play('gift'); G.st8('daglig_alla'); say1(L(['All three daily tasks done! +{0} gold and a potion', 'Alla tre dagens uppgifter klara! +{0} guld och en dryck'], n.gold), 'nytt'); },
};
let kollat = 0;
export function berattaNytt() {
  for (const n of pending.splice(0)) NYHET[n.t]?.(n);
  if (G.t - kollat < 2) return; kollat = G.t;
  const nya = checkAch(); if (!nya.length) return;
  const guld = nya.reduce((s, m) => s + m.gold, 0); play('levelup', 0.7);
  say1(nya.length > 1 ? L(['{0} achievements! +{1} gold', '{0} prestationer! +{1} guld'], nya.length, guld) : L(['Achievement: {0} (+{1} gold)', 'Prestation: {0} (+{1} guld)'], L(ACHS.find((m) => m.id === nya[0].id).n), guld), 'nytt');
  for (const m of nya) G.st8('prestation_' + m.id); gcCheck();
}
