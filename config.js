// Bezpośredni link RAW do pliku SVG z logo w repozytorium na GitHubie
const GITHUB_SVG_LOGO_URL = "https://raw.githubusercontent.com/ErrorDidime/chronologiaspectro/main/plonmyrazem.svg";

// Link do pliku Google Sheets, w którym edytujesz dane zaciągane na stronę
const GOOGLE_SHEET_EDIT_URL = "https://docs.google.com/spreadsheets/d/1aHNU0UhnCye1hSi0YENi8uXadKLOUjM5obtQuOz8u_Y/edit";

const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSlet5JvE8C_t7HSUydp-eC2o26HHX6DiSHTE9xMd76v7z7yjBKgtvvxPpSNgR8DZArBupy9tMG2DEQ/pub?gid=0&single=true&output=csv";
const WISHLIST_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSlet5JvE8C_t7HSUydp-eC2o26HHX6DiSHTE9xMd76v7z7yjBKgtvvxPpSNgR8DZArBupy9tMG2DEQ/pub?gid=1162115605&single=true&output=csv";
const IDEAS_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSlet5JvE8C_t7HSUydp-eC2o26HHX6DiSHTE9xMd76v7z7yjBKgtvvxPpSNgR8DZArBupy9tMG2DEQ/pub?gid=745744334&single=true&output=csv";

// Linki CSV do zakładki Postacie (ID, Imie, Zdjecie, Rodzaj) i Relacje (Od, Do, Typ, Opis)
const RELATIONS_NODES_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSlet5JvE8C_t7HSUydp-eC2o26HHX6DiSHTE9xMd76v7z7yjBKgtvvxPpSNgR8DZArBupy9tMG2DEQ/pub?gid=1162873911&single=true&output=csv";
const RELATIONS_EDGES_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSlet5JvE8C_t7HSUydp-eC2o26HHX6DiSHTE9xMd76v7z7yjBKgtvvxPpSNgR8DZArBupy9tMG2DEQ/pub?gid=41595911&single=true&output=csv";

// Link CSV do zakładki "Rzemioslo" w Google Sheets
const CRAFT_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSlet5JvE8C_t7HSUydp-eC2o26HHX6DiSHTE9xMd76v7z7yjBKgtvvxPpSNgR8DZArBupy9tMG2DEQ/pub?gid=1510456182&single=true&output=csv";

// Link CSV do opublikowanej zakładki z mocami i umiejętnościami postaci
const CHARACTER_LORE_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSlet5JvE8C_t7HSUydp-eC2o26HHX6DiSHTE9xMd76v7z7yjBKgtvvxPpSNgR8DZArBupy9tMG2DEQ/pub?gid=558352874&single=true&output=csv";

const DOC_NOTES_EDIT_URL = "https://docs.google.com/document/d/1_Wsy04PIMYhinVWU_x0MMPsC8KUZlPlSK2HIoU0mDzQ/edit";
const DOC_NOTES_TXT_URL = "https://docs.google.com/document/d/1_Wsy04PIMYhinVWU_x0MMPsC8KUZlPlSK2HIoU0mDzQ/export?format=txt";

const HOME_PLAYER_GROUPS = [
  { name: "Izabela", characters: ["Lou", "Emory", "Nora"], color: "#ec4899" },
  { name: "Marianna", characters: ["Eliot", "Lambert", "Quaxo"], color: "#a855f7" },
  { name: "Dominika", characters: ["Dee Dee", "Molly"], color: "#22c55e" }
];

const SAMPLE_CUSTOM_NOTES = [
  {
    id: "note-1",
    title: "Notatka 1 — Przykładowy wpis z dokumentu",
    content: "Pierwsza linia bloku staje się tytułem kafelka, a kolejne linie treścią notatki.\n\nPrawy panel ma własny scroll, więc nawet bardzo długa notatka zmieści się wygodnie obok kafelków."
  },
  {
    id: "note-2",
    title: "Notatka 2 — Rozdzielanie wpisów",
    content: "Kolejne notatki w dokumencie tekstowym oddzielasz linią złożoną z samych myślników: ---\n\nKażdy taki blok tworzy osobny kafelek po lewej stronie."
  },
  {
    id: "note-3",
    title: "Notatka 3 — Krótszy wpis testowy",
    content: "Kliknięcie kafelka podświetla go i ładuje pełny tekst do panelu po prawej."
  }
];

const CHARACTER_LORE_DATA = {
  "Molly": {
    moce: [{ name: "Moc do uzupełnienia", tag: "Moc", duration: "—", cooldown: "—", desc: "Tutaj wpisz opis mocy Molly lub uzupełnij w arkuszu." }],
    umiejetnosci: [{ name: "Alchemia", tag: "Rzemiosło", desc: "Wytwarzanie eliksirów i trucizn (Moździerz, Palnik)." }]
  },
  "Dee Dee": {
    moce: [{ name: "Moc do uzupełnienia", tag: "Moc", duration: "—", cooldown: "—", desc: "Tutaj wpisz opis mocy Dee Dee lub uzupełnij w arkuszu." }],
    umiejetnosci: [{ name: "Zaklinanie", tag: "Rzemiosło", desc: "Podstawowe formuły zaklinania." }]
  },
  "Lou": {
    moce: [{ name: "Moc do uzupełnienia", tag: "Moc", duration: "—", cooldown: "—", desc: "Tutaj wpisz opis mocy Lou lub uzupełnij w arkuszu." }],
    umiejetnosci: [{ name: "Zaklinanie", tag: "Rzemiosło", desc: "Formuły podstawowe, zaklinaczy oraz mistrzowskie." }]
  },
  "Eliot": {
    moce: [{ name: "Moc do uzupełnienia", tag: "Moc", duration: "—", cooldown: "—", desc: "Tutaj wpisz opis mocy Eliota lub uzupełnij w arkuszu." }],
    umiejetnosci: [{ name: "Zaklinanie", tag: "Rzemiosło", desc: "Formuły podstawowe, zaklinaczy oraz mistrzowskie." }]
  },
  "Emory": {
    moce: [{ name: "Moc do uzupełnienia", tag: "Moc", duration: "—", cooldown: "—", desc: "Tutaj wpisz opis mocy Emory'ego lub uzupełnij w arkuszu." }],
    umiejetnosci: [{ name: "Umiejętność do uzupełnienia", tag: "Umiejętność", desc: "Tutaj wpisz opis umiejętności Emory'ego lub uzupełnij w arkuszu." }]
  },
  "Quaxo": {
    moce: [{ name: "Moc do uzupełnienia", tag: "Moc", duration: "—", cooldown: "—", desc: "Tutaj wpisz opis mocy Quaxo lub uzupełnij w arkuszu." }],
    umiejetnosci: [{ name: "Umiejętność do uzupełnienia", tag: "Umiejętność", desc: "Tutaj wpisz opis umiejętności Quaxo lub uzupełnij w arkuszu." }]
  },
  "Lambert": {
    moce: [{ name: "Moc do uzupełnienia", tag: "Moc", duration: "—", cooldown: "—", desc: "Tutaj wpisz opis mocy Lamberta lub uzupełnij w arkuszu." }],
    umiejetnosci: [{ name: "Umiejętność do uzupełnienia", tag: "Umiejętność", desc: "Tutaj wpisz opis umiejętności Lamberta lub uzupełnij w arkuszu." }]
  },
  "Nora": {
    moce: [{ name: "Moc do uzupełnienia", tag: "Moc", duration: "—", cooldown: "—", desc: "Tutaj wpisz opis mocy Nory lub uzupełnij w arkuszu." }],
    umiejetnosci: [{ name: "Alchemia", tag: "Rzemiosło", desc: "Wytwarzanie eliksirów i mieszanek (Moździerz, Palnik)." }]
  }
};

const CRAFT_THREADS = [
  {
    id: "alchemicy",
    domain: "Alchemia",
    title: "Alchemicy i ich eliksiry (Molly i Nora)",
    url: "https://spectrofobia.forumpolish.com/t926p25-alchemicy-i-ich-eliksiry#13566",
    characters: ["Molly", "Nora"]
  },
  {
    id: "zaklinacze",
    domain: "Zaklinanie",
    title: "Zaklinacze i ich warsztat (Lou, Dee Dee i Eliot)",
    url: "https://spectrofobia.forumpolish.com/t925-zaklinacze-i-ich-warsztat#13565",
    characters: ["Dee Dee", "Eliot", "Lou"]
  }
];

