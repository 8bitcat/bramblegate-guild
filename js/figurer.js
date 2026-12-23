// Hjältarna (sju klasser) och de små kartfigurerna. Rutan är 18×29 med 3 bildpunkters marginal för plym, hattar och
// vapen (spr ox/oy, blit drar av den). Figurerna står i halvprofil åt höger, så att blitF ger dem riktning åt båda håll.
import { spr, asc, ball, limb, box, C, K, TRA, STAL, GUL, ROD, GRAS, LILA, BLA, VIT, KRI, GLOD, PLUM } from './form.js';

const HAIR = [[0xa8724a, 0x7a4c2c, 0x502e1c], [0xf8dc88, 0xdcae50, 0xa87a30], [0xe88850, 0xb8552e, 0x7e3422], [0x5e4c4e, 0x3a2e32, 0x221a1e], [0xf0eade, 0xccc0ae, 0x9a8e7c], [0xb486cc, 0x84549c, 0x563462]];
export const HERO_W = 18, HERO_H = 29, HERO_M = 3;
// utrustningens nivå syns i färgen: trä, järn, krickblått, glöd, frost (a8)
const TIER = [[0xe8b878, 0xc08a50, 0x8a5a34], [0xf6f4ee, 0xbcc0cc, 0x7a7e90], [0xb0e4dc, 0x4fa8a4, 0x36706e], [0xffd890, 0xf0843c, 0xc8442a], [0xf0faff, 0x9cd0f0, 0x5a88c0]];

