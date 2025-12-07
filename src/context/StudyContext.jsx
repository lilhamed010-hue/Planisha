import { createContext, useContext, useState, useEffect } from 'react'

/**
 * StudyContext
 * Manages study sessions, Pomodoro timer, and study statistics
 * Persists data to localStorage
 */

const StudyContext = createContext()

const DEFAULT_POMODORO = {
  workDuration: 25, // minutes
  breakDuration: 5, // minutes
}

const DEFAULT_STATE = {
  sessions: [], // Array of study sessions
  todayStudyTime: 0, // Total study time today in minutes
  pomodoroSettings: DEFAULT_POMODORO,
  currentSession: null, // Current active session
}

export function StudyProvider({ children }) {
  const [state, setState] = useState(() => {
    // Load from localStorage on init
    const saved = localStorage.getItem('study-state')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        // Reset today's data if it's a new day
        const today = new Date().toDateString()
        const lastDate = localStorage.getItem('study-date')
        
        if (lastDate !== today) {
          localStorage.setItem('study-date', today)
          return {
            ...parsed,
            todayStudyTime: 0,
            sessions: parsed.sessions.filter(s => {
              const sessionDate = new Date(s.date).toDateString()
              return sessionDate === today
            })
          }
        }
        return parsed
      } catch (err) {
        console.error('Failed to parse study state:', err)
        return DEFAULT_STATE
      }
    }
    localStorage.setItem('study-date', new Date().toDateString())
    return DEFAULT_STATE
  })

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('study-state', JSON.stringify(state))
  }, [state])

  // Add new study session
  const addSession = (subject, duration, date = new Date()) => {
    const newSession = {
      id: Date.now(),
      subject,
      duration, // in minutes
      date: date.toISOString(),
      completed: false,
      completedTime: null,
    }

    setState(prev => ({
      ...prev,
      sessions: [...prev.sessions, newSession],
    }))

    return newSession
  }

  // Update session completion status
  const markSessionComplete = (sessionId) => {
    setState(prev => {
      const updatedSessions = prev.sessions.map(s =>
        s.id === sessionId
          ? { ...s, completed: true, completedTime: new Date().toISOString() }
          : s
      )

      // Calculate today's study time
      const today = new Date().toDateString()
      const todayTime = updatedSessions.reduce((total, s) => {
        const sessionDate = new Date(s.date).toDateString()
        return sessionDate === today && s.completed ? total + s.duration : total
      }, 0)

      return {
        ...prev,
        sessions: updatedSessions,
        todayStudyTime: todayTime,
      }
    })
  }

  // Delete session
  const deleteSession = (sessionId) => {
    setState(prev => {
      const updatedSessions = prev.sessions.filter(s => s.id !== sessionId)

      // Recalculate today's study time
      const today = new Date().toDateString()
      const todayTime = updatedSessions.reduce((total, s) => {
        const sessionDate = new Date(s.date).toDateString()
        return sessionDate === today && s.completed ? total + s.duration : total
      }, 0)

      return {
        ...prev,
        sessions: updatedSessions,
        todayStudyTime: todayTime,
      }
    })
  }

  // Update Pomodoro settings
  const updatePomodoroSettings = (workDuration, breakDuration) => {
    setState(prev => ({
      ...prev,
      pomodoroSettings: {
        workDuration,
        breakDuration,
      },
    }))
  }

  // Set current active session
  const setCurrentSession = (sessionId) => {
    setState(prev => ({
      ...prev,
      currentSession: sessionId,
    }))
  }

  // Clear current session
  const clearCurrentSession = () => {
    setState(prev => ({
      ...prev,
      currentSession: null,
    }))
  }

  // Get sessions for a specific date
  const getSessionsByDate = (date) => {
    const targetDate = date.toDateString()
    return state.sessions.filter(s => {
      const sessionDate = new Date(s.date).toDateString()
      return sessionDate === targetDate
    })
  }

  // Get this week's sessions
  const getThisWeekSessions = () => {
    const today = new Date()
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay()) // Start from Sunday

    return state.sessions.filter(s => {
      const sessionDate = new Date(s.date)
      return sessionDate >= weekStart && sessionDate <= today
    })
  }

  const value = {
    // State
    sessions: state.sessions,
    todayStudyTime: state.todayStudyTime,
    pomodoroSettings: state.pomodoroSettings,
    currentSession: state.currentSession,

    // Actions
    addSession,
    markSessionComplete,
    deleteSession,
    updatePomodoroSettings,
    setCurrentSession,
    clearCurrentSession,

    // Queries
    getSessionsByDate,
    getThisWeekSessions,
  }

  return (
    <StudyContext.Provider value={value}>
      {children}
    </StudyContext.Provider>
  )
}

export function useStudy() {
  const context = useContext(StudyContext)
  if (!context) {
    throw new Error('useStudy must be used within StudyProvider')
  }
  return context
}
