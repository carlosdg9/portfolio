import type { Project } from './api'
import type { Language } from './language'

export interface DisplayProject {
  id: string
  title: string
  description: string
  stack: string[]
  status: string
  start_date: string | null
  end_date: string | null
  liveUrl?: string
  repoUrl?: string
}

interface FeaturedProjectEntry {
  id: string
  title: string
  description: Record<Language, string>
  stack: string[]
  status: string
  start_date: string | null
  end_date: string | null
  liveUrl: Record<Language, string>
  repoUrl: string
}

const FEATURED_PROJECTS: FeaturedProjectEntry[] = [
  {
    id: 'featured-cd-learn',
    title: 'CD / learn · Learning in Public',
    description: {
      es: 'Espacio público de documentación técnica, arquitectura y problemas reales resueltos (FastAPI, MySQL, Docker, AWS EC2, Nginx/TLS, React, TypeScript y Vercel), con búsqueda indexada y soporte bilingüe ES/EN.',
      en: 'Public technical knowledge base and Learning in Public hub covering architecture, deployments, and real production troubleshooting (FastAPI, MySQL, Docker, AWS EC2, Nginx/TLS, React, TypeScript, and Vercel), with indexed search and ES/EN i18n.',
      pl: 'Publiczna baza wiedzy technicznej i centrum Learning in Public obejmujące architekturę, wdrożenia oraz rozwiązywanie realnych problemów produkcyjnych (FastAPI, MySQL, Docker, AWS EC2, Nginx/TLS, React, TypeScript, Vercel).',
      de: 'Öffentliche technische Wissensbasis (Learning in Public) über Architektur, Deployments und reales Production-Troubleshooting (FastAPI, MySQL, Docker, AWS EC2, Nginx/TLS, React, TypeScript, Vercel).',
      fr: 'Base de connaissances technique publique (Learning in Public) couvrant l’architecture, les déploiements et le dépannage réel en production (FastAPI, MySQL, Docker, AWS EC2, Nginx/TLS, React, TypeScript, Vercel).',
      it: 'Base di conoscenza tecnica pubblica (Learning in Public) su architettura, deploy e troubleshooting reale in produzione (FastAPI, MySQL, Docker, AWS EC2, Nginx/TLS, React, TypeScript, Vercel).',
    },
    stack: ['Astro', 'Starlight', 'TypeScript', 'Tailwind CSS', 'Pagefind', 'Vercel'],
    status: 'active',
    start_date: '2026-12',
    end_date: null,
    liveUrl: {
      es: 'https://learn.carlosdiaz.pro/',
      en: 'https://learn.carlosdiaz.pro/en/',
      pl: 'https://learn.carlosdiaz.pro/en/',
      de: 'https://learn.carlosdiaz.pro/en/',
      fr: 'https://learn.carlosdiaz.pro/en/',
      it: 'https://learn.carlosdiaz.pro/en/',
    },
    repoUrl: 'https://github.com/carlosdg9/learn',
  },
]

export function getFeaturedProjects(lang: Language): DisplayProject[] {
  return FEATURED_PROJECTS.map((project) => ({
    id: project.id,
    title: project.title,
    description: project.description[lang],
    stack: project.stack,
    status: project.status,
    start_date: project.start_date,
    end_date: project.end_date,
    liveUrl: project.liveUrl[lang],
    repoUrl: project.repoUrl,
  }))
}

export function mapApiProject(project: Project): DisplayProject {
  return {
    id: `api-${project.id}`,
    title: project.title,
    description: project.description,
    stack: project.stack,
    status: project.status,
    start_date: project.start_date,
    end_date: project.end_date,
  }
}
