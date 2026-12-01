# QuoteEasy

Professional quotes in 60 seconds. Local-first PWA. No accounts.

Live: **https://quoteeasy-five.vercel.app** (custom domain: https://quoteeasy.softwareforge.uk)  
GitHub: [Bell8571/QuoteEasy](https://github.com/Bell8571/QuoteEasy)

Built by **BellCorporateLabs** · Part of **SoftwareForge**. Companion to [InvoiceEasy](https://invoiceeasy.softwareforge.uk).

## Run

```powershell
cd "C:\Users\BellC\Grok Build Projects\QuoteEasy"
npm install
npm run icons
npm run dev
```

Open http://localhost:5181

## Build / deploy

```powershell
npm run build
```

Output is `dist/`. Vercel is preconfigured (`vercel.json`).

## Gumroad

Buy button opens `https://dallasbelle.gumroad.com/l/quoteeasy?wanted=true`.  
Paste the receipt key in **Templates → License**. See [GUMROAD.md](GUMROAD.md).

```
VITE_GUMROAD_STORE_URL=https://dallasbelle.gumroad.com/l/quoteeasy?wanted=true
VITE_GUMROAD_PRODUCT_ID=           # from Gumroad Content tab
```

## Modules

Same shell as BusinessForge. Quotes stay in this product.

- **Quotes** — draft, send, and download a quote
- **Customers** — people saved from quotes, plus anyone you add
- **Exports** — download or restore a JSON backup
- **Templates** — business profile, quote defaults, and the license key

## Data

Quotes, customers, and settings stay in this browser (`localStorage`). Use **Exports** to download or restore JSON. Clearing site data deletes them.

## Layout

```
src/
  App.tsx
  components/     Quotes, Customers, Exports, Templates
  stores/         settings, quotes, customers
  lib/            calculations, pdf, backup, share message, format
  types/
```

## License

This software is proprietary. See [LICENSE](LICENSE) for the End-User License Agreement.
