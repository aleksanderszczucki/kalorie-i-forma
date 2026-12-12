/* Dane aplikacji: produkty (na 100 g), przepisy, ćwiczenia, plan 12 tygodni.
   Wartości odżywcze to typowe wartości z tabel składu żywności (przybliżone – produkty różnią się markami). */

// [nazwa, kcal, białko, tłuszcz, węglowodany, opis porcji, gramy porcji]
const FOODS_RAW = [
  // mięso, ryby, jaja
  ["Pierś z kurczaka (surowa)",110,23,1.2,0,"filet",150],
  ["Pierś z kurczaka (gotowana)",165,31,3.6,0,"porcja",120],
  ["Udko kurczaka bez skóry (surowe)",120,19,5,0,"udko",150],
  ["Filet z indyka (surowy)",105,23,1,0,"filet",150],
  ["Wołowina mielona (surowa)",200,19,13,0,"porcja",100],
  ["Schab (surowy)",140,21,6,0,"kotlet",150],
  ["Szynka drobiowa",100,18,2.5,1,"2 plastry",30],
  ["Kiełbasa",300,13,27,1.5,"kawałek",50],
  ["Parówki",260,11,23,2,"1 parówka",50],
  ["Łosoś (surowy)",200,20,13,0,"filet",150],
  ["Dorsz (surowy)",82,18,0.7,0,"filet",150],
  ["Tuńczyk w wodzie (puszka)",110,25,1,0,"odsączony",80],
  ["Makrela wędzona",260,21,19,0,"połowa",100],
  ["Jajko",143,12.5,10,1,"1 sztuka",55],
  ["Białko jaja",52,11,0.2,0.7,"1 białko",33],
  ["Jajko (na miękko)",143,12.6,9.5,0.7,"1 sztuka",50],
  ["Jajko (na twardo)",155,12.6,10.6,1.1,"1 sztuka",50],
  ["Jajko (sadzone)",196,13.6,14.8,0.8,"1 sztuka",46],
  ["Jajecznica na maśle",160,10.5,12,1.6,"z 2 jajek",130],
  ["Łosoś (pieczony)",208,22,13,0,"filet",120],
  ["Wołowina mielona (smażona)",250,26,15,0,"porcja",100],
  ["Kasza gryczana (sucha)",345,12.6,3.3,71,"porcja",60],
  ["Kasza jaglana (sucha)",378,11,4.2,73,"porcja",60],
  ["Płatki owsiane (na wodzie)",71,2.5,1.5,12,"miseczka",250],
  // nabiał
  ["Mleko 2%",50,3.4,2,4.8,"szklanka",250],
  ["Mleko 3,2%",60,3.2,3.2,4.8,"szklanka",250],
  ["Jogurt naturalny",61,3.5,3.3,4.7,"kubeczek",150],
  ["Skyr naturalny",63,11,0.2,4,"kubeczek",150],
  ["Twaróg chudy",100,18,0.5,3.5,"porcja",100],
  ["Twaróg półtłusty",130,18,4,3.5,"porcja",100],
  ["Serek wiejski",98,11,4.3,3.4,"kubeczek",150],
  ["Ser żółty",350,25,27,0.5,"plasterek",20],
  ["Mozzarella",250,18,19,1.5,"kulka",125],
  ["Feta",260,14,21,4,"kawałek",50],
  ["Masło",740,0.7,82,0.6,"łyżeczka",10],
  ["Śmietana 18%",185,2.6,18,3.6,"łyżka",20],
  ["Kefir 2%",51,3.4,2,4.7,"szklanka",250],
  // pieczywo i zboża
  ["Chleb razowy",215,6.5,1.5,43,"kromka",40],
  ["Chleb pszenny",265,8,2,52,"kromka",30],
  ["Bułka pszenna",280,9,1.5,56,"1 bułka",50],
  ["Płatki owsiane",370,13,7,60,"porcja",40],
  ["Ryż biały (suchy)",350,7,0.7,78,"porcja",75],
  ["Ryż biały (gotowany)",130,2.7,0.3,28,"porcja",150],
  ["Kasza gryczana (gotowana)",92,3.4,0.6,19.9,"porcja",150],
  ["Kasza jaglana (gotowana)",119,3.5,1,23,"porcja",150],
  ["Makaron (suchy)",360,12.5,1.5,72,"porcja",80],
  ["Makaron (gotowany)",150,5.5,0.9,30,"porcja",200],
  ["Ziemniaki (gotowane)",77,2,0.1,17,"2 średnie",200],
  ["Batat",86,1.6,0.1,20,"1 średni",200],
  ["Quinoa (gotowana)",120,4.4,1.9,21,"porcja",150],
  ["Tortilla pszenna",300,8,7,50,"1 placek",60],
  ["Chrupki ryżowe",380,8,2,80,"1 sztuka",10],
  // warzywa i strączkowe
  ["Pomidor",18,0.9,0.2,3.9,"1 średni",120],
  ["Ogórek",12,0.6,0.1,2.2,"1 średni",100],
  ["Papryka",31,1,0.3,6,"1 sztuka",150],
  ["Marchew",41,0.9,0.2,10,"1 sztuka",80],
  ["Brokuł",34,2.8,0.4,7,"porcja",150],
  ["Kalafior",25,1.9,0.3,5,"porcja",150],
  ["Szpinak",23,2.9,0.4,3.6,"garść",60],
  ["Sałata",15,1.4,0.2,2.9,"garść",50],
  ["Cebula",40,1.1,0.1,9.3,"1 średnia",80],
  ["Czosnek",149,6.4,0.5,33,"ząbek",5],
  ["Cukinia",17,1.2,0.3,3.1,"połowa",200],
  ["Kapusta biała",25,1.3,0.1,5.8,"porcja",150],
  ["Buraki",43,1.6,0.2,10,"1 średni",100],
  ["Pieczarki",22,3.1,0.3,3.3,"porcja",100],
  ["Fasolka szparagowa",31,1.8,0.2,7,"porcja",150],
  ["Groszek zielony",81,5,0.4,14,"porcja",100],
  ["Kukurydza konserwowa",80,2.5,1.2,15,"3 łyżki",80],
  ["Ciecierzyca (gotowana)",164,8.9,2.6,27,"porcja",120],
  ["Soczewica (gotowana)",116,9,0.4,20,"porcja",150],
  ["Fasola czerwona (puszka)",100,7,0.5,17,"porcja",120],
  ["Pomidory z puszki",21,1,0.1,4.1,"pół puszki",200],
  ["Passata pomidorowa",30,1.4,0.2,5.5,"porcja",100],
  // owoce
  ["Jabłko",52,0.3,0.2,14,"1 średnie",180],
  ["Banan",89,1.1,0.3,23,"1 sztuka",120],
  ["Pomarańcza",47,0.9,0.1,12,"1 sztuka",150],
  ["Truskawki",32,0.7,0.3,7.7,"garść",150],
  ["Borówki",57,0.7,0.3,14,"garść",100],
  ["Winogrona",69,0.7,0.2,18,"garść",100],
  ["Gruszka",57,0.4,0.1,15,"1 sztuka",170],
  ["Kiwi",61,1.1,0.5,15,"1 sztuka",80],
  ["Arbuz",30,0.6,0.2,7.6,"plaster",250],
  ["Mandarynka",53,0.8,0.3,13,"1 sztuka",80],
  ["Awokado",160,2,15,9,"połówka",100],
  ["Rodzynki",299,3,0.5,79,"garść",30],
  // tłuszcze, orzechy, nasiona
  ["Oliwa z oliwek",884,0,100,0,"łyżka",10],
  ["Olej rzepakowy",884,0,100,0,"łyżka",10],
  ["Orzechy włoskie",654,15,65,14,"garść",30],
  ["Migdały",579,21,50,22,"garść",30],
  ["Orzeszki ziemne",567,26,49,16,"garść",30],
  ["Masło orzechowe",600,25,50,20,"łyżka",16],
  ["Pestki słonecznika",584,21,51,20,"garść",20],
  ["Nasiona chia",486,17,31,42,"łyżka",15],
  ["Siemię lniane",534,18,42,29,"łyżka",10],
  // słodycze i przekąski
  ["Czekolada gorzka",598,7.8,43,46,"2 kostki",20],
  ["Czekolada mleczna",535,7.6,30,59,"4 kostki",25],
  ["Baton czekoladowy",490,9,24,60,"1 baton",50],
  ["Chipsy",536,6.5,35,50,"mała garść",30],
  ["Ciastka herbatniki",440,7,12,75,"1 ciastko",8],
  ["Lody",207,3.5,11,24,"gałka",60],
  ["Miód",304,0.3,0,82,"łyżeczka",7],
  ["Cukier",400,0,0,100,"łyżeczka",5],
  ["Dżem",250,0.4,0.1,60,"łyżka",15],
  ["Krem czekoladowy do chleba",540,6,31,57,"łyżka",15],
  ["Hummus",230,7,18,11,"2 łyżki",30],
  // dania gotowe
  ["Pizza",270,11,10,33,"kawałek",110],
  ["Hamburger",250,13,10,28,"1 sztuka",150],
  ["Frytki",312,3.4,15,41,"porcja",120],
  ["Pierogi ruskie",175,5,6,27,"5 sztuk",175],
  ["Naleśnik",190,6,8,23,"1 sztuka",60],
  ["Zupa pomidorowa",45,1.5,1.5,6,"talerz",300],
  ["Rosół",25,2,1,2,"talerz",300],
  // napoje
  ["Cola",42,0,0,10.6,"puszka",330],
  ["Sok pomarańczowy",45,0.7,0.2,10,"szklanka",250],
  ["Piwo",43,0.5,0,3.6,"duże",500],
  ["Wino czerwone",85,0.1,0,2.6,"kieliszek",150],
  ["Wódka",231,0,0,0,"kieliszek",50],
  ["Kawa czarna",2,0.1,0,0,"filiżanka",200],
  ["Herbata bez cukru",1,0,0,0,"kubek",250],
  ["Napój owsiany",45,1,1.5,7,"szklanka",250]
];

