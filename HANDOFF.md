# Handoff: Frågekampen (läge 2026-12-25)

Frågespel för 2–8 spelare runt bordet (familj/vänner, 34–65 år + barn 3–6 år). En spelare frågar, nästa runt bordet svarar. Körs som installerbar PWA från GitHub Pages; allt som ska sparas lagras i Homey via en egen Homey-app.

## Var saker finns
- **Live:** https://mwennberg8.github.io/spel/ (repo `mwennberg8/spel`, branch `main`, GitHub Pages).
- **Aktuell version:** 2.38.1 (den som inte hinner svara får minuspoäng; sedan 2.38.0 allt ryms utan rullning på deltagarnas telefoner, turen går vidare när svarstiden är ute, den som står på tur väljer ruta på sin telefon, kartfrågan är 15 sekunder, bilder, klipp och kartor som har varit delas mellan enheterna; sedan 2.37.0 spelplanen ryms utan rullning på en padda i liggande läge; sedan 2.36.1 kartan ryms bättre på telefonen som styr, ingen rad om tänd skärm; sedan 2.36.0 Kartnålen: alla sätter en nål på en världskarta; sedan 2.35.0 skärm vid ny omgång, tre suddiga bilder per omgång, kategorin Engelska, loggor som bilder, spelarnas telefoner hålls tända och större rätt svar på tv:n i Närmast vinner; sedan 2.34.0 roligare Närmast vinner och påfyllda kategorier; sedan 2.33.1 fyra suddiga bilder per omgång, ett ljudklipp som hörs sägs aldrig vara trasigt; sedan 2.33.0 barnsliga frågor borta från 100 och 200, kategorin syns på alla öppna frågor; sedan 2.32.0 välj kategorier till varje omgång, en flik per omgång; sedan 2.31.0 lägg till och ta bort spelare mitt i ett spel, `bytSpelare()`; sedan 2.30.2 QR-koden i mitten på telefon; sedan 2.30.1 hela raden markeras när man skriver ett namn, omgångar överst i Så spelar vi; sedan 2.30.0 startvyn uppdelad i spelare och spelsätt, ordningen ändras i ett eget läge (`ORDNA`), startknappen ligger kvar längst ner; sedan 2.29.0 tv, Homey och inställningar som ikoner uppe till höger, `ikonerHTML()`, och Frågebanken under Inställningar; sedan 2.28.1 kategoriknappen och QR-knappen bredvid varandra under spelplanen; sedan 2.28.0 välj kategorier tillsammans på tv:n; sedan 2.27.1 en öppen väljare, till exempel åldern, stängs inte av svar i bakgrunden; sedan 2.27.0 påfyllda frågor i 27 kategorier och den nya kategorin Böcker; sedan 2.26.0 rätt/fel-vyn ryms utan att rulla och hoppar inte; sedan 2.25.0 frågevarianten Vilket år med tidslinje, knappen längst ner på spelarnas telefoner; sedan 2.24.0 frågevarianten Närmast vinner; sedan 2.23.0 minuspoäng och synlig kö i Snabbast på knappen, bildfrågor som hör till kategorin, kartor och kända platser, frågan och turen på spelarnas telefoner, två tryck för Visa svaret, notis när bilder och ljud tar slut; sedan 2.22.2 tv:n fungerar även när man lägger till spelare på startsidan; sedan 2.22.1 tydligare fel när tv:n inte svarar; sedan 2.22.0 den som trycker först visar svaret och dömer på sin egen telefon, fel ger turen till näst snabbast; sedan 2.21.0 kategorin Fotboll med spelarfoton; sedan 2.20.0 ljudfrågor i båda spelvarianterna; sedan 2.19.1 reglerna på startsidan ligger bakom knappen Visa regler; sedan 2.19.0 barnens ålder väljs per barn, 3–12 år; sedan 2.18.0 Snabbast på knappen med en padda som huvudenhet utan tv, och bildfrågor bara i den varianten; sedan 2.17.1 samma ämne får ha många frågor, men samma faktum bara en; sedan 2.17.0 `fragor.js` med 462 nya vuxenfrågor, 78 barnfrågor och grupper för samma fråga i olika formuleringar; sedan 2.16.0 ingen stöld när något barn är med, svaret visas med ett tryck; sedan 2.15.0 den som styr har en egen knapp i Snabbast på knappen, via tv:n som alla andra; sedan 2.14.0 spelvarianten Snabbast på knappen, egna figurer, drama om poängen, överraskningsrutor och bildfrågor; sedan 2.13.0 tv:ns fjärrkontroll, jokern ger halva svaret, ingen final, vem som frågar syns inte med tv; svaret kräver två tryck sedan 2.12.0; ljudeffekter sedan 2.11.0; tv-stöd sedan 2.10.0, se `tv/README.md`). Versionen syns i foten (`APP_VERSION` i index.html).
- **Källkod:** `index.html` i repot är nu enda källan. Den tidigare uppdelningen (`src/head.html`, `src/app.js`, `bank.js`, `bygg.sh`) och den gamla testsviten (163 tester) fanns bara i en container som har försvunnit. Redigera index.html direkt.
- **Övriga filer i repot:** `fragekampen.webmanifest` (`"id": "/spel/"`, scope/start_url `./`), `sw.js` (fast cache `fragekampen-2.38.1`, network-first, rör bara egna filer), ikoner (192/512/maskable/apple-touch). `manifest.webmanifest` är en gammal rest.
- **Homey-appen `com.mawe.fragekampen` v1.1.0:** källkoden finns inte i GitHub. Markus har `fragekampen-homey-app-1.1.0.zip`. Ladda upp zippen om appen ska ändras. Installeras med `homey app install`, valideras med `homey app validate --level publish`.
- **Artifact-variant** (utan manifest/SW, för förhandsvisning): claude.ai/artifact/7ySHDNdKyAi5oJ6FdVgsNt. Den byggs från index.html genom att ta bort `<!doctype>`/`<html>`/`<head>` och meta/link-raderna.

