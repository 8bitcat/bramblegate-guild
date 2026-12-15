# Överlämning – Bramblegate Guild (2026-12-15 08:35)

## Läge
- 1.0 (2) med stridsvyn är inskickad till App Review: inskick d7878c3f, AFTER_APPROVAL, alla fem köp med, WAITING_FOR_REVIEW.
- Bygge 2 är VALID, IN_BETA_TESTING, och Carl är INSTALLED.
- Inskick ca4f2873 (bygge 1) drogs tillbaka av oss. Statusen DEVELOPER_REJECTED är det tillbakadragandet och inget avslag från Apple.

## Ljudjobbet (gpu:45 = job-000119), körs fristående
- **PID 99468:** `node jobb.mjs kor job-000119 --utan-heavy --vakta D:\GamesProjects\ai-ljud\ut-bg -- bash /d/GamesProjects/ai-ljud/bg_kedja.sh`
- **Förälder:** PID 75152, `cmd.exe /c D:\GamesProjects\ai-ljud\bg_start.cmd job-000119`. Den startades via WMI (WmiPrvSE) och hänger inte på något Claude-skal.
- **Status 08:35:** QUEUED, väntar på sin tur i grafikkortets kö. Stoppvakten i `jobb.mjs kor` vaktar jobbet.
- **Utmapp:** `D:\GamesProjects\ai-ljud\ut-bg` (5 låtar × 2 från ACE-Step, 23 ljud × 3 från Stable Audio).

## När jobbet är klart: 1.0.1 som självuppdatering
1. Välj den bästa varianten av varje låt och ljud. Konvertera till m4a och lägg dem i `audio/music/` och `audio/sfx/` (namnen som `js/sound.js` och `musicFor` i `js/main.js` väntar sig).
2. Guiden enligt grundregel 1c är gjord eller pågår i `js/tips.js`/guidekoden. Se BESLUT.md.
3. Kör spelprov, stridprov och i18n-koll. Publicera självuppdateringen (appupdate.js, version 1.0.1), committa och pusha med `bash tools/push.sh origin master`.
4. Skriv en rad i BESLUT.md och skicka en rapport till appstore-oversikt-4e.

## Bra att veta
- Ett bygge från Git Bash kräver `MSYS_NO_PATHCONV=1` före `jobb.mjs kor … cmd.exe /c …`. Annars blir `/c` en sökväg och jobbet räknas som klart utan att något byggs.
- Butikstexterna nämner inte stridsvyn än. Det läggs till i 1.1.
