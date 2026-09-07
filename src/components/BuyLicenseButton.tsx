import { ExternalLink } from 'lucide-react'
import { openStoreUrl, STORE_PRICE, STORE_PRODUCT_NAME } from '../config'

interface BuyLicenseButtonProps {
  className?: string
  variant?: 'primary' | 'secondary' | 'link'
  showPrice?: boolean
}

export default function BuyLicenseButton({
  className = '',
  variant = 'primary',
  showPrice = true,
}: BuyLicenseButtonProps) {
  const label = showPrice
    ? `Buy ${STORE_PRODUCT_NAME} — ${STORE_PRICE}`
    : `Buy ${STORE_PRODUCT_NAME}`

  if (variant === 'link') {
    return (
      <button
        type="button"
        onClick={openStoreUrl}
        className={`inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 underline-offset-2 hover:underline ${className}`}
      >
        {label}
        <ExternalLink className="w-3 h-3" />
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={openStoreUrl}
      className={`${variant === 'primary' ? 'btn btn-primary' : 'btn btn-secondary'} inline-flex items-center gap-2 text-sm ${className}`}
    >
      {label}
      <ExternalLink className="w-3.5 h-3.5" />
    </button>
  )
}