## Leveransregler (Markus)
- Svara kort och på svenska. Var ärlig om egna fel.
- Ändras bara index.html: leverera bara index.html. Zip-filer får versionsnummer i filnamnet (t.ex. `fragekampen-homey-app-1.2.0.zip`).
- Höj `APP_VERSION` vid varje ändring.
- Testa före leverans med jsdom, kör med både `TZ=Europe/Stockholm` och `TZ=UTC`, och kontrollera skärmbilder i Playwright på telefonbredd (cirka 360–390 px, ingen horisontell scroll).
- Pusha till GitHub när Markus ber om det. Det kräver skrivbehörighet till `mwennberg8/spel` i sessionen.

## Arkitektur i korthet
- **Ett HTML-dokument** med CSS-tokens på `:root` (felt, brass, card, coral m.m.), en frågebank och appkod i ett och samma `<script>`. All UI ritas om via `render()`. Händelser går via `data-act` i en central switch. `commit()` sparar spelläget lokalt och köar det till Homey.
- **Spelläge `S`** (localStorage `fragekampen-v3`): names, barn[], scores, rf, turn, round, used, dbl, open, bets, fres, jokerAnv, barnAnv, finalBarn, game{rounds,final,recycled}, screen.
- **Data `D`** (`fk-data`): spelade, slangda, egna, resultat, spelare.
- **Övriga localStorage-nycklar:** `fk-angra` (ångra-stack), `fk-utkorg` (kö till Homey: 5xx och nätverksfel försöks igen, 4xx kastas), `fk-regler` (`{stold, joker, figurer, drama, over, bild, klipp, minus, narmast}`, figurerna är av från början sedan 2.15.0), `fk-variant` (`tur|snabb`), `fk-jag` (`{i, n}`, vem den här telefonen är), `fk-figurer` (figur per namn), `fk-bilder` (spelade bilder), `fk-klipp` (spelade ljudklipp), `fk-media` (allt med bild eller ljud som någon gång har visats, delas via Homey sedan 2.38.0), `fk-mediadolj` (dolda påfyllningsnotiser), `fk-barnnamn`, `fk-gemini` (reservnyckel), `fk-jul` (`auto|pa|av`), `fk-ljud` (`true|false`), `fk-tv` (`{ip, port, kod, pa, sist}`).
- **Fråge-id:** FNV-1a-hash av normaliserad text. Prefix: `b-` inbyggd, `e-` egen, `f-` final, `k-` inbyggd barnfråga. Samma `norm`/`hash` finns i Homey-appens `store.js`.
- **Frågebank:**
  - `BANK`: 26 kategorier × 10 frågor, `[nivå, fråga, svar, fakta]`. **De första 18 kategorierna måste ligga kvar i samma ordning**, eftersom de gamla LEG-id:na bygger på index.
  - `FINALS`: 9 gamla finalfrågor, används inte längre men ger id:n.
  - `BARN`: 157 frågor, `[fråga, svar, kategori, åldersgrupp]`. Grupperna (`ALDRAR`): 1 = 3–4 år, 2 = 5–6, 3 = 7–8, 4 = 9–10, 5 = 11–12. Gruppen blir frågans `niva`.
  - `fragor.js` (2.17.0, laddas före index.html:s egen kod): `NYA` (467 frågor i 38 kategorier, varav 5 nya och 7 som förut bara fanns som egna), `NYA_BARN` (296), `LIKA` och `BORT`. **Nya frågor läggs här**, inte i `BANK`. Ändra aldrig texten på en fråga som är ute, då får den nytt id.
  - **Samma fråga i olika formuleringar:** `LIKA` är grupper av id. `utanLika()` låter bara den första i gruppen vara med, `arSpelad()` räknar den som spelad om någon i gruppen är spelad, och slängs en är hela gruppen borta. `BORT` är frågor med fel svar. Inget ändras i Homey, så allt går att backa genom att ta bort raden. Använd `arSpelad(id)`, inte `D.spelade.has(id)`.
  - **För lätta frågor (2.33.0, Markus 2026-12-27):** nivå 1 och 2 ska vara lätt för vuxna, aldrig en barnfråga ("Vilket djur säger mu?"). `FORLATTA` håller sådana id borta från spelplanen, `NYNIVA` ger en fråga en annan nivå. Båda gäller även Markus egna frågor och ändrar inget i Homey.
  - `sammaSak(a, b)` stoppar nya Gemini-frågor som frågar om samma faktum som en befintlig, även åt andra hållet, och prompten får alla redan använda svar i kategorin. **Markus regel (2026-12-25):** flera frågor om samma ämne är bra (Minecraft och monster, Minecraft och filmen), men inte "vilket företag gjorde Minecraft" och "vilket spel gjorde Mojang".
