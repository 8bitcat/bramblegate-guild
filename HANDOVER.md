# Överlämning – Hero Guild Manager (2026-12-23: omritningen ute som 1.3.0, App Store-versionen 1.3 väntar)

## Omritningen (läs först)
- **Självuppdatering 1.3.0** är ute med all ny grafik (master, tagg v1.3.0). Före och efter:
  https://kingensdator.taildec823.ts.net/rapport/bramblegate-guild-omritning/
- **App Store 1.3 är ett utkast och är inte inskickat.** Ikonen, App Store-bilderna och Game Center-bilderna i butiken är
  alltså fortfarande de gamla. TestFlight-bygget står under Bygget nedan.
- **Stoppet:** `likhetskoll.py` ger 41 % mot Pixel Heroes (gräns 30 %, APPLE-FEL 4.3(a)). Pixel Heroes 1.0 låg i granskning
  när det mättes. Skicka inte in 1.3 förrän koden är under 30 % eller Carl har sagt ja trots siffran.
- **När stoppet är löst:** `node asc/asc-gamecenter.mjs bilder --om`, `node asc/asc-gamecenter.mjs koppla 1.3`,
  `node asc/asc-app.mjs bygge`, sedan `node asc/asc-app.mjs skicka`. PPO-test: inget pågår (kollat 23 dec).
- Game Center-bilderna är ritade (`app/store/gamecenter/`) men inte uppladdade.
- Verktyg: `node tools/omritning.mjs efter [filter]` (alla vyer på 20 s) och `python tools/omritning-sida.py "<läge>"` (tornsidan).

## Bygget
1.3 (7) är VALID och IN_BETA_TESTING, och Carl står som INSTALLED (23 dec, job-000472 klart). inskickskoll: 0 fel. Bygget är kopplat till utkastet 1.3.
De nya butiksbilderna ligger i utkastet 1.3 på alla 15 språk (`asc-app.mjs bilder --om`, klart 23 dec).

## Senaste väckningen (23 dec, job-000472 klart)
- Bygget var redan omhändertaget. Inget nytt är byggt, släppt eller inskickat. Inget jobb och ingen vakt körs.
- Likhetskollen är omkörd: fortfarande 41 % mot Pixel Heroes. Stoppet gäller.
- **Carl ska välja:** 1) vänta tills Pixel Heroes är godkänd och skriva om de likaste delarna till under 30 % (rekommenderat),
  eller 2) skicka in 1.3 ändå. Frågan är ställd i chatten 23 dec och är obesvarad.
- Apple svarade 429 (för många anrop) vid läsning. Läs tillbaka utkastet med `node asc/asc-app.mjs koll` före inskicket.

## Läget 18 dec
- **App Store:** 1.2 (bygge 6) «Hero Guild Manager: Idle RPG» är ute (inskick 73e3fb86, READY_FOR_DISTRIBUTION).
  - Undertiteln är «Cozy pixel fantasy quests». Namnet under ikonen är «Hero Guild». Bundle-id och SKU är oförändrade.
  - Alla tio köp är APPROVED, även de nya festpass (6848961778), hjalte3 (6848961828) och varpaket (6848962029).
- **In-App Event Frostlyktefesten** (6848923398, inskick bfcc22c5) är godkänd. Den publiceras 19 dec och gäller 20 dec–10 jan.
- **Självuppdatering 1.2.1 «Hero Guild Manager»** ligger på Pages (02d4963, tagg v1.2.1).
  - sha256 ad237e67…9216 stämmer på Pages. Paketet har 89 filer och 0 Sonniss-filer.
  - Spelets texter (dela, betygsätt, versionsraden, notisens rubrik) säger nu samma namn som butiken.
- **Apprapporten** är 40/40 klar. p8 Apple Ads hoppades över, eftersom Apple Ads aldrig görs.
- Inget jobb, ingen vakt och ingen loop körs. Byggkön har inget jobb från Bramblegate.
- Det finns ett tomt inskick i ASC (231df82e, READY_FOR_REVIEW) utan innehåll. Det är ofarligt, så rör det inte.

