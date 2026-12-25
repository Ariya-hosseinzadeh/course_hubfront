// امتیاز نهایی دوره: میانگین وزنی امتیاز پایه‌ی دوره و امتیاز نظرهای ثبت‌شده برای آن.
export function averageRating(course, reviews) {
  const own = reviews.filter((r) => r.courseId === course.id)
  const total = course.rating * course.ratingCount + own.reduce((s, r) => s + Number(r.rating), 0)
  const count = course.ratingCount + own.length
  return { avg: count ? total / count : 0, count }
}
