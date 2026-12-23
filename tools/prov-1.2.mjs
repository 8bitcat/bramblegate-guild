// Prov för 1.2: den sällsynta hjälten (p5), festpasset (p7) och Vårfesten med Vårpaketet (s8).
// node tools/prov-1.2.mjs [--lang sv] → shots/12/<lang>/   (?dag= styr datumet, ?testkop=1 låtsas köpa)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const LANG = arg('lang', 'sv');
const srv = await startServer(0), PORT = srv.address().port;   // ledig port från Windows, annars krockar två prov ibland
const DIR = `shots/12/${LANG}`; mkdirSync(DIR, { recursive: true });
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const errs = [];
let n = 0;

async function run(dag, fn) {
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('pageerror', (e) => errs.push(`[${dag}] PAGE ${e.message}\n${(e.stack || '').split('\n').slice(0, 3).join('\n')}`));
  pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errs.push(`[${dag}] ${m.text()}`); });
  await pg.addInitScript((l) => { localStorage.setItem('bramblegate.lang', l); }, LANG);
  await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch&testkop=1&dag=${dag}`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 30000 });
  await pg.waitForTimeout(500);
  const ev = (f, a) => pg.evaluate(f, a);
  const T = {
    pg, ev,
    shot: async (name, wait = 300) => { await pg.waitForTimeout(wait); await pg.screenshot({ path: `${DIR}/${String(++n).padStart(2, '0')}-${name}.png` }); },
    tapRect: async (name) => {
      const p = await ev((nm) => { const { G, V } = window.__sh; const r = G.rects[nm]; if (!r) return null; const cv = document.getElementById('game'), b = cv.getBoundingClientRect(); return { x: b.left + (r.x + r.w / 2) * b.width / V.W, y: b.top + (r.y + r.h / 2) * b.height / V.H }; }, name);
      if (!p) { errs.push(`[${dag}] saknar yta ${name}`); return false; }
      await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(300); return true;
    },
    closeAll: () => ev(() => { const { G } = window.__sh; G.queue.length = 0; G.modal = null; G.mdata = null; }),
    expect: async (what, want) => { const got = await ev(what); if (got !== want) errs.push(`[${dag}] väntade ${want}, fick ${got}: ${what}`); },
  };
  // en spelare som kommit en bit
  await ev(() => {
    const { S, persist, ST } = window.__sh;
    S.seen.guide = 99; S.seen.barTip = 1; S.stats.quests = 12; S.rep = 120; S.gold = 900; S.sessions = 5;
    persist(); ST.refreshBoard();
  });
  await fn(T);
  await pg.close();
}

// Frostlyktefesten: festpasset, butiken med passet och den sällsynta hjälten
await run('2026-12-22', async ({ ev, shot, tapRect, closeAll, expect }) => {
  await expect(() => window.__sh.ST.festNow()?.id, 'lyktfest-2026');
  await ev(() => { window.__sh.S.fest.pts = 9; window.__sh.G.show('fest'); });
  await shot('fest-lykta');
  await tapRect('festpass'); await shot('pass-gratis'); await expect(() => window.__sh.G.modal, 'pass');
  await expect(() => window.__sh.ST.passCan(0, false), true);
  await expect(() => window.__sh.ST.passCan(0, true), false);
  await tapRect('passbuy'); await shot('pass-kopt', 400);
  await expect(() => window.__sh.S.fest.pass, true);
  const g0 = await ev(() => window.__sh.S.gold);
  await tapRect('pass_paid0'); await shot('pass-tagen', 300);
  await expect(() => window.__sh.ST.passTaken(0, true), true);
  const g1 = await ev(() => window.__sh.S.gold); if (!(g1 > g0)) errs.push(`passet gav inget guld (${g0} → ${g1})`);
  await closeAll();
  // butiken: passet syns inte när det är köpt, sällsynt hjälte och Lyktpaketet syns, Vårpaketet inte
  await ev(() => { window.__sh.G.go('shop'); });
  await shot('butik-lykta', 500);
  await expect(() => ['hjalte3', 'lyktpaket', 'varpaket', 'festpass'].map((k) => window.__sh.ST.productOn(k) ? 1 : 0).join(''), '1110');
  const before = await ev(() => window.__sh.S.heroes.length);
  await ev(() => window.__sh.ST.grantProduct('hjalte3'));
  await expect(() => window.__sh.S.heroes.length, before + 1);
  await expect(() => { const h = window.__sh.S.heroes.at(-1); return `${h.name} ${h.stars} ${h.trait}`; }, 'Aurelia 3 chosen');
  await ev(() => { const { G, S } = window.__sh; G.go('heroes'); G.show('hero', { id: S.heroes.at(-1).id }); });
  await shot('aurelia', 500);
  await closeAll();
});

// Vårfesten: nollställd fest, girlang, vårlapp, Vårpaketet och festpass för den nya festen
await run('2027-03-25', async ({ ev, shot, tapRect, closeAll, expect }) => {
  await ev(() => { const { S } = window.__sh; S.fest = { id: 'lyktfest-2026', n: 5, day: '', gift: '', pts: 40, pass: true, got: ['f0'] }; });
  await expect(() => window.__sh.ST.festNow()?.id, 'varfest-2027');
  await expect(() => `${window.__sh.S.fest.n} ${window.__sh.S.fest.pts} ${window.__sh.S.fest.pass} ${window.__sh.S.festDone['lyktfest-2026']}`, '0 0 false 5');
  await expect(() => window.__sh.ST.bannerOwned('lantern'), true);
  await ev(() => window.__sh.G.go('guild')); await shot('salen-var', 500);
  await ev(() => window.__sh.G.show('fest')); await shot('fest-var');
  await tapRect('festpass'); await shot('pass-var');
  await closeAll();
  await ev(() => { window.__sh.G.go('shop'); }); await shot('butik-var', 4500);
  await expect(() => ['varpaket', 'lyktpaket', 'festpass'].map((k) => window.__sh.ST.productOn(k) ? 1 : 0).join(''), '111');
  await ev(() => window.__sh.G.show('decor')); await shot('utseende-fore', 400); await closeAll();
  await ev(() => window.__sh.ST.grantProduct('varpaket'));
  await expect(() => `${window.__sh.S.cos.banner} ${window.__sh.S.cos.pet}`, 'sun hare');
  await ev(() => window.__sh.G.go('guild')); await shot('salen-varpaket', 600);
  // vårlappen på listan
  await expect(() => !!window.__sh.ST.festNote(), true);
  await ev(() => { const { G, ST } = window.__sh; G.show('quest', { q: ST.festNote(), ids: [], guest: null }); }); await shot('varlapp');
  await closeAll();
  await ev(() => window.__sh.G.show('decor')); await shot('utseende', 400);
  await closeAll();
});

// mellan festerna (19 dec): festpasset till nästa fest, med datum; köpt sparas det och gäller när festen börjar
await run('2026-12-19', async ({ ev, shot, expect }) => {
  await expect(() => !!window.__sh.ST.festNow(), false);
  await expect(() => window.__sh.ST.productOn('festpass'), true);
  await ev(() => { window.__sh.G.go('shop'); }); await shot('butik-mellan', 500);
  await ev(() => window.__sh.ST.grantProduct('festpass'));
  await expect(() => `${window.__sh.S.passBank} ${window.__sh.ST.productOn('festpass')}`, '1 false');
});

console.log(errs.join('\n') || 'inga fel');
await br.close(); srv.close();
