/** Návody k jednotlivým stránkám administrace: co stránka dělá a jak na běžné úkoly. */
export interface PageHelp {
  title: string;
  about: string;
  tasks: [want: string, how: string][];
  tip?: string;
}

const reservations: PageHelp = {
  title: "Rezervace",
  about:
    "Tady jsou žádosti od hostů z webu (pokoje, stoly, svatby a akce). Nic se nepotvrdí samo: host dostane potvrzení, až ho tady schválíte. Nahoře přepínáte mezi čekajícími, potvrzenými a ostatními.",
  tasks: [
    ["Potvrdit rezervaci", "U žádosti klikněte na Schválit. Připraví se e-mail hostovi, můžete ho upravit (i se podívat na Náhled e-mailu) a odeslat. Termín se sám zapíše do kalendáře."],
    ["Termín nejde, ale jiný ano", "Klikněte na Protinabídka, upravte datum nebo pokoj a pokračujte k e-mailu. Host nabídku přijme nebo odmítne jedním kliknutím v e-mailu."],
    ["Odmítnout žádost", "Klikněte na Odmítnout, zkontrolujte připravený e-mail a odešlete ho. Hostovi přijde zdvořilé odmítnutí."],
    ["Host rezervaci ruší", "U potvrzené rezervace klikněte na Zrušit rezervaci. Termín se uvolní v kalendáři a host dostane e-mail o zrušení."],
    ["Změnit počet osob nebo datum", "Klikněte na Upravit, změňte údaje a uložte. Hostovi můžete změnu rovnou napsat e-mailem."],
    ["Rezervace přišla po telefonu", "Nahoře klikněte na Zapsat rezervaci a vyplňte ji. Hned je potvrzená a v kalendáři."],
    ["Host už byl a odjel", "Klikněte na Dokončeno. Rezervace se přesune mezi vyřízené."],
    ["Napsat hostovi", "Klikněte na Napsat e-mail. Odpověď od hosta přijde na info@bauernhof.cz."],
  ],
  tip: "Počet čekajících žádostí vidíte v menu vlevo u každé položky. Hostům odpovídejte do 2 dnů, jinak často rezervují jinde.",
};

