// Möblerna: allt som gränssnittet är byggt av. Gillet är ett hus, så ytorna är riktiga saker – papper som är nålat på
// kork, en hylla med mässingsskyltar, ett bord med brickor, ett tygkapp över dörren och rullar med trästavar.
// Ljuset kommer uppifrån vänster och varje material har 3–5 toner (grafikstilar/dromgarden).
import { PAL, V, ruta, malad, slump, inom, bild } from './yta.js';
import { skriv, textW } from './font.js';

// ---------- former ----------
// en ruta med avfasade hörn: n punkter bort i varje hörn
export function kloss(c, x, y, b, h, farg, n = 1) {
  x = Math.round(x); y = Math.round(y); b = Math.round(b); h = Math.round(h);
  for (let i = 0; i < n; i++) { ruta(c, x + n - i, y + i, b - 2 * (n - i), 1, farg); ruta(c, x + n - i, y + h - 1 - i, b - 2 * (n - i), 1, farg); }
  ruta(c, x, y + n, b, h - 2 * n, farg);
}
// en rund skiva; toner = [kant, ljus, mitt, skugga]
export function skiva(c, mx, my, r, [kant, ljus, mitt, dov]) {
  for (let rad = -r; rad <= r; rad++) {
    const halv = Math.round(Math.sqrt((r + 0.4) ** 2 - rad * rad)), inre = Math.round(Math.sqrt(Math.max(0, (r - 0.6) ** 2 - rad * rad)));
    ruta(c, mx - halv, my + rad, halv * 2 + 1, 1, kant);
    if (Math.abs(rad) < r) { ruta(c, mx - inre, my + rad, inre * 2 + 1, 1, rad > r * 0.45 ? dov : mitt); if (rad < 0) ruta(c, mx - inre, my + rad, Math.max(1, Math.round(inre * 0.5)), 1, rad < -r * 0.55 ? ljus : mitt); }
  }
}

