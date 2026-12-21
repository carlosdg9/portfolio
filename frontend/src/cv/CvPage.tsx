import { useEffect } from 'react'
import { Link } from 'react-router'
import { useLanguage } from '../lib/language'
import { useTheme } from '../lib/theme-context'
import Footer from '../components/Footer'
import { CV_CONTENT } from './cvData'

const PUBLIC_EMAIL = 'carlosdg.dev@outlook.com'
const LINKEDIN_URL = 'https://www.linkedin.com/in/carlosendiaz/'
const GITHUB_URL = 'https://github.com/carlosdg9'

function CvPage() {
  const { theme, toggleTheme } = useTheme()
  const { lang, setLang, t } = useLanguage()
  const cv = CV_CONTENT[lang]
  const learnHref = lang === 'en' ? 'https://learn.carlosdiaz.pro/en/' : 'https://learn.carlosdiaz.pro/'

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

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
        <article
          id="cv-sheet"
          className="cv-sheet overflow-hidden rounded-2xl border border-line bg-background shadow-2xs"
        >
          {/* Header */}
          <header className="cv-section border-b border-line bg-surface/45 px-6 py-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  Carlos Díaz Gonzales
                </h1>
                <p className="mt-1 font-mono text-xs font-medium text-muted-foreground sm:text-sm">
                  {cv.roleHeadline}
                </p>
              </div>

              <span className="font-mono text-xs text-muted-foreground sm:text-right">
                {cv.location}
              </span>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-dashed border-line pt-3 font-mono text-xs text-muted-foreground">
              <a href={`mailto:${PUBLIC_EMAIL}`} className="text-foreground hover:underline">
                {PUBLIC_EMAIL}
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

          {/* Profile */}
          <section className="cv-section border-b border-line px-6 py-4">
            <h2 className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {cv.sections.summary}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">
              {cv.summary}
            </p>
          </section>

          {/* Professional Experience */}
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
                        <span className="font-medium text-foreground/85">{job.company}</span>
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">{job.meta}</p>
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

            {/* Earlier Experience (compact) */}
            <div className="mt-4 border-t border-dashed border-line pt-3.5">
              <h3 className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                {cv.sections.earlierExperience}
              </h3>
              <ul className="mt-2 space-y-2">
                {cv.earlierExperience.map((item) => (
                  <li key={`${item.company}-${item.period}`} className="text-xs leading-relaxed">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-medium text-foreground/90">
                        {item.role} <span className="font-normal text-muted-foreground">· {item.company}</span>
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">{item.period}</span>
                    </div>
                    <p className="text-muted-foreground">{item.summary}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Engineering Projects */}
          <section className="cv-section border-b border-line px-6 py-4">
            <h2 className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {cv.sections.projects}
            </h2>
            <div className="mt-3 space-y-4">
              {cv.projects.map((proj) => (
                <div key={proj.name}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-foreground">{proj.name}</h3>
                      <span className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                        {proj.status}
                      </span>
                      {proj.href && proj.urlLabel && (
                        <a
                          href={proj.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                        >
                          {proj.urlLabel}
                        </a>
                      )}
                    </div>
                    <span className="font-mono text-xs text-muted-foreground">{proj.period}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {proj.description}
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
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

          {/* Academic Education & Additional Training */}
          <section className="cv-section grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="px-6 py-4">
              <h2 className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {cv.sections.academicEducation}
              </h2>
              <ul className="mt-2.5 space-y-2.5">
                {cv.academicEducation.map((edu) => (
                  <li key={edu.title} className="text-sm">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-medium text-foreground">{edu.title}</span>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">{edu.period}</span>
                    </div>
                    <p className="font-mono text-xs text-muted-foreground">{edu.institution}</p>
                  </li>
                ))}
              </ul>

              <h2 className="mt-5 font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {cv.sections.languages}
              </h2>
              <ul className="mt-2 space-y-1.5">
                {cv.languages.map((item) => (
                  <li key={item.name} className="text-sm">
                    <span className="font-medium text-foreground">{item.name}: </span>
                    <span className="font-mono text-xs text-muted-foreground">{item.level}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="px-6 py-4">
              <h2 className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {cv.sections.additionalTraining}
              </h2>
              <ul className="mt-2.5 space-y-2">
                {cv.additionalTraining.map((item) => (
                  <li key={item.title} className="text-sm">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-medium text-foreground">{item.title}</span>
                        {item.badge && (
                          <span className="ml-1.5 rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">{item.period}</span>
                    </div>
                    <p className="font-mono text-xs text-muted-foreground">{item.institution}</p>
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
