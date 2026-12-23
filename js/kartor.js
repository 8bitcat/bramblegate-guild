// Kartorna: hemlandet på pergament med riktiga landskap (skog, berg, fält, kust, stad) och Frostfjällen.
import { spr, asc, ball, limb, lathe, box, kon, krona, gran, sten, tuva, blomma, A, R, K, TRA, PAP, STEN, STAL, GUL, ROD, GRAS, VAT, VIT, JORD, SAND, GLOD, PLUM, BLA, ICE, PINE, LOV, KRI } from './form.js';
export const MAP_H = 240;
// områdenas mittpunkter och platser i normaliserade koordinater (0–1)
export const MAP_REG = {
  vale: { c: [0.42, 0.72], spots: [[0.22, 0.8], [0.6, 0.86], [0.3, 0.62], [0.55, 0.66], [0.18, 0.9], [0.68, 0.76]] },
  mist: { c: [0.2, 0.32], spots: [[0.12, 0.22], [0.28, 0.18], [0.16, 0.44], [0.32, 0.36], [0.08, 0.34], [0.36, 0.26]] },
  salt: { c: [0.8, 0.66], spots: [[0.84, 0.48], [0.9, 0.62], [0.82, 0.8], [0.74, 0.92], [0.92, 0.38], [0.78, 0.56]] },
  ash: { c: [0.68, 0.22], spots: [[0.56, 0.14], [0.7, 0.1], [0.84, 0.2], [0.62, 0.3], [0.5, 0.24], [0.78, 0.32]] },
  // 1.1: Frostfjällen har en egen kartsida (frostMapBg); på huvudkartan går grupperna till norra passet
  frost: { c: [0.5, 0.42], spots: [[0.24, 0.3], [0.5, 0.18], [0.78, 0.26], [0.3, 0.58], [0.7, 0.56], [0.52, 0.72], [0.16, 0.76], [0.84, 0.78]] },
};
export const TOWN = [0.46, 0.5];
export const FROST_GATE = [0.45, 0.07];      // norra passet på huvudkartan
export const FROST_ENTRY = [0.5, 0.97];      // där passet kommer in på Frostfjällens karta