- **Spelplanen** har 6 kategorier per omgång och 1–4 omgångar (val på startsidan). Ospelade frågor väljs först. Banken börjar om när den tar slut, men spelade final- och barnfrågor sparas.
- **Homey:**
  - API-rutter: GET `/data`, PUT `/spelare`, POST `/spelade`, PUT `/spel`, POST `/resultat`, POST `/resultat-bort`, POST `/fragor`, POST `/slang`, POST `/nollstall` (tar `behall`).
  - Anrop: Personal Access Token mot LAN `https://<ip-med-bindestreck>.homey.homeylocal.com` eller molnet `https://<homeyId>.connect.athom.com`, plus `/api/app/com.mawe.fragekampen/...`.
  - Inloggningsuppgifterna lånas från dashboardens `homeycred_v1` (samma origin).
  - Homey sparar bara id för spelade och slängda frågor, egna frågor i sin helhet (kat högst 40 tecken, fakta högst 400), spelare, resultat och pågående spel. **Inte** de inbyggda frågetexterna.
- **Gemini-generator** i Frågebanken:
  - Nyckel från Logic-variabeln `gemini_api_key` (och `_2`) i Homey, med en egen nyckel som reserv.
  - Modellkedja: `gemini-flash-latest` → `gemini-flash-lite-latest` → `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite`.
  - Valet "Frågor för": Vuxna och barn (förval, ger hälften så många barnfrågor i samma kategori), Bara vuxna, Bara barn (med Blandat går de till kategorierna med minst barnfrågor).
  - Egna barnfrågor sparas med `kat` = `"Barn · <Kategori>"`, eller `"Barnfrågor"` om de inte hör till någon kategori. Därför behövdes ingen ny Homey-app. `niva` är åldersgruppen (2.19.0). Egna barnfrågor från före 2.19.0 har `niva` 1; de som passar 5–6 år står i `EGNA_5_6` i `fragor.js`.

## Funktioner som finns (2.9.0)
Frågare och svarare roterar. Ångra finns både i knappraden och i frågekortet. "Redan fått – ny fråga". Byta kategori mitt i spelet. Ta bort kategori (tar även med kategorins barnfrågor). Dubbel. Stöld (halva poängen, minst 3 spelare) och Joker (byt fråga eller få hälften av bokstäverna i svaret, `ledtrad()`), båda med av/på i Inställningar. Ingen final sedan 2.13.0: flest poäng efter sista omgången vinner (`avsluta()`), med grattisskärm. Fakta och "Googla svaret" vid varje svar. Statistik. Antal spelare och deras ordning. Inställningar bakom kugghjulet (justera poäng, statistik, regler, jultema, Homey, Gemini-nyckel). Installationsknapp för PWA.