// ---------- väggar och virke ----------
const kakel = (c, im, x, y, b, h) => inom(c, x, y, b, h, () => { for (let ky = Math.round(y); ky < y + h; ky += im.height) for (let kx = Math.round(x); kx < x + b; kx += im.width) c.drawImage(im, kx, ky); });
// panelad vägg: breda bröstpaneler i mörk ek med infälld spegel
export function vagg(c, x, y, b, h) {
  kakel(c, malad('vagg', 72, 84, (g) => {
    ruta(g, 0, 0, 72, 84, '#4e2e1e'); ruta(g, 0, 0, 72, 3, '#6a4129'); ruta(g, 0, 3, 72, 1, '#341d14');
    ruta(g, 0, 4, 5, 80, '#5b3723'); ruta(g, 0, 4, 1, 80, '#6a4129'); ruta(g, 5, 4, 1, 80, '#341d14');
    ruta(g, 11, 11, 56, 66, '#341d14'); ruta(g, 12, 12, 55, 65, '#6a4129'); ruta(g, 12, 12, 54, 64, '#472a1b');
    for (let i = 0; i < 22; i++) ruta(g, 15 + slump(i) * 48, 16 + slump(i + 60) * 46, 1, 5 + slump(i + 120) * 12, i % 3 ? '#402518' : '#523220');
  }), x, y, b, h);
}
// takbjälkarna bakom klockan
export function tak(c, b, h) {
  if (h < 1) return;
  ruta(c, 0, 0, b, h, '#2b1c26'); for (let x = 8; x < b; x += 34) { ruta(c, x, 0, 12, h, '#3a2832'); ruta(c, x, 0, 1, h, '#49343f'); ruta(c, x + 11, 0, 1, h, '#1e131b'); }
}
export function bjalke(c, x, y, b, h) {
  ruta(c, x, y, b, h, PAL.kontur); ruta(c, x, y + 1, b, h - 2, PAL.tra2); ruta(c, x, y + 1, b, 1, PAL.tra0); ruta(c, x, y + h - 3, b, 2, PAL.tra3);
  for (let i = 0; i < b / 11; i++) ruta(c, x + slump(i + h) * (b - 12), y + 3 + Math.floor(slump(i + 40) * Math.max(1, h - 7)), 5 + slump(i + 9) * 9, 1, i % 2 ? '#96602f' : '#b57c48');
}
export function kork(c, x, y, b, h) {
  kakel(c, malad('kork', 64, 64, (g) => {
    ruta(g, 0, 0, 64, 64, '#c08a54');
    for (let i = 0; i < 150; i++) ruta(g, slump(i) * 64, slump(i + 200) * 64, 1 + (i % 3), 1, ['#a87442', '#d2a06a', '#94643a'][i % 3]);
  }), x, y, b, h);
}
export function golvbord(c, y, b, h) {
  ruta(c, 0, y, b, h, PAL.kontur); ruta(c, 0, y + 1, b, h, '#8a5530'); ruta(c, 0, y + 1, b, 2, PAL.tra0); ruta(c, 0, y + 3, b, 1, PAL.tra1);
  for (let r = 0; r * 11 < h; r++) { ruta(c, 0, y + 14 + r * 11, b, 1, '#6c3f24'); for (let i = 0; i < 5; i++) ruta(c, slump(i + r * 7) * b, y + 6 + r * 11 + Math.floor(slump(i + r) * 6), 9 + slump(i) * 14, 1, i % 2 ? '#7a4a2a' : '#9c6438'); }
}
// kappan över dörren: tyg med uddar nertill och en söm som fylls med guld (0–1)
export function kappa(c, y, b, h, fyllt) {
  ruta(c, 0, y, b, h, PAL.kri3); ruta(c, 0, y, b, 1, PAL.kri2);
  for (let x = 0; x < b; x += 14) { ruta(c, x, y + 1, 1, h - 5, PAL.kri2); ruta(c, x + 7, y + 1, 1, h - 5, PAL.kri4); }
  for (let x = 0; x < b; x += 14) for (let i = 0; i < 5; i++) { const n = [0, 1, 2, 4, 6][i]; ruta(c, x + n, y + h + i, 14 - 2 * n, 1, i === 4 ? PAL.kri4 : PAL.kri3); }
  ruta(c, 0, y + h - 4, b, 4, PAL.kontur); ruta(c, 0, y + h - 3, b, 2, PAL.kri4);
  ruta(c, 0, y + h - 3, b * fyllt, 2, PAL.gul1); ruta(c, 0, y + h - 3, b * fyllt, 1, PAL.gul0);
}
// randig markis över marknadsståndet
export function markis(c, x, y, b, h) {
  const n = Math.max(3, Math.round(b / 18)), bit = b / n;
  for (let i = 0; i < n; i++) {
    const [ljus, mitt, dov] = i % 2 ? [PAL.vit0, PAL.vit1, PAL.vit2] : [PAL.rod0, PAL.rod1, PAL.rod2], x0 = Math.round(x + i * bit), w = Math.round(x + (i + 1) * bit) - x0;
    ruta(c, x0, y, w, h, mitt); ruta(c, x0, y, w, 2, ljus); ruta(c, x0, y + h - 3, w, 3, dov); ruta(c, x0 + 1, y + h, w - 2, 2, dov); ruta(c, x0 + 3, y + h + 2, w - 6, 1, dov);
  }
  ruta(c, x, y - 1, b, 1, PAL.kontur);
}

