// همه‌ی داده‌های کاربر در LocalStorage مرورگر ذخیره می‌شوند (پروژه سرور ندارد).
// کلیدها با پیشوند ch_ نام‌گذاری شده‌اند تا با سایت‌های دیگر قاطی نشوند.

export const KEYS = {
  users: 'ch_users',
  session: 'ch_session',
  reviews: 'ch_reviews',
  reservations: 'ch_reservations',
  transactions: 'ch_transactions',
}

export function readList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    // اگر داده خراب باشد، به‌جای از کار افتادن سایت، فهرست خالی برمی‌گردانیم.
    return []
  }
}

export function writeList(key, list) {
  localStorage.setItem(key, JSON.stringify(list))
}

export function readValue(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}

export function writeValue(key, value) {
  if (value === null || value === undefined) localStorage.removeItem(key)
  else localStorage.setItem(key, JSON.stringify(value))
}

export function newId(prefix) {
  const rand = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`
  return `${prefix}-${rand}`
}

// ---------- رمز عبور ----------
// رمز به‌صورت خام ذخیره نمی‌شود؛ با یک «نمک» (رشته‌ی تصادفی مخصوص هر کاربر) hash می‌شود.
// توجه: چون سرور نداریم، این فقط برای تمرین است و امنیت واقعی ایجاد نمی‌کند.

export function newSalt() {
  const bytes = new Uint8Array(16)
  globalThis.crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

export async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  if (globalThis.crypto?.subtle) {
    const buf = await globalThis.crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
  }
  // مرورگر در حالت غیر امن (http روی آدرسی غیر از localhost) به crypto.subtle دسترسی ندارد؛
  // در این حالت از یک hash ساده استفاده می‌کنیم تا سایت از کار نیفتد.
  let h = 0x811c9dc5
  for (const b of data) h = Math.imul(h ^ b, 0x01000193) >>> 0
  return `fnv-${h.toString(16)}`
}

// ---------- رزرو و تراکنش ----------
// پرداخت واقعی انجام نمی‌شود. برای نمایش در پروفایل، رزرو و یک تراکنش «موفق» ذخیره می‌شود.

export function addReservation({ userId, course, fullName, cardNumber, seats }) {
  const now = new Date().toISOString()
  const amount = course.price * seats
  // فقط ۴ رقم آخر کارت ذخیره می‌شود، نه کل شماره.
  const cardLast4 = String(cardNumber).slice(-4)
  const reservation = {
    id: newId('res'),
    userId,
    courseId: course.id,
    courseTitle: course.title,
    fullName,
    seats,
    amount,
    cardLast4,
    paymentStatus: 'پرداخت‌شده',
    date: now,
  }
  const transaction = {
    id: newId('txn'),
    userId,
    reservationId: reservation.id,
    courseTitle: course.title,
    amount,
    status: 'موفق',
    method: `کارت بانکی تستی (**** ${cardLast4})`,
    date: now,
  }
  writeList(KEYS.reservations, [...readList(KEYS.reservations), reservation])
  writeList(KEYS.transactions, [...readList(KEYS.transactions), transaction])
  return reservation
}

// تعداد صندلی‌های رزروشده‌ی یک دوره (توسط همه‌ی کاربرهای این مرورگر)
export function reservedSeats(courseId) {
  return readList(KEYS.reservations)
    .filter((r) => r.courseId === courseId)
    .reduce((sum, r) => sum + Number(r.seats || 0), 0)
}

// رزروها و تراکنش‌های یک کاربر، جدیدترین اول
const newestFirst = (a, b) => new Date(b.date) - new Date(a.date)

export function getUserReservations(userId) {
  return readList(KEYS.reservations).filter((r) => r.userId === userId).sort(newestFirst)
}

export function getUserTransactions(userId) {
  return readList(KEYS.transactions).filter((t) => t.userId === userId).sort(newestFirst)
}
