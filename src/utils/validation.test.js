import { describe, expect, it } from 'vitest'
import { hashPassword, newSalt } from './storage'
import { isValid, validateEmail, validatePassword, validatePasswordConfirm } from './validation'

describe('validateEmail', () => {
  it('rejects an empty email', () => {
    expect(validateEmail('')).not.toBe('')
    expect(validateEmail('   ')).not.toBe('')
  })

  it('rejects malformed emails', () => {
    for (const bad of ['ali', 'ali@', '@site.com', 'ali@site', 'ali @site.com', 'ali@site.c']) {
      expect(validateEmail(bad), bad).not.toBe('')
    }
  })

  it('accepts a valid email, ignoring surrounding spaces', () => {
    expect(validateEmail('name@example.com')).toBe('')
    expect(validateEmail('  ali.rezaei@uni.ac.ir ')).toBe('')
  })
})

describe('validatePassword', () => {
  it('rejects empty and short passwords', () => {
    expect(validatePassword('')).not.toBe('')
    expect(validatePassword('1234567')).not.toBe('')
  })

  it('accepts a password of at least 8 characters', () => {
    expect(validatePassword('12345678')).toBe('')
    expect(validatePassword('a-much-longer-password')).toBe('')
  })
})

describe('validatePasswordConfirm', () => {
  it('rejects an empty or different confirmation', () => {
    expect(validatePasswordConfirm('secret123', '')).not.toBe('')
    expect(validatePasswordConfirm('secret123', 'secret124')).not.toBe('')
  })

  it('accepts a matching confirmation', () => {
    expect(validatePasswordConfirm('secret123', 'secret123')).toBe('')
  })
})

describe('isValid', () => {
  it('is true only when every error is empty', () => {
    expect(isValid({ email: '', password: '' })).toBe(true)
    expect(isValid({ email: '', password: 'خطا' })).toBe(false)
  })
})

describe('hashPassword', () => {
  it('never returns the raw password and is repeatable with the same salt', async () => {
    const salt = newSalt()
    const h1 = await hashPassword('secret123', salt)
    expect(h1).not.toContain('secret123')
    expect(await hashPassword('secret123', salt)).toBe(h1)
  })

  it('gives different hashes for different salts or passwords', async () => {
    const salt = newSalt()
    const h = await hashPassword('secret123', salt)
    expect(await hashPassword('secret123', newSalt())).not.toBe(h)
    expect(await hashPassword('secret124', salt)).not.toBe(h)
  })
})
