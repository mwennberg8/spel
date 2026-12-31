# Frågekampen på tv:n

Telefonen är fjärrkontroll, tv:n visar en egen storbildsvy. Svaret syns bara på telefonen tills frågan är avgjord.

- `index.html` – tv-vyn. Ritar det läge telefonen skickar (`visaLage(json)`). Ligger på webben, så ändringar syns på tv:n utan att appen installeras om.
- `ljud.js` – ljudeffekterna, uträknade med Web Audio. Används av både spelet och tv-vyn. Med tv på hörs ljuden bara därifrån.
- `knapp.html` – spelarnas knapp i Snabbast på knappen. Tv-appen lämnar ut den på hemnätet. Innehåller NoSleep.js 0.12.0 (MIT, Rich Tibbett), vars film håller skärmen tänd (`hallVaken()`).
- `../knapp.html` och `../nat.js` – samma knapp när ingen tv är med, se HANDOFF.md.
- `figur.js` – spelarnas figurer som svg. Används av spelet och tv-vyn.
- `bild.js` och `bild/` – bildfrågorna: hur suddig bilden är, vad den är värd, listan (`bilder.js`, med `BILDKAT` som säger vilka bilder som hör till vilken kategori) och 296 bilder, de flesta från Open Images (CC BY 2.0) och flaggor från flag-icons (MIT). Fotografens namn visas med svaret och måste följa med.
- `bild/platser.js` och `bild/pl-*.webp` – kartorna (Natural Earth, fria) och fotona på kända platser. Källan visas med svaret.
- `bild/spelare.js` och `bild/sp-*.webp` – fotona till "Vem är fotbollsspelaren på bilden?", från Wikimedia Commons. Fotograf och licens visas med svaret och måste följa med.
- `klipp.js` och `klipplista.js` – ljudfrågorna: klipp på 30 sekunder som strömmas från Deezer. Telefonen hämtar adressen, tv:n spelar.
- `qr.js` – qrcode-generator 2.0.4 (MIT, Kazuhiko Arase), oförändrad.
- `app/` – Google TV-appen `se.markus.fragekampen.tv` (Java, ingen Gradle). Visar tv-vyn i helskärm och kör en liten server på port 8765. Bygg med `app/bygg.sh`, resultatet blir `/tv.apk`.
- `bild/loggor.js` och `bild/lo-*.webp` – loggorna, ur Simple Icons och SVG Logos (CC0). Varumärkena tillhör företagen.
- `karta.js` och `karta-data.js` – världskartan till Kartnålen, används av spelet, tv:n och telefonerna. Datan är Natural Earth och byggs av `verktyg/karta.js`.
- `test/` – `karta.js` (Kartnålen), `loggor.js` (loggorna), `vaken.js` (skärmen hålls tänd på spelarnas telefoner), `e2e.js` (hela kedjan med tv-appens riktiga server), `ryms.js` (långa texter på tv:n), `utan-tv.js` (spelet utan tv), `ljud.js` (ljudnivå och längd), `narmast.js` och `vilketar.js` (alla gissar på sin telefon), `roligt.js` (figurer, drama, överraskningar, bildfrågor), `spelare.js` (fler eller färre spelare på startsidan), `fotboll.js` (spelarfotona), `klipp.js` (ljudfrågorna med en låtsas-Deezer), `klippkoll.js` (letar upp och kontrollerar klippen hos Deezer), `knapp.js` (Snabbast på knappen med tre telefoner), `minknapp.js` (den som styr har sin knapp i spelet), `fragor.js` (frågebanken: påfyllningen, dubblettgrupperna och att allt får plats). `bilder.js` (bilder per kategori, kartor, platser, minuspoäng och påfyllningsnotisen), `narmast.js` (Närmast vinner med tre telefoner), `padda.js` (Snabbast på knappen utan tv, med den riktiga servern i `farg/server`), `alder.js` (barnfrågor efter ålder). `hjalp.js` är gemensam för de sex sista.

