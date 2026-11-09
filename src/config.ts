export const COMPANY_NAME = 'BellCorporateLabs'
export const PRODUCT_NAME = 'QuoteEasy'

export const MODULES = [
  { id: 'quotes', label: 'Quotes' },
  { id: 'customers', label: 'Customers' },
  { id: 'exports', label: 'Exports' },
  { id: 'templates', label: 'Templates' },
] as const

export type ModuleId = (typeof MODULES)[number]['id']

export const STORE_URL =
  import.meta.env.VITE_GUMROAD_STORE_URL ||
  'https://dallasbelle.gumroad.com/l/quoteeasy?wanted=true'

export const GUMROAD_PRODUCT_ID =
  import.meta.env.VITE_GUMROAD_PRODUCT_ID || 'gSMo0BaLHXxch5d2YJrBFg=='

export const GUMROAD_MAX_USES = 5

export const STORE_PRICE = import.meta.env.VITE_STORE_PRICE || '$14.99'

export const STORE_PRODUCT_NAME =
  import.meta.env.VITE_STORE_PRODUCT_NAME || 'QuoteEasy Lifetime'

export const LEGAL_BASE_URL =
  import.meta.env.VITE_LEGAL_BASE_URL || 'https://softwareforge.vercel.app'

export const PRIVACY_POLICY_URL = `${LEGAL_BASE_URL}/privacy`
export const SECURITY_POLICY_URL = `${LEGAL_BASE_URL}/security`

export const CURRENCIES = ['GBP', 'USD', 'EUR'] as const
export type CurrencyCode = (typeof CURRENCIES)[number]

export function openStoreUrl(): void {
  window.open(STORE_URL, '_blank', 'noopener,noreferrer')
}
