// Gillets ljud. Tre delar som var för sig kan tystas: effekterna, musiken och miljön (brasan, värdshuset, landsbygden).
//   Ljudbanken  läser filerna och minns vilka som saknas
//   Kanal       en volymratt med mjuka övergångar
//   Orkestern   vet vad som ska höras just nu och håller kanalerna i takt med det
// Effekterna är inspelade CC0-ljud (tools/effekter.py), musiken är gjord lokalt. Saknas en effektfil (404) klingar en
// kort syntton i stället. iPhone släpper fram ljud först efter ett tryck, så allt väntar på unlock().
const NYCKEL = 'bramblegate.ljud';
const val = Object.assign({ music: true, sfx: true, amb: true }, las());
function las() { try { return JSON.parse(localStorage.getItem(NYCKEL)); } catch { return null; } }
function spara(andring) { Object.assign(val, andring); try { localStorage.setItem(NYCKEL, JSON.stringify(val)); } catch { /* privat läge */ } }
export const soundOn = () => val.sfx;
export const musicOn = () => val.music;
export const ambOn = () => val.amb;

// ---------- vad som finns ----------
// effekt: [vågform, toner, sekunder per ton, styrka] för reservljudet. En ton 0 är en paus.
const fyrkant = (toner, tid, styrka) => ['square', toner, tid, styrka], mjuk = (toner, tid, styrka) => ['triangle', toner, tid, styrka];
const rund = (toner, tid, styrka) => ['sine', toner, tid, styrka], skarp = (toner, tid, styrka) => ['sawtooth', toner, tid, styrka];
const SYN = {
  tap: fyrkant([900], 0.025, 0.035), equip: fyrkant([660, 440], 0.04, 0.05), door: fyrkant([110, 90, 130], 0.08, 0.05), coins: fyrkant([1568, 2093, 1760], 0.04, 0.05), board_new: fyrkant([220, 0, 220], 0.03, 0.05), fel: fyrkant([150, 120], 0.08, 0.05), hit: fyrkant([220, 140], 0.04, 0.03),
  oppna: mjuk([392, 523], 0.05, 0.06), stang: mjuk([523, 392], 0.05, 0.06), chest: mjuk([392, 523, 784, 1047], 0.07, 0.09), depart: mjuk([330, 440, 554, 659], 0.07, 0.08), return: mjuk([523, 659, 784, 1047], 0.08, 0.09), fail: mjuk([392, 349, 311, 262], 0.12, 0.07), success: mjuk([523, 659, 784, 1047, 1319], 0.09, 0.1), buy: mjuk([1047, 1319, 1568], 0.08, 0.09), gift: mjuk([523, 784, 1047, 1568], 0.08, 0.1), zap: mjuk([880, 1320, 1760], 0.03, 0.035), blip: mjuk([250], 0.05, 0.028),
  levelup: rund([784, 988, 1175, 1568], 0.08, 0.1), unlock: rund([523, 784, 1047, 1568, 2093], 0.1, 0.1), heal: rund([440, 660, 880], 0.07, 0.07),
  note_tear: skarp([1800, 0, 1200], 0.03, 0.03), quill: skarp([3000, 0, 2600], 0.015, 0.012), arrow: skarp([1400, 700], 0.02, 0.03),
  bark_knight: fyrkant([180, 150], 0.08, 0.05), bark_thief: fyrkant([600, 700, 600], 0.05, 0.04), bark_smith: fyrkant([140, 0, 140], 0.06, 0.06), bark_witch: rund([500, 400, 300], 0.1, 0.05), bark_archer: rund([1200, 1600], 0.07, 0.05), bark_priest: rund([330, 392], 0.15, 0.05),
};
const SFX = Object.keys(SYN);
// [minsta tid mellan två likadana i ms, hur mycket tonhöjden får vandra] – täta effekter ska inte låta som en maskin
const TATT = { quill: [110, 0.12], tap: [40, 0.06], hit: [60, 0.08], zap: [60, 0.06], arrow: [60, 0.08], coins: [25, 0.05], equip: [25, 0.05], bark_smith: [25, 0.04] };
const effektfil = (namn) => `audio/sfx/${namn}.m4a`;

const MUSIC = ['hall', 'vale', 'mistwood', 'saltcoast', 'ashpeaks'];
const LATFIL = (lat) => `audio/music/${MUSIC.includes(lat) ? lat : 'ashpeaks'}.m4a`;      // Frostfjällen lånar Askbergens låt
const MUSIKNIVA = 0.34;

// Miljöslingorna är −23 LUFS. Nivåerna är uppmätta med tools/miljo-niva.mjs: miljön ligger 10–14 dB under effekterna.
// MILJO gäller när de inspelade effekterna finns, MILJO_SYNT när bara synttonerna (som är svagare) hörs.
export const MILJO = { brasa: 0.3, tavern: 0.15, landsbygd: 0.17, brand: 0.17 };
export const MILJO_SYNT = { brasa: 0.08, tavern: 0.04, landsbygd: 0.034, brand: 0.028 };
// Sonniss-slingorna (app: true) får bara ligga i appens egna filer (tillägget Miljo), aldrig på webben eller i en
// självuppdatering. Där hörs CC0-slingan efter dem i stället, så att det aldrig blir tyst.
const SLINGOR = {
  brasa: [{ fil: 'brasa_oppen_spis' }], tavern: [{ fil: 'tavern_medeltid' }],
  landsbygd: [{ fil: 'landsbygd_gok', app: true }, { fil: 'bondgard_djur' }], brand: [{ fil: 'brand_stor', app: true }, { fil: 'lagereld' }],
};