const ALCHEMY_LEVEL_FILTERS = ["Podstawowe", "Zaawansowane", "Mistrzowskie", "Arcymistrzowskie"];
const ALCHEMY_TYPE_FILTERS = [
  "Narzędzia",
  "Lecznicze i regeneracja",
  "Ochronne",
  "Bojowe",
  "Trucizny i osłabienie",
  "Antymagiczne",
  "Umysł i iluzje",
  "Użytkowe i przemiana",
  "Składnik specjalny"
];

const ALCHEMY_CATALOG = [
  {
    name: "Moździerz",
    subtitle: "Podstawowe • Narzędzie alchemiczne",
    level: "Podstawowe",
    types: ["Narzędzia"],
    details: [
      { label: "Opis", text: "Naczynie z tłuczkiem do ręcznego rozdrabniania i ucierania rozmaitych substancji." },
      { label: "Wymagania", text: "Jego posiadanie jest konieczne do wytwarzania eliksirów (w tym trucizn) z przepisów podstawowych." }
    ],
    cost: "Koszt: 2 Punkty Składników"
  },
  {
    name: "Plasterek w Płynie",
    subtitle: "Podstawowe • Eliksir",
    level: "Podstawowe",
    types: ["Lecznicze i regeneracja"],
    details: [
      { label: "Właściwości fizyczne", text: "Pojedyncza dawka rzadkiego, bladozielonego płynu o lekko miętowym posmaku." },
      { label: "Działanie", text: "W ciągu 1 posta leczy zadrapania, oparzenia czy inne niezbyt poważne rany oraz działa jako całodzienny środek przeciwbólowy o średnio silnym działaniu. Efekt można kumulować. Nie uleczy jednak złamanej kości, a nadużywanie prowadzi do otumanienia i uodpornienia na eliksir." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Nalewka Miniaturyzacyjna",
    subtitle: "Podstawowe • Eliksir",
    level: "Podstawowe",
    types: ["Użytkowe i przemiana"],
    details: [
      { label: "Właściwości fizyczne", text: "O krwistoczerwonym kolorze, smaku i konsystencji czerwonego wina." },
      { label: "Działanie", text: "Po wypiciu całej butelki postać może skurczyć się o 75%, jeden łyk pomniejszy o 25% z pierwotnego wzrostu. Zawartość: 3 łyki. Czas działania: 7 postów." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Eliksir Rozrostu",
    subtitle: "Podstawowe • Eliksir",
    level: "Podstawowe",
    types: ["Użytkowe i przemiana"],
    details: [
      { label: "Właściwości fizyczne", text: "Przeźroczysta i lekko żółtawa, w smaku i zapachu przypomina białe wino z posmakiem kasztanów." },
      { label: "Działanie", text: "Po wypiciu całej butelki postać może urosnąć o 75%, jeden łyk powiększy ją o 25% z pierwotnego wzrostu. Zawartość: 3 łyki. Czas działania: 7 postów." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Skrzelosok",
    subtitle: "Podstawowe • Eliksir",
    level: "Podstawowe",
    types: ["Użytkowe i przemiana"],
    details: [
      { label: "Właściwości fizyczne", text: "Płyn o zapachu morskich alg, kolor oliwkowy." },
      { label: "Działanie", text: "Po wypiciu przez 6 postów sprawia, że użytkownik może oddychać pod wodą." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Eliksir brokatowego oddechu",
    subtitle: "Podstawowe • Eliksir",
    level: "Podstawowe",
    types: ["Użytkowe i przemiana"],
    details: [
      { label: "Właściwości fizyczne", text: "Rzadka ciecz delikatnej barwy malinowej z połyskującymi wielobarwnymi drobinami." },
      { label: "Działanie", text: "Po wypiciu eliksiru postać jest w stanie zionąć przezroczystą mgiełką wypełnioną błyszczącymi drobinkami, które osiadają na wszystkim, czego dotkną. Iskierki znikają samoczynnie po 3 postach. Jedno zionięcie = jeden eliksir." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Jednooki Jack",
    subtitle: "Podstawowe • Trucizna",
    level: "Podstawowe",
    types: ["Trucizny i osłabienie"],
    details: [
      { label: "Właściwości fizyczne", text: "Gęsta, oleista ciecz o ostrym aromacie taniego grogu i bursztynowym kolorze, cierpka w smaku." },
      { label: "Działanie", text: "Po wypiciu lub kontakcie z otwartą raną powoduje przez 2 posty zaburzenia widzenia. Postać może utracić wzrok na jedno oko, może mieć ograniczone pole widzenia do 2 metrów lub wizję postaci ograniczać mogą uciążliwe mroczki." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Nalewka Krętonoga",
    subtitle: "Podstawowe • Trucizna",
    level: "Podstawowe",
    types: ["Trucizny i osłabienie"],
    details: [
      { label: "Właściwości fizyczne", text: "Ciecz o błękitnej barwie i ostrym, kwaśnym zapachu alkoholu i smaku niedojrzałych jagód. Dobrze rozpuszcza się w tłuszczach." },
      { label: "Działanie", text: "Po wypiciu lub kontakcie z otwartą raną przez 2 posty powoduje zaburzenia równowagi; postać może mieć problemy by ustać na nogach oraz kręci się jej w głowie." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Łamacz szeptów",
    subtitle: "Podstawowe • Trucizna",
    level: "Podstawowe",
    types: ["Trucizny i osłabienie"],
    details: [
      { label: "Właściwości fizyczne", text: "Klarowna ciecz o fioletowej barwie i intensywnym chemicznym zapachu, widoczne czarne drobiny unoszące się w płynie. Dobrze rozpuszcza się w tłuszczach." },
      { label: "Działanie", text: "Po wypiciu przez 2 posty powoduje zaburzenia słuchu; postać może mieć problemy w dosłyszeniu i rozumieniu wypowiedzianych do niej słów, może nie wychwytywać dźwięków otoczenia." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Magiokradź",
    subtitle: "Podstawowe • Trucizna",
    level: "Podstawowe",
    types: ["Antymagiczne"],
    details: [
      { label: "Właściwości fizyczne", text: "Gęsta, oleista ciecz w kolorze zgniłej zieleni, w substancji widoczne fosforyzujące metaliczne opiłki; wydziela woń zgniłych jabłek i bardzo podobnie smakuje. Dobrze przywiera do przedmiotów." },
      { label: "Działanie", text: "Po wypiciu bądź kontakcie z otwartą raną wydłuża czas odpoczynku po użyciu mocy o jeden post." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Wściekły Pies",
    subtitle: "Podstawowe • Trucizna",
    level: "Podstawowe",
    types: ["Trucizny i osłabienie"],
    details: [
      { label: "Właściwości fizyczne", text: "Gęsty i mętny syrop o różowawym odcieniu, posiada nieprzyjemny zapach przypominający mokrą sierść, w smaku słabo wyczuwalny." },
      { label: "Działanie", text: "Wypicie tej trucizny wzmaga torsje, które skutkują utratą połowy sił postaci przez cały następny post." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Esencja Trwogi",
    subtitle: "Podstawowe • Trucizna / Granat",
    level: "Podstawowe",
    types: ["Bojowe", "Umysł i iluzje"],
    details: [
      { label: "Właściwości fizyczne", text: "Biały proszek mieniący się tęczowo w słońcu, bezwonny, o smaku waty cukrowej; dobrze rozpuszcza się zarówno w wodzie, jak i tłuszczach, ale można również wykonać z niego granaty, które po rzuceniu rozpylają halucynogenną chmurę." },
      { label: "Działanie", text: "Po wypiciu, kontakcie z otwartą raną bądź wdychaniu postać zaczyna odczuwać silny strach przed każdą osobą, obiektem czy zjawiskiem, na którym aktualnie skupia uwagę. Lęk jest tak silny, że może powodować nieracjonalne działania ze strony postaci. Działa przez 2 posty." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Palnik",
    subtitle: "Zaawansowane • Narzędzie alchemiczne",
    level: "Zaawansowane",
    types: ["Narzędzia"],
    details: [
      { label: "Opis", text: "Urządzenie do wytwarzania płomienia. Jego posiadanie jest konieczne do wytwarzania eliksirów (w tym trucizn) z przepisów zaawansowanych." },
      { label: "Wymagania", text: "Jego zakupienie wymaga wytworzenia przynajmniej dwóch eliksirów podstawowych." }
    ],
    cost: "Koszt: 4 Punkty Składników"
  },
  {
    name: "Wywar Kenczadisa",
    subtitle: "Zaawansowane • Eliksir",
    level: "Zaawansowane",
    types: ["Ochronne"],
    details: [
      { label: "Właściwości fizyczne", text: "Ciemnofioletowy, o konsystencji rzadkiego kisielu, bardzo kwaśny w smaku i o lekkiej woni ziemi po deszczu." },
      { label: "Działanie", text: "Po wypiciu powoduje, że skóra osoby, która zażyła wywar staje się twardsza i zapewnia ochronę przed większością ataków przez 2 posty." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Eliksir Nie-Ma-linowy",
    subtitle: "Zaawansowane • Eliksir",
    level: "Zaawansowane",
    types: ["Użytkowe i przemiana"],
    details: [
      { label: "Właściwości fizyczne", text: "Brak smaku, zapachu, jest przezroczysty i bardzo lekki, żeby sprawdzić, czy jest w butelce, należy nią potrząsnąć." },
      { label: "Działanie", text: "Po wypiciu postać staje się niewidzialna przez 3 posty." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Eliksir Cielisty",
    subtitle: "Zaawansowane • Eliksir",
    level: "Zaawansowane",
    types: ["Użytkowe i przemiana"],
    details: [
      { label: "Właściwości fizyczne", text: "Różowy z połyskującymi drobinami, w konsystencji rzadkiej zawiesiny, smakuje i pachnie jak wata cukrowa." },
      { label: "Działanie", text: "Przez 5 postów postać przybiera wygląd osoby, której fragment (np. włos czy krew) był jednym ze składników eliksiru (głos się nie zmienia)." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Eliksir ognistego pancerza",
    subtitle: "Zaawansowane • Eliksir",
    level: "Zaawansowane",
    types: ["Ochronne"],
    details: [
      { label: "Właściwości fizyczne", text: "Klarowna ciecz o karmazynowej barwie, zapach siarki." },
      { label: "Działanie", text: "Po wypiciu przez 3 posty sprawia, że ciało nie podlega procesowi spalania i staje się niewrażliwe na wysokie temperatury. Użytkownika spowija czerwona, ognista mgiełka, która jest ciepła w dotyku." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Eliksir mroźnego pancerza",
    subtitle: "Zaawansowane • Eliksir",
    level: "Zaawansowane",
    types: ["Ochronne"],
    details: [
      { label: "Właściwości fizyczne", text: "Bezwonny eliksir o opalizującej fioletowej barwie i delikatnym słonym posmaku." },
      { label: "Działanie", text: "Po wypiciu przez 3 posty sprawia, że ciało staje się niewrażliwe na ujemne temperatury i ataki zamrażające. Użytkownika spowija biała, zimna mgiełka." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Eliksir ognistego oddechu",
    subtitle: "Zaawansowane • Eliksir",
    level: "Zaawansowane",
    types: ["Bojowe"],
    details: [
      { label: "Właściwości fizyczne", text: "Gęsty eliksir o błękitnej barwie i ostrym zapachu siarki." },
      { label: "Działanie", text: "Po wypiciu eliksiru postać jest w stanie zionąć ogniem. Jedno zionięcie = jeden eliksir." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Eliksir mroźnego oddechu",
    subtitle: "Zaawansowane • Eliksir",
    level: "Zaawansowane",
    types: ["Bojowe"],
    details: [
      { label: "Właściwości fizyczne", text: "Gęsty eliksir o błękitnej barwie i ostrym zapachu siarki." },
      { label: "Działanie", text: "Po wypiciu eliksiru postać jest w stanie zionąć zamrażającą mgiełką, która unosi się przez 1 post. W wypadku żywych istot mroźny oddech jest w stanie wyłącznie je ochłodzić, a nie zamrozić. Jedno zionięcie = jeden eliksir." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Nalewka połykacza mieczy",
    subtitle: "Zaawansowane • Eliksir",
    level: "Zaawansowane",
    types: ["Ochronne"],
    details: [
      { label: "Właściwości fizyczne", text: "Srebrzystobiała nalewka z grafitowymi opiłkami, o ostrym zapachu alkoholu i smaku cytryny." },
      { label: "Działanie", text: "Po wypiciu nalewki przez 3 posty postać jest w stanie zamienić standardową, niemagiczną broń taką jak miecze, włócznie, pociski, strzały czy bełty i tym podobne w niewielkie srebrzystobiałe motylki. Konieczny jest kontakt broni ze skórą osoby, która wypiła tę nalewkę." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Wężowe Oko",
    subtitle: "Zaawansowane • Trucizna",
    level: "Zaawansowane",
    types: ["Trucizny i osłabienie"],
    details: [
      { label: "Właściwości fizyczne", text: "Gęsta, lepka substancja o jasnozielonej, opalizującej barwie i ostrym zapachu zgniłych owoców, w smaku gorzka jak piołun." },
      { label: "Działanie", text: "Po kontakcie z otwartą raną powoduje paraliż danej kończyny na 3 posty; po wypiciu powoduje wyłącznie torsje przez taką samą ilość postów." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Koncentrat oślepiający",
    subtitle: "Zaawansowane • Trucizna",
    level: "Zaawansowane",
    types: ["Trucizny i osłabienie"],
    details: [
      { label: "Właściwości fizyczne", text: "Lepka substancja o konsystencji mazi w barwie seledynowej, silnym zapachu jodu i smaku soli." },
      { label: "Działanie", text: "Po wypiciu lub kontakcie z otwartą raną powoduje ślepotę postaci przez 3 posty." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Stara Lou",
    subtitle: "Zaawansowane • Trucizna",
    level: "Zaawansowane",
    types: ["Trucizny i osłabienie"],
    details: [
      { label: "Właściwości fizyczne", text: "Żółta, galaretowata substancja dobrze rozpuszczająca się w alkoholach i wodzie, wyczuwalnym zapachu amoniaku i smaku pomarańczy." },
      { label: "Działanie", text: "Po wypiciu lub kontakcie z otwartą raną powoduje głuchotę postaci przez 3 posty." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Miazmaty",
    subtitle: "Zaawansowane • Trucizna / Granat",
    level: "Zaawansowane",
    types: ["Bojowe", "Umysł i iluzje"],
    details: [
      { label: "Właściwości fizyczne", text: "Metaliczny proszek o barwie srebrzystobiałej, wydziela z siebie zapach lilii, bez smaku; dobrze rozpuszcza się zarówno w wodzie, jak i w tłuszczach, ale można również wykonać z niego granaty, które po rzuceniu rozpylają halucynogenną chmurę." },
      { label: "Działanie", text: "Po wypiciu, kontakcie z otwartą raną bądź wdychaniu powoduje wystąpienie bardzo realistycznych halucynacji przez 3 posty." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Serum dekoncentracji",
    subtitle: "Zaawansowane • Trucizna",
    level: "Zaawansowane",
    types: ["Antymagiczne"],
    details: [
      { label: "Właściwości fizyczne", text: "Oleista ciecz o czarnej barwie z widocznymi białymi opiłkami i ostrym, chemicznym zapachu, w smaku podobna do czekolady." },
      { label: "Działanie", text: "Po wypiciu lub kontakcie z otwartą raną powoduje problemy koncentracji postaci w związku z czym skraca się czas działania mocy o jeden post." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Niekłamczyk",
    subtitle: "Zaawansowane • Eliksir",
    level: "Zaawansowane",
    types: ["Umysł i iluzje"],
    details: [
      { label: "Właściwości fizyczne", text: "Klarowna, niemal bezbarwna ciecz o czerwonym odcieniu, smaku dojrzałych wiśni i zapachu róży. Dobrze rozpuszcza się w tłuszczach." },
      { label: "Działanie", text: "Po wypiciu lub kontakcie z otwartą raną powoduje, że postać przez 3 posty nie może skłamać i może mówić wyłącznie prawdę." }
    ],
    cost: "Koszt: 10 Punktów Składników"
  },
  {
    name: "Alembik",
    subtitle: "Mistrzowskie • Narzędzie alchemiczne",
    level: "Mistrzowskie",
    types: ["Narzędzia"],
    details: [
      { label: "Opis", text: "Szklane lub metalowe naczynie służące do destylacji. Jego posiadanie jest konieczne do wytwarzania eliksirów (w tym trucizn) z przepisów mistrzowskich." },
      { label: "Wymagania", text: "Jego zakupienie wymaga wytworzenia przynajmniej sześciu eliksirów zaawansowanych." }
    ],
    cost: "Koszt: 6 Punktów Składników"
  },
  {
    name: "Eliksir Leczo",
    subtitle: "Mistrzowskie • Eliksir",
    level: "Mistrzowskie",
    types: ["Lecznicze i regeneracja", "Składnik specjalny"],
    details: [
      { label: "Właściwości fizyczne", text: "Zielona ciecz pachnąca odrzucającą mieszanką czosnku, miodu, cytryny i gorzkiej herbaty – nie czarujmy się, smakuje tak samo okropnie, jak pachnie." },
      { label: "Działanie", text: "Po wypiciu pozwala na niemal błyskawiczne zasklepienie się nawet głębokich ran czy zneutralizowanie działania naturalnych toksyn/trucizn. Nagła regeneracja tkanek może jednak wywołać dodatkowy krótkotrwały ból." },
      { label: "Składnik specjalny", text: "aptrawa" }
    ],
    cost: "Koszt: 20 Punktów Składników"
  },
  {
    name: "Koncentrat przenikalności",
    subtitle: "Mistrzowskie • Eliksir",
    level: "Mistrzowskie",
    types: ["Użytkowe i przemiana", "Składnik specjalny"],
    details: [
      { label: "Właściwości fizyczne", text: "Bezbarwny płyn w którym unoszą się połyskliwe drobinki. Przyjemnie słodki w smaku, posiada intensywną woń alkoholu." },
      { label: "Działanie", text: "Eliksir sprawia, że ciało staje się niematerialne przez 2 posty. Użytkownik nie może zadecydować, że w danym momencie stanie się niematerialny, a eliksir działa od razu po wypiciu." },
      { label: "Składnik specjalny", text: "krew Divarda zebrana w blasku pełni księżyca" }
    ],
    cost: "Koszt: 20 Punktów Składników"
  },
  {
    name: "Ekomleko",
    subtitle: "Mistrzowskie • Eliksir",
    level: "Mistrzowskie",
    types: ["Bojowe", "Składnik specjalny"],
    details: [
      { label: "Właściwości fizyczne", text: "Biały, gęsty płyn o mleczno-brzoskwiniowym smaku i słodkiej woni." },
      { label: "Działanie", text: "Eliksir sprawia, że ciało użytkownika przez 3 posty porasta bluszcz, który może być wykorzystywany do walki." },
      { label: "Składnik specjalny", text: "mleko malikrów" }
    ],
    cost: "Koszt: 20 Punktów Składników"
  },
  {
    name: "Pocałunek Meduzy",
    subtitle: "Mistrzowskie • Trucizna",
    level: "Mistrzowskie",
    types: ["Trucizny i osłabienie", "Składnik specjalny"],
    details: [
      { label: "Właściwości fizyczne", text: "Brunatna ciecz w której widoczna jest ciemnobrązowa zawiesina, bezwonna, w smaku bardzo pikantna, niemalże paląca." },
      { label: "Działanie", text: "Powoduje paraliż całego ciała przez 3 posty przy jednoczesnym zachowaniu przytomności. Możliwe jest zaaplikowanie jej zarówno przez wypicie, jak i kontakt z otwartą raną." },
      { label: "Składnik specjalny", text: "jad z zębów jadowych Forêtsa" }
    ],
    cost: "Koszt: 20 Punktów Składników"
  },
  {
    name: "Kajdany Magii",
    subtitle: "Mistrzowskie • Trucizna",
    level: "Mistrzowskie",
    types: ["Antymagiczne", "Składnik specjalny"],
    details: [
      { label: "Właściwości fizyczne", text: "Fosforyzująca błękitna ciecz o klarownej konsystencji, zapachu jaśminu i smaku cytrusów." },
      { label: "Działanie", text: "Po wypiciu lub kontakcie z otwartą raną powoduje blokadę mocy przez 3 posty." },
      { label: "Składnik specjalny", text: "sproszkowany antyman" }
    ],
    cost: "Koszt: 20 Punktów Składników"
  },
  {
    name: "Wywar von Königsegg",
    subtitle: "Mistrzowskie • Trucizna",
    level: "Mistrzowskie",
    types: ["Antymagiczne", "Umysł i iluzje", "Składnik specjalny"],
    details: [
      { label: "Właściwości fizyczne", text: "Klarowna ciecz o złocistej barwie, miodowym zapachu i słodko-kwaśnym smaku." },
      { label: "Działanie", text: "Po wypiciu lub kontakcie z otwartą raną powoduje wystąpienie przez 3 posty bardzo realistycznych halucynacji połączonych z nieprzyjemnymi doznaniami: dla przykładu postać może czuć na sobie kły węża bądź mieć wrażenie, że jest przypalana żywcem." },
      { label: "Składnik specjalny", text: "sproszkowany dziób Cauchemare" }
    ],
    cost: "Koszt: 20 Punktów Składników"
  },
  {
    name: "Dekokt Oblivio",
    subtitle: "Mistrzowskie • Eliksir",
    level: "Mistrzowskie",
    types: ["Umysł i iluzje", "Składnik specjalny"],
    details: [
      { label: "Właściwości fizyczne", text: "Bezbarwny płyn, w którym połyskują srebrne drobiny, bezwonny, bezzapachowy." },
      { label: "Działanie", text: "Permanentnie wymazuje pamięć z ostatniego dnia każdej osobie, której był podany do wypicia." },
      { label: "Składnik specjalny", text: "kwiat memryninki" }
    ],
    cost: "Koszt: 20 Punktów Składników"
  },
  {
    name: "Retorta",
    subtitle: "Arcymistrzowskie • Narzędzie alchemiczne",
    level: "Arcymistrzowskie",
    types: ["Narzędzia"],
    details: [
      { label: "Opis", text: "Szklane naczynie laboratoryjne używane do destylacji żrących cieczy. Jego posiadanie jest konieczne do wytwarzania eliksirów (w tym trucizn) z przepisów arcymistrzowskich." },
      { label: "Wymagania", text: "Jego zakupienie wymaga wytworzenia przynajmniej dziewięciu eliksirów zaawansowanych i trzech mistrzowskich." }
    ],
    cost: "Koszt: 8 Punktów Składników"
  },
  {
    name: "Eliksir Akcjas",
    subtitle: "Arcymistrzowskie • Eliksir",
    level: "Arcymistrzowskie",
    types: ["Lecznicze i regeneracja", "Składnik specjalny"],
    details: [
      { label: "Właściwości fizyczne", text: "Klarowny płyn o fioletowej barwie, w którym unoszą się srebrne opiłki. Posiada bardzo intensywny zapach przywodzący na myśl tropikalne owoce, niestety zapach jest zwodniczy, gdyż smak jest wyjątkowo gorzki." },
      { label: "Działanie", text: "Pozwala na natychmiastową regenerację sił witalnych oraz magicznych skracając do zera czas odpoczynku po użyciu mocy. Eliksir jest czymś w rodzaju zastrzyku magicznej adrenaliny. Nadużywanie może doprowadzić do uzależnienia oraz wyniszczenia organizmu – zażycie drugiego eliksiru w tej samej fabule powoduje, że postać opada z sił i mdleje." },
      { label: "Składnik specjalny", text: "aptrawa i sproszkowane łuski Bean Ar" }
    ],
    cost: "Koszt: 30 Punktów Składników"
  }
];

const FORMULA_LEVEL_FILTERS = ["Podstawowe", "Zaawansowane", "Mistrzowskie", "Arcymistrzowskie"];
const FORMULA_TYPE_FILTERS = [
  "Receptury",
  "Formuły",
  "Lecznicze i regeneracja",
  "Ochronne",
  "Bojowe",
  "Użytkowe i przemiana",
  "Umysł i iluzje",
  "Antymagiczne",
  "Zaklęte przedmioty / Artefakty",
  "Ranga: Klucznik",
  "Wymagania"
];

const FORMULAS_CATALOG = [
  {
    name: "Receptura podstawowych formuł",
    subtitle: "Podstawowe • Receptura zaklinania",
    level: "Podstawowe",
    types: ["Receptury"],
    details: [{ label: "Opis", text: "Zawiera w sobie podstawowe formuły zaklinania i jest początkiem drogi każdego mistrza Zaklinaczy." }],
    cost: "Koszt: 2 Punkty Zaklinania"
  },
  {
    name: "Formuła światła",
    subtitle: "Podstawowe • Formuła",
    level: "Podstawowe",
    types: ["Formuły", "Użytkowe i przemiana"],
    details: [{ label: "Działanie", text: "Przedmiot, na którym została użyta ta formuła, świeci intensywnym światłem na całej swojej powierzchni. Przedmiot świeci przez 6 postów." }],
    cost: "Koszt: 6 Punktów Zaklinania"
  },
  {
    name: "Formuła słów",
    subtitle: "Podstawowe • Formuła",
    level: "Podstawowe",
    types: ["Formuły", "Użytkowe i przemiana", "Umysł i iluzje"],
    details: [{ label: "Działanie", text: "Wraz z użyciem formuły należy wypowiedzieć jakieś słowa. Kiedy przedmiot zostanie dotknięty zacznie będzie powtarzał wypowiedziane przy zaklinaniu słowa. Magii wystarczy na trzykrotne powtórzenie słów." }],
    cost: "Koszt: 6 Punktów Zaklinania"
  },
  {
    name: "Formuła naprawy",
    subtitle: "Podstawowe • Formuła",
    level: "Podstawowe",
    types: ["Formuły", "Lecznicze i regeneracja"],
    details: [{ label: "Działanie", text: "Bardzo przydatne proste zaklęcie nie będąca zaklinaniem sensu stricto. Celem tej formuły jest poprawa stanu przedmiotu - zardzewiały miecz staje się jak nowy, na wpół złamany kijek odzyskuje jednolitą formę i dawną trwałość, czy też rozbity talerz znów jest cały i gotowy na podanie w nim zupy." }],
    cost: "Koszt: 6 Punktów Zaklinania"
  },
  {
    name: "Formuła lewitacji",
    subtitle: "Podstawowe • Formuła",
    level: "Podstawowe",
    types: ["Formuły", "Użytkowe i przemiana"],
    details: [{ label: "Działanie", text: "Unosi przedmiot na niewielką wysokość. W przypadku przedmiotów ważących do kilograma formuła pozwala unieść je na dwa metry, natomiast w przypadku przedmiotów lżejszych niż 30 kg pozwala unieść przedmiot na wysokość metra, a przedmioty do 100 kg na zaledwie kilka centymetrów. Formuła nie pozwala na uniesienie cięższych przedmiotów). Trwa 3 posty." }],
    cost: "Koszt: 6 Punktów Zaklinania"
  },
  {
    name: "Formuła miniaturyzacji",
    subtitle: "Podstawowe • Formuła",
    level: "Podstawowe",
    types: ["Formuły", "Użytkowe i przemiana"],
    details: [{ label: "Działanie", text: "Przedmiot przyjmuje rozmiary monety, zachowując swój kształt i właściwości. Nie można użyć formuły na przedmiotach większych od powozu. Trwa 3 posty." }],
    cost: "Koszt: 6 Punktów Zaklinania"
  },
  {
    name: "Formuła wszechskrytki",
    subtitle: "Podstawowe • Formuła",
    level: "Podstawowe",
    types: ["Formuły", "Użytkowe i przemiana"],
    details: [{ label: "Działanie", text: "Formuła wykorzystywana na bliźniaczych przedmiotach pozwalając połączyć je ze sobą, zyskując połączone ze sobą przestrzenie, np. skrzynki na listy lub szuflady. Każde kolejne połączenie wymaga dodatkowej formuły." }],
    cost: "Koszt: 6 Punktów Zaklinania"
  },
  {
    name: "Formuła klucza",
    subtitle: "Podstawowe • Formuła",
    level: "Podstawowe",
    types: ["Formuły", "Użytkowe i przemiana", "Ranga: Klucznik"],
    details: [
      { label: "Działanie", text: "Formuła pozwalająca zakląć klucz w taki sposób, że jest on w zdolny do otwarcia dowolnego zamka, który nie jest chroniony przez magię." },
      { label: "Wymagania", text: "Ranga: Klucznik" }
    ],
    cost: "Koszt: 6 Punktów Zaklinania"
  },
  {
    name: "Receptura Zaklinaczy",
    subtitle: "Zaawansowane • Receptura zaklinania",
    level: "Zaawansowane",
    types: ["Receptury", "Ochronne", "Wymagania"],
    details: [
      { label: "Opis", text: "Zawiera w sobie zaawansowane formuły zaklinania a także pozwala na stworzenie jednorazowego przedmiotu magicznego bądź przedmiotu rangi C." },
      { label: "Wymagania", text: "Wykupienie receptury Zaklinaczy jest możliwe wyłącznie po zakupieniu dwóch formuł podstawowych." }
    ],
    cost: "Koszt: 4 Punkty Zaklinania"
  },
  {
    name: "Formuła trwałości",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Ochronne"],
    details: [{ label: "Działanie", text: "Pozwala na nadaniu przedmiotowi niezwykłej wręcz trwałości. Stosowana przede wszystkim na nietrwałych rzeczach, gdyż tylko wtedy są naprawdę przydatne. Dzięki tej formule płótno może być równie skuteczne jak solidna tarcza. Trwa 3 posty." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Formuła piórek",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Użytkowe i przemiana"],
    details: [{ label: "Działanie", text: "Dla zaklinaczy nawet największe ciężary nie są problemem. Choć mogą nie mieć wystarczająco siły, by podnieść kilkutonowy powóz, to mogą go zakląć, by ten był lekki niczym piórko. Trwa 3 posty." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Formuła kowadła",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Ochronne"],
    details: [{ label: "Działanie", text: "Przeciwieństwo formuły piórek. Zamiast sprawiać, że ciężkie przedmioty staną się lekkie zaklinacze potrafią sprawić, by coś lekkiego stało się niewiarygodnie wręcz ciężkie. Dzięki temu nie muszą się obawiać, że ktoś będzie ruszał ich rzeczy. Trwa 3 posty." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Formuła ognia",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Bojowe"],
    details: [{ label: "Działanie", text: "Pozwala zakląć broń płomieniami dzięki czemu te nie tylko zadają rany, lecz również podpalają przeciwnika Zaklinacza. Trwa 3 posty." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Formuła piaskowego tańca",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Bojowe", "Umysł i iluzje"],
    details: [{ label: "Działanie", text: "Zaklinacze z pustynnego ludu opracowali sztukę walki, przy której oręż przy każdym ciosie wyrzuca z siebie niewielką ilość piasku. W ich sztuce walki pierwszy cios zawsze stanowi przygotowanie, oślepiające ofiarę, a dopiero kolejne mają sięgnąć celu. Ta formuła jest podstawą ich stylu walki. Trwa 3 posty." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Formuła widmowego ostrza",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Bojowe", "Umysł i iluzje"],
    details: [{ label: "Działanie", text: "Broń zaklęta tą formułą jest silnym źródłem iluzji. Atak taką bronią wydaje się być dwoma atakami jednym prawdziwym i jednym będącym jedynie iluzoryczną zmyłką. Trwa 3 posty." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Formuła tańczącej zastawy",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Użytkowe i przemiana"],
    details: [{ label: "Działanie", text: "Zaklęte tą formułą przedmioty wydają się przez krótki czas przypominać żywe istoty. Zyskują odpowiednią elastyczność, by się poruszać zgodnie z wolą zaklinacza. Leniwi zaklinacze wykorzystują formułę, by wszędzie chodzić za pomocą wygodnego fotelu. Trwa 3 posty." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Formuła nawiedzonego domu",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Ochronne", "Bojowe"],
    details: [{ label: "Działanie", text: "Wykorzystywana raczej jako środek odstraszający formuła pozwala na sprawienie, że przedmiot zaczyna drgać, a następnie niekontrolowanie podskakiwać odbijając się z dużą siłą od powierzchni, na którą natrafi. Każde odbicie zwiększa szybkość i siłę lecących przedmiotów. Trwa 3 posty." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Specjalna formuła zaklętego przedmiotu",
    subtitle: "Zaawansowane • Zaklęty przedmiot",
    level: "Zaawansowane",
    types: ["Zaklęte przedmioty / Artefakty"],
    details: [{ label: "Działanie", text: "Pozwala na stworzenie jednorazowego przedmiotu magicznego dostępnego z listy Przedmiotów Niezwykłych bądź Przedmiotów eventowych." }],
    cost: "Koszt: 10 Punktów Zaklinania i 25 Magicznej Energii"
  },
  {
    name: "Pomniejszy zaklęty przedmiot",
    subtitle: "Zaawansowane • Zaklęty przedmiot",
    level: "Zaawansowane",
    types: ["Zaklęte przedmioty / Artefakty", "Ochronne"],
    details: [{ label: "Działanie", text: "Pozwala na stworzenie przedmiotu magicznego rangi C dostępnego z listy Przedmiotów Niezwykłych bądź Przedmiotów eventowych." }],
    cost: "Koszt: 12 Punktów Zaklinania i 50 magicznej Energii"
  },
  {
    name: "Formuła zbieracza klątw",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Lecznicze i regeneracja", "Antymagiczne"],
    details: [{ label: "Działanie", text: "Pozwala na zaklęcie ostrza, którym następnie użytkownik może zranić siebie bądź inną osobę żeby uwolnić ją od klątw, trucizn i innych podobnych negatywnych efektów o charakterze magicznym." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Formuła połączenia",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Użytkowe i przemiana"],
    details: [{ label: "Działanie", text: "Pozwala na połączenie dwóch przedmiotów za pomocą magii powodując oddziaływanie przedmiotów między sobą. Wykorzystywane na przykład do połączenia wozu z ciągnącym go zwierzęciem czy podwieszenie za pomocą magii oświetlenia sali balowej. Trwa 3 posty." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Formuła kompasu",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Użytkowe i przemiana"],
    details: [{ label: "Działanie", text: "Po uprzednim wykorzystaniu pierwszej części formuły i oznaczeniu jakiegoś przedmiotu można wykorzystać drugą formułę na przedmiocie, tak by ten wskazywał drogę do oznaczonego przedmiotu." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Formuła konserwacji",
    subtitle: "Zaawansowane • Formuła",
    level: "Zaawansowane",
    types: ["Formuły", "Lecznicze i regeneracja", "Ochronne"],
    details: [{ label: "Działanie", text: "Zatrzymuje upływ czasu dla przedmiotów i rzeczy: kwiatów w wazonie, chleba, makijażu na twarzy zatrucia, choroby krzewów i roślin, itd. na okres 3 postów." }],
    cost: "Koszt: 10 Punktów Zaklinania"
  },
  {
    name: "Receptura mistrzów zaklinania",
    subtitle: "Mistrzowskie • Receptura zaklinania",
    level: "Mistrzowskie",
    types: ["Receptury", "Ochronne", "Wymagania"],
    details: [
      { label: "Opis", text: "Zawiera w sobie mistrzowskie formuły zaklinania a także pozwala na stworzenie przedmiotu rangi B lub A." },
      { label: "Wymagania", text: "Wykupienie receptury mistrzów zaklinania jest możliwe wyłącznie po zakupieniu przynajmniej 6 formuł zaawansowanych." }
    ],
    cost: "Koszt: 6 Punktów Zaklinania"
  },
  {
    name: "Formuła świetlistego ostrza",
    subtitle: "Mistrzowskie • Formuła",
    level: "Mistrzowskie",
    types: ["Formuły", "Bojowe"],
    details: [{ label: "Działanie", text: "Formuła używana na broniach posiadających ostrze, powoduje, że te zaczyna świecić silnym światłem i staje się niewiarygodnie wręcz ostre. Trwa 3 posty." }],
    cost: "Koszt: 20 Punktów Zaklinania"
  },
  {
    name: "Formuła lewitującego szermierza",
    subtitle: "Mistrzowskie • Formuła",
    level: "Mistrzowskie",
    types: ["Formuły", "Bojowe"],
    details: [{ label: "Działanie", text: "Kolejna z mistrzowskich formuł związana z bronią białą. Pozwala broni lewitować a zaklinaczowi kierować nią wedle swej woli. Dzięki tej formule zaklinacze wygrywają pojedynki szermiercze bez kiwnięcia palcem. Trwa 3 posty." }],
    cost: "Koszt: 20 Punktów Zaklinania"
  },
  {
    name: "Formuła przenikającego ostrza",
    subtitle: "Mistrzowskie • Formuła",
    level: "Mistrzowskie",
    types: ["Formuły", "Bojowe"],
    details: [{ label: "Działanie", text: "Formuła pozwalająca użytkownikowi nadać właściwość przenikania przez obiekty. Używana by omijać ciężkie zbroje i zadawać rany bezpośrednio w ciało oponenta. Trwa 3 posty." }],
    cost: "Koszt: 20 Punktów Zaklinania"
  },
  {
    name: "Formuła przemiany",
    subtitle: "Mistrzowskie • Formuła",
    level: "Mistrzowskie",
    types: ["Formuły", "Bojowe", "Użytkowe i przemiana"],
    details: [{ label: "Działanie", text: "Nie stanowi formuły w ścisłym tego słowa znaczeniu. Pozwala na przemianę materiału, z którego wykonany jest przedmiot na inny. Przydatne przy kształtowaniu przedmiotów na przykład przez kowali - zaklinaczy, którzy mogą zmienić drewniany miecz w prawdziwe arcydzieło wykonane z najlepszej stali." }],
    cost: "Koszt: 20 Punktów Zaklinania"
  },
  {
    name: "Formuła przeszłości",
    subtitle: "Mistrzowskie • Formuła",
    level: "Mistrzowskie",
    types: ["Formuły", "Umysł i iluzje"],
    details: [{ label: "Działanie", text: "Ukazuje w otoczeniu sceny z historii przedmiotu/miejsca; dotyczy określonego czasu, tematu lub znaczniejszych wydarzeń, wedle intencji użytkownika. Czas trwania do 3 postów." }],
    cost: "Koszt: 20 Punktów Zaklinania"
  },
  {
    name: "Formuła magicznego klucza",
    subtitle: "Mistrzowskie • Formuła",
    level: "Mistrzowskie",
    types: ["Formuły", "Użytkowe i przemiana", "Ranga: Klucznik"],
    details: [
      { label: "Działanie", text: "Formuła pozwalająca zakląć klucz w taki sposób, że jest on w zdolny do otwarcia dowolnego zamka." },
      { label: "Wymagania", text: "Ranga: Klucznik" }
    ],
    cost: "Koszt: 20 Punktów Zaklinania"
  },
  {
    name: "Zaklęty przedmiot",
    subtitle: "Mistrzowskie • Zaklęty przedmiot",
    level: "Mistrzowskie",
    types: ["Zaklęte przedmioty / Artefakty", "Ochronne"],
    details: [{ label: "Działanie", text: "Pozwala na stworzenie przedmiotu magicznego rangi B dostępnego z listy Przedmiotów Niezwykłych bądź Przedmiotów eventowych." }],
    cost: "Koszt: 30 Punktów Zaklinania i 75 magicznej Energii"
  },
  {
    name: "Mistrzowski zaklęty przedmiot",
    subtitle: "Mistrzowskie • Zaklęty przedmiot",
    level: "Mistrzowskie",
    types: ["Zaklęte przedmioty / Artefakty", "Ochronne"],
    details: [{ label: "Działanie", text: "Pozwala na stworzenie przedmiotu magicznego rangi A dostępnego z listy Przedmiotów Niezwykłych bądź Przedmiotów eventowych." }],
    cost: "Koszt: 40 Punktów Zaklinania i 100 magicznej Energii"
  },
  {
    name: "Receptura arcymistrza zaklinania",
    subtitle: "Arcymistrzowskie • Receptura zaklinania",
    level: "Arcymistrzowskie",
    types: ["Receptury", "Wymagania"],
    details: [
      { label: "Opis", text: "Zawiera w sobie specjalne zaklęcia pozwalające na stworzenie unikatowego magicznego artefaktu." },
      { label: "Wymagania", text: "Wykupienie receptur Arcymistrza Zaklinania jest możliwe wyłącznie po zakupieniu przynajmniej 9 formuł zaawansowanych oraz 3 formuł mistrzowskich." }
    ],
    cost: "Koszt: 8 Punktów Zaklinania"
  },
  {
    name: "Artefakt",
    subtitle: "Arcymistrzowskie • Artefakt",
    level: "Arcymistrzowskie",
    types: ["Zaklęte przedmioty / Artefakty", "Ochronne"],
    details: [{ label: "Działanie", text: "Pozwala na stworzenie niezwykle potężnego magicznego przedmiotu, którego forma i właściwości będą nadane przez Zaklinacza. Każdy zaklinacz może stworzyć wyłącznie jeden artefakt." }],
    cost: "Koszt: 60 Punktów Zaklinania"
  }
];

const ALCHEMY_PRICES = [
  { cost: 6, forms: ["eliksir Palnik", "eliksiry Palnik", "eliksirów Palnik"] },
  { cost: 10, forms: ["eliksir Moździerz", "eliksiry Moździerz", "eliksirów Moździerz"] },
  { cost: 40, forms: ["eliksir Alembik", "eliksiry Alembik", "eliksirów Alembik"] },
  { cost: 60, forms: ["eliksir Retorta", "eliksiry Retorta", "eliksirów Retorta"] }
];

const ENCHANTING_PRICES = [
  { cost: 6, energyCost: 0, forms: ["formuła podstawowa", "formuły podstawowe", "formuł podstawowych"] },
  { cost: 10, energyCost: 0, forms: ["formuła zaklinaczy", "formuły zaklinaczy", "formuł zaklinaczy"] },
  { cost: 12, energyCost: 50, forms: ["pomniejszy zaklęty przedmiot", "pomniejsze zaklęte przedmioty", "pomniejszych zaklętych przedmiotów"] },
  { cost: 20, energyCost: 0, forms: ["formuła mistrzowska", "formuły mistrzowskie", "formuł mistrzowskich"] },
  { cost: 30, energyCost: 75, forms: ["zaklęty przedmiot", "zaklęte przedmioty", "zaklętych przedmiotów"] },
  { cost: 40, energyCost: 100, forms: ["mistrzowski zaklęty przedmiot", "mistrzowskie zaklęte przedmioty", "mistrzowskich zaklętych przedmiotów"] },
  { cost: 60, energyCost: 0, forms: ["formuła arcymistrzowska", "formuły arcymistrzowskie", "formuł arcymistrzowskich"] }
];

const KNOWN_LEVEL_ORDER = new Map([
  ["moździerz", 1],
  ["mozdzierz", 1],
  ["podstawowe", 1],
  ["podstawowy", 1],
  ["palnik", 2],
  ["zaklinaczy", 2],
  ["zaklinacz", 2],
  ["alembik", 3],
  ["mistrzowskie", 3],
  ["mistrzowski", 3],
  ["retorta", 4],
  ["arcymistrzowskie", 4],
  ["arcymistrzowski", 4]
]);

const FALLBACK_CRAFT_STATE = {
  statusDate: "09.12.2026",
  crafters: [
    { name: "Molly", domain: "Alchemia", points: 69, energy: null },
    { name: "Nora", domain: "Alchemia", points: 82, energy: null },
    { name: "Dee Dee", domain: "Zaklinanie", points: 0, energy: 100 },
    { name: "Eliot", domain: "Zaklinanie", points: 136, energy: 75 },
    { name: "Lou", domain: "Zaklinanie", points: 49, energy: 75 }
  ],
  ownedEntries: [
    { character: "Molly", level: "Moździerz", name: "Plasterek w płynie", qty: 2 },
    { character: "Molly", level: "Palnik", name: "Wężowe Oko", qty: 4 },
    { character: "Molly", level: "Palnik", name: "Koncentrat oślepiający", qty: 5 },
    { character: "Dee Dee", level: "podstawowe", name: "Formuła światła", qty: 1 },
    { character: "Dee Dee", level: "podstawowe", name: "Formuła naprawy", qty: 1 },
    { character: "Eliot", level: "podstawowe", name: "Formuła naprawy", qty: 1 },
    { character: "Eliot", level: "podstawowe", name: "Formuła miniaturyzacji", qty: 1 },
    { character: "Eliot", level: "podstawowe", name: "Formuła wszechskrytki", qty: 1 },
    { character: "Eliot", level: "podstawowe", name: "Formuła klucza od Klucznika", qty: 1 },
    { character: "Eliot", level: "podstawowe", name: "Formuła lewitacji", qty: 1 },
    { character: "Eliot", level: "zaklinaczy", name: "Formuła zbieracza klątw", qty: 2 },
    { character: "Eliot", level: "zaklinaczy", name: "Formuła trwałości", qty: 1 },
    { character: "Eliot", level: "zaklinaczy", name: "Formuła piórek", qty: 1 },
    { character: "Eliot", level: "zaklinaczy", name: "Formuła kowadła", qty: 1 },
    { character: "Eliot", level: "zaklinaczy", name: "Formuła ognia", qty: 1 },
    { character: "Eliot", level: "zaklinaczy", name: "Formuła widmowego ostrza", qty: 1 },
    { character: "Eliot", level: "zaklinaczy", name: "Formuła tańczącej zastawy", qty: 1 },
    { character: "Eliot", level: "zaklinaczy", name: "Formuła połączenia", qty: 1 },
    { character: "Eliot", level: "zaklinaczy", name: "Formuła kompasu", qty: 1 },
    { character: "Eliot", level: "mistrzowskie", name: "Formuła świetlistego ostrza", qty: 1 },
    { character: "Eliot", level: "mistrzowskie", name: "Formuła przenikającego ostrza", qty: 1 },
    { character: "Eliot", level: "mistrzowskie", name: "Formuła przeszłości", qty: 1 },
    { character: "Lou", level: "podstawowe", name: "Formuła naprawy", qty: 1 },
    { character: "Lou", level: "podstawowe", name: "Formuła światła", qty: 1 },
    { character: "Lou", level: "zaklinaczy", name: "Formuła piórek", qty: 1 },
    { character: "Lou", level: "zaklinaczy", name: "Formuła trwałości", qty: 1 },
    { character: "Lou", level: "zaklinaczy", name: "Formuła kowadła", qty: 1 },
    { character: "Lou", level: "zaklinaczy", name: "Formuła ognia", qty: 1 },
    { character: "Lou", level: "zaklinaczy", name: "Formuła widmowego ostrza", qty: 1 },
    { character: "Lou", level: "zaklinaczy", name: "Formuła zbieracza klątw", qty: 1 },
    { character: "Lou", level: "mistrzowskie", name: "Formuła przeszłości", qty: 1 },
    { character: "Lou", level: "mistrzowskie", name: "Formuła lewitującego szermierza", qty: 1 },
    { character: "Lou", level: "mistrzowskie", name: "Formuła magicznego klucza", qty: 1 },
    { character: "Nora", level: "Moździerz", name: "Plasterek w Płynie", qty: 1 },
    { character: "Nora", level: "Moździerz", name: "Skrzelosok", qty: 1 },
    { character: "Nora", level: "Palnik", name: "Eliksir Nie-Ma-Linowy", qty: 1 },
    { character: "Nora", level: "Palnik", name: "Eliksir Cielisty", qty: 2 },
    { character: "Nora", level: "Palnik", name: "Miazmaty", qty: 1 },
    { character: "Nora", level: "Palnik", name: "Serum dekoncentracji", qty: 1 },
    { character: "Nora", level: "Palnik", name: "Niekłamczyk", qty: 1 }
  ]
};

const DEFAULT_CUTOFF = 325;
const PAST_CUTOFF = 0;
const SPARK_STROKE_WIDTH = 2.6;

const MAIN_CHARACTERS = [
  { name: "Molly", color: "#22c55e" },
  { name: "Dee Dee", color: "#ef4444" },
  { name: "Lou", color: "#ec4899" },
  { name: "Eliot", color: "#a855f7" },
  { name: "Emory", color: "#94a3b8" },
  { name: "Quaxo", color: "#38bdf8" },
  { name: "Lambert", color: "#eab308" },
  { name: "Nora", color: "#fb923c" }
];

const WISHLIST_BASE_TAGS = ["zmiany systemu", "umiejętności", "bestie", "magiczne przedmioty"];
const IDEAS_BASE_TAGS = ["zdarzenie", "wątek", "tło fabularne"];

const SAMPLE_SCENES = [
  { kolejnosc: 410, baseKolejnosc: 410, kolejnoscLabel: "410", hasLetterGroup: false, postacie: ["Molly"], goscie: ["Tyk"], tytul: "Audencja u Tyka?", status: "plan", opis: "", link: "" },
  { kolejnosc: 360, baseKolejnosc: 360, kolejnoscLabel: "360", hasLetterGroup: false, postacie: ["Lou", "Eliot"], goscie: [], tytul: "Wspólna scena w trakcie", status: "w trakcie", opis: "", link: "https://example.com" },
  { kolejnosc: 190.02, baseKolejnosc: 190, kolejnoscLabel: "190c", hasLetterGroup: true, postacie: ["Dee Dee", "Lou", "Eliot"], goscie: [], tytul: "Trzecia scena tego samego dnia", status: "zakończona", opis: "", link: "" },
  { kolejnosc: 190.01, baseKolejnosc: 190, kolejnoscLabel: "190b", hasLetterGroup: true, postacie: ["Dee Dee", "Lou", "Eliot"], goscie: [], tytul: "Druga scena tego samego dnia", status: "zakończona", opis: "", link: "" },
  { kolejnosc: 190, baseKolejnosc: 190, kolejnoscLabel: "190a", hasLetterGroup: true, postacie: ["Lou", "Eliot"], goscie: [], tytul: "Pierwsza scena tego samego dnia", status: "zakończona", opis: "", link: "" },
  { kolejnosc: 10, baseKolejnosc: 10, kolejnoscLabel: "10", hasLetterGroup: false, postacie: ["Quaxo", "Dee Dee"], goscie: [], tytul: "Quaxo rodzi się z koszmarów Dee Dee", status: "zakończona", opis: "", link: "" },
  { kolejnosc: -10, baseKolejnosc: -10, kolejnoscLabel: "-10", hasLetterGroup: false, postacie: ["Lou"], goscie: [], tytul: "Wspomnienie sprzed linii 0", status: "zakończona", opis: "", link: "" }
];

const SAMPLE_WISHLIST = [
  {
    tytul: "Przegląd zasad i drobne poprawki mechaniki",
    tagi: ["zmiany systemu", "Molly", "Lambert"],
    opis: "Ujednolicenie kilku zapisów i ułatwienie szybkiego sprawdzania zasad w trakcie scen."
  },
  {
    tytul: "Nowe zdolności i rozwój postaci",
    tagi: ["umiejętności", "Eliot", "Nora"],
    opis: "Pomysły na dodatkowe umiejętności, specjalizacje i rozwijanie ich w grze."
  },
  {
    tytul: "Spotkanie z nową bestią poza miastem",
    tagi: ["bestie", "Dee Dee", "Emory"],
    opis: "Coś drapieżnego i nieoczywistego w terenie, co zmusza do współpracy."
  },
  {
    tytul: "Relikwia albo przeklęty drobiazg z przeszłości",
    tagi: ["magiczne przedmioty", "Lou", "Quaxo"],
    opis: "Przedmiot, który ciągnie za sobą historię i ma własny kaprys."
  }
];

const SAMPLE_IDEAS = [
  {
    tytul: "Nagłe zdarzenie podczas spokojnego wieczoru",
    tagi: ["zdarzenie", "Lou", "Eliot", "Molly"],
    opis: "Coś wybucha nagle i wywraca plan wieczoru do góry nogami."
  },
  {
    tytul: "Dłuższy wątek śledczy / tajemnica",
    tagi: ["wątek", "Nora", "Lambert"],
    opis: "Trop rozciągnięty na kilka scen, gdzie każdy szczegół ma znaczenie."
  },
  {
    tytul: "Rozbudowa tła fabularnego i relacji w grupie",
    tagi: ["tło fabularne", "Dee Dee", "Emory", "Quaxo"],
    opis: "Sceny budujące klimat, motywacje i więzi pomiędzy postaciami."
  }
];

const SAMPLE_RELATIONS_NODES = [
  { ID: "molly", Imie: "Molly", Zdjecie: "", Rodzaj: "" },
  { ID: "deedee", Imie: "Dee Dee", Zdjecie: "", Rodzaj: "" },
  { ID: "lou", Imie: "Lou", Zdjecie: "", Rodzaj: "" },
  { ID: "eliot", Imie: "Eliot", Zdjecie: "", Rodzaj: "" },
  { ID: "quaxo", Imie: "Quaxo", Zdjecie: "", Rodzaj: "" },
  { ID: "tyk", Imie: "Tyk", Zdjecie: "", Rodzaj: "NPC" }
];

const SAMPLE_RELATIONS_EDGES = [
  { Od: "lou", Do: "eliot", Typ: "Przyjaźń", Opis: "Przykładowy opis relacji — podmień linki CSV w kodzie, aby wczytać własny arkusz." },
  { Od: "deedee", Do: "quaxo", Typ: "Skomplikowane", Opis: "Przykładowa relacja między Dee Dee a Quaxo." },
  { Od: "molly", Do: "tyk", Typ: "Informator", Opis: "Przykładowy kontakt z NPC." }
];

const mainCanonicalMap = new Map(MAIN_CHARACTERS.map((c) => [c.name.toLowerCase(), c.name]));
const characterColorMap = new Map(MAIN_CHARACTERS.map((c) => [c.name.toLowerCase(), c.color]));

let activeView = "home";
let activeFilter = "ALL";
let activeHomePlayerFilter = "ALL";
let activeWishlistTag = "ALL";
let activeIdeaTag = "ALL";
let activeCraftSubtab = "crafters";
let selectedAlchemyLevels = new Set();
let selectedAlchemyTypes = new Set();
let alchemySearchQuery = "";
let selectedFormulaLevels = new Set();
let selectedFormulaTypes = new Set();
let formulaSearchQuery = "";
let selectedSceneKey = null;
let highlightedNoteKey = null;
let scenesData = [];
let wishlistData = [...SAMPLE_WISHLIST];
let ideasData = [...SAMPLE_IDEAS];
let customNotesData = [...SAMPLE_CUSTOM_NOTES];
let selectedCustomNoteId = SAMPLE_CUSTOM_NOTES[0].id;
let craftState = {
  statusDate: FALLBACK_CRAFT_STATE.statusDate,
  crafters: [...FALLBACK_CRAFT_STATE.crafters],
  ownedEntries: [...FALLBACK_CRAFT_STATE.ownedEntries]
};
let cutoffValue = Number.isFinite(DEFAULT_CUTOFF) ? DEFAULT_CUTOFF : null;

const charExpandedSectionMap = new Map();

let circleRadius = 340;
let relationsNetwork = null;
let relationsNodesDataSet = null;
let relationsEdgesDataSet = null;
let rawRelationsNodes = [];
let rawRelationsEdges = [];
let selectedRelationCharId = null;
let relationsInitialized = false;

const MINDMAP_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vSlet5JvE8C_t7HSUydp-eC2o26HHX6DiSHTE9xMd76v7z7yjBKgtvvxPpSNgR8DZArBupy9tMG2DEQ/pub?gid=769942968&single=true&output=csv";

const MINDMAP_GRAY_COLOR = "#7c7396";
const MINDMAP_EXTERNAL_CHAR_COLOR = "#738c96";

const FALLBACK_MINDMAP_ROWS = [
  { ktoco: "Molly", wezly: "Alchemia, Lambert, Broń, SCR, Gawain_X" },
  { ktoco: "Alchemia", wezly: "Składniki, Cech" },
  { ktoco: "Eliot", wezly: "Miasto Lalek, Składniki, Gawain_X" }
];

const mindmapExternalCharNames = new Set();

let mindmapRowsData = [...FALLBACK_MINDMAP_ROWS];
let mindmapQueryA = "Molly";
let mindmapQueryB = "Eliot";
let mindmapSelectedNodeId = null;
let mindmapHighlightedPathNodes = null;
let mindmapActivePathIdx = -1;
let mindmapNetwork = null;
let mindmapNodesDS = null;
let mindmapEdgesDS = null;
let mindmapInitialized = false;
