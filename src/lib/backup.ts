import type { AppSettings, BackupData, Customer, Quote } from '../types'

export const BACKUP_VERSION = 2
export const MAX_BACKUP_BYTES = 10 * 1024 * 1024
export const MAX_LOGO_BYTES = 2 * 1024 * 1024

function isString(v: unknown): v is string {
  return typeof v === 'string'
}

function isValidQuote(q: unknown): q is Quote {
  if (typeof q !== 'object' || q === null) return false
  const o = q as Record<string, unknown>
  return isString(o.id) && isString(o.number) && Array.isArray(o.items)
}

function isValidSettings(s: unknown): s is Partial<AppSettings> {
  if (typeof s !== 'object' || s === null) return false
  const o = s as Record<string, unknown>
  if ('logoDataUrl' in o && o.logoDataUrl != null) {
    if (typeof o.logoDataUrl !== 'string' || o.logoDataUrl.length > MAX_LOGO_BYTES) return false
  }
  return true
}

export function validateBackupFileSize(byteLength: number): { valid: boolean; message: string } {
  if (byteLength > MAX_BACKUP_BYTES) {
    return { valid: false, message: `Backup file exceeds ${MAX_BACKUP_BYTES / 1024 / 1024}MB limit.` }
  }
  return { valid: true, message: 'OK' }
}

export function validateBackupPayload(
  data: unknown
): { valid: true; data: BackupData } | { valid: false; message: string } {
  if (typeof data !== 'object' || data === null) {
    return { valid: false, message: 'Backup file is not a valid JSON object.' }
  }
  const obj = data as Record<string, unknown>
  if (typeof obj.version !== 'number' || obj.version > BACKUP_VERSION) {
    return { valid: false, message: 'Unsupported backup version.' }
  }
  if (!Array.isArray(obj.quotes) || !obj.quotes.every(isValidQuote)) {
    return { valid: false, message: 'Invalid quotes data in backup.' }
  }
  if (obj.settings != null && !isValidSettings(obj.settings)) {
    return { valid: false, message: 'Invalid settings in backup (logo may be too large).' }
  }
  if (obj.quotes.length > 10_000) {
    return { valid: false, message: 'Backup contains too many records.' }
  }
  if (obj.customers != null && (!Array.isArray(obj.customers) || !obj.customers.every(isValidCustomer))) {
    return { valid: false, message: 'Invalid customers data in backup.' }
  }
  return { valid: true, data: data as BackupData }
}

function isValidCustomer(value: unknown): value is Customer {
  if (typeof value !== 'object' || value === null) return false
  const row = value as Record<string, unknown>
  return isString(row.id) && isString(row.name)
}

export function downloadBackup(quotes: Quote[], settings: AppSettings, customers: Customer[] = []): void {
  const payload: BackupData = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    quotes,
    customers,
    settings,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `quoteeasy-backup-${payload.exportedAt.slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}
