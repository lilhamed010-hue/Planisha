import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext()

const themeConfig = {
  'rose-burgundy': {
    name: 'rose-burgundy',
    primary: '#A83255',
    accent: '#F2C1C7',
    light: '#FDF2F7',
    dark: '#6B1B35',
    text: '#1A1A1A',
    background: '#FFFFFF',
    css: {
      'background-color': '#FFFFFF',
      'color': '#1A1A1A'
    }
  },
  'light': {
    name: 'light',
    primary: '#F5F5F5',
    accent: '#E0E0E0',
    text: '#1A1A1A',
    background: '#FFFFFF',
    css: {
      'background-color': '#FFFFFF',
      'color': '#1A1A1A'
    }
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // Get theme from localStorage or default to 'rose-burgundy'
    const savedTheme = localStorage.getItem('app-theme')
    return savedTheme || 'rose-burgundy'
  })

  useEffect(() => {
    // Save theme to localStorage
    localStorage.setItem('app-theme', theme)
    
    // Apply theme colors to document
    const config = themeConfig[theme]
    document.documentElement.style.setProperty('--color-primary', config.primary)
    document.documentElement.style.setProperty('--color-accent', config.accent)
    document.documentElement.style.setProperty('--color-text', config.text)
    document.documentElement.style.setProperty('--color-background', config.background)
    
    // Apply to body
    Object.entries(config.css).forEach(([key, value]) => {
      document.body.style[key] = value
    })
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'rose-burgundy' ? 'light' : 'rose-burgundy')
  }

  const value = {
    theme,
    setTheme,
    toggleTheme,
    config: themeConfig[theme]
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}
