import { Suspense, lazy, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Language } from '../lib/language'
import type { Theme } from '../lib/theme-context'
import {
  getItemCountryCodes,
  isSafeHttpsUrl,
  type RadarHealthStatus,
  type RadarItem,
  type RadarPipelineHealth,
  type RadarSourceHealth,
} from '../lib/radar'
import { Panel } from '../components/Panel'
import {
  METHOD_META,
  PULSE_ARCHITECTURE_STAGES,
  PULSE_COPY,
  PULSE_SOURCE_NODES,
  buildGlobePoints,
  formatCountryDisplayName,
  formatPulseRelativeTime,
  type GlobeCountryPoint,
} from './pulseData'

const PulseGlobe = lazy(() => import('./PulseGlobe'))

export interface PulseNetworkViewProps {
  lang: Language
  theme: Theme
  items: RadarItem[]
  health: RadarPipelineHealth | null
  activeCountryFilter: string | null
  onFilterCountry: (countryCode: string | null, switchToFeed?: boolean) => void
  onOpenItem: (item: RadarItem) => void
}

function statusPillClasses(status: RadarHealthStatus | undefined): string {
  if (status === 'FAILED') {
    return 'border-rose-500/35 bg-rose-500/12 text-rose-700 dark:text-rose-300'
  }
  if (status === 'DEGRADED') {
    return 'border-amber-500/35 bg-amber-500/12 text-amber-800 dark:text-amber-300'
  }
  return 'border-emerald-500/35 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300'
}

function statusDotClasses(status: RadarHealthStatus | undefined): string {
  if (status === 'FAILED') return 'bg-rose-500 dark:bg-rose-400'
  if (status === 'DEGRADED') return 'bg-amber-500 dark:bg-amber-400'
  return 'bg-emerald-500 dark:bg-emerald-400'
}

