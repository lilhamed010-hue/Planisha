import { useTheme } from '../context/ThemeContext'

export default function Footer() {
  const { config } = useTheme()

  return (
    <footer className="mt-16 border-t-2" style={{ borderTopColor: config.accent }}>
      <div className="max-w-6xl mx-auto px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="font-bold mb-4" style={{ color: config.primary }}>
              درباره
            </h3>
            <p className="text-sm text-gray-600">
              پروژه‌ای مدرن و کامل برای شروع سریع با React و Vite
            </p>
          </div>
          <div>
            <h3 className="font-bold mb-4" style={{ color: config.primary }}>
              لینک‌ها
            </h3>
            <ul className="text-sm space-y-2">
              <li><a href="#" className="text-gray-600 hover:opacity-70">صفحه اول</a></li>
              <li><a href="#" className="text-gray-600 hover:opacity-70">درباره</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-4" style={{ color: config.primary }}>
              فناوری
            </h3>
            <ul className="text-sm space-y-2">
              <li><a href="https://vitejs.dev" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:opacity-70">Vite</a></li>
              <li><a href="https://tailwindcss.com" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:opacity-70">Tailwind</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t pt-4" style={{ borderTopColor: config.accent }}>
          <p className="text-center text-sm text-gray-600">
            © 2024 تمام حقوق محفوظ است.
          </p>
        </div>
      </div>
    </footer>
  )
}
