import { useState } from 'react'
import { Link } from 'react-router-dom'
import FormField from '../components/FormField'
import { displayName, useAuth } from '../context/AuthContext'
import { faDigits, faNumber, formatDate, formatPrice } from '../utils/format'
import { getUserReservations, getUserTransactions } from '../utils/storage'
import { isValid, normalizePhone, validateName, validatePhone } from '../utils/validation'

// صفحه‌ی پروفایل: فقط بعد از ورود باز می‌شود (ProtectedRoute در App.jsx).
export default function Profile() {
  const { user } = useAuth()
  // رزروها و تراکنش‌ها فقط در صفحه‌ی دوره اضافه می‌شوند، پس یک بار خواندن هنگام باز شدن صفحه کافی است.
  const [reservations] = useState(() => getUserReservations(user.id))
  const [transactions] = useState(() => getUserTransactions(user.id))

  return (
    <div className="container py-4">
      <h1 className="h3 fw-bold mb-4">پروفایل من</h1>
      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <PersonalInfo />
        </div>
        <div className="col-12 col-lg-8">
          <ReservationsTable reservations={reservations} />
          <TransactionsTable transactions={transactions} />
        </div>
      </div>
    </div>
  )
}

function PersonalInfo() {
  const { user, updateProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [values, setValues] = useState({ name: '', phone: '' })
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [saved, setSaved] = useState(false)

  const errors = {
    name: validateName(values.name),
    phone: validatePhone(values.phone),
  }
  const show = (f) => submitted || touched[f]

  function startEdit() {
    setValues({ name: user.name || '', phone: user.phone ? faDigits(user.phone) : '' })
    setTouched({})
    setSubmitted(false)
    setSaved(false)
    setEditing(true)
  }

  function onChange(e) {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }))
  }

  function onBlur(e) {
    setTouched((t) => ({ ...t, [e.target.name]: true }))
  }

  function onSubmit(e) {
    e.preventDefault()
    setSubmitted(true)
    if (!isValid(errors)) return
    updateProfile({ name: values.name.trim(), phone: normalizePhone(values.phone) })
    setEditing(false)
    setSaved(true)
  }

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body p-4">
        <div className="text-center mb-3">
          <div className="profile-avatar mx-auto mb-2" aria-hidden="true">
            {displayName(user).charAt(0).toUpperCase()}
          </div>
          <h2 className="h5 fw-bold mb-0">{displayName(user)}</h2>
          <small className="text-muted">عضو از {formatDate(user.createdAt)}</small>
        </div>

        {saved && (
          <div className="alert alert-success py-2 small" role="status">
            اطلاعات شما ذخیره شد.
          </div>
        )}

        {editing ? (
          <form noValidate onSubmit={onSubmit} aria-label="ویرایش اطلاعات شخصی">
            <FormField
              id="name"
              label="نام و نام خانوادگی"
              autoComplete="name"
              value={values.name}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.name}
              show={show('name')}
            />
            <FormField
              id="phone"
              label="شماره تماس (اختیاری)"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="09123456789"
              value={values.phone}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.phone}
              show={show('phone')}
            />
            <div className="mb-3">
              <label htmlFor="email-readonly" className="form-label">
                ایمیل
              </label>
              <input id="email-readonly" className="form-control" dir="ltr" value={user.email} readOnly disabled />
              <div className="form-text">ایمیل برای ورود استفاده می‌شود و قابل تغییر نیست.</div>
            </div>
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary flex-grow-1">
                ذخیره
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => setEditing(false)}>
                انصراف
              </button>
            </div>
          </form>
        ) : (
          <>
            <dl className="mb-3 profile-info">
              <dt>نام</dt>
              <dd>{user.name || <span className="text-muted">ثبت نشده</span>}</dd>
              <dt>ایمیل</dt>
              <dd>
                <span dir="ltr">{user.email}</span>
              </dd>
              <dt>شماره تماس</dt>
              <dd>{user.phone ? <span dir="ltr">{faDigits(user.phone)}</span> : <span className="text-muted">ثبت نشده</span>}</dd>
            </dl>
            <button type="button" className="btn btn-outline-primary w-100" onClick={startEdit}>
              ✏️ ویرایش اطلاعات
            </button>
          </>
        )}
      </div>
    </div>
  )
}

// «کارت بانکی تستی (**** 0006)»: بخش انگلیسی جدا و چپ‌به‌راست نمایش داده می‌شود
// تا پرانتز و ستاره‌ها در متن راست‌به‌چپ جابه‌جا نشوند.
function PaymentMethod({ method }) {
  const match = /^(.*?)\s*\((\*{4} \d{4})\)$/.exec(method || '')
  if (!match) return method
  return (
    <>
      {match[1]} <span dir="ltr">({match[2]})</span>
    </>
  )
}

function EmptyState({ text }) {
  return (
    <div className="text-center py-4">
      <p className="text-muted mb-3">{text}</p>
      <Link to="/search" className="btn btn-sm btn-primary">
        دیدن دوره‌ها
      </Link>
    </div>
  )
}

function ReservationsTable({ reservations }) {
  return (
    <section className="card border-0 shadow-sm mb-4" aria-labelledby="reservations-title">
      <div className="card-body p-4">
        <h2 id="reservations-title" className="h5 fw-bold mb-3">
          رزروهای من <span className="badge text-bg-light">{faNumber(reservations.length)}</span>
        </h2>
        {reservations.length === 0 ? (
          <EmptyState text="هنوز رزروی ندارید." />
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0" id="reservations-table">
              <thead className="table-light text-nowrap">
                <tr>
                  <th scope="col">نام دوره</th>
                  <th scope="col">تاریخ ثبت‌نام</th>
                  <th scope="col">صندلی</th>
                  <th scope="col">مبلغ</th>
                  <th scope="col">وضعیت پرداخت</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((r) => (
                  <tr key={r.id}>
                    <td className="text-nowrap">
                      <Link to={`/course/${r.courseId}`}>{r.courseTitle}</Link>
                    </td>
                    <td className="text-nowrap">{formatDate(r.date)}</td>
                    <td>{faNumber(r.seats)}</td>
                    <td className="text-nowrap">{formatPrice(r.amount)}</td>
                    <td>
                      <span className="badge text-bg-success">{r.paymentStatus}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

function TransactionsTable({ transactions }) {
  return (
    <section className="card border-0 shadow-sm" aria-labelledby="transactions-title">
      <div className="card-body p-4">
        <h2 id="transactions-title" className="h5 fw-bold mb-3">
          تراکنش‌ها <span className="badge text-bg-light">{faNumber(transactions.length)}</span>
        </h2>
        {transactions.length === 0 ? (
          <EmptyState text="هنوز تراکنشی ثبت نشده است." />
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0" id="transactions-table">
              <thead className="table-light text-nowrap">
                <tr>
                  <th scope="col">تاریخ</th>
                  <th scope="col">بابت</th>
                  <th scope="col">مبلغ</th>
                  <th scope="col">وضعیت</th>
                  <th scope="col">روش پرداخت</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="text-nowrap">{formatDate(t.date)}</td>
                    <td className="text-nowrap">{t.courseTitle}</td>
                    <td className="text-nowrap">{formatPrice(t.amount)}</td>
                    <td>
                      <span className="badge text-bg-success">{t.status}</span>
                    </td>
                    <td className="text-nowrap small">
                      <PaymentMethod method={t.method} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
