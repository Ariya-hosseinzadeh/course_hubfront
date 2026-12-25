// نمایش عدد، قیمت و تاریخ به فارسی (تاریخ‌ها شمسی نمایش داده می‌شوند).

const numberFmt = new Intl.NumberFormat('fa-IR')

export function faNumber(n) {
  return numberFmt.format(n)
}

export function formatPrice(toman) {
  return `${numberFmt.format(toman)} تومان`
}

export function formatDate(isoDate) {
  const d = new Date(isoDate)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function formatRating(r) {
  return new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(r)
}

export function discountPercent(course) {
  if (!course.originalPrice || course.originalPrice <= course.price) return 0
  return Math.round((1 - course.price / course.originalPrice) * 100)
}

// رقم‌های یک متن (مثل شماره تلفن) را فارسی می‌کند، بدون اینکه صفر اول حذف شود.
export function faDigits(text) {
  return String(text ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
}