## Väntar
1. **1.3 väntar på likhetsstoppet,** se Omritningen ovan.
2. **Grafikkortet:** gpu:45 (job-000119, AI-musiken) står som pausad. Starta inte om den själv.

## Nästa steg när jag väcks
- **Telefonkoll (Carl eller nästa TestFlight-prov):** kolla att landsbygden och branden låter som Sonniss-slingorna efter
  självuppdateringen till 1.2.1. MiljoPlugin läser `res/miljo` i appskalet. Minne: sonniss-slingor-forsvinner-vid-ota.
- **Vårfesten 20 mars 2027:** gör en In-App Event med `asc/asc-event.mjs` med samma recept som Frostlyktefesten
  (BESLUT.md 18 dec). Publicering får ske högst 14 dagar före start, alltså tidigast 6 mars.
- **gpu:45 klar med musiken:** lägg `audio/music` på master, prova med `node tools/miljo-niva.mjs` och
  `node tools/prov.mjs sv`, och släpp med `node tools/slapp.mjs <ver> "<titel>"` + `bash tools/push.sh origin master v<ver>`.
  Ny musik får bara gå ut om Carl har godkänt den i biblioteket.
- **Nästa App Store-version** behövs bara när något i `app/` eller `ios-linux/` ändras (nytt köp, tillägg, Info.plist).
  Allt annat går som självuppdatering.

## Verktyg
- **Släpp självuppdatering:** `node tools/slapp.mjs <ver> "<titel>"`. Den gör commit och tagg, men dess egen push misslyckas.
  Pusha därefter med `bash tools/push.sh origin master v<ver>`. Kontrollera sedan version.json och sha256 på
  https://8bitcat.github.io/bramblegate-guild/ (Pages tar 1–3 minuter).
- **Prov:** `node tools/prov-1.2.mjs --lang sv|pl|en`, `prov-1.1.2`, `prov-1.1.3`, `kop-prov`, `miljo-prov`, `node tools/i18n-koll.mjs`.
- **Texter:** `node tools/texter.mjs`, sedan `i18n-merge.mjs saknas` / `i18n-merge.mjs <id> <json>`, sedan `i18n-koll.mjs`.
- **ASC:** `asc/asc-app.mjs koll|info|version|bygge|skicka|inskick`, `asc-iap.mjs lista|allt`,
  `asc-testflight.mjs --bundle io.eightbitcat.bramblegate`, `asc-gamecenter.mjs lage|koppla <ver>`, `asc-event.mjs lage|skapa|bilder|skicka`.
- **Bygge:** köa med `jobb.mjs ny --ko bygg …`, sedan `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor <jobb> --
  wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/bramblegate-guild/ios-linux/bygg.sh bramblegate <ver>`.
- **Sonniss-regeln:** repot är publikt. Sonniss ligger bara i `ljud-app/` (gitignored) och i `res/miljo` i bygget.
- **Rör inte** `app/ios/App/CapApp-SPM/Package.swift`. Bygget ändrar den, och den ska inte committas.

## Öppna frågor
1.3: vänta och skilja spelen åt, eller skicka in nu? Se Senaste väckningen.

## Bevis
- **BESLUT.md 18 dec:** sista raden om 1.2 ute och 1.2.1 (prov, sha256, 0 Sonniss).
- **Commits:**
  - 02d4963 (1.2.1, tagg v1.2.1) och 0cc6a13 (dokumentationen).
  - Tidigare: f0b5efc (1.2-inskicket), 2cb4620 (1.1.4).
- **ASC 18 dec eftermiddag:**
  - `asc-app.mjs inskick`: 73e3fb86 COMPLETE, 1.2 READY_FOR_DISTRIBUTION, tre köp APPROVED.
  - `asc-iap.mjs lista`: alla tio köp APPROVED.
- **Prov före 1.2.1:** i18n-koll 0 fel på 13 språk, prov-1.2 sv/en «inga fel», kop-prov «inga fel».
- **Minne:** project_release_1.2.md.
