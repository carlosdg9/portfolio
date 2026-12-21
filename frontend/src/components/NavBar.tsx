import { Link } from 'react-router'
import { useLanguage } from '../lib/language'
import { useTheme } from '../lib/theme-context'

function NavBar() {
  const { theme, toggleTheme } = useTheme()
  const { lang, setLang, t } = useLanguage()
  const learnHref = lang === 'en' ? 'https://learn.carlosdiaz.pro/en/' : 'https://learn.carlosdiaz.pro/'

  const sections = [
    { id: 'sobre-mi', label: t.nav.about },
    { id: 'proyectos', label: t.nav.projects },
    { id: 'contacto', label: t.nav.contact },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-2 px-3 sm:h-14 sm:gap-3 sm:px-6">
        <a
          href="#hero"
          aria-label={t.nav.homeAria}
          className="flex shrink-0 items-center gap-2.5 text-sm font-medium tracking-tight text-foreground transition-opacity hover:opacity-80"
        >
          <span className="flex size-8 items-center justify-center rounded-lg border border-line bg-surface font-mono text-xs font-semibold sm:size-7">
            CD
          </span>
          <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
            carlosdev
          </span>
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          <nav aria-label="Primary">
            <ul className="flex items-center gap-2.5 text-xs font-medium text-muted-foreground sm:gap-4 sm:text-sm">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="inline-flex min-h-10 items-center px-0.5 transition-colors hover:text-foreground sm:min-h-0"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/cv"
                  aria-label={t.nav.cvAria}
                  className="inline-flex min-h-10 items-center px-0.5 font-mono text-xs transition-colors hover:text-foreground sm:min-h-0"
                >
                  {t.nav.cv}
                </Link>
              </li>
              <li className="hidden sm:list-item">
                <a
                  href={learnHref}
                  aria-label={t.nav.learnAria}
                  className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                >
                  <span>{t.nav.learn}</span>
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
              </li>
            </ul>
          </nav>

          <span className="h-4 w-px bg-line" aria-hidden="true" />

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
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                className="size-4.5 sm:size-4"
              >
                <circle cx="12" cy="12" r="4" />
                <path
                  strokeLinecap="round"
                  d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                className="size-4.5 sm:size-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}

export default NavBar
