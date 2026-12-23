// Sparfilsprovet: en sparfil gjord i 1.3.0 ska läsas av den nya koden utan att något tappas.
//   node tools/spar-prov.mjs gor <mapp med 1.3.0>   → tools/fixtur/spar-1.3.0.json (localStorage + det spelet räknar fram)
//   node tools/spar-prov.mjs                        → läser filen i den här versionen och jämför fält för fält
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const GOR = process.argv[2] === 'gor', ROOT = path.resolve(GOR ? process.argv[3] : '.'), FIL = 'tools/fixtur/spar-1.3.0.json', DAG = '2026-12-22';
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.m4a': 'audio/mp4' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html')), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYP[path.extname(new URL(q.url, 'http://x').pathname)] || 'text/html' }); r.end(e ? '' : d); }));
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const adr = `http://127.0.0.1:${srv.address().port}/index.html?lang=sv&testkop=1&dag=${DAG}`, fel = [];
const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), pg = await ctx.newPage();
pg.on('pageerror', (e) => fel.push('sidfel: ' + e.message));
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
const klar = () => pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 15000 });
// allt som spelaren äger och allt som räknas fram ur det
const matt = () => pg.evaluate(() => {
  const { S, ST } = window.__sh, k = JSON.parse(JSON.stringify(S));
  delete k.lastSeen; delete k.bal; delete k.recruits; delete k.market;   // rekryterna och marknaden skapas när de efterfrågas: de jämförs i raknat
  return { S: k, kop: JSON.parse(JSON.stringify(ST.kop)), raknat: {
    styrka: S.heroes.map(ST.power), bord: ST.tables(), hjaltar: ST.maxHeroes(), omraden: ST.openRegions(), nasta: ST.nextUnlock(), svit: ST.streakNow(),
    kistan: S.inv.length, smedja: ST.forgeGroups(), fana: ST.banner(), djur: ST.pet(), utseende: ST.cosCount(), kuriosa: ST.curioCount(), fest: ST.passPts(), odjur: ST.beast(),
    chans: S.board.notes.map((q) => ST.chance(q, S.heroes.slice(0, 3).map((h) => h.id))), rekryt: ST.recruits(), marknad: ST.market(), dagens: ST.dailyList(), gava: ST.giftReady(), ute: S.parties.length } };
});
if (GOR) {
  await pg.goto(adr); await klar();
  await pg.evaluate(async () => {
    const { S, ST, persist } = window.__sh, shop = await import('./js/shop.js');
    for (const k of ['startgille', 'bord3', 'askkarta', 'frostkarta', 'lyktpaket', 'hjalte3', 'festpass']) await shop.buy(k);
    Object.assign(S, { gold: 4321, rep: 187, potions: 5, horses: 3, sessions: 14, nick: 'Merry Badger', up: { board: 2, stable: 1, yard: 2, infirmary: 1, barracks: 2 } });
    S.stats.quests = 41; S.inv.push('w1a', 'w1b', 'w1c', 'a2a', 't1b'); ST.equipBest(S.heroes[0]); ST.refreshBoard(); ST.takeGift(); ST.takeFestGift(); ST.setBanner('star'); ST.setPet('owl');
    for (let i = 0; i < 3; i++) { const h = ST.homeHeroes(); if (!h.length) break; ST.send(ST.festNote() && i === 0 ? ST.festNote() : S.board.notes[0], h.slice(0, 2).map((x) => x.id), null); }
    window.__sh.skip(26 * 36e5); for (const p of ST.partiesHome().slice(0, 2)) ST.collect(p); ST.bumpStreak(); ST.passTake(0, true);
    S.lend = S.heroes[1].id; S.seen = { guide: 99, barTip: 1, mapTab: 1, frost: 1, decor: 1 }; persist(); ST.persistKop();
  });
  await pg.reload(); await klar(); await pg.waitForTimeout(2600);
  const lager = await pg.evaluate(() => { window.__sh.persist(); return Object.fromEntries(Object.entries(localStorage)); });
  await pg.evaluate((l) => { window.__sh.persist = 0; for (const [k, v] of Object.entries(l)) localStorage.setItem(k, v); }, lager);
  await pg.reload(); await klar(); await pg.waitForTimeout(2600);
  fs.writeFileSync(FIL, JSON.stringify({ version: '1.3.0', dag: DAG, lager, facit: await matt() }, null, 1));
  console.log('sparfil:', FIL, Object.keys(lager).join(', '));
} else {
  const F = JSON.parse(fs.readFileSync(FIL, 'utf8'));
  await ctx.addInitScript((l) => { if (!sessionStorage.x) { sessionStorage.x = 1; for (const [k, v] of Object.entries(l)) localStorage.setItem(k, v); } }, F.lager);
  // klockan står på en minut efter att filen sparades, annars räknas ett nytt besök (20 minuter) som en skillnad
  await ctx.clock.setSystemTime(Math.max(...Object.values(F.lager).map((v) => { try { return JSON.parse(v).lastSeen || 0; } catch { return 0; } })) + 6e4);
  const jamfor = (a, b, v) => { if (a && typeof a === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b || {})])) jamfor(a[k], b?.[k], v + '.' + k); } else if (a !== b) fel.push(`${v}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`); };
  await pg.goto(adr); await klar(); await pg.waitForTimeout(2600);
  jamfor(F.facit, await matt(), 'sparat');
  await pg.reload(); await klar(); await pg.waitForTimeout(2600);          // och en gång till, efter att den nya koden själv har sparat
  jamfor(F.facit, await matt(), 'omstart');
  const nycklar = await pg.evaluate(() => Object.keys(localStorage));
  for (const k of Object.keys(F.lager)) if (!nycklar.includes(k)) fel.push('nyckeln saknas: ' + k);
  console.log(`${F.facit.S.heroes.length} hjältar, ${F.facit.S.inv.length} föremål, ${Object.keys(F.facit.kop.own).length} köp, ${F.facit.S.log.length} berättelser jämförda`);
}
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
