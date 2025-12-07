import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { StudyProvider } from './context/StudyContext'
import Header from './components/Header'
import Footer from './components/Footer'
import Dashboard from './components/Dashboard'
import HabitTracker from './components/HabitTracker'
import Home from './pages/Home'
import About from './pages/About'
import StudyPlanner from './pages/StudyPlanner'
import Todo from './pages/Todo'
import AIChat from './pages/AIChat'

function AppContent() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/planner" element={<StudyPlanner />} />
            <Route path="/habits" element={<HabitTracker />} />
            <Route path="/todo" element={<Todo />} />
            <Route path="/ai" element={<AIChat />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <StudyProvider>
        <AppContent />
      </StudyProvider>
    </ThemeProvider>
  )
}
