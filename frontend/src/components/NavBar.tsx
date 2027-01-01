import { Link } from 'react-router'
import { useLanguage } from '../lib/language'
import LanguageSwitcher from './LanguageSwitcher'
import ThemeToggleButton from './ThemeToggleButton'

function NavBar() {
  const { lang, t } = useLanguage()
  const learnHref = lang === 'es' ? 'https://learn.carlosdiaz.pro/' : 'https://learn.carlosdiaz.pro/en/'

  const sections = [
    { id: 'sobre-mi', label: t.nav.about },
    { id: 'proyectos', label: t.nav.projects },
    { id: 'contacto', label: t.nav.contact },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-2 px-3 sm:h-14 sm:gap-3 sm:px-6">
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
          <nav aria-label={t.nav.primaryNavAria}>
            <ul className="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:gap-3.5 sm:text-sm">
              {sections.map((section) => (
                <li key={section.id} className="hidden md:list-item">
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
                  to="/tech-news"
                  aria-label={t.nav.techNewsAria}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-surface/70 px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:min-h-0"
                >
                  <span className="size-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" aria-hidden="true" />
                  <span>{t.nav.techNews}</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/cv"
                  aria-label={t.nav.cvAria}
                  className="inline-flex min-h-10 items-center px-1 font-mono text-xs transition-colors hover:text-foreground sm:min-h-0"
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

          <LanguageSwitcher />
          <ThemeToggleButton />
        </div>
      </div>
    </header>
  )
}

export default NavBar