`VERSION` i `tv/index.html` ska vara samma som `APP_VERSION` i spelet. Skiljer de sig laddar tv:n om sidan, så att den alltid får den nya vyn.

## Så pratar de med varandra

Telefonen gör `POST http://<tv-ip>:8765/lage?k=<kod>` med hela läget vid varje ändring och var femte sekund. Det går direkt på hemnätet, utan Homey och utan någon tjänst på nätet. 

Tv:ns fjärrkontroll går åt andra hållet (tv-appen 1.1.0): tv-vyn lägger valet i serverns kö (`TvApp.skicka`), och telefonen hämtar det med `GET /fjarr?k=<kod>&efter=<n>`, som svarar när någon trycker eller efter 20 sekunder. Telefonen utför trycket (`tvTryck`), så allt om reglerna ligger kvar på ett ställe. Varje tryck bär lägets nyckel och kastas om spelet har hunnit vidare.

## Snabbast på knappen (tv-appen 1.2.0)

Tv:n visar en QR-kod till `http://<tv-ip>:8765/?k=<knappkod>`. Knappkoden är en annan än spelets kod och kan bara trycka på knappen. Sidan är vanlig http på hemnätet, så den fungerar i alla webbläsare, även Safari på iPhone.

- `GET /knapp?k=&s=<spelare>&efter=<n>` svarar när läget ändras, senast efter 10 sekunder: `{n, lage:{spelare, oppen, nyckel, fran, forst, ko, sparr, egen, svar, slut, valjer, fraga}}`. `fraga` är texten, kategorin, poängen och adressen till en karta eller ett foto, `valjer` den som ska välja ruta. `svar` finns bara med medan den som svarar har svaret framme på sin telefon, och bara den telefonen visar det.
- `POST /knapp?k=&s=&nyckel=` trycker. Servern godtar ett tryck per spelare och läge, och den som når servern först hamnar först i kön till telefonen (`act:'knapp'`), som bestämmer. Under Närmast vinner är `fraga.narm` `{typ, fran, till, enhet, svarat, las}` (`typ` är `'ar'` i Vilket år, annars `'narm'`) och trycken är siffror, se HANDOFF.md. När någon väljer ruta är `valj` satt och trycken är siffror, se HANDOFF.md. Vad trycket betyder annars beror på läget, se `knappTryck()` i spelets index.html: först, i kön, visa svaret, eller rätt (plats 1) och fel (plats 0).
- Tv-vyn lämnar läget till servern (`TvApp.knappar`), hämtar senaste `knapp.html` från webben (`TvApp.knappsida`) och bockar av de som är kopplade (`TvApp.kopplade`).
- Den som styr spelet har sin knapp i spelet (2.15.0). Den lyssnar och trycker på samma `/knapp`, så att servern avgör vem som var först. Koden får spelet av tv-vyn (`villKnapp` i läget, svaret `act:'knappkod'` i `/fjarr`). Tryck åt någon som saknar telefon går samma väg.
- `/fjarr` svarar med `"knapp":true`, så spelet vet om tv-appen är ny nog.

- Från en https-sida kräver det **Chrome 142+** (Local Network Access). Chrome frågar en gång om lov. Safari på iPhone kan inte.
- QR-koden på tv:n är `https://mwennberg8.github.io/spel/?tv=192.168.50.61-K7PD`. Koden slumpas när appen installeras.
- Servern godtar bara anrop från `https://mwennberg8.github.io` med rätt kod.
- `tvLageData()` i spelets `index.html` bygger läget. Lägg aldrig svaret där innan det får synas; `e2e.js` kontrollerar det.

## Ny version av tv-appen

Behövs bara när något i `app/` ändras. Höj `versionCode` och `versionName` i `AndroidManifest.xml` och bygg med samma nyckel som förut. Nyckeln ligger inte i repot utan i projektets filer (`fragekampen-tv/`). Med en annan nyckel måste den gamla appen avinstalleras först.
