export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'declined'
export type DisplayStatus = QuoteStatus | 'expired'

export interface LineItem {
  id: string
  description: string
  qty: number
  rate: number
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address: string
  notes: string
  createdAt: string
}

export interface Quote {
  id: string
  number: string
  status: QuoteStatus
  createdAt: string
  updatedAt: string
  validUntil: string
  customerId?: string | null
  clientName: string
  clientEmail: string
  items: LineItem[]
  taxPercent: number
  notes: string
  currency: string
}

export type LicenseSource = 'local' | 'gumroad'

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
  isLicensed: boolean
  licenseKey: string | null
  licensedAt: string | null
  licenseInstanceId: string | null
  licenseSource: LicenseSource | null
}

export const FREE_QUOTE_LIMIT = 5

export interface BackupData {
  version: number
  exportedAt: string
  quotes: Quote[]
  customers?: Customer[]
  settings: AppSettings
}
