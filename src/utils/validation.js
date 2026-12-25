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

// اعداد فارسی و عربی را به انگلیسی تبدیل می‌کند (کاربر ممکن است با کیبورد فارسی عدد تایپ کند).
export function toEnglishDigits(value) {
  return String(value ?? '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
}

export function validateName(name) {
  const value = String(name ?? '').trim()
  if (!value) return 'نام را وارد کنید.'
  if (value.length < 3) return 'نام باید حداقل ۳ حرف باشد.'
  if (/\d/.test(toEnglishDigits(value))) return 'نام نباید عدد داشته باشد.'
  return ''
}

export const MESSAGE_MIN_LENGTH = 10
export const MESSAGE_MAX_LENGTH = 500

// متن‌های بلند مثل پیام پشتیبانی و متن نظر
export function validateMessage(text, label = 'متن پیام') {
  const value = String(text ?? '').trim()
  if (!value) return `${label} را بنویسید.`
  if (value.length < MESSAGE_MIN_LENGTH) return `${label} باید حداقل ${faNumber(MESSAGE_MIN_LENGTH)} کاراکتر باشد.`
  if (value.length > MESSAGE_MAX_LENGTH) return `${label} حداکثر ${faNumber(MESSAGE_MAX_LENGTH)} کاراکتر است.`
  return ''
}

// true اگر هیچ خطایی نباشد
export function isValid(errors) {
  return Object.values(errors).every((e) => !e)
}
