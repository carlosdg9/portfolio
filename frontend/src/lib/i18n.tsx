import { useEffect, useState, type ReactNode } from 'react'
import { LanguageContext, type Language, type Translations } from './language'

const dictionary: Record<Language, Translations> = {
  es: {
    nav: {
      about: 'Sobre mí',
      projects: 'Proyectos',
      contact: 'Contacto',
      cv: 'CV',
      cvAria: 'Ver currículum interactivo y versión PDF',
      learn: 'Learn',
      learnAria: 'Abrir documentación técnica en learn.carlosdiaz.pro',
      toggleTheme: 'Cambiar tema claro u oscuro',
      toggleLanguage: 'Switch to English',
      homeAria: 'Ir al inicio',
    },
    hero: {
      badge: 'Disponible',
      highlights: [
        { icon: 'verified', text: 'Ingeniería full-stack en producción.' },
        { icon: 'cloud', text: 'Infraestructura y despliegues en AWS.' },
        { icon: 'shield', text: 'Hardening Linux y seguridad operativa.' },
        { icon: 'bolt', text: 'Automatización veloz e IA agéntica.' },
        { icon: 'branch', text: 'Del commit al servidor, documentado.' },
      ],
      roleLabel: 'Rol',
      roleValue: 'Software & Cloud Engineer',
      stackLabel: 'Enfoque',
      stackValue: 'AWS · Linux · AI Agents · Full-Stack',
      locationLabel: 'Ubicación',
      locationValue: 'España',
      emailLabel: 'Correo',
      copyEmail: 'Copiar correo',
      copiedEmail: 'Copiado',
      cvBannerTitle: 'Currículum técnico',
      cvBannerSubtitle: 'Vista web limpia · PDF A4 completo vía LinkedIn',
      cvCta: 'Ver CV',
    },
    about: {
      title: 'Sobre mí',
      paragraphs: [
        'Soy desarrollador de software enfocado en crear productos digitales útiles, limpios y bien pensados, combinando desarrollo moderno, infraestructura en la nube e integración con agentes de IA.',
        'Este portfolio reúne los proyectos que voy construyendo y mi espacio de aprendizaje abierto, donde comparto lo que exploro y aprendo por el camino.',
      ],
    },
    projects: {
      title: 'Proyectos',
      loading: 'Cargando proyectos...',
      error: 'No se pudieron cargar los proyectos en este momento.',
      empty: 'Proyectos pendientes de publicar.',
      present: 'Actualidad',
      expandAria: 'Mostrar u ocultar detalles del proyecto',
      noDescription: 'Sin descripción disponible.',
      visitLive: 'Ver sitio',
      viewRepo: 'GitHub',
      statusLabels: {
        en_desarrollo: 'En desarrollo',
        active: 'Activo',
        completado: 'Completado',
        completed: 'Completado',
        pausado: 'Pausado',
        paused: 'Pausado',
      },
    },
    contact: {
      title: 'Contacto',
      subtitle: '¿Tienes un proyecto o quieres hablar sobre desarrollo e infraestructura? Escríbeme.',
      emailTitle: 'Email',
      emailSubtitle: 'carlosdg.dev@outlook.com',
      githubTitle: 'GitHub',
      githubSubtitle: '@carlosdg9',
      linkedinTitle: 'LinkedIn',
      linkedinSubtitle: '/in/carlosendiaz',
    },
    footer: {
      builtWith: 'Construido con React, TypeScript y Tailwind CSS.',
      rights: 'Carlos Díaz',
    },
  },
  en: {
    nav: {
      about: 'About',
      projects: 'Projects',
      contact: 'Contact',
      cv: 'CV',
      cvAria: 'View interactive resume and PDF version',
      learn: 'Learn',
      learnAria: 'Open technical docs at learn.carlosdiaz.pro',
      toggleTheme: 'Toggle light or dark theme',
      toggleLanguage: 'Cambiar a español',
      homeAria: 'Go to top',
    },
    hero: {
      badge: 'Available',
      highlights: [
        { icon: 'verified', text: 'Production full-stack engineering.' },
        { icon: 'cloud', text: 'AWS cloud infrastructure & deploys.' },
        { icon: 'shield', text: 'Linux hardening & operational security.' },
        { icon: 'bolt', text: 'Fast automation & agentic AI.' },
        { icon: 'branch', text: 'From commit to server, documented.' },
      ],
      roleLabel: 'Role',
      roleValue: 'Software & Cloud Engineer',
      stackLabel: 'Focus',
      stackValue: 'AWS · Linux · AI Agents · Full-Stack',
      locationLabel: 'Location',
      locationValue: 'Spain',
      emailLabel: 'Email',
      copyEmail: 'Copy email',
      copiedEmail: 'Copied',
      cvBannerTitle: 'Technical resume',
      cvBannerSubtitle: 'Clean web view · Full A4 PDF unlocked via LinkedIn',
      cvCta: 'Open CV',
    },
    about: {
      title: 'About',
      paragraphs: [
        'I am a software developer focused on building clean, practical digital products — combining modern web development, cloud infrastructure, and AI agents.',
        'This portfolio brings together the projects I am building alongside my open learning hub, where I document and share what I explore along the way.',
      ],
    },
    projects: {
      title: 'Projects',
      loading: 'Loading projects...',
      error: 'Could not load projects right now.',
      empty: 'Projects coming soon.',
      present: 'Present',
      expandAria: 'Toggle project details',
      noDescription: 'No description available.',
      visitLive: 'Live site',
      viewRepo: 'GitHub',
      statusLabels: {
        en_desarrollo: 'In progress',
        active: 'Active',
        completado: 'Completed',
        completed: 'Completed',
        pausado: 'Paused',
        paused: 'Paused',
      },
    },
    contact: {
      title: 'Contact',
      subtitle: 'Have a project in mind or want to talk software and infrastructure? Reach out.',
      emailTitle: 'Email',
      emailSubtitle: 'carlosdg.dev@outlook.com',
      githubTitle: 'GitHub',
      githubSubtitle: '@carlosdg9',
      linkedinTitle: 'LinkedIn',
      linkedinSubtitle: '/in/carlosendiaz',
    },
    footer: {
      builtWith: 'Built with React, TypeScript & Tailwind CSS.',
      rights: 'Carlos Díaz',
    },
  },
}

