import { describe, expect, it } from 'vitest'
import {
  EMPTY_FILTERS,
  filterCourses,
  instructorsOf,
  normalizeText,
  parsePrice,
  sortCourses,
  validatePriceRange,
} from './courseFilters'

const courses = [
  { id: 'a', title: 'آموزش React', instructor: 'مریم', description: '', category: 'programming', level: 'مبتدی', language: 'فارسی', price: 1000, avgRating: 4.5, ratingCount: 10 },
  { id: 'b', title: 'طراحی', instructor: 'نگار', description: 'فیگما', category: 'design', level: 'متوسط', language: 'انگلیسی', price: 3000, avgRating: 4.9, ratingCount: 5 },
  { id: 'c', title: 'پایتون', instructor: 'علی', description: 'یادگیری ماشین', category: 'data', level: 'پیشرفته', language: 'فارسی', price: 2000, avgRating: 4.5, ratingCount: 20 },
]

const ids = (list) => list.map((c) => c.id)

describe('filterCourses', () => {
  it('returns everything with empty filters', () => {
    expect(ids(filterCourses(courses, EMPTY_FILTERS))).toEqual(['a', 'b', 'c'])
  })
  it('searches title, instructor and description; Arabic ي/ك match Persian', () => {
    expect(ids(filterCourses(courses, { ...EMPTY_FILTERS, q: 'react' }))).toEqual(['a'])
    expect(ids(filterCourses(courses, { ...EMPTY_FILTERS, q: 'نگار' }))).toEqual(['b'])
    expect(ids(filterCourses(courses, { ...EMPTY_FILTERS, q: 'يادگيري' }))).toEqual(['c'])
  })
  it('filters by price range, including Persian digits', () => {
    expect(ids(filterCourses(courses, { ...EMPTY_FILTERS, minPrice: '۱۵۰۰', maxPrice: '3000' }))).toEqual(['b', 'c'])
  })
  it('filters by instructor, levels, language and category together', () => {
    const f = { ...EMPTY_FILTERS, levels: ['مبتدی', 'پیشرفته'], language: 'فارسی' }
    expect(ids(filterCourses(courses, f))).toEqual(['a', 'c'])
    expect(ids(filterCourses(courses, { ...f, instructor: 'علی' }))).toEqual(['c'])
    expect(ids(filterCourses(courses, { ...f, category: 'design' }))).toEqual([])
  })
})

describe('sortCourses', () => {
  it('sorts by rating, then by number of ratings', () => {
    expect(ids(sortCourses(courses, 'rating'))).toEqual(['b', 'c', 'a'])
  })
  it('sorts by price both ways without changing the input', () => {
    expect(ids(sortCourses(courses, 'price-asc'))).toEqual(['a', 'c', 'b'])
    expect(ids(sortCourses(courses, 'price-desc'))).toEqual(['b', 'c', 'a'])
    expect(ids(courses)).toEqual(['a', 'b', 'c'])
  })
})

describe('price helpers', () => {
  it('parses prices', () => {
    expect(parsePrice('')).toBe(null)
    expect(parsePrice('۱,۲۰۰')).toBe(1200)
    expect(parsePrice('-5')).toBeNaN()
  })
  it('validates the range', () => {
    expect(validatePriceRange('', '')).toEqual({ minPrice: '', maxPrice: '' })
    expect(validatePriceRange('abc', '').minPrice).not.toBe('')
    expect(validatePriceRange('5000', '1000').maxPrice).not.toBe('')
  })
  it('normalizes text and lists instructors once', () => {
    expect(normalizeText(' كتاب ')).toBe('کتاب')
    expect(instructorsOf([...courses, courses[0]])).toHaveLength(3)
  })
})
