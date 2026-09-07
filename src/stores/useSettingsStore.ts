import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppSettings, LicenseSource } from '../types'

export const defaultSettings: AppSettings = {
  businessName: 'Your Business',
  email: '',
  phone: '',
  address: '',
  website: '',
  logoDataUrl: null,
  currency: 'GBP',
  accentColor: '#6366f1',
  defaultValidDays: 14,
  defaultTaxPercent: 0,
  defaultNotes: 'This quote is valid until the date shown. Prices may change after expiry.',
  quoteNumberPrefix: 'Q-',
  nextQuoteNumber: 1,
  isLicensed: false,
  licenseKey: null,
  licensedAt: null,
  licenseInstanceId: null,
  licenseSource: null,
}

interface SettingsActions {
  patch: (partial: Partial<AppSettings>) => void
  replace: (settings: AppSettings) => void
  incrementQuoteNumber: () => void
  setLicense: (
    licensed: boolean,
    key?: string | null,
    extras?: { instanceId?: string | null; source?: LicenseSource | null }
  ) => void
}

type SettingsState = AppSettings & SettingsActions

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,
      patch: (partial) => set((state) => ({ ...state, ...partial })),
      replace: (settings) => set({ ...settings }),
      incrementQuoteNumber: () =>
        set((state) => ({ nextQuoteNumber: state.nextQuoteNumber + 1 })),
      setLicense: (licensed, key, extras) =>
        set({
          isLicensed: licensed,
          licenseKey: key ?? null,
          licensedAt: licensed ? new Date().toISOString() : null,
          licenseInstanceId: licensed ? (extras?.instanceId ?? null) : null,
          licenseSource: licensed ? (extras?.source ?? null) : null,
        }),
    }),
    { name: 'quoteeasy-settings' }
  )
)

export function settingsSnapshot(): AppSettings {
  const s = useSettingsStore.getState()
  return {
    businessName: s.businessName,
    email: s.email,
    phone: s.phone,
    address: s.address,
    website: s.website,
    logoDataUrl: s.logoDataUrl,
    currency: s.currency,
    accentColor: s.accentColor,
    defaultValidDays: s.defaultValidDays,
    defaultTaxPercent: s.defaultTaxPercent,
    defaultNotes: s.defaultNotes,
    quoteNumberPrefix: s.quoteNumberPrefix,
    nextQuoteNumber: s.nextQuoteNumber,
    isLicensed: s.isLicensed,
    licenseKey: s.licenseKey,
    licensedAt: s.licensedAt,
    licenseInstanceId: s.licenseInstanceId,
    licenseSource: s.licenseSource,
  }
}
