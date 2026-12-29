import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { useLanguage } from '../lib/language'
import { useTheme } from '../lib/theme-context'
import Footer from '../components/Footer'
import { Panel } from '../components/Panel'
import {
  fetchLatestRadar,
  fetchRadarArchiveIndex,
  fetchRadarArchiveMonth,
  fetchRadarHealth,
  mergeUniqueRadarItems,
  type RadarItem,
} from '../lib/radar'
import { PULSE_COPY, PULSE_SOURCE_NODES, formatPulseSync } from './pulseData'
import PulseFeedView from './PulseFeedView'
import PulseNetworkView from './PulseNetworkView'

export type PulseTab = 'signals' | 'network'

export interface PulsePageProps {
  baseUrl?: string
}

export default function PulsePage({ baseUrl }: PulsePageProps) {
  const { theme, toggleTheme } = useTheme()
  const { lang, setLang, t } = useLanguage()
  const copy = PULSE_COPY[lang]

  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab: PulseTab = searchParams.get('view') === 'network' ? 'network' : 'signals'

  const [archivedItems, setArchivedItems] = useState<RadarItem[]>([])
  const [loadedMonths, setLoadedMonths] = useState<Record<string, boolean>>({})
  const [loadingMonth, setLoadingMonth] = useState<string | null>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Parallel client queries (shared cache keys with Home's live project card)
  const latestQuery = useQuery({
    queryKey: ['intel-radar-latest', baseUrl ?? 'default'],
    queryFn: ({ signal }) => fetchLatestRadar({ baseUrl, signal }),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })

  const healthQuery = useQuery({
    queryKey: ['intel-radar-health', baseUrl ?? 'default'],
    queryFn: ({ signal }) => fetchRadarHealth({ baseUrl, signal }),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })

  const archiveIndexQuery = useQuery({
    queryKey: ['intel-radar-archive-index', baseUrl ?? 'default'],
    queryFn: ({ signal }) => fetchRadarArchiveIndex({ baseUrl, signal }),
    staleTime: 10 * 60 * 1000,
    retry: false,
  })

  const allItems = useMemo(() => {
    const latestItems = latestQuery.data?.items ?? []
    return mergeUniqueRadarItems(latestItems, archivedItems)
  }, [latestQuery.data, archivedItems])

  const handleLoadMonth = useCallback(
    async (month: string) => {
      if (loadedMonths[month] || loadingMonth) return
      setLoadingMonth(month)
      try {
        const result = await fetchRadarArchiveMonth(month, { baseUrl })
        if (result) {
          setArchivedItems((prev) => mergeUniqueRadarItems(prev, result.items))
          setLoadedMonths((prev) => ({ ...prev, [month]: true }))
        }
      } finally {
        setLoadingMonth(null)
      }
    },
    [baseUrl, loadedMonths, loadingMonth],
  )

  function switchTab(next: PulseTab) {
    if (next === 'network') {
      setSearchParams({ view: 'network' }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }
  }

  const health = healthQuery.data ?? null
  const totalSources = health?.sources.length ?? PULSE_SOURCE_NODES.length
  const okSources = health
    ? health.sources.filter((s) => s.status === 'OK').length
    : PULSE_SOURCE_NODES.length
  const hasFailed = Boolean(health?.sources.some((s) => s.status === 'FAILED'))
  const hasDegraded = Boolean(health?.sources.some((s) => s.status === 'DEGRADED'))

  const statusDotClass = hasFailed
    ? 'bg-rose-500 dark:bg-rose-400'
    : hasDegraded
      ? 'bg-amber-500 dark:bg-amber-400'
      : 'bg-emerald-500 dark:bg-emerald-400'

  const lastSyncIso = health?.generated_at ?? latestQuery.data?.generated_at ?? null

  return (
    <div className="min-h-screen bg-surface/35 text-foreground dark:bg-background">
      {/* Dedicated CD / pulse Top Bar (decoupled from CD / learn sidebar & search) */}
      <header className="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:h-14 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 font-mono text-xs">
            <Link
              to="/"
              aria-label={copy.backToPortfolio}
              className="flex shrink-0 items-center gap-2 font-medium text-foreground transition-opacity hover:opacity-80"
            >
              <span className="flex size-8 items-center justify-center rounded-lg border border-line bg-surface font-mono text-xs font-semibold sm:size-7">
                CD
              </span>
            </Link>
            <span className="text-muted-foreground/60" aria-hidden="true">
              /
            </span>
            <span className="font-semibold tracking-tight text-foreground">{copy.appTitle}</span>
            <span className="hidden h-3.5 w-px bg-line sm:inline-block" aria-hidden="true" />
            <Link
              to="/"
              className="hidden items-center gap-1 rounded-md px-1.5 py-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                className="size-3.5"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m7-7-7 7 7 7" />
              </svg>
              <span>{copy.backToPortfolio}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/cv"
              aria-label={t.nav.cvAria}
              className="hidden items-center px-1 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              {t.nav.cv}
            </Link>

            <span className="hidden h-4 w-px bg-line sm:inline-block" aria-hidden="true" />

            <div
              role="group"
              aria-label={t.nav.toggleLanguage}
              className="flex h-10 items-center rounded-xl border border-line bg-surface p-1 font-mono text-xs sm:h-8 sm:rounded-lg sm:p-0.5 sm:text-[11px]"
            >
              <button
                type="button"
                onClick={() => setLang('es')}
                aria-pressed={lang === 'es'}
                className={`flex h-full min-w-10 touch-manipulation items-center justify-center rounded-lg px-2.5 transition-colors sm:min-w-8 sm:rounded-md sm:px-2 ${
                  lang === 'es'
                    ? 'bg-background font-medium text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`flex h-full min-w-10 touch-manipulation items-center justify-center rounded-lg px-2.5 transition-colors sm:min-w-8 sm:rounded-md sm:px-2 ${
                  lang === 'en'
                    ? 'bg-background font-medium text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.nav.toggleTheme}
              title={t.nav.toggleTheme}
              className="flex size-10 shrink-0 touch-manipulation items-center justify-center rounded-xl border border-line bg-surface text-foreground transition-colors hover:bg-muted sm:size-8 sm:rounded-lg"
            >
              {theme === 'dark' ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="size-4.5 sm:size-4"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path
                    strokeLinecap="round"
                    d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                  />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="size-4.5 sm:size-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-9">
        {/* Hero Header + Live Pipeline Telemetry + View Switcher */}
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface/65 px-5 py-2.5 font-mono text-[11px] text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="relative flex size-2" aria-hidden="true">
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${statusDotClass}`}
                />
                <span className={`relative inline-flex size-2 rounded-full ${statusDotClass}`} />
              </span>
              <span className="font-medium text-foreground">
                {copy.statsSourcesOk(okSources, totalSources)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{copy.statsEdge}</span>
            </div>

            {lastSyncIso && (
              <span>
                {copy.statsLastSync}: {formatPulseSync(lastSyncIso, lang)}
              </span>
            )}
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <div className="space-y-2">
              <span className="inline-flex items-center rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                {copy.heroBadge}
              </span>
              <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {copy.heroTitle}
              </h1>
              <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {copy.heroSubtitle}
              </p>
            </div>

            {/* Tactile Primary View Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div
                role="tablist"
                aria-label="CD / pulse views"
                className="inline-flex w-full rounded-xl border border-line bg-surface p-1 sm:w-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'signals'}
                  onClick={() => switchTab('signals')}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2 font-mono text-xs font-medium transition-colors sm:flex-initial ${
                    activeTab === 'signals'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="size-3.5"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 12h4l3-9 4 18 3-9h4"
                    />
                  </svg>
                  <span>{copy.tabSignals}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'network'}
                  onClick={() => switchTab('network')}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2 font-mono text-xs font-medium transition-colors sm:flex-initial ${
                    activeTab === 'network'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="size-3.5"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 0 0 18M12 3a14.5 14.5 0 0 1 0 18"
                    />
                  </svg>
                  <span>{copy.tabNetwork}</span>
                </button>
              </div>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground sm:hidden"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="size-3.5"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m7-7-7 7 7 7" />
                </svg>
                <span>{copy.backToPortfolio}</span>
              </Link>
            </div>
          </div>
        </Panel>

        {activeTab === 'signals' ? (
          <PulseFeedView
            lang={lang}
            items={allItems}
            isLoading={latestQuery.isPending}
            isError={latestQuery.isError || (!latestQuery.isPending && latestQuery.data === null)}
            onRetry={() => void latestQuery.refetch()}
            archiveMonths={archiveIndexQuery.data?.months ?? []}
            loadedMonths={loadedMonths}
            loadingMonth={loadingMonth}
            onLoadMonth={(month) => void handleLoadMonth(month)}
          />
        ) : (
          <PulseNetworkView lang={lang} theme={theme} items={allItems} health={health} />
        )}

        <Footer />
      </main>
    </div>
  )
}
