// Butiken: det bästa köpet överst på en egen hylla, marknadsståndet med dagens tre varor under markisen och resten av
// köpen som varulappar två i bredd.
import { L } from '../i18n.js';
import { V, PAL, ruta } from '../yta.js';
import { rum as bakgrund, papper, skylt, markis, kloss, bjalke } from '../mobler.js';
import { skriv, stycke, bryt, kort, textW, RAD } from '../font.js';
import { icon, SLOT_ICON } from '../ikoner.js';
import { ITEM } from '../data.js';
import { S, market, itemPrice, buyItem, PRODUCTS, ORDER, owns, offerLeft, productOn } from '../state.js';
import { priceText, hasProduct, restore } from '../shop.js';
import { kopnamn, kopText, klockslag, tal } from '../ord.js';
import { kopa } from '../blad/kop.js';
import { rull } from '../tryck.js';
import { knapp } from '../knappar.js';
import { say1 } from '../gillet.js';
import { play } from '../sound.js';
import { rum, ny } from './ram.js';

const SENARE = ['hjalte3', 'festpass', 'varpaket'];      // de köp som kom i 1.2
const agd = (k) => PRODUCTS[k].once && owns(k);
const okand = (k) => PRODUCTS[k].nytt && !agd(k) && !S.seen[SENARE.includes(k) ? 'shop12' : 'shop11'];
const fattig = () => say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'fel');
export async function aterstall() {
  const svar = await restore(), i = { web: ['Purchases work in the app.', 'Köp fungerar i appen.'], error: ['Could not reach the App Store.', 'Kunde inte nå App Store.'] };
  say1(L(i[svar] || ['Purchases restored.', 'Köpen är återställda.']));
}
function tavla(c, ikon, x, y) { kloss(c, x, y, 28, 28, PAL.tra4); ruta(c, x + 1, y + 1, 26, 26, PAL.tra2); ruta(c, x + 1, y + 1, 26, 1, PAL.tra0); ruta(c, x + 4, y + 4, 20, 20, PAL.pap2); icon(c, ikon, x + 6, y + 6); }
function pris(c, k, x, y, b, ton) { if (agd(k)) skriv(c, L(['Owned', 'Köpt']), x + b / 2, y + 7, { mitt: true, farg: PAL.gras4 }); else knapp(c, x, y, b, 23, priceText(k), () => kopa(k), { ton }); }

// det som lyfts fram: startgillet medan det gäller, annars guldnyckeln
function framst(c, k, x, y, b, h) {
  const erb = k === 'startgille';
  papper(c, x, y, b, h, 'guld'); tavla(c, PRODUCTS[k].icon, x + 8, y + 14);
  if (!agd(k)) skylt(c, erb ? L(['Offer', 'Erbjudande']) : L(['Best value', 'Bäst värde']), x + b - 6, y - 5, { hoger: true, ton: 'rod' });
  skriv(c, kort(kopnamn(k), b - 50), x + 43, y + 11); let ty = y + 23 + stycke(c, kopText(k), x + 43, y + 23, b - 50, { farg: PAL.ink2 });
  if (erb) { skriv(c, kort(L(['Offer ends in {0}', 'Erbjudandet slutar om {0}'], klockslag(offerLeft())), b - 50), x + 43, ty, { farg: PAL.rod2 }); ty += RAD; }
  pris(c, k, x + 43, y + h - 30, b - 52, 'glod');
}
const framstH = (k, b) => 23 + bryt(kopText(k), b - 50).length * RAD + (k === 'startgille' ? RAD : 0) + 34;

function standet(c, x, y, b, varor) {
  const steg = b / 3;
  ruta(c, x + 3, y, 4, 82, PAL.tra3); ruta(c, x + b - 7, y, 4, 82, PAL.tra3); ruta(c, x + 7, y + 10, b - 14, 40, '#33201c'); bjalke(c, x, y + 48, b, 9);
  if (!varor.length) skriv(c, kort(L(['Sold out until tomorrow.', 'Slutsålt till i morgon.']), b - 24), x + b / 2, y + 30, { mitt: true, farg: PAL.pap1 });
  varor.forEach((id, i) => {
    const it = ITEM[id], mx = x + steg * (i + 0.5), kostar = itemPrice(id), rad = S.gold < kostar;
    icon(c, SLOT_ICON[it.s], mx - 8, y + 33); skriv(c, `+${it.p}`, mx + 9, y + 26, { farg: PAL.gul0 });
    knapp(c, mx - steg / 2 + 3, y + 59, steg - 6, 23, tal(kostar), () => { if (!buyItem(id)) return fattig(); play('coins'); say1(L(['Bought! Equip it on a hero.', 'Köpt! Ge den till en hjälte.'])); }, { ton: 'guld', ikon: 'coin', stangd: rad, vidStangd: fattig });
    bryt(L(it.n), steg - 6).slice(0, 2).forEach((r, k) => skriv(c, kort(r, steg - 4), mx, y + 85 + k * 11, { mitt: true, farg: PAL.pap0 }));
  });
  markis(c, x, y, b, 14);
}
const varukortH = (k, b) => 38 + bryt(kopText(k), b - 12).length * RAD + 32;
function varukort(c, k, x, y, b, h) {
  papper(c, x, y, b, h); tavla(c, PRODUCTS[k].icon, x + 5, y + 6);
  bryt(textW(kopnamn(k)) > b - 42 ? kopnamn(k).replace(/fjälls(?=exp)|-(?=[A-Z])/, (d) => (d === '-' ? '- ' : `${d}- `)) : kopnamn(k), b - 42).slice(0, 2).forEach((r, i, alla) => skriv(c, kort(r, b - 40), x + 37, y + (alla.length > 1 ? 9 : 15) + i * 11));
  stycke(c, kopText(k), x + 6, y + 38, b - 12, { farg: PAL.ink2 }); pris(c, k, x + 6, y + h - 30, b - 12, 'guld');
  if (okand(k)) ny(c, x - 2, y - 4); else if (k === 'bord3' && !agd(k)) skylt(c, kort(L(['Most popular', 'Populärast']), b - 16), x + b - 3, y - 6, { hoger: true, ton: 'rod' });
}
let hojd = 600;
rum('shop', (c, a) => {
  bakgrund(c, a.y, a.h);
  const x = a.x + 6, b = a.b - 12, kb = Math.floor((b - 6) / 2), first = offerLeft() > 0 && !owns('startgille') ? 'startgille' : 'guldnyckel';
  const ovriga = ORDER.filter((k) => k !== first && hasProduct(k) && productOn(k));
  rull(c, 'shop', 0, a.y, V.W, a.h, hojd, (topp) => {
    let y = topp + 12;
    const fh = framstH(first, b); framst(c, first, x, y, b, fh); y += fh + 10;
    skylt(c, kort(L(['Market (new wares every day)', 'Marknaden (nya varor varje dag)']), b - 8), V.W / 2, y, { mitt: true, ton: 'guld' }); y += 18;
    standet(c, x, y, b, market()); y += 118;
    for (let i = 0; i < ovriga.length; i += 2) { const par = ovriga.slice(i, i + 2), h = Math.max(...par.map((k) => varukortH(k, kb))); par.forEach((k, j) => varukort(c, k, x + j * (kb + 6), y, kb, h)); y += h + 10; }
    knapp(c, x + 16, y, b - 32, 23, L(['Restore purchases', 'Återställ köp']), aterstall, { ton: 'tra' }); y += 32;
    hojd = y - topp;
  });
});

