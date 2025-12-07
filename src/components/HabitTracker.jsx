import { useState, useEffect, useRef } from 'react'
import { useTheme } from '../context/ThemeContext'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

/**
 * HabitTracker Component
 * Features:
 * - Create habits with name, frequency, and color
 * - Calendar view for current month
 * - Streak calculation
 * - 30-day completion chart
 * - localStorage persistence
 * - Mark days as completed
 */

const COLORS = [
  { name: 'رز', value: '#A83255' },
  { name: 'آبی', value: '#3B82F6' },
  { name: 'سبز', value: '#10B981' },
  { name: 'زرد', value: '#F59E0B' },
  { name: 'بنفش', value: '#8B5CF6' },
  { name: 'صورتی', value: '#EC4899' },
  { name: 'سیان', value: '#06B6D4' },
  { name: 'نارنجی', value: '#F97316' },
]

const FREQUENCIES = ['روزانه', 'هفتگی', 'ماهانه']

export default function HabitTracker() {
  const { config } = useTheme()
  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem('habits')
    return saved ? JSON.parse(saved) : []
  })
  
  const [selectedHabit, setSelectedHabit] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    frequency: 'روزانه',
    color: '#A83255',
  })

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits))
  }, [habits])

  // Initialize selected habit
  useEffect(() => {
    if (habits.length > 0 && !selectedHabit) {
      setSelectedHabit(habits[0].id)
    }
  }, [habits, selectedHabit])

  // Add new habit
  const handleAddHabit = () => {
    if (!formData.name.trim()) return

    const newHabit = {
      id: Date.now(),
      name: formData.name,
      frequency: formData.frequency,
      color: formData.color,
      createdAt: new Date().toISOString(),
      completions: {}, // Format: "YYYY-MM-DD": true/false
    }

    setHabits([...habits, newHabit])
    setFormData({ name: '', frequency: 'روزانه', color: '#A83255' })
    setShowForm(false)
    setSelectedHabit(newHabit.id)
  }

  // Delete habit
  const handleDeleteHabit = (habitId) => {
    setHabits(habits.filter(h => h.id !== habitId))
    if (selectedHabit === habitId) {
      setSelectedHabit(habits.length > 1 ? habits[0].id : null)
    }
  }

  // Toggle completion for a date
  const handleToggleCompletion = (habitId, date) => {
    setHabits(habits.map(h => {
      if (h.id === habitId) {
        const dateStr = date.toISOString().split('T')[0]
        return {
          ...h,
          completions: {
            ...h.completions,
            [dateStr]: !h.completions[dateStr],
          },
        }
      }
      return h
    }))
  }

  // Get current habit
  const currentHabit = habits.find(h => h.id === selectedHabit)

  return (
    <div className="min-h-screen p-4 md:p-8" style={{ backgroundColor: config.background }}>
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: config.primary }}>
            🎯 ردیاب عادات
          </h1>
          <p className="text-gray-600">عادات خود را ایجاد کنید و پیشرفت خود را ردیابی کنید</p>
        </header>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Habits List */}
          <div className="lg:col-span-1">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold" style={{ color: config.primary }}>
                عادات من
              </h2>
              <button
                onClick={() => setShowForm(!showForm)}
                className="text-2xl transition-transform hover:scale-110"
              >
                {showForm ? '✕' : '+'}
              </button>
            </div>

            {/* Add Habit Form */}
            {showForm && (
              <div
                className="rounded-2xl p-4 mb-4 backdrop-blur-lg border border-white border-opacity-20 space-y-3"
                style={{
                  background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
                  borderColor: `${config.accent}40`,
                }}
              >
                <input
                  type="text"
                  placeholder="نام عادت"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border-2 text-sm focus:outline-none"
                  style={{ borderColor: config.accent }}
                />

                <select
                  value={formData.frequency}
                  onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border-2 text-sm focus:outline-none"
                  style={{ borderColor: config.accent }}
                >
                  {FREQUENCIES.map(freq => (
                    <option key={freq} value={freq}>{freq}</option>
                  ))}
                </select>

                {/* Color Picker */}
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map(color => (
                    <button
                      key={color.value}
                      onClick={() => setFormData({ ...formData, color: color.value })}
                      className={`w-8 h-8 rounded-full border-4 transition-all ${
                        formData.color === color.value ? 'ring-2 ring-offset-2' : ''
                      }`}
                      style={{
                        backgroundColor: color.value,
                        borderColor: color.value,
                        outlineColor: config.primary,
                      }}
                      title={color.name}
                    />
                  ))}
                </div>

                <button
                  onClick={handleAddHabit}
                  className="w-full py-2 rounded-lg font-bold text-white transition-all"
                  style={{ backgroundColor: config.primary }}
                >
                  ✓ افزودن
                </button>
              </div>
            )}

            {/* Habits List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {habits.length === 0 ? (
                <div className="text-center py-8 text-gray-600">
                  <p className="text-sm">هیچ عادتی وجود ندارد</p>
                </div>
              ) : (
                habits.map(habit => (
                  <div
                    key={habit.id}
                    onClick={() => setSelectedHabit(habit.id)}
                    className={`p-3 rounded-lg cursor-pointer transition-all border-l-4 ${
                      selectedHabit === habit.id
                        ? 'shadow-lg scale-105'
                        : 'hover:shadow-md'
                    }`}
                    style={{
                      backgroundColor: selectedHabit === habit.id ? config.light : '#F9FAFB',
                      borderLeftColor: habit.color,
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-sm">{habit.name}</h3>
                        <p className="text-xs text-gray-600">{habit.frequency}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteHabit(habit.id)
                        }}
                        className="text-red-500 hover:text-red-700 transition-colors"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Main Content */}
          {currentHabit && (
            <div className="lg:col-span-3 space-y-6">
              
              {/* Habit Header */}
              <div
                className="rounded-2xl p-6 backdrop-blur-lg border border-white border-opacity-20"
                style={{
                  background: `linear-gradient(135deg, ${currentHabit.color}15 0%, ${currentHabit.color}08 100%)`,
                  borderColor: `${currentHabit.color}40`,
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">{currentHabit.name}</h2>
                    <p className="text-sm text-gray-600">تکرار: {currentHabit.frequency}</p>
                  </div>
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center text-2xl"
                    style={{ backgroundColor: currentHabit.color }}
                  >
                    🔥
                  </div>
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'راهنما', value: calculateStreak(currentHabit.completions), icon: '🔥' },
                  { label: 'ماه', value: calculateMonthlyCount(currentHabit.completions), icon: '📅' },
                  { label: 'درصد', value: calculateCompletionRate(currentHabit.completions), icon: '📊' },
                ].map((stat, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl p-4 backdrop-blur-lg border border-white border-opacity-20"
                    style={{
                      background: `linear-gradient(135deg, ${currentHabit.color}15 0%, ${currentHabit.color}08 100%)`,
                      borderColor: `${currentHabit.color}40`,
                    }}
                  >
                    <p className="text-xs text-gray-600 mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold" style={{ color: currentHabit.color }}>
                      {stat.value}{stat.label === 'درصد' ? '%' : ''}
                    </p>
                    <p className="text-lg mt-1">{stat.icon}</p>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div
                className="rounded-2xl p-6 backdrop-blur-lg border border-white border-opacity-20"
                style={{
                  background: `linear-gradient(135deg, ${currentHabit.color}15 0%, ${currentHabit.color}08 100%)`,
                  borderColor: `${currentHabit.color}40`,
                }}
              >
                <h3 className="text-lg font-bold mb-4" style={{ color: currentHabit.color }}>
                  📊 آخرین 30 روز
                </h3>
                <CompletionChart habit={currentHabit} />
              </div>

              {/* Calendar View */}
              <div
                className="rounded-2xl p-6 backdrop-blur-lg border border-white border-opacity-20"
                style={{
                  background: `linear-gradient(135deg, ${currentHabit.color}15 0%, ${currentHabit.color}08 100%)`,
                  borderColor: `${currentHabit.color}40`,
                }}
              >
                <h3 className="text-lg font-bold mb-4" style={{ color: currentHabit.color }}>
                  📆 ماه {new Date().toLocaleDateString('fa-IR', { month: 'long' })}
                </h3>
                <CalendarView
                  habit={currentHabit}
                  onToggleCompletion={handleToggleCompletion}
                  habitColor={currentHabit.color}
                />
              </div>
            </div>
          )}

          {/* Empty State */}
          {!currentHabit && (
            <div className="lg:col-span-3 flex items-center justify-center h-96">
              <div className="text-center">
                <p className="text-4xl mb-4">📝</p>
                <p className="text-xl font-bold text-gray-700 mb-2">هیچ عادتی انتخاب‌شده نیست</p>
                <p className="text-gray-600">عادت جدید ایجاد کنید یا یکی را انتخاب کنید</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * Calendar View Component
 * Shows month calendar with completion status
 */
function CalendarView({ habit, onToggleCompletion, habitColor }) {
  const today = new Date()
  const currentMonth = today.getMonth()
  const currentYear = today.getFullYear()
  
  const firstDay = new Date(currentYear, currentMonth, 1)
  const lastDay = new Date(currentYear, currentMonth + 1, 0)
  const prevLastDay = new Date(currentYear, currentMonth, 0)
  
  const firstDayIndex = firstDay.getDay()
  const lastDayIndex = lastDay.getDay()
  const prevDays = prevLastDay.getDate() - firstDayIndex + 1
  const daysInMonth = lastDay.getDate()
  
  const dayNames = ['ش', 'ی', 'د', 'س', 'چ', 'ج', 'ع']
  
  const days = []
  
  // Previous month days
  for (let i = prevDays; i <= prevLastDay.getDate(); i++) {
    days.push({
      day: i,
      isCurrentMonth: false,
      date: new Date(currentYear, currentMonth - 1, i),
    })
  }
  
  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({
      day: i,
      isCurrentMonth: true,
      date: new Date(currentYear, currentMonth, i),
    })
  }
  
  // Next month days
  for (let i = 1; days.length % 7 !== 0; i++) {
    days.push({
      day: i,
      isCurrentMonth: false,
      date: new Date(currentYear, currentMonth + 1, i),
    })
  }

  const getDayStatus = (date) => {
    const dateStr = date.toISOString().split('T')[0]
    return habit.completions[dateStr]
  }

  return (
    <div>
      <div className="grid grid-cols-7 gap-2 mb-4">
        {dayNames.map(day => (
          <div key={day} className="text-center text-xs font-bold text-gray-600 py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((dayObj, idx) => {
          const isCompleted = getDayStatus(dayObj.date)
          const isToday = dayObj.date.toDateString() === new Date().toDateString()

          return (
            <button
              key={idx}
              onClick={() => {
                if (dayObj.isCurrentMonth) {
                  onToggleCompletion(habit.id, dayObj.date)
                }
              }}
              disabled={!dayObj.isCurrentMonth}
              className={`
                aspect-square rounded-lg font-bold text-sm transition-all
                ${dayObj.isCurrentMonth ? 'cursor-pointer hover:shadow-lg' : 'cursor-not-allowed opacity-30'}
                ${isToday ? 'ring-2 ring-offset-2' : ''}
                ${isCompleted
                  ? 'text-white'
                  : 'border-2'
                }
              `}
              style={{
                backgroundColor: isCompleted ? habitColor : 'transparent',
                borderColor: dayObj.isCurrentMonth ? '#E0E0E0' : 'transparent',
                outlineColor: habitColor,
              }}
            >
              {dayObj.day}
            </button>
          )
        })}
      </div>

      <div className="mt-6 flex gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{ backgroundColor: habitColor }}></div>
          <span>تکمیل‌شده</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded border-2" style={{ borderColor: '#E0E0E0' }}></div>
          <span>تکمیل‌نشده</span>
        </div>
      </div>
    </div>
  )
}

/**
 * Completion Chart Component
 * Shows 30-day completion trend
 */
function CompletionChart({ habit }) {
  const getLast30Days = () => {
    const days = []
    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      days.push(date)
    }
    return days
  }

  const last30Days = getLast30Days()
  const completionData = last30Days.map(date => {
    const dateStr = date.toISOString().split('T')[0]
    return habit.completions[dateStr] ? 1 : 0
  })

  const labels = last30Days.map(date =>
    date.toLocaleDateString('fa-IR', { month: 'numeric', day: 'numeric' })
  )

  const data = {
    labels,
    datasets: [
      {
        label: 'تکمیل‌شده',
        data: completionData,
        borderColor: habit.color,
        backgroundColor: `${habit.color}20`,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: habit.color,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: `${habit.color}cc`,
        padding: 12,
        titleFont: { size: 12 },
        bodyFont: { size: 12 },
        callbacks: {
          label: (context) => {
            return context.raw === 1 ? '✓ تکمیل‌شده' : 'تکمیل‌نشده'
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 1,
        ticks: {
          stepSize: 1,
          display: false,
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: { size: 10 },
        },
      },
    },
  }

  return <Line data={data} options={options} height={80} />
}

/**
 * Calculate current streak
 */
function calculateStreak(completions) {
  let streak = 0
  const today = new Date()

  for (let i = 0; i < 365; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]

    if (completions[dateStr]) {
      streak++
    } else if (i > 0) {
      break
    }
  }

  return streak
}

/**
 * Calculate completions this month
 */
function calculateMonthlyCount(completions) {
  const today = new Date()
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0)

  let count = 0
  for (const dateStr in completions) {
    if (completions[dateStr]) {
      const date = new Date(dateStr)
      if (date >= monthStart && date <= monthEnd) {
        count++
      }
    }
  }

  return count
}

/**
 * Calculate completion percentage for last 30 days
 */
function calculateCompletionRate(completions) {
  const last30Days = 30
  let completed = 0

  for (let i = 0; i < last30Days; i++) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]

    if (completions[dateStr]) {
      completed++
    }
  }

  return Math.round((completed / last30Days) * 100)
}
