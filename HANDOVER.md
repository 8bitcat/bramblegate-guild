# Överlämning – Bramblegate Guild (2026-12-17: riktiga ljudeffekter 1.0.2, miljöljudet, 1.0 ute, 1.1 bygge 4)

## Läge nu
- **App Store:** 1.0 (bygge 2) är godkänd (d7878c3f, READY_FOR_DISTRIBUTION) med alla fem köp.
- **Självuppdatering:** 1.0.2 «Riktiga ljudeffekter» ligger på Pages (version.json 1.0.2, sha256 189cf4af…e199
  kontrollerad 17 dec). Den är byggd från grenen `ljud-1.0.1` (tagg v1.0.2): 1.0-koden, status 0-rättningen,
  miljöljudet, CC0-reserven för landsbygden och branden och de 30 CC0-effekterna.
- **Ljudeffekterna (17 dec, BESLUT.md):** `audio/sfx/` har 30 inspelade CC0-effekter ur ljudbiblioteket i stället för
  syntljudet. Gör om dem med `python tools/effekter.py` (valen står i tabellen `E`, `--lista`). Prova med
  `node tools/effekt-prov.mjs` och `node tools/miljo-niva.mjs`. AI-effekterna från gpu:45 behövs inte längre.
  Från gpu:45 behövs bara musiken.
  **När 1.1 är ute:** kör `node tools/slapp.mjs 1.1.1 "Riktiga ljudeffekter"` från master, så att 1.1 också får
  effekterna (1.1-binären har VERSION 1.1.0 och tar inte 1.0.2). Gör ingen 1.0.3 efter det.
- **1.1:** bygge 4 från master (miljöljud med alla fyra slingor och status 0-rättningen) är VALID. Det står som
  IN_BETA_TESTING, och Carl står som INSTALLED. **Inskick 82a6897f (17 dec 01:52), AFTER_APPROVAL, WAITING_FOR_REVIEW**,
  med köpen frostkarta och lyktpaket. Version 1.1 = 93223f65.

## Miljöljudet (17 dec, BESLUT.md 17 dec)
- **Slingorna:** `audio/amb/` (CC0: brasa_oppen_spis, tavern_medeltid) och `ljud-app/amb/` (Sonniss: landsbygd_gok,
  brand_stor). `ljud-app/` står i .gitignore. Båda görs om från ljudbiblioteket med `node tools/miljoljud.mjs [--om]`.
- **Sonniss-regeln:** repot är publikt och Pages publicerar master.
  - Sonniss-filerna committas aldrig.
  - `app/build.mjs` tar med dem i App Store-bygget, och `build.mjs --ota` (som `app/paket.mjs` kör) tar bort dem.
  - `paket.mjs` stoppar om de ändå hamnar i paketet.
- **Koden:** `js/sound.js` (`miljo()`, `MILJO`, `MILJO_SYNT`, `setAmb`) och `js/main.js` (`miljoFor`). Knappen Mer → Miljöljud.
- **Nivå:** medan spelet bara har syntljud gäller `MILJO_SYNT`, och miljön ligger 10–12 dB under effekterna.
  När `audio/sfx/tap.m4a` finns byter spelet själv till `MILJO` (0,3). **Kör `node tools/miljo-niva.mjs` när gpu:45 är
  klart** och justera `MILJO` så att skillnaden blir 10–14 dB.
