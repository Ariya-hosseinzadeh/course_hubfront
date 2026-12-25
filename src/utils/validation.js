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

// ---------- فرم رزرو ----------

export const MAX_SEATS = 10 // حداکثر صندلی در هر رزرو
export const CARD_LENGTH = 16

// فقط رقم‌های شماره کارت (فاصله و خط تیره حذف، رقم فارسی به انگلیسی)
export function cardDigits(card) {
  return toEnglishDigits(card).replace(/\D/g, '')
}

// الگوریتم Luhn: همان بررسی‌ای که کارت‌های بانکی واقعی با آن ساخته می‌شوند.
// از راست، یکی در میان رقم‌ها دو برابر می‌شوند؛ جمع کل باید بر ۱۰ بخش‌پذیر باشد.
export function luhnCheck(digits) {
  if (!/^\d+$/.test(digits)) return false
  let sum = 0
  let double = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i])
    if (double) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    double = !double
  }
  return sum % 10 === 0
}

export function validateCardNumber(card) {
  const raw = String(card ?? '').trim()
  if (!raw) return 'شماره کارت را وارد کنید.'
  if (/[^\d۰-۹٠-٩\s-]/.test(raw)) return 'شماره کارت فقط باید رقم داشته باشد.'
  const digits = cardDigits(raw)
  if (digits.length !== CARD_LENGTH) return `شماره کارت باید ${faNumber(CARD_LENGTH)} رقم باشد (الان ${faNumber(digits.length)} رقم است).`
  if (!luhnCheck(digits)) return 'شماره کارت معتبر نیست. دوباره بررسی کنید.'
  return ''
}

// نمایش شماره کارت به شکل چهار رقم چهار رقم: 6037 9900 0000 0006
export function formatCardNumber(card) {
  return cardDigits(card)
    .slice(0, CARD_LENGTH)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

// available: صندلی‌های خالی دوره. سقف هر رزرو کمترین مقدار بین MAX_SEATS و صندلی خالی است.
export function validateSeats(seats, available = MAX_SEATS) {
  const raw = toEnglishDigits(seats).trim()
  if (!raw) return 'تعداد صندلی را وارد کنید.'
  if (!/^\d+$/.test(raw)) return 'تعداد صندلی باید عدد صحیح باشد.'
  const n = Number(raw)
  const max = Math.min(MAX_SEATS, available)
  if (max < 1) return 'ظرفیت این دوره تکمیل شده است.'
  if (n < 1) return 'حداقل ۱ صندلی باید رزرو شود.'
  if (n > max) return `حداکثر ${faNumber(max)} صندلی قابل رزرو است.`
  return ''
}

// ---------- پروفایل ----------

// شماره موبایل ایران را به شکل استاندارد 09xxxxxxxxx برمی‌گرداند
// (فاصله و خط تیره حذف، رقم فارسی به انگلیسی، +98 یا 0098 به 0 تبدیل می‌شود).
export function normalizePhone(phone) {
  let value = toEnglishDigits(phone).replace(/[\s()-]/g, '')
  if (value.startsWith('+98')) value = '0' + value.slice(3)
  else if (value.startsWith('0098')) value = '0' + value.slice(4)
  return value
}

// شماره تماس اختیاری است؛ اگر وارد شود باید موبایل معتبر باشد.
export function validatePhone(phone) {
  const value = normalizePhone(phone)
  if (!value) return ''
  if (!/^\d+$/.test(value)) return 'شماره تماس فقط باید رقم داشته باشد.'
  if (!/^09\d{9}$/.test(value)) return 'شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود (مثال: ۰۹۱۲۳۴۵۶۷۸۹).'
  return ''
}

// ---------- فرم نقد و بررسی ----------

export function validateReviewCourse(courseId, courses = []) {
  if (!courseId) return 'دوره را انتخاب کنید.'
  if (courses.length && !courses.some((c) => c.id === courseId)) return 'دوره‌ی انتخاب‌شده معتبر نیست.'
  return ''
}

export function validateRating(rating) {
  if (rating === '' || rating === null || rating === undefined) return 'امتیاز را انتخاب کنید.'
  const n = Number(rating)
  if (!Number.isInteger(n) || n < 1 || n > 5) return 'امتیاز باید بین ۱ تا ۵ باشد.'
  return ''
}

export function validateReviewText(text) {
  return validateMessage(text, 'متن نظر')
}
