import { Download, Upload } from 'lucide-react'

interface ExportsModuleProps {
  onExport: () => void
  onImport: () => void
}

export default function ExportsModule({ onExport, onImport }: ExportsModuleProps) {
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Exports</h2>
        <p className="text-sm text-slate-400">
          Quotes, customers, and settings stay in this browser until you download them.
        </p>
      </div>
      <div className="card p-5 flex flex-col sm:flex-row gap-3">
        <button type="button" onClick={onExport} className="btn btn-primary">
          <Download className="w-4 h-4" /> Download backup
        </button>
        <button type="button" onClick={onImport} className="btn btn-secondary">
          <Upload className="w-4 h-4" /> Restore backup
        </button>
      </div>
    </div>
  )
}
