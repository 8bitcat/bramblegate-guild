// Orden. Varje text i spelet skrivs på plats som ett par [engelska, svenska] och slås upp med L(). De andra tretton
// språken ligger som ordlistor i js/i18n/<id>.js med den engelska texten som nyckel; ett ord som saknas visas på
// engelska. {0} {1} … byts mot argumenten. Bara språk med latinska bokstäver, som Gilletypen (js/font.js) kan skriva.
const NAMN = {
  en: 'English', sv: 'Svenska', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', pt: 'Português', nl: 'Nederlands',
  da: 'Dansk', nb: 'Norsk', fi: 'Suomi', pl: 'Polski', tr: 'Türkçe', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu',
};
const SPARAT = 'bramblegate.sprak', SLAKT = { no: 'nb', nn: 'nb', in: 'id' };
export const LANGS = Object.entries(NAMN);
const finns = (id) => (id && Object.hasOwn(NAMN, id) ? id : null);

// ordningen: adressen (?lang=, för proven), det spelaren valt, telefonens språk, engelska
function* forslag() {
  yield new URLSearchParams(location.search).get('lang');
  try { yield localStorage.getItem(SPARAT); } catch { /* privat läge */ }
  for (const onskat of navigator.languages || [navigator.language || '']) { const kod = onskat.toLowerCase().split('-', 1)[0]; yield SLAKT[kod] || kod; }
}
function valj() { if (typeof window !== 'undefined') for (const f of forslag()) if (finns(f)) return f; return 'en'; }
export const LANG = valj();

const plats = { en: 0, sv: 1 }[LANG];
const ordlista = plats === undefined ? await import(`./i18n/${LANG}.js`).then((m) => m.default, (fel) => (console.warn('ordlistan saknas:', LANG, fel?.message), {})) : null;

export function L(par, ...varden) {
  const text = !Array.isArray(par) ? String(par ?? '') : ordlista ? ordlista[par[0]] ?? par[0] : par[plats];
  return varden.length ? text.replace(/\{(\d)\}/g, (hel, n) => (n in varden ? String(varden[n]) : hel)) : text;
}
export const langName = (id = LANG) => NAMN[id] || NAMN.en;
// ett nytt språk gäller från en ny start av sidan
export function setLang(id) {
  if (!finns(id) || id === LANG) return;
  try { localStorage.setItem(SPARAT, id); } catch { /* gäller bara den här gången */ }
  const adress = new URL(location.href); adress.searchParams.delete('lang'); location.replace(adress);
}
