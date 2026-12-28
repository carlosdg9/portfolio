import { createContext, useContext } from 'react'

export type Language = 'es' | 'en'

export type HeroIconKind = 'verified' | 'cloud' | 'shield' | 'bolt' | 'branch'

export interface HeroHighlight {
  icon: HeroIconKind
  text: string
}

export interface Translations {
  nav: {
    about: string
    projects: string
    contact: string
    cv: string
    cvAria: string
    learn: string
    learnAria: string
    toggleTheme: string
    toggleLanguage: string
    homeAria: string
  }
  hero: {
    badge: string
    highlights: HeroHighlight[]
    roleLabel: string
    roleValue: string
    stackLabel: string
    stackValue: string
    locationLabel: string
    locationValue: string
    emailLabel: string
    copyEmail: string
    copiedEmail: string
    cvBannerTitle: string
    cvBannerSubtitle: string
    cvCta: string
  }
  intelBanner: {
    regionLabel: string
    badge: string
    loading: string
    previousItem: string
    nextItem: string
    viewAll: string
    viewAllAria: string
  }
  about: {
    title: string
    paragraphs: string[]
  }
  projects: {
    title: string
    loading: string
    error: string
    empty: string
    present: string
    expandAria: string
    noDescription: string
    visitLive: string
    viewRepo: string
    statusLabels: Record<string, string>
  }
  contact: {
    title: string
    subtitle: string
    emailTitle: string
    emailSubtitle: string
    githubTitle: string
    githubSubtitle: string
    linkedinTitle: string
    linkedinSubtitle: string
  }
  footer: {
    builtWith: string
    rights: string
  }
}

export interface LanguageContextValue {
  lang: Language
  setLang: (lang: Language) => void
  toggleLanguage: () => void
  t: Translations
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used within LanguageProvider')
  return context
}
