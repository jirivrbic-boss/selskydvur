# Selský dvůr — webová aplikace

Restaurace a penzion v Novém Drahově u Skalné.

## Spuštění lokálně

```bash
npm install
npm run dev
```

Otevřete [http://localhost:3000](http://localhost:3000) — middleware přesměruje na `/cs`.

## Technologie

- **Next.js 15** (App Router)
- **Tailwind CSS 4** — rustikální paleta (papír, dřevo, cihla)
- **Firebase** — Auth, Firestore, Analytics
- **next-intl** — CZ, EN, DE, UA
- **react-pageflip** — interaktivní jídelní lístek
- **Framer Motion** — připraveno pro animace

## Struktura

```
public/Fotky/          # Fotografie (Exterier, Restaurace, Pokoje, Akce, Grafika)
src/app/[locale]/      # Veřejné stránky s lokalizací
src/components/        # UI komponenty
src/lib/               # Firebase, data (menu, výlety, galerie)
messages/              # Překlady (cs, en, de, uk)
firestore.rules        # Bezpečnostní pravidla Firestore
```

## Firebase

Konfigurace je v `.env.local`. Pro nasazení pravidel:

```bash
npx firebase login
npx firebase deploy --only firestore:rules
```

## Další kroky

- [ ] Admin dashboard (Firebase Auth, role admin/employee)
- [ ] E-mail notifikace rezervací (Resend)
- [ ] CMS editace obsahu z adminu
- [ ] Správa směn zaměstnanců
