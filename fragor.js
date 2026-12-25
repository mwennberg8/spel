/* Frågor och städlistor som laddas före index.html:s egen kod (2.17.0).
   NYA:      kategori -> [nivå 1–5, fråga, svar, fakta]. Läggs efter BANK i INBYGGDA.
             En kategori med samma namn som en befintlig fylls på, annars blir den ny.
   NYA_BARN: [fråga, svar, kategori, åldersgrupp], som BARN. Grupperna är
             1 = 3–4 år, 2 = 5–6, 3 = 7–8, 4 = 9–10 och 5 = 11–12.
   LIKA:     samma fråga i olika formuleringar (även omvänt, där den ena avslöjar den
             andra). Bara en i varje grupp kommer i spel, och är någon spelad räknas alla
             som spelade. Inget tas bort i Homey, så en grupp går att ändra i efterhand.
   BORT:     frågor med fel svar eller som inte går att begripa. Kommer aldrig i spel.
   Id = prefix + hash av frågetexten: b- inbyggd, k- inbyggd barnfråga, e- egen i Homey.
   Ändra därför aldrig texten på en fråga som är ute, då räknas den som ny. */
const NYA = {
  'Sverige runt': [
    [1, 'Vad heter bron mellan Kalmar och Öland?', 'Ölandsbron', 'Bron är drygt sex kilometer lång och invigdes 1972.'],
    [1, 'Vilken nöjespark ligger på Djurgården i Stockholm?', 'Gröna Lund', 'Gröna Lund öppnade 1883 och är Sveriges äldsta nöjespark.'],
    [2, 'I vilken ort går Vasaloppet i mål?', 'Mora', 'Det första Vasaloppet kördes 1922 och vanns av Ernst Alm.'],
    [2, 'Vilken småländsk stad är känd för sin tändstickstillverkning?', 'Jönköping', 'Säkerhetständstickan var en svensk uppfinning, och Jönköping har ett eget tändsticksmuseum.'],
    [3, 'Vilken älv rinner genom Göteborg?', 'Göta älv', 'Älven för vattnet från Vänern ut i Kattegatt.'],
    [3, 'Vilken stad har ett universitet från 1666 och en domkyrka med ett astronomiskt ur?', 'Lund', 'Uret i domkyrkan är från medeltiden och spelar musik två gånger om dagen.'],
    [3, 'I vilken stad sägs det bo ett odjur i Storsjön?', 'Östersund', 'Storsjöodjuret var till och med fridlyst mellan 1986 och 2005.'],
    [4, 'På vilken ö bodde Ingmar Bergman, som också spelade in flera filmer där?', 'Fårö', 'Bergman kom dit första gången 1960 för att leta inspelningsplats till "Såsom i en spegel".'],
    [4, 'Vilken ort strax norr om polcirkeln har en känd samisk vintermarknad i februari?', 'Jokkmokk', 'Marknaden har hållits i över 400 år.'],
    [4, 'Vad heter ön i Vättern som man når med färja från Gränna?', 'Visingsö', 'På ön finns en ekskog som planterades på 1800-talet för att ge virke till flottan.'],
    [5, 'Vilken är Sveriges djupaste sjö?', 'Hornavan', 'Sjön ligger vid Arjeplog i Lappland och är drygt 220 meter djup.'],
    [5, 'Vilken är Sveriges sydligaste stad?', 'Trelleborg', 'Från hamnen går färjor till bland annat Tyskland och Polen.'],
  ],
  '80-talet': [
    [1, 'Vilken liten utomjording vill "ringa hem" i Steven Spielbergs film från 1982?', 'E.T.', 'Filmen var länge världens mest inkomstbringande, tills Jurassic Park gick om.'],
    [1, 'Vilken popstjärna sjöng "Like a Virgin" 1984?', 'Madonna', 'Madonna heter så på riktigt: hon är döpt till Madonna Louise Ciccone.'],
    [2, 'Vilket svenskt rockband fick en världshit med "The Final Countdown" 1986?', 'Europe', 'Bandet kommer från Upplands Väsby, och låten blev etta i 25 länder.'],
    [2, 'Vilket norskt band slog igenom med "Take On Me" 1985?', 'A-ha', 'Den tecknade videon tog flera månader att rita för hand.'],
    [2, 'Vad hette den stora välgörenhetskonserten som hölls i London och Philadelphia 1985?', 'Live Aid', 'Phil Collins spelade på båda ställena samma dag tack vare Concorde.'],
    [3, 'Vilken komedi från 1984 handlar om några forskare som fångar spöken i New York?', 'Ghostbusters', 'Bilen de åker i kallas Ecto-1 och är en ombyggd Cadillac.'],
    [3, 'Vilken före detta filmskådespelare blev USA:s president 1981?', 'Ronald Reagan', 'Han var guvernör i Kalifornien innan han blev president.'],
    [3, 'Vilket kungligt par gifte sig i S:t Paulskatedralen i London 1981?', 'Charles och Diana', 'Bröllopet sågs på tv av hundratals miljoner människor.'],
    [4, 'Vem blev Sveriges statsminister efter Olof Palme?', 'Ingvar Carlsson', 'Han var statsminister i två omgångar, 1986–1991 och 1994–1996.'],
    [4, 'Vad kallades den sovjetiska ubåten som gick på grund utanför Karlskrona 1981?', 'U 137', 'Ubåtens riktiga beteckning var S-363. Händelsen gav uttrycket "whiskey on the rocks".'],
    [4, 'Vilken sovjetisk ledare införde "glasnost" och "perestrojka"?', 'Michail Gorbatjov', 'Han fick Nobels fredspris 1990.'],
    [5, 'Vilken musikvideo var den första som visades på MTV, 1981?', 'Video Killed the Radio Star (med The Buggles)', 'MTV började sända strax efter midnatt den 1 augusti 1981.'],
    [5, 'Vilken tysk tonåring landade ett litet flygplan vid Röda torget i Moskva 1987?', 'Mathias Rust', 'Han startade från Helsingfors och tog sig igenom hela det sovjetiska luftförsvaret.'],
  ],
  '90-talet': [
    [1, 'Vilken film från 1993 handlar om en park med klonade dinosaurier?', 'Jurassic Park', 'Dinosaurierna syns bara i bild i ungefär en kvart av filmen.'],
    [1, 'Vilken amerikansk ungdomsserie hade postnumret 90210 i titeln?', 'Beverly Hills', 'Serien gjorde Luke Perry och Jason Priestley till idoler.'],
    [2, 'Vilken dansk-norsk grupp sjöng "Barbie Girl" 1997?', 'Aqua', 'Mattel, som gör Barbie, stämde skivbolaget men förlorade.'],
    [2, 'Vad kallades datorfelet som man oroade sig för vid nyåret 1999–2000?', 'Millenniebuggen', 'Många program sparade bara årets två sista siffror, så 2000 kunde tolkas som 1900.'],
    [3, 'Vilken svensk målvakt räddade straffar mot Rumänien i fotbolls-VM 1994?', 'Thomas Ravelli', 'Han gjorde 143 landskamper för Sverige.'],
    [3, 'Vilket band släppte "Smells Like Teen Spirit" 1991?', 'Nirvana', 'Titeln kom från en deodorant som hette Teen Spirit.'],
    [3, 'Vad heter tågtunneln mellan Frankrike och England som öppnade 1994?', 'Eurotunneln (Kanaltunneln)', 'Den är drygt 50 kilometer lång, och större delen går under havet.'],
    [4, 'Vilken tidigare brittisk koloni lämnades över till Kina 1997?', 'Hongkong', 'Britterna hade styrt där i över 150 år.'],
    [4, 'Vilket svenskt parti kom in i riksdagen 1991 med Ian Wachtmeister och Bert Karlsson?', 'Ny demokrati', 'Partiet åkte ur riksdagen redan i nästa val, 1994.'],
    [4, 'Vilken världsmästare i schack förlorade mot datorn Deep Blue 1997?', 'Garri Kasparov', 'Deep Blue var byggd av IBM.'],
    [5, 'Vilken kanadensisk målvakt blev lurad av Peter Forsbergs berömda OS-straff 1994?', 'Corey Hirsch', 'Straffen hamnade på ett svenskt frimärke.'],
    [5, 'Vilken polsk poet fick Nobelpriset i litteratur 1996?', 'Wisława Szymborska', 'Hon kallades ibland "poesins Mozart".'],
  ],
  '2000-talet': [
    [1, 'Vilken film av James Cameron från 2009 utspelar sig på månen Pandora?', 'Avatar', 'Avatar är världens mest inkomstbringande film utan hänsyn till inflation.'],
    [1, 'Vilken musikspelare från Apple slog igenom på 2000-talet?', 'iPod', 'Den första modellen från 2001 såldes med löftet "tusen låtar i fickan".'],
    [1, 'Vad heter Pixarfilmen från 2007 om en råtta som vill bli kock i Paris?', 'Råttatouille', 'Filmmakarna gick kurser hos riktiga kockar för att maten skulle se rätt ut.'],
    [2, 'Vem blev 2009 USA:s första svarta president?', 'Barack Obama', 'Han fick Nobels fredspris samma år.'],
    [2, 'Vilken stad var värd för sommar-OS 2008?', 'Peking', 'Huvudarenan kallas Fågelboet.'],
    [2, 'I vilken dokusåpa bodde deltagarna i ett kameraövervakat hus, med svensk start år 2000?', 'Big Brother', 'Programmet kommer från Nederländerna och namnet från George Orwells bok "1984".'],
    [3, 'Vilket land vann överraskande fotbolls-EM 2004?', 'Grekland', 'De slog värdlandet Portugal med 1–0 i finalen.'],
    [3, 'Vem blev Sveriges statsminister 2006?', 'Fredrik Reinfeldt', 'Han var statsminister i åtta år.'],
    [3, 'Vilken svensk film från 2008 handlar om en pojke och en vampyr i Blackeberg?', 'Låt den rätte komma in', 'Filmen bygger på en roman av John Ajvide Lindqvist.'],
    [3, 'Vem spelade Lisbeth Salander i de svenska Millennium-filmerna 2009?', 'Noomi Rapace', 'Hon tog piercingar på riktigt inför rollen.'],
    [4, 'Vem tog OS-guld i sjukamp i Aten 2004?', 'Carolina Klüft', 'Hon var obesegrad i sjukamp från 2002 tills hon slutade med grenen.'],
    [4, 'Vad hette stormen som fällde enorma mängder skog i södra Sverige i januari 2005?', 'Gudrun', 'Stormen fällde ungefär 75 miljoner kubikmeter skog.'],
    [4, 'Vilken amerikansk investmentbank gick i konkurs i september 2008?', 'Lehman Brothers', 'Konkursen är den största i USA:s historia.'],
    [5, 'Vilket år gjorde Concorde sin sista flygning med betalande passagerare?', '2003', 'Planet flög över Atlanten på ungefär tre och en halv timme.'],
    [5, 'Vad hette rymdfärjan som förolyckades när den var på väg tillbaka till jorden 2003?', 'Columbia', 'Columbia var den första rymdfärjan som flög i rymden, 1981.'],
  ],
  '2010-talet': [
    [1, 'Vad heter Disneyfilmen från 2013 om systrarna Elsa och Anna?', 'Frost', 'Filmen är löst byggd på H.C. Andersens saga "Snödrottningen".'],
    [1, 'Vad kallades leksaken som man snurrade mellan fingrarna och som blev en dille 2017?', 'Fidget spinner', 'Den förbjöds i många klassrum för att den störde.'],
    [1, 'Vem vann presidentvalet i USA i november 2016?', 'Donald Trump', 'Han fick färre röster totalt än Hillary Clinton men vann flest elektorer.'],
    [2, 'Vad hette uppropet mot sexuella trakasserier som spreds i sociala medier hösten 2017?', 'Metoo', 'Uttrycket myntades av aktivisten Tarana Burke redan 2006.'],
    [2, 'Vem gifte sig brittiska prins Harry med 2018?', 'Meghan Markle', 'Hon var känd från tv-serien "Suits".'],
    [2, 'Vilken berömd katedral i Paris skadades svårt av en brand 2019?', 'Notre-Dame', 'Katedralen öppnade igen i december 2024.'],
    [3, 'Vem blev Sveriges statsminister 2014?', 'Stefan Löfven', 'Han var svetsare och fackordförande innan han blev politiker.'],
    [3, 'Vilken frukt tejpades fast på en vägg och såldes som konstverk 2019?', 'En banan', 'Verket heter "Comedian" och är gjort av Maurizio Cattelan.'],
    [4, 'Vilken påve valdes 2013?', 'Franciskus', 'Han kom från Argentina och var den första påven från Amerika.'],
    [4, 'I vilket land räddades 33 gruvarbetare efter 69 dagar under jord 2010?', 'Chile', 'Räddningen sågs direkt på tv av hundratals miljoner människor.'],
    [5, 'Vilken rymdsond flög förbi Pluto 2015?', 'New Horizons', 'Resan dit tog över nio år.'],
    [5, 'Vilket land blev självständigt 2011 och är ett av världens yngsta?', 'Sydsudan', 'Huvudstaden heter Juba.'],
  ],
  'Mat & dryck': [
    [1, 'Vilken grönsak får många att gråta när de hackar den?', 'Lök', 'När löken skärs bildas en svavelhaltig gas som retar ögonen.'],
    [1, 'Vilken dryck görs av rostade bönor och serveras ofta som espresso?', 'Kaffe', 'Finland och Sverige hör till de länder i världen som dricker mest kaffe per person.'],
    [2, 'Vad görs hummus främst av?', 'Kikärter', 'Resten är bland annat sesampastan tahini, citron och vitlök.'],
    [2, 'Vilken nöt används för att göra marsipan?', 'Mandel', 'Botaniskt är mandeln inte en nöt utan kärnan i en stenfrukt.'],
    [2, 'Vad heter den spanska risrätten som färgas gul av saffran?', 'Paella', 'Namnet kommer från pannan som rätten lagas i.'],
    [3, 'Vad heter den svenska grytan med biff, lök, potatis och öl?', 'Sjömansbiff', 'Allt lagas i en enda gryta, vilket var praktiskt ombord på båtar.'],
    [3, 'Vilken svamp letas upp med hundar och hör till världens dyraste råvaror?', 'Tryffel', 'Förr användes ofta grisar, men de åt gärna upp fyndet.'],
    [4, 'Vilken sås hör till ägg Benedict?', 'Hollandaisesås', 'Såsen görs på äggula, smör och citron.'],
    [4, 'Vilket sädesslag görs polenta av?', 'Majs', 'Innan majsen kom till Europa gjordes polenta på bland annat dinkel och kastanj.'],
    [4, 'Vilket land är ensamt om att få kalla sin ost feta inom EU?', 'Grekland', 'Den danska varianten fick byta namn och säljs nu som vit ost.'],
    [5, 'Vad heter den japanska buljongen på kombualger och torkad bonito?', 'Dashi', 'Det var i dashi som den femte grundsmaken umami upptäcktes.'],
    [5, 'Från vilken fisk kommer äkta rysk kaviar?', 'Stör', 'En stör kan bli över hundra år gammal.'],
  ],
  'Sport': [
    [1, 'Vad kallas det när en fotbollsspelare gör tre mål i samma match?', 'Hattrick', 'Ordet kommer från cricket på 1800-talet, där den som lyckades kunde få en hatt.'],
    [1, 'Vilken färg har ledartröjan i Tour de France?', 'Gul', 'Tidningen som startade loppet trycktes på gult papper.'],
    [2, 'Vilken svensk tennisspelare vann Wimbledon fem år i rad 1976–1980?', 'Björn Borg', 'Han slutade med tennisen redan som 26-åring.'],
    [2, 'Hur många spelare har ett handbollslag på planen, målvakten inräknad?', 'Sju', 'Tidigare spelades handboll även utomhus med elva spelare i varje lag.'],
    [3, 'Vad kallas Nya Zeelands herrlandslag i rugby?', 'All Blacks', 'Före matcherna dansar de haka, en maorisk dans.'],
    [3, 'Vad heter FC Barcelonas hemmaarena?', 'Camp Nou', 'Namnet betyder helt enkelt "nya planen".'],
    [4, 'Vilken svensk boxare blev världsmästare i tungvikt 1959?', 'Ingemar "Ingo" Johansson', 'Han slog ut Floyd Patterson i tredje ronden.'],
    [4, 'Vilken svensk skidåkare vann fyra OS-guld på 1980-talet och blev sedan programledare i tv?', 'Gunde Svan', 'Han ledde bland annat "Fångarna på fortet".'],
    [5, 'Vilket land vann det första fotbolls-VM, 1930?', 'Uruguay', 'De var också värdland och slog Argentina med 4–2 i finalen.'],
    [5, 'Hur högt över golvet sitter en basketkorg?', '3,05 meter', 'Måttet är tio fot och har varit detsamma sedan sporten uppfanns 1891.'],
  ],
  'Film & TV': [
    [1, 'Vad heter trollkarlsskolan i Harry Potter?', 'Hogwarts', 'Tåget dit går från perrong nio och trekvart.'],
    [1, 'Vad heter den lilla gröna jedimästaren i Star Wars?', 'Yoda', 'Han är omkring 900 år gammal när han dör i filmerna.'],
    [2, 'Vilken frågesport i SVT går ut på att lista ut vart man är på väg?', 'På spåret', 'Programmet har sänts sedan 1987.'],
    [2, 'Vem spelar kapten Jack Sparrow?', 'Johnny Depp', 'Han hämtade inspiration till rollen från gitarristen Keith Richards.'],
    [2, 'Vilken film från 2023 av Christopher Nolan handlar om atombombens skapare?', 'Oppenheimer', 'Filmen hade premiär samma dag som "Barbie", vilket gav begreppet Barbenheimer.'],
    [3, 'Vad kallas ligan med Sickan, Vanheden och Dynamit-Harry?', 'Jönssonligan', 'Förebilden är den danska Olsen-banden.'],
    [3, 'I vilken film från 1999 säger en pojke att han ser döda människor?', 'Sjätte sinnet', 'Bruce Willis spelar barnpsykologen.'],
    [4, 'Vilken var den första helt datoranimerade långfilmen, från 1995?', 'Toy Story', 'Filmen gjordes av Pixar.'],
    [4, 'Vem spelar Ellen Ripley i Alien-filmerna?', 'Sigourney Weaver', 'Rollen var skriven så att den kunde spelas av både en man och en kvinna.'],
    [4, 'Vem fick en Oscar efter sin död för rollen som Jokern i "The Dark Knight"?', 'Heath Ledger', 'Han förde dagbok som Jokern för att förbereda sig.'],
    [5, 'Vilken svensk regissör vann Guldpalmen för både "The Square" och "Triangle of Sadness"?', 'Ruben Östlund', 'Han började med att göra skidfilmer.'],
    [5, 'Vem regisserade stumfilmen "Metropolis" från 1927?', 'Fritz Lang', 'Roboten i filmen var en förebild för C-3PO i Star Wars.'],
  ],
  'Natur & vetenskap': [
    [1, 'Vilket träd får ekollon?', 'Eken', 'En ek kan bli över tusen år gammal.'],
    [1, 'Vad mäter man med en termometer?', 'Temperatur', 'Förr innehöll de flesta termometrar kvicksilver, som nu är förbjudet.'],
    [2, 'Vad kallas djur som äter både växter och kött?', 'Allätare', 'Människan, björnen och grisen är allätare.'],
    [2, 'Vilken gas ger läsk dess bubblor?', 'Koldioxid', 'Det är samma gas som vi andas ut.'],
    [2, 'Vad är den kemiska formeln för vatten?', 'H2O', 'Två väteatomer och en syreatom bildar en vattenmolekyl.'],
    [3, 'Vilken forskare har fått Nobelpriset i både fysik och kemi?', 'Marie Curie', 'Hennes anteckningsböcker är fortfarande radioaktiva.'],
    [3, 'Vilken enhet mäter man elektrisk spänning i?', 'Volt', 'Enheten är uppkallad efter Alessandro Volta, som uppfann batteriet.'],
    [4, 'Vem upptäckte penicillinet 1928?', 'Alexander Fleming', 'Han hade glömt en odlingsskål framme när han åkte på semester.'],
    [4, 'Vad kallas den lägsta temperatur som är möjlig, −273,15 grader?', 'Absoluta nollpunkten', 'Den motsvarar noll på kelvinskalan.'],
    [4, 'Vad kallas läran om fossil och utdött liv?', 'Paleontologi', 'En arkeolog studerar i stället spår av människor.'],
    [5, 'Vad kallas det när ett fast ämne blir gas utan att först smälta?', 'Sublimering', 'Kolsyreis gör det, och därför lämnar den ingen pöl.'],
    [5, 'Hur många kromosomer har en vanlig cell i människokroppen?', '46', 'De ligger i 23 par, ett från varje förälder.'],
  ],
  'Världen': [
    [1, 'Vilken stad kallas "The Big Apple"?', 'New York', 'Smeknamnet spreds av en sportjournalist på 1920-talet.'],
    [1, 'I vilket land ligger pyramiderna i Giza?', 'Egypten', 'Cheopspyramiden var världens högsta byggnadsverk i över 3 800 år.'],
    [1, 'Vilken italiensk stad är känd för sina kanaler och gondoler?', 'Venedig', 'Staden är byggd på över hundra små öar.'],
    [2, 'I vilken stad finns kyrkan Sagrada Família?', 'Barcelona', 'Arkitekten hette Antoni Gaudí, och bygget började redan 1882.'],
    [2, 'Vilken är världens största ö?', 'Grönland', 'Ungefär fyra femtedelar av ön är täckt av is.'],
    [3, 'Vad heter Turkiets huvudstad?', 'Ankara', 'Många gissar på Istanbul, som är den största staden.'],
    [3, 'Vilken stad ligger i både Europa och Asien?', 'Istanbul', 'Staden delas av Bosporen och har tidigare hetat Bysans och Konstantinopel.'],
    [4, 'Vilket sund skiljer Asien från Nordamerika?', 'Berings sund', 'Där det är som smalast är det drygt åtta mil brett.'],
    [4, 'I vilket land ligger klippstaden Petra?', 'Jordanien', 'Petra syns i filmen "Indiana Jones och det sista korståget".'],
    [4, 'Vad heter den stora röda klippan mitt i Australien?', 'Uluru (Ayers Rock)', 'Berget är heligt för urbefolkningen, och sedan 2019 är det förbjudet att klättra på det.'],
    [5, 'Vilket land är helt omgivet av Sydafrika?', 'Lesotho', 'Hela landet ligger över 1 000 meters höjd.'],
    [5, 'Vad heter huvudstaden i Burkina Faso?', 'Ouagadougou', 'Staden är värd för en av Afrikas största filmfestivaler.'],
  ],
  'Musik': [
    [1, 'Hur många strängar har en vanlig gitarr?', 'Sex', 'En vanlig elbas har fyra.'],
    [1, 'Vem kallas "kungen av rock\'n\'roll"?', 'Elvis Presley', 'Hans hem Graceland i Memphis är ett av USA:s mest besökta hus.'],
    [2, 'Vilket svenskt band sjunger "Sommartider"?', 'Gyllene Tider', 'Låten släpptes 1982.'],
    [2, 'Vilket irländskt band har Bono som sångare?', 'U2', 'Bandet bildades av skolkamrater i Dublin 1976.'],
    [2, 'Vilken reggaestjärna sjöng "No Woman, No Cry"?', 'Bob Marley', 'Han dog 1981, bara 36 år gammal.'],
    [3, 'Vem komponerade operan "Trollflöjten"?', 'Wolfgang Amadeus Mozart', 'Den hade premiär 1791, bara några månader före hans död.'],
    [3, 'Vem skrev "Fredmans epistlar"?', 'Carl Michael Bellman', 'Kung Gustav III var ett av hans fans och gav honom jobb.'],
    [3, 'Vad kallas det när man sjunger utan instrument?', 'A cappella', 'Uttrycket är italienska och betyder ungefär "som i kapellet".'],
    [4, 'Vilket instrument spelade Miles Davis?', 'Trumpet', 'Hans album "Kind of Blue" är ett av världens mest sålda jazzalbum.'],
    [4, 'Vilken svensk jazzsångerska sjöng "Sakta vi gå genom stan"?', 'Monica Zetterlund', 'Hon spelade också in en berömd skiva med pianisten Bill Evans.'],
    [5, 'Vem skrev operan "Carmen"?', 'Georges Bizet', 'Han dog tre månader efter premiären och hann aldrig uppleva succén.'],
    [5, 'I vilken italiensk stad byggde Antonio Stradivari sina fioler?', 'Cremona', 'Ungefär 650 av hans instrument finns kvar.'],
  ],
  'Historia': [
    [1, 'Vilket folk byggde Colosseum?', 'Romarna', 'Arenan stod klar omkring år 80 och rymde minst 50 000 åskådare.'],
    [1, 'Vad heter det tusentals kilometer långa försvarsverket i norra Kina?', 'Kinesiska muren', 'Den syns inte från månen med blotta ögat, trots att många tror det.'],
    [2, 'Vilken kung tog makten i Sverige 1523?', 'Gustav Vasa', 'Den 6 juni, då han valdes till kung, är i dag nationaldag.'],
    [2, 'Vilken sjukdom orsakade digerdöden på 1300-talet?', 'Pest', 'Uppskattningsvis dog minst en tredjedel av Europas befolkning.'],
    [2, 'Vilket land gav Frihetsgudinnan till USA?', 'Frankrike', 'Den skickades över Atlanten i 350 delar.'],
    [3, 'Vilken svensk kung sköts vid Fredrikstens fästning i Norge 1718?', 'Karl XII', 'Forskare har länge bråkat om kulan kom från fienden eller de egna.'],
    [3, 'Vilket år bröt första världskriget ut?', '1914', 'Många trodde att kriget skulle vara över till jul.'],
    [4, 'Vad hette den franska drottningen som avrättades 1793?', 'Marie-Antoinette', 'Hon har fått skulden för repliken "låt dem äta bakelser", men sa den troligen aldrig.'],
    [4, 'Vilken fransk marskalk blev svensk kung som Karl XIV Johan?', 'Jean Baptiste Bernadotte', 'Han lärde sig aldrig svenska ordentligt.'],
    [4, 'Vid vilken stad i dagens Ukraina förlorade Sverige ett avgörande slag 1709?', 'Poltava', 'Efter slaget flydde Karl XII till Osmanska riket och stannade där i flera år.'],
    [5, 'Vilket år förlorade Sverige Finland till Ryssland?', '1809', 'Finland hade då hört ihop med Sverige i omkring 600 år.'],
    [5, 'Vilket år upplöstes unionen mellan Sverige och Norge?', '1905', 'I Norges folkomröstning röstade bara 184 personer för att behålla unionen.'],
  ],
  'Ord & språk': [
    [1, 'Fyll i ordspråket: "Borta bra men … bäst"', 'hemma', 'Tyskarna har nästan samma ordspråk: "Ost und West, daheim das Best".'],
    [1, 'Fyll i ordspråket: "Man ska inte sälja skinnet förrän … är skjuten"', 'björnen', 'Det betyder att man inte ska ta ut något i förskott.'],
    [2, 'Vad betyder OSA på en inbjudan?', 'Om svar anhålles', 'På franska skriver man RSVP, och det används även på engelska.'],
    [2, 'Vad heter "tack" på spanska?', 'Gracias', 'Svaret på det är "de nada", ungefär "ingen orsak".'],
    [3, 'Vad betyder det att "köpa grisen i säcken"?', 'Att köpa något utan att ha undersökt det', 'På engelska har man samma uttryck: "a pig in a poke".'],
    [3, 'Vad kallas rädsla för trånga utrymmen?', 'Klaustrofobi (cellskräck)', 'Rädsla för öppna platser och folksamlingar kallas agorafobi.'],
    [3, 'Vad kallas en japansk dikt med 17 stavelser?', 'Haiku', 'Stavelserna delas upp på tre rader: fem, sju och fem.'],
    [4, 'Från vilket språk kommer ordet "safari"?', 'Swahili', 'Det betyder helt enkelt "resa".'],
    [4, 'Vilken ordklass är "och", "men" och "eller"?', 'Konjunktioner', 'De binder ihop ord och satser.'],
    [5, 'Hur många kasus brukar man säga att finskan har?', '15', 'Svenskan har bara två kvar för vanliga ord: grundform och genitiv.'],
    [5, 'Vad betyder ordet "vederkvicka"?', 'Ge nya krafter (friska upp)', '"Kvick" betydde från början levande, precis som i "kvicksilver".'],
  ],
  'Svenskt påhitt': [
    [1, 'Vilket svenskt godis i form av små skumbilar har funnits sedan 1953?', 'Ahlgrens bilar', 'De har marknadsförts som Sveriges mest köpta bil.'],
    [1, 'Vad kallas den svenska tobaken som man lägger under läppen?', 'Snus', 'Sverige har undantag från EU:s förbud mot att sälja snus.'],
    [2, 'Vilket svenskt företag från Osby gör tågbanor i trä?', 'Brio', 'Namnet är en förkortning av "Bröderna Ivarsson Osby".'],
    [2, 'Vilket svenskt företag gör motorsågar och robotgräsklippare och började med vapen 1689?', 'Husqvarna', 'Företaget har även gjort symaskiner, cyklar och motorcyklar.'],
    [3, 'Vilket göteborgsföretag är känt för sina kullager?', 'SKF', 'Sven Wingquist uppfann det självreglerande kullagret 1907.'],
    [3, 'Vilket svenskt kameramärke användes på månen?', 'Hasselblad', 'Flera av kamerahusen lämnades kvar för att spara vikt på hemresan.'],
    [4, 'Vilket hjälpmedel att gå med uppfanns av Aina Wifalk på 1970-talet?', 'Rollatorn', 'Hon hade själv haft polio och svårt att gå.'],
    [4, 'Vem uppfann mjölkseparatorn på 1870-talet?', 'Gustaf de Laval', 'Hans företag blev det som i dag heter Alfa Laval.'],
    [4, 'Vilken undersökning av hjärtat utvecklades i Lund på 1950-talet?', 'Ultraljud', 'Hjärtläkaren Inge Edler och fysikern Hellmuth Hertz lånade utrustning från ett varv.'],
    [5, 'Vem uppfann Primusköket 1892?', 'Frans Wilhelm Lindqvist', 'Köket var med både på polarexpeditioner och på Mount Everest.'],
    [5, 'Vad uppfann Gustaf Dalén som gav honom Nobelpriset 1912?', 'En ljusstyrd ventil för fyrar (solventilen)', 'Den släckte fyren på dagen och sparade massor av gas.'],
  ],
  'Blandat': [
    [1, 'Vilka två färger blandar man för att få orange?', 'Rött och gult', 'Färgen fick sitt namn efter apelsinen, inte tvärtom.'],
    [1, 'Hur många prickar är det sammanlagt på en vanlig tärning?', '21', '1+2+3+4+5+6 blir 21.'],
    [2, 'Vilket datum är alla hjärtans dag?', '14 februari', 'Dagen är uppkallad efter helgonet Valentin.'],
    [2, 'Vilket stjärntecken är man om man är född på julafton?', 'Stenbocken', 'Stenbocken börjar omkring den 22 december.'],
    [2, 'Vilken konstnär målade solrosor och skar av sig en del av örat?', 'Vincent van Gogh', 'Under sin livstid sålde han bara ett fåtal tavlor.'],
    [3, 'Vem målade "Skriet"?', 'Edvard Munch', 'Han gjorde flera versioner, och två av dem har blivit stulna och återfunna.'],
    [3, 'Vad kallas den som samlar på frimärken?', 'Filatelist', 'Världens dyraste frimärken är bland annat svenska "Gul tre skilling banco".'],
    [4, 'Hur många centimeter är en tum?', '2,54', 'Skärmar mäts i tum från hörn till hörn.'],
    [4, 'Vilken grekisk bokstav kommer efter alfa, beta och gamma?', 'Delta', 'Flodmynningar kallas delta för att de liknar bokstaven, som är en triangel.'],
    [5, 'Vilket land är ensamt om att ha en flagga som inte är fyrkantig?', 'Nepal', 'Flaggan består av två vimplar ovanpå varandra.'],
    [5, 'Hur många tangenter har ett vanligt piano?', '88', '52 av dem är vita och 36 är svarta.'],
  ],
  'Djur': [
    [1, 'Vilket djur är känt för att bygga dammar?', 'Bävern', 'Bävern var utrotad i Sverige men återinfördes från Norge på 1920-talet.'],
    [1, 'Vad kallas en hanhäst som får föl?', 'Hingst', 'En kastrerad hanhäst kallas valack.'],
    [2, 'Vilken är Sveriges enda giftorm?', 'Huggormen', 'Alla ormar är fridlysta i Sverige.'],
    [2, 'Vilket djur är känt för att kunna byta färg?', 'Kameleonten', 'Färgen visar oftare humöret än omgivningen.'],
    [2, 'Vilken fågel är symbol för fred?', 'Duvan', 'I Bibeln kommer en duva tillbaka till Noa med ett olivblad.'],
    [3, 'Vilket är världens största kattdjur?', 'Tigern', 'Varje tiger har sitt eget randmönster, precis som ett fingeravtryck.'],
    [3, 'Vad kallas rådjurets unge?', 'Kid', 'Kiden har vita prickar som gör dem svåra att se i gräset.'],
    [4, 'Från vilket land kommer hundrasen chihuahua?', 'Mexiko', 'Den är uppkallad efter den mexikanska delstaten Chihuahua.'],
    [4, 'Hur många magar brukar man säga att en ko har?', 'Fyra', 'Egentligen är det en mage med fyra avdelningar.'],
    [5, 'Vad heter giraffens närmaste släkting, som har randiga ben?', 'Okapi', 'Den blev känd för västerländska forskare först 1901.'],
    [5, 'Vilken fågel har världens största vingspann?', 'Vandringsalbatrossen', 'Vingspannet kan bli omkring tre och en halv meter.'],
  ],
  'Rymden': [
    [1, 'Vad kallas ljusstrecket på himlen som man önskar sig något av?', 'Stjärnfall (meteor)', 'Det är oftast ett gruskorn som brinner upp i atmosfären.'],
    [1, 'Vilken planet är uppkallad efter kärlekens gudinna?', 'Venus', 'Venus är solsystemets varmaste planet, över 450 grader.'],
    [2, 'Vad hette hunden som skickades ut i rymden 1957?', 'Lajka', 'Hon var en gatuhund från Moskva.'],
    [2, 'Vilken planet ligger längst från solen?', 'Neptunus', 'Ett varv runt solen tar 165 år.'],
    [3, 'Vad heter rymdteleskopet som sköts upp på juldagen 2021?', 'James Webb', 'Spegeln är 6,5 meter bred och fick vikas ihop för att rymmas i raketen.'],
    [3, 'Vilken komet syns från jorden ungefär vart 76:e år?', 'Halleys komet', 'Den kommer tillbaka 2061.'],
    [3, 'Från vilken rymdfärd rapporterade besättningen till Houston att de hade problem?', 'Apollo 13', 'De använde månlandaren som livbåt på vägen hem.'],
    [4, 'Vem blev den första kvinnan i rymden, 1963?', 'Valentina Teresjkova', 'Hon är fortfarande den enda kvinnan som gjort en rymdfärd ensam.'],
    [4, 'Vad heter Saturnus största måne?', 'Titan', 'Titan har tjock atmosfär och sjöar av flytande metan.'],
    [4, 'Vilken stjärna är den ljusaste på natthimlen?', 'Sirius', 'Den kallas också Hundstjärnan, och därifrån kommer ordet hunddagar.'],
    [5, 'Vad heter solsystemets högsta vulkan, som ligger på Mars?', 'Olympus Mons', 'Den är ungefär två och en halv gånger så hög som Mount Everest.'],
    [5, 'Vad heter Mars två månar?', 'Phobos och Deimos', 'Namnen betyder skräck och fasa på grekiska.'],
  ],
  'Litteratur': [
    [1, 'Vilken träfigur får en längre näsa när han ljuger?', 'Pinocchio', 'Boken skrevs av italienaren Carlo Collodi på 1880-talet.'],
    [1, 'Vem skrev sagan om den fula ankungen?', 'H.C. Andersen', 'Hans födelsedag, den 2 april, är internationella barnboksdagen.'],
    [2, 'Vem skrev "Romeo och Julia"?', 'William Shakespeare', 'Julia är bara 13 år i pjäsen.'],
    [2, 'Vilken vampyr skapade Bram Stoker 1897?', 'Dracula', 'Stoker besökte aldrig Transsylvanien, där boken delvis utspelar sig.'],
    [3, 'Vem skapade detektiven Hercule Poirot?', 'Agatha Christie', 'När Poirot dog i den sista boken fick han en dödsruna i New York Times.'],
    [3, 'Vem skrev "Röda rummet"?', 'August Strindberg', 'Romanen från 1879 kallas ofta Sveriges första moderna roman.'],
    [3, 'Vem skrev "Stolthet och fördom"?', 'Jane Austen', 'Boken gavs först ut utan hennes namn, bara "av en dam".'],
    [4, 'Vem skrev "Den store Gatsby"?', 'F. Scott Fitzgerald', 'Boken sålde dåligt när den kom 1925.'],
    [4, 'Vem skrev "Förvandlingen", där en man vaknar som en insekt?', 'Franz Kafka', 'Han bad sin vän bränna alla manuskript, men vännen gav ut dem i stället.'],
    [4, 'Vem skrev "Doktor Glas"?', 'Hjalmar Söderberg', 'Romanen kom 1905 och utspelar sig under en het Stockholmssommar.'],
    [5, 'Vem skrev framtidsromanen "Kallocain"?', 'Karin Boye', 'Kallocain är ett sanningsserum. Boken kom 1940, före Orwells "1984".'],
    [5, 'Vem skrev "Den gudomliga komedin"?', 'Dante Alighieri', 'Dikten handlar om en resa genom helvetet, skärselden och paradiset.'],
  ],
  'Kroppen': [
    [1, 'Vilka organ andas vi med?', 'Lungorna', 'Den vänstra lungan är lite mindre för att hjärtat ska få plats.'],
    [1, 'Hur många sinnen brukar man säga att människan har?', 'Fem', 'I verkligheten har vi fler, till exempel balans och smärta.'],
    [1, 'Vilket vitamin finns det mycket av i apelsiner?', 'C-vitamin', 'Paprika innehåller faktiskt mer än apelsin.'],
    [2, 'Vilket organ bryter ner alkohol?', 'Levern', 'Levern kan växa ut igen även om en stor del tas bort.'],
    [2, 'Var i kroppen sitter meniskerna?', 'I knäna', 'De fungerar som stötdämpare mellan lårbenet och skenbenet.'],
    [3, 'Vad heter kroppens största blodkärl?', 'Aortan (stora kroppspulsådern)', 'Den är ungefär lika tjock som en tumme.'],
    [3, 'Vad heter hinnan längst bak i ögat som fångar upp bilden?', 'Näthinnan', 'Bilden hamnar upp och ner, men hjärnan vänder den rätt.'],
    [4, 'Vad heter muskeln under lungorna som vi andas med?', 'Diafragman (mellangärdet)', 'Hicka beror på att den krampar.'],
    [4, 'Vilket hormon får hjärtat att rusa när man blir rädd och finns i allergipennor?', 'Adrenalin', 'Det bildas i binjurarna, som sitter ovanpå njurarna.'],
    [5, 'Hur många par revben har en människa normalt?', '12', 'Män och kvinnor har lika många.'],
    [5, 'Vad heter de två benen i underarmen?', 'Strålbenet och armbågsbenet', 'Strålbenet vrider sig runt armbågsbenet när man vänder på handen.'],
  ],
  'Teknik & prylar': [
    [1, 'Vad heter Microsofts kalkylprogram?', 'Excel', 'Det kom först till Apples datorer, 1985.'],
    [1, 'Vad står förkortningen AI för?', 'Artificiell intelligens', 'Begreppet myntades inför en konferens i USA 1956.'],
    [1, 'Vad kallas maskinen som bygger föremål lager för lager i plast?', '3D-skrivare', 'Man har skrivit ut allt från tandskenor till hela hus.'],
    [2, 'Vad heter Googles operativsystem för mobiler?', 'Android', 'De första versionerna var uppkallade efter sötsaker, som Cupcake och Donut.'],
    [2, 'Vilket finskt företag gjorde den tåliga mobilen 3310?', 'Nokia', 'Företaget började med pappersmassa på 1860-talet.'],
    [2, 'Vad kallas datorns "hjärna", som förkortas CPU?', 'Processorn', 'En modern processor har miljarder transistorer.'],
    [3, 'Vilket djur är maskot för operativsystemet Linux?', 'En pingvin', 'Pingvinen heter Tux, och Linux skapades av finlandssvensken Linus Torvalds.'],
    [3, 'Vilket företag gör grafikkorten Geforce?', 'Nvidia', 'Företagets chef Jensen Huang känns igen på sin svarta skinnjacka.'],
    [3, 'Vilken amerikansk uppfinnare fick patent på en glödlampa 1880?', 'Thomas Edison', 'Han fick över tusen patent under sitt liv.'],
    [4, 'Vilken brittisk matematiker hjälpte till att knäcka Enigma och har gett namn åt ett AI-test?', 'Alan Turing', 'Han finns på den brittiska 50-pundssedeln.'],
    [4, 'Vad står förkortningen PDF för?', 'Portable Document Format', 'Formatet togs fram av Adobe och kom 1993.'],
    [5, 'Vad kallas regeln att antalet transistorer på ett chip fördubblas ungefär vartannat år?', 'Moores lag', 'Gordon Moore var med och grundade Intel.'],
    [5, 'Vilket företag sålde den första handhållna mobiltelefonen, på 1980-talet?', 'Motorola', 'DynaTAC vägde nästan ett kilo och räckte till ungefär en halvtimmes samtal.'],
  ],
  'Appar & internet': [
    [1, 'Vad kallas skräppost med ett engelskt ord?', 'Spam', 'Ordet kommer från en sketch av Monty Python om konserverat kött.'],
    [1, 'Vad heter Googles webbläsare?', 'Chrome', 'Chrome kom 2008 och är i dag världens mest använda webbläsare.'],
    [2, 'Vilken app säljer överbliven mat från butiker och kaféer i påsar till lågt pris?', 'Too Good To Go', 'Appen startades i Danmark 2015.'],
    [2, 'Vilken svensk annonssajt för begagnade saker startade i Skåne 1996?', 'Blocket', 'Sajten har fått ge namn åt uttrycket "ett blocketfynd".'],
    [2, 'Vilket program för videomöten blev ett ord på allas läppar under pandemin 2020?', 'Zoom', 'Företaget grundades av Eric Yuan, som tidigare arbetade med konkurrenten Webex.'],
    [3, 'Vad kallas det när bedragare lurar av folk lösenord med falska mejl?', 'Phishing (nätfiske)', 'Ordet är en lek med engelskans "fishing", att fiska.'],
    [3, 'Vilken app för begagnade kläder startades i Litauen?', 'Vinted', 'Den började med att grundaren hade för många kläder inför en flytt.'],
    [3, 'Vilket nätforum har den lilla utomjordingen Snoo som maskot?', 'Reddit', 'Forumet är uppdelat i underforum som kallas subreddits.'],
    [4, 'Vilken sökmotor har en anka som logga och lovar att inte spåra användarna?', 'DuckDuckGo', 'Namnet kommer från den amerikanska barnleken "duck, duck, goose".'],
    [4, 'Vilket önationsnamn har gett internetadresser som slutar på ".tv"?', 'Tuvalu', 'Landet tjänar stora pengar varje år på att hyra ut adresserna.'],
    [5, 'Vad hette nätverket från 1969 som var internets föregångare?', 'Arpanet', 'Det första meddelandet skulle vara "login", men systemet kraschade efter "lo".'],
    [5, 'Vad står förkortningen URL för?', 'Uniform Resource Locator', 'Det är helt enkelt adressen till en webbsida.'],
  ],
  'Streaming & serier': [
    [1, 'Vad heter Addams-dottern som har en egen Netflix-serie sedan 2022?', 'Wednesday', 'Jenna Ortega hittade på seriens berömda dans själv.'],
    [1, 'I vilket tv-program tävlar hobbybagare om att bli landets bästa?', 'Hela Sverige bakar', 'Förlagan är brittiska "The Great British Bake Off".'],
    [2, 'I vilken spansk serie bär rånarna röda overaller och Dalímasker?', 'La casa de papel (Money Heist)', 'Alla i ligan har fått sina täcknamn efter städer.'],
    [2, 'I vilken Netflix-serie skvallrar Lady Whistledown om societeten i London?', 'Bridgerton', 'I den engelska versionen är det Julie Andrews som är Lady Whistledowns röst.'],
    [2, 'I vilken serie arbetar alla på pappersföretaget Dunder Mifflin?', 'The Office', 'Den amerikanska serien bygger på en brittisk förlaga av Ricky Gervais.'],
    [3, 'I vilken Star Wars-serie finns figuren som kallas Baby Yoda?', 'The Mandalorian', 'Figuren heter egentligen Grogu.'],
    [3, 'I vilken svensk komediserie bor Alex och Anna granne med Fredde i Saltsjöbaden?', 'Solsidan', 'Felix Herngren har varit med och skapat serien och spelar själv Alex.'],
    [3, 'Vad heter den danska serien om statsministern Birgitte Nyborg?', 'Borgen', '"Borgen" är vad danskarna kallar Christiansborgs slott, där det danska parlamentet sitter.'],
    [4, 'Vilken skådespelare är Sherlock i BBC:s moderna serie från 2010?', 'Benedict Cumberbatch', 'Doktor Watson spelas av Martin Freeman.'],
    [4, 'Vilken serie handlar om reklambranschen i New York på 1960-talet, med Don Draper?', 'Mad Men', 'Namnet syftar på Madison Avenue, där reklambyråerna låg.'],
    [4, 'Vilken serie handlar om maffiabossen Tony i New Jersey?', 'The Sopranos', 'Seriens tvärklippta slut diskuteras fortfarande.'],
    [5, 'Vem skrev och spelade huvudrollen i "Fleabag"?', 'Phoebe Waller-Bridge', 'Serien började som en monolog på en teaterfestival i Edinburgh.'],
    [5, 'Vad heter kemiläraren Walter Whites svåger som arbetar med narkotikabrott?', 'Hank Schrader', 'Han samlar på mineraler, inte stenar, som han själv påpekar.'],
  ],
  'Spel & gaming': [
    [2, 'Vad heter det gröna monstret som smyger fram och exploderar i Minecraft?', 'Creeper', 'Figuren kom till av misstag, när en gris fick fel mått och blev hög i stället för lång.'],
    [2, 'Vilket företag köpte Minecraft 2014?', 'Microsoft', 'Priset var 2,5 miljarder dollar.'],
    [3, 'Vad heter den heta lavavärlden som man når genom en portal i Minecraft?', 'Nether', 'Portalen byggs av obsidian, som bildas när vatten möter lava.'],
    [4, 'Vilket odjur räknas som slutstriden i Minecraft?', 'Enderdraken', 'När den besegras visas en lång dikt på skärmen.'],
    [5, 'Vilket material blev starkare än diamant när Minecraft uppdaterades 2020?', 'Netherit', 'Föremål av netherit flyter i lava i stället för att brinna upp.'],
    [1, 'Vad heter Marios gröna dinosaurie?', 'Yoshi', 'Yoshi dök först upp i "Super Mario World" 1990.'],
    [1, 'I vilken spelserie bygger man hus och styr vardagen för små människor?', 'The Sims', 'Figurerna pratar ett påhittat språk som heter simlish.'],
    [2, 'Vilken apa kastade tunnor på Mario i ett arkadspel från 1981?', 'Donkey Kong', 'Kvinnan som Mario räddade hette från början bara "Lady" och blev sedan Pauline.'],
    [2, 'Vilken Nintendo-konsol från 2006 styrdes genom att man viftade med handkontrollen?', 'Wii', 'Nintendo fick lämna ut kraftigare handledsband sedan kontroller flugit in i tv-apparater.'],
    [3, 'Vad heter Nintendos lilla rosa figur som suger i sig sina fiender?', 'Kirby', 'Han fick namn efter en advokat som hjälpt Nintendo i en rättstvist.'],
    [3, 'I vilken spelserie är man lönnmördare i historiska miljöer, bland annat som Ezio i Italien?', 'Assassin\'s Creed', 'Efter branden i Notre-Dame lyftes spelets modell av kyrkan fram i medierna.'],
    [3, 'I vilket spel ärver man en nedgången bondgård och börjar odla?', 'Stardew Valley', 'Hela spelet gjordes av en enda person, Eric Barone, på drygt fyra år.'],
    [4, 'Vilket svenskt företag ger ut strategispelen "Europa Universalis" och "Crusader Kings"?', 'Paradox Interactive', 'Företaget har sitt ursprung i ett företag som gjorde bräd- och rollspel.'],
    [4, 'Vilket företag gjorde "Half-Life" och driver spelbutiken Steam?', 'Valve', 'Företaget grundades av två tidigare Microsoft-anställda.'],
    [4, 'Vilket tennisliknande spel från 1972 blev den första stora arkadsuccén?', 'Pong', 'Det gjordes av Atari, och den första maskinen testades på en bar i Kalifornien.'],
    [5, 'Vad heter det röda spöket i Pac-Man?', 'Blinky', 'De andra heter Pinky, Inky och Clyde.'],
    [5, 'Vad hette datorn från 1982 som blev en av världens mest sålda hemdatorer?', 'Commodore 64', 'Siffran 64 står för datorns minne: 64 kilobyte.'],
  ],
  'Mat & trender': [
    [1, 'Vad kallas en måltid som är en blandning av frukost och lunch?', 'Brunch', 'Ordet användes i England redan i slutet av 1800-talet.'],
    [1, 'Vad kallas chokladen med pistagekräm och krispig deg som blev en dille 2024?', 'Dubaichoklad', 'Den krispiga degen heter kadayif och används i mellanösterns bakverk.'],
    [2, 'Vad heter den japanska nudelsoppan som ofta serveras med fläsk och ägg?', 'Ramen', 'Snabbnudlar uppfanns i Japan 1958.'],
    [2, 'Vilken drink görs av vodka, kaffelikör och espresso?', 'Espresso martini', 'Den sägs ha skapats i London på 1980-talet.'],
    [2, 'Vilken grönsak river man ofta som ersättning för ris?', 'Blomkål', 'Blomkål, broccoli och grönkål är alla samma växtart.'],
    [3, 'Vad är edamame?', 'Omogna sojabönor', 'Man äter bönorna men inte skidan.'],
    [3, 'Vad kallas jästblandningen av mjöl och vatten som man matar och bakar bröd på?', 'Surdeg (surdegsgrund)', 'Hållen vid liv kan en surdeg bli hur gammal som helst.'],
    [4, 'Vad kallas det på en sushirestaurang när kocken bestämmer vad man får?', 'Omakase', 'Ordet betyder ungefär "jag överlåter det åt dig".'],
    [4, 'Vad heter kryddblandningen från Mellanöstern med timjan, sesam och sumak?', 'Za\'atar', 'Den äts ofta på bröd med olivolja.'],
    [5, 'Vad görs seitan av?', 'Vetegluten', 'Buddhistiska munkar i Kina har ätit det i över tusen år.'],
    [5, 'Vad kallas de kinesiska dumplingsen som har soppa inuti?', 'Xiao long bao', 'Soppan läggs i som gelé och smälter när de ångas.'],
  ],
  'Musik idag': [
    [1, 'Vilken grupp från Österbotten vann Melodifestivalen 2025 med "Bara bada bastu"?', 'KAJ', 'De tävlade för Sverige men kommer från Vörå i Finland.'],
    [1, 'Vilken artist släppte "Flowers" 2023?', 'Miley Cyrus', 'Hon blev känd som barn i Disneyserien "Hannah Montana".'],
    [1, 'Vilken kanadensisk sångare slog igenom som tonåring med "Baby"?', 'Justin Bieber', 'Han upptäcktes genom klipp som hans mamma hade lagt ut på Youtube.'],
    [2, 'Vem sjöng sommarhiten "Espresso" 2024?', 'Sabrina Carpenter', 'Hon började som skådespelare i Disneyserien "Girl Meets World".'],
    [2, 'Vem släppte countryalbumet "Cowboy Carter" 2024?', 'Beyoncé', 'Skivan gav henne en Grammy för årets album.'],
    [3, 'Vilket italienskt rockband vann Eurovision 2021?', 'Måneskin', 'Bandnamnet är danska, eftersom basisten är halvdansk.'],
    [3, 'Vilken irländare sjöng "Take Me to Church"?', 'Hozier', 'Han heter Andrew Hozier-Byrne.'],
    [3, 'Vilken artist heter egentligen Stefani Germanotta?', 'Lady Gaga', 'Artistnamnet kommer från Queens låt "Radio Ga Ga".'],
    [4, 'Vilken nyzeeländsk artist fick en världshit med "Royals" när hon var 16 år?', 'Lorde', 'Hon tog namnet för att hon var fascinerad av kungligheter.'],
    [4, 'Vem sjöng "Espresso Macchiato" för Estland i Eurovision 2025?', 'Tommy Cash', 'Låten retade en del italienare men kom trea i tävlingen.'],
    [4, 'Vilken puertoricansk artist gjorde albumet "Debí Tirar Más Fotos"?', 'Bad Bunny', 'Namnet kommer från ett barndomsfoto där han ser sur ut i en kanindräkt.'],
    [5, 'Vilken artist heter egentligen Peter Hernandez?', 'Bruno Mars', 'Han uppträdde som liten Elvisimitatör på Hawaii.'],
    [5, 'Vilket band består av tecknade figurer och skapades av Damon Albarn och Jamie Hewlett?', 'Gorillaz', 'De fyra figurerna heter 2-D, Murdoc, Noodle och Russel.'],
  ],
  'Vardagsteknik': [
    [1, 'Vad kallas dammsugaren som kör runt av sig själv?', 'Robotdammsugare', 'Svenska Electrolux Trilobite var en av de första som såldes, 2001.'],
    [1, 'Vad heter Apples små trådlösa hörlurar?', 'Airpods', 'De kom 2016, samma år som Apple tog bort hörlursuttaget på Iphone.'],
    [2, 'Vilken sorts spishäll värmer bara när det står en kastrull på den?', 'Induktionshäll', 'Kastrullen måste vara magnetisk i botten.'],
    [2, 'Vad kallas glasögon eller hjälmar som visar en påhittad värld, förkortat VR?', 'Virtual reality (virtuell verklighet)', 'De första VR-hjälmarna byggdes redan på 1960-talet.'],
    [3, 'Vilken säkring i elcentralen skyddar människor mot farliga stötar?', 'Jordfelsbrytaren', 'Den bryter strömmen på några hundradels sekunder.'],
    [3, 'Vilken enhet mäts elförbrukningen i på elräkningen?', 'Kilowattimmar (kWh)', 'En kilowattimme räcker till ungefär en timmes dammsugning.'],
    [3, 'Vad kallas maskinen som hämtar värme ur luft, berg eller mark?', 'Värmepump', 'Den fungerar som ett kylskåp baklänges.'],
    [4, 'Hur många volt är det i ett vanligt svenskt vägguttag?', '230', 'I USA är det ungefär 120 volt.'],
    [4, 'Vad heter apparaten som gör om solcellernas likström till växelström?', 'Växelriktare (inverter)', 'Nästan all elektronik gör sedan om växelströmmen till likström igen.'],
    [4, 'Vad heter den trådlösa tekniken för smarta hem som är uppkallad efter binas dans?', 'Zigbee', 'Namnet syftar på sicksackrörelsen när bin berättar var det finns mat.'],
    [5, 'Vad står SIM för i simkort?', 'Subscriber Identity Module', 'De allra första simkorten var lika stora som ett kreditkort.'],
    [5, 'Vilken frekvens har växelströmmen i Sverige?', '50 hertz', 'Strömmen byter riktning hundra gånger i sekunden.'],
  ],
  'Hudvård och smink': [
    [1, 'Vilken grönsak lägger man på ögonen i den klassiska ansiktsbehandlingen?', 'Gurka', 'Det är mest kylan och vattnet som gör nytta mot svullnad.'],
    [1, 'Vad smörjer man på läpparna när de är torra?', 'Cerat (läppbalsam)', 'Läpparna har inga egna talgkörtlar och blir därför lätt torra.'],
    [1, 'Vilket verktyg plockar man ögonbrynen med?', 'Pincett', 'Pincetter användes redan i det gamla Egypten.'],
    [2, 'Vad kallas färgen man lägger på ögonlocken?', 'Ögonskugga', 'I forntidens Egypten användes krossad malakit som grön ögonskugga.'],
    [2, 'Vad heter tekniken att skugga ansiktet så att kindbenen syns mer?', 'Contouring', 'Den användes först av skådespelare på teaterscener.'],
    [3, 'Vilket ämne ger huden och håret deras färg?', 'Melanin', 'Det är också melaninet som gör att man blir brun av solen.'],
    [3, 'Vilket vitamin kallas också askorbinsyra?', 'C-vitamin', 'Namnet betyder ungefär "mot skörbjugg".'],
    [4, 'Vad heter hudens yttersta lager?', 'Överhuden (epidermis)', 'Hela överhuden byts ut på ungefär en månad.'],
    [4, 'Vilken hudsjukdom ger röda, fjällande fläckar, ofta på armbågar och knän?', 'Psoriasis', 'Den smittar inte. Omkring två till tre procent av svenskarna har den.'],
    [5, 'Vilket mjukt mineral har länge använts i puder?', 'Talk', 'Talk är mjukast av alla på Mohs hårdhetsskala.'],
    [5, 'Vad står BB för i BB-cream?', 'Blemish balm (ibland beauty balm)', 'Den togs fram av en tysk hudläkare och blev sedan stor i Sydkorea.'],
  ],
  'Melodifestivalen': [
    [1, 'Vilket tv-bolag arrangerar Melodifestivalen?', 'SVT', 'Den första svenska tävlingen hölls 1958.'],
    [1, 'Vilket är det högsta poängtal ett land kan ge en låt i Eurovision från juryn?', '12', 'Därefter kommer tio, åtta och sedan nedåt till ett.'],
    [2, 'Med vilken låt vann Carola Eurovision 1991?', 'Fångad av en stormvind', 'Hon hamnade på samma poäng som Frankrike men hade fler tiopoängare.'],
    [2, 'Vem vann 2011 med "Popular"?', 'Eric Saade', 'Han kom trea i Eurovision.'],
    [2, 'Vem vann 2018 med "Dance You Off"?', 'Benjamin Ingrosso', 'Han är son till Pernilla Wahlgren och Emilio Ingrosso.'],
    [3, 'Vem vann 2016 med "If I Were Sorry", bara 17 år gammal?', 'Frans', 'Han blev känd redan som sjuåring med fotbollslåten "Who\'s da Man".'],
    [3, 'Vem vann 2019 med "Too Late for Love"?', 'John Lundvik', 'Han var också med och skrev Storbritanniens bidrag samma år.'],
    [3, 'Vilken trio vann 2020 med "Move" men fick aldrig tävla i Eurovision?', 'The Mamas', 'Eurovision ställdes in på grund av pandemin.'],
    [4, 'Vem vann 2021 med "Voices"?', 'Tusse', 'Han kom till Sverige som barn, på flykt från Kongo.'],
    [4, 'Vem vann 2017 med "I Can\'t Go On"?', 'Robin Bengtsson', 'Artisterna dansade på löpband under låten.'],
    [4, 'Vem vann 2022 med "Hold Me Closer"?', 'Cornelia Jakobs', 'Hon var tidigare med i tjejgruppen Love Generation.'],
    [5, 'Vem vann 1978 med "Det blir alltid värre framåt natten"?', 'Björn Skifs', 'Han ville sjunga på engelska i Eurovision, men det var inte tillåtet det året.'],
    [5, 'Vem vann 2013 med "You"?', 'Robin Stjernberg', 'Han var den första vinnaren som gått till final genom andra chansen.'],
    [5, 'Vem vann 2010 med "This Is My Life"?', 'Anna Bergendahl', 'Hon missade finalen i Eurovision, vilket aldrig hade hänt Sverige förut.'],
  ],
  'Båtliv': [
    [1, 'I vilken enhet mäter man en båts fart?', 'Knop', 'Förr mätte man farten med en lina med knutar som löpte ut i vattnet.'],
    [1, 'Vad kallas en hamn med bryggplatser för fritidsbåtar?', 'Marina (småbåtshamn)', 'I Sverige finns flera hundra tusen fritidsbåtar.'],
    [2, 'Vad kallas den sida av båten eller ön dit vinden inte når?', 'Lä (läsidan)', 'Motsatsen kallas lovart.'],
    [2, 'Vilket instrument visar hur djupt det är under båten?', 'Ekolod', 'Det skickar ner ljud och mäter hur lång tid ekot tar.'],
    [2, 'Vilken ideell organisation räddar människor till sjöss i Sverige?', 'Sjöräddningssällskapet', 'Den grundades 1907 och drivs till stor del av frivilliga.'],
    [3, 'Vad heter handtaget man styr en mindre segelbåt med?', 'Rorkult', 'Man för den åt motsatt håll mot dit man vill svänga.'],
    [3, 'Hur många meter är en sjömil?', '1 852 meter', 'Den motsvarar en bågminut längs jordens yta.'],
    [3, 'Vad heter det stora, ofta färgglada segel som används i medvind?', 'Spinnaker', 'Namnet sägs komma från en båt som hette Sphinx.'],
    [4, 'Vad kallas det när en segelbåt vänder med aktern genom vinden?', 'Gipp', 'Bommen kan slå över med stor kraft, så håll ner huvudet.'],
    [4, 'Vad kallas repen som man reglerar seglens vinkel med?', 'Skot', 'Repen som man hissar seglen med heter fall.'],
    [5, 'Hur många meter per sekund måste det blåsa för att kallas storm?', '24,5', 'Orkan räknas från 32,7 meter per sekund.'],
    [5, 'Vad kallas hållaren på relingen som åran vilar i?', 'Årtull (årklyka)', 'Årorna sitter mellan två pinnar eller i en metallklyka som kan vridas.'],
  ],
  'Beauty': [
    [1, 'Vad använder man en plattång till?', 'Att göra håret rakt', 'Många lockar också håret med den.'],
    [1, 'Vad kallas behandling av fötter och tånaglar?', 'Pedikyr', '"Ped" kommer från latinets ord för fot, och manikyr från hand.'],
    [2, 'Vad kallas behandlingen som gör håret lockigt i flera månader?', 'Permanent', 'De första permanentmaskinerna såg ut som taklampor med sladdar i håret.'],
    [2, 'Vad kallas löshår som fästs i det egna håret?', 'Extensions (hårförlängning)', 'Romarinnorna bar löshår redan för två tusen år sedan.'],
    [3, 'Vilket ämne sprutas in för att släta ut rynkor och är egentligen ett starkt nervgift?', 'Botox (botulinumtoxin)', 'Det användes först som medicin mot skelning.'],
    [3, 'Vilket växtfärgämne används till tillfälliga tatueringar och hårfärg?', 'Henna', 'I Indien målas brudens händer med henna före bröllopet.'],
    [4, 'Vad kallas doften man känner allra först i en parfym?', 'Toppnoten', 'Sedan kommer hjärtnoten och till sist basnoten.'],
    [4, 'Vilket svenskt skönhetsföretag grundades 1967 av bröderna af Jochnick?', 'Oriflame', 'De började med att sälja hemma hos kunderna.'],
    [4, 'Vilken supermodell är känd för skönhetsfläcken ovanför läppen?', 'Cindy Crawford', 'Som liten ville hon ta bort den för att hon blev retad.'],
    [5, 'Vilken fransk stad kallas parfymens huvudstad?', 'Grasse', 'Där odlas jasmin och rosor till några av världens mest kända parfymer.'],
    [5, 'Vilken brittisk frisör blev känd för 1960-talets korta geometriska frisyrer?', 'Vidal Sassoon', 'Han klippte Mia Farrow inför filmen "Rosemarys baby".'],
  ],
  'Sport & fritid': [
    [1, 'Hur många käglor står uppställda i bowling?', 'Tio', 'Slår man ner alla på första klotet kallas det strike.'],
    [1, 'Vilken gul svamp kallas "skogens guld"?', 'Kantarellen', 'Den har åsar under hatten i stället för skivor.'],
    [1, 'Vilken sport går ut på att kasta en frisbee i en korg med kedjor?', 'Discgolf (frisbeegolf)', 'Sverige har hundratals banor, och många är gratis.'],
    [2, 'I vilket kastspel ska man välta kungen sist?', 'Kubb', 'VM i kubb hålls på Gotland.'],
    [2, 'Vilken färg har de svåraste skidbackarna i Sverige?', 'Svart', 'Ordningen är grön, blå, röd och svart.'],
    [2, 'I vilket trädgårdsspel slår man klot genom små bågar?', 'Krocket', 'Sporten var med på OS i Paris 1900.'],
    [3, 'Vilka fyra lopp ingår i En svensk klassiker?', 'Vasaloppet, Vätternrundan, Vansbrosimningen och Lidingöloppet', 'Man har tolv månader på sig att klara alla fyra.'],
    [3, 'Vad kallas platserna man ska hitta till i orientering?', 'Kontroller', 'Skärmarna är orange och vita.'],
    [4, 'Vilken japansk kampsport har ett namn som betyder "den mjuka vägen"?', 'Judo', 'Sporten skapades av Jigoro Kano 1882.'],
    [4, 'Hur många poäng kan man som mest få med en enda dartpil?', '60', 'Det får man på trippel 20, inte mitt i prick som ger 50.'],
    [5, 'Hur många poäng ger en perfekt serie i bowling?', '300', 'Det kräver tolv strikar i rad.'],
    [5, 'Vilken gren avslutar tiokampen?', '1 500 meter', 'Tävlingen pågår i två dagar med fem grenar varje dag.'],
  ],
  'Sociala medier': [
    [1, 'Vad kallas en bild man tar av sig själv med mobilen?', 'Selfie', 'Ordet blev årets ord i Oxfords ordbok 2013.'],
    [1, 'Vad kallas en person som tjänar pengar på sina följare i sociala medier?', 'Influerare (influencer)', 'Reklam i inlägg måste märkas tydligt enligt svensk lag.'],
    [1, 'Vad kallas det att sluta svara någon helt utan förklaring?', 'Att ghosta', 'Ordet kommer från engelskans ord för spöke.'],
    [2, 'Vilket företag äger Facebook och Instagram?', 'Meta', 'Företaget bytte namn 2021.'],
    [2, 'Vad betyder det att skicka ett "DM"?', 'Att skicka ett direktmeddelande (privat)', '"Slide into the DMs" betyder att börja skriva privat med någon.'],
    [3, 'Vilken amerikansk youtuber heter Jimmy Donaldson och har flest prenumeranter?', 'MrBeast', 'Ett av hans första viralklipp var när han räknade till 100 000.'],
    [3, 'Vad heter Metas konkurrent till Twitter som kom 2023?', 'Threads', 'Appen fick 100 miljoner användare på fem dagar.'],
    [4, 'Vad står förkortningen FOMO för?', 'Fear of missing out (rädslan att missa något)', 'Motsatsen kallas JOMO, glädjen i att missa något.'],
    [4, 'Vad betyder TL;DR?', 'Too long; didn\'t read (för långt, läste inte)', 'Det skrivs ofta före en kort sammanfattning.'],
    [5, 'Vad föreställde bilden som 2019 blev Instagrams mest gillade?', 'Ett ägg', 'Den slog en bild på Kylie Jenners nyfödda dotter.'],
    [5, 'Vilket djur är symbol för nätverket Bluesky?', 'En fjäril', 'Nätverket startade som ett projekt inom Twitter.'],
  ],
  'Bilar': [
    [1, 'Vilket italienskt bilmärke har en svart stegrande häst som märke?', 'Ferrari', 'Hästen satt från början på ett flygplan i första världskriget.'],
    [1, 'Vilket bilmärke från München har en rund logga i blått och vitt?', 'BMW', 'Färgerna kommer från Bayerns flagga, inte från en propeller som många tror.'],
    [1, 'Vilket märke gör modellerna Golf, Polo och Passat?', 'Volkswagen', 'Namnet betyder "folkvagn".'],
    [2, 'Vilket franskt bilmärke har ett lejon som logga?', 'Peugeot', 'Familjen Peugeot gjorde sågblad och pepparkvarnar långt före bilar.'],
    [2, 'Från vilket land kommer bilmärkena Hyundai och Kia?', 'Sydkorea', 'Hyundai betyder ungefär "modern tid".'],
    [3, 'Vad betyder det latinska ordet "volvo"?', 'Jag rullar', 'Namnet var från början tänkt för ett kullager.'],
    [3, 'Vilket rumänskt märke gör modellerna Sandero och Duster?', 'Dacia', 'Dacia var romarnas namn på området där Rumänien ligger.'],
    [3, 'Vilken bil började tillverkas på löpande band av Henry Ford 1913?', 'T-Forden', 'Som snabbast tog det bara en och en halv timme att bygga en.'],
    [4, 'Vem fick 1886 patent på det som räknas som världens första bil?', 'Karl Benz', 'Hans fru Bertha gjorde den första långresan, utan att fråga honom.'],
    [4, 'Vilken Volvomodell körde "Helgonet" på tv?', 'P1800', 'En amerikan körde sin P1800 nästan 500 000 mil, vilket är världsrekord.'],
    [4, 'Vad gör ett ABS-system?', 'Hindrar att hjulen låser sig vid bromsning', 'Man känner det som ett hackande i bromspedalen.'],
    [5, 'Vilket lands bilar har landsbeteckningen CH?', 'Schweiz', 'Det står för Confoederatio Helvetica, landets latinska namn.'],
    [5, 'Hur djupt mönster måste vinterdäck minst ha på en personbil i Sverige?', '3 millimeter', 'För sommardäck räcker det med 1,6 millimeter.'],
  ],
  'Jul & högtider': [
    [1, 'Vad heter tomtens ren med röd näsa?', 'Rudolf', 'Han hittades på 1939 till en reklambok för ett varuhus.'],
    [1, 'Vilken högtid firar man när barn klär ut sig till påskkärringar?', 'Påsk', 'Enligt folktron flög häxorna till Blåkulla på skärtorsdagen.'],
    [1, 'Vad firar vi den 6 juni?', 'Sveriges nationaldag', 'Dagen blev röd först 2005.'],
    [2, 'Vilken svensk stad har en jättestor halmbock som ofta brinner ner?', 'Gävle', 'Den första bocken byggdes 1966 och brann på nyårsafton.'],
    [2, 'Vilket datum firas Lucia?', '13 december', 'Förr trodde man att det var årets längsta natt.'],
    [2, 'I vilket land firar man Thanksgiving den fjärde torsdagen i november?', 'USA', 'Kanada firar också, men redan i oktober.'],
    [3, 'Vilken dag dansas julgranen ut enligt traditionen?', 'Tjugondag Knut (13 januari)', 'I andra länder slutar julen redan på trettondagen.'],
    [3, 'Vad heter den mexikanska högtiden då man minns sina döda med dödskallar av socker?', 'De dödas dag', 'Den firas i början av november och är en glad fest.'],
    [3, 'Vilka tre gåvor hade de vise männen med sig?', 'Guld, rökelse och myrra', 'Bibeln säger faktiskt inte hur många männen var.'],
    [3, 'Vem skrev berättelsen om snåljåpen Scrooge?', 'Charles Dickens', '"En julsaga" skrevs på sex veckor 1843.'],
    [4, 'Vem skrev dikten som börjar "Midvinternattens köld är hård"?', 'Viktor Rydberg', 'Dikten heter "Tomten" och kom 1881.'],
    [4, 'Vilken fisk är det i Janssons frestelse?', 'Skarpsill (säljs som ansjovis)', 'Riktig sardell är en helt annan fisk.'],
    [5, 'Vilken stad skänker varje år en julgran till Trafalgar Square i London?', 'Oslo', 'Det är ett tack för hjälpen under andra världskriget.'],
    [5, 'Hur många jultomtar har Island enligt traditionen?', '13', 'De kommer en efter en och har namn som Dörrsmällaren och Korvslukaren.'],
  ],
  'Loggor & varumärken': [
    [1, 'Vilket sportmärke har en "swoosh" som logga?', 'Nike', 'Studenten som ritade den fick 35 dollar.'],
    [1, 'Vilken hamburgerkedja har gyllene bågar?', 'McDonald\'s', 'Den första i Sverige öppnade på Kungsgatan i Stockholm 1973.'],
    [1, 'Vilket sportmärke är känt för tre ränder?', 'Adidas', 'Företaget köpte ränderna av ett finskt skomärke efter kriget.'],
    [2, 'Vilken leksak har ett namn som kommer från danskans "lek gott"?', 'Lego', 'Två klossar med åtta knoppar kan sättas ihop på 24 olika sätt.'],
    [2, 'Vilken trekantig schweizisk choklad har haft ett berg på förpackningen?', 'Toblerone', 'I bilden av berget fanns en gömd björn.'],
    [2, 'Vilket godismärke är mest känt för sina guldbjörnar?', 'Haribo', 'Namnet står för Hans Riegel, Bonn.'],
    [2, 'Vilken energidryck "ger dig vingar"?', 'Red Bull', 'Förebilden var en thailändsk dryck för lastbilschaufförer.'],
    [3, 'Vilken kaffekedja har en sjöjungfru som logga?', 'Starbucks', 'Namnet kommer från styrmannen i boken "Moby Dick".'],
    [3, 'Vilket klädmärke har en grön krokodil?', 'Lacoste', 'René Lacoste var tennisstjärna och kallades krokodilen.'],
    [3, 'Vilket schweiziskt klockmärke har en krona som symbol?', 'Rolex', 'Företaget grundades faktiskt i London.'],
    [4, 'Från vilket land kommer klädkedjan Zara?', 'Spanien', 'Den första butiken öppnade i La Coruña 1975.'],
    [4, 'I vilket land har Red Bull sitt huvudkontor?', 'Österrike', 'Det ligger i Fuschl am See utanför Salzburg.'],
    [4, 'Vilka två bröder från samma tyska stad grundade var sitt sportmärke efter ett gräl?', 'Adolf och Rudolf Dassler (Adidas och Puma)', 'Staden Herzogenaurach var delad mellan de två märkena i årtionden.'],
    [5, 'Vilket tv-spelsföretag började med att göra spelkort 1889?', 'Nintendo', 'Företaget har också drivit taxi och sålt snabbris.'],
    [5, 'Vad hette Nike innan företaget bytte namn 1971?', 'Blue Ribbon Sports', 'Först sålde de japanska skor ur bagageluckan på en bil.'],
  ],
  'Resor & semester': [
    [1, 'Vilken ögrupp hör Teneriffa och Gran Canaria till?', 'Kanarieöarna', 'Namnet kommer troligen av latinets ord för hund, inte av kanariefåglar.'],
    [1, 'Vad heter valutan i Storbritannien?', 'Pund', 'Det är världens äldsta valuta som fortfarande används.'],
    [1, 'Vad kallas det kända klocktornet vid parlamentet i London?', 'Big Ben', 'Egentligen är Big Ben namnet på klockan inuti tornet.'],
    [2, 'Vad heter Mallorcas huvudstad?', 'Palma', 'Katedralen La Seu ligger precis vid havet.'],
    [2, 'Vad heter Köpenhamns flygplats?', 'Kastrup', 'Man tar sig dit med tåg från Malmö på ungefär 20 minuter.'],
    [2, 'Vad heter valutan i Japan?', 'Yen', 'Ordet betyder "rund".'],
    [3, 'Vilken grekisk ö är känd för vita hus, blå kupoler och solnedgången i Oia?', 'Santorini', 'Ön är resterna av en jättelik vulkan.'],
    [3, 'Vad kallas Londons tunnelbana i folkmun?', 'The Tube', 'Den öppnade 1863 och är världens äldsta tunnelbana.'],
    [3, 'Vad heter valutan i Thailand?', 'Baht', 'En baht delas in i 100 satang.'],
    [4, 'Vilken kroatisk stad med ringmur var Kings Landing i Game of Thrones?', 'Dubrovnik', 'Staden har fått begränsa antalet kryssningsfartyg.'],
    [4, 'Vilken flygplatskod på tre bokstäver har Arlanda?', 'ARN', 'Landvetter har koden GOT.'],
    [4, 'Vad heter Amsterdams stora flygplats?', 'Schiphol', 'Den ligger flera meter under havsytan.'],
    [5, 'Vilken ö delas av Haiti och Dominikanska republiken?', 'Hispaniola', 'Columbus kom dit på sin första resa 1492.'],
    [5, 'Vilket land har en grön flagga med en röd cirkel?', 'Bangladesh', 'Cirkeln sitter lite åt vänster så att den ser centrerad ut när flaggan vajar.'],
  ],
  'Kändisar & kungligt': [
    [1, 'Vad heter kronprinsessan Victorias dotter?', 'Estelle', 'Hon väntas en dag bli Sveriges drottning.'],
    [1, 'Vilken familj blev känd genom serien "Keeping Up with …"?', 'Kardashian', 'Serien gick i 20 säsonger.'],
    [2, 'Vad heter prins Carl Philips fru?', 'Sofia', 'De träffades på en restaurang i Båstad.'],
    [2, 'Vilken fotbollsspelare är gift med Victoria från Spice Girls?', 'David Beckham', 'De har fyra barn: Brooklyn, Romeo, Cruz och Harper.'],
    [2, 'Vilken brittisk kung kröntes i maj 2023?', 'Charles III', 'Han hade varit tronföljare i över 70 år.'],
    [3, 'Vilken drottning lämnade över Danmarks tron till sin son i januari 2024?', 'Margrethe II', 'Hon hade suttit på tronen i exakt 52 år.'],
    [3, 'Vem är gift med prinsessan Madeleine?', 'Christopher O\'Neill', 'Han valde att inte bli prins för att kunna fortsätta med sitt arbete.'],
    [3, 'Vilken svensk skådespelerska fick en Oscar för "The Danish Girl"?', 'Alicia Vikander', 'Hon är uppvuxen i Göteborg och utbildad balettdansare.'],
    [4, 'Vilken svensk åkte till den internationella rymdstationen i januari 2024?', 'Marcus Wandt', 'Han är före detta stridspilot och var där uppe i ungefär tre veckor.'],
    [4, 'I vilket sydamerikanskt land bodde drottning Silvia som barn?', 'Brasilien', 'Hon talar sex språk, bland annat portugisiska.'],
    [4, 'Vilken svensk skådespelerska från Hollywoods guldålder är känd för repliken "I want to be alone"?', 'Greta Garbo', 'Hon slutade göra film när hon var 36 år.'],
    [5, 'Vilken världsstjärna föddes som Reginald Dwight?', 'Elton John', 'Han lånade namnen av två musiker i sitt första band.'],
    [5, 'Vilken filmstjärna hette Norma Jeane från början?', 'Marilyn Monroe', 'Hon arbetade i en flygplansfabrik när hon upptäcktes av en fotograf.'],
  ],
  'Hus & hem': [
    [1, 'Vad heter Ikeas mest kända bokhylla?', 'Billy', 'Den har funnits sedan 1979.'],
    [1, 'Vad kallas tygpåsen man har runt täcket?', 'Påslakan', 'I många länder bäddar man i stället med lakan och filt.'],
    [1, 'Vad kallas den klassiska röda färgen på svenska stugor?', 'Falu rödfärg', 'Pigmentet kommer från koppargruvan i Falun.'],
    [2, 'Vad kallas krukväxten med stora blad som har hål och flikar?', 'Monstera', 'I naturen klättrar den upp för träd.'],
    [2, 'Vilken vätska från skafferiet löser upp kalk i kaffebryggaren?', 'Ättika', 'Citronsyra fungerar också och luktar mindre.'],
    [3, 'Vad kallas skruvar och mejslar med sexuddigt stjärnspår?', 'Torx', 'De slinter mindre än vanliga krysspår.'],
    [3, 'Vad heter den svenska hyllan med smala stegar av metalltråd från 1949?', 'Stringhyllan', 'Nisse Strinning ritade den till en tävling om bokhyllor.'],
    [4, 'Vilken formgivare ritade de färgstarka blomstertygerna för Svenskt Tenn?', 'Josef Frank', 'Han kom till Sverige från Wien på 1930-talet.'],
    [4, 'Vilken dansk arkitekt formgav stolarna Ägget och Myran?', 'Arne Jacobsen', 'Ägget ritades till ett hotell i Köpenhamn 1958.'],
    [5, 'Vad betyder en cirkel på en tvättlapp?', 'Att plagget kan kemtvättas', 'En kvadrat med cirkel inuti gäller i stället torktumlaren.'],
    [5, 'Vad hette den tyska konst- och designskolan som grundades i Weimar 1919?', 'Bauhaus', 'Nazisterna tvingade skolan att stänga 1933.'],
  ],
  'Fotboll': [
    [1, 'Vilka tre länder arrangerade fotbolls-VM 2026 tillsammans?', 'USA, Kanada och Mexiko', 'Det var första gången tre länder delade på ett herr-VM. Mexiko blev samtidigt först med att vara värd tre gånger.'],
    [1, 'Vilket land har vunnit flest VM-guld i herrfotboll?', 'Brasilien', 'De har fem guld: 1958, 1962, 1970, 1994 och 2002.'],
    [1, 'Vad heter Sveriges högsta fotbollsserie för herrar?', 'Allsvenskan', 'Den första säsongen spelades 1924/25.'],
    [1, 'Vem har gjort flest mål för Sveriges herrlandslag i fotboll?', 'Zlatan Ibrahimović', 'Han gjorde 62 mål på 122 landskamper.'],
    [1, 'Vad kallas det när ett lag har spelat klart utan att släppa in något mål?', 'Hålla nollan', 'Målvakten Walter Zenga höll nollan i 517 minuter i rad under VM 1990.'],
    [2, 'Vad kallas matchen mellan Real Madrid och Barcelona?', 'El Clásico', 'De möttes första gången 1902.'],
    [2, 'Vem gjorde flest mål i fotbolls-VM 2026?', 'Kylian Mbappé', 'Han gjorde tio mål och har nu gjort flest VM-mål någonsin, 22 stycken.'],
    [2, 'Vilken engelsman vann Guldbollen Ballon d\'Or 2026?', 'Harry Kane', 'Han spelar i Bayern München. Den förra engelsmannen som vann var Michael Owen 2001.'],
    [2, 'Vilket lag vann Premier League säsongen 2025/26?', 'Arsenal', 'Det var klubbens första ligatitel sedan 2004.'],
    [2, 'Vilken engelsk klubb har Old Trafford som hemmaarena?', 'Manchester United', 'Arenan kallas Theatre of Dreams, drömmarnas teater.'],
    [2, 'Vem gjorde målet som kallas "Guds hand" i VM 1986?', 'Diego Maradona', 'Fyra minuter senare dribblade han av halva England och gjorde det som har kallats århundradets mål.'],
    [2, 'Vilken fransman blev utvisad för en skallning i VM-finalen 2006?', 'Zinedine Zidane', 'Han skallade italienaren Marco Materazzi. Det var hans sista match som proffs.'],
    [3, 'Vem gjorde finalens enda mål i fotbolls-VM 2026?', 'Ferran Torres', 'Han hade hoppat in och gjorde målet i 106:e minuten, i förlängningen.'],
    [3, 'Vilket lag vann Champions League 2026 på straffar mot Arsenal?', 'Paris Saint-Germain', 'De vann för andra året i rad. Det hade bara Real Madrid klarat sedan turneringen fick sitt nuvarande namn.'],
    [3, 'Vilket land slog ut Sverige ur fotbolls-VM 2026?', 'Frankrike', 'Sverige förlorade med 3–0 i sextondelsfinalen.'],
    [3, 'Vem ledde Sverige som förbundskapten i fotbolls-VM 2026?', 'Graham Potter', 'Engelsmannen tränade tidigare Östersund, som han tog från division 2 till Allsvenskan och Europa League.'],
    [3, 'Vilket land slog Sverige i VM-finalen 1958?', 'Brasilien', 'Finalen spelades på Råsunda och slutade 5–2. Den 17-årige Pelé gjorde två mål.'],
    [3, 'Vilket land vann fotbolls-EM för herrar 2024?', 'Spanien', 'De slog England med 2–1 i finalen i Berlin.'],
    [3, 'Vilket land vann fotbolls-EM för damer 2025?', 'England', 'De slog Spanien på straffar i finalen i Schweiz och försvarade guldet från 2022.'],
    [3, 'Vilken klubb har vunnit flest titlar i Champions League och gamla Europacupen?', 'Real Madrid', 'De har vunnit 15 gånger. De fem första turneringarna, 1956–1960, vann de allihop.'],
    [4, 'Vilken klubb vann Allsvenskan 2026 och tog sitt allra första SM-guld?', 'Sirius', 'Uppsalalaget säkrade guldet i sista omgången med 1–0 mot IFK Göteborg.'],
    [4, 'Vilken klubb från Listerlandet i Blekinge vann Allsvenskan 2025?', 'Mjällby AIF', 'Orten Hällevik, där laget spelar, har mindre än tusen invånare.'],
    [4, 'Vem utsågs till bästa spelare i fotbolls-VM 2026?', 'Rodri', 'Spaniens lagkapten kom före Lionel Messi och Kylian Mbappé i omröstningen.'],
    [4, 'Vilken svensk klubb vann Uefacupen både 1982 och 1987?', 'IFK Göteborg', '1982 slog de Hamburg och 1987 Dundee United i finalerna.'],
    [4, 'Vad kallades AC Milans svenska trio på 1950-talet?', 'Gre-No-Li', 'Gunnar Gren, Gunnar Nordahl och Nils Liedholm hade också vunnit OS-guld med Sverige 1948.'],
    [4, 'Vilket land vann fotbolls-EM 1992, trots att det kom med i sista stund?', 'Danmark', 'De fick Jugoslaviens plats knappt två veckor före starten. EM spelades i Sverige.'],
    [4, 'Vilken svensk klubb spelade final i Europacupen 1979?', 'Malmö FF', 'De förlorade med 1–0 mot Nottingham Forest i München.'],
    [4, 'Vilket land tog brons i fotbolls-VM 2026 efter en match med tio mål?', 'England', 'De slog Frankrike med 6–4, och Bukayo Saka gjorde tre av målen.'],
    [4, 'Vilken liten önation tog Argentina till förlängning i fotbolls-VM 2026?', 'Kap Verde', 'Det var deras första VM någonsin. Argentina vann till slut med 3–2.'],
    [5, 'Vilken mittfältare gjorde två mål när Sverige slog Tunisien i VM 2026?', 'Yasin Ayari', 'Sverige vann med 5–1. Han har själv en pappa från Tunisien.'],
    [5, 'Vilken argentinare blev utvisad i VM-finalen 2026?', 'Enzo Fernández', 'Han fick sitt andra gula kort på övertid i andra halvlek.'],
    [5, 'Vad hette matchbollen i fotbolls-VM 2026?', 'Trionda', 'Den var röd, blå och grön, en färg för varje värdland.'],
    [5, 'Vilken fransman gjorde 13 mål i ett och samma fotbolls-VM?', 'Just Fontaine', 'Det var i Sverige 1958, och rekordet står sig än.'],
    [5, 'Vilken svensk vann skytteligan i italienska Serie A fem gånger?', 'Gunnar Nordahl', 'Han var brandman i Norrköping innan han blev proffs i Milan 1949.'],
    [5, 'Vilket år vann Sverige det första fotbolls-EM:et för damer?', '1984', 'Finalen mot England avgjordes på straffar, och Pia Sundhage satte den sista.'],
    [5, 'Vem gjorde fem mål i en och samma VM-match 1994?', 'Oleg Salenko', 'Ryssland slog Kamerun med 6–1, men åkte ändå ut i gruppspelet.'],
  ],
};

