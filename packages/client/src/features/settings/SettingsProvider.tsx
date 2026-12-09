import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useLocalStorage } from '@/shared/hooks/useLocalStorage'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'

type Theme = 'light' | 'dark' | 'system'

interface SettingsContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
  resolvedTheme: 'light' | 'dark'
  systemTheme: 'light' | 'dark'
}

const SettingsContext = createContext<SettingsContextType | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useLocalStorage<Theme>('ak_theme', 'system')
  const systemPrefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  const systemTheme = systemPrefersDark ? 'dark' : 'light'

  const resolvedTheme = theme === 'system' ? systemTheme : theme

  useEffect(() => {
    const root = document.documentElement
    if (resolvedTheme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [resolvedTheme])

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme)
  }, [setThemeState])

  return (
    <SettingsContext.Provider value={{ theme, setTheme, resolvedTheme, systemTheme }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(SettingsContext)
  if (!context) throw new Error('useTheme must be used within a SettingsProvider')
  return context
}