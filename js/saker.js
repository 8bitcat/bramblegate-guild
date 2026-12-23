// Gillesalen och allt i den: lappar, kistor, troféer, brasan, inredningen, kuriosa, husdjur, fanor och girlanger.
import { spr, asc, ball, limb, lathe, box, kon, golv, mur, plank, A, K, TRA, PAP, STEN, STAL, GUL, ROD, GRAS, VAT, LILA, BLA, VIT, JORD, KRI, GLOD, PLUM, ROSA, ICE, PINE, SKIF } from './form.js';
const MESS = GUL, TR = TRA;

// lapp på tavlan (14×14), guld = veckouppdrag
export function noteSpr(seed, gold) {
  return spr(`n:${seed % 5}:${gold ? 1 : 0}`, 14, 14, (P) => {
    const v = seed % 5, p = gold ? [0xfff8d0, GUL[0], GUL[1], GUL[2]] : v === 3 ? [PAP[0], 0xf4dcc0, 0xdcb890, PAP[3]] : [PAP[0], PAP[1], PAP[2], PAP[3]];
    P.rect(2, 3, 10, 10, p[1]); P.rect(2, 3, 10, 1, p[0]); P.rect(2, 3, 1, 9, p[0]); P.rect(11, 4, 1, 8, p[2]); P.rect(2, 12, 8, 1, p[2]);
    P.rect(10, 11, 2, 2, p[3]); P.px(11, 12, -1); P.px(10, 11, p[0]);      // vikt hörn
    const ink = gold ? GUL[3] : PAP[4]; for (let y = 6; y < 11; y += 2) P.rect(4, y, 4 + ((v >> (y >> 2)) & 1) * 2, 1, ink);
    if (v === 1) { P.rect(8, 7, 2, 3, ROD[2]); } else if (v === 4) P.ram(8, 8, 2, 2, KRI[2]); if (gold) asc(P, 7, 7, ['.H.', 'HHH', 'H.H']);
    ball(P, 7, 2.6, 1.9, 1.9, [VIT[0], ROD[0], ROD[1], ROD[2], ROD[3]]);
  });
}
// en järnbeslagen kista: w bred, locket hl högt, lådan bh hög. st 0 stängd, 1 på glänt, 2 öppen med guld
function kista(P, x, y, w, hl, bh, st) {
  const by = y + hl, band = [x + 3, x + w - 6];
  if (st === 2) {   // öppet lock bakåt, insidan i mörkt sammetsrött
    P.rect(x, y, w, hl, TR[3]); P.rect(x + 1, y, w - 2, 1, TR[1]); P.rect(x + 2, y + 2, w - 4, hl - 2, ROD[3]); P.rect(x + 2, y + 2, w - 4, 1, 0x5a1a26); for (const b of band) { P.rect(b, y, 3, 2, STAL[2]); }
  } else {
    const ly = y - (st ? 2 : 0); P.rect(x + 1, ly, w - 2, 1, TR[0]); P.rect(x, ly + 1, w, hl - 1, TR[1]); P.rect(x, ly + 1, w, 1, TR[0]); for (let k = 3; k < hl; k += 3) P.rect(x, ly + k, w, 1, TR[2]); P.rect(x, ly + hl - 1, w, 1, TR[3]);
    for (const b of band) { P.rect(b, ly, 3, hl, STAL[2]); P.rect(b, ly, 1, hl, STAL[0]); P.rect(b + 2, ly, 1, hl, STAL[3]); P.px(b + 1, ly + 2, STAL[4]); }
    if (st) { P.rect(x + 1, by - 2, w - 2, 2, PLUM[2]); }
  }
  P.rect(x, by, w, bh, TR[2]); P.rect(x, by, w, 1, TR[4]); P.rect(x, by + 1, w, 1, TR[1]); P.rect(x, by + 1, 1, bh - 2, TR[1]); P.rect(x + w - 1, by + 1, 1, bh - 1, TR[3]);
  for (let k = 4; k < bh - 1; k += 4) { P.rect(x, by + k, w, 1, TR[3]); P.rect(x + 1, by + k + 1, w - 2, 1, A.mix(TR[2], TR[1], 0.4)); } P.rect(x, by + bh - 1, w, 1, TR[4]);
  for (const b of band) { P.rect(b, by + 1, 3, bh - 1, STAL[2]); P.rect(b, by + 1, 1, bh - 1, STAL[1]); P.rect(b + 2, by + 1, 1, bh - 1, STAL[3]); P.px(b + 1, by + 3, STAL[4]); P.px(b + 1, by + bh - 3, STAL[4]); }
  if (st) {
    const gh = st === 2 ? 4 : 2; for (let i = 0; i < w - 4; i++) { const h = Math.round(gh * (0.55 + 0.5 * Math.sin(i / (w - 4) * Math.PI))); for (let k = 0; k < h; k++) P.px(x + 2 + i, by - 1 - k, (i * 3 + k * 5) % 7 === 0 ? VIT[0] : (i + k) % 4 === 0 ? GUL[2] : k === h - 1 ? GUL[0] : GUL[1]); }
    if (st === 2) { P.rect(x + w - 9, by - 5, 2, 2, KRI[1]); P.px(x + w - 9, by - 5, KRI[0]); P.rect(x + 7, by - 4, 2, 2, ROD[1]); P.px(x + 7, by - 4, ROD[0]); }
  }
  const lx = x + (w >> 1) - 2; box(P, lx, by - (st ? 0 : 1), 5, 5, MESS); P.rect(lx + 2, by + 1, 1, 2, TR[4]);
}
export function chestSpr(open) { return spr(`c:${open ? 1 : 0}`, 22, 18, (P) => kista(P, 1, open ? 2 : 2, 20, 6, 9, open ? 2 : 0)); }
export function bigChest(st) { return spr(`bc:${st}`, 32, 28, (P) => kista(P, 1, 3, 30, 9, 15, st)); }

