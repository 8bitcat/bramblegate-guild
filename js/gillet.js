// Navet. Vilket rum man står i, vilka rutor som ligger uppe och meddelandena som hänger ner från taket. Rummen, rutorna
// och flödet känner inte varandra: de pratar genom G, och den som vill veta när något händer lyssnar med nar().
import { V, PAL, ruta } from './yta.js';
import { papper } from './mobler.js';
import { skriv, bryt, textW, RAD } from './font.js';
import { gardin, rullaUpp } from './tryck.js';
import { play } from './sound.js';

const lyssnare = {};
export const nar = (vad, gor) => { (lyssnare[vad] ??= []).push(gor); };
export const hander = (vad, ...med) => { for (const gor of lyssnare[vad] || []) gor(...med); };

class Gillet {
  t = 0; dt = 0; screen = 'guild'; data = null; mapPage = 'home';
  rects = {};                                       // var knapparna hamnade i den här bildrutan (guiden pekar på dem)
  queue = [];                                       // rutor som väntar på sin tur: [namn, data]
  uppe = [];                                        // rutorna som ligger på bordet, den översta sist: { namn, data, fran }

  get modal() { return this.uppe.at(-1)?.namn ?? null; }
  set modal(namn) { this.uppe = namn ? [{ namn, data: null, fran: this.t }] : []; }
  get mdata() { return this.uppe.at(-1)?.data ?? null; }
  set mdata(data) { const sist = this.uppe.at(-1); if (sist) sist.data = data; }

  lagg(namn, data, ljud = true) { rullaUpp('blad:' + namn); this.uppe.push({ namn, data, fran: this.t }); if (ljud) play('oppna'); hander('ruta', namn, data); }
  // visar en ruta, eller ställer den i kö om en redan ligger uppe
  show(namn, data = null) { if (this.uppe.length) this.queue.push([namn, data]); else this.lagg(namn, data); }
  // lägger en ruta ovanpå den som ligger uppe; den undre kommer tillbaka när den stängs
  over(namn, data = null) { this.lagg(namn, data); }
  close() { this.uppe.pop(); if (this.uppe.length) play('oppna'); else if (!this.nasta()) play('stang', 0.6); }
  nasta(ljud) { const n = this.queue.shift(); if (n) this.lagg(...n, ljud); return !!n; }
  go(rum, data = null) { const fran = this.screen; this.uppe = []; this.screen = rum; this.data = data; this.nasta(false); hander('rum', rum, fran); }
  st8(vad) { try { window.stats8?.h(vad); } catch { /* utan statistik */ } }
}
export const G = new Gillet();

// minns var något målades, så att guiden (och proven) hittar dit
export function plats(namn, x, y, w, h) { const g = gardin(); G.rects[namn] = { x, y, w, h, gardin: g && { id: g.id, y: g.y, h: g.h, lage: g.lage } }; }

// ---------- meddelanden: en skylt i två kedjor som sänks från taket ----------
// 'svar' och 'fel' hör till ett tryck och visas direkt. 'nytt' (bragder, dagens uppgifter) väntar tills bordet är tomt.
const VANTAR = []; let hanger = null;
export function say1(text, slag = 'svar') {
  if (hanger?.text === text) { hanger.t = Math.max(hanger.t, 0.2); return; }
  if (slag !== 'nytt') hanger = { text, slag, t: 0 };
  else if (!VANTAR.some((v) => v.text === text)) VANTAR.push({ text, slag, t: 0 });
}
export function malaMeddelande(c, dt) {
  const upptaget = !!G.modal || G.guidar;
  if (hanger && ((hanger.t += dt) > (VANTAR.length > 2 ? 1.8 : 2.7))) hanger = null;
  if (hanger?.slag === 'nytt' && upptaget) { VANTAR.unshift({ ...hanger, t: 0 }); hanger = null; }
  if (!hanger && !upptaget) hanger = VANTAR.shift() || null;
  if (!hanger || window.__utanToast) return;         // butiksbilderna tas utan skyltar
  const rader = bryt(hanger.text, V.cw - 44), b = Math.max(...rader.map((r) => textW(r))) + 20, h = rader.length * RAD + 8;
  const ner = Math.min(1, hanger.t * 7), x = Math.round((V.W - b) / 2), hem0 = G.toastY ?? V.top + 40;
  // står guidens lapp där skylten ska hänga hänger den under lappen i stället, så att båda går att läsa
  const l = G.lapp, tak = l && hem0 < l.y + l.h && hem0 + h > l.y ? l.y + l.h + 3 : V.top, hem = tak > V.top ? tak + 3 : hem0;
  const y = Math.max(tak > V.top ? tak : -99, Math.round(hem - (1 - ner) * (1 - ner) * 26));
  for (const kx of [x + 8, x + b - 10]) for (let ky = Math.max(tak, hem - 14); ky < y; ky += 3) { ruta(c, kx, ky, 2, 2, PAL.gul3); ruta(c, kx, ky, 1, 1, PAL.gul1); }
  papper(c, x, y, b, h, hanger.slag === 'fel' ? 'natt' : hanger.slag === 'nytt' ? 'guld' : 'papper');
  rader.forEach((r, i) => skriv(c, r, V.W / 2, y + 4 + i * RAD, { mitt: true, farg: hanger.slag === 'fel' ? PAL.rod0 : PAL.ink }));
}
