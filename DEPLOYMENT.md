# QuoteEasy — Deployment

**App (custom domain):** https://quoteeasy.softwareforge.uk  
**App (live now):** https://quoteeasy-five.vercel.app  
**GitHub:** [Bell8571/QuoteEasy](https://github.com/Bell8571/QuoteEasy)  
**Vercel project:** `quoteeasy` (`prj_vnJjmRhztVhoIWVVzkKrieuoTEkv`)

Same domain family as InvoiceEasy. Apex `softwareforge.uk` stays off this project.

| Domain | Host | Notes |
|--------|------|-------|
| `quoteeasy.softwareforge.uk` | QuoteEasy on Vercel | CNAME in Cloudflare, DNS only |
| `*.vercel.app` | Vercel default URL | Fallback |

## GitHub

Repo: `https://github.com/Bell8571/QuoteEasy.git` on `main`.

## Vercel

Import `Bell8571/QuoteEasy`. [vercel.json](vercel.json) sets build + `dist` output.

## Cloudflare DNS

Vercel is attached and waiting on one DNS record (same pattern as `invoiceeasy`):

| Type | Name | Target | Proxy |
|------|------|--------|-------|
| CNAME | `quoteeasy` | `9ac9cc978515f0dd.vercel-dns-017.com` | **DNS only** (grey cloud) |

Do not orange-cloud proxy. Vercel must see the CNAME to finish HTTPS.

One-click (Cloudflare Domain Connect):  
https://vercel.com/api/v9/projects/prj_vnJjmRhztVhoIWVVzkKrieuoTEkv/domains/quoteeasy.softwareforge.uk/domain-connect/apply?teamId=team_vYlFHvMSVvmIlx3FJUfuSsag

Or Cloudflare dashboard → `softwareforge.uk` → DNS → Add record → paste the row above.

## Gumroad env (Vercel)

| Key | Value |
|-----|--------|
| `VITE_GUMROAD_STORE_URL` | `https://dallasbelle.gumroad.com/l/quoteeasy?wanted=true` |
| `VITE_GUMROAD_PRODUCT_ID` | *(from Gumroad Content tab after the product exists)* |
| `VITE_STORE_PRICE` | `$14.99` |
| `VITE_STORE_PRODUCT_NAME` | `QuoteEasy Lifetime` |

See [GUMROAD.md](GUMROAD.md). Env vars are baked in at build time — redeploy after changing them.

Verify:

```powershell
Resolve-DnsName quoteeasy.softwareforge.uk
Invoke-WebRequest -Uri "https://quoteeasy.softwareforge.uk/health.json" -UseBasicParsing
```

Expected health JSON: `{ "ok": true, "app": "quoteeasy" }`.
