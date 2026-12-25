import { describe, expect, it } from 'vitest'
import { faDigits } from './format'
import { normalizePhone, validatePhone } from './validation'

describe('phone', () => {
  it('is optional', () => {
    expect(validatePhone('')).toBe('')
    expect(validatePhone('   ')).toBe('')
  })
  it('accepts Iranian mobile numbers in common forms', () => {
    for (const ok of ['09123456789', '۰۹۱۲۳۴۵۶۷۸۹', '0912 345 6789', '0912-345-6789', '+989123456789', '00989123456789']) {
      expect(validatePhone(ok), ok).toBe('')
      expect(normalizePhone(ok)).toBe('09123456789')
    }
  })
  it('rejects wrong numbers', () => {
    for (const bad of ['0912345678', '091234567890', '08123456789', '9123456789', '0912abc6789']) {
      expect(validatePhone(bad), bad).not.toBe('')
    }
  })
  it('shows digits in Persian without dropping the leading zero', () => {
    expect(faDigits('09123456789')).toBe('۰۹۱۲۳۴۵۶۷۸۹')
  })
})
