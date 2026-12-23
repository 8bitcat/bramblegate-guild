// Knapparna: träklossar som sjunker när man trycker, mynt med en ikon på och priser. ton: glod (det viktigaste) | guld |
// tyg | papper | tra | lack | sten (går inte just nu).
import { PAL, ruta, blek } from './yta.js';
import { kloss, skiva, prick } from './mobler.js';
import { skriv, textW, kort } from './font.js';
import { icon } from './ikoner.js';
import { yta } from './tryck.js';
import { plats } from './gillet.js';

const TON = {
  glod: ['glod3', 'glod0', 'glod1', 'glod2', 'vit'], guld: ['gul3', 'gul0', 'gul1', 'gul2', 'ink'], tyg: ['kri3', 'kri0', 'kri1', 'kri2', 'ink'],
  papper: ['tra4', 'vit', 'pap0', 'pap3', 'ink'], tra: ['tra4', 'tra0', 'tra1', 'tra2', 'ink'], lack: ['rod3', 'rod0', 'rod1', 'rod2', 'vit'], sten: ['sten4', 'sten1', 'sten2', 'sten3', 'sten0'],
};
export const toner = (ton) => TON[ton].map((n) => PAL[n]);

// o: { ton, ikon, stangd (visas som sten), vidStangd (vad som händer om man trycker ändå), prick, namn (för guiden), tyst }
export function knapp(c, x, y, b, h, text, gor, o = {}) {
  x = Math.round(x); y = Math.round(y); b = Math.round(b); h = Math.round(h);
  const luft = Math.max(1, (29 - h) >> 1), nere = yta(x, y - luft, b, h + luft * 2, o.stangd ? o.vidStangd : gor, o.tyst || (o.stangd && !o.vidStangd)) && !o.stangd;
  if (o.namn) plats(o.namn, x, y, b, h);
  const [kant, ljus, mitt, dov, skrift] = toner(o.stangd ? 'sten' : o.ton || 'papper'), djup = 3, dy = nere ? 2 : 0;
  // klossens framsida syns under ovansidan och försvinner när den trycks ner
  kloss(c, x, y + dy, b, h - dy, kant, 2); kloss(c, x + 1, y + dy + 1, b - 2, h - dy - 2, dov); kloss(c, x + 1, y + dy + 1, b - 2, h - djup - 1, mitt);
  ruta(c, x + 3, y + dy + 1, b - 6, 1, ljus); ruta(c, x + 1, y + dy + 3, 1, h - djup - 6, ljus);
  const bild = o.ikon ? 16 : 0, ord = text ? kort(text, b - 6 - bild - (bild ? 2 : 0)) : '', tb = textW(ord) + bild + (bild && ord ? 3 : 0), tx = x + Math.round((b - tb) / 2), mitten = y + dy + (h - djup) / 2;
  if (bild) blek(c, o.stangd ? 0.5 : 1, () => icon(c, o.ikon, tx, Math.round(mitten - 7.5)));
  if (ord) skriv(c, ord, tx + (bild ? bild + 3 : 0), Math.round(mitten - 3.5), { farg: skrift, skugga: skrift === PAL.vit ? kant : undefined });
  if (o.prick) prick(c, x + b - 5, y - 2);
}
// ett runt mynt med en ikon. (mx, my) är mitten
export function mynt(c, mx, my, r, ikon, gor, o = {}) {
  const pek = Math.max(r + 2, 14), nere = yta(mx - pek, my - pek, pek * 2, pek * 2, gor), dy = nere ? 1 : 0;
  if (o.namn) plats(o.namn, mx - r, my - r, r * 2, r * 2);
  skiva(c, mx, my + 2, r, [PAL.kontur, PAL.kontur, PAL.kontur, PAL.kontur]); skiva(c, mx, my + dy, r, toner(o.ton || 'tra'));
  icon(c, ikon, mx - 8, my - 8 + dy);
  if (o.prick) prick(c, mx + r - 5, my - r);
}
