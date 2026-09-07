# Gumroad product — QuoteEasy

Live on the **dallasbelle** Gumroad account.

| Field | Value |
|-------|--------|
| Name | QuoteEasy — Lifetime License |
| Price | **$14.99 USD**, one-time |
| Permalink | https://dallasbelle.gumroad.com/l/quoteeasy |
| Product ID | `gSMo0BaLHXxch5d2YJrBFg==` |

Checkout URL in the app:

```
https://dallasbelle.gumroad.com/l/quoteeasy?wanted=true
```

Buyers receive:

- `QuoteEasy-1.0.0-web.zip` — production web build
- `GETTING-STARTED.txt` — live app URL and license steps

In Gumroad → product → Content, insert a **License key** block so buyers get a key on the receipt. Then they paste it in QuoteEasy **Settings → License**.

## App behaviour

- Unlicensed: 5 quotes, DEMO watermark on PDFs
- Licensed: unlimited quotes, clean PDFs
- Activation calls `https://api.gumroad.com/v2/licenses/verify`
