import { useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { useSettingsStore } from '../stores/useSettingsStore'
import { CURRENCIES, STORE_PRICE } from '../config'
import { MAX_LOGO_BYTES } from '../lib/backup'
import { activateLicense } from '../lib/license'
import BuyLicenseButton from './BuyLicenseButton'

interface SettingsPanelProps {
  onExport: () => void
  onImport: () => void
}

export default function SettingsPanel({ onExport, onImport }: SettingsPanelProps) {
  const settings = useSettingsStore()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [licenseInput, setLicenseInput] = useState('')
  const [licenseMessage, setLicenseMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [licenseLoading, setLicenseLoading] = useState(false)
  const [form, setForm] = useState({
    businessName: settings.businessName,
    email: settings.email,
    phone: settings.phone,
    address: settings.address,
    website: settings.website,
    currency: settings.currency,
    accentColor: settings.accentColor,
    defaultValidDays: String(settings.defaultValidDays),
    defaultTaxPercent: String(settings.defaultTaxPercent),
    defaultNotes: settings.defaultNotes,
    quoteNumberPrefix: settings.quoteNumberPrefix,
    nextQuoteNumber: String(settings.nextQuoteNumber),
  })

  const flash = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const save = () => {
    settings.patch({
      businessName: form.businessName.trim() || 'Your Business',
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      website: form.website.trim(),
      currency: form.currency,
      accentColor: form.accentColor,
      defaultValidDays: Math.max(1, parseInt(form.defaultValidDays, 10) || 14),
      defaultTaxPercent: Math.max(0, Number(form.defaultTaxPercent) || 0),
      defaultNotes: form.defaultNotes,
      quoteNumberPrefix: form.quoteNumberPrefix.trim() || 'Q-',
      nextQuoteNumber: Math.max(1, parseInt(form.nextQuoteNumber, 10) || 1),
    })
    setError(null)
    flash()
  }

  const handleActivateLicense = async () => {
    setLicenseLoading(true)
    setLicenseMessage(null)
    try {
      const result = await activateLicense(licenseInput)
      setLicenseMessage({ type: result.valid ? 'ok' : 'err', text: result.message })
      if (result.valid && result.key) {
        settings.setLicense(true, result.key, {
          instanceId: result.instanceId ?? null,
          source: result.source ?? null,
        })
        setLicenseInput('')
      }
    } finally {
      setLicenseLoading(false)
    }
  }

  const deactivateLicense = () => {
    if (!confirm('Remove license from this device?')) return
    settings.setLicense(false, null)
    setLicenseMessage({ type: 'ok', text: 'License removed. Running in demo mode.' })
  }

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_LOGO_BYTES) {
      setError('Logo must be under 2MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      settings.patch({ logoDataUrl: reader.result as string })
      setError(null)
      flash()
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>

      <div className="card p-6 space-y-3">
        <div className="font-medium">Business</div>
        <div>
          <label className="label">Business name</label>
          <input
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            className="field"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label className="label">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="field"
            />
          </div>
        </div>
        <div>
          <label className="label">Website</label>
          <input
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className="field"
          />
        </div>
        <div>
          <label className="label">Address</label>
          <textarea
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="field min-h-[72px]"
          />
        </div>
        <div>
          <label className="label">Logo</label>
          <input type="file" accept="image/*" onChange={handleLogo} className="text-sm" />
          {settings.logoDataUrl && (
            <div className="mt-2 flex items-center gap-3">
              <img src={settings.logoDataUrl} alt="" className="h-10 max-w-[120px] object-contain bg-white rounded p-1" />
              <button
                className="text-xs text-slate-400 hover:text-rose-300"
                onClick={() => settings.patch({ logoDataUrl: null })}
              >
                Remove
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="card p-6 space-y-3">
        <div className="font-medium">Quote defaults</div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="field"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Accent colour</label>
            <input
              type="color"
              value={form.accentColor}
              onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
              className="h-10 w-full rounded-xl bg-slate-900 border border-slate-700 p-1"
            />
          </div>
          <div>
            <label className="label">Valid for (days)</label>
            <input
              type="number"
              min={1}
              value={form.defaultValidDays}
              onChange={(e) => setForm({ ...form, defaultValidDays: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label className="label">Default tax %</label>
            <input
              type="number"
              min={0}
              step="0.1"
              value={form.defaultTaxPercent}
              onChange={(e) => setForm({ ...form, defaultTaxPercent: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label className="label">Number prefix</label>
            <input
              value={form.quoteNumberPrefix}
              onChange={(e) => setForm({ ...form, quoteNumberPrefix: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label className="label">Next number</label>
            <input
              type="number"
              min={1}
              value={form.nextQuoteNumber}
              onChange={(e) => setForm({ ...form, nextQuoteNumber: e.target.value })}
              className="field"
            />
          </div>
        </div>
        <div>
          <label className="label">Default notes</label>
          <textarea
            value={form.defaultNotes}
            onChange={(e) => setForm({ ...form, defaultNotes: e.target.value })}
            className="field min-h-[80px]"
          />
        </div>
        <button onClick={save} className="btn btn-primary">
          {saved ? 'Saved' : 'Save settings'}
        </button>
        {error && <p className="text-sm text-rose-300">{error}</p>}
      </div>

      <div className="card p-6 space-y-3">
        <div className="font-medium">License</div>
        {settings.isLicensed ? (
          <div>
            <div className="text-emerald-400 mb-2">Licensed — thank you for supporting QuoteEasy.</div>
            {settings.licenseSource && (
              <div className="text-xs text-slate-500 mb-2">
                Source: {settings.licenseSource === 'gumroad' ? 'Gumroad' : 'Local'}
              </div>
            )}
            {settings.licenseKey && (
              <div className="text-xs font-mono text-slate-500 mb-3 break-all">{settings.licenseKey}</div>
            )}
            <button onClick={deactivateLicense} className="btn btn-secondary text-sm">
              Remove license
            </button>
          </div>
        ) : (
          <div>
            <div className="text-amber-400 mb-2">Demo mode — 5 quotes, PDF watermark</div>
            <p className="text-sm text-slate-400 mb-3">
              Buy once ({STORE_PRICE} lifetime) on Gumroad, then paste the license key from your receipt.
            </p>
            <div className="mb-4">
              <BuyLicenseButton />
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={licenseInput}
                onChange={(e) => setLicenseInput(e.target.value)}
                placeholder="Gumroad key or QE-XXXX-XXXX-XXXX"
                className="field flex-1 font-mono"
              />
              <button onClick={handleActivateLicense} disabled={licenseLoading} className="btn btn-primary shrink-0">
                {licenseLoading ? 'Checking…' : 'Activate'}
              </button>
            </div>
            {licenseMessage && (
              <div className={`text-xs mt-2 ${licenseMessage.type === 'ok' ? 'text-emerald-400' : 'text-rose-300'}`}>
                {licenseMessage.text}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card p-6 space-y-3">
        <div className="font-medium">Backup</div>
        <p className="text-sm text-slate-400">
          Quotes and settings live in this browser. Download a JSON backup, or restore one.
        </p>
        <div className="flex flex-wrap gap-2">
          <button onClick={onExport} className="btn btn-secondary">
            <Download className="w-4 h-4" /> Download backup
          </button>
          <button onClick={onImport} className="btn btn-secondary">
            <Upload className="w-4 h-4" /> Restore backup
          </button>
        </div>
      </div>
    </div>
  )
}
