import type { LineItem, Quote } from '../types'

export interface QuoteTotals {
  subtotal: number
  taxAmount: number
  total: number
}

export function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100
}

export function lineAmount(item: Pick<LineItem, 'qty' | 'rate'>): number {
  return (Number(item.qty) || 0) * (Number(item.rate) || 0)
}

export function calculateQuoteTotals(
  quote: Pick<Quote, 'items' | 'taxPercent'>
): QuoteTotals {
  const subtotal = quote.items.reduce((sum, item) => sum + lineAmount(item), 0)
  const taxAmount = subtotal * ((Number(quote.taxPercent) || 0) / 100)
  const total = subtotal + taxAmount
  return {
    subtotal: roundCurrency(subtotal),
    taxAmount: roundCurrency(taxAmount),
    total: roundCurrency(total),
  }
}
