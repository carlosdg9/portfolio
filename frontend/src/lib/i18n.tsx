import { useEffect, useState, type ReactNode } from 'react'
import {
  LanguageContext,
  SUPPORTED_LANGUAGES,
  isSupportedLanguage,
  type Language,
  type Translations,
} from './language'

const dictionary: Record<Language, Translations> = {
  es: {
    nav: {
      primaryNavAria: 'Navegación principal',
      about: 'Sobre mí',
      projects: 'Proyectos',
      techNews: 'Novedades Tech',
      techNewsAria: 'Abrir Novedades Tech: noticias de tecnología, IA y ciberseguridad',
      contact: 'Contacto',
      cv: 'CV',
      cvAria: 'Ver currículum técnico',
      learn: 'Learn',
      learnAria: 'Abrir documentación técnica en learn.carlosdiaz.pro',
      toggleTheme: 'Cambiar entre tema claro y oscuro',
      toggleLanguage: 'Cambiar idioma',
      selectLanguageAria: 'Seleccionar idioma de la web',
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
      regionLabel: 'Últimas noticias oficiales de tecnología, IA y ciberseguridad',
      badge: 'Tech News',
      loading: 'Cargando últimas novedades tech...',
      previousItem: 'Noticia anterior',
      nextItem: 'Siguiente noticia',
      viewAll: 'Novedades Tech',
      viewAllAria: 'Abrir Novedades Tech con todas las noticias',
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
      primaryNavAria: 'Primary navigation',
      about: 'About',
      projects: 'Projects',
      techNews: "What's New in Tech",
      techNewsAria: "Open What's New in Tech: official updates in Tech, AI & Cybersecurity",
      contact: 'Contact',
      cv: 'CV',
      cvAria: 'View technical resume',
      learn: 'Learn',
      learnAria: 'Open technical docs at learn.carlosdiaz.pro',
      toggleTheme: 'Switch light or dark theme',
      toggleLanguage: 'Change language',
      selectLanguageAria: 'Select website language',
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
      regionLabel: 'Latest official updates in Tech, AI and Cybersecurity',
      badge: 'Tech News',
      loading: "Loading What's New in Tech...",
      previousItem: 'Previous update',
      nextItem: 'Next update',
      viewAll: "What's New in Tech",
      viewAllAria: "Open What's New in Tech full feed",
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
  pl: {
    nav: {
      primaryNavAria: 'Nawigacja główna',
      about: 'O mnie',
      projects: 'Projekty',
      techNews: 'Nowości Tech',
      techNewsAria: 'Otwórz Nowości Tech: najnowsze informacje ze świata technologii, AI i cyberbezpieczeństwa',
      contact: 'Kontakt',
      cv: 'CV',
      cvAria: 'Zobacz CV techniczne',
      learn: 'Learn',
      learnAria: 'Otwórz dokumentację techniczną w learn.carlosdiaz.pro',
      toggleTheme: 'Przełącz motyw jasny lub ciemny',
      toggleLanguage: 'Zmień język',
      selectLanguageAria: 'Wybierz język strony',
      homeAria: 'Wróć na górę',
    },
    hero: {
      badge: 'Dostępny',
      highlights: [
        { icon: 'verified', text: 'Tworzenie aplikacji webowych full-stack.' },
        { icon: 'cloud', text: 'Infrastruktura i wdrożenia w chmurze.' },
        { icon: 'shield', text: 'Bezpieczeństwo wbudowane od podstaw.' },
        { icon: 'bolt', text: 'Automatyzacja i praktyczne użycie AI.' },
        { icon: 'branch', text: 'Ciągły rozwój dokumentowany publicznie.' },
      ],
      roleLabel: 'Rola',
      roleValue: 'Application Support · Cloud & Dev',
      stackLabel: 'Specjalizacja',
      stackValue: 'Cloud · Backend · Frontend · Bazy danych · AI',
      locationLabel: 'Lokalizacja',
      locationValue: 'Hiszpania',
      emailLabel: 'E-mail',
      copyEmail: 'Kopiuj adres',
      copiedEmail: 'Skopiowano',
      cvBannerTitle: 'CV techniczne',
      cvBannerSubtitle: 'Operacje chmurowe, własne projekty i ścieżka techniczna',
      cvCta: 'Zobacz CV',
    },
    intelBanner: {
      regionLabel: 'Najnowsze oficjalne wiadomości z branży IT, AI i cyberbezpieczeństwa',
      badge: 'Tech News',
      loading: 'Ładowanie Nowości Tech...',
      previousItem: 'Poprzednia wiadomość',
      nextItem: 'Następna wiadomość',
      viewAll: 'Nowości Tech',
      viewAllAria: 'Otwórz pełną stronę Nowości Tech',
    },
    about: {
      title: 'O mnie',
      paragraphs: [
        'Od blisko trzech lat rozwijam swoje umiejętności i tworzę oprogramowanie, a obecnie pracuję w zespole wsparcia aplikacji i środowisk chmurowych w DigitelTS. Koncentruję się na rozwoju jako full-stack developer, łącząc technologie webowe, bazy danych, chmurę oraz praktyczną integrację AI z solidnymi zasadami bezpieczeństwa.',
        'Stale poszerzam wiedzę i dokumentuję rozwiązywane problemy. W tym portfolio prezentuję działające projekty, które buduję zarówno z myślą o rozwoju kariery, jak i współpracy freelance.',
      ],
    },
    projects: {
      title: 'Projekty',
      loading: 'Ładowanie projektów...',
      error: 'Nie udało się teraz załadować projektów.',
      empty: 'Projekty pojawią się wkrótce.',
      present: 'Obecnie',
      expandAria: 'Pokaż lub ukryj szczegóły projektu',
      noDescription: 'Brak opisu.',
      visitLive: 'Otwórz stronę',
      viewRepo: 'GitHub',
      statusLabels: {
        en_desarrollo: 'W trakcie',
        active: 'Aktywny',
        completado: 'Ukończony',
        completed: 'Ukończony',
        pausado: 'Wstrzymany',
        paused: 'Wstrzymany',
      },
    },
    contact: {
      title: 'Kontakt',
      subtitle: 'Masz pomysł na projekt lub chcesz porozmawiać o kodzie i chmurze? Napisz do mnie.',
      emailTitle: 'E-mail',
      emailSubtitle: 'carlosdg.dev@outlook.com',
      githubTitle: 'GitHub',
      githubSubtitle: '@carlosdg9',
      linkedinTitle: 'LinkedIn',
      linkedinSubtitle: '/in/carlosendiaz',
    },
    footer: {
      builtWith: 'Zbudowane z użyciem React, TypeScript i Tailwind CSS.',
      rights: 'Carlos Díaz',
    },
  },
  de: {
    nav: {
      primaryNavAria: 'Hauptnavigation',
      about: 'Über mich',
      projects: 'Projekte',
      techNews: 'Tech-Neuheiten',
      techNewsAria: 'Tech-Neuheiten öffnen: Aktuelles aus IT, KI & Cybersicherheit',
      contact: 'Kontakt',
      cv: 'CV',
      cvAria: 'Technischen Lebenslauf ansehen',
      learn: 'Learn',
      learnAria: 'Technische Dokumentation auf learn.carlosdiaz.pro öffnen',
      toggleTheme: 'Helles oder dunkles Design umschalten',
      toggleLanguage: 'Sprache wechseln',
      selectLanguageAria: 'Website-Sprache auswählen',
      homeAria: 'Nach oben',
    },
    hero: {
      badge: 'Verfügbar',
      highlights: [
        { icon: 'verified', text: 'Webentwicklung mit Full-Stack-Fokus.' },
        { icon: 'cloud', text: 'Cloud-Infrastruktur & Deployments.' },
        { icon: 'shield', text: 'Security Best Practices von Anfang an.' },
        { icon: 'bolt', text: 'Automatisierung & praxisnahe KI-Lösungen.' },
        { icon: 'branch', text: 'Kontinuierliches Lernen, öffentlich dokumentiert.' },
      ],
      roleLabel: 'Rolle',
      roleValue: 'Application Support · Cloud & Dev',
      stackLabel: 'Fokus',
      stackValue: 'Cloud · Backend · Frontend · Datenbanken · KI',
      locationLabel: 'Standort',
      locationValue: 'Spanien',
      emailLabel: 'E-Mail',
      copyEmail: 'E-Mail kopieren',
      copiedEmail: 'Kopiert',
      cvBannerTitle: 'Technischer Lebenslauf',
      cvBannerSubtitle: 'Cloud-Betrieb, eigene Softwareprojekte & Qualifikationen',
      cvCta: 'Lebenslauf öffnen',
    },
    intelBanner: {
      regionLabel: 'Aktuelle offizielle Updates aus IT, KI und Cybersicherheit',
      badge: 'Tech News',
      loading: 'Tech-Neuheiten werden geladen...',
      previousItem: 'Vorherige Meldung',
      nextItem: 'Nächste Meldung',
      viewAll: 'Tech-Neuheiten',
      viewAllAria: 'Alle Tech-Neuheiten öffnen',
    },
    about: {
      title: 'Über mich',
      paragraphs: [
        'Seit fast drei Jahren entwickle ich Software und vertiefe meine Kenntnisse rund um moderne Web- und Cloud-Architekturen. Derzeit arbeite ich im Application Support und Cloud-Betrieb bei DigitelTS und verbinde dabei Backend, Frontend, Datenbanken sowie sichere KI-Workflows.',
        'Dieses Portfolio zeigt reale, laufende Projekte für meine berufliche Weiterentwicklung und Freelance-Zusammenarbeit – ergänzt durch meine öffentliche Wissensbasis.',
      ],
    },
    projects: {
      title: 'Projekte',
      loading: 'Projekte werden geladen...',
      error: 'Projekte konnten gerade nicht geladen werden.',
      empty: 'Projekte folgen in Kürze.',
      present: 'Heute',
      expandAria: 'Projektdetails ein- oder ausblenden',
      noDescription: 'Keine Beschreibung verfügbar.',
      visitLive: 'Live ansehen',
      viewRepo: 'GitHub',
      statusLabels: {
        en_desarrollo: 'In Arbeit',
        active: 'Aktiv',
        completado: 'Abgeschlossen',
        completed: 'Abgeschlossen',
        pausado: 'Pausiert',
        paused: 'Pausiert',
      },
    },
    contact: {
      title: 'Kontakt',
      subtitle: 'Du planst ein Projekt oder möchtest über Software und Cloud sprechen? Schreib mir gern.',
      emailTitle: 'E-Mail',
      emailSubtitle: 'carlosdg.dev@outlook.com',
      githubTitle: 'GitHub',
      githubSubtitle: '@carlosdg9',
      linkedinTitle: 'LinkedIn',
      linkedinSubtitle: '/in/carlosendiaz',
    },
    footer: {
      builtWith: 'Erstellt mit React, TypeScript & Tailwind CSS.',
      rights: 'Carlos Díaz',
    },
  },
  fr: {
    nav: {
      primaryNavAria: 'Navigation principale',
      about: 'À propos',
      projects: 'Projets',
      techNews: 'Nouveautés Tech',
      techNewsAria: 'Ouvrir Nouveautés Tech : actualités officielles Tech, IA et Cyber',
      contact: 'Contact',
      cv: 'CV',
      cvAria: 'Voir le CV technique',
      learn: 'Learn',
      learnAria: 'Ouvrir la documentation technique sur learn.carlosdiaz.pro',
      toggleTheme: 'Basculer entre le thème clair et sombre',
      toggleLanguage: 'Changer de langue',
      selectLanguageAria: 'Choisir la langue du site',
      homeAria: "Retour en haut",
    },
    hero: {
      badge: 'Disponible',
      highlights: [
        { icon: 'verified', text: 'Développement web orienté full-stack.' },
        { icon: 'cloud', text: 'Infrastructure cloud et déploiements.' },
        { icon: 'shield', text: 'Sécurité intégrée dès la conception.' },
        { icon: 'bolt', text: 'Automatisation et IA appliquée.' },
        { icon: 'branch', text: 'Apprentissage continu documenté en public.' },
      ],
      roleLabel: 'Poste',
      roleValue: 'Application Support · Cloud & Dev',
      stackLabel: 'Expertise',
      stackValue: 'Cloud · Backend · Frontend · BDD · IA',
      locationLabel: 'Localisation',
      locationValue: 'Espagne',
      emailLabel: 'E-mail',
      copyEmail: 'Copier l’e-mail',
      copiedEmail: 'Copié',
      cvBannerTitle: 'CV technique',
      cvBannerSubtitle: 'Opérations cloud, projets personnels et parcours technique',
      cvCta: 'Voir le CV',
    },
    intelBanner: {
      regionLabel: 'Dernières annonces officielles en Tech, IA et Cybersécurité',
      badge: 'Tech News',
      loading: 'Chargement des Nouveautés Tech...',
      previousItem: 'Actualité précédente',
      nextItem: 'Actualité suivante',
      viewAll: 'Nouveautés Tech',
      viewAllAria: 'Ouvrir le fil complet Nouveautés Tech',
    },
    about: {
      title: 'À propos',
      paragraphs: [
        'Je conçois et développe des logiciels depuis près de trois ans et travaille actuellement en support applicatif et opérations cloud chez DigitelTS. Mon objectif est de consolider un profil full-stack alliant web, bases de données, cloud et IA pratique avec des standards de sécurité exigeants.',
        'Ce portfolio rassemble mes projets concrets et vérifiables, ainsi que mon espace ouvert où je documente ce que j’expérimente et résous en production.',
      ],
    },
    projects: {
      title: 'Projets',
      loading: 'Chargement des projets...',
      error: 'Impossible de charger les projets pour le moment.',
      empty: 'Projets à venir.',
      present: 'Aujourd’hui',
      expandAria: 'Afficher ou masquer les détails du projet',
      noDescription: 'Aucune description disponible.',
      visitLive: 'Voir le site',
      viewRepo: 'GitHub',
      statusLabels: {
        en_desarrollo: 'En cours',
        active: 'Actif',
        completado: 'Terminé',
        completed: 'Terminé',
        pausado: 'En pause',
        paused: 'En pause',
      },
    },
    contact: {
      title: 'Contact',
      subtitle: 'Un projet en tête ou envie d’échanger sur le dev et le cloud ? Écrivez-moi.',
      emailTitle: 'E-mail',
      emailSubtitle: 'carlosdg.dev@outlook.com',
      githubTitle: 'GitHub',
      githubSubtitle: '@carlosdg9',
      linkedinTitle: 'LinkedIn',
      linkedinSubtitle: '/in/carlosendiaz',
    },
    footer: {
      builtWith: 'Conçu avec React, TypeScript et Tailwind CSS.',
      rights: 'Carlos Díaz',
    },
  },
  it: {
    nav: {
      primaryNavAria: 'Navigazione principale',
      about: 'Chi sono',
      projects: 'Progetti',
      techNews: 'Novità Tech',
      techNewsAria: 'Apri Novità Tech: aggiornamenti ufficiali su tecnologia, IA e cybersicurezza',
      contact: 'Contatti',
      cv: 'CV',
      cvAria: 'Vedi il curriculum tecnico',
      learn: 'Learn',
      learnAria: 'Apri la documentazione tecnica su learn.carlosdiaz.pro',
      toggleTheme: 'Cambia tema chiaro o scuro',
      toggleLanguage: 'Cambia lingua',
      selectLanguageAria: 'Seleziona la lingua del sito',
      homeAria: 'Torna all’inizio',
    },
    hero: {
      badge: 'Disponibile',
      highlights: [
        { icon: 'verified', text: 'Sviluppo web con approccio full-stack.' },
        { icon: 'cloud', text: 'Infrastruttura e deploy su cloud.' },
        { icon: 'shield', text: 'Sicurezza integrata fin dalla progettazione.' },
        { icon: 'bolt', text: 'Automazione e soluzioni pratiche con IA.' },
        { icon: 'branch', text: 'Apprendimento continuo, documentato in pubblico.' },
      ],
      roleLabel: 'Ruolo',
      roleValue: 'Application Support · Cloud & Dev',
      stackLabel: 'Focus',
      stackValue: 'Cloud · Backend · Frontend · Database · IA',
      locationLabel: 'Posizione',
      locationValue: 'Spagna',
      emailLabel: 'Email',
      copyEmail: 'Copia email',
      copiedEmail: 'Copiato',
      cvBannerTitle: 'Curriculum tecnico',
      cvBannerSubtitle: 'Operazioni cloud, progetti reali e percorso tecnico',
      cvCta: 'Apri CV',
    },
    intelBanner: {
      regionLabel: 'Ultime novità ufficiali su tecnologia, IA e cybersicurezza',
      badge: 'Tech News',
      loading: 'Caricamento Novità Tech...',
      previousItem: 'Notizia precedente',
      nextItem: 'Notizia successiva',
      viewAll: 'Novità Tech',
      viewAllAria: 'Apri tutte le Novità Tech',
    },
    about: {
      title: 'Chi sono',
      paragraphs: [
        'Studio e sviluppo software da quasi tre anni e oggi lavoro nel supporto applicativo e operazioni cloud presso DigitelTS. Unisco sviluppo web full-stack, database, cloud e integrazione concreta di IA seguendo solide pratiche di sicurezza.',
        'Questo portfolio raccoglie i progetti reali che costruisco per crescere professionalmente e collaborare anche come freelance, insieme al mio spazio pubblico di documentazione tecnica.',
      ],
    },
    projects: {
      title: 'Progetti',
      loading: 'Caricamento progetti...',
      error: 'Impossibile caricare i progetti in questo momento.',
      empty: 'Progetti in arrivo.',
      present: 'Attuale',
      expandAria: 'Mostra o nascondi i dettagli del progetto',
      noDescription: 'Nessuna descrizione disponibile.',
      visitLive: 'Vai al sito',
      viewRepo: 'GitHub',
      statusLabels: {
        en_desarrollo: 'In sviluppo',
        active: 'Attivo',
        completado: 'Completato',
        completed: 'Completato',
        pausado: 'In pausa',
        paused: 'In pausa',
      },
    },
    contact: {
      title: 'Contatti',
      subtitle: 'Hai un progetto in mente o vuoi parlare di sviluppo e infrastruttura? Scrivimi.',
      emailTitle: 'Email',
      emailSubtitle: 'carlosdg.dev@outlook.com',
      githubTitle: 'GitHub',
      githubSubtitle: '@carlosdg9',
      linkedinTitle: 'LinkedIn',
      linkedinSubtitle: '/in/carlosendiaz',
    },
    footer: {
      builtWith: 'Realizzato con React, TypeScript e Tailwind CSS.',
      rights: 'Carlos Díaz',
    },
  },
}

function readLangCookie(): Language | null {
  const match = document.cookie.match(/(?:^|; )cd_lang=([^;]*)/)
  const value = match ? decodeURIComponent(match[1]) : null
  return isSupportedLanguage(value) ? value : null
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
  const urlLang = params.get('lang')?.toLowerCase()
  if (isSupportedLanguage(urlLang)) {
    localStorage.setItem('lang', urlLang)
    writeLangCookie(urlLang)
    return urlLang
  }
  const cookieLang = readLangCookie()
  if (cookieLang) return cookieLang
  const stored = localStorage.getItem('lang')
  if (isSupportedLanguage(stored)) return stored

  const browserPrefix = navigator.language.toLowerCase().split(/[-_]/)[0]
  if (isSupportedLanguage(browserPrefix)) return browserPrefix
  return 'en'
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
    const idx = SUPPORTED_LANGUAGES.findIndex((entry) => entry.code === lang)
    const next = SUPPORTED_LANGUAGES[(idx + 1) % SUPPORTED_LANGUAGES.length]
    setLang(next.code)
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t: dictionary[lang] }}>
      {children}
    </LanguageContext.Provider>
  )
}
