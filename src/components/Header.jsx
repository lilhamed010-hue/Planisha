import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

export default function Header() {
  const { toggleTheme, theme, config } = useTheme()

  return (
    <header className="border-b-2 shadow-sm" style={{ borderBottomColor: config.accent }}>
      <div className="max-w-6xl mx-auto px-8 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-8">
            <Link 
              to="/" 
              className="text-2xl font-bold"
              style={{ color: config.primary }}
            >
              پلنشا
            </Link>
            <nav className="flex gap-6">
              <Link 
                to="/" 
                className="font-medium hover:opacity-70 transition-opacity"
                style={{ color: config.text }}
              >
                صفحه اول
              </Link>
              <Link 
                to="/dashboard" 
                className="font-medium hover:opacity-70 transition-opacity"
                style={{ color: config.text }}
              >
                داشبورد
              </Link>
              <Link 
                to="/planner" 
                className="font-medium hover:opacity-70 transition-opacity"
                style={{ color: config.text }}
              >
                برنامه‌ریز
              </Link>
              <Link 
                to="/habits" 
                className="font-medium hover:opacity-70 transition-opacity"
                style={{ color: config.text }}
              >
                عادات
              </Link>
              <Link 
                to="/todo" 
                className="font-medium hover:opacity-70 transition-opacity"
                style={{ color: config.text }}
              >
                کارها
              </Link>
              <Link 
                to="/ai" 
                className="font-medium hover:opacity-70 transition-opacity"
                style={{ color: config.text }}
              >
                هوشمند
              </Link>
              <Link 
                to="/about" 
                className="font-medium hover:opacity-70 transition-opacity"
                style={{ color: config.text }}
              >
                درباره
              </Link>
            </nav>
          </div>
          
          <button
            onClick={toggleTheme}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all hover:shadow-md"
            style={{ 
              backgroundColor: config.accent,
              color: config.primary
            }}
          >
            {theme === 'rose-burgundy' ? '☀️' : '🌙'}
            <span>{theme === 'rose-burgundy' ? 'روشن' : 'تاریک'}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
