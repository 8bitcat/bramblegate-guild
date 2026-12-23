// Bragderna: vad som krävs för var och en, vilka som är nya och vad Game Center ska få veta. Listan med namn och poäng
// ligger i js/data.js (ACHS), och id:na är desamma i App Store Connect (bramblegate.ach.<id>, bramblegate.lb.<id>).
import { ACHS, CURIOS, FEST, FROST } from './data.js';
import { S, persist, regionOpen, streakNow, festNotesOf } from './state.js';

const PREFIX = 'bramblegate.', GULD_PER_POANG = 3;
const veckanKlar = () => S.seen.weekDone || S.log.some((saga) => saga.chainDone);
// [mätt värde, gräns]: samma tal kan också visas som framsteg
const KRAV = {
  first_quest: () => [S.stats.quests, 1], quests_25: () => [S.stats.quests, 25], quests_100: () => [S.stats.quests, 100], great_10: () => [S.stats.great, 10],
  mistwood: () => [regionOpen(1), 1], saltcoast: () => [regionOpen(2), 1], ashpeaks: () => [regionOpen(3), 1], frostfell: () => [regionOpen(FROST), 1],
  frost_10: () => [S.stats.frost, 10], curios_all: () => [CURIOS.filter((k) => S.curios[k.id]).length, CURIOS.length], week_quest: () => [veckanKlar(), 1],
  hero_lv10: () => [Math.max(0, ...S.heroes.map((h) => h.lvl)), 10], full_guild: () => [S.heroes.length, 10], streak_7: () => [Math.max(S.streak.best | 0, streakNow()), 7],
  festival: () => [festNotesOf(FEST.id), FEST.notes], daily_all: () => [S.stats.dailyAll, 1],
};
export function achDone(id) { const [har, gor] = KRAV[id]?.() || [0, 1]; return Number(har || 0) >= gor; }
const klara = () => ACHS.filter(({ id }) => achDone(id));
export const achCount = () => klara().length;

// delar ut guld för bragder som blivit klara sedan sist → [{ id, gold }]
export function checkAch() {
  if (veckanKlar()) S.seen.weekDone = 1;
  const nya = klara().filter(({ id }) => !S.ach.includes(id)).map(({ id, p }) => ({ id, gold: p * GULD_PER_POANG }));
  if (!nya.length) return nya;
  S.ach.push(...nya.map((b) => b.id)); S.gold += nya.reduce((summa, b) => summa + b.gold, 0); persist();
  return nya;
}
export function achUnseen() { const sedda = new Set(S.seen.ach); return S.ach.reduce((n, id) => n + !sedda.has(id), 0); }
export function seeAch() { S.seen.ach = [...S.ach]; persist(); }

export const gcAchievements = () => klara().map(({ id }) => `${PREFIX}ach.${id}`);
export const gcScores = () => Object.fromEntries(Object.entries({ reputation: S.rep, quests: S.stats.quests, great: S.stats.great }).map(([lista, varde]) => [`${PREFIX}lb.${lista}`, varde | 0]));
