import { Plus, Trash2 } from 'lucide-react'
import { useCustomerStore } from '../stores/useCustomerStore'
import { useQuoteStore } from '../stores/useQuoteStore'
import { calculateQuoteTotals, lineAmount } from '../lib/calculations'
import { EDITABLE_STATUSES, formatCurrency, STATUS_LABEL } from '../lib/format'
import { CURRENCIES } from '../config'
import type { Quote, QuoteStatus } from '../types'

interface QuoteEditorProps {
  quote: Quote
  onPreview: () => void
  onBack: () => void
}

export default function QuoteEditor({ quote, onPreview, onBack }: QuoteEditorProps) {
  const { updateQuote, updateItem, addItem, removeItem } = useQuoteStore()
  const customers = useCustomerStore((s) => s.customers)
  const addCustomer = useCustomerStore((s) => s.addCustomer)
  const totals = calculateQuoteTotals(quote)

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <button onClick={onBack} className="text-sm text-slate-400 hover:text-white mb-1">
            ← Quotes
          </button>
          <h2 className="text-2xl font-semibold tracking-tight">{quote.number}</h2>
          <p className="text-sm text-slate-400">Saves automatically on this device.</p>
        </div>
        <button onClick={onPreview} className="btn btn-primary shrink-0">
          Preview
        </button>
      </div>

      <div className="card p-4 sm:p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="label">Customer</label>
            <select
              className="field"
              value={quote.customerId ?? ''}
              onChange={(e) => {
                const customer = customers.find((item) => item.id === e.target.value)
                updateQuote(quote.id, {
                  customerId: customer?.id ?? null,
                  clientName: customer?.name ?? quote.clientName,
                  clientEmail: customer?.email ?? quote.clientEmail,
                })
              }}
            >
              <option value="">No saved customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Client name</label>
            <input
              value={quote.clientName}
              onChange={(e) => updateQuote(quote.id, { clientName: e.target.value, customerId: null })}
              className="field"
              placeholder="Studio, shop, or person"
            />
          </div>
          <div>
            <label className="label">Client email</label>
            <input
              type="email"
              value={quote.clientEmail}
              onChange={(e) => updateQuote(quote.id, { clientEmail: e.target.value })}
              className="field"
              placeholder="optional"
            />
          </div>
          {!quote.customerId && quote.clientName.trim() && (
            <div className="sm:col-span-2">
              <button
                type="button"
                className="text-sm text-indigo-400 hover:text-indigo-300"
                onClick={() => {
                  const customer = addCustomer({
                    name: quote.clientName.trim(),
                    email: quote.clientEmail,
                    phone: '',
                    address: '',
                    notes: '',
                  })
                  updateQuote(quote.id, { customerId: customer.id })
                }}
              >
                Save this name to Customers
              </button>
            </div>
          )}
          <div>
            <label className="label">Valid until</label>
            <input
              type="date"
              value={quote.validUntil}
              onChange={(e) => updateQuote(quote.id, { validUntil: e.target.value })}
              className="field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Status</label>
              <select
                value={quote.status}
                onChange={(e) => updateQuote(quote.id, { status: e.target.value as QuoteStatus })}
                className="field"
              >
                {EDITABLE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Currency</label>
              <select
                value={quote.currency}
                onChange={(e) => updateQuote(quote.id, { currency: e.target.value })}
                className="field"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium">Line items</div>
            <button onClick={() => addItem(quote.id)} className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              <Plus className="w-4 h-4" /> Add item
            </button>
          </div>
          <div className="space-y-2">
            <div className="hidden sm:grid grid-cols-[1fr_72px_96px_96px_40px] gap-2 text-[11px] text-slate-500 px-1">
              <span>Description</span>
              <span className="text-right">Qty</span>
              <span className="text-right">Rate</span>
              <span className="text-right">Amount</span>
              <span />
            </div>
            {quote.items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 sm:grid-cols-[1fr_72px_96px_96px_40px] gap-2 items-center"
              >
                <input
                  value={item.description}
                  onChange={(e) => updateItem(quote.id, item.id, { description: e.target.value })}
                  className="field"
                  placeholder="What you will do"
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.qty}
                  onChange={(e) => updateItem(quote.id, item.id, { qty: Number(e.target.value) })}
                  className="field text-right"
                  aria-label="Quantity"
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.rate}
                  onChange={(e) => updateItem(quote.id, item.id, { rate: Number(e.target.value) })}
                  className="field text-right"
                  aria-label="Rate"
                />
                <div className="text-sm text-right tabular-nums text-slate-300 px-1">
                  {formatCurrency(lineAmount(item), quote.currency)}
                </div>
                <button
                  onClick={() => removeItem(quote.id, item.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 justify-self-end"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Tax %</label>
            <input
              type="number"
              min={0}
              step="0.1"
              value={quote.taxPercent}
              onChange={(e) => updateQuote(quote.id, { taxPercent: Number(e.target.value) })}
              className="field"
            />
          </div>
          <div className="sm:pt-6 text-sm space-y-1 text-right">
            <div className="flex justify-between sm:justify-end gap-8 text-slate-400">
              <span>Subtotal</span>
              <span className="tabular-nums text-slate-200">
                {formatCurrency(totals.subtotal, quote.currency)}
              </span>
            </div>
            <div className="flex justify-between sm:justify-end gap-8 text-slate-400">
              <span>Tax</span>
              <span className="tabular-nums text-slate-200">
                {formatCurrency(totals.taxAmount, quote.currency)}
              </span>
            </div>
            <div className="flex justify-between sm:justify-end gap-8 font-semibold text-base">
              <span>Total</span>
              <span className="tabular-nums">
                {formatCurrency(totals.total, quote.currency)}
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className="label">Notes</label>
          <textarea
            value={quote.notes}
            onChange={(e) => updateQuote(quote.id, { notes: e.target.value })}
            className="field min-h-[96px]"
            placeholder="Validity, what’s included, next steps"
          />
        </div>
      </div>
    </div>
  )
}
