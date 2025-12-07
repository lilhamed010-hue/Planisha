# Planisha - پلنشا
## React RTL Study Planner

A modern, fully-featured study planner web application built with React, Vite, and Tailwind CSS. Designed for Persian-speaking users with complete RTL support, glassmorphism design, and intelligent AI features.

یک برنامه‌ریز مطالعه مدرن و کامل با React، Vite و Tailwind CSS. برای کاربران فارسی‌زبان طراحی‌شده با پشتیبانی کامل RTL و ویژگی‌های هوشمند.

## ✨ ویژگی‌ها

### 🎯 Core Features
- ✅ **Dashboard** - داشبورد تحلیلی با آمار روزانه
- ✅ **Study Planner** - برنامه‌ریز مطالعه با گریدی هفتگی و تایمر Pomodoro
- ✅ **Habit Tracker** - ردیاب عادات با تقویم و نمودار ۳۰ روزه
- ✅ **Todo List** - مدیریت کارها با فیلتر و درگ و رها کردن
- ✅ **AI Chat** - دستیار هوشمند برای پلان‌بندی شخصی‌شده

### 🎨 Design & UX
- ✅ **Glassmorphism** - طراحی شیشه‌ای مدرن
- ✅ **RTL Support** - پشتیبانی کامل راست‌به‌چپ
- ✅ **Theme System** - سیستم تم‌های دوگانه (Rose-Burgundy و Light)
- ✅ **Responsive Design** - طراحی واکنش‌پذیری برای تمام صفحات
- ✅ **Vazir Font** - فونت فارسی زیبا

### 💾 Data & Storage
- ✅ **localStorage** - ذخیره‌سازی محلی داده‌ها
- ✅ **Context API** - مدیریت حالت سراسری
- ✅ **Real-time Sync** - همگام‌سازی فوری و خودکار

### 🚀 Deployment
- ✅ **GitHub Pages Ready** - آماده برای GitHub Pages
- ✅ **GitHub Actions CI/CD** - استقرار خودکار
- ✅ **Multiple Deploy Options** - گزینه‌های متعدد استقرار

## 📁 ساختار پروژه

```
Planisha/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx       # داشبورد اصلی
│   │   ├── Header.jsx          # سرصفحه
│   │   ├── Footer.jsx          # پاصفحه
│   │   ├── HabitTracker.jsx    # ردیاب عادات
│   │   └── Pomodoro.jsx        # تایمر پومودورو
│   ├── context/
│   │   ├── ThemeContext.jsx    # مدیریت تم
│   │   └── StudyContext.jsx    # مدیریت مطالعه
│   ├── pages/
│   │   ├── Home.jsx            # صفحه اول
│   │   ├── About.jsx           # درباره
│   │   ├── StudyPlanner.jsx    # برنامه‌ریز
│   │   ├── Todo.jsx            # لیست کارها
│   │   └── AIChat.jsx          # دستیار هوشمند
│   ├── styles/
│   │   └── theme-variables.css # متغیرهای تم
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions
├── index.html
├── vite.config.js
├── tailwind.config.js
├── package.json
└── README.md
```

## 🚀 شروع سریع

### الزامات
- Node.js 16+
- npm یا yarn

### نصب و اجرا

```bash
# کلون پروژه
git clone https://github.com/yourusername/planisha.git
cd planisha

# نصب وابستگی‌ها
npm install

# اجرای سرور توسعه
npm run dev

# بازدید: http://localhost:3000
```

## 📦 npm Scripts

```bash
npm run dev              # سرور توسعه (پورت 3000)
npm run build           # ساخت برای تولید
npm run preview         # پیش‌نمایش بیلد
npm run deploy:local    # استقرار محلی با gh-pages
npm run deploy:check    # بررسی بیلد
```

## 🌐 استقرار بر روی GitHub Pages

### آپشن ۱: استقرار خودکار ⭐ (توصیه شده)

**استفاده از GitHub Actions برای استقرار خودکار:**

#### 1️⃣ پیکربندی vite.config.js

```javascript
export default defineConfig({
  base: '/planisha/',  // نام repository خود را اضافه کنید
  plugins: [react()],
  server: {
    port: 3000,
  },
})
```

#### 2️⃣ GitHub Pages Settings

1. به Repository **Settings** برید
2. **Pages** (سمت چپ) را کلیک کنید
3. **Source** را **GitHub Actions** انتخاب کنید

#### 3️⃣ اجرای خودکار

```bash
# تغییرات را به main شاخه فرستادید
git add .
git commit -m "Deploy to GitHub Pages"
git push origin main
```

✅ **GitHub Actions خودکار:**
- کوڈ را بیلد می‌کند
- تست‌ها را اجرا می‌کند
- به `gh-pages` شاخه فرستادند
- سایت به‌روز می‌شود

**وضعیت استقرار:** مراجعه کنید به Actions تب در GitHub

### آپشن ۲: استقرار محلی

```bash
# gh-pages را نصب کنید
npm install --save-dev gh-pages

# استقرار محلی
npm run deploy:local
```

سپس در GitHub Pages Settings، Source را **gh-pages** انتخاب کنید.

### آپشن ۳: دستی استقرار

```bash
npm run build
# فایل‌های dist را کپی و آپ‌لود کنید
```

## 🔧 GitHub Actions Workflow

فایل `.github/workflows/deploy.yml` شامل:

