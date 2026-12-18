// Prov för 1.1.3: kistan som öppnas (a5), utrustningen på figuren och glimten (a8), gruppen genom dörren (a9),
// stjärnor och egenskaper (s2), Smedjan (s3), Veckans odjur (s4), det byggda i salen (s5), expeditionen (s6),
// topplistan och gåvor (s7) och hästar i dagens gåva (p6).   node tools/prov-1.1.3.mjs [--lang sv] → shots/113/<lang>/
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const LANG = arg('lang', 'sv');
const PORT = 9100 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
const DIR = `shots/113/${LANG}`; mkdirSync(DIR, { recursive: true });
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errs = []; pg.on('pageerror', (e) => errs.push('PAGE ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n'))); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errs.push(m.text()); });
await pg.addInitScript((l) => { localStorage.setItem('bramblegate.lang', l); }, LANG);
await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 8000 });
await pg.waitForTimeout(500);
let n = 0;
const shot = async (name, wait = 300) => { await pg.waitForTimeout(wait); await pg.screenshot({ path: `${DIR}/${String(++n).padStart(2, '0')}-${name}.png` }); };
const tapRect = async (name) => {
  const p = await pg.evaluate((nm) => { const { G, V } = window.__sh; const r = G.rects[nm]; if (!r) return null; const cv = document.getElementById('game'), b = cv.getBoundingClientRect(); return { x: b.left + (r.x + r.w / 2) * b.width / V.W, y: b.top + (r.y + r.h / 2) * b.height / V.H }; }, name);
  if (!p) { errs.push('saknar yta ' + name); return false; }
  await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(300); return true;
};
const ev = (f, a) => pg.evaluate(f, a);
const closeAll = () => ev(() => { const { G } = window.__sh; G.queue.length = 0; G.modal = null; G.mdata = null; });
const expect = async (what, want) => { const got = await ev(what); if (got !== want) errs.push(`väntade ${want}, fick ${got}: ${what}`); };

// en spelare som kommit en bit: guiden klar, 6 uppdrag, byggt stall, gård och sjukstuga, tre lika vapen i kistan
await ev(() => {
  const { S, persist, ST } = window.__sh;
  S.seen.guide = 99; S.seen.barTip = 1; S.stats.quests = 6; S.rep = 60; S.gold = 900; S.sessions = 4;
  S.up.stable = 1; S.up.yard = 2; S.up.infirmary = 1;
  S.inv.push('w0a', 'w0b', 'w0c', 'a1a', 'w1b');
  S.heroes[0].gear.w = 'w2c'; S.heroes[1].gear.w = 'w1a'; S.heroes[1].gear.a = 'a3b'; S.heroes[2].gear.w = 'w3a';
  persist(); ST.refreshBoard();
});
await shot('salen-byggt');
// listan: odjuret och expeditionen
await ev(() => { window.__sh.G.go('guild'); });
await pg.mouse.move(195, 700); await pg.mouse.wheel(0, 200); await shot('listan-odjur-expedition', 500);
await expect(() => !!window.__sh.G.rects.beast, true);
await tapRect('beast'); await shot('odjuret'); await expect(() => window.__sh.G.modal, 'beast');
await closeAll();
// expeditionen
await ev(() => { const { G } = window.__sh; const q = window.__sh.ST.expNote(); if (q) G.show('quest', { q, ids: [], guest: null }); });
await shot('expedition'); await expect(() => window.__sh.G.mdata?.q?.exp, 1);
await tapRect('best'); await tapRect('send'); await shot('gruppen-gar-ut', 900); await shot('gruppen-gar-ut-2', 900);
// hjältarna: stjärnor, Smedjan
await tapRect('tab_heroes'); await shot('hjaltar-stjarnor');
await tapRect('forge'); await shot('smedjan'); await expect(() => window.__sh.G.modal, 'forge');
await ev(() => { const { ST, S } = window.__sh; const g = ST.forgeGroups().find((x) => x.ids.length >= 3); return g ? ST.forge(g) : null; }).then((r) => { if (!r) errs.push('smedjan gjorde inget'); });
await shot('smedjan-efter'); await closeAll();
await ev(() => window.__sh.G.show('hero', { id: window.__sh.S.heroes[1].id })); await shot('hjalte-egenskap');
// a8: ta på ett vapen och se glimten
await ev(() => { const { S, G } = window.__sh; G.over('items', { id: S.heroes[1].id, s: 'w' }); });
await pg.waitForTimeout(300);
await tapRect('equip0'); await shot('glimt', 200);
await closeAll();
// värvningen: stjärnor och egenskaper
await ev(() => window.__sh.G.show('recruit')); await shot('varva'); await closeAll();
// a5: kistan öppnas, i fyra steg
await ev(() => {
  const { S, G } = window.__sh, h = S.heroes;
  G.show('result', { e: { qi: 2, chain: null, fest: 0, r: 0, d: 2, res: 'great', si: 1, names: [h[0].name, h[1].name, h[2].name], gold: 88, rep: 4, item: 'a1a', rest: [], potion: 0, trophy: null, ups: [], heroes: [h[0].id], repAfter: S.rep, beastHit: 4, beastLeft: 30 } });
});
await shot('kista-1', 150); await shot('kista-2', 400); await shot('kista-3', 350); await shot('kista-4', 900);
await closeAll();
// p6: dagens gåva med hästar
await ev(() => { const { S, G } = window.__sh; S.gift = { i: 3, last: '' }; G.show('gift'); });
await ev(() => { const { G, ST } = window.__sh; if (!G.mdata?.res) { const res = ST.takeGift(); G.mdata = { res }; } });
await shot('gava-hastar');
await closeAll();
// vänner (tom lista utan server i provet)
await tapRect('tab_friends'); await shot('vanner', 800);
console.log(errs.join('\n') || 'inga fel');
await br.close(); srv.close();