// troféer på hyllan, en per uppdragstyp (12×13)
const fot = (P) => { P.rect(2, 11, 8, 2, TR[3]); P.rect(2, 11, 8, 1, TR[1]); P.px(9, 11, TR[2]); };
const TROF = {
  beast(P) { asc(P, 0, 0, ['W..W....W..W', 'Wz.W....z.Wz', '.WzW....zWz.', '..Wz....Wz..', '...Wz..Wz...']); ball(P, 6, 7.6, 3.6, 3, TR.slice(1)); P.px(5, 7, K); P.px(8, 7, K); P.rect(5, 9, 3, 1, TR[4]); fot(P); },
  ghost(P) { P.rect(4, 0, 4, 1, STAL[3]); P.rect(3, 1, 6, 1, STAL[1]); box(P, 3, 2, 6, 8, [VIT[0], KRI[0], KRI[1], KRI[2]]); asc(P, 4, 3, ['.ww.', 'wwww', 'wkwk', 'wwww', 'w.w.']); P.rect(2, 10, 8, 1, STAL[2]); fot(P); },
  sneak(P) { ball(P, 6, 3.4, 3.2, 3.2, MESS); P.rect(5, 3, 2, 1, TR[4]); P.rect(5, 6, 2, 5, GUL[1]); P.px(5, 6, GUL[0]); P.rect(7, 8, 2, 1, GUL[2]); P.rect(7, 10, 2, 1, GUL[2]); fot(P); },
  hunt(P) { limb(P, 3, 10, 9, 1.4, 1.6, 0.8, [ROD[0], ROD[1], ROD[2], ROD[3]]); P.linje(2, 11, 9, 1, VIT[1]); P.px(6, 7, ROD[3]); P.px(8, 6, ROD[3]); fot(P); },
  sea(P) { asc(P, 1, 1, ['...rrRR...', '..rRrRqR..', '.rRrRRqRq.', 'rRRrRRqRRq', 'rRrRRRRqRq', '.RrRRRRqq.', '..rRRRRq..', '...rRRq...', '...hGGh...', '....HH....']); fot(P); },
  fire(P) { ball(P, 6, 6, 3.8, 5.4, [GUL[0], GLOD[0], GLOD[1], GLOD[2], GLOD[3]]); P.linje(5, 3, 7, 5, GLOD[3]); P.linje(7, 5, 6, 8, GLOD[3]); P.px(8, 7, GLOD[3]); P.px(4, 7, GLOD[3]); P.px(6, 5, GUL[0]); fot(P); },
  escort(P) { lathe(P, 6, 0, [4, 4, 4, 3.5, 3, 2, 1, 1, 1], MESS); P.rect(2, 0, 8, 1, GUL[0]); P.px(1, 1, GUL[1]); P.px(1, 2, GUL[1]); P.px(10, 1, GUL[2]); P.px(10, 2, GUL[2]); P.rect(3, 9, 6, 2, GUL[2]); P.px(4, 2, VIT[0]); fot(P); },
  fetch(P) { for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const d = Math.hypot(x + 0.5 - 6, y + 0.5 - 7); if (d < 4.3 && d > 2.4) P.px(x, y, x + y < 11 ? GUL[0] : x + y < 15 ? GUL[1] : GUL[2]); } asc(P, 4, 0, ['.tT.', 'tTTu', 'TTuU', '.uU.']); fot(P); },
};
export function trophySpr(kind) { return spr('t:' + kind, 12, 13, (P) => (TROF[kind] || TROF.escort)(P)); }

// elden i spisen, tre bilder: flammtungor i fyra toner på vedträn
export function fireSpr(fr) {
  return spr('f:' + fr, 22, 18, (P) => {
    limb(P, 3, 15.5, 18, 14.5, 1.9, 1.9, TR.slice(1)); limb(P, 4, 14, 19, 16, 1.7, 1.7, TR.slice(1)); P.rect(6, 14, 10, 1, GLOD[2]); P.px(3, 15, TR[0]); P.px(19, 15, TR[0]);
    const T = [[5, 6, 1.9], [8.5, 9.5, 2.6], [12, 12, 3], [15.5, 7.5, 2.2], [18, 4.5, 1.5]];
    [GLOD[2], GLOD[1], GUL[1], GUL[0]].forEach((c, k) => T.forEach(([x, h, w], i) => { const hh = h * (1 - k * 0.24) + ((fr * 7 + i * 5) % 3 - 1) * 1.3, sw = ((fr + i) % 3 - 1); for (let y = 0; y < hh; y++) { const t = y / hh, hw = w * (1 - k * 0.22) * Math.sin(Math.min(1, (1 - t) * 1.15) * Math.PI / 2) * (t < 0.15 ? 0.85 : 1), cx = x + sw * t * t * 1.6; for (let xx = Math.round(cx - hw); xx < Math.round(cx + hw); xx++) P.px(xx, 13 - y, c); } }));
    P.px(4 + fr * 4, 1 + fr, GUL[0]); P.px(16 - fr * 3, 3, GLOD[0]);
  }, false);
}

