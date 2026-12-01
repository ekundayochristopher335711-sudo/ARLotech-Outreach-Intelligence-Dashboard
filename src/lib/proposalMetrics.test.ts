import { describe, expect, it } from 'vitest'
import { parseProposalAmount } from './proposalMetrics'

describe('proposal currency parsing', () => {
  it('reads international currency codes before and after amounts', () => {
    expect(parseProposalAmount('CAD 1,200.50')).toEqual({ currency: 'CAD', amount: 1200.5 })
    expect(parseProposalAmount('850 AUD')).toEqual({ currency: 'AUD', amount: 850 })
  })

  it('preserves supported currency symbols and leaves an unpriced draft empty', () => {
    expect(parseProposalAmount('$250')).toEqual({ currency: 'USD', amount: 250 })
    expect(parseProposalAmount('\u00A3250')).toEqual({ currency: 'GBP', amount: 250 })
    expect(parseProposalAmount('\u20AC250')).toEqual({ currency: 'EUR', amount: 250 })
    expect(parseProposalAmount('\u20A6350,000')).toEqual({ currency: 'NGN', amount: 350000 })
    expect(parseProposalAmount('')).toEqual({ currency: 'NGN', amount: null })
  })
})
