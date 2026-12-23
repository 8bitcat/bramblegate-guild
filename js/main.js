// Hero Guild Manager: starten och bildrutorna. Rummen ligger i js/rum, rutorna i js/blad och spelets gång i js/flode.js.
import { ctx, V, resize } from './yta.js';
import * as ST from './state.js';
import { L } from './i18n.js';
import { G, say1, malaMeddelande } from './gillet.js';
import { lyssna, borja, sluta } from './tryck.js';
import { malaRum } from './rum/ram.js';
import './rum/sal.js';
import './rum/hjaltar.js';
import './rum/karta.js';
import './rum/butik.js';
import './rum/vanner.js';
import './strid.js';
import { malaBlad } from './blad.js';
import './blad/uppdrag.js';
import './blad/hemkomst.js';
import './blad/hjalte.js';
import './blad/gille.js';
import './blad/vardag.js';
import './blad/fest.js';
import './blad/mer.js';
import './blad/kop.js';
import { malaGuide } from './guide.js';
import { berattaNytt, hamtaTack, hamtaGavor, lyssnaPaRummet, spelaVisan } from './flode.js';
import { unlock } from './sound.js';
import { gcStart } from './gamecenter.js';
import { startShop } from './shop.js';
import { startNotify } from './notify.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';
import { loadMore } from './flerspel.js';
import { vanner } from './vanner.js';
import { VERSION, STATS_APP, SERVER } from './config.js';

const { S } = ST, FRAGA = new URLSearchParams(location.search), fraga = Number(FRAGA.get('fart')), FART = fraga > 0 && fraga <= 10 ? fraga : 1;
const tyst = async (gor) => { try { return await gor(); } catch { return null; } };      // det som får misslyckas utan att spelet märker det
let igang = false;

tyst(() => window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }));
startaAppuppdatering();
const lasVersion = () => tyst(async () => { const { app, vantar } = await appinfo(); G.appinfo = [app && `app ${app}`, vantar && `→ ${vantar}`].filter(Boolean).join(' '); });
lasVersion(); vidAppinfo(lasVersion);

resize(); lyssna();
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200));
addEventListener('pointerdown', () => { lyssnaPaRummet(true); unlock(); if (igang) spelaVisan(); }, { once: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { ST.touch(); ST.persist(); return; }
  ST.markSession(); ST.markDay(); ST.refreshBoard(); hamtaTack(); hamtaGavor();
});

// en länk från en vän: bramblegate://v/<kod>
async function franLank({ url } = {}) { const kod = vanner.kodUrLank?.(url || ''); if (kod && (await vanner.laggTill(kod))?.ok) { say1(L(['Friend added!', 'Kompis tillagd!'])); G.go('friends'); } }
function franNotis(vart) { if (G.modal !== 'result') G.go(['vanner', 'tack'].includes(vart) ? 'friends' : 'guild'); if (vart === 'tack') hamtaTack(); }

function oppnaGillet() {
  igang = true;
  ST.ensureStart(); ST.refreshBoard(); ST.markSession(); ST.markDay();
  startShop((k) => k && G.onBought(k)); startNotify(franNotis);
  if (ST.isNew) G.st8('intro_start');
  if (S.news !== '1.1') { S.news = '1.1'; ST.persist(); if (S.stats.quests > 0) setTimeout(() => G.modal || G.show('news'), 900); }      // nya spelare får guiden i stället
  gcStart(); if (ST.festActive()) G.st8('fest_aktiv');
  hamtaTack(); hamtaGavor(); loadMore();
  tyst(async () => { const svar = await fetch(`${SERVER}/handelse`, { cache: 'no-store' }), datum = svar.ok && await svar.json(); if (datum) ST.setFestDates(datum); });
  tyst(() => window.Capacitor?.Plugins?.App?.addListener?.('appUrlOpen', (e) => tyst(() => franLank(e))));
}

// det som görs då och då: [var n:te sekund, vad, senast]
const IBLAND = [[5, () => ST.refreshBoard(), 0], [1, () => lyssnaPaRummet(), 0]];
let forra = performance.now();
requestAnimationFrame(function bildruta(nu) {
  const dt = Math.min(0.1, (nu - forra) / 1000) * (window.__fart || FART); forra = nu; G.t += dt; G.dt = dt; window.balans8?.tick(dt);
  for (const i of IBLAND) if (G.t - i[2] > i[0]) { i[2] = G.t; i[1](); }
  ctx.imageSmoothingEnabled = false;
  borja(); berattaNytt();
  malaRum(ctx, G.modal ? 0 : dt); if (G.modal) malaBlad(ctx);
  malaGuide(ctx); malaMeddelande(ctx, dt); sluta();
  requestAnimationFrame(bildruta);
});
oppnaGillet();
window.__sh = { G, S, V, ST, persist: ST.persist, skip: ST.skip, now: ST.now, refreshBoard: ST.refreshBoard, get ready() { return igang; } };      // för proven