// ======================================================================= GILLESALEN (bakgrund)
export const HALL_H = 150;
export function hallLayout(w) {
  const bw = Math.min(104, Math.round(w * 0.44));
  return { w, h: HALL_H, fire: { x: 6, y: 44, w: 50, h: 51 }, board: { x: Math.round(w / 2 - bw / 2) + 4, y: 14, w: bw, h: 64 }, door: { x: w - 46, y: 42, w: 36, h: 53 }, shelf: { x: w - 58, y: 26, w: 52 }, mantel: { x: 4, y: 38, w: 54 }, floor: 95 };
}
const VAGG = [0xe0d2ba, 0xb8a890, 0x94846f, 0x625448];     // varm kalksten
function lykta(P, x, y) { P.rect(x + 2, y - 4, 2, 4, STAL[3]); P.rect(x, y - 1, 6, 2, STAL[3]); P.px(x + 1, y - 1, STAL[1]); P.rect(x, y + 1, 6, 7, GUL[1]); P.rect(x + 1, y + 2, 3, 5, GUL[0]); P.rect(x + 2, y + 3, 1, 3, VIT[0]); P.rect(x, y + 1, 1, 7, STAL[4]); P.rect(x + 5, y + 1, 1, 7, STAL[4]); P.rect(x, y + 8, 6, 1, STAL[3]); }
export function hallBg(w) {
  return spr('hall:' + w, w, HALL_H, (P) => {
    const L = hallLayout(w), F = L.fire, B = L.board, D = L.door, S = L.shelf;
    mur(P, 0, 0, w, 72, VAGG, 8, 16, 5);
    // varmt sken på väggen runt brasan och lyktorna, i platta steg
    const sken = (cx, cy, r, t) => { for (let y = 0; y < L.floor; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - cx, (y - cy) * 1.1); if (d < r) P.px(x, y, A.mix(P.get(x, y), GLOD[0], d < r * 0.55 ? t : t * 0.5)); } };
    // bröstpanel med list
    plank(P, 0, 72, w, L.floor - 72, [TRA[1], TRA[2], 0x8e5a34, TRA[4]], 12, 3); P.rect(0, 70, w, 4, TRA[2]); P.rect(0, 70, w, 1, TRA[0]); P.rect(0, 73, w, 1, TRA[4]); P.rect(0, L.floor - 4, w, 4, TRA[3]); P.rect(0, L.floor - 4, w, 1, TRA[1]);
    sken(F.x + F.w / 2, 80, 62, 0.2);
    // golvet
    golv(P, 0, L.floor, w, HALL_H - L.floor, [TRA[0], 0xc48c54, TRA[2], 0x7a4a2c], 8, 7, 52); P.rect(0, L.floor, w, 1, TRA[4]); P.rect(0, L.floor + 1, w, 2, 0x8e5c38);
    // vävd matta mitt på golvet
    { const mx = Math.round(w / 2) - 44, my = L.floor + 16, mw = 96, mh = 26; P.rect(mx, my + 1, mw, mh, 0x7a4a2c); P.rect(mx, my, mw, mh, ROD[2]); P.ram(mx, my, mw, mh, ROD[3]); P.ram(mx + 2, my + 2, mw - 4, mh - 4, GUL[2]); P.rect(mx + 3, my + 3, mw - 6, 1, GUL[1]);
      for (let x = mx + 9; x < mx + mw - 8; x += 12) for (let k = -4; k <= 4; k++) { const h2 = 4 - Math.abs(k); P.rect(x + k, my + 12 - h2, 1, h2 * 2 + 1, Math.abs(k) < 2 ? GUL[1] : KRI[2]); }
      for (let y = my + 1; y < my + mh; y += 2) { P.px(mx - 1, y, VIT[1]); P.px(mx - 2, y, VIT[2]); P.px(mx + mw, y, VIT[1]); P.px(mx + mw + 1, y, VIT[2]); } }
    // eldsken på golvet framför spisen
    for (let y = L.floor; y < L.floor + 22; y++) for (let x = 0; x < 78; x++) { const d = Math.hypot(x - F.x - F.w / 2, (y - L.floor) * 1.7); if (d < 40) P.px(x, y, A.mix(P.get(x, y), GLOD[0], d < 24 ? 0.3 : 0.15)); }
    // takbjälkar med konsoler
    P.rect(0, 0, w, 7, TRA[3]); P.rect(0, 0, w, 1, TRA[1]); P.rect(0, 1, w, 1, TRA[2]); P.rect(0, 6, w, 1, TRA[4]); for (let x = 4; x < w; x += 23) P.rect(x, 3, 12, 1, TRA[4]);
    for (let x = 62; x < w - 4; x += 58) { if (x > B.x - 6 && x < B.x + B.w) continue; P.rect(x, 7, 7, 8, TRA[3]); P.rect(x, 7, 2, 8, TRA[2]); P.rect(x + 1, 15, 5, 3, TRA[3]); P.rect(x + 1, 17, 5, 1, TRA[4]); }
    P.rect(0, 7, w, 2, A.mix(VAGG[3], K, 0.3));
    // spisen: huggen sten, valv, gjutjärnshäll, spiselkrans i ek
    mur(P, F.x, F.y, F.w, F.h, STEN, 7, 12, 9); P.rect(F.x, F.y, 1, F.h, STEN[0]); P.rect(F.x + F.w - 2, F.y, 2, F.h, STEN[3]);
    const ax = F.x + F.w / 2, aw = (F.w - 18) / 2;
    for (let y = F.y + 9; y < F.y + F.h; y++) for (let x = Math.floor(ax - aw - 3); x < ax + aw + 3; x++) { const t = y < F.y + 20 ? Math.hypot((x + 0.5 - ax) / (aw + 3), (y - F.y - 20) / 11) : Math.abs(x + 0.5 - ax) / (aw + 3), t2 = y < F.y + 20 ? Math.hypot((x + 0.5 - ax) / aw, (y - F.y - 20) / 8) : Math.abs(x + 0.5 - ax) / aw;
      if (t2 <= 1) { const g = (y - F.y - 14) / (F.h - 14); P.px(x, y, g > 0.7 ? 0x5a2a26 : g > 0.42 ? 0x3e2028 : PLUM[2]); } else if (t <= 1) { const an = Math.floor(Math.atan2(y - F.y - 20, x + 0.5 - ax) * 3.4); P.px(x, y, an % 2 ? STEN[0] : STEN[1]); } }
    P.rect(F.x + 9, F.y + F.h - 3, F.w - 18, 3, 0x2a1a1c); P.rect(F.x - 3, F.y + F.h, F.w + 6, 3, STEN[2]); P.rect(F.x - 3, F.y + F.h, F.w + 6, 1, STEN[0]); P.rect(F.x - 3, F.y + F.h + 2, F.w + 6, 1, STEN[4]);
    P.rect(F.x - 3, F.y - 6, F.w + 6, 6, TRA[2]); P.rect(F.x - 3, F.y - 6, F.w + 6, 1, TRA[0]); P.rect(F.x - 3, F.y - 5, F.w + 6, 1, TRA[1]); P.rect(F.x - 3, F.y - 1, F.w + 6, 1, TRA[4]); for (const x of [F.x + 2, F.x + F.w - 6]) { P.rect(x, F.y, 4, 4, TRA[2]); P.rect(x, F.y, 1, 4, TRA[1]); P.rect(x, F.y + 3, 4, 1, TRA[4]); }
    // tavlan: skuggad ram, kork och skylt
    P.rect(B.x + 2, B.y + 3, B.w, B.h, VAGG[3]);
    for (const x of [B.x + 8, B.x + B.w - 11]) { P.rect(x, B.y + B.h, 4, 24, TRA[3]); P.rect(x, B.y + B.h, 1, 24, TRA[1]); P.rect(x + 3, B.y + B.h, 1, 24, TRA[4]); P.rect(x - 1, B.y + B.h + 22, 6, 2, TRA[4]); }
    P.rect(B.x, B.y, B.w, B.h, TRA[2]); P.rect(B.x, B.y, B.w, 1, TRA[0]); P.rect(B.x, B.y, 1, B.h, TRA[0]); P.rect(B.x + B.w - 1, B.y, 1, B.h, TRA[4]); P.rect(B.x, B.y + B.h - 1, B.w, 1, TRA[4]); P.ram(B.x + 3, B.y + 3, B.w - 6, B.h - 6, TRA[4]);
    for (let y = B.y + 4; y < B.y + B.h - 4; y++) for (let x = B.x + 4; x < B.x + B.w - 4; x++) { const n = A.hash(x, y, 5); P.px(x, y, y < B.y + 6 || x < B.x + 5 ? JORD[2] : n < 0.05 ? JORD[2] : n > 0.95 ? JORD[0] : A.hash(x >> 2, y >> 1, 8) < 0.2 ? 0xb07c4a : JORD[1]); }
    for (const [x, y] of [[B.x, B.y], [B.x + B.w - 4, B.y], [B.x, B.y + B.h - 4], [B.x + B.w - 4, B.y + B.h - 4]]) box(P, x, y, 4, 4, MESS);
    // dörren: stenkarm med valv, plankor och smidda gångjärn
    for (let y = D.y - 6; y < D.y + D.h; y++) for (let x = D.x - 5; x < D.x + D.w + 5; x++) { const cx = D.x + D.w / 2, t = y < D.y + 12 ? Math.hypot((x + 0.5 - cx) / (D.w / 2 + 5), (y - D.y - 12) / 18) : 0, i = y < D.y + 12 ? Math.hypot((x + 0.5 - cx) / (D.w / 2), (y - D.y - 12) / 13) : Math.abs(x + 0.5 - cx) / (D.w / 2);
      if (t > 1) continue; if (i > 1) { const s = y < D.y + 12 ? Math.floor(Math.atan2(y - D.y - 12, x + 0.5 - cx) * 3.2) : Math.floor(y / 8); P.px(x, y, (y % 8 === 0 && y > D.y + 12) ? STEN[3] : s % 2 ? STEN[1] : A.mix(STEN[1], STEN[0], 0.5)); if (x === D.x + D.w + 4 || (x === D.x - 1)) P.px(x, y, STEN[3]); }
      else { const bx = (x - D.x) % 7, bi = Math.floor((x - D.x) / 7); P.px(x, y, bx === 6 ? TRA[4] : bx === 0 ? TRA[1] : A.hash(bi, y >> 3, 4) < 0.3 && bx === 3 ? TRA[3] : bi % 2 ? TRA[2] : 0xac7140); if (i > 0.93) P.px(x, y, TRA[4]); } }
    for (const y of [D.y + 14, D.y + 38]) { P.rect(D.x, y, 26, 3, STAL[3]); P.rect(D.x, y, 26, 1, STAL[2]); P.rect(D.x + 26, y, 2, 3, STAL[4]); P.px(D.x + 28, y + 1, STAL[3]); for (const x of [3, 11, 19]) P.px(D.x + x, y + 1, STAL[0]); }
    ball(P, D.x + D.w - 6, D.y + 29, 2.6, 2.6, MESS); P.rect(D.x + D.w - 7, D.y + 29, 2, 3, GUL[3]); P.rect(D.x - 5, D.y + D.h - 2, D.w + 10, 3, STEN[2]); P.rect(D.x - 5, D.y + D.h - 2, D.w + 10, 1, STEN[0]);
    // hyllan med konsoler
    P.rect(S.x, S.y, S.w, 3, TRA[2]); P.rect(S.x, S.y, S.w, 1, TRA[0]); P.rect(S.x, S.y + 2, S.w, 1, TRA[4]); for (const x of [S.x + 4, S.x + S.w - 8]) asc(P, x, S.y + 3, ['SddD', 'SdD.', 'dD..', 'D...']); P.rect(S.x + 1, S.y + 3, S.w - 2, 1, VAGG[3]);
    for (const lx of [F.x + F.w + 6, D.x - 14]) { sken(lx + 3, 49, 15, 0.42); lykta(P, lx, 45); }
  }, false);
}

