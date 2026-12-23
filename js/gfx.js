// Ritytan och grundgrafiken för Bramblegate Guild. Canvas i heltalsskala, logisk bredd 216–264, stående.
// Drömgården-stilen (grafikstilar/dromgarden): 1 bildpunkt = 1 spelpixel överallt, varma ramper, sel-out-kontur,
// pergament i träram och knappar som plattor med en läpp. Allt ritas i koden – inga bildfiler.
import { text, textW } from './font.js';

// Drömgårdens ramper (ljus → mörk) + konceptets accenter (plommon, kricka, glöd)
export const PAL = {
  kontur: '#2a1c1e', ink: '#3a2622', ink2: '#5a3e30', plum0: '#2a1d2e', plum1: '#3c2a3e', plum2: '#54405a',
  tra0: '#e8b878', tra1: '#c98e52', tra2: '#a46a3a', tra3: '#7c4a2a', tra4: '#56321e',
  pap0: '#fff4dc', pap1: '#f2e0b8', pap2: '#e0c890', pap3: '#c8a468', pap4: '#9c7a48',
  sten0: '#d8d0c0', sten1: '#b0a898', sten2: '#8a8278', sten3: '#645e58', sten4: '#443e3c',
  gul0: '#fff0a0', gul1: '#f6d050', gul2: '#d8a030', gul3: '#a87020',
  rod0: '#ff9a84', rod1: '#e8604c', rod2: '#c23e3a', rod3: '#8c2636',
  gras0: '#a8d65a', gras1: '#86c04a', gras2: '#67a63e', gras3: '#4c8a36', gras4: '#386c2e',
  vat0: '#a8e4f0', vat1: '#6cc4e4', vat2: '#3e9ad0', vat3: '#2a70b0', vat4: '#1e4c84',
  kri0: '#9ad4cc', kri1: '#6cb8b0', kri2: '#4f9d9a', kri3: '#36706e',
  glod0: '#ffb070', glod1: '#f0843c', glod2: '#d9532b', glod3: '#9a3420',
  lila0: '#e0b8f0', lila1: '#a874d0', lila2: '#7a4ca8', lila3: '#52307c',
  bla0: '#b8d8ff', bla1: '#5a90dc', bla2: '#3d6cb8', bla3: '#284a88',
  vit: '#fff8ec', vit1: '#f0e4cc', vit2: '#d8c8ac',
  skugga: 'rgba(30,26,20,0.26)',
};

export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V: logisk storlek, skala, säkra marginaler (notch/hemindikator) och innehållskolumnen (högst 264 bred)
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };

let probe = null;
function insets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
export function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight;
  const dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  const S = Math.max(1, Math.min(Math.floor(dw / 216), Math.floor(dh / 400)));
  V.S = S; V.W = Math.ceil(dw / S); V.H = Math.ceil(dh / S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = (V.W * S / dpr) + 'px'; cv.style.height = (V.H * S / dpr) + 'px';
  ctx.imageSmoothingEnabled = false;
  const ins = insets();
  let top = ins.top, bot = ins.bot;
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && top === 0 && ih / iw > 2) { top = 50; bot = 30; }
  const q = new URLSearchParams(location.search);
  if (q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil(top * dpr / S); V.bot = Math.ceil(bot * dpr / S);
  V.cw = Math.min(V.W, 264); V.cx = Math.floor((V.W - V.cw) / 2);
}

// ---------- små hjälpare ----------
export function rect(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
export function px(c, x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export function blit(c, img, x, y) { if (img) c.drawImage(img, Math.round(x) - (img.ox || 0), Math.round(y) - (img.oy || 0)); }   // ox/oy: marginal utanför rutan (form.js spr)
// samma sak spegelvänd (figurer som går åt vänster, a1)
export function blitF(c, img, x, y, flip) { if (!img) return; if (!flip) { blit(c, img, x, y); return; } c.save(); c.translate(Math.round(x) + img.width - (img.ox || 0), Math.round(y) - (img.oy || 0)); c.scale(-1, 1); c.drawImage(img, 0, 0); c.restore(); }
// markskugga (platt ellips, varm)
export function shadow(c, cx, cy, rx, ry = 2) {
  c.fillStyle = PAL.skugga;
  for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.5) * (ry + 0.5))))); if (w > 0) c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); }
}

