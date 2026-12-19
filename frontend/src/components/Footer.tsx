import { useLanguage } from '../lib/language'

function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="px-1 pt-2 pb-6">
      <div className="flex flex-col items-start justify-between gap-2 font-mono text-xs text-muted-foreground sm:flex-row sm:items-center">
        <p>{t.footer.builtWith}</p>
        <p>© {new Date().getFullYear()} {t.footer.rights}</p>
      </div>
    </footer>
  )
}

export default Footer
