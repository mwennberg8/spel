/* Frågekampen – svaret på originalspråket.
   Är svaret ett översatt namn (en film, en figur, en högtid, en stad, ett konstverk) visas originalet inom parentes:
   "De dödas dag (Día de los Muertos)". Listan går på svaret, så den gäller också Markus egna frågor.
     'svenskt svar': 'original'
     'svenskt svar': ['original', /ord/, 'annat original', /ord/]   när samma svar kan betyda flera saker: första uttrycket
                     som finns i frågan gäller, och utan träff visas inget
   Ord som bara är översatta (hund, regnbåge), länder och svar som är svenska från början ska inte hit.
   Det som inte skrivs med våra bokstäver står så som det uttalas. Står originalet redan i frågan eller svaret visas det inte
   en gång till. Slås upp av originalFor i index.html. */
const ORIGINALNAMN = {
  /* Högtider och uttryck */
  'De dödas dag': 'Día de los Muertos', 'Alla hjärtans dag': 'Valentine’s Day', 'Bus eller godis': 'Trick or treat',
  'Stormningen av Bastiljen': 'Prise de la Bastille', 'Bastiljdagen': 'Fête nationale', 'Tacksägelsedagen': 'Thanksgiving',
  'Kinesiska nyåret': 'Chunjie', 'Sankt Patrick': 'Saint Patrick', 'Sankt Patricks dag': 'Saint Patrick’s Day',
  'Rudolf': ['Rudolph', /ren\b|renen|näsa|mule|tomte/i], 'Rudolf med röda mulen': 'Rudolph the Red-Nosed Reindeer',

  /* Film */
  'Hajen': ['Jaws', /film|spielberg|strand|regi/i], 'Sjätte sinnet': 'The Sixth Sense', 'Nyckeln till frihet': 'The Shawshank Redemption',
  'Ensam hemma': 'Home Alone', 'Måndag hela veckan': 'Groundhog Day', 'Wilhelmskriket': 'Wilhelm scream', 'Sound of Music': 'The Sound of Music',
  'Gudfadern': 'The Godfather', 'Stjärnornas krig': 'Star Wars', 'Rymdimperiet slår tillbaka': 'The Empire Strikes Back',
  'Jedins återkomst': 'Return of the Jedi', 'Tillbaka till framtiden': 'Back to the Future', 'De misstänkta': 'The Usual Suspects',
  'Gökboet': 'One Flew Over the Cuckoo’s Nest', 'När lammen tystnar': 'The Silence of the Lambs', 'Borta med vinden': 'Gone with the Wind',
  'Trollkarlen från Oz': 'The Wizard of Oz', 'I hetaste laget': 'Some Like It Hot', 'Fönstret åt gården': 'Rear Window',
  'Den gode, den onde, den fule': 'Il buono, il brutto, il cattivo', 'Den gröna milen': 'The Green Mile', 'Rädda menige Ryan': 'Saving Private Ryan',
  'Rovdjuret': ['Predator', /film|schwarzenegger/i], 'Dödligt vapen': 'Lethal Weapon', 'Jakten på den försvunna skatten': 'Raiders of the Lost Ark',
  'Närkontakt av tredje graden': 'Close Encounters of the Third Kind', '2001 – Ett rymdäventyr': '2001: A Space Odyssey',
  'De sju samurajerna': 'Shichinin no samurai', 'Min granne Totoro': 'Tonari no Totoro', 'Spirited Away': 'Sen to Chihiro no kamikakushi',
  'Amelie från Montmartre': 'Le Fabuleux Destin d’Amélie Poulain', 'En oväntad vänskap': 'Intouchables', 'Döda poeters sällskap': 'Dead Poets Society',
  'Älskling, jag krympte barnen': 'Honey, I Shrunk the Kids', 'Djävulen bär Prada': 'The Devil Wears Prada', 'Baksmällan': ['The Hangover', /film|komedi|vegas|svensexa/i],
  'Parasit': ['Gisaengchung', /film|oscar|korea/i], 'Det femte elementet': 'The Fifth Element', 'Fantastiska vidunder': 'Fantastic Beasts',
  'Vem vill bli miljonär?': 'Who Wants to Be a Millionaire?',
  'Terminator 2 – Domedagen': 'Terminator 2: Judgment Day', 'Det våras för sheriffen': 'Blazing Saddles', 'Det våras för rymden': 'Spaceballs', 'Det våras för Hitler': 'The Producers',
  'Titta vi flyger': 'Airplane!', 'Den nakna pistolen': 'The Naked Gun', 'Polisskolan': 'Police Academy', 'Snuten i Hollywood': 'Beverly Hills Cop', 'Ombytta roller': 'Trading Places',
  'En ding, ding, ding, ding värld': 'It’s a Mad, Mad, Mad, Mad World', 'Flykten från Alcatraz': 'Escape from Alcatraz',
  'Den stora flykten': 'The Great Escape', 'De tolv edsvurna männen': '12 Angry Men', 'Förföljaren': ['The Searchers', /wayne|ford|western/i], 'Sista natten med gänget': 'American Graffiti',
  'Apornas planet': 'Planet of the Apes', 'Maffiabröder': 'Goodfellas', 'Den tredje mannen': 'The Third Man', 'Studie i brott': 'Vertigo', 'Fåglarna': ['The Birds', /film|hitchcock/i],
  'I sista minuten': ['North by Northwest', /hitchcock|film/i], 'Mannen som visste för mycket': 'The Man Who Knew Too Much', 'Frukost på Tiffany’s': 'Breakfast at Tiffany’s',
  'Den engelske patienten': 'The English Patient', 'Dansar med vargar': 'Dances with Wolves', 'Ett päron till farsa': 'National Lampoon’s Vacation',
  'Ett päron till farsa firar jul': 'National Lampoon’s Christmas Vacation', 'Nu är det jul igen': ['The Santa Clause', /film|tim allen/i], 'Fyra bröllop och en begravning': 'Four Weddings and a Funeral',
  'Den där Mary': 'There’s Something About Mary', 'Sömnlös i Seattle': 'Sleepless in Seattle', 'När Harry träffade Sally': 'When Harry Met Sally…',
  'Djävulens advokat': 'The Devil’s Advocate', 'Det stora blå': 'Le Grand Bleu', 'Livet är underbart': ['La vita è bella', /ital|benigni/i, 'It’s a Wonderful Life', /jul|ängel|capra|1946/i],
  'Cykeltjuven': 'Ladri di biciclette', 'Det ljuva livet': 'La dolce vita', 'Pans labyrint': 'El laberinto del fauno', 'De andras liv': 'Das Leben der Anderen',
  'Undergången': ['Der Untergang', /hitler|bunker|film/i], 'Babettes gästabud': 'Babettes gæstebud', 'En runda till': 'Druk', 'Festen': ['Festen', /vinterberg|dansk/i],
  'Jakten': ['Jagten', /mikkelsen|vinterberg/i], 'Det levande slottet': 'Hauru no ugoku shiro', 'Kikis expressbud': 'Majo no takkyubin',
  'Prinsessan Mononoke': 'Mononoke-hime', 'Sagan om de två tornen': 'The Two Towers', 'Sagan om konungens återkomst': 'The Return of the King',
  'Konungens återkomst': 'The Return of the King', 'Härskarringen: Sagan om de två tornen': 'The Two Towers', 'Härskarringen: Sagan om konungens återkomst': 'The Return of the King',
  'Hobbit – En oväntad resa': 'The Hobbit: An Unexpected Journey', 'Svarta änkan': ['Black Widow', /marvel|film|hjälte|johansson/i], 'Järnmannen': ['Iron Man', /marvel|hjälte/i],
  'Star Wars: Det mörka hotet': 'Star Wars: The Phantom Menace', 'Det mörka hotet': 'The Phantom Menace', 'Klonerna anfaller': 'Attack of the Clones', 'Mörkrets hämnd': 'Revenge of the Sith',
  'Nytt hopp': ['A New Hope', /star wars|stjärn/i], 'Den tunna röda linjen': 'The Thin Red Line', 'Den osynlige mannen': 'The Invisible Man',
  'På västfronten intet nytt': 'Im Westen nichts Neues', 'Benjamin Buttons otroliga liv': 'The Curious Case of Benjamin Button',
  'Mitt stora feta grekiska bröllop': 'My Big Fat Greek Wedding', 'Jag, robot': 'I, Robot', 'Drömmarnas fält': 'Field of Dreams',
  'Farlig förbindelse': 'Fatal Attraction', 'Farligt begär': 'Dangerous Liaisons', 'Förhäxad': ['Charmed', /serie|häx|systrar/i], 'Den perfekta stormen': 'The Perfect Storm', 'Hemligheten i deras ögon': 'El secreto de sus ojos',
  'Natt på museet': 'Night at the Museum', 'Liftarens guide till galaxen': 'The Hitchhiker’s Guide to the Galaxy', 'Jakten på Röd Oktober': 'The Hunt for Red October',
  'Tjuren från Bronx': 'Raging Bull', 'Mannen som kunde tala med hästar': 'The Horse Whisperer', 'Sista tangon i Paris': 'Ultimo tango a Parigi', 'Troja': ['Troy', /film|brad pitt/i],
  'Den stora skönheten': 'La grande bellezza',   'Kvinnor på gränsen till nervsammanbrott': 'Mujeres al borde de un ataque de nervios', 'Allt om min mamma': 'Todo sobre mi madre',
  'Lång dags färd mot natt': 'Long Day’s Journey into Night', 'En handelsresandes död': 'Death of a Salesman', 'Linje Lusta': 'A Streetcar Named Desire',
  'Trassel': ['Tangled', /disney|rapunzel|film/i], 'Modig': ['Brave', /pixar|disney|merida|film/i], 'Röjar-Ralf': 'Wreck-It Ralph', 'Själen': ['Soul', /pixar/i],
  'Framåt': ['Onward', /pixar/i], 'Den gode dinosaurien': 'The Good Dinosaur', 'Svärdet i stenen': 'The Sword in the Stone', 'Aristocats': 'The Aristocats',
  'Bernard och Bianca': 'The Rescuers', 'Micke och Molle': 'The Fox and the Hound', 'Mästerdetektiven Basil Mus': 'The Great Mouse Detective',
  'Ringaren i Notre Dame': 'The Hunchback of Notre Dame', 'Atlantis – En försvunnen värld': 'Atlantis: The Lost Empire', 'Skattkammarplaneten': 'Treasure Planet',
  'Björnbröder': 'Brother Bear', 'Lilla kycklingen': 'Chicken Little', 'Kejsarens nya stil': 'The Emperor’s New Groove', 'Hotell Transylvanien': 'Hotel Transylvania',
  'Flykten från hönsgården': 'Chicken Run', 'Det regnar köttbullar': 'Cloudy with a Chance of Meatballs', 'Husdjurens hemliga liv': 'The Secret Life of Pets', 'Lego-filmen': 'The Lego Movie',
  'Landet för längesedan': 'The Land Before Time', 'Babe – den modiga grisen': 'Babe', 'Babe – Den modiga lilla grisen': 'Babe', 'Mästerkatten': 'Puss in Boots',
  'Mästerkatten i stövlarna': 'Puss in Boots', 'Askungen': ['Cinderella', /disney|film/i, 'Cendrillon', /./], 'Mästerdetektiven Pikachu': 'Pokémon Detective Pikachu',
  'Hjulben': ['Road Runner', /gråben|looney|prärie|tecknad/i], 'Postis Per': 'Postman Pat', 'Katten i hatten': 'The Cat in the Hat', 'Grinchen': 'The Grinch',
  'Ensam hemma 2 – Vilse i New York': 'Home Alone 2: Lost in New York', 'Ensam hemma 2': 'Home Alone 2',

  /* Tecknat och barnfilm */
  'Frost': ['Frozen', /film|disney|elsa|olof/i], 'Frost 2': 'Frozen II', 'Vaiana': 'Moana', 'Insidan ut': 'Inside Out', 'Upp': ['Up', /film|pixar|ballong/i],
  'Hitta Nemo': 'Finding Nemo', 'Hitta Doris': 'Finding Dory', 'Doris': ['Dory', /nemo|fisk|film/i], 'Råttatouille': 'Ratatouille',
  'Superhjältarna': ['The Incredibles', /film|pixar|familj/i], 'Bilar': ['Cars', /film|pixar|mcqueen/i], 'Blixten McQueen': 'Lightning McQueen', 'Bärgarn': 'Mater',
  'Ett småkryps liv': 'A Bug’s Life', 'Draktränaren': 'How to Train Your Dragon', 'Dumma mej': 'Despicable Me', 'Minionerna': 'Minions',
  'Lejonkungen': 'The Lion King', 'Skönheten och odjuret': 'Beauty and the Beast', 'Djungelboken': 'The Jungle Book', 'Lady och Lufsen': 'Lady and the Tramp',
  'Madagaskar': ['Madagascar', /film|dreamworks/i], 'Olof': ['Olaf', /frost|snögubbe|film/i], 'Kristoffer': ['Kristoff', /frost|film/i], 'Slå dig fri': 'Let It Go',
  'Prinsessan och grodan': 'The Princess and the Frog', 'Pongo och de 101 dalmatinerna': 'One Hundred and One Dalmatians', 'Ringaren i Notre-Dame': 'Notre-Dame de Paris',
  'Pyjamashjältarna': 'PJ Masks', 'Brandman Sam': 'Fireman Sam', 'Byggare Bob': 'Bob the Builder', 'Greta Gris': 'Peppa Pig', 'Svampbob Fyrkant': 'SpongeBob SquarePants', 'Svampbob': 'SpongeBob',
  'Patrik': ['Patrick Star', /svampbob/i], 'Bläckvard': 'Squidward', 'Herr Krabba': 'Mr. Krabs', 'Familjen Flinta': 'The Flintstones',
  'Simpsons': 'The Simpsons', 'Turtles': 'Teenage Mutant Ninja Turtles', 'Thomas och vännerna': 'Thomas & Friends',

  /* Figurer */
  'Kalle Anka': 'Donald Duck', 'Musse Pigg': 'Mickey Mouse', 'Mimmi Pigg': 'Minnie Mouse', 'Mimmi': ['Minnie', /musse/i], 'Långben': ['Goofy', /disney|musse|kalle|hund/i], 'Kajsa Anka': 'Daisy Duck',
  'Joakim von Anka': 'Scrooge McDuck', 'Knatte, Fnatte och Tjatte': 'Huey, Dewey and Louie', 'Oppfinnar-Jocke': 'Gyro Gearloose',
  'Alexander Lukas': 'Gladstone Gander', 'Farmor Anka': 'Grandma Duck', 'Björnligan': 'The Beagle Boys', 'Magica de Hex': 'Magica De Spell',
  'Svarte Petter': ['Pete', /musse|disney|kalle/i], 'Piff och Puff': 'Chip ’n’ Dale', 'Stora stygga vargen': 'The Big Bad Wolf', 'Stampe': ['Thumper', /bambi/i],
  'Toker': 'Dopey', 'Kloker': 'Doc', 'Butter': ['Grumpy', /dvärg/i], 'Glader': 'Happy', 'Trötter': 'Sleepy', 'Blyger': 'Bashful', 'Prosit': ['Sneezy', /dvärg/i],
  'Stålmannen': 'Superman', 'Läderlappen': ['Batman', /film|hjälte|gotham|robin|serie|joker/i, 'Die Fledermaus', /operett|strauss/i], 'Spindelmannen': 'Spider-Man', 'Fantomen': ['The Phantom', /serie|hjälte|dödskalle/i],
  'Fantomen på Operan': 'The Phantom of the Opera', 'Hulken': 'The Hulk', 'Smurfarna': 'Les Schtroumpfs', 'Kapten Haddock': 'Capitaine Haddock', 'Professor Kalkyl': 'Professeur Tournesol',
  'Dupondtarna': 'Dupond et Dupont', 'Miraculix': 'Panoramix', 'Trubadurix': 'Assurancetourix', 'Ratata': 'Rantanplan', 'Bröderna Dalton': 'Les Dalton',
  'Snobben': 'Snoopy', 'Karl-Alfred': 'Popeye', 'Snurre Sprätt': 'Bugs Bunny', 'Hacke Hackspett': 'Woody Woodpecker', 'Gråben': ['Wile E. Coyote', /hjulben|prärie/i],
  'Nalle Puh': 'Winnie-the-Pooh', 'Nasse': ['Piglet', /puh/i], 'Tiger': ['Tigger', /puh/i], 'I-or': 'Eeyore', 'Kängu': 'Kanga', 'Tingeling': 'Tinker Bell',
  'Kapten Krok': 'Captain Hook', 'Landet Ingenstans': 'Neverland', 'Dödsstjärnan': 'Death Star', 'Midgård': ['Middle-earth', /ringen|tolkien|hobbit|frodo/i], 'Fylke': ['The Shire', /hobbit|ringen|frodo|bilbo/i],
  'Diagongränden': 'Diagon Alley', 'Sorteringshatten': 'The Sorting Hat', 'Halvblodslägret': 'Camp Half-Blood', 'Enderdraken': 'Ender Dragon', 'Netherit': 'Netherite',

  /* Böcker och sagor */
  'Harry Potter och de vises sten': 'Harry Potter and the Philosopher’s Stone', 'Harry Potter och Hemligheternas kammare': 'Harry Potter and the Chamber of Secrets',
  'Harry Potter och fången från Azkaban': 'Harry Potter and the Prisoner of Azkaban', 'Harry Potter och den flammande bägaren': 'Harry Potter and the Goblet of Fire',
  'Harry Potter och Fenixorden': 'Harry Potter and the Order of the Phoenix', 'Harry Potter och Halvblodsprinsen': 'Harry Potter and the Half-Blood Prince',
  'Harry Potter och dödsrelikerna': 'Harry Potter and the Deathly Hallows', 'De vises sten': ['The Philosopher’s Stone', /potter/i],
  'Sagan om ringen': 'The Lord of the Rings', 'Härskarringen': 'The Lord of the Rings', 'Bilbo': ['The Hobbit', /bok/i], 'Hungerspelen': 'The Hunger Games',
  'Da Vinci-koden': 'The Da Vinci Code', 'Kvinnan på tåget': 'The Girl on the Train', 'Femtio nyanser av honom': 'Fifty Shades of Grey', 'Femtio nyanser': 'Fifty Shades of Grey',
  'Flyga drake': ['The Kite Runner', /bok|roman|hosseini/i], 'Alkemisten': 'O Alquimista', 'Flugornas herre': 'Lord of the Flies', 'Den gamle och havet': 'The Old Man and the Sea',
  'Räddaren i nöden': 'The Catcher in the Rye', 'Brott och straff': 'Prestuplenije i nakazanije', 'Krig och fred': 'Vojna i mir', 'Hundra år av ensamhet': 'Cien años de soledad',
  'Den lille prinsen': 'Le Petit Prince', 'Lille prinsen': 'Le Petit Prince', 'Processen': ['Der Process', /kafka/i], 'Förvandlingen': ['Die Verwandlung', /kafka|insekt|skalbagge/i],
  'Djurfarmen': 'Animal Farm', 'De tre musketörerna': 'Les Trois Mousquetaires', 'Greven av Monte Cristo': 'Le Comte de Monte-Cristo',
  'Jorden runt på 80 dagar': 'Le Tour du monde en quatre-vingts jours', 'En världsomsegling under havet': 'Vingt mille lieues sous les mers',
  'Den gudomliga komedin': 'La Divina Commedia', 'Skattkammarön': 'Treasure Island', 'Gullivers resor': 'Gulliver’s Travels', 'Stolthet och fördom': 'Pride and Prejudice',
  'Svindlande höjder': 'Wuthering Heights', 'Alice i Underlandet': 'Alice’s Adventures in Wonderland', 'Häxan och lejonet': 'The Lion, the Witch and the Wardrobe',
  'Kalle och chokladfabriken': 'Charlie and the Chocolate Factory', 'Stora vänliga jätten': 'The BFG', 'Dagbok för alla mina fans': 'Diary of a Wimpy Kid', 'Kapten Kalsong': 'Captain Underpants',
  'Sofies värld': 'Sofies verden', 'En julsaga': 'A Christmas Carol', 'Ett dockhem': 'Et dukkehjem', 'Romeo och Julia': 'Romeo and Juliet', 'En midsommarnattsdröm': 'A Midsummer Night’s Dream',
  'Den siste mohikanen': 'The Last of the Mohicans', 'Den mycket hungriga larven': 'The Very Hungry Caterpillar', 'Bockarna Bruse': 'De tre bukkene Bruse', 'Min kamp': ['Min kamp', /knausg/i, 'Mein Kampf', /hitler/i],
  'Snövit': 'Schneewittchen', 'Törnrosa': 'Dornröschen', 'Rödluvan': 'Rotkäppchen', 'Hans och Greta': 'Hänsel und Gretel', 'Den fula ankungen': 'Den grimme Ælling', 'Fula ankungen': 'Den grimme Ælling',
  'Kejsarens nya kläder': 'Kejserens nye Klæder', 'Snödrottningen': 'Snedronningen', 'Prinsessan på ärten': 'Prinsessen på Ærten', 'Tummelisa': 'Tommelise',
  'Flickan med svavelstickorna': 'Den lille Pige med Svovlstikkerne', 'Tre små grisar': 'The Three Little Pigs', 'De tre små grisarna': 'The Three Little Pigs', 'Guldlock': 'Goldilocks',
  'Den lilla sjöjungfrun': ['The Little Mermaid', /film|ariel|disney/i, 'Den lille Havfrue', /./],
  'Dödssynden': 'To Kill a Mockingbird', 'Den store Gatsby': 'The Great Gatsby', 'Möss och människor': 'Of Mice and Men', 'Vredens druvor': 'The Grapes of Wrath',
  'Öster om Eden': 'East of Eden', 'Farväl till vapnen': 'A Farewell to Arms', 'Klockan klämtar för dig': 'For Whom the Bell Tolls', 'Och solen har sin gång': 'The Sun Also Rises',
  'Moby Dick': 'Moby-Dick', 'Den hemliga trädgården': 'The Secret Garden', 'Den hemliga historien': 'The Secret History', 'Steglitsan': 'The Goldfinch', 'Ett litet liv': 'A Little Life',
  'Min fantastiska väninna': 'L’amica geniale', 'Rosens namn': 'Il nome della rosa', 'Utlänningen': ['L’Étranger', /camus/i], 'Främlingen': ['L’Étranger', /camus/i],
  'Pesten': ['La Peste', /camus/i], 'Samhällets olycksbarn': 'Les Misérables', 'Fru Bovary': 'Madame Bovary', 'Resan till jordens medelpunkt': 'Voyage au centre de la Terre',
  'Den hemlighetsfulla ön': 'L’Île mystérieuse', 'Bröderna Karamazov': 'Bratja Karamazovy', 'Idioten': ['Idiot', /dostojevskij/i], 'Mästaren och Margarita': 'Master i Margarita',
  'Körsbärsträdgården': 'Visjnjovyj sad', 'Mordet på Orientexpressen': 'Murder on the Orient Express', 'Döden på Nilen': 'Death on the Nile',
  'Och så var de bara en': 'And Then There Were None', 'Baskervilles hund': 'The Hound of the Baskervilles', 'Fröken Smillas känsla för snö': 'Frøken Smillas fornemmelse for sne',
  'Snömannen': ['Snømannen', /nesbø|hole/i], 'Kärlek i kolerans tid': 'El amor en los tiempos del cólera', 'Andarnas hus': 'La casa de los espíritus',
  'Vindens skugga': 'La sombra del viento', 'Tusen strålande solar': 'A Thousand Splendid Suns', 'Där kräftorna sjunger': 'Where the Crawdads Sing',
  'Torsdagsmordklubben': 'The Thursday Murder Club', 'Normala människor': 'Normal People', 'Det slutar med oss': 'It Ends with Us', 'Fjärde vingen': 'Fourth Wing',
  'En hov av taggar och rosor': 'A Court of Thorns and Roses', 'Tatueraren i Auschwitz': 'The Tattooist of Auschwitz', 'Pojken i randig pyjamas': 'The Boy in the Striped Pyjamas',
  'Boktjuven': 'The Book Thief', 'Förr eller senare exploderar jag': 'The Fault in Our Stars', 'Den lilla bokhandeln i Paris': 'Das Lavendelzimmer',
  'Tjänarinnans berättelse': 'The Handmaid’s Tale', 'En tjänarinnas berättelse': 'The Handmaid’s Tale', 'Återstoden av dagen': 'The Remains of the Day',
  'Vegetarianen': ['Chaesikjuuija', /han kang|korea/i], 'Norwegian Wood': 'Noruwei no mori', 'Kafka på stranden': 'Umibe no Kafuka',
  'Sapiens – En kort historik över mänskligheten': 'Kitzur toldot ha-enoshut', 'Konsten att vinna vänner': 'How to Win Friends and Influence People',
  'Hur man vinner vänner': 'How to Win Friends and Influence People', 'Trekropparsproblemet': 'San ti', 'Du sköna nya värld': 'Brave New World',
  'Sagan om is och eld': 'A Song of Ice and Fire', 'Kampen om järntronen': 'A Game of Thrones', 'Om jag kan stanna': 'If I Stay', 'Det': ['It', /stephen king|clown|pennywise/i],
  'Varsel': ['The Shining', /king|overlook|kubrick|nicholson/i], 'Lida': ['Misery', /king/i], 'Jurtjyrkogården': ['Pet Sematary', /./], 'Pestens tid': 'The Stand',
  'Dr Jekyll och Mr Hyde': 'Strange Case of Dr Jekyll and Mr Hyde', 'Tom Sawyers äventyr': 'The Adventures of Tom Sawyer', 'Huckleberry Finns äventyr': 'Adventures of Huckleberry Finn',
  'Skriet från vildmarken': 'The Call of the Wild', 'Unga kvinnor': 'Little Women', 'Anne på Grönkulla': 'Anne of Green Gables', 'Det susar i säven': 'The Wind in the Willows',
  'Sagan om Pelle Kanin': 'The Tale of Peter Rabbit', 'Pelle Kanin': 'Peter Rabbit', 'Till vildingarnas land': 'Where the Wild Things Are',
  'Den oändliga historien': 'Die unendliche Geschichte', 'Momo eller kampen om tiden': 'Momo', 'Emil och detektiverna': 'Emil und die Detektive', 'Anne Franks dagbok': 'Het Achterhuis',
  'Pinocchios äventyr': 'Le avventure di Pinocchio', 'Tusen och en natt': ['Alf layla wa-layla', /saga|sagor|bok|scheherazade|aladdin/i], 'Häxorna': ['The Witches', /dahl/i], 'Den fantastiska räven': 'Fantastic Mr Fox',
  'James och jättepersikan': 'James and the Giant Peach', 'Danny – bäst i världen': 'Danny, the Champion of the World', 'Percy Jackson och Olympens gudar': 'Percy Jackson & the Olympians',
  'Gruffalon': 'The Gruffalo', 'Stolthet & fördom': 'Pride & Prejudice', 'Förnuft och känsla': 'Sense and Sensibility', 'Fattar eld': ['Catching Fire', /hunger|katniss|collins/i],
  'Revolt': ['Mockingjay', /hunger|katniss|collins/i], 'Ringarnas herre': 'The Lord of the Rings', 'Odysséen': 'Odysseia', 'Iliaden': 'Ilias', 'Fursten': ['Il Principe', /machiavelli/i],
  'Kapitalet': ['Das Kapital', /marx/i],

  /* Tv */
  'Vänner': ['Friends', /serie|ross|rachel|joey|central perk|chandler/i], 'Arkiv X': 'The X-Files', 'Fortet': ['Fort Boyard', /fång/i], 'Fångarna på fortet': 'Fort Boyard', 'Huset fullt': 'Full House', 'Familjen Addams': 'The Addams Family',
  'Mord och inga visor': 'Murder, She Wrote', 'Morden i Midsomer': 'Midsomer Murders', 'Ungkarlen': 'The Bachelor',
  'Hem till gården': 'Emmerdale', 'Våra värsta år': 'Married… with Children', 'Alla älskar Raymond': 'Everybody Loves Raymond', 'Alla hatar Chris': 'Everybody Hates Chris',
  'Glamour': ['The Bold and the Beautiful', /serie|såpa|forrester/i], 'Våra bästa år': 'Days of Our Lives', 'Pang i bygget': 'Fawlty Towers', 'Svarte Orm': 'Blackadder',
  '\'Allå, \'allå, \'emliga armén': '’Allo ’Allo!', 'Krutgubbar': 'Dad’s Army', 'Helt hysteriskt': 'Absolutely Fabulous', 'Skenet bedrar': 'Keeping Up Appearances',
  'Herrskap och tjänstefolk': 'Upstairs, Downstairs', 'Familjen Macahan': 'How the West Was Won', 'Lilla huset på prärien': 'Little House on the Prairie',
  'Huset på prärien': 'Little House on the Prairie', 'På heder och samvete': ['A Few Good Men', /film|cruise|nicholson/i, 'JAG', /serie/i], 'Pantertanter': 'The Golden Girls', 'Brottet': ['Forbrydelsen', /dansk|sarah lund|serie/i],
  'Örnen': ['Ørnen', /dansk|serie/i], 'Livvakterna': ['Livvagterne', /dansk|serie/i], 'Arvingarna': ['Arvingerne', /\bdansk|serie/i], 'De fantastiska fyra': 'Fantastic Four',
  'Fantastiska fyran': 'Fantastic Four', 'Räddningspatrullen': 'Rescue Rangers', 'Katten Gustaf': 'Garfield', 'Gustaf': ['Garfield', /katt|lasagne/i], 'Rosa Pantern': 'The Pink Panther',
  'Tom och Jerry': 'Tom and Jerry', 'Mupparna': 'The Muppets', 'Mupparnas julsaga': 'The Muppet Christmas Carol', 'Kermit': ['Kermit the Frog', /groda|mupp/i], 'Fraggel Rock': 'Fraggle Rock',
  'Fragglarna': 'Fraggle Rock', 'Kakmonstret': 'Cookie Monster', 'Sesam': ['Sesame Street', /serie|program|mupp/i],

  /* Musik */
  'De fyra årstiderna': 'Le quattro stagioni', 'Svansjön': 'Lebedinoje ozero', 'Nötknäpparen': ['Sjtjelkuntjik', /balett|tjajkovskij|musik/i], 'Trollflöjten': 'Die Zauberflöte', 'Månskenssonaten': 'Mondscheinsonate',
  'Barberaren i Sevilla': 'Il barbiere di Siviglia', 'Figaros bröllop': 'Le nozze di Figaro', 'Tolvskillingsoperan': 'Die Dreigroschenoper', 'Blinka lilla stjärna': 'Twinkle, Twinkle, Little Star',
  'Bä bä vita lamm': 'Baa, Baa, Black Sheep', 'Imse vimse spindel': 'Itsy Bitsy Spider', 'Hjulen på bussen': 'The Wheels on the Bus', 'Broder Jakob': 'Frère Jacques',
  'Stilla natt': 'Stille Nacht', 'Bjällerklang': 'Jingle Bells', 'Marseljäsen': 'La Marseillaise', 'Internationalen': 'L’Internationale',

  /* Konst och priser */
  'Skriet': 'Skrik', 'Mona Lisa': 'La Gioconda', 'Nattvakten': 'De Nachtwacht', 'Stjärnenatt': 'De sterrennacht', 'Flickan med pärlörhänget': 'Meisje met de parel', 'Flickan med pärlörhänge': 'Meisje met de parel',
  'Nattvarden': ['L’Ultima Cena', /vinci|milano|målning/i], 'Tänkaren': 'Le Penseur', 'Kyssen': ['Der Kuss', /klimt/i, 'Le Baiser', /rodin/i], 'Venus födelse': 'La nascita di Venere', 'Näckrosor': ['Nymphéas', /monet/i],
  'Sixtinska kapellet': 'Cappella Sistina', 'Guldpalmen': 'Palme d’Or', 'Guldbjörnen': 'Goldener Bär', 'Guldlejonet': 'Leone d’oro', 'Guldbollen': ['Ballon d’Or', /världens|messi|ronaldo/i],

  /* Byggnader och platser */
  'Eiffeltornet': 'La tour Eiffel', 'Frihetsgudinnan': 'The Statue of Liberty', 'Vita huset': 'The White House', 'Triumfbågen': 'Arc de Triomphe', 'Louvren': 'Le Louvre', 'Colosseum': 'Colosseo',
  'Lutande tornet i Pisa': 'Torre di Pisa', 'Lutande tornet': 'Torre di Pisa', 'Kinesiska muren': 'Wanli Changcheng', 'Förbjudna staden': 'Zijincheng', 'Himmelska fridens torg': 'Tiananmen', 'Röda torget': 'Krasnaja plosjtjad',
  'Petersplatsen': 'Piazza San Pietro', 'Peterskyrkan': 'Basilica di San Pietro', 'Markusplatsen': 'Piazza San Marco', 'Suckarnas bro': 'Ponte dei Sospiri', 'Spanska trappan': 'Scalinata di Trinità dei Monti', 'Karlsbron': 'Karlův most',
  'Berlinmuren': 'Berliner Mauer', 'Taffelberget': 'Table Mountain', 'Niagarafallen': 'Niagara Falls', 'Victoriafallen': 'Victoria Falls', 'Klippiga bergen': 'Rocky Mountains', 'Anderna': 'Los Andes', 'Titicacasjön': 'Lago Titicaca', 'Påskön': 'Rapa Nui',
  'Hooverdammen': 'Hoover Dam', 'Titicacasjön': 'Lago Titicaca', 'Iguazúfallen': 'Cataratas del Iguazú', 'De tre ravinernas damm': 'Sanxia', 'Mecka': 'Makkah', 'Jalta': 'Yalta',
  'Helsingfors': 'Helsinki', 'Nicosia': 'Lefkosía', 'Tirana': 'Tiranë', 'Ulan Bator': 'Ulaanbaatar', 'Tasjkent': 'Toshkent', 'Jerevan': 'Yerevan',
  'Vesuvius': 'Vesuvio', 'Kap Horn': 'Cabo de Hornos', 'Godahoppsudden': 'Cape of Good Hope', 'Themsen': 'Thames', 'Rhen': 'Rhein', 'Bodensjön': 'Bodensee', 'Gardasjön': 'Lago di Garda', 'Comosjön': 'Lago di Como', 'Genèvesjön': 'Lac Léman',
  'Kanarieöarna': 'Islas Canarias', 'Balearerna': 'Illes Balears', 'Azorerna': 'Açores', 'Kreta': 'Kriti', 'Rhodos': 'Rodos', 'Korfu': 'Kerkyra', 'Sicilien': 'Sicilia', 'Sardinien': 'Sardegna', 'Korsika': 'Corse',
  'Transsibiriska järnvägen': 'Transsibirskaja magistral', 'Eurotunneln': 'The Channel Tunnel',

  /* Städer */
  'Venedig': 'Venezia', 'Rom': ['Roma', /stad|italien|colosseum|påve|romar|fontän/i], 'Neapel': 'Napoli', 'Genua': ['Genova', /stad|ital|möte/i], 'Turin': 'Torino', 'Florens': 'Firenze', 'Köpenhamn': 'København', 'Helsingör': 'Helsingør', 'Peking': 'Beijing',
  'Bryssel': 'Bruxelles', 'Lissabon': 'Lisboa', 'Prag': 'Praha', 'Bukarest': 'București', 'Belgrad': 'Beograd', 'Aten': 'Athina', 'Kapstaden': 'Cape Town', 'Kairo': 'al-Qahira', 'Havanna': 'La Habana', 'Mexico City': 'Ciudad de México',

  /* Historia, samhälle och rymd */
  'Christofer Columbus': 'Cristoforo Colombo', 'Columbus': ['Cristoforo Colombo', /amerika|sjöfar|upptäck/i], 'Djingis khan': 'Chinggis Khaan', 'Henrik VIII': 'Henry VIII', 'Ludvig XIV': 'Louis XIV', 'Ludvig XVI': 'Louis XVI', 'Solkungen': 'Le Roi Soleil',
  'Edvard VIII': 'Edward VIII', 'Viktoria': ['Victoria', /brit|engelsk/i], 'Johannes Paulus II': 'Jan Paweł II', 'Franciskus': ['Francisco', /påve/i], 'Kalla kriget': 'The Cold War', 'Falklandskriget': 'The Falklands War', 'Manhattanprojektet': 'The Manhattan Project', 'Järnridån': 'The Iron Curtain', 'Järnladyn': 'The Iron Lady',
  'Franska revolutionen': 'La Révolution française', 'Westfaliska freden': 'Westfälischer Friede', 'Solidaritet': 'Solidarność', 'Gula västarna': 'Gilets jaunes', 'Panamadokumenten': 'Panama Papers', 'Millenniebuggen': 'The millennium bug',
  'Rosettastenen': 'The Rosetta Stone', 'Röda Korset': 'Croix-Rouge', 'Läkare utan gränser': 'Médecins sans frontières', 'Förenta nationerna': 'United Nations', 'Rädda Barnen': 'Save the Children', 'Frälsningsarmén': 'The Salvation Army',
  'Världsnaturfonden': 'World Wide Fund for Nature', 'För dig-sidan': 'For You', 'Moores lag': 'Moore’s law', 'Halleys komet': 'Halley’s Comet', 'Stora röda fläcken': 'The Great Red Spot',

  /* Mat och spel */
  'Wienerschnitzel': 'Wiener Schnitzel', 'Hollandaisesås': 'Sauce hollandaise', 'Bearnaisesås': 'Sauce béarnaise', 'Monopol': ['Monopoly', /spel/i], 'Rubiks kub': 'Rubik-kocka', 'Den försvunna diamanten': 'Afrikan tähti',
};

