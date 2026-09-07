export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'declined'
export type DisplayStatus = QuoteStatus | 'expired'

export interface LineItem {
  id: string
  description: string
  qty: number
  rate: number
}

export interface Quote {
  id: string
  number: string
  status: QuoteStatus
  createdAt: string
  updatedAt: string
  validUntil: string
  clientName: string
  clientEmail: string
  items: LineItem[]
  taxPercent: number
  notes: string
  currency: string
}

export interface AppSettings {
  businessName: string
  email: string
  phone: string
  address: string
  website: string
  logoDataUrl: string | null
  currency: string
  accentColor: string
  defaultValidDays: number
  defaultTaxPercent: number
  defaultNotes: string
  quoteNumberPrefix: string
  nextQuoteNumber: number
}

export interface BackupData {
  version: number
  exportedAt: string
  quotes: Quote[]
  settings: AppSettings
}
