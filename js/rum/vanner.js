// Vännerna: brevet med gillets kod, hjälten man lånar ut och liggaren där gillena står i ordning efter sitt rykte.
import { L } from '../i18n.js';
import { V, PAL, ruta, bild, blek } from '../yta.js';
import { rum as bakgrund, papper, skylt, sigill, kloss } from '../mobler.js';
import { skriv, stycke, kort } from '../font.js';
import { hero } from '../figurer.js';
import { icon, CLS_ICON } from '../ikoner.js';
import { CLASSES } from '../data.js';
import { S, today, nick, heroById } from '../state.js';
import { klass, niva } from '../ord.js';
import { vanner } from '../vanner.js';
import { tellServer } from '../notify.js';
import { yta, rull } from '../tryck.js';
import { knapp } from '../knappar.js';
import { G, say1 } from '../gillet.js';
import { play } from '../sound.js';
import { blad } from '../blad.js';
import { rum } from './ram.js';

// det senaste servern berättade
const nat = { fraga: -99, letar: false, lista: null, gavor: {} };
export const mina = () => nat.lista || vanner.cachad?.()?.vanner || [];
export const utlanade = () => mina().filter((v) => v.lanad);
function hamta() {
  if (nat.letar || G.t - nat.fraga < 20) return;
  Object.assign(nat, { fraga: G.t, letar: true }); tellServer?.();
  vanner.lista(today()).then((svar) => { nat.lista = svar?.vanner || mina(); }, () => {}).finally(() => { nat.letar = false; });
}
const ingenKontakt = () => say1(L(['Could not reach the server.', 'Kunde inte nå servern.']), 'fel');
const delad = (kod) => `${kod.slice(0, 3)} ${kod.slice(3)}`;

function brevet(c, x, y, b) {
  const kod = vanner.kod(), h = 66;
  papper(c, x, y, b, h);
  for (let i = 0; i < b - 4; i += 12) { ruta(c, x + 2 + i, y + 2, 5, 2, PAL.rod1); ruta(c, x + 8 + i, y + 2, 5, 2, PAL.kri2); }
  skriv(c, L(['Your guild code', 'Din gilleskod']), x + 9, y + 9, { farg: PAL.ink2 }); skriv(c, kod ? delad(kod) : '· · ·', x + 9, y + 22, { skala: 2, farg: PAL.kri4 }); skriv(c, kort(nick(), b - 60), x + 9, y + 49, { farg: PAL.tra3 });
  sigill(c, x + b - 27, y + 31, 14, () => icon(c, 'guild', x + b - 35, y + 23));
  return h;
}
// raden i liggaren för ett gille
const RAD_H = 32;
function gille(c, v, plats, x, y, b) {
  const rykte = v.me ? S.rep : v.rang | 0, skickad = v.gav || nat.gavor[v.kod] === today(), gb = v.me ? 0 : 66, tb = b - 32 - gb - (v.lanad ? 18 : 0);
  if (v.me) ruta(c, x + 2, y, b - 4, RAD_H - 1, PAL.gul0);
  ruta(c, x + 4, y + RAD_H - 1, b - 8, 1, PAL.pap3); if (plats === 1) icon(c, 'crown', x + 4, y + 7); else skriv(c, plats, x + 12, y + 11, { mitt: true, farg: PAL.ink2 });
  kloss(c, x + 24, y + 6, 5, 5, v.inne ? PAL.gras2 : PAL.pap4); skriv(c, kort(v.me ? L(['{0} (you)', '{0} (du)'], v.namn) : v.namn || '?', tb - 8), x + 32, y + 5);
  skriv(c, kort(L(['Reputation {0}', 'Rykte {0}'], rykte) + (v.streak ? ` · ${v.streak} ${L(['days', 'dagar'])}` : ''), tb), x + 24, y + 17, { farg: PAL.tra3 });
  if (v.me) return;
  if (v.lanad && CLASSES[v.lanad.klass]) icon(c, CLS_ICON[v.lanad.klass], x + b - gb - 20, y + 7);
  knapp(c, x + b - gb - 2, y + 4, gb - 4, 23, skickad ? L(['Sent', 'Skickad']) : L(['Gift', 'Gåva']), async () => {
    const svar = await vanner.gava(v.kod); if (!svar.ok && svar.fel !== 'redan') return ingenKontakt();
    nat.gavor[v.kod] = today(); v.gav = true; if (!svar.ok) return;
    play('gift'); say1(L(['Gift sent to {0}!', 'Gåvan är skickad till {0}!'], v.namn || '?')); G.st8('gava_skickad');
  }, { ton: 'glod', ikon: 'gift', stangd: skickad });
}
let hojd = 300;
rum('friends', (c, a) => {
  bakgrund(c, a.y, a.h); hamta();
  const x = a.x + 6, b = a.b - 12, halv = (b - 6) / 2, vanlista = mina(), lanad = heroById(S.lend);
  rull(c, 'friends', 0, a.y, V.W, a.h, hojd, (topp) => {
    let y = topp + 8; y += brevet(c, x, y, b) + 7;
    knapp(c, x, y, halv - 8, 25, L(['Invite', 'Bjud in']), () => G.invite(), { ton: 'glod', ikon: 'share' });
    knapp(c, x + halv - 2, y, halv + 8, 25, L(['Add a friend', 'Lägg till vän']), () => G.show('kod', { siffror: '' }), { ton: 'tyg', ikon: 'plus' }); y += 33;
    papper(c, x, y, b, 40, 'tyg'); yta(x, y, b, 40, () => G.show('lend'));
    if (lanad) bild(c, hero(lanad, 0), x + 8, y + 6); else blek(c, 0.45, () => icon(c, 'heroes', x + 9, y + 11));
    skriv(c, kort(L(['Lend a hero to friends', 'Låna ut en hjälte till vänner']), b - 42), x + 35, y + 7); skriv(c, kort(lanad ? `${lanad.name}, ${klass(lanad.cls)} ${niva(lanad.lvl)}` : L(['You get a share of their loot.', 'Du får en del av deras byte.']), b - 42), x + 35, y + 20, { farg: PAL.kri4 }); y += 48;
    if (!vanlista.length) {
      const s = nat.letar && !nat.lista ? L(['Looking for your friends …', 'Letar efter dina vänner …']) : L(['No friends yet. Share your code: you can borrow each other’s heroes, and the lender gets part of the loot.', 'Inga vänner än. Dela din kod: ni kan låna varandras hjältar, och den som lånar ut får en del av bytet.']);
      y += 6 + stycke(c, s, x + 8, y + 6, b - 16, { mitt: true, farg: PAL.pap1 });
    } else {
      const rykte = (v) => (v.me ? S.rep : v.rang | 0), alla = [{ me: true, namn: nick(), streak: S.streak?.n || 0, inne: true }, ...vanlista].sort((p, q) => rykte(q) - rykte(p));
      papper(c, x, y, b, 26 + alla.length * RAD_H); skylt(c, L(['Leaderboard: reputation', 'Topplista: rykte']), x + b / 2, y - 4, { mitt: true, ton: 'guld' });
      alla.forEach((v, i) => gille(c, v, i + 1, x, y + 15 + i * RAD_H, b)); y += 34 + alla.length * RAD_H;
    }
    hojd = y - topp + 6;
  });
});

