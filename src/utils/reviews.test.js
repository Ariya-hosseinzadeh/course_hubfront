import { describe, expect, it } from 'vitest'
import { filterReviewsByCourse } from './reviews'
import { validateRating, validateReviewCourse, validateReviewText } from './validation'

const courses = [{ id: 'a' }, { id: 'b' }]

describe('review form validation', () => {
  it('requires a known course', () => {
    expect(validateReviewCourse('', courses)).toBe('دوره را انتخاب کنید.')
    expect(validateReviewCourse('zzz', courses)).toBe('دوره‌ی انتخاب‌شده معتبر نیست.')
    expect(validateReviewCourse('a', courses)).toBe('')
  })
  it('accepts only whole ratings from 1 to 5', () => {
    expect(validateRating('')).toBe('امتیاز را انتخاب کنید.')
    for (const bad of ['0', '6', '2.5', 'x', -1]) expect(validateRating(bad), String(bad)).not.toBe('')
    for (const ok of ['1', '3', 5]) expect(validateRating(ok)).toBe('')
  })
  it('checks review text length after trimming', () => {
    expect(validateReviewText('   ')).toBe('متن نظر را بنویسید.')
    expect(validateReviewText('کوتاه')).toContain('حداقل')
    expect(validateReviewText('   ' + 'آ'.repeat(8) + '   ')).toContain('حداقل')
    expect(validateReviewText('این دوره خیلی خوب بود')).toBe('')
    expect(validateReviewText('ب'.repeat(501))).toContain('حداکثر')
    expect(validateReviewText('ب'.repeat(500))).toBe('')
  })
})

describe('filterReviewsByCourse', () => {
  const reviews = [
    { id: 1, courseId: 'a' },
    { id: 2, courseId: 'b' },
    { id: 3, courseId: 'a' },
  ]
  it('returns all reviews when no course is chosen', () => {
    expect(filterReviewsByCourse(reviews, '')).toHaveLength(3)
  })
  it('keeps only the chosen course', () => {
    expect(filterReviewsByCourse(reviews, 'a').map((r) => r.id)).toEqual([1, 3])
    expect(filterReviewsByCourse(reviews, 'none')).toEqual([])
  })
})
