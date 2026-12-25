import { useState } from 'react'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import { isValid, validateEmail, validateMessage, validateName } from '../utils/validation'

// پرسش‌های متداول (نمونه)
const FAQ = [
  {
    q: 'چطور یک دوره را رزرو کنم؟',
    a: 'وارد حساب خود شوید، از صفحه‌ی دوره‌ها دوره‌ی موردنظر را باز کنید و فرم رزرو را با نام، شماره کارت تستی و تعداد صندلی پر کنید.',
  },
  {
    q: 'آیا پرداخت واقعی انجام می‌شود؟',
    a: 'خیر. این سایت نمونه‌ی تمرینی است و فقط شماره کارت تستی پذیرفته می‌شود. هیچ مبلغی پرداخت نمی‌شود.',
  },
  {
    q: 'رزروهای قبلی‌ام را کجا ببینم؟',
    a: 'در صفحه‌ی پروفایل، فهرست رزروها و تراکنش‌های شما نمایش داده می‌شود.',
  },
  {
    q: 'اطلاعات من کجا ذخیره می‌شود؟',
    a: 'همه‌ی اطلاعات فقط در حافظه‌ی همین مرورگر (LocalStorage) ذخیره می‌شود و به هیچ سروری ارسال نمی‌شود.',
  },
]

export default function Support() {
  const { user } = useAuth()
  const empty = { name: user?.name ?? '', email: user?.email ?? '', message: '' }
  const [values, setValues] = useState(empty)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [sent, setSent] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)

  const errors = {
    name: validateName(values.name),
    email: validateEmail(values.email),
    message: validateMessage(values.message),
  }
  const show = (f) => submitted || touched[f]

  function onChange(e) {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }))
    setSent(false)
  }

  function onSubmit(e) {
    e.preventDefault()
    setSubmitted(true)
    if (!isValid(errors)) return
    // سرور نداریم؛ فقط پیام موفقیت نشان داده و فرم خالی می‌شود.
    setSent(true)
    setValues({ ...empty, message: '' })
    setTouched({})
    setSubmitted(false)
  }

  return (
    <div className="container py-5">
      <h1 className="h3 fw-bold mb-4">پشتیبانی</h1>
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="h5 fw-bold mb-3">ارسال پیام</h2>
              {sent && (
                <div className="alert alert-success" role="status">
                  پیام شما ثبت شد. همکاران ما به‌زودی پاسخ می‌دهند.
                </div>
              )}
              <form noValidate onSubmit={onSubmit}>
                <div className="row">
                  <div className="col-12 col-md-6">
                    <FormField
                      id="name"
                      label="نام"
                      autoComplete="name"
                      value={values.name}
                      onChange={onChange}
                      onBlur={(e) => setTouched((t) => ({ ...t, [e.target.name]: true }))}
                      error={errors.name}
                      show={show('name')}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <FormField
                      id="email"
                      label="ایمیل"
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      value={values.email}
                      onChange={onChange}
                      onBlur={(e) => setTouched((t) => ({ ...t, [e.target.name]: true }))}
                      error={errors.email}
                      show={show('email')}
                    />
                  </div>
                </div>
                <FormField
                  id="message"
                  label="متن پیام"
                  as="textarea"
                  rows={5}
                  value={values.message}
                  onChange={onChange}
                  onBlur={(e) => setTouched((t) => ({ ...t, [e.target.name]: true }))}
                  error={errors.message}
                  show={show('message')}
                />
                <button type="submit" className="btn btn-primary px-4">
                  ارسال پیام
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h2 className="h5 fw-bold mb-3">راه‌های تماس</h2>
              <ul className="list-unstyled mb-0">
                <li className="mb-2">📧 support@coursehub.example</li>
                <li className="mb-2">☎️ ۰۲۱-۰۰۰۰۰۰۰۰ (نمونه)</li>
                <li>🕘 شنبه تا چهارشنبه، ساعت ۹ تا ۱۷</li>
              </ul>
            </div>
          </div>

          <h2 id="faq" className="h5 fw-bold mb-3">
            سؤالات متداول
          </h2>
          {/* آکاردئون بوت‌استرپ؛ باز و بسته شدن با state ری‌اکت */}
          <div className="accordion" id="faqAccordion">
            {FAQ.map((item, i) => (
              <div className="accordion-item" key={item.q}>
                <h3 className="accordion-header">
                  <button
                    type="button"
                    className={`accordion-button ${openFaq === i ? '' : 'collapsed'}`}
                    aria-expanded={openFaq === i}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  >
                    {item.q}
                  </button>
                </h3>
                <div id={`faq-${i}`} className={`accordion-collapse collapse ${openFaq === i ? 'show' : ''}`}>
                  <div className="accordion-body small">{item.a}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
