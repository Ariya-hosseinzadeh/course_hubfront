import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CourseCard from '../components/CourseCard'
import StarRating from '../components/StarRating'
import { useAuth } from '../context/AuthContext'
import { useReviews } from '../context/ReviewsContext'
import { CATEGORIES, getCourse } from '../data/courses'
import { faNumber, formatDate } from '../utils/format'

const TOP_REVIEWS_COUNT = 3

export default function Home() {
  const { user } = useAuth()
  const { courses, reviews } = useReviews()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')

  // پیشنهادهای ویژه: دوره‌هایی که تخفیف دارند
  const offers = courses.filter((c) => c.originalPrice > c.price)

  // نظرهای برتر: بیشترین امتیاز، و بین امتیازهای برابر جدیدترین
  const topReviews = [...reviews]
    .sort((a, b) => b.rating - a.rating || new Date(b.date) - new Date(a.date))
    .slice(0, TOP_REVIEWS_COUNT)

  // تعداد دوره‌های هر دسته برای نمایش روی کارت دسته‌بندی
  const countByCategory = (id) => courses.filter((c) => c.category === id).length

  // جستجو کاربر را به صفحه‌ی جستجو با متن و دسته‌ی انتخاب‌شده می‌برد
  function onSearch(e) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (category) params.set('category', category)
    const qs = params.toString()
    navigate(qs ? `/search?${qs}` : '/search')
  }

  return (
    <>
      {/* بخش بالای صفحه با نوار جستجو */}
      <section className="hero text-white py-5">
        <div className="container py-lg-4">
          <div className="row justify-content-center text-center">
            <div className="col-12 col-lg-9">
              <h1 className="fw-bold display-6 mb-3">یادگیری را از همین امروز شروع کنید</h1>
              <p className="lead opacity-75 mb-4">
                {faNumber(courses.length)} دوره در برنامه‌نویسی، طراحی، مارکتینگ و موضوعات دیگر
              </p>
              <form className="search-box bg-white rounded-4 p-2 shadow" role="search" onSubmit={onSearch}>
                <div className="row g-2">
                  <div className="col-12 col-md-6">
                    <label htmlFor="home-q" className="visually-hidden">
                      متن جستجو
                    </label>
                    <input
                      id="home-q"
                      type="search"
                      className="form-control form-control-lg border-0"
                      placeholder="نام دوره یا مدرس را جستجو کنید…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <div className="col-12 col-md-3">
                    <label htmlFor="home-cat" className="visually-hidden">
                      دسته‌بندی
                    </label>
                    <select
                      id="home-cat"
                      className="form-select form-select-lg border-0 bg-light"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="">همه‌ی دسته‌ها</option>
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-12 col-md-3 d-grid">
                    <button type="submit" className="btn btn-primary btn-lg">
                      جستجو
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {/* دسترسی سریع */}
        <section className="quick-links row g-3 position-relative" aria-label="دسترسی سریع">
          {[
            // کاربر واردشده به ورود نیاز ندارد؛ به‌جایش لینک ثبت نظر نشان داده می‌شود
            user
              ? { to: '/reviews', icon: '✍️', title: 'ثبت نظر', text: 'تجربه‌ی خود از دوره‌ها را بنویسید' }
              : { to: '/login', icon: '🔑', title: 'ورود / ثبت‌نام', text: 'به حساب خود وارد شوید' },
            { to: '/support', icon: '💬', title: 'پشتیبانی', text: 'سؤال دارید؟ با ما در تماس باشید' },
            { to: '/profile', icon: '👤', title: 'مشاهده پروفایل', text: 'اطلاعات، رزروها و تراکنش‌ها' },
          ].map((l) => (
            <div className="col-12 col-md-4" key={l.title}>
              <Link to={l.to} className="card border-0 shadow-sm h-100 text-decoration-none hover-lift">
                <div className="card-body d-flex align-items-center gap-3">
                  <span className="fs-2" aria-hidden="true">
                    {l.icon}
                  </span>
                  <div>
                    <div className="fw-bold text-body">{l.title}</div>
                    <small className="text-muted">{l.text}</small>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </section>

        {/* پیشنهادهای ویژه */}
        <section className="mt-5" aria-labelledby="offers-title">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 id="offers-title" className="h4 fw-bold mb-0">
              🔥 پیشنهادهای ویژه
            </h2>
            <Link to="/search" className="btn btn-sm btn-outline-primary">
              همه‌ی دوره‌ها
            </Link>
          </div>
          <div className="row g-4">
            {offers.map((c) => (
              <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={c.id}>
                <CourseCard course={c} />
              </div>
            ))}
          </div>
        </section>

        {/* دسته‌بندی‌های محبوب */}
        <section className="mt-5" aria-labelledby="cats-title">
          <h2 id="cats-title" className="h4 fw-bold mb-3">
            دسته‌بندی‌های محبوب
          </h2>
          <div className="row g-3">
            {CATEGORIES.map((cat) => (
              <div className="col-6 col-md-4 col-lg" key={cat.id}>
                <Link
                  to={`/search?category=${cat.id}`}
                  className="category-card card border-0 text-white text-decoration-none h-100 hover-lift"
                  style={{ background: `linear-gradient(135deg, ${cat.color[0]}, ${cat.color[1]})` }}
                >
                  <div className="card-body text-center py-4">
                    <div className="display-5 mb-2" aria-hidden="true">
                      {cat.icon}
                    </div>
                    <div className="fw-bold">{cat.title}</div>
                    <small className="opacity-75">{faNumber(countByCategory(cat.id))} دوره</small>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* نقد و بررسی‌های برتر */}
        <section className="mt-5" aria-labelledby="reviews-title">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 id="reviews-title" className="h4 fw-bold mb-0">
              نظرهای برتر کاربران
            </h2>
            <Link to="/reviews" className="btn btn-sm btn-outline-primary">
              همه‌ی نظرها
            </Link>
          </div>
          <div className="row g-4">
            {topReviews.map((r) => {
              const course = getCourse(r.courseId)
              return (
                <div className="col-12 col-md-4" key={r.id}>
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body d-flex flex-column">
                      <StarRating value={r.rating} size="0.9rem" />
                      <p className="mt-2 mb-3 flex-grow-1">«{r.text}»</p>
                      <div className="d-flex justify-content-between align-items-center small">
                        <span className="fw-semibold">{r.author}</span>
                        <span className="text-muted">{formatDate(r.date)}</span>
                      </div>
                      {course && (
                        <Link to={`/course/${course.id}`} className="small mt-2 stretched-link">
                          دوره: {course.title}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </>
  )
}