// ---------- paneler ----------
// kind: 'pap' (pergament med hörnprydnad) | 'note' (lapp på tavlan) | 'wood' (träskylt) | 'dark' (kväll/låst) | 'teal' | 'gold'
const PANEL = {
  pap: { a: PAL.pap0, b: PAL.pap1, edge: PAL.tra4, hi: PAL.vit, lo: PAL.pap2, orn: PAL.pap3 },
  note: { a: PAL.pap1, b: PAL.pap0, edge: PAL.tra4, hi: PAL.pap0, lo: PAL.pap2, orn: 0 },
  wood: { a: PAL.tra2, b: PAL.tra3, edge: PAL.kontur, hi: PAL.tra1, lo: PAL.tra3, orn: PAL.tra0 },
  dark: { a: PAL.plum1, b: PAL.plum0, edge: PAL.kontur, hi: PAL.plum2, lo: PAL.plum0, orn: PAL.plum2 },
  teal: { a: PAL.kri1, b: PAL.kri2, edge: PAL.kri3, hi: PAL.kri0, lo: PAL.kri2, orn: PAL.kri0 },
  gold: { a: PAL.gul1, b: PAL.gul2, edge: PAL.gul3, hi: PAL.gul0, lo: PAL.gul2, orn: PAL.gul0 },
};
// en platta med rundade hörn (r = 1 eller 2)
export function platta(c, x, y, w, h, col, r = 2) {
  if (r > 1 && h > 6) { rect(c, x + 2, y, w - 4, h, col); rect(c, x + 1, y + 1, w - 2, h - 2, col); rect(c, x, y + 2, w, h - 4, col); } else { rect(c, x + 1, y, w - 2, h, col); rect(c, x, y + 1, w, h - 2, col); }
}
export function panel(c, x, y, w, h, kind = 'pap') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.pap, big = w > 60 && h > 40, r = h > 14 ? 2 : 1;
  rect(c, x + 2, y + h, w - 3, 1, PAL.skugga);
  platta(c, x, y, w, h, K.edge, r); platta(c, x + 1, y + 1, w - 2, h - 2, K.lo, 1); platta(c, x + 1, y + 1, w - 2, h - 4, K.a, 1);
  rect(c, x + 2, y + 1, w - 4, 1, K.hi); rect(c, x + 1, y + 2, 1, h - 6, K.hi); rect(c, x + w - 2, y + 3, 1, h - 6, K.lo);
  if (kind === 'wood') { for (let py = y + 7; py < y + h - 4; py += 7) { rect(c, x + 2, py, w - 4, 1, K.b); rect(c, x + 2, py + 1, w - 4, 1, K.hi); } for (let i = 0; i < w * h / 160; i++) rect(c, x + 4 + rnd(i * 3 + w) * (w - 16), y + 3 + rnd(i * 5 + h) * (h - 8), 5, 1, K.b); }
  if (K.orn && w > 60 && h > 34) for (const [ox, oy, dx, dy] of [[x + 3, y + 3, 1, 1], [x + w - 4, y + 3, -1, 1], [x + 3, y + h - 6, 1, -1], [x + w - 4, y + h - 6, -1, -1]]) {
    const n = big ? 5 : 3;   // hörnprydnad: en vinkel med en prick
    for (let i = 0; i < n; i++) { px(c, ox + dx * i, oy, K.orn); px(c, ox, oy + dy * i, K.orn); }
    if (big) px(c, ox + dx * 2, oy + dy * 2, K.orn);
  }
}
// ---------- trä: väggen bakom listorna, taket bakom klockan och banden ----------
const trad = {};
function bricka(namn, w, h, fn) { if (!trad[namn]) { const b = document.createElement('canvas'); b.width = w; b.height = h; fn(b.getContext('2d')); trad[namn] = b; } return trad[namn]; }
function kakla(c, im, x, y, w, h) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let yy = y; yy < y + h; yy += im.height) for (let xx = x; xx < x + w; xx += im.width) c.drawImage(im, xx, yy); c.restore(); }
// stående plank: [ljus kant, plank, ådring, springa]
function plankor(g, w, h, pw, ton, fro) {
  for (let i = 0; i * pw < w; i++) {
    const T = ton[i % ton.length], x = i * pw;
    rect(g, x, 0, pw, h, T[1]); rect(g, x, 0, 1, h, T[0]); rect(g, x + pw - 1, 0, 1, h, T[3]);
    for (let k = 0; k < 7; k++) { const gx = x + 3 + Math.floor(rnd(fro + i * 31 + k) * (pw - 6)), gy = Math.floor(rnd(fro + i * 17 + k * 3) * (h - 20)); rect(g, gx, gy, 1, 8 + Math.floor(rnd(k + i) * 10), T[2]); }
    if (i % 2) { const ky = 20 + Math.floor(rnd(fro + i) * (h - 40)), kx = x + (pw >> 1) - 1; rect(g, kx, ky, 3, 4, T[2]); rect(g, kx + 1, ky + 1, 1, 2, T[3]); }
  }
}
export function wall(c, x, y, w, h) {
  const im = bricka('vagg', 96, 96, (g) => plankor(g, 96, 96, 16, [['#643c26', '#563220', '#4b2a1b', '#3a2018'], ['#603a24', '#52301e', '#472819', '#3a2018'], ['#673f28', '#5a3522', '#4d2c1c', '#3a2018']], 5));
  kakla(c, im, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); rect(c, x, y, w, 2, 'rgba(30,14,14,0.4)');
}
export function ceiling(c, w, h) {
  if (h < 2) return;
  const im = bricka('tak', 96, 64, (g) => plankor(g, 96, 64, 24, [['#3c2a32', '#32222c', '#2b1d26', '#221620'], ['#392830', '#2f202a', '#291b24', '#221620']], 9));
  kakla(c, im, 0, 0, w, h); rect(c, 0, h - 3, w, 3, 'rgba(20,10,16,0.45)');
}
// träband (rubrik, flikrad): en huggen bjälke med ådring och järnspikar
export function band(c, x, y, w, h) {
  x = Math.round(x); y = Math.round(y);
  rect(c, x, y, w, h, PAL.kontur); rect(c, x, y + 1, w, h - 2, PAL.tra2); rect(c, x, y + 1, w, 1, PAL.tra0);
  if (h < 8) return;
  rect(c, x, y + 2, w, 1, PAL.tra1); rect(c, x, y + h - 4, w, 3, PAL.tra3);
  for (let i = 0; i < w / 7; i++) { const gx = x + rnd(i * 7 + h) * w, gy = y + 5 + Math.floor(rnd(i * 11 + h) * (h - 11)), l = 6 + rnd(i) * 12; rect(c, gx, gy, l, 1, i % 3 ? '#96602f' : '#b57c48'); }
  for (let i = 26; i < w - 4; i += 52) { rect(c, x + i, y + 2, 1, h - 3, PAL.tra4); rect(c, x + i + 1, y + 2, 1, h - 5, PAL.tra1); }
}
// rubrikband: rött tyg med vikta, kluvna ändar och guldsöm
export function ribbon(c, cx, y, label) {
  const tw = textW(label) + 18, x = Math.round(cx - tw / 2);
  for (const s of [0, 1]) for (let k = 0; k < 11; k++) {
    const ind = Math.max(0, 3 - Math.abs(k - 5)), x0 = s ? x + tw - 2 : x - 8 + ind, l = 10 - ind;
    rect(c, x0, y + 3 + k, l, 1, k === 0 || k === 10 ? PAL.kontur : k > 7 ? PAL.rod3 : PAL.rod2); px(c, s ? x0 + l - 1 : x0, y + 3 + k, PAL.kontur);
  }
  platta(c, x, y, tw, 14, PAL.kontur, 1); rect(c, x + 1, y + 1, tw - 2, 12, PAL.rod1); rect(c, x + 1, y + 1, tw - 2, 1, PAL.rod0); rect(c, x + 1, y + 11, tw - 2, 2, PAL.rod2);
  for (let i = 3; i < tw - 4; i += 3) rect(c, x + i, y + 11, 2, 1, PAL.gul2);
  text(c, label, cx, y + 2, { align: 'c', color: PAL.vit, shadow: PAL.rod3 });
}
// framstegsmätare: rundad ränna, fyllnad i en ramp med glans
export function meter(c, x, y, w, h, f, col = 'gul') {
  const R = { gul: [PAL.gul0, PAL.gul1, PAL.gul2], gras: [PAL.gras0, PAL.gras1, PAL.gras3], rod: [PAL.rod0, PAL.rod1, PAL.rod2], kri: [PAL.kri0, PAL.kri1, PAL.kri2], vat: [PAL.vat0, PAL.vat1, PAL.vat3] }[col] || [PAL.gul0, PAL.gul1, PAL.gul2];
  x = Math.round(x); y = Math.round(y); w = Math.round(w);
  platta(c, x, y, w, h, PAL.kontur, 1); rect(c, x + 1, y + 1, w - 2, h - 2, PAL.tra4); rect(c, x + 1, y + 1, w - 2, 1, '#3a2018');
  const fw = Math.round((w - 2) * Math.max(0, Math.min(1, f)));
  if (fw > 0) { rect(c, x + 1, y + 1, fw, h - 2, R[1]); rect(c, x + 1, y + 1, fw, 1, R[0]); if (h > 4) rect(c, x + 1, y + h - 2, fw, 1, R[2]); if (h > 6) rect(c, x + 2, y + 2, fw - 3, 1, R[0]); if (fw > 3 && fw < w - 2) rect(c, x + fw, y + 1, 1, h - 2, R[2]); }
}
// liten skylt på kartan och i salen: pergament med mörk kant
export function tag(c, x, y, w, h, open = true) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w);
  rect(c, x + 1, y + h, w - 1, 1, PAL.skugga); platta(c, x, y, w, h, PAL.tra4, 1); rect(c, x + 1, y + 1, w - 2, h - 2, open ? PAL.pap0 : PAL.sten1); rect(c, x + 1, y + 1, w - 2, 1, open ? PAL.vit : PAL.sten0); rect(c, x + 1, y + h - 2, w - 2, 1, open ? PAL.pap2 : PAL.sten2);
}
// stjärna 6×5 (hjältens stjärnor i guld, uppdragens svårighet i glöd)
export function starS(c, x, y, on = true, guld = false) {
  const [h, m, l] = !on ? [PAL.pap3, PAL.pap3, PAL.pap3] : guld ? [PAL.gul1, PAL.gul2, PAL.gul3] : [PAL.glod0, PAL.glod1, PAL.glod2];
  rect(c, x + 2, y, 2, 1, m); rect(c, x, y + 1, 6, 1, m); rect(c, x + 1, y + 2, 4, 1, m); rect(c, x + 1, y + 3, 4, 1, l); rect(c, x, y + 4, 2, 1, l); rect(c, x + 4, y + 4, 2, 1, l); rect(c, x + 2, y + 1, 1, 1, h);
}
// liten klocka 9×9 för listorna
export function klocka(c, x, y) { platta(c, x, y, 9, 9, PAL.tra4); platta(c, x + 1, y + 1, 7, 7, PAL.vit, 1); rect(c, x + 7, y + 2, 1, 5, PAL.pap2); rect(c, x + 2, y + 7, 5, 1, PAL.pap2); rect(c, x + 4, y + 2, 1, 3, PAL.ink); rect(c, x + 4, y + 4, 2, 1, PAL.rod2); }

export { text, textW };
