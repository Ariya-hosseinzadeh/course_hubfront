import { Link } from 'react-router-dom'

// برای آدرس‌هایی که هیچ صفحه‌ای ندارند
export default function NotFound() {
  return (
    <div className="container py-5 text-center">
      <p className="display-1 fw-bold text-primary mb-0">۴۰۴</p>
      <h1 className="h4 mb-3">صفحه‌ای که دنبالش بودید پیدا نشد</h1>
      <Link to="/" className="btn btn-primary">
        بازگشت به خانه
      </Link>
    </div>
  )
}
