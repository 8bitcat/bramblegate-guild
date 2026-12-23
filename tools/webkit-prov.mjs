// Kör spelet i Safaris motor (samma som appen på iPhone): öppnar alla rum och de vanligaste bladen, letar fel och tar bilder.
//   node tools/webkit-prov.mjs   → tools/out/webkit/*.png
import { webkit } from 'playwright'; import fs from 'node:fs'; import { startServer } from './serve.mjs';
const P = 21000 + Math.floor(Math.random() * 20000); await startServer(P); fs.mkdirSync('tools/out/webkit', { recursive: true });
const b = await webkit.launch(); const fel = [];
const pg = await (await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true })).newPage();
pg.on('pageerror', (e) => fel.push(e.message)); pg.on('console', (m) => m.type() === 'error' && !/503|Failed to load/.test(m.text()) && fel.push(m.text()));
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.goto(`http://127.0.0.1:${P}/index.html?lang=sv&dag=2026-12-22&notch`); await pg.waitForFunction(() => window.__sh?.ready);
await pg.waitForTimeout(800); await pg.screenshot({ path: 'tools/out/webkit/start.png' });
await pg.evaluate(() => { const { S, G } = window.__sh; S.seen.guide = 99; S.seen.barTip = 1; S.stats.quests = 9; while (G.modal) G.close(); G.queue.length = 0; });
for (const v of ['guild', 'heroes', 'map', 'shop', 'friends', 'quest', 'more']) {
  await pg.evaluate((v) => { const { G, S } = window.__sh; while (G.modal) G.close(); if (v === 'quest' || v === 'more') { G.go('guild'); G.show(v, v === 'quest' ? { q: S.board.notes[0], ids: [1], guest: null } : {}); } else G.go(v); }, v);
  await pg.waitForTimeout(600); await pg.screenshot({ path: `tools/out/webkit/${v}.png` });
}
await b.close(); console.log(fel.length ? 'FEL\n' + fel.join('\n') : 'inga fel'); process.exit(fel.length ? 1 : 0);
