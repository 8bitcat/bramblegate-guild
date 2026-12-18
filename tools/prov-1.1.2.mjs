// Prov för 1.1.2 (apprapportens första omgång): guiden med utrustning, överraden, salens rad, uppdragsrutan med
// fulla bord, hjälterutan, resultatet med nivå/vila/Skicka igen, kartan, butiken och titta-vyn (vända, reträtt).
// node tools/prov-1.1.2.mjs [--lang sv] → bilder i shots/112/
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const LANG = arg('lang', 'sv'), W = 390, H = 844;
const PORT = 9100 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
const DIR = `shots/112/${LANG}`; mkdirSync(DIR, { recursive: true });
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const errs = []; pg.on('pageerror', (e) => errs.push('PAGE ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n'))); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errs.push(m.text()); });
await pg.addInitScript((l) => { localStorage.setItem('bramblegate.lang', l); }, LANG);
await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 8000 });
await pg.waitForTimeout(600);
let n = 0;
const shot = async (name) => { await pg.waitForTimeout(350); await pg.screenshot({ path: `${DIR}/${String(++n).padStart(2, '0')}-${name}.png` }); };
const tapRect = async (name) => {
  const p = await pg.evaluate((nm) => { const { G, V } = window.__sh; const r = G.rects[nm]; if (!r) return null; const cv = document.getElementById('game'), b = cv.getBoundingClientRect(); return { x: b.left + (r.x + r.w / 2) * b.width / V.W, y: b.top + (r.y + r.h / 2) * b.height / V.H }; }, name);
  if (!p) { errs.push('saknar yta ' + name); return false; }
  await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(300); return true;
};
const ev = (f, a) => pg.evaluate(f, a);
const guide = () => ev(() => window.__sh.S.seen.guide | 0);
const expect = async (what, want) => { const got = await ev(what); if (got !== want) errs.push(`väntade ${want}, fick ${got}: ${what}`); };

// ---- guiden från början
await shot('gillet');
await tapRect('note0'); await shot('lappen');
await tapRect('send'); await expect(() => window.__sh.S.seen.guide | 0, 2);
await tapRect('eye0'); await pg.waitForTimeout(800); await shot('titta-ut');
await ev(() => window.__sh.skip(50e3)); await pg.waitForTimeout(1800); await shot('titta-strid');
await ev(() => window.__sh.skip(60e3)); await pg.waitForTimeout(900); await shot('titta-hem');
await ev(() => window.__sh.G.go('guild'));
await ev(() => window.__sh.skip(5 * 60e3)); await pg.waitForTimeout(800);
await tapRect('chest'); await pg.waitForTimeout(3000); await shot('resultat');
await tapRect('result_ok'); await pg.waitForTimeout(300);
for (let i = 0; i < 4 && await ev(() => window.__sh.G.modal); i++) { await shot('efter-' + await ev(() => window.__sh.G.modal)); await ev(() => window.__sh.G.close()); }
await expect(() => window.__sh.S.seen.guide | 0, 4);
// ett föremål i kistan så att utrustningsstegen visas
await ev(() => { const S = window.__sh.S; S.inv.push('w0c'); });
await tapRect('tab_heroes'); await shot('guide-5-hjalte'); await expect(() => window.__sh.S.seen.guide | 0, 5);
const hi = await ev(() => window.__sh.S.heroes.findIndex((h) => ['w', 'a', 't'].some((s) => window.__sh.S.inv.some((x) => x === 'w0c') && s === 'w' && (!h.gear.w || h.gear.w < 'w0c'))));
await tapRect('hero' + Math.max(0, hi)); await shot('guide-6-valj'); await expect(() => window.__sh.G.modal, 'hero');
await tapRect('slot_w'); await shot('guide-7-ta-pa'); await expect(() => window.__sh.G.modal, 'items');
await tapRect('equip0'); await shot('guide-8-karta'); await expect(() => window.__sh.G.modal, null); await expect(() => window.__sh.S.seen.guide | 0, 8);
await tapRect('tab_map'); await shot('karta'); await expect(() => window.__sh.S.seen.guide | 0, 99);

