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

## Data

Quotes and settings stay in this browser (`localStorage`). Use **Settings → Backup** to download or restore JSON. Clearing site data deletes quotes.

## Layout

```
src/
  App.tsx
  components/     QuotesList, QuoteEditor, QuotePreview, SettingsPanel
  stores/         settings + quotes (Zustand persist)
  lib/            calculations, pdf, backup, share message, format
  types/
```