const FOODS = FOODS_RAW.map(r => ({ name:r[0], kcal:r[1], p:r[2], f:r[3], c:r[4], portion:r[5], pg:r[6] }));
const FOOD_BY_NAME = Object.fromEntries(FOODS.map(f => [f.name, f]));
// „rodzina” produktu: nazwa bez dopisku w nawiasie (surowa/gotowana) – do dopasowania lodówki
const foodKey = n => n.split(" (")[0];
const STAPLES = ["Olej rzepakowy", "Oliwa z oliwek"]; // zakładamy, że są w każdym domu

// przepisy: [nazwa, posiłek, czas min, [[produkt, gramy],…], kroki]
const RECIPES_RAW = [
  ["Owsianka z bananem i orzechami","sniadanie",8,[["Płatki owsiane",50],["Mleko 2%",200],["Banan",100],["Orzechy włoskie",15]],"Płatki zalej mlekiem i gotuj 4–5 min, mieszając. Dodaj pokrojonego banana i posiekane orzechy."],
  ["Jajecznica z pomidorem","sniadanie",10,[["Jajko",150],["Pomidor",100],["Cebula",30],["Olej rzepakowy",5],["Chleb razowy",60]],"Podsmaż cebulę na odrobinie oleju, dodaj pomidora, po 2 min wbij jajka i mieszaj do ścięcia. Podaj z chlebem."],
  ["Omlet ze szpinakiem i fetą","sniadanie",10,[["Jajko",150],["Szpinak",60],["Feta",30],["Olej rzepakowy",5]],"Roztrzep jajka. Na patelni zwiędnij szpinak, zalej jajkami, posyp pokruszoną fetą. Smaż pod przykryciem 4 min."],
  ["Twaróg z ogórkiem i chlebem","sniadanie",5,[["Twaróg półtłusty",150],["Ogórek",100],["Chleb razowy",80],["Jogurt naturalny",50]],"Twaróg rozmieszaj z jogurtem, dodaj pokrojonego ogórka, sól i pieprz. Zjedz z chlebem."],
  ["Skyr z truskawkami i płatkami","sniadanie",3,[["Skyr naturalny",200],["Truskawki",100],["Płatki owsiane",30]],"Skyr przełóż do miski, dodaj pokrojone truskawki i płatki owsiane."],
  ["Kanapki z szynką i warzywami","kolacja",5,[["Chleb razowy",80],["Szynka drobiowa",60],["Pomidor",80],["Sałata",20],["Masło",5]],"Chleb posmaruj cienko masłem, połóż szynkę, sałatę i plasterki pomidora."],
  ["Kanapka z awokado i jajkiem","sniadanie",10,[["Chleb razowy",80],["Awokado",60],["Jajko",55]],"Ugotuj jajko na twardo (8 min). Awokado rozgnieć widelcem na chlebie, połóż plasterki jajka, dopraw solą i pieprzem."],
  ["Koktajl bananowo-owsiany","sniadanie",3,[["Mleko 2%",250],["Banan",120],["Płatki owsiane",30],["Masło orzechowe",10]],"Wszystko zmiksuj blenderem na gładko."],
  ["Placki owsiane z jabłkiem","sniadanie",15,[["Płatki owsiane",50],["Jajko",55],["Jabłko",100],["Jogurt naturalny",80],["Olej rzepakowy",3]],"Płatki zmiksuj z jajkiem, dodaj starte jabłko. Smaż małe placki na odrobinie oleju po 2–3 min z każdej strony. Podaj z jogurtem."],
  ["Szakszuka","sniadanie",20,[["Jajko",150],["Pomidory z puszki",200],["Papryka",80],["Cebula",40],["Olej rzepakowy",5],["Chleb razowy",40]],"Podsmaż cebulę i paprykę, dodaj pomidory i duś 8 min. Zrób wgłębienia, wbij jajka i gotuj pod przykryciem 5 min. Podaj z chlebem."],
  ["Jogurt z borówkami i migdałami","przekaska",3,[["Jogurt naturalny",150],["Borówki",80],["Migdały",15]],"Jogurt wymieszaj z borówkami, posyp posiekanymi migdałami."],
  ["Pierś z kurczaka z ryżem i brokułem","obiad",25,[["Pierś z kurczaka (surowa)",150],["Ryż biały (gotowany)",180],["Brokuł",150],["Olej rzepakowy",5]],"Kurczaka dopraw i usmaż lub upiecz (ok. 6 min z każdej strony). Brokuł gotuj na parze 5 min. Podaj z ryżem."],
  ["Kurczak z kaszą gryczaną i surówką","obiad",25,[["Pierś z kurczaka (surowa)",150],["Kasza gryczana (gotowana)",180],["Kapusta biała",120],["Marchew",50],["Olej rzepakowy",7]],"Kurczaka usmaż na patelni. Kapustę i marchew zetrzyj na surówkę, skrop odrobiną oleju. Podaj z kaszą."],
  ["Makaron z indykiem i cukinią","obiad",25,[["Makaron (gotowany)",180],["Filet z indyka (surowy)",130],["Cukinia",150],["Passata pomidorowa",80],["Oliwa z oliwek",7]],"Indyka pokrój w kostkę i podsmaż, dodaj cukinię, po 5 min passatę. Duś 8 min i wymieszaj z makaronem."],
  ["Lekkie spaghetti bolognese","obiad",30,[["Makaron (gotowany)",180],["Wołowina mielona (surowa)",100],["Passata pomidorowa",150],["Cebula",50],["Oliwa z oliwek",5]],"Podsmaż cebulę i mięso, dodaj passatę, duś 15 min. Wymieszaj z makaronem."],
  ["Łosoś z ziemniakami i fasolką","obiad",30,[["Łosoś (surowy)",130],["Ziemniaki (gotowane)",200],["Fasolka szparagowa",150],["Oliwa z oliwek",5]],"Łososia piecz 12–15 min w 190°C. Ziemniaki i fasolkę ugotuj, skrop oliwą."],
  ["Dorsz z batatem i szpinakiem","obiad",30,[["Dorsz (surowy)",180],["Batat",200],["Szpinak",80],["Oliwa z oliwek",7]],"Batata pokrój i piecz 25 min w 200°C. Dorsza piecz 12 min, szpinak podsmaż chwilę na oliwie."],
  ["Sałatka z tuńczykiem","kolacja",10,[["Tuńczyk w wodzie (puszka)",80],["Sałata",60],["Pomidor",100],["Ogórek",80],["Kukurydza konserwowa",40],["Jogurt naturalny",50],["Oliwa z oliwek",5],["Chleb razowy",40]],"Warzywa pokrój, dodaj tuńczyka, polej jogurtem wymieszanym z oliwą. Podaj z chlebem."],
  ["Sałatka grecka","kolacja",8,[["Pomidor",150],["Ogórek",100],["Papryka",80],["Cebula",20],["Feta",50],["Oliwa z oliwek",10]],"Warzywa pokrój w kostkę, dodaj fetę, polej oliwą."],
  ["Sałatka z kurczakiem i awokado","kolacja",10,[["Pierś z kurczaka (gotowana)",120],["Sałata",60],["Awokado",50],["Pomidor",100],["Oliwa z oliwek",7]],"Wszystko pokrój, wymieszaj, skrop oliwą i sokiem z cytryny."],
  ["Curry z ciecierzycy","obiad",25,[["Ciecierzyca (gotowana)",150],["Pomidory z puszki",150],["Cebula",60],["Szpinak",60],["Ryż biały (gotowany)",150],["Oliwa z oliwek",7]],"Podsmaż cebulę z curry, dodaj pomidory i ciecierzycę, duś 12 min, na koniec wrzuć szpinak. Podaj z ryżem."],
  ["Zupa krem z brokułu","obiad",25,[["Brokuł",250],["Ziemniaki (gotowane)",100],["Cebula",40],["Śmietana 18%",20],["Chleb razowy",40]],"Brokuł, ziemniaka i cebulę gotuj w wodzie 15 min, zmiksuj, dodaj śmietanę. Podaj z chlebem."],
  ["Gulasz z indyka z kaszą jaglaną","obiad",35,[["Filet z indyka (surowy)",150],["Papryka",100],["Cebula",50],["Passata pomidorowa",100],["Kasza jaglana (gotowana)",150],["Olej rzepakowy",5]],"Indyka i warzywa podsmaż, dodaj passatę i duś 20 min. Podaj z kaszą."],
  ["Wrap z kurczakiem","obiad",10,[["Tortilla pszenna",60],["Pierś z kurczaka (gotowana)",100],["Sałata",30],["Pomidor",60],["Jogurt naturalny",40]],"Na tortilli rozsmaruj jogurt, połóż kurczaka i warzywa, zwiń."],
  ["Zupa z soczewicy","obiad",30,[["Soczewica (gotowana)",150],["Marchew",80],["Ziemniaki (gotowane)",100],["Cebula",40],["Pomidory z puszki",100],["Olej rzepakowy",5]],"Podsmaż cebulę i marchew, dodaj pokrojone ziemniaki, pomidory, soczewicę i 500 ml wody. Gotuj 15 min."],
  ["Ryż smażony z jajkiem i warzywami","obiad",15,[["Ryż biały (gotowany)",200],["Jajko",110],["Groszek zielony",50],["Marchew",50],["Olej rzepakowy",7]],"Na gorącej patelni podsmaż warzywa, dodaj ryż, odsuń i zrób jajecznicę, wszystko wymieszaj."],
  ["Udko z pieca z warzywami","obiad",45,[["Udko kurczaka bez skóry (surowe)",180],["Ziemniaki (gotowane)",200],["Marchew",80],["Cebula",40],["Oliwa z oliwek",7]],"Wszystko ułóż w naczyniu, skrop oliwą, dopraw i piecz 40 min w 200°C."]
];

