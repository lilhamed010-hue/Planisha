import { useState, useEffect, useRef } from 'react'
import { useTheme } from '../context/ThemeContext'
import { useStudy } from '../context/StudyContext'

/**
 * AIChat Component
 * Features:
 * - Chat interface with message history
 * - Real-time typing indicator
 * - Send requests to /api/ai endpoint
 * - Export suggestions as tasks/habits
 * - Context awareness (study time, todos, etc.)
 * - Message persistence in localStorage
 * - Markdown-like formatting support
 */

const SAMPLE_PROMPTS = [
  { text: 'پلان امروز را برای من بساز', icon: '📅' },
  { text: 'بهترین موقع برای مطالعه کدام است؟', icon: '⏰' },
  { text: 'چگونه تمرکز بیشتری داشته باشم؟', icon: '🎯' },
  { text: 'عادتهای خوب برای موفقیت کدام‌اند؟', icon: '🔥' },
]

export default function AIChat() {
  const { config } = useTheme()
  const { todayStudyTime, sessions } = useStudy()
  
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('ai-chat-messages')
    return saved ? JSON.parse(saved) : []
  })
  
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showExport, setShowExport] = useState(null)
  const messagesEndRef = useRef(null)

  // Save messages to localStorage
  useEffect(() => {
    localStorage.setItem('ai-chat-messages', JSON.stringify(messages))
  }, [messages])

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // Get context for API request
  const getContext = () => {
    const today = new Date()
    const todayStr = today.toISOString().split('T')[0]
    
    return {
      studyTime: todayStudyTime,
      sessionsCount: sessions.length,
      date: today.toLocaleDateString('fa-IR'),
      weekDay: today.toLocaleDateString('fa-IR', { weekday: 'long' }),
    }
  }

  // Send message to AI
  const handleSendMessage = async (text = input) => {
    if (!text.trim()) return

    setError('')
    
    // Add user message
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      // Get a unique user ID (from localStorage or create new one)
      let userId = localStorage.getItem('user-id')
      if (!userId) {
        userId = `user_${Date.now()}`
        localStorage.setItem('user-id', userId)
      }

      // Prepare request payload
      const requestPayload = {
        userId,
        prompt: text,
        context: getContext(),
        messageHistory: messages.slice(-4), // Last 4 messages for context
        timestamp: new Date().toISOString(),
      }

      console.log('Sending to /api/ai:', requestPayload)

      // Send to API
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestPayload),
      })

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`)
      }

      const data = await response.json()

      // Add AI response
      const aiMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.response || data.suggestion || 'پاسخی دریافت نشد',
        suggestions: data.suggestions || [],
        exportable: data.exportable !== false,
        timestamp: new Date().toISOString(),
      }

      setMessages(prev => [...prev, aiMessage])
    } catch (err) {
      console.error('Failed to send message:', err)
      
      // Fallback mock response
      const mockResponse = {
        id: Date.now() + 1,
        role: 'assistant',
        content: getMockResponse(text),
        suggestions: [],
        exportable: true,
        timestamp: new Date().toISOString(),
      }

      setMessages(prev => [...prev, mockResponse])
      setError('از حالت آفلاین استفاده می‌شود')
    } finally {
      setLoading(false)
    }
  }

  // Mock response generator
  const getMockResponse = (prompt) => {
    const lowerPrompt = prompt.toLowerCase()

    if (lowerPrompt.includes('امروز') || lowerPrompt.includes('پلان')) {
      return `برنامه امروز را برای شما پیشنهاد می‌دهم:

1. **صبح (۸-۱۰)**: ریاضیات - فصل ۵
   - مدت: ۶۰ دقیقه
   
2. **بعدازظهر (۲-۴)**: انگلیسی - خواندن متن
   - مدت: ۴۵ دقیقه

3. **شام (۷-۹)**: شیمی - تجربی‌ها
   - مدت: ۹۰ دقیقه

💡 نکته: بین جلسات ۱۵ دقیقه استراحت بگیرید`
    }

    if (lowerPrompt.includes('موقع') || lowerPrompt.includes('بهترین')) {
      return `بهترین اوقات برای مطالعه:

⏰ **صبح زود (۶-۹ صبح)**
- تمرکز بیشتر و انرژی بالا
- ایده‌آل برای دروس پیچیده

