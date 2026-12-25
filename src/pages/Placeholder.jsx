// صفحه‌ی موقت برای بخش‌هایی که هنوز ساخته نشده‌اند.
// هر بخش که ساخته شود، صفحه‌ی واقعی جای این را در App.jsx می‌گیرد.
export default function Placeholder({ title, part }) {
  return (
    <div className="container py-5 text-center">
      <h1 className="h3 fw-bold mb-3">{title}</h1>
      <p className="text-muted">این صفحه در بخش {part} ساخته می‌شود.</p>
    </div>
  )
}