function readLangCookie(): Language | null {
  const match = document.cookie.match(/(?:^|; )cd_lang=([^;]*)/)
  const value = match ? decodeURIComponent(match[1]) : null
  return value === 'es' || value === 'en' ? value : null
}

function writeLangCookie(lang: Language) {
  const host = window.location.hostname
  const domainAttr =
    host === 'carlosdiaz.pro' || host.endsWith('.carlosdiaz.pro')
      ? '; Domain=.carlosdiaz.pro'
      : ''
  document.cookie = `cd_lang=${lang}${domainAttr}; Path=/; Max-Age=31536000; SameSite=Lax`
}

function getInitialLanguage(): Language {
  const params = new URLSearchParams(window.location.search)
  const urlLang = params.get('lang')
  if (urlLang === 'es' || urlLang === 'en') {
    localStorage.setItem('lang', urlLang)
    writeLangCookie(urlLang)
    return urlLang
  }
  const cookieLang = readLangCookie()
  if (cookieLang) return cookieLang
  const stored = localStorage.getItem('lang')
  if (stored === 'es' || stored === 'en') return stored
  return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(getInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = lang
    writeLangCookie(lang)
    const url = new URL(window.location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.delete('lang')
      window.history.replaceState({}, '', url.pathname + url.search + url.hash)
    }
  }, [lang])

  function setLang(next: Language) {
    localStorage.setItem('lang', next)
    writeLangCookie(next)
    setLangState(next)
  }

  function toggleLanguage() {
    setLang(lang === 'es' ? 'en' : 'es')
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t: dictionary[lang] }}>
      {children}
    </LanguageContext.Provider>
  )
}
