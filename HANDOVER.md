# Överlämning – Bramblegate Guild / Hero Guild Manager (2026-12-18 eftermiddag: 1.2 ute, 1.2.1 släppt)

## Läge nu (eftermiddag 18 dec)
- **App Store:** 1.2 «Hero Guild Manager: Idle RPG» är ute. Köpen festpass, hjalte3 och varpaket är APPROVED.
- **Frostlyktefesten** (In-App Event) är godkänd, publiceras 19 dec, gäller 20 dec–10 jan.
- **Självuppdatering 1.2.1** ligger på Pages (02d4963, tagg v1.2.1, sha256 ad237e67…9216, 0 Sonniss-filer).
- Kvar: kolla på telefonen att miljöljudet (Sonniss-slingorna) hörs även efter självuppdateringen.
- Nästa: Vårfestens In-App Event (tidigast 6 mars 2027) och musiken från gpu:45 när Carl godkänt den.
- Inget jobb, ingen vakt och ingen loop körs.

---
Äldre överlämning (morgon 18 dec) nedan.


## Läge nu
- **App Store:** 1.1 är ute (READY_FOR_SALE).
- **1.2 (bygge 6) ligger hos App Review.** Inskick 73e3fb86-8d32-408f-87e2-6bf95630c19b, WAITING_FOR_REVIEW, AFTER_APPROVAL.
  - Köpen festpass (6848961778), hjalte3 (6848961828) och varpaket (6848962029) ligger i samma inskick.
  - Butiksnamnet blir «Hero Guild Manager: Idle RPG», med undertiteln «Cozy pixel fantasy quests», på alla 15 språk (NAMNVAL).
    Namnet under ikonen blir «Hero Guild», eftersom Apple 2.3.8 vill att det liknar butiksnamnet. Bundle-id och SKU är oförändrade.
  - Bygget är VALID, inskickskoll 0 fel, IN_BETA_TESTING, och Carl står som INSTALLED i TestFlight.
  - Det finns sex skärmbilder per enhet (iPhone 6,9", 6,5" och iPad) på 15 språk, med striden först.
  - Tillägget MiljoPlugin finns i bygget: Sonniss-slingorna ligger i appskalet (`res/miljo`), aldrig i självuppdateringen.
- **In-App Event Frostlyktefesten** (6848923398), inskick bfcc22c5. Den publiceras 19 dec och gäller 20 dec–10 jan.
- **Självuppdatering:** 1.1.4 ligger på Pages (2cb4620, tagg v1.1.4, sha256 ec5794ae…9fc8, 0 Sonniss-filer).
  Den innehåller festpassets gratisdel, Vårfesten och fanrättningen. De nya köpen syns först när App Store har dem (`hasProduct`).
- **Apprapporten** är 40/40 i tornet. p8 Apple Ads hoppades över eftersom det är en ny kostnad.
- Inget jobb, ingen vakt och ingen loop körs i den här sessionen. Byggkön har inget jobb från Bramblegate.

## Väntar
1. **Apple** granskar 1.2 (6) med de tre köpen. Tornet väcker sessionen när läget ändras.
2. **Apple** granskar händelsen Frostlyktefesten (bfcc22c5).
3. **Grafikkortet:** gpu:45 (job-000119, AI-musiken) står som pausad. Starta inte om den själv.

## Nästa steg när jag väcks
- **1.2 godkänd (READY_FOR_DISTRIBUTION):**
  1. Kontrollera med `node asc/asc-iap.mjs lista` att de tre köpen är APPROVED, och att festpasset syns i butiken under
     Frostlyktefesten. Prov: `node tools/prov-1.2.mjs --lang sv`.
  2. Nu får nästa självuppdatering gå ut. Master har det nya namnet i spelets texter (dela, betygsätt, notisens rubrik).
     Kör `node tools/slapp.mjs 1.2.1 "<titel>"`, sedan `bash tools/push.sh origin master v1.2.1`. Kontrollera
     version.json och sha256 på Pages, och att `unzip -l` på paketet saknar Sonniss.
  3. Kolla på TestFlight eller App Store att landsbygden och branden låter som Sonniss-slingorna även efter en självuppdatering.
  4. Skicka klart-notisen (`node D:/GamesProjects/kontrolltorn/app/tools/klart.mjs --app 'Bramblegate Guild' --typ slappt --text '…'`)
     och spara minnet `project_release_1.2.md`.
