import { useEffect, useState } from 'react'
import { useStudy } from '../context/StudyContext'
import { useTheme } from '../context/ThemeContext'

/**
 * Pomodoro Component
 * Circular progress timer with work/break cycles
 * Features:
 * - 25 min work / 5 min break (configurable)
 * - Circular progress visualization
 * - Start/Pause/Reset controls
 * - Audio notification
 * - Session completion tracking
 */

export default function Pomodoro({ sessionId, onComplete }) {
  const { config } = useTheme()
  const { pomodoroSettings, markSessionComplete } = useStudy()

  const [timeLeft, setTimeLeft] = useState(pomodoroSettings.workDuration * 60) // seconds
  const [totalTime, setTotalTime] = useState(pomodoroSettings.workDuration * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [isBreak, setIsBreak] = useState(false)
  const [sessionsCompleted, setSessionsCompleted] = useState(0)

  // Timer effect
  useEffect(() => {
    let interval
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    } else if (timeLeft === 0 && isRunning) {
      // Timer finished
      playNotification()
      if (!isBreak) {
        // Work session finished, start break
        setSessionsCompleted(prev => prev + 1)
        setIsBreak(true)
        setTotalTime(pomodoroSettings.breakDuration * 60)
        setTimeLeft(pomodoroSettings.breakDuration * 60)
      } else {
        // Break finished, can start new work session
        setIsBreak(false)
        setTotalTime(pomodoroSettings.workDuration * 60)
        setTimeLeft(pomodoroSettings.workDuration * 60)
        setIsRunning(false)
      }
    }
    return () => clearInterval(interval)
  }, [isRunning, timeLeft, isBreak, pomodoroSettings])

  // Play notification sound
  const playNotification = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = 800
      oscillator.type = 'sine'

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    } catch (err) {
      console.log('Notification sound not available:', err)
    }
  }

  // Format time MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  // Calculate circular progress
  const progress = ((totalTime - timeLeft) / totalTime) * 100

  // Handle complete session
  const handleCompleteSession = () => {
    if (sessionId) {
      markSessionComplete(sessionId)
    }
    if (onComplete) {
      onComplete()
    }
    // Reset timer
    setIsRunning(false)
    setIsBreak(false)
    setTimeLeft(pomodoroSettings.workDuration * 60)
    setTotalTime(pomodoroSettings.workDuration * 60)
    setSessionsCompleted(0)
  }

  // Reset timer
  const handleReset = () => {
    setIsRunning(false)
    setIsBreak(false)
    setTimeLeft(pomodoroSettings.workDuration * 60)
    setTotalTime(pomodoroSettings.workDuration * 60)
  }

  return (
    <div className="flex flex-col items-center gap-6 p-6 md:p-8">
      {/* Circular Timer Display */}
      <div className="relative w-48 h-48 md:w-56 md:h-56">
        <svg
          className="w-full h-full transform -rotate-90"
          viewBox="0 0 200 200"
        >
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="#E0E0E0"
            strokeWidth="8"
          />

          {/* Progress circle */}
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke={config.primary}
            strokeWidth="8"
            strokeDasharray={`${(progress / 100) * 565.48} 565.48`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 0.3s linear' }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">
              {isBreak ? '☕ فاصله' : '📚 کار'}
            </p>
            <p
              className="text-5xl md:text-6xl font-bold font-mono"
              style={{ color: config.primary }}
            >
              {formatTime(timeLeft)}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {sessionsCompleted} جلسه تکمیل‌شده
            </p>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="text-center">
        <p className="text-sm font-medium text-gray-700">
          {isRunning
            ? isBreak
              ? 'زمان استراحت...'
              : 'درحال مطالعه...'
            : 'آماده برای شروع'}
        </p>
      </div>

      {/* Controls */}
      <div className="flex gap-3 flex-wrap justify-center">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className="px-6 py-3 rounded-lg font-bold text-white transition-all hover:shadow-lg"
          style={{ backgroundColor: config.primary }}
        >
          {isRunning ? '⏸ توقف' : '▶ شروع'}
        </button>

        <button
          onClick={handleReset}
          className="px-6 py-3 rounded-lg font-bold border-2 transition-all hover:shadow-lg"
          style={{
            borderColor: config.accent,
            color: config.primary,
          }}
        >
          🔄 بازنشانی
        </button>

        {sessionId && (
          <button
            onClick={handleCompleteSession}
            className="px-6 py-3 rounded-lg font-bold text-white transition-all hover:shadow-lg"
            style={{ backgroundColor: '#10B981' }}
          >
            ✓ تکمیل جلسه
          </button>
        )}
      </div>

      {/* Progress info */}
      <div className="w-full max-w-xs">
        <div className="flex justify-between text-xs text-gray-600 mb-2">
          <span>جلسات تکمیل‌شده</span>
          <span>{sessionsCompleted}</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              backgroundColor: config.primary,
              width: `${Math.min((sessionsCompleted / 4) * 100, 100)}%`,
            }}
          ></div>
        </div>
        <p className="text-xs text-gray-600 mt-2 text-center">
          هدف: 4 جلسه در روز
        </p>
      </div>
    </div>
  )
}
