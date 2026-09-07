import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { AppSettings, Quote } from '../types'
import { calculateQuoteTotals } from './calculations'
import { formatCurrency, formatDate } from './format'

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  const n = parseInt(full.slice(0, 6), 16)
  if (Number.isNaN(n)) return [99, 102, 241]
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export async function generateQuotePDF(quote: Quote, settings: AppSettings): Promise<void> {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' })
  const totals = calculateQuoteTotals(quote)
  const money = (n: number) => formatCurrency(n, quote.currency)
  const accent = hexToRgb(settings.accentColor || '#6366f1')
  const margin = 48
  let y = margin

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(...accent)
  doc.text(settings.businessName || 'Your Business', margin, y)
  y += 22

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(80, 80, 80)
  const contact = [settings.email, settings.phone, settings.website].filter(Boolean)
  for (const line of contact) {
    doc.text(line, margin, y)
    y += 14
  }
  if (settings.address) {
    for (const line of settings.address.split('\n')) {
      doc.text(line, margin, y)
      y += 14
    }
  }

  if (settings.logoDataUrl) {
    try {
      doc.addImage(settings.logoDataUrl, 'PNG', 480, margin - 10, 80, 40)
    } catch {
      // skip invalid logo
    }
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.setTextColor(30, 30, 30)
  doc.text('QUOTE', 420, margin)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(80, 80, 80)
  doc.text(`# ${quote.number}`, 420, margin + 18)
  doc.text(`Date: ${formatDate(quote.createdAt.slice(0, 10))}`, 420, margin + 32)
  doc.text(`Valid until: ${formatDate(quote.validUntil)}`, 420, margin + 46)

  y = Math.max(y, margin + 80)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(120, 120, 120)
  doc.text('PREPARED FOR', margin, y)
  y += 16

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(30, 30, 30)
  doc.text(quote.clientName || 'Client', margin, y)
  y += 14

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(80, 80, 80)
  if (quote.clientEmail) {
    doc.text(quote.clientEmail, margin, y)
    y += 14
  }

  y += 12

  autoTable(doc, {
    startY: y,
    head: [['Description', 'Qty', 'Rate', 'Amount']],
    body: quote.items.length
      ? quote.items.map((item) => [
          item.description || '—',
          String(item.qty),
          money(item.rate),
          money(item.qty * item.rate),
        ])
      : [['No line items', '', '', '']],
    theme: 'plain',
    headStyles: {
      fillColor: accent,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    styles: { fontSize: 10, cellPadding: 6 },
    columnStyles: {
      0: { cellWidth: 260 },
      1: { halign: 'right', cellWidth: 50 },
      2: { halign: 'right', cellWidth: 80 },
      3: { halign: 'right', cellWidth: 80 },
    },
    margin: { left: margin, right: margin },
  })

  y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 40) + 20

  const totalsX = 400
  doc.setFontSize(10)
  doc.setTextColor(80, 80, 80)
  doc.text('Subtotal:', totalsX, y)
  doc.text(money(totals.subtotal), 520, y, { align: 'right' })
  y += 16
  doc.text(`Tax (${(quote.taxPercent || 0).toFixed(1)}%):`, totalsX, y)
  doc.text(money(totals.taxAmount), 520, y, { align: 'right' })
  y += 16
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(...accent)
  doc.text('Quote total:', totalsX, y)
  doc.text(money(totals.total), 520, y, { align: 'right' })

  if (quote.notes) {
    y += 30
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(100, 100, 100)
    doc.text('Notes:', margin, y)
    y += 12
    const noteLines = doc.splitTextToSize(quote.notes, 500)
    doc.text(noteLines, margin, y)
  }

  if (!settings.isLicensed) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(48)
    doc.setTextColor(230, 230, 230)
    doc.text('DEMO — QuoteEasy', 120, 400, { angle: 35 })
    doc.setFontSize(9)
    doc.setTextColor(150, 150, 150)
    doc.text('Unlicensed — purchase QuoteEasy Lifetime to remove this watermark', margin, 740)
  }

  doc.save(`${quote.number.replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`)
}