- **Prov:** `node tools/miljo-prov.mjs` (11 kontroller) och `node tools/miljo-niva.mjs`.
- **Sonniss och självuppdateringen (beslut från App Store-läget 17 dec, rekommenderat val, Carl behöver inte välja):**
  capgo byter ut hela webbpaketet. Sonniss-filer som bara ligger i `public/` försvinner därför vid första
  självuppdateringen efter ett bygge.
  - **Klart nu (master):** `js/sound.js` har en reservkedja per lager: först appens egna filer (tillägget `Miljo`),
    sedan `audio/amb/`, sedan CC0. Landsbygden faller tillbaka på **bondgard_djur** och branden på **lagereld**
    (båda CC0, −23 LUFS, i `audio/amb/`, följer med självuppdateringen). En självuppdatering efter 1.1 ger alltså
    CC0-ljud och inte tystnad. Provat i `tools/miljo-prov.mjs`, lägena «webb» och «app».
  - **I nästa App Store-bygge** (bygg inget nytt bara för detta), som Hollowmeres «Inför nästa bygge» (d83ef27):
    1. `ios-linux/forbered.sh`: kopiera `ljud-app/amb/landsbygd_gok.m4a` och `brand_stor.m4a` till `res/miljo/`, och
       lägg `res/miljo` under `resources:` i `ios-linux/mall/xtool.yml`.
    2. `app/build.mjs`: sluta kopiera Sonniss till `www/audio/amb/` (de ska inte ligga dubbelt i `public/`).
    3. Ett eget tillägg `MiljoPlugin` (som `ios-linux/mall/GameCenterPlugin.swift`), jsName `Miljo`, med metoden
       `sokvag()` som svarar `{ sokvag: Bundle.main.resourceURL + "miljo/" }`. Lägg till det i `XtoolPluginer.swift` och
       i packageClassList i forbered.sh. JS-sidan finns redan: `appFil()` i `js/sound.js` laddar
       `Capacitor.convertFileSrc('file://' + sokvag + fil + '.m4a')`.
    4. Prov: `node tools/miljo-prov.mjs`. `unzip -l` på självuppdateringspaketet ska sakna Sonniss. På TestFlight:
       landsbygden och branden ska höras efter en självuppdatering (starta två gånger).
  - **1.0.1** (redan ute) har ingen reserv: landsbygden och branden är tysta där. 1.1 ersätter 1.0, så ingen 1.0.2
    görs bara för det.

## AI-ljudet (gpu:45, fortfarande ⏸ PAUSAD 17 dec)
Starta inte om gpu:45 själv. Kön släpps i tur och ordning. **När jobbet är klart:**
- **1.0:** gör självuppdateringen 1.0.2 «Ljudet spelas nu på iPhone» från grenen `ljud-1.0.1` på samma sätt som 1.0.1:
  1. Lägg `audio/music` och `audio/sfx` på master och committa.
  2. `git switch ljud-1.0.1` och `git checkout master -- audio/music audio/sfx`.
  3. Kör proven (`ljud-status0-prov`, `prov sv`, `miljo-prov`).
  4. Sätt `VERSION = '1.0.2'` och kör `node app/paket.mjs`. Skriv version.json, committa och tagga v1.0.2.
  5. `git switch master` och `git checkout ljud-1.0.1 -- version.json app-paket/bramblegate-1.0.2.zip`. Committa.
  6. `bash tools/push.sh origin master ljud-1.0.1 v1.0.2`, och kontrollera version.json och sha256 på Pages.
  - Hoppa över 1.0.2 om 1.1 redan är ute. Kör då `node tools/slapp.mjs 1.1.1 "…"` från master.
- **Nivån:** mät om miljöljudet med `tools/miljo-niva.mjs`.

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
1. **Apple** granskar 1.1 (4), inskick 82a6897f. Tornet väcker sessionen när läget ändras.
2. **Grafikkortet:** gpu:45 (job-000119, AI-ljudet) står som ⏸ PAUSAD i KO.md (17 dec). Se «AI-ljudet» ovan.

## Nästa steg när jag väcks
- **1.1 avvisas:** läs avslaget med `node asc/asc-app.mjs inskick`. Rätta mot `D:\GamesProjects\APPLE-FEL.md` och skicka in igen
  (`bygge`, `koll`, `skicka`).
- **1.1 är ute:**
  - Händelsen: `node asc/asc-event.mjs skapa`, `bilder lyktfest app/store/event/lyktfest` och `skicka lyktfest`.
    Flytta tiderna i `EVENTS` om 20 dec har passerat. Publicering får ske högst 14 dagar före start.
  - Höj `version.json` först då (`node tools/slapp.mjs 1.1.x "…"` från master). Tänk på att Sonniss-slingorna då
    försvinner hos 1.1-spelarna (se «Känd brist» ovan) och bestäm det först.
  - PPO (bonus 15): skriv `asc/asc-ppo.mjs`. Inget sådant verktyg finns i något av spelen.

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
