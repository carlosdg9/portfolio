import { useEffect, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { ThemeContext, type Theme, type ThemeTransitionOrigin } from './theme-context'

function readThemeCookie(): Theme | null {
  const match = document.cookie.match(/(?:^|; )cd_theme=([^;]*)/)
  const value = match ? decodeURIComponent(match[1]) : null
  return value === 'light' || value === 'dark' ? value : null
}

function writeThemeCookie(theme: Theme) {
  const host = window.location.hostname
  const domainAttr =
    host === 'carlosdiaz.pro' || host.endsWith('.carlosdiaz.pro')
      ? '; Domain=.carlosdiaz.pro'
      : ''
  document.cookie = `cd_theme=${theme}${domainAttr}; Path=/; Max-Age=31536000; SameSite=Lax`
}

function getInitialTheme(): Theme {
  const cookieTheme = readThemeCookie()
  if (cookieTheme) return cookieTheme
  const stored = localStorage.getItem('theme')
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    if (localStorage.getItem('theme') || readThemeCookie()) return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const listener = (event: MediaQueryListEvent) => setTheme(event.matches ? 'dark' : 'light')
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }, [])

  function commitTheme(next: Theme) {
    localStorage.setItem('theme', next)
    writeThemeCookie(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
    setTheme(next)
  }

  function toggleTheme(origin?: ThemeTransitionOrigin) {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'

    const canUseViewTransition =
      typeof document !== 'undefined' &&
      'startViewTransition' in document &&
      typeof document.startViewTransition === 'function' &&
      !prefersReducedMotion() &&
      typeof document.documentElement.animate === 'function'

    if (!canUseViewTransition) {
      commitTheme(next)
      return
    }

    const x = origin?.x ?? window.innerWidth / 2
    const y = origin?.y ?? window.innerHeight / 2
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )

    const root = document.documentElement
    root.classList.add('theme-transitioning')

    try {
      const transition = document.startViewTransition(() => {
        flushSync(() => {
          commitTheme(next)
        })
      })

      void transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 540,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          )
        })
        .catch(() => {
          // Graceful fallback if View Transition is aborted
        })

      void transition.finished
        .catch(() => {})
        .finally(() => {
          root.classList.remove('theme-transitioning')
        })
    } catch {
      root.classList.remove('theme-transitioning')
      commitTheme(next)
    }
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}
