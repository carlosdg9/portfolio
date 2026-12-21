import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { useLanguage } from '../lib/language'
import { useTheme } from '../lib/theme-context'
import { Panel } from '../components/Panel'
import Footer from '../components/Footer'
import {
  CV_INTERACTIVE,
  accentTextClass,
  type CvSheetDossier,
  type CvStackTab,
} from './cvData'
import { CvIcon } from './CvIcons'
import { DetailSheet } from './DetailSheet'

const PUBLIC_EMAIL = 'carlosdg.dev@outlook.com'
const LINKEDIN_URL = 'https://www.linkedin.com/in/carlosendiaz/'
const GITHUB_URL = 'https://github.com/carlosdg9'

function triggerHaptic() {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(12)
    } catch {
      // Ignore on unsupported browsers
    }
  }
}

function useLongPress(onLongPress: () => void, delayMs = 360) {
  const timerRef = useRef<number | null>(null)
  const triggeredRef = useRef(false)
  const [pressing, setPressing] = useState(false)

  function cancel() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setPressing(false)
  }

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  function onPointerDown() {
    triggeredRef.current = false
    setPressing(true)
    timerRef.current = window.setTimeout(() => {
      triggeredRef.current = true
      setPressing(false)
      triggerHaptic()
      onLongPress()
    }, delayMs)
  }

  return {
    pressing,
    handlers: {
      onPointerDown,
      onPointerUp: cancel,
      onPointerLeave: cancel,
      onPointerCancel: cancel,
      onContextMenu: (event: React.MouseEvent) => {
        if (triggeredRef.current) event.preventDefault()
      },
    },
  }
}

