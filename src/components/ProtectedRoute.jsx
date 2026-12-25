import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// صفحه‌هایی که فقط بعد از ورود باز می‌شوند. کاربر به صفحه‌ی ورود فرستاده می‌شود
// و بعد از ورود به همان صفحه‌ای که می‌خواست برمی‌گردد.
export default function ProtectedRoute({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return children
}