// ---------- ljudbanken ----------
class Ljudbank {
  constructor() { this.klara = new Map(); this.saknas = new Set(); this.pagar = new Map(); }
  hamta(ac, adress) {
    if (this.klara.has(adress)) return Promise.resolve(this.klara.get(adress));
    if (this.saknas.has(adress)) return Promise.resolve(null);
    if (!this.pagar.has(adress)) this.pagar.set(adress, this.las(ac, adress).finally(() => this.pagar.delete(adress)));
    return this.pagar.get(adress);
  }
  async las(ac, adress) {
    try {
      const svar = await fetch(adress);
      // iPhone: Capacitors filserver svarar status 0 på ljudfiler fast filen kom (APPLE-FEL.md)
      if (!svar.ok && svar.status !== 0) throw new Error(String(svar.status));
      const ljud = await ac.decodeAudioData(await svar.arrayBuffer());
      this.klara.set(adress, ljud);
      return ljud;
    } catch { this.saknas.add(adress); return null; }
  }
}

// ---------- en volymratt ----------
class Kanal {
  constructor(ac, till, niva = 0) { this.ac = ac; this.nod = ac.createGain(); this.nod.gain.value = niva; this.nod.connect(till); }
  get niva() { return this.nod.gain.value; }
  // glider till en nivå på `tid` sekunder, med start om `om` sekunder
  glid(niva, tid, om = 0) {
    const g = this.nod.gain, t = this.ac.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); if (om) g.setValueAtTime(g.value, t + om);
    g.linearRampToValueAtTime(niva, t + om + tid);
  }
  spela(ljud, { fart = 1, slinga = false, om = 0, fran = 0 } = {}) {
    const kalla = this.ac.createBufferSource();
    kalla.buffer = ljud; kalla.playbackRate.value = fart; kalla.loop = slinga; kalla.connect(this.nod); kalla.start(this.ac.currentTime + om, fran);
    return kalla;
  }
  slack(kalla, tid) { this.glid(0, tid); setTimeout(() => { try { kalla?.stop(); } catch { /* redan tyst */ } this.nod.disconnect(); }, tid * 1000 + 200); }
}

// ---------- orkestern ----------
class Orkester {
  constructor() { this.bank = new Ljudbank(); this.senast = {}; this.lat = null; this.latSpelar = null; this.onskad = {}; this.lager = new Map(); this.ac = null; }
  // startar ljudet om det går. Före första trycket svarar telefonen nej, och då väntar vi.
  vaken() {
    if (!this.ac) {
      const Ljud = window.AudioContext || window.webkitAudioContext;
      try { this.ac = new Ljud(); } catch { return false; }
      this.effekter = new Kanal(this.ac, this.ac.destination, 0.9);
      this.miljobuss = new Kanal(this.ac, this.ac.destination, this.miljoPa() ? 1 : 0);
    }
    if (this.ac.state === 'suspended') this.ac.resume().catch(() => {});
    return true;
  }
  miljoPa() { return val.sfx && val.amb; }

  effekt(namn, styrka, fart) {
    if (!val.sfx || !this.vaken()) return;
    const nu = performance.now(), [glest, vandring] = TATT[namn] || [25, 0];
    if (nu - (this.senast[namn] ?? -1e9) < glest) return;
    this.senast[namn] = nu;
    const hojd = fart * (1 + (Math.random() - 0.5) * 2 * vandring), fil = effektfil(namn);
    const klinga = (ljud) => { const k = new Kanal(this.ac, this.effekter.nod, styrka); k.spela(ljud, { fart: hojd }).onended = () => k.nod.disconnect(); };
    const redan = this.bank.klara.get(fil);
    if (redan) return klinga(redan);
    if (this.bank.saknas.has(fil)) return this.synt(namn, styrka);
    // filen är på väg: spela den om den hinner fram medan trycket ännu känns
    this.bank.hamta(this.ac, fil).then((ljud) => { if (!ljud) this.synt(namn, styrka); else if (performance.now() - nu < 350) klinga(ljud); });
  }
  synt(namn, styrka) {
    if (!SYN[namn]) return;
    const [vag, toner, tid, max] = SYN[namn];
    toner.forEach((ton, i) => {
      if (!ton) return;
      const start = this.ac.currentTime + i * tid, slut = start + tid * 2, k = new Kanal(this.ac, this.effekter.nod), svang = this.ac.createOscillator(), g = k.nod.gain;
      svang.type = vag; svang.frequency.value = ton; svang.connect(k.nod);
      g.setValueAtTime(0, start); g.linearRampToValueAtTime(max * styrka, start + 0.005); g.exponentialRampToValueAtTime(8e-4, slut - tid * 0.2);
      svang.start(start); svang.stop(slut); svang.onended = () => k.nod.disconnect();
    });
  }