const NYA_BARN = [
  ['Vem kommer med julklapparna?', 'Tomten', 'Jul & högtider', 1],
  ['Vad heter trädet man klär med kulor och ljus?', 'Julgran', 'Jul & högtider', 1],
  ['Vad heter kalendern där man öppnar en lucka varje dag?', 'Julkalender', 'Jul & högtider', 2],
  ['Vad har lucian i håret?', 'Ljus', 'Jul & högtider', 1],
  ['Vad är godiset gömt i på påsken?', 'Påskägg', 'Jul & högtider', 2],
  ['Vilken orange grönsak gör man en lykta av på halloween?', 'Pumpa', 'Jul & högtider', 2],
  ['Vad smäller och lyser på himlen på nyårsafton?', 'Raketer', 'Jul & högtider', 2],
  ['Vilka små plastklossar kan man bygga nästan allt med?', 'Lego', 'Loggor & varumärken', 1],
  ['Vad heter dockan som bor i ett rosa hus och har en vän som heter Ken?', 'Barbie', 'Loggor & varumärken', 2],
  ['Vilken frukt är det en tugga ur på Apples telefoner?', 'Ett äpple', 'Loggor & varumärken', 3],
  ['Vilken form har godiset Ahlgrens bilar?', 'Bilar', 'Loggor & varumärken', 2],
  ['Vilken bokstav är stor och gul på hamburgerrestaurangen McDonald\'s?', 'M', 'Loggor & varumärken', 3],
  ['Vad packar man kläderna i när man ska resa?', 'Resväska', 'Resor & semester', 2],
  ['Vad bor man i när man campar?', 'Tält', 'Resor & semester', 2],
  ['Vad har man på sig när man badar?', 'Badkläder', 'Resor & semester', 1],
  ['Vad bygger man av sand på stranden?', 'Sandslott', 'Resor & semester', 1],
  ['Vem är det som styr flygplanet?', 'Piloten', 'Resor & semester', 2],
  ['Vad har man framför ögonen när solen är stark?', 'Solglasögon', 'Resor & semester', 1],
  ['Vad har en kung på huvudet?', 'Krona', 'Kändisar & kungligt', 1],
  ['Vad kallas kungens dotter?', 'Prinsessa', 'Kändisar & kungligt', 2],
  ['Vad kallas kungens fru?', 'Drottning', 'Kändisar & kungligt', 2],
  ['Vad heter Sveriges kung?', 'Carl Gustaf', 'Kändisar & kungligt', 3],
  ['Vad kallas den fina stolen som kungen sitter på?', 'Tron', 'Kändisar & kungligt', 3],
  ['Vad använder man för att låsa upp dörren?', 'Nyckel', 'Hus & hem', 1],
  ['Vad går man i för att komma upp till nästa våning?', 'Trappan', 'Hus & hem', 1],
  ['Vad ligger under huvudet när man sover?', 'Kudde', 'Hus & hem', 1],
  ['Vad tittar man ut genom?', 'Fönstret', 'Hus & hem', 1],
  ['Vad sopar man golvet med?', 'Kvast', 'Hus & hem', 2],
  ['Vad äter man soppa med?', 'Sked', 'Hus & hem', 1],
  ['Vad slår man i spikar med?', 'Hammare', 'Hus & hem', 2],
  ['Vad har man på fötterna när man åker på isen?', 'Skridskor', 'Sport', 2],
  ['Vad slår man pucken med i ishockey?', 'Klubba', 'Sport', 2],
  ['Vad heter den som står i målet?', 'Målvakten', 'Sport', 2],
  ['Vad blåser domaren i?', 'Visselpipa', 'Sport', 2],
  ['Vilken färg har guldmedaljen?', 'Guld', 'Sport', 2],
  ['Vilken planet bor vi på?', 'Jorden', 'Rymden', 2],
  ['Vad har astronauten på huvudet i rymden?', 'Hjälm', 'Rymden', 2],
  ['Vad önskar man sig något av när det faller från himlen på natten?', 'Stjärnfall', 'Rymden', 3],
  ['Vilket djur med frack är duktigt på att simma och bor där det är jättekallt?', 'Pingvinen', 'Världen', 2],
  ['Vad heter det stora vattnet mellan länderna?', 'Havet', 'Världen', 2],
  ['Vad heter landet vi bor i?', 'Sverige', 'Världen', 2],
  ['Vad hade pirater ofta för ena ögat?', 'En lapp', 'Historia', 2],
  ['Vad red riddarna på?', 'Hästar', 'Historia', 2],
  ['Vad letade pirater efter?', 'En skatt', 'Historia', 2],
  ['Vad är motsatsen till glad?', 'Ledsen', 'Ord & språk', 2],
  ['Vad är motsatsen till upp?', 'Ner', 'Ord & språk', 1],
  ['Vilken bokstav börjar ordet mamma på?', 'M', 'Ord & språk', 2],
  ['Vad rimmar på hus och är ett litet djur?', 'Mus', 'Ord & språk', 2],
  ['Vad börjar med "Blinka lilla" och handlar om något på himlen?', 'Blinka lilla stjärna', 'Musik', 2],
  ['Vilket får sjunger man om som har ull?', 'Bä bä vita lamm', 'Musik', 1],
  ['Vad blåser man i som är ett litet instrument av trä med hål?', 'Flöjt', 'Musik', 2],
  ['Vilken röd korv äter man ofta i bröd?', 'Varmkorv', 'Svenskt påhitt', 1],
  ['Vad blir det på himlen när solen skiner och det regnar samtidigt?', 'Regnbåge', 'Natur & vetenskap', 2],
  ['Vad behöver blommor för att inte vissna?', 'Vatten', 'Natur & vetenskap', 1],
  ['Vad hör man efter att det har blixtrat?', 'Åska', 'Natur & vetenskap', 2],
  ['Vad kallas en grodas bebis?', 'Grodyngel', 'Natur & vetenskap', 3],
  ['Vilket djur bor i ett hus som det bär på ryggen och är jättelångsamt och slemmigt?', 'Snigeln', 'Djur', 1],
  ['Vilket djur väver ett nät?', 'Spindeln', 'Djur', 1],
  ['Vad kallas en fårunge?', 'Lamm', 'Djur', 2],
  ['Vilken fågel är klok och vaken på natten?', 'Ugglan', 'Djur', 2],
  ['Vad blir en larv?', 'Fjäril', 'Djur', 2],
  ['Vad häller man på pannkakan som är röd och söt?', 'Sylt', 'Mat & dryck', 1],
  ['Vad ploppar när man värmer majskorn?', 'Popcorn', 'Mat & dryck', 2],
  ['Vad är det hål i och görs av mjölk?', 'Ost', 'Mat & dryck', 1],
  ['Vad sitter längst ut på fingrarna?', 'Naglarna', 'Kroppen', 2],
  ['Vad slår i bröstet hela tiden?', 'Hjärtat', 'Kroppen', 2],
  ['Vad heter leden mitt på benet?', 'Knäet', 'Kroppen', 2],
  ['Vad har man runt armen för att veta vad klockan är?', 'Armbandsur', 'Teknik & prylar', 2],
  ['Vad heter lampan man håller i handen när det är mörkt ute?', 'Ficklampa', 'Teknik & prylar', 2],
  ['Vad heter Musse Piggs kompis som är en anka?', 'Kalle Anka', 'Film & TV', 2],
  ['Vem är Alfred kompis med på Katthult i Lönneberga?', 'Emil', 'Film & TV', 3],
  ['Vad kan Karlsson på taket göra med propellern på ryggen?', 'Flyga', 'Litteratur', 2],
  ['Vad heter prinsessan som bor hos sju dvärgar?', 'Snövit', 'Litteratur', 2],
  ['Vad heter Aladdins blå kompis som bor i en lampa?', 'Anden', '90-talet', 3],
  ['Vilket djur är Judy Hopps i filmen Zootropolis?', 'Kanin', '2010-talet', 2],
  ['Vad har man över sig när det regnar?', 'Paraply', 'Blandat', 1],
  ['Vad ritar man med som har många färger?', 'Kritor', 'Blandat', 1],
  ['Vad bär man på ryggen till skolan?', 'Ryggsäck', 'Blandat', 2],
  /* Till 7–8 år */
  ['Vad heter Sveriges huvudstad?', 'Stockholm', 'Sverige runt', 3],
  ['Vilken bro kör man över till Danmark?', 'Öresundsbron', 'Sverige runt', 3],
  ['Vilken kub ska man vrida tills varje sida har samma färg?', 'Rubiks kub', '80-talet', 3],
  ['Vad heter den lata orange katten som älskar lasagne?', 'Gustaf (Garfield)', '80-talet', 3],
  ['Vilken grönsak får en att gråta när man hackar den?', 'Lök', 'Mat & dryck', 3],
  ['Vad är russin innan de har torkat?', 'Vindruvor', 'Mat & dryck', 3],
  ['Hur många spelare har ett fotbollslag på planen, med målvakten?', 'Elva', 'Sport', 3],
  ['Vilken färg har kortet när en fotbollsspelare blir utvisad?', 'Rött', 'Sport', 3],
  ['Vad heter den kloka sköldpaddan i Bamse?', 'Skalman', 'Film & TV', 3],
  ['Vad heter Kalle Ankas rika farbror?', 'Joakim von Anka', 'Film & TV', 3],
  ['Under vilken årstid tappar träden sina löv?', 'Hösten', 'Natur & vetenskap', 3],
  ['Vad fastnar en magnet på, trä eller järn?', 'Järn', 'Natur & vetenskap', 3],
  ['I vilket land står Eiffeltornet?', 'Frankrike', 'Världen', 3],
  ['I vilken världsdel bor giraffer?', 'Afrika', 'Världen', 3],
  ['Hur många strängar har en vanlig gitarr?', 'Sex', 'Musik', 3],
  ['Vad kallas en stor grupp som sjunger tillsammans?', 'Kör', 'Musik', 3],
  ['I vilket land finns de stora pyramiderna som byggdes åt faraoner?', 'Egypten', 'Historia', 3],
  ['Vad kallas tecknen som vikingarna ristade på stenar?', 'Runor', 'Historia', 3],
  ['Hur många bokstäver har ordet glass?', 'Fem', 'Ord & språk', 3],
  ['Vilken bokstav kommer efter D i alfabetet?', 'E', 'Ord & språk', 3],
  ['I vilket utespel kastar man pinnar på träklossar och fäller kungen sist?', 'Kubb', 'Svenskt påhitt', 3],
  ['På vilken dag i veckan äter många svenska barn godis?', 'Lördag', 'Svenskt påhitt', 3],
  ['Hur många minuter är en timme?', 'Sextio', 'Blandat', 3],
  ['Hur många månader har ett år?', 'Tolv', 'Blandat', 3],
  ['Vad heter det lilla låtsasdjuret på en skärm som man måste mata?', 'Tamagotchi', '90-talet', 3],
  ['Vad heter trollkarlspojken med runda glasögon och ett ärr i pannan?', 'Harry Potter', '90-talet', 3],
  ['Vilket djur är störst i hela världen?', 'Blåvalen', 'Djur', 3],
  ['Vad gör björnen hela vintern?', 'Sover (går i ide)', 'Djur', 3],
  ['Vilken planet är känd för sina stora ringar?', 'Saturnus', 'Rymden', 3],
  ['Vilken planet kallas den röda planeten?', 'Mars', 'Rymden', 3],
  ['Vem skrev böckerna om Pippi Långstrump?', 'Astrid Lindgren', 'Litteratur', 3],
  ['Vad heter Majas kompis på detektivbyrån i Valleby?', 'Lasse', 'Litteratur', 3],
  ['Vad kallas de första tänderna som man tappar?', 'Mjölktänder', 'Kroppen', 3],
  ['Hur många sinnen brukar man säga att vi har?', 'Fem', 'Kroppen', 3],
  ['Vad sätter man i en ficklampa för att den ska lysa?', 'Batterier', 'Teknik & prylar', 3],
  ['Vad kallas den lilla flygande maskinen med propellrar och kamera?', 'Drönare', 'Teknik & prylar', 3],
  ['Vad kallas de små gubbarna och bilderna man skickar i meddelanden?', 'Emojier', 'Appar & internet', 3],
  ['Vad är hemligt och behövs när man loggar in?', 'Lösenord', 'Appar & internet', 3],
  ['Vad heter den gula tvättsvampen som bor i en ananas?', 'Svampbob Fyrkant', 'Streaming & serier', 3],
  ['Vad heter den stora hunden som löser mysterier med Shaggy?', 'Scooby-Doo', 'Streaming & serier', 3],
  ['Vad heter filmen om råttan som blir kock i Paris?', 'Råttatouille', '2000-talet', 3],
  ['Vilket djur är Po, som lär sig kung fu?', 'Panda', '2000-talet', 3],
  ['Vilken leksak snurrade alla mellan fingrarna 2017?', 'Fidget spinner', '2010-talet', 3],
  ['Vad heter flickan i Disneyfilmen som seglar ut för att rädda sin ö?', 'Vaiana', '2010-talet', 3],
  ['Vad heter det gröna monstret som smyger fram och exploderar i Minecraft?', 'Creeper', 'Spel & gaming', 3],
  ['Vilken färg har Luigis keps?', 'Grön', 'Spel & gaming', 3],
  ['Vad heter den japanska maten med ris och rå fisk?', 'Sushi', 'Mat & trender', 3],
  ['Vilken mat med skal, köttfärs och grönsaker äter många på fredagar?', 'Tacos', 'Mat & trender', 3],
  ['Vad kallas den som blandar låtar på en fest med hörlurar på?', 'DJ', 'Musik idag', 3],
  ['Vad kallas en grupp som spelar instrument tillsammans?', 'Band', 'Musik idag', 3],
  ['Vad heter den lilla maskinen som åker runt och dammsuger själv?', 'Robotdammsugare', 'Vardagsteknik', 3],
  ['Vad byter man kanal på tv:n med från soffan?', 'Fjärrkontrollen', 'Vardagsteknik', 3],
  ['Vilket datum är det julafton?', '24 december', 'Jul & högtider', 3],
  ['Vad äter man på fettisdagen?', 'Semla', 'Jul & högtider', 3],
  ['Vilket klädmärke har tre ränder?', 'Adidas', 'Loggor & varumärken', 3],
  ['Vilket bilmärke har fyra ringar?', 'Audi', 'Loggor & varumärken', 3],
  ['Vilken liten bok måste man visa när man reser långt bort?', 'Passet', 'Resor & semester', 3],
  ['I vilket land ligger det allra första Legoland?', 'Danmark', 'Resor & semester', 3],
  ['Vad heter Sveriges kronprinsessa?', 'Victoria', 'Kändisar & kungligt', 3],
  ['Vad heter kronprinsessan Victorias dotter?', 'Estelle', 'Kändisar & kungligt', 3],
  ['Vad gör man med tomma läskburkar i affären?', 'Pantar dem', 'Hus & hem', 3],
  ['Vad sitter i taket och tjuter om det brinner?', 'Brandvarnare', 'Hus & hem', 3],
  ['Vad kastar man i vattnet så att båten ligger still?', 'Ankaret', 'Båtliv', 3],
  ['Vad fyller man på i en elbil?', 'El', 'Bilar', 3],
  ['Vad smörjer man på läpparna när de är torra?', 'Cerat', 'Hudvård och smink', 3],
  ['Vad kallas den som klipper håret på folk?', 'Frisör', 'Beauty', 3],
  ['Vad har en nål som pekar mot norr?', 'Kompass', 'Sport & fritid', 3],
  ['Vilken tävling får vinnaren av Melodifestivalen vara med i?', 'Eurovision', 'Melodifestivalen', 3],
  ['Vad kallas en bild som man tar av sig själv?', 'Selfie', 'Sociala medier', 3],
  /* Till 9–10 år */
  ['Vad heter Sveriges största sjö?', 'Vänern', 'Sverige runt', 4],
  ['Vad heter Sveriges högsta berg?', 'Kebnekaise', 'Sverige runt', 4],
  ['I vilket spel faller block som man ska passa ihop till hela rader?', 'Tetris', '80-talet', 4],
  ['Vad hette Sonys lilla bärbara kassettspelare?', 'Walkman', '80-talet', 4],
  ['Vad gör man pommes frites av?', 'Potatis', 'Mat & dryck', 4],
  ['Vilka bönor gör man choklad av?', 'Kakaobönor', 'Mat & dryck', 4],
  ['Hur många år är det mellan två sommar-OS?', 'Fyra', 'Sport', 4],
  ['Vad kallas det när en spelare gör tre mål i samma match?', 'Hattrick', 'Sport', 4],
  ['Vad heter Harry Potters rödhåriga bästa vän?', 'Ron', 'Film & TV', 4],
  ['Vem i Star Wars har svart mask och andas tungt?', 'Darth Vader', 'Film & TV', 4],
  ['Vilken gas i luften behöver vi för att kunna leva?', 'Syre', 'Natur & vetenskap', 4],
  ['Vid hur många grader kokar vatten?', '100', 'Natur & vetenskap', 4],
  ['Vilket är världens högsta berg?', 'Mount Everest', 'Världen', 4],
  ['Vad heter Norges huvudstad?', 'Oslo', 'Världen', 4],
  ['Vilken svensk grupp gjorde låten Mamma Mia?', 'ABBA', 'Musik', 4],
  ['Vilket instrument håller man under hakan och spelar på med stråke?', 'Fiol', 'Musik', 4],
  ['Vad heter skeppet som sjönk i Stockholm 1628 och nu finns på museum?', 'Vasa', 'Historia', 4],
  ['Vilket stort fartyg krockade med ett isberg 1912?', 'Titanic', 'Historia', 4],
  ['Vad kallas två ord som betyder samma sak?', 'Synonymer', 'Ord & språk', 4],
  ['Vilken ordklass är ord som springa och äta?', 'Verb', 'Ord & språk', 4],
  ['Vilka fina priser delas ut i Stockholm den 10 december?', 'Nobelpriset', 'Svenskt påhitt', 4],
  ['Vad i bilen uppfann svensken Nils Bohlin, som räddar liv?', 'Bilbältet (trepunktsbältet)', 'Svenskt påhitt', 4],
  ['Hur många dagar har ett skottår?', '366', 'Blandat', 4],
  ['Hur många sekunder är två minuter?', '120', 'Blandat', 4],
  ['Vad heter filmen där dinosaurier rymmer i en park?', 'Jurassic Park', '90-talet', 4],
  ['Vilket djur är Pumbaa i Lejonkungen?', 'Vårtsvin', '90-talet', 4],
  ['Vilket djur springer snabbast på land?', 'Geparden', 'Djur', 4],
  ['Hur många ben har en spindel?', 'Åtta', 'Djur', 4],
  ['Vilken planet är störst i vårt solsystem?', 'Jupiter', 'Rymden', 4],
  ['Hur många planeter finns det i vårt solsystem?', 'Åtta', 'Rymden', 4],
  ['Vad heter landet dit bröderna Lejonhjärta kommer?', 'Nangijala', 'Litteratur', 4],
  ['Vad heter pojken i böckerna som är son till havsguden Poseidon?', 'Percy Jackson', 'Litteratur', 4],
  ['Vad heter benen som skyddar hjärtat och lungorna?', 'Revbenen', 'Kroppen', 4],
  ['Vilken del av kroppen tänker man med?', 'Hjärnan', 'Kroppen', 4],
  ['Vad kallas en skrivare som bygger saker i plast?', '3D-skrivare', 'Teknik & prylar', 4],
  ['Vad tittar man i för att se planeter på nära håll?', 'Teleskop', 'Teknik & prylar', 4],
  ['Vilken app med korta videor har en musiknot som logga?', 'Tiktok', 'Appar & internet', 4],
  ['Vad heter uppslagsverket på nätet som alla får skriva i?', 'Wikipedia', 'Appar & internet', 4],
  ['Vad heter den gula familjen med Bart och Lisa?', 'Simpsons', 'Streaming & serier', 4],
  ['Vad heter pojken med en blå pil på huvudet som kan styra luften?', 'Aang', 'Streaming & serier', 4],
  ['Vad heter filmen där ett hus flyger iväg med ballonger?', 'Upp', '2000-talet', 4],
  ['Vad heter roboten som städar jorden alldeles ensam i en Pixarfilm?', 'Wall-E', '2000-talet', 4],
  ['I vilken film bor känslorna Glädje och Ilska i en flickas huvud?', 'Insidan ut', '2010-talet', 4],
  ['I vilket mobilspel gick folk ute och fångade monster 2016?', 'Pokémon Go', '2010-talet', 4],
  ['Vad heter den grönklädda hjälten i Zelda-spelen?', 'Link', 'Spel & gaming', 4],
  ['I vilket spel hoppar hundra spelare ut från en flygande buss?', 'Fortnite', 'Spel & gaming', 4],
  ['Vad heter det gröna moset av avokado?', 'Guacamole', 'Mat & trender', 4],
  ['Vilken dryck har små sega kulor i botten som man suger upp med sugrör?', 'Bubbelte', 'Mat & trender', 4],
  ['Vem vann Eurovision för Sverige både 2012 och 2023?', 'Loreen', 'Musik idag', 4],
  ['Vilken sångerskas fans kallas Swifties?', 'Taylor Swift', 'Musik idag', 4],
  ['Vad heter det trådlösa nätet hemma?', 'Wifi', 'Vardagsteknik', 4],
  ['Vad kallas den prickiga fyrkanten som man skannar med mobilen?', 'QR-kod', 'Vardagsteknik', 4],
  ['Vilket datum är det lucia?', '13 december', 'Jul & högtider', 4],
  ['Vilket datum är Sveriges nationaldag?', '6 juni', 'Jul & högtider', 4],
  ['Vilket skomärke har en krokig bock som märke?', 'Nike', 'Loggor & varumärken', 4],
  ['Vilket bilmärke har en svart häst på gul botten?', 'Ferrari', 'Loggor & varumärken', 4],
  ['I vilken stad ligger Liseberg?', 'Göteborg', 'Resor & semester', 4],
  ['I vilket land finns Colosseum och det lutande tornet i Pisa?', 'Italien', 'Resor & semester', 4],
  ['Vad heter Sveriges drottning?', 'Silvia', 'Kändisar & kungligt', 4],
  ['Vad heter fotbollsspelaren Ibrahimović i förnamn?', 'Zlatan', 'Kändisar & kungligt', 4],
  ['Vad använder man för att se att en hylla sitter rakt?', 'Vattenpass', 'Hus & hem', 4],
  ['Vad heter rummet högst upp, precis under taket?', 'Vinden', 'Hus & hem', 4],
  ['Vad heter vänster sida på en båt?', 'Babord', 'Båtliv', 4],
  ['Vilket bilmärke kommer från Göteborg?', 'Volvo', 'Bilar', 4],
  ['Vad heter de små bruna prickarna som många får i ansiktet av solen?', 'Fräknar', 'Hudvård och smink', 4],
  ['Vad målar man ögonfransarna med?', 'Mascara', 'Beauty', 4],
  ['I vilken sport letar man kontroller i skogen med karta?', 'Orientering', 'Sport & fritid', 4],
  ['Vilken grupp vann med låten Waterloo?', 'ABBA', 'Melodifestivalen', 4],
  ['Vad kallas en person som får betalt för att visa saker i sociala medier?', 'Influerare', 'Sociala medier', 4],
  /* Till 11–12 år */
  ['Vad heter Sveriges största ö?', 'Gotland', 'Sverige runt', 5],
  ['Vilken är Sveriges tredje största stad?', 'Malmö', 'Sverige runt', 5],
  ['Vilken mur i Tyskland föll 1989?', 'Berlinmuren', '80-talet', 5],
  ['Vad heter filmhjälten med hatt och piska som letar gamla skatter?', 'Indiana Jones', '80-talet', 5],
  ['Vilken dyr krydda gör lussekatter gula?', 'Saffran', 'Mat & dryck', 5],
  ['Vilka bönor gör man tofu av?', 'Sojabönor', 'Mat & dryck', 5],
  ['Ungefär hur många kilometer är ett maratonlopp?', '42', 'Sport', 5],
  ['Vilket land vann fotbolls-VM för herrar 2022?', 'Argentina', 'Sport', 5],
  ['Vad heter hobbiten som ska förstöra ringen i Sagan om ringen?', 'Frodo', 'Film & TV', 5],
  ['Vad heter Spindelmannen när han inte har dräkten på sig?', 'Peter Parker', 'Film & TV', 5],
  ['Vad kallas det när växter gör socker av solljus?', 'Fotosyntes', 'Natur & vetenskap', 5],
  ['Vad är den kemiska formeln för vatten?', 'H2O', 'Natur & vetenskap', 5],
  ['Vilket land är störst i världen till ytan?', 'Ryssland', 'Världen', 5],
  ['Vilken lång flod rinner genom Egypten?', 'Nilen', 'Världen', 5],
  ['Vilken kompositör blev döv men fortsatte att skriva musik?', 'Beethoven', 'Musik', 5],
  ['Vilket band spelade John, Paul, George och Ringo i?', 'The Beatles', 'Musik', 5],
  ['Vilket år tog andra världskriget slut?', '1945', 'Historia', 5],
  ['Vilken svensk kung sköts till döds i Norge 1718?', 'Karl XII', 'Historia', 5],
  ['Vad kallas ord som blir likadana baklänges, som Anna?', 'Palindrom', 'Ord & språk', 5],
  ['Vilken ordklass är ordet vacker?', 'Adjektiv', 'Ord & språk', 5],
  ['Vad uppfann Alfred Nobel?', 'Dynamiten', 'Svenskt påhitt', 5],
  ['Vilken svensk musiktjänst har en grön logga?', 'Spotify', 'Svenskt påhitt', 5],
  ['Hur många grader är en rät vinkel?', '90', 'Blandat', 5],
  ['Vilket tal betyder den romerska siffran X?', 'Tio', 'Blandat', 5],
  ['Vilken tv-serie handlar om Ross, Rachel, Joey, Monica, Chandler och Phoebe?', 'Vänner', '90-talet', 5],
  ['Vilket djur var Dolly, som klonades 1996?', 'Ett får', '90-talet', 5],
  ['Vilket djur har tre hjärtan och åtta armar?', 'Bläckfisken', 'Djur', 5],
  ['Vilket däggdjur kan flyga på riktigt?', 'Fladdermusen', 'Djur', 5],
  ['Vilken planet ligger närmast solen?', 'Merkurius', 'Rymden', 5],
  ['Vad heter galaxen som vi bor i?', 'Vintergatan', 'Rymden', 5],
  ['Vad heter flickan med pilbågen i Hungerspelen?', 'Katniss', 'Litteratur', 5],
  ['Vem skrev böckerna om Harry Potter?', 'J.K. Rowling', 'Litteratur', 5],
  ['Vilket är kroppens största organ?', 'Huden', 'Kroppen', 5],
  ['Vad heter kroppens längsta ben?', 'Lårbenet', 'Kroppen', 5],
  ['Vad är AI en förkortning för?', 'Artificiell intelligens', 'Teknik & prylar', 5],
  ['Vad kallas en bil med både bensinmotor och elmotor?', 'Hybrid', 'Teknik & prylar', 5],
  ['Vilket tecken börjar en hashtagg med?', '# (fyrkant)', 'Appar & internet', 5],
  ['Vilket företag äger både Facebook och Instagram?', 'Meta', 'Appar & internet', 5],
  ['Vad heter dottern i familjen Addams som har en egen serie?', 'Wednesday', 'Streaming & serier', 5],
  ['Vad heter den lilla gröna varelsen i The Mandalorian?', 'Grogu (Baby Yoda)', 'Streaming & serier', 5],
  ['Vad kallas det blå folket i filmen Avatar?', 'Na\'vi', '2000-talet', 5],
  ['Vad heter piratkaptenen i Pirates of the Caribbean?', 'Jack Sparrow', '2000-talet', 5],
  ['Vem började skolstrejka för klimatet 2018?', 'Greta Thunberg', '2010-talet', 5],
  ['Vad heter landet där Black Panther är kung?', 'Wakanda', '2010-talet', 5],
  ['I vilket spel ska man avslöja bedragaren på ett rymdskepp?', 'Among Us', 'Spel & gaming', 5],
  ['Vad bygger man portalen till Nether av i Minecraft?', 'Obsidian', 'Spel & gaming', 5],
  ['Vad heter det gröna tepulvret som blandas i latte?', 'Matcha', 'Mat & trender', 5],
  ['Vad heter den starka jästa kålen från Korea?', 'Kimchi', 'Mat & trender', 5],
  ['Vilken grupp från Sydkorea gjorde låten Dynamite?', 'BTS', 'Musik idag', 5],
  ['Vem sjunger Bad Guy?', 'Billie Eilish', 'Musik idag', 5],
  ['Vilken trådlös teknik är uppkallad efter en vikingakung?', 'Bluetooth', 'Vardagsteknik', 5],
  ['Vad är kWh en förkortning för?', 'Kilowattimme', 'Vardagsteknik', 5],
  ['Vilket datum är det halloween?', '31 oktober', 'Jul & högtider', 5],
  ['Vilken högtid handlar om att Jesus dog och uppstod?', 'Påsken', 'Jul & högtider', 5],
  ['Vilken kaffekedja har en grön sjöjungfru i loggan?', 'Starbucks', 'Loggor & varumärken', 5],
  ['Från vilket land kommer bilmärket Toyota?', 'Japan', 'Loggor & varumärken', 5],
  ['Vilka pengar betalar man med i Spanien?', 'Euro', 'Resor & semester', 5],
  ['I vilken stad står Frihetsgudinnan?', 'New York', 'Resor & semester', 5],
  ['Vad heter kungen som tog över efter drottning Elizabeth i Storbritannien?', 'Charles', 'Kändisar & kungligt', 5],
  ['Vad heter prins Carl Philips fru?', 'Sofia', 'Kändisar & kungligt', 5],
  ['Vad har man i bulldegen för att den ska bli stor och luftig?', 'Jäst', 'Hus & hem', 5],
  ['Vad heter det böjda verktyget som följer med möbler från IKEA?', 'Insexnyckel', 'Hus & hem', 5],
  ['Vad heter höger sida på en båt?', 'Styrbord', 'Båtliv', 5],
  ['Från vilket land kommer bilmärket Ferrari?', 'Italien', 'Bilar', 5],
  ['Vilka strålar från solen skyddar solkräm mot?', 'UV-strålar', 'Hudvård och smink', 5],
  ['Vad heter färgen man lägger på kinderna?', 'Rouge', 'Beauty', 5],
  ['Vad kallas det när man letar gömda burkar med gps?', 'Geocaching', 'Sport & fritid', 5],
  ['Vem vann Eurovision 2015 med låten Heroes?', 'Måns Zelmerlöw', 'Melodifestivalen', 5],
  ['Hur gammal måste man vara för att få ha Tiktok?', '13 år', 'Sociala medier', 5],
  /* Kategorier som saknade frågor för de minsta */
  ['Vad har man på sig i båten så att man flyter?', 'Flytväst', 'Båtliv', 1],
  ['Vad håller man i när man styr bilen?', 'Ratten', 'Bilar', 1],
  ['Vad tvättar man händerna med?', 'Tvål', 'Hudvård och smink', 1],
  ['Vad kammar man håret med?', 'Kam', 'Beauty', 1],
  ['Vad åker man på nedför backen när det är snö?', 'Pulka', 'Sport & fritid', 1],
  ['Vad ror man en båt med?', 'Åror', 'Båtliv', 2],
  ['Vad fyller man på när bilens tank är tom?', 'Bensin', 'Bilar', 2],
  ['Vad smörjer man in sig med när solen är stark?', 'Solkräm', 'Hudvård och smink', 2],
  ['Vad målar man naglarna med?', 'Nagellack', 'Beauty', 2],
  ['Vad fångar man fisk med på bryggan?', 'Metspö', 'Sport & fritid', 2],
  ['Vad gör publiken med händerna när låten är slut?', 'Klappar', 'Melodifestivalen', 2],
  ['Vad har fotbollsspelare på fötterna?', 'Fotbollsskor', 'Fotboll', 1],
  ['Vad ropar man när bollen går in i nätet?', 'Mål!', 'Fotboll', 1],
  ['Vad heter den som får ta bollen med händerna?', 'Målvakten', 'Fotboll', 1],
  ['Vilken färg har gräset på fotbollsplanen?', 'Grönt', 'Fotboll', 1],
  ['Vilken form har en fotboll?', 'Rund', 'Fotboll', 1],
  ['Vilken färg har Sveriges fotbollströja?', 'Gul', 'Fotboll', 1],
  ['Vad gör publiken med händerna när laget de hejar på gör mål?', 'Klappar', 'Fotboll', 1],
  ['Vad får laget som vinner fotbolls-VM lyfta upp?', 'En pokal', 'Fotboll', 2],
  ['Vad har målvakten på händerna?', 'Handskar', 'Fotboll', 2],
  ['Hur många målburar finns det på en stor fotbollsplan?', 'Två', 'Fotboll', 2],
  ['Vem bestämmer på planen och delar ut kort?', 'Domaren', 'Fotboll', 2],
  ['Vilken färg har kortet som är en varning i fotboll?', 'Gult', 'Fotboll', 2],
  ['Vad kallas sparken som tas från hörnet av planen?', 'Hörna', 'Fotboll', 2],
  ['Vad har fotbollsspelare på smalbenen så att det inte ska göra ont?', 'Benskydd', 'Fotboll', 2],
  ['Vad kallas de som sitter på läktaren och tittar på matchen?', 'Publiken', 'Fotboll', 2],
  ['Vilket land vann fotbolls-VM 2026?', 'Spanien', 'Fotboll', 3],
  ['Vilket land spelar Lionel Messi för?', 'Argentina', 'Fotboll', 3],
  ['Vilket land spelar Cristiano Ronaldo för?', 'Portugal', 'Fotboll', 3],
  ['Vilket land spelar Erling Haaland för?', 'Norge', 'Fotboll', 3],
  ['Vad kallas det när en spelare får skjuta ensam mot målvakten från en prick?', 'Straff', 'Fotboll', 3],
  ['Vilken svensk anfallare firar sina mål genom att göra en mask med händerna?', 'Viktor Gyökeres', 'Fotboll', 3],
  ['Vilket djur var Kanadas maskot Maple i fotbolls-VM 2026?', 'En älg', 'Fotboll', 3],
  ['Vad heter det när bollen går över sidlinjen och kastas in med händerna?', 'Inkast', 'Fotboll', 3],
  ['Vilken klubb spelar Kylian Mbappé i säsongen 2026/27?', 'Real Madrid', 'Fotboll', 4],
  ['Vilken klubb spelar Lamine Yamal i säsongen 2026/27?', 'Barcelona', 'Fotboll', 4],
  ['Vilken klubb spelar Erling Haaland i säsongen 2026/27?', 'Manchester City', 'Fotboll', 4],
  ['Vilken klubb spelar Viktor Gyökeres i säsongen 2026/27?', 'Arsenal', 'Fotboll', 4],
  ['Vilken klubb spelar Alexander Isak i säsongen 2026/27?', 'Liverpool', 'Fotboll', 4],
  ['Hur många minuter är en halvlek i en vanlig fotbollsmatch för vuxna?', '45', 'Fotboll', 4],
  ['Vad kallas det när en anfallare står för nära målet, bakom försvararna, när passningen slås?', 'Offside', 'Fotboll', 4],
  ['Vilket land förlorade VM-finalen i fotboll 2026?', 'Argentina', 'Fotboll', 4],
  ['Vad kallas den extra tiden när en final står lika efter 90 minuter?', 'Förlängning', 'Fotboll', 4],
  ['Vilken klubb spelar Lionel Messi i 2026?', 'Inter Miami', 'Fotboll', 5],
  ['Vilken klubb spelar Harry Kane i säsongen 2026/27?', 'Bayern München', 'Fotboll', 5],
  ['Vilken klubb spelar Ousmane Dembélé i säsongen 2026/27?', 'Paris Saint-Germain', 'Fotboll', 5],
  ['Vilken klubb spelar Anthony Elanga i säsongen 2026/27?', 'Newcastle', 'Fotboll', 5],
  ['Vilken klubb spelar Lucas Bergvall i säsongen 2026/27?', 'Tottenham', 'Fotboll', 5],
  ['Hur många lag var med i fotbolls-VM 2026?', '48', 'Fotboll', 5],
  ['Hur slutade Sveriges första match i fotbolls-VM 2026, mot Tunisien?', '5–1 till Sverige', 'Fotboll', 5],
  ['I vilket land spelas fotbolls-VM för damer 2027?', 'Brasilien', 'Fotboll', 5],
];

