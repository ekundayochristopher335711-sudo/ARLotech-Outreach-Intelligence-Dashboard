export function parseProposalAmount(value: string) {
  const inputCurrencyCode = value.match(/^\s*([A-Z]{3})\b|\b([A-Z]{3})\s*$/i)
  const explicitCurrency = (inputCurrencyCode?.[1] || inputCurrencyCode?.[2])?.toUpperCase()
  const currency = /\u20A6|NGN/i.test(value) ? 'NGN' : /\u00A3|GBP/i.test(value) ? 'GBP' : /\u20AC|EUR/i.test(value) ? 'EUR' : /\$|USD/i.test(value) ? 'USD' : 'NGN'
  const numericText = value.replace(/[^\d.,-]/g, '').replace(/,(?=\d{3}(?:\D|$))/g, '')
  const numeric = numericText.trim() ? Number(numericText) : Number.NaN
  return { currency: explicitCurrency || currency, amount: Number.isFinite(numeric) && numeric >= 0 ? numeric : null }
}

export function formatProposalAmount(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount)
  } catch {
    return `${currency.toUpperCase()} ${amount.toLocaleString()}`
  }
}

export function isCurrencyCode(value: string) {
  const code = value.trim().toUpperCase()
  if (!/^[A-Z]{3}$/.test(code)) return false
  if (typeof Intl.supportedValuesOf === 'function') {
    return Intl.supportedValuesOf('currency').includes(code)
  }
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: code }).resolvedOptions().currency === code
  } catch {
    return false
  }
}

export function currencyFractionDigits(currency: string) {
  if (!isCurrencyCode(currency)) return 2
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency.trim().toUpperCase() }).resolvedOptions().maximumFractionDigits ?? 2
  } catch {
    return 2
  }
}

export function isMissingProposalPaymentsTableError(error: unknown) {
  if (!error || typeof error !== 'object') return false
  const candidate = error as { code?: string; message?: string }
  const message = candidate.message?.toLowerCase() || ''
  return candidate.code === 'PGRST205'
    || candidate.code === '42P01'
    || (message.includes('proposal_payments') && (message.includes('schema cache') || message.includes('does not exist')))
}