const helps: [prefix: string, help: PageHelp][] = [
  [
    "/admin/rezervace",
    reservations,
  ],
  [
    "/admin/kalendar",
    {
      title: "Kalendář",
      about:
        "Kalendář obsazenosti, který vidí i hosté na webu (bez jmen). Potvrzené rezervace se sem zapisují samy. Tady můžete ručně zabrat den nebo vypnout rezervace.",
      tasks: [
        ["Podívat se na jeden den", "Klikněte na den v kalendáři. Vpravo uvidíte, co ten den je a kolik pokojů je volných."],
        ["Den je zamluvený (svatba, akce) mimo web", "Klikněte na den a zaškrtněte „Už je tu zarezervovaná svatba“ nebo „akce“. Hosté uvidí obsazeno a nepůjde poptat."],
        ["Ten den nechci rezervace", "Zaškrtněte „Nelze rezervovat“ u stolů, pokojů nebo svateb a akcí. Restaurace zůstává otevřená, jen nejde rezervovat."],
        ["Nastavit víc dnů najednou", "Zapněte „Vybrat více dnů najednou“, klikejte na dny (i v dalších měsících) a pak zaškrtněte, co pro ně platí."],
        ["Přidat veřejnou akci (zabijačka, koncert)", "Klikněte na den, dole vyberte Veřejná akce, napište název a popis a klikněte na Přidat. Hosté ji uvidí v kalendáři."],
        ["Zrušit zaškrtnutí", "Klikněte na den a zaškrtnutí zrušte. Akce vzniklé z rezervace se ruší v části Svatby a akce."],
      ],
      tip: "Celé zavření (dovolená, svátky) se nastavuje v Provozní době, ne tady.",
    },
  ],
  [
    "/admin/zpravy",
    {
      title: "Zprávy",
      about:
        "Zprávy z kontaktního formuláře a e-maily, které přišly na info@bauernhof.cz. Ke každé se dá napsat odpověď přímo tady, odejde z adresy webu.",
      tasks: [
        ["Odpovědět na zprávu", "U zprávy klikněte na Napsat odpověď (nebo upravte připravený návrh), zkontrolujte text a odešlete. Zpráva se označí jako vyřízená."],
        ["Zpráva nepotřebuje odpověď", "Klikněte na Vyřízeno bez odpovědi."],
        ["Nevidím nový e-mail", "Nahoře klikněte na Načíst poštu. Jinak se pošta načítá sama jednou denně."],
        ["Zpráva spadla do spamu omylem", "Otevřete záložku se spamem a klikněte na Není to spam."],
        ["Smazat zprávu", "Klikněte na Smazat a potvrďte. Smazání nejde vrátit."],
      ],
    },
  ],
  [
    "/admin/dotazy",
    {
      title: "Veřejné dotazy",
      about:
        "Otázky, které lidé položili na stránce Dotazy. Na webu se objeví až s vaší odpovědí. Pomáhají dalším hostům a Googlu.",
      tasks: [
        ["Odpovědět a zveřejnit dotaz", "U čekajícího dotazu napište nebo upravte odpověď a zveřejněte ji. Ukáže se na stránce Dotazy."],
        ["Dotaz nechci zveřejnit", "Klikněte na Nezveřejnit a smazat."],
        ["Přidat vlastní otázku a odpověď", "Nahoře klikněte na Přidat dotaz, napište otázku i odpověď a uložte."],
        ["Opravit zveřejněnou odpověď", "U dotazu klikněte na Upravit, změňte text a uložte."],
      ],
    },
  ],
  [
    "/admin/odeslat-email",
    {
      title: "Odeslat e-mail",
      about: "Pošlete hostovi e-mail v hezkém vzhledu webu. Můžete použít hotovou šablonu, nebo napsat vlastní.",
      tasks: [
        ["Poslat e-mail podle šablony", "Napište adresu, vyberte šablonu a jazyk. Text se předvyplní, doplňte místa s „…“ a klikněte na Odeslat e-mail."],
        ["Napsat úplně vlastní e-mail", "Vyberte šablonu Univerzální a napište předmět i text sám."],
        ["Vidět, jak e-mail bude vypadat", "Klikněte na Náhled e-mailu. Nahoře přepnete pohled počítač / mobil."],
        ["Co jsem už poslal", "Vpravo je seznam posledních odeslaných e-mailů."],
      ],
      tip: "Řádky ve tvaru „Datum: 12. 6. 2027“ se v e-mailu ukážou v přehledném rámečku.",
    },
  ],
  [
    "/admin/provozni-doba",
    {
      title: "Provozní doba",
      about:
        "Otevírací doba restaurace a zavřené dny pro restauraci, penzion i svatby a akce. Změna je na webu hned: na úvodu, v patičce, v kontaktu i u rezervací.",
      tasks: [
        ["Dnes máme zavřeno", "Klikněte nahoře na Dnes zavřít. Zítra zase platí běžná doba."],
        ["Dnes otevíráme jindy", "Klikněte na Dnes jiný čas, nastavte časy a uložte."],
        ["Změnit běžnou otevírací dobu", "V části Běžný týden upravte časy nebo přepněte den na Zavřeno a klikněte na Uložit na web."],
        ["Dovolená nebo svátky", "Dole v části Zavřeno, svátky a jiné výjimky vyberte od–do, zaškrtněte, čeho se to týká (restaurace, penzion, svatby a akce), napište důvod a klikněte na Přidat výjimku."],
        ["Zrušit výjimku", "U výjimky klikněte na Zrušit."],
      ],
      tip: "Zavřené dny se ukážou v kalendáři a v ty dny nejde rezervovat.",
    },
  ],
  [
    "/admin/aktuality",
    {
      title: "Aktuality",
      about: "Novinky pro hosty. Tři nejnovější jsou na úvodní stránce, všechny na stránce Aktuality.",
      tasks: [
        ["Napsat novinku", "Klikněte na Napsat aktualitu, vyplňte nadpis a text a uložte. Překlad do němčiny a angličtiny se dá doplnit ve stejném okně."],
        ["Důležitá zpráva pro všechny (např. Vánoce)", "Zapněte „Nadpis ukázat i v zelené liště nad celým webem“. Až to nebude potřeba, vypněte to."],
        ["Schovat novinku, ale nemazat", "Klikněte na Upravit a vypněte Zveřejnit na webu."],
        ["Smazat novinku", "Klikněte na Smazat a potvrďte."],
      ],
      tip: "Novinku pak můžete poslat odběratelům v části Newsletter.",
    },
  ],
  [
    "/admin/newsletter",
    {
      title: "Newsletter",
      about:
        "Rozesílání novinek lidem, kteří se přihlásili v patičce webu a odběr potvrdili. Posílá se nejvýš 20 e-mailů za hodinu, aby schránky nebraly poštu jako spam.",
      tasks: [
        ["Rozeslat novinku", "Novinku nejdřív napište v Aktualitách. Tady ji vyberte, klikněte na Náhled e-mailu a pak na Rozeslat odběratelům."],
        ["Jak daleko je rozesílání", "V části Rozesílání vidíte, kolik už odešlo a kolik zbývá. Zbytek se posílá sám každou hodinu."],
        ["Zastavit rozesílání", "Klikněte na Zastavit rozesílání."],
        ["Někdo chce smazat svou adresu", "V seznamu Odběratelé ji najděte (hledání nahoře) a klikněte na Smazat."],
        ["Opravit překlep v adrese", "U odběratele klikněte na Upravit e-mail, opravte ho a uložte."],
        ["Stáhnout seznam", "Klikněte na Stáhnout seznam (Excel). Stáhne se to, co máte vyfiltrované."],
      ],
      tip: "Nového odběratele nejde přidat ručně: kvůli souhlasu se musí přihlásit sám na webu.",
    },
  ],
  [
    "/admin/cenik",
    {
      title: "Ceníky",
      about: "Ceny ubytování a jídelní lístek, jak je vidí hosté na webu. Nahoře přepínáte mezi Ubytováním a Jídelním lístkem.",
      tasks: [
        ["Změnit cenu ubytování", "V záložce Ubytování přepište částku a dole klikněte na Uložit. Na webu se změní hned."],
        ["Upravit pokoj", "V části Pokoje změňte název, počet lůžek nebo počet pokojů a uložte."],
        ["Změnit jídlo nebo jeho cenu", "V záložce Jídelní lístek přepište název nebo cenu a uložte."],
        ["Přidat nebo schovat jídlo", "Nové jídlo přidáte tlačítkem Přidat jídlo ve správné části. Když jídlo dojde, přepněte ho na „Teď není v nabídce“. Pak uložte."],
      ],
      tip: "Dokud neuložíte, nic se na webu nemění. Tlačítko Zahodit vrátí původní stav.",
    },
  ],
  [
    "/admin/oprava-stranek",
    {
      title: "Oprava stránek",
      about: "Úprava textů a fotek přímo na webu: vidíte stránku tak, jak ji vidí hosté, a měníte, na co kliknete.",
      tasks: [
        ["Opravit text na webu", "Vyberte stránku, otevře se web. Klikněte na text s čárkovaným rámečkem, přepište ho a vpravo nahoře klikněte na Uložit."],
        ["Vyměnit fotku", "Klikněte na fotku a vyberte jinou ze seznamu. Pak vpravo nahoře uložte."],
        ["Přidat úplně novou fotku", "Novou fotku musí nahrát správce webu na GitHub do složky public/Fotky/Nove. Po nasazení ji tu najdete nahoře v seznamu."],
        ["Rozmyslel jsem si to", "Klikněte vpravo nahoře na Zahodit, nic se neuloží."],
      ],
    },
  ],
  [
    "/admin/texty",
    {
      title: "Texty webu",
      about: "Všechny texty webu na jednom místě, rozdělené podle stránek, ve všech jazycích.",
      tasks: [
        ["Najít text", "Vyberte stránku nahoře, nebo napište do hledání slovo, které na webu vidíte."],
        ["Změnit text", "Přepište ho a dole klikněte na Uložit."],
        ["Upravit texty e-mailů hostům", "Vyberte skupinu E-maily hostům. Tlačítkem Poslat si ukázku všech e-mailů si je pošlete do schránky."],
      ],
      tip: "Když chcete vidět změnu rovnou na stránce, použijte Oprava stránek.",
    },
  ],
  [
    "/admin/spravci",
    {
      title: "Správci",
      about: "Kdo se smí přihlásit do administrace a co smí měnit. Vidí to jen hlavní administrátor.",
      tasks: [
        ["Přidat pomocníka", "Klikněte na Přidat správce, napište jeho e-mail a zaškrtněte, co smí (třeba jen rezervace a kalendář)."],
        ["Změnit, co smí", "U správce klikněte na Upravit a změňte zaškrtnutí."],
        ["Odebrat přístup", "U správce klikněte na Odebrat. Do administrace se už nedostane."],
      ],
      tip: "Každý má mít vlastní účet a silné heslo. Heslo nikomu nepůjčujte.",
    },
  ],
  [
    "/admin",
    {
      title: "Přehled",
      about: "Úvodní stránka administrace: co dnes čeká na vyřízení a jak se webu daří.",
      tasks: [
        ["Co mám vyřídit", "V části Čeká na vás klikněte na dlaždici s číslem. Dostanete se rovnou k žádostem nebo zprávám."],
        ["Dnes zavřít nebo změnit otevírací dobu", "Klikněte na zelený (nebo červený) pruh s dnešní provozní dobou."],
        ["Jak si vedeme", "Dole jsou návštěvy webu, odkud lidé chodí a kolik přišlo žádostí. Rámečky Co jde dobře / Na co se podívat radí, co zlepšit."],
        ["Vrátit se na web", "Vlevo dole klikněte na Zpět na web."],
      ],
      tip: "Po 8 hodinách bez práce se administrace sama odhlásí kvůli bezpečnosti.",
    },
  ],
];

export const helpFor = (pathname: string) => helps.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`))?.[1];