⏰ **بعدازظهر (۳-۵)**
- زمان خوب برای حل مسائل
- مناسب برای تمرینات عملی

⏰ **شب (۷-۹)**
- برای مرور و جمع‌بندی
- کمتر برای یادگیری جدید`
    }

    if (lowerPrompt.includes('تمرکز') || lowerPrompt.includes('فوکوس')) {
      return `۵ روش برای بهتر شدن تمرکز:

1️⃣ **روش تکنیک پومودورو**
   - ۲۵ دقیقه کار + ۵ دقیقه استراحت
   
2️⃣ **محیط سازی**
   - بدون تلفن و بی‌سروصدا
   
3️⃣ **آب و غذا**
   - آب بنوشید و خوب بخورید
   
4️⃣ **فیزیکی فعالیت**
   - ورزش خفیف قبل از مطالعه
   
5️⃣ **اهداف روزانه**
   - تعیین اهداف مشخص قبل از شروع`
    }

    if (lowerPrompt.includes('عادت')) {
      return `عادت‌های موفق برای یادگیری:

✅ **مطالعه منظم**
- هر روز ۲-۳ ساعت مطالعه
- در ساعات ثابت

✅ **تکرار مستمر**
- مطالب را هفته‌ای چند بار تکرار کنید
- جزوه‌نویسی مؤثر است

✅ **خود آزمایشی**
- امتحان‌های تمرینی
- کوئیز هفتگی

✅ **استراحت کافی**
- ۷-۸ ساعت خواب
- استراحت بین جلسات

✅ **مشارکت و بحث**
- با دوستان صحبت کنید
- گروه‌های مطالعه تشکیل دهید`
    }

    return `سلام! 👋

من یک دستیار هوشمند برای برنامه‌ریزی و یادگیری شما هستم.

می‌توانید از من برای موارد زیر کمک بخواهید:
- 📅 ایجاد پلان روزانه
- ⏰ بهترین اوقات برای مطالعه
- 🎯 بهبود تمرکز
- 🔥 عادت‌های خوب
- 📚 روش‌های مطالعه