// ---- en spelare som kommit en bit
await ev(() => {
  const { S, persist } = window.__sh;
  S.rep = 49; S.gold = 820; S.sessions = 4; S.stats.quests = 6; S.seen.barTip = 0;
  S.inv.push('a0c', 'w0b'); persist();
});
await tapRect('tab_guild'); await shot('salen-tips');
await ev(() => { window.__sh.S.seen.barTip = 1; });
await tapRect('tab_heroes'); await shot('hjaltar-prickar');
await ev(() => window.__sh.G.show('hero', { id: window.__sh.S.heroes[0].id })); await shot('hjalte-utrusta-bast');
await ev(() => window.__sh.G.close());
// alla bord upptagna
await tapRect('tab_guild');
await ev(() => { const { S, ST, G } = window.__sh; for (const q of S.board.notes.slice(0, 2)) { const hs = ST.homeHeroes(); if (hs.length) ST.send(q, [hs[0].id], null); } G.show('quest', { q: S.board.notes[0], ids: [], guest: null }); });
await pg.waitForTimeout(300); await shot('upptaget');
await tapRect('send'); await shot('tredje-bordet'); await expect(() => window.__sh.G.modal, 'busy');
await ev(() => window.__sh.G.close()); await shot('tillbaka-till-lappen'); await expect(() => window.__sh.G.modal, 'quest');
await ev(() => window.__sh.G.close());
// resultat med nivå, vila och Skicka igen
await ev(() => {
  const { S, G } = window.__sh, h = S.heroes;
  h[1].hurt = window.__sh.now() + 42 * 60e3;
  G.show('result', { e: { qi: 0, chain: null, fest: 0, r: 0, d: 2, res: 'fail', si: 0, names: [h[0].name, h[1].name, h[2].name], gold: 12, rep: 0, item: null, rest: [h[1].id], potion: 0, trophy: null, ups: [], heroes: [h[0].id, h[1].id], repAfter: S.rep } });
});
await pg.waitForTimeout(2500); await shot('resultat-misslyckat'); await ev(() => window.__sh.G.close());
await ev(() => {
  const { S, G } = window.__sh, h = S.heroes;
  G.show('result', { e: { qi: 1, chain: null, fest: 0, r: 0, d: 2, res: 'great', si: 0, names: [h[0].name, h[2].name, h[2].name], gold: 64, rep: 5, item: 'a0c', rest: [], potion: 0, trophy: null, ups: [h[0].id], heroes: [h[0].id, h[2].id], repAfter: S.rep } });
});
await pg.waitForTimeout(1200); await shot('resultat-niva'); await pg.waitForTimeout(1500); await shot('resultat-niva-2');
await ev(() => window.__sh.G.close());
// kartan och butiken
await tapRect('tab_map'); await shot('karta-bit');
await ev(() => { const { S } = window.__sh; S.offer = window.__sh.now(); }); await tapRect('tab_shop'); await shot('butik-erbjudande');
// titta-vyn: misslyckat uppdrag springer hem
await ev(() => { const { S, G } = window.__sh; const p = S.parties[0]; if (p) { p.res = 'fail'; G.watch(p, 'guild'); } });
await pg.waitForTimeout(500);
await ev(() => { const { S } = window.__sh; const p = S.parties[0]; window.__sh.skip(Math.max(0, p.t0 + (p.t1 - p.t0) * 0.86 - window.__sh.now())); });
await pg.waitForTimeout(900); await shot('titta-retratt');
await ev(() => window.__sh.G.go('guild'));
// Mer → Språk → tillbaka till Mer
await ev(() => window.__sh.G.show('more')); await pg.waitForTimeout(200);
await ev(() => window.__sh.G.over('lang')); await ev(() => window.__sh.G.close()); await expect(() => window.__sh.G.modal, 'more');
await ev(() => window.__sh.G.close());
console.log(JSON.stringify(await ev(() => { const S = window.__sh.S; return { gold: S.gold, rep: S.rep, guide: S.seen.guide, quests: S.stats.quests }; })));
console.log(errs.join('\n') || 'inga fel');
await br.close(); srv.close();
