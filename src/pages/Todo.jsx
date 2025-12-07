import { useState, useEffect } from 'react'
import { useTheme } from '../context/ThemeContext'

/**
 * Todo Context and Hook
 * Manages todos with localStorage persistence
 */

const CATEGORIES = [
  { name: 'کار', emoji: '💼', color: '#3B82F6' },
  { name: 'شخصی', emoji: '👤', color: '#EC4899' },
  { name: 'خرید', emoji: '🛒', color: '#F59E0B' },
  { name: 'صحت', emoji: '❤️', color: '#EF4444' },
  { name: 'یادگیری', emoji: '📚', color: '#8B5CF6' },
  { name: 'دیگر', emoji: '✨', color: '#06B6D4' },
]

const PRIORITIES = [
  { name: 'کم', value: 1, color: '#10B981' },
  { name: 'متوسط', value: 2, color: '#F59E0B' },
  { name: 'زیاد', value: 3, color: '#EF4444' },
]

// localStorage management
const getTodosFromStorage = () => {
  const saved = localStorage.getItem('todos')
  return saved ? JSON.parse(saved) : []
}

const saveTodosToStorage = (todos) => {
  localStorage.setItem('todos', JSON.stringify(todos))
}

export function useTodos() {
  const [todos, setTodos] = useState(getTodosFromStorage)

  useEffect(() => {
    saveTodosToStorage(todos)
  }, [todos])

  const addTodo = (todo) => {
    const newTodo = {
      id: Date.now(),
      title: todo.title,
      dueDate: todo.dueDate,
      category: todo.category,
      priority: todo.priority,
      completed: false,
      createdAt: new Date().toISOString(),
      order: todos.length,
    }
    setTodos([...todos, newTodo])
    return newTodo
  }

  const updateTodo = (id, updates) => {
    setTodos(todos.map(t => (t.id === id ? { ...t, ...updates } : t)))
  }

  const deleteTodo = (id) => {
    setTodos(todos.filter(t => t.id !== id))
  }

  const toggleTodo = (id) => {
    setTodos(
      todos.map(t =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    )
  }

  const reorderTodos = (fromIndex, toIndex) => {
    const newTodos = [...todos]
    const [movedTodo] = newTodos.splice(fromIndex, 1)
    newTodos.splice(toIndex, 0, movedTodo)
    
    // Update order property
    newTodos.forEach((todo, idx) => {
      todo.order = idx
    })
    
    setTodos(newTodos)
  }

  const getFilteredTodos = (filter) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay())
    
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 6)

    return todos.filter(todo => {
      if (filter === 'today') {
        const todoDate = new Date(todo.dueDate)
        todoDate.setHours(0, 0, 0, 0)
        return todoDate.getTime() === today.getTime() && !todo.completed
      }
      if (filter === 'week') {
        const todoDate = new Date(todo.dueDate)
        return todoDate >= weekStart && todoDate <= weekEnd && !todo.completed
      }
      return true
    })
  }

  const getTodoStats = () => {
    return {
      total: todos.length,
      completed: todos.filter(t => t.completed).length,
      pending: todos.filter(t => !t.completed).length,
      today: todos.filter(t => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const todoDate = new Date(t.dueDate)
        todoDate.setHours(0, 0, 0, 0)
        return todoDate.getTime() === today.getTime() && !t.completed
      }).length,
    }
  }

  return {
    todos,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    reorderTodos,
    getFilteredTodos,
    getTodoStats,
  }
}

/**
 * TodoItem Component
 * Individual task item with drag & drop
 */