// skylten över tavlan (egen bild, så att girlangen hänger bakom den)
export function signSpr() { return spr('skylt', 52, 14, (P) => { P.rect(6, 0, 1, 3, STAL[3]); P.rect(45, 0, 1, 3, STAL[3]); P.rect(1, 3, 50, 10, TRA[2]); P.rect(1, 3, 50, 1, TRA[0]); P.rect(1, 12, 50, 1, TRA[3]); P.rect(1, 4, 1, 8, TRA[1]); for (const [x, y, l] of [[6, 5, 9], [20, 11, 12], [38, 6, 8]]) P.rect(x, y, l, 1, TRA[3]); P.px(3, 8, GUL[1]); P.px(48, 8, GUL[1]); }); }
// s5: det man bygger syns i salen: övningsdocka (gården), brits (sjukstugan), hö och hästsko (stallet)
export function dummySpr(lvl) {
  return spr(`dummy:${lvl}`, 14, 24, (P) => {
    P.rect(6, 13, 2, 9, TR[2]); P.rect(6, 13, 1, 9, TR[1]); P.rect(2, 22, 10, 2, TR[3]); P.rect(2, 22, 10, 1, TR[1]); P.rect(1, 8, 12, 2, TR[2]); P.rect(1, 8, 12, 1, TR[1]);
    ball(P, 7, 10, 4, 4.8, MESS); P.rect(4, 12, 7, 1, TR[3]); asc(P, 5, 8, ['h..h', '.hh.', 'h..h'], { h: GUL[3] }); ball(P, 7, 3.6, 3.4, 3.4, MESS); P.px(6, 3, K); P.px(8, 3, K); P.rect(6, 5, 3, 1, GUL[3]); P.px(3, 14, GUL[1]); P.px(10, 14, GUL[2]); P.px(5, 0, GUL[1]);
    if (lvl > 1) { ball(P, 10.6, 11, 3.4, 4, [STAL[0], STAL[1], STAL[2], STAL[3]]); ball(P, 10.6, 11, 2.4, 3, ROD); P.rect(10, 10, 2, 2, GUL[1]); P.px(10, 10, GUL[0]); }
  });
}
export function cotSpr(lvl) {
  return spr(`cot:${lvl}`, 28, 12, (P) => {
    const F = lvl > 1 ? KRI : ROD; P.rect(1, 1, 2, 11, TR[2]); P.rect(1, 1, 1, 11, TR[0]); P.rect(25, 3, 2, 9, TR[3]); P.rect(25, 3, 1, 9, TR[1]); P.rect(3, 7, 22, 3, TR[2]); P.rect(3, 7, 22, 1, TR[1]); P.rect(3, 9, 22, 1, TR[4]);
    ball(P, 6.5, 4, 3.8, 2.4, [VIT[0], VIT[0], VIT[1], VIT[2]]); P.rect(9, 4, 16, 4, F[1]); P.rect(10, 3, 14, 1, F[0]); P.rect(9, 4, 2, 4, VIT[0]); P.rect(9, 7, 16, 1, F[2]); for (const x of [14, 19]) P.rect(x, 4, 1, 3, F[2]);
    P.rect(16, 4, 3, 3, VIT[0]); P.rect(17, 4, 1, 3, ROD[1]); P.rect(16, 5, 3, 1, ROD[1]);
  });
}
export function haySpr(lvl) {
  return spr(`hay:${lvl}`, 18, 12, (P) => {
    P.rect(1, 3, 14, 9, GUL[1]); P.rect(1, 2, 14, 2, GUL[0]); P.rect(13, 4, 2, 8, GUL[2]); P.rect(1, 11, 14, 1, GUL[3]); for (let i = 0; i < 16; i++) P.rect(2 + (i * 5) % 11, 4 + (i * 3) % 7, 2, 1, i % 3 ? GUL[2] : GUL[0]); for (const y of [5, 9]) { P.rect(1, y, 14, 1, TR[2]); P.px(3, y, TR[1]); }
    P.px(0, 6, GUL[1]); P.px(15, 10, GUL[1]);
    if (lvl > 1) { asc(P, 8, 0, ['..sSSSd..', '.sSSSSSdD', '.DdddDDDe', '..e...2..']); }
  });
}
export function shoeSpr() { return spr('shoe', 10, 10, (P) => asc(P, 1, 1, ['..0112..', '.011123.', '01k..223', '01....23', '01....23', '1k....k3', '.12..23.', '.23..34.'])); }
// bord med mugg, ljus och brödfat
export function tableSpr() {
  return spr('table', 44, 20, (P) => {
    for (const x of [5, 35]) { P.rect(x, 10, 4, 9, TR[2]); P.rect(x, 10, 1, 9, TR[1]); P.rect(x + 3, 10, 1, 9, TR[4]); } P.rect(9, 14, 26, 2, TR[3]); P.rect(9, 14, 26, 1, TR[2]);
    P.rect(1, 5, 42, 3, 0xd8a060); P.rect(1, 5, 42, 1, TR[0]); P.rect(1, 8, 42, 3, TR[2]); P.rect(1, 8, 42, 1, TR[1]); P.rect(1, 10, 42, 1, TR[4]); for (const x of [14, 28]) P.rect(x, 5, 1, 3, TR[1]);
    lathe(P, 10, 1, [2.5, 2.5, 2.5, 2.5, 2.5], [STAL[0], STAL[1], STAL[2], STAL[3]]); P.rect(8, 0, 5, 1, VIT[0]); P.rect(13, 2, 1, 1, STAL[2]); P.rect(14, 2, 1, 2, STAL[2]); P.rect(13, 4, 1, 1, STAL[3]);
    P.rect(17, 5, 11, 1, VIT[1]); ball(P, 20, 3.6, 2.8, 2, TR); ball(P, 24.6, 3.6, 2.8, 2, TR); P.px(19, 3, TR[3]); P.px(24, 3, TR[3]);
    P.rect(34, 2, 2, 3, VIT[0]); P.rect(35, 2, 1, 3, VIT[2]); P.px(34, 0, GUL[0]); P.px(34, 1, GLOD[1]); P.rect(32, 5, 6, 1, GUL[2]);
  });
}

