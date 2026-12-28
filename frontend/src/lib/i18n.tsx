import { useEffect, useState, type ReactNode } from 'react'
import { LanguageContext, type Language, type Translations } from './language'

const dictionary: Record<Language, Translations> = {
  es: {
    nav: {
      about: 'Sobre mí',
      projects: 'Proyectos',
      contact: 'Contacto',
      cv: 'CV',
      cvAria: 'Ver currículum técnico',
      learn: 'Learn',
      learnAria: 'Abrir documentación técnica en learn.carlosdiaz.pro',
      toggleTheme: 'Cambiar tema claro u oscuro',
      toggleLanguage: 'Switch to English',
      homeAria: 'Ir al inicio',
    },
    hero: {
      badge: 'Disponible',
      highlights: [
        { icon: 'verified', text: 'Desarrollo web con enfoque full-stack.' },
        { icon: 'cloud', text: 'Infraestructura y despliegues en cloud.' },
        { icon: 'shield', text: 'Buenas prácticas de seguridad desde el diseño.' },
        { icon: 'bolt', text: 'Automatización y soluciones prácticas con IA.' },
        { icon: 'branch', text: 'Aprendizaje continuo, documentado en abierto.' },
      ],
      roleLabel: 'Rol',
      roleValue: 'Application Support · Cloud & Dev',
      stackLabel: 'Enfoque',
      stackValue: 'Cloud · Backend · Frontend · BBDD · IA',
      locationLabel: 'Ubicación',
      locationValue: 'España',
      emailLabel: 'Correo',
      copyEmail: 'Copiar correo',
      copiedEmail: 'Copiado',
      cvBannerTitle: 'Currículum técnico',
      cvBannerSubtitle: 'Experiencia en cloud, proyectos propios y formación técnica',
      cvCta: 'Ver CV',
    },
    intelBanner: {
      regionLabel: 'Últimas alertas y novedades técnicas del radar',
      badge: 'Radar',
      loading: 'Cargando radar técnico...',
      previousItem: 'Elemento anterior del radar',
      nextItem: 'Siguiente elemento del radar',
      viewAll: 'Ver radar',
      viewAllAria: 'Abrir vista completa del radar en learn.carlosdiaz.pro/radar',
    },
    about: {
      title: 'Sobre mí',
      paragraphs: [
        'Llevo casi tres años formándome y desarrollando software, y actualmente trabajo en soporte de aplicaciones y entornos cloud en DigitelTS. Mi objetivo es consolidarme como desarrollador full-stack, combinando desarrollo web, bases de datos, cloud e integración práctica de IA bajo buenas prácticas de seguridad.',
        'Estoy en aprendizaje y evolución constante. Este portfolio reúne los proyectos demostrables que voy construyendo para seguir creciendo profesionalmente y ofrecer soluciones reales también como freelance, junto a mi espacio abierto donde documento lo que pruebo y resuelvo por el camino.',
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
      cvAria: 'View technical resume',
      learn: 'Learn',
      learnAria: 'Open technical docs at learn.carlosdiaz.pro',
      toggleTheme: 'Toggle light or dark theme',
      toggleLanguage: 'Cambiar a español',
      homeAria: 'Go to top',
    },
    hero: {
      badge: 'Available',
      highlights: [
        { icon: 'verified', text: 'Web development with a full-stack focus.' },
        { icon: 'cloud', text: 'Cloud infrastructure & deployments.' },
        { icon: 'shield', text: 'Security best practices by design.' },
        { icon: 'bolt', text: 'Automation & practical AI workflows.' },
        { icon: 'branch', text: 'Continuous learning, documented in public.' },
      ],
      roleLabel: 'Role',
      roleValue: 'Application Support · Cloud & Dev',
      stackLabel: 'Focus',
      stackValue: 'Cloud · Backend · Frontend · Databases · AI',
      locationLabel: 'Location',
      locationValue: 'Spain',
      emailLabel: 'Email',
      copyEmail: 'Copy email',
      copiedEmail: 'Copied',
      cvBannerTitle: 'Technical resume',
      cvBannerSubtitle: 'Cloud operations, software projects & technical training',
      cvCta: 'Open CV',
    },
    intelBanner: {
      regionLabel: 'Latest technical intelligence radar alerts',
      badge: 'Radar',
      loading: 'Loading technical radar...',
      previousItem: 'Previous radar item',
      nextItem: 'Next radar item',
      viewAll: 'Full radar',
      viewAllAria: 'Open full radar view at learn.carlosdiaz.pro/radar',
    },
    about: {
      title: 'About',
      paragraphs: [
        'I have been learning and building software for nearly three years, and I currently work in application support and cloud operations at DigitelTS. I am steadily moving into full-stack development, combining web technologies, databases, cloud deployments, and practical AI integration with solid security practices.',
        'I am committed to continuous learning and professional growth. This portfolio showcases the real-world projects I am building to keep advancing in my career and take on freelance work, alongside my open learning space where I document what I test and solve along the way.',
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