/* Begrepp som heter något på både svenska och engelska, där båda är rätt och det engelska också används i Sverige
   (2.46.0, Markus 2027-01-01): "Laxstjärt (sinkning, dovetail)". Samma regler som i ORIGINALNAMN. | skiljer olika former av
   samma svar. Vardagsord där ingen i Sverige säger det engelska (hund, paraply) ska inte hit. */
const BEGREPP = {
  /* Hem, mat och kläder */
  'Laxstjärt|Laxstjärtsfog|Laxstjärtar|Sinkning': 'dovetail', 'Fiskbensmönster|Fiskben': ['herringbone', /golv|parkett|mönster/i], 'Insexnyckel': 'Allen key', 'Lacknafta': 'white spirit', 'Bäddmadrass': 'topper',
  'Bubbelte': 'bubble tea', 'Surdeg': 'sourdough', 'Periodisk fasta': 'intermittent fasting', 'Smashburgare': 'smash burger', 'Varmkorv': 'hot dog', 'Snabbmat': 'fast food', 'Airfryer': 'varmluftsfritös',
  'Munkjacka|Huvtröja': 'hoodie', 'Collegetröja': 'sweatshirt', 'Magväska': 'fanny pack', 'Snusnäsduk': 'bandana',

  /* Teknik och internet */
  'Tvåfaktorsautentisering|Tvåfaktorsinloggning': 'two-factor authentication, 2FA', 'Smartklocka': 'smartwatch', 'Flygplansläge': 'flight mode', 'Brusreducering': 'noise cancelling', 'Laddbox': 'wallbox',
  'Röstassistent': 'voice assistant', 'Powerbank': 'nödladdare', 'Pekskärm': 'touchscreen', 'Artificiell intelligens': 'AI', 'Processor|Processorn': 'CPU', 'Surfplatta': 'tablet', 'Webbkamera': 'webcam',
  'USB-minne': 'USB stick', 'Molnet': ['the cloud', /fil|lagr|spar|bild|internet|data|server/i], 'Drönare': 'drone', 'VR-glasögon': 'VR headset', 'E-bläck': 'e-ink', 'Skrivare': 'printer', 'Webbläsare': 'browser', 'Ladda ner': 'download',
  'Skräppost': 'spam', 'Nätfiske': 'phishing', 'Utpressningsvirus': 'ransomware', 'Säkerhetskopia|Säkerhetskopiering|Backup': ['backup', /./], 'Brandvägg': 'firewall', 'Öppen källkod': 'open source', 'Skärmdump|Skärmbild': 'screenshot', 'Skärmtid': 'screen time',
  'Streckkod': 'barcode', 'Bredband': 'broadband', 'Sakernas internet': 'Internet of Things, IoT', 'Maskininlärning': 'machine learning', 'Djupfejk': 'deepfake', 'Språkmodell': 'large language model, LLM',
  'Förstärkt verklighet': 'augmented reality, AR', 'Virtuell verklighet': 'virtual reality, VR', 'Blockkedja': 'blockchain', 'Ansiktsigenkänning': 'face recognition', 'Mörkt läge': 'dark mode', 'Bärbar dator': 'laptop',
  'Spellista': 'playlist', 'Följare': 'followers', 'Influerare': 'influencer', 'Livesändning': 'livestream', 'Klickbete': 'clickbait', 'Falska nyheter|Fejknyheter': 'fake news', 'Miniatyrbild': 'thumbnail', 'Hjärnröta': 'brain rot', 'Unboxing': 'uppackning',
  'Gräsrotsfinansiering': 'crowdfunding', 'Grönmålning': 'greenwashing', 'Delningsekonomi': 'sharing economy', 'Uppstartsbolag': 'startup', 'Riskkapital': 'venture capital', 'Enhörning': ['unicorn', /företag|bolag|miljard/i], 'Utbrändhet': 'burnout',

  /* Bilar och båtar */
  'Farthållare|Farthållaren': 'cruise control', 'Laddhybrid': 'plug-in hybrid', 'Vattenplaning': 'aquaplaning', 'Krockkudde|Krockkudden': ['airbag', /bil|ratt|krock/i], 'Sport utility vehicle|SUV': 'stadsjeep',
  'Sittbrunn|Sittbrunnen': 'cockpit', 'Vinsch': 'winch', 'Bogpropeller': 'bow thruster', 'Utombordare': 'outboard', 'Vattenskoter': 'jet ski', 'Elsparkcykel': 'e-scooter',

  /* Sport, spel och fritid */
  'Hörna': ['corner', /fotboll|mål|boll|flagga/i], 'Straff|Straffspark': ['penalty', /fotboll|mål|boll/i], 'Frispark': 'free kick', 'Självmål': 'own goal', 'Hålla nollan': 'clean sheet', 'Förlängning': ['extra time', /fotboll|match/i],
  'Offside': 'offsajd', 'Matchboll': 'match point', 'Fjärilsim': 'butterfly', 'Crawl': 'frisim', 'Frisim': 'crawl', 'Stavgång': 'nordic walking', 'Plankan': ['plank', /./], 'Fågelskådning': 'birdwatching', 'Patiens': 'solitaire',
  'Armhävning|Armhävningar': 'push-ups', 'Knäböj': 'squats', 'Marklyft': 'deadlift', 'Bänkpress': 'bench press', 'Utfall|Utfallssteg': ['lunges', /träning|övning|ben/i], 'Forsränning': 'rafting', 'Skärmflygning': 'paragliding', 'Fallskärmshoppning': 'skydiving',
  'Pilkastning': 'dart', 'Bangolf': 'minigolf', 'Flipper|Flipperspel': ['pinball', /spel|kula/i], 'Färg': ['flush', /poker/i], 'Stege': ['straight', /poker/i], 'Kåk': ['full house', /poker/i], 'Fyrtal': ['four of a kind', /poker/i],
  'Handkontroll': 'controller', 'Hacka': ['pickaxe', /minecraft/i], 'Städ': ['anvil', /minecraft/i], 'Påskägg': ['easter egg', /spel|film|göm[dt] (skämt|detalj|meddelande)|dold/i], 'Förstapersonsskjutare': 'FPS', 'Lasersvärd|Ljussabel': 'lightsaber',
  'Vandrarhem': 'hostel', 'Tågluff|Tågluffa|Tågluffning': 'interrail', 'Allt inkluderat': 'all inclusive',

  /* Musik, film och böcker */
  'Bergsprängare': 'boombox', 'Walkman': 'freestyle', 'Freestyle': ['Walkman', /kassett|sony|bärbar|musik/i], 'Serieroman': 'graphic novel', 'Uppföljare': 'sequel', 'Eftertexter|Eftertexterna': 'end credits', 'Dokusåpa': 'reality show',
  'Såpopera|Såpa': ['soap opera', /serie|tv/i], 'Situationskomedi': 'sitcom', 'Sträcktitta|Sträcktittning': 'binge-watching', 'Ståuppkomik': 'stand-up', 'Vänskapsarmband': 'friendship bracelets', 'Texten|Låttext': ['lyrics', /låt|sång|sjung/i],

  /* Skönhet */
  'Rouge': 'blush', 'Slingor': ['highlights', /hår|blek|färg/i], 'Hårförlängning': 'extensions', 'Hockeyfrilla': 'mullet', 'Balsam': ['conditioner', /hår|schampo/i], 'Fransk manikyr': 'french manicure', 'Cerat|Läppbalsam': 'lip balm', 'Läppglans': 'lip gloss',
  'Solskyddsfaktor|Solskyddsfaktorn': 'SPF', 'SPF|Sun Protection Factor': 'solskyddsfaktor', 'Pormask|Pormaskar': 'blackheads', 'Nagelkonst': 'nail art', 'Fransslyft|Fransförlängning': ['lash lift', /lyft|böj/i, 'lash extensions', /förläng/i],

  /* Rymden, vetenskap och språk */
  'Svart hål|Svarta hål': 'black hole', 'Händelsehorisont|Händelsehorisonten': 'event horizon', 'Tyngdlöshet': 'zero gravity', 'Maskhål': 'wormhole', 'Mörk materia': 'dark matter', 'Mörk energi': 'dark energy', 'Rymdfärja|Rymdfärjan': 'space shuttle',
  'Norrsken|Norrskenet': 'aurora borealis', 'Polarsken': 'aurora', 'Kvantsammanflätning': 'quantum entanglement', 'Teleskopord': 'portmanteau', 'Tungvrickare': 'tongue twister',
};
