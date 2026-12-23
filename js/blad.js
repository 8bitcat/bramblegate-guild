// Bladen: rutorna i spelet är pergamentrullar som rullas ut nerifrån, nära tummen. Ett blad beskriver bara sitt innehåll
// uppifrån och ner (en Spalt); höjden räknas ut av det som skrivs, och ryms det inte går bladet att rulla. Knapparna i
// foten sitter alltid kvar längst ner.
//   blad('namn', { titel: (d) => '…', rita(sp, d) { sp.text('…'); sp.fot(['OK', () => G.close(), { ton: 'glod' }]); } })
import { V, PAL, ruta, inom } from './yta.js';
import { papper, stav, rullpapper, kloss, sigill } from './mobler.js';
import { skriv, stycke, textW, kort, RAD } from './font.js';
import { icon } from './ikoner.js';
import { yta, tack, torrt, rull, syns } from './tryck.js';
import { knapp } from './knappar.js';
import { G } from './gillet.js';

const BLAD = {};
export const blad = (namn, beskrivning) => { BLAD[namn] = beskrivning; };

export class Spalt {
  constructor(c, x, y, b, torr = false) { Object.assign(this, { c, x, y, b, torr, topp: y, fotrader: [] }); }
  get mitten() { return this.x + this.b / 2; }
  luft(n = 4) { this.y += n; return this; }
  // en rad text; kortas om den inte ryms
  text(s, stil = {}) { skriv(this.c, kort(s, this.b), stil.mitt ? this.mitten : stil.hoger ? this.x + this.b : this.x, this.y, { farg: PAL.ink, ...stil }); this.y += RAD * (stil.skala || 1); return this; }
  stycke(s, stil = {}) { this.y += stycke(this.c, s, this.x, this.y, this.b, { farg: PAL.ink2, ...stil }) + 3; return this; }
  // en ikon med text bredvid
  punkt(ikon, s, farg = PAL.ink) { if (typeof ikon === 'string') icon(this.c, ikon, this.x, this.y - 3); else ikon(this.x, this.y - 3); skriv(this.c, kort(s, this.b - 20), this.x + 19, this.y + 1, { farg }); this.y += 16; return this; }
  streck() { for (let i = 0; i < this.b; i += 4) ruta(this.c, this.x + i, this.y, 2, 1, PAL.pap3); this.y += 5; return this; }
  // en fri yta: rita(x, y, b, h)
  yta(h, rita) { if (syns(this.y, h)) rita(this.x, this.y, this.b, h); this.y += h; return this; }
  kort(h, ton, rita, tryck) { return this.yta(h, (x, y, b) => { papper(this.c, x, y, b, h - 4, ton); rita(x + 5, y + 3, b - 10, h - 10); if (tryck) yta(x, y, b, h - 2, tryck); }); }
  // lika stora fack bredvid varandra: rita(sak, x, y, b, h, i)
  fack(saker, kolumner, h, rita, glapp = 3) {
    const b = (this.b - glapp * (kolumner - 1)) / kolumner;
    saker.forEach((sak, i) => { const y = this.y + Math.floor(i / kolumner) * h; if (syns(y, h)) rita(sak, Math.round(this.x + (i % kolumner) * (b + glapp)), y, Math.floor(b), h - glapp, i); });
    this.y += Math.ceil(saker.length / kolumner) * h;
    return this;
  }
  knapp(s, gor, o = {}) { knapp(this.c, this.x, this.y, this.b, 22, s, gor, o); this.y += 27; return this; }
  // en rad i foten: varje knapp är [text, gor, { ton, ikon, vikt, … }]
  fot(...knappar) { this.fotrader.push(knappar); return this; }
}

const FOTRAD = 29, SIDA = 12;
export function malaBlad(c) {
  const uppe = G.uppe.at(-1), B = BLAD[uppe.namn], d = (uppe.data ??= {});
  if (!B) { G.close(); return; }
  tack();
  const stang = B.stang === undefined ? () => G.close() : B.stang && (() => B.stang(d));
  ruta(c, 0, 0, V.W, V.H, 'rgba(26,16,20,0.66)'); yta(0, 0, V.W, V.H, stang || null, true);

  const b = Math.min(V.cw - 16, 250), x = Math.round((V.W - b) / 2), botten = V.H - V.bot - 11;
  const innehall = (sp) => { B.rita(sp, d); return sp; };
  if (uppe.h == null) torrt(() => { const sp = innehall(new Spalt(c0, SIDA, 0, b - SIDA * 2, true)); uppe.h = sp.y; uppe.fot = sp.fotrader.length; });   // första gången: mät bladet
  if (uppe !== G.uppe.at(-1)) return;                                // bladet stängde sig självt när det mättes
  const huvud = 21, fot = uppe.fot * FOTRAD + (uppe.fot ? 3 : 0), topp = Math.round(Math.max(V.top + 16, botten - huvud - uppe.h - fot - 5)), rullH = botten - topp - huvud - fot - 4;
  const ut = Math.min(1, (G.t - uppe.fran) / 0.2), ner = Math.round((botten - topp) * (1 - ut) ** 3);
  yta(x, topp - 8, b, botten - topp + 16, null, true);

  let sp;
  inom(c, 0, 0, V.W, botten + 1, () => {
    c.translate(0, ner);
    rullpapper(c, x, topp, b, botten - topp);
    rull(c, 'blad:' + uppe.namn, x + 2, topp + huvud, b - 4, rullH, uppe.h, (y) => { sp = innehall(new Spalt(c, x + SIDA, y, b - SIDA * 2)); uppe.h = sp.y - y; });
    uppe.fot = sp.fotrader.length;
    if (uppe !== G.uppe.at(-1)) return;
    sp.fotrader.forEach((rad, i) => {
      const y = botten - (sp.fotrader.length - i) * FOTRAD, vikter = rad.reduce((s, [, , o]) => s + (o?.vikt || 1), 0), plats = b - SIDA * 2 - 5 * (rad.length - 1);
      let kx = x + SIDA; for (const [s, gor, o] of rad) { const kb = plats * (o?.vikt || 1) / vikter; knapp(c, kx, y, kb, 25, s, gor, o); kx += kb + 5; }
    });
    stav(c, x - 4, topp - 6, b + 8);
    vimpel(c, x + 8, topp - 2, kort(B.titel(d), b - 54));
    if (stang) { const mx = x + b - 14, my = topp + 1; sigill(c, mx, my, 9, () => icon(c, 'close', mx - 8, my - 8)); }
  });
  stav(c, x - 4, botten - 2, b + 8);
  if (stang) yta(x + b - 30, topp - 16, 32, 32, stang);
}
// titeln står på en tygvimpel som hänger från den övre staven
function vimpel(c, x, y, s) {
  const b = textW(s) + 14;
  kloss(c, x, y, b, 17, PAL.kri4); ruta(c, x + 1, y, b - 2, 15, PAL.kri3); ruta(c, x + 1, y, 1, 15, PAL.kri2); ruta(c, x + 2, y + 13, b - 4, 1, PAL.gul2);
  for (let i = 2; i < b - 3; i += 5) { ruta(c, x + i, y + 17, 3, 2, PAL.gul2); ruta(c, x + i + 1, y + 19, 1, 1, PAL.gul3); }
  skriv(c, s, x + 7, y + 3, { farg: PAL.vit, skugga: PAL.kri4 });
}
const c0 = document.createElement('canvas').getContext('2d');