// ======================================================================= KURIOSA (14×14), en per id i data.js CURIOS
const CURIO_DRAW = {
  acorn(P) { ball(P, 7, 8.6, 4, 4.4, [GUL[0], TR[0], TR[1], TR[2], TR[3]]); P.px(7, 13, TR[2]); ball(P, 7, 5, 5, 2.8, TR.slice(1)); for (let x = 3; x < 12; x += 2) P.px(x, 4 + (x >> 1) % 2, TR[4]); P.rect(7, 1, 1, 2, TR[3]); asc(P, 8, 1, ['.lL', 'lLf']); },
  bell(P) { P.rect(6, 1, 2, 1, GUL[2]); lathe(P, 7, 2, [1.5, 2.5, 3, 3.4, 3.6, 3.8, 4.4, 5.4], [VIT[0], ...MESS]); P.rect(2, 9, 11, 1, GUL[3]); ball(P, 7, 11, 1.7, 1.5, MESS.slice(1)); asc(P, 8, 0, ['.R.R', 'RqRq', '.R..']); },
  whistle(P) { ball(P, 6, 7.6, 4.6, 4.8, TR); P.rect(9, 6, 4, 3, TR[1]); P.rect(9, 6, 4, 1, TR[0]); P.rect(9, 8, 4, 1, TR[3]); ball(P, 4.6, 6, 1.9, 1.9, [GUL[0], GUL[1]]); ball(P, 8.4, 6, 1.9, 1.9, [GUL[0], GUL[1]]); P.px(4, 6, K); P.px(8, 6, K); P.px(6, 8, GUL[2]); P.px(2, 2, TR[2]); P.px(3, 3, TR[1]); P.px(10, 2, TR[2]); P.px(9, 3, TR[2]); },
  glowcap(P) { lathe(P, 7, 7, [1.6, 1.6, 1.8, 2.2, 2.6], [VIT[0], VIT[1], VIT[2]]); ball(P, 7, 5.6, 5.8, 4.4, [VIT[0], ...KRI], { y1: 7 }); for (const [x, y] of [[4, 5], [7, 3], [10, 5], [8, 6]]) { P.px(x, y, VIT[0]); P.px(x + 1, y, KRI[0]); } P.rect(2, 12, 10, 1, GRAS[3]); P.px(3, 11, GRAS[2]); P.px(11, 11, GRAS[2]); },
  bottle(P) { P.rect(5, 0, 3, 2, TR[1]); P.rect(5, 0, 1, 2, TR[0]); lathe(P, 6.5, 2, [1.5, 1.5, 2.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3], [VIT[0], ...KRI]); P.rect(5, 6, 4, 5, PAP[1]); P.rect(5, 6, 4, 1, PAP[0]); P.rect(6, 8, 2, 1, PAP[4]); P.px(6, 10, ROD[2]); },
  pearl(P) { ball(P, 7, 10, 6.4, 3.4, [ROSA[0], ROSA[1], ROSA[2], ROSA[3]]); P.rect(2, 9, 10, 1, ROSA[0]); ball(P, 7, 3.6, 6, 3, [ROSA[3], ROSA[2], ROSA[2], ROSA[1]]); for (let x = 3; x < 12; x += 2) P.px(x, 2, ROSA[1]); ball(P, 7, 7.6, 3, 2.8, [VIT[0], LILA[0], LILA[1], LILA[2]]); P.px(6, 6, VIT[0]); },
  egg(P) { ball(P, 7, 7, 4.4, 5.6, [GUL[0], ...GLOD]); for (const [x, y] of [[5, 4], [8, 5], [6, 8], [9, 9], [4, 7]]) { P.px(x, y, GLOD[3]); P.px(x + 1, y + 1, GLOD[3]); } P.rect(2, 11, 10, 2, TR[2]); for (let x = 2; x < 12; x += 2) P.px(x, 11, GUL[2]); P.px(5, 3, VIT[0]); },
  jar(P) { P.rect(4, 0, 6, 2, TR[2]); P.rect(4, 0, 6, 1, TR[0]); lathe(P, 7, 2, [3, 4, 4, 4, 4, 4, 4, 4, 4, 3.6, 3], [VIT[0], ICE[0], ICE[1], ICE[2]]); ball(P, 7, 8.4, 2.6, 3, [GUL[0], GUL[1], GLOD[1], GLOD[2]]); P.px(7, 5, GLOD[1]); P.px(6, 4, GUL[1]); P.rect(4, 4, 1, 5, VIT[0]); },
  globe(P) { ball(P, 7, 6, 5.6, 5.6, [VIT[0], ICE[0], ICE[1], ICE[2], ICE[3]]); P.rect(3, 8, 8, 2, VIT[0]); asc(P, 5, 3, ['..T..', '.TTU.', '.TUU.', 'TTUUU', '..D..'], { T: PINE[1], U: PINE[2] }); P.px(4, 4, VIT[0]); P.px(10, 5, VIT[0]); P.px(4, 7, VIT[0]); box(P, 2, 11, 10, 2, TR); },
  horn(P) { limb(P, 2, 3, 6, 9, 1, 1.9, [VIT[0], ICE[1], ICE[2], ICE[3]]); limb(P, 6, 9, 11, 7, 1.9, 2.8, [VIT[0], ICE[1], ICE[2], ICE[3]]); ball(P, 12, 6.4, 1.6, 2.8, [ICE[4], ICE[3]]); P.linje(3, 6, 5, 5, GUL[1]); P.linje(7, 7, 8, 10, GUL[1]); P.px(3, 6, GUL[0]); P.px(7, 7, GUL[0]); asc(P, 4, 11, ['RqRqR']); },
};
export function curioSpr(id, dim = false) {
  return spr(`cu:${id}:${dim ? 1 : 0}`, 14, 14, (P) => { CURIO_DRAW[id]?.(P); if (dim) for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) if (P.get(x, y) >= 0) P.px(x, y, 0xa8967c); });
}

