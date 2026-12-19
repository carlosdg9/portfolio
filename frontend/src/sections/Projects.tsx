import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { fetchProjects, type Project } from '../lib/api'
import { useLanguage } from '../lib/language'
import { Panel, PanelContent, PanelHeader, PanelTitle } from '../components/Panel'

function formatPeriod(project: Project, presentLabel: string): string | null {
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
  project: Project
  isOpen: boolean
  onToggle: () => void
}) {
  const { t } = useLanguage()
  const period = formatPeriod(project, t.projects.present)
  const statusLabel = t.projects.statusLabels[project.status] ?? project.status

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-label={`${t.projects.expandAria}: ${project.title}`}
        className="flex w-full items-center text-left transition-colors hover:bg-accent-muted"
      >
        <div className="mx-4 flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-muted-foreground">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            className="size-4.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
            />
            <path strokeLinecap="round" strokeLinejoin="round" d="m3.3 7 8.7 5 8.7-5M12 22V12" />
          </svg>
        </div>

        <div className="flex flex-1 items-center gap-3 border-l border-dashed border-line px-4 py-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-medium leading-snug text-foreground">{project.title}</h3>
              {statusLabel && (
                <span className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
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
          </div>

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
      </button>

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
  const { t } = useLanguage()
  const { data: projects, isLoading, isError } = useQuery({
    queryKey: ['projects'],
    queryFn: fetchProjects,
  })
  const [openIds, setOpenIds] = useState<Record<number, boolean>>({})

  function toggleProject(id: number, defaultOpen: boolean) {
    setOpenIds((prev) => {
      const current = prev[id] ?? defaultOpen
      return { ...prev, [id]: !current }
    })
  }

  return (
    <Panel id="proyectos">
      <PanelHeader>
        <PanelTitle sup={projects?.length}>{t.projects.title}</PanelTitle>
      </PanelHeader>

      {isLoading && (
        <PanelContent>
          <p className="font-mono text-xs text-muted-foreground">{t.projects.loading}</p>
        </PanelContent>
      )}

      {isError && (
        <PanelContent>
          <p className="font-mono text-xs text-muted-foreground">{t.projects.error}</p>
        </PanelContent>
      )}

      {projects && projects.length === 0 && (
        <PanelContent>
          <p className="font-mono text-xs text-muted-foreground">{t.projects.empty}</p>
        </PanelContent>
      )}

      {projects && projects.length > 0 && (
        <div className="divide-y divide-line">
          {projects.map((project, index) => {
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
      )}
    </Panel>
  )
}

export default Projects
