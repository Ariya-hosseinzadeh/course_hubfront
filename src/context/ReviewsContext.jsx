import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { COURSES, SEED_REVIEWS } from '../data/courses'
import { averageRating } from '../utils/rating'
import { KEYS, newId, readList, writeList } from '../utils/storage'

// نظرهای کاربران: نظرهای نمونه + نظرهایی که در LocalStorage ثبت شده‌اند.
const ReviewsContext = createContext(null)

export function ReviewsProvider({ children }) {
  const [userReviews, setUserReviews] = useState(() => readList(KEYS.reviews))

  const reviews = useMemo(
    () => [...userReviews, ...SEED_REVIEWS].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [userReviews],
  )

  const addReview = useCallback(({ courseId, rating, text, userId, author }) => {
    const review = {
      id: newId('rev'),
      courseId,
      rating: Number(rating),
      text: text.trim(),
      userId,
      author,
      date: new Date().toISOString(),
    }
    const next = [review, ...readList(KEYS.reviews)]
    writeList(KEYS.reviews, next)
    setUserReviews(next)
    return review
  }, [])

  // دوره‌ها همراه با امتیاز میانگین به‌روز
  const coursesWithRating = useMemo(
    () =>
      COURSES.map((c) => {
        const { avg, count } = averageRating(c, reviews)
        return { ...c, avgRating: avg, ratingCount: count }
      }),
    [reviews],
  )

  const value = useMemo(() => ({ reviews, addReview, courses: coursesWithRating }), [reviews, addReview, coursesWithRating])
  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>
}

export function useReviews() {
  const ctx = useContext(ReviewsContext)
  if (!ctx) throw new Error('useReviews must be used inside ReviewsProvider')
  return ctx
}
