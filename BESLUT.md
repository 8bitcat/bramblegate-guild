# Beslut – Bramblegate Guild (Carl frågas inte – rekommenderat val, en rad per beslut)

**Apple ID 6847475240** (App Store Connect «Bramblegate Guild», App ID io.eightbitcat.bramblegate = 82JJ6Z54NT, skapat 2026-12-15 av ASC-agenten; se asc/BESLUT-ASC.md).

## 15 dec
- 2026-12-15 Startsignal från Kontrolltornet (start-1797316413135.txt). Repo skapat först (6830277).
- 2026-12-15 Appskalet tas från Sudsbury House (clean-rooms-pixel HEAD via git archive): köp (StoreKit 2), notiser, stats8, betygsfråga, kompisserver, självuppdatering, hemmabygge (ios-linux), ASC-verktyg med 15 språk. Konceptets motor (Pixel Pizza/Cafe Tycoon: timers, offlineintäkt, uppgraderingar, butik) används som förlaga för logiken; uppdragstavlan, hjältarna, utrustningen, kartan och berättelseloggen skrivs nya.
- 2026-12-15 Grafikstil: pixel, alltså Drömgården-stilen (rules/pixelstil.md): kit.js från dromgarden-app, 1 bildpunkt = 2×2 skärmpixlar, sel-out, varma ramper. Konceptets palett (#2a1d2e, #6b4f3a, #efd9a7, #d9532b, #4f9d9a) används som accenter nära Drömgårdens ramper. Allt ritas i kod, inga bildmodeller.
- 2026-12-15 Identitet: bundle io.eightbitcat.bramblegate, server bramblegate.8bitcat.io, GitHub 8bitcat/bramblegate-guild (Pages för integritet/support), statistiknamn `bramblegate`, sparnycklar `bramblegate.*`.
- 2026-12-15 Stående läge, iPhone och iPad. 15 språk redan i 1.0 (en sv de fr es it pt nl da nb fi pl tr id ms), samma urval som Sudsbury House.
- 2026-12-15 Köpen enligt konceptet, priser i USD med USA som basland (G3: ≤ $0.99 och ≥ $19.99): Snabba hästar $0.99 (CONSUMABLE), Startgille $1.99 (G2-startpaket), Tredje bordet $4.99 (Populärast), Askbergens karta $9.99, Gillets guldnyckel $19.99 (Bäst värde).
- 2026-12-15 Hemkomströsterna: korta ljud per klass (Stable Audio) i stället för Orpheus-tal på 15 språk; texten i loggen bär berättelsen.
- 2026-12-15 Första uppdraget lyckas alltid storartat och tar 2 minuter, så att hela slingan (lapp → grupp → kista → berättelse) syns direkt. Tavlan första dagen har bara lätta lappar utan klasskrav.
- 2026-12-15 Fem flikar i stället för konceptets fyra: GUILD, HEROES, MAP, SHOP, FRIENDS. Hjältarna behöver en egen flik för utrustning och nivåer (grundregel 2: korta vägar). Butikstexten och granskningsnoterna är rättade efter det.
- 2026-12-15 Längsta resan är 6 timmar (inte 8 som i konceptet): sju timmar borta utan något att göra är för långt för ett mysspel. Butikstexten rättad.
- 2026-12-15 Snabba hästar används direkt om grupper är ute (annars sparas hästen och hästknappen syns vid gruppen). Köpet tar hem alla grupper, inte bara en: ett köp för $0.99 ska kännas generöst.
- 2026-12-15 Startgillet (G2) visas från session 3 efter första svåra lyckade uppdraget, i 72 timmar, en gång. Tredje bordet erbjuds när man försöker skicka ut en grupp utan ledigt bord.
- 2026-12-15 Låna ut en hjälte: kompisen kan ta med den som fjärde man en gång per dag, och långivaren får 10 % av guldet som tack via servern (/tack). Inga namn eller meddelanden kan skrivas, bara de slumpade smeknamnen.
- 2026-12-15 Notiser: «gruppen är hemma» vid varje hemkomst (räknas inte mot taket två per dag), nya lappar nästa dag, sviten på kvällen, 3 och 7 dagar borta. Aldrig 21–08.
- 2026-12-15 Lapparnas område visas som en färgad flik i kanten i stället för namnet (namnet krockade med guldet på smala skärmar); namnet står i lappen och på kartan.
- 2026-12-15 Ljudet: AI-jobbet gpu:45 (ACE-Step 5 låtar + Stable Audio 23 ljud) står i grafikkortskön bakom ~10 jobb. 1.0 skickas med spelets egna syntljud (ritade i kod, inget köpt) och tyst musik; AI-ljudet läggs i som självuppdatering (1.0.1) så fort jobbet är klart, som Sudsbury och syskonspelen. Inget väntar på kön.
- 2026-12-15 @capacitor/share 8.0.3 tillagd (som Jarling och Frostline), så att «Bjud in» öppnar iOS delningsruta med App Store-länken och gilleskoden.
- 2026-12-15 Statistiken får `kop_<produkt>` utöver `kop` (stats8.h tar bara ett namn), så att intäkten kan delas per köp (G1).
- 2026-12-15 Appikonen: riddaren i den för stora hjälmen framför uppdragstavlan med en vanlig och en gyllene lapp, 32×32 bildpunkter × 32. Startbilden: häxan, riddaren och tjuven över namnet.
- 2026-12-15 Bygge 1.0 (1) hemma med xtool: inskickskoll 0 fel (varningen om iPad-bilder åtgärdad: 5 iPad 13"-bilder på alla 15 språk). VALID 07:44, IN_BETA_TESTING i gruppen Intern; Carl stod som INVITED, inbjudan skickad igen.
- 2026-12-15 Inskickad till App Review (inskick ca4f2873) med alla fem köp, AFTER_APPROVAL. Inga öppna frågor; rekommenderade val tagna enligt raderna ovan.
- 2026-12-15 Kvar efter inskick: AI-ljudet (gpu:45) läggs in som självuppdatering 1.0.1 (audio/music/*.m4a, audio/sfx/*.m4a) när jobbet är klart.
- 2026-12-15 Carl: «kan man inte få se fighten». Stridsvyn (js/strid.js): ögat på varje grupp, en tryckning på gruppen på kartan och knappen «Titta på uppdraget» öppnar en sidovy. Hjältarna går ut, «!» när monstren syns, strid i vågor med egna mätare per hjälte (ATB-liknande men i realtid), skadetal, seger eller reträtt (följer det redan bestämda utfallet) och hemväg med bytet. Interaktivt: tryck på en hjälte för att heja (mätaren går 1,8× fortare). Egna monster per område och uppdragstyp, egen grafik i Drömgården-stilen.
- 2026-12-15 1.0 (1) väntade fortfarande på granskning (WAITING_FOR_REVIEW), så inskicket dras tillbaka och 1.0 (2) med stridsvyn skickas in i stället. Då granskar Apple spelet som det ska släppas, och stridsvyn kommer inte som självuppdatering. Butikstexterna behålls till 1.1. Granskningsanteckningen punkt 3 är omskriven (striderna syns nu). Åldersgränsen ligger kvar på «tecknat våld, sällan eller milt», eftersom figurerna är tecknade pixelfigurer utan blod och striden bara visas om spelaren väljer att titta.
