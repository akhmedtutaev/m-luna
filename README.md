# M-Luna Sverige – webbplats

Statisk webbplats för www.m-lunasverige.se, byggd med [Astro](https://astro.build) och publicerad på Vercel.
Varje ändring som skickas (push) till `main` på GitHub publiceras automatiskt.

## Ändra innehåll

| Vad | Fil |
| --- | --- |
| Maskiner och maskinkategorier | `src/data/machines.ts` |
| Maskinbilder | `public/images/maskiner/<slug>.webp` |
| Fillers och exosomer | `src/data/products.json` (bilder i `public/images/produkter/`) |
| Integritetspolicy | `src/data/privacy.json` |
| Startsidan | `src/pages/index.astro` |
| Meny och sidfot | `src/components/Header.astro`, `src/components/Footer.astro` |

## Formulär

Offert- och kontaktformulären skickar till samma Cloudflare-funktion som den gamla Framer-sidan
(`mluna-quote-sandbox…workers.dev/api/mluna/quote` → HighLevel). Funktionen tar bara emot anrop från
`m-lunasverige.se` och `www.m-lunasverige.se`, så formulären fungerar inte på förhandsadresser (`*.vercel.app`, localhost).

## Köra lokalt

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # bygger till dist/
```

Gamla adresser från Framer-sidan (`/maskiner/vl9`, `/kategori/diod` …) skickas vidare till `/maskiner` via `vercel.json`.