// ---------- papper ----------
// ton: papper | guld | tyg | natt | dov
const PAPPER = {
  papper: [PAL.pap4, PAL.vit, PAL.pap0, PAL.pap2], guld: [PAL.gul3, PAL.vit, PAL.gul0, PAL.gul2], tyg: [PAL.kri3, PAL.kri0, '#b8e0d8', PAL.kri2],
  natt: [PAL.kontur, PAL.plum2, PAL.plum1, PAL.plum0], dov: [PAL.pap4, PAL.pap1, PAL.pap2, PAL.pap3],
};
export function papper(c, x, y, b, h, ton = 'papper') {
  const [kant, ljus, yta, dov] = PAPPER[ton]; x = Math.round(x); y = Math.round(y); b = Math.round(b); h = Math.round(h);
  ruta(c, x + 1, y + h, b - 1, 1, PAL.skugga);
  kloss(c, x, y, b, h, kant); ruta(c, x + 1, y + 1, b - 2, h - 2, yta); ruta(c, x + 1, y + 1, b - 2, 1, ljus); ruta(c, x + 1, y + h - 3, b - 2, 2, dov);
}
// en lapp på korken: vikt hörn nere till höger och ett häftstift
const STIFT = { rod: ['rod0', 'rod1', 'rod3'], bla: ['bla0', 'bla1', 'bla3'], guld: ['gul0', 'gul1', 'gul3'], gron: ['gras0', 'gras1', 'gras4'], lila: ['lila0', 'lila1', 'lila3'] };
export function lapp(c, x, y, b, h, ton = 'papper', stift = 'rod') {
  const [kant, ljus, yta, dov] = PAPPER[ton], v = 7; x = Math.round(x); y = Math.round(y);
  ruta(c, x + 2, y + 2, b - v, h, PAL.skugga);
  ruta(c, x, y, b, h, kant); ruta(c, x + 1, y + 1, b - 2, h - 2, yta); ruta(c, x + 1, y + 1, b - 2, 1, ljus);
  for (let i = 0; i < v; i++) { ruta(c, x + b - v + i, y + h - 1 - i, v - i, 1, '#b8824e'); ruta(c, x + b - v + i, y + h - 1 - i, 1, 1, kant); }
  for (let i = 0; i < v - 1; i++) ruta(c, x + b - v, y + h - v + i, v - 1 - i, 1, i ? dov : kant);
  const [l, m, d] = STIFT[stift].map((n) => PAL[n]), sx = Math.round(x + b / 2);
  ruta(c, sx - 1, y + 2, 4, 2, PAL.skugga); kloss(c, sx - 2, y - 2, 5, 5, d); ruta(c, sx - 1, y - 2, 3, 3, m); ruta(c, sx - 1, y - 2, 1, 1, l);
}
// en liten skylt med text → bredden
export function skylt(c, text, x, y, { mitt = false, hoger = false, ton = 'papper', farg } = {}) {
  const b = textW(text) + 8, x0 = Math.round(mitt ? x - b / 2 : hoger ? x - b : x), [kant, ljus, yta] = PAPPER[ton] || [PAL.rod3, PAL.rod0, PAL.rod2];
  kloss(c, x0, y, b, 13, kant); ruta(c, x0 + 1, y + 1, b - 2, 11, yta); ruta(c, x0 + 1, y + 1, b - 2, 1, ljus);
  skriv(c, text, x0 + 4, y + 2, { farg: farg || (ton === 'natt' || ton === 'rod' ? PAL.vit : PAL.ink) });
  return b;
}
// gravyr i mässing: hyllans namnskyltar
export function massing(c, text, x, y, b) { kloss(c, x, y, b, 12, PAL.gul3); ruta(c, x + 1, y + 1, b - 2, 10, PAL.gul2); ruta(c, x + 1, y + 1, b - 2, 1, PAL.gul0); skriv(c, text, x + b / 2, y + 1, { mitt: true, farg: PAL.ink }); }

// ---------- rullen: två trästavar med mässingsknoppar ----------
export function stav(c, x, y, b) {
  ruta(c, x + 2, y + 9, b - 4, 2, PAL.skugga); kloss(c, x, y, b, 9, PAL.kontur); ruta(c, x + 1, y + 1, b - 2, 7, PAL.tra2); ruta(c, x + 1, y + 1, b - 2, 2, PAL.tra1); ruta(c, x + 4, y + 2, b - 12, 1, PAL.tra0); ruta(c, x + 1, y + 6, b - 2, 2, PAL.tra3);
  for (const kx of [x - 4, x + b - 3]) { kloss(c, kx, y - 1, 7, 11, PAL.kontur, 2); kloss(c, kx + 1, y, 5, 9, PAL.gul2); ruta(c, kx + 2, y + 1, 2, 3, PAL.gul0); ruta(c, kx + 2, y + 7, 3, 1, PAL.gul3); }
}
export function rullpapper(c, x, y, b, h) {
  ruta(c, x, y, b, h, PAL.pap4); ruta(c, x + 1, y, b - 2, h, PAL.pap0); ruta(c, x + 1, y, 3, h, PAL.pap1); ruta(c, x + b - 4, y, 3, h, PAL.pap2);
  for (let i = 0; i < h / 17; i++) { const s = slump(i * 5 + 3) < 0.5; ruta(c, s ? x : x + b - 2, y + 9 + i * 17, 2, 3 + slump(i) * 4, PAL.pap3); }
}

