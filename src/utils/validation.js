// اعتبارسنجی سمت کلاینت. هر تابع یک متن خطا برمی‌گرداند، یا رشته‌ی خالی اگر ورودی درست باشد.

import { faNumber } from './format'

export const PASSWORD_MIN_LENGTH = 8

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateEmail(email) {
  const value = String(email ?? '').trim()
  if (!value) return 'ایمیل را وارد کنید.'
  if (!EMAIL_RE.test(value)) return 'ایمیل معتبر نیست (مثال: name@example.com).'
  return ''
}

export function validatePassword(password) {
  const value = String(password ?? '')
  if (!value) return 'رمز عبور را وارد کنید.'
  if (value.length < PASSWORD_MIN_LENGTH) return `رمز عبور باید حداقل ${faNumber(PASSWORD_MIN_LENGTH)} کاراکتر باشد.`
  return ''
}

export function validatePasswordConfirm(password, confirm) {
  if (!confirm) return 'تکرار رمز عبور را وارد کنید.'
  if (password !== confirm) return 'رمز عبور و تکرار آن یکسان نیستند.'
  return ''
}

// true اگر هیچ خطایی نباشد
export function isValid(errors) {
  return Object.values(errors).every((e) => !e)
}
