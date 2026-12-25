import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import CourseCover from '../components/CourseCover'
import FormField from '../components/FormField'
import StarRating from '../components/StarRating'
import { useAuth } from '../context/AuthContext'
import { useReviews } from '../context/ReviewsContext'
import { getCategory } from '../data/courses'
import { discountPercent, faNumber, formatDate, formatPrice } from '../utils/format'
import { addReservation, reservedSeats } from '../utils/storage'
import {
  MAX_SEATS,
  cardDigits,
  formatCardNumber,
  isValid,
  toEnglishDigits,
  validateCardNumber,
  validateName,
  validateSeats,
} from '../utils/validation'

// شماره کارت تستی که الگوریتم Luhn را پاس می‌کند (کارت واقعی نیست).
const TEST_CARD = '6037 9900 0000 0006'

export default function CourseDetails() {
  const { id } = useParams()
  // key باعث می‌شود با رفتن به دوره‌ی دیگر، فرم و پیام‌ها از نو شروع شوند.
  return <CourseDetailsInner key={id} id={id} />
}

function CourseDetailsInner({ id }) {
  const { courses, reviews } = useReviews()
  const course = courses.find((c) => c.id === id)

  if (!course) {
    return (
      <div className="container py-5 text-center">
        <div className="display-6 mb-3" aria-hidden="true">
          🤔
        </div>
        <h1 className="h4 fw-bold">این دوره پیدا نشد</h1>
        <p className="text-muted">ممکن است آدرس اشتباه باشد یا دوره حذف شده باشد.</p>
        <Link to="/search" className="btn btn-primary">
          دیدن همه‌ی دوره‌ها
        </Link>
      </div>
    )
  }

  const category = getCategory(course.category)
  const discount = discountPercent(course)
  const courseReviews = reviews.filter((r) => r.courseId === course.id)

  return (
    <div className="container py-4">
      <nav aria-label="مسیر صفحه" className="mb-3">
        <ol className="breadcrumb small mb-0">
          <li className="breadcrumb-item">
            <Link to="/">خانه</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to={`/search?category=${course.category}`}>{category?.title}</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {course.title}
          </li>
        </ol>
      </nav>

      <div className="row g-4">
        {/* اطلاعات کامل دوره */}
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm overflow-hidden">
            <CourseCover course={course} height={260} />
            <div className="card-body p-4">
              <div className="d-flex flex-wrap gap-2 mb-2">
                <span className="badge text-bg-primary">{category?.title}</span>
                <span className="badge text-bg-light">{course.level}</span>
                <span className="badge text-bg-light">زبان: {course.language}</span>
                {discount > 0 && <span className="badge text-bg-danger">{faNumber(discount)}٪ تخفیف</span>}
              </div>
              <h1 className="h3 fw-bold mb-2">{course.title}</h1>
              <StarRating value={course.avgRating} count={course.ratingCount} size="1.1rem" />
              <p className="mt-3 mb-4 lh-lg">{course.description}</p>

              <dl className="row g-3 mb-0 course-facts">
                <div className="col-6 col-md-3">
                  <dt className="small text-muted fw-normal">مدرس</dt>
                  <dd className="fw-semibold mb-0">{course.instructor}</dd>
                </div>
                <div className="col-6 col-md-3">
                  <dt className="small text-muted fw-normal">مدت‌زمان</dt>
                  <dd className="fw-semibold mb-0">{faNumber(course.durationHours)} ساعت</dd>
                </div>
                <div className="col-6 col-md-3">
                  <dt className="small text-muted fw-normal">قیمت</dt>
                  <dd className="fw-semibold mb-0 text-primary">
                    {formatPrice(course.price)}
                    {discount > 0 && (
                      <div className="small text-muted text-decoration-line-through fw-normal">
                        {formatPrice(course.originalPrice)}
                      </div>
                    )}
                  </dd>
                </div>
                <div className="col-6 col-md-3">
                  <dt className="small text-muted fw-normal">ظرفیت کل</dt>
                  <dd className="fw-semibold mb-0">{faNumber(course.capacity)} نفر</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* فرم رزرو */}
        <div className="col-12 col-lg-5">
          <ReservationCard course={course} />
        </div>
      </div>

      {/* نظرهای همین دوره */}
      <section className="mt-5" aria-labelledby="course-reviews">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 id="course-reviews" className="h5 fw-bold mb-0">
            نظرهای کاربران ({faNumber(courseReviews.length)})
          </h2>
          <Link to={`/reviews?course=${course.id}`} className="btn btn-sm btn-outline-primary">
            ثبت نظر
          </Link>
        </div>
        {courseReviews.length === 0 ? (
          <p className="text-muted">هنوز نظری برای این دوره ثبت نشده است.</p>
        ) : (
          <div className="row g-3">
            {courseReviews.map((r) => (
              <div className="col-12 col-md-6" key={r.id}>
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <strong>{r.author}</strong>
                      <small className="text-muted">{formatDate(r.date)}</small>
                    </div>
                    <StarRating value={r.rating} size="0.9rem" />
                    <p className="mb-0 mt-2">{r.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function ReservationCard({ course }) {
  const { user } = useAuth()
  const location = useLocation()
  const [taken, setTaken] = useState(() => reservedSeats(course.id))
  const available = Math.max(0, course.capacity - taken)

  const empty = { fullName: user?.name ?? '', card: '', seats: '1' }
  const [values, setValues] = useState(empty)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [success, setSuccess] = useState(null) // خلاصه‌ی آخرین رزرو موفق

  if (!user) {
    return (
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4 text-center">
          <h2 className="h5 fw-bold mb-2">رزرو دوره</h2>
          <p className="text-muted mb-3">برای رزرو این دوره ابتدا وارد حساب خود شوید.</p>
          <p className="small mb-3">
            صندلی خالی: <strong>{faNumber(available)}</strong> از {faNumber(course.capacity)}
          </p>
          <Link to="/login" state={{ from: location.pathname }} className="btn btn-primary w-100">
            ورود / ثبت‌نام برای رزرو
          </Link>
        </div>
      </div>
    )
  }

  const errors = {
    fullName: validateName(values.fullName),
    card: validateCardNumber(values.card),
    seats: validateSeats(values.seats, available),
  }
  const show = (f) => submitted || touched[f]
  const seatsNumber = Number(toEnglishDigits(values.seats))
  const total = !errors.seats ? course.price * seatsNumber : null

  function onChange(e) {
    const { name, value } = e.target
    // شماره کارت هنگام تایپ چهار رقم چهار رقم جدا می‌شود
    setValues((v) => ({ ...v, [name]: name === 'card' ? formatCardNumber(value) : value }))
    setSuccess(null)
  }

  function onBlur(e) {
    setTouched((t) => ({ ...t, [e.target.name]: true }))
  }

  function onSubmit(e) {
    e.preventDefault()
    setSubmitted(true)
    if (!isValid(errors)) return
    const reservation = addReservation({
      userId: user.id,
      course,
      fullName: values.fullName.trim(),
      cardNumber: cardDigits(values.card),
      seats: seatsNumber,
    })
    setTaken(reservedSeats(course.id))
    setSuccess(reservation)
    setValues((v) => ({ ...v, card: '', seats: '1' }))
    setTouched({})
    setSubmitted(false)
  }

  const full = available === 0

  return (
    <div className="card border-0 shadow-sm reservation-card">
      <div className="card-body p-4">
        <h2 className="h5 fw-bold mb-1">رزرو دوره</h2>
        <p className="small text-muted mb-3">
          صندلی خالی: <strong className={full ? 'text-danger' : 'text-success'}>{faNumber(available)}</strong> از{' '}
          {faNumber(course.capacity)}
        </p>

        {success && (
          <div className="alert alert-success" role="status">
            <div className="fw-bold mb-1">✅ رزرو با موفقیت انجام شد.</div>
            <div className="small">
              {faNumber(success.seats)} صندلی برای «{success.courseTitle}»، مبلغ {formatPrice(success.amount)}، با
              کارت <span dir="ltr">**** {success.cardLast4}</span>
            </div>
            <Link to="/profile" className="alert-link small">
              مشاهده در پروفایل
            </Link>
          </div>
        )}

        {full ? (
          <div className="alert alert-warning mb-0">ظرفیت این دوره تکمیل شده است.</div>
        ) : (
          <form noValidate onSubmit={onSubmit}>
            <FormField
              id="fullName"
              label="نام و نام خانوادگی"
              autoComplete="name"
              value={values.fullName}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.fullName}
              show={show('fullName')}
            />
            <FormField
              id="card"
              label="شماره کارت تستی"
              inputMode="numeric"
              autoComplete="off"
              dir="ltr"
              placeholder="0000 0000 0000 0000"
              maxLength={19}
              value={values.card}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.card}
              show={show('card')}
              hint={
                <>
                  پرداخت واقعی انجام نمی‌شود. برای تست: <span dir="ltr">{TEST_CARD}</span>
                </>
              }
            />
            <FormField
              id="seats"
              label="تعداد صندلی"
              inputMode="numeric"
              dir="ltr"
              value={values.seats}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.seats}
              show={show('seats')}
              hint={`حداکثر ${faNumber(Math.min(MAX_SEATS, available))} صندلی در هر رزرو`}
            />

            <div className="d-flex justify-content-between align-items-center border-top pt-3 mb-3">
              <span className="text-muted">مبلغ کل</span>
              <strong className="fs-5 text-primary" id="total">
                {total !== null ? formatPrice(total) : '-'}
              </strong>
            </div>
            <button type="submit" className="btn btn-primary w-100 btn-lg">
              رزرو
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
