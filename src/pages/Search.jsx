import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CourseCard from '../components/CourseCard'
import { useReviews } from '../context/ReviewsContext'
import { CATEGORIES, LANGUAGES, LEVELS } from '../data/courses'
import {
  DEFAULT_SORT,
  EMPTY_FILTERS,
  SORT_OPTIONS,
  filterCourses,
  instructorsOf,
  sortCourses,
  validatePriceRange,
} from '../utils/courseFilters'
import { faNumber } from '../utils/format'

// فیلترها در state صفحه نگه داشته می‌شوند و یک کپی از آن‌ها در آدرس صفحه (?q=...&category=...)
// نوشته می‌شود تا لینک‌های صفحه‌ی اصلی کار کنند و با رفرش یا دکمه‌ی «برگشت» فیلترها از دست نروند.
function readFilters(params) {
  return {
    q: params.get('q') || '',
    category: params.get('category') || '',
    minPrice: params.get('min') || '',
    maxPrice: params.get('max') || '',
    instructor: params.get('instructor') || '',
    levels: LEVELS.filter((l) => params.getAll('level').includes(l)),
    language: params.get('lang') || '',
  }
}

function readSort(params) {
  const s = params.get('sort')
  return SORT_OPTIONS.some((o) => o.id === s) ? s : DEFAULT_SORT
}

function toParams(filters, sortBy) {
  const p = new URLSearchParams()
  if (filters.q) p.set('q', filters.q)
  if (filters.category) p.set('category', filters.category)
  if (filters.minPrice) p.set('min', filters.minPrice)
  if (filters.maxPrice) p.set('max', filters.maxPrice)
  if (filters.instructor) p.set('instructor', filters.instructor)
  filters.levels.forEach((l) => p.append('level', l))
  if (filters.language) p.set('lang', filters.language)
  if (sortBy !== DEFAULT_SORT) p.set('sort', sortBy)
  return p.toString()
}