- **1.2 avvisad:**
  1. Läs avslaget med `node asc/asc-app.mjs inskick` och mejlet.
  2. Rätta mot `D:\GamesProjects\APPLE-FEL.md`.
  3. Kör `node asc/asc-app.mjs skicka`. Det skickar om det avslagna inskicket. Har koden ändrats krävs ett nytt bygge via
     BYGGKO, `bygge`, `koll` och sedan `skicka`.
- **Ingen självuppdatering innan 1.2 är godkänd.** Annars säger spelet «Hero Guild Manager» medan butiken fortfarande
  säger Bramblegate Guild.
- **Vårfesten 20 mars 2027:** gör en In-App Event med `asc/asc-event.mjs`, med samma recept som Frostlyktefesten
  (BESLUT.md 18 dec). Publicering får ske högst 14 dagar före start.
- **gpu:45 klar med musiken:** lägg `audio/music` på master, prova med `node tools/miljo-niva.mjs` och
  `node tools/prov.mjs sv`, och släpp med `slapp.mjs` (efter att 1.2 är godkänd). Ny musik får bara gå ut om Carl har
  godkänt den i biblioteket.

## Verktyg
- **Prov:** `node tools/prov-1.2.mjs --lang sv|pl|en` (festerna 22 dec och 25 mars), `prov-1.1.2`, `prov-1.1.3`, `kop-prov`, `miljo-prov`.
- **Texter:**
  1. `node tools/texter.mjs`
  2. `node tools/i18n-merge.mjs saknas`, sedan `i18n-merge.mjs <id> <json>` för varje språk
  3. `node tools/i18n-koll.mjs`
- **Butiksbilder:** `node tools/storebilder.mjs [språk] [enhet]`, sedan `node asc/asc-app.mjs bilder --om`. Uppladdningen tar
  mer än 10 minuter. Kör den i bakgrunden; den hoppar över bilder som redan är uppe.
- **ASC:** `asc/asc-app.mjs koll|info|version|bygge|skicka|inskick`, `asc-iap.mjs lista|allt`, `asc-testflight.mjs --bundle io.eightbitcat.bramblegate`,
  `asc-gamecenter.mjs lage|koppla <ver>`, `asc-event.mjs lage|skapa|bilder|skicka`.
- **Bygge:** köa med `jobb.mjs ny --ko bygg …`, sedan `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor <jobb> --
  wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/bramblegate-guild/ios-linux/bygg.sh bramblegate <ver>`.
- **Sonniss-regeln:** repot är publikt. Sonniss ligger bara i `ljud-app/` (gitignored) och i `res/miljo` i bygget.
- **Pusha:** `bash tools/push.sh origin <grenar/taggar>`. Den använder 8bitcat-token utan att byta gh-konto.
- **Rör inte** `app/ios/App/CapApp-SPM/Package.swift`. Bygget ändrar den, och den ska inte committas.

## Öppna frågor
Inga. Rekommenderade val togs och står i BESLUT.md (18 dec): visningsnamnet «Hero Guild» för 2.3.8, striden som första
skärmbild, festpasset köpbart mellan festerna (sparas till nästa) och p8 Apple Ads hoppad.

## Bevis
- **BESLUT.md 18 dec:** 1.1.3, 1.2-delarna (p4, p5, p7, s8), 1.1.4, namnbytet och inskicket.
- **Commits:**
  - 0d4f2f9 (1.2-koden), 2cb4620 (1.1.4, tagg v1.1.4), 8c13ea9 (köpen i ASC), 913a1c7 (MiljoPlugin).
  - 1a1e3d1 (texterna), 5d09dc6 (visningsnamnet), e0fa4a0 (skärmbilderna), f0b5efc (inskicket).
- **Loggar:** `bygg-1.2-6.log` (EXIT 0, VALID, inskickskoll 0 fel), `bilder-1.2b.log` (45 set), `storebilder-1.2.log` (45/45, inga fel).
- **Prov 18 dec, alla «inga fel»:** prov-1.2 sv/pl/en, prov-1.1.2, prov-1.1.3, kop-prov och miljo-prov. i18n-koll 0 fel på 13 språk.