**Barnläge:** ålder väljs per spelare (Vuxen, 3–12 år). `S.barn[i]` är åldern, 0 = vuxen, och `true` från äldre spel räknas som 5. `fk-barnalder` minns åldern per namn. När ett barn svarar kommer en fråga ur barnets åldersgrupp, helst i rutans kategori. Har alla i kategorin spelats tas en från ett tidigare spel, sedan en annan kategori och sist närmaste åldersgrupp, hellre lättare. Barnfrågor kan inte stjälas, barn stjäl inte vuxnas frågor.

**Roligare (2.14.0):** `S.spec` lottar specialrutor per omgång: tre överraskningar (sno, byt, sist) i olika kategorier och tre suddiga bildfrågor (`BILDRUTOR`, Markus 2026-12-30, var fyra), aldrig på en dubbelruta. `S.fig` är spelarnas figurer, `S.rad` hur många rätt i rad. Allt går att stänga av i Inställningar (`regler()`).

**Ljudfrågor (2.20.0, Markus 2026-12-25):** ett klipp spelas och man gissar artisten, låten, filmen eller serien. I båda varianterna, två rutor i varje kategori som `klippGrupper()` känner igen (musik, musik idag, melodifestivalen, film & tv, streaming & serier). `S.klipprutor` är lottningen, `S.open.klipp` den öppna frågan.
- Klippen är Deezers 30-sekundersklipp. Deezers villkor (developers.deezer.com/termsofuse) tillåter personliga appar utan inkomst, för privat bruk i familjen. Lägg aldrig musikfiler i repot. Spotify förbjuder frågespel och Apple tillåter bara klipp som marknadsför butiken.
- `tv/klipplista.js` har Deezers id, `tv/klipp.js` hämtar adressen när den behövs (de går ut) och spelar. Deezer svarar bara med JSONP, och det skriptet körs i en låst iframe så att det inte kommer åt Homey-inloggningen. Byt inte det mot ett vanligt skript i sidan.
- Ljudet kommer från tv:n när den är kopplad, annars från enheten som styr. Det följer klockan: tyst vid paus, när någon tryckt och när tiden är slut.
- Går klippet sönder medan rutan är öppen (oftast för att adressen har gått ut) säger tv:n `klippfel`, telefonen hämtar en ny adress (`klippFel()`, två försök) och tv:n svarar `klippok` när det hörs. Först när försöken är slut visas felet.
- Är klippet inte klart (inget nät, Deezer nere, ljudet av) blir rutan en vanlig fråga.
- `node tv/test/klippkoll.js` kontrollerar att klippen finns kvar hos Deezer, och letar upp id till nya rader.

**Fotboll (2.21.0, Markus 2026-12-25):** egen kategori i `fragor.js`, med frågor för alla åldersgrupper och historiska frågor för vuxna. VM 2026, mästare och klubbar är kontrollerade mot Wikipedia i december 2026. Klubbfrågorna har säsongen i texten: skriv nya när spelarna byter klubb, och lägg de gamla i `BORT`.
- "Vem är fotbollsspelaren på bilden?" har ett skarpt foto från början, vanliga poäng och finns i båda spelvarianterna. Listan är `tv/bild/spelare.js`, bilderna `tv/bild/sp-<nyckel>.webp`, från Wikimedia Commons med CC-licens. Fotografen och licensen visas med svaret och måste göra det.
- `FRAGEFOTO` (id -> foto) och `fotoI(o)` kopplar fotot till frågan. Vuxna och barn delar id, så ett spelat foto kommer inte igen.

**Bilder per kategori, kartor och platser (2.23.0, Markus 2026-12-25):** en bildfråga ska höra till rutans kategori.
- Suddiga bilder: `tv/bild/bilder.js` har listan `BILDER` och `BILDKAT` (kategori -> filer). En kategori som inte står där får inga bildfrågor. Flaggorna `fl-*.webp` kommer från flag-icons (MIT).
- Kartor och kända platser: `PLATSER` i `tv/bild/platser.js`, filerna `pl-<nyckel>.webp` (kartor `pl-k-<nyckel>.webp`, ritade ur Natural Earth). Skarpa från början och vanliga frågor i Världen, Sverige runt och Resor & semester, i båda varianterna, via `FRAGEFOTO` som fotbollsspelarna. Ändra aldrig en nyckel som är ute, den ger frågans id.
- Påfyllning: bilder och ljud ligger i filerna och fylls inte på av Gemini. När högst en fjärdedel av en sort är ny visar startsidan "Dags att fylla på" med en text att kopiera (`mediaSorter()`, `mediaSnartSlut()`). Samlingar med färre än åtta räknas inte.

**Snabbast på knappen (2.14.0):** `S.variant === 'snabb'`. `S.open.snabb` är den som var först, `S.open.sparr` de som svarat fel. Ingen stöld, joker eller barnfråga i varianten. Bildfrågor kommer bara i den här varianten (Markus 2026-12-25).

