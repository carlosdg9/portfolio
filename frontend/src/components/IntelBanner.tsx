import { useEffect, useMemo, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { useLanguage } from '../lib/language'
import {
  RADAR_FULL_VIEW_URL,
  fetchLatestRadar,
  isSafeHttpsUrl,
  selectTopSignalItems,
  type RadarSeverity,
} from '../lib/radar'
import { getCategoryLabel } from '../pulse/pulseData'

const ROTATE_INTERVAL_MS = 6500
const MAX_BANNER_ITEMS = 6

const CATEGORY_BADGE_STYLES: Record<string, string> = {
  VULNERABILITY:
    'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-300',
  CYBER_THREAT:
    'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300',
  AI_MODELS:
    'border-violet-500/30 bg-violet-500/10 text-violet-800 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-300',
  DEV_TOOLS:
    'border-sky-500/30 bg-sky-500/10 text-sky-800 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300',
}

const DEFAULT_CATEGORY_STYLE =
  'border-line bg-surface text-muted-foreground'

function getSeverityDotClass(severity: RadarSeverity): string {
  switch (severity) {
    case 'CRITICAL':
      return 'bg-rose-500 dark:bg-rose-400'
    case 'HIGH':
      return 'bg-amber-500 dark:bg-amber-400'
    case 'MEDIUM':
      return 'bg-sky-500 dark:bg-sky-400'
    default:
      return 'bg-success'
  }
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = (event: MediaQueryListEvent) => setReduced(event.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return reduced
}

export interface IntelBannerProps {
  baseUrl?: string
  maxItems?: number
  rotateIntervalMs?: number
}

function IntelBanner({
  baseUrl,
  maxItems = MAX_BANNER_ITEMS,
  rotateIntervalMs = ROTATE_INTERVAL_MS,
}: IntelBannerProps) {
  const { lang, t } = useLanguage()
  const prefersReducedMotion = usePrefersReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)

  const { data, isPending, isError } = useQuery({
    queryKey: ['intel-radar-latest', baseUrl ?? 'default'],
    queryFn: ({ signal }) => fetchLatestRadar({ baseUrl, signal }),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  const items = useMemo(() => {
    if (!data?.items.length) return []
    return selectTopSignalItems(data.items, maxItems)
  }, [data, maxItems])

  const isPaused = isHovered || isFocused || prefersReducedMotion
  const safeIndex = items.length > 0 ? activeIndex % items.length : 0

  useEffect(() => {
    if (items.length <= 1 || isPaused) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length)
    }, rotateIntervalMs)
    return () => window.clearInterval(timer)
  }, [items.length, isPaused, rotateIntervalMs])

  if (isPending) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={t.intelBanner.loading}
        className="flex h-11 items-center gap-3 overflow-hidden rounded-2xl border border-line bg-background px-4 shadow-2xs"
      >
        <span className="h-4 w-14 shrink-0 animate-pulse rounded bg-muted" />
        <span className="h-4 w-20 shrink-0 animate-pulse rounded bg-muted" />
        <span className="h-4 flex-1 animate-pulse rounded bg-muted" />
        <span className="hidden h-4 w-16 shrink-0 animate-pulse rounded bg-muted sm:block" />
      </div>
    )
  }

  if (isError || items.length === 0) {
    return null
  }

  const activeItem = items[safeIndex]
  if (!activeItem || !isSafeHttpsUrl(activeItem.url)) {
    return null
  }

  const categoryStyle = CATEGORY_BADGE_STYLES[activeItem.category] ?? DEFAULT_CATEGORY_STYLE
  const severityDotClass = getSeverityDotClass(activeItem.severity)

  function handlePrev() {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length)
  }

  function handleNext() {
    setActiveIndex((prev) => (prev + 1) % items.length)
  }

  function handleBlurCapture(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocused(false)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (items.length <= 1) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      handleNext()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      handlePrev()
    }
  }

  return (
    <aside
      aria-label={t.intelBanner.regionLabel}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={handleBlurCapture}
      onKeyDown={handleKeyDown}
      className="overflow-hidden rounded-2xl border border-line bg-background shadow-2xs"
    >
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 bg-surface/60 px-3.5 py-2.5 sm:flex-nowrap sm:px-4">
        <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          <span className="relative flex size-1.5" aria-hidden="true">
            {!prefersReducedMotion && (
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-55 ${severityDotClass}`}
              />
            )}
            <span className={`relative inline-flex size-1.5 rounded-full ${severityDotClass}`} />
          </span>
          <span>{t.intelBanner.badge}</span>
        </div>

        <span className="hidden h-3.5 w-px shrink-0 bg-line sm:block" aria-hidden="true" />

        <div className="min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeItem.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
              className="flex min-w-0 items-center gap-2"
            >
              <span
                className={`inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-tight ${categoryStyle}`}
              >
                {getCategoryLabel(activeItem.category, lang)}
              </span>

              <a
                href={activeItem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-w-0 flex-1 items-center gap-1.5 text-xs font-medium text-foreground underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
              >
                <span className="truncate">{activeItem.title}</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="size-3 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
                </svg>
              </a>

              <span className="hidden shrink-0 font-mono text-[11px] text-muted-foreground md:inline">
                {activeItem.source}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {items.length > 1 && (
            <div className="flex items-center gap-0.5 font-mono text-[11px] text-muted-foreground">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={t.intelBanner.previousItem}
                className="inline-flex size-6 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-line hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-link"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="size-3.5"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <span className="min-w-6 text-center tabular-nums">
                {safeIndex + 1}/{items.length}
              </span>
              <button
                type="button"
                onClick={handleNext}
                aria-label={t.intelBanner.nextItem}
                className="inline-flex size-6 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-line hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-link"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="size-3.5"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          )}

          <a
            href={RADAR_FULL_VIEW_URL}
            aria-label={t.intelBanner.viewAllAria}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-background px-2 py-1 font-mono text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
          >
            <span>{t.intelBanner.viewAll}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="size-3"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
            </svg>
          </a>
        </div>
      </div>
    </aside>
  )
}

export default IntelBanner
