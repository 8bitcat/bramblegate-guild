// Formverktyget för omritningen (Opus 5.6): volymer med ljus uppifrån vänster i platta toner (inga gradienter, inget brus),
// material (plank, sten, lövverk, gran) och bokstavskartor. Allt ritas i en ARK.Pix, 1 bildpunkt = 1 spelpixel.
const A = window.ARK, C = A.PAL;
export const K = C.kontur, TRA = C.tra, PAP = C.papper, STEN = C.sten, GUL = C.gul, ROD = C.rod, GRAS = C.gras, VAT = C.vatten, LILA = C.lila, BLA = C.bla, VIT = C.vitt, JORD = C.jord, SAND = C.sand, SKIF = C.skiffer, TAK = C.tak;
export const KRI = [0x9ad4cc, 0x6cb8b0, 0x4f9d9a, 0x36706e], GLOD = [0xffb070, 0xf0843c, 0xd9532b, 0x9a3420], PLUM = [0x54405a, 0x3c2a3e, 0x2a1d2e];
export const ROSA = [0xffd8dc, 0xf6aab8, 0xdc7890, 0x9e4a62];
export const ICE = [0xeef8ff, 0xc8e4f6, 0x9cc8e8, 0x6c9cc8, 0x4a6e9c], PINE = [0x7aa886, 0x5a8a74, 0x3e6e5c, 0x2a5046, 0x1e3c38];
export const STAL = [0xf6f2e6, 0xcfd0cc, 0x9c9ea4, 0x6e6e7c, 0x4a4656];         // blankt stål, varmt i ljuset och lila i skuggan
export const LOV = [0xb8dc62, 0x8cc44c, 0x67a63e, 0x4a8638, 0x34682e, 0x26502a];  // lövverk

const cache = new Map();
// en sprite: w×h bildpunkter ritade av fn(P), med sel-out-kontur. ox/oy = marginal utanför rutan (blit drar av den).
export function spr(key, w, h, fn, outline = true, ox = 0, oy = 0) {
  let c = cache.get(key);
  if (!c) {
    const P = A.Pix(w + ox * 2, h + oy * 2); let Q = P;
    if (ox || oy) { Q = Object.create(P); for (const f of ['px', 'get', 'rect', 'ram', 'ellips', 'dither', 'skugga']) Q[f] = (x, y, ...r) => P[f](x + ox, y + oy, ...r); Q.linje = (a, b, d, e, col) => P.linje(a + ox, b + oy, d + ox, e + oy, col); }
    fn(Q); if (outline) P.kontur();
    c = P.canvas(); c.ox = ox; c.oy = oy; cache.set(key, c);
  }
  return c;
}
export const R = (a, b) => A.rng(a * 7919 + b)();
const ton = (l, n, b = 0) => Math.max(0, Math.min(n - 1, Math.floor((0.88 - l + b) / 1.4 * n)));