- **Kön (2.22.0, Markus 2026-12-25):** den som är först svarar högt, trycker Visa svaret på sin telefon och sedan Rätt eller Fel. Svaret syns bara där, så att de andra fortfarande kan gissa. Vid fel går turen till näst snabbast (`S.open.ko`), och är kön tom tänds knapparna igen. Man kan ställa sig i kön medan någon svarar. Den som saknar telefon får svaret visat i spelet, som också kan ta över med "Visa svaret här i stället".
- **Svarstiden är ute (2.38.0, Markus 2026-12-31):** `svarstidSlut()` låter nästa i kön svara, med ny svarstid. Är kön tom tänds knapparna för de andra, och är alla spärrade stängs frågan. Den som inte hann får samma minuspoäng som för ett fel svar (2.38.1, Markus samma kväll), om regeln Minuspoäng är på. Vi väntar 1,2 s så att ett sent Visa svaret hinner fram, och inget händer om svaret redan visas (`o.egen`, `o.settFor`). Fel svar går samma väg (`nastaIKon()`). Provas av `tv/test/tidslut.js`.
- **Minuspoäng (2.23.0, Markus 2026-12-25):** fel svar kostar halva frågans poäng (`avdrag(o)`), bara i den här varianten. Går att stänga av i Inställningar (`minus`). `S.open.av` är vad var och en har förlorat på frågan.
- Tv:n visar kön stort medan någon svarar ("Redo att ta över").
- Spelarnas telefoner visar frågan, och kartan eller fotot, ihop med knappen, och säger till den som ska välja ruta. Suddiga bilder syns bara på tv:n. Visa svaret kräver två tryck, så att ingen råkar se svaret för tidigt.
- `S.open.egen` = tiden då svaret visades på den telefonen, `sfran` = tiden då spelaren fick svara, `fran` = tiden då frågan öppnades, `at` = spelare som någon tryckte åt i spelet.
- Servrarna är oförändrade och kan bara föra vidare plats och nyckel. `knappTryck()` tolkar trycket efter läget: först, i kön, Visa svaret (den som svarar trycker igen) eller, när svaret visas, plats 1 = rätt och 0 = fel. Svaret skickas till alla telefoner i det läget, men bara den som svarar visar det.

**Rätt/fel-vyn (2.26.0, Markus 2026-12-26):** `.domvy` i `modalHTML()`: kortet är aldrig högre än skärmen, `.domfot` med Rätt och Fel ligger fast nederst och bara `.domskroll` rullar. `render()` ritar om hela rutan vid varje ändring, även när någon annan trycker, och behåller därför rullningen så länge frågan och steget är desamma.

**Engelska (2.35.0, Markus 2026-12-30):** egen kategori i `fragor.js`, 67 vuxenfrågor och 34 barnfrågor: översätt till eller från engelska, vad ett ord eller uttryck betyder, brittiskt mot amerikanskt och var orden kommer ifrån. Nivå 1 och 2 är vanliga ord som vuxna kan, inte barnfrågor.

**Loggor som bilder (2.35.0, Markus 2026-12-30):** `tv/bild/loggor.js` har `LOGGOR` (110 frågor i Bilar, Loggor & varumärken, Appar & internet, Sociala medier, Spel & gaming, Teknik & prylar och Fotboll). Loggan syns från början som spelarfotona, i tre varianter: hela, bara en bit (`del`) eller med namnet utsuddat (`sudd`). Ihop med svaret visas alltid hela (`hel` i `FRAGEFOTO`, `fotoI(o, framme)`).
- Vanliga frågor där svaret är ett märke i `LOGGOR` eller `LOGGSVAR` får loggan ihop med svaret i kategorierna i `LOGGKAT`, även Markus egna. Aldrig innan svaret är framme.
- 18 frågor som beskrev en logga i ord ligger i `BORT`, eftersom loggan nu visas i stället.
- Bilderna `lo-*.webp` är ritade ur npm-paketen simple-icons och @iconify-json/logos (CC0). Wikimedia Commons släpper bara igenom några anrop i taget från molnmiljön. Märken som saknas där: Mercedes, Lacoste, Rolex, Chanel, Pepsi, Lego.

