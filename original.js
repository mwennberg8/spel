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

  /* Tecknat och barnfilm */
  'Frost': ['Frozen', /film|disney|elsa|olof/i], 'Frost 2': 'Frozen II', 'Vaiana': 'Moana', 'Insidan ut': 'Inside Out', 'Upp': ['Up', /film|pixar|ballong/i],
  'Hitta Nemo': 'Finding Nemo', 'Hitta Doris': 'Finding Dory', 'Doris': ['Dory', /nemo|fisk|film/i], 'Råttatouille': 'Ratatouille',
  'Superhjältarna': ['The Incredibles', /film|pixar|familj/i], 'Bilar': ['Cars', /film|pixar|mcqueen/i], 'Blixten McQueen': 'Lightning McQueen', 'Bärgarn': 'Mater',
  'Ett småkryps liv': 'A Bug’s Life', 'Draktränaren': 'How to Train Your Dragon', 'Dumma mej': 'Despicable Me', 'Minionerna': 'Minions',
  'Lejonkungen': 'The Lion King', 'Skönheten och odjuret': 'Beauty and the Beast', 'Djungelboken': 'The Jungle Book', 'Lady och Lufsen': 'Lady and the Tramp',
  'Madagaskar': ['Madagascar', /film|dreamworks/i], 'Olof': ['Olaf', /frost|snögubbe|film/i], 'Kristoffer': ['Kristoff', /frost|film/i], 'Slå dig fri': 'Let It Go',
  'Prinsessan och grodan': 'The Princess and the Frog', 'Pongo och de 101 dalmatinerna': 'One Hundred and One Dalmatians', 'Ringaren i Notre-Dame': 'Notre-Dame de Paris',
  'Brandman Sam': 'Fireman Sam', 'Byggare Bob': 'Bob the Builder', 'Greta Gris': 'Peppa Pig', 'Svampbob Fyrkant': 'SpongeBob SquarePants', 'Svampbob': 'SpongeBob',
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

  /* Tv */
  'Vänner': ['Friends', /serie|ross|rachel|joey|central perk|chandler/i], 'Arkiv X': 'The X-Files', 'Fortet': ['Fort Boyard', /fång/i], 'Fångarna på fortet': 'Fort Boyard', 'Huset fullt': 'Full House', 'Familjen Addams': 'The Addams Family',
  'Mord och inga visor': 'Murder, She Wrote', 'Morden i Midsomer': 'Midsomer Murders', 'Ungkarlen': 'The Bachelor',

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
  'Berlinmuren': 'Berliner Mauer', 'Taffelberget': 'Table Mountain', 'Niagarafallen': 'Niagara Falls', 'Victoriafallen': 'Victoria Falls', 'Klippiga bergen': 'Rocky Mountains', 'Anderna': 'Los Andes', 'Påskön': 'Rapa Nui',
  'Vesuvius': 'Vesuvio', 'Kap Horn': 'Cabo de Hornos', 'Godahoppsudden': 'Cape of Good Hope', 'Themsen': 'Thames', 'Rhen': 'Rhein', 'Bodensjön': 'Bodensee', 'Gardasjön': 'Lago di Garda', 'Comosjön': 'Lago di Como', 'Genèvesjön': 'Lac Léman',
  'Kanarieöarna': 'Islas Canarias', 'Balearerna': 'Illes Balears', 'Azorerna': 'Açores', 'Kreta': 'Kriti', 'Rhodos': 'Rodos', 'Korfu': 'Kerkyra', 'Sicilien': 'Sicilia', 'Sardinien': 'Sardegna', 'Korsika': 'Corse',
  'Transsibiriska järnvägen': 'Transsibirskaja magistral', 'Eurotunneln': 'The Channel Tunnel',

  /* Städer */
  'Venedig': 'Venezia', 'Rom': ['Roma', /stad|ital|colosseum|påve|romar|ligger|fontän/i], 'Neapel': 'Napoli', 'Genua': ['Genova', /stad|ital|möte/i], 'Turin': 'Torino', 'Florens': 'Firenze', 'Köpenhamn': 'København', 'Helsingör': 'Helsingør', 'Peking': 'Beijing',
  'Bryssel': 'Bruxelles', 'Lissabon': 'Lisboa', 'Prag': 'Praha', 'Bukarest': 'București', 'Belgrad': 'Beograd', 'Aten': 'Athina', 'Kapstaden': 'Cape Town', 'Kairo': 'al-Qahira', 'Havanna': 'La Habana', 'Mexico City': 'Ciudad de México',

  /* Historia, samhälle och rymd */
  'Christofer Columbus': 'Cristoforo Colombo', 'Columbus': ['Cristoforo Colombo', /amerika|sjöfar|upptäck/i], 'Djingis khan': 'Chinggis Khaan', 'Henrik VIII': 'Henry VIII', 'Ludvig XIV': 'Louis XIV', 'Ludvig XVI': 'Louis XVI', 'Solkungen': 'Le Roi Soleil',
  'Edvard VIII': 'Edward VIII', 'Viktoria': ['Victoria', /brit|engelsk/i], 'Johannes Paulus II': 'Jan Paweł II', 'Franciskus': ['Francisco', /påve/i], 'Kalla kriget': 'The Cold War', 'Falklandskriget': 'The Falklands War', 'Järnridån': 'The Iron Curtain', 'Järnladyn': 'The Iron Lady',
  'Franska revolutionen': 'La Révolution française', 'Westfaliska freden': 'Westfälischer Friede', 'Solidaritet': 'Solidarność', 'Gula västarna': 'Gilets jaunes', 'Panamadokumenten': 'Panama Papers', 'Millenniebuggen': 'The millennium bug',
  'Rosettastenen': 'The Rosetta Stone', 'Röda Korset': 'Croix-Rouge', 'Läkare utan gränser': 'Médecins sans frontières', 'Förenta nationerna': 'United Nations', 'Rädda Barnen': 'Save the Children', 'Frälsningsarmén': 'The Salvation Army',
  'Världsnaturfonden': 'World Wide Fund for Nature', 'Moores lag': 'Moore’s law', 'Halleys komet': 'Halley’s Comet', 'Stora röda fläcken': 'The Great Red Spot',

  /* Mat och spel */
  'Wienerschnitzel': 'Wiener Schnitzel', 'Hollandaisesås': 'Sauce hollandaise', 'Bearnaisesås': 'Sauce béarnaise', 'Monopol': ['Monopoly', /spel/i], 'Rubiks kub': 'Rubik-kocka', 'Den försvunna diamanten': 'Afrikan tähti',
};
