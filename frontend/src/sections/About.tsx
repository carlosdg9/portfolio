import { useLanguage } from '../lib/language'
import { Panel, PanelContent, PanelHeader, PanelTitle } from '../components/Panel'

function About() {
  const { t } = useLanguage()

  return (
    <Panel id="sobre-mi">
      <PanelHeader>
        <PanelTitle>{t.about.title}</PanelTitle>
      </PanelHeader>
      <PanelContent className="space-y-4">
        {t.about.paragraphs.map((paragraph, index) => (
          <p key={index} className="text-[0.9375rem] leading-relaxed text-muted-foreground">
            {paragraph}
          </p>
        ))}
      </PanelContent>
    </Panel>
  )
}

export default About
