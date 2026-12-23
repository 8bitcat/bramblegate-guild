// Gilletypen – Hero Guild Managers eget pixeltypsnitt. Höga, smala bokstäver med fötter på T, Y och l och en rund,
// handskriven gemen a, som i gillets liggare. Versalerna är 8 bildpunkter höga, gemenerna 5 och underhänget 2.
//
// Varje tecken är en rad i tabellen: «tecken bredd rader», där en rad i tecknet är en siffra i bas 32 (biten längst till
// vänster är bredd − 1). Text ritas inte tecken för tecken: hela raden blir en färdig bild som återanvänds tills den ändras.
export const HOJD = 8, RAD = 12;
const UNDER = 10, MELLAN = 1, ORD = 3;

const TABELL = `
A4 6999f999|B4 e99e999e|C4 69888896|D4 e999999e|E4 f88e888f|F4 f88e8888|G4 6988b996|H4 9999f999|I3 72222227|J4 31111996
K4 99accaa9|L4 8888888f|M5 hrllhhhh|N4 9ddbb999|O4 69999996|P4 e999e888|Q4 699999a5|R4 e999ea99|S4 7886111e|T5 vl44444e
U4 99999996|V5 hhhhaa44|W5 hhhlllrh|X4 99966999|Y5 hhaa444e|Z4 f122448f
a4 000799b5|b4 888e999e|c3 00034443|d4 11179997|e4 00069e87|f3 32272222|g4 0007999716|h4 888e9999|i1 01011111|j2 0101111112
k4 8889aca9|l2 22222221|m5 000qllll|n4 000e9999|o4 00069996|p4 000e999e88|q4 0007999711|r3 00056444|s4 0007861e|t3 02272221
u4 00099997|v5 000hhaa4|w5 000hllla|x4 00099699|y4 0009999716|z4 000f168f
04 699bd996|13 26222227|24 6911248f|34 f1261196|44 266aaf22|54 f88e1196|64 698e9996|74 f1122444|84 69969996|94 69997196
.1 00000011|,2 0000000112|!1 11111101|?4 69112202|:1 00010010|;2 0001000112|'1 11000000|’2 11200000|‘2 22100000|"3 55000000
“4 5a000000|”4 a5000000|-3 00007000|–4 0000f000|—6 0000v000|(2 1222222100|)2 2111111200|/4 11224488|+3 00027200|=3 00070700
%4 99224499|&5 8kk8liid|#5 aavaavaa|*3 05250000|«4 0005a500|»4 000a5a00|…5 0000000l|<3 00124210|>3 00421240|_4 0000000f
×3 00005250|·1 00001000|°3 25200000|[2 3222222300|]2 1111111300|@5 ehnlnge0|$3 27426172|€4 34e4e443|£4 344e444f|¥5 ha4v4v44
₹4 f1f12c42|₩5 hhvllvaa|₽4 e99e8e88|₺4 45646456|₫4 1317997f|₪5 ttttttnn|₱4 e9f9fe88|฿4 4e565e44
★7 0|☆7 0|♥5 0avve400|♪4 32222ec0|→5 0042v240|✓5 01122k80|✗5 0ha44ah0|●4 006ff600
ı1 00011111|ß4 69aa999a|æ5 000f5fkf|Æ5 fkkvkkkn|œ5 000alnkb|Œ5 fkknkkkf|ø4 00169d68|Ø4 169bbd96|Ł4 4464c447|ł3 22236221
¿4 04044896|¡1 01011111|đ4 17179997`;

// tecken bredare än fem punkter ritas som bild i stället
const BILDER = {
  '★': ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'],
  '☆': ['...#...', '..#.#..', '###.###', '.#...#.', '..#.#..', '.#.#.#.', '.#...#.'],
  '—': ['', '', '', '', '######'],
  '¡': ['', '#', '', '#', '#', '#', '#', '#'],
};
// märken för de femton språken. Över: två rader ovanför gemenen (rad 0–1). Under: i underhänget (rad 8–9).
const OVER = { '\u0300': '2/1', '\u0301': '1/2', '\u0302': '2/5', '\u0303': '5/a', '\u0307': '1/0', '\u0306': '9/6', '\u030c': '5/2', '\u030a': '6/6', '\u0308': 'prickar', '\u030b': '5/a' };
const OVER_B = { '\u0300': 2, '\u0301': 2, '\u0302': 3, '\u0303': 4, '\u0307': 1, '\u0306': 4, '\u030c': 3, '\u030a': 4, '\u030b': 4 };
const UNDERM = { '\u0327': [2, '1/2', 0.5], '\u0328': [2, '2/1', 1] };

