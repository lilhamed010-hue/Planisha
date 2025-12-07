import { useTheme } from '../context/ThemeContext'

export default function Home() {
  const { theme, toggleTheme, config } = useTheme()

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-6" style={{ color: config.primary }}>
          خوش آمدید 👋
        </h1>
        
        <div className="bg-gray-50 rounded-lg p-8 mb-8" style={{ backgroundColor: config.light }}>
          <p className="text-lg mb-4 leading-relaxed">
            این یک نمونه پروژه React است که با Vite و Tailwind CSS ساخته شده‌است.
          </p>
          <p className="text-lg mb-6 leading-relaxed">
            پروژه به‌طور کامل برای دعم فارسی (RTL) پیکربندی شده است و از فونت Vazir استفاده می‌کند.
          </p>

          <div className="bg-white rounded-lg p-6 mb-6" style={{ borderRight: `4px solid ${config.primary}` }}>
            <h2 className="text-2xl font-bold mb-4">ویژگی‌ها:</h2>
            <ul className="space-y-2">
              <li className="flex items-center">
                <span className="w-2 h-2 rounded-full ml-3" style={{ backgroundColor: config.primary }}></span>
                <span>پشتیبانی کامل RTL (فارسی)</span>
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 rounded-full ml-3" style={{ backgroundColor: config.primary }}></span>
                <span>سیستم تم‌های دوگانه</span>
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 rounded-full ml-3" style={{ backgroundColor: config.primary }}></span>
                <span>React Router برای مسیریابی</span>
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 rounded-full ml-3" style={{ backgroundColor: config.primary }}></span>
                <span>Tailwind CSS برای طراحی</span>
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 rounded-full ml-3" style={{ backgroundColor: config.primary }}></span>
                <span>فونت Vazir فارسی</span>
              </li>
            </ul>
          </div>

          <div className="bg-gradient-to-l rounded-lg p-6 text-white" style={{ backgroundImage: `linear-gradient(to left, ${config.primary}, ${config.dark || '#6B1B35'})` }}>
            <p className="text-lg font-semibold mb-2">
              تم فعلی: {theme === 'rose-burgundy' ? 'رز و بادامی' : 'روشن'}
            </p>
            <button
              onClick={toggleTheme}
              className="mt-4 px-6 py-3 bg-white rounded-lg font-bold transition-all hover:shadow-lg"
              style={{ color: config.primary }}
            >
              تغییر تم
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 border-2 rounded-lg" style={{ borderColor: config.accent, backgroundColor: config.light }}>
            <h3 className="text-xl font-bold mb-3" style={{ color: config.primary }}>
              شروع کنید
            </h3>
            <p className="text-gray-700">
              فایل‌های قابل ویرایش را در <code className="bg-gray-200 px-2 py-1 rounded">src/</code> پیدا کنید.
            </p>
          </div>

          <div className="p-6 border-2 rounded-lg" style={{ borderColor: config.accent, backgroundColor: config.light }}>
            <h3 className="text-xl font-bold mb-3" style={{ color: config.primary }}>
              استقرار در GitHub Pages
            </h3>
            <p className="text-gray-700">
              برای استقرار، repository و نام کاربری خود را تغییر دهید سپس <code className="bg-gray-200 px-2 py-1 rounded">npm run deploy</code> را اجرا کنید.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
