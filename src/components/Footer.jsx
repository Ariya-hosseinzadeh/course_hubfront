import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-dark text-light mt-5 pt-4 pb-3">
      <div className="container">
        <div className="row g-4">
          <div className="col-12 col-md-5">
            <h5 className="fw-bold">CourseHub</h5>
            <p className="text-white-50 small mb-0">
              جستجو، رزرو و نقد دوره‌های آموزشی در یک جا. این سایت نمونه‌ی تمرینی است و پرداخت واقعی انجام نمی‌شود.
            </p>
          </div>
          <div className="col-6 col-md-3">
            <h6 className="fw-bold">دسترسی سریع</h6>
            <ul className="list-unstyled small">
              <li><Link className="link-light" to="/search">همه‌ی دوره‌ها</Link></li>
              <li><Link className="link-light" to="/reviews">نقد و بررسی</Link></li>
              <li><Link className="link-light" to="/profile">پروفایل</Link></li>
            </ul>
          </div>
          <div className="col-6 col-md-4">
            <h6 className="fw-bold">پشتیبانی</h6>
            <ul className="list-unstyled small">
              <li><Link className="link-light" to="/support">تماس با ما</Link></li>
              <li><Link className="link-light" to="/support#faq">سؤالات متداول</Link></li>
            </ul>
          </div>
        </div>
        <hr className="border-secondary" />
        <p className="text-center text-white-50 small mb-0">© CourseHub - تمرین درس برنامه‌نویسی وب</p>
      </div>
    </footer>
  )
}
