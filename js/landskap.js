// Landskapen i Titta-vyn: himmel, fjärran, mellanled, mark och förgrund i parallax, ett per område
// (0 Björnbärsdalen, 1 Dimskogen, 2 Saltkusten, 3 Askbergen, 4 Frostfjällen). Marken börjar 92 rader ner.
import { spr, asc, ball, limb, lathe, box, kon, krona, gran, sten, tuva, blomma, A, R, TRA, STEN, GUL, ROD, GRAS, VAT, VIT, JORD, SAND, GLOD, PLUM, ICE, PINE, LOV, KRI, STAL } from './form.js';
export const SH = 184;
const TILE = 240, LH = 100;
const LAND = [
  { sky: [0x7cc4ec, 0x98d4f2, 0xb6e2f6, 0xd8f0f4], g: [0xa4d45c, 0x86c04a, 0x6aa840, 0x4c8a36], p: [0xe4b87c, 0xd0a064, 0xb4824c, 0x8e6038] },
  { sky: [0x90aeb0, 0xa6c0be, 0xbed2cc, 0xd8e4da], g: [0x86ac64, 0x6c9450, 0x527c44, 0x3c6238], p: [0xa89a78, 0x8e7e60, 0x72624a, 0x544636] },
  { sky: [0x6cbcec, 0x8cd0f4, 0xb0e2f8, 0xdcf4f8], g: [0xf8e8b8, 0xf0d8a0, 0xdcbc80, 0xbc9660], p: [0xf0d49c, 0xe2c084, 0xc8a062, 0xa07c48] },
  { sky: [0x5c3c58, 0x7c4c5e, 0xa46460, 0xd08a62], g: [0x8a7a74, 0x72625f, 0x5a4c4e, 0x423840], p: [0x7a6a68, 0x64565a, 0x4e4248, 0x382e38] },
  { sky: [0x2e4478, 0x46629c, 0x7294c2, 0xb4cce4], g: [0xffffff & VIT[0], 0xe8f0f8, 0xc8daec, 0xa0bcd8], p: [0xeef4fa, 0xd8e6f2, 0xb4cce2, 0x88a8c8] },
];
function sky(reg) {
  const S = LAND[reg].sky;
  return spr(`sky:${reg}`, TILE, SH, (P) => {
    [[0, 26], [26, 22], [48, 20], [68, SH - 68]].forEach(([y, h], i) => { P.rect(0, y, TILE, h, S[i]); if (i) for (let x = 0; x < TILE; x++) if ((x >> 1) % 2) P.px(x, y - 1, S[i]); });
    if (reg === 0 || reg === 2) { ball(P, 196, 20, 9, 9, [VIT[0], VIT[0], GUL[0], GUL[1]]); P.ram(0, 0, 0, 0, 0); }
    if (reg === 1) { P.ellips(180, 22, 11, 11, 0xd8e4da); P.ellips(180, 22, 8, 8, 0xeef2e4); }
    if (reg === 3) { P.ellips(60, 62, 16, 16, 0xe8a068); P.ellips(60, 62, 12, 12, 0xffc880); for (let i = 0; i < 20; i++) P.px(Math.floor(R(i, 1) * TILE), Math.floor(R(i, 2) * 40), i % 2 ? GLOD[0] : GLOD[1]); }
    if (reg === 4) { for (let i = 0; i < 44; i++) P.px(Math.floor(R(i, 1) * TILE), Math.floor(R(i, 2) * 46), i % 3 ? ICE[1] : VIT[0]);
      for (let x = 0; x < TILE; x++) { const t = x / TILE * Math.PI * 2, y = 14 + Math.round(Math.sin(t * 2) * 4 + Math.sin(t * 5) * 2), h = 9 + Math.round(Math.sin(t * 7) * 3); for (let k = 0; k < h; k++) P.px(x, y + k, k < 2 ? 0xc4f8dc : k < 5 ? KRI[0] : KRI[1], k < 5 ? 0.9 : 0.55); const y2 = y + 17 + Math.round(Math.sin(t * 3) * 3); for (let k = 0; k < 4; k++) P.px(x, y2 + k, 0xa8a4e0, 0.45); }
      ball(P, 200, 14, 6, 6, [VIT[0], VIT[0], ICE[0], ICE[1]]); }
  }, false);
}
// taggig bergskedja som går runt sömlöst: höjd via summerade toppar
function kedja(P, base, toppar, r, sno) {
  for (const [cx, h, hw] of toppar) for (const o of [-TILE, 0, TILE]) for (let y = 0; y < h; y++) {
    const a = Math.round(hw * (y + 1) / h + (y > 4 ? Math.sin(y * 0.9 + cx) * 1.6 : 0)), rd = Math.round(Math.sin(y * 0.35 + cx) * hw * 0.16);
    for (let x = -a; x <= a; x++) { const X = cx + x + o; if (X < 0 || X >= TILE) continue; let k = x < rd - a * 0.5 ? 1 : x < rd ? 0 : x < rd + a * 0.45 ? 2 : 3; if ((x * 3 + y * 7 + cx) % 17 === 0) k = Math.min(3, k + 1); const s = sno ? sno * h + Math.sin(x * 0.9 + cx) * 3 : 0; P.px(X, base - h + y, y < s ? (x < rd ? VIT[0] : ICE[1]) : r[k]); }
  }
}
function kullar(P, base, h, amp, r, s, prick) { for (let x = 0; x < TILE; x++) { const t = x / TILE * Math.PI * 2, y = Math.round(base - h - Math.sin(t * 2 + s) * amp - Math.sin(t * 5 + s * 2) * amp * 0.35), d = Math.cos(t * 2 + s) > 0; P.rect(x, y, 1, base - y, d ? r[1] : r[2]); P.rect(x, y, 1, 2, r[0]); if (prick) for (let k = y + 4; k < base; k += 5) if (A.hash(x >> 1, k, 3) < 0.12) P.rect(x, k, 1, 1, r[0]); } }
const snurr = (P, fn) => { for (const o of [0, -TILE, TILE]) fn(o); };
function farLayer(reg) {
  return spr(`far:${reg}`, TILE, LH, (P) => {
    if (reg === 0) {
      kedja(P, 84, [[30, 34, 40], [92, 26, 34], [150, 38, 44], [214, 28, 36]], [0xa8ccdc, 0x98c0d4, 0x84b0c8, 0x78a4be]); kullar(P, 92, 24, 5, [0xa0cc78, 0x84b862, 0x72a858], 1, true);
      for (let i = 0; i < 18; i++) krona(P, 8 + i * 13, 76 + Math.round(Math.sin(i * 2.1) * 4), 4.4, 4, [0x9cc870, 0x7cb45a, 0x68a050, 0x528c48, 0x467a42], i);
      const hx = 108; P.rect(hx, 62, 14, 12, VIT[1]); P.rect(hx + 10, 62, 4, 12, VIT[2]); for (let k = 0; k < 8; k++) P.rect(hx - 2 + k, 61 - k, 18 - k * 2, 1, k % 3 ? ROD[1] : ROD[2]); P.rect(hx + 3, 65, 3, 3, GUL[1]); P.rect(hx + 8, 67, 3, 7, TRA[3]);
      lathe(P, 172, 52, Array(20).fill(0).map((_, i) => 3 + i * 0.16), [VIT[0], VIT[1], VIT[2]]); kon(P, 172, 45, 7, 5, ROD); P.linje(163, 45, 181, 63, TRA[3]); P.linje(181, 45, 163, 63, TRA[3]); for (const [a, b] of [[162, 44], [177, 59], [177, 44], [162, 59]]) P.rect(a, b, 5, 4, VIT[0]);
    } else if (reg === 1) {
      for (let i = 0; i < 26; i++) gran(P, 4 + i * 9.3, 86, 30 + R(i, 3) * 16, [0xa4c0b8, 0x98b6ae, 0x8eaea8, 0x86a6a0, 0x7e9e9a]); for (let y = 66; y < 74; y += 3) for (let x = 0; x < TILE; x++) if (Math.sin(x / 11 + y) > 0.1) P.px(x, y, 0xe4ece4, 0.7);
      for (let i = 0; i < 18; i++) gran(P, 9 + i * 13.3, 92, 30 + R(i, 5) * 18, [0x7ca298, 0x6a9288, 0x5c867e, 0x527a74, 0x486e6a]);
    } else if (reg === 2) {
      P.rect(0, 58, TILE, 42, VAT[2]); P.rect(0, 58, TILE, 1, VAT[0]); P.rect(0, 59, TILE, 3, 0x56b0dc); P.rect(0, 76, TILE, 24, 0x4aa8d8); for (let i = 0; i < 60; i++) { const y = 61 + Math.floor(R(i, 1) * 28), l = 3 + Math.floor((y - 58) / 4), x = Math.floor(R(i, 2) * (TILE - 14)); P.rect(x, y, l, 1, i % 4 ? VAT[1] : VIT[0]); if (i % 3 === 0) P.rect(x + 1, y + 1, l - 1, 1, 0x2e84be); }
      sten(P, 150, 62, 44, 13, [0xc8c0b4, 0xa8a09a, 0x888084, 0x6c6670], 4); P.rect(132, 60, 38, 1, VIT[0]); lathe(P, 152, 28, Array(24).fill(0).map((_, i) => 3 + i * 0.09), [VIT[0], VIT[0], VIT[1], VIT[2]]); for (const y of [32, 40, 47]) lathe(P, 152, y, [3.5, 3.6, 3.7, 3.8], ROD); P.rect(147, 27, 10, 1, STAL[3]); P.rect(149, 22, 6, 5, GUL[1]); P.rect(149, 22, 2, 5, GUL[0]); kon(P, 152, 17, 5, 4.5, ROD); P.rect(152, 14, 1, 3, STAL[3]);
      P.rect(48, 66, 24, 4, TRA[2]); P.rect(48, 66, 24, 1, TRA[0]); P.rect(51, 70, 19, 1, TRA[4]); P.rect(60, 44, 1, 22, TRA[3]); for (let k = 0; k < 16; k++) { P.rect(61, 46 + k, 1 + Math.round(Math.sin(k / 16 * Math.PI) * 9), 1, k % 5 === 4 ? VIT[2] : VIT[0]); if (k > 4) P.rect(59 - Math.round((k - 4) * 0.5), 46 + k, Math.round((k - 4) * 0.5), 1, VIT[1]); } P.rect(61, 43, 5, 2, ROD[1]); P.rect(44, 71, 32, 1, VIT[0]);
    } else if (reg === 3) {
      kedja(P, 90, [[20, 44, 36], [74, 38, 30], [128, 58, 48], [186, 42, 34], [232, 36, 30]], [0x8c5c64, 0x74505e, 0x5e4256, 0x4c364c]);
      { const cx = 128, ty = 32; P.rect(cx - 5, ty, 10, 3, GLOD[1]); P.rect(cx - 4, ty, 8, 1, GUL[0]); let a = cx - 2, b = cx + 3; for (let y = 3; y < 50; y++) { a += Math.sin(y * 0.6) * 0.8 - 0.22; b += Math.sin(y * 0.5 + 2) * 0.8 + 0.3; P.rect(a, ty + y, y > 24 ? 3 : 2, 1, y % 4 ? GLOD[1] : GUL[1]); P.px(a + (y > 24 ? 3 : 2), ty + y, GLOD[2]); if (y > 6) P.rect(b, ty + y, 2, 1, y % 3 ? GLOD[2] : GLOD[1]); } for (const [x, y, r] of [[128, 25, 6], [134, 17, 8], [143, 9, 9], [155, 5, 8]]) ball(P, x, y, r, r * 0.7, [0xb08088, 0x94687a, 0x7a5068, 0x64405a]); }
      kedja(P, 92, [[50, 20, 24], [104, 16, 22], [168, 22, 26], [216, 17, 22]], [0x5e4656, 0x4e3a4c, 0x403040, 0x342838]);
    } else {
      kedja(P, 88, [[28, 50, 42], [88, 42, 36], [146, 56, 46], [206, 46, 40]], [0xa4bcd8, 0x88a4c8, 0x6886b2, 0x506c9a], 0.6); kedja(P, 92, [[58, 26, 30], [118, 24, 28], [178, 30, 32], [236, 24, 28]], [0xc8d8ea, 0xaac0dc, 0x86a2c8, 0x6c8ab4], 0.65);
      for (let i = 0; i < 20; i++) gran(P, 6 + i * 12, 92, 13 + R(i, 3) * 6, [0x8caac0, 0x6e90a8, 0x587c96, 0x4a6c88, 0x405f7a], true);
    }
  }, false);
}
function midLayer(reg) {
  return spr(`mid:${reg}`, TILE, LH, (P) => {
    if (reg === 0) {
      const trad = (x, h, s) => { limb(P, x, 95, x, 95 - h * 0.6, 2.6, 1.8, TRA.slice(0, 4)); P.linje(x, 95 - Math.round(h * 0.4), x + 6, 95 - Math.round(h * 0.62), TRA[3]); krona(P, x - 7, 95 - h * 0.74, 9, 8, LOV, s); krona(P, x + 8, 95 - h * 0.76, 9, 8, LOV.slice(1), s + 1); krona(P, x, 95 - h, 11, 10, LOV, s + 2); for (let i = 0; i < 5; i++) { const a = x - 11 + Math.floor(R(s, i + 60) * 22), b = 95 - Math.round(h * 0.7) - Math.floor(R(s, i + 70) * 14); P.rect(a, b, 2, 2, ROD[1]); P.px(a, b, ROD[0]); } };
      trad(26, 44, 1); trad(150, 48, 5);
      for (let x = 56; x < 122; x += 13) { P.rect(x, 80, 3, 15, TRA[1]); P.rect(x, 80, 1, 15, TRA[0]); P.rect(x + 2, 80, 1, 15, TRA[3]); P.rect(x, 79, 3, 1, TRA[0]); } for (const y of [84, 89]) { P.rect(54, y, 70, 2, TRA[2]); P.rect(54, y, 70, 1, TRA[1]); }
      for (let i = 0; i < 6; i++) { const x = 62 + i * 11; ball(P, x, 91, 6, 5, LOV.slice(1, 5)); for (let k = 0; k < 4; k++) { P.px(x - 3 + k * 2, 88 + (k * 3) % 5, 0x7a4ca8); P.px(x - 3 + k * 2, 87 + (k * 3) % 5, 0xa874d0); } }
      for (let x = 184; x < 232; x++) { const h = 13 + (x * 7) % 5; P.rect(x, 95 - h, 1, h, x % 3 ? GUL[1] : GUL[2]); P.rect(x, 95 - h, 1, 3, x % 2 ? GUL[0] : GUL[1]); if (x % 4 === 0) P.px(x, 95 - 4, GUL[3]); } P.rect(204, 66, 2, 28, TRA[3]); P.rect(196, 72, 18, 2, TRA[2]); P.rect(199, 71, 12, 11, BLA_); P.rect(199, 71, 3, 11, 0x5a90dc); ball(P, 205, 66, 4.4, 4, [GUL[0], GUL[1], GUL[2], GUL[3]]); P.rect(199, 62, 12, 2, TRA[2]); P.rect(202, 58, 6, 4, TRA[1]); P.px(203, 66, TRA[4]); P.px(206, 66, TRA[4]);
    } else if (reg === 1) {
      const stam = (x, w, s) => { for (let y = 0; y < 96; y++) { const ww = w + Math.max(0, y - 84) * 0.5; for (let k = 0; k < ww; k++) { const t = k / ww; P.px(x - Math.floor((ww - w) / 2) + k, y, t < 0.2 ? 0x8a7a5e : t < 0.55 ? 0x66583f : t < 0.8 ? 0x4c4032 : 0x382e28); } if (A.hash(s, y >> 2, 3) < 0.3) P.rect(x + 2 + (y % 3), y, 1, 3, 0x382e28); } for (let i = 0; i < 6; i++) { P.rect(x, 50 + i * 7, 3, 3, GRAS[3]); P.px(x, 50 + i * 7, GRAS[1]); } for (let i = 0; i < 2; i++) { const y = 62 + i * 14; P.rect(x + w - 1, y, 5, 2, 0xe0a060); P.rect(x + w - 1, y, 5, 1, 0xffd8a0); P.rect(x + w, y + 2, 3, 1, 0x9a6438); } };
      gran(P, 52, 95, 62, PINE); gran(P, 200, 95, 70, PINE); gran(P, 82, 95, 40, PINE.slice(0)); stam(20, 9, 1); stam(140, 11, 2); gran(P, 172, 95, 44, PINE);
      for (let x = 0; x < TILE; x++) { const h = Math.round(9 + Math.sin(x / 7) * 4 + Math.sin(x / 23 * 2) * 5); if (h > 0) P.rect(x, 0, 1, h, 0x3e6e5c); if (h > 3) P.rect(x, 0, 1, h - 3, 0x2a5046); if (x % 3 === 0) P.rect(x, h, 1, 2, 0x5a8a74); }
      for (const [x, s] of [[102, 1.3], [112, 0.8], [226, 1.1]]) { P.rect(x - 1, 86, 3, 9, VIT[1]); P.rect(x - 1, 86, 1, 9, VIT[0]); ball(P, x + 0.5, 85, 6 * s, 4.4 * s, ROD, { y1: 86 }); P.rect(x - 3, 82, 2, 2, VIT[0]); P.rect(x + 2, 83, 2, 2, VIT[0]); } for (let i = 0; i < 9; i++) ball(P, 8 + i * 27, 93, 9, 4, [0x7ca262, 0x5e8a4c, 0x4a7440, 0x385c36]);
      for (let i = 0; i < 6; i++) { const x = Math.floor(R(i, 9) * 200), y = 76 + i * 3; P.rect(x, y, 34, 1, 0xe8f0e8, 0.55); P.rect(x + 4, y + 1, 26, 1, 0xe8f0e8, 0.4); P.px(20 + i * 37, 44 + (i * 17) % 30, GUL[0]); P.px(21 + i * 37, 44 + (i * 17) % 30, 0xd8f4a0); }
    } else if (reg === 2) {
      for (let x = 0; x < TILE; x++) { const y = 88 + Math.round(Math.sin(x / TILE * Math.PI * 6) * 1.5); P.rect(x, y - 1, 1, 1, VIT[0]); P.rect(x, y, 1, 2, VAT[0]); P.rect(x, y + 2, 1, 8, 0xe2c890); }
      sten(P, 30, 95, 34, 19, STEN, 1); sten(P, 48, 95, 20, 11, STEN, 2); sten(P, 128, 95, 26, 13, STEN, 5); for (const x of [16, 36, 122]) { P.rect(x, 93, 9, 1, VIT[0]); tuva(P, x + 6, 84); }
      const palm = (x) => { let px = x; for (let y = 0; y < 38; y++) { px = x + Math.round(Math.sin(y / 38 * 1.5) * 8); P.rect(px, 95 - y, 4, 1, y % 5 === 0 ? TRA[3] : TRA[1]); P.px(px, 95 - y, TRA[0]); P.px(px + 3, 95 - y, TRA[3]); } for (const [dx, dy] of [[-16, 2], [-13, -7], [-3, -11], [9, -9], [17, -1], [15, 8], [-12, 9]]) for (let i = 0; i <= 14; i++) { const t = i / 14, X = px + 2 + dx * t, Y = 57 + dy * t + t * t * 5; P.rect(X, Y, 2, 3 - Math.round(t * 1.5), t < 0.4 ? GRAS[3] : GRAS[2]); P.px(X, Y, GRAS[0]); if (i % 2) P.px(X, Y + 3, GRAS[4]); } ball(P, px + 1, 60, 2.2, 2.2, TRA.slice(1)); ball(P, px + 5, 61, 2.2, 2.2, TRA.slice(1)); }; palm(88); palm(196);
      limb(P, 150, 93, 178, 91, 2, 1.6, [0xe8d4b4, 0xc8ac88, 0x9c8264, 0x745e4c]); P.linje(166, 91, 172, 85, 0x9c8264); asc(P, 214, 88, ['..R..', 'RRrRR', '.RRR.', '.R.R.']); ball(P, 110, 92.6, 3, 2.4, [VIT[0], 0xf6aab8, 0xdc7890]);
      box(P, 220, 82, 13, 13, TRA); P.linje(221, 83, 231, 93, TRA[3]); P.linje(231, 83, 221, 93, TRA[3]);
    } else if (reg === 3) {
      const nal = (x, h, w, s) => { for (let y = 0; y < h; y++) { const a = Math.round(w * (0.25 + 0.75 * y / h) + Math.sin(y * 0.8 + s) * 1.2); for (let k = -a; k < a; k++) P.px(x + k, 95 - h + y, k < -a * 0.5 ? 0x84727a : k < a * 0.1 ? 0x64545e : k < a * 0.6 ? 0x4c3e4a : 0x382c38); } for (let y = Math.round(h * 0.4); y < h; y += 1) if ((y + s) % 9 < 6) P.px(x + Math.round(Math.sin(y * 0.7) * 2), 95 - h + y, y % 2 ? GLOD[1] : GLOD[2]); };
      nal(18, 44, 8, 1); nal(36, 26, 7, 2); nal(118, 52, 9, 3); nal(136, 30, 8, 4); nal(208, 40, 8, 5);
      const dod = (x) => { limb(P, x, 95, x + 2, 66, 2.4, 1.2, [0x6a5450, 0x4c3a3e, 0x382a32, 0x281e28]); for (const [a, b, c, d] of [[1, 78, -9, 66], [2, 72, 12, 60], [2, 68, -3, 54], [-5, 70, -11, 72], [8, 64, 14, 66]]) P.linje(x + a, b, x + c, d, 0x4c3a3e); }; dod(70); dod(176);
      for (let x = 84; x < 106; x++) { P.rect(x, 91 + Math.round(Math.sin(x) * 0.6), 1, 4, GLOD[1]); P.px(x, 91 + Math.round(Math.sin(x) * 0.6), GUL[0]); if (x % 4 === 0) P.rect(x, 93, 2, 1, GLOD[2]); } sten(P, 82, 95, 10, 6, [0x84727a, 0x64545e, 0x4c3e4a, 0x382c38]); sten(P, 108, 95, 10, 7, [0x84727a, 0x64545e, 0x4c3e4a, 0x382c38], 3);
      for (let i = 0; i < 18; i++) { P.px(Math.floor(R(i, 9) * TILE), 40 + Math.floor(R(i, 10) * 46), GLOD[i % 2]); }
    } else {
      for (const [x, h] of [[14, 50], [38, 34], [132, 54], [156, 36], [226, 44]]) { P.ellips(x + 3, 94, 9, 2, ICE[1]); gran(P, x, 95, h, PINE, true); }
      { const x = 74, y = 66; P.rect(x, y + 10, 36, 19, TRA[2]); for (let k = 0; k < 19; k += 4) { P.rect(x, y + 10 + k, 36, 1, TRA[1]); P.rect(x, y + 13 + k, 36, 1, TRA[3]); } P.rect(x - 1, y + 10, 3, 19, TRA[1]); P.rect(x + 34, y + 10, 3, 19, TRA[3]); for (let k = 0; k < 13; k++) { P.rect(x - 5 + k, y + 10 - k, 46 - k * 2, 1, k < 2 ? ICE[2] : k < 4 ? ICE[1] : VIT[0]); P.rect(x + 26, y + 10 - k, Math.max(0, 15 - k), 1, k < 2 ? ICE[3] : ICE[1]); } P.rect(x + 27, y - 7, 6, 9, STEN[2]); P.rect(x + 27, y - 7, 2, 9, STEN[1]); P.rect(x + 26, y - 8, 8, 2, VIT[0]); for (const [a, b, r] of [[31, -12, 2], [33, -17, 3], [37, -23, 3.6]]) ball(P, x + a, y + b, r, r * 0.8, [VIT[0], ICE[0], ICE[1], ICE[2]]); for (const a of [6, 24]) { P.rect(x + a, y + 15, 7, 7, TRA[4]); P.rect(x + a + 1, y + 16, 5, 5, GUL[1]); P.rect(x + a + 1, y + 16, 3, 3, GUL[0]); P.rect(x + a + 3, y + 16, 1, 5, TRA[4]); P.rect(x + a - 1, y + 22, 9, 1, VIT[0]); } P.rect(x + 15, y + 16, 7, 13, TRA[4]); P.rect(x + 16, y + 17, 5, 12, TRA[3]); P.px(x + 19, y + 23, GUL[0]); }
      for (const x of [190, 204]) { P.rect(x, 78, 1, 17, TRA[4]); P.rect(x - 2, 76, 5, 2, ROD[2]); P.rect(x - 1, 78, 4, 5, GUL[0]); P.rect(x, 79, 1, 3, VIT[0]); } for (let i = 0; i < 9; i++) ball(P, 12 + i * 28, 95, 14, 3.4, [VIT[0], 0xeef4fa, ICE[0], ICE[1]]);
    }
  }, false);
}
const BLA_ = 0x3d6cb8;
function groundLayer(reg) {
  const { g, p } = LAND[reg], GH = SH - 92, W = 120;
  return spr(`gnd:${reg}`, W, GH, (P) => {
    // bakre remsa, väg med taggiga kanter, främre remsa
    for (let y = 0; y < GH; y++) for (let x = 0; x < W; x++) {
      const e1 = 13 + Math.round(Math.sin(x / W * Math.PI * 4) * 1.4 + A.hash(x >> 1, 1, 2) * 2), e2 = 71 + Math.round(Math.sin(x / W * Math.PI * 6 + 1) * 1.6 + A.hash(x >> 1, 2, 2) * 2), n = A.hash(x >> 1, y >> 1, 7), m = A.hash(x >> 2, y >> 1, 8);
      let c; if (y < e1 || y > e2) c = y === e1 - 1 ? g[3] : n < 0.08 ? g[0] : m > 0.88 ? g[2] : g[1]; else c = y === e1 ? p[3] : y === e1 + 1 || y === e2 ? p[2] : y === e2 - 1 ? p[2] : n < 0.05 ? p[0] : m > 0.93 ? p[2] : y < 30 ? p[1] : p[0]; if (y > e2 + 1 && y > GH - 9 && m > 0.6) c = g[2];
      P.px(x, y, c);
    }
    // hjulspår och stenar på vägen
    for (const y of [27, 49]) for (let x = 0; x < W; x++) { if (A.hash(x >> 2, y, 9) < 0.72) { P.px(x, y + Math.round(Math.sin(x / W * Math.PI * 4)), p[2]); if (x % 3) P.px(x, y + 1 + Math.round(Math.sin(x / W * Math.PI * 4)), p[1]); } }
    const S = reg === 3 ? [0x8c7a7c, 0x6c5c62, 0x4e4048, 0x382c38] : reg === 4 ? [VIT[0], ICE[1], ICE[2], ICE[3]] : reg === 2 ? [0xfff0d0, 0xd8c098, 0xb09468, 0x8a7050] : STEN;
    for (let i = 0; i < 9; i++) { const x = 5 + Math.floor(R(reg + 3, i) * 108), y = 20 + Math.floor(R(reg + 5, i) * 46); P.rect(x - 2, y, 5, 1, p[3], 0.6); sten(P, x, y, 4 + (i % 2) * 2, 3, S, i); }
    // växtlighet efter område
    for (let i = 0; i < 16; i++) {
      const x = 3 + Math.floor(R(reg + 7, i) * 112), y = i % 2 ? 4 + Math.floor(R(reg + 9, i) * 7) : 77 + Math.floor(R(reg + 9, i) * 13);
      if (reg === 0) { if (i % 3) tuva(P, x, y); else blomma(P, x, y, [VIT[0], ROD[0], 0xa874d0, GUL[0]][i % 4]); }
      else if (reg === 1) { if (i % 3) tuva(P, x, y, [0x9cc070, 0x7ca25a, 0x5e8a4c, 0x3c6238]); else { P.px(x, y, VIT[1]); P.rect(x - 1, y - 1, 3, 1, ROD[1]); P.px(x, y - 2, ROD[0]); } }
      else if (reg === 2) { if (i % 3 === 0) asc(P, x, y - 2, ['.rR.', 'rRRq']); else if (i % 3 === 1) tuva(P, x, y, [0xb8c870, 0x98ac58, 0x788c48, 0x5c7040]); else { P.rect(x, y, 2, 1, VIT[0]); P.px(x, y - 1, 0xf6aab8); } }
      else if (reg === 3) { if (i % 3 === 0) { P.linje(x, y, x + 5, y + 2, GLOD[2]); P.linje(x + 2, y + 1, x + 4, y - 1, GLOD[1]); P.px(x + 2, y + 1, GUL[1]); } else { P.px(x, y, g[3]); P.px(x + 1, y - 1, g[0]); P.px(x + 2, y, g[3]); } }
      else { if (i % 3 === 0) { P.rect(x, y, 6, 1, g[2]); P.rect(x + 1, y - 1, 4, 1, VIT[0]); } else if (i % 3 === 1) { P.px(x, y, ICE[3]); P.px(x + 2, y + 1, ICE[3]); P.px(x + 4, y, ICE[3]); } else { P.px(x, y - 1, 0xb8d0e8); P.px(x, y, VIT[0]); } }
    }
  }, false);
}
function clouds(reg) {
  return spr(`moln:${reg}`, 260, 50, (P) => {
    const col = reg === 3 ? [0xb07880, 0x8e6070, 0x744c62] : reg === 1 ? [0xeef4ee, 0xd4e0da, 0xb8cac6] : reg === 4 ? [0x8ca8d0, 0x6c8abc, 0x5472a6] : [0xffffff & VIT[0], 0xf0f4f4, 0xc8e0ee];
    for (const [x, y, s] of [[10, 20, 1], [104, 34, 1.3], [196, 16, 0.8]]) { for (const [a, b, r] of [[8, 0, 6], [18, -4, 8], [29, -1, 6.6], [37, 2, 4]]) ball(P, x + a * s, y + b * s, r * s, r * 0.72 * s, [col[0], col[0], col[1], col[2]], { y1: y + 2 }); P.rect(x + 3, y + 2, Math.round(37 * s), 1, col[2]); }
  }, false);
}
export function drawLand(c, x0, y0, w, reg, scroll, t) {
  const lay = (im, spd, y, drift = 0) => { const off = ((Math.floor(scroll * spd + drift) % im.width) + im.width) % im.width; for (let x = -off; x < w; x += im.width) c.drawImage(im, Math.round(x0 + x), y0 + y); };
  lay(sky(reg), 0, 0); lay(clouds(reg), 0.08, 2, t * 2); lay(farLayer(reg), 0.2, 0); lay(midLayer(reg), 0.5, 0); lay(groundLayer(reg), 1, 92);
}
void [snurr, PLUM, SAND, JORD];
