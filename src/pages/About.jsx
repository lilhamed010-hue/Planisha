import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

export default function About() {
  const { config } = useTheme()

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-6" style={{ color: config.primary }}>
          درباره ما
        </h1>
        
        <div className="bg-gray-50 rounded-lg p-8" style={{ backgroundColor: config.light }}>
          <p className="text-lg mb-4 leading-relaxed">
            این پروژه نمونه‌ای جامع از یک اپلیکیشن React است که برای کاربران فارسی‌زبان طراحی شده است.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4" style={{ color: config.primary }}>
            فناوری‌های استفاده شده:
          </h2>
          
          <ul className="space-y-3">
            <li className="flex items-start">
              <span className="w-2 h-2 rounded-full mt-2 ml-3" style={{ backgroundColor: config.primary }}></span>
              <div>
                <strong>Vite:</strong> ابزار build سریع و مدرن
              </div>
            </li>
            <li className="flex items-start">
              <span className="w-2 h-2 rounded-full mt-2 ml-3" style={{ backgroundColor: config.primary }}></span>
              <div>
                <strong>React 18:</strong> کتابخانه UI
              </div>
            </li>
            <li className="flex items-start">
              <span className="w-2 h-2 rounded-full mt-2 ml-3" style={{ backgroundColor: config.primary }}></span>
              <div>
                <strong>React Router:</strong> مسیریابی در سایت‌ها
              </div>
            </li>
            <li className="flex items-start">
              <span className="w-2 h-2 rounded-full mt-2 ml-3" style={{ backgroundColor: config.primary }}></span>
              <div>
                <strong>Tailwind CSS:</strong> طراحی utility-first
              </div>
            </li>
            <li className="flex items-start">
              <span className="w-2 h-2 rounded-full mt-2 ml-3" style={{ backgroundColor: config.primary }}></span>
              <div>
                <strong>Vazir Font:</strong> فونت فارسی زیبا
              </div>
            </li>
          </ul>

          <div className="mt-8 p-6 bg-white rounded-lg border-l-4" style={{ borderLeftColor: config.primary }}>
            <p className="mb-4">
              این پروژه برای استقرار بر روی GitHub Pages پیکربندی شده است.
            </p>
            <Link 
              to="/" 
              className="inline-block px-6 py-3 rounded-lg font-bold text-white transition-all hover:shadow-lg"
              style={{ backgroundColor: config.primary }}
            >
              بازگشت به صفحه‌ اول
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
