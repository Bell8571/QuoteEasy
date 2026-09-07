import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppSettings, LineItem, Quote } from '../types'
import { FREE_QUOTE_LIMIT } from '../types'
import { addDaysISO, generateQuoteNumber, newId, todayISO } from '../lib/format'
import { useSettingsStore } from './useSettingsStore'

function emptyItem(): LineItem {
  return { id: newId(), description: '', qty: 1, rate: 0 }
}

function buildQuote(settings: AppSettings, partial?: Partial<Quote>): Quote {
  const now = new Date().toISOString()
  return {
    id: newId(),
    number: generateQuoteNumber(settings.quoteNumberPrefix, settings.nextQuoteNumber),
    status: 'draft',
    createdAt: now,
    updatedAt: now,
    validUntil: addDaysISO(todayISO(), settings.defaultValidDays || 14),
    clientName: '',
    clientEmail: '',
    items: [emptyItem()],
    taxPercent: settings.defaultTaxPercent || 0,
    notes: settings.defaultNotes || '',
    currency: settings.currency || 'GBP',
    ...partial,
  }
}

interface QuoteState {
  quotes: Quote[]
  seeded: boolean
  createQuote: (settings: AppSettings) => Quote | null
  updateQuote: (id: string, partial: Partial<Quote>) => void
  updateItem: (quoteId: string, itemId: string, partial: Partial<LineItem>) => void
  addItem: (quoteId: string) => void
  removeItem: (quoteId: string, itemId: string) => void
  deleteQuote: (id: string) => void
  replaceAll: (quotes: Quote[]) => void
  seedSample: (settings: AppSettings) => void
}

export const useQuoteStore = create<QuoteState>()(
  persist(
    (set, get) => ({
      quotes: [],
      seeded: false,

      createQuote: (settings) => {
        if (!useSettingsStore.getState().isLicensed && get().quotes.length >= FREE_QUOTE_LIMIT) {
          return null
        }
        const quote = buildQuote(settings)
        set((state) => ({ quotes: [quote, ...state.quotes] }))
        return quote
      },

      updateQuote: (id, partial) => {
        set((state) => ({
          quotes: state.quotes.map((q) =>
            q.id === id ? { ...q, ...partial, updatedAt: new Date().toISOString() } : q
          ),
        }))
      },

      updateItem: (quoteId, itemId, partial) => {
        set((state) => ({
          quotes: state.quotes.map((q) => {
            if (q.id !== quoteId) return q
            return {
              ...q,
              updatedAt: new Date().toISOString(),
              items: q.items.map((item) => (item.id === itemId ? { ...item, ...partial } : item)),
            }
          }),
        }))
      },

      addItem: (quoteId) => {
        set((state) => ({
          quotes: state.quotes.map((q) =>
            q.id === quoteId
              ? { ...q, items: [...q.items, emptyItem()], updatedAt: new Date().toISOString() }
              : q
          ),
        }))
      },

      removeItem: (quoteId, itemId) => {
        set((state) => ({
          quotes: state.quotes.map((q) => {
            if (q.id !== quoteId) return q
            const items = q.items.filter((item) => item.id !== itemId)
            return {
              ...q,
              items: items.length ? items : [emptyItem()],
              updatedAt: new Date().toISOString(),
            }
          }),
        }))
      },

      deleteQuote: (id) => {
        set((state) => ({ quotes: state.quotes.filter((q) => q.id !== id) }))
      },

      replaceAll: (quotes) => set({ quotes, seeded: true }),

      seedSample: (settings) => {
        if (get().quotes.length > 0) return
        const sample = buildQuote(settings, {
          clientName: 'River & Oak Studio',
          clientEmail: 'hello@example.com',
          items: [
            { id: newId(), description: 'Brand photography (half day)', qty: 1, rate: 450 },
            { id: newId(), description: 'Edited photo set (30 images)', qty: 1, rate: 180 },
          ],
          taxPercent: 20,
          notes: settings.defaultNotes,
        })
        set({ quotes: [sample], seeded: true })
      },
    }),
    { name: 'quoteeasy-quotes' }
  )
)
