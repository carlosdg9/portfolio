import { useDeferredValue, useMemo, useState } from 'react'
import type { Language } from '../lib/language'
import {
  getItemCountryCodes,
  isSafeHttpsUrl,
  selectCuratedHighlights,
  type RadarArchiveMonthEntry,
  type RadarIngestionMethod,
  type RadarItem,
  type RadarSeverity,
} from '../lib/radar'
import { Panel } from '../components/Panel'
import {
  CATEGORY_META,
  METHOD_META,
  PULSE_COPY,
  SEVERITY_META,
  formatCountryDisplayName,
  formatPulseDay,
  formatPulseMonth,
  formatPulseRelativeTime,
  formatPulseTime,
  getCategoryBadgeClass,
  getCategoryLabel,
  groupPulseItemsByDay,
} from './pulseData'

export interface PulseFeedViewProps {
  lang: Language
  items: RadarItem[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  archiveMonths: RadarArchiveMonthEntry[]
  loadedMonths: Record<string, boolean>
  loadingMonth: string | null
  onLoadMonth: (month: string) => void
  selectedCountry: string | null
  onSelectCountry: (countryCode: string | null) => void
  onOpenItem: (item: RadarItem) => void
}

const FILTERABLE_SEVERITIES: RadarSeverity[] = ['CRITICAL', 'HIGH', 'INFO']
const FILTERABLE_METHODS: RadarIngestionMethod[] = ['API', 'RSS', 'SCRAPER']

export default function PulseFeedView({
  lang,
  items,
  isLoading,
  isError,
  onRetry,
  archiveMonths,
  loadedMonths,
  loadingMonth,
  onLoadMonth,
  selectedCountry,
  onSelectCountry,
  onOpenItem,
}: PulseFeedViewProps) {
  const copy = PULSE_COPY[lang]

  const [searchQuery, setSearchQuery] = useState('')
  const deferredSearch = useDeferredValue(searchQuery)
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [selectedSeverity, setSelectedSeverity] = useState<RadarSeverity | 'ALL'>('ALL')
  const [selectedMethod, setSelectedMethod] = useState<RadarIngestionMethod | 'ALL'>('ALL')

  const highlights = useMemo(() => selectCuratedHighlights(items, 3), [items])

  const availableCategories = useMemo(() => {
    const preferredOrder = ['AI_MODELS', 'DEV_TOOLS', 'VULNERABILITY', 'CYBER_THREAT', 'SPACE_TECH']
    const present = new Set<string>()
    for (const item of items) {
      present.add(item.category)
    }
    return Array.from(present).sort((a, b) => {
      const ia = preferredOrder.indexOf(a)
      const ib = preferredOrder.indexOf(b)
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
    })
  }, [items])

  const availableCountries = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of items) {
      for (const code of getItemCountryCodes(item)) {
        counts.set(code, (counts.get(code) ?? 0) + 1)
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([code, count]) => ({ code, count }))
  }, [items])

  const filteredItems = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase()
    return items.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false
      if (selectedSeverity !== 'ALL' && item.severity !== selectedSeverity) return false
      if (selectedMethod !== 'ALL' && item.ingestion_method !== selectedMethod) return false
      if (selectedCountry && !getItemCountryCodes(item).includes(selectedCountry)) return false
      if (!q) return true

      const countryLabels = (item.mentioned_countries ?? [])
        .map((c) => `${c.country_code} ${c.label} ${formatCountryDisplayName(c.country_code, lang, c.label)}`)
        .join(' ')
      const originLabel = item.source_origin
        ? `${item.source_origin.country_code} ${item.source_origin.label} ${formatCountryDisplayName(item.source_origin.country_code, lang, item.source_origin.label)}`
        : ''
      const haystack =
        `${item.title} ${item.summary} ${item.excerpt ?? ''} ${item.source} ${item.category} ${item.tags.join(' ')} ${countryLabels} ${originLabel}`.toLowerCase()
      return haystack.includes(q)
    })
  }, [
    items,
    deferredSearch,
    selectedCategory,
    selectedSeverity,
    selectedMethod,
    selectedCountry,
    lang,
  ])

  const dayGroups = useMemo(() => groupPulseItemsByDay(filteredItems), [filteredItems])

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'ALL' ||
    selectedSeverity !== 'ALL' ||
    selectedMethod !== 'ALL' ||
    selectedCountry !== null

  const activeExplainers = useMemo(() => {
    const lines: string[] = []
    if (selectedCategory !== 'ALL' && CATEGORY_META[selectedCategory]) {
      lines.push(
        `${CATEGORY_META[selectedCategory].label[lang]}: ${CATEGORY_META[selectedCategory].explainer[lang]}`,
      )
    }
    if (selectedSeverity !== 'ALL' && SEVERITY_META[selectedSeverity]) {
      lines.push(
        `${SEVERITY_META[selectedSeverity].label[lang]}: ${SEVERITY_META[selectedSeverity].explainer[lang]}`,
      )
    }
    if (selectedMethod !== 'ALL' && METHOD_META[selectedMethod]) {
      lines.push(
        `${METHOD_META[selectedMethod].label[lang]}: ${METHOD_META[selectedMethod].explainer[lang]}`,
      )
    }
    if (selectedCountry) {
      lines.push(copy.globeFilterActive(formatCountryDisplayName(selectedCountry, lang, selectedCountry)))
    }
    return lines
  }, [lang, selectedCategory, selectedSeverity, selectedMethod, selectedCountry, copy])

  function resetFilters() {
    setSearchQuery('')
    setSelectedCategory('ALL')
    setSelectedSeverity('ALL')
    setSelectedMethod('ALL')
    onSelectCountry(null)
  }

  if (isLoading) {
    return (
      <div className="space-y-5" role="status" aria-busy="true" aria-label={copy.loadingFeed}>
        <div className="grid gap-3.5 sm:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-line bg-background p-4"
            />
          ))}
        </div>
        <div className="h-36 animate-pulse rounded-2xl border border-line bg-background p-5" />
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-background p-5" />
      </div>
    )
  }

  if (isError || items.length === 0) {
    return (
      <Panel>
        <div className="flex flex-col items-start justify-between gap-3 p-6 sm:flex-row sm:items-center">
          <p className="text-sm text-muted-foreground">{copy.errorFeed}</p>
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg border border-line bg-surface px-3.5 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {copy.retry}
          </button>
        </div>
      </Panel>
    )
  }

  return (
    <div className="space-y-6">
      {/* 1. Editorial Bento Highlights — Top 3 diverse stories */}
      {!hasActiveFilters && highlights.length > 0 && (
        <section aria-labelledby="tech-highlights-heading" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
            <h2
              id="tech-highlights-heading"
              className="text-sm font-semibold tracking-tight text-foreground sm:text-base"
            >
              {copy.highlightsTitle}
            </h2>
            <p className="font-mono text-[11px] text-muted-foreground">{copy.highlightsSubtitle}</p>
          </div>

          <div className="grid gap-3.5 md:grid-cols-3">
            {highlights.map((item) => {
              if (!isSafeHttpsUrl(item.url)) return null
              const catBadge = getCategoryBadgeClass(item.category)
              const sevMeta = SEVERITY_META[item.severity]
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenItem(item)}
                  className="group flex flex-col justify-between rounded-2xl border border-line bg-background p-4 text-left shadow-2xs transition-colors hover:border-foreground/25 hover:bg-surface/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
                >
                  <div className="w-full space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${catBadge}`}
                      >
                        {getCategoryLabel(item.category, lang)}
                      </span>

                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                        <span
                          className={`size-1.5 rounded-full ${sevMeta.dotClass}`}
                          aria-hidden="true"
                        />
                        <span>{sevMeta.label[lang]}</span>
                      </span>
                    </div>

                    <h3 className="line-clamp-3 text-sm font-semibold leading-snug text-foreground group-hover:underline group-hover:underline-offset-4">
                      {item.title}
                    </h3>

                    {(item.summary || item.excerpt) && (
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {item.summary || item.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex w-full items-center justify-between gap-2 border-t border-dashed border-line pt-2.5 font-mono text-[11px] text-muted-foreground">
                    <span className="truncate">{item.source}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-foreground/80">
                      <span>{formatPulseRelativeTime(item.published_at, lang)}</span>
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* 2. Self-Explanatory Filter Console */}
      <Panel>
        <div className="space-y-4 p-4 sm:p-5">
          <div className="relative flex items-center">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchAria}
              className="h-10 w-full rounded-xl border border-line bg-surface/60 pr-3.5 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/30 focus:bg-background focus:outline-none"
            />
          </div>

          <div className="space-y-2.5">
            {/* Topic filter */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={copy.filterCategory}>
              <span className="mr-1 min-w-18 font-mono text-[11px] font-medium text-muted-foreground">
                {copy.filterCategory}
              </span>
              <button
                type="button"
                aria-pressed={selectedCategory === 'ALL'}
                onClick={() => setSelectedCategory('ALL')}
                className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                  selectedCategory === 'ALL'
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-line bg-surface/60 text-muted-foreground hover:text-foreground'
                }`}
              >
                {copy.allFem}
              </button>
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={selectedCategory === cat}
                  onClick={() => setSelectedCategory(selectedCategory === cat ? 'ALL' : cat)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                    selectedCategory === cat
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-line bg-surface/60 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {getCategoryLabel(cat, lang)}
                </button>
              ))}
            </div>

            {/* Priority & Extraction Method filters */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={copy.filterSeverity}>
                <span className="mr-1 min-w-18 font-mono text-[11px] font-medium text-muted-foreground">
                  {copy.filterSeverity}
                </span>
                <button
                  type="button"
                  aria-pressed={selectedSeverity === 'ALL'}
                  onClick={() => setSelectedSeverity('ALL')}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                    selectedSeverity === 'ALL'
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-line bg-surface/60 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {copy.allMasc}
                </button>
                {FILTERABLE_SEVERITIES.map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    aria-pressed={selectedSeverity === sev}
                    onClick={() => setSelectedSeverity(selectedSeverity === sev ? 'ALL' : sev)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                      selectedSeverity === sev
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-line bg-surface/60 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${SEVERITY_META[sev].dotClass}`}
                      aria-hidden="true"
                    />
                    <span>{SEVERITY_META[sev].label[lang]}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={copy.filterMethod}>
                <span className="mr-1 min-w-18 font-mono text-[11px] font-medium text-muted-foreground sm:min-w-0">
                  {copy.filterMethod}
                </span>
                <button
                  type="button"
                  aria-pressed={selectedMethod === 'ALL'}
                  onClick={() => setSelectedMethod('ALL')}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                    selectedMethod === 'ALL'
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-line bg-surface/60 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {copy.allMasc}
                </button>
                {FILTERABLE_METHODS.map((method) => (
                  <button
                    key={method}
                    type="button"
                    aria-pressed={selectedMethod === method}
                    onClick={() => setSelectedMethod(selectedMethod === method ? 'ALL' : method)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                      selectedMethod === method
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-line bg-surface/60 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {METHOD_META[method].label[lang]}
                  </button>
                ))}
              </div>
            </div>

            {/* Country filter strip when geographic metadata is available */}
            {availableCountries.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={copy.filterCountry}>
                <span className="mr-1 min-w-18 font-mono text-[11px] font-medium text-muted-foreground">
                  {copy.filterCountry}
                </span>
                <button
                  type="button"
                  aria-pressed={selectedCountry === null}
                  onClick={() => onSelectCountry(null)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                    selectedCountry === null
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-line bg-surface/60 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {copy.allMasc}
                </button>
                {availableCountries.map(({ code, count }) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={selectedCountry === code}
                    onClick={() => onSelectCountry(selectedCountry === code ? null : code)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                      selectedCountry === code
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-line bg-surface/60 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {formatCountryDisplayName(code, lang, code)} ({count})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dynamic Human Filter Explanation Box */}
          <div className="flex flex-col justify-between gap-2 rounded-xl border border-dashed border-line bg-surface/45 px-3.5 py-2.5 sm:flex-row sm:items-center">
            <div className="space-y-1 text-xs leading-relaxed text-muted-foreground">
              {activeExplainers.length > 0 ? (
                activeExplainers.map((line) => <p key={line}>{line}</p>)
              ) : (
                <p>{copy.defaultExplainer}</p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-muted-foreground">
              <span>{copy.showingCount(filteredItems.length, items.length)}</span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-md border border-line bg-background px-2 py-0.5 text-foreground transition-colors hover:bg-muted"
                >
                  {copy.clearFilters}
                </button>
              )}
            </div>
          </div>
        </div>
      </Panel>

      {/* 3. Scannable Chronological Timeline */}
      {dayGroups.length === 0 ? (
        <Panel>
          <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
            <p className="text-sm text-muted-foreground">{copy.emptyFiltered}</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs text-foreground hover:bg-muted"
              >
                {copy.clearFilters}
              </button>
            )}
          </div>
        </Panel>
      ) : (
        <div className="space-y-5">
          {dayGroups.map((group) => (
            <Panel key={group.dayKey}>
              <div className="flex items-center justify-between border-b border-line bg-surface/65 px-5 py-3">
                <h3 className="text-xs font-semibold capitalize tracking-tight text-foreground sm:text-sm">
                  {formatPulseDay(group.dayKey, lang)}
                </h3>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {copy.dayCount(group.items.length)}
                </span>
              </div>

              <div className="divide-y divide-line">
                {group.items.map((item) => {
                  if (!isSafeHttpsUrl(item.url)) return null
                  const catBadge = getCategoryBadgeClass(item.category)
                  const sevMeta = SEVERITY_META[item.severity]
                  const countries = item.mentioned_countries ?? []
                  return (
                    <article
                      key={item.id}
                      className="p-4 transition-colors hover:bg-surface/35 sm:px-5 sm:py-4"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${sevMeta.badgeClass}`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${sevMeta.dotClass}`}
                            aria-hidden="true"
                          />
                          <span>{sevMeta.label[lang]}</span>
                        </span>

                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${catBadge}`}
                        >
                          {getCategoryLabel(item.category, lang)}
                        </span>

                        <span className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {METHOD_META[item.ingestion_method].label[lang]}
                        </span>

                        {countries.slice(0, 2).map((c) => (
                          <span
                            key={c.country_code}
                            className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-800 dark:text-amber-300"
                          >
                            {formatCountryDisplayName(c.country_code, lang, c.label)}
                          </span>
                        ))}

                        <span className="ml-auto font-mono text-[11px] text-muted-foreground">
                          {formatPulseRelativeTime(item.published_at, lang)} ·{' '}
                          {formatPulseTime(item.published_at, lang)}
                        </span>
                      </div>

                      <h4 className="mt-2 text-sm font-semibold leading-snug text-foreground sm:text-[15px]">
                        <button
                          type="button"
                          onClick={() => onOpenItem(item)}
                          className="inline-flex items-baseline gap-1.5 text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
                        >
                          <span>{item.title}</span>
                        </button>
                      </h4>

                      {(item.summary || item.excerpt) && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {item.summary || item.excerpt}
                        </p>
                      )}

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-foreground/80">{item.source}</span>
                          {item.tags.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <div className="flex flex-wrap gap-1.5">
                                {item.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-muted-foreground"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenItem(item)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line bg-surface/70 px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
                        >
                          <span>{copy.quickViewHint}</span>
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            </Panel>
          ))}
        </div>
      )}

      {/* 4. On-Demand Monthly R2 Archives */}
      {archiveMonths.length > 0 && (
        <Panel>
          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">{copy.archiveSectionTitle}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">{copy.archiveSectionHint}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {archiveMonths.map((entry) => {
                const isLoaded = Boolean(loadedMonths[entry.month])
                const isBusy = loadingMonth === entry.month
                const label = formatPulseMonth(entry.month, lang)
                return (
                  <button
                    key={entry.month}
                    type="button"
                    disabled={isLoaded || Boolean(loadingMonth)}
                    onClick={() => onLoadMonth(entry.month)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                      isLoaded
                        ? 'border-line bg-surface/50 text-muted-foreground'
                        : 'border-line bg-background text-foreground hover:bg-surface'
                    }`}
                  >
                    {isBusy
                      ? copy.loadingMonth
                      : isLoaded
                        ? copy.monthLoaded(label)
                        : copy.loadMonth(label, entry.count)}
                  </button>
                )
              })}
            </div>
          </div>
        </Panel>
      )}
    </div>
  )
}
