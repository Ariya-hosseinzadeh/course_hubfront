import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

// منوی بالای همه‌ی صفحه‌ها
const LINKS = [
  { to: '/', title: 'خانه', end: true },
  { to: '/search', title: 'دوره‌ها' },
  { to: '/reviews', title: 'نقد و بررسی' },
  { to: '/support', title: 'پشتیبانی' },
]

export default function Navbar() {
  // باز و بسته شدن منو در موبایل با state ری‌اکت (بدون نیاز به JS بوت‌استرپ)
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold text-primary d-flex align-items-center gap-2" to="/" onClick={close}>
          <img src="./favicon.svg" alt="" width="32" height="32" />
          CourseHub
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="mainNav"
          aria-expanded={open}
          aria-label="باز کردن منو"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse ${open ? 'show' : ''}`} id="mainNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {LINKS.map((l) => (
              <li className="nav-item" key={l.to}>
                <NavLink className="nav-link" to={l.to} end={l.end} onClick={close}>
                  {l.title}
                </NavLink>
              </li>
            ))}
          </ul>
          {/* در بخش ۲ (ورود و ثبت‌نام) این دکمه‌ها به وضعیت ورود کاربر وصل می‌شوند */}
          <div className="d-flex flex-column flex-lg-row gap-2 pb-2 pb-lg-0">
            <Link className="btn btn-outline-primary" to="/login" onClick={close}>
              ورود
            </Link>
            <Link className="btn btn-primary" to="/login?mode=signup" onClick={close}>
              ثبت‌نام
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