class Tecken {
  // upp = så många rader som tecknet sticker upp ovanför raden (märket på en versal)
  constructor(bredd, bitar, upp = 0) { this.bredd = bredd; this.bitar = bitar; this.upp = upp; }
  static tolka(bredd, siffror) { return new Tecken(bredd, [...siffror].map((s) => parseInt(s, 32))); }
  static bild(rader) { const b = Math.max(...rader.map((r) => r.length)); return new Tecken(b, rader.map((r) => [...r.padEnd(b, '.')].reduce((n, p) => n * 2 + (p === '#' ? 1 : 0), 0))); }
  // vågräta streck [x, y, längd] – så ritas tecknet med så få fyllningar som möjligt
  get streck() {
    if (this._s) return this._s;
    const ut = [];
    this.bitar.forEach((rad, y) => { for (let x = 0, fran = -1; x <= this.bredd; x++) { const pa = x < this.bredd && (rad >> (this.bredd - 1 - x)) & 1; if (pa && fran < 0) fran = x; if (!pa && fran >= 0) { ut.push([fran, y, x - fran]); fran = -1; } } });
    return (this._s = ut);
  }
  // samma tecken med ett märke. Versaler blir sju rader höga och märket börjar en rad ovanför dem.
  med(marke, versal) {
    let bredd = this.bredd, bitar = this.bitar.slice();
    if (UNDERM[marke]) {
      const [b, r, var_] = UNDERM[marke]; while (bitar.length < UNDER) bitar.push(0);
      const at = Math.round((bredd - b) * (1 - var_)); r.split('/').forEach((s, i) => { bitar[8 + i] |= parseInt(s, 32) << at; });
      return new Tecken(bredd, bitar);
    }
    if (!OVER[marke]) return null;
    if (versal) bitar = [0, 0, ...[0, 1, 3, 4, 5, 6, 7].map((i) => bitar[i])];
    const behov = marke === '\u0308' ? 3 : OVER_B[marke];
    if (behov > bredd) { const luft = behov - bredd, h = luft >> 1; bitar = bitar.map((r) => r << h); bredd = behov; }
    if (marke === '\u0308') bitar[0] = (1 << (bredd - 1)) | 1;
    else { const at = Math.floor((bredd - behov) / 2); OVER[marke].split('/').forEach((s, i) => { bitar[i] = parseInt(s, 32) << at; }); }
    return new Tecken(bredd, bitar, versal ? 1 : 0);
  }
}

const LADA = new Map();
for (const post of TABELL.trim().split(/[|\n]/)) { const t = [...post], ch = t[0]; LADA.set(ch, BILDER[ch] ? Tecken.bild(BILDER[ch]) : Tecken.tolka(+t[1], t.slice(3).join(''))); }
for (const ch in BILDER) LADA.set(ch, Tecken.bild(BILDER[ch]));

// slår upp ett tecken; ett tecken med accent byggs första gången det behövs
function finn(ch) {
  let t = LADA.get(ch);
  if (t !== undefined) return t;
  const [grund, marke, mer] = ch.normalize('NFD');
  const under = LADA.get(marke && /[ij]/.test(grund) && OVER[marke] ? 'ı' : grund);
  t = under && marke && !mer ? under.med(marke, grund !== grund.toLowerCase()) : null;
  LADA.set(ch, t);
  return t;
}
const eller = (ch) => finn(ch) || LADA.get(ch.normalize('NFD')[0]) || LADA.get('?');
// finns alla tecken? (priser från App Store kan ha valutatecken som inte är ritade)
export const known = (s) => [...String(s)].every((ch) => ch === ' ' || !!finn(ch) || !!LADA.get(ch.normalize('NFD')[0]));

