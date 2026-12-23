// Fingret. Skärmen målas om hela tiden, och det som går att trycka på anmäler sin yta medan det målas. När fingret
// lyfts går trycket till den översta ytan under det. En rullgardin (rull) är en yta med innehåll som är högre än den själv.
import { cv, V, PAL, ruta, inom } from './yta.js';
import { play } from './sound.js';

const finger = { nere: false, x: 0, y: 0, start: [0, 0], drar: false, gardin: null, lyft: null };
const gardiner = new Map();
let ytor = [], golv = 0, bara = null, torr = false;
const klipp = [];                                   // de gardiner som målas just nu, innerst sist

const traffar = (y, px, py, luft = 0) => px >= y.x - luft && py >= y.y - luft && px < y.x + y.b + luft && py < y.y + y.h + luft;
const punkt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * V.W, (e.clientY - r.top) / r.height * V.H]; };

export function lyssna() {
  const vid = {
    pointerdown(e) {
      const [x, y] = punkt(e); e.preventDefault(); cv.setPointerCapture?.(e.pointerId);
      const under = [...gardiner.values()].filter((g) => g.lever && traffar(g, x, y)).pop();      // den som målades sist ligger överst
      if (under) under.fart = 0;
      Object.assign(finger, { nere: true, x, y, start: [x, y], drar: false, gardin: under || null });
    },
    pointermove(e) {
      if (!finger.nere) return;
      const [x, y] = punkt(e), steg = finger.y - y;
      finger.drar ||= Math.hypot(x - finger.start[0], y - finger.start[1]) > 4;
      if (finger.drar && finger.gardin) { finger.gardin.lage += steg; finger.gardin.fart = steg; }
      finger.x = x; finger.y = y;
    },
    pointerup() { if (finger.nere && !finger.drar) finger.lyft = [finger.x, finger.y]; finger.nere = false; },
    pointercancel() { finger.nere = false; },
  };
  for (const [handelse, gor] of Object.entries(vid)) cv.addEventListener(handelse, gor);
  cv.addEventListener('wheel', (e) => { const [x, y] = punkt(e), g = [...gardiner.values()].filter((g2) => g2.lever && traffar(g2, x, y)).pop(); if (g) g.lage += e.deltaY / 3; }, { passive: true });
}

// ---------- en bildruta ----------
export function borja() { ytor = []; golv = 0; bara = null; for (const g of gardiner.values()) g.lever = false; }
// allt som redan är målat slutar ta emot tryck (en ruta har lagts ovanpå)
export function tack() { golv = ytor.length; for (const g of gardiner.values()) g.lever = false; }
// guiden: bara de här ytorna svarar, resten av skärmen vilar
export function endast(...tillatna) { bara = tillatna; }
// mäter något utan att det syns eller går att trycka på
export function torrt(gor) { torr = true; try { gor(); } finally { torr = false; } }

// anmäler en yta → true medan fingret håller den nere. tyst = inget tryckljud
export function yta(x, y, b, h, gor, tyst = false) {
  if (torr) return false;
  const denna = { x, y, b, h, gor, tyst, inuti: klipp.at(-1) };
  ytor.push(denna);
  return finger.nere && !finger.drar && traffar(denna, finger.x, finger.y) && (!denna.inuti || traffar(denna.inuti, finger.x, finger.y));
}
export function sluta() {
  const lyft = finger.lyft; finger.lyft = null;
  if (!lyft || (bara && !bara.some((y) => traffar(y, ...lyft, 3)))) return;
  const vald = ytor.slice(golv).findLast((y) => traffar(y, ...lyft) && (!y.inuti || traffar(y.inuti, ...lyft)));
  if (!vald) return;
  if (vald.gor && !vald.tyst) play('tap');
  vald.gor?.();
}

// ---------- rullgardinen ----------
// rita(y) målar innehållet med överkanten på y. innehall = hela höjden
export function rull(c, id, x, y, b, h, innehall, rita) {
  const g = gardiner.get(id) || { lage: 0, fart: 0 }, mest = Math.max(0, innehall - h);
  if (torr) { rita(y); return; }
  gardiner.delete(id); gardiner.set(id, Object.assign(g, { id, x, y, b, h, mest, lever: true }));
  if (!(finger.nere && finger.gardin === g)) { g.lage += g.fart; g.fart = Math.abs(g.fart) < 0.1 ? 0 : g.fart * 0.92; }
  g.lage = Math.min(mest, Math.max(0, g.lage));
  klipp.push(g);
  inom(c, x, y, b, h, () => rita(Math.round(y - g.lage)));
  klipp.pop();
  if (mest > 1) {                                   // en tråd i kanten visar var man är
    const l = Math.max(10, h * h / innehall), ty = y + (h - l) * g.lage / mest;
    ruta(c, x + b - 2, ty, 2, l, PAL.gul3); ruta(c, x + b - 2, ty, 1, l, PAL.gul1);
  }
}
export const gardin = () => klipp.at(-1) || null;
export const syns = (y, h) => { const g = klipp.at(-1); return !g || (y + h > g.y - 8 && y < g.y + g.h + 8); };
export function rullaTill(id, lage) { const g = gardiner.get(id); if (g) { g.lage = lage; g.fart = 0; } }
export function rullaUpp(id) { gardiner.delete(id); }
