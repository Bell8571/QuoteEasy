import { GUMROAD_MAX_USES, GUMROAD_PRODUCT_ID } from '../config'
import type { LicenseSource } from '../types'

const GUMROAD_VERIFY_URL = 'https://api.gumroad.com/v2/licenses/verify'
const SALT = 'quoteeasy-v1'

export interface LicenseActivationResult {
  valid: boolean
  message: string
  key?: string
  source?: LicenseSource
  instanceId?: string | null
}

interface GumroadVerifyResponse {
  success: boolean
  message?: string
  uses?: number
  purchase?: {
    refunded?: boolean
    disputed?: boolean
    chargebacked?: boolean
    subscription_cancelled_at?: string | null
    subscription_failed_at?: string | null
  }
}

function segmentChecksum(prefix: string, segA: string, segB: string): string {
  let hash = 0
  const input = SALT + prefix + segA + segB
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) - hash + input.charCodeAt(i)) | 0
  }
  return Math.abs(hash).toString(36).toUpperCase().padStart(4, '0').slice(-4)
}

export function normalizeLicenseKey(input: string): string {
  return input.trim()
}

function isLocalKeyFormat(key: string): boolean {
  const upper = key.trim().toUpperCase().replace(/\s+/g, '-')
  return upper === 'QE-DEMO-FULL-ACCESS' || /^QE-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(upper)
}

async function verifyGumroadLicense(
  licenseKey: string,
  incrementUses: boolean
): Promise<LicenseActivationResult> {
  const key = normalizeLicenseKey(licenseKey)
  if (!GUMROAD_PRODUCT_ID) {
    return {
      valid: false,
      message: 'Gumroad product ID is not configured. Set VITE_GUMROAD_PRODUCT_ID after creating the product.',
    }
  }

  try {
    const body = new URLSearchParams({
      product_id: GUMROAD_PRODUCT_ID,
      license_key: key,
      increment_uses_count: incrementUses ? 'true' : 'false',
    })

    const res = await fetch(GUMROAD_VERIFY_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    })

    const data = (await res.json()) as GumroadVerifyResponse

    if (!res.ok || !data.success) {
      return { valid: false, message: data.message || 'Could not verify this license key.' }
    }

    const purchase = data.purchase
    if (purchase?.refunded || purchase?.disputed || purchase?.chargebacked) {
      return { valid: false, message: 'This license is no longer valid (refund or dispute).' }
    }
    if (purchase?.subscription_cancelled_at || purchase?.subscription_failed_at) {
      return { valid: false, message: 'This subscription license is no longer active.' }
    }

    const uses = data.uses ?? 0
    if (uses > GUMROAD_MAX_USES) {
      return {
        valid: false,
        message: `License activation limit reached (${GUMROAD_MAX_USES} devices).`,
      }
    }

    return {
      valid: true,
      message: incrementUses ? 'License activated via Gumroad.' : 'License is valid.',
      key,
      source: 'gumroad',
      instanceId: null,
    }
  } catch {
    return {
      valid: false,
      message: incrementUses
        ? 'Could not reach Gumroad to activate license.'
        : 'Could not reach Gumroad to validate license.',
    }
  }
}

function validateLocalLicenseKey(raw: string): LicenseActivationResult {
  const key = raw.trim().toUpperCase().replace(/\s+/g, '-')

  if (key === 'QE-DEMO-FULL-ACCESS') {
    return { valid: true, message: 'Demo license activated.', key, source: 'local' }
  }

  const match = key.match(/^QE-([A-Z0-9]{4})-([A-Z0-9]{4})-([A-Z0-9]{4})$/)
  if (!match) {
    return { valid: false, message: 'Invalid format. Use a Gumroad key or QE-XXXX-XXXX-XXXX.' }
  }

  const [, segA, segB, segC] = match
  if (segC !== segmentChecksum('QE', segA, segB)) {
    return { valid: false, message: 'License key is not valid.' }
  }

  return { valid: true, message: 'License activated successfully!', key, source: 'local' }
}

export async function activateLicense(raw: string): Promise<LicenseActivationResult> {
  const key = normalizeLicenseKey(raw)
  if (!key) return { valid: false, message: 'Enter a license key.' }
  if (isLocalKeyFormat(key)) return validateLocalLicenseKey(key)
  return verifyGumroadLicense(key, true)
}

export async function revalidateStoredLicense(
  licenseKey: string | null | undefined,
  _instanceId: string | null | undefined,
  source: LicenseSource | null | undefined
): Promise<LicenseActivationResult> {
  if (!licenseKey) return { valid: false, message: 'No license stored.' }
  if (source === 'gumroad' || (!source && !isLocalKeyFormat(licenseKey))) {
    return verifyGumroadLicense(licenseKey, false)
  }
  return validateLocalLicenseKey(licenseKey)
}
