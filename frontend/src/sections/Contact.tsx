import { useLanguage } from '../lib/language'
import { Panel, PanelHeader, PanelTitle } from '../components/Panel'

function Contact() {
  const { t } = useLanguage()

  const links = [
    {
      title: t.contact.emailTitle,
      subtitle: t.contact.emailSubtitle,
      href: 'mailto:carlosdg.dev@outlook.com',
      external: false,
      iconAccent: 'text-muted-foreground group-hover:text-[#0078D4] dark:group-hover:text-sky-400',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="m3 7 9 6 9-6" />
        </svg>
      ),
    },
    {
      title: t.contact.githubTitle,
      subtitle: t.contact.githubSubtitle,
      href: 'https://github.com/carlosdg9',
      external: true,
      iconAccent: 'text-muted-foreground group-hover:text-foreground',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      ),
    },
    {
      title: t.contact.linkedinTitle,
      subtitle: t.contact.linkedinSubtitle,
      href: 'https://www.linkedin.com/in/carlosendiaz/',
      external: true,
      iconAccent: 'text-muted-foreground group-hover:text-[#0A66C2] dark:group-hover:text-sky-400',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6ZM2 9h4v12H2z"
          />
          <circle cx="4" cy="4" r="2" />
        </svg>
      ),
    },
  ]

  return (
    <Panel id="contacto">
      <PanelHeader>
        <PanelTitle>{t.contact.title}</PanelTitle>
        <p className="mt-1.5 text-sm text-muted-foreground">{t.contact.subtitle}</p>
      </PanelHeader>

      <div className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {links.map((item) => (
          <a
            key={item.title}
            href={item.href}
            target={item.external ? '_blank' : undefined}
            rel={item.external ? 'noreferrer' : undefined}
            className="group flex items-center justify-between gap-3 p-4 transition-colors hover:bg-accent-muted"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface transition-[color,transform] group-hover:scale-105 ${item.iconAccent}`}>
                {item.icon}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="truncate font-mono text-xs text-muted-foreground">{item.subtitle}</p>
              </div>
            </div>

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
            </svg>
          </a>
        ))}
      </div>
    </Panel>
  )
}

export default Contact