const RECIPES = RECIPES_RAW.map((r, i) => {
  const ing = r[3].map(([n, g]) => ({ name:n, g }));
  const t = { kcal:0, p:0, f:0, c:0, g:0 };
  ing.forEach(x => { const f = FOOD_BY_NAME[x.name]; if (!f) return; const k = x.g / 100;
    t.kcal += f.kcal*k; t.p += f.p*k; t.f += f.f*k; t.c += f.c*k; t.g += x.g; });
  return { id:i, name:r[0], meal:r[1], min:r[2], ing, steps:r[4],
    kcal:Math.round(t.kcal), p:Math.round(t.p), f:Math.round(t.f), c:Math.round(t.c), g:t.g };
});

// ===== ĆWICZENIA =====
const EX = {
  krazenia:{n:"Krążenia ramion i bioder",how:"Stań swobodnie. Rób duże, powolne koła ramionami do przodu, po 15 s zmień kierunek. Potem koła biodrami.",easy:"",hard:""},
  marsz:{n:"Marsz w miejscu z unoszeniem kolan",how:"Maszeruj w miejscu, unosząc kolana do wysokości bioder. Ręce pracują jak przy chodzie. Plecy proste, brak skoków.",easy:"Unoś kolana niżej.",hard:"Unoś kolana wyżej i szybciej."},
  stepjack:{n:"Pajacyk bez skoków",how:"Zrób wykrok jedną nogą w bok, jednocześnie unosząc ręce nad głowę. Wróć i zmień stronę. Nie skaczesz, więc kolana odpoczywają.",easy:"Bez unoszenia rąk.",hard:"Szybsze tempo."},
  przysiad:{n:"Przysiad",how:"Stopy na szerokość bioder lub trochę szerzej. Wypchnij biodra do tyłu, jakbyś siadał na krześle, pięty na podłodze, kolana w stronę palców. Wstań, ściskając pośladki.",easy:"Siadaj na krzesło i wstawaj, za każdym razem dotykając siedziska.",hard:"Zatrzymaj się na 2 s na dole."},
  przysiadpauza:{n:"Przysiad z pauzą",how:"Jak przysiad, ale na dole zatrzymaj się na 2–3 s, potem powoli wstań. Plecy proste, klatka otwarta.",easy:"Płytszy przysiad.",hard:"Pauza 4 s."},
  sumo:{n:"Przysiad sumo",how:"Stopy szeroko, palce na zewnątrz. Opuszczaj biodra pionowo w dół, kolana kieruj nad palce. Wstań, ściskając pośladki i uda.",easy:"Płycej.",hard:"Dodaj pauzę na dole lub plecak z książkami."},
  wykrokstat:{n:"Wykrok w miejscu",how:"Zrób krok w przód, opuść tylne kolano w stronę podłogi, wróć do pozycji. Po połowie czasu zmień nogę. Możesz przytrzymać się oparcia krzesła.",easy:"Przytrzymaj się krzesła, schodź płycej.",hard:"Zejdź głębiej, wolniej."},
  wykroktyl:{n:"Wykrok w tył",how:"Zrób duży krok w tył, opuść tylne kolano w stronę podłogi, wróć do stania. Zmieniaj nogi. Przednie kolano nie wychodzi za palce.",easy:"Trzymaj się oparcia krzesła.",hard:"Dodaj pauzę na dole."},
  wykrokchodz:{n:"Wykroki chodzone",how:"Idź do przodu, przy każdym kroku opuszczając tylne kolano. Tułów prosto, wzrok przed siebie. Potrzebujesz ok. 4 m wolnej drogi.",easy:"Mniejszy krok, płycej.",hard:"Dłuższy krok, wolniej."},
  bulgar:{n:"Przysiad bułgarski przy krześle",how:"Stań plecami do krzesła, stopę jednej nogi oprzyj na siedzisku za sobą. Opuść biodra w dół na nodze z przodu. W połowie czasu zmień nogę.",easy:"Wykrok w tył.",hard:"Zejdź głębiej, wolniej."},
  pompkiściana:{n:"Pompki o ścianę",how:"Stań w odległości kroku od ściany, dłonie na ścianie na szerokości barków. Zegnij łokcie, przybliżając klatkę do ściany, i wypchnij się. Ciało w jednej linii.",easy:"Stań bliżej ściany.",hard:"Przejdź na pompki na kolanach."},
  pompkikolana:{n:"Pompki na kolanach",how:"Oprzyj dłonie i kolana na podłodze, ciało w linii od kolan do głowy. Zegnij łokcie (ok. 45° od tułowia), klatka prawie do podłogi, wypchnij się. Brzuch napięty.",easy:"Pompki o ścianę.",hard:"Pompki z rękami na podwyższeniu."},
  pompkistol:{n:"Pompki z rękami na stole lub sofie",how:"Dłonie na stabilnym blacie lub oparciu sofy, nogi wyprostowane, ciało w linii. Zegnij łokcie, klatka do krawędzi, wypchnij się. Im wyżej ręce, tym łatwiej.",easy:"Wyżej ustawione ręce lub pompki na kolanach.",hard:"Niżej ustawione ręce (np. na siedzisku)."},
  pompki:{n:"Pompki klasyczne",how:"Dłonie na szerokości barków, ciało w jednej linii od pięt do głowy, brzuch i pośladki napięte. Klatka do podłogi, wypchnij się.",easy:"Pompki z rękami na sofie.",hard:"Wolniejsze opuszczanie (3 s)."},
  dipsy:{n:"Pompki trójgłowe na krześle",how:"Usiądź na brzegu stabilnego krzesła, dłonie na krawędzi obok bioder. Zsuń biodra przed krzesło, zegnij łokcie do ok. 90° i wyprostuj. Krzesło oprzyj o ścianę.",easy:"Ugięte nogi, stopy blisko.",hard:"Nogi wyprostowane."},
  mostek:{n:"Mostek biodrowy",how:"Leż na plecach, kolana ugięte, stopy blisko pośladków. Unieś biodra, ściskając pośladki, tak by ciało od kolan do barków tworzyło linię. Na górze 1 s pauzy.",easy:"Mniejszy zakres.",hard:"Pauza 3 s na górze."},
  mostekpauza:{n:"Mostek biodrowy z pauzą",how:"Jak mostek biodrowy, ale na górze przytrzymaj 3 s, mocno ściskając pośladki. Powoli opuść.",easy:"Pauza 1 s.",hard:"Mostek na jednej nodze."},
  mostek1:{n:"Mostek biodrowy na jednej nodze",how:"Jedna stopa na podłodze, druga noga wyprostowana w górze. Unieś biodra, trzymaj je równo. Po połowie czasu zmień nogę.",easy:"Mostek na dwóch nogach.",hard:"Pauza na górze."},
  wspiecia:{n:"Wspięcia na palce",how:"Stań prosto (możesz trzymać się ściany). Unieś pięty jak najwyżej, przytrzymaj 1 s i opuść powoli.",easy:"Przytrzymaj się oparcia.",hard:"Jedna noga naprzemiennie."},
  deadbug:{n:"Dead bug (martwy robak)",how:"Leż na plecach, ręce w górę, kolana nad biodrami (kąt 90°). Powoli opuść przeciwną rękę i nogę w stronę podłogi, bez odrywania dolnych pleców od podłogi. Wróć, zmień stronę.",easy:"Ruszaj tylko nogami.",hard:"Wolniej, dalej od podłogi."},
  birddog:{n:"Bird-dog",how:"Klęk podparty. Wyciągnij równocześnie prawą rękę i lewą nogę w jedną linię z tułowiem, przytrzymaj 2 s, wróć. Zmień stronę. Biodra nie obracają się.",easy:"Same nogi lub same ręce.",hard:"Przytrzymaj 5 s."},
  deskakol:{n:"Deska na kolanach",how:"Podpór na przedramionach i kolanach, ciało w linii od kolan do głowy. Brzuch napięty, plecy nie uginają się. Oddychaj spokojnie.",easy:"Krótsze serie z przerwami.",hard:"Deska na palcach."},
  deska:{n:"Deska (plank)",how:"Podpór na przedramionach i palcach, ciało w linii od pięt do głowy. Brzuch i pośladki napięte, nie opuszczaj bioder. Oddychaj.",easy:"Deska na kolanach.",hard:"Unieś na zmianę rękę lub nogę."},
  deskabok:{n:"Deska boczna na kolanach",how:"Leż na boku, podpór na przedramieniu, kolana ugięte. Unieś biodra tak, by ciało od kolan do głowy tworzyło linię. W połowie czasu zmień stronę.",easy:"Krótsze serie.",hard:"Deska boczna na wyprostowanych nogach."},
  mountain:{n:"Mountain climbers (wolne)",how:"Podpór na dłoniach (możesz na wyższym podparciu, np. sofa), naprzemiennie przyciągaj kolana do klatki. Biodra nisko, bez skakania.",easy:"Ręce na sofie, wolniej.",hard:"Szybciej."},
  superman:{n:"Superman",how:"Leż na brzuchu, ręce przed sobą. Unieś równocześnie ręce, klatkę i nogi kilka cm nad podłogę, przytrzymaj 2 s, opuść. Patrz w podłogę.",easy:"Unoś tylko ręce lub tylko nogi.",hard:"Dłuższa pauza."},
  burpeeleki:{n:"Burpee bez skoku i bez pompki",how:"Z pozycji stojącej przysiad, ręce na podłogę, cofnij nogi do deski, wróć nogami do przysiadu i wstań. Bez skoków.",easy:"Bez cofania nóg, tylko przysiad z dotknięciem podłogi.",hard:"Dodaj pompkę."},
  rotacje:{n:"Skręty tułowia na stojąco",how:"Stań w lekkim rozkroku, ręce złożone przy klatce. Skręcaj tułów raz w prawo, raz w lewo, biodra spokojne, brzuch napięty.",easy:"Wolniej.",hard:"Dodaj mocniejszy skręt."},
  // rozciąganie
  roz_lydki:{n:"Rozciąganie łydek",how:"Dłonie na ścianie, jedna noga z tyłu wyprostowana, pięta na podłodze. Pochyl biodra do ściany. Po połowie czasu zmień nogę.",easy:"",hard:""},
  roz_uda:{n:"Rozciąganie przodu uda",how:"Stań na jednej nodze (przytrzymaj ściany), drugą piętę przyciągnij do pośladka, kolana blisko siebie. Po połowie czasu zmień nogę.",easy:"",hard:""},
  roz_posladki:{n:"Rozciąganie pośladków",how:"Leż na plecach, kostkę prawej nogi połóż na lewym kolanie, przyciągnij lewe udo do klatki. Po połowie czasu zmień nogę.",easy:"",hard:""},
  roz_klatka:{n:"Rozciąganie klatki w drzwiach",how:"Stań w drzwiach, przedramię oprzyj na framudze na wysokości barku, zrób krok do przodu. Po połowie czasu zmień rękę.",easy:"",hard:""},
  kotkrowa:{n:"Kot–krowa",how:"Klęk podparty. Na wydechu wygnij plecy w górę (kot), na wdechu w dół (krowa). Powoli, w rytmie oddechu.",easy:"",hard:""}
};

