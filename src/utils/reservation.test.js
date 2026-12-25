import { describe, expect, it } from 'vitest'
import { MAX_SEATS, cardDigits, formatCardNumber, luhnCheck, validateCardNumber, validateSeats } from './validation'

describe('card number', () => {
  it('runs the Luhn check', () => {
    expect(luhnCheck('6037990000000006')).toBe(true)
    expect(luhnCheck('4111111111111111')).toBe(true)
    expect(luhnCheck('6037990000000001')).toBe(false)
    expect(luhnCheck('')).toBe(false)
  })
  it('accepts a valid card with spaces or Persian digits', () => {
    expect(validateCardNumber('6037 9900 0000 0006')).toBe('')
    expect(validateCardNumber('۶۰۳۷۹۹۰۰۰۰۰۰۰۰۰۶')).toBe('')
  })
  it('rejects empty, letters, wrong length and a bad checksum', () => {
    expect(validateCardNumber('')).not.toBe('')
    expect(validateCardNumber('6037 99ab 0000 0006')).not.toBe('')
    expect(validateCardNumber('6037 9900 0000')).not.toBe('')
    expect(validateCardNumber('6037 9900 0000 0001')).not.toBe('')
  })
  it('formats as groups of four and keeps only digits', () => {
    expect(formatCardNumber('6037990000000006')).toBe('6037 9900 0000 0006')
    expect(formatCardNumber('۶۰۳۷-۹۹')).toBe('6037 99')
    expect(formatCardNumber('60379900000000061234')).toBe('6037 9900 0000 0006')
    expect(cardDigits('6037 9900')).toBe('60379900')
  })
})

describe('seats', () => {
  it('accepts 1 up to the limit', () => {
    expect(validateSeats('1')).toBe('')
    expect(validateSeats(String(MAX_SEATS))).toBe('')
    expect(validateSeats('۳')).toBe('')
  })
  it('rejects empty, zero, decimals and too many', () => {
    for (const bad of ['', '0', '2.5', '-1', 'abc', String(MAX_SEATS + 1)]) {
      expect(validateSeats(bad), bad).not.toBe('')
    }
  })
  it('respects the remaining capacity', () => {
    expect(validateSeats('3', 2)).not.toBe('')
    expect(validateSeats('2', 2)).toBe('')
    expect(validateSeats('1', 0)).toContain('تکمیل')
  })
})
