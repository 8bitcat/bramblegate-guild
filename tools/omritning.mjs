// Före- och efterbilder till omritningen: node tools/omritning.mjs fore|efter [filter,filter] [--root mapp] [--ut mapp]
// Varje scen tas i 390×844 → tools/out/omritning/<scen>-<fore|efter>.png. «ark-»-scenerna är grafikark (varje figur
// förstorad med heltal). fore läser gamla koden ur tools/out/fore-src (git archive master). Åtta sidor körs samtidigt.
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const LANG = (process.argv.join(' ').match(/--lang (\w+)/) || [])[1] || 'sv', [VB, VH, VD] = ((process.argv.join(' ').match(/--vp (\S+)/) || [])[1] || '390x844x2').split('x').map(Number);
const LAGE = process.argv[2] || 'efter', FILTER = (process.argv[3] || '').startsWith('--') ? '' : process.argv[3] || '';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(arg('root', LAGE === 'fore' ? 'tools/out/fore-src' : '.')), UT = arg('ut', 'tools/out/omritning');

// en spelare som kommit en bit, alla områden öppna
const spelare = () => {
  const { S, ST, G } = window.__sh;
  S.heroes = []; S.nextId = 1; S.parties = []; S.log = [];
  const mk = (cls, lvl, name, skin, hair, gear) => { const h = ST.addHero(cls, lvl, name, { skin, hair }); h.seenLvl = lvl; h.xp = Math.floor(ST.xpNeed(lvl) * 0.6); Object.assign(h.gear, gear); h.done = lvl * 3; return h; };
  mk('knight', 6, 'Sir Bramwell', 0, 1, { w: 'w1a', a: 'a1b', t: 't0b' });
  mk('witch', 5, 'Mopsy', 1, 5, { w: 'w2b', a: 'a0a', t: 't1a' });
  mk('thief', 5, 'Nettle', 2, 2, { w: 'w1c', a: 'a1a', t: '' });
  mk('archer', 4, 'Wren', 3, 0, { w: 'w3c', a: 'a0c', t: '' });
  mk('priest', 3, 'Orla', 4, 4, { w: '', a: 'a2a', t: 't2a' });
  mk('smith', 4, 'Brannoc', 2, 3, { w: 'w3b', a: '', t: '' });
  mk('skald', 4, 'Eir', 0, 2, { w: 'w4a', a: '', t: '' });
  Object.assign(S, { gold: 1240, rep: 420, potions: 3, horses: 0, inv: ['t1b', 'w2a', 'a3a'], trophies: ['beast', 'ghost', 'sneak', 'sea', 'fetch', 'hunt', 'fire', 'escort'], up: { board: 2, stable: 2, yard: 2, infirmary: 2, barracks: 2 } });
  Object.assign(S, { sessions: 9, offer: 1, hardWin: true, nick: 'Merry Badger' });
  S.seen = Object.assign(S.seen || {}, { guide: 99, barTip: 1, mapTab: 1, shop11: 1, shop12: 1, news11: 1, frost: 1 });
  S.stats.quests = 40; S.board = { day: '', notes: [], refill: [] }; S.qn = 3;
  ST.refreshBoard(); ST.persist();
  G.queue.length = 0; G.modal = null; G.mdata = null; G.bark = null; G.go('guild');
};
const strid = (r, kind, d, f, res, ids, seed = 1234) => [([r, kind, d, f, res, ids, seed]) => {
  const { S, ST, G } = window.__sh; G.modal = null; S.parties = [];
  const q = { id: 'x' + r + kind, qi: [0, 12, 21, 32, 40][r], r, d, kind, min: 60, need: [], client: 'farmer', gold: 50, xp: 10, rep: 2 }, t = ST.now(), tot = 3600e3;
  const p = { id: 'p' + Math.random(), q, heroes: ids, guest: null, t0: t - tot * f, t1: t - tot * f + tot, res, seed };
  S.parties.push(p); G.watch(p, 'guild');
}, [r, kind, d, f, res, ids, seed]];
const ruta = (m, d = {}) => [([m, d]) => { const { G } = window.__sh; G.queue.length = 0; G.modal = null; G.show(m, d); }, [m, d]];
const skarm = (s) => [(s) => window.__sh.G.go(s), s];
const hem = (res) => [(res) => { const { S, ST, G } = window.__sh; const q = S.board.notes[0]; const p = { id: 'x1', q, heroes: [1, 2, 3], guest: null, t0: ST.now() - 6e5, t1: ST.now() - 1, res, seed: 4242 }; S.parties.push(p); G.openHome(p); }, res];
// grafikark: ritar en lista figurer i rader på en canvas ovanpå spelet
const ark = (vad, skala) => [async ([vad, k]) => {
  const A = await import('/js/art.js'), T = await import('/js/strid.js'), G = window.__sh.G, L = [];
  const CLS = ['knight', 'witch', 'thief', 'archer', 'priest', 'smith', 'skald'];
  if (vad === 'hjaltar') CLS.forEach((cls, i) => { const h = { cls, skin: i % 5, hair: i % 6, gear: {} }; L.push(A.hero(h, 0), A.hero(h, 1), A.hero(h, 2), A.hero({ ...h, gear: { w: 'w' + (i % 5) + 'a', a: 'a' + (i % 5) + 'a' } }, 0)); });
  if (vad === 'mini') CLS.forEach((c) => L.push(A.mini(c, 0), A.mini(c, 1)));
  if (vad === 'monster') for (const m of Object.keys(T._strid.MON)) for (const r of [0, 3]) L.push(G.beastSpr(m, r));
  if (vad === 'monster2') for (const m of ['wolf', 'ghost', 'bandit', 'bird', 'slime', 'imp']) for (const r of [1, 2, 4]) L.push(G.beastSpr(m, r));
  if (vad === 'ikoner') for (const n of 'coin rep clock moon blossom sword armor charm chest horse note map gear friends bag guild heroes lock potion up close check book trophy key gift bell star heart music sound globe plus hammer bed risk back crown share eye helm hat hood bow shell anvil harp snow lantern curio banner paw medal tasks news'.split(' ')) { const c = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }); A.icon(c.getContext('2d'), n, 0, 0); L.push(c); }
  if (vad === 'saker') {
    for (let i = 0; i < 4; i++) L.push(A.noteSpr(i, i === 3));
    L.push(A.chestSpr(false), A.chestSpr(true), A.bigChest(0), A.bigChest(1), A.bigChest(2));
    for (const t of ['beast', 'ghost', 'sneak', 'hunt', 'sea', 'fire', 'escort', 'fetch']) L.push(A.trophySpr(t));
    for (const c of ['acorn', 'bell', 'whistle', 'glowcap', 'bottle', 'pearl', 'egg', 'jar', 'globe', 'horn']) L.push(A.curioSpr(c));
    for (const p of ['cat', 'hedgehog', 'pup', 'fox', 'hare', 'owl']) L.push(A.petSpr(p, 0));
    for (const b of ['teal', 'crimson', 'frost', 'lantern', 'star', 'blossom', 'sun', 'gold']) L.push(A.bannerSpr(b));
    L.push(A.dummySpr(1), A.dummySpr(2), A.cotSpr(2), A.haySpr(2), A.tableSpr(), A.fireSpr(0), A.fireSpr(1));
  }
  const c = Object.assign(document.createElement('canvas'), { width: 780, height: 1688 }), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.fillStyle = '#d8c090'; g.fillRect(0, 0, 780, 1688);
  let x = 12, y = 12, rh = 0;
  for (const im of L) { const w = im.width * k, h = im.height * k; if (x + w > 768) { x = 12; y += rh + 12; rh = 0; } g.drawImage(im, x, y, w, h); x += w + 12; rh = Math.max(rh, h); }
  c.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:844px;z-index:99;image-rendering:pixelated'; document.body.appendChild(c);
}, [vad, skala]];

