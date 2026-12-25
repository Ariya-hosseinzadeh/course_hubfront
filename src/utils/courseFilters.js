// فیلتر و مرتب‌سازی دوره‌ها، کاملاً سمت کلاینت با JavaScript.

import { faNumber } from './format'
import { toEnglishDigits } from './validation'

export const SORT_OPTIONS = [
  { id: 'rating', title: 'بیشترین امتیاز' },
  { id: 'price-asc', title: 'ارزان‌ترین' },
  { id: 'price-desc', title: 'گران‌ترین' },
]

export const DEFAULT_SORT = 'rating'

export const EMPTY_FILTERS = {
  q: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  instructor: '',
  levels: [],
  language: '',
}

// «ي» و «ك» عربی را به «ی» و «ک» فارسی تبدیل می‌کند تا جستجو با هر کیبوردی درست کار کند.
export function normalizeText(text) {
  return String(text ?? '')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .trim()
    .toLowerCase()
}

// عدد قیمت را از ورودی کاربر می‌خواند (با رقم فارسی یا انگلیسی، با یا بدون جداکننده). خالی = null.
export function parsePrice(value) {
  const clean = toEnglishDigits(value).replace(/[,٬،\s]/g, '')
  if (clean === '') return null
  if (!/^\d+$/.test(clean)) return NaN
  return Number(clean)
}

// خطاهای بازه‌ی قیمت را برمی‌گرداند: { minPrice, maxPrice }. رشته‌ی خالی یعنی بدون خطا.
export function validatePriceRange(minPrice, maxPrice) {
  const errors = { minPrice: '', maxPrice: '' }
  const min = parsePrice(minPrice)
  const max = parsePrice(maxPrice)
  if (Number.isNaN(min)) errors.minPrice = 'فقط عدد مثبت وارد کنید.'
  if (Number.isNaN(max)) errors.maxPrice = 'فقط عدد مثبت وارد کنید.'
  if (!errors.minPrice && !errors.maxPrice && min !== null && max !== null && min > max) {
    errors.maxPrice = `حداکثر قیمت باید از حداقل (${faNumber(min)}) بیشتر باشد.`
  }
  return errors
}

export function filterCourses(courses, filters) {
  const q = normalizeText(filters.q)
  const min = parsePrice(filters.minPrice)
  const max = parsePrice(filters.maxPrice)
  const levels = filters.levels || []

  return courses.filter((c) => {
    if (q && !normalizeText(`${c.title} ${c.instructor} ${c.description}`).includes(q)) return false
    if (filters.category && c.category !== filters.category) return false
    // قیمت نامعتبر (NaN) نادیده گرفته می‌شود؛ خطایش در فرم نشان داده می‌شود.
    if (min !== null && !Number.isNaN(min) && c.price < min) return false
    if (max !== null && !Number.isNaN(max) && c.price > max) return false
    if (filters.instructor && c.instructor !== filters.instructor) return false
    if (levels.length && !levels.includes(c.level)) return false
    if (filters.language && c.language !== filters.language) return false
    return true
  })
}

// courses باید فیلد avgRating داشته باشند (امتیاز همراه با نظرهای کاربران).
export function sortCourses(courses, sortBy) {
  const list = [...courses]
  switch (sortBy) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price)
    case 'rating':
    default:
      return list.sort((a, b) => b.avgRating - a.avgRating || b.ratingCount - a.ratingCount)
  }
}

// فهرست مدرس‌ها بدون تکرار، به ترتیب الفبای فارسی.
export function instructorsOf(courses) {
  return [...new Set(courses.map((c) => c.instructor))].sort((a, b) => a.localeCompare(b, 'fa'))
}
