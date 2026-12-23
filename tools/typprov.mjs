// Provark för typsnittet: node tools/typprov.mjs → tools/out/typ.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 21000 + Math.floor(Math.random() * 20000), srv = await startServer(PORT), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1200, height: 860 } });
pg.on('pageerror', (e) => console.log(e.message));
await pg.goto(`http://127.0.0.1:${PORT}/privacy.html`);
await pg.evaluate(async () => {
  const F = await import('/js/font.js'), c = document.createElement('canvas'); c.width = 300; c.height = 215; const g = c.getContext('2d'); g.fillStyle = '#f2e0b8'; g.fillRect(0, 0, 300, 215);
  ['ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ', 'abcdefghijklmnopqrstuvwxyzåäöé 0123456789', 'Gillets guldnyckel · Alla områden och klasser', 'Skicka ut   Bästa gruppen   Hoppa över', 'ąćęłńóśźż ŁŚŻŹĆ çğışöü İŞĞÜÇ ñ¿¡ ãõâêô àèìòù', 'ßæøåÆØÅ œŒ ëïü ÉÈÊ ÀÂ ÎÔ Ñ šžý', '.,!?:;\'’‘"“”-–—()/+=%&#*«»…<>_×·°[]@', '$€£¥₹₩₽₺₫₪₱฿ ★☆♥♪→✓✗●', 'Frosty Toad 1 240 +15 88% 24 min 6h 24m ×3', 'Zażółć gęślą jaźń. Pijamalı hasta yağız', 'Størst av alt er kjærlighet, hyvää päivää', 'Ein großer Erfolg! Où êtes-vous? ¿Quién?']
    .forEach((t, i) => F.skriv(g, t, 6, 6 + i * 13, { farg: '#3a2622' }));
  F.skriv(g, 'Rykte 420', 6, 166, { skala: 2, farg: '#fff8ec', kant: '#2a1c1e' }); F.skriv(g, 'Veckans odjur', 130, 170, { farg: '#fff0a0', skugga: '#56321e' }); F.stycke(g, 'Grupperna reser i riktig tid, även när appen är stängd. Du får en notis när de är hemma.', 130, 184, 160, { farg: '#5a3e30' });
  c.style.cssText = 'position:fixed;left:0;top:0;width:1200px;height:860px;image-rendering:pixelated'; document.body.appendChild(c);
});
await pg.screenshot({ path: 'tools/out/typ.png' }); await b.close(); srv.close(); process.exit(0);