// ett berg med ljus sida, skuggsida, åsar och ev. snö eller lava
function berg(P, cx, base, h, hw, r, o = {}) {
  for (let y = 0; y < h; y++) {
    const t = (y + 1) / h, jag = Math.round(Math.sin(y * 1.7 + cx) * 1.2), a = Math.round(hw * t) + (y > 3 ? jag : 0), ridge = Math.round(Math.sin(y * 0.55 + cx) * hw * 0.12);
    for (let x = -a; x <= a; x++) {
      let k = x < ridge - a * 0.45 ? 1 : x < ridge ? 0 : x < ridge + a * 0.5 ? 2 : 3; if ((x * 3 + y * 5 + cx) % 13 === 0) k = Math.min(3, k + 1);
      let col = r[k]; const sno = o.sno ? o.sno * h + Math.sin(x * 1.3 + cx) * 2.5 : 0; if (y < sno) col = x < ridge ? VIT[0] : ICE[1]; P.px(cx + x, base - h + y, col);
    }
  }
  if (o.lava) { P.rect(cx - 2, base - h, 5, 2, GLOD[1]); P.rect(cx - 1, base - h, 2, 1, GUL[0]); let x = cx; for (let y = 2; y < h * 0.7; y++) { x += Math.round(Math.sin(y * 1.1 + cx) * 0.9); P.px(x, base - h + y, y % 3 ? GLOD[2] : GLOD[1]); } ball(P, cx + 1, base - h - 4, 3, 2.2, [STEN[0], STEN[1], STEN[2]]); ball(P, cx + 4, base - h - 8, 3.6, 2.6, [STEN[0], STEN[1], STEN[2]]); }
}
function pergament(P, w, H, r) {
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { const wob = Math.round(Math.sin(x / 9) + Math.sin(y / 7)), e = Math.min(x, y, w - 1 - x, H - 1 - y) - wob * 0.5; P.px(x, y, e < 2 ? r[3] : e < 4 ? r[2] : A.hash(x >> 2, y >> 2, 1) < 0.05 ? r[2] : A.hash(x >> 3, y >> 2, 3) < 0.05 ? r[0] : r[1]); }
}
// mjuk stig: ljus grusväg med mörk kant
function stig(P, X, Y, a, b, c, s = 1) { const n = 160, pt = []; for (let i = 0; i <= n; i++) { const t = i / n; pt.push([X(a[0] + (b[0] - a[0]) * t + Math.sin(t * 6) * 0.015 * s), Y(a[1] + (b[1] - a[1]) * t)]); } for (const [x, y] of pt) P.rect(x - 1, y, 4, 2, c[1]); for (const [x, y] of pt) P.rect(x, y, 2, 1, c[0]); }
const hus = (P, x, y, tak, v = 0) => {   // stadshus 11×13 med gavel
  P.rect(x + 1, y + 6, 9, 7, VIT[1]); P.rect(x + 1, y + 6, 2, 7, VIT[0]); P.rect(x + 8, y + 6, 2, 7, VIT[2]); P.rect(x + 1, y + 9, 9, 1, TRA[2]); for (let k = 0; k < 6; k++) { P.rect(x + k, y + 5 - k, 11 - k * 2, 1, tak[1]); P.px(x + k, y + 5 - k, tak[0]); P.rect(x + 6, y + 5 - k, Math.max(0, 5 - k), 1, tak[2]); } P.rect(x, y + 6, 11, 1, tak[3]); P.rect(x + 5, y + 10, 2, 3, TRA[3]); P.px(x + 3, y + 8, GUL[1]); P.px(x + 8, y + 8, GUL[1]); if (v) { P.rect(x + 8, y - 1, 2, 4, STEN[2]); P.px(x + 8, y - 1, STEN[1]); }
};
export function mapBg(w) {
  return spr('map:' + w, w, MAP_H, (P) => {
    const H = MAP_H, X = (f) => Math.round(f * w), Y = (f) => Math.round(f * H);
    pergament(P, w, H, PAP);
    // marken: gräsland, skogsmark och askmark i mjuka öar, med taggig kant mot pergamentet
    const kust = (y) => X(0.88 - 0.12 * Math.sin(y / H * 3.2) - 0.08 * Math.max(0, Math.min(1, (y / H - 0.42) * 8)) + Math.sin(y / 5) * 0.008 + Math.sin(y / 11) * 0.01);
    const o = [[0.4, 0.76, 0.42, 0.22, GRAS[1], 0x9acc58, GRAS[2]], [0.22, 0.31, 0.24, 0.25, 0x5e9440, 0x74a84c, GRAS[3]], [0.68, 0.24, 0.27, 0.19, 0x8a766a, 0x9c8878, 0x6e5e58], [0.46, 0.5, 0.2, 0.09, GRAS[1], 0x9acc58, GRAS[2]]];
    for (const [cx, cy, rx, ry, c, l, d] of o) for (let y = 6; y < H - 6; y++) for (let x = 6; x < w - 6; x++) { const n = Math.sin(x / 7 + cx * 9) * 0.05 + Math.sin(y / 6 + cy * 7) * 0.05 + A.hash(x >> 1, y >> 1, 4) * 0.05, q = Math.hypot((x / w - cx) / rx, (y / H - cy) / ry) + n; if (q < 1.02) { const h = A.hash(x >> 1, y >> 1, 6); P.px(x, y, q > 0.98 ? d : h < 0.07 ? l : h > 0.94 ? d : c); } }
    // havet: strand, skum, tre djup och vågor
    for (let y = 3; y < H - 3; y++) { const e = kust(y); for (let x = e - 5; x < w - 3; x++) { const d = x - e; P.px(x, y, d < -2 ? SAND[0] : d < 0 ? SAND[1] : d < 1 ? VIT[0] : d < 3 ? VAT[0] : d < 9 ? VAT[1] : d < 22 ? 0x54b0da : VAT[2]); } }
    for (let i = 0; i < 46; i++) { const y = 8 + Math.floor(R(i, 1) * (H - 16)), e = kust(y) + 5, x = e + Math.floor(R(i, 2) * (w - 12 - e)); if (x < w - 10) { P.rect(x, y, 4, 1, VAT[0]); P.px(x + 1, y - 1, VAT[0]); P.px(x + 2, y - 1, VAT[0]); P.rect(x, y + 1, 4, 1, VAT[2]); } }
    { const sx = w - 20, sy = Y(0.83); P.rect(sx, sy, 13, 3, TRA[2]); P.rect(sx, sy, 13, 1, TRA[0]); P.rect(sx + 1, sy + 3, 11, 1, TRA[4]); P.rect(sx + 6, sy - 12, 1, 12, TRA[3]); for (let k = 0; k < 9; k++) P.rect(sx + 7, sy - 11 + k, 1 + Math.round(Math.sin(k / 9 * Math.PI) * 5), 1, k % 4 === 3 ? ROD[1] : VIT[0]); P.rect(sx - 1, sy + 4, 15, 1, VIT[0]); }
    // stigar från staden
    const G2 = [0xecd09a, 0xb08a58]; for (const [k, r] of Object.entries(MAP_REG)) if (k !== 'frost' && k !== 'salt') stig(P, X, Y, TOWN, r.c, G2); stig(P, X, Y, TOWN, [0.73, 0.6], G2); stig(P, X, Y, TOWN, FROST_GATE, G2);
    // fälten i Björnbärsdalen: vete, kål och träda med häckar, en gård och en kvarn
    for (let i = 0; i < 14; i++) {
      const c = i % 4, rr = Math.floor(i / 4), x = X(0.1 + c * 0.14 + (rr % 2) * 0.02), y = Y(0.635 + rr * 0.078), fw = X(0.115), fh = 13, t = (i * 7) % 3; if ((c === 2 && rr === 0) || (c === 1 && rr === 2)) continue;
      const f = t === 0 ? [GUL[0], GUL[1], GUL[2]] : t === 1 ? [GRAS[0], GRAS[2], GRAS[3]] : [JORD[0], JORD[1], JORD[2]];
      P.rect(x - 1, y - 1, fw + 2, fh + 2, GRAS[3]); P.rect(x, y, fw, fh, f[1]); for (let yy = y + 1; yy < y + fh; yy += 3) { P.rect(x, yy, fw, 1, f[2]); for (let xx = x + (yy % 2); xx < x + fw; xx += 3) P.px(xx, yy - 1, f[0]); }
      if (t === 0) for (let k = 0; k < 2; k++) { P.rect(x + 5 + k * 9, y + 4, 3, 4, GUL[2]); P.rect(x + 5 + k * 9, y + 4, 2, 2, GUL[0]); }
    }
    hus(P, X(0.4), Y(0.615), ROD, 1); { const kx = X(0.3), ky = Y(0.79); lathe(P, kx, ky, [3, 3, 3.5, 3.5, 4, 4, 4.5, 4.5, 5, 5, 5.5], [VIT[0], VIT[1], VIT[2], TRA[1]]); kon(P, kx, ky - 5, 5, 4.5, ROD); P.linje(kx - 7, ky - 7, kx + 7, ky + 5, TRA[3]); P.linje(kx + 7, ky - 7, kx - 7, ky + 5, TRA[3]); for (const [a, b] of [[-7, -7], [4, 3], [4, -7], [-7, 3]]) P.rect(kx + a, ky + b, 4, 3, VIT[0]); P.rect(kx - 1, ky + 7, 2, 4, TRA[3]); }
    for (let i = 0; i < 9; i++) krona(P, X(0.07 + R(i, 30) * 0.62), Y(0.94 - R(i, 31) * 0.03), 4, 3.6, LOV, i);
    for (let i = 0; i < 16; i++) tuva(P, X(0.08 + R(i, 32) * 0.6), Y(0.62 + R(i, 33) * 0.33));
    // Dimskogen: gran och löv i djupordning, en glänta med tjärn, svampar och dimslöjor
    { const tx = X(0.2), ty = Y(0.38); P.ellips(tx, ty, 9, 4, 0x3e6e4a); P.ellips(tx, ty, 8, 3, 0x4f9d9a); P.rect(tx - 5, ty - 1, 6, 1, KRI[0]); P.rect(tx, ty + 1, 5, 1, KRI[0]); }
    const tr = []; for (let i = 0; i < 52; i++) { const x = X(0.05 + R(i, 4) * 0.36), y = Y(0.13 + R(i, 5) * 0.4); if (Math.hypot((x / w - 0.22) / 0.21, (y / H - 0.33) / 0.22) > 1 || Math.hypot((x - X(0.2)) / 13, (y - Y(0.39)) / 9) < 1) continue; tr.push([x, y, i]); }
    tr.sort((a, b) => a[1] - b[1]).forEach(([x, y, i]) => { P.rect(x - 4, y - 1, 9, 2, 0x4a7a38); if (i % 3) gran(P, x, y, 13 + (i % 4) * 2, PINE); else { P.rect(x, y - 4, 2, 4, TRA[3]); krona(P, x + 1, y - 7, 5, 4.6, LOV.slice(1), i); } });
    for (let i = 0; i < 8; i++) { const x = X(0.05 + R(i, 6) * 0.26), y = Y(0.16 + R(i, 7) * 0.34), l = 14 + Math.floor(R(i, 8) * 12); P.rect(x + 2, y, l - 5, 1, VIT[0], 0.7); P.rect(x, y + 1, l, 1, VIT[0], 0.6); P.rect(x + 4, y + 2, l - 3, 1, VIT[0], 0.45); }
    // Askbergen: bakre och främre kedja, två vulkaner
    const AR = [0xe0ccb4, 0xb8a290, 0x786870, 0x4e424c]; [[0.55, 0.19, 22, 14, 0], [0.67, 0.18, 30, 17, 1], [0.79, 0.21, 24, 14, 0], [0.52, 0.29, 18, 12, 0], [0.61, 0.28, 24, 15, 0], [0.74, 0.31, 28, 16, 1]].forEach(([x, y, h, hw, l]) => { berg(P, X(x), Y(y), h, hw, AR, { lava: l }); });
    for (let i = 0; i < 14; i++) sten(P, X(0.48 + R(i, 40) * 0.36), Y(0.33 + R(i, 41) * 0.045), 4 + i % 3, 3, AR, i); for (let i = 0; i < 5; i++) { const x = X(0.5 + R(i, 42) * 0.3), y = Y(0.35 + R(i, 43) * 0.02); P.rect(x, y - 4, 1, 5, PLUM[1]); P.px(x + 1, y - 3, PLUM[1]); P.px(x - 1, y - 5, PLUM[1]); }
    // norra passet: snöiga klippor och en öppning
    { const gx = X(FROST_GATE[0]), gy = Y(FROST_GATE[1]); berg(P, gx - 13, gy + 7, 17, 10, STEN.slice(0, 4), { sno: 0.55 }); berg(P, gx + 14, gy + 7, 17, 10, STEN.slice(0, 4), { sno: 0.55 }); P.rect(gx - 4, gy + 1, 9, 7, ICE[1]); P.rect(gx - 3, gy, 7, 8, VIT[0]); }
    // fyren på udden
    { const lx = X(0.875), ly = Y(0.44); sten(P, lx + 3, ly + 19, 22, 8, STEN, 3); lathe(P, lx + 3, ly, [3, 3, 3, 3, 3.4, 3.4, 3.4, 3.4, 3.8, 3.8, 3.8, 4, 4, 4], [VIT[0], VIT[1], VIT[2]]); for (const y of [3, 9]) lathe(P, lx + 3, ly + y, y === 3 ? [3, 3.4, 3.4] : [3.8, 3.8, 4], ROD); P.rect(lx - 1, ly - 1, 9, 1, STAL[3]); P.rect(lx + 1, ly - 5, 5, 4, GUL[1]); P.rect(lx + 1, ly - 5, 2, 4, GUL[0]); kon(P, lx + 3.5, ly - 9, 4, 4, ROD); P.rect(lx - 7, ly - 4, 6, 1, GUL[0], 0.7); P.rect(lx - 9, ly - 3, 8, 1, GUL[0], 0.5); }
    for (const [x, y] of [[0.79, 0.52], [0.7, 0.73], [0.71, 0.86]]) { sten(P, X(x), Y(y), 6, 4, STEN, 2); }
    // staden Bramblegate: mur med torn och port, hus med röda och blå tak, björnbärssnår
    { const tx = X(TOWN[0]), ty = Y(TOWN[1]); P.skugga(tx, ty + 13, 26, 3); hus(P, tx - 16, ty - 14, ROD, 1); hus(P, tx + 6, ty - 14, [BLA[0], BLA[1], BLA[2], BLA[3]]); hus(P, tx - 5, ty - 19, ROD); hus(P, tx - 10, ty - 8, GLOD); hus(P, tx + 1, ty - 9, ROD, 1);
      P.rect(tx - 20, ty + 2, 40, 11, STEN[1]); for (let y = 0; y < 11; y += 3) { P.rect(tx - 20, ty + 2 + y, 40, 1, STEN[2]); for (let x = (y % 2) * 3; x < 40; x += 7) P.rect(tx - 20 + x, ty + 2 + y, 1, 3, STEN[2]); } for (let i = 0; i < 40; i += 5) { P.rect(tx - 20 + i, ty - 1, 3, 3, STEN[1]); P.rect(tx - 20 + i, ty - 1, 3, 1, STEN[0]); } P.rect(tx - 20, ty + 12, 40, 1, STEN[3]);
      for (const x of [tx - 24, tx + 17]) { lathe(P, x + 4, ty - 5, Array(18).fill(4), STEN.slice(0, 4)); P.rect(x - 1, ty - 7, 10, 2, STEN[1]); P.rect(x - 1, ty - 7, 10, 1, STEN[0]); kon(P, x + 4, ty - 14, 7, 5.5, ROD); P.rect(x + 3, ty, 2, 3, PLUM[2]); P.rect(x + 4, ty - 18, 1, 4, TRA[3]); P.rect(x + 5, ty - 18, 4, 2, KRI[1]); }
      P.rect(tx - 5, ty + 1, 10, 12, STEN[2]); P.rect(tx - 5, ty + 1, 10, 1, STEN[0]); P.rect(tx - 3, ty + 5, 6, 8, TRA[3]); P.rect(tx - 2, ty + 4, 4, 1, TRA[3]); P.rect(tx - 3, ty + 5, 1, 8, TRA[1]); P.rect(tx, ty + 4, 1, 9, TRA[4]); for (const x of [-14, -9, 9, 14]) { P.ellips(tx + x, ty + 12, 2, 1, GRAS[3]); P.px(tx + x, ty + 11, GRAS[1]); P.px(tx + x + 1, ty + 12, 0x7a4ca8); } }
    // kompassros
    { const kx = X(0.1), ky = Y(0.955) - 10; ball(P, kx + 0.5, ky + 0.5, 8, 8, [PAP[0], PAP[1], PAP[1], PAP[2]]); for (let i = -10; i <= 10; i++) { const d = 2 - Math.floor(Math.abs(i) / 4); for (let k = -d; k <= d; k++) { P.px(kx + i, ky + k, k < 0 ? TRA[1] : TRA[3]); P.px(kx + k, ky + i, i < 0 ? (k < 0 ? ROD[0] : ROD[2]) : k < 0 ? TRA[1] : TRA[3]); } } ball(P, kx + 0.5, ky + 0.5, 2, 2, GUL); }
    P.ram(1, 1, w - 2, H - 2, PAP[4]);
  }, false);
}
// dimman över ett låst område: molntussar i rader, tätast i mitten
export function fogSpr(w, h) {
  return spr(`fog:${w}:${h}`, w, h, (P) => {
    for (let r = 0, y = 9; y < h - 5; y += 11, r++) for (let i = 0, x = 11 + (r % 2) * 9; x < w - 8; x += 18, i++) { const q = R(r + 3, i + w), rx = Math.min(10 + q * 4, x, w - x), ry = Math.min(6.5 + q * 2, y, h - y); ball(P, x, y, rx, ry, [VIT[0], 0xf4ead8, 0xe4d6c0, 0xd0c0aa]); ball(P, x + 6, y + 4, Math.min(rx * 0.7, w - x - 6), ry * 0.7, [0xf4ead8, 0xe4d6c0, 0xd0c0aa]); }
  }, false);
}
export function frostMapBg(w) {
  return spr('fmap:' + w, w, MAP_H, (P) => {
    const H = MAP_H, X = (f) => Math.round(f * w), Y = (f) => Math.round(f * H);
    pergament(P, w, H, [VIT[0], ICE[0], ICE[1], ICE[3]]);
    // drivor: mjuka blå skuggbågar i snön
    for (let i = 0; i < 40; i++) { const x = X(0.04 + R(i, 50) * 0.86), y = Y(0.24 + R(i, 51) * 0.7), l = 8 + Math.floor(R(i, 52) * 14); for (let k = 0; k < l; k++) { const d = Math.round(Math.sin(k / l * Math.PI) * 2); P.px(x + k, y - d, ICE[1]); P.px(x + k, y - d - 1, VIT[0]); } }
    // natthimmel med norrsken högst upp
    for (let y = 3; y < 26; y++) for (let x = 3; x < w - 3; x++) { const s = Math.sin(x / 13) * 3 + Math.sin(x / 29) * 4, d = y - 9 - s; P.px(x, y, d > -2 && d < 1 ? 0xb8f0dc : d >= 1 && d < 4 ? KRI[1] : d >= 4 && d < 8 ? 0x4a7ea0 : y < 12 ? 0x2e4478 : y < 19 ? 0x3e5a90 : 0x5478aa); } for (let i = 0; i < 26; i++) P.px(5 + Math.floor(R(i, 60) * (w - 10)), 4 + Math.floor(R(i, 61) * 14), i % 3 ? BLA[0] : VIT[0]);
    // fjällen i två led
    const FR = [0xc8d4e4, 0xa0b4cc, 0x7088ac, 0x506890]; for (let i = 0; i < 8; i++) berg(P, X(0.04 + i * 0.135), Y(0.17 + R(i, 22) * 0.02), 22 + Math.round(R(i, 23) * 12), 17, FR, { sno: 0.62 }); for (let i = 0; i < 6; i++) berg(P, X(0.12 + i * 0.16 + R(i, 21) * 0.03), Y(0.235), 14 + Math.round(R(i, 24) * 12), 14, [0xd8e2ee, 0xb4c6da, 0x8098ba, 0x5c749c], { sno: 0.5 });
    // glaciären: skiktad is med sprickor
    { const gx = X(0.67), gy = Y(0.26), gw = X(0.28); for (const [dx, dy, f] of [[0, 0, 1], [3, 11, 0.94], [-2, 23, 0.86]]) { const w2 = Math.round(gw * f); for (let x = 0; x < w2; x++) { const top = gy + dy + Math.round(Math.sin(x / 7 + dy) * 2 + Math.sin(x / 3) * 0.8), k = (x + dy * 3) % 11, X2 = gx + dx + x; P.rect(X2, top, 1, 5, x % 9 === 0 ? ICE[1] : ICE[0]); P.rect(X2, top, 1, 1, VIT[0]); P.rect(X2, top + 5, 1, x % 5 === 0 ? 6 : 8, k < 1 ? ICE[4] : k < 4 ? ICE[2] : k < 8 ? ICE[1] : ICE[3]); P.px(X2, top + 5, VIT[0]); } } }
    // issjön med spegling, skridskospår, vak och en fiskare
    { const sx = X(0.26), sy = Y(0.6), rx = X(0.145), ry = Y(0.085); P.ellips(sx, sy + 1, rx + 2, ry + 1, ICE[2]); P.ellips(sx, sy, rx + 1, ry, VIT[0]); P.ellips(sx, sy + 1, rx - 1, ry - 2, ICE[2]); P.ellips(sx - 1, sy, rx - 4, ry - 4, 0xb4d6ee); for (let i = 0; i < 9; i++) { const x = sx - rx + 8 + Math.floor(R(i, 24) * (rx * 2 - 22)), y = sy - ry + 6 + Math.floor(R(i, 25) * (ry * 2 - 12)); P.linje(x, y, x + 7, y - 3, VIT[0]); } P.ellips(sx + 10, sy + 3, 3, 1, ICE[4]); asc(P, sx + 13, sy - 6, ['.RR.', 'RRqq', '.bb.', 'yyYY', 'yyYY', '.DD.'], { b: 0xf4c098 }); P.linje(sx + 12, sy - 4, sx + 9, sy - 6, TRA[3]); P.linje(sx + 9, sy - 6, sx + 10, sy + 2, STEN[1]); }
    const S3 = [ICE[2], ICE[1]]; for (const s of MAP_REG.frost.spots) stig(P, X, Y, [0.5, 0.92], s, S3, 0.8);
    // granskog med snö på grenarna, i djupordning
    const tr = []; for (let i = 0; i < 46; i++) { const x = X(0.05 + R(i, 26) * 0.9), y = Y(0.36 + R(i, 27) * 0.58); if ((Math.abs(x - X(0.5)) < 24 && y > Y(0.66)) || Math.hypot((x / w - 0.26) / 0.19, (y / H - 0.6) / 0.13) < 1 || (x > X(0.42) && x < X(0.72) && y > Y(0.38) && y < Y(0.62)) || (x > X(0.64) && y < Y(0.46))) continue; if (MAP_REG.frost.spots.some((s) => Math.hypot(x - X(s[0]), y - Y(s[1]) - 6) < 11)) continue; tr.push([x, y, i]); }
    tr.sort((a, b) => a[1] - b[1]).forEach(([x, y, i]) => { P.ellips(x + 2, y, 4, 1, ICE[2]); gran(P, x, y, 13 + (i % 4) * 2, PINE, true); });
    // det frusna klocktornet
    { const tx = X(0.5), ty = Y(0.2); lathe(P, tx, ty, Array(22).fill(5), [VIT[0], ICE[1], ICE[2], ICE[3]]); for (let y = 3; y < 22; y += 5) P.rect(tx - 5, ty + y, 10, 1, ICE[3]); P.rect(tx - 6, ty - 1, 12, 2, ICE[1]); P.rect(tx - 6, ty - 1, 12, 1, VIT[0]); kon(P, tx, ty - 11, 10, 6.5, [BLA[0], BLA[1], BLA[2], BLA[3]]); P.rect(tx - 2, ty + 4, 4, 5, PLUM[2]); P.rect(tx - 1, ty + 5, 2, 3, GUL[1]); P.rect(tx - 1, ty + 15, 3, 7, PLUM[1]); P.px(tx, ty - 13, GUL[0]); P.px(tx, ty - 12, GUL[1]); for (let x = -5; x < 6; x += 3) P.rect(tx + x, ty + 1, 1, 2 + (x & 1), VIT[0]); }
    // byn Lyktholm: timmerstugor med snötak, rök och lyktor
    { const vx = X(0.56), vy = Y(0.46); for (const [hx, hy] of [[-6, -9], [-20, -2], [9, -3], [-12, 10], [6, 12]]) { const x = vx + hx, y = vy + hy; P.ellips(x + 7, y + 13, 8, 1, ICE[2]); for (let k = 0; k < 7; k++) P.rect(x - 2 + k, y + 5 - k, 18 - k * 2, 1, ICE[4]); P.rect(x - 1, y + 6, 16, 1, ICE[4]); P.rect(x + 1, y + 6, 12, 7, TRA[2]); for (let k = 7; k < 13; k += 2) P.rect(x + 1, y + k, 12, 1, TRA[3]); P.rect(x + 1, y + 6, 1, 7, TRA[1]); for (let k = 0; k < 6; k++) { P.rect(x - 1 + k, y + 5 - k, 16 - k * 2, 1, k < 2 ? ICE[1] : VIT[0]); P.rect(x + 9, y + 5 - k, Math.max(0, 6 - k), 1, ICE[1]); } P.rect(x + 3, y + 8, 3, 3, GUL[1]); P.rect(x + 3, y + 8, 2, 2, GUL[0]); P.rect(x + 9, y + 8, 3, 5, TRA[4]); P.rect(x + 10, y - 2, 2, 4, STEN[2]); P.rect(x + 10, y - 3, 2, 1, VIT[0]); P.px(x + 11, y - 6, STEN[0]); P.px(x + 12, y - 8, STEN[0]); }
      for (let i = 0; i < 5; i++) { const lx = vx - 24 + i * 12, ly = vy + 29; P.rect(lx, ly - 4, 1, 6, TRA[4]); for (const [a, b] of [[-2, -6], [2, -6], [0, -9], [-1, -8], [1, -8]]) P.px(lx + a, ly + b, GUL[0], 0.7); box(P, lx - 1, ly - 7, 3, 3, GUL); } }
    // passet från söder
    for (let y = Y(0.88); y < H - 3; y++) { const hw = 7 + (y - Y(0.88)) * 0.42; for (let x = -hw; x <= hw; x++) P.px(X(0.5) + Math.round(x), y, Math.abs(x) > hw - 1.5 ? ICE[2] : (Math.round(x) * 3 + y * 5) % 17 === 0 ? ICE[2] : ICE[0]); } for (const s of [-1, 1]) for (let k = 0; k < 3; k++) sten(P, X(0.5) + s * (14 + k * 5), H - 5 - (k % 2) * 5, 11, 8, [VIT[0], ICE[1], STEN[1], STEN[2]], k);
    P.ram(1, 1, w - 2, H - 2, ICE[3]);
  }, false);
}
void [limb, blomma, K, PAP];
