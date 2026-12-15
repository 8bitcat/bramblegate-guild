# Överlämning – Bramblegate Guild (2026-12-15, 1.1 Frostfjällen)

## Läge nu
- **App Review:** 1.0 (bygge 2) är inskickad som d7878c3f, AFTER_APPROVAL, med alla fem köp. Den dras inte tillbaka.
- **1.1 (Frostfjällen):** all kod, alla texter på 15 språk, Game Center och servern är klara, committade och pushade.
  - Bygget står i byggkön som bygg:101 (`bygg-1.1.log`). När det är VALID: `node asc/asc-testflight.mjs --bundle io.eightbitcat.bramblegate`.
  - Nya köp i ASC: `frostkarta` ($4.99) och `lyktpaket` ($1.99), båda READY_TO_SUBMIT med 15 språk, 174 länder (inte Kina) och granskningsbild.
  - Game Center: 16 prestationer och 3 topplistor på 15 språk med bilder. `koppla` görs när version 1.1 finns.
  - Servern: notisen «Ny värld öppen!» (går först när App Store visar 1.1) och `GET /handelse`. Deployad, 96 OK.
- **Apple tillåter ingen ny version medan 1.0 granskas.** Därför skapas version 1.1 först när 1.0 är godkänd.
  - Kör `node asc/asc-ny-version.mjs 1.1`. Den svarar VANTAR tills 1.0 är godkänd.
  - En timvakt (cron, bara i sessionen) gör TestFlight och inskicket.
  - Inskicket ska ha AFTER_APPROVAL och de två köpen i samma reviewSubmission (`asc-app.mjs skicka` tar med dem).
  - Kontrollera TestFlight-inbjudan: Carl ska stå som ACCEPTED eller INSTALLED.
- **Framhävda köp (APPLE-FEL.md avsnitt C):** inga finns, och inga ska läggas till. Spelet har ingen hantering av PurchaseIntent.
- **gpu:45 (AI-ljudet) körs fristående** som job-000119 och är QUEUED. Det startades av sessionen bramblegate-guild-94 och hänger inte på den här sessionen.

## Nästa steg
1. **När 1.0 är godkänd:**
   - Skapa 1.1: POST appStoreVersions med versionString 1.1 och AFTER_APPROVAL (se `hollowmere-motel-night-desk/app/tools/asc-ny-version.mjs`, byt app-id till 6847475240).
   - Kör `node asc/asc-app.mjs version`, som skriver texterna och «Nyheter i versionen» på 15 språk.
   - Kör `node asc/asc-gamecenter.mjs koppla 1.1`.
   - Kör `node asc/asc-app.mjs bygge`, `koll` och `skicka`. De två nya köpen ska med i samma reviewSubmission som inAppPurchaseVersion.
2. **När 1.1 är ute:**
   - Händelsen: `node asc/asc-event.mjs skapa`, `bilder lyktfest app/store/event/lyktfest`, `skicka lyktfest`. Publicera högst 14 dagar före start, och flytta tiderna i `EVENTS` om 20 dec redan har passerat.
   - Höj `version.json` först då.
   - PPO (testa produktsidan, bonus 15): skärmbilder med Frostfjällen mot dagens. Något verktyg finns inte än; skriv `asc/asc-ppo.mjs` (appStoreVersionExperimentsV2).
3. **AI-ljudet (gpu:45):** självuppdateringen 1.0.1 ska byggas från 1.0-koden (commit `a105727`, en egen gren), inte från master. Master är 1.1, med nytt innehåll och VERSION 1.1.0.
   - Lägg bara till ljudfilerna (`audio/music/`, `audio/sfx/`).
   - Samma ljud går in i 1.1 via master. Frostfjällen spelar spåret `frostfell` och faller tillbaka på `ashpeaks` tills det finns (js/sound.js MUSIC_ALT).

## Bevis
- **Beslut:** `BESLUT.md`, raderna 2026-12-15 om E1–E6.
- **Provspel:**
  - `node tools/prov-1.1.mjs --lang sv|en|de` (bilder i `shots/1.1/<språk>/`): «inga fel».
  - `node tools/spelprov.mjs`: guiden klaras med bara tryck.
- **Översättningar:** `node tools/i18n-koll.mjs` ger 0 fel på 13 språk och 555 texter.
- **Händelsens bilder:** `app/store/event/lyktfest/kort.jpg` (1920×1080) och `sida.jpg` (1080×1920), tagna med `node tools/event-bilder.mjs`.
- **Byggtrick:** ett bygge från Git Bash kräver `MSYS_NO_PATHCONV=1` före `jobb.mjs kor … cmd.exe /c …`.
