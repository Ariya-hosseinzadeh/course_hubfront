import { useMemo, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import FormField from '../components/FormField'
import RatingInput from '../components/RatingInput'
import StarRating from '../components/StarRating'
import { displayName, useAuth } from '../context/AuthContext'
import { useReviews } from '../context/ReviewsContext'
import { faNumber, formatDate } from '../utils/format'
import { filterReviewsByCourse } from '../utils/reviews'
import {
  MESSAGE_MAX_LENGTH,
  isValid,
  validateRating,
  validateReviewCourse,
  validateReviewText,
} from '../utils/validation'

// صفحه‌ی نقد و بررسی: فرم ثبت نظر + فهرست نظرها با فیلتر دوره.
// دوره‌ی فیلتر در آدرس نگه داشته می‌شود (/reviews?course=react-basics) تا از صفحه‌ی دوره مستقیم به آن برسیم.
export default function Reviews() {
  const { courses, reviews, addReview } = useReviews()
  const [params, setParams] = useSearchParams()
  const [lastAddedId, setLastAddedId] = useState(null)

  const param = params.get('course') || ''
  const filter = courses.some((c) => c.id === param) ? param : ''
  const titles = useMemo(() => Object.fromEntries(courses.map((c) => [c.id, c.title])), [courses])
  const visible = filterReviewsByCourse(reviews, filter)

  function changeFilter(courseId) {
    setParams(courseId ? { course: courseId } : {}, { replace: true })
  }

  function handleAdded(review) {
    setLastAddedId(review.id)
    // اگر فیلتر روی دوره‌ی دیگری است، فیلتر را روی همین دوره می‌بریم تا نظر تازه دیده شود.
    if (filter && filter !== review.courseId) changeFilter(review.courseId)
  }

  return (
    <div className="container py-4">
      <h1 className="h3 fw-bold mb-1">نقد و بررسی دوره‌ها</h1>
      <p className="text-muted mb-4">تجربه‌ی خود را از دوره‌ها بنویسید و نظر دیگران را بخوانید.</p>

      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <ReviewForm courses={courses} initialCourse={filter} titles={titles} addReview={addReview} onAdded={handleAdded} />
        </div>

        <div className="col-12 col-lg-7">
          <section aria-labelledby="reviews-list-title">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h2 id="reviews-list-title" className="h5 fw-bold mb-0">
                نظرهای کاربران <span className="badge text-bg-light">{faNumber(visible.length)}</span>
              </h2>
              <div className="reviews-filter">
                <label htmlFor="review-filter" className="visually-hidden">
                  فیلتر بر اساس دوره
                </label>
                <select
                  id="review-filter"
                  className="form-select form-select-sm"
                  value={filter}
                  onChange={(e) => changeFilter(e.target.value)}
                >
                  <option value="">همه‌ی دوره‌ها</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {visible.length === 0 ? (
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5">
                  <div className="display-6 mb-2" aria-hidden="true">
                    💬
                  </div>
                  <p className="text-muted mb-3">هنوز نظری برای این دوره ثبت نشده است. اولین نفر باشید!</p>
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => changeFilter('')}>
                    دیدن همه‌ی نظرها
                  </button>
                </div>
              </div>
            ) : (
              <ul className="list-unstyled d-grid gap-3 mb-0" id="reviews-list">
                {visible.map((r) => (
                  <li key={r.id}>
                    <ReviewItem review={r} title={titles[r.courseId]} isNew={r.id === lastAddedId} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

// هر نظر یک لینک به صفحه‌ی جزئیات همان دوره است.
function ReviewItem({ review, title, isNew }) {
  return (
    <Link
      to={`/course/${review.courseId}`}
      className={`card review-card border-0 shadow-sm text-reset text-decoration-none ${isNew ? 'review-new' : ''}`}
    >
      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-1">
          <span className="fw-bold text-primary">{title ?? 'دوره‌ی نامشخص'}</span>
          <StarRating value={review.rating} size="0.9rem" />
        </div>
        <div className="small text-muted mb-2">
          {review.author} · {formatDate(review.date)}
          {isNew && <span className="badge text-bg-success ms-2">نظر شما</span>}
        </div>
        <p className="mb-2 review-text">{review.text}</p>
        <span className="small text-primary">مشاهده‌ی دوره ←</span>
      </div>
    </Link>
  )
}

function ReviewForm({ courses, initialCourse, titles, addReview, onAdded }) {
  const { user } = useAuth()
  const location = useLocation()
  const empty = { course: initialCourse, rating: '', text: '' }
  const [values, setValues] = useState(empty)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [success, setSuccess] = useState('')

  if (!user) {
    return (
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4 text-center">
          <h2 className="h5 fw-bold mb-2">ثبت نظر</h2>
          <p className="text-muted mb-3">برای نوشتن نظر ابتدا وارد حساب خود شوید.</p>
          <Link
            to="/login"
            state={{ from: location.pathname + location.search }}
            className="btn btn-primary w-100"
          >
            ورود / ثبت‌نام
          </Link>
        </div>
      </div>
    )
  }

  const errors = {
    course: validateReviewCourse(values.course, courses),
    rating: validateRating(values.rating),
    text: validateReviewText(values.text),
  }
  const show = (field) => submitted || touched[field]
  const textLength = values.text.trim().length

  function setField(name, value) {
    setValues((v) => ({ ...v, [name]: value }))
    setSuccess('')
  }

  function touch(name) {
    setTouched((t) => ({ ...t, [name]: true }))
  }

  function onSubmit(e) {
    e.preventDefault()
    setSubmitted(true)
    if (!isValid(errors)) return
    const review = addReview({
      courseId: values.course,
      rating: values.rating,
      text: values.text,
      userId: user.id,
      author: displayName(user),
    })
    setSuccess(`نظر شما برای «${titles[values.course]}» ثبت شد. ممنون!`)
    setValues({ course: values.course, rating: '', text: '' })
    setTouched({})
    setSubmitted(false)
    onAdded(review)
  }

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body p-4">
        <h2 className="h5 fw-bold mb-3">ثبت نظر</h2>

        {success && (
          <div className="alert alert-success py-2" role="status">
            {success}
          </div>
        )}

        <form noValidate onSubmit={onSubmit} id="review-form">
          <FormField
            id="course"
            as="select"
            label="دوره"
            value={values.course}
            error={errors.course}
            show={show('course')}
            onChange={(e) => setField('course', e.target.value)}
            onBlur={() => touch('course')}
          >
            <option value="">یک دوره انتخاب کنید…</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </FormField>

          <RatingInput
            id="rating"
            value={values.rating}
            error={errors.rating}
            show={show('rating')}
            onChange={(v) => {
              setField('rating', v)
              touch('rating')
            }}
          />

          <FormField
            id="text"
            as="textarea"
            rows={5}
            label="متن نظر"
            placeholder="مثلاً: توضیحات مدرس روشن بود و تمرین‌ها کمک کرد…"
            value={values.text}
            error={errors.text}
            show={show('text')}
            hint={`${faNumber(textLength)} از ${faNumber(MESSAGE_MAX_LENGTH)} کاراکتر (حداقل ۱۰)`}
            onChange={(e) => setField('text', e.target.value)}
            onBlur={() => touch('text')}
          />

          <button type="submit" className="btn btn-primary w-100">
            ثبت نظر
          </button>
        </form>
      </div>
    </div>
  )
}
