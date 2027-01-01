import { useEffect, useMemo, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { Language } from '../lib/language'
import { isSafeHttpsUrl, type RadarItem } from '../lib/radar'
import {
  METHOD_META,
  PULSE_COPY,
  SEVERITY_META,
  formatCountryDisplayName,
  formatPulseRelativeTime,
  formatPulseSync,
  getCategoryBadgeClass,
  getCategoryLabel,
  getExtractionLayerLabel,
} from './pulseData'

export interface NewsDetailDrawerProps {
  item: RadarItem | null
  lang: Language
  onClose: () => void
  onSelectCountry?: (countryCode: string) => void
}

export default function NewsDetailDrawer({
  item,
  lang,
  onClose,
  onSelectCountry,
}: NewsDetailDrawerProps) {
  const copy = PULSE_COPY[lang]
  const reducedMotion = useReducedMotion()
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!item) return
    const previousActive = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
      previousActive?.focus()
    }
  }, [item, onClose])

  const safeUrl = item && isSafeHttpsUrl(item.url) ? item.url : null
  const bodyText = item ? item.excerpt || item.summary || '' : ''

  const distinctHighlights = useMemo(() => {
    if (!item?.highlights?.length) return []
    const normalizedBody = bodyText.trim().toLowerCase().replace(/[.…]+$/, '')
    return item.highlights.filter((point) => {
      const normalizedPoint = point.trim().toLowerCase().replace(/[.…]+$/, '')
      return normalizedPoint.length > 0 && normalizedPoint !== normalizedBody
    })
  }, [item, bodyText])

  return (
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-detail-title"
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.98 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 380, damping: 32 }
            }
            drag={reducedMotion ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.35 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 450) {
                onClose()
              }
            }}
            className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-line bg-background shadow-2xl sm:rounded-2xl"
          >
            {/* Mobile grab handle */}
            <div className="flex justify-center pt-2.5 pb-1 sm:hidden" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-border" />
            </div>

            <div className="flex items-start justify-between gap-3 border-b border-line bg-surface/65 px-5 py-4">
              <div className="min-w-0 space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {copy.drawerEyebrow}
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${SEVERITY_META[item.severity].badgeClass}`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${SEVERITY_META[item.severity].dotClass}`}
                      aria-hidden="true"
                    />
                    <span>{SEVERITY_META[item.severity].label[lang]}</span>
                  </span>

                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${getCategoryBadgeClass(item.category)}`}
                  >
                    {getCategoryLabel(item.category, lang)}
                  </span>

                  <span className="rounded-md border border-line bg-background px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {METHOD_META[item.ingestion_method].label[lang]}
                  </span>
                </div>

                <h2
                  id="news-detail-title"
                  className="text-base font-semibold leading-snug tracking-tight text-foreground sm:text-lg"
                >
                  {item.title}
                </h2>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-muted-foreground">
                  <span className="font-medium text-foreground">{item.source}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatPulseRelativeTime(item.published_at, lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatPulseSync(item.published_at, lang)}</span>
                </div>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label={copy.drawerClose}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="size-4"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto px-5 py-4">
              {/* Extraction Layer Pill */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-line bg-surface/50 px-3.5 py-2 font-mono text-[11px]">
                <span className="text-muted-foreground">{copy.drawerMethodLabel}</span>
                <span className="font-medium text-foreground">
                  {getExtractionLayerLabel(item.extraction_layer, item.ingestion_method, lang)}
                </span>
              </div>

              {/* Extended Excerpt */}
              <div className="space-y-1.5">
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {copy.drawerSummaryLabel}
                </h3>
                {bodyText ? (
                  <p className="text-sm leading-relaxed text-foreground/90">{bodyText}</p>
                ) : (
                  <p className="text-xs italic leading-relaxed text-muted-foreground">
                    {copy.drawerNoSummary}
                  </p>
                )}
              </div>

              {/* Structured Highlights */}
              {distinctHighlights.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {copy.drawerHighlightsLabel}
                  </h3>
                  <ul className="space-y-1.5">
                    {distinctHighlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 rounded-xl border border-line bg-surface/45 px-3 py-2 text-xs leading-relaxed text-foreground/90 sm:text-sm"
                      >
                        <span
                          className="mt-1.5 size-1.5 shrink-0 rounded-full bg-link"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Geographic Origin & Mentioned Countries */}
              {(item.source_origin || (item.mentioned_countries && item.mentioned_countries.length > 0)) && (
                <div className="grid gap-3 rounded-xl border border-line bg-surface/40 p-3.5 sm:grid-cols-2">
                  {item.source_origin && (
                    <div className="space-y-1.5">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {copy.drawerOriginLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectCountry && item.source_origin) {
                            onSelectCountry(item.source_origin.country_code)
                            onClose()
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-800 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                      >
                        <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                        <span>
                          {formatCountryDisplayName(
                            item.source_origin.country_code,
                            lang,
                            item.source_origin.label,
                          )}
                        </span>
                        <span className="text-[10px] opacity-75">({item.source_origin.label})</span>
                      </button>
                    </div>
                  )}

                  {item.mentioned_countries && item.mentioned_countries.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {copy.drawerMentionedLabel}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {item.mentioned_countries.map((country) => (
                          <button
                            key={country.country_code}
                            type="button"
                            onClick={() => {
                              if (onSelectCountry) {
                                onSelectCountry(country.country_code)
                                onClose()
                              }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-xs text-amber-800 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
                          >
                            <span className="size-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                            <span>
                              {formatCountryDisplayName(country.country_code, lang, country.label)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tags */}
              {item.tags.length > 0 && (
                <div className="space-y-1.5">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {copy.drawerTagsLabel}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {safeUrl && (
              <div className="border-t border-line bg-surface/65 px-5 py-3.5">
                <a
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-foreground px-4 py-2.5 text-xs font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link sm:text-sm"
                >
                  <span>{copy.drawerOpenOfficial(item.source)}</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="size-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
                  </svg>
                </a>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