const WARMUP = ["krazenia","marsz","stepjack","rotacje"];
const COOLDOWN = ["roz_lydki","roz_uda","roz_posladki","roz_klatka","kotkrowa"];

// Plan 12 tygodni: 3 fazy po 4 tygodnie. work/rest w sekundach.
const PHASES = [
  { id:1, name:"Faza 1 – start", weeks:[1,4], work:30, rest:30, rounds:3,
    opis:"Uczysz się ruchów i przyzwyczajasz ciało. Bez pośpiechu, technika ważniejsza niż tempo.",
    sess:{
      A:{name:"Całe ciało", ex:["przysiad","pompkiściana","mostek","deadbug","wykrokstat"]},
      B:{name:"Nogi, pośladki i brzuch", ex:["wykroktyl","mostek","wspiecia","birddog","deskakol"]},
      C:{name:"Ruch i góra ciała", ex:["marsz","pompkikolana","superman","stepjack","deskabok"]} } },
  { id:2, name:"Faza 2 – budowanie", weeks:[5,8], work:40, rest:20, rounds:4,
    opis:"Dłuższa praca, krótsze przerwy, trudniejsze wersje ćwiczeń.",
    sess:{
      A:{name:"Całe ciało", ex:["przysiadpauza","pompkistol","mostekpauza","deadbug","wykroktyl"]},
      B:{name:"Nogi, pośladki i brzuch", ex:["sumo","wykrokchodz","mostekpauza","deskakol","birddog"]},
      C:{name:"Ruch i góra ciała", ex:["marsz","pompkistol","superman","mountain","deskabok"]} } },
  { id:3, name:"Faza 3 – wzmacnianie", weeks:[9,12], work:45, rest:15, rounds:4,
    opis:"Pełne wersje ćwiczeń i dłuższe serie. Nadal bez skoków, żeby chronić stawy.",
    sess:{
      A:{name:"Całe ciało", ex:["bulgar","pompki","mostek1","deska","burpeeleki"]},
      B:{name:"Nogi, pośladki i brzuch", ex:["sumo","bulgar","mostek1","deska","deadbug"]},
      C:{name:"Ruch i góra ciała", ex:["mountain","pompki","dipsy","superman","deskabok"]} } }
];