const N = '2026-12-14', LYKT = '2026-12-22', VAR = '2027-03-25';
// [namn, [fn, arg] | null, väntan, dag]
export const SCENER = [
  ['salen', null, 900],
  ['salen-hemma', [() => { const { S, ST } = window.__sh; S.parties.push({ id: 'h', q: S.board.notes[0], heroes: [1, 2, 3], guest: null, t0: ST.now() - 6e5, t1: ST.now() - 1, res: 'ok', seed: 1 }); }], 600],
  ['salen-lyktfest', null, 900, LYKT], ['salen-varfest', null, 900, VAR],
  ['karta', skarm('map'), 700], ['karta-frost', [() => { const { G } = window.__sh; G.mapPage = 'frost'; G.go('map'); }], 700],
  ['hjaltar', skarm('heroes'), 600], ['butik', skarm('shop'), 700], ['vanner', skarm('friends'), 900],
  ['strid-vale', strid(0, 'beast', 3, 0.45, 'ok', [1, 2, 3]), 2600], ['strid-vale-ut', strid(0, 'escort', 2, 0.15, 'ok', [1, 4, 5]), 900],
  ['strid-mist', strid(1, 'beast', 4, 0.5, 'great', [2, 4, 5], 99), 2600], ['strid-mist-spoken', strid(1, 'ghost', 4, 0.5, 'ok', [1, 6, 7]), 2600],
  ['strid-salt', strid(2, 'sea', 4, 0.5, 'ok', [1, 3, 5], 7), 2600], ['strid-ash', strid(3, 'beast', 4, 0.5, 'ok', [1, 6, 2], 5), 2600],
  ['strid-ash-eld', strid(3, 'fire', 4, 0.55, 'ok', [3, 4, 5], 8), 2600], ['strid-frost', strid(4, 'beast', 4, 0.5, 'ok', [7, 6, 4], 3), 2600],
  ['strid-hem', strid(2, 'hunt', 2, 1.01, 'great', [4, 1, 7]), 900],
  ['ruta-uppdrag', [() => { const { S, G } = window.__sh; G.show('quest', { q: S.board.notes[0], ids: [1, 2, 3], guest: null }); }], 500],
  ['ruta-kistan', hem('great'), 3800], ['ruta-hjalte', ruta('hero', { id: 1 }), 500], ['ruta-odjur', ruta('beast'), 500],
  ['ruta-varva', ruta('recruit'), 500], ['ruta-bygg', ruta('upgrades'), 500], ['ruta-logg', ruta('log'), 500], ['ruta-gava', ruta('gift'), 500], ['ruta-dagens', ruta('daily'), 500],
  ['ruta-kuriosa', [() => { const { S, G } = window.__sh; S.curios = ['acorn', 'bell', 'whistle', 'glowcap', 'bottle', 'pearl', 'egg', 'jar', 'globe', 'horn']; G.show('curios'); }], 500],
  ['ruta-utseende', [() => { const { S, G } = window.__sh; S.stats.quests = 200; G.show('decor'); }], 500],
  ['ruta-prestationer', ruta('ach'), 500], ['ruta-fest', ruta('fest'), 500, LYKT], ['ruta-festpass', ruta('pass'), 500, LYKT],
  ['ruta-omrade', ruta('region', { r: 2 }), 500], ['ruta-mer', ruta('more'), 600], ['ruta-sprak', ruta('lang'), 500], ['ruta-guide', ruta('guide'), 500], ['ruta-smedja', ruta('forge'), 500],
  ['mer-ute', [() => { const { S, ST } = window.__sh, n = ST.now(), N2 = S.board.notes; S.lend = 0; S.parties.push({ id: 'u1', q: N2[0], heroes: [1, 2, 3], guest: null, t0: n - 2e6, t1: n + 4e6, res: 'ok', seed: 1 }, { id: 'u2', q: N2[1], heroes: [4, 5], guest: null, t0: n - 6e5, t1: n + 3e5, res: 'ok', seed: 1 }); S.heroes[5].hurt = n + 2e6; }], 900],
  ['mer-hjaltar', [() => { const { S, ST, G } = window.__sh, n = ST.now(); S.parties.push({ id: 'u1', q: S.board.notes[0], heroes: [1, 2], guest: null, t0: n - 2e6, t1: n + 4e6, res: 'ok', seed: 1 }); S.heroes[4].hurt = n + 2e6; S.lend = 3; G.go('heroes'); }], 600],
  ['mer-vanner', [async () => { const { G } = window.__sh, { vanner } = await import('/js/vanner.js'); vanner.lista = async () => ({ vanner: [{ kod: '111222', namn: 'Merry Otter', rang: 812, streak: 4, inne: true, lanad: { klass: 'smith', niva: 5, namn: 'Tuva' } }, { kod: '333444', namn: 'Bold Fox', rang: 77, inne: false }] }); G.go('friends'); }], 900],
  ['mer-kod', ruta('kod', { siffror: '482' }), 500], ['mer-bordkop', ruta('busy'), 500], ['mer-erbjudande', ruta('offer'), 500], ['mer-hastar', ruta('horses'), 500], ['mer-notis', ruta('notis'), 500], ['mer-nytt', ruta('news'), 500],
  ['mer-lana', ruta('lend'), 500], ['mer-saker', ruta('items', { id: 1, s: 'w' }), 500], ['mer-beloning', ruta('reward', { icon: 'map', title: 'Nytt område: Dimskogen!', body: 'Ryktet har nått 20.' }), 500], ['mer-flerspel', ruta('flerspel'), 900],
  ['ark-hjaltar', ark('hjaltar', 5), 300], ['ark-smafigurer', ark('mini', 8), 300], ['ark-monster', ark('monster', 5), 300], ['ark-monster-omraden', ark('monster2', 7), 300],
  ['ark-ikoner', ark('ikoner', 5), 300], ['ark-saker', ark('saker', 5), 300],
];