// ======================================================================= HUSDJUR vid brasan (17×13, f = blink/svans)
const oga = (P, x, y, f, stangt) => { P.px(x, y, f ? stangt : K); };
const PET_DRAW = {
  cat(P, f) { const r = [0xf4b878, 0xe08a48, 0xb8622e, 0x864222]; limb(P, 13, 9, 15, 3 + f, 1.5, 1.1, r); ball(P, 9.5, 8.4, 5, 3.8, r); ball(P, 4.6, 5.6, 3.8, 3.4, r); asc(P, 1, 0, ['n....n.', 'nN..nN.', 'nZN.NZM'], { n: r[0], N: r[1], M: r[2] }); oga(P, 3, 5, f, r[3]); oga(P, 6, 5, f, r[3]); P.px(4, 6, ROSA[2]); P.rect(3, 7, 4, 1, VIT[0]); for (const x of [8, 10, 12]) P.rect(x, 5, 1, 2, r[2]); P.rect(4, 11, 3, 1, VIT[0]); P.rect(10, 11, 3, 1, r[2]); P.rect(5, 9, 2, 2, VIT[0]); },
  hedgehog(P, f) { ball(P, 9, 7.6, 6.4, 4.8, [0xb08a68, 0x86603e, 0x5e402c, 0x422a20]); for (let i = 0; i < 22; i++) { const x = 5 + (i * 7) % 10, y = 3 + (i * 5) % 7; if (P.get(x, y) >= 0) { P.px(x, y, 0xd8b890); P.px(x + 1, y + 1, 0x422a20); } } for (let x = 5; x < 15; x += 2) P.px(x, 2 + (Math.abs(x - 9) > 3 ? 1 : 0), 0x86603e); ball(P, 3.6, 8.8, 3, 2.4, [TR[0], TR[0], TR[1], TR[2]]); P.px(0, 9, K); oga(P, 3, 8, f, TR[2]); P.px(4, 10, ROSA[1]); P.rect(4, 12, 2, 1, TR[2]); P.rect(11, 12, 2, 1, TR[2]); },
  pup(P, f) { const r = [VIT[0], ICE[0], ICE[1], ICE[2]], g = [ICE[2], ICE[3], ICE[4]]; limb(P, 13, 8, 15, 4 + f * 2, 1.5, 1.2, g); ball(P, 9.6, 8, 5, 3.6, [g[0], ICE[2], g[1], g[2]]); ball(P, 8.6, 9.6, 4, 2.4, r); ball(P, 4.6, 5.4, 3.8, 3.6, r); asc(P, 1, 0, ['.n...n.', 'nN...Nn', 'nNNNNNn', '.N.N.N.'], { n: g[0], N: g[1] }); oga(P, 3, 5, f, g[1]); oga(P, 6, 5, f, g[1]); P.rect(3, 6, 2, 1, K); P.px(4, 8, ROD[1]); P.rect(6, 8, 3, 1, ROD[1]); P.px(7, 9, GUL[1]); P.rect(5, 11, 2, 2, r[1]); P.rect(11, 11, 2, 2, r[2]); },
  fox(P, f) { const r = [VIT[0], VIT[0], ICE[1], ICE[2]]; limb(P, 12, 9, 15, 5 - f, 2, 2.4, r); P.px(15, 3 - f, ICE[3]); ball(P, 9, 8.4, 4.8, 3.6, r); ball(P, 4.6, 6, 3.7, 3.2, r); asc(P, 1, 0, ['w....w.', 'wW..wW.', 'wZW.wZz', 'www.wwz']); oga(P, 3, 5, f, ICE[3]); oga(P, 6, 5, f, ICE[3]); P.px(1, 7, K); P.px(2, 7, ICE[1]); P.rect(4, 11, 3, 1, ICE[1]); P.rect(10, 11, 3, 1, ICE[2]); P.rect(6, 9, 2, 1, ICE[1]); },
  hare(P, f) { const r = [0xf0d0a0, 0xd8a870, 0xb07e4c, 0x845834]; asc(P, 2, -0 + f, ['n...n', 'nZ.nZ', 'nZ.nZ', 'nN.nN', 'nN.NM'], { n: r[0], N: r[1], M: r[2] }); ball(P, 9.6, 8.6, 5, 4, r); ball(P, 4.8, 7, 3.4, 3, r); ball(P, 14.4, 8.4, 2, 2, [VIT[0], VIT[0], VIT[1], VIT[2]]); oga(P, 4, 6, f, r[3]); P.px(1, 7, ROSA[2]); P.rect(3, 9, 3, 1, VIT[1]); P.rect(5, 12, 3, 1, r[2]); P.rect(10, 12, 4, 1, r[2]); P.rect(10, 8, 3, 1, r[2]); },
  owl(P, f) { const r = [VIT[0], VIT[0], ICE[1], ICE[2]]; ball(P, 8, 7.4, 5.4, 5.4, r); asc(P, 3, 0, ['w........w', 'ww......Wz', '.www..WWz.']); ball(P, 5.6, 5.4, 2.4, 2.4, [GUL[0], GUL[1], GUL[1], GUL[2]]); ball(P, 10.4, 5.4, 2.4, 2.4, [GUL[0], GUL[1], GUL[1], GUL[2]]); if (f) { P.rect(4, 5, 3, 1, GUL[3]); P.rect(9, 5, 3, 1, GUL[3]); } else { P.rect(5, 5, 2, 2, K); P.rect(10, 5, 2, 2, K); P.px(5, 5, VIT[0]); P.px(10, 5, VIT[0]); } P.rect(7, 7, 2, 2, GUL[2]); P.px(7, 7, GUL[1]); for (const [x, y] of [[5, 9], [8, 10], [11, 9], [6, 11], [10, 11]]) P.px(x, y, STEN[2]); P.rect(2, 7, 2, 4, ICE[1]); P.rect(12, 7, 2, 4, ICE[2]); P.rect(6, 12, 1, 1, GUL[2]); P.rect(9, 12, 1, 1, GUL[2]); },
};
export function petSpr(id, f = 0) { return spr(`pet:${id}:${f}`, 17, 13, (P) => PET_DRAW[id]?.(P, f), true, 1, 1); }