// ---------- mätare och märken ----------
const VATSKA = { guld: 'gul', liv: 'rod', kraft: 'gras', rykte: 'kri', glod: 'glod' };
// ett glasrör med färgad vätska
export function ror(c, x, y, b, h, andel, sort = 'guld') {
  const f = VATSKA[sort], fyll = Math.round((b - 2) * Math.min(1, Math.max(0, andel || 0))); x = Math.round(x); y = Math.round(y); b = Math.round(b);
  kloss(c, x, y, b, h, PAL.kontur); ruta(c, x + 1, y + 1, b - 2, h - 2, '#4a2c22');
  ruta(c, x + 1, y + 1, fyll, h - 2, PAL[f + 1]); ruta(c, x + 1, y + h - 2, fyll, 1, PAL[f + 2]); ruta(c, x + 1, y + 1, fyll, 1, PAL[f + 0]);
}
// svårighet: fem små svärdsuddar (fyllda upp till n)
export function uddar(c, x, y, n) { for (let i = 0; i < 5; i++) { const [l, m] = i < n ? [PAL.glod1, PAL.glod2] : [PAL.pap3, PAL.pap3]; ruta(c, x + i * 6 + 2, y, 1, 7, l); ruta(c, x + i * 6 + 1, y + 2, 1, 5, l); ruta(c, x + i * 6 + 3, y + 2, 1, 5, m); } }
// hjältens stjärnor → bredden
export function stjarnor(c, x, y, n = 1) { for (let i = 0; i < n; i++) { const s = x + i * 8; ruta(c, s + 3, y, 1, 2, PAL.gul1); ruta(c, s, y + 2, 7, 1, PAL.gul1); ruta(c, s + 1, y + 3, 5, 1, PAL.gul2); ruta(c, s + 1, y + 4, 2, 2, PAL.gul3); ruta(c, s + 4, y + 4, 2, 2, PAL.gul3); ruta(c, s + 3, y + 1, 1, 2, PAL.gul0); } return n * 8; }
// timglaset står för tid
export function timglas(c, x, y) { ruta(c, x, y, 7, 1, PAL.tra3); ruta(c, x, y + 8, 7, 1, PAL.tra3); for (let i = 0; i < 7; i++) { const n = [0, 0, 1, 2, 1, 0, 0][i]; ruta(c, x + 1 + n, y + 1 + i, 5 - 2 * n, 1, PAL.vit); } ruta(c, x + 2, y + 2, 3, 1, PAL.gul2); ruta(c, x + 3, y + 3, 1, 2, PAL.gul2); ruta(c, x + 2, y + 6, 3, 1, PAL.gul2); ruta(c, x + 1, y + 7, 5, 1, PAL.gul2); }
// en röd lackprick: något nytt väntar här
export function prick(c, x, y) { kloss(c, x, y, 7, 7, PAL.rod3, 2); kloss(c, x + 1, y + 1, 5, 5, PAL.rod1); ruta(c, x + 2, y + 1, 2, 1, PAL.rod0); }
// ett sigill av lack med ett tecken i
export function sigill(c, mx, my, r, rita) { for (const [dx, dy] of [[-r, 2], [r, 1], [0, -r], [-3, r], [4, r - 1]]) kloss(c, mx + dx - 2, my + dy - 2, 5, 5, PAL.rod3); skiva(c, mx, my, r, [PAL.rod3, PAL.rod0, PAL.rod1, PAL.rod2]); rita?.(); }
// skärmens innehållskolumn med vägg bakom
export function rum(c, y, h) { vagg(c, 0, y, V.W, h); ruta(c, 0, y, V.W, 5, 'rgba(26,12,12,0.35)'); }
export { bild };
