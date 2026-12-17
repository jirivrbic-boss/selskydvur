# Nastavení: databáze, pošta a umělá inteligence

Bez těchto kroků web funguje jako prezentace, ale neodejde z něj rezervace ani e-mail.
Hodnoty vložte na dvě místa: do souboru `.env.local` v této složce (zkoušení na počítači)
a do Vercelu (Settings → Environment Variables, ostrý web). Nikomu je neposílejte
a nedávejte je do GitHubu.

## 1. Databáze: `FIREBASE_SERVICE_ACCOUNT`

1. Otevřete <https://console.firebase.google.com>, vyberte projekt webu.
2. Ozubené kolo → Project settings → Service accounts → **Generate new private key**.
3. Stáhne se soubor. Převeďte ho na jeden řádek (cestu upravte podle staženého souboru):

```bash
node -e 'console.log(JSON.stringify(JSON.parse(require("fs").readFileSync(process.argv[1]))))' ~/Downloads/klic.json
```

4. V `.env.local` ho vložte do jednoduchých uvozovek: `FIREBASE_SERVICE_ACCOUNT='{"type":…}'`.
   Ve Vercelu ho vložte bez uvozovek. Stažený soubor potom smažte.

## 2. Pošta: `MAIL_USER`, `MAIL_PASSWORD`

- `MAIL_USER` je `info@bauernhof.cz`, `MAIL_PASSWORD` je heslo této schránky z WEDOS.
- Z ní odcházejí e-maily hostům a z ní se čtou nové dotazy. Zprávy ve schránce zůstávají a zůstávají nepřečtené.
- `NOTIFY_EMAILS` jsou adresy, kam chodí upozornění.
- Při prvním spuštění se staré e-maily nenačítají, jen ty, které přijdou potom.

## 3. Chat pro hosty zdarma: `GEMINI_API_KEY`

Klíč zdarma založíte na <https://aistudio.google.com/apikey> (Get API key → Create API key), bez platební karty.
Bezplatná verze má denní limit dotazů. Když dojde, chat hostům napíše, ať zavolají na pevnou linku.
U bezplatné verze může Google zprávy z chatu použít ke zlepšování svých služeb; stojí to v ochraně osobních údajů.
Model jde změnit proměnnou `GEMINI_MODEL` (výchozí `gemini-3.5-flash-lite`).

## 3b. Návrhy odpovědí v administraci: `ANTHROPIC_API_KEY`

Klíč se zakládá na <https://platform.claude.com> a platí se podle použití. Nastavte si tam měsíční limit útraty.
Web má i vlastní strop: 500 zpráv v chatu, 200 návrhů odpovědí a 300 úprav v administraci za den.
Text dotazů se kvůli tomu posílá společnosti Anthropic, zmiňte to v zásadách ochrany osobních údajů.

## 4. Ostatní

- `CRON_SECRET`: libovolný dlouhý náhodný text.
- `SITE_URL`: adresa ostrého webu, použije se v odkazech v e-mailech.

## 5. Zveřejnění

Pořadí je důležité:

1. Uložte hodnoty ve Vercelu.
2. Nasaďte novou verzi webu.
3. Hned potom zveřejněte nová pravidla databáze. Do té doby nejde v administraci ukládat a starý web by s novými pravidly nepřijímal rezervace.

```bash
npx firebase-tools deploy --only firestore:rules
```

Pravidla jdou zveřejnit i ručně: Firebase → Firestore → Rules, vložit obsah souboru `firestore.rules` a Publish.

## 6. Kontrola

1. Přihlaste se do administrace. Karta „Co zbývá zapojit“ na přehledu zmizí, když je všechno v pořádku.
2. Vyplňte **Provozní dobu**. Dokud není vyplněná, web ji neukazuje.
3. Pošlete si zkušební rezervaci na vlastní e-mail, schvalte ji a pak smažte.

## Jak často se čte pošta

Po dvou minutách, když máte otevřenou administraci. Jinak nejvýš po 10 minutách, když někdo otevře kalendář
nebo rezervaci na webu, a vždy jednou denně ráno. Častější pravidelné načítání umí Vercel až v placeném tarifu
(`vercel.json`, řádek `schedule`).

## Zabezpečení: co je na vás

Web hlídá přihlášení, oprávnění, počty odeslaných formulářů i to, co se smí na stránce načíst. Zbytek jde nastavit jen v účtech:

1. Zapněte dvoufázové ověření u účtů Google (Firebase), GitHub, Vercel a WEDOS. Kdo se dostane do nich, dostane se i do webu.
2. Firebase → Authentication → Settings → User actions: vypněte **Enable create (sign-up)**. Správce zakládá web sám, cizí registrace nejsou potřeba.
3. Firebase → Authentication → Users: smažte účty, které už nikdo nepoužívá.
4. Klíč `FIREBASE_SERVICE_ACCOUNT` otevírá celou databázi. Když ho uvidí někdo cizí, ve Firebase ho zrušte a vytvořte nový.
5. Jednou za měsíc spusťte `npm audit fix` a web znovu nasaďte, opraví to nově nalezené chyby v knihovnách.

Na stránce **Ochrana osobních údajů** doplňte jméno provozovatele a IČO (administrace → Texty webu) a dobu uchování údajů si nechte zkontrolovat.
