import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import {
  PASSWORD_MIN_LENGTH,
  isValid,
  validateEmail,
  validatePassword,
  validatePasswordConfirm,
} from '../utils/validation'
import { faNumber } from '../utils/format'

const EMPTY = { email: '', password: '', confirm: '' }

function validate(mode, values) {
  const errors = {
    email: validateEmail(values.email),
    password: validatePassword(values.password),
  }
  if (mode === 'signup') errors.confirm = validatePasswordConfirm(values.password, values.confirm)
  return errors
}

export default function Login() {
  const { user, login, signup } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const mode = params.get('mode') === 'signup' ? 'signup' : 'login'

  const [values, setValues] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  // بعد از ورود به صفحه‌ای که کاربر قبلاً می‌خواست برمی‌گردیم
  const redirectTo = location.state?.from || '/profile'
  if (user) return <Navigate to={redirectTo} replace />

  const errors = validate(mode, values)
  const show = (field) => submitted || touched[field]

  function switchMode(next) {
    setParams(next === 'signup' ? { mode: 'signup' } : {}, { replace: true, state: location.state })
    setValues(EMPTY)
    setTouched({})
    setSubmitted(false)
    setFormError('')
  }

  function onChange(e) {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }))
    setFormError('')
  }

  function onBlur(e) {
    setTouched((t) => ({ ...t, [e.target.name]: true }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setSubmitted(true)
    // فرم بدون اعتبارسنجی موفق ارسال نمی‌شود
    if (!isValid(errors)) return
    setBusy(true)
    const result = mode === 'signup' ? await signup(values.email, values.password) : await login(values.email, values.password)
    setBusy(false)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-7 col-lg-5">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4">
              <ul className="nav nav-pills nav-fill mb-4" role="tablist">
                <li className="nav-item" role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    className={`nav-link ${mode === 'login' ? 'active' : ''}`}
                    onClick={() => switchMode('login')}
                  >
                    ورود
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    className={`nav-link ${mode === 'signup' ? 'active' : ''}`}
                    onClick={() => switchMode('signup')}
                  >
                    ثبت‌نام
                  </button>
                </li>
              </ul>

              <h1 className="h4 fw-bold mb-3">{mode === 'signup' ? 'ساخت حساب کاربری' : 'ورود به حساب'}</h1>
              {location.state?.from && (
                <div className="alert alert-info small py-2">برای ادامه ابتدا وارد حساب خود شوید.</div>
              )}
              {formError && (
                <div className="alert alert-danger small py-2" role="alert">
                  {formError}
                </div>
              )}

              <form noValidate onSubmit={onSubmit}>
                <FormField
                  id="email"
                  label="ایمیل"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={values.email}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={errors.email}
                  show={show('email')}
                />
                <FormField
                  id="password"
                  label="رمز عبور"
                  type="password"
                  dir="ltr"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={values.password}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={errors.password}
                  show={show('password')}
                  hint={mode === 'signup' ? `حداقل ${faNumber(PASSWORD_MIN_LENGTH)} کاراکتر` : undefined}
                />
                {mode === 'signup' && (
                  <FormField
                    id="confirm"
                    label="تکرار رمز عبور"
                    type="password"
                    dir="ltr"
                    autoComplete="new-password"
                    value={values.confirm}
                    onChange={onChange}
                    onBlur={onBlur}
                    error={errors.confirm}
                    show={show('confirm')}
                  />
                )}
                <button type="submit" className="btn btn-primary w-100 mt-2" disabled={busy}>
                  {busy ? 'لطفاً صبر کنید…' : mode === 'signup' ? 'ثبت‌نام' : 'ورود'}
                </button>
              </form>

              <p className="text-center small text-muted mt-3 mb-0">
                {mode === 'signup' ? 'حساب دارید؟ ' : 'حساب ندارید؟ '}
                <button type="button" className="btn btn-link btn-sm p-0 align-baseline" onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}>
                  {mode === 'signup' ? 'وارد شوید' : 'ثبت‌نام کنید'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