const HUVUD = ['......bbbbbb......', '.....abbbbbbb.....', '....aabbbbbbbb....', '....aabbbbbbbc....', '....abbbbbbbbc....', '....abbbbbbbbc....', '....bbbbbbbbbc....', '.....bbbbbbbc.....', '......cbbbcc......'];
const KROPP = {   // [x, y, rader]
  knight: [2, 16, ['1001tttttT1122', '0112tTGGTT1223', '.123TGggGu233.', '..3.TTGGTu.3..', '..3.TTGGuu.3..', '...hGGgGGhH...', '....TuTTuU....', '....uU.uuU....']],
  witch: [4, 16, ['.pPPPPPPo.', 'pPPPPPPPoO', 'pPGgPPtToO', 'pPhGPPuUoO', 'ddDDGhDDDe', 'pPPRrPPPoO', 'pPlRRPPooO', 'pPLLPPPPoO', 'oOoOoOoOoO']],
  thief: [5, 16, ['LLffffFF', 'sSSffSdD', 'SSdffddD', 'SdSffSdD', 'SSSdSSdD', 'eeDGhDee', 'SddeeddD']],
  archer: [5, 16, ['LLwwwWff', 'lLdwWLff', 'lLLdWLfF', 'lLLLdLfF', 'LLLLLdfF', 'DDDGhDDe', 'lLfLLfLF', '.f.ff.F.']],
  priest: [4, 16, ['..wwwwWz..', '.wwwwWWWz.', '.wwwttWWz.', 'wwwWTuWWWz', 'hGGGGGGGhH', 'wwWWTuWWzz', 'wwWWTuWWWz', 'vVwvVWvVzV', 'VVVVVVVVVy']],
  smith: [4, 16, ['iIISSSSIjj', 'IISSdddSjj', 'IIsSSSSdjJ', '.IsSSSdDj.', '.DDDGhDDe.', '..SSSSdD..', '..SSSddD..', '..dddDDD..']],
  skald: [5, 16, ['wwWWWWWz', 'xXXwWXyY', 'xXXGhXyY', 'xXXwWXyY', 'ddDGhDDe', 'xXXwWXyY', 'XXXwWXyY', 'wWwWWzWz']],
};
const HATT = {
  knight: [2, -2, ['.......RRr....', '.....qRrRRRR..', '....qRrRRqRRR.', '.....qRRq..qq.', '....11hh22....', '..1000112223..', '.100001112223.', '.1000111122233', '10001111122233', '10011111122234', 'gGGGgGGGGGhhHH', '12223333333344', '12...........4', '12..........34', '.3..........4.']],
  witch: [-1, -3, ['...........PPo.....', '.........pPPooOo...', '........pPPoO..O...', '.......pPPPoO......', '......pPPtPoO......', '......pPPPPooO.....', '.....pPGgPPPoO.....', '.....pPhGPPPooO....', '.....rRRRRRRRqQ....', '....RRRRgGRRRqqQ...', '.pPPPPPPPPPPPPPooO.', 'OooooooooooooooooOO', '..OOOO......OOOO...']],
  thief: [1, 2, ['...........LfF..', '....lLLLLLffF...', '...lLLLLLLLfF...', '..lLLLLLLLLffF..', '..lLLLLLLLLffF..', '.lLLfffffffffFF.', '.lLfFFFFFFFFffF.', '.lLF........FfF.', '.LLF........FfF.', '.LLf........FfF.', '.LLf........fFF.', '.Lff........fFF.', '..Lff......ffF..', '..LLfffffffFFF..', '...fLLLLfffFF...']],
  archer: [1, -2, ['............rR..', '...........rRq..', '...........RRq..', '..........rRq...', '.....ssSS.Rq....', '...sSSSSSSqd....', '..sSSSSSSSdd....', '..SSSSSSSddD....', '..LlLLLLLLfff...', 'sSSSSSSSSSSddDDD', '..eDDDDDDDDDDDe.']],
  priest: [1, 2, ['......tttT......', '....tttTTTu.....', '...ttTTTTTuu....', '..ttTTTTTTTuu...', '..tTTTTTTTTuuU..', '.tTTgTTgTTgTuuU.', '.tTuuuuuuuuuuuU.', '.tTu........uuU.', '.tTu........uuU.', '.TTu........uUU.', '.TTu........uUU.', '.TTu........uUU.', '..TTu......uuU..', '..tTTuuuuuuuU...', '...TTTTGgTTuU...', '.......hGh......']],
  smith: [2, 3, ['....rrRRRR....', '..rrRRRRRRq...', '.rRRgRRgRRqq..', '.RRRRRRRRRqqQ.', '.qqQQQQQQQQQQR', '............Rq', '.............q']],
  skald: [2, 1, ['.....wwww......', '...wwwwWWWz....', '..wwwWWWWWzz...', '..wwWWWWWWWz...', '.051056061678..', '.60516160617789', '.7767767787889.']],
};
const HARTOPP = ['......nnnnNN......', '.....nnnNNNNN.....', '....nnNNNNNNMM....', '...nnNNNNNNNNM....', '...nNNNNMNNNNMM...', '...nNM.M..M.NMM...', '...NN........M....', '...NM........M....'];
const SKAGG = { smith: ['N........M', 'NNNcccNNMM', '.NnNNNNNM.', '.nNNNNNMM.', '..nNNNMM..', '...NNMM...'], skald: ['N........M', 'NNNcccNNMM', '.nNNNNNNM.', '..nN..NM..', '..NM..NM..', '..gG..Gh..'] };
const BEN = { knight: [STAL[1], STAL[2], STAL[3]], witch: [PLUM[0], PLUM[1], PLUM[2]], thief: [TRA[2], TRA[3], TRA[4]], archer: [TRA[1], TRA[2], TRA[3]], priest: [VIT[1], VIT[2], VIT[2]], smith: [0x7a6a78, 0x5c4c5c, 0x443648], skald: [BLA[2], BLA[3], 0x1e3060] };
const ARM = { knight: [STAL[0], STAL[1], STAL[3]], witch: [LILA[0], LILA[1], LILA[2]], thief: [GRAS[1], GRAS[2], GRAS[3]], archer: [VIT[0], VIT[1], VIT[2]], priest: [VIT[0], VIT[1], VIT[2]], skald: [BLA[0], BLA[1], BLA[2]] };

