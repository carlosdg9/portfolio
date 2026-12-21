import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { CvSheetDossier } from './cvData'

export function DetailSheet({
  dossier,
  closeLabel,
  onClose,
}: {
  dossier: CvSheetDossier | null
  closeLabel: string
  onClose: () => void
}) {
  useEffect(() => {
    if (!dossier) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [dossier, onClose])

  return (
    <AnimatePresence>
      {dossier && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={dossier.title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.35 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 450) {
                onClose()
              }
            }}
            className="relative z-10 flex max-h-[86vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-line bg-background shadow-2xl sm:rounded-2xl"
          >
            {/* Mobile grab handle */}
            <div className="flex justify-center pt-2.5 pb-1 sm:hidden" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-border" />
            </div>

            <div className="flex items-start justify-between gap-3 border-b border-line bg-surface/60 px-5 py-4">
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                  {dossier.eyebrow}
                </p>
                <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                  {dossier.title}
                </h2>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">{dossier.subtitle}</p>
                <p className="mt-1 inline-block rounded-md border border-line bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                  {dossier.period}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto px-5 py-4">
              <p className="text-sm leading-relaxed text-foreground/90">{dossier.summary}</p>

              <div className="space-y-2.5">
                {dossier.highlights.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-line bg-surface/50 px-3.5 py-2.5"
                  >
                    <p className="font-mono text-xs font-medium text-foreground">{item.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>

              <ul className="flex flex-wrap gap-1.5 pt-1">
                {dossier.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                  >
                    {tag}
                  </li>
                ))}
              </ul>

              {dossier.links && dossier.links.length > 0 && (
                <div className="flex flex-wrap gap-2 border-t border-dashed border-line pt-3">
                  {dossier.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <span>{link.label}</span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-3.5 text-muted-foreground" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
                      </svg>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
