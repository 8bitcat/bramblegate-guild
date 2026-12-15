# Överlämning – Bramblegate Guild (2026-12-15, slutlig för fönstret)

Kontrollerat igen på tornets begäran: d7878c3f WAITING_FOR_REVIEW, gpu:45 QUEUED (fristående, PID 99468), repot rent och pushat. Inga bakgrundsskal körs i sessionen.

## Läge nu
- **App Review:** 1.0 (bygge 2) är inskickad som d7878c3f, AFTER_APPROVAL, med alla fem köp. Status WAITING_FOR_REVIEW sedan 08:21.
  - Inskick ca4f2873 (bygge 1) drogs tillbaka av oss. Dess DEVELOPER_REJECTED är det tillbakadragandet och inget avslag från Apple.
- **TestFlight:** bygge 2 är VALID och IN_BETA_TESTING, och Carl är INSTALLED.
- **Repot:** master är pushad till github 8bitcat/bramblegate-guild. Inget är ocommittat.

## Klart
- Hela spelet med guide, fem köp, vänner/lån, notiser, 15 språk, butikssidor och skärmbilder på alla språk.
- Stridsvyn (`js/strid.js`), som Carl bad om: ögat på varje grupp, «!» när monstren syns, strid i realtid med en mätare per hjälte, monster efter område, reträtt vid misslyckat uppdrag och heja genom att trycka på en hjälte.
- Granskningsanteckningen punkt 3 beskriver nu stridsvyn.

## Väntar
1. **Apple** granskar 1.0 (2). Vid godkännande släpps den automatiskt (AFTER_APPROVAL) och inget behöver göras.
2. **Grafikkortet:** gpu:45 = job-000119, AI-ljudet (5 låtar från ACE-Step och 23 ljud från Stable Audio).
   - Körs fristående: `jobb.mjs kor` har PID 99468, och föräldern `bg_start.cmd` har PID 75152, startad via WMI.
   - Status QUEUED. Stoppvakten i `jobb.mjs kor` vaktar jobbet.
   - Utmapp: `D:\GamesProjects\ai-ljud\ut-bg`.

## Nästa steg när jag väcks
- **När Apple avvisar:** läs avslaget med `node asc/asc-app.mjs inskick` och svaret i Resolution Center. Rätta felet mot `D:\GamesProjects\APPLE-FEL.md` och skicka in igen med `bygge`, `koll` och `skicka`.
- **När gpu:45 är klart, gör självuppdatering 1.0.1:**
  1. Välj den bästa varianten av varje låt och ljud. Konvertera till m4a och lägg dem i `audio/music/` och `audio/sfx/` (namnen som `js/sound.js` och `musicFor` i `js/main.js` väntar sig).
  2. Bygg om guiden enligt grundregel 1c: spelaren kommer vidare genom att trycka på den utpekade knappen eller fliken, inte med «Nästa». Resten av skärmen är nedtonad och målet lyser. Bara steg som enbart förklarar får «Nästa».
  3. Kör `node tools/spelprov.mjs`, `node tools/stridprov.mjs` och `node tools/i18n-koll.mjs` (0 fel), publicera självuppdateringen (appupdate.js), committa och pusha med `bash tools/push.sh origin master`.
  4. Skriv en rad i BESLUT.md och rapportera till appstore-oversikt-4e.
- **1.1 (ingen brådska):** nämn stridsvyn i butikstexterna på alla 15 språk och ta gärna en skärmbild av striden.

## Öppna frågor
Inga. Alla val togs med rekommenderat val och står i BESLUT.md.

## Bevis
- **Beslut:** `BESLUT.md`.
- **Byggloggar:** `bygg-1.0.log` och `bygg-1.0-2.log` («KLART: … 1.0 (2) är VALID i TestFlight»).
- **Skärmbilder:**
  - stridsvyn: `shots/strid/`, `shots/strid-sv/`, `shots/strid-de/`, `shots/strid-fi/`
  - spelprovet: `shots/spel/`
  - butiken: `app/store/skarmbilder/<språk>/`
- **Minne:** `C:\Users\palss\.claude\projects\d--GamesProjects-bramblegate-guild\memory\project_release_1.0.md`.
- **Byggtrick:** ett bygge från Git Bash kräver `MSYS_NO_PATHCONV=1` före `jobb.mjs kor … cmd.exe /c …`.