function TodoItem({ todo, onToggle, onDelete, onDragStart, onDragOver, onDrop, isDragging }) {
  const { config } = useTheme()
  const category = CATEGORIES.find(c => c.name === todo.category)
  const priority = PRIORITIES.find(p => p.value === todo.priority)

  const dueDate = new Date(todo.dueDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  dueDate.setHours(0, 0, 0, 0)

  const isOverdue = dueDate < today && !todo.completed
  const isToday = dueDate.getTime() === today.getTime()

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`
        rounded-2xl p-4 backdrop-blur-lg border border-white border-opacity-20
        transition-all duration-300 cursor-move group
        ${isDragging ? 'opacity-50 scale-95' : ''}
        ${todo.completed ? 'opacity-60' : ''}
        ${isOverdue ? 'border-red-400 border-opacity-40' : ''}
      `}
      style={{
        background: `linear-gradient(135deg, ${category?.color}15 0%, ${category?.color}08 100%)`,
        borderColor: isOverdue ? '#EF4444' : `${category?.color}40`,
      }}
    >
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
          className="w-5 h-5 mt-1 cursor-pointer rounded"
          style={{ accentColor: config.primary }}
        />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3
              className={`font-bold break-words ${
                todo.completed ? 'line-through text-gray-500' : ''
              }`}
            >
              {todo.title}
            </h3>
            <button
              onClick={() => onDelete(todo.id)}
              className="text-red-500 hover:text-red-700 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0"
            >
              🗑
            </button>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-3">
            {category && (
              <span
                className="text-xs font-bold px-2 py-1 rounded-full text-white"
                style={{ backgroundColor: category.color }}
              >
                {category.emoji} {category.name}
              </span>
            )}

            <span
              className="text-xs font-bold px-2 py-1 rounded-full text-white"
              style={{ backgroundColor: priority?.color }}
            >
              {priority?.name}
            </span>

            {isToday && (
              <span className="text-xs font-bold px-2 py-1 rounded-full bg-blue-500 text-white">
                📅 امروز
              </span>
            )}

            {isOverdue && (
              <span className="text-xs font-bold px-2 py-1 rounded-full bg-red-500 text-white">
                ⚠️ سرجمع‌شده
              </span>
            )}
          </div>

          {/* Due Date */}
          <p className="text-xs text-gray-600">
            📅 {dueDate.toLocaleDateString('fa-IR')}
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * Todo Page Component
 * Main page with filtering and task management
 */
export default function Todo() {
  const { config } = useTheme()
  const {
    todos,
    addTodo,
    deleteTodo,
    toggleTodo,
    reorderTodos,
    getFilteredTodos,
    getTodoStats,
  } = useTodos()

  const [filter, setFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [draggedIndex, setDraggedIndex] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    dueDate: new Date().toISOString().split('T')[0],
    category: 'دیگر',
    priority: 2,
  })

  const filteredTodos = getFilteredTodos(filter)
  const stats = getTodoStats()

  // Handle add todo
  const handleAddTodo = () => {
    if (!formData.title.trim()) return

    addTodo({
      title: formData.title,
      dueDate: formData.dueDate,
      category: formData.category,
      priority: parseInt(formData.priority),
    })

    setFormData({
      title: '',
      dueDate: new Date().toISOString().split('T')[0],
      category: 'دیگر',
      priority: 2,
    })
    setShowForm(false)
  }

  // Drag handlers
  const handleDragStart = (e, index) => {
    setDraggedIndex(index)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e, toIndex) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === toIndex) {
      setDraggedIndex(null)
      return
    }

    reorderTodos(draggedIndex, toIndex)
    setDraggedIndex(null)
  }

  return (
    <div className="min-h-screen p-4 md:p-8" style={{ backgroundColor: config.background }}>
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: config.primary }}>
            ✓ لیست کارها
          </h1>
          <p className="text-gray-600">تکالیفتان را مدیریت کنید و ردیابی کنید</p>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'کل', value: stats.total, icon: '📋' },
            { label: 'باقی‌مانده', value: stats.pending, icon: '⏳' },
            { label: 'تکمیل‌شده', value: stats.completed, icon: '✓' },
            { label: 'امروز', value: stats.today, icon: '📅' },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="rounded-2xl p-4 backdrop-blur-lg border border-white border-opacity-20"
              style={{
                background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
                borderColor: `${config.accent}40`,
              }}
            >
              <p className="text-2xl mb-1">{stat.icon}</p>
              <p className="text-xs text-gray-600">{stat.label}</p>
              <p className="text-2xl font-bold" style={{ color: config.primary }}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { label: 'همه', value: 'all' },
            { label: 'امروز', value: 'today' },
            { label: 'این هفته', value: 'week' },
          ].map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-4 py-2 rounded-lg font-bold transition-all ${
                filter === f.value
                  ? 'text-white shadow-lg scale-105'
                  : 'border-2 text-gray-700 hover:bg-opacity-50'
              }`}
              style={{
                backgroundColor: filter === f.value ? config.primary : 'transparent',
                borderColor: filter === f.value ? 'transparent' : config.accent,
                color: filter === f.value ? 'white' : config.primary,
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Add Todo Button */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full px-6 py-3 rounded-lg font-bold text-white transition-all hover:shadow-lg mb-6"
          style={{ backgroundColor: config.primary }}
        >
          {showForm ? '✕ لغو' : '+ افزودن کار جدید'}
        </button>

        {/* Add Todo Form */}
        {showForm && (
          <div
            className="rounded-2xl p-6 mb-6 backdrop-blur-lg border border-white border-opacity-20 space-y-4"
            style={{
              background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
              borderColor: `${config.accent}40`,
            }}
          >
            <div>
              <label className="block text-sm font-bold mb-2">عنوان</label>
              <input
                type="text"
                placeholder="نام کار..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border-2 focus:outline-none"
                style={{ borderColor: config.accent }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-2">تاریخ</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border-2 focus:outline-none"
                  style={{ borderColor: config.accent }}
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">اولویت</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border-2 focus:outline-none"
                  style={{ borderColor: config.accent }}
                >
                  {PRIORITIES.map(p => (
                    <option key={p.value} value={p.value}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-2">دسته‌بندی</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border-2 focus:outline-none"
                style={{ borderColor: config.accent }}
              >
                {CATEGORIES.map(c => (
                  <option key={c.name} value={c.name}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleAddTodo}
              className="w-full py-3 rounded-lg font-bold text-white transition-all hover:shadow-lg"
              style={{ backgroundColor: config.primary }}
            >
              ✓ افزودن کار
            </button>
          </div>
        )}

        {/* Todos List */}
        <div className="space-y-3">
          {filteredTodos.length === 0 ? (
            <div
              className="rounded-2xl p-12 text-center backdrop-blur-lg border border-white border-opacity-20"
              style={{
                background: `linear-gradient(135deg, ${config.accent}15 0%, ${config.primary}10 100%)`,
                borderColor: `${config.accent}40`,
              }}
            >
              <p className="text-4xl mb-4">📭</p>
              <p className="text-lg font-bold text-gray-700 mb-2">کاری وجود ندارد</p>
              <p className="text-gray-600">کار جدیدی اضافه کنید تا شروع کنید</p>
            </div>
          ) : (
            filteredTodos.map((todo, idx) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, idx)}
                isDragging={draggedIndex === idx}
              />
            ))
          )}
        </div>

        {/* Legend */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm font-bold text-gray-700 mb-3">راهنما:</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="flex items-center gap-2 text-sm">
              <span>🖱️</span>
              <span>بکشید و رها کنید برای تغییر ترتیب</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span>✓</span>
              <span>برای علامت‌گذاری تکمیل کلیک کنید</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span>⚠️</span>
              <span>سرجمع‌شده: تاریخ گذشته</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
