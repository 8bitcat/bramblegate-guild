# Överlämning – Bramblegate Guild (2026-12-17 kväll: 1.0.2 riktiga ljudeffekter ute, 1.1 hos Apple)

## Läge nu
- **App Store:** 1.0 (bygge 2) är ute (d7878c3f, READY_FOR_DISTRIBUTION) med alla fem köpen.
- **1.1 (bygge 4)** från master: miljöljud, status 0-rättningen och E1–E6.
  - Inskick 82a6897f (17 dec 01:52), AFTER_APPROVAL, **WAITING_FOR_REVIEW**. Version 1.1 = 93223f65.
  - Köpen frostkarta och lyktpaket följer med inskicket.
  - Bygget är VALID och IN_BETA_TESTING, och Carl står som INSTALLED i TestFlight.
- **Självuppdatering:** **1.0.2 «Riktiga ljudeffekter»** ligger på Pages (version.json 1.0.2, sha256
  189cf4af7cedbfa072a8948bf672cb888d74193b25100b9735dd66f5979be199, kontrollerad 17 dec).
  - Byggd från grenen `ljud-1.0.1` (dc5ceb1, tagg v1.0.2): 1.0-koden, status 0-rättningen, miljöljudet,
    CC0-reserven och de 30 CC0-effekterna.
  - Paketet har 0 Sonniss-filer (`unzip -l`). Ljudfilerna svarar 200 på Pages och Sonniss-slingan 404, som den ska.
- **Ljudeffekterna (Carl 17 dec: «fortfarande blip blopp»):** klart.
  - `audio/sfx/` har 30 inspelade CC0-effekter ur ljudbiblioteket (Kenney, OpenGameArt CC0, magi/trollspö) i stället
    för syntljudet. Det gäller även striden (hit, zap, arrow), modalerna (oppna, stang, fel) och `blip()`, som nu är ett mjukt mummel.
  - Alla effekter är CC0, inga Sonniss. Valet per effekt och skälen står i BESLUT.md (17 dec).
  - Nivån mot miljöljudet är salen 12,0 dB, striden 12,6 dB och branden 11,5 dB (målet var 10–14).
  - AI-effekterna från gpu:45 behövs inte längre. Därifrån behövs bara musiken (`audio/music/`, saknas fortfarande).
- Inget jobb körs i den här sessionen. Ingen vakt, loop eller kö körs heller i bakgrunden.

## Väntar
1. **Apple** granskar 1.1 (4), inskick 82a6897f. Tornet väcker sessionen när läget ändras.
2. **Grafikkortet:** gpu:45 (job-000119, AI-musiken) står som ⏸ PAUSAD i KO.md. Starta inte om den själv. Effekterna
   därifrån behövs inte längre, bara musiken.

## Nästa steg när jag väcks
- **1.1 godkänd (READY_FOR_DISTRIBUTION):**
  1. Kör `node tools/slapp.mjs 1.1.1 "Riktiga ljudeffekter"` från master. 1.1-binären har VERSION 1.1.0 och tar
     därför inte 1.0.2. Gör ingen 1.0.3 efter det.
  2. Kontrollera version.json och sha256 på Pages, och att `unzip -l` på paketet saknar Sonniss.
  3. Skicka `node D:/GamesProjects/kontrolltorn/app/klart.mjs --app 'Bramblegate Guild' --typ ljud --text '1.1.1 ute …'`.
     App Store-läget bad om den notisen.
  4. Händelsen: `node asc/asc-event.mjs skapa`, `bilder lyktfest app/store/event/lyktfest`, `skicka lyktfest`.
     Flytta tiderna i `EVENTS` om 20 dec har passerat. Publicering får ske högst 14 dagar före start.
  5. Känd brist: efter en självuppdatering blir landsbygden och branden CC0-reserven (bondgard_djur och lagereld)
     i stället för Sonniss-slingorna. Det rättas i nästa App Store-bygge, se nedan.