**Spelplanen på en padda (2.37.0, Markus 2026-12-31):** i liggande läge (minst 700 × 440) ryms hela spelplanen utan rullning. `ritaResten()` sätter klassen `plan` på `<html>` när spelplanen visas, sidan får skärmens höjd och rutorna delar på det som blir över. QR-koden ligger bredvid planen, foten är dold och under 640 px höjd är allt tätare. Stående läge och telefoner är som förut (Markus: stående var bra). Läggs något nytt till på spelplanen: kör `tv/test/plan.js`, som provar sju skärmstorlekar.

**Välja ruta på telefonen (2.38.0, Markus 2026-12-31):** i Snabbast på knappen får den som står på tur kategorierna och poängen på sin telefon (`#val` i `knapp.html` och `tv/knapp.html`, samma kod i båda). Läget har `valj` `{kat, varden, tagna, n}` när `kanValja()` är sant. Servrarna för bara vidare en plats 0–7, så rutan (kategori × 5 + rad) kommer i två tryck i åttabas, se `valTryck()`. Nyckeln byts mellan trycken (`.v` + `VALNR`), telefonen skickar det andra bara om den själv skickade det första, och ett ensamt tryck glöms efter fyra sekunder. Minidatorns server kräver `oppen`, så den är sann även då; därför kollar `knapp.html` alltid `lage.valj` också. Det går fortfarande att välja på spelet. Provas av `tv/test/valjruta.js`, med båda servrarna.

**Allt ryms på deltagarnas telefoner (2.38.0, Markus 2026-12-31):** `passa()` i `knapp.html` och `tv/knapp.html` mäter sidan efter varje ändring och krymper text, bilder och knappar tillsammans (CSS-variabeln `--s`) tills inget behöver rullas. Räcker det inte faller faktaraden bort (`.trangt`). Nya storlekar i de sidorna ska därför räknas med `var(--s)`. När svaret visas är knappen låg (`.lugn`). Provas av `tv/test/telefon.js`: alla lägen på fem skärmstorlekar från 320 × 568, med 4 och 8 spelare.

**Samma fråga på två enheter (2.38.0, Markus 2026-12-31):** plattan ställde om det telefonen redan hade ställt, av två skäl.
- Bilder, klipp, kartnålar, Närmast vinner och Vilket år mindes varje enhet för sig. Nu ligger deras id (`n-…`, `l-…` och bildens filnamn) också bland `spelade` i Homey, se `delaMedia()` och `larMedia()`. De skickas i egna anrop.
- Spelet fylls med frågor när startsidan skapas, innan Homey har svarat. Nu görs det om vid start om någon fråga är spelad, och kommer svaret först efter start byts de orörda rutorna (`bytNylarda()`).
- Provas av `tv/test/synk.js` med en låtsas-Homey. Homey-appens källkod finns inte i repot, så om den riktiga appen tar emot id:n av den sorten syns först i GET `/data`.

**Tända skärmar (2.35.0, Markus 2026-12-30):** `hallVaken()` i `tv/knapp.html` och `knapp.html` kollar var tredje sekund att skärmen hålls tänd så länge knappen är framme, och släpper tio minuter efter slutet. Tv:ns sida går över http och har ingen wakeLock, så där spelas NoSleeps film. Den ligger nu i sidan (`.vakenfilm`, täcker allt, nästan genomskinlig), eftersom Chrome sedan version 113 har strängare krav på filmer som håller skärmen tänd, och den startas om när telefonen har varit låst. Kräver webbläsaren ett tryck, efter en omladdning, räcker det att röra skärmen var som helst. Raden om det togs bort i 2.36.1 (Markus). Provas av `tv/test/vaken.js`, men om en riktig telefon somnar går bara att se på en telefon.

**Poäng per spelare (2.35.0, Markus 2026-12-30):** i resultatet för Närmast vinner och Vilket år står `+300` vid var och en som fick poäng (`p` i `n.lista`), och rubriken säger "var" när flera delar.

