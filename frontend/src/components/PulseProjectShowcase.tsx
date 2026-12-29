import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { useLanguage } from '../lib/language'
import {
  fetchLatestRadar,
  fetchRadarHealth,
  isSafeHttpsUrl,
  selectCuratedHighlights,
} from '../lib/radar'
import {
  PULSE_COPY,
  PULSE_SOURCE_NODES,
  SEVERITY_META,
  formatPulseTime,
  getCategoryBadgeClass,
  getCategoryLabel,
} from '../pulse/pulseData'

const PULSE_STACK = [
  'Python 3.12',
  'Cloudflare R2 + WAF',
  'Pydantic v2 / Zod',
  'React 19',
  'TypeScript',
  'WebGL (cobe)',
]

export interface PulseProjectShowcaseProps {
  baseUrl?: string
}

export default function PulseProjectShowcase({ baseUrl }: PulseProjectShowcaseProps) {
  const { lang, t } = useLanguage()
  const copy = PULSE_COPY[lang]

  const [isOpen, setIsOpen] = useState(true)
  const [activeSignalIdx, setActiveSignalIdx] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const latestQuery = useQuery({
    queryKey: ['intel-radar-latest', baseUrl ?? 'default'],
    queryFn: ({ signal }) => fetchLatestRadar({ baseUrl, signal }),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  const healthQuery = useQuery({
    queryKey: ['intel-radar-health', baseUrl ?? 'default'],
    queryFn: ({ signal }) => fetchRadarHealth({ baseUrl, signal }),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  const highlights = useMemo(() => {
    const items = latestQuery.data?.items ?? []
    return selectCuratedHighlights(items, 4)
  }, [latestQuery.data])

  useEffect(() => {
    if (highlights.length <= 1 || isPaused || !isOpen) return
    const timer = window.setInterval(() => {
      setActiveSignalIdx((prev) => (prev + 1) % highlights.length)
    }, 5200)
    return () => window.clearInterval(timer)
  }, [highlights.length, isPaused, isOpen])

  const health = healthQuery.data
  const totalSources = health?.sources.length ?? PULSE_SOURCE_NODES.length
  const okSources = health
    ? health.sources.filter((s) => s.status === 'OK').length
    : PULSE_SOURCE_NODES.length

  const safeIdx = highlights.length > 0 ? activeSignalIdx % highlights.length : 0
  const activeItem = highlights[safeIdx] ?? null

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Row Header matching Projects.tsx continuity */}
      <div className="relative flex items-center transition-colors hover:bg-accent-muted">
        <div className="mx-4 flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-foreground">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            className="size-4.5"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 0 0 18M12 3a14.5 14.5 0 0 1 0 18"
            />
          </svg>
        </div>

        <div className="flex flex-1 items-center gap-2 border-l border-dashed border-line px-4 py-3.5">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-label={`${t.projects.expandAria}: ${copy.projectCardTitle}`}
            className="min-w-0 flex-1 text-left"
          >
            <span className="absolute inset-0" aria-hidden="true" />
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-medium leading-snug text-foreground">{copy.projectCardTitle}</h3>
              <span className="inline-flex items-center gap-1.5 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[11px] text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300">
                <span className="relative flex size-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-65 dark:bg-emerald-400" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                </span>
                <span>
                  {health ? copy.statsSourcesOk(okSources, totalSources) : copy.projectCardBadge}
                </span>
              </span>
            </div>

            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
              2026-12 - {t.projects.present}
            </p>
          </button>

          <Link
            to="/pulse"
            aria-label={copy.projectCardOpenFeed}
            title={copy.projectCardOpenFeed}
            className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="size-4"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
            </svg>
          </Link>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>

      {/* Expanded Vivid Telemetry & Live Signal Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-3.5 border-t border-dashed border-line bg-surface/50 px-4 py-4">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {copy.projectCardPitch}
              </p>

              {/* Live Breathing Telemetry Strip (proves the pipeline is actively running right now) */}
              {activeItem && isSafeHttpsUrl(activeItem.url) && (
                <div className="rounded-xl border border-line bg-background p-3 shadow-2xs">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 uppercase tracking-wider">
                      <span
                        className={`size-1.5 rounded-full ${SEVERITY_META[activeItem.severity].dotClass}`}
                        aria-hidden="true"
                      />
                      <span>{copy.projectCardLiveSignal}</span>
                    </span>

                    {highlights.length > 1 && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={t.intelBanner.previousItem}
                          onClick={() =>
                            setActiveSignalIdx(
                              (prev) => (prev - 1 + highlights.length) % highlights.length,
                            )
                          }
                          className="inline-flex size-5 items-center justify-center rounded border border-transparent text-muted-foreground hover:border-line hover:bg-surface hover:text-foreground"
                        >
                          ‹
                        </button>
                        <span className="tabular-nums">
                          {safeIdx + 1}/{highlights.length}
                        </span>
                        <button
                          type="button"
                          aria-label={t.intelBanner.nextItem}
                          onClick={() =>
                            setActiveSignalIdx((prev) => (prev + 1) % highlights.length)
                          }
                          className="inline-flex size-5 items-center justify-center rounded border border-transparent text-muted-foreground hover:border-line hover:bg-surface hover:text-foreground"
                        >
                          ›
                        </button>
                      </div>
                    )}
                  </div>

                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeItem.id}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{ duration: 0.16 }}
                      className="mt-2 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium ${getCategoryBadgeClass(activeItem.category)}`}
                        >
                          {getCategoryLabel(activeItem.category, lang)}
                        </span>
                        <span className="truncate font-mono text-[11px] text-muted-foreground">
                          {activeItem.source} · {formatPulseTime(activeItem.published_at, lang)}
                        </span>
                      </div>

                      <Link
                        to="/pulse"
                        className="block line-clamp-1 text-xs font-medium text-foreground underline-offset-4 hover:underline sm:text-sm"
                      >
                        {activeItem.title}
                      </Link>
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}

              {/* Direct interactive entry points: Live Feed + 3D Global Network + GitHub */}
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/pulse"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-foreground bg-foreground px-3 py-1 font-mono text-xs font-medium text-background transition-opacity hover:opacity-90"
                >
                  <span>{copy.projectCardOpenFeed}</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="size-3.5"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
                  </svg>
                </Link>

                <Link
                  to="/pulse?view=network"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-background px-2.5 py-1 font-mono text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 0 0 18M12 3a14.5 14.5 0 0 1 0 18"
                    />
                  </svg>
                  <span>{copy.projectCardOpenGlobe}</span>
                </Link>

                <a
                  href="https://github.com/carlosdg9/intel-radar-worker"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-background px-2.5 py-1 font-mono text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <span>{t.projects.viewRepo}</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="size-3.5"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
                  </svg>
                </a>
              </div>

              <ul className="flex flex-wrap gap-1.5">
                {PULSE_STACK.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-md border border-line bg-background px-2 py-0.5 font-mono text-xs text-muted-foreground"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