function CvPage() {
  const { theme, toggleTheme } = useTheme()
  const { lang, setLang, t } = useLanguage()
  const cv = CV_INTERACTIVE[lang]
  const learnHref = lang === 'en' ? 'https://learn.carlosdiaz.pro/en/' : 'https://learn.carlosdiaz.pro/'

  const [copied, setCopied] = useState(false)
  const [activeModuleId, setActiveModuleId] = useState<string>('aws')
  const [showEarlier, setShowEarlier] = useState(false)
  const [activeStepId, setActiveStepId] = useState<string>('shield')
  const [activeStackTab, setActiveStackTab] = useState<CvStackTab['id']>('production')
  const [openDossier, setOpenDossier] = useState<CvSheetDossier | null>(null)

  const digitelLongPress = useLongPress(() => setOpenDossier(cv.digitel.dossier))
  const sovereignLongPress = useLongPress(() => setOpenDossier(cv.sovereign.dossier))
  const ecosystemLongPress = useLongPress(() => setOpenDossier(cv.ecosystem.dossier))

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(PUBLIC_EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${PUBLIC_EMAIL}`
    }
  }

  const activeModule =
    cv.digitel.modules.find((item) => item.id === activeModuleId) ?? cv.digitel.modules[0]
  const activeStep =
    cv.sovereign.steps.find((item) => item.id === activeStepId) ?? cv.sovereign.steps[0]
  const currentStack =
    cv.stackTabs.find((tab) => tab.id === activeStackTab) ?? cv.stackTabs[0]

  return (
    <div className="min-h-screen bg-surface/35 text-foreground dark:bg-background">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-2 px-3 sm:h-14 sm:gap-3 sm:px-6">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 font-mono text-xs font-medium text-foreground transition-opacity hover:opacity-80"
          >
            <span className="flex size-8 items-center justify-center rounded-lg border border-line bg-surface font-mono text-xs font-semibold sm:size-7">
              CD
            </span>
            <span className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-3.5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m7-7-7 7 7 7" />
              </svg>
              <span>{cv.backToPortfolio}</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={learnHref}
              aria-label={t.nav.learnAria}
              className="hidden items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              <span>{t.nav.learn}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-3.5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
              </svg>
            </a>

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
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4.5 sm:size-4">
                  <circle cx="12" cy="12" r="4" />
                  <path strokeLinecap="round" d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4.5 sm:size-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        {/* 1. Identity & Signal Bento */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Panel>
            <div className="flex items-center justify-between border-b border-line bg-surface/70 px-5 py-2.5">
              <span className="font-mono text-xs text-muted-foreground">
                carlosdiaz.pro <span className="text-muted-foreground/50">/</span>{' '}
                <span className="font-medium text-foreground">cv</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-success" />
                </span>
                {cv.availableBadge}
              </span>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    Carlos Díaz Gonzales
                  </h1>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground sm:text-sm">
                    {cv.roleHeadline}
                  </p>
                </div>
                <span className="font-mono text-xs text-muted-foreground">{cv.location}</span>
              </div>

              <p className="text-sm leading-relaxed text-foreground/85">{cv.oneLiner}</p>

              {/* 3 Compact Signal Widgets */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {cv.stats.map((stat) => (
                  <div
                    key={stat.value}
                    className="flex items-center gap-3 rounded-xl border border-line bg-surface/55 px-3.5 py-2.5"
                  >
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-background ${accentTextClass(stat.accent)}`}
                    >
                      <CvIcon name={stat.icon} className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-foreground">{stat.value}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Compact Contact Bar */}
              <div className="flex flex-wrap items-center gap-2 border-t border-dashed border-line pt-3.5 font-mono text-xs">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-foreground transition-colors hover:bg-muted"
                >
                  <span>{PUBLIC_EMAIL}</span>
                  <span className="rounded bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground">
                    {copied ? cv.copiedEmail : cv.copyEmail}
                  </span>
                </button>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <span>LinkedIn</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-3" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
                  </svg>
                </a>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <span>GitHub</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-3" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
                  </svg>
                </a>
              </div>
            </div>
          </Panel>
        </motion.div>

        {/* 2. Interactive Experience — DIGITELTS with Tap Modules + Mobile Long-Press Dossier */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.05 }}
        >
          <Panel>
            <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
              <CvIcon name="briefcase" className="size-4 text-muted-foreground" />
              <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                {cv.sections.experience}
              </h2>
            </div>

            <div className="space-y-4 p-5">
              {/* Press-and-hold / Tap Header Card for DIGITELTS */}
              <motion.div
                {...digitelLongPress.handlers}
                animate={{ scale: digitelLongPress.pressing ? 0.985 : 1 }}
                transition={{ duration: 0.15 }}
                className="relative select-none overflow-hidden rounded-xl border border-line bg-surface/55 p-4 transition-colors hover:bg-surface/80"
              >
                {digitelLongPress.pressing && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.36, ease: 'linear' }}
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-foreground/60"
                  />
                )}

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-foreground">{cv.digitel.role}</h3>
                      <span className="rounded-full border border-line bg-background px-2 py-0.5 font-mono text-[10px] text-success">
                        {cv.digitel.progression}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-foreground/85">{cv.digitel.company}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {cv.digitel.subCompany} · {cv.digitel.period}
                    </p>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setOpenDossier(cv.digitel.dossier)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-background px-3 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <span>{cv.hints.openDossier}</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-3.5 text-muted-foreground" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                    </svg>
                  </motion.button>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {cv.digitel.shortPitch}
                </p>
              </motion.div>

              {/* 4 Interactive Focus Modules */}
              <div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {cv.digitel.modules.map((mod) => {
                    const isActive = mod.id === activeModule.id
                    return (
                      <motion.button
                        key={mod.id}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setActiveModuleId(mod.id)}
                        aria-pressed={isActive}
                        className={`relative flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors ${
                          isActive
                            ? 'border-foreground/30 bg-surface shadow-2xs'
                            : 'border-line bg-background hover:bg-surface/60'
                        }`}
                      >
                        <span
                          className={`flex size-7 items-center justify-center rounded-lg border border-line bg-background ${accentTextClass(mod.accent)}`}
                        >
                          <CvIcon name={mod.icon} className="size-3.5" />
                        </span>
                        <span className="text-xs font-medium leading-tight text-foreground">
                          {mod.title}
                        </span>
                        <span className="line-clamp-1 font-mono text-[10px] text-muted-foreground">
                          {mod.short}
                        </span>
                      </motion.button>
                    )
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeModule.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="mt-2.5 rounded-xl border border-dashed border-line bg-surface/40 p-3.5"
                  >
                    <p className="text-xs leading-relaxed text-foreground/90 sm:text-sm">
                      {activeModule.detail}
                    </p>
                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                      {activeModule.tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-md border border-line bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Compact Collapsible Earlier Trajectory */}
              <div className="border-t border-dashed border-line pt-3">
                <button
                  type="button"
                  onClick={() => setShowEarlier((prev) => !prev)}
                  aria-expanded={showEarlier}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                >
                  <span>{cv.hints.earlierToggle}</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className={`size-4 transition-transform duration-200 ${showEarlier ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                <AnimatePresence initial={false}>
                  {showEarlier && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {cv.earlierRoles.map((role) => (
                          <div
                            key={`${role.company}-${role.period}`}
                            className="rounded-xl border border-line bg-surface/40 px-3.5 py-2.5"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="text-xs font-medium text-foreground">{role.role}</p>
                              <span className="font-mono text-[10px] text-muted-foreground">{role.period}</span>
                            </div>
                            <p className="font-mono text-[11px] text-muted-foreground">{role.company}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{role.short}</p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </Panel>
        </motion.div>

        {/* 3. Interactive Engineering Projects — Sovereign AI Pipeline + Ecosystem */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.1 }}
        >
          <Panel>
            <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
              <CvIcon name="layers" className="size-4 text-muted-foreground" />
              <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                {cv.sections.projects}
              </h2>
            </div>

            <div className="divide-y divide-line">
              {/* Sovereign AI Interactive Pipeline Widget */}
              <motion.div
                {...sovereignLongPress.handlers}
                animate={{ scale: sovereignLongPress.pressing ? 0.99 : 1 }}
                transition={{ duration: 0.15 }}
                className="relative select-none space-y-3.5 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-foreground">{cv.sovereign.title}</h3>
                      <span className="rounded-full border border-line bg-surface px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                        {cv.sovereign.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {cv.sovereign.pitch}
                    </p>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setOpenDossier(cv.sovereign.dossier)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <span>{cv.hints.openDossier}</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-3.5 text-muted-foreground" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                    </svg>
                  </motion.button>
                </div>

                {/* 4-Stage Pipeline Selector */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {cv.sovereign.steps.map((step) => {
                    const isSelected = step.id === activeStep.id
                    return (
                      <motion.button
                        key={step.id}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setActiveStepId(step.id)}
                        aria-pressed={isSelected}
                        className={`relative flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors ${
                          isSelected
                            ? 'border-foreground/30 bg-surface'
                            : 'border-line bg-background hover:bg-surface/60'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className={accentTextClass(step.accent)}>
                            <CvIcon name={step.icon} className="size-4" />
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground">{step.step}</span>
                        </div>
                        <span className="mt-1 text-xs font-medium text-foreground">{step.label}</span>
                        <span className="line-clamp-1 font-mono text-[10px] text-muted-foreground">
                          {step.short}
                        </span>
                        {isSelected && (
                          <motion.span
                            layoutId="sovereignStepIndicator"
                            className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-foreground"
                          />
                        )}
                      </motion.button>
                    )
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStep.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="rounded-xl border border-dashed border-line bg-surface/40 p-3.5"
                  >
                    <p className="text-xs leading-relaxed text-foreground/90 sm:text-sm">
                      {activeStep.detail}
                    </p>
                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                      {activeStep.tech.map((tech) => (
                        <li
                          key={tech}
                          className="rounded-md border border-line bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              {/* Ecosystem Card */}
              <motion.div
                {...ecosystemLongPress.handlers}
                animate={{ scale: ecosystemLongPress.pressing ? 0.99 : 1 }}
                transition={{ duration: 0.15 }}
                className="select-none space-y-3 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-foreground sm:text-base">
                        {cv.ecosystem.title}
                      </h3>
                      <span className="rounded-full border border-line bg-surface px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                        {cv.ecosystem.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {cv.ecosystem.pitch}
                    </p>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setOpenDossier(cv.ecosystem.dossier)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <span>{cv.hints.openDossier}</span>
                  </motion.button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <ul className="flex flex-wrap gap-1.5">
                    {cv.ecosystem.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center gap-2">
                    {cv.ecosystem.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        className="font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </Panel>
        </motion.div>

        {/* 4. Interactive Filterable Stack Widget */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.14 }}
        >
          <Panel>
            <div className="flex flex-col justify-between gap-3 border-b border-line px-5 py-3.5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <CvIcon name="terminal" className="size-4 text-muted-foreground" />
                <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                  {cv.sections.stack}
                </h2>
              </div>

              <div
                role="tablist"
                aria-label={cv.sections.stack}
                className="flex rounded-xl border border-line bg-surface p-1 font-mono text-xs"
              >
                {cv.stackTabs.map((tab) => {
                  const selected = tab.id === currentStack.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveStackTab(tab.id)}
                      className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors sm:flex-none ${
                        selected ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="stackTabPill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-background shadow-xs"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <CvIcon name={tab.icon} className="size-3.5" />
                        <span>{tab.label}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="p-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStack.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  <p className="font-mono text-xs text-muted-foreground">{currentStack.caption}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {currentStack.items.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-start justify-between gap-3 rounded-xl border border-line bg-surface/45 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground">{item.name}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{item.context}</p>
                        </div>
                        {item.level && (
                          <span className="shrink-0 rounded-md border border-line bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                            {item.level}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </Panel>
        </motion.div>

        {/* 5. Compact Education + Languages & Focus Bento */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.18 }}
          className="grid gap-5 sm:grid-cols-5"
        >
          <Panel className="sm:col-span-3">
            <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
              <CvIcon name="graduation" className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
                {cv.sections.credentials}
              </h2>
            </div>

            <div className="space-y-3 p-5">
              <ul className="space-y-2">
                {cv.academic.map((edu) => (
                  <li
                    key={edu.title}
                    className="rounded-xl border border-line bg-surface/45 px-3.5 py-2.5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        {edu.active && (
                          <span className="relative flex size-1.5 shrink-0">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                            <span className="relative inline-flex size-1.5 rounded-full bg-success" />
                          </span>
                        )}
                        <p className="text-xs font-medium text-foreground sm:text-sm">{edu.title}</p>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                        {edu.meta ? `${edu.meta} · ${edu.period}` : edu.period}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{edu.org}</p>
                  </li>
                ))}
              </ul>

              <ul className="space-y-1.5 border-t border-dashed border-line pt-3">
                {cv.training.map((item) => (
                  <li
                    key={item.title}
                    className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      {item.active ? (
                        <span className="relative flex size-1.5 shrink-0">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                          <span className="relative inline-flex size-1.5 rounded-full bg-success" />
                        </span>
                      ) : (
                        <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground/40" />
                      )}
                      <span className="truncate font-medium text-foreground/90">{item.title}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {item.meta ?? item.period}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Panel>

          <div className="space-y-5 sm:col-span-2">
            <Panel>
              <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
                <CvIcon name="globe" className="size-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
                  {cv.sections.languages}
                </h2>
              </div>
              <div className="space-y-3 p-5">
                {cv.languages.map((item) => (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-medium text-foreground sm:text-sm">{item.name}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{item.level}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percent}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className="h-full rounded-full bg-foreground/80"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel>
              <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
                <CvIcon name="compass" className="size-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
                  {cv.goal.title}
                </h2>
              </div>
              <div className="space-y-3 p-5">
                <p className="text-xs leading-relaxed text-muted-foreground">{cv.goal.text}</p>
                <div className="flex flex-wrap gap-1.5">
                  {cv.goal.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[10px] text-foreground/85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Panel>
          </div>
        </motion.div>

        <Footer />
      </main>

      <DetailSheet
        dossier={openDossier}
        closeLabel={cv.hints.closeSheet}
        onClose={() => setOpenDossier(null)}
      />
    </div>
  )
}

export default CvPage
