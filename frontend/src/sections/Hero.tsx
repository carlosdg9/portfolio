import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { useLanguage, type HeroIconKind } from '../lib/language'
import { Panel } from '../components/Panel'

const EMAIL = 'carlosdg.dev@outlook.com'

function DynamicStatusIcon({ kind }: { kind: HeroIconKind }) {
  switch (kind) {
    case 'verified':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-5 text-link"
          aria-hidden="true"
        >
          <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2Zm-1.2 14.2-3.6-3.6 1.4-1.4 2.2 2.2 4.8-4.8 1.4 1.4Z" />
        </svg>
      )
    case 'cloud':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-5 text-sky-500 dark:text-sky-400"
          aria-hidden="true"
        >
          <path d="M17.5 19H7a5 5 0 0 1-.66-9.96A6.5 6.5 0 0 1 19.2 10.6 4.25 4.25 0 0 1 17.5 19Z" />
        </svg>
      )
    case 'shield':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-5 text-success"
          aria-hidden="true"
        >
          <path d="M12 2 4 5.4v6.1c0 5.05 3.41 9.77 8 11 4.59-1.23 8-5.95 8-11V5.4L12 2Zm-1.1 13.6-3.2-3.2 1.4-1.4 1.8 1.8 4.2-4.2 1.4 1.4-5.6 5.6Z" />
        </svg>
      )
    case 'bolt':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-5 text-amber-500 dark:text-amber-400"
          aria-hidden="true"
        >
          <path d="M13.5 2 5 13.2h5.7L9.8 22 19 10.5h-5.8L13.5 2Z" />
        </svg>
      )
    case 'branch':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          className="size-4.5 text-violet-500 dark:text-violet-400"
          aria-hidden="true"
        >
          <circle cx="6" cy="6" r="2.5" />
          <circle cx="18" cy="8" r="2.5" />
          <circle cx="6" cy="18" r="2.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 8.5v7M18 10.5c0 3.5-3 4.5-6 4.5H6" />
        </svg>
      )
  }
}

function Hero() {
  const { lang, t } = useLanguage()
  const [highlightIndex, setHighlightIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const learnHref = lang === 'en' ? 'https://learn.carlosdiaz.pro/en/' : 'https://learn.carlosdiaz.pro/'

  useEffect(() => {
    const interval = window.setInterval(() => {
      setHighlightIndex((prev) => (prev + 1) % t.hero.highlights.length)
    }, 3200)
    return () => window.clearInterval(interval)
  }, [t.hero.highlights.length])

  const activeHighlight = t.hero.highlights[highlightIndex] ?? t.hero.highlights[0]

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
        <div className="flex items-center gap-1 font-mono text-xs">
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
          <span className="text-muted-foreground/60" aria-hidden="true">/</span>
          <Link
            to="/cv"
            aria-label={t.nav.cvAria}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <span>cv</span>
          </Link>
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
        <motion.div
          whileHover={{ scale: 1.05, rotate: -1.5 }}
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          className="flex w-24 shrink-0 select-none items-center justify-center sm:w-28"
        >
          <img
            src="/blackhole-light.png"
            alt="Carlos Díaz"
            width={420}
            height={211}
            className="block h-auto w-full object-contain dark:hidden"
          />
          <img
            src="/blackhole-dark.png"
            alt="Carlos Díaz"
            width={420}
            height={211}
            className="hidden h-auto w-full object-contain dark:block"
          />
        </motion.div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Carlos Díaz
            </h1>
            <span className="inline-flex size-5 shrink-0 items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeHighlight.icon}
                  initial={{ opacity: 0, scale: 0.65, rotate: -10 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.65, rotate: 10 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="inline-flex items-center justify-center"
                >
                  <DynamicStatusIcon kind={activeHighlight.icon} />
                </motion.span>
              </AnimatePresence>
            </span>
          </div>

          <div className="mt-1.5 min-h-5">
            <AnimatePresence mode="wait">
              <motion.p
                key={`${activeHighlight.icon}-${highlightIndex}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="font-mono text-xs text-muted-foreground sm:text-sm"
              >
                {activeHighlight.text}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="grid gap-x-8 gap-y-3 border-t border-line bg-surface/40 px-5 py-4 sm:grid-cols-2">
        <div className="flex items-center gap-3 text-sm">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-background text-sky-500 dark:text-sky-400">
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
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-background text-success">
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
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-background text-violet-500 dark:text-violet-400">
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
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-background text-amber-500 dark:text-amber-400">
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

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface/70 px-5 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-background text-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 2v6h6M8 13h8M8 17h5" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground sm:text-sm">{t.hero.cvBannerTitle}</p>
            <p className="truncate font-mono text-[11px] text-muted-foreground">
              {t.hero.cvBannerSubtitle}
            </p>
          </div>
        </div>

        <Link
          to="/cv"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-background px-3 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <span>{t.hero.cvCta}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-3.5" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
          </svg>
        </Link>
      </div>
    </Panel>
  )
}

export default Hero