const LIKA = [
  'b-qhri8h e-1tbq3k7',  // olympiska ringarna
  'b-1nc7qeq e-12t9kve',  // Berlinmuren
  'b-t3cr8w e-1qojz2r',  // maratonsträckan
  'b-jx6zq8 e-grj4j9 e-y1eu2w e-1byfy15 e-139f9x4 e-zuqee3',  // avokado, guacamole
  'b-1nm18u e-h4pri6',  // tiramisu
  'b-jcaodp e-olwk3u',  // huden
  'b-y1xxes e-v30zd4',  // bläckfiskens hjärtan
  'e-1tszedw e-1jlwg4j',  // norrsken
  'b-1m172a1 e-i4wq7k',  // Astrid Lindgren
  'b-1fofn8m e-1fspw5y e-1dsqs29',  // Waterloo
  'b-1cqezvr e-ksmllp',  // Euphoria
  'b-1tmik4x e-1a2p65u',  // Max Martin
  'b-12makhm e-1h70o10 e-17owhog',  // Ikea
  'b-17uqvqg e-5fmyg1 e-1y933lu e-6zj8fl e-1ibur2l e-1c6n3dv',  // Spotify
  'b-1owvt2l e-137fazb',  // Gagarin
  'b-19q5pa0 e-129wmsk',  // Apple
  'b-190oue e-1cllg18',  // Facebook
  'b-1ytvv2f e-1b3su65 e-4zubkt',  // Snapchat
  'b-jk1ho3 e-76ipgl',  // Youtube
  'b-2jbkae e-6w5f69 e-lrzo6o e-1uhunf9 e-tt21of e-p0bh34',  // Swish
  'b-3wvoqf e-14jbdez e-nsvnv1',  // Whatsapp
  'b-1o3g4yg e-1wk1kv6',  // Twitter blev X
  'b-j57ije e-m0vs23 e-1g7mzey e-1ihsh6i',  // King, Candy Crush
  'b-zucdbx e-h5iaig e-ptz5ue e-oxxmqz e-t4aaiu e-1cik7aa',  // Game of Thrones, Westeros
  'b-1ljrrn4 e-khu4oh',  // Young Royals
  'b-1pd3qt7 e-1qncz9v e-yurnnh e-fp6ayr e-1kjbm56',  // Squid Game
  'b-ypo2rv e-1r9cwta e-1q8rfb5',  // The Crown
  'b-1rdl6s9 e-h7im4f',  // Bron
  'b-16z6m6c e-azg6an e-czuuic e-2hloso',  // Stranger Things, Hawkins
  'b-72e14s e-rpheix',  // Breaking Bad
  'b-1a14vog e-g7cyd9',  // The Ark
  'b-11l0wqg e-aq999g',  // Måns Zelmerlöw
  'b-srdib6 e-45x8qg e-obv42k',  // Pokémon Go
  'b-1t1snk0 e-16ljo90 e-1jmw245 e-181d69p',  // Avicii
  'b-63mtxd e-2wpccv',  // Greta Thunberg
  'b-8dz76a e-1n65ss0 e-1i92i9v e-s28eh3',  // Mario
  'b-oz5cy7 e-1x7lvjw e-1gu7hvb e-13opxah e-1kz0247',  // Fortnite
  'b-ryflud e-1pv0usg e-1cgulkv',  // Nintendo Switch
  'b-1ezq9jq e-1sikobk e-1p7cz4r',  // Dice
  'b-502fs2 e-1vwtl36 e-k2zr9y',  // Link, Zelda
  'b-1ckuo4n e-15ntl44 e-kazesk e-1uc56md e-1upmn9n e-1bgsu47 e-fpsupa e-qz82t2',  // Minecraft
  'b-6jxdls e-1vv1srm e-1mor9g1 e-11o41b7',  // poké bowl
  'b-1p6yrkk e-hp2jh0 e-1fwb940 e-1qroec9 e-n6moe0 e-sbobp0 e-k25obj',  // kimchi
  'b-y6mw5g e-1258ron e-1031ys3 e-mhh5b0 e-14efbyc',  // kombucha
  'b-bag6tr e-1xpbj3d',  // Oatly
  'b-16vdj4h e-1p3bp92 e-1y606mf e-4lwbzg e-1fj0whe',  // Taylor Swift
  'b-1gltotv e-105jn0r',  // Billie Eilish
  'b-1twp1r6 e-1x1murb e-tv19ru e-ru9h4c',  // Ed Sheeran
  'b-qiejb5 e-1tlx1w9',  // Robyn
  'b-zy54bt e-8c66fm',  // BTS
  'b-14tooa2 e-ly8hj4',  // Adele
  'b-12wgova e-y3xzbw',  // Old Town Road
  'b-1iz5rcx e-1lslpj9 e-1ka9mj2',  // trepunktsbältet
  'e-68s2ym e-8s0cgq e-1458mvt',  // sous vide
  'e-m87qz0 e-dva7b',  // Waldner
  'e-or1rek e-nl2ptz',  // Blekinge
  'e-saqpcc e-1dvj5gl e-ukzon8 e-hdmfav e-osrfmj',  // Bluetooth
  'e-1jtg00h e-vrchs7 e-tfx7hk',  // mascara
  'e-7c0gmu e-1vc4p6 e-iir6sa',  // SPF
  'e-1yuqn4h e-ye06tm e-1300cja e-1ykeal6',  // retinol
  'e-dhuuog e-rcnwnh e-mqr399',  // hyaluronsyra
  'e-mtrcou e-2r6900',  // L'Oréal
  'e-ak8crk e-b8hc5',  // niacinamid
  'e-1gdukni e-1ih5g08',  // salicylsyra
  'e-1rufaoq e-190p1hp',  // Isabella Löwengrip
  'e-qibdzy e-18do1p7 e-utkr8p e-1jcx39a',  // padel
  'e-d18vqo e-1frkf77',  // Henrik Stenson
  'e-7i2j1q e-qihb6f e-1gutsya',  // Duplantis
  'e-u39sxt e-c0zgwm',  // Nadal
  'e-lul7kq e-1eacky0',  // Möregårdh
  'e-oxg9rx e-117u8fl',  // Messi
  'e-1fov76o e-182fb22 e-oqyo2k e-sqqr2d',  // Tiktok
  'e-dzpbjw e-1a9wwkp',  // hashtag
  'e-11hkias e-1w07uk7',  // Pinterest
  'e-v36yhu e-6xa6tc e-zxmt3l',  // Vine
  'e-ct7o3l e-1u3643u',  // Bereal
  'e-e7xlh6 e-a0ptgc e-iyt4wc',  // Clubhouse
  'e-1rshkf7 e-k91rph',  // Airdrop
  'e-171nejk e-dxet14',  // Slack
  'e-4at2qp e-45n9dg e-1wwlvba',  // Storytel
  'e-1fbiw5g e-1o2by0o',  // Duolingo
  'e-qrhgu4 e-2slc4j',  // Discord
  'e-gq8k3y e-1rpignr',  // Tinder
  'e-1u4jv4j e-1qllapd',  // Telegram
  'e-e2dlrj e-1tyt6qg',  // Klarna
  'e-3l7f5p e-1g4ep76',  // Open AI, Chat GPT
  'e-122l7gk e-gvl333 e-ljhxvs e-1ju709',  // Tesla
  'e-1ucwkyb e-f0rjno e-aki5d0',  // Audi
  'e-gmhr7n e-slgynv e-11sj13a e-d08ujz',  // Prius
  'e-15co2zd e-3lnuck e-1g7sd1o e-1bpx9vh',  // Polestar
  'e-azxkbo e-8g4xlc e-b8ed5p e-1czty04',  // Koenigsegg
  'e-g45coy e-mj7ggq e-14keqo1',  // Porsche 911
  'e-15teo5h e-cgmysk',  // wankelmotorn
  'e-msnvbu e-j6l2bd',  // Skoda
  'e-yh18qh e-16hpfqv',  // Delorean, Tillbaka till framtiden
  'e-3vb2j1 e-1vidivh',  // Cillian Murphy
  'e-g5ptqg e-k54e9k e-cp1af1 e-6nlq5u e-1mrtn4l e-1j9ohgl e-efe8of',  // Succession, Waystar Royco
  'e-1r1wxvc e-1gh2zb0 e-16p4xqp e-1txvdi4',  // Dark, Winden
  'e-1ev25yo e-x3a9ne e-mg8y03',  // The Last of Us
  'e-16k4eeu e-1sanxhb',  // The White Lotus
  'e-6peid7 e-v4ffum',  // Chernobyl
  'e-szx686 e-mam6j2',  // Tjänarinnans berättelse
  'e-jm5kj4 e-650iey',  // Lejonkungen
  'e-uylf2s e-1nl6lop',  // Bioshock, Rapture
  'e-l3wz8l e-4x1fcc e-deu326',  // Valheim, Iron Gate
  'e-1k6plhv e-1erjlau',  // It Takes Two
  'e-4vqh1s e-jilgdx e-15q4mn1',  // Los Santos
  'e-1pubsp e-1jgn0qn',  // Kojima
  'e-iuq3hk e-1gi0jaw',  // Pac-Man
  'e-9e29xr e-p6q1mi e-9zh8qp e-foi0w5',  // matcha
  'e-1h9bl4g e-vollwt',  // gochujang
  'e-xy1bam e-1d15d5b',  // Aperol spritz
  'e-1wvu87j e-11odse',  // burrata
  'e-wmmlek e-em7fc7 e-afv2e4',  // cappuccino
  'e-dwp0g2 e-mn0qgk',  // miso
  'e-qt3heh e-pm6jqr',  // USB-C
  'e-41tcx7 e-vribzl e-1yamvzp',  // NFC
  'e-1nsr5gq e-jxxlwu',  // OLED
  'e-ys0tlm e-1629c8x e-1ek2czp e-54jxil',  // The Weeknd
  'e-h5m4h6 e-139x9sn',  // Ludwig Göransson
  'e-u6xttj e-1ex65k6 e-tb8cz4',  // Dua Lipa
  'e-15vh98k e-1se98et',  // Zara Larsson
  'e-11n8d7a e-wbme55',  // insulin
  'b-2aecz7 e-1yx954t',  // Valve, Steam
  'b-ls7c04 e-scmtae',  // Gröna Lund, Djurgården
  /* Barnfrågor */
  'k-10t8gko e-9v7gu3 e-1pkb4qs',  // rött ljus
  'e-1x40pet e-3ul8jm',  // bilens hjul
  'k-s8e3wu e-e43nwl e-12oljwe',  // dunderhonung
  'k-ia3313 e-zxgvzg',  // Alfons
  'k-1gkl57y e-1k2ex4f',  // Pikachu
  'k-1krmnk e-iaxu5x',  // trumma
  'k-8fswv7 e-2ys1pz',  // bilbälte
  'k-140ivkl e-sxkd6t',  // kanelbulle
  'k-d9dint e-1xubl1l',  // solen
  'k-197iq1a e-td2unu',  // öronen
  'k-1d1f41p e-dnyi7f',  // näsan
  'k-1r2fsex e-1jcgv12',  // citron
  'k-gz0otb e-16ij89y',  // telefon
  'k-1awyt16 e-1ljqza3',  // mikrofon
  'k-ipubmx e-bnkpb4',  // hörlurar
  'k-p4hueg e-1sz4tx7 e-1uvcl8u',  // hjälm
  'k-e0nmow e-rynhmw',  // fotboll
  'k-d9ut7b e-1ozvdey',  // ta bilder
  'e-1rvjt27 e-1sxhaso',  // gunga
  'k-26mqz9 e-1hlooaz e-18bfu8i',  // flytväst
  'e-145fo8 e-mi87x6',  // båtar i vattnet
  'k-19d9u39 e-1vro8yc e-1kyqkxb',  // ratten
  'e-dqh6kv e-1qxygxa',  // tutan
  'k-1u5che e-a3nqmr',  // barn: Skalman
  'k-1y6yh9p e-10nolaj',  // barn: löven på hösten
  'k-1ikk4q e-1an76ng',  // barn: björnen i idet
  'k-uroeie e-fslc1o',  // barn: frisören
  'k-ef4ezz e-5ropwr',  // barn: emojier
  'k-2oa68a e-3k0kjy',  // barn: Vaiana
  'k-58sfya e-1qnmyqx',  // barn: ankaret
  'k-770gc1 e-188a8l4',  // barn: tvålen
  'k-1szstqn e-minj0h',  // barn: årorna
  'k-as2i2l e-sdt5c8',  // barn: solkrämen
  'k-1sk6kzl e-ln0a2e',  // barn: nagellacket
  'k-g2rltv e-1rlg97u',  // barn: applåderna
  'k-11mge3d e-1iqqiia',  // barn: kam och borste
  'k-a8zr87 e-1n9syx7',  // barn: den ena avslöjar mascaran
  'k-h92fsm e-11q1jcl',  // barn: Wall-E
];

