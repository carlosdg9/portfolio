import { Suspense, lazy, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Language } from '../lib/language'
import type { Theme } from '../lib/theme-context'
import {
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
  PULSE_EDGE_HUB,
  PULSE_SOURCE_NODES,
  formatPulseTime,
  getCategoryBadgeClass,
  getCategoryLabel,
} from './pulseData'

const PulseGlobe = lazy(() => import('./PulseGlobe'))

export interface PulseNetworkViewProps {
  lang: Language
  theme: Theme
  items: RadarItem[]
  health: RadarPipelineHealth | null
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
}: PulseNetworkViewProps) {
  const copy = PULSE_COPY[lang]
  const stages = PULSE_ARCHITECTURE_STAGES[lang]

  const [selectedNodeId, setSelectedNodeId] = useState<string>('openai-news')
  const [flattenMap, setFlattenMap] = useState<boolean>(false)
  const [activeStageId, setActiveStageId] = useState<string>(stages[0].id)

  const healthById = useMemo(() => {
    const map = new Map<string, RadarSourceHealth>()
    if (!health) return map
    for (const src of health.sources) {
      map.set(src.source_id, src)
    }
    return map
  }, [health])

  const selectedSourceNode = useMemo(
    () => PULSE_SOURCE_NODES.find((node) => node.sourceId === selectedNodeId) ?? null,
    [selectedNodeId],
  )

  const selectedHealth = selectedSourceNode
    ? healthById.get(selectedSourceNode.sourceId) ?? null
    : null

  const nodeRecentItems = useMemo(() => {
    if (!selectedSourceNode) return items.slice(0, 3)
    return items
      .filter((item) => item.source.toLowerCase() === selectedSourceNode.sourceName.toLowerCase())
      .slice(0, 3)
  }, [items, selectedSourceNode])

  const activeStage = stages.find((stage) => stage.id === activeStageId) ?? stages[0]

  const totalHealthy = useMemo(() => {
    if (!health) return PULSE_SOURCE_NODES.length
    return health.sources.filter((s) => s.status === 'OK').length
  }, [health])

  return (
    <div className="space-y-6">
      {/* 1. Interactive 3D Networking Planet + Live Source Telemetry Inspector */}
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/65 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
              {copy.globeTitle}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{copy.globeSubtitle}</p>
          </div>

          {/* 3D Globe <-> 2D Flat Map morph switcher */}
          <div
            role="group"
            aria-label="Projection mode"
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

        <div className="grid divide-y divide-line lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left column: WebGL Globe + Tactile Node Matrix */}
          <div className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-7">
            <div className="relative flex items-center justify-center py-2">
              <Suspense
                fallback={
                  <div className="aspect-square w-full max-w-[420px] animate-pulse rounded-full border border-dashed border-line bg-surface/50" />
                }
              >
                <PulseGlobe
                  theme={theme}
                  selectedNodeId={selectedNodeId}
                  flatten={flattenMap}
                  healthById={healthById}
                  ariaLabel={copy.globeTitle}
                />
              </Suspense>
            </div>

            {/* Tactile Node Selector (works effortlessly on mobile touch & desktop) */}
            <div className="mt-3 space-y-2 border-t border-dashed border-line pt-3.5">
              <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                <span>{copy.selectNodePrompt}</span>
                <span>{copy.statsSourcesOk(totalHealthy, PULSE_SOURCE_NODES.length)}</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={selectedNodeId === PULSE_EDGE_HUB.id}
                  onClick={() => setSelectedNodeId(PULSE_EDGE_HUB.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                    selectedNodeId === PULSE_EDGE_HUB.id
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-violet-500/30 bg-violet-500/10 text-violet-800 hover:bg-violet-500/15 dark:text-violet-300'
                  }`}
                >
                  <span className="size-1.5 rounded-full bg-violet-500 dark:bg-violet-300" />
                  <span>{PULSE_EDGE_HUB.domain}</span>
                </button>

                {PULSE_SOURCE_NODES.map((node) => {
                  const nodeHealth = healthById.get(node.sourceId)
                  const isSelected = selectedNodeId === node.sourceId
                  return (
                    <button
                      key={node.sourceId}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedNodeId(node.sourceId)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                        isSelected
                          ? 'border-foreground bg-foreground text-background'
                          : 'border-line bg-surface/60 text-muted-foreground hover:bg-surface hover:text-foreground'
                      }`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${statusDotClasses(nodeHealth?.status)}`}
                        aria-hidden="true"
                      />
                      <span>{node.shortLabel}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right column: Live Node Telemetry Dossier */}
          <div className="flex flex-col justify-between p-5 lg:col-span-5">
            <AnimatePresence mode="wait">
              {selectedSourceNode ? (
                <motion.div
                  key={selectedSourceNode.sourceId}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${getCategoryBadgeClass(selectedSourceNode.category)}`}
                      >
                        {getCategoryLabel(selectedSourceNode.category, lang)}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${statusPillClasses(selectedHealth?.status)}`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${statusDotClasses(selectedHealth?.status)}`}
                          aria-hidden="true"
                        />
                        <span>{copy.statusNames[selectedHealth?.status ?? 'OK']}</span>
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-foreground">
                      {selectedSourceNode.sourceName}
                    </h3>
                    <p className="font-mono text-xs text-muted-foreground">
                      {selectedSourceNode.city[lang]} ·{' '}
                      {selectedSourceNode.coordinates[0].toFixed(2)}°,{' '}
                      {selectedSourceNode.coordinates[1].toFixed(2)}°
                    </p>
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {selectedSourceNode.role[lang]}
                  </p>

                  {/* Live Telemetry Grid from health.json */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-line bg-surface/50 p-3">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {copy.latencyLabel}
                      </span>
                      <span className="mt-1 block font-mono text-base font-semibold text-foreground">
                        {selectedHealth?.latency_ms != null
                          ? `${Math.round(selectedHealth.latency_ms)} ms`
                          : 'Edge cached'}
                      </span>
                    </div>

                    <div className="rounded-xl border border-line bg-surface/50 p-3">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {copy.methodLabel}
                      </span>
                      <span className="mt-1 block font-mono text-sm font-semibold text-foreground">
                        {
                          METHOD_META[
                            selectedHealth?.ingestion_method ?? selectedSourceNode.defaultMethod
                          ].label[lang]
                        }
                      </span>
                    </div>

                    <div className="rounded-xl border border-line bg-surface/50 p-3">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {copy.itemsCapturedLabel}
                      </span>
                      <span className="mt-1 block font-mono text-base font-semibold text-foreground">
                        {selectedHealth?.items_count ?? nodeRecentItems.length}
                      </span>
                    </div>

                    <div className="rounded-xl border border-line bg-surface/50 p-3">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {copy.fallbackLabel}
                      </span>
                      <span className="mt-1 block font-mono text-base font-semibold text-foreground">
                        Tier {selectedHealth?.fallback_level ?? 1}/3
                      </span>
                    </div>
                  </div>

                  {/* Latest captured headlines from this exact node */}
                  <div className="space-y-2 border-t border-dashed border-line pt-3.5">
                    <h4 className="font-mono text-[11px] font-medium text-muted-foreground">
                      {copy.latestFromNode}
                    </h4>

                    {nodeRecentItems.length === 0 ? (
                      <p className="text-xs text-muted-foreground">{copy.noRecentFromNode}</p>
                    ) : (
                      <ul className="space-y-2">
                        {nodeRecentItems.map((item) => {
                          if (!isSafeHttpsUrl(item.url)) return null
                          return (
                            <li key={item.id}>
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group block rounded-xl border border-line bg-background p-2.5 transition-colors hover:bg-surface/60"
                              >
                                <p className="line-clamp-2 text-xs font-medium text-foreground group-hover:underline">
                                  {item.title}
                                </p>
                                <span className="mt-1 block font-mono text-[10px] text-muted-foreground">
                                  {formatPulseTime(item.published_at, lang)} · HTTPS verified
                                </span>
                              </a>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={PULSE_EDGE_HUB.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center rounded-md border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-violet-800 dark:text-violet-300">
                      {copy.edgeHubBadge}
                    </span>
                    <h3 className="text-base font-semibold text-foreground">
                      {PULSE_EDGE_HUB.label}
                    </h3>
                    <p className="font-mono text-xs text-muted-foreground">
                      {PULSE_EDGE_HUB.city[lang]} · https://{PULSE_EDGE_HUB.domain}
                    </p>
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {copy.edgeHubRole}
                  </p>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-line bg-surface/50 p-3">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        Edge Cache
                      </span>
                      <span className="mt-1 block font-mono text-sm font-semibold text-foreground">
                        CF-Cache: HIT
                      </span>
                    </div>
                    <div className="rounded-xl border border-line bg-surface/50 p-3">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        WAF Policy
                      </span>
                      <span className="mt-1 block font-mono text-sm font-semibold text-foreground">
                        JSON Allowlist
                      </span>
                    </div>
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
