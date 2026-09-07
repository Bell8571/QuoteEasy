import { useMemo, useState } from 'react'
import { FileText, Plus, Search, Trash2 } from 'lucide-react'
import { useQuoteStore } from '../stores/useQuoteStore'
import { calculateQuoteTotals } from '../lib/calculations'
import {
  EDITABLE_STATUSES,
  effectiveStatus,
  formatCurrency,
  formatDate,
  STATUS_CLASS,
  STATUS_LABEL,
} from '../lib/format'
import type { DisplayStatus, Quote, QuoteStatus } from '../types'

interface QuotesListProps {
  onNew: () => void
  onOpen: (quote: Quote) => void
}

export default function QuotesList({ onNew, onOpen }: QuotesListProps) {
  const { quotes, deleteQuote, updateQuote } = useQuoteStore()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | DisplayStatus>('all')

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return quotes
      .filter((quote) => {
        const status = effectiveStatus(quote)
        const matchesStatus = statusFilter === 'all' || status === statusFilter
        const matchesSearch =
          !q ||
          quote.number.toLowerCase().includes(q) ||
          quote.clientName.toLowerCase().includes(q)
        return matchesStatus && matchesSearch
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [quotes, search, statusFilter])

  const handleDelete = (quote: Quote) => {
    if (confirm(`Delete ${quote.number}? This cannot be undone.`)) {
      deleteQuote(quote.id)
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-start justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Quotes</h2>
          <p className="text-sm text-slate-400 mt-1">{rows.length} on this device</p>
        </div>
        <button onClick={onNew} className="btn btn-primary shrink-0 hidden md:inline-flex">
          <Plus className="w-4 h-4" /> New quote
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
          <input
            type="search"
            placeholder="Search by number or client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | DisplayStatus)}
          className="field sm:w-44"
        >
          <option value="all">All statuses</option>
          {(['draft', 'sent', 'accepted', 'declined', 'expired'] as DisplayStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>

      {rows.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-600/10 flex items-center justify-center mb-4">
            <FileText className="w-7 h-7 text-indigo-400" />
          </div>
          <h3 className="text-lg font-medium mb-1">No quotes yet</h3>
          <p className="text-sm text-slate-400 mb-5 max-w-sm mx-auto">
            Write a professional quote in a minute. Everything stays on this device.
          </p>
          <button onClick={onNew} className="btn btn-primary">
            <Plus className="w-4 h-4" /> Create your first quote
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((quote) => {
            const status = effectiveStatus(quote)
            const total = calculateQuoteTotals(quote).total
            return (
              <div
                key={quote.id}
                className="card p-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:border-slate-500 transition-colors"
              >
                <button
                  onClick={() => onOpen(quote)}
                  className="flex-1 text-left min-w-0"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium">{quote.number}</span>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full ${STATUS_CLASS[status]}`}
                    >
                      {STATUS_LABEL[status]}
                    </span>
                  </div>
                  <div className="text-sm text-slate-400 truncate mt-0.5">
                    {quote.clientName || 'No client name'}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Valid until {formatDate(quote.validUntil)}
                  </div>
                </button>
                <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                  <div className="font-medium tabular-nums mr-auto sm:mr-0">
                    {formatCurrency(total, quote.currency)}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={quote.status}
                      onChange={(e) =>
                        updateQuote(quote.id, { status: e.target.value as QuoteStatus })
                      }
                      className="bg-slate-900 border border-slate-700 rounded-lg text-xs px-2 py-1"
                      aria-label={`Status for ${quote.number}`}
                    >
                      {EDITABLE_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABEL[s]}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleDelete(quote)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10"
                      aria-label={`Delete ${quote.number}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
