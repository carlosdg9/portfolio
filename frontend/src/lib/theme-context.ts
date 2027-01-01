import { createContext, useContext } from 'react'

export type Theme = 'light' | 'dark'

export interface ThemeTransitionOrigin {
  x: number
  y: number
}

export const ThemeContext = createContext<{
  theme: Theme
  toggleTheme: (origin?: ThemeTransitionOrigin) => void
} | null>(null)

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}
