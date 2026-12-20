import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLanguage } from '../lib/language'
import { Panel } from '../components/Panel'

const EMAIL = 'carlosdg.dev@outlook.com'

function Hero() {
  const { lang, t } = useLanguage()
  const [taglineIndex, setTaglineIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const learnHref = lang === 'en' ? 'https://learn.carlosdiaz.pro/en/' : 'https://learn.carlosdiaz.pro/'

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTaglineIndex((prev) => (prev + 1) % t.hero.taglines.length)
    }, 3600)
    return () => window.clearInterval(interval)
  }, [t.hero.taglines.length])

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${EMAIL}`
    }
  }

  return (
    <Panel id="hero">
      <div className="flex items-center justify-between border-b border-line bg-surface/70 px-5 py-2.5">
        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span className="font-medium text-foreground">carlosdiaz.pro</span>
          <span className="text-muted-foreground/60" aria-hidden="true">/</span>
          <a
            href={learnHref}
            aria-label={t.nav.learnAria}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <span>learn</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="size-3"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
            </svg>
          </a>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-success" />
          </span>
          {t.hero.badge}
        </span>
      </div>

      <div className="flex items-center gap-4 px-5 py-6 sm:gap-5">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-line bg-surface font-mono text-xl font-semibold tracking-tight text-foreground sm:size-20 sm:text-2xl">
          CD
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Carlos Díaz
            </h1>
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-4.5 shrink-0 text-link"
              aria-hidden="true"
            >
              <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2Zm-1.2 14.2-3.6-3.6 1.4-1.4 2.2 2.2 4.8-4.8 1.4 1.4Z" />
            </svg>
          </div>

          <div className="mt-1.5 min-h-5">
            <AnimatePresence mode="wait">
              <motion.p
                key={`${t.hero.taglines[taglineIndex]}-${taglineIndex}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22 }}
                className="font-mono text-xs text-muted-foreground sm:text-sm"
              >
                {t.hero.taglines[taglineIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="grid gap-x-8 gap-y-3 border-t border-line bg-surface/40 px-5 py-4 sm:grid-cols-2">
        <div className="flex items-center gap-3 text-sm">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-background text-muted-foreground">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
            </svg>
          </span>
          <div className="min-w-0">
            <span className="sr-only">{t.hero.roleLabel}: </span>
            <span className="text-foreground">{t.hero.roleValue}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-background text-muted-foreground">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s-6-4.35-6-10a6 6 0 1 1 12 0c0 5.65-6 10-6 10Z" />
              <circle cx="12" cy="11" r="2" />
            </svg>
          </span>
          <div className="min-w-0">
            <span className="sr-only">{t.hero.locationLabel}: </span>
            <span className="text-foreground">{t.hero.locationValue}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-background text-muted-foreground">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4">
              <rect x="3" y="4" width="18" height="6" rx="1.5" />
              <rect x="3" y="14" width="18" height="6" rx="1.5" />
            </svg>
          </span>
          <div className="min-w-0">
            <span className="sr-only">{t.hero.stackLabel}: </span>
            <span className="font-mono text-xs text-muted-foreground sm:text-sm">
              {t.hero.stackValue}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-background text-muted-foreground">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path strokeLinecap="round" strokeLinejoin="round" d="m3 7 9 6 9-6" />
            </svg>
          </span>
          <div className="flex min-w-0 items-center gap-2">
            <a
              href={`mailto:${EMAIL}`}
              className="truncate text-foreground underline-offset-4 hover:underline"
            >
              {EMAIL}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="rounded border border-line bg-background px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {copied ? t.hero.copiedEmail : t.hero.copyEmail}
            </button>
          </div>
        </div>
      </div>
    </Panel>
  )
}

export default Hero