**Kartnålen (2.36.0, Markus 2026-12-30):** `narm.typ === 'karta'`, samma maskineri som Närmast vinner. Alla sätter en nål på en världskarta de kan zooma i, och närmast får poängen. Tv:n visar allas nålar, rätt plats och avstånden. Två rutor per omgång, 15 sekunder (60 före 2.38.0), egen inställning (`karta`), bara i Snabbast på knappen.
- Frågorna ligger i `kartnal.js`: `KARTNAL` (171 med text) och `KARTBILD` (60 som visar ett foto ur `platser.js`). Koordinaterna är kontrollerade mot Wikipedia. Fotots vanliga fråga (`par`) och kartfrågan kommer aldrig i samma spel.
- `tv/karta.js` ritar kartan och sköter fingrarna. `tv/karta-data.js` (Natural Earth, byggs av `verktyg/karta.js`) hämtas först när den behövs. Telefonerna vid tv:n hämtar båda från webbplatsen via adressen i `narm.karta`, så de behöver internet.
- Nålen skickas som ett tal, `Karta.kod()` (1/16 grad, högst åtta siffror i åttabas), samma väg som de andra gissningarna. Felet är som mest några kilometer, därför avrundas till hela mil och "under 10 km" är prick rätt.
- Nålen sitter fast i mitten av kartan på telefonen (Markus 2026-12-30): man flyttar och zoomar kartan under den, och kartan går runt jorden så att varje plats kan hamna i mitten. "Skicka nålen" går att trycka på när kartan har rörts, så att ett snabbt tryck av misstag inte räknas.
- Den som styr spelet och har valt "Din egen knapp" får kartan direkt i frågekortet. Kortet är tätare då (`.kartkort`, 2.36.1), så att bild, karta och "Skicka min nål" syns utan att rulla. Provas av `tv/test/minknapp.js`.
- När tiden är ute (`narmTidSlut()`) skickar telefonerna platsen under nålen själva, även från den som inte har rört kartan, och resultatet visas av sig självt. De andra Närmast vinner väntar som förut.
- Provas av `tv/test/karta.js` och en del av `tv/test/padda.js`.

**Hela namnet i svaret (2.36.0, Markus 2026-12-30):** en fråga i `NARMAST` om antal tecken har ett sjunde fält med det som räknas, och tv:n och telefonerna visar det ihop med svaret.

**Ny omgång på tv:n (2.35.0, Markus 2026-12-30):** `nastaOmgang()` visar "Omgång 2 av 3", vad rutorna är värda, kategorierna och vem som börjar i 9 sekunder (`TV_OMGSEK`). Samma väg som svaret på en fråga: `TVRES`/`l.res`, men med `res.omgang`, som tv:n ritar i `VYER.omgang()`. "Visa spelplanen", OK på fjärrkontrollen eller en vald ruta går vidare direkt. Spelas det med padda utan tv står samma sak på spelarnas telefoner. Eget ljud: `omgang`. Provas av `tv/test/omgang.js`.

**Rätt svar på tv:n (2.35.0, Markus 2026-12-30):** i Närmast vinner och Vilket år ritas svaret av `talSvarHTML()` med siffrorna mer än dubbelt så stora och enheten mindre bredvid. Klassen heter `facit`; `tal` är upptagen av poängräknaren, som skriver över innehållet.

**Välj kategorier tillsammans (2.28.0, Markus 2026-12-27):** knappen under spelplanen öppnar `katvalHTML()`, och tv:n visar vyn `katval` med alla kategorier, numrerade likadant (`katvalLista()`). Bockarna ligger i `KATVAL` och skickas till tv:n vid varje tryck. `laggKategorier()` byter bara omgången som spelas: började kategorier ligger kvar, tidigare omgångars är inte med, och tas en från en senare omgång får den omgången en av de bortvalda. Fungerar även utan tv.

**Öppna väljare (2.27.1, Markus 2026-12-26):** `render(true)` används när något händer i bakgrunden (Homey, tv:n, telefonerna). Är en `select` i `#main` öppen väntar omritningen av `#main` tills den är stängd (`VALJARE`, `valjStangd()`), annars stänger webbläsaren väljaren.

**Påfyllning (2.27.0, Markus 2026-12-26):** `node verktyg/ospelade.js data.json 20` visar vilka kategorier som har få ospelade frågor. Alla vuxenkategorier med 20 eller färre fick 15–21 nya i `fragor.js`. Markus tog bort Litteratur i appen, så den ersattes av Böcker med modernare böcker (41 vuxenfrågor, 16 barnfrågor), och Litteraturs rader i `narmast.js` och `tv/bild/bilder.js` hör nu till Böcker. Barnens kategorier är inte påfyllda.

