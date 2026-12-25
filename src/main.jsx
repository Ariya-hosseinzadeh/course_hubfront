import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
// نسخه‌ی راست‌به‌چپ بوت‌استرپ و فونت فارسی وزیرمتن (هر دو از داخل پروژه، بدون نیاز به اینترنت)
import 'bootstrap/dist/css/bootstrap.rtl.min.css'
import 'vazirmatn/Vazirmatn-font-face.css'
import './index.css'
import App from './App'
import { AuthProvider } from './context/AuthContext'

// HashRouter آدرس‌ها را به شکل /#/search می‌سازد؛ این‌طور سایت روی GitHub Pages
// هم با رفرش صفحه درست کار می‌کند (چون GitHub Pages سرور مسیریابی ندارد).
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
)
