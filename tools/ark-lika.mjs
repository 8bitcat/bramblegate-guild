// Ritar varje figur med två versioner av koden och jämför bildpunkt för bildpunkt: node tools/ark-lika.mjs <mapp med gamla versionen>
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const b = await chromium.launch(), summor = [];
for (const rot of [process.argv[2], '.']) {
  const srv = http.createServer((q, r) => { const p = new URL(q.url, 'http://x').pathname; if (p === '/') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end('<canvas id=game></canvas><script src=/js/kit.js></script>'); } fs.readFile(path.join(rot, p), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': 'text/javascript' }); r.end(d || ''); }); });
  await new Promise((ok) => srv.listen(0, ok)); const pg = await b.newPage(); pg.on('pageerror', (e) => console.log('FEL', e.message)); await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  summor.push(await pg.evaluate(async () => {
    const A = await import('/js/art.js'), M = await import('/js/monster.js'), S = await import('/js/landskap.js'), ut = {};
    const s = (n, im) => { const d = im.getContext('2d').getImageData(0, 0, im.width, im.height).data; let h = 7; for (const v of d) h = Math.imul(h ^ v, 16777619); ut[n] = `${im.width}x${im.height}:${h >>> 0}`; };
    for (const cls of ['knight', 'witch', 'thief', 'archer', 'priest', 'smith', 'skald']) for (let i = 0; i < 5; i++) { const h = { cls, skin: i, hair: i, gear: { w: `w${i}b`, a: `a${i}c`, t: '' } }; for (const st of [0, 1, 2]) s(`${cls}${i}${st}`, A.hero(h, st)); s(`mini${cls}${i % 2}`, A.mini(cls, i % 2)); }
    for (const m of Object.keys(M.MON)) for (let r = 0; r < 5; r++) for (const f of [0, 1]) s(m + r + f, M.monSpr(m, r, f));
    for (const w of [216, 236, 260, 344]) { s('sal' + w, A.hallBg(w)); s('karta' + w, A.mapBg(w)); s('frost' + w, A.frostMapBg(w)); }
    s('kista', A.chestSpr(false)); for (let i = 0; i < 3; i++) s('stor' + i, A.bigChest(i)); for (const t of ['beast', 'ghost', 'sneak', 'hunt', 'sea', 'fire', 'escort', 'fetch']) s(t, A.trophySpr(t));
    for (const p of ['cat', 'hedgehog', 'pup', 'fox', 'hare', 'owl']) s(p, A.petSpr(p, 0)); for (const x of ['teal', 'crimson', 'frost', 'lantern', 'star', 'blossom', 'sun', 'gold']) s('fana' + x, A.bannerSpr(x)); void S;
    return ut;
  })); srv.close();
}
const [g, n] = summor, olika = Object.keys(g).filter((k) => g[k] !== n[k]);
console.log(`${Object.keys(g).length} figurer, ${olika.length} olika`, olika.slice(0, 20).join(' ')); await b.close(); process.exit(olika.length ? 1 : 0);