**Närmast vinner (2.24.0, Markus 2026-12-25):** svaret är ett tal, alla skriver sin gissning på sin telefon och den som är närmast får poängen. Två rutor per omgång i olika kategorier, bara i Snabbast på knappen, 45 sekunder, inga minuspoäng. Är flera lika nära får alla poängen, och den som svarade först väljer nästa ruta.
- Frågorna ligger i `narmast.js` (`NARMAST`). Lägg nya där, med ett heltal som svar, och kontrollera att samma faktum inte redan frågas i `index.html` eller `fragor.js`. Id:t är `n-` + hash av texten, och visade frågor minns enheten i `fk-media`.
- `S.open.narm` är den öppna frågan med allas gissningar. Tv:n och telefonerna får bara veta vilka som har svarat, aldrig vad.
- **Vilket år (2.25.0, Markus 2026-12-26)** är samma maskineri med `narm.typ === 'ar'` och en tidslinje (`fran`–`till`) i stället för ett fält. Händelserna ligger i `VILKETAR` i samma fil, utan årtal i faktaraden. Frågebankens egna frågor av typen "Vilket år …?" används också, med sitt vanliga id och `markeraSpelad`. Två egna rutor per omgång, egen inställning (`vilketar`). `arFran()` väljer hur lång linjen är. Tv:n ritar den i `linjeHTML()`.
- Servrarna kan bara föra vidare en plats 0–7 och nyckeln. En gissning skickas därför i flera tryck, en telefon i taget: telefonen trycker på sin egen plats, får ordet (`NARMLAS`) och skickar sedan antalet siffror minus ett och siffrorna i åttabas. Se `narmTryck()`. Det tar under en sekund på hemnätet och ett par sekunder via minidatorn. I gengäld behövs ingen ny tv-app.
- Den som saknar telefon skriver i spelet, och utan tv och telefoner skriver alla där.

**Snabbast på knappen utan tv (2.18.0):** en padda (eller vilken enhet som helst) styr, och de andra skannar QR-koden på startsidan. `knapp.html` visar frågan, bilden, klockan och knappen på varje telefon.
- Allt går via Markus server på minidatorn i Gottskär, samma tjänst och Funnel-adress som Målarbokens utskrifter: `farg/server/skrivut.py` + `knapprum.py`. Rummen ligger bara i minnet. Adressen och nyckeln hämtas från Homey (`farg_utskrift_url`, `farg_utskrift_nyckel`) och sparas i `fk-nat`. Nyckeln behövs bara för att skapa rum.
- Cron på minidatorn startar tjänsten med `python3 -I`, och därför lägger skrivut.py själv till sin mapp i `sys.path`. Ändras filerna måste de läggas in på minidatorn för hand.
- Rättvisa: alla knappar tänds på samma klockslag (`oppnar`), varje tryck bär tiden då fingret nådde skärmen (`Nat.Klocka`), och servern väntar 0,25 s på de andra innan den sorterar.
- `natLageData()` bygger telefonernas läge ur `tvLageData()`. Svaret skickas först när frågan är avgjord (`NATRES` eller `o.ingen`).
- Når spelet inte servern trycker man på namnen i spelet, som förut.

**Tv (2.10.0):** knappen Tv kopplar telefonen till Google TV-appen (`tv.apk`, källkod i `tv/app/`). Svaret syns först när man trycker Visa svaret (ett tryck sedan 2.16.0). Med tv på syns svaret då bara på telefonen (`S.open.sett`) och klockan går vidare. Allt om tv:n finns i `tv/README.md`.

**Jultema:** automatiskt 20–25 december (enhetens datum). Snö, ljusslinga, julfärger, kort som julklappar och julhälsning på slutskärmen. Respekterar `prefers-reduced-motion`. I Inställningar: Auto / På / Av.

## Kända saker att hålla koll på
- PWA-installation: installera via sidans egen knapp. Chromes meny kan felaktigt säga "redan installerad" när någon annan WebAPK finns på samma origin (`mwennberg8.github.io`, där dashboard och vinkällare också ligger). App-id: dashboard `/dashboard/`, vinkällare `https://…/index.html`, spel `/spel/`.
- Gamla `sw.js` i dashboard och vinkällare raderar andra appars cachar om inte `sw-cacherattning-1.0.0.zip` har laddats upp där. Status okänd.
- Kategoritabellen i Frågebanken är trång på 360 px. Kolumnen heter därför "Kvar" och barnantalet står under kategorinamnet.

## Nästa steg (överenskommet men inte gjort)
1. **Mer påfyllning:** mål enligt tidigare överenskommelse: breda kategorier cirka 100, smala cirka 50, barn cirka 15 per kategori. Frågorna skrivs och kontrolleras av Claude och läggs i `fragor.js`. Jämför först med Markus egna frågor (GET `/data` från minidatorn i Gottskär, bara läsning), annars kommer dubbletterna tillbaka.
2. **Kvalitet:** oklara och inaktuella frågor och frågor med fel nivå är bara delvis genomgångna.
3. **Frågelista i Frågebanken** (föreslagen, inte beställd): alla frågor med status ospelad, spelad eller slängd, filter och sök, eventuellt CSV-export.
4. Testerna finns i `tv/test/` (`fragor.js` provar frågebanken). En låtsas-Homey saknas fortfarande.
