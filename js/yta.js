// Ytan: skärmen som spelet ritas på, dess mått och färgerna. En bildpunkt i spelet är ett helt antal skärmpunkter, så
// allt blir skarpt. V beskriver ytan i spelets punkter: bredd W, höjd H, skala S, de säkra kanterna top/bot (kamerahål
// och hemlinje) och kolumnen cx/cw som innehållet håller sig i på breda skärmar.
export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };
const MINST = { bredd: 216, hojd: 400 }, KOLUMN = 264;

// färgerna är samma ramper som figurerna ritas med (js/kit.js), som css: PAL.tra0 är ljust trä och PAL.tra4 det mörkaste
const { PAL: RAMP, css } = window.ARK;
export const PAL = { kontur: css(RAMP.kontur), ink: '#3a2622', ink2: '#5a3e30', skugga: 'rgba(30,26,20,0.26)' };
const laggTill = (namn, ton) => ton.forEach((f, i) => { PAL[namn + i] = typeof f === 'number' ? css(f) : f; });
for (const [namn, ramp] of [['tra', 'tra'], ['pap', 'papper'], ['sten', 'sten'], ['gul', 'gul'], ['rod', 'rod'], ['gras', 'gras'], ['vat', 'vatten'], ['lila', 'lila'], ['bla', 'bla'], ['vit', 'vitt']]) laggTill(namn, RAMP[ramp]);
laggTill('kri', ['#9ad4cc', '#6cb8b0', '#4f9d9a', '#36706e', '#24504f']); laggTill('glod', ['#ffb070', '#f0843c', '#d9532b', '#9a3420']); laggTill('plum', ['#2a1d2e', '#3c2a3e', '#54405a']);
PAL.vit = PAL.vit0;

// de säkra kanterna mäts med ett osynligt element som får telefonens egna värden
const matare = document.body.appendChild(Object.assign(document.createElement('i'), { style: 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)' }));
function kanter() {
  if (new URLSearchParams(location.search).has('notch')) return [59, 34];      // provens låtsastelefon
  const s = getComputedStyle(matare), kant = [parseFloat(s.paddingTop) || 0, parseFloat(s.paddingBottom) || 0];
  const lang = window.innerHeight > window.innerWidth * 2;
  return !kant[0] && lang && window.Capacitor?.isNativePlatform?.() ? [50, 30] : kant;       // appen kan svara 0 vid starten
}
export function resize() {
  const tathet = window.devicePixelRatio || 1, bredd = Math.round(window.innerWidth * tathet), hojd = Math.round(window.innerHeight * tathet);
  V.S = Math.max(1, Math.floor(Math.min(bredd / MINST.bredd, hojd / MINST.hojd)));
  V.W = cv.width = Math.ceil(bredd / V.S); V.H = cv.height = Math.ceil(hojd / V.S);
  Object.assign(cv.style, { width: `${V.W * V.S / tathet}px`, height: `${V.H * V.S / tathet}px` });
  [V.top, V.bot] = kanter().map((k) => Math.ceil(k * tathet / V.S));
  V.cw = Math.min(KOLUMN, V.W); V.cx = (V.W - V.cw) >> 1;
  ctx.imageSmoothingEnabled = false;
}

// ---------- det enklaste ----------
export function ruta(c, x, y, b, h, farg) { if (b > 0 && h > 0) { c.fillStyle = farg; c.fillRect(Math.round(x), Math.round(y), Math.round(b), Math.round(h)); } }
// ritar en färdig bild. ox/oy är luften som js/form.js lägger runt figuren. vand = spegelvänd
export function bild(c, im, x, y, vand = false) {
  if (!im) return;
  const px = Math.round(x) - (im.ox || 0), py = Math.round(y) - (im.oy || 0);
  if (!vand) return void c.drawImage(im, px, py);
  c.save(); c.transform(-1, 0, 0, 1, Math.round(x) + im.width - (im.ox || 0), py); c.drawImage(im, 0, 0); c.restore();
}
// en platt skugga på marken
export function skugga(c, x, y, rx, ry = 2) { c.fillStyle = PAL.skugga; for (let rad = -ry; rad <= ry; rad++) { const halv = Math.round(rx * Math.sqrt(1 - (rad / (ry + 0.5)) ** 2)); if (halv > 0) c.fillRect(Math.round(x) - halv, Math.round(y) + rad, halv * 2, 1); } }
// gör något med annan genomskinlighet eller innanför en ruta
export function blek(c, alfa, gor) { c.save(); c.globalAlpha *= alfa; gor(); c.restore(); }
export function inom(c, x, y, b, h, gor) { c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(b), Math.round(h)); c.clip(); gor(); c.restore(); }
// en bild som målas en gång och sedan sparas
const MALAT = new Map();
export function malad(nyckel, b, h, mala) {
  let im = MALAT.get(nyckel);
  if (!im) { im = document.createElement('canvas'); im.width = b; im.height = h; mala(im.getContext('2d')); MALAT.set(nyckel, im); }
  return im;
}
// 0–1 ur ett heltal, alltid samma svar
export const slump = (n) => window.ARK.hash(n, n >> 3, 17);