export default function PulseNetworkView({
  lang,
  theme,
  items,
  health,
  activeCountryFilter,
  onFilterCountry,
  onOpenItem,
}: PulseNetworkViewProps) {
  const copy = PULSE_COPY[lang]
  const stages = PULSE_ARCHITECTURE_STAGES[lang]

  const globePoints = useMemo(() => buildGlobePoints(items, health, lang), [items, health, lang])

  const [selectedPointId, setSelectedPointId] = useState<string | null>(null)
  const [flattenMap, setFlattenMap] = useState<boolean>(false)
  const [activeStageId, setActiveStageId] = useState<string>(stages[0].id)

  const effectiveSelectedPoint = useMemo<GlobeCountryPoint | null>(() => {
    if (selectedPointId) {
      const exact = globePoints.find((p) => p.id === selectedPointId)
      if (exact) return exact
    }
    if (activeCountryFilter) {
      const byCountry = globePoints.find((p) => p.countryCode === activeCountryFilter)
      if (byCountry) return byCountry
    }
    return globePoints[0] ?? null
  }, [globePoints, selectedPointId, activeCountryFilter])

  const healthById = useMemo(() => {
    const map = new Map<string, RadarSourceHealth>()
    if (!health) return map
    for (const src of health.sources) {
      map.set(src.source_id, src)
    }
    return map
  }, [health])

  const linkedSources = useMemo(() => {
    if (!effectiveSelectedPoint) return []
    return effectiveSelectedPoint.sourceIds
      .map((id) => {
        const meta = PULSE_SOURCE_NODES.find((n) => n.sourceId === id)
        const h = healthById.get(id)
        return {
          id,
          name: h?.source_name ?? meta?.sourceName ?? id,
          shortLabel: meta?.shortLabel ?? id,
          method: h?.ingestion_method ?? meta?.defaultMethod ?? 'RSS',
          status: h?.status ?? ('OK' as RadarHealthStatus),
          latencyMs: h?.latency_ms ?? null,
          fallbackLevel: h?.fallback_level ?? 1,
          itemsCount: h?.items_count ?? 0,
          role: meta?.role[lang] ?? '',
        }
      })
  }, [effectiveSelectedPoint, healthById, lang])

  const linkedRecentItems = useMemo(() => {
    if (!effectiveSelectedPoint) return []
    const sourceIdSet = new Set(effectiveSelectedPoint.sourceIds)
    const sourceNameSet = new Set(linkedSources.map((s) => s.name.toLowerCase()))

    return items
      .filter((item) => {
        if (effectiveSelectedPoint.kind === 'mentioned') {
          return (item.mentioned_countries ?? []).some(
            (c) => c.country_code === effectiveSelectedPoint.countryCode,
          )
        }
        if (item.source_id && sourceIdSet.has(item.source_id)) return true
        if (sourceNameSet.has(item.source.toLowerCase())) return true
        return getItemCountryCodes(item).includes(effectiveSelectedPoint.countryCode)
      })
      .slice(0, 4)
  }, [effectiveSelectedPoint, items, linkedSources])

  const originCount = useMemo(
    () => globePoints.filter((p) => p.kind === 'origin' || p.kind === 'both').length,
    [globePoints],
  )
  const mentionedCount = useMemo(
    () => globePoints.filter((p) => p.kind === 'mentioned' || p.kind === 'both').length,
    [globePoints],
  )

  const activeStage = stages.find((stage) => stage.id === activeStageId) ?? stages[0]

  const totalHealthy = useMemo(() => {
    if (!health) return PULSE_SOURCE_NODES.length
    return health.sources.filter((s) => s.status === 'OK').length
  }, [health])

  function handleSelectPoint(point: GlobeCountryPoint) {
    setSelectedPointId(point.id)
  }

  return (
    <div className="space-y-6">
      {/* 1. Interactive 3D Planet (Points Only, Zero Arcs) + Country/Source Inspector */}
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/65 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
              {copy.globeTitle}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{copy.globeSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeCountryFilter && (
              <button
                type="button"
                onClick={() => onFilterCountry(null, false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/12 px-2.5 py-1 font-mono text-xs font-medium text-sky-800 transition-colors hover:bg-sky-500/20 dark:text-sky-300"
              >
                <span>
                  {copy.globeFilterActive(
                    formatCountryDisplayName(activeCountryFilter, lang, activeCountryFilter),
                  )}
                </span>
                <span aria-hidden="true">×</span>
              </button>
            )}

            {/* 3D Globe <-> 2D Flat Map morph switcher */}
            <div
              role="group"
              aria-label={copy.projectionModeAria}
              className="flex items-center rounded-lg border border-line bg-background p-0.5 font-mono text-xs"
            >
              <button
                type="button"
                aria-pressed={!flattenMap}
                onClick={() => setFlattenMap(false)}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  !flattenMap
                    ? 'bg-foreground font-medium text-background'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {copy.view3d}
              </button>
              <button
                type="button"
                aria-pressed={flattenMap}
                onClick={() => setFlattenMap(true)}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  flattenMap
                    ? 'bg-foreground font-medium text-background'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {copy.view2d}
              </button>
            </div>
          </div>
        </div>

        <div className="grid divide-y divide-line lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left column: WebGL Globe + Translated Legend + Point Matrix */}
          <div className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-7">
            <div className="relative flex flex-col items-center justify-center gap-3 py-1">
              <Suspense
                fallback={
                  <div className="aspect-square w-full max-w-[420px] animate-pulse rounded-full border border-dashed border-line bg-surface/50" />
                }
              >
                <PulseGlobe
                  theme={theme}
                  lang={lang}
                  points={globePoints}
                  selectedPointId={effectiveSelectedPoint?.id ?? null}
                  activeCountryFilter={activeCountryFilter}
                  flatten={flattenMap}
                  ariaLabel={copy.globeTitle}
                  onSelectPoint={handleSelectPoint}
                  onFilterCountry={(code) => onFilterCountry(code, true)}
                />
              </Suspense>

              {/* Translated Color Legend */}
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 rounded-xl border border-line bg-surface/55 px-3.5 py-2 font-mono text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
                  <span>{copy.globeLegendOrigin}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-amber-500" aria-hidden="true" />
                  <span>{copy.globeLegendMentioned}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-indigo-500" aria-hidden="true" />
                  <span>{copy.globeLegendBoth}</span>
                </span>
              </div>
            </div>

            {/* Interactive Country & Source Hub Selector */}
            <div className="mt-4 space-y-2 border-t border-dashed border-line pt-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
                <span>{copy.globeSelectPointPrompt}</span>
                <span>
                  {copy.globeAllCountriesCount(originCount, mentionedCount)} ·{' '}
                  {copy.statsSourcesOk(totalHealthy, PULSE_SOURCE_NODES.length)}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {globePoints.map((point) => {
                  const isSelected = effectiveSelectedPoint?.id === point.id
                  const countryName = formatCountryDisplayName(
                    point.countryCode,
                    lang,
                    point.label,
                  )
                  const dotClass =
                    point.kind === 'mentioned'
                      ? 'bg-amber-500'
                      : point.kind === 'both'
                        ? 'bg-indigo-500'
                        : statusDotClasses(point.worstStatus)
                  return (
                    <button
                      key={point.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectPoint(point)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                        isSelected
                          ? 'border-foreground bg-foreground text-background'
                          : 'border-line bg-surface/60 text-muted-foreground hover:bg-surface hover:text-foreground'
                      }`}
                    >
                      <span className={`size-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
                      <span>
                        {point.kind === 'mentioned'
                          ? countryName
                          : `${point.label} (${point.countryCode})`}
                      </span>
                      <span className="opacity-70">· {point.newsCount}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right column: Selected Country / Hub Telemetry Dossier */}
          <div className="flex flex-col justify-between p-5 lg:col-span-5">
            <AnimatePresence mode="wait">
              {effectiveSelectedPoint && (
                <motion.div
                  key={effectiveSelectedPoint.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${
                          effectiveSelectedPoint.kind === 'mentioned'
                            ? 'border-amber-500/35 bg-amber-500/12 text-amber-800 dark:text-amber-300'
                            : effectiveSelectedPoint.kind === 'both'
                              ? 'border-indigo-500/35 bg-indigo-500/12 text-indigo-800 dark:text-indigo-300'
                              : 'border-emerald-500/35 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300'
                        }`}
                      >
                        {effectiveSelectedPoint.kind === 'mentioned'
                          ? copy.globeMentionedBadge
                          : effectiveSelectedPoint.kind === 'both'
                            ? copy.globeBothBadge
                            : copy.globeOriginBadge}
                      </span>

                      {effectiveSelectedPoint.sourceIds.length > 0 && (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${statusPillClasses(effectiveSelectedPoint.worstStatus)}`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${statusDotClasses(effectiveSelectedPoint.worstStatus)}`}
                            aria-hidden="true"
                          />
                          <span>{copy.statusNames[effectiveSelectedPoint.worstStatus]}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-foreground">
                      {formatCountryDisplayName(
                        effectiveSelectedPoint.countryCode,
                        lang,
                        effectiveSelectedPoint.label,
                      )}
                    </h3>
                    <p className="font-mono text-xs text-muted-foreground">
                      {effectiveSelectedPoint.label} ·{' '}
                      {effectiveSelectedPoint.coordinates[0].toFixed(2)}°,{' '}
                      {effectiveSelectedPoint.coordinates[1].toFixed(2)}°
                    </p>
                  </div>

                  {/* Quick filter CTA for this country */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onFilterCountry(effectiveSelectedPoint.countryCode, true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-1.5 font-mono text-xs font-medium text-background transition-opacity hover:opacity-90"
                    >
                      <span>
                        {copy.globeFilterByCountry(
                          formatCountryDisplayName(
                            effectiveSelectedPoint.countryCode,
                            lang,
                            effectiveSelectedPoint.label,
                          ),
                        )}
                      </span>
                      <span aria-hidden="true">→</span>
                    </button>

                    {activeCountryFilter && (
                      <button
                        type="button"
                        onClick={() => onFilterCountry(null, false)}
                        className="rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-xs text-foreground hover:bg-muted"
                      >
                        {copy.clearCountryFilter}
                      </button>
                    )}
                  </div>

                  {/* Linked Official Sources at this hub */}
                  {linkedSources.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-mono text-[11px] font-medium text-muted-foreground">
                        {copy.globeSourcesLinked(linkedSources.length)}
                      </h4>
                      <div className="space-y-2">
                        {linkedSources.map((src) => (
                          <div
                            key={src.id}
                            className="rounded-xl border border-line bg-surface/50 p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-foreground">
                                {src.name}
                              </span>
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                                <span
                                  className={`size-1.5 rounded-full ${statusDotClasses(src.status)}`}
                                  aria-hidden="true"
                                />
                                <span>
                                  {METHOD_META[src.method].label[lang]}
                                  {src.latencyMs != null ? ` · ${Math.round(src.latencyMs)} ms` : ''}
                                </span>
                              </span>
                            </div>
                            {src.role && (
                              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                {src.role}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Latest stories linked to this country/hub */}
                  <div className="space-y-2 border-t border-dashed border-line pt-3.5">
                    <h4 className="font-mono text-[11px] font-medium text-muted-foreground">
                      {copy.latestFromNode} ({effectiveSelectedPoint.newsCount})
                    </h4>

                    {linkedRecentItems.length === 0 ? (
                      <p className="text-xs text-muted-foreground">{copy.noRecentFromNode}</p>
                    ) : (
                      <ul className="space-y-2">
                        {linkedRecentItems.map((item) => {
                          if (!isSafeHttpsUrl(item.url)) return null
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => onOpenItem(item)}
                                className="group w-full rounded-xl border border-line bg-background p-2.5 text-left transition-colors hover:bg-surface/60"
                              >
                                <p className="line-clamp-2 text-xs font-medium text-foreground group-hover:underline">
                                  {item.title}
                                </p>
                                <span className="mt-1 block font-mono text-[10px] text-muted-foreground">
                                  {item.source} · {formatPulseRelativeTime(item.published_at, lang)}
                                </span>
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Panel>

      {/* 2. Interactive 4-Stage Security & Backend Engineering Architecture */}
      <Panel>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-surface/65 px-5 py-4">
          <div className="max-w-2xl">
            <h2 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
              {copy.archTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {copy.archSubtitle}
            </p>
          </div>

          <a
            href="https://github.com/carlosdg9/intel-radar-worker"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-background px-3 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <span>{copy.repoLinkLabel}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="size-3.5 text-muted-foreground"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
            </svg>
          </a>
        </div>

        <div className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {stages.map((stage) => {
              const isSelected = stage.id === activeStage.id
              return (
                <button
                  key={stage.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveStageId(stage.id)}
                  className={`relative flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-colors ${
                    isSelected
                      ? 'border-foreground/35 bg-surface'
                      : 'border-line bg-background hover:bg-surface/60'
                  }`}
                >
                  <div className="flex w-full items-center justify-between font-mono text-[10px] text-muted-foreground">
                    <span>{stage.badge}</span>
                    <span>{stage.step}</span>
                  </div>
                  <span className="text-xs font-semibold text-foreground sm:text-sm">
                    {stage.title}
                  </span>
                  {isSelected && (
                    <motion.span
                      layoutId="pulseArchIndicator"
                      className="absolute inset-x-3.5 bottom-0 h-0.5 rounded-full bg-foreground"
                    />
                  )}
                </button>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="space-y-3 rounded-xl border border-dashed border-line bg-surface/45 p-4"
            >
              <p className="text-xs leading-relaxed text-foreground sm:text-sm">
                {activeStage.summary}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                <strong className="font-semibold text-foreground">
                  {copy.archWhyItMatters}:{' '}
                </strong>
                {activeStage.recruiterAngle}
              </p>
              <ul className="flex flex-wrap gap-1.5 pt-1">
                {activeStage.controls.map((ctrl) => (
                  <li
                    key={ctrl}
                    className="rounded-md border border-line bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground"
                  >
                    {ctrl}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </Panel>
    </div>
  )
}
