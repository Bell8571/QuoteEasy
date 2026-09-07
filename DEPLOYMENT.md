# QuoteEasy — Deployment

**App:** https://quoteeasy.softwareforge.uk  
**GitHub:** [Bell8571/QuoteEasy](https://github.com/Bell8571/QuoteEasy)  
**Vercel project:** `quoteeasy`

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

| Type | Name | Value | Proxy |
|------|------|-------|-------|
| CNAME | `quoteeasy` | *(Vercel CNAME target)* | DNS only (grey cloud) |

Do not proxy (orange cloud). Vercel needs to see the CNAME to issue HTTPS.

Verify:

```powershell
Resolve-DnsName quoteeasy.softwareforge.uk
Invoke-WebRequest -Uri "https://quoteeasy.softwareforge.uk/health.json" -UseBasicParsing
```

Expected health JSON: `{ "ok": true, "app": "quoteeasy" }`.
