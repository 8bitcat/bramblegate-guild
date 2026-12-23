// Monstren i Titta-vyn och Veckans odjur, ritade som volymer med formverktyget. Alla tittar åt vänster, två rutor (f 0/1).
// w/h = rutan (foePos och liv-mätaren utgår från den), r = färgramp för området [ljus, mellan, mörk, mörkast].
import { spr, asc, ball, limb, lathe, box, kon, C, K, TRA, STEN, STAL, GUL, ROD, GRAS, VAT, VIT, GLOD, ICE, PLUM } from './form.js';

const oga = (P, x, y, c = GUL[0]) => { P.rect(x, y, 2, 2, K); P.px(x, y, c); };
const tand = (P, x, y) => { P.px(x, y, VIT[0]); };
export const MON = {
  wolf: { w: 28, h: 19, hp: 1, spd: 0.3, draw(P, r, f) {
    const b = f ? 1 : 0, d = [r[1], r[2], r[3], r[3]];
    limb(P, 23, 8, 27, 4 + b * 2, 2, 1.2, r); limb(P, 26, 5 + b * 2, 27, 3 + b * 2, 1.2, 0.8, [r[0], r[0], r[1]]);
    limb(P, 11, 11, 10 + b * 2, 17, 1.7, 1.2, d); limb(P, 21, 11, 23 - b * 2, 17, 1.9, 1.2, d);
    ball(P, 19.5, 9, 5.4, 4.2, r); ball(P, 13, 8.8, 6, 5, r); limb(P, 12, 12, 13 - b * 2, 17.4, 1.8, 1.3, r); limb(P, 20, 12, 19 + b * 2, 17.4, 2, 1.3, r);
    for (const [x, y] of [[9, 4], [11, 3], [13, 4], [15, 5], [17, 5]]) { P.px(x, y, r[0]); P.px(x + 1, y + 1, r[2]); }
    ball(P, 7, 7, 4.4, 4, r); limb(P, 5, 8.6, 1.6, 9.4, 2, 1.4, r); P.rect(0, 8, 2, 1, K); P.rect(1, 11, 5, 1, r[3]); tand(P, 2, 11); tand(P, 4, 11); asc(P, 6, 0, ['n..N', 'nN.NM', 'nNNNM'], { n: r[0], N: r[1], M: r[2] }); oga(P, 5, 6);
    P.rect(11, 18, 4, 1, r[3]); P.rect(19, 18, 4, 1, r[3]);
  } },
  rat: { w: 17, h: 11, hp: 0.6, spd: 0.4, draw(P, r, f) {
    const b = f ? 1 : 0; P.linje(13, 8, 16, 5 + b, C.rod[0]); P.linje(16, 5 + b, 16, 3 + b, 0xdc7890); ball(P, 9.4, 6.6, 5, 3.9, r); ball(P, 4.6, 6.6, 3.2, 2.8, r); P.rect(0, 7, 2, 1, r[1]); P.px(0, 7, ROD[0]); ball(P, 6, 3.2, 2, 2, [r[1], 0xf6aab8, 0xdc7890]); P.px(3, 5, K); P.px(3, 8, VIT[0]); P.rect(4 + b, 10, 2, 1, 0xf6aab8); P.rect(10 - b, 10, 3, 1, 0xf6aab8); P.px(0, 5, r[2]); P.px(1, 9, r[2]);
  } },
  boar: { w: 27, h: 19, hp: 1.3, spd: 0.25, draw(P, r, f) {
    const b = f ? 1 : 0; limb(P, 25, 7, 26, 11, 0.9, 0.8, [r[2], r[3]]); limb(P, 11, 13, 10 + b, 17.5, 1.8, 1.4, [r[2], r[3], r[3]]); limb(P, 22, 13, 23 - b, 17.5, 1.9, 1.4, [r[2], r[3], r[3]]);
    ball(P, 16, 9, 9.4, 6.6, r); for (let x = 8; x < 24; x += 2) { const y = 3 + Math.round(Math.abs(x - 14) / 5); P.rect(x, y - 2, 1, 3, r[3]); P.px(x + 1, y - 1, r[2]); }
    limb(P, 13, 14, 13 - b, 17.6, 2, 1.5, r); limb(P, 20, 14, 20 + b, 17.6, 2, 1.5, r); P.rect(11, 18, 4, 1, PLUM[2]); P.rect(18, 18, 4, 1, PLUM[2]);
    ball(P, 6.6, 9.6, 5, 4.6, r); ball(P, 2.4, 11, 2.4, 2.6, [r[0], ROD[0], 0xc87860, r[2]]); P.px(1, 10, K); P.px(1, 12, K); asc(P, 7, 3, ['nN.', 'NNM', '.MM'], { n: r[0], N: r[2], M: r[3] }); oga(P, 5, 7, ROD[1]); asc(P, 3, 10, ['w..', 'wW.', '.wW'], {}); for (let i = 0; i < 9; i++) P.rect(12 + (i * 5) % 11, 6 + (i * 3) % 6, 2, 1, i % 2 ? r[2] : r[0]);
  } },
  troll: { w: 26, h: 31, hp: 2.2, spd: 0.2, draw(P, r, f) {
    const b = f ? 1 : 0; limb(P, 21, 14, 24, 22, 3.2, 2.6, [r[1], r[2], r[3], r[3]]); limb(P, 9, 24, 8, 28.6, 3, 2.6, r); limb(P, 17, 24, 18, 28.6, 3, 2.6, [r[1], r[2], r[3]]); P.rect(5, 29, 7, 2, r[2]); P.rect(15, 29, 7, 2, r[3]); P.px(5, 30, VIT[2]); P.px(7, 30, VIT[2]);
    ball(P, 13, 17, 9, 9.4, r); ball(P, 11, 19, 6, 6, [r[0], r[0], r[1], r[2]]); P.rect(6, 23, 14, 3, TRA[2]); P.rect(6, 23, 14, 1, TRA[1]); for (let x = 6; x < 20; x += 3) P.rect(x, 26, 2, 2, TRA[3]);
    ball(P, 9.6, 7.6, 6.4, 5.6, r); ball(P, 3.4, 8.8, 2.4, 2, [r[0], r[0], r[1], r[2]]); oga(P, 5, 5); oga(P, 10, 5); P.rect(4, 4, 3, 1, r[3]); P.rect(10, 4, 3, 1, r[3]); P.rect(4, 11, 7, 1, r[3]); asc(P, 5, 10, ['w...w', 'W...W']); P.rect(15, 6, 3, 2, r[1]); P.px(17, 5, r[0]);
    for (const [x, y] of [[6, 1], [11, 0], [15, 3], [19, 12], [16, 10], [20, 17]]) { P.rect(x, y, 3, 2, GRAS[2]); P.px(x, y, GRAS[0]); P.px(x + 2, y + 1, GRAS[4]); }
    limb(P, 5, 14 - b, 3, 21 - b * 3, 3, 2.7, r); limb(P, 3, 23 - b * 4, 1, 12 - b * 5, 1.2, 2.4, TRA.slice(0, 4)); P.px(0, 11 - b * 5 < 0 ? 0 : 11 - b * 5, TRA[3]); ball(P, 3, 21.5 - b * 3, 2.6, 2.4, r);
  } },
  crab: { w: 25, h: 16, hp: 1.1, spd: 0.28, draw(P, r, f) {
    const u = f ? 1 : 0; for (let i = 0; i < 3; i++) { P.linje(7 + i * 2, 11, 3 + i * 3 + u, 15, r[2]); P.linje(15 + i * 2, 11, 16 + i * 3 - u, 15, r[3]); }
    limb(P, 5, 10, 3, 6 - u, 1.4, 1.4, r); limb(P, 20, 10, 22, 6 + u, 1.4, 1.4, r); ball(P, 3.4, 4 - u, 3.4, 3.2, r); P.rect(1, 0, 2, 4 - u, K); P.rect(1, 0, 2, 3 - u, -1); P.px(3, 1, r[0]); ball(P, 21.6, 4.4 + u, 3.4, 3.2, r); P.rect(22, 1 + u, 1, 3, r[3]);
    ball(P, 12.4, 10, 8.4, 4.8, r); for (const [x, y] of [[9, 7], [14, 7], [17, 9], [7, 9]]) { P.px(x, y, r[0]); P.px(x + 1, y, r[0]); } P.rect(7, 13, 11, 1, r[3]); P.rect(9, 3, 1, 3, r[2]); P.rect(13, 3, 1, 3, r[2]); P.rect(8, 1, 3, 3, VIT[0]); P.rect(12, 1, 3, 3, VIT[0]); P.rect(8, 2, 2, 2, K); P.rect(12, 2, 2, 2, K); P.rect(8, 11, 5, 1, r[3]); P.px(8, 10, r[3]);
  } },
  ghost: { w: 19, h: 22, hp: 0.9, spd: 0.33, draw(P, r, f) {
    const s = f ? 1 : 0; ball(P, 9, 8, 7.6, 7.6, [r[0], r[0], r[1], r[2]]); for (let y = 8; y < 20; y++) for (let x = 2; x < 17; x++) { const wob = Math.sin((x + s * 2) * 1.25) * 2, edge = 18 + wob; if (y > edge) continue; P.px(x + (y > 15 ? s : 0), y, x < 7 ? r[0] : x < 12 ? (y > 15 ? r[1] : r[0]) : x < 15 ? r[1] : r[2]); }
    limb(P, 2.6, 11, 0.8, 9 - s, 1.8, 1.4, [r[0], r[0], r[1]]); limb(P, 15, 12, 18, 10 + s, 1.8, 1.4, [r[1], r[1], r[2]]);
    P.rect(4, 6, 3, 4, K); P.rect(9, 6, 3, 4, K); P.px(4, 7, r[2]); P.px(9, 7, r[2]); P.px(5, 6, VIT[0]); P.px(10, 6, VIT[0]); P.rect(6, 12, 4, 3, r[3]); P.rect(6, 12, 4, 1, K); P.px(3, 10, 0xf6aab8); P.px(12, 10, 0xf6aab8); P.rect(4, 2, 4, 1, VIT[0]); P.px(3, 3, VIT[0]);
  } },
  bandit: { w: 20, h: 29, hp: 1.2, spd: 0.32, draw(P, r, f) {
    const b = f ? 1 : 0; P.rect(4, 11, 13, 13, r[3]); P.rect(5, 23, 11, 2, r[3]); limb(P, 8, 22, 7 - b, 26, 1.8, 1.5, [TRA[2], TRA[3], TRA[4]]); limb(P, 12.6, 22, 14 + b, 26, 1.8, 1.5, [TRA[3], TRA[4]]); P.rect(4 - b, 26, 5, 3, TRA[3]); P.rect(4 - b, 26, 5, 1, TRA[2]); P.rect(12 + b, 26, 5, 3, TRA[4]);
    ball(P, 10, 16, 5.6, 6.6, r); P.rect(5, 19, 10, 2, TRA[3]); P.rect(5, 19, 10, 1, TRA[2]); box(P, 8, 19, 3, 2, GUL); P.linje(7, 11, 14, 18, TRA[2]); P.linje(7, 12, 13, 18, TRA[3]);
    limb(P, 14.6, 13, 16.6, 18, 1.9, 1.6, [r[1], r[2], r[3]]); ball(P, 16.8, 19.4, 1.6, 1.6, C.hud[2]);
    ball(P, 9.6, 7, 6, 6.6, r); asc(P, 13, 0, ['..N', '.NM', 'NM.'], { N: r[1], M: r[3] }); P.rect(4, 5, 8, 5, r[3]); P.rect(4, 6, 7, 3, C.hud[2][1]); P.rect(4, 6, 7, 1, C.hud[2][2]); P.rect(4, 7, 2, 1, K); P.rect(8, 7, 2, 1, K); P.px(4, 7, VIT[0]); P.px(8, 7, VIT[0]); asc(P, 3, 9, ['rRRRRRRRq', 'RRRRRRRqq', '.RRRRqqq.', '..RRqq...', '...q.....']);
    limb(P, 5.4, 13, 3.4, 16 - b * 2, 1.9, 1.6, r); ball(P, 2.8, 17 - b * 3, 1.7, 1.7, C.hud[2]); const y = 16 - b * 3; P.linje(2, y - 1, 0, y - 9, STAL[0]); P.linje(3, y - 1, 1, y - 9, STAL[2]); P.rect(0, y, 5, 1, GUL[2]);
  } },
  bird: { w: 22, h: 16, hp: 0.6, spd: 0.42, fly: true, draw(P, r, f) {
    limb(P, 15, 9, 21, 11, 2.2, 1.2, [r[1], r[2], r[3]]); P.px(21, 12, r[3]); P.px(20, 13, r[3]); ball(P, 11, 9, 5.6, 4, r); ball(P, 5.4, 6.4, 3.8, 3.4, r); asc(P, 0, 6, ['.GGg', 'hGGG', '.hHH']); oga(P, 4, 5); P.px(7, 2, r[1]); P.px(8, 1, r[2]);
    if (f) { limb(P, 11, 7, 15, 1.4, 2.6, 1.4, r); for (const x of [12, 14, 16, 18]) P.linje(x, 5, x + 2, 0, r[2]); P.linje(10, 6, 14, 1, r[0]); } else { limb(P, 11, 9, 15, 14, 2.8, 1.4, [r[0], r[1], r[2], r[3]]); for (const x of [12, 14, 16]) P.linje(x, 11, x + 2, 15, r[3]); P.linje(9, 8, 14, 13, r[0]); }
    P.px(9, 13, GUL[2]); P.px(10, 13, GUL[2]);
  } },
  serpent: { w: 24, h: 31, hp: 1.6, spd: 0.24, draw(P, r, f) {
    const s = f ? 0.5 : 0, bk = [VIT[0], r[0], r[0], r[1]]; limb(P, 19, 25, 21, 19 - s * 2, 2.6, 1.4, r); asc(P, 19, 14 - (f ? 1 : 0), ['N..N', 'NNNM', '.NM.'], { N: r[1], M: r[2] });
    let px = 11, py = 27; for (let i = 0; i <= 12; i++) { const t = i / 12, x = 12 + Math.sin(t * 4.2 + s) * 3.4 - t * 1.5, y = 27 - t * 19; limb(P, px, py, x, y, 4.4 - t * 0.9, 4.3 - t * 0.9, r); px = x; py = y; } for (let i = 1; i < 11; i++) { const t = i / 12, x = 12 + Math.sin(t * 4.2 + s) * 3.4 - t * 1.5, y = 27 - t * 19; P.rect(x - 3, y, 3, 1, bk[i % 2]); P.px(x + 3, y, r[3]); P.px(x + 4, y - 1, r[2]); }
    ball(P, 8, 6.4, 5.6, 4.2, r); limb(P, 6, 7.4, 2, 8, 2.8, 2, r); P.rect(0, 9, 7, 1, r[3]); tand(P, 1, 10); tand(P, 4, 10); P.px(0, 7, K); oga(P, 5, 4); asc(P, 9, 0, ['.N..N', 'NM.NM', 'NMNMM', 'NNMM.'], { N: ROD[0], M: ROD[2] }); P.linje(0, 11, -2, 12, ROD[1]);
    ball(P, 12, 28.4, 11, 2.8, VAT.slice(0, 4)); P.rect(3, 27, 5, 1, VIT[0]); P.rect(15, 27, 6, 1, VIT[0]); P.rect(6, 29, 9, 1, VAT[0]);
  } },
  imp: { w: 18, h: 22, hp: 0.9, spd: 0.36, fly: true, draw(P, r, f) {
    const s = f ? 1 : 0; for (const [x, y, h, w] of [[4 - s, 8, 7, 2], [8, 7, 8 + s, 2.6], [12 + s, 8, 6 + s, 2.2], [15, 10, 5 - s, 1.6]]) for (let i = 0; i < h; i++) { const hw = w * (1 - i / h); P.rect(x - hw, y - i, hw * 2 + 1, 1, i > h - 3 ? r[0] : i > h / 2 ? r[1] : r[2]); }
    ball(P, 9, 13, 7.6, 7.2, [r[1], r[1], r[2], r[3]]); ball(P, 8.4, 13.6, 5.6, 5.4, [r[0], r[1], r[1], r[2]]); ball(P, 8, 14.4, 3.6, 3.6, [VIT[0], r[0], r[0], r[1]]); P.rect(4, 11, 3, 3, K); P.rect(9, 11, 3, 3, K); P.px(4, 11, VIT[0]); P.px(9, 11, VIT[0]); P.px(4, 10, r[3]); P.px(5, 10, r[3]); P.px(10, 10, r[3]); P.px(11, 10, r[3]); P.rect(5, 16, 5, 2, K); P.rect(6, 17, 3, 1, ROD[1]); P.px(5, 16, VIT[0]); P.px(9, 16, VIT[0]);
    limb(P, 2, 14, 0.8, 11 + s, 1.4, 1, r); limb(P, 16, 14, 17.4, 12 - s, 1.4, 1, [r[1], r[2], r[3]]); P.px(3 + s, 1, r[0]); P.px(14 - s, 3, r[0]);
  } },
  golem: { w: 30, h: 32, hp: 2.6, spd: 0.18, draw(P, r, f) {
    const b = f ? 1 : 0, L = GLOD; const blk = (x, y, w, h, k = 0) => { const q = r.slice(k); while (q.length < 4) q.push(r[3]); P.rect(x + 1, y, w - 2, h, q[1]); P.rect(x, y + 1, w, h - 2, q[1]); P.rect(x + 1, y, w - 3, 1, q[0]); P.rect(x, y + 1, 1, h - 3, q[0]); P.rect(x + w - 1, y + 1, 1, h - 2, q[2]); P.rect(x + w - 2, y + 2, 1, h - 3, q[2]); P.rect(x + 1, y + h - 1, w - 2, 1, q[3]); P.px(x + 3, y + 3, q[2]); P.px(x + 4, y + 4, q[2]); };
    blk(23, 10, 7, 9, 1); blk(24, 18 + b, 6, 8, 1); blk(8, 22, 7, 7); blk(17, 22, 7, 7, 1); blk(6, 28, 9, 4); blk(16, 28, 9, 4, 1);
    blk(6, 8, 18, 15); blk(9, 0, 12, 9); P.rect(10, 4, 9, 2, K); P.rect(11, 4, 2, 2, L[0]); P.rect(16, 4, 2, 2, L[0]); P.px(11, 4, GUL[0]); P.px(16, 4, GUL[0]);
    P.linje(9, 11, 13, 15, L[1]); P.linje(13, 15, 12, 20, L[2]); P.linje(13, 15, 19, 12, L[1]); P.linje(19, 12, 21, 16, L[2]); ball(P, 13.5, 15.5, 2.2, 2.2, [GUL[0], L[0], L[1], L[2]]); P.linje(10, 24, 12, 27, L[2]); P.px(20, 25, L[1]); P.rect(11, 1, 4, 1, GRAS[4]); P.px(12, 0, GRAS[3]);
    blk(0, 9 - b, 8, 9); blk(0, 17 - b * 2, 7, 9); P.linje(2, 19 - b * 2, 4, 22 - b * 2, L[1]);
  } },
  slime: { w: 20, h: 15, hp: 0.8, spd: 0.3, draw(P, r, f) {
    const s = f ? 1 : 0; ball(P, 9.6, 9 + s, 9 - (s ? 0 : 0.6), 7.4 - s, r, { y1: 13 }); P.rect(1, 12, 18, 2, r[1]); P.rect(0, 13, 20, 1, r[1]); P.rect(1, 14, 18, 1, r[3]); P.rect(12, 12, 7, 2, r[2]); ball(P, 6, 5.4 + s, 2.6, 1.6, [VIT[0], VIT[0], r[0]]); P.px(3, 8 + s, VIT[0]); P.rect(4, 8 + s, 2, 3, K); P.rect(9, 8 + s, 2, 3, K); P.px(4, 8 + s, VIT[0]); P.px(9, 8 + s, VIT[0]); P.rect(6, 11 + s, 3, 1, r[3]); P.px(14, 6 + s, r[0]); P.px(15, 9 + s, r[0]); P.px(13, 10 + s, r[0]); P.px(3, 11, 0xf6aab8); P.px(11, 11, 0xf6aab8);
  } },
  // 1.1 Frostfjällen
  yeti: { w: 28, h: 32, hp: 2.3, spd: 0.21, draw(P, r, f) {
    const s = f ? 1 : 0, bl = [0xb8d4ec, 0x8cb0d0, 0x6488b0, 0x4a6e9c], pals = (x, y, c) => { P.px(x, y, c); P.px(x, y + 1, c); P.px(x + 1, y + 2, c); };
    limb(P, 22, 14, 25, 22, 3.8, 3, [r[1], r[2], r[3]]); ball(P, 25.4, 24.4, 2.4, 2.2, bl.slice(1)); limb(P, 10, 25, 9, 29, 3.6, 3, r); limb(P, 18.6, 25, 20, 29, 3.6, 3, [r[1], r[2], r[3]]); P.rect(4, 30, 9, 2, bl[1]); P.rect(4, 30, 9, 1, bl[0]); P.rect(16, 30, 9, 2, bl[2]);
    ball(P, 14, 18, 10, 10, r); ball(P, 12, 20, 6.4, 6.4, [r[0], r[0], r[0], r[1]]); ball(P, 11, 8, 7.6, 7.4, r); P.ellips(8, 8, 5, 4, bl[1]); P.ellips(7, 7, 4, 2, bl[0]); oga(P, 4, 6, VIT[0]); oga(P, 9, 6, VIT[0]); P.rect(3, 4, 4, 1, r[2]); P.rect(9, 4, 4, 1, r[2]); P.rect(5, 10, 6, 2, bl[3]); tand(P, 5, 10); tand(P, 10, 10); P.rect(7, 8, 2, 1, bl[2]);
    asc(P, 14, 0, ['..wW', '.wWz', 'wWz.', 'Wz..']); asc(P, 1, 1, ['wW..', '.wW.', '..wW']); for (const [x, y] of [[12, 14], [17, 16], [20, 20], [9, 24], [15, 25], [19, 12], [16, 6]]) pals(x, y, r[2]); for (const [x, y] of [[8, 16], [13, 21], [10, 19]]) pals(x, y, r[1]);
    limb(P, 5, 14 - s, 3, 22 - s * 3, 3.6, 3, r); ball(P, 3, 24.6 - s * 3, 2.8, 2.4, bl); for (const x of [1, 3, 5]) P.px(x, 27 - s * 3, VIT[0]);
  } },
  snowman: { w: 22, h: 30, hp: 1.1, spd: 0.27, draw(P, r, f) {
    const s = f ? 1 : 0; limb(P, 16, 16, 21, 11 - s, 0.8, 0.7, [TRA[2], TRA[3]]); P.linje(20, 12 - s, 21, 9 - s, TRA[3]); P.linje(19, 12 - s, 21, 13 - s, TRA[3]);
    ball(P, 11, 23, 8.4, 7, r); ball(P, 10.6, 11.4, 6, 5.6, r); limb(P, 6, 17, 1, 12 + s, 0.8, 0.7, [TRA[1], TRA[3]]); P.linje(2, 13 + s, 0, 10 + s, TRA[2]); P.linje(2, 13 + s, 0, 14 + s, TRA[2]);
    P.rect(4, 5, 14, 2, PLUM[1]); P.rect(4, 5, 14, 1, PLUM[0]); lathe(P, 11, 0, [4, 4, 4, 4, 4], [0x74587c, PLUM[0], PLUM[1], PLUM[2]]); P.rect(7, 3, 8, 2, ROD[1]); P.rect(7, 3, 3, 1, ROD[0]); asc(P, 12, 1, ['.lL', 'lLf']);
    P.rect(6, 9, 2, 2, K); P.rect(11, 9, 2, 2, K); P.rect(5, 8, 3, 1, K); P.rect(11, 8, 3, 1, K); limb(P, 8, 11.8, 1.6, 12.6, 1.4, 0.6, GLOD); for (const [x, y] of [[6, 14], [8, 15], [10, 15], [12, 14]]) P.px(x, y, K); P.rect(5, 16, 12, 2, ROD[1]); P.rect(5, 16, 12, 1, ROD[0]); P.rect(13, 18, 3, 6, ROD[2]); P.rect(13, 18, 1, 6, ROD[1]); P.rect(13, 20, 3, 1, VIT[0]); for (const y of [20, 23, 26]) { P.rect(8, y, 2, 2, K); P.px(8, y, STEN[2]); }
  } },
  wyrm: { w: 30, h: 24, hp: 1.6, spd: 0.3, fly: true, draw(P, r, f) {
    const v = (x0, y0, x1, y1, x2, y2, far) => { const c = far ? [r[2], r[3]] : [r[0], r[1]]; for (let i = 0; i <= 24; i++) { const t = i / 24; P.linje(x0, y0, Math.round(x1 + (x2 - x1) * t), Math.round(y1 + (y2 - y1) * t), i % 8 === 0 ? r[2] : i % 8 < 5 ? c[0] : c[1]); } P.linje(x0, y0, x1, y1, r[2]); };
    if (f) v(17, 9, 22, 1, 28, 9, true); limb(P, 21, 14, 27, 17, 2.4, 1.2, r); limb(P, 27, 17, 29, 14, 1.2, 0.8, r); P.px(29, 12, r[0]); P.px(28, 13, r[0]);
    ball(P, 16, 14, 7, 5.2, r); ball(P, 14, 16, 5, 3, [VIT[0], ICE[0], r[0], r[1]]); limb(P, 11, 12, 7.6, 7.6, 3, 2.6, r); ball(P, 6.6, 7, 4.4, 3.6, r); limb(P, 5, 8, 1.6, 8.6, 2.2, 1.6, r); P.rect(0, 10, 6, 1, r[3]); tand(P, 1, 11); tand(P, 4, 11); P.px(0, 8, K); oga(P, 4, 5); asc(P, 7, 0, ['..w.w', '.wWwW', 'wWwW.', 'Ww...']); for (const [x, y] of [[11, 7], [13, 8], [16, 8], [19, 9], [22, 12]]) { P.px(x, y, VIT[0]); P.px(x + 1, y + 1, r[2]); }
    limb(P, 13, 18, 12, 21, 1.4, 1.2, [r[1], r[2], r[3]]); limb(P, 19, 18, 20, 21, 1.4, 1.2, [r[2], r[3]]); P.px(11, 22, VIT[0]); P.px(13, 22, VIT[0]); P.px(19, 22, VIT[0]);
    if (f) v(14, 11, 14, 0, 22, 7, false); else v(14, 12, 17, 23, 25, 17, false); P.rect(-2, 12, 2, 1, ICE[1]); P.px(-1, 14, VIT[0]);
  } },
};
// färgramper per område (vale, mist, salt, ash, frost)
const RAMP = {
  wolf: [[0xe4dac8, 0xb4aa9c, 0x847a74, 0x584e50], [0xc0c4b8, 0x8c9088, 0x606464, 0x3e4248], [0xe4dac8, 0xb4aa9c, 0x847a74, 0x584e50], [0xa08a88, 0x6c5a5c, 0x4a3c44, 0x2e242c], [0xfff8ec, 0xdce8f4, 0xa8c0d8, 0x6c88a8]],
  rat: [[0xc4b8a4, 0x948878, 0x6a5e58, 0x463c3c]],
  boar: [[0xd09a62, 0xa06c42, 0x74482e, 0x4c2c20]],
  troll: [[0xa8d08a, 0x74a862, 0x4e7e4a, 0x345838]],
  crab: [[0xffb098, 0xec6850, 0xc23e3a, 0x842434]],
  ghost: [[0xfff8ec, 0xf0e4d8, 0xb4a4c4, 0x6a5c7c], [0xe4fcf4, 0xb4e4da, 0x66b0a8, 0x36706e], [0xe8f6ff, 0xb8d8ff, 0x6a9ce4, 0x3d6cb8], [0xfff0c4, 0xffc080, 0xe06c38, 0x9a3420], [0xf4fbff, 0xcce6f8, 0x7cacd4, 0x4a6e9c]],
  bandit: [[0x9ccc58, 0x67a63e, 0x4a8438, 0x2e5a2c], [0x8cacc0, 0x5e8098, 0x40586e, 0x283a50], [0x7aa8ec, 0x4676c4, 0x2e5296, 0x1e3666], [0xa87450, 0x784a30, 0x542f20, 0x341c12], [0xc8b8e4, 0x9480ba, 0x64528e, 0x3e3060]],
  bird: [[0x8c8498, 0x5c5468, 0x3c3648, 0x221e2c], [0x8c8498, 0x5c5468, 0x3c3648, 0x221e2c], [0xfff8ec, 0xf0e4d0, 0xb8ac9c, 0x847a74], [0xffe098, 0xf4903c, 0xd9532b, 0x8e2e20], [0xfff8ec, 0xeaf0f6, 0xb8c6d6, 0x8494ac]],
  serpent: [[0xb8ecde, 0x6cc0b4, 0x46948e, 0x2c6466], [0xb8ecde, 0x6cc0b4, 0x46948e, 0x2c6466], [0xb8ecde, 0x6cc0b4, 0x46948e, 0x2c6466], [0xb8ecde, 0x6cc0b4, 0x46948e, 0x2c6466], [0xdcf0fc, 0xa4cfee, 0x70a0cc, 0x4a6e9c]],
  imp: [[0xffe898, 0xf6943c, 0xd9532b, 0x962e24], [0xe4fcf0, 0x9ce0cc, 0x4fa89c, 0x2e6e6c], [0xd8ecff, 0x7cb0f0, 0x4478c4, 0x284a88], [0xfff0a0, 0xf6903c, 0xcc4432, 0x842230]],
  golem: [[0xa89690, 0x786a6a, 0x54484e, 0x342a32]],
  slime: [[0xd8f49c, 0x94cc50, 0x5a9a3c, 0x386c2e], [0xcceee6, 0x7cc4bc, 0x4f9d9a, 0x2e6a68], [0xc8e8ff, 0x74c8ea, 0x3e9ad0, 0x2466a4], [0xffd0b0, 0xf0705c, 0xc84040, 0x882438], [0xf4fbff, 0xc8e4f6, 0x94c0e4, 0x6090c0]],
  yeti: [[0xfffaf0, 0xe6edf4, 0xb8c8d8, 0x8498b0]],
  snowman: [[0xfffaf0, 0xe2ecf6, 0xb0c8de, 0x7894b4]],
  wyrm: [[0xd4f6f6, 0x94d8e6, 0x54a4c0, 0x34688c]],
};
export function monSpr(type, reg, f) {
  const m = MON[type], rr = RAMP[type], ramp = rr[Math.min(reg, rr.length - 1)];
  return spr(`mon:${type}:${Math.min(reg, rr.length - 1)}:${f}`, m.w, m.h, (P) => m.draw(P, ramp, f), true, 3, 3);
}
void [kon, GUL];
