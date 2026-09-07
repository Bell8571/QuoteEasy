import { useState } from 'react'
import { Check, Copy, Download } from 'lucide-react'
import { useSettingsStore } from '../stores/useSettingsStore'
import { useQuoteStore } from '../stores/useQuoteStore'
import { calculateQuoteTotals, lineAmount } from '../lib/calculations'
import { effectiveStatus, formatCurrency, formatDate, STATUS_CLASS, STATUS_LABEL } from '../lib/format'
import { generateQuotePDF } from '../lib/pdf'
import { buildShareMessage } from '../lib/shareMessage'
import type { Quote } from '../types'

interface QuotePreviewProps {
  quote: Quote
  onEdit: () => void
  onToast: (msg: string) => void
}

export default function QuotePreview({ quote, onEdit, onToast }: QuotePreviewProps) {
  const settings = useSettingsStore()
  const updateQuote = useQuoteStore((s) => s.updateQuote)
  const totals = calculateQuoteTotals(quote)
  const status = effectiveStatus(quote)
  const [copied, setCopied] = useState(false)
  const accent = settings.accentColor || '#6366f1'

  const handlePdf = async () => {
    try {
      await generateQuotePDF(quote, settings)
      if (quote.status === 'draft') updateQuote(quote.id, { status: 'sent' })
      onToast(`PDF saved: ${quote.number}`)
    } catch {
      onToast('PDF export failed.')
    }
  }

  const handleCopy = async () => {
    const text = buildShareMessage(quote, settings)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      if (quote.status === 'draft') updateQuote(quote.id, { status: 'sent' })
      onToast('Message copied. Paste into email or WhatsApp.')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      onToast('Could not copy. Select the text manually.')
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Preview</h2>
          <p className="text-sm text-slate-400">This is what you send. Download a PDF or copy a message.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={onEdit} className="btn btn-secondary">
            Edit
          </button>
          <button onClick={handleCopy} className="btn btn-secondary">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            Copy message
          </button>
          <button onClick={handlePdf} className="btn btn-primary">
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </div>

      <div className="card overflow-hidden bg-white text-slate-900">
        <div className="h-1.5" style={{ backgroundColor: accent }} />
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {settings.logoDataUrl && (
                <img
                  src={settings.logoDataUrl}
                  alt=""
                  className="h-10 max-w-[140px] object-contain mb-3"
                />
              )}
              <div className="font-semibold text-lg break-words" style={{ color: accent }}>
                {settings.businessName || 'Your Business'}
              </div>
              <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                {settings.email && <div>{settings.email}</div>}
                {settings.phone && <div>{settings.phone}</div>}
                {settings.address && <div className="whitespace-pre-line">{settings.address}</div>}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-xs uppercase tracking-wider text-slate-500">Quote</div>
              <div className="font-semibold">{quote.number}</div>
              <div className={`inline-block mt-2 text-[11px] px-2 py-0.5 rounded-full ${STATUS_CLASS[status]}`}>
                {STATUS_LABEL[status]}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mt-8 text-sm">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">Prepared for</div>
              <div className="font-medium mt-1 break-words">{quote.clientName || 'Client'}</div>
              {quote.clientEmail && <div className="text-slate-500 break-all">{quote.clientEmail}</div>}
            </div>
            <div className="sm:text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">Valid until</div>
              <div className="font-medium mt-1">{formatDate(quote.validUntil)}</div>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: accent }} className="text-white">
                  <th className="text-left font-medium px-3 py-2">Description</th>
                  <th className="text-right font-medium px-3 py-2">Qty</th>
                  <th className="text-right font-medium px-3 py-2">Rate</th>
                  <th className="text-right font-medium px-3 py-2">Amount</th>
                </tr>
              </thead>
              <tbody>
                {quote.items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-200">
                    <td className="px-3 py-2 break-words">{item.description || '—'}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{item.qty}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {formatCurrency(item.rate, quote.currency)}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {formatCurrency(lineAmount(item), quote.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 ml-auto w-full sm:w-64 text-sm space-y-1">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(totals.subtotal, quote.currency)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax ({quote.taxPercent || 0}%)</span>
              <span className="tabular-nums">{formatCurrency(totals.taxAmount, quote.currency)}</span>
            </div>
            <div className="flex justify-between font-semibold text-base pt-1" style={{ color: accent }}>
              <span>Total</span>
              <span className="tabular-nums">{formatCurrency(totals.total, quote.currency)}</span>
            </div>
          </div>

          {quote.notes && (
            <div className="mt-8 text-sm text-slate-600 whitespace-pre-wrap">{quote.notes}</div>
          )}
        </div>
      </div>
    </div>
  )
}