  async byt(lat) {
    if (this.lat === lat) return;
    this.lat = lat;
    if (!this.vaken()) return;
    const gammal = this.latSpelar; this.latSpelar = null;
    gammal?.kanal.slack(gammal.kalla, 0.8);
    if (!lat) return;
    const ljud = await this.bank.hamta(this.ac, LATFIL(lat));
    if (!ljud || this.lat !== lat) return;                         // bytt igen medan filen lästes
    const kanal = new Kanal(this.ac, this.ac.destination);
    this.latSpelar = { kanal, kalla: kanal.spela(ljud, { slinga: true, om: 0.6 }) };
    if (val.music) kanal.glid(MUSIKNIVA, 1.4, 0.6);
  }

  // önskan är { brasa: 1, tavern: 0.6 … }: det som nämns tonas in, resten tonas bort
  miljo(onskad) {
    this.onskad = onskad;
    if (!this.ac) return;
    for (const [namn, l] of this.lager) if (!(onskad[namn] > 0)) { this.lager.delete(namn); l.kanal.slack(l.kalla, 1.5); }
    for (const namn of Object.keys(onskad)) {
      const niva = +(miljoNiva(namn) * onskad[namn]).toFixed(4), l = this.lager.get(namn);
      if (!(niva > 0) || !SLINGOR[namn]) continue;
      if (!l) this.nyttLager(namn, niva);
      else if (Math.abs(l.niva - niva) > 0.001) { l.niva = niva; if (l.kalla) l.kanal.glid(niva, 1.5); }
    }
  }
  async nyttLager(namn, niva) {
    const l = { kanal: new Kanal(this.ac, this.miljobuss.nod), niva, kalla: null, fil: null };
    this.lager.set(namn, l);
    for (const slinga of SLINGOR[namn]) for (const adress of [slinga.app && await this.appfil(slinga.fil), `audio/amb/${slinga.fil}.m4a`]) {
      const ljud = adress && await this.bank.hamta(this.ac, adress);
      if (!ljud) continue;
      if (this.lager.get(namn) !== l) return;                      // hann tonas bort medan filen lästes
      l.fil = adress; l.kalla = l.kanal.spela(ljud, { slinga: true, fran: Math.random() * ljud.duration * 0.8 });   // nytt ställe varje gång
      l.kanal.glid(l.niva, 2);
      return;
    }
    if (this.lager.get(namn) === l) this.lager.delete(namn);
  }
  // var appens egna miljöfiler ligger (frågas en gång); null utan tillägget
  appfil(fil) {
    const C = window.Capacitor, M = C?.Plugins?.Miljo;
    this.mapp ??= M?.sokvag ? M.sokvag().then((r) => String(r?.sokvag || '').replace(/\/+$/, ''), () => '') : Promise.resolve('');
    return this.mapp.then((mapp) => (mapp ? C.convertFileSrc(`file://${mapp}/${fil}.m4a`) : null));
  }

  // allt läses in vid första trycket; när tryckljudet har kommit höjs miljön till sin vanliga nivå
  las() { for (const namn of SFX) this.bank.hamta(this.ac, effektfil(namn)).then((ljud) => { if (ljud && namn === 'tap') this.miljo(this.onskad); }); }
}
const orkester = new Orkester();

export const miljoNiva = (namn, inspelat = orkester.bank.klara.has(effektfil('tap'))) => (inspelat ? MILJO : MILJO_SYNT)[namn] || 0;
export const play = (namn, styrka = 1, fart = 1) => orkester.effekt(namn, styrka, fart);
export const blip = (rost = 'mellan') => orkester.effekt('blip', 0.8, { lag: 0.75, hog: 1.3 }[rost] || 1);
export const music = (lat) => orkester.byt(lat);
export const miljo = (onskad = {}) => orkester.miljo(onskad);
export function unlock() { if (orkester.vaken()) { orkester.las(); orkester.miljo(orkester.onskad); } }

export function setMusic(pa) { spara({ music: !!pa }); orkester.latSpelar?.kanal.glid(pa ? MUSIKNIVA : 0, 0.5); }
export function setSfx(pa) { spara({ sfx: !!pa }); orkester.miljobuss?.glid(orkester.miljoPa() ? 1 : 0, 0.6); }
export function setAmb(pa) { spara({ amb: !!pa }); orkester.miljobuss?.glid(orkester.miljoPa() ? 1 : 0, 0.6); }

// tyst i bakgrunden
document.addEventListener('visibilitychange', () => orkester.ac?.[document.hidden ? 'suspend' : 'resume']().catch(() => {}));

// för proven
export const _miljo = () => ({ bus: orkester.miljobuss?.niva ?? null, lager: [...orkester.lager].map(([n, l]) => ({ n, vol: l.niva, gain: l.kanal.niva, spelar: !!l.kalla, fil: l.fil })) });
export const _sound = { SFX, MUSIC, SYN, bufs: orkester.bank.klara, missing: orkester.bank.saknas };
