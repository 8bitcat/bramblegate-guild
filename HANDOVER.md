# Överlämning – Bramblegate Guild (2026-12-15, slutlig: 1.1 Frostfjällen i TestFlight)

## Läge nu
- **App Review:** 1.0 (bygge 2) har inskick d7878c3f, AFTER_APPROVAL, med alla fem köp. Den väntar på Apple och dras inte tillbaka.
- **TestFlight:** 1.1 (bygge 3) är VALID och IN_BETA_TESTING, och Carl står som INSTALLED (17:15).
- **Repot:** master är pushad. Inget pågår i sessionen: timvakten är stoppad och inga bakgrundsskal körs.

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
2. **Grafikkortet:** gpu:45 (job-000119, AI-ljudet) körs fristående och står som QUEUED. Det startades av sessionen bramblegate-guild-94 och hänger inte på det här fönstret.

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
  - Självuppdateringen 1.0.1 byggs från 1.0-koden (`a105727`, egen gren) med bara ljudfilerna (`audio/music/`, `audio/sfx/`). Den byggs inte från master, där 1.1 redan finns.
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