export function textW(s, skala = 1) {
  let b = -MELLAN;
  for (const ch of String(s)) b += ch === ' ' ? ORD : eller(ch).bredd + MELLAN;
  return Math.max(0, b) * skala;
}

// ---------- färdiga rader ----------
const RADER = new Map(), MAX_RADER = 700;
const RUNT = [[0, 1], [1, 0], [1, 2], [2, 1], [0, 0], [2, 0], [0, 2], [2, 2]];
function rad(s, farg, skala, skugga, kant) {
  const nyckel = `${farg}|${skala}|${skugga || ''}|${kant || ''}|${s}`;
  let bild = RADER.get(nyckel);
  if (bild) { RADER.delete(nyckel); RADER.set(nyckel, bild); return bild; }      // senast använd hamnar sist
  const m = kant ? 1 : 0;
  bild = document.createElement('canvas');
  bild.width = Math.max(1, (textW(s) + m * 2) * skala); bild.height = (UNDER + 2 + m * 2) * skala; bild.m = m * skala; bild.topp = (m + 1) * skala;
  const c = bild.getContext('2d');
  const lagg = (dx, dy, col) => {
    c.fillStyle = col; let x = dx;
    for (const ch of s) { if (ch === ' ') { x += ORD; continue; } const t = eller(ch); for (const [sx, sy, l] of t.streck) c.fillRect((x + sx) * skala, (dy + 1 - t.upp + sy) * skala, l * skala, skala); x += t.bredd + MELLAN; }
  };
  if (kant) for (const [dx, dy] of RUNT) lagg(dx, dy, kant);
  if (skugga) lagg(m, m + 1, skugga);
  lagg(m, m, farg);
  if (RADER.size >= MAX_RADER) RADER.delete(RADER.keys().next().value);
  RADER.set(nyckel, bild);
  return bild;
}

// stil: { farg, mitt, hoger, skala, skugga, kant }. (x, y) är radens övre vänstra hörn, mitt eller högra kant.
export function skriv(c, s, x, y, stil = {}) {
  s = String(s ?? ''); if (!s) return;
  const skala = stil.skala || 1, b = textW(s, skala), im = rad(s, stil.farg || '#3a2622', skala, stil.skugga, stil.kant);
  c.drawImage(im, Math.round(stil.mitt ? x - b / 2 : stil.hoger ? x - b : x) - im.m, Math.round(y) - im.topp);
}

const BRUTNA = new Map();
// bryter en text till rader som är högst `bredd` breda
export function bryt(s, bredd, skala = 1) {
  const nyckel = `${bredd}|${skala}|${s}`;
  let ut = BRUTNA.get(nyckel);
  if (ut) return ut;
  ut = String(s).split('\n').flatMap((stycke) => stycke.split(' ').reduce((rader, ord) => {
    const sist = rader.length - 1, prov = rader[sist] ? `${rader[sist]} ${ord}` : ord;
    if (!rader[sist] || textW(prov, skala) <= bredd) rader[sist] = prov; else rader.push(ord);
    return rader;
  }, ['']));
  if (BRUTNA.size > 500) BRUTNA.clear();
  BRUTNA.set(nyckel, ut);
  return ut;
}
// ett helt stycke → höjden i punkter. stil.tecken = hur många tecken som hunnit skrivas
export function stycke(c, s, x, y, bredd, stil = {}) {
  const rader = bryt(s, bredd, stil.skala), h = RAD * (stil.skala || 1);
  let kvar = stil.tecken ?? 1e9;
  for (let i = 0; i < rader.length && kvar > 0; i++) { skriv(c, kvar < rader[i].length ? rader[i].slice(0, kvar) : rader[i], stil.mitt ? x + bredd / 2 : x, y + i * h, stil); kvar -= rader[i].length + 1; }
  return rader.length * h;
}
// kortar en text med … så att den ryms
export function kort(s, bredd) {
  s = String(s); if (textW(s) <= bredd) return s;
  let n = s.length - 1; while (n > 1 && textW(s.slice(0, n).trimEnd() + '…') > bredd) n--;
  return s.slice(0, n).trimEnd() + '…';
}
