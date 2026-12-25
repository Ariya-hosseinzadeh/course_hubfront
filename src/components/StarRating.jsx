import { faNumber, formatRating } from '../utils/format'

// نمایش امتیاز با ستاره. اگر count داده شود، تعداد نظرها هم نشان داده می‌شود.
export default function StarRating({ value, count, size = '1rem' }) {
  const rounded = Math.round(value)
  return (
    <span className="star-rating d-inline-flex align-items-center gap-1" style={{ fontSize: size }}>
      <span aria-hidden="true" className="text-warning">
        {'★'.repeat(rounded)}
        <span className="text-secondary opacity-50">{'★'.repeat(5 - rounded)}</span>
      </span>
      <span className="visually-hidden">امتیاز {formatRating(value)} از ۵</span>
      <span className="small fw-semibold" aria-hidden="true">{formatRating(value)}</span>
      {count !== undefined && <span className="small text-muted">({faNumber(count)} نظر)</span>}
    </span>
  )
}
