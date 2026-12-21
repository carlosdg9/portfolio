import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { fetchProjects } from '../lib/api'
import { useLanguage } from '../lib/language'
import { getFeaturedProjects, mapApiProject, type DisplayProject } from '../lib/projects'
import { Panel, PanelContent, PanelHeader, PanelTitle } from '../components/Panel'

function formatPeriod(project: DisplayProject, presentLabel: string): string | null {
  if (!project.start_date && !project.end_date) return null
  const start = project.start_date ? project.start_date.slice(0, 7) : ''
  const end = project.end_date ? project.end_date.slice(0, 7) : presentLabel
  if (!start) return end
  if (start === end) return start
  return `${start} — ${end}`
}

function ProjectRow({
  project,
  isOpen,
  onToggle,
}: {
  project: DisplayProject
  isOpen: boolean
  onToggle: () => void
}) {
  const { t } = useLanguage()
  const period = formatPeriod(project, t.projects.present)
  const statusLabel = t.projects.statusLabels[project.status] ?? project.status
  const isDocsProject = project.id === 'featured-cd-learn'
  const isEcosystemUrl = Boolean(project.liveUrl?.includes('carlosdiaz.pro'))

  const statusDotClass =
    project.status === 'active' || project.status === 'completado' || project.status === 'completed'
      ? 'bg-success'
      : project.status === 'en_desarrollo'
        ? 'bg-amber-500 dark:bg-amber-400'
        : 'bg-muted-foreground/50'

  return (
    <div>
      <div className="relative flex items-center transition-colors hover:bg-accent-muted">
        <div
          className={`mx-4 flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface ${
            isDocsProject
              ? 'text-amber-500 dark:text-amber-400'
              : 'text-sky-500 dark:text-sky-400'
          }`}
        >
          {isDocsProject ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="size-4.5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"
              />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="size-4.5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
              />
              <path strokeLinecap="round" strokeLinejoin="round" d="m3.3 7 8.7 5 8.7-5M12 22V12" />
            </svg>
          )}
        </div>

        <div className="flex flex-1 items-center gap-2 border-l border-dashed border-line px-4 py-3.5">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-label={`${t.projects.expandAria}: ${project.title}`}
            className="min-w-0 flex-1 text-left"
          >
            <span className="absolute inset-0" aria-hidden="true" />
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-medium leading-snug text-foreground">{project.title}</h3>
              {statusLabel && (
                <span className="inline-flex items-center gap-1.5 rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  <span className={`size-1.5 rounded-full ${statusDotClass}`} aria-hidden="true" />
                  {statusLabel}
                </span>
              )}
            </div>

            {period ? (
              <p className="mt-0.5 font-mono text-xs text-muted-foreground">{period}</p>
            ) : (
              project.stack.length > 0 && (
                <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                  {project.stack.slice(0, 4).join(' · ')}
                </p>
              )
            )}
          </button>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target={isEcosystemUrl ? undefined : '_blank'}
              rel={isEcosystemUrl ? undefined : 'noopener noreferrer'}
              aria-label={`${t.projects.visitLive}: ${project.title}`}
              title={t.projects.visitLive}
              className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                className="size-4"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
              </svg>
            </a>
          )}

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-3 border-t border-dashed border-line bg-surface/50 px-4 py-4">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {project.description || t.projects.noDescription}
              </p>

              {(project.liveUrl || project.repoUrl) && (
                <div className="flex flex-wrap items-center gap-2">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target={isEcosystemUrl ? undefined : '_blank'}
                      rel={isEcosystemUrl ? undefined : 'noopener noreferrer'}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-background px-2.5 py-1 font-mono text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <span>{t.projects.visitLive}</span>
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
                  )}
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-background px-2.5 py-1 font-mono text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <span>{t.projects.viewRepo}</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        className="size-3.5"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
                      </svg>
                    </a>
                  )}
                </div>
              )}

              {project.stack.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md border border-line bg-background px-2 py-0.5 font-mono text-xs text-muted-foreground"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Projects() {
  const { lang, t } = useLanguage()
  const { data: apiProjects, isLoading, isError } = useQuery({
    queryKey: ['projects'],
    queryFn: fetchProjects,
  })
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({})

  const featuredProjects = getFeaturedProjects(lang)
  const remoteProjects = (apiProjects ?? []).map(mapApiProject)
  const allProjects = [...featuredProjects, ...remoteProjects]

  function toggleProject(id: string, defaultOpen: boolean) {
    setOpenIds((prev) => {
      const current = prev[id] ?? defaultOpen
      return { ...prev, [id]: !current }
    })
  }

  return (
    <Panel id="proyectos">
      <PanelHeader>
        <PanelTitle sup={allProjects.length}>{t.projects.title}</PanelTitle>
      </PanelHeader>

      {allProjects.length > 0 ? (
        <div className="divide-y divide-line">
          {allProjects.map((project, index) => {
            const defaultOpen = index === 0
            const isOpen = openIds[project.id] ?? defaultOpen
            return (
              <ProjectRow
                key={project.id}
                project={project}
                isOpen={isOpen}
                onToggle={() => toggleProject(project.id, defaultOpen)}
              />
            )
          })}
        </div>
      ) : (
        <PanelContent>
          {isLoading && <p className="font-mono text-xs text-muted-foreground">{t.projects.loading}</p>}
          {isError && <p className="font-mono text-xs text-muted-foreground">{t.projects.error}</p>}
          {!isLoading && !isError && (
            <p className="font-mono text-xs text-muted-foreground">{t.projects.empty}</p>
          )}
        </PanelContent>
      )}
    </Panel>
  )
}

export default Projects