// ---------- koden till en vän ----------
async function laggTill(d) {
  if (d.siffror.length < 6 || d.fragar) return;
  d.fragar = true; const svar = await vanner.laggTill(d.siffror); d.fragar = false;
  if (svar?.ok) { nat.lista = svar.vanner || nat.lista; G.close(); play('gift'); G.st8('kompis'); return say1(L(['Friend added!', 'Vän tillagd!'])); }
  play('fel');
  if (svar?.fel === 'kod') say1(L(['No guild has that code.', 'Inget gille har den koden.']), 'fel'); else if (svar?.fel === 'egen') say1(L(['That is your own code.', 'Det är din egen kod.']), 'fel'); else ingenKontakt();
}
blad('kod', {
  titel: () => L(['Add a friend with a code', 'Lägg till vän med kod']),
  rita(sp, d) {
    const c = sp.c; d.siffror ??= '';
    sp.stycke(L(["Enter a friend's code", 'Skriv en väns kod']), { mitt: true });
    sp.yta(34, (x, y, b) => { for (let i = 0; i < 6; i++) { const rx = Math.round(x + b / 2 - 78 + i * 25 + (i > 2 ? 8 : 0)); kloss(c, rx, y, 22, 28, i === d.siffror.length ? PAL.glod2 : PAL.pap4); ruta(c, rx + 1, y + 1, 20, 26, PAL.vit); skriv(c, d.siffror[i] || '', rx + 11, y + 6, { mitt: true, skala: 2, farg: PAL.ink }); } });
    const TANGENT = { '<': () => { d.siffror = d.siffror.slice(0, -1); }, OK: () => laggTill(d) };
    sp.fack([...'123456789', '<', '0', 'OK'], 3, 29, (t, x, y, b, h) => knapp(c, x, y, b, h, t, TANGENT[t] || (() => { if (d.siffror.length < 6) d.siffror += t; }), { ton: t === 'OK' ? 'glod' : t === '<' ? 'tra' : 'papper', stangd: t === 'OK' && d.siffror.length < 6 }), 4);
  },
});

