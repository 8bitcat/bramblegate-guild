// Guidens prov: en ny spelare trycker sig igenom alla nio stegen med riktiga tryck, och att trycka bredvid gör ingenting.
//   node tools/guideprov.mjs [375x667x2] [språk]   → tools/out/guide/<mått>-<steg>.png
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const [b, h, d] = (process.argv[2] || '375x667x2').split('x').map(Number), sprak = process.argv[3] || 'sv', PORT = 21000 + Math.floor(Math.random() * 20000), fel = [];
fs.mkdirSync('tools/out/guide', { recursive: true });
const srv = await startServer(PORT), br = await chromium.launch(), pg = await (await br.newContext({ viewport: { width: b, height: h }, deviceScaleFactor: d })).newPage();
pg.on('pageerror', (e) => fel.push('sidfel: ' + e.stack.split('\n').slice(0, 3).join(' ')));
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=${sprak}&testkop=1&dag=2026-12-14`); await pg.waitForFunction(() => window.__sh?.ready);
const steg = () => pg.evaluate(() => window.__sh.S.seen.guide | 0), vanta = (ms) => pg.waitForTimeout(ms);
const mitt = (namn) => pg.evaluate((n) => { const { G, V } = window.__sh, r = G.rects[n], k = document.getElementById('game').getBoundingClientRect(); return r && [k.left + (r.x + r.w / 2) / V.W * k.width, k.top + (r.y + r.h / 2) / V.H * k.height, r.y >= 0 && r.y + r.h <= V.H]; }, namn);
const mal = [() => 'note0', () => 'send', () => 'eye0', () => 'chest', () => 'tab_heroes', () => pg.evaluate(() => 'hero' + window.__sh.S.heroes.findIndex(window.__sh.ST.canImprove)), () => pg.evaluate(() => { const { S, ST, G } = window.__sh, h = ST.heroById(G.mdata.id); return 'slot_' + ['w', 'a', 't'].find((s) => ST.bestFor(h, s)); }), () => 'equip0', () => 'tab_map'];
for (let i = 0; i < 9; i++) {
  await vanta(900);
  if (i === 3) { await pg.evaluate(() => { const { S, skip, now, G } = window.__sh; S.parties[0].res = 'ok'; skip(S.parties[0].t1 - now() + 500); G.go('guild'); }); await vanta(900); }
  if (await steg() !== i) { fel.push(`steg ${i}: guiden står på ${await steg()}`); break; }
  const namn = await mal[i](), p = await mitt(namn);
  await pg.screenshot({ path: `tools/out/guide/${b}-${i}.png` });
  if (!p) { fel.push(`steg ${i}: ${namn} finns inte`); break; }
  if (!p[2]) fel.push(`steg ${i}: ${namn} ligger utanför skärmen`);
  await pg.mouse.click(b / 2, h * 0.012 + 4); await vanta(200); if (await steg() !== i) fel.push(`steg ${i}: gick vidare av ett tryck bredvid`);
  await pg.mouse.click(p[0], p[1]); await vanta(250);
  if (i === 3) { await vanta(1500); await pg.evaluate(() => { const { S } = window.__sh; if (!S.heroes.some(window.__sh.ST.canImprove)) S.inv.push('w0c', 'w1a'); }); const ok = await mitt('result_ok'); await pg.mouse.click(ok[0], ok[1]); await vanta(300); await pg.evaluate(() => { const { G } = window.__sh; while (G.modal) G.close(); }); }
}
await vanta(500); if (await steg() !== 99) fel.push('guiden blev inte klar: ' + await steg());
console.log(`${b}×${h}`, fel.join('\n') || 'inga fel'); await br.close(); srv.close?.(); process.exit(fel.length ? 1 : 0);
