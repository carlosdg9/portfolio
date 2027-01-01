import type { MouseEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useLanguage } from '../lib/language'
import { useTheme } from '../lib/theme-context'

export default function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme()
  const { t } = useLanguage()
  const reducedMotion = useReducedMotion()

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const hasPointerCoords = event.clientX !== 0 || event.clientY !== 0
    const x = hasPointerCoords ? event.clientX : rect.left + rect.width / 2
    const y = hasPointerCoords ? event.clientY : rect.top + rect.height / 2
    toggleTheme({ x, y })
  }

  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={t.nav.toggleTheme}
      aria-pressed={isDark}
      title={t.nav.toggleTheme}
      className="group relative flex size-10 shrink-0 touch-manipulation items-center justify-center overflow-hidden rounded-xl border border-line bg-surface text-foreground transition-colors hover:border-foreground/25 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link sm:size-8 sm:rounded-lg"
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.svg
            key="sun"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            className="size-4.5 text-amber-400 transition-transform duration-300 group-hover:rotate-45 group-hover:scale-110 sm:size-4"
            initial={reducedMotion ? false : { scale: 0.5, rotate: -90, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { scale: 0.5, rotate: 90, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4.2" fill="currentColor" fillOpacity="0.28" />
            <path
              strokeLinecap="round"
              d="M12 2v2.2M12 19.8V22M4.93 4.93l1.55 1.55M17.52 17.52l1.55 1.55M2 12h2.2M19.8 12H22M4.93 19.07l1.55-1.55M17.52 6.48l1.55-1.55"
            />
          </motion.svg>
        ) : (
          <motion.svg
            key="eclipse-moon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            className="size-4.5 text-indigo-600 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110 sm:size-4"
            initial={reducedMotion ? false : { scale: 0.5, rotate: 65, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { scale: 0.5, rotate: -65, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="currentColor"
              fillOpacity="0.18"
              d="M20.4 13.6A8.4 8.4 0 1 1 10.4 3.6a6.6 6.6 0 0 0 10 10Z"
            />
            <path
              strokeLinecap="round"
              d="M18.5 4.2v2.4M17.3 5.4h2.4M15.2 8.2v1.2M14.6 8.8h1.2"
              className="opacity-85"
            />
          </motion.svg>
        )}
      </AnimatePresence>
    </button>
  )
}
