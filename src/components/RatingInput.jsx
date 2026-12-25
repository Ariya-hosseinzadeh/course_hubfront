import { useState } from 'react'
import { faNumber } from '../utils/format'
import { RATING_LABELS } from '../utils/reviews'

// انتخاب امتیاز ۱ تا ۵ با ستاره.
// پشت هر ستاره یک دکمه‌ی رادیویی است، پس با کیبورد (Tab و جهت‌نماها) هم کار می‌کند.
export default function RatingInput({ id, value, onChange, onBlur, error, show }) {
  const [hover, setHover] = useState(0)
  const selected = Number(value) || 0
  const current = hover || selected
  const invalid = show && !!error

  return (
    <fieldset className="mb-3" aria-describedby={invalid ? `${id}-error` : undefined}>
      <legend className="form-label fs-6 mb-1">امتیاز شما</legend>
      <div className="d-flex align-items-center flex-wrap gap-2">
        <div className={`rating-input ${invalid ? 'is-invalid' : ''}`} onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className={`rating-star ${n <= current ? 'active' : ''}`} onMouseEnter={() => setHover(n)}>
              <input
                type="radio"
                className="visually-hidden"
                id={`${id}-${n}`}
                name={id}
                value={n}
                checked={selected === n}
                onChange={() => onChange(String(n))}
                onBlur={onBlur}
              />
              <span aria-hidden="true">★</span>
              <span className="visually-hidden">
                {faNumber(n)} از ۵ ({RATING_LABELS[n]})
              </span>
            </label>
          ))}
        </div>
        <span className="small text-muted" aria-live="polite">
          {current ? `${faNumber(current)} از ۵: ${RATING_LABELS[current]}` : 'هنوز انتخاب نشده'}
        </span>
      </div>
      {invalid && (
        <div id={`${id}-error`} className="invalid-feedback d-block">
          {error}
        </div>
      )}
    </fieldset>
  )
}
