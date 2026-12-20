import { useEffect, useState, type ReactNode } from 'react'
import { LanguageContext, type Language, type Translations } from './language'

const dictionary: Record<Language, Translations> = {
  es: {
    nav: {
      about: 'Sobre mí',
      projects: 'Proyectos',
      contact: 'Contacto',
      learn: 'Learn',
      learnAria: 'Abrir documentación técnica en learn.carlosdiaz.pro',
      toggleTheme: 'Cambiar tema claro u oscuro',
      toggleLanguage: 'Switch to English',
      homeAria: 'Ir al inicio',
    },
    hero: {
      badge: 'Disponible',
      taglines: [
        'Desarrollador de software construyendo productos reales.',
        'Backend, infraestructura y arquitecturas completas.',
        'Del código en local hasta producción.',
      ],
      roleLabel: 'Rol',
      roleValue: 'Desarrollador de software',
      stackLabel: 'Enfoque',
      stackValue: 'FastAPI · React · Docker · AWS',
      locationLabel: 'Ubicación',
      locationValue: 'España',
      emailLabel: 'Correo',
      copyEmail: 'Copiar correo',
      copiedEmail: 'Copiado',
    },
    about: {
      title: 'Sobre mí',
      paragraphs: [
        'Soy desarrollador de software enfocado en construir productos reales y comercializables, como sistemas de facturación electrónica (VeriFactu), cuidando tanto la lógica de negocio como la experiencia de uso.',
        'Profundizo de forma continua en infraestructura y operaciones: contenerización con Docker, despliegue en servidores propios con Nginx y TLS, bases de datos relacionales y arquitecturas backend completas. Me interesa entender y dominar el ciclo íntegro de un producto, desde el código hasta producción.',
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
      emailSubtitle: 'carlosdg9@icloud.com',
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
      learn: 'Learn',
      learnAria: 'Open technical docs at learn.carlosdiaz.pro',
      toggleTheme: 'Toggle light or dark theme',
      toggleLanguage: 'Cambiar a español',
      homeAria: 'Go to top',
    },
    hero: {
      badge: 'Available',
      taglines: [
        'Software developer building real-world products.',
        'Backend, infrastructure & end-to-end architecture.',
        'From local code all the way to production.',
      ],
      roleLabel: 'Role',
      roleValue: 'Software Developer',
      stackLabel: 'Focus',
      stackValue: 'FastAPI · React · Docker · AWS',
      locationLabel: 'Location',
      locationValue: 'Spain',
      emailLabel: 'Email',
      copyEmail: 'Copy email',
      copiedEmail: 'Copied',
    },
    about: {
      title: 'About',
      paragraphs: [
        'I am a software developer focused on building real, production-ready products — such as electronic invoicing systems (VeriFactu) — paying close attention to both clean business logic and user experience.',
        'I continuously dive deeper into infrastructure and operations: Docker containerization, self-managed deployments with Nginx and TLS, relational databases, and full backend architectures. I care about understanding the complete product lifecycle, from code to production.',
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
      emailSubtitle: 'carlosdg9@icloud.com',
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