const BORT = [
  'e-1dwl7vf',  // Wallander kör ingen Peugeot 403, det gör Columbo
  'e-hfg1vt',  // Sarah Sjöström tog silver i Tokyo, inte guld
  'e-c9ylb',  // barnfråga som inte går att förstå
  'e-r9345b',  // barnfråga där svaret inte passar frågan
];
/* Markus egna barnfrågor från före 2.19.0 har alla niva 1. De här passar bättre för 5–6 år
   än för 3–4 år. Inget ändras i Homey. */
const EGNA_5_6 = new Set(('e-6hee3w e-1an76ng e-11nsgqy e-kxqh89 e-wdyexo e-sxkd6t e-y4zoky e-a3nqmr e-93562p e-17qfyos e-1u6olxq e-tit10k '
  + 'e-28c1qu e-f94s3l e-wnxib1 e-19nsscj e-jjrka3 e-10nolaj e-6lafqy e-1pebzff e-1s6q1lw e-13n1996 e-fslc1o e-ln0a2e '
  + 'e-1svt8sk e-sdt5c8 e-1nttddu e-1n9syx7 e-1ljqza3 e-78x037 e-ep30wu e-qsqg8y e-bnkpb4 e-tktci9 e-zkweis e-1qnmyqx '
  + 'e-minj0h e-n1vh9k e-14dpe4d e-11q1jcl e-3k0kjy e-ovcmed e-bzy5ph e-zxgvzg e-en8ete e-5ropwr e-1k2ex4f e-615v51 '
  + 'e-ewhrrl e-nai5bl e-glkj1v').split(' '));
