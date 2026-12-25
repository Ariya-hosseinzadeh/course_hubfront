import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// با عوض شدن صفحه، به بالای صفحه برمی‌گردیم (و اگر آدرس #بخش داشت، به همان بخش می‌رویم).
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
  return null
}