// ===== WERSJE =====  (przy każdej zmianie: podbij APP_VERSION, dopisz wpis NA GÓRZE, zmień version.json i CACHE w sw.js)
const APP_VERSION = "1.4";
const CHANGELOG = [
  { v:"1.4", d:"2026-12-12", z:[
    "🔎 Ogromna baza produktów: gdy wpisujesz nazwę w oknie „Dodaj”, aplikacja sama szuka też w internetowej bazie Open Food Facts (setki tysięcy produktów, w tym polskie z Lidla, Biedronki i innych sklepów). Wyniki pojawiają się pod produktami z telefonu.",
    "Produkt, który raz dodasz do dziennika, zostaje zapamiętany w telefonie i potem znajdziesz go także bez internetu.",
    "Przycisk „Pokaż więcej wyników” pokazuje kolejne produkty. Dane pochodzą od społeczności, więc przy ważnych produktach sprawdź z etykietą."] },
  { v:"1.3", d:"2026-12-12", z:[
    "🎤 Nowość: „Powiedz, co zjadłeś”. Naciśnij mikrofon i powiedz np. „dwa jajka i kromka chleba z masłem” (albo wpisz). Aplikacja sama rozbije to na składniki i policzy kalorie, białko, tłuszcz i węglowodany.",
    "Wynik możesz poprawić (gramy) tak samo jak przy zdjęciu talerza. Przycisk jest na ekranie Dziś i w oknie „Dodaj”."] },
  { v:"1.2", d:"2026-12-06", z:[
    "🎬 Animowane ćwiczenia: przy każdym ćwiczeniu (przycisk „Jak?”) i w trakcie treningu widać ruszającą się postać, która pokazuje ruch. Możesz wybrać mężczyznę albo kobietę.",
    "Animacje są dla wszystkich 33 ćwiczeń: rozgrzewki, treningów i rozciągania."] },
  { v:"1.1", d:"2026-12-06", z:[
    "☕ Kawa: zakładka Woda ma teraz licznik kawy (rodzaj, cukier, liczba filiżanek), kofeinę w mg i kalorie z kawy. Kalorie trafiają do dziennika.",
    "Kawa wlicza się do płynów, a na ekranie Dziś jest „Płyny” zamiast „Woda”.",
    "Przy wyszukiwaniu produktu widać od razu, ile kalorii, białka, tłuszczu i węglowodanów ma typowa porcja (np. 1 jajko = 72 kcal).",
    "Nowe warianty: jajko na miękko, na twardo, sadzone, jajecznica, łosoś pieczony, kasze suche, owsianka na wodzie.",
    "Aplikacja sama pobiera aktualizacje i pokazuje, co się zmieniło."] },
  { v:"1.0", d:"2026-12-06", z:["Pierwsza wersja: dziennik kalorii, zdjęcie talerza, lodówka i przepisy, woda, plan ćwiczeń na 12 tygodni, postępy."] }
];