// h = { cls, skin, hair }, f = { step: 0|1|2, blink, wt, at }
function drawHero(P, h, f) {
  const sk = C.hud[h.skin % 5], hr = HAIR[h.hair % HAIR.length], cls = h.cls, b = f.step ? 1 : 0;
  const X = { a: sk[0], b: sk[1], c: sk[2], n: hr[0], N: hr[1], M: hr[2] };
  const T = f.wt >= 0 ? TIER[f.wt] : null, A2 = f.at >= 0 ? TIER[f.at] : null, sw = f.step === 1 ? 1 : f.step === 2 ? -1 : 0;
  const up = (x, y, rows) => asc(P, x, y + b, rows, X), px = (x, y, c) => P.px(x, y + b, c), rect = (x, y, w, hh, c) => P.rect(x, y + b, w, hh, c);
  // --- bakom kroppen
  if (cls === 'knight') { const c = A2 || [KRI[1], KRI[2], KRI[3]]; rect(3, 17, 12, 6, KRI[3]); rect(3, 22, 11, 2, 0x28585a); void c; }
  if (cls === 'archer') { limb(P, 3.5, 13 + b, 5.5, 21 + b, 1.8, 1.8, [TRA[1], TRA[2], TRA[3], TRA[4]]); for (const [x, y, c] of [[1, 9, ROD[1]], [3, 8, VIT[0]], [5, 9, ROD[1]]]) { rect(x, y, 1, 3, c); px(x + 1, y + 1, c); rect(x + 1, y + 2, 1, 2, TRA[1]); } }
  if (cls === 'priest') { P.rect(1, 6, 1, 20, TRA[1]); P.rect(2, 6, 1, 20, TRA[3]); const s = T || [GUL[0], GUL[1], GUL[2]]; ball(P, 1.8, 3.5, 3.4, 3.2, [s[0], s[1], s[1], s[2]]); P.linje(0, 2, 1, 5, s[2]); P.linje(3, 2, 2, 5, s[2]); P.px(1, 1, VIT[0]); P.rect(0, 6, 4, 1, s[2]); }
  if (cls === 'witch') { rect(3, 9, 2, 9, hr[1]); rect(3, 9, 1, 8, hr[0]); rect(13, 9, 2, 8, hr[2]); px(3, 18, hr[1]); px(14, 17, hr[2]); }
  // --- ben och stövlar (benen växlar)
  const L = BEN[cls], up1 = f.step === 1 ? 1 : 0, up2 = f.step === 2 ? 1 : 0, bt = cls === 'knight' ? [STAL[1], STAL[2], STAL[4]] : cls === 'witch' ? [PLUM[0], PLUM[1], PLUM[2]] : [TRA[2], TRA[3], TRA[4]];
  if (cls !== 'priest' && cls !== 'witch') { P.rect(5, 22, 3, 3 - up1, L[1]); P.rect(5, 22, 1, 3 - up1, L[0]); P.rect(10, 22, 3, 3 - up2, L[1]); P.rect(12, 22, 1, 3 - up2, L[2]); P.rect(8, 22, 2, 1, L[2]); }
  for (const [x, u] of [[5, up1], [10, up2]]) { P.rect(x, 25 - u, 3, 2, bt[1]); P.px(x + 3, 26 - u, bt[1]); P.px(x, 25 - u, bt[0]); P.px(x + 1, 25 - u, bt[0]); P.rect(x, 26 - u, 4, 1, bt[2]); if (cls === 'archer' || cls === 'thief') P.rect(x, 24 - u, 3, 1, bt[0]); }
  // --- vänster arm (bakre), kropp, höger arm
  const arm = (x, w, s, r) => { rect(x, 17 + s, w, 4, r[1]); rect(x + (w > 2 ? 0 : 0), 16 + s, w, 1, r[0]); rect(x, 17 + s, 1, 3, r[0]); rect(x + w - 1, 17 + s, 1, 4, r[2]); rect(x, 21 + s, 2, 1, sk[1]); px(x + 1, 21 + s, sk[2]); };
  const r = cls === 'smith' ? sk : ARM[cls];
  if (cls === 'smith') { arm(1, 3, sw, r); arm(14, 3, -sw, r); rect(1, 20 + sw, 3, 1, TRA[3]); rect(14, 20 - sw, 3, 1, TRA[3]); }
  else { arm(3, 2, sw, r); arm(13, 2, -sw, r); if (cls === 'archer' || cls === 'thief') { rect(3, 19 + sw, 2, 2, TRA[2]); rect(13, 19 - sw, 2, 2, TRA[3]); } if (cls === 'witch') { rect(2, 19 + sw, 3, 2, LILA[2]); rect(13, 19 - sw, 3, 2, LILA[3]); } }
  up(...KROPP[cls]);
  if (A2 && cls !== 'knight') { ball(P, 4, 17 + b, 2.4, 2, [A2[0], A2[0], A2[1], A2[2]]); ball(P, 13.6, 17 + b, 2.4, 2, [A2[0], A2[1], A2[1], A2[2]]); }
  // --- huvud
  up(0, 7, HUVUD);
  if (cls !== 'knight' && cls !== 'thief' && cls !== 'priest') up(0, 5, HARTOPP);
  if (cls === 'thief') up(5, 9, ['nNNNM', 'NN.M.']);
  const ey = 11, sleepy = cls === 'witch';
  if (f.blink) { rect(6, ey + 1, 3, 1, K); rect(11, ey + 1, 2, 1, K); }
  else if (sleepy) { rect(6, ey, 3, 1, LILA[2]); rect(7, ey + 1, 2, 1, K); rect(11, ey, 2, 1, LILA[2]); rect(11, ey + 1, 2, 1, K); px(7, ey + 1, 0x5a3e6a); }
  else { rect(7, ey, 2, 2, K); rect(11, ey, 2, 2, K); px(7, ey, VIT[0]); px(11, ey, VIT[0]); if (cls === 'archer') { px(6, ey, K); } }
  px(10, ey + 2, sk[2]); px(6, ey + 2, ROD[0]); px(12, ey + 2, ROD[0]);
  if (cls === 'thief') { rect(8, ey + 3, 3, 1, sk[2]); px(11, ey + 2, K); } else if (!SKAGG[cls]) rect(8, ey + 3, 2, 1, sk[2]);
  if (SKAGG[cls]) { up(4, 12, SKAGG[cls]); px(8, 13, ROD[2]); px(9, 13, ROD[2]); }
  if (cls === 'archer') { rect(2, 11, 2, 5, hr[1]); px(2, 11, hr[0]); px(2, 16, hr[1]); px(1, 17, hr[2]); px(2, 10, ROD[1]); }
  up(...HATT[cls]);
  // --- vapen och sköld i händerna
  const s = T || STAL.slice(1), hy = 21 - sw + b;
  if (cls === 'knight') {
    P.rect(15, hy - 14, 1, 12, s[0]); P.rect(16, hy - 13, 1, 11, s[1]); P.px(15, hy - 15, s[0]); P.px(16, hy - 12, s[0]); P.rect(13, hy - 2, 5, 1, GUL[1]); P.px(13, hy - 2, GUL[0]); P.px(17, hy - 2, GUL[2]); P.rect(15, hy - 1, 1, 2, TRA[2]); P.px(15, hy + 1, GUL[2]); P.px(14, hy, sk[1]);
    const c = A2 || [KRI[0], KRI[1], KRI[3]], y = 20.5 + sw + b; ball(P, 2, y, 4.2, 4.4, [STAL[0], STAL[1], STAL[2], STAL[3]]); ball(P, 2, y, 3, 3.2, [c[0], c[1], c[1], c[2]]); P.rect(1, y - 1, 2, 2, GUL[1]); P.px(1, y - 1, GUL[0]);
  }
  if (cls === 'witch') { P.rect(15, hy - 6, 1, 11, TRA[1]); P.rect(16, hy - 6, 1, 11, TRA[3]); P.px(14, hy - 7, TRA[2]); P.px(17, hy - 7, TRA[3]); const o = T || KRI; ball(P, 16, hy - 8.5, 2.2, 2.2, [VIT[0], o[0], o[1], o[2]]); P.px(15, hy, sk[1]); }
  if (cls === 'thief') { P.rect(15, hy - 6, 1, 5, s[0]); P.rect(16, hy - 5, 1, 4, s[1]); P.rect(14, hy - 1, 4, 1, GUL[2]); P.px(15, hy, TRA[3]); P.px(15, hy + 1, TRA[4]); const y = 21 + sw + b; P.rect(2, y - 4, 1, 3, s[1]); P.px(2, y - 5, s[0]); P.rect(1, y - 1, 3, 1, GUL[2]); P.px(2, y, TRA[3]); }
  if (cls === 'archer') { const o = T || [TRA[0], TRA[1], TRA[3]]; for (let y = -8; y <= 6; y++) { const x = 17 - Math.round(y + 1 < 0 ? ((y + 1) / 7) ** 2 * 3 : ((y + 1) / 7) ** 2 * 3); P.px(x, hy - 1 + y, y < -1 ? o[0] : y < 2 ? o[1] : o[2]); P.px(x - 1, hy - 1 + y, Math.abs(y + 1) < 2 ? TRA[3] : o[1]); P.px(14, hy - 1 + y, VIT[1]); } P.px(15, hy, sk[1]); }
  if (cls === 'priest') { rect(1, 18, 3, 2, sk[1]); px(3, 19, sk[2]); }
  if (cls === 'smith') { P.linje(15, hy + 2, 15, hy - 8, TRA[1]); P.linje(16, hy + 2, 16, hy - 8, TRA[3]); const m = T || [STAL[0], STAL[2], STAL[3]]; P.rect(12, hy - 12, 7, 5, m[1]); P.rect(12, hy - 12, 6, 1, m[0]); P.rect(12, hy - 12, 1, 4, m[0]); P.rect(17, hy - 12, 2, 5, m[2]); P.rect(12, hy - 8, 7, 1, m[2]); P.rect(15, hy - 11, 2, 3, GUL[2]); P.px(15, hy, sk[1]); P.px(16, hy, sk[2]); }
  if (cls === 'skald') { const o = T || [GUL[0], GUL[1], GUL[2]]; P.linje(13, hy - 7, 17, hy - 8, o[1]); P.linje(13, hy - 8, 17, hy - 9, o[0]); P.linje(13, hy - 6, 13, hy, o[1]); P.linje(18, hy - 7, 14, hy + 1, o[2]); P.linje(17, hy - 7, 14, hy, o[1]); P.rect(14, hy - 6, 1, 6, VIT[0]); P.rect(16, hy - 7, 1, 4, VIT[1]); P.px(13, hy - 8, VIT[0]); P.px(14, hy + 1, sk[1]); }
}
const gearT = (id) => (id && /^[wat]\d/.test(id) ? Math.min(4, +id[1]) : -1);
export function hero(h, step = 0, blink = false) {
  const wt = gearT(h.gear?.w), at = gearT(h.gear?.a);
  return spr(`h:${h.cls}:${h.skin}:${h.hair}:${step}:${blink ? 1 : 0}:${wt}:${at}`, HERO_W, HERO_H, (P) => drawHero(P, h, { step, blink, wt, at }), true, HERO_M, HERO_M);
}
// porträtt: huvudet med hatten (18×18)
export function portrait(c, h, x, y) { const im = hero(h, 0, false), sy = h.cls === 'witch' || h.cls === 'archer' || h.cls === 'knight' ? 2 : 4; c.drawImage(im, HERO_M, sy, HERO_W, 18, Math.round(x), Math.round(y), HERO_W, 18); }

