import { useEffect, useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import { useStudy } from '../context/StudyContext'

/**
 * Dashboard Component
 * Displays study analytics with glassmorphism design
 * Features:
 * - Top header with logo
 * - Study time counter
 * - Today's tasks list
 * - AI suggestion card
 * - Full responsive design
 * - Theme support (rose-burgundy and light)
 */

// Helper to get todos from localStorage
const getTodoStats = () => {
  const saved = localStorage.getItem('todos')
  const todos = saved ? JSON.parse(saved) : []
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const todayTodos = todos.filter(t => {
    const todoDate = new Date(t.dueDate)
    todoDate.setHours(0, 0, 0, 0)
    return todoDate.getTime() === today.getTime()
  })

  return {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length,
    today: todayTodos.filter(t => !t.completed).length,
  }
}

export default function Dashboard() {
  const { config, theme } = useTheme()
  const { todayStudyTime, getSessionsByDate } = useStudy()
  const [studyTime, setStudyTime] = useState(0)
  const [tasks, setTasks] = useState([])
  const [aiSuggestion, setAiSuggestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Sync with context study time
  useEffect(() => {
    setStudyTime(todayStudyTime)
  }, [todayStudyTime])

  // Load today's tasks from StudyContext sessions (fallback to mock tasks)
  useEffect(() => {
    const today = new Date()
    const todaySessions = getSessionsByDate(today)

    // Convert sessions to tasks
    const tasksFromSessions = Array.isArray(todaySessions)
      ? todaySessions.map(session => ({
          id: session.id,
          title: session.subject,
          completed: !!session.completed,
        }))
      : []

    setTasks(
      tasksFromSessions.length > 0
        ? tasksFromSessions
        : [
            { id: 1, title: 'ریاضیات - فصل 3', completed: true },
            { id: 2, title: 'انگلیسی - خواندن متن', completed: false },
            { id: 3, title: 'شیمی - تجربه', completed: false },
            { id: 4, title: 'مرور یادداشت‌ها', completed: true },
          ]
    )
  }, [getSessionsByDate])

  const fetchAiSuggestion = async () => {
    setLoading(true)
    setError('')
    try {
      // Replace with your actual API endpoint
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studyTime,
          completedTasks: tasks.filter(t => t.completed).length,
          totalTasks: tasks.length,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to fetch AI suggestion')
      }

      const data = await response.json()
      setAiSuggestion(data.suggestion || 'پیشنهاد AI در دسترس نیست')
    } catch (err) {
      // Fallback mock suggestion
      setAiSuggestion(
        'بر اساس پیشرفت شما، پیشنهاد می‌شود که ۲۰ دقیقه بیشتر درس بخوانید. شما خوب پیش می‌روید! 🎯'
      )
      console.log('Using mock AI suggestion:', err.message)
    } finally {
      setLoading(false)
    }
  }

  // Format study time (minutes) to readable format
  const formatStudyTime = (minutes) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours > 0) {
      return `${hours}h ${mins}m`
    }
    return `${mins}m`
  }

  // Calculate progress percentage
  const completedTasks = tasks.filter(t => t.completed).length
  const progressPercentage = (completedTasks / tasks.length) * 100

  return (
    <div className="min-h-screen p-4 md:p-8" style={{ backgroundColor: config.background }}>
      {/* Container */}
      <div className="max-w-7xl mx-auto">
        
        {/* Header with Logo */}
        <header className="mb-8 md:mb-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl"
                style={{ backgroundColor: config.primary }}
              >
                📚
              </div>
              <div>
                <h1
                  className="text-2xl md:text-3xl font-bold"
                  style={{ color: config.primary }}
                >
                  پلنشا
                </h1>
                <p className="text-sm text-gray-500">سامانه مطالعه هوشمند</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">امروز</p>
              <p className="text-sm font-semibold" style={{ color: config.primary }}>
                {new Date().toLocaleDateString('fa-IR')}
              </p>
            </div>
          </div>
        </header>

        {/* Main Grid - Responsive Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          
          {/* Study Time Card - Large Glassmorphism */}
          <div className="md:col-span-1">
            <div
              className="relative overflow-hidden rounded-3xl p-6 md:p-8 backdrop-blur-xl border border-white border-opacity-20 shadow-xl hover:shadow-2xl transition-all duration-300 min-h-60"
              style={{
                background: `linear-gradient(135deg, ${config.primary}20 0%, ${config.accent}10 100%)`,
                borderColor: `${config.accent}40`,
              }}
            >
              {/* Decorative background elements */}
              <div
                className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-10"
                style={{ backgroundColor: config.primary }}
              ></div>

              <div className="relative z-10">
                <p className="text-sm font-medium text-gray-600 mb-4">وقت مطالعه امروز</p>
                <div className="mb-6">
                  <p
                    className="text-5xl md:text-6xl font-bold mb-2"
                    style={{ color: config.primary }}
                  >
                    {formatStudyTime(studyTime)}
                  </p>
                  <p className="text-xs text-gray-500">دقیقه شمار</p>
                </div>

                {/* Mini progress indicator */}
                <div className="w-full h-2 bg-white bg-opacity-30 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: config.primary,
                      width: `${Math.min((studyTime / 300) * 100, 100)}%`,
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-600 mt-2">هدف: 5 ساعت</p>
              </div>
            </div>
          </div>

          {/* Tasks Card - Glassmorphism */}
          <div className="md:col-span-1">
            <div
              className="relative overflow-hidden rounded-3xl p-6 md:p-8 backdrop-blur-xl border border-white border-opacity-20 shadow-xl hover:shadow-2xl transition-all duration-300"
              style={{
                background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
                borderColor: `${config.accent}40`,
              }}
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <h2
                  className="text-xl font-bold"
                  style={{ color: config.primary }}
                >
                  تکالیف امروز
                </h2>
                <span
                  className="text-sm font-semibold px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: config.accent,
                    color: config.primary,
                  }}
                >
                  {completedTasks}/{tasks.length}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-xs text-gray-600">پیشرفت</p>
                  <p className="text-xs font-semibold text-gray-600">
                    {Math.round(progressPercentage)}%
                  </p>
                </div>
                <div className="w-full h-2 bg-white bg-opacity-30 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      backgroundColor: config.primary,
                      width: `${progressPercentage}%`,
                    }}
                  ></div>
                </div>
              </div>

              {/* Tasks List */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {tasks.map(task => (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 p-3 rounded-lg bg-white bg-opacity-20 hover:bg-opacity-30 transition-all"
                  >
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => {
                        setTasks(tasks.map(t =>
                          t.id === task.id ? { ...t, completed: !t.completed } : t
                        ))
                      }}
                      className="w-5 h-5 mt-0.5 cursor-pointer"
                      style={{ accentColor: config.primary }}
                    />
                    <label
                      className={`text-sm cursor-pointer flex-1 ${
                        task.completed ? 'line-through text-gray-500' : 'text-gray-700'
                      }`}
                    >
                      {task.title}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Suggestion Card - Glassmorphism */}
          <div className="md:col-span-1">
            <div
              className="relative overflow-hidden rounded-3xl p-6 md:p-8 backdrop-blur-xl border border-white border-opacity-20 shadow-xl hover:shadow-2xl transition-all duration-300 min-h-60 flex flex-col"
              style={{
                background: `linear-gradient(135deg, ${config.primary}15 0%, ${config.accent}15 100%)`,
                borderColor: `${config.accent}40`,
              }}
            >
              {/* Decorative background */}
              <div
                className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full opacity-10"
                style={{ backgroundColor: config.accent }}
              ></div>

              <div className="relative z-10 flex-1 flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">🤖</span>
                  <h2
                    className="text-xl font-bold"
                    style={{ color: config.primary }}
                  >
                    پیشنهاد هوشمند
                  </h2>
                </div>

                {/* Suggestion Content */}
                <div className="flex-1">
                  {loading ? (
                    <div className="flex items-center justify-center h-24">
                      <div className="animate-spin">⏳</div>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed text-gray-700">
                      {aiSuggestion ||
                        'برای دریافت پیشنهاد، بر روی دکمه "دریافت پیشنهاد" کلیک کنید.'}
                    </p>
                  )}
                </div>

                {/* Error message */}
                {error && (
                  <p className="text-xs text-red-500 mt-2">خطا: {error}</p>
                )}

                {/* Action Button */}
                <button
                  onClick={fetchAiSuggestion}
                  disabled={loading}
                  className="mt-4 w-full py-2 px-4 rounded-lg font-medium text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg"
                  style={{
                    backgroundColor: config.primary,
                  }}
                >
                  {loading ? 'درحال بارگذاری...' : 'دریافت پیشنهاد'}
                </button>
              </div>
            </div>
          </div>
        </div>

          {/* Additional Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mt-8">
          {[
            { label: 'فوکوس امروز', value: '87%', icon: '🎯' },
            { label: 'روز متوالی', value: '12', icon: '🔥' },
            { label: 'امتیاز هفتگی', value: '450', icon: '⭐' },
            { label: 'زمان باقی', value: '2h 15m', icon: '⏰' },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="rounded-2xl p-4 md:p-6 backdrop-blur-lg border border-white border-opacity-20 hover:shadow-lg transition-all"
              style={{
                background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
                borderColor: `${config.accent}40`,
              }}
            >
              <p className="text-2xl mb-2">{stat.icon}</p>
              <p className="text-xs text-gray-600 mb-1">{stat.label}</p>
              <p className="text-lg font-bold" style={{ color: config.primary }}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Todo Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mt-8">
          {(() => {
            const todoStats = getTodoStats()
            return [
              { label: 'کل کارها', value: todoStats.total, icon: '📋' },
              { label: 'کارهای امروز', value: todoStats.today, icon: '📅' },
              { label: 'تکمیل‌شده', value: todoStats.completed, icon: '✓' },
              { label: 'باقی‌مانده', value: todoStats.pending, icon: '⏳' },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="rounded-2xl p-4 md:p-6 backdrop-blur-lg border border-white border-opacity-20 hover:shadow-lg transition-all"
                style={{
                  background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
                  borderColor: `${config.accent}40`,
                }}
              >
                <p className="text-2xl mb-2">{stat.icon}</p>
                <p className="text-xs text-gray-600 mb-1">{stat.label}</p>
                <p className="text-lg font-bold" style={{ color: config.primary }}>
                  {stat.value}
                </p>
              </div>
            ))
          })()}
        </div>
      </div>
    </div>
  )
}