// klot/ellipsoid. o.b = skifta mot skugga (+) eller ljus (−), o.y0/o.y1 = klipp
export function ball(P, cx, cy, rx, ry, ramp, o = {}) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    if ((o.y0 != null && y < o.y0) || (o.y1 != null && y > o.y1)) continue;
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, r2 = nx * nx + ny * ny; if (r2 > 1) continue;
    P.px(x, y, ramp[ton(-(nx * 0.55 + ny * 0.68) + Math.sqrt(1 - r2) * 0.5, ramp.length, o.b || 0)]);
  }
}
// lem: avsmalnande kapsel mellan två punkter
export function limb(P, x0, y0, x1, y1, r0, r1, ramp, b = 0) {
  const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
  for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
    const px = x + 0.5 - x0, py = y + 0.5 - y0, t = Math.max(0, Math.min(1, (px * dx + py * dy) / l2)), r = r0 + (r1 - r0) * t;
    const nx = (px - dx * t) / r, ny = (py - dy * t) / r, r2 = nx * nx + ny * ny; if (r2 > 1) continue;
    P.px(x, y, ramp[ton(-(nx * 0.55 + ny * 0.68) + Math.sqrt(1 - r2) * 0.5, ramp.length, b)]);
  }
}
// svarvad form: en halvbredd per rad, ljus från vänster (flaskor, torn, hattar, klockor)
export function lathe(P, cx, y0, hws, ramp, b = 0) {
  hws.forEach((hw, i) => { const a = Math.round(cx - hw), e = Math.round(cx + hw); for (let x = a; x < e; x++) { const t = (x + 0.5 - cx) / hw; P.px(x, y0 + i, ramp[ton(0.55 - t * 0.75, ramp.length, b)]); } });
}
// kloss: ljus över- och vänsterkant, mörk under- och högerkant
export function box(P, x, y, w, h, r) {
  const n = r.length - 1; P.rect(x, y, w, h, r[1]); P.rect(x + w - 1, y, 1, h, r[Math.min(2, n)]); P.rect(x, y + h - 1, w, 1, r[Math.min(3, n)]); P.rect(x, y, 1, h - 1, r[0]); P.rect(x, y, w - 1, 1, r[0]);
}
// kon/spets: triangel med ljus vänstersida
export function kon(P, cx, top, h, hw, ramp) { for (let y = 0; y < h; y++) { const w = Math.max(0.5, hw * (y + 1) / h); for (let x = Math.round(cx - w); x < Math.round(cx + w); x++) P.px(x, top + y, ramp[ton(0.55 - (x + 0.5 - cx) / w * 0.75, ramp.length)]); } }
// stående plankor med ådring och kvistar
export function plank(P, x, y, w, h, r, bw = 10, seed = 1) {
  for (let i = 0; i * bw < w; i++) {
    const px = x + i * bw, pw = Math.min(bw, w - i * bw), t = R(seed + i, 3) < 0.4 ? 1 : 0, base = A.mix(r[1], r[2], 0.35 + t * 0.4);
    P.rect(px, y, pw, h, base); P.rect(px, y, 1, h, A.mix(base, r[0], 0.4)); P.rect(px + pw - 1, y, 1, h, r[3]);
    for (let k = 0; k < Math.max(1, h / 14); k++) { const gx = px + 2 + Math.floor(R(seed + i, k * 5 + 11) * Math.max(1, pw - 4)), gy = y + Math.floor(R(seed + i, k * 5 + 12) * h), gl = 4 + Math.floor(R(seed + i, k + 40) * 9); P.rect(gx, gy, 1, Math.min(gl, y + h - gy), A.mix(base, r[3], 0.45)); }
    if (R(seed + i, 77) < 0.35 && h > 16) { const ky = y + 4 + Math.floor(R(seed + i, 78) * (h - 10)), kx = px + (pw >> 1); P.rect(kx, ky, 2, 3, A.mix(base, r[3], 0.6)); P.px(kx, ky, r[3]); }
  }
}
// liggande plankor (golv, skyltar)
export function golv(P, x, y, w, h, r, ph = 7, seed = 1, len = 44) {
  for (let j = 0; j * ph < h; j++) {
    const yy = y + j * ph, hh = Math.min(ph, h - j * ph), off = Math.floor(R(seed + j, 1) * len);
    for (let i = -1; i * len - off < w; i++) {
      const a = Math.max(0, i * len - off + len), b = Math.min(w, i * len - off + len * 2); if (b <= a) continue;
      const v = R(seed + j, i + 20), base = A.mix(r[1], v < 0.5 ? r[0] : r[2], v < 0.5 ? 0.12 : 0.38);
      P.rect(x + a, yy, b - a, hh, base); P.rect(x + a, yy, b - a, 1, A.mix(base, r[0], 0.45)); if (hh === ph) P.rect(x + a, yy + ph - 1, b - a, 1, r[3]); P.rect(x + b - 1, yy, 1, hh, r[3]);
      for (let k = 0; k < 2; k++) { const gx = a + 3 + Math.floor(R(seed + j * 7 + i, k + 30) * Math.max(1, b - a - 14)); P.rect(x + gx, yy + 2 + k * 2, Math.min(8, b - gx - 2), 1, A.mix(base, r[2], 0.55)); }
      P.px(x + a + 1, yy + (ph >> 1), r[3]); P.px(x + b - 3, yy + (ph >> 1), r[3]);
    }
  }
}
// murad sten: oregelbundna block med rundade hörn, ljus kant och skuggfog
export function mur(P, x, y, w, h, r, bh = 8, bw = 15, seed = 1) {
  P.rect(x, y, w, h, r[3]);
  for (let j = 0; j * bh < h; j++) {
    let px = -Math.floor(R(seed + j, 2) * bw), i = 0;
    while (px < w) {
      const ww = bw - 4 + Math.floor(R(seed + j * 13 + i, 4) * 8), v = R(seed + j * 13 + i, 5), base = v < 0.25 ? A.mix(r[1], r[0], 0.25) : v < 0.65 ? r[1] : A.mix(r[1], r[2], 0.6);
      const a = Math.max(0, px), b = Math.min(w, px + ww - 1), y0 = y + j * bh, hh = Math.min(bh - 1, h - j * bh);
      if (b > a) {
        P.rect(x + a, y0, b - a, hh, base); P.rect(x + a, y0, b - a, 1, A.mix(base, r[0], 0.55)); if (px >= 0) P.rect(x + a, y0, 1, hh, A.mix(base, r[0], 0.35));
        if (hh === bh - 1) P.rect(x + a, y0 + hh - 1, b - a, 1, A.mix(base, r[2], 0.75)); P.rect(x + b - 1, y0, 1, hh, A.mix(base, r[2], 0.75));
        if (px >= 0) { P.px(x + a, y0, r[3]); if (hh === bh - 1) P.px(x + a, y0 + hh - 1, r[3]); } if (px + ww - 1 <= w) { P.px(x + b - 1, y0, r[3]); if (hh === bh - 1) P.px(x + b - 1, y0 + hh - 1, r[3]); }
        if (v > 0.55 && b - a > 7 && hh > 5) { P.px(x + a + 3, y0 + 3, r[2]); P.px(x + a + 4, y0 + 4, r[2]); } else if (v < 0.2 && b - a > 6) P.rect(x + a + 3, y0 + 2, 2, 1, r[0]);
      }
      px += ww; i++;
    }
  }
}
// lövkrona: mörk grund och ljusa lövklungor mot ljuset
export function krona(P, cx, cy, rx, ry, r = LOV, seed = 1) {
  ball(P, cx, cy, rx, ry, r.slice(2), { b: 0.25 });
  const n = Math.round(rx * ry / 3.2);
  for (let i = 0; i < n; i++) {
    const a = R(seed, i * 3) * Math.PI * 2, d = Math.sqrt(R(seed, i * 3 + 1)), x = cx + Math.cos(a) * d * (rx - 1), y = cy + Math.sin(a) * d * (ry - 1);
    const l = -(Math.cos(a) * d * 0.6 + Math.sin(a) * d * 0.75), k = l > 0.45 ? 0 : l > 0.05 ? 1 : l > -0.4 ? 2 : 3, X = Math.round(x), Y = Math.round(y);
    P.rect(X, Y, 3, 1, r[k]); P.rect(X, Y + 1, 2, 1, r[k + 1]); P.px(X + 1, Y - 1, r[k]); P.px(X + 2, Y + 1, r[Math.min(r.length - 1, k + 2)]);
  }
}
// gran: grenvåningar med taggig kant, ljus från vänster; sno = snöiga grenar
export function gran(P, cx, base, h, r = PINE, sno = false) {
  P.rect(cx - 1, base - 3, 1, 3, TRA[3]); P.rect(cx, base - 3, 1, 3, TRA[4]);
  const n = Math.max(3, Math.round(h / 6)), top = base - h, th = (h - 3) / n;
  for (let i = n - 1; i >= 0; i--) {
    const y0 = Math.round(top + i * th), hh = Math.round(th * 1.55), w = 2 + (i + 1) * h * 0.3 / n;
    for (let y = 0; y < hh && y0 + y < base - 2; y++) {
      const hw = Math.max(0, w * (y + 0.6) / hh);
      for (let x = -Math.round(hw); x <= Math.round(hw); x++) {
        const edge = Math.abs(x) >= Math.round(hw) - 0.5, low = y >= hh - 2;
        if (low && (x + i) % 3 === 0 && y === hh - 1) continue;
        let k = x < -hw * 0.35 ? 1 : x < hw * 0.3 ? 2 : 3; if (low) k = Math.min(4, k + 1); if (edge && x < 0 && !low) k = 0;
        let col = r[k];
        if (sno && (y < hh * 0.42 ? x < hw * 0.55 : (x + y * 2) % 5 === 0 && x < 0)) col = x < 0 ? VIT[0] : ICE[1];
        P.px(cx + x, y0 + y, col);
      }
    }
  }
}
// rullsten/klippa
export function sten(P, cx, base, w, h, r = STEN, seed = 1) {
  const hw = w / 2;
  for (let y = 0; y < h; y++) { const t = 1 - y / h, a = hw * Math.sqrt(Math.max(0, 1 - t * t * 0.92)); for (let x = -Math.round(a); x < Math.round(a); x++) { const l = -(x / hw) * 0.6 + t * 0.75, f = (x * 2 + y * 3 + seed * 5) % 11 === 0 ? 1 : 0; P.px(cx + x, base - h + y, r[Math.min(r.length - 1, (l > 0.72 ? 0 : l > 0.3 ? 1 : l > -0.12 ? 2 : 3) + f)]); } }
}
// tuva gräs
export function tuva(P, x, y, r = LOV) { P.px(x, y, r[2]); P.px(x, y - 1, r[1]); P.px(x + 1, y, r[3]); P.px(x + 1, y - 1, r[2]); P.px(x + 1, y - 2, r[0]); P.px(x + 2, y, r[3]); P.px(x + 3, y - 1, r[2]); P.px(x + 3, y, r[3]); }
// blomma
export function blomma(P, x, y, c, m = GUL[1]) { P.px(x, y - 1, c); P.px(x - 1, y, c); P.px(x + 1, y, c); P.px(x, y + 1, A.mul(c, 0.8)); P.px(x, y, m); }

