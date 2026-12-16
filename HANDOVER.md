# Överlämning – Bramblegate Guild (2026-12-15, slutlig: 1.1 Frostfjällen i TestFlight)

## ⚑ Först: ljudet ut till telefonerna (OTA 1.0.1 och 1.1), när gpu:45 är klart
Starta inte om gpu:45 själv. Kön släpps i tur och ordning (App Store-läget 16 dec). Väck sessionen när jobbet är klart.

**Bra att veta:** Pages publicerar från **master** (`/`), och appen läser `version.json` därifrån. Spelversionen
(`VERSION` i `js/config.js`) är 1.0.0 i 1.0-binären och 1.1.0 i 1.1-binären. En `version.json` på 1.0.1 når alltså bara
1.0, och 1.1 går aldrig bakåt. `tools/slapp.mjs` pushar med vanlig `git push` från den gren som är utcheckad. Det
fungerar inte för 1.0.1, så den släpps för hand enligt stegen nedan.

**OTA 1.0.1 (för 1.0, med texten «Ljudet spelas nu på iPhone»):**
1. Lägg ljudet på master: `audio/music/*.m4a` och `audio/sfx/*.m4a` från bg_kedja.sh. Committa.
2. `git switch ljud-1.0.1`, sedan `git checkout master -- audio/`.
3. Prov: `node tools/ljud-status0-prov.mjs` (ska ge «inga fel») och `node tools/prov.mjs sv`.
4. Sätt `VERSION = '1.0.1'` i `js/config.js` och kör `node app/paket.mjs`. Sista raden ger `{zip, sha256}`.
5. Skriv `version.json` = `{"version":"1.0.1","title":"Ljudet spelas nu på iPhone","zip":"app-paket/bramblegate-1.0.1.zip","sha256":"…"}`.
   Committa på `ljud-1.0.1` och tagga `v1.0.1`.
6. `git switch master`, sedan `git checkout ljud-1.0.1 -- version.json app-paket/bramblegate-1.0.1.zip`. Committa och kör
   `bash tools/push.sh origin master ljud-1.0.1 v1.0.1`.
7. Kontrollera efter ungefär 1 minut:
   - `curl -s https://8bitcat.github.io/bramblegate-guild/version.json` ska visa 1.0.1.
   - `curl -sL …/app-paket/bramblegate-1.0.1.zip | sha256sum` ska ge samma sha256 som i `version.json`.
8. Lyssna på musik och effekter på en telefon med 1.0, efter två starter. Skriv sedan i BESLUT.md och kör `klart.mjs --typ slappt`.
   Är 1.0 inte ute än: gör steg 1–7 ändå. Paketet väntar då på Pages och hämtas vid första starten.

**1.1 (ljudet till 1.1-spelarna):**
- Är 1.1 inte inskickad: gör hellre bygge 4 från master (ljud + rättning ingår) via `_lock/BYGGKO.md`.
  Kontrollera att Carl står som ACCEPTED eller INSTALLED i TestFlight, och koppla sedan bygge 4 i stället för 3 i
  steg 4 under «Nästa steg» nedan.
- Är 1.1 redan ute: kör `node tools/slapp.mjs 1.1.1 "Ljudet spelas nu på iPhone"` från master, efter
  `node tools/ljud-status0-prov.mjs`. Det höjer `version.json` till 1.1.1, och då får även 1.0-telefoner 1.1-koden.
  Det är tillåtet först när 1.1 är ute.
- Kontrollera Pages och sha256 som i steg 7 ovan.

## Läge nu
- **App Review:** 1.0 (bygge 2) har inskick d7878c3f, AFTER_APPROVAL, med alla fem köp. Den väntar på Apple och dras inte tillbaka.
- **TestFlight:** 1.1 (bygge 3) är VALID och IN_BETA_TESTING, och Carl står som INSTALLED (17:15).
- **Repot:** master är pushad. Inget pågår i sessionen: timvakten är stoppad och inga bakgrundsskal körs.

## Ljudfelet på iPhone (16 dec, LJUDFIX-16-DEC.md)
- **Rättat:** `js/sound.js` godtar status 0 från Capacitors filserver (1f529b0 på master). Det var den enda ljudhämtningen i spelet.
- **Prov:** `node tools/ljud-status0-prov.mjs` låtsas vara filservern. Gamla koden avkodar 0 av 23 ljud, och den rättade koden avkodar 23 av 23. Vid 404 spelas syntljudet.
- **Spelaren märker ingen skillnad än:** `audio/` är tom, eftersom gpu:45 (AI-ljudet) är pausat i grafikkortskön. Både 1.0 (2) och 1.1 (3) spelar bara syntljud, som inte hämtar några filer. Därför görs inget nytt bygge och inget släpp nu.
- **Gren `ljud-1.0.1`** = a105727 (1.0-koden) + rättningen + provet. **Självuppdateringen 1.0.1 med AI-ljudet ska släppas från den grenen**, inte från master och inte från a105727 utan rättningen. Annars blir ljudet tyst på iPhone.
- **1.1:** bygge 3 saknar rättningen, men ljudfilerna kommer bara via självuppdatering, och paketet byter ut `js/sound.js`. Görs ett bygge 4 av 1.1 får det rättningen från master.