// ======================================================================= FANOR
const BAN = {
  teal: { c: KRI, em(P, x, y) { P.rect(x + 7, y + 6, 12, 12, STEN[2]); P.rect(x + 7, y + 6, 1, 12, STEN[0]); P.rect(x + 18, y + 6, 1, 12, STEN[3]); for (const i of [7, 11, 16]) P.rect(x + i, y + 4, 3, 2, STEN[1]); P.rect(x + 10, y + 10, 6, 8, TR[3]); P.rect(x + 11, y + 9, 4, 1, TR[3]); P.rect(x + 10, y + 10, 3, 8, TR[2]); P.px(x + 14, y + 14, GUL[1]); for (const [a, b] of [[6, 5], [19, 5], [5, 9], [20, 10]]) { ball(P, x + a + 0.5, y + b + 0.5, 1.9, 1.9, LILA); } asc(P, x + 3, y + 3, ['.lL', 'LLf']); asc(P, x + 20, y + 2, ['lL.', 'LLf']); } },
  crimson: { c: ROD, em(P, x, y) { for (const [a, b] of [[10, 9], [15, 9], [12.5, 13], [8, 13], [17, 13], [12.5, 6.5]]) ball(P, x + a + 0.5, y + b, 2.8, 2.8, [LILA[0], LILA[1], LILA[2], LILA[3]]); asc(P, x + 9, y + 2, ['..lL.lL.', '.lLLLLLf', '..ff.ff.']); P.rect(x + 12, y + 16, 2, 4, GRAS[3]); } },
  frost: { c: [ICE[1], ICE[2], ICE[3], ICE[4]], em(P, x, y) { const c = VIT[0]; P.rect(x + 12, y + 3, 2, 16, c); for (let i = -8; i <= 8; i++) { const k = Math.round(i * 0.55); P.rect(x + 12 + i, y + 10 + k, 2, 1, c); P.rect(x + 12 + i, y + 11 - k, 2, 1, c); } for (const [a, b] of [[10, 4], [15, 4], [10, 17], [15, 17], [5, 8], [20, 8], [5, 13], [20, 13]]) P.px(x + a, y + b, c); P.rect(x + 12, y + 10, 2, 2, ICE[3]); } },
  lantern: { c: [0x74587c, PLUM[0], PLUM[1], PLUM[2]], em(P, x, y) { P.rect(x + 12, y + 1, 2, 3, STAL[2]); P.rect(x + 9, y + 4, 8, 2, ROD[2]); P.rect(x + 9, y + 4, 8, 1, ROD[0]); ball(P, x + 13, y + 11, 5.4, 5.6, [GUL[0], GUL[0], GUL[1], GUL[2]]); ball(P, x + 12.6, y + 11.4, 2, 3.4, [VIT[0]]); P.rect(x + 10, y + 7, 1, 8, ROD[1]); P.rect(x + 15, y + 7, 1, 8, ROD[2]); P.rect(x + 9, y + 16, 8, 2, ROD[2]); P.rect(x + 12, y + 18, 2, 3, GUL[2]); } },
  star: { c: [BLA[1], BLA[2], BLA[3], 0x1e3060], em(P, x, y) { for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) { const a = Math.hypot(i - 6.5, j - 6.5), b = Math.hypot(i - 10, j - 4.5); if (a < 6 && b > 5.2) P.px(x + 9 + i, y + 3 + j, i < 4 ? GUL[0] : GUL[1]); } for (const [a, b] of [[5, 5], [7, 14], [15, 18], [20, 15], [18, 7]]) { P.px(x + a, y + b, VIT[0]); P.px(x + a - 1, y + b, GUL[0]); P.px(x + a + 1, y + b, GUL[0]); P.px(x + a, y + b - 1, GUL[0]); P.px(x + a, y + b + 1, GUL[0]); } } },
  blossom: { c: [GRAS[0], GRAS[2], GRAS[3], GRAS[4]], em(P, x, y) { P.linje(x + 4, y + 19, x + 20, y + 5, TR[3]); P.linje(x + 5, y + 19, x + 21, y + 5, TR[2]); P.linje(x + 12, y + 12, x + 8, y + 5, TR[3]); for (const [a, b] of [[8, 5], [17, 6], [14, 11], [6, 13], [20, 14], [12, 18]]) { ball(P, x + a + 0.5, y + b + 0.5, 2.9, 2.7, [VIT[0], ROSA[0], ROSA[1], ROSA[2]]); P.px(x + a, y + b, GUL[1]); } } },
  sun: { c: [GLOD[0], GLOD[1], GLOD[2], GLOD[3]], em(P, x, y) { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; P.linje(x + 13 + Math.round(Math.cos(a) * 6), y + 11 + Math.round(Math.sin(a) * 6), x + 13 + Math.round(Math.cos(a) * (i % 2 ? 8 : 9)), y + 11 + Math.round(Math.sin(a) * (i % 2 ? 8 : 9)), i % 2 ? GUL[1] : GUL[0]); } ball(P, x + 13, y + 11, 5.4, 5.4, [VIT[0], GUL[0], GUL[1], GUL[2]]); P.px(x + 11, y + 10, GUL[3]); P.px(x + 15, y + 10, GUL[3]); P.rect(x + 12, y + 13, 3, 1, GUL[3]); } },
  gold: { c: GUL, em(P, x, y) { asc(P, x + 7, y + 4, ['rRRRRRRRRRRq', 'rRRRRwwRRRqq', 'rRRRRwwRRRqq', 'rRwwwwwwwwqq', 'rRwwwwwwwwqq', 'rRRRRwwRRRqq', '.RRRRwwRRRq.', '.rRRRwwRRqq.', '..RRRwwRqq..', '...RRRRqq...', '....RRqQ....', '.....qQ.....']); } },
};
function duk(P, x, y, w, h, c) {   // tyg med veck, bård och spets
  P.rect(x, y, w, h, c[1]); for (let i = 0; i < w; i++) { const f = Math.sin(i / w * Math.PI * 3.2 + 0.6); if (f > 0.72) P.rect(x + i, y, 1, h, A.mix(c[1], c[0], 0.5)); else if (f < -0.72) P.rect(x + i, y, 1, h, A.mix(c[1], c[2], 0.5)); }
  P.rect(x, y, 2, h, c[0]); P.rect(x + w - 2, y, 2, h, c[2]); P.rect(x, y, w, 1, c[0]); P.rect(x, y + 1, w, 1, c[2]);
}
export function bannerSpr(id) {
  const b = BAN[id]; if (!b) return null;
  return spr('ban:' + id, 28, 30, (P) => {
    const x = 1, y = 1; duk(P, x, y, 26, 22, b.c); for (let i = 0; i < 6; i++) { P.rect(x + i * 2 + 1, y + 22 + i, 24 - i * 4, 1, b.c[1]); P.rect(x + i * 2, y + 21 + i, 2, 1, GUL[0]); P.rect(x + 24 - i * 2, y + 21 + i, 2, 1, GUL[2]); } P.rect(x + 12, y + 27, 2, 1, GUL[1]);
    b.em(P, x, y); P.px(x + 12, y + 28, GUL[1]); P.px(x + 13, y + 28, GUL[2]);
  });
}
// en liten fana för utseenderutan (14×16)
const SMA = { teal: ['7.7.7', '77777', '77D77', '7DDD7', '7DDD7'], crimson: ['.lLf.', 'PoPoP', '.PoP.', '..P..'], frost: ['w.w.w', '.www.', 'wwwww', '.www.', 'w.w.w'], lantern: ['.RRR.', 'GggGh', 'GgwGh', 'GggGh', '.RRR.'], star: ['.gg..', 'gg...', 'gg..w', 'ggg.g', '.gggh'], blossom: ['.Z.Z.', 'ZwZwZ', '.ZGZ.', 'ZwZwZ', '.Z.Z.'], sun: ['g.g.g', '.gGg.', 'gGwGg', '.gGg.', 'g.g.g'], gold: ['RRwRR', 'RRwRR', 'wwwww', 'RRwRR', '.RwR.'] };
export function bannerIcon(id) {
  return spr('bani:' + id, 14, 16, (P) => { const c = BAN[id].c; duk(P, 1, 1, 12, 10, c); for (let i = 0; i < 4; i++) P.rect(2 + i, 11 + i, 10 - i * 2, 1, i ? c[1] : c[2]); P.rect(5, 14, 4, 1, GUL[1]); asc(P, 5, 4, SMA[id]); });
}
// festlyktor i en girlang under takbjälken (Frostlyktefesten) eller körsbärsblom (Vårfesten)
export function garlandSpr(w, f, kind = 'lantern') {
  const bag = (x) => 2 + Math.round(Math.sin(x / 16 * Math.PI) * 2 + 2);
  if (kind === 'blossom') return spr(`garb:${w}:${f}`, w, 14, (P) => {
    for (let x = 0; x < w; x++) { P.px(x, bag(x), TR[3]); if (x % 3) P.px(x, bag(x) - 1, TR[2]); }
    for (let i = 0, x = 6; x < w - 4; x += 11, i++) { const y = bag(x) + 1 + ((i + f) % 3 === 0 ? 1 : 0), v = (i + f) % 4 === 0; ball(P, x + 0.5, y + 2, 2.9, 2.7, v ? [VIT[0], VIT[0], ROSA[0], ROSA[1]] : [VIT[0], ROSA[0], ROSA[1], ROSA[2]]); P.px(x, y + 2, GUL[1]); if (i % 3 === 1) asc(P, x + 4, y - 1, ['.lL', 'LLf']); }
  });
  return spr(`gar:${w}:${f}`, w, 14, (P) => {
    for (let x = 0; x < w; x++) P.px(x, bag(x), PINE[2 + (x % 3 === 0 ? 1 : 0)]); for (let x = 1; x < w; x += 3) { P.px(x, bag(x) - 1, PINE[1]); P.px(x + 1, bag(x) + 1, PINE[3]); }
    const cols = [ROD, GUL, KRI, LILA];
    for (let i = 0, x = 8; x < w - 6; x += 16, i++) { const y = bag(x) + 1, c = cols[(i + f + 8) % 4], on = (i + f) % 2; P.px(x, y, STAL[3]); P.rect(x - 1, y + 1, 3, 1, STAL[3]); ball(P, x + 0.5, y + 5, 3, 3.4, on ? [VIT[0], c[0], c[1], c[2]] : [c[0], c[1], c[1], c[2]]); P.px(x - 1, y + 4, on ? VIT[0] : c[0]); P.px(x, y + 5, on ? VIT[0] : c[0]); P.rect(x - 1, y + 8, 3, 1, STAL[3]); }
  });
}
void [kon, VAT, SKIF];
