// Samlar alla textpar [engelska, svenska] ur js/ (allt som L() får) → tools/texter.json { "English": "Svenska" }.
// node tools/texter.mjs   (översättningarna i js/i18n/<språk>.js har engelskan som nyckel)
import fs from 'fs';
const RE = /\[\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1\s*,\s*(['"`])((?:\\.|(?!\3)[^\\])*)\3\s*\]/g;
const unq = (q, s) => (q === '`' ? s : JSON.parse('"' + s.replace(/\\'/g, "'").replace(/"/g, '\\"') + '"'));
// par som är färger, ikoner, knappar och figurer, inte text till spelaren
const INTE_TEXT = new Set('rod gras vat lila bla vit tra pap sten gul potion horse bag eye0 vanner'.split(' ')), FIGUR = /^(?=.*[.]|[nNM]+$)[.\w]+$/;
const ut = {};
for (const f of fs.readdirSync('js', { recursive: true }).filter((f) => f.endsWith('.js') && !f.startsWith('i18n'))) {
  const src = fs.readFileSync('js/' + f, 'utf8');
  for (const m of src.matchAll(RE)) { const en = unq(m[1], m[2]), sv = unq(m[3], m[4]); if (/[A-Za-z]/.test(en) && !/^#|^[a-z]{2}$/.test(en) && !INTE_TEXT.has(en) && !FIGUR.test(en)) ut[en] = sv; }
}
fs.writeFileSync('tools/texter.json', JSON.stringify(ut, null, 1));
console.log(Object.keys(ut).length, 'texter,', Object.keys(ut).join(' ').length, 'tecken');