- **1.1 avvisad:**
  1. Läs avslaget med `node asc/asc-app.mjs inskick`.
  2. Rätta mot `D:\GamesProjects\APPLE-FEL.md`.
  3. Skicka in igen (`bygge`, `koll`, `skicka`). Ett nytt bygge från master får effekterna direkt.
- **gpu:45 klar med musiken:** lägg `audio/music` på master och prova med `node tools/miljo-niva.mjs` och
  `node tools/prov.mjs sv`.
  - Är 1.1 ute: släpp med `slapp.mjs 1.1.x`.
  - Är 1.1 inte ute: släpp från `ljud-1.0.1` på samma sätt som 1.0.2 (receptet står i BESLUT.md och i git-loggen
    96a7a77 / dc5ceb1).
- **Nya miljöslingor eller ny musik** får bara gå ut om Carl har godkänt dem i biblioteket (App Store-läget 17 dec).

## Inför nästa App Store-bygge (bygg inget bara för detta)
Gör som Hollowmeres «Inför nästa bygge» (d83ef27):
1. `ios-linux/forbered.sh`: kopiera `ljud-app/amb/landsbygd_gok.m4a` och `brand_stor.m4a` till `res/miljo/`.
   Lägg `res/miljo` under `resources:` i `ios-linux/mall/xtool.yml`.
2. `app/build.mjs`: sluta kopiera Sonniss till `www/audio/amb/`.
3. Gör tillägget `MiljoPlugin` (jsName `Miljo`, metoden `sokvag()` → `Bundle.main.resourceURL + "miljo/"`).
   Lägg till det i `XtoolPluginer.swift` och i packageClassList.
   JS-sidan (`appFil()` i `js/sound.js`) finns redan.
4. Prov: `node tools/miljo-prov.mjs`, och `unzip -l` på självuppdateringspaketet ska sakna Sonniss.
   På TestFlight ska landsbygden höras efter en självuppdatering.

## Verktyg
- **Effekter:**
  - `python tools/effekter.py [namn]` gör om dem från ljudbiblioteket (tabellen `E`, `--lista`). Verktyget vägrar allt som inte är CC0.
  - `node tools/effekt-prov.mjs` kollar att alla 30 laddas, längd och tystnad i början, och att 0 oscillatorer startas, alltså inget syntljud.
- **Miljöljud:**
  - `node tools/miljoljud.mjs [--om]` gör om slingorna.
  - `node tools/miljo-prov.mjs` provar dem.
  - `node tools/miljo-niva.mjs` mäter nivån mot effekterna.
- **Sonniss-regeln:** repot är publikt. Sonniss ligger bara i `ljud-app/` (gitignored), och `build.mjs --ota` och
  `paket.mjs` tar bort och stoppar dem.
- **Pusha:** `bash tools/push.sh origin <grenar/taggar>`. Den använder 8bitcat-token utan att byta gh-konto.
- **Bygge från Git Bash:** `MSYS_NO_PATHCONV=1` före `jobb.mjs kor … cmd.exe /c …`.

## Öppna frågor
Inga. Rekommenderade val togs och står i BESLUT.md.

## Bevis
- **BESLUT.md 17 dec:** effekt för effekt med källa och skäl, nivåerna och släppvägen för 1.0.2.
- **Commits:**
  - master: 13de519 (effekterna), 96a7a77 (version.json 1.0.2), 90c33a0 (överlämningen).
  - `ljud-1.0.1`: dc5ceb1 med tagg v1.0.2.
- **Prov 17 dec på både master och ljud-1.0.1, alla «inga fel»:**
  - effekt-prov: 30/30 och 0 oscillatorer.
  - miljo-prov och ljud-status0-prov: 32/32.
  - prov sv och stridprov.
- **Tidigare:** LJUDFIX-16-DEC.md (status 0), `bygg-1.1.log`, `shots/1.1/<språk>/`, minnet `project_release_1.1.md`.
