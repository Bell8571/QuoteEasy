import { useCallback, useEffect, useState } from 'react'
import { Download, FileText, Plus, Settings } from 'lucide-react'
import QuotesList from './components/QuotesList'
import QuoteEditor from './components/QuoteEditor'
import QuotePreview from './components/QuotePreview'
import SettingsPanel from './components/SettingsPanel'
import { useQuoteStore } from './stores/useQuoteStore'
import { settingsSnapshot, useSettingsStore } from './stores/useSettingsStore'
import { downloadBackup, validateBackupFileSize, validateBackupPayload } from './lib/backup'
import { COMPANY_NAME, PRIVACY_POLICY_URL, SECURITY_POLICY_URL } from './config'
import { FREE_QUOTE_LIMIT } from './types'
import { revalidateStoredLicense } from './lib/license'
import BuyLicenseButton from './components/BuyLicenseButton'
import type { Quote } from './types'

type View = 'list' | 'editor' | 'preview' | 'settings'

const nav: { view: View; label: string; icon: typeof FileText }[] = [
  { view: 'list', label: 'Quotes', icon: FileText },
  { view: 'settings', label: 'Settings', icon: Settings },
]

export default function App() {
  const [view, setView] = useState<View>('list')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const quotes = useQuoteStore((s) => s.quotes)
  const createQuote = useQuoteStore((s) => s.createQuote)
  const replaceAll = useQuoteStore((s) => s.replaceAll)
  const incrementQuoteNumber = useSettingsStore((s) => s.incrementQuoteNumber)
  const replaceSettings = useSettingsStore((s) => s.replace)
  const isLicensed = useSettingsStore((s) => s.isLicensed)
  const setLicense = useSettingsStore((s) => s.setLicense)

  const activeQuote = quotes.find((q) => q.id === activeId) ?? null

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 3200)
  }, [])

  useEffect(() => {
    const seedIfEmpty = () => {
      const state = useQuoteStore.getState()
      if (state.quotes.length === 0 && !state.seeded) {
        state.seedSample(settingsSnapshot())
        useSettingsStore.getState().incrementQuoteNumber()
      }
    }
    if (useQuoteStore.persist.hasHydrated()) seedIfEmpty()
    return useQuoteStore.persist.onFinishHydration(seedIfEmpty)
  }, [])

  useEffect(() => {
    if ((view === 'editor' || view === 'preview') && !activeQuote) {
      setView('list')
    }
  }, [view, activeQuote])

  useEffect(() => {
    const settings = useSettingsStore.getState()
    if (!settings.isLicensed || !settings.licenseKey) return
    if (settings.licenseSource !== 'gumroad') return
    revalidateStoredLicense(settings.licenseKey, settings.licenseInstanceId, settings.licenseSource).then(
      (result) => {
        if (!result.valid) {
          setLicense(false, null)
          showToast(result.message || 'License is no longer valid.')
        }
      }
    )
  }, [setLicense, showToast])

  const handleNew = () => {
    const quote = createQuote(settingsSnapshot())
    if (!quote) {
      showToast(`Demo limit reached (${FREE_QUOTE_LIMIT} quotes). Activate a license in Settings.`)
      setView('settings')
      return
    }
    incrementQuoteNumber()
    setActiveId(quote.id)
    setView('editor')
  }

  const handleOpen = (quote: Quote) => {
    setActiveId(quote.id)
    setView('editor')
  }

  const handleExport = () => {
    downloadBackup(useQuoteStore.getState().quotes, settingsSnapshot())
    showToast('Backup downloaded.')
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,application/json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const sizeCheck = validateBackupFileSize(file.size)
      if (!sizeCheck.valid) {
        showToast(sizeCheck.message)
        return
      }
      try {
        const parsed = JSON.parse(await file.text()) as unknown
        const result = validateBackupPayload(parsed)
        if (!result.valid) {
          showToast(result.message)
          return
        }
        if (!confirm('Replace all quotes and settings on this device with the backup?')) return
        replaceAll(result.data.quotes)
        if (result.data.settings) replaceSettings({ ...settingsSnapshot(), ...result.data.settings })
        setActiveId(null)
        setView('list')
        showToast('Backup restored.')
      } catch {
        showToast('Could not read that backup file.')
      }
    }
    input.click()
  }

  const titles: Record<View, string> = {
    list: 'Quotes',
    editor: activeQuote?.number ?? 'Quote',
    preview: 'Preview',
    settings: 'Settings',
  }

  const content = () => {
    switch (view) {
      case 'list':
        return <QuotesList onNew={handleNew} onOpen={handleOpen} />
      case 'editor':
        if (!activeQuote) return null
        return (
          <QuoteEditor
            quote={activeQuote}
            onPreview={() => setView('preview')}
            onBack={() => {
              setActiveId(null)
              setView('list')
            }}
          />
        )
      case 'preview':
        if (!activeQuote) return null
        return (
          <QuotePreview
            quote={activeQuote}
            onEdit={() => setView('editor')}
            onToast={showToast}
          />
        )
      case 'settings':
        return <SettingsPanel onExport={handleExport} onImport={handleImport} />
    }
  }

  return (
    <div className="flex h-[100dvh] bg-[#0f172a] text-slate-200">
      <aside className="hidden md:flex w-60 border-r border-slate-800 bg-[#0b1120] flex-col">
        <div className="p-5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold tracking-tight">QuoteEasy</div>
              <div className="text-[10px] text-slate-500 -mt-0.5">Local-first quotes</div>
            </div>
          </div>
        </div>
        <nav className="p-2 flex-1">
          {nav.map((item) => {
            const active = view === item.view || (item.view === 'list' && (view === 'editor' || view === 'preview'))
            return (
              <button
                key={item.view}
                onClick={() => {
                  if (item.view === 'list') setActiveId(null)
                  setView(item.view)
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm mb-1 ${
                  active ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/60 text-slate-300'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="mt-auto p-4 border-t border-slate-800 text-xs text-slate-500">
          Local-first • Your data stays here
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-slate-800 px-4 sm:px-5 flex items-center justify-between bg-[#0b1120] gap-2">
          <div className="font-medium text-lg tracking-tight truncate">{titles[view]}</div>
          <div className="flex items-center gap-2">
            {!isLicensed && (
              <>
                <div className="hidden sm:block px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-medium border border-amber-500/20">
                  DEMO
                </div>
                <div className="hidden md:block">
                  <BuyLicenseButton variant="secondary" />
                </div>
              </>
            )}
            <button onClick={handleExport} className="btn btn-secondary text-sm hidden md:inline-flex">
              <Download className="w-4 h-4" /> Export
            </button>
            <button onClick={handleNew} className="btn btn-primary text-sm shrink-0">
              <Plus className="w-4 h-4" />
              <span>New</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-auto pb-24 md:pb-6">{content()}</main>

        <footer className="hidden md:flex px-5 py-2 text-[10px] text-slate-600 border-t border-slate-800 items-center justify-between gap-2">
          <div>QuoteEasy • v{__APP_VERSION__}</div>
          <div className="flex gap-3">
            <a href={PRIVACY_POLICY_URL} target="_blank" rel="noopener noreferrer" className="hover:text-slate-400">
              Privacy
            </a>
            <a href={SECURITY_POLICY_URL} target="_blank" rel="noopener noreferrer" className="hover:text-slate-400">
              Security
            </a>
          </div>
          <div>© {new Date().getFullYear()} {COMPANY_NAME}</div>
        </footer>
      </div>

      <nav className="md:hidden fixed bottom-0 inset-x-0 border-t border-slate-800 bg-[#0b1120] flex">
        <button
          onClick={() => {
            setActiveId(null)
            setView('list')
          }}
          className={`flex-1 py-3 text-xs flex flex-col items-center gap-1 ${
            view !== 'settings' ? 'text-white' : 'text-slate-400'
          }`}
        >
          <FileText className="w-5 h-5" />
          Quotes
        </button>
        <button
          onClick={handleNew}
          className="flex-1 py-3 text-xs flex flex-col items-center gap-1 text-indigo-300"
        >
          <Plus className="w-5 h-5" />
          New
        </button>
        <button
          onClick={() => setView('settings')}
          className={`flex-1 py-3 text-xs flex flex-col items-center gap-1 ${
            view === 'settings' ? 'text-white' : 'text-slate-400'
          }`}
        >
          <Settings className="w-5 h-5" />
          Settings
        </button>
      </nav>

      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-sm shadow-xl max-w-sm">
          {toast}
        </div>
      )}
    </div>
  )
}
