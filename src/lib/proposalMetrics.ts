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
