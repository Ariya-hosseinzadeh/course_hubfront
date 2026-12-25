import { Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Placeholder from './pages/Placeholder'
import Support from './pages/Support'

// نقشه‌ی مسیرهای سایت: هر آدرس کدام صفحه را نشان می‌دهد.
export default function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <ScrollToTop />
      <Navbar />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/search" element={<Placeholder title="جستجوی دوره‌ها" part="۴" />} />
          <Route path="/course/:id" element={<Placeholder title="جزئیات و رزرو دوره" part="۵" />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Placeholder title="پروفایل کاربر" part="۶" />
              </ProtectedRoute>
            }
          />
          <Route path="/reviews" element={<Placeholder title="نقد و بررسی دوره‌ها" part="۷" />} />
          <Route path="/support" element={<Support />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
