// ابزارهای کوچک صفحه‌ی نقد و بررسی

export const RATING_LABELS = { 1: 'ضعیف', 2: 'متوسط', 3: 'خوب', 4: 'خیلی خوب', 5: 'عالی' }

// نظرهای یک دوره؛ اگر courseId خالی باشد همه‌ی نظرها برمی‌گردد.
export function filterReviewsByCourse(reviews, courseId) {
  return courseId ? reviews.filter((r) => r.courseId === courseId) : reviews
}