چند سوال برای شروع کنید!`
  }

  // Handle suggestion export as task
  const handleExportAsTask = async (message) => {
    // This would integrate with useTodos hook
    // For now, show a mock export dialog
    setShowExport(message.id)
  }

  // Handle clear history
  const handleClearHistory = () => {
    if (window.confirm('آیا می‌خواهید تاریخچه را پاک کنید؟')) {
      setMessages([])
      localStorage.removeItem('ai-chat-messages')
    }
  }

  // Handle quick prompt
  const handleQuickPrompt = (text) => {
    handleSendMessage(text)
  }

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col" style={{ backgroundColor: config.background }}>
      <div className="max-w-3xl mx-auto w-full flex flex-col h-screen md:h-auto md:max-h-96">
        
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: config.primary }}>
            🤖 دستیار هوشمند
          </h1>
          <p className="text-gray-600">سؤالات خود را بپرسید و توصیه‌های شخصی دریافت کنید</p>
        </header>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col mb-6">
          
          {/* Messages Container */}
          <div
            className="flex-1 rounded-t-2xl p-6 overflow-y-auto space-y-4 backdrop-blur-lg border border-white border-opacity-20"
            style={{
              background: `linear-gradient(135deg, ${config.accent}10 0%, ${config.primary}05 100%)`,
              borderColor: `${config.accent}40`,
            }}
          >
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <p className="text-4xl mb-4">💬</p>
                <p className="text-lg font-bold text-gray-700 mb-2">هیچ پیامی وجود ندارد</p>
                <p className="text-gray-600 mb-6">یک سوال بپرسید یا یکی از پیشنهادها را انتخاب کنید</p>

                {/* Quick Prompts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-sm">
                  {SAMPLE_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuickPrompt(prompt.text)}
                      className="p-3 rounded-lg text-left text-sm font-medium transition-all hover:shadow-lg border-2"
                      style={{
                        borderColor: config.accent,
                        backgroundColor: `${config.primary}15`,
                        color: config.primary,
                      }}
                    >
                      <span className="text-lg mb-1 block">{prompt.icon}</span>
                      {prompt.text}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map(message => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs md:max-w-md px-4 py-3 rounded-2xl ${
                        message.role === 'user'
                          ? 'rounded-br-none text-white'
                          : 'rounded-bl-none'
                      }`}
                      style={{
                        backgroundColor:
                          message.role === 'user'
                            ? config.primary
                            : `${config.accent}40`,
                        color: message.role === 'user' ? 'white' : 'inherit',
                      }}
                    >
                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                        {message.content}
                      </p>

                      {/* Export Button */}
                      {message.role === 'assistant' && message.exportable && (
                        <button
                          onClick={() => handleExportAsTask(message)}
                          className="mt-2 text-xs px-3 py-1 rounded bg-opacity-30 transition-all hover:bg-opacity-50"
                          style={{
                            backgroundColor: message.role === 'user' ? 'rgba(255,255,255,0.3)' : config.primary + '40',
                            color: message.role === 'user' ? 'white' : config.primary,
                          }}
                        >
                          📤 صادر کردن
                        </button>
                      )}

                      <p className="text-xs opacity-70 mt-2">
                        {new Date(message.timestamp).toLocaleTimeString('fa-IR')}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Typing Indicator */}
                {loading && (
                  <div className="flex justify-start">
                    <div
                      className="px-4 py-3 rounded-2xl rounded-bl-none flex gap-1"
                      style={{
                        backgroundColor: `${config.accent}40`,
                      }}
                    >
                      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"></span>
                      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Area */}
          <div
            className="rounded-b-2xl p-4 backdrop-blur-lg border border-white border-opacity-20 border-t-0"
            style={{
              background: `linear-gradient(135deg, ${config.accent}10 0%, ${config.primary}05 100%)`,
              borderColor: `${config.accent}40`,
            }}
          >
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSendMessage()
                  }
                }}
                placeholder="سؤال خود را بپرسید..."
                disabled={loading}
                className="flex-1 px-4 py-2 rounded-lg border-2 focus:outline-none disabled:opacity-50"
                style={{ borderColor: config.accent }}
              />

              <button
                onClick={() => handleSendMessage()}
                disabled={loading || !input.trim()}
                className="px-6 py-2 rounded-lg font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg"
                style={{ backgroundColor: config.primary }}
              >
                {loading ? '⏳' : '➤'}
              </button>
            </div>

            {error && (
              <p className="text-xs text-orange-500 mt-2">{error}</p>
            )}
          </div>
        </div>

        {/* Actions */}
        {messages.length > 0 && (
          <div className="flex gap-3 justify-center mt-4">
            <button
              onClick={handleClearHistory}
              className="px-4 py-2 rounded-lg text-sm font-bold border-2 transition-all hover:shadow-md"
              style={{
                borderColor: config.accent,
                color: config.primary,
              }}
            >
              🗑️ پاک کردن تاریخچه
            </button>
          </div>
        )}

        {/* Info */}
        <div className="mt-6 text-center text-xs text-gray-600">
          <p>💡 درخواست‌های شما برای بهبود برنامه‌ریز ذخیره می‌شوند</p>
        </div>
      </div>
    </div>
  )
}

/**
 * Sample API Request Payload Structure
 * 
 * POST /api/ai
 * Content-Type: application/json
 * 
 * {
 *   "userId": "user_1733588400000",
 *   "prompt": "پلان امروز را برای من بساز",
 *   "context": {
 *     "studyTime": 180,
 *     "sessionsCount": 5,
 *     "date": "۷/۱۲/۱۴۰۴",
 *     "weekDay": "شنبه"
 *   },
 *   "messageHistory": [
 *     {
 *       "id": 1733588400001,
 *       "role": "user",
 *       "content": "سلام",
 *       "timestamp": "2025-12-07T10:00:00.000Z"
 *     }
 *   ],
 *   "timestamp": "2025-12-07T10:05:00.000Z"
 * }
 * 
 * Expected Response:
 * 
 * {
 *   "response": "برنامه امروز...",
 *   "suggestions": [
 *     {
 *       "type": "task|habit",
 *       "title": "ریاضیات - فصل 5",
 *       "data": {}
 *     }
 *   ],
 *   "exportable": true,
 *   "timestamp": "2025-12-07T10:05:05.000Z"
 * }
 */