// bokstavskarta: en bokstav per bildpunkt. Ramper: 0–4 stål, abc hud, nNM hår, gGhH guld, rRqQ röd, tTuU krickblå, pPoO lila,
// lLfF grön, wWz vit, sSdDe trä, xXyY blå, iIjJ glöd, 5678 9 sten, vV vatten, k kontur, mE papper
const KARTA = { 0: STAL[0], 1: STAL[1], 2: STAL[2], 3: STAL[3], 4: STAL[4], g: GUL[0], G: GUL[1], h: GUL[2], H: GUL[3], r: ROD[0], R: ROD[1], q: ROD[2], Q: ROD[3], t: KRI[0], T: KRI[1], u: KRI[2], U: KRI[3], p: LILA[0], P: LILA[1], o: LILA[2], O: LILA[3], l: GRAS[0], L: GRAS[2], f: GRAS[3], F: GRAS[4], w: VIT[0], W: VIT[1], z: VIT[2], s: TRA[0], S: TRA[1], d: TRA[2], D: TRA[3], e: TRA[4], x: BLA[0], X: BLA[1], y: BLA[2], Y: BLA[3], i: GLOD[0], I: GLOD[1], j: GLOD[2], J: GLOD[3], 5: STEN[0], 6: STEN[1], 7: STEN[2], 8: STEN[3], 9: STEN[4], v: VAT[1], V: VAT[2], k: K, m: PAP[0], E: PAP[2], A: PLUM[0], B: PLUM[1], C: PLUM[2], Z: ROSA[1], _: ROSA[2] };
export function asc(P, x, y, rows, extra) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch === '.' || ch === ' ') continue; const c = extra?.[ch] ?? KARTA[ch]; if (c != null) P.px(x + i, y + j, c); } }); }
export { A, C };
