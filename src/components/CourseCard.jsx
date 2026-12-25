import { Link } from 'react-router-dom'
import { getCategory } from '../data/courses'
import { discountPercent, faNumber, formatPrice } from '../utils/format'
import CourseCover from './CourseCover'
import StarRating from './StarRating'

export default function CourseCard({ course }) {
  const discount = discountPercent(course)
  return (
    <div className="card h-100 shadow-sm course-card border-0">
      <div className="position-relative">
        <CourseCover course={course} className="card-img-top" />
        {discount > 0 && (
          <span className="badge bg-danger position-absolute top-0 start-0 m-2">{faNumber(discount)}٪ تخفیف</span>
        )}
        <span className="badge bg-light text-dark position-absolute top-0 end-0 m-2">{course.level}</span>
      </div>
      <div className="card-body d-flex flex-column">
        <small className="text-muted mb-1">
          {getCategory(course.category)?.title} · {course.language}
        </small>
        <h5 className="card-title fs-6 fw-bold">{course.title}</h5>
        <p className="card-text small text-muted mb-2">مدرس: {course.instructor}</p>
        <StarRating value={course.avgRating ?? course.rating} count={course.ratingCount} size="0.9rem" />
        <div className="mt-auto pt-3 d-flex justify-content-between align-items-end">
          <div>
            {discount > 0 && (
              <div className="small text-muted text-decoration-line-through">{formatPrice(course.originalPrice)}</div>
            )}
            <div className="fw-bold text-primary">{formatPrice(course.price)}</div>
          </div>
          <Link to={`/course/${course.id}`} className="btn btn-sm btn-primary stretched-link">
            جزئیات و رزرو
          </Link>
        </div>
      </div>
    </div>
  )
}
