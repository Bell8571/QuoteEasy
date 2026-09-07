import type { DisplayStatus, Quote, QuoteStatus } from '../types'

export function todayISO(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDaysISO(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + days)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatDate(iso: string): string {
  try {
    return new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return iso
  }
}

export function formatCurrency(amount: number, currency = 'GBP'): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${currency} ${amount.toFixed(2)}`
  }
}

export function generateQuoteNumber(prefix: string, nextNumber: number): string {
  return `${prefix}${String(nextNumber).padStart(4, '0')}`
}

export function newId(): string {
  return crypto.randomUUID()
}

export function effectiveStatus(quote: Quote): DisplayStatus {
  if (quote.status === 'draft' || quote.status === 'sent') {
    if (quote.validUntil && quote.validUntil < todayISO()) return 'expired'
  }
  return quote.status
}

export const STATUS_LABEL: Record<DisplayStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  accepted: 'Accepted',
  declined: 'Declined',
  expired: 'Expired',
}

export const STATUS_CLASS: Record<DisplayStatus, string> = {
  draft: 'bg-slate-700 text-slate-200',
  sent: 'bg-sky-500/15 text-sky-300 border border-sky-500/20',
  accepted: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20',
  declined: 'bg-rose-500/15 text-rose-300 border border-rose-500/20',
  expired: 'bg-amber-500/15 text-amber-300 border border-amber-500/20',
}

export const EDITABLE_STATUSES: QuoteStatus[] = ['draft', 'sent', 'accepted', 'declined']