export default function Search() {
  const { courses } = useReviews()
  const [params, setParams] = useSearchParams()
  const [filters, setFilters] = useState(() => readFilters(params))
  const [sortBy, setSortBy] = useState(() => readSort(params))
  const [showFilters, setShowFilters] = useState(false) // فقط در موبایل: باز/بسته بودن پنل فیلتر
  const lastWritten = useRef(params.toString())
  const paramsString = params.toString()

  // state → آدرس صفحه
  useEffect(() => {
    const next = toParams(filters, sortBy)
    if (next === lastWritten.current) return
    lastWritten.current = next
    setParams(next, { replace: true })
  }, [filters, sortBy, setParams])

  // آدرس صفحه → state (وقتی کاربر از بیرون، مثلاً از منو یا صفحه‌ی اصلی، به این صفحه می‌آید)
  useEffect(() => {
    if (paramsString === lastWritten.current) return
    lastWritten.current = paramsString
    const p = new URLSearchParams(paramsString)
    setFilters(readFilters(p))
    setSortBy(readSort(p))
  }, [paramsString])

  const priceErrors = validatePriceRange(filters.minPrice, filters.maxPrice)
  const priceInvalid = Boolean(priceErrors.minPrice || priceErrors.maxPrice)
  const instructors = useMemo(() => instructorsOf(courses), [courses])

  // اگر بازه‌ی قیمت خطا دارد، فیلتر قیمت اعمال نمی‌شود تا نتیجه‌ی گمراه‌کننده نشان ندهیم.
  // (فقط ۱۲ دوره داریم، پس هر بار دوباره حساب کردن هزینه‌ای ندارد.)
  const effective = priceInvalid ? { ...filters, minPrice: '', maxPrice: '' } : filters
  const results = sortCourses(filterCourses(courses, effective), sortBy)

  function setParam(name, value) {
    if (name === 'sort') setSortBy(value || DEFAULT_SORT)
    else setFilters((f) => ({ ...f, [name]: value }))
  }

  function toggleLevel(level) {
    setFilters((f) => {
      const updated = f.levels.includes(level) ? f.levels.filter((l) => l !== level) : [...f.levels, level]
      // ترتیب ثابت (مبتدی، متوسط، پیشرفته)
      return { ...f, levels: LEVELS.filter((l) => updated.includes(l)) }
    })
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS)
  }

  const activeCount = [
    filters.q,
    filters.category,
    filters.minPrice || filters.maxPrice,
    filters.instructor,
    filters.levels.length,
    filters.language,
  ].filter(Boolean).length

  return (
    <div className="container py-4">
      <h1 className="h3 fw-bold mb-3">جستجوی دوره‌ها</h1>

      {/* جستجوی متنی و دسته‌بندی */}
      <form className="row g-2 mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="col-12 col-md-7">
          <label htmlFor="search-q" className="visually-hidden">
            جستجو
          </label>
          <input
            id="search-q"
            type="search"
            className="form-control"
            placeholder="نام دوره، مدرس یا موضوع..."
            value={filters.q}
            onChange={(e) => setParam('q', e.target.value)}
          />
        </div>
        <div className="col-12 col-md-5">
          <label htmlFor="search-cat" className="visually-hidden">
            دسته‌بندی
          </label>
          <select
            id="search-cat"
            className="form-select"
            value={filters.category}
            onChange={(e) => setParam('category', e.target.value)}
          >
            <option value="">همه‌ی دسته‌ها</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.title}
              </option>
            ))}
          </select>
        </div>
      </form>

      <div className="row g-4">
        {/* پنل فیلترها: در دسکتاپ همیشه کنار صفحه، در موبایل با دکمه باز می‌شود */}
        <aside className="col-12 col-lg-3">
          <button
            type="button"
            className="btn btn-outline-primary w-100 d-lg-none mb-2"
            aria-expanded={showFilters}
            aria-controls="filters-panel"
            onClick={() => setShowFilters((s) => !s)}
          >
            {showFilters ? 'بستن فیلترها' : 'نمایش فیلترها'}
            {activeCount > 0 && <span className="badge bg-primary ms-2">{faNumber(activeCount)}</span>}
          </button>

          <div id="filters-panel" className={`card border-0 shadow-sm ${showFilters ? '' : 'd-none'} d-lg-block`}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 fw-bold mb-0">فیلترها</h2>
                <button
                  type="button"
                  className="btn btn-link btn-sm p-0 text-decoration-none"
                  onClick={clearFilters}
                  disabled={activeCount === 0}
                >
                  حذف همه
                </button>
              </div>

              <fieldset className="mb-3">
                <legend className="form-label fs-6 fw-semibold">قیمت (تومان)</legend>
                <div className="row g-2">
                  <div className="col-6">
                    <label htmlFor="min-price" className="form-label small text-muted mb-1">
                      از
                    </label>
                    <input
                      id="min-price"
                      inputMode="numeric"
                      dir="ltr"
                      className={`form-control form-control-sm ${priceErrors.minPrice ? 'is-invalid' : ''}`}
                      placeholder="۰"
                      value={filters.minPrice}
                      onChange={(e) => setParam('minPrice', e.target.value)}
                    />
                    <div className="invalid-feedback">{priceErrors.minPrice}</div>
                  </div>
                  <div className="col-6">
                    <label htmlFor="max-price" className="form-label small text-muted mb-1">
                      تا
                    </label>
                    <input
                      id="max-price"
                      inputMode="numeric"
                      dir="ltr"
                      className={`form-control form-control-sm ${priceErrors.maxPrice ? 'is-invalid' : ''}`}
                      placeholder="بدون سقف"
                      value={filters.maxPrice}
                      onChange={(e) => setParam('maxPrice', e.target.value)}
                    />
                  </div>
                  {priceErrors.maxPrice && <div className="col-12 small text-danger">{priceErrors.maxPrice}</div>}
                </div>
              </fieldset>

              <div className="mb-3">
                <label htmlFor="instructor" className="form-label fw-semibold">
                  مدرس
                </label>
                <select
                  id="instructor"
                  className="form-select form-select-sm"
                  value={filters.instructor}
                  onChange={(e) => setParam('instructor', e.target.value)}
                >
                  <option value="">همه‌ی مدرس‌ها</option>
                  {instructors.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <fieldset className="mb-3">
                <legend className="form-label fs-6 fw-semibold">سطح دوره</legend>
                {LEVELS.map((level) => (
                  <div className="form-check" key={level}>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`level-${level}`}
                      checked={filters.levels.includes(level)}
                      onChange={() => toggleLevel(level)}
                    />
                    <label className="form-check-label" htmlFor={`level-${level}`}>
                      {level}
                    </label>
                  </div>
                ))}
              </fieldset>

              <fieldset>
                <legend className="form-label fs-6 fw-semibold">زبان دوره</legend>
                {['', ...LANGUAGES].map((lang) => (
                  <div className="form-check" key={lang || 'all'}>
                    <input
                      className="form-check-input"
                      type="radio"
                      name="language"
                      id={`lang-${lang || 'all'}`}
                      checked={filters.language === lang}
                      onChange={() => setParam('language', lang)}
                    />
                    <label className="form-check-label" htmlFor={`lang-${lang || 'all'}`}>
                      {lang || 'همه'}
                    </label>
                  </div>
                ))}
              </fieldset>
            </div>
          </div>
        </aside>

        {/* نتیجه‌ها */}
        <section className="col-12 col-lg-9" aria-live="polite">
          <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
            <p className="mb-0 text-muted" id="result-count">
              {faNumber(results.length)} دوره پیدا شد
            </p>
            <div className="d-flex align-items-center gap-2">
              <label htmlFor="sort" className="small text-muted text-nowrap">
                مرتب‌سازی:
              </label>
              <select
                id="sort"
                className="form-select form-select-sm"
                value={sortBy}
                onChange={(e) => setParam('sort', e.target.value === DEFAULT_SORT ? '' : e.target.value)}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="text-center py-5 bg-white rounded-3 shadow-sm">
              <div className="display-6 mb-2" aria-hidden="true">
                🔍
              </div>
              <p className="mb-3">دوره‌ای با این فیلترها پیدا نشد.</p>
              <button type="button" className="btn btn-outline-primary btn-sm" onClick={clearFilters}>
                حذف فیلترها
              </button>
            </div>
          ) : (
            <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-3">
              {results.map((course) => (
                <div className="col" key={course.id}>
                  <CourseCard course={course} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
