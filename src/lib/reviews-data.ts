export interface GoogleReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  meta?: string;
  text: string;
  isLocalGuide?: boolean;
}

/** Rozložení hodnocení podle Google (celkem 1 524 recenzí, průměr 4,5) */
export const reviewsSummary = {
  average: 4.5,
  total: 1524,
  distribution: {
    5: 1100,
    4: 280,
    3: 80,
    2: 30,
    1: 34,
  } as Record<1 | 2 | 3 | 4 | 5, number>,
};

export const googleMapsReviewsUrl =
  "https://www.google.com/maps/search/Selsk%C3%BD+dv%C5%AFr+Nov%C3%BD+Drahov+Skaln%C3%A1";

export const googleReviews: GoogleReview[] = [
  {
    id: "jakub-horky",
    author: "Jakub Horký",
    rating: 5,
    date: "před týdnem",
    meta: "Oběd · 100–200 Kč",
    isLocalGuide: true,
    text: "Velice příjemné posezení na uzavřené zahrádce v příjemné atmosféře se zvířátky. Salát byl krásně čerstvý, grilovaný camembert perfektně rozpuštěný a klobása výborně připravená. Zelňačka byla skvěle dochucená a vše doplnila milá a ochotná obsluha.",
  },
  {
    id: "martin-noha",
    author: "Martin Noha",
    rating: 5,
    date: "před 2 týdny",
    meta: "Oběd · 200–300 Kč",
    isLocalGuide: true,
    text: "Skvělá zastávka při cestě na Soos. Místo má autentický selský ráz, posezení venku je skvělé. Jídlo bylo dokonalé, porce na dnešní dobu dost vydatné.",
  },
  {
    id: "anna-m",
    author: "Anna M.",
    rating: 5,
    date: "před rokem",
    meta: "Večeře · 500–600 Kč",
    isLocalGuide: true,
    text: "Naprosté nadšení! Při cestě z NPR Soos jsme se stavili na pozdní oběd a dobře jsme udělali. Seděli jsme venku, bylo docela plno a přesto jsme čekali jen minimálně. Obsluha příjemná a pozorná. Jídlo vynikající.",
  },
  {
    id: "tomas-ruzek",
    author: "TomasRuzek95",
    rating: 5,
    date: "před 7 měsíci",
    isLocalGuide: true,
    text: "Zastavili jsme se zde na oběd při zpáteční cestě z Přírodní rezervace SOOS a byli jsme velmi příjemně překvapeni. Prostředí, jak venkovní, tak i vnitřní, je nádherné. Jídlo i pivo bylo výborné a obsluha milá a ochotná.",
  },
  {
    id: "jaroslav-pimer",
    author: "Jaroslav Pimer",
    rating: 5,
    date: "před 2 lety",
    meta: "Oběd · 200–300 Kč",
    isLocalGuide: true,
    text: "Pěkné prostředí restaurace. Rychlá a milá obsluha. Zvláště pak mladá servírka, která k jídlu přidala i kouzlo své osobnosti. Jídlo je zde dobře připravené a velice chutné.",
  },
  {
    id: "muzeum-techniky",
    author: "Muzeum Techniky",
    rating: 5,
    date: "před 9 měsíci",
    meta: "Oběd · 200–300 Kč",
    isLocalGuide: true,
    text: "Krásně zrenovovaný statek, restaurace, ubytování. Jídlo chutné, čisté toalety, personál příjemný.",
  },
  {
    id: "milos-marcinek",
    author: "Milos Marcinek",
    rating: 5,
    date: "před 10 měsíci",
    meta: "Oběd · 200–300 Kč",
    isLocalGuide: true,
    text: "Nejlepší hovězí vývar, jaký jsem kdy měl, a svíčková byla taky TOP. Obsluha rychlá a profi.",
  },
  {
    id: "martin-rohatej",
    author: "Martin Rohatej",
    rating: 5,
    date: "před 7 měsíci",
    meta: "Oběd",
    text: "Dnes jsme s rodinou navštívili restauraci Selský dvůr. Jídlo výborné, skvěle dochucené, neuvěřitelné obrovské porce. Personál velmi milý a 100% profesionální. Můžeme všem jen doporučit.",
  },
  {
    id: "helena-zahradnikova",
    author: "Helena Zahradníková",
    rating: 5,
    date: "před 3 lety",
    meta: "Oběd · 500–600 Kč",
    isLocalGuide: true,
    text: "Úžasné prostředí, vynikající jídlo i pití, vše tu mají domácí. Obsluha milá, usměvavá, ceny dobré. Takhle kdyby to bylo všude, to by byl ráj na zemi. Doporučuji.",
  },
  {
    id: "martin-erlangen",
    author: "Martin Erlangen",
    rating: 5,
    date: "před 3 lety",
    meta: "Oběd · 200–300 Kč",
    isLocalGuide: true,
    text: "Naprosto skvělá restaurace, výborné jídlo, skvělá obsluha, hezké prostředí.",
  },
  {
    id: "dita-kolouchova",
    author: "Dita Kolouchová",
    rating: 5,
    date: "před 11 měsíci",
    isLocalGuide: true,
    text: "Tak dobrou českou klasiku už jsem dlouho nejedla. Jídlo opravdu luxusní! Prostředí a obsluha taktéž.",
  },
  {
    id: "josef-holub",
    author: "Josef Holub",
    rating: 5,
    date: "před 9 měsíci",
    meta: "Oběd",
    isLocalGuide: true,
    text: "V této restauraci se na své cestě z Františkových Lázní vždy rádi stavíme na oběd. Jídlo výborné a není předražené, příjemná obsluha.",
  },
  {
    id: "karolina-kapounova",
    author: "Karolína Kapounová",
    rating: 5,
    date: "před 2 lety",
    meta: "Oběd · 200–300 Kč",
    isLocalGuide: true,
    text: "Super místo na oběd po výletu na Soos. Příjemná obsluha a moc dobré jídlo. Takhle poctivý vývar s knedlíčky, nudlemi a masem jsem snad ještě neměla. Velké porce za dobré ceny.",
  },
  {
    id: "f-jedlicka",
    author: "F Jedlicka",
    rating: 4,
    date: "před 6 měsíci",
    meta: "Oběd · 200–300 Kč",
    isLocalGuide: true,
    text: "Poprvé zde. Milé prostředí, dostatečný výběr. Játra super, candát ok, smažený sýr velmi špatný. Avšak obsluha TOP — pokud obsluha dokáže hosta uklidnit natolik, že má člověk chuť se vrátit, je to známka kvality.",
  },
  {
    id: "michal-pick",
    author: "Michal Pick",
    rating: 3,
    date: "před rokem",
    meta: "Oběd · 200–300 Kč",
    isLocalGuide: true,
    text: "Obrovský a moc pěkně opravený statek s prostornou restaurací, která o víkendech praská ve švech. Je lepší si udělat rezervaci. Jídlo je zde dobře připravené a velice chutné, ale servis může být občas nestálý.",
  },
  {
    id: "hanka-b",
    author: "Hanka B",
    rating: 5,
    date: "před 4 lety",
    isLocalGuide: true,
    text: "Hezká restaurace, do které určitě zavítá většina návštěvníků přírodní rezervace Soos, protože leží při cestě a skoro hned vedle. Sedět se dá venku i vevnitř, pěkné prostředí. Obsluha rychlá, jídlo brzy přinesené a dobré.",
  },
  {
    id: "petr-sebesta",
    author: "Petr Šebesta",
    rating: 5,
    date: "před 7 lety",
    isLocalGuide: true,
    text: "Cena odpovídá turistické oblasti, ale jídlo vynikající, obsluha vstřícná a rychlá, velice mě potěšilo prostředí. Klasický selský dvůr, děti mají možnost si hrát, je to klidné místo.",
  },
  {
    id: "jaromir-ceska",
    author: "Jaromir Ceska",
    rating: 5,
    date: "před 4 lety",
    isLocalGuide: true,
    text: "Opravdu všechno na jedničku. Krásné prostředí, milá obsluha, výborné jídlo a slušné ceny. Určitě stojí za návštěvu. Jistě se ještě stavíme třeba na zvěřinu.",
  },
];
