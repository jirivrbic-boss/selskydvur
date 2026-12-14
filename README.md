# Selský dvůr — webová aplikace

Restaurace a penzion v Novém Drahově u Skalné.

## Spuštění lokálně

```bash
npm install
npm run dev
```

Otevřete [http://localhost:3000](http://localhost:3000) — middleware přesměruje na `/cs`.

Databáze, pošta a AI se zapojují podle [NASTAVENI.md](NASTAVENI.md).

## Technologie

- **Next.js 15** (App Router), **Tailwind CSS 4**
- **Firebase** – přihlášení správců a Firestore; server používá `firebase-admin`
- **next-intl** – čeština, angličtina, němčina, ukrajinština
- **nodemailer / imapflow** – odesílání a čtení pošty info@bauernhof.cz
- **Claude API** – návrhy odpovědí, překlady a chat

## Struktura

```
src/app/[locale]/        Veřejné stránky, administrace v admin/ (jen česky)
src/app/api/             Formuláře, chat, kalendář; admin/ jen pro správce
src/components/admin/    Panely administrace
src/lib/server/          Rezervace, pošta, AI agenti, veřejná data (jen server)
src/types/firestore.ts   Tvar dat v databázi a seznam oprávnění
messages/                Výchozí texty; úpravy z administrace jsou v databázi (texts/{jazyk})
firestore.rules          Pravidla databáze
```

## Jak teče rezervace

1. Host odešle žádost (`/api/reservations`), přijde mu potvrzení o přijetí a majiteli upozornění.
2. Správce ji schválí, upraví, odmítne nebo pošle protinabídku (`/api/admin/reservations`).
3. Potvrzená svatba, akce nebo pobyt se sama zapíše do veřejného kalendáře (`events`, `stays`), bez osobních údajů.
4. Protinabídku host přijme nebo odmítne na stránce `/nabidka` z odkazu v e-mailu.
