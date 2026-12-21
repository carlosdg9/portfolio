import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import {
  exchangeLinkedInCode,
  fetchCvAccessStatus,
  fetchLinkedInAuthorizeUrl,
  type CvUnlockedPayload,
} from '../lib/api'
import { useLanguage } from '../lib/language'
import { useTheme } from '../lib/theme-context'
import { Panel } from '../components/Panel'
import Footer from '../components/Footer'
import { CV_CONTENT } from './cvData'

const PUBLIC_EMAIL = 'carlosdg.dev@outlook.com'
const LINKEDIN_URL = 'https://www.linkedin.com/in/carlosendiaz/'
const GITHUB_URL = 'https://github.com/carlosdg9'

function LinkedInIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  )
}

interface InitialOAuthParams {
  code: string | null
  state: string | null
  hasError: boolean
}

function readInitialOAuthParams(): InitialOAuthParams {
  const params = new URLSearchParams(window.location.search)
  return {
    code: params.get('code'),
    state: params.get('state'),
    hasError: Boolean(params.get('error')),
  }
}

function CvPage() {
  const { theme, toggleTheme } = useTheme()
  const { lang, setLang, t } = useLanguage()
  const cv = CV_CONTENT[lang]
  const learnHref = lang === 'en' ? 'https://learn.carlosdiaz.pro/en/' : 'https://learn.carlosdiaz.pro/'

  const [initialOAuth] = useState<InitialOAuthParams>(readInitialOAuthParams)
  const [unlocked, setUnlocked] = useState<CvUnlockedPayload | null>(null)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [isVerifying, setIsVerifying] = useState<boolean>(() =>
    Boolean(initialOAuth.code && initialOAuth.state && !initialOAuth.hasError),
  )
  const [hasAuthError, setHasAuthError] = useState<boolean>(() => initialOAuth.hasError)
  const [showPendingFallback, setShowPendingFallback] = useState(false)
  const exchangedCodeRef = useRef<string | null>(null)

  const { data: statusData } = useQuery({
    queryKey: ['cv-access-status'],
    queryFn: fetchCvAccessStatus,
    retry: false,
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (initialOAuth.hasError) {
      window.history.replaceState({}, '', window.location.pathname)
      return
    }

    const { code, state } = initialOAuth
    if (!code || !state) return
    if (exchangedCodeRef.current === code) return
    exchangedCodeRef.current = code

    window.history.replaceState({}, '', window.location.pathname)

    exchangeLinkedInCode(code, state)
      .then((payload) => {
        setHasAuthError(false)
        setUnlocked(payload)
      })
      .catch(() => {
        setHasAuthError(true)
      })
      .finally(() => {
        setIsVerifying(false)
      })
  }, [initialOAuth])

  async function handleUnlockWithLinkedIn() {
    setHasAuthError(false)
    if (statusData && !statusData.linkedin_enabled) {
      setShowPendingFallback(true)
      return
    }

    setIsRedirecting(true)
    try {
      const authUrl = await fetchLinkedInAuthorizeUrl()
      window.location.href = authUrl
    } catch {
      setIsRedirecting(false)
      setShowPendingFallback(true)
    }
  }

  function handleDownloadPdf() {
    if (unlocked?.pdf_download_url) {
      window.open(unlocked.pdf_download_url, '_blank', 'noopener,noreferrer')
      return
    }
    window.print()
  }

  const displayEmail = unlocked?.direct_email || PUBLIC_EMAIL
  const fallbackMailto = `mailto:${PUBLIC_EMAIL}?subject=${encodeURIComponent(cv.gate.fallbackEmailSubject)}`

  return (
    <div className="cv-print-root min-h-screen bg-surface/35 text-foreground dark:bg-background">
      <header className="sticky top-0 z-50 border-b border-line bg-background/85 backdrop-blur-md print:hidden">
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

      <main className="cv-print-main mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <Panel className="print:hidden">
          <div className="space-y-3.5 p-5">
            {unlocked ? (
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[11px] text-foreground">
                    <span className="size-1.5 rounded-full bg-success" />
                    <span>
                      {cv.gate.unlockedBadge} · {unlocked.viewer_name}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {cv.gate.unlockedSubtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-foreground px-4 py-2.5 font-mono text-xs font-medium text-background transition-opacity hover:opacity-90"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                  </svg>
                  <span>{cv.gate.downloadPdfCta}</span>
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <h2 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
                      {cv.gate.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {cv.gate.subtitle}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isRedirecting || isVerifying}
                      onClick={handleUnlockWithLinkedIn}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A66C2] px-4 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                    >
                      <LinkedInIcon className="size-4" />
                      <span>{isVerifying ? cv.gate.verifying : cv.gate.linkedinCta}</span>
                    </button>

                    <a
                      href={fallbackMailto}
                      className="inline-flex items-center justify-center rounded-xl border border-line bg-surface px-3 py-2.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {cv.gate.fallbackLabel}
                    </a>
                  </div>
                </div>

                {hasAuthError && (
                  <p className="rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs text-foreground">
                    {cv.gate.errorAuth}
                  </p>
                )}

                {showPendingFallback && (
                  <div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface/80 p-3.5 sm:flex-row sm:items-center">
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {cv.gate.pendingSetupNote}
                    </p>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <a
                        href={LINKEDIN_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-background px-2.5 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        <LinkedInIcon className="size-3.5 text-[#0A66C2]" />
                        <span>{cv.gate.directLinkedinCta}</span>
                      </a>
                      <a
                        href={fallbackMailto}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-background px-2.5 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <span>{cv.gate.directEmailCta}</span>
                      </a>
                    </div>
                  </div>
                )}

                <p className="font-mono text-[11px] text-muted-foreground">
                  {cv.gate.privacyNote}
                </p>
              </>
            )}
          </div>
        </Panel>

        <article
          id="cv-sheet"
          className="cv-sheet overflow-hidden rounded-2xl border border-line bg-background shadow-2xs"
        >
          {/* CV Header */}
          <header className="cv-section border-b border-line bg-surface/45 px-6 py-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  Carlos Díaz Gonzales
                </h1>
                <p className="mt-1 font-mono text-xs font-medium text-muted-foreground sm:text-sm">
                  {cv.roleHeadline}
                </p>
              </div>

              <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground sm:max-w-xs sm:justify-end sm:text-right">
                <span>{cv.location}</span>
                {unlocked?.direct_phone && (
                  <span className="font-medium text-foreground">{unlocked.direct_phone}</span>
                )}
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-dashed border-line pt-3 font-mono text-xs text-muted-foreground">
              <a href={`mailto:${displayEmail}`} className="text-foreground hover:underline">
                {displayEmail}
              </a>
              <span className="text-line" aria-hidden="true">·</span>
              <a href="https://carlosdiaz.pro" className="hover:text-foreground hover:underline">
                carlosdiaz.pro
              </a>
              <span className="text-line" aria-hidden="true">·</span>
              <a href={learnHref} className="hover:text-foreground hover:underline">
                learn.carlosdiaz.pro
              </a>
              <span className="text-line" aria-hidden="true">·</span>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground hover:underline"
              >
                linkedin.com/in/carlosendiaz
              </a>
              <span className="text-line" aria-hidden="true">·</span>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground hover:underline"
              >
                github.com/carlosdg9
              </a>
            </div>
          </header>

          {/* Summary */}
          <section className="cv-section border-b border-line px-6 py-4">
            <h2 className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {cv.sections.summary}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">
              {cv.summary}
            </p>
          </section>

          {/* Experience */}
          <section className="cv-section border-b border-line px-6 py-4">
            <h2 className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {cv.sections.experience}
            </h2>
            <div className="mt-3 space-y-4">
              {cv.experience.map((job) => (
                <div key={`${job.company}-${job.period}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-foreground">{job.role}</h3>
                      <p className="font-mono text-xs text-muted-foreground">
                        <span className="font-medium text-foreground/85">{job.company}</span> · {job.meta}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground">{job.period}</span>
                  </div>

                  <ul className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-muted-foreground">
                    {job.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex gap-2.5">
                        <span className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground/70" aria-hidden="true" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Projects */}
          <section className="cv-section border-b border-line px-6 py-4">
            <h2 className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {cv.sections.projects}
            </h2>
            <div className="mt-3 space-y-3.5">
              {cv.projects.map((proj) => (
                <div key={proj.name}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="text-sm font-semibold text-foreground">{proj.name}</h3>
                      <a
                        href={proj.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        {proj.urlLabel}
                      </a>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground">{proj.period}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {proj.description}
                  </p>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {proj.stack.map((item) => (
                      <li
                        key={item}
                        className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Technical Stack */}
          <section className="cv-section border-b border-line px-6 py-4">
            <h2 className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {cv.sections.stack}
            </h2>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              {cv.stackGroups.map((group) => (
                <div key={group.label} className="rounded-xl border border-line bg-surface/40 px-3.5 py-2.5">
                  <p className="font-mono text-[11px] font-medium text-foreground">{group.label}</p>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-muted-foreground">
                    {group.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Education & Languages */}
          <section className="cv-section grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-6 py-4 sm:col-span-2">
              <h2 className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {cv.sections.education}
              </h2>
              <ul className="mt-2.5 space-y-2">
                {cv.education.map((edu) => (
                  <li key={edu.title} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <div className="min-w-0 flex-1">
                      <span className="font-medium text-foreground">{edu.title}</span>
                      {edu.badge && (
                        <span className="ml-2 rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {edu.badge}
                        </span>
                      )}
                      <p className="font-mono text-xs text-muted-foreground">{edu.institution}</p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">{edu.period}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="px-6 py-4">
              <h2 className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {cv.sections.languages}
              </h2>
              <ul className="mt-2.5 space-y-2.5">
                {cv.languages.map((item) => (
                  <li key={item.name}>
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">{item.level}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </article>

        <div className="print:hidden">
          <Footer />
        </div>
      </main>
    </div>
  )
}

export default CvPage
