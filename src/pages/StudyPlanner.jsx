import { useState } from 'react'
import { useStudy } from '../context/StudyContext'
import { useTheme } from '../context/ThemeContext'
import Pomodoro from '../components/Pomodoro'

/**
 * StudyPlanner Page
 * Weekly grid view with ability to add study sessions
 * Features:
 * - Weekly grid layout (7 days)
 * - Add new study sessions
 * - Pomodoro timer integration
 * - Session completion tracking
 * - localStorage persistence
 */

const SUBJECTS = [
  '📐 ریاضیات',
  '📖 فارسی',
  '🇬🇧 انگلیسی',
  '🧪 شیمی',
  '⚛️ فیزیک',
  '🌍 جغرافیا',
  '📚 تاریخ',
  '🎨 هنر',
  'سایر',
]

const DURATIONS = [15, 25, 45, 60, 90, 120]

export default function StudyPlanner() {
  const { config } = useTheme()
  const {
    sessions,
    todayStudyTime,
    addSession,
    deleteSession,
    markSessionComplete,
    getSessionsByDate,
    setCurrentSession,
    currentSession,
  } = useStudy()

  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [activeTimer, setActiveTimer] = useState(null)
  const [formData, setFormData] = useState({
    subject: '📐 ریاضیات',
    duration: 25,
  })

  // Get week dates (Sunday to Saturday)
  const getWeekDates = () => {
    const today = new Date()
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay())

    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(weekStart)
      date.setDate(date.getDate() + i)
      return date
    })
  }

  const weekDates = getWeekDates()
  const dayNames = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه']

  // Handle add session
  const handleAddSession = () => {
    if (formData.subject && formData.duration) {
      addSession(formData.subject, formData.duration, selectedDate)
      setFormData({ subject: '📐 ریاضیات', duration: 25 })
      setShowAddForm(false)
    }
  }

  // Handle complete session
  const handleCompleteSession = (sessionId) => {
    markSessionComplete(sessionId)
    setActiveTimer(null)
  }

  // Get today's sessions
  const today = new Date()
  const todayDate = today.toDateString()
  const todaySessions = sessions.filter(
    s => new Date(s.date).toDateString() === todayDate
  )

  return (
    <div className="min-h-screen p-4 md:p-8" style={{ backgroundColor: config.background }}>
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: config.primary }}>
            📅 برنامه‌ریز مطالعه
          </h1>
          <p className="text-gray-600">امروز: {todayDate}</p>
        </header>

        {/* Today's Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div
            className="rounded-2xl p-6 backdrop-blur-lg border border-white border-opacity-20"
            style={{
              background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
              borderColor: `${config.accent}40`,
            }}
          >
            <p className="text-xs text-gray-600 mb-1">امروز</p>
            <p className="text-3xl font-bold" style={{ color: config.primary }}>
              {todayStudyTime}
            </p>
            <p className="text-xs text-gray-600 mt-1">دقیقه</p>
          </div>

          <div
            className="rounded-2xl p-6 backdrop-blur-lg border border-white border-opacity-20"
            style={{
              background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
              borderColor: `${config.accent}40`,
            }}
          >
            <p className="text-xs text-gray-600 mb-1">جلسات امروز</p>
            <p className="text-3xl font-bold" style={{ color: config.primary }}>
              {todaySessions.length}
            </p>
            <p className="text-xs text-gray-600 mt-1">جلسه</p>
          </div>

          <div
            className="rounded-2xl p-6 backdrop-blur-lg border border-white border-opacity-20"
            style={{
              background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
              borderColor: `${config.accent}40`,
            }}
          >
            <p className="text-xs text-gray-600 mb-1">تکمیل‌شده</p>
            <p className="text-3xl font-bold" style={{ color: config.primary }}>
              {todaySessions.filter(s => s.completed).length}
            </p>
            <p className="text-xs text-gray-600 mt-1">جلسه</p>
          </div>

          <div
            className="rounded-2xl p-6 backdrop-blur-lg border border-white border-opacity-20"
            style={{
              background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
              borderColor: `${config.accent}40`,
            }}
          >
            <p className="text-xs text-gray-600 mb-1">پیشرفت</p>
            <p className="text-3xl font-bold" style={{ color: config.primary }}>
              {todaySessions.length > 0
                ? Math.round((todaySessions.filter(s => s.completed).length / todaySessions.length) * 100)
                : 0}
              %
            </p>
            <p className="text-xs text-gray-600 mt-1">تکمیل</p>
          </div>
        </div>

        {/* Weekly Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4" style={{ color: config.primary }}>
            این هفته
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {weekDates.map((date, idx) => {
              const dateStr = date.toDateString()
              const daySessions = getSessionsByDate(date)
              const completedCount = daySessions.filter(s => s.completed).length
              const totalDuration = daySessions.reduce((sum, s) => sum + s.duration, 0)
              const isToday = dateStr === todayDate

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedDate(date)}
                  className={`rounded-2xl p-4 cursor-pointer transition-all hover:shadow-lg border-2 ${
                    isToday ? 'border-opacity-100' : 'border-opacity-0'
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
                    borderColor: isToday ? config.primary : 'transparent',
                  }}
                >
                  <p className="text-xs font-bold text-gray-600 mb-2">
                    {dayNames[idx]}
                  </p>
                  <p className="text-lg font-bold mb-3" style={{ color: config.primary }}>
                    {date.getDate()}
                  </p>

                  <div className="space-y-2">
                    <p className="text-xs text-gray-600">
                      {daySessions.length} جلسه
                    </p>
                    <p className="text-sm font-semibold" style={{ color: config.primary }}>
                      {totalDuration} دقیقه
                    </p>

                    {daySessions.length > 0 && (
                      <div className="w-full h-1 bg-white bg-opacity-30 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            backgroundColor: config.primary,
                            width: `${(completedCount / daySessions.length) * 100}%`,
                          }}
                        ></div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Sessions for Selected Date */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Sessions List */}
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold" style={{ color: config.primary }}>
                جلسات {dayNames[selectedDate.getDay()]}
              </h2>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="px-4 py-2 rounded-lg font-bold text-white transition-all hover:shadow-lg"
                style={{ backgroundColor: config.primary }}
              >
                {showAddForm ? '✕ لغو' : '+ افزودن'}
              </button>
            </div>

            {/* Add Session Form */}
            {showAddForm && (
              <div
                className="rounded-2xl p-6 mb-6 backdrop-blur-lg border border-white border-opacity-20"
                style={{
                  background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
                  borderColor: `${config.accent}40`,
                }}
              >
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold mb-2">درس</label>
                    <select
                      value={formData.subject}
                      onChange={(e) =>
                        setFormData({ ...formData, subject: e.target.value })
                      }
                      className="w-full px-4 py-2 rounded-lg border-2 focus:outline-none focus:ring-2"
                      style={{
                        borderColor: config.accent,
                        '--tw-ring-color': config.primary,
                      }}
                    >
                      {SUBJECTS.map(subject => (
                        <option key={subject} value={subject}>
                          {subject}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2">مدت زمان</label>
                    <select
                      value={formData.duration}
                      onChange={(e) =>
                        setFormData({ ...formData, duration: parseInt(e.target.value) })
                      }
                      className="w-full px-4 py-2 rounded-lg border-2 focus:outline-none focus:ring-2"
                      style={{
                        borderColor: config.accent,
                        '--tw-ring-color': config.primary,
                      }}
                    >
                      {DURATIONS.map(duration => (
                        <option key={duration} value={duration}>
                          {duration} دقیقه
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={handleAddSession}
                    className="w-full py-3 rounded-lg font-bold text-white transition-all hover:shadow-lg"
                    style={{ backgroundColor: config.primary }}
                  >
                    ✓ افزودن جلسه
                  </button>
                </div>
              </div>
            )}

            {/* Sessions List */}
            <div className="space-y-4">
              {getSessionsByDate(selectedDate).length === 0 ? (
                <div
                  className="rounded-2xl p-8 text-center text-gray-600 backdrop-blur-lg border border-white border-opacity-20"
                  style={{
                    background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
                    borderColor: `${config.accent}40`,
                  }}
                >
                  <p className="text-lg">هیچ جلسه‌ای برای این روز وجود ندارد</p>
                </div>
              ) : (
                getSessionsByDate(selectedDate).map(session => (
                  <div
                    key={session.id}
                    className={`rounded-2xl p-6 backdrop-blur-lg border border-white border-opacity-20 transition-all ${
                      session.completed ? 'opacity-60' : ''
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
                      borderColor: `${config.accent}40`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold">{session.subject}</h3>
                          {session.completed && (
                            <span
                              className="px-3 py-1 rounded-full text-xs font-bold text-white"
                              style={{ backgroundColor: '#10B981' }}
                            >
                              ✓ تکمیل‌شده
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {session.duration} دقیقه
                        </p>
                        {session.completedTime && (
                          <p className="text-xs text-gray-500 mt-1">
                            تکمیل‌شده در: {new Date(session.completedTime).toLocaleTimeString('fa-IR')}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => setActiveTimer(session.id)}
                          disabled={session.completed}
                          className="px-4 py-2 rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed text-white"
                          style={{ backgroundColor: config.primary }}
                        >
                          ⏱
                        </button>
                        <button
                          onClick={() => deleteSession(session.id)}
                          className="px-4 py-2 rounded-lg font-bold transition-all text-red-600 border-2 border-red-600 hover:bg-red-50"
                        >
                          🗑
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Pomodoro Timer */}
          <div className="lg:col-span-1">
            <div
              className="rounded-2xl backdrop-blur-lg border border-white border-opacity-20 overflow-hidden sticky top-8"
              style={{
                background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
                borderColor: `${config.accent}40`,
              }}
            >
              {activeTimer ? (
                <>
                  <div className="p-6">
                    <h3 className="text-lg font-bold mb-4" style={{ color: config.primary }}>
                      ⏱ تایمر پومودورو
                    </h3>
                    <Pomodoro
                      sessionId={activeTimer}
                      onComplete={() => {
                        handleCompleteSession(activeTimer)
                      }}
                    />
                  </div>
                </>
              ) : (
                <div className="p-6 text-center">
                  <p className="text-sm text-gray-600 mb-4">
                    یک جلسه را انتخاب کنید و بر روی دکمه ⏱ کلیک کنید
                  </p>
                  <p className="text-3xl">⏰</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