const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.m4a': 'audio/mp4' };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYP[path.extname(p)] || 'application/octet-stream' }); r.end(e ? '' : d); });
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
fs.mkdirSync(UT, { recursive: true });
const PORT = srv.address().port, fel = [], T0 = Date.now();
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const ko = SCENER.filter(([n]) => !FILTER || FILTER.split(',').some((f) => n.startsWith(f)));
const arbeta = async () => {
  for (let s; (s = ko.shift());) {
    const [namn, gor, vanta, dag = N] = s;
    const ctx = await br.newContext({ viewport: { width: VB, height: VH }, deviceScaleFactor: VD }), pg = await ctx.newPage();
    pg.on('pageerror', (e) => fel.push(`${namn}: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`));
    await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
    try {
      await pg.addInitScript((l) => localStorage.setItem('bramblegate.lang', l), LANG);
      await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}${VH / VB > 2 ? '&notch' : ''}&testkop=1&dag=${dag}`);
      await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 15000 });
      await pg.evaluate(spelare); await pg.waitForTimeout(250);
      if (gor) await pg.evaluate(gor[0], gor[1]);
      await pg.waitForTimeout(vanta);
      await pg.screenshot({ path: `${UT}/${namn}-${LAGE}.png` });
    } catch (e) { fel.push(`${namn}: ${e.message.split('\n')[0]}`); }
    await ctx.close();
  }
};
await Promise.all(Array.from({ length: 8 }, arbeta));
console.log(`${((Date.now() - T0) / 1000).toFixed(0)} s`, fel.join('\n') || 'inga fel');
await Promise.race([br.close(), new Promise((ok) => setTimeout(ok, 3000))]);
process.exit(fel.length ? 1 : 0);   // servern väntar annars på öppna anslutningar
