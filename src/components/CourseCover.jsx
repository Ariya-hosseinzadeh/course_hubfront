import { getCategory } from '../data/courses'

// تصویر دوره به‌صورت SVG ساخته می‌شود تا به فایل تصویر یا اینترنت نیازی نباشد.
export default function CourseCover({ course, height = 160, className = '' }) {
  const cat = getCategory(course.category)
  const [c1, c2] = cat?.color ?? ['#6366f1', '#a855f7']
  const gradId = `g-${course.id}`
  return (
    <svg
      className={className}
      viewBox="0 0 320 160"
      width="100%"
      height={height}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`تصویر دوره‌ی ${course.title}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <rect width="320" height="160" fill={`url(#${gradId})`} />
      <circle cx="270" cy="30" r="60" fill="#fff" opacity="0.12" />
      <circle cx="40" cy="150" r="45" fill="#fff" opacity="0.1" />
      <text x="160" y="95" textAnchor="middle" fontSize="56">
        {cat?.icon ?? '📘'}
      </text>
    </svg>
  )
}