## Klart (1.1, Kontrolltornets «Bygg om»)
- **Grundregler:**
  - Notiser, push och betyg fanns redan.
  - Guiden är omgjord enligt 1c. Den pekar på riktiga knappar, resten av skärmen är nedtonad och spelaren går vidare genom att trycka.
- **E1–E3:**
  - Frostfjällen: ny värld med egen kartsida (rykte 400), 12 uppdrag, 2 sagor och 9 föremål.
  - Runskalden, jetier, snögubbar och frostdrakar.
  - Kuriosahyllan, fanor och husdjur.
- **E4:** köpen Frostfjällsexpeditionen ($4.99) och Lyktpaketet ($1.99) är READY_TO_SUBMIT i ASC. De har 15 språk, saknar Kina och har granskningsbild. Inga gamla priser är ändrade.
- **E5:**
  - Dagens uppgifter.
  - Game Center med 16 prestationer och 3 topplistor, skapade i ASC på 15 språk med bilder.
  - Frostlyktefesten (20/12–10/1).
- **E6:**
  - NY-märken och Nytt-rutan.
  - Servernotisen «Ny värld öppen!» (deployad).
  - «Nyheter i versionen» och beskrivningen på 15 språk (`app/appstore*.md`).
- **Översättning:** 169 nya texter på 13 språk, 0 fel.
- **Framhävda köp (APPLE-FEL.md C):** inga finns, och inga ska läggas till eftersom spelet saknar hantering av PurchaseIntent.

## Väntar
1. **Apple** granskar 1.0 (2). Tornet väcker sessionen när läget ändras.
2. **Grafikkortet:** gpu:45 (job-000119, AI-ljudet) står som ⏸ PAUSAD (ingen process) i KO.md (16 dec 09:25). Loggen `bg-ljud.log` slutar 04:28 på plats 5. Ljudet kommer först när jobbet har körts.

## Nästa steg när jag väcks
- **När 1.0 är godkänd, skicka in 1.1:**
  1. `node asc/asc-ny-version.mjs 1.1` (svarar SKAPAD eller FINNS. VANTAR betyder att 1.0 inte är klar).
  2. `node asc/asc-app.mjs version` (texter och Nyheter i versionen på 15 språk).
  3. `node asc/asc-gamecenter.mjs koppla 1.1`.
  4. `node asc/asc-app.mjs bygge` (koppla bygge 3), sedan `koll` och `skicka`. AFTER_APPROVAL, och frostkarta och lyktpaket följer med i samma reviewSubmission.
  5. Skriv i BESLUT.md, committa och pusha med `bash tools/push.sh origin master`. Rapportera inskicks-id:t till appstore-oversikt-4e och kör `klart.mjs --typ slappt`.
  - Svarar ASC 429 (nyckeln delas): vänta och försök igen. Försök inte flera gånger i rad.
- **När 1.0 avvisas:** läs avslaget med `node asc/asc-app.mjs inskick`. Rätta mot `D:\GamesProjects\APPLE-FEL.md` och skicka in 1.0 igen.
- **När 1.1 är ute:**
  - Händelsen: `node asc/asc-event.mjs skapa`, `bilder lyktfest app/store/event/lyktfest` och `skicka lyktfest`. Flytta tiderna i `EVENTS` om 20 dec har passerat; publicering får ske högst 14 dagar före start.
  - Höj `version.json` först då.
  - PPO (bonus 15): skriv `asc/asc-ppo.mjs`. Något verktyg finns inte i något av spelen.
- **När gpu:45 är klart:**
  - Självuppdateringen 1.0.1 byggs från grenen `ljud-1.0.1` (1.0-koden a105727 + ljudrättningen 1f529b0) med bara ljudfilerna (`audio/music/`, `audio/sfx/`). Den byggs inte från master, där 1.1 redan finns. Kör `node tools/ljud-status0-prov.mjs` före `slapp.mjs`. Texten är «Ljudet spelas nu på iPhone».
  - Samma ljud läggs in på master till 1.1. `frostfell` faller tillbaka på `ashpeaks` tills den finns.

## Öppna frågor
Inga. Rekommenderade val togs och står i BESLUT.md.

## Bevis
- **Beslut:** `BESLUT.md`, raderna 2026-12-15 om E1–E6, bygget och TestFlight.
- **Bygglogg:** `bygg-1.1.log`. Första körningen stoppades av 429 i steg 5. Den andra slutade med «KLART: … 1.1 (3) är VALID i TestFlight».
- **Provspel:**
  - `node tools/prov-1.1.mjs --lang sv|en|de` (bilder i `shots/1.1/<språk>/`): «inga fel».
  - `node tools/spelprov.mjs`: guiden klaras med bara tryck.
- **Översättningar:** `node tools/i18n-koll.mjs` ger 0 fel.
- **Händelsens bilder:** `app/store/event/lyktfest/kort.jpg` och `sida.jpg`.
- **Minne:** `project_release_1.1.md`.
- **Byggtrick:** ett bygge från Git Bash kräver `MSYS_NO_PATHCONV=1` före `jobb.mjs kor … cmd.exe /c …`.
