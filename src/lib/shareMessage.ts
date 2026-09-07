import type { AppSettings, Quote } from '../types'
import { calculateQuoteTotals } from './calculations'
import { formatCurrency, formatDate } from './format'

export function buildShareMessage(quote: Quote, settings: AppSettings): string {
  const totals = calculateQuoteTotals(quote)
  const money = (n: number) => formatCurrency(n, quote.currency)
  const items = quote.items
    .filter((item) => item.description.trim() || item.qty || item.rate)
    .map((item) => `• ${item.description || 'Item'} — ${item.qty} × ${money(item.rate)}`)
    .join('\n')

  const lines = [
    `Quote ${quote.number} from ${settings.businessName || 'my business'}`,
    quote.clientName ? `For: ${quote.clientName}` : null,
    `Total: ${money(totals.total)}`,
    `Valid until: ${formatDate(quote.validUntil)}`,
    items ? `\n${items}` : null,
    quote.notes ? `\n${quote.notes}` : null,
  ]

  return lines.filter(Boolean).join('\n')
}