```yaml
- ✅ Node.js 18 setup
- ✅ Dependencies install
- ✅ Build project
- ✅ Deploy to gh-pages
```

**خودکار اجرا شود:**
- ✅ هر push به `main` شاخه
- ✅ PR preview برای بررسی

## 📊 صفحات و ویژگی‌ها

### 📊 Dashboard
- وقت مطالعه امروز
- تکالیف امروز  
- پیشنهادات هوشمند
- آمار و نمودارها

### 📅 Study Planner
- گریدی هفتگی
- اضافه کردن جلسات
- تایمر Pomodoro
- ردیابی پیشرفت

### 🔥 Habit Tracker
- ایجاد عادات دلخواه
- تقویم ماهانه
- نمودار ۳۰ روزه
- محاسبه streak

### ✓ Todo List
- عنوان و تاریخ
- اولویت و دسته‌بندی
- فیلتر کردن
- درگ و رها کردن

### 🤖 AI Chat
- سؤال و جواب
- پیشنهادات شخصی‌شده
- صادر کردن به کارها
- ذخیره تاریخچه

## 🎨 سیستم تم

### استفاده

```jsx
import { useTheme } from './context/ThemeContext'

function MyComponent() {
  const { theme, toggleTheme, config } = useTheme()
  
  return (
    <button onClick={toggleTheme}>
      تم: {theme}
    </button>
  )
}
```

### تم‌های موجود

| تم | رنگ اصلی | رنگ تاکیدی |
|---|---|---|
| Rose-Burgundy | `#A83255` | `#F2C1C7` |
| Light | `#F5F5F5` | `#E0E0E0` |

## 🔌 Context APIs

### useTheme()
```javascript
const { theme, toggleTheme, config, setTheme } = useTheme()
```

### useStudy()
```javascript
const { todayStudyTime, addSession, markSessionComplete } = useStudy()
```

### useTodos()
```javascript
const { todos, addTodo, toggleTodo, deleteTodo } = useTodos()
```

## 💾 Data Storage

### localStorage Keys

| کلید | توضیح |
|---|---|
| `app-theme` | تم انتخاب‌شده |
| `study-state` | جلسات مطالعه |
| `habits` | عادات و داده‌ها |
| `todos` | لیست کارها |
| `ai-chat-messages` | پیام‌های چت |
| `user-id` | شناسه منحصر |

## 🔗 API Integration

### AI Chat Endpoint

```bash
POST /api/ai
Content-Type: application/json

Request:
{
  "userId": "user_123",
  "prompt": "پلان امروز را برای من بساز",
  "context": {
    "studyTime": 180,
    "sessionsCount": 5,
    "date": "۷/۱۲/۱۴۰۴"
  },
  "messageHistory": [...],
  "timestamp": "2025-12-07T10:00:00Z"
}

Response:
{
  "response": "پاسخ متنی...",
  "suggestions": [...],
  "exportable": true
}
```

## ⚡ Performance

- ⚡ Vite برای bundling سریع
- 🎯 بهینه‌سازی کوڈ
- 📦 Tree shaking و minification
- 🗜️ بهینه‌سازی تصاویر

## 🛠️ توسعه

### افزودن صفحه جدید

```jsx
// src/pages/NewPage.jsx
import { useTheme } from '../context/ThemeContext'

export default function NewPage() {
  const { config } = useTheme()
  
  return (
    <div style={{ backgroundColor: config.background }}>
      محتوای جدید
    </div>
  )
}

// src/App.jsx میں اضافه کریں
<Route path="/new" element={<NewPage />} />
```

## 🐛 عیب‌یابی

### سایت بر روی GitHub Pages کار نمی‌کند

```bash
1. vite.config.js - base صحیح است؟
2. Settings - Source درست تنظیم‌شده؟
3. Actions - workflow موفق شد؟
```

### تم تغییر نمی‌کند

```javascript
localStorage.removeItem('app-theme')
location.reload()
```

### Cache مشکل

```bash
npm run build -- --force
```

## 📚 منابع

- [Vite Documentation](https://vitejs.dev)
- [React Documentation](https://react.dev)
- [React Router](https://reactrouter.com)
- [Tailwind CSS](https://tailwindcss.com)
- [Chart.js](https://www.chartjs.org)
- [GitHub Pages](https://pages.github.com)

## 📝 لایسنس

MIT License - برای جزئیات مراجعه کنید LICENSE

## 👨‍💻 مشارکت

مشارکت‌ها خوش‌آمد هستند!

1. Fork کنید
2. شاخه feature بسازید (`git checkout -b feature/amazing`)
3. Commit کنید (`git commit -m 'Add amazing feature'`)
4. Push کنید (`git push origin feature/amazing`)
5. Pull Request باز کنید

## 📞 تماس

- 💬 Issues: [GitHub Issues](https://github.com/yourusername/planisha/issues)
- 📧 Email: your-email@example.com
- 🐦 Twitter: [@yourusername](https://twitter.com/yourusername)

## 🙏 قدردانی

- [React](https://react.dev) - UI library
- [Vite](https://vitejs.dev) - Build tool
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [Chart.js](https://www.chartjs.org) - Charts
- [Vazir Font](https://github.com/rastikerdar/vazir-font) - Persian font

---

**ساخته‌شده با ❤️ برای جامعه یادگیری فارسی‌زبان**

⭐ **اگر این پروژه مفید بود، اسٹار دهید!**

Made with 🚀 Vite + React + Tailwind CSS + ❤️ for Persian learners
