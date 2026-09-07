# Gumroad product — QuoteEasy

Create this product on the **dallasbelle** Gumroad account (same store as InvoiceEasy).

## Settings

| Field | Value |
|-------|--------|
| Name | QuoteEasy — Lifetime License |
| Price | **$14.99 USD**, one-time |
| Type | Digital product |
| Custom permalink | `quoteeasy` → `https://dallasbelle.gumroad.com/l/quoteeasy` |
| License keys | **On** (Content tab) |

Checkout URL used in the app:

```
https://dallasbelle.gumroad.com/l/quoteeasy?wanted=true
```

## After you create it

1. Copy the **product ID** from Content → “Use your product ID to verify licenses”
2. Set Vercel env `VITE_GUMROAD_PRODUCT_ID` (production + preview) and redeploy
3. Buyers get a key on the receipt → **Settings → License → Activate**

## App behaviour

- Unlicensed: 5 quotes, DEMO watermark on PDFs
- Licensed: unlimited quotes, clean PDFs
- Activation calls `https://api.gumroad.com/v2/licenses/verify`
