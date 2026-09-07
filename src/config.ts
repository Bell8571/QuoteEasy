export const COMPANY_NAME = 'BellCorporateLabs'

export const LEGAL_BASE_URL =
  import.meta.env.VITE_LEGAL_BASE_URL || 'https://softwareforge.vercel.app'

export const PRIVACY_POLICY_URL = `${LEGAL_BASE_URL}/privacy`
export const SECURITY_POLICY_URL = `${LEGAL_BASE_URL}/security`

export const CURRENCIES = ['GBP', 'USD', 'EUR'] as const
export type CurrencyCode = (typeof CURRENCIES)[number]
