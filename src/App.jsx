import { Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import ScrollToTop from './components/ScrollToTop'
import NotFound from './pages/NotFound'
import Placeholder from './pages/Placeholder'

// نقشه‌ی مسیرهای سایت: هر آدرس کدام صفحه را نشان می‌دهد.
export default function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <ScrollToTop />
      <Navbar />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Placeholder title="صفحه‌ی اصلی" part="۳" />} />
          <Route path="/login" element={<Placeholder title="ورود و ثبت‌نام" part="۲" />} />
          <Route path="/search" element={<Placeholder title="جستجوی دوره‌ها" part="۴" />} />
          <Route path="/course/:id" element={<Placeholder title="جزئیات و رزرو دوره" part="۵" />} />
          <Route path="/profile" element={<Placeholder title="پروفایل کاربر" part="۶" />} />
          <Route path="/reviews" element={<Placeholder title="نقد و بررسی دوره‌ها" part="۷" />} />
          <Route path="/support" element={<Placeholder title="پشتیبانی" part="۳" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