// liten kartfigur (rutan 9×12) i klassens färger, två gångsteg
const MINI = {
  knight: ['....Rr....', '...101R...', '..10012...', '..gGGGh...', '..kbkbc...', '..tTGTu...', '.1tGgGu2..', '..uTGTU...'],
  witch: ['.....Po...', '...pPo....', '..pPPoO...', '.pPPPPooO.', '..kbkbc...', '..pPGPo...', '.PpPtPoO..', '..oPPoO...'],
  thief: ['.....fF...', '...lLLf...', '..lLLLfF..', '..Lffffg..', '..Lkbkb...', '..fSdSD...', '.LSSdSDf..', '..eGheD...'],
  archer: ['.....rR...', '...sSR....', '..sSSSd...', '.SSSSSSdD.', '..kbkbc...', '..LwWLf...', '.wLLdLfW..', '..DDhDF...'],
  priest: ['...ttT....', '..ttTTu...', '..tTgTuU..', '..Tuuuu...', '..TkbkbU..', '..wwtWz...', '.wwWuWWz..', '..VwVWV...'],
  smith: ['..........', '...rRRR...', '..rRRRRq..', '..QQQQQRq.', '..kbkbc...', '..SNNNd...', '.bsSSSdc..', '..DDhDe...'],
  skald: ['...wwW....', '..wwWWWz..', '..505678..', '..676787..', '..kbkbc...', '..XNNNy...', '.xXwWXyX..', '..wWWWz...'],
};
export function mini(cls, step) {
  return spr(`m:${cls}:${step}`, 9, 12, (P) => {
    const sk = C.hud[0], s = step % 2; asc(P, 0, s, (MINI[cls] || MINI.knight), { a: sk[0], b: sk[1], c: sk[2], N: 0x7a4c2c });
    P.rect(3, 8 + s, 1, 2 - s, TRA[3]); P.px(3 - s, 9 + s, TRA[4]); P.rect(6, 8 + s, 1, 2 - s, TRA[3]); P.px(6 + s, 9 + s, TRA[4]);
  }, true, 2, 3);
}
void box; void GLOD;
